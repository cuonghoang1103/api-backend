/**
 * software-architecture — Chapter 2 — Documenting and communicating architecture: C4, ADR, arc42 / Chương 2 — Ghi lại và truyền đạt kiến trúc: C4, ADR, arc42
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-software-architecture/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T05:27. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Documenting and communicating architecture: C4, ADR, arc42|||Chương 2 — Ghi lại và truyền đạt kiến trúc: C4, ADR, arc42",
  description: "Sơ đồ người ta đọc được và quyết định có lý do được lưu lại.",
  lessons: [
    {
      title: "2.1 — The C4 model: context, containers, components, code|||2.1 — Mô hình C4: ngữ cảnh, container, component, code",
      slug: "swarch-2-1-c4",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bốn mức phóng to của mô hình C4 (Context, Container, Component, Code), kỷ luật ký hiệu và chú giải, sơ đồ động và triển khai, cách kết hợp C4 với UML đã học ở SWD392, kèm bốn demo kiểm chứng bằng Node.js/TypeScript và Java 21 cho LabFlow AI và cuongthai.com.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · C4 Model</span>
<h2>Draw architecture like Google Maps: the C4 model from system context down to code</h2>
<p class="lead">Across Chapter 1 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">1.6</a>), you learned how to pick top driving characteristics, write testable quality scenarios, weigh trade-offs, and record <code>ADR-0012</code>. None of those decisions survive a real team if nobody can picture the system in their head. This lesson teaches you <strong>Simon Brown’s C4 model</strong> — four zoom levels, minimalist notation with legends, supplementary Dynamic and Deployment views, and how to pair C4 with the UML you learned in SWD392 — backed by four runnable Node.js/TypeScript and Java 21 verification demos.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">SWD392 1.2 — UML diagrams you must read &amp; draw</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 — Design methods &amp; notation recap</a>, and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do">Legacy Code 2.5 — Redrawing what you understood</a>: the four core UML diagrams, class relationships/multiplicity, and a quick sketch of C4 Context/Container while reading unfamiliar code. We will not re-teach those basics here — instead we master all four C4 zoom levels, notation and trust-boundary rules, Dynamic and Deployment views, automated drift guards, and a complete LabFlow AI blueprint plus <code>ADR-0013</code>.</p></div>

<h3>1. Why most architecture diagrams fail — and the four zoom levels of C4</h3>
<p>Open almost any university capstone slide deck (SWP391 or SEP490) or company wiki and you will see the same "box-and-line soup": a user stick-figure pointing at a box labeled <em>Backend</em>, sitting next to a logo for <em>Prisma</em>, an arrow labeled <em>uses</em> pointing both ways to a <em>BookingController</em> class, and five SQL tables floating in the corner. A Product Manager cannot tell what external systems exist; a DevOps engineer cannot tell how many processes to deploy; a new intern cannot tell which folder owns what.</p>

<p>To solve this exact communication breakdown, <strong>Simon Brown</strong> created the <strong>C4 model</strong> (<em>Context, Containers, Components, Code</em> — <a href="https://c4model.com/" target="_blank" rel="noopener">c4model.com</a>). The best everyday analogy is <strong>Google Maps</strong>. When you plan a trip from Ho Chi Minh City to Da Nang, you do not open a single map that shows every electrical outlet inside every hotel room across Vietnam. Instead, you start zoomed out at the country level, zoom into the city streets, zoom into a building floorplan, and inspect room wiring only if you are an electrician fixing a socket. C4 applies that exact zoom discipline to software architecture:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 1 · System Context<br>(Country map)</span><span class="lz-v"><strong>One box for your entire software system</strong> surrounded by the <strong>People</strong> (users/roles) and <strong>External Systems</strong> it talks to. Zero internal tech details. <em>Audience:</em> everyone — PM, clients, lecturers, thesis committee, non-technical sponsors.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 2 · Containers<br>(City / district map)</span><span class="lz-v">Zooms inside your system to show every <strong>separately runnable/deployable unit or data store</strong> (web app, REST API, background worker, PostgreSQL database, Redis, Cloudflare R2) plus tech stack and protocols. <em>Audience:</em> architects, tech leads, developers, DevOps/SRE.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3 · Components<br>(Building floorplan)</span><span class="lz-v">Zooms inside <strong>ONE Container</strong> (for example, <code>LabFlow API</code>) to show its major logical building blocks (<code>Booking Component</code>, <code>Equipment Component</code>, <code>IoT Intake</code>, <code>AI Gateway</code>) and how they interact. <em>Audience:</em> backend/frontend squad maintaining that container.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 4 · Code<br>(Room wiring blueprint)</span><span class="lz-v">Zooms inside <strong>ONE Component</strong> to show classes, interfaces, TypeScript types, or functions (UML Class / Entity diagrams). <strong>Almost never hand-drawn</strong> — let your IDE or code generator produce it on demand because code changes daily.</span></div>
</div>

<p>Let us walk through all four levels concretely on our ongoing course project, <strong>LabFlow AI</strong> (booking university lab rooms, borrowing IoT kits, ingesting ESP32 sensor telemetry, and running an AI lab-safety assistant):</p>
<ul>
  <li><strong>Level 1 — System Context:</strong> LabFlow AI is a single central box. Around it sit two <strong>Persons</strong> (<em>FPTU Student</em> and <em>Lab Manager</em>) and three <strong>External Systems</strong> you do not own (<em>Campus SSO</em> — Single Sign-On — for OIDC, i.e. <em>OpenID Connect</em> authentication built on OAuth 2.0; <em>LLM Gateway</em> for AI completions with cost caps; and <em>ESP32 Lab Sensor</em> firmware pushing readings). A thesis committee member grasps LabFlow’s entire boundary in 15 seconds.</li>
  <li><strong>Level 2 — Containers:</strong> Cracking open the LabFlow AI box reveals six C4 Containers: <code>Web Application</code> (Next.js + TypeScript), <code>LabFlow API</code> (Node.js + Express + TypeScript — or Spring Boot in the Java track), <code>AI Background Worker</code> (Node.js worker process handling slow AI reviews), <code>Primary Database</code> (PostgreSQL 16 via Prisma), <code>Cache &amp; Job Queue</code> (Redis), and <code>Lab Manual Storage</code> (Cloudflare R2). Notice why <code>AI Background Worker</code> is its own container: it runs as a separate process so slow LLM calls never block HTTP request workers or hit proxy timeouts.</li>
  <li><strong>Level 3 — Components:</strong> Zooming solely into <code>LabFlow API</code> shows four clean internal modules: <code>Booking Component</code>, <code>Equipment Component</code>, <code>IoT Intake Component</code>, and <code>AI Gateway Component</code>. They live inside the <strong>same Node.js or JVM process</strong> — calls between them are fast in-memory function/method calls, not network hops.</li>
  <li><strong>Level 4 — Code:</strong> Zooming into <code>Equipment Component</code> reveals the actual TypeScript interfaces (<code>EquipmentPort</code>, <code>reserveKit()</code>) or Java classes (<code>EquipmentService</code>, <code>KitStockRecord</code>). You read these directly in VS Code or IntelliJ — drawing them by hand in Draw.io guarantees they will be wrong by tomorrow afternoon.</li>
</ul>

<p>Here is how LabFlow AI’s Level 1 external actors and Level 2 containers fit together without mixing abstraction levels:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">L1</span><div class="lz-nbody"><div class="lz-ntitle">People &amp; External Edge (Outside LabFlow)</div><div class="lz-nsub"><strong>FPTU Student</strong> &amp; <strong>Lab Manager</strong> [Person] → HTTPS to Web App · <strong>ESP32 Lab Sensor</strong> [External System] → HTTPS/JSON telemetry batches to LabFlow API · <strong>Campus SSO</strong> [External System] &amp; <strong>LLM Gateway</strong> [External System].</div></div></div>
  <div class="lz-node"><span class="lz-badge">L2</span><div class="lz-nbody"><div class="lz-ntitle">Web Application [Container: Next.js + TypeScript]</div><div class="lz-nsub">Delivers booking calendar, equipment catalog, and AI chat UI in the browser. Sends authenticated REST calls (<code>HTTPS / JSON</code>) exclusively to <code>LabFlow API</code> — never touches PostgreSQL directly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">L2</span><div class="lz-nbody"><div class="lz-ntitle">LabFlow API [Container: Node.js + Express + TypeScript]</div><div class="lz-nsub">Enforces booking conflict rules, atomic kit reservations, Campus SSO token verification, IoT sensor ingestion, and daily AI prompt/budget guards. Talks to PostgreSQL, Redis, Cloudflare R2, and Campus SSO.</div></div></div>
  <div class="lz-node"><span class="lz-badge">L2</span><div class="lz-nbody"><div class="lz-ntitle">AI Background Worker [Container: Node.js Worker Process]</div><div class="lz-nsub">Consumes queued lab-safety review jobs from Redis via <code>RESP</code> (<em>REdis Serialization Protocol</em> over TCP), streams prompts to the external <code>LLM Gateway</code> (<code>HTTPS / JSON</code>), and writes completed statuses back to PostgreSQL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">L2</span><div class="lz-nbody"><div class="lz-ntitle">Data &amp; Media Stores [3 Separate C4 Containers]</div><div class="lz-nsub"><strong>Primary Database</strong> [PostgreSQL 16] for transactional bookings/stock/outbox · <strong>Cache &amp; Job Queue</strong> [Redis] for room availability cache and async job lists · <strong>Lab Manual Storage</strong> [Cloudflare R2] for manuals and photos.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing a C4 "Container" with a Docker container (or drawing npm/Maven libraries as Containers).</strong> In C4, a <strong>Container</strong> is <em>anything that must be running or stored separately for the system to work</em>: a Next.js app, an Express API, a Spring Boot JAR, a PostgreSQL database, a Redis instance, a mobile app, or a Cloudflare R2 bucket — regardless of whether Docker is involved at all. Conversely, <strong>Prisma ORM</strong>, <strong>Express Router</strong>, <strong>Hibernate</strong>, and <strong>Spring Security</strong> are <em>libraries</em> compiled inside your API process; they belong inside the technology label of <code>LabFlow API</code>, NEVER as separate C4 Container boxes.</p></div>

<p><strong>What if…</strong> your four-student SWP391 team puts every actor, Docker service, Express router, Prisma client, and 12 SQL tables onto one giant "System Architecture" slide for your midterm review? Within two minutes, your lecturer asks: <em>"Does the Next.js frontend query PostgreSQL directly, or does it go through the API? Where does the ESP32 sensor send data?"</em> Because Level 1, Level 2, Level 3, and database schema details are tangled together, nobody — not even your own teammates — can trace a single request path. Splitting that monster slide into one crisp Level 1 Context diagram and one Level 2 Container diagram answers most structural committee questions before they are even asked.</p>

<h3>2. Minimalist notation, labeling discipline, and legends</h3>
<p>Unlike UML — where a hollow diamond means aggregation and a filled diamond means composition — <strong>C4 is deliberately notation-independent</strong>. Simon Brown’s core insight is simple: <em>people rarely misread a diagram because of box shapes; they misread it because of missing labels, vague arrows, and missing legends</em>. Think of a <strong>metro map or highway sign</strong>: you do not need fancy 3D clip-art of a train to know which line to board; you need a crisp station name, a line color backed by a text code (for colorblind riders), a one-way direction, and a legend in the corner.</p>

<p>Every C4 diagram you draw — whether on a whiteboard, in Excalidraw, or via code in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a> — must obey four strict labeling rules:</p>
<ol>
  <li><strong>Complete boxes (3 items at Level 1; add Technology from Level 2 down):</strong> Never draw a box that merely says <code>API</code> or <code>DB</code>. At Level 1, <code>Person</code> and <code>Software System</code> boxes carry <strong>3 items: Name + Type + Description</strong> (no internal technology label). The <strong>Technology</strong> label applies starting at <code>Container</code> (Level 2), <code>Component</code> (Level 3), <code>Deployment Node</code>, and on arrows — for example, <code>LabFlow API</code> · <code>[Container: Node.js + Express + TypeScript]</code> · <em>"Enforces booking rules, kit stock locks, and IoT intake."</em></li>
  <li><strong>Unidirectional arrows with verb + protocol:</strong> Never draw a double-headed arrow (<code>&lt;--&gt;</code>) labeled <code>"uses"</code> or <code>"data"</code>. Every arrow starts at the caller and points to the callee, carrying an active verb plus transport/protocol — e.g., <code>Reads &amp; writes bookings [TCP / SQL via Prisma]</code> or <code>Verifies login token [HTTPS / OIDC]</code>. Even though data flows back in the HTTP response, the <strong>dependency direction</strong> is strictly one-way (caller depends on callee).</li>
  <li><strong>Explicit Title, Scope, and Legend:</strong> State the exact level and system/container in the title (e.g., <em>"Container Diagram for LabFlow AI"</em>), and include a Legend explaining what each color, shape, and dashed border represents. Never rely on color alone — always keep text tags like <code>[Person]</code>, <code>[Container]</code>, <code>[External System]</code> so colorblind teammates and black-and-white thesis printouts remain completely readable.</li>
  <li><strong>One zoom level per view:</strong> Level 1 contains only People and Software Systems; Level 2 zooms into one system’s Containers (plus the People and External Systems that touch them); Level 3 zooms into one Container’s Components (plus neighboring Containers/External Systems they talk to).</li>
</ol>

<table>
<thead>
  <tr>
    <th>Common Diagram Habit (Weak)</th>
    <th>C4 Discipline (Clear &amp; Defensible)</th>
    <th>Concrete LabFlow AI Example</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>Box says <code>Backend</code> with a Node.js logo only</td>
    <td>Name + Type (+ Tech from Level 2) + 1-sentence responsibility</td>
    <td><code>LabFlow API [Container: Express + TS]</code> — Enforces room bookings, kit locks, and IoT intake</td>
  </tr>
  <tr>
    <td>Double-headed arrow <code>&lt;--&gt;</code> labeled <code>uses</code></td>
    <td>One-way caller → callee arrow with verb + protocol</td>
    <td><code>Web App --&gt; LabFlow API : Calls booking endpoints [HTTPS / JSON]</code></td>
  </tr>
  <tr>
    <td>Colored boxes with no legend</td>
    <td>Legend + text stereotypes (colorblind &amp; print safe)</td>
    <td>Blue = LabFlow Container · Gray = External System · Dashed = System / Trust Boundary</td>
  </tr>
  <tr>
    <td>Mixing <code>Prisma ORM</code> and <code>BookingController</code> into Level 2</td>
    <td>Keep libraries inside tech tags; move classes to Level 3/4</td>
    <td><code>Primary Database [PostgreSQL 16]</code> reached via <code>[SQL / Prisma]</code> arrow from <code>LabFlow API</code></td>
  </tr>
</tbody>
</table>

<p><strong>Security &amp; attacker angle — Leaked architecture maps &amp; invisible trust boundaries:</strong> C4 diagrams have a sharp security side that student guides rarely mention, cutting in two directions:</p>
<ul>
  <li><strong>Over-sharing sensitive deployment secrets in public diagrams:</strong> If you commit a C4 Deployment diagram into a public GitHub repo containing real server IP addresses, exact unpatched database minor versions, internal admin hostnames, or API gateway vendor URLs, you hand an attacker a free reconnaissance blueprint. Follow the exact rule used on <strong>cuongthai.com</strong>: show logical topology and security controls, never real IPs, credentials, secret tokens, or private internal hostnames.</li>
  <li><strong>Omitting Trust Boundaries:</strong> When a Level 2 Container diagram omits dashed Trust Boundaries separating <code>Internet / Untrusted</code>, <code>DMZ</code> (<em>Demilitarized Zone</em> — the Internet-facing buffer network), <code>Private App Network</code>, and <code>Data Network</code> — and omits TLS/Auth labels on arrows crossing those boundaries — rushed developers accidentally expose PostgreSQL port <code>5432</code> or Redis port <code>6379</code> on <code>0.0.0.0</code>, or wire a browser directly to an internal endpoint. In Demo 2 below, our automated C4 linter explicitly flags both <code>ERR_TRUST_BOUNDARY_LEAK</code> (Internet touching DataNet) and <code>ERR_UNPROTECTED_BOUNDARY</code> (missing TLS/Auth annotation).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Bidirectional arrows (<code>&lt;--&gt;</code>) and vague verbs ("uses", "talks to").</strong> Students often draw <code>Web App &lt;--&gt; API</code> thinking "requests go right and JSON responses come back left." In architecture diagrams, arrows show <strong>who initiates the call and owns the dependency</strong>, NOT TCP packet return paths. A double-headed arrow makes it impossible to spot circular dependencies, firewall rules (which side opens port 443?), or which service breaks if the other goes down. If two containers genuinely call each other (e.g., API sends a request and External System later sends a webhook), draw <strong>two separate unidirectional arrows</strong> with distinct verbs and protocols.</p></div>

<h3>3. Supplementary C4 diagrams: System Landscape, Dynamic, and Deployment</h3>
<p>The four static C4 levels answer <em>"What are the boxes and how are they wired?"</em> — like looking at a static floorplan of a hospital. Yet in real projects you quickly face three questions that static Levels 1–4 cannot answer alone: <em>"How does our system fit across the whole university?"</em>, <em>"In what exact step-by-step order do containers collaborate during one booking?"</em>, and <em>"Which physical VPS, cloud edge, or Docker host actually runs each container?"</em> C4 provides three lightweight <strong>supplementary diagrams</strong> built from the exact same elements:</p>

<ol>
  <li><strong>System Landscape diagram ("Level 0"):</strong> Zooms one step <em>above</em> Level 1 Context to show an entire organization’s portfolio of systems (e.g., FPTU’s Academic Portal, Campus SSO, Library System, Equipment Asset ERP, and LabFlow AI together). Essential for the <strong>Enterprise</strong> and <strong>Solution Architects</strong> you met in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">Lesson 1.5</a>.</li>
  <li><strong>Dynamic diagram:</strong> Reuses your existing Level 2 Containers (or Level 3 Components) and stamps <strong>numbered interaction steps</strong> (<code>1</code>, <code>2</code>, <code>3</code>…) onto the arrows to walk through <strong>one specific runtime scenario</strong>. Look at how a Dynamic diagram immediately explains why LabFlow AI uses an async queue for AI safety reviews instead of blocking the HTTP request (for HTTP <code>202 Accepted</code> design details, see <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1 — Asynchronous APIs</a>):</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Student → Web App</span><span class="lz-d">Submits booking form (Room B204 + 2x ESP32 kit + safety plan PDF) over <code>HTTPS</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Web App → LabFlow API</span><span class="lz-d">Sends <code>POST /api/bookings</code> with Campus SSO Bearer JWT (<code>HTTPS / JSON</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">LabFlow API → PostgreSQL</span><span class="lz-d">Runs one atomic SQL transaction: insert booking + decrement kit stock + write audit row.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">LabFlow API → Redis</span><span class="lz-d">Enqueues <code>ai:safety-check</code> job (<code>RESP</code>) and immediately returns <code>202 Accepted</code> so slow AI work never hits Cloudflare’s ~100–125 s <code>524</code> timeout.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">AI Background Worker → Cache &amp; Job Queue</span><span class="lz-d">Pops the queued <code>ai:safety-check</code> job asynchronously from Redis (<code>RESP</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">AI Background Worker → LLM Gateway</span><span class="lz-d">Streams the safety-plan review via the task-routed LLM Gateway (<code>HTTPS / JSON</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 7</span><span class="lz-t">AI Background Worker → Primary Database</span><span class="lz-d">Writes the completed <code>booking.aiStatus</code> verdict to PostgreSQL (<code>TCP / SQL</code>).</span></div>
</div>

<ol start="3">
  <li><strong>Deployment diagram:</strong> Maps instances of your C4 <strong>Containers</strong> onto real <strong>Deployment Nodes</strong> (hardware, OS, browser, cloud CDN, VPS, Docker Engine, managed storage). A single logical architecture can have <em>multiple</em> Deployment diagrams — one for <code>Production</code> and one for <code>Local Development / CI</code>.</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Client Device<br>(Student Browser)</span><span class="lz-v">Runs the hydrated Next.js frontend UI over TLS 1.3. Untrusted network zone (<code>Internet</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Cloudflare Edge<br>(DNS + Proxy + R2)</span><span class="lz-v">Terminates TLS, forwards HTTP to VPS Nginx (cuts requests exceeding ~100–125 s with error <code>524</code>), and hosts <strong>Cloudflare R2</strong> object storage (zero egress fee).</span></div>
  <div class="lz-layer"><span class="lz-k">Single VPS (6 GB RAM)<br>Nginx + Docker Compose</span><span class="lz-v">Runs prebuilt containers on a private Docker bridge network: <code>Next.js Frontend</code>, <code>Express + TS API</code>, <code>AI Worker</code>, <code>PostgreSQL</code> (bound to internal net, never public), and <code>Redis</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Dedicated Build Node<br>(Home PC: 12 cores / 31 GB)</span><span class="lz-v">Builds Docker images and pushes to container registry; the 6 GB VPS only pulls and swaps containers (zero compilation RAM/disk spikes on production).</span></div>
  <div class="lz-layer"><span class="lz-k">Local Dev / Test Node<br>(Separate Deployment View!)</span><span class="lz-v">Runs local containers pointing strictly to <strong>sandboxed storage &amp; sandboxed email</strong> — NEVER wired to production R2 buckets or real external SMTP.</span></div>
</div>

<div class="note-ct"><strong>Real production proof from cuongthai.com — three outages a C4 Deployment Diagram exposes immediately:</strong>
If you only draw a static Level 2 Container diagram for <strong>cuongthai.com</strong> (Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis + Cloudflare R2), everything looks tidy. Add a real <strong>Deployment Diagram</strong> and three real production incidents immediately jump off the page:
<ul>
  <li><strong>Why the Build Node is separated from the 6 GB RAM VPS:</strong> Previously, building Docker images directly on the 6 GB VPS got killed by the OS for running out of RAM (<code>exit 137</code>) during parallel builds, build cache ballooned to <code>7.6 GB</code> on the exact same disk holding PostgreSQL, and on <strong>18/08/2026</strong> a deploy crashed mid-flight with <code>no space left on device</code> (VPS free disk dropped to <code>1.8 GB</code> during a Next.js build). Moving builds to the 12-core / 31 GB home machine and letting the VPS only pull + swap images — backed by a weekly GitHub Actions disk-cleanup cron — shows up cleanly as two separate Deployment Nodes!</li>
  <li><strong>Why Deployment Node OS / ABI matters (18/08/2026):</strong> Building the backend image with the wrong Dockerfile — an <strong>ABI</strong> (<em>Application Binary Interface</em> — the binary contract between an application and system C libraries such as <code>glibc</code> or <code>musl</code>) mismatch pairing an Alpine/<code>musl</code> base image with a Prisma <code>glibc</code> engine — gave a green build, green push, and green container swap, then crashed in an infinite restart loop, leaving the API down with <code>502</code> for roughly seven minutes. Annotating runtime OS/ABI on the Deployment Node and verifying it before push (Demo 4 below) prevents that exact failure.</li>
  <li><strong>Why Local Dev needs its own Deployment Diagram (10/10/2026):</strong> Running local dev/tests with real production R2 keys left <strong>98 junk test files</strong> inside the production R2 bucket, and an automated run sent real report emails externally causing dozens of bounces to fake addresses. Drawing a separate <em>Local/Test Deployment View</em> where non-prod containers only point to sandboxed storage and email makes accidental production wiring visually obvious.</li>
</ul></div>

<h3>4. C4 vs. UML from SWD392: partners, not enemies</h3>
<p>Students who took <strong>SWD392</strong> (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">1.2</a> and <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">CS.1</a>) often ask: <em>"Does C4 replace UML completely?"</em> The honest architectural answer is <strong>no — they solve different zoom levels</strong>. UML (standardized by OMG in 1997; 14 diagram types in UML 2.5.1) was built during the 1990s object-oriented era. Its <strong>Class</strong>, <strong>Sequence</strong>, and <strong>Statechart</strong> diagrams remain razor-sharp for detailed design. Where UML struggles in modern backend teams is <em>high-level runtime architecture</em>: UML Component and Deployment diagrams carry heavy formal notation that two engineers draw in two incompatible ways, and non-technical stakeholders rarely read them.</p>

<p>C4 fills that exact gap at Levels 1, 2, and 3 — and then <strong>hands the baton back to UML</strong> whenever you need detailed branching logic, state transitions, or class internals:</p>

<table>
<thead>
  <tr>
    <th>Dimension</th>
    <th>C4 Model (Simon Brown)</th>
    <th>UML (OMG, taught in SWD392)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Primary sweet spot</strong></td>
    <td>Static &amp; deployment software architecture (Levels 1–3, Landscape, Deployment)</td>
    <td>Detailed object structure &amp; fine-grained behavior (Class, Sequence with branching, Statechart)</td>
  </tr>
  <tr>
    <td><strong>Zoom hierarchy</strong></td>
    <td>Built-in 4-level zoom (Context → Container → Component → Code)</td>
    <td>14 separate diagram types; no mandatory top-down zoom hierarchy</td>
  </tr>
  <tr>
    <td><strong>Notation strictness</strong></td>
    <td>Notation-independent — relies on clear labels, tech tags, verbs, and legends</td>
    <td>Strict standardized symbols (stereotypes, lifelines, activation bars, arrowheads)</td>
  </tr>
  <tr>
    <td><strong>Audience readability</strong></td>
    <td>Level 1 readable by CEOs/PMs/clients in seconds; Level 2 by all engineers</td>
    <td>Primarily technical engineers; business stakeholders rarely read Class/Component UML</td>
  </tr>
  <tr>
    <td><strong>Complex branching &amp; lifecycles</strong></td>
    <td>Weak — C4 Dynamic diagrams handle linear happy paths well, NOT nested <code>alt</code>/<code>loop</code> branches</td>
    <td>Strong — UML Sequence (<code>alt</code>/<code>opt</code>/<code>loop</code>) and Statechart excel here</td>
  </tr>
  <tr>
    <td><strong>Best combination in practice</strong></td>
    <td colspan="2"><strong>Use C4 for Levels 1–2 (+ selective Level 3 &amp; Deployment)</strong> to show the big picture; <strong>drop into UML Sequence or Statechart</strong> for tricky workflows and entity lifecycles (see <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-6-sequence-state-diagram">Solo 5-Role Project 5.6</a>).</td>
  </tr>
</tbody>
</table>

<p>Use this quick decision map whenever you sit down to draw a diagram for LabFlow AI or an internship ticket:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">"Who uses LabFlow and which external systems do we integrate?"</div><div class="lz-nsub">Draw <strong>C4 Level 1 — System Context</strong>. One slide for kickoff meetings, thesis defense intro, and PM alignment.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"Which runnable apps, workers, and databases make up LabFlow?"</div><div class="lz-nsub">Draw <strong>C4 Level 2 — Container Diagram</strong> (with Trust Boundaries). Your #1 onboarding diagram for every developer and DevOps engineer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"How is LabFlow API structured internally into modules?"</div><div class="lz-nsub">Draw <strong>C4 Level 3 — Component Diagram</strong> (only for non-trivial containers!) and guard it against code drift in CI (Demo 3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">"Where do containers run (VPS, Cloudflare, Home Build, Local Sandbox)?"</div><div class="lz-nsub">Draw <strong>C4 Deployment Diagram</strong> — separate views for Production and Local/Test so sandbox rules are unmistakable.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">"What if payment/LLM fails mid-booking, or how does Booking change state?"</div><div class="lz-nsub">Drop into <strong>UML Sequence Diagram</strong> (with <code>alt</code>/<code>opt</code>/<code>retry</code> branches) or <strong>UML Statechart</strong> (<code>DRAFT → PENDING → CONFIRMED → CANCELLED</code>) — do not force C4 Dynamic to show 8 error branches!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Hand-drawing C4 Level 4 (Code) diagrams and letting static slides rot.</strong> Every time a student spends four hours hand-drawing 30 TypeScript classes or Spring Boot entities in Draw.io for Level 4, one sprint refactor makes the diagram completely false. Worse, outdated diagrams actively <em>harm</em> new teammates by sending them down dead paths. Rule of thumb: <strong>maintain Level 1, Level 2, and Deployment diagrams actively; keep Level 3 selective and test-guarded; NEVER hand-draw Level 4</strong> (generate it from your IDE only when refactoring a gnarly module).</p></div>

<h3>5. Hands-on walkthrough: running four C4 validation demos (TypeScript/Node.js + Java 21 / Spring Boot)</h3>
<p>Architecture diagrams should not live as dead pictures you just stare at. Let us make C4 <strong>runnable and verifiable</strong> using four scripts inside <code>chay/swarch-2-1-c4/</code>. All outputs below were executed directly on the authoring machine (<code>macOS arm64</code>, <code>Node v26.8.1</code>, <code>OpenJDK 21.0.9</code>) — timings on your machine will differ slightly. If you run Node 22 LTS older than <code>22.18</code>, add <code>--experimental-strip-types</code> before the <code>.ts</code> file path (Node <code>22.18+</code> and <code>23.6+</code> run erasable TypeScript directly with zero flags).</p>

<h4>Demo 1 — Walking all C4 zoom levels + Dynamic View + cuongthai.com Deployment</h4>
<p>First, inspect how one single structured model drives Level 1 Context, Level 2 Containers, Level 3 Components of <code>LabFlow API</code>, a 7-step Dynamic View, and the real <code>cuongthai.com</code> Deployment mapping (a preview of the <em>single model, multiple views</em> principle you will write in Structurizr DSL in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-2-1-c4/01-c4-model-zoom-explorer.ts</span>
<span class="tok-keyword">type</span> ElementKind = <span class="tok-string">'Person'</span> | <span class="tok-string">'SoftwareSystem'</span> | <span class="tok-string">'ExternalSystem'</span> | <span class="tok-string">'Container'</span> | <span class="tok-string">'Component'</span>;

<span class="tok-keyword">const</span> bookingDynamicFlow: DynamicStep[] = [
  { step: 1, from: <span class="tok-string">'student'</span>, to: <span class="tok-string">'web-app'</span>, action: <span class="tok-string">'Submits booking (Room B204 + 2x ESP32 kit + safety plan)'</span>, protocol: <span class="tok-string">'HTTPS'</span>, note: <span class="tok-string">'User clicks Reserve'</span> },
  { step: 2, from: <span class="tok-string">'web-app'</span>, to: <span class="tok-string">'api-app'</span>, action: <span class="tok-string">'POST /api/bookings'</span>, protocol: <span class="tok-string">'HTTPS / JSON'</span>, note: <span class="tok-string">'Includes Bearer JWT from Campus SSO'</span> },
  { step: 3, from: <span class="tok-string">'api-app'</span>, to: <span class="tok-string">'pg-db'</span>, action: <span class="tok-string">'BEGIN; insert booking + decrement kit stock + insert audit; COMMIT'</span>, protocol: <span class="tok-string">'SQL'</span>, note: <span class="tok-string">'Atomic transaction (single DB commit)'</span> },
  { step: 4, from: <span class="tok-string">'api-app'</span>, to: <span class="tok-string">'redis-cache'</span>, action: <span class="tok-string">'LPUSH ai:safety-check {bookingId}'</span>, protocol: <span class="tok-string">'RESP'</span>, note: <span class="tok-string">'Returns 202 Accepted immediately; avoids Cloudflare ~100-125s 524 timeout'</span> },
  { step: 5, from: <span class="tok-string">'ai-worker'</span>, to: <span class="tok-string">'redis-cache'</span>, action: <span class="tok-string">'BRPOP ai:safety-check'</span>, protocol: <span class="tok-string">'RESP'</span>, note: <span class="tok-string">'Pops queued AI safety job asynchronously'</span> },
  { step: 6, from: <span class="tok-string">'ai-worker'</span>, to: <span class="tok-string">'llm-gw'</span>, action: <span class="tok-string">'Streams safety-plan check using task-routed model'</span>, protocol: <span class="tok-string">'HTTPS / JSON'</span>, note: <span class="tok-string">'Applies cost caps and model fallback'</span> },
  { step: 7, from: <span class="tok-string">'ai-worker'</span>, to: <span class="tok-string">'pg-db'</span>, action: <span class="tok-string">'Updates booking.aiStatus with completed safety review'</span>, protocol: <span class="tok-string">'TCP / SQL'</span>, note: <span class="tok-string">'Persists final AI verdict in PostgreSQL'</span> }
];</code></pre>

<pre><code class="language-bash">node chay/swarch-2-1-c4/01-c4-model-zoom-explorer.ts</code></pre>

<div class="out">=== C4 ZOOM EXPLORER: LabFlow AI ===

[Level 1 - System Context] Audience: PM, Client, Thesis Committee, Everyone
  - [Person] FPTU Student: Books lab rooms, borrows IoT kits, asks AI Lab Assistant
  - [Person] Lab Manager: Approves high-value equipment loans and monitors room status
  - [SoftwareSystem] LabFlow AI: Manages lab bookings, equipment loans, IoT telemetry, and AI lab help
  - [ExternalSystem] Campus SSO: Authenticates FPTU students and staff
  - [ExternalSystem] LLM Gateway: Routes AI prompts with fallback and cost caps
  - [ExternalSystem] ESP32 Lab Sensor: Publishes temperature and power readings every 10s

[Level 2 - Containers inside LabFlow AI] Audience: Architects, Tech Leads, DevOps, Devs
  - [Container] Web Application [Next.js + TypeScript] -&gt; Renders booking calendar, equipment catalog, and AI chat UI
  - [Container] LabFlow API [Node.js + Express + TypeScript] -&gt; Enforces booking rules, equipment stock, auth, and IoT intake
  - [Container] AI Background Worker [Node.js Worker Process] -&gt; Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts
  - [Container] Primary Database [PostgreSQL 16 (Prisma)] -&gt; Stores bookings, equipment inventory, audit logs, and outbox rows
  - [Container] Cache &amp; Job Queue [Redis] -&gt; Caches room availability and queues async AI safety jobs
  - [Container] Lab Manual Storage [Cloudflare R2] -&gt; Stores lab manuals, equipment photos, and student report attachments
  Container-level relationships (11 unidirectional arrows):
    * FPTU Student --&gt; Web Application : Books rooms and tracks loans [HTTPS]
    * Lab Manager --&gt; Web Application : Approves high-value loans and monitors room status [HTTPS]
    * Web Application --&gt; LabFlow API : Calls REST endpoints [HTTPS / JSON]
    * LabFlow API --&gt; Primary Database : Reads and writes bookings &amp; inventory [TCP / SQL (Prisma)]
    * LabFlow API --&gt; Cache &amp; Job Queue : Caches room slots and enqueues AI jobs [RESP / TCP]
    * LabFlow API --&gt; Lab Manual Storage : Generates signed URLs for lab manuals [HTTPS / S3 API]
    * LabFlow API --&gt; Campus SSO : Verifies campus login tokens [HTTPS / OIDC]
    * AI Background Worker --&gt; Cache &amp; Job Queue : Consumes queued AI safety jobs [RESP / TCP]
    * AI Background Worker --&gt; LLM Gateway : Requests lab safety checklist review [HTTPS / JSON]
    * AI Background Worker --&gt; Primary Database : Writes completed AI review result [TCP / SQL]
    * ESP32 Lab Sensor --&gt; LabFlow API : Pushes sensor telemetry batches [HTTPS / JSON]

[Level 3 - Components inside LabFlow API] Audience: Backend Squad &amp; Reviewers
  - [Component] Booking Component [Express Router + Domain Service] -&gt; Validates time slots and prevents double-booking of lab rooms
  - [Component] Equipment Component [Domain Service + Public Port] -&gt; Reserves and releases IoT kits via atomic stock checks
  - [Component] IoT Intake Component [Telemetry Controller + Validator] -&gt; Verifies sensor API keys and persists telemetry readings
  - [Component] AI Gateway Component [Cost Guard + Model Router] -&gt; Enforces daily prompt/budget caps and enqueues long AI tasks

[Supplementary - Dynamic View: Room Booking + Async AI Safety Check]
  1. FPTU Student --&gt; Web Application | Submits booking (Room B204 + 2x ESP32 kit + safety plan) [HTTPS] (User clicks Reserve)
  2. Web Application --&gt; LabFlow API | POST /api/bookings [HTTPS / JSON] (Includes Bearer JWT from Campus SSO)
  3. LabFlow API --&gt; Primary Database | BEGIN; insert booking + decrement kit stock + insert audit; COMMIT [SQL] (Atomic transaction (single DB commit))
  4. LabFlow API --&gt; Cache &amp; Job Queue | LPUSH ai:safety-check {bookingId} [RESP] (Returns 202 Accepted immediately; avoids Cloudflare ~100-125s 524 timeout)
  5. AI Background Worker --&gt; Cache &amp; Job Queue | BRPOP ai:safety-check [RESP] (Pops queued AI safety job asynchronously)
  6. AI Background Worker --&gt; LLM Gateway | Streams safety-plan check using task-routed model [HTTPS / JSON] (Applies cost caps and model fallback)
  7. AI Background Worker --&gt; Primary Database | Updates booking.aiStatus with completed safety review [TCP / SQL] (Persists final AI verdict in PostgreSQL)

[Real Production Reference - cuongthai.com Level 2 Deployment Mapping]
  Node: Cloudflare Edge
    + DNS + Reverse Proxy (~100-125s timeout)
    + Cloudflare R2 (Media, 0 egress fee)
  Node: Single VPS (6 GB RAM) + Nginx + Docker Compose
    + Next.js Frontend
    + Express + TypeScript API
    + PostgreSQL (Prisma)
    + Redis
  Node: Home Build Machine (12 cores / 31 GB RAM)
    + Docker Image Builder -&gt; pushes to Registry (prevents VPS OOM exit 137)</div>

<h4>Demo 2 — Catching C4 notation, level-mixing, and trust-boundary bugs automatically</h4>
<p>Next, run our C4 diagram linter against a classic messy draft diagram (missing legend, <code>Prisma ORM</code> drawn as a Container, <code>BookingController</code> mixed into Level 2, bidirectional <code>"uses"</code> arrow, and a direct <code>Internet → PostgreSQL</code> security leak) compared against the clean LabFlow Level 2 diagram:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-2-1-c4/02-c4-notation-and-trap-linter.ts</span>
<span class="tok-keyword">if</span> (n.kind === <span class="tok-string">'Library'</span> || n.kind === <span class="tok-string">'DatabaseTable'</span>) {
  issues.push({
    code: <span class="tok-string">'ERR_WRONG_ABSTRACTION'</span>,
    detail: <span class="tok-string">'"'</span> + n.name + <span class="tok-string">'" is a '</span> + n.kind + <span class="tok-string">', NOT a C4 '</span> + spec.level + <span class="tok-string">' box (do not draw ORM libraries or SQL tables as containers).'</span>
  });
}
<span class="tok-keyword">if</span> (src.zone === <span class="tok-string">'Internet'</span> &amp;&amp; dst.zone === <span class="tok-string">'DataNet'</span>) {
  issues.push({
    code: <span class="tok-string">'ERR_TRUST_BOUNDARY_LEAK'</span>,
    detail: <span class="tok-string">'Security leak: '</span> + src.name + <span class="tok-string">' (Internet) connects directly to '</span> + dst.name + <span class="tok-string">' (DataNet) without passing DMZ/API.'</span>
  });
}</code></pre>

<pre><code class="language-bash">node chay/swarch-2-1-c4/02-c4-notation-and-trap-linter.ts</code></pre>

<div class="out">=== LINT RESULT: LabFlow System Container Diagram (Draft 1) ===
  STATUS: FAIL (8 issues)
  - [ERR_MISSING_LEGEND] Diagram "LabFlow System Container Diagram (Draft 1)" has no legend explaining shapes, colors, and borders.
  - [ERR_WRONG_ABSTRACTION] "Prisma ORM" is a Library, NOT a C4 L2-Container box (do not draw ORM libraries or SQL tables as containers).
  - [ERR_LEVEL_MIXING] "BookingController" (Component) does not belong on a L2-Container diagram.
  - [ERR_BIDIRECTIONAL_ARROW] Arrow Student Browser &lt;--&gt; Express API hides who initiates the call; split into unidirectional arrows.
  - [ERR_VAGUE_ARROW] Arrow Student Browser -&gt; Express API ("uses") needs an action verb + protocol/technology.
  - [ERR_UNPROTECTED_BOUNDARY] Boundary crossing Student Browser -&gt; Express API lacks TLS/Auth annotation.
  - [ERR_TRUST_BOUNDARY_LEAK] Security leak: Student Browser (Internet) connects directly to PostgreSQL (DataNet) without passing DMZ/API.
  - [ERR_UNPROTECTED_BOUNDARY] Boundary crossing Student Browser -&gt; PostgreSQL lacks TLS/Auth annotation.

=== LINT RESULT: LabFlow AI - Level 2 Container Diagram ===
  STATUS: PASS (0 issues)</div>

<h4>Demo 3 — Stopping diagram rot: guarding C4 Level 3 against real TypeScript imports</h4>
<p>How do real backend teams prevent a Level 3 Component diagram from going stale? By keeping a tiny machine-readable component manifest (<code>chay/swarch-2-1-c4/labflow-api/c4-level3-manifest.json</code>) right next to <code>src/</code> and running a fast <code>node:test</code> fitness check on every pull request. Notice how Test 3 catches an undocumented shadow arrow (<code>iot-intake → booking</code>) stored in <code>drift-sample/iot-intake-shortcut.ts</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-2-1-c4/03-c4-component-drift-guard.test.ts</span>
test(<span class="tok-string">'2. Real TypeScript imports match declared C4 Level 3 arrows'</span>, () =&gt; {
  <span class="tok-keyword">const</span> violations: string[] = [];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> comp <span class="tok-keyword">of</span> manifest.components) {
    <span class="tok-keyword">const</span> content = fs.readFileSync(path.join(apiRoot, comp.file), <span class="tok-string">'utf8'</span>);
    <span class="tok-keyword">const</span> actualDeps = extractImportedComponents(content);
    <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> dep <span class="tok-keyword">of</span> actualDeps) {
      <span class="tok-keyword">if</span> (!comp.allowedDependencies.includes(dep)) {
        violations.push(comp.id + <span class="tok-string">' -&gt; '</span> + dep + <span class="tok-string">' (not declared in C4 Level 3)'</span>);
      }
    }
  }
  assert.deepEqual(violations, []);
});</code></pre>

<pre><code class="language-bash">node --no-warnings --test --test-reporter=spec chay/swarch-2-1-c4/03-c4-component-drift-guard.test.ts</code></pre>

<div class="out">✔ 1. Every C4 Level 3 component exists in src/ and every src/ folder is in C4 (0.638708ms)
✔ 2. Real TypeScript imports match declared C4 Level 3 arrows (1.1825ms)
✔ 3. Drift detector catches an undocumented shadow arrow (iot-intake -&gt; booking) (0.263583ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 87.388583</div>

<h4>Demo 4 — Java 21 C4 Deployment Validator &amp; Spring Boot counterpart</h4>
<p>For the Java/Spring Boot track, here is a standalone JDK 21 validator (using <code>record</code>) that enforces three real-world deployment rules encoded straight from <strong>cuongthai.com</strong>’s incidents: (1) never build Docker images on a <code>&lt;= 6 GB</code> VPS, (2) verify <code>glibc</code> vs. <code>musl</code> ABI compatibility (18/08/2026), and (3) block any non-production container pointing at <code>prod-*</code> R2/SMTP targets (10/10/2026):</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-2-1-c4/04-JavaC4DeploymentValidator.java (JDK 21)</span>
record DeploymentNode(String name, String environment, int ramMb, String baseLibc, List&lt;ContainerInstance&gt; containers) {}
record ContainerInstance(String name, int estimatedRamMb, String requiredLibc, boolean buildsImagesLocally, List&lt;String&gt; externalTargets) {}

static List&lt;String&gt; validate(DeploymentNode node) {
    List&lt;String&gt; errors = new ArrayList&lt;&gt;();
    int totalRam = 0;
    for (ContainerInstance c : node.containers()) {
        totalRam += c.estimatedRamMb();
        if (!c.requiredLibc().equals("any") &amp;&amp; !c.requiredLibc().equals(node.baseLibc())) {
            errors.add("ABI_MISMATCH on " + node.name() + ": " + c.name()
                    + " requires " + c.requiredLibc() + " but image base is " + node.baseLibc());
        }
        if (c.buildsImagesLocally() &amp;&amp; node.ramMb() &lt;= 6144) {
            errors.add("VPS_BUILD_OOM_RISK on " + node.name() + ": " + c.name()
                    + " builds Docker images on a &lt;= 6 GB RAM node (move build to dedicated build node)");
        }
        if (!node.environment().equals("production")) {
            for (String target : c.externalTargets()) {
                if (target.startsWith("prod-")) {
                    errors.add("SANDBOX_BREACH on " + node.name() + ": non-prod container " + c.name()
                            + " points to " + target + " (must use sandbox target)");
                }
            }
        }
    }
    if (totalRam &gt; node.ramMb() * 0.85) {
        errors.add("RAM_OVERCOMMIT on " + node.name() + ": containers need "
                + totalRam + " MB &gt; 85% of " + node.ramMb() + " MB");
    }
    return errors;
}</code></pre>

<pre><code class="language-bash">java chay/swarch-2-1-c4/04-JavaC4DeploymentValidator.java</code></pre>

<div class="out">=== DEPLOYMENT NODE: vps-single-prod (production, 6144 MB) ===
  STATUS: FAIL (3 violations)
  - VPS_BUILD_OOM_RISK on vps-single-prod: Next.js Web builds Docker images on a &lt;= 6 GB RAM node (move build to dedicated build node)
  - ABI_MISMATCH on vps-single-prod: LabFlow API (Prisma/Spring) requires glibc but image base is musl
  - RAM_OVERCOMMIT on vps-single-prod: containers need 5412 MB &gt; 85% of 6144 MB
=== DEPLOYMENT NODE: dev-macbook (development, 16384 MB) ===
  STATUS: FAIL (2 violations)
  - SANDBOX_BREACH on dev-macbook: non-prod container LabFlow API (dev) points to prod-r2-bucket (must use sandbox target)
  - SANDBOX_BREACH on dev-macbook: non-prod container LabFlow API (dev) points to prod-smtp (must use sandbox target)
=== DEPLOYMENT NODE: vps-single-prod-fixed (production, 6144 MB) ===
  STATUS: PASS (0 deployment violations)</div>

<p><strong>On the Spring Boot side — mapping packages to C4 Level 3 Components:</strong> In a Spring Boot modular monolith, your single executable JAR (<code>labflow-api.jar</code>) is ONE <strong>C4 Level 2 Container</strong>. Inside it, do <em>not</em> draw <code>@RestController</code>, <code>@Service</code>, and <code>@Repository</code> as three giant horizontal boxes — instead, group each domain vertical (<code>com.labflow.booking</code>, <code>com.labflow.equipment</code>, <code>com.labflow.iot</code>, <code>com.labflow.ai</code>) as ONE <strong>C4 Level 3 Component</strong>, exposing only a public service/port while keeping JPA repositories package-private. Here is how that exact LabFlow C4 model looks using Structurizr’s Java API (<em>this snippet is illustrative and not executed here — it requires the <code>com.structurizr:structurizr-core</code> Maven dependency; the equivalent model and drift validation ran live in Demos 1–4 above, and we will dive deeply into Structurizr DSL and C4-PlantUML in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a></em>):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + Structurizr Java API (not executed in this sandbox)</span>
Workspace workspace = new Workspace("LabFlow AI", "C4 model for LabFlow AI");
Model model = workspace.getModel();

Person student = model.addPerson("FPTU Student", "Books lab rooms and IoT kits");
SoftwareSystem labflow = model.addSoftwareSystem("LabFlow AI", "Lab booking, equipment, IoT &amp; AI platform");
SoftwareSystem campusSso = model.addSoftwareSystem("Campus SSO", "External OIDC identity provider");

Container web = labflow.addContainer("Web Application", "Delivers booking and equipment UI", "Next.js + TypeScript");
Container api = labflow.addContainer("LabFlow API", "Enforces booking &amp; kit rules", "Java 21 + Spring Boot");
Container db = labflow.addContainer("Primary Database", "Stores bookings &amp; kit stock", "PostgreSQL 16");

Component booking = api.addComponent("Booking Component", "Validates slots and room bookings (com.labflow.booking)", "Spring Service");
Component equipment = api.addComponent("Equipment Component", "Reserves IoT kits atomically (com.labflow.equipment)", "Spring Service");

student.uses(web, "Books lab rooms and tracks kit loans", "HTTPS");
web.uses(booking, "Submits booking requests", "HTTPS / JSON");
booking.uses(equipment, "Reserves requested kits via public port", "In-process Java call");
booking.uses(campusSso, "Verifies OIDC JWT tokens", "HTTPS / OIDC");
booking.uses(db, "Reads and writes room bookings", "JDBC / Spring Data JPA");
equipment.uses(db, "Reads and locks IoT kit inventory", "JDBC / Spring Data JPA");</code></pre>

<h3>6. Ready-to-copy LabFlow C4 Blueprint, Trade-offs, and ADR-0013</h3>
<p>You can copy the template below directly into <code>docs/architecture/c4-overview.md</code> in your SWP391 / SEP490 repository and keep it updated alongside your pull requests:</p>

<pre><code class="language-text"># LabFlow AI — C4 Architecture Overview (Template)

## 0. Legend &amp; Scope Rules
- [Person]: Human user role interacting with LabFlow AI
- [Software System / Container / Component]: Built and owned by the LabFlow team
- [External System]: Owned outside our team (Campus SSO, LLM Gateway, ESP32 Firmware)
- Arrows: Strictly unidirectional (caller -&gt; callee), verb + protocol/technology
- Trust Boundaries: Internet -&gt; DMZ (Cloudflare + Next.js) -&gt; Private App Net -&gt; Data Net

## 1. Level 1 — System Context (Audience: All Stakeholders)
- FPTU Student [Person] -&gt; LabFlow AI : Books rooms, borrows IoT kits, asks AI assistant [HTTPS]
- Lab Manager [Person] -&gt; LabFlow AI : Approves high-value loans and inspects room status [HTTPS]
- LabFlow AI -&gt; Campus SSO [External] : Verifies student/staff identity [HTTPS / OIDC]
- LabFlow AI -&gt; LLM Gateway [External] : Runs task-routed AI safety reviews [HTTPS / JSON]
- ESP32 Lab Sensor [External] -&gt; LabFlow AI : Pushes room telemetry every 10s [HTTPS / JSON]

## 2. Level 2 — Containers (Audience: Architects, Tech Leads, DevOps, Devs)
- FPTU Student [Person] -&gt; Web Application [Next.js + TS] : Books rooms and tracks loans [HTTPS]
- Lab Manager [Person] -&gt; Web Application [Next.js + TS] : Approves high-value loans and monitors room status [HTTPS]
- Web Application [Next.js + TS] -&gt; LabFlow API [Express + TS / Spring Boot] : Authenticated API calls [HTTPS / JSON]
- LabFlow API -&gt; Primary Database [PostgreSQL 16] : Transactions [SQL]
- LabFlow API -&gt; Cache &amp; Job Queue [Redis] : Caches slots &amp; enqueues AI jobs [RESP]
- LabFlow API -&gt; Lab Manual Storage [Cloudflare R2] : Signed upload/download URLs [HTTPS / S3]
- LabFlow API -&gt; Campus SSO [External] : Verifies student/staff login tokens [HTTPS / OIDC]
- ESP32 Lab Sensor [External] -&gt; LabFlow API : Pushes sensor telemetry batches [HTTPS / JSON]
- AI Background Worker [Node.js Process] -&gt; Cache &amp; Job Queue [Redis] : Pops AI jobs [RESP]
- AI Background Worker -&gt; LLM Gateway [External] : Streams safety review [HTTPS / JSON]
- AI Background Worker -&gt; Primary Database [PostgreSQL 16] : Persists AI result [SQL]

## 3. Level 3 — Components inside LabFlow API (Selective — Backend Squad)
- Booking Component -&gt; Equipment Component (public port), AI Gateway Component (enqueue)
- Equipment Component (owns kit inventory; zero imports from Booking)
- IoT Intake Component (validates sensor keys; isolated from Booking/Equipment)
- AI Gateway Component (enforces daily prompt &amp; USD caps; enqueues to Redis)

## 4. Supplementary Views
- Dynamic View #1: Room Booking + Equipment Lock + Async AI Safety Check (Steps 1-7)
- Deployment View A (Production): Cloudflare Edge + Single 6 GB VPS (Docker Compose, prebuilt images) + Cloudflare R2 + Dedicated Home Build Node
- Deployment View B (Local / CI): Developer laptop running local Postgres/Redis + Mandatory Storage/Email Sandbox</code></pre>

<p><strong>Trade-offs — what you gain, what you pay, and when NOT to draw each C4 level:</strong></p>
<ul>
  <li><strong>What you gain:</strong> One shared mental model from executive sponsors down to junior developers; new OJT interns onboard in 15 minutes instead of guessing across 50 files; Trust Boundaries and Deployment Nodes surface real operational risks (OOM builds, ABI mismatch, prod-key leaks) before launch.</li>
  <li><strong>What you pay:</strong> Every diagram you create becomes an artifact that must stay truthful as the system evolves. Over-documenting Level 3 for every tiny microservice or hand-drawing Level 4 creates maintenance drag and breeds distrust when diagrams lag behind code.</li>
  <li><strong>When NOT to draw a given level on LabFlow:</strong> Never skip Level 1 or Level 2 (even a 1-person project like <code>cuongthai.com</code> benefits from them). <strong>Skip Level 3</strong> for simple CRUD frontends, thin proxies, or single-file cron jobs whose entire structure fits in one screen of folder names. <strong>Never hand-draw Level 4</strong> — generate class views from your IDE only when refactoring a complex domain aggregate.</li>
</ul>

<div class="callout ok">
<p><strong>ADR-0013: Adopt C4 Levels 1–2 plus Selective Level 3, Dynamic &amp; Deployment Views for LabFlow AI</strong></p>
<ul>
  <li><strong>Status:</strong> Accepted (continues from <code>ADR-0012</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Lab 1</a>).</li>
  <li><strong>Context:</strong> LabFlow AI’s 4-student team must present clearly to non-technical thesis reviewers while onboarding new developers and preventing deployment/security mistakes on a single 6 GB RAM VPS.</li>
  <li><strong>Decision:</strong> Standardize on <strong>C4 Level 1 (Context)</strong>, <strong>Level 2 (Containers with Trust Boundaries)</strong>, <strong>Deployment Views (Prod + Local Sandbox)</strong>, and <strong>Dynamic Views</strong> for key async workflows; maintain <strong>Level 3 (Components)</strong> only for <code>LabFlow API</code> guarded by a CI drift test (Demo 3); pair with <strong>UML Sequence / Statechart</strong> for branching protocols and booking state lifecycles; <strong>ban hand-drawn Level 4 diagrams</strong>.</li>
  <li><strong>Rejected Alternatives:</strong> (1) Full 14-diagram UML package — too slow to maintain, unreadable to non-technical stakeholders; (2) Ad-hoc PowerPoint boxes without legends — caused confusion over whether frontend talks directly to PostgreSQL.</li>
  <li><strong>Consequences:</strong> <em>Gain:</em> 15-minute onboarding, clear trust boundaries, verifiable Level 3 boundaries in CI. <em>Cost:</em> Team must update C4 manifests whenever adding a new container or cross-component dependency (mitigated by Diagrams as Code in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>).</li>
  <li><strong>Revisit Trigger &amp; When NOT to use:</strong> Revisit if LabFlow splits into multiple independently deployed backend services (requiring a System Landscape view and per-service Level 3 owners). Do NOT enforce Level 3 manifests on throwaway spikes or prototype scripts.</li>
</ul>
</div>

<h3>7. How real engineering teams use C4 at work</h3>
<ul>
  <li><strong>15-minute OJT / new-hire onboarding:</strong> On Day 1 at a product company or FPT Software project, your Tech Lead pulls up the C4 Level 1 and Level 2 diagrams on a shared screen. Within 15 minutes you know every external partner, every database, every queue, and where your first ticket lives — instead of reading 200 files blindly.</li>
  <li><strong>Client kickoff &amp; BrSE alignment in outsourcing:</strong> In outsourcing engagements (such as FPT Software projects with Japanese or global clients), Solution Architects and BrSEs put <strong>C4 Level 1 + Deployment Diagram</strong> in the kickoff deck to lock down external system boundaries, VPN/firewall ports, and staging vs. production isolation before a single sprint begins.</li>
  <li><strong>Pull-request living documentation:</strong> Strong teams never bury C4 diagrams in a dead Confluence page edited once a year. They store the diagram source right inside Git alongside the code (which you will automate in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>) and embed C4 Views into their architecture dossier (which you will structure with arc42 in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Lesson 2.4</a>).</li>
  <li><strong>Selective zoom in architecture reviews:</strong> When proposing a new async worker or external payment integration, engineers bring <em>two</em> diagrams to the review: the updated Level 2 Container diagram (showing the new box and trust boundary) and one concise Dynamic diagram (5–7 steps showing the happy path + timeout budget).</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] "In the C4 model, is a C4 Container the same thing as a Docker container?"</strong>
    <ul>
      <li><em>Sample answer:</em> "No. A C4 Container is any separately runnable/deployable unit or data store that must exist for the system to work — such as a Next.js app, an Express/Spring API, a PostgreSQL database, a Redis cache, or a Cloudflare R2 bucket — even if you run everything without Docker. Docker is a deployment technology that belongs on the <strong>C4 Deployment diagram</strong> or in a container’s technology label."</li>
      <li><em>Follow-up ("why"):</em> "Then where would you draw Prisma ORM or Express Router?" — Answer: Inside the technology tag of the API Container (or inside Level 3/4), never as a separate C4 Container because a library cannot run independently.</li>
      <li><em>Common mistake:</em> Saying "Yes, each box in Level 2 is one service in <code>docker-compose.yml</code>" — which breaks immediately for browser SPAs, mobile apps, and managed cloud buckets like R2/S3.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 0–1 yr] "Why not put Context, Containers, Components, and database tables on one single diagram so everyone sees everything at once?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Because different audiences need different zoom levels, just like Google Maps. A PM or client needs Level 1 Context to verify scope and external integrations; a developer needs Level 2 Containers to see protocols and trust boundaries. Mixing tables and controllers into Level 2 makes the diagram unreadable to business stakeholders and forces constant redraws every time a column or class changes."</li>
      <li><em>Follow-up ("why"):</em> "What four things must appear on every arrow and diagram so a stranger can read it without you in the room?" — Answer: Unidirectional caller-to-callee direction, an active verb, the protocol/technology, plus a diagram title, scope, and legend.</li>
      <li><em>Common mistake:</em> Answering "because C4 rules say so" without tying zoom levels to audience needs and rate of change.</li>
    </ul>
  </li>
  <li><strong>[Mid / 1–2 yrs] "C4 has a Dynamic diagram — so do we still need UML Sequence or Statechart diagrams?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Yes, they complement each other. A C4 Dynamic diagram is great for walking through one linear runtime flow across existing containers (for example, submitting a LabFlow booking, committing to Postgres, and queuing an async AI check to avoid Cloudflare’s timeout). Once a flow has complex <code>alt</code>/<code>opt</code>/<code>retry</code> branches or an entity has rich lifecycle transitions like a booking state machine, UML Sequence and Statechart diagrams express those rules far more cleanly."</li>
      <li><em>Follow-up ("why"):</em> "What about C4 Level 4?" — Answer: Almost never hand-drawn; generate from the IDE on demand because hand-maintained class diagrams rot within days.</li>
      <li><em>Common mistake:</em> Claiming "UML is dead and C4 replaces all of UML," which signals textbook buzzwords rather than real project experience.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ yrs] "At our company, every architecture diagram in Confluence is six months outdated. How do you stop diagram rot?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Three levers together: first, limit hand-maintained diagrams to slow-changing levels (Level 1, Level 2, Deployment) and ban hand-drawn Level 4; second, store diagrams as code in the same Git repo as the service so PR reviewers check diagram diffs alongside code diffs; third, attach lightweight CI fitness checks (like verifying Level 3 component folders and import edges against a manifest, or ArchUnit/Spring Modulith rules) so undocumented arrows fail the build automatically."</li>
      <li><em>Follow-up ("why"):</em> "How do you avoid leaking security details if the repo or wiki is widely shared?" — Answer: Draw explicit Trust Boundaries and TLS/Auth requirements, but strip real internal IPs, secret keys, and unpatched patch versions from shared diagrams.</li>
      <li><em>Common mistake:</em> Proposing "we’ll hold a monthly meeting to update Draw.io slides manually" — manual discipline alone always loses to sprint deadlines.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-2-1-c4/01-c4-model-zoom-explorer.ts</code> and trace every arrow in Level 2 back to its parent Level 1 system boundary. Add one new external system (e.g., <code>Email Notification Service</code>) and a matching Level 2 arrow from <code>AI Background Worker</code>, then re-run.</li>
  <li>Run <code>node chay/swarch-2-1-c4/02-c4-notation-and-trap-linter.ts</code> and read all 8 errors on <code>badStudentDiagram</code>. Now intentionally break <code>cleanLabFlowDiagram</code> by setting <code>hasLegend: false</code> and changing one arrow to <code>bidirectional: true</code>; confirm the linter catches both.</li>
  <li>Run <code>node --no-warnings --test --test-reporter=spec chay/swarch-2-1-c4/03-c4-component-drift-guard.test.ts</code>. Next, open <code>chay/swarch-2-1-c4/labflow-api/src/iot-intake/iot-intake-component.ts</code>, temporarily add an import from <code>../booking/booking-component.ts</code>, re-run the test to watch Test 2 turn RED, then revert it back to GREEN.</li>
  <li>Run <code>java chay/swarch-2-1-c4/04-JavaC4DeploymentValidator.java</code> (using JDK 21) and inspect why <code>vps-single-prod</code> and <code>dev-macbook</code> fail while <code>vps-single-prod-fixed</code> passes. Copy the LabFlow C4 Blueprint from Section 6 and adapt Levels 1–2 + Deployment for your own capstone topic from Milestone 0.</li>
</ol>
<p><strong>Done when:</strong> All four scripts run cleanly on your machine, you have witnessed Test 2 in <code>03-c4-component-drift-guard.test.ts</code> flip RED on an undocumented import and return to <code>3 pass / 0 fail</code>, and you have a draft <code>c4-overview.md</code> with a Legend and Trust Boundaries for your capstone project.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">System Context (Level 1)</span><span class="v">The widest C4 zoom level showing your entire software system as one box surrounded by users and external systems.</span></div>
  <div class="kv"><span class="k">C4 Container (Level 2)</span><span class="v">Any separately runnable/deployable application, worker, or data store (e.g., Next.js, Express API, PostgreSQL, R2) — NOT a Docker container.</span></div>
  <div class="kv"><span class="k">Component (Level 3)</span><span class="v">A cohesive group of code modules/classes behind a clear boundary inside ONE Container, communicating via in-process calls.</span></div>
  <div class="kv"><span class="k">Code Diagram (Level 4)</span><span class="v">Class/interface-level detail inside one Component; generate automatically from the IDE instead of drawing by hand.</span></div>
  <div class="kv"><span class="k">Dynamic Diagram</span><span class="v">A supplementary C4 view adding numbered runtime steps (1, 2, 3…) onto existing static Containers or Components for one scenario.</span></div>
  <div class="kv"><span class="k">Deployment Diagram</span><span class="v">A supplementary C4 view mapping Container instances onto real Deployment Nodes (VPS, browser, CDN edge, build machine, local sandbox).</span></div>
  <div class="kv"><span class="k">Trust Boundary</span><span class="v">A dashed security perimeter (e.g., Internet vs. Private App Net vs. Data Net) marking where authentication, TLS, and validation must be enforced.</span></div>
  <div class="kv"><span class="k">Diagram Rot</span><span class="v">Architecture diagrams drifting out of sync with real production code — prevented by skipping hand-drawn Level 4 and guarding Level 3 in CI.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>C4 is Google Maps for software architecture:</strong> four consistent zoom levels (Context → Containers → Components → Code) so every audience sees only the detail they need.</li>
  <li><strong>C4 Container ≠ Docker container:</strong> a Container is any separately runnable unit or data store; libraries like Prisma ORM or Express Router stay inside technology labels, never as Container boxes.</li>
  <li><strong>Notation-independent, label-strict:</strong> <code>Person</code> and <code>Software System</code> boxes (Level 1) carry Name + Type + Description, while <code>Container</code>, <code>Component</code>, <code>Deployment Node</code>, and arrows add Technology; every arrow is unidirectional with verb + protocol; every diagram needs Title + Scope + Legend + Trust Boundaries.</li>
  <li><strong>Use supplementary views when static boxes aren’t enough:</strong> System Landscape for org portfolios, Dynamic diagrams for linear runtime flows, and Deployment diagrams for real hardware/OS/sandbox constraints (exposing OOM builds, ABI mismatches, and prod-key leaks early).</li>
  <li><strong>Pair C4 with UML:</strong> use C4 for Levels 1–3 and Deployment, and drop into UML Sequence or Statechart for complex branching protocols and state lifecycles; never hand-draw Level 4.</li>
  <li><strong>Next up:</strong> In <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2 (Diagrams as Code)</a>, you will turn this exact LabFlow C4 model into version-controlled Structurizr DSL and C4-PlantUML rendered automatically in CI — then master <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">ADR lifecycles (2.3)</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">arc42 / ISO 42010 (2.4)</a>. Track your progress along the <a href="/roadmap/software-architect">Software Architect</a> and <a href="/roadmap/backend">Backend Developer</a> roadmaps.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture — Simon Brown</span><span class="lc-sub">Official reference covering all four abstraction levels, notation guidelines, checklists, and supplementary System Landscape, Dynamic, and Deployment diagrams.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Structurizr Documentation</span><span class="lc-sub">Official guide by Simon Brown for building one C4 model and generating multiple consistent views (preview for Lesson 2.2).</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">See how C4 Context, Building Block (Container/Component), Runtime (Dynamic), and Deployment views slot straight into arc42 sections 3, 5, 6, and 7.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Pair C4 diagrams (the "what") with ADRs (the "why", like ADR-0013) so future teammates understand both structure and rationale.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F Curriculum</span><span class="lc-sub">Official software architecture certification body explaining views, viewpoints, notation discipline, and stakeholder communication.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in TypeScript stripping and node:test used to guard C4 Level 3 boundaries against code drift in Demo 3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Mô hình C4</span>
<h2>Vẽ kiến trúc như Google Maps: mô hình C4 từ ngữ cảnh hệ thống xuống tới mã nguồn</h2>
<p class="lead">Xuyên suốt Chương 1 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">1.6</a>), bạn đã biết cách rút ra tối đa ba đặc tính chủ đạo, viết kịch bản chất lượng kiểm được, cân đo đánh đổi và ghi lại <code>ADR-0012</code>. Nhưng mọi quyết định đó sẽ chết yểu nếu cả đội không thể hình dung hệ thống trông ra sao. Bài này dạy bạn <strong>mô hình C4 của Simon Brown</strong> — bốn mức phóng to, kỷ luật ký hiệu tối giản và chú giải, các sơ đồ phụ (động và triển khai), cách phối hợp C4 với UML đã học ở SWD392 — kèm bốn demo chạy thật bằng Node.js/TypeScript và Java 21.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">SWD392 1.2 — Các sơ đồ UML bạn phải đọc &amp; vẽ</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 — Ôn tập phương pháp thiết kế &amp; ký pháp</a>, và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do">Đọc code cũ 2.5 — Vẽ lại điều đã hiểu</a>: bốn sơ đồ UML cốt lõi, quan hệ/bội số trong biểu đồ lớp, và phác thảo nhanh C4 Context/Container khi đọc mã nguồn lạ. Ở đây không giảng lại phần nền đó — ta đi sâu trọn vẹn bốn mức phóng to C4, quy tắc ký hiệu và ranh giới tin cậy, sơ đồ động và triển khai, chốt tự động chống lệch pha với mã nguồn, cùng mẫu tài liệu hoàn chỉnh cho LabFlow AI và <code>ADR-0013</code>.</p></div>

<h3>1. Vì sao phần lớn sơ đồ kiến trúc bị bỏ xó — và bốn mức phóng to của mô hình C4</h3>
<p>Mở bất kỳ bộ slide đồ án sinh viên (SWP391 hay SEP490) hoặc trang wiki nội bộ nào, bạn rất dễ bắt gặp một "nồi lẩu hộp và mũi tên": hình người que chỉ vào một ô ghi <em>Backend</em>, nằm cạnh logo <em>Prisma</em>, một mũi tên hai đầu ghi <em>uses</em> nối sang lớp <em>BookingController</em>, còn góc dưới thả thêm năm bảng SQL. Quản lý dự án (PM) không biết hệ thống nối với bên ngoài nào; DevOps không biết phải triển khai mấy tiến trình; thực tập sinh mới vào không biết thư mục nào lo việc gì.</p>

<p>Để trị dứt điểm căn bệnh truyền đạt đó, <strong>Simon Brown</strong> đề xuất <strong>mô hình C4</strong> (viết tắt của <em>Context — Ngữ cảnh, Containers — Đơn vị triển khai, Components — Thành phần chức năng, Code — Mã nguồn</em> — <a href="https://c4model.com/" target="_blank" rel="noopener">c4model.com</a>). Liên tưởng đời thường dễ nhớ nhất chính là <strong>Google Maps</strong>. Khi lên kế hoạch đi từ TP.HCM ra Đà Nẵng, bạn không mở một tấm bản đồ duy nhất vẽ chi chít từng ổ cắm điện trong mọi phòng khách sạn cả nước. Bạn nhìn bản đồ quốc gia trước, rồi phóng to vào đường phố quận/thành phố, phóng to vào sơ đồ mặt bằng toà nhà, và chỉ soi bản vẽ dây điện trong phòng nếu bạn là thợ điện đang sửa ổ cắm. Mô hình C4 áp đúng kỷ luật phóng to đó vào kiến trúc phần mềm:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mức 1 · Context<br>(Ngữ cảnh · Bản đồ quốc gia)</span><span class="lz-v"><strong>Toàn bộ hệ thống phần mềm của bạn chỉ là MỘT chiếc hộp</strong>, bao quanh là <strong>Con người (Person)</strong> và các <strong>Hệ thống bên ngoài (External System)</strong> giao tiếp với nó. Không đưa chi tiết công nghệ bên trong. <em>Người đọc:</em> tất cả mọi người — PM, khách hàng, giảng viên, hội đồng đồ án.</span></div>
  <div class="lz-layer"><span class="lz-k">Mức 2 · Containers<br>(Đơn vị chạy · Bản đồ thành phố)</span><span class="lz-v">Phóng to vào bên trong chiếc hộp hệ thống để thấy mọi <strong>đơn vị chạy/triển khai riêng hoặc kho dữ liệu</strong> (ứng dụng web, REST API, worker chạy nền, PostgreSQL, Redis, Cloudflare R2) kèm công nghệ và giao thức. <em>Người đọc:</em> kiến trúc sư, tech lead, lập trình viên, DevOps/SRE.</span></div>
  <div class="lz-layer"><span class="lz-k">Mức 3 · Components<br>(Thành phần · Mặt bằng toà nhà)</span><span class="lz-v">Phóng to vào bên trong <strong>ĐÚNG MỘT Container</strong> (ví dụ <code>LabFlow API</code>) để thấy các khối chức năng logic lớn (<code>Booking Component</code>, <code>Equipment Component</code>, <code>IoT Intake</code>, <code>AI Gateway</code>) và cách chúng gọi nhau. <em>Người đọc:</em> đội backend/frontend trực tiếp giữ container đó.</span></div>
  <div class="lz-layer"><span class="lz-k">Mức 4 · Code<br>(Mã nguồn · Bản vẽ dây điện)</span><span class="lz-v">Phóng to vào bên trong <strong>ĐÚNG MỘT Component</strong> để thấy từng lớp (class), giao diện (interface), kiểu TypeScript hay hàm (biểu đồ lớp UML / ERD). <strong>Hầu như KHÔNG BAO GIỜ vẽ tay</strong> — hãy để IDE tự sinh khi cần vì mã nguồn thay đổi mỗi ngày.</span></div>
</div>

<p>Hãy soi cả bốn mức đó ngay trên dự án xuyên suốt của khoá — <strong>LabFlow AI</strong> (đặt phòng lab, mượn bộ thiết bị IoT, thu dữ liệu cảm biến ESP32 và chạy trợ lý AI kiểm tra an toàn phòng thí nghiệm):</p>
<ul>
  <li><strong>Mức 1 — System Context (Ngữ cảnh hệ thống):</strong> Toàn bộ LabFlow AI là một chiếc hộp duy nhất ở giữa. Xung quanh có hai nhóm người dùng (<em>Sinh viên FPTU</em> và <em>Quản lý phòng lab</em>) cùng ba hệ thống bên ngoài đội bạn không sở hữu (<em>Campus SSO</em> — đăng nhập một lần — xác thực qua OIDC (<em>OpenID Connect</em> — chuẩn xác thực danh tính trên nền OAuth 2.0), <em>LLM Gateway</em> định tuyến gọi AI kèm trần chi phí, và <em>ESP32 Lab Sensor</em> gửi dữ liệu nhiệt độ/điện năng mỗi 10 giây). Giảng viên hội đồng nắm trọn ranh giới bài toán trong 15 giây.</li>
  <li><strong>Mức 2 — Containers (Đơn vị chạy / kho dữ liệu độc lập):</strong> Mở nắp hộp LabFlow AI, bạn thấy sáu C4 Container: <code>Web Application</code> (Next.js + TypeScript), <code>LabFlow API</code> (Node.js + Express + TypeScript — hoặc Spring Boot bên nhánh Java), <code>AI Background Worker</code> (tiến trình Node.js chạy nền lo việc kiểm tra an toàn AI chậm), <code>Primary Database</code> (PostgreSQL 16 qua Prisma), <code>Cache &amp; Job Queue</code> (Redis) và <code>Lab Manual Storage</code> (Cloudflare R2). Để ý vì sao <code>AI Background Worker</code> là một container riêng: nó chạy như tiến trình độc lập để lời gọi LLM tốn thời gian không bao giờ làm nghẽn request HTTP hay dính cắt kết nối ở proxy.</li>
  <li><strong>Mức 3 — Components (Khối chức năng bên trong 1 container):</strong> Chỉ phóng to riêng vào <code>LabFlow API</code>, ta thấy bốn khối rõ ràng: <code>Booking Component</code>, <code>Equipment Component</code>, <code>IoT Intake Component</code> và <code>AI Gateway Component</code>. Cả bốn nằm trong <strong>cùng một tiến trình Node.js (hoặc JVM)</strong> — gọi qua lại là lời gọi hàm trong bộ nhớ, không đi qua mạng.</li>
  <li><strong>Mức 4 — Code (Mã nguồn):</strong> Phóng to vào <code>Equipment Component</code>, bạn thấy từng giao diện TypeScript thật (<code>EquipmentPort</code>, <code>reserveKit()</code>) hoặc lớp Java (<code>EquipmentService</code>, <code>KitStockRecord</code>). Đọc thẳng trong VS Code/IntelliJ luôn khớp mã nguồn thật; ngồi vẽ tay trên Draw.io thì ngay chiều mai đã sai.</li>
</ul>

<p>Dưới đây là cách tác nhân bên ngoài (Mức 1) và các container bên trong (Mức 2) của LabFlow AI ghép khớp nhau mà không trộn lẫn cấp độ trừu tượng:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">L1</span><div class="lz-nbody"><div class="lz-ntitle">Người dùng &amp; Hệ thống ngoài ranh giới LabFlow</div><div class="lz-nsub"><strong>FPTU Student</strong> &amp; <strong>Lab Manager</strong> [Person] → HTTPS tới Web App · <strong>ESP32 Lab Sensor</strong> [External System] → gửi lô dữ liệu HTTPS/JSON tới LabFlow API · <strong>Campus SSO</strong> [External System] &amp; <strong>LLM Gateway</strong> [External System].</div></div></div>
  <div class="lz-node"><span class="lz-badge">L2</span><div class="lz-nbody"><div class="lz-ntitle">Web Application [Container: Next.js + TypeScript]</div><div class="lz-nsub">Hiển thị lịch đặt phòng, danh mục thiết bị và khung chat AI trên trình duyệt. Chỉ gọi REST API có xác thực (<code>HTTPS / JSON</code>) tới <code>LabFlow API</code> — tuyệt đối không chọc thẳng vào PostgreSQL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">L2</span><div class="lz-nbody"><div class="lz-ntitle">LabFlow API [Container: Node.js + Express + TypeScript]</div><div class="lz-nsub">Kiểm tra trùng lịch đặt phòng, giữ tồn kho bộ kit nguyên tử, xác thực token Campus SSO, nhận dữ liệu cảm biến IoT và chặn trần câu hỏi/chi phí AI theo ngày. Nói chuyện với PostgreSQL, Redis, Cloudflare R2 và Campus SSO.</div></div></div>
  <div class="lz-node"><span class="lz-badge">L2</span><div class="lz-nbody"><div class="lz-ntitle">AI Background Worker [Container: Node.js Worker Process]</div><div class="lz-nsub">Lấy việc kiểm tra an toàn phòng lab từ hàng đợi Redis qua <code>RESP</code> (<em>REdis Serialization Protocol</em> — giao thức truyền dữ liệu của Redis trên TCP), gửi stream tới <code>LLM Gateway</code> bên ngoài (<code>HTTPS / JSON</code>), rồi ghi kết quả duyệt vào PostgreSQL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">L2</span><div class="lz-nbody"><div class="lz-ntitle">Ba kho dữ liệu &amp; tệp [3 C4 Container riêng biệt]</div><div class="lz-nsub"><strong>Primary Database</strong> [PostgreSQL 16] lưu lịch đặt, tồn kho và bảng outbox · <strong>Cache &amp; Job Queue</strong> [Redis] lưu đệm khung giờ trống và hàng đợi việc AI · <strong>Lab Manual Storage</strong> [Cloudflare R2] chứa tài liệu hướng dẫn và ảnh thiết bị.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm "Container" trong C4 với "Docker container" (hoặc vẽ thư viện npm/Maven thành Container).</strong> Trong mô hình C4, một <strong>Container</strong> là <em>bất kỳ thứ gì phải chạy riêng hoặc lưu trữ riêng để hệ thống hoạt động được</em>: ứng dụng Next.js, máy chủ Express, tệp Spring Boot JAR, cơ sở dữ liệu PostgreSQL, Redis, ứng dụng di động, hay thùng lưu trữ Cloudflare R2 — bất kể bạn có dùng Docker hay không. Ngược lại, <strong>Prisma ORM</strong>, <strong>Express Router</strong>, <strong>Hibernate</strong> hay <strong>Spring Security</strong> chỉ là <em>thư viện (library)</em> chạy chung bên trong tiến trình API; chúng thuộc phần nhãn công nghệ của <code>LabFlow API</code>, TUYỆT ĐỐI không vẽ thành hộp C4 Container riêng.</p></div>

<p><strong>Nếu… thì sao?</strong> Giả sử nhóm SWP391 bốn người nhồi cả người dùng, dịch vụ Docker, Express router, Prisma client và 12 bảng SQL lên chung một slide "Kiến trúc hệ thống" khi bảo vệ giữa kỳ. Chỉ sau hai phút, giảng viên hỏi: <em>"Frontend Next.js có nối thẳng PostgreSQL không hay qua API? Cảm biến ESP32 bắn dữ liệu vào đâu?"</em> Vì Mức 1, Mức 2, Mức 3 và bảng dữ liệu bị trộn làm một, không ai — kể cả thành viên trong nhóm — lần nổi đường đi của một request. Chỉ cần tách slide đó thành một sơ đồ Mức 1 (Context) gọn gàng và một sơ đồ Mức 2 (Container) sắc nét, phần lớn câu hỏi cấu trúc của hội đồng đã tự có lời đáp.</p>

<h3>2. Ký hiệu tối giản, kỷ luật dán nhãn và chú giải (Legend)</h3>
<p>Khác với UML — nơi hình thoi rỗng là aggregation còn hình thoi đặc là composition — <strong>C4 cố ý độc lập ký hiệu (notation-independent)</strong>. Simon Brown nhận ra một sự thật rất đời: <em>người ta hiếm khi hiểu sai sơ đồ vì hình hộp vuông hay bo góc; họ hiểu sai vì hộp thiếu nhãn, mũi tên mù mờ và không có chú giải</em>. Hãy nghĩ tới <strong>bản đồ tàu điện ngầm hay biển báo giao thông</strong>: bạn không cần hình vẽ 3D cầu kỳ của đoàn tàu mới biết lên tuyến nào; bạn cần tên ga rõ ràng, màu tuyến đi kèm mã chữ (để người mù màu vẫn đọc được), chiều đi một hướng và bảng chú giải ở góc.</p>

<p>Mọi sơ đồ C4 bạn vẽ — dù trên bảng trắng, Excalidraw hay viết bằng mã ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a> — phải tuân thủ bốn quy tắc dán nhãn sắt đá:</p>
<ol>
  <li><strong>Hộp đủ thông tin (3 thông tin ở Mức 1; bổ sung Công nghệ từ Mức 2 trở xuống):</strong> Đừng bao giờ vẽ chiếc hộp chỉ ghi cụt lủn <code>API</code> hay <code>DB</code>. Ở Mức 1, hộp <code>Person</code> và <code>Software System</code> gồm <strong>3 thông tin: Tên + Loại + Mô tả</strong> (không gắn nhãn công nghệ bên trong). Nhãn <strong>Công nghệ</strong> chỉ áp dụng từ <code>Container</code> (Mức 2), <code>Component</code> (Mức 3), <code>Deployment Node</code> và trên các mũi tên — ví dụ: <code>LabFlow API</code> · <code>[Container: Node.js + Express + TypeScript]</code> · <em>"Kiểm tra luật đặt phòng, giữ tồn kho kit và nhận dữ liệu IoT."</em></li>
  <li><strong>Mũi tên một chiều kèm động từ + giao thức:</strong> Cấm tuyệt đối mũi tên hai đầu (<code>&lt;--&gt;</code>) với nhãn chung chung kiểu <code>"uses"</code> hay <code>"data"</code>. Mỗi mũi tên đi từ bên gọi sang bên được gọi, mang động từ hành động kèm giao thức/công nghệ — ví dụ: <code>Đọc &amp; ghi lịch đặt [TCP / SQL qua Prisma]</code> hoặc <code>Xác thực token đăng nhập [HTTPS / OIDC]</code>. Dù phản hồi HTTP trả ngược về, <strong>chiều phụ thuộc (dependency direction)</strong> vẫn chỉ có một chiều.</li>
  <li><strong>Có Tiêu đề, Phạm vi và Chú giải (Legend):</strong> Ghi rõ cấp độ và hệ thống/container ngay ở tiêu đề (vd: <em>"Sơ đồ Container cho LabFlow AI"</em>), và đặt bảng Chú giải giải thích màu sắc, hình khối, viền nét đứt. Không bao giờ chỉ dựa vào màu — luôn kèm nhãn chữ như <code>[Person]</code>, <code>[Container]</code>, <code>[External System]</code> để đồng đội mù màu hoặc bản in đen trắng nộp trường vẫn đọc hoàn toàn rõ ràng.</li>
  <li><strong>Mỗi hình đúng một mức phóng to:</strong> Mức 1 chỉ có Người và Hệ thống; Mức 2 chỉ phóng to Container của một hệ thống (kèm Người và Hệ thống ngoài giao tiếp với chúng); Mức 3 chỉ phóng to Component của một Container (kèm Container/Hệ thống lân cận mà chúng gọi tới).</li>
</ol>

<table>
<thead>
  <tr>
    <th>Thói quen vẽ yếu hay gặp</th>
    <th>Kỷ luật C4 (Rõ ràng &amp; bảo vệ được)</th>
    <th>Ví dụ cụ thể trên LabFlow AI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>Hộp chỉ ghi <code>Backend</code> kèm mỗi logo Node.js</td>
    <td>Tên + Loại (+ Công nghệ từ Mức 2) + 1 câu trách nhiệm</td>
    <td><code>LabFlow API [Container: Express + TS]</code> — Kiểm tra lịch đặt phòng, giữ tồn kho kit và nhận dữ liệu IoT</td>
  </tr>
  <tr>
    <td>Mũi tên hai đầu <code>&lt;--&gt;</code> ghi <code>uses</code></td>
    <td>Mũi tên một chiều bên gọi → bên được gọi + động từ + giao thức</td>
    <td><code>Web App --&gt; LabFlow API : Gọi endpoint đặt phòng [HTTPS / JSON]</code></td>
  </tr>
  <tr>
    <td>Tô nhiều màu nhưng không có Chú giải (Legend)</td>
    <td>Có Chú giải + nhãn chữ (an toàn khi in đen trắng / mù màu)</td>
    <td>Xanh = Container của LabFlow · Xám = Hệ thống ngoài · Nét đứt = Ranh giới hệ thống / tin cậy</td>
  </tr>
  <tr>
    <td>Trộn <code>Prisma ORM</code> và <code>BookingController</code> vào Mức 2</td>
    <td>Để thư viện trong nhãn công nghệ; đẩy lớp về Mức 3/4</td>
    <td><code>Primary Database [PostgreSQL 16]</code> nhận mũi tên <code>[SQL / Prisma]</code> từ <code>LabFlow API</code></td>
  </tr>
</tbody>
</table>

<p><strong>Góc kẻ xấu &amp; bảo mật — Bản đồ kiến trúc bị lộ &amp; Ranh giới tin cậy tàng hình:</strong> Sơ đồ C4 có hai mặt bảo mật rất sắc mà tài liệu nhập môn hay bỏ quên:</p>
<ul>
  <li><strong>Lộ thông tin triển khai nhạy cảm trên sơ đồ công khai:</strong> Nếu bạn đẩy một sơ đồ C4 Deployment lên kho GitHub công khai mà ghi nguyên địa chỉ IP máy chủ thật, phiên bản lẻ chưa vá của cơ sở dữ liệu, tên máy chủ quản trị nội bộ hay URL nhà cung cấp cổng LLM, bạn vừa tặng kẻ tấn công một bản đồ trinh sát miễn phí. Hãy áp đúng nguyên tắc vận hành của <strong>cuongthai.com</strong>: thể hiện kiến trúc logic và chốt kiểm soát bảo mật, tuyệt đối không ghi IP thật, khoá bí mật, token hay tên máy chủ nội bộ.</li>
  <li><strong>Quên vẽ Ranh giới tin cậy (Trust Boundary):</strong> Khi sơ đồ Mức 2 bỏ qua khung nét đứt tách <code>Internet / Không tin cậy</code>, <code>DMZ</code> (<em>Demilitarized Zone</em> — vùng mạng đệm tiếp xúc Internet), <code>Mạng ứng dụng nội bộ (Private App Net)</code> và <code>Mạng dữ liệu (Data Net)</code> — đồng thời bỏ qua ghi chú TLS/Xác thực trên mũi tên vượt biên — lập trình viên vội deadline rất dễ mở nhầm cổng PostgreSQL <code>5432</code> hay Redis <code>6379</code> ra <code>0.0.0.0</code>, hoặc cho trình duyệt gọi thẳng vào dịch vụ nội bộ. Ở Demo 2 dưới đây, bộ kiểm tự động C4 bắt gọn cả <code>ERR_TRUST_BOUNDARY_LEAK</code> (Internet chọc thẳng DataNet) lẫn <code>ERR_UNPROTECTED_BOUNDARY</code> (vượt biên thiếu ghi chú TLS/Auth).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vẽ mũi tên hai đầu (<code>&lt;--&gt;</code>) và dùng động từ mù mờ ("uses", "talks to").</strong> Sinh viên hay vẽ <code>Web App &lt;--&gt; API</code> vì nghĩ "request đi sang phải còn JSON response trả về bên trái". Trong sơ đồ kiến trúc, mũi tên biểu diễn <strong>bên nào chủ động khởi tạo kết nối và phụ thuộc vào bên kia</strong>, KHÔNG biểu diễn gói tin TCP quay về. Mũi tên hai đầu làm mất dấu phụ thuộc vòng, che mờ luật tường lửa (bên nào phải mở cổng 443?) và che luôn bên nào chết kéo theo bên nào. Nếu hai container thật sự chủ động gọi qua lại (vd API gửi yêu cầu, lát sau Hệ thống ngoài bắn webhook gọi ngược về), hãy vẽ <strong>hai mũi tên một chiều riêng biệt</strong> kèm động từ và giao thức rõ ràng.</p></div>

<h3>3. Các sơ đồ phụ của C4: Toàn cảnh hệ thống (Landscape), Sơ đồ động (Dynamic) và Sơ đồ triển khai (Deployment)</h3>
<p>Bốn mức C4 tĩnh trả lời câu hỏi <em>"Có những chiếc hộp nào và chúng nối dây ra sao?"</em> — giống bản vẽ mặt bằng tĩnh của một bệnh viện. Nhưng đi làm thật, bạn lập tức gặp ba câu hỏi mà bốn mức tĩnh chưa giải đáp hết: <em>"Hệ thống của ta nằm ở đâu trong bức tranh cả trường/công ty?"</em>, <em>"Khi một sinh viên đặt phòng, các container phối hợp theo đúng thứ tự bước nào?"</em>, và <em>"Mỗi container thật sự chạy trên VPS, CDN hay máy Docker nào?"</em> C4 bổ sung ba <strong>sơ đồ phụ (supplementary diagrams)</strong> tái sử dụng đúng các hộp có sẵn:</p>

<ol>
  <li><strong>System Landscape diagram (Sơ đồ toàn cảnh hệ thống — "Mức 0"):</strong> Lùi thêm một bước <em>lớn hơn</em> Mức 1 Context để nhìn toàn bộ danh mục hệ thống trong tổ chức (vd Cổng đào tạo FPTU, Campus SSO, Hệ thống Thư viện, ERP Quản lý tài sản và LabFlow AI đứng cạnh nhau). Đây là góc nhìn quen thuộc của <strong>Enterprise</strong> và <strong>Solution Architect</strong> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">Bài 1.5</a>.</li>
  <li><strong>Dynamic diagram (Sơ đồ động):</strong> Dùng lại đúng các Container Mức 2 (hoặc Component Mức 3) đã có và đánh <strong>số thứ tự từng bước</strong> (<code>1</code>, <code>2</code>, <code>3</code>…) lên mũi tên để kể <strong>một câu chuyện chạy thật cụ thể</strong>. Nhìn sơ đồ động dưới đây, bạn hiểu ngay vì sao LabFlow AI đẩy bước kiểm tra an toàn AI sang hàng đợi bất đồng bộ thay vì giữ request HTTP chờ (xem chi tiết thiết kế HTTP <code>202 Accepted</code> ở <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1 — API bất đồng bộ</a>):</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sinh viên → Web App</span><span class="lz-d">Gửi biểu mẫu đặt phòng (Phòng B204 + 2 bộ kit ESP32 + bản kế hoạch an toàn PDF) qua <code>HTTPS</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Web App → LabFlow API</span><span class="lz-d">Gửi <code>POST /api/bookings</code> kèm Bearer JWT lấy từ Campus SSO (<code>HTTPS / JSON</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">LabFlow API → PostgreSQL</span><span class="lz-d">Chạy một giao dịch SQL nguyên tử: ghi đơn đặt + trừ tồn kho kit + ghi nhật ký kiểm toán.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">LabFlow API → Redis</span><span class="lz-d">Đẩy việc <code>ai:safety-check</code> vào hàng đợi (<code>RESP</code>) rồi trả ngay <code>202 Accepted</code> để tác vụ AI chậm không bao giờ bị Cloudflare cắt ở ngưỡng ~100–125 giây (lỗi <code>524</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">AI Background Worker → Cache &amp; Job Queue</span><span class="lz-d">Lấy việc <code>ai:safety-check</code> từ hàng đợi Redis bất đồng bộ (<code>RESP</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">AI Background Worker → LLM Gateway</span><span class="lz-d">Gửi stream kiểm tra kế hoạch an toàn qua LLM Gateway phân model theo việc (<code>HTTPS / JSON</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 7</span><span class="lz-t">AI Background Worker → Primary Database</span><span class="lz-d">Ghi kết quả duyệt <code>booking.aiStatus</code> vào PostgreSQL (<code>TCP / SQL</code>).</span></div>
</div>

<ol start="3">
  <li><strong>Deployment diagram (Sơ đồ triển khai):</strong> Ánh xạ các bản thể của C4 <strong>Container</strong> lên các <strong>Nút triển khai (Deployment Node)</strong> thật ngoài đời (phần cứng, hệ điều hành, trình duyệt, CDN biên, VPS, Docker Engine, kho lưu trữ quản lý). Một kiến trúc logic có thể có <em>nhiều</em> Sơ đồ triển khai — một bản cho <code>Production</code> và một bản riêng cho <code>Môi trường Dev cục bộ / CI</code>.</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Thiết bị người dùng<br>(Trình duyệt sinh viên)</span><span class="lz-v">Chạy giao diện Next.js qua TLS 1.3. Nằm ở vùng mạng không tin cậy (<code>Internet</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Cloudflare Edge<br>(DNS + Proxy + R2)</span><span class="lz-v">Kết thúc TLS, chuyển tiếp HTTP tới Nginx trên VPS (cắt request vượt ~100–125 giây với lỗi <code>524</code>), đồng thời cung cấp kho đối tượng <strong>Cloudflare R2</strong> (không tính phí băng thông ra).</span></div>
  <div class="lz-layer"><span class="lz-k">Một VPS (6 GB RAM)<br>Nginx + Docker Compose</span><span class="lz-v">Chạy các ảnh container dựng sẵn trong mạng nội bộ Docker: <code>Next.js Frontend</code>, <code>Express + TS API</code>, <code>AI Worker</code>, <code>PostgreSQL</code> (chỉ gắn mạng nội bộ, không mở ra công khai) và <code>Redis</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Nút build riêng<br>(Máy nhà: 12 nhân / 31 GB)</span><span class="lz-v">Dựng ảnh Docker rồi đẩy lên registry; VPS 6 GB chỉ kéo ảnh về và tráo container (không bao giờ tăng vọt RAM hay phình đĩa lúc biên dịch trên production).</span></div>
  <div class="lz-layer"><span class="lz-k">Nút Dev / Test cục bộ<br>(Bản Deployment riêng!)</span><span class="lz-v">Chạy container cục bộ chỉ nối vào <strong>hộp cát lưu trữ và hộp cát email</strong> — TUYỆT ĐỐI không trỏ sang bucket R2 production hay SMTP thật.</span></div>
</div>

<div class="note-ct"><strong>Bằng chứng vận hành thật từ cuongthai.com — ba sự cố lộ rõ ngay khi bạn vẽ Sơ đồ triển khai (Deployment Diagram):</strong>
Nếu chỉ vẽ sơ đồ Container Mức 2 tĩnh cho <strong>cuongthai.com</strong> (Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis + Cloudflare R2), nhìn bề ngoài mọi thứ rất gọn. Chỉ cần thêm một <strong>Sơ đồ triển khai</strong> thật, ba bài học xương máu lập tức hiện lên rõ mồn một:
<ul>
  <li><strong>Vì sao Nút build tách riêng khỏi VPS 6 GB RAM:</strong> Trước đây, dựng ảnh Docker ngay trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) khi build song song, bộ đệm build từng phình tới <code>7,6 GB</code> trên chính ổ đĩa chứa PostgreSQL, và ngày <strong>18/08/2026</strong> một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn <code>1,8 GB</code> khi build Next.js). Tách việc dựng ảnh sang máy nhà (12 nhân / 31 GB RAM), để VPS chỉ kéo ảnh về tráo — cộng thêm job GitHub Actions cron dọn đĩa hằng tuần — hiện lên cực rõ thành hai Nút triển khai riêng biệt!</li>
  <li><strong>Vì sao OS / ABI của Nút triển khai quan trọng sống còn (18/08/2026):</strong> Dựng ảnh backend bằng nhầm Dockerfile — lệch <strong>ABI</strong> (<em>Application Binary Interface</em> — chuẩn giao tiếp nhị phân giữa ứng dụng với thư viện C hệ thống như <code>glibc</code> hay <code>musl</code>), cụ thể là nền Alpine/<code>musl</code> đi với engine Prisma bản <code>glibc</code> — cho ra build xanh, đẩy xanh, tráo xanh nhưng backend khởi động lại vô tận, khiến API chết <code>502</code> khoảng bảy phút. Ghi rõ nền OS/ABI trên Nút triển khai và kiểm tự động trước khi đẩy (Demo 4 dưới đây) chặn đứng đúng lỗi này.</li>
  <li><strong>Vì sao môi trường Dev cần Sơ đồ triển khai riêng (10/10/2026):</strong> Chạy dev/test ở máy cá nhân với khoá R2 thật để lại <strong>98 tệp rác</strong> trên bucket production, còn một lượt chạy tự động gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả. Vẽ riêng một <em>Sơ đồ triển khai Cục bộ / Test</em> trong đó mọi mũi tên ngoài production chỉ trỏ vào hộp cát lưu trữ và email khiến mọi nối nhầm sang production bị lòi ra ngay bằng mắt thường.</li>
</ul></div>

<h3>4. So sánh C4 với UML đã học ở SWD392: bạn đồng hành, không phải đối thủ</h3>
<p>Sinh viên đã học <strong>SWD392</strong> (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">1.2</a> và <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">CS.1</a>) rất hay hỏi: <em>"Học C4 rồi thì có bỏ hẳn UML không?"</em> Câu trả lời thẳng thắn là <strong>không — hai công cụ này phục vụ các mức phóng to khác nhau</strong>. UML (tổ chức OMG chuẩn hoá năm 1997; bản 2.5.1 có 14 loại sơ đồ) sinh ra ở thời lập trình hướng đối tượng thập niên 1990. Ba sơ đồ <strong>Class</strong>, <strong>Sequence</strong> và <strong>Statechart</strong> của UML đến nay vẫn cực sắc cho thiết kế chi tiết. Điểm yếu của UML trong đội backend hiện đại nằm ở <em>kiến trúc chạy thật tầm cao</em>: sơ đồ Component và Deployment của UML mang ký pháp quá nặng, hai kỹ sư vẽ hai kiểu khác nhau, và người không chuyên kỹ thuật hầu như không đọc được.</p>

<p>C4 lấp trọn khoảng trống đó ở Mức 1, Mức 2 và Mức 3 — rồi <strong>trao lại gậy tiếp sức cho UML</strong> bất cứ khi nào bạn cần vẽ rẽ nhánh phức tạp, máy trạng thái hay chi tiết lớp:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí so sánh</th>
    <th>Mô hình C4 (Simon Brown)</th>
    <th>UML (OMG, đã học ở SWD392)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Điểm mạnh nhất</strong></td>
    <td>Kiến trúc tĩnh và triển khai (Mức 1–3, Toàn cảnh, Triển khai)</td>
    <td>Cấu trúc đối tượng chi tiết &amp; hành vi tinh (Class, Sequence có nhánh, Statechart)</td>
  </tr>
  <tr>
    <td><strong>Cơ chế phóng to</strong></td>
    <td>Có sẵn thang 4 mức đồng nhất (Context → Container → Component → Code)</td>
    <td>14 loại sơ đồ độc lập; không có thang phóng to thống nhất từ trên xuống</td>
  </tr>
  <tr>
    <td><strong>Độ khắt khe ký pháp</strong></td>
    <td>Độc lập ký hiệu — dựa vào nhãn đầy đủ, công nghệ, động từ và chú giải</td>
    <td>Ký hiệu chuẩn hoá khắt khe (stereotype, lifeline, thanh kích hoạt, đầu mũi tên)</td>
  </tr>
  <tr>
    <td><strong>Ai đọc được</strong></td>
    <td>Mức 1 ai cũng đọc được (PM, khách, hội đồng); Mức 2 mọi kỹ sư đều hiểu</td>
    <td>Chủ yếu kỹ sư kỹ thuật; phía nghiệp vụ hiếm khi đọc Class/Component UML</td>
  </tr>
  <tr>
    <td><strong>Rẽ nhánh &amp; vòng đời phức tạp</strong></td>
    <td>Yếu — Sơ đồ động C4 hợp luồng thẳng, KHÔNG hợp nhiều nhánh <code>alt</code>/<code>loop</code> lồng nhau</td>
    <td>Rất mạnh — UML Sequence (<code>alt</code>/<code>opt</code>/<code>loop</code>) và Statechart toả sáng ở đây</td>
  </tr>
  <tr>
    <td><strong>Cách phối hợp thực chiến</strong></td>
    <td colspan="2"><strong>Dùng C4 cho Mức 1–2 (+ Mức 3 chọn lọc &amp; Deployment)</strong> để chốt bức tranh toàn cảnh; <strong>chuyển sang UML Sequence hoặc Statechart</strong> cho luồng nghiệp vụ nhiều nhánh lỗi và vòng đời thực thể (xem thêm <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-6-sequence-state-diagram">Dự án 5 vai 5.6</a>).</td>
  </tr>
</tbody>
</table>

<p>Hãy dùng bản đồ chọn sơ đồ năm câu hỏi này mỗi khi bạn chuẩn bị vẽ tài liệu cho LabFlow AI hoặc phiếu việc OJT:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">"Ai dùng LabFlow và ta tích hợp với hệ thống ngoài nào?"</div><div class="lz-nsub">Vẽ <strong>C4 Mức 1 — System Context</strong>. Một slide duy nhất cho buổi khởi động dự án, phần mở đầu bảo vệ đồ án và thống nhất với PM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"LabFlow gồm những ứng dụng chạy riêng, worker và CSDL nào?"</div><div class="lz-nsub">Vẽ <strong>C4 Mức 2 — Container Diagram</strong> (kèm Ranh giới tin cậy). Đây là sơ đồ số 1 để dẫn nhập lập trình viên mới và DevOps.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"Bên trong LabFlow API chia thành những module nào?"</div><div class="lz-nsub">Vẽ <strong>C4 Mức 3 — Component Diagram</strong> (chỉ cho container đủ phức tạp!) và khoá chống lệch pha với code bằng test CI (Demo 3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">"Các container chạy trên máy nào (VPS, Cloudflare, máy build, hộp cát cục bộ)?"</div><div class="lz-nsub">Vẽ <strong>C4 Deployment Diagram</strong> — tách riêng bản Production và bản Local/Test để luật hộp cát hiện rõ không thể nhầm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">"Nếu LLM/thanh toán lỗi giữa chừng, hoặc đơn đặt phòng đổi trạng thái ra sao?"</div><div class="lz-nsub">Dùng <strong>UML Sequence Diagram</strong> (có nhánh <code>alt</code>/<code>opt</code>/<code>retry</code>) hoặc <strong>UML Statechart</strong> (<code>DRAFT → PENDING → CONFIRMED → CANCELLED</code>) — đừng ép Sơ đồ động C4 gánh 8 nhánh lỗi!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ngồi vẽ tay C4 Mức 4 (Code) và để slide tĩnh mục ruỗng.</strong> Mỗi khi sinh viên bỏ bốn tiếng ngồi kéo tay 30 lớp TypeScript hay thực thể Spring Boot trên Draw.io cho Mức 4, chỉ cần một lần refactor cuối tuần là sơ đồ sai hoàn toàn. Tệ hơn, sơ đồ sai âm thầm <em>lừa</em> đồng đội mới đi nhầm hướng. Quy tắc thực chiến: <strong>giữ Mức 1, Mức 2 và Deployment luôn cập nhật; giữ Mức 3 có chọn lọc và có test canh gác; TUYỆT ĐỐI không vẽ tay Mức 4</strong> (chỉ để IDE tự sinh khi cần mổ xẻ một module hóc búa).</p></div>

<h3>5. Chạy thử từng bước: bốn demo kiểm chứng mô hình C4 (TypeScript/Node.js + Java 21 / Spring Boot)</h3>
<p>Sơ đồ kiến trúc không nên là bức tranh chết chỉ để ngắm. Ta hãy biến mô hình C4 thành thứ <strong>chạy được và kiểm chứng được bằng máy</strong> qua bốn kịch bản trong <code>chay/swarch-2-1-c4/</code>. Toàn bộ output dưới đây được đo và chạy trực tiếp trên máy soạn (<code>macOS arm64</code>, <code>Node v26.8.1</code>, <code>OpenJDK 21.0.9</code>) — thời gian chạy trên máy bạn sẽ hơi khác. Nếu máy bạn dùng Node 22 LTS cũ hơn bản <code>22.18</code>, thêm cờ <code>--experimental-strip-types</code> trước tên tệp <code>.ts</code> (từ Node <code>22.18+</code> và <code>23.6+</code> chạy thẳng TypeScript có kiểu xoá được không cần cờ).</p>

<h4>Demo 1 — Duyệt đủ các mức phóng to C4 + Sơ đồ động + Triển khai cuongthai.com</h4>
<p>Đầu tiên, chạy kịch bản khám phá để thấy một mô hình có cấu trúc duy nhất sinh ra đồng thời Mức 1 Context, Mức 2 Containers, Mức 3 Components của <code>LabFlow API</code>, Sơ đồ động 7 bước và bản ánh xạ Triển khai thật của <code>cuongthai.com</code> (bước đệm cho nguyên lý <em>một mô hình, nhiều góc nhìn</em> của Structurizr DSL ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-2-1-c4/01-c4-model-zoom-explorer.ts</span>
<span class="tok-keyword">type</span> ElementKind = <span class="tok-string">'Person'</span> | <span class="tok-string">'SoftwareSystem'</span> | <span class="tok-string">'ExternalSystem'</span> | <span class="tok-string">'Container'</span> | <span class="tok-string">'Component'</span>;

<span class="tok-keyword">const</span> bookingDynamicFlow: DynamicStep[] = [
  { step: 1, from: <span class="tok-string">'student'</span>, to: <span class="tok-string">'web-app'</span>, action: <span class="tok-string">'Submits booking (Room B204 + 2x ESP32 kit + safety plan)'</span>, protocol: <span class="tok-string">'HTTPS'</span>, note: <span class="tok-string">'User clicks Reserve'</span> },
  { step: 2, from: <span class="tok-string">'web-app'</span>, to: <span class="tok-string">'api-app'</span>, action: <span class="tok-string">'POST /api/bookings'</span>, protocol: <span class="tok-string">'HTTPS / JSON'</span>, note: <span class="tok-string">'Includes Bearer JWT from Campus SSO'</span> },
  { step: 3, from: <span class="tok-string">'api-app'</span>, to: <span class="tok-string">'pg-db'</span>, action: <span class="tok-string">'BEGIN; insert booking + decrement kit stock + insert audit; COMMIT'</span>, protocol: <span class="tok-string">'SQL'</span>, note: <span class="tok-string">'Atomic transaction (single DB commit)'</span> },
  { step: 4, from: <span class="tok-string">'api-app'</span>, to: <span class="tok-string">'redis-cache'</span>, action: <span class="tok-string">'LPUSH ai:safety-check {bookingId}'</span>, protocol: <span class="tok-string">'RESP'</span>, note: <span class="tok-string">'Returns 202 Accepted immediately; avoids Cloudflare ~100-125s 524 timeout'</span> },
  { step: 5, from: <span class="tok-string">'ai-worker'</span>, to: <span class="tok-string">'redis-cache'</span>, action: <span class="tok-string">'BRPOP ai:safety-check'</span>, protocol: <span class="tok-string">'RESP'</span>, note: <span class="tok-string">'Pops queued AI safety job asynchronously'</span> },
  { step: 6, from: <span class="tok-string">'ai-worker'</span>, to: <span class="tok-string">'llm-gw'</span>, action: <span class="tok-string">'Streams safety-plan check using task-routed model'</span>, protocol: <span class="tok-string">'HTTPS / JSON'</span>, note: <span class="tok-string">'Applies cost caps and model fallback'</span> },
  { step: 7, from: <span class="tok-string">'ai-worker'</span>, to: <span class="tok-string">'pg-db'</span>, action: <span class="tok-string">'Updates booking.aiStatus with completed safety review'</span>, protocol: <span class="tok-string">'TCP / SQL'</span>, note: <span class="tok-string">'Persists final AI verdict in PostgreSQL'</span> }
];</code></pre>

<pre><code class="language-bash">node chay/swarch-2-1-c4/01-c4-model-zoom-explorer.ts</code></pre>

<div class="out">=== C4 ZOOM EXPLORER: LabFlow AI ===

[Level 1 - System Context] Audience: PM, Client, Thesis Committee, Everyone
  - [Person] FPTU Student: Books lab rooms, borrows IoT kits, asks AI Lab Assistant
  - [Person] Lab Manager: Approves high-value equipment loans and monitors room status
  - [SoftwareSystem] LabFlow AI: Manages lab bookings, equipment loans, IoT telemetry, and AI lab help
  - [ExternalSystem] Campus SSO: Authenticates FPTU students and staff
  - [ExternalSystem] LLM Gateway: Routes AI prompts with fallback and cost caps
  - [ExternalSystem] ESP32 Lab Sensor: Publishes temperature and power readings every 10s

[Level 2 - Containers inside LabFlow AI] Audience: Architects, Tech Leads, DevOps, Devs
  - [Container] Web Application [Next.js + TypeScript] -&gt; Renders booking calendar, equipment catalog, and AI chat UI
  - [Container] LabFlow API [Node.js + Express + TypeScript] -&gt; Enforces booking rules, equipment stock, auth, and IoT intake
  - [Container] AI Background Worker [Node.js Worker Process] -&gt; Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts
  - [Container] Primary Database [PostgreSQL 16 (Prisma)] -&gt; Stores bookings, equipment inventory, audit logs, and outbox rows
  - [Container] Cache &amp; Job Queue [Redis] -&gt; Caches room availability and queues async AI safety jobs
  - [Container] Lab Manual Storage [Cloudflare R2] -&gt; Stores lab manuals, equipment photos, and student report attachments
  Container-level relationships (11 unidirectional arrows):
    * FPTU Student --&gt; Web Application : Books rooms and tracks loans [HTTPS]
    * Lab Manager --&gt; Web Application : Approves high-value loans and monitors room status [HTTPS]
    * Web Application --&gt; LabFlow API : Calls REST endpoints [HTTPS / JSON]
    * LabFlow API --&gt; Primary Database : Reads and writes bookings &amp; inventory [TCP / SQL (Prisma)]
    * LabFlow API --&gt; Cache &amp; Job Queue : Caches room slots and enqueues AI jobs [RESP / TCP]
    * LabFlow API --&gt; Lab Manual Storage : Generates signed URLs for lab manuals [HTTPS / S3 API]
    * LabFlow API --&gt; Campus SSO : Verifies campus login tokens [HTTPS / OIDC]
    * AI Background Worker --&gt; Cache &amp; Job Queue : Consumes queued AI safety jobs [RESP / TCP]
    * AI Background Worker --&gt; LLM Gateway : Requests lab safety checklist review [HTTPS / JSON]
    * AI Background Worker --&gt; Primary Database : Writes completed AI review result [TCP / SQL]
    * ESP32 Lab Sensor --&gt; LabFlow API : Pushes sensor telemetry batches [HTTPS / JSON]

[Level 3 - Components inside LabFlow API] Audience: Backend Squad &amp; Reviewers
  - [Component] Booking Component [Express Router + Domain Service] -&gt; Validates time slots and prevents double-booking of lab rooms
  - [Component] Equipment Component [Domain Service + Public Port] -&gt; Reserves and releases IoT kits via atomic stock checks
  - [Component] IoT Intake Component [Telemetry Controller + Validator] -&gt; Verifies sensor API keys and persists telemetry readings
  - [Component] AI Gateway Component [Cost Guard + Model Router] -&gt; Enforces daily prompt/budget caps and enqueues long AI tasks

[Supplementary - Dynamic View: Room Booking + Async AI Safety Check]
  1. FPTU Student --&gt; Web Application | Submits booking (Room B204 + 2x ESP32 kit + safety plan) [HTTPS] (User clicks Reserve)
  2. Web Application --&gt; LabFlow API | POST /api/bookings [HTTPS / JSON] (Includes Bearer JWT from Campus SSO)
  3. LabFlow API --&gt; Primary Database | BEGIN; insert booking + decrement kit stock + insert audit; COMMIT [SQL] (Atomic transaction (single DB commit))
  4. LabFlow API --&gt; Cache &amp; Job Queue | LPUSH ai:safety-check {bookingId} [RESP] (Returns 202 Accepted immediately; avoids Cloudflare ~100-125s 524 timeout)
  5. AI Background Worker --&gt; Cache &amp; Job Queue | BRPOP ai:safety-check [RESP] (Pops queued AI safety job asynchronously)
  6. AI Background Worker --&gt; LLM Gateway | Streams safety-plan check using task-routed model [HTTPS / JSON] (Applies cost caps and model fallback)
  7. AI Background Worker --&gt; Primary Database | Updates booking.aiStatus with completed safety review [TCP / SQL] (Persists final AI verdict in PostgreSQL)

[Real Production Reference - cuongthai.com Level 2 Deployment Mapping]
  Node: Cloudflare Edge
    + DNS + Reverse Proxy (~100-125s timeout)
    + Cloudflare R2 (Media, 0 egress fee)
  Node: Single VPS (6 GB RAM) + Nginx + Docker Compose
    + Next.js Frontend
    + Express + TypeScript API
    + PostgreSQL (Prisma)
    + Redis
  Node: Home Build Machine (12 cores / 31 GB RAM)
    + Docker Image Builder -&gt; pushes to Registry (prevents VPS OOM exit 137)</div>

<h4>Demo 2 — Tự động bắt lỗi ký hiệu C4, trộn cấp độ và thủng ranh giới tin cậy</h4>
<p>Tiếp theo, chạy bộ kiểm tự động (linter) trên một bản nháp sơ đồ kiểu sinh viên hay mắc (thiếu Chú giải, vẽ <code>Prisma ORM</code> thành Container, trộn <code>BookingController</code> vào Mức 2, mũi tên hai đầu ghi <code>"uses"</code> và lỗ hổng bảo mật <code>Internet → PostgreSQL</code>) rồi đối chiếu với bản LabFlow Mức 2 sạch:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-2-1-c4/02-c4-notation-and-trap-linter.ts</span>
<span class="tok-keyword">if</span> (n.kind === <span class="tok-string">'Library'</span> || n.kind === <span class="tok-string">'DatabaseTable'</span>) {
  issues.push({
    code: <span class="tok-string">'ERR_WRONG_ABSTRACTION'</span>,
    detail: <span class="tok-string">'"'</span> + n.name + <span class="tok-string">'" is a '</span> + n.kind + <span class="tok-string">', NOT a C4 '</span> + spec.level + <span class="tok-string">' box (do not draw ORM libraries or SQL tables as containers).'</span>
  });
}
<span class="tok-keyword">if</span> (src.zone === <span class="tok-string">'Internet'</span> &amp;&amp; dst.zone === <span class="tok-string">'DataNet'</span>) {
  issues.push({
    code: <span class="tok-string">'ERR_TRUST_BOUNDARY_LEAK'</span>,
    detail: <span class="tok-string">'Security leak: '</span> + src.name + <span class="tok-string">' (Internet) connects directly to '</span> + dst.name + <span class="tok-string">' (DataNet) without passing DMZ/API.'</span>
  });
}</code></pre>

<pre><code class="language-bash">node chay/swarch-2-1-c4/02-c4-notation-and-trap-linter.ts</code></pre>

<div class="out">=== LINT RESULT: LabFlow System Container Diagram (Draft 1) ===
  STATUS: FAIL (8 issues)
  - [ERR_MISSING_LEGEND] Diagram "LabFlow System Container Diagram (Draft 1)" has no legend explaining shapes, colors, and borders.
  - [ERR_WRONG_ABSTRACTION] "Prisma ORM" is a Library, NOT a C4 L2-Container box (do not draw ORM libraries or SQL tables as containers).
  - [ERR_LEVEL_MIXING] "BookingController" (Component) does not belong on a L2-Container diagram.
  - [ERR_BIDIRECTIONAL_ARROW] Arrow Student Browser &lt;--&gt; Express API hides who initiates the call; split into unidirectional arrows.
  - [ERR_VAGUE_ARROW] Arrow Student Browser -&gt; Express API ("uses") needs an action verb + protocol/technology.
  - [ERR_UNPROTECTED_BOUNDARY] Boundary crossing Student Browser -&gt; Express API lacks TLS/Auth annotation.
  - [ERR_TRUST_BOUNDARY_LEAK] Security leak: Student Browser (Internet) connects directly to PostgreSQL (DataNet) without passing DMZ/API.
  - [ERR_UNPROTECTED_BOUNDARY] Boundary crossing Student Browser -&gt; PostgreSQL lacks TLS/Auth annotation.

=== LINT RESULT: LabFlow AI - Level 2 Container Diagram ===
  STATUS: PASS (0 issues)</div>

<h4>Demo 3 — Chặn sơ đồ bị thối (Diagram Rot): đối chiếu C4 Mức 3 với import TypeScript thật</h4>
<p>Làm sao đội backend thật ngăn sơ đồ Component Mức 3 bị cũ lệch khỏi mã nguồn? Bằng cách giữ một bản kê máy đọc được (<code>chay/swarch-2-1-c4/labflow-api/c4-level3-manifest.json</code>) nằm ngay cạnh thư mục <code>src/</code> và chạy kiểm thử <code>node:test</code> siêu nhanh ở mỗi pull request. Để ý Test 3 tóm gọn ngay một mũi tên chui chưa khai báo (<code>iot-intake → booking</code>) trong mẫu lỗi <code>drift-sample/iot-intake-shortcut.ts</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-2-1-c4/03-c4-component-drift-guard.test.ts</span>
test(<span class="tok-string">'2. Real TypeScript imports match declared C4 Level 3 arrows'</span>, () =&gt; {
  <span class="tok-keyword">const</span> violations: string[] = [];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> comp <span class="tok-keyword">of</span> manifest.components) {
    <span class="tok-keyword">const</span> content = fs.readFileSync(path.join(apiRoot, comp.file), <span class="tok-string">'utf8'</span>);
    <span class="tok-keyword">const</span> actualDeps = extractImportedComponents(content);
    <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> dep <span class="tok-keyword">of</span> actualDeps) {
      <span class="tok-keyword">if</span> (!comp.allowedDependencies.includes(dep)) {
        violations.push(comp.id + <span class="tok-string">' -&gt; '</span> + dep + <span class="tok-string">' (not declared in C4 Level 3)'</span>);
      }
    }
  }
  assert.deepEqual(violations, []);
});</code></pre>

<pre><code class="language-bash">node --no-warnings --test --test-reporter=spec chay/swarch-2-1-c4/03-c4-component-drift-guard.test.ts</code></pre>

<div class="out">✔ 1. Every C4 Level 3 component exists in src/ and every src/ folder is in C4 (0.638708ms)
✔ 2. Real TypeScript imports match declared C4 Level 3 arrows (1.1825ms)
✔ 3. Drift detector catches an undocumented shadow arrow (iot-intake -&gt; booking) (0.263583ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 87.388583</div>

<h4>Demo 4 — Bộ kiểm Sơ đồ triển khai C4 bằng Java 21 &amp; đối ứng bên Spring Boot</h4>
<p>Cho nhánh Java/Spring Boot, đây là chương trình JDK 21 chạy độc lập (dùng <code>record</code>) kiểm soát ba luật triển khai rút trực tiếp từ sự cố thật của <strong>cuongthai.com</strong>: (1) cấm build ảnh Docker trên VPS <code>&lt;= 6 GB RAM</code>, (2) đối khớp nền ABI <code>glibc</code> và <code>musl</code> (bài học 18/08/2026), và (3) chặn mọi container ngoài production trỏ sang đích <code>prod-*</code> như R2 thật hay SMTP thật (bài học 10/10/2026):</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/swarch-2-1-c4/04-JavaC4DeploymentValidator.java (JDK 21)</span>
record DeploymentNode(String name, String environment, int ramMb, String baseLibc, List&lt;ContainerInstance&gt; containers) {}
record ContainerInstance(String name, int estimatedRamMb, String requiredLibc, boolean buildsImagesLocally, List&lt;String&gt; externalTargets) {}

static List&lt;String&gt; validate(DeploymentNode node) {
    List&lt;String&gt; errors = new ArrayList&lt;&gt;();
    int totalRam = 0;
    for (ContainerInstance c : node.containers()) {
        totalRam += c.estimatedRamMb();
        if (!c.requiredLibc().equals("any") &amp;&amp; !c.requiredLibc().equals(node.baseLibc())) {
            errors.add("ABI_MISMATCH on " + node.name() + ": " + c.name()
                    + " requires " + c.requiredLibc() + " but image base is " + node.baseLibc());
        }
        if (c.buildsImagesLocally() &amp;&amp; node.ramMb() &lt;= 6144) {
            errors.add("VPS_BUILD_OOM_RISK on " + node.name() + ": " + c.name()
                    + " builds Docker images on a &lt;= 6 GB RAM node (move build to dedicated build node)");
        }
        if (!node.environment().equals("production")) {
            for (String target : c.externalTargets()) {
                if (target.startsWith("prod-")) {
                    errors.add("SANDBOX_BREACH on " + node.name() + ": non-prod container " + c.name()
                            + " points to " + target + " (must use sandbox target)");
                }
            }
        }
    }
    if (totalRam &gt; node.ramMb() * 0.85) {
        errors.add("RAM_OVERCOMMIT on " + node.name() + ": containers need "
                + totalRam + " MB &gt; 85% of " + node.ramMb() + " MB");
    }
    return errors;
}</code></pre>

<pre><code class="language-bash">java chay/swarch-2-1-c4/04-JavaC4DeploymentValidator.java</code></pre>

<div class="out">=== DEPLOYMENT NODE: vps-single-prod (production, 6144 MB) ===
  STATUS: FAIL (3 violations)
  - VPS_BUILD_OOM_RISK on vps-single-prod: Next.js Web builds Docker images on a &lt;= 6 GB RAM node (move build to dedicated build node)
  - ABI_MISMATCH on vps-single-prod: LabFlow API (Prisma/Spring) requires glibc but image base is musl
  - RAM_OVERCOMMIT on vps-single-prod: containers need 5412 MB &gt; 85% of 6144 MB
=== DEPLOYMENT NODE: dev-macbook (development, 16384 MB) ===
  STATUS: FAIL (2 violations)
  - SANDBOX_BREACH on dev-macbook: non-prod container LabFlow API (dev) points to prod-r2-bucket (must use sandbox target)
  - SANDBOX_BREACH on dev-macbook: non-prod container LabFlow API (dev) points to prod-smtp (must use sandbox target)
=== DEPLOYMENT NODE: vps-single-prod-fixed (production, 6144 MB) ===
  STATUS: PASS (0 deployment violations)</div>

<p><strong>Bên Spring Boot — ánh xạ package sang C4 Component Mức 3:</strong> Trong một ứng dụng Spring Boot nguyên khối theo module, tệp JAR thực thi duy nhất (<code>labflow-api.jar</code>) là MỘT <strong>C4 Container Mức 2</strong>. Bên trong nó, <em>đừng</em> vẽ ba tầng ngang <code>@RestController</code>, <code>@Service</code>, <code>@Repository</code> thành ba hộp khổng lồ — hãy gom mỗi lát cắt miền nghiệp vụ (<code>com.labflow.booking</code>, <code>com.labflow.equipment</code>, <code>com.labflow.iot</code>, <code>com.labflow.ai</code>) thành MỘT <strong>C4 Component Mức 3</strong>, chỉ mở cổng/service công khai còn JPA repository để package-private. Dưới đây là cách mô hình hoá đúng LabFlow đó bằng Structurizr Java API (<em>đoạn này không chạy trong bài — cần phụ thuộc Maven <code>com.structurizr:structurizr-core</code>; hành vi mô hình hoá và kiểm chống lệch tương đương đã chạy thật ở Demo 1–4 phía trên, và ta sẽ thực hành sâu Structurizr DSL cùng C4-PlantUML ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a></em>):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot + Structurizr Java API (không chạy trong sandbox này)</span>
Workspace workspace = new Workspace("LabFlow AI", "C4 model for LabFlow AI");
Model model = workspace.getModel();

Person student = model.addPerson("FPTU Student", "Books lab rooms and IoT kits");
SoftwareSystem labflow = model.addSoftwareSystem("LabFlow AI", "Lab booking, equipment, IoT &amp; AI platform");
SoftwareSystem campusSso = model.addSoftwareSystem("Campus SSO", "External OIDC identity provider");

Container web = labflow.addContainer("Web Application", "Delivers booking and equipment UI", "Next.js + TypeScript");
Container api = labflow.addContainer("LabFlow API", "Enforces booking &amp; kit rules", "Java 21 + Spring Boot");
Container db = labflow.addContainer("Primary Database", "Stores bookings &amp; kit stock", "PostgreSQL 16");

Component booking = api.addComponent("Booking Component", "Validates slots and room bookings (com.labflow.booking)", "Spring Service");
Component equipment = api.addComponent("Equipment Component", "Reserves IoT kits atomically (com.labflow.equipment)", "Spring Service");

student.uses(web, "Books lab rooms and tracks kit loans", "HTTPS");
web.uses(booking, "Submits booking requests", "HTTPS / JSON");
booking.uses(equipment, "Reserves requested kits via public port", "In-process Java call");
booking.uses(campusSso, "Verifies OIDC JWT tokens", "HTTPS / OIDC");
booking.uses(db, "Reads and writes room bookings", "JDBC / Spring Data JPA");
equipment.uses(db, "Reads and locks IoT kit inventory", "JDBC / Spring Data JPA");</code></pre>

<h3>6. Mẫu tài liệu C4 hoàn chỉnh cho LabFlow AI, đánh đổi và ADR-0013</h3>
<p>Bạn có thể chép nguyên mẫu đặc tả C4 hoàn chỉnh dưới đây vào tệp <code>docs/architecture/c4-overview.md</code> trong repo đồ án SWP391 / SEP490 của mình và cập nhật song song cùng mỗi pull request:</p>

<pre><code class="language-text"># LabFlow AI — C4 Architecture Overview (Template)

## 0. Legend &amp; Scope Rules
- [Person]: Human user role interacting with LabFlow AI
- [Software System / Container / Component]: Built and owned by the LabFlow team
- [External System]: Owned outside our team (Campus SSO, LLM Gateway, ESP32 Firmware)
- Arrows: Strictly unidirectional (caller -&gt; callee), verb + protocol/technology
- Trust Boundaries: Internet -&gt; DMZ (Cloudflare + Next.js) -&gt; Private App Net -&gt; Data Net

## 1. Level 1 — System Context (Audience: All Stakeholders)
- FPTU Student [Person] -&gt; LabFlow AI : Books rooms, borrows IoT kits, asks AI assistant [HTTPS]
- Lab Manager [Person] -&gt; LabFlow AI : Approves high-value loans and inspects room status [HTTPS]
- LabFlow AI -&gt; Campus SSO [External] : Verifies student/staff identity [HTTPS / OIDC]
- LabFlow AI -&gt; LLM Gateway [External] : Runs task-routed AI safety reviews [HTTPS / JSON]
- ESP32 Lab Sensor [External] -&gt; LabFlow AI : Pushes room telemetry every 10s [HTTPS / JSON]

## 2. Level 2 — Containers (Audience: Architects, Tech Leads, DevOps, Devs)
- FPTU Student [Person] -&gt; Web Application [Next.js + TS] : Books rooms and tracks loans [HTTPS]
- Lab Manager [Person] -&gt; Web Application [Next.js + TS] : Approves high-value loans and monitors room status [HTTPS]
- Web Application [Next.js + TS] -&gt; LabFlow API [Express + TS / Spring Boot] : Authenticated API calls [HTTPS / JSON]
- LabFlow API -&gt; Primary Database [PostgreSQL 16] : Transactions [SQL]
- LabFlow API -&gt; Cache &amp; Job Queue [Redis] : Caches slots &amp; enqueues AI jobs [RESP]
- LabFlow API -&gt; Lab Manual Storage [Cloudflare R2] : Signed upload/download URLs [HTTPS / S3]
- LabFlow API -&gt; Campus SSO [External] : Verifies student/staff login tokens [HTTPS / OIDC]
- ESP32 Lab Sensor [External] -&gt; LabFlow API : Pushes sensor telemetry batches [HTTPS / JSON]
- AI Background Worker [Node.js Process] -&gt; Cache &amp; Job Queue [Redis] : Pops AI jobs [RESP]
- AI Background Worker -&gt; LLM Gateway [External] : Streams safety review [HTTPS / JSON]
- AI Background Worker -&gt; Primary Database [PostgreSQL 16] : Persists AI result [SQL]

## 3. Level 3 — Components inside LabFlow API (Selective — Backend Squad)
- Booking Component -&gt; Equipment Component (public port), AI Gateway Component (enqueue)
- Equipment Component (owns kit inventory; zero imports from Booking)
- IoT Intake Component (validates sensor keys; isolated from Booking/Equipment)
- AI Gateway Component (enforces daily prompt &amp; USD caps; enqueues to Redis)

## 4. Supplementary Views
- Dynamic View #1: Room Booking + Equipment Lock + Async AI Safety Check (Steps 1-7)
- Deployment View A (Production): Cloudflare Edge + Single 6 GB VPS (Docker Compose, prebuilt images) + Cloudflare R2 + Dedicated Home Build Node
- Deployment View B (Local / CI): Developer laptop running local Postgres/Redis + Mandatory Storage/Email Sandbox</code></pre>

<p><strong>Đánh đổi — được gì, mất gì và khi nào KHÔNG dùng từng mức C4:</strong></p>
<ul>
  <li><strong>Được gì:</strong> Một mô hình tư duy chung duy nhất từ ban lãnh đạo/giảng viên tới thực tập sinh; người mới OJT nắm hệ thống trong 15 phút thay vì mò 50 tệp; Ranh giới tin cậy và Sơ đồ triển khai làm lộ sớm rủi ro vận hành thật (hết RAM khi build, lệch ABI, lộ khoá production) trước ngày lên sóng.</li>
  <li><strong>Mất gì:</strong> Mọi sơ đồ bạn vẽ ra đều trở thành tài sản phải giữ đúng sự thật khi hệ thống tiến hoá. Vẽ tràn lan Mức 3 cho mọi dịch vụ nhỏ xíu hoặc vẽ tay Mức 4 sẽ tạo gánh nặng bảo trì và khiến cả đội mất niềm tin khi hình lệch khỏi code.</li>
  <li><strong>Khi nào KHÔNG dùng trên LabFlow:</strong> Không bao giờ bỏ Mức 1 và Mức 2 (kể cả dự án 1 người như <code>cuongthai.com</code> vẫn cực có lợi). <strong>Bỏ qua Mức 3</strong> cho trang tĩnh đơn giản, proxy mỏng hay script cron một tệp mà nhìn tên thư mục là đủ hiểu. <strong>Không bao giờ vẽ tay Mức 4</strong> — chỉ để IDE sinh sơ đồ lớp khi cần refactor một khối miền phức tạp.</li>
</ul>

<div class="callout ok">
<p><strong>ADR-0013: Áp dụng C4 Mức 1–2 cùng Mức 3 chọn lọc, Sơ đồ động và Sơ đồ triển khai cho LabFlow AI</strong></p>
<ul>
  <li><strong>Trạng thái:</strong> Đã chấp nhận (nối tiếp từ <code>ADR-0012</code> trong <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Lab 1</a>).</li>
  <li><strong>Bối cảnh:</strong> Nhóm bốn sinh viên làm LabFlow AI cần trình bày mạch lạc trước hội đồng không chuyên kỹ thuật, đồng thời dẫn nhập thành viên mới nhanh và ngăn lỗi triển khai/bảo mật trên một VPS 6 GB RAM.</li>
  <li><strong>Quyết định:</strong> Chuẩn hoá dùng <strong>C4 Mức 1 (Context)</strong>, <strong>Mức 2 (Container kèm Ranh giới tin cậy)</strong>, <strong>Sơ đồ triển khai (Production + Hộp cát cục bộ)</strong> và <strong>Sơ đồ động</strong> cho các luồng bất đồng bộ cốt lõi; chỉ duy trì <strong>Mức 3 (Component)</strong> cho <code>LabFlow API</code> có chốt test CI chống lệch pha (Demo 3); phối hợp <strong>UML Sequence / Statechart</strong> cho giao thức nhiều nhánh lỗi và vòng đời đơn đặt phòng; <strong>cấm vẽ tay sơ đồ Mức 4</strong>.</li>
  <li><strong>Phương án bị loại:</strong> (1) Vẽ trọn bộ 14 sơ đồ UML — quá nặng công bảo trì, phía không chuyên không đọc được; (2) Vẽ hộp tự do bằng PowerPoint không có chú giải — từng gây nhầm lẫn không biết frontend có gọi thẳng PostgreSQL hay không.</li>
  <li><strong>Hệ quả:</strong> <em>Được:</em> dẫn nhập trong 15 phút, ranh giới tin cậy minh bạch, ranh giới Mức 3 kiểm chứng tự động trong CI. <em>Mất:</em> đội phải cập nhật bản kê C4 mỗi khi thêm container mới hoặc thêm mũi tên xuyên component (giảm nhẹ bằng Sơ đồ dạng code ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>).</li>
  <li><strong>Ngưỡng xem xét lại &amp; Khi nào KHÔNG dùng:</strong> Xem xét lại nếu LabFlow tách thành nhiều dịch vụ backend triển khai độc lập (khi đó cần thêm System Landscape và người phụ trách Mức 3 riêng cho từng dịch vụ). KHÔNG áp bản kê Mức 3 cho các bản thử nghiệm (spike) dùng một lần rồi bỏ.</li>
</ul>
</div>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>15 phút dẫn nhập thực tập sinh OJT / nhân sự mới:</strong> Ngày đầu tiên bước vào đội sản phẩm hay dự án FPT Software, Tech Lead mở ngay sơ đồ C4 Mức 1 và Mức 2 lên màn hình. Chỉ sau 15 phút, bạn nắm được mọi hệ thống đối tác, mọi CSDL, mọi hàng đợi và biết đúng phiếu việc đầu tiên của mình nằm ở hộp nào — thay vì lạc lối trong 200 tệp mã nguồn.</li>
  <li><strong>Khởi động dự án với khách hàng &amp; BrSE ở công ty outsourcing:</strong> Trong các dự án gia công phần mềm (như tại FPT Software làm với khách Nhật/quốc tế), Solution Architect và BrSE đưa ngay <strong>C4 Mức 1 + Sơ đồ triển khai</strong> vào bộ tài liệu kickoff để chốt ranh giới hệ thống ngoài, cổng VPN/tường lửa và ranh giới tách biệt giữa staging với production ngay trước sprint đầu tiên.</li>
  <li><strong>Tài liệu sống nằm cạnh code trong Git:</strong> Các đội mạnh không chôn sơ đồ C4 trong trang Confluence cả năm mới mở một lần. Họ lưu mã nguồn sơ đồ ngay trong Git cạnh mã nguồn (bạn sẽ tự động hoá ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>) và ghép các góc nhìn C4 vào bộ hồ sơ kiến trúc chuẩn (sẽ học với arc42 ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Bài 2.4</a>).</li>
  <li><strong>Phóng to có chọn lọc trong buổi review thiết kế:</strong> Khi đề xuất thêm một worker chạy nền hay cổng thanh toán mới, kỹ sư mang đúng <em>hai</em> sơ đồ vào buổi review: bản Mức 2 Container đã cập nhật (thấy hộp mới và ranh giới tin cậy) và một Sơ đồ động gọn (5–7 bước cho thấy luồng chạy và trần thời gian phản hồi).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] "Trong mô hình C4, C4 Container có phải là Docker container không?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Không. C4 Container là bất kỳ đơn vị chạy/triển khai độc lập hoặc kho dữ liệu nào bắt buộc phải tồn tại để hệ thống chạy được — ví dụ app Next.js, Express/Spring API, PostgreSQL, Redis hay bucket Cloudflare R2 — ngay cả khi hệ thống không dùng Docker. Docker là công nghệ triển khai nằm ở <strong>Sơ đồ triển khai (C4 Deployment)</strong> hoặc nhãn công nghệ của container."</li>
      <li><em>Câu đào sâu ("vì sao"):</em> "Vậy Prisma ORM hay Express Router đặt ở đâu?" — Trả lời: Trong nhãn công nghệ của hộp API Container (hoặc ở Mức 3/4), không bao giờ vẽ thành C4 Container riêng vì thư viện không chạy độc lập được.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "Đúng, mỗi hộp Mức 2 là một service trong <code>docker-compose.yml</code>" — lập tức sai với ứng dụng chạy trên trình duyệt, mobile app và kho lưu trữ đám mây như R2/S3.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 0–1 năm] "Sao không gộp Context, Container, Component và bảng CSDL vào chung một sơ đồ để ai nhìn một lần cũng thấy hết?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Vì mỗi nhóm người đọc cần một mức phóng to khác nhau, giống Google Maps. PM hay khách hàng cần Mức 1 Context để chốt phạm vi và hệ thống ngoài; lập trình viên cần Mức 2 Container để thấy giao thức và ranh giới tin cậy. Trộn bảng SQL và controller vào Mức 2 vừa khiến người không chuyên không đọc nổi, vừa bắt đội phải vẽ lại mỗi khi đổi một cột hay một lớp."</li>
      <li><em>Câu đào sâu ("vì sao"):</em> "Bốn thứ bắt buộc phải có trên mũi tên và sơ đồ để người lạ tự đọc được không cần bạn đứng thuyết minh?" — Trả lời: Chiều mũi tên một hướng từ bên gọi sang bên được gọi, động từ hành động, giao thức/công nghệ, cùng tiêu đề, phạm vi và Chú giải (Legend).</li>
      <li><em>Lỗi hay gặp:</em> Chỉ đáp "vì luật C4 quy định thế" mà không giải thích gắn với nhóm người đọc và tốc độ thay đổi của từng tầng.</li>
    </ul>
  </li>
  <li><strong>[Mid / 1–2 năm] "C4 đã có Sơ đồ động (Dynamic Diagram) rồi, vậy ta còn cần UML Sequence hay Statechart không?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Có, hai bên bổ trợ nhau. Sơ đồ động C4 rất gọn để kể một luồng chạy tuyến tính xuyên các container có sẵn (như sinh viên đặt phòng LabFlow, ghi giao dịch Postgres và đẩy việc AI sang hàng đợi để tránh Cloudflare cắt timeout). Khi luồng có nhiều nhánh <code>alt</code>/<code>opt</code>/<code>retry</code> phức tạp hoặc thực thể có vòng đời nhiều trạng thái như đơn đặt phòng, UML Sequence và Statechart diễn đạt chặt chẽ hơn nhiều."</li>
      <li><em>Câu đào sâu ("vì sao"):</em> "Còn C4 Mức 4 thì sao?" — Trả lời: Hầu như không bao giờ vẽ tay; dùng IDE sinh tự động khi cần vì sơ đồ lớp vẽ tay sẽ lỗi thời chỉ sau vài ngày.</li>
      <li><em>Lỗi hay gặp:</em> Tuyên bố "UML đã lỗi thời và C4 thay thế toàn bộ UML", khiến người phỏng vấn thấy bạn học vẹt từ khoá thay vì từng làm dự án thật.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ năm] "Ở công ty mình, sơ đồ kiến trúc trên Confluence lúc nào cũng cũ hơn code sáu tháng. Bạn giải quyết bệnh sơ đồ thối (diagram rot) thế nào mà không làm chậm đội?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Kết hợp ba đòn bẩy: thứ nhất, chỉ duy trì tay những tầng chậm thay đổi (Mức 1, Mức 2, Deployment) và cấm vẽ tay Mức 4; thứ hai, lưu sơ đồ dạng code ngay trong cùng repo Git với dịch vụ để reviewer soi diff sơ đồ cùng lúc với diff code; thứ ba, gắn chốt fitness function nhẹ trong CI (như đối chiếu thư mục và import thực tế với bản kê Mức 3, hoặc dùng ArchUnit/Spring Modulith) để mũi tên chưa khai báo làm build đỏ tự động."</li>
      <li><em>Câu đào sâu ("vì sao"):</em> "Nếu kho tài liệu chia sẻ rộng, làm sao tránh lộ chi tiết bảo mật?" — Trả lời: Vẽ rõ Ranh giới tin cậy và yêu cầu TLS/Auth, nhưng lược bỏ hoàn toàn IP nội bộ thật, khoá bí mật và số bản vá chi tiết khỏi sơ đồ dùng chung.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất "họp mỗi tháng một lần để cả đội mở Draw.io vẽ lại bằng tay" — kỷ luật thủ công thuần tuý luôn thua áp lực deadline sprint.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-2-1-c4/01-c4-model-zoom-explorer.ts</code> và lần ngược từng mũi tên ở Mức 2 về đúng ranh giới hệ thống Mức 1. Thêm một hệ thống ngoài mới (vd <code>Email Notification Service</code>) cùng một mũi tên Mức 2 từ <code>AI Background Worker</code> rồi chạy lại.</li>
  <li>Chạy <code>node chay/swarch-2-1-c4/02-c4-notation-and-trap-linter.ts</code> và đọc đủ 8 lỗi trên <code>badStudentDiagram</code>. Sau đó cố tình phá <code>cleanLabFlowDiagram</code> bằng cách đổi <code>hasLegend: false</code> và thêm <code>bidirectional: true</code> cho một mũi tên; xác nhận linter bắt đúng cả hai lỗi.</li>
  <li>Chạy <code>node --no-warnings --test --test-reporter=spec chay/swarch-2-1-c4/03-c4-component-drift-guard.test.ts</code>. Tiếp theo, mở <code>chay/swarch-2-1-c4/labflow-api/src/iot-intake/iot-intake-component.ts</code>, tạm thêm một lệnh <code>import</code> từ <code>../booking/booking-component.ts</code>, chạy lại test để thấy tận mắt Test 2 bật ĐỎ, rồi hoàn tác về XANH.</li>
  <li>Chạy <code>java chay/swarch-2-1-c4/04-JavaC4DeploymentValidator.java</code> (bằng JDK 21) để soi vì sao <code>vps-single-prod</code> và <code>dev-macbook</code> bị đánh trượt trong khi <code>vps-single-prod-fixed</code> đạt. Chép mẫu C4 Blueprint ở Mục 6 và chuyển thể Mức 1–2 + Deployment cho đúng đề tài xuyên suốt bạn đã chọn ở Mốc 0.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả bốn kịch bản chạy sạch trên máy bạn, bạn đã tự tay chứng kiến Test 2 trong <code>03-c4-component-drift-guard.test.ts</code> chuyển ĐỎ khi thêm import chui rồi quay lại <code>3 pass / 0 fail</code>, và bạn có sẵn bản nháp <code>c4-overview.md</code> đủ Chú giải và Ranh giới tin cậy cho đề tài đồ án của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">System Context (Ngữ cảnh hệ thống — Mức 1)</span><span class="v">Mức phóng rộng nhất của C4, gom cả hệ thống thành một hộp ở giữa các người dùng và hệ thống bên ngoài.</span></div>
  <div class="kv"><span class="k">C4 Container (Đơn vị triển khai — Mức 2)</span><span class="v">Bất kỳ ứng dụng, worker hay kho dữ liệu nào chạy/lưu riêng biệt (Next.js, Express API, PostgreSQL, R2) — KHÔNG phải Docker container.</span></div>
  <div class="kv"><span class="k">Component (Thành phần — Mức 3)</span><span class="v">Một nhóm mã nguồn/module gắn kết nằm sau ranh giới rõ ràng bên trong ĐÚNG MỘT Container, gọi nhau trong cùng tiến trình.</span></div>
  <div class="kv"><span class="k">Code Diagram (Sơ đồ mã nguồn — Mức 4)</span><span class="v">Chi tiết lớp/giao diện bên trong một Component; nên sinh tự động từ IDE thay vì ngồi vẽ tay.</span></div>
  <div class="kv"><span class="k">Dynamic Diagram (Sơ đồ động)</span><span class="v">Sơ đồ phụ của C4 gắn số thứ tự bước chạy (1, 2, 3…) lên các Container/Component sẵn có cho một kịch bản cụ thể.</span></div>
  <div class="kv"><span class="k">Deployment Diagram (Sơ đồ triển khai)</span><span class="v">Sơ đồ phụ ánh xạ các bản thể Container lên Nút triển khai thật (VPS, trình duyệt, CDN biên, máy build, hộp cát cục bộ).</span></div>
  <div class="kv"><span class="k">Trust Boundary (Ranh giới tin cậy)</span><span class="v">Đường bao nét đứt phân tách vùng mạng (Internet, DMZ, mạng ứng dụng, mạng dữ liệu) nơi bắt buộc kiểm xác thực và TLS.</span></div>
  <div class="kv"><span class="k">Diagram Rot (Sơ đồ bị thối / lệch pha)</span><span class="v">Tình trạng sơ đồ kiến trúc cũ lệch khỏi mã nguồn thật — phòng ngừa bằng cách không vẽ tay Mức 4 và kiểm Mức 3 tự động trong CI.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>C4 là Google Maps cho kiến trúc phần mềm:</strong> bốn mức phóng to nhất quán (Context → Containers → Components → Code) giúp mỗi nhóm người đọc chỉ thấy đúng độ chi tiết họ cần.</li>
  <li><strong>C4 Container ≠ Docker container:</strong> Container là mọi đơn vị chạy riêng hoặc kho dữ liệu; thư viện như Prisma ORM hay Express Router nằm trong nhãn công nghệ, không vẽ thành hộp Container.</li>
  <li><strong>Độc lập ký hiệu nhưng khắt khe nhãn:</strong> hộp <code>Person</code> và <code>Software System</code> (Mức 1) gồm Tên + Loại + Mô tả, còn nhãn Công nghệ áp dụng từ <code>Container</code>, <code>Component</code>, <code>Deployment Node</code> và trên mũi tên; mỗi mũi tên đi một chiều kèm động từ + giao thức; mỗi sơ đồ phải có Tiêu đề + Phạm vi + Chú giải + Ranh giới tin cậy.</li>
  <li><strong>Dùng sơ đồ phụ khi hộp tĩnh chưa đủ:</strong> System Landscape cho toàn tổ chức, Sơ đồ động cho luồng chạy tuyến tính, và Sơ đồ triển khai cho ràng buộc phần cứng/OS/hộp cát thật (lộ sớm lỗi hết RAM build, lệch ABI và lộ khoá production).</li>
  <li><strong>Phối hợp C4 với UML:</strong> dùng C4 cho Mức 1–3 và Triển khai, chuyển sang UML Sequence hoặc Statechart khi gặp giao thức nhiều nhánh lỗi hay máy trạng thái; tuyệt đối không vẽ tay Mức 4.</li>
  <li><strong>Bước tiếp theo:</strong> Sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2 (Sơ đồ dạng code)</a>, bạn sẽ biến đúng mô hình C4 của LabFlow thành mã Structurizr DSL và C4-PlantUML lưu trong Git và tự dựng trong CI — rồi đi sâu <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">vòng đời ADR (2.3)</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">arc42 / ISO 42010 (2.4)</a>. Theo dõi mạch học trên lộ trình <a href="/roadmap/software-architect">Software Architect</a> và <a href="/roadmap/backend">Backend Developer</a>.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model — Trang chính thức của Simon Brown</span><span class="lc-sub">Tài liệu gốc giải thích đủ bốn mức trừu tượng, quy tắc ký hiệu, bảng rà soát chất lượng sơ đồ và các sơ đồ phụ Landscape, Dynamic, Deployment.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Structurizr</span><span class="lc-sub">Hướng dẫn của chính Simon Brown về nguyên lý dựng một mô hình C4 duy nhất để sinh nhiều góc nhìn đồng nhất (bước đệm cho Bài 2.2).</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Mẫu tài liệu kiến trúc arc42</span><span class="lc-sub">Xem cách các sơ đồ C4 Context, Container/Component, Dynamic và Deployment khớp thẳng vào các mục 3, 5, 6 và 7 của hồ sơ arc42.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Kết hợp sơ đồ C4 (cái gì) với ADR (vì sao, như ADR-0013) để đồng đội sau này nắm trọn cả cấu trúc lẫn lý do đằng sau.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Đề cương chứng chỉ iSAQB CPSA-F</span><span class="lc-sub">Tổ chức chứng chỉ kiến trúc phần mềm trình bày chuẩn mực về góc nhìn (view), điểm nhìn (viewpoint), ký hiệu và giao tiếp với các bên liên quan.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tham chiếu tính năng chạy thẳng TypeScript và mô-đun node:test dùng để khoá ranh giới C4 Mức 3 chống lệch pha mã nguồn ở Demo 3.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Diagrams as code: Structurizr DSL and C4-PlantUML|||2.2 — Sơ đồ dạng code: Structurizr DSL và C4-PlantUML",
      slug: "swarch-2-2-so-do-ma",
      type: "LESSON",
      isFreePreview: true,
      description: "Biến mô hình C4 thành mã nguồn sống cạnh code trong Git với Structurizr DSL và C4-PlantUML: một mô hình sinh nhiều góc nhìn, kiểm tra bảo mật và tự xuất sơ đồ trong CI kèm bốn demo chạy thật bằng TypeScript/Node.js và Java 21.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Diagrams as Code</span>
<h2>Write your architecture once, render every view: Structurizr DSL, C4-PlantUML, Git, and CI</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a>, you mastered Simon Brown’s four C4 zoom levels, labeling discipline, supplementary Dynamic/Deployment views, and recorded <code>ADR-0013</code>. Yet even the sharpest C4 diagram rots the moment it lives as a manual Draw.io or PowerPoint picture nobody remembers to update. This lesson shows you how to treat architecture diagrams as real source code — authoring <strong>one model that generates many views</strong> in <strong>Structurizr DSL</strong>, exporting clean <strong>C4-PlantUML</strong> and <strong>Mermaid</strong>, storing everything beside your code in <strong>Git</strong>, and automating validation, security checks, and diagram rendering inside <strong>CI</strong> — backed by four runnable TypeScript/Node.js and Java 21 demos.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-6-sequence-state-diagram">Solo 5-Role Project 5.6 — Sequence &amp; State Diagrams (PlantUML as code)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cai-cong-cu-uml">SWD392 — Installing PlantUML &amp; Draw.io</a>, <a href="/courses/git/learn?lessonSlug=git-11-2-actions">Git 11.2 — GitHub Actions CI from scratch</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3 — Reading a real workflow</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4 — Artifacts</a>: basic PlantUML installation, UML Sequence/State syntax, and foundational GitHub Actions YAML. We will not repeat those fundamentals here — instead we go deep into <strong>model-first architecture</strong> (Structurizr DSL), implied relationships, modular multi-file DSL, C4-PlantUML trade-offs, security traps with public render servers, zero-drift CI pipelines, and <code>ADR-0014</code>.</p></div>

<h3>1. From hand-drawn pictures to Diagrams as Code: one model, many views</h3>
<p>Picture a construction team designing a five-story campus lab building. In the old days, architects drew six separate paper blueprints by hand: site plan, floor 1, floor 2, electrical layout, plumbing layout, and fire-escape route. Whenever the structural engineer shifted a load-bearing pillar by one meter, a draftsman had to erase and redraw all six sheets — and inevitably forgot sheet 4, causing builders to drill pipes straight into concrete. Modern engineering uses a <strong>BIM / CAD 3D model</strong> (<em>Building Information Modeling</em>): you define the building’s pillars, walls, and pipes <strong>once in one single model</strong>, and every 2D floorplan, cross-section, and elevation is <em>projected automatically</em> from that model.</p>

<p>Or take an analogy closer to your daily Node.js/PostgreSQL work: you do not store the same LabFlow booking row in six disconnected Excel spreadsheets and hope everyone remembers to edit all six when a student cancels. You keep <strong>one source of truth in PostgreSQL</strong> and project different dashboard views (calendar view, equipment inventory view, audit report) from the exact same data.</p>

<p><strong>Diagrams as Code</strong> brings that exact discipline to software architecture — and splits into three distinct tiers you must tell apart before picking a tool:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Model-Based<br>(Structurizr DSL)</span><span class="lz-v"><strong>One structured architecture model → many synchronized views.</strong> You declare every Person, System, Container, Component, Relationship, and Deployment Node <em>once</em>. Changing one name or protocol updates Level 1 Context, Level 2 Containers, Level 3 Components, Dynamic, and Deployment views together — and exports to C4-PlantUML or Mermaid in CI.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Diagram-Based<br>(C4-PlantUML)</span><span class="lz-v"><strong>Plain-text code per diagram.</strong> Each <code>.puml</code> file describes <em>one specific picture</em> using C4 macros (<code>Container()</code>, <code>Rel()</code>). Great version control, rich styling, and instant VS Code / GitLab rendering — but without a shared model or disciplined <code>!include</code> files, renaming a container still forces you to edit multiple files.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Markdown-Native<br>(Mermaid C4)</span><span class="lz-v"><strong>Zero-build inline blocks inside README / PR descriptions.</strong> GitHub and GitLab render <code>mermaid</code> fenced blocks natively in the browser. Ideal for lightweight previews or auto-exported snapshots from Structurizr DSL, though Mermaid’s C4 syntax is still less mature and offers weaker layout control than Structurizr or PlantUML.</span></div>
</div>

<p>Compare all four approaches side by side — including classic click-and-drag tools (Draw.io, Lucidchart, Excalidraw) — so you know where each one shines:</p>

<table>
<thead>
  <tr>
    <th>Criterion</th>
    <th>Click-and-Drag (Draw.io / Slides)</th>
    <th>Structurizr DSL (Model-first)</th>
    <th>C4-PlantUML (Diagram-first)</th>
    <th>Mermaid C4 (Markdown-native)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Source of truth</strong></td>
    <td>Separate drawings (manual copy-paste)</td>
    <td><strong>One model</strong> projecting unlimited views</td>
    <td>One <code>.puml</code> file per view (share via <code>!include</code>)</td>
    <td>One Markdown block per view</td>
  </tr>
  <tr>
    <td><strong>Git PR diff</strong></td>
    <td>Opaque PNG or noisy XML coordinates</td>
    <td>Clean, semantic 2-line diff</td>
    <td>Clean text diff per file</td>
    <td>Clean text diff inside Markdown</td>
  </tr>
  <tr>
    <td><strong>Rename propagation</strong></td>
    <td>Manual edit across every slide/tab</td>
    <td><strong>Automatic</strong> across all 6 views + exports</td>
    <td>Manual across files (unless shared macro)</td>
    <td>Manual across Markdown files</td>
  </tr>
  <tr>
    <td><strong>Non-C4 diagrams (UML Sequence / ERD)</strong></td>
    <td>Anything you can drag</td>
    <td>C4-focused only (not for UML Statechart/ERD)</td>
    <td><strong>Strong</strong> — full UML Sequence, State, Class</td>
    <td><strong>Strong</strong> — Sequence, Flowchart, ERD</td>
  </tr>
  <tr>
    <td><strong>Zero-setup rendering on GitHub</strong></td>
    <td>Only if you commit binary PNGs</td>
    <td>Needs Structurizr local/CLI or CI export</td>
    <td>Needs PlantUML plugin or CI SVG export</td>
    <td><strong>Native</strong> inside GitHub Markdown/PRs</td>
  </tr>
  <tr>
    <td><strong>Best real-world role</strong></td>
    <td>Fast live whiteboard brainstorming (Excalidraw)</td>
    <td><strong>Primary C4 architecture source of truth</strong></td>
    <td>Detailed UML + styled C4 exports for docs/PDFs</td>
    <td>Quick PR previews &amp; exported README embeds</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating C4-PlantUML files as independent copy-pasted drawings ("Diagram Rot in plain text").</strong> Simply switching from Draw.io to text files does NOT automatically guarantee consistency. If you write <code>labflow-context.puml</code>, <code>labflow-containers.puml</code>, <code>labflow-dynamic.puml</code>, and <code>labflow-deployment.puml</code> by retyping <code>Container(aiWorker, "AI Background Worker", ...)</code> in all four files, then renaming that worker or swapping Redis for RabbitMQ forces four separate manual edits. Under sprint pressure, someone edits one file and forgets the other three — and your "Diagrams as Code" repo now lies just as badly as a stale PowerPoint deck! Use <strong>Structurizr DSL</strong> as the single model (or split shared element libraries via <code>!include</code> if your team standardizes strictly on PlantUML).</p></div>

<h3>2. Mastering Structurizr DSL for LabFlow AI: one source file, six synchronized views</h3>
<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Lesson 0.3</a>, you briefly set up a minimal 2-module starter <code>workspace.dsl</code>. Now let us unlock the real engineering features of <strong>Structurizr DSL</strong> (created by Simon Brown — <a href="https://docs.structurizr.com/" target="_blank" rel="noopener">docs.structurizr.com</a>) that make it scale from a 4-student SWP391/SEP490 project to a 50-engineer backend organization.</p>

<p>Every Structurizr workspace has two halves — <code>model { ... }</code> (<em>what exists and how it connects</em>) and <code>views { ... }</code> (<em>which cameras look at that model</em>) — plus three power features you should use from Day 1:</p>
<ol>
  <li><strong>Implied relationships (<code>!impliedRelationships true</code> — enabled by default):</strong> Look closely at how LabFlow AI’s relationships work. When you write at Level 3 that <code>bookingComp -&gt; primaryDb "Reads and writes room bookings" "TCP / SQL (Prisma)"</code> and <code>webApp -&gt; bookingComp "Submits booking requests" "HTTPS / JSON"</code>, you do <em>not</em> have to duplicate those arrows manually at Level 2 and Level 1! Structurizr automatically lifts component-level arrows up to <code>apiApp -&gt; primaryDb</code> and <code>webApp -&gt; apiApp</code> on the Container view, and up to <code>student -&gt; labflow</code> and <code>labflow -&gt; campusSso</code> on the System Context view. One single truth, zero redundant edges. <em>(Important nuance: by default, <code>!impliedRelationships true</code> uses <code>CreateImpliedRelationshipsUnlessAnyRelationshipExistsStrategy</code> — NOT <code>...UnlessSameRelationshipExistsStrategy</code>. When multiple components inside <code>apiApp</code> (<code>bookingComp</code>, <code>equipmentComp</code>, <code>iotIntakeComp</code>) all call <code>primaryDb</code>, only the <strong>first</strong> implied relationship — <code>"Reads and writes room bookings"</code> — is lifted up, as you will see in Demo 1 View 2 below. That can make the <code>apiApp -&gt; primaryDb</code> container label overly narrow unless you declare an explicit container-level summary relationship first, or explicitly switch to <code>CreateImpliedRelationshipsUnlessSameRelationshipExistsStrategy</code>.)</em></li>
  <li><strong>Multiple <code>deploymentEnvironment</code> blocks sharing the same logical containers:</strong> Instead of redrawing LabFlow’s six containers twice, you define <code>deploymentEnvironment "Production"</code> (Cloudflare Edge + 6 GB RAM VPS running prebuilt Docker images) and <code>deploymentEnvironment "LocalSandbox"</code> (Developer Laptop bound strictly to <code>127.0.0.1</code> + Local Sandbox Storage with zero production keys) using <code>containerInstance apiApp</code>. Both environments point straight back to the exact same logical <code>apiApp</code> definition.</li>
  <li><strong>Modular splitting with <code>!include</code> for team Git collaboration:</strong> On a 4–6 developer team, putting a 600-line DSL inside one monolithic <code>workspace.dsl</code> triggers unnecessary Git merge conflicts when one teammate adds an IoT sensor while another adjusts deployment nodes. Split your workspace into focused files composed with <code>!include</code>:</li>
</ol>

<pre><code class="language-text"><span class="tok-comment">// Modular folder layout in Git: docs/architecture/workspace.dsl (illustrative multi-file split)</span>
workspace "LabFlow AI" "Single-model C4 architecture for LabFlow AI" {
    !impliedRelationships true

    model {
        !include model/people-and-externals.dsl
        !include model/labflow-system.dsl
        !include model/relationships.dsl
        !include deployment/production.dsl
        !include deployment/local-sandbox.dsl
    }

    views {
        !include views/c4-views.dsl
        !include views/styles.dsl
    }
}</code></pre>

<p>Here is how ONE single <code>model</code> block in <code>chay/swarch-2-2-so-do-ma/labflow-arch/docs/architecture/workspace.dsl</code> projects six distinct views automatically — and feeds C4-PlantUML and Mermaid exports in CI:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">M</span><div class="lz-nbody"><div class="lz-ntitle">Single Model (<code>model { ... }</code> — 16 Elements, 15 Relationships)</div><div class="lz-nsub">2 Persons (<code>student</code>, <code>labManager</code>), 3 External Systems (<code>campusSso</code>, <code>llmGateway</code>, <code>esp32Sensor</code>), 1 System (<code>labflow</code>) with 6 Containers and 4 Components inside <code>LabFlow API</code>, plus 2 Deployment Environments.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V1</span><div class="lz-nbody"><div class="lz-ntitle"><code>systemContext labflow "LabFlowContext"</code> (Level 1)</div><div class="lz-nsub">Auto-lifts 5 system-level edges via implied relationships. Ready for PMs, clients, and thesis committee defense slides.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V2</span><div class="lz-nbody"><div class="lz-ntitle"><code>container labflow "LabFlowContainers"</code> (Level 2)</div><div class="lz-nsub">Projects all 6 Containers + 11 container-level arrows. Also exported automatically to <code>.puml</code> and <code>.mmd</code> for GitHub READMEs &amp; PR previews.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V3</span><div class="lz-nbody"><div class="lz-ntitle"><code>component apiApp "LabFlowApiComponents"</code> (Level 3)</div><div class="lz-nsub">Zooms exclusively into <code>LabFlow API</code>’s 4 vertical modules (<code>bookingComp</code>, <code>equipmentComp</code>, <code>iotIntakeComp</code>, <code>aiGatewayComp</code>) and their 10 edges.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V4</span><div class="lz-nbody"><div class="lz-ntitle"><code>dynamic labflow "BookingAsyncAiFlow"</code> (Runtime Flow)</div><div class="lz-nsub">Overlays 7 numbered runtime steps onto the existing containers — cross-checked in Demo 4 so no dynamic step can invent a fake arrow.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V5–6</span><div class="lz-nbody"><div class="lz-ntitle"><code>deployment labflow "Production"</code> &amp; <code>"LocalSandbox"</code></div><div class="lz-nsub">Maps the exact same 6 container instances onto two contrasting topologies: 6 GB VPS + Cloudflare Edge vs. <code>127.0.0.1</code> Developer Laptop + Sandbox Bucket.</div></div></div>
</div>

<p>Below is the core excerpt of our runnable LabFlow AI <code>workspace.dsl</code> (the full 131-line file lives in <code>chay/swarch-2-2-so-do-ma/labflow-arch/docs/architecture/workspace.dsl</code> and is compiled live in Demos 1–4 below; on your own laptop with Docker, run <code>docker run --rm -p 18780:8080 -v ./docs/architecture:/usr/local/structurizr structurizr/structurizr local</code> to browse all 6 views interactively):</p>

<pre><code class="language-text"><span class="tok-comment">// Excerpt from chay/swarch-2-2-so-do-ma/labflow-arch/docs/architecture/workspace.dsl</span>
workspace "LabFlow AI" "Single-model C4 architecture for LabFlow AI (Node.js/TypeScript &amp; Spring Boot)" {
    !impliedRelationships true

    model {
        student = person "FPTU Student" "Books lab rooms, borrows IoT kits, and uses AI Lab Assistant"
        campusSso = softwareSystem "Campus SSO" "Authenticates FPTU students and staff via OIDC" "External"
        llmGateway = softwareSystem "LLM Gateway" "Routes AI prompts with fallback and daily cost caps" "External"

        labflow = softwareSystem "LabFlow AI" "Manages lab bookings, equipment loans, IoT telemetry, and AI lab help" {
            webApp = container "Web Application" "Renders booking calendar, equipment catalog, and AI chat UI" "Next.js + TypeScript" "WebBrowser"
            apiApp = container "LabFlow API" "Enforces booking rules, equipment stock, auth, and IoT intake" "Node.js + Express + TypeScript" {
                bookingComp = component "Booking Component" "Validates time slots and prevents double-booking" "Express Router + Domain Service"
                equipmentComp = component "Equipment Component" "Reserves and releases IoT kits atomically" "Domain Service + Public Port"
                aiGatewayComp = component "AI Gateway Component" "Enforces daily prompt/budget caps and enqueues AI jobs" "Cost Guard + Model Router"
            }
            aiWorker = container "AI Background Worker" "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts" "Node.js Worker Process"
            primaryDb = container "Primary Database" "Stores bookings, equipment inventory, audit logs, and outbox rows" "PostgreSQL 16" "Database"
            redisQueue = container "Cache &amp; Job Queue" "Caches room availability and queues async AI safety jobs" "Redis 7" "Queue"
        }

        student -&gt; webApp "Books rooms and tracks loans" "HTTPS"
        webApp -&gt; bookingComp "Submits booking requests" "HTTPS / JSON"
        bookingComp -&gt; equipmentComp "Reserves requested kits via public port" "In-process call"
        bookingComp -&gt; primaryDb "Reads and writes room bookings" "TCP / SQL (Prisma)"
        aiGatewayComp -&gt; redisQueue "Caches room slots and enqueues AI jobs" "RESP / TCP"
        aiWorker -&gt; redisQueue "Consumes queued AI safety jobs" "RESP / TCP"
        aiWorker -&gt; llmGateway "Requests lab safety checklist review" "HTTPS / JSON"

        deploymentEnvironment "Production" {
            deploymentNode "Production VPS (6 GB RAM)" "Ubuntu + Nginx + Docker Compose (prebuilt images only)" "Docker Engine" {
                containerInstance apiApp
                containerInstance aiWorker
                containerInstance primaryDb
                containerInstance redisQueue
            }
        }
    }

    views {
        systemContext labflow "LabFlowContext" {
            include *
            autoLayout
        }

        container labflow "LabFlowContainers" {
            include *
            autoLayout
        }

        component apiApp "LabFlowApiComponents" {
            include *
            autoLayout
        }

        deployment labflow "Production" "LabFlowProdDeployment" {
            include *
            autoLayout
        }
    }
}</code></pre>

<p><strong>What if…</strong> it is 10 PM the night before your SEP490 graduation thesis defense, and your mentor says: <em>"Rename ‘AI Background Worker’ to ‘AI Safety Worker’ and specify ‘Redis 7 Streams’ so the committee sees you use consumer groups, not plain lists."</em> If your team drew six separate diagrams in Draw.io or PowerPoint, you now spend 45 anxious minutes hunting through slides, breaking arrow alignments, and accidentally leaving the old name on the Deployment slide — which a sharp committee reviewer immediately spots. With Structurizr DSL, you edit <strong>exact 2 lines in <code>workspace.dsl</code></strong>, run one export command, and every view (Container, Dynamic, Prod Deployment, LocalSandbox Deployment, PlantUML, and Mermaid) updates in lockstep in under a second (watch Demo 2 prove this live below!).</p>

<h3>3. Mastering C4-PlantUML and the Hybrid Golden Path: author once, export everywhere</h3>
<p><strong>C4-PlantUML</strong> is an open-source PlantUML macro library that brings Simon Brown’s C4 visual language (clean blue containers, gray external systems, cylinders for databases, queues for brokers, and automatic legends via <code>LAYOUT_WITH_LEGEND()</code>) straight into the PlantUML ecosystem. Because PlantUML already ships plugins for VS Code, IntelliJ, Confluence, GitLab, and AsciiDoc/LaTeX thesis pipelines, many engineering teams — especially Java/Spring Boot teams and university capstone reports — love C4-PlantUML’s crisp SVG/PNG output.</p>

<p>There are <strong>two disciplined ways</strong> to use C4-PlantUML without falling back into Diagram Rot:</p>
<ol>
  <li><strong>The Hybrid Golden Path (Recommended for multi-view systems like LabFlow AI):</strong> Author and review your architecture strictly in <strong>Structurizr DSL</strong> (one single model), then run the unified <code>structurizr/structurizr</code> container in CI: <code>docker run --rm -v ./docs/architecture:/usr/local/structurizr structurizr/structurizr export -workspace /usr/local/structurizr/workspace.dsl -format plantuml/c4plantuml -output /usr/local/structurizr/generated</code> (and <code>-format mermaid</code>). <em>(Note: as covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Lesson 0.3</a>, the legacy standalone <code>structurizr/cli</code> and <code>structurizr/lite</code> Docker images have reached End of Life and were consolidated into <code>structurizr/structurizr</code>.)</em> Developers get single-model consistency; docs portals, PDFs, and GitHub READMEs get crisp rendered SVGs and native Mermaid previews — zero double entry!</li>
  <li><strong>Pure C4-PlantUML with shared <code>!include</code> libraries (When your team already standardizes on PlantUML for UML + C4):</strong> Never retype <code>Container(...)</code> definitions in every <code>.puml</code> file. Put shared element definitions into <code>labflow-elements.puml</code> and include them across views <em>(illustrative PlantUML syntax — not executed in this sandbox because PlantUML/Graphviz is not installed here; Demo 1 and Demo 4 generate complete runnable C4-PlantUML files from our DSL)</em>:</li>
</ol>

<pre><code class="language-text"><span class="tok-comment">' File 1: docs/architecture/puml/labflow-elements.puml (shared element definitions)</span>
!procedure $LABFLOW_ACTORS()
  Person(student, "FPTU Student", "Books lab rooms and borrows IoT kits")
  Person(labManager, "Lab Manager", "Approves high-value loans and monitors rooms")
  System_Ext(campusSso, "Campus SSO", "Authenticates FPTU students and staff via OIDC")
  System_Ext(llmGateway, "LLM Gateway", "Routes AI prompts with fallback and cost caps")
!endprocedure

<span class="tok-comment">' File 2: docs/architecture/puml/labflow-containers.puml (reuses shared actors)</span>
@startuml LabFlow_Containers
!include &lt;C4/C4_Container&gt;
!include ./labflow-elements.puml

LAYOUT_WITH_LEGEND()
title Container Diagram for LabFlow AI

$LABFLOW_ACTORS()
System_Boundary(labflow, "LabFlow AI") {
  Container(webApp, "Web Application", "Next.js + TypeScript", "Booking calendar, kit catalog, AI chat UI")
  Container(apiApp, "LabFlow API", "Node.js + Express + TS", "Booking rules, kit locks, IoT intake")
  Container(aiWorker, "AI Background Worker", "Node.js Worker", "Async AI lab-safety review")
  ContainerDb(primaryDb, "Primary Database", "PostgreSQL 16", "Bookings, inventory, outbox")
  ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7", "Slot cache &amp; async AI queue")
}
Rel(student, webApp, "Books rooms and tracks loans", "HTTPS")
Rel(webApp, apiApp, "Calls REST API", "HTTPS / JSON")
Rel(apiApp, primaryDb, "Reads and writes bookings", "TCP / SQL (Prisma)")
Rel(apiApp, redisQueue, "Enqueues AI safety jobs", "RESP / TCP")
Rel(aiWorker, llmGateway, "Streams safety review", "HTTPS / JSON")
@enduml</code></pre>

<div class="callout warn"><p><strong>Watch the swapped argument order (Structurizr DSL vs. C4-PlantUML &amp; Mermaid):</strong> In Section 2’s Structurizr DSL, <strong>description comes before technology</strong>: <code>container "Name" "Description" "Technology"</code>. In C4-PlantUML (above) and Mermaid C4 (Demo 1), the 3rd and 4th parameters are <strong>reversed — technology comes before description</strong>: <code>Container(alias, "Name", "Technology", "Description")</code>. Mixing the two orders renders your long prose sentence inside the box’s <code>[Technology]</code> brackets!</p></div>

<p><strong>Security &amp; attacker angle — Public PlantUML servers are like faxing confidential blueprints through a stranger’s photocopy shop:</strong> The popular VS Code PlantUML extension (<code>jebbs.plantuml</code>) actually defaults to <code>Local</code> rendering (<code>"plantuml.render": "Local"</code>, <code>"plantuml.server": ""</code>), so leaks happen when developers manually point <code>plantuml.server</code> at the public server (<code>https://www.plantuml.com/plantuml</code>) to skip installing local Java + Graphviz, or paste confidential diagram text straight into public web editors like <code>plantuml.com</code> or <code>mermaid.live</code>. Here is what actually happens under the hood: your editor or browser compresses your entire architecture diagram into an encoded string and sends it in a plain HTTPS <code>GET</code> URL to a third-party server on the public Internet! Those URLs can end up in third-party server logs, corporate proxy logs, browser history, or cached Markdown embeds on issue trackers. If you work as an intern or engineer at FPT Software for a Japanese bank or healthcare client, sending internal system topologies to a public third-party server is a serious <strong>NDA / Information Security violation</strong>.</p>

<ul>
  <li><strong>Defense 1 — Render strictly locally or self-hosted:</strong> Keep <code>"plantuml.render": "Local"</code> with local Java + Graphviz installed, OR run the official <code>plantuml/plantuml-server</code> Docker container bound strictly to loopback (<code>docker run --rm -p 127.0.0.1:18782:8080 plantuml/plantuml-server:jetty</code> — never <code>0.0.0.0</code>) and set <strong>both</strong> VS Code settings together: <code>"plantuml.render": "PlantUMLServer"</code> and <code>"plantuml.server": "http://127.0.0.1:18782"</code> (if you omit <code>"plantuml.render": "PlantUMLServer"</code>, VS Code ignores <code>plantuml.server</code>).</li>
  <li><strong>Defense 2 — Automated secret &amp; remote-URL scanning in CI:</strong> Never commit private RFC1918 IP addresses (<code>10.x.x.x</code>, <code>192.168.x.x</code>), API keys/tokens (<code>sk_live_</code>, <code>ghp_</code>, <code>Bearer ...</code>), or external <code>plantuml.com</code> URLs inside <code>docs/architecture/</code>. Demo 3 Gate 2 below blocks all three automatically on every Pull Request.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using public <code>plantuml.com</code> or online Mermaid Live links to render private company architecture.</strong> What looks like a harmless convenience URL (<code>https://www.plantuml.com/plantuml/svg/SoWk...</code>) actually carries the entire compressed text of your diagram inside the URL itself — anyone who intercepts or logs that URL can decode every internal service name, database engine, and integration point in one second. Always render inside your local laptop/Docker loopback or your private CI runner.</p></div>

<h3>4. Storing diagrams in Git beside source code and auto-generating them in CI</h3>
<p>Why do experienced architects insist that <code>docs/architecture/workspace.dsl</code> live in the <strong>exact same Git repository</strong> as <code>src/</code> instead of a separate wiki or Google Drive folder? Three concrete engineering reasons:</p>
<ul>
  <li><strong>Line-by-line PR reviews:</strong> When a developer adds a new Redis worker or external webhook in a Pull Request, the reviewer sees the <code>src/</code> code changes and the 4-line <code>workspace.dsl</code> diff in the <em>same</em> GitHub PR screen. Binary <code>.png</code> or Draw.io files show "Binary file changed" — reviewers click Approve blindly without reading.</li>
  <li><strong>Time-traveling architecture via Git commit SHA:</strong> Every Git branch, release tag (<code>v1.4.0</code>), and production commit SHA automatically carries the <em>exact</em> architecture that was deployed at that moment — never an ambiguous <em>"Wait, does this Confluence diagram show v1.4 in production or v2.0 still on the feature branch?"</em></li>
  <li><strong>Zero repository bloat:</strong> Text DSL diffs take a few hundred bytes per commit. Committing 2 MB high-resolution PNG exports on every sprint permanently bloats <code>.git/objects</code> for every teammate cloning the repo for years to come.</li>
</ul>

<p>Once your diagram source lives in Git, wire a fast, deterministic <strong>5-stage CI Diagram Pipeline</strong> so diagrams validate and render automatically on every Pull Request and merge:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Path-Filtered Trigger</span><span class="lz-d">GitHub Actions triggers only when <code>docs/architecture/**</code> or <code>src/modules/**</code> changes — keeping unrelated frontend CSS PRs fast.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Syntax &amp; Integrity Check</span><span class="lz-d">Validates DSL syntax (<code>structurizr/structurizr validate -workspace ...</code> or parser), rejects undeclared IDs, orphan containers, and mismatches between Dynamic steps and static edges.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Security &amp; Hygiene Scan</span><span class="lz-d">Blocks hardcoded internal IPs, leaked tokens, public <code>plantuml.com</code> URLs, and accidental binary <code>.png</code>/<code>.pdf</code>/<code>.vsdx</code> blobs inside <code>docs/architecture/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Deterministic Export &amp; Local Render</span><span class="lz-d">Runs <code>structurizr/structurizr export -workspace ... -format plantuml/c4plantuml -output ...</code> (and <code>-format mermaid</code>), then renders SVGs inside a local CI container (zero external web calls).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Freshness Gate &amp; Publish</span><span class="lz-d">On PRs: checks SHA-256 freshness (or uploads rendered SVGs as a GitHub Actions Artifact). On <code>main</code> merge: publishes static HTML/SVGs to GitHub Pages / Docs Portal — <strong>never auto-commits binaries back to <code>main</code></strong>.</span></div>
</div>

<div class="note-ct"><strong>Real production lessons from cuongthai.com applied to Diagram CI pipelines:</strong>
Three real incidents from operating <strong>cuongthai.com</strong> map directly to how you should design your architecture CI workflow:
<ul>
  <li><strong>Pin architecture to the deployed commit SHA (23/09/2026):</strong> On 23/09/2026, a deploy script pushed <code>HEAD</code> at push time instead of the exact deployed SHA, leaking 26 undeployed commits onto GitHub; the fix was pinning the exact commit SHA from start to finish. Keeping <code>workspace.dsl</code> in the same repo means checking out the exact deployed SHA always shows the exact production topology — zero guesswork during an outage.</li>
  <li><strong>Never race concurrent CI writers on <code>main</code> (03/07/2026 &amp; 19–20/08/2026):</strong> On 03/07/2026, two concurrent push-triggered workflows raced on <code>main</code> and caused 500 errors; on 19–20/08/2026 during desktop app releases, parallel sessions triggered 11 version bumps in 4.5 hours and proved that GitHub Actions <code>concurrency:</code> <em>queues</em> rather than blocks duplicate runs. That is why your Diagram CI must <strong>NEVER auto-commit rendered PNGs/SVGs back into <code>main</code></strong> — bot auto-commits create race conditions, stale branch conflicts, and infinite CI loops. Upload rendered diagrams as build artifacts or deploy read-only static docs instead!</li>
  <li><strong>"Green syntax build" is not enough (18/08/2026):</strong> Just as a green Docker build with the wrong Alpine/<code>musl</code> vs. Prisma <code>glibc</code> ABI still crashed API with <code>502</code> for ~7 minutes on 18/08/2026, a syntactically valid <code>workspace.dsl</code> can still harbor leaked private IPs, orphan containers, or stale exported <code>.puml</code> files. That is why Stage 2, Stage 3, and Stage 5 verify <em>meaning, security, and freshness</em> — not just syntax.</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Configuring a CI bot to auto-commit rendered <code>.png</code> / <code>.svg</code> files back to <code>main</code> on every push.</strong> Teams often think "Let’s make GitHub Actions run PlantUML and <code>git push</code> the PNGs back into the repo!" Within two weeks you hit three headaches: (1) developers constantly get <code>! [rejected] non-fast-forward</code> push errors because the bot modified their branch; (2) misconfigured triggers cause infinite CI-commits-trigger-CI loops; (3) every layout tweak commits multi-hundred-KB binary diffs into Git history forever. Prefer <strong>GitHub Actions Artifacts</strong> on PRs and <strong>GitHub Pages / TechDocs</strong> on merge — or if you commit lightweight text <code>.puml</code>/<code>.mmd</code> exports, enforce a read-only <code>git diff --exit-code</code> freshness check in CI instead of bot commits!</p></div>

<p>Here is a complete, production-ready GitHub Actions workflow you can copy straight into <code>.github/workflows/architecture-diagrams.yml</code> <em>(illustrative GitHub Actions YAML — not executed in this sandbox because Docker and GitHub Actions runners are unavailable here; the equivalent 4-gate validation, security scan, and deterministic export run live in Demos 1–4 below)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/architecture-diagrams.yml (illustrative — copy into your repo)</span>
name: Architecture Diagrams CI

on:
  pull_request:
    paths:
      - 'docs/architecture/**'
      - 'src/modules/**'
  push:
    branches: [main]
    paths:
      - 'docs/architecture/**'
      - 'src/modules/**'

permissions:
  contents: read

concurrency:
  group: arch-diagrams-&#36;{{ github.ref }}
  cancel-in-progress: true

jobs:
  validate-and-render:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Gate 1-4 - Syntax, Security, Freshness &amp; No Binary Bloat
        run: node --test docs/architecture/ci-diagram-pipeline.test.ts

      - name: Validate &amp; Export Structurizr DSL via unified Structurizr container
        run: |
          docker run --rm -v "&#36;{{ github.workspace }}/docs/architecture:/usr/local/structurizr" structurizr/structurizr validate -workspace /usr/local/structurizr/workspace.dsl
          docker run --rm -v "&#36;{{ github.workspace }}/docs/architecture:/usr/local/structurizr" structurizr/structurizr export -workspace /usr/local/structurizr/workspace.dsl -format plantuml/c4plantuml -output /usr/local/structurizr/dist/puml
          docker run --rm -v "&#36;{{ github.workspace }}/docs/architecture:/usr/local/structurizr" structurizr/structurizr export -workspace /usr/local/structurizr/workspace.dsl -format mermaid -output /usr/local/structurizr/dist/mermaid

      - name: Render SVGs locally (zero public plantuml.com calls)
        run: docker run --rm -v "&#36;{{ github.workspace }}/docs/architecture/dist/puml:/data" plantuml/plantuml:1.2026.2 -tsvg "/data/*.puml"

      - name: Upload rendered SVGs &amp; exports as CI Artifact (no bot auto-commit!)
        uses: actions/upload-artifact@v4
        with:
          name: labflow-architecture-diagrams-&#36;{{ github.sha }}
          path: docs/architecture/dist/
          retention-days: 30</code></pre>

<h3>5. Hands-on walkthrough: four runnable Diagrams as Code demos (TypeScript/Node.js + Java 21 / Spring Boot)</h3>
<p>Let us move from syntax on paper to a working, zero-dependency Diagrams as Code toolchain inside <code>chay/swarch-2-2-so-do-ma/</code>. Every output block below was captured verbatim from real execution on the authoring machine (<code>macOS arm64</code>, <code>Node v26.8.1</code>, <code>OpenJDK 21.0.9</code>) — execution times on your machine will vary. If you run Node 22 LTS older than <code>22.18</code>, add <code>--experimental-strip-types</code> before the <code>.ts</code> file path (Node <code>22.18+</code> and <code>23.6+</code> run erasable TypeScript natively with zero flags).</p>

<h4>Demo 1 — Compiling ONE Structurizr DSL model into 4 views + deterministic C4-PlantUML &amp; Mermaid</h4>
<p>Run <code>01-dsl-single-model-compiler.ts</code>. Watch how it parses our single 131-line <code>workspace.dsl</code>, automatically computes <strong>implied relationships</strong> from Level 3 Components up to Level 2 Containers (11 edges) and Level 1 System Context (5 edges), lists Dynamic and Production/LocalSandbox Deployment topologies, and writes deterministic <code>generated/labflow-containers.puml</code> and <code>generated/labflow-containers.mmd</code> files with SHA-256 hashes:</p>

<pre><code class="language-bash">node chay/swarch-2-2-so-do-ma/01-dsl-single-model-compiler.ts</code></pre>

<div class="out">=== SINGLE MODEL COMPILER: LabFlow AI ===
Source file: docs/architecture/workspace.dsl (131 lines)
Parsed elements: 16 | Raw relationships: 15 | Declared views: 6
Implied relationships enabled: true

[View 1 - SystemContext: LabFlowContext] (5 unique system-level edges lifted automatically)
  * student -&gt; labflow : Books rooms and tracks loans [HTTPS] (implied)
  * labManager -&gt; labflow : Approves high-value loans and monitors room status [HTTPS] (implied)
  * labflow -&gt; campusSso : Verifies campus login tokens [HTTPS / OIDC] (implied)
  * esp32Sensor -&gt; labflow : Pushes sensor telemetry batches [HTTPS / JSON] (implied)
  * labflow -&gt; llmGateway : Requests lab safety checklist review [HTTPS / JSON] (implied)

[View 2 - Containers: LabFlowContainers] (11 container-level edges)
  * student -&gt; webApp : Books rooms and tracks loans [HTTPS]
  * labManager -&gt; webApp : Approves high-value loans and monitors room status [HTTPS]
  * webApp -&gt; apiApp : Submits booking requests [HTTPS / JSON] (implied)
  * apiApp -&gt; primaryDb : Reads and writes room bookings [TCP / SQL (Prisma)] (implied)
  * apiApp -&gt; campusSso : Verifies campus login tokens [HTTPS / OIDC] (implied)
  * apiApp -&gt; manualStorage : Generates signed URLs for lab manuals [HTTPS / S3 API] (implied)
  * esp32Sensor -&gt; apiApp : Pushes sensor telemetry batches [HTTPS / JSON] (implied)
  * apiApp -&gt; redisQueue : Caches room slots and enqueues AI jobs [RESP / TCP] (implied)
  * aiWorker -&gt; redisQueue : Consumes queued AI safety jobs [RESP / TCP]
  * aiWorker -&gt; llmGateway : Requests lab safety checklist review [HTTPS / JSON]
  * aiWorker -&gt; primaryDb : Writes completed AI review verdict [TCP / SQL]

[View 3 - Components: LabFlowApiComponents] (10 component edges touching apiApp)
  * webApp -&gt; bookingComp : Submits booking requests [HTTPS / JSON]
  * bookingComp -&gt; equipmentComp : Reserves requested kits via public port [In-process call]
  * bookingComp -&gt; aiGatewayComp : Triggers async lab-safety check [In-process call]
  * bookingComp -&gt; primaryDb : Reads and writes room bookings [TCP / SQL (Prisma)]
  * bookingComp -&gt; campusSso : Verifies campus login tokens [HTTPS / OIDC]
  * equipmentComp -&gt; primaryDb : Locks and updates IoT kit stock [TCP / SQL (Prisma)]
  * equipmentComp -&gt; manualStorage : Generates signed URLs for lab manuals [HTTPS / S3 API]
  * esp32Sensor -&gt; iotIntakeComp : Pushes sensor telemetry batches [HTTPS / JSON]
  * iotIntakeComp -&gt; primaryDb : Persists sensor telemetry readings [TCP / SQL (Prisma)]
  * aiGatewayComp -&gt; redisQueue : Caches room slots and enqueues AI jobs [RESP / TCP]

[View 4 - Dynamic &amp; Deployment Views from the SAME model]
  Dynamic steps (BookingAsyncAiFlow): 7 steps
  Deployment (Production): Student Browser [webApp] | Cloudflare Edge [manualStorage] | Production VPS (6 GB RAM) [apiApp, aiWorker, primaryDb, redisQueue]
  Deployment (LocalSandbox): Developer Laptop [webApp, apiApp, aiWorker, primaryDb, redisQueue] | Local Sandbox Storage [manualStorage]

=== GENERATED ARTIFACTS (DETERMINISTIC EXPORTS) ===
  wrote generated/labflow-containers.puml (sha256=993f75422dff, 33 lines)
  wrote generated/labflow-containers.mmd  (sha256=db477b70a073, 27 lines)

--- Excerpt: generated/labflow-containers.puml ---
@startuml labflow_Containers
!include &lt;C4/C4_Container&gt;

LAYOUT_WITH_LEGEND()
title Container Diagram for LabFlow AI (Generated from workspace.dsl)

Person(student, "FPTU Student", "Books lab rooms, borrows IoT kits, and uses AI Lab Assistant")
Person(labManager, "Lab Manager", "Approves high-value equipment loans and monitors room status")
System_Ext(campusSso, "Campus SSO", "Authenticates FPTU students and staff via OIDC")
System_Ext(llmGateway, "LLM Gateway", "Routes AI prompts with fallback and daily cost caps")
System_Ext(esp32Sensor, "ESP32 Lab Sensor", "Publishes temperature and power readings every 10s")

System_Boundary(labflow, "LabFlow AI") {
    Container(webApp, "Web Application", "Next.js + TypeScript", "Renders booking calendar, equipment catalog, and AI chat UI")
    Container(apiApp, "LabFlow API", "Node.js + Express + TypeScript", "Enforces booking rules, equipment stock, auth, and IoT intake")
    Container(aiWorker, "AI Background Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
    ContainerDb(primaryDb, "Primary Database", "PostgreSQL 16", "Stores bookings, equipment inventory, audit logs, and outbox rows")
    ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7", "Caches room availability and queues async AI safety jobs")
    Container(manualStorage, "Lab Manual Storage", "Cloudflare R2", "Stores lab manuals, equipment photos, and report attachments")
}

Rel(student, webApp, "Books rooms and tracks loans", "HTTPS")
Rel(labManager, webApp, "Approves high-value loans and monitors room status", "HTTPS")
Rel(webApp, apiApp, "Submits booking requests", "HTTPS / JSON")
Rel(apiApp, primaryDb, "Reads and writes room bookings", "TCP / SQL (Prisma)")
Rel(apiApp, campusSso, "Verifies campus login tokens", "HTTPS / OIDC")
Rel(apiApp, manualStorage, "Generates signed URLs for lab manuals", "HTTPS / S3 API")
Rel(esp32Sensor, apiApp, "Pushes sensor telemetry batches", "HTTPS / JSON")
Rel(apiApp, redisQueue, "Caches room slots and enqueues AI jobs", "RESP / TCP")
Rel(aiWorker, redisQueue, "Consumes queued AI safety jobs", "RESP / TCP")
Rel(aiWorker, llmGateway, "Requests lab safety checklist review", "HTTPS / JSON")
Rel(aiWorker, primaryDb, "Writes completed AI review verdict", "TCP / SQL")
@enduml</div>

<h4>Demo 2 — Proving "One Model, Many Views": 2 lines edited in Git → automatic propagation with zero drift</h4>
<p>Run <code>02-dsl-rename-propagation-diff.ts</code>. It applies our realistic night-before-defense refactor in memory — renaming <code>"AI Background Worker"</code> → <code>"AI Safety Worker"</code> and upgrading <code>"Redis 7"</code> → <code>"Redis 7 Streams"</code> — and prints the exact line-by-line Git-style diff showing how 2 human lines propagate cleanly across C4-PlantUML, Mermaid, Dynamic steps, and Production Deployment instances:</p>

<pre><code class="language-bash">node chay/swarch-2-2-so-do-ma/02-dsl-rename-propagation-diff.ts</code></pre>

<div class="out">=== SINGLE-SOURCE-OF-TRUTH PROPAGATION CHECK ===

--- diff: docs/architecture/workspace.dsl (human edit) ---
- L21: aiWorker = container "AI Background Worker" "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts" "Node.js Worker Process"
+ L21: aiWorker = container "AI Safety Worker" "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts" "Node.js Worker Process"
- L23: redisQueue = container "Cache &amp; Job Queue" "Caches room availability and queues async AI safety jobs" "Redis 7" "Queue"
+ L23: redisQueue = container "Cache &amp; Job Queue" "Caches room availability and queues async AI safety jobs" "Redis 7 Streams" "Queue"

--- diff: generated/labflow-containers.puml (auto-exported) ---
- L16: Container(aiWorker, "AI Background Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
+ L16: Container(aiWorker, "AI Safety Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
- L18: ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7", "Caches room availability and queues async AI safety jobs")
+ L18: ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7 Streams", "Caches room availability and queues async AI safety jobs")

--- diff: generated/labflow-containers.mmd (auto-exported) ---
- L12: Container(aiWorker, "AI Background Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
+ L12: Container(aiWorker, "AI Safety Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
- L14: ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7", "Caches room availability and queues async AI safety jobs")
+ L14: ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7 Streams", "Caches room availability and queues async AI safety jobs")

=== PROPAGATION SUMMARY ACROSS ALL VIEWS ===
  Human lines edited in workspace.dsl: 2 lines
  Auto-updated lines in C4-PlantUML:   2 lines
  Auto-updated lines in Mermaid C4:    2 lines
  Dynamic view steps auto-updated (4):
    * Step 4: LabFlow API -&gt; Cache &amp; Job Queue
    * Step 5: AI Safety Worker -&gt; Cache &amp; Job Queue
    * Step 6: AI Safety Worker -&gt; LLM Gateway
    * Step 7: AI Safety Worker -&gt; Primary Database
  Production deployment instances resolved with new names/tech:
    * Production VPS (6 GB RAM) -&gt; AI Safety Worker [Node.js Worker Process]
    * Production VPS (6 GB RAM) -&gt; Cache &amp; Job Queue [Redis 7 Streams]
  Result: 0 manual copy-paste edits across 4 views and 2 output formats (zero drift).</div>

<h4>Demo 3 — Running a 4-Gate CI Diagram Pipeline with <code>node:test</code> (Integrity + Security + Freshness + Hygiene)</h4>
<p>In a real CI pipeline, you do not rely on teammates remembering to inspect every line of <code>workspace.dsl</code>. Look at the core security and freshness checks inside <code>03-ci-diagram-pipeline.test.ts</code> (which runs against both our clean <code>workspace.dsl</code> and our intentionally flawed <code>bad-draft.dsl</code> containing an undeclared target <code>unknownQueue</code>, an orphan container <code>orphanReport</code>, a leaked private IP <code>10.0.42.19</code>, a secret token <code>sk_live_labflow_998877</code>, and a public <code>plantuml.com</code> URL):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-2-2-so-do-ma/03-ci-diagram-pipeline.test.ts</span>
function scanDslSecurity(dslContent: string): string[] {
  const findings: string[] = [];
  if (/&#92;b(?:10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|172&#92;.(?:1[6-9]|2&#92;d|3[01])&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/.test(dslContent)) {
    findings.push('LEAK_PRIVATE_IP: Private IPv4 address found in architecture source');
  }
  if (/&#92;b(?:sk_live_|ghp_|AKIA[0-9A-Z]{16}|Bearer&#92;s+[A-Za-z0-9._-]{16,})/.test(dslContent)) {
    findings.push('LEAK_SECRET_TOKEN: Secret API key or credential pattern found in architecture source');
  }
  if (/https?:&#92;/&#92;/(?:www&#92;.)?plantuml&#92;.com&#92;/plantuml/i.test(dslContent)) {
    findings.push('LEAK_REMOTE_RENDERER: Public plantuml.com server URL exposes private architecture externally');
  }
  return findings;
}

test('CI Gate 3: generated C4-PlantUML &amp; Mermaid exports are strictly in sync with workspace.dsl (zero drift)', () =&gt; {
  const ws = parseStructurizrDsl(fs.readFileSync(PROD_DSL, 'utf8'));
  const systemId = findPrimarySystemId(ws);
  assert.equal(sha256(fs.readFileSync(path.join(GEN_DIR, &#96;&#36;{systemId}-containers.puml&#96;), 'utf8')),
               sha256(exportContainerViewToC4PlantUml(ws, systemId)));
  assert.equal(sha256(fs.readFileSync(path.join(GEN_DIR, &#96;&#36;{systemId}-containers.mmd&#96;), 'utf8')),
               sha256(exportContainerViewToMermaid(ws, systemId)));
});</code></pre>

<pre><code class="language-bash">node --no-warnings --test --test-reporter=spec chay/swarch-2-2-so-do-ma/03-ci-diagram-pipeline.test.ts</code></pre>

<div class="out">✔ CI Gate 1: workspace.dsl passes syntax &amp; referential integrity, while bad-draft.dsl is rejected (2.214084ms)
✔ CI Gate 2: security scanner clears workspace.dsl and blocks IP, token, and public plantuml.com leaks in bad-draft.dsl (0.881041ms)
✔ CI Gate 3: generated C4-PlantUML &amp; Mermaid exports are strictly in sync with workspace.dsl (zero drift) (1.057875ms)
✔ CI Gate 4: no binary diagram blobs (.png/.jpg/.vsdx/.pdf) committed under docs/architecture/ (0.34275ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 101.341209</div>

<h4>Demo 4 — Java 21 Cross-View Verifier &amp; Level 1 C4-PlantUML Exporter (+ Spring Boot / Structurizr-Export)</h4>
<p>If your team runs Java 21 / Spring Boot, you can run the exact same cross-view integrity verification directly inside your JVM test suite. First, run our pure JDK 21 single-file verifier (<code>04-JavaDslExporterAndVerifier.java</code>): it parses the exact same <code>workspace.dsl</code>, proves that all 7 Dynamic View steps correspond to real static or implied container edges and all 12 Deployment <code>containerInstance</code> declarations reference valid Containers, and exports a deterministic Level 1 Context C4-PlantUML diagram with its SHA-256 checksum:</p>

<pre><code class="language-bash">java chay/swarch-2-2-so-do-ma/04-JavaDslExporterAndVerifier.java</code></pre>

<div class="out">=== JAVA 21 STRUCTURIZR DSL VERIFIER &amp; C4-PLANTUML EXPORTER ===
Parsed: 16 elements, 15 raw rels, 7 dynamic steps, 12 deployment instances
Cross-view verification: PASS (0 inconsistencies)
Context C4-PlantUML SHA-256 (12 chars): 1f7d4c72ef63

--- Exported Level 1 C4-PlantUML ---
@startuml labflow_Context
!include &lt;C4/C4_Context&gt;

LAYOUT_WITH_LEGEND()
title System Context Diagram for LabFlow AI (Exported by JDK 21)

Person(student, "FPTU Student", "Books lab rooms, borrows IoT kits, and uses AI Lab Assistant")
Person(labManager, "Lab Manager", "Approves high-value equipment loans and monitors room status")
System_Ext(campusSso, "Campus SSO", "Authenticates FPTU students and staff via OIDC")
System_Ext(llmGateway, "LLM Gateway", "Routes AI prompts with fallback and daily cost caps")
System_Ext(esp32Sensor, "ESP32 Lab Sensor", "Publishes temperature and power readings every 10s")
System(labflow, "LabFlow AI", "Manages lab bookings, equipment loans, IoT telemetry, and AI lab help")

Rel(student, labflow, "Books rooms and tracks loans", "HTTPS")
Rel(labManager, labflow, "Approves high-value loans and monitors room status", "HTTPS")
Rel(labflow, campusSso, "Verifies campus login tokens", "HTTPS / OIDC")
Rel(esp32Sensor, labflow, "Pushes sensor telemetry batches", "HTTPS / JSON")
Rel(labflow, llmGateway, "Requests lab safety checklist review", "HTTPS / JSON")
@enduml</div>

<p><strong>On the Spring Boot side — verifying &amp; exporting <code>workspace.dsl</code> inside JUnit 5 with <code>structurizr-dsl</code> and <code>structurizr-export</code>:</strong> In a Maven or Gradle Spring Boot repository, you do not even need Docker inside JUnit to parse and export Structurizr DSL — add the official <code>com.structurizr:structurizr-dsl</code> and <code>com.structurizr:structurizr-export</code> test dependencies and run a JUnit 5 test during <code>mvn test</code> <em>(this snippet is illustrative and not executed in this sandbox — it requires Maven/Gradle dependencies; the equivalent parsing, cross-view verification, and C4-PlantUML export ran live in Demo 4 above)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot JUnit 5 test (not executed here; requires structurizr-dsl &amp; structurizr-export)</span>
import com.structurizr.Workspace;
import com.structurizr.dsl.StructurizrDslParser;
import com.structurizr.export.plantuml.C4PlantUMLExporter;
import com.structurizr.export.mermaid.MermaidDiagramExporter;
import org.junit.jupiter.api.Test;
import java.io.File;
import static org.assertj.core.api.Assertions.assertThat;

class ArchitectureDiagramExportTest {
    @Test
    void workspaceDslParsesCleanlyAndExportsAllViews() throws Exception {
        StructurizrDslParser parser = new StructurizrDslParser();
        parser.parse(new File("docs/architecture/workspace.dsl"));
        Workspace workspace = parser.getWorkspace();

        var pumlDiagrams = new C4PlantUMLExporter().export(workspace);
        var mermaidDiagrams = new MermaidDiagramExporter().export(workspace);

        assertThat(pumlDiagrams).isNotEmpty();
        assertThat(mermaidDiagrams).isNotEmpty();
    }
}</code></pre>

<h3>6. Tooling trade-offs and ADR-0014 for LabFlow AI</h3>
<p>Every architecture tooling choice is a trade-off — never force Structurizr DSL onto every single sketch in a project:</p>
<ul>
  <li><strong>What you gain from Structurizr DSL + CI Export:</strong> One source of truth across Context, Containers, Components, Dynamic, and Deployment; clean 2-line Git PR diffs; automatic export to C4-PlantUML (for PDFs/thesis reports) and Mermaid (for native GitHub Markdown); automated CI gates catching broken references, leaked IPs/tokens, and stale exports.</li>
  <li><strong>What you pay:</strong> Auto-layout engines (Graphviz/Dagre/ELK) occasionally cross arrows awkwardly compared to hand-tweaked Draw.io boxes (though Structurizr lets you persist manual coordinates in <code>workspace.json</code> when presentation polish matters); teammates need 15–20 minutes to learn DSL syntax; CI requires Docker or JVM runners to render SVGs.</li>
  <li><strong>When NOT to use Structurizr DSL on LabFlow AI:</strong>
    <ul>
      <li><em>Early brainstorming / live 15-minute discovery calls:</em> Sketch freely on a whiteboard or Excalidraw first. Typing DSL syntax while four teammates are still debating whether LabFlow needs Redis slows creative thinking. Promote decisions to <code>workspace.dsl</code> <strong>after</strong> the sketch settles.</li>
      <li><em>Complex branching UML Sequence, Statecharts, or SQL ERDs:</em> Use native PlantUML or Mermaid directly (as you saw in <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-6-sequence-state-diagram">Solo 5-Role Project 5.6</a>) — Structurizr DSL is built for C4 structural/deployment/linear-dynamic views, not 10-branch state machines.</li>
      <li><em>One-off throwaway prototypes:</em> A weekend hackathon script with one Express file and one SQLite file needs a 10-line README Mermaid block, not a full Structurizr CI pipeline.</li>
    </ul>
  </li>
</ul>

<div class="callout ok">
<p><strong>ADR-0014: Adopt Structurizr DSL as the Single Source of Truth with CI-Generated C4-PlantUML &amp; Mermaid Exports for LabFlow AI</strong></p>
<ul>
  <li><strong>Status:</strong> Accepted (continues from <code>ADR-0013</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a>).</li>
  <li><strong>Context:</strong> LabFlow AI maintains 6 C4 views (Context, Containers, API Components, Booking Async Dynamic Flow, Production Deployment, LocalSandbox Deployment) reviewed by both engineering teammates on GitHub and non-technical thesis evaluators in PDF/slides. Hand-maintained Draw.io PNGs caused binary Git bloat and drift during renames, while pasting code into public PlantUML servers risks leaking internal topology.</li>
  <li><strong>Decision:</strong> Author all LabFlow C4 views in a single version-controlled <code>docs/architecture/workspace.dsl</code> (split via <code>!include</code> once it grows past ~200 lines). Generate <code>C4-PlantUML</code> and <code>Mermaid</code> deterministically from this single model; run 4 automated CI gates on every PR (referential integrity, secret/IP/remote-renderer scan, export SHA-256 freshness, and zero binary diagram blobs); render SVGs strictly locally or inside CI containers and publish via CI Artifacts / GitHub Pages (never bot auto-commits to <code>main</code>).</li>
  <li><strong>Rejected Alternatives:</strong> (1) Separate hand-maintained <code>.puml</code> files per view — reintroduces copy-paste rename drift; (2) Draw.io PNGs committed in Git — unreviewable binary diffs and bloated repo history; (3) Public <code>plantuml.com</code> rendering URLs — violates architecture privacy hygiene.</li>
  <li><strong>Consequences:</strong> <em>Gain:</em> Zero drift across 6 views and 2 export formats, 2-line PR reviews, exact architecture pinned to every deployed Git SHA. <em>Cost:</em> Developers must update <code>workspace.dsl</code> + re-export within the same PR as structural changes; auto-layout polish occasionally trails hand-nudged slides.</li>
  <li><strong>Revisit Trigger &amp; When NOT to use:</strong> Revisit if LabFlow expands into 5+ separate microservices repos (moving to top-down workspace inheritance where each service repo uses <code>workspace extends &lt;file|url&gt;</code> on a shared System Landscape workspace and enriches its own system with <code>!element &lt;id&gt;</code>). Do NOT use Structurizr DSL for UML Statecharts, SQL ERDs, or live brainstorming sketches.</li>
</ul>
</div>

<h3>7. How real engineering teams run Diagrams as Code at work</h3>
<ul>
  <li><strong>"Code + DSL in the same PR" as Definition of Done:</strong> Mature backend teams add one checkbox to their GitHub Pull Request template: <em>"Did this PR add/remove a container, queue, external API, or module boundary? If yes, update <code>docs/architecture/workspace.dsl</code> in this same PR."</em> That single habit eliminates the "I’ll update the wiki next Friday" lie.</li>
  <li><strong>Air-gapped / VPN-only rendering in outsourcing (FPT Software &amp; enterprise clients):</strong> On banking, insurance, or Japanese enterprise projects at FPT Software, outbound traffic to public diagram sites is blocked by policy (and strictly forbidden by NDA). Teams run <code>structurizr/structurizr</code> local mode or local PlantUML/Graphviz containers inside their laptop or internal GitLab/GitHub Enterprise CI runner — zero data ever leaves the corporate perimeter.</li>
  <li><strong>Whiteboard-first, DSL-second rhythm:</strong> Strong architects do <em>not</em> type Structurizr syntax live during a messy 30-minute stakeholder workshop. They sketch fast on Excalidraw or a glass whiteboard, snap a photo, get agreement, and spend 10 minutes right after the meeting encoding the agreed changes into <code>workspace.dsl</code> + an ADR (which you will master in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>).</li>
  <li><strong>Publishing living portals instead of static emails:</strong> On merge to <code>main</code>, CI publishes rendered SVGs and interactive views straight into GitHub Pages, Backstage TechDocs, or an arc42 site (covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Lesson 2.4</a>), so every engineer, QA, and PM bookmarks one URL that always reflects the latest production architecture.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] "Why bother writing diagrams in text (Structurizr DSL or PlantUML) when Draw.io is faster to click and drag?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Draw.io is great for a 10-minute brainstorm, but terrible for long-term maintenance. Storing diagrams as plain-text code in Git next to <code>src/</code> gives you line-by-line Pull Request diffs, ties the exact diagram to every release commit SHA, avoids bloating Git with binary PNGs, and lets CI automatically verify syntax and render updated SVGs."</li>
      <li><em>Follow-up ("why"):</em> "When would you STILL pick Excalidraw or a whiteboard over DSL?" — Answer: During early messy exploration or live stakeholder discussions before decisions stabilize; encode into DSL once the team aligns.</li>
      <li><em>Common mistake:</em> Saying "Diagrams as Code looks prettier than Draw.io" — actually hand-nudged Draw.io often looks visually prettier; the real advantage of Diagrams as Code is <strong>versioning, PR reviewability, and consistency</strong>.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 0–1 yr] "What is the architectural difference between Structurizr DSL and C4-PlantUML?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Structurizr DSL is <strong>model-based</strong>: you define every element and relationship once in a single model and generate multiple views (Context, Container, Component, Dynamic, Deployment) automatically — plus implied relationships lift lower-level edges upward. C4-PlantUML is <strong>diagram-based</strong>: each <code>.puml</code> file draws one view, so renaming a container requires editing multiple files unless you manage shared <code>!include</code> libraries or generate the <code>.puml</code> files from Structurizr DSL."</li>
      <li><em>Follow-up ("why"):</em> "Can we use both together?" — Answer: Yes — the Hybrid Golden Path authors the single source of truth in Structurizr DSL and runs the unified image <code>structurizr/structurizr export -workspace ... -format plantuml/c4plantuml -output ...</code> (and <code>-format mermaid</code>) in CI (the legacy <code>structurizr/cli</code> image is EOL).</li>
      <li><em>Common mistake:</em> Thinking Structurizr DSL and C4-PlantUML are mutually exclusive competitors, or thinking C4-PlantUML automatically keeps multiple files synchronized.</li>
    </ul>
  </li>
  <li><strong>[Mid / 1–2 yrs] "We added a GitHub Action that renders our PlantUML files to PNGs and auto-commits them back to <code>main</code>. Is that a good CI pattern?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Usually no. Bot auto-commits back to <code>main</code> cause non-fast-forward push rejections for developers, risk infinite CI loops if triggers are misconfigured, race with concurrent pushes, and bloat <code>.git</code> with binary PNG history. A cleaner CI pattern validates DSL + scans for leaked secrets/IPs, renders SVGs inside a local CI container, publishes them to GitHub Actions Artifacts or GitHub Pages on merge — and if text exports are committed, enforces a read-only freshness hash check instead of bot commits."</li>
      <li><em>Follow-up ("why"):</em> "What security risk exists when developers preview PlantUML in VS Code?" — Answer: While <code>jebbs.plantuml</code> defaults to <code>Local</code> rendering, developers often point <code>plantuml.server</code> at the public <code>plantuml.com</code> server to skip installing local Java/Graphviz — or paste diagram source into <code>plantuml.com</code> / <code>mermaid.live</code> — leaking compressed private architecture via public URLs; teams must render locally or run a loopback <code>127.0.0.1</code> server with both <code>"plantuml.render": "PlantUMLServer"</code> and <code>"plantuml.server": "http://127.0.0.1:18782"</code>.</li>
      <li><em>Common mistake:</em> Focusing only on "add <code>[skip ci]</code> to the bot commit message" while ignoring binary repo bloat, merge races, and developer friction.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ yrs] "How do you keep a large multi-team Structurizr workspace maintainable across 5+ services without constant Git merge conflicts or stale diagrams?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Combine three practices: (1) modularize a shared workspace using <code>!include</code> (separate files per bounded context / deployment environment), or use top-down cross-repo inheritance where a shared System Landscape workspace defines people, external systems, and top-level software systems, and each service repo’s workspace uses <code>workspace extends &lt;file|url&gt;</code> plus <code>!element &lt;serviceId&gt;</code> to add its own containers and components (note: the old <code>!extend</code> keyword is deprecated and does not merge separate service workspaces upward); (2) enforce CI fitness gates that check referential integrity, cross-view dynamic/deployment consistency, secret/IP hygiene, and Level 3 component drift against real source folders (as in Lesson 2.1 Demo 3 and Lesson 2.2 Demo 3); (3) embed 'update DSL in the same PR' into the PR template and publish a single docs portal so the team actually reads the output every week."</li>
      <li><em>Follow-up ("why"):</em> "What if one team refuses to use Structurizr because their repo uses Mermaid in READMEs?" — Answer: Let CI export Mermaid (<code>-format mermaid</code>) automatically from the central DSL or generate views during build so each audience consumes its favorite format without maintaining two manual copies.</li>
      <li><em>Common mistake:</em> Putting all 50 microservices and 300 components into one giant 2,000-line <code>workspace.dsl</code> owned by a single ivory-tower architect — which guarantees bottlenecks and staleness.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-2-2-so-do-ma/01-dsl-single-model-compiler.ts</code> and inspect the two generated files inside <code>chay/swarch-2-2-so-do-ma/labflow-arch/docs/architecture/generated/</code> (<code>labflow-containers.puml</code> and <code>labflow-containers.mmd</code>). Trace how <code>bookingComp -&gt; campusSso</code> at Level 3 was automatically lifted into <code>apiApp -&gt; campusSso</code> (Level 2) and <code>labflow -&gt; campusSso</code> (Level 1).</li>
  <li>Run <code>node chay/swarch-2-2-so-do-ma/02-dsl-rename-propagation-diff.ts</code> and verify how editing just 2 lines in <code>workspace.dsl</code> automatically updates C4-PlantUML, Mermaid, 4 Dynamic steps, and Production Deployment instances with zero manual copy-paste.</li>
  <li>Run <code>node --no-warnings --test --test-reporter=spec chay/swarch-2-2-so-do-ma/03-ci-diagram-pipeline.test.ts</code> (all 4 CI gates pass). Now intentionally simulate diagram drift: edit one label inside <code>labflow-arch/docs/architecture/generated/labflow-containers.puml</code> by hand, re-run Gate 3 to watch it turn <strong>RED</strong>, then re-run Demo 1 to regenerate cleanly and watch Gate 3 flip back to <strong>GREEN</strong>.</li>
  <li>Run <code>java chay/swarch-2-2-so-do-ma/04-JavaDslExporterAndVerifier.java</code> (JDK 21) and check the Level 1 C4-PlantUML export and SHA-256 hash. Finally, adapt <code>labflow-arch/docs/architecture/workspace.dsl</code> to model your own capstone project (at least 1 Person, 1 External System, 3 Containers, 2 Deployment Environments — Demos 1, 3, and 4 auto-detect your primary internal <code>softwareSystem</code> without hardcoding <code>labflow</code>), <strong>re-run Demo 1 first</strong> to regenerate the matching <code>generated/&lt;your-system&gt;-containers.puml</code> and <code>.mmd</code> exports, and then run Demo 3 to pass all 4 CI gates.</li>
</ol>
<p><strong>Done when:</strong> All four scripts run cleanly, you have seen Gate 3 in <code>03-ci-diagram-pipeline.test.ts</code> fail RED on a hand-edited export and return to <code>4 pass / 0 fail</code> after regeneration, and you have a draft <code>workspace.dsl</code> ready for your capstone repository.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Diagrams as Code</span><span class="v">Authoring architecture diagrams in plain-text source files stored in Git beside code so they can be diffed, reviewed, linted, and rendered in CI.</span></div>
  <div class="kv"><span class="k">Model-Based vs. Diagram-Based</span><span class="v">Model-based tools (Structurizr DSL) store one model that projects many consistent views; diagram-based tools (C4-PlantUML) describe each picture in a separate file.</span></div>
  <div class="kv"><span class="k">Structurizr DSL</span><span class="v">Simon Brown’s domain-specific text language for defining one C4 model and generating Context, Container, Component, Dynamic, and Deployment views.</span></div>
  <div class="kv"><span class="k">Implied Relationships</span><span class="v">Structurizr’s automatic propagation of lower-level edges (e.g., Component → DB) upward into Container and System Context views without duplicate typing.</span></div>
  <div class="kv"><span class="k">C4-PlantUML</span><span class="v">A PlantUML macro library providing C4 boxes, databases, queues, boundaries, and legends — usable standalone or as an export target from Structurizr DSL.</span></div>
  <div class="kv"><span class="k">Hybrid Golden Path</span><span class="v">Authoring once in Structurizr DSL and running CI to export C4-PlantUML SVGs and Mermaid C4 blocks automatically for docs and PRs.</span></div>
  <div class="kv"><span class="k">Export Freshness Gate</span><span class="v">A read-only CI test comparing regenerated output hashes (SHA-256) against committed exports so stale or hand-edited diagrams fail the build.</span></div>
  <div class="kv"><span class="k">Local / Air-Gapped Rendering</span><span class="v">Rendering PlantUML/Structurizr diagrams inside your local loopback container or private CI runner instead of leaking architecture URLs to public servers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>One model beats six disconnected drawings:</strong> Structurizr DSL keeps every element and relationship in one place (with implied relationships lifting Component edges up to Container and Context views), eliminating rename drift across views.</li>
  <li><strong>Pair Structurizr DSL with C4-PlantUML &amp; Mermaid:</strong> Use the Hybrid Golden Path — author once in Structurizr DSL, export C4-PlantUML SVGs for formal reports/PDFs and Mermaid for native GitHub PR previews; keep pure PlantUML for complex UML Sequence/Statecharts.</li>
  <li><strong>Store text beside code in Git, never binary blobs:</strong> Plain-text <code>.dsl</code>/<code>.puml</code> files give 2-line PR diffs, tie architecture strictly to the deployed Git commit SHA, and avoid permanently bloating <code>.git</code> with PNGs.</li>
  <li><strong>Guard both meaning and privacy in CI:</strong> Automate 4 gates — syntax/referential integrity, security scanning (blocking private IPs, tokens, and public <code>plantuml.com</code> URL leaks), export freshness, and zero binary blobs — and publish via CI Artifacts or Docs Portals instead of bot auto-commits to <code>main</code>.</li>
  <li><strong>Know when NOT to type DSL:</strong> Brainstorm quickly on Excalidraw or a whiteboard first, then encode stable decisions into <code>workspace.dsl</code> and record the rationale in an ADR (<code>ADR-0014</code>).</li>
  <li><strong>Next up:</strong> In <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3 (ADR in depth)</a>, you will master MADR templates, status lifecycles, and review discipline so every diagram box has a recorded "why" — then organize your full dossier with <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">arc42 &amp; ISO 42010 (2.4)</a>, run readable <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">RFC design reviews (2.5)</a>, and build <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Chapter 2 Lab (2.6)</a>. Track your progress on the <a href="/roadmap/software-architect">Software Architect</a> and <a href="/roadmap/backend">Backend Developer</a> roadmaps.</li>
</ul>

<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Structurizr Official Documentation (DSL, CLI &amp; Local)</span><span class="lc-sub">Complete language reference for Structurizr DSL (!include, !impliedRelationships, deployment environments, views) plus CLI validate and export commands.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model — Simon Brown</span><span class="lc-sub">Official C4 tooling overview comparing model-based tools (Structurizr) against diagram-based tools (C4-PlantUML, Mermaid, Draw.io).</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">See how exported C4-PlantUML SVGs and Mermaid diagrams plug directly into a version-controlled "Docs-as-Code" arc42 dossier (Lesson 2.4).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official hub for pairing Diagrams as Code with Markdown ADRs (like ADR-0014) in the same Git repository.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F Curriculum</span><span class="lc-sub">Standards-based guidance on reproducible architecture documentation, viewpoints, and automation in engineering teams.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for node:test, node:crypto (SHA-256), and built-in TypeScript execution used to build our zero-dependency CI Diagram Pipeline in Demo 3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Sơ đồ dạng code</span>
<h2>Viết kiến trúc một lần, tự xuất mọi góc nhìn: Structurizr DSL, C4-PlantUML, Git và CI</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>, bạn đã nắm bốn mức phóng to của mô hình C4, kỷ luật dán nhãn, các sơ đồ phụ (động và triển khai) và chốt <code>ADR-0013</code>. Nhưng dù sơ đồ C4 đẹp đến đâu, nó vẫn sẽ hỏng dần ngay khi nằm dưới dạng ảnh vẽ tay Draw.io hay PowerPoint mà không ai nhớ sửa. Bài này dạy bạn coi sơ đồ kiến trúc như mã nguồn thật — viết <strong>một mô hình sinh nhiều góc nhìn</strong> (<em>one model, many views</em>) bằng <strong>Structurizr DSL</strong>, tự xuất <strong>C4-PlantUML</strong> và <strong>Mermaid</strong> sạch sẽ, lưu ngay trong <strong>Git</strong> cạnh mã nguồn và tự động kiểm tra, quét bảo mật, dựng hình trong <strong>CI</strong> (<em>Continuous Integration</em> — tích hợp liên tục) — kèm bốn demo chạy thật bằng TypeScript/Node.js và Java 21.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-6-sequence-state-diagram">Dự án 5 vai 5.6 — Sequence &amp; State Diagram (PlantUML như code)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cai-cong-cu-uml">SWD392 — Cài PlantUML &amp; Draw.io</a>, <a href="/courses/git/learn?lessonSlug=git-11-2-actions">Git 11.2 — GitHub Actions CI từ số 0</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3 — Đọc một workflow thật</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4 — Artifact</a>: cách cài PlantUML, cú pháp Sequence/State cơ bản và YAML nền tảng của GitHub Actions. Ở đây không giảng lại phần cơ bản đó — ta đi sâu vào <strong>kiến trúc ưu tiên mô hình (model-first)</strong> bằng Structurizr DSL, quan hệ suy diễn (<em>implied relationships</em>), tách tệp DSL theo module, đánh đổi với C4-PlantUML, bẫy lộ bảo mật qua máy chủ vẽ công khai, đường ống CI chống lệch pha và <code>ADR-0014</code>.</p></div>

<h3>1. Từ "sơ đồ vẽ tay" sang "Sơ đồ dạng code": Một mô hình, nhiều góc nhìn</h3>
<p>Hãy hình dung đội xây dựng đang thiết kế một toà nhà phòng lab 5 tầng trong trường. Thời xưa, kiến trúc sư phải vẽ tay sáu tờ bản vẽ giấy rời nhau: tổng mặt bằng, mặt bằng tầng 1, tầng 2, sơ đồ điện, sơ đồ ống nước và lối thoát hiểm. Mỗi lần kỹ sư kết cấu dịch một cây cột chịu lực sang một mét, họa viên phải tẩy và vẽ lại cả sáu tờ — và kiểu gì cũng quên tờ số 4, khiến thợ khoan ống nước đâm thẳng vào cột bê tông. Xây dựng hiện đại dùng <strong>mô hình 3D BIM / CAD</strong> (<em>Building Information Modeling</em> — mô hình thông tin công trình): bạn khai báo cột, tường, ống nước <strong>đúng một lần trong một mô hình duy nhất</strong>, rồi mọi bản vẽ mặt bằng, mặt cắt, mặt đứng 2D đều được <em>chiếu tự động</em> từ mô hình đó.</p>

<p>Hoặc lấy ví dụ gần hơn ngay trong việc code Node.js/PostgreSQL hằng ngày của bạn: bạn không bao giờ lưu cùng một đơn đặt phòng LabFlow ở sáu tệp Excel rời nhau rồi cầu nguyện mọi người nhớ sửa cả sáu khi sinh viên huỷ lịch. Bạn giữ <strong>một nguồn sự thật duy nhất (single source of truth)</strong> trong PostgreSQL rồi chiếu ra nhiều màn hình khác nhau (lịch phòng, kho thiết bị, báo cáo kiểm toán) từ đúng cùng một dữ liệu.</p>

<p><strong>Sơ đồ dạng code (Diagrams as Code)</strong> đem đúng kỷ luật đó vào kiến trúc phần mềm — và chia làm ba tầng rõ rệt mà bạn phải phân biệt trước khi chọn công cụ:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Theo mô hình<br>(Structurizr DSL)</span><span class="lz-v"><strong>Một mô hình kiến trúc có cấu trúc → sinh nhiều góc nhìn đồng bộ.</strong> Bạn khai báo từng Con người (Person), Hệ thống (System), Container, Component, Quan hệ (Relationship) và Nút triển khai (Deployment Node) <em>đúng một lần</em>. Đổi một cái tên hay giao thức là Mức 1 Context, Mức 2 Container, Mức 3 Component, Dynamic và Deployment tự đổi theo — đồng thời xuất ra C4-PlantUML hoặc Mermaid trong CI.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Theo từng hình<br>(C4-PlantUML)</span><span class="lz-v"><strong>Mã văn bản cho từng sơ đồ riêng lẻ.</strong> Mỗi tệp <code>.puml</code> mô tả <em>một hình vẽ cụ thể</em> bằng bộ macro C4 (<code>Container()</code>, <code>Rel()</code>). Lưu Git tốt, tuỳ biến giao diện đẹp, dựng trực tiếp trong VS Code / GitLab — nhưng vì không có mô hình chung, nếu không tách tệp <code>!include</code> cẩn thận thì đổi tên một container vẫn phải sửa tay nhiều tệp.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Gắn thẳng Markdown<br>(Mermaid C4)</span><span class="lz-v"><strong>Khối mã nhúng thẳng trong README / Pull Request không cần bước build.</strong> GitHub và GitLab tự vẽ khối <code>mermaid</code> ngay trên trình duyệt. Rất hợp để xem nhanh trong PR hoặc nhúng bản tự xuất từ Structurizr DSL, nhưng cú pháp C4 của Mermaid vẫn kém chín muồi hơn và khó chỉnh bố cục bằng Structurizr hay PlantUML.</span></div>
</div>

<p>Đặt cả bốn cách tiếp cận lên cùng một bàn cân — kể cả công cụ kéo thả cổ điển (Draw.io, Lucidchart, Excalidraw) — để thấy rõ chỗ mạnh của từng loại:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí</th>
    <th>Kéo thả (Draw.io / Slide)</th>
    <th>Structurizr DSL (Ưu tiên mô hình)</th>
    <th>C4-PlantUML (Ưu tiên từng hình)</th>
    <th>Mermaid C4 (Gắn Markdown)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Nguồn sự thật</strong></td>
    <td>Nhiều hình rời nhau (chép dán tay)</td>
    <td><strong>Một mô hình duy nhất</strong> chiếu ra vô số góc nhìn</td>
    <td>Mỗi tệp <code>.puml</code> là một hình (dùng chung qua <code>!include</code>)</td>
    <td>Mỗi khối Markdown là một hình</td>
  </tr>
  <tr>
    <td><strong>So sánh thay đổi (Git PR diff)</strong></td>
    <td>Ảnh PNG mù chữ hoặc XML tọa độ rối mắt</td>
    <td>Diff văn bản sạch, gọn 2 dòng có ngữ nghĩa</td>
    <td>Diff văn bản sạch theo từng tệp</td>
    <td>Diff văn bản sạch ngay trong Markdown</td>
  </tr>
  <tr>
    <td><strong>Lan truyền khi đổi tên</strong></td>
    <td>Sửa tay từng slide/tab</td>
    <td><strong>Tự động</strong> trên cả 6 góc nhìn + bản xuất</td>
    <td>Sửa tay nhiều tệp (trừ khi tách macro chung)</td>
    <td>Sửa tay từng tệp Markdown</td>
  </tr>
  <tr>
    <td><strong>Sơ đồ ngoài C4 (UML Sequence / ERD)</strong></td>
    <td>Kéo thả gì cũng vẽ được</td>
    <td>Chuyên C4 (không dùng cho UML Statechart/ERD)</td>
    <td><strong>Rất mạnh</strong> — đủ UML Sequence, State, Class</td>
    <td><strong>Mạnh</strong> — Sequence, Flowchart, ERD</td>
  </tr>
  <tr>
    <td><strong>Hiển thị ngay trên GitHub</strong></td>
    <td>Chỉ khi commit ảnh PNG nhị phân</td>
    <td>Cần Structurizr local/CLI hoặc bước xuất CI</td>
    <td>Cần plugin PlantUML hoặc xuất SVG ở CI</td>
    <td><strong>Tự vẽ sẵn</strong> trong Markdown/PR GitHub</td>
  </tr>
  <tr>
    <td><strong>Vai trò tốt nhất thực tế</strong></td>
    <td>Phác thảo nhanh trên bảng trắng (Excalidraw)</td>
    <td><strong>Nguồn sự thật C4 chính thức của dự án</strong></td>
    <td>UML chi tiết + bản xuất C4 đẹp cho báo cáo/PDF</td>
    <td>Xem nhanh trong PR &amp; bản xuất nhúng README</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi các tệp C4-PlantUML như những bức vẽ chép-dán rời nhau ("Mục sơ đồ phiên bản chữ").</strong> Chuyển từ Draw.io sang tệp chữ KHÔNG tự động mang lại sự đồng bộ. Nếu bạn viết <code>labflow-context.puml</code>, <code>labflow-containers.puml</code>, <code>labflow-dynamic.puml</code> và <code>labflow-deployment.puml</code> bằng cách gõ lặp lại <code>Container(aiWorker, "AI Background Worker", ...)</code> ở cả bốn tệp, thì lúc đổi tên worker hay thay Redis bằng RabbitMQ bạn vẫn phải sửa tay bốn chỗ. Khi sát deadline sprint, một thành viên sửa một tệp rồi quên ba tệp còn lại — thế là kho "Sơ đồ dạng code" của bạn vẫn nói dối y hệt file PowerPoint cũ! Hãy dùng <strong>Structurizr DSL</strong> làm mô hình nguồn duy nhất (hoặc tách thư viện phần tử chung bằng <code>!include</code> nếu cả công ty chuẩn hoá thuần PlantUML).</p></div>

<h3>2. Làm chủ Structurizr DSL cho LabFlow AI: một tệp nguồn, sáu góc nhìn đồng bộ</h3>
<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Bài 0.3</a>, bạn mới dựng khung <code>workspace.dsl</code> tối giản 2 module để cài phòng lab. Bây giờ ta mở khoá những năng lực kỹ thuật thật sự của <strong>Structurizr DSL</strong> (<em>Domain-Specific Language</em> — ngôn ngữ chuyên miền do Simon Brown tạo ra tại <a href="https://docs.structurizr.com/" target="_blank" rel="noopener">docs.structurizr.com</a>) giúp nó chạy mượt từ đồ án 4 sinh viên SWP391/SEP490 tới đội backend 50 người.</p>

<p>Mọi workspace Structurizr chia làm đúng hai nửa — <code>model { ... }</code> (<em>hệ thống có những gì và nối với nhau ra sao</em>) và <code>views { ... }</code> (<em>đặt những ống kính máy quay nào nhìn vào mô hình đó</em>) — đi kèm ba tính năng đắt giá bạn nên dùng ngay từ Ngày 1:</p>
<ol>
  <li><strong>Quan hệ suy diễn (<em>Implied relationships</em> — <code>!impliedRelationships true</code>, bật sẵn mặc định):</strong> Hãy nhìn kỹ cách quan hệ trong LabFlow AI vận hành. Khi bạn khai báo ở Mức 3 rằng <code>bookingComp -&gt; primaryDb "Reads and writes room bookings" "TCP / SQL (Prisma)"</code> và <code>webApp -&gt; bookingComp "Submits booking requests" "HTTPS / JSON"</code>, bạn <em>không</em> cần gõ lặp lại mũi tên đó ở Mức 2 hay Mức 1! Structurizr tự động "nhấc" mũi tên cấp Component lên thành <code>apiApp -&gt; primaryDb</code> và <code>webApp -&gt; apiApp</code> trên sơ đồ Container, rồi nhấc tiếp lên thành <code>student -&gt; labflow</code> và <code>labflow -&gt; campusSso</code> trên sơ đồ System Context. Một sự thật duy nhất, không gõ thừa. <em>(Lưu ý quan trọng: mặc định <code>!impliedRelationships true</code> dùng chiến lược <code>CreateImpliedRelationshipsUnlessAnyRelationshipExistsStrategy</code> — KHÔNG phải <code>...UnlessSameRelationshipExistsStrategy</code>. Vì vậy khi nhiều component trong <code>apiApp</code> (<code>bookingComp</code>, <code>equipmentComp</code>, <code>iotIntakeComp</code>) cùng gọi <code>primaryDb</code>, chỉ <strong>quan hệ suy diễn đầu tiên</strong> — <code>"Reads and writes room bookings"</code> — được nhấc lên, đúng như kết quả View 2 của Demo 1 bên dưới. Nhãn <code>apiApp -&gt; primaryDb</code> cấp container sẽ bị hẹp nghĩa trừ khi bạn khai báo trước một quan hệ tóm tắt cấp container tường minh, hoặc đổi sang chiến lược <code>CreateImpliedRelationshipsUnlessSameRelationshipExistsStrategy</code>.)</em></li>
  <li><strong>Nhiều môi trường triển khai (<code>deploymentEnvironment</code>) dùng chung đúng các container logic:</strong> Thay vì vẽ lại sáu hộp container LabFlow hai lần, bạn khai báo <code>deploymentEnvironment "Production"</code> (Cloudflare Edge + VPS 6 GB RAM chỉ kéo ảnh Docker dựng sẵn) và <code>deploymentEnvironment "LocalSandbox"</code> (máy cá nhân trói chặt <code>127.0.0.1</code> + kho lưu trữ hộp cát không dùng khoá thật) bằng từ khoá <code>containerInstance apiApp</code>. Cả hai môi trường đều trỏ về đúng định nghĩa <code>apiApp</code> duy nhất.</li>
  <li><strong>Tách tệp theo module bằng <code>!include</code> để làm nhóm Git không xung đột (merge conflict):</strong> Với đội 4–6 lập trình viên, nhét cả 600 dòng DSL vào một tệp <code>workspace.dsl</code> khổng lồ rất dễ gây xung đột Git khi người này thêm cảm biến IoT còn người kia chỉnh nút triển khai. Hãy tách workspace thành các tệp nhỏ ghép lại bằng <code>!include</code>:</li>
</ol>

<pre><code class="language-text"><span class="tok-comment">// Bố cục tách nhiều tệp trong Git: docs/architecture/workspace.dsl (minh hoạ cách tổ chức)</span>
workspace "LabFlow AI" "Single-model C4 architecture for LabFlow AI" {
    !impliedRelationships true

    model {
        !include model/people-and-externals.dsl
        !include model/labflow-system.dsl
        !include model/relationships.dsl
        !include deployment/production.dsl
        !include deployment/local-sandbox.dsl
    }

    views {
        !include views/c4-views.dsl
        !include views/styles.dsl
    }
}</code></pre>

<p>Dưới đây là cách MỘT khối <code>model</code> duy nhất trong <code>chay/swarch-2-2-so-do-ma/labflow-arch/docs/architecture/workspace.dsl</code> tự chiếu ra sáu góc nhìn khác nhau — đồng thời nuôi cả bản xuất C4-PlantUML lẫn Mermaid trong CI:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">M</span><div class="lz-nbody"><div class="lz-ntitle">Một mô hình duy nhất (<code>model { ... }</code> — 16 phần tử, 15 quan hệ)</div><div class="lz-nsub">2 Người dùng (<code>student</code>, <code>labManager</code>), 3 Hệ thống ngoài (<code>campusSso</code>, <code>llmGateway</code>, <code>esp32Sensor</code>), 1 Hệ thống (<code>labflow</code>) gồm 6 Container và 4 Component bên trong <code>LabFlow API</code>, cùng 2 Môi trường triển khai.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V1</span><div class="lz-nbody"><div class="lz-ntitle"><code>systemContext labflow "LabFlowContext"</code> (Mức 1)</div><div class="lz-nsub">Tự nhấc 5 mũi tên cấp hệ thống nhờ quan hệ suy diễn. Dùng ngay cho PM, khách hàng và slide mở đầu bảo vệ đồ án.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V2</span><div class="lz-nbody"><div class="lz-ntitle"><code>container labflow "LabFlowContainers"</code> (Mức 2)</div><div class="lz-nsub">Chiếu đủ 6 Container + 11 mũi tên cấp container. Đồng thời tự xuất sang <code>.puml</code> và <code>.mmd</code> cho README GitHub và xem nhanh trên PR.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V3</span><div class="lz-nbody"><div class="lz-ntitle"><code>component apiApp "LabFlowApiComponents"</code> (Mức 3)</div><div class="lz-nsub">Chỉ phóng to riêng 4 module dọc bên trong <code>LabFlow API</code> (<code>bookingComp</code>, <code>equipmentComp</code>, <code>iotIntakeComp</code>, <code>aiGatewayComp</code>) cùng 10 mũi tên của chúng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V4</span><div class="lz-nbody"><div class="lz-ntitle"><code>dynamic labflow "BookingAsyncAiFlow"</code> (Luồng chạy thực)</div><div class="lz-nsub">Phủ 7 bước đánh số lên đúng các container có sẵn — được Demo 4 kiểm chéo tự động để không bước động nào được bịa ra mũi tên không có thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">V5–6</span><div class="lz-nbody"><div class="lz-ntitle"><code>deployment labflow "Production"</code> &amp; <code>"LocalSandbox"</code></div><div class="lz-nsub">Ánh xạ đúng 6 thực thể container đó lên hai hạ tầng đối lập: VPS 6 GB + Cloudflare Edge so với Laptop <code>127.0.0.1</code> + Kho lưu trữ hộp cát.</div></div></div>
</div>

<p>Dưới đây là đoạn lõi của tệp <code>workspace.dsl</code> chạy thật cho LabFlow AI (bản đủ 131 dòng nằm tại <code>chay/swarch-2-2-so-do-ma/labflow-arch/docs/architecture/workspace.dsl</code> và được biên dịch trực tiếp ở Demo 1–4 bên dưới; trên máy cá nhân có Docker, bạn chỉ cần chạy <code>docker run --rm -p 18780:8080 -v ./docs/architecture:/usr/local/structurizr structurizr/structurizr local</code> để bấm phóng to/thu nhỏ cả 6 góc nhìn ngay trên trình duyệt):</p>

<pre><code class="language-text"><span class="tok-comment">// Trích từ chay/swarch-2-2-so-do-ma/labflow-arch/docs/architecture/workspace.dsl</span>
workspace "LabFlow AI" "Single-model C4 architecture for LabFlow AI (Node.js/TypeScript &amp; Spring Boot)" {
    !impliedRelationships true

    model {
        student = person "FPTU Student" "Books lab rooms, borrows IoT kits, and uses AI Lab Assistant"
        campusSso = softwareSystem "Campus SSO" "Authenticates FPTU students and staff via OIDC" "External"
        llmGateway = softwareSystem "LLM Gateway" "Routes AI prompts with fallback and daily cost caps" "External"

        labflow = softwareSystem "LabFlow AI" "Manages lab bookings, equipment loans, IoT telemetry, and AI lab help" {
            webApp = container "Web Application" "Renders booking calendar, equipment catalog, and AI chat UI" "Next.js + TypeScript" "WebBrowser"
            apiApp = container "LabFlow API" "Enforces booking rules, equipment stock, auth, and IoT intake" "Node.js + Express + TypeScript" {
                bookingComp = component "Booking Component" "Validates time slots and prevents double-booking" "Express Router + Domain Service"
                equipmentComp = component "Equipment Component" "Reserves and releases IoT kits atomically" "Domain Service + Public Port"
                aiGatewayComp = component "AI Gateway Component" "Enforces daily prompt/budget caps and enqueues AI jobs" "Cost Guard + Model Router"
            }
            aiWorker = container "AI Background Worker" "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts" "Node.js Worker Process"
            primaryDb = container "Primary Database" "Stores bookings, equipment inventory, audit logs, and outbox rows" "PostgreSQL 16" "Database"
            redisQueue = container "Cache &amp; Job Queue" "Caches room availability and queues async AI safety jobs" "Redis 7" "Queue"
        }

        student -&gt; webApp "Books rooms and tracks loans" "HTTPS"
        webApp -&gt; bookingComp "Submits booking requests" "HTTPS / JSON"
        bookingComp -&gt; equipmentComp "Reserves requested kits via public port" "In-process call"
        bookingComp -&gt; primaryDb "Reads and writes room bookings" "TCP / SQL (Prisma)"
        aiGatewayComp -&gt; redisQueue "Caches room slots and enqueues AI jobs" "RESP / TCP"
        aiWorker -&gt; redisQueue "Consumes queued AI safety jobs" "RESP / TCP"
        aiWorker -&gt; llmGateway "Requests lab safety checklist review" "HTTPS / JSON"

        deploymentEnvironment "Production" {
            deploymentNode "Production VPS (6 GB RAM)" "Ubuntu + Nginx + Docker Compose (prebuilt images only)" "Docker Engine" {
                containerInstance apiApp
                containerInstance aiWorker
                containerInstance primaryDb
                containerInstance redisQueue
            }
        }
    }

    views {
        systemContext labflow "LabFlowContext" {
            include *
            autoLayout
        }

        container labflow "LabFlowContainers" {
            include *
            autoLayout
        }

        component apiApp "LabFlowApiComponents" {
            include *
            autoLayout
        }

        deployment labflow "Production" "LabFlowProdDeployment" {
            include *
            autoLayout
        }
    }
}</code></pre>

<p><strong>Nếu… thì sao?</strong> Giả sử lúc 10 giờ tối ngay trước sáng bảo vệ đồ án tốt nghiệp SEP490, giảng viên hướng dẫn góp ý: <em>"Đổi tên ‘AI Background Worker’ thành ‘AI Safety Worker’ và ghi rõ ‘Redis 7 Streams’ để hội đồng thấy các em dùng consumer group chứ không phải hàng đợi danh sách đơn giản."</em> Nếu cả nhóm vẽ 6 hình rời nhau trên Draw.io hay PowerPoint, bạn sẽ mất 45 phút căng thẳng lật từng slide, chỉnh lại mũi tên bị lệch, rồi vẫn quên sửa tên cũ trên slide Deployment — và giám khảo tinh mắt hỏi xoáy ngay vào đó. Với Structurizr DSL, bạn chỉ sửa <strong>đúng 2 dòng trong <code>workspace.dsl</code></strong>, chạy một lệnh xuất, thế là cả sơ đồ Container, Dynamic, Deployment Production, Deployment LocalSandbox, C4-PlantUML lẫn Mermaid cùng đổi khớp trong chưa đầy một giây (xem Demo 2 chứng minh ngay phía dưới!).</p>

<h3>3. Làm chủ C4-PlantUML và mô hình lai (Hybrid Golden Path): viết một lần, xuất mọi định dạng</h3>
<p><strong>C4-PlantUML</strong> là thư viện macro mã nguồn mở cho PlantUML, mang trọn ngôn ngữ hình ảnh C4 của Simon Brown (hộp container xanh dương, hệ thống ngoài màu xám, hình trụ cho CSDL, ống cho hàng đợi và chú giải tự động qua <code>LAYOUT_WITH_LEGEND()</code>) vào hệ sinh thái PlantUML. Vì PlantUML vốn có sẵn plugin cho VS Code, IntelliJ, Confluence, GitLab và báo cáo AsciiDoc/LaTeX, rất nhiều đội kỹ thuật — đặc biệt là đội Java/Spring Boot và báo cáo đồ án trường — rất chuộng ảnh SVG/PNG sắc nét của C4-PlantUML.</p>

<p>Có <strong>hai cách làm có kỷ luật</strong> với C4-PlantUML mà không rơi ngược vào bẫy mục sơ đồ:</p>
<ol>
  <li><strong>Mô hình lai chuẩn mực (<em>Hybrid Golden Path</em> — khuyên dùng cho hệ thống nhiều góc nhìn như LabFlow AI):</strong> Toàn đội chỉ viết và review kiến trúc tại MỘT nơi là <strong>Structurizr DSL</strong>, sau đó để CI chạy ảnh hợp nhất <code>structurizr/structurizr</code>: <code>docker run --rm -v ./docs/architecture:/usr/local/structurizr structurizr/structurizr export -workspace /usr/local/structurizr/workspace.dsl -format plantuml/c4plantuml -output /usr/local/structurizr/generated</code> (và <code>-format mermaid</code>). <em>(Lưu ý: giống như ảnh <code>structurizr/lite</code> đã nhắc ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Bài 0.3</a>, ảnh <code>structurizr/cli</code> độc lập cũ đã ngừng hỗ trợ / End of Life và được gộp chung vào ảnh hợp nhất <code>structurizr/structurizr</code>.)</em> Lập trình viên được tính đồng bộ một mô hình; trang tài liệu, báo cáo PDF và README GitHub vẫn có SVG sắc nét và hình Mermaid hiển thị sẵn — không gõ hai lần!</li>
  <li><strong>Thuần C4-PlantUML kèm thư viện <code>!include</code> dùng chung (khi công ty bạn đã chuẩn hoá 100% PlantUML cho cả UML lẫn C4):</strong> Tuyệt đối không gõ lặp lại <code>Container(...)</code> ở từng tệp <code>.puml</code>. Hãy gom các phần tử dùng chung vào tệp <code>labflow-elements.puml</code> rồi kéo vào các góc nhìn <em>(đoạn này chỉ minh hoạ cú pháp PlantUML, không chạy trong bài — cần cài PlantUML/Graphviz trên máy; hành vi tự xuất C4-PlantUML hoàn chỉnh từ DSL đã chạy thật ở Demo 1 và Demo 4)</em>:</li>
</ol>

<pre><code class="language-text"><span class="tok-comment">' Tệp 1: docs/architecture/puml/labflow-elements.puml (định nghĩa phần tử dùng chung)</span>
!procedure $LABFLOW_ACTORS()
  Person(student, "FPTU Student", "Books lab rooms and borrows IoT kits")
  Person(labManager, "Lab Manager", "Approves high-value loans and monitors rooms")
  System_Ext(campusSso, "Campus SSO", "Authenticates FPTU students and staff via OIDC")
  System_Ext(llmGateway, "LLM Gateway", "Routes AI prompts with fallback and cost caps")
!endprocedure

<span class="tok-comment">' Tệp 2: docs/architecture/puml/labflow-containers.puml (tái sử dụng tác nhân dùng chung)</span>
@startuml LabFlow_Containers
!include &lt;C4/C4_Container&gt;
!include ./labflow-elements.puml

LAYOUT_WITH_LEGEND()
title Container Diagram for LabFlow AI

$LABFLOW_ACTORS()
System_Boundary(labflow, "LabFlow AI") {
  Container(webApp, "Web Application", "Next.js + TypeScript", "Booking calendar, kit catalog, AI chat UI")
  Container(apiApp, "LabFlow API", "Node.js + Express + TS", "Booking rules, kit locks, IoT intake")
  Container(aiWorker, "AI Background Worker", "Node.js Worker", "Async AI lab-safety review")
  ContainerDb(primaryDb, "Primary Database", "PostgreSQL 16", "Bookings, inventory, outbox")
  ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7", "Slot cache &amp; async AI queue")
}
Rel(student, webApp, "Books rooms and tracks loans", "HTTPS")
Rel(webApp, apiApp, "Calls REST API", "HTTPS / JSON")
Rel(apiApp, primaryDb, "Reads and writes bookings", "TCP / SQL (Prisma)")
Rel(apiApp, redisQueue, "Enqueues AI safety jobs", "RESP / TCP")
Rel(aiWorker, llmGateway, "Streams safety review", "HTTPS / JSON")
@enduml</code></pre>

<div class="callout warn"><p><strong>Chú ý đảo thứ tự tham số (Structurizr DSL so với C4-PlantUML &amp; Mermaid):</strong> Ở Mục 2 của Structurizr DSL, <strong>mô tả đứng trước công nghệ</strong>: <code>container "Tên" "Mô tả" "Công nghệ"</code>. Sang C4-PlantUML (như đoạn trên) và Mermaid C4 (Demo 1), tham số thứ 3 và thứ 4 bị <strong>đảo ngược — công nghệ đứng trước mô tả</strong>: <code>Container(alias, "Tên", "Công nghệ", "Mô tả")</code>. Viết nhầm thứ tự sẽ đẩy nguyên câu mô tả dài vào ô <code>[Công nghệ]</code> trên hộp sơ đồ!</p></div>

<p><strong>Góc kẻ xấu &amp; bảo mật — Dùng máy chủ PlantUML công khai giống như gửi bản vẽ mật đi photo ở tiệm bên ngoài:</strong> Tiện ích mở rộng PlantUML phổ biến trên VS Code (<code>jebbs.plantuml</code>) thật ra mặc định dựng cục bộ (<code>"plantuml.render": "Local"</code>, <code>"plantuml.server": ""</code>), nên rò rỉ thường xảy ra khi lập trình viên tự đổi <code>plantuml.server</code> trỏ ra máy chủ công khai (<code>https://www.plantuml.com/plantuml</code>) để né cài Java + Graphviz trên máy, hoặc dán thẳng mã sơ đồ lên trang web <code>plantuml.com</code> / <code>mermaid.live</code>. Điều thật sự xảy ra ở tầng dưới là: trình soạn thảo hoặc trình duyệt nén toàn bộ văn bản sơ đồ kiến trúc của bạn thành một chuỗi mã hoá rồi gửi thẳng qua địa chỉ HTTPS <code>GET</code> URL ra máy chủ bên thứ ba trên Internet! Chuỗi URL đó có thể nằm lại trong nhật ký máy chủ ngoài, nhật ký proxy công ty, lịch sử trình duyệt hoặc ảnh nhúng trong trang quản lý ticket. Nếu bạn đang thực tập OJT hay đi làm tại FPT Software cho khách hàng ngân hàng hoặc y tế Nhật Bản, việc đẩy sơ đồ nội bộ ra máy chủ công khai là lỗi <strong>vi phạm NDA / bảo mật thông tin nghiêm trọng</strong>.</p>

<ul>
  <li><strong>Cách phòng 1 — Dựng hình nội bộ (Local / Air-gapped):</strong> Giữ <code>"plantuml.render": "Local"</code> kèm Java + Graphviz cài trên máy, HOẶC chạy container chính thức <code>plantuml/plantuml-server</code> trói chặt vào loopback (<code>docker run --rm -p 127.0.0.1:18782:8080 plantuml/plantuml-server:jetty</code> — tuyệt đối không mở <code>0.0.0.0</code>) rồi cấu hình đủ <strong>cả cặp tuỳ chọn</strong> trong VS Code: <code>"plantuml.render": "PlantUMLServer"</code> và <code>"plantuml.server": "http://127.0.0.1:18782"</code> (nếu thiếu <code>"plantuml.render": "PlantUMLServer"</code>, VS Code sẽ bỏ qua máy chủ cục bộ đó).</li>
  <li><strong>Cách phòng 2 — Quét bí mật và URL công khai tự động trong CI:</strong> Không bao giờ commit địa chỉ IP nội bộ (<code>10.x.x.x</code>, <code>192.168.x.x</code>), khoá API/token (<code>sk_live_</code>, <code>ghp_</code>, <code>Bearer ...</code>) hay liên kết máy chủ <code>plantuml.com</code> công khai vào <code>docs/architecture/</code>. Cổng 2 của Demo 3 bên dưới chặn cả ba lỗi này tự động trên mọi Pull Request.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dán kiến trúc nội bộ của công ty vào <code>plantuml.com</code> hoặc link Mermaid Live công khai để xem nhanh.</strong> Một đường link tưởng vô hại như <code>https://www.plantuml.com/plantuml/svg/SoWk...</code> thật ra chứa trọn toàn bộ nội dung sơ đồ đã nén nằm ngay trong phần đường dẫn URL — bất kỳ ai chặn hoặc đọc được nhật ký URL đó đều giải mã ngược ra đủ tên dịch vụ, loại CSDL và điểm tích hợp của công ty bạn trong một giây. Luôn dựng hình ngay trên máy cá nhân, container <code>127.0.0.1</code> hoặc máy chạy CI nội bộ.</p></div>

<h3>4. Lưu trong Git cạnh mã nguồn và tự sinh sơ đồ trong CI</h3>
<p>Vì sao kiến trúc sư có kinh nghiệm luôn đòi đặt <code>docs/architecture/workspace.dsl</code> trong <strong>cùng kho Git</strong> với thư mục <code>src/</code> thay vì để trên wiki rời hay Google Drive? Ba lý do kỹ thuật rất cụ thể:</p>
<ul>
  <li><strong>Review từng dòng ngay trong Pull Request:</strong> Khi một lập trình viên thêm worker Redis hoặc webhook mới trong một PR, người review thấy mã nguồn trong <code>src/</code> và 4 dòng diff của <code>workspace.dsl</code> trên <em>cùng một màn hình GitHub</em>. Tệp <code>.png</code> hay Draw.io nhị phân chỉ hiện dòng "Binary file changed" — người review thường bấm Approve cho qua mà chẳng đọc.</li>
  <li><strong>Du hành thời gian theo mã commit (SHA):</strong> Mọi nhánh Git, thẻ phát hành (<code>v1.4.0</code>) và mã commit đang chạy trên production tự động mang theo <em>đúng bản kiến trúc</em> tại thời điểm đó — không bao giờ còn cảnh hỏi nhau <em>"Ơ hình trên Confluence là của bản v1.4 đang chạy hay bản v2.0 đang code dở?"</em></li>
  <li><strong>Không làm phình kho Git:</strong> Diff văn bản DSL chỉ tốn vài trăm byte mỗi commit. Ngược lại, commit ảnh PNG độ phân giải cao nặng 2 MB sau mỗi sprint sẽ làm thư mục <code>.git/objects</code> phình vĩnh viễn cho mọi đồng nghiệp kéo repo về sau này.</li>
</ul>

<p>Khi nguồn sơ đồ đã nằm trong Git, bạn lắp một <strong>đường ống CI 5 chặng</strong> gọn, nhanh và tất định (<em>deterministic</em> — cùng đầu vào luôn ra đúng một đầu ra) để tự động kiểm tra và xuất hình trên mỗi PR và mỗi lần gộp code:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Kích hoạt lọc theo đường dẫn</span><span class="lz-d">GitHub Actions chỉ chạy khi <code>docs/architecture/**</code> hoặc <code>src/modules/**</code> thay đổi — không làm chậm các PR sửa CSS giao diện không liên quan.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Kiểm cú pháp &amp; toàn vẹn tham chiếu</span><span class="lz-d">Kiểm cú pháp DSL (<code>structurizr/structurizr validate -workspace ...</code> hoặc trình phân tích), chặn định danh chưa khai báo, container mồ côi và bước Dynamic không khớp quan hệ tĩnh.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Quét bảo mật &amp; vệ sinh kho mã</span><span class="lz-d">Chặn IP nội bộ ghi cứng, lộ token bí mật, URL <code>plantuml.com</code> công khai và tệp nhị phân <code>.png</code>/<code>.pdf</code>/<code>.vsdx</code> lọt vào <code>docs/architecture/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Tự xuất &amp; dựng SVG nội bộ</span><span class="lz-d">Chạy <code>structurizr/structurizr export -workspace ... -format plantuml/c4plantuml -output ...</code> (và <code>-format mermaid</code>), rồi dựng ảnh SVG bằng container cục bộ ngay trong runner CI (không gọi ra web ngoài).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Chốt tươi mới &amp; phát hành</span><span class="lz-d">Trên PR: so hàm băm SHA-256 kiểm độ tươi (hoặc tải SVG lên GitHub Actions Artifact). Khi gộp vào <code>main</code>: xuất bản trang tĩnh lên GitHub Pages / cổng tài liệu — <strong>tuyệt đối không cho bot tự commit ảnh nhị phân ngược về <code>main</code></strong>.</span></div>
</div>

<div class="note-ct"><strong>Bài học vận hành thật từ cuongthai.com áp thẳng vào CI sơ đồ:</strong>
Ba sự cố có thật khi vận hành <strong>cuongthai.com</strong> chỉ ra chính xác cách thiết kế đường ống CI kiến trúc cho đúng:
<ul>
  <li><strong>Gắn chặt kiến trúc với đúng mã commit (SHA) đang chạy (23/09/2026):</strong> Ngày 23/09/2026, script deploy đẩy <code>HEAD</code> tại lúc đẩy thay vì chốt đúng mã SHA đã deploy, làm lọt 26 commit chưa deploy lên GitHub; cách sửa là chốt chặt SHA từ đầu tới cuối. Đặt <code>workspace.dsl</code> ngay trong cùng repo giúp bạn chỉ cần <code>git checkout &lt;deployed-sha&gt;</code> là thấy đúng sơ đồ đang chạy thật trên VPS lúc xảy ra sự cố.</li>
  <li><strong>Không để nhiều luồng CI đua nhau ghi ngược lên <code>main</code> (03/07/2026 &amp; 19–20/08/2026):</strong> Ngày 03/07/2026, hai quy trình tự chạy khi push lên <code>main</code> đua nhau gây lỗi 500; ngày 19–20/08/2026 khi phát hành app desktop, nhiều phiên song song làm tăng số phiên bản 11 lần trong 4,5 giờ và cho thấy <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không chặn lượt trùng. Vì thế CI sơ đồ <strong>KHÔNG BAO GIỜ nên cho bot tự <code>git push</code> ảnh PNG/SVG ngược lên <code>main</code></strong> — bot tự commit dễ gây đua nhánh, xung đột push và vòng lặp CI vô hạn. Hãy xuất lên Artifact hoặc trang tài liệu tĩnh chỉ đọc!</li>
  <li><strong>"Build cú pháp xanh" chưa chắc đã đúng (18/08/2026):</strong> Giống như lần dựng nhầm Dockerfile Alpine/<code>musl</code> cho engine Prisma <code>glibc</code> ngày 18/08/2026 — build xanh, đẩy xanh, tráo xanh nhưng API chết <code>502</code> khoảng bảy phút — một tệp <code>workspace.dsl</code> đúng cú pháp vẫn có thể lọt IP nội bộ, chứa container mồ côi hoặc lệch với tệp xuất <code>.puml</code>. Đó là lý do Chặng 2, 3 và 5 kiểm tra <em>ngữ nghĩa, bảo mật và độ tươi</em> chứ không chỉ mỗi cú pháp.</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cấu hình bot CI tự commit tệp <code>.png</code> / <code>.svg</code> đã dựng ngược trở lại nhánh <code>main</code> mỗi lần push.</strong> Nhiều đội hay nghĩ "Cho GitHub Actions chạy PlantUML rồi tự <code>git push</code> ảnh PNG về repo cho tiện!" Chỉ sau hai tuần bạn sẽ dính ngay ba phiền toái: (1) lập trình viên liên tục bị từ chối push (<code>! [rejected] non-fast-forward</code>) vì bot vừa sửa nhánh; (2) cấu hình trigger sơ suất tạo vòng lặp CI tự kích hoạt vô tận; (3) mỗi lần tự chỉnh bố cục lại bơm hàng trăm KB ảnh nhị phân vào lịch sử Git mãi mãi. Hãy dùng <strong>GitHub Actions Artifact</strong> trên PR và <strong>GitHub Pages / TechDocs</strong> khi gộp nhánh — còn nếu commit bản chữ <code>.puml</code>/<code>.mmd</code> nhẹ, hãy dùng cổng kiểm chỉ đọc (<code>git diff --exit-code</code> hoặc so SHA-256) thay vì cho bot tự commit!</p></div>

<p>Dưới đây là tệp workflow GitHub Actions hoàn chỉnh bạn có thể chép thẳng vào <code>.github/workflows/architecture-diagrams.yml</code> <em>(đoạn YAML GitHub Actions này chỉ minh hoạ — không chạy trong bài vì môi trường soạn không có Docker hay runner GitHub Actions; hành vi kiểm 4 cổng, quét bảo mật và tự xuất tất định tương đương đã chạy thật ở Demo 1–4 bên dưới)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/architecture-diagrams.yml (minh hoạ — chép dùng trong repo thật)</span>
name: Architecture Diagrams CI

on:
  pull_request:
    paths:
      - 'docs/architecture/**'
      - 'src/modules/**'
  push:
    branches: [main]
    paths:
      - 'docs/architecture/**'
      - 'src/modules/**'

permissions:
  contents: read

concurrency:
  group: arch-diagrams-&#36;{{ github.ref }}
  cancel-in-progress: true

jobs:
  validate-and-render:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Gate 1-4 - Syntax, Security, Freshness &amp; No Binary Bloat
        run: node --test docs/architecture/ci-diagram-pipeline.test.ts

      - name: Validate &amp; Export Structurizr DSL via unified Structurizr container
        run: |
          docker run --rm -v "&#36;{{ github.workspace }}/docs/architecture:/usr/local/structurizr" structurizr/structurizr validate -workspace /usr/local/structurizr/workspace.dsl
          docker run --rm -v "&#36;{{ github.workspace }}/docs/architecture:/usr/local/structurizr" structurizr/structurizr export -workspace /usr/local/structurizr/workspace.dsl -format plantuml/c4plantuml -output /usr/local/structurizr/dist/puml
          docker run --rm -v "&#36;{{ github.workspace }}/docs/architecture:/usr/local/structurizr" structurizr/structurizr export -workspace /usr/local/structurizr/workspace.dsl -format mermaid -output /usr/local/structurizr/dist/mermaid

      - name: Render SVGs locally (zero public plantuml.com calls)
        run: docker run --rm -v "&#36;{{ github.workspace }}/docs/architecture/dist/puml:/data" plantuml/plantuml:1.2026.2 -tsvg "/data/*.puml"

      - name: Upload rendered SVGs &amp; exports as CI Artifact (no bot auto-commit!)
        uses: actions/upload-artifact@v4
        with:
          name: labflow-architecture-diagrams-&#36;{{ github.sha }}
          path: docs/architecture/dist/
          retention-days: 30</code></pre>

<h3>5. Chạy thử từng bước: bốn demo Sơ đồ dạng code chạy thật (TypeScript/Node.js + Java 21 / Spring Boot)</h3>
<p>Hãy chuyển từ lý thuyết sang một chuỗi công cụ Sơ đồ dạng code chạy thật không cần cài gói ngoài nằm trong <code>chay/swarch-2-2-so-do-ma/</code>. Toàn bộ output dưới đây được chép nguyên văn từ lần chạy thật trên máy soạn (<code>macOS arm64</code>, <code>Node v26.8.1</code>, <code>OpenJDK 21.0.9</code>) — thời gian chạy trên máy bạn sẽ hơi khác. Nếu máy bạn dùng Node 22 LTS cũ hơn bản <code>22.18</code>, hãy thêm cờ <code>--experimental-strip-types</code> trước tên tệp <code>.ts</code> (từ Node <code>22.18+</code> và <code>23.6+</code> trở đi, tệp TypeScript chỉ dùng cú pháp kiểu xoá được sẽ chạy thẳng không cần cờ).</p>

<h4>Demo 1 — Biên dịch MỘT mô hình Structurizr DSL ra 4 góc nhìn + tự xuất C4-PlantUML &amp; Mermaid</h4>
<p>Chạy <code>01-dsl-single-model-compiler.ts</code>. Hãy quan sát cách chương trình phân tích tệp <code>workspace.dsl</code> 131 dòng duy nhất, tự tính <strong>quan hệ suy diễn</strong> từ Mức 3 Component nhấc lên Mức 2 Container (11 mũi tên) và Mức 1 Context (5 mũi tên), in cấu hình Dynamic &amp; Deployment (Production / LocalSandbox), rồi ghi hai tệp tất định <code>generated/labflow-containers.puml</code> và <code>generated/labflow-containers.mmd</code> kèm mã băm SHA-256:</p>

<pre><code class="language-bash">node chay/swarch-2-2-so-do-ma/01-dsl-single-model-compiler.ts</code></pre>

<div class="out">=== SINGLE MODEL COMPILER: LabFlow AI ===
Source file: docs/architecture/workspace.dsl (131 lines)
Parsed elements: 16 | Raw relationships: 15 | Declared views: 6
Implied relationships enabled: true

[View 1 - SystemContext: LabFlowContext] (5 unique system-level edges lifted automatically)
  * student -&gt; labflow : Books rooms and tracks loans [HTTPS] (implied)
  * labManager -&gt; labflow : Approves high-value loans and monitors room status [HTTPS] (implied)
  * labflow -&gt; campusSso : Verifies campus login tokens [HTTPS / OIDC] (implied)
  * esp32Sensor -&gt; labflow : Pushes sensor telemetry batches [HTTPS / JSON] (implied)
  * labflow -&gt; llmGateway : Requests lab safety checklist review [HTTPS / JSON] (implied)

[View 2 - Containers: LabFlowContainers] (11 container-level edges)
  * student -&gt; webApp : Books rooms and tracks loans [HTTPS]
  * labManager -&gt; webApp : Approves high-value loans and monitors room status [HTTPS]
  * webApp -&gt; apiApp : Submits booking requests [HTTPS / JSON] (implied)
  * apiApp -&gt; primaryDb : Reads and writes room bookings [TCP / SQL (Prisma)] (implied)
  * apiApp -&gt; campusSso : Verifies campus login tokens [HTTPS / OIDC] (implied)
  * apiApp -&gt; manualStorage : Generates signed URLs for lab manuals [HTTPS / S3 API] (implied)
  * esp32Sensor -&gt; apiApp : Pushes sensor telemetry batches [HTTPS / JSON] (implied)
  * apiApp -&gt; redisQueue : Caches room slots and enqueues AI jobs [RESP / TCP] (implied)
  * aiWorker -&gt; redisQueue : Consumes queued AI safety jobs [RESP / TCP]
  * aiWorker -&gt; llmGateway : Requests lab safety checklist review [HTTPS / JSON]
  * aiWorker -&gt; primaryDb : Writes completed AI review verdict [TCP / SQL]

[View 3 - Components: LabFlowApiComponents] (10 component edges touching apiApp)
  * webApp -&gt; bookingComp : Submits booking requests [HTTPS / JSON]
  * bookingComp -&gt; equipmentComp : Reserves requested kits via public port [In-process call]
  * bookingComp -&gt; aiGatewayComp : Triggers async lab-safety check [In-process call]
  * bookingComp -&gt; primaryDb : Reads and writes room bookings [TCP / SQL (Prisma)]
  * bookingComp -&gt; campusSso : Verifies campus login tokens [HTTPS / OIDC]
  * equipmentComp -&gt; primaryDb : Locks and updates IoT kit stock [TCP / SQL (Prisma)]
  * equipmentComp -&gt; manualStorage : Generates signed URLs for lab manuals [HTTPS / S3 API]
  * esp32Sensor -&gt; iotIntakeComp : Pushes sensor telemetry batches [HTTPS / JSON]
  * iotIntakeComp -&gt; primaryDb : Persists sensor telemetry readings [TCP / SQL (Prisma)]
  * aiGatewayComp -&gt; redisQueue : Caches room slots and enqueues AI jobs [RESP / TCP]

[View 4 - Dynamic &amp; Deployment Views from the SAME model]
  Dynamic steps (BookingAsyncAiFlow): 7 steps
  Deployment (Production): Student Browser [webApp] | Cloudflare Edge [manualStorage] | Production VPS (6 GB RAM) [apiApp, aiWorker, primaryDb, redisQueue]
  Deployment (LocalSandbox): Developer Laptop [webApp, apiApp, aiWorker, primaryDb, redisQueue] | Local Sandbox Storage [manualStorage]

=== GENERATED ARTIFACTS (DETERMINISTIC EXPORTS) ===
  wrote generated/labflow-containers.puml (sha256=993f75422dff, 33 lines)
  wrote generated/labflow-containers.mmd  (sha256=db477b70a073, 27 lines)

--- Excerpt: generated/labflow-containers.puml ---
@startuml labflow_Containers
!include &lt;C4/C4_Container&gt;

LAYOUT_WITH_LEGEND()
title Container Diagram for LabFlow AI (Generated from workspace.dsl)

Person(student, "FPTU Student", "Books lab rooms, borrows IoT kits, and uses AI Lab Assistant")
Person(labManager, "Lab Manager", "Approves high-value equipment loans and monitors room status")
System_Ext(campusSso, "Campus SSO", "Authenticates FPTU students and staff via OIDC")
System_Ext(llmGateway, "LLM Gateway", "Routes AI prompts with fallback and daily cost caps")
System_Ext(esp32Sensor, "ESP32 Lab Sensor", "Publishes temperature and power readings every 10s")

System_Boundary(labflow, "LabFlow AI") {
    Container(webApp, "Web Application", "Next.js + TypeScript", "Renders booking calendar, equipment catalog, and AI chat UI")
    Container(apiApp, "LabFlow API", "Node.js + Express + TypeScript", "Enforces booking rules, equipment stock, auth, and IoT intake")
    Container(aiWorker, "AI Background Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
    ContainerDb(primaryDb, "Primary Database", "PostgreSQL 16", "Stores bookings, equipment inventory, audit logs, and outbox rows")
    ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7", "Caches room availability and queues async AI safety jobs")
    Container(manualStorage, "Lab Manual Storage", "Cloudflare R2", "Stores lab manuals, equipment photos, and report attachments")
}

Rel(student, webApp, "Books rooms and tracks loans", "HTTPS")
Rel(labManager, webApp, "Approves high-value loans and monitors room status", "HTTPS")
Rel(webApp, apiApp, "Submits booking requests", "HTTPS / JSON")
Rel(apiApp, primaryDb, "Reads and writes room bookings", "TCP / SQL (Prisma)")
Rel(apiApp, campusSso, "Verifies campus login tokens", "HTTPS / OIDC")
Rel(apiApp, manualStorage, "Generates signed URLs for lab manuals", "HTTPS / S3 API")
Rel(esp32Sensor, apiApp, "Pushes sensor telemetry batches", "HTTPS / JSON")
Rel(apiApp, redisQueue, "Caches room slots and enqueues AI jobs", "RESP / TCP")
Rel(aiWorker, redisQueue, "Consumes queued AI safety jobs", "RESP / TCP")
Rel(aiWorker, llmGateway, "Requests lab safety checklist review", "HTTPS / JSON")
Rel(aiWorker, primaryDb, "Writes completed AI review verdict", "TCP / SQL")
@enduml</div>

<h4>Demo 2 — Chứng minh "Một mô hình, nhiều góc nhìn": sửa 2 dòng trong Git → tự lan truyền không lệch pha</h4>
<p>Chạy <code>02-dsl-rename-propagation-diff.ts</code>. Kịch bản mô phỏng đúng tình huống sửa phút chót trước buổi bảo vệ — đổi <code>"AI Background Worker"</code> → <code>"AI Safety Worker"</code> và nâng nhãn <code>"Redis 7"</code> → <code>"Redis 7 Streams"</code> trong bộ nhớ — rồi in diff từng dòng kiểu Git chứng minh 2 dòng sửa của con người tự lan sạch sang C4-PlantUML, Mermaid, 4 bước Dynamic và các nút Deployment Production:</p>

<pre><code class="language-bash">node chay/swarch-2-2-so-do-ma/02-dsl-rename-propagation-diff.ts</code></pre>

<div class="out">=== SINGLE-SOURCE-OF-TRUTH PROPAGATION CHECK ===

--- diff: docs/architecture/workspace.dsl (human edit) ---
- L21: aiWorker = container "AI Background Worker" "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts" "Node.js Worker Process"
+ L21: aiWorker = container "AI Safety Worker" "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts" "Node.js Worker Process"
- L23: redisQueue = container "Cache &amp; Job Queue" "Caches room availability and queues async AI safety jobs" "Redis 7" "Queue"
+ L23: redisQueue = container "Cache &amp; Job Queue" "Caches room availability and queues async AI safety jobs" "Redis 7 Streams" "Queue"

--- diff: generated/labflow-containers.puml (auto-exported) ---
- L16: Container(aiWorker, "AI Background Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
+ L16: Container(aiWorker, "AI Safety Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
- L18: ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7", "Caches room availability and queues async AI safety jobs")
+ L18: ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7 Streams", "Caches room availability and queues async AI safety jobs")

--- diff: generated/labflow-containers.mmd (auto-exported) ---
- L12: Container(aiWorker, "AI Background Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
+ L12: Container(aiWorker, "AI Safety Worker", "Node.js Worker Process", "Runs slow AI lab-safety checks asynchronously to avoid 524 timeouts")
- L14: ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7", "Caches room availability and queues async AI safety jobs")
+ L14: ContainerQueue(redisQueue, "Cache &amp; Job Queue", "Redis 7 Streams", "Caches room availability and queues async AI safety jobs")

=== PROPAGATION SUMMARY ACROSS ALL VIEWS ===
  Human lines edited in workspace.dsl: 2 lines
  Auto-updated lines in C4-PlantUML:   2 lines
  Auto-updated lines in Mermaid C4:    2 lines
  Dynamic view steps auto-updated (4):
    * Step 4: LabFlow API -&gt; Cache &amp; Job Queue
    * Step 5: AI Safety Worker -&gt; Cache &amp; Job Queue
    * Step 6: AI Safety Worker -&gt; LLM Gateway
    * Step 7: AI Safety Worker -&gt; Primary Database
  Production deployment instances resolved with new names/tech:
    * Production VPS (6 GB RAM) -&gt; AI Safety Worker [Node.js Worker Process]
    * Production VPS (6 GB RAM) -&gt; Cache &amp; Job Queue [Redis 7 Streams]
  Result: 0 manual copy-paste edits across 4 views and 2 output formats (zero drift).</div>

<h4>Demo 3 — Chạy đường ống CI 4 cổng bằng <code>node:test</code> (Toàn vẹn + Bảo mật + Độ tươi + Vệ sinh kho)</h4>
<p>Trong đường ống CI thật, bạn không trông chờ đồng nghiệp nhớ rà mắt từng dòng <code>workspace.dsl</code>. Hãy xem phần lõi quét bảo mật và kiểm độ tươi trong <code>03-ci-diagram-pipeline.test.ts</code> (chạy đối chiếu giữa <code>workspace.dsl</code> sạch và <code>bad-draft.dsl</code> cố tình cài lỗi đích chưa khai báo <code>unknownQueue</code>, container mồ côi <code>orphanReport</code>, IP nội bộ <code>10.0.42.19</code>, khoá bí mật <code>sk_live_labflow_998877</code> và URL <code>plantuml.com</code> công khai):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-2-2-so-do-ma/03-ci-diagram-pipeline.test.ts</span>
function scanDslSecurity(dslContent: string): string[] {
  const findings: string[] = [];
  if (/&#92;b(?:10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|172&#92;.(?:1[6-9]|2&#92;d|3[01])&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/.test(dslContent)) {
    findings.push('LEAK_PRIVATE_IP: Private IPv4 address found in architecture source');
  }
  if (/&#92;b(?:sk_live_|ghp_|AKIA[0-9A-Z]{16}|Bearer&#92;s+[A-Za-z0-9._-]{16,})/.test(dslContent)) {
    findings.push('LEAK_SECRET_TOKEN: Secret API key or credential pattern found in architecture source');
  }
  if (/https?:&#92;/&#92;/(?:www&#92;.)?plantuml&#92;.com&#92;/plantuml/i.test(dslContent)) {
    findings.push('LEAK_REMOTE_RENDERER: Public plantuml.com server URL exposes private architecture externally');
  }
  return findings;
}

test('CI Gate 3: generated C4-PlantUML &amp; Mermaid exports are strictly in sync with workspace.dsl (zero drift)', () =&gt; {
  const ws = parseStructurizrDsl(fs.readFileSync(PROD_DSL, 'utf8'));
  const systemId = findPrimarySystemId(ws);
  assert.equal(sha256(fs.readFileSync(path.join(GEN_DIR, &#96;&#36;{systemId}-containers.puml&#96;), 'utf8')),
               sha256(exportContainerViewToC4PlantUml(ws, systemId)));
  assert.equal(sha256(fs.readFileSync(path.join(GEN_DIR, &#96;&#36;{systemId}-containers.mmd&#96;), 'utf8')),
               sha256(exportContainerViewToMermaid(ws, systemId)));
});</code></pre>

<pre><code class="language-bash">node --no-warnings --test --test-reporter=spec chay/swarch-2-2-so-do-ma/03-ci-diagram-pipeline.test.ts</code></pre>

<div class="out">✔ CI Gate 1: workspace.dsl passes syntax &amp; referential integrity, while bad-draft.dsl is rejected (2.214084ms)
✔ CI Gate 2: security scanner clears workspace.dsl and blocks IP, token, and public plantuml.com leaks in bad-draft.dsl (0.881041ms)
✔ CI Gate 3: generated C4-PlantUML &amp; Mermaid exports are strictly in sync with workspace.dsl (zero drift) (1.057875ms)
✔ CI Gate 4: no binary diagram blobs (.png/.jpg/.vsdx/.pdf) committed under docs/architecture/ (0.34275ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 101.341209</div>

<h4>Demo 4 — Trình kiểm chéo Java 21 &amp; Xuất C4-PlantUML Mức 1 (+ Bên Spring Boot / Structurizr-Export)</h4>
<p>Nếu đội bạn dùng Java 21 / Spring Boot, bạn có thể chạy đúng phép kiểm toàn vẹn chéo góc nhìn này ngay trong bộ test JVM. Trước hết, chạy tệp JDK 21 thuần (<code>04-JavaDslExporterAndVerifier.java</code>): nó đọc đúng tệp <code>workspace.dsl</code> kia, chứng minh cả 7 bước Dynamic View đều khớp quan hệ tĩnh/suy diễn cấp container và cả 12 khai báo <code>containerInstance</code> của Deployment đều trỏ tới Container hợp lệ, rồi xuất sơ đồ C4-PlantUML Mức 1 kèm mã băm SHA-256:</p>

<pre><code class="language-bash">java chay/swarch-2-2-so-do-ma/04-JavaDslExporterAndVerifier.java</code></pre>

<div class="out">=== JAVA 21 STRUCTURIZR DSL VERIFIER &amp; C4-PLANTUML EXPORTER ===
Parsed: 16 elements, 15 raw rels, 7 dynamic steps, 12 deployment instances
Cross-view verification: PASS (0 inconsistencies)
Context C4-PlantUML SHA-256 (12 chars): 1f7d4c72ef63

--- Exported Level 1 C4-PlantUML ---
@startuml labflow_Context
!include &lt;C4/C4_Context&gt;

LAYOUT_WITH_LEGEND()
title System Context Diagram for LabFlow AI (Exported by JDK 21)

Person(student, "FPTU Student", "Books lab rooms, borrows IoT kits, and uses AI Lab Assistant")
Person(labManager, "Lab Manager", "Approves high-value equipment loans and monitors room status")
System_Ext(campusSso, "Campus SSO", "Authenticates FPTU students and staff via OIDC")
System_Ext(llmGateway, "LLM Gateway", "Routes AI prompts with fallback and daily cost caps")
System_Ext(esp32Sensor, "ESP32 Lab Sensor", "Publishes temperature and power readings every 10s")
System(labflow, "LabFlow AI", "Manages lab bookings, equipment loans, IoT telemetry, and AI lab help")

Rel(student, labflow, "Books rooms and tracks loans", "HTTPS")
Rel(labManager, labflow, "Approves high-value loans and monitors room status", "HTTPS")
Rel(labflow, campusSso, "Verifies campus login tokens", "HTTPS / OIDC")
Rel(esp32Sensor, labflow, "Pushes sensor telemetry batches", "HTTPS / JSON")
Rel(labflow, llmGateway, "Requests lab safety checklist review", "HTTPS / JSON")
@enduml</div>

<p><strong>Bên Spring Boot — kiểm và xuất <code>workspace.dsl</code> ngay trong JUnit 5 bằng <code>structurizr-dsl</code> và <code>structurizr-export</code>:</strong> Trong dự án Maven hoặc Gradle Spring Boot, bạn thậm chí không cần Docker ngay lúc chạy JUnit để phân tích và xuất Structurizr DSL — chỉ cần thêm hai dependency test chính thức <code>com.structurizr:structurizr-dsl</code> và <code>com.structurizr:structurizr-export</code> rồi viết một test JUnit 5 chạy cùng <code>mvn test</code> <em>(đoạn này không chạy trong bài — cần dự án Maven/Gradle cài bộ thư viện Structurizr; hành vi phân tích, kiểm chéo góc nhìn và xuất C4-PlantUML tương đương đã chạy thật ở Demo 4 phía trên)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ test JUnit 5 bên Spring Boot (không chạy trong sandbox; cần structurizr-dsl &amp; structurizr-export)</span>
import com.structurizr.Workspace;
import com.structurizr.dsl.StructurizrDslParser;
import com.structurizr.export.plantuml.C4PlantUMLExporter;
import com.structurizr.export.mermaid.MermaidDiagramExporter;
import org.junit.jupiter.api.Test;
import java.io.File;
import static org.assertj.core.api.Assertions.assertThat;

class ArchitectureDiagramExportTest {
    @Test
    void workspaceDslParsesCleanlyAndExportsAllViews() throws Exception {
        StructurizrDslParser parser = new StructurizrDslParser();
        parser.parse(new File("docs/architecture/workspace.dsl"));
        Workspace workspace = parser.getWorkspace();

        var pumlDiagrams = new C4PlantUMLExporter().export(workspace);
        var mermaidDiagrams = new MermaidDiagramExporter().export(workspace);

        assertThat(pumlDiagrams).isNotEmpty();
        assertThat(mermaidDiagrams).isNotEmpty();
    }
}</code></pre>

<h3>6. Đánh đổi công cụ và ADR-0014 cho LabFlow AI</h3>
<p>Mọi lựa chọn công cụ kiến trúc đều là đánh đổi — đừng ép Structurizr DSL vào mọi bản vẽ nháp trong dự án:</p>
<ul>
  <li><strong>Được gì khi dùng Structurizr DSL + tự xuất ở CI:</strong> Một nguồn sự thật duy nhất xuyên suốt Context, Container, Component, Dynamic và Deployment; PR diff trên Git chỉ 2 dòng sạch sẽ; tự xuất C4-PlantUML (cho báo cáo PDF/đồ án) và Mermaid (hiển thị sẵn trên GitHub); 4 cổng CI tự chặn lỗi tham chiếu, lộ IP/token và bản xuất bị cũ.</li>
  <li><strong>Mất gì:</strong> Bộ dàn trang tự động (Graphviz/Dagre/ELK) đôi khi vẽ mũi tên cắt chéo kém đẹp hơn kéo tay trên Draw.io (dù Structurizr cho phép lưu toạ độ chỉnh tay trong <code>workspace.json</code> khi cần trình chiếu đẹp); đồng nghiệp cần 15–20 phút làm quen cú pháp DSL; CI cần runner chạy Docker hoặc JVM để dựng SVG.</li>
  <li><strong>Khi nào KHÔNG dùng Structurizr DSL trên LabFlow AI:</strong>
    <ul>
      <li><em>Lúc lên ý tưởng nháp / họp nhanh 15 phút đầu:</em> Cứ vẽ tự do trên bảng trắng hoặc Excalidraw trước. Ngồi gõ cú pháp DSL khi bốn thành viên còn đang tranh luận có nên dùng Redis hay không sẽ kìm chậm tốc độ nghĩ. Chỉ chuyển sang <code>workspace.dsl</code> <strong>sau khi</strong> cả nhóm đã chốt nháp.</li>
      <li><em>UML Sequence rẽ nhánh phức tạp, Statechart hoặc sơ đồ bảng ERD:</em> Dùng thẳng PlantUML hoặc Mermaid (như đã làm ở <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-6-sequence-state-diagram">Dự án 5 vai 5.6</a>) — Structurizr DSL sinh ra cho cấu trúc C4, triển khai và luồng động tuyến tính, không phải máy trạng thái 10 nhánh.</li>
      <li><em>Bản thử nghiệm dùng một lần (throwaway prototype):</em> Một script hackathon cuối tuần chỉ có một tệp Express và một tệp SQLite chỉ cần 10 dòng Mermaid trong README, không cần dựng cả đường ống CI Structurizr.</li>
    </ul>
  </li>
</ul>

<div class="callout ok">
<p><strong>ADR-0014: Chọn Structurizr DSL làm nguồn sự thật duy nhất kèm tự xuất C4-PlantUML &amp; Mermaid trong CI cho LabFlow AI</strong></p>
<ul>
  <li><strong>Trạng thái (Status):</strong> Đã chấp nhận — Accepted (nối tiếp từ <code>ADR-0013</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>).</li>
  <li><strong>Bối cảnh (Context):</strong> LabFlow AI duy trì 6 góc nhìn C4 (Context, Containers, API Components, luồng Dynamic đặt phòng + AI, Deployment Production, Deployment LocalSandbox) phục vụ cả đồng nghiệp review trên GitHub lẫn hội đồng chấm đồ án đọc PDF/slide. Ảnh PNG Draw.io vẽ tay gây phình kho Git và lệch tên mỗi khi sửa, còn dán mã lên máy chủ PlantUML công khai gây rủi ro lộ cấu trúc nội bộ.</li>
  <li><strong>Quyết định (Decision):</strong> Viết toàn bộ góc nhìn C4 của LabFlow trong một tệp nguồn có quản lý phiên bản <code>docs/architecture/workspace.dsl</code> (tách bằng <code>!include</code> khi vượt ~200 dòng). Tự xuất <code>C4-PlantUML</code> và <code>Mermaid</code> tất định từ cùng mô hình; chạy 4 cổng CI tự động trên mọi PR (toàn vẹn tham chiếu, quét IP/token/máy chủ vẽ công khai, so SHA-256 kiểm độ tươi bản xuất và cấm tệp ảnh nhị phân); dựng SVG hoàn toàn cục bộ trong container CI và xuất bản qua CI Artifact / GitHub Pages (tuyệt đối không để bot tự commit ngược về <code>main</code>).</li>
  <li><strong>Phương án bị loại (Rejected Alternatives):</strong> (1) Duy trì từng tệp <code>.puml</code> viết tay riêng lẻ — tái diễn bệnh lệch pha khi đổi tên; (2) Commit ảnh PNG Draw.io vào Git — không review được diff và làm phình lịch sử kho; (3) Dùng URL dựng hình <code>plantuml.com</code> công khai — vi phạm vệ sinh bảo mật kiến trúc.</li>
  <li><strong>Hệ quả (Consequences):</strong> <em>Được:</em> Không lệch pha giữa 6 góc nhìn và 2 định dạng xuất, PR review gọn 2 dòng, kiến trúc gắn chặt đúng SHA đang chạy production. <em>Mất:</em> Lập trình viên phải cập nhật <code>workspace.dsl</code> + xuất lại ngay trong cùng PR sửa cấu trúc; bố cục tự động đôi khi kém mượt hơn slide căn tay.</li>
  <li><strong>Điều kiện xem lại &amp; Khi nào KHÔNG dùng:</strong> Xem lại nếu LabFlow tách thành từ 5 repo microservice độc lập trở lên (chuyển sang kế thừa workspace theo chiều từ trên xuống: mỗi repo dịch vụ dùng <code>workspace extends &lt;file|url&gt;</code> kế thừa workspace System Landscape chung rồi bổ sung container của riêng mình qua <code>!element &lt;id&gt;</code>). KHÔNG dùng Structurizr DSL cho UML Statechart, ERD hay lúc họp phác thảo nháp.</li>
</ul>
</div>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Đưa "Code + DSL trong cùng một PR" vào Definition of Done (Tiêu chí hoàn thành):</strong> Các đội backend bài bản thêm đúng một ô kiểm trong mẫu Pull Request GitHub: <em>"PR này có thêm/bỏ container, hàng đợi, API bên ngoài hay ranh giới module không? Nếu có, cập nhật <code>docs/architecture/workspace.dsl</code> ngay trong PR này."</em> Chỉ một thói quen đó đã xoá sổ câu hứa hão "để thứ Sáu tôi cập nhật wiki sau".</li>
  <li><strong>Dựng hình nội bộ / cách ly mạng (air-gapped) ở công ty outsourcing (FPT Software &amp; khách hàng doanh nghiệp):</strong> Ở các dự án ngân hàng, bảo hiểm hoặc khách hàng Nhật tại FPT Software, việc gửi dữ liệu ra trang vẽ công khai bị chặn ngay ở tường lửa và bị cấm tuyệt đối trong NDA. Đội kỹ thuật chạy <code>structurizr/structurizr</code> chế độ <code>local</code> hoặc container PlantUML/Graphviz nội bộ ngay trên máy cá nhân và runner GitLab/GitHub Enterprise của dự án — không một byte kiến trúc nào rời khỏi mạng nội bộ.</li>
  <li><strong>Nhịp làm việc "Bảng trắng trước, DSL sau":</strong> Kiến trúc sư giỏi <em>không</em> ngồi gõ cú pháp Structurizr trực tiếp giữa cuộc họp 30 phút đầy tranh luận với PM. Họ phác nhanh trên bảng kính hoặc Excalidraw, chụp ảnh chốt thống nhất, rồi dành đúng 10 phút ngay sau cuộc họp đưa quyết định đã chốt vào <code>workspace.dsl</code> kèm một ADR (sẽ học chuyên sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>).</li>
  <li><strong>Xuất bản cổng tài liệu sống thay vì gửi ảnh qua email:</strong> Khi PR gộp vào <code>main</code>, CI đẩy SVG đã dựng và trang xem tương tác lên GitHub Pages, Backstage TechDocs hoặc bộ tài liệu arc42 (học ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Bài 2.4</a>), để lập trình viên, QA và PM chỉ cần đánh dấu đúng một đường link luôn phản ánh kiến trúc mới nhất.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] "Tại sao phải khổ công viết sơ đồ bằng chữ (Structurizr DSL hay PlantUML) trong khi kéo thả trên Draw.io nhanh hơn nhiều?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Draw.io rất nhanh cho 10 phút lên ý tưởng ban đầu, nhưng rất khổ khi bảo trì dài hạn. Lưu sơ đồ dạng văn bản trong Git ngay cạnh <code>src/</code> giúp mình xem diff từng dòng trên Pull Request, gắn chặt đúng kiến trúc với từng mã commit phát hành, không làm phình kho Git bằng ảnh PNG nhị phân và cho phép CI tự kiểm tra lỗi rồi dựng SVG mới."</li>
      <li><em>Câu hỏi đào sâu ("vì sao"):</em> "Vậy khi nào bạn VẪN chọn Excalidraw hay bảng trắng thay vì DSL?" — Trả lời: Khi họp phác thảo sớm, yêu cầu còn đổi liên tục; chỉ đưa vào DSL sau khi cả nhóm đã chốt hướng.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "Sơ đồ viết bằng code đẹp hơn Draw.io" — thực tế Draw.io căn tay thường nhìn bắt mắt hơn; thế mạnh thật của Sơ đồ dạng code là <strong>quản lý phiên bản, review được trên PR và đồng bộ nhiều góc nhìn</strong>.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 0–1 năm] "Structurizr DSL và C4-PlantUML khác nhau cốt lõi ở điểm nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Structurizr DSL đi theo hướng <strong>ưu tiên mô hình (model-based)</strong>: mình khai báo mỗi phần tử và quan hệ đúng một lần rồi tự chiếu ra nhiều góc nhìn (Context, Container, Component, Dynamic, Deployment), lại có quan hệ suy diễn tự nhấc mũi tên từ dưới lên. Còn C4-PlantUML đi theo hướng <strong>ưu tiên từng hình (diagram-based)</strong>: mỗi tệp <code>.puml</code> vẽ một hình rời, nên đổi tên một container phải sửa nhiều tệp trừ khi tách thư viện <code>!include</code> hoặc xuất tự động <code>.puml</code> từ Structurizr DSL."</li>
      <li><em>Câu hỏi đào sâu ("vì sao"):</em> "Hai công cụ này có dùng chung với nhau được không?" — Trả lời: Rất nên dùng chung theo mô hình lai: viết nguồn sự thật một lần bằng Structurizr DSL rồi để CI chạy ảnh hợp nhất <code>structurizr/structurizr export -workspace ... -format plantuml/c4plantuml -output ...</code> (và <code>-format mermaid</code>; ảnh <code>structurizr/cli</code> cũ đã EOL).</li>
      <li><em>Lỗi hay gặp:</em> Tưởng hai công cụ loại trừ nhau, hoặc nhầm rằng C4-PlantUML tự động giữ đồng bộ giữa nhiều tệp <code>.puml</code> rời rạc.</li>
    </ul>
  </li>
  <li><strong>[Mid / 1–2 năm] "Đội anh cài một GitHub Action tự dựng PlantUML ra PNG rồi cho bot tự commit ngược về nhánh <code>main</code>. Cách làm CI đó có ổn không?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Thường là không nên. Cho bot tự commit ngược về <code>main</code> dễ làm lập trình viên bị từ chối push (<code>non-fast-forward</code>), dễ tạo vòng lặp CI vô tận nếu cấu hình trigger sơ suất, gây đua ghi khi nhiều PR gộp sát nhau và làm phình lịch sử <code>.git</code> bằng ảnh PNG nhị phân. Cách sạch hơn là để CI kiểm cú pháp + quét bí mật/IP, dựng SVG trong container cục bộ rồi tải lên GitHub Actions Artifact hoặc xuất bản GitHub Pages khi merge — còn nếu có commit bản chữ xuất ra thì chỉ chạy cổng kiểm độ tươi chỉ đọc bằng mã băm SHA-256 thay vì cho bot tự commit."</li>
      <li><em>Câu hỏi đào sâu ("vì sao"):</em> "Lập trình viên xem trước PlantUML trên VS Code có thể gặp rủi ro bảo mật gì?" — Trả lời: Dù <code>jebbs.plantuml</code> mặc định dựng <code>Local</code>, nhiều lập trình viên hay trỏ <code>plantuml.server</code> ra máy chủ <code>plantuml.com</code> công khai để né cài Java/Graphviz — hoặc dán mã lên <code>plantuml.com</code> / <code>mermaid.live</code> — làm lộ kiến trúc nội bộ qua URL công khai; phải dựng cục bộ hoặc chạy container trói <code>127.0.0.1</code> kèm đủ cặp <code>"plantuml.render": "PlantUMLServer"</code> và <code>"plantuml.server": "http://127.0.0.1:18782"</code>.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ biết đáp "thêm <code>[skip ci]</code> vào commit của bot là xong" mà bỏ qua chuyện phình lịch sử nhị phân, đua ghi và làm phiền luồng push của cả đội.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ năm] "Với hệ thống lớn có hơn 5 đội cùng sửa kiến trúc, làm sao giữ Structurizr workspace gọn gàng mà không xung đột Git liên miên hay bị cũ?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Kết hợp ba đòn bẩy: (1) chia nhỏ workspace chung bằng <code>!include</code> theo từng bounded context/môi trường triển khai, hoặc dùng kế thừa xuyên repo theo chiều từ trên xuống — một workspace System Landscape chung khai báo người dùng, hệ thống ngoài và các hệ thống cấp cao, còn workspace ở từng repo dịch vụ dùng <code>workspace extends &lt;file|url&gt;</code> kết hợp <code>!element &lt;serviceId&gt;</code> để mô tả container/component của riêng mình (lưu ý: từ khoá <code>!extend</code> cũ đã bị ngừng khuyến nghị và không dùng để gộp ngược nhiều dịch vụ lên); (2) gắn cổng fitness trong CI kiểm toàn vẹn tham chiếu, khớp chéo Dynamic/Deployment, quét lộ IP/bí mật và kiểm lệch pha Mức 3 với thư mục code thật (như Bài 2.1 Demo 3 và Bài 2.2 Demo 3); (3) gắn quy ước 'sửa code + DSL trong cùng một PR' và xuất bản lên một cổng tài liệu duy nhất để cả đội thật sự mở xem hằng tuần."</li>
      <li><em>Câu hỏi đào sâu ("vì sao"):</em> "Nếu một đội quen đọc Mermaid trong README của repo họ chứ không muốn mở Structurizr thì sao?" — Trả lời: Để CI tự xuất định dạng Mermaid (<code>-format mermaid</code>) từ cùng một nguồn DSL trung tâm để mỗi bên đọc đúng định dạng họ thích mà không phải duy trì hai bản chép tay.</li>
      <li><em>Lỗi hay gặp:</em> Dồn cả 50 microservice và 300 component vào một tệp <code>workspace.dsl</code> 2.000 dòng do một kiến trúc sư "tháp ngà" giữ độc quyền — cách chắc chắn nhất khiến sơ đồ thành nút cổ chai và nhanh chóng bị bỏ xó.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-2-2-so-do-ma/01-dsl-single-model-compiler.ts</code> và mở xem hai tệp vừa tự sinh trong <code>chay/swarch-2-2-so-do-ma/labflow-arch/docs/architecture/generated/</code> (<code>labflow-containers.puml</code> và <code>labflow-containers.mmd</code>). Lần theo dấu xem mũi tên <code>bookingComp -&gt; campusSso</code> ở Mức 3 đã tự động được nhấc lên thành <code>apiApp -&gt; campusSso</code> (Mức 2) và <code>labflow -&gt; campusSso</code> (Mức 1) như thế nào.</li>
  <li>Chạy <code>node chay/swarch-2-2-so-do-ma/02-dsl-rename-propagation-diff.ts</code> để tận mắt thấy chỉ sửa đúng 2 dòng trong <code>workspace.dsl</code> đã tự cập nhật sạch sẽ C4-PlantUML, Mermaid, 4 bước Dynamic và các thực thể Deployment Production mà không phải chép-dán tay một chỗ nào.</li>
  <li>Chạy <code>node --no-warnings --test --test-reporter=spec chay/swarch-2-2-so-do-ma/03-ci-diagram-pipeline.test.ts</code> (cả 4 cổng CI đều xanh). Bây giờ hãy cố tình tạo lệch pha: mở <code>labflow-arch/docs/architecture/generated/labflow-containers.puml</code> sửa tay một nhãn bất kỳ, chạy lại test để thấy Cổng 3 lập tức <strong>ĐỎ</strong>, rồi chạy lại Demo 1 để xuất lại sạch sẽ và xác nhận Cổng 3 quay về <strong>XANH</strong>.</li>
  <li>Chạy <code>java chay/swarch-2-2-so-do-ma/04-JavaDslExporterAndVerifier.java</code> (JDK 21) để xem bản xuất C4-PlantUML Mức 1 và mã băm SHA-256. Cuối cùng, sao chép mẫu <code>labflow-arch/docs/architecture/workspace.dsl</code> và sửa lại cho đúng đề tài dự án cuối khoá của bạn (tối thiểu 1 Person, 1 Hệ thống ngoài, 3 Container, 2 Môi trường triển khai — Demo 1, 3 và 4 tự tìm <code>softwareSystem</code> nội bộ chính chứ không gán cứng <code>labflow</code>), <strong>chạy lại Demo 1 trước</strong> để tự xuất hai tệp mới <code>generated/&lt;ten-he-thong&gt;-containers.puml</code> và <code>.mmd</code>, rồi mới chạy lại Demo 3 cho qua cả 4 cổng CI.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả bốn script chạy sạch trên máy bạn, bạn đã chứng kiến Cổng 3 trong <code>03-ci-diagram-pipeline.test.ts</code> báo ĐỎ khi sửa tay bản xuất và quay lại <code>4 pass / 0 fail</code> sau khi chạy lại Demo 1, đồng thời bạn có sẵn bản nháp <code>workspace.dsl</code> cho repo dự án cuối khoá.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Diagrams as Code (Sơ đồ dạng code)</span><span class="v">Cách viết sơ đồ kiến trúc bằng tệp văn bản lưu trong Git cạnh mã nguồn để diff, review trên PR, kiểm lỗi và tự dựng hình trong CI.</span></div>
  <div class="kv"><span class="k">Model-Based vs. Diagram-Based (Ưu tiên mô hình vs. Ưu tiên từng hình)</span><span class="v">Công cụ theo mô hình (Structurizr DSL) giữ một mô hình sinh nhiều góc nhìn đồng bộ; công cụ theo từng hình (C4-PlantUML) mô tả từng bức vẽ ở tệp riêng.</span></div>
  <div class="kv"><span class="k">Structurizr DSL (Ngôn ngữ chuyên miền Structurizr)</span><span class="v">Ngôn ngữ văn bản của Simon Brown dùng để khai báo một mô hình C4 duy nhất và chiếu ra các góc nhìn Context, Container, Component, Dynamic và Deployment.</span></div>
  <div class="kv"><span class="k">Implied Relationships (Quan hệ suy diễn)</span><span class="v">Cơ chế của Structurizr tự động nhấc các quan hệ cấp thấp (ví dụ Component → CSDL) lên cấp Container và System Context mà không cần gõ lặp.</span></div>
  <div class="kv"><span class="k">C4-PlantUML (Thư viện C4 cho PlantUML)</span><span class="v">Bộ macro PlantUML cung cấp sẵn hộp C4, CSDL, hàng đợi, ranh giới và chú giải — dùng độc lập hoặc làm đích xuất từ Structurizr DSL.</span></div>
  <div class="kv"><span class="k">Hybrid Golden Path (Lộ trình lai chuẩn mực)</span><span class="v">Viết nguồn sự thật một lần bằng Structurizr DSL rồi để CI tự xuất SVG từ C4-PlantUML và khối Mermaid cho báo cáo cùng GitHub PR.</span></div>
  <div class="kv"><span class="k">Export Freshness Gate (Cổng kiểm độ tươi bản xuất)</span><span class="v">Bài test chỉ đọc trong CI so mã băm SHA-256 giữa bản tự xuất mới và tệp đang commit để làm đỏ build nếu sơ đồ đã cũ hoặc bị sửa tay.</span></div>
  <div class="kv"><span class="k">Local / Air-Gapped Rendering (Dựng hình cục bộ / cách ly mạng)</span><span class="v">Dựng ảnh PlantUML/Structurizr ngay trong container <code>127.0.0.1</code> hoặc runner CI nội bộ thay vì gửi URL chứa kiến trúc mật lên máy chủ công khai.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Một mô hình thắng đứt sáu hình vẽ rời rạc:</strong> Structurizr DSL giữ mọi phần tử và quan hệ tại đúng một chỗ (kèm quan hệ suy diễn nhấc mũi tên Component lên Container và Context), triệt tiêu lệch tên khi sửa kiến trúc.</li>
  <li><strong>Phối hợp Structurizr DSL với C4-PlantUML và Mermaid:</strong> Đi theo lộ trình lai — viết một lần ở Structurizr DSL, xuất C4-PlantUML SVG cho báo cáo/PDF và xuất Mermaid để GitHub tự vẽ trên PR; giữ PlantUML thuần cho UML Sequence/Statechart nhiều nhánh.</li>
  <li><strong>Lưu tệp văn bản cạnh code trong Git, cấm ảnh nhị phân:</strong> Tệp <code>.dsl</code>/<code>.puml</code> cho diff PR 2 dòng gọn gàng, chốt chặt kiến trúc theo đúng mã commit SHA đang chạy production và không làm phình kho <code>.git</code> bằng ảnh PNG.</li>
  <li><strong>Bảo vệ cả ngữ nghĩa lẫn bảo mật trong CI:</strong> Tự động hoá 4 cổng — toàn vẹn tham chiếu, quét bảo mật (chặn IP nội bộ, lộ token, URL <code>plantuml.com</code> công khai), kiểm độ tươi bản xuất và cấm tệp nhị phân — đồng thời phát hành qua CI Artifact hoặc cổng tài liệu thay vì để bot tự commit ngược về <code>main</code>.</li>
  <li><strong>Biết lúc KHÔNG gõ DSL:</strong> Họp phác thảo nhanh cứ dùng Excalidraw hay bảng trắng trước, chốt xong mới mã hoá vào <code>workspace.dsl</code> và ghi lý do bằng ADR (<code>ADR-0014</code>).</li>
  <li><strong>Bước tiếp theo:</strong> Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3 (ADR chuyên sâu)</a>, bạn sẽ làm chủ mẫu MADR, vòng đời trạng thái và cách review để mỗi chiếc hộp trên sơ đồ đều có chữ "vì sao" đi kèm — rồi gom cả hồ sơ theo <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">arc42 &amp; ISO 42010 (2.4)</a>, tổ chức <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">RFC &amp; review thiết kế (2.5)</a> và thực chiến <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Lab Chương 2 (2.6)</a>. Theo dõi chặng đường trên lộ trình <a href="/roadmap/software-architect">Software Architect</a> và <a href="/roadmap/backend">Backend Developer</a>.</li>
</ul>

<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Structurizr (DSL, CLI &amp; Local)</span><span class="lc-sub">Tham chiếu đầy đủ cú pháp Structurizr DSL (!include, !impliedRelationships, môi trường triển khai, góc nhìn) cùng lệnh CLI validate và export.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 — Simon Brown</span><span class="lc-sub">Tổng quan hệ sinh thái công cụ C4 chính thức, so sánh công cụ theo mô hình (Structurizr) với công cụ theo từng hình (C4-PlantUML, Mermaid, Draw.io).</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Mẫu tài liệu kiến trúc arc42</span><span class="lc-sub">Xem cách các tệp SVG C4-PlantUML và sơ đồ Mermaid tự xuất ghép thẳng vào bộ hồ sơ "Docs-as-Code" theo chuẩn arc42 (Bài 2.4).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Bản ghi quyết định kiến trúc (adr.github.io)</span><span class="lc-sub">Cổng tài liệu chính thức về cách ghép đôi Sơ đồ dạng code với ADR dạng Markdown (như ADR-0014) trong cùng kho Git.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Đề cương iSAQB CPSA-F</span><span class="lc-sub">Hướng dẫn chuẩn quốc tế về tài liệu hoá kiến trúc có thể tái lập, góc nhìn (viewpoint) và tự động hoá trong đội kỹ thuật.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tham chiếu cho node:test, node:crypto (SHA-256) và khả năng chạy thẳng TypeScript dùng để dựng đường ống CI sơ đồ không gói ngoài ở Demo 3.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Architecture Decision Records in depth: templates, lifecycle and review|||2.3 — Architecture Decision Record chuyên sâu: mẫu, vòng đời và review",
      slug: "swarch-2-3-adr",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ mẫu MADR so với Nygard (2011) và Y-Statement, ghi phương án bị loại trung thực, vòng đời bất biến, quy trình review ADR trên PR, Log4brains và 4 demo kiểm toán ADR tự động bằng Node.js/TypeScript và Java 21.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Architecture Decision Records</span>
<h2>Keep every "why" forever: ADR templates (Nygard &amp; MADR), immutable lifecycle, review, and Log4brains</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>, you built synchronized C4 views in Structurizr DSL and recorded <code>ADR-0013</code> and <code>ADR-0014</code>. Diagrams show <em>what</em> your system looks like today — but six months later, nobody remembers <em>why</em> you chose Redis over Kafka, or why you refused to split into six microservices. This lesson takes you deep into <strong>Architecture Decision Records (ADRs)</strong>: choosing between <strong>Nygard (2011)</strong>, <strong>MADR</strong>, and <strong>Y-Statements</strong>; recording <strong>rejected alternatives</strong> honestly; enforcing an <strong>append-only immutable lifecycle</strong>; running sharp <strong>Pull Request ADR reviews</strong>; publishing searchable decision logs with <strong>Log4brains</strong>; and automating ADR governance with four runnable Node.js/TypeScript and Java 21 demos.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 — Timeline, C4 &amp; ADR overview</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Milestone 17 — Database selection ADR</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2 — Writing your first ADR</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-4-nguoi-viet-cu">Legacy Code 8.4 — Recording decisions when authors leave</a>, and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo 5-Role Project 5.1 — Architecture styles &amp; ADR</a>: what an ADR is at a basic level and how to draft a first single-decision file (such as justifying PostgreSQL vs. MongoDB). We will not repeat basic database-selection ADRs here — instead we go deep into <strong>MADR anatomy, rejected-option discipline, strict lifecycle transitions, PR review checklists, Log4brains architecture, and automated CI governance</strong>.</p></div>
<p><em>Note on course progression:</em> Initial CLI setup for <code>adr-tools</code> and <code>log4brains</code> was introduced in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Lesson 0.3</a>, and you will also see ADRs from a large-scale system design perspective in <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">System Design 12.2</a> once that lesson is published.</p>

<h3>1. Why diagrams alone are not enough — and choosing the right ADR template</h3>
<p>Think of a five-story campus lab building. The <strong>C4 diagram</strong> is the structural blueprint showing exactly where every concrete pillar and cable conduit stands today. An <strong>Architecture Decision Record (ADR)</strong> is the structural engineer’s signed meeting record explaining <em>why</em> Pillar B was shifted one meter left, <em>why</em> steel beams were rejected under the school’s budget, and under what conditions the floor can safely carry heavier machinery later.</p>

<p>In software engineering, there is a famous cautionary principle called <strong>Chesterton’s Fence</strong>: <em>never tear down a fence until you understand why the previous builder put it up</em>. Without ADRs, every new developer who joins a Node.js or Spring Boot repository sees strange code — such as an asynchronous Redis worker sitting in front of an LLM call, or a manual single-script deploy instead of auto-deploy on push — assumes "the old dev wrote messy code," rips it out, and immediately triggers the exact production outage that the original team suffered six months earlier.</p>

<p>In November 2011, <strong>Michael Nygard</strong> published the seminal blog post <em>"Documenting Architecture Decisions"</em> (<a href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">Cognitect blog</a>), proposing a crisp, plain-text Markdown file stored inside Git with four core sections: <strong>Context</strong>, <strong>Decision</strong>, <strong>Status</strong>, and <strong>Consequences</strong> (plus Title). Nygard’s template revolutionized architecture documentation because it fit on one to two pages and lived beside the code instead of rotting in a 200-page Word document.</p>

<p>However, on growing teams and graduation capstones, Nygard’s ultra-minimal format has one recurring blind spot: because it has no dedicated section for <strong>Decision Drivers</strong> or <strong>Considered Options</strong>, hurried engineers frequently write only the winner and forget to document the <em>alternatives they evaluated and rejected</em>. That gap led the ADR community (<a href="https://adr.github.io/" target="_blank" rel="noopener">adr.github.io</a>) to create <strong>MADR (Markdown Any Decision Records)</strong> — and, at the opposite lightweight extreme, <strong>Olaf Zimmermann’s Y-Statement</strong> for tiny tactical decisions (named <em>Y</em> both as a play on the word <em>"Why"</em> and because its two upper branches — <em>Context</em> and <em>Concern</em> — converge into the single stem of the <em>Decision</em> and its consequences).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Micro<br>(Y-Statement)</span><span class="lz-v"><strong>One structured sentence inside a PR description or code comment.</strong> Formula: <em>"In the context of [use case], facing [concern], we decided for [option] and neglected [other options], to achieve [quality], accepting [downside]."</em> Best for small, easily reversible tactical choices — takes 2 minutes.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Classic<br>(Nygard 2011)</span><span class="lz-v"><strong>Title plus four body sections: Status, Context, Decision, Consequences.</strong> Ultra-low friction for solo developers or small 2–3 person squads who already have strong discipline to mention trade-offs inside Context and Consequences.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Structured<br>(MADR)</span><span class="lz-v"><strong>Full decision-analysis record with YAML frontmatter.</strong> Explicitly separates <em>Context &amp; Problem Statement</em>, <em>Decision Drivers</em> (linked to <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Quality Attribute Scenarios from Lesson 1.3</a>), <em>Considered Options</em>, <em>Decision Outcome (Consequences + Confirmation)</em>, and <em>Pros &amp; Cons of EVERY Option</em>. Ideal for team PR reviews, enterprise outsourcing, and SWP391/SEP490 defense.</span></div>
</div>

<p>Compare all four architecture writing formats side by side — including full RFCs / Design Docs (covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Lesson 2.5</a>) — so you never over-engineer a tiny choice or under-document a critical one:</p>

<table>
<thead>
  <tr>
    <th>Criterion</th>
    <th>Y-Statement</th>
    <th>Nygard (2011)</th>
    <th>MADR (Markdown Any Decision Records)</th>
    <th>RFC / Design Doc (Lesson 2.5)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Typical length</strong></td>
    <td>1 paragraph (4–6 lines)</td>
    <td>0.5–1 page</td>
    <td>1–2 pages (modular sections)</td>
    <td>3–10 pages (deep exploration)</td>
  </tr>
  <tr>
    <td><strong>Decision drivers</strong></td>
    <td>1 phrase ("facing X")</td>
    <td>Blended into Context prose</td>
    <td><strong>Explicit bullet list</strong> tied to measurable quality scenarios</td>
    <td>Full problem analysis, metrics, and roll-out plan</td>
  </tr>
  <tr>
    <td><strong>Rejected alternatives</strong></td>
    <td>Named only ("neglected W")</td>
    <td>Optional — often forgotten</td>
    <td><strong>Mandatory</strong> with explicit <code>Good, because</code> &amp; <code>Bad, because</code></td>
    <td>Deep comparison matrix &amp; prototype benchmarks</td>
  </tr>
  <tr>
    <td><strong>Verification hook</strong></td>
    <td>None</td>
    <td>None</td>
    <td><strong><code>### Confirmation</code></strong> section linked to CI / fitness tests</td>
    <td>Rollout milestones, canary metrics (gradual rollout to a small user slice first), rollback plan</td>
  </tr>
  <tr>
    <td><strong>Best real-world use</strong></td>
    <td>PR summary for minor local choice</td>
    <td>Fast solo / small startup log</td>
    <td><strong>Primary team &amp; capstone ADR standard</strong></td>
    <td>High-controversy cross-team proposals <em>before</em> distilling into ADRs</td>
  </tr>
</tbody>
</table>

<p>Here is what a crisp <strong>Y-Statement</strong> looks like when a minor choice — such as prepending a <strong>UTF-8 BOM</strong> (the 3-byte file-header marker <code>&#92;uFEFF</code> that tells Microsoft Excel to decode a CSV file as UTF-8 instead of garbling Vietnamese diacritics) — does not warrant a full 2-page MADR file:</p>

<pre><code class="language-text"><span class="tok-comment">// Y-Statement inside a LabFlow Pull Request description (minor tactical decision)</span>
In the context of exporting lab-booking attendance sheets as CSV in LabFlow API,
facing occasional Vietnamese diacritic corruption when Lab Managers open CSV files in Microsoft Excel,
we decided to prepend a UTF-8 BOM (&#92;uFEFF) to generated CSV streams
and neglected building a full .xlsx binary exporter via ExcelJS,
to achieve zero-garbled Vietnamese text in Excel with zero extra npm dependencies,
accepting 3 extra bytes at the start of CSV files that automated CLI parsers must strip.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing an ADR for every trivial coding preference ("ADR Fatigue").</strong> If your team creates ADRs for "Use 2 spaces instead of 4 in Prettier," "Rename variable <code>userId</code> to <code>studentId</code>," or "Use <code>dayjs</code> instead of <code>date-fns</code> in one helper," your <code>docs/adr/</code> folder balloons to 150 noisy files in two months. Soon nobody reads any ADR — not even the critical ones. Apply the <strong>Architecturally Significant Decision (ASD) filter</strong> from <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Lesson 1.1</a>: write a full ADR only when a choice is <em>hard or expensive to reverse</em>, changes container/module boundaries, shifts a key quality attribute (latency, cost, reliability, security), or settles a recurring team debate.</p></div>

<h3>2. Recording rejected alternatives — the highest-value section of any ADR</h3>
<p>Imagine a hospital night shift. A patient’s chart does not merely say <em>"Administer Medicine B."</em> It explicitly records: <em>"Medicine A rejected — severe penicillin allergy; Medicine C rejected — conflicts with patient’s blood-pressure medication."</em> Why? Because three days later, a new doctor on rotation might look at Medicine B, think "Medicine A is cheaper and faster, let me switch!" — and harm the patient.</p>

<p>In software architecture, the <strong>Considered Options</strong> and <strong>Pros and Cons of Rejected Alternatives</strong> sections play that exact life-saving role. Recording <em>what you chose</em> without recording <em>what you rejected and why</em> leaves three expensive traps open:</p>
<ol>
  <li><strong>"Groundhog Day" debates:</strong> Every time a new backend developer joins the squad (or every semester a new student touches the repo), they propose the same shiny option ("Why aren’t we using Kafka / six microservices / MongoDB here?"). Without a dated record of why that option lost, the team burns another two-hour meeting re-arguing settled ground.</li>
  <li><strong>Hindsight Bias (evaluating past choices with today’s facts):</strong> When an old decision looks awkward a year later, teammates unfairly blame the original authors. Reading the recorded Decision Drivers ("4-student team, single 6 GB RAM VPS, 2-week MVP deadline") immediately clarifies that the decision was rational <em>given the constraints at that time</em> — and tells you clearly when those constraints have changed enough to supersede it.</li>
  <li><strong>Thesis defense &amp; interview armor:</strong> When an FPTU SEP490 committee member or senior interviewer asks <em>"Why didn’t you use Apache Kafka for LabFlow’s AI safety review queue?"</em>, a developer who wrote an honest MADR answers calmly with exact constraints (VPS RAM budget, low booking volume, existing Redis container) and names the exact threshold where Kafka <em>would</em> become worth adopting.</li>
</ol>

<p><strong>What if…</strong> two weeks before your SWP391/SEP490 final presentation, a teammate pushes a massive branch proposing to split LabFlow into six separate microservices because "every big tech company uses microservices"? Look at <code>chay/swarch-2-3-adr/labflow-adrs/docs/adr/20260910-split-into-six-microservices.md</code> (executed in Demo 1 &amp; Demo 2 below): instead of letting that argument disappear in a messy Discord thread, you record it as a formal <strong><code>rejected</code></strong> ADR documenting the exact drivers (4 part-time students, 1 VPS with 6 GB RAM, ACID booking + equipment reservation) and the revisit condition (more than 2 independent backend squads). Now the team moves forward cleanly — and you even earn bonus points from the thesis committee for mature architectural reasoning!</p>

<p>Compare a useless <strong>"Rubber-Stamp ADR"</strong> (written as marketing fluff) against an <strong>Honest Engineering MADR</strong>:</p>

<table>
<thead>
  <tr>
    <th>Check</th>
    <th>Weak "Rubber-Stamp" ADR (Avoid)</th>
    <th>Honest Engineering MADR (Use)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Options listed</strong></td>
    <td>Only 1 option ("Use Redis") — no real comparison.</td>
    <td>At least 2–3 serious options (e.g., Redis Queue + Worker vs. Kafka Cluster vs. Sync HTTP + Nginx timeout).</td>
  </tr>
  <tr>
    <td><strong>Downsides of chosen option</strong></td>
    <td>"Zero downsides, blazingly fast, industry standard."</td>
    <td>Explicit <code>Bad, because...</code> lines: UI needs <code>PENDING_SAFETY_REVIEW</code> eventual consistency; worker needs idempotent retry &amp; DLQ.</td>
  </tr>
  <tr>
    <td><strong>Fairness to rejected options</strong></td>
    <td>Strawman insults ("Kafka is terrible and useless").</td>
    <td>Acknowledges real strengths (<code>Good, because Kafka gives durable partitioned log replay</code>) before stating why it loses <em>under our constraints</em>.</td>
  </tr>
  <tr>
    <td><strong>Decision drivers</strong></td>
    <td>Missing or vague ("make app better").</td>
    <td>Concrete, testable drivers (eliminate Cloudflare ~100–125s <code>524</code>; p95 <code>POST /api/bookings</code> &lt; 400 ms; fit inside 6 GB VPS).</td>
  </tr>
  <tr>
    <td><strong>Verification / Confirmation</strong></td>
    <td>None — nobody checks if code matches the ADR.</td>
    <td><code>### Confirmation</code> names exact integration test, Structurizr Dynamic view, or CI fitness function.</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Justification Theater" (writing a biased ADR AFTER coding just to check a box).</strong> Many teams write an ADR only after the code is already merged, cherry-picking arguments to glorify the library they already installed and inventing fake strawman flaws for alternatives they never seriously investigated. Reviewers immediately smell the bias — and worse, you lose the whole point of an ADR, which is to <em>expose hidden trade-offs while changing direction is still cheap</em>. Draft the ADR as <code>status: proposed</code> <strong>before</strong> writing heavy production code, and force yourself to write at least one genuine <code>Good, because</code> and at least one honest <code>Bad, because</code> under <strong>every</strong> <code>### &lt;Option&gt;</code> subsection — both chosen and rejected (enforced per option automatically by Rule 6 in Demo 2 &amp; Demo 4!).</p></div>

<h3>3. ADR lifecycle and append-only immutability</h3>
<p>Think of an <strong>accounting ledger</strong> at a bank. If an accountant booked a 5,000,000 VND expense in July and later discovered the supplier refunded it in August, the accountant is strictly forbidden from ripping out July’s page or painting over the number with correction fluid. Instead, they append a new August entry referencing July’s entry so auditors can reconstruct the full financial truth at any point in history.</p>

<p>An ADR log follows the exact same <strong>append-only immutability</strong> discipline. Every ADR moves through five well-defined lifecycle states — only <code>proposed</code> is freely editable; once an ADR reaches any finalized state (<code>accepted</code>, <code>rejected</code>, <code>superseded</code>, or <code>deprecated</code>), <strong>all of its body content sections</strong> (<code>Context</code>, <code>Decision Drivers</code>, <code>Considered Options</code>, <code>Decision Outcome</code>, and <code>Pros and Cons</code>) are frozen:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">State 1</span><span class="lz-t"><code>proposed</code> (Mutable Draft)</span><span class="lz-d">Opened in a Pull Request for async review. The <em>only</em> state where you may freely edit wording, options, and pros/cons based on teammate feedback.</span></div>
  <div class="lz-step"><span class="lz-k">State 2A</span><span class="lz-t"><code>accepted</code> (Immutable Law)</span><span class="lz-d">Decision agreed and merged to <code>main</code>. From this moment, every body section is <strong>frozen</strong> — it may only move forward to <code>superseded</code> (paired with a new ADR) or <code>deprecated</code>.</span></div>
  <div class="lz-step"><span class="lz-k">State 2B</span><span class="lz-t"><code>rejected</code> (Terminal Archive)</span><span class="lz-d">Proposal declined (e.g., splitting LabFlow into 6 microservices). Frozen permanently in Git — cannot be edited or reverted back to <code>proposed</code>; write a new ADR if constraints change.</span></div>
  <div class="lz-step"><span class="lz-k">State 3A</span><span class="lz-t"><code>superseded</code> (Terminal Replaced)</span><span class="lz-d">Circumstances changed. You write a <strong>new</strong> <code>accepted</code> ADR with <code>supersedes: &lt;old-id&gt;</code> and update ONLY the old ADR’s metadata to <code>status: superseded</code> + <code>superseded-by: &lt;new-id&gt;</code>, leaving its entire historical body untouched.</span></div>
  <div class="lz-step"><span class="lz-k">State 3B</span><span class="lz-t"><code>deprecated</code> (Terminal Retired)</span><span class="lz-d">The subsystem or feature itself was deleted (no replacement needed). Keep the file frozen and archived with its status updated to <code>deprecated</code>.</span></div>
</div>

<p>Notice the golden rule of <strong>bidirectional linking</strong> when superseding an old decision: if ADR A changes to <code>status: superseded</code> with <code>superseded-by: B</code>, then ADR B <em>must</em> exist in the exact same Pull Request with <code>supersedes: A</code> (note that <code>supersedes</code> and <code>superseded-by</code> are custom YAML frontmatter keys used by LabFlow’s CI scripts — Section 4 compares them with vanilla MADR 4.0 and <code>Log4brains</code>). One-way links create "orphan" history — a reader landing on July’s old ADR would never notice it was replaced in August and might still code against the obsolete rule! Demo 2 and Demo 3 enforce bidirectional lineage and full-body immutability automatically.</p>

<div class="note-ct"><p><strong>Real decision evolution on <code>cuongthai.com</code> (why append-only superseding matters in production):</strong> Look at how deployment architecture on <code>cuongthai.com</code> actually evolved through real incidents rather than theory:</p>
<ul>
  <li><strong>Early decision (later <code>superseded</code>):</strong> Build Docker images directly on the single 6 GB RAM VPS and auto-deploy via GitHub Actions on every push to <code>main</code>. Why it looked reasonable initially: zero local build steps and fast solo iteration.</li>
  <li><strong>Real incidents that broke the original assumptions:</strong> Building on the VPS caused the OS to kill parallel builds for running out of RAM (<code>exit 137</code>) while build cache swelled to <strong>7.6 GB</strong> on the same disk hosting PostgreSQL (and on <strong>18/08/2026</strong> a Next.js build died with <code>no space left on device</code> at 1.8 GB free). Meanwhile, on <strong>03/07/2026</strong> two push-triggered deploys raced each other so the feed returned <code>500</code> (database schema lagged behind the new container image), and on <strong>06/07/2026</strong> another race killed the backend container (<code>Exited (137)</code>) leaving an orphan container behind.</li>
  <li><strong>Superseding decision (<code>accepted</code>):</strong> Build Docker images on the home machine (12 cores / 31 GB RAM), push to the registry, and have the VPS only pull and swap containers via a <strong>single manual deploy script</strong> with a fixed sequence and post-deploy smoke-test (blocking <code>404</code> on core GET routes after the <code>02/07/2026</code> missing <code>/api/v1/gifs</code> incident). After <strong>23/09/2026</strong> (when pushing live <code>HEAD</code> leaked 26 undeployed commits), the script was further hardened to pin the exact commit SHA at deploy start.</li>
</ul>
<p>If you had simply <em>deleted</em> or silently overwritten the first ADR, a future collaborator (or future you!) would wonder "Why aren’t we using auto-deploy on push like every tutorial?" Keeping the superseded ADR linked to the new one preserves the hard-won operational scars forever.</p></div>

<p><strong>Security &amp; bad-actor perspective (what attackers look for in leaked ADR logs):</strong> ADRs are written in plain English and often explain <em>everything</em> an attacker dreams of knowing: your exact internal topology, private IP subnets (<code>10.0.14.22</code>), database connection strings, third-party API providers, rate-limit thresholds, and known architectural weaknesses (such as "we postponed rate limiting on endpoint X until Q3"). If a team carelessly publishes a <code>Log4brains</code> static portal to <strong>public GitHub Pages</strong> for a private company product — or commits real tokens/credentials inside an ADR example — they hand attackers a pre-digested reconnaissance map. <strong>Defenses:</strong> (1) never write real IP addresses, credentials, passwords, or vendor keys in ADRs (use logical names like <code>Primary Database</code> or <code>&lt;R2_BUCKET&gt;</code>); (2) deploy internal ADR sites strictly behind company SSO / private intranet; (3) run an automated CI secret &amp; private-IP scanner on <code>docs/adr/</code> on every Pull Request (demonstrated in Demo 2 &amp; Demo 3).</p>

<h3>4. Reviewing ADRs in Pull Requests — and a complete LabFlow MADR template</h3>
<p>An ADR that nobody reviews is just a personal diary. Treating an ADR like source code — opening a dedicated Pull Request while it is still <code>proposed</code> — turns architecture governance into a fast, asynchronous engineering habit instead of a dreaded two-hour committee meeting:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open a dedicated "ADR PR" with <code>status: proposed</code> BEFORE heavy coding</div><div class="lz-nsub">Keep the ADR in its own focused PR (or first commit) so reviewers debate the architectural direction in 60 lines of Markdown — not buried inside a 45-file feature PR where it is too late to pivot.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Run automated CI quality, lineage &amp; security checks</div><div class="lz-nsub">Before humans even read a line, CI rejects missing Decision Drivers, single-option bias, missing honest cons, broken <code>supersedes</code> links, silent edits to old <code>accepted</code> ADRs, or leaked private IPs/secrets.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Async peer review against the 6-point ADR Review Checklist</div><div class="lz-nsub">Reviewers challenge assumptions, ask "what happens under failure / 10x load?", suggest missing alternatives, and verify whether a <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">quality attribute scenario</a> is violated.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Timebox debate &amp; finalize status (<code>accepted</code> or <code>rejected</code>)</div><div class="lz-nsub">Typical team SLA: 48–72 hours for async comments. If consensus stalls on a high-stakes cross-team change, escalate to a full RFC (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Lesson 2.5</a>) or apply the <strong>Advice Process</strong> (the decision owner makes the final call after actively seeking input from domain experts and everyone directly affected — covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Lesson 12.2</a>). Record the final approvers in <code>decision-makers</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Merge to <code>main</code> &amp; auto-update index / internal knowledge base</div><div class="lz-nsub">Regenerate <code>docs/adr/README.md</code> (or run <code>log4brains build</code> in CI) and reference the ADR ID inside key code adapters and C4 <code>workspace.dsl</code>.</div></div></div>
</div>

<p><strong>The 6-Point ADR Review Checklist (use this on every PR at work or in SWP391):</strong></p>
<ol>
  <li><strong>Problem before solution:</strong> Does the Context state the concrete problem and constraints <em>without</em> sneaking the chosen solution into the problem statement?</li>
  <li><strong>Measurable drivers:</strong> Are Decision Drivers specific (e.g., "eliminate ~100–125s Cloudflare 524 timeout; stay under 6 GB VPS RAM") rather than buzzwords ("fast, scalable, clean")?</li>
  <li><strong>Real alternatives:</strong> Are at least 2–3 viable options compared fairly, including "do nothing / keep current design"?</li>
  <li><strong>Honest downsides:</strong> Does the chosen option list at least one concrete <code>Bad, because...</code> consequence and how the team will live with it?</li>
  <li><strong>Verification hook:</strong> Does <code>### Confirmation</code> state <em>how</em> we will verify compliance (integration test, ArchUnit/Node fitness function, load test, or monitoring metric)?</li>
  <li><strong>Lifecycle &amp; security hygiene:</strong> If this changes an earlier accepted decision, is the old ADR cleanly marked <code>superseded</code> with bidirectional links — and are there zero internal IPs, passwords, or API tokens?</li>
</ol>

<p>Below is a <strong>complete, production-ready MADR file</strong> from LabFlow AI (<code>chay/swarch-2-3-adr/labflow-adrs/docs/adr/20260815-async-redis-ai-safety-queue.md</code>) demonstrating how a real superseding ADR looks in full — copy this structure straight into your own repository:</p>

<pre><code class="language-text">---
status: accepted
date: 2026-08-15
decision-makers: Cuong (Tech Lead), Minh (Backend Dev)
consulted: Frontend Dev, Lab Manager
informed: Full LabFlow Team
supersedes: 20260701-sync-ai-safety-review
---

# 20260815 — Offload AI Lab-Safety Review to Redis Queue and Background Worker

## Context and Problem Statement

After expanding LabFlow AI safety checklists to multi-step electronics experiments, LLM Gateway calls
with fallback retries occasionally exceeded Cloudflare&#39;s ~100-125 second proxy cutoff (&#96;524&#96; error),
causing students to retry and submit duplicate bookings. We must revisit &#96;20260701-sync-ai-safety-review&#96;.

## Decision Drivers

* Eliminate Cloudflare &#96;524&#96; timeouts on &#96;POST /api/bookings&#96; even when LLM fallback triggers.
* Keep &#96;POST /api/bookings&#96; p95 response time under 400 ms (booking saved in &#96;PENDING_SAFETY_REVIEW&#96; state).
* Stay within the single 6 GB RAM VPS budget without adding Kafka or RabbitMQ.

## Considered Options

* **Option 1: Asynchronous job queue on existing Redis 7 + Node.js AI Safety Worker (&#96;202 Accepted&#96;)**
* **Option 2: Add Apache Kafka cluster for AI safety review jobs**
* **Option 3: Keep synchronous HTTP and increase Nginx timeout only**

## Decision Outcome

Chosen option: **Option 1: Asynchronous job queue on existing Redis 7 + Node.js AI Safety Worker**,
because Redis is already running on the VPS, decoupling eliminates &#96;524&#96; proxy timeouts, and the
booking row is saved first with an explicit pending state.

### Consequences

* Good, because &#96;POST /api/bookings&#96; p95 stays under 400 ms and students no longer trigger duplicate bookings on Cloudflare &#96;524&#96; timeouts.
* Bad, because the UI must handle eventual consistency (&#96;PENDING_SAFETY_REVIEW&#96; badge + status polling/SSE) and the worker requires idempotent retries plus a dead-letter queue.
* Neutral, because safety-check completion timestamps move from the HTTP access log to worker job telemetry.

### Confirmation

Confirmed by LabFlow integration tests verifying &#96;POST /api/bookings&#96; returns &#96;202 Accepted&#96; without
waiting for LLM calls, plus Structurizr &#96;workspace.dsl&#96; Dynamic view (&#96;BookingAsyncAiFlow&#96;) and CI
diagram check (&#96;ADR-0014&#96;).

## Pros and Cons of the Options

### Option 1: Asynchronous job queue on existing Redis 7 + Node.js AI Safety Worker

* Good, because &#96;POST /api/bookings&#96; returns fast and never trips Cloudflare&#39;s ~100-125s &#96;524&#96; timeout.
* Good, because reuses existing Redis 7 container and fits comfortably inside 6 GB RAM.
* Bad, because frontend must render a &#96;PENDING_SAFETY_REVIEW&#96; badge and poll/subscribe for the final result.
* Bad, because worker crashes require idempotent job handling and dead-letter tracking.

### Option 2: Add Apache Kafka cluster for AI safety review jobs

* Good, because Kafka provides durable partitioned log replay at very high throughput.
* Bad, because running Kafka brokers on a single 6 GB RAM VPS starves PostgreSQL and Next.js and adds
  heavy operational overhead for low booking volume (rejected).

### Option 3: Keep synchronous HTTP and increase Nginx timeout only

* Good, because zero code change in frontend or backend.
* Bad, because Cloudflare&#39;s upstream proxy cutoff (~100-125s) cannot be overridden by Nginx config alone,
  so &#96;524&#96; errors continue (rejected).</code></pre>

<p><strong>Understanding the MADR frontmatter roles &amp; official MADR 4.0 sections:</strong></p>
<ul>
  <li><strong>RACI stakeholder fields in YAML frontmatter:</strong> <code>decision-makers</code> are the accountable approvers who sign off on the final choice; <code>consulted</code> are domain experts and directly affected teammates engaged in <em>two-way discussion before</em> the decision is finalized; <code>informed</code> are wider stakeholders notified <em>one-way after</em> the decision is merged (kept in the loop without blocking approval).</li>
  <li><strong>Standard <code>### Consequences</code> &amp; <code>* Neutral, because...</code>:</strong> Official MADR 4.0 places a <code>### Consequences</code> subsection under <code>## Decision Outcome</code> summarizing the net effects of the chosen option alongside <code>### Confirmation</code>, and supports optional <code>* Neutral, because...</code> bullets for objective side effects that are neither strictly positive nor negative (e.g., shifting logs from HTTP to worker telemetry). Knowing both keeps your files aligned when generating templates from <code>adr.github.io/madr</code>.</li>
  <li><strong>MADR 4.0 YAML frontmatter + custom CI keys vs. <code>Log4brains</code> (MADR 2.1.2 bullet metadata):</strong> Notice that LabFlow’s 5 ADRs use <strong>MADR 4.0 YAML frontmatter</strong> (<code>--- ... ---</code>) plus two repo-specific keys (<code>supersedes</code> and <code>superseded-by</code>) so our Node.js/Java CI scripts can parse bidirectional lineage deterministically (vanilla MADR 4.0 writes <code>status: "superseded by ..."</code> instead). By contrast, the <strong><code>Log4brains</code> CLI</strong> (<code>thomvaill/log4brains</code>) is based on <strong>MADR 2.1.2</strong> (+ patches) and parses metadata from a <strong>bullet list immediately under <code># Title</code></strong> — it does <em>not</em> parse MADR 3/4 YAML frontmatter, and it adds a <code>draft</code> status for early work-in-progress:</li>
</ul>

<pre><code class="language-text"><span class="tok-comment">// Metadata header parsed natively by the Log4brains CLI (MADR 2.1.2 bullet format — NOT YAML frontmatter)</span>
# Offload AI Lab-Safety Review to Redis Queue and Background Worker

- Status: accepted  &lt;!-- draft | proposed | accepted | rejected | deprecated | superseded by [slug](slug.md) --&gt;
- Deciders: Cuong (Tech Lead), Minh (Backend Dev)
- Date: 2026-08-15
- Tags: backend, redis, ai-safety</code></pre>

<h3>5. Tooling and searchable knowledge bases: Log4brains, adr-tools, and Structurizr</h3>
<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Lesson 0.3</a>, you saw the starter CLI commands for <code>adr-tools</code> and <code>log4brains</code>. Now let us look deeper at <strong>why multi-developer Node.js and monorepo teams love Log4brains</strong> — and how it solves two pain points that plain <code>adr-tools</code> hits at scale:</p>
<ol>
  <li><strong>Eliminating Git filename collisions with date prefixes (<code>YYYYMMDD-slug.md</code>):</strong> With classic <code>adr-tools</code> sequential numbering (<code>0014-...</code>, <code>0015-...</code>), if Minh opens PR #41 creating <code>0015-mqtt-telemetry.md</code> and Linh opens PR #42 on the same day creating <code>0015-r2-sandbox.md</code>, both PRs claim number <code>0015</code> — forcing manual renumbering and broken cross-references at merge time. <strong>Log4brains</strong> prefixes filenames by date (<code>20261128-mqtt-broker-for-esp32-telemetry.md</code>), so parallel branches virtually never collide.</li>
  <li><strong>Monorepo multi-package decision aggregation + searchable static portal:</strong> Using a single <code>.log4brains.yml</code> at the repo root, Log4brains scans both global system ADRs (<code>./docs/adr</code>) and package-level ADRs (<code>./apps/api/docs/adr</code>, <code>./apps/web/docs/adr</code>), then builds a static web UI with chronological timeline, status badges (<code>Draft</code>, <code>Proposed</code>, <code>Accepted</code>, <code>Superseded</code>, <code>Rejected</code>, <code>Deprecated</code>), and instant full-text search so PMs, QA, and onboarding engineers can browse decisions without cloning Git. <em>Format reminder:</em> because the <code>log4brains</code> CLI parses MADR 2.1.2 bullet metadata rather than MADR 3/4 YAML frontmatter, teams adopting <code>log4brains</code> directly should either write in that bullet format (via <code>log4brains adr new</code>) or run a small YAML-to-bullet conversion step before <code>log4brains build</code>.</li>
</ol>

<p>Here is the exact <code>.log4brains.yml</code> stored in <code>chay/swarch-2-3-adr/labflow-adrs/.log4brains.yml</code> (with matching <code>./apps/api/docs/adr/</code> and <code>./apps/web/docs/adr/</code> directories present in the demo workspace) and the typical CLI build step <em>(the <code>npx log4brains</code> commands below are illustrative and not executed in this lesson’s sandbox because no external npm packages are installed; Demo 1 executes a pure Node.js index-building and timeline graph engine over our MADR 4.0 YAML files)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/swarch-2-3-adr/labflow-adrs/.log4brains.yml (multi-package monorepo setup)</span>
project:
  name: LabFlow AI
  tz: Asia/Ho_Chi_Minh
  adrFolder: ./docs/adr
  packages:
    - name: labflow-api
      path: ./apps/api
      adrFolder: ./apps/api/docs/adr
    - name: labflow-web
      path: ./apps/web
      adrFolder: ./apps/web/docs/adr</code></pre>

<p><strong>Monorepo boundary rule (root <code>./docs/adr</code> vs. package <code>./apps/&lt;pkg&gt;/docs/adr</code>):</strong> Place <strong>cross-package or shared-infrastructure decisions</strong> in the root <code>./docs/adr</code> (e.g., database engine, async Redis queue spanning API + Worker + Web UI, authentication strategy, VPS deployment topology, or repo-wide ADR rules). Place decisions <strong>strictly encapsulated inside a single container or module</strong> — whose consequences do not leak across external API contracts — inside that package’s own <code>adrFolder</code> (e.g., choosing Zod vs. Valibot inside <code>./apps/api/docs/adr</code>, or choosing TanStack Query vs. SWR inside <code>./apps/web/docs/adr</code>).</p>

<pre><code class="language-bash"><span class="tok-comment"># Illustrative Log4brains workflow on your local machine / CI (uses MADR 2.1.2 bullet metadata; requires npm package)</span>
npx log4brains adr new "Use MQTT broker for ESP32 telemetry"   <span class="tok-comment"># creates docs/adr/YYYYMMDD-use-mqtt-broker-...md</span>
npx log4brains preview                                         <span class="tok-comment"># local live preview with hot reload</span>
npx log4brains build --out ./dist-adr                          <span class="tok-comment"># static site -&gt; deploy to INTERNAL intranet only</span></code></pre>

<p>Compare the four main ADR tooling strategies so you pick the cleanest fit for your team:</p>

<table>
<thead>
  <tr>
    <th>Tooling Option</th>
    <th>Naming Format</th>
    <th>Strengths</th>
    <th>Limitations</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Plain Markdown + Node/Java CI script (Demos 1–4)</strong></td>
    <td><code>YYYYMMDD-slug.md</code> or <code>NNNN-slug.md</code></td>
    <td>Zero third-party dependencies, full MADR 4.0 YAML + custom <code>supersedes</code>/<code>superseded-by</code> keys, 100% custom CI rules (immutability + secret scan + per-option honest-con linter).</td>
    <td>No built-in interactive web UI unless paired with an ADR portal or static docs site.</td>
  </tr>
  <tr>
    <td><strong><code>adr-tools</code> (Nat Pryce, Bash CLI)</strong></td>
    <td><code>0001-slug.md</code></td>
    <td>Battle-tested, lightweight shell scripts; <code>adr new -s 2</code> updates status links automatically.</td>
    <td>Sequential numbers collide on parallel branches; defaults to Nygard template (must customize for MADR).</td>
  </tr>
  <tr>
    <td><strong><code>Log4brains</code> (Node.js CLI + Static UI)</strong></td>
    <td><code>YYYYMMDD-slug.md</code></td>
    <td>Conflict-free date prefixes, monorepo <code>packages</code> aggregation, searchable static timeline web UI with <code>draft</code> status support.</td>
    <td>Parses MADR 2.1.2 bullet metadata (<code>- Status:</code>, <code>- Deciders:</code>, <code>- Date:</code>), NOT MADR 3/4 YAML frontmatter; requires Node.js build and private hosting for proprietary repos.</td>
  </tr>
  <tr>
    <td><strong>Structurizr ADRs (<code>!adrs &lt;rel-path&gt; madr</code> or <code>log4brains</code> in DSL)</strong></td>
    <td>Depends on importer type (<code>adrtools</code> default, <code>madr</code>, <code>log4brains</code>, or custom FQN)</td>
    <td>Displays ADRs right beside your C4 diagrams inside the same Structurizr workspace (from Lesson 2.2).</td>
    <td>Omitting <code>[type]</code> defaults to <code>adrtools</code> (<code>AdrToolsDecisionImporter</code>, incompatible with MADR/Log4brains); <code>&lt;path&gt;</code> is relative to <code>workspace.dsl</code> and forbids <code>../</code> traversal, so <code>workspace.dsl</code> must sit in a direct parent directory (e.g., <code>docs/workspace.dsl</code> using <code>!adrs adr madr</code>, or a custom importer FQN for custom YAML keys).</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Deploying a private project’s <code>Log4brains</code> build to public GitHub Pages, or letting <code>docs/adr/README.md</code> rot.</strong> Two classic mistakes happen right after adopting ADR tooling: (1) an engineer enables free public GitHub Pages for <code>log4brains build</code> on a private startup or outsourcing repo, accidentally exposing the company’s entire architectural decision history to Google search; and (2) developers add new ADR files directly in VS Code without regenerating <code>docs/adr/README.md</code>, so newcomers see an outdated index and miss critical <code>superseded</code> warnings. Always host private ADR portals behind authentication (or keep them as private CI Artifacts / GitHub Enterprise Pages), and enforce SHA-256 index freshness in CI (Demo 3, Gate 5).</p></div>

<h3>6. Run it yourself: 4 runnable ADR governance demos (TypeScript/Node.js &amp; Java 21 / Spring Boot)</h3>
<p>Every concept above is only real when your repository enforces it automatically. In <code>chay/swarch-2-3-adr/</code>, we created a realistic LabFlow AI decision log (<code>labflow-adrs/docs/adr/</code> — 5 MADR files spanning <code>superseded</code>, <code>accepted</code>, <code>rejected</code>, and <code>proposed</code>) plus two deliberately flawed drafts in <code>bad-adrs/</code>. All four outputs below were executed live on the authoring machine (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong> — timings on your machine will differ). On Node 22 LTS, Node runs erasable TypeScript files directly from <strong>Node 22.18+</strong> (on earlier Node 22.x releases, pass <code>node --experimental-strip-types ...</code>).</p>

<h4>Demo 1 — Build the ADR Lifecycle &amp; Lineage Graph and Auto-Generate <code>docs/adr/README.md</code></h4>
<p><code>01-adr-lifecycle-graph.ts</code> parses every MADR file in <code>labflow-adrs/docs/adr/</code>, tallies lifecycle states, traces bidirectional superseding chains (<code>20260701-sync-ai-safety-review ==&gt; 20260815-async-redis-ai-safety-queue</code>), and writes a deterministic <code>README.md</code> index with a 12-character SHA-256 fingerprint:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-2-3-adr/01-adr-lifecycle-graph.ts</span>
const records = loadAdrDirectory(ADR_DIR);
const chains = records.filter((r) =&gt; r.supersedes);
for (const c of chains) {
  console.log(&#96;  &#36;{c.supersedes} (superseded) ==&gt; &#36;{c.id} (&#36;{c.status})&#96;);
}
const indexMd = generateAdrIndexMarkdown(records);
fs.writeFileSync(INDEX_PATH, indexMd, &#39;utf8&#39;);
console.log(&#96;&#92;n--- Auto-Generated Index: docs/adr/README.md (sha256=&#36;{sha256Short(indexMd)}) ---&#96;);</code></pre>

<pre><code class="language-bash">node chay/swarch-2-3-adr/01-adr-lifecycle-graph.ts</code></pre>

<div class="out">=== LABFLOW AI — ADR LIFECYCLE &amp; LINEAGE GRAPH ===
Source folder: labflow-adrs/docs/adr (5 ADRs parsed)
Status breakdown: accepted=2, proposed=1, rejected=1, superseded=1, deprecated=0

--- Chronological Decision Timeline ---
  2026-07-01 [SUPERSEDED] 20260701-sync-ai-safety-review
             Title: 20260701 — Run AI Lab-Safety Review Synchronously Inside Booking HTTP Request
             --&gt; superseded-by: 20260815-async-redis-ai-safety-queue
  2026-08-15 [ACCEPTED  ] 20260815-async-redis-ai-safety-queue
             Title: 20260815 — Offload AI Lab-Safety Review to Redis Queue and Background Worker
             &lt;-- supersedes:    20260701-sync-ai-safety-review
  2026-09-10 [REJECTED  ] 20260910-split-into-six-microservices
             Title: 20260910 — Split LabFlow MVP into Six Independent Microservices
  2026-11-28 [PROPOSED  ] 20261128-mqtt-broker-for-esp32-telemetry
             Title: 20261128 — Switch ESP32 Lab Telemetry Ingestion from HTTP Polling to MQTT Broker
  2026-12-02 [ACCEPTED  ] 20261202-madr-and-adr-lifecycle
             Title: 20261202 — Standardize LabFlow Architecture Decisions on MADR 4.0, Immutable Lifecycle, and Date-Prefixed Naming

--- Superseding Chains (Immutable History Evolution) ---
  20260701-sync-ai-safety-review (superseded) ==&gt; 20260815-async-redis-ai-safety-queue (accepted)

--- Auto-Generated Index: docs/adr/README.md (sha256=ce5af0ea5073) ---
# LabFlow AI — Architecture Decision Log (Auto-Generated)

&gt; Do not edit manually. Regenerate via &#96;node chay/swarch-2-3-adr/01-adr-lifecycle-graph.ts&#96;.

| ID | Date | Status | Title | Lineage |
|---|---|---|---|---|
| [20260701-sync-ai-safety-review](./20260701-sync-ai-safety-review.md) | 2026-07-01 | &#96;superseded&#96; | 20260701 — Run AI Lab-Safety Review Synchronously Inside Booking HTTP Request | superseded by &#96;20260815-async-redis-ai-safety-queue&#96; |
| [20260815-async-redis-ai-safety-queue](./20260815-async-redis-ai-safety-queue.md) | 2026-08-15 | &#96;accepted&#96; | 20260815 — Offload AI Lab-Safety Review to Redis Queue and Background Worker | supersedes &#96;20260701-sync-ai-safety-review&#96; |
| [20260910-split-into-six-microservices](./20260910-split-into-six-microservices.md) | 2026-09-10 | &#96;rejected&#96; | 20260910 — Split LabFlow MVP into Six Independent Microservices | — |
| [20261128-mqtt-broker-for-esp32-telemetry](./20261128-mqtt-broker-for-esp32-telemetry.md) | 2026-11-28 | &#96;proposed&#96; | 20261128 — Switch ESP32 Lab Telemetry Ingestion from HTTP Polling to MQTT Broker | — |
| [20261202-madr-and-adr-lifecycle](./20261202-madr-and-adr-lifecycle.md) | 2026-12-02 | &#96;accepted&#96; | 20261202 — Standardize LabFlow Architecture Decisions on MADR 4.0, Immutable Lifecycle, and Date-Prefixed Naming | — |</div>

<h4>Demo 2 — Run the 8-Rule MADR Quality &amp; Security Linter (Catching Rubber-Stamp &amp; Leaked Secrets)</h4>
<p><code>02-madr-quality-and-security-linter.ts</code> audits both <code>bad-adrs/</code> (two defective drafts: an orphan <code>superseded</code> file and a rubber-stamp Redis draft leaking an internal IP, DB password URI, and API token) and LabFlow’s clean production ADRs. Notice how Rule 6 splits <code>## Pros and Cons of the Options</code> by every <code>### &lt;Option&gt;</code> subsection so a biased ADR cannot hide zero downsides on Option 1 behind two cons dumped onto Option 2:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Per-option anti-rubber-stamp &amp; security rules from chay/swarch-2-3-adr/lib/adr-engine.ts</span>
const prosCons = r.sections.get(&#39;pros and cons of the options&#39;) ?? &#39;&#39;;
const optionBlocks = extractOptionProsCons(prosCons);
for (const opt of optionBlocks) {
  if (opt.goodCount &lt; 1 || opt.badCount &lt; 1) {
    issues.push({ file: r.fileName, rule: &#39;MISSING_HONEST_CONS&#39;, severity: &#39;ERROR&#39;,
      message: &#96;Option "&#36;{opt.option}" has &#36;{opt.goodCount} "Good, because" and &#36;{opt.badCount} "Bad, because"; each option needs &gt;=1 Good and &gt;=1 Bad&#96; });
  }
}
if (/&#92;b(?:postgres|postgresql|mysql|mongodb|redis):&#92;/&#92;/[^&#92;/&#92;s:@]+:[^&#92;/&#92;s@]+@/i.test(r.rawContent)) {
  issues.push({ file: r.fileName, rule: &#39;SECURITY_DB_CREDENTIALS&#39;, severity: &#39;ERROR&#39;,
    message: &#39;Connection string with embedded password found in ADR text&#39; });
}</code></pre>

<pre><code class="language-bash">node chay/swarch-2-3-adr/02-madr-quality-and-security-linter.ts</code></pre>

<div class="out">=== MADR QUALITY &amp; SECURITY AUDIT: Defective Drafts (bad-adrs/) ===
Scanned 2 ADR file(s) across 8 governance &amp; security rules.
Result: FAIL (13 issues found):
  01. [ORPHAN_SUPERSEDED] 20260705-orphan-superseded.md: Status is "superseded" but frontmatter "superseded-by" is missing
  02. [FILENAME_CONVENTION] bad-redis-no-date.md: Expected YYYYMMDD-kebab-case.md (conflict-free date prefix), got "bad-redis-no-date.md"
  03. [INVALID_STATUS] bad-redis-no-date.md: Status "approved-by-boss" is not in [proposed, accepted, rejected, deprecated, superseded]
  04. [MISSING_DECISION_MAKERS] bad-redis-no-date.md: Frontmatter "decision-makers" is missing (no accountable reviewer/owner)
  05. [BROKEN_SUPERSEDED_BY] bad-redis-no-date.md: Frontmatter "superseded-by: 20261099-missing-target-adr" points to a non-existent ADR
  06. [MISSING_DECISION_DRIVERS] bad-redis-no-date.md: Missing "## Decision Drivers" with measurable criteria/constraints
  07. [TOO_FEW_OPTIONS] bad-redis-no-date.md: Found 1 considered option(s); need at least 2 real alternatives to show trade-offs
  08. [MISSING_HONEST_CONS] bad-redis-no-date.md: Found 1 "### &lt;Option&gt;" subsection(s) in Pros and Cons; need at least 2 options evaluated fairly
  09. [MISSING_HONEST_CONS] bad-redis-no-date.md: Option "Option 1: Redis" has 2 "Good, because" and 0 "Bad, because"; each option needs &gt;=1 Good and &gt;=1 Bad
  10. [MISSING_CONFIRMATION] bad-redis-no-date.md: Missing "### Confirmation" section explaining how CI/tests/metrics verify compliance
  11. [SECURITY_PRIVATE_IP] bad-redis-no-date.md: Private IPv4 address leaked in ADR text (never publish internal topology IPs)
  12. [SECURITY_SECRET_TOKEN] bad-redis-no-date.md: API key or credential token pattern leaked in ADR text
  13. [SECURITY_DB_CREDENTIALS] bad-redis-no-date.md: Connection string with embedded password found in ADR text

=== MADR QUALITY &amp; SECURITY AUDIT: LabFlow AI Production ADRs (labflow-adrs/docs/adr/) ===
Scanned 5 ADR file(s) across 8 governance &amp; security rules.
Result: PASS (0 issues) — ready for PR merge &amp; internal ADR portal build.</div>

<h4>Demo 3 — Enforce Append-Only Immutability &amp; Index Freshness in CI with <code>node:test</code></h4>
<p>In real repositories, someone will eventually try to "save time" by editing an already-finalized ADR’s Context, Decision Drivers, or Decision Outcome in place — or reverting a <code>rejected</code>/<code>superseded</code> ADR — instead of writing a new ADR. <code>03-adr-ci-immutability-gate.test.ts</code> runs five automated CI gates using built-in <code>node:test</code>: (1) hashes <em>every</em> body section to block silent edits on <code>accepted</code> ADRs; (2) freezes terminal ADRs (<code>rejected</code>, <code>superseded</code>, <code>deprecated</code>) against both edits and backward transitions; (3) allows legitimate forward transitions (<code>accepted -&gt; superseded</code> paired with a replacement ADR, or <code>accepted -&gt; deprecated</code>) with the full body intact; (4) audits all 5 LabFlow ADRs and proves Rule 6 catches a biased 2-option ADR; and (5) verifies that <code>docs/adr/README.md</code> matches the exact generated SHA-256:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-2-3-adr/03-adr-ci-immutability-gate.test.ts</span>
test(&#39;CI Gate 1: blocks silent rewrite of ANY section (Outcome, Context, Drivers, Pros/Cons) on Accepted ADR&#39;, () =&gt; {
  const original = parseAdrFile(path.join(ADR_DIR, &#39;20260815-async-redis-ai-safety-queue.md&#39;));
  const tamperedContext: AdrRecord = { ...original, sections: new Map(original.sections) };
  tamperedContext.sections.set(
    &#39;context and problem statement&#39;,
    &#39;Silently altered historical context to hide earlier Cloudflare 524 timeouts.&#39;
  );
  const verdict = checkAdrPrImmutability(original, tamperedContext, []);
  assert.equal(verdict.allowed, false);
  assert.match(verdict.reason, /IMMUTABILITY_VIOLATION/);
});</code></pre>

<pre><code class="language-bash">node --no-warnings --test --test-reporter=spec chay/swarch-2-3-adr/03-adr-ci-immutability-gate.test.ts</code></pre>

<div class="out">✔ CI Gate 1: blocks silent rewrite of ANY section (Outcome, Context, Drivers, Pros/Cons) on Accepted ADR (1.467292ms)
✔ CI Gate 2: freezes terminal ADRs (rejected/superseded/deprecated) against edits or backward transitions (0.620209ms)
✔ CI Gate 3: permits Accepted -&gt; Superseded (paired) and Accepted -&gt; Deprecated with full body intact (0.304834ms)
✔ CI Gate 4: LabFlow ADRs pass 8-rule audit and Rule 6 catches biased per-option Pros/Cons (2.5695ms)
✔ CI Gate 5: docs/adr/README.md index matches generated SHA-256 (zero drift) (0.449291ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 108.126417</div>

<h4>Demo 4 — Pure Java 21 ADR Lifecycle Auditor (+ On the Spring Boot Side)</h4>
<p>Java/Spring Boot backends can enforce the exact same ADR governance (filename convention, valid statuses, bidirectional <code>supersedes</code>/<code>superseded-by</code> links, per-option <code>Good, because</code> &amp; <code>Bad, because</code> balance, plus private IP, API token, and DB credential URI scanning while ignoring <code>README.md</code> and <code>template.md</code>) inside Maven/Gradle test suites with zero external dependencies. First, run the single-file JDK 21 auditor (<code>04-JavaAdrLifecycleAuditor.java</code>) over the exact same <code>labflow-adrs/docs/adr/</code> directory:</p>

<pre><code class="language-bash">java chay/swarch-2-3-adr/04-JavaAdrLifecycleAuditor.java</code></pre>

<div class="out">=== JAVA 21 ADR LIFECYCLE &amp; GOVERNANCE AUDITOR ===
Directory: chay/swarch-2-3-adr/labflow-adrs/docs/adr (5 ADR files)
Status summary: {accepted=2, proposed=1, rejected=1, superseded=1, deprecated=0}
Audit verdict: PASS (0 errors)
ADR Graph Fingerprint (SHA-256, 12 chars): 3af22e9f8788

--- Active &amp; Historical Decision Table ---
  2026-07-01 | SUPERSEDED | 20260701-sync-ai-safety-review               | superseded-by 20260815-async-redis-ai-safety-queue
  2026-08-15 | ACCEPTED   | 20260815-async-redis-ai-safety-queue         | supersedes 20260701-sync-ai-safety-review
  2026-09-10 | REJECTED   | 20260910-split-into-six-microservices        | standalone
  2026-11-28 | PROPOSED   | 20261128-mqtt-broker-for-esp32-telemetry     | standalone
  2026-12-02 | ACCEPTED   | 20261202-madr-and-adr-lifecycle              | standalone</div>

<p><strong>On the Spring Boot side — wiring ADR governance into JUnit 5 &amp; Structurizr DSL:</strong> In a Spring Boot Maven/Gradle repository, place <code>docs/adr/</code> right beside <code>src/</code> and bind it in two places: (1) place your Structurizr <code>workspace.dsl</code> in a direct parent directory (for example, <code>docs/workspace.dsl</code> above <code>docs/adr/</code> — never inside <code>docs/c4/</code> because Structurizr resolves paths relative to <code>workspace.dsl</code> and forbids <code>../</code> traversal) and declare the explicit importer type <code>!adrs adr madr</code> or <code>!adrs adr log4brains</code> (omitting the type defaults to <code>adrtools</code>, which does not parse MADR/Log4brains; pass a custom importer FQN if you want Structurizr to parse custom YAML frontmatter keys like <code>supersedes</code>/<code>superseded-by</code>); and (2) invoke <code>JavaAdrLifecycleAuditor.auditDirectory(adrDir)</code> directly inside a JUnit 5 test so <code>mvn test</code> runs the exact full JDK 21 audit (lifecycle statuses, bidirectional links, per-option pros/cons, private IPs, API tokens, DB credential URIs, and excluding <code>README.md</code> &amp; <code>template.md</code>) <em>(the snippet below is illustrative and not executed here — it requires a Maven/Gradle JUnit 5 project; <code>auditDirectory</code> itself already ran live in Demo 4 above)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot JUnit 5 governance test (not run in sandbox; calls auditDirectory from Demo 4)</span>
import org.junit.jupiter.api.Test;
import java.nio.file.Path;
import static org.assertj.core.api.Assertions.assertThat;

class AdrGovernanceTest {
    @Test
    void everyLabFlowAdrHasValidLifecycleAndZeroSecretLeaks() throws Exception {
        Path adrDir = Path.of("docs/adr");
        assertThat(adrDir).isDirectory();
        JavaAdrLifecycleAuditor.AuditReport report = JavaAdrLifecycleAuditor.auditDirectory(adrDir);
        assertThat(report.docs()).isNotEmpty();
        assertThat(report.errors())
            .as("ADR governance audit failed for %s", adrDir)
            .isEmpty();
    }
}</code></pre>

<h3>7. Trade-offs of structured ADR governance and ADR-0015 for LabFlow AI</h3>
<p>Even great documentation practices have real costs — adopt them deliberately, not dogmatically:</p>
<ul>
  <li><strong>What you gain:</strong> Permanent institutional memory surviving teammate turnover; faster onboarding; fewer repeat arguments; objective defense in thesis committees and architecture reviews; and automated CI protection against silent history rewrites and secret leaks.</li>
  <li><strong>What you pay:</strong> Writing a thoughtful MADR takes 30–60 minutes plus 1–2 days of async PR review before major coding starts; maintaining CI linters and an internal <code>Log4brains</code> build adds a small pipeline step.</li>
  <li><strong>When NOT to write a full MADR on LabFlow AI:</strong>
    <ul>
      <li><em>Trivial, easily reversible code choices</em> (renaming an internal helper, tweaking CSS padding, swapping a formatting rule) — just write a clear commit message or a 4-line Y-Statement in the PR description.</li>
      <li><em>Throwaway 48-hour hackathon spikes</em> that will be deleted on Monday — only write an ADR if the prototype graduates into real production code.</li>
      <li><em>Emergency production hotfixes at 2 AM:</em> Fix the outage first (restore service!), then write a retrospective ADR the next morning explaining why the emergency workaround exists and when it should be superseded.</li>
    </ul>
  </li>
</ul>

<div class="callout ok">
<p><strong>ADR-0015 (<code>20261202-madr-and-adr-lifecycle.md</code>): Standardize LabFlow Architecture Decisions on MADR 4.0, Immutable Lifecycle, and Date-Prefixed Naming</strong></p>
<ul>
  <li><strong>Status:</strong> Accepted (continuing from <code>ADR-0014</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>).</li>
  <li><strong>Context:</strong> LabFlow AI has reached 15 architectural decisions across Chapters 0–2. Informal notes risk omitting rejected alternatives, colliding on sequential file numbers across parallel PRs, or getting silently rewritten after finalization.</li>
  <li><strong>Decision:</strong> Standardize architecturally significant decisions on <strong>MADR 4.0 YAML frontmatter</strong> + custom <code>supersedes</code>/<code>superseded-by</code> keys with conflict-free <code>YYYYMMDD-slug.md</code> filenames (inspired by <code>Log4brains</code>) in <code>docs/adr/</code>, full-body append-only immutability across all finalized statuses (<code>accepted</code>, <code>rejected</code>, <code>superseded</code>, <code>deprecated</code>), and automated CI checks (per-option honest Pros/Cons, secret scanning, immutability, and SHA-256 index sync). Permit lightweight Y-Statements in PRs for minor local choices; teams rendering directly via the <code>log4brains</code> CLI use MADR 2.1.2 bullet metadata or a small pre-build conversion step.</li>
  <li><strong>Rejected Alternatives:</strong> (1) Bare Nygard (2011) + sequential <code>adr-tools</code> — prone to skipping rejected options and branch number collisions on multi-dev teams; (2) Notion/Confluence wiki outside Git — detaches decisions from code commits and cannot be validated in CI.</li>
  <li><strong>Consequences:</strong> <em>Gain:</em> Complete decision lineage, deterministic CI validation, and zero rubber-stamp ADRs. <em>Cost:</em> Higher initial writing effort per decision, format conversion if paired with <code>log4brains</code> CLI, and strict private-hosting discipline for static ADR portals.</li>
  <li><strong>Revisit Trigger &amp; When NOT to use:</strong> Revisit if the organization adopts an enterprise developer portal (e.g., Backstage TechDocs) that renders MADR 4.0 YAML directly. Do NOT require full MADR files for one-file refactors or emergency incident patches (write the retrospective ADR after recovery).</li>
</ul>
</div>

<h3>8. How companies do it in practice</h3>
<ul>
  <li><strong>"ADR PR first, Implementation PR second":</strong> Strong engineering teams submit a small 60-line PR containing <em>only</em> the <code>proposed</code> MADR before anyone spends five days coding. If a senior engineer spots a fatal flaw in the chosen queue or schema, pivoting costs 20 minutes of Markdown editing instead of throwing away 2,000 lines of TypeScript/Java.</li>
  <li><strong>Outsourcing &amp; client handoff armor (FPT Software &amp; enterprise squads):</strong> On client outsourcing projects, requirements and stakeholders rotate frequently. When a client PM asks six months later <em>"Why didn’t you build multi-region active-active failover?"</em>, pointing to a dated, signed-off MADR showing the client’s own budget driver and the rejected multi-region option turns a tense blame session into a calm scope-change negotiation.</li>
  <li><strong>Linking ADRs straight from code and incident postmortems:</strong> Drop one-line pointers like <code>// Why async Redis instead of sync LLM call: see docs/adr/20260815-async-redis-ai-safety-queue.md</code> directly above non-obvious code so future readers never delete a Chesterton’s Fence by accident. Whenever a production incident forces an architecture pivot (like <code>cuongthai.com</code>’s deploy-race incidents), make "write superseding ADR" an explicit postmortem action item.</li>
  <li><strong>Automated CI gates instead of ivory-tower review boards:</strong> Rather than waiting two weeks for a slow monthly Architecture Review Board to rubber-stamp slides, modern teams pair async GitHub PR reviews with a 100 ms CI fitness test (Demo 3) — previewing <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3 (Fitness Functions)</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-4-quan-tri">Lesson 12.4 (Governance without the Ivory Tower)</a>.</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] "We already write Git commit messages and Pull Request descriptions. Why bother maintaining separate ADR files?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Commit messages and PRs are organized chronologically around <em>code diffs</em>, not around architectural trade-offs. Six months later, nobody can tell which of 800 merged PRs explains why we chose Redis queues over Kafka, or which PRs reversed an earlier choice. ADRs collect only the architecturally significant 'whys' — including rejected alternatives and lifecycle status (<code>accepted</code> vs. <code>superseded</code>) — in one searchable folder beside the code."</li>
      <li><em>Follow-up ("why"):</em> "When would a PR description alone be enough?" — Answer: For small, easily reversible local changes; you can drop a 1-paragraph Y-Statement right inside the PR description instead of creating an ADR file.</li>
      <li><em>Common mistake:</em> Answering "ADRs replace code comments and PR reviews" — they complement each other at different altitudes.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 0–1 yr] "Six months ago we wrote an Accepted ADR choosing synchronous HTTP calls. Today it causes timeouts and we switched to a Redis worker. Should we edit the old ADR file or delete it?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Neither delete it nor silently rewrite its decision text. ADRs are an append-only ledger: you create a <strong>new</strong> ADR explaining the new context (timeout incidents), options, and Redis worker decision with <code>supersedes: &lt;old-id&gt;</code>, and update <em>only</em> the status metadata on the old ADR to <code>superseded</code> with <code>superseded-by: &lt;new-id&gt;</code> in the same Pull Request."</li>
      <li><em>Follow-up ("why"):</em> "Why not just delete the old ADR once it is outdated?" — Answer: Deleting it erases <em>why</em> the team initially made the simpler choice and what exact threshold broke it, raising the risk that future teammates repeat the same mistake.</li>
      <li><em>Common mistake:</em> Saying "Just update the old Markdown file because Git history already keeps the old version" — almost nobody runs <code>git log -p docs/adr/</code> when reading a decision; the superseding chain must be visible right on the surface.</li>
    </ul>
  </li>
  <li><strong>[Mid / 1–2 yr] "When do you pick Nygard’s 2011 template versus MADR — and what is the biggest red flag that an ADR is low quality?"</strong>
    <ul>
      <li><em>Sample answer:</em> "Nygard’s 4-section format is great for tiny solo/startup teams that need maximum speed and already have the habit of writing balanced trade-offs. MADR shines on multi-developer teams, enterprise reviews, and capstones because its explicit <em>Decision Drivers</em>, <em>Considered Options</em>, <em>Pros/Cons</em>, and <em>Confirmation</em> sections structurally prevent authors from skipping rejected alternatives. The #1 red flag of a bad ADR is <strong>zero honest downsides on the chosen option</strong> (a one-option marketing brochure written after coding)."</li>
      <li><em>Follow-up ("why"):</em> "How do you stop teammates from sneaking rubber-stamp ADRs into <code>main</code>?" — Answer: Require the ADR PR <em>before</em> implementation and run a lightweight CI linter (like Demo 2 &amp; Demo 3) checking for at least 2 options, honest <code>Bad, because</code> lines, Confirmation hooks, and secret hygiene.</li>
      <li><em>Common mistake:</em> Claiming "MADR is always better than Nygard" — heavy templates cause ADR fatigue if forced onto trivial choices.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ yr] "Our org already has a <code>docs/adr/</code> folder, yet teams keep re-litigating old choices and nobody reads ADRs. How would you diagnose and fix it?"</strong>
    <ul>
      <li><em>Sample answer:</em> "First diagnose <em>why</em> nobody reads them: usually a mix of (a) ADR fatigue from documenting trivial choices, (b) stale indices and missing <code>superseded</code> links so readers cannot trust what is still active, (c) ADRs written post-facto without real PR review, and (d) poor discoverability across monorepo/multi-repo services. I fix it with four moves: tighten scope strictly to Architecturally Significant Decisions; switch to conflict-free <code>YYYYMMDD-slug.md</code> + an internal searchable portal (<code>Log4brains</code> or TechDocs) aggregating packages; add a fast CI gate enforcing immutability, bidirectional links, and index freshness; and weave ADRs into onboarding, code comments on key boundaries, and postmortem follow-ups."</li>
      <li><em>Follow-up ("why"):</em> "What security risk must you watch when rolling out an automated <code>Log4brains</code> site?" — Answer: Ensuring the static build is hosted strictly behind internal auth (never public GitHub Pages for proprietary systems) and scanning ADR Markdown in CI for accidental private IPs, DB URIs, or API tokens.</li>
      <li><em>Common mistake:</em> Proposing a mandatory weekly Architecture Review Board meeting that blocks all PRs — bureaucracy kills ADR adoption faster than no process at all.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-2-3-adr/01-adr-lifecycle-graph.ts</code> and open the auto-generated <code>chay/swarch-2-3-adr/labflow-adrs/docs/adr/README.md</code>. Trace how <code>20260701-sync-ai-safety-review</code> connects bidirectionally to <code>20260815-async-redis-ai-safety-queue</code> and how the <code>rejected</code> microservices proposal stays archived.</li>
  <li>Run <code>node chay/swarch-2-3-adr/02-madr-quality-and-security-linter.ts</code> and inspect all 13 issues caught inside <code>chay/swarch-2-3-adr/bad-adrs/</code>. Fix <code>20260705-orphan-superseded.md</code> or create a temporary superseding file to watch the orphan error disappear, then restore the original fixture.</li>
  <li>Run <code>node --no-warnings --test --test-reporter=spec chay/swarch-2-3-adr/03-adr-ci-immutability-gate.test.ts</code> (all 5 CI gates green) and <code>java chay/swarch-2-3-adr/04-JavaAdrLifecycleAuditor.java</code> (JDK 21). Now simulate drift: manually edit one cell in <code>labflow-adrs/docs/adr/README.md</code>, re-run Demo 3 to watch <strong>CI Gate 5 turn RED</strong>, then re-run Demo 1 to regenerate the index and watch Gate 5 return to <strong>GREEN</strong>.</li>
  <li>Copy the MADR structure from <code>labflow-adrs/docs/adr/20260815-async-redis-ai-safety-queue.md</code> into your own capstone repository and write <strong>one real pair of ADRs</strong> (an early decision marked <code>superseded</code> + a newer <code>accepted</code> ADR that supersedes it, with at least 2 options, honest <code>Good, because</code> and <code>Bad, because</code> lines under every option, <code>### Consequences</code>, and a <code>### Confirmation</code> hook).</li>
</ol>
<p><strong>Done when:</strong> All four scripts in <code>chay/swarch-2-3-adr/</code> pass cleanly on your machine, you verified CI Gate 5 catches manual <code>README.md</code> drift and recovers after Demo 1, and your own capstone ADR pair passes the 8-rule linter with <code>0 issues</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Architecture Decision Record (ADR)</span><span class="v">A short, version-controlled Markdown document in Git recording one architecturally significant decision, its context, options, and consequences.</span></div>
  <div class="kv"><span class="k">MADR (Markdown Any Decision Records)</span><span class="v">A structured community ADR template adding YAML frontmatter, Decision Drivers, Considered Options, Consequences, per-option Pros/Cons, and Confirmation.</span></div>
  <div class="kv"><span class="k">Y-Statement</span><span class="v">A concise one-paragraph micro-ADR format ("Y" for "Why" and the Y-branch from Context + Concern to Decision) capturing choice, neglected options, goal, and downside.</span></div>
  <div class="kv"><span class="k">Rejected Alternatives</span><span class="v">Viable options explicitly evaluated and declined in an ADR with honest pros and cons to prevent repeating settled debates.</span></div>
  <div class="kv"><span class="k">Append-Only Immutability</span><span class="v">The rule that finalized ADRs (<code>accepted</code>, <code>rejected</code>, <code>superseded</code>, <code>deprecated</code>) never have their body sections silently rewritten; changes append a new ADR.</span></div>
  <div class="kv"><span class="k">Bidirectional Superseding</span><span class="v">Linking an obsolete ADR (<code>superseded-by: B</code>) and its replacement (<code>supersedes: A</code>) in the same PR so history never orphans readers.</span></div>
  <div class="kv"><span class="k">Chesterton’s Fence</span><span class="v">The principle never to remove an existing architectural constraint or workaround until you understand the original reason it was built.</span></div>
  <div class="kv"><span class="k">Log4brains</span><span class="v">An open-source CLI and static knowledge-base generator using MADR 2.1.2 bullet metadata (with <code>draft</code>), <code>YYYYMMDD-slug.md</code> naming, and monorepo package support.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Pick the right template weight:</strong> Use <strong>Y-Statements</strong> for tiny local PR choices, <strong>Nygard (2011)</strong> for fast minimal logs, and <strong>MADR 4.0</strong> (with <code>### Consequences</code> and <code>### Confirmation</code>) as your primary team/capstone standard whenever trade-offs, rejected options, and CI verification matter.</li>
  <li><strong>Rejected alternatives are the heart of an ADR:</strong> Always evaluate at least 2 real options, with at least one honest <code>Good, because</code> and one <code>Bad, because</code> under <em>every</em> option — never write one-sided Justification Theater.</li>
  <li><strong>Keep ADR history append-only and immutable:</strong> Only <code>proposed</code> is freely editable; all finalized statuses (<code>accepted</code>, <code>rejected</code>, <code>superseded</code>, <code>deprecated</code>) freeze every body section, and only <code>accepted</code> may transition forward to <code>superseded</code> (with bidirectional links) or <code>deprecated</code>.</li>
  <li><strong>Review ADRs before heavy coding and automate hygiene in CI:</strong> Open a focused <code>proposed</code> ADR PR first, run the 6-point review checklist (distinguishing <code>decision-makers</code>, <code>consulted</code>, and <code>informed</code>), and enforce MADR structure, full-body immutability, index SHA-256 sync, and secret/IP scanning automatically in CI.</li>
  <li><strong>Pick tooling with eyes open on metadata formats:</strong> Use date-prefixed filenames (<code>YYYYMMDD-slug.md</code>) to avoid parallel branch collisions; remember <code>Log4brains</code> parses MADR 2.1.2 bullet metadata (not MADR 3/4 YAML frontmatter), Structurizr needs explicit <code>!adrs &lt;rel-path&gt; madr|log4brains</code> from a direct parent directory, and private portals must always sit behind internal authentication.</li>
  <li><strong>Next steps:</strong> In <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Lesson 2.4 (arc42 &amp; ISO/IEC/IEEE 42010)</a>, you will assemble your C4 views and ADRs into a complete 12-section architecture dossier, then master <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">RFCs &amp; Design Reviews (2.5)</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Chapter 2 Lab (2.6)</a>. Track your journey on the <a href="/roadmap/software-architect">Software Architect</a> and <a href="/roadmap/backend">Backend Developer</a> roadmaps.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official community hub for ADR templates (including MADR), lifecycle conventions, tooling catalog (adr-tools, Log4brains), and real-world examples.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">The original Cognitect blog post that introduced lightweight ADRs stored in Git with Context, Decision, Status, and Consequences.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">See how Section 9 (Architecture Decisions) of arc42 links directly to your Git-versioned ADR log (covered next in Lesson 2.4).</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Structurizr Documentation (!adrs integration)</span><span class="lc-sub">Learn how Structurizr DSL embeds your Markdown ADR folder right beside your C4 diagrams in a single architecture workspace.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F Curriculum</span><span class="lc-sub">International software architecture syllabus covering structured documentation of design decisions, rationales, and rejected alternatives.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for node:test, node:crypto (SHA-256), and native TypeScript execution powering the zero-dependency ADR CI gates in Demos 1–3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Architecture Decision Record (ADR)</span>
<h2>Giữ trọn chữ "vì sao" mãi mãi: mẫu ADR (Nygard &amp; MADR), vòng đời bất biến, review và Log4brains</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>, bạn đã dựng bộ góc nhìn C4 đồng bộ bằng Structurizr DSL và ghi nhận <code>ADR-0013</code>, <code>ADR-0014</code>. Sơ đồ chỉ cho thấy hệ thống hôm nay trông <em>như thế nào</em> — nhưng sáu tháng sau, chẳng ai nhớ <em>vì sao</em> đội từng chọn Redis thay vì Kafka, hay vì sao lại từ chối tách thành sáu microservice. Bài này đưa bạn đi sâu vào <strong>Architecture Decision Record (ADR — bản ghi quyết định kiến trúc)</strong>: chọn đúng mẫu giữa <strong>Nygard (2011)</strong>, <strong>MADR</strong> và <strong>Y-Statement</strong>; ghi <strong>phương án bị loại</strong> một cách trung thực; giữ <strong>vòng đời chỉ thêm, bất biến</strong>; tổ chức <strong>review ADR trên Pull Request</strong> sắc gọn; xuất bản kho quyết định tìm kiếm được bằng <strong>Log4brains</strong>; và tự động hoá kiểm soát ADR bằng bốn demo chạy thật với Node.js/TypeScript và Java 21.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 — Dòng thời gian, C4 &amp; ADR</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Mốc 17 — ADR chọn cơ sở dữ liệu</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2 — Ghi quyết định kiến trúc (ADR)</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-4-nguoi-viet-cu">Đọc code cũ 8.4 — Khi người viết đã nghỉ &amp; ghi ADR</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án 5 vai 5.1 — Chọn phong cách kiến trúc &amp; ADR</a>: khái niệm ADR cơ bản và cách viết một tệp ADR đầu tiên (như lý do chọn PostgreSQL thay vì MongoDB). Ta sẽ không nhắc lại ví dụ chọn CSDL ở đây — mà dành trọn bài này đi sâu vào <strong>giải phẫu mẫu MADR, kỷ luật ghi phương án bị loại, máy trạng thái vòng đời, bộ tiêu chí review PR, kiến trúc Log4brains và cổng kiểm CI tự động</strong>.</p></div>
<p><em>Ghi chú nối mạch khoá học:</em> Các lệnh cài CLI khởi đầu cho <code>adr-tools</code> và <code>log4brains</code> đã được giới thiệu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Bài 0.3</a>, và bạn cũng sẽ xem thêm góc nhìn ADR từ ghế thiết kế hệ thống quy mô lớn ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">System Design 12.2</a> khi bài đó hoàn thiện.</p>

<h3>1. Vì sao chỉ có sơ đồ là chưa đủ — và cách chọn đúng mẫu ADR</h3>
<p>Hãy tưởng tượng một toà nhà phòng lab năm tầng trong trường đại học. <strong>Sơ đồ C4</strong> giống như bản vẽ mặt bằng cho thấy chính xác từng cột chịu lực và đường dây đang nằm ở đâu hôm nay. Còn <strong>Architecture Decision Record (ADR — bản ghi quyết định kiến trúc)</strong> giống như biên bản họp có chữ ký của kỹ sư kết cấu giải thích <em>vì sao</em> cột B bị dịch sang trái một mét, <em>vì sao</em> dầm thép bị loại vì vượt ngân sách, và trong điều kiện nào thì sàn tầng mới chịu nổi máy móc nặng hơn về sau.</p>

<p>Trong nghề kỹ thuật phần mềm có một nguyên tắc cảnh tỉnh rất nổi tiếng tên là <strong>Chesterton’s Fence (Hàng rào Chesterton)</strong>: <em>đừng bao giờ tháo dỡ một hàng rào cho tới khi bạn hiểu vì sao người trước đã dựng nó lên</em>. Thiếu ADR, mọi lập trình viên mới vào repo Node.js hay Spring Boot nhìn thấy đoạn thiết kế lạ — chẳng hạn một worker Redis chạy nền chắn trước lời gọi LLM, hay một script deploy chạy tay duy nhất thay vì tự động deploy khi push — sẽ nghĩ "ông code cũ làm rườm rà quá", xoá đi làm gọn lại, rồi lập tức dính đúng sự cố sập production mà đội cũ từng trả giá sáu tháng trước.</p>

<p>Tháng 11 năm 2011, <strong>Michael Nygard</strong> đăng bài viết nền móng <em>"Documenting Architecture Decisions"</em> (<a href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">blog Cognitect</a>), đề xuất một tệp Markdown ngắn lưu ngay trong Git gồm bốn mục cốt lõi: <strong>Context (Bối cảnh)</strong>, <strong>Decision (Quyết định)</strong>, <strong>Status (Trạng thái)</strong> và <strong>Consequences (Hệ quả)</strong> (cộng Tiêu đề). Mẫu Nygard thay đổi cả cách viết tài liệu kiến trúc vì nó gói gọn trong 1–2 trang và nằm sát mã nguồn thay vì đóng bụi trong tệp Word 200 trang.</p>

<p>Tuy nhiên, khi đội đông lên hoặc khi làm đồ án tốt nghiệp, mẫu Nygard tối giản có một điểm mù hay lặp lại: vì không có mục bắt buộc riêng cho <strong>Decision Drivers (Động lực quyết định)</strong> hay <strong>Considered Options (Các phương án đã cân nhắc)</strong>, lập trình viên vội deadline thường chỉ ghi mỗi phương án thắng cuộc rồi quên ghi luôn <em>những phương án đã bị loại</em>. Lỗ hổng đó khiến cộng đồng ADR (<a href="https://adr.github.io/" target="_blank" rel="noopener">adr.github.io</a>) xây dựng mẫu <strong>MADR (Markdown Any Decision Records — bản ghi quyết định dạng Markdown có cấu trúc)</strong> — và ở thái cực siêu gọn nhẹ còn có <strong>Y-Statement (Câu phát biểu chữ Y)</strong> của Olaf Zimmermann cho các quyết định chiến thuật nhỏ (gọi là <em>chữ Y</em> vì vừa đồng âm tiếng Anh với <em>"Why"</em> — "vì sao", vừa gợi hình chữ Y khi hai nhánh trên là <em>Bối cảnh</em> + <em>Ràng buộc</em> chụm vào phần thân là <em>Quyết định</em> cùng hệ quả).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Siêu gọn<br>(Y-Statement)</span><span class="lz-v"><strong>Đúng một đoạn ngắn ngay trong mô tả PR hoặc chú thích code.</strong> Công thức: <em>"Trong bối cảnh [X], đối mặt [ràng buộc Y], ta chọn [Z] và bỏ qua [W], để đạt [đặc tính Q], chấp nhận [nhược điểm]."</em> Hợp nhất cho quyết định nhỏ, dễ đảo ngược — viết mất 2 phút.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Cổ điển<br>(Nygard 2011)</span><span class="lz-v"><strong>Tiêu đề kèm bốn mục thân bài: Trạng thái, Bối cảnh, Quyết định, Hệ quả.</strong> Độ ma sát cực thấp cho lập trình viên làm một mình hoặc nhóm 2–3 người đã có kỷ luật tự viết đủ đánh đổi bên trong Bối cảnh và Hệ quả.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Có cấu trúc<br>(MADR)</span><span class="lz-v"><strong>Hồ sơ phân tích quyết định đầy đủ kèm tiêu đề YAML (frontmatter).</strong> Tách rõ <em>Bối cảnh &amp; Bài toán</em>, <em>Động lực quyết định</em> (gắn trực tiếp với <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Kịch bản thuộc tính chất lượng ở Bài 1.3</a>), <em>Các phương án cân nhắc</em>, <em>Kết quả (Hệ quả + Xác nhận Confirmation)</em> và <em>Ưu/Nhược điểm của TỪNG phương án</em>. Chuẩn vàng cho PR review đội nhóm, outsourcing doanh nghiệp và bảo vệ SWP391/SEP490.</span></div>
</div>

<p>So sánh cả bốn định dạng văn bản kiến trúc cạnh nhau — gồm cả RFC / Design Doc (sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Bài 2.5</a>) — để bạn không bao giờ "dùng dao mổ trâu giết gà" cho việc nhỏ, mà cũng không viết sơ sài cho quyết định lớn:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí</th>
    <th>Y-Statement</th>
    <th>Nygard (2011)</th>
    <th>MADR (Markdown Any Decision Records)</th>
    <th>RFC / Design Doc (Bài 2.5)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Độ dài thường gặp</strong></td>
    <td>1 đoạn văn (4–6 dòng)</td>
    <td>0,5–1 trang</td>
    <td>1–2 trang (các mục mô-đun)</td>
    <td>3–10 trang (khám phá sâu)</td>
  </tr>
  <tr>
    <td><strong>Động lực quyết định</strong></td>
    <td>1 cụm từ ("đối mặt Y")</td>
    <td>Hoà lẫn trong đoạn Context</td>
    <td><strong>Danh sách gạch đầu dòng riêng</strong> gắn kịch bản đo được</td>
    <td>Phân tích bài toán, số liệu đo, kế hoạch triển khai đầy đủ</td>
  </tr>
  <tr>
    <td><strong>Phương án bị loại</strong></td>
    <td>Chỉ gọi tên ("bỏ qua W")</td>
    <td>Tuỳ chọn — rất dễ bị quên</td>
    <td><strong>Bắt buộc</strong> kèm rõ <code>Good, because</code> &amp; <code>Bad, because</code></td>
    <td>Ma trận so sánh sâu &amp; benchmark thử nghiệm</td>
  </tr>
  <tr>
    <td><strong>Móc kiểm chứng</strong></td>
    <td>Không có</td>
    <td>Không có</td>
    <td><strong>Mục <code>### Confirmation</code></strong> nối thẳng test / CI fitness</td>
    <td>Mốc rollout, chỉ số canary (triển khai thăm dò trên một nhóm nhỏ người dùng trước khi mở rộng toàn bộ), phương án rollback</td>
  </tr>
  <tr>
    <td><strong>Chỗ dùng hợp nhất</strong></td>
    <td>Mô tả PR cho quyết định cục bộ nhỏ</td>
    <td>Nhật ký nhanh cho dự án solo / nhóm rất nhỏ</td>
    <td><strong>Chuẩn ADR chính của đội backend &amp; đồ án</strong></td>
    <td>Đề xuất gây tranh luận liên đội <em>trước khi</em> cô đọng thành ADR</td>
  </tr>
</tbody>
</table>

<p>Dưới đây là một <strong>Y-Statement</strong> gọn gàng cho một lựa chọn kỹ thuật nhỏ — cụ thể là thêm <strong>UTF-8 BOM</strong> (3 byte đánh dấu đầu tệp <code>&#92;uFEFF</code> để Microsoft Excel tự nhận đúng bảng mã UTF-8 và không làm vỡ dấu tiếng Việt khi mở CSV) — không đáng tốn cả tệp MADR 2 trang:</p>

<pre><code class="language-text"><span class="tok-comment">// Y-Statement đặt ngay trong mô tả Pull Request của LabFlow (quyết định chiến thuật nhỏ)</span>
In the context of exporting lab-booking attendance sheets as CSV in LabFlow API,
facing occasional Vietnamese diacritic corruption when Lab Managers open CSV files in Microsoft Excel,
we decided to prepend a UTF-8 BOM (&#92;uFEFF) to generated CSV streams
and neglected building a full .xlsx binary exporter via ExcelJS,
to achieve zero-garbled Vietnamese text in Excel with zero extra npm dependencies,
accepting 3 extra bytes at the start of CSV files that automated CLI parsers must strip.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết ADR cho mọi thói quen code lặt vặt ("Mệt mỏi ADR" — ADR Fatigue).</strong> Nếu đội bạn tạo ADR cho "Dùng 2 dấu cách thay vì 4 trong Prettier", "Đổi tên biến <code>userId</code> thành <code>studentId</code>" hay "Dùng <code>dayjs</code> thay vì <code>date-fns</code> trong một hàm phụ", thư mục <code>docs/adr/</code> sẽ phình lên 150 tệp rác chỉ sau hai tháng. Rất nhanh sau đó chẳng ai thèm mở đọc ADR nữa — kể cả những quyết định sống còn. Hãy lọc bằng tiêu chí <strong>Quyết định có ý nghĩa kiến trúc (Architecturally Significant Decision)</strong> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Bài 1.1</a>: chỉ viết ADR đầy đủ khi lựa chọn đó <em>khó hoặc tốn kém để đảo ngược</em>, chạm tới ranh giới container/module, làm dịch chuyển một đặc tính chất lượng cốt lõi (độ trễ, chi phí, độ tin cậy, bảo mật), hoặc chốt dứt điểm một cuộc tranh luận lặp lại trong đội.</p></div>

<h3>2. Ghi phương án bị loại — phần đáng giá nhất trong mọi bản ADR</h3>
<p>Hãy hình dung ca trực đêm trong bệnh viện. Bệnh án không chỉ ghi cộc lốc <em>"Cho uống Thuốc B."</em> Bệnh án ghi rõ: <em>"Loại Thuốc A — bệnh nhân dị ứng nặng penicillin; loại Thuốc C — tương tác xấu với thuốc huyết áp đang dùng."</em> Vì sao? Để ba ngày sau, bác sĩ đổi ca nhìn vào Thuốc B không tự ý nghĩ "Thuốc A rẻ và tác dụng nhanh hơn, đổi sang A đi!" rồi gây nguy hiểm cho bệnh nhân.</p>

<p>Trong kiến trúc phần mềm, mục <strong>Considered Options (Phương án đã cân nhắc)</strong> và <strong>Ưu/Nhược điểm của Phương án bị loại (Rejected Alternatives)</strong> giữ đúng vai trò sống còn ấy. Chỉ ghi <em>thứ bạn chọn</em> mà giấu nhẹm <em>thứ bạn loại và lý do loại</em> sẽ mở toang ba cái bẫy đắt giá:</p>
<ol>
  <li><strong>Tranh luận vòng lặp ("Ngày chuột chũi" — Groundhog Day):</strong> Cứ mỗi lần có lập trình viên backend mới vào đội (hoặc sang kỳ mới có sinh viên khác đụng repo), họ lại đề xuất đúng công nghệ bóng bẩy cũ ("Sao mình không dùng Kafka / 6 microservice / MongoDB ở đây?"). Không có bản ghi ngày tháng giải thích vì sao phương án đó từng thua, cả đội lại đốt thêm buổi họp 2 tiếng cãi lại chuyện đã chốt.</li>
  <li><strong>Thiên kiến nhìn lại (Hindsight Bias — lấy dữ kiện hôm nay để phán xét lựa chọn năm ngoái):</strong> Khi một thiết kế cũ trông vướng víu sau một năm, người đến sau dễ chê đội cũ "thiếu tầm nhìn". Đọc lại mục Decision Drivers ("đội 4 sinh viên làm bán thời gian, 1 VPS 6 GB RAM, deadline MVP 2 tuần") lập tức cho thấy quyết định lúc đó hoàn toàn có lý <em>trong ràng buộc thời điểm ấy</em> — đồng thời chỉ rõ ràng buộc nào nay đã đổi để viết ADR thay thế.</li>
  <li><strong>Lớp giáp bảo vệ đồ án &amp; phỏng vấn:</strong> Khi giảng viên hội đồng SEP490 hoặc người phỏng vấn senior hỏi <em>"Vì sao không dùng Apache Kafka cho hàng đợi kiểm tra an toàn AI của LabFlow?"</em>, người viết MADR trung thực sẽ trả lời bình tĩnh bằng đúng ràng buộc (ngân sách RAM VPS, lưu lượng đặt phòng thấp, đã có sẵn Redis) và nêu luôn ngưỡng cụ thể nào thì mới đáng chuyển sang Kafka.</li>
</ol>

<p><strong>Nếu… thì sao?</strong> Hai tuần trước ngày bảo vệ SWP391/SEP490, một thành viên trong nhóm đẩy nhánh mới đòi tách LabFlow thành sáu microservice riêng vì "công ty lớn nào chẳng dùng microservices". Hãy xem tệp <code>chay/swarch-2-3-adr/labflow-adrs/docs/adr/20260910-split-into-six-microservices.md</code> (chạy thật ở Demo 1 &amp; Demo 2 phía dưới): thay vì để cuộc tranh cãi trôi mất trong tin nhắn Discord, bạn lưu nó thành một ADR chính thức mang trạng thái <strong><code>rejected</code> (bị từ chối)</strong> ghi rõ động lực (4 sinh viên bán thời gian, 1 VPS 6 GB RAM, giao dịch ACID đặt phòng + giữ thiết bị) và điều kiện xem xét lại (khi đội có trên 2 nhóm backend độc lập). Cả nhóm chốt gọn để làm tiếp — và khi bảo vệ đồ án, chính tệp ADR <code>rejected</code> đó lại ghi điểm cực mạnh về tư duy kiến trúc chững chạc!</p>

<p>So sánh một bản <strong>ADR "đóng dấu cho có" (Rubber-Stamp ADR)</strong> vô ích với một bản <strong>MADR kỹ thuật trung thực</strong>:</p>

<table>
<thead>
  <tr>
    <th>Hạng mục kiểm</th>
    <th>ADR "đóng dấu cho có" (Tránh)</th>
    <th>MADR kỹ thuật trung thực (Dùng)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Số phương án liệt kê</strong></td>
    <td>Chỉ 1 phương án ("Dùng Redis") — không có so sánh thật.</td>
    <td>Tối thiểu 2–3 phương án nghiêm túc (ví dụ: Hàng đợi Redis + Worker vs. Cụm Kafka vs. HTTP đồng bộ + tăng timeout Nginx).</td>
  </tr>
  <tr>
    <td><strong>Nhược điểm của phương án chọn</strong></td>
    <td>"Không có nhược điểm, siêu nhanh, chuẩn công nghiệp."</td>
    <td>Ghi rõ các dòng <code>Bad, because...</code>: giao diện phải xử lý trạng thái <code>PENDING_SAFETY_REVIEW</code> nhất quán cuối; worker phải chịu thử lại trùng lặp (idempotent) và hàng đợi chết (DLQ).</td>
  </tr>
  <tr>
    <td><strong>Công bằng với phương án bị loại</strong></td>
    <td>Dựng bù nhìn rơm dìm hàng ("Kafka tệ và vô dụng").</td>
    <td>Công nhận ưu điểm thật (<code>Good, because Kafka có log phân vùng bền vững phát lại được</code>) rồi mới chỉ rõ vì sao nó thua <em>dưới ràng buộc hiện tại</em>.</td>
  </tr>
  <tr>
    <td><strong>Động lực quyết định</strong></td>
    <td>Bỏ trống hoặc chung chung ("làm app tốt hơn").</td>
    <td>Động lực cụ thể, đo được (loại bỏ lỗi Cloudflare <code>524</code> ~100–125 giây; p95 <code>POST /api/bookings</code> &lt; 400 ms; gói gọn trong VPS 6 GB RAM).</td>
  </tr>
  <tr>
    <td><strong>Xác nhận / kiểm chứng</strong></td>
    <td>Không có — chẳng ai kiểm code có làm đúng ADR không.</td>
    <td>Mục <code>### Confirmation</code> gọi đích danh integration test, sơ đồ Dynamic Structurizr hoặc fitness function trong CI.</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Sân khấu hợp thức hoá" (Justification Theater — viết ADR thiên vị SAU KHI đã code xong chỉ để đối phó quy trình).</strong> Nhiều đội đợi merge code xong xuôi mới viết ADR, nhặt toàn lời hay ý đẹp cho thư viện mình đã cài sẵn và bịa ra khuyết điểm giả cho các phương án khác chưa từng khảo sát nghiêm túc. Người review đọc qua là thấy ngay mùi thiên vị — tệ hơn nữa, bạn đánh mất mục đích lớn nhất của ADR là <em>phơi bày đánh đổi ẩn ngay lúc đổi hướng còn rẻ</em>. Hãy mở nháp ADR ở trạng thái <code>proposed</code> <strong>trước khi</strong> viết phần code nặng, và tự ép mình viết ít nhất một dòng <code>Good, because</code> chân thật cùng ít nhất một dòng <code>Bad, because</code> thẳng thắn dưới <strong>từng</strong> tiểu mục <code>### &lt;Option&gt;</code> — cả phương án thắng lẫn phương án bị loại (được kiểm tự động trên từng phương án ở Luật 6 trong Demo 2 &amp; Demo 4!).</p></div>

<h3>3. Vòng đời ADR và tính bất biến chỉ thêm (Append-Only Immutability)</h3>
<p>Hãy liên tưởng tới <strong>sổ cái kế toán</strong> trong ngân hàng. Nếu tháng 7 kế toán đã ghi nhận một khoản chi 5.000.000 đồng rồi tháng 8 nhà cung cấp hoàn tiền lại, kế toán bị cấm tuyệt đối việc xé tờ tháng 7 đi hay lấy bút xoá sửa đè con số cũ. Thay vào đó, họ phải ghi thêm một bút toán điều chỉnh mới ở tháng 8 có dẫn chiếu ngược về bút toán tháng 7 để kiểm toán viên tái dựng được sự thật lịch sử ở bất kỳ thời điểm nào.</p>

<p>Nhật ký ADR tuân theo đúng kỷ luật <strong>bất biến chỉ thêm (append-only immutability)</strong> ấy. Mỗi ADR đi qua năm trạng thái vòng đời rõ ràng — chỉ duy nhất <code>proposed</code> mới được sửa tự do; một khi đã chốt sang bất kỳ trạng thái nào trong bốn trạng thái còn lại (<code>accepted</code>, <code>rejected</code>, <code>superseded</code>, <code>deprecated</code>), <strong>toàn bộ các mục nội dung thân bài</strong> (<code>Context</code>, <code>Decision Drivers</code>, <code>Considered Options</code>, <code>Decision Outcome</code> và <code>Pros and Cons</code>) đều bị đóng băng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạng thái 1</span><span class="lz-t"><code>proposed</code> (Đề xuất — còn sửa được)</span><span class="lz-d">Mở trong Pull Request để đội góp ý bất đồng bộ. Là trạng thái <em>duy nhất</em> được tự do chỉnh câu chữ, bổ sung phương án và ưu/nhược điểm theo phản hồi.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 2A</span><span class="lz-t"><code>accepted</code> (Chấp nhận — đóng băng)</span><span class="lz-d">Đã thống nhất và merge vào <code>main</code>. Từ thời điểm này, mọi mục nội dung thân bài đều bị <strong>đóng băng</strong> — chỉ được chuyển tiến sang <code>superseded</code> (kèm ADR thay thế) hoặc <code>deprecated</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 2B</span><span class="lz-t"><code>rejected</code> (Bị từ chối — đóng kho)</span><span class="lz-d">Đề xuất không được chọn (như tách LabFlow thành 6 microservice). Đóng băng vĩnh viễn trong Git — cấm sửa nội dung hay lùi ngược về <code>proposed</code>; nếu ràng buộc đổi thì viết ADR mới.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 3A</span><span class="lz-t"><code>superseded</code> (Bị thay thế — đóng kho)</span><span class="lz-d">Hoàn cảnh đã đổi. Bạn viết một ADR <strong>mới</strong> (<code>accepted</code>) khai báo <code>supersedes: &lt;mã-cũ&gt;</code> và CHỈ cập nhật metadata của ADR cũ thành <code>status: superseded</code> + <code>superseded-by: &lt;mã-mới&gt;</code>, giữ nguyên vẹn toàn bộ nội dung lịch sử.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 3B</span><span class="lz-t"><code>deprecated</code> (Ngừng dùng — đóng kho)</span><span class="lz-d">Tính năng hoặc phân hệ đó bị gỡ hẳn (không có quyết định thay thế). Giữ tệp đóng băng lưu trữ kèm trạng thái <code>deprecated</code>.</span></div>
</div>

<p>Hãy khắc cốt ghi tâm quy tắc vàng <strong>liên kết hai chiều (bidirectional linking)</strong> khi thay thế quyết định cũ: nếu ADR A chuyển sang <code>status: superseded</code> kèm <code>superseded-by: B</code>, thì ADR B <em>bắt buộc</em> phải tồn tại trong đúng Pull Request đó kèm <code>supersedes: A</code> (lưu ý rằng <code>supersedes</code> và <code>superseded-by</code> là cặp khoá YAML tự đặt của repo để script CI kiểm toán — Mục 4 sẽ đối chiếu rõ với MADR 4.0 gốc và <code>Log4brains</code>). Liên kết một chiều sẽ sinh ra lịch sử "mồ côi" — người đọc mở nhầm tệp ADR tháng 7 sẽ không hề hay biết nó đã bị thay hồi tháng 8 và cứ thế code theo luật cũ! Demo 2 và Demo 3 bắt lỗi liên kết và khoá bất biến toàn văn bản tự động.</p>

<div class="note-ct"><p><strong>Chuỗi tiến hoá quyết định có thật trên <code>cuongthai.com</code> (vì sao vòng đời <code>superseded</code> cứu nguy trong thực chiến):</strong> Nhìn cách kiến trúc deploy của chính <code>cuongthai.com</code> tiến hoá qua các sự cố thật thay vì lý thuyết suông:</p>
<ul>
  <li><strong>Quyết định giai đoạn đầu (sau này chuyển <code>superseded</code>):</strong> Dựng ảnh Docker trực tiếp trên một VPS 6 GB RAM và tự động deploy qua GitHub Actions mỗi khi push lên <code>main</code>. Vì sao lúc đầu nghe hợp lý: không phải dựng ảnh ở máy nhà, thao tác một mình nhanh gọn.</li>
  <li><strong>Các sự cố thật làm gãy giả định ban đầu:</strong> Dựng ảnh ngay trên VPS từng khiến hệ điều hành giết tiến trình vì hết RAM (<code>exit 137</code>) khi build song song, còn cache build phình tới <strong>7,6 GB</strong> trên đúng ổ đĩa chứa PostgreSQL (và ngày <strong>18/08/2026</strong> một lần deploy chết giữa chừng với lỗi <code>no space left on device</code> khi đĩa tụt còn 1,8 GB lúc build Next.js). Song song đó, ngày <strong>03/07/2026</strong> hai lượt deploy tự chạy khi push lên <code>main</code> đua nhau làm feed trả lỗi <code>500</code> vì schema CSDL đi sau ảnh mới; ngày <strong>06/07/2026</strong> lại đua lúc tạo lại container backend khiến container chết <code>Exited (137)</code> và để lại container mồ côi.</li>
  <li><strong>Quyết định thay thế (<code>accepted</code>):</strong> Chuyển sang dựng ảnh Docker ở máy nhà (12 nhân / 31 GB RAM), đẩy lên registry, VPS chỉ kéo ảnh về tráo container bằng <strong>một script chạy tay duy nhất</strong> theo trình tự cố định kèm smoke-test sau deploy (chặn <code>404</code> các route GET cốt lõi sau sự cố <code>02/07/2026</code> ảnh dựng dở thiếu <code>/api/v1/gifs</code>). Sau ngày <strong>23/09/2026</strong> (script đẩy <code>HEAD</code> lúc đẩy làm lọt 26 commit chưa deploy lên GitHub), quy trình chốt thêm bước khoá đúng mã commit SHA ngay khi bắt đầu.</li>
</ul>
<p>Nếu bạn chỉ <em>xoá bỏ</em> hoặc sửa đè âm thầm bản ADR đầu tiên, người cộng tác sau này (hoặc chính bạn một năm sau!) sẽ thắc mắc "Sao không bật auto-deploy khi push cho tiện như trên YouTube?" Giữ lại bản <code>superseded</code> nối hai chiều với bản mới giúp bảo toàn nguyên vẹn những vết sẹo vận hành đắt giá ấy mãi mãi.</p></div>

<p><strong>Góc kẻ xấu &amp; bảo mật (kẻ tấn công tìm gì trong kho ADR bị rò rỉ):</strong> ADR được viết bằng ngôn ngữ tự nhiên rõ ràng và thường phơi bày <em>mọi thứ</em> kẻ tấn công mong muốn biết: sơ đồ mạng nội bộ, dải IP riêng (<code>10.0.14.22</code>), chuỗi kết nối CSDL, danh sách nhà cung cấp API, ngưỡng giới hạn request và cả những điểm yếu kiến trúc đang nợ (ví dụ "tạm hoãn gắn rate limit cho endpoint X tới quý 3"). Nếu một đội bất cẩn đẩy trang tĩnh <code>Log4brains</code> của dự án nội bộ lên <strong>GitHub Pages công khai</strong> — hoặc dán nhầm token/mật khẩu vào ví dụ ADR — họ đang trao cho kẻ xấu một bản đồ trinh sát soạn sẵn. <strong>Cách phòng:</strong> (1) tuyệt đối không ghi IP thật, mật khẩu, chuỗi kết nối có credential hay API key trong ADR (chỉ dùng tên logic như <code>Primary Database</code> hoặc biến giữ chỗ <code>&lt;R2_BUCKET&gt;</code>); (2) triển khai cổng ADR của dự án kín sau đăng nhập nội bộ / intranet; (3) gắn máy quét bí mật &amp; IP riêng tự động trên <code>docs/adr/</code> trong CI cho mọi Pull Request (chạy thật ở Demo 2 &amp; Demo 3).</p>

<h3>4. Quy trình review ADR trên Pull Request — và mẫu MADR hoàn chỉnh cho LabFlow AI</h3>
<p>Một bản ADR không có ai review chỉ là nhật ký cá nhân. Coi ADR như mã nguồn thật — mở một Pull Request riêng ngay khi nó còn ở trạng thái <code>proposed</code> — sẽ biến quản trị kiến trúc thành thói quen bất đồng bộ nhanh gọn thay vì những buổi họp hội đồng lê thê hai tiếng đồng hồ:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở "PR ADR" riêng ở trạng thái <code>proposed</code> TRƯỚC KHI code nặng</div><div class="lz-nsub">Tách ADR thành PR riêng (hoặc commit đầu tiên) để đồng nghiệp tranh luận hướng đi trên 60 dòng Markdown — không vùi lấp trong PR tính năng 45 tệp khi mọi thứ đã quá muộn để đổi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chạy tự động cổng kiểm chất lượng, chuỗi kế thừa &amp; bảo mật trong CI</div><div class="lz-nsub">Trước khi con người mở đọc một dòng nào, CI chặn ngay ADR thiếu Decision Drivers, chỉ có 1 phương án, thiếu nhược điểm trung thực, gãy liên kết <code>supersedes</code>, sửa lén ADR <code>accepted</code> cũ hay lộ IP/bí mật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Review bất đồng bộ theo Bộ 6 câu kiểm ADR</div><div class="lz-nsub">Người review chất vấn giả định, hỏi "chuyện gì xảy ra khi lỗi mạng / tải tăng 10 lần?", gợi ý phương án bị bỏ sót và đối chiếu xem có vi phạm <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">kịch bản thuộc tính chất lượng</a> nào không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Khoá thời hạn tranh luận &amp; chốt trạng thái (<code>accepted</code> hoặc <code>rejected</code>)</div><div class="lz-nsub">Hạn chuẩn ở nhiều đội: 48–72 giờ góp ý bất đồng bộ. Nếu quyết định liên đội gây tranh cãi lớn, nâng lên quy trình RFC đầy đủ (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Bài 2.5</a>) hoặc áp dụng <strong>Advice Process</strong> (quy trình tham vấn: người cầm trịch tự chốt quyết định cuối sau khi hỏi ý kiến người có chuyên môn và những người chịu ảnh hưởng trực tiếp — sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Bài 12.2</a>). Ghi rõ tên người chốt cuối cùng ở mục <code>decision-makers</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Merge vào <code>main</code> &amp; tự cập nhật mục lục / cổng tri thức nội bộ</div><div class="lz-nsub">Sinh lại <code>docs/adr/README.md</code> (hoặc chạy <code>log4brains build</code> trong CI) và gắn dòng dẫn chiếu mã ADR ngay trong các adapter mã nguồn trọng yếu cùng tệp C4 <code>workspace.dsl</code>.</div></div></div>
</div>

<p><strong>Bộ 6 câu kiểm Review ADR (dùng ngay khi review PR đi làm hoặc đồ án SWP391):</strong></p>
<ol>
  <li><strong>Bài toán trước giải pháp:</strong> Phần Context có nêu rõ vấn đề và ràng buộc thực tế mà <em>không</em> lén cài sẵn đáp án vào câu hỏi không?</li>
  <li><strong>Động lực đo được:</strong> Các Decision Drivers có cụ thể (ví dụ "tránh lỗi Cloudflare <code>524</code> ~100–125 giây; gọn trong VPS 6 GB RAM") thay vì khẩu hiệu suông ("nhanh, dễ mở rộng, sạch") không?</li>
  <li><strong>Phương án thật sự nghiêm túc:</strong> Đã cân nhắc tối thiểu 2–3 lựa chọn khả thi, kể cả phương án "giữ nguyên thiết kế hiện tại" chưa?</li>
  <li><strong>Nhược điểm thẳng thắn:</strong> Phương án thắng cuộc có ghi ít nhất một dòng <code>Bad, because...</code> rõ ràng và cách đội sống chung với nó không?</li>
  <li><strong>Móc kiểm chứng:</strong> Mục <code>### Confirmation</code> có nêu rõ <em>cách</em> kiểm tra việc tuân thủ (integration test, fitness function Node/ArchUnit, benchmark tải hay chỉ số giám sát) không?</li>
  <li><strong>Vòng đời &amp; vệ sinh bảo mật:</strong> Nếu quyết định này thay thế một ADR cũ, tệp cũ đã được chuyển sang <code>superseded</code> kèm liên kết hai chiều chưa — và chắc chắn không lọt IP nội bộ, mật khẩu hay token API?</li>
</ol>

<p>Dưới đây là <strong>mẫu MADR hoàn chỉnh chạy thật</strong> của LabFlow AI (<code>chay/swarch-2-3-adr/labflow-adrs/docs/adr/20260815-async-redis-ai-safety-queue.md</code>) minh hoạ trọn vẹn một bản ADR thay thế (superseding) chuẩn mực — bạn có thể chép nguyên khuôn này vào repo dự án của mình:</p>

<pre><code class="language-text">---
status: accepted
date: 2026-08-15
decision-makers: Cuong (Tech Lead), Minh (Backend Dev)
consulted: Frontend Dev, Lab Manager
informed: Full LabFlow Team
supersedes: 20260701-sync-ai-safety-review
---

# 20260815 — Offload AI Lab-Safety Review to Redis Queue and Background Worker

## Context and Problem Statement

After expanding LabFlow AI safety checklists to multi-step electronics experiments, LLM Gateway calls
with fallback retries occasionally exceeded Cloudflare&#39;s ~100-125 second proxy cutoff (&#96;524&#96; error),
causing students to retry and submit duplicate bookings. We must revisit &#96;20260701-sync-ai-safety-review&#96;.

## Decision Drivers

* Eliminate Cloudflare &#96;524&#96; timeouts on &#96;POST /api/bookings&#96; even when LLM fallback triggers.
* Keep &#96;POST /api/bookings&#96; p95 response time under 400 ms (booking saved in &#96;PENDING_SAFETY_REVIEW&#96; state).
* Stay within the single 6 GB RAM VPS budget without adding Kafka or RabbitMQ.

## Considered Options

* **Option 1: Asynchronous job queue on existing Redis 7 + Node.js AI Safety Worker (&#96;202 Accepted&#96;)**
* **Option 2: Add Apache Kafka cluster for AI safety review jobs**
* **Option 3: Keep synchronous HTTP and increase Nginx timeout only**

## Decision Outcome

Chosen option: **Option 1: Asynchronous job queue on existing Redis 7 + Node.js AI Safety Worker**,
because Redis is already running on the VPS, decoupling eliminates &#96;524&#96; proxy timeouts, and the
booking row is saved first with an explicit pending state.

### Consequences

* Good, because &#96;POST /api/bookings&#96; p95 stays under 400 ms and students no longer trigger duplicate bookings on Cloudflare &#96;524&#96; timeouts.
* Bad, because the UI must handle eventual consistency (&#96;PENDING_SAFETY_REVIEW&#96; badge + status polling/SSE) and the worker requires idempotent retries plus a dead-letter queue.
* Neutral, because safety-check completion timestamps move from the HTTP access log to worker job telemetry.

### Confirmation

Confirmed by LabFlow integration tests verifying &#96;POST /api/bookings&#96; returns &#96;202 Accepted&#96; without
waiting for LLM calls, plus Structurizr &#96;workspace.dsl&#96; Dynamic view (&#96;BookingAsyncAiFlow&#96;) and CI
diagram check (&#96;ADR-0014&#96;).

## Pros and Cons of the Options

### Option 1: Asynchronous job queue on existing Redis 7 + Node.js AI Safety Worker

* Good, because &#96;POST /api/bookings&#96; returns fast and never trips Cloudflare&#39;s ~100-125s &#96;524&#96; timeout.
* Good, because reuses existing Redis 7 container and fits comfortably inside 6 GB RAM.
* Bad, because frontend must render a &#96;PENDING_SAFETY_REVIEW&#96; badge and poll/subscribe for the final result.
* Bad, because worker crashes require idempotent job handling and dead-letter tracking.

### Option 2: Add Apache Kafka cluster for AI safety review jobs

* Good, because Kafka provides durable partitioned log replay at very high throughput.
* Bad, because running Kafka brokers on a single 6 GB RAM VPS starves PostgreSQL and Next.js and adds
  heavy operational overhead for low booking volume (rejected).

### Option 3: Keep synchronous HTTP and increase Nginx timeout only

* Good, because zero code change in frontend or backend.
* Bad, because Cloudflare&#39;s upstream proxy cutoff (~100-125s) cannot be overridden by Nginx config alone,
  so &#96;524&#96; errors continue (rejected).</code></pre>

<p><strong>Hiểu rõ 3 vai trong YAML frontmatter &amp; các mục chuẩn của MADR 4.0:</strong></p>
<ul>
  <li><strong>Ba vai theo mô hình RACI ở frontmatter:</strong> <code>decision-makers</code> là <em>người chốt cuối cùng</em> chịu trách nhiệm phê duyệt/từ chối; <code>consulted</code> là <em>người được tham vấn hai chiều trước khi chốt</em> (chuyên gia kỹ thuật hoặc nhóm chịu ảnh hưởng trực tiếp có quyền góp ý); còn <code>informed</code> là <em>người được thông báo một chiều sau khi chốt</em> để nắm bối cảnh mà không cần duyệt.</li>
  <li><strong>Tiểu mục <code>### Consequences</code> &amp; dòng <code>* Neutral, because...</code> chuẩn MADR:</strong> Chuẩn MADR 4.0 chính thức đặt tiểu mục <code>### Consequences</code> ngay dưới <code>## Decision Outcome</code> (song song với <code>### Confirmation</code>) để tóm lược hệ quả thực tế của phương án được chọn, đồng thời cho phép dùng thêm dòng <code>* Neutral, because...</code> cho các tác động trung tính (không hẳn tốt hay xấu, ví dụ chuyển vị trí ghi dấu thời gian từ access log HTTP sang telemetry của worker). Nắm hai chi tiết này giúp bạn không bỡ ngỡ khi sinh mẫu trực tiếp từ <code>adr.github.io/madr</code>.</li>
  <li><strong>Phân biệt rạch ròi MADR 4.0 YAML frontmatter + khoá CI tự đặt với mẫu MADR 2.1.2 của <code>Log4brains</code>:</strong> 5 tệp ADR của LabFlow dùng <strong>YAML frontmatter MADR 4.0</strong> (<code>--- ... ---</code>) kèm hai khoá tự đặt của repo là <code>supersedes</code> và <code>superseded-by</code> để các script CI Node.js/Java đọc chuỗi kế thừa chắc chắn (MADR 4.0 gốc ghi <code>status: "superseded by ..."</code> thay vì tách khoá riêng). Ngược lại, CLI <strong><code>Log4brains</code></strong> (<code>thomvaill/log4brains</code>) dựa trên <strong>MADR 2.1.2</strong> (+ bản vá riêng) và đọc metadata từ <strong>danh sách gạch đầu dòng ngay dưới <code># Title</code></strong> — nó <em>không</em> parse YAML frontmatter MADR 3/4, đồng thời bổ sung thêm trạng thái <code>draft</code> cho bản nháp sơ khởi:</li>
</ul>

<pre><code class="language-text"><span class="tok-comment">// Phần đầu metadata mà CLI Log4brains thực sự parse (MADR 2.1.2 gạch đầu dòng — KHÔNG phải YAML frontmatter)</span>
# Offload AI Lab-Safety Review to Redis Queue and Background Worker

- Status: accepted  &lt;!-- draft | proposed | accepted | rejected | deprecated | superseded by [slug](slug.md) --&gt;
- Deciders: Cuong (Tech Lead), Minh (Backend Dev)
- Date: 2026-08-15
- Tags: backend, redis, ai-safety</code></pre>

<h3>5. Công cụ và cổng tri thức tìm kiếm được: Log4brains, adr-tools và Structurizr</h3>
<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Bài 0.3</a>, bạn đã làm quen sơ qua các lệnh cài CLI cơ bản của <code>adr-tools</code> và <code>log4brains</code>. Bây giờ ta đi sâu vào <strong>vì sao các đội Node.js và monorepo nhiều thành viên rất chuộng Log4brains</strong> — và nó giải quyết hai nỗi đau nào mà <code>adr-tools</code> thuần gặp phải khi dự án lớn lên:</p>
<ol>
  <li><strong>Triệt tiêu xung đột tên tệp trên Git bằng tiền tố ngày (<code>YYYYMMDD-slug.md</code>):</strong> Với cách đánh số tuần tự cổ điển của <code>adr-tools</code> (<code>0014-...</code>, <code>0015-...</code>), nếu Minh mở PR #41 tạo <code>0015-mqtt-telemetry.md</code> và Linh cùng ngày mở PR #42 tạo <code>0015-r2-sandbox.md</code>, cả hai PR cùng giành số <code>0015</code> — buộc người merge sau phải đổi số tay và dễ làm gãy đường dẫn chéo. <strong>Log4brains</strong> gắn tiền tố ngày (<code>20261128-mqtt-broker-for-esp32-telemetry.md</code>) nên các nhánh song song hầu như không bao giờ đụng số.</li>
  <li><strong>Gom ADR đa gói (monorepo) + dựng cổng web tĩnh tìm kiếm toàn văn:</strong> Chỉ cần một tệp cấu hình <code>.log4brains.yml</code> ở thư mục gốc repo, Log4brains quét đồng thời cả ADR toàn hệ thống (<code>./docs/adr</code>) lẫn ADR riêng từng gói (<code>./apps/api/docs/adr</code>, <code>./apps/web/docs/adr</code>), rồi dựng thành một website tĩnh có dòng thời gian, nhãn trạng thái (<code>Draft</code>, <code>Proposed</code>, <code>Accepted</code>, <code>Superseded</code>, <code>Rejected</code>, <code>Deprecated</code>) và thanh tìm kiếm toàn văn giúp PM, QA và thành viên mới tra cứu ngay trên trình duyệt mà không cần clone Git. <em>Lưu ý định dạng:</em> vì CLI <code>log4brains</code> parse danh sách gạch đầu dòng MADR 2.1.2 chứ không đọc YAML frontmatter MADR 3/4, đội nào chạy thẳng <code>log4brains</code> nên viết theo mẫu gạch đầu dòng đó (sinh từ <code>log4brains adr new</code>) hoặc thêm một bước chuyển đổi nhỏ từ YAML frontmatter sang bullet metadata trước khi chạy <code>log4brains build</code>.</li>
</ol>

<p>Dưới đây là tệp <code>.log4brains.yml</code> thật lưu tại <code>chay/swarch-2-3-adr/labflow-adrs/.log4brains.yml</code> (kèm đủ hai thư mục gói <code>./apps/api/docs/adr/</code> và <code>./apps/web/docs/adr/</code> tồn tại thật trong thư mục demo) cùng chuỗi lệnh dựng thường dùng <em>(các lệnh <code>npx log4brains</code> dưới đây chỉ minh hoạ — không chạy trong bài vì môi trường soạn không cài gói npm ngoài; Demo 1 chạy thật bộ máy đọc dòng thời gian và tự sinh mục lục bằng Node.js thuần trên 5 tệp YAML MADR 4.0 của LabFlow)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/swarch-2-3-adr/labflow-adrs/.log4brains.yml (cấu hình monorepo nhiều gói)</span>
project:
  name: LabFlow AI
  tz: Asia/Ho_Chi_Minh
  adrFolder: ./docs/adr
  packages:
    - name: labflow-api
      path: ./apps/api
      adrFolder: ./apps/api/docs/adr
    - name: labflow-web
      path: ./apps/web
      adrFolder: ./apps/web/docs/adr</code></pre>

<p><strong>Quy tắc phân ranh giới trong monorepo (gốc <code>./docs/adr</code> so với từng gói <code>./apps/&lt;pkg&gt;/docs/adr</code>):</strong> Đặt các quyết định <strong>xuyên gói hoặc liên quan hạ tầng dùng chung</strong> ở thư mục gốc <code>./docs/adr</code> (ví dụ chọn CSDL, hàng đợi Redis chạy xuyên API + Worker + giao diện Web, cơ chế xác thực, kiến trúc deploy VPS, hay chuẩn ADR toàn kho). Đặt các quyết định <strong>đóng kín bên trong một container/module duy nhất</strong> — không làm thay đổi hợp đồng API với gói khác — vào <code>adrFolder</code> riêng của gói đó (ví dụ chọn thư viện validate Zod hay Valibot trong <code>./apps/api/docs/adr</code>, hoặc chọn TanStack Query hay SWR trong <code>./apps/web/docs/adr</code>).</p>

<pre><code class="language-bash"><span class="tok-comment"># Quy trình lệnh Log4brains minh hoạ trên máy cá nhân / CI (dùng bullet metadata MADR 2.1.2; cần gói npm)</span>
npx log4brains adr new "Use MQTT broker for ESP32 telemetry"   <span class="tok-comment"># tạo docs/adr/YYYYMMDD-use-mqtt-broker-...md</span>
npx log4brains preview                                         <span class="tok-comment"># xem trước trực tiếp cục bộ có tự tải lại</span>
npx log4brains build --out ./dist-adr                          <span class="tok-comment"># dựng site tĩnh -&gt; chỉ đẩy lên intranet NỘI BỘ</span></code></pre>

<p>So sánh bốn hướng chọn công cụ ADR để bạn ghép vừa vặn với đội mình:</p>

<table>
<thead>
  <tr>
    <th>Hướng công cụ</th>
    <th>Quy ước tên tệp</th>
    <th>Điểm mạnh</th>
    <th>Giới hạn</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Markdown thuần + Script CI Node/Java (Demo 1–4)</strong></td>
    <td><code>YYYYMMDD-slug.md</code> hoặc <code>NNNN-slug.md</code></td>
    <td>Không phụ thuộc gói ngoài, dùng trọn YAML MADR 4.0 + khoá <code>supersedes</code>/<code>superseded-by</code>, tuỳ biến 100% luật CI (khoá bất biến toàn văn + quét bí mật + kiểm ưu/nhược theo từng phương án).</td>
    <td>Chưa có giao diện web tương tác nếu không ghép thêm cổng ADR hay trang tài liệu tĩnh.</td>
  </tr>
  <tr>
    <td><strong><code>adr-tools</code> (Nat Pryce, Bash CLI)</strong></td>
    <td><code>0001-slug.md</code></td>
    <td>Lâu đời, nhẹ gọn bằng shell; lệnh <code>adr new -s 2</code> tự cập nhật liên kết thay thế.</td>
    <td>Số tuần tự dễ xung đột giữa các PR song song; mặc định dùng mẫu Nygard (cần cấu hình lại nếu muốn MADR).</td>
  </tr>
  <tr>
    <td><strong><code>Log4brains</code> (Node.js CLI + Web tĩnh)</strong></td>
    <td><code>YYYYMMDD-slug.md</code></td>
    <td>Tiền tố ngày tránh xung đột, gom đa gói monorepo qua <code>packages</code>, web tĩnh tìm kiếm toàn văn, có thêm trạng thái <code>draft</code>.</td>
    <td>Chỉ parse metadata gạch đầu dòng MADR 2.1.2 (<code>- Status:</code>, <code>- Deciders:</code>, <code>- Date:</code>), KHÔNG đọc YAML frontmatter MADR 3/4; cần bước build Node.js và host nội bộ cho dự án kín.</td>
  </tr>
  <tr>
    <td><strong>Structurizr ADRs (<code>!adrs &lt;thư-mục-con&gt; madr</code> hoặc <code>log4brains</code> trong DSL)</strong></td>
    <td>Tuỳ bộ nhập (<code>adrtools</code> mặc định, <code>madr</code>, <code>log4brains</code> hoặc FQN riêng)</td>
    <td>Hiển thị ADR nằm ngay cạnh sơ đồ C4 trong cùng một không gian làm việc Structurizr (từ Bài 2.2).</td>
    <td>Bỏ trống <code>[type]</code> mặc định dùng <code>adrtools</code> (<code>AdrToolsDecisionImporter</code>, không đọc MADR/Log4brains); <code>&lt;path&gt;</code> tính tương đối từ thư mục chứa <code>workspace.dsl</code> và sandbox cấm đi ngược <code>../</code>, nên <code>workspace.dsl</code> phải nằm ở thư mục cha trực tiếp của thư mục ADR (ví dụ <code>docs/workspace.dsl</code> dùng <code>!adrs adr madr</code>, hoặc truyền FQN importer riêng nếu dùng khoá YAML tuỳ biến).</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đẩy bản dựng <code>Log4brains</code> của dự án nội bộ lên GitHub Pages công khai, hoặc để <code>docs/adr/README.md</code> cũ mốc.</strong> Hai lỗi kinh điển hay xảy ra ngay sau khi đội cài công cụ ADR: (1) một lập trình viên bật GitHub Pages công khai miễn phí cho lệnh <code>log4brains build</code> trên repo công ty/outsourcing, vô tình phơi toàn bộ lịch sử kiến trúc nội bộ lên Google Search; và (2) mọi người tự tạo tệp ADR mới trong VS Code nhưng quên chạy lại lệnh sinh mục lục <code>docs/adr/README.md</code>, làm thành viên mới nhìn vào mục lục cũ và bỏ sót cảnh báo <code>superseded</code>. Luôn đặt cổng ADR dự án kín sau xác thực nội bộ (hoặc phát hành dạng CI Artifact riêng / GitHub Enterprise Pages), và khoá độ tươi mục lục bằng SHA-256 trong CI (Demo 3, Cổng 5).</p></div>

<h3>6. Tự tay chạy thật: 4 demo kiểm soát ADR (TypeScript/Node.js &amp; Java 21 / Spring Boot)</h3>
<p>Mọi nguyên tắc ở trên chỉ bền vững khi kho Git tự kiểm chúng bằng mã chạy thật. Trong thư mục <code>chay/swarch-2-3-adr/</code>, ta dựng sẵn nhật ký quyết định thật của LabFlow AI (<code>labflow-adrs/docs/adr/</code> — 5 tệp MADR đủ các trạng thái <code>superseded</code>, <code>accepted</code>, <code>rejected</code>, <code>proposed</code>) cùng hai bản nháp cố tình cài lỗi trong <code>bad-adrs/</code>. Cả bốn kết quả bên dưới đều đo trên máy soạn (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong> — tốc độ trên máy bạn sẽ khác). Trên Node 22 LTS, Node chạy thẳng tệp <code>.ts</code> mặc định từ bản <strong>Node 22.18+</strong> (bản 22 cũ hơn chạy kèm cờ <code>node --experimental-strip-types ...</code>).</p>

<h4>Demo 1 — Dựng đồ thị vòng đời &amp; kế thừa ADR và tự sinh <code>docs/adr/README.md</code></h4>
<p><code>01-adr-lifecycle-graph.ts</code> phân tích cả 5 tệp MADR trong <code>labflow-adrs/docs/adr/</code>, thống kê số lượng từng trạng thái, lần theo chuỗi thay thế hai chiều (<code>20260701-sync-ai-safety-review ==&gt; 20260815-async-redis-ai-safety-queue</code>) và tự xuất tệp mục lục <code>README.md</code> kèm mã băm SHA-256 12 ký tự:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-2-3-adr/01-adr-lifecycle-graph.ts</span>
const records = loadAdrDirectory(ADR_DIR);
const chains = records.filter((r) =&gt; r.supersedes);
for (const c of chains) {
  console.log(&#96;  &#36;{c.supersedes} (superseded) ==&gt; &#36;{c.id} (&#36;{c.status})&#96;);
}
const indexMd = generateAdrIndexMarkdown(records);
fs.writeFileSync(INDEX_PATH, indexMd, &#39;utf8&#39;);
console.log(&#96;&#92;n--- Auto-Generated Index: docs/adr/README.md (sha256=&#36;{sha256Short(indexMd)}) ---&#96;);</code></pre>

<pre><code class="language-bash">node chay/swarch-2-3-adr/01-adr-lifecycle-graph.ts</code></pre>

<div class="out">=== LABFLOW AI — ADR LIFECYCLE &amp; LINEAGE GRAPH ===
Source folder: labflow-adrs/docs/adr (5 ADRs parsed)
Status breakdown: accepted=2, proposed=1, rejected=1, superseded=1, deprecated=0

--- Chronological Decision Timeline ---
  2026-07-01 [SUPERSEDED] 20260701-sync-ai-safety-review
             Title: 20260701 — Run AI Lab-Safety Review Synchronously Inside Booking HTTP Request
             --&gt; superseded-by: 20260815-async-redis-ai-safety-queue
  2026-08-15 [ACCEPTED  ] 20260815-async-redis-ai-safety-queue
             Title: 20260815 — Offload AI Lab-Safety Review to Redis Queue and Background Worker
             &lt;-- supersedes:    20260701-sync-ai-safety-review
  2026-09-10 [REJECTED  ] 20260910-split-into-six-microservices
             Title: 20260910 — Split LabFlow MVP into Six Independent Microservices
  2026-11-28 [PROPOSED  ] 20261128-mqtt-broker-for-esp32-telemetry
             Title: 20261128 — Switch ESP32 Lab Telemetry Ingestion from HTTP Polling to MQTT Broker
  2026-12-02 [ACCEPTED  ] 20261202-madr-and-adr-lifecycle
             Title: 20261202 — Standardize LabFlow Architecture Decisions on MADR 4.0, Immutable Lifecycle, and Date-Prefixed Naming

--- Superseding Chains (Immutable History Evolution) ---
  20260701-sync-ai-safety-review (superseded) ==&gt; 20260815-async-redis-ai-safety-queue (accepted)

--- Auto-Generated Index: docs/adr/README.md (sha256=ce5af0ea5073) ---
# LabFlow AI — Architecture Decision Log (Auto-Generated)

&gt; Do not edit manually. Regenerate via &#96;node chay/swarch-2-3-adr/01-adr-lifecycle-graph.ts&#96;.

| ID | Date | Status | Title | Lineage |
|---|---|---|---|---|
| [20260701-sync-ai-safety-review](./20260701-sync-ai-safety-review.md) | 2026-07-01 | &#96;superseded&#96; | 20260701 — Run AI Lab-Safety Review Synchronously Inside Booking HTTP Request | superseded by &#96;20260815-async-redis-ai-safety-queue&#96; |
| [20260815-async-redis-ai-safety-queue](./20260815-async-redis-ai-safety-queue.md) | 2026-08-15 | &#96;accepted&#96; | 20260815 — Offload AI Lab-Safety Review to Redis Queue and Background Worker | supersedes &#96;20260701-sync-ai-safety-review&#96; |
| [20260910-split-into-six-microservices](./20260910-split-into-six-microservices.md) | 2026-09-10 | &#96;rejected&#96; | 20260910 — Split LabFlow MVP into Six Independent Microservices | — |
| [20261128-mqtt-broker-for-esp32-telemetry](./20261128-mqtt-broker-for-esp32-telemetry.md) | 2026-11-28 | &#96;proposed&#96; | 20261128 — Switch ESP32 Lab Telemetry Ingestion from HTTP Polling to MQTT Broker | — |
| [20261202-madr-and-adr-lifecycle](./20261202-madr-and-adr-lifecycle.md) | 2026-12-02 | &#96;accepted&#96; | 20261202 — Standardize LabFlow Architecture Decisions on MADR 4.0, Immutable Lifecycle, and Date-Prefixed Naming | — |</div>

<h4>Demo 2 — Chạy bộ kiểm chất lượng &amp; bảo mật MADR 8 luật (bắt lỗi đóng dấu cho có &amp; lộ bí mật)</h4>
<p><code>02-madr-quality-and-security-linter.ts</code> kiểm toán cả <code>bad-adrs/</code> (hai bản nháp lỗi: một tệp <code>superseded</code> mồ côi thiếu liên kết và một bản nháp Redis "đóng dấu cho có" làm lộ IP nội bộ, chuỗi DB chứa mật khẩu cùng API token) lẫn bộ ADR chuẩn của LabFlow. Hãy chú ý cách Luật 6 tách mục <code>## Pros and Cons of the Options</code> theo từng tiểu mục <code>### &lt;Option&gt;</code> để một ADR thiên vị không thể viết 0 nhược điểm cho Option 1 rồi dồn 2 nhược điểm dìm Option 2 mà vẫn lọt qua:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Lõi luật kiểm ưu/nhược theo từng phương án &amp; quét bảo mật từ chay/swarch-2-3-adr/lib/adr-engine.ts</span>
const prosCons = r.sections.get(&#39;pros and cons of the options&#39;) ?? &#39;&#39;;
const optionBlocks = extractOptionProsCons(prosCons);
for (const opt of optionBlocks) {
  if (opt.goodCount &lt; 1 || opt.badCount &lt; 1) {
    issues.push({ file: r.fileName, rule: &#39;MISSING_HONEST_CONS&#39;, severity: &#39;ERROR&#39;,
      message: &#96;Option "&#36;{opt.option}" has &#36;{opt.goodCount} "Good, because" and &#36;{opt.badCount} "Bad, because"; each option needs &gt;=1 Good and &gt;=1 Bad&#96; });
  }
}
if (/&#92;b(?:postgres|postgresql|mysql|mongodb|redis):&#92;/&#92;/[^&#92;/&#92;s:@]+:[^&#92;/&#92;s@]+@/i.test(r.rawContent)) {
  issues.push({ file: r.fileName, rule: &#39;SECURITY_DB_CREDENTIALS&#39;, severity: &#39;ERROR&#39;,
    message: &#39;Connection string with embedded password found in ADR text&#39; });
}</code></pre>

<pre><code class="language-bash">node chay/swarch-2-3-adr/02-madr-quality-and-security-linter.ts</code></pre>

<div class="out">=== MADR QUALITY &amp; SECURITY AUDIT: Defective Drafts (bad-adrs/) ===
Scanned 2 ADR file(s) across 8 governance &amp; security rules.
Result: FAIL (13 issues found):
  01. [ORPHAN_SUPERSEDED] 20260705-orphan-superseded.md: Status is "superseded" but frontmatter "superseded-by" is missing
  02. [FILENAME_CONVENTION] bad-redis-no-date.md: Expected YYYYMMDD-kebab-case.md (conflict-free date prefix), got "bad-redis-no-date.md"
  03. [INVALID_STATUS] bad-redis-no-date.md: Status "approved-by-boss" is not in [proposed, accepted, rejected, deprecated, superseded]
  04. [MISSING_DECISION_MAKERS] bad-redis-no-date.md: Frontmatter "decision-makers" is missing (no accountable reviewer/owner)
  05. [BROKEN_SUPERSEDED_BY] bad-redis-no-date.md: Frontmatter "superseded-by: 20261099-missing-target-adr" points to a non-existent ADR
  06. [MISSING_DECISION_DRIVERS] bad-redis-no-date.md: Missing "## Decision Drivers" with measurable criteria/constraints
  07. [TOO_FEW_OPTIONS] bad-redis-no-date.md: Found 1 considered option(s); need at least 2 real alternatives to show trade-offs
  08. [MISSING_HONEST_CONS] bad-redis-no-date.md: Found 1 "### &lt;Option&gt;" subsection(s) in Pros and Cons; need at least 2 options evaluated fairly
  09. [MISSING_HONEST_CONS] bad-redis-no-date.md: Option "Option 1: Redis" has 2 "Good, because" and 0 "Bad, because"; each option needs &gt;=1 Good and &gt;=1 Bad
  10. [MISSING_CONFIRMATION] bad-redis-no-date.md: Missing "### Confirmation" section explaining how CI/tests/metrics verify compliance
  11. [SECURITY_PRIVATE_IP] bad-redis-no-date.md: Private IPv4 address leaked in ADR text (never publish internal topology IPs)
  12. [SECURITY_SECRET_TOKEN] bad-redis-no-date.md: API key or credential token pattern leaked in ADR text
  13. [SECURITY_DB_CREDENTIALS] bad-redis-no-date.md: Connection string with embedded password found in ADR text

=== MADR QUALITY &amp; SECURITY AUDIT: LabFlow AI Production ADRs (labflow-adrs/docs/adr/) ===
Scanned 5 ADR file(s) across 8 governance &amp; security rules.
Result: PASS (0 issues) — ready for PR merge &amp; internal ADR portal build.</div>

<h4>Demo 3 — Khoá tính bất biến chỉ thêm &amp; độ tươi mục lục trong CI bằng <code>node:test</code></h4>
<p>Trong kho Git thật, sớm muộn cũng có người muốn "cho nhanh" bằng cách mở tệp ADR đã chốt sửa thẳng Context, Decision Drivers hay Decision Outcome tại chỗ — hoặc lùi trạng thái một ADR đã <code>rejected</code>/<code>superseded</code> — thay vì viết ADR mới. <code>03-adr-ci-immutability-gate.test.ts</code> chạy năm cổng CI tự động bằng <code>node:test</code> tích hợp sẵn: (1) băm <em>toàn bộ</em> các mục nội dung thân bài để chặn sửa lén ADR <code>accepted</code>; (2) đóng băng các trạng thái kết thúc (<code>rejected</code>, <code>superseded</code>, <code>deprecated</code>) khỏi mọi chỉnh sửa nội dung hay lùi trạng thái; (3) cho phép chuyển tiến hợp lệ (<code>accepted -&gt; superseded</code> kèm ADR thay thế hai chiều, hoặc <code>accepted -&gt; deprecated</code>) khi giữ nguyên vẹn nội dung gốc; (4) kiểm toán cả 5 ADR LabFlow và chứng minh Luật 6 bắt được ADR 2 phương án thiên vị; và (5) đối chiếu mã băm SHA-256 của <code>docs/adr/README.md</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-2-3-adr/03-adr-ci-immutability-gate.test.ts</span>
test(&#39;CI Gate 1: blocks silent rewrite of ANY section (Outcome, Context, Drivers, Pros/Cons) on Accepted ADR&#39;, () =&gt; {
  const original = parseAdrFile(path.join(ADR_DIR, &#39;20260815-async-redis-ai-safety-queue.md&#39;));
  const tamperedContext: AdrRecord = { ...original, sections: new Map(original.sections) };
  tamperedContext.sections.set(
    &#39;context and problem statement&#39;,
    &#39;Silently altered historical context to hide earlier Cloudflare 524 timeouts.&#39;
  );
  const verdict = checkAdrPrImmutability(original, tamperedContext, []);
  assert.equal(verdict.allowed, false);
  assert.match(verdict.reason, /IMMUTABILITY_VIOLATION/);
});</code></pre>

<pre><code class="language-bash">node --no-warnings --test --test-reporter=spec chay/swarch-2-3-adr/03-adr-ci-immutability-gate.test.ts</code></pre>

<div class="out">✔ CI Gate 1: blocks silent rewrite of ANY section (Outcome, Context, Drivers, Pros/Cons) on Accepted ADR (1.467292ms)
✔ CI Gate 2: freezes terminal ADRs (rejected/superseded/deprecated) against edits or backward transitions (0.620209ms)
✔ CI Gate 3: permits Accepted -&gt; Superseded (paired) and Accepted -&gt; Deprecated with full body intact (0.304834ms)
✔ CI Gate 4: LabFlow ADRs pass 8-rule audit and Rule 6 catches biased per-option Pros/Cons (2.5695ms)
✔ CI Gate 5: docs/adr/README.md index matches generated SHA-256 (zero drift) (0.449291ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 108.126417</div>

<h4>Demo 4 — Bộ kiểm toán vòng đời ADR bằng Java 21 thuần (+ Bên Spring Boot)</h4>
<p>Các đội backend Java / Spring Boot cũng chạy được trọn vẹn kỷ luật kiểm toán ADR ấy (quy ước tên tệp, trạng thái hợp lệ, liên kết hai chiều <code>supersedes</code>/<code>superseded-by</code>, cân bằng <code>Good, because</code> &amp; <code>Bad, because</code> trên từng phương án, quét IP nội bộ, API token và chuỗi kết nối DB chứa mật khẩu, đồng thời bỏ qua <code>README.md</code> và <code>template.md</code>) ngay trong bộ test Maven/Gradle mà không cần thêm thư viện ngoài. Trước tiên, chạy tệp JDK 21 thuần (<code>04-JavaAdrLifecycleAuditor.java</code>) quét đúng thư mục <code>labflow-adrs/docs/adr/</code>:</p>

<pre><code class="language-bash">java chay/swarch-2-3-adr/04-JavaAdrLifecycleAuditor.java</code></pre>

<div class="out">=== JAVA 21 ADR LIFECYCLE &amp; GOVERNANCE AUDITOR ===
Directory: chay/swarch-2-3-adr/labflow-adrs/docs/adr (5 ADR files)
Status summary: {accepted=2, proposed=1, rejected=1, superseded=1, deprecated=0}
Audit verdict: PASS (0 errors)
ADR Graph Fingerprint (SHA-256, 12 chars): 3af22e9f8788

--- Active &amp; Historical Decision Table ---
  2026-07-01 | SUPERSEDED | 20260701-sync-ai-safety-review               | superseded-by 20260815-async-redis-ai-safety-queue
  2026-08-15 | ACCEPTED   | 20260815-async-redis-ai-safety-queue         | supersedes 20260701-sync-ai-safety-review
  2026-09-10 | REJECTED   | 20260910-split-into-six-microservices        | standalone
  2026-11-28 | PROPOSED   | 20261128-mqtt-broker-for-esp32-telemetry     | standalone
  2026-12-02 | ACCEPTED   | 20261202-madr-and-adr-lifecycle              | standalone</div>

<p><strong>Bên Spring Boot — gắn kiểm toán ADR vào JUnit 5 &amp; Structurizr DSL:</strong> Trong dự án Maven/Gradle Spring Boot, bạn đặt <code>docs/adr/</code> ngay cạnh <code>src/</code> và nối ở hai chỗ: (1) đặt tệp Structurizr <code>workspace.dsl</code> ở thư mục cha trực tiếp của thư mục ADR (ví dụ <code>docs/workspace.dsl</code> phía trên <code>docs/adr/</code> — không đặt sâu trong <code>docs/c4/</code> vì Structurizr tính đường dẫn tương đối từ thư mục chứa <code>workspace.dsl</code> và sandbox cấm đi ngược <code>../</code>) rồi khai báo rõ bộ nhập <code>!adrs adr madr</code> hoặc <code>!adrs adr log4brains</code> (bỏ trống loại sẽ mặc định dùng <code>adrtools</code> vốn không đọc được MADR/Log4brains; truyền FQN importer riêng nếu muốn Structurizr đọc khoá YAML tuỳ biến như <code>supersedes</code>/<code>superseded-by</code>); và (2) gọi trực tiếp <code>JavaAdrLifecycleAuditor.auditDirectory(adrDir)</code> bên trong một bài test JUnit 5 để <code>mvn test</code> chạy trọn vẹn bộ kiểm toán JDK 21 (trạng thái vòng đời, liên kết hai chiều, ưu/nhược từng phương án, IP nội bộ, API token, chuỗi DB có mật khẩu, và tự lọc bỏ <code>README.md</code> lẫn <code>template.md</code>) <em>(đoạn này chỉ minh hoạ — cần dự án Maven/Gradle có JUnit 5 và AssertJ; chính hàm <code>auditDirectory</code> đã chạy thật ở Demo 4 phía trên)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ test JUnit 5 bên Spring Boot (không chạy trong sandbox; gọi thẳng auditDirectory từ Demo 4)</span>
import org.junit.jupiter.api.Test;
import java.nio.file.Path;
import static org.assertj.core.api.Assertions.assertThat;

class AdrGovernanceTest {
    @Test
    void everyLabFlowAdrHasValidLifecycleAndZeroSecretLeaks() throws Exception {
        Path adrDir = Path.of("docs/adr");
        assertThat(adrDir).isDirectory();
        JavaAdrLifecycleAuditor.AuditReport report = JavaAdrLifecycleAuditor.auditDirectory(adrDir);
        assertThat(report.docs()).isNotEmpty();
        assertThat(report.errors())
            .as("ADR governance audit failed for %s", adrDir)
            .isEmpty();
    }
}</code></pre>

<h3>7. Đánh đổi của quản trị ADR có cấu trúc và ADR-0015 cho LabFlow AI</h3>
<p>Ngay cả một thực hành tài liệu rất tốt cũng có cái giá thật — hãy dùng có chủ đích, đừng máy móc:</p>
<ul>
  <li><strong>Được gì:</strong> Bộ nhớ tổ chức bền vững kể cả khi thành viên đổi nhóm hay nghỉ việc; người mới nắm bối cảnh trong 15 phút thay vì hỏi vòng quanh; dứt tranh luận lặp lại; bảo vệ vững vàng trước hội đồng đồ án và review khách hàng; CI tự chặn sửa lén lịch sử và lộ bí mật.</li>
  <li><strong>Mất gì:</strong> Viết một bản MADR có chiều sâu tốn 30–60 phút cộng thêm 1–2 ngày chờ review PR bất đồng bộ trước khi bắt tay code lớn; duy trì bộ linter CI và bước dựng <code>Log4brains</code> nội bộ tốn thêm một mắt xích nhỏ trong đường ống build.</li>
  <li><strong>Khi nào KHÔNG viết MADR đầy đủ trên LabFlow AI:</strong>
    <ul>
      <li><em>Lựa chọn code lặt vặt, dễ đảo ngược</em> (đổi tên hàm phụ nội bộ, chỉnh khoảng cách CSS, chọn luật format) — chỉ cần một commit message rõ ràng hoặc một đoạn Y-Statement 4 dòng ngay trong mô tả PR.</li>
      <li><em>Bản thử nghiệm hackathon 48 giờ dùng một lần</em> sẽ xoá vào thứ Hai — chỉ viết ADR nếu bản thử đó được giữ lại đưa vào sản phẩm thật.</li>
      <li><em>Vá sự cố khẩn cấp lúc 2 giờ sáng trên production:</em> Cứu hệ thống sống lại trước đã! Sáng hôm sau hãy viết một bản ADR hồi cứu (retrospective ADR) giải thích vì sao giải pháp tình thế đó tồn tại và điều kiện nào thì thay thế nó.</li>
    </ul>
  </li>
</ul>

<div class="callout ok">
<p><strong>ADR-0015 (<code>20261202-madr-and-adr-lifecycle.md</code>): Chuẩn hoá quyết định kiến trúc LabFlow theo MADR 4.0, vòng đời bất biến và tên tệp gắn ngày</strong></p>
<ul>
  <li><strong>Trạng thái (Status):</strong> Đã chấp nhận — Accepted (nối tiếp từ <code>ADR-0014</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>).</li>
  <li><strong>Bối cảnh (Context):</strong> LabFlow AI đã tích luỹ tới 15 quyết định kiến trúc qua Chương 0–2. Ghi chép tự do dễ bỏ sót phương án bị loại, xung đột số thứ tự tên tệp giữa các PR song song, hoặc bị sửa đè âm thầm sau khi đã chốt.</li>
  <li><strong>Quyết định (Decision):</strong> Chuẩn hoá mọi quyết định có ý nghĩa kiến trúc theo <strong>YAML frontmatter MADR 4.0</strong> + cặp khoá tự đặt <code>supersedes</code>/<code>superseded-by</code> với tên tệp tránh xung đột <code>YYYYMMDD-slug.md</code> (lấy cảm hứng từ <code>Log4brains</code>) trong <code>docs/adr/</code>, khoá bất biến toàn bộ các mục thân bài cho cả 4 trạng thái đã chốt (<code>accepted</code>, <code>rejected</code>, <code>superseded</code>, <code>deprecated</code>), và chạy cổng CI tự động (kiểm ưu/nhược theo từng phương án, quét bí mật/IP, khoá bất biến và khớp SHA-256 mục lục). Cho phép dùng Y-Statement gọn trong PR cho lựa chọn cục bộ nhỏ; đội nào dựng thẳng bằng CLI <code>log4brains</code> sẽ dùng bullet metadata MADR 2.1.2 hoặc bước chuyển đổi nhỏ trước khi build.</li>
  <li><strong>Phương án bị loại (Rejected Alternatives):</strong> (1) Mẫu Nygard (2011) tối giản + <code>adr-tools</code> đánh số tuần tự — dễ bỏ quên mục phương án bị loại và đụng số tệp khi nhiều người mở PR song song; (2) Ghi trên Notion/Confluence ngoài Git — tách rời lịch sử commit/PR và không kiểm tự động trong CI được.</li>
  <li><strong>Hệ quả (Consequences):</strong> <em>Được:</em> Đủ chuỗi kế thừa quyết định, kiểm toán CI chắc chắn, không còn ADR "đóng dấu cho có". <em>Mất:</em> Tốn công viết ban đầu nhiều hơn cho mỗi quyết định, cần bước chuyển định dạng nếu ghép CLI <code>log4brains</code> và phải giữ kỷ luật chỉ host cổng ADR tĩnh nội bộ.</li>
  <li><strong>Điều kiện xem lại &amp; Khi nào KHÔNG dùng:</strong> Xem lại nếu tổ chức triển khai cổng developer tập trung (như Backstage TechDocs) đọc thẳng MADR 4.0 YAML. KHÔNG bắt viết MADR đầy đủ cho refactor trong một tệp hay bản vá nóng sự cố (viết ADR hồi cứu sau khi đã khôi phục dịch vụ).</li>
</ul>
</div>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>"PR ADR trước, PR Code sau":</strong> Các đội kỹ thuật mạnh luôn mở một PR nhỏ khoảng 60 dòng <em>chỉ chứa</em> tệp MADR trạng thái <code>proposed</code> trước khi ai đó dành năm ngày viết code. Nếu anh senior phát hiện lỗi chết người ở hàng đợi hay lược đồ dữ liệu, đổi hướng chỉ tốn 20 phút sửa Markdown thay vì vứt đi 2.000 dòng TypeScript/Java.</li>
  <li><strong>Lá chắn khi làm outsourcing &amp; bàn giao khách hàng (FPT Software &amp; dự án doanh nghiệp):</strong> Ở dự án outsourcing, PM khách hàng và yêu cầu hay thay đổi theo quý. Khi sáu tháng sau PM khách hỏi <em>"Sao hồi trước bên em không làm dự phòng đa vùng active-active?"</em>, việc mở đúng bản MADR có ngày tháng, chữ ký duyệt cho thấy ràng buộc ngân sách của chính khách hàng và phương án đa vùng đã bị loại sẽ biến buổi đổ lỗi căng thẳng thành cuộc thương lượng đổi phạm vi êm đẹp.</li>
  <li><strong>Gắn đường dẫn ADR ngay trong code và báo cáo sự cố (postmortem):</strong> Thêm đúng một dòng chú thích kiểu <code>// Lý do dùng Redis worker thay vì gọi LLM đồng bộ: xem docs/adr/20260815-async-redis-ai-safety-queue.md</code> ngay phía trên đoạn code không hiển nhiên để người đọc sau không vô tình phá bỏ "Hàng rào Chesterton". Và mỗi khi sự cố production buộc đổi kiến trúc (như chuỗi sự cố đua deploy của <code>cuongthai.com</code>), luôn đưa mục "viết ADR thay thế bản cũ" thành đầu việc bắt buộc của postmortem.</li>
  <li><strong>Dùng cổng CI tự động thay cho hội đồng duyệt giấy tờ quan liêu:</strong> Thay vì chờ hai tuần để một "Hội đồng Kiến trúc" họp hàng tháng duyệt slide, các đội hiện đại kết hợp review PR bất đồng bộ với bài test CI chạy chưa tới 100 ms (Demo 3) — mở đường cho <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3 (Fitness Function)</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-4-quan-tri">Bài 12.4 (Quản trị kiến trúc không tháp ngà)</a>.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] "Đội mình đã có commit message Git và mô tả Pull Request rồi. Sao phải mất công giữ thêm các tệp ADR riêng?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Commit message và PR được sắp theo dòng thời gian của <em>diff code</em>, không phải theo các đánh đổi kiến trúc. Sáu tháng sau, không ai lục nổi trong 800 PR đã merge xem PR nào giải thích vì sao chọn hàng đợi Redis thay vì Kafka, hay PR nào đã lật ngược lựa chọn cũ. ADR chắt lọc riêng những chữ 'vì sao' quan trọng tầm kiến trúc — kèm phương án bị loại và trạng thái vòng đời (<code>accepted</code> vs. <code>superseded</code>) — đặt trong một thư mục tra cứu được ngay cạnh mã nguồn."</li>
      <li><em>Câu hỏi đào sâu ("vì sao"):</em> "Vậy lúc nào thì chỉ cần mô tả PR là đủ?" — Trả lời: Với các thay đổi nhỏ, cục bộ, dễ đảo ngược; chỉ cần viết một đoạn Y-Statement ngắn ngay trong mô tả PR thay vì tạo tệp ADR riêng.</li>
      <li><em>Lỗi hay gặp:</em> Đáp "ADR thay thế cho comment code và PR review" — thật ra chúng bổ trợ nhau ở các tầng độ cao khác nhau.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 0–1 năm] "Sáu tháng trước đội viết một bản ADR trạng thái Accepted chọn gọi HTTP đồng bộ. Hôm nay bị timeout nên đổi sang Redis worker. Mình nên sửa đè tệp ADR cũ hay xoá nó đi?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Không xoá và cũng không sửa đè âm thầm nội dung quyết định cũ. Nhật ký ADR giống sổ cái kế toán chỉ thêm: ta viết một tệp ADR <strong>mới</strong> nêu bối cảnh mới (sự cố timeout), các phương án và quyết định Redis worker kèm <code>supersedes: &lt;mã-cũ&gt;</code>, đồng thời CHỈ cập nhật metadata trạng thái ở tệp cũ sang <code>superseded</code> kèm <code>superseded-by: &lt;mã-mới&gt;</code> trong cùng một Pull Request."</li>
      <li><em>Câu hỏi đào sâu ("vì sao"):</em> "Sao không xoá quách tệp cũ đi cho gọn khi nó đã lỗi thời?" — Trả lời: Xoá đi sẽ làm mất dấu <em>vì sao</em> đội từng chọn cách đơn giản ban đầu và đúng ngưỡng nào đã làm nó gãy, khiến người sau rất dễ đi lại vết xe đổ cũ.</li>
      <li><em>Lỗi hay gặp:</em> Đáp "Cứ sửa thẳng tệp cũ vì Git log vẫn giữ lịch sử mà" — hầu như không ai gõ <code>git log -p docs/adr/</code> mỗi lần đọc tài liệu; chuỗi thay thế phải hiển thị rõ ràng ngay trên bề mặt.</li>
    </ul>
  </li>
  <li><strong>[Mid / 1–2 năm] "Khi nào bạn chọn mẫu Nygard (2011) và khi nào chọn MADR — dấu hiệu lớn nhất cho thấy một bản ADR vô dụng là gì?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Mẫu Nygard 4 mục rất hợp đội siêu nhỏ hoặc dự án solo cần tốc độ tối đa và người viết đã quen tự ghi đủ đánh đổi. Còn MADR phát huy rõ sức mạnh ở đội nhiều lập trình viên, dự án doanh nghiệp và đồ án vì các mục <em>Decision Drivers</em>, <em>Considered Options</em>, <em>Pros/Cons</em> và <em>Confirmation</em> buộc tác giả không được bỏ sót phương án bị loại. Dấu hiệu đỏ số 1 của một bản ADR vô dụng là <strong>không ghi nổi một nhược điểm trung thực nào của phương án được chọn</strong> (biến thành tờ rơi quảng cáo viết sau khi code xong)."</li>
      <li><em>Câu hỏi đào sâu ("vì sao"):</em> "Làm sao ngăn đồng nghiệp đẩy ADR kiểu 'đóng dấu cho có' vào <code>main</code>?" — Trả lời: Đưa quy ước mở PR ADR <em>trước khi</em> code nặng và chạy một linter CI nhẹ (như Demo 2 &amp; Demo 3) kiểm tối thiểu 2 phương án, có dòng <code>Bad, because</code> trung thực, có mục Confirmation và không lộ bí mật.</li>
      <li><em>Lỗi hay gặp:</em> Khẳng định "MADR lúc nào cũng hơn Nygard" — ép mẫu nặng lên những quyết định nhỏ chỉ gây mệt mỏi ADR khiến cả đội bỏ viết luôn.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ năm] "Công ty đã có thư mục <code>docs/adr/</code> nhưng các đội vẫn cãi đi cãi lại chuyện cũ và chẳng ai đọc ADR. Bạn chẩn đoán và sửa thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Trước hết tìm đúng nguyên nhân vì sao không ai đọc: thường do (a) mệt mỏi ADR vì ghi cả chuyện lặt vặt, (b) mục lục cũ và thiếu liên kết <code>superseded</code> nên người đọc không tin nổi cái nào còn hiệu lực, (c) viết ADR đối phó sau khi đã code mà không review thật trên PR, và (d) khó tìm kiếm rải rác trên nhiều gói/repo. Tôi xử lý bằng bốn bước: siết chặt phạm vi chỉ giữ Quyết định có ý nghĩa kiến trúc; chuyển sang đặt tên ngày <code>YYYYMMDD-slug.md</code> + dựng cổng tìm kiếm nội bộ (<code>Log4brains</code> hoặc TechDocs) gom đa gói; cài cổng CI nhẹ kiểm bất biến, liên kết hai chiều và độ tươi mục lục; cuối cùng lồng ADR vào tài liệu onboarding, chú thích ở ranh giới code quan trọng và quy trình postmortem."</li>
      <li><em>Câu hỏi đào sâu ("vì sao"):</em> "Khi triển khai trang tĩnh <code>Log4brains</code> tự động cho công ty, cần canh chừng rủi ro bảo mật nào?" — Trả lời: Đảm bảo bản dựng chỉ đặt sau xác thực nội bộ (tuyệt đối không bật GitHub Pages công khai cho sản phẩm đóng) và quét Markdown trong CI để chặn lọt IP nội bộ, chuỗi kết nối CSDL hay API key.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất lập thêm buổi họp Hội đồng Kiến trúc hằng tuần chặn mọi PR — thủ tục quan liêu giết chết văn hoá ADR còn nhanh hơn không có quy trình.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-2-3-adr/01-adr-lifecycle-graph.ts</code> rồi mở xem tệp vừa tự sinh tại <code>chay/swarch-2-3-adr/labflow-adrs/docs/adr/README.md</code>. Lần theo dấu xem <code>20260701-sync-ai-safety-review</code> nối hai chiều tới <code>20260815-async-redis-ai-safety-queue</code> ra sao và đề xuất microservice trạng thái <code>rejected</code> được lưu kho thế nào.</li>
  <li>Chạy <code>node chay/swarch-2-3-adr/02-madr-quality-and-security-linter.ts</code> và rà từng lỗi trong 13 lỗi bắt được ở <code>chay/swarch-2-3-adr/bad-adrs/</code>. Thử sửa tệp <code>20260705-orphan-superseded.md</code> hoặc thêm tạm tệp thay thế để thấy lỗi mồ côi biến mất, sau đó khôi phục lại bản mẫu ban đầu.</li>
  <li>Chạy <code>node --no-warnings --test --test-reporter=spec chay/swarch-2-3-adr/03-adr-ci-immutability-gate.test.ts</code> (cả 5 cổng CI đều xanh) và <code>java chay/swarch-2-3-adr/04-JavaAdrLifecycleAuditor.java</code> (JDK 21). Bây giờ cố tình tạo lệch pha: mở <code>labflow-adrs/docs/adr/README.md</code> sửa tay một ô bất kỳ, chạy lại Demo 3 để tận mắt thấy <strong>CI Gate 5 báo ĐỎ</strong>, rồi chạy lại Demo 1 để sinh lại mục lục và xác nhận Gate 5 quay về <strong>XANH</strong>.</li>
  <li>Sao chép cấu trúc MADR từ <code>labflow-adrs/docs/adr/20260815-async-redis-ai-safety-queue.md</code> sang repo dự án cuối khoá của bạn và tự viết <strong>một cặp ADR thật</strong> (một quyết định ban đầu chuyển <code>superseded</code> + một bản <code>accepted</code> mới thay thế nó, có tối thiểu 2 phương án, đủ cả dòng <code>Good, because</code> lẫn <code>Bad, because</code> trung thực cho từng phương án, có <code>### Consequences</code> và mục <code>### Confirmation</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả bốn script trong <code>chay/swarch-2-3-adr/</code> chạy sạch trên máy bạn, bạn đã thấy CI Gate 5 bắt được lệch pha khi sửa tay <code>README.md</code> rồi xanh lại sau Demo 1, và cặp ADR của chính dự án cuối khoá vượt qua bộ kiểm 8 luật với <code>0 issues</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Architecture Decision Record — ADR (Bản ghi quyết định kiến trúc)</span><span class="v">Tệp Markdown ngắn lưu trong Git ghi lại một quyết định có ý nghĩa kiến trúc, bối cảnh, các phương án và hệ quả.</span></div>
  <div class="kv"><span class="k">MADR — Markdown Any Decision Records (Mẫu ADR Markdown có cấu trúc)</span><span class="v">Mẫu ADR cộng đồng bổ sung tiêu đề YAML, Động lực quyết định, Phương án cân nhắc, Hệ quả, Ưu/Nhược theo từng phương án và mục Xác nhận.</span></div>
  <div class="kv"><span class="k">Y-Statement (Câu phát biểu chữ Y)</span><span class="v">Định dạng micro-ADR một đoạn ngắn (chữ Y đồng âm với "Why" và gợi hai nhánh Bối cảnh + Ràng buộc chụm vào Quyết định) ghi chọn, bỏ, mục tiêu và đánh đổi.</span></div>
  <div class="kv"><span class="k">Rejected Alternatives (Phương án bị loại)</span><span class="v">Những lựa chọn khả thi đã được cân nhắc nhưng từ chối, ghi kèm ưu/nhược điểm thật để chặn tranh luận lặp lại về sau.</span></div>
  <div class="kv"><span class="k">Append-Only Immutability (Tính bất biến chỉ thêm)</span><span class="v">Nguyên tắc đóng băng mọi mục nội dung thân bài của các ADR đã chốt (<code>accepted</code>, <code>rejected</code>, <code>superseded</code>, <code>deprecated</code>); đổi hướng chỉ bằng cách thêm ADR mới.</span></div>
  <div class="kv"><span class="k">Bidirectional Superseding (Thay thế liên kết hai chiều)</span><span class="v">Cập nhật đồng thời tệp cũ (<code>superseded-by: B</code>) và tệp mới (<code>supersedes: A</code>) trong cùng một PR để người đọc không lạc vào luật cũ.</span></div>
  <div class="kv"><span class="k">Chesterton’s Fence (Hàng rào Chesterton)</span><span class="v">Nguyên tắc không bao giờ gỡ bỏ một ràng buộc hay đoạn xử lý lạ cho tới khi hiểu rõ vì sao người đi trước phải dựng nó lên.</span></div>
  <div class="kv"><span class="k">Log4brains (Công cụ quản lý &amp; cổng ADR tĩnh)</span><span class="v">CLI mã nguồn mở và trình dựng web tĩnh dùng bullet metadata MADR 2.1.2 (có thêm <code>draft</code>), tên tệp <code>YYYYMMDD-slug.md</code> và hỗ trợ đa gói monorepo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chọn đúng độ nặng của mẫu ADR:</strong> Dùng <strong>Y-Statement</strong> cho lựa chọn nhỏ trong PR, <strong>Nygard (2011)</strong> cho nhật ký siêu gọn, và <strong>MADR 4.0</strong> (kèm <code>### Consequences</code> và <code>### Confirmation</code>) làm chuẩn chính của đội/đồ án khi cần làm rõ động lực, phương án bị loại và mốc kiểm chứng.</li>
  <li><strong>Phương án bị loại là trái tim của ADR:</strong> Luôn đặt tối thiểu 2 lựa chọn thật lên bàn cân, có ít nhất một dòng <code>Good, because</code> và một dòng <code>Bad, because</code> trung thực dưới <em>từng</em> phương án — tuyệt đối tránh "sân khấu hợp thức hoá".</li>
  <li><strong>Giữ lịch sử ADR chỉ thêm và bất biến:</strong> Chỉ <code>proposed</code> mới được sửa tự do; cả bốn trạng thái đã chốt (<code>accepted</code>, <code>rejected</code>, <code>superseded</code>, <code>deprecated</code>) đều đóng băng toàn bộ thân bài, và chỉ <code>accepted</code> mới được chuyển tiến sang <code>superseded</code> (liên kết hai chiều) hoặc <code>deprecated</code>.</li>
  <li><strong>Review ADR trước khi code nặng và tự động hoá trong CI:</strong> Mở PR ADR <code>proposed</code> riêng trước, rà theo bộ 6 câu kiểm (phân biệt rõ <code>decision-makers</code>, <code>consulted</code>, <code>informed</code>), rồi để CI kiểm cấu trúc MADR, khoá bất biến toàn thân bài, mã băm SHA-256 mục lục và quét lộ IP/bí mật.</li>
  <li><strong>Chọn công cụ hiểu rõ chuẩn metadata:</strong> Dùng tên tệp gắn ngày <code>YYYYMMDD-slug.md</code> để tránh đụng số trên nhánh song song; nhớ rằng <code>Log4brains</code> parse bullet metadata MADR 2.1.2 (không đọc YAML frontmatter MADR 3/4), Structurizr cần khai báo rõ <code>!adrs &lt;thư-mục-con&gt; madr|log4brains</code> từ thư mục cha trực tiếp, và cổng dự án kín luôn phải đặt sau xác thực nội bộ.</li>
  <li><strong>Bước tiếp theo:</strong> Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Bài 2.4 (arc42 &amp; ISO/IEC/IEEE 42010)</a>, bạn sẽ ghép sơ đồ C4 và bộ ADR vào hồ sơ kiến trúc 12 mục hoàn chỉnh, tiếp đó làm chủ <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">RFC &amp; review thiết kế (2.5)</a> và thực chiến <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Lab Chương 2 (2.6)</a>. Theo dõi lộ trình trên <a href="/roadmap/software-architect">Software Architect</a> và <a href="/roadmap/backend">Backend Developer</a>.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Cổng tài liệu cộng đồng chính thức tổng hợp mẫu ADR (gồm MADR), quy ước vòng đời, danh mục công cụ (adr-tools, Log4brains) và ví dụ thực tế.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">Bài viết gốc trên blog Cognitect khai sinh mẫu ADR gọn nhẹ lưu trong Git gồm Context, Decision, Status và Consequences.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Mẫu tài liệu kiến trúc arc42</span><span class="lc-sub">Xem cách Mục 9 (Architecture Decisions) của arc42 liên kết thẳng vào nhật ký ADR trong Git (sẽ học tiếp ở Bài 2.4).</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Structurizr (tích hợp !adrs)</span><span class="lc-sub">Tìm hiểu cách Structurizr DSL nhúng thẳng thư mục Markdown ADR vào ngay cạnh bộ sơ đồ C4 trong cùng một workspace.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Đề cương iSAQB CPSA-F</span><span class="lc-sub">Chuẩn quốc tế về tài liệu hoá quyết định thiết kế có lập luận, động lực chất lượng và phương án bị loại.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tham chiếu cho node:test, node:crypto (SHA-256) và chạy thẳng TypeScript dùng để dựng cổng kiểm ADR không gói ngoài ở Demo 1–3.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — arc42 and ISO/IEC/IEEE 42010: views, viewpoints and stakeholders|||2.4 — arc42 và ISO/IEC/IEEE 42010: góc nhìn, điểm nhìn và bên liên quan",
      slug: "swarch-2-4-arc42-42010",
      type: "LESSON",
      isFreePreview: true,
      description: "Chuẩn hoá hồ sơ kiến trúc theo ISO/IEC/IEEE 42010 (bên liên quan, mối quan tâm, điểm nhìn, góc nhìn) và mẫu 12 mục arc42 kết nối C4, ADR, kịch bản chất lượng — đủ dùng, không thừa.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Architecture Documentation Standards</span>
<h2>One skeleton for every audience: arc42, ISO/IEC/IEEE 42010, viewpoints, and just-enough documentation</h2>
<p class="lead">Across <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lessons 2.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3</a>, you built synchronized C4 diagrams in Structurizr DSL and a clean append-only MADR decision log. Yet when a new backend teammate joins your squad, a DevOps lead audits your single VPS, or your FPTU SEP490 thesis committee opens your repository, they still ask the same question: <em>"Where is the front door to all of this, and which parts do I actually need to read?"</em> This lesson puts every piece of Chapter 2 into one coherent home: tracing how <strong>Philippe Kruchten’s 4+1 View Model (1995)</strong> evolved into <strong>ISO/IEC/IEEE 42010</strong>, distinguishing <strong>Stakeholders</strong>, <strong>Concerns</strong>, <strong>Viewpoints</strong>, and <strong>Views</strong>, mastering all <strong>12 sections of arc42</strong>, matching every stakeholder to their exact views, keeping documentation lean instead of 200-page shelfware, and enforcing cross-view consistency with four runnable Node.js/TypeScript and Java 21 demos.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd2-1">SWD392 1.A — Modeling, UML, COMET &amp; 4+1 overview</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">SWD392 1.2 — Core UML diagrams</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Agile Teamwork 9.3 — Reading BD/DD Excel design documents</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Solo 5-Role Project 5.7 — Report 4 SDS &amp; 3-Hat Design Review</a>, and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-1-5-readme">Legacy Code 1.5 — Writing a README you wish existed</a>: introductory 4+1 view names, basic UML notation, Excel BD/DD reading skills, and single-file READMEs. We will not re-teach UML syntax or basic README structure here — instead we go deep into <strong>ISO/IEC/IEEE 42010’s meta-model, all 12 arc42 sections, stakeholder-to-viewpoint routing, just-enough discipline, and automated CI correspondence checks</strong>.</p></div>
<p><em>Note on course progression:</em> Before an architectural change lands permanently in arc42 and your ADR ledger, teams usually debate it via an RFC — which you will practice in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Lesson 2.5</a> (and later see from a large-scale system design angle in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">System Design 12.1</a> once published).</p>

<h3>1. From Kruchten’s 4+1 (1995) to ISO/IEC/IEEE 42010: why one diagram never fits everyone</h3>
<p>Imagine constructing a five-story campus laboratory building. Would the chief architect ever hand <em>one single giant sheet of paper</em> crammed with concrete pillars, high-voltage wiring, water pipes, air-conditioning ducts, fire-escape routes, and room budgets to the electrician, the plumber, the fire inspector, and the university dean? Of course not. Everyone would drown in noise and miss critical safety errors. Instead, the architect produces separate blueprints — electrical, plumbing, structural, budget — each drawn with its own symbols for one specific audience, while guaranteeing that the electrician’s wall outlets actually sit on walls that exist in the structural blueprint.</p>

<p>Software systems face the exact same reality. In November 1995, <strong>Philippe Kruchten</strong> published the landmark paper introducing the <strong>"4+1" View Model of Software Architecture</strong>, recognizing that no single diagram can capture a complex software system:</p>
<ul>
  <li><strong>Logical View:</strong> Functional structure and domain objects for end-users and domain analysts.</li>
  <li><strong>Process View:</strong> Concurrency, threads, asynchronous workers, and performance/scalability flows for integrators.</li>
  <li><strong>Development View (Implementation View):</strong> Source modules, packages, layers, and build units for programmers.</li>
  <li><strong>Physical View (Deployment View):</strong> Mapping running processes onto servers, networks, and hardware nodes for system engineers.</li>
  <li><strong>+1 Scenarios (Use Cases):</strong> Concrete end-to-end user journeys tying all four views together so you can discover elements and prove the four views actually cooperate.</li>
</ul>

<p>Kruchten’s 4+1 was a huge leap forward, and you still hear its echoes in university courses like SWD392. Yet real engineering teams soon hit a structural ceiling: <strong>4+1 locked you into a fixed, closed set of four views.</strong> What if your LabFlow AI or fintech system needs an explicit <em>Security &amp; Trust Boundary View</em>, a <em>Data &amp; Privacy (PII) View</em>, or a <em>Cloud Cost / FinOps View</em>? Forcing security threats and token-cost caps into a "Logical View" or "Physical View" turns those views back into unreadable soup.</p>

<p>To solve that limitation, the international standard <strong>ISO/IEC/IEEE 42010</strong> (published in <strong>2011</strong> and revised in <strong>2022</strong>) stepped one level higher. Rather than dictating a fixed list of four views, ISO/IEC/IEEE 42010 defines an <strong>extensible conceptual grammar (meta-model)</strong> for any <em>Architecture Description (AD)</em>. You are free to invent or adopt whichever views your stakeholders genuinely need — as long as every view obeys a rigorous chain of traceability and cross-view consistency:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Stakeholder</span><span class="lz-t">Who has a stake?</span><span class="lz-d">A person, team, or organization affected by the system — e.g., Backend Dev, DevOps/VPS Operator, Security Reviewer, or FPTU Thesis Committee.</span></div>
  <div class="lz-step"><span class="lz-k">2. Concern</span><span class="lz-t">What keeps them awake?</span><span class="lz-d">A concrete interest or risk — e.g., "Will AI safety review hit Cloudflare 524?" or "Can local dev tests overwrite production Cloudflare R2?"</span></div>
  <div class="lz-step"><span class="lz-k">3. Viewpoint</span><span class="lz-t">The reusable lens &amp; rules</span><span class="lz-d">Conventions, notations, and modeling rules that frame specific concerns (e.g., C4 Container Viewpoint rules). Reusable across every project you build.</span></div>
  <div class="lz-step"><span class="lz-k">4. View</span><span class="lz-t">The concrete snapshot</span><span class="lz-d">The actual diagram and prose for <em>this specific system</em> (e.g., LabFlow AI’s Container View) constructed strictly by following its Viewpoint.</span></div>
  <div class="lz-step"><span class="lz-k">5. Correspondence &amp; Rationale</span><span class="lz-t">Cross-view truth &amp; "why"</span><span class="lz-d"><strong>Correspondence Rules</strong> guarantee views never contradict each other (no ghost containers), while <strong>Architecture Rationale</strong> records the ADRs explaining every trade-off.</span></div>
</div>

<p>Pause and burn the distinction between <strong>Viewpoint</strong> and <strong>View</strong> into memory — mixing them up is one of the most frequent mistakes in software architecture interviews and iSAQB CPSA-F exams:</p>

<table>
<thead>
  <tr>
    <th>ISO/IEC/IEEE 42010 Concept</th>
    <th>Everyday Analogy</th>
    <th>Reusable Across Projects?</th>
    <th>Concrete LabFlow AI Example</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Architecture Viewpoint</strong></td>
    <td>The <em>blueprint convention / camera lens + legend</em> (e.g., standard electrical drawing rules).</td>
    <td><strong>Yes</strong> — your company defines it once and uses it on 20 repositories.</td>
    <td>"C4 Deployment Viewpoint": must show every host node, RAM ceiling, network trust boundary, and container instance with technology label.</td>
  </tr>
  <tr>
    <td><strong>Architecture View</strong></td>
    <td>The <em>actual photograph / 3rd-floor electrical drawing</em> of one specific building.</td>
    <td><strong>No</strong> — specific to one system at one point in time (one Git commit).</td>
    <td><code>07-deployment-view.md</code> of LabFlow AI showing Cloudflare Edge, the single 6 GB RAM VPS, and the 12-core/31 GB home build node.</td>
  </tr>
  <tr>
    <td><strong>Model Kind &amp; Model</strong></td>
    <td>The <em>drawing language</em> (CAD layer / circuit symbols) and a single sheet drawn in it.</td>
    <td>Model Kind: Yes; Model: No.</td>
    <td>Model Kind = Structurizr DSL / UML Sequence; Model = LabFlow’s <code>BookingAsyncAiFlow</code> dynamic diagram inside the Runtime View.</td>
  </tr>
  <tr>
    <td><strong>Correspondence Rule</strong></td>
    <td><em>Building code cross-check</em>: every light switch on the electrical plan must sit on a real wall from the floor plan.</td>
    <td><strong>Yes</strong> — enforced automatically in CI.</td>
    <td>Every container name referenced in LabFlow’s Runtime View (Section 6) and Deployment View (Section 7) MUST be declared in Building Block View (Section 5).</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating ISO/IEC/IEEE 42010 as a rigid 200-page Word template, or swapping "View" and "Viewpoint".</strong> ISO/IEC/IEEE 42010 is a <em>meta-standard</em>: it tells you what elements and consistency laws a trustworthy architecture description must satisfy, NOT what folders or section headings to create. Saying "we wrote our system in ISO 42010 format" makes senior architects raise an eyebrow. Instead, say: <em>"We use the <strong>arc42</strong> template in Git to organize our views, C4 + Structurizr as our primary viewpoints, MADR for architecture rationale, and automated tests to enforce ISO 42010 correspondence rules."</em></p></div>

<h3>2. The 12 sections of arc42 — and how C4, ADR, and Quality Scenarios snap right in</h3>
<p>If ISO/IEC/IEEE 42010 gives you the architectural <em>grammar</em>, <strong>arc42</strong> — created by <strong>Gernot Starke</strong> and <strong>Peter Hruschka</strong> (<a href="https://arc42.org/" target="_blank" rel="noopener">arc42.org</a>) — gives you the practical, open-source, technology-agnostic <strong>12-drawer cabinet</strong> you can drop straight into any Git repository today.</p>

<p>Think of a well-organized electronics workshop where every bench has twelve identical labeled drawers. Whether a Node.js developer switches from LabFlow AI to a Spring Boot payment gateway at FPT Software, they never waste two hours hunting across scattered Confluence pages, Slack threads, and Google Drive slides. Need to know what external systems we talk to? Open <strong>Drawer 3</strong>. Need to see where containers run in production? Open <strong>Drawer 7</strong>. Need to check why Kafka was rejected? Open <strong>Drawer 9</strong>. Need to see known operational risks before going on-call? Open <strong>Drawer 11</strong>.</p>

<p>Better yet, <strong>arc42 does not replace anything you learned in Chapter 1 or Lessons 2.1–2.3 — it snaps them all together into one unified structure:</strong></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Band 1 · Sections 1–3<br>Why &amp; Boundaries</span><span class="lz-v"><strong>1. Introduction &amp; Goals</strong> (Top 3–5 Quality Goals from <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Lesson 1.2</a> + Stakeholders table) · <strong>2. Architecture Constraints</strong> (budget, VPS RAM, Cloudflare timeout, team size) · <strong>3. Context &amp; Scope</strong> (plugs in <strong>C4 Level 1 System Context</strong> from <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Band 2 · Sections 4–7<br>Solution &amp; Views</span><span class="lz-v"><strong>4. Solution Strategy</strong> (1–2 page executive summary) · <strong>5. Building Block View</strong> (plugs in <strong>C4 Level 2 Containers &amp; Level 3 Components</strong>) · <strong>6. Runtime View</strong> (plugs in <strong>C4 Dynamic / UML Sequence</strong> for 3–5 critical flows) · <strong>7. Deployment View</strong> (plugs in <strong>C4 Deployment</strong> from <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Band 3 · Sections 8–9<br>Rules &amp; Rationale</span><span class="lz-v"><strong>8. Cross-cutting Concepts</strong> (Auth, RFC 9457 — the IETF JSON standard for HTTP problem details, distinct from team design-proposal RFCs in Lesson 2.5 — logging, AI gateway routing, dev/test sandboxes) · <strong>9. Architecture Decisions</strong> (index table linking straight to your <strong>MADR 4.0</strong> <code>docs/adr/</code> folder from <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>, browsed via an internal static docs portal — or <code>Log4brains</code> when using MADR 2.1.2 bullet metadata or a pre-build conversion step).</span></div>
  <div class="lz-layer"><span class="lz-k">Band 4 · Sections 10–12<br>Quality, Risk &amp; Language</span><span class="lz-v"><strong>10. Quality Requirements</strong> (Quality Tree + measurable <strong>Quality Attribute Scenarios</strong> from <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>, feeding ATAM in Chapter 11) · <strong>11. Risks &amp; Technical Debt</strong> (honest register with mitigations) · <strong>12. Glossary</strong> (shared terms leading into DDD Ubiquitous Language in Chapter 6).</span></div>
</div>

<p>Two core concepts tested heavily in <strong>iSAQB CPSA-F</strong> and senior interviews bridge Section 1 directly into arc42:</p>
<ol>
  <li><strong>How Kruchten’s 4+1 maps onto arc42:</strong> arc42 did not discard 4+1 — it absorbed and expanded it cleanly:
    <ul>
      <li><strong>Logical View + Development View</strong> → <strong>Section 5 (Building Block View)</strong>, uniting static domain decomposition and deployable/code modules.</li>
      <li><strong>Process View</strong> → <strong>Section 6 (Runtime View)</strong>, capturing concurrency, async workers, and runtime interactions.</li>
      <li><strong>Physical View</strong> → <strong>Section 7 (Deployment View)</strong>, mapping containers onto servers, clouds, and networks.</li>
      <li><strong>+1 Scenarios (Use Cases)</strong> → <strong>Section 6 (Runtime View)</strong> for end-to-end functional flows <em>and</em> <strong>Section 10 (Quality Requirements)</strong> for measurable quality attribute scenarios.</li>
    </ul>
  </li>
  <li><strong>The Blackbox → Whitebox zoom principle (and the 1-level numbering offset with C4):</strong> arc42 uses recursive top-down zooming. <strong>Section 3 (Context &amp; Scope)</strong> treats your entire system as a single sealed <strong>Blackbox</strong> — showing only external actors, external systems, and boundary interfaces without peeking inside. <strong>Section 5 (Building Block View)</strong> then cracks that Blackbox open into <strong>Whitebox Level 1</strong> (top-level building blocks and their interfaces), and zooms selectively into complex blocks at <strong>Whitebox Level 2</strong> and <strong>Level 3</strong>. Because C4 Level 1 already lives in arc42 Section 3, <strong>arc42 Section 5’s level numbers are shifted by 1 relative to C4</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a>):
    <ul>
      <li><strong>arc42 Section 3 (Blackbox)</strong> = <strong>C4 Level 1 (System Context)</strong></li>
      <li><strong>arc42 Section 5 Level 1 (Whitebox of the whole system)</strong> = <strong>C4 Level 2 (Containers)</strong></li>
      <li><strong>arc42 Section 5 Level 2 (Whitebox inside one container, e.g., <code>labflow-api</code>)</strong> = <strong>C4 Level 3 (Components)</strong></li>
    </ul>
  </li>
</ol>

<p>Here is the complete 12-section map for <strong>LabFlow AI</strong> — keep this table open whenever you bootstrap a new project or draft your FPTU SEP490 documentation:</p>

<table>
<thead>
  <tr>
    <th>#</th>
    <th>arc42 Section</th>
    <th>Core Question Answered</th>
    <th>What Plugs In From Chapters 1–2</th>
    <th>Concrete LabFlow AI Content</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>1</strong></td>
    <td>Introduction and Goals</td>
    <td>What are we building, for whom, and what top 3–5 qualities matter most?</td>
    <td>Top quality goals (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">1.2</a>) + ISO 42010 Stakeholder table</td>
    <td>Lab booking, async AI safety review, ESP32 IoT alerts; 4 quality goals; 5 stakeholder roles.</td>
  </tr>
  <tr>
    <td><strong>2</strong></td>
    <td>Architecture Constraints</td>
    <td>Which technical, budget, and team rules cannot be violated?</td>
    <td>Constraint list from kickoff &amp; trade-offs (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a>)</td>
    <td>Node 22+ TS, 1 VPS 6 GB RAM, Cloudflare ~100–125s timeout, 4-student squad, 14 weeks.</td>
  </tr>
  <tr>
    <td><strong>3</strong></td>
    <td>Context and Scope</td>
    <td>Where does our system stop and the outside world begin?</td>
    <td><strong>C4 Level 1 System Context</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1</a>) + protocol table</td>
    <td>Students, Lab Managers, Campus SSO, LLM Gateway, Cloudflare R2, ESP32 sensors + trust boundaries.</td>
  </tr>
  <tr>
    <td><strong>4</strong></td>
    <td>Solution Strategy</td>
    <td>In 1–2 pages, what big design bets achieve our quality goals?</td>
    <td>Executive summary of top trade-offs (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a>)</td>
    <td>Modular Monolith + Async Redis AI worker + Home-build SHA-pinned Docker deploy + Auto sandbox.</td>
  </tr>
  <tr>
    <td><strong>5</strong></td>
    <td>Building Block View</td>
    <td>How is the system statically decomposed into containers and modules?</td>
    <td><strong>C4 Level 2 Containers &amp; Level 3 Components</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a>)</td>
    <td>6 containers (<code>web-app</code>, <code>labflow-api</code>, <code>ai-safety-worker</code>, <code>postgres-db</code>, <code>redis-queue</code>, <code>r2-storage</code>) + 4 API modules.</td>
  </tr>
  <tr>
    <td><strong>6</strong></td>
    <td>Runtime View</td>
    <td>How do building blocks collaborate over time in key scenarios?</td>
    <td><strong>C4 Dynamic</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1</a>) / UML Sequence (3–5 critical flows)</td>
    <td>Booking + Async AI Review (<code>HTTP 202</code>) flow; LLM Gateway 401/403 10-min circuit-breaker failover flow.</td>
  </tr>
  <tr>
    <td><strong>7</strong></td>
    <td>Deployment View</td>
    <td>Where do running artifacts live, and how do releases safely land?</td>
    <td><strong>C4 Deployment</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a>)</td>
    <td>Cloudflare Edge → Single 6 GB VPS (Nginx + Docker Compose) ← 12-core/31 GB home build node + Local Sandbox.</td>
  </tr>
  <tr>
    <td><strong>8</strong></td>
    <td>Cross-cutting Concepts</td>
    <td>Which recurring patterns apply across multiple modules so we never repeat them?</td>
    <td>Shared technical standards (Auth, Errors, Logging, Sandbox)</td>
    <td>SSO JWT + RBAC (Role-Based Access Control), RFC 9457 JSON errors, task-based LLM routing + cost caps, mandatory non-prod sandbox.</td>
  </tr>
  <tr>
    <td><strong>9</strong></td>
    <td>Architecture Decisions</td>
    <td>Why did we make our expensive, hard-to-reverse choices?</td>
    <td><strong>MADR Index</strong> linking <code>docs/adr/</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3</a>)</td>
    <td>Summary table for <code>ADR-0005</code>, <code>ADR-0011</code>..<code>ADR-0016</code> (including rejected 6-microservice split).</td>
  </tr>
  <tr>
    <td><strong>10</strong></td>
    <td>Quality Requirements</td>
    <td>How do we measure whether the architecture actually hits its quality goals?</td>
    <td><strong>Quality Attribute Scenarios</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">1.3</a>) → ATAM (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">11.1</a>)</td>
    <td><code>QA-01</code> (50 concurrent bookings → 1 win, 49 HTTP 409), <code>QA-02</code> (p95 &lt; 300ms HTTP 202), <code>QA-03</code> (&lt; 4,800 MB RAM), <code>QA-04</code> (0 prod leaks).</td>
  </tr>
  <tr>
    <td><strong>11</strong></td>
    <td>Risks and Technical Debt</td>
    <td>What could still break us, and what shortcuts did we take consciously?</td>
    <td>Risk register + revisit triggers → Debt (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-4-no-ky-thuat">11.4</a>)</td>
    <td>Single VPS SPOF (Single Point of Failure), Alpine/musl vs Prisma glibc risk, disk exhaustion risk, temporary 3s polling debt.</td>
  </tr>
  <tr>
    <td><strong>12</strong></td>
    <td>Glossary</td>
    <td>What do domain and technical words mean unambiguously across the team?</td>
    <td>Living domain table → Ubiquitous Language (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">6.1</a>)</td>
    <td>Booking, Equipment Loan, Safety Review, Viewpoint vs. View, Sandbox Mode.</td>
  </tr>
</tbody>
</table>

<div class="note-ct"><strong>Real-world mapping — how <code>cuongthai.com</code>’s real architecture and incidents slot directly into arc42:</strong> Look how cleanly every hard-won operational lesson from running <code>cuongthai.com</code> finds an exact home instead of getting buried in chat history:
<ul>
  <li><strong>Section 2 (Constraints):</strong> Cloudflare proxy cutting synchronous requests over ~100–125s (HTTP <code>524</code>); single 6 GB RAM VPS hosting Next.js + Express + PostgreSQL + Redis; Cloudflare R2 chosen for zero egress fees.</li>
  <li><strong>Section 7 (Deployment View):</strong> Docker images built on a 12-core / 31 GB home machine and pulled by the VPS (avoiding parallel-build OOM <code>exit 137</code> and 7.6 GB build cache eating PostgreSQL’s disk); manual single-script deploy pinning the exact Git SHA (after <code>23/09/2026</code> pushed 26 undeployed commits); post-deploy smoke test blocking <code>404</code> (after <code>02/07/2026</code> missed <code>/api/v1/gifs</code>); weekly GitHub Actions disk-cleanup cron (after <code>18/08/2026</code> dropped VPS free disk to 1.8 GB).</li>
  <li><strong>Section 8 (Cross-cutting Concepts):</strong> Automatic dev/test storage and email sandboxes (after <code>10/10/2026</code> wrote 98 test files to production R2 and sent real emails); unified LLM Gateway routing models <em>by task</em> via environment variables, with 401/403 10-minute circuit breaker (30-second probe), daily token/cost caps, and background AI jobs defaulting to <strong>OFF</strong>.</li>
  <li><strong>Section 11 (Risks &amp; Technical Debt):</strong> Single-VPS SPOF; native binary mismatch risk (<code>18/08/2026</code> Alpine/musl Dockerfile vs. Prisma glibc caused green build/push/swap followed by ~7 minutes of <code>502</code> API downtime — mitigated by pre-push startup checks).</li>
</ul>
</div>

<h3>3. Which stakeholder needs which view? Building a Stakeholder × Viewpoint matrix</h3>
<p><strong>What if…</strong> tomorrow morning you walk into your FPTU SEP490 defense — or your first OJT kickoff at FPT Software with a Japanese client Product Owner, a Bridge Software Engineer (BrSE), two backend developers, and a DevOps engineer — and hand everyone the same 40-page document? The client stops reading on page 3 because it is full of Prisma schemas. The DevOps engineer skips 25 pages looking for memory limits and backup schedules. And the backend intern still misses the trust boundary rule because it was buried inside an operations paragraph.</p>

<p>ISO/IEC/IEEE 42010 solves this by starting with <strong>Stakeholders and their Concerns FIRST</strong>, then routing each role to only the Views they actually need:</p>

<table>
<thead>
  <tr>
    <th>Stakeholder Role</th>
    <th>Primary Concerns (What They Care About)</th>
    <th>ISO 42010 Viewpoints Used</th>
    <th>arc42 Sections to Read</th>
    <th>What They Can Safely Skip</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Thesis Committee / Client PO</strong></td>
    <td>Business value, scope boundaries, VPS/budget constraints, sound trade-offs, honest risk mitigation</td>
    <td>Context &amp; Scope + Deployment &amp; Operations (S02 constraints) + Rationale, Quality &amp; Risk</td>
    <td><strong>S01, S02, S03, S04, S11</strong> (5/12)</td>
    <td>Low-level component wiring (S05 Level 2 / C4 L3), cross-cutting logging format (S08).</td>
  </tr>
  <tr>
    <td><strong>Backend &amp; Frontend Developers</strong></td>
    <td>External boundaries, module boundaries, tech stack, async booking flow, error/auth rules, past ADRs, shared terms</td>
    <td>Context &amp; Scope + Building Block &amp; Cross-cutting + Runtime Scenario + Rationale, Quality &amp; Risk</td>
    <td><strong>S03, S05, S06, S08, S09, S12</strong> (6/12)</td>
    <td>VPS cron cleanup &amp; hardware disk budgets (S07 ops details).</td>
  </tr>
  <tr>
    <td><strong>DevOps / VPS Operator</strong></td>
    <td>RAM/disk budget, safe SHA-pinned deploys, failure failover, cross-cutting ops rules, SLOs (Service Level Objectives), SPOF risks</td>
    <td>Deployment &amp; Operations + Runtime Scenario + Building Block &amp; Cross-cutting (S08) + Rationale, Quality &amp; Risk</td>
    <td><strong>S02, S06, S07, S08, S10, S11</strong> (6/12)</td>
    <td>Business glossary (S12), feature overview prose (S01.1).</td>
  </tr>
  <tr>
    <td><strong>QA / Tester</strong></td>
    <td>Business value, testable quality scenarios, edge-case runtime flows, shared domain vocabulary</td>
    <td>Context &amp; Scope + Runtime Scenario + Rationale, Quality &amp; Risk</td>
    <td><strong>S01, S06, S10, S12</strong> (4/12)</td>
    <td>Docker build pipeline internals (S07), ADR history (S09).</td>
  </tr>
  <tr>
    <td><strong>Security Reviewer / Auditor</strong></td>
    <td>Trust boundaries, public exposure, sandbox isolation, cross-cutting auth/PII rules, operational threat risks</td>
    <td>Context &amp; Scope + Deployment &amp; Operations + Building Block &amp; Cross-cutting + Rationale, Quality &amp; Risk</td>
    <td><strong>S03, S07, S08, S11</strong> (4/12)</td>
    <td>Internal module naming conventions (S05), business roadmap (S01.1).</td>
  </tr>
</tbody>
</table>

<p>Notice the payoff visualized below (and measured quantitatively in Demo 1 using our real <code>labflow-arc42/</code> files): <strong>nobody has to read all 12 sections at once!</strong> Every stakeholder gets 100% of their concerns answered by active sections mapped directly from the 5 viewpoints in <code>stakeholder-viewpoints.json</code> while skipping roughly half to two-thirds of the prose meant for other roles:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thesis Committee / Client PO → S01, S02, S03, S04, S11</div><div class="lz-nsub">Reads 5/12 sections (~6 min, skips 58% of prose) to verify goals, constraints, system boundaries, high-level strategy, and honest risks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Backend &amp; Frontend Developers → S03, S05, S06, S08, S09, S12</div><div class="lz-nsub">Reads 6/12 sections (~6 min, skips 53%) to start coding within external/module boundaries, runtime flows, cross-cutting standards, and active ADRs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">DevOps / VPS Operator → S02, S06, S07, S08, S10, S11</div><div class="lz-nsub">Reads 6/12 sections (~7 min, skips 49%) to manage the 6 GB RAM VPS, SHA-pinned releases, circuit breakers, cross-cutting sandbox/logging rules, SLO limits, and SPOF risks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">QA / Tester → S01, S06, S10, S12</div><div class="lz-nsub">Reads 4/12 sections (~5 min, skips 64%) to turn measurable Quality Attribute Scenarios (QA-01..QA-04), runtime paths, and shared vocabulary directly into test plans.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Security Reviewer / Auditor → S03, S07, S08, S11</div><div class="lz-nsub">Reads 4/12 sections (~4 min, skips 69%) to audit trust boundaries, exposed ports, JWT/RBAC, dev/test sandboxes, and operational risk mitigations.</div></div></div>
</div>

<div class="callout danger"><p><strong>Attacker’s angle — two ways bad documentation helps hackers (and how to defend):</strong>
<br>1. <em>Over-sharing operational secrets in public arc42 files:</em> Teams routinely paste private subnet IPs (<code>10.42.8.19</code>), database connection strings with passwords, exact unpatched library versions, or raw security flaws in Section 11 (e.g., <em>"TODO: <code>/api/admin/export</code> still has no auth check"</em>) into a public GitHub repo or open wiki. For an attacker, that is a free reconnaissance blueprint!
<br>2. <em>Blind spots from omitting the Security Stakeholder:</em> When a team skips Section 3 trust boundaries, Section 7 environment separation, and Section 8 sandbox rules, developers inadvertently point local scripts at production credentials — causing real incidents like <code>cuongthai.com</code>’s <code>10/10/2026</code> leak of 98 test files onto production R2 and unintended external emails.
<br><strong>Defense:</strong> Always include a Security Reviewer row in Section 1.3; use redacted placeholders (<code>&lt;VPS_HOST&gt;</code>, <code>&lt;R2_ENDPOINT&gt;</code>) in Section 7; track active exploitable vulnerabilities strictly in a private issue tracker rather than Section 11; and enforce an automated <strong>Security Redaction Gate</strong> in CI (built in Demo 2, Demo 3, and Demo 4 below).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Cross-view drift ("Ghost Containers").</strong> A backend developer swaps Redis for Kafka in <code>06-runtime-view.md</code>, or an ops script adds a standalone <code>legacy-cron-node</code> container in <code>07-deployment-view.md</code>, without ever updating <code>05-building-block-view.md</code>. Six months later during a 2 AM outage, the on-call engineer sees two contradictory documents and loses trust in the entire docs folder. That is why ISO/IEC/IEEE 42010 explicitly defines <strong>Correspondence Rules</strong>: every container appearing in Runtime or Deployment views MUST exist in the Building Block View — and you should let CI catch violations automatically rather than relying on human memory.</p></div>

<h3>4. Just-enough documentation: avoiding 200-page "Shelfware" — plus a complete LabFlow arc42 skeleton</h3>
<p>Think of an airline cockpit. Pilots rely on a laminated <strong>pre-flight checklist</strong> and clear instruments — they do not flip through a 500-page Boeing factory engineering manual before takeoff. Architecture documentation obeys the exact same rule: <strong>every paragraph you write carries a lifelong maintenance tax.</strong> Write too little, and teammates repeat old outages or break boundaries; write too much ("Big Design Up Front" / 200-page Word "shelfware" that sits unread on a shelf), and the document rots faster than anyone can update it.</p>

<p>arc42’s creators designed the 12-section template specifically for <strong>"just-enough" living documentation</strong>. Follow these four rules to keep your arc42 lean, crisp, and actually read:</p>
<ol>
  <li><strong>Start with the 6-section Minimal Viable arc42, then grow iteratively:</strong> You do NOT need to fill all 12 sections on Day 1. In Week 1 of a new project or SWP391/SEP490 sprint, write only <strong>Sections 1, 2, 3, 5, 7, and 9</strong> (roughly 3–5 concise pages total). Add Sections 4, 6, 8, 10, 11, and 12 progressively as real architectural pain, complex async flows, or load tests emerge.</li>
  <li><strong>Omit explicitly — never leave zombie <code>TBD</code> / <code>TODO</code> sections:</strong> If a small internal tool genuinely needs no complex Runtime View yet, write one honest line in frontmatter (<code>status: omitted</code> + reason) instead of leaving <code>TODO: write later</code> for nine months.</li>
  <li><strong>Link to the single source of truth — never copy-paste code or OpenAPI specs:</strong> Section 3/5/6/7 reference your Structurizr DSL / C4 diagrams (Lesson 2.2); Section 9 links your <code>docs/adr/</code> MADR folder (Lesson 2.3); endpoint schemas stay in OpenAPI/Swagger and DB tables stay in Prisma/Flyway migrations.</li>
  <li><strong>Live in Git beside the code and update in the same PR:</strong> A Pull Request that adds a new container, external dependency, or cross-cutting middleware updates the matching arc42 section in the very same commit — verified by CI.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1 · Kickoff</span><span class="lz-t">Minimal Viable arc42 (6 sections)</span><span class="lz-d">Write S01 (Goals/Stakeholders), S02 (Constraints), S03 (C4 L1 Context), S05 (C4 L2 Containers), S07 (Deployment), S09 (first ADRs).</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · Core Flows</span><span class="lz-t">Add Runtime &amp; Rules</span><span class="lz-d">Once async jobs, auth, or sandboxes appear, add S04 (Solution Strategy), S06 (Runtime Flows), and S08 (Cross-cutting Concepts).</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3 · Pre-Release</span><span class="lz-t">Lock Quality &amp; Risks</span><span class="lz-d">Before production launch or thesis defense, formalize S10 (Measurable Quality Scenarios) and S11 (Risks &amp; Technical Debt).</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4 · Evolution</span><span class="lz-t">Glossary &amp; CI Fitness Gate</span><span class="lz-d">Keep S12 (Glossary) synced with domain language and run automated correspondence, anti-bloat, and security gates on every PR.</span></div>
</div>

<p>Below is a <strong>ready-to-copy LabFlow AI arc42 starter layout</strong> (matching the live files inside <code>chay/swarch-2-4-arc42-42010/labflow-arc42/</code>) showing how structured YAML frontmatter lets your CI pipeline check ISO 42010 correspondence automatically while keeping every Markdown file under one screen of readable prose:</p>

<pre><code class="language-text"><span class="tok-comment"># Repository layout inside LabFlow AI (Git-native arc42 + C4 + MADR)</span>
docs/
  arc42/
    meta/stakeholder-viewpoints.json   <span class="tok-comment"># ISO 42010 Stakeholder -&gt; Concern -&gt; Viewpoint map</span>
    01-introduction-and-goals.md       <span class="tok-comment"># Features, Top 4 Quality Goals, 5 Stakeholders</span>
    02-architecture-constraints.md     <span class="tok-comment"># Node 22+, 6 GB VPS, Cloudflare 524, 4-student team</span>
    03-context-and-scope.md            <span class="tok-comment"># Business + Technical Context (links C4 L1)</span>
    04-solution-strategy.md            <span class="tok-comment"># 1-page summary of the 4 big architectural bets</span>
    05-building-block-view.md          <span class="tok-comment"># Source of truth for containers &amp; modules (C4 L2/L3)</span>
    06-runtime-view.md                 <span class="tok-comment"># Async AI booking + LLM circuit-breaker flows</span>
    07-deployment-view.md              <span class="tok-comment"># Cloudflare -&gt; VPS &lt;- Home Build Node + Local Sandbox</span>
    08-cross-cutting-concepts.md       <span class="tok-comment"># JWT/RBAC, RFC 9457, LLM routing/caps, Sandbox mode</span>
    09-architecture-decisions.md       <span class="tok-comment"># Summary index linking docs/adr/ (ADR-0005..0016)</span>
    10-quality-requirements.md         <span class="tok-comment"># Quality Tree + measurable scenarios QA-01..QA-04</span>
    11-risks-and-technical-debt.md     <span class="tok-comment"># RISK-01..03 + DEBT-01 with concrete revisit triggers</span>
    12-glossary.md                     <span class="tok-comment"># Unambiguous domain &amp; ISO 42010 vocabulary</span>
  adr/                                 <span class="tok-comment"># Append-only MADR 4.0 records (Lesson 2.3)</span>
  workspace.dsl                        <span class="tok-comment"># Single-model Structurizr DSL at docs/ root so !docs arc42 &amp; !adrs adr madr work without ../ (Lessons 2.2–2.3)</span>

<span class="tok-comment">--- Excerpt of 05-building-block-view.md (YAML frontmatter enables CI correspondence check) ---</span>
---
section: 5
title: Building Block View
status: active
owner: backend-lead
containers:
  - web-app
  - labflow-api
  - ai-safety-worker
  - postgres-db
  - redis-queue
  - r2-storage
---
# 5. Building Block View
## 5.1 Level 1 — Whitebox LabFlow AI (Maps to C4 Level 2 Containers; Section 3 holds C4 Level 1 Blackbox)
| Container ID | Technology | Responsibility |
|---|---|---|
| &#96;web-app&#96; | Next.js (TypeScript) | Renders booking UI, equipment catalog, and live safety-review status. |
| &#96;labflow-api&#96; | Express + TypeScript | Enforces booking invariants, auth, telemetry ingestion, and enqueues AI jobs. |
| &#96;ai-safety-worker&#96; | Node.js Worker | Consumes jobs from &#96;redis-queue&#96;, calls LLM Gateway, updates &#96;postgres-db&#96;. |
...</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Pasting every REST endpoint and SQL table into arc42 ("Copy-Paste Rot").</strong> Students preparing FPTU reports often paste 40 OpenAPI request/response payloads and full <code>CREATE TABLE</code> scripts into arc42 Sections 5 and 8 to "look thorough." Within two sprints, fields change in Prisma/TypeScript while the arc42 file stays frozen — turning your architecture doc into a source of bugs. Keep API contracts in OpenAPI/Swagger, schemas in <code>schema.prisma</code> or Flyway SQL migrations, and keep arc42 focused strictly on <strong>containers, module boundaries, cross-cutting rules, quality goals, decisions, and risks</strong>.</p></div>

<h3>5. Run it yourself: 4 runnable ISO 42010 &amp; arc42 governance demos (TypeScript/Node.js &amp; Java 21 / Spring Boot)</h3>
<p>Reading about ISO 42010 and arc42 is only half the story — you remember it when you run real code that routes stakeholders, catches ghost containers, blocks leaked credentials, and passes a CI fitness gate. All four demos below live in <code>chay/swarch-2-4-arc42-42010/</code> alongside two real arc42 folders: <code>labflow-arc42/</code> (clean 12-section production doc) and <code>bad-arc42/</code> (flawed draft packed with classic anti-patterns).</p>

<p><em>Environment note:</em> All outputs below were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong> — timings on your machine will differ slightly). On your Mac/Windows/Linux machine with <strong>Node 22 LTS</strong>, direct <code>node file.ts</code> execution works out of the box from Node 22.18+ and 23.6+; if you are on an earlier Node 22 build, add <code>--experimental-strip-types</code>.</p>

<h4>Demo 1 — ISO/IEC/IEEE 42010 Viewpoint Router: proving nobody reads all 12 sections</h4>
<p><code>01-iso42010-viewpoint-router.ts</code> loads <code>labflow-arc42/meta/stakeholder-viewpoints.json</code> plus all 12 real Markdown files via the shared parser in <code>lib/arc42-engine.ts</code>, verifies 100% concern coverage, and calculates exact reading packets per stakeholder:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-2-4-arc42-42010/01-iso42010-viewpoint-router.ts</span>
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadArc42Workspace, type Viewpoint } from './lib/arc42-engine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, 'labflow-arc42');
const { meta, sections } = loadArc42Workspace(workspaceDir);

const WORDS_PER_MIN = 180;
const totalWords = [...sections.values()].reduce((sum, s) =&gt; sum + s.wordCount, 0);
const fullReadMin = Math.ceil(totalWords / WORDS_PER_MIN);

console.log(&#96;=== ISO/IEC/IEEE 42010 Viewpoint Router — &#36;{meta.system} ===&#96;);
console.log(&#96;Standard: &#36;{meta.standard}&#96;);
console.log(&#96;Full arc42 corpus: &#36;{sections.size}/12 sections | &#36;{totalWords} words (~&#36;{fullReadMin} min full read)&#92;n&#96;);

console.log('--- Viewpoints (Reusable Lenses) -&gt; Concrete Views (arc42 Sections) ---');
for (const vp of meta.viewpoints) {
  const secList = vp.arc42Sections.map((n) =&gt; &#96;S&#36;{String(n).padStart(2, '0')}&#96;).join(', ');
  console.log(&#96;- [&#36;{vp.id}] &#36;{vp.name}&#96;);
  console.log(&#96;    Notation: &#36;{vp.notation}&#96;);
  console.log(&#96;    Maps to:  &#36;{secList} | Frames concerns: &#36;{vp.framedConcerns.join(', ')}&#96;);
}

console.log('&#92;n--- Just-Enough Reading Packets by Stakeholder ---');
const concernToVp = new Map&lt;string, Viewpoint&gt;();
for (const vp of meta.viewpoints) {
  for (const c of vp.framedConcerns) concernToVp.set(c, vp);
}

for (const sh of meta.stakeholders) {
  const recSections = Array.isArray(sh.recommendedSections) ? sh.recommendedSections : [];
  const recSet = new Set(recSections);
  let packetWords = 0;
  const secLabels: string[] = [];
  for (const num of recSections) {
    const doc = sections.get(num);
    if (doc &amp;&amp; doc.status === 'active') {
      packetWords += doc.wordCount;
      secLabels.push(&#96;S&#36;{String(num).padStart(2, '0')}&#96;);
    }
  }
  const readMin = Math.max(1, Math.ceil(packetWords / WORDS_PER_MIN));
  const savedPct = Math.round(((totalWords - packetWords) / totalWords) * 100);
  const coveredConcerns = sh.concerns.filter((c) =&gt; {
    const vp = concernToVp.get(c);
    return vp !== undefined &amp;&amp; vp.arc42Sections.some((s) =&gt; recSet.has(s) &amp;&amp; sections.get(s)?.status === 'active');
  }).length;

  console.log(&#96;* &#36;{sh.name} (&#36;{sh.id})&#96;);
  console.log(&#96;    Concerns covered: &#36;{coveredConcerns}/&#36;{sh.concerns.length} (&#36;{sh.concerns.join(', ')})&#96;);
  console.log(&#96;    Read ONLY:        &#36;{secLabels.join(', ')} (&#36;{secLabels.length}/12 sections)&#96;);
  console.log(&#96;    Volume:           &#36;{packetWords}/&#36;{totalWords} words (~&#36;{readMin} min | skips &#36;{savedPct}% irrelevant prose)&#96;);
}</code></pre>

<pre><code class="language-bash">node chay/swarch-2-4-arc42-42010/01-iso42010-viewpoint-router.ts</code></pre>

<div class="out">=== ISO/IEC/IEEE 42010 Viewpoint Router — LabFlow AI ===
Standard: ISO/IEC/IEEE 42010:2022 + arc42
Full arc42 corpus: 12/12 sections | 2226 words (~13 min full read)

--- Viewpoints (Reusable Lenses) -&gt; Concrete Views (arc42 Sections) ---
- [vp-context] Context &amp; Scope Viewpoint
    Notation: C4 Level 1 (Structurizr DSL) + External Interface Table
    Maps to:  S01, S03 | Frames concerns: business-value, external-boundaries, trust-boundaries
- [vp-building-block] Building Block &amp; Cross-cutting Viewpoint
    Notation: C4 Level 2 Containers &amp; Level 3 Components (Structurizr DSL) + Cross-cutting Standards
    Maps to:  S05, S08 | Frames concerns: module-boundaries, tech-stack, cross-cutting-rules
- [vp-runtime] Runtime Scenario Viewpoint
    Notation: C4 Dynamic Diagram + UML Sequence
    Maps to:  S06 | Frames concerns: booking-consistency, async-ai-timeout, failure-recovery
- [vp-deployment] Deployment &amp; Operations Viewpoint
    Notation: C4 Deployment Diagram + Resource Budget
    Maps to:  S02, S07 | Frames concerns: vps-ram-disk-budget, safe-release-pipeline, sandbox-isolation
- [vp-rationale-risk] Rationale, Quality &amp; Risk Viewpoint
    Notation: MADR Index + Quality Attribute Scenarios + Risk Register
    Maps to:  S04, S09, S10, S11, S12 | Frames concerns: tradeoff-rationale, measurable-slos, operational-risks, shared-vocabulary

--- Just-Enough Reading Packets by Stakeholder ---
* Thesis Committee / Client PO (thesis-committee)
    Concerns covered: 5/5 (business-value, external-boundaries, vps-ram-disk-budget, tradeoff-rationale, operational-risks)
    Read ONLY:        S01, S02, S03, S04, S11 (5/12 sections)
    Volume:           927/2226 words (~6 min | skips 58% irrelevant prose)
* Backend &amp; Frontend Developers (backend-dev)
    Concerns covered: 8/8 (external-boundaries, module-boundaries, tech-stack, booking-consistency, async-ai-timeout, cross-cutting-rules, tradeoff-rationale, shared-vocabulary)
    Read ONLY:        S03, S05, S06, S08, S09, S12 (6/12 sections)
    Volume:           1037/2226 words (~6 min | skips 53% irrelevant prose)
* DevOps / VPS Operator (devops-sre)
    Concerns covered: 6/6 (vps-ram-disk-budget, safe-release-pipeline, failure-recovery, cross-cutting-rules, measurable-slos, operational-risks)
    Read ONLY:        S02, S06, S07, S08, S10, S11 (6/12 sections)
    Volume:           1128/2226 words (~7 min | skips 49% irrelevant prose)
* QA / Tester (qa-engineer)
    Concerns covered: 5/5 (business-value, booking-consistency, async-ai-timeout, measurable-slos, shared-vocabulary)
    Read ONLY:        S01, S06, S10, S12 (4/12 sections)
    Volume:           807/2226 words (~5 min | skips 64% irrelevant prose)
* Security Reviewer / Auditor (security-auditor)
    Concerns covered: 4/4 (trust-boundaries, sandbox-isolation, cross-cutting-rules, operational-risks)
    Read ONLY:        S03, S07, S08, S11 (4/12 sections)
    Volume:           693/2226 words (~4 min | skips 69% irrelevant prose)</div>

<p>Look at those real measurements: even with all 12 sections filled out cleanly, the entire LabFlow AI arc42 bundle is just <strong>2,226 words</strong> (~13 minutes end-to-end) — and each stakeholder reads only <strong>4 to 6 active sections (~4–7 minutes)</strong>, skipping 49% to 69% of prose meant for other roles while achieving 100% concern coverage through active views inside their <code>recommendedSections</code>.</p>

<h4>Demo 2 — 8-rule ISO 42010 Correspondence, Anti-Bloat &amp; Security Auditor</h4>
<p><code>02-arc42-correspondence-and-bloat-auditor.ts</code> executes all 8 rules from <code>lib/arc42-engine.ts</code> against both <code>bad-arc42/</code> and <code>labflow-arc42/</code>: complete 12-section skeleton where every section is either <code>status: active</code> with real content or explicitly <code>status: omitted</code> with a reason (<code>R1</code>), no zombie <code>TBD</code>/<code>TODO</code> placeholders (<code>R2</code>), concise Section 4 budget ≤ 450 words (<code>R3</code>), strict ISO 42010 Stakeholder → Concern → Viewpoint → active <code>recommendedSections</code> traceability with zero omitted or orphan reading recommendations (<code>R4</code>), Cross-View Correspondence blocking ghost containers across active Sections 5/6/7 (<code>R5</code>), Section 9 ADR ledger integrity (<code>R6</code>), Section 10 numeric quality thresholds (<code>R7</code>), and Security Redaction blocking all RFC 1918 private IPv4 ranges (including Docker <code>172.16.0.0/12</code>), DB credentials, and API tokens (<code>R8</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Core cross-view correspondence + security gates inside lib/arc42-engine.ts</span>
const sec5 = sections.get(5);
const declaredContainers = new Set(sec5?.containers ?? []);
for (const targetSecNum of [6, 7]) {
  const doc = sections.get(targetSecNum);
  if (!doc || doc.status !== 'active') continue;
  for (const ref of doc.referencedContainers) {
    if (!declaredContainers.has(ref)) {
      issues.push({
        rule: 'R5-CORRESPONDENCE-GHOST-CONTAINER',
        file: doc.filename,
        detail: &#96;Ghost container "&#36;{ref}" referenced in Section &#36;{targetSecNum} is NOT declared in Section 5 Building Block View.&#96;,
      });
    }
  }
}

const secretPatterns = [
  {
    label: 'private IPv4 address',
    re: /&#92;b(?:10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|172&#92;.(?:1[6-9]|2&#92;d|3[01])&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/,
  },
  { label: 'database credential URI', re: /postgres(?:ql)?:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/i },
  { label: 'API secret token', re: /&#92;b(?:sk-[A-Za-z0-9]{12,}|ghp_[A-Za-z0-9]{12,})&#92;b/ },
];</code></pre>

<pre><code class="language-bash">node chay/swarch-2-4-arc42-42010/02-arc42-correspondence-and-bloat-auditor.ts</code></pre>

<div class="out">=== Auditing: Flawed Draft (Anti-Patterns) (bad-arc42) ===
Sections present: 7/12 | Words: 125 | Digest: sha256=0c4e811552e8
Result: FAIL (19 issues found)
   1. [R1-COMPLETE-SKELETON] 02-*.md: Missing arc42 Section 2 (Architecture Constraints). Either document it or add an explicit status: omitted note.
   2. [R1-COMPLETE-SKELETON] 03-*.md: Missing arc42 Section 3 (Context and Scope). Either document it or add an explicit status: omitted note.
   3. [R1-COMPLETE-SKELETON] 08-*.md: Missing arc42 Section 8 (Cross-cutting Concepts). Either document it or add an explicit status: omitted note.
   4. [R1-COMPLETE-SKELETON] 11-*.md: Missing arc42 Section 11 (Risks and Technical Debt). Either document it or add an explicit status: omitted note.
   5. [R1-COMPLETE-SKELETON] 12-*.md: Missing arc42 Section 12 (Glossary). Either document it or add an explicit status: omitted note.
   6. [R2-NO-PLACEHOLDER] 01-introduction-and-goals.md: Contains unfinished placeholder "TBD". Finish the point or omit the section explicitly.
   7. [R2-NO-PLACEHOLDER] 04-solution-strategy.md: Contains unfinished placeholder "TODO". Finish the point or omit the section explicitly.
   8. [R4-ISO42010-CONCERN-TRACE] meta/stakeholder-viewpoints.json: Stakeholder "backend-dev" concern "unmapped-cost-concern" is not framed by any Viewpoint.
   9. [R4-ISO42010-ORPHAN-SECTION] meta/stakeholder-viewpoints.json: Stakeholder "backend-dev" recommends Section 7, which does not belong to any Viewpoint framing their concerns.
  10. [R4-ISO42010-VIEW-PRESENT] meta/stakeholder-viewpoints.json: Stakeholder "security-auditor" recommends missing arc42 Section 3.
  11. [R4-ISO42010-VIEW-PRESENT] meta/stakeholder-viewpoints.json: Stakeholder "security-auditor" recommends missing arc42 Section 8.
  12. [R4-ISO42010-CONCERN-TRACE] meta/stakeholder-viewpoints.json: Stakeholder "security-auditor" concern "trust-boundaries" is not framed by any Viewpoint.
  13. [R5-CORRESPONDENCE-GHOST-CONTAINER] 06-runtime-view.md: Ghost container "kafka-broker" referenced in Section 6 is NOT declared in Section 5 Building Block View.
  14. [R5-CORRESPONDENCE-GHOST-CONTAINER] 07-deployment-view.md: Ghost container "legacy-cron-node" referenced in Section 7 is NOT declared in Section 5 Building Block View.
  15. [R6-ADR-INTEGRITY] 09-architecture-decisions.md: Referenced "ADR-0099" in Section 9 does not exist in registeredAdrs ledger.
  16. [R7-MEASURABLE-QUALITY] 10-quality-requirements.md: Quality scenario QA-01 lacks a measurable numeric threshold (avoid vague words like "fast" or "scalable").
  17. [R7-MEASURABLE-QUALITY] 10-quality-requirements.md: Quality scenario QA-02 lacks a measurable numeric threshold (avoid vague words like "fast" or "scalable").
  18. [R8-SECURITY-REDACTION] 07-deployment-view.md: Sensitive operational data detected (private IPv4 address). Redact with placeholders before committing.
  19. [R8-SECURITY-REDACTION] 07-deployment-view.md: Sensitive operational data detected (database credential URI). Redact with placeholders before committing.

=== Auditing: LabFlow AI Production arc42 (labflow-arc42) ===
Sections present: 12/12 | Words: 2226 | Digest: sha256=2763be498c50
Result: PASS (0 issues found) — ISO 42010 correspondence, stakeholder coverage &amp; security clean.</div>

<h4>Demo 3 — Turning documentation discipline into a CI Fitness Function with <code>node:test</code></h4>
<p>Human checklists get skipped right before deadlines; automated tests in CI do not. <code>03-arc42-ci-fitness-gate.test.ts</code> turns our ISO 42010 and arc42 checks into a fast 5-gate fitness function (previewing <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>) using Node’s built-in <code>node:test</code> runner with zero external dependencies:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditArc42Workspace, computeWorkspaceDigest, loadArc42Workspace } from './lib/arc42-engine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const goodDir = process.env.ARC42_WORKSPACE_DIR
  ? path.resolve(process.env.ARC42_WORKSPACE_DIR)
  : path.join(__dirname, 'labflow-arc42');
const badDir = path.join(__dirname, 'bad-arc42');

test('Gate 1: ISO 42010 cross-view correspondence holds across Sections 5, 6, and 7', () =&gt; {
  const { sections } = loadArc42Workspace(goodDir);
  const declared = new Set(sections.get(5)?.containers ?? []);
  assert.equal(declared.size, 6, 'Section 5 must declare all 6 LabFlow containers');
  for (const secNum of [6, 7]) {
    for (const c of sections.get(secNum)?.referencedContainers ?? []) {
      assert.ok(declared.has(c), &#96;Ghost container "&#36;{c}" in Section &#36;{secNum} missing from Section 5&#96;);
    }
  }
});

test('Gate 4: Production LabFlow arc42 passes all 8 audit rules while bad-arc42 is blocked', () =&gt; {
  assert.equal(auditArc42Workspace(goodDir).length, 0);
  const badIssues = auditArc42Workspace(badDir);
  const rulesTriggered = new Set(badIssues.map((i) =&gt; i.rule));
  assert.ok(rulesTriggered.has('R5-CORRESPONDENCE-GHOST-CONTAINER'));
  assert.ok(rulesTriggered.has('R8-SECURITY-REDACTION'));
  assert.ok(rulesTriggered.has('R7-MEASURABLE-QUALITY'));
});</code></pre>

<pre><code class="language-bash">node --test chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts</code></pre>

<div class="out">✔ Gate 1: ISO 42010 cross-view correspondence holds across Sections 5, 6, and 7 (2.236666ms)
✔ Gate 2: 100% of Stakeholder concerns trace to an ISO 42010 Viewpoint and active recommended arc42 section (1.399166ms)
✔ Gate 3: Section 9 Architecture Decisions links only valid registered ADRs including ADR-0016 (1.313ms)
✔ Gate 4: Production LabFlow arc42 passes all 8 audit rules while bad-arc42 is blocked (3.155833ms)
✔ Gate 5: Deterministic SHA-256 manifest locks committed 12-section arc42 bundle (1.301833ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 104.03225</div>

<h4>Demo 4 — Pure Java 21 Correspondence Auditor &amp; the Spring Boot Equivalent</h4>
<p>If your OJT or enterprise team builds in Java 21 + Spring Boot, the exact same ISO 42010 correspondence and security redaction gates (covering RFC 1918 private IPs including Docker <code>172.16.0.0/12</code>, DB credentials, and <code>sk-</code>/<code>ghp_</code> API tokens) run with zero dependencies inside JDK 21 using <code>record</code>s, <code>java.nio.file.Files</code>, and <code>MessageDigest</code>. Here is the runnable single-file Java 21 verifier auditing the very same <code>bad-arc42/</code> and <code>labflow-arc42/</code> folders:</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-2-4-arc42-42010/04-JavaArc42CorrespondenceChecker.java</span>
public record AuditReport(
    String workspace, int sectionCount, int declaredContainers,
    List&lt;String&gt; violations, String sha256Prefix
) {}

public static AuditReport auditWorkspace(Path dir) throws Exception {
    List&lt;Path&gt; mdFiles;
    try (var stream = Files.list(dir)) {
        mdFiles = stream
            .filter(p -&gt; p.getFileName().toString().matches("^&#92;&#92;d{2}-.*&#92;&#92;.md$"))
            .sorted().toList();
    }
    List&lt;String&gt; violations = new ArrayList&lt;&gt;();
    if (mdFiles.size() &lt; 12) {
        violations.add("R1-SKELETON: Found only " + mdFiles.size() + "/12 arc42 section files.");
    }
    Set&lt;String&gt; declared = extractYamlList(dir.resolve("05-building-block-view.md"), "containers");
    Set&lt;String&gt; runtimeRefs = extractYamlList(dir.resolve("06-runtime-view.md"), "referenced_containers");
    Set&lt;String&gt; deployRefs = extractYamlList(dir.resolve("07-deployment-view.md"), "referenced_containers");

    for (String c : runtimeRefs) {
        if (!declared.contains(c))
            violations.add("R5-CORRESPONDENCE: Runtime View (S06) references ghost container '" + c + "'");
    }
    for (String c : deployRefs) {
        if (!declared.contains(c))
            violations.add("R5-CORRESPONDENCE: Deployment View (S07) references ghost container '" + c + "'");
    }
    // ... checks TBD/TODO placeholders &amp; RFC 1918 private IPs (10.x, 172.16-31.x, 192.168.x), DB URIs, sk-/ghp_ tokens + SHA-256
    return new AuditReport(dir.getFileName().toString(), mdFiles.size(), declared.size(), violations, sha);
}</code></pre>

<pre><code class="language-bash">java chay/swarch-2-4-arc42-42010/04-JavaArc42CorrespondenceChecker.java</code></pre>

<div class="out">=== Java 21 arc42 Auditor: bad-arc42 ===
Sections: 7/12 | Declared S05 containers: 3 | SHA-256: f3bd24ae2619
Status: FAIL (6 violations)
  1. R1-SKELETON: Found only 7/12 arc42 section files.
  2. R5-CORRESPONDENCE: Runtime View (S06) references ghost container 'kafka-broker'
  3. R5-CORRESPONDENCE: Deployment View (S07) references ghost container 'legacy-cron-node'
  4. R2-NO-PLACEHOLDER: 01-introduction-and-goals.md contains TBD/TODO text.
  5. R2-NO-PLACEHOLDER: 04-solution-strategy.md contains TBD/TODO text.
  6. R8-SECURITY: 07-deployment-view.md leaks private IP, DB credentials, or API token.

=== Java 21 arc42 Auditor: labflow-arc42 ===
Sections: 12/12 | Declared S05 containers: 6 | SHA-256: 4d4aaa2f6993
Status: PASS (0 violations)</div>

<p><strong>On the Spring Boot side:</strong> In a real Spring Boot 3 / Java 21 modular monolith (covered deeply in Chapter 3), teams combine JUnit 5 calling <code>JavaArc42CorrespondenceChecker.auditWorkspace(...)</code> with <strong>Spring Modulith’s <code>Documenter</code></strong> (<a href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">spring.io/projects/spring-modulith</a>) to auto-generate fresh C4 PlantUML component diagrams straight from compiled Spring modules so arc42 Section 5 never goes stale. <em>Note on Java filenames:</em> single-file launch (<code>java 04-JavaArc42CorrespondenceChecker.java</code>) works directly on JDK 21, but when copying that file into a Maven/Gradle project (<code>src/test/java/...</code>), you <strong>must rename it to <code>JavaArc42CorrespondenceChecker.java</code></strong> (matching the <code>public class</code> name plus a <code>package</code> declaration) or <code>javac</code> will fail to compile. <em>(The snippet below is not executed here — it requires a Spring Boot + Maven/Gradle JUnit 5 project with <code>spring-modulith-docs</code>; the equivalent correspondence and redaction checks already ran in Demo 3 and Demo 4 above.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + JUnit 5 + Spring Modulith test (not executed in sandbox)</span>
<span class="tok-comment">// Note: rename 04-JavaArc42CorrespondenceChecker.java -&gt; JavaArc42CorrespondenceChecker.java when copying into Maven/Gradle</span>
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;
import java.nio.file.Path;
import static org.assertj.core.api.Assertions.assertThat;

class Arc42DocumentationFitnessTest {

    @Test
    void arc42MeetsIso42010CorrespondenceAndGeneratesFreshModuleViews() throws Exception {
        // 1. Reuse the exact Java 21 auditor from Demo 4 in CI
        var report = JavaArc42CorrespondenceChecker.auditWorkspace(Path.of("docs/arc42"));
        assertThat(report.violations()).isEmpty();

        // 2. Auto-export C4 PlantUML module diagrams from live Spring Boot code for Section 5
        ApplicationModules modules = ApplicationModules.of(LabFlowApplication.class);
        modules.verify();
        new Documenter(modules)
            .writeModulesAsPlantUml()
            .writeIndividualModulesAsPlantUml();
    }
}</code></pre>

<h3>6. Trade-offs of arc42 + ISO/IEC/IEEE 42010 and ADR-0016 for LabFlow AI</h3>
<p>Every architecture practice has a price tag. Adopting arc42 blindly on a weekend hackathon script is just as wasteful as building an enterprise platform with zero documentation. Evaluate the trade-offs honestly:</p>

<table>
<thead>
  <tr>
    <th>Dimension</th>
    <th>What You Gain</th>
    <th>What You Pay</th>
    <th>When NOT to Use Full 12-Section arc42</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Discoverability &amp; Onboarding</strong></td>
    <td>Predictable 12-drawer map across projects; new Node.js or Spring Boot devs find answers in 5 minutes instead of interrupting seniors.</td>
    <td>Upfront 2–4 hours to bootstrap the initial 6-section skeleton and wire stakeholder links.</td>
    <td>48-hour hackathon prototype or throwaway PoC that will be deleted next week (use a 1-page <code>README.md</code>).</td>
  </tr>
  <tr>
    <td><strong>Cross-View Truth (ISO 42010)</strong></td>
    <td>Eliminates contradictory slides and ghost containers via CI correspondence tests.</td>
    <td>Small discipline tax: PRs changing containers/deployments must touch arc42 in the same commit.</td>
    <td>Single-script cron utility with 1 file and no external integrations (1 C4 box + README is plenty).</td>
  </tr>
  <tr>
    <td><strong>Enterprise &amp; Academic Fit</strong></td>
    <td>Maps smoothly onto FPTU SEP490 Report 4 (SDS), European/DACH (Germany, Austria, Switzerland) client audits, and iSAQB CPSA-F certification.</td>
    <td>If an outsourcing client mandates their own Japanese Excel BD/DD format, you must map between formats instead of replacing theirs.</td>
    <td>Client contract legally mandates a fixed proprietary template — keep a tiny internal 3-section arc42 summary only if the team benefits.</td>
  </tr>
</tbody>
</table>

<p>Following the MADR 4.0 discipline from <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>, we close this architectural decision for LabFlow AI with <strong><code>ADR-0016</code></strong>:</p>

<pre><code class="language-text"><span class="tok-comment"># docs/adr/20261202-adopt-arc42-as-single-architecture-skeleton.md (ADR-0016)</span>
---
id: ADR-0016
status: accepted
date: 2026-12-02
decision-makers: [labflow-squad]
---
# Adopt arc42 12-Section Skeleton Aligned to ISO/IEC/IEEE 42010 in Git

## Context and Problem Statement
LabFlow AI already has C4 diagrams in Structurizr DSL (ADR-0013, ADR-0014) and append-only MADR 4.0 records (ADR-0015), but stakeholders (committee, devs, VPS operator, QA, security) lack a single entry point explaining goals, constraints, cross-cutting sandbox rules, measurable quality scenarios, and risks.

## Decision Drivers
* Onboarding a new student/developer must take under 15 minutes without reading irrelevant sections.
* Cross-view consistency (Building Block vs. Runtime vs. Deployment) and stakeholder concern coverage must be checkable in CI.
* Documentation must stay lean (under ~2,500 words) and avoid sensitive operational leaks.

## Considered Options
* Option 1: Git-native arc42 (12 Markdown files + YAML frontmatter + CI correspondence gate)
* Option 2: Ad-hoc Confluence / Notion wiki pages created per feature
* Option 3: Monolithic 80-page Microsoft Word / Excel SAD document in Google Drive

## Decision Outcome
Chosen option: **Option 1: Git-native arc42**, starting with the 6-section minimal skeleton and growing iteratively, because it unifies C4 (Sections 3, 5, 6, 7), MADR (Section 9), and Quality Scenarios (Section 10) right next to code.

### Consequences
* Good, because every stakeholder has a curated 4-6 section reading path and CI blocks ghost containers, unframed concerns, and leaked secrets automatically.
* Bad, because every developer must learn the 12-section map and update matching Markdown files inside infrastructure/container PRs.
* Neutral, because formal capstone exports (FPTU Report 4 SDS) are compiled from arc42 Markdown rather than authored directly in Word.

### Confirmation
Verified on every Pull Request by &#96;node --test chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts&#96; (5/5 gates green).

## Pros and Cons of the Options

### Option 1: Git-native arc42 (12 Markdown files + YAML frontmatter + CI gate)
* Good, because C4 views, MADR index, quality scenarios, and risks live in Git beside code and pass automated CI correspondence checks.
* Good, because each stakeholder reads only 4-6 active sections (~4-7 minutes) while achieving 100% concern coverage.
* Bad, because contributors pay a small PR discipline tax to keep frontmatter and Markdown synced when containers or deployments change.

### Option 2: Ad-hoc Confluence / Notion wiki pages created per feature
* Good, because non-technical stakeholders can edit pages in a browser without Git knowledge.
* Bad, because wiki pages drift away from Git commits and cannot run automated correspondence or secret-redaction checks in CI.

### Option 3: Monolithic 80-page Microsoft Word / Excel SAD document in Google Drive
* Good, because it matches traditional single-file academic hand-in habits.
* Bad, because binary diffs block Pull Request review and large Word files routinely turn into outdated shelfware.</code></pre>

<h3>7. How companies do it in practice</h3>
<ul>
  <li><strong>Outsourcing reality (FPT Software, Japan/US/EU clients):</strong> Japanese enterprise projects often deliver formal Excel <strong>Basic Design / Detailed Design (BD/DD)</strong> workbooks (covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Agile Teamwork 9.3</a>), whereas European (especially German/Swiss/DACH) clients frequently specify <strong>arc42</strong> verbatim in their Statement of Work. Even when a customer mandates BD/DD Excel sheets, strong tech leads keep a crisp 6-section arc42 folder inside Git as the team’s fast internal truth so new OJT interns ramp up in one afternoon instead of digging through 15 spreadsheets.</li>
  <li><strong>Docs-as-Code pipelines (AsciiDoc / Antora / MkDocs + Structurizr):</strong> Mid-to-large companies write arc42 in Markdown or AsciiDoc so Section 5 automatically includes generated C4 SVGs from Structurizr or Spring Modulith during CI builds, publishing an internal read-only architecture portal synced to every production release tag.</li>
  <li><strong>FPTU SWP391 / SEP490 Report 4 (SDS) alignment:</strong> When your university capstone asks for Report 4 (Software Design Specification — see <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Solo 5-Role Project 5.7</a>), writing your source of truth in arc42 first guarantees that your Context, Component, Runtime, Deployment, Non-Functional Requirements, and Risk tables stay 100% consistent when exported into the capstone report.</li>
  <li><strong>"Day-1 Doc Fix PR" onboarding ritual:</strong> Healthy engineering teams give every new joiner their role’s 4–6 arc42 sections on Day 1 and ask them to open one tiny Pull Request fixing anything confusing or outdated they spot. That single habit keeps arc42 alive for years without hiring dedicated technical writers.</li>
  <li><strong>Where arc42 leads next in this course:</strong> Major proposals are debated via <strong>RFCs</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Lesson 2.5</a>) before updating arc42/ADRs; Sections 10 &amp; 11 become the direct input for <strong>ATAM architecture reviews</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Lessons 11.1–11.2</a>); stakeholder communication skills are practiced in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-3-giao-tiep">Lesson 12.3</a>; ISO 42010 and arc42 are core exam pillars of <strong>iSAQB CPSA-F</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-13-1-isaqb">Lesson 13.1</a>); and you will defend your compact LabFlow arc42 in the Capstone (<a href="/courses/software-architecture/learn?lessonSlug=swarch-14-5-bao-ve">Lesson 14.5</a>).</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "In ISO/IEC/IEEE 42010, what is the difference between a View and a Viewpoint? Give a real example."</strong>
    <ul>
      <li><em>Sample concise answer:</em> A <strong>Viewpoint</strong> is the reusable template, lens, and set of notation rules designed to answer specific stakeholder concerns (e.g., "C4 Deployment Viewpoint conventions"). A <strong>View</strong> is the concrete artifact produced for one specific system by applying that viewpoint (e.g., LabFlow AI’s actual <code>07-deployment-view.md</code> showing Cloudflare and our 6 GB VPS).</li>
      <li><em>Likely "why" follow-up:</em> "Why did ISO 42010 move away from Kruchten’s fixed 4+1 views?" → Because fixed view lists cannot cleanly accommodate modern concerns like Security/Trust Boundaries, Privacy/PII, or Cloud FinOps without stuffing unrelated details into Logical or Physical diagrams.</li>
      <li><em>Common mistake:</em> Saying "Viewpoint is the stakeholder’s opinion and View is a database SQL view." Never confuse SQL views with ISO 42010 architecture views!</li>
    </ul>
  </li>
  <li><strong>[1–2 years Backend] "We already draw C4 diagrams and write ADRs in Git. Why would a team still use arc42?"</strong>
    <ul>
      <li><em>Sample concise answer:</em> C4 diagrams show <em>structure and runtime/deployment topology</em>, and ADRs explain <em>individual past decisions</em> — neither gives you a single predictable table of contents for <strong>business goals, constraints, cross-cutting concepts (auth/errors/sandboxes), measurable quality scenarios, risks/tech debt, and a shared glossary</strong>. arc42 is the 12-section binder that snaps C4 (Sections 3, 5, 6, 7) and ADRs (Section 9) into one navigable whole.</li>
      <li><em>Likely "why" follow-up:</em> "Which sections would you write first on a brand-new 4-person backend service?" → The 6-section minimal skeleton (Sections 1, 2, 3, 5, 7, 9), leaving the rest to grow iteratively rather than writing empty fluff.</li>
      <li><em>Common mistake:</em> Claiming "arc42 replaces C4 and ADR so we shouldn’t use them together." They are designed to complement each other.</li>
    </ul>
  </li>
  <li><strong>[2–3 years Senior / Tech Lead] "How do you stop architecture documentation from turning into 200 pages of outdated shelfware?"</strong>
    <ul>
      <li><em>Sample concise answer:</em> Four mechanisms: (1) keep arc42 concise in Markdown right next to code in Git so changes land in the same PR; (2) link single sources of truth (Structurizr DSL, OpenAPI, Prisma/Flyway, <code>docs/adr/</code>) instead of copy-pasting endpoints or DDL; (3) omit unneeded sections explicitly instead of leaving <code>TBD</code> bloat; and (4) automate correspondence checks, secret redaction, and stale-diagram gates in CI.</li>
      <li><em>Likely "why" follow-up:</em> "What is one concrete CI check you can run on architecture docs?" → Cross-view correspondence (blocking any container in Runtime/Deployment that isn’t declared in Building Block View) plus a secret/private-IP redaction scanner.</li>
      <li><em>Common mistake:</em> Answering "We schedule a monthly documentation cleanup meeting." Manual policing always loses to sprint deadlines.</li>
    </ul>
  </li>
  <li><strong>[3+ years Software Architect] "An enterprise banking client requires ISO/IEC/IEEE 42010 compliance, while your Agile squads hate heavy documents. How do you bridge that gap?"</strong>
    <ul>
      <li><em>Sample concise answer:</em> Show the client that ISO/IEC/IEEE 42010 mandates <em>traceability and consistency</em> (Stakeholders → Concerns → Viewpoints → Views + Rationale + Correspondence Rules), NOT high page counts. Deliver a lean Git-native arc42 paired with a small machine-readable <code>stakeholder-viewpoints.json</code> traceability matrix, Structurizr C4 views, MADR records, and an automated CI audit report generated on every release tag. The client gets auditable compliance; developers keep 2-page Markdown PRs.</li>
      <li><em>Likely "why" follow-up:</em> "What goes into the public/shared arc42 vs. a restricted internal repository for security audits?" → High-level trust boundaries, auth/sandbox concepts, and mitigated risks live in the shared arc42; private IPs, credentials, and unpatched exploitable findings stay strictly in a restricted security tracker.</li>
      <li><em>Common mistake:</em> Accepting a 150-page waterfall Word template passively and hoping developers will maintain it after launch.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Inspect stakeholder reading packets:</strong> Run <code>node chay/swarch-2-4-arc42-42010/01-iso42010-viewpoint-router.ts</code> and verify that all 5 stakeholders achieve 100% concern coverage while skipping 49%–69% of irrelevant prose.</li>
  <li><strong>Audit the flawed vs. clean arc42 bundles:</strong> Run <code>node chay/swarch-2-4-arc42-42010/02-arc42-correspondence-and-bloat-auditor.ts</code> and trace how <code>bad-arc42/</code> triggers 19 concrete failures (including missing sections, orphan/missing stakeholder reading paths, ghost containers <code>kafka-broker</code> and <code>legacy-cron-node</code>, invalid <code>ADR-0099</code>, non-measurable <code>QA-01</code>, and private IP/DB credential leaks) while <code>labflow-arc42/</code> returns <code>PASS (0 issues found)</code>.</li>
  <li><strong>Trigger the CI Correspondence Gate on purpose:</strong> Temporarily add a ghost container <code>analytics-db</code> under <code>referenced_containers:</code> in <code>chay/swarch-2-4-arc42-42010/labflow-arc42/06-runtime-view.md</code>, run <code>node --test chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts</code> (and optionally <code>java chay/swarch-2-4-arc42-42010/04-JavaArc42CorrespondenceChecker.java</code>), watch Gate 1 &amp; Gate 4 turn RED catching <code>analytics-db</code>, then revert your edit so all 5 tests pass again.</li>
  <li><strong>Add a 6th stakeholder for your own project:</strong> Temporarily edit <code>chay/swarch-2-4-arc42-42010/labflow-arc42/meta/stakeholder-viewpoints.json</code> (or copy the whole <code>labflow-arc42/</code> directory and pass its path as CLI arg <code>node chay/swarch-2-4-arc42-42010/01-iso42010-viewpoint-router.ts &lt;copy-dir&gt;</code> and <code>ARC42_WORKSPACE_DIR=&lt;copy-dir&gt; node --test chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts</code>). Add a new stakeholder object with all <strong>4 required fields</strong> — <code>id</code> (e.g., <code>"iot-hardware-engineer"</code>), <code>name</code>, <code>concerns</code> (3 concerns mapped to existing viewpoints), and <code>recommendedSections</code> (active section numbers intersecting each matching viewpoint’s <code>arc42Sections</code>) — then run Demo 1 and Demo 3 to verify 100% concern coverage and 5/5 green gates (revert your edit afterwards if modifying <code>labflow-arc42/</code> in place).</li>
</ol>
<p><strong>Done when:</strong> You have observed both a deliberate RED failure on <code>analytics-db</code> (<code>R5-CORRESPONDENCE-GHOST-CONTAINER</code>) and a clean GREEN pass (<code>pass 5 / fail 0</code>) on <code>03-arc42-ci-fitness-gate.test.ts</code>, and produced a verified stakeholder reading packet in Demo 1. Next up: <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Lesson 2.5 — RFCs and design reviews</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Lab 2.6</a>, along the <a href="/roadmap/software-architect">Software Architect</a> and <a href="/roadmap/backend">Backend</a> roadmaps.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ISO/IEC/IEEE 42010</span><span class="v">International meta-standard (2011; revised 2022) defining the conceptual grammar of Architecture Descriptions: Stakeholders, Concerns, Viewpoints, Views, Correspondence Rules, and Rationale.</span></div>
  <div class="kv"><span class="k">Stakeholder &amp; Concern</span><span class="v">Any person, team, or organization with a concrete interest or risk in the system (the starting point for choosing which views to write).</span></div>
  <div class="kv"><span class="k">Architecture Viewpoint</span><span class="v">A reusable specification of conventions, notations, and rules (the "lens") governing how a class of architecture views is built and interpreted.</span></div>
  <div class="kv"><span class="k">Architecture View</span><span class="v">A concrete representation (the "photograph") of one specific system’s architecture produced by applying a Viewpoint to address specific stakeholder concerns.</span></div>
  <div class="kv"><span class="k">Correspondence Rule</span><span class="v">A consistency constraint enforced across multiple views — e.g., every container in Runtime or Deployment views must exist in the Building Block View.</span></div>
  <div class="kv"><span class="k">arc42</span><span class="v">Open-source, technology-agnostic 12-section architecture documentation template created by Gernot Starke and Peter Hruschka, designed to live leanly in Git alongside C4 and ADRs.</span></div>
  <div class="kv"><span class="k">Kruchten’s 4+1 View Model</span><span class="v">Foundational 1995 architecture view model (Logical, Process, Development, Physical + Scenarios) that paved the way for ISO/IEC/IEEE 42010’s extensible viewpoints.</span></div>
  <div class="kv"><span class="k">Shelfware / Just-Enough Docs</span><span class="v">Bloated, unread documentation ("shelfware") contrasted with lean, Git-native living docs that start with 6 core arc42 sections and omit unused parts explicitly.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>No single diagram satisfies every audience: Philippe Kruchten’s <strong>4+1 (1995)</strong> introduced multi-view architecture, and <strong>ISO/IEC/IEEE 42010 (2011/2022)</strong> generalized it into an extensible chain of <strong>Stakeholder → Concern → Viewpoint → View</strong> backed by <strong>Correspondence Rules</strong> and <strong>Rationale</strong>.</li>
  <li>Never confuse a <strong>Viewpoint</strong> (reusable lens/conventions across projects) with a <strong>View</strong> (concrete snapshot of one system at one commit).</li>
  <li><strong>arc42</strong> operationalizes ISO 42010 into <strong>12 predictable Git-friendly sections</strong> that unify every tool from Chapters 1–2: C4 diagrams plug into Sections 3, 5, 6, 7; MADR records plug into Section 9; measurable Quality Scenarios plug into Section 10.</li>
  <li>Map stakeholders to curated 4–6 section reading packets so nobody reads irrelevant prose (saving 49%–69% reading volume in LabFlow’s measured corpus) and always include a <strong>Security Reviewer</strong> while redacting private IPs, credentials, and live exploits.</li>
  <li>Practice <strong>just-enough documentation</strong>: start with the 6-section minimal skeleton (Sections 1, 2, 3, 5, 7, 9), omit unneeded sections explicitly instead of leaving <code>TBD</code> zombies, never copy-paste OpenAPI/DDL, and update arc42 in the same PR as code.</li>
  <li>Automate ISO 42010 correspondence, ADR integrity, quality measurability, and secret redaction as a fast CI fitness gate in Node.js (<code>node:test</code>) or Java 21 / Spring Boot so documentation never silently rots.</li>
</ul>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 Official Portal (Gernot Starke &amp; Peter Hruschka)</span><span class="lc-sub">Download free Markdown/AsciiDoc templates in English and explore real-world examples for all 12 arc42 sections.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F — Certified Professional for Software Architecture</span><span class="lc-sub">Official curriculum where ISO/IEC/IEEE 42010 views/viewpoints and arc42 documentation form core foundation topics.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Reference for the four zoom levels and Dynamic/Deployment diagrams that plug directly into arc42 Sections 3, 5, 6, and 7.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR &amp; MADR)</span><span class="lc-sub">Official ADR community hub and MADR templates that serve as the Architecture Rationale backing arc42 Section 9.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Structurizr Documentation</span><span class="lc-sub">How to publish Markdown/AsciiDoc arc42 documentation side by side with single-model C4 views generated from DSL.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Reference</span><span class="lc-sub">Auto-generate verified C4 PlantUML module diagrams directly from Spring Boot code to keep arc42 Section 5 fresh in CI.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Chuẩn Tài liệu Kiến trúc</span>
<h2>Một bộ khung cho mọi người đọc: arc42, ISO/IEC/IEEE 42010, điểm nhìn và tài liệu vừa đủ</h2>
<p class="lead">Qua <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>, bạn đã có sơ đồ C4 đồng bộ bằng Structurizr DSL và sổ quyết định MADR bất biến. Thế nhưng khi một lập trình viên backend mới vào nhóm, người vận hành VPS kiểm tra tải, hay hội đồng đồ án SEP490 mở kho Git của bạn lên, họ vẫn hỏi cùng một câu: <em>"Cửa chính để đọc toàn bộ kiến trúc nằm ở đâu, và với vai trò của tôi thì cần đọc đúng phần nào?"</em> Bài học này ghép trọn mọi mảnh ghép của Chương 2 vào một mái nhà thống nhất: đi từ <strong>mô hình 4+1 của Philippe Kruchten (1995)</strong> tới chuẩn <strong>ISO/IEC/IEEE 42010</strong>, phân biệt sắc nét <strong>Bên liên quan (Stakeholder)</strong>, <strong>Mối quan tâm (Concern)</strong>, <strong>Điểm nhìn (Viewpoint)</strong> và <strong>Góc nhìn (View)</strong>, làm chủ <strong>12 mục của arc42</strong>, ánh xạ đúng góc nhìn cho từng vai trò, giữ tài liệu đủ dùng thay vì "cất tủ" 200 trang, và khoá tính nhất quán liên góc nhìn bằng 4 demo chạy thật với Node.js/TypeScript và Java 21.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd2-1">SWD392 1.A — Mở đầu: mô hình hoá, UML, COMET &amp; góc nhìn 4+1</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">SWD392 1.2 — Các sơ đồ UML cốt lõi</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Agile Teamwork 9.3 — Đọc tài liệu thiết kế BD/DD dạng Excel</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Dự án một mình 5 vai 5.7 — Report 4 SDS &amp; Design Review 3 mũ</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-1-5-readme">Đọc code cũ 1.5 — Viết README mà bạn ước đã có sẵn</a>: tên gọi cơ bản của mô hình 4+1, ký pháp UML, cách đọc bảng Excel BD/DD và viết tệp README khởi đầu. Bài này KHÔNG dạy lại cú pháp UML hay cách viết README cơ bản — mà đi sâu vào <strong>siêu mô hình ISO/IEC/IEEE 42010, trọn bộ 12 mục arc42, định tuyến tài liệu theo bên liên quan, kỷ luật tài liệu vừa đủ và kiểm toán tự động trong CI</strong>.</p></div>
<p><em>Ghi chú mạch khoá:</em> Trước khi một thay đổi lớn được ghi cố định vào arc42 và sổ ADR, các đội thường tranh luận qua một bản RFC — bạn sẽ thực hành kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Bài 2.5</a> (và sau này xem thêm góc nhìn thiết kế hệ thống quy mô lớn ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">System Design 12.1</a> khi bài đó xuất bản).</p>

<h3>1. Từ mô hình 4+1 của Kruchten (1995) tới ISO/IEC/IEEE 42010: vì sao một sơ đồ không bao giờ vừa cho mọi người</h3>
<p>Hãy tưởng tượng bạn xây một toà nhà phòng thí nghiệm năm tầng cho trường đại học. Kiến trúc sư trưởng có bao giờ đưa <em>một tờ giấy khổng lồ duy nhất</em> nhồi nhét cột bê tông, dây điện cao thế, ống nước, ống điều hoà, lối thoát hiểm và bảng dự toán ngân sách cho cả thợ điện, thợ nước, thanh tra phòng cháy lẫn hiệu trưởng cùng đọc không? Chắc chắn không. Ai cũng sẽ chìm trong mớ nét vẽ thừa và bỏ sót lỗi an toàn chết người. Thay vào đó, kiến trúc sư tạo ra nhiều bản vẽ riêng — bản vẽ điện, bản vẽ cấp thoát nước, bản vẽ kết cấu, bản dự toán — mỗi bản tuân theo bộ ký hiệu riêng cho đúng một nhóm người đọc, đồng thời bảo đảm ổ cắm điện của thợ điện phải nằm trên bức tường có thật ở bản vẽ kết cấu.</p>

<p>Hệ thống phần mềm cũng y hệt vậy. Tháng 11/1995, <strong>Philippe Kruchten</strong> công bố bài báo kinh điển giới thiệu <strong>mô hình góc nhìn "4+1" (4+1 View Model)</strong> vì nhận ra không một sơ đồ đơn lẻ nào đủ mô tả trọn vẹn kiến trúc phần mềm:</p>
<ul>
  <li><strong>Logical View (Góc nhìn Logic):</strong> Cấu trúc chức năng và các đối tượng miền nghiệp vụ cho người dùng cuối và chuyên viên phân tích.</li>
  <li><strong>Process View (Góc nhìn Tiến trình):</strong> Đồng thời (concurrency), luồng, worker chạy nền, hiệu năng và khả năng mở rộng cho kỹ sư tích hợp.</li>
  <li><strong>Development View (Góc nhìn Phát triển / Cài đặt):</strong> Tổ chức module mã nguồn, package, tầng và đơn vị build cho lập trình viên.</li>
  <li><strong>Physical View (Góc nhìn Vật lý / Triển khai):</strong> Ánh xạ các tiến trình chạy thật lên máy chủ, mạng và phần cứng cho kỹ sư hệ thống.</li>
  <li><strong>+1 Scenarios (Kịch bản — Use Case):</strong> Các luồng chạy đầu-cuối cụ thể gắn kết cả bốn góc nhìn lại để khám phá thành phần và kiểm chứng chúng thực sự phối hợp được với nhau.</li>
</ul>

<p>Mô hình 4+1 của Kruchten là bước nhảy vọt lớn, và bạn đã thấy bóng dáng của nó ở môn SWD392. Nhưng khi hệ thống thực tế ngày càng đa dạng, các đội kỹ thuật đụng phải trần giới hạn: <strong>4+1 đóng cứng bộ 4 góc nhìn cố định.</strong> Nếu hệ thống LabFlow AI hay hệ thống thanh toán của bạn cần riêng một <em>Góc nhìn Bảo mật &amp; Ranh giới tin cậy (Security View)</em>, một <em>Góc nhìn Dữ liệu cá nhân (PII / Privacy View)</em> hay một <em>Góc nhìn Chi phí Cloud/Token (FinOps View)</em> thì nhét vào đâu? Ép tất cả vào Logical View hay Physical View lại biến bản vẽ thành nồi lẩu khó đọc.</p>

<p>Để tháo trần giới hạn đó, chuẩn quốc tế <strong>ISO/IEC/IEEE 42010</strong> (ban hành năm <strong>2011</strong>, sửa đổi năm <strong>2022</strong>) nâng tầm tư duy lên một bậc cao hơn. Thay vì áp đặt danh sách cứng 4 góc nhìn, ISO/IEC/IEEE 42010 định nghĩa một <strong>ngữ pháp khái niệm mở rộng được (meta-model — siêu mô hình)</strong> cho mọi <em>Mô tả Kiến trúc (Architecture Description — AD)</em>. Bạn hoàn toàn tự do chọn hoặc định nghĩa thêm góc nhìn mà các bên liên quan thực sự cần — miễn là mọi góc nhìn tuân theo chuỗi truy vết và kiểm tra nhất quán chặt chẽ sau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Stakeholder (Bên liên quan)</span><span class="lz-t">Ai bị ảnh hưởng?</span><span class="lz-d">Cá nhân, đội hoặc tổ chức có lợi ích hay trách nhiệm với hệ thống — ví dụ: Dev Backend, DevOps/Người vận hành VPS, Security Reviewer, Hội đồng đồ án FPTU.</span></div>
  <div class="lz-step"><span class="lz-k">2. Concern (Mối quan tâm)</span><span class="lz-t">Họ lo lắng điều gì nhất?</span><span class="lz-d">Câu hỏi hay rủi ro cụ thể — ví dụ: "Duyệt an toàn AI có bị Cloudflare cắt 524 không?" hay "Chạy test ở máy cá nhân có ghi rác lên Cloudflare R2 production không?"</span></div>
  <div class="lz-step"><span class="lz-k">3. Viewpoint (Điểm nhìn)</span><span class="lz-t">Ống kính &amp; luật vẽ dùng lại được</span><span class="lz-d">Bộ quy ước, ký hiệu và luật dựng góc nhìn nhằm giải quyết nhóm mối quan tâm cụ thể (vd: quy ước Điểm nhìn C4 Container). Dùng lại được qua mọi dự án.</span></div>
  <div class="lz-step"><span class="lz-k">4. View (Góc nhìn)</span><span class="lz-t">Bức ảnh chụp cụ thể</span><span class="lz-d">Sơ đồ và mô tả thật của <em>riêng hệ thống này</em> (vd: Góc nhìn Container của LabFlow AI) được vẽ đúng theo luật của Điểm nhìn tương ứng.</span></div>
  <div class="lz-step"><span class="lz-k">5. Correspondence &amp; Rationale</span><span class="lz-t">Tương ứng chéo &amp; Lý do</span><span class="lz-d"><strong>Quy tắc tương ứng (Correspondence Rules)</strong> cấm các góc nhìn mâu thuẫn nhau (không có container "ma"), còn <strong>Lý do kiến trúc (Architecture Rationale)</strong> lưu các bản ADR giải thích mọi đánh đổi.</span></div>
</div>

<p>Hãy dừng lại 30 giây để khắc thật sâu ranh giới giữa <strong>Viewpoint (Điểm nhìn)</strong> và <strong>View (Góc nhìn)</strong> — nhầm lẫn hai khái niệm này là lỗi phổ biến hàng đầu khi đi phỏng vấn và thi chứng chỉ iSAQB CPSA-F:</p>

<table>
<thead>
  <tr>
    <th>Khái niệm ISO/IEC/IEEE 42010</th>
    <th>Liên tưởng đời thường</th>
    <th>Dùng lại qua nhiều dự án?</th>
    <th>Ví dụ cụ thể trên LabFlow AI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Architecture Viewpoint (Điểm nhìn)</strong></td>
    <td><em>Bộ quy ước bản vẽ / ống kính máy ảnh + bảng chú giải chuẩn</em> (vd: quy chuẩn vẽ sơ đồ điện).</td>
    <td><strong>Có</strong> — công ty chuẩn hoá một lần và áp cho cả 20 kho mã nguồn.</td>
    <td>"Điểm nhìn Triển khai C4": bắt buộc ghi mọi nút hạ tầng, trần RAM, ranh giới tin cậy mạng và từng container kèm nhãn công nghệ.</td>
  </tr>
  <tr>
    <td><strong>Architecture View (Góc nhìn)</strong></td>
    <td><em>Bức ảnh chụp thật / bản vẽ mạch điện tầng 3</em> của đúng một toà nhà cụ thể.</td>
    <td><strong>Không</strong> — gắn riêng với một hệ thống tại một thời điểm (một commit Git).</td>
    <td>Tệp <code>07-deployment-view.md</code> của LabFlow AI vẽ Cloudflare Edge, VPS 6 GB RAM duy nhất và máy build 12 nhân / 31 GB ở nhà.</td>
  </tr>
  <tr>
    <td><strong>Model Kind &amp; Model (Loại mô hình &amp; Mô hình)</strong></td>
    <td><em>Ngôn ngữ vẽ</em> (ký hiệu mạch điện CAD) và một tờ bản vẽ cụ thể bằng ngôn ngữ đó.</td>
    <td>Loại mô hình: Có; Mô hình: Không.</td>
    <td>Loại mô hình = Structurizr DSL / UML Sequence; Mô hình = sơ đồ động <code>BookingAsyncAiFlow</code> nằm trong Góc nhìn Thực thi của LabFlow.</td>
  </tr>
  <tr>
    <td><strong>Correspondence Rule (Quy tắc tương ứng)</strong></td>
    <td><em>Luật đối chiếu thi công</em>: mọi công tắc đèn trên bản vẽ điện phải nằm trên bức tường có thật ở bản vẽ kiến trúc.</td>
    <td><strong>Có</strong> — kiểm tự động được trong CI.</td>
    <td>Mọi tên container xuất hiện trong Góc nhìn Thực thi (Mục 6) và Góc nhìn Triển khai (Mục 7) BẮT BUỘC phải được khai báo ở Góc nhìn Khối xây dựng (Mục 5).</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi ISO/IEC/IEEE 42010 là một mẫu tệp Word 200 trang cố định, hoặc tráo ngược "View" và "Viewpoint".</strong> ISO/IEC/IEEE 42010 là một <em>siêu chuẩn (meta-standard)</em>: nó quy định những thành phần và luật nhất quán mà một hồ sơ kiến trúc chuẩn phải đáp ứng, KHÔNG quy định bạn phải đặt tên thư mục hay chia mấy chương. Nói "nhóm em viết tài liệu theo mẫu ISO 42010" sẽ khiến kiến trúc sư kỳ cựu nhíu mày ngay. Hãy nói chuẩn xác: <em>"Nhóm em dùng khung <strong>arc42</strong> trong Git để tổ chức các góc nhìn, dùng C4 + Structurizr làm các điểm nhìn chính, MADR làm lý do kiến trúc (rationale), và viết test tự động để ép quy tắc tương ứng (correspondence) của ISO 42010."</em></p></div>

<h3>2. 12 mục của arc42 — và cách C4, ADR, Kịch bản chất lượng lắp khớp vào một bộ khung</h3>
<p>Nếu ISO/IEC/IEEE 42010 cho bạn bộ <em>ngữ pháp</em> kiến trúc, thì <strong>arc42</strong> — do <strong>Gernot Starke</strong> và <strong>Peter Hruschka</strong> xây dựng (<a href="https://arc42.org/" target="_blank" rel="noopener">arc42.org</a>) — cho bạn một <strong>tủ đồ nghề 12 ngăn</strong> mã nguồn mở, thực dụng, độc lập công nghệ mà bạn có thể thả thẳng vào bất kỳ kho Git nào ngay hôm nay.</p>

<p>Hãy tưởng tượng một xưởng điện tử ngăn nắp có 12 ngăn kéo dán nhãn giống hệt nhau ở mọi bàn làm việc. Dù một lập trình viên Node.js chuyển từ LabFlow AI sang một dự án cổng thanh toán Spring Boot ở FPT Software, họ không bao giờ mất hai tiếng lục lọi giữa mấy chục trang Confluence, luồng chat Slack hay slide Google Drive. Muốn biết hệ thống nối với bên ngoài nào? Mở <strong>Ngăn 3</strong>. Muốn biết container chạy ở đâu trên production? Mở <strong>Ngăn 7</strong>. Muốn biết vì sao Kafka bị loại? Mở <strong>Ngăn 9</strong>. Muốn xem các rủi ro vận hành trước khi trực on-call? Mở <strong>Ngăn 11</strong>.</p>

<p>Tuyệt vời hơn nữa: <strong>arc42 không thay thế bất cứ thứ gì bạn đã học ở Chương 1 và Bài 2.1–2.3 — nó lắp ghép tất cả lại thành một khối thống nhất:</strong></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nhóm 1 · Mục 1–3<br>Vì sao &amp; Ranh giới</span><span class="lz-v"><strong>1. Giới thiệu &amp; Mục tiêu</strong> (3–5 mục tiêu chất lượng hàng đầu từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Bài 1.2</a> + bảng Bên liên quan) · <strong>2. Ràng buộc kiến trúc</strong> (ngân sách, RAM VPS, timeout Cloudflare, cỡ đội) · <strong>3. Ngữ cảnh &amp; Phạm vi</strong> (gắn <strong>C4 Mức 1 Ngữ cảnh</strong> từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Nhóm 2 · Mục 4–7<br>Chiến lược &amp; Góc nhìn</span><span class="lz-v"><strong>4. Chiến lược giải pháp</strong> (tóm tắt điều hành 1–2 trang) · <strong>5. Góc nhìn Khối xây dựng</strong> (gắn <strong>C4 Mức 2 Container &amp; Mức 3 Component</strong>) · <strong>6. Góc nhìn Thực thi</strong> (gắn <strong>C4 Động / UML Sequence</strong> cho 3–5 luồng trọng yếu) · <strong>7. Góc nhìn Triển khai</strong> (gắn <strong>C4 Triển khai</strong> từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Nhóm 3 · Mục 8–9<br>Luật chung &amp; Quyết định</span><span class="lz-v"><strong>8. Khái niệm xuyên suốt</strong> (Xác thực, lỗi RFC 9457 — chuẩn IETF định dạng JSON cho lỗi HTTP, khác với bản đề xuất thiết kế RFC của Bài 2.5 — log, định tuyến cổng AI, hộp cát dev/test) · <strong>9. Quyết định kiến trúc</strong> (bảng mục lục trỏ thẳng sang kho <strong>MADR 4.0</strong> <code>docs/adr/</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>, duyệt qua cổng tài liệu tĩnh nội bộ — hoặc <code>Log4brains</code> khi dùng metadata dạng bullet MADR 2.1.2 hay bước chuyển đổi trước lúc build).</span></div>
  <div class="lz-layer"><span class="lz-k">Nhóm 4 · Mục 10–12<br>Chất lượng, Rủi ro &amp; Từ vựng</span><span class="lz-v"><strong>10. Yêu cầu chất lượng</strong> (Cây chất lượng + <strong>Kịch bản thuộc tính chất lượng</strong> đo được từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>, nuôi thẳng ATAM ở Chương 11) · <strong>11. Rủi ro &amp; Nợ kỹ thuật</strong> (sổ ghi trung thực kèm phương án giảm thiểu) · <strong>12. Bảng thuật ngữ</strong> (từ vựng chung nối sang Ngôn ngữ chung DDD ở Chương 6).</span></div>
</div>

<p>Hai kiến thức cốt lõi rất hay xuất hiện trong đề thi chứng chỉ <strong>iSAQB CPSA-F</strong> và phỏng vấn senior nối thẳng Mục 1 vào arc42:</p>
<ol>
  <li><strong>Ánh xạ trực tiếp từ 4+1 của Kruchten sang arc42:</strong> arc42 không bỏ rơi 4+1 mà hấp thụ và mở rộng nó rất gọn:
    <ul>
      <li><strong>Logical View + Development View (Logic + Phát triển)</strong> → <strong>Mục 5 (Góc nhìn Khối xây dựng — Building Block View)</strong>, gộp phân rã miền tĩnh và các container/module mã nguồn.</li>
      <li><strong>Process View (Tiến trình)</strong> → <strong>Mục 6 (Góc nhìn Thực thi — Runtime View)</strong>, mô tả đồng thời, worker bất đồng bộ và tương tác lúc chạy.</li>
      <li><strong>Physical View (Vật lý)</strong> → <strong>Mục 7 (Góc nhìn Triển khai — Deployment View)</strong>, ánh xạ container lên máy chủ, đám mây và mạng.</li>
      <li><strong>+1 Scenarios (Kịch bản — Use Case)</strong> → <strong>Mục 6 (Góc nhìn Thực thi)</strong> cho các luồng nghiệp vụ đầu-cuối <em>và</em> <strong>Mục 10 (Yêu cầu chất lượng)</strong> cho các kịch bản thuộc tính chất lượng đo được.</li>
    </ul>
  </li>
  <li><strong>Nguyên lý thu phóng Hộp đen (Blackbox) → Hộp trắng (Whitebox) và độ lệch 1 bậc so với C4:</strong> arc42 áp dụng cách phóng to đệ quy từ ngoài vào trong. <strong>Mục 3 (Ngữ cảnh &amp; Phạm vi)</strong> coi toàn bộ hệ thống là một <strong>Hộp đen (Blackbox)</strong> kín mít — chỉ vẽ người dùng, hệ thống bên ngoài và giao diện ở biên mà chưa mổ xẻ bên trong. Sang <strong>Mục 5 (Góc nhìn Khối xây dựng)</strong>, ta mở Hộp đen đó thành <strong>Hộp trắng Mức 1 (Whitebox Level 1)</strong> (các khối xây dựng cấp cao nhất và giao diện giữa chúng), rồi chỉ phóng to có chọn lọc những khối phức tạp xuống <strong>Hộp trắng Mức 2 (Level 2)</strong> và <strong>Mức 3 (Level 3)</strong>. Vì C4 Mức 1 đã nằm ở Mục 3 của arc42, nên <strong>số tầng của arc42 Mục 5 lệch đúng 1 bậc so với C4</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>):
    <ul>
      <li><strong>arc42 Mục 3 (Hộp đen — Blackbox)</strong> = <strong>C4 Mức 1 (Ngữ cảnh hệ thống — System Context)</strong></li>
      <li><strong>arc42 Mục 5 Mức 1 (Hộp trắng toàn hệ thống)</strong> = <strong>C4 Mức 2 (Container)</strong></li>
      <li><strong>arc42 Mục 5 Mức 2 (Hộp trắng bên trong một container, vd: <code>labflow-api</code>)</strong> = <strong>C4 Mức 3 (Component)</strong></li>
    </ul>
  </li>
</ol>

<p>Dưới đây là bản đồ trọn bộ 12 mục arc42 áp lên <strong>LabFlow AI</strong> — hãy giữ bảng này bên cạnh mỗi khi bạn khởi tạo dự án mới hoặc soạn hồ sơ đồ án FPTU SEP490:</p>

<table>
<thead>
  <tr>
    <th>#</th>
    <th>Mục arc42 (Anh — Việt)</th>
    <th>Câu hỏi cốt lõi cần trả lời</th>
    <th>Lắp ghép từ Chương 1–2</th>
    <th>Nội dung thật của LabFlow AI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>1</strong></td>
    <td>Introduction and Goals (Giới thiệu &amp; Mục tiêu)</td>
    <td>Ta xây gì, cho ai, và 3–5 phẩm chất nào quan trọng nhất?</td>
    <td>Mục tiêu chất lượng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">1.2</a>) + Bảng Bên liên quan ISO 42010</td>
    <td>Đặt phòng lab, duyệt an toàn AI bất đồng bộ, cảnh báo ESP32; 4 mục tiêu chất lượng; 5 vai bên liên quan.</td>
  </tr>
  <tr>
    <td><strong>2</strong></td>
    <td>Architecture Constraints (Ràng buộc kiến trúc)</td>
    <td>Luật kỹ thuật, ngân sách và tổ chức nào không được vượt qua?</td>
    <td>Danh sách ràng buộc lúc mở bài &amp; đánh đổi (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a>)</td>
    <td>Node 22+ TS, 1 VPS 6 GB RAM, Cloudflare cắt ~100–125 giây, nhóm 4 sinh viên, 14 tuần.</td>
  </tr>
  <tr>
    <td><strong>3</strong></td>
    <td>Context and Scope (Ngữ cảnh &amp; Phạm vi)</td>
    <td>Hệ thống ta dừng ở đâu và thế giới bên ngoài bắt đầu từ đâu?</td>
    <td><strong>C4 Mức 1 Ngữ cảnh</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1</a>) + bảng giao thức</td>
    <td>Sinh viên, Quản lý Lab, Campus SSO, LLM Gateway, Cloudflare R2, cảm biến ESP32 + ranh giới tin cậy.</td>
  </tr>
  <tr>
    <td><strong>4</strong></td>
    <td>Solution Strategy (Chiến lược giải pháp)</td>
    <td>Trong 1–2 trang, những nước cờ lớn nào giúp đạt mục tiêu chất lượng?</td>
    <td>Tóm tắt điều hành các đánh đổi lớn (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a>)</td>
    <td>Modular Monolith + Worker Redis AI bất đồng bộ + Build Docker máy nhà khoá SHA + Hộp cát tự động.</td>
  </tr>
  <tr>
    <td><strong>5</strong></td>
    <td>Building Block View (Góc nhìn Khối xây dựng)</td>
    <td>Hệ thống được tách tĩnh thành những container và module nào?</td>
    <td><strong>C4 Mức 2 Container &amp; Mức 3 Component</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a>)</td>
    <td>6 container (<code>web-app</code>, <code>labflow-api</code>, <code>ai-safety-worker</code>, <code>postgres-db</code>, <code>redis-queue</code>, <code>r2-storage</code>) + 4 module API.</td>
  </tr>
  <tr>
    <td><strong>6</strong></td>
    <td>Runtime View (Góc nhìn Thực thi)</td>
    <td>Các khối xây dựng phối hợp theo thời gian ra sao ở các luồng chính?</td>
    <td><strong>C4 Động</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1</a>) / UML Sequence (3–5 luồng trọng yếu)</td>
    <td>Luồng đặt phòng + duyệt an toàn AI (<code>HTTP 202</code>); luồng cầu dao 10 phút khi cổng LLM trả 401/403.</td>
  </tr>
  <tr>
    <td><strong>7</strong></td>
    <td>Deployment View (Góc nhìn Triển khai)</td>
    <td>Mã chạy thật nằm trên máy nào, và bản phát hành lên production an toàn ra sao?</td>
    <td><strong>C4 Triển khai</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a>)</td>
    <td>Cloudflare Edge → 1 VPS 6 GB RAM (Nginx + Docker Compose) ← Máy build nhà 12 nhân/31 GB + Hộp cát cục bộ.</td>
  </tr>
  <tr>
    <td><strong>8</strong></td>
    <td>Cross-cutting Concepts (Khái niệm xuyên suốt)</td>
    <td>Những quy tắc kỹ thuật nào lặp lại ở nhiều module để khỏi viết đi viết lại?</td>
    <td>Chuẩn kỹ thuật dùng chung (Auth, Lỗi, Log, Hộp cát)</td>
    <td>SSO JWT + RBAC (phân quyền theo vai trò), lỗi JSON RFC 9457, chọn model LLM theo việc + trần chi phí, hộp cát bắt buộc ngoài production.</td>
  </tr>
  <tr>
    <td><strong>9</strong></td>
    <td>Architecture Decisions (Quyết định kiến trúc)</td>
    <td>Vì sao ta chọn những quyết định đắt giá và khó đảo ngược?</td>
    <td><strong>Mục lục MADR</strong> trỏ tới <code>docs/adr/</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3</a>)</td>
    <td>Bảng tóm tắt <code>ADR-0005</code>, <code>ADR-0011</code>..<code>ADR-0016</code> (gồm cả ADR bác bỏ tách 6 microservice).</td>
  </tr>
  <tr>
    <td><strong>10</strong></td>
    <td>Quality Requirements (Yêu cầu chất lượng)</td>
    <td>Đo bằng con số nào để biết kiến trúc thực sự đạt mục tiêu?</td>
    <td><strong>Kịch bản thuộc tính chất lượng</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">1.3</a>) → ATAM (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">11.1</a>)</td>
    <td><code>QA-01</code> (50 lượt đặt đồng thời → 1 thành công, 49 HTTP 409), <code>QA-02</code> (p95 &lt; 300ms HTTP 202), <code>QA-03</code> (&lt; 4.800 MB RAM), <code>QA-04</code> (0 rác production).</td>
  </tr>
  <tr>
    <td><strong>11</strong></td>
    <td>Risks and Technical Debt (Rủi ro &amp; Nợ kỹ thuật)</td>
    <td>Điều gì vẫn có thể đánh sập ta, và ta đang chủ động vay món nợ kỹ thuật nào?</td>
    <td>Sổ rủi ro + ngưỡng xem lại → Nợ kỹ thuật (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-4-no-ky-thuat">11.4</a>)</td>
    <td>Điểm chết đơn (SPOF) của 1 VPS, rủi ro lệch nền Alpine/musl vs Prisma glibc, đầy đĩa VPS, nợ polling 3 giây.</td>
  </tr>
  <tr>
    <td><strong>12</strong></td>
    <td>Glossary (Bảng thuật ngữ)</td>
    <td>Các từ nghiệp vụ và kỹ thuật nghĩa chính xác là gì để cả đội không hiểu lệch?</td>
    <td>Bảng từ vựng sống → Ngôn ngữ chung DDD (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">6.1</a>)</td>
    <td>Booking (Lượt đặt phòng), Equipment Loan (Phiếu mượn thiết bị), Safety Review, Viewpoint vs. View, Sandbox Mode.</td>
  </tr>
</tbody>
</table>

<div class="note-ct"><strong>Đối chiếu thực tế — kiến trúc và sự cố thật của <code>cuongthai.com</code> rơi gọn vào từng ngăn arc42 thế nào:</strong> Nhìn xem mọi bài học xương máu khi vận hành <code>cuongthai.com</code> đều có đúng ngăn cất giữ thay vì trôi mất trong tin nhắn chat:
<ul>
  <li><strong>Mục 2 (Ràng buộc):</strong> Proxy Cloudflare cắt request đồng bộ vượt quá ~100–125 giây (lỗi <code>524</code>); một VPS duy nhất 6 GB RAM chạy Next.js + Express + PostgreSQL + Redis; chọn Cloudflare R2 vì không tính phí băng thông ra.</li>
  <li><strong>Mục 7 (Góc nhìn Triển khai):</strong> Ảnh Docker được build ở máy nhà 12 nhân / 31 GB rồi VPS chỉ kéo về tráo (tránh bị hệ điều hành giết hết RAM <code>exit 137</code> khi build song song và tránh cache build phình 7,6 GB trên đĩa PostgreSQL); chạy một script deploy tay duy nhất chốt mã commit SHA ngay từ đầu (sau sự cố <code>23/09/2026</code> đẩy nhầm 26 commit chưa deploy); smoke-test sau deploy chặn <code>404</code> (sau sự cố <code>02/07/2026</code> thiếu route <code>/api/v1/gifs</code>); cron GitHub Actions dọn đĩa hằng tuần (sau sự cố <code>18/08/2026</code> đĩa VPS tụt còn 1,8 GB).</li>
  <li><strong>Mục 8 (Khái niệm xuyên suốt):</strong> Hộp cát lưu trữ và email tự bật khi không phải production (sau sự cố <code>10/10/2026</code> ghi 98 tệp rác test lên bucket R2 production và gửi email thật ra ngoài); một cổng LLM duy nhất chọn model <em>theo việc</em> qua biến môi trường, có cầu dao nghỉ 10 phút khi gặp 401/403 (dò lại mỗi 30 giây), trần token/tiền hằng ngày, và việc AI chạy nền mặc định <strong>TẮT</strong>.</li>
  <li><strong>Mục 11 (Rủi ro &amp; Nợ kỹ thuật):</strong> Một VPS là điểm chết đơn (SPOF); rủi ro lệch nhị phân nền ảnh Docker (sự cố <code>18/08/2026</code> build nhầm Alpine/musl cho engine Prisma glibc làm build xanh, đẩy xanh, tráo xanh nhưng API chết <code>502</code> khoảng bảy phút — phòng bằng chốt kiểm khởi động trước khi đẩy).</li>
</ul>
</div>

<h3>3. Mỗi bên liên quan cần góc nhìn nào? Ma trận Bên liên quan × Điểm nhìn</h3>
<p><strong>Nếu… thì sao?</strong> Sáng mai bạn bước vào phòng bảo vệ đồ án FPTU SEP490 — hoặc buổi họp khởi động dự án thực tập OJT tại FPT Software gồm Product Owner khách hàng Nhật, kỹ sư cầu nối (BrSE), hai lập trình viên backend và một kỹ sư DevOps — rồi phát cho tất cả cùng một tệp Word dài 40 trang. Khách hàng dừng đọc ở trang 3 vì toàn schema Prisma. Kỹ sư DevOps lật mỏi tay qua 25 trang mà chẳng thấy trần RAM hay lịch sao lưu đâu. Còn bạn thực tập sinh backend vẫn vi phạm ranh giới tin cậy vì câu luật đó bị chôn giữa một đoạn văn vận hành dài lê thê.</p>

<p>ISO/IEC/IEEE 42010 giải bài toán này bằng cách bắt đầu từ <strong>Bên liên quan (Stakeholder) và Mối quan tâm (Concern) TRƯỚC</strong>, rồi định tuyến mỗi vai trò tới đúng những Góc nhìn họ thực sự cần:</p>

<table>
<thead>
  <tr>
    <th>Vai trò Bên liên quan</th>
    <th>Mối quan tâm chính (Họ quan tâm gì nhất?)</th>
    <th>Điểm nhìn ISO 42010 áp dụng</th>
    <th>Các mục arc42 cần đọc</th>
    <th>Phần được phép bỏ qua an toàn</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Hội đồng đồ án / Client PO</strong></td>
    <td>Giá trị nghiệp vụ, ranh giới phạm vi, ràng buộc VPS/ngân sách, lập luận đánh đổi, sổ rủi ro trung thực</td>
    <td>Ngữ cảnh &amp; Phạm vi + Triển khai &amp; Vận hành (ràng buộc S02) + Lý do, Chất lượng &amp; Rủi ro</td>
    <td><strong>S01, S02, S03, S04, S11</strong> (5/12)</td>
    <td>Chi tiết nối component mức thấp (S05 Mức 2 / C4 Mức 3), định dạng log xuyên suốt (S08).</td>
  </tr>
  <tr>
    <td><strong>Dev Backend &amp; Frontend</strong></td>
    <td>Ranh giới ngoài, ranh giới module, ngăn xếp công nghệ, luồng đặt phòng bất đồng bộ, chuẩn auth/lỗi, ADR cũ, từ vựng chung</td>
    <td>Ngữ cảnh &amp; Phạm vi + Khối xây dựng &amp; Xuyên suốt + Kịch bản Thực thi + Lý do, Chất lượng &amp; Rủi ro</td>
    <td><strong>S03, S05, S06, S08, S09, S12</strong> (6/12)</td>
    <td>Chi tiết cron dọn đĩa VPS và trần ổ cứng vận hành (S07).</td>
  </tr>
  <tr>
    <td><strong>DevOps / Người vận hành VPS</strong></td>
    <td>Ngân sách RAM/đĩa, quy trình deploy khoá SHA, cơ chế dự phòng lỗi, quy tắc xuyên suốt vận hành, ngưỡng SLO (mục tiêu mức dịch vụ), rủi ro SPOF</td>
    <td>Triển khai &amp; Vận hành + Kịch bản Thực thi + Khối xây dựng &amp; Xuyên suốt (S08) + Lý do, Chất lượng &amp; Rủi ro</td>
    <td><strong>S02, S06, S07, S08, S10, S11</strong> (6/12)</td>
    <td>Bảng thuật ngữ nghiệp vụ (S12), mô tả tính năng tổng quan (S01.1).</td>
  </tr>
  <tr>
    <td><strong>QA / Kiểm thử viên</strong></td>
    <td>Giá trị nghiệp vụ, kịch bản chất lượng đo được, luồng chạy lỗi/thành công, thuật ngữ nghiệp vụ dùng chung</td>
    <td>Ngữ cảnh &amp; Phạm vi + Kịch bản Thực thi + Lý do, Chất lượng &amp; Rủi ro</td>
    <td><strong>S01, S06, S10, S12</strong> (4/12)</td>
    <td>Nội bộ đường ống build Docker (S07), lịch sử ADR (S09).</td>
  </tr>
  <tr>
    <td><strong>Security Reviewer / Kiểm toán bảo mật</strong></td>
    <td>Ranh giới tin cậy, cổng mở ra ngoài, cô lập hộp cát dev/test, luật xuyên suốt auth/PII, rủi ro mối đe doạ vận hành</td>
    <td>Ngữ cảnh &amp; Phạm vi + Triển khai &amp; Vận hành + Khối xây dựng &amp; Xuyên suốt + Lý do, Chất lượng &amp; Rủi ro</td>
    <td><strong>S03, S07, S08, S11</strong> (4/12)</td>
    <td>Quy ước đặt tên module nội bộ (S05), lộ trình tính năng (S01.1).</td>
  </tr>
</tbody>
</table>

<p>Hãy nhìn thành quả trực quan dưới đây (và đã được đo đạc thực tế ở Demo 1 trên trọn bộ tệp thật trong <code>labflow-arc42/</code>): <strong>không một ai phải đọc cả 12 mục cùng lúc!</strong> Mọi bên liên quan đều được giải đáp 100% mối quan tâm của mình qua các mục đang hoạt động nối thẳng từ 5 điểm nhìn trong <code>stakeholder-viewpoints.json</code> mà bỏ qua được từ gần một nửa tới hơn hai phần ba lượng chữ dành cho vai khác:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hội đồng đồ án / Client PO → S01, S02, S03, S04, S11</div><div class="lz-nsub">Chỉ đọc 5/12 mục (~6 phút, bỏ qua 58% chữ thừa) để kiểm tra mục tiêu, ràng buộc, phạm vi hệ thống, chiến lược tổng thể và rủi ro trung thực.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dev Backend &amp; Frontend → S03, S05, S06, S08, S09, S12</div><div class="lz-nsub">Chỉ đọc 6/12 mục (~6 phút, bỏ qua 53%) để bắt tay vào code đúng ranh giới ngoài/module, luồng chạy, chuẩn xuyên suốt và các bản ADR đang có hiệu lực.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">DevOps / Người vận hành VPS → S02, S06, S07, S08, S10, S11</div><div class="lz-nsub">Chỉ đọc 6/12 mục (~7 phút, bỏ qua 49%) để canh ngân sách VPS 6 GB RAM, deploy khoá SHA, cầu dao dự phòng, chuẩn hộp cát/log xuyên suốt, ngưỡng SLO và rủi ro SPOF.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">QA / Kiểm thử viên → S01, S06, S10, S12</div><div class="lz-nsub">Chỉ đọc 4/12 mục (~5 phút, bỏ qua 64%) để chuyển thẳng các Kịch bản chất lượng đo được (QA-01..QA-04), luồng thực thi và bảng thuật ngữ chung thành kế hoạch test.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Security Reviewer / Kiểm toán bảo mật → S03, S07, S08, S11</div><div class="lz-nsub">Chỉ đọc 4/12 mục (~4 phút, bỏ qua 69%) để rà ranh giới tin cậy, cổng mở ra Internet, JWT/RBAC, hộp cát dev/test và phương án giảm thiểu rủi ro.</div></div></div>
</div>

<div class="callout danger"><p><strong>Góc kẻ xấu — hai cách tài liệu kiến trúc tệ tiếp tay cho hacker (và cách phòng thủ):</strong>
<br>1. <em>Phơi bày bí mật vận hành trong tệp arc42 công khai:</em> Rất nhiều đội vô tư dán địa chỉ IP mạng nội bộ (<code>10.42.8.19</code>), chuỗi kết nối CSDL kèm mật khẩu, số phiên bản thư viện cũ chưa vá, hoặc ghi thẳng lỗ hổng đang mở ở Mục 11 (vd: <em>"TODO: route <code>/api/admin/export</code> hiện chưa kiểm quyền"</em>) lên kho GitHub công khai hay wiki mở. Với kẻ tấn công, đó là bản đồ trinh sát miễn phí!
<br>2. <em>Điểm mù do bỏ quên Bên liên quan Bảo mật (Security Stakeholder):</em> Khi đội chỉ viết Mục 5 (code) mà bỏ qua ranh giới tin cậy ở Mục 3, tách môi trường ở Mục 7 và luật hộp cát ở Mục 8, lập trình viên rất dễ chạy script cục bộ dính khoá production — gây ra đúng sự cố như ngày <code>10/10/2026</code> của <code>cuongthai.com</code> (98 tệp rác nằm trên bucket R2 thật và hàng chục email báo cáo gửi nhầm ra ngoài).
<br><strong>Cách phòng:</strong> Luôn có dòng Security Reviewer trong Mục 1.3; dùng ký hiệu che mờ (<code>&lt;VPS_HOST&gt;</code>, <code>&lt;R2_ENDPOINT&gt;</code>) trong Mục 7; chỉ theo dõi lỗ hổng chưa vá trong trình quản lý sự cố kín chứ không ghi nguyên văn vào Mục 11; và bật <strong>Cổng kiểm rò rỉ bảo mật (Security Redaction Gate)</strong> tự động trong CI (chạy thật ở Demo 2, Demo 3 và Demo 4 dưới đây).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lệch pha giữa các góc nhìn ("Container ma" — Ghost Containers).</strong> Một bạn backend đổi Redis sang Kafka trong <code>06-runtime-view.md</code>, hoặc một script vận hành tự thêm container <code>legacy-cron-node</code> vào <code>07-deployment-view.md</code> mà quên cập nhật <code>05-building-block-view.md</code>. Sáu tháng sau, lúc hệ thống sập 2 giờ sáng, người trực nhìn thấy hai góc nhìn đá nhau và mất sạch niềm tin vào cả thư mục tài liệu. Đó chính là lý do ISO/IEC/IEEE 42010 đặt ra <strong>Quy tắc tương ứng (Correspondence Rules)</strong>: mọi container xuất hiện ở Góc nhìn Thực thi hay Triển khai BẮT BUỘC phải có mặt ở Góc nhìn Khối xây dựng — và bạn nên để CI bắt lỗi này tự động thay vì trông cậy vào trí nhớ con người.</p></div>

<h3>4. Tài liệu đủ, không thừa: tránh bẫy "tài liệu cất tủ" 200 trang — kèm bộ khung arc42 hoàn chỉnh cho LabFlow AI</h3>
<p>Hãy nghĩ về buồng lái máy bay. Phi công dựa vào một <strong>bảng kiểm trước khi cất cánh (pre-flight checklist)</strong> ép nhựa gọn gàng và bảng đồng hồ rõ ràng — họ không bao giờ giở cuốn sổ tay chế tạo 500 trang của nhà máy Boeing ra đọc trước giờ bay. Tài liệu kiến trúc tuân theo đúng quy luật đó: <strong>mỗi đoạn văn bạn viết ra đều mang theo một khoản "thuế bảo trì" suốt đời.</strong> Viết quá ít thì đồng đội lặp lại sự cố cũ hoặc phá ranh giới; viết quá nhiều ("Big Design Up Front" — thiết kế nặng từ đầu thành tệp Word 200 trang <em>"Shelfware" — tài liệu cất tủ</em>) thì tài liệu cũ mốc nhanh hơn tốc độ bất kỳ ai cập nhật nổi.</p>

<p>Các tác giả của arc42 thiết kế khung 12 mục ngay từ đầu cho triết lý <strong>tài liệu sống vừa đủ (just-enough living documentation)</strong>. Hãy giữ bốn nguyên tắc vàng sau để bộ arc42 của bạn luôn gọn, sắc và có người đọc thật:</p>
<ol>
  <li><strong>Khởi đầu bằng khung tối thiểu 6 mục (Minimal Viable arc42), rồi lớn dần theo nhu cầu:</strong> Bạn KHÔNG cần viết đủ 12 mục ngay Ngày 1. Tuần đầu tiên của dự án hay đồ án SWP391/SEP490, chỉ cần viết gọn <strong>6 mục: 1, 2, 3, 5, 7 và 9</strong> (tổng khoảng 3–5 trang súc tích). Chỉ thêm Mục 4, 6, 8, 10, 11, 12 khi nỗi đau thật sự xuất hiện (luồng bất đồng bộ phức tạp, chuẩn hộp cát, kịch bản chịu tải).</li>
  <li><strong>Bỏ qua có chủ đích — tuyệt đối không để xác ướp <code>TBD</code> / <code>TODO</code>:</strong> Nếu một công cụ nội bộ nhỏ chưa cần Góc nhìn Thực thi phức tạp, hãy ghi một dòng trung thực ở phần đầu tệp (<code>status: omitted</code> kèm lý do) thay vì để dòng <code>TODO: viết sau</code> nằm mốc suốt chín tháng.</li>
  <li><strong>Trỏ về nguồn sự thật duy nhất — không chép-dán code hay đặc tả API:</strong> Mục 3/5/6/7 trỏ hoặc nhúng sơ đồ từ Structurizr DSL / C4 (Bài 2.2); Mục 9 dẫn link sang thư mục <code>docs/adr/</code> (Bài 2.3); chi tiết từng endpoint để trong OpenAPI/Swagger và bảng CSDL để trong <code>schema.prisma</code> hoặc Flyway migration.</li>
  <li><strong>Sống ngay trong Git cạnh mã nguồn và cập nhật trong cùng Pull Request:</strong> Một PR thêm container mới, dịch vụ bên ngoài hay middleware xuyên suốt phải sửa luôn tệp arc42 tương ứng trong đúng commit đó — có CI kiểm soát.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhịp 1 · Khởi động</span><span class="lz-t">Khung tối thiểu 6 mục</span><span class="lz-d">Viết S01 (Mục tiêu/Bên liên quan), S02 (Ràng buộc), S03 (Ngữ cảnh C4 L1), S05 (Container C4 L2), S07 (Triển khai), S09 (ADR đầu tiên).</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 2 · Luồng lõi</span><span class="lz-t">Thêm Thực thi &amp; Luật chung</span><span class="lz-d">Khi xuất hiện hàng đợi bất đồng bộ, phân quyền hay hộp cát, bổ sung S04 (Chiến lược), S06 (Luồng thực thi) và S08 (Khái niệm xuyên suốt).</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 3 · Trước phát hành</span><span class="lz-t">Khoá Chất lượng &amp; Rủi ro</span><span class="lz-d">Trước khi lên production hoặc bảo vệ đồ án, chốt S10 (Kịch bản chất lượng đo được) và S11 (Sổ rủi ro &amp; nợ kỹ thuật).</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 4 · Tiến hoá</span><span class="lz-t">Thuật ngữ &amp; Cổng CI</span><span class="lz-d">Giữ S12 (Bảng thuật ngữ) khớp với ngôn ngữ nghiệp vụ và chạy cổng kiểm tương ứng, chống phình, chống lộ bí mật trên mọi PR.</span></div>
</div>

<p>Dưới đây là <strong>bộ khung khởi đầu arc42 hoàn chỉnh cho LabFlow AI</strong> (khớp nguyên vẹn với các tệp thật trong <code>chay/swarch-2-4-arc42-42010/labflow-arc42/</code>) cho thấy cách gắn phần đầu YAML (frontmatter) gọn gàng để CI tự kiểm tra quy tắc tương ứng ISO 42010 mà mỗi tệp Markdown vẫn đọc gọn trong một màn hình:</p>

<pre><code class="language-text"><span class="tok-comment"># Bố cục thư mục trong kho LabFlow AI (arc42 + C4 + MADR sống cùng Git)</span>
docs/
  arc42/
    meta/stakeholder-viewpoints.json   <span class="tok-comment"># Bản đồ ISO 42010: Bên liên quan -&gt; Mối quan tâm -&gt; Điểm nhìn</span>
    01-introduction-and-goals.md       <span class="tok-comment"># Tính năng lõi, 4 Mục tiêu chất lượng, 5 Bên liên quan</span>
    02-architecture-constraints.md     <span class="tok-comment"># Node 22+, VPS 6 GB, Cloudflare 524, đội 4 sinh viên</span>
    03-context-and-scope.md            <span class="tok-comment"># Ngữ cảnh nghiệp vụ + kỹ thuật (gắn C4 Mức 1)</span>
    04-solution-strategy.md            <span class="tok-comment"># Tóm tắt 1 trang 4 quyết định chiến lược cốt lõi</span>
    05-building-block-view.md          <span class="tok-comment"># Nguồn sự thật về container &amp; module (C4 Mức 2/3)</span>
    06-runtime-view.md                 <span class="tok-comment"># Luồng đặt phòng AI bất đồng bộ + cầu dao cổng LLM</span>
    07-deployment-view.md              <span class="tok-comment"># Cloudflare -&gt; VPS &lt;- Máy build nhà + Hộp cát cục bộ</span>
    08-cross-cutting-concepts.md       <span class="tok-comment"># JWT/RBAC, RFC 9457, chọn model LLM/trần tiền, Hộp cát</span>
    09-architecture-decisions.md       <span class="tok-comment"># Bảng mục lục trỏ tới docs/adr/ (ADR-0005..0016)</span>
    10-quality-requirements.md         <span class="tok-comment"># Cây chất lượng + kịch bản đo được QA-01..QA-04</span>
    11-risks-and-technical-debt.md     <span class="tok-comment"># RISK-01..03 + DEBT-01 kèm ngưỡng xem xét lại</span>
    12-glossary.md                     <span class="tok-comment"># Bộ thuật ngữ miền nghiệp vụ &amp; ISO 42010 rõ nghĩa</span>
  adr/                                 <span class="tok-comment"># Sổ MADR 4.0 chỉ thêm bất biến (Bài 2.3)</span>
  workspace.dsl                        <span class="tok-comment"># Một mô hình nguồn Structurizr DSL đặt ở gốc docs/ để !docs arc42 &amp; !adrs adr madr hợp lệ không dùng ../ (Bài 2.2–2.3)</span>

<span class="tok-comment">--- Trích đoạn 05-building-block-view.md (YAML frontmatter cho phép CI kiểm tương ứng chéo) ---</span>
---
section: 5
title: Building Block View
status: active
owner: backend-lead
containers:
  - web-app
  - labflow-api
  - ai-safety-worker
  - postgres-db
  - redis-queue
  - r2-storage
---
# 5. Building Block View
## 5.1 Level 1 — Whitebox LabFlow AI (Maps to C4 Level 2 Containers; Section 3 holds C4 Level 1 Blackbox)
| Container ID | Technology | Responsibility |
|---|---|---|
| &#96;web-app&#96; | Next.js (TypeScript) | Renders booking UI, equipment catalog, and live safety-review status. |
| &#96;labflow-api&#96; | Express + TypeScript | Enforces booking invariants, auth, telemetry ingestion, and enqueues AI jobs. |
| &#96;ai-safety-worker&#96; | Node.js Worker | Consumes jobs from &#96;redis-queue&#96;, calls LLM Gateway, updates &#96;postgres-db&#96;. |
...</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chép-dán toàn bộ endpoint REST và câu lệnh SQL tạo bảng vào arc42 ("Mục tài liệu vì chép-dán").</strong> Sinh viên làm báo cáo FPTU rất hay dán 40 mẫu JSON request/response và toàn bộ lệnh <code>CREATE TABLE</code> vào Mục 5 và Mục 8 cho "dày báo cáo". Chỉ sau hai sprint, tên cột trong Prisma/TypeScript thay đổi trong khi tệp arc42 nằm im — biến tài liệu kiến trúc thành cái bẫy gây lỗi. Hãy để hợp đồng API ở OpenAPI/Swagger, cấu trúc bảng ở <code>schema.prisma</code> hoặc Flyway migration, còn arc42 chỉ giữ đúng tầm <strong>container, ranh giới module, quy tắc xuyên suốt, mục tiêu chất lượng, quyết định và rủi ro</strong>.</p></div>

<h3>5. Tự tay chạy thật: 4 demo kiểm toán ISO 42010 &amp; arc42 (TypeScript/Node.js &amp; Java 21 / Spring Boot)</h3>
<p>Đọc về ISO 42010 và arc42 mới chỉ là một nửa — kiến thức chỉ thực sự đọng lại khi bạn tự chạy chương trình định tuyến người đọc, bắt tận tay container "ma", chặn rò rỉ mật khẩu và dựng cổng kiểm CI xanh rờn. Cả bốn demo dưới đây nằm sẵn trong <code>chay/swarch-2-4-arc42-42010/</code> kèm hai thư mục arc42 thật: <code>labflow-arc42/</code> (bộ tài liệu 12 mục sạch chuẩn production) và <code>bad-arc42/</code> (bản nháp cố tình gài đủ loại lỗi kinh điển).</p>

<p><em>Lưu ý môi trường chạy:</em> Toàn bộ output bên dưới được đo thật trên máy soạn (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong> — thời gian chạy trên máy bạn sẽ chênh nhẹ). Trên máy Mac/Windows/Linux cài <strong>Node 22 LTS</strong>, chạy thẳng tệp <code>.ts</code> bằng <code>node file.ts</code> hoạt động mặc định từ Node 22.18+ và 23.6+; nếu bạn dùng bản Node 22 cũ hơn, chỉ cần thêm cờ <code>--experimental-strip-types</code>.</p>

<h4>Demo 1 — Bộ định tuyến Điểm nhìn ISO/IEC/IEEE 42010: chứng minh không ai phải đọc cả 12 mục</h4>
<p><code>01-iso42010-viewpoint-router.ts</code> nạp <code>labflow-arc42/meta/stakeholder-viewpoints.json</code> cùng đủ 12 tệp Markdown thật qua bộ phân tích dùng chung <code>lib/arc42-engine.ts</code>, kiểm tra độ phủ mối quan tâm 100% và tính chính xác gói đọc riêng cho từng bên liên quan:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-2-4-arc42-42010/01-iso42010-viewpoint-router.ts</span>
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadArc42Workspace, type Viewpoint } from './lib/arc42-engine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, 'labflow-arc42');
const { meta, sections } = loadArc42Workspace(workspaceDir);

const WORDS_PER_MIN = 180;
const totalWords = [...sections.values()].reduce((sum, s) =&gt; sum + s.wordCount, 0);
const fullReadMin = Math.ceil(totalWords / WORDS_PER_MIN);

console.log(&#96;=== ISO/IEC/IEEE 42010 Viewpoint Router — &#36;{meta.system} ===&#96;);
console.log(&#96;Standard: &#36;{meta.standard}&#96;);
console.log(&#96;Full arc42 corpus: &#36;{sections.size}/12 sections | &#36;{totalWords} words (~&#36;{fullReadMin} min full read)&#92;n&#96;);

console.log('--- Viewpoints (Reusable Lenses) -&gt; Concrete Views (arc42 Sections) ---');
for (const vp of meta.viewpoints) {
  const secList = vp.arc42Sections.map((n) =&gt; &#96;S&#36;{String(n).padStart(2, '0')}&#96;).join(', ');
  console.log(&#96;- [&#36;{vp.id}] &#36;{vp.name}&#96;);
  console.log(&#96;    Notation: &#36;{vp.notation}&#96;);
  console.log(&#96;    Maps to:  &#36;{secList} | Frames concerns: &#36;{vp.framedConcerns.join(', ')}&#96;);
}

console.log('&#92;n--- Just-Enough Reading Packets by Stakeholder ---');
const concernToVp = new Map&lt;string, Viewpoint&gt;();
for (const vp of meta.viewpoints) {
  for (const c of vp.framedConcerns) concernToVp.set(c, vp);
}

for (const sh of meta.stakeholders) {
  const recSections = Array.isArray(sh.recommendedSections) ? sh.recommendedSections : [];
  const recSet = new Set(recSections);
  let packetWords = 0;
  const secLabels: string[] = [];
  for (const num of recSections) {
    const doc = sections.get(num);
    if (doc &amp;&amp; doc.status === 'active') {
      packetWords += doc.wordCount;
      secLabels.push(&#96;S&#36;{String(num).padStart(2, '0')}&#96;);
    }
  }
  const readMin = Math.max(1, Math.ceil(packetWords / WORDS_PER_MIN));
  const savedPct = Math.round(((totalWords - packetWords) / totalWords) * 100);
  const coveredConcerns = sh.concerns.filter((c) =&gt; {
    const vp = concernToVp.get(c);
    return vp !== undefined &amp;&amp; vp.arc42Sections.some((s) =&gt; recSet.has(s) &amp;&amp; sections.get(s)?.status === 'active');
  }).length;

  console.log(&#96;* &#36;{sh.name} (&#36;{sh.id})&#96;);
  console.log(&#96;    Concerns covered: &#36;{coveredConcerns}/&#36;{sh.concerns.length} (&#36;{sh.concerns.join(', ')})&#96;);
  console.log(&#96;    Read ONLY:        &#36;{secLabels.join(', ')} (&#36;{secLabels.length}/12 sections)&#96;);
  console.log(&#96;    Volume:           &#36;{packetWords}/&#36;{totalWords} words (~&#36;{readMin} min | skips &#36;{savedPct}% irrelevant prose)&#96;);
}</code></pre>

<pre><code class="language-bash">node chay/swarch-2-4-arc42-42010/01-iso42010-viewpoint-router.ts</code></pre>

<div class="out">=== ISO/IEC/IEEE 42010 Viewpoint Router — LabFlow AI ===
Standard: ISO/IEC/IEEE 42010:2022 + arc42
Full arc42 corpus: 12/12 sections | 2226 words (~13 min full read)

--- Viewpoints (Reusable Lenses) -&gt; Concrete Views (arc42 Sections) ---
- [vp-context] Context &amp; Scope Viewpoint
    Notation: C4 Level 1 (Structurizr DSL) + External Interface Table
    Maps to:  S01, S03 | Frames concerns: business-value, external-boundaries, trust-boundaries
- [vp-building-block] Building Block &amp; Cross-cutting Viewpoint
    Notation: C4 Level 2 Containers &amp; Level 3 Components (Structurizr DSL) + Cross-cutting Standards
    Maps to:  S05, S08 | Frames concerns: module-boundaries, tech-stack, cross-cutting-rules
- [vp-runtime] Runtime Scenario Viewpoint
    Notation: C4 Dynamic Diagram + UML Sequence
    Maps to:  S06 | Frames concerns: booking-consistency, async-ai-timeout, failure-recovery
- [vp-deployment] Deployment &amp; Operations Viewpoint
    Notation: C4 Deployment Diagram + Resource Budget
    Maps to:  S02, S07 | Frames concerns: vps-ram-disk-budget, safe-release-pipeline, sandbox-isolation
- [vp-rationale-risk] Rationale, Quality &amp; Risk Viewpoint
    Notation: MADR Index + Quality Attribute Scenarios + Risk Register
    Maps to:  S04, S09, S10, S11, S12 | Frames concerns: tradeoff-rationale, measurable-slos, operational-risks, shared-vocabulary

--- Just-Enough Reading Packets by Stakeholder ---
* Thesis Committee / Client PO (thesis-committee)
    Concerns covered: 5/5 (business-value, external-boundaries, vps-ram-disk-budget, tradeoff-rationale, operational-risks)
    Read ONLY:        S01, S02, S03, S04, S11 (5/12 sections)
    Volume:           927/2226 words (~6 min | skips 58% irrelevant prose)
* Backend &amp; Frontend Developers (backend-dev)
    Concerns covered: 8/8 (external-boundaries, module-boundaries, tech-stack, booking-consistency, async-ai-timeout, cross-cutting-rules, tradeoff-rationale, shared-vocabulary)
    Read ONLY:        S03, S05, S06, S08, S09, S12 (6/12 sections)
    Volume:           1037/2226 words (~6 min | skips 53% irrelevant prose)
* DevOps / VPS Operator (devops-sre)
    Concerns covered: 6/6 (vps-ram-disk-budget, safe-release-pipeline, failure-recovery, cross-cutting-rules, measurable-slos, operational-risks)
    Read ONLY:        S02, S06, S07, S08, S10, S11 (6/12 sections)
    Volume:           1128/2226 words (~7 min | skips 49% irrelevant prose)
* QA / Tester (qa-engineer)
    Concerns covered: 5/5 (business-value, booking-consistency, async-ai-timeout, measurable-slos, shared-vocabulary)
    Read ONLY:        S01, S06, S10, S12 (4/12 sections)
    Volume:           807/2226 words (~5 min | skips 64% irrelevant prose)
* Security Reviewer / Auditor (security-auditor)
    Concerns covered: 4/4 (trust-boundaries, sandbox-isolation, cross-cutting-rules, operational-risks)
    Read ONLY:        S03, S07, S08, S11 (4/12 sections)
    Volume:           693/2226 words (~4 min | skips 69% irrelevant prose)</div>

<p>Nhìn con số đo thật đó: ngay cả khi đã viết đủ trọn vẹn 12 mục sạch đẹp, cả bộ arc42 của LabFlow AI chỉ dài <strong>2.226 từ</strong> (~13 phút đọc trọn bộ) — và mỗi bên liên quan chỉ cần đọc đúng <strong>4 tới 6 mục đang hoạt động (~4–7 phút)</strong>, bỏ qua 49% tới 69% chữ của vai khác mà vẫn phủ 100% mối quan tâm của chính mình thông qua các góc nhìn nằm trong <code>recommendedSections</code>.</p>

<h4>Demo 2 — Bộ kiểm toán 8 luật: Tương ứng ISO 42010, Chống phình và Chặn rò rỉ bảo mật</h4>
<p><code>02-arc42-correspondence-and-bloat-auditor.ts</code> chạy trọn 8 luật kiểm toán trong <code>lib/arc42-engine.ts</code> trên cả <code>bad-arc42/</code> và <code>labflow-arc42/</code>: đủ bộ khung 12 mục mà mỗi mục phải là <code>status: active</code> có nội dung thật hoặc <code>status: omitted</code> kèm lý do tường minh (<code>R1</code>), cấm chữ giữ chỗ <code>TBD</code>/<code>TODO</code> (<code>R2</code>), trần độ dài Mục 4 ≤ 450 từ (<code>R3</code>), truy vết chặt Bên liên quan → Mối quan tâm → Điểm nhìn → mục đang hoạt động trong <code>recommendedSections</code> không để mục <code>omitted</code> hay mục mồ côi (<code>R4</code>), Quy tắc tương ứng chặn container "ma" giữa các Mục 5/6/7 đang hoạt động (<code>R5</code>), kiểm mã ADR ở Mục 9 khớp sổ đăng ký (<code>R6</code>), bắt buộc ngưỡng số đo được ở Mục 10 (<code>R7</code>), và Cổng che mờ bảo mật chặn mọi dải IP nội bộ RFC 1918 (gồm cả dải Docker <code>172.16.0.0/12</code>), chuỗi CSDL và token bí mật (<code>R8</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Lõi kiểm Quy tắc tương ứng liên góc nhìn + Cổng bảo mật trong lib/arc42-engine.ts</span>
const sec5 = sections.get(5);
const declaredContainers = new Set(sec5?.containers ?? []);
for (const targetSecNum of [6, 7]) {
  const doc = sections.get(targetSecNum);
  if (!doc || doc.status !== 'active') continue;
  for (const ref of doc.referencedContainers) {
    if (!declaredContainers.has(ref)) {
      issues.push({
        rule: 'R5-CORRESPONDENCE-GHOST-CONTAINER',
        file: doc.filename,
        detail: &#96;Ghost container "&#36;{ref}" referenced in Section &#36;{targetSecNum} is NOT declared in Section 5 Building Block View.&#96;,
      });
    }
  }
}

const secretPatterns = [
  {
    label: 'private IPv4 address',
    re: /&#92;b(?:10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|172&#92;.(?:1[6-9]|2&#92;d|3[01])&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/,
  },
  { label: 'database credential URI', re: /postgres(?:ql)?:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/i },
  { label: 'API secret token', re: /&#92;b(?:sk-[A-Za-z0-9]{12,}|ghp_[A-Za-z0-9]{12,})&#92;b/ },
];</code></pre>

<pre><code class="language-bash">node chay/swarch-2-4-arc42-42010/02-arc42-correspondence-and-bloat-auditor.ts</code></pre>

<div class="out">=== Auditing: Flawed Draft (Anti-Patterns) (bad-arc42) ===
Sections present: 7/12 | Words: 125 | Digest: sha256=0c4e811552e8
Result: FAIL (19 issues found)
   1. [R1-COMPLETE-SKELETON] 02-*.md: Missing arc42 Section 2 (Architecture Constraints). Either document it or add an explicit status: omitted note.
   2. [R1-COMPLETE-SKELETON] 03-*.md: Missing arc42 Section 3 (Context and Scope). Either document it or add an explicit status: omitted note.
   3. [R1-COMPLETE-SKELETON] 08-*.md: Missing arc42 Section 8 (Cross-cutting Concepts). Either document it or add an explicit status: omitted note.
   4. [R1-COMPLETE-SKELETON] 11-*.md: Missing arc42 Section 11 (Risks and Technical Debt). Either document it or add an explicit status: omitted note.
   5. [R1-COMPLETE-SKELETON] 12-*.md: Missing arc42 Section 12 (Glossary). Either document it or add an explicit status: omitted note.
   6. [R2-NO-PLACEHOLDER] 01-introduction-and-goals.md: Contains unfinished placeholder "TBD". Finish the point or omit the section explicitly.
   7. [R2-NO-PLACEHOLDER] 04-solution-strategy.md: Contains unfinished placeholder "TODO". Finish the point or omit the section explicitly.
   8. [R4-ISO42010-CONCERN-TRACE] meta/stakeholder-viewpoints.json: Stakeholder "backend-dev" concern "unmapped-cost-concern" is not framed by any Viewpoint.
   9. [R4-ISO42010-ORPHAN-SECTION] meta/stakeholder-viewpoints.json: Stakeholder "backend-dev" recommends Section 7, which does not belong to any Viewpoint framing their concerns.
  10. [R4-ISO42010-VIEW-PRESENT] meta/stakeholder-viewpoints.json: Stakeholder "security-auditor" recommends missing arc42 Section 3.
  11. [R4-ISO42010-VIEW-PRESENT] meta/stakeholder-viewpoints.json: Stakeholder "security-auditor" recommends missing arc42 Section 8.
  12. [R4-ISO42010-CONCERN-TRACE] meta/stakeholder-viewpoints.json: Stakeholder "security-auditor" concern "trust-boundaries" is not framed by any Viewpoint.
  13. [R5-CORRESPONDENCE-GHOST-CONTAINER] 06-runtime-view.md: Ghost container "kafka-broker" referenced in Section 6 is NOT declared in Section 5 Building Block View.
  14. [R5-CORRESPONDENCE-GHOST-CONTAINER] 07-deployment-view.md: Ghost container "legacy-cron-node" referenced in Section 7 is NOT declared in Section 5 Building Block View.
  15. [R6-ADR-INTEGRITY] 09-architecture-decisions.md: Referenced "ADR-0099" in Section 9 does not exist in registeredAdrs ledger.
  16. [R7-MEASURABLE-QUALITY] 10-quality-requirements.md: Quality scenario QA-01 lacks a measurable numeric threshold (avoid vague words like "fast" or "scalable").
  17. [R7-MEASURABLE-QUALITY] 10-quality-requirements.md: Quality scenario QA-02 lacks a measurable numeric threshold (avoid vague words like "fast" or "scalable").
  18. [R8-SECURITY-REDACTION] 07-deployment-view.md: Sensitive operational data detected (private IPv4 address). Redact with placeholders before committing.
  19. [R8-SECURITY-REDACTION] 07-deployment-view.md: Sensitive operational data detected (database credential URI). Redact with placeholders before committing.

=== Auditing: LabFlow AI Production arc42 (labflow-arc42) ===
Sections present: 12/12 | Words: 2226 | Digest: sha256=2763be498c50
Result: PASS (0 issues found) — ISO 42010 correspondence, stakeholder coverage &amp; security clean.</div>

<h4>Demo 3 — Biến kỷ luật tài liệu thành Fitness Function trong CI bằng <code>node:test</code></h4>
<p>Checklist giấy luôn bị bỏ quên sát hạn nộp bài; test tự động trong CI thì không. <code>03-arc42-ci-fitness-gate.test.ts</code> biến các phép kiểm ISO 42010 và arc42 thành một <strong>fitness function (hàm kiểm thể trạng kiến trúc</strong> — xem sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>) gồm 5 cổng chạy trong khoảng 104 ms bằng <code>node:test</code> có sẵn của Node, không cần cài thêm bất kỳ gói nào:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích đoạn từ chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditArc42Workspace, computeWorkspaceDigest, loadArc42Workspace } from './lib/arc42-engine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const goodDir = process.env.ARC42_WORKSPACE_DIR
  ? path.resolve(process.env.ARC42_WORKSPACE_DIR)
  : path.join(__dirname, 'labflow-arc42');
const badDir = path.join(__dirname, 'bad-arc42');

test('Gate 1: ISO 42010 cross-view correspondence holds across Sections 5, 6, and 7', () =&gt; {
  const { sections } = loadArc42Workspace(goodDir);
  const declared = new Set(sections.get(5)?.containers ?? []);
  assert.equal(declared.size, 6, 'Section 5 must declare all 6 LabFlow containers');
  for (const secNum of [6, 7]) {
    for (const c of sections.get(secNum)?.referencedContainers ?? []) {
      assert.ok(declared.has(c), &#96;Ghost container "&#36;{c}" in Section &#36;{secNum} missing from Section 5&#96;);
    }
  }
});

test('Gate 4: Production LabFlow arc42 passes all 8 audit rules while bad-arc42 is blocked', () =&gt; {
  assert.equal(auditArc42Workspace(goodDir).length, 0);
  const badIssues = auditArc42Workspace(badDir);
  const rulesTriggered = new Set(badIssues.map((i) =&gt; i.rule));
  assert.ok(rulesTriggered.has('R5-CORRESPONDENCE-GHOST-CONTAINER'));
  assert.ok(rulesTriggered.has('R8-SECURITY-REDACTION'));
  assert.ok(rulesTriggered.has('R7-MEASURABLE-QUALITY'));
});</code></pre>

<pre><code class="language-bash">node --test chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts</code></pre>

<div class="out">✔ Gate 1: ISO 42010 cross-view correspondence holds across Sections 5, 6, and 7 (2.236666ms)
✔ Gate 2: 100% of Stakeholder concerns trace to an ISO 42010 Viewpoint and active recommended arc42 section (1.399166ms)
✔ Gate 3: Section 9 Architecture Decisions links only valid registered ADRs including ADR-0016 (1.313ms)
✔ Gate 4: Production LabFlow arc42 passes all 8 audit rules while bad-arc42 is blocked (3.155833ms)
✔ Gate 5: Deterministic SHA-256 manifest locks committed 12-section arc42 bundle (1.301833ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 104.03225</div>

<h4>Demo 4 — Bộ kiểm tương ứng bằng Java 21 thuần &amp; Bên Spring Boot</h4>
<p>Khi đi OJT hoặc vào đội doanh nghiệp dùng Java 21 + Spring Boot, đúng các cổng kiểm tương ứng ISO 42010 và rà rò rỉ bảo mật ấy (gồm cả dải IP nội bộ RFC 1918 có Docker <code>172.16.0.0/12</code>, chuỗi kết nối CSDL và token API <code>sk-</code>/<code>ghp_</code>) chạy không cần thư viện ngoài trên JDK 21 bằng <code>record</code>, <code>java.nio.file.Files</code> và <code>MessageDigest</code>. Dưới đây là chương trình Java 21 tệp đơn chạy thật trên cùng hai thư mục <code>bad-arc42/</code> và <code>labflow-arc42/</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// Trích đoạn từ chay/swarch-2-4-arc42-42010/04-JavaArc42CorrespondenceChecker.java</span>
public record AuditReport(
    String workspace, int sectionCount, int declaredContainers,
    List&lt;String&gt; violations, String sha256Prefix
) {}

public static AuditReport auditWorkspace(Path dir) throws Exception {
    List&lt;Path&gt; mdFiles;
    try (var stream = Files.list(dir)) {
        mdFiles = stream
            .filter(p -&gt; p.getFileName().toString().matches("^&#92;&#92;d{2}-.*&#92;&#92;.md$"))
            .sorted().toList();
    }
    List&lt;String&gt; violations = new ArrayList&lt;&gt;();
    if (mdFiles.size() &lt; 12) {
        violations.add("R1-SKELETON: Found only " + mdFiles.size() + "/12 arc42 section files.");
    }
    Set&lt;String&gt; declared = extractYamlList(dir.resolve("05-building-block-view.md"), "containers");
    Set&lt;String&gt; runtimeRefs = extractYamlList(dir.resolve("06-runtime-view.md"), "referenced_containers");
    Set&lt;String&gt; deployRefs = extractYamlList(dir.resolve("07-deployment-view.md"), "referenced_containers");

    for (String c : runtimeRefs) {
        if (!declared.contains(c))
            violations.add("R5-CORRESPONDENCE: Runtime View (S06) references ghost container '" + c + "'");
    }
    for (String c : deployRefs) {
        if (!declared.contains(c))
            violations.add("R5-CORRESPONDENCE: Deployment View (S07) references ghost container '" + c + "'");
    }
    // ... kiểm thêm TBD/TODO &amp; IP nội bộ RFC 1918 (10.x, 172.16-31.x, 192.168.x), chuỗi DB, token sk-/ghp_ + băm SHA-256
    return new AuditReport(dir.getFileName().toString(), mdFiles.size(), declared.size(), violations, sha);
}</code></pre>

<pre><code class="language-bash">java chay/swarch-2-4-arc42-42010/04-JavaArc42CorrespondenceChecker.java</code></pre>

<div class="out">=== Java 21 arc42 Auditor: bad-arc42 ===
Sections: 7/12 | Declared S05 containers: 3 | SHA-256: f3bd24ae2619
Status: FAIL (6 violations)
  1. R1-SKELETON: Found only 7/12 arc42 section files.
  2. R5-CORRESPONDENCE: Runtime View (S06) references ghost container 'kafka-broker'
  3. R5-CORRESPONDENCE: Deployment View (S07) references ghost container 'legacy-cron-node'
  4. R2-NO-PLACEHOLDER: 01-introduction-and-goals.md contains TBD/TODO text.
  5. R2-NO-PLACEHOLDER: 04-solution-strategy.md contains TBD/TODO text.
  6. R8-SECURITY: 07-deployment-view.md leaks private IP, DB credentials, or API token.

=== Java 21 arc42 Auditor: labflow-arc42 ===
Sections: 12/12 | Declared S05 containers: 6 | SHA-256: 4d4aaa2f6993
Status: PASS (0 violations)</div>

<p><strong>Bên Spring Boot:</strong> Ở một dự án Spring Boot 3 / Java 21 theo phong cách modular monolith (sẽ học sâu ở Chương 3), các đội thường ghép JUnit 5 gọi thẳng <code>JavaArc42CorrespondenceChecker.auditWorkspace(...)</code> cùng với <strong><code>Documenter</code> của Spring Modulith</strong> (<a href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">spring.io/projects/spring-modulith</a>) để tự xuất sơ đồ C4 PlantUML mới tinh từ chính các module Spring vừa biên dịch, giữ Mục 5 của arc42 không bao giờ lạc hậu. <em>Lưu ý tên tệp Java:</em> chạy trực tiếp tệp đơn (<code>java 04-JavaArc42CorrespondenceChecker.java</code>) hoạt động được trên JDK 21, nhưng khi chép tệp đó vào dự án Maven/Gradle (<code>src/test/java/...</code>), bạn <strong>bắt buộc phải đổi tên tệp thành <code>JavaArc42CorrespondenceChecker.java</code></strong> (khớp tên <code>public class</code> kèm khai báo <code>package</code>), nếu không <code>javac</code> sẽ báo lỗi biên dịch. <em>(Đoạn dưới không chạy trong bài — cần dự án Maven/Gradle có Spring Boot + JUnit 5 + <code>spring-modulith-docs</code>; hành vi kiểm tương ứng và quét bảo mật tương đương đã chạy thật ở Demo 3 và Demo 4 phía trên.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ test JUnit 5 + Spring Modulith bên Spring Boot (không chạy trong sandbox)</span>
<span class="tok-comment">// Lưu ý: đổi tên 04-JavaArc42CorrespondenceChecker.java -&gt; JavaArc42CorrespondenceChecker.java khi chép vào Maven/Gradle</span>
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;
import java.nio.file.Path;
import static org.assertj.core.api.Assertions.assertThat;

class Arc42DocumentationFitnessTest {

    @Test
    void arc42MeetsIso42010CorrespondenceAndGeneratesFreshModuleViews() throws Exception {
        // 1. Gọi lại đúng bộ kiểm Java 21 của Demo 4 ngay trong CI
        var report = JavaArc42CorrespondenceChecker.auditWorkspace(Path.of("docs/arc42"));
        assertThat(report.violations()).isEmpty();

        // 2. Tự sinh sơ đồ C4 PlantUML từ mã nguồn Spring Boot cho Mục 5 của arc42
        ApplicationModules modules = ApplicationModules.of(LabFlowApplication.class);
        modules.verify();
        new Documenter(modules)
            .writeModulesAsPlantUml()
            .writeIndividualModulesAsPlantUml();
    }
}</code></pre>

<h3>6. Đánh đổi của arc42 + ISO/IEC/IEEE 42010 và ADR-0016 cho LabFlow AI</h3>
<p>Mọi chuẩn kiến trúc đều có cái giá của nó. Ép khung arc42 12 mục lên một script hackathon cuối tuần cũng lãng phí y như xây hệ thống doanh nghiệp mà chẳng có lấy một dòng tài liệu. Hãy nhìn thẳng vào bảng đánh đổi:</p>

<table>
<thead>
  <tr>
    <th>Khía cạnh</th>
    <th>Được gì</th>
    <th>Mất gì / Trả giá gì</th>
    <th>Khi nào KHÔNG nên dùng đủ 12 mục arc42</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Tìm kiếm &amp; Nhập cuộc (Onboarding)</strong></td>
    <td>Bản đồ 12 ngăn quen thuộc xuyên dự án; dev Node.js hay Spring Boot mới tự tìm câu trả lời trong 5 phút thay vì phải hỏi liên tục.</td>
    <td>Tốn 2–4 giờ ban đầu dựng khung 6 mục tối thiểu và lập bảng bên liên quan.</td>
    <td>Bản mẫu hackathon 48 giờ hoặc PoC dùng xong xoá tuần sau (chỉ cần 1 tệp <code>README.md</code> gọn).</td>
  </tr>
  <tr>
    <td><strong>Nhất quán liên góc nhìn (ISO 42010)</strong></td>
    <td>Loại bỏ slide đá nhau và container "ma" nhờ test tương ứng tự động trong CI.</td>
    <td>Kỷ luật nhỏ: mọi PR thêm container hay đổi hạ tầng phải cập nhật tệp arc42 trong cùng commit.</td>
    <td>Script cron đơn lẻ 1 tệp không tích hợp ngoài (1 hộp C4 + README là dư đủ).</td>
  </tr>
  <tr>
    <td><strong>Tương thích doanh nghiệp &amp; Đồ án</strong></td>
    <td>Ánh xạ mượt vào Report 4 (SDS) của FPTU SEP490, dự án khách hàng châu Âu / DACH (Đức, Áo, Thuỵ Sĩ) và chứng chỉ iSAQB CPSA-F.</td>
    <td>Nếu khách hàng outsourcing ép nộp bảng Excel BD/DD kiểu Nhật, đội phải ánh xạ giữa hai định dạng chứ không thể bỏ mẫu của khách.</td>
    <td>Hợp đồng khách hàng bắt buộc dùng mẫu riêng cố định — chỉ giữ thêm bản arc42 nội bộ 3 mục nếu thực sự giúp đội code nhanh hơn.</td>
  </tr>
</tbody>
</table>

<p>Giữ đúng kỷ luật MADR 4.0 của <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>, ta chốt quyết định này cho LabFlow AI bằng bản <strong><code>ADR-0016</code></strong> (nguyên văn tệp Markdown MADR 4.0 trong Git, kèm bản dịch tóm tắt tiếng Việt ngay bên dưới):</p>

<pre><code class="language-text"><span class="tok-comment"># docs/adr/20261202-adopt-arc42-as-single-architecture-skeleton.md (ADR-0016 — bản gốc MADR 4.0 trong Git)</span>
---
id: ADR-0016
status: accepted
date: 2026-12-02
decision-makers: [labflow-squad]
---
# Adopt arc42 12-Section Skeleton Aligned to ISO/IEC/IEEE 42010 in Git

## Context and Problem Statement
LabFlow AI already has C4 diagrams in Structurizr DSL (ADR-0013, ADR-0014) and append-only MADR 4.0 records (ADR-0015), but stakeholders (committee, devs, VPS operator, QA, security) lack a single entry point explaining goals, constraints, cross-cutting sandbox rules, measurable quality scenarios, and risks.

## Decision Drivers
* Onboarding a new student/developer must take under 15 minutes without reading irrelevant sections.
* Cross-view consistency (Building Block vs. Runtime vs. Deployment) and stakeholder concern coverage must be checkable in CI.
* Documentation must stay lean (under ~2,500 words) and avoid sensitive operational leaks.

## Considered Options
* Option 1: Git-native arc42 (12 Markdown files + YAML frontmatter + CI correspondence gate)
* Option 2: Ad-hoc Confluence / Notion wiki pages created per feature
* Option 3: Monolithic 80-page Microsoft Word / Excel SAD document in Google Drive

## Decision Outcome
Chosen option: **Option 1: Git-native arc42**, starting with the 6-section minimal skeleton and growing iteratively, because it unifies C4 (Sections 3, 5, 6, 7), MADR (Section 9), and Quality Scenarios (Section 10) right next to code.

### Consequences
* Good, because every stakeholder has a curated 4-6 section reading path and CI blocks ghost containers, unframed concerns, and leaked secrets automatically.
* Bad, because every developer must learn the 12-section map and update matching Markdown files inside infrastructure/container PRs.
* Neutral, because formal capstone exports (FPTU Report 4 SDS) are compiled from arc42 Markdown rather than authored directly in Word.

### Confirmation
Verified on every Pull Request by &#96;node --test chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts&#96; (5/5 gates green).

## Pros and Cons of the Options

### Option 1: Git-native arc42 (12 Markdown files + YAML frontmatter + CI gate)
* Good, because C4 views, MADR index, quality scenarios, and risks live in Git beside code and pass automated CI correspondence checks.
* Good, because each stakeholder reads only 4-6 active sections (~4-7 minutes) while achieving 100% concern coverage.
* Bad, because contributors pay a small PR discipline tax to keep frontmatter and Markdown synced when containers or deployments change.

### Option 2: Ad-hoc Confluence / Notion wiki pages created per feature
* Good, because non-technical stakeholders can edit pages in a browser without Git knowledge.
* Bad, because wiki pages drift away from Git commits and cannot run automated correspondence or secret-redaction checks in CI.

### Option 3: Monolithic 80-page Microsoft Word / Excel SAD document in Google Drive
* Good, because it matches traditional single-file academic hand-in habits.
* Bad, because binary diffs block Pull Request review and large Word files routinely turn into outdated shelfware.</code></pre>

<div class="callout ok">
<p><strong>Bản dịch / Tóm tắt tiếng Việt của <code>ADR-0016</code> (Áp dụng bộ khung 12 mục arc42 theo chuẩn ISO/IEC/IEEE 42010 trong Git):</strong></p>
<ul>
  <li><strong>Bối cảnh &amp; Vấn đề:</strong> LabFlow AI đã có sơ đồ C4 bằng Structurizr DSL (<code>ADR-0013</code>, <code>ADR-0014</code>) và sổ MADR 4.0 bất biến (<code>ADR-0015</code>), nhưng các bên liên quan (hội đồng, dev, vận hành VPS, QA, bảo mật) vẫn thiếu một cửa vào thống nhất ghi mục tiêu, ràng buộc, luật hộp cát xuyên suốt, kịch bản chất lượng đo được và rủi ro.</li>
  <li><strong>Động lực quyết định:</strong> Người mới nhập cuộc dưới 15 phút mà không phải đọc phần thừa; nhất quán liên góc nhìn và độ phủ mối quan tâm phải kiểm tự động được trong CI; tài liệu gọn dưới ~2.500 từ và không lộ bí mật vận hành.</li>
  <li><strong>Quyết định &amp; Hệ quả:</strong> Chọn <strong>Phương án 1 — arc42 sống trong Git</strong> (khởi đầu bằng khung tối thiểu 6 mục rồi mở rộng dần). <em>Tốt vì</em> mỗi vai trò chỉ đọc 4–6 mục và CI tự chặn container ma, mối quan tâm bỏ ngỏ, rò rỉ bí mật. <em>Tốn kém vì</em> mọi lập trình viên phải nắm bản đồ 12 mục và cập nhật Markdown trong cùng PR khi sửa hạ tầng/container. <em>Trung tính vì</em> báo cáo nộp trường (FPTU Report 4 SDS) được tổng hợp từ nguồn Markdown arc42 thay vì soạn trực tiếp bằng Word. <em>Xác nhận</em> trên mọi PR bằng <code>03-arc42-ci-fitness-gate.test.ts</code> (5/5 cổng xanh).</li>
  <li><strong>Ưu/Nhược các phương án bị loại:</strong> <em>Phương án 2 (Wiki Confluence/Notion rời rạc)</em> dễ sửa bằng trình duyệt cho người không biết Git nhưng nhanh lệch khỏi commit và không chạy kiểm toán CI được; <em>Phương án 3 (Tệp Word/Excel 80 trang trên Drive)</em> hợp thói quen nộp đồ án truyền thống nhưng không xem diff trên PR được và rất dễ thành tài liệu cất tủ cũ mốc.</li>
</ul>
</div>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Thực tế công ty outsourcing (FPT Software, khách Nhật / Mỹ / châu Âu):</strong> Dự án khách Nhật thường giao nhận bộ bảng Excel <strong>Thiết kế cơ bản / Thiết kế chi tiết (BD/DD)</strong> (như đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Agile Teamwork 9.3</a>), trong khi khách hàng châu Âu (đặc biệt Đức, Thuỵ Sĩ, khu vực DACH) rất hay ghi thẳng yêu cầu nộp hồ sơ theo chuẩn <strong>arc42</strong> ngay trong hợp đồng. Kể cả khi dự án bắt nộp Excel BD/DD cho khách, nhiều tech lead giỏi vẫn giữ một thư mục arc42 6 mục gọn nhẹ trong Git làm "bản đồ sự thật nội bộ" để sinh viên OJT mới vào đọc một buổi chiều là hiểu trọn hệ thống thay vì bơi trong 15 tệp Excel.</li>
  <li><strong>Đường ống Docs-as-Code (AsciiDoc / Antora / MkDocs + Structurizr):</strong> Các công ty vừa và lớn thường viết arc42 bằng Markdown hoặc AsciiDoc để Mục 5 tự nhúng ảnh SVG C4 do Structurizr hoặc Spring Modulith xuất ra trong lúc build CI, rồi xuất bản thành cổng tài liệu nội bộ đồng bộ đúng từng thẻ phiên bản production.</li>
  <li><strong>Khớp thẳng vào Report 4 (SDS) của đồ án FPTU SWP391 / SEP490:</strong> Khi đồ án trường yêu cầu nộp Report 4 (Software Design Specification — xem <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Dự án một mình 5 vai 5.7</a>), viết nguồn sự thật bằng arc42 trước giúp các mục Ngữ cảnh, Component, Luồng chạy, Triển khai, Yêu cầu phi chức năng và Rủi ro của bạn khớp nhau 100% khi xuất sang báo cáo nộp giảng viên.</li>
  <li><strong>Nghi thức "Day-1 Doc Fix PR" khi có người mới:</strong> Đội kỹ thuật mạnh giao cho mỗi thành viên mới đúng 4–6 mục arc42 theo vai trò ngay Ngày 1 và khuyến khích họ mở một PR nhỏ sửa bất cứ chỗ nào khó hiểu hoặc đã lệch code. Chính thói quen nhỏ đó giữ tài liệu sống khoẻ nhiều năm mà không cần tuyển riêng người viết tài liệu.</li>
  <li><strong>Mạch đi tiếp của arc42 trong khoá này:</strong> Mọi đề xuất thay đổi lớn được tranh luận qua <strong>RFC</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Bài 2.5</a>) trước khi ghi cố định vào arc42/ADR; Mục 10 và Mục 11 là đầu vào trực tiếp cho buổi đánh giá kiến trúc <strong>ATAM</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Bài 11.1–11.2</a>); kỹ năng trình bày và thương lượng với bên liên quan nằm ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-3-giao-tiep">Bài 12.3</a>; ISO 42010 và arc42 là trụ cột thi chứng chỉ <strong>iSAQB CPSA-F</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-13-1-isaqb">Bài 13.1</a>); và bạn sẽ bảo vệ chính bản arc42 rút gọn của LabFlow ở Dự án cuối khoá (<a href="/courses/software-architecture/learn?lessonSlug=swarch-14-5-bao-ve">Bài 14.5</a>).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Trong ISO/IEC/IEEE 42010, View (Góc nhìn) khác Viewpoint (Điểm nhìn) ở chỗ nào? Cho ví dụ từ dự án của bạn."</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> <strong>Viewpoint (Điểm nhìn)</strong> là bộ quy ước, ống kính và luật ký hiệu dùng lại được qua nhiều dự án để trả lời nhóm mối quan tâm nhất định (vd: quy chuẩn Điểm nhìn Triển khai C4). <strong>View (Góc nhìn)</strong> là bức vẽ/tài liệu cụ thể của riêng một hệ thống được tạo ra bằng cách áp Điểm nhìn đó (vd: tệp <code>07-deployment-view.md</code> của LabFlow AI vẽ Cloudflare và VPS 6 GB RAM).</li>
      <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao ISO 42010 mở rộng khỏi mô hình 4+1 cố định của Kruchten?" → Vì bộ 4 góc nhìn cố định không có chỗ sạch cho các mối quan tâm hiện đại như Bảo mật/Ranh giới tin cậy, Quyền riêng tư dữ liệu (PII) hay Chi phí Cloud/AI (FinOps) mà không nhồi nhét hỗn độn vào góc nhìn Logic hay Vật lý.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói "Viewpoint là ý kiến của khách hàng còn View là SQL View trong PostgreSQL". Tuyệt đối không nhầm SQL View của CSDL với Architecture View của ISO 42010!</li>
    </ul>
  </li>
  <li><strong>[1–2 năm Backend] "Nhóm mình đã vẽ sơ đồ C4 và viết ADR trong Git rồi, sao vẫn cần arc42 nữa?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> C4 cho thấy <em>cấu trúc và luồng/triển khai</em>, ADR giải thích <em>từng quyết định riêng lẻ</em> — nhưng cả hai không cho một mục lục thống nhất để đặt <strong>mục tiêu nghiệp vụ, ràng buộc, khái niệm xuyên suốt (auth/lỗi/hộp cát), kịch bản chất lượng đo được, rủi ro/nợ kỹ thuật và bảng thuật ngữ</strong>. arc42 là chiếc bìa hồ sơ 12 ngăn lắp khớp C4 (Mục 3, 5, 6, 7) và ADR (Mục 9) thành một thể thống nhất.</li>
      <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu dự án backend 4 người mới tinh, bạn viết mấy mục đầu tiên?" → Khung tối thiểu 6 mục (Mục 1, 2, 3, 5, 7, 9), các mục còn lại lớn dần theo nhu cầu thực tế thay vì viết độn cho đủ số trang.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời "arc42 thay thế C4 và ADR nên chọn một trong ba". Thực tế chúng được thiết kế để đi cùng nhau.</li>
    </ul>
  </li>
  <li><strong>[2–3 năm Senior / Tech Lead] "Làm sao để tài liệu kiến trúc không biến thành 200 trang tài liệu cất tủ (shelfware) cũ mốc chẳng ai đọc?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Bốn cơ chế: (1) giữ arc42 gọn bằng Markdown ngay cạnh code trong Git để sửa trong cùng PR; (2) trỏ về nguồn sự thật duy nhất (Structurizr DSL, OpenAPI, Prisma/Flyway, <code>docs/adr/</code>) thay vì chép-dán endpoint hay SQL; (3) bỏ qua rõ ràng các mục chưa dùng thay vì để <code>TBD</code>; và (4) tự động hoá kiểm tương ứng liên góc nhìn, quét rò rỉ bí mật và kiểm độ tươi sơ đồ trong CI.</li>
      <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Kể tên một phép kiểm CI cụ thể bạn sẽ viết cho tài liệu kiến trúc?" → Kiểm Quy tắc tương ứng liên góc nhìn (chặn container nào xuất hiện ở Mục 6/7 mà không có ở Mục 5) kèm bộ quét chặn IP nội bộ/mật khẩu CSDL.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời "Mỗi tháng họp một buổi nhắc mọi người cập nhật tài liệu". Nhắc bằng miệng luôn thua hạn chót sprint.</li>
    </ul>
  </li>
  <li><strong>[3+ năm Software Architect] "Khách hàng ngân hàng/doanh nghiệp yêu cầu hồ sơ tuân thủ ISO/IEC/IEEE 42010, còn đội Agile lại ghét viết tài liệu nặng. Bạn xử lý sao?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Giải thích rõ với khách rằng ISO/IEC/IEEE 42010 đòi hỏi <em>tính truy vết và nhất quán</em> (Bên liên quan → Mối quan tâm → Điểm nhìn → Góc nhìn + Lý do + Quy tắc tương ứng), KHÔNG đòi hỏi số trang dày. Giao một bộ arc42 gọn trong Git kèm tệp ma trận truy vết <code>stakeholder-viewpoints.json</code> máy đọc được, góc nhìn C4 từ Structurizr, sổ MADR và báo cáo kiểm toán CI tự xuất theo từng bản phát hành. Khách có bằng chứng kiểm toán chặt chẽ; dev vẫn chỉ sửa PR Markdown 1–2 trang.</li>
      <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Phần bảo mật nào để trong arc42 dùng chung và phần nào phải tách sang kho kín?" → Ranh giới tin cậy tổng quan, cơ chế auth/hộp cát và rủi ro đã giảm thiểu để trong arc42 dùng chung; IP nội bộ, bí mật kết nối và lỗ hổng chưa vá phải nằm riêng ở hệ thống theo dõi sự cố hạn chế quyền.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Thụ động nhận mẫu Word thác nước 150 trang rồi hy vọng lập trình viên sẽ tự giác cập nhật sau khi lên production.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm tra gói đọc theo từng bên liên quan:</strong> Chạy <code>node chay/swarch-2-4-arc42-42010/01-iso42010-viewpoint-router.ts</code> và đối chiếu rằng cả 5 bên liên quan đều đạt 100% độ phủ mối quan tâm trong khi bỏ qua được 49%–69% lượng chữ của vai khác.</li>
  <li><strong>Kiểm toán bản nháp lỗi vs. bản sạch LabFlow:</strong> Chạy <code>node chay/swarch-2-4-arc42-42010/02-arc42-correspondence-and-bloat-auditor.ts</code> và lần theo đủ 19 lỗi bị bắt trên <code>bad-arc42/</code> (gồm các mục bị thiếu, mục đọc thừa/thiếu của bên liên quan, hai container "ma" <code>kafka-broker</code> và <code>legacy-cron-node</code>, mã <code>ADR-0099</code> không tồn tại, <code>QA-01</code> thiếu con số đo, và rò rỉ IP nội bộ/chuỗi DB) trong khi <code>labflow-arc42/</code> báo <code>PASS (0 issues found)</code>.</li>
  <li><strong>Cố tình làm ĐỎ Cổng kiểm tương ứng CI rồi sửa lại XANH:</strong> Tạm thêm một container "ma" tên <code>analytics-db</code> dưới mục <code>referenced_containers:</code> trong tệp <code>chay/swarch-2-4-arc42-42010/labflow-arc42/06-runtime-view.md</code>, chạy <code>node --test chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts</code> (và có thể chạy thêm <code>java chay/swarch-2-4-arc42-42010/04-JavaArc42CorrespondenceChecker.java</code>), quan sát Gate 1 và Gate 4 báo ĐỎ bắt đúng <code>analytics-db</code>, rồi hoàn tác lại để cả 5 test xanh trở lại.</li>
  <li><strong>Thêm bên liên quan thứ 6 cho chính đề tài của bạn:</strong> Tạm sửa trực tiếp tệp <code>chay/swarch-2-4-arc42-42010/labflow-arc42/meta/stakeholder-viewpoints.json</code> (hoặc chép trọn thư mục <code>labflow-arc42/</code> sang bản sao rồi truyền đường dẫn qua tham số <code>node chay/swarch-2-4-arc42-42010/01-iso42010-viewpoint-router.ts &lt;thu-muc-sao&gt;</code> và biến môi trường <code>ARC42_WORKSPACE_DIR=&lt;thu-muc-sao&gt; node --test chay/swarch-2-4-arc42-42010/03-arc42-ci-fitness-gate.test.ts</code>). Khai báo đủ cả <strong>4 trường bắt buộc</strong> — <code>id</code> (vd: <code>"iot-hardware-engineer"</code>), <code>name</code>, <code>concerns</code> (3 mối quan tâm gắn vào các Điểm nhìn sẵn có) và <code>recommendedSections</code> (mảng số mục đang hoạt động có giao với <code>arc42Sections</code> của từng Điểm nhìn tương ứng) — rồi chạy lại Demo 1 và Demo 3 để kiểm chứng 100% độ phủ và 5/5 cổng xanh (hoàn tác sau khi xong nếu bạn sửa trực tiếp trong <code>labflow-arc42/</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn đã tận mắt thấy cả lỗi ĐỎ chủ đích trên <code>analytics-db</code> (<code>R5-CORRESPONDENCE-GHOST-CONTAINER</code>) lẫn lần chạy XANH sạch (<code>pass 5 / fail 0</code>) của <code>03-arc42-ci-fitness-gate.test.ts</code>, và in ra được gói đọc hợp lệ cho bên liên quan mới ở Demo 1. Bước tiếp theo: <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Bài 2.5 — RFC và buổi review thiết kế</a> cùng <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Lab 2.6</a>, trên lộ trình <a href="/roadmap/software-architect">Software Architect</a> và <a href="/roadmap/backend">Backend</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ISO/IEC/IEEE 42010 (Chuẩn Mô tả Kiến trúc)</span><span class="v">Siêu chuẩn quốc tế (2011; sửa đổi 2022) định nghĩa ngữ pháp khái niệm cho hồ sơ kiến trúc: Bên liên quan, Mối quan tâm, Điểm nhìn, Góc nhìn, Quy tắc tương ứng và Lý do.</span></div>
  <div class="kv"><span class="k">Stakeholder &amp; Concern (Bên liên quan &amp; Mối quan tâm)</span><span class="v">Bất kỳ cá nhân, đội hay tổ chức nào có lợi ích hoặc rủi ro gắn với hệ thống — điểm xuất phát để quyết định cần viết góc nhìn nào.</span></div>
  <div class="kv"><span class="k">Architecture Viewpoint (Điểm nhìn kiến trúc)</span><span class="v">Bộ quy ước, ký hiệu và luật vẽ dùng lại được qua nhiều dự án ("ống kính") quy định cách xây dựng và đọc một loại góc nhìn.</span></div>
  <div class="kv"><span class="k">Architecture View (Góc nhìn kiến trúc)</span><span class="v">Bức vẽ/tài liệu cụ thể ("bức ảnh chụp") về kiến trúc của đúng một hệ thống khi áp một Điểm nhìn vào nhóm mối quan tâm nhất định.</span></div>
  <div class="kv"><span class="k">Correspondence Rule (Quy tắc tương ứng)</span><span class="v">Luật ràng buộc tính nhất quán giữa nhiều góc nhìn — ví dụ mọi container ở Mục 6 và Mục 7 bắt buộc phải có mặt ở Mục 5.</span></div>
  <div class="kv"><span class="k">arc42 (Khung tài liệu kiến trúc 12 mục)</span><span class="v">Mẫu tài liệu mã nguồn mở, độc lập công nghệ gồm 12 mục do Gernot Starke và Peter Hruschka tạo ra, thiết kế để sống gọn trong Git cạnh C4 và ADR.</span></div>
  <div class="kv"><span class="k">Kruchten’s 4+1 View Model (Mô hình góc nhìn 4+1)</span><span class="v">Mô hình kiến trúc nền tảng năm 1995 (Logic, Tiến trình, Phát triển, Vật lý + Kịch bản) mở đường cho cơ chế điểm nhìn mở rộng của ISO/IEC/IEEE 42010.</span></div>
  <div class="kv"><span class="k">Shelfware / Just-Enough Docs (Tài liệu cất tủ / Tài liệu vừa đủ)</span><span class="v">Tài liệu đồ sộ không ai đọc ("cất tủ") đối lập với tài liệu sống gọn trong Git bắt đầu từ 6 mục arc42 cốt lõi và bỏ qua rõ ràng phần chưa dùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không một sơ đồ đơn lẻ nào vừa lòng mọi người đọc: <strong>mô hình 4+1 của Kruchten (1995)</strong> khai sinh tư duy đa góc nhìn, còn <strong>ISO/IEC/IEEE 42010 (2011/2022)</strong> tổng quát hoá nó thành chuỗi mở rộng <strong>Bên liên quan → Mối quan tâm → Điểm nhìn → Góc nhìn</strong> được bảo chứng bằng <strong>Quy tắc tương ứng</strong> và <strong>Lý do kiến trúc</strong>.</li>
  <li>Không bao giờ trộn lẫn <strong>Điểm nhìn (Viewpoint</strong> — ống kính/quy ước dùng lại qua nhiều dự án) với <strong>Góc nhìn (View</strong> — bức ảnh cụ thể của một hệ thống tại một commit).</li>
  <li><strong>arc42</strong> biến ISO 42010 thành <strong>12 ngăn tài liệu gọn nhẹ trong Git</strong> lắp khớp toàn bộ công cụ Chương 1–2: sơ đồ C4 vào Mục 3, 5, 6, 7; sổ MADR vào Mục 9; Kịch bản chất lượng đo được vào Mục 10.</li>
  <li>Định tuyến mỗi bên liên quan tới gói 4–6 mục của riêng họ để không ai chìm trong chữ thừa (tiết kiệm 49%–69% khối lượng đọc đo thật trên LabFlow) và luôn có vai <strong>Security Reviewer</strong> đi kèm kỷ luật che mờ IP nội bộ, mật khẩu và lỗ hổng chưa vá.</li>
  <li>Giữ kỷ luật <strong>tài liệu vừa đủ</strong>: bắt đầu từ khung tối thiểu 6 mục (Mục 1, 2, 3, 5, 7, 9), bỏ qua có chủ đích thay vì để <code>TBD</code>, không chép-dán OpenAPI/SQL vào arc42, và sửa arc42 trong cùng PR với code.</li>
  <li>Biến quy tắc tương ứng ISO 42010, độ khớp ADR, tính đo được của chất lượng và quét rò rỉ bảo mật thành cổng CI tự động bằng Node.js (<code>node:test</code>) hoặc Java 21 / Spring Boot để tài liệu không bao giờ âm thầm mục ruỗng.</li>
</ul>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Cổng chính thức arc42 (Gernot Starke &amp; Peter Hruschka)</span><span class="lc-sub">Tải miễn phí mẫu arc42 dạng Markdown/AsciiDoc và xem các ví dụ thực tế cho đủ 12 mục.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F — Chứng chỉ Kiến trúc sư Phần mềm</span><span class="lc-sub">Đề cương chính thức nơi góc nhìn/điểm nhìn ISO/IEC/IEEE 42010 và tài liệu arc42 là trụ cột thi cốt lõi.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 trực quan hoá kiến trúc phần mềm</span><span class="lc-sub">Tài liệu chuẩn cho bốn mức phóng to và sơ đồ Động/Triển khai lắp thẳng vào Mục 3, 5, 6, 7 của arc42.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Cộng đồng ADR &amp; chuẩn MADR</span><span class="lc-sub">Trang chính thức cung cấp mẫu MADR đóng vai trò Lý do kiến trúc (Rationale) nối vào Mục 9 của arc42.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Structurizr</span><span class="lc-sub">Hướng dẫn xuất bản tài liệu Markdown/AsciiDoc arc42 ngay cạnh các góc nhìn C4 tự sinh từ một mô hình DSL.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Reference</span><span class="lc-sub">Tự sinh sơ đồ module C4 PlantUML đã kiểm chứng ngay từ mã Spring Boot để giữ Mục 5 của arc42 luôn tươi trong CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — RFCs and design reviews that people actually read|||2.5 — RFC và buổi review thiết kế mà người ta thật sự đọc",
      slug: "swarch-2-5-rfc",
      type: "LESSON",
      isFreePreview: true,
      description: "Quy trình viết RFC gọn sắc theo kim tự tháp ngược, vận hành buổi design review bất đồng bộ-trước và đặt câu hỏi giúp thiết kế tốt lên thay vì tranh thắng thua — kèm mẫu RFC hoàn chỉnh cho LabFlow AI và bốn demo kiểm toán tự động bằng Node.js/TypeScript và Java 21.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Architectural Proposals &amp; Design Reviews</span>
<h2>Write RFCs people finish in ten minutes — and run design reviews to improve the design, not win an argument</h2>
<p class="lead">Across <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lessons 2.1</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4</a>, you built C4 diagrams in Structurizr DSL, an append-only MADR decision ledger, and a 12-section arc42 home for <strong>LabFlow AI</strong>. Those tools record what the system looks like <em>today</em> and why past choices were made — but they do not answer a crucial day-to-day question: <em>how do you propose a risky architectural change, get honest feedback from busy teammates before writing three weeks of code, and avoid turning a review meeting into an ego battle?</em> This lesson gives you a complete <strong>Request for Comments (RFC)</strong> workflow: separating RFCs from ADRs, arc42, and IETF standards; structuring an RFC people actually read from top to bottom; running an <strong>async-first design review</strong>; asking questions that expose real failure modes instead of scoring points; and enforcing RFC quality and review readiness automatically with four runnable Node.js/TypeScript and Java 21 demos.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork 5.3 — Design documents &amp; RFCs</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork 4.2 — Writing useful code review comments</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-3-nhan-review">Agile Teamwork 4.3 — Receiving feedback well</a>, and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Solo 5-Role Project 5.7 — Report 4 SDS &amp; 3-Hat Design Review</a>: introductory RFC basics, line-by-line PR comment etiquette, and university SDS checklists. We will not re-teach PR code review hygiene here — instead, we go deep into <strong>architecture-level RFC structure, One-Way vs Two-Way Door triggers, async-first design review mechanics, constructive architectural questioning, bikeshedding prevention, and automated CI governance</strong>.</p></div>
<p><em>Note on cross-course progression:</em> This lesson focuses on architecture-level RFCs and team design reviews inside a product repository. You will also explore writing large-scale distributed design docs and running high-risk migration reviews in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">System Design 12.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">System Design 12.4</a> once those lessons are published.</p>

<h3>1. What an RFC really is — and how it differs from ADR, arc42, and IETF RFCs</h3>
<p>Picture a construction crew planning to add a heavy generator room to a campus laboratory building. Before pouring a single cubic meter of concrete, the lead engineer circulates a short <strong>proposal packet</strong> — floor plan sketch, load estimate, noise impact, two rejected locations, and three open questions for the electrician and fire inspector. Everyone marks up the packet while erasing a line still costs pennies. Once the group agrees, the final ruling is logged in the <strong>official decision register</strong>, and after construction finishes, the master <strong>as-built blueprint</strong> is updated.</p>

<p>Software teams use the exact same three-stage memory system — and mixing up the documents is one of the fastest ways to make teammates stop reading anything you write:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. RFC / Design Doc<br>Before coding</span><span class="lz-v">A <strong>Request for Comments</strong> (internal engineering proposal) circulated <em>before</em> irreversible work begins. Purpose: invite critique, uncover hidden failure modes, compare options, and align stakeholders while changes are still cheap.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Design Review<br>Structured debate</span><span class="lz-v">An async-first feedback window (48–72 hours) followed — only if needed — by a focused 30-minute meeting to resolve open <code>[BLOCKER]</code> and <code>[QUESTION]</code> threads.</span></div>
  <div class="lz-layer"><span class="lz-k">3. ADR (MADR 4.0)<br>At decision time</span><span class="lz-v">The short, immutable ledger entry (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>) distilling the final choice, rejected options, and consequences once the RFC is <code>accepted</code> or <code>rejected</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. arc42 + C4<br>Living truth</span><span class="lz-v">The current-state map (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lessons 2.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4</a>) updated when code ships so newcomers never have to read 25 old RFCs to understand today’s system.</span></div>
</div>

<p>Notice one naming collision that trips up almost every student preparing for interviews: the abbreviation <strong>RFC</strong> also refers to <strong>IETF RFCs</strong> (such as <em>RFC 9457 Problem Details</em> or <em>RFC 2119</em> keywords <code>MUST</code>/<code>SHOULD</code>/<code>MAY</code> — see <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-1-3-spec">Technical English 1.3</a>). IETF RFCs are published internet protocol specifications; <strong>Team Engineering RFCs</strong> borrowed the name to mean a lightweight internal design proposal open for comments.</p>

<table>
<thead>
  <tr>
    <th>Document Type</th>
    <th>When Written</th>
    <th>Typical Length</th>
    <th>Lifecycle After Ship</th>
    <th>Primary Question Answered</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Engineering RFC / Design Doc</strong></td>
    <td><em>Before</em> implementing a risky or cross-team change</td>
    <td>2–5 pages (~5–10 min read)</td>
    <td><strong>Frozen</strong> as historical debate context (not kept up to date with code)</td>
    <td>"Here is our proposed design, trade-offs, and open questions — what blind spots did we miss?"</td>
  </tr>
  <tr>
    <td><strong>ADR (MADR 4.0)</strong></td>
    <td><em>At</em> the moment a decision is finalized</td>
    <td>0.5–1.5 pages (~2 min read)</td>
    <td><strong>Append-only</strong> (immutable; replaced only via <code>superseded-by</code>)</td>
    <td>"What did we decide, what did we reject, and why?"</td>
  </tr>
  <tr>
    <td><strong>arc42 + C4 Diagrams</strong></td>
    <td>Bootstrapped early and updated continuously in PRs</td>
    <td>6–12 lean sections</td>
    <td><strong>Living documentation</strong> matching the current <code>main</code> branch</td>
    <td>"How does this system actually work and deploy right now?"</td>
  </tr>
  <tr>
    <td><strong>IETF RFC</strong> (e.g., RFC 9457)</td>
    <td>Public standardization across the industry</td>
    <td>10–100+ pages</td>
    <td>Permanent public internet specification</td>
    <td>"What exact wire protocol or format must independent vendors follow?"</td>
  </tr>
</tbody>
</table>

<p><strong>When should you write an RFC — and when should you skip it?</strong> Apply the <strong>One-Way Door vs Two-Way Door</strong> test (popularized widely in engineering decision frameworks): if a decision is cheap to reverse next week in a single pull request (a two-way door), do <em>not</em> write an RFC — just open a small PR and ship. Write an RFC only when at least one of these triggers fires:</p>
<ul>
  <li><strong>Hard-to-reverse boundaries:</strong> introducing a new infrastructure component (Redis Stream, MQTT broker, queue), changing a database schema shared by multiple modules, or altering a public API contract.</li>
  <li><strong>Cross-role impact:</strong> the change requires coordination across Backend, Frontend, IoT Firmware, VPS Ops, or Security (such as LabFlow AI’s ESP32 telemetry pipeline).</li>
  <li><strong>Material failure, security, or cost risk:</strong> anything that could exhaust our 6 GB RAM VPS, break Cloudflare timeouts, expose user data, or trigger unbounded AI API billing.</li>
  <li><strong>High uncertainty or disagreement:</strong> two or more plausible designs exist with real trade-offs (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Lesson 1.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "RFC Fatigue" on one extreme, and "Rubber-Stamp RFCs" on the other.</strong> Forcing a 6-page RFC to rename a REST query parameter or add a minor CRUD field makes engineers hate documentation and bypass the process. The opposite trap is equally common in student projects and outsourcing teams: coding for three weeks in secret, then pasting an RFC the night before merge asking for approval by tomorrow morning. Once code is already written, nobody gives honest architectural critique — they only nitpick typos because challenging the structure feels like throwing away a teammate’s weeks of work. Write the RFC <em>before</em> the heavy code, and keep small changes out of the RFC queue.</p></div>

<h3>2. Anatomy of an RFC people actually finish — plus a complete LabFlow AI template</h3>
<p>Why do most design documents sit unread with zero comments until ten minutes before the meeting? Because authors write them like <strong>mystery novels</strong>: three pages of background lore, vague buzzwords ("scalable, modern, clean"), a huge wall of prose, and the actual decision buried on page 7. Busy engineers do not read mystery novels between standup and debugging a production bug.</p>

<p>An RFC that gets read uses journalism’s <strong>Inverted Pyramid</strong>: put the punchline, scope boundary, and exact help needed right at the top so any reviewer grasps the core in <strong>under 60 seconds</strong>, and then let them drill down into only the sections matching their expertise.</p>

<p>Every architecture RFC for <strong>LabFlow AI</strong> follows eight crisp sections:</p>
<ol>
  <li><strong>Metadata Frontmatter:</strong> <code>id</code>, <code>status</code> (<code>draft</code> / <code>in-review</code> / <code>accepted</code> / <code>rejected</code> / <code>withdrawn</code>), <code>author</code>, designated <code>reviewers</code> with their roles, <code>review_deadline</code>, <code>decision_target</code>, <code>resulting_adr</code>, and affected <code>arc42_sections</code>.</li>
  <li><strong>TL;DR (&le; 90 words):</strong> Four sentences max — what problem, what proposal, what main trade-off/risk, and what decision we need.</li>
  <li><strong>Context &amp; Problem Statement:</strong> Grounded in real measurements, constraints (6 GB RAM VPS, 40 ESP32 boards, Cloudflare ~100–125s cutoff), or real incidents — never "we want it to be modern."</li>
  <li><strong>Goals &amp; Explicit Non-Goals:</strong> Measurable targets (tied to Quality Attribute Scenarios from <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>) paired with <strong>Non-Goals</strong> — the single strongest firewall against scope creep during reviews.</li>
  <li><strong>Proposed Design:</strong> Concise architecture sketch (pointing to C4/Structurizr views), data flow, payload limits, and resource budgets. No vague <code>TBD</code> hidden inside the design — move unknowns explicitly to Open Questions.</li>
  <li><strong>Alternatives Considered:</strong> At least two serious options, each with honest <code>Good, because</code> and <code>Bad, because</code> lines — never a strawman setup.</li>
  <li><strong>Failure Modes, Security &amp; Rollback Plan:</strong> What breaks when PostgreSQL slows down, Redis restarts, a sensor floods requests, or a bad deploy ships? How do we disable or roll back in minutes?</li>
  <li><strong>Numbered Open Questions (<code>[Q1]</code>, <code>[Q2]</code>, <code>[Q3]</code>):</strong> Tag the exact role you need input from (e.g., <code>@hoa-iot</code>, <code>@lan-ops</code>, <code>@an-sec</code>). Reviewers love concrete questions far more than "please review and let me know your thoughts."</li>
</ol>

<p>Below is a <strong>complete, copy-ready RFC template</strong> for <strong>LabFlow AI</strong> — stored verbatim at <code>chay/swarch-2-5-rfc/labflow-rfcs/rfcs/RFC-0007-iot-telemetry-pipeline.md</code> (850 words, ~5-minute full read, 63-word TL;DR, zero vague TBDs):</p>

<pre><code class="language-text"><span class="tok-comment"># chay/swarch-2-5-rfc/labflow-rfcs/rfcs/RFC-0007-iot-telemetry-pipeline.md</span>
---
id: RFC-0007
title: Rate-Limited IoT Telemetry Ingestion and Overheat Alerting Pipeline
status: in-review
author: "@cuong-arch"
reviewers:
  - "@minh-backend (Backend)"
  - "@lan-ops (VPS Ops)"
  - "@an-sec (Security)"
  - "@hoa-iot (IoT Firmware)"
created: 2026-11-28
review_deadline: 2026-12-01
decision_target: 2026-12-02
resulting_adr: pending
arc42_sections:
  - "05-building-block-view"
  - "06-runtime-view"
  - "07-deployment-view"
  - "11-risks-and-technical-debt"
---

# RFC-0007: Rate-Limited IoT Telemetry Ingestion and Overheat Alerting Pipeline

## TL;DR
Proposes buffering ESP32 lab sensor readings (40 devices, 1 reading per 5 seconds) through an authenticated HTTP batch ingest endpoint into a capped Redis Stream (&#96;MAXLEN ~ 50000&#96;), flushed to PostgreSQL in 2-second batches while firing overheat alerts within 10 seconds. Protects our single 6 GB RAM VPS from DB write storms and disk exhaustion without adding a separate MQTT broker container.

## Context &amp; Problem Statement
LabFlow AI needs live temperature and current telemetry from 40 ESP32 lab benches so lab assistants can catch overheating equipment quickly. Writing every individual sensor packet directly to PostgreSQL from Express works at 2 devices, but a buggy firmware loop on just 3 ESP32 boards (e.g., 50 req/s each) can saturate PostgreSQL connections, trigger WAL disk spikes on our single VPS, and stall student room bookings.

## Goals
- Sustain 40 ESP32 devices sending readings every 5 seconds (~8 req/s steady, up to 80 req/s burst) with p95 ingest latency under 150 ms.
- Trigger overheat alerts (temperature &gt; 75 C for 2 consecutive readings) within 10 seconds.
- Bound Redis memory for telemetry buffer under 64 MB and enforce per-device rate limits so one broken board cannot degrade room bookings.
- Keep dev/test telemetry strictly isolated from production storage and email alerts.

## Non-Goals
- Sub-100 ms real-time industrial control loops (LabFlow only monitors and alerts; physical relays handle emergency power cutoffs).
- Storing raw per-second telemetry forever (raw points expire after 30 days; 5-minute rollups stay 1 year).
- Adding a separate Mosquitto MQTT broker or Apache Kafka cluster in Semester 1.

## Proposed Design
1. **Device Authentication &amp; Rate Limit:** Each ESP32 authenticates via &#96;X-Device-Key&#96; (per-device hashed token stored in PostgreSQL, cached in Redis). Express applies a per-device token bucket (max 2 requests per 5 seconds, burst 5) and rejects invalid or oversized payloads (&gt; 4 KB) with HTTP &#96;429&#96; or &#96;400&#96; before touching PostgreSQL.
2. **Bounded Buffer:** Validated readings are appended to Redis Stream &#96;labflow:telemetry&#96; with approximate cap &#96;MAXLEN ~ 50000&#96; (keeping memory bounded under 64 MB).
3. **Batch Flusher &amp; Alert Evaluator:** &#96;labflow-worker&#96; reads chunks of up to 200 entries every 2 seconds via consumer group &#96;telemetry-flusher&#96;, executes one bulk &#96;INSERT&#96; into PostgreSQL &#96;sensor_readings&#96;, and evaluates the overheat rule (2 consecutive readings &gt; 75 C per &#96;deviceId&#96;) to emit an alert job with a 10-minute cooldown.
4. **Sandbox Isolation:** When &#96;NODE_ENV !== 'production'&#96;, alert emails go strictly to the local sandbox sink instead of external SMTP.

## Alternatives Considered
### Option A: Authenticated HTTP Ingest + Bounded Redis Stream + Batch Flusher (Recommended)
- Good, because it reuses our existing Express, Redis, and PostgreSQL stack on the single 6 GB RAM VPS with zero new infrastructure containers and absorbs firmware bursts cleanly.
- Bad, because if Redis restarts without AOF persistence enabled for this stream, up to 2 seconds of unflushed readings in memory can be lost.

### Option B: Direct PostgreSQL INSERT per Sensor Packet
- Good, because architecture stays minimal with no buffer lag or consumer group logic.
- Bad, because a single misbehaving ESP32 firmware loop directly exhausts PostgreSQL connections and bloats WAL on the same disk as student bookings.

### Option C: Dedicated Mosquitto MQTT Broker Container
- Good, because MQTT uses lightweight persistent TCP connections and native QoS levels designed for constrained IoT hardware.
- Bad, because it introduces a new protocol, TLS termination path outside nginx HTTP rules, broker monitoring, and ACL management for a 4-student team.

## Failure Modes, Security &amp; Rollback Plan
- **Failure Modes:**
  - *PostgreSQL temporarily slow/down:* Worker pauses acknowledgment; Redis Stream buffers up to &#96;MAXLEN ~ 50000&#96; (~1.7 hours at steady 8 req/s) before trimming oldest non-critical telemetry while &#96;POST /api/bookings&#96; stays unaffected.
  - *Alert email provider outage:* Alert state is still persisted in PostgreSQL &#96;equipment_alerts&#96; and shown immediately on the lab assistant dashboard.
- **Security &amp; Abuse Model:**
  - Per-device revocable API keys prevent spoofing from campus Wi-Fi; keys are rotated via admin endpoint without reflashing all 40 boards at once.
  - Strict payload schema validation and 4 KB limit block memory-exhaustion payloads.
  - Never commit real device keys or production SMTP credentials in RFCs, logs, or test fixtures.
- **Rollout &amp; Rollback Plan:**
  - Phase 1: Enable for 2 pilot ESP32 benches in Lab A for 48 hours and verify Redis memory and DB write IOPS.
  - Phase 2: Roll out to all 40 benches in batches of 10.
  - Rollback: Toggle &#96;IOT_INGEST_ENABLED=false&#96; to return &#96;503&#96; with &#96;Retry-After: 60&#96; on &#96;/api/v1/iot/telemetry&#96; while leaving room bookings and equipment lending untouched.

## Open Questions
- [Q1] (@hoa-iot) Can the ESP32 firmware buffer 30 seconds of readings in RAM and send them in one JSON array when Wi-Fi blips, or must each HTTP call carry a single reading?
- [Q2] (@lan-ops) Is losing up to 2 seconds of non-alert telemetry acceptable if Redis restarts, or should we enable &#96;appendonly yes&#96; with &#96;everysec&#96; fsync on the VPS?
- [Q3] (@an-sec) Should device key rotation support a 24-hour dual-key overlap window so lab assistants can update ESP32 configs without downtime?</code></pre>

<div class="note-ct"><p><strong>Real incidents from cuongthai.com — what one 2-page RFC + one review question would have caught on paper:</strong></p>
<ul>
  <li><strong>18/08/2026 (API down 502 for ~7 minutes):</strong> The backend image was built using the wrong Dockerfile (Alpine/<code>musl</code> base paired with a <code>glibc</code> Prisma engine). Build was green, push was green, swap was green — then the container crash-looped in production. <em>RFC review question that catches it before ship:</em> "What pre-push runtime smoke check proves the built container actually starts and loads native Prisma binaries before swapping production?"</li>
  <li><strong>19–20/08/2026 (11 version bumps in 4.5 hours on desktop releases):</strong> Multiple sessions triggered releases concurrently; some versions were bumped and never published, while one version was built twice onto the same release because GitHub Actions <code>concurrency:</code> <em>queues</em> overlapping runs rather than <em>blocking</em> duplicates. <em>RFC review question:</em> "What happens if two release runs fire within 10 seconds — does our workflow cancel, queue, or hard-fail on an existing version?"</li>
  <li><strong>10/10/2026 (98 test files on production R2 + real emails sent):</strong> Local dev/test runs executed with live Cloudflare R2 credentials and external SMTP, polluting production storage and triggering dozens of bounced emails to fake addresses. <em>RFC review question:</em> "What automated guard makes it physically impossible for non-production tests to touch production R2 buckets or real email providers?"</li>
</ul>
<p>Every single one of these real outages was caused by an <strong>unspoken assumption</strong> — exactly what a 2-page RFC’s <em>Failure Modes &amp; Rollback</em> section is designed to drag into daylight for zero cost.</p></div>

<div class="callout danger"><p><strong>Security &amp; attacker angle — two silent hazards in RFCs:</strong></p>
<ol>
  <li><strong>Leaking secrets and internal topology through shared RFCs:</strong> Teams routinely paste real connection strings (<code>postgres://user:pass@10.0.x.x:5432/...</code>), internal firewall IPs, or test API keys (<code>sk-live-...</code>) into Google Docs or Notion pages set to "Anyone with the link" or public GitHub repos. An attacker does not need a zero-day when your own RFC hands them credentials and internal attack maps. Demo 1 and Demo 4 below block secret/IP leaks automatically in CI.</li>
  <li><strong>Skipping the Abuse Model in the RFC:</strong> If <code>RFC-0007</code> omitted per-device authentication, payload size caps, and rate limiting, either a curious student on campus Wi-Fi or a malfunctioning ESP32 firmware loop could flood <code>/api/v1/iot/telemetry</code>, fill the VPS disk (just like cuongthai.com’s <code>18/08/2026</code> disk drop to 1.8 GB), and deny service to every legitimate lab booking. Always include an explicit <em>Security &amp; Abuse Model</em> subsection in every RFC.</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Skipping "Non-Goals" and "Rollback Plan".</strong> Without explicit <strong>Non-Goals</strong>, every reviewer projects their own wishlist onto your proposal — your 30-minute review of a 40-sensor telemetry buffer gets hijacked into a 45-minute debate about machine-learning anomaly prediction for 20 universities. Without a <strong>Rollback Plan</strong>, you only discover at 11 PM during a broken deploy that your schema migration dropped a column and you cannot safely revert.</p></div>

<h3>3. The async-first RFC lifecycle — from quiet pre-alignment to crisp decision</h3>
<p>Think of an aviation pre-flight checklist paired with an exam’s <strong>silent reading window</strong>. Humans are terrible at critically evaluating subtle distributed-systems trade-offs while someone is talking non-stop over slides. Putting everyone in a 1-hour live meeting cold guarantees that only the loudest speaker gets heard while quiet, careful thinkers notice the fatal flaw two hours after the meeting ends.</p>

<p>High-performing engineering teams flip the default to <strong>Async-First RFC Reviews</strong> (combining ideas from <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-4-tu-xa">Agile Teamwork 6.4 — Async remote communication</a> with strict architectural gates):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Pre-RFC</span><span class="lz-t">Early 1:1 alignment</span><span class="lz-d">Before writing 4 pages, spend 10 minutes chatting with the 1–2 people most impacted (e.g., Ops or Security) to surface hard constraints early.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Draft</span><span class="lz-t">Self-lint the RFC</span><span class="lz-d">Fill TL;DR (&le; 90w), Non-Goals, &ge; 2 balanced options, Failure/Rollback, and numbered <code>[Q1]</code>..<code>[Q3]</code>. Run the CI linter before sharing.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Async Review</span><span class="lz-t">48–72h comment window</span><span class="lz-d">Open a PR or doc with an explicit deadline and role-tagged reviewers. All feedback uses severity tags: <code>[BLOCKER]</code>, <code>[QUESTION]</code>, <code>[SUGGESTION]</code>, <code>[NIT]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Sync Review</span><span class="lz-t">30 min ONLY if needed</span><span class="lz-d"><strong>Cancel the meeting</strong> if 0 blockers and 0 open questions remain! Otherwise: 5m silent read + 20m unresolved threads only + 5m action wrap-up.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Decision</span><span class="lz-t">Close RFC &rarr; Write ADR</span><span class="lz-d">Mark RFC <code>accepted</code>, <code>rejected</code>, or <code>withdrawn</code>. Distill lasting decisions into an immutable MADR entry (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 · Ship &amp; Freeze</span><span class="lz-t">Update arc42, freeze RFC</span><span class="lz-d">Update C4 and arc42 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Lesson 2.4</a>) in the implementation PR. Leave the RFC frozen as debate history.</span></div>
</div>

<p>When a synchronous 30-minute review meeting <em>is</em> needed, clear roles prevent the room from drifting into chaos:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Author (Proposal Owner)</div><div class="lz-nsub">Owns clarity, answers questions neutrally, logs resolutions, and writes the resulting ADR. Does <em>not</em> read the document aloud word-for-word during the meeting.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Facilitator / Chair (Ideally not the Author on hot topics)</div><div class="lz-nsub">Guards the clock, keeps discussion locked to open <code>[BLOCKER]</code>/<code>[QUESTION]</code> threads, cuts off bikeshedding politely, and invites quiet reviewers to speak before senior voices dominate.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Designated Reviewers (Domain · Ops · Security · Consumer)</div><div class="lz-nsub">Each reviewer brings a specific lens instead of everyone reading the same sentences superficially. Required roles must sign off before <code>accepted</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Decider (Tie-Breaker)</div><div class="lz-nsub">Usually the Tech Lead or Architect (or the author under the Advice Process — see <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Lesson 12.2</a>). Steps in only when two options tie after evidence is weighed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Note-Taker (Rotating Teammate)</div><div class="lz-nsub">Captures exact decisions, follow-up owners, and deadlines directly inside the RFC review thread so nothing vanishes once the Zoom/Discord call ends.</div></div></div>
</div>

<p><strong>What if… two senior engineers are still deadlocked at minute 25?</strong> Never extend the meeting to 90 minutes hoping someone gets exhausted and gives in. Instead, use one of two clean deadlock breakers:</p>
<ol>
  <li><strong>Time-boxed Spike (1-day benchmark):</strong> If the debate hinges on an empirical unknown (e.g., <em>"Will Redis Stream + bulk INSERT keep 40 simulated ESP32 boards under 20% CPU on our 6 GB VPS?"</em>), stop arguing opinions, run a 4-hour prototype with real numbers, and reconvene async with evidence.</li>
  <li><strong>Disagree and Commit with explicit review triggers:</strong> If the difference is a pure trade-off preference (e.g., HTTP batching vs Mosquitto MQTT), the Decider picks the simpler reversible option, logs the dissenting concern inside the resulting ADR, and writes a concrete revisit trigger (<em>"Re-evaluate MQTT if campus count exceeds 200 sensors or persistent bidirectional commands are required"</em>).</li>
</ol>

<h3>4. Asking questions to make the design better, not to win</h3>
<p>Here is the mindset shift that separates junior nitpickers from respected senior engineers and architects: picture a <strong>medical case conference</strong> versus a <strong>courtroom trial</strong>. In a courtroom, one lawyer tries to destroy the other side’s credibility to win. In a medical case conference, every doctor stands on the <em>same side of the table</em> — the enemy is the hidden disease, never the doctor presenting the chart.</p>

<p>In a design review, <strong>you and the author are on the same team; the weak assumption in the design is the adversary.</strong> Two concrete practices turn that principle into daily habit:</p>

<h4>A. Tag every comment by severity so authors know what actually blocks progress</h4>
<table>
<thead>
  <tr>
    <th>Tag</th>
    <th>Meaning</th>
    <th>Blocks Approval?</th>
    <th>Example on LabFlow AI <code>RFC-0007</code></th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><code>[BLOCKER]</code></td>
    <td>Correctness bug, security hole, hard constraint violation (RAM/timeout), or missing rollback.</td>
    <td><strong>Yes</strong> — must resolve or explicitly accept risk via Decider.</td>
    <td><code>[BLOCKER]</code> If an ESP32 key leaks on campus Wi-Fi, how do we rotate keys without taking 40 valid boards offline?</td>
  </tr>
  <tr>
    <td><code>[QUESTION]</code></td>
    <td>Clarifying a hidden assumption, edge case, or missing measurement.</td>
    <td><strong>Usually pauses decision</strong> until answered clearly.</td>
    <td><code>[QUESTION]</code> Can ESP32 SRAM buffer 6 readings (30s) in one JSON array so firmware stays on v1?</td>
  </tr>
  <tr>
    <td><code>[SUGGESTION]</code></td>
    <td>Alternative idea that may simplify or harden the design; author decides.</td>
    <td><strong>No</strong> — author may adopt or decline with one line of rationale.</td>
    <td><code>[SUGGESTION]</code> Consider setting <code>statement_timeout = 3000ms</code> on bulk INSERT so DB stalls never delay overheat alerts.</td>
  </tr>
  <tr>
    <td><code>[NIT]</code></td>
    <td>Minor naming, wording, or formatting preference.</td>
    <td><strong>Never</strong> — parked strictly async; 0 minutes in live meetings.</td>
    <td><code>[NIT]</code> Consider naming the Redis key <code>labflow:iot:telemetry</code> to match our other key prefixes.</td>
  </tr>
</tbody>
</table>

<h4>B. Reframe "asking to win" into "asking to improve"</h4>
<table>
<thead>
  <tr>
    <th>Combative / Ego-Driven ("Asking to Win")</th>
    <th>Why It Backfires</th>
    <th>Constructive / Scenario-Driven ("Asking to Improve")</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>"Why would anyone use Redis here? Kafka is obviously the industry standard."</td>
    <td>Triggers defensiveness; ignores our 6 GB RAM VPS constraint; proves nothing.</td>
    <td>"<code>[QUESTION]</code> Given our 6 GB RAM VPS and 40 ESP32 devices (~8 req/s), what failure scenario would make us outgrow Redis Stream and justify Kafka’s RAM/ops footprint?"</td>
  </tr>
  <tr>
    <td>"This design has zero security, it will get DDoSed on day one."</td>
    <td>Broad accusation with no actionable fix; sounds personal.</td>
    <td>"<code>[BLOCKER]</code> If one malfunctioning ESP32 board loops at 50 req/s on campus Wi-Fi, which exact layer stops it before PostgreSQL connections saturate?"</td>
  </tr>
  <tr>
    <td>"You completely forgot rollback."</td>
    <td>Blame-focused ("you") rather than system-focused ("the design").</td>
    <td>"<code>[BLOCKER]</code> If the batch flusher misparses a firmware update after rollout, how can Ops disable telemetry ingest in under 2 minutes without disrupting room bookings?"</td>
  </tr>
  <tr>
    <td>"Section 4 is super messy and unreadable."</td>
    <td>Vague insult; author does not know what to change.</td>
    <td>"<code>[SUGGESTION]</code> Adding a 4-step sequence from ESP32 &rarr; Express &rarr; Redis Stream &rarr; Worker would make the failure boundaries much faster to trace."</td>
  </tr>
  <tr>
    <td>"I already told you last week MQTT is better."</td>
    <td>Pulls rank/history instead of evaluating documented trade-offs.</td>
    <td>"<code>[QUESTION]</code> In Option C (MQTT), we noted TLS and broker ops as downsides. Could we compare the exact setup effort versus handling HTTP retries on ESP32?"</td>
  </tr>
</tbody>
</table>

<h4>C. The 5-Lens Question Toolkit (even an intern can ask high-value architectural questions)</h4>
<p>You do <em>not</em> need ten years of experience to ask a question that saves a team from a production outage. Keep these five lenses beside your keyboard whenever you read an RFC:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lens 1</span><span class="lz-t">Assumptions</span><span class="lz-d">"What must stay true for this design to work (network, clock, payload size, concurrency)? What happens if one assumption breaks?"</span></div>
  <div class="lz-step"><span class="lz-k">Lens 2</span><span class="lz-t">Failure &amp; Rollback</span><span class="lz-d">"If Step B crashes halfway or a dependency hangs for 60s, does data corrupt? How fast can we revert safely?"</span></div>
  <div class="lz-step"><span class="lz-k">Lens 3</span><span class="lz-t">Scale &amp; Quotas</span><span class="lz-d">"If traffic bursts 10&times; or a loop fires repeatedly, what caps memory, disk, DB connections, and AI/cloud cost?"</span></div>
  <div class="lz-step"><span class="lz-k">Lens 4</span><span class="lz-t">Security &amp; Isolation</span><span class="lz-d">"Who can call this, how are credentials rotated, and how are dev/test runs isolated from production data?"</span></div>
  <div class="lz-step"><span class="lz-k">Lens 5</span><span class="lz-t">Operability</span><span class="lz-d">"When this breaks at 2 AM, which single log line, metric, or alert tells the on-call engineer what went wrong?"</span></div>
</div>

<p><strong>And on the Author’s side — receiving review without ego:</strong> Separate your identity from the document (<em>"You are not your RFC"</em>). When a reviewer spots a flaw in your <code>RFC-0007</code> before a single line of code is written, celebrate it — they just saved you a weekend of incident debugging! Thank them, record how each comment was resolved (adopted, deferred to an issue, or declined with trade-off rationale), and never silently delete or ignore a comment thread.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Bikeshedding (Parkinson’s Law of Triviality) and HiPPO (Highest Paid Person’s Opinion).</strong> Because everyone understands variable names, JSON indentation, and document titles — whereas few feel confident analyzing Redis stream memory or PostgreSQL WAL spikes — unmoderated meetings routinely burn 35 minutes debating <code>[NIT]</code> details while rubber-stamping a fatal <code>[BLOCKER]</code>. Meanwhile, when the most senior manager speaks first, junior engineers stay silent even when they spotted a real bug in firmware or SQL. <strong>Cure:</strong> Let junior/specialist reviewers comment first in the async window, have the Facilitator strictly park every <code>[NIT]</code> to async PR threads, and let our Demo 2 script flag bikeshedding automatically whenever <code>[NIT]</code> comments reach &ge; 50% of total feedback.</p></div>

<h3>5. Run it step by step — four automated RFC &amp; Design Review demos (Node.js/TypeScript &amp; Java 21)</h3>
<p>Good review culture starts with people, but <strong>automated guardrails</strong> remove 80% of mechanical friction so humans spend their brainpower on real trade-offs instead of reminding authors to add a Rollback section or delete an accidental password. All four demos live under <code>chay/swarch-2-5-rfc/</code> and run locally with zero external packages.</p>
<p><em>Runtime note:</em> All measurements and outputs below were captured on the authoring machine (macOS arm64, Node v26.8.1, OpenJDK 21.0.9) — your timings will vary slightly. On Node 22 LTS, direct <code>.ts</code> execution works out of the box starting in Node 22.18+ (and 23.6+); on earlier Node 22 builds, pass <code>--experimental-strip-types</code>.</p>

<h4>Demo 1 — RFC Readability, Structure &amp; Secret Linter (<code>01-rfc-readability-and-structure-linter.ts</code>)</h4>
<p>Before any teammate is asked to spend 10 minutes reading an RFC, this linter enforces eight objective quality rules: valid metadata &amp; deadline, at least 2 external reviewers, all 8 required sections (including <code>Non-Goals</code> and <code>Failure Modes, Security &amp; Rollback Plan</code>), concise <code>TL;DR &le; 90 words</code>, at least 2 balanced alternatives (both <code>Good, because</code> and <code>Bad, because</code>), zero vague <code>TBD</code> placeholders inside <code>Proposed Design</code>, numbered <code>[Q1]</code>..<code>[Q3]</code> prompts, mandatory <code>resulting_adr</code> once decided, and zero leaked credentials or <strong>IETF RFC 1918 private network IP ranges (<code>10.x</code>, <code>172.16–31.x</code> including Docker Compose subnets, <code>192.168.x</code></strong> — an IETF networking standard, distinct from internal Engineering RFCs like <code>RFC-0007</code>). Below is the core engine inside <code>auditRfcFile</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Core rules inside chay/swarch-2-5-rfc/01-rfc-readability-and-structure-linter.ts</span>
const SECRET_PATTERNS: Array&lt;{ name: string; re: RegExp }&gt; = [
  { name: 'Database URI with password', re: /postgres(?:ql)?:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/i },
  { name: 'API secret key pattern', re: /&#92;bsk-(?:live|test|proj)-[A-Za-z0-9]{10,}&#92;b/ },
  {
    name: 'Private IETF RFC 1918 IP address',
    re: /&#92;b(?:10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|172&#92;.(?:1[6-9]|2&#92;d|3[01])&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/,
  },
];

export function auditRfcFile(filePath: string): RfcAuditReport {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const issues: string[] = [];
  // Rule 1-2: metadata, review_deadline, decision_target, &gt;= 2 non-author reviewers, 8 required sections
  // Rule 3: concise TL;DR (&lt;= 90 words)
  const tldrWords = countWords(extractSection(body, 'TL;DR') ?? '');
  if (tldrWords &gt; MAX_TLDR_WORDS) issues.push(&#96;Rule 3 [Readability]: TL;DR is &#36;{tldrWords} words (limit 90...)&#96;);
  // Rule 4: &gt;= 2 alternatives, each stating both "Good, because" and "Bad, because"
  const optionBlocks = (extractSection(body, 'Alternatives Considered') ?? '').split(/^###&#92;s+/m).slice(1);
  for (const block of optionBlocks) {
    if (!/Good,&#92;s*because/i.test(block) || !/Bad,&#92;s*because/i.test(block)) {
      issues.push(&#96;Rule 4 [Trade-offs]: Option "&#36;{block.split('&#92;n')[0].trim()}" must state both "Good, because" and "Bad, because"&#96;);
    }
  }
  // Rule 5-7: no TBD in Proposed Design, numbered [Q1]..[Qn], resulting_adr required once accepted/rejected
  if (/&#92;bTBD&#92;b|&#92;bTODO&#92;b/i.test(extractSection(body, 'Proposed Design') ?? '')) issues.push('Rule 5 [Clarity]: ...');
  if ((status === 'accepted' || status === 'rejected') &amp;&amp; (!resultingAdr || resultingAdr === 'pending')) {
    issues.push(&#96;Rule 7 [Traceability]: status is "&#36;{status}" but resulting_adr is missing or still "pending"&#96;);
  }
  // Rule 8: block DB passwords, API keys, and IETF RFC 1918 private IPs (10/8, 172.16/12, 192.168/16)
  for (const pat of SECRET_PATTERNS) {
    if (pat.re.test(raw)) issues.push(&#96;Rule 8 [Security]: detected potential &#36;{pat.name} inside RFC document&#96;);
  }
  return { /* id, status, totalWords, estimatedReadMinutes: Math.ceil(totalWords / 180), issues */ };
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Run from the repository root (Node 22.18+ / 23.6+ / 26+)</span>
node chay/swarch-2-5-rfc/01-rfc-readability-and-structure-linter.ts</code></pre>

<div class="out">=== RFC Readability &amp; Structure Audit: bad-rfcs ===
RFC-0099 | status=accepted | 181 words (~2 min) | TL;DR=102w | Q=0 | ADR=(none)
  FAIL (15 issues):
    - Rule 1 [Metadata]: missing review_deadline (async review needs a timebox)
    - Rule 1 [Metadata]: missing decision_target
    - Rule 1 [Reviewers]: need at least 2 reviewers other than author (0 found)
    - Rule 2 [Structure]: missing required section "## Non-Goals"
    - Rule 2 [Structure]: missing required section "## Failure Modes, Security &amp; Rollback Plan"
    - Rule 2 [Structure]: missing required section "## Open Questions"
    - Rule 3 [Readability]: TL;DR is 102 words (limit 90 so readers grasp the core in &lt; 1 min)
    - Rule 4 [Trade-offs]: Alternatives Considered has 1 option(s) (minimum 2 required)
    - Rule 4 [Trade-offs]: Option "Option A: Kafka + TimescaleDB" must state both "Good, because" and "Bad, because"
    - Rule 5 [Clarity]: Proposed Design contains vague TBD/TODO placeholders — move unknowns into Open Questions
    - Rule 6 [Review Focus]: Open Questions must include at least one numbered prompt ([Q1], [Q2]...)
    - Rule 7 [Traceability]: status is "accepted" but resulting_adr is missing or still "pending"
    - Rule 8 [Security]: detected potential Database URI with password inside RFC document
    - Rule 8 [Security]: detected potential API secret key pattern inside RFC document
    - Rule 8 [Security]: detected potential Private IETF RFC 1918 IP address inside RFC document
Summary (bad-rfcs): 1 RFC(s), 15 total issue(s)

=== RFC Readability &amp; Structure Audit: labflow-rfcs/rfcs ===
RFC-0005 | status=rejected | 299 words (~2 min) | TL;DR=42w | Q=1 | ADR=docs/adr/20260910-split-into-six-microservices.md
  PASS (0 issues)
RFC-0006 | status=accepted | 345 words (~2 min) | TL;DR=37w | Q=1 | ADR=docs/adr/20260815-async-redis-ai-safety-queue.md
  PASS (0 issues)
RFC-0007 | status=in-review | 850 words (~5 min) | TL;DR=63w | Q=3 | ADR=pending
  PASS (0 issues)
Summary (labflow-rfcs/rfcs): 3 RFC(s), 0 total issue(s)</div>

<p>Notice what just happened: instead of a senior engineer wasting 15 minutes manually telling a teammate "hey, you forgot Non-Goals, you pasted a database password, and your TL;DR is a wall of text," CI catches all <strong>15 issues</strong> on <code>RFC-0099</code> in milliseconds, while all three LabFlow RFCs (<code>RFC-0005</code> rejected, <code>RFC-0006</code> accepted, <code>RFC-0007</code> in-review at ~5 min read) pass cleanly.</p>

<h4>Demo 2 — Design Review Triage, Bikeshedding Detector &amp; Auto-Agenda Generator (<code>02-design-review-triage-and-readiness.ts</code>)</h4>
<p>Before booking a live review call, feed the async review comment JSON into Demo 2. It tallies severity tags, verifies required role sign-offs, flags bikeshedding whenever there are at least 4 comments and <code>[NIT]</code> comments reach &ge; 50%, flags combative phrasing, builds a tight agenda containing <em>only</em> unresolved <code>[BLOCKER]</code> and <code>[QUESTION]</code> items — and tells you straight out to <strong>cancel the meeting</strong> when async review already settled everything:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Core triage &amp; bikeshedding detector inside chay/swarch-2-5-rfc/02-design-review-triage-and-readiness.ts</span>
const COMBATIVE_PATTERNS = [/why would anyone/i, /obviously wrong/i, /nobody does that/i, /this is terrible/i, /makes no sense/i];

export function triageReview(bundle: ReviewBundle): TriageResult {
  // Count open/resolved comments per severity &amp; flag combative phrasing
  for (const c of bundle.comments) {
    counts[c.severity][c.status]++;
    if (COMBATIVE_PATTERNS.some((re) =&gt; re.test(c.text))) combativeCommentIds.push(c.id);
  }
  const approvedRoles = new Set(bundle.signoffs.filter((s) =&gt; s.approved).map((s) =&gt; s.role));
  const missingSignoffRoles = bundle.requiredRoles.filter((r) =&gt; !approvedRoles.has(r));

  // Bikeshedding formula: warn when &gt;= 4 comments exist and &gt;= 50% are [NIT]
  const totalComments = bundle.comments.length;
  const totalNits = counts.NIT.open + counts.NIT.resolved;
  const nitRatioPercent = totalComments === 0 ? 0 : Math.round((totalNits / totalComments) * 100);
  const bikesheddingWarning = totalComments &gt;= 4 &amp;&amp; nitRatioPercent &gt;= 50;

  // Decision Gate: BLOCKED -&gt; MEETING_NEEDED -&gt; SKIP_MEETING_READY_FOR_DECISION
  const decisionGate =
    counts.BLOCKER.open &gt; 0
      ? 'BLOCKED'
      : counts.QUESTION.open &gt; 0 || missingSignoffRoles.length &gt; 0
        ? 'MEETING_NEEDED'
        : 'SKIP_MEETING_READY_FOR_DECISION';
  return { rfcId: bundle.rfcId, counts, missingSignoffRoles, bikesheddingWarning, nitRatioPercent, combativeCommentIds, decisionGate, agendaItems };
}</code></pre>

<pre><code class="language-bash">node chay/swarch-2-5-rfc/02-design-review-triage-and-readiness.ts</code></pre>

<div class="out">=== Design Review Triage: RFC-0099 (RFC-0099-comments.json) ===
Comments: BLOCKER(open=2, resolved=0) | QUESTION(open=0, resolved=0) | SUGGESTION(open=1, resolved=0) | NIT(open=4, resolved=0)
Missing required sign-offs: Backend, VPS Ops, Security
WARNING [Bikeshedding]: 57% of comments are [NIT] — park style nits async, focus live time on blockers.
WARNING [Tone Check]: combative phrasing detected in B-03 — reframe as concrete failure/trade-off questions.
Decision Gate: BLOCKED
Generated Sync Agenda (30 min = 5m silent read + 20m unresolved threads + 5m wrap-up):
  - (10m) B-01 [BLOCKER] @lan-ops (VPS Ops): [Proposed Design] Kafka + TimescaleDB + 4 microservices will OOM our single 6 GB RAM VPS immedia...
  - (10m) B-02 [BLOCKER] @an-sec (Security): [Context &amp; Problem Statement] The RFC literally contains a hardcoded PostgreSQL password and internal IP 10....
  - (0m live) Parked 4 open [NIT] comment(s) to async PR threads.

=== Design Review Triage: RFC-0007 (RFC-0007-comments.json) ===
Comments: BLOCKER(open=0, resolved=1) | QUESTION(open=1, resolved=1) | SUGGESTION(open=0, resolved=1) | NIT(open=1, resolved=0)
Missing required sign-offs: IoT Firmware
Decision Gate: MEETING_NEEDED
Generated Sync Agenda (18 min = 5m silent read + 8m unresolved threads + 5m wrap-up):
  - (8m) C-03 [QUESTION] @hoa-iot (IoT Firmware): [Proposed Design / Q1] ESP32 SRAM can easily buffer 6 readings (30s) in a JSON array (~1.2 KB). Shoul...
  - (0m live) Parked 1 open [NIT] comment(s) to async PR threads.

=== Design Review Triage: RFC-0006 (RFC-0006-comments.json) ===
Comments: BLOCKER(open=0, resolved=1) | QUESTION(open=0, resolved=1) | SUGGESTION(open=0, resolved=1) | NIT(open=0, resolved=0)
Missing required sign-offs: none (all roles signed off)
Decision Gate: SKIP_MEETING_READY_FOR_DECISION
Recommendation: CANCEL sync meeting — 0 open blockers, 0 open questions, all roles signed off. Proceed to ADR.</div>

<p>Read all three outcomes side by side: <code>RFC-0099</code> is <code>BLOCKED</code> with both a bikeshedding alert (57% <code>[NIT]</code>) and a tone-check warning on combative comment <code>B-03</code>; <code>RFC-0007</code> needs only a razor-sharp <strong>18-minute</strong> sync focused on one open firmware question (<code>C-03 / Q1</code>) while parking <code>C-05 [NIT]</code> async; and <code>RFC-0006</code> cancels the meeting altogether and jumps straight to <code>docs/adr/20260815-async-redis-ai-safety-queue.md</code>.</p>

<h4>Demo 3 — Automated CI Governance Test Suite (<code>03-rfc-governance-ci.test.ts</code>)</h4>
<p>Using Node’s built-in <code>node:test</code> runner (zero extra dependencies), we lock all five RFC governance rules into CI (early fitness-function mindset leading into <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>). Notice a crucial CI engineering detail in Gate 5: regenerating <code>labflow-rfcs/rfcs/README.md</code> lives in a separate script (<code>node chay/swarch-2-5-rfc/generate-rfc-index.ts</code>), while Gate 5 inside <code>node --test</code> is <strong>strictly read-only</strong> — it reads the committed <code>README.md</code> from disk and asserts both exact content equality and its SHA-256 digest against <code>renderRfcIndex(goodDir)</code> so CI fails immediately if someone updates an RFC without refreshing the index:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Core gates inside chay/swarch-2-5-rfc/03-rfc-governance-ci.test.ts</span>
test('Gate 1: Every LabFlow RFC passes structure, TL;DR, Non-Goals, trade-off and secret checks', () =&gt; {
  const reports = auditRfcDirectory(goodDir);
  assert.equal(reports.length, 3);
  for (const r of reports) assert.deepEqual(r.issues, [], &#96;&#36;{r.id}: &#36;{r.issues.join('; ')}&#96;);
});

test('Gate 3: Decision Gate blocks approval on open BLOCKERs and flags bikeshedding + combative tone', () =&gt; {
  const badTriage = triageReview(JSON.parse(fs.readFileSync(path.join(badDir, 'RFC-0099-comments.json'), 'utf8')));
  assert.equal(badTriage.decisionGate, 'BLOCKED');
  assert.equal(badTriage.bikesheddingWarning, true);
  assert.deepEqual(badTriage.combativeCommentIds, ['B-03']);
});

test('Gate 5: Committed RFC index README matches expected content and SHA-256 digest (no drift)', () =&gt; {
  const expected = renderRfcIndex(goodDir); // pure computation — never overwrites disk in CI
  const actual = fs.readFileSync(path.join(goodDir, 'README.md'), 'utf8');
  const actualDigest = crypto.createHash('sha256').update(actual).digest('hex').slice(0, 12);
  assert.equal(actual, expected.content, 'README.md drifted — run generate-rfc-index.ts');
  assert.equal(actualDigest, expected.sha256Short);
});</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Refresh the index only when adding/editing an RFC:</span>
<span class="tok-comment"># node chay/swarch-2-5-rfc/generate-rfc-index.ts</span>
node --test chay/swarch-2-5-rfc/03-rfc-governance-ci.test.ts</code></pre>

<div class="out">Verified labflow-rfcs/rfcs/README.md | rows=3 | sha256=5dc4bd964ef5
✔ Gate 1: Every LabFlow RFC passes structure, TL;DR, Non-Goals, trade-off and secret checks (4.080375ms)
✔ Gate 2: Bad RFC fixture is caught for missing Non-Goals, missing Rollback, bloated TL;DR and secret leaks (0.357791ms)
✔ Gate 3: Decision Gate blocks approval on open BLOCKERs and flags bikeshedding + combative tone (0.514583ms)
✔ Gate 4: Fully resolved async review recommends SKIP_MEETING_READY_FOR_DECISION and links to ADR (0.298667ms)
✔ Gate 5: Committed RFC index README matches expected content and SHA-256 digest (no drift) (1.352125ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 102.159583</div>

<h4>Demo 4 — Pure Java 21 Equivalent &amp; "On the Spring Boot Side"</h4>
<p>If your OJT project at FPT Software or backend team runs Java 21 + Spring Boot, you do not need Node.js in your CI pipeline just to lint RFCs. Here is the core of our pure-JDK 21 auditor (<code>chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</code>) using Java 21 <code>record</code> types, <code>java.nio.file</code>, and SHA-256 hashing. <em>Scope comparison with Demo 1:</em> this compact Java 21 starter intentionally enforces the four highest-severity CI gates — all 8 required section headings (3 missing on <code>RFC-0099</code>), numbered <code>[Q1]</code> prompts (1), mandatory <code>resulting_adr</code> on decided RFCs (1), and all 3 secret / IETF RFC 1918 private IP patterns including Docker’s <code>172.16–31.x</code> subnet (3) — totaling <strong>8 violations</strong> on <code>RFC-0099</code>, whereas Demo 1 additionally checks frontmatter deadlines/reviewers (+3), TL;DR word cap (+1), balanced alternatives (+2), and <code>TBD</code> placeholders (+1) for 15 total issues:</p>

<pre><code class="language-java"><span class="tok-comment">// Core audit logic inside chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</span>
private static final Pattern PRIVATE_IP = Pattern.compile(
    "&#92;&#92;b(?:10&#92;&#92;.&#92;&#92;d{1,3}&#92;&#92;.&#92;&#92;d{1,3}&#92;&#92;.&#92;&#92;d{1,3}|172&#92;&#92;.(?:1[6-9]|2&#92;&#92;d|3[01])&#92;&#92;.&#92;&#92;d{1,3}&#92;&#92;.&#92;&#92;d{1,3}|192&#92;&#92;.168&#92;&#92;.&#92;&#92;d{1,3}&#92;&#92;.&#92;&#92;d{1,3})&#92;&#92;b"
);

public static AuditSummary auditDirectory(Path dir) throws Exception {
    // Sort RFC-XXXX*.md deterministically and feed every file into SHA-256
    for (Path file : files) {
        String content = Files.readString(file, StandardCharsets.UTF_8);
        for (String heading : REQUIRED_HEADINGS) {
            if (!content.contains(heading)) violations.add(name + ": missing required section '" + heading + "'");
        }
        if (!QUESTION_TAG.matcher(content).find()) violations.add(name + ": missing numbered Open Questions ([Q1], [Q2]...)");
        if (("accepted".equals(status) || "rejected".equals(status)) &amp;&amp; (adr.isEmpty() || "pending".equals(adr))) {
            violations.add(name + ": decided RFC (status=" + status + ") must link to a resulting_adr");
        }
        if (DB_SECRET.matcher(content).find()) violations.add(name + ": potential database credential leaked inside RFC");
        if (API_KEY.matcher(content).find()) violations.add(name + ": potential API secret key leaked inside RFC");
        if (PRIVATE_IP.matcher(content).find()) violations.add(name + ": internal IETF RFC 1918 private IP address leaked inside RFC");
    }
    return new AuditSummary(files.size(), violations, hexShortSha256);
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Run with JDK 21 (single-file source launch, no Maven/Gradle needed)</span>
java chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</code></pre>

<div class="out">=== Java 21 RFC Readiness Audit: bad-rfcs ===
Files checked: 1 | SHA-256: 64252cd58bce
Status: FAIL (8 violations)
  - RFC-0099-bad-proposal.md: missing required section '## Non-Goals'
  - RFC-0099-bad-proposal.md: missing required section '## Failure Modes, Security &amp; Rollback Plan'
  - RFC-0099-bad-proposal.md: missing required section '## Open Questions'
  - RFC-0099-bad-proposal.md: missing numbered Open Questions ([Q1], [Q2]...)
  - RFC-0099-bad-proposal.md: decided RFC (status=accepted) must link to a resulting_adr
  - RFC-0099-bad-proposal.md: potential database credential leaked inside RFC
  - RFC-0099-bad-proposal.md: potential API secret key leaked inside RFC
  - RFC-0099-bad-proposal.md: internal IETF RFC 1918 private IP address leaked inside RFC

=== Java 21 RFC Readiness Audit: labflow-rfcs/rfcs ===
Files checked: 3 | SHA-256: 4e51fd71cc99
Status: PASS (0 violations)</div>

<p><strong>On the Spring Boot side:</strong> inside a real Maven/Gradle Spring Boot repository, you wire that exact <code>JavaRfcReadinessAuditor.auditDirectory(Path)</code> method into a JUnit 5 test so <code>mvn test</code> fails any pull request that introduces a broken or secret-leaking RFC. <em>Important Java compilation note:</em> single-file launch (<code>java chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</code>) runs directly on JDK 21 without a <code>package</code> declaration, but when copying that file into <code>src/test/java/com/labflow/architecture/</code> in Maven/Gradle you <strong>must rename it to <code>JavaRfcReadinessAuditor.java</code></strong> (matching <code>public class JavaRfcReadinessAuditor</code>) <strong>and add <code>package com.labflow.architecture;</code> at line 1</strong> — otherwise <code>javac</code> will fail to compile because Java (JLS &sect;7.5) forbids a packaged class from importing or accessing classes in the unnamed package:</p>

<pre><code class="language-java"><span class="tok-comment">// src/test/java/com/labflow/architecture/RfcGovernanceTest.java</span>
<span class="tok-comment">// Illustrative JUnit 5 test (not executed here — requires a Maven/Gradle Spring Boot project;</span>
<span class="tok-comment">// the underlying JavaRfcReadinessAuditor.auditDirectory logic ran live in Demo 4 above).</span>
<span class="tok-comment">// Setup: copy 04-JavaRfcReadinessAuditor.java -&gt; src/test/java/com/labflow/architecture/JavaRfcReadinessAuditor.java</span>
<span class="tok-comment">//        and add 'package com.labflow.architecture;' at the top so javac compiles cleanly.</span>
package com.labflow.architecture;

import org.junit.jupiter.api.Test;
import java.nio.file.Path;
import static org.assertj.core.api.Assertions.assertThat;

class RfcGovernanceTest {

    @Test
    void allRfcsMustPassStructureTraceabilityAndSecretChecks() throws Exception {
        Path rfcDir = Path.of("docs", "rfcs");
        var summary = JavaRfcReadinessAuditor.auditDirectory(rfcDir);

        assertThat(summary.filesChecked())
            .as("Expected at least one RFC in docs/rfcs")
            .isGreaterThan(0);
        assertThat(summary.violations())
            .as("RFC governance violations found (SHA-256=%s)", summary.sha256Short())
            .isEmpty();
    }
}</code></pre>

<h3>6. Trade-offs of an RFC process and ADR-0017 for LabFlow AI</h3>
<p>Architecture is always about trade-offs — including the process you choose to govern architecture itself:</p>

<table>
<thead>
  <tr>
    <th>What You Gain</th>
    <th>What You Pay</th>
    <th>When NOT to Write an RFC</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>Catches fatal blind spots (RAM exhaustion, <code>concurrency:</code> race conditions, R2 sandbox leaks) on paper for near-zero cost.</td>
    <td>2–4 hours of writing and a 48–72 hour async wait before heavy coding starts.</td>
    <td><strong>Two-way door changes:</strong> small bug fixes, internal refactoring inside one module, or UI tweaks reversible in one PR.</td>
  </tr>
  <tr>
    <td>Gives quiet thinkers, remote teammates, and non-native English speakers fair time to write sharp feedback.</td>
    <td>Requires discipline from reviewers to read before deadlines and tag severities honestly.</td>
    <td><strong>True production emergencies (P0 outage):</strong> mitigate the outage first, write a postmortem + follow-up RFC/ADR afterwards.</td>
  </tr>
  <tr>
    <td>Leaves a clean audit trail feeding directly into ADRs (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3</a>) and thesis/interview stories.</td>
    <td>If poorly facilitated, can degenerate into slow committee politics or bikeshedding.</td>
    <td><strong>Throwaway 1-day prototypes / hackathons:</strong> code a quick spike to learn first, then write the RFC backed by real spike data.</td>
  </tr>
</tbody>
</table>

<p>Continuing our append-only MADR 4.0 ledger from <code>ADR-0016</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Lesson 2.4</a>), we close Chapter 2’s documentation decisions with <strong><code>ADR-0017</code></strong>:</p>

<pre><code class="language-text"><span class="tok-comment"># docs/adr/20261202-adopt-lightweight-rfc-and-design-review-process.md (ADR-0017)</span>
---
id: ADR-0017
status: accepted
date: 2026-12-02
decision-makers: [labflow-squad]
---

# Adopt Lightweight Async-First RFCs and Severity-Tagged Design Reviews

## Context and Problem Statement
LabFlow AI now has C4 diagrams in Structurizr DSL (ADR-0013, ADR-0014), MADR 4.0 decision
records (ADR-0015), and an arc42 skeleton (ADR-0016). However, we lacked a lightweight way
to debate hard-to-reverse changes BEFORE coding, leading either to long unfocused Discord
calls or silent assumptions that break our 6 GB VPS and sandbox rules.

## Decision Drivers
- One-way door changes (new infra, shared schema/API changes, cross-role flows, security/cost
  risks) must expose failure modes and rollback plans before heavy coding starts.
- Reviews must stay inclusive for quiet thinkers and remote teammates (async-first 48-72h)
  while keeping RFC reading time under ~10 minutes.
- Mechanical structure, secret/IP hygiene, and RFC-to-ADR links must be verifiable in CI,
  while small two-way door PRs must skip the RFC queue to prevent bureaucracy.

## Considered Options
- Option 1: Lightweight Git-based RFCs (2-5 pages, 48-72h async review, severity tags,
  optional 30m sync review only for unresolved [BLOCKER]/[QUESTION] threads) + CI linter.
- Option 2: Ad-hoc verbal meetings on Discord/Slack with no written proposal.
- Option 3: Mandatory formal RFC committee for every feature ticket regardless of size.

## Decision Outcome
Chosen option: **Option 1**, triggered strictly for one-way door changes (new infra,
shared schema/API changes, cross-role flows, or security/cost risks). Every decided RFC
MUST link to its resulting ADR and freeze once closed.

### Consequences
- Good, because hidden assumptions and secret leaks are caught before coding starts, and
  meetings are skipped whenever async sign-off reaches zero open blockers/questions.
- Bad, because one-way door features incur a 48-72h review window before merging code.
- Neutral, because small two-way door PRs bypass RFCs entirely to avoid bureaucracy.

### Confirmation
Verified on every Pull Request by &#96;node --test chay/swarch-2-5-rfc/03-rfc-governance-ci.test.ts&#96;
(5/5 CI gates green, including read-only SHA-256 drift verification of &#96;labflow-rfcs/rfcs/README.md&#96;)
and &#96;java chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java&#96; (0 violations).

## Pros and Cons of the Options

### Option 1: Lightweight Git-based RFCs + Async-First Severity-Tagged Review + CI Linter
- Good, because inverted-pyramid RFCs (TL;DR &lt;= 90 words, Non-Goals, Rollback, numbered [Q1]..[Qn])
  catch blind spots and secret leaks early and feed directly into immutable MADR entries.
- Good, because severity tags and the bikeshedding detector cancel unnecessary live calls when
  async review reaches zero open blockers and questions.
- Bad, because authors invest 2-4 hours upfront and wait 48-72h for async feedback before
  merging one-way door changes.

### Option 2: Ad-hoc verbal meetings on Discord/Slack with no written proposal
- Good, because teams can start coding immediately with zero upfront writing time.
- Bad, because spoken assumptions vanish by Friday, loud voices dominate quiet specialists
  (HiPPO effect), and CI cannot verify rollback plans, secret hygiene, or ADR links.

### Option 3: Mandatory formal RFC committee for every feature ticket regardless of size
- Good, because every change receives formal multi-role oversight before code is written.
- Bad, because forcing full RFCs on small two-way door PRs causes severe RFC fatigue, stalls
  delivery, and encourages rubber-stamp approval after coding is already done.</code></pre>

<h3>7. How companies actually run RFCs and design reviews</h3>
<ul>
  <li><strong>Big-tech &amp; open-source patterns (real public practices):</strong> Many large engineering organizations separate lightweight design proposals from permanent docs — for example, Google’s engineering design docs focus on crisp trade-offs and context before coding, Amazon popularized structured written narratives with a <strong>silent reading block</strong> at the start of review meetings so everyone actually reads before talking, and open-source ecosystems like <strong>Rust</strong>, <strong>React</strong>, and <strong>Vue</strong> run public GitHub RFC repositories where proposals are debated via Pull Request threads before merging into the roadmap.</li>
  <li><strong>During OJT at FPT Software or outsourcing companies:</strong> Clients often request formal Excel Basic Design / Detailed Design (BD/DD) or Q&amp;A / Change Request sheets (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-5-qa-cr">Agile Teamwork 9.5</a>). Even when a client does not ask for an RFC, writing a clean <strong>1-page Mini-RFC</strong> in plain English (TL;DR, Non-Goals, 2 Options, Risk/Rollback, 2 Open Questions) and sending it to your Tech Lead or BrSE 24 hours before touching a critical module makes you stand out immediately as a disciplined engineer rather than a "code first, ask later" intern.</li>
  <li><strong>In FPTU SWP391 / SEP490 group projects:</strong> Instead of 3-hour late-night Discord calls where nobody remembers what was agreed by Friday, put a 2-page <code>RFC-XXXX.md</code> in a GitHub PR, require 2 teammates to comment with <code>[BLOCKER]</code> / <code>[QUESTION]</code> / <code>[NIT]</code> within 24 hours, and only hop on a 20-minute call for unresolved threads. You also get ready-made evidence when presenting to your thesis committee (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-3-giao-tiep">Lesson 12.3</a>).</li>
  <li><strong>Bridge to later chapters:</strong> In <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Lab 2.6</a>, you will assemble C4, MADR, arc42, and an RFC together for Milestone 2. Later, <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Chapter 11 (ATAM)</a> shows how to run a structured multi-stakeholder architecture evaluation for major systems, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Lesson 12.2</a> covers the Advice Process for decision authority.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "How is an RFC different from an ADR and from a university SRS/SDS document?"</strong>
    <ul>
      <li><em>Model answer:</em> An <strong>RFC</strong> is a short, pre-coding proposal inviting critique on options, risks, and open questions before irreversible work starts; it freezes once decided. An <strong>ADR</strong> records the concise, immutable final ruling (what we chose, what we rejected, why) after the decision. Living system documentation like <strong>arc42</strong> (or a continuously updated SDS) describes how the system actually works today.</li>
      <li><em>Follow-up "why" probe:</em> "Why not just keep editing the RFC forever so it stays up to date with code?" &rarr; Because an RFC captures the historical debate and alternatives at one point in time; mutating it erases history while still making a poor current-state reference compared to arc42/C4.</li>
      <li><em>Common mistake:</em> Treating RFC and ADR as synonyms, or claiming an RFC is a 40-page waterfall specification written before a project begins.</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 years — "Nobody reads our team’s 12-page design docs. How would you redesign the format and process so people actually read and review them?"</strong>
    <ul>
      <li><em>Model answer:</em> Switch to the <strong>inverted pyramid</strong>: put a &le; 90-word TL;DR, explicit <code>Non-Goals</code>, and numbered role-tagged <code>Open Questions</code> (<code>[Q1]</code>, <code>[Q2]</code>) in a 2–5 page doc. Run a 48–72h <strong>async-first review</strong> with severity tags (<code>[BLOCKER]</code>, <code>[QUESTION]</code>, <code>[SUGGESTION]</code>, <code>[NIT]</code>), cancel the live call if zero blockers/questions remain, or start a 30-minute call with 5 minutes of silent reading focused strictly on unresolved blockers.</li>
      <li><em>Follow-up "why" probe:</em> "Which two sections do you refuse to cut even if the author is in a hurry?" &rarr; <code>Non-Goals</code> plus <code>Failure Modes &amp; Rollback</code>: Non-Goals stops scope creep in review, and Rollback protects production when assumptions fail.</li>
      <li><em>Common mistake:</em> Suggesting "make the review meeting mandatory for 90 minutes and present 30 slides" — which makes reviewers tune out even faster.</li>
    </ul>
  </li>
  <li><strong>Mid / Senior (2–3+ years) — "During a design review, two senior engineers are arguing passionately about Kafka vs Redis Stream and the tone is getting heated. How do you handle it?"</strong>
    <ul>
      <li><em>Model answer:</em> Reframe the debate around measurable constraints and failure scenarios rather than tool preferences ("On our 6 GB VPS at 8 req/s steady and 80 req/s burst, what exact failure mode breaks Redis Stream?"). Park any <code>[NIT]</code> comments async. If the core disagreement depends on an unknown number, assign a <strong>time-boxed 1-day spike</strong> to measure reality; if it is a pure trade-off preference, have the Decider apply <strong>Disagree and Commit</strong> with an explicit numeric trigger in the ADR for when to revisit.</li>
      <li><em>Follow-up "why" probe:</em> "What if one of the two engineers is your manager (HiPPO effect)?" &rarr; Ask everyone to log assumptions and risks in writing before live discussion, and compare options against the pre-agreed Quality Attribute Scenarios rather than seniority.</li>
      <li><em>Common mistake:</em> Saying "we keep voting or extending the meeting until 100% consensus is reached" — endless consensus stalls delivery and rewards whoever talks longest.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "When do you explicitly tell your team NOT to write an RFC, and how do you know if your RFC process has become bureaucracy?"</strong>
    <ul>
      <li><em>Model answer:</em> Skip RFCs for <strong>two-way door</strong> changes (local refactors, small features reversible in one PR), P0 incident mitigations, and throwaway learning spikes. Warning signs of RFC bureaucracy include: authors writing RFCs <em>after</em> coding just to tick a box, PRs waiting weeks with zero comments, or reviews dominated by <code>[NIT]</code> bikeshedding while production outages still come from missed failure modes.</li>
      <li><em>Follow-up "why" probe:</em> "How would you fix an RFC culture that has turned hostile or performative?" &rarr; Model vulnerability as Tech Lead by putting your own early draft RFC up for critique, publicly thanking reviewers who catch your blind spots, enforcing severity tags, and capping review windows at 48–72 hours.</li>
      <li><em>Common mistake:</em> Claiming "more documentation is always better" without recognizing the cost of review latency and RFC fatigue.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-2-5-rfc/01-rfc-readability-and-structure-linter.ts</code> and <code>node chay/swarch-2-5-rfc/02-design-review-triage-and-readiness.ts</code> to see all 15 structural/security issues and the 57% bikeshedding warning on <code>RFC-0099</code> versus the clean <code>labflow-rfcs/</code> corpus.</li>
  <li>Fix <code>chay/swarch-2-5-rfc/bad-rfcs/RFC-0099-bad-proposal.md</code> (or copy it to a new file <code>RFC-0008-...md</code> inside <code>labflow-rfcs/rfcs/</code>) so all 15 Demo 1 checks turn green: in frontmatter, add <code>review_deadline</code>, <code>decision_target</code>, at least 2 <code>reviewers</code> other than <code>@dev-new</code>, and either set a real <code>resulting_adr</code> path or change <code>status</code> from <code>accepted</code> to <code>in-review</code> with <code>resulting_adr: pending</code>; remove the leaked DB password, API key, and IETF RFC 1918 private IP; shorten <code>TL;DR</code> to &le; 90 words; remove the vague <code>TBD</code> from <code>## Proposed Design</code>; add <code>## Non-Goals</code>; add a <code>Bad, because</code> line to <code>Option A</code> plus a second balanced alternative (with both <code>Good, because</code> and <code>Bad, because</code>); add <code>## Failure Modes, Security &amp; Rollback Plan</code> (with an explicit rollback strategy); and add <code>## Open Questions</code> with numbered <code>[Q1]</code>/<code>[Q2]</code> prompts. Re-run Demo 1 until it reports <code>PASS (0 issues)</code>.</li>
  <li>Open <code>chay/swarch-2-5-rfc/labflow-rfcs/reviews/RFC-0007-comments.json</code>, resolve comment <code>C-03</code> (set <code>"status": "resolved"</code> and add a 1-sentence resolution confirming the 1..10 reading JSON array) and mark <code>@hoa-iot</code> as <code>"approved": true</code>. Re-run Demo 2 and watch <code>RFC-0007</code> flip automatically from <code>MEETING_NEEDED</code> to <code>SKIP_MEETING_READY_FOR_DECISION</code> (even while <code>C-05 [NIT]</code> remains open!).</li>
  <li>Revert your edits to the fixture files (and delete <code>labflow-rfcs/rfcs/RFC-0008-...md</code> if you created a copy there, so Gate 1’s 3-RFC fixture check and Gate 5’s read-only <code>README.md</code> drift check match the committed corpus) and run <code>node --test chay/swarch-2-5-rfc/03-rfc-governance-ci.test.ts</code> and <code>java chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</code> to verify all 5 CI gates and the Java 21 auditor pass green.</li>
</ol>
<p><strong>Done when:</strong> Your repaired RFC passes Demo 1 with <code>0 issues</code>, Demo 2 flips <code>RFC-0007</code> to <code>SKIP_MEETING_READY_FOR_DECISION</code> after resolving <code>C-03</code> + IoT sign-off, and Demo 3 reports <code>pass 5 / fail 0</code> after restoring fixtures.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Engineering RFC (Request for Comments)</span><span class="v">A concise, pre-coding design proposal inviting structured critique on options, risks, and open questions before irreversible work begins.</span></div>
  <div class="kv"><span class="k">One-Way Door vs Two-Way Door</span><span class="v">Decision filter: write RFCs for hard-to-reverse choices (one-way doors), skip them for cheap reversible changes (two-way doors).</span></div>
  <div class="kv"><span class="k">Non-Goals</span><span class="v">Explicit list of features and problems intentionally out of scope — the strongest defense against scope creep during design reviews.</span></div>
  <div class="kv"><span class="k">Async-First Review</span><span class="v">Collecting written feedback over 48–72 hours before meeting, so live time is spent strictly on unresolved blockers — or cancelled completely.</span></div>
  <div class="kv"><span class="k">Comment Severity Tags</span><span class="v">Prefixes (<code>[BLOCKER]</code>, <code>[QUESTION]</code>, <code>[SUGGESTION]</code>, <code>[NIT]</code>) separating approval-blocking risks from minor style preferences.</span></div>
  <div class="kv"><span class="k">Bikeshedding</span><span class="v">Spending disproportionate review time debating trivial details (like naming or formatting) while overlooking major architectural risks.</span></div>
  <div class="kv"><span class="k">HiPPO (Highest Paid Person’s Opinion)</span><span class="v">Anti-pattern where the most senior voice overrides evidence and silences specialists who spotted real flaws.</span></div>
  <div class="kv"><span class="k">Time-Boxed Spike</span><span class="v">A short, strictly bounded experiment (e.g., 4–8 hours) run to collect real data and break a deadlocked design debate.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Four distinct artifacts, zero overlap:</strong> <strong>RFC</strong> debates a proposal <em>before</em> coding (and freezes after decision), <strong>ADR</strong> logs the immutable ruling, <strong>arc42 + C4</strong> maintain the living current-state map, and <strong>IETF RFCs</strong> are external internet standards.</li>
  <li><strong>Trigger RFCs selectively:</strong> Apply the One-Way Door test — write RFCs for hard-to-reverse boundaries, cross-role impacts, and failure/security/cost risks; skip them for small reversible PRs to avoid RFC fatigue.</li>
  <li><strong>Write for a 10-minute reader:</strong> Use the inverted pyramid — &le; 90-word TL;DR, explicit <code>Non-Goals</code>, &ge; 2 honest alternatives, concrete <code>Failure Modes, Security &amp; Rollback</code>, and numbered role-tagged <code>Open Questions</code>.</li>
  <li><strong>Run async-first reviews:</strong> Give 48–72h for written severity-tagged feedback; cancel the live meeting when 0 blockers and 0 open questions remain, or hold a tight 30-minute session starting with silent reading.</li>
  <li><strong>Ask to improve, not to win:</strong> Stand on the same side of the table as the author against weak assumptions; use the 5-lens question toolkit, park <code>[NIT]</code> comments async to kill bikeshedding, and break deadlocks with time-boxed spikes or Disagree &amp; Commit.</li>
  <li><strong>Automate mechanical checks in CI:</strong> Let Node.js/TypeScript or Java 21 scripts catch missing Non-Goals, missing Rollback plans, leaked credentials, bikeshedding spikes, and missing <code>RFC &rarr; ADR</code> links automatically.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official community hub for ADR &amp; MADR — where decided RFCs land permanently as immutable architectural decisions.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">The 12-section living documentation skeleton updated after an accepted RFC ships into production.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (c4model.com)</span><span class="lc-sub">Minimalist Context and Container diagrams that keep your RFC’s Proposed Design section scannable in seconds.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Team Topologies</span><span class="lc-sub">Patterns for team boundaries and cognitive load — helpful for deciding which roles must review cross-team RFCs.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F Curriculum</span><span class="lc-sub">Official software architecture certification foundation covering communication, documentation, and review practices.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:test, node:fs, node:crypto)</span><span class="lc-sub">Official reference for the built-in Node.js modules powering our zero-dependency RFC CI governance suite.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Đề xuất kiến trúc &amp; Buổi review thiết kế</span>
<h2>Viết RFC mà người ta đọc hết trong mười phút — và chạy buổi review để thiết kế tốt lên, không để thắng</h2>
<p class="lead">Qua <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4</a>, bạn đã dựng bộ sơ đồ C4 bằng Structurizr DSL, sổ quyết định MADR chỉ thêm và bộ khung 12 mục arc42 cho <strong>LabFlow AI</strong>. Những công cụ đó ghi lại hệ thống <em>hôm nay</em> trông ra sao và vì sao quá khứ chọn như vậy — nhưng chúng chưa trả lời một câu hỏi cực kỳ thực tế hằng ngày: <em>làm sao đề xuất một thay đổi kiến trúc nhiều rủi ro, lấy được góp ý thẳng thắn từ đồng đội bận rộn trước khi cắm đầu code ba tuần, và không biến buổi review thiết kế thành cuộc chiến bảo vệ cái tôi?</em> Bài này trang bị trọn vẹn quy trình <strong>RFC (Request for Comments — đề xuất kỹ thuật xin góp ý)</strong>: phân biệt rạch ròi RFC với ADR, arc42 và chuẩn IETF; cấu trúc một bản RFC người ta thật sự đọc từ đầu tới cuối; chạy buổi <strong>design review bất đồng bộ-trước (async-first)</strong>; đặt câu hỏi để lộ lỗ hổng thật thay vì tranh thắng thua; và tự động hoá kiểm soát chất lượng RFC lẫn độ sẵn sàng review bằng bốn demo chạy thật trên Node.js/TypeScript và Java 21.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork 5.3 — Tài liệu thiết kế và RFC</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork 4.2 — Viết nhận xét review có ích</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-3-nhan-review">Agile Teamwork 4.3 — Nhận góp ý cho tốt</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Dự án một mình 5 vai 5.7 — Report 4 SDS &amp; Design Review 3 mũ</a>: khái niệm nhập môn về RFC, phép lịch sự khi review code từng dòng trên Pull Request và bảng kiểm Report 4 SDS ở trường. Bài này KHÔNG dạy lại kỹ năng review dòng code PR — mà đi sâu ở tầm <strong>kiến trúc phần mềm: cấu trúc RFC chống bỏ đọc, bộ lọc Cửa 1 chiều vs Cửa 2 chiều, quy trình design review bất đồng bộ-trước, nghệ thuật hỏi để thiết kế tốt lên, chặn bikeshedding và cổng kiểm CI tự động</strong>.</p></div>
<p><em>Ghi chú nối mạch liên khoá:</em> Bài này tập trung vào RFC và buổi review thiết kế ở tầm kiến trúc trong một kho mã sản phẩm. Bạn sẽ học thêm góc nhìn viết design doc cho các hệ thống phân tán quy mô lớn và review di chuyển lớn (migration) ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">System Design 12.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">System Design 12.4</a> khi các bài đó ra mắt.</p>

<h3>1. RFC thật sự là gì — và khác gì ADR, arc42, IETF RFC?</h3>
<p>Hãy tưởng tượng một đội xây dựng sắp lắp thêm phòng máy phát điện cỡ lớn cho toà nhà phòng thí nghiệm trong trường. Trước khi đổ một khối bê tông nào, kỹ sư trưởng gửi ra một <strong>bộ hồ sơ đề xuất ngắn</strong> — mặt bằng phác thảo, ước tính tải điện, độ ồn, hai vị trí đã loại và ba câu hỏi mở gửi riêng cho thợ điện lẫn thanh tra phòng cháy. Mọi người khoanh đỏ và sửa ngay trên giấy khi việc tẩy một nét bút chỉ tốn vài nghìn đồng. Khi cả nhóm đã chốt, quyết định cuối được ghi vào <strong>sổ biên bản chính thức</strong>; và sau khi xây xong, bộ <strong>bản vẽ hoàn công</strong> mới được cập nhật lại.</p>

<p>Các đội phần mềm vận hành đúng hệ thống trí nhớ ba nhịp như vậy — và nhầm lẫn giữa các loại tài liệu này là cách nhanh nhất khiến đồng đội bỏ đọc mọi thứ bạn viết:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. RFC / Design Doc<br>Trước khi code</span><span class="lz-v"><strong>Request for Comments</strong> (đề xuất kỹ thuật xin góp ý, hay còn gọi là <em>Design Doc — tài liệu thiết kế</em>) được phát hành <em>trước khi</em> làm việc khó đảo ngược. Mục tiêu: mời phản biện, kéo lỗ hổng ẩn ra ánh sáng, so sánh phương án và đồng bộ các bên khi sửa vẫn còn rẻ.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Design Review<br>Phản biện có cấu trúc</span><span class="lz-v">Cửa sổ góp ý <strong>bất đồng bộ trước (async-first)</strong> trong 48–72 giờ, tiếp theo — chỉ khi thật sự cần — bằng buổi họp gọn 30 phút để chốt nốt các luồng <code>[BLOCKER]</code> và <code>[QUESTION]</code> còn mở.</span></div>
  <div class="lz-layer"><span class="lz-k">3. ADR (MADR 4.0)<br>Lúc chốt quyết định</span><span class="lz-v">Bản ghi ngắn, bất biến trong sổ cái (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>) chắt lọc quyết định cuối, phương án bị loại và hệ quả ngay khi RFC chuyển sang <code>accepted</code> (chấp nhận) hoặc <code>rejected</code> (bác bỏ).</span></div>
  <div class="lz-layer"><span class="lz-k">4. arc42 + C4<br>Bản đồ sống hiện tại</span><span class="lz-v">Tài liệu mô tả trạng thái hiện hành (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4</a>) được cập nhật cùng PR khi code lên production, để người mới không phải lội lại 25 bản RFC cũ để hiểu hệ thống hôm nay.</span></div>
</div>

<p>Chú ý một điểm trùng tên khiến gần như mọi sinh viên đều nhầm khi đi phỏng vấn: chữ viết tắt <strong>RFC</strong> cũng là tên của các <strong>chuẩn Internet IETF RFC</strong> (như <em>RFC 9457 Problem Details</em> cho lỗi HTTP hay <em>RFC 2119</em> quy định nghĩa chính xác của <code>MUST</code>/<code>SHOULD</code>/<code>MAY</code> — xem thêm <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-1-3-spec">Tiếng Anh kỹ thuật 1.3</a>). IETF RFC là đặc tả giao thức công khai toàn cầu; còn <strong>Engineering RFC nội bộ</strong> chỉ mượn lại cái tên "Xin ý kiến bình luận" để gọi bản đề xuất thiết kế trong đội.</p>

<table>
<thead>
  <tr>
    <th>Loại tài liệu</th>
    <th>Thời điểm viết</th>
    <th>Độ dài chuẩn</th>
    <th>Số phận sau khi chạy thật</th>
    <th>Câu hỏi cốt lõi nó trả lời</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Engineering RFC / Design Doc</strong></td>
    <td><em>Trước khi</em> code thay đổi nhiều rủi ro hoặc đụng nhiều vai</td>
    <td>2–5 trang (~5–10 phút đọc)</td>
    <td><strong>Đóng băng</strong> làm lịch sử bối cảnh tranh luận (không sửa đuổi theo code)</td>
    <td>"Đây là phương án đề xuất, đánh đổi và các câu hỏi mở — mình đang bỏ sót điểm mù nào?"</td>
  </tr>
  <tr>
    <td><strong>ADR (MADR 4.0)</strong></td>
    <td><em>Ngay lúc</em> chốt quyết định cuối</td>
    <td>0,5–1,5 trang (~2 phút đọc)</td>
    <td><strong>Chỉ thêm, bất biến</strong> (thay đổi chỉ bằng <code>superseded-by</code>)</td>
    <td>"Đội đã quyết định gì, loại phương án nào và vì sao?"</td>
  </tr>
  <tr>
    <td><strong>arc42 + Sơ đồ C4</strong></td>
    <td>Dựng khung sớm và cập nhật liên tục trong PR</td>
    <td>6–12 mục gọn</td>
    <td><strong>Tài liệu sống</strong> luôn khớp nhánh <code>main</code> hiện tại</td>
    <td>"Hệ thống hiện tại đang chạy và triển khai như thế nào?"</td>
  </tr>
  <tr>
    <td><strong>IETF RFC</strong> (vd RFC 9457)</td>
    <td>Chuẩn hoá công khai toàn ngành</td>
    <td>10–100+ trang</td>
    <td>Đặc tả giao thức Internet dài hạn</td>
    <td>"Các nhà cung cấp độc lập phải tuân theo đúng định dạng/giao thức nào?"</td>
  </tr>
</tbody>
</table>

<p><strong>Khi nào NÊN viết RFC — và khi nào ĐỪNG viết?</strong> Hãy dùng phép thử <strong>One-Way Door vs Two-Way Door (Cửa một chiều vs Cửa hai chiều)</strong>: nếu một quyết định tuần sau sửa lại chỉ tốn một Pull Request nhỏ không ảnh hưởng ai (cửa hai chiều), <em>đừng</em> viết RFC — cứ mở PR rồi làm. Chỉ mở RFC khi chạm ít nhất một trong bốn cò kích hoạt sau:</p>
<ul>
  <li><strong>Ranh giới khó đảo ngược:</strong> thêm thành phần hạ tầng mới (Redis Stream, broker MQTT, hàng đợi), đổi lược đồ CSDL dùng chung nhiều module, hoặc đổi hợp đồng API công khai.</li>
  <li><strong>Ảnh hưởng chéo nhiều vai:</strong> đòi hỏi phối hợp giữa Backend, Frontend, Firmware IoT, vận hành VPS (Ops) hoặc Bảo mật (Security) — đúng như luồng dữ liệu cảm biến ESP32 của LabFlow AI.</li>
  <li><strong>Rủi ro lỗi, bảo mật hoặc chi phí lớn:</strong> mọi thứ có thể làm cạn RAM con VPS 6 GB, đụng ngưỡng cắt kết nối Cloudflare, lộ dữ liệu người dùng hoặc làm phát sinh chi phí gọi API AI không kiểm soát.</li>
  <li><strong>Độ bất định hoặc bất đồng cao:</strong> có từ hai phương án khả thi trở lên với đánh đổi thật sự (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Bài 1.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mệt mỏi RFC (RFC Fatigue)" ở cực này, và "RFC đóng dấu cho có (Rubber-Stamp RFC)" ở cực kia.</strong> Bắt viết RFC 6 trang chỉ để đổi tên một tham số query REST hay thêm một cột CRUD nhỏ sẽ khiến cả đội ghét tài liệu và tìm cách lách quy trình. Cực đối diện cũng phổ biến không kém ở đồ án sinh viên lẫn công ty outsourcing: âm thầm code suốt ba tuần rồi tối trước ngày merge mới dán một bản RFC dài ngoằng xin "duyệt gấp trong đêm". Một khi code đã viết xong, chẳng ai dám góp ý thẳng về kiến trúc nữa — họ chỉ nhặt lỗi chính tả vì đụng vào cấu trúc chẳng khác nào ném công sức ba tuần của đồng đội vào sọt rác. Hãy viết RFC <em>trước</em> khi code phần nặng, và giữ việc nhỏ ra ngoài quy trình RFC.</p></div>

<h3>2. Giải phẫu một bản RFC người ta thật sự đọc hết — kèm mẫu hoàn chỉnh cho LabFlow AI</h3>
<p>Vì sao phần lớn tài liệu thiết kế nằm im không một bình luận cho tới sát giờ họp mới có người mở ra lướt vội? Bởi tác giả viết chúng như <strong>tiểu thuyết trinh thám</strong>: ba trang đầu kể lể lịch sử dự án cùng đủ loại mỹ từ sáo rỗng ("hiện đại, mở rộng vô hạn, sạch sẽ"), một bức tường chữ đặc kín, còn đề xuất thật và chỗ cần hỏi thì chôn tận trang 7. Kỹ sư đang kẹt giữa cuộc họp standup và một bug production sẽ không bao giờ đọc tiểu thuyết trinh thám.</p>

<p>Một bản RFC người ta đọc hết áp dụng <strong>Kim tự tháp ngược (Inverted Pyramid)</strong> của nghề báo: đặt ngay kết luận, ranh giới phạm vi và đúng câu hỏi cần góp ý lên đầu trang để bất kỳ ai cũng nắm trọn ý chính trong <strong>dưới 60 giây</strong>, rồi mới đi sâu xuống đúng phần thuộc chuyên môn của họ.</p>

<p>Mỗi bản RFC kiến trúc của <strong>LabFlow AI</strong> gồm đúng tám mục sắc gọn:</p>
<ol>
  <li><strong>Đầu mục siêu dữ liệu (Metadata Frontmatter):</strong> <code>id</code>, <code>status</code> (<code>draft</code> / <code>in-review</code> / <code>accepted</code> / <code>rejected</code> / <code>withdrawn</code>), <code>author</code>, danh sách <code>reviewers</code> kèm đúng vai trò, <code>review_deadline</code> (hạn chót góp ý), <code>decision_target</code> (ngày chốt), <code>resulting_adr</code> và các mục <code>arc42_sections</code> bị ảnh hưởng.</li>
  <li><strong>TL;DR (&le; 90 từ — Tóm tắt quá dài khỏi đọc):</strong> Tối đa 4 câu — vấn đề gì, đề xuất gì, đánh đổi/rủi ro lớn nhất là gì, và cần chốt gì.</li>
  <li><strong>Bối cảnh &amp; Bài toán (Context &amp; Problem Statement):</strong> Bám vào con số, ràng buộc thật (VPS 6 GB RAM, 40 mạch ESP32, Cloudflare cắt request ~100–125 giây) hoặc sự cố thật — tuyệt đối không viết "để hệ thống hiện đại hơn".</li>
  <li><strong>Mục tiêu &amp; Cái KHÔNG làm (Goals &amp; Explicit Non-Goals):</strong> Mục tiêu đo được (nối thẳng với Kịch bản thuộc tính chất lượng ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>) đi cặp với <strong>Non-Goals</strong> — bức tường lửa mạnh nhất chặn lạc đề (scope creep) trong buổi review.</li>
  <li><strong>Thiết kế đề xuất (Proposed Design):</strong> Phác thảo kiến trúc gọn (trỏ sơ đồ C4/Structurizr), luồng dữ liệu, giới hạn kích thước payload và ngân sách tài nguyên. Không giấu chữ <code>TBD</code> mơ hồ trong thân thiết kế — đẩy toàn bộ điểm chưa biết sang mục Câu hỏi mở.</li>
  <li><strong>Các phương án đã cân nhắc (Alternatives Considered):</strong> Ít nhất hai phương án nghiêm túc, mỗi phương án có cả dòng <code>Good, because</code> (được vì) và <code>Bad, because</code> (mất vì) trung thực — không dựng "người rơm" cho có.</li>
  <li><strong>Kịch bản lỗi, Bảo mật &amp; Kế hoạch quay xe (Failure Modes, Security &amp; Rollback Plan):</strong> Chuyện gì xảy ra khi PostgreSQL chậm, Redis khởi động lại, một cảm biến bắn ngập request, hay deploy lỗi? Tắt hoặc quay lại bản cũ trong mấy phút?</li>
  <li><strong>Câu hỏi mở đánh số (<code>[Q1]</code>, <code>[Q2]</code>, <code>[Q3]</code>):</strong> Gắn thẳng tên vai trò cần trả lời (vd <code>@hoa-iot</code>, <code>@lan-ops</code>, <code>@an-sec</code>). Người review phản hồi nhanh hơn gấp nhiều lần khi thấy câu hỏi cụ thể thay vì câu chung chung "mọi người đọc rồi cho ý kiến nhé".</li>
</ol>

<p>Dưới đây là <strong>mẫu RFC hoàn chỉnh, chép dùng ngay được</strong> cho <strong>LabFlow AI</strong> — nằm nguyên văn tại tệp <code>chay/swarch-2-5-rfc/labflow-rfcs/rfcs/RFC-0007-iot-telemetry-pipeline.md</code> (850 từ, đọc trọn vẹn ~5 phút, TL;DR chỉ 63 từ, 0 chữ TBD mơ hồ; kèm tóm tắt tiếng Việt và giải nghĩa thuật ngữ hạ tầng ngay bên dưới):</p>

<pre><code class="language-text"><span class="tok-comment"># chay/swarch-2-5-rfc/labflow-rfcs/rfcs/RFC-0007-iot-telemetry-pipeline.md</span>
---
id: RFC-0007
title: Rate-Limited IoT Telemetry Ingestion and Overheat Alerting Pipeline
status: in-review
author: "@cuong-arch"
reviewers:
  - "@minh-backend (Backend)"
  - "@lan-ops (VPS Ops)"
  - "@an-sec (Security)"
  - "@hoa-iot (IoT Firmware)"
created: 2026-11-28
review_deadline: 2026-12-01
decision_target: 2026-12-02
resulting_adr: pending
arc42_sections:
  - "05-building-block-view"
  - "06-runtime-view"
  - "07-deployment-view"
  - "11-risks-and-technical-debt"
---

# RFC-0007: Rate-Limited IoT Telemetry Ingestion and Overheat Alerting Pipeline

## TL;DR
Proposes buffering ESP32 lab sensor readings (40 devices, 1 reading per 5 seconds) through an authenticated HTTP batch ingest endpoint into a capped Redis Stream (&#96;MAXLEN ~ 50000&#96;), flushed to PostgreSQL in 2-second batches while firing overheat alerts within 10 seconds. Protects our single 6 GB RAM VPS from DB write storms and disk exhaustion without adding a separate MQTT broker container.

## Context &amp; Problem Statement
LabFlow AI needs live temperature and current telemetry from 40 ESP32 lab benches so lab assistants can catch overheating equipment quickly. Writing every individual sensor packet directly to PostgreSQL from Express works at 2 devices, but a buggy firmware loop on just 3 ESP32 boards (e.g., 50 req/s each) can saturate PostgreSQL connections, trigger WAL disk spikes on our single VPS, and stall student room bookings.

## Goals
- Sustain 40 ESP32 devices sending readings every 5 seconds (~8 req/s steady, up to 80 req/s burst) with p95 ingest latency under 150 ms.
- Trigger overheat alerts (temperature &gt; 75 C for 2 consecutive readings) within 10 seconds.
- Bound Redis memory for telemetry buffer under 64 MB and enforce per-device rate limits so one broken board cannot degrade room bookings.
- Keep dev/test telemetry strictly isolated from production storage and email alerts.

## Non-Goals
- Sub-100 ms real-time industrial control loops (LabFlow only monitors and alerts; physical relays handle emergency power cutoffs).
- Storing raw per-second telemetry forever (raw points expire after 30 days; 5-minute rollups stay 1 year).
- Adding a separate Mosquitto MQTT broker or Apache Kafka cluster in Semester 1.

## Proposed Design
1. **Device Authentication &amp; Rate Limit:** Each ESP32 authenticates via &#96;X-Device-Key&#96; (per-device hashed token stored in PostgreSQL, cached in Redis). Express applies a per-device token bucket (max 2 requests per 5 seconds, burst 5) and rejects invalid or oversized payloads (&gt; 4 KB) with HTTP &#96;429&#96; or &#96;400&#96; before touching PostgreSQL.
2. **Bounded Buffer:** Validated readings are appended to Redis Stream &#96;labflow:telemetry&#96; with approximate cap &#96;MAXLEN ~ 50000&#96; (keeping memory bounded under 64 MB).
3. **Batch Flusher &amp; Alert Evaluator:** &#96;labflow-worker&#96; reads chunks of up to 200 entries every 2 seconds via consumer group &#96;telemetry-flusher&#96;, executes one bulk &#96;INSERT&#96; into PostgreSQL &#96;sensor_readings&#96;, and evaluates the overheat rule (2 consecutive readings &gt; 75 C per &#96;deviceId&#96;) to emit an alert job with a 10-minute cooldown.
4. **Sandbox Isolation:** When &#96;NODE_ENV !== 'production'&#96;, alert emails go strictly to the local sandbox sink instead of external SMTP.

## Alternatives Considered
### Option A: Authenticated HTTP Ingest + Bounded Redis Stream + Batch Flusher (Recommended)
- Good, because it reuses our existing Express, Redis, and PostgreSQL stack on the single 6 GB RAM VPS with zero new infrastructure containers and absorbs firmware bursts cleanly.
- Bad, because if Redis restarts without AOF persistence enabled for this stream, up to 2 seconds of unflushed readings in memory can be lost.

### Option B: Direct PostgreSQL INSERT per Sensor Packet
- Good, because architecture stays minimal with no buffer lag or consumer group logic.
- Bad, because a single misbehaving ESP32 firmware loop directly exhausts PostgreSQL connections and bloats WAL on the same disk as student bookings.

### Option C: Dedicated Mosquitto MQTT Broker Container
- Good, because MQTT uses lightweight persistent TCP connections and native QoS levels designed for constrained IoT hardware.
- Bad, because it introduces a new protocol, TLS termination path outside nginx HTTP rules, broker monitoring, and ACL management for a 4-student team.

## Failure Modes, Security &amp; Rollback Plan
- **Failure Modes:**
  - *PostgreSQL temporarily slow/down:* Worker pauses acknowledgment; Redis Stream buffers up to &#96;MAXLEN ~ 50000&#96; (~1.7 hours at steady 8 req/s) before trimming oldest non-critical telemetry while &#96;POST /api/bookings&#96; stays unaffected.
  - *Alert email provider outage:* Alert state is still persisted in PostgreSQL &#96;equipment_alerts&#96; and shown immediately on the lab assistant dashboard.
- **Security &amp; Abuse Model:**
  - Per-device revocable API keys prevent spoofing from campus Wi-Fi; keys are rotated via admin endpoint without reflashing all 40 boards at once.
  - Strict payload schema validation and 4 KB limit block memory-exhaustion payloads.
  - Never commit real device keys or production SMTP credentials in RFCs, logs, or test fixtures.
- **Rollout &amp; Rollback Plan:**
  - Phase 1: Enable for 2 pilot ESP32 benches in Lab A for 48 hours and verify Redis memory and DB write IOPS.
  - Phase 2: Roll out to all 40 benches in batches of 10.
  - Rollback: Toggle &#96;IOT_INGEST_ENABLED=false&#96; to return &#96;503&#96; with &#96;Retry-After: 60&#96; on &#96;/api/v1/iot/telemetry&#96; while leaving room bookings and equipment lending untouched.

## Open Questions
- [Q1] (@hoa-iot) Can the ESP32 firmware buffer 30 seconds of readings in RAM and send them in one JSON array when Wi-Fi blips, or must each HTTP call carry a single reading?
- [Q2] (@lan-ops) Is losing up to 2 seconds of non-alert telemetry acceptable if Redis restarts, or should we enable &#96;appendonly yes&#96; with &#96;everysec&#96; fsync on the VPS?
- [Q3] (@an-sec) Should device key rotation support a 24-hour dual-key overlap window so lab assistants can update ESP32 configs without downtime?</code></pre>

<p><strong>Tóm tắt tiếng Việt của <code>RFC-0007</code> (cho người đọc nhanh &amp; giải nghĩa thuật ngữ hạ tầng):</strong></p>
<ul>
  <li><strong>Bài toán &amp; Mục tiêu:</strong> Nhận dữ liệu nhiệt độ/dòng điện từ 40 mạch ESP32 (~8 req/giây ổn định, đỉnh 80 req/giây) mà không cho mạch lỗi vòng lặp ghi thẳng vào PostgreSQL làm cạn kết nối, phình <strong>WAL</strong> (<em>Write-Ahead Log</em> — nhật ký ghi trước ra đĩa của PostgreSQL để bảo đảm toàn vẹn dữ liệu) và kéo chậm tính năng đặt phòng lab.</li>
  <li><strong>Thiết kế đề xuất &amp; Bảo mật:</strong> Xác thực từng mạch qua <code>X-Device-Key</code>, chặn tốc độ bằng <strong>token bucket</strong> (<em>xô thẻ bài giới hạn tốc độ</em> — mỗi thiết bị chỉ được gửi tối đa 2 request mỗi 5 giây, đỉnh 5 request) kèm trần payload 4 KB, đẩy vào bộ đệm <code>Redis Stream</code> có trần <code>MAXLEN ~ 50000</code> (&lt; 64 MB), rồi <code>labflow-worker</code> gom ghi theo lô mỗi 2 giây xuống PostgreSQL và bắn cảnh báo quá nhiệt (&gt; 75 &deg;C) trong dưới 10 giây; môi trường dev/test bị tách hoàn toàn sang hộp cát (sandbox).</li>
  <li><strong>Đánh đổi &amp; Kế hoạch quay xe:</strong> So sánh công bằng với ghi thẳng PostgreSQL và dựng thêm broker MQTT; nếu Redis khởi động lại khi chưa bật <strong>AOF</strong> (<em>Append-Only File</em> — nhật ký chỉ ghi nối tiếp ra đĩa của Redis, bật qua cấu hình <code>appendonly yes</code>) thì tối đa mất 2 giây dữ liệu chưa kịp xả lô. Triển khai thí điểm 2 bàn trong 48 giờ rồi mới mở rộng; gặp sự cố chỉ cần gạt <code>IOT_INGEST_ENABLED=false</code> (trả <code>503</code>) để quay xe ngay mà không đụng tới đặt phòng.</li>
  <li><strong>Ba câu hỏi mở cần các vai chốt:</strong> <code>[Q1]</code> hỏi <code>@hoa-iot</code> xem <strong>SRAM</strong> (<em>Static RAM</em> — bộ nhớ RAM tĩnh dung lượng nhỏ tích hợp trên vi điều khiển ESP32) có gom nổi 30 giây dữ liệu vào một mảng JSON khi Wi-Fi chập chờn không; <code>[Q2]</code> hỏi <code>@lan-ops</code> về việc bật <code>appendonly yes</code> trên VPS; <code>[Q3]</code> hỏi <code>@an-sec</code> về cửa sổ xoay khoá gối đầu 24 giờ.</li>
</ul>

<div class="note-ct"><p><strong>Sự cố thật của cuongthai.com — những thứ mà một bản RFC 2 trang + đúng một câu hỏi review đã có thể chặn ngay trên giấy:</strong></p>
<ul>
  <li><strong>18/08/2026 (API chết 502 khoảng bảy phút):</strong> Dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/<code>musl</code> nhưng engine Prisma bản <code>glibc</code>) — build xanh, đẩy xanh, tráo container xanh rồi backend khởi động lại vô tận. <em>Câu hỏi review đáng ra đã chặn trước khi đẩy:</em> "Chốt kiểm chạy thử nào trước bước push chứng minh ảnh mới thật sự khởi động được và nạp đúng binary gốc của Prisma trước khi tráo production?"</li>
  <li><strong>19–20/08/2026 (11 lần tăng số phiên bản trong 4,5 giờ khi phát hành app desktop):</strong> Nhiều phiên cùng bấm phát hành; có bản tăng phiên bản mà không bao giờ được công bố, có bản bị dựng hai lượt chồng lên cùng một bản phát hành vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>. <em>Câu hỏi review:</em> "Nếu hai lượt phát hành bấm cách nhau 10 giây thì workflow huỷ, xếp hàng, hay báo lỗi cứng khi thấy số phiên bản đã tồn tại?"</li>
  <li><strong>10/10/2026 (98 tệp rác trên bucket R2 production + gửi email báo cáo thật ra ngoài):</strong> Chạy dev/test ở máy cá nhân với khoá R2 và cổng email thật, gây rác production và hàng chục thư bị trả về tới địa chỉ giả. <em>Câu hỏi review:</em> "Chốt kỹ thuật tự động nào khiến môi trường ngoài production không thể chạm nhầm bucket R2 thật hay gửi email thật?"</li>
</ul>
<p>Cả ba sự cố thật đó đều xuất phát từ một <strong>giả định âm thầm không ai nói thành lời</strong> — và chính mục <em>Failure Modes &amp; Rollback</em> của một bản RFC 2 trang sinh ra để kéo những giả định ấy ra ánh sáng với chi phí gần như bằng 0.</p></div>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; bảo mật — hai mối nguy âm thầm quanh RFC:</strong></p>
<ol>
  <li><strong>Lộ bí mật và bản đồ hạ tầng qua RFC chia sẻ rộng:</strong> Rất nhiều đội vô tư dán chuỗi kết nối CSDL thật (<code>postgres://user:pass@10.0.x.x:5432/...</code>), IP tường lửa nội bộ hoặc API key thử nghiệm (<code>sk-live-...</code>) vào Google Docs mở quyền "Ai có link cũng xem được" hoặc repo GitHub công khai. Kẻ xấu chẳng cần lỗ hổng zero-day khi chính bản RFC của bạn đưa sẵn mật khẩu và sơ đồ mạng nội bộ. Demo 1 và Demo 4 phía dưới chặn rò rỉ secret/IP tự động trong CI.</li>
  <li><strong>Bỏ quên mục Mô hình lạm dụng (Abuse Model) trong RFC:</strong> Nếu <code>RFC-0007</code> không có xác thực từng thiết bị, giới hạn payload 4 KB và giới hạn tốc độ (rate limit), chỉ cần một sinh viên tò mò trên Wi-Fi trường hoặc một mạch ESP32 dính lỗi vòng lặp vô tận bắn vào <code>/api/v1/iot/telemetry</code> là đủ làm cạn đĩa VPS (như lần đĩa VPS cuongthai.com tụt còn 1,8 GB ngày <code>18/08/2026</code>) và đánh sập luôn tính năng đặt phòng lab. Luôn đưa mục <em>Security &amp; Abuse Model</em> vào mọi bản RFC.</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bỏ qua "Non-Goals (Cái KHÔNG làm)" và "Rollback Plan (Kế hoạch quay xe)".</strong> Thiếu <strong>Non-Goals</strong>, mỗi người review sẽ tự ghép danh sách mơ ước của mình vào bản đề xuất — buổi review 30 phút cho bộ đệm 40 cảm biến sẽ bị kéo lệch thành cuộc tranh luận 45 phút về AI dự đoán hỏng hóc cho 20 trường đại học (<em>scope creep — phình phạm vi</em>). Thiếu <strong>Rollback Plan</strong>, bạn chỉ phát hiện lúc 11 giờ đêm giữa ca deploy hỏng rằng migration CSDL vừa xoá mất một cột và không thể quay lại bản cũ.</p></div>

<h3>3. Quy trình RFC bất đồng bộ-trước (Async-First) — từ trao đổi sớm tới quyết định dứt khoát</h3>
<p>Hãy liên tưởng tới bảng kiểm trước khi cất cánh kết hợp với <strong>10 phút đọc đề im lặng</strong> trong phòng thi. Con người đánh giá các đánh đổi kỹ thuật rất kém khi vừa phải đọc sơ đồ vừa nghe ai đó nói liên thanh trên slide. Gom cả đội vào một cuộc họp 60 phút mà chưa ai đọc trước chỉ bảo đảm một kết quả: người nói to nhất chiếm sóng, còn người nghĩ kỹ nhất thì 2 tiếng sau buổi họp mới nhận ra lỗ hổng chết người.</p>

<p>Các đội kỹ thuật mạnh đảo ngược mặc định sang <strong>Review RFC bất đồng bộ-trước (Async-First)</strong> — kết hợp nền tảng ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-4-tu-xa">Agile Teamwork 6.4 — Giao tiếp từ xa và bất đồng bộ</a> với các chốt kiểm kiến trúc rõ ràng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Pre-RFC</span><span class="lz-t">Khớp nhanh 1:1 sớm</span><span class="lz-d">Trước khi viết 4 trang, hỏi nhanh 10 phút với 1–2 người bị ảnh hưởng nặng nhất (vd Ops hoặc Security) để nắm sớm các ràng buộc cứng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Bản nháp</span><span class="lz-t">Tự kiểm cấu trúc</span><span class="lz-d">Điền đủ TL;DR (&le; 90 từ), Non-Goals, &ge; 2 phương án cân bằng, Lỗi/Rollback và câu hỏi <code>[Q1]</code>..<code>[Q3]</code>. Chạy linter CI trước khi gửi link.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Async Review</span><span class="lz-t">Mở góp ý 48–72 giờ</span><span class="lz-d">Mở PR hoặc tài liệu kèm hạn chót rõ và gắn thẻ đúng vai trò reviewer. Mọi góp ý gắn nhãn mức độ: <code>[BLOCKER]</code>, <code>[QUESTION]</code>, <code>[SUGGESTION]</code>, <code>[NIT]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Họp review</span><span class="lz-t">30 phút CHỈ KHI CẦN</span><span class="lz-d"><strong>Huỷ luôn cuộc họp</strong> nếu đã hết <code>[BLOCKER]</code> và <code>[QUESTION]</code>! Nếu còn: 5 phút đọc im lặng + 20 phút chốt đúng các luồng chưa xong + 5 phút chốt đầu việc.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Quyết định</span><span class="lz-t">Đóng RFC &rarr; Viết ADR</span><span class="lz-d">Chuyển RFC sang <code>accepted</code>, <code>rejected</code> hoặc <code>withdrawn</code> (tự rút). Chắt lọc quyết định dài hạn sang một tệp MADR bất biến (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6 · Triển khai</span><span class="lz-t">Cập nhật arc42, khoá RFC</span><span class="lz-d">Cập nhật C4 và arc42 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Bài 2.4</a>) ngay trong PR code. Giữ RFC đóng băng như hồ sơ lịch sử tranh luận.</span></div>
</div>

<p>Khi buổi họp review đồng bộ 30 phút <em>thật sự cần diễn ra</em>, việc phân vai rạch ròi giúp phòng họp không bao giờ biến thành chợ vỡ:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Author (Tác giả đề xuất)</div><div class="lz-nsub">Chịu trách nhiệm độ rõ ràng, trả lời câu hỏi một cách trung tính, ghi lại kết quả xử lý từng góp ý và viết ADR sau khi chốt. <em>Không</em> đọc lại nguyên văn tài liệu từ đầu tới cuối trong buổi họp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Facilitator / Chair (Người điều phối — nên khác Tác giả với đề xuất nóng)</div><div class="lz-nsub">Giữ đồng hồ, khoá thảo luận vào đúng các luồng <code>[BLOCKER]</code>/<code>[QUESTION]</code> còn mở, cắt bikeshedding lịch sự và chủ động mời người ít nói phát biểu trước khi giọng người chức cao lấn át.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Designated Reviewers (Người phản biện theo vai: Domain · Ops · Security · Consumer)</div><div class="lz-nsub">Mỗi người soi qua đúng một ống kính chuyên môn thay vì cả năm người cùng đọc lướt giống nhau. Các vai bắt buộc phải xác nhận (sign-off) trước khi RFC chuyển sang <code>accepted</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Decider (Người chốt khi bế tắc)</div><div class="lz-nsub">Thường là Tech Lead hoặc Architect (hoặc chính tác giả theo quy trình Advice Process — xem <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Bài 12.2</a>). Chỉ ra tay khi hai phương án ngang cơ sau khi đã đặt hết bằng chứng lên bàn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Note-Taker (Thư ký luân phiên)</div><div class="lz-nsub">Ghi thẳng kết luận, người phụ trách và hạn chót vào luồng comment của RFC để không có quyết định nào bốc hơi sau khi tắt cuộc gọi Zoom/Discord.</div></div></div>
</div>

<p><strong>Nếu… phút thứ 25 hai senior vẫn bế tắc gay gắt thì sao?</strong> Đừng bao giờ kéo dài cuộc họp thành 90 phút để xem ai mệt trước thì chịu thua. Hãy dùng đúng một trong hai chìa khoá phá bế tắc:</p>
<ol>
  <li><strong>Time-boxed Spike (Thử nghiệm có giới hạn thời gian, vd 1 ngày):</strong> Nếu tranh luận xoay quanh một con số thực nghiệm chưa đo (vd <em>"Redis Stream + bulk INSERT với 40 mạch ESP32 mô phỏng có giữ CPU dưới 20% trên VPS 6 GB không?"</em>), dừng tranh luận cảm tính, code thử 4 tiếng lấy số đo thật rồi quay lại chốt bất đồng bộ.</li>
  <li><strong>Disagree and Commit (Không đồng ý vẫn đồng lòng thực thi) kèm mốc xem xét lại:</strong> Nếu chỉ là khác biệt khẩu vị đánh đổi (HTTP batching vs Mosquitto MQTT), Decider chọn phương án đơn giản dễ đảo ngược hơn, ghi rõ lo ngại của bên phản đối vào ADR, và viết một điều kiện kích hoạt cụ thể (<em>"Mở lại phương án MQTT nếu vượt 200 cảm biến hoặc cần gửi lệnh hai chiều liên tục xuống mạch"</em>).</li>
</ol>

<h3>4. Hỏi để thiết kế tốt lên, không để thắng</h3>
<p>Đây là bước chuyển tư duy phân biệt người soi lỗi vặt ở mức junior với kỹ sư senior / kiến trúc sư được cả đội tôn trọng: hãy so sánh <strong>buổi hội chẩn bác sĩ cứu bệnh nhân</strong> với <strong>phiên toà tranh tụng</strong>. Ở phiên toà, luật sư tìm cách hạ uy tín đối thủ để giành phần thắng. Ở buổi hội chẩn, mọi bác sĩ đứng <em>cùng một phía của chiếc bàn</em> — kẻ thù chung là căn bệnh ẩn, tuyệt đối không phải bác sĩ đang trình bày bệnh án.</p>

<p>Trong buổi review thiết kế, <strong>bạn và tác giả đứng cùng một chiến tuyến; đối thủ chung là những giả định yếu trong bản thiết kế.</strong> Hai thói quen cụ thể biến nguyên tắc đó thành hành động hằng ngày:</p>

<h4>A. Gắn nhãn mức độ nghiêm trọng cho từng góp ý để tác giả biết việc gì thật sự chặn duyệt</h4>
<table>
<thead>
  <tr>
    <th>Nhãn</th>
    <th>Ý nghĩa</th>
    <th>Có chặn duyệt không?</th>
    <th>Ví dụ thật trên <code>RFC-0007</code> của LabFlow AI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><code>[BLOCKER]</code></td>
    <td>Lỗi đúng đắn dữ liệu, lỗ hổng bảo mật, vỡ ràng buộc cứng (RAM/timeout) hoặc thiếu đường quay xe.</td>
    <td><strong>Có</strong> — bắt buộc xử lý hoặc được Decider chấp nhận rủi ro tường minh.</td>
    <td><code>[BLOCKER]</code> Nếu khoá ESP32 lộ trên Wi-Fi trường, ta xoay khoá thế nào mà không làm đứt kết nối cả 40 mạch đang chạy đúng?</td>
  </tr>
  <tr>
    <td><code>[QUESTION]</code></td>
    <td>Hỏi làm rõ một giả định ẩn, trường hợp biên hoặc số đo còn thiếu.</td>
    <td><strong>Thường tạm dừng chốt</strong> tới khi trả lời rõ ràng.</td>
    <td><code>[QUESTION]</code> SRAM (bộ nhớ RAM trên vi điều khiển ESP32) có gom nổi 6 mẫu (30 giây) vào một mảng JSON không để firmware không phải lên bản v2?</td>
  </tr>
  <tr>
    <td><code>[SUGGESTION]</code></td>
    <td>Đề xuất hướng gọn hoặc an toàn hơn; tác giả có quyền cân nhắc.</td>
    <td><strong>Không</strong> — tác giả có thể tiếp thu hoặc giữ nguyên kèm 1 câu lý do.</td>
    <td><code>[SUGGESTION]</code> Cân nhắc đặt <code>statement_timeout = 3000ms</code> cho lệnh bulk INSERT để nghẽn CSDL không làm trễ cảnh báo quá nhiệt.</td>
  </tr>
  <tr>
    <td><code>[NIT]</code></td>
    <td>Góp ý nhỏ về đặt tên, câu chữ, định dạng.</td>
    <td><strong>Không bao giờ</strong> — để hoàn toàn bất đồng bộ, tốn 0 phút trong buổi họp.</td>
    <td><code>[NIT]</code> Cân nhắc đặt tên khoá Redis là <code>labflow:iot:telemetry</code> cho đồng bộ tiền tố với các khoá khác.</td>
  </tr>
</tbody>
</table>

<h4>B. Chuyển câu hỏi "Hỏi để thắng" thành "Hỏi để thiết kế tốt lên"</h4>
<table>
<thead>
  <tr>
    <th>Kiểu công kích / bảo vệ cái tôi ("Hỏi để thắng")</th>
    <th>Vì sao phản tác dụng</th>
    <th>Kiểu tò mò / bám kịch bản ("Hỏi để thiết kế tốt lên")</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>"Sao lại dùng Redis ở đây? Ai chả biết Kafka mới là chuẩn công nghiệp."</td>
    <td>Kích hoạt tâm lý phòng thủ; phớt lờ ràng buộc VPS 6 GB RAM; chẳng chứng minh được gì.</td>
    <td>"<code>[QUESTION]</code> Với ràng buộc VPS 6 GB RAM và 40 mạch ESP32 (~8 req/giây), kịch bản lỗi nào sẽ làm Redis Stream quá tải và khiến ta thật sự cần gánh chi phí RAM/vận hành của Kafka?"</td>
  </tr>
  <tr>
    <td>"Thiết kế này chẳng có tí bảo mật nào, mở ra là bị DDoS ngay ngày đầu."</td>
    <td>Kết tội chung chung, không chỉ ra chỗ sửa, nghe như công kích cá nhân.</td>
    <td>"<code>[BLOCKER]</code> Nếu một mạch ESP32 bị lỗi firmware bắn 50 req/giây từ Wi-Fi trường, chính xác tầng nào sẽ chặn nó trước khi làm cạn connection pool của PostgreSQL?"</td>
  </tr>
  <tr>
    <td>"Bạn quên mất phần rollback rồi."</td>
    <td>Tập trung đổ lỗi vào người ("bạn") thay vì nói về hệ thống ("bản thiết kế").</td>
    <td>"<code>[BLOCKER]</code> Nếu bộ gom lô đọc lỗi định dạng firmware mới sau khi triển khai, Ops tắt luồng nhận telemetry trong dưới 2 phút mà không ảnh hưởng đặt phòng lab bằng cách nào?"</td>
  </tr>
  <tr>
    <td>"Mục 4 viết lộn xộn và khó hiểu quá."</td>
    <td>Chê mơ hồ; tác giả không biết phải sửa chỗ nào.</td>
    <td>"<code>[SUGGESTION]</code> Thêm một luồng 4 bước từ ESP32 &rarr; Express &rarr; Redis Stream &rarr; Worker sẽ giúp người đọc lần theo các điểm lỗi nhanh hơn nhiều."</td>
  </tr>
  <tr>
    <td>"Tuần trước mình đã nói MQTT ngon hơn rồi mà."</td>
    <td>Lôi thứ bậc/chuyện cũ thay vì đối chiếu đánh đổi trên giấy.</td>
    <td>"<code>[QUESTION]</code> Ở Phương án C (MQTT), bản RFC ghi nhược điểm là TLS và vận hành broker. Mình so cụ thể công cài đặt đó với công xử lý retry HTTP trên ESP32 được không?"</td>
  </tr>
</tbody>
</table>

<h4>C. Bộ 5 ống kính đặt câu hỏi (kể cả thực tập sinh vẫn hỏi được câu sắc bén)</h4>
<p>Bạn <em>không</em> cần mười năm kinh nghiệm mới hỏi được câu cứu cả đội khỏi sự cố production. Hãy đặt năm ống kính này ngay cạnh bàn phím mỗi khi đọc một bản RFC:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ống kính 1</span><span class="lz-t">Giả định (Assumptions)</span><span class="lz-d">"Điều gì buộc phải luôn đúng để thiết kế này chạy ổn (mạng, đồng hồ, kích thước payload, đồng thời)? Nếu một giả định vỡ thì sao?"</span></div>
  <div class="lz-step"><span class="lz-k">Ống kính 2</span><span class="lz-t">Lỗi &amp; Quay xe (Failure &amp; Rollback)</span><span class="lz-d">"Nếu bước B chết giữa chừng hoặc dịch vụ phụ treo 60 giây, dữ liệu có hỏng nửa vời không? Quay lại bản cũ mất bao lâu?"</span></div>
  <div class="lz-step"><span class="lz-k">Ống kính 3</span><span class="lz-t">Tải &amp; Trần (Scale &amp; Quotas)</span><span class="lz-d">"Nếu lưu lượng vọt gấp 10 lần hoặc có vòng lặp bắn liên tục, chốt nào chặn RAM, đĩa, kết nối CSDL và tiền gọi API AI?"</span></div>
  <div class="lz-step"><span class="lz-k">Ống kính 4</span><span class="lz-t">Bảo mật &amp; Cách ly (Security)</span><span class="lz-d">"Ai được gọi điểm này, xoay khoá khi lộ thế nào, và môi trường dev/test có thể nào chạm nhầm dữ liệu production không?"</span></div>
  <div class="lz-step"><span class="lz-k">Ống kính 5</span><span class="lz-t">Vận hành (Operability)</span><span class="lz-d">"Khi nó hỏng lúc 2 giờ sáng, nhìn đúng dòng log, metric hay cảnh báo nào để biết nguyên nhân trong 2 phút?"</span></div>
</div>

<p><strong>Và ở phía Tác giả — đón nhận phản biện không mang cái tôi:</strong> Hãy tách bản thân bạn ra khỏi tài liệu (<em>"Bạn không phải là bản RFC của bạn"</em>). Khi một đồng đội chỉ ra lỗ hổng trong <code>RFC-0007</code> trước khi bạn kịp viết dòng code nào, hãy mừng — họ vừa cứu bạn khỏi cả cuối tuần ngồi trực sự cố! Cảm ơn họ, ghi rõ cách xử lý từng góp ý (đã tiếp thu, tách sang thẻ việc sau, hoặc giữ nguyên kèm lý do đánh đổi), và tuyệt đối không âm thầm xoá hay làm lơ bất kỳ luồng bình luận nào.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bikeshedding (Định luật tầm thường của Parkinson) và HiPPO (Ý kiến của người lương cao nhất).</strong> Vì ai cũng hiểu đặt tên biến, thụt lề JSON hay tiêu đề tài liệu — còn ít người tự tin phân tích bộ nhớ Redis Stream hay dung lượng WAL (nhật ký ghi trước ra đĩa) của PostgreSQL — các buổi họp thiếu người điều phối rất hay đốt 35 phút cãi nhau về chi tiết <code>[NIT]</code> rồi gật đầu cho qua một <code>[BLOCKER]</code> chí mạng. Đồng thời, nếu sếp hoặc người chức cao nhất phát biểu đầu tiên (<em>HiPPO — Highest Paid Person’s Opinion</em>), kỹ sư trẻ sẽ im lặng dù vừa phát hiện lỗi thật trong firmware hoặc SQL. <strong>Cách trị:</strong> Để kỹ sư chuyên môn/junior góp ý trước trong cửa sổ bất đồng bộ, người điều phối nghiêm khắc gạt mọi <code>[NIT]</code> ra luồng PR async, và dùng script Demo 2 tự động báo động bikeshedding mỗi khi tỷ lệ <code>[NIT]</code> chạm &ge; 50% tổng số góp ý.</p></div>

<h3>5. Chạy thử từng bước — bốn demo kiểm toán RFC &amp; Design Review chạy thật (Node.js/TypeScript &amp; Java 21)</h3>
<p>Văn hoá review tốt bắt đầu từ con người, nhưng <strong>hàng rào tự động hoá</strong> sẽ dọn sạch phần lớn ma sát cơ học để đầu óc cả đội tập trung vào các đánh đổi thật thay vì phải đi nhắc nhau "bạn quên mục Rollback rồi" hay "xoá mật khẩu CSDL đi". Cả bốn demo nằm trong <code>chay/swarch-2-5-rfc/</code> và chạy ngay trên máy bạn không cần cài thêm bất kỳ gói npm nào.</p>
<p><em>Ghi chú môi trường chạy:</em> Toàn bộ số đo và output dưới đây chạy thật trên máy soạn (macOS arm64, Node v26.8.1, OpenJDK 21.0.9) — thời gian chạy trên máy bạn sẽ chênh lệch đôi chút. Với Node 22 LTS, chạy thẳng tệp <code>.ts</code> hoạt động mặc định từ Node 22.18+ (và 23.6+); nếu dùng bản Node 22 cũ hơn, thêm cờ <code>--experimental-strip-types</code>.</p>

<h4>Demo 1 — Bộ kiểm cấu trúc, độ dễ đọc &amp; bảo mật RFC (<code>01-rfc-readability-and-structure-linter.ts</code>)</h4>
<p>Trước khi nhờ bất kỳ đồng đội nào bỏ 10 phút đọc RFC, script này kiểm tự động 8 quy tắc khách quan: đầu mục metadata và hạn chót hợp lệ, có ít nhất 2 reviewer khác tác giả, đủ cả 8 mục bắt buộc (gồm <code>Non-Goals</code> và <code>Failure Modes, Security &amp; Rollback Plan</code>), <code>TL;DR &le; 90 từ</code>, ít nhất 2 phương án cân bằng (đủ cả <code>Good, because</code> và <code>Bad, because</code>), không để chữ <code>TBD</code> mơ hồ trong thân thiết kế, có câu hỏi mở đánh số <code>[Q1]</code>..<code>[Q3]</code>, bắt buộc gắn <code>resulting_adr</code> khi đã chốt, và cấm rò rỉ mật khẩu/API key hay <strong>dải IP mạng riêng theo chuẩn IETF RFC 1918 (<code>10.x</code>, <code>172.16–31.x</code> gồm cả mạng nội bộ Docker Compose, <code>192.168.x</code></strong> — chuẩn mạng của IETF, khác hoàn toàn với mã Engineering RFC như <code>RFC-0007</code>). Dưới đây là phần lõi bên trong hàm <code>auditRfcFile</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Các luật cốt lõi trong chay/swarch-2-5-rfc/01-rfc-readability-and-structure-linter.ts</span>
const SECRET_PATTERNS: Array&lt;{ name: string; re: RegExp }&gt; = [
  { name: 'Database URI with password', re: /postgres(?:ql)?:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/i },
  { name: 'API secret key pattern', re: /&#92;bsk-(?:live|test|proj)-[A-Za-z0-9]{10,}&#92;b/ },
  {
    name: 'Private IETF RFC 1918 IP address',
    re: /&#92;b(?:10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|172&#92;.(?:1[6-9]|2&#92;d|3[01])&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/,
  },
];

export function auditRfcFile(filePath: string): RfcAuditReport {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const issues: string[] = [];
  // Luật 1-2: metadata, review_deadline, decision_target, &gt;= 2 reviewer khác tác giả, đủ 8 mục bắt buộc
  // Luật 3: TL;DR súc tích (&lt;= 90 từ)
  const tldrWords = countWords(extractSection(body, 'TL;DR') ?? '');
  if (tldrWords &gt; MAX_TLDR_WORDS) issues.push(&#96;Rule 3 [Readability]: TL;DR is &#36;{tldrWords} words (limit 90...)&#96;);
  // Luật 4: &gt;= 2 phương án cân bằng, mỗi phương án có cả "Good, because" và "Bad, because"
  const optionBlocks = (extractSection(body, 'Alternatives Considered') ?? '').split(/^###&#92;s+/m).slice(1);
  for (const block of optionBlocks) {
    if (!/Good,&#92;s*because/i.test(block) || !/Bad,&#92;s*because/i.test(block)) {
      issues.push(&#96;Rule 4 [Trade-offs]: Option "&#36;{block.split('&#92;n')[0].trim()}" must state both "Good, because" and "Bad, because"&#96;);
    }
  }
  // Luật 5-7: cấm TBD trong Proposed Design, bắt buộc câu hỏi [Q1]..[Qn], bắt buộc resulting_adr khi đã chốt
  if (/&#92;bTBD&#92;b|&#92;bTODO&#92;b/i.test(extractSection(body, 'Proposed Design') ?? '')) issues.push('Rule 5 [Clarity]: ...');
  if ((status === 'accepted' || status === 'rejected') &amp;&amp; (!resultingAdr || resultingAdr === 'pending')) {
    issues.push(&#96;Rule 7 [Traceability]: status is "&#36;{status}" but resulting_adr is missing or still "pending"&#96;);
  }
  // Luật 8: chặn mật khẩu CSDL, API key và cả 3 dải IP riêng chuẩn IETF RFC 1918 (10/8, 172.16/12, 192.168/16)
  for (const pat of SECRET_PATTERNS) {
    if (pat.re.test(raw)) issues.push(&#96;Rule 8 [Security]: detected potential &#36;{pat.name} inside RFC document&#96;);
  }
  return { /* id, status, totalWords, estimatedReadMinutes: Math.ceil(totalWords / 180), issues */ };
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Chạy từ thư mục gốc (Node 22.18+ / 23.6+ / 26+)</span>
node chay/swarch-2-5-rfc/01-rfc-readability-and-structure-linter.ts</code></pre>

<div class="out">=== RFC Readability &amp; Structure Audit: bad-rfcs ===
RFC-0099 | status=accepted | 181 words (~2 min) | TL;DR=102w | Q=0 | ADR=(none)
  FAIL (15 issues):
    - Rule 1 [Metadata]: missing review_deadline (async review needs a timebox)
    - Rule 1 [Metadata]: missing decision_target
    - Rule 1 [Reviewers]: need at least 2 reviewers other than author (0 found)
    - Rule 2 [Structure]: missing required section "## Non-Goals"
    - Rule 2 [Structure]: missing required section "## Failure Modes, Security &amp; Rollback Plan"
    - Rule 2 [Structure]: missing required section "## Open Questions"
    - Rule 3 [Readability]: TL;DR is 102 words (limit 90 so readers grasp the core in &lt; 1 min)
    - Rule 4 [Trade-offs]: Alternatives Considered has 1 option(s) (minimum 2 required)
    - Rule 4 [Trade-offs]: Option "Option A: Kafka + TimescaleDB" must state both "Good, because" and "Bad, because"
    - Rule 5 [Clarity]: Proposed Design contains vague TBD/TODO placeholders — move unknowns into Open Questions
    - Rule 6 [Review Focus]: Open Questions must include at least one numbered prompt ([Q1], [Q2]...)
    - Rule 7 [Traceability]: status is "accepted" but resulting_adr is missing or still "pending"
    - Rule 8 [Security]: detected potential Database URI with password inside RFC document
    - Rule 8 [Security]: detected potential API secret key pattern inside RFC document
    - Rule 8 [Security]: detected potential Private IETF RFC 1918 IP address inside RFC document
Summary (bad-rfcs): 1 RFC(s), 15 total issue(s)

=== RFC Readability &amp; Structure Audit: labflow-rfcs/rfcs ===
RFC-0005 | status=rejected | 299 words (~2 min) | TL;DR=42w | Q=1 | ADR=docs/adr/20260910-split-into-six-microservices.md
  PASS (0 issues)
RFC-0006 | status=accepted | 345 words (~2 min) | TL;DR=37w | Q=1 | ADR=docs/adr/20260815-async-redis-ai-safety-queue.md
  PASS (0 issues)
RFC-0007 | status=in-review | 850 words (~5 min) | TL;DR=63w | Q=3 | ADR=pending
  PASS (0 issues)
Summary (labflow-rfcs/rfcs): 3 RFC(s), 0 total issue(s)</div>

<p>Hãy nhìn điều vừa xảy ra: thay vì một senior mất 15 phút ngồi nhắc tay "bạn quên Non-Goals, dán lộ mật khẩu PostgreSQL và TL;DR dài lê thê", CI bắt trọn <strong>15 lỗi</strong> của <code>RFC-0099</code> trong tích tắc; trong khi cả ba bản RFC của LabFlow (<code>RFC-0005</code> bị bác bỏ, <code>RFC-0006</code> đã duyệt, <code>RFC-0007</code> đang review ~5 phút đọc) đều xanh sạch 0 lỗi.</p>

<h4>Demo 2 — Bộ phân loại góp ý Design Review, phát hiện Bikeshedding &amp; tự sinh lịch họp (<code>02-design-review-triage-and-readiness.ts</code>)</h4>
<p>Trước khi đặt lịch họp review đồng bộ, hãy đẩy tệp JSON góp ý bất đồng bộ qua Demo 2. Script thống kê từng nhãn mức độ, kiểm xem các vai bắt buộc đã xác nhận đủ chưa, cảnh báo <strong>bikeshedding</strong> khi có ít nhất 4 góp ý và tỷ lệ <code>[NIT]</code> chạm &ge; 50%, bắt <strong>giọng điệu công kích</strong>, tự sinh lịch họp gọn CHỈ chứa <code>[BLOCKER]</code> và <code>[QUESTION]</code> còn mở — và đề xuất thẳng <strong>HUỶ CUỘC HỌP</strong> khi review bất đồng bộ đã giải quyết xong hết:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Lõi phân loại góp ý &amp; công thức phát hiện bikeshedding trong chay/swarch-2-5-rfc/02-design-review-triage-and-readiness.ts</span>
const COMBATIVE_PATTERNS = [/why would anyone/i, /obviously wrong/i, /nobody does that/i, /this is terrible/i, /makes no sense/i];

export function triageReview(bundle: ReviewBundle): TriageResult {
  // Đếm góp ý mở/đã đóng theo từng nhãn mức độ và quét câu công kích
  for (const c of bundle.comments) {
    counts[c.severity][c.status]++;
    if (COMBATIVE_PATTERNS.some((re) =&gt; re.test(c.text))) combativeCommentIds.push(c.id);
  }
  const approvedRoles = new Set(bundle.signoffs.filter((s) =&gt; s.approved).map((s) =&gt; s.role));
  const missingSignoffRoles = bundle.requiredRoles.filter((r) =&gt; !approvedRoles.has(r));

  // Công thức ngưỡng bikeshedding: cảnh báo khi có &gt;= 4 góp ý và tỷ lệ [NIT] &gt;= 50%
  const totalComments = bundle.comments.length;
  const totalNits = counts.NIT.open + counts.NIT.resolved;
  const nitRatioPercent = totalComments === 0 ? 0 : Math.round((totalNits / totalComments) * 100);
  const bikesheddingWarning = totalComments &gt;= 4 &amp;&amp; nitRatioPercent &gt;= 50;

  // Cổng quyết định: BLOCKED -&gt; MEETING_NEEDED -&gt; SKIP_MEETING_READY_FOR_DECISION
  const decisionGate =
    counts.BLOCKER.open &gt; 0
      ? 'BLOCKED'
      : counts.QUESTION.open &gt; 0 || missingSignoffRoles.length &gt; 0
        ? 'MEETING_NEEDED'
        : 'SKIP_MEETING_READY_FOR_DECISION';
  return { rfcId: bundle.rfcId, counts, missingSignoffRoles, bikesheddingWarning, nitRatioPercent, combativeCommentIds, decisionGate, agendaItems };
}</code></pre>

<pre><code class="language-bash">node chay/swarch-2-5-rfc/02-design-review-triage-and-readiness.ts</code></pre>

<div class="out">=== Design Review Triage: RFC-0099 (RFC-0099-comments.json) ===
Comments: BLOCKER(open=2, resolved=0) | QUESTION(open=0, resolved=0) | SUGGESTION(open=1, resolved=0) | NIT(open=4, resolved=0)
Missing required sign-offs: Backend, VPS Ops, Security
WARNING [Bikeshedding]: 57% of comments are [NIT] — park style nits async, focus live time on blockers.
WARNING [Tone Check]: combative phrasing detected in B-03 — reframe as concrete failure/trade-off questions.
Decision Gate: BLOCKED
Generated Sync Agenda (30 min = 5m silent read + 20m unresolved threads + 5m wrap-up):
  - (10m) B-01 [BLOCKER] @lan-ops (VPS Ops): [Proposed Design] Kafka + TimescaleDB + 4 microservices will OOM our single 6 GB RAM VPS immedia...
  - (10m) B-02 [BLOCKER] @an-sec (Security): [Context &amp; Problem Statement] The RFC literally contains a hardcoded PostgreSQL password and internal IP 10....
  - (0m live) Parked 4 open [NIT] comment(s) to async PR threads.

=== Design Review Triage: RFC-0007 (RFC-0007-comments.json) ===
Comments: BLOCKER(open=0, resolved=1) | QUESTION(open=1, resolved=1) | SUGGESTION(open=0, resolved=1) | NIT(open=1, resolved=0)
Missing required sign-offs: IoT Firmware
Decision Gate: MEETING_NEEDED
Generated Sync Agenda (18 min = 5m silent read + 8m unresolved threads + 5m wrap-up):
  - (8m) C-03 [QUESTION] @hoa-iot (IoT Firmware): [Proposed Design / Q1] ESP32 SRAM can easily buffer 6 readings (30s) in a JSON array (~1.2 KB). Shoul...
  - (0m live) Parked 1 open [NIT] comment(s) to async PR threads.

=== Design Review Triage: RFC-0006 (RFC-0006-comments.json) ===
Comments: BLOCKER(open=0, resolved=1) | QUESTION(open=0, resolved=1) | SUGGESTION(open=0, resolved=1) | NIT(open=0, resolved=0)
Missing required sign-offs: none (all roles signed off)
Decision Gate: SKIP_MEETING_READY_FOR_DECISION
Recommendation: CANCEL sync meeting — 0 open blockers, 0 open questions, all roles signed off. Proceed to ADR.</div>

<p>Đặt ba kết quả cạnh nhau sẽ thấy sức mạnh của quy trình: <code>RFC-0099</code> bị chặn cứng (<code>BLOCKED</code>) kèm cảnh báo bikeshedding (57% là <code>[NIT]</code>) và nhắc chỉnh giọng công kích ở góp ý <code>B-03</code>; <code>RFC-0007</code> chỉ cần một buổi chốt siêu gọn <strong>18 phút</strong> xoay quanh duy nhất câu hỏi firmware <code>C-03 / Q1</code> trong khi gạt <code>C-05 [NIT]</code> ra luồng async; còn <code>RFC-0006</code> huỷ hẳn cuộc họp và bước thẳng sang viết <code>docs/adr/20260815-async-redis-ai-safety-queue.md</code>.</p>

<h4>Demo 3 — Bộ cổng kiểm CI tự động bằng <code>node:test</code> (<code>03-rfc-governance-ci.test.ts</code>)</h4>
<p>Dùng bộ test có sẵn <code>node:test</code> của Node.js (không cài gói ngoài), ta khoá toàn bộ năm luật quản trị RFC vào CI (bước đệm sớm cho tư duy fitness function ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>). Chú ý một chi tiết kỹ thuật CI rất quan trọng ở Gate 5: việc sinh lại mục lục <code>labflow-rfcs/rfcs/README.md</code> được tách sang script riêng (<code>node chay/swarch-2-5-rfc/generate-rfc-index.ts</code>), còn Gate 5 bên trong <code>node --test</code> <strong>chỉ đọc (read-only)</strong> tệp <code>README.md</code> trên đĩa rồi <code>assert.equal</code> cả nội dung lẫn mã băm SHA-256 với bản kỳ vọng từ <code>renderRfcIndex(goodDir)</code> — nhờ vậy CI sẽ đánh đỏ ngay nếu ai đó thêm/sửa RFC mà quên cập nhật mục lục:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Các cổng kiểm chính trong chay/swarch-2-5-rfc/03-rfc-governance-ci.test.ts</span>
test('Gate 1: Every LabFlow RFC passes structure, TL;DR, Non-Goals, trade-off and secret checks', () =&gt; {
  const reports = auditRfcDirectory(goodDir);
  assert.equal(reports.length, 3);
  for (const r of reports) assert.deepEqual(r.issues, [], &#96;&#36;{r.id}: &#36;{r.issues.join('; ')}&#96;);
});

test('Gate 3: Decision Gate blocks approval on open BLOCKERs and flags bikeshedding + combative tone', () =&gt; {
  const badTriage = triageReview(JSON.parse(fs.readFileSync(path.join(badDir, 'RFC-0099-comments.json'), 'utf8')));
  assert.equal(badTriage.decisionGate, 'BLOCKED');
  assert.equal(badTriage.bikesheddingWarning, true);
  assert.deepEqual(badTriage.combativeCommentIds, ['B-03']);
});

test('Gate 5: Committed RFC index README matches expected content and SHA-256 digest (no drift)', () =&gt; {
  const expected = renderRfcIndex(goodDir); // tính thuần trong bộ nhớ — tuyệt đối không ghi đè tệp trong CI
  const actual = fs.readFileSync(path.join(goodDir, 'README.md'), 'utf8');
  const actualDigest = crypto.createHash('sha256').update(actual).digest('hex').slice(0, 12);
  assert.equal(actual, expected.content, 'README.md drifted — run generate-rfc-index.ts');
  assert.equal(actualDigest, expected.sha256Short);
});</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Chỉ chạy script sinh lại mục lục khi thêm hoặc sửa một bản RFC:</span>
<span class="tok-comment"># node chay/swarch-2-5-rfc/generate-rfc-index.ts</span>
node --test chay/swarch-2-5-rfc/03-rfc-governance-ci.test.ts</code></pre>

<div class="out">Verified labflow-rfcs/rfcs/README.md | rows=3 | sha256=5dc4bd964ef5
✔ Gate 1: Every LabFlow RFC passes structure, TL;DR, Non-Goals, trade-off and secret checks (4.080375ms)
✔ Gate 2: Bad RFC fixture is caught for missing Non-Goals, missing Rollback, bloated TL;DR and secret leaks (0.357791ms)
✔ Gate 3: Decision Gate blocks approval on open BLOCKERs and flags bikeshedding + combative tone (0.514583ms)
✔ Gate 4: Fully resolved async review recommends SKIP_MEETING_READY_FOR_DECISION and links to ADR (0.298667ms)
✔ Gate 5: Committed RFC index README matches expected content and SHA-256 digest (no drift) (1.352125ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 102.159583</div>

<h4>Demo 4 — Bản Java 21 thuần &amp; "Bên Spring Boot"</h4>
<p>Nếu dự án OJT ở FPT Software hoặc đội backend của bạn dùng Java 21 + Spring Boot, bạn không cần cài thêm Node.js vào CI chỉ để kiểm RFC. Dưới đây là phần lõi của lớp kiểm toán viết bằng JDK 21 thuần (<code>chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</code>) dùng <code>record</code> của Java 21, <code>java.nio.file</code> và mã băm SHA-256. <em>So sánh phạm vi với Demo 1:</em> bản khởi đầu Java 21 gọn nhẹ này cố ý tập trung vào 4 nhóm cổng nghiêm trọng nhất trong CI — đủ 8 tiêu đề mục bắt buộc (thiếu 3 mục trên <code>RFC-0099</code>), câu hỏi mở đánh số <code>[Q1]</code> (1), bắt buộc gắn <code>resulting_adr</code> cho RFC đã chốt (1), và cả 3 mẫu rò rỉ bí mật / dải IP mạng riêng theo chuẩn IETF RFC 1918 gồm cả subnet Docker <code>172.16–31.x</code> (3) — tổng cộng <strong>8 vi phạm</strong> trên <code>RFC-0099</code>; trong khi Demo 1 bằng TypeScript kiểm sâu thêm hạn chót/reviewer trong frontmatter (+3), trần từ <code>TL;DR</code> (+1), cân bằng 2 phương án (+2) và chữ <code>TBD</code> trong <code>Proposed Design</code> (+1) thành 15 lỗi:</p>

<pre><code class="language-java"><span class="tok-comment">// Phần lõi kiểm toán trong chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</span>
private static final Pattern PRIVATE_IP = Pattern.compile(
    "&#92;&#92;b(?:10&#92;&#92;.&#92;&#92;d{1,3}&#92;&#92;.&#92;&#92;d{1,3}&#92;&#92;.&#92;&#92;d{1,3}|172&#92;&#92;.(?:1[6-9]|2&#92;&#92;d|3[01])&#92;&#92;.&#92;&#92;d{1,3}&#92;&#92;.&#92;&#92;d{1,3}|192&#92;&#92;.168&#92;&#92;.&#92;&#92;d{1,3}&#92;&#92;.&#92;&#92;d{1,3})&#92;&#92;b"
);

public static AuditSummary auditDirectory(Path dir) throws Exception {
    // Sắp xếp tệp RFC-XXXX*.md ổn định và nạp toàn bộ nội dung vào mã băm SHA-256
    for (Path file : files) {
        String content = Files.readString(file, StandardCharsets.UTF_8);
        for (String heading : REQUIRED_HEADINGS) {
            if (!content.contains(heading)) violations.add(name + ": missing required section '" + heading + "'");
        }
        if (!QUESTION_TAG.matcher(content).find()) violations.add(name + ": missing numbered Open Questions ([Q1], [Q2]...)");
        if (("accepted".equals(status) || "rejected".equals(status)) &amp;&amp; (adr.isEmpty() || "pending".equals(adr))) {
            violations.add(name + ": decided RFC (status=" + status + ") must link to a resulting_adr");
        }
        if (DB_SECRET.matcher(content).find()) violations.add(name + ": potential database credential leaked inside RFC");
        if (API_KEY.matcher(content).find()) violations.add(name + ": potential API secret key leaked inside RFC");
        if (PRIVATE_IP.matcher(content).find()) violations.add(name + ": internal IETF RFC 1918 private IP address leaked inside RFC");
    }
    return new AuditSummary(files.size(), violations, hexShortSha256);
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Chạy thẳng bằng JDK 21 (không cần Maven/Gradle)</span>
java chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</code></pre>

<div class="out">=== Java 21 RFC Readiness Audit: bad-rfcs ===
Files checked: 1 | SHA-256: 64252cd58bce
Status: FAIL (8 violations)
  - RFC-0099-bad-proposal.md: missing required section '## Non-Goals'
  - RFC-0099-bad-proposal.md: missing required section '## Failure Modes, Security &amp; Rollback Plan'
  - RFC-0099-bad-proposal.md: missing required section '## Open Questions'
  - RFC-0099-bad-proposal.md: missing numbered Open Questions ([Q1], [Q2]...)
  - RFC-0099-bad-proposal.md: decided RFC (status=accepted) must link to a resulting_adr
  - RFC-0099-bad-proposal.md: potential database credential leaked inside RFC
  - RFC-0099-bad-proposal.md: potential API secret key leaked inside RFC
  - RFC-0099-bad-proposal.md: internal IETF RFC 1918 private IP address leaked inside RFC

=== Java 21 RFC Readiness Audit: labflow-rfcs/rfcs ===
Files checked: 3 | SHA-256: 4e51fd71cc99
Status: PASS (0 violations)</div>

<p><strong>Bên Spring Boot:</strong> trong một repo Maven/Gradle Spring Boot thật, bạn gắn thẳng phương thức <code>JavaRfcReadinessAuditor.auditDirectory(Path)</code> vừa chạy ở trên vào một bài test JUnit 5 để <code>mvn test</code> đánh đỏ ngay bất kỳ Pull Request nào đưa vào một bản RFC thiếu mục bắt buộc hoặc lộ mật khẩu. <em>Lưu ý bắt buộc khi biên dịch Java:</em> chạy tệp đơn (<code>java chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</code>) hoạt động trực tiếp trên JDK 21 mà không cần dòng <code>package</code>, nhưng khi chép tệp đó vào <code>src/test/java/com/labflow/architecture/</code> trong dự án Maven/Gradle thì bạn <strong>bắt buộc phải đổi tên tệp thành <code>JavaRfcReadinessAuditor.java</code></strong> (khớp tên <code>public class JavaRfcReadinessAuditor</code>) <strong>và thêm <code>package com.labflow.architecture;</code> ở dòng đầu</strong> — nếu không <code>javac</code> sẽ báo lỗi biên dịch vì Java (JLS &sect;7.5) cấm lớp có <code>package</code> truy cập hoặc <code>import</code> lớp nằm ở unnamed package:</p>

<pre><code class="language-java"><span class="tok-comment">// src/test/java/com/labflow/architecture/RfcGovernanceTest.java</span>
<span class="tok-comment">// (Đoạn này không chạy trong bài — cần dự án Maven/Gradle Spring Boot có JUnit 5 và AssertJ;</span>
<span class="tok-comment">// hành vi lõi JavaRfcReadinessAuditor.auditDirectory đã chạy thật ở Demo 4 phía trên.)</span>
<span class="tok-comment">// Cách chép vào Maven/Gradle: đổi tên 04-JavaRfcReadinessAuditor.java -&gt; JavaRfcReadinessAuditor.java</span>
<span class="tok-comment">// trong src/test/java/com/labflow/architecture/ và thêm 'package com.labflow.architecture;' ở dòng 1.</span>
package com.labflow.architecture;

import org.junit.jupiter.api.Test;
import java.nio.file.Path;
import static org.assertj.core.api.Assertions.assertThat;

class RfcGovernanceTest {

    @Test
    void allRfcsMustPassStructureTraceabilityAndSecretChecks() throws Exception {
        Path rfcDir = Path.of("docs", "rfcs");
        var summary = JavaRfcReadinessAuditor.auditDirectory(rfcDir);

        assertThat(summary.filesChecked())
            .as("Expected at least one RFC in docs/rfcs")
            .isGreaterThan(0);
        assertThat(summary.violations())
            .as("RFC governance violations found (SHA-256=%s)", summary.sha256Short())
            .isEmpty();
    }
}</code></pre>

<h3>6. Đánh đổi của quy trình RFC và ADR-0017 cho LabFlow AI</h3>
<p>Kiến trúc luôn là đánh đổi — kể cả chính quy trình bạn chọn để quản trị các quyết định kiến trúc:</p>

<table>
<thead>
  <tr>
    <th>Được gì</th>
    <th>Mất gì</th>
    <th>Khi nào KHÔNG viết RFC</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>Bắt sớm các điểm mù chí mạng (tràn RAM VPS, đua <code>concurrency:</code>, rò bucket R2 production) ngay trên giấy với chi phí gần như bằng 0.</td>
    <td>Mất 2–4 giờ viết chỉn chu và chờ cửa sổ góp ý bất đồng bộ 48–72 giờ trước khi bắt tay code phần nặng.</td>
    <td><strong>Thay đổi cửa hai chiều:</strong> sửa bug nhỏ, refactor nội bộ trong một module, chỉnh giao diện có thể quay xe trong một PR.</td>
  </tr>
  <tr>
    <td>Tạo sân chơi công bằng cho người trầm tính, đồng đội làm từ xa và người yếu tiếng Anh kịp đọc kỹ rồi viết góp ý sắc nét.</td>
    <td>Đòi hỏi kỷ luật đọc trước hạn chót và gắn nhãn mức độ nghiêm trọng trung thực từ mọi reviewer.</td>
    <td><strong>Sự cố khẩn cấp trên production (P0 outage):</strong> cứu hệ thống trước, viết postmortem và RFC/ADR khắc phục căn cơ sau.</td>
  </tr>
  <tr>
    <td>Để lại dấu vết lịch sử mạch lạc chảy thẳng vào ADR (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>), đồ án tốt nghiệp và câu chuyện phỏng vấn.</td>
    <td>Nếu thiếu điều phối, dễ biến chất thành thủ tục rườm rà hoặc cãi vặt bikeshedding.</td>
    <td><strong>Bản thử nghiệm vứt bỏ trong 1 ngày / hackathon:</strong> làm spike nhanh lấy số đo thật trước, rồi mới viết RFC có bằng chứng.</td>
  </tr>
</tbody>
</table>

<p>Nối tiếp sổ cái MADR 4.0 từ <code>ADR-0016</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Bài 2.4</a>), ta chốt quyết định quy trình cuối cùng của Chương 2 cho LabFlow AI bằng <strong><code>ADR-0017</code></strong> (nguyên văn tệp Markdown MADR 4.0 đầy đủ trong Git, kèm tóm tắt tiếng Việt ngay bên dưới):</p>

<pre><code class="language-text"><span class="tok-comment"># docs/adr/20261202-adopt-lightweight-rfc-and-design-review-process.md (ADR-0017)</span>
---
id: ADR-0017
status: accepted
date: 2026-12-02
decision-makers: [labflow-squad]
---

# Adopt Lightweight Async-First RFCs and Severity-Tagged Design Reviews

## Context and Problem Statement
LabFlow AI now has C4 diagrams in Structurizr DSL (ADR-0013, ADR-0014), MADR 4.0 decision
records (ADR-0015), and an arc42 skeleton (ADR-0016). However, we lacked a lightweight way
to debate hard-to-reverse changes BEFORE coding, leading either to long unfocused Discord
calls or silent assumptions that break our 6 GB VPS and sandbox rules.

## Decision Drivers
- One-way door changes (new infra, shared schema/API changes, cross-role flows, security/cost
  risks) must expose failure modes and rollback plans before heavy coding starts.
- Reviews must stay inclusive for quiet thinkers and remote teammates (async-first 48-72h)
  while keeping RFC reading time under ~10 minutes.
- Mechanical structure, secret/IP hygiene, and RFC-to-ADR links must be verifiable in CI,
  while small two-way door PRs must skip the RFC queue to prevent bureaucracy.

## Considered Options
- Option 1: Lightweight Git-based RFCs (2-5 pages, 48-72h async review, severity tags,
  optional 30m sync review only for unresolved [BLOCKER]/[QUESTION] threads) + CI linter.
- Option 2: Ad-hoc verbal meetings on Discord/Slack with no written proposal.
- Option 3: Mandatory formal RFC committee for every feature ticket regardless of size.

## Decision Outcome
Chosen option: **Option 1**, triggered strictly for one-way door changes (new infra,
shared schema/API changes, cross-role flows, or security/cost risks). Every decided RFC
MUST link to its resulting ADR and freeze once closed.

### Consequences
- Good, because hidden assumptions and secret leaks are caught before coding starts, and
  meetings are skipped whenever async sign-off reaches zero open blockers/questions.
- Bad, because one-way door features incur a 48-72h review window before merging code.
- Neutral, because small two-way door PRs bypass RFCs entirely to avoid bureaucracy.

### Confirmation
Verified on every Pull Request by &#96;node --test chay/swarch-2-5-rfc/03-rfc-governance-ci.test.ts&#96;
(5/5 CI gates green, including read-only SHA-256 drift verification of &#96;labflow-rfcs/rfcs/README.md&#96;)
and &#96;java chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java&#96; (0 violations).

## Pros and Cons of the Options

### Option 1: Lightweight Git-based RFCs + Async-First Severity-Tagged Review + CI Linter
- Good, because inverted-pyramid RFCs (TL;DR &lt;= 90 words, Non-Goals, Rollback, numbered [Q1]..[Qn])
  catch blind spots and secret leaks early and feed directly into immutable MADR entries.
- Good, because severity tags and the bikeshedding detector cancel unnecessary live calls when
  async review reaches zero open blockers and questions.
- Bad, because authors invest 2-4 hours upfront and wait 48-72h for async feedback before
  merging one-way door changes.

### Option 2: Ad-hoc verbal meetings on Discord/Slack with no written proposal
- Good, because teams can start coding immediately with zero upfront writing time.
- Bad, because spoken assumptions vanish by Friday, loud voices dominate quiet specialists
  (HiPPO effect), and CI cannot verify rollback plans, secret hygiene, or ADR links.

### Option 3: Mandatory formal RFC committee for every feature ticket regardless of size
- Good, because every change receives formal multi-role oversight before code is written.
- Bad, because forcing full RFCs on small two-way door PRs causes severe RFC fatigue, stalls
  delivery, and encourages rubber-stamp approval after coding is already done.</code></pre>

<p><strong>Tóm tắt tiếng Việt của <code>ADR-0017</code>:</strong> Dựa trên 3 động lực (phát hiện sớm rủi ro/rollback trước khi code các thay đổi cửa một chiều, giữ buổi review công bằng dưới 10 phút đọc, và kiểm được bằng CI mà không gây quan liêu cho PR nhỏ), LabFlow AI chọn <strong>Phương án 1</strong> (RFC rút gọn trên Git, 48–72 giờ góp ý bất đồng bộ có nhãn mức độ, chỉ họp 30 phút khi còn <code>[BLOCKER]</code>/<code>[QUESTION]</code>) và kiểm xác nhận tự động qua <code>03-rfc-governance-ci.test.ts</code> (5/5 cổng xanh, gồm kiểm chống lệch SHA-256 cho <code>README.md</code>) lẫn bản kiểm toán Java 21. Phương án 2 (họp miệng không tài liệu) bị loại vì dễ dính HiPPO và quên giả định, còn Phương án 3 (bắt mọi ticket làm RFC) bị loại vì gây mệt mỏi RFC và đóng dấu hình thức.</p>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Thông lệ công khai ở các công ty công nghệ &amp; dự án mã nguồn mở lớn:</strong> Nhiều tổ chức kỹ thuật tách rạch ròi tài liệu đề xuất trước khi code với tài liệu sống — chẳng hạn Google dùng <em>Design Docs</em> gọn tập trung vào đánh đổi và bối cảnh trước khi triển khai, Amazon phổ biến văn hoá viết tường thuật kèm <strong>khối đọc im lặng đầu buổi họp</strong> để ai cũng thật sự đọc trước khi nói, còn các hệ sinh thái mã nguồn mở như <strong>Rust</strong>, <strong>React</strong> và <strong>Vue</strong> vận hành hẳn kho RFC công khai trên GitHub để phản biện qua Pull Request trước khi đưa vào lộ trình chính thức.</li>
  <li><strong>Khi đi OJT ở FPT Software hoặc công ty outsourcing:</strong> Khách hàng thường đòi bảng Excel Basic Design / Detailed Design (BD/DD) hoặc bảng Q&amp;A / Change Request (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-5-qa-cr">Agile Teamwork 9.5</a>). Ngay cả khi dự án không bắt buộc RFC, việc bạn chủ động viết một bản <strong>Mini-RFC 1 trang</strong> bằng tiếng Anh đơn giản (TL;DR, Non-Goals, 2 phương án, Rủi ro/Rollback, 2 câu hỏi mở) gửi Tech Lead hoặc BrSE trước 24 giờ khi đụng vào module quan trọng sẽ giúp bạn ghi điểm cực mạnh — cho thấy tư duy kỹ sư cẩn trọng thay vì kiểu thực tập sinh "cứ code đại rồi sửa sau".</li>
  <li><strong>Trong đồ án nhóm SWP391 / SEP490 ở FPTU:</strong> Thay vì gọi Discord 3 tiếng đêm khuya rồi tới thứ Sáu chẳng ai nhớ đã chốt gì, hãy đẩy một tệp <code>RFC-XXXX.md</code> dài 2 trang lên Pull Request GitHub, yêu cầu 2 bạn trong nhóm bình luận kèm nhãn <code>[BLOCKER]</code> / <code>[QUESTION]</code> / <code>[NIT]</code> trong 24 giờ, và chỉ mở cuộc gọi 20 phút cho các điểm chưa thống nhất. Bạn vừa bớt cãi vã, vừa có sẵn bằng chứng cực thuyết phục khi bảo vệ trước hội đồng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-3-giao-tiep">Bài 12.3</a>).</li>
  <li><strong>Nối sang các bài tiếp theo:</strong> Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Lab 2.6</a>, bạn sẽ lắp trọn bộ C4, MADR, arc42 và RFC cho Mốc dự án 2. Sau này, <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Chương 11 (ATAM)</a> dạy cách tổ chức đánh giá kiến trúc đa bên bài bản cho hệ thống lớn, còn <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Bài 12.2</a> đi sâu vào Advice Process (ai có quyền chốt quyết định).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "RFC khác gì với ADR và khác gì với tài liệu SRS/SDS bạn làm ở trường?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> <strong>RFC</strong> là bản đề xuất ngắn viết <em>trước khi code</em> để mời đồng đội phản biện phương án, rủi ro và câu hỏi mở trước khi làm việc khó đảo ngược; chốt xong thì RFC đóng băng. <strong>ADR</strong> ghi lại quyết định cuối cùng ngắn gọn, bất biến (chọn gì, loại gì, vì sao) ngay sau khi chốt. Còn tài liệu sống như <strong>arc42</strong> (hoặc bản SDS được cập nhật liên tục) mô tả hệ thống <em>hiện tại</em> đang chạy thế nào.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không sửa thẳng vào bản RFC cho nó luôn khớp với code hiện tại?" &rarr; Vì RFC lưu giữ bối cảnh tranh luận và các phương án tại một thời điểm lịch sử; sửa đè lên nó vừa xoá mất dấu vết lý do cũ, vừa tạo ra một tài liệu tham chiếu hiện tại kém rõ ràng hơn hẳn arc42/C4.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đánh đồng RFC với ADR là một, hoặc hiểu nhầm RFC là bản đặc tả kiểu thác nước dài 40 trang viết từ đầu dự án.</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 năm — "Đội mình viết design doc dài 12 trang mà chẳng ai chịu đọc. Bạn sẽ sửa mẫu tài liệu và quy trình thế nào để mọi người thật sự đọc và góp ý?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Áp dụng <strong>kim tự tháp ngược</strong>: rút về 2–5 trang, đặt ngay <code>TL;DR</code> (&le; 90 từ), mục <code>Non-Goals</code> và các <code>Open Questions</code> đánh số gắn đúng vai trò (<code>[Q1]</code>, <code>[Q2]</code>) ở vị trí dễ thấy. Chuyển sang <strong>review bất đồng bộ-trước 48–72 giờ</strong> có nhãn mức độ (<code>[BLOCKER]</code>, <code>[QUESTION]</code>, <code>[SUGGESTION]</code>, <code>[NIT]</code>); huỷ cuộc họp nếu không còn blocker/question nào, còn nếu phải họp 30 phút thì dành 5 phút đầu đọc im lặng và chỉ bàn đúng các luồng chưa chốt.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu tác giả rất vội, hai mục nào bạn kiên quyết không cho phép cắt bỏ?" &rarr; <code>Non-Goals</code> (chặn lạc đề phình phạm vi khi review) và <code>Failure Modes &amp; Rollback</code> (bảo vệ production khi giả định sai).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đề xuất "bắt buộc họp 90 phút và trình chiếu 30 slide" — cách này chỉ làm người nghe tắt não nhanh hơn.</li>
    </ul>
  </li>
  <li><strong>Mid / Senior (2–3+ năm) — "Trong buổi design review, hai senior tranh luận rất căng về Kafka vs Redis Stream và không khí bắt đầu căng thẳng. Bạn xử lý thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Kéo cuộc tranh luận về các ràng buộc đo được và kịch bản lỗi thay vì khẩu vị công cụ ("Trên VPS 6 GB RAM với 8 req/giây bình thường và đỉnh 80 req/giây, đúng tình huống lỗi nào làm Redis Stream gãy?"). Gạt hết <code>[NIT]</code> ra luồng async. Nếu nút thắt nằm ở một con số thực nghiệm chưa rõ, giao một <strong>time-boxed spike 1 ngày</strong> đo số thật; nếu chỉ là khác biệt đánh đổi, Decider áp dụng <strong>Disagree and Commit</strong> kèm điều kiện số rõ ràng trong ADR để biết khi nào quay lại xem xét.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu một trong hai người là sếp trực tiếp của bạn (hiệu ứng HiPPO) thì sao?" &rarr; Thu thập giả định và rủi ro bằng văn bản trước buổi họp và đối chiếu phương án dựa trên Kịch bản thuộc tính chất lượng đã thống nhất từ đầu thay vì dựa vào cấp bậc.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời "họp tiếp và biểu quyết cho tới khi 100% mọi người đồng ý" — chờ đồng thuận tuyệt đối làm tê liệt tiến độ và thưởng cho người có sức nói lâu nhất.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "Khi nào bạn CHỦ ĐỘNG khuyên đội ĐỪNG viết RFC? Và dấu hiệu nào cho thấy quy trình RFC đã biến thành thủ tục quan liêu?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Bỏ qua RFC cho thay đổi <strong>cửa hai chiều</strong> (refactor cục bộ, tính năng nhỏ đảo ngược được trong một PR), xử lý sự cố khẩn P0, và các bản spike thử nghiệm dùng 1 ngày rồi bỏ. Dấu hiệu quan liêu: tác giả code xong rồi mới viết RFC để hợp thức hoá, RFC mở cả tuần không ai bình luận, hoặc các buổi review toàn cãi <code>[NIT]</code> (bikeshedding) trong khi sự cố production vẫn nổ từ các kịch bản lỗi không ai hỏi tới.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Bạn vực lại một văn hoá review đang độc hại hoặc hình thức bằng cách nào?" &rarr; Làm gương từ chính Tech Lead: tự đưa bản nháp RFC còn thô của mình ra xin phản biện, công khai cảm ơn người tìm thấy lỗ hổng sớm, giữ kỷ luật nhãn mức độ và chốt trần thời gian review 48–72 giờ.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói "càng nhiều tài liệu càng tốt" mà quên mất chi phí trễ tiến độ và hội chứng mệt mỏi RFC.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-2-5-rfc/01-rfc-readability-and-structure-linter.ts</code> và <code>node chay/swarch-2-5-rfc/02-design-review-triage-and-readiness.ts</code> để tận mắt thấy 15 lỗi cấu trúc/bảo mật cùng cảnh báo 57% bikeshedding trên <code>RFC-0099</code> so với kho <code>labflow-rfcs/</code> sạch lỗi.</li>
  <li>Sửa tệp <code>chay/swarch-2-5-rfc/bad-rfcs/RFC-0099-bad-proposal.md</code> (hoặc chép sang một tệp mới <code>RFC-0008-...md</code> trong <code>labflow-rfcs/rfcs/</code>) sao cho vượt qua đủ cả 15 kiểm tra của Demo 1: ở phần frontmatter, bổ sung <code>review_deadline</code>, <code>decision_target</code>, ít nhất 2 <code>reviewers</code> khác <code>@dev-new</code>, và điền đường dẫn <code>resulting_adr</code> thật hoặc đổi <code>status</code> từ <code>accepted</code> sang <code>in-review</code> kèm <code>resulting_adr: pending</code>; xoá mật khẩu PostgreSQL, API key và IP mạng riêng IETF RFC 1918 bị rò; rút gọn <code>TL;DR</code> xuống &le; 90 từ; xoá chữ <code>TBD</code> mơ hồ trong <code>## Proposed Design</code>; thêm <code>## Non-Goals</code>; bổ sung dòng <code>Bad, because</code> cho <code>Option A</code> cùng một phương án thay thế thứ hai đủ cả <code>Good, because</code> và <code>Bad, because</code>; thêm mục <code>## Failure Modes, Security &amp; Rollback Plan</code> (nêu rõ đường quay xe); và thêm mục <code>## Open Questions</code> kèm các câu hỏi đánh số <code>[Q1]</code>/<code>[Q2]</code>. Chạy lại Demo 1 tới khi ra <code>PASS (0 issues)</code>.</li>
  <li>Mở <code>chay/swarch-2-5-rfc/labflow-rfcs/reviews/RFC-0007-comments.json</code>, đóng góp ý <code>C-03</code> (đổi <code>"status": "resolved"</code> và điền 1 câu chốt thống nhất mảng JSON 1..10 mẫu) đồng thời đổi <code>@hoa-iot</code> thành <code>"approved": true</code>. Chạy lại Demo 2 và nhìn <code>RFC-0007</code> tự động chuyển từ <code>MEETING_NEEDED</code> sang <code>SKIP_MEETING_READY_FOR_DECISION</code> (ngay cả khi <code>C-05 [NIT]</code> vẫn đang mở!).</li>
  <li>Khôi phục lại các tệp mẫu ban đầu (và nhớ <strong>xoá tệp <code>labflow-rfcs/rfcs/RFC-0008-...md</code></strong> nếu bạn đã tạo bản sao ở bước 2 để bộ mẫu 3 RFC ở Gate 1 và kiểm tra chống lệch chỉ đọc trên <code>README.md</code> ở Gate 5 khớp lại với kho gốc) rồi chạy <code>node --test chay/swarch-2-5-rfc/03-rfc-governance-ci.test.ts</code> và <code>java chay/swarch-2-5-rfc/04-JavaRfcReadinessAuditor.java</code> để xác nhận cả 5 cổng CI lẫn bản kiểm toán Java 21 đều xanh.</li>
</ol>
<p><strong>Đạt khi:</strong> Bản RFC bạn sửa vượt qua Demo 1 với <code>0 issues</code>, Demo 2 chuyển <code>RFC-0007</code> sang <code>SKIP_MEETING_READY_FOR_DECISION</code> sau khi đóng <code>C-03</code> và đủ sign-off IoT, và Demo 3 báo <code>pass 5 / fail 0</code> sau khi khôi phục tệp mẫu.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Engineering RFC (Đề xuất kỹ thuật xin góp ý)</span><span class="v">Tài liệu đề xuất ngắn viết trước khi code để mời phản biện phương án, rủi ro và câu hỏi mở trước khi làm việc khó đảo ngược.</span></div>
  <div class="kv"><span class="k">One-Way Door vs Two-Way Door (Cửa 1 chiều vs Cửa 2 chiều)</span><span class="v">Bộ lọc quyết định: viết RFC cho lựa chọn khó đảo ngược (cửa 1 chiều), bỏ qua cho thay đổi nhỏ dễ sửa (cửa 2 chiều).</span></div>
  <div class="kv"><span class="k">Non-Goals (Cái KHÔNG làm)</span><span class="v">Danh sách tường minh những việc cố tình không làm trong đợt này — tường lửa mạnh nhất chống phình phạm vi khi review.</span></div>
  <div class="kv"><span class="k">Async-First Review (Review bất đồng bộ-trước)</span><span class="v">Thu thập góp ý bằng văn bản trong 48–72 giờ trước khi họp, chỉ họp khi còn điểm chưa chốt — hoặc huỷ luôn cuộc họp.</span></div>
  <div class="kv"><span class="k">Comment Severity Tags (Nhãn mức độ góp ý)</span><span class="v">Tiền tố <code>[BLOCKER]</code>, <code>[QUESTION]</code>, <code>[SUGGESTION]</code>, <code>[NIT]</code> giúp phân tách lỗi chặn duyệt với góp ý nhỏ về trình bày.</span></div>
  <div class="kv"><span class="k">Bikeshedding (Cãi chuyện mái nhà xe đạp)</span><span class="v">Hiện tượng đốt quá nhiều thời gian tranh cãi chi tiết nhỏ nhặt trong khi bỏ qua rủi ro kiến trúc lớn.</span></div>
  <div class="kv"><span class="k">HiPPO (Ý kiến người lương/chức cao nhất)</span><span class="v">Phản mẫu khi giọng nói của người chức cao nhất lấn át bằng chứng và khiến chuyên gia trẻ im lặng dù thấy lỗi thật.</span></div>
  <div class="kv"><span class="k">Time-Boxed Spike (Thử nghiệm giới hạn thời gian)</span><span class="v">Một bản thử nghiệm ngắn có trần giờ rõ ràng (vd 4–8 giờ) để đo số liệu thật và phá bế tắc trong buổi review.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Bốn tài liệu, bốn vai trò không chồng chéo:</strong> <strong>RFC</strong> dùng để tranh luận <em>trước khi code</em> (và đóng băng sau khi chốt), <strong>ADR</strong> ghi lại quyết định bất biến, <strong>arc42 + C4</strong> giữ bản đồ sống hiện tại, còn <strong>IETF RFC</strong> là chuẩn Internet công khai.</li>
  <li><strong>Chọn lọc khi nào mở RFC:</strong> Dùng phép thử Cửa 1 chiều — chỉ viết RFC cho ranh giới khó đổi, ảnh hưởng nhiều vai hoặc rủi ro lỗi/bảo mật/chi phí; bỏ qua cho PR nhỏ dễ đảo ngược để tránh mệt mỏi RFC.</li>
  <li><strong>Viết cho người chỉ có 10 phút đọc:</strong> Áp dụng kim tự tháp ngược — TL;DR &le; 90 từ, <code>Non-Goals</code> tường minh, &ge; 2 phương án trung thực, mục <code>Failure Modes, Security &amp; Rollback</code> cụ thể và <code>Open Questions</code> đánh số gắn vai trò.</li>
  <li><strong>Vận hành review bất đồng bộ-trước:</strong> Dành 48–72 giờ góp ý bằng văn bản có gắn nhãn mức độ; huỷ cuộc họp khi hết blocker và câu hỏi mở, hoặc họp gọn 30 phút có 5 phút đầu đọc im lặng.</li>
  <li><strong>Hỏi để thiết kế tốt lên, không để thắng:</strong> Đứng cùng chiến tuyến với tác giả để soi giả định yếu; dùng bộ 5 ống kính đặt câu hỏi, gạt <code>[NIT]</code> ra luồng async để chặn bikeshedding, và phá bế tắc bằng spike giới hạn giờ hoặc Disagree &amp; Commit.</li>
  <li><strong>Tự động hoá kiểm soát cơ học trong CI:</strong> Để script Node.js/TypeScript hoặc Java 21 tự bắt lỗi thiếu Non-Goals, thiếu Rollback, rò mật khẩu/IP nội bộ, cảnh báo bikeshedding và thiếu liên kết <code>RFC &rarr; ADR</code>.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Trang cộng đồng chính thức về ADR &amp; MADR — nơi các bản RFC sau khi chốt được cô đọng thành quyết định kiến trúc bất biến.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">Bộ khung tài liệu kiến trúc arc42</span><span class="lc-sub">Bộ khung tài liệu sống 12 mục được cập nhật ngay khi một bản RFC được chấp nhận và triển khai xong.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 (c4model.com)</span><span class="lc-sub">Sơ đồ ngữ cảnh và container tối giản giúp mục Thiết kế đề xuất trong RFC quét nhanh trong vài giây.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Team Topologies</span><span class="lc-sub">Các mẫu phân ranh giới đội và tải nhận thức — rất hữu ích để xác định đúng vai trò bắt buộc review RFC đa đội.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Đề cương iSAQB CPSA-F</span><span class="lc-sub">Tổ chức chứng chỉ kiến trúc phần mềm chính thức bao phủ kỹ năng giao tiếp, tài liệu hoá và đánh giá thiết kế.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:test, node:fs, node:crypto)</span><span class="lc-sub">Tài liệu tham chiếu cho các module dựng sẵn giúp chạy trọn bộ cổng kiểm RFC CI không cần cài thêm gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2 & 🛠 Milestone 2: Audit & Sync a Chapter 2 Living Documentation Bundle|||2.6 — 🧪 Lab 2 + 🛠 Mốc dự án 2: Kiểm toán và đồng bộ Bộ tài liệu Kiến trúc sống Chương 2",
      slug: "swarch-2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab tổng hợp Chương 2: chữa 6 lỗi hồ sơ tài liệu kiến trúc LabFlow (C4 & lệch Mức 3, Structurizr DSL, MADR, arc42/ISO 42010, RFC & review, truy vết + ADR-0018) chạy thật Node.js/Java 21 và hoàn thành Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Chapter 2 Lab &amp; Course Project Milestone 2</span>
<h2>Audit, repair, and synchronize a Chapter 2 Living Documentation Bundle before Sprint 2</h2>
<p class="lead">Diagrams and docs only earn trust when they stay locked to real code, real decisions, and automated CI checks. In this lab you inherit a rushed Chapter 2 <strong>Living Documentation Bundle</strong> for <strong>LabFlow AI — Equipment Checkout &amp; Overdue Notice</strong> containing six real documentation-and-code defects spanning every lesson of Chapter 2 — a library drawn as a C4 Container with Level 3 controller drift and a leaky local sandbox, a Structurizr DSL leaking database credentials and stale PlantUML/Mermaid exports, conflicting accepted ADRs with Justification Theater, an arc42 Building Block View containing a ghost container plus Copy-Paste SQL Rot and a missing Security Reviewer, a bloated 138-word RFC TL;DR with an unresolved <code>[BLOCKER]</code> and combative review comment, and missing <code>ADR-0018</code> with broken end-to-end traceability — turn all six gates from RED to GREEN in Node.js (with a deterministic DSL-to-PlantUML/Mermaid compiler, an ISO/IEC/IEEE 42010 Stakeholder Reading Budget report, a 5-test <code>node:test</code> suite, and a Java 21 / Spring Boot counterpart), and deliver <strong>Milestone 2</strong> for your own capstone project.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">SWD392 1.2 (Core UML diagrams)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 (C4 &amp; ADR overview)</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do">Reading Legacy Code 2.5 (Sketching C4 from code)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Milestone 17 (First database ADR)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork 5.3 (Intro to Design Docs &amp; RFCs)</a>, and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Solo Team Project 5.7 (Report 4 SDS &amp; 3-hat review)</a>. We do not re-teach those introductory concepts here.</p></div>

<p>Instead, this lab integrates all five lessons of Chapter 2 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1 C4 Model</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2 Diagrams as Code</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3 MADR Lifecycle</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4 arc42 &amp; ISO 42010</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">2.5 RFC &amp; Design Review</a>) into one Sprint 2 Documentation Governance Gate and builds <strong>Milestone 2</strong> directly on top of your <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Milestone 1 Architecture Charter</a>.</p>

<h3>1. Real-world brief &amp; the six Chapter 2 defects to fix</h3>
<p><strong>Everyday analogy:</strong> Think of the engineering handover binder for a newly constructed university electronics lab. Four documents must agree with the physical building down to the last breaker box: (1) the zoomed floor plans (C4) showing rooms vs. movable furniture, (2) the single CAD blueprint (Structurizr DSL) from which every printed sheet is exported automatically, (3) the append-only change-order ledger (MADR) where canceled electrical choices are crossed out with a link to the replacement instead of erased with correction fluid, and (4) the pre-construction design review memo (RFC) proving every safety blocker was resolved before pouring concrete. If the floor plan shows a room that was never built while electricians wire around the safety breaker anyway, someone gets shocked on opening day.</p>
<p><strong>Your ticket (Sprint 2 Architecture Documentation Gate — LabFlow Equipment Checkout &amp; Overdue Notice):</strong> Your FPTU capstone squad (or FPT Software OJT team) is preparing Sprint 2 for <strong>Equipment Checkout &amp; Overdue Notice</strong>: students scan an oscilloscope QR code to check out hardware, return it at the lab desk, and overdue items trigger reminder emails plus idempotent fine notices to <strong>Campus Finance ERP</strong> without blocking student check-in behind Cloudflare. A teammate hurriedly committed <code>chay/swarch-2-6-lab/starter/</code> the night before review. Your Tech Lead asks you to run the 6-gate documentation auditor, repair every defect without weakening the gate, recompile deterministic diagrams and the ADR index, verify all 5 automated tests in <code>node:test</code> (including Level 3 boundary enforcement and ADR append-only immutability), commit <code>ADR-0018</code>, and run the Java 21 parity auditor.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 (2.1)</span><span class="lz-t">C4 &amp; Level 3 Drift</span><span class="lz-d">Remove library <code>Prisma ORM</code> from Level 2 Containers, fix lazy <code>uses</code> / bidirectional arrows, isolate <code>LocalSandbox</code> storage/SMTP, move Docker builds off VPS, and stop <code>CheckoutController</code> from bypassing <code>CheckoutService</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 (2.2)</span><span class="lz-t">DSL &amp; Freshness</span><span class="lz-d">Scrub the leaked <code>postgres://</code> password and private IP from <code>workspace.dsl</code>, fix undeclared <code>ghost_billing_worker</code>, and regenerate deterministic <code>.puml</code>/<code>.mmd</code> + <code>manifest.json</code> SHA-256 hashes.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 (2.3)</span><span class="lz-t">MADR Lifecycle</span><span class="lz-d">Mark old sync ERP ADR as <code>superseded</code> (keeping its body intact), add bidirectional <code>superseded-by</code> &harr; <code>supersedes</code> links, list &ge; 2 honest options with <code>Bad, because</code> cons, scrub private IP, and sync <code>docs/adr/README.md</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 (2.4)</span><span class="lz-t">arc42 &amp; ISO 42010</span><span class="lz-d">Remove ghost container <code>LegacyBillingCron</code> and Copy-Paste SQL DDL from <code>05-building-blocks.md</code>, replace <code>TBD</code>/<code>TODO</code> in <code>11-risks.md</code> with real operational risks, and add <code>Security Reviewer</code> to <code>stakeholder-matrix.json</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5 (2.5)</span><span class="lz-t">RFC &amp; Review Triage</span><span class="lz-d">Tighten <code>RFC-0008</code> <code>TL;DR</code> from 138 words down to &le; 90 words, add <code>Non-Goals</code> and <code>Failure Modes &amp; Rollback</code>, link <code>decisionAdr</code>, resolve QA's <code>[BLOCKER]</code>, and reframe the combative comment constructively.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 6 (2.1–2.5)</span><span class="lz-t">ADR-0018 &amp; Traceability</span><span class="lz-d">Author complete <code>ADR-0018</code>, verify full chain <code>RFC-0008 &rarr; ADR 20261120 &rarr; arc42/09 &rarr; workspace.dsl</code>, pass all 5 <code>node:test</code> checks, and verify Java 21 parity.</span></div>
</div>

<p><strong>What if…</strong> the team merged <code>starter/</code> as-is? Two students scanning the same oscilloscope QR code at once would silently overwrite each other's active loan because <code>CheckoutController</code> bypassed <code>CheckoutService</code>; pasting <code>workspace.dsl</code> into a public renderer would expose a real database password and private IP; a new intern following <code>LocalSandbox</code> docs would push test photos into the production Cloudflare R2 bucket and fire real overdue emails to fake student addresses; and during thesis defense, the committee would spot <code>LegacyBillingCron</code> in Section 5 that does not exist anywhere in the diagrams or codebase.</p>

<div class="note-ct"><p><strong>Real production reminders from cuongthai.com:</strong> Every deployment and documentation guard in this lab comes straight from real incidents running <strong>cuongthai.com</strong> (Cloudflare &rarr; nginx &rarr; Docker Compose on one 6 GB RAM VPS, media on Cloudflare R2). On <strong>10/10/2026</strong>, running dev/test locally with production R2 keys left <strong>98 test files</strong> on the production bucket and triggered real automated report emails that bounced to fake addresses — solved by auto-enabled storage and email sandboxes whenever not in production. Building Docker images directly on the 6 GB VPS previously triggered OS OOM kills (<code>exit 137</code>) during parallel builds and swelled build cache to <code>7.6 GB</code> on PostgreSQL's disk (and on <strong>18/08/2026</strong> a deploy failed with <code>no space left on device</code> at <code>1.8 GB</code> free, while the same day a wrong Alpine/musl Dockerfile for a glibc Prisma engine caused ~7 minutes of <code>502</code> downtime). On <strong>23/09/2026</strong>, deploying unpinned <code>HEAD</code> leaked 26 undeployed commits to GitHub — proving why generated docs and releases must lock to exact hashes and commits. Finally, Cloudflare cuts requests after ~100–125 seconds (HTTP <code>524</code>), which is why <code>RFC-0008</code> moves slow ERP fine posts off the synchronous HTTP request into an outbox worker.</p></div>

<p><strong>Attacker &amp; failure angle (how sloppy architecture docs directly create incidents):</strong></p>
<ul>
  <li><strong>Credential &amp; internal topology leak in Diagrams as Code (Gates 1, 2 &amp; 3):</strong> Embedding <code>postgres://admin:LabSecret2026@10.0.4.22:5432/labflow</code> inside <code>workspace.dsl</code> or private IP <code>10.0.4.22</code> inside ADRs turns every diagram export (especially through public rendering servers like <code>plantuml.com</code>) and public portfolio repo into an attacker reconnaissance goldmine.</li>
  <li><strong>Missing Security Stakeholder = production data pollution (Gates 1 &amp; 4):</strong> Omitting <code>Security Reviewer</code> from <code>stakeholder-matrix.json</code> leaves nobody reviewing trust boundaries in Section 7. Result: <code>LocalSandbox</code> shares <code>r2-prod-labflow-receipts</code> and <code>smtp-prod-campus-relay</code>, mirroring the real 10/10/2026 incident.</li>
  <li><strong>Level 3 Component Drift = bypassed business invariant (Gates 1 &amp; 5):</strong> When <code>CheckoutController</code> silently imports <code>EquipmentRepository</code> directly instead of calling <code>CheckoutService</code>, the architecture diagram claims duplicate checkouts are guarded while runtime code happily lets a second student overwrite an active oscilloscope loan.</li>
</ul>

<p><strong>Numbered requirements (your six deliverables for the Lab part):</strong></p>
<ol>
  <li><strong>Fix Gate 1 (<code>c4/architecture-model.json</code> &amp; <code>src/checkout/checkout-controller.ts</code>):</strong> Remove <code>prisma_orm</code> (<code>kind: "LIBRARY"</code>) from <code>level2Containers</code> and add <code>receipt_store</code> so the C4 container set matches <code>diagrams/workspace.dsl</code> 1-to-1; change <code>web_app -&gt; checkout_api</code> to <code>UNIDIRECTIONAL</code> with a specific verb and <code>JSON / HTTPS</code> protocol; scrub <code>10.0.4.22</code> and set <code>buildRunsOnProdVps: false</code> on <code>Production</code>; point <code>LocalSandbox</code> to isolated sandbox storage/email targets; and refactor <code>CheckoutController</code> to depend ONLY on <code>CheckoutService</code> so duplicate QR checkouts throw <code>CONFLICT</code>.</li>
  <li><strong>Fix Gate 2 (<code>diagrams/workspace.dsl</code> &amp; generated exports):</strong> Remove the hardcoded <code>postgres://admin:LabSecret2026@10.0.4.22:5432/labflow</code> URI from <code>postgres_db</code>; replace undeclared <code>ghost_billing_worker</code> with <code>notice_worker</code> in the late-return dynamic view <code>CheckoutOverdueFlow</code> (no manual step-number prefixes, every dynamic edge backed by a static <code>model</code> relation, and aligned 1-to-1 with <code>docs/arc42/06-runtime.md</code>); and run <code>04-generate-and-sync-docs.ts</code> to regenerate deterministic <code>checkout-containers.puml</code>, <code>checkout-containers.mmd</code>, and <code>manifest.json</code>.</li>
  <li><strong>Fix Gate 3 (<code>docs/adr/*.md</code> &amp; <code>docs/adr/README.md</code>):</strong> Flip <code>20260715-sync-erp-fine-webhook.md</code> frontmatter ONLY to <code>status: superseded</code> and <code>superseded-by: 20261120-outbox-overdue-notice-dispatch</code> (leave its body untouched so append-only immutability passes); update <code>20261120-outbox-overdue-notice-dispatch.md</code> with <code>supersedes: 20260715-sync-erp-fine-webhook</code>, scrub <code>10.0.4.22</code>, follow MADR 4.0 structure (<code>### Consequences</code> + <code>### Confirmation</code> under <code>## Decision Outcome</code>, <code>## Pros and Cons of the Options</code> &rarr; <code>### Option ...</code> with honest <code>Good, because</code> and <code>Bad, because</code> lines for &ge; 2 options, and a measurable <code>### Revisit Trigger</code> under <code>## More Information</code>); and regenerate <code>docs/adr/README.md</code>.</li>
  <li><strong>Fix Gate 4 (<code>docs/arc42/*</code>):</strong> Delete ghost container <code>LegacyBillingCron</code> and raw <code>CREATE TABLE</code> SQL DDL from <code>05-building-blocks.md</code> (replace with a pointer to Prisma migrations); replace <code>TBD</code>/<code>TODO</code> in <code>11-risks.md</code> with concrete operational risks; and add a <code>Security Reviewer</code> stakeholder entry to <code>stakeholder-matrix.json</code>.</li>
  <li><strong>Fix Gate 5 (<code>docs/rfc/RFC-0008-*</code>):</strong> Tighten <code>RFC-0008</code> <code>TL;DR</code> to &le; 90 words; add <code>## Non-Goals</code> and <code>## Failure Modes &amp; Rollback</code>; set <code>decisionAdr: 20261120-outbox-overdue-notice-dispatch</code>; resolve QA's <code>C-02 [BLOCKER]</code> in <code>RFC-0008-review-comments.json</code>; and reframe <code>C-03</code> from an "ask-to-win" attack into a constructive Revisit Trigger question.</li>
  <li><strong>Fix Gate 6 (<code>ADR-0018</code>, Traceability &amp; Java 21 parity):</strong> Create <code>docs/adr/20261206-chapter2-documentation-governance.md</code> with all required MADR sections (<code>Decision Drivers</code>, <code>Considered Options</code>, <code>Revisit Trigger</code>, <code>When NOT to use</code>, <code>Confirmation</code>), list both <code>20261120-outbox-overdue-notice-dispatch</code> and <code>20261206-chapter2-documentation-governance</code> in <code>docs/arc42/09-decisions.md</code>, pass all 5 tests in <code>02-lab2-verify.test.ts</code>, and verify <code>03-JavaChapter2DocsGate.java</code>.</li>
</ol>

<h3>2. Starter codebase — run the audit to see all six documentation gates turn RED</h3>
<p>Before editing anything, inspect the workspace layout inside <code>chay/swarch-2-6-lab/</code>. Keeping broken <code>starter/</code> and reference <code>solution/</code> side by side lets you observe all six RED gates first, copy <code>starter/</code> into <code>my-fix/</code> to work independently, and verify your repairs with the exact same automated test suite.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/starter/</code></div><div class="lz-nsub">Broken Chapter 2 documentation bundle (<code>c4/</code>, <code>src/checkout/</code>, <code>diagrams/</code>, <code>docs/adr/</code>, <code>docs/arc42/</code>, <code>docs/rfc/</code>) with all 6 planted defects.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/01-audit-docs-gate.ts</code></div><div class="lz-nsub">Zero-dependency Node.js CLI auditor evaluating Gates G1–G6 against any folder (<code>starter</code>, <code>my-fix</code>, or <code>solution</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/04-generate-and-sync-docs.ts</code></div><div class="lz-nsub">Single-model DSL compiler generating deterministic PlantUML, Mermaid, <code>manifest.json</code>, <code>docs/adr/README.md</code>, and the ISO 42010 Stakeholder Reading Budget.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/02-lab2-verify.test.ts</code></div><div class="lz-nsub">5-test <code>node:test</code> suite verifying all 6 gates, live duplicate-QR conflict protection, ADR body immutability, and end-to-end traceability against <code>LAB_TARGET</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java</code></div><div class="lz-nsub">Single-file JDK 21 parity auditor using <code>record</code> (<code>AuditReport</code>, <code>ReviewComment</code>), Java 21 Record Pattern + guarded <code>switch</code>, and SHA-256 digest on <code>starter/</code> vs. <code>solution/</code> (or a CLI target such as <code>my-fix</code>).</div></div></div>
</div>

<p>Note on Node.js versions: outputs below were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1</strong> — timings on your machine will differ). On Node 22 LTS, direct <code>.ts</code> execution works out of the box from Node 22.18+ / 23.6+ (older Node 22.x needs <code>node --experimental-strip-types</code>). Run the starter audit now:</p>

<pre><code class="language-bash"># Run the 6-gate Chapter 2 documentation audit against the broken starter
node chay/swarch-2-6-lab/01-audit-docs-gate.ts starter</code></pre>

<div class="out">=== LabFlow Chapter 2 Documentation Governance Audit [starter] ===
[FAIL] G1_C4_MODEL_AND_LEVEL3_DRIFT
  - c4/architecture-model.json: "Prisma ORM" has kind="LIBRARY" — libraries/packages are NOT C4 Level 2 Containers
  - c4/architecture-model.json: missing container "receipt_store" declared in diagrams/workspace.dsl (C4 &lt;-&gt; DSL alignment broken)
  - c4/architecture-model.json: relation web_app -&gt; checkout_api is BIDIRECTIONAL (must be UNIDIRECTIONAL)
  - c4/architecture-model.json: relation web_app -&gt; checkout_api has weak verb "uses" (describe concrete action)
  - c4/architecture-model.json: relation web_app -&gt; checkout_api omits transport protocol
  - c4/architecture-model.json (Production): private IP leak (10.0.4.22) in hostSpec
  - c4/architecture-model.json (Production): buildRunsOnProdVps=true risks OOM exit 137 / disk full on 6 GB VPS
  - c4/architecture-model.json (LocalSandbox): shares production storageTarget "r2-prod-labflow-receipts"
  - c4/architecture-model.json (LocalSandbox): shares production emailTarget "smtp-prod-campus-relay"
  - Level 3 drift in src/checkout/checkout-controller.ts: CheckoutController imports EquipmentRepository directly (allowed: [CheckoutService])
[FAIL] G2_DIAGRAMS_AS_CODE_FRESHNESS
  - diagrams/workspace.dsl: private IP leak (10.0.4.22)
  - diagrams/workspace.dsl: hardcoded database credentials URI
  - diagrams/workspace.dsl (dynamic): undeclared source "ghost_billing_worker"
  - diagrams/generated/checkout-containers.puml is stale (actual sha256=f90b25a0acd8, expected=8e2c57580533)
  - diagrams/generated/checkout-containers.mmd is stale (actual sha256=4c62b50101cd, expected=24aa9fcc7b5b)
  - diagrams/manifest.json hash mismatch (manifest=000000000000/000000000000, expected=8e2c57580533/24aa9fcc7b5b)
[FAIL] G3_MADR_LIFECYCLE_AND_INDEX
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: private IP leak (10.0.4.22)
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: only 1 Considered Option(s) — Justification Theater (require &gt;= 2 options)
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: missing "### Consequences" subsection under "## Decision Outcome" (MADR 4.0)
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: missing honest "Bad, because ..." trade-off consequence
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: option "PostgreSQL Outbox table with Node.js Overdue Notice Worker" must state both "Good, because" and "Bad, because"
  - docs/adr: conflicting accepted ADRs on topic "overdue-fine-sync": 20260715-sync-erp-fine-webhook, 20261120-outbox-overdue-notice-dispatch (older ADR must be superseded with bidirectional link)
  - docs/adr/README.md is stale (actual sha256=4dcccd2f6356, expected=ee672e74efd3)
[FAIL] G4_ARC42_CORRESPONDENCE_AND_42010
  - docs/arc42/05-building-blocks.md: Copy-Paste Rot detected (raw CREATE TABLE SQL DDL) — link to Prisma migration instead
  - docs/arc42/05-building-blocks.md: ISO 42010 Correspondence broken — "LegacyBillingCron" does not exist in diagrams/workspace.dsl
  - docs/arc42/11-risks.md: contains lazy placeholder (TBD/TODO) — fill real content or set status: omitted with reason
  - docs/arc42/stakeholder-matrix.json: missing Security Reviewer stakeholder (blind-spot risk)
[FAIL] G5_RFC_READABILITY_AND_REVIEW
  - RFC-0008: TL;DR has 138 words (must be 1..90 words for inverted-pyramid readability)
  - RFC-0008: missing required "## Non-Goals" section
  - RFC-0008: missing required "## Failure Modes &amp; Rollback" section
  - RFC-0008: status=approved but missing "decisionAdr" link (RFC -&gt; ADR traceability broken)
  - RFC-0008 review (C-02): unresolved [BLOCKER] from Lan (QA)
  - RFC-0008 review (C-03): combative "ask-to-win" phrasing detected — reframe into concrete scenario/trade-off question
  - RFC-0008: reviewOutcome claims SKIP_MEETING_READY_FOR_DECISION while unresolved [BLOCKER] exists
[FAIL] G6_ADR0018_AND_TRACEABILITY
  - Missing docs/adr/20261206-chapter2-documentation-governance.md (ADR-0018)
  - Traceability broken: RFC-0008 decisionAdr="(empty)" not found in docs/adr/
  - Traceability broken: docs/arc42/09-decisions.md does not list ADR-0018 ("20261206-chapter2-documentation-governance")
  - Traceability broken: diagrams/workspace.dsl must model notice_worker container and its dynamic dispatch steps to emailRelay and campusErp
Summary: 0/6 gates passed</div>

<p>Inspect two concrete starter defects side by side. First, <code>starter/src/checkout/checkout-controller.ts</code> violates the C4 Level 3 diagram by importing <code>EquipmentRepository</code> directly and silently bypassing the duplicate QR check in <code>CheckoutService</code>:</p>

<pre><code class="language-typescript">// File: chay/swarch-2-6-lab/starter/src/checkout/checkout-controller.ts
import { CheckoutService } from './checkout-service.ts';
import { EquipmentRepository } from './equipment-repository.ts';
import type { EquipmentLoan } from './equipment-repository.ts';

export class CheckoutController {
  private readonly service: CheckoutService;
  private readonly rawRepo: EquipmentRepository;

  constructor(service: CheckoutService, rawRepo: EquipmentRepository) {
    this.service = service;
    this.rawRepo = rawRepo;
  }

  handleQrCheckout(equipmentQr: string, studentId: string, dueAtIso: string): EquipmentLoan {
    // Shortcut bypasses CheckoutService conflict check
    const loan: EquipmentLoan = {
      loanId: &#96;RAW-&#36;{equipmentQr}&#96;,
      equipmentQr,
      studentId,
      dueAtIso,
      status: 'ACTIVE',
    };
    this.rawRepo.saveLoan(loan);
    return loan;
  }
}</code></pre>

<p>Second, <code>starter/diagrams/workspace.dsl</code> simultaneously leaks a hardcoded database password + private IP and references an undeclared <code>ghost_billing_worker</code> inside the dynamic view:</p>

<pre><code class="language-text">// File: chay/swarch-2-6-lab/starter/diagrams/workspace.dsl (broken lines)
postgres_db = container "LabFlow Database" "Stores loans and outbox events (postgres://admin:LabSecret2026@10.0.4.22:5432/labflow)" "PostgreSQL 17"
...
dynamic labflow "CheckoutOverdueFlow" {
    student -&gt; web_app "Scans oscilloscope QR code at desk for late return"
    web_app -&gt; checkout_api "POST /api/v1/loans/return"
    checkout_api -&gt; postgres_db "Updates returned loan and inserts overdue_outbox row"
    notice_worker -&gt; postgres_db "Polls pending overdue_outbox rows"
    notice_worker -&gt; emailRelay "Sends overdue notice email"
    ghost_billing_worker -&gt; campusErp "Posts overdue fine notice"
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Hand-editing generated <code>.puml</code>/<code>.mmd</code> files or <code>docs/adr/README.md</code> to silence a review comment.</strong> A common shortcut is tweaking a box name directly inside <code>checkout-containers.puml</code> or typing a new row into <code>docs/adr/README.md</code> by hand. The moment another teammate runs <code>04-generate-and-sync-docs.ts</code>, your manual edit vanishes — or worse, the SHA-256 freshness gate in Gate 2 and Gate 3 turns RED immediately. Always edit the <em>single source of truth</em> (<code>workspace.dsl</code> and individual ADR files) and regenerate derived artifacts with one command.</p></div>

<h3>3. Three-tier hints — read one level at a time only when stuck</h3>
<p>Copy <code>chay/swarch-2-6-lab/starter/</code> into <code>chay/swarch-2-6-lab/my-fix/</code> and try repairing the gates yourself first. Move down one tier only if you stay blocked for more than ten minutes.</p>

<div class="callout warn">
<p><strong>Hint Tier 1 — Direction (which Chapter 2 lesson unlocks each gate):</strong></p>
<ul>
  <li><strong>G1:</strong> Re-read Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1</a> — a C4 Container is a separately runnable/deployable process or data store (never an npm/Maven library), every arrow must be unidirectional with an action verb + protocol, local environments must never share production R2/SMTP targets, and Level 3 components must match real code imports.</li>
  <li><strong>G2:</strong> Re-read Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a> — one <code>workspace.dsl</code> model feeds every view; never put RFC 1918 private IPs or connection passwords in DSL; and regenerate <code>.puml</code>/<code>.mmd</code>/<code>manifest.json</code> with <code>04-generate-and-sync-docs.ts</code> instead of hand-editing them.</li>
  <li><strong>G3:</strong> Re-read Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3</a> — finalized ADRs are append-only (when superseding <code>20260715</code>, change ONLY frontmatter <code>status</code> and <code>superseded-by</code>, never rewrite its body), link both sides, and state honest <code>Good, because</code> + <code>Bad, because</code> lines for &ge; 2 options.</li>
  <li><strong>G4 &amp; G5:</strong> Re-read Lessons <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">2.5</a> — keep ISO 42010 Correspondence exact between arc42 Section 5 and <code>workspace.dsl</code>, avoid Copy-Paste SQL DDL and <code>TBD</code>, include a <code>Security Reviewer</code>, keep RFC <code>TL;DR &le; 90</code> words with <code>Non-Goals</code> + <code>Failure Modes &amp; Rollback</code>, and never mark an RFC ready while a <code>[BLOCKER]</code> stays open.</li>
</ul>
</div>

<div class="callout warn">
<p><strong>Hint Tier 2 — Exact contracts asserted by <code>01-audit-docs-gate.ts</code> and <code>02-lab2-verify.test.ts</code>:</strong></p>
<ul>
  <li>In <code>src/checkout/checkout-controller.ts</code>, give <code>CheckoutController</code> the single-parameter constructor <code>constructor(service: CheckoutService)</code> with zero imports from <code>./equipment-repository.ts</code>, and delegate <code>handleQrCheckout(...)</code> straight to <code>this.service.checkoutEquipment(...)</code>.</li>
  <li>In <code>docs/adr/20260715-sync-erp-fine-webhook.md</code>, keep every single character below the closing <code>---</code> frontmatter delimiter byte-for-byte identical to <code>starter/</code> so the SHA-256 immutability test in <code>02-lab2-verify.test.ts</code> passes; only edit the YAML frontmatter lines (<code>status: superseded</code> and <code>superseded-by: 20261120-outbox-overdue-notice-dispatch</code>).</li>
  <li>In <code>docs/adr/20261120-outbox-overdue-notice-dispatch.md</code> (and <code>ADR-0018</code>), follow MADR 4.0 headings from Lesson 2.3: include <code>### Consequences</code> + <code>### Confirmation</code> under <code>## Decision Outcome</code>, place per-option analysis under <code>## Pros and Cons of the Options</code> &rarr; <code>### Option ...</code> (each option needs at least one <code>Good, because ...</code> line AND one <code>Bad, because ...</code> line; both <code>*</code> and <code>-</code> bullets are accepted so Prettier formatting works cleanly), place <code>### Revisit Trigger</code> under <code>## More Information</code>, and include <code>supersedes: 20260715-sync-erp-fine-webhook</code> in frontmatter.</li>
  <li>In <code>docs/arc42/stakeholder-matrix.json</code>, the new Security Reviewer object MUST follow the exact schema <code>{ "role": "Security Reviewer", "concerns": [...], "recommendedSections": ["02", "03", "07", "11"] }</code> (misspelling <code>recommendedSections</code> causes <code>04-generate-and-sync-docs.ts</code> to fail, and selecting <code>["02", "03", "07", "11"]</code> yields the 252-word / 54% skipped reading budget). In <code>docs/arc42/05-building-blocks.md</code>, list each active container on its own bullet using <code>* &#96;&lt;container_id&gt;&#96; — ...</code> (or <code>- &#96;&lt;container_id&gt;&#96; — ...</code>) matching the exact IDs in <code>diagrams/workspace.dsl</code>.</li>
  <li>After editing <code>diagrams/workspace.dsl</code> and <code>docs/adr/*.md</code>, run <code>node chay/swarch-2-6-lab/04-generate-and-sync-docs.ts my-fix</code> to refresh <code>checkout-containers.puml</code>, <code>checkout-containers.mmd</code>, <code>manifest.json</code>, and <code>docs/adr/README.md</code> automatically.</li>
</ul>
</div>

<div class="callout ok">
<p><strong>Hint Tier 3 — Near-solution file-by-file checklist:</strong></p>
<ol>
  <li><code>c4/architecture-model.json</code> + <code>src/checkout/checkout-controller.ts</code>: remove <code>prisma_orm</code> and add <code>receipt_store</code> (plus its <code>checkout_api -&gt; receipt_store</code> relation) so <code>level2Containers</code> matches <code>workspace.dsl</code> 1-to-1; fix <code>web_app -&gt; checkout_api</code> (<code>UNIDIRECTIONAL</code>, specific verb, <code>JSON / HTTPS</code>); remove <code>10.0.4.22</code>; set <code>buildRunsOnProdVps: false</code>; set <code>LocalSandbox</code> targets to <code>sandbox-local-r2-stub</code> and <code>sandbox-mailpit-sink</code>; and remove the <code>EquipmentRepository</code> import from <code>CheckoutController</code>.</li>
  <li><code>diagrams/workspace.dsl</code>: remove <code>(postgres://admin:LabSecret2026@10.0.4.22:5432/labflow)</code> from <code>postgres_db</code>, replace <code>ghost_billing_worker</code> with <code>notice_worker</code> in the 6-step late-return <code>CheckoutOverdueFlow</code> (no manual step-number prefixes, matching <code>06-runtime.md</code> and static <code>model</code> edges 1-to-1).</li>
  <li><code>docs/adr/20260715-*.md</code> + <code>docs/adr/20261120-*.md</code> + <code>docs/adr/20261206-chapter2-documentation-governance.md</code>: wire bidirectional supersede links without altering <code>20260715</code>'s body, remove <code>10.0.4.22</code>, add <code>### Consequences</code> under <code>## Decision Outcome</code>, list 3 options under <code>## Pros and Cons of the Options</code> &rarr; <code>### Option ...</code> with <code>Good, because</code> + <code>Bad, because</code>, and add complete <code>ADR-0018</code> with <code>## Decision Drivers</code>, <code>## Considered Options</code>, <code>### Consequences</code>, <code>### Confirmation</code>, <code>## Pros and Cons of the Options</code>, and <code>## More Information</code> (<code>### Revisit Trigger</code> &amp; <code>### When NOT to use</code>).</li>
  <li><code>docs/arc42/05-building-blocks.md</code>, <code>09-decisions.md</code>, <code>11-risks.md</code>, <code>stakeholder-matrix.json</code>: remove <code>LegacyBillingCron</code> and the <code>CREATE TABLE</code> block; list both <code>20261120-outbox-overdue-notice-dispatch</code> and <code>20261206-chapter2-documentation-governance</code> in <code>09-decisions.md</code>; replace <code>TBD</code>/<code>TODO</code> in <code>11-risks.md</code> with concrete risks; add <code>Security Reviewer</code> with <code>recommendedSections: ["02", "03", "07", "11"]</code> to <code>stakeholder-matrix.json</code>.</li>
  <li><code>docs/rfc/RFC-0008-*.md</code> + <code>RFC-0008-review-comments.json</code>: shorten <code>TL;DR</code> to &le; 90 words, add <code>## Non-Goals</code> and <code>## Failure Modes &amp; Rollback</code>, set <code>decisionAdr: 20261120-outbox-overdue-notice-dispatch</code>, mark <code>C-02</code> resolved, and rewrite <code>C-03</code> constructively without combative phrases.</li>
  <li>Run <code>node chay/swarch-2-6-lab/04-generate-and-sync-docs.ts my-fix</code>, then verify with <code>01-audit-docs-gate.ts my-fix</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-2-6-lab/02-lab2-verify.test.ts</code>, and <code>java chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java my-fix</code>.</li>
</ol>
</div>

<h3>4. Grading rubric (10 points total)</h3>
<p>Grade your <code>my-fix/</code> folder strictly before peeking at <code>solution/</code> — this mirrors the exact rubric used in FPTU SEP490 architecture reviews and OJT onboarding documentation gates.</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Max</th><th>Full credit</th><th>Partial credit</th><th>0 points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. C4 Model &amp; Level 3 Boundary (G1)</strong></td><td>1.5</td><td>No library modeled as Container, <code>level2Containers</code> aligned 1-to-1 with <code>workspace.dsl</code> (including <code>receipt_store</code>), unidirectional labeled arrows with protocols, clean deployment boundaries (off-VPS build, isolated sandbox), and <code>CheckoutController</code> calls only <code>CheckoutService</code> (blocking duplicate QR).</td><td>JSON fixed, but <code>receipt_store</code> missing, <code>CheckoutController</code> still imports <code>EquipmentRepository</code>, or sandbox shares prod R2/SMTP.</td><td>Library still Container or private IP still leaked.</td></tr>
    <tr><td><strong>2. Diagrams as Code &amp; Freshness (G2)</strong></td><td>1.5</td><td>Zero secrets/IPs in <code>workspace.dsl</code>, zero undeclared dynamic refs, every dynamic edge backed by a static <code>model</code> relation (no manual step numbers), and <code>.puml</code>, <code>.mmd</code>, <code>manifest.json</code> match compiled SHA-256 hashes.</td><td>DSL fixed, but generated exports or <code>manifest.json</code> were not regenerated.</td><td>Hardcoded DB credentials or ghost worker remain.</td></tr>
    <tr><td><strong>3. MADR Lifecycle &amp; Immutability (G3)</strong></td><td>2.0</td><td>Bidirectional <code>superseded-by</code> &harr; <code>supersedes</code> links, byte-for-byte intact body on superseded <code>20260715</code>, MADR 4.0 headings (<code>### Consequences</code> + <code>## Pros and Cons of the Options</code> &rarr; <code>### Option ...</code>) with &ge; 2 honest options, zero leaked IP, and fresh <code>docs/adr/README.md</code>.</td><td>Bidirectional links added, but <code>20260715</code> body was rewritten or <code>README.md</code> is stale.</td><td>Two conflicting accepted ADRs or Justification Theater remain.</td></tr>
    <tr><td><strong>4. arc42 &amp; ISO 42010 Correspondence (G4)</strong></td><td>1.5</td><td>Zero ghost containers in Section 5, zero Copy-Paste SQL DDL, zero <code>TBD</code>/<code>TODO</code> placeholders, and <code>Security Reviewer</code> added to <code>stakeholder-matrix.json</code>.</td><td>Section 5 cleaned, but <code>TBD</code> remains or <code>Security Reviewer</code> missing.</td><td>Ghost container or raw <code>CREATE TABLE</code> remains.</td></tr>
    <tr><td><strong>5. RFC Readability &amp; Review Triage (G5)</strong></td><td>1.5</td><td><code>TL;DR &le; 90</code> words, <code>Non-Goals</code> &amp; <code>Failure Modes &amp; Rollback</code> present, <code>decisionAdr</code> linked, <code>C-02 [BLOCKER]</code> resolved, and <code>C-03</code> constructively reframed.</td><td>Sections added, but <code>TL;DR &gt; 90</code> words or combative phrasing remains.</td><td>Open <code>[BLOCKER]</code> or missing <code>decisionAdr</code>.</td></tr>
    <tr><td><strong>6. ADR-0018, Traceability &amp; Java 21 (G6)</strong></td><td>2.0</td><td>Complete MADR 4.0 <code>ADR-0018</code> with Revisit Trigger &amp; When NOT to use, end-to-end <code>RFC &rarr; ADR &rarr; arc42 &rarr; DSL</code> traceability verified, 5/5 <code>node:test</code> green, and <code>03-JavaChapter2DocsGate.java my-fix</code> passes with 0 violations.</td><td><code>ADR-0018</code> written, but missing from <code>09-decisions.md</code> or Java 21 gate not verified on <code>my-fix</code>.</td><td>Missing <code>ADR-0018</code> or broken traceability chain.</td></tr>
  </tbody>
</table>

<h3>5. Spring Boot &amp; Java 21 counterpart (real JDK 21 run + Structurizr / ArchUnit / Spring Modulith)</h3>
<p>In Java 21 / Spring Boot teams at FPT Software, the exact same documentation governance gate runs right inside Maven or Gradle <code>mvn test</code>. Below is an excerpt of our single-file JDK 21 parity checker (<code>chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java</code>) using Java 21 <code>record</code>, Record Patterns (JEP 440) + guarded pattern-matching <code>switch</code> (JEP 441) per parsed <code>ReviewComment</code> (so an open non-blocking <code>[NIT]</code> never triggers a false blocker error once <code>[BLOCKER]</code> is resolved), and SHA-256 bundle hashing — auditing <code>starter/</code> and <code>solution/</code> by default or any folder passed on the CLI (such as <code>my-fix</code>):</p>

<pre><code class="language-java">// File: chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java (excerpt)
public record AuditReport(String target, List&lt;String&gt; violations, String bundleSha256) {}
public record ReviewComment(String id, String label, boolean resolved) {}

for (ReviewComment c : parseReviewComments(comments)) {
    String blockerVerdict = switch (c) {
        case ReviewComment(var id, var lbl, var resolved)
            when "[BLOCKER]".equals(lbl) &amp;&amp; !resolved -&gt;
            "G5 RFC-0008: Unresolved [BLOCKER] comment (" + id + ") in review log";
        case ReviewComment ignored -&gt; "OK";
    };
    if (!"OK".equals(blockerVerdict)) {
        violations.add(blockerVerdict);
    }
}</code></pre>

<pre><code class="language-bash"># Run with JDK 21 (default audits starter + solution; pass my-fix to audit your own folder)
java chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java
# java chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java my-fix</code></pre>

<div class="out">[FAIL] Java 21 Chapter 2 docs gate: starter (violations=21, bundleSha256=71844eedf0c5)
  - G1 C4: Library package modeled as Level 2 Container
  - G1 C4: Missing container 'receipt_store' declared in workspace.dsl
  - G1 C4: Bidirectional arrow or lazy 'uses' verb found
  - G1 C4: Production VPS runs Docker builds (OOM exit 137 risk)
  - G1 Level 3 drift: CheckoutController imports EquipmentRepository directly
  - G2 DSL: Private IP or database credential leaked in workspace.dsl
  - G2 DSL: Undeclared element in dynamic step ghost_billing_worker -&gt; campusErp
  - G3 ADR: Private IP leaked in 20261120-outbox-overdue-notice-dispatch.md
  - G3 ADR: Missing '### Consequences' under '## Decision Outcome' in 20261120-outbox-overdue-notice-dispatch.md
  - G3 ADR: Missing honest 'Bad, because' consequence in 20261120-outbox-overdue-notice-dispatch.md
  - G3 ADR: Option 'PostgreSQL Outbox table with Node.js Overdue Notice Worker' missing Good/Bad, because in 20261120-outbox-overdue-notice-dispatch.md
  - G3 ADR: Multiple conflicting accepted ADRs for topic 'overdue-fine-sync'
  - G6 ADR-0018: Missing 20261206-chapter2-documentation-governance.md
  - G4 arc42: Copy-Paste Rot (raw CREATE TABLE DDL in 05-building-blocks.md)
  - G4 arc42: Ghost container 'LegacyBillingCron' breaks ISO 42010 correspondence with workspace.dsl
  - G4 arc42: Unfilled TBD/TODO placeholder in 11-risks.md
  - G4 ISO 42010: Missing Security Reviewer in stakeholder-matrix.json
  - G5 RFC-0008: Missing '## Non-Goals' or '## Failure Modes &amp; Rollback'
  - G5 RFC-0008: Approved RFC lacks decisionAdr link
  - G5 RFC-0008: Unresolved [BLOCKER] comment (C-02) in review log
  - G6 Traceability: workspace.dsl missing notice_worker dynamic dispatch to emailRelay and campusErp
[PASS] Java 21 Chapter 2 docs gate: solution (violations=0, bundleSha256=7bb7bbb4ae17)</div>

<p>In a full Spring Boot 3.4+ repository, you combine that file-level documentation gate with <strong>ArchUnit</strong> (locking Level 3 <code>Controller -&gt; Service -&gt; Repository</code> boundaries in bytecode) and <strong>Spring Modulith</strong> (auto-generating PlantUML module diagrams from code) inside one JUnit 5 test class (this snippet is illustrative and does not execute in the course sandbox because Spring Boot / ArchUnit / Spring Modulith dependencies are not installed here; when copying <code>03-JavaChapter2DocsGate.java</code> into <code>src/test/java/com/labflow/architecture/</code>, rename it to <code>JavaChapter2DocsGate.java</code> and add <code>package com.labflow.architecture;</code>; the equivalent 6-gate documentation check, DSL export, and Level 3 guard ran live in the Node.js and JDK 21 demos above):</p>

<pre><code class="language-java">// Illustrative Spring Boot 3.4+ JUnit 5 + ArchUnit + Spring Modulith documentation fitness test
package com.labflow.architecture;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;
import java.nio.file.Path;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.assertj.core.api.Assertions.assertThat;

class Chapter2LivingDocsFitnessTest {
    @Test
    void checkoutControllerMustNotBypassServiceLayer() {
        var classes = new ClassFileImporter().importPackages("com.labflow.checkout");
        noClasses().that().resideInAPackage("..checkout.web..")
            .should().dependOnClassesThat().resideInAPackage("..checkout.persistence..")
            .check(classes);
    }

    @Test
    void livingDocumentationBundleAndModulithDiagramsStayInSync() throws Exception {
        var report = JavaChapter2DocsGate.auditWorkspace(Path.of("."), "labflow-repo");
        assertThat(report.violations()).isEmpty();

        var modules = ApplicationModules.of(com.labflow.LabFlowApplication.class);
        modules.verify();
        new Documenter(modules).writeModulesAsPlantUml();
    }
}</code></pre>

<h3>6. 🛠 Milestone 2: Build the Chapter 2 Living Documentation Bundle for your own capstone topic</h3>
<p>Now apply everything from Chapter 2 to <strong>your own registered capstone topic</strong> (chosen in Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a> and baselined with your Chapter 1 Charter in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Milestone 1</a>). Milestone 2 upgrades your repository from a Chapter 1 charter into a complete, CI-checked <strong>Living Documentation Bundle</strong> ready for Report 4 SDS, thesis committee Q&amp;A, and portfolio interviews.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. C4 Model &amp; L3 Guard</span><span class="lz-v"><code>c4/architecture-model.json</code> (Levels 1–3 + Production vs. LocalSandbox deployment) + automated Level 3 import check against one core module.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Single-Model DSL</span><span class="lz-v"><code>diagrams/workspace.dsl</code> compiling deterministically to PlantUML/Mermaid + <code>manifest.json</code> SHA-256 freshness gate (0 leaked secrets/IPs).</span></div>
  <div class="lz-layer"><span class="lz-k">3. MADR Ledger</span><span class="lz-v"><code>docs/adr/</code> containing at least 1 real <code>superseded</code> &harr; <code>supersedes</code> evolution pair, &ge; 2 honest options per ADR, and auto-generated <code>docs/adr/README.md</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Just-Enough arc42</span><span class="lz-v"><code>docs/arc42/</code> (core sections <code>01, 02, 03, 05, 06, 07, 09, 11</code>) matching <code>workspace.dsl</code> container IDs + ISO 42010 <code>stakeholder-matrix.json</code> (including Security Reviewer).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Async-First RFC + ADR-0018</span><span class="lz-v">1 completed RFC (<code>TL;DR &le; 90</code> words, <code>Non-Goals</code>, <code>Failure Modes &amp; Rollback</code>, resolved review log) linked end-to-end to its decision ADR + your Chapter 2 Governance ADR.</span></div>
</div>

<p><strong>What Milestone 2 means for each suggested capstone topic:</strong></p>

<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Core Dynamic Flow in <code>workspace.dsl</code></th><th>Key MADR Supersede Pair &amp; RFC Topic</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Default)</strong></td><td><code>CheckoutOverdueFlow</code>: late return QR scan &rarr; API updates loan + outbox &rarr; worker polls DB, sends email &amp; ERP fine</td><td><code>RFC-0008</code> &rarr; supersede sync ERP webhook with PostgreSQL Outbox Worker + <code>ADR-0018</code> living docs gate.</td></tr>
    <tr><td><strong>2. CT-Ticket (Event Ticketing)</strong></td><td><code>SeatHoldPaymentFlow</code>: pick seat &rarr; atomic hold &rarr; payment webhook &rarr; ticket PDF</td><td>Supersede optimistic DB hold with Redis TTL hold + PostgreSQL confirmation constraint; RFC on webhook idempotency &amp; seat expiry rollback.</td></tr>
    <tr><td><strong>3. MediQueue (Clinic Booking)</strong></td><td><code>SlotBookingReminderFlow</code>: book doctor slot &rarr; exclusion guard &rarr; SMS/email reminder worker</td><td>Supersede synchronous SMS call inside booking API with outbox reminder queue; RFC on patient PII redaction in logs/diagrams.</td></tr>
    <tr><td><strong>4. FreshRoute (Cold-Chain Delivery)</strong></td><td><code>TempAlertEscalationFlow</code>: truck sensor batch &rarr; ingest API &rarr; threshold alert &rarr; dispatcher dashboard</td><td>Supersede raw unindexed telemetry table with partitioned store + offline edge buffer; RFC on sensor burst failure modes.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (1-on-1 Tutoring)</strong></td><td><code>EscrowSettlementFlow</code>: book session &rarr; escrow hold &rarr; session sign-off &rarr; payout ledger</td><td>Supersede single mutable balance column with append-only double-entry ledger; RFC on tutor no-show dispute rollback.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Model 1 critical multi-step flow across &ge; 4 real C4 Containers (zero libraries)</td><td>Write 1 Async-First RFC on your hardest One-Way Door boundary, link it to an accepted MADR superseding an earlier prototype decision, and include a Security Reviewer viewpoint.</td></tr>
  </tbody>
</table>

<p><strong>Ready-to-copy sample <code>ADR-0018</code> (including honest Pros/Cons, Revisit Trigger, and When NOT to use):</strong></p>

<pre><code class="language-text">---
id: 20261206-chapter2-documentation-governance
status: accepted
date: 2026-12-06
topic: docs-governance
rfc: RFC-0008
---

# ADR-0018: Chapter 2 Living Architecture Documentation and CI Governance for LabFlow AI

## Context and Problem Statement
Across Sprint 1 and Sprint 2, hand-drawn diagrams, unlinked RFCs, stale ADR indexes, and
copy-pasted SQL snippets inside arc42 drifted away from production code and leaked private host
addresses. LabFlow AI needs one automated documentation governance pipeline covering C4,
Diagrams as Code, MADR, Just-Enough arc42, and Async-First RFC reviews.

## Decision Drivers
* Keep architecture diagrams, ADRs, and arc42 sections synchronized with Git commits and real imports.
* Prevent private IP addresses, database credentials, and production bucket/SMTP keys from leaking.
* Keep documentation overhead light enough for a 4-student FPTU capstone team and small OJT squads.

## Considered Options
* Option A: Manual Draw.io diagrams and Google Docs wiki updated before defense
* Option B: Git-native living docs (Structurizr DSL + MADR + Just-Enough arc42 + Async-First RFC) guarded by a &lt; 200 ms CI gate
* Option C: Full 12-section enterprise arc42 + mandatory architecture review board meetings for every PR

## Decision Outcome
Chosen option: "Option B: Git-native living docs guarded by a &lt; 200 ms CI gate", because it
eliminates diagram rot and secret leaks automatically without slowing down weekly sprints.

### Consequences
* Good, because one workspace.dsl compiles to deterministic PlantUML/Mermaid views, MADR links remain append-only and auditable, and CI blocks secret leaks or Level 3 drift before merge.
* Bad, because teammates must learn basic Structurizr DSL syntax and run the doc-sync script whenever container boundaries or ADRs change.

### Confirmation
Enforced automatically by chay/swarch-2-6-lab/01-audit-docs-gate.ts, 02-lab2-verify.test.ts, and
03-JavaChapter2DocsGate.java on every pull request touching c4/, diagrams/, docs/, or src/.

## Pros and Cons of the Options

### Option A: Manual Draw.io diagrams and Google Docs wiki
* Good, because any teammate can drag boxes quickly with zero tooling setup.
* Bad, because diagrams cannot be diffed in PRs, silently drift from code, and require frantic rewrites before defense.

### Option B: Git-native living docs guarded by a &lt; 200 ms CI gate
* Good, because one workspace.dsl generates deterministic PlantUML/Mermaid views, MADR links stay append-only, and CI catches drift or secret leaks before merge.
* Bad, because teammates must learn basic Structurizr DSL syntax and run the doc-sync script whenever container boundaries change.

### Option C: Full 12-section enterprise arc42 + review board for every PR
* Good, because formal compliance artifacts are always exhaustively populated.
* Bad, because heavy bureaucracy triggers ADR fatigue and causes developers to bypass documentation on tight deadlines.

## More Information

### Revisit Trigger
Revisit adding a dedicated static documentation portal (Log4brains or self-hosted Structurizr Lite
behind campus VPN) once the repository exceeds 25 ADRs or more than 2 squads consume the docs daily.

### When NOT to use
Do not require full Structurizr DSL, arc42 sections, and formal RFC reviews for 24-hour throwaway
hackathon prototypes or one-off data cleanup scripts deleted after execution.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating "Report 4 SDS" as a 200-page Microsoft Word marathon written two nights before defense.</strong> Many capstone teams ignore Git documentation for ten weeks, then frantically paste outdated screenshots, raw SQL <code>CREATE TABLE</code> dumps, and half-empty <code>TBD</code> sections into Word right before submission. Keep <code>workspace.dsl</code>, MADR, and Just-Enough <code>arc42</code> living inside Git throughout every sprint; when university templates require a PDF/Word report, export straight from your verified Git source of truth so every diagram, decision, and code module matches 100%.</p></div>

<div class="callout ok">
  <p><strong>🎯 Milestone 2 — Done when &amp; Submission checklist:</strong></p>
  <ul>
    <li>Your capstone Git repository has a clean <code>milestone-2</code> commit or tag adding <code>c4/architecture-model.json</code>, <code>diagrams/workspace.dsl</code> + generated <code>.puml</code>/<code>.mmd</code> + <code>manifest.json</code>, <code>docs/adr/</code> (with a valid <code>superseded</code> &harr; <code>supersedes</code> pair + fresh <code>README.md</code> + your Chapter 2 Governance ADR), <code>docs/arc42/</code> (matching DSL container IDs + <code>stakeholder-matrix.json</code> with Security Reviewer), and 1 reviewed Async-First RFC linked to its accepted ADR.</li>
    <li>Your adapted documentation gate prints <code>Summary: 6/6 gates passed</code> (for non-LabFlow topics, copy <code>01-audit-docs-gate.ts</code>, <code>04-generate-and-sync-docs.ts</code>, and <code>lib/dsl-and-docs-core.ts</code> into your repo — <code>dsl-and-docs-core.ts</code> automatically infers your internal <code>softwareSystem</code> boundary from whichever block encloses your <code>container</code> declarations, and Gate 1 reads Level 3 module paths dynamically from <code>c4/architecture-model.json</code>; update only the generated diagram filenames in Gate 2 &amp; <code>04-generate-and-sync-docs.ts</code>, your RFC/review filenames in Gate 5, and your Governance ADR filename + target DSL container ID in Gate 6) and your <code>node --test</code> suite passes with zero failures.</li>
    <li><strong>Submit:</strong> repository URL + commit/tag <code>milestone-2</code> + terminal screenshot showing <code>6/6 gates passed</code>, your Stakeholder Reading Budget output, and your green <code>node:test</code> run.</li>
  </ul>
</div>

<h3>7. 🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — Lock every finalized ADR body with <code>.adr-lock.json</code>:</strong> Extend <code>04-generate-and-sync-docs.ts</code> to write a <code>docs/adr/.adr-lock.json</code> map of <code>adrId -&gt; sha256(body)</code> for every <code>accepted</code>, <code>rejected</code>, and <code>superseded</code> ADR, and fail Gate 3 whenever an existing locked ADR's body hash changes (allowing only frontmatter status transitions).</li>
  <li><strong>Challenge B — Wire the Chapter 2 Living Docs Gate into GitHub Actions (without bot auto-commits):</strong> Using <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>, create <code>.github/workflows/chapter2-docs-gate.yml</code> triggered on pull requests touching <code>c4/**</code>, <code>diagrams/**</code>, <code>docs/**</code>, or <code>src/**</code> that runs <code>01-audit-docs-gate.ts</code> and <code>02-lab2-verify.test.ts</code> in read-only mode — failing the PR if generated diagrams or <code>docs/adr/README.md</code> are stale rather than letting a bot push directly to <code>main</code>.</li>
  <li><strong>Challenge C — Export a C4 Deployment View from <code>workspace.dsl</code>:</strong> Add <code>deploymentEnvironment "Production"</code> and <code>deploymentEnvironment "LocalSandbox"</code> blocks to <code>workspace.dsl</code>, extend <code>04-generate-and-sync-docs.ts</code> to export <code>checkout-deployment.puml</code>, and assert automatically that no container instance in <code>LocalSandbox</code> shares a hostname or bucket name with <code>Production</code>.</li>
</ul>

<h3>8. How teams do this at work &amp; what interviewers ask</h3>
<p><strong>At work (PR Definition of Done, FPT Software outsourcing, and 15-minute onboarding):</strong> High-performing product teams treat Chapter 2's five artifacts as one lightweight lifecycle rather than five bureaucratic chores: a significant change starts as a 1-page <strong>RFC</strong> on a pull request (reviewed asynchronously with <code>[BLOCKER]</code>/<code>[QUESTION]</code>/<code>[NIT]</code> tags), crystallizes into an append-only <strong>MADR</strong> once decided, updates the single <strong>Structurizr DSL</strong> file (CI verifies regenerated diagrams and Level 3 imports in &lt; 200 ms), and reflects cleanly in <strong>Just-Enough arc42</strong> where each new developer reads only their stakeholder route (skipping over half the binder). In outsourcing projects at FPT Software where Japanese or enterprise clients mandate Excel Basic Design / Detailed Design (BD/DD) workbooks, strong Tech Leads still maintain a crisp 6-section Git arc42 + C4 DSL + MADR internally as the team's single source of truth so engineers stay fast and accurate while exporting client spreadsheets cleanly.</p>

<p><strong>What interviewers will ask (3 seniority levels):</strong></p>
<ol>
  <li><strong>Intern / OJT level:</strong> <em>"Why did your CI gate fail when a teammate drew Prisma ORM as a box on the C4 Level 2 Container diagram and edited the <code>.puml</code> file directly?"</em>
    <br><strong>Sample answer:</strong> "Two separate reasons. First, in C4 Level 2, a Container must be a separately runnable or deployable unit (like our Express API or PostgreSQL); Prisma ORM is a library packaged inside the API process, so showing it as a Container misleads ops and developers about network hops and deployment boundaries. Second, hand-editing generated <code>.puml</code> breaks single-source-of-truth determinism — the next compile from <code>workspace.dsl</code> will either overwrite the edit or drift from the Mermaid and Dynamic views."
    <br><strong>Follow-up "why":</strong> "Where should Prisma ORM appear if a developer really needs to know which ORM you use?" — Put it in the technology tag or description of the <code>LabFlow API</code> Container (or inside a Level 3 Component/Repository description), never as its own Level 2 Container.
    <br><strong>Common mistake:</strong> Confusing a C4 "Container" with a "Docker container" or claiming "more boxes make diagrams clearer".</li>
  <li><strong>Junior / 1–2 years:</strong> <em>"Six months ago your team accepted an ADR to call Campus Finance ERP synchronously. Now you switched to a PostgreSQL Outbox Worker. Why not just edit the old ADR file in place so newcomers aren't confused?"</em>
    <br><strong>Sample answer:</strong> "Because ADRs are an append-only historical ledger, like accounting entries. If we overwrite the old ADR, future engineers lose <em>why</em> the synchronous call was sensible at Sprint 0 (speed, zero workers) and <em>what changed</em> to force the outbox migration (ERP nightly outages and Cloudflare 524 timeouts). Instead, we keep the original body intact, flip only its frontmatter to <code>status: superseded</code> with <code>superseded-by</code>, and add a new ADR with <code>supersedes</code> and honest pros/cons for at least two options."
    <br><strong>Follow-up "why":</strong> "How do you prevent newcomers from accidentally following the superseded ADR?" — Auto-generate <code>docs/adr/README.md</code> from frontmatter in CI so the status column and replacement link sit right at the top of the folder.
    <br><strong>Common mistake:</strong> Deleting old ADRs to "keep the folder clean" — which causes the team to repeat the exact same debate a year later (Groundhog Day).</li>
  <li><strong>Mid / Senior (3+ years):</strong> <em>"During an async RFC review, a senior engineer drops a comment saying 'Obviously wrong, why didn't you just use Kafka?' while QA flags an unresolved concurrency blocker. How do you handle both as the RFC author or facilitator?"</em>
    <br><strong>Sample answer:</strong> "First, I treat QA's <code>[BLOCKER]</code> as a hard stop — no approval or skip-meeting shortcut until the duplicate-QR race is closed in both the RFC's Failure Modes and the code/DB constraint. Second, I de-escalate the combative Kafka comment by translating it into a concrete trade-off and scale question: acknowledge Kafka's streaming strengths, show the 6 GB RAM VPS constraint objectively, and capture Kafka as a considered alternative with a measurable <code>Revisit Trigger</code> (for example, &gt; 500 events/min sustained or &gt; 3 downstream consumers) inside the resulting MADR."
    <br><strong>Follow-up "why":</strong> "What if the senior engineer still insists on Kafka without data?" — Propose a short time-boxed spike (measuring real JVM RAM on a 6 GB host) or escalate via explicit Disagree-and-Commit recorded in the ADR so the sprint does not stall in bikeshedding.
    <br><strong>Common mistake:</strong> Responding defensively with personal counter-attacks, or quietly caving to the HiPPO (Highest Paid Person's Opinion) and deploying Kafka onto a 6 GB VPS until PostgreSQL OOMs.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your repairs in <code>my-fix/</code> against <code>chay/swarch-2-6-lab/solution/</code>. Below are five representative fixes spanning Gates 1–5 — first, the repaired <code>CheckoutController</code> (<code>solution/src/checkout/checkout-controller.ts</code>) respecting the C4 Level 3 boundary so duplicate QR checkouts can never bypass <code>CheckoutService</code>:</p>

<pre><code class="language-typescript">// File: chay/swarch-2-6-lab/solution/src/checkout/checkout-controller.ts
// FIXED (Gate 1 - Level 3 Component Boundary):
// CheckoutController depends ONLY on CheckoutService, matching the C4 Level 3 diagram
// and guaranteeing that duplicate QR checkout checks are never bypassed.
import { CheckoutService } from './checkout-service.ts';

export class CheckoutController {
  private readonly service: CheckoutService;

  constructor(service: CheckoutService) {
    this.service = service;
  }

  handleQrCheckout(equipmentQr: string, studentId: string, dueAtIso: string) {
    return this.service.checkoutEquipment(equipmentQr, studentId, dueAtIso);
  }
}</code></pre>

<p>Second, the scrubbed and single-model-consistent lines in <code>solution/diagrams/workspace.dsl</code> (zero leaked credentials/private IPs, complete 6-step late-return <code>CheckoutOverdueFlow</code> aligned 1-to-1 with <code>docs/arc42/06-runtime.md</code> and static <code>model</code> edges, with no manual step-number prefixes):</p>

<pre><code class="language-text">// File: chay/swarch-2-6-lab/solution/diagrams/workspace.dsl (fixed lines)
postgres_db = container "LabFlow Database" "Stores equipment catalog, active loans, and outbox events" "PostgreSQL 17"
...
dynamic labflow "CheckoutOverdueFlow" {
    student -&gt; web_app "Scans oscilloscope QR code at desk for late return"
    web_app -&gt; checkout_api "POST /api/v1/loans/return"
    checkout_api -&gt; postgres_db "Updates returned loan and inserts overdue_outbox row in one transaction"
    notice_worker -&gt; postgres_db "Polls pending overdue_outbox rows (FOR UPDATE SKIP LOCKED)"
    notice_worker -&gt; emailRelay "Sends overdue notice email"
    notice_worker -&gt; campusErp "Posts idempotent overdue fine notice"
}</code></pre>

<p>Third, the append-only frontmatter update on <code>solution/docs/adr/20260715-sync-erp-fine-webhook.md</code> (body preserved byte-for-byte; bidirectional link completed with <code>20261120-outbox-overdue-notice-dispatch.md</code>):</p>

<pre><code class="language-text">---
id: 20260715-sync-erp-fine-webhook
status: superseded
superseded-by: 20261120-outbox-overdue-notice-dispatch
date: 2026-07-15
topic: overdue-fine-sync
rfc: RFC-0004
---
# (Body below remains byte-for-byte identical to starter/docs/adr/20260715-sync-erp-fine-webhook.md)</code></pre>

<p>Fourth (Gate 4), the <code>Security Reviewer</code> entry added to <code>solution/docs/arc42/stakeholder-matrix.json</code> using the exact <code>recommendedSections</code> field expected by <code>04-generate-and-sync-docs.ts</code>:</p>

<pre><code class="language-json">{
  "role": "Security Reviewer",
  "concerns": ["Trust boundaries", "Sandbox isolation for R2/SMTP", "Zero leaked secrets in docs"],
  "recommendedSections": ["02", "03", "07", "11"]
}</code></pre>

<p>Fifth (Gate 5), the tightened frontmatter + <code>TL;DR</code> in <code>solution/docs/rfc/RFC-0008-equipment-checkout-overdue-workflow.md</code> and the resolved <code>C-02 [BLOCKER]</code> + constructively reframed <code>C-03 [SUGGESTION]</code> in <code>RFC-0008-review-comments.json</code>:</p>

<pre><code class="language-text">---
id: RFC-0008
status: approved
reviewOutcome: SKIP_MEETING_READY_FOR_DECISION
decisionAdr: 20261120-outbox-overdue-notice-dispatch
---
## TL;DR
Route every QR equipment checkout through CheckoutService with a partial unique active-loan guard
so two students cannot claim the same hardware simultaneously, and move overdue emails and Campus
Finance ERP fine posts out of the synchronous HTTP request into a PostgreSQL transactional outbox
processed by notice_worker on our 6 GB RAM VPS.</code></pre>

<pre><code class="language-json">[
  {
    "id": "C-02",
    "reviewer": "Lan (QA)",
    "label": "[BLOCKER]",
    "resolved": true,
    "body": "In [Q1], if two students scan the same oscilloscope QR code simultaneously, CheckoutController must go through CheckoutService and PostgreSQL must enforce a partial UNIQUE index on active loans. Verified fixed in CheckoutController and Failure Modes."
  },
  {
    "id": "C-03",
    "reviewer": "Nam (Senior Dev)",
    "label": "[SUGGESTION]",
    "resolved": true,
    "body": "Under peak exam-week returns, at what event rate would PostgreSQL outbox polling outgrow our 6 GB VPS and justify revisiting Kafka? Reframed as Revisit Trigger (&gt; 500 events/min sustained) in ADR 20261120."
  }
]</code></pre>

<p>Now run all three verification commands — the single-model DSL compiler &amp; Stakeholder Reading Budget generator, the 6-gate CLI auditor on <code>solution</code>, and the full 5-test <code>node:test</code> verification suite (measured on macOS arm64, Node v26.8.1 — one run; timings will differ on your machine):</p>

<pre><code class="language-bash"># 1. Compile workspace.dsl -&gt; PlantUML/Mermaid/manifest, sync ADR README, and compute ISO 42010 reading budgets
node chay/swarch-2-6-lab/04-generate-and-sync-docs.ts solution

# 2. Audit the repaired Chapter 2 living documentation bundle
node chay/swarch-2-6-lab/01-audit-docs-gate.ts solution

# 3. Run the 5-test automated verification suite (pass LAB_TARGET=my-fix for your own folder)
node --no-warnings --test chay/swarch-2-6-lab/02-lab2-verify.test.ts</code></pre>

<div class="out">=== LabFlow Chapter 2 Doc Compiler &amp; Sync [solution] ===
DSL model: 10 elements (5 containers), 8 static rels, 6 dynamic steps
Generated: diagrams/generated/checkout-containers.puml (sha256=2468e8e1f644, 25 lines)
Generated: diagrams/generated/checkout-containers.mmd  (sha256=278f6ed743e7, 21 lines)
Generated: docs/adr/README.md (3 ADRs, sha256=aafd910ee820)
=== ISO/IEC/IEEE 42010 Stakeholder Reading Budget (8 active arc42 sections, 550 total words) ===
- Thesis Committee / Product Owner: sections [01, 03, 09] -&gt; 145 words (skips 74% of irrelevant text)
- Backend &amp; Frontend Developers: sections [03, 05, 06, 09] -&gt; 246 words (skips 55% of irrelevant text)
- DevOps / VPS Operator: sections [02, 07, 11] -&gt; 225 words (skips 59% of irrelevant text)
- Security Reviewer: sections [02, 03, 07, 11] -&gt; 252 words (skips 54% of irrelevant text)</div>

<div class="out">=== LabFlow Chapter 2 Documentation Governance Audit [solution] ===
[PASS] G1_C4_MODEL_AND_LEVEL3_DRIFT
[PASS] G2_DIAGRAMS_AS_CODE_FRESHNESS
[PASS] G3_MADR_LIFECYCLE_AND_INDEX
[PASS] G4_ARC42_CORRESPONDENCE_AND_42010
[PASS] G5_RFC_READABILITY_AND_REVIEW
[PASS] G6_ADR0018_AND_TRACEABILITY
Summary: 6/6 gates passed</div>

<div class="out">✔ starter/ reproduces all 6 planted Chapter 2 documentation &amp; code-drift defects (6.804708ms)
✔ solution/ passes all 6 Chapter 2 Documentation Governance gates and ADR-0018 (1.8285ms)
✔ solution/ CheckoutController respects Level 3 C4 boundary and blocks duplicate QR checkouts (3.260042ms)
✔ solution/ enforces ADR append-only immutability on superseded baseline body (0.639375ms)
✔ solution/ verifies end-to-end RFC-0008 -&gt; ADR -&gt; arc42 -&gt; DSL traceability (0.508959ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 110.79375</div>

<p>Notice what the live outputs demonstrate together: one <code>workspace.dsl</code> model compiles deterministically into synchronized PlantUML (<code>sha256=2468e8e1f644</code>) and Mermaid (<code>sha256=278f6ed743e7</code>) exports, each stakeholder reads only 145–252 words (skipping 54%–74% of unrelated arc42 sections) while security trust boundaries are explicitly owned, and all 5 automated tests finish in ~111 ms — verifying structural hygiene, live duplicate-QR rejection, append-only ADR body immutability, and complete <code>RFC-0008 &rarr; ADR &rarr; arc42 &rarr; DSL</code> traceability in one fast command.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/swarch-2-6-lab/01-audit-docs-gate.ts starter</code> to inspect all six RED gates across C4, Diagrams as Code, MADR, arc42/ISO 42010, RFC review triage, and traceability.</li>
    <li>Copy <code>chay/swarch-2-6-lab/starter/</code> into <code>chay/swarch-2-6-lab/my-fix/</code> and repair Gates G1 through G6 without weakening <code>01-audit-docs-gate.ts</code>; run <code>node chay/swarch-2-6-lab/04-generate-and-sync-docs.ts my-fix</code> to regenerate deterministic PlantUML/Mermaid views and <code>docs/adr/README.md</code>.</li>
    <li>Verify your repairs and Java 21 parity by running <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-2-6-lab/02-lab2-verify.test.ts</code> and <code>java chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java my-fix</code>.</li>
    <li>Build your own Milestone 2 Living Documentation Bundle (<code>c4/</code>, <code>diagrams/workspace.dsl</code> + generated exports, <code>docs/adr/</code> with a supersede pair + Governance ADR, <code>docs/arc42/</code> + <code>stakeholder-matrix.json</code>, and 1 reviewed RFC) inside your capstone repository from Milestone 1, and tag the commit <code>milestone-2</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-audit-docs-gate.ts my-fix</code> prints <code>Summary: 6/6 gates passed</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-2-6-lab/02-lab2-verify.test.ts</code> prints <code>pass 5 / fail 0</code>, and your capstone repo contains tag <code>milestone-2</code> with a passing local docs-governance check.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Living Documentation Bundle</span><span class="v">A Git-versioned set of C4 diagrams, ADRs, Just-Enough arc42, and RFCs kept synchronized with source code by automated CI gates.</span></div>
  <div class="kv"><span class="k">Level 3 Component Drift</span><span class="v">Mismatch where real source-code imports bypass a boundary promised on the C4 Component diagram (e.g., Controller calling Repository directly).</span></div>
  <div class="kv"><span class="k">Single-Model Freshness Gate</span><span class="v">A CI check comparing compiled SHA-256 hashes from <code>workspace.dsl</code> against generated PlantUML/Mermaid artifacts to block hand-edit rot.</span></div>
  <div class="kv"><span class="k">Append-Only ADR Immutability</span><span class="v">Rule that finalized ADR bodies are never rewritten; changes happen via a new ADR linked bidirectionally with <code>supersedes</code> &harr; <code>superseded-by</code>.</span></div>
  <div class="kv"><span class="k">ISO 42010 Correspondence Rule</span><span class="v">Consistency constraint guaranteeing that every container or element named across arc42 views matches the single C4 model.</span></div>
  <div class="kv"><span class="k">Copy-Paste Rot</span><span class="v">Duplicating volatile artifacts such as SQL <code>CREATE TABLE</code> DDL or OpenAPI schemas inside Markdown docs where they silently go stale.</span></div>
  <div class="kv"><span class="k">End-to-End Decision Traceability</span><span class="v">Unbroken audit link from pre-code proposal (<code>RFC</code>) &rarr; recorded choice (<code>MADR</code>) &rarr; living reference (<code>arc42/09</code>) &rarr; structural model (<code>workspace.dsl</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 2's five tools form one connected documentation pipeline: <strong>RFC</strong> (2.5) explores and reviews before coding &rarr; <strong>MADR</strong> (2.3) freezes the decision and rejected options &rarr; <strong>C4 + Structurizr DSL</strong> (2.1, 2.2) renders synchronized maps &rarr; <strong>Just-Enough arc42 + ISO 42010</strong> (2.4) routes every stakeholder straight to what they care about.</li>
  <li>Automated ~111 ms CI gates eliminate the three most expensive documentation failures: secret/private-IP leaks, stale hand-edited diagrams, and Level 3 code drift that silently breaks business invariants.</li>
  <li>Append-only ADR immutability preserves institutional memory — flipping only frontmatter to <code>superseded</code> with bidirectional links stops teams from repeating solved debates.</li>
  <li>Explicitly modeling a <code>Security Reviewer</code> stakeholder and isolating <code>LocalSandbox</code> storage/SMTP prevents real production accidents like polluting R2 buckets or emailing fake addresses during dev/test.</li>
  <li>Milestone 2 locks your capstone's living documentation bundle into Git on top of Milestone 1, ready for Report 4 SDS, SEP490 thesis defense, and technical interviews.</li>
  <li>Next up: test your Chapter 2 mastery in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-7-quiz">2.7 — Chapter 2 Quiz (8 questions)</a>, then enter Chapter 3 on monolithic architecture styles starting with <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">3.1 — Layered architecture revisited</a> (and track your overall path on <a href="/roadmap/software-architect">/roadmap/software-architect</a> and <a href="/roadmap/backend">/roadmap/backend</a>).</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (Simon Brown)</span><span class="lc-sub">Official reference for Context, Container, Component, Code zoom levels, notation rules, and why libraries are not Containers.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Structurizr DSL Documentation</span><span class="lc-sub">Official guide for defining one architecture model in Git and exporting multiple synchronized C4 views (PlantUML, Mermaid, Dynamic, Deployment).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records &amp; MADR (adr.github.io)</span><span class="lc-sub">Official home of MADR templates, append-only lifecycle states, and tooling conventions behind Gate 3 and ADR-0018.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">The foundational Cognitect post that introduced lightweight, Git-versioned, immutable ADRs.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 — Pragmatic Architecture Documentation Template</span><span class="lc-sub">Official 12-section template showing how Building Block (05), Runtime (06), Deployment (07), Decisions (09), and Risks (11) fit together.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F Curriculum</span><span class="lc-sub">Official software architecture foundation standard aligning ISO/IEC/IEEE 42010 viewpoints, documentation economy, and design communication.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API (node:test &amp; node:crypto)</span><span class="lc-sub">Official docs for the built-in test runner and SHA-256 hashing powering our zero-dependency Chapter 2 CI gates.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Lab chương 2 &amp; Mốc dự án 2</span>
<h2>Kiểm toán, sửa lỗi và đồng bộ Bộ tài liệu Kiến trúc sống Chương 2 trước Sprint 2</h2>
<p class="lead">Sơ đồ và tài liệu kiến trúc chỉ đáng tin khi chúng bị khoá chặt vào mã nguồn thật, quyết định thật và cổng kiểm CI tự động. Trong bài lab này, bạn tiếp quản một <strong>Bộ tài liệu Kiến trúc sống (Living Documentation Bundle)</strong> làm vội cho tính năng <strong>LabFlow AI — Mượn thiết bị &amp; Thông báo quá hạn (Equipment Checkout &amp; Overdue Notice)</strong> đang dính sáu lỗi thực tế phủ trọn cả năm bài học Chương 2 — vẽ thư viện làm Container Mức 2 kèm lệch ranh giới Mức 3 ở controller và hộp cát cục bộ trỏ nhầm production, tệp Structurizr DSL làm lộ mật khẩu CSDL cùng bản xuất PlantUML/Mermaid cũ mốc, hai bản ADR đối nghịch cùng mang trạng thái chấp nhận kèm "sân khấu hợp thức hoá", mục Building Block của arc42 chứa container "ma" cộng Copy-Paste SQL DDL và bỏ quên bên liên quan Security Reviewer, bản RFC có phần tóm tắt phình 138 từ cùng <code>[BLOCKER]</code> chưa đóng và bình luận công kích, và thiếu <code>ADR-0018</code> kèm đứt chuỗi truy vết — đưa toàn bộ sáu cổng từ ĐỎ sang XANH bằng Node.js (kèm trình biên dịch DSL ra PlantUML/Mermaid nhất quán, báo cáo ngân sách đọc theo điểm nhìn ISO/IEC/IEEE 42010, bộ 5 test <code>node:test</code> và bản đối chiếu Java 21 / Spring Boot), rồi hoàn thành <strong>Mốc dự án 2</strong> cho chính đề tài xuyên suốt của bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">SWD392 1.2 (Các sơ đồ UML cốt lõi)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 (Tổng quan C4 &amp; ADR)</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do">Đọc code cũ 2.5 (Phác C4 từ mã nguồn)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Mốc 17 (Viết ADR chọn CSDL đầu tiên)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork 5.3 (Nhập môn tài liệu thiết kế &amp; RFC)</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Dự án một mình 5 vai 5.7 (Report 4 SDS &amp; review 3 mũ)</a>. Bài lab này không giảng lại các phần nhập môn đó.</p></div>

<p>Thay vào đó, bài lab ghép trọn năm bài dạy Chương 2 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1 Mô hình C4</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2 Sơ đồ dạng code</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3 MADR &amp; vòng đời ADR</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4 arc42 &amp; ISO 42010</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">2.5 RFC &amp; Review thiết kế</a>) thành một cổng quản trị tài liệu trước Sprint 2 và dựng <strong>Mốc dự án 2</strong> nối thẳng lên <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Hồ sơ Kiến trúc Mốc dự án 1</a>.</p>

<h3>1. Bối cảnh công việc &amp; Đề bài (6 lỗi Bộ tài liệu Kiến trúc Chương 2 cần chữa)</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng bộ hồ sơ hoàn công bàn giao một phòng thí nghiệm điện tử vừa xây xong ở trường đại học. Bốn loại giấy tờ bắt buộc phải khớp với công trình thật tới từng cầu dao: (1) bản vẽ mặt bằng nhiều mức phóng to (C4) phân biệt rành mạch tường/phòng với bàn ghế di động, (2) đúng một tệp bản vẽ CAD gốc (Structurizr DSL) để mọi tờ in ra đều tự động khớp nhau, (3) cuốn sổ cái biên bản đổi thiết kế chỉ-ghi-thêm (MADR) nơi quyết định đi dây cũ bị gạch trạng thái kèm số biên bản thay thế chứ không dùng bút xoá sửa đè lịch sử, và (4) phiếu thẩm định trước khi đổ bê tông (RFC) chứng minh mọi lỗi chặn an toàn đều đã đóng. Nếu bản vẽ ghi một căn phòng chưa từng xây trong khi thợ điện đấu tắt bỏ qua cầu dao chống chập, ngày khai trương sẽ có người bị giật điện.</p>
<p><strong>Phiếu việc của bạn (Cổng Quản trị Tài liệu Kiến trúc Sprint 2 — LabFlow Mượn thiết bị &amp; Thông báo quá hạn):</strong> Đội đồ án FPTU (hoặc nhóm OJT FPT Software) chuẩn bị vào Sprint 2 cho tính năng <strong>Mượn thiết bị &amp; Thông báo quá hạn (Equipment Checkout &amp; Overdue Notice)</strong>: sinh viên quét mã QR máy hiện sóng để mượn/trả phần cứng, còn lượt quá hạn sẽ gửi email nhắc nhở và đẩy phiếu phạt có khoá chống trùng (idempotency key) sang <strong>Campus Finance ERP</strong> (hệ tài chính trường) mà không làm treo thao tác trả đồ phía sau Cloudflare. Một đồng đội đẩy vội thư mục <code>chay/swarch-2-6-lab/starter/</code> ngay đêm trước buổi review. Tech Lead giao bạn chạy bộ kiểm toán 6 cổng, chữa sạch mọi lỗi mà không được nới lỏng bộ kiểm, biên dịch lại sơ đồ và mục lục ADR nhất quán, chạy xanh cả 5 test tự động trong <code>node:test</code> (gồm khoá ranh giới Mức 3 và bất biến thân bài ADR), chốt <code>ADR-0018</code>, và kiểm chứng bản đối chiếu Java 21.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1 (2.1)</span><span class="lz-t">C4 &amp; Lệch Mức 3</span><span class="lz-d">Loại thư viện <code>Prisma ORM</code> khỏi Container Mức 2, sửa mũi tên hai chiều/động từ <code>uses</code>, cô lập lưu trữ/SMTP cho <code>LocalSandbox</code>, chuyển build Docker ra khỏi VPS, và chặn <code>CheckoutController</code> đi tắt qua <code>CheckoutService</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2 (2.2)</span><span class="lz-t">DSL &amp; Độ tươi</span><span class="lz-d">Xoá chuỗi mật khẩu <code>postgres://</code> và IP riêng khỏi <code>workspace.dsl</code>, thay <code>ghost_billing_worker</code> chưa khai báo, và tự sinh lại <code>.puml</code>/<code>.mmd</code> + mã băm SHA-256 trong <code>manifest.json</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3 (2.3)</span><span class="lz-t">Vòng đời MADR</span><span class="lz-d">Chuyển bản ADR gọi ERP đồng bộ sang <code>superseded</code> (giữ nguyên vẹn thân bài), nối liên kết hai chiều <code>superseded-by</code> &harr; <code>supersedes</code>, nêu &ge; 2 phương án có dòng <code>Bad, because</code> trung thực, xoá IP riêng, và đồng bộ <code>docs/adr/README.md</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4 (2.4)</span><span class="lz-t">arc42 &amp; ISO 42010</span><span class="lz-d">Xoá container "ma" <code>LegacyBillingCron</code> và đoạn Copy-Paste SQL DDL khỏi <code>05-building-blocks.md</code>, thay <code>TBD</code>/<code>TODO</code> ở <code>11-risks.md</code> bằng rủi ro thật, và bổ sung <code>Security Reviewer</code> vào <code>stakeholder-matrix.json</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 5 (2.5)</span><span class="lz-t">RFC &amp; Review</span><span class="lz-d">Gọt <code>TL;DR</code> của <code>RFC-0008</code> từ 138 từ xuống &le; 90 từ, bổ sung <code>Non-Goals</code> và <code>Failure Modes &amp; Rollback</code>, gắn <code>decisionAdr</code>, đóng <code>[BLOCKER]</code> của QA, và viết lại bình luận công kích theo hướng xây dựng.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 6 (2.1–2.5)</span><span class="lz-t">ADR-0018 &amp; Truy vết</span><span class="lz-d">Soạn trọn bộ <code>ADR-0018</code>, kiểm thông mạch <code>RFC-0008 &rarr; ADR 20261120 &rarr; arc42/09 &rarr; workspace.dsl</code>, chạy xanh 5/5 test <code>node:test</code> và kiểm bản Java 21.</span></div>
</div>

<p><strong>Nếu… thì sao?</strong> Nếu cả nhóm cứ merge nguyên <code>starter/</code> lên <code>main</code>: hai sinh viên quét cùng mã QR máy hiện sóng cùng lúc sẽ lặng lẽ ghi đè phiếu mượn của nhau vì <code>CheckoutController</code> đi tắt bỏ qua <code>CheckoutService</code>; dán <code>workspace.dsl</code> vào máy chủ vẽ sơ đồ công khai sẽ làm lộ nguyên mật khẩu CSDL và IP nội bộ; một thực tập sinh mới làm theo tài liệu <code>LocalSandbox</code> sẽ đẩy ảnh test lên thẳng bucket Cloudflare R2 production và bắn email đòi phạt thật tới địa chỉ giả; và tới ngày bảo vệ đồ án, hội đồng chỉ cần hỏi "<code>LegacyBillingCron</code> trong Mục 5 đang chạy ở đâu?" là cả nhóm cứng họng.</p>

<div class="note-ct"><p><strong>Nhắc lại từ sự cố vận hành thật của cuongthai.com:</strong> Mọi chốt kiểm triển khai và tài liệu trong bài lab này đều bắt nguồn từ kinh nghiệm thật khi tự vận hành <strong>cuongthai.com</strong> (Cloudflare &rarr; nginx &rarr; Docker Compose trên một VPS 6 GB RAM, ảnh/video trên Cloudflare R2). Ngày <strong>10/10/2026</strong>, chạy dev/test ở máy cá nhân bằng khoá R2 thật đã để lại <strong>98 tệp rác</strong> trên bucket production và một lượt chạy tự động bắn email báo cáo THẬT ra ngoài gây hàng chục thư trả về tới địa chỉ giả — cách chữa là bật hộp cát lưu trữ + email tự động mỗi khi không phải production. Trước đó, build ảnh Docker ngay trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) khi build song song và cache build phình tới <code>7,6 GB</code> trên chính đĩa chứa PostgreSQL (ngày <strong>18/08/2026</strong> một lần deploy chết vì <code>no space left on device</code> khi đĩa tụt còn <code>1,8 GB</code>, và cùng ngày nhầm Dockerfile Alpine/musl cho engine Prisma glibc khiến API chết <code>502</code> khoảng bảy phút). Ngày <strong>23/09/2026</strong>, script đẩy <code>HEAD</code> chưa khoá mã commit làm lọt 26 commit chưa deploy lên GitHub — chứng minh tài liệu sinh tự động và bản phát hành đều phải khoá chặt theo SHA. Cuối cùng, Cloudflare cắt request quá ~100–125 giây (lỗi <code>524</code>), đó là lý do <code>RFC-0008</code> tách việc gọi ERP tính phạt khỏi request HTTP đồng bộ sang worker outbox.</p></div>

<p><strong>Góc kẻ xấu &amp; sự cố (vì sao tài liệu cẩu thả trực tiếp tạo lỗ hổng):</strong></p>
<ul>
  <li><strong>Lộ mật khẩu &amp; sơ đồ mạng nội bộ trong Sơ đồ dạng code (Cổng 1, 2 &amp; 3):</strong> Nhúng <code>postgres://admin:LabSecret2026@10.0.4.22:5432/labflow</code> vào <code>workspace.dsl</code> hoặc địa chỉ IP riêng <code>10.0.4.22</code> vào ADR biến mỗi lần vẽ sơ đồ qua máy chủ công khai (như <code>plantuml.com</code>) hay kho Git portfolio công khai thành mỏ thông tin trinh sát cho kẻ tấn công.</li>
  <li><strong>Quên Security Reviewer = làm bẩn dữ liệu production (Cổng 1 &amp; 4):</strong> Bỏ sót vai trò <code>Security Reviewer</code> trong <code>stakeholder-matrix.json</code> khiến không ai rà ranh giới tin cậy ở Mục 7. Hệ quả: <code>LocalSandbox</code> dùng chung <code>r2-prod-labflow-receipts</code> và <code>smtp-prod-campus-relay</code>, lặp lại đúng sự cố 10/10/2026.</li>
  <li><strong>Lệch Component Mức 3 = lọt bất biến nghiệp vụ (Cổng 1 &amp; 5):</strong> Khi <code>CheckoutController</code> lén import thẳng <code>EquipmentRepository</code> thay vì đi qua <code>CheckoutService</code>, sơ đồ kiến trúc hứa hẹn đã chặn mượn trùng QR trong khi mã chạy thật cho phép người thứ hai ghi đè phiếu mượn máy hiện sóng đang hoạt động.</li>
</ul>

<p><strong>Yêu cầu đánh số (6 đầu việc cho phần Lab):</strong></p>
<ol>
  <li><strong>Chữa Cổng 1 (<code>c4/architecture-model.json</code> &amp; <code>src/checkout/checkout-controller.ts</code>):</strong> Bỏ <code>prisma_orm</code> (<code>kind: "LIBRARY"</code>) khỏi <code>level2Containers</code> và bắt buộc thêm <code>receipt_store</code> để tập container khớp 1-1 với <code>diagrams/workspace.dsl</code>; đổi quan hệ <code>web_app -&gt; checkout_api</code> thành <code>UNIDIRECTIONAL</code> có động từ cụ thể và giao thức <code>JSON / HTTPS</code>; xoá <code>10.0.4.22</code> và đặt <code>buildRunsOnProdVps: false</code> ở <code>Production</code>; trỏ <code>LocalSandbox</code> sang lưu trữ/email hộp cát riêng; và tái cấu trúc <code>CheckoutController</code> để CHỈ phụ thuộc vào <code>CheckoutService</code> nhằm chặn quét trùng mã QR bằng lỗi <code>CONFLICT</code>.</li>
  <li><strong>Chữa Cổng 2 (<code>diagrams/workspace.dsl</code> &amp; các bản xuất sinh tự động):</strong> Xoá chuỗi <code>postgres://admin:LabSecret2026@10.0.4.22:5432/labflow</code> khỏi <code>postgres_db</code>; thay <code>ghost_billing_worker</code> chưa khai báo bằng <code>notice_worker</code> trong luồng động trả thiết bị trễ hạn <code>CheckoutOverdueFlow</code> (không đánh số thứ tự tay, mọi cạnh động đều khớp quan hệ tĩnh trong <code>model</code> và khớp 1-1 với <code>docs/arc42/06-runtime.md</code>); rồi chạy <code>04-generate-and-sync-docs.ts</code> để tự sinh lại <code>checkout-containers.puml</code>, <code>checkout-containers.mmd</code> và <code>manifest.json</code>.</li>
  <li><strong>Chữa Cổng 3 (<code>docs/adr/*.md</code> &amp; <code>docs/adr/README.md</code>):</strong> Chỉ sửa frontmatter của <code>20260715-sync-erp-fine-webhook.md</code> sang <code>status: superseded</code> và <code>superseded-by: 20261120-outbox-overdue-notice-dispatch</code> (giữ nguyên vẹn từng ký tự phần thân bài để qua bài kiểm bất biến chỉ-thêm); cập nhật <code>20261120-outbox-overdue-notice-dispatch.md</code> với <code>supersedes: 20260715-sync-erp-fine-webhook</code>, xoá <code>10.0.4.22</code>, theo đúng phân cấp MADR 4.0 (<code>### Consequences</code> + <code>### Confirmation</code> dưới <code>## Decision Outcome</code>, <code>## Pros and Cons of the Options</code> &rarr; <code>### Option ...</code> có dòng <code>Good, because</code> và <code>Bad, because</code> trung thực cho &ge; 2 phương án, và <code>### Revisit Trigger</code> đo được dưới <code>## More Information</code>); rồi sinh lại <code>docs/adr/README.md</code>.</li>
  <li><strong>Chữa Cổng 4 (<code>docs/arc42/*</code>):</strong> Xoá container "ma" <code>LegacyBillingCron</code> và khối SQL <code>CREATE TABLE</code> khỏi <code>05-building-blocks.md</code> (thay bằng con trỏ sang migration Prisma); thay <code>TBD</code>/<code>TODO</code> trong <code>11-risks.md</code> bằng rủi ro vận hành thật; và bổ sung vai trò <code>Security Reviewer</code> vào <code>stakeholder-matrix.json</code>.</li>
  <li><strong>Chữa Cổng 5 (<code>docs/rfc/RFC-0008-*</code>):</strong> Rút gọn <code>TL;DR</code> của <code>RFC-0008</code> xuống &le; 90 từ; thêm <code>## Non-Goals</code> và <code>## Failure Modes &amp; Rollback</code>; gán <code>decisionAdr: 20261120-outbox-overdue-notice-dispatch</code>; đóng <code>C-02 [BLOCKER]</code> của QA trong <code>RFC-0008-review-comments.json</code>; và viết lại <code>C-03</code> từ giọng công kích thành câu hỏi đánh đổi/ngưỡng xem xét lại mang tính xây dựng.</li>
  <li><strong>Chữa Cổng 6 (<code>ADR-0018</code>, Truy vết &amp; Java 21):</strong> Tạo <code>docs/adr/20261206-chapter2-documentation-governance.md</code> đủ các mục MADR bắt buộc (<code>Decision Drivers</code>, <code>Considered Options</code>, <code>Revisit Trigger</code>, <code>When NOT to use</code>, <code>Confirmation</code>), liệt kê cả <code>20261120-outbox-overdue-notice-dispatch</code> và <code>20261206-chapter2-documentation-governance</code> trong <code>docs/arc42/09-decisions.md</code>, chạy xanh cả 5 test trong <code>02-lab2-verify.test.ts</code> và kiểm chứng <code>03-JavaChapter2DocsGate.java</code>.</li>
</ol>

<h3>2. Mã khởi đầu lỗi — chạy kiểm toán để thấy 6 cổng báo ĐỎ</h3>
<p>Trước khi sửa bất kỳ dòng nào, hãy quan sát bố cục thư mục <code>chay/swarch-2-6-lab/</code>. Đặt <code>starter/</code> (bản lỗi) cạnh <code>solution/</code> (bản chuẩn tham khảo) giúp bạn tái hiện đủ 6 cổng ĐỎ trước, chép <code>starter/</code> sang <code>my-fix/</code> để tự giải độc lập, rồi kiểm lại bài làm bằng đúng bộ test tự động.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/starter/</code></div><div class="lz-nsub">Bộ tài liệu Chương 2 bị lỗi (<code>c4/</code>, <code>src/checkout/</code>, <code>diagrams/</code>, <code>docs/adr/</code>, <code>docs/arc42/</code>, <code>docs/rfc/</code>) chứa trọn 6 nhóm lỗi cài sẵn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/01-audit-docs-gate.ts</code></div><div class="lz-nsub">Trình kiểm toán CLI Node.js không phụ thuộc gói ngoài, chạy Cổng G1–G6 trên thư mục bất kỳ (<code>starter</code>, <code>my-fix</code> hoặc <code>solution</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/04-generate-and-sync-docs.ts</code></div><div class="lz-nsub">Trình biên dịch một mô hình DSL ra PlantUML, Mermaid, <code>manifest.json</code>, <code>docs/adr/README.md</code> và tính Ngân sách đọc theo ISO 42010.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/02-lab2-verify.test.ts</code></div><div class="lz-nsub">Bộ 5 kiểm thử <code>node:test</code> kiểm đủ 6 cổng, chạy thật chặn mượn trùng QR, kiểm bất biến thân bài ADR và truy vết toàn chuỗi theo biến <code>LAB_TARGET</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java</code></div><div class="lz-nsub">Bản đối chiếu JDK 21 tệp đơn dùng <code>record</code> (<code>AuditReport</code>, <code>ReviewComment</code>), <code>switch</code> khớp mẫu Record Pattern có mệnh đề <code>when</code> (Java 21) và băm SHA-256 chạy trên <code>starter/</code> và <code>solution/</code> (hoặc thư mục mục tiêu như <code>my-fix</code>).</div></div></div>
</div>

<p>Lưu ý phiên bản Node.js: kết quả bên dưới được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1</strong> — máy bạn sẽ có thời gian chạy khác). Với Node 22 LTS, chạy trực tiếp tệp <code>.ts</code> hoạt động mặc định từ Node 22.18+ / 23.6+ (bản 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>). Chạy kiểm toán bản lỗi ngay bây giờ:</p>

<pre><code class="language-bash"># Chạy bộ kiểm toán 6 cổng tài liệu Chương 2 trên bản starter lỗi
node chay/swarch-2-6-lab/01-audit-docs-gate.ts starter</code></pre>

<div class="out">=== LabFlow Chapter 2 Documentation Governance Audit [starter] ===
[FAIL] G1_C4_MODEL_AND_LEVEL3_DRIFT
  - c4/architecture-model.json: "Prisma ORM" has kind="LIBRARY" — libraries/packages are NOT C4 Level 2 Containers
  - c4/architecture-model.json: missing container "receipt_store" declared in diagrams/workspace.dsl (C4 &lt;-&gt; DSL alignment broken)
  - c4/architecture-model.json: relation web_app -&gt; checkout_api is BIDIRECTIONAL (must be UNIDIRECTIONAL)
  - c4/architecture-model.json: relation web_app -&gt; checkout_api has weak verb "uses" (describe concrete action)
  - c4/architecture-model.json: relation web_app -&gt; checkout_api omits transport protocol
  - c4/architecture-model.json (Production): private IP leak (10.0.4.22) in hostSpec
  - c4/architecture-model.json (Production): buildRunsOnProdVps=true risks OOM exit 137 / disk full on 6 GB VPS
  - c4/architecture-model.json (LocalSandbox): shares production storageTarget "r2-prod-labflow-receipts"
  - c4/architecture-model.json (LocalSandbox): shares production emailTarget "smtp-prod-campus-relay"
  - Level 3 drift in src/checkout/checkout-controller.ts: CheckoutController imports EquipmentRepository directly (allowed: [CheckoutService])
[FAIL] G2_DIAGRAMS_AS_CODE_FRESHNESS
  - diagrams/workspace.dsl: private IP leak (10.0.4.22)
  - diagrams/workspace.dsl: hardcoded database credentials URI
  - diagrams/workspace.dsl (dynamic): undeclared source "ghost_billing_worker"
  - diagrams/generated/checkout-containers.puml is stale (actual sha256=f90b25a0acd8, expected=8e2c57580533)
  - diagrams/generated/checkout-containers.mmd is stale (actual sha256=4c62b50101cd, expected=24aa9fcc7b5b)
  - diagrams/manifest.json hash mismatch (manifest=000000000000/000000000000, expected=8e2c57580533/24aa9fcc7b5b)
[FAIL] G3_MADR_LIFECYCLE_AND_INDEX
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: private IP leak (10.0.4.22)
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: only 1 Considered Option(s) — Justification Theater (require &gt;= 2 options)
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: missing "### Consequences" subsection under "## Decision Outcome" (MADR 4.0)
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: missing honest "Bad, because ..." trade-off consequence
  - docs/adr/20261120-outbox-overdue-notice-dispatch.md: option "PostgreSQL Outbox table with Node.js Overdue Notice Worker" must state both "Good, because" and "Bad, because"
  - docs/adr: conflicting accepted ADRs on topic "overdue-fine-sync": 20260715-sync-erp-fine-webhook, 20261120-outbox-overdue-notice-dispatch (older ADR must be superseded with bidirectional link)
  - docs/adr/README.md is stale (actual sha256=4dcccd2f6356, expected=ee672e74efd3)
[FAIL] G4_ARC42_CORRESPONDENCE_AND_42010
  - docs/arc42/05-building-blocks.md: Copy-Paste Rot detected (raw CREATE TABLE SQL DDL) — link to Prisma migration instead
  - docs/arc42/05-building-blocks.md: ISO 42010 Correspondence broken — "LegacyBillingCron" does not exist in diagrams/workspace.dsl
  - docs/arc42/11-risks.md: contains lazy placeholder (TBD/TODO) — fill real content or set status: omitted with reason
  - docs/arc42/stakeholder-matrix.json: missing Security Reviewer stakeholder (blind-spot risk)
[FAIL] G5_RFC_READABILITY_AND_REVIEW
  - RFC-0008: TL;DR has 138 words (must be 1..90 words for inverted-pyramid readability)
  - RFC-0008: missing required "## Non-Goals" section
  - RFC-0008: missing required "## Failure Modes &amp; Rollback" section
  - RFC-0008: status=approved but missing "decisionAdr" link (RFC -&gt; ADR traceability broken)
  - RFC-0008 review (C-02): unresolved [BLOCKER] from Lan (QA)
  - RFC-0008 review (C-03): combative "ask-to-win" phrasing detected — reframe into concrete scenario/trade-off question
  - RFC-0008: reviewOutcome claims SKIP_MEETING_READY_FOR_DECISION while unresolved [BLOCKER] exists
[FAIL] G6_ADR0018_AND_TRACEABILITY
  - Missing docs/adr/20261206-chapter2-documentation-governance.md (ADR-0018)
  - Traceability broken: RFC-0008 decisionAdr="(empty)" not found in docs/adr/
  - Traceability broken: docs/arc42/09-decisions.md does not list ADR-0018 ("20261206-chapter2-documentation-governance")
  - Traceability broken: diagrams/workspace.dsl must model notice_worker container and its dynamic dispatch steps to emailRelay and campusErp
Summary: 0/6 gates passed</div>

<p>Hãy soi kỹ hai lỗi tiêu biểu trong <code>starter/</code>. Thứ nhất, <code>starter/src/checkout/checkout-controller.ts</code> phá ranh giới Component Mức 3 C4 khi import thẳng <code>EquipmentRepository</code> và đi tắt bỏ qua chốt chống quét trùng QR trong <code>CheckoutService</code>:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-2-6-lab/starter/src/checkout/checkout-controller.ts
import { CheckoutService } from './checkout-service.ts';
import { EquipmentRepository } from './equipment-repository.ts';
import type { EquipmentLoan } from './equipment-repository.ts';

export class CheckoutController {
  private readonly service: CheckoutService;
  private readonly rawRepo: EquipmentRepository;

  constructor(service: CheckoutService, rawRepo: EquipmentRepository) {
    this.service = service;
    this.rawRepo = rawRepo;
  }

  handleQrCheckout(equipmentQr: string, studentId: string, dueAtIso: string): EquipmentLoan {
    // Đường tắt bỏ qua bước kiểm tra trùng mã QR của CheckoutService
    const loan: EquipmentLoan = {
      loanId: &#96;RAW-&#36;{equipmentQr}&#96;,
      equipmentQr,
      studentId,
      dueAtIso,
      status: 'ACTIVE',
    };
    this.rawRepo.saveLoan(loan);
    return loan;
  }
}</code></pre>

<p>Thứ hai, <code>starter/diagrams/workspace.dsl</code> vừa làm lộ chuỗi mật khẩu CSDL + IP riêng vừa gọi phần tử chưa từng khai báo <code>ghost_billing_worker</code> trong góc nhìn động:</p>

<pre><code class="language-text">// Tệp: chay/swarch-2-6-lab/starter/diagrams/workspace.dsl (các dòng lỗi)
postgres_db = container "LabFlow Database" "Stores loans and outbox events (postgres://admin:LabSecret2026@10.0.4.22:5432/labflow)" "PostgreSQL 17"
...
dynamic labflow "CheckoutOverdueFlow" {
    student -&gt; web_app "Scans oscilloscope QR code at desk for late return"
    web_app -&gt; checkout_api "POST /api/v1/loans/return"
    checkout_api -&gt; postgres_db "Updates returned loan and inserts overdue_outbox row"
    notice_worker -&gt; postgres_db "Polls pending overdue_outbox rows"
    notice_worker -&gt; emailRelay "Sends overdue notice email"
    ghost_billing_worker -&gt; campusErp "Posts overdue fine notice"
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa tay trực tiếp tệp <code>.puml</code>/<code>.mmd</code> sinh tự động hoặc <code>docs/adr/README.md</code> để cho qua review.</strong> Một thói quen rất hay gặp là mở <code>checkout-containers.puml</code> sửa tên hộp bằng tay hoặc gõ thêm một dòng vào <code>docs/adr/README.md</code>. Chỉ cần đồng đội chạy lại <code>04-generate-and-sync-docs.ts</code> là công sức sửa tay bay sạch — hoặc ngay lập tức cổng kiểm độ tươi SHA-256 ở Cổng 2 và Cổng 3 báo ĐỎ. Luôn chỉ sửa ở <em>nguồn sự thật duy nhất</em> (<code>workspace.dsl</code> và từng tệp ADR riêng lẻ) rồi chạy lại script sinh tự động.</p></div>

<h3>3. Gợi ý 3 bậc — chỉ mở bậc tiếp theo khi thật sự bị kẹt</h3>
<p>Chép <code>chay/swarch-2-6-lab/starter/</code> sang <code>chay/swarch-2-6-lab/my-fix/</code> và tự sửa trước. Chỉ đọc xuống bậc gợi ý tiếp theo khi bạn kẹt hơn mười phút.</p>

<div class="callout warn">
<p><strong>Gợi ý Bậc 1 — Hướng nghĩ (bài nào của Chương 2 mở khoá từng cổng):</strong></p>
<ul>
  <li><strong>G1:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1</a> — Container Mức 2 C4 phải là tiến trình chạy riêng hoặc kho dữ liệu triển khai độc lập (không bao giờ là thư viện npm/Maven), mũi tên phải một chiều kèm động từ cụ thể + giao thức, môi trường cục bộ tuyệt đối không dùng chung R2/SMTP với production, và Component Mức 3 phải khớp đúng câu lệnh <code>import</code> trong code.</li>
  <li><strong>G2:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a> — đúng một mô hình <code>workspace.dsl</code> cấp dữ liệu cho mọi góc nhìn; cấm đưa IP riêng RFC 1918 hay chuỗi mật khẩu CSDL vào DSL; và chạy <code>04-generate-and-sync-docs.ts</code> để tái sinh <code>.puml</code>/<code>.mmd</code>/<code>manifest.json</code> thay vì sửa tay.</li>
  <li><strong>G3:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3</a> — ADR đã chốt có tính bất biến chỉ-thêm (khi thay thế <code>20260715</code>, CHỈ đổi frontmatter <code>status</code> và <code>superseded-by</code>, tuyệt đối không viết lại thân bài), nối liên kết hai chiều, và viết đủ <code>Good, because</code> + <code>Bad, because</code> cho &ge; 2 phương án.</li>
  <li><strong>G4 &amp; G5:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">2.5</a> — giữ chặt Quy tắc tương ứng ISO 42010 giữa Mục 5 arc42 và <code>workspace.dsl</code>, xoá Copy-Paste SQL DDL và <code>TBD</code>, thêm <code>Security Reviewer</code>, giữ <code>TL;DR &le; 90</code> từ cùng <code>Non-Goals</code> + <code>Failure Modes &amp; Rollback</code>, và không bao giờ chốt RFC khi còn <code>[BLOCKER]</code> mở.</li>
</ul>
</div>

<div class="callout warn">
<p><strong>Gợi ý Bậc 2 — Hợp đồng cấu trúc chính xác mà <code>01-audit-docs-gate.ts</code> và <code>02-lab2-verify.test.ts</code> kiểm tra:</strong></p>
<ul>
  <li>Trong <code>src/checkout/checkout-controller.ts</code>, viết constructor đúng một tham số <code>constructor(service: CheckoutService)</code>, xoá sạch mọi dòng import từ <code>./equipment-repository.ts</code>, và uỷ quyền <code>handleQrCheckout(...)</code> thẳng cho <code>this.service.checkoutEquipment(...)</code>.</li>
  <li>Trong <code>docs/adr/20260715-sync-erp-fine-webhook.md</code>, giữ nguyên từng byte phía dưới dòng <code>---</code> đóng frontmatter giống hệt <code>starter/</code> để bài test bất biến SHA-256 trong <code>02-lab2-verify.test.ts</code> xanh; chỉ đổi frontmatter thành <code>status: superseded</code> và <code>superseded-by: 20261120-outbox-overdue-notice-dispatch</code>.</li>
  <li>Trong <code>docs/adr/20261120-outbox-overdue-notice-dispatch.md</code> (và <code>ADR-0018</code>), tuân theo đúng phân cấp MADR 4.0 của Bài 2.3: đặt <code>### Consequences</code> + <code>### Confirmation</code> dưới <code>## Decision Outcome</code>, đặt phân tích từng phương án dưới <code>## Pros and Cons of the Options</code> &rarr; <code>### Option ...</code> (mỗi phương án phải có ít nhất một dòng <code>Good, because ...</code> VÀ một dòng <code>Bad, because ...</code>; cổng chấp nhận cả đầu dòng <code>*</code> lẫn <code>-</code> để không báo lỗi oan khi Prettier định dạng lại tệp), đặt <code>### Revisit Trigger</code> dưới <code>## More Information</code>, và gắn <code>supersedes: 20260715-sync-erp-fine-webhook</code> trong frontmatter.</li>
  <li>Trong <code>docs/arc42/stakeholder-matrix.json</code>, mục <code>Security Reviewer</code> thêm mới BẮT BUỘC dùng đúng cấu trúc <code>{ "role": "Security Reviewer", "concerns": [...], "recommendedSections": ["02", "03", "07", "11"] }</code> (đặt sai tên trường <code>recommendedSections</code> sẽ làm <code>04-generate-and-sync-docs.ts</code> lỗi, còn chọn đúng <code>["02", "03", "07", "11"]</code> cho ra ngân sách đọc 252 từ / bỏ qua 54%). Trong <code>docs/arc42/05-building-blocks.md</code>, liệt kê từng container đang hoạt động theo quy ước <code>* &#96;&lt;container_id&gt;&#96; — ...</code> (hoặc <code>- &#96;&lt;container_id&gt;&#96; — ...</code>) khớp đúng ID trong <code>diagrams/workspace.dsl</code>.</li>
  <li>Sau khi sửa <code>diagrams/workspace.dsl</code> và <code>docs/adr/*.md</code>, chạy <code>node chay/swarch-2-6-lab/04-generate-and-sync-docs.ts my-fix</code> để làm mới tự động <code>checkout-containers.puml</code>, <code>checkout-containers.mmd</code>, <code>manifest.json</code> và <code>docs/adr/README.md</code>.</li>
</ul>
</div>

<div class="callout ok">
<p><strong>Gợi ý Bậc 3 — Danh sách chỉnh sửa từng tệp sát lời giải:</strong></p>
<ol>
  <li><code>c4/architecture-model.json</code> + <code>src/checkout/checkout-controller.ts</code>: xoá <code>prisma_orm</code> và bắt buộc thêm <code>receipt_store</code> (cùng quan hệ <code>checkout_api -&gt; receipt_store</code>) để <code>level2Containers</code> khớp 1-1 với <code>workspace.dsl</code>; sửa <code>web_app -&gt; checkout_api</code> (<code>UNIDIRECTIONAL</code>, động từ cụ thể, <code>JSON / HTTPS</code>); xoá <code>10.0.4.22</code>; đặt <code>buildRunsOnProdVps: false</code>; đổi đích <code>LocalSandbox</code> sang <code>sandbox-local-r2-stub</code> và <code>sandbox-mailpit-sink</code>; và bỏ import <code>EquipmentRepository</code> khỏi <code>CheckoutController</code>.</li>
  <li><code>diagrams/workspace.dsl</code>: xoá đoạn <code>(postgres://admin:LabSecret2026@10.0.4.22:5432/labflow)</code> khỏi <code>postgres_db</code> và đổi <code>ghost_billing_worker</code> thành <code>notice_worker</code> trong luồng động trả thiết bị trễ hạn 6 bước <code>CheckoutOverdueFlow</code> (không đánh số thứ tự tay, khớp 1-1 với <code>06-runtime.md</code> và các cạnh tĩnh trong <code>model</code>).</li>
  <li><code>docs/adr/20260715-*.md</code> + <code>docs/adr/20261120-*.md</code> + <code>docs/adr/20261206-chapter2-documentation-governance.md</code>: nối liên kết thay thế hai chiều mà không đụng thân bài <code>20260715</code>, xoá <code>10.0.4.22</code>, bổ sung <code>### Consequences</code> dưới <code>## Decision Outcome</code>, viết 3 phương án dưới <code>## Pros and Cons of the Options</code> &rarr; <code>### Option ...</code> đủ <code>Good, because</code> + <code>Bad, because</code>, và tạo trọn vẹn <code>ADR-0018</code> có đủ <code>## Decision Drivers</code>, <code>## Considered Options</code>, <code>### Consequences</code>, <code>### Confirmation</code>, <code>## Pros and Cons of the Options</code> và <code>## More Information</code> (<code>### Revisit Trigger</code> &amp; <code>### When NOT to use</code>).</li>
  <li><code>docs/arc42/05-building-blocks.md</code>, <code>09-decisions.md</code>, <code>11-risks.md</code>, <code>stakeholder-matrix.json</code>: xoá <code>LegacyBillingCron</code> và khối <code>CREATE TABLE</code>; thêm cả <code>20261120-outbox-overdue-notice-dispatch</code> lẫn <code>20261206-chapter2-documentation-governance</code> vào <code>09-decisions.md</code>; thay <code>TBD</code>/<code>TODO</code> trong <code>11-risks.md</code> bằng rủi ro cụ thể; thêm <code>Security Reviewer</code> với <code>recommendedSections: ["02", "03", "07", "11"]</code> vào <code>stakeholder-matrix.json</code>.</li>
  <li><code>docs/rfc/RFC-0008-*.md</code> + <code>RFC-0008-review-comments.json</code>: rút gọn <code>TL;DR</code> xuống &le; 90 từ, thêm <code>## Non-Goals</code> và <code>## Failure Modes &amp; Rollback</code>, gán <code>decisionAdr: 20261120-outbox-overdue-notice-dispatch</code>, đánh dấu <code>C-02</code> đã xử lý, và viết lại <code>C-03</code> mang tính xây dựng bỏ từ ngữ công kích.</li>
  <li>Chạy <code>node chay/swarch-2-6-lab/04-generate-and-sync-docs.ts my-fix</code>, rồi kiểm bằng <code>01-audit-docs-gate.ts my-fix</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-2-6-lab/02-lab2-verify.test.ts</code> và <code>java chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java my-fix</code>.</li>
</ol>
</div>

<h3>4. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm thật chặt thư mục <code>my-fix/</code> trước khi mở <code>solution/</code> — đây là kiểu rubric thẩm định tài liệu kiến trúc sát thực tế bảo vệ đồ án SEP490 và onboarding OJT.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Đạt tối đa</th><th>Đạt một phần</th><th>0 điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Mô hình C4 &amp; Ranh giới Mức 3 (G1)</strong></td><td>1,5</td><td>Không vẽ thư viện làm Container, <code>level2Containers</code> khớp 1-1 với <code>workspace.dsl</code> (có đủ <code>receipt_store</code>), mũi tên một chiều đủ động từ + giao thức, triển khai sạch (build ngoài VPS, sandbox cô lập) và <code>CheckoutController</code> chỉ gọi <code>CheckoutService</code> (chặn trùng QR).</td><td>Sửa JSON xong nhưng thiếu <code>receipt_store</code>, <code>CheckoutController</code> vẫn import <code>EquipmentRepository</code> hoặc sandbox dùng chung R2/SMTP production.</td><td>Vẫn để thư viện làm Container hoặc còn lộ IP riêng.</td></tr>
    <tr><td><strong>2. Sơ đồ dạng code &amp; Độ tươi (G2)</strong></td><td>1,5</td><td>Không còn bí mật/IP trong <code>workspace.dsl</code>, không có tham chiếu động chưa khai báo, mọi cạnh động đều có quan hệ tĩnh tương ứng trong <code>model</code> (không đánh số thứ tự tay), và <code>.puml</code>, <code>.mmd</code>, <code>manifest.json</code> khớp mã băm SHA-256.</td><td>Đã sửa DSL nhưng quên chạy sinh lại bản xuất hoặc <code>manifest.json</code>.</td><td>Còn chuỗi mật khẩu CSDL hoặc worker "ma".</td></tr>
    <tr><td><strong>3. Vòng đời MADR &amp; Bất biến (G3)</strong></td><td>2,0</td><td>Liên kết hai chiều <code>superseded-by</code> &harr; <code>supersedes</code>, thân bài <code>20260715</code> nguyên vẹn từng byte, đúng phân cấp MADR 4.0 (<code>### Consequences</code> + <code>## Pros and Cons of the Options</code> &rarr; <code>### Option ...</code>) có &ge; 2 phương án trung thực, sạch IP riêng, và <code>docs/adr/README.md</code> khớp SHA-256.</td><td>Đã nối hai chiều nhưng lỡ sửa thân bài <code>20260715</code> hoặc <code>README.md</code> cũ mốc.</td><td>Còn hai ADR đối nghịch cùng <code>accepted</code> hoặc sân khấu hợp thức hoá.</td></tr>
    <tr><td><strong>4. Tương ứng arc42 &amp; ISO 42010 (G4)</strong></td><td>1,5</td><td>Không còn container "ma" ở Mục 5, không còn Copy-Paste SQL DDL, không còn <code>TBD</code>/<code>TODO</code>, và có <code>Security Reviewer</code> trong <code>stakeholder-matrix.json</code>.</td><td>Đã dọn Mục 5 nhưng còn <code>TBD</code> hoặc thiếu <code>Security Reviewer</code>.</td><td>Còn container "ma" hoặc khối <code>CREATE TABLE</code>.</td></tr>
    <tr><td><strong>5. Độ dễ đọc RFC &amp; Phân loại Review (G5)</strong></td><td>1,5</td><td><code>TL;DR &le; 90</code> từ, đủ <code>Non-Goals</code> &amp; <code>Failure Modes &amp; Rollback</code>, gắn <code>decisionAdr</code>, đóng <code>C-02 [BLOCKER]</code> và chuyển <code>C-03</code> sang giọng xây dựng.</td><td>Đủ mục nhưng <code>TL;DR &gt; 90</code> từ hoặc còn lời lẽ công kích.</td><td>Vẫn còn <code>[BLOCKER]</code> mở hoặc thiếu <code>decisionAdr</code>.</td></tr>
    <tr><td><strong>6. ADR-0018, Truy vết &amp; Java 21 (G6)</strong></td><td>2,0</td><td>Đủ bộ MADR 4.0 <code>ADR-0018</code> có Revisit Trigger &amp; Khi nào KHÔNG dùng, thông chuỗi truy vết <code>RFC &rarr; ADR &rarr; arc42 &rarr; DSL</code>, 5/5 test <code>node:test</code> xanh, và <code>03-JavaChapter2DocsGate.java my-fix</code> qua 0 vi phạm.</td><td>Đã viết <code>ADR-0018</code> nhưng quên ghi vào <code>09-decisions.md</code> hoặc chưa kiểm Java 21 trên <code>my-fix</code>.</td><td>Thiếu <code>ADR-0018</code> hoặc đứt mạch truy vết.</td></tr>
  </tbody>
</table>

<h3>5. Đối chiếu bên Spring Boot &amp; Java 21 (chạy thật JDK 21 + minh hoạ Structurizr / ArchUnit / Spring Modulith)</h3>
<p>Ở các đội Java 21 / Spring Boot tại FPT Software, đúng bộ cổng kiểm tài liệu này sẽ chạy tự động trong <code>mvn test</code> hoặc Gradle. Dưới đây là đoạn trích trình kiểm toán đối chiếu tệp đơn JDK 21 (<code>chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java</code>) dùng <code>record</code>, Record Patterns (JEP 440) + <code>switch</code> khớp mẫu có mệnh đề <code>when</code> (JEP 441) trên từng đối tượng <code>ReviewComment</code> đã phân tích (nên một <code>[NIT]</code> mở không bao giờ báo ĐỎ oan sau khi <code>[BLOCKER]</code> đã đóng) và băm SHA-256 — mặc định kiểm cả <code>starter/</code> lẫn <code>solution/</code>, hoặc kiểm đúng thư mục bạn truyền trên dòng lệnh (như <code>my-fix</code>):</p>

<pre><code class="language-java">// Tệp: chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java (trích đoạn)
public record AuditReport(String target, List&lt;String&gt; violations, String bundleSha256) {}
public record ReviewComment(String id, String label, boolean resolved) {}

for (ReviewComment c : parseReviewComments(comments)) {
    String blockerVerdict = switch (c) {
        case ReviewComment(var id, var lbl, var resolved)
            when "[BLOCKER]".equals(lbl) &amp;&amp; !resolved -&gt;
            "G5 RFC-0008: Unresolved [BLOCKER] comment (" + id + ") in review log";
        case ReviewComment ignored -&gt; "OK";
    };
    if (!"OK".equals(blockerVerdict)) {
        violations.add(blockerVerdict);
    }
}</code></pre>

<pre><code class="language-bash"># Chạy bằng JDK 21 (mặc định kiểm starter + solution; truyền my-fix để kiểm thư mục bài làm)
java chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java
# java chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java my-fix</code></pre>

<div class="out">[FAIL] Java 21 Chapter 2 docs gate: starter (violations=21, bundleSha256=71844eedf0c5)
  - G1 C4: Library package modeled as Level 2 Container
  - G1 C4: Missing container 'receipt_store' declared in workspace.dsl
  - G1 C4: Bidirectional arrow or lazy 'uses' verb found
  - G1 C4: Production VPS runs Docker builds (OOM exit 137 risk)
  - G1 Level 3 drift: CheckoutController imports EquipmentRepository directly
  - G2 DSL: Private IP or database credential leaked in workspace.dsl
  - G2 DSL: Undeclared element in dynamic step ghost_billing_worker -&gt; campusErp
  - G3 ADR: Private IP leaked in 20261120-outbox-overdue-notice-dispatch.md
  - G3 ADR: Missing '### Consequences' under '## Decision Outcome' in 20261120-outbox-overdue-notice-dispatch.md
  - G3 ADR: Missing honest 'Bad, because' consequence in 20261120-outbox-overdue-notice-dispatch.md
  - G3 ADR: Option 'PostgreSQL Outbox table with Node.js Overdue Notice Worker' missing Good/Bad, because in 20261120-outbox-overdue-notice-dispatch.md
  - G3 ADR: Multiple conflicting accepted ADRs for topic 'overdue-fine-sync'
  - G6 ADR-0018: Missing 20261206-chapter2-documentation-governance.md
  - G4 arc42: Copy-Paste Rot (raw CREATE TABLE DDL in 05-building-blocks.md)
  - G4 arc42: Ghost container 'LegacyBillingCron' breaks ISO 42010 correspondence with workspace.dsl
  - G4 arc42: Unfilled TBD/TODO placeholder in 11-risks.md
  - G4 ISO 42010: Missing Security Reviewer in stakeholder-matrix.json
  - G5 RFC-0008: Missing '## Non-Goals' or '## Failure Modes &amp; Rollback'
  - G5 RFC-0008: Approved RFC lacks decisionAdr link
  - G5 RFC-0008: Unresolved [BLOCKER] comment (C-02) in review log
  - G6 Traceability: workspace.dsl missing notice_worker dynamic dispatch to emailRelay and campusErp
[PASS] Java 21 Chapter 2 docs gate: solution (violations=0, bundleSha256=7bb7bbb4ae17)</div>

<p>Trong một kho mã Spring Boot 3.4+ hoàn chỉnh, bạn ghép bộ kiểm tài liệu trên với <strong>ArchUnit</strong> (khoá ranh giới Mức 3 <code>Controller -&gt; Service -&gt; Repository</code> ở tầng bytecode) và <strong>Spring Modulith</strong> (tự sinh sơ đồ module PlantUML từ mã nguồn) ngay trong một lớp test JUnit 5 (đoạn này không chạy trong bài — cần dự án Maven/Gradle cài Spring Boot, ArchUnit và Spring Modulith; khi chép <code>03-JavaChapter2DocsGate.java</code> vào <code>src/test/java/com/labflow/architecture/</code> hãy đổi tên tệp thành <code>JavaChapter2DocsGate.java</code> và thêm dòng <code>package com.labflow.architecture;</code>; hành vi kiểm 6 cổng tài liệu, biên dịch DSL và khoá ranh giới Mức 3 tương đương đã chạy thật ở các demo Node.js và JDK 21 phía trên):</p>

<pre><code class="language-java">// Minh hoạ test JUnit 5 trên Spring Boot 3.4+ kết hợp ArchUnit + Spring Modulith
package com.labflow.architecture;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;
import java.nio.file.Path;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.assertj.core.api.Assertions.assertThat;

class Chapter2LivingDocsFitnessTest {
    @Test
    void checkoutControllerMustNotBypassServiceLayer() {
        var classes = new ClassFileImporter().importPackages("com.labflow.checkout");
        noClasses().that().resideInAPackage("..checkout.web..")
            .should().dependOnClassesThat().resideInAPackage("..checkout.persistence..")
            .check(classes);
    }

    @Test
    void livingDocumentationBundleAndModulithDiagramsStayInSync() throws Exception {
        var report = JavaChapter2DocsGate.auditWorkspace(Path.of("."), "labflow-repo");
        assertThat(report.violations()).isEmpty();

        var modules = ApplicationModules.of(com.labflow.LabFlowApplication.class);
        modules.verify();
        new Documenter(modules).writeModulesAsPlantUml();
    }
}</code></pre>

<h3>6. 🛠 Mốc dự án 2: Đóng gói Bộ tài liệu Kiến trúc sống Chương 2 cho đề tài xuyên suốt của bạn</h3>
<p>Bây giờ hãy áp toàn bộ kiến thức Chương 2 vào <strong>đề tài dự án xuyên suốt bạn đã đăng ký</strong> (chọn ở Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a> và chốt Hồ sơ Kiến trúc ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Mốc dự án 1</a>). Mốc dự án 2 nâng cấp kho Git của bạn từ bản Hồ sơ Chương 1 thành một <strong>Bộ tài liệu Kiến trúc sống</strong> có CI tự kiểm, dùng thẳng cho Report 4 SDS, buổi bảo vệ hội đồng SEP490 và vòng phỏng vấn portfolio.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. C4 &amp; Khoá Mức 3</span><span class="lz-v"><code>c4/architecture-model.json</code> (Mức 1–3 + triển khai Production vs. LocalSandbox) kèm bài kiểm import Mức 3 tự động cho một module cốt lõi.</span></div>
  <div class="lz-layer"><span class="lz-k">2. DSL một mô hình</span><span class="lz-v"><code>diagrams/workspace.dsl</code> biên dịch nhất quán ra PlantUML/Mermaid + cổng kiểm độ tươi SHA-256 trong <code>manifest.json</code> (0 bí mật/IP riêng).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Sổ cái MADR</span><span class="lz-v"><code>docs/adr/</code> gồm ít nhất 1 cặp tiến hoá thật <code>superseded</code> &harr; <code>supersedes</code>, &ge; 2 phương án trung thực mỗi ADR và <code>docs/adr/README.md</code> sinh tự động.</span></div>
  <div class="lz-layer"><span class="lz-k">4. arc42 Vừa Đủ</span><span class="lz-v"><code>docs/arc42/</code> (các mục cốt lõi <code>01, 02, 03, 05, 06, 07, 09, 11</code>) khớp đúng ID container của <code>workspace.dsl</code> + <code>stakeholder-matrix.json</code> ISO 42010 (có Security Reviewer).</span></div>
  <div class="lz-layer"><span class="lz-k">5. RFC + ADR-0018</span><span class="lz-v">1 bản RFC bất đồng bộ-trước (<code>TL;DR &le; 90</code> từ, <code>Non-Goals</code>, <code>Failure Modes &amp; Rollback</code>, log review đã đóng) nối mạch sang ADR quyết định + ADR Quản trị Tài liệu Chương 2.</span></div>
</div>

<p><strong>Mốc dự án 2 nghĩa là gì với từng đề tài xuyên suốt gợi ý:</strong></p>

<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Luồng động cốt lõi trong <code>workspace.dsl</code></th><th>Cặp MADR thay thế &amp; chủ đề RFC trọng tâm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Mặc định)</strong></td><td><code>CheckoutOverdueFlow</code>: quét QR trả trễ hạn &rarr; API cập nhật phiếu + outbox &rarr; worker quét DB, gửi email &amp; phạt ERP</td><td><code>RFC-0008</code> &rarr; thay webhook ERP đồng bộ bằng PostgreSQL Outbox Worker + <code>ADR-0018</code> cổng tài liệu sống.</td></tr>
    <tr><td><strong>2. CT-Ticket (Bán vé sự kiện)</strong></td><td><code>SeatHoldPaymentFlow</code>: chọn ghế &rarr; giữ ghế nguyên tử &rarr; webhook thanh toán &rarr; xuất vé PDF</td><td>Thay khoá DB lạc quan bằng Redis TTL giữ ghế + ràng buộc chốt PostgreSQL; RFC về chống trùng webhook &amp; hoàn ghế hết hạn.</td></tr>
    <tr><td><strong>3. MediQueue (Đặt lịch khám)</strong></td><td><code>SlotBookingReminderFlow</code>: đặt khung giờ bác sĩ &rarr; ràng buộc chống trùng &rarr; worker nhắc SMS/email</td><td>Thay gọi SMS đồng bộ trong API đặt lịch bằng hàng đợi outbox nhắc lịch; RFC về che giấu PII (Personally Identifiable Information — thông tin định danh cá nhân) bệnh nhân trong log/sơ đồ.</td></tr>
    <tr><td><strong>4. FreshRoute (Giao hàng chuỗi lạnh)</strong></td><td><code>TempAlertEscalationFlow</code>: lô cảm biến xe tải &rarr; API thu nhận &rarr; cảnh báo vượt ngưỡng &rarr; bảng điều phối</td><td>Thay bảng telemetry chưa đánh chỉ mục bằng bảng phân vùng + bộ đệm ngoại tuyến biên; RFC về lỗi đứt mạng và dồn gói cảm biến.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (Gia sư 1-kèm-1)</strong></td><td><code>EscrowSettlementFlow</code>: đặt buổi học &rarr; tạm giữ ký quỹ &rarr; xác nhận hoàn thành &rarr; sổ cái chi trả</td><td>Thay cột số dư sửa trực tiếp bằng sổ cái ghi kép chỉ-thêm; RFC về quy trình hoàn tiền khi gia sư vắng mặt.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Mô hình hoá 1 luồng nghiệp vụ nhiều bước qua &ge; 4 Container C4 thật (0 thư viện)</td><td>Viết 1 bản RFC cho ranh giới Cửa một chiều khó nhất của đề tài, nối sang một MADR thay thế quyết định nguyên mẫu cũ, và thêm góc nhìn Security Reviewer.</td></tr>
  </tbody>
</table>

<p><strong>Mẫu <code>ADR-0018</code> hoàn chỉnh chép dùng được (đủ Ưu/Nhược trung thực, Ngưỡng xem xét lại và Khi nào KHÔNG dùng):</strong></p>

<pre><code class="language-text">---
id: 20261206-chapter2-documentation-governance
status: accepted
date: 2026-12-06
topic: docs-governance
rfc: RFC-0008
---

# ADR-0018: Chapter 2 Living Architecture Documentation and CI Governance for LabFlow AI

## Context and Problem Statement
Across Sprint 1 and Sprint 2, hand-drawn diagrams, unlinked RFCs, stale ADR indexes, and
copy-pasted SQL snippets inside arc42 drifted away from production code and leaked private host
addresses. LabFlow AI needs one automated documentation governance pipeline covering C4,
Diagrams as Code, MADR, Just-Enough arc42, and Async-First RFC reviews.

## Decision Drivers
* Keep architecture diagrams, ADRs, and arc42 sections synchronized with Git commits and real imports.
* Prevent private IP addresses, database credentials, and production bucket/SMTP keys from leaking.
* Keep documentation overhead light enough for a 4-student FPTU capstone team and small OJT squads.

## Considered Options
* Option A: Manual Draw.io diagrams and Google Docs wiki updated before defense
* Option B: Git-native living docs (Structurizr DSL + MADR + Just-Enough arc42 + Async-First RFC) guarded by a &lt; 200 ms CI gate
* Option C: Full 12-section enterprise arc42 + mandatory architecture review board meetings for every PR

## Decision Outcome
Chosen option: "Option B: Git-native living docs guarded by a &lt; 200 ms CI gate", because it
eliminates diagram rot and secret leaks automatically without slowing down weekly sprints.

### Consequences
* Good, because one workspace.dsl compiles to deterministic PlantUML/Mermaid views, MADR links remain append-only and auditable, and CI blocks secret leaks or Level 3 drift before merge.
* Bad, because teammates must learn basic Structurizr DSL syntax and run the doc-sync script whenever container boundaries or ADRs change.

### Confirmation
Enforced automatically by chay/swarch-2-6-lab/01-audit-docs-gate.ts, 02-lab2-verify.test.ts, and
03-JavaChapter2DocsGate.java on every pull request touching c4/, diagrams/, docs/, or src/.

## Pros and Cons of the Options

### Option A: Manual Draw.io diagrams and Google Docs wiki
* Good, because any teammate can drag boxes quickly with zero tooling setup.
* Bad, because diagrams cannot be diffed in PRs, silently drift from code, and require frantic rewrites before defense.

### Option B: Git-native living docs guarded by a &lt; 200 ms CI gate
* Good, because one workspace.dsl generates deterministic PlantUML/Mermaid views, MADR links stay append-only, and CI catches drift or secret leaks before merge.
* Bad, because teammates must learn basic Structurizr DSL syntax and run the doc-sync script whenever container boundaries change.

### Option C: Full 12-section enterprise arc42 + review board for every PR
* Good, because formal compliance artifacts are always exhaustively populated.
* Bad, because heavy bureaucracy triggers ADR fatigue and causes developers to bypass documentation on tight deadlines.

## More Information

### Revisit Trigger
Revisit adding a dedicated static documentation portal (Log4brains or self-hosted Structurizr Lite
behind campus VPN) once the repository exceeds 25 ADRs or more than 2 squads consume the docs daily.

### When NOT to use
Do not require full Structurizr DSL, arc42 sections, and formal RFC reviews for 24-hour throwaway
hackathon prototypes or one-off data cleanup scripts deleted after execution.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi "Report 4 SDS" là cuộc chạy marathon gõ 200 trang Word trước đêm bảo vệ.</strong> Rất nhiều nhóm đồ án bỏ trống tài liệu trong Git suốt mười tuần, rồi cuống cuồng dán ảnh chụp cũ mốc, đoạn SQL <code>CREATE TABLE</code> chép tay và hàng loạt mục <code>TBD</code> vào tệp Word sát giờ nộp. Hãy giữ <code>workspace.dsl</code>, MADR và <code>arc42</code> vừa đủ sống ngay trong Git qua từng sprint; khi trường yêu cầu nộp báo cáo Word/PDF, bạn chỉ việc xuất từ đúng nguồn sự thật đã được máy kiểm trong Git để mọi sơ đồ, quyết định và mã nguồn khớp nhau 100%.</p></div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 2 — Đạt khi &amp; Danh sách nộp bài:</strong></p>
  <ul>
    <li>Kho Git dự án xuyên suốt của bạn có một commit hoặc tag <code>milestone-2</code> sạch sẽ bổ sung đủ <code>c4/architecture-model.json</code>, <code>diagrams/workspace.dsl</code> + các tệp <code>.puml</code>/<code>.mmd</code> sinh tự động + <code>manifest.json</code>, <code>docs/adr/</code> (có cặp <code>superseded</code> &harr; <code>supersedes</code> hợp lệ + <code>README.md</code> khớp SHA-256 + ADR Quản trị Tài liệu Chương 2), <code>docs/arc42/</code> (khớp ID container với DSL + <code>stakeholder-matrix.json</code> có Security Reviewer) và 1 bản RFC đã qua review nối tới ADR quyết định.</li>
    <li>Bộ kiểm toán tài liệu áp cho đề tài của bạn in <code>Summary: 6/6 gates passed</code> (với đề tài ngoài LabFlow, chép đủ <code>01-audit-docs-gate.ts</code>, <code>04-generate-and-sync-docs.ts</code> VÀ <code>lib/dsl-and-docs-core.ts</code> vào kho của bạn — <code>dsl-and-docs-core.ts</code> tự suy ra <code>softwareSystem</code> nội bộ chứa các khối <code>container</code>, còn Cổng 1 đọc đường dẫn module Mức 3 động từ <code>c4/architecture-model.json</code> nên không cần sửa mã Cổng 1; bạn chỉ đổi tên tệp sơ đồ sinh ra ở Cổng 2 &amp; <code>04-generate-and-sync-docs.ts</code>, tên tệp RFC/review ở Cổng 5, và tên tệp ADR Quản trị cùng ID container đích ở Cổng 6) và bộ <code>node --test</code> chạy xanh 0 lỗi.</li>
    <li><strong>Nộp bài:</strong> đường dẫn kho Git + commit/tag <code>milestone-2</code> + ảnh chụp terminal hiện <code>6/6 gates passed</code>, bảng Ngân sách đọc Stakeholder và lượt chạy <code>node:test</code> xanh.</li>
  </ul>
</div>

<h3>7. 🚀 Thử thách thêm (dành cho người làm xong sớm)</h3>
<ul>
  <li><strong>Thử thách A — Khoá bất biến mọi thân bài ADR đã chốt bằng <code>.adr-lock.json</code>:</strong> Mở rộng <code>04-generate-and-sync-docs.ts</code> để ghi tệp <code>docs/adr/.adr-lock.json</code> lưu <code>adrId -&gt; sha256(body)</code> cho mọi ADR ở trạng thái <code>accepted</code>, <code>rejected</code>, <code>superseded</code>, và đánh ĐỎ Cổng 3 mỗi khi mã băm thân bài của một ADR đã khoá bị đổi (chỉ cho phép cập nhật trạng thái trong frontmatter).</li>
  <li><strong>Thử thách B — Gắn Cổng Tài liệu sống Chương 2 vào GitHub Actions (không để bot tự commit):</strong> Tham khảo <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>, viết tệp <code>.github/workflows/chapter2-docs-gate.yml</code> kích hoạt trên mọi PR chạm vào <code>c4/**</code>, <code>diagrams/**</code>, <code>docs/**</code> hoặc <code>src/**</code> chạy <code>01-audit-docs-gate.ts</code> và <code>02-lab2-verify.test.ts</code> ở chế độ chỉ đọc — đánh ĐỎ PR nếu sơ đồ sinh ra hay <code>docs/adr/README.md</code> cũ mốc thay vì để bot tự <code>git push</code> ngược về <code>main</code>.</li>
  <li><strong>Thử thách C — Xuất thêm Góc nhìn Triển khai (Deployment View) từ <code>workspace.dsl</code>:</strong> Bổ sung hai khối <code>deploymentEnvironment "Production"</code> và <code>deploymentEnvironment "LocalSandbox"</code> vào <code>workspace.dsl</code>, mở rộng <code>04-generate-and-sync-docs.ts</code> để sinh <code>checkout-deployment.puml</code> và tự động khẳng định không thực thể container nào ở <code>LocalSandbox</code> dùng chung tên miền hay tên bucket với <code>Production</code>.</li>
</ul>

<h3>8. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty (Định nghĩa Hoàn thành PR, gia công phần mềm tại FPT Software và onboarding 15 phút):</strong> Các đội sản phẩm mạnh không coi năm công cụ Chương 2 là năm thủ tục giấy tờ rời rạc mà gộp thành một nhịp làm việc nhẹ: thay đổi lớn mở đầu bằng bản <strong>RFC</strong> 1–2 trang trên Pull Request (review bất đồng bộ bằng nhãn <code>[BLOCKER]</code>/<code>[QUESTION]</code>/<code>[NIT]</code>), chốt xong thì kết tinh thành <strong>MADR</strong> chỉ-thêm, cập nhật đúng một tệp <strong>Structurizr DSL</strong> (CI kiểm độ tươi bản xuất và ranh giới import Mức 3 trong dưới 200 ms), và nối vào bộ <strong>arc42 Vừa Đủ</strong> giúp lập trình viên mới chỉ cần đọc đúng tuyến điểm nhìn của vai mình (bỏ qua hơn nửa tập tài liệu). Ở các dự án outsourcing tại FPT Software khi khách Nhật hoặc doanh nghiệp lớn yêu cầu nộp bảng Excel Basic Design / Detailed Design (BD/DD), Tech Lead giỏi vẫn duy trì bộ arc42 6 mục + C4 DSL + MADR gọn trong Git làm nguồn sự thật nội bộ để đội làm việc nhanh, chính xác rồi xuất sang Excel cho khách mà không lệch dữ liệu.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 cấp độ kinh nghiệm):</strong></p>
<ol>
  <li><strong>Cấp Intern / OJT:</strong> <em>"Vì sao cổng CI của nhóm bạn báo ĐỎ khi một bạn vẽ Prisma ORM thành một hộp trên sơ đồ C4 Mức 2 Container và sửa tay tệp <code>.puml</code>?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Vì hai lý do tách biệt. Thứ nhất, ở C4 Mức 2, một Container phải là tiến trình chạy riêng hoặc kho dữ liệu triển khai độc lập (như Express API hay PostgreSQL); Prisma ORM chỉ là thư viện đóng gói bên trong tiến trình API, vẽ nó thành Container sẽ làm đội vận hành và dev hiểu sai về bước nhảy mạng và ranh giới triển khai. Thứ hai, sửa tay tệp <code>.puml</code> sinh tự động phá vỡ nguồn sự thật duy nhất — lần biên dịch tiếp theo từ <code>workspace.dsl</code> sẽ ghi đè hoặc khiến PlantUML lệch với Mermaid và sơ đồ động."
    <br><strong>Câu đào sâu "vì sao":</strong> "Nếu lập trình viên mới thật sự cần biết dự án dùng ORM nào thì ghi ở đâu?" — Ghi vào nhãn công nghệ hoặc dòng mô tả của Container <code>LabFlow API</code> (hoặc trong mô tả Component/Repository ở Mức 3), không bao giờ tách thành Container Mức 2 riêng.
    <br><strong>Lỗi hay gặp:</strong> Nhầm "C4 Container" với "Docker container" hoặc nghĩ "vẽ càng nhiều hộp thì sơ đồ càng chi tiết".</li>
  <li><strong>Cấp Fresher / 1–2 năm:</strong> <em>"Sáu tháng trước nhóm đã chấp nhận một ADR gọi Campus Finance ERP đồng bộ. Nay nhóm chuyển sang PostgreSQL Outbox Worker. Sao không sửa thẳng tệp ADR cũ cho người mới đỡ rối?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Vì ADR là sổ cái lịch sử chỉ-ghi-thêm, giống sổ kế toán. Nếu sửa đè tệp cũ, kỹ sư sau này sẽ mất hoàn toàn bối cảnh <em>vì sao</em> Sprint 0 chọn gọi đồng bộ (nhanh, chưa cần worker) và <em>điều gì đã thay đổi</em> buộc phải chuyển sang outbox (ERP bảo trì đêm và lỗi Cloudflare 524). Cách đúng là giữ nguyên vẹn thân bài cũ, chỉ đổi frontmatter sang <code>status: superseded</code> kèm <code>superseded-by</code>, rồi thêm ADR mới gắn <code>supersedes</code> cùng ưu/nhược trung thực cho ít nhất hai phương án."
    <br><strong>Câu đào sâu "vì sao":</strong> "Làm sao tránh người mới lỡ đọc và làm theo bản ADR đã bị thay thế?" — Sinh tự động bảng mục lục <code>docs/adr/README.md</code> từ frontmatter trong CI để cột trạng thái và đường dẫn tới bản thay thế hiện ngay đầu thư mục.
    <br><strong>Lỗi hay gặp:</strong> Xoá luôn tệp ADR cũ để "thư mục nhìn cho gọn" — khiến một năm sau cả đội cãi lại đúng cuộc tranh luận đã giải quyết (hiệu ứng Groundhog Day).</li>
  <li><strong>Cấp Mid / Senior (3+ năm):</strong> <em>"Trong buổi review RFC bất đồng bộ, một anh senior để lại bình luận 'Kiến trúc sai rành rành, sao không dùng Kafka luôn đi?' trong khi QA đánh dấu một lỗi tranh chấp <code>[BLOCKER]</code> chưa xử lý. Bạn xử lý cả hai việc thế nào?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Trước hết, tôi coi <code>[BLOCKER]</code> của QA là chốt dừng cứng — tuyệt đối không chốt duyệt hay bỏ qua họp cho tới khi lỗi tranh chấp quét trùng QR được bịt kín ở cả mục Failure Modes của RFC lẫn code và ràng buộc DB. Thứ hai, tôi hạ nhiệt bình luận Kafka bằng cách chuyển nó thành câu hỏi đánh đổi định lượng: ghi nhận thế mạnh streaming của Kafka, trình bày khách quan giới hạn VPS 6 GB RAM hiện tại, và đưa Kafka vào mục phương án đã cân nhắc kèm một <code>Revisit Trigger</code> đo được (ví dụ vượt 500 sự kiện/phút ổn định hoặc có trên 3 dịch vụ tiêu thụ độc lập) trong bản MADR chốt quyết định."
    <br><strong>Câu đào sâu "vì sao":</strong> "Nếu anh senior vẫn khăng khăng đòi Kafka mà không có số đo?" — Đề xuất một spike (thử nghiệm kỹ thuật ngắn giới hạn thời gian) để đo RAM thực tế của JVM trên máy 6 GB, hoặc áp dụng cơ chế Disagree-and-Commit (không đồng thuận nhưng cam kết thực thi chung sau khi đã chốt) ghi rõ trong ADR để sprint không bị sa lầy vào tranh cãi vô tận.
    <br><strong>Lỗi hay gặp:</strong> Đáp trả công kích cá nhân lại, hoặc im lặng nhượng bộ theo ý người lương cao nhất (HiPPO) rồi cài Kafka lên VPS 6 GB cho tới khi PostgreSQL chết OOM.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu phần tự làm trong <code>my-fix/</code> với lời giải chuẩn tại <code>chay/swarch-2-6-lab/solution/</code>. Dưới đây là năm đoạn sửa tiêu biểu trải từ Cổng 1 tới Cổng 5 — trước hết là <code>CheckoutController</code> đã sửa (<code>solution/src/checkout/checkout-controller.ts</code>) tuân thủ đúng ranh giới C4 Mức 3 để mọi lượt quét QR đều đi qua chốt chặn trùng của <code>CheckoutService</code>:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-2-6-lab/solution/src/checkout/checkout-controller.ts
// ĐÃ SỬA (Cổng 1 - Ranh giới Component Mức 3):
// CheckoutController CHỈ phụ thuộc vào CheckoutService, khớp đúng sơ đồ C4 Mức 3
// và bảo đảm chốt chống quét trùng mã QR không bao giờ bị đi tắt.
import { CheckoutService } from './checkout-service.ts';

export class CheckoutController {
  private readonly service: CheckoutService;

  constructor(service: CheckoutService) {
    this.service = service;
  }

  handleQrCheckout(equipmentQr: string, studentId: string, dueAtIso: string) {
    return this.service.checkoutEquipment(equipmentQr, studentId, dueAtIso);
  }
}</code></pre>

<p>Thứ hai, các dòng đã dọn sạch bí mật và khôi phục tính nhất quán một mô hình trong <code>solution/diagrams/workspace.dsl</code> (xoá mật khẩu/IP riêng, luồng động trả thiết bị trễ hạn 6 bước <code>CheckoutOverdueFlow</code> khớp 1-1 với <code>docs/arc42/06-runtime.md</code> và các cạnh tĩnh trong <code>model</code>, không đánh số thứ tự tay):</p>

<pre><code class="language-text">// Tệp: chay/swarch-2-6-lab/solution/diagrams/workspace.dsl (các dòng đã sửa)
postgres_db = container "LabFlow Database" "Stores equipment catalog, active loans, and outbox events" "PostgreSQL 17"
...
dynamic labflow "CheckoutOverdueFlow" {
    student -&gt; web_app "Scans oscilloscope QR code at desk for late return"
    web_app -&gt; checkout_api "POST /api/v1/loans/return"
    checkout_api -&gt; postgres_db "Updates returned loan and inserts overdue_outbox row in one transaction"
    notice_worker -&gt; postgres_db "Polls pending overdue_outbox rows (FOR UPDATE SKIP LOCKED)"
    notice_worker -&gt; emailRelay "Sends overdue notice email"
    notice_worker -&gt; campusErp "Posts idempotent overdue fine notice"
}</code></pre>

<p>Thứ ba, cách cập nhật chỉ-thêm trên frontmatter của <code>solution/docs/adr/20260715-sync-erp-fine-webhook.md</code> (giữ nguyên từng byte thân bài; nối hai chiều với <code>20261120-outbox-overdue-notice-dispatch.md</code>):</p>

<pre><code class="language-text">---
id: 20260715-sync-erp-fine-webhook
status: superseded
superseded-by: 20261120-outbox-overdue-notice-dispatch
date: 2026-07-15
topic: overdue-fine-sync
rfc: RFC-0004
---
# (Phần thân bài bên dưới giữ nguyên vẹn từng byte như starter/docs/adr/20260715-sync-erp-fine-webhook.md)</code></pre>

<p>Thứ tư (Cổng 4), mục <code>Security Reviewer</code> bổ sung vào <code>solution/docs/arc42/stakeholder-matrix.json</code> dùng đúng trường <code>recommendedSections</code> mà <code>04-generate-and-sync-docs.ts</code> đọc:</p>

<pre><code class="language-json">{
  "role": "Security Reviewer",
  "concerns": ["Trust boundaries", "Sandbox isolation for R2/SMTP", "Zero leaked secrets in docs"],
  "recommendedSections": ["02", "03", "07", "11"]
}</code></pre>

<p>Thứ năm (Cổng 5), phần frontmatter + <code>TL;DR</code> đã gọt gọn trong <code>solution/docs/rfc/RFC-0008-equipment-checkout-overdue-workflow.md</code> cùng hai mục <code>C-02 [BLOCKER]</code> đã đóng và <code>C-03 [SUGGESTION]</code> viết lại theo hướng xây dựng trong <code>RFC-0008-review-comments.json</code>:</p>

<pre><code class="language-text">---
id: RFC-0008
status: approved
reviewOutcome: SKIP_MEETING_READY_FOR_DECISION
decisionAdr: 20261120-outbox-overdue-notice-dispatch
---
## TL;DR
Route every QR equipment checkout through CheckoutService with a partial unique active-loan guard
so two students cannot claim the same hardware simultaneously, and move overdue emails and Campus
Finance ERP fine posts out of the synchronous HTTP request into a PostgreSQL transactional outbox
processed by notice_worker on our 6 GB RAM VPS.</code></pre>

<pre><code class="language-json">[
  {
    "id": "C-02",
    "reviewer": "Lan (QA)",
    "label": "[BLOCKER]",
    "resolved": true,
    "body": "In [Q1], if two students scan the same oscilloscope QR code simultaneously, CheckoutController must go through CheckoutService and PostgreSQL must enforce a partial UNIQUE index on active loans. Verified fixed in CheckoutController and Failure Modes."
  },
  {
    "id": "C-03",
    "reviewer": "Nam (Senior Dev)",
    "label": "[SUGGESTION]",
    "resolved": true,
    "body": "Under peak exam-week returns, at what event rate would PostgreSQL outbox polling outgrow our 6 GB VPS and justify revisiting Kafka? Reframed as Revisit Trigger (&gt; 500 events/min sustained) in ADR 20261120."
  }
]</code></pre>

<p>Bây giờ chạy trọn bộ ba lệnh kiểm chứng — trình biên dịch một mô hình DSL + tính Ngân sách đọc Stakeholder, trình kiểm toán 6 cổng trên <code>solution</code>, và bộ 5 test tự động <code>node:test</code> (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy; thời gian trên máy bạn sẽ khác):</p>

<pre><code class="language-bash"># 1. Biên dịch workspace.dsl -&gt; PlantUML/Mermaid/manifest, đồng bộ ADR README và tính ngân sách đọc ISO 42010
node chay/swarch-2-6-lab/04-generate-and-sync-docs.ts solution

# 2. Kiểm toán bộ tài liệu kiến trúc sống Chương 2 đã chữa lỗi
node chay/swarch-2-6-lab/01-audit-docs-gate.ts solution

# 3. Chạy bộ 5 kiểm thử tự động (truyền LAB_TARGET=my-fix cho thư mục của bạn)
node --no-warnings --test chay/swarch-2-6-lab/02-lab2-verify.test.ts</code></pre>

<div class="out">=== LabFlow Chapter 2 Doc Compiler &amp; Sync [solution] ===
DSL model: 10 elements (5 containers), 8 static rels, 6 dynamic steps
Generated: diagrams/generated/checkout-containers.puml (sha256=2468e8e1f644, 25 lines)
Generated: diagrams/generated/checkout-containers.mmd  (sha256=278f6ed743e7, 21 lines)
Generated: docs/adr/README.md (3 ADRs, sha256=aafd910ee820)
=== ISO/IEC/IEEE 42010 Stakeholder Reading Budget (8 active arc42 sections, 550 total words) ===
- Thesis Committee / Product Owner: sections [01, 03, 09] -&gt; 145 words (skips 74% of irrelevant text)
- Backend &amp; Frontend Developers: sections [03, 05, 06, 09] -&gt; 246 words (skips 55% of irrelevant text)
- DevOps / VPS Operator: sections [02, 07, 11] -&gt; 225 words (skips 59% of irrelevant text)
- Security Reviewer: sections [02, 03, 07, 11] -&gt; 252 words (skips 54% of irrelevant text)</div>

<div class="out">=== LabFlow Chapter 2 Documentation Governance Audit [solution] ===
[PASS] G1_C4_MODEL_AND_LEVEL3_DRIFT
[PASS] G2_DIAGRAMS_AS_CODE_FRESHNESS
[PASS] G3_MADR_LIFECYCLE_AND_INDEX
[PASS] G4_ARC42_CORRESPONDENCE_AND_42010
[PASS] G5_RFC_READABILITY_AND_REVIEW
[PASS] G6_ADR0018_AND_TRACEABILITY
Summary: 6/6 gates passed</div>

<div class="out">✔ starter/ reproduces all 6 planted Chapter 2 documentation &amp; code-drift defects (6.804708ms)
✔ solution/ passes all 6 Chapter 2 Documentation Governance gates and ADR-0018 (1.8285ms)
✔ solution/ CheckoutController respects Level 3 C4 boundary and blocks duplicate QR checkouts (3.260042ms)
✔ solution/ enforces ADR append-only immutability on superseded baseline body (0.639375ms)
✔ solution/ verifies end-to-end RFC-0008 -&gt; ADR -&gt; arc42 -&gt; DSL traceability (0.508959ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 110.79375</div>

<p>Hãy nhìn điều các kết quả chạy thật cùng chứng minh: đúng một tệp <code>workspace.dsl</code> biên dịch nhất quán ra PlantUML (<code>sha256=2468e8e1f644</code>) và Mermaid (<code>sha256=278f6ed743e7</code>), mỗi nhóm bên liên quan chỉ cần đọc 145–252 từ (bỏ qua 54%–74% phần arc42 không liên quan) trong khi ranh giới tin cậy bảo mật có chủ rõ ràng, và cả 5 bài kiểm thử tự động kết thúc trong ~111 ms — vừa kiểm vệ sinh tài liệu, vừa chạy thật chặn mượn trùng QR, vừa khoá bất biến thân bài ADR và xác nhận trọn mạch truy vết <code>RFC-0008 &rarr; ADR &rarr; arc42 &rarr; DSL</code>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/swarch-2-6-lab/01-audit-docs-gate.ts starter</code> để quan sát trọn bộ sáu cổng ĐỎ phủ từ C4, Sơ đồ dạng code, MADR, arc42/ISO 42010, review RFC tới truy vết cuối-tới-cuối.</li>
    <li>Chép <code>chay/swarch-2-6-lab/starter/</code> sang <code>chay/swarch-2-6-lab/my-fix/</code> rồi tự chữa Cổng G1 tới G6 mà không nới lỏng <code>01-audit-docs-gate.ts</code>; chạy <code>node chay/swarch-2-6-lab/04-generate-and-sync-docs.ts my-fix</code> để tự sinh lại bản xuất PlantUML/Mermaid và <code>docs/adr/README.md</code>.</li>
    <li>Kiểm chứng bài làm và bản đối chiếu Java 21 bằng <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-2-6-lab/02-lab2-verify.test.ts</code> và <code>java chay/swarch-2-6-lab/03-JavaChapter2DocsGate.java my-fix</code>.</li>
    <li>Dựng Bộ tài liệu Kiến trúc sống Mốc dự án 2 (<code>c4/</code>, <code>diagrams/workspace.dsl</code> + bản xuất tự động, <code>docs/adr/</code> gồm cặp thay thế + ADR Quản trị, <code>docs/arc42/</code> + <code>stakeholder-matrix.json</code> và 1 bản RFC đã review) ngay trong kho Git dự án xuyên suốt từ Mốc 1, rồi gắn tag <code>milestone-2</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-audit-docs-gate.ts my-fix</code> in <code>Summary: 6/6 gates passed</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-2-6-lab/02-lab2-verify.test.ts</code> in <code>pass 5 / fail 0</code>, và kho dự án xuyên suốt của bạn có tag <code>milestone-2</code> kèm lượt chạy cổng kiểm tài liệu xanh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Living Documentation Bundle (Bộ tài liệu sống)</span><span class="v">Bộ C4, ADR, arc42 vừa đủ và RFC lưu ngay trong Git và được cổng CI khoá chặt với mã nguồn thật.</span></div>
  <div class="kv"><span class="k">Level 3 Component Drift (Lệch ranh giới Mức 3)</span><span class="v">Tình trạng lệnh import thật trong mã nguồn đi tắt phá vỡ ranh giới đã vẽ trên sơ đồ C4 Component (ví dụ Controller gọi thẳng Repository).</span></div>
  <div class="kv"><span class="k">Single-Model Freshness Gate (Cổng kiểm độ tươi một mô hình)</span><span class="v">Cổng CI so mã băm SHA-256 biên dịch từ <code>workspace.dsl</code> với tệp PlantUML/Mermaid trên đĩa để chặn sửa tay làm cũ mốc sơ đồ.</span></div>
  <div class="kv"><span class="k">Append-Only ADR Immutability (Bất biến chỉ-thêm của ADR)</span><span class="v">Nguyên tắc không viết lại thân bài ADR đã chốt; mọi thay đổi đi qua ADR mới gắn liên kết hai chiều <code>supersedes</code> &harr; <code>superseded-by</code>.</span></div>
  <div class="kv"><span class="k">ISO 42010 Correspondence Rule (Quy tắc tương ứng ISO 42010)</span><span class="v">Luật nhất quán bảo đảm mọi container hay phần tử nhắc trong các mục arc42 đều khớp đúng với mô hình C4 nguồn.</span></div>
  <div class="kv"><span class="k">Copy-Paste Rot (Mục ruỗng do chép-dán)</span><span class="v">Chép nguyên văn tài nguyên hay đổi như SQL <code>CREATE TABLE</code> hay schema OpenAPI vào Markdown khiến tài liệu nhanh chóng lệch sự thật.</span></div>
  <div class="kv"><span class="k">End-to-End Decision Traceability (Truy vết quyết định thông chuỗi)</span><span class="v">Mạch kiểm toán liền lạc từ đề xuất trước khi code (<code>RFC</code>) &rarr; quyết định đã chốt (<code>MADR</code>) &rarr; sổ tham chiếu sống (<code>arc42/09</code>) &rarr; mô hình cấu trúc (<code>workspace.dsl</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Năm công cụ Chương 2 nối thành một đường ống duy nhất: <strong>RFC</strong> (2.5) thảo luận và phản biện trước khi code &rarr; <strong>MADR</strong> (2.3) đóng băng quyết định cùng phương án bị loại &rarr; <strong>C4 + Structurizr DSL</strong> (2.1, 2.2) xuất bản đồ đồng bộ &rarr; <strong>arc42 Vừa Đủ + ISO 42010</strong> (2.4) dẫn từng bên liên quan thẳng tới đúng mục họ cần.</li>
  <li>Cổng kiểm CI chạy ~111 ms chặn đứng ba tai nạn tài liệu đắt giá nhất: lộ mật khẩu/IP nội bộ, sơ đồ sửa tay cũ mốc và lệch import Mức 3 làm lọt bất biến nghiệp vụ.</li>
  <li>Bất biến chỉ-thêm của ADR giữ nguyên ký ức tổ chức — chỉ đổi frontmatter sang <code>superseded</code> kèm liên kết hai chiều giúp cả đội không cãi lại chuyện cũ.</li>
  <li>Khai báo tường minh <code>Security Reviewer</code> và cô lập lưu trữ/SMTP cho <code>LocalSandbox</code> ngăn sự cố thật kiểu làm bẩn bucket R2 production hay gửi email thật tới địa chỉ giả.</li>
  <li>Mốc dự án 2 khoá chặt Bộ tài liệu Kiến trúc sống của đề tài xuyên suốt vào Git nối tiếp Mốc 1, sẵn sàng cho Report 4 SDS, bảo vệ SEP490 và phỏng vấn.</li>
  <li>Bước tiếp theo: tự kiểm toàn Chương 2 ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-7-quiz">2.7 — Kiểm tra Chương 2 (8 câu)</a>, sau đó bước sang Chương 3 về các phong cách nguyên khối với <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">3.1 — Nhìn lại kiến trúc phân tầng</a> (và theo dõi tổng lộ trình tại <a href="/roadmap/software-architect">/roadmap/software-architect</a> và <a href="/roadmap/backend">/roadmap/backend</a>).</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 — Simon Brown (c4model.com)</span><span class="lc-sub">Tài liệu gốc về bốn mức phóng to Context, Container, Component, Code, luật dán nhãn và lý do thư viện không phải Container.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Structurizr DSL (docs.structurizr.com)</span><span class="lc-sub">Hướng dẫn chính thức viết một mô hình kiến trúc trong Git và tự xuất nhiều góc nhìn C4 đồng bộ (PlantUML, Mermaid, Dynamic, Deployment).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records &amp; MADR (adr.github.io)</span><span class="lc-sub">Trang cộng đồng chính thức của mẫu MADR, vòng đời trạng thái chỉ-thêm và quy ước công cụ cho Cổng 3 và ADR-0018.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">Bài viết gốc trên blog Cognitect khai sinh khái niệm ADR gọn nhẹ, lưu trong Git và bất biến.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 — Mẫu tài liệu kiến trúc thực dụng (arc42.org)</span><span class="lc-sub">Mẫu 12 mục chính thức minh hoạ cách Mục 05 (Building Block), 06 (Runtime), 07 (Deployment), 09 (Decisions) và 11 (Risks) lắp khớp nhau.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Chương trình iSAQB CPSA-F (isaqb.org)</span><span class="lc-sub">Chuẩn chứng chỉ nền tảng kiến trúc phần mềm gắn liền với điểm nhìn ISO/IEC/IEEE 42010, tài liệu vừa đủ và giao tiếp thiết kế.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:test &amp; node:crypto)</span><span class="lc-sub">Tài liệu bộ chạy kiểm thử tích hợp và hàm băm SHA-256 chạy toàn bộ cổng kiểm CI Chương 2 không cần gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz|||2.7 — Kiểm tra Chương 2",
      slug: "swarch-2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 2: mô hình C4 và sơ đồ triển khai, Structurizr DSL và cổng CI chỉ-đọc, MADR và vòng đời bất biến, điểm nhìn ISO 42010 và arc42 vừa đủ, RFC bất đồng bộ và văn hoá hỏi để thiết kế tốt lên, cùng kiểm toán sáu cổng tài liệu sống Lab 2.6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>Verify your Chapter 2 documentation &amp; communication habits under real audits</h2>
<p class="lead">Eight scenario-based questions covering every lesson of Chapter 2 in order: C4 four-level zoom, notation discipline, and C4 vs. UML (2.1), C4 Deployment views grounded in production incidents (2.1), Diagrams as Code with Structurizr DSL and read-only CI freshness gates (2.2), MADR, rejected alternatives, and append-only ADR lifecycles (2.3), ISO/IEC/IEEE 42010 viewpoints, Just-Enough arc42, and correspondence rules (2.4), inverted-pyramid RFCs and traceability (2.5), async-first design reviews and "ask to improve, not to win" (2.5), and the six-gate Living Documentation audit (2.6).</p>

<div class="callout ok"><p><strong>Target score: 7/8 or higher.</strong> Every scenario is built from real Chapter 2 audit logs, LabFlow AI repositories, and production lessons from <code>cuongthai.com</code>. If you miss two questions in the same topic, review the linked lesson below before advancing to Chapter 3 (Monolithic architecture styles).</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can separate C4 Context, Container, Component, and Code zoom levels, keep libraries like Prisma ORM out of Level 2 Containers, enforce unidirectional labeled arrows with trust boundaries, and pair C4 with UML Sequence/Statechart instead of hand-drawing Level 4 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a>).</li>
  <li>I can keep a single Structurizr DSL model as the source of truth, auto-export C4-PlantUML/Mermaid without manual copy-paste drift, render locally instead of leaking internal diagrams to public servers, and gate SHA-256 freshness in CI without bot auto-commits to <code>main</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>).</li>
  <li>I can write an honest MADR with at least two considered options, balanced <code>Good, because</code> and <code>Bad, because</code> trade-offs, a verifiable <code>Confirmation</code> check, date-prefixed filenames, and an append-only lifecycle setting <code>status: superseded</code> with bidirectional <code>superseded-by</code> ↔ <code>supersedes</code> links without rewriting accepted history (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>).</li>
  <li>I can distinguish ISO/IEC/IEEE 42010 <em>Viewpoints</em> from concrete <em>Views</em>, keep a Just-Enough arc42 skeleton in Git using explicit <code>status: omitted</code> instead of <code>TBD</code>, link to live code instead of copy-pasting DDL, and catch ghost containers breaking Correspondence rules (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Lesson 2.4</a>).</li>
  <li>I can structure an Engineering RFC for One-Way Door changes (<code>TL;DR &lt;= 90</code> words, <code>Non-Goals</code>, <code>Failure Modes &amp; Rollback</code>, numbered <code>Open Questions</code>), distill approved RFCs into ADRs and arc42, run async-first triage that parks <code>[NIT]</code> bikeshedding, and reframe combative comments into constructive scenario questions (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Lesson 2.5</a>).</li>
  <li>I can fix all six Living Documentation gates at the true source — repairing real Level 3 code drift in <code>CheckoutController</code> and re-running the generator rather than hand-editing generated <code>.puml</code>/<code>README.md</code> files or weakening the model (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Lab 2.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Picking shortcuts that look "thorough" or "convenient" but rot your single source of truth.</strong> The most common Chapter 2 mistakes sound practical at first glance: drawing <code>Prisma ORM</code> as its own C4 Container box, rewriting an accepted ADR in place "because Git keeps the old diff," pasting raw SQL <code>CREATE TABLE</code> into arc42 Section 5 "so nobody has to open the repo," hand-editing generated <code>.puml</code> or <code>docs/adr/README.md</code> files to silence a CI check, or holding a 60-minute sync meeting to argue over <code>[NIT]</code> style comments. Trace the true source of truth, security boundary, and traceability chain before answering.</p></div>

<h3>Chapter 2 recap map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">2.1 · C4</span><span class="lz-t">Zoom levels &amp; views</span><span class="lz-d">Context, Containers (not libraries), Components, Dynamic &amp; Deployment views, legends, trust boundaries, and C4 + UML pairing.</span></div>
  <div class="lz-step"><span class="lz-k">2.2 · DaC</span><span class="lz-t">Single model in Git</span><span class="lz-d">Structurizr DSL source of truth, auto-exported PlantUML/Mermaid, private local rendering, and read-only SHA-256 CI gates.</span></div>
  <div class="lz-step"><span class="lz-k">2.3 · ADR</span><span class="lz-t">MADR &amp; lifecycle</span><span class="lz-d">Date-prefixed filenames, rejected alternatives, honest Pros/Cons, Confirmation, append-only <code>status: superseded</code> with <code>superseded-by</code> ↔ <code>supersedes</code> links, and Log4brains.</span></div>
  <div class="lz-step"><span class="lz-k">2.4 · arc42</span><span class="lz-t">42010 &amp; Just-Enough</span><span class="lz-d">Stakeholder -&gt; Concern -&gt; Viewpoint -&gt; View, 12-section skeleton with explicit <code>omitted</code>, Correspondence checks, and zero copy-paste rot.</span></div>
  <div class="lz-step"><span class="lz-k">2.5 · RFC</span><span class="lz-t">Async-first reviews</span><span class="lz-d">Inverted-pyramid RFCs for One-Way Doors, <code>RFC -&gt; ADR -&gt; arc42</code> chain, parking <code>[NIT]</code> bikeshedding, and asking to improve.</span></div>
  <div class="lz-step"><span class="lz-k">2.6 · Lab 2</span><span class="lz-t">Six gates &amp; Milestone 2</span><span class="lz-d">End-to-end Living Documentation bundle verified across code, DSL, ADRs, arc42, and RFC before starting <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Chapter 3</a>.</span></div>
</div>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (c4model.com)</span><span class="lc-sub">Simon Brown's official specification for Context, Container, Component, Code, Dynamic, and Deployment diagrams plus notation rules.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Structurizr DSL Documentation (docs.structurizr.com)</span><span class="lc-sub">Official reference for modeling once in workspace.dsl and generating multiple synchronized views and exports.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records &amp; MADR (adr.github.io)</span><span class="lc-sub">Standard templates, MADR conventions, and lifecycle guidance for append-only decision records in Git.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Template (arc42.org)</span><span class="lc-sub">The 12-section living architecture documentation template aligned with ISO/IEC/IEEE 42010 stakeholder viewpoints.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Kiểm tra kỷ luật ghi lại và truyền đạt kiến trúc của Chương 2</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn mọi bài học của Chương 2 theo đúng thứ tự: bốn mức phóng to C4, kỷ luật dán nhãn và C4 vs. UML (2.1), Sơ đồ triển khai C4 gắn sự cố thật (2.1), Sơ đồ dạng code với Structurizr DSL và cổng kiểm độ tươi CI chỉ-đọc (2.2), MADR, phương án bị loại và vòng đời ADR bất biến chỉ-thêm (2.3), điểm nhìn ISO/IEC/IEEE 42010, arc42 đủ dùng và quy tắc tương ứng (2.4), RFC kim tự tháp ngược và chuỗi truy vết (2.5), review thiết kế bất đồng bộ-trước và "hỏi để thiết kế tốt lên, không để thắng" (2.5), cùng kiểm toán sáu cổng Bộ tài liệu sống (2.6).</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Mọi câu hỏi đều lấy từ log kiểm toán chạy thật của Chương 2, kho mã LabFlow AI và bài học vận hành của <code>cuongthai.com</code>. Nếu sai từ hai câu cùng chủ đề, bạn bấm link bài tương ứng bên dưới để ôn kỹ trước khi sang Chương 3 (Các phong cách kiến trúc nguyên khối).</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi phân biệt rạch ròi 4 mức phóng to C4 (Context, Container, Component, Code), không vẽ thư viện như Prisma ORM thành Container Mức 2, dùng mũi tên một chiều có động từ + giao thức + Ranh giới tin cậy (Trust Boundary), và phối hợp C4 với UML Sequence/Statechart thay vì vẽ tay Mức 4 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>).</li>
  <li>Tôi giữ một tệp Structurizr DSL làm nguồn sự thật duy nhất (Single Source of Truth), tự xuất C4-PlantUML/Mermaid không chép-dán tay, dựng hình bằng container cục bộ thay vì gửi sơ đồ nội bộ lên máy chủ công khai, và kiểm độ tươi SHA-256 trong CI mà không để bot tự <code>git push</code> về <code>main</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>).</li>
  <li>Tôi viết được MADR trung thực có từ hai phương án trở lên, nêu đủ cả <code>Good, because</code> lẫn <code>Bad, because</code>, có mục <code>Confirmation</code> kiểm được, đặt tên tệp theo ngày <code>YYYYMMDD-slug.md</code>, và giữ vòng đời bất biến chỉ-thêm (append-only) đổi <code>status: superseded</code> kèm cặp liên kết hai chiều <code>superseded-by</code> ↔ <code>supersedes</code> thay vì sửa đè ADR đã duyệt (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>).</li>
  <li>Tôi phân biệt đúng <em>Điểm nhìn (Viewpoint)</em> với <em>Góc nhìn (View)</em> theo ISO/IEC/IEEE 42010, giữ khung arc42 vừa đủ trong Git bằng <code>status: omitted</code> tường minh thay cho <code>TBD</code>, dẫn link sang mã sống thay vì chép-dán SQL DDL, và bắt được Container "ma" phá vỡ Quy tắc tương ứng (Correspondence) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Bài 2.4</a>).</li>
  <li>Tôi soạn được Engineering RFC (đề xuất thiết kế kỹ thuật nội bộ) cho thay đổi Cửa một chiều (<code>TL;DR &lt;= 90</code> từ, <code>Non-Goals</code>, <code>Failure Modes &amp; Rollback</code>, <code>Open Questions</code> đánh số), chưng cất RFC đã duyệt sang MADR và arc42, phân loại review bất đồng bộ để đẩy <code>[NIT]</code> bikeshedding (sa đà tranh luận chi tiết vụn vặt) ra ngoài họp trực tiếp, và đổi câu công kích thành câu hỏi kịch bản xây dựng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Bài 2.5</a>).</li>
  <li>Tôi chữa đủ sáu cổng Bộ tài liệu sống ngay từ nguồn gốc — sửa mã nguồn lệch Mức 3 trong <code>CheckoutController</code> và chạy lại bộ sinh tự động thay vì sửa tay các tệp <code>.puml</code>/<code>README.md</code> hay bẻ cong mô hình cho dễ qua cổng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Lab 2.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn các đường tắt nghe có vẻ "đủ ý" hoặc "tiện hơn" nhưng phá nát nguồn sự thật duy nhất.</strong> Những cái bẫy hay sai nhất ở Chương 2 thoạt nhìn đều rất hợp lý: vẽ <code>Prisma ORM</code> thành một hộp C4 Container riêng, mở thẳng ADR cũ đã duyệt ra sửa nội dung "vì Git vẫn lưu lịch sử", dán nguyên câu lệnh SQL <code>CREATE TABLE</code> vào Mục 5 arc42 "cho người đọc khỏi mở mã nguồn", sửa tay tệp <code>.puml</code> hoặc <code>docs/adr/README.md</code> sinh tự động để CI khỏi đỏ, hay tổ chức họp 60 phút để tranh luận mấy nhận xét <code>[NIT]</code>. Hãy lần đúng nguồn sự thật, ranh giới bảo mật và chuỗi truy vết trước khi chọn.</p></div>

<h3>Mạch kiến thức Chương 2</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">2.1 · C4</span><span class="lz-t">Phóng to &amp; góc nhìn</span><span class="lz-d">Context, Container (không phải thư viện), Component, Dynamic &amp; Deployment, chú giải, ranh giới tin cậy và ghép C4 + UML.</span></div>
  <div class="lz-step"><span class="lz-k">2.2 · DaC</span><span class="lz-t">Một mô hình trong Git</span><span class="lz-d">Structurizr DSL làm nguồn sự thật, tự xuất PlantUML/Mermaid, dựng cục bộ kín và cổng kiểm SHA-256 chỉ-đọc trong CI.</span></div>
  <div class="lz-step"><span class="lz-k">2.3 · ADR</span><span class="lz-t">MADR &amp; vòng đời</span><span class="lz-d">Tên tệp theo ngày, phương án bị loại, ưu/nhược trung thực, Confirmation, đổi <code>status: superseded</code> kèm liên kết <code>superseded-by</code> ↔ <code>supersedes</code> bất biến và Log4brains.</span></div>
  <div class="lz-step"><span class="lz-k">2.4 · arc42</span><span class="lz-t">42010 &amp; vừa đủ dùng</span><span class="lz-d">Bên liên quan -&gt; Mối quan tâm -&gt; Điểm nhìn -&gt; Góc nhìn, khung 12 mục có <code>omitted</code> tường minh, kiểm Tương ứng và tránh chép-dán.</span></div>
  <div class="lz-step"><span class="lz-k">2.5 · RFC</span><span class="lz-t">Review bất đồng bộ</span><span class="lz-d">RFC kim tự tháp ngược cho Cửa 1 chiều, chuỗi <code>RFC -&gt; ADR -&gt; arc42</code>, gạt <code>[NIT]</code> bikeshedding (tranh luận vụn vặt) và hỏi để thiết kế tốt lên.</span></div>
  <div class="lz-step"><span class="lz-k">2.6 · Lab 2</span><span class="lz-t">Sáu cổng &amp; Mốc 2</span><span class="lz-d">Bộ tài liệu sống kiểm chứng xuyên suốt từ mã nguồn, DSL, ADR, arc42 tới RFC trước khi sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Chương 3</a>.</span></div>
</div>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 chính thức (c4model.com)</span><span class="lc-sub">Tài liệu gốc của Simon Brown về 4 mức Context, Container, Component, Code, sơ đồ Dynamic/Deployment và quy tắc ký hiệu.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Structurizr DSL (docs.structurizr.com)</span><span class="lc-sub">Tham chiếu chính thức để mô hình hoá một lần trong workspace.dsl và sinh nhiều góc nhìn đồng bộ cùng bộ xuất C4-PlantUML/Mermaid.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bản ghi quyết định kiến trúc &amp; MADR (adr.github.io)</span><span class="lc-sub">Mẫu chuẩn MADR, nguyên tắc vòng đời chỉ-thêm và công cụ quản trị ADR ngay trong kho Git.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Mẫu tài liệu kiến trúc arc42 (arc42.org)</span><span class="lc-sub">Bộ khung 12 mục tài liệu kiến trúc sống gắn trực tiếp với điểm nhìn các bên liên quan của chuẩn ISO/IEC/IEEE 42010.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Running Lesson 2.1's C4 linter on a teammate's Level 2 Container draft prints (excerpt):\n- [ERR_MISSING_LEGEND] Diagram has no legend explaining shapes, colors, and borders.\n- [ERR_WRONG_ABSTRACTION] \"Prisma ORM\" is a Library, NOT a C4 L2-Container box.\n- [ERR_LEVEL_MIXING] \"BookingController\" (Component) does not belong on a L2-Container diagram.\n- [ERR_BIDIRECTIONAL_ARROW] Arrow Student Browser <--> Express API hides who initiates the call.\n- [ERR_VAGUE_ARROW] Arrow Student Browser -> Express API (\"uses\") needs an action verb + protocol/technology.\n- [ERR_TRUST_BOUNDARY_LEAK] Student Browser (Internet) connects directly to PostgreSQL (DataNet) without passing DMZ/API.\nMeanwhile, your team also wants to document branching alt/loop retries and booking state transitions. What is the right architectural fix?|||Chạy bộ kiểm C4 của Bài 2.1 trên bản nháp Mức 2 Container của một bạn trong nhóm in ra (trích đoạn):\n- [ERR_MISSING_LEGEND] Sơ đồ thiếu chú giải (legend) cho hình khối, màu sắc và đường viền.\n- [ERR_WRONG_ABSTRACTION] \"Prisma ORM\" là Thư viện (Library), KHÔNG phải hộp C4 L2-Container.\n- [ERR_LEVEL_MIXING] \"BookingController\" (Component) không thuộc sơ đồ Mức 2 Container.\n- [ERR_BIDIRECTIONAL_ARROW] Mũi tên hai đầu Student Browser <--> Express API che mất ai là bên chủ động gọi.\n- [ERR_VAGUE_ARROW] Mũi tên Student Browser -> Express API (\"uses\") thiếu động từ hành động + giao thức/công nghệ.\n- [ERR_TRUST_BOUNDARY_LEAK] Student Browser (Internet) nối thẳng tới PostgreSQL (DataNet) mà không qua DMZ/API.\nĐồng thời, đội muốn mô tả thêm nhánh thử lại alt/loop và vòng đời chuyển trạng thái của đơn đặt phòng. Cách sửa kiến trúc ĐÚNG là gì?",
            "options": [
              "Keep \"Prisma ORM\" as a Level 2 Container because it owns schema.prisma, fix only the \"uses\" verb and legend, and hand-draw a full C4 Level 4 UML Class Diagram for every backend class to capture alt/loop retries|||Giữ \"Prisma ORM\" làm Container Mức 2 vì nó có tệp schema.prisma riêng, chỉ sửa động từ \"uses\" cùng chú giải, và vẽ tay trọn bộ C4 Mức 4 UML Class Diagram cho mọi lớp backend để mô tả nhánh thử lại alt/loop",
              "Wrap \"Prisma ORM\" as its own Docker container box, keep bidirectional <--> arrows so HTTP request/response pairs stay visible, and draw alt/loop retry branches directly inside the C4 Level 2 Container view|||Bọc \"Prisma ORM\" thành hộp Docker container riêng, giữ mũi tên hai đầu <--> để thấy rõ cặp HTTP request/response, và vẽ thẳng các nhánh rẽ alt/loop ngay trên sơ đồ C4 Mức 2 Container",
              "Move \"Prisma ORM\" into Express API's tech label and \"BookingController\" to Level 3, use unidirectional action+TLS arrows through DMZ/API with a legend, and pair C4 with UML Sequence/Statechart for alt/loop lifecycles|||Đưa \"Prisma ORM\" vào nhãn công nghệ của Express API và chuyển \"BookingController\" xuống Mức 3, dùng mũi tên một chiều có động từ+TLS qua DMZ/API kèm chú giải, và ghép UML Sequence/Statechart cho alt/loop, vòng đời",
              "Abandon C4 entirely because it lacks UML's 14 strict standardized notations, and replace Levels 1–3 with a single UML Class Diagram that keeps the direct Student Browser -> PostgreSQL line for database clarity|||Bỏ hẳn mô hình C4 vì nó thiếu bộ 14 ký pháp chuẩn hoá khắt khe như UML, và thay toàn bộ Mức 1–3 bằng một sơ đồ UML Class duy nhất vẫn giữ đường nối thẳng Student Browser -> PostgreSQL cho dễ thấy CSDL"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 2.1): in C4, a Container is a separately runnable/deployable unit (web app, API process, worker, database, queue) — never an in-process library like Prisma ORM or Express Router — and each diagram must hold a single zoom level (BookingController belongs at Level 3). Arrows must be unidirectional with an explicit action verb, protocol, and trust-boundary security annotation (never connecting Internet directly to DataNet). Finally, C4 and UML complement each other: keep C4 for Levels 1–3 and use UML Sequence (alt/opt/loop) or Statechart for detailed control flow and lifecycles rather than hand-drawing brittle C4 Level 4 diagrams. Option A is the most tempting trap because developers often equate any major dependency with a box and assume Level 4 should be hand-maintained, causing immediate Diagram Rot.|||Đáp án C đúng (Bài 2.1): trong C4, Container là một đơn vị chạy/triển khai độc lập (web app, tiến trình API, worker, CSDL, hàng đợi) — tuyệt đối không phải thư viện chạy chung tiến trình như Prisma ORM hay Express Router — và mỗi sơ đồ chỉ giữ đúng một mức phóng to (BookingController thuộc Mức 3). Mũi tên phải một chiều kèm động từ cụ thể, giao thức và nhãn bảo mật qua Ranh giới tin cậy (không nối thẳng Internet vào DataNet). Cuối cùng, C4 và UML bổ trợ nhau: dùng C4 cho Mức 1–3 và dùng UML Sequence (alt/opt/loop) hoặc Statechart cho rẽ nhánh/vòng đời thay vì vẽ tay C4 Mức 4 rất dễ mục sơ đồ. Phương án A là bẫy dễ dính nhất vì lập trình viên hay nhầm thư viện lớn là một hộp Container và tưởng vẽ tay Mức 4 sẽ đầy đủ hơn."
          },
          {
            "question": "In Lesson 2.1, running 04-JavaC4DeploymentValidator.java against LabFlow's draft C4 Deployment Diagram prints (excerpt):\n=== DEPLOYMENT NODE: vps-single-prod (production, 6144 MB) ===\n  STATUS: FAIL (3 violations)\n  - VPS_BUILD_OOM_RISK on vps-single-prod: Next.js Web builds Docker images on a <= 6 GB RAM node (move build to dedicated build node)\n  - ABI_MISMATCH on vps-single-prod: LabFlow API (Prisma/Spring) requires glibc but image base is musl\n  - RAM_OVERCOMMIT on vps-single-prod: containers need 5412 MB > 85% of 6144 MB\n=== DEPLOYMENT NODE: dev-macbook (development, 16384 MB) ===\n  STATUS: FAIL (2 violations)\n  - SANDBOX_BREACH on dev-macbook: non-prod container LabFlow API (dev) points to prod-r2-bucket (must use sandbox target)\n  - SANDBOX_BREACH on dev-macbook: non-prod container LabFlow API (dev) points to prod-smtp (must use sandbox target)\nGrounded in cuongthai.com's real production incidents, which deployment architecture and C4 Deployment Diagram fix resolves ALL five violations?|||Ở Bài 2.1, chạy 04-JavaC4DeploymentValidator.java trên Sơ đồ triển khai C4 nháp của LabFlow in ra (trích đoạn):\n=== DEPLOYMENT NODE: vps-single-prod (production, 6144 MB) ===\n  STATUS: FAIL (3 violations)\n  - VPS_BUILD_OOM_RISK on vps-single-prod: Next.js Web dựng ảnh Docker ngay trên nút <= 6 GB RAM (chuyển bước build sang nút build riêng)\n  - ABI_MISMATCH on vps-single-prod: LabFlow API (Prisma/Spring) cần glibc nhưng ảnh nền là musl\n  - RAM_OVERCOMMIT on vps-single-prod: tổng container cần 5412 MB > 85% của 6144 MB\n=== DEPLOYMENT NODE: dev-macbook (development, 16384 MB) ===\n  STATUS: FAIL (2 violations)\n  - SANDBOX_BREACH on dev-macbook: container ngoài prod LabFlow API (dev) trỏ vào prod-r2-bucket (phải dùng đích hộp cát)\n  - SANDBOX_BREACH on dev-macbook: container ngoài prod LabFlow API (dev) trỏ vào prod-smtp (phải dùng đích hộp cát)\nDựa trên các sự cố thật của cuongthai.com, cách sửa kiến trúc triển khai và Sơ đồ triển khai C4 nào chữa ĐÚNG cả năm vi phạm?",
            "options": [
              "Offload Docker builds to a dedicated Build Node so the 6 GB VPS only pulls images, switch the API base image from Alpine/musl to glibc, cap container RAM under 85%, and isolate dev-macbook / LocalSandbox onto sandbox R2 and sandbox SMTP|||Tách bước build Docker sang một Nút build riêng để VPS 6 GB chỉ kéo ảnh về tráo, đổi ảnh nền API từ Alpine/musl sang glibc, siết RAM container dưới 85%, và tách môi trường dev-macbook / LocalSandbox trỏ riêng sang R2 cùng SMTP hộp cát",
              "Keep building Next.js images on the 6 GB VPS by adding an 8 GB swap file, retain Alpine/musl for smaller image pulls, and simply remind teammates verbally not to trigger email or R2 upload jobs on dev-macbook|||Vẫn dựng ảnh Next.js ngay trên VPS 6 GB bằng cách thêm tệp swap 8 GB, giữ ảnh nền Alpine/musl cho nhẹ băng thông kéo ảnh, và chỉ dặn miệng cả nhóm đừng bấm các job gửi email hay tải R2 khi chạy trên dev-macbook",
              "Remove dev-macbook from the C4 Deployment Diagram because deployment views only cover production hosts, keep musl as a documented exception, and raise the RAM_OVERCOMMIT alert ceiling from 85% to 98% to turn CI green|||Gỡ hẳn nút dev-macbook khỏi Sơ đồ triển khai C4 vì góc nhìn triển khai chỉ vẽ máy chủ production, giữ musl như một ngoại lệ, và nâng ngưỡng cảnh báo RAM_OVERCOMMIT từ 85% lên 98% để bộ kiểm báo xanh",
              "Merge the build host, VPS containers, and dev targets into C4 Level 1 System Context instead of maintaining a Deployment Diagram, and keep live production R2 keys on dev laptops so local runs mirror production data|||Gộp máy build, các container VPS và đích dev vào Sơ đồ ngữ cảnh C4 Mức 1 thay vì giữ Sơ đồ triển khai, đồng thời giữ khoá R2 production thật trên máy dev để dữ liệu chạy thử cục bộ sát production nhất"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 2.1 & cuongthai.com real incidents): a C4 Deployment Diagram exposes physical failure modes invisible in logical boxes. Moving Docker builds off the 6 GB VPS avoids OOM exit 137 and the 7.6 GB build-cache / 1.8 GB disk-full failure (18/08/2026); matching glibc prevents the Alpine/musl Prisma crash that caused ~7 minutes of 502 downtime (18/08/2026); and modeling an explicit dev-macbook / LocalSandbox Deployment Environment blocks the 10/10/2026 incident where live R2 keys left 98 test files in production and auto-sent real emails. Option B is the most tempting trap because adding swap and trusting verbal reminders feels quick, yet neither fixes ABI crashes nor prevents accidental production pollution.|||Đáp án A đúng (Bài 2.1 và sự cố thật của cuongthai.com): Sơ đồ triển khai C4 giúp lộ rõ các rủi ro vật lý mà sơ đồ logic không thấy được. Đẩy bước build Docker ra khỏi VPS 6 GB tránh OOM exit 137 và lỗi cache build phình 7,6 GB / đĩa tụt còn 1,8 GB (18/08/2026); dùng đúng nền glibc ngăn vụ nhầm Dockerfile Alpine/musl làm Prisma chết 502 khoảng bảy phút (18/08/2026); và tách rõ môi trường dev-macbook / LocalSandbox chặn sự cố ngày 10/10/2026 khi khoá R2 thật để lại 98 tệp rác trên production và bắn email thật ra ngoài. Phương án B là bẫy dễ chọn nhất vì thêm swap và dặn miệng nghe có vẻ nhanh gọn, nhưng không sửa được lỗi sai ABI lẫn rủi ro làm bẩn production."
          },
          {
            "question": "In Lesson 2.2, editing 2 lines in docs/architecture/workspace.dsl (renaming \"AI Background Worker\" -> \"AI Safety Worker\" and \"Redis 7\" -> \"Redis 7 Streams\") automatically propagated via 02-dsl-rename-propagation-diff.ts to 2 lines in C4-PlantUML, 2 lines in Mermaid C4, 4 Dynamic view steps, and 2 Production deployment instances with 0 copy-paste edits. For an internal outsourcing project's CI pipeline, a teammate now proposes: (1) sending diagram source to the public plantuml.com server to render PNGs faster, and (2) letting a GitHub Actions bot auto-commit rendered PNG/SVG files back to main on every PR. What is the right architectural decision?|||Ở Bài 2.2, sửa 2 dòng trong docs/architecture/workspace.dsl (đổi \"AI Background Worker\" -> \"AI Safety Worker\" và \"Redis 7\" -> \"Redis 7 Streams\") qua 02-dsl-rename-propagation-diff.ts đã tự lan sang 2 dòng C4-PlantUML, 2 dòng Mermaid C4, 4 bước Dynamic View và 2 thực thể Deployment Production với 0 lần chép-dán tay. Cho đường ống CI của một dự án outsourcing nội bộ, một bạn đề xuất thêm hai việc: (1) gửi mã sơ đồ lên máy chủ công khai plantuml.com để vẽ ảnh PNG cho nhanh, và (2) để bot GitHub Actions tự git push ảnh PNG/SVG sinh ra ngược về nhánh main sau mỗi PR. Quyết định kiến trúc nào ĐÚNG?",
            "options": [
              "Replace Structurizr DSL with four separate hand-maintained .puml files because PlantUML syntax is shorter, and let the CI bot auto-push rendered PNGs back to main so reviewers inspect images directly inside every GitHub pull-request diff|||Bỏ Structurizr DSL để duy trì bốn tệp .puml chép-dán riêng cho từng góc nhìn vì cú pháp PlantUML ngắn hơn, và để bot CI tự git push ảnh PNG đã vẽ về nhánh main cho reviewer xem trực tiếp hình ảnh ngay trong từng PR diff trên GitHub",
              "Keep Structurizr DSL as the single model, but let CI send diagram payloads to public plantuml.com because container names are low risk, and disable SHA-256 freshness verification so pull-request checks finish faster without blocking merges|||Giữ Structurizr DSL làm một mô hình duy nhất, nhưng cho CI gửi mã sơ đồ sang máy chủ plantuml.com công khai vì tên container ít rủi ro, đồng thời tắt bước kiểm độ tươi SHA-256 để đường ống kiểm tra PR chạy nhanh hơn và không chặn merge",
              "Allow teammates to hand-edit both workspace.dsl and generated/*.puml whenever convenient during busy sprints, relying on the CI bot to overwrite and commit fresh PNG snapshots directly back to main right before every scheduled release|||Cho phép cả nhóm sửa tay linh hoạt cả workspace.dsl lẫn generated/*.puml trong các sprint gấp cho tiện, rồi nhờ bot CI tự vẽ đè và commit lại các ảnh PNG mới nhất trực tiếp lên nhánh main ngay trước mỗi đợt phát hành theo kế hoạch",
              "Keep Structurizr DSL as the Single Source of Truth auto-exporting PlantUML/Mermaid, render SVGs in a private CI container (never public plantuml.com), and keep CI read-only with SHA-256 gates plus private CI Artifacts / internal Pages (or TechDocs)|||Giữ Structurizr DSL làm Nguồn sự thật duy nhất tự xuất PlantUML/Mermaid, dựng SVG trong container CI riêng (không gửi plantuml.com), và giữ CI chỉ-đọc với cổng SHA-256 cùng xuất bản qua CI Artifact riêng hoặc cổng Pages/TechDocs nội bộ có xác thực"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 2.2): modeling once in Structurizr DSL eliminates Diagram Rot across Context, Container, Component, Dynamic, and Deployment views; exporting locally inside CI prevents leaking proprietary architecture topology to public servers like plantuml.com; and keeping CI read-only (failing on SHA-256 mismatch and publishing rendered SVGs via private CI Artifacts or authenticated internal Pages/TechDocs) prevents binary PNG bloat in .git/objects as well as bot-commit race loops (echoing cuongthai.com's 03/07/2026 and 19–20/08/2026 workflow race lessons). Option B is the most tempting trap because teams underestimate how much attack-surface intelligence (queues, internal services, auth paths, tech versions) leaks when proprietary diagrams are sent to a public third-party renderer.|||Đáp án D đúng (Bài 2.2): mô hình hoá một lần trong Structurizr DSL triệt tiêu lệch sơ đồ giữa các góc nhìn Context, Container, Component, Dynamic và Deployment; dựng hình cục bộ trong container CI ngăn rò rỉ tô-pô kiến trúc nội bộ sang máy chủ công khai như plantuml.com; và giữ CI ở chế độ chỉ-đọc (báo đỏ khi lệch SHA-256 rồi xuất bản SVG qua CI Artifact riêng hoặc cổng Pages/TechDocs nội bộ có xác thực) tránh phình ảnh nhị phân trong .git/objects lẫn vòng lặp đua workflow của bot (gợi nhắc bài học đua quy trình ngày 03/07/2026 và 19–20/08/2026 của cuongthai.com). Phương án B là bẫy dễ dính nhất vì nhiều đội đánh giá thấp lượng thông tin bề mặt tấn công (hàng đợi, dịch vụ nội bộ, phiên bản công nghệ) bị lộ khi gửi sơ đồ mật lên máy chủ dựng hình công khai."
          },
          {
            "question": "LabFlow previously accepted 20260701-sync-ai-safety-review.md, but Cloudflare's ~100–125s 524 timeout forced a move to an async Redis queue. A developer proposes two shortcuts: (1) editing 20260701-sync-ai-safety-review.md in place to say \"use Redis\" so no second file is needed, and (2) opening bad-redis-no-date.md with only 1 option (\"Option 1: Redis\": 2 \"Good, because\", 0 \"Bad, because\"), status \"approved-by-boss\", no \"### Confirmation\" section, plus a private IP and DB password URI (flagged with 12 issues by Lesson 2.3's linter). What is the proper MADR & lifecycle practice?|||LabFlow từng duyệt tệp 20260701-sync-ai-safety-review.md, nhưng lỗi Cloudflare 524 (~100–125 giây) buộc đội chuyển sang hàng đợi Redis bất đồng bộ. Một lập trình viên làm hai đường tắt: (1) mở thẳng 20260701-sync-ai-safety-review.md ra sửa nội dung thành \"dùng Redis\" để khỏi tạo tệp mới, và (2) viết bad-redis-no-date.md chỉ có 1 phương án (\"Option 1: Redis\": 2 \"Good, because\", 0 \"Bad, because\"), trạng thái \"approved-by-boss\", thiếu mục \"### Confirmation\", lại dán kèm IP riêng và chuỗi mật khẩu DB (bị bộ kiểm Bài 2.3 bắt 12 lỗi). Cách làm chuẩn MADR và vòng đời ADR là gì?",
            "options": [
              "Edit 20260701-sync-ai-safety-review.md in place and bump its date because Git history already stores old diffs, and list only the winning Redis option so future engineers do not waste time reading rejected ideas|||Sửa thẳng nội dung 20260701-sync-ai-safety-review.md rồi cập nhật ngày vì lịch sử Git đã lưu bản cũ, đồng thời chỉ liệt kê duy nhất phương án Redis thắng cuộc để người sau khỏi mất công đọc phương án bị loại",
              "Keep 20260701-sync-ai-safety-review.md append-only (status=superseded + bidirectional link), create a YYYYMMDD-slug.md MADR with >= 2 options, honest Good/Bad pros & cons, ### Confirmation, and zero leaked IPs/secrets|||Giữ 20260701-sync-ai-safety-review.md bất biến chỉ-thêm (đổi status=superseded kèm liên kết hai chiều), tạo tệp MADR mới YYYYMMDD-slug.md có >= 2 phương án kèm Good/Bad trung thực, ### Confirmation và gỡ sạch IP/mật khẩu",
              "Delete 20260701-sync-ai-safety-review.md so docs/adr/ only shows active rules, name the replacement 0002-redis.md sequentially, and write only \"Good, because\" points so non-technical stakeholders approve faster|||Xoá hẳn tệp 20260701-sync-ai-safety-review.md để docs/adr/ chỉ còn luật đang chạy, đặt tên tệp mới theo số 0002-redis.md, và chỉ viết các gạch đầu dòng \"Good, because\" cho các bên ngoài kỹ thuật dễ duyệt nhanh",
              "Mark the old ADR superseded without filling superseded-by to avoid link maintenance, keep internal VPS IPs inside the ADR for quick DevOps lookup, and deploy the Log4brains portal publicly on GitHub Pages|||Đổi trạng thái ADR cũ sang superseded nhưng bỏ trống superseded-by cho đỡ bảo trì liên kết, giữ nguyên IP nội bộ VPS trong ADR để DevOps tra nhanh, và xuất bản cổng Log4brains công khai trên GitHub Pages"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 2.3): ADRs work like an append-only accounting ledger — never rewrite the body of an accepted ADR, or future engineers lose the context of why the earlier sync choice was made and what incident reversed it. Instead, transition the old file to status: superseded with a bidirectional superseded-by ↔ supersedes link to the new YYYYMMDD-kebab-case.md MADR (date prefixes also avoid PR numbering collisions). Listing >= 2 real options with honest \"Bad, because\" consequences prevents Justification Theater, \"### Confirmation\" ties the decision to CI/tests, and redacting IPs/credentials prevents security leaks. Option A is the most tempting trap because developers assume Git commit diffs are enough, forgetting that nobody digs through git blame to reconstruct why an old architecture existed.|||Đáp án B đúng (Bài 2.3): ADR hoạt động như sổ cái kế toán chỉ-thêm — tuyệt đối không sửa đè thân bài của ADR đã duyệt, nếu không người đến sau sẽ mất hoàn toàn bối cảnh vì sao trước kia từng chọn đồng bộ và sự cố nào đã đảo chiều nó. Thay vào đó, chuyển tệp cũ sang status: superseded kèm liên kết hai chiều superseded-by ↔ supersedes tới tệp MADR mới dạng YYYYMMDD-kebab-case.md (tiền tố ngày còn tránh đụng số thứ tự khi nhiều PR mở song song). Nêu >= 2 phương án thật kèm nhược điểm \"Bad, because\" trung thực giúp tránh Sân khấu hợp thức hoá (Justification Theater), mục \"### Confirmation\" gắn quyết định vào kiểm thử/CI, và xoá IP/mật khẩu chặn rò rỉ bảo mật. Phương án A là bẫy dễ dính nhất vì dev hay nghĩ lịch sử commit Git là đủ, quên rằng không ai đi lục git blame để chắp nối lại bối cảnh kiến trúc cũ."
          },
          {
            "question": "Auditing a draft arc42 workspace with Lesson 2.4's 02-arc42-correspondence-and-bloat-auditor.ts flags:\n- [R1-COMPLETE-SKELETON] Missing 5 arc42 sections (02, 03, 08, 11, 12)\n- [R2-NO-PLACEHOLDER] Unfinished \"TBD\" in Section 1 and \"TODO\" in Section 4\n- [R4-ISO42010-CONCERN-TRACE] Stakeholder \"security-auditor\" concern \"trust-boundaries\" is not framed by any Viewpoint\n- [R5-CORRESPONDENCE-GHOST-CONTAINER] Section 6 references \"kafka-broker\" and Section 7 references \"legacy-cron-node\" — neither exists in Section 5 Building Block View\n- [R8-SECURITY-REDACTION] Private IPv4 and DB credential URI in Section 7\nMeanwhile, a teammate suggests exporting all 12 sections into a 200-page Word file and pasting full SQL CREATE TABLE DDL plus OpenAPI YAML into Section 5. Which approach applies ISO/IEC/IEEE 42010 and Just-Enough arc42 correctly?|||Kiểm toán bản nháp arc42 bằng 02-arc42-correspondence-and-bloat-auditor.ts của Bài 2.4 báo các lỗi:\n- [R1-COMPLETE-SKELETON] Thiếu 5 mục arc42 (02, 03, 08, 11, 12)\n- [R2-NO-PLACEHOLDER] Còn chữ \"TBD\" ở Mục 1 và \"TODO\" ở Mục 4\n- [R4-ISO42010-CONCERN-TRACE] Mối quan tâm \"trust-boundaries\" của \"security-auditor\" không có Điểm nhìn (Viewpoint) nào đóng khung\n- [R5-CORRESPONDENCE-GHOST-CONTAINER] Mục 6 nhắc \"kafka-broker\" và Mục 7 nhắc \"legacy-cron-node\" — cả hai KHÔNG tồn tại ở Mục 5 (Building Block View)\n- [R8-SECURITY-REDACTION] Lộ IPv4 riêng và chuỗi mật khẩu DB ở Mục 7\nĐồng thời, một bạn đề xuất gộp cả 12 mục sang tệp Word 200 trang và dán trọn SQL CREATE TABLE DDL cùng OpenAPI YAML vào Mục 5. Cách làm nào áp dụng ĐÚNG ISO/IEC/IEEE 42010 và tinh thần arc42 vừa đủ dùng?",
            "options": [
              "Keep the 12-section Git skeleton (using explicit status: omitted over TBD), map Stakeholder -> Concern -> Viewpoint -> View for 4–6 section reading packets, reconcile ghost containers across S05/S06/S07, redact secrets, and link to DDL/OpenAPI|||Giữ khung 12 mục trong Git (dùng status: omitted tường minh thay TBD), nối Bên liên quan -> Mối quan tâm -> Điểm nhìn -> Góc nhìn để mỗi vai đọc 4–6 mục, khớp lại Container ma giữa Mục 5/6/7, gỡ bí mật và dẫn link sang DDL/OpenAPI",
              "Expand all 12 sections into a comprehensive 200-page Word binder with pasted SQL CREATE TABLE statements and full OpenAPI YAML inside Section 5 so every stakeholder reads the complete system without opening Git|||Mở rộng đủ 12 mục thành tập tài liệu Word 200 trang đầy đủ, dán trọn câu lệnh SQL CREATE TABLE cùng OpenAPI YAML vào Mục 5 để mọi bên liên quan đọc trọn hệ thống mà không cần mở kho Git",
              "Leave \"kafka-broker\" in Section 6 and \"legacy-cron-node\" in Section 7 as-is because ISO 42010 treats every View independently, and treat Viewpoint and View as interchangeable synonyms referring to the same diagram|||Giữ nguyên \"kafka-broker\" ở Mục 6 và \"legacy-cron-node\" ở Mục 7 vì theo ISO 42010 mỗi Góc nhìn (View) độc lập với nhau, đồng thời coi Điểm nhìn (Viewpoint) và Góc nhìn (View) là hai từ đồng nghĩa cho cùng một hình",
              "Delete the 5 missing sections permanently and remove \"security-auditor\" from stakeholder-viewpoints.json so the automated audit turns green quickly before defense without adding extra security prose|||Xoá vĩnh viễn 5 mục đang thiếu và gỡ luôn vai \"security-auditor\" khỏi stakeholder-viewpoints.json để bộ kiểm tự động báo xanh nhanh trước buổi bảo vệ mà khỏi phải viết thêm phần bảo mật"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 2.4): ISO/IEC/IEEE 42010 cleanly separates a Viewpoint (the reusable lens/convention, like a C4 Deployment template) from a View (the concrete artifact produced for LabFlow, like arc42 Section 7), and requires Correspondence Rules so containers named in Runtime (Section 6) or Deployment (Section 7) match Building Blocks (Section 5). Keeping Just-Enough arc42 in Git with explicit status: omitted notes avoids 200-page shelfware and lets each stakeholder skip 49%–69% of irrelevant prose (as measured in Demo 1), while linking instead of pasting SQL DDL/OpenAPI prevents Copy-Paste Rot. Option B is the most tempting trap because students equate thick Word binders and pasted schemas with \"thorough documentation,\" when in reality duplicated DDL goes stale on the very next migration.|||Đáp án A đúng (Bài 2.4): chuẩn ISO/IEC/IEEE 42010 tách bạch Điểm nhìn (Viewpoint — khuôn mẫu/ống kính dùng lại, như quy ước C4 Deployment) với Góc nhìn (View — tài liệu cụ thể vẽ cho LabFlow, như Mục 7 arc42), và đòi hỏi Quy tắc tương ứng (Correspondence) để mọi container xuất hiện ở Mục 6 (Runtime) hay Mục 7 (Deployment) đều khớp Mục 5 (Building Blocks). Giữ arc42 vừa đủ trong Git kèm status: omitted tường minh tránh biến tài liệu thành \"tài liệu cất tủ\" 200 trang và giúp mỗi bên liên quan bỏ qua 49%–69% chữ không liên quan (như Demo 1 đo được), còn dẫn link thay vì dán SQL DDL/OpenAPI chặn đứng Copy-Paste Rot (mục tài liệu do chép-dán). Phương án B là bẫy sinh viên hay dính nhất vì tưởng tài liệu dày và dán đủ SQL là \"kỹ lưỡng\", trong khi DDL sao chép sẽ lỗi thời ngay ở migration kế tiếp."
          },
          {
            "question": "Before building LabFlow's ESP32 IoT telemetry pipeline (a One-Way Door affecting firmware payload contracts, PostgreSQL storage, and the 6 GB VPS RAM budget), a teammate's initial draft (RFC-0099, 181 words) fails Lesson 2.5's 01-rfc-readability-and-structure-linter.ts with FAIL (15 issues): TL;DR is 102 words, \"## Non-Goals\", \"## Failure Modes, Security & Rollback Plan\", and numbered \"## Open Questions\" ([Q1]...) are missing, Alternatives Considered has only 1 option missing \"Bad, because\", Proposed Design contains \"TBD\", status=accepted has empty resulting_adr, plus 3 Rule 8 leaks (DB password URI, API secret key, private IP). After you ask them to rewrite it into a clean ~850-word draft like RFC-0007 (ESP32 IoT telemetry, status=in-review, TL;DR=63w, PASS 0 issues), they ask: \"Once the 850-word RFC is approved, we don't need to write an ADR or update arc42 anymore, right?\" What is the correct fix and explanation?|||Trước khi làm đường ống telemetry cảm biến IoT ESP32 cho LabFlow (một Cửa một chiều ảnh hưởng hợp đồng firmware, lưu trữ PostgreSQL và ngân sách RAM VPS 6 GB), bản nháp đầu (RFC-0099, 181 từ) bị 01-rfc-readability-and-structure-linter.ts ở Bài 2.5 chấm FAIL (15 issues): TL;DR dài 102 từ, thiếu \"## Non-Goals\", thiếu \"## Failure Modes, Security & Rollback Plan\", thiếu \"## Open Questions\" đánh số ([Q1]...), chỉ có 1 phương án thiếu \"Bad, because\", phần \"Proposed Design\" còn \"TBD\", dù status=accepted vẫn để trống resulting_adr, kèm 3 lỗi Rule 8 lộ chuỗi mật khẩu DB, API secret key và IP riêng. Khi bạn yêu cầu viết lại thành bản chuẩn ~850 từ như RFC-0007 (ESP32 IoT telemetry, status=in-review, TL;DR=63w, PASS 0 issues), đồng đội hỏi: \"Khi bản RFC 850 từ được duyệt thì khỏi cần viết ADR và cập nhật arc42 nữa đúng không?\" Cách sửa và giải thích nào ĐÚNG?",
            "options": [
              "Once an 850-word RFC reaches status=accepted, it permanently replaces both MADR records and arc42 — so leaving resulting_adr blank avoids duplication, and expanding TL;DR to 250 words helps busy reviewers see every detail up front|||Khi bản RFC 850 từ đã đạt status=accepted, chính nó thay thế vĩnh viễn cả MADR lẫn arc42 — nên để trống resulting_adr giúp đỡ trùng lặp, và nên mở rộng TL;DR lên 250 từ để reviewer bận rộn thấy đủ mọi chi tiết ngay từ đầu",
              "Rewrite the internal design proposal strictly as an IETF RFC (using RFC 2119 MUST/SHOULD normative keywords) and drop Non-Goals, Failure Modes, and secret redaction because QA validates edge cases and rollbacks after implementation|||Viết lại toàn bộ đề xuất nội bộ đúng khuôn tiêu chuẩn Internet IETF RFC (dùng từ khoá quy chuẩn MUST/SHOULD của RFC 2119) và bỏ Non-Goals, Failure Modes cùng bước gỡ bí mật vì QA sẽ lo ca lỗi và rollback sau khi code xong",
              "Fix RFC-0099 (TL;DR <= 90w, Non-Goals, Failure Modes/Rollback, >= 2 options with Good/Bad, [Q1]..., redact secrets/IPs) to RFC-0007 quality, and keep RFC -> MADR -> arc42/C4: once the 850-word RFC is approved, distill it into an ADR and living docs|||Chữa RFC-0099 (TL;DR <= 90 từ, Non-Goals, Failure Modes/Rollback, >= 2 phương án có Good/Bad, [Q1]..., gỡ bí mật/IP) lên chuẩn RFC-0007, và giữ chuỗi RFC -> MADR -> arc42/C4: khi RFC 850 từ được duyệt vẫn phải chưng cất sang ADR và tài liệu sống",
              "Skip writing an Engineering RFC for this One-Way Door change, hold a 3-hour Discord call to agree verbally with the team, jump straight into firmware and backend code, and reconstruct the architecture sections before thesis defense|||Bỏ qua việc viết Engineering RFC cho thay đổi Cửa một chiều này, mở cuộc họp Discord 3 tiếng thống nhất miệng với cả đội, bắt tay vào code firmware và backend luôn rồi sát ngày bảo vệ đồ án mới chép lại thành Report 4"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 2.5): Engineering RFCs (distinct from Internet IETF RFC standards) use an inverted-pyramid structure (TL;DR <= 90 words so reviewers grasp the core in under a minute), bound scope with Non-Goals, compare >= 2 options with balanced Good/Bad trade-offs, force proactive resilience via Failure Modes & Rollback, surface unknowns as numbered Open Questions ([Q1], [Q2]...), and never embed secrets or private IPs (all defects flagged on the 181-word RFC-0099 with FAIL 15 issues). Crucially, even a clean ~850-word RFC like RFC-0007 (PASS, 0 issues) is a frozen proposal for gathering feedback BEFORE implementation — once approved, it never replaces the append-only MADR ledger (resulting_adr) or the living arc42 + C4 system map. Option A is the most tempting trap because teams resist writing \"two documents,\" forgetting that an 850-word proposal full of pre-decision discussion is terrible as a concise future decision record or current-state system reference.|||Đáp án C đúng (Bài 2.5): Engineering RFC (đề xuất thiết kế kỹ thuật nội bộ, khác với chuẩn Internet IETF RFC) dùng cấu trúc kim tự tháp ngược (TL;DR <= 90 từ để reviewer nắm lõi trong dưới 1 phút), khoanh phạm vi bằng Non-Goals, đối chiếu >= 2 phương án kèm ưu/nhược Good/Bad trung thực, ép nghĩ trước kịch bản lỗi qua Failure Modes & Rollback, gom mọi điểm chưa rõ thành Open Questions đánh số ([Q1], [Q2]...) và tuyệt đối không dán bí mật hay IP riêng (toàn bộ các lỗi bị chặn trên bản nháp RFC-0099 dài 181 từ, FAIL 15 lỗi). Quan trọng nhất, ngay cả bản chuẩn ~850 từ như RFC-0007 (PASS, 0 lỗi) cũng chỉ là bản đề xuất đóng băng để gom góp ý TRƯỚC khi làm — duyệt xong nó không bao giờ thay thế sổ cái MADR (resulting_adr) hay bản đồ hệ thống sống arc42 + C4. Phương án A là bẫy hay dính nhất vì nhiều đội ngại \"viết hai tài liệu\", quên rằng bản đề xuất 850 từ đầy dấu vết thảo luận trước khi chốt rất khó tra cứu như một bản ghi quyết định gọn hay tài liệu hiện trạng."
          },
          {
            "question": "In Lesson 2.5, running 02-design-review-triage-and-readiness.ts produces two contrasting reports:\n1) RFC-0099: BLOCKER(open=2) | SUGGESTION(open=1) | NIT(open=4)\n   WARNING [Bikeshedding]: 57% of comments are [NIT]\n   WARNING [Tone Check]: combative phrasing detected in B-03\n   Decision Gate: BLOCKED (30-min sync agenda: 5m silent read + 20m blockers + 5m wrap-up)\n2) RFC-0006: BLOCKER(open=0) | QUESTION(open=0) | SUGGESTION(open=0) | NIT(open=0), all required roles signed off\n   Decision Gate: SKIP_MEETING_READY_FOR_DECISION\nWhich facilitation and review behavior follows Async-First review and \"ask to improve, not to win\"?|||Ở Bài 2.5, chạy 02-design-review-triage-and-readiness.ts in ra hai báo cáo trái ngược nhau:\n1) RFC-0099: BLOCKER(open=2) | SUGGESTION(open=1) | NIT(open=4)\n   WARNING [Bikeshedding]: 57% nhận xét là [NIT]\n   WARNING [Tone Check]: phát hiện giọng công kích ở B-03\n   Decision Gate: BLOCKED (lịch họp 30 phút: 5p đọc im lặng + 20p xử lý blocker + 5p chốt)\n2) RFC-0006: BLOCKER(open=0) | QUESTION(open=0) | SUGGESTION(open=0) | NIT(open=0), đủ chữ ký mọi vai bắt buộc\n   Decision Gate: SKIP_MEETING_READY_FOR_DECISION\nCách điều phối và phản biện nào thể hiện ĐÚNG tinh thần Async-First (ưu tiên bất đồng bộ) và \"hỏi để thiết kế tốt lên, không để thắng\"?",
            "options": [
              "Still hold a mandatory 60-minute live meeting for RFC-0006 so the author reads every section aloud for formal closure, and on RFC-0099 clear all 4 quick [NIT] style comments first before debating the 2 open blockers|||Vẫn bắt buộc họp trực tiếp 60 phút cho RFC-0006 để tác giả đọc to từng mục cho đủ thủ tục chốt biên bản, còn ở RFC-0099 thì dọn nhanh hết cả 4 nhận xét [NIT] về câu chữ trước cho gọn rồi mới bàn tới 2 blocker đang mở",
              "Keep the combative tone in B-03 so the author feels strong pressure to avoid mistakes on future drafts, and let the highest-paid person in the room (HiPPO) settle every open thread in two minutes without running a time-boxed spike|||Giữ nguyên giọng công kích trong B-03 để tác giả chịu áp lực cao mà tránh sai sót ở các bản sau, và để người có chức vụ cao nhất phòng (HiPPO) chốt thay mọi luồng đang mở trong hai phút mà không cần chạy spike (thử nghiệm giới hạn thời gian)",
              "Downgrade RFC-0099's two [BLOCKER] threads (6 GB VPS OOM and leaked credentials) to [NIT] so the decision gate flips to SKIP_MEETING_READY_FOR_DECISION, protecting the sprint deadline and patching both issues after deploy|||Hạ mức hai luồng [BLOCKER] của RFC-0099 (nguy cơ OOM VPS 6 GB và lộ mật khẩu) xuống thành [NIT] để cổng tự động đổi sang SKIP_MEETING_READY_FOR_DECISION, giữ đúng hạn sprint rồi vá dần hai lỗi đó sau khi đưa lên production",
              "Cancel RFC-0006's sync meeting and write its ADR; for RFC-0099, park all 4 [NIT] async, spend the 30-min session (with 5m silent read) on the 2 [BLOCKER] risks, reframe B-03 neutrally, and resolve deadlocks via spike or Disagree & Commit|||Huỷ họp trực tiếp RFC-0006 để chốt ADR; với RFC-0099 đẩy 4 [NIT] sang bất đồng bộ, dùng 30 phút (5p đọc im lặng) cho 2 [BLOCKER], viết lại B-03 trung lập và phá bế tắc bằng spike (thử nghiệm giới hạn thời gian) hoặc Disagree & Commit (bất đồng nhưng cam kết thực thi)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 2.5): Async-First means live meetings are an escalation path for unresolved blockers, not a ritual — when RFC-0006 has 0 open blockers/questions and all sign-offs, canceling the meeting saves everyone's focus. On RFC-0099, parking 57% [NIT] comments stops Parkinson's Bikeshedding from eating meeting time, 5 minutes of silent reading prevents the first 15 minutes from being wasted on slides, reframing B-03 keeps psychological safety high (\"you are not your RFC\"), and using a time-boxed spike or Disagree & Commit prevents both endless deadlock and HiPPO bias. Option A is the most tempting trap because many teams treat a meeting as mandatory \"closure\" and instinctively clear quick [NIT] items first — letting trivial naming debates crowd out real OOM and security blockers.|||Đáp án D đúng (Bài 2.5): Async-First (ưu tiên bất đồng bộ) nghĩa là họp trực tiếp chỉ là kênh xử lý blocker còn vướng, không phải nghi thức bắt buộc — khi RFC-0006 có 0 blocker/question mở và đủ chữ ký, huỷ họp giúp tiết kiệm thời gian cho cả đội. Với RFC-0099, gạt 57% [NIT] về luồng bất đồng bộ chặn đứng Bikeshedding (sa đà tranh luận chi tiết vụn vặt theo định luật Parkinson) nuốt giờ họp, 5 phút đọc im lặng tránh tốn 15 phút đọc slide, viết lại B-03 giữ an toàn tâm lý (\"bạn không phải là bản RFC của bạn\"), còn time-boxed spike (thử nghiệm giới hạn thời gian) hoặc Disagree & Commit (bất đồng nhưng cam kết thực thi) giúp phá bế tắc bằng dữ liệu thay vì lệ thuộc HiPPO. Phương án A là bẫy các nhóm hay dính nhất vì quen coi họp trực tiếp là thủ tục bắt buộc và thích dọn mấy lỗi [NIT] nhỏ trước — để tranh cãi đặt tên nuốt mất giờ bàn lỗ hổng OOM và bảo mật."
          },
          {
            "question": "In Lab 2.6, running node chay/swarch-2-6-lab/01-audit-docs-gate.ts starter passes 0/6 gates (fails all 6 gates) with these representative errors:\n- [G1] Level 3 drift in src/checkout/checkout-controller.ts: CheckoutController imports EquipmentRepository directly (allowed: [CheckoutService])\n- [G2] diagrams/workspace.dsl (dynamic): undeclared source \"ghost_billing_worker\"; generated checkout-containers.puml is stale (actual sha256=f90b25a0acd8, expected=8e2c57580533)\n- [G3] Conflicting accepted ADRs on topic \"overdue-fine-sync\": 20260715-sync-erp-fine-webhook, 20261120-outbox-overdue-notice-dispatch; docs/adr/README.md is stale\n- [G6] Missing ADR-0018 and RFC-0008 decisionAdr=\"(empty)\"\nA teammate proposes hand-editing checkout-containers.puml and docs/adr/README.md to fix the wording, while loosening c4/architecture-model.json to allow CheckoutController -> EquipmentRepository so no TypeScript code has to change. What is wrong, and what is the honest fix?|||Trong Lab 2.6, chạy node chay/swarch-2-6-lab/01-audit-docs-gate.ts starter chỉ đạt 0/6 cổng (báo đỏ cả 6/6 cổng) với các lỗi tiêu biểu:\n- [G1] Lệch Mức 3 ở src/checkout/checkout-controller.ts: CheckoutController import thẳng EquipmentRepository (chỉ cho phép: [CheckoutService])\n- [G2] diagrams/workspace.dsl (dynamic): nguồn chưa khai báo \"ghost_billing_worker\"; checkout-containers.puml bị cũ mốc (actual sha256=f90b25a0acd8, expected=8e2c57580533)\n- [G3] Xung đột hai ADR cùng trạng thái accepted cho chủ đề \"overdue-fine-sync\": 20260715-sync-erp-fine-webhook, 20261120-outbox-overdue-notice-dispatch; docs/adr/README.md bị cũ mốc\n- [G6] Thiếu ADR-0018 và RFC-0008 để decisionAdr=\"(empty)\"\nMột bạn đề xuất sửa tay trực tiếp checkout-containers.puml cùng docs/adr/README.md cho đẹp chữ, đồng thời nới c4/architecture-model.json để cho phép CheckoutController -> EquipmentRepository khỏi phải sửa mã TypeScript. Cách đó sai ở đâu và cách sửa trung thực là gì?",
            "options": [
              "Loosening c4/architecture-model.json is sensible because architecture diagrams must always adapt to whatever shortcuts appear in TypeScript code, and hand-editing checkout-containers.puml is faster than re-running a generator script|||Nới lỏng c4/architecture-model.json là hợp lý vì sơ đồ kiến trúc luôn phải chạy theo mọi đường tắt phát sinh trong mã TypeScript, và sửa tay trực tiếp checkout-containers.puml nhanh hơn nhiều so với chạy lại script sinh tự động",
              "Never hand-edit generated .puml/.mmd or docs/adr/README.md: fix the true sources (workspace.dsl, append-only superseded 20260715, ADR-0018, RFC-0008 decisionAdr), re-run 04-generate-and-sync-docs.ts, AND refactor CheckoutController via CheckoutService|||Không sửa tay tệp sinh .puml/.mmd hay docs/adr/README.md: sửa đúng nguồn (workspace.dsl, đổi 20260715 sang superseded giữ nguyên thân bài, viết ADR-0018, gắn decisionAdr ở RFC-0008), chạy 04-generate-and-sync-docs.ts VÀ sửa CheckoutController qua CheckoutService",
              "Delete 20260715-sync-erp-fine-webhook.md to silence the duplicate accepted ADR conflict immediately, and disable SHA-256 verification in Gates G2 and G3 because cryptographic digests belong only to security audits rather than docs|||Xoá hẳn tệp 20260715-sync-erp-fine-webhook.md để hết ngay xung đột hai ADR cùng trạng thái accepted, và tắt bước kiểm SHA-256 ở Cổng G2 cùng G3 vì mã băm mật mã chỉ dùng cho kiểm toán bảo mật chứ không dành cho tài liệu sống",
              "Fix only the Markdown artifacts (G3, G4, G5, G6) so Milestone 2 can be submitted on schedule, and postpone the Level 3 import drift inside checkout-controller.ts (G1) until Chapter 5 introduces Clean and Hexagonal Architecture|||Chỉ sửa các tệp tài liệu Markdown (G3, G4, G5, G6) để kịp nộp Mốc dự án 2 đúng hạn, còn lỗi lệch import Mức 3 trong checkout-controller.ts (G1) cứ để sang Chương 5 học Kiến trúc Sạch và Lục giác rồi mới quay lại sửa mã nguồn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lab 2.6): Chapter 2's core lesson is that architecture docs stay alive ONLY when derived from true sources and enforced against real code. Hand-editing generated .puml/.mmd or docs/adr/README.md immediately breaks SHA-256 freshness on the next run; you must fix workspace.dsl, keep 20260715 append-only as superseded with a bidirectional link, author ADR-0018, link RFC-0008's decisionAdr, and regenerate via 04-generate-and-sync-docs.ts. Equally important, bending c4/architecture-model.json to legitimize CheckoutController bypassing CheckoutService would let duplicate QR checkouts slip straight to the database — the real code must be refactored so all 6 gates and 02-lab2-verify.test.ts pass honestly. Option A is the most tempting trap because developers under deadline pressure often tweak the rules or generated output to silence a failing test instead of fixing the underlying boundary breach.|||Đáp án B đúng (Lab 2.6): bài học cốt lõi của Chương 2 là tài liệu kiến trúc chỉ \"sống\" khi được sinh từ đúng nguồn sự thật và đối chiếu trực tiếp với mã chạy thật. Sửa tay các tệp sinh tự động .puml/.mmd hay docs/adr/README.md sẽ lập tức lệch mã băm SHA-256; bạn phải sửa từ nguồn (workspace.dsl, chuyển 20260715 sang superseded giữ nguyên thân bài kèm liên kết hai chiều, viết ADR-0018, nối decisionAdr ở RFC-0008) rồi chạy lại 04-generate-and-sync-docs.ts. Quan trọng không kém, bẻ cong c4/architecture-model.json để hợp thức hoá việc CheckoutController gọi tắt thẳng vào EquipmentRepository sẽ bỏ qua kiểm tra chống quét trùng QR ở CheckoutService — phải sửa mã nguồn thật để cả 6 cổng và 02-lab2-verify.test.ts xanh trung thực. Phương án A là bẫy rất dễ sa vào khi gấp tiến độ: nhiều người chọn nới luật kiểm hoặc sửa tay đầu ra để test hết đỏ thay vì vá lỗi ranh giới thật."
          }
        ]
      },
    },
  ],
};
