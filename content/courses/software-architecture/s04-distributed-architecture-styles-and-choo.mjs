/**
 * software-architecture — Chapter 4 — Distributed architecture styles and choosing one / Chương 4 — Các phong cách kiến trúc phân tán và cách chọn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-software-architecture/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T10:32. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — Distributed architecture styles and choosing one|||Chương 4 — Các phong cách kiến trúc phân tán và cách chọn",
  description: "Nhiều đơn vị triển khai — được gì, trả giá gì.",
  lessons: [
    {
      title: "4.1 — Service-based architecture: the pragmatic middle ground|||4.1 — Kiến trúc dựa trên dịch vụ: lựa chọn trung dung thực dụng",
      slug: "swarch-4-1-service-based",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu và vận hành kiến trúc dựa trên dịch vụ (4–12 dịch vụ thô dùng chung CSDL), phân biệt với SOA cổ điển ở SWD392 Ch.16, nắm kỷ luật Expand-and-Contract, ngân sách connection pool và biết khi nào đây là điểm dừng đủ tốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · Distributed Architecture Styles</span>
<h2>Service-based architecture: the pragmatic middle ground between a monolith and full microservices</h2>
<p class="lead">Across Chapter 3, you learned how far a single deployable process can go — from clean layered backends to a <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Modular Monolith</a>, Microkernel, and Pipeline. Yet real systems eventually hit a painful crossroads: one heavy workload starts crashing or starving the rest of your app, or three squads keep blocking each other’s release train, while full Microservices (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>) would bury your team under distributed databases, sagas, and operational overhead. <strong>Service-Based Architecture</strong> sits right in that sweet spot: a small set of <strong>coarse-grained domain services (typically 4 to 12)</strong> deployed independently, sharing <strong>one well-governed relational database</strong>. In this lesson, you will learn how it works, why it is <em>not</em> the heavyweight Enterprise SOA from SWD392 Chapter 16, how to survive a shared database without downtime, and when it is the right stopping point — proven with live multi-process Node.js/TypeScript demos, a JDK 21 schema guard, and <code>ADR-0024</code> for LabFlow AI.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Architecture Styles</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd21-1">SWD392 3.L — Service-Oriented Architecture (Gomaa Ch.16)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd22-1">SWD392 3.N — Online Shopping SOA Case Study</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Monolith or Split by Numbers</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 — Connection Pools &amp; PgBouncer</a>: introductory style catalogs, SOAP/WSDL/broker textbook concepts, and basic pooling mechanics. We will not repeat those foundations here — instead, we focus on <strong>modern Service-Based Architecture as defined by Mark Richards &amp; Neal Ford (2020), how it strips away Enterprise SOA’s ESB bottleneck, strict shared-database governance (table ownership, Expand-and-Contract, connection pool budgets, least-privilege DB roles), and runnable multi-process proof</strong> on a Stage 2 <strong>LabFlow AI</strong> topology.</p></div>

<h3>1. Anatomy of Service-Based Architecture: a few coarse-grained services sharing a database</h3>
<p>Picture a <strong>modern food court with five independent kitchen stalls sharing one walk-in cold storage room</strong>. Each stall — pho, broken rice, banh mi, milk tea, grilled skewers — has its own stove, staff, cash register, and opening hours. If the milk-tea stall breaks its blender and shuts down for 20 minutes to repair, the other four stalls keep serving lunch without missing a single customer. Meanwhile, all five stalls draw ingredients from the same central walk-in freezer, which is neatly partitioned into labeled racks: each stall only stocks and modifies its own rack, while shared staples (ice, herbs) follow strict rules so nobody renames or throws away a bin without warning the others. You get operational independence <em>without</em> paying to build five separate buildings with five refrigerated delivery trucks.</p>

<p>That is <strong>Service-Based Architecture</strong> (often treated as a pragmatic hybrid of distributed architecture in Richards &amp; Ford’s <em>Fundamentals of Software Architecture</em>, 2020). Instead of one monolith or fifty tiny microservices, you split the system into roughly <strong>4 to 12 coarse-grained domain services</strong> — each big enough to own an entire business area, deployed as its own container/process — connected to <strong>one shared relational database</strong> (or a small number of logically partitioned databases).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Client / UI<br>Layer</span><span class="lz-v">Either a single unified frontend (e.g., one Next.js web app) or domain-federated UIs (e.g., Student Portal + Lab Admin Console). Keeping one UI avoids micro-frontend complexity early on.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Thin API Layer /<br>Reverse Proxy (Optional)</span><span class="lz-v">Optional lightweight router such as <code>nginx</code> or a thin API gateway routing purely by URL prefix (<code>/api/bookings/*</code>, <code>/api/inventory/*</code>, <code>/api/telemetry/*</code>, <code>/api/ai/*</code>) plus auth token validation and rate limiting — <strong>zero business logic</strong>. In simpler deployments, UIs can even call domain services directly without an API layer.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Coarse-Grained<br>Domain Services</span><span class="lz-v">4 to 12 independently deployable processes (Node.js/Express or Spring Boot), partitioned by business domain. Internally, each service is still structured using classic layered or modular organization (routes, domain logic, repositories). Each scales, restarts, and releases on its own cadence and isolates runtime crashes inside its own OS process.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Shared Relational<br>Database (Governed)</span><span class="lz-v">Typically one PostgreSQL cluster divided logically by table prefixes or schemas (<code>bk_*</code>, <code>inv_*</code>, <code>tel_*</code>, <code>ai_*</code>) — or a few domain-partitioned databases when needed — plus a minimal set of owned shared reference tables (<code>shared_lab_rooms</code>), protected by per-service DB roles and Expand-and-Contract migrations.</span></div>
</div>

<p>To make this concrete, take <strong>LabFlow AI</strong> into <strong>Stage 2</strong> — after the single-campus Modular Monolith from <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> expands to multiple university faculties during high-traffic exam weeks. Instead of jumping straight to 25 microservices with Kafka and separate database clusters, the team splits LabFlow AI into <strong>four coarse-grained domain services</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">booking-service (owns <code>bk_bookings</code> &amp; <code>shared_lab_rooms</code>)</div><div class="lz-nsub">Handles room scheduling and exam slot rules. Faculty rules change almost every week, so it needs frequent independent releases (2 replicas, poolMax 10).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">inventory-service (owns <code>inv_equipment</code>, <code>inv_maintenance_logs</code>)</div><div class="lz-nsub">Manages lab oscilloscopes, kits, QR check-in, and maintenance logs. Very stable release cycle, moderate traffic (1 replica, poolMax 8).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">telemetry-service (owns <code>tel_readings</code>; reads <code>v_lab_rooms_v1</code>)</div><div class="lz-nsub">Ingests continuous temperature/voltage bursts from lab sensors. Scaled horizontally to 3 replicas during exam hours without scaling the booking or inventory code (poolMax 8).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">ai-assistant-service (owns <code>ai_jobs</code>; reads <code>v_lab_rooms_v1</code>)</div><div class="lz-nsub">Extracts PDF text and queues LLM grading hints asynchronously so slow jobs never hit proxy timeouts. Isolated in its own process so an out-of-memory crash never affects room bookings (2 replicas, poolMax 6).</div></div></div>
</div>

<p><strong>What if… <code>ai-assistant-service</code> runs out of memory (<code>exit 137</code> — which equals <code>128 + 9 (SIGKILL)</code>, the standard Linux exit code when the OS OOM killer forcibly terminates a process) while extracting a huge malformed PDF during midterm exam check-in?</strong> In a monolith, that single crash kills the entire Node.js or JVM process — every student checking into a lab room instantly gets <code>502 Bad Gateway</code>. In this 4-service Service-Based topology, only the <code>ai-assistant-service</code> container restarts; <code>booking-service</code>, <code>inventory-service</code>, and <code>telemetry-service</code> keep returning <code>200 OK</code> because they live in separate OS processes (proven live in Demo 1 below). Yet when <code>booking-service</code> creates a booking and checks whether an oscilloscope is available, it still runs a fast local ACID transaction on PostgreSQL — <strong>no distributed Saga or two-phase commit needed yet</strong>.</p>

<p>Richards &amp; Ford emphasize three core structural traits that make Service-Based Architecture uniquely adaptable. First, <strong>domain partitioning with familiar internal structure</strong>: each coarse-grained service represents a broad business domain (not a single table) and internally stays organized as a clean layered or modular application. Second, <strong>flexible topology variants</strong>: the API/reverse-proxy layer is <em>optional</em> (clients or separate domain UIs can either route through a thin proxy or talk straight to domain services), you can run one unified UI or multiple domain UIs, and you can start with one logically partitioned database and later split just <em>one</em> hot domain’s tables (such as <code>tel_readings</code>) into its own database while the remaining three still share PostgreSQL. Third, watch out for <strong>shared-library coupling</strong>: because coarse services often start in the same language and repository, teams are tempted to put shared domain models, ORM entities, or business helpers into a common library — any breaking edit to that shared library then forces coordinated rebuilds and lockstep deployments across every service, silently erasing independent deployability.</p>

<h3>2. How Service-Based Architecture differs from Enterprise SOA (SWD392 Ch.16)</h3>
<p>Students who took <strong>SWD392 Chapter 16</strong> often hear "Service-Based Architecture" and immediately think: <em>"Wait — isn’t that just SOA (Service-Oriented Architecture) with a shorter name?"</em> No — and confusing the two in a backend or architect interview is a classic red flag.</p>

<p>Think of <strong>Enterprise SOA (mid-2000s)</strong> as a <strong>giant corporate hospital with a central dispatch switchboard (the Enterprise Service Bus — ESB)</strong>. Every department must route every phone call through that central switchboard. The switchboard doesn’t just connect calls: it translates medical forms between heavy XML formats (SOAP/WSDL), decides multi-step treatment sequences (BPEL orchestration), enforces corporate rules, and routes requests across four technical service tiers (Application, Business, Enterprise, and Infrastructure Services). Within a few years, that central ESB becomes a massive single point of failure, a bottleneck owned by a specialized middleware team, and a nightmare to change.</p>

<p><strong>Modern Service-Based Architecture</strong> throws away the heavyweight ESB completely. It replaces central choreography/orchestration middleware with a <strong>dumb, thin reverse proxy</strong> (<code>nginx</code>, ALB, or a lightweight gateway) and replaces technical service taxonomies with <strong>coarse-grained business domain services</strong> speaking plain HTTP/JSON (or simple messaging when needed).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Enterprise SOA<br>(SWD392 Ch.16)</span><span class="lz-t">Heavy ESB in the middle</span><span class="lz-d">Client → SOAP/XML → <strong>Central ESB</strong> (routing + XML transformation + BPEL workflow orchestration + business rules) → layered technical services → shared enterprise DBs.</span></div>
  <div class="lz-step"><span class="lz-k">Why SOA<br>hurt teams</span><span class="lz-t">Centralized coupling bottleneck</span><span class="lz-d">Changing one business flow meant waiting for the central ESB team to edit XML mappings and redeploy shared middleware — slowing down every department at once.</span></div>
  <div class="lz-step"><span class="lz-k">Service-Based<br>(Lesson 4.1)</span><span class="lz-t">Thin proxy + domain services</span><span class="lz-d">Client → HTTP/JSON → <strong>Thin Reverse Proxy</strong> (path routing + auth only) → 1 coarse-grained domain service (owns its logic) → governed shared relational DB.</span></div>
  <div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Distributed benefits, low tax</span><span class="lz-d">Teams deploy their domain service independently without waiting on a central middleware squad, while keeping relational SQL simplicity.</span></div>
</div>

<p>Compare all four architectural positions side by side on a consistent qualitative scale (Low → Very High for core architectural characteristics; we will score every style systematically with 1–5 star ratings in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>):</p>

<table>
<thead>
  <tr>
    <th>Dimension</th>
    <th>Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2</a>)</th>
    <th>Service-Based (4.1)</th>
    <th>Enterprise SOA (SWD392 Ch.16)</th>
    <th>Microservices (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2</a>)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Deployable units</strong></td>
    <td>1 process</td>
    <td>Few (4–12 coarse domain services)</td>
    <td>Many technical services + central ESB</td>
    <td>Many fine-grained bounded services</td>
  </tr>
  <tr>
    <td><strong>Central middleware</strong></td>
    <td>None (in-process calls/events)</td>
    <td>Optional thin reverse proxy / API layer (no business logic)</td>
    <td>Heavy ESB (routing, transformation, orchestration)</td>
    <td>Smart endpoints, dumb pipes (Gateway + Broker)</td>
  </tr>
  <tr>
    <td><strong>Database topology</strong></td>
    <td>1 DB, strict module table ownership</td>
    <td>1 shared DB (logical schemas/ownership + views) or few domain DBs</td>
    <td>Shared enterprise DBs + legacy mainframes</td>
    <td>Strictly 1 database per service (isolated)</td>
  </tr>
  <tr>
    <td><strong>Transactions</strong></td>
    <td>Local ACID</td>
    <td>Mostly local ACID (few distributed flows)</td>
    <td>ESB-coordinated / WS-AtomicTransaction</td>
    <td>Eventual consistency, Outbox &amp; Saga (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Ch.9</a>)</td>
  </tr>
  <tr>
    <td><strong>Deployability</strong></td>
    <td>Low–Medium (redeploy whole app each release)</td>
    <td>High (deploy each coarse domain service independently)</td>
    <td>Low (coordinated releases through central ESB)</td>
    <td>Very High (small autonomous units; needs mature CI/CD)</td>
  </tr>
  <tr>
    <td><strong>Elasticity / Scalability</strong></td>
    <td>Low (must scale entire process together)</td>
    <td>Medium–High (scale coarse services independently; bounded by shared DB)</td>
    <td>Low–Medium (central ESB limits scaling)</td>
    <td>Very High (fine-grained scaling including data tier)</td>
  </tr>
  <tr>
    <td><strong>Testability</strong></td>
    <td>High (single process, simple integration tests)</td>
    <td>High (coarse domain scope + local DB, few network hops)</td>
    <td>Low (heavy ESB/XML end-to-end harnesses)</td>
    <td>Medium (easy unit tests, complex contract &amp; end-to-end tests)</td>
  </tr>
  <tr>
    <td><strong>Fault isolation</strong></td>
    <td>Low (1 OOM kills whole process)</td>
    <td>High across domains (1 service crash stays local)</td>
    <td>Medium (ESB outage kills everything)</td>
    <td>Very High (tiny blast radius per service)</td>
  </tr>
  <tr>
    <td><strong>Shared libraries &amp; code coupling</strong></td>
    <td>In-process shared kernel / internal modules</td>
    <td>High risk if shared libraries hold domain models/ORM entities — keep shared code thin &amp; versioned</td>
    <td>Canonical enterprise schemas &amp; shared ESB contracts</td>
    <td>Minimal shared libraries; prefer duplication or versioned contracts</td>
  </tr>
  <tr>
    <td><strong>Operational cost</strong></td>
    <td>Lowest (1 container, 1 CI/CD)</td>
    <td>Moderate (4–12 containers, 1 DB to back up)</td>
    <td>Very High (proprietary ESB licensing &amp; team)</td>
    <td>High (many DBs, service discovery, tracing, SRE)</td>
  </tr>
  <tr>
    <td><strong>Primary risk</strong></td>
    <td>Code/table coupling inside process</td>
    <td>Shared-table schema coupling, shared-library coupling &amp; DB pool saturation</td>
    <td>ESB bottleneck &amp; heavy protocol overhead</td>
    <td>Distributed monolith, latency, data inconsistency</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Rebuilding an ESB in disguise, coupling through shared libraries, or shipping a Distributed Monolith.</strong> Three subtle mistakes ruin Service-Based Architecture. First, stuffing business orchestration, payload remapping, and database lookups into your API Gateway recreates the exact ESB bottleneck you escaped from Enterprise SOA (we will examine gateway responsibilities in depth in the upcoming <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">API Gateway 0.1</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Lesson 10.2</a>). Second, bundling shared domain entities, Prisma/JPA models, or business rules into a common internal package (<code>@labflow/shared-domain</code>) couples all services to one release cycle — restrict shared libraries strictly to thin, versioned cross-cutting utilities (logging, auth parsing). Third, letting <code>telemetry-service</code> directly <code>import</code> source files from <code>booking-service</code> or requiring all 4 services to deploy in lockstep turns your system into a <strong>Distributed Monolith</strong>: you pay network latency and multi-container overhead without getting independent deployments. Demo 2’s fitness check explicitly blocks cross-service source imports.</p></div>

<h3>3. Survival rules for a shared database: logical ownership, Expand-and-Contract, pool budgets, and security</h3>
<p>Sharing one relational database is the superpower of Service-Based Architecture — it saves you from building Sagas, distributed joins, and multiple database backups on day one. It is also its <strong>number-one failure mode</strong>. Without written and automated guardrails, four services sharing one PostgreSQL database rapidly degenerate into a tangled mess where nobody dares to alter a single table. To make Service-Based succeed in production, enforce four non-negotiable rules:</p>

<h4>Rule 1: Strict logical table ownership (one writer per table)</h4>
<p>Even inside one physical PostgreSQL database, every table belongs to <strong>exactly one owner service</strong> — either via table prefixes (<code>bk_*</code>, <code>inv_*</code>, <code>tel_*</code>, <code>ai_*</code>) or separate PostgreSQL schemas (<code>booking.*</code>, <code>inventory.*</code>, <code>telemetry.*</code>, <code>ai.*</code>). Only the owner service is allowed to execute <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, or DDL migrations on its tables. Keep the set of truly shared reference tables as tiny and stable as possible (in LabFlow AI, only <code>shared_lab_rooms</code> — owned by <code>booking-service</code>, read-only for the other three via a compatibility view).</p>

<h4>Rule 2: Evolve shared tables with Expand-and-Contract (zero breaking DDL)</h4>
<p><strong>What if… <code>booking-service</code> decides to rename <code>shared_lab_rooms.room_code</code> to <code>lab_code</code> using a direct <code>ALTER TABLE ... RENAME COLUMN</code>?</strong> The moment that migration runs, <code>telemetry-service v1.0</code> and <code>ai-assistant-service v1.0</code> — which are running in independent containers and were <em>not</em> deployed at the exact same second — immediately explode! Demo 1 reproduces that exact crash live using SQLite as a zero-setup local stand-in for PostgreSQL, so SQLite prints <code>no such column: room_code</code> (on PostgreSQL the error text is <code>column "room_code" does not exist</code>, but the failure mechanism is identical).</p>

<p>The battle-tested fix is the <strong>Expand-and-Contract</strong> (also called <em>Parallel Change</em>) pattern across four safe phases:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1<br>Expand</span><span class="lz-t">Add new column + view</span><span class="lz-d">Run additive DDL only: <code>ADD COLUMN lab_code</code>, backfill existing rows, and keep <code>room_code</code> (or expose <code>v_lab_rooms_v1</code>) alive. Zero old services break.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2<br>Dual-Write</span><span class="lz-t">Keep both columns synced</span><span class="lz-d">Deploy <code>booking-service v2.0</code> writing both <code>room_code</code> and <code>lab_code</code> (or using a DB trigger/generated expression) while reading <code>lab_code</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3<br>Migrate Readers</span><span class="lz-t">Upgrade sibling services</span><span class="lz-d">On their own schedules, <code>telemetry-service</code>, <code>inventory-service</code>, and <code>ai-assistant-service</code> switch to reading <code>lab_code</code> (or stay decoupled behind <code>v_lab_rooms_v1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4<br>Contract</span><span class="lz-t">Drop old column safely</span><span class="lz-d">Only after telemetry/logs confirm zero active queries reference <code>room_code</code> across all running containers do you drop the obsolete column in a later release.</span></div>
</div>

<p>Here is the exact Phase 1 migration file (<code>chay/swarch-4-1-service-based/services-clean/booking-service/migrations/V002__expand_room_code.sql</code>) that runs cleanly in Demo 1 and passes Demo 2’s static auditor. Note that this runnable demo file uses <strong>SQLite syntax</strong> (<code>CREATE VIEW IF NOT EXISTS</code> is supported by SQLite, not by PostgreSQL):</p>
<pre><code class="language-sql"><span class="tok-comment">-- Runnable demo version using SQLite (Phase 1: Expand)</span>
<span class="tok-comment">-- Never RENAME or DROP columns on shared_lab_rooms while older services still read room_code.</span>
<span class="tok-keyword">ALTER TABLE</span> shared_lab_rooms <span class="tok-keyword">ADD COLUMN</span> lab_code TEXT;
<span class="tok-keyword">UPDATE</span> shared_lab_rooms <span class="tok-keyword">SET</span> lab_code = room_code <span class="tok-keyword">WHERE</span> lab_code <span class="tok-keyword">IS NULL</span>;

<span class="tok-keyword">CREATE VIEW IF NOT EXISTS</span> v_lab_rooms_v1 <span class="tok-keyword">AS</span>
<span class="tok-keyword">SELECT</span> id, COALESCE(room_code, lab_code) <span class="tok-keyword">AS</span> room_code, building, capacity
<span class="tok-keyword">FROM</span> shared_lab_rooms;</code></pre>

<p>When deploying the same Expand migration against production <strong>PostgreSQL</strong>, replace <code>CREATE VIEW IF NOT EXISTS</code> with PostgreSQL’s <code>CREATE OR REPLACE VIEW</code> (and <code>ADD COLUMN IF NOT EXISTS</code> for idempotency) <em>(illustrative PostgreSQL syntax — not executed in this sandbox)</em>:</p>
<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL production equivalent (illustrative — not executed in sandbox)</span>
<span class="tok-keyword">ALTER TABLE</span> shared_lab_rooms <span class="tok-keyword">ADD COLUMN IF NOT EXISTS</span> lab_code TEXT;
<span class="tok-keyword">UPDATE</span> shared_lab_rooms <span class="tok-keyword">SET</span> lab_code = room_code <span class="tok-keyword">WHERE</span> lab_code <span class="tok-keyword">IS NULL</span>;

<span class="tok-keyword">CREATE OR REPLACE VIEW</span> v_lab_rooms_v1 <span class="tok-keyword">AS</span>
<span class="tok-keyword">SELECT</span> id, COALESCE(room_code, lab_code) <span class="tok-keyword">AS</span> room_code, building, capacity
<span class="tok-keyword">FROM</span> shared_lab_rooms;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running destructive DDL (<code>RENAME COLUMN</code>, <code>DROP COLUMN</code>, incompatible type change) on a shared table.</strong> Even if you coordinate a "big bang" deploy of all 4 services at midnight, rolling restarts always leave a brief overlap window (for example, seconds to a minute depending on container startup and health-check settings) during which old and new containers coexist against the same database. During that overlap window, any destructive column rename turns into a 500 storm. Treat shared tables like public HTTP APIs: additive changes first, breaking removals only after every consumer has moved.</p></div>

<h4>Rule 3: Budget your shared database connection pool</h4>
<p><strong>What if… you move from 1 monolith (1 pool × 20 connections = 20) to 4 services, each autoscaled to 3 replicas with a default pool size of 15?</strong> Do the multiplication before exam week: <code>4 services × 3 replicas × 15 connections = 180 connections</code>. On a standard PostgreSQL instance with default <code>max_connections = 100</code>, the moment traffic spikes, PostgreSQL rejects new connections with <code>FATAL: sorry, too many clients already</code> — taking down <em>every</em> service simultaneously, completely defeating your fault isolation!</p>

<p>Make connection budgeting an explicit architectural formula enforced in CI (Demo 2 &amp; Demo 4): keep <code>sum(replicas × poolMax) ≤ 80% × dbMaxConnections</code> so at least 20% headroom remains for migrations, backups, and emergency admin sessions. In LabFlow AI Stage 2 (<code>services-clean/manifest.json</code>), tailoring pool sizes to actual workload (<code>booking: 2×10</code>, <code>inventory: 1×8</code>, <code>telemetry: 3×8</code>, <code>ai: 2×6</code>) totals <strong>64/100 connections</strong> — leaving 36 connections of safe headroom. Once your service count or replica count grows beyond that budget, place <strong>PgBouncer</strong> in <strong>transaction-pooling mode</strong> in front of PostgreSQL: PgBouncer multiplexes many application client connections onto a much smaller pool of real PostgreSQL backend connections (lending a real connection only for the duration of a single SQL transaction). Keep one caveat in mind: in transaction-pooling mode, consecutive queries outside a transaction may land on different backend connections, so classic session-level state (session <code>SET</code> parameters, temp tables, or legacy protocol-level prepared statements without explicit support) will not work reliably (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Scaling replicas horizontally without recalculating total database connections ("Connection Pool Storm").</strong> Developers often leave Prisma’s or HikariCP’s default pool size untouched in every service and bump replica counts in Docker Compose or Kubernetes before a big event. Remember: each new replica multiplies open idle connections against the <em>single</em> shared database. Always track <code>sum(replicas × poolMax)</code> as a CI fitness gate (Demo 2 &amp; Demo 4).</p></div>

<h4>Rule 4: Security — least-privilege database roles (Attacker’s perspective)</h4>
<div class="callout danger">
<p><strong>Attacker’s view — Shared Database Superuser Abuse &amp; Internal Gateway Bypass:</strong></p>
<ul>
  <li><strong>Threat 1 (Blast-radius escalation via shared DB credentials):</strong> If all four services paste the exact same superuser <code>DATABASE_URL</code> (e.g., <code>postgres://postgres:...</code>), an attacker who exploits a single vulnerability in <code>ai-assistant-service</code> — the service most exposed to untrusted user prompts and uploaded PDFs — instantly gains full read/write/drop privileges over <code>bk_bookings</code>, <code>inv_equipment</code>, and user accounts. Process isolation becomes meaningless at the data layer.</li>
  <li><strong>Threat 2 (Bypassing domain validation via direct table writes):</strong> A rushed developer (or compromised worker) inside <code>telemetry-service</code> runs <code>UPDATE bk_bookings SET status = &#39;LOCKED&#39;</code> directly instead of calling <code>booking-service</code>’s API — silently bypassing authorization checks, conflict validation, and audit logs.</li>
  <li><strong>Defense in depth:</strong> Create a dedicated PostgreSQL role per service with <strong>least-privilege grants</strong> (write access strictly to its own schema/tables, read-only <code>SELECT</code> on compatibility views like <code>v_lab_rooms_v1</code>), lock down default <code>PUBLIC</code> privileges and future tables via <code>ALTER DEFAULT PRIVILEGES</code>, and enforce static SQL ownership checks in CI (Demo 2 &amp; Demo 4).</li>
</ul>
</div>

<p><strong>Important PostgreSQL nuance on default privileges:</strong> By default, a newly created PostgreSQL role starts with <em>zero</em> privileges on tables owned by other roles — so <code>REVOKE ALL ON ... FROM telemetry_app</code> only removes permissions if they were previously granted to <code>telemetry_app</code> (or inherited via the special <code>PUBLIC</code> pseudo-role). To truly lock down a shared database, first revoke broad access from <code>PUBLIC</code> on existing schemas/tables, then configure <code>ALTER DEFAULT PRIVILEGES</code> for each table-owner role so <em>future</em> tables created by migrations never accidentally become readable or writable by sibling services. <em>(Illustrative PostgreSQL role isolation snippet — not executed in this sandbox because PostgreSQL server is not started here; the same write-ownership policy is statically audited on real files in Demos 2–4.)</em></p>
<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL role hardening (enforce ownership at the DB engine level)</span>
<span class="tok-keyword">CREATE ROLE</span> booking_app LOGIN PASSWORD <span class="tok-string">&#39;replace-via-secret-manager&#39;</span>;
<span class="tok-keyword">CREATE ROLE</span> telemetry_app LOGIN PASSWORD <span class="tok-string">&#39;replace-via-secret-manager&#39;</span>;

<span class="tok-comment">-- 1. Lock down PUBLIC defaults and future tables created by booking_app</span>
<span class="tok-keyword">REVOKE ALL ON</span> bk_bookings, inv_equipment, shared_lab_rooms <span class="tok-keyword">FROM</span> PUBLIC;
<span class="tok-keyword">ALTER DEFAULT PRIVILEGES FOR ROLE</span> booking_app <span class="tok-keyword">REVOKE ALL ON TABLES FROM</span> PUBLIC;

<span class="tok-comment">-- 2. booking_app owns bk_bookings and shared_lab_rooms</span>
<span class="tok-keyword">GRANT SELECT, INSERT, UPDATE, DELETE ON</span> bk_bookings, shared_lab_rooms <span class="tok-keyword">TO</span> booking_app;

<span class="tok-comment">-- 3. telemetry_app starts with no rights on other tables; REVOKE is only needed</span>
<span class="tok-comment">--    when tightening a pre-existing role. Grant only what telemetry_app needs:</span>
<span class="tok-keyword">REVOKE ALL ON</span> bk_bookings, inv_equipment, shared_lab_rooms <span class="tok-keyword">FROM</span> telemetry_app;
<span class="tok-keyword">GRANT SELECT, INSERT ON</span> tel_readings <span class="tok-keyword">TO</span> telemetry_app;
<span class="tok-keyword">GRANT SELECT ON</span> v_lab_rooms_v1 <span class="tok-keyword">TO</span> telemetry_app;</code></pre>

<h3>4. When Service-Based is "good enough" — real-world evidence, cuongthai.com perspective, and ADR-0024</h3>
<p>The biggest myth in modern backend engineering is that every growing system must graduate from a monolith straight into dozens of microservices. In reality, <strong>for a huge number of real products, Service-Based Architecture is not a temporary compromise — it is the optimal long-term architecture</strong>.</p>

<p>Public engineering postmortems and architecture write-ups confirm the real cost of over-fragmentation — explaining why teams step back from overly fine-grained microservices toward coarser units or even back to a monolith:</p>
<ul>
  <li><strong>Segment (2018 — <em>"Goodbye Microservices"</em>):</strong> Segment’s engineering team publicly documented how splitting a small team across over a hundred destination microservices and repositories caused operational overhead and shared-library maintenance to overwhelm product velocity — leading them to consolidate those microservices back into a <strong>single service (returning to a monolith)</strong>. Note carefully: Segment is strong evidence that excessive fragmentation hurts velocity, <em>not</em> evidence specifically for stopping at 4–12 services.</li>
  <li><strong>Shopify (2019 — <em>"Deconstructing the Monolith"</em>):</strong> Shopify showed that enforcing clean domain boundaries inside a large modular codebase maximizes developer productivity far better than rushing into network-separated microservices before organizational scale demands it.</li>
  <li><strong>Amazon Prime Video (2023):</strong> Prime Video’s engineering team published a case study moving one specific audio/video quality-monitoring workflow from distributed serverless/microservice steps into a consolidated single process and reported reducing infrastructure costs by over 90% for that specific workflow. (As always in architecture, do <em>not</em> over-generalize this into "microservices are always expensive" — it simply proves that unnecessary network hops and fine-grained splits carry a real cost when a coarser unit already fits.)</li>
</ul>

<div class="note-ct">
<p><strong>Real-world check on cuongthai.com:</strong> Today, <strong>cuongthai.com</strong> runs Cloudflare (DNS + proxy) → <code>nginx</code> → Docker Compose on <strong>one 6 GB RAM VPS</strong> (Next.js frontend, one Express + TypeScript backend, PostgreSQL via Prisma, Redis, media on Cloudflare R2, with Docker images built on a 12-core / 31 GB home machine before the VPS pulls and swaps containers). For a solo developer on one VPS, staying monolithic is the right decision — splitting into 4 backend containers today would burn precious RAM on 4 Node runtimes and 4 connection pools for zero team-autonomy gain. Yet three real production incidents from cuongthai.com illustrate the exact forces behind Service-Based Architecture:</p>
<ul>
  <li><strong>03/07/2026:</strong> Two overlapping push-triggered deploys raced each other and caused the feed to return HTTP <code>500</code> because the database schema lagged behind the new container image — a live preview of why shared-schema discipline (Expand-and-Contract and one ordered migration step) is mandatory long before you even split services.</li>
  <li><strong>18/08/2026:</strong> Building the backend image with the wrong Alpine/<code>musl</code> Dockerfile for a <code>glibc</code> Prisma engine caused an infinite restart loop and roughly <strong>7 minutes of <code>502</code> API downtime</strong> — showing how a single process has a 100% blast radius when one component fails to boot.</li>
  <li><strong>Cloudflare ~100–125 second request timeout (error 524):</strong> Long-running AI jobs cannot block a synchronous web request, which is why cuongthai.com pushes them to streaming or background execution — and why, if cuongthai.com ever grew to a multi-squad team with heavy AI workloads, extracting <code>ai-assistant-service</code> as a separate coarse-grained service would be the very first natural Service-Based step.</li>
</ul>
</div>

<p>Use this practical decision guide to judge when Service-Based is <strong>enough</strong> versus when to stay Monolithic or move to Microservices:</p>

<table>
<thead>
  <tr>
    <th>Decision Signal</th>
    <th>Stay Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2</a>)</th>
    <th>Stop at Service-Based (4.1 — Sweet Spot)</th>
    <th>Move to Microservices (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2</a>)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Team size &amp; structure</strong><br><em>(pedagogical convention, context-dependent)</em></td>
    <td>1–8 devs (1 squad, e.g., SWP391/SEP490 or early startup)</td>
    <td>10–35 devs (2–4 domain squads)</td>
    <td>40+ devs (many autonomous squads + dedicated Platform/SRE)</td>
  </tr>
  <tr>
    <td><strong>Scaling &amp; crash profile</strong></td>
    <td>Uniform traffic; rare heavy spikes</td>
    <td>1–3 domains have spiky load or heavy RAM/timeout risk (IoT, AI, media)</td>
    <td>Fine-grained independent scaling and strict isolation per bounded context</td>
  </tr>
  <tr>
    <td><strong>Data &amp; transactions</strong></td>
    <td>Relational ACID across modules; simple SQL joins/reports</td>
    <td>Still want relational ACID + simple backup/restore on 1 DB cluster</td>
    <td>Need polyglot DBs, massive write sharding, or strict data residency per service</td>
  </tr>
  <tr>
    <td><strong>Ops &amp; budget reality</strong></td>
    <td>1 VPS (e.g., 6 GB RAM); no dedicated DevOps</td>
    <td>Modest cloud/VPS budget; 1 PostgreSQL + Docker Compose / light orchestrator</td>
    <td>Budget for multi-DB clusters, Kafka, distributed tracing, Saga/Outbox engineering</td>
  </tr>
</tbody>
</table>

<p><strong>What if… your 4-student SWP391 or SEP490 graduation team wants to deploy 4 separate Node.js/Spring Boot services on a single 6 GB VPS "to look impressive on the CV"?</strong> Stop and evaluate the trade-off honestly. Four JVM Spring Boot containers plus PostgreSQL, Redis, Next.js, and nginx on 6 GB RAM will almost certainly trigger Linux OOM kills (<code>exit 137</code>), while you spend half your semester debugging Docker networking instead of domain features. The senior-level move for a capstone is: <strong>implement Stage 1 cleanly as a Modular Monolith</strong> (so it runs reliably on 1 VPS), and <strong>document Stage 2’s Service-Based transition plan with measurable triggers in an ADR</strong> — just like <code>ADR-0024</code> below (stored at <code>chay/swarch-4-1-service-based/ADR-0024-service-based-stage2.md</code>, continuing directly from <code>ADR-0023</code> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a>). We will revisit cross-style scoring across all styles in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a> and the upcoming <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">System Design 12.3</a>.</p>

<pre><code class="language-text"># ADR-0024: Keep Modular Monolith in Stage 1, Adopt 4-Service Service-Based Architecture in Stage 2
- Status: Accepted (Conditional Trigger) | Date: 2026-12-06 | Extends: ADR-0023

## Context
Stage 1 (1 campus, 4–5 devs, 1 VPS 6 GB RAM) fits a Modular Monolith cleanly.
Stage 2 (multi-faculty rollout, 15–30 devs, 3–4 squads — pedagogical project sizing) introduces:
1. Asymmetric load &amp; crash blast radius (telemetry spikes; AI PDF/LLM jobs risk OOM &amp; 100–125 s timeouts).
2. Release cadence mismatch (booking rules change weekly; inventory stays stable for months).
3. No dedicated SRE squad yet to operate separate DB clusters, Kafka, and distributed sagas.

## Decision
1. Stay Modular Monolith while team &lt;= 8 devs and 1 VPS suffices.
2. In Stage 2, split into 4 coarse-grained services behind thin nginx sharing 1 PostgreSQL cluster:
   booking-service (bk_*, shared_lab_rooms), inventory-service (inv_*),
   telemetry-service (tel_*), ai-assistant-service (ai_*).
3. Mandatory guardrails:
   - Per-service PostgreSQL roles (least-privilege writes).
   - Expand-and-Contract + compatibility view (v_lab_rooms_v1) for shared_lab_rooms.
   - Connection pool budget sum(replicas * poolMax) &lt;= 80% of max_connections.
   - Automated CI fitness checks on every PR.

## Consequences
+ Independent deploy/scale/fault isolation for booking, inventory, telemetry, and AI.
+ Keeps single-DB ACID transactions and simple backup/restore.
- Shared-table changes require Expand-and-Contract discipline; DB remains shared contention point.

## Revisit Triggers (illustrative thresholds for splitting specific services in Lesson 4.2)
1. Shared PostgreSQL CPU/IOPS stays &gt; 75% during exam weeks for 2+ months due to tel_readings writes.
2. &gt; 4 squads (&gt; 35 devs, pedagogical threshold) block each other weekly coordinating shared-table migrations.
3. One service requires a dedicated storage engine (e.g., time-series DB) or strict data isolation.</code></pre>

<h3>5. Hands-on walkthrough on your machine (Node.js/TypeScript + OpenJDK 21 + Spring Boot counterpart)</h3>
<p>Every concept above is wired into runnable code inside <code>chay/swarch-4-1-service-based/</code>. All outputs below were captured on the authoring machine (<code>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</code> — timings and OS process IDs will differ on your machine). If you run on <strong>Node 22 LTS</strong>, native <code>.ts</code> execution works out of the box from <strong>Node 22.18+</strong> (on earlier 22.x releases, add <code>--experimental-strip-types</code>); <code>node:sqlite</code> requires <strong>Node 22.13+</strong>.</p>

<p><strong>Why Node.js + SQLite can simulate "4 services + shared PostgreSQL" locally:</strong> Rather than requiring Docker and a live PostgreSQL server on your laptop, Demo 1 spawns four real operating-system child processes (<code>node:child_process</code>) — each with its own memory space and <code>pid</code>, just like separate containers — all reading and writing one local SQLite file via Node’s built-in <code>node:sqlite</code> as a stand-in for a shared PostgreSQL cluster. Minor SQL dialect and error messages differ from PostgreSQL (for example, SQLite uses <code>CREATE VIEW IF NOT EXISTS</code> and reports <code>no such column: room_code</code>, whereas PostgreSQL uses <code>CREATE OR REPLACE VIEW</code> and reports <code>column "room_code" does not exist</code>), but the concurrency, fault-isolation, and breaking-migration mechanics are identical.</p>

<h4>Demo 1: Four independent OS processes sharing one SQLite database (Fault isolation, Breaking vs Expand-and-Contract, Pool budget)</h4>
<p><code>01-service-based-runtime.ts</code> spawns the four separate service workers (<code>services-clean/booking-service/worker.ts</code>, <code>inventory-service/worker.ts</code>, <code>telemetry-service/worker.ts</code>, <code>ai-assistant-service/worker.ts</code>) as real child OS processes — each with its own <code>pid</code> — talking to one shared database file in <strong>WAL (Write-Ahead Logging)</strong> mode (a SQLite journaling mode that lets multiple OS processes read and write the same file concurrently without blocking readers on every write). Before reading the output, note two status labels: <strong><code>exitCode=137</code></strong> means <code>128 + 9 (SIGKILL)</code>, the standard exit code when a container’s Linux OOM killer forcibly terminates a process; <strong><code>consistency=SINGLE_DB_ACID_TX</code></strong> means <code>booking-service</code> committed its write inside one local ACID transaction on the shared database with no distributed Saga needed. Notice three results in the real run below: (1) when <code>ai-assistant-service</code> crashes with simulated OOM <code>exitCode=137</code>, <code>booking-service</code> still responds <code>200 OK</code> in its own process; (2) a direct <code>RENAME COLUMN</code> crashes <code>telemetry-service v1.0</code> with SQLite’s <code>no such column: room_code</code> (equivalent to PostgreSQL’s <code>column "room_code" does not exist</code>), whereas applying <code>V002__expand_room_code.sql</code> lets v1.0 (via <code>v_lab_rooms_v1</code>) and v2.0 (via <code>lab_code</code>) coexist with zero downtime; (3) uncontrolled replicas hit <code>180/100</code> (overload) while the governed manifest stays safely at <code>64/100</code>.</p>

<pre><code class="language-bash">node chay/swarch-4-1-service-based/01-service-based-runtime.ts</code></pre>
<div class="out">=== DEMO 1: LABFLOW AI SERVICE-BASED RUNTIME (4 INDEPENDENT PROCESSES, 1 SHARED DB) ===

--- Flow A: Independent Processes &amp; Fault Isolation ---
booking-service   -&gt; status=201 bookingId=BK-401 consistency=SINGLE_DB_ACID_TX pid=38528
inventory-service -&gt; status=200 equipmentId=OSC-200 remainingQty=4 pid=38529
ai-assistant-svc  -&gt; status=503 exitCode=137 (simulated OOM crash)
booking-after-crash -&gt; status=200 ok=true pid=38531
faultIsolation=PASS distinctWorkerProcessesObserved=3

--- Flow B: Shared-Table Breaking Migration vs Expand-and-Contract ---
[BREAKING RENAME] telemetry-service v1.0 -&gt; status=500 error="no such column: room_code"
[EXPAND-CONTRACT] telemetry-service v1.0 (via v_lab_rooms_v1) -&gt; status=200 room=AL-R301 tempC=27.4
[EXPAND-CONTRACT] booking-service   v2.0 (via lab_code)       -&gt; status=201 bookingId=BK-402 version=2.0.0
[EXPAND-CONTRACT] ai-assistant-svc  v2.0 (async queue)        -&gt; status=202 jobId=AI-902 mode=ASYNC_JOB_AVOID_CLOUDFLARE_524

--- Flow C: Shared Database Connection Pool Budget ---
[UNCONTROLLED (services-bad)] total=180/100 (safeLimit=80, headroom=-80) verdict=OVERLOAD_TOO_MANY_CLIENTS
  breakdown: booking-service=3x15(45) | inventory-service=3x15(45) | telemetry-service=3x15(45) | ai-assistant-service=3x15(45)
[GOVERNED     (services-clean)] total=64/100 (safeLimit=80, headroom=36) verdict=SAFE
  breakdown: booking-service=2x10(20) | inventory-service=1x8(8) | telemetry-service=3x8(24) | ai-assistant-service=2x6(12)</div>

<h4>Demo 2: Automated CI Fitness Function — auditing table ownership, cross-service imports, shared DDL, and pool budget</h4>
<p>Architectural rules fail if enforced only by code review memory. <code>02-schema-ownership-auditor.ts</code> scans both <code>services-clean/</code> and <code>services-bad/</code> against all four Service-Based governance rules and prints exact file-level violations:</p>

<pre><code class="language-bash">node chay/swarch-4-1-service-based/02-schema-ownership-auditor.ts</code></pre>
<div class="out">[AUDIT services-clean] services=4 scannedFiles=5 pool=64/80 verdict=PASS (0 violations)
[AUDIT services-bad] services=4 scannedFiles=3 pool=180/80 verdict=FAIL (5 violations)
  - [CONNECTION_POOL_OVERCOMMIT] ALL_SERVICES (manifest.json): Sum(replicas * poolMax) = 180 exceeds safe threshold 80 (80% of max_connections=100)
  - [DESTRUCTIVE_MIGRATION_ON_SHARED_TABLE] booking-service (booking-service/migrations/V002__rename_room_code_breaking.sql): Destructive ALTER TABLE (ALTER TABLE shared_lab_rooms RENAME COLUMN) on shared table "shared_lab_rooms" violates Expand-and-Contract
  - [CROSS_SERVICE_CODE_IMPORT] telemetry-service (telemetry-service/bad-handler.ts): Direct source import "../booking-service/worker.ts" crosses into sibling service "booking-service"
  - [SHARED_TABLE_WRITE_VIOLATION] telemetry-service (telemetry-service/bad-handler.ts): Service "telemetry-service" writes to table "bk_bookings" owned by "booking-service"
  - [SHARED_TABLE_WRITE_VIOLATION] ai-assistant-service (ai-assistant-service/bad-cleanup.ts): Service "ai-assistant-service" writes to table "inv_equipment" owned by "inventory-service"</div>

<h4>Demo 3: Six automated CI gates using <code>node:test</code></h4>
<p>Wire the auditor, the multi-process runtime, and <code>ADR-0024</code> into <code>node:test</code> so every pull request fails automatically if anyone breaks shared-table compatibility or blows the connection pool budget (we will expand CI fitness functions systematically in <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>):</p>

<pre><code class="language-bash">node --test chay/swarch-4-1-service-based/03-service-based-fitness.test.ts</code></pre>
<div class="out">✔ Gate 1: services-clean passes all 4 Service-Based governance rules with 0 violations (1.645625ms)
✔ Gate 2: services-bad catches all 4 classic Service-Based anti-patterns (0.623875ms)
✔ Gate 3: runtime proves independent worker PIDs and fault isolation when AI service crashes (653.903667ms)
✔ Gate 4: runtime proves destructive RENAME breaks v1.0 while Expand-and-Contract keeps v1.0 + v2.0 green (0.139833ms)
✔ Gate 5: runtime flags uncontrolled pool overcommit and approves governed pool budget (0.15725ms)
✔ Gate 6: ADR-0024 exists with required MADR sections and measurable revisit triggers (0.200083ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 743.587333</div>

<h4>Demo 4: Spring Boot &amp; Java 21 counterpart (real JDK 21 guard + Spring Boot HikariCP/Flyway configuration)</h4>
<p>If your OJT project at FPT Software uses <strong>Java 21 + Spring Boot</strong>, the exact same Service-Based rules apply — except your connection pool is <strong>HikariCP</strong> (<code>spring.datasource.hikari.maximum-pool-size</code>, default 10) and your schema migrations run via <strong>Flyway</strong> or <strong>Liquibase</strong>. First, run the standalone JDK 21 guard (<code>04-JavaServiceSchemaGuard.java</code>, executed on the authoring machine with OpenJDK 21.0.9) to verify HikariCP budgets, destructive shared DDL, and unauthorized SQL writes across <code>services-clean/</code> and <code>services-bad/</code>:</p>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-4-1-service-based/04-JavaServiceSchemaGuard.java</code></pre>
<div class="out">[JAVA-GUARD services-clean] services=4 hikariTotal=64/80 verdict=PASS violations=0
[JAVA-GUARD services-bad] services=4 hikariTotal=180/80 verdict=FAIL violations=4
  - [HIKARI_POOL_OVERCOMMIT] ALL_SERVICES (application.yml): Total HikariCP pool=180 &gt; safeLimit=80 (max=100)
  - [DESTRUCTIVE_SHARED_MIGRATION] booking-service (booking-service/migrations/V002__rename_room_code_breaking.sql): Forbidden destructive DDL on shared table shared_lab_rooms
  - [UNAUTHORIZED_TABLE_WRITE] telemetry-service (telemetry-service/bad-handler.ts): telemetry-service writes to bk_bookings (owner: booking-service)
  - [UNAUTHORIZED_TABLE_WRITE] ai-assistant-service (ai-assistant-service/bad-cleanup.ts): ai-assistant-service writes to inv_equipment (owner: inventory-service)</div>

<p>In a real Spring Boot Service-Based deployment, each service gets its own <code>application.yml</code> with a dedicated DB user, an explicit HikariCP ceiling, and its own Flyway history table (so four services do not collide on a single <code>flyway_schema_history</code> table), sitting behind a thin <code>nginx</code> path router. <em>(Illustrative Spring Boot + nginx configuration — not executed in this sandbox because Spring Boot and nginx are not running here; the pool budget and SQL governance checks ran live in Demos 1–4 above.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># Illustrative only (not executed in sandbox) — telemetry-service/src/main/resources/application.yml</span>
spring:
  application:
    name: telemetry-service
  datasource:
    url: jdbc:postgresql://labflow-pg:5432/labflow?currentSchema=telemetry,shared
    username: telemetry_app          <span class="tok-comment"># Least-privilege role (no write to bk_* or inv_*)</span>
    password: &#36;{DB_TELEMETRY_PASS}
    hikari:
      maximum-pool-size: 8           <span class="tok-comment"># Budgeted: 3 replicas x 8 = 24 connections</span>
      connection-timeout: 3000
  flyway:
    schemas: telemetry
    table: flyway_history_telemetry  <span class="tok-comment"># Separate migration history per service</span>

<span class="tok-comment"># Thin reverse proxy routing (nginx — no business logic, pass correlation ID)</span>
<span class="tok-comment"># location /api/bookings/  { proxy_pass http://booking_svc:3001; }</span>
<span class="tok-comment"># location /api/inventory/ { proxy_pass http://inventory_svc:3002; }</span>
<span class="tok-comment"># location /api/telemetry/ { proxy_pass http://telemetry_svc:3003; }</span>
<span class="tok-comment"># location /api/ai/        { proxy_pass http://ai_svc:3004; }</span></code></pre>

<h3>6. How teams do this in production</h3>
<ul>
  <li><strong>Monorepo vs polyrepo for 4–8 services:</strong> Most mid-sized teams running Service-Based Architecture keep all 4–8 services inside <strong>one monorepo</strong> (<code>services/booking/</code>, <code>services/inventory/</code>, …) with separate Dockerfiles and independent CI/CD build pipelines triggered only when a service’s folder changes. That gives you atomic visibility over shared-table migrations without creating cross-service source imports (blocked by Demo 2).</li>
  <li><strong>Thin routing &amp; zero-downtime swaps:</strong> Put <code>nginx</code> (or a cloud ALB) in front using clean path prefixes (<a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx 9.5</a>) and attach a <code>X-Correlation-ID</code> header at the edge so every log line across all four services can be traced back to one user request (<a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Debugging 6.4</a>).</li>
  <li><strong>Lightweight Database Change Review:</strong> Any PR touching a table listed in <code>sharedTables</code> automatically requires approval from the owner squad plus a green Expand-and-Contract CI check — no two-week Enterprise Architecture Board bureaucracy, just a 5-minute automated + peer gate.</li>
  <li><strong>Negotiating with PMs and clients at outsourcing companies (e.g., FPT Software):</strong> Enterprise clients often ask for "Microservices" in an RFP because it sounds modern. A strong backend engineer/architect lays out a two-column cost table: Service-Based (4–6 coarse services, 1 managed PostgreSQL, faster delivery, lower cloud bill, clean upgrade path) vs full Microservices (15+ services, separate DBs, Kafka, Saga, SRE staffing). Showing a clear step-by-step migration path to move a hot service (like <code>telemetry-service</code>) onto its own dedicated database later (incremental migration techniques covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Lesson 10.4</a>) usually wins client trust immediately.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>Level 1 (Intern / OJT / Fresher): "How is Service-Based Architecture different from a Modular Monolith and from Microservices?"</strong>
    <ul>
      <li><em>Model answer:</em> A Modular Monolith is 1 deployable process with strict internal domain modules; Service-Based splits into a few (4–12) independently deployable coarse-grained domain services that still share one governed relational database; Microservices goes further by giving every fine-grained service its own private database and relying on asynchronous events/sagas for cross-service consistency.</li>
      <li><em>Follow-up "why" question:</em> "Why not jump straight from a monolith to microservices?" → Because splitting databases immediately forces you to solve distributed transactions (Saga/Outbox), distributed joins, multi-DB backups, and heavy observability — costs that often outweigh the benefits for small-to-medium teams without dedicated SRE/Platform support (as a rough pedagogical rule of thumb, teams with only a few squads).</li>
      <li><em>Common mistake:</em> Saying "Service-Based is just old SOA with SOAP/ESB" or claiming "shared database means no boundaries at all."</li>
    </ul>
  </li>
  <li><strong>Level 2 (1–2 years experience): "Four services share one PostgreSQL database. The Booking team wants to rename a column on a shared table with zero downtime. Walk me through how you do it."</strong>
    <ul>
      <li><em>Model answer:</em> Never run <code>RENAME COLUMN</code> directly because other services running older versions will immediately fail. Use <strong>Expand-and-Contract</strong>: (1) add the new column + backfill + keep a compatibility view; (2) deploy Booking v2 dual-writing both columns; (3) let sibling services migrate reads on their own schedule; (4) verify via query metrics/logs that zero queries read the old column, then drop it in a later migration.</li>
      <li><em>Follow-up "why" question:</em> "What if the table has 50 million rows — does your <code>UPDATE ... SET lab_code = room_code</code> lock the whole table?" → Yes, a single giant <code>UPDATE</code> holds locks and causes table bloat/MVCC pressure; in production, backfill in small throttled batches (e.g., 5,000 rows per transaction) while dual-writing new rows.</li>
      <li><em>Common mistake:</em> Answering "Just deploy all four services at the exact same time at 2 AM" (ignoring rolling-restart overlap and re-introducing deployment coupling).</li>
    </ul>
  </li>
  <li><strong>Level 3 (3+ years / Tech Lead): "Our 25-engineer company has one monolith where AI PDF jobs and IoT ingestion keep crashing and blocking weekly web releases. Leadership asks for 20 microservices. What do you propose?"</strong>
    <ul>
      <li><em>Model answer:</em> Push back with trade-offs rather than buzzwords. Propose extracting just <strong>2–4 coarse-grained services</strong> (Service-Based Architecture: e.g., web core, telemetry ingestion, AI worker) behind a thin reverse proxy, keeping our single PostgreSQL cluster initially with separate DB roles, Expand-and-Contract CI gates, and a budgeted HikariCP/PgBouncer pool. Define explicit, measurable ADR revisit triggers tailored to the system (for example, sustained DB CPU/IOPS saturation or multiple squads routinely blocked on shared migrations) before paying the Microservices database-per-service tax.</li>
      <li><em>Follow-up "why" question:</em> "How do you prevent those 4 services from rotting into a Distributed Monolith?" → Enforce four CI fitness gates: zero cross-service code imports, per-service least-privilege DB roles blocking cross-table writes, no destructive DDL on shared tables, and independent release pipelines.</li>
      <li><em>Common mistake:</em> Agreeing blindly to 20 microservices without checking SRE capacity, or refusing to split anything even though OOM crashes in AI jobs are hurting core checkout availability.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-4-1-service-based/01-service-based-runtime.ts</code> and verify that <code>booking-service</code>, <code>inventory-service</code>, and <code>booking-after-crash</code> report distinct OS <code>pid</code> values while <code>ai-assistant-svc</code> exits with code <code>137</code>.</li>
  <li>Run <code>node chay/swarch-4-1-service-based/02-schema-ownership-auditor.ts</code> and inspect all 5 violations caught inside <code>chay/swarch-4-1-service-based/services-bad/</code>.</li>
  <li><strong>Hands-on experiment:</strong> Temporarily edit <code>chay/swarch-4-1-service-based/services-clean/manifest.json</code> to bump <code>telemetry-service</code> from <code>replicas: 3</code> to <code>replicas: 6</code> (keeping <code>poolMax: 8</code>). Re-run <code>02-schema-ownership-auditor.ts</code> to see <code>CONNECTION_POOL_OVERCOMMIT</code> fire (<code>88/80</code>), then lower <code>poolMax</code> or restore <code>replicas: 3</code> so it returns to <code>PASS</code>.</li>
  <li>Run the full CI gate suite: <code>node --test chay/swarch-4-1-service-based/03-service-based-fitness.test.ts</code> and (if JDK 21 is installed) run <code>java chay/swarch-4-1-service-based/04-JavaServiceSchemaGuard.java</code>.</li>
</ol>
<p><strong>Done when:</strong> After restoring <code>services-clean/manifest.json</code>, <code>02-schema-ownership-auditor.ts</code> reports <code>[AUDIT services-clean] ... verdict=PASS (0 violations)</code> and <code>03-service-based-fitness.test.ts</code> passes all <strong>6/6 tests</strong> with <code>fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Service-Based Architecture</span><span class="v">A pragmatic distributed style with 4–12 coarse-grained domain services deployed independently and sharing one governed relational database.</span></div>
  <div class="kv"><span class="k">Coarse-Grained Domain Service</span><span class="v">A deployable service sized around a broad business domain (e.g., Booking, Telemetry) rather than a single tiny entity or CRUD table.</span></div>
  <div class="kv"><span class="k">Enterprise Service Bus (ESB)</span><span class="v">Central middleware in classic SOA (SWD392 Ch.16) that handled protocol conversion, routing, and workflow orchestration — intentionally omitted in Service-Based Architecture.</span></div>
  <div class="kv"><span class="k">Logical Schema Partitioning</span><span class="v">Dividing one physical database by table prefixes or schemas with one exclusive writer service per table and least-privilege DB roles.</span></div>
  <div class="kv"><span class="k">Expand-and-Contract</span><span class="v">A zero-downtime migration pattern: add new columns/views first, migrate services independently, and drop old columns only after all readers have upgraded.</span></div>
  <div class="kv"><span class="k">Connection Pool Budget</span><span class="v">Ensuring <code>sum(replicas × poolMax)</code> across all services stays safely below the shared database’s <code>max_connections</code> limit (typically ≤ 80%).</span></div>
  <div class="kv"><span class="k">Distributed Monolith</span><span class="v">An anti-pattern where services are deployed separately over a network yet remain tightly coupled in code or schema so they must always be deployed together.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Service-Based Architecture</strong> is the pragmatic middle ground: <strong>4–12 coarse-grained domain services</strong> (internally layered or modular) deployed independently behind an optional thin reverse proxy, sharing <strong>one governed relational database</strong> (or a few domain databases).</li>
  <li>Unlike classic <strong>Enterprise SOA (SWD392 Ch.16)</strong>, it removes the heavyweight <strong>ESB</strong> bottleneck and organizes services by business domain instead of technical layers.</li>
  <li>You gain <strong>fault isolation, independent scaling, high deployability, and separate release cadences</strong> while keeping single-database ACID transactions and low operational overhead — provided you also avoid <strong>shared-library coupling</strong>.</li>
  <li>A shared database stays healthy only with four guardrails: <strong>one writer per table</strong>, <strong>Expand-and-Contract</strong> for shared tables, <strong>connection pool budgeting</strong> (≤ 80% <code>max_connections</code>, or PgBouncer transaction pooling), and <strong>least-privilege DB roles</strong> (locking down <code>PUBLIC</code> and <code>ALTER DEFAULT PRIVILEGES</code>).</li>
  <li>For solo devs or small single-squad teams (like Stage 1 LabFlow or cuongthai.com on 1 VPS), stay on a <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Modular Monolith</a>; move to Service-Based when asymmetric load, crash blast radius, or multiple domain squads justify it — and only graduate to full <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Microservices (Lesson 4.2)</a> when database contention or org scale crosses measurable triggers in your ADR.</li>
  <li>Track your broader path on the <a href="/roadmap/software-architect">Software Architect Roadmap</a> and <a href="/roadmap/backend">Backend Roadmap</a>, and continue next to <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2 — Microservices</a>.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &amp; James Lewis — Microservices (2014)</span><span class="lc-sub">Classic reference defining bounded services and "smart endpoints, dumb pipes" — essential contrast for seeing where Service-Based stops before full Microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Real engineering story explaining why consolidating over a hundred fragmented microservices back into a single service (a monolith) restored developer velocity — a stark lesson against premature over-fragmentation.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">How Shopify prioritized clear domain boundaries before paying the network and database-splitting tax.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Amazon Prime Video Tech — Consolidating the Audio/Video Monitoring Service (2023)</span><span class="lc-sub">Case study showing the real cost of unnecessary fine-grained distribution on one monitoring workflow and why coarse sizing matters.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Architecture Center — Cloud Design Patterns</span><span class="lc-sub">Official catalog covering Gateway Routing, Bulkhead isolation, and incremental migration patterns used alongside Service-Based systems.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference for schemas, roles/GRANT privileges, views, and max_connections tuning when multiple services share PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (ADR) Community Hub</span><span class="lc-sub">Templates and MADR guidelines used for ADR-0024 documenting LabFlow AI’s Stage 1 → Stage 2 trigger rules.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for node:child_process, node:sqlite, and node:test used to run all four multi-process demos and CI gates in this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Các phong cách kiến trúc phân tán</span>
<h2>Kiến trúc dựa trên dịch vụ: lựa chọn trung dung thực dụng giữa nguyên khối và microservices</h2>
<p class="lead">Suốt Chương 3, bạn đã thấy một tiến trình triển khai duy nhất có thể đi xa tới đâu — từ phân tầng gọn gàng đến <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Modular Monolith (nguyên khối mô-đun)</a>, Microkernel và Đường ống (Pipeline). Thế nhưng các hệ thống thật rồi sẽ chạm một ngã rẽ rất đau đầu: một khối xử lý nặng bắt đầu sập hoặc ngốn sạch tài nguyên kéo theo cả ứng dụng web, hay ba nhóm lập trình viên cứ phải chờ nhau tới lượt phát hành, trong khi nhảy thẳng lên Microservices (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>) lại nhấn chìm cả đội trong CSDL phân tán, Saga và chi phí vận hành khổng lồ. <strong>Service-Based Architecture (Kiến trúc dựa trên dịch vụ)</strong> nằm đúng ở điểm cân bằng đó: một tập nhỏ các <strong>dịch vụ miền thô (coarse-grained domain services — thường từ 4 đến 12 dịch vụ)</strong> triển khai độc lập, cùng dùng chung <strong>một cơ sở dữ liệu quan hệ có kỷ luật chặt</strong>. Trong bài này, bạn sẽ hiểu kiến trúc này chạy thế nào, vì sao nó <em>không phải</em> Enterprise SOA cồng kềnh đã học ở SWD392 Chương 16, cách sống khoẻ với CSDL dùng chung mà không gây gián đoạn, và khi nào đây là điểm dừng đủ tốt — kiểm chứng bằng demo đa tiến trình chạy thật trên Node.js/TypeScript, bộ gác cổng JDK 21 và mẫu <code>ADR-0024</code> cho LabFlow AI.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Các kiểu kiến trúc</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd21-1">SWD392 3.L — Kiến trúc hướng dịch vụ (Gomaa Ch.16)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd22-1">SWD392 3.N — Case study Online Shopping (SOA)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Khối nguyên hay tách dịch vụ bằng số</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 — Pool trong app và PgBouncer</a>: danh mục các kiểu kiến trúc cơ bản, khái niệm giáo trình SOAP/WSDL/broker và cơ chế pool kết nối nền tảng. Bài này không giảng lại phần nhập môn đó — mà đi sâu vào <strong>Kiến trúc dựa trên dịch vụ hiện đại theo Richards &amp; Ford (2020), cách nó gọt bỏ nút thắt ESB của SOA cổ điển, kỷ luật quản trị CSDL dùng chung (quyền sở hữu bảng, Expand-and-Contract, ngân sách connection pool, phân quyền role tối thiểu) và chứng minh đa tiến trình chạy thật</strong> trên mô hình Giai đoạn 2 của <strong>LabFlow AI</strong>.</p></div>

<h3>1. Giải phẫu Kiến trúc Dựa trên Dịch vụ: vài dịch vụ thô dùng chung CSDL</h3>
<p>Hãy tưởng tượng một <strong>khu ẩm thực (food court) gồm 5 quầy bếp độc lập dùng chung một phòng kho lạnh tổng</strong>. Mỗi quầy — phở, cơm tấm, bánh mì, trà sữa, đồ nướng — có bếp nấu riêng, nhân viên riêng, máy thu ngân riêng và giờ đóng mở riêng. Nếu quầy trà sữa hỏng máy xay phải đóng cửa 20 phút để sửa, 4 quầy còn lại vẫn bán trưa bình thường, không mất một khách nào. Trong khi đó, cả 5 quầy đều lấy nguyên liệu từ cùng một phòng kho lạnh trung tâm đã được chia kệ có khoá rõ ràng: quầy nào chỉ nhập và sửa kệ của quầy đó, còn những thứ dùng chung (như đá viên, rau thơm) có nội quy chặt để không ai tự ý đổi tên hộp hay dọn mất mà chưa báo trước. Bạn có được sự độc lập khi vận hành <em>mà không phải</em> bỏ tiền xây 5 toà nhà riêng kèm 5 xe tải đông lạnh chở hàng qua lại.</p>

<p>Đó chính là <strong>Service-Based Architecture (Kiến trúc dựa trên dịch vụ)</strong> — phong cách mà Mark Richards &amp; Neal Ford trong cuốn <em>Fundamentals of Software Architecture</em> (2020) gọi là phiên bản lai thực dụng nhất của kiến trúc phân tán. Thay vì nhồi tất cả vào 1 khối nguyên khối hay xé vụn thành 50 microservice siêu nhỏ, bạn chia hệ thống thành khoảng <strong>4 đến 12 dịch vụ miền thô (coarse-grained domain services)</strong> — mỗi dịch vụ đủ lớn để ôm trọn một mảng nghiệp vụ, chạy như một tiến trình/container triển khai độc lập — cùng nối vào <strong>một CSDL quan hệ dùng chung</strong> (hoặc một vài CSDL phân vùng logic).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Tầng giao diện<br>(Client / UI)</span><span class="lz-v">Thường là một frontend thống nhất duy nhất (ví dụ 1 ứng dụng Next.js) hoặc vài UI tách theo nhóm người dùng/miền (Cổng sinh viên + Trang quản trị lab). Giữ 1 UI giúp tránh độ phức tạp của micro-frontend khi chưa cần.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Lớp API mỏng /<br>Reverse Proxy (Tuỳ chọn)</span><span class="lz-v">Bộ định tuyến nhẹ tuỳ chọn như <code>nginx</code> hoặc API gateway mỏng chỉ chuyển hướng theo tiền tố đường dẫn (<code>/api/bookings/*</code>, <code>/api/inventory/*</code>, <code>/api/telemetry/*</code>, <code>/api/ai/*</code>), kiểm tra token xác thực và giới hạn tần suất — <strong>tuyệt đối không nhét logic nghiệp vụ</strong>. Ở mô hình đơn giản hơn, UI thậm chí có thể gọi thẳng tới các dịch vụ miền mà không cần lớp API trung gian.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Các dịch vụ miền thô<br>(Coarse-Grained Services)</span><span class="lz-v">Từ 4 đến 12 tiến trình triển khai độc lập (Node.js/Express hoặc Spring Boot), được chia theo miền nghiệp vụ. Bên trong mỗi dịch vụ vẫn được tổ chức quen thuộc theo phân tầng (layered) hoặc mô-đun (routes, nghiệp vụ, truy cập dữ liệu). Mỗi dịch vụ co giãn, khởi động lại, phát hành theo nhịp riêng và cô lập sự cố bên trong tiến trình hệ điều hành của riêng nó.</span></div>
  <div class="lz-layer"><span class="lz-k">4. CSDL quan hệ dùng chung<br>(Có kỷ luật quản trị)</span><span class="lz-v">Thường là một cụm PostgreSQL phân vùng logic bằng tiền tố bảng hoặc schema riêng (<code>bk_*</code>, <code>inv_*</code>, <code>tel_*</code>, <code>ai_*</code>) — hoặc vài CSDL tách theo miền khi cần — cộng với một tập rất nhỏ bảng tham chiếu dùng chung có chủ (<code>shared_lab_rooms</code>), bảo vệ bằng role PostgreSQL riêng và quy trình migration Expand-and-Contract.</span></div>
</div>

<p>Để thấy rõ bằng dự án xuyên suốt khoá, hãy đưa <strong>LabFlow AI</strong> bước sang <strong>Giai đoạn 2</strong> — khi hệ thống Modular Monolith của 1 cơ sở trường từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> mở rộng sang nhiều khoa vào mùa thi thực hành cao điểm. Thay vì nhảy vọt lên 25 microservices kèm Kafka và hàng chục cụm CSDL riêng, đội thiết kế tách LabFlow AI thành <strong>4 dịch vụ miền thô</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">booking-service (sở hữu <code>bk_bookings</code> &amp; <code>shared_lab_rooms</code>)</div><div class="lz-nsub">Xử lý đặt phòng lab và luật ca thi. Quy chế các khoa thay đổi gần như hằng tuần nên dịch vụ này cần phát hành độc lập thường xuyên (2 bản sao/replica, <code>poolMax = 10</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">inventory-service (sở hữu <code>inv_equipment</code>, <code>inv_maintenance_logs</code>)</div><div class="lz-nsub">Quản lý máy hiện sóng, bộ kit mạch, quét mã QR và nhật ký bảo trì. Nhịp thay đổi rất ổn định, tải đều (1 bản sao, <code>poolMax = 8</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">telemetry-service (sở hữu <code>tel_readings</code>; chỉ đọc <code>v_lab_rooms_v1</code>)</div><div class="lz-nsub">Thu dữ liệu nhiệt độ/điện áp dồn dập từ cảm biến phòng lab. Có thể nhân ngang lên 3 bản sao riêng vào giờ thi mà không phải nhân bản mã đặt phòng hay kho thiết bị (<code>poolMax = 8</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">ai-assistant-service (sở hữu <code>ai_jobs</code>; chỉ đọc <code>v_lab_rooms_v1</code>)</div><div class="lz-nsub">Rút chữ từ tệp PDF và đẩy việc gọi LLM gợi ý chấm bài sang hàng đợi bất đồng bộ để không chạm ngưỡng cắt kết nối của proxy. Cô lập riêng tiến trình nên có chết hết RAM cũng không kéo sập phần đặt phòng (2 bản sao, <code>poolMax = 6</code>).</div></div></div>
</div>

<p><strong>Nếu… <code>ai-assistant-service</code> bất ngờ tràn RAM (<code>exit 137</code> — bằng <code>128 + 9 (SIGKILL)</code>, mã thoát chuẩn trên Linux khi bộ OOM killer của hệ điều hành buộc dừng tiến trình vượt trần bộ nhớ) khi đang rút chữ từ một tệp PDF hỏng nặng đúng giờ sinh viên điểm danh thi giữa kỳ thì sao?</strong> Trong một ứng dụng nguyên khối, cú sập đó giết luôn cả tiến trình Node.js hoặc JVM — toàn bộ sinh viên đang đặt phòng lập tức nhận lỗi <code>502 Bad Gateway</code>. Còn ở mô hình 4 dịch vụ này, chỉ duy nhất container <code>ai-assistant-service</code> khởi động lại; <code>booking-service</code>, <code>inventory-service</code> và <code>telemetry-service</code> vẫn trả <code>200 OK</code> bình thường vì chúng sống trong các tiến trình hệ điều hành khác nhau (chứng minh chạy thật ở Demo 1 bên dưới). Ngược lại, khi <code>booking-service</code> tạo lượt đặt phòng và kiểm tra xem máy hiện sóng còn không, nó vẫn dùng giao dịch ACID cục bộ gọn gàng ngay trên PostgreSQL — <strong>chưa cần đụng tới Saga phân tán hay giao thức chốt 2 pha phức tạp</strong>.</p>

<p>Richards &amp; Ford nhấn mạnh ba đặc điểm cốt lõi giúp Kiến trúc dựa trên dịch vụ linh hoạt vượt trội. Thứ nhất, <strong>chia dịch vụ theo miền nhưng giữ cấu trúc nội bộ quen thuộc</strong>: mỗi dịch vụ thô ôm trọn một miền nghiệp vụ lớn (không phải 1 bảng CRUD đơn lẻ) và bên trong vẫn có thể tổ chức theo phân tầng (layered) hoặc mô-đun sạch sẽ. Thứ hai, <strong>biến thể cấu trúc (topology variants) linh hoạt</strong>: lớp API/reverse proxy là <em>tuỳ chọn</em> (client hoặc các UI theo miền có thể đi qua proxy mỏng hoặc gọi thẳng vào từng dịch vụ miền), có thể giữ 1 UI chung hay tách nhiều UI theo miền, và có thể dùng 1 CSDL chung phân vùng logic rồi sau này tách riêng CSDL của <em>một vài</em> miền nóng (như <code>tel_readings</code>) khi thực sự cần trong khi các dịch vụ còn lại vẫn dùng chung PostgreSQL. Thứ ba, cần cảnh giác rủi ro <strong>mã dùng chung (shared library) gây ghép nối</strong>: vì các dịch vụ thô thường viết cùng ngôn ngữ và ở chung kho mã, đội ngũ rất dễ gom các model nghiệp vụ, thực thể ORM hay hàm xử lý chung vào một thư viện nội bộ — chỉ cần sửa phá vỡ một chút trong thư viện đó là kéo theo tất cả dịch vụ phải build lại và triển khai đồng bộ, âm thầm xoá sổ lợi thế phát hành độc lập.</p>

<h3>2. Service-Based khác gì với Enterprise SOA đã học ở SWD392 Ch.16?</h3>
<p>Nhiều sinh viên học xong <strong>SWD392 Chương 16</strong> vừa nghe tên "Service-Based Architecture" liền nghĩ ngay: <em>"Ủa, cái này chẳng phải là SOA (Service-Oriented Architecture — Kiến trúc hướng dịch vụ) viết gọn lại hay sao?"</em> Không hề — và đánh đồng hai khái niệm này trong buổi phỏng vấn backend hay kiến trúc là điểm trừ rất nặng.</p>

<p>Hãy liên tưởng <strong>Enterprise SOA (thời giữa thập niên 2000)</strong> như một <strong>bệnh viện đa khoa tập đoàn với một tổng đài điều phối khổng lồ ở giữa — Enterprise Service Bus (ESB — trục dịch vụ doanh nghiệp)</strong>. Mọi khoa phòng muốn nói chuyện với nhau đều bắt buộc gọi qua tổng đài này. Tổng đài không chỉ nối máy mà còn tự dịch hồ sơ qua lại bằng các khuôn XML cồng kềnh (SOAP/WSDL), tự nắm luôn kịch bản quy trình nhiều bước (điều phối BPEL), chạy luật nghiệp vụ tập trung và nối qua 4 tầng dịch vụ kỹ thuật (Application, Business, Enterprise, Infrastructure Services). Chỉ sau vài năm, chính cái ESB ở giữa trở thành điểm chết duy nhất, nút thắt cổ chai do một đội chuyên gia phần mềm trung gian độc quyền giữ chìa khoá, khiến mọi phòng ban đều chậm lại theo nó.</p>

<p><strong>Service-Based Architecture hiện đại</strong> vứt bỏ hoàn toàn lớp ESB nặng nề đó. Nó thay bộ điều phối trung tâm bằng một <strong>reverse proxy mỏng, "ngây thơ"</strong> (<code>nginx</code>, ALB hoặc gateway mỏng chỉ định tuyến đường dẫn) và thay các tầng dịch vụ kỹ thuật phức tạp bằng <strong>vài dịch vụ miền nghiệp vụ thô</strong> nói chuyện qua HTTP/JSON đơn giản (hoặc hàng đợi nhẹ khi cần).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Enterprise SOA<br>(SWD392 Ch.16)</span><span class="lz-t">ESB nặng nề ở chính giữa</span><span class="lz-d">Client → SOAP/XML → <strong>ESB trung tâm</strong> (định tuyến + chuyển đổi XML + điều phối quy trình BPEL + luật nghiệp vụ) → các tầng dịch vụ kỹ thuật → nhiều CSDL doanh nghiệp.</span></div>
  <div class="lz-step"><span class="lz-k">Vì sao SOA<br>làm chậm đội</span><span class="lz-t">Nút thắt ghép nối tập trung</span><span class="lz-d">Muốn sửa một luồng nghiệp vụ phải chờ đội vận hành ESB sửa cấu hình XML và triển khai lại lớp trung gian dùng chung — kéo chậm đồng loạt tất cả các phòng ban.</span></div>
  <div class="lz-step"><span class="lz-k">Service-Based<br>(Bài 4.1)</span><span class="lz-t">Proxy mỏng + dịch vụ miền</span><span class="lz-d">Client → HTTP/JSON → <strong>Reverse Proxy mỏng</strong> (chỉ định tuyến đường dẫn + xác thực) → 1 dịch vụ miền thô (tự giữ logic nghiệp vụ) → 1 CSDL quan hệ có kỷ luật.</span></div>
  <div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Lợi ích phân tán, chi phí thấp</span><span class="lz-d">Mỗi đội tự phát hành dịch vụ miền của mình mà không phải xếp hàng chờ đội middleware, trong khi vẫn giữ được sự đơn giản của SQL quan hệ.</span></div>
</div>

<p>Đặt cả 4 vị trí kiến trúc cạnh nhau trên cùng một thang đánh giá định tính (Thấp → Rất cao cho các thuộc tính cốt lõi; chúng ta sẽ chấm sao 1–5 chi tiết cho toàn bộ các phong cách ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>):</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí</th>
    <th>Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2</a>)</th>
    <th>Service-Based (4.1)</th>
    <th>Enterprise SOA (SWD392 Ch.16)</th>
    <th>Microservices (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2</a>)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Đơn vị triển khai</strong></td>
    <td>1 tiến trình duy nhất</td>
    <td>Ít (4–12 dịch vụ miền thô)</td>
    <td>Nhiều dịch vụ kỹ thuật + ESB trung tâm</td>
    <td>Nhiều dịch vụ nhỏ có ranh giới chặt</td>
  </tr>
  <tr>
    <td><strong>Lớp trung gian</strong></td>
    <td>Không (gọi hàm / sự kiện trong RAM)</td>
    <td>Reverse proxy / API layer mỏng tuỳ chọn (không chứa nghiệp vụ)</td>
    <td>ESB cồng kềnh (định tuyến, dịch giao thức, điều phối)</td>
    <td>Đầu cuối thông minh, đường ống đơn giản (Gateway + Broker)</td>
  </tr>
  <tr>
    <td><strong>Cơ sở dữ liệu</strong></td>
    <td>1 CSDL, chia quyền sở hữu bảng theo module</td>
    <td>1 CSDL dùng chung (phân vùng schema/bảng + View) hoặc vài CSDL tách miền</td>
    <td>CSDL doanh nghiệp dùng chung + hệ cũ (mainframe)</td>
    <td>Bắt buộc 1 CSDL riêng cho từng dịch vụ</td>
  </tr>
  <tr>
    <td><strong>Giao dịch (Transaction)</strong></td>
    <td>ACID cục bộ</td>
    <td>Phần lớn là ACID cục bộ (rất ít luồng phân tán)</td>
    <td>Điều phối qua ESB / WS-AtomicTransaction</td>
    <td>Nhất quán cuối cùng, Outbox &amp; Saga (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Ch.9</a>)</td>
  </tr>
  <tr>
    <td><strong>Độ dễ triển khai (Deployability)</strong></td>
    <td>Thấp–Trung bình (mỗi lần phát hành phải deploy cả ứng dụng)</td>
    <td>Cao (deploy độc lập từng dịch vụ miền thô)</td>
    <td>Thấp (phải phối hợp phát hành qua ESB trung tâm)</td>
    <td>Rất cao (đơn vị nhỏ tự chủ; cần CI/CD trưởng thành)</td>
  </tr>
  <tr>
    <td><strong>Độ co giãn (Elasticity)</strong></td>
    <td>Thấp (phải nhân bản toàn bộ tiến trình)</td>
    <td>Trung bình–Cao (scale riêng dịch vụ thô; bị giới hạn bởi CSDL chung)</td>
    <td>Thấp–Trung bình (nghẽn tại ESB trung tâm)</td>
    <td>Rất cao (co giãn cực mịn kể cả ở tầng dữ liệu)</td>
  </tr>
  <tr>
    <td><strong>Khả năng kiểm thử (Testability)</strong></td>
    <td>Cao (1 tiến trình, kiểm thử tích hợp đơn giản)</td>
    <td>Cao (phạm vi miền thô + CSDL cục bộ, ít bước qua mạng)</td>
    <td>Thấp (kiểm thử đầu-cuối qua ESB/XML nặng nề)</td>
    <td>Trung bình (unit test dễ, nhưng contract test &amp; đầu-cuối phức tạp)</td>
  </tr>
  <tr>
    <td><strong>Cô lập lỗi (Fault isolation)</strong></td>
    <td>Thấp (1 lỗi hết RAM chết cả tiến trình)</td>
    <td>Cao theo miền (1 dịch vụ sập không kéo dịch vụ khác)</td>
    <td>Trung bình (ESB chết là cả hệ thống tê liệt)</td>
    <td>Rất cao (vùng ảnh hưởng rất nhỏ)</td>
  </tr>
  <tr>
    <td><strong>Thư viện dùng chung &amp; ghép nối mã</strong></td>
    <td>Shared kernel / module nội bộ trong cùng tiến trình</td>
    <td>Rủi ro cao nếu nhét model nghiệp vụ/ORM vào thư viện dùng chung — chỉ giữ tiện ích mỏng có đánh phiên bản</td>
    <td>Lược đồ chuẩn doanh nghiệp &amp; hợp đồng ESB dùng chung</td>
    <td>Hạn chế tối đa thư viện chung; ưu tiên nhân bản nhỏ hoặc hợp đồng có phiên bản</td>
  </tr>
  <tr>
    <td><strong>Chi phí vận hành</strong></td>
    <td>Thấp nhất (1 container, 1 luồng CI/CD)</td>
    <td>Vừa phải (4–12 container, chỉ sao lưu 1 cụm CSDL)</td>
    <td>Rất cao (bản quyền ESB và đội chuyên vận hành)</td>
    <td>Cao (nhiều cụm CSDL, service discovery, tracing, SRE)</td>
  </tr>
  <tr>
    <td><strong>Rủi ro lớn nhất</strong></td>
    <td>Rò rỉ ghép nối mã/bảng trong nội bộ tiến trình</td>
    <td>Ghép nối lược đồ bảng chung, thư viện dùng chung &amp; cạn pool kết nối</td>
    <td>Nút thắt cổ chai ESB &amp; giao thức cồng kềnh</td>
    <td>Distributed monolith, độ trễ mạng, lệch dữ liệu</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự tay dựng lại ESB trá hình, ghép nối qua thư viện dùng chung hoặc tạo ra Distributed Monolith (nguyên khối phân tán).</strong> Có ba sai lầm rất dễ phá hỏng Service-Based Architecture. Thứ nhất, nhồi logic điều phối nhiều bước, biến đổi dữ liệu phức tạp hay truy vấn CSDL vào ngay tầng API Gateway sẽ biến nó thành đúng cái ESB cổ chai mà bạn vừa trốn khỏi Enterprise SOA (chúng ta sẽ phân tích kỹ vai trò gateway ở bài sắp ra mắt <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-1-so-sanh">API Gateway 0.1</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Bài 10.2</a>). Thứ hai, gom model nghiệp vụ, thực thể Prisma/JPA hay luật chung vào một gói thư viện nội bộ (<code>@labflow/shared-domain</code>) sẽ trói chặt nhịp phát hành của cả 4 dịch vụ vào nhau — chỉ nên giới hạn thư viện dùng chung cho các tiện ích kỹ thuật mỏng có đánh phiên bản (như logging, đọc token). Thứ ba, cho phép <code>telemetry-service</code> viết lệnh <code>import</code> trực tiếp mã nguồn bên trong thư mục <code>booking-service</code>, hoặc buộc cả 4 dịch vụ phải deploy cùng một lúc sẽ biến hệ thống thành <strong>Distributed Monolith (nguyên khối phân tán)</strong>: bạn phải gánh độ trễ mạng và độ phức tạp của nhiều container mà không hề có quyền triển khai độc lập. Bộ kiểm tự động ở Demo 2 chặn thẳng hành vi import chéo giữa các dịch vụ.</p></div>

<h3>3. Kỷ luật sống còn khi dùng chung CSDL: phân vùng dữ liệu, Expand-and-Contract, ngân sách kết nối và góc bảo mật</h3>
<p>Dùng chung một cơ sở dữ liệu quan hệ là "siêu năng lực" của Service-Based Architecture — nó giúp bạn khỏi phải tự xây Saga, tự ghép dữ liệu (join) qua mạng hay sao lưu hàng chục cụm CSDL ngay từ ngày đầu. Nhưng đó cũng chính là <strong>điểm chết số một</strong> của phong cách này. Nếu không có kỷ luật viết ra giấy và khoá bằng kiểm thử tự động trong CI, 4 dịch vụ cùng chọc vào 1 cụm PostgreSQL sẽ nhanh chóng biến thành đống bùn không ai dám sửa một cột nào. Để chạy ổn ngoài thực tế, bắt buộc phải giữ 4 nguyên tắc sau:</p>

<h4>Nguyên tắc 1: Phân vùng sở hữu bảng rõ ràng (mỗi bảng chỉ một dịch vụ được ghi)</h4>
<p>Dù nằm trong cùng một cụm PostgreSQL vật lý, mỗi bảng phải thuộc về <strong>đúng một dịch vụ chủ sở hữu</strong> — thông qua tiền tố bảng (<code>bk_*</code>, <code>inv_*</code>, <code>tel_*</code>, <code>ai_*</code>) hoặc các schema PostgreSQL riêng (<code>booking.*</code>, <code>inventory.*</code>, <code>telemetry.*</code>, <code>ai.*</code>). Chỉ dịch vụ chủ sở hữu mới được chạy <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> hay thay đổi cấu trúc bảng (DDL) trên bảng của mình. Hãy giữ danh sách bảng tham chiếu dùng chung thật nhỏ và ổn định (trong LabFlow AI chỉ có đúng <code>shared_lab_rooms</code> — do <code>booking-service</code> sở hữu quyền ghi, còn 3 dịch vụ kia chỉ đọc qua một SQL View tương thích).</p>

<h4>Nguyên tắc 2: Tiến hoá bảng dùng chung bằng Expand-and-Contract (cấm sửa phá vỡ trực tiếp)</h4>
<p><strong>Nếu… đội <code>booking-service</code> muốn đổi tên cột <code>shared_lab_rooms.room_code</code> thành <code>lab_code</code> bằng một câu lệnh thẳng tay <code>ALTER TABLE ... RENAME COLUMN</code> thì sao?</strong> Ngay khoảnh khắc migration đó chạy xong, <code>telemetry-service v1.0</code> và <code>ai-assistant-service v1.0</code> — đang chạy ở các container độc lập và <em>không</em> được deploy cùng một giây với booking — sẽ lập tức nổ lỗi! Demo 1 tái hiện chính xác sự cố này bằng SQLite làm CSDL thay thế tại máy nên in ra lỗi của SQLite là <code>no such column: room_code</code> (trên PostgreSQL thật câu báo lỗi sẽ là <code>column "room_code" does not exist</code>, nhưng cơ chế vỡ hoàn toàn giống hệt).</p>

<p>Giải pháp chuẩn thực chiến là mẫu <strong>Expand-and-Contract (Mở rộng rồi Thu hẹp)</strong> gồm 4 pha an toàn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1<br>Expand (Mở rộng)</span><span class="lz-t">Thêm cột mới + tạo View</span><span class="lz-d">Chỉ chạy DDL cộng thêm: <code>ADD COLUMN lab_code</code>, đổ dữ liệu cũ sang (backfill) và giữ nguyên <code>room_code</code> (hoặc mở View ổn định <code>v_lab_rooms_v1</code>). Không một dịch vụ cũ nào bị vỡ.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2<br>Dual-Write (Ghi kép)</span><span class="lz-t">Giữ hai cột đồng bộ</span><span class="lz-d">Triển khai <code>booking-service v2.0</code> ghi đồng thời cả <code>room_code</code> lẫn <code>lab_code</code> (hoặc dùng trigger/cột sinh tự động) trong khi bắt đầu đọc từ <code>lab_code</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3<br>Migrate (Chuyển đọc)</span><span class="lz-t">Nâng cấp các dịch vụ đọc</span><span class="lz-d">Theo lịch riêng của từng đội, <code>telemetry-service</code>, <code>inventory-service</code> và <code>ai-assistant-service</code> chuyển sang đọc <code>lab_code</code> (hoặc đứng tách biệt đằng sau <code>v_lab_rooms_v1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Pha 4<br>Contract (Thu hẹp)</span><span class="lz-t">Xoá cột cũ an toàn</span><span class="lz-d">Chỉ sau khi log và giám sát truy vấn xác nhận không còn container nào đang chạy đọc cột <code>room_code</code> nữa, bạn mới xoá cột thừa ở một bản phát hành sau.</span></div>
</div>

<p>Đây chính là tệp migration Pha 1 (<code>chay/swarch-4-1-service-based/services-clean/booking-service/migrations/V002__expand_room_code.sql</code>) chạy xanh ở Demo 1 và vượt qua bộ kiểm toán tĩnh ở Demo 2. Lưu ý rằng <strong>bản chạy demo này dùng cú pháp SQLite</strong> (<code>CREATE VIEW IF NOT EXISTS</code> là cú pháp của SQLite, PostgreSQL không hỗ trợ cú pháp này):</p>
<pre><code class="language-sql"><span class="tok-comment">-- Bản chạy demo bằng SQLite theo Expand-and-Contract (Pha 1: Mở rộng)</span>
<span class="tok-comment">-- Tuyệt đối không RENAME hay DROP cột trên shared_lab_rooms khi dịch vụ cũ còn đọc room_code.</span>
<span class="tok-keyword">ALTER TABLE</span> shared_lab_rooms <span class="tok-keyword">ADD COLUMN</span> lab_code TEXT;
<span class="tok-keyword">UPDATE</span> shared_lab_rooms <span class="tok-keyword">SET</span> lab_code = room_code <span class="tok-keyword">WHERE</span> lab_code <span class="tok-keyword">IS NULL</span>;

<span class="tok-keyword">CREATE VIEW IF NOT EXISTS</span> v_lab_rooms_v1 <span class="tok-keyword">AS</span>
<span class="tok-keyword">SELECT</span> id, COALESCE(room_code, lab_code) <span class="tok-keyword">AS</span> room_code, building, capacity
<span class="tok-keyword">FROM</span> shared_lab_rooms;</code></pre>

<p>Khi triển khai cùng migration Mở rộng đó trên <strong>PostgreSQL</strong> thật, hãy đổi <code>CREATE VIEW IF NOT EXISTS</code> thành cú pháp chuẩn của PostgreSQL là <code>CREATE OR REPLACE VIEW</code> (và dùng <code>ADD COLUMN IF NOT EXISTS</code> để chạy lại an toàn) <em>(cú pháp PostgreSQL minh hoạ — không chạy trong sandbox)</em>:</p>
<pre><code class="language-sql"><span class="tok-comment">-- Bản tương đương trên PostgreSQL (minh hoạ — không chạy trong sandbox)</span>
<span class="tok-keyword">ALTER TABLE</span> shared_lab_rooms <span class="tok-keyword">ADD COLUMN IF NOT EXISTS</span> lab_code TEXT;
<span class="tok-keyword">UPDATE</span> shared_lab_rooms <span class="tok-keyword">SET</span> lab_code = room_code <span class="tok-keyword">WHERE</span> lab_code <span class="tok-keyword">IS NULL</span>;

<span class="tok-keyword">CREATE OR REPLACE VIEW</span> v_lab_rooms_v1 <span class="tok-keyword">AS</span>
<span class="tok-keyword">SELECT</span> id, COALESCE(room_code, lab_code) <span class="tok-keyword">AS</span> room_code, building, capacity
<span class="tok-keyword">FROM</span> shared_lab_rooms;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy DDL phá vỡ (<code>RENAME COLUMN</code>, <code>DROP COLUMN</code>, đổi kiểu dữ liệu không tương thích) trực tiếp trên bảng dùng chung.</strong> Ngay cả khi bạn hẹn cả 4 đội thức đến 2 giờ sáng deploy đồng loạt, quá trình khởi động lại cuốn chiếu (rolling restart) luôn tạo ra một khoảng chồng lấn ngắn (ví dụ vài giây đến cả phút tuỳ tốc độ khởi động container và cấu hình health check) — trong khoảng chồng lấn đó, container bản cũ và bản mới cùng chạy song song trên một CSDL và lập tức tạo ra cơn bão lỗi 500. Hãy đối xử với bảng dùng chung nghiêm ngặt như API HTTP công khai: luôn thêm mới trước, chỉ gỡ bỏ khi mọi bên đọc đã chuyển xong.</p></div>

<h4>Nguyên tắc 3: Quản trị ngân sách kết nối CSDL dùng chung (Connection Pool Budget)</h4>
<p><strong>Nếu… bạn tách từ 1 nguyên khối (1 pool × 20 kết nối = 20) sang 4 dịch vụ, mỗi dịch vụ nhân ngang lên 3 bản sao (replica) với cỡ pool mặc định là 15 thì sao?</strong> Hãy nhân nhẩm trước tuần thi: <code>4 dịch vụ × 3 bản sao × 15 kết nối = 180 kết nối</code>. Trên một máy chủ PostgreSQL cấu hình mặc định <code>max_connections = 100</code>, ngay khi tải tăng, PostgreSQL sẽ từ chối mọi kết nối mới với lỗi <code>FATAL: sorry, too many clients already</code> — đánh sập <em>đồng loạt cả 4 dịch vụ</em>, phá sạch mục tiêu cô lập lỗi ban đầu!</p>

<p>Hãy biến ngân sách kết nối thành một công thức kiến trúc kiểm tự động trong CI (Demo 2 &amp; Demo 4): luôn giữ <code>tổng(replicas × poolMax) ≤ 80% × dbMaxConnections</code> để chừa ít nhất 20% khoảng trống cho migration, sao lưu (backup) và quản trị khẩn cấp. Trong LabFlow AI Giai đoạn 2 (<code>services-clean/manifest.json</code>), điều chỉnh cỡ pool theo tải thực tế (<code>booking: 2×10</code>, <code>inventory: 1×8</code>, <code>telemetry: 3×8</code>, <code>ai: 2×6</code>) chỉ tốn tổng cộng <strong>64/100 kết nối</strong> — còn dư tới 36 kết nối an toàn. Khi số dịch vụ hoặc bản sao tiếp tục tăng vượt ngân sách này, hãy đặt <strong>PgBouncer</strong> ở chế độ <strong>gom theo giao dịch (transaction pooling)</strong> đứng trước PostgreSQL: PgBouncer gom hàng trăm kết nối từ các client app đi qua một tập ít kết nối thật tới PostgreSQL (chỉ mượn một kết nối thật trong suốt thời gian chạy một giao dịch SQL rồi trả lại pool ngay). Lưu ý quan trọng: vì các câu lệnh ngoài cùng một giao dịch có thể rơi vào các kết nối backend khác nhau, chế độ transaction pooling không dùng được các trạng thái theo phiên (session state như biến <code>SET</code> theo phiên, bảng tạm) hay prepared statement theo giao thức kiểu cũ nếu chưa cấu hình hỗ trợ (xem lại <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhân ngang thêm bản sao (replica) mà quên tính lại tổng kết nối CSDL ("Cơn bão Connection Pool").</strong> Lập trình viên rất hay để nguyên cỡ pool mặc định của Prisma hay HikariCP ở mỗi dịch vụ rồi tăng số replica trong Docker Compose hay Kubernetes trước ngày mở cổng đăng ký. Hãy nhớ: mỗi replica mới nhân thêm hàng chục kết nối nhàn rỗi vào <em>cùng một</em> CSDL chung. Luôn đưa phép tính <code>sum(replicas × poolMax)</code> vào cổng kiểm CI (Demo 2 &amp; Demo 4).</p></div>

<h4>Nguyên tắc 4: Góc kẻ xấu &amp; Bảo mật — phân quyền tối thiểu theo từng dịch vụ</h4>
<div class="callout danger">
<p><strong>Góc nhìn kẻ tấn công — Lạm dụng tài khoản Superuser CSDL chung &amp; Vượt mặt API Gateway:</strong></p>
<ul>
  <li><strong>Mối đe doạ 1 (Mở rộng vùng nổ qua tài khoản CSDL dùng chung):</strong> Nếu cả 4 dịch vụ đều dán chung một chuỗi kết nối <code>DATABASE_URL</code> quyền tối cao (ví dụ <code>postgres://postgres:...</code>), kẻ xấu chỉ cần khai thác một lỗ hổng duy nhất ở <code>ai-assistant-service</code> — dịch vụ tiếp xúc nhiều nhất với prompt người dùng và tệp PDF tải lên — là lập tức có toàn quyền đọc/sửa/xoá sạch bảng <code>bk_bookings</code>, <code>inv_equipment</code> và danh sách tài khoản. Việc tách tiến trình coi như vô nghĩa ở tầng dữ liệu.</li>
  <li><strong>Mối đe doạ 2 (Bỏ qua luật nghiệp vụ bằng cách ghi thẳng vào bảng của dịch vụ khác):</strong> Một lập trình viên vội vàng (hoặc tiến trình bị chiếm quyền) bên trong <code>telemetry-service</code> chạy thẳng <code>UPDATE bk_bookings SET status = &#39;LOCKED&#39;</code> thay vì gọi API của <code>booking-service</code> — âm thầm vượt qua toàn bộ kiểm tra quyền, kiểm tra trùng lịch và nhật ký kiểm toán (audit log).</li>
  <li><strong>Cách phòng nhiều lớp:</strong> Tạo một role PostgreSQL riêng cho từng dịch vụ theo nguyên tắc <strong>quyền tối thiểu (least privilege)</strong> (chỉ được ghi trên bảng/schema mình sở hữu và chỉ được <code>SELECT</code> trên View tương thích như <code>v_lab_rooms_v1</code>), khoá quyền mặc định của nhóm <code>PUBLIC</code> lẫn các bảng tương lai bằng <code>ALTER DEFAULT PRIVILEGES</code>, kết hợp bộ quét SQL tự động trong CI (Demo 2 &amp; Demo 4).</li>
</ul>
</div>

<p><strong>Lưu ý quan trọng về quyền mặc định trong PostgreSQL:</strong> Mặc định khi vừa tạo mới một role, role đó <em>chưa có quyền gì</em> trên bảng thuộc sở hữu của role khác — nên lệnh <code>REVOKE ALL ON ... FROM telemetry_app</code> chỉ thực sự có tác dụng nếu trước đó bạn đã từng cấp quyền cho <code>telemetry_app</code> (hoặc quyền bị kế thừa từ nhóm mặc định <code>PUBLIC</code>). Để khoá chặt thật sự, cần thu hồi quyền mở rộng của <code>PUBLIC</code> trên các schema/bảng hiện có và thiết lập thêm <code>ALTER DEFAULT PRIVILEGES</code> cho role chủ bảng, nhờ đó mọi bảng <em>tạo mới trong tương lai</em> khi chạy migration cũng không vô tình bị lộ quyền cho dịch vụ khác. <em>(Đoạn SQL phân quyền PostgreSQL chỉ để minh hoạ — không chạy trong sandbox vì máy soạn không bật tiến trình PostgreSQL; chính sách quyền ghi bảng tương đương đã được kiểm toán tự động trên tệp thật ở Demo 2–4.)</em></p>
<pre><code class="language-sql"><span class="tok-comment">-- Minh hoạ gia cố role PostgreSQL (ép ranh giới sở hữu ngay ở tầng động cơ CSDL)</span>
<span class="tok-keyword">CREATE ROLE</span> booking_app LOGIN PASSWORD <span class="tok-string">&#39;replace-via-secret-manager&#39;</span>;
<span class="tok-keyword">CREATE ROLE</span> telemetry_app LOGIN PASSWORD <span class="tok-string">&#39;replace-via-secret-manager&#39;</span>;

<span class="tok-comment">-- 1. Khoá quyền mặc định của PUBLIC và các bảng do booking_app tạo ra về sau</span>
<span class="tok-keyword">REVOKE ALL ON</span> bk_bookings, inv_equipment, shared_lab_rooms <span class="tok-keyword">FROM</span> PUBLIC;
<span class="tok-keyword">ALTER DEFAULT PRIVILEGES FOR ROLE</span> booking_app <span class="tok-keyword">REVOKE ALL ON TABLES FROM</span> PUBLIC;

<span class="tok-comment">-- 2. booking_app sở hữu quyền ghi trên bk_bookings và shared_lab_rooms</span>
<span class="tok-keyword">GRANT SELECT, INSERT, UPDATE, DELETE ON</span> bk_bookings, shared_lab_rooms <span class="tok-keyword">TO</span> booking_app;

<span class="tok-comment">-- 3. Role mới tạo chưa có quyền trên bảng của role khác; REVOKE chỉ cần khi siết lại</span>
<span class="tok-comment">--    role đã cấp quyền trước đó. Chỉ cấp đúng quyền telemetry_app cần:</span>
<span class="tok-keyword">REVOKE ALL ON</span> bk_bookings, inv_equipment, shared_lab_rooms <span class="tok-keyword">FROM</span> telemetry_app;
<span class="tok-keyword">GRANT SELECT, INSERT ON</span> tel_readings <span class="tok-keyword">TO</span> telemetry_app;
<span class="tok-keyword">GRANT SELECT ON</span> v_lab_rooms_v1 <span class="tok-keyword">TO</span> telemetry_app;</code></pre>

<h3>4. Khi nào Service-Based là "đủ tốt" — bằng chứng thực tế, góc nhìn cuongthai.com và ADR-0024</h3>
<p>Hiểu lầm lớn nhất trong ngành backend hiện nay là hễ hệ thống lớn lên thì bắt buộc phải nhảy từ nguyên khối thẳng lên hàng chục microservice. Sự thật ngoài thực tế là: <strong>với rất nhiều sản phẩm thật, Service-Based Architecture không phải giải pháp tạm bợ — mà là kiến trúc dài hạn tối ưu nhất</strong>.</p>

<p>Các bài viết kỹ thuật công khai từ những công ty công nghệ lớn đều chỉ ra cái giá rất đắt của việc xé vụn quá tay — giải thích vì sao nhiều đội chủ động rút khỏi microservices quá mịn để giữ đơn vị thô hơn hoặc thậm chí quay về nguyên khối:</p>
<ul>
  <li><strong>Segment (2018 — <em>"Goodbye Microservices"</em>):</strong> Đội kỹ thuật Segment công bố câu chuyện thực tế khi một đội ngũ nhỏ tách quá nhiều microservice và kho mã nguồn riêng khiến gánh nặng vận hành cùng việc cập nhật thư viện dùng chung làm tê liệt tốc độ phát triển — cuối cùng họ gom hàng trăm microservice đích về <strong>một dịch vụ duy nhất (quay lại monolith)</strong>. Lưu ý quan trọng: câu chuyện Segment là bằng chứng mạnh mẽ rằng xé quá vụn gây đau đớn ra sao, <em>không phải</em> bằng chứng riêng cho điểm dừng 4–12 dịch vụ.</li>
  <li><strong>Shopify (2019 — <em>"Deconstructing the Monolith"</em>):</strong> Shopify chứng minh rằng khoá ranh giới miền chặt chẽ ngay bên trong một mã nguồn mô-đun giúp năng suất lập trình viên cao hơn rất nhiều so với việc vội vàng tách mạng thành microservices trước khi quy mô tổ chức thật sự cần.</li>
  <li><strong>Amazon Prime Video (2023):</strong> Đội kỹ thuật Prime Video công bố bài viết về việc gom một luồng giám sát chất lượng âm thanh/video từ các bước phân tán serverless/nhiều mảnh nhỏ về chạy chung trong một khối và cho biết đã giảm hơn 90% chi phí hạ tầng cho riêng luồng đó. (Trong tư duy kiến trúc, ta <em>không</em> suy diễn bừa rằng "microservices lúc nào cũng đắt" — câu chuyện này chỉ nhắc rằng mỗi lần cắt mạng và chia mảnh không cần thiết đều có giá tiền thật nếu một đơn vị thô hơn đã đủ tốt.)</li>
</ul>

<div class="note-ct">
<p><strong>Soi thẳng vào kiến trúc thật của cuongthai.com:</strong> Hiện tại, <strong>cuongthai.com</strong> chạy Cloudflare (DNS + proxy) → <code>nginx</code> → Docker Compose trên <strong>một VPS 6 GB RAM duy nhất</strong> (frontend Next.js, một backend Express + TypeScript, PostgreSQL qua Prisma, Redis, ảnh/video trên Cloudflare R2; ảnh Docker được build ở máy nhà 12 nhân / 31 GB rồi VPS chỉ kéo về và tráo container). Với 1 lập trình viên trên 1 VPS, giữ nguyên khối là quyết định sáng suốt — tách thành 4 container backend hôm nay chỉ đốt thêm RAM cho 4 tiến trình Node và 4 connection pool mà chẳng đổi lấy lợi ích tự chủ đội nào. Thế nhưng chính 3 tình huống thật đã xảy ra trên cuongthai.com lại minh hoạ sống động những lực đẩy đứng sau Service-Based Architecture:</p>
<ul>
  <li><strong>03/07/2026:</strong> Hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau khiến trang feed trả lỗi HTTP <code>500</code> vì schema CSDL đi sau ảnh container mới — bài học thực tế cho thấy kỷ luật schema dùng chung (Expand-and-Contract và thứ tự migration rõ ràng) quan trọng từ rất lâu trước khi bạn tách dịch vụ.</li>
  <li><strong>18/08/2026:</strong> Dựng ảnh backend bằng nhầm Dockerfile nền Alpine/<code>musl</code> cho engine Prisma bản <code>glibc</code> khiến container khởi động lại vô tận, <strong>API chết <code>502</code> khoảng 7 phút</strong> — cho thấy vùng nổ 100% của một tiến trình duy nhất khi chỉ một lỗi khởi động kéo sập toàn bộ API.</li>
  <li><strong>Cloudflare cắt request chạy quá ~100–125 giây (lỗi 524):</strong> Tác vụ AI chạy lâu không thể giữ một request web đồng bộ chờ, buộc cuongthai.com phải đẩy sang stream hoặc chạy nền — và nếu sau này cuongthai.com phát triển thành một đội nhiều người với tải AI lớn, tách riêng <code>ai-assistant-service</code> thành một dịch vụ thô độc lập sẽ là bước Service-Based tự nhiên đầu tiên.</li>
</ul>
</div>

<p>Dùng bảng tiêu chí thực dụng dưới đây để chốt xem dự án của bạn nên dừng ở đâu:</p>

<table>
<thead>
  <tr>
    <th>Tín hiệu quyết định</th>
    <th>Giữ Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2</a>)</th>
    <th>Dừng ở Service-Based (4.1 — Điểm vàng)</th>
    <th>Lên Microservices (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2</a>)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Cỡ đội &amp; cơ cấu</strong><br><em>(quy ước sư phạm, tuỳ hệ thống)</em></td>
    <td>1–8 dev (1 nhóm, như đồ án SWP391/SEP490 hoặc startup nhỏ)</td>
    <td>10–35 dev (2–4 nhóm theo miền nghiệp vụ)</td>
    <td>40+ dev (nhiều đội tự chủ + đội Platform/SRE riêng)</td>
  </tr>
  <tr>
    <td><strong>Đặc thù tải &amp; rủi ro sập</strong></td>
    <td>Tải tương đối đều; hiếm đỉnh tải dị biệt</td>
    <td>1–3 miền có tải đột biến hoặc nguy cơ tốn RAM/timeout (IoT, AI, media)</td>
    <td>Cần co giãn cực mịn và cô lập tuyệt đối theo từng bounded context</td>
  </tr>
  <tr>
    <td><strong>Dữ liệu &amp; giao dịch</strong></td>
    <td>Cần ACID quan hệ xuyên module; truy vấn báo cáo SQL đơn giản</td>
    <td>Vẫn muốn ACID quan hệ + sao lưu/khôi phục gọn trên 1 cụm CSDL</td>
    <td>Cần đa loại CSDL (polyglot), chia mảnh ghi khổng lồ, hoặc cách ly dữ liệu theo luật định</td>
  </tr>
  <tr>
    <td><strong>Hạ tầng &amp; ngân sách</strong></td>
    <td>1 VPS (ví dụ 6 GB RAM); không có DevOps chuyên trách</td>
    <td>Ngân sách vừa; 1 PostgreSQL + Docker Compose / bộ điều phối nhẹ</td>
    <td>Đủ ngân sách cho nhiều cụm CSDL, Kafka, distributed tracing, đội làm Saga/Outbox</td>
  </tr>
</tbody>
</table>

<p><strong>Nếu… nhóm 4 sinh viên làm đồ án SWP391 hoặc tốt nghiệp SEP490 muốn tách 4 dịch vụ Node.js/Spring Boot chạy trên 1 VPS 6 GB RAM "cho đẹp CV" thì sao?</strong> Hãy dừng lại cân nhắc đánh đổi thật tỉnh táo. Bốn container Spring Boot JVM cộng thêm PostgreSQL, Redis, Next.js và nginx trên 6 GB RAM gần như chắc chắn sẽ bị Linux giết vì hết RAM (<code>exit 137</code>), và bạn sẽ tốn nửa học kỳ chỉ để sửa lỗi mạng Docker thay vì hoàn thiện nghiệp vụ. Nước đi chuẩn cấp senior cho đồ án là: <strong>triển khai Giai đoạn 1 thật gọn sạch bằng Modular Monolith</strong> (chạy mượt trên 1 VPS), đồng thời <strong>viết sẵn lộ trình nâng cấp lên Service-Based cho Giai đoạn 2 kèm ngưỡng kích hoạt đo được trong một bản ADR</strong> — đúng như <code>ADR-0024</code> dưới đây (lưu tại <code>chay/swarch-4-1-service-based/ADR-0024-service-based-stage2.md</code>, nối tiếp ngay sau <code>ADR-0023</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a>). Chúng ta sẽ chấm sao đối chiếu toàn bộ phong cách ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a> và sẽ bàn sâu thêm ở bài sắp ra mắt <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">System Design 12.3</a>.</p>

<pre><code class="language-text"># ADR-0024: Giữ Modular Monolith ở Giai đoạn 1, áp dụng Service-Based 4 dịch vụ ở Giai đoạn 2
- Trạng thái: Chấp nhận (Có điều kiện kích hoạt) | Ngày: 2026-12-06 | Mở rộng từ: ADR-0023

## Bối cảnh (Context)
Giai đoạn 1 (1 cơ sở trường, 4–5 dev, 1 VPS 6 GB RAM) vận hành tốt với Modular Monolith.
Giai đoạn 2 (mở rộng đa khoa, 15–30 dev, 3–4 nhóm — quy ước minh hoạ cho dự án) phát sinh 3 áp lực thật:
1. Tải bất đối xứng &amp; vùng nổ khi sập (cảm biến IoT tăng đột biến; việc PDF/LLM tốn RAM và chạm ngưỡng timeout ~100–125s).
2. Lệch nhịp phát hành (luật đặt phòng đổi hằng tuần; kho thiết bị ổn định nhiều tháng).
3. Chưa có đội SRE chuyên trách để vận hành nhiều cụm CSDL riêng, Kafka và Saga phân tán.

## Quyết định (Decision)
1. Giữ Modular Monolith khi đội &lt;= 8 dev và 1 VPS còn đáp ứng tốt.
2. Khi vào Giai đoạn 2, tách thành 4 dịch vụ miền thô sau nginx mỏng, dùng chung 1 cụm PostgreSQL:
   booking-service (bk_*, shared_lab_rooms), inventory-service (inv_*),
   telemetry-service (tel_*), ai-assistant-service (ai_*).
3. Hàng rào quản trị bắt buộc:
   - Role PostgreSQL riêng cho từng dịch vụ (chỉ ghi bảng mình sở hữu).
   - Expand-and-Contract + View tương thích (v_lab_rooms_v1) cho shared_lab_rooms.
   - Ngân sách pool kết nối: tổng(replicas * poolMax) &lt;= 80% max_connections.
   - Bộ kiểm fitness function chạy tự động trên CI ở mỗi Pull Request.

## Hệ quả (Consequences)
+ Triển khai, co giãn và cô lập lỗi độc lập giữa đặt phòng, kho, cảm biến và AI.
+ Giữ được giao dịch ACID trên 1 CSDL và quy trình sao lưu/khôi phục đơn giản.
- Sửa bảng dùng chung bắt buộc theo kỷ luật Expand-and-Contract; CSDL vẫn là điểm tranh chấp chung.

## Ngưỡng quay lại xem xét (ví dụ ngưỡng quy ước cho LabFlow AI để tách riêng sang Bài 4.2)
1. CPU/IOPS của PostgreSQL chung vượt &gt; 75% liên tục trong các tuần thi suốt 2+ tháng do lượng ghi tel_readings.
2. Trên 4 đội (&gt; 35 dev — ngưỡng quy ước sư phạm) phải chờ đợi nhau hằng tuần để phối hợp sửa bảng dùng chung.
3. Một dịch vụ cần động cơ lưu trữ khác hẳn (ví dụ CSDL chuỗi thời gian cho IoT) hoặc cách ly dữ liệu theo luật.</code></pre>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js/TypeScript + OpenJDK 21 + bên Spring Boot)</h3>
<p>Toàn bộ các nguyên tắc phía trên đều có mã chạy thật trong thư mục <code>chay/swarch-4-1-service-based/</code>. Mọi output bên dưới được đo và chụp thật trên máy soạn (<code>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</code> — thời gian chạy và mã tiến trình <code>pid</code> trên máy bạn sẽ khác). Nếu bạn đang dùng <strong>Node 22 LTS</strong>, tệp <code>.ts</code> chạy thẳng mặc định từ <strong>Node 22.18+</strong> (bản 22 cũ hơn chỉ cần thêm cờ <code>--experimental-strip-types</code>); <code>node:sqlite</code> có sẵn từ <strong>Node 22.13+</strong>.</p>

<p><strong>Vì sao Node.js + SQLite mô phỏng được "4 dịch vụ + PostgreSQL dùng chung" ngay trên laptop?</strong> Thay vì bắt bạn phải cài Docker và bật máy chủ PostgreSQL thật, Demo 1 khởi chạy 4 tiến trình con hệ điều hành thật (<code>node:child_process</code>) — mỗi tiến trình có vùng nhớ và mã <code>pid</code> riêng giống hệt các container độc lập — cùng đọc/ghi vào một tệp SQLite cục bộ qua mô-đun có sẵn <code>node:sqlite</code> đóng vai trò CSDL thay thế cho PostgreSQL. Cú pháp SQL và câu báo lỗi giữa SQLite với PostgreSQL có vài điểm khác nhẹ (ví dụ SQLite dùng <code>CREATE VIEW IF NOT EXISTS</code> và báo <code>no such column: room_code</code>, còn PostgreSQL dùng <code>CREATE OR REPLACE VIEW</code> và báo <code>column "room_code" does not exist</code>), nhưng cơ chế tranh chấp, cô lập lỗi và vỡ migration thì hoàn toàn giống hệt.</p>

<h4>Demo 1: Bốn tiến trình hệ điều hành độc lập dùng chung 1 CSDL SQLite (Cô lập lỗi, Migration phá vỡ vs Expand-and-Contract, Ngân sách Pool)</h4>
<p><code>01-service-based-runtime.ts</code> khởi chạy 4 worker dịch vụ riêng biệt (<code>services-clean/booking-service/worker.ts</code>, <code>inventory-service/worker.ts</code>, <code>telemetry-service/worker.ts</code>, <code>ai-assistant-service/worker.ts</code>) như 4 tiến trình con thật — mỗi dịch vụ có <code>pid</code> riêng — cùng nối vào một tệp CSDL chạy chế độ <strong>WAL (Write-Ahead Logging)</strong> (chế độ ghi nhật ký trước của SQLite cho phép nhiều tiến trình hệ điều hành đồng thời đọc và ghi trên cùng một tệp mà không khoá chặn nhau ở mọi thao tác đọc). Trước khi đọc kết quả, hãy nắm nhanh hai nhãn trạng thái in ra: <strong><code>exitCode=137</code></strong> bằng <code>128 + 9 (SIGKILL)</code> — mã thoát chuẩn khi hệ điều hành buộc giết tiến trình (thường gặp nhất là OOM killer khi container tràn RAM); <strong><code>consistency=SINGLE_DB_ACID_TX</code></strong> cho biết <code>booking-service</code> đã ghi trọn vẹn trong một giao dịch ACID cục bộ trên CSDL dùng chung, chưa cần Saga phân tán. Hãy quan sát kỹ 3 kết quả chạy thật dưới đây: (1) khi <code>ai-assistant-service</code> giả lập sập hết RAM với <code>exitCode=137</code>, <code>booking-service</code> vẫn trả <code>200 OK</code> ở tiến trình riêng của nó; (2) lệnh <code>RENAME COLUMN</code> trực tiếp làm vỡ <code>telemetry-service v1.0</code> với lỗi SQLite <code>no such column: room_code</code> (tương đương <code>column "room_code" does not exist</code> trên PostgreSQL), trong khi chạy <code>V002__expand_room_code.sql</code> giúp v1.0 (đọc qua <code>v_lab_rooms_v1</code>) và v2.0 (đọc cột <code>lab_code</code>) sống chung hoà bình không gián đoạn; (3) cấu hình tăng replica thiếu kiểm soát vọt lên <code>180/100</code> (quá tải) còn bản có quản trị giữ an toàn ở <code>64/100</code>.</p>

<pre><code class="language-bash">node chay/swarch-4-1-service-based/01-service-based-runtime.ts</code></pre>
<div class="out">=== DEMO 1: LABFLOW AI SERVICE-BASED RUNTIME (4 INDEPENDENT PROCESSES, 1 SHARED DB) ===

--- Flow A: Independent Processes &amp; Fault Isolation ---
booking-service   -&gt; status=201 bookingId=BK-401 consistency=SINGLE_DB_ACID_TX pid=38528
inventory-service -&gt; status=200 equipmentId=OSC-200 remainingQty=4 pid=38529
ai-assistant-svc  -&gt; status=503 exitCode=137 (simulated OOM crash)
booking-after-crash -&gt; status=200 ok=true pid=38531
faultIsolation=PASS distinctWorkerProcessesObserved=3

--- Flow B: Shared-Table Breaking Migration vs Expand-and-Contract ---
[BREAKING RENAME] telemetry-service v1.0 -&gt; status=500 error="no such column: room_code"
[EXPAND-CONTRACT] telemetry-service v1.0 (via v_lab_rooms_v1) -&gt; status=200 room=AL-R301 tempC=27.4
[EXPAND-CONTRACT] booking-service   v2.0 (via lab_code)       -&gt; status=201 bookingId=BK-402 version=2.0.0
[EXPAND-CONTRACT] ai-assistant-svc  v2.0 (async queue)        -&gt; status=202 jobId=AI-902 mode=ASYNC_JOB_AVOID_CLOUDFLARE_524

--- Flow C: Shared Database Connection Pool Budget ---
[UNCONTROLLED (services-bad)] total=180/100 (safeLimit=80, headroom=-80) verdict=OVERLOAD_TOO_MANY_CLIENTS
  breakdown: booking-service=3x15(45) | inventory-service=3x15(45) | telemetry-service=3x15(45) | ai-assistant-service=3x15(45)
[GOVERNED     (services-clean)] total=64/100 (safeLimit=80, headroom=36) verdict=SAFE
  breakdown: booking-service=2x10(20) | inventory-service=1x8(8) | telemetry-service=3x8(24) | ai-assistant-service=2x6(12)</div>

<h4>Demo 2: Fitness Function tự động trên CI — quét quyền sở hữu bảng, import chéo, DDL phá vỡ và ngân sách pool</h4>
<p>Luật kiến trúc chỉ nằm trong trí nhớ người review sẽ vỡ sau vài tuần. <code>02-schema-ownership-auditor.ts</code> quét cả hai thư mục <code>services-clean/</code> và <code>services-bad/</code> theo đúng 4 quy tắc quản trị Service-Based và chỉ rõ từng tệp vi phạm:</p>

<pre><code class="language-bash">node chay/swarch-4-1-service-based/02-schema-ownership-auditor.ts</code></pre>
<div class="out">[AUDIT services-clean] services=4 scannedFiles=5 pool=64/80 verdict=PASS (0 violations)
[AUDIT services-bad] services=4 scannedFiles=3 pool=180/80 verdict=FAIL (5 violations)
  - [CONNECTION_POOL_OVERCOMMIT] ALL_SERVICES (manifest.json): Sum(replicas * poolMax) = 180 exceeds safe threshold 80 (80% of max_connections=100)
  - [DESTRUCTIVE_MIGRATION_ON_SHARED_TABLE] booking-service (booking-service/migrations/V002__rename_room_code_breaking.sql): Destructive ALTER TABLE (ALTER TABLE shared_lab_rooms RENAME COLUMN) on shared table "shared_lab_rooms" violates Expand-and-Contract
  - [CROSS_SERVICE_CODE_IMPORT] telemetry-service (telemetry-service/bad-handler.ts): Direct source import "../booking-service/worker.ts" crosses into sibling service "booking-service"
  - [SHARED_TABLE_WRITE_VIOLATION] telemetry-service (telemetry-service/bad-handler.ts): Service "telemetry-service" writes to table "bk_bookings" owned by "booking-service"
  - [SHARED_TABLE_WRITE_VIOLATION] ai-assistant-service (ai-assistant-service/bad-cleanup.ts): Service "ai-assistant-service" writes to table "inv_equipment" owned by "inventory-service"</div>

<h4>Demo 3: Sáu cổng kiểm CI tự động bằng <code>node:test</code></h4>
<p>Nối bộ kiểm toán, runtime đa tiến trình và <code>ADR-0024</code> vào <code>node:test</code> để mọi Pull Request làm hỏng bảng dùng chung hay vượt trần connection pool đều lập tức báo đỏ (chúng ta sẽ xây dựng hệ thống fitness function chuyên sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>):</p>

<pre><code class="language-bash">node --test chay/swarch-4-1-service-based/03-service-based-fitness.test.ts</code></pre>
<div class="out">✔ Gate 1: services-clean passes all 4 Service-Based governance rules with 0 violations (1.645625ms)
✔ Gate 2: services-bad catches all 4 classic Service-Based anti-patterns (0.623875ms)
✔ Gate 3: runtime proves independent worker PIDs and fault isolation when AI service crashes (653.903667ms)
✔ Gate 4: runtime proves destructive RENAME breaks v1.0 while Expand-and-Contract keeps v1.0 + v2.0 green (0.139833ms)
✔ Gate 5: runtime flags uncontrolled pool overcommit and approves governed pool budget (0.15725ms)
✔ Gate 6: ADR-0024 exists with required MADR sections and measurable revisit triggers (0.200083ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 743.587333</div>

<h4>Demo 4: Bên Spring Boot &amp; Java 21 (bộ kiểm chạy thật trên JDK 21 + cấu hình HikariCP/Flyway)</h4>
<p>Nếu dự án OJT ở FPT Software của bạn dùng <strong>Java 21 + Spring Boot</strong>, các nguyên tắc Service-Based hoàn toàn giống hệt — chỉ đổi bộ pool sang <strong>HikariCP</strong> (<code>spring.datasource.hikari.maximum-pool-size</code>, mặc định 10) và công cụ migration sang <strong>Flyway</strong> hoặc <strong>Liquibase</strong>. Trước hết, chạy thật tệp JDK 21 độc lập (<code>04-JavaServiceSchemaGuard.java</code>, chạy trên máy soạn với OpenJDK 21.0.9) để kiểm toán ngân sách HikariCP, DDL phá vỡ bảng dùng chung và lệnh SQL ghi trái phép trên <code>services-clean/</code> và <code>services-bad/</code>:</p>

<pre><code class="language-bash">/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-4-1-service-based/04-JavaServiceSchemaGuard.java</code></pre>
<div class="out">[JAVA-GUARD services-clean] services=4 hikariTotal=64/80 verdict=PASS violations=0
[JAVA-GUARD services-bad] services=4 hikariTotal=180/80 verdict=FAIL violations=4
  - [HIKARI_POOL_OVERCOMMIT] ALL_SERVICES (application.yml): Total HikariCP pool=180 &gt; safeLimit=80 (max=100)
  - [DESTRUCTIVE_SHARED_MIGRATION] booking-service (booking-service/migrations/V002__rename_room_code_breaking.sql): Forbidden destructive DDL on shared table shared_lab_rooms
  - [UNAUTHORIZED_TABLE_WRITE] telemetry-service (telemetry-service/bad-handler.ts): telemetry-service writes to bk_bookings (owner: booking-service)
  - [UNAUTHORIZED_TABLE_WRITE] ai-assistant-service (ai-assistant-service/bad-cleanup.ts): ai-assistant-service writes to inv_equipment (owner: inventory-service)</div>

<p>Khi triển khai thật bằng Spring Boot theo mô hình Service-Based, mỗi dịch vụ có tệp <code>application.yml</code> riêng với role CSDL tối thiểu, trần HikariCP được cấp ngân sách rõ ràng và bảng lịch sử Flyway riêng (tránh 4 dịch vụ giẫm chân nhau lên cùng một bảng <code>flyway_schema_history</code>), đứng sau một lớp <code>nginx</code> định tuyến mỏng. <em>(Đoạn cấu hình Spring Boot + nginx này không chạy trong bài — cần cụm Spring Boot và nginx thật; hành vi kiểm ngân sách pool và quyền SQL tương đương đã chạy thật ở Demo 1–4 phía trên.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># Chỉ minh hoạ (không chạy trong sandbox) — telemetry-service/src/main/resources/application.yml</span>
spring:
  application:
    name: telemetry-service
  datasource:
    url: jdbc:postgresql://labflow-pg:5432/labflow?currentSchema=telemetry,shared
    username: telemetry_app          <span class="tok-comment"># Role tối thiểu quyền (không được ghi bk_* hay inv_*)</span>
    password: &#36;{DB_TELEMETRY_PASS}
    hikari:
      maximum-pool-size: 8           <span class="tok-comment"># Đã tính ngân sách: 3 bản sao x 8 = 24 kết nối</span>
      connection-timeout: 3000
  flyway:
    schemas: telemetry
    table: flyway_history_telemetry  <span class="tok-comment"># Bảng lịch sử migration riêng cho từng dịch vụ</span>

<span class="tok-comment"># Định tuyến reverse proxy mỏng (nginx — không chứa logic nghiệp vụ, truyền correlation ID)</span>
<span class="tok-comment"># location /api/bookings/  { proxy_pass http://booking_svc:3001; }</span>
<span class="tok-comment"># location /api/inventory/ { proxy_pass http://inventory_svc:3002; }</span>
<span class="tok-comment"># location /api/telemetry/ { proxy_pass http://telemetry_svc:3003; }</span>
<span class="tok-comment"># location /api/ai/        { proxy_pass http://ai_svc:3004; }</span></code></pre>

<h3>6. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Monorepo hay polyrepo cho 4–8 dịch vụ:</strong> Phần lớn công ty cỡ vừa dùng Service-Based đặt cả 4–8 dịch vụ trong <strong>một kho mã chung (monorepo)</strong> (<code>services/booking/</code>, <code>services/inventory/</code>, …) nhưng mỗi dịch vụ có <code>Dockerfile</code> và pipeline CI/CD riêng, chỉ build/deploy lại dịch vụ nào có thay đổi thư mục. Cách này giúp nhìn thấy ngay mọi migration động vào bảng dùng chung trong cùng 1 Pull Request mà vẫn chặn được import chéo mã nguồn bằng kiểm thử CI (Demo 2).</li>
  <li><strong>Định tuyến mỏng &amp; tráo container không rớt request:</strong> Đặt <code>nginx</code> (hoặc ALB trên cloud) ở cửa vào định tuyến sạch theo tiền tố đường dẫn (<a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">Nginx 3.1</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx 9.5</a>) và gắn sẵn header <code>X-Correlation-ID</code> (mã tương quan) ngay ở biên để lần theo dấu một request đi qua các dịch vụ trong log (<a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Debug có phương pháp 6.4</a>).</li>
  <li><strong>Duyệt thay đổi CSDL nhẹ gọn:</strong> Bất kỳ PR nào chạm vào bảng nằm trong <code>sharedTables</code> đều tự động yêu cầu đội chủ sở hữu bảng duyệt kèm cổng CI Expand-and-Contract báo xanh — không rườm rà kiểu hội đồng doanh nghiệp mất 2 tuần, chỉ là một chốt kiểm 5 phút vừa tự động vừa rõ trách nhiệm.</li>
  <li><strong>Thương lượng với PM và khách hàng ở công ty outsourcing (như FPT Software):</strong> Khách hàng doanh nghiệp rất hay viết chữ "Microservices" vào hồ sơ yêu cầu vì nghe hiện đại. Một kỹ sư/kiến trúc sư bản lĩnh sẽ đặt lên bàn bảng so sánh chi phí 2 cột: Service-Based (4–6 dịch vụ thô, 1 PostgreSQL quản lý tập trung, giao hàng nhanh hơn, hoá đơn cloud thấp hơn, có đường nâng cấp rõ) so với Microservices đầy đủ (15+ dịch vụ, nhiều cụm CSDL, Kafka, Saga, nhân sự SRE). Chỉ rõ cách tách dần riêng những dịch vụ nóng (như <code>telemetry-service</code>) sang CSDL riêng theo lộ trình từng bước về sau (các kỹ thuật chuyển đổi dần ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Bài 10.4</a>) thường thuyết phục khách hàng ngay lập tức.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Cấp độ 1 (Intern / OJT / Fresher): "Kiến trúc dựa trên dịch vụ (Service-Based) khác gì với Modular Monolith và Microservices?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Modular Monolith là 1 tiến trình triển khai duy nhất có ranh giới module chặt bên trong; Service-Based tách thành một số ít (4–12) dịch vụ miền thô triển khai độc lập nhưng vẫn dùng chung 1 CSDL quan hệ có kỷ luật; Microservices đi xa hơn khi buộc mỗi dịch vụ nhỏ sở hữu 1 CSDL hoàn toàn tách biệt và phải dùng sự kiện bất đồng bộ/Saga để giữ nhất quán.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không nhảy thẳng từ monolith lên microservices luôn cho xong?" → Vì tách CSDL ngay lập tức ép đội phải giải bài toán giao dịch phân tán (Saga/Outbox), join dữ liệu qua mạng, sao lưu nhiều cụm CSDL và vận hành giám sát phức tạp — chi phí đó thường vượt xa lợi ích với các đội nhỏ đến vừa chưa có đội Platform/SRE chuyên trách (theo quy ước sư phạm, thường khi tổ chức mới có vài nhóm nhỏ).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đánh đồng Service-Based với SOA cổ điển có ESB/SOAP, hoặc nói "dùng chung CSDL nghĩa là ai sửa bảng nào cũng được".</li>
    </ul>
  </li>
  <li><strong>Cấp độ 2 (1–2 năm kinh nghiệm): "Bốn dịch vụ dùng chung 1 cụm PostgreSQL. Đội Booking muốn đổi tên một cột trên bảng dùng chung mà không được gây downtime cho các dịch vụ còn lại. Bạn làm thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Tuyệt đối không chạy <code>RENAME COLUMN</code> trực tiếp vì các container dịch vụ khác đang chạy bản cũ sẽ lập tức lỗi. Áp dụng <strong>Expand-and-Contract</strong>: (1) thêm cột mới + đổ dữ liệu cũ sang + giữ View tương thích; (2) deploy Booking v2 ghi kép cả hai cột; (3) để các dịch vụ khác tự chuyển sang đọc cột mới theo lịch riêng; (4) kiểm tra log/metric xác nhận không còn truy vấn nào đọc cột cũ rồi mới xoá cột ở bản phát hành sau.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu bảng đó có 50 triệu dòng thì câu <code>UPDATE ... SET lab_code = room_code</code> một phát có sao không?" → Có! Một lệnh <code>UPDATE</code> khổng lồ giữ khoá lâu, phình dead tuple (MVCC bloat) làm chậm cả hệ thống; ngoài thực tế phải backfill theo từng lô nhỏ có nghỉ (ví dụ 5.000 dòng mỗi giao dịch) song song với ghi kép dữ liệu mới.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời "Cho cả 4 dịch vụ deploy đồng loạt lúc 2 giờ sáng" (bỏ quên cửa sổ chồng lấn khi rolling restart và vô tình tạo lại sự phụ thuộc deploy chùm).</li>
    </ul>
  </li>
  <li><strong>Cấp độ 3 (3+ năm / Tech Lead): "Công ty có 25 lập trình viên, 1 monolith đang chậm phát hành vì module AI rút chữ PDF và module thu dữ liệu IoT hay sập kéo theo trang web chính. Sếp đòi tách thành 20 microservices. Bạn phản biện và đề xuất thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Không tranh luận bằng từ khoá phong trào mà trình bày bằng đánh đổi. Đề xuất tách vừa đủ <strong>2–4 dịch vụ miền thô</strong> (Service-Based: lõi web/booking, thu dữ liệu cảm biến, worker AI) đứng sau reverse proxy mỏng, tạm giữ 1 cụm PostgreSQL có role riêng từng dịch vụ, cổng CI Expand-and-Contract và ngân sách pool/PgBouncer. Ghi rõ các ngưỡng kích hoạt đo được trong ADR tuỳ bối cảnh hệ thống (ví dụ CPU/IOPS CSDL bão hoà kéo dài hoặc nhiều đội liên tục vướng lịch sửa bảng chung) trước khi trả chi phí tách CSDL kiểu Microservices.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Bạn giữ thế nào để 4 dịch vụ đó không mục ruỗng thành Distributed Monolith?" → Khoá 4 cổng fitness function tự động trên CI: cấm import chéo mã nguồn giữa các dịch vụ, ép role PostgreSQL quyền tối thiểu chặn ghi chéo bảng, cấm DDL phá vỡ trên bảng dùng chung, và giữ pipeline phát hành độc lập cho từng dịch vụ.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Gật đầu làm luôn 20 microservices mà không xem năng lực SRE, hoặc cố giữ 1 tiến trình duy nhất dù lỗi tràn RAM của AI đang đánh sập tính sẵn sàng của tính năng lõi.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lệnh <code>node chay/swarch-4-1-service-based/01-service-based-runtime.ts</code> và kiểm tra xem <code>booking-service</code>, <code>inventory-service</code> và <code>booking-after-crash</code> đều in ra các giá trị <code>pid</code> khác nhau trong khi <code>ai-assistant-svc</code> thoát với mã <code>137</code>.</li>
  <li>Chạy lệnh <code>node chay/swarch-4-1-service-based/02-schema-ownership-auditor.ts</code> và đọc kỹ cả 5 vi phạm bị bắt trong thư mục <code>chay/swarch-4-1-service-based/services-bad/</code>.</li>
  <li><strong>Thí nghiệm tự tay phá rồi sửa:</strong> Mở tạm tệp <code>chay/swarch-4-1-service-based/services-clean/manifest.json</code>, tăng <code>telemetry-service</code> từ <code>replicas: 3</code> lên <code>replicas: 6</code> (giữ nguyên <code>poolMax: 8</code>). Chạy lại <code>02-schema-ownership-auditor.ts</code> để tận mắt thấy lỗi <code>CONNECTION_POOL_OVERCOMMIT</code> bật đỏ (<code>88/80</code>), sau đó giảm <code>poolMax</code> hoặc trả <code>replicas</code> về <code>3</code> để xanh trở lại.</li>
  <li>Chạy toàn bộ 6 cổng kiểm CI bằng <code>node --test chay/swarch-4-1-service-based/03-service-based-fitness.test.ts</code> và (nếu máy có JDK 21) chạy thêm <code>java chay/swarch-4-1-service-based/04-JavaServiceSchemaGuard.java</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Sau khi khôi phục <code>services-clean/manifest.json</code>, lệnh <code>02-schema-ownership-auditor.ts</code> báo <code>[AUDIT services-clean] ... verdict=PASS (0 violations)</code> và <code>03-service-based-fitness.test.ts</code> xanh đủ <strong>6/6 test</strong> với <code>fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Service-Based Architecture (Kiến trúc dựa trên dịch vụ)</span><span class="v">Phong cách phân tán thực dụng gồm 4–12 dịch vụ miền thô triển khai độc lập và dùng chung một CSDL quan hệ được quản trị chặt.</span></div>
  <div class="kv"><span class="k">Coarse-Grained Domain Service (Dịch vụ miền thô)</span><span class="v">Một dịch vụ triển khai ôm trọn cả một mảng nghiệp vụ lớn (như Đặt phòng, Cảm biến) thay vì tách vụn theo từng bảng CRUD nhỏ.</span></div>
  <div class="kv"><span class="k">Enterprise Service Bus — ESB (Trục dịch vụ doanh nghiệp)</span><span class="v">Phần mềm trung gian tập trung trong SOA cổ điển (SWD392 Ch.16) chuyên chuyển đổi giao thức và điều phối quy trình — được loại bỏ hoàn toàn trong Service-Based.</span></div>
  <div class="kv"><span class="k">Logical Schema Partitioning (Phân vùng lược đồ logic)</span><span class="v">Chia một cụm CSDL vật lý theo tiền tố bảng hoặc schema riêng, mỗi bảng chỉ có đúng một dịch vụ chủ sở hữu quyền ghi kèm role tối thiểu quyền.</span></div>
  <div class="kv"><span class="k">Expand-and-Contract (Mở rộng rồi Thu hẹp)</span><span class="v">Mẫu nâng cấp CSDL không gián đoạn: thêm cột/View mới trước, nâng cấp từng dịch vụ độc lập, rồi mới xoá cột cũ khi không còn bên nào đọc.</span></div>
  <div class="kv"><span class="k">Connection Pool Budget (Ngân sách kết nối CSDL)</span><span class="v">Kỷ luật giữ tổng <code>replicas × poolMax</code> của mọi dịch vụ ở mức an toàn dưới trần <code>max_connections</code> của CSDL chung (thường ≤ 80%).</span></div>
  <div class="kv"><span class="k">Distributed Monolith (Nguyên khối phân tán)</span><span class="v">Anti-pattern khi đã tách thành nhiều dịch vụ qua mạng nhưng vẫn dính chặt mã nguồn hoặc lược đồ khiến mọi dịch vụ phải deploy cùng nhau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Service-Based Architecture</strong> là lựa chọn trung dung thực dụng: <strong>4–12 dịch vụ miền thô</strong> (bên trong vẫn phân tầng hoặc theo mô-đun) triển khai độc lập sau reverse proxy mỏng tuỳ chọn, dùng chung <strong>một CSDL quan hệ có kỷ luật</strong> (hoặc vài CSDL tách miền).</li>
  <li>Khác hoàn toàn với <strong>Enterprise SOA cổ điển (SWD392 Ch.16)</strong>: Service-Based bỏ hẳn nút thắt <strong>ESB</strong> nặng nề và chia dịch vụ theo miền nghiệp vụ thay vì chia theo tầng kỹ thuật.</li>
  <li>Bạn thu được <strong>cô lập lỗi theo tiến trình, co giãn độc lập, độ dễ triển khai cao và nhịp phát hành riêng</strong> mà vẫn giữ được giao dịch ACID đơn giản và chi phí vận hành vừa tầm — miễn là tránh <strong>ghép nối qua thư viện dùng chung</strong>.</li>
  <li>CSDL dùng chung chỉ sống khoẻ khi khoá đủ 4 hàng rào: <strong>một chủ ghi mỗi bảng</strong>, <strong>Expand-and-Contract</strong> cho bảng dùng chung, <strong>ngân sách connection pool</strong> (≤ 80% <code>max_connections</code>, hoặc PgBouncer transaction pooling) và <strong>role CSDL quyền tối thiểu</strong> (khoá <code>PUBLIC</code> cùng <code>ALTER DEFAULT PRIVILEGES</code>).</li>
  <li>Với lập trình viên làm một mình hoặc nhóm nhỏ một đội (như LabFlow Giai đoạn 1 hay cuongthai.com trên 1 VPS), hãy giữ <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Modular Monolith</a>; chỉ sang Service-Based khi tải bất đối xứng, vùng nổ sự cố hoặc nhiều nhóm miền thực sự cần — và chỉ tiến lên <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Microservices (Bài 4.2)</a> khi CSDL chung hoặc cỡ tổ chức chạm ngưỡng đo được ghi sẵn trong ADR.</li>
  <li>Theo dõi bức tranh lớn hơn trên <a href="/roadmap/software-architect">Lộ trình Software Architect</a> và <a href="/roadmap/backend">Lộ trình Backend</a>, rồi bước tiếp sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2 — Microservices</a>.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &amp; James Lewis — Microservices (2014)</span><span class="lc-sub">Tài liệu kinh điển định nghĩa dịch vụ có ranh giới và nguyên tắc "đầu cuối thông minh, đường ống đơn giản" — nền đối chiếu rõ nhất để thấy Service-Based dừng trước Microservices ở đâu.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Câu chuyện kỹ thuật thật giải thích vì sao việc gom hàng trăm microservice xé quá vụn về một dịch vụ duy nhất (monolith) giúp đội lấy lại tốc độ phát triển — bài học rõ về cái giá của phân mảnh quá sớm.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Cách Shopify ưu tiên ranh giới miền sạch sẽ trước khi phải trả cái giá tách mạng và tách CSDL.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Amazon Prime Video Tech — Gom dịch vụ giám sát âm thanh/video (2023)</span><span class="lc-sub">Bài học thực tế về chi phí của việc phân tán quá mịn trên một luồng giám sát cụ thể và lý do kích cỡ dịch vụ quan trọng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Architecture Center — Cloud Design Patterns</span><span class="lc-sub">Danh mục chính thức các mẫu Gateway Routing, Bulkhead cô lập lỗi và các mẫu chuyển đổi dần thường đi kèm kiến trúc Service-Based.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu gốc về schema, phân quyền role/GRANT, View tương thích và cấu hình max_connections khi nhiều dịch vụ dùng chung PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (ADR) Community Hub</span><span class="lc-sub">Kho mẫu ADR và chuẩn MADR dùng để viết ADR-0024 chốt ngưỡng chuyển Giai đoạn 1 → Giai đoạn 2 cho LabFlow AI.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tài liệu chuẩn cho node:child_process, node:sqlite và node:test được dùng để chạy cả 4 demo đa tiến trình và cổng kiểm CI trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Microservices: bounded services, independent deployment, and the real costs|||4.2 — Microservices: dịch vụ có ranh giới, triển khai độc lập, và cái giá thật",
      slug: "swarch-4-2-microservices",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất kiến trúc Microservices qua nguyên tắc mỗi dịch vụ sở hữu dữ liệu, lực kéo xác định kích cỡ dịch vụ, cái giá thật về vận hành/quan sát/bảo mật, cách nhận diện và chặn Distributed Monolith bằng fitness function chạy thật trên Node.js và Java.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Distributed Architecture Styles</span>
<h2>Microservices: bounded services, independent deployment, and the real costs</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>, you saw how Service-Based Architecture gives you 4 to 12 independently deployable domain services while keeping the simplicity of one governed relational database. Now take the final step across the distributed boundary: what happens when <strong>every service owns its own private database</strong>, deploys on its own schedule without coordinating with any other team, and communicates strictly over the network? That is <strong>Microservices Architecture</strong>. When it fits, it unlocks massive organizational autonomy and fine-grained elasticity. When adopted prematurely or carelessly, it turns into a <strong>Distributed Monolith</strong> — paying every operational tax of a distributed system while losing the simplicity of a monolith. In this lesson, you will dissect Database-per-Service, learn how to size services using disintegrators and integrators, measure the real "microservices tax" (availability multiplication, tracing, Zero Trust east-west security), and catch five Distributed Monolith anti-patterns automatically with runnable Node.js/TypeScript and OpenJDK 21 demos plus <code>ADR-0025</code> for LabFlow AI.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 — Modern Architecture: Clean, DDD &amp; Microservices</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Monolith or Split by Numbers</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Debugging 6.4 — Tracing a Request with Correlation IDs</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Observability 6.1 — What a Span Is</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-15-3-logging-traceid">Spring Boot 15.3 — Structured Logging &amp; Tracing</a>: the high-level definition of microservices, the monolith-first rule of thumb, and basic correlation ID mechanics. We will not repeat those introductory overviews — instead, this lesson goes deep into <strong>private data ownership without cross-service SQL JOINs, service granularity forces, operational &amp; security costs, automated Distributed Monolith detection, and real industry evidence</strong>.</p></div>

<h3>1. Every service owns its data: no more cross-boundary SQL JOINs</h3>
<p>In Lesson 4.1, we compared Service-Based Architecture to a food court where five kitchen stalls share one partitioned walk-in cold storage room. Move up to <strong>Microservices</strong>, and you are no longer running a food court — you are running <strong>five completely separate restaurants along the same street</strong>. Each restaurant has its own kitchen, its own refrigerator, its own accounting ledger, its own staff, and its own renovation schedule. A chef from the pho restaurant is <em>strictly forbidden</em> from walking into the banh mi restaurant’s back room and opening its fridge. If one restaurant needs ingredients or status from another, it must place a formal order at the counter (an API call) or subscribe to delivery notices (an asynchronous event). You gain full autonomy — each restaurant can remodel its kitchen or switch its fridge supplier without telling the neighbors — but you now pay five rents, five utility bills, delivery delays on the street, and five ledgers to reconcile whenever a customer complains.</p>

<p>That mental model mirrors the seminal 2014 article <em>"Microservices"</em> by <strong>Martin Fowler and James Lewis</strong> (March 2014). Among its defining traits, four dictate almost every engineering decision you will make:</p>
<ul>
  <li><strong>Bounded independently deployable units:</strong> each service maps to a cohesive business capability (not a technical layer) and can be built, tested, deployed, scaled, and rolled back on its own.</li>
  <li><strong>Decentralized data management (Database per Service):</strong> each service owns its private data store. Other services cannot query its tables or share its schema directly — all access crosses a versioned API or event contract.</li>
  <li><strong>Smart endpoints and dumb pipes:</strong> business logic lives inside the services themselves; the transport between them (HTTP/REST, gRPC, or a message broker) only moves messages without embedding orchestration business rules like an old Enterprise Service Bus (ESB).</li>
  <li><strong>Design for failure:</strong> because every remote call crosses an unreliable network, any dependency can hang, drop packets, or crash at any moment — timeouts, fallbacks, retries with backoff, and circuit breakers are mandatory, not optional polish.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Clients &amp;<br>Edge Gateway</span><span class="lz-v">Web/mobile apps hit an API Gateway or Backend-for-Frontend (BFF, covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Lesson 10.2</a>) for TLS termination, edge auth, rate limiting, and minting a root W3C <code>traceparent</code> ID.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Bounded<br>Microservices</span><span class="lz-v">Independently deployable OS processes/containers (Node.js/TypeScript, Spring Boot, Go, etc.), each owned by one small team. Inter-service ("east-west") calls carry signed service tokens or mTLS and forward <code>traceparent</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Dumb Pipes<br>(HTTP + Broker)</span><span class="lz-v">Short, shallow synchronous calls where immediate response is required, plus asynchronous events through a broker (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Chapter 8</a>) to decouple writes and prevent cascading outages.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Private Data<br>Per Service</span><span class="lz-v">Each service has its own isolated database (or completely separate database instance/credentials). Enables <em>polyglot persistence</em> — e.g., PostgreSQL for bookings, a time-series store for IoT telemetry, Redis for short-lived rate state.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Platform &amp;<br>Observability</span><span class="lz-v">Automated per-service CI/CD, container orchestration, secret management, centralized JSON logs, metrics, and distributed trace waterfalls — the non-negotiable operational foundation.</span></div>
</div>

<p><strong>Why is Database-per-Service non-negotiable in true microservices?</strong> Suppose <code>booking-svc</code> queries <code>inventory_db.equipment_stock</code> directly via SQL to save one HTTP call. The moment <code>inventory-svc</code> renames a column, splits a table, or migrates from PostgreSQL to a document store, <code>booking-svc</code> crashes in production. You just destroyed independent deployment. Worse, two services writing to the same tables mean neither team can guarantee domain invariants alone.</p>

<p><strong>What if… you need a screen that previously took one 3-table SQL <code>JOIN</code>?</strong> On LabFlow AI Stage 3 (hypothetical multi-campus expansion), showing a student’s booking confirmation requires room schedule data from <code>booking-svc</code>, oscilloscope details from <code>inventory-svc</code>, and remaining lab-hour allowance from <code>quota-svc</code>. Because cross-database SQL <code>JOIN</code>s are banned, you must pick one of three architectural patterns — each with a real trade-off:</p>

<table>
<thead>
  <tr>
    <th>Replacement for SQL JOIN</th>
    <th>How it works</th>
    <th>What you gain</th>
    <th>What you pay</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>1. API Composition</strong> (shown in Demo 1)</td>
    <td>An aggregator/gateway calls <code>booking-svc</code>, <code>inventory-svc</code>, and <code>quota-svc</code> over RPC/HTTP and merges JSON in memory.</td>
    <td>Always reads fresh state; simple to start; no duplicated storage.</td>
    <td>Latency and failure probability multiply with every hop; painful for cross-service filtering/sorting/pagination.</td>
  </tr>
  <tr>
    <td><strong>2. Event-Carried State Transfer (local read cache)</strong></td>
    <td><code>inventory-svc</code> publishes <code>equipment.updated.v1</code>; <code>booking-svc</code> saves a tiny read-only local copy of equipment name/code in its own DB (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Lesson 8.1</a>).</td>
    <td>Fast local reads; <code>booking-svc</code> stays online even if <code>inventory-svc</code> goes down.</td>
    <td>Data is <em>eventually consistent</em> (briefly stale during event lag); extra storage and consumer sync code.</td>
  </tr>
  <tr>
    <td><strong>3. Dedicated CQRS Read Model</strong></td>
    <td>A separate query service subscribes to events from all three services and maintains a denormalized reporting view (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>).</td>
    <td>Complex dashboards, search, and pagination stay fast without stressing write services.</td>
    <td>Another deployable component, projection rebuild logic, and lag monitoring.</td>
  </tr>
</tbody>
</table>

<p>And what about <strong>writes spanning multiple databases</strong>? When a student books <code>LAB-A301</code> with oscilloscope <code>OSC-204</code> for 2 hours, <code>inventory-svc</code> deducts stock in <code>inventory.sqlite</code> and <code>quota-svc</code> deducts hours in <code>quota.sqlite</code>. There is <strong>no single local <code>BEGIN … COMMIT</code> transaction</strong> covering both files. If <code>quota-svc</code> crashes right after <code>inventory-svc</code> reserved the oscilloscope (which you will watch happen live in Demo 1), you cannot call <code>ROLLBACK</code> across processes — you must run an explicit <strong>compensating action</strong> (<code>RELEASE_EQUIPMENT</code>) to restore stock. Designing multi-service write workflows safely using Sagas and Transactional Outbox is the dedicated subject of <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a> (and you can review the practical API-level outbox preview already published in <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5</a>).</p>

<h3>2. Service granularity: how big is "just right"? Disintegrators vs. integrators</h3>
<p>The word <em>"micro"</em> in microservices has caused more broken architectures than almost any other prefix in software engineering. Beginners hear "micro" and assume a microservice must be under 100 lines of code or represent a single database table. That misconception spawns <strong>nano-services</strong> (dozens of tiny CRUD wrappers around individual tables), where rendering one checkout or booking page triggers a storm of network calls.</p>

<p>Think of dividing services like structuring departments inside a growing company. If you turn every individual employee into a separate legal company that must sign a VAT contract before asking a teammate <em>"is Room A301 free?"</em>, the organization spends all day signing invoices instead of shipping work. Conversely, if one giant department handles sales, warehouse logistics, payroll, and server ops under one manager, one bottleneck stalls everyone. Good granularity balances two opposing sets of architectural forces — adapted from the <strong>Disintegrators</strong> (reasons to split) and <strong>Integrators</strong> (reasons to keep together) framework in Richards &amp; Ford’s <em>Software Architecture: The Hard Parts</em> (whose original integrators are database transactions, workflow/choreography, shared code, and data relationships; the rows on heavy chatty workflows and small-team cognitive load below are practical additions of this lesson):</p>

<table>
<thead>
  <tr>
    <th>Disintegrators (Forces pushing you to SPLIT)</th>
    <th>Integrators (Forces pushing you to KEEP TOGETHER)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Different rates of change (volatility):</strong> Lab booking rules change every semester, while equipment asset catalog barely changes once a year.</td>
    <td><strong>ACID data transactions &amp; strict invariants:</strong> Two pieces of data must succeed or fail atomically together (e.g., booking slot + double-booking lock on the exact same room).</td>
  </tr>
  <tr>
    <td><strong>Independent scalability / elasticity:</strong> IoT sensor ingestion spikes 20x during lab exams while admin user management stays flat.</td>
    <td><strong>Heavy chatty workflows (lesson addition):</strong> If Service A must call Service B five times synchronously inside one user request, splitting them turns RAM calls into fragile network latency.</td>
  </tr>
  <tr>
    <td><strong>Fault isolation &amp; runtime risk:</strong> Heavy PDF parsing or AI job workers risk OOM crashes (<code>exit 137</code>) and must never take down core bookings.</td>
    <td><strong>Shared mutable data ownership:</strong> If two candidate services constantly write to the same core entity, they belong inside the same service boundary.</td>
  </tr>
  <tr>
    <td><strong>Security / compliance boundary:</strong> Payment/billing credentials or regulated student PII require stricter network and database isolation than public room schedules.</td>
    <td><strong>Small team cognitive load (lesson addition):</strong> A team of 4–6 developers maintaining 18 microservices spends more time upgrading dependencies and CI pipelines than building features.</td>
  </tr>
</tbody>
</table>

<p>In practice, <strong>Bounded Contexts from Strategic DDD</strong> (covered thoroughly in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3</a>) act as a healthy upper bound for service boundaries, while team cognitive load (Conway’s Law &amp; Team Topologies, <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1</a>) determines how many services one squad can realistically own and run on-call. Notice a critical distinction: <strong>a Bounded Context is NOT always 1-to-1 with a microservice</strong>. One Bounded Context may start as a single module in a Modular Monolith, grow into one coarse Service-Based service, and only later split into two or three microservices if disintegrators (like extreme elasticity or strict compliance) genuinely demand it.</p>

<p>Here is what a well-bounded <strong>Stage 3 LabFlow AI</strong> microservice slice looks like if the platform ever scales to a multi-university network with dedicated squads:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">booking-svc (owns <code>booking_db</code>)</div><div class="lz-nsub">Owns room schedules, booking lifecycle, and double-booking prevention. Keeps room-slot invariants local in ACID transactions; calls <code>inventory-svc</code> over versioned API and publishes <code>booking.confirmed.v1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">inventory-svc (owns <code>inventory_db</code>)</div><div class="lz-nsub">Owns physical lab assets (oscilloscopes, kits), stock reservations, QR check-in, and maintenance logs. Exposes <code>RESERVE</code> and compensating <code>RELEASE</code> endpoints; never touches booking tables.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">quota-svc (owns <code>quota_db</code>)</div><div class="lz-nsub">Owns student lab-hour budgets and faculty billing caps. Isolated database credentials for stricter auditability; enforces Zero Trust signature checks on every internal call.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">notification-svc (owns <code>notification_db</code>)</div><div class="lz-nsub">Subscribes asynchronously to <code>booking.confirmed.v1</code> to send email/push alerts. Slow SMTP providers or notification outages never slow down or fail a room booking.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Entity-Service (CRUD-per-Table) slicing.</strong> Splitting a domain by database table — creating <code>student-svc</code>, <code>room-svc</code>, <code>timeslot-svc</code>, <code>booking-svc</code>, and <code>equipment-svc</code> — looks tidy on a whiteboard but creates a disaster in production. Because no real business workflow fits inside one table, every user click fans out across four or five remote hops, latency skyrockets, and any schema change ripples across all five repos. Always slice by <strong>business capability and data cohesion</strong>, never by individual database tables.</p></div>

<h3>3. The "microservices tax": operational cost, availability multiplication, observability, and security</h3>
<p>In a monolith, calling <code>quotaService.deduct(studentId, 2)</code> is a single in-memory function call: nanosecond overhead, guaranteed delivery inside the same process, zero serialization, and one stack trace if it throws. The instant you split that call across a network boundary, you start paying the <strong>microservices tax</strong> across four dimensions.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hop 0 · Edge</span><span class="lz-t">API Gateway</span><span class="lz-d">Authenticates student JWT, generates W3C <code>traceparent</code> (<code>00-&lt;traceId&gt;-&lt;spanId&gt;-01</code>), signs short-lived internal service token, and starts root span.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 1 · RPC</span><span class="lz-t">inventory-svc</span><span class="lz-d">Verifies service signature, reserves <code>OSC-204</code> in <code>inventory.sqlite</code>, logs child span with same <code>traceId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 2 · RPC</span><span class="lz-t">quota-svc</span><span class="lz-d">Verifies signature, deducts 2 hours in <code>quota.sqlite</code>. If it crashes (<code>exit 137</code>) or times out, caller triggers compensation <code>RELEASE_EQUIPMENT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 3 · Write</span><span class="lz-t">booking-svc</span><span class="lz-d">Commits confirmed record to <code>booking.sqlite</code> with <code>trace_id</code> stored for audit; emits async event for <code>notification-svc</code>.</span></div>
</div>

<h4>3.1 Availability multiplication and tail latency</h4>
<p>Suppose every single microservice is engineered to a solid <strong>99.9% availability SLA</strong> (about <strong>8.76 hours of downtime per year</strong>). Now imagine a synchronous request chain where Service A calls B, which calls C, and so on across <em>N</em> services, and all <em>N</em> must respond for the user’s request to succeed. Under the simplifying assumption of <strong>independent failures</strong> (back-of-the-envelope calculation — real systems can be even worse when services share a cloud region or DNS), total availability multiplies: <code>A_total = A^N</code>. You can verify the numbers in Demo 1:</p>
<ul>
  <li><strong>1 service at 99.9%:</strong> 99.900% → ~<strong>8.76 hours/year</strong> downtime.</li>
  <li><strong>3 synchronous hops at 99.9%:</strong> 99.700% → ~<strong>26.25 hours/year</strong> downtime.</li>
  <li><strong>5 synchronous hops at 99.9%:</strong> 99.501% → ~<strong>43.71 hours/year</strong> downtime.</li>
  <li><strong>10 synchronous hops at 99.9%:</strong> 99.004% → ~<strong>87.21 hours/year</strong> downtime (nearly 10x worse!).</li>
  <li>And if each service is only <strong>99.5%</strong> reliable, a 10-hop synchronous chain collapses to <strong>95.111%</strong> — over <strong>428 hours/year</strong> of outage!</li>
</ul>
<p>The exact same math punishes latency: when one request waits sequentially on 5 remote calls, your user suffers the <em>sum</em> of every network round-trip, JSON parse, TLS handshake, and p95 garbage-collection pause (<strong>tail latency amplification</strong>). This is why the classic Fallacies of Distributed Computing (covered in upcoming <a href="/courses/distributed-systems/learn?lessonSlug=dist-0-2-nga-nhan">Distributed Systems 0.2</a> and partial-failure mechanics in upcoming <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">Distributed Systems 1.3</a>) hit synchronous microservice chains so hard. Architectural defense: keep synchronous call depth shallow (conventionally <strong>≤ 2 hops</strong>), move non-critical work like notifications to asynchronous events (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-1-dong-bo-bat-dong-bo">Lesson 10.1</a>), and enforce strict timeouts and circuit breakers.</p>
<p><strong>Delivering on "design for failure" (Section 1) without triggering a retry storm:</strong> To survive brief network blips across remote hops, pair strict <strong>timeouts</strong> with bounded <strong>retries using exponential backoff and jitter</strong> (randomizing the wait interval so thousands of waiting callers do not hammer a recovering dependency at the exact same millisecond). However, be careful of a classic interview trap called <strong>retry amplification (retry storm)</strong>: if every hop in a 3-hop chain (<code>gateway → booking → inventory → quota</code>) makes 3 attempts on failure (1 initial call + 2 retries), a single failing user click multiplies into <code>3 × 3 × 3 = 27</code> requests slamming an already overloaded <code>quota-svc</code>, turning a brief slowdown into a self-inflicted outage. The rule in production: retry <em>only</em> idempotent operations, enforce retry budgets or retry at a single outermost boundary rather than stacking retries at every hop, and place a <strong>circuit breaker</strong> in front of unhealthy dependencies so calls fail fast instead of piling up.</p>

<h4>3.2 Operational &amp; distributed observability overhead</h4>
<p>Running 15 microservices instead of 1 monolith multiplies operational surfaces: 15 CI/CD pipelines, 15 container images, 15 sets of database migrations and backups, backward-compatible API evolution, and a heavier local development setup. When a student reports <em>"my booking spun for 12 seconds and failed with 500"</em>, there is no single stack trace anymore. Without centralized observability, debugging turns into a murder mystery across 15 terminal windows.</p>
<p><strong>Why independent deployment demands Expand-and-Contract API evolution:</strong> Because caller and callee no longer deploy at the exact same second, breaking a JSON contract breaks production. Suppose <code>inventory-svc</code> (callee) wants to rename <code>remainingQty</code> to <code>availableUnits</code> in its response — in what order do you deploy callee and caller? You cannot rename it in one release without breaking <code>booking-svc</code> (caller) or forcing a coordinated lockstep deploy. Instead, use <strong>Expand-and-Contract</strong>: (1) <em>Expand</em> — deploy <code>inventory-svc</code> first returning <strong>both</strong> fields (<code>{"remainingQty": 4, "availableUnits": 4}</code>); (2) <em>Migrate</em> — deploy <code>booking-svc</code> to read <code>availableUnits</code>; (3) <em>Contract</em> — once metrics confirm no caller reads the old field, deploy <code>inventory-svc</code> again to drop <code>remainingQty</code>. To catch accidental breaking field changes automatically in CI before merge, teams pair this habit with <strong>consumer-driven contract tests</strong> (covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Lesson 10.5</a>).</p>
<p>At minimum, production microservices require three synchronized telemetry pillars (already taught practically in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-1-1-log-la-gi">Logs A–Z 1.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Observability 6.4 — Reading Trace Waterfalls</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">Observability 8.1 — Health Probes</a>):</p>
<ul>
  <li><strong>Distributed Tracing (W3C <code>traceparent</code>):</strong> every service must extract incoming <code>traceparent</code>, record its own child <code>spanId</code> + duration, and forward the header on every outbound HTTP call or message.</li>
  <li><strong>Structured JSON Logs correlated by <code>traceId</code>:</strong> searching one <code>traceId</code> instantly pulls every log line across <code>booking-svc</code>, <code>inventory-svc</code>, and <code>quota-svc</code> in chronological order.</li>
  <li><strong>Golden Metrics &amp; Readiness/Liveness Probes:</strong> per-service request rate, error rate, p95/p99 latency, and isolated health checks so an orchestrator restarts only a stuck instance without cascading false restarts.</li>
</ul>

<h4>3.3 Security angle — East-West traffic, forged internal headers, and secret sprawl</h4>
<p>In a monolith, a function call from <code>booking</code> to <code>quota</code> happens inside private process RAM — an external attacker cannot walk between them. In microservices, every internal call travels over an internal network (<strong>east-west traffic</strong>). A dangerously common mistake among first-time microservice teams is treating the internal network as "trusted": the API gateway validates the user’s JWT and attaches plain headers like <code>X-User-Id: SE180123</code> and <code>X-User-Role: student</code>, and downstream services trust those headers blindly.</p>
<p><strong>How an attacker exploits this:</strong> suppose a low-risk peripheral service — say an <code>avatar-upload-svc</code> or webhook fetcher — has a Server-Side Request Forgery (SSRF) bug or a compromised dependency. The attacker uses that foothold inside the private VPC/Docker network to send a direct request straight to <code>quota-svc</code> with a forged header <code>X-User-Role: admin</code>, completely bypassing the API Gateway! Because <code>quota-svc</code> never verifies <em>who</em> called it, the attacker drains or manipulates anyone’s lab quota. Meanwhile, splitting one app into 15 services also creates 15 sets of database credentials, API keys, and cloud bucket secrets — remember the real incident on <strong>cuongthai.com (10/10/2026)</strong> where running local dev/tests with real production R2 keys leaked 98 test files into the production bucket and sent real report emails to fake addresses. Multiply that misconfiguration risk by 15 services and secret management becomes a first-class security problem.</p>
<p><strong>How to defend:</strong> apply internal <strong>Zero Trust</strong>. Never trust plain internal headers alone — authenticate every service-to-service hop using <strong>mutual TLS (mTLS)</strong> or <strong>short-lived cryptographically signed service tokens</strong> (HMAC/JWT specifying caller, target audience, and trace context, demonstrated live in Demo 1), enforce authorization checks inside the target service itself, and isolate dev/test sandboxes so local runs can never touch production secrets.</p>

<h3>4. Distributed Monolith: the worst of both worlds — and how to measure and block it</h3>
<p>Picture <strong>buying four separate apartments on four different streets</strong> — paying four mortgages, four HOA fees, and wasting an hour commuting between them — <strong>yet wiring all four apartments to one shared circuit breaker and one shared front-door lock</strong>. Whenever you fix a lamp in Apartment A, power goes out in all four apartments. That is a <strong>Distributed Monolith</strong>: a system deployed as multiple separate processes over the network that remains <em>tightly coupled</em> underneath. You pay 100% of the microservices tax (network latency, partial failures, complex deployment, distributed tracing) while gaining <strong>0%</strong> of independent deployability.</p>

<p>How do you spot a Distributed Monolith objectively instead of arguing by opinion? Measure five concrete signals — all five are checked automatically in Demo 2 and Demo 4:</p>

<table>
<thead>
  <tr>
    <th>Anti-pattern Signal</th>
    <th>What it looks like in real repos</th>
    <th>Automated CI metric / guard</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>1. Lockstep Deployment</strong></td>
    <td>To ship one booking feature, teams must coordinate and deploy <code>booking-svc</code>, <code>inventory-svc</code>, and <code>quota-svc</code> together in one release window.</td>
    <td>Track <code>lockstepRatio</code> = multi-service releases / total releases (illustrative CI ceiling: ≤ 25%).</td>
  </tr>
  <tr>
    <td><strong>2. Cross-Database Access</strong></td>
    <td><code>booking-svc</code> opens a read/write connection directly to <code>inventory_db</code> to run a quick SQL <code>JOIN</code>.</td>
    <td>Static scan + isolated DB credentials: fail build if source references any foreign DB identifier.</td>
  </tr>
  <tr>
    <td><strong>3. Shared Domain Library</strong></td>
    <td>Multiple services import <code>@labflow/shared-domain-models</code> containing ORM entities or business rules; changing one field forces upgrading every service in lockstep.</td>
    <td>Allow only thin, backward-compatible cross-cutting SDKs (e.g., logging/tracing); ban shared domain entity packages across services.</td>
  </tr>
  <tr>
    <td><strong>4. Deep Synchronous Call Chains</strong></td>
    <td><code>gateway → booking → inventory → quota → audit</code> runs synchronously on one user click (4 hops).</td>
    <td>Graph check on service topology manifest: fail CI if max synchronous chain depth &gt; 2 hops.</td>
  </tr>
  <tr>
    <td><strong>5. Missing Trace Propagation</strong></td>
    <td>Downstream calls drop <code>traceparent</code>/<code>x-trace-id</code>, making cross-service incident triage blind.</td>
    <td>Static/contract check verifying outbound RPC clients attach trace headers (we will inspect integration anti-patterns further in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-3-anti-pattern">Lesson 10.3</a>).</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — "We have 8 Git repos and Docker Compose, so we are running Microservices!"</strong> Separate Git repositories and separate containers do <em>not</em> make microservices. If all 8 containers connect to one shared database without ownership boundaries, share one npm/Maven <code>shared-domain</code> package, and have to be deployed together on Friday night whenever a DTO changes, you have built a <strong>Distributed Monolith</strong>. A clean <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Modular Monolith</a> or <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Service-Based Architecture</a> is strictly superior in speed, reliability, and cost.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Measure</span><span class="lz-t">Audit coupling first</span><span class="lz-d">Measure lockstep release ratio, cross-DB queries, shared domain packages, and synchronous call depth over the last 20 releases.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Untangle</span><span class="lz-t">Break data &amp; lib ties</span><span class="lz-d">Replace shared domain libraries with versioned API/event contracts (duplicate small DTOs intentionally); remove foreign DB queries via API or local read copies.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Merge or Split</span><span class="lz-t">Right-size boundaries</span><span class="lz-d">If two nano-services always change and deploy together (strong integrators), <strong>merge them back into one service</strong> — merging is often smarter than splitting further.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Guard CI</span><span class="lz-t">Lock with fitness tests</span><span class="lz-d">Run automated topology fitness functions (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>) and consumer-driven contract tests (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Lesson 10.5</a>) on every PR.</span></div>
</div>

<h4>Real-world industry evidence — why even giants respect the microservices tax</h4>
<ul>
  <li><strong>Segment — <em>"Goodbye Microservices"</em> (2018, official Segment engineering blog):</strong> Segment had split its integration destinations into more than 100 (around 140) destinations, each running as its own microservice with a separate repository and queue. For a modest engineering team, updating a shared library across all those repos, managing over a hundred separate queues, and debugging cascading failures consumed huge developer bandwidth. They consolidated those destination services back into a single well-structured service, dramatically improving reliability and iteration speed.</li>
  <li><strong>Shopify — <em>"Deconstructing the Monolith"</em> (2019, official Shopify Engineering blog):</strong> Rather than smashing a massive Rails codebase into hundreds of network-separated microservices, Shopify invested heavily in enforcing strict internal domain boundaries inside a <strong>Modular Monolith</strong> — capturing maintainability without paying distributed network and deployment overhead everywhere.</li>
  <li><strong>Amazon Prime Video Tech (2023, official Prime Video Tech blog):</strong> For one specific internal audio/video quality monitoring service previously architected across distributed serverless components (Step Functions, Lambda functions, and S3 frame transfers between steps), the Prime Video team reported that consolidating that single workflow into one process eliminated expensive inter-component data transfer bottlenecks and reduced infrastructure cost for that service by 90%. Note carefully: this does <em>not</em> mean "microservices are always bad or more expensive" — Prime Video still uses distributed services elsewhere — it proves that <strong>splitting a high-bandwidth, tightly coupled workflow across network boundaries destroys both cost and scalability</strong>.</li>
</ul>

<div class="note-ct"><p><strong>Real-world reality check from cuongthai.com:</strong> Today, <strong>cuongthai.com</strong> runs Cloudflare → <code>nginx</code> → Docker Compose (Next.js, Express + TypeScript, PostgreSQL via Prisma, Redis) on a <strong>single 6 GB RAM VPS</strong>, with Docker images built on a 12-core / 31 GB home machine because building on the VPS previously triggered OOM kills (<code>exit 137</code>). Even with <em>one</em> backend process, real operations already demanded strict discipline after real incidents: racing deploy pipelines causing schema mismatch 500s (<strong>03/07/2026</strong>), a mismatched Alpine/<code>musl</code> Dockerfile killing the backend with 502 for ~7 minutes (<strong>18/08/2026</strong>), and concurrent release sessions bumping versions 11 times in 4.5 hours (<strong>19–20/08/2026</strong>). Imagine fracturing cuongthai.com into 12 microservices with 12 separate databases, a message broker, and a tracing stack on that 6 GB VPS: container memory overhead, connection pools, and telemetry collectors would exhaust RAM before the first student even loaded a lesson, and solo incident response would become unmanageable. Microservices solve <em>organizational scaling problems</em> (multiple independent squads), not solo-developer or small-team problems. (We will also examine monolith vs. microservices from a scale perspective in upcoming <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">System Design 12.3</a> and systematically compare all styles in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>.)</p></div>

<h4>Architectural decision record for LabFlow AI: ADR-0025</h4>
<p>Continuing directly from <code>ADR-0024</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>), an honest architect writes down <strong>why we are NOT adopting full Microservices yet</strong> — and sets objective gates for when Stage 3 becomes justified. Copy this template from <code>chay/swarch-4-2-microservices/ADR-0025-microservices-readiness-gate.md</code>:</p>

<pre><code class="language-text"># ADR-0025: Defer Full Microservices for LabFlow AI and Define Stage-3 Readiness Gates

- Status: Accepted (Builds on ADR-0024 — Service-Based Stage 2)
- Context: 4–6 backend developers (or student capstone squad); single VPS / small managed
  cloud budget; no dedicated SRE/platform team. Runtime isolation of AI PDF jobs and
  horizontal scaling of telemetry are already solved by Stage 2 Service-Based Architecture.

- Decision: Defer full Database-per-Service Microservices until AT LEAST TWO of the three
  illustrative Stage-3 trigger gates (1–3) fire consistently AND the mandatory prerequisite
  is satisfied:
  Trigger gates (require at least 2 of 3):
  1. Data-tier contention / polyglot need: one domain saturates shared DB IOPS (&gt;75%
     sustained) or requires a specialized database engine (e.g., time-series for IoT).
  2. Team scale: backend org exceeds ~25–35 devs across 4+ autonomous squads whose
     migrations collide weekly despite Expand-and-Contract.
  3. Compliance / security isolation: billing or regulated PII legally requires an
     isolated DB credential boundary and security zone.

  Mandatory prerequisite (required BEFORE splitting the first database):
  - Platform readiness FIRST: automated per-service CI/CD, W3C traceparent tracing,
    service-to-service auth (mTLS/signed tokens), and CI Distributed Monolith guards
    must already be live before splitting the first database.

- Migration strategy when triggered: Extract ONE bounded service at a time (starting with
  telemetry-svc) via Strangler Fig (Lesson 10.4) — never a big-bang rewrite.</code></pre>

<h3>5. Hands-on walkthrough on your machine (Node.js/TypeScript + OpenJDK 21 + Spring Boot counterpart)</h3>
<p>Every concept above is backed by runnable code in <code>chay/swarch-4-2-microservices/</code>. All measurements and outputs below were captured on the authoring machine (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong>) — your exact PIDs and millisecond timings will differ. If you are on <strong>Node 22 LTS</strong>, TypeScript files run natively without flags from Node 22.18+ (or 23.6+); on earlier Node 22 releases, pass <code>--experimental-strip-types</code>. <code>node:sqlite</code> works without flags from Node 22.13+.</p>

<h4>Demo 1: Three OS-process microservices with private SQLite DBs, traceparent waterfall, Zero Trust auth, partial failure &amp; availability math</h4>
<p>Instead of sharing one database file like Lesson 4.1, <code>01-db-per-service-runtime.ts</code> spawns three real OS worker processes (<code>workers/booking-worker.ts</code>, <code>workers/inventory-worker.ts</code>, <code>workers/quota-worker.ts</code>) communicating via IPC messages, where each worker owns its own isolated SQLite file (<code>data/booking.sqlite</code>, <code>data/inventory.sqlite</code>, <code>data/quota.sqlite</code>). Run it:</p>

<pre><code class="language-bash">node chay/swarch-4-2-microservices/01-db-per-service-runtime.ts</code></pre>

<div class="out">=== 1. DATABASE-PER-SERVICE TOPOLOGY (3 OS PROCESSES, 3 SQLITE FILES) ===
booking-svc   pid=62731 db=data/booking.sqlite
inventory-svc pid=62732 db=data/inventory.sqlite
quota-svc     pid=62733 db=data/quota.sqlite
distinctProcesses=3 sharedDbFiles=0

=== 2. API COMPOSITION + W3C TRACEPARENT WATERFALL ===
incoming traceparent=00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
composedResult status=201 bookingId=BK-101 remainingEquip=4 remainingHours=8
  span service=inventory-svc pid=62732 parent=00f067aa0ba902b7 span=96378543 durationMs=0.79
  span service=quota-svc pid=62733 parent=00f067aa0ba902b7 span=1494b881 durationMs=0.56
  span service=booking-svc pid=62731 parent=00f067aa0ba902b7 span=823a7d54 durationMs=1.83

=== 3. SECURITY ANGLE: FORGED INTERNAL HEADER BLOCKED (ZERO TRUST) ===
attackResult status=403 error=INVALID_SERVICE_SIGNATURE audit="Blocked unverified internal call claiming role=admin caller=avatar-upload-svc"

=== 4. PARTIAL FAILURE + COMPENSATION + FAULT ISOLATION ===
step1 reserveEquipment status=200 remainingQty=3
step2 quotaServiceCall status=503 error=PROCESS_EXITED_137
step3 compensationRelease status=200 remainingQty=4 compensated=true
step4 bookingReadWhileQuotaDown status=200 count=1 faultIsolation=PASS

=== 5. AVAILABILITY MULTIPLICATION (ASSUMING INDEPENDENT FAILURES) ===
sla=99.9% syncHops= 1 combined=99.900% downtimePerYear=8.76h
sla=99.9% syncHops= 3 combined=99.700% downtimePerYear=26.25h
sla=99.9% syncHops= 5 combined=99.501% downtimePerYear=43.71h
sla=99.9% syncHops=10 combined=99.004% downtimePerYear=87.21h
sla=99.5% syncHops= 1 combined=99.500% downtimePerYear=43.8h
sla=99.5% syncHops= 3 combined=98.507% downtimePerYear=130.74h
sla=99.5% syncHops= 5 combined=97.525% downtimePerYear=216.82h
sla=99.5% syncHops=10 combined=95.111% downtimePerYear=428.28h</div>

<p>Read sections 2, 3, and 4 carefully. First, every single hop in section 2 has its own <code>pid</code> and child <code>span</code> linking back to the gateway’s <code>parent=00f067aa0ba902b7</code> — that is how distributed tracing reconstructs a cross-process call tree. Second, in section 3, <code>avatar-upload-svc</code> tried to impersonate an internal admin call, and <code>quota-svc</code> rejected it with <code>403 INVALID_SERVICE_SIGNATURE</code> via constant-time HMAC verification (<code>timingSafeEqual</code>). Third, in section 4, <code>quota-svc</code> terminated with <code>exit 137</code> <em>after</em> <code>inventory-svc</code> already committed <code>remainingQty=3</code> — note that exit code <code>137</code> is triggered intentionally by the worker calling <code>process.exit(137)</code> inside <code>workers/quota-worker.ts</code> to simulate an OS OOM-kill (<code>128 + SIGKILL 9</code>) safely without actually exhausting your machine’s RAM. Because there was no database rollback across files, the coordinator ran <code>RELEASE_EQUIPMENT</code> to restore <code>remainingQty=4</code> while <code>booking-svc</code> kept serving reads (<code>status=200</code>).</p>

<h4>Demo 2: Automated Distributed Monolith Auditor (Node.js/TypeScript)</h4>
<p><code>02-distributed-monolith-auditor.ts</code> scans two sample topologies on disk: <code>microservices-clean/</code> (strict Database-per-Service, shallow 1-hop sync call, 20% lockstep ratio, valid <code>traceparent</code> propagation) versus <code>microservices-bad/</code> (a textbook Distributed Monolith). Run the auditor:</p>

<pre><code class="language-bash">node chay/swarch-4-2-microservices/02-distributed-monolith-auditor.ts</code></pre>

<div class="out">=== AUDIT microservices-clean (microservices-clean) ===
verdict=PASS violations=0 maxSyncDepth=1 lockstepRatio=0.2
=== AUDIT microservices-bad (microservices-bad (distributed monolith)) ===
verdict=FAIL violations=5 maxSyncDepth=3 lockstepRatio=0.8
  [SHARED_DATABASE_ACCESS] booking-svc: Source references foreign database "inventory_db" directly
  [MISSING_TRACE_PROPAGATION] booking-svc: Service performs outbound sync calls without propagating traceparent/x-trace-id
  [SHARED_DOMAIN_LIBRARY] booking-svc,inventory-svc,quota-svc,audit-svc: 4 services share domain model package "@labflow/shared-domain-models" (creates lockstep upgrades)
  [SYNC_CHAIN_TOO_DEEP] booking-svc: Sync chain depth=3 (booking-svc -&gt; inventory-svc -&gt; quota-svc -&gt; audit-svc) exceeds limit 2
  [LOCKSTEP_DEPLOYMENT_RISK] release-pipeline: 4/5 releases (80%) deployed multiple services together (limit 25%)</div>

<h4>Demo 3: Turning rules into a CI fitness gate with <code>node:test</code></h4>
<p>Architecture rules written only in Confluence decay within a month. Wrap the auditor and availability invariant inside <code>03-microservices-fitness.test.ts</code> so any pull request introducing cross-database access, a shared domain library, or a deep sync chain turns CI red:</p>

<pre><code class="language-bash">node --test chay/swarch-4-2-microservices/03-microservices-fitness.test.ts</code></pre>

<div class="out">▶ Microservices architecture fitness functions
  ✔ passes cleanly on bounded microservices-clean topology (0.781333ms)
  ✔ catches all 5 Distributed Monolith anti-patterns on microservices-bad (0.2415ms)
  ✔ proves availability multiplication degrades rapidly on long synchronous chains (0.077375ms)
✔ Microservices architecture fitness functions (1.629583ms)
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 88.535291</div>

<h4>Demo 4: OpenJDK 21 boundary guard + Spring Boot counterpart</h4>
<p>On Java/Spring teams, you enforce the exact same checks using plain Java CI tools or ArchUnit/Spring Boot starters. First, run our standalone JDK 21 guard (<code>04-JavaMicroserviceBoundaryGuard.java</code>) on the exact same clean and bad topologies:</p>

<pre><code class="language-bash">java chay/swarch-4-2-microservices/04-JavaMicroserviceBoundaryGuard.java</code></pre>

<div class="out">[JDK21 GUARD] microservices-clean -&gt; verdict=PASS violations=0 maxSyncDepth=1 lockstep=0.20
[JDK21 GUARD] microservices-bad -&gt; verdict=FAIL violations=5 maxSyncDepth=3 lockstep=0.80
  - SHARED_DOMAIN_LIBRARY: booking-svc,inventory-svc,quota-svc,audit-svc
  - SHARED_DATABASE_ACCESS: booking-svc reads inventory_db
  - MISSING_TRACE_PROPAGATION: booking-svc
  - SYNC_CHAIN_TOO_DEEP: depth=3 limit=2
  - LOCKSTEP_DEPLOYMENT_RISK: 4/5 (80%)</div>

<p><strong>On the Spring Boot side:</strong> in production <strong>Spring Boot 3.2+</strong> microservices, each service runs with its own datasource configuration (<code>spring.datasource.url</code> pointing strictly to its own database), uses <strong>Micrometer Tracing + OpenTelemetry</strong> (<code>management.tracing.propagation.type=w3c</code>) so Spring’s injected <code>RestClient.Builder</code> (introduced in Spring Boot 3.2+) automatically attaches W3C <code>traceparent</code> headers on outbound calls, and protects internal endpoints with Spring Security JWT/mTLS. For synchronous <code>RestClient</code> calls, set connect and read timeouts directly on the HTTP request factory (since Resilience4j’s <code>@TimeLimiter</code> only wraps asynchronous types such as <code>CompletableFuture</code>), and annotate the client method explicitly with <code>@CircuitBreaker(name = "inventoryClient", fallbackMethod = "reserveFallback")</code> so the Resilience4j configuration actually takes effect. <em>(Illustrative configuration below — not executed inside this sandbox because Spring Boot/Resilience4j/OpenTelemetry collectors are not installed here; the equivalent runtime behavior ran live in Demo 1 and Demo 4 above.)</em></p>

<pre><code class="language-yaml"># booking-svc/src/main/resources/application.yml (illustrative Spring Boot 3.2+ snippet)
spring:
  application:
    name: booking-svc
  datasource:
    url: jdbc:postgresql://booking-db.internal:5432/booking_db
    username: booking_svc_owner
management:
  tracing:
    sampling:
      probability: 1.0
    propagation:
      type: w3c   # automatically propagates W3C traceparent via RestClient (Spring Boot 3.2+)
resilience4j:
  circuitbreaker:
    instances:
      inventoryClient:
        failureRateThreshold: 50
        waitDurationInOpenState: 15s</code></pre>

<pre><code class="language-java">// Illustrative Spring Boot 3.2+ outbound call: RestClient timeout + @CircuitBreaker + signed token
@Service
public class InventoryApiClient {
    private final RestClient restClient; // Auto-instrumented by Micrometer Tracing (Spring Boot 3.2+)

    public InventoryApiClient(RestClient.Builder builder) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(300));
        factory.setReadTimeout(Duration.ofMillis(800)); // Sync timeout goes on HTTP client, not @TimeLimiter
        this.restClient = builder
            .baseUrl("https://inventory-svc.internal")
            .requestFactory(factory)
            .build();
    }

    @CircuitBreaker(name = "inventoryClient", fallbackMethod = "reserveFallback")
    public ReservationDto reserve(String equipmentId, String serviceJwt) {
        return restClient.post()
            .uri("/api/v1/equipment/{id}/reserve", equipmentId)
            .header("Authorization", "Bearer " + serviceJwt)
            .retrieve()
            .body(ReservationDto.class);
    }

    private ReservationDto reserveFallback(String equipmentId, String serviceJwt, Throwable ex) {
        throw new DependencyUnavailableException("inventory-svc unavailable for " + equipmentId, ex);
    }
}</code></pre>

<h3>6. How teams do this in production</h3>
<ul>
  <li><strong>Handling the "make it microservices because it sounds modern" request (outsourcing / FPT Software reality):</strong> Clients or managers sometimes ask for microservices on a 5-person greenfield project because it looks good on a slide deck. Experienced tech leads do not argue with buzzwords — they present a two-column cost table (delivery velocity, infra cost, CI/CD setup weeks, on-call burden, availability multiplication) and propose a <strong>Modular Monolith or Service-Based Architecture first</strong>, backed by a written ADR stating the concrete scale gates that will trigger extracting the first microservice later.</li>
  <li><strong>Production Readiness Checklist before creating any new microservice:</strong> Mature engineering orgs never let a team spin up a new microservice on a whim. Every new service must pass a readiness checklist: named owner squad (and on-call rotation), dedicated database + backup plan, independent CI/CD pipeline with rollback, health probes (liveness/readiness), W3C trace propagation + structured JSON logs, service-to-service authentication, and consumer-driven contract tests (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Lesson 10.5</a>).</li>
  <li><strong>Duplicate small DTOs rather than sharing domain packages:</strong> Across microservices, a small amount of code duplication (each service defining its own 15-line <code>EquipmentSummaryDto</code>) is vastly cheaper than coupling five services to one shared ORM entity package. Remember the rule: <em>duplication is far cheaper than the wrong abstraction across deployable boundaries</em>.</li>
  <li><strong>Extract incrementally, never Big Bang:</strong> When a monolith genuinely hits scaling or organizational limits, teams peel off <em>one</em> well-bounded, high-leverage service at a time using the <strong>Strangler Fig pattern</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Lesson 10.4</a>) — proving tracing, CI/CD, and rollback on that single service before extracting a second.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "What is the single biggest difference between Service-Based Architecture (4.1) and Microservices (4.2), and why can’t microservices share one database?"</strong>
    <p><strong>Sample answer:</strong> In Service-Based Architecture, a few coarse domain services share one governed relational database, keeping local ACID transactions. In Microservices, <em>each service owns its own private database</em> and exposes data only through versioned APIs or events. Sharing a database breaks independent deployment because any schema migration or table lock in one service can crash or stall another service.</p>
    <p><strong>Follow-up "why?":</strong> <em>"If you can’t run a SQL JOIN across services, how do you build a page that needs booking, equipment, and quota data?"</em> → Explain the three trade-offs: API Composition (fresh but adds hops/latency), Event-Carried State Transfer / local read copy (fast and resilient, eventually consistent), or a dedicated CQRS read model for complex queries.</p>
    <p><strong>Common mistake:</strong> Answering "microservices means smaller codebases using Docker and REST APIs" without mentioning private data ownership or independent deployment.</p>
  </li>
  <li><strong>[Junior · 1–2 years] "In a booking flow spanning Inventory and Quota microservices, Inventory succeeds and Quota crashes right after. How do you handle that without a shared database transaction?"</strong>
    <p><strong>Sample answer:</strong> Because there is no single ACID <code>ROLLBACK</code> across two private databases, you handle partial failure with timeouts/circuit breakers plus an explicit <strong>compensating action</strong> (for example, calling <code>RELEASE_EQUIPMENT</code> to return stock, as shown in Demo 1) — and in production you make both the forward and compensating steps <em>idempotent</em> and durable using a Saga and Transactional Outbox (Chapter 9).</p>
    <p><strong>Follow-up "why?":</strong> <em>"Why not just use two-phase commit (2PC / XA) across both databases?"</em> → 2PC holds database locks across network round-trips, reducing throughput and blocking participants if the coordinator fails; modern microservices favor Saga + eventual consistency instead.</p>
    <p><strong>Common mistake:</strong> Saying "put <code>@Transactional</code> on the controller" — local database transactions cannot roll back a remote HTTP call to another service’s database.</p>
  </li>
  <li><strong>[Mid · 2–3 years] "What is a Distributed Monolith, and what concrete evidence in a codebase or CI pipeline tells you a team accidentally built one?"</strong>
    <p><strong>Sample answer:</strong> A Distributed Monolith has multiple deployed services over the network that remain tightly coupled — paying distributed latency, partial failure, and ops overhead without independent deployability. Concrete evidence: high lockstep release ratio (services always deployed together), shared domain model libraries forcing synchronized upgrades, cross-database queries, and deep synchronous call chains where one outage cascades everywhere.</p>
    <p><strong>Follow-up "why?":</strong> <em>"If two services always deploy together every sprint, what is the fastest architectural fix?"</em> → First check if they were sliced too finely (strong integrators); often the cleanest fix is <strong>merging them back into one service</strong> rather than adding more queues or abstractions.</p>
    <p><strong>Common mistake:</strong> Blaming the programming language or Kubernetes instead of data coupling, shared libraries, and wrong service boundaries.</p>
  </li>
  <li><strong>[Senior · 3+ years] "Our 6-developer team runs a healthy monolith on one VPS. Leadership wants to split it into 12 microservices next quarter so we can ‘scale like Netflix.’ How do you respond?"</strong>
    <p><strong>Sample answer:</strong> Start by asking <em>which exact bottleneck</em> we are solving (CPU spike in one job? DB IOPS? team merge conflicts? compliance?). Show the real microservices tax for 6 developers: availability multiplication across sync chains, 12 pipelines/DBs to maintain, distributed tracing, and Zero Trust east-west security — backed by Segment (2018) and Prime Video (2023) lessons. Propose keeping a Modular Monolith (or extracting <em>just one</em> isolated hot worker as Service-Based) and write an ADR with measurable readiness gates for when full microservices actually pay off.</p>
    <p><strong>Follow-up "why?":</strong> <em>"What if one heavy PDF/AI job really is crashing the whole app with OOM right now?"</em> → Extract <em>only</em> that single unstable workload into a separate worker/service (Service-Based / targeted extraction), not 12 microservices at once.</p>
    <p><strong>Common mistake:</strong> Either blindly agreeing ("sure, let’s set up Kubernetes and 12 repos") or rejecting microservices dogmatically without proposing measurable trigger gates.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-4-2-microservices/01-db-per-service-runtime.ts</code> and inspect the three distinct SQLite files created under <code>chay/swarch-4-2-microservices/data/</code> (<code>booking.sqlite</code>, <code>inventory.sqlite</code>, <code>quota.sqlite</code>). Confirm in the console output that all three spans share the exact same <code>parent=00f067aa0ba902b7</code> while running under three distinct OS PIDs.</li>
  <li>Open <code>chay/swarch-4-2-microservices/microservices-bad/topology.json</code> and <code>microservices-bad/booking-svc/src/handler.ts</code>. Run <code>node chay/swarch-4-2-microservices/02-distributed-monolith-auditor.ts</code> to see all 5 Distributed Monolith violations.</li>
  <li>Now repair a temporary copy (or edit <code>microservices-bad</code> and revert after checking): remove the direct <code>inventory_db</code> reference, forward <code>traceparent</code> in <code>outboundHeaders</code>, replace <code>@labflow/shared-domain-models</code> with <code>@labflow/observability-sdk</code>, flatten the sync chain depth to ≤ 2, and reduce multi-service releases in <code>releaseHistory</code> to ≤ 25%. Re-run <code>02-distributed-monolith-auditor.ts</code> until it reports <code>verdict=PASS violations=0</code>.</li>
  <li>Restore the original files (if edited) and run the CI fitness gate: <code>node --test chay/swarch-4-2-microservices/03-microservices-fitness.test.ts</code> and the Java guard <code>java chay/swarch-4-2-microservices/04-JavaMicroserviceBoundaryGuard.java</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>01-db-per-service-runtime.ts</code> prints <code>distinctProcesses=3 sharedDbFiles=0</code> and <code>faultIsolation=PASS</code>, your repaired topology passes <code>02-distributed-monolith-auditor.ts</code> with <code>0 violations</code>, and <code>03-microservices-fitness.test.ts</code> reports <code>tests 3 / pass 3 / fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Database per Service</span><span class="v">Each microservice owns its private database schema and credentials; external services access its data only via APIs or events, never direct SQL.</span></div>
  <div class="kv"><span class="k">API Composition</span><span class="v">Query pattern where an aggregator calls multiple microservices and joins their responses in memory instead of running a cross-DB SQL JOIN.</span></div>
  <div class="kv"><span class="k">Disintegrators / Integrators</span><span class="v">Opposing architectural forces used to choose service granularity: reasons to split (volatility, scaling, fault isolation) vs. reasons to keep together (ACID transactions, chatty flows).</span></div>
  <div class="kv"><span class="k">Distributed Monolith</span><span class="v">Anti-pattern where services are deployed separately across a network yet remain tightly coupled (lockstep releases, shared DB/domain libs), incurring distributed cost with zero autonomy.</span></div>
  <div class="kv"><span class="k">Availability Multiplication</span><span class="v">Mathematical degradation of end-to-end uptime across synchronous call chains: <code>A^N</code> under independent failure assumptions (five 99.9% hops drop to ~99.5%).</span></div>
  <div class="kv"><span class="k">W3C traceparent</span><span class="v">Standard HTTP header (<code>00-traceId-spanId-flags</code>) propagated across service hops so distributed tracing tools stitch child spans into one waterfall.</span></div>
  <div class="kv"><span class="k">East-West Traffic</span><span class="v">Internal service-to-service network traffic inside a cluster; must be authenticated (mTLS or signed service tokens) under Zero Trust rather than trusting plain headers.</span></div>
  <div class="kv"><span class="k">Lockstep Deployment</span><span class="v">Having to deploy two or more services simultaneously because a breaking change couples them — the clearest operational warning sign of a Distributed Monolith.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>True <strong>Microservices</strong> combine bounded business capabilities, independent deployment, smart endpoints/dumb pipes, and strict <strong>Database-per-Service</strong> ownership — no cross-service SQL <code>JOIN</code>s or shared mutable tables.</li>
  <li>Right-sizing services is never about line count or one-table-per-service: balance <strong>disintegrators</strong> (rate of change, scaling, fault/security isolation) against <strong>integrators</strong> (ACID invariants, chatty workflows, team cognitive load).</li>
  <li>Every network boundary charges a real <strong>microservices tax</strong>: multiplied downtime on synchronous chains (<code>A^N</code>), tail latency, per-service CI/CD, W3C distributed tracing, and Zero Trust east-west authentication.</li>
  <li>A <strong>Distributed Monolith</strong> is the worst architectural outcome — detect and block it in CI by measuring lockstep release ratio, foreign DB access, shared domain libraries, synchronous call depth, and trace propagation.</li>
  <li>Real production stories (Segment 2018, Shopify 2019, Prime Video 2023) and <strong>cuongthai.com</strong>’s 6 GB VPS reality prove that small teams should earn microservices through measurable readiness gates (<code>ADR-0025</code>), not adopt them by default.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices — Martin Fowler &amp; James Lewis (2014)</span><span class="lc-sub">The foundational article defining bounded services, smart endpoints/dumb pipes, decentralized data management, and design for failure.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">First-hand engineering postmortem on how more than 100 (around 140) destination microservices — each with its own repo and queue — overwhelmed a small team and why consolidating them into a single service restored velocity.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Scaling up the Prime Video monitoring service — Prime Video Tech (2023)</span><span class="lc-sub">Official case study on consolidating one tightly coupled, high-bandwidth monitoring workflow into a single process to eliminate inter-step transfer bottlenecks.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">How Shopify enforced strict domain boundaries inside a modular monolith instead of jumping prematurely to distributed microservices.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Cloud &amp; Microservices Architecture Patterns — Microsoft Azure Architecture Center</span><span class="lc-sub">Official reference catalog for Circuit Breaker, Compensating Transaction, Strangler Fig, API Gateway, and Choreography patterns.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microservices Patterns — Chris Richardson (microservices.io)</span><span class="lc-sub">Reference pattern language covering Database per Service, API Composition, Saga, and Transactional Outbox for multi-service data consistency.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Các phong cách kiến trúc phân tán</span>
<h2>Microservices: dịch vụ có ranh giới, triển khai độc lập, và cái giá thật</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a>, bạn đã thấy Kiến trúc Dựa trên Dịch vụ (Service-Based Architecture) cho bạn 4 đến 12 dịch vụ miền triển khai độc lập nhưng vẫn giữ sự đơn giản của một cơ sở dữ liệu (CSDL) quan hệ dùng chung có kỷ luật. Giờ hãy bước nốt bước cuối sang ranh giới phân tán hoàn toàn: điều gì xảy ra khi <strong>mỗi dịch vụ tự sở hữu một CSDL riêng biệt</strong>, tự triển khai theo lịch của riêng đội mình mà không cần hẹn trước với đội khác, và chỉ nói chuyện với nhau qua mạng? Đó chính là <strong>Microservices (Kiến trúc vi dịch vụ)</strong>. Khi khớp bài toán, nó mở khoá quyền tự chủ cực lớn cho nhiều đội cùng lúc và khả năng mở rộng từng mảnh nhỏ. Nhưng khi tách quá sớm hoặc tách ẩu, bạn sẽ tạo ra <strong>Distributed Monolith (Nguyên khối phân tán)</strong> — phải trả đủ mọi loại "thuế" vận hành của hệ phân tán mà mất sạch sự đơn giản của nguyên khối. Trong bài này, bạn sẽ giải phẫu nguyên tắc <em>mỗi dịch vụ sở hữu dữ liệu</em>, học cách định kích cỡ dịch vụ bằng lực kéo tách và lực kéo gộp, tự tay đo cái giá thật của microservices (tính sẵn sàng nhân chập, truy vết phân tán, bảo mật lưu lượng nội bộ Zero Trust), và chạy mã Node.js/TypeScript + OpenJDK 21 để tự động bắt 5 dấu hiệu Distributed Monolith cùng mẫu <code>ADR-0025</code> cho LabFlow AI.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 — Kiến trúc hiện đại: clean architecture, DDD &amp; microservices</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Monolith hay tách dịch vụ</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Gỡ lỗi 6.4 — Lần theo một request qua nhiều dịch vụ bằng correlation ID</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Observability 6.1 — Một span là một khoảng thời gian có cha</a>, và <a href="/courses/spring-boot/learn?lessonSlug=sb-15-3-logging-traceid">Spring Boot 15.3 — Log có cấu trúc và tracing</a>: khái niệm nhập môn về microservices, luật bắt đầu từ nguyên khối (monolith-first), và cơ chế gắn mã tương quan cơ bản. Bài này không giảng lại phần mở đầu đó mà đi thẳng vào <strong>sở hữu dữ liệu riêng không còn SQL JOIN, lực kéo xác định kích cỡ dịch vụ, cái giá vận hành–quan sát–bảo mật, bộ quét bắt Distributed Monolith tự động và bằng chứng thật ngoài ngành</strong>.</p></div>

<h3>1. Mỗi dịch vụ sở hữu dữ liệu: không còn SQL JOIN xuyên ranh giới</h3>
<p>Ở Bài 4.1, ta ví Service-Based Architecture như một khu ẩm thực (food court) gồm 5 quầy bếp dùng chung một phòng kho lạnh tổng có chia ngăn. Lên tới <strong>Microservices</strong>, bạn không còn vận hành khu ẩm thực nữa — bạn đang vận hành <strong>chuỗi 5 nhà hàng độc lập nằm trên cùng một con phố</strong>. Mỗi nhà hàng có bếp riêng, tủ lạnh riêng, sổ kế toán riêng, nhân viên riêng và lịch sửa quán riêng. Đầu bếp quán phở <em>tuyệt đối bị cấm</em> tự ý chạy sang mở tủ lạnh sau bếp quán bánh mì để lấy nguyên liệu. Muốn biết trạng thái hay đặt nguyên liệu từ quán bên cạnh, quán phở phải gọi đơn đàng hoàng qua quầy giao nhận (gọi API) hoặc đăng ký nhận phiếu thông báo giao hàng (sự kiện bất đồng bộ). Đổi lại quyền tự chủ tuyệt đối — quán phở thích thay tủ lạnh kiểu mới hay đổi thực đơn mà chẳng cần xin phép ai — bạn phải trả 5 tiền thuê mặt bằng, 5 hoá đơn điện nước, rủi ro xe giao hàng tắc đường (độ trễ và lỗi mạng), và mỗi khi khách kêu "món bị nguội" thì phải dò sổ giao nhận của cả 3–4 nhà hàng cùng lúc.</p>

<p>Hình ảnh đời thường đó chính là tinh thần của bài viết kinh điển <em>"Microservices"</em> do <strong>Martin Fowler và James Lewis</strong> công bố tháng 3/2014. Trong các đặc điểm cốt lõi họ định nghĩa, có 4 nguyên tắc chi phối gần như mọi quyết định kỹ thuật khi bạn làm microservices:</p>
<ul>
  <li><strong>Dịch vụ có ranh giới và triển khai độc lập (Bounded independently deployable units):</strong> mỗi dịch vụ gói gọn một năng lực nghiệp vụ trọn vẹn (không phải một tầng kỹ thuật), có thể build, test, triển khai, mở rộng và quay lui độc lập hoàn toàn.</li>
  <li><strong>Quản trị dữ liệu phi tập trung — mỗi dịch vụ sở hữu dữ liệu riêng (Database per Service):</strong> mỗi dịch vụ nắm độc quyền kho dữ liệu của mình. Dịch vụ khác không được phép truy vấn thẳng vào bảng hay dùng chung schema; mọi trao đổi đều đi qua hợp đồng API có phiên bản hoặc qua sự kiện.</li>
  <li><strong>Đầu cuối thông minh, đường ống ngu ngốc (Smart endpoints and dumb pipes):</strong> toàn bộ nghiệp vụ nằm bên trong các dịch vụ; hạ tầng truyền tin ở giữa (HTTP/REST, gRPC hay message broker — bộ trung gian tin nhắn) chỉ làm đúng nhiệm vụ chuyển tin, không nhét luật nghiệp vụ điều phối khổng lồ như tổng đài ESB thời Enterprise SOA cũ.</li>
  <li><strong>Thiết kế để sống sót khi lỗi (Design for failure):</strong> vì mọi lời gọi đều băng qua mạng không tin cậy, bất kỳ dịch vụ đối tác nào cũng có thể chậm, rớt gói hoặc sập bất cứ lúc nào — nên giới hạn thời gian chờ (timeout), phương án dự phòng (fallback), thử lại giãn cách và cầu dao ngắt mạch (circuit breaker) là bắt buộc, không phải đồ trang trí.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Client &amp;<br>Cổng biên (Gateway)</span><span class="lz-v">Web/app gọi qua API Gateway hoặc Backend-for-Frontend (BFF — sẽ học sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-2-gateway-bff">Bài 10.2</a>) để giải mã TLS, kiểm token người dùng, giới hạn tốc độ và phát sinh mã vết gốc W3C <code>traceparent</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Các Microservice<br>có ranh giới</span><span class="lz-v">Những tiến trình/container triển khai độc lập (Node.js/TypeScript, Spring Boot, Go…), mỗi dịch vụ do một đội nhỏ làm chủ. Mọi cuộc gọi nội bộ ("east-west") đều mang chữ ký xác thực dịch vụ hoặc mTLS và chuyển tiếp <code>traceparent</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Đường ống mỏng<br>(HTTP + Broker)</span><span class="lz-v">Cuộc gọi đồng bộ thật nông khi cần kết quả ngay, kết hợp sự kiện bất đồng bộ qua broker (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Chương 8</a>) để tách rời thao tác ghi và chặn sập dây chuyền.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Kho dữ liệu riêng<br>cho từng dịch vụ</span><span class="lz-v">Mỗi dịch vụ có CSDL hoàn toàn cách ly (instance/tài khoản riêng). Nhờ vậy bạn dùng được <em>polyglot persistence</em> (mỗi miền chọn đúng loại CSDL): PostgreSQL cho đặt lịch, CSDL chuỗi thời gian cho cảm biến IoT, Redis cho trạng thái ngắn hạn.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Hạ tầng nền &amp;<br>Quan sát phân tán</span><span class="lz-v">CI/CD tự động theo từng dịch vụ, điều phối container, quản lý bí mật (secrets), log JSON tập trung, chỉ số (metrics) và biểu đồ thác truy vết — nền móng bắt buộc không thể thiếu.</span></div>
</div>

<p><strong>Vì sao nguyên tắc Database-per-Service là bắt buộc trong microservices đúng nghĩa?</strong> Hãy hình dung <code>booking-svc</code> mở kết nối truy vấn thẳng sang bảng <code>inventory_db.equipment_stock</code> cho "tiện" đỡ tốn một cuộc gọi HTTP. Ngay khoảnh khắc đội <code>inventory-svc</code> đổi tên cột, tách bảng hoặc chuyển kho thiết bị sang CSDL khác, <code>booking-svc</code> lập tức sập trên production. Quyền triển khai độc lập bị phá huỷ hoàn toàn. Tệ hơn, nếu hai dịch vụ cùng ghi vào một bảng thì không đội nào tự đảm bảo nổi luật bất biến nghiệp vụ của mình.</p>

<p><strong>Nếu… bạn cần dựng một màn hình mà trước đây chỉ tốn một câu SQL <code>JOIN</code> 3 bảng thì sao?</strong> Hãy giả định <strong>LabFlow AI Giai đoạn 3</strong> (mở rộng cho chuỗi nhiều trường đại học): màn hình xác nhận đặt phòng cần lịch phòng từ <code>booking-svc</code>, thông tin máy hiện sóng từ <code>inventory-svc</code>, và số giờ lab còn lại từ <code>quota-svc</code>. Vì SQL <code>JOIN</code> xuyên CSDL bị cấm, bạn phải chọn một trong ba mẫu kiến trúc thay thế — mỗi mẫu đều có sự đánh đổi rõ ràng:</p>

<table>
<thead>
  <tr>
    <th>Cách thay thế SQL JOIN</th>
    <th>Cách hoạt động</th>
    <th>Được gì</th>
    <th>Trả giá gì</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>1. API Composition</strong> (ghép qua API — chạy thật ở Demo 1)</td>
    <td>Một cổng gom/aggregator gọi lần lượt <code>booking-svc</code>, <code>inventory-svc</code>, <code>quota-svc</code> qua RPC/HTTP rồi ghép JSON trong RAM.</td>
    <td>Dữ liệu luôn tươi mới; dễ làm bước đầu; không nhân bản dữ liệu.</td>
    <td>Độ trễ và xác suất lỗi nhân lên theo số chặng gọi; rất khó lọc/sắp xếp/phân trang xuyên nhiều dịch vụ.</td>
  </tr>
  <tr>
    <td><strong>2. Event-Carried State Transfer</strong> (bản sao đọc cục bộ)</td>
    <td><code>inventory-svc</code> phát sự kiện <code>equipment.updated.v1</code>; <code>booking-svc</code> lưu một bản sao đọc nhỏ (mã + tên thiết bị) ngay trong CSDL của mình (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Bài 8.1</a>).</td>
    <td>Đọc cục bộ cực nhanh; <code>booking-svc</code> vẫn chạy bình thường ngay cả khi <code>inventory-svc</code> đang sập.</td>
    <td><em>Nhất quán cuối cùng (eventual consistency)</em> — dữ liệu có thể lệch vài trăm mili-giây khi sự kiện đang tới; tốn thêm bộ nhớ và code đồng bộ.</td>
  </tr>
  <tr>
    <td><strong>3. Mô hình đọc CQRS riêng</strong> (CQRS Read Model)</td>
    <td>Một dịch vụ truy vấn riêng nghe sự kiện từ cả ba dịch vụ và dựng sẵn bảng phẳng tối ưu cho tìm kiếm/báo cáo (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>).</td>
    <td>Bảng điều khiển phức tạp, tìm kiếm và phân trang chạy mượt mà không làm nặng các dịch vụ ghi.</td>
    <td>Thêm một dịch vụ phải vận hành, thêm code dựng lại projection khi lỗi, và phải theo dõi độ trễ đồng bộ.</td>
  </tr>
</tbody>
</table>

<p>Còn các thao tác <strong>ghi xuyên qua nhiều CSDL</strong> thì sao? Khi sinh viên đặt phòng <code>LAB-A301</code> kèm máy hiện sóng <code>OSC-204</code> trong 2 giờ, <code>inventory-svc</code> trừ tồn kho trong <code>inventory.sqlite</code> còn <code>quota-svc</code> trừ giờ trong <code>quota.sqlite</code>. Lúc này <strong>KHÔNG tồn tại lệnh <code>BEGIN … COMMIT</code> chung</strong> phủ cả hai tệp CSDL! Nếu <code>quota-svc</code> đột ngột chết ngay sau khi <code>inventory-svc</code> đã giữ thiết bị (bạn sẽ chứng kiến tận mắt ở Demo 1), bạn không thể gọi <code>ROLLBACK</code> xuyên tiến trình — mà phải gọi một <strong>hành động bù trừ (compensating action)</strong> tường minh là <code>RELEASE_EQUIPMENT</code> để trả lại máy vào kho. Cách thiết kế quy trình ghi đa dịch vụ an toàn bằng Saga và Transactional Outbox là chủ đề trọng tâm của <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a> (bạn cũng có thể xem trước bản thực hành mức API đã có ở <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5</a>).</p>

<h3>2. Kích cỡ dịch vụ: bao nhiêu là vừa? Lực kéo tách và lực kéo gộp</h3>
<p>Chữ <em>"micro"</em> (siêu nhỏ) trong tên gọi microservices có lẽ là chữ gây hiểu lầm tai hại nhất ngành phần mềm. Người mới nghe "micro" thường tưởng một microservice chỉ nên dài dưới 100 dòng code hoặc tương ứng với đúng một bảng CSDL. Hiểu lầm đó đẻ ra <strong>nano-services (dịch vụ siêu vụn)</strong> — hàng chục dịch vụ CRUD mỏng dính bọc quanh từng bảng riêng lẻ, khiến một cú bấm chuột phải bắn ra cả cơn mưa gọi mạng.</p>

<p>Hãy liên tưởng việc chia kích cỡ dịch vụ giống như chia phòng ban trong một công ty đang lớn. Nếu bạn tách từng nhân viên thành một công ty độc lập, hễ muốn hỏi đồng nghiệp <em>"phòng A301 chiều nay có trống không?"</em> lại phải lập hợp đồng xuất hoá đơn VAT cho nhau, thì cả công ty suốt ngày chỉ ngồi ký giấy tờ thay vì làm sản phẩm. Ngược lại, nếu dồn hết bán hàng, kho vận, kế toán và vận hành máy chủ vào chung một phòng dưới tay một quản lý, chỉ cần một khâu nghẽn là cả công ty đứng bánh. Kích cỡ dịch vụ hợp lý là điểm cân bằng giữa hai nhóm lực ngược chiều — dựa trên khung <strong>Disintegrators (Lực kéo tách)</strong> và <strong>Integrators (Lực kéo gộp)</strong> của Mark Richards &amp; Neal Ford trong <em>Software Architecture: The Hard Parts</em> (danh sách lực kéo gộp gốc gồm giao dịch CSDL, workflow/choreography, mã dùng chung và quan hệ dữ liệu; hai dòng về luồng gọi chéo dày và tải nhận thức đội nhỏ dưới đây là bổ sung của bài):</p>

<table>
<thead>
  <tr>
    <th>Disintegrators (Lực kéo TÁCH dịch vụ ra)</th>
    <th>Integrators (Lực kéo GỘP chung một dịch vụ)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Tần suất thay đổi khác nhau (volatility):</strong> luật đặt phòng lab đổi gần như mỗi học kỳ, trong khi danh mục tài sản thiết bị cả năm mới đổi một lần.</td>
    <td><strong>Giao dịch ACID và bất biến chặt:</strong> hai mảnh dữ liệu bắt buộc cùng thành công hoặc cùng thất bại tức thì (ví dụ: ghi lịch đặt phòng + khoá chống đặt trùng trên chính phòng đó).</td>
  </tr>
  <tr>
    <td><strong>Nhu cầu mở rộng độc lập (elasticity):</strong> luồng thu dữ liệu cảm biến IoT tăng vọt 20 lần vào tuần thi thực hành trong khi trang quản trị tài khoản gần như đứng yên.</td>
    <td><strong>Luồng gọi chéo dày đặc — chattiness (bổ sung của bài):</strong> nếu Dịch vụ A phải gọi đồng bộ sang Dịch vụ B tới 5 lần trong cùng một request người dùng, tách ra chỉ biến lời gọi trong RAM thành độ trễ mạng mong manh.</td>
  </tr>
  <tr>
    <td><strong>Cô lập lỗi và rủi ro runtime:</strong> dịch vụ bóc tách PDF nặng hoặc chạy AI dễ dính lỗi hết RAM (<code>exit 137</code>), tuyệt đối không được kéo sập tính năng đặt phòng cốt lõi.</td>
    <td><strong>Cùng ghi chung một thực thể dữ liệu:</strong> nếu hai ứng viên dịch vụ liên tục cùng cập nhật một nhóm dữ liệu cốt lõi thì chúng thuộc về cùng một ranh giới dịch vụ.</td>
  </tr>
  <tr>
    <td><strong>Ranh giới bảo mật / tuân thủ (compliance):</strong> thanh toán, hạn mức tài chính hoặc dữ liệu cá nhân nhạy cảm cần khoá CSDL và vùng mạng tách biệt hẳn với lịch phòng công khai.</td>
    <td><strong>Tải nhận thức của đội nhỏ — team cognitive load (bổ sung của bài):</strong> một nhóm 4–6 lập trình viên mà phải gánh 18 microservice sẽ tốn hết thời gian nâng cấp thư viện và sửa CI thay vì làm tính năng.</td>
  </tr>
</tbody>
</table>

<p>Trong thực tế, <strong>Bounded Context (Ngữ cảnh có ranh giới)</strong> trong Domain-Driven Design chiến lược (sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3</a>) thường đóng vai trò là <em>trần kích cỡ</em> tự nhiên, còn tải nhận thức của đội (Định luật Conway và Team Topologies, <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1</a>) quyết định một đội gánh được tối đa bao nhiêu dịch vụ khi trực sự cố. Ghi nhớ một điểm rất hay bị nhầm: <strong>một Bounded Context KHÔNG nhất thiết bằng 1-1 một microservice</strong>. Một Bounded Context có thể bắt đầu là một module trong Modular Monolith, lớn lên thành một dịch vụ thô trong Service-Based, và chỉ tách thành 2–3 microservice khi lực kéo tách thực sự lớn hơn lực kéo gộp.</p>

<p>Dưới đây là lát cắt <strong>LabFlow AI Giai đoạn 3</strong> được chia ranh giới hợp lý (nếu sau này mở rộng thành nền tảng liên trường với nhiều đội độc lập):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">booking-svc (sở hữu <code>booking_db</code>)</div><div class="lz-nsub">Làm chủ lịch phòng, vòng đời lượt đặt và luật chống đặt trùng. Giữ bất biến lịch phòng ngay trong giao dịch ACID cục bộ; gọi <code>inventory-svc</code> qua API có phiên bản và phát sự kiện <code>booking.confirmed.v1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">inventory-svc (sở hữu <code>inventory_db</code>)</div><div class="lz-nsub">Làm chủ tài sản phòng lab (máy hiện sóng, bộ kit), giữ chỗ thiết bị, quét QR mượn/trả và nhật ký bảo trì. Cung cấp API <code>RESERVE</code> và API bù trừ <code>RELEASE</code>; không bao giờ chạm vào bảng đặt phòng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">quota-svc (sở hữu <code>quota_db</code>)</div><div class="lz-nsub">Làm chủ hạn mức giờ lab của sinh viên và ngân sách của từng khoa. Tách hẳn tài khoản CSDL để dễ kiểm toán; bắt buộc kiểm chữ ký Zero Trust trên mọi cuộc gọi nội bộ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">notification-svc (sở hữu <code>notification_db</code>)</div><div class="lz-nsub">Nghe bất đồng bộ sự kiện <code>booking.confirmed.v1</code> để gửi email/thông báo đẩy. Máy chủ gửi mail chậm hay lỗi hoàn toàn không làm chậm hay hỏng thao tác đặt phòng.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cắt dịch vụ theo bảng (Entity-Service / CRUD-per-Table).</strong> Chia hệ thống thành <code>student-svc</code>, <code>room-svc</code>, <code>timeslot-svc</code>, <code>booking-svc</code> và <code>equipment-svc</code> trông rất gọn trên bảng trắng nhưng là thảm hoạ ngoài production. Vì không một nghiệp vụ thật nào nằm gọn trong một bảng, mỗi cú bấm của người dùng sẽ toả ra 4–5 chặng gọi mạng, độ trễ tăng vọt và mỗi lần sửa schema lại lan qua cả 5 repo. Luôn cắt theo <strong>năng lực nghiệp vụ và độ gắn kết dữ liệu</strong>, tuyệt đối không cắt theo từng bảng CSDL.</p></div>

<h3>3. "Thuế Microservices": chi phí vận hành, tính sẵn sàng nhân chập, quan sát và góc bảo mật</h3>
<p>Trong một khối nguyên khối, lời gọi <code>quotaService.deduct(studentId, 2)</code> chỉ là một lời gọi hàm trong RAM: tốn vài nano-giây, chắc chắn tới nơi trong cùng tiến trình, không phải đóng gói JSON, và lỗi thì có đúng một stack trace duy nhất. Ngay khoảnh khắc bạn kéo lời gọi đó băng qua đường mạng, bạn bắt đầu phải trả <strong>"thuế microservices"</strong> trên bốn mặt trận.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 0 · Biên</span><span class="lz-t">API Gateway</span><span class="lz-d">Xác thực JWT sinh viên, sinh header chuẩn W3C <code>traceparent</code> (<code>00-&lt;traceId&gt;-&lt;spanId&gt;-01</code>), ký token dịch vụ ngắn hạn và mở span gốc.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1 · RPC</span><span class="lz-t">inventory-svc</span><span class="lz-d">Kiểm chữ ký dịch vụ, giữ máy <code>OSC-204</code> trong <code>inventory.sqlite</code>, ghi nhận child span gắn cùng <code>traceId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · RPC</span><span class="lz-t">quota-svc</span><span class="lz-d">Kiểm chữ ký, trừ 2 giờ trong <code>quota.sqlite</code>. Nếu tiến trình chết (<code>exit 137</code>) hoặc timeout, bên gọi lập tức chạy bù trừ <code>RELEASE_EQUIPMENT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Ghi</span><span class="lz-t">booking-svc</span><span class="lz-d">Lưu lượt đặt đã xác nhận vào <code>booking.sqlite</code> kèm <code>trace_id</code> để kiểm toán; phát sự kiện bất đồng bộ cho <code>notification-svc</code>.</span></div>
</div>

<h4>3.1 Tính sẵn sàng nhân chập (Availability Multiplication) và độ trễ đuôi</h4>
<p>Giả sử mỗi microservice của bạn đều được làm kỹ đạt độ sẵn sàng <strong>99,9%</strong> (khoảng <strong>8,76 giờ gián đoạn mỗi năm</strong>). Giờ xét một chuỗi gọi đồng bộ nối tiếp: Dịch vụ A gọi B, B gọi C… qua <em>N</em> dịch vụ, và tất cả <em>N</em> dịch vụ đều phải sống thì request của người dùng mới thành công. Dưới giả định đơn giản hoá là <strong>lỗi xảy ra độc lập</strong> (phép tính ước lượng nhanh — thực tế còn dễ tệ hơn khi các dịch vụ dùng chung vùng mạng hoặc DNS), xác suất sẵn sàng toàn chuỗi bị nhân chập: <code>A_total = A^N</code>. Bạn có thể tự kiểm lại bằng số chạy thật ở Demo 1:</p>
<ul>
  <li><strong>1 dịch vụ ở mức 99,9%:</strong> 99,900% → ~<strong>8,76 giờ/năm</strong> gián đoạn.</li>
  <li><strong>3 chặng đồng bộ ở mức 99,9%:</strong> 99,700% → ~<strong>26,25 giờ/năm</strong> gián đoạn.</li>
  <li><strong>5 chặng đồng bộ ở mức 99,9%:</strong> 99,501% → ~<strong>43,71 giờ/năm</strong> gián đoạn.</li>
  <li><strong>10 chặng đồng bộ ở mức 99,9%:</strong> 99,004% → ~<strong>87,21 giờ/năm</strong> gián đoạn (tệ hơn gần 10 lần!).</li>
  <li>Còn nếu mỗi dịch vụ chỉ đạt <strong>99,5%</strong>, chuỗi 10 chặng đồng bộ tụt thẳng xuống <strong>95,111%</strong> — hơn <strong>428 giờ/năm</strong> chết hệ thống!</li>
</ul>
<p>Phép toán tương tự cũng trừng phạt độ trễ: khi một request phải chờ tuần tự 5 chặng gọi từ xa, người dùng gánh trọn <em>tổng</em> độ trễ mạng, mã hoá JSON, bắt tay TLS và những nhịp khựng gom rác ở mốc chậm nhất (<strong>tail latency amplification — khuếch đại độ trễ đuôi</strong>). Đây chính là lý do <em>Tám ngộ nhận về tính toán phân tán</em> (sẽ học kỹ ở bài sắp ra mắt <a href="/courses/distributed-systems/learn?lessonSlug=dist-0-2-nga-nhan">Distributed Systems 0.2</a> và cơ chế hỏng một phần ở bài sắp ra mắt <a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">Distributed Systems 1.3</a>) đánh rất mạnh vào các chuỗi gọi đồng bộ dài. Cách phòng thủ ở tầm kiến trúc: giữ độ sâu chuỗi gọi đồng bộ thật nông (quy ước <strong>≤ 2 chặng</strong>), đẩy việc không cần kết quả ngay như gửi email sang sự kiện bất đồng bộ (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-1-dong-bo-bat-dong-bo">Bài 10.1</a>), và luôn đặt timeout cùng circuit breaker.</p>
<p><strong>Hiện thực hoá nguyên tắc "thiết kế để sống sót khi lỗi" (Mục 1) mà không gây bão thử lại (retry storm):</strong> Để vượt qua các cú chập chờn mạng thoáng qua giữa các chặng, bạn cần kết hợp <strong>timeout</strong> chặt chẽ với <strong>retry có giãn cách luỹ thừa kèm nhiễu ngẫu nhiên (exponential backoff + jitter)</strong> — rải đều thời điểm gọi lại để hàng nghìn client không đồng loạt đập vào dịch vụ vừa hồi phục trong cùng một mili-giây. Tuy nhiên, hãy cẩn thận với một cái bẫy rất hay bị hỏi khi phỏng vấn là <strong>khuếch đại thử lại (retry amplification / retry storm)</strong>: nếu mỗi tầng trong chuỗi 3 chặng (<code>gateway → booking → inventory → quota</code>) đều thử 3 lần khi gặp lỗi (1 lần đầu + 2 lần retry), thì chỉ 1 cú bấm thất bại của người dùng sẽ nhân thành <code>3 × 3 × 3 = 27</code> request giội thẳng xuống <code>quota-svc</code> đang quá tải, biến một trục trặc nhỏ thành cơn bão tự đánh sập hệ thống. Nguyên tắc ngoài production: chỉ retry thao tác <em>idempotent</em>, đặt hạn mức retry (retry budget) hoặc chỉ retry ở duy nhất một ranh giới ngoài cùng thay vì chồng retry ở từng tầng, và bọc thêm <strong>circuit breaker</strong> để ngắt nhanh khi dịch vụ hạ lưu đã chết.</p>

<h4>3.2 Chi phí vận hành và quan sát phân tán (Distributed Observability)</h4>
<p>Chạy 15 microservice thay vì 1 khối nguyên khối làm phình to mọi bề mặt vận hành: 15 pipeline CI/CD, 15 ảnh container, 15 bộ migration và lịch sao lưu CSDL, kỷ luật tiến hoá API tương thích ngược, và môi trường dev trên máy cá nhân nặng nề hơn hẳn. Khi sinh viên báo <em>"em bấm đặt phòng quay 12 giây rồi báo lỗi 500"</em>, bạn không còn một stack trace duy nhất nữa. Thiếu hệ thống quan sát tập trung, debug sự cố biến thành trò chơi trinh thám mở 15 cửa sổ terminal.</p>
<p><strong>Vì sao triển khai độc lập buộc phải dùng mẫu Mở rộng rồi Thu gọn (Expand-and-Contract) cho API:</strong> Do bên gọi (caller) và bên được gọi (callee) không còn triển khai trong cùng một giây, đổi vỡ hợp đồng JSON sẽ đánh sập production. Hãy xét ví dụ nhỏ: <code>inventory-svc</code> (callee) muốn đổi tên trường JSON <code>remainingQty</code> thành <code>availableUnits</code> — bạn phải deploy caller và callee theo thứ tự nào? Nếu đổi thẳng tên trong một bản deploy, <code>booking-svc</code> (caller) đang chạy sẽ lập tức lỗi, ép hai đội phải hẹn deploy đồng bộ (mất quyền triển khai độc lập). Cách làm đúng theo <strong>Expand-and-Contract</strong> gồm 3 nhịp: (1) <em>Mở rộng (Expand)</em> — deploy <code>inventory-svc</code> trước, trả về <strong>cả hai trường</strong> (<code>{"remainingQty": 4, "availableUnits": 4}</code>); (2) <em>Chuyển đổi (Migrate)</em> — deploy <code>booking-svc</code> sang đọc <code>availableUnits</code>; (3) <em>Thu gọn (Contract)</em> — khi số liệu xác nhận không còn bên nào đọc trường cũ nữa mới deploy <code>inventory-svc</code> để bỏ <code>remainingQty</code>. Để CI tự động bắt lỗi đổi trường phá vỡ hợp đồng trước khi merge, các đội kết hợp kỷ luật này với <strong>kiểm thử hợp đồng (contract test)</strong> — học chuyên sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Bài 10.5</a>.</p>
<p>Ở mức tối thiểu, microservices chạy production buộc phải có ba trụ cột đo đạc khớp nối với nhau (đã được dạy thực hành ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-1-1-log-la-gi">Log từ A đến Z 1.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Observability 6.4 — Đọc biểu đồ thác</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">Observability 8.1 — Bốn lượt thăm dò</a>):</p>
<ul>
  <li><strong>Truy vết phân tán (W3C <code>traceparent</code>):</strong> mọi dịch vụ đều phải đọc <code>traceparent</code> đầu vào, ghi lại <code>spanId</code> con cùng thời gian chạy của riêng mình, rồi chuyển tiếp header đó sang mọi cuộc gọi HTTP hay thông điệp gửi đi.</li>
  <li><strong>Log JSON có cấu trúc gắn chung <code>traceId</code>:</strong> chỉ cần tìm đúng một mã <code>traceId</code> là kéo ra toàn bộ dòng log của <code>booking-svc</code>, <code>inventory-svc</code> và <code>quota-svc</code> theo đúng thứ tự thời gian.</li>
  <li><strong>Chỉ số vàng (Golden Metrics) và lượt thăm dò Readiness/Liveness:</strong> lưu lượng, tỉ lệ lỗi, độ trễ p95/p99 của từng dịch vụ và điểm kiểm tra sức khoẻ độc lập để bộ điều phối chỉ khởi động lại đúng instance bị treo.</li>
</ul>

<h4>3.3 Góc kẻ xấu — Lưu lượng ngang (East-West Traffic), giả mạo header nội bộ và phình khoá bí mật</h4>
<p>Trong một khối nguyên khối, lời gọi từ <code>booking</code> sang <code>quota</code> nằm trọn trong bộ nhớ RAM kín — kẻ ngoài không chen chân vào giữa được. Trong microservices, mọi lời gọi nội bộ đi qua đường mạng bên trong cụm (<strong>east-west traffic — lưu lượng ngang</strong>). Một sai lầm rất hay gặp của đội mới tách microservices là mặc nhiên coi mạng nội bộ là "vùng an toàn": API Gateway kiểm JWT của người dùng rồi gắn hai header trần <code>X-User-Id: SE180123</code> và <code>X-User-Role: student</code>, còn các dịch vụ phía sau tin mù quáng vào hai header đó.</p>
<p><strong>Kẻ xấu lợi dụng điều này thế nào?</strong> Giả sử một dịch vụ rìa ít được để ý — chẳng hạn <code>avatar-upload-svc</code> hay một dịch vụ gọi webhook — dính lỗ hổng SSRF (Server-Side Request Forgery — giả mạo yêu cầu từ phía máy chủ) hoặc một thư viện npm độc hại. Kẻ tấn công mượn đúng bàn đạp bên trong mạng Docker/VPC riêng đó để bắn request thẳng sang <code>quota-svc</code> kèm header giả mạo <code>X-User-Role: admin</code>, đi vòng hoàn toàn qua API Gateway! Vì <code>quota-svc</code> không hề xác minh <em>ai đang gọi mình</em>, kẻ tấn công dễ dàng trừ sạch hoặc sửa hạn mức của bất kỳ sinh viên nào. Chưa hết, tách một app thành 15 dịch vụ đồng nghĩa với 15 bộ mật khẩu CSDL, khoá API và khoá lưu trữ cloud — hãy nhớ sự cố thật của <strong>cuongthai.com (10/10/2026)</strong> khi chạy dev/test trên máy cá nhân nhưng cầm nhầm khoá R2 thật làm 98 tệp rác lọt lên bucket production và bắn email báo cáo thật ra ngoài. Nhân rủi ro cấu hình nhầm đó lên 15 dịch vụ, quản lý bí mật (secret management) lập tức trở thành bài toán an ninh sống còn.</p>
<p><strong>Cách phòng thủ:</strong> áp dụng <strong>Zero Trust (không tin mặc định)</strong> ngay cả bên trong mạng nội bộ. Không bao giờ chỉ dựa vào header trần — bắt buộc xác thực từng chặng gọi giữa dịch vụ bằng <strong>mTLS (TLS hai chiều)</strong> hoặc <strong>token dịch vụ ký mật mã sống ngắn hạn</strong> (HMAC/JWT chốt rõ bên gọi, bên nhận và mã vết — chứng minh chạy thật ở Demo 1), tự kiểm quyền ngay tại dịch vụ đích, và bật "hộp cát" cách ly hoàn toàn để máy dev/test không bao giờ chạm được khoá production.</p>

<h3>4. Distributed Monolith: cơn ác mộng tệ nhất của cả hai thế giới — và cách đo để chặn</h3>
<p>Hãy tưởng tượng bạn <strong>mua 4 căn hộ riêng biệt trên 4 con phố khác nhau</strong> — trả gấp 4 tiền nhà, gấp 4 phí dịch vụ, ngày nào cũng kẹt xe chạy đi chạy lại giữa 4 căn — <strong>nhưng cả 4 căn hộ lại đấu chung MỘT cầu dao điện và dùng chung MỘT ổ khoá cửa</strong>. Hễ sửa bóng đèn ở căn A là cúp điện cả 4 căn. Đó chính là <strong>Distributed Monolith (Nguyên khối phân tán)</strong>: hệ thống được triển khai thành nhiều tiến trình chạy qua mạng nhưng bên dưới vẫn <em>dính chặt (tightly coupled)</em> vào nhau. Bạn gánh trọn 100% thuế microservices (độ trễ mạng, lỗi một phần, triển khai phức tạp, truy vết khó) trong khi thu về <strong>0%</strong> quyền triển khai độc lập.</p>

<p>Làm sao nhận diện Distributed Monolith bằng chứng cứ thay vì tranh cãi cảm tính? Hãy đo 5 dấu hiệu cụ thể — cả 5 dấu hiệu này đều được tự động kiểm trong Demo 2 và Demo 4:</p>

<table>
<thead>
  <tr>
    <th>Dấu hiệu Anti-pattern</th>
    <th>Biểu hiện thực tế trong repo &amp; deploy</th>
    <th>Thước đo / cổng chặn tự động trong CI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>1. Triển khai đồng bộ (Lockstep Deployment)</strong></td>
    <td>Muốn ra một tính năng đặt phòng, các đội phải hẹn nhau deploy cùng lúc <code>booking-svc</code>, <code>inventory-svc</code> và <code>quota-svc</code> trong một cửa sổ bảo trì.</td>
    <td>Đo <code>lockstepRatio</code> = số lượt phát hành đụng &gt;1 dịch vụ / tổng số lượt (ngưỡng quy ước minh hoạ trong CI: ≤ 25%).</td>
  </tr>
  <tr>
    <td><strong>2. Truy cập CSDL chéo (Cross-Database Access)</strong></td>
    <td><code>booking-svc</code> mở kết nối đọc/ghi thẳng vào <code>inventory_db</code> để viết câu SQL <code>JOIN</code> cho nhanh.</td>
    <td>Quét tĩnh mã nguồn + tách quyền tài khoản CSDL: đánh đỏ build nếu mã nhắc tới tên CSDL của dịch vụ khác.</td>
  </tr>
  <tr>
    <td><strong>3. Thư viện miền dùng chung (Shared Domain Library)</strong></td>
    <td>Nhiều dịch vụ cùng import gói <code>@labflow/shared-domain-models</code> chứa entity ORM hay luật nghiệp vụ; sửa 1 cột là bắt buộc nâng cấp và deploy cả cụm.</td>
    <td>Chỉ cho phép SDK hạ tầng thật mỏng (như log/tracing tương thích ngược); cấm chia sẻ gói domain entity xuyên dịch vụ.</td>
  </tr>
  <tr>
    <td><strong>4. Chuỗi gọi đồng bộ quá sâu (Deep Sync Chains)</strong></td>
    <td><code>gateway → booking → inventory → quota → audit</code> chạy đồng bộ nối tiếp trên một cú bấm (4 chặng).</td>
    <td>Kiểm đồ thị topology trong manifest: đánh đỏ CI nếu độ sâu chuỗi gọi đồng bộ &gt; 2 chặng.</td>
  </tr>
  <tr>
    <td><strong>5. Đứt dấu truy vết (Missing Trace Propagation)</strong></td>
    <td>Dịch vụ gọi hạ lưu làm rơi mất header <code>traceparent</code>/<code>x-trace-id</code>, khiến khi có sự cố không lần ra nguyên nhân.</td>
    <td>Kiểm tĩnh/hợp đồng bảo đảm client gọi ra ngoài có đính header truy vết (sẽ đào sâu thêm các anti-pattern tích hợp ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-3-anti-pattern">Bài 10.3</a>).</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Bọn em tách 8 repo Git và chạy Docker Compose, vậy là đang làm Microservices rồi!"</strong> Nhiều repo và nhiều container <em>không</em> đồng nghĩa với microservices. Nếu cả 8 container vẫn chọc chung một CSDL không có chủ sở hữu rõ ràng, cùng cài chung một gói npm/Maven <code>shared-domain</code>, và tối thứ Sáu nào đổi DTO cũng phải deploy cả 8 con cùng lúc, thì bạn đã dựng nên một <strong>Distributed Monolith</strong>. Trong trường hợp đó, một <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Modular Monolith</a> sạch sẽ hoặc <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Service-Based Architecture</a> ăn đứt hoàn toàn về tốc độ, độ ổn định lẫn chi phí.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Đo</span><span class="lz-t">Kiểm toán độ ghép nối</span><span class="lz-d">Đo tỉ lệ lockstep release, truy vấn CSDL chéo, gói domain dùng chung và độ sâu chuỗi gọi đồng bộ trong 20 lần phát hành gần nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Gỡ dây</span><span class="lz-t">Cắt dính dữ liệu &amp; thư viện</span><span class="lz-d">Thay gói domain dùng chung bằng hợp đồng API/sự kiện có phiên bản (chấp nhận lặp lại DTO nhỏ); bỏ SQL chéo sang API hoặc bản sao đọc cục bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Gộp lại</span><span class="lz-t">Chỉnh lại kích cỡ dịch vụ</span><span class="lz-d">Nếu hai dịch vụ nhỏ lúc nào cũng sửa chung và deploy chung (lực kéo gộp quá mạnh), <strong>hãy gộp chúng về lại một dịch vụ</strong> — gộp lại thường thông minh hơn là cố tách tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Khoá CI</span><span class="lz-t">Gắn cổng kiểm tự động</span><span class="lz-d">Chạy fitness function kiến trúc (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>) và kiểm thử hợp đồng contract test (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Bài 10.5</a>) trên mọi pull request.</span></div>
</div>

<h4>Bằng chứng thật ngoài ngành — vì sao ngay cả các hãng lớn cũng rất dè chừng thuế microservices</h4>
<ul>
  <li><strong>Segment — <em>"Goodbye Microservices"</em> (2018, blog kỹ thuật chính thức của Segment):</strong> Segment từng tách hơn 100 (khoảng 140) đầu nối xuất dữ liệu (destination), mỗi destination là một service, một repo và một hàng đợi (queue) riêng. Với quy mô đội kỹ sư vừa phải, mỗi lần nâng cấp một thư viện dùng chung qua chừng ấy repo, trông coi hơn trăm hàng đợi và debug lỗi dây chuyền đã ngốn sạch thời gian phát triển. Cuối cùng họ gom về một service duy nhất có cấu trúc sạch, khôi phục mạnh tốc độ ra tính năng và độ ổn định.</li>
  <li><strong>Shopify — <em>"Deconstructing the Monolith"</em> (2019, blog kỹ thuật chính thức của Shopify Engineering):</strong> Thay vì đập vỡ codebase Rails khổng lồ thành hàng trăm microservice ngăn cách bởi mạng, Shopify đầu tư mạnh vào việc siết chặt ranh giới miền ngay bên trong một <strong>Modular Monolith</strong> — giữ năng suất lập trình cao mà không phải trả thuế mạng và vận hành phân tán ở mọi nơi.</li>
  <li><strong>Amazon Prime Video Tech (2023, blog chính thức của đội kỹ thuật Prime Video):</strong> Riêng với <strong>một</strong> dịch vụ nội bộ giám sát chất lượng âm thanh/video (trước đó chia nhỏ qua Step Functions, nhiều hàm Lambda và đẩy khung hình trung gian qua S3 giữa các bước), đội Prime Video cho biết khi gom đúng luồng này về một tiến trình duy nhất đã gỡ bỏ nút thắt truyền dữ liệu đắt đỏ giữa các bước và giảm 90% chi phí hạ tầng cho chính dịch vụ đó. Lưu ý thật kỹ: câu chuyện này <em>không</em> có nghĩa "microservices lúc nào cũng đắt hay dở" — Prime Video vẫn dùng kiến trúc phân tán cho vô số phần khác — mà chứng minh rằng <strong>xé một quy trình trao đổi dữ liệu lớn, gắn kết chặt băng qua ranh giới mạng sẽ giết chết cả chi phí lẫn khả năng mở rộng</strong>.</li>
</ul>

<div class="note-ct"><p><strong>Góc nhìn thực tế từ chính cuongthai.com:</strong> Hiện tại, <strong>cuongthai.com</strong> chạy mô hình Cloudflare → <code>nginx</code> → Docker Compose (Next.js, Express + TypeScript, PostgreSQL qua Prisma, Redis) trên <strong>một VPS 6 GB RAM duy nhất</strong>, ảnh Docker phải build ở máy nhà (12 nhân / 31 GB) rồi mới kéo lên VPS vì build trực tiếp trên VPS từng bị hệ điều hành giết do hết RAM (<code>exit 137</code>). Chỉ mới có <em>một</em> backend duy nhất mà vận hành thật đã dạy những bài học xương máu: hai pipeline deploy tự chạy khi push đua nhau làm lệch schema trả lỗi 500 (<strong>03/07/2026</strong>), build nhầm Dockerfile nền Alpine/<code>musl</code> cho engine Prisma <code>glibc</code> làm API chết 502 khoảng 7 phút (<strong>18/08/2026</strong>), hay nhiều phiên cùng bấm phát hành làm tăng 11 số phiên bản trong 4,5 giờ (<strong>19–20/08/2026</strong>). Nếu bây giờ xé cuongthai.com thành 12 microservice với 12 CSDL riêng, thêm broker và bộ thu trace trên đúng VPS 6 GB RAM ấy, chỉ riêng bộ nhớ nền của container, connection pool và công cụ quan sát đã ăn cạn 6 GB RAM trước khi học viên đầu tiên kịp mở bài, chưa kể một người không thể trực sự cố cho 12 dịch vụ. Microservices sinh ra để giải <em>bài toán quy mô tổ chức</em> (nhiều đội độc lập), không phải bài toán của một lập trình viên hay một nhóm sinh viên. (Ta sẽ đối chiếu thêm góc độ quy mô ở bài sắp ra mắt <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">System Design 12.3</a> và chấm sao chọn phong cách có hệ thống ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>.)</p></div>

<h4>Bản ghi quyết định kiến trúc cho LabFlow AI: ADR-0025</h4>
<p>Nối thẳng từ <code>ADR-0024</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a>), một kiến trúc sư tử tế biết ghi rõ <strong>vì sao CHƯA chuyển sang Microservices toàn phần lúc này</strong> — và chốt trước các ngưỡng định lượng để mở khoá Giai đoạn 3 khi cần thật. Bạn có thể chép bản đầy đủ từ tệp <code>chay/swarch-4-2-microservices/ADR-0025-microservices-readiness-gate.md</code>:</p>

<pre><code class="language-text"># ADR-0025: Hoãn chuyển sang Microservices toàn phần cho LabFlow AI &amp; chốt ngưỡng mở khoá Giai đoạn 3

- Trạng thái: Accepted (Nối tiếp ADR-0024 — Service-Based Giai đoạn 2)
- Bối cảnh: Đội 4–6 dev backend (hoặc nhóm đồ án SWP391/SEP490); ngân sách 1 VPS / cụm
  cloud nhỏ; chưa có đội SRE/platform riêng. Cô lập lỗi job AI PDF và scale luồng cảm biến
  IoT đã được giải quyết gọn ở Giai đoạn 2 (Service-Based).

- Quyết định: Hoãn chuyển sang Microservices toàn phần (Database-per-Service) cho tới khi
  ÍT NHẤT HAI trong 3 cổng kích hoạt minh hoạ Giai đoạn 3 (mục 1–3) xảy ra liên tục VÀ đáp
  ứng đủ điều kiện tiên quyết bắt buộc:
  Cổng kích hoạt (cần ít nhất 2 trong 3):
  1. Nghẽn tầng dữ liệu / nhu cầu đa CSDL (polyglot): một miền làm bão hoà IOPS CSDL chung
     (&gt;75% kéo dài) hoặc cần engine chuyên biệt (vd: CSDL chuỗi thời gian cho IoT).
  2. Quy mô tổ chức: đội backend vượt ~25–35 dev chia thành 4+ squad độc lập, migration
     CSDL va chạm hằng tuần dù đã tuân thủ Expand-and-Contract.
  3. Yêu cầu cô lập bảo mật / tuân thủ: miền thanh toán hoặc PII nhạy cảm bắt buộc tách
     hẳn tài khoản CSDL và vùng mạng riêng theo quy định.

  Điều kiện tiên quyết (bắt buộc TRƯỚC khi tách CSDL đầu tiên):
  - Hạ tầng nền sẵn sàng TRƯỚC: đã có CI/CD tự động theo dịch vụ, tracing W3C traceparent,
    xác thực nội bộ (mTLS/signed token), và CI fitness function chặn Distributed Monolith
    trước khi tách CSDL đầu tiên.

- Chiến lược di chuyển khi đạt ngưỡng: Tách TỪNG dịch vụ có ranh giới một (bắt đầu từ
  telemetry-svc) bằng Strangler Fig (Bài 10.4) — tuyệt đối không viết lại đồng loạt (big bang).</code></pre>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js/TypeScript + OpenJDK 21 + bên Spring Boot)</h3>
<p>Mọi khái niệm trên đều có mã nguồn chạy thật nằm trong thư mục <code>chay/swarch-4-2-microservices/</code>. Toàn bộ số đo và output bên dưới được chạy thật trên máy soạn (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong>) — trên máy bạn số <code>pid</code> và thời gian mili-giây sẽ khác. Nếu bạn dùng <strong>Node 22 LTS</strong>, tệp <code>.ts</code> chạy trực tiếp không cần cờ từ Node 22.18+ (hoặc 23.6+); bản 22 cũ hơn thì thêm cờ <code>--experimental-strip-types</code>. Mô-đun <code>node:sqlite</code> chạy mặc định không cần cờ từ Node 22.13+.</p>

<h4>Demo 1: Ba tiến trình OS microservice với 3 tệp SQLite riêng, biểu đồ thác traceparent, bảo mật Zero Trust, hỏng một phần và phép tính sẵn sàng</h4>
<p>Khác với Bài 4.1 (dùng chung một tệp CSDL), <code>01-db-per-service-runtime.ts</code> khởi chạy 3 tiến trình hệ điều hành thật (<code>workers/booking-worker.ts</code>, <code>workers/inventory-worker.ts</code>, <code>workers/quota-worker.ts</code>) giao tiếp qua kênh IPC, trong đó mỗi tiến trình chỉ sở hữu duy nhất tệp SQLite của mình (<code>data/booking.sqlite</code>, <code>data/inventory.sqlite</code>, <code>data/quota.sqlite</code>). Chạy lệnh sau:</p>

<pre><code class="language-bash">node chay/swarch-4-2-microservices/01-db-per-service-runtime.ts</code></pre>

<div class="out">=== 1. DATABASE-PER-SERVICE TOPOLOGY (3 OS PROCESSES, 3 SQLITE FILES) ===
booking-svc   pid=62731 db=data/booking.sqlite
inventory-svc pid=62732 db=data/inventory.sqlite
quota-svc     pid=62733 db=data/quota.sqlite
distinctProcesses=3 sharedDbFiles=0

=== 2. API COMPOSITION + W3C TRACEPARENT WATERFALL ===
incoming traceparent=00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
composedResult status=201 bookingId=BK-101 remainingEquip=4 remainingHours=8
  span service=inventory-svc pid=62732 parent=00f067aa0ba902b7 span=96378543 durationMs=0.79
  span service=quota-svc pid=62733 parent=00f067aa0ba902b7 span=1494b881 durationMs=0.56
  span service=booking-svc pid=62731 parent=00f067aa0ba902b7 span=823a7d54 durationMs=1.83

=== 3. SECURITY ANGLE: FORGED INTERNAL HEADER BLOCKED (ZERO TRUST) ===
attackResult status=403 error=INVALID_SERVICE_SIGNATURE audit="Blocked unverified internal call claiming role=admin caller=avatar-upload-svc"

=== 4. PARTIAL FAILURE + COMPENSATION + FAULT ISOLATION ===
step1 reserveEquipment status=200 remainingQty=3
step2 quotaServiceCall status=503 error=PROCESS_EXITED_137
step3 compensationRelease status=200 remainingQty=4 compensated=true
step4 bookingReadWhileQuotaDown status=200 count=1 faultIsolation=PASS

=== 5. AVAILABILITY MULTIPLICATION (ASSUMING INDEPENDENT FAILURES) ===
sla=99.9% syncHops= 1 combined=99.900% downtimePerYear=8.76h
sla=99.9% syncHops= 3 combined=99.700% downtimePerYear=26.25h
sla=99.9% syncHops= 5 combined=99.501% downtimePerYear=43.71h
sla=99.9% syncHops=10 combined=99.004% downtimePerYear=87.21h
sla=99.5% syncHops= 1 combined=99.500% downtimePerYear=43.8h
sla=99.5% syncHops= 3 combined=98.507% downtimePerYear=130.74h
sla=99.5% syncHops= 5 combined=97.525% downtimePerYear=216.82h
sla=99.5% syncHops=10 combined=95.111% downtimePerYear=428.28h</div>

<p>Hãy đọc kỹ mục 2, 3 và 4 trong kết quả vừa chạy. Thứ nhất, ở mục 2, mỗi dịch vụ chạy ở một <code>pid</code> riêng và ghi một <code>span</code> con trỏ về đúng <code>parent=00f067aa0ba902b7</code> của cổng biên — đó chính là cách công cụ truy vết ghép lại biểu đồ thác xuyên tiến trình. Thứ hai, ở mục 3, <code>avatar-upload-svc</code> giả mạo cuộc gọi nội bộ đòi quyền <code>admin</code> và bị <code>quota-svc</code> chặn thẳng bằng mã <code>403 INVALID_SERVICE_SIGNATURE</code> nhờ kiểm chữ ký HMAC theo thời gian hằng (<code>timingSafeEqual</code>). Thứ ba, ở mục 4, <code>quota-svc</code> thoát đột ngột với mã <code>exit 137</code> <em>sau khi</em> <code>inventory-svc</code> đã ghi xong <code>remainingQty=3</code> — lưu ý rằng mã <code>137</code> này được worker tự thoát bằng <code>process.exit(137)</code> trong <code>workers/quota-worker.ts</code> để mô phỏng OOM-kill (<code>128 + SIGKILL 9</code>) một cách an toàn chứ không thực sự làm tràn RAM máy bạn. Vì không có lệnh rollback chung giữa hai tệp CSDL, bộ điều phối phải gọi bù trừ <code>RELEASE_EQUIPMENT</code> để hoàn kho về <code>4</code>, trong khi đường đọc lịch của <code>booking-svc</code> vẫn trả <code>200 OK</code> bình thường.</p>

<h4>Demo 2: Bộ quét tĩnh bắt Distributed Monolith tự động (Node.js/TypeScript)</h4>
<p><code>02-distributed-monolith-auditor.ts</code> quét hai thư mục kiến trúc mẫu trên ổ đĩa: <code>microservices-clean/</code> (CSDL riêng sạch sẽ, chuỗi đồng bộ nông 1 chặng, tỉ lệ lockstep 20%, truyền đủ <code>traceparent</code>) đối chiếu với <code>microservices-bad/</code> (một Distributed Monolith điển hình). Chạy bộ quét:</p>

<pre><code class="language-bash">node chay/swarch-4-2-microservices/02-distributed-monolith-auditor.ts</code></pre>

<div class="out">=== AUDIT microservices-clean (microservices-clean) ===
verdict=PASS violations=0 maxSyncDepth=1 lockstepRatio=0.2
=== AUDIT microservices-bad (microservices-bad (distributed monolith)) ===
verdict=FAIL violations=5 maxSyncDepth=3 lockstepRatio=0.8
  [SHARED_DATABASE_ACCESS] booking-svc: Source references foreign database "inventory_db" directly
  [MISSING_TRACE_PROPAGATION] booking-svc: Service performs outbound sync calls without propagating traceparent/x-trace-id
  [SHARED_DOMAIN_LIBRARY] booking-svc,inventory-svc,quota-svc,audit-svc: 4 services share domain model package "@labflow/shared-domain-models" (creates lockstep upgrades)
  [SYNC_CHAIN_TOO_DEEP] booking-svc: Sync chain depth=3 (booking-svc -&gt; inventory-svc -&gt; quota-svc -&gt; audit-svc) exceeds limit 2
  [LOCKSTEP_DEPLOYMENT_RISK] release-pipeline: 4/5 releases (80%) deployed multiple services together (limit 25%)</div>

<h4>Demo 3: Biến luật kiến trúc thành cổng chặn CI bằng <code>node:test</code></h4>
<p>Luật kiến trúc chỉ ghi trên Wiki sẽ mục ruỗng sau một tháng. Bọc bộ quét và bất biến tính sẵn sàng vào <code>03-microservices-fitness.test.ts</code> để mọi pull request đục ranh giới CSDL, cài thư viện miền chung hay kéo dài chuỗi gọi đồng bộ đều làm build CI báo đỏ ngay lập tức:</p>

<pre><code class="language-bash">node --test chay/swarch-4-2-microservices/03-microservices-fitness.test.ts</code></pre>

<div class="out">▶ Microservices architecture fitness functions
  ✔ passes cleanly on bounded microservices-clean topology (0.781333ms)
  ✔ catches all 5 Distributed Monolith anti-patterns on microservices-bad (0.2415ms)
  ✔ proves availability multiplication degrades rapidly on long synchronous chains (0.077375ms)
✔ Microservices architecture fitness functions (1.629583ms)
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 88.535291</div>

<h4>Demo 4: Bản kiểm ranh giới chạy bằng OpenJDK 21 + góc nhìn Bên Spring Boot</h4>
<p>Khi làm trong dự án Java/Spring, bạn giữ cùng kỷ luật bằng công cụ kiểm CI viết bằng Java thuần hoặc ArchUnit / Spring Boot starters. Trước hết, chạy trực tiếp tệp JDK 21 độc lập (<code>04-JavaMicroserviceBoundaryGuard.java</code>) trên đúng hai thư mục mẫu trên:</p>

<pre><code class="language-bash">java chay/swarch-4-2-microservices/04-JavaMicroserviceBoundaryGuard.java</code></pre>

<div class="out">[JDK21 GUARD] microservices-clean -&gt; verdict=PASS violations=0 maxSyncDepth=1 lockstep=0.20
[JDK21 GUARD] microservices-bad -&gt; verdict=FAIL violations=5 maxSyncDepth=3 lockstep=0.80
  - SHARED_DOMAIN_LIBRARY: booking-svc,inventory-svc,quota-svc,audit-svc
  - SHARED_DATABASE_ACCESS: booking-svc reads inventory_db
  - MISSING_TRACE_PROPAGATION: booking-svc
  - SYNC_CHAIN_TOO_DEEP: depth=3 limit=2
  - LOCKSTEP_DEPLOYMENT_RISK: 4/5 (80%)</div>

<p><strong>Bên Spring Boot:</strong> trong các dự án microservices chạy <strong>Spring Boot 3.2+</strong> thực tế, mỗi dịch vụ cấu hình <code>spring.datasource.url</code> trỏ riêng về CSDL độc lập của mình, dùng <strong>Micrometer Tracing + OpenTelemetry</strong> (<code>management.tracing.propagation.type=w3c</code>) để <code>RestClient</code> (tạo từ <code>RestClient.Builder</code> của Spring Boot 3.2+) tự động đính header W3C <code>traceparent</code> cho mọi cuộc gọi ra ngoài, và bảo vệ lưu lượng nội bộ bằng Spring Security JWT/mTLS. Với lời gọi <code>RestClient</code> đồng bộ, bạn đặt connect/read timeout trực tiếp trên HTTP request factory (vì <code>@TimeLimiter</code> của Resilience4j chỉ bọc được kiểu bất đồng bộ như <code>CompletableFuture</code>), đồng thời gắn tường minh <code>@CircuitBreaker(name = "inventoryClient", fallbackMethod = "reserveFallback")</code> lên phương thức gọi thì cấu hình Resilience4j mới có tác dụng. <em>(Đoạn cấu hình và mã dưới đây chỉ minh hoạ — không chạy trong bài vì môi trường soạn không cài Spring Boot/Resilience4j/OpenTelemetry; hành vi tương đương đã chạy thật ở Demo 1 và Demo 4 phía trên.)</em></p>

<pre><code class="language-yaml"># booking-svc/src/main/resources/application.yml (minh hoa Spring Boot 3.2+)
spring:
  application:
    name: booking-svc
  datasource:
    url: jdbc:postgresql://booking-db.internal:5432/booking_db
    username: booking_svc_owner
management:
  tracing:
    sampling:
      probability: 1.0
    propagation:
      type: w3c   # tu dong chuyen tiep W3C traceparent qua RestClient (Spring Boot 3.2+)
resilience4j:
  circuitbreaker:
    instances:
      inventoryClient:
        failureRateThreshold: 50
        waitDurationInOpenState: 15s</code></pre>

<pre><code class="language-java">// Minh hoa Spring Boot 3.2+ goi dich vu noi bo: timeout tren RestClient + @CircuitBreaker + token da ky
@Service
public class InventoryApiClient {
    private final RestClient restClient; // Duoc Micrometer Tracing tu dong gan span (Spring Boot 3.2+)

    public InventoryApiClient(RestClient.Builder builder) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(300));
        factory.setReadTimeout(Duration.ofMillis(800)); // Timeout dong bo dat tren HTTP client, khong dung @TimeLimiter
        this.restClient = builder
            .baseUrl("https://inventory-svc.internal")
            .requestFactory(factory)
            .build();
    }

    @CircuitBreaker(name = "inventoryClient", fallbackMethod = "reserveFallback")
    public ReservationDto reserve(String equipmentId, String serviceJwt) {
        return restClient.post()
            .uri("/api/v1/equipment/{id}/reserve", equipmentId)
            .header("Authorization", "Bearer " + serviceJwt)
            .retrieve()
            .body(ReservationDto.class);
    }

    private ReservationDto reserveFallback(String equipmentId, String serviceJwt, Throwable ex) {
        throw new DependencyUnavailableException("inventory-svc unavailable for " + equipmentId, ex);
    }
}</code></pre>

<h3>6. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Ứng xử khi khách hàng/sếp đòi "làm microservices cho hiện đại" (thực tế công ty outsourcing như FPT Software):</strong> Nhiều dự án mới chỉ có 5 lập trình viên nhưng khách hàng vẫn yêu cầu microservices vì nghe sang trên slide. Tech lead có kinh nghiệm không cãi bằng khẩu hiệu — họ đưa bảng so sánh hai cột (tốc độ giao hàng, chi phí hạ tầng, số tuần dựng CI/CD, gánh nặng trực sự cố, tính sẵn sàng nhân chập) và đề xuất <strong>bắt đầu từ Modular Monolith hoặc Service-Based Architecture</strong>, kèm một bản ADR ghi rõ những ngưỡng tải/đội ngũ cụ thể để tách dịch vụ đầu tiên về sau.</li>
  <li><strong>Danh sách kiểm tra sẵn sàng lên production (Production Readiness Checklist) trước khi cho phép đẻ thêm microservice mới:</strong> Ở các tổ chức chín muồi, không ai được tự tiện tạo thêm microservice cho vui. Mỗi dịch vụ mới phải qua cửa kiểm: có đội chủ quản và lịch trực sự cố rõ ràng, có CSDL và kế hoạch sao lưu riêng, có pipeline CI/CD và rollback độc lập, có health probe (liveness/readiness), truyền đủ W3C <code>traceparent</code> + log JSON có cấu trúc, có xác thực dịch vụ nội bộ, và có kiểm thử hợp đồng do bên dùng dẫn dắt (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Bài 10.5</a>).</li>
  <li><strong>Chấp nhận lặp lại DTO nhỏ thay vì dùng chung gói domain:</strong> Giữa các microservice, việc mỗi dịch vụ tự khai báo một lớp <code>EquipmentSummaryDto</code> 15 dòng rẻ hơn gấp nhiều lần so với việc trói 5 dịch vụ vào chung một gói entity ORM. Hãy nhớ câu châm ngôn trong ngành: <em>lặp code một chút rẻ hơn rất nhiều so với trừu tượng sai xuyên ranh giới triển khai</em>.</li>
  <li><strong>Tách dần từng mảnh, tuyệt đối không viết lại đồng loạt (Big Bang):</strong> Khi nguyên khối thật sự chạm trần về tải hoặc tổ chức, các đội bóc tách <em>từng</em> dịch vụ có ranh giới rõ và sinh lợi cao nhất một bằng mẫu <strong>Strangler Fig</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Bài 10.4</a>) — kiểm chứng trọn vẹn tracing, CI/CD và rollback trên dịch vụ đầu tiên trước khi tách dịch vụ thứ hai.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Điểm khác biệt cốt lõi nhất giữa Service-Based Architecture (4.1) và Microservices (4.2) là gì? Vì sao microservices không được dùng chung một CSDL?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Ở Service-Based Architecture, vài dịch vụ miền thô vẫn dùng chung một CSDL quan hệ có kỷ luật nên giữ được giao dịch ACID cục bộ. Ở Microservices, <em>mỗi dịch vụ sở hữu một CSDL riêng biệt</em> và chỉ chia sẻ dữ liệu qua hợp đồng API hoặc sự kiện. Dùng chung CSDL phá vỡ quyền triển khai độc lập vì một thay đổi schema hay khoá bảng ở dịch vụ này có thể làm sập hoặc treo dịch vụ khác.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Không còn SQL JOIN xuyên dịch vụ thì em làm màn hình cần dữ liệu từ cả Booking, Inventory và Quota thế nào?"</em> → Nêu đúng 3 phương án đánh đổi: API Composition (tươi mới nhưng tăng số chặng gọi/độ trễ), Event-Carried State Transfer giữ bản sao đọc cục bộ (nhanh, chịu lỗi tốt, nhất quán cuối cùng), hoặc tách riêng CQRS read model cho báo cáo phức tạp.</p>
    <p><strong>Lỗi trả lời hay gặp:</strong> Chỉ nói "microservices là tách code thành nhiều repo nhỏ chạy Docker và gọi REST" mà quên nhắc tới quyền sở hữu dữ liệu riêng và khả năng triển khai độc lập.</p>
  </li>
  <li><strong>[Junior · 1–2 năm] "Trong luồng đặt phòng gọi sang Inventory rồi Quota, nếu Inventory giữ máy thành công mà ngay sau đó Quota bị sập thì em xử lý sao khi không có transaction chung?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Vì không có lệnh <code>ROLLBACK</code> ACID xuyên hai CSDL riêng, em xử lý lỗi một phần bằng timeout/circuit breaker kết hợp một <strong>hành động bù trừ tường minh</strong> (ví dụ gọi <code>RELEASE_EQUIPMENT</code> để trả lại máy vào kho như ở Demo 1) — và ở production phải bảo đảm cả bước tiến lẫn bước bù đều <em>idempotent</em> (chạy lặp không sinh tác dụng phụ) và bền vững bằng Saga + Transactional Outbox (Chương 9).</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Sao không dùng giao dịch hai pha 2PC / XA cho gọn?"</em> → 2PC phải giữ khoá CSDL xuyên qua nhiều vòng gọi mạng, làm tụt thông lượng và gây chặn toàn bộ dịch vụ tham gia nếu bộ điều phối chết giữa chừng; microservices hiện đại ưu tiên Saga và nhất quán cuối cùng.</p>
    <p><strong>Lỗi trả lời hay gặp:</strong> Trả lời "gắn <code>@Transactional</code> lên controller là nó tự rollback" — giao dịch CSDL cục bộ không thể hoàn tác một lời gọi HTTP đã commit trên CSDL của dịch vụ khác.</p>
  </li>
  <li><strong>[Mid · 2–3 năm] "Distributed Monolith là gì? Em nhìn những dấu hiệu cụ thể nào trong repo và quy trình deploy để biết đội đang mắc phải nó?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Distributed Monolith là hệ thống tách thành nhiều tiến trình chạy qua mạng nhưng bên dưới vẫn ghép chặt — trả đủ thuế mạng, lỗi một phần và chi phí vận hành mà không triển khai độc lập được. Dấu hiệu đo được: tỉ lệ lockstep release cao (lần nào cũng phải deploy nhiều dịch vụ cùng lúc), thư viện domain dùng chung buộc nâng cấp đồng bộ, truy vấn chéo CSDL, và chuỗi gọi đồng bộ quá sâu gây sập dây chuyền.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Nếu hai dịch vụ sprint nào cũng phải sửa chung và deploy chung, cách sửa nhanh nhất ở tầm kiến trúc là gì?"</em> → Kiểm tra lại lực kéo tách/gộp; rất nhiều trường hợp giải pháp sạch nhất là <strong>gộp hai dịch vụ đó về lại thành một</strong> thay vì cố đẻ thêm hàng đợi hay lớp bọc phức tạp.</p>
    <p><strong>Lỗi trả lời hay gặp:</strong> Đổ lỗi cho ngôn ngữ lập trình hay Kubernetes thay vì chỉ đúng gốc rễ là dính dữ liệu, dính thư viện miền và cắt sai ranh giới.</p>
  </li>
  <li><strong>[Senior · 3+ năm] "Đội có 6 dev đang vận hành ổn một monolith trên một VPS. Lãnh đạo muốn quý sau tách thành 12 microservice để ‘scale như Netflix’. Bạn thuyết phục lại thế nào?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Bắt đầu bằng câu hỏi <em>nút thắt cụ thể nào</em> đang cần giải quyết (CPU một tác vụ nặng? IOPS CSDL? xung đột merge giữa nhiều đội? yêu cầu tuân thủ?). Chỉ rõ cái giá microservices cho đội 6 người: tính sẵn sàng nhân chập trên chuỗi gọi đồng bộ, 12 pipeline/CSDL phải nuôi, truy vết phân tán, và bảo mật Zero Trust nội bộ — dẫn chứng bằng bài học Segment (2018) và Prime Video (2023). Đề xuất giữ Modular Monolith (hoặc tách <em>duy nhất một</em> dịch vụ nóng/dễ sập theo Service-Based) kèm một bản ADR chốt sẵn các ngưỡng định lượng để tách về sau.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Nhưng nếu đúng là hiện tại job xử lý PDF/AI đang làm OOM sập cả app thì sao?"</em> → Chỉ tách <em>riêng</em> đúng tác vụ hay sập đó ra tiến trình/dịch vụ độc lập (tách có mục tiêu / Service-Based), không đập vỡ cả hệ thống thành 12 microservice cùng lúc.</p>
    <p><strong>Lỗi trả lời hay gặp:</strong> Hoặc gật đầu mù quáng ("vâng em dựng K8s và 12 repo ngay"), hoặc phản đối cực đoan theo cảm tính mà không đưa ra lộ trình và ngưỡng đo rõ ràng.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-4-2-microservices/01-db-per-service-runtime.ts</code> rồi kiểm tra 3 tệp SQLite độc lập vừa sinh trong <code>chay/swarch-4-2-microservices/data/</code> (<code>booking.sqlite</code>, <code>inventory.sqlite</code>, <code>quota.sqlite</code>). Đối chiếu trên màn hình để thấy cả 3 span đều nối về cùng <code>parent=00f067aa0ba902b7</code> nhưng chạy ở 3 số <code>pid</code> hệ điều hành khác nhau.</li>
  <li>Mở hai tệp <code>chay/swarch-4-2-microservices/microservices-bad/topology.json</code> và <code>microservices-bad/booking-svc/src/handler.ts</code>. Chạy <code>node chay/swarch-4-2-microservices/02-distributed-monolith-auditor.ts</code> để xem đủ 5 vi phạm Distributed Monolith bị bắt tại trận.</li>
  <li>Tạo bản sao tạm (hoặc sửa thử <code>microservices-bad</code> rồi khôi phục sau khi kiểm): xoá truy vấn chéo <code>inventory_db</code>, đính <code>traceparent</code> vào <code>outboundHeaders</code>, đổi <code>@labflow/shared-domain-models</code> sang <code>@labflow/observability-sdk</code>, rút độ sâu chuỗi gọi đồng bộ xuống ≤ 2 chặng, và hạ số lần phát hành nhiều dịch vụ trong <code>releaseHistory</code> xuống ≤ 25%. Chạy lại <code>02-distributed-monolith-auditor.ts</code> cho tới khi báo <code>verdict=PASS violations=0</code>.</li>
  <li>Khôi phục tệp gốc (nếu vừa sửa) rồi chạy cổng kiểm CI: <code>node --test chay/swarch-4-2-microservices/03-microservices-fitness.test.ts</code> và bản kiểm Java <code>java chay/swarch-4-2-microservices/04-JavaMicroserviceBoundaryGuard.java</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-db-per-service-runtime.ts</code> in ra <code>distinctProcesses=3 sharedDbFiles=0</code> và <code>faultIsolation=PASS</code>, bản topology bạn tự sửa vượt qua <code>02-distributed-monolith-auditor.ts</code> với <code>0 violations</code>, và <code>03-microservices-fitness.test.ts</code> trả kết quả xanh <code>tests 3 / pass 3 / fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Database per Service (Mỗi dịch vụ sở hữu CSDL riêng)</span><span class="v">Mỗi microservice độc quyền quản lý schema và tài khoản CSDL của mình; dịch vụ ngoài chỉ truy cập qua API hoặc sự kiện, cấm SQL trực tiếp.</span></div>
  <div class="kv"><span class="k">API Composition (Ghép dữ liệu qua API)</span><span class="v">Mẫu truy vấn mà một cổng gom gọi nhiều microservice rồi trộn JSON trong RAM để thay cho câu SQL JOIN xuyên CSDL.</span></div>
  <div class="kv"><span class="k">Disintegrators / Integrators (Lực kéo tách / Lực kéo gộp)</span><span class="v">Hai nhóm lực ngược chiều giúp chọn kích cỡ dịch vụ: lý do nên tách (khác tần suất đổi, scale riêng, cô lập lỗi) vs lý do nên giữ chung (giao dịch ACID, gọi chéo dày).</span></div>
  <div class="kv"><span class="k">Distributed Monolith (Nguyên khối phân tán)</span><span class="v">Anti-pattern tách nhiều dịch vụ chạy qua mạng nhưng vẫn dính chặt (deploy đồng bộ, chung CSDL/thư viện miền), trả đủ thuế phân tán mà không có tự chủ.</span></div>
  <div class="kv"><span class="k">Availability Multiplication (Tính sẵn sàng nhân chập)</span><span class="v">Sụt giảm độ sẵn sàng toàn chuỗi gọi đồng bộ theo công thức <code>A^N</code> khi giả định lỗi độc lập (5 chặng 99,9% tụt xuống ~99,5%).</span></div>
  <div class="kv"><span class="k">W3C traceparent (Header truy vết chuẩn W3C)</span><span class="v">Header HTTP tiêu chuẩn (<code>00-traceId-spanId-flags</code>) truyền xuyên các chặng dịch vụ để công cụ truy vết ghép các span con thành một biểu đồ thác.</span></div>
  <div class="kv"><span class="k">East-West Traffic (Lưu lượng ngang nội bộ)</span><span class="v">Lưu lượng mạng gọi qua lại giữa các dịch vụ bên trong cụm; phải xác thực chặt (mTLS hoặc token ký ngắn hạn) theo nguyên tắc Zero Trust.</span></div>
  <div class="kv"><span class="k">Lockstep Deployment (Triển khai đồng bộ)</span><span class="v">Tình trạng buộc phải deploy từ 2 dịch vụ trở lên cùng một lúc vì thay đổi làm vỡ nhau — dấu hiệu vận hành rõ nhất của Distributed Monolith.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Microservices đúng nghĩa</strong> hội tụ đủ dịch vụ có ranh giới nghiệp vụ, triển khai độc lập, đầu cuối thông minh/đường ống mỏng, và nguyên tắc <strong>mỗi dịch vụ sở hữu dữ liệu riêng</strong> — không còn SQL <code>JOIN</code> hay bảng ghi chung xuyên dịch vụ.</li>
  <li>Định kích cỡ dịch vụ không bao giờ đếm số dòng code hay chia 1 bảng = 1 dịch vụ: hãy cân bằng <strong>lực kéo tách</strong> (tần suất đổi, nhu cầu scale, cô lập lỗi/bảo mật) với <strong>lực kéo gộp</strong> (bất biến ACID, luồng gọi chéo dày, tải nhận thức của đội).</li>
  <li>Mỗi ranh giới mạng đều thu <strong>thuế microservices</strong> rất thật: thời gian gián đoạn nhân lên trên chuỗi gọi đồng bộ (<code>A^N</code>), độ trễ đuôi, vận hành N pipeline CI/CD, truy vết phân tán W3C, và bảo mật Zero Trust cho lưu lượng nội bộ.</li>
  <li><strong>Distributed Monolith</strong> là kết cục kiến trúc tệ nhất — hãy phát hiện và chặn tự động trong CI bằng 5 thước đo: tỉ lệ lockstep release, truy cập CSDL chéo, gói domain dùng chung, độ sâu chuỗi đồng bộ và truyền header truy vết.</li>
  <li>Bằng chứng thật ngoài ngành (Segment 2018, Shopify 2019, Prime Video 2023) cùng thực tế VPS 6 GB RAM của <strong>cuongthai.com</strong> cho thấy đội nhỏ chỉ nên lên microservices khi chạm các ngưỡng đo được trong <code>ADR-0025</code>, tuyệt đối không tách theo phong trào.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices — Martin Fowler &amp; James Lewis (2014)</span><span class="lc-sub">Bài viết nền tảng định nghĩa dịch vụ có ranh giới, đầu cuối thông minh/đường ống mỏng, quản trị dữ liệu phi tập trung và thiết kế chịu lỗi.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">Báo cáo thực chiến từ đội kỹ sư Segment về cách hơn 100 (khoảng 140) destination microservice — mỗi cái một repo và queue riêng — làm quá tải đội ngũ và lý do gom về một service duy nhất giúp hồi sinh tốc độ phát triển.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Scaling up the Prime Video monitoring service — Prime Video Tech (2023)</span><span class="lc-sub">Nghiên cứu tình huống chính thức về việc gom riêng một luồng giám sát âm thanh/video trao đổi dữ liệu lớn về một tiến trình để gỡ nút thắt và giảm chi phí.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Cách Shopify siết chặt ranh giới miền ngay bên trong Modular Monolith để giữ năng suất lập trình thay vì vội xé sang microservices.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Cloud &amp; Microservices Architecture Patterns — Microsoft Azure Architecture Center</span><span class="lc-sub">Danh mục mẫu kiến trúc chính thức cho Circuit Breaker, Compensating Transaction, Strangler Fig, API Gateway và Choreography.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Microservices Patterns — Chris Richardson (microservices.io)</span><span class="lc-sub">Hệ thống mẫu chuẩn về Database per Service, API Composition, Saga và Transactional Outbox giải bài toán nhất quán dữ liệu giữa các dịch vụ.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Event-driven architecture as a style: broker and mediator topologies|||4.3 — Kiến trúc hướng sự kiện như một phong cách: topology broker và mediator",
      slug: "swarch-4-3-event-driven-style",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu kiến trúc hướng sự kiện như một phong cách phân tán: so sánh topology Broker và Mediator, xử lý lỗi/DLQ/idempotency/truy vết correlation–causation, góc bảo mật chống giả mạo sự kiện, và chạy thật bộ kiểm topology bằng Node.js/TypeScript và Java.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Distributed Architecture Styles</span>
<h2>Event-driven architecture as a style: broker and mediator topologies</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>, you saw how synchronous remote calls across distributed services charge a steep price: availability multiplies downward (<code>A^N</code>), tail latency piles up, and one slow downstream service can stall the entire request chain. <strong>Event-Driven Architecture (EDA)</strong> flips the communication model on its head. Instead of calling another service and holding the line until it finishes, decoupled components broadcast <strong>events</strong> — immutable facts about what just happened — and react asynchronously at their own pace. As an architectural style (formalized in Richards &amp; Ford’s <em>Fundamentals of Software Architecture</em>, 2020), EDA splits into two core topologies: <strong>Broker</strong> (no central coordinator) and <strong>Mediator</strong> (a central workflow coordinator). In this lesson, you will master when to choose each topology, watch live how a Broker leaks equipment stock on partial failure while a Mediator rolls it back cleanly, defend against poison pills, duplicates, lost traces, and forged event injection, write <code>ADR-0026</code> for LabFlow AI, and enforce six EDA topology fitness rules automatically in Node.js/TypeScript and OpenJDK 21.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Architecture Styles</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 — Pub/Sub: Fire-and-Forget and Its Cost</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 — Choosing Pub/Sub, Stream, List, or a Real Broker</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1 — Async APIs: 202 Accepted and Job Resources</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3 — Event Contracts, Versioning, and Idempotent Consumers</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 — Crossing Boundaries: Proxy, DB, Queue, Worker</a>: introductory definitions of pub/sub vs. queues, HTTP <code>202 Accepted</code> job APIs, basic payload schemas, and correlation mechanics. We will not re-teach those foundations — instead, this lesson examines <strong>Event-Driven Architecture as a full distributed style: Broker vs. Mediator topologies, workflow failure and compensation trade-offs, causal observability, topic security, and automated topology fitness checks</strong>.</p></div>

<h3>1. From Request-Driven to Event-Driven: thinking in facts, not phone calls</h3>
<p>Most web applications you have built in Express or Spring Boot are <strong>Request-Driven</strong>: a client sends <code>POST /api/bookings</code>, the controller calls <code>inventoryService</code>, waits, calls <code>quotaService</code>, waits, calls <code>emailService</code>, waits, and only then returns HTTP 201. Think of request-driven communication like <strong>making a phone call and staying on hold</strong> while the person on the other end walks to the warehouse, checks a shelf, fills out a form, and comes back to the phone. If the warehouse clerk takes 30 seconds or drops the call, you stand there frozen with the phone pressed to your ear.</p>

<p>Now compare that to a <strong>busy restaurant kitchen order rail</strong>. When a customer places an order, the cashier clips a ticket onto the rail and immediately moves on to the next guest. The grill station sees the ticket and starts searing beef; the drink bar sees the same ticket and pours iced tea; the receipt printer logs the sale for accounting. Nobody sits on hold waiting for the bartender to finish before grilling the steak. That mental shift — from <em>synchronous phone calls</em> to <em>asynchronous tickets broadcast to independent stations</em> — is the heart of <strong>Event-Driven Architecture</strong>.</p>

<p>Before comparing topologies, separate three concepts that beginners constantly blur together:</p>
<ul>
  <li><strong>Command vs. Event:</strong> A <strong>Command</strong> is an imperative instruction sent to <em>one specific target</em> that can be rejected (for example, <code>ReserveEquipment</code> sent to <code>inventory-service</code>). An <strong>Event</strong> is a past-tense <em>immutable fact</em> announcing something that has already happened (for example, <code>lab.checked_in.v1</code> or <code>inventory.reserved.v1</code>). You can refuse a command, but you cannot "reject" history — you can only react to an event or emit a compensating event later.</li>
  <li><strong>Initiating Event vs. Processing Event (Richards &amp; Ford, 2020):</strong> An <strong>initiating event</strong> is the original trigger that kicks off an asynchronous flow (such as a student tapping an RFID card at Lab A301: <code>lab.checked_in.v1</code>). A <strong>processing event</strong> is a secondary event emitted by a downstream processor after it completes its work (such as <code>power-controller</code> emitting <code>bench.power_enabled.v1</code> so an energy meter can start recording).</li>
  <li><strong>Spatial and Temporal Decoupling:</strong> In EDA, the producer does not know <em>who</em> or <em>how many</em> consumers are listening (<strong>spatial decoupling</strong>), and the consumer does not even need to be online at the exact millisecond the event is published — a durable broker buffers the message until the consumer catches up (<strong>temporal decoupling</strong>).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Event<br>Producers</span><span class="lz-v">Entry services, RFID gateways, IoT sensors, or REST APIs that validate an action, commit their local fact, and emit an <strong>initiating event</strong> with a signed envelope (<code>eventId</code>, <code>correlationId</code>, <code>causationId</code>, <code>traceparent</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Event Broker<br>&amp; Channels</span><span class="lz-v">Messaging infrastructure (Redis Streams, RabbitMQ, Apache Kafka, AWS SQS/EventBridge) organized into topics (publish-subscribe fan-out) or point-to-point queues (work distribution) with per-topic ACLs.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Event Mediator<br>(Optional)</span><span class="lz-v">Present ONLY in <strong>Mediator topology</strong>. Receives complex initiating events, tracks multi-step workflow state, dispatches step commands/events on dedicated channels, handles timeouts, and triggers compensations on failure.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Event<br>Processors</span><span class="lz-v">Independent, horizontally scalable consumer services (<code>power-controller</code>, <code>attendance-service</code>, <code>inventory-processor</code>, <code>quota-processor</code>) that own their private state, enforce idempotency, and optionally emit follow-up <strong>processing events</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. DLQ, Audit<br>&amp; Observability</span><span class="lz-v">Dead-Letter Queues (<code>*.dlq</code>) isolating malformed poison pills, <code>processed_events</code> deduplication tables, consumer lag metrics, and causal trace logs stitching <code>correlationId</code> + <code>causationId</code> across asynchronous hops.</span></div>
</div>

<h4>Trade-offs upfront: what EDA buys you, what it costs, and when NOT to use it</h4>
<p>Like every architecture style in Chapter 4, Event-Driven Architecture is a trade-off, not a universal upgrade:</p>
<ul>
  <li><strong>What you gain:</strong> <em>High responsiveness</em> (producers return quickly without waiting for slow downstream work), <em>elasticity and load leveling</em> (brokers absorb sudden exam-day IoT bursts while consumers drain at a steady rate), <em>fault isolation</em> (if <code>attendance-service</code> crashes for two minutes, <code>power-controller</code> still powers the lab bench and attendance catches up upon restart), and <em>extensibility</em> (plugging in a new listener without editing existing code).</li>
  <li><strong>What you pay:</strong> <em>No global ACID transactions</em> (you live with eventual consistency), <em>harder error recovery</em> (no caller waiting on the phone to receive HTTP 500), <em>workflow invisibility</em> (business logic gets scattered across dozens of listeners), <em>harder end-to-end testing</em>, and <em>broker operational overhead</em> (monitoring lag, retries, schema compatibility, and DLQs).</li>
  <li><strong>When NOT to use Event-Driven Architecture:</strong> Do <strong>not</strong> force EDA onto simple synchronous read queries (<em>"is Room A301 free at 14:00?"</em>), authentication/login checks, or single-database CRUD updates where the user needs an immediate deterministic answer. Adding a broker there slows down delivery, introduces awkward "refresh to see your change" UX bugs, and triples debugging effort for zero architectural gain.</li>
</ul>

<h3>2. Broker topology: no central coordinator — maximum decoupling, minimum workflow control</h3>
<p>In the <strong>Broker topology</strong> (often implemented as <strong>choreography</strong>, explored deeper in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Lesson 8.2</a>), there is <strong>no central coordinator</strong>. Think of a <strong>neighborhood community bulletin board</strong> (or an open banquet kitchen with no head chef): whenever something noteworthy happens, a component pins an event notice onto a lightweight message broker. Every interested processor watches its subscribed topics, does its own job independently, and optionally pins a new processing event onto the board for anyone else who cares.</p>

<p>Consider a natural LabFlow AI scenario where Broker topology shines: <strong>Lab Bench RFID Check-In</strong>. When student <code>SE180123</code> taps their student ID card at <code>LAB-A301</code>, <code>door-scanner</code> simply publishes <code>lab.checked_in.v1</code> and forgets about it. Look at how four independent processors react without knowing each other exist:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">door-scanner → publishes <code>lab.checked_in.v1</code></div><div class="lz-nsub">Initiating event pinned onto the lightweight broker with <code>eventId=evt-chk-1001</code> and <code>correlationId=corr-checkin-42</code>. Producer knows zero downstream consumers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">power-controller → emits <code>bench.power_enabled.v1</code></div><div class="lz-nsub">Subscribes to <code>lab.checked_in.v1</code>, turns on 24V bench power for <code>LAB-A301</code> (with <code>processed_events</code> deduplication), and publishes a processing event with <code>causationId=evt-chk-1001</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">attendance-service &amp; telemetry-collector (parallel fan-out)</div><div class="lz-nsub">Both independently consume <code>lab.checked_in.v1</code>: one writes presence to SQLite (with idempotency check), the other starts collecting IoT voltage/temperature readings.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">energy-meter (zero-code-change extension!)</div><div class="lz-nsub">Added weeks later by another team: subscribes to <code>bench.power_enabled.v1</code> to track lab electricity usage. Neither <code>door-scanner</code> nor <code>power-controller</code> was modified or redeployed.</div></div></div>
</div>

<p><strong>Pub/Sub Topic vs. Point-to-Point Queue (and how Consumer Groups bridge both):</strong> Notice two distinct delivery shapes on a broker. In <strong>Publish–Subscribe (Topic)</strong>, every subscribed service receives its own copy of the event — above, <code>power-controller</code>, <code>attendance-service</code>, and <code>telemetry-collector</code> all receive <code>lab.checked_in.v1</code>. In a <strong>Point-to-Point Queue (Competing Consumers)</strong>, multiple replicas share one queue so <em>exactly one worker</em> claims each job — for example, three <code>pdf-worker</code> instances pulling lab-report jobs from <code>report.generate.queue</code> to share CPU load. Modern brokers like <strong>Kafka</strong> and <strong>Redis Streams</strong> unify both via <strong>Consumer Groups</strong>: <em>across</em> different consumer groups, every group gets a copy (Pub/Sub fan-out), while <em>inside</em> one consumer group, replicas compete so each partition/entry goes to only one replica (Competing Consumers).</p>

<p><strong>What if… you try to run a multi-step booking with strict invariants on a pure Broker topology?</strong> Suppose LabFlow AI also puts <strong>Hazardous Equipment Booking</strong> onto a pure Broker: <code>booking-api</code> emits <code>booking.requested.v1</code> → <code>inventory-processor</code> reserves oscilloscope <code>OSC-204</code> (stock drops from <code>5</code> to <code>4</code>) and emits <code>inventory.reserved.v1</code> → <code>quota-processor</code> checks student <code>SE180999</code>’s lab hours and discovers they only have <code>1</code> hour left instead of the required <code>3</code> hours! <code>quota-processor</code> throws <code>INSUFFICIENT_HOURS</code> and after 3 retries the message lands in the Dead-Letter Queue. Now ask: <strong>who tells <code>inventory-processor</code> to give <code>OSC-204</code> back?</strong> Nobody! <code>booking-api</code> already returned <code>202 Accepted</code>, <code>inventory-processor</code> never heard that quota failed, and <strong>1 oscilloscope is permanently leaked</strong> (<code>stockBefore=5, stockAfterFailure=4, leakedUnits=1</code> — you will watch this exact leak happen live in Demo 1!). To fix it in pure Broker mode, you would have to invent a reverse chain of failure events (<code>quota.rejected.v1</code> → <code>inventory.released.v1</code> → <code>booking.failed.v1</code>), rapidly turning a 3-step workflow into a tangled spiderweb of invisible hops.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Pinball Architecture" and Accidental Event Cycles in Broker Topology.</strong> Because nobody owns the global workflow map in a pure Broker topology, teams keep wiring new listeners to existing topics over several sprints: <code>lab.checked_in</code> triggers <code>bench.power_enabled</code>, which triggers <code>sensor.alert</code>, which triggers <code>lighting.reset</code>, and six months later a new developer accidentally makes <code>lighting.reset</code> emit <code>bench.power_enabled</code> again. The moment one check-in fires, events ricochet around the broker in an <strong>infinite feedback loop</strong> (<code>A → B → C → A</code>), saturating CPU, filling logs, and racking up cloud messaging bills in minutes. Always cap unmediated broker chain depth (illustrative rule: <code>&lt;= 3</code> hops) and run an automated cycle-detection fitness test on your event topology manifest in CI (Demo 2 &amp; Demo 4).</p></div>

<h3>3. Mediator topology: a central coordinator — workflow control at the price of coupling</h3>
<p>When a business process has <strong>strict step ordering, conditional branching, state tracking, or mandatory rollback on partial failure</strong>, switch from a Broker to a <strong>Mediator topology</strong> (implemented as <strong>orchestration</strong>). Think of an <strong>Air Traffic Controller</strong> at Tan Son Nhat Airport or a <strong>Wedding Coordinator holding a master checklist</strong>. Planes do not shout on an open bulletin board and hope nobody collides on Runway 25R; the controller tracks every aircraft’s state, issues clear sequential clearances on dedicated radio channels, notices immediately if a plane aborts takeoff, and reroutes the next flight safely.</p>

<p>In Richards &amp; Ford’s (2020) Mediator topology, an initiating event lands on an initial queue and is picked up by an <strong>Event Mediator</strong>. The mediator knows the exact steps of <em>that workflow</em>, persists workflow state (<code>STARTED</code> → <code>COMPLETED</code> or <code>COMPENSATED</code>), sends targeted commands/events over dedicated <strong>Event Channels</strong> to specialized processors, waits for outcomes (or enforces step timeouts), and executes explicit compensating commands when a step fails. Notice what happens to LabFlow AI’s Hazardous Equipment Booking when managed by <code>HazardousBookingMediator</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 0 · Trigger</span><span class="lz-t">booking.requested.v1</span><span class="lz-d"><code>booking-api</code> submits request for student <code>SE180999</code>, item <code>OSC-204</code>, 3 hours. Mediator records <code>workflow_runs.status = STARTED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 1 · Safety</span><span class="lz-t">cmd.safety.verify.v1</span><span class="lz-d">Mediator checks lab safety certification. If missing, workflow halts cleanly at <code>REJECTED</code> without ever touching inventory or quota.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Reserve</span><span class="lz-t">cmd.inventory.reserve.v1</span><span class="lz-d">Mediator reserves <code>OSC-204</code> via inventory channel (stock <code>4 → 3</code>) and records <code>causationId</code> linking back to Step 1.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Quota</span><span class="lz-t">cmd.quota.deduct.v1</span><span class="lz-d">Quota check fails (<code>have=1 &lt; need=3</code>). Mediator sees the failure immediately and knows Step 2 already succeeded.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Rollback</span><span class="lz-t">cmd.inventory.release.v1</span><span class="lz-d">Mediator dispatches compensating command to release <code>OSC-204</code> (stock restored <code>3 → 4</code>, <code>leakedUnits=0</code>) and marks run <code>COMPENSATED</code>.</span></div>
</div>

<p><strong>Naming clarity (Event vs. Command in Mediator):</strong> Notice how the trigger <code>booking.requested.v1</code> is named in the <em>past tense</em> (an initiating <strong>event</strong>, traced as <code>evt-med-…</code>), whereas Steps 1–4 use imperative <code>cmd.*</code> names (<code>cmd.safety.verify.v1</code>, <code>cmd.inventory.reserve.v1</code>, <code>cmd.quota.deduct.v1</code>, <code>cmd.inventory.release.v1</code>, traced as <code>cmd-med-…</code> on dedicated <code>channel=cmd.*</code>). That matches the rule from Section 1: the Mediator dispatches <strong>commands</strong> to specific processors over point-to-point channels, and in a distributed broker-backed Mediator each processor replies with a past-tense <strong>result event</strong> (e.g., <code>inventory.reserved.v1</code> or <code>quota.rejected.v1</code>) so the Mediator decides the next step.</p>

<p>Because both topologies exist inside the same Event-Driven Architecture umbrella, architects rarely argue "which one is better globally" — instead, they evaluate <strong>per workflow</strong> using this side-by-side trade-off matrix:</p>

<table>
<thead>
  <tr>
    <th>Architectural Dimension</th>
    <th>Broker Topology (No Coordinator)</th>
    <th>Mediator Topology (Central Coordinator)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Central workflow owner</strong></td>
    <td>None — workflow emerges implicitly from chained listeners.</td>
    <td>Explicit <strong>Event Mediator</strong> owns step sequence, state, and timeouts.</td>
  </tr>
  <tr>
    <td><strong>Coupling</strong></td>
    <td>Lowest possible — producers never know downstream consumers.</td>
    <td>Higher — Mediator knows the workflow steps and processor channels (processors stay decoupled from each other).</td>
  </tr>
  <tr>
    <td><strong>Responsiveness &amp; Elasticity</strong></td>
    <td>Highest — pure asynchronous fan-out with no central state bottleneck.</td>
    <td>Moderate to High — Mediator state store and coordination hop can become a scaling bottleneck if poorly partitioned.</td>
  </tr>
  <tr>
    <td><strong>Workflow Visibility</strong></td>
    <td>Low — must reconstruct flow across distributed logs and trace trees.</td>
    <td>High — one query against <code>workflow_runs</code> tells you the exact step and status of any booking.</td>
  </tr>
  <tr>
    <td><strong>Error Handling &amp; Compensation</strong></td>
    <td>Hard — partial failures easily leave orphaned state unless complex reverse events are built.</td>
    <td>Strong — Mediator sees failures directly and runs deterministic compensating commands (foundation of orchestrated Sagas in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>).</td>
  </tr>
  <tr>
    <td><strong>Adding a new fan-out listener</strong></td>
    <td>Trivial — subscribe to an existing topic with zero changes to producer or peers.</td>
    <td>Requires updating the Mediator workflow definition to add a new step/channel.</td>
  </tr>
  <tr>
    <td><strong>Single Point of Failure Risk</strong></td>
    <td>Broker cluster only (no central business orchestrator).</td>
    <td>Broker cluster <em>plus</em> the Mediator service (must be stateless/clustered backed by durable workflow state).</td>
  </tr>
  <tr>
    <td><strong>Best LabFlow AI fit</strong></td>
    <td>RFID check-in fan-out, IoT sensor ingestion, attendance/analytics updates, email/push notifications.</td>
    <td>Hazardous equipment booking (safety → inventory → quota + rollback), multi-step lab approval chains.</td>
  </tr>
  <tr>
    <td><strong>Typical implementation tools</strong></td>
    <td>Redis Streams, RabbitMQ fanout/topic exchanges, Apache Kafka, AWS EventBridge/SNS.</td>
    <td>Dedicated Mediator service (Node/Spring Boot + PostgreSQL state table), Apache Camel, AWS Step Functions, or durable workflow engines like Temporal/Camunda (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-6-workflow-engine">Lesson 9.6</a>).</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — "The God Mediator" (Rebuilding an Enterprise Service Bus in Disguise).</strong> When teams discover how clean a Mediator feels for error handling, they are tempted to create <em>one</em> mega-mediator for the entire company and dump business calculations, SQL queries, and validation rules directly inside it. Within a year, you have recreated the bloated Enterprise Service Bus (ESB) anti-pattern we warned against in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>: every team fights over the same Mediator repo, and deploying a tiny pricing tweak risks breaking lab bookings. Keep <strong>multiple domain-scoped Mediators</strong> (one per complex business workflow, e.g., <code>HazardousBookingMediator</code>) and keep all domain logic inside the Event Processors — the Mediator should only know <em>step order, workflow state, retries, and which compensating command to dispatch</em>.</p></div>

<p><strong>Hybrid is the real-world default:</strong> Notice that you do <em>not</em> have to pick one topology for your entire system. Most mature architectures run a <strong>Hybrid EDA</strong> — using a Mediator for critical multi-step booking/payment flows, and having that Mediator emit a final domain fact (<code>booking.confirmed.v1</code>) onto a Broker so notifications, analytics, and audit processors fan out freely without cluttering the Mediator.</p>

<h3>4. Failures, observability, security, and real-world lessons (plus Chapter 8 roadmap)</h3>

<h4>4.1 Five failure modes that bite every first-time EDA team</h4>
<p>In a synchronous REST API, if something breaks you get an immediate stack trace and an HTTP 500. In Event-Driven Architecture, failures happen <em>silently in the background</em>, often minutes after the user closed the browser tab. Every architect adopting EDA must design for five structural failure modes from day one:</p>
<ol>
  <li><strong>Silent partial failure &amp; orphaned state:</strong> Processor A succeeds, Processor B fails, and nobody notified Processor A (seen live in Demo 1 Part 2). <em>Defense:</em> use a Mediator with explicit compensating actions for invariant-bearing workflows.</li>
  <li><strong>At-least-once delivery &amp; duplicate events (and the "exactly-once" myth):</strong> Real message brokers (Kafka, RabbitMQ, SQS, Redis Streams consumer groups) default to <strong>at-least-once delivery</strong> — if a worker processes an event and crashes right before sending its <code>ACK</code>, the broker redelivers the exact same event. Without protection, a student gets marked present twice, a bench relay fires twice, or lab quota is deducted twice! Do not be fooled by marketing around Kafka’s <strong>"exactly-once semantics" (EOS)</strong>: Kafka EOS (idempotent producer + Kafka transactions) only guarantees exactly-once <em>inside Kafka’s own boundary</em> (atomic read–process–write from one Kafka topic to another). The moment a consumer writes to an external database (PostgreSQL, SQLite) or calls an external API (email, payment, hardware relay), duplicates can still cross that boundary — so every mutating or relaying consumer MUST stay <strong>idempotent</strong> via a primary-key/unique constraint on <code>(consumer, event_id)</code> inside a local <code>processed_events</code> table in the same database transaction as the state change (shown live in Demo 1 Part 4 and expanded in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>).</li>
  <li><strong>Poison pills (malformed messages blocking the queue):</strong> Picture a <strong>jammed, misshapen parcel on an airport baggage conveyor belt</strong>. If the sorting robot crashes on that parcel and puts it right back at the front of the belt, the robot enters an infinite crash-retry loop and healthy luggage behind it stalls forever. <em>Defense:</em> validate event schemas strictly at the consumer edge, apply <strong>bounded retries</strong> (e.g., <code>maxRetries = 3</code> with exponential backoff), and shunt persistent failures to a dedicated <strong>Dead-Letter Queue (<code>*.dlq</code>)</strong> so healthy events keep flowing (Demo 1 Part 4).</li>
  <li><strong>Out-of-order delivery &amp; consumer lag (backpressure):</strong> Across multiple partitions or worker instances, <code>booking.cancelled.v1</code> can occasionally arrive 20 milliseconds <em>before</em> <code>booking.created.v1</code>. Meanwhile, if a slow downstream consumer (say PDF generation) falls behind an IoT burst, queue depth grows until broker memory or disk fills up. <em>Defense:</em> route related events with a deterministic <strong>partition key</strong> (such as <code>bookingId</code>) so every event for the same booking lands on the same ordered partition (verified live in Demo 1 Part 4’s <code>partitionOrderCheck</code>), carry monotonic entity version numbers, and monitor <strong>consumer lag</strong> aggressively (deep dive on ordering, rebalancing, and replay in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-5-loi-su-kien">Lesson 8.5</a>).</li>
  <li><strong>Dual-write crash (DB committed, broker publish lost):</strong> If a service writes to PostgreSQL and then calls <code>broker.publish()</code> in the next line, a crash or network blip between those two lines leaves the database updated with <em>no event ever emitted</em> (we solve this cleanly with <strong>Transactional Outbox</strong> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>; see also upcoming <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Distributed Systems 8.4</a>).</li>
</ol>

<h4>4.2 Observability across asynchronous hops: correlationId vs. causationId</h4>
<p>When a synchronous call fails, you read one stack trace. When an event hops across four brokers and six consumers, there is no call stack — every consumer starts a fresh execution context. Without deliberate metadata on every event envelope, debugging becomes pure guesswork. Think of tracing an event tree like a <strong>detective’s red-string investigation board (or a family tree)</strong>, requiring three mandatory fields inside every event header:</p>
<ul>
  <li><strong><code>correlationId</code> (and W3C <code>traceparent</code>):</strong> The <em>family surname</em> shared by every single event born from one original user request (e.g., <code>corr-med-02</code>). Searching one <code>correlationId</code> pulls every hop across Broker and Mediator in chronological order.</li>
  <li><strong><code>causationId</code>:</strong> The <em>direct parent’s ID</em> — the exact <code>eventId</code> that directly triggered this event. Because a root <strong>initiating event</strong> has no parent event yet, its <code>causationId</code> points to the originating request or physical trigger ID (for example, <code>req-rfid-scan-42</code> for the RFID tap or <code>req-RUN-02</code> for the booking HTTP request in Demo 1); every follow-up processing event or command then sets <code>causationId = incoming.eventId</code>. While <code>correlationId</code> tells you <em>which family</em> an event belongs to, <code>causationId</code> reconstructs the exact parent → child tree so you see <em>which processor</em> triggered an unexpected cascade or loop.</li>
  <li><strong><code>eventId</code> + <code>schemaVersion</code> + <code>producer</code>:</strong> Globally unique event identifier for idempotency deduplication, schema version for safe evolution, and producer identity for ACL auditing.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · Security</span><span class="lz-t">ACL &amp; HMAC Verify</span><span class="lz-d">Broker checks producer is whitelisted on topic ACL and verifies HMAC-SHA256 envelope signature before accepting event.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · Schema</span><span class="lz-t">Payload Validation</span><span class="lz-d">Consumer validates required fields &amp; types. Malformed poison pills fail fast instead of corrupting local state.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · Safety</span><span class="lz-t">Idempotency Check</span><span class="lz-d">Query <code>processed_events(consumer, event_id)</code>. Duplicates return <code>DUPLICATE_IGNORED</code> cleanly with zero side effects.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · Recovery</span><span class="lz-t">Bounded Retry → DLQ</span><span class="lz-d">Transient faults retry up to <code>maxRetries</code>; exhausted poison pills shunt to <code>*.dlq</code> and trigger an on-call alert.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5 · Trace</span><span class="lz-t">Propagate Causation</span><span class="lz-d">Root initiating events point <code>causationId</code> to the originating request/trigger ID; any follow-up event/command preserves <code>correlationId</code> + W3C <code>traceparent</code> and sets <code>causationId = incoming.eventId</code>.</span></div>
</div>

<h4>4.3 Security angle — Topic Spoofing, Unauthorized Event Injection &amp; Replay Attacks</h4>
<p>Many teams secure their public REST endpoints with JWTs and role checks, yet leave their internal message broker wide open: any container inside the Docker network or VPC can publish to any topic. <strong>How an attacker exploits this:</strong> suppose a low-privilege peripheral service on LabFlow — say <code>campus-weather-adapter</code> — suffers an SSRF bug or a compromised third-party npm dependency. If the broker lacks per-topic Access Control Lists (ACLs) and event signing, the attacker publishes a forged <code>safety.cert.verified.v1</code> event directly onto the bus saying <code>{"studentId": "SE180999", "certified": true}</code>, bypassing the safety exam completely and unlocking high-voltage lab benches! Even without spoofing a new payload, an attacker sniffing an unencrypted internal broker could capture an old <code>door.unlock.requested.v1</code> message and <strong>replay</strong> it hours later after the student’s session expired.</p>
<p><strong>How to defend:</strong> treat every event topic as a security boundary: (1) enforce <strong>least-privilege per-topic ACLs</strong> (only <code>safety-service</code> may publish to <code>safety.cert.verified.v1</code>; <code>campus-weather-adapter</code> is denied immediately — shown in Demo 1 as <code>ACL_DENIED</code>), (2) authenticate sensitive events with <strong>TLS + HMAC-SHA256 / signed envelopes</strong> (tampering triggers <code>INVALID_SIGNATURE</code>), (3) check <code>timestampMs</code> freshness + <code>eventId</code> deduplication windows to block replays, and (4) isolate non-production environments strictly so dev/test events can never reach production consumers.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Fire-and-Forget Without DLQ, Idempotency, or Causation IDs."</strong> Shipping an event-driven feature with <code>broker.publish(payload)</code> and a naked consumer listener works smoothly during a 5-minute demo — and collapses silently in production. The first malformed IoT packet stalls your queue (no DLQ), the first worker restart double-deducts student quota (no idempotency), and when an admin asks <em>"why did Bench 4 power off at 14:12?"</em>, your logs contain disconnected lines with no <code>correlationId</code> or <code>causationId</code>. Treat DLQ, idempotency, and causal headers as <strong>Day-1 non-negotiables</strong>, enforced automatically in CI (Demo 2 &amp; Demo 3).</p></div>

<h4>4.4 Real-world industry evidence &amp; cuongthai.com reality check</h4>
<ul>
  <li><strong>Martin Fowler — <em>"What do you mean by ‘Event-Driven’?"</em> (2017, martinfowler.com):</strong> Fowler wrote this landmark note to untangle four distinct patterns that teams constantly conflate under the single label "event-driven" — <em>Event Notification</em>, <em>Event-Carried State Transfer</em>, <em>Event Sourcing</em>, and <em>CQRS</em> — so engineers stop talking past one another (explored in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Lesson 8.1</a>). Along the way, he notes one sharp trade-off of pure <em>Event Notification</em>: because no single statement in code describes the full sequence, the overall business flow becomes hard to see. <strong>Our takeaway in this lesson</strong> (combining Fowler’s visibility observation with Richards &amp; Ford’s Broker vs. Mediator model): reach for an explicit Mediator coordinator whenever a workflow requires clear visibility and rollback rather than letting critical logic hide inside chained pub/sub listeners.</li>
  <li><strong>Segment Engineering — <em>"Goodbye Microservices"</em> (2018, official Segment engineering blog):</strong> As Segment’s engineering team documented, splitting each destination integration into its own separate service and repository created heavy operational, testing, and shared-dependency maintenance overhead, eventually prompting them to consolidate back into a single service. The architectural lesson carries straight over to EDA: <strong>every extra independent service, topic, and consumer pipeline adds ongoing operational and maintenance tax</strong> — keep your event topology as lean as the problem allows.</li>
</ul>

<div class="note-ct"><p><strong>Real-world reality check from cuongthai.com:</strong> Even on a lean single-VPS setup (Cloudflare → <code>nginx</code> → Docker Compose with Next.js, Express/TypeScript, PostgreSQL, Redis on 6 GB RAM), asynchronous and mediator-style patterns show up for concrete operational reasons — not hype:</p>
<ul>
  <li><strong>Cloudflare’s ~100–125 second request timeout (HTTP 524):</strong> Any long-running AI generation task on cuongthai.com cannot sit inside a synchronous HTTP request waiting on the line; it must move off the request thread (via streaming or asynchronous background execution).</li>
  <li><strong>CT Work’s AI agent lease &amp; watchdog (lightweight Mediator pattern in action):</strong> Inside CT Work (cuongthai.com’s project management tool), AI agents claim tasks using a time-limited <strong>lease</strong> and must send periodic <strong>heartbeats</strong>. A sweeper runs every <strong>60 seconds</strong>: if an agent silently dies and its lease expires, the sweeper marks the task <code>Blocked</code> and notifies the human owner. Notice why this matters: in asynchronous systems, workers crash silently — without a central watchdog/mediator checking timeouts, tasks stay "in progress" forever.</li>
  <li><strong>The 10/10/2026 dev-to-prod leak warning for event consumers:</strong> When local tests ran with real production keys on 10/10/2026, 98 test files landed in the production R2 bucket and an automated run blasted real report emails to fake addresses, triggering dozens of bounces. In an Event-Driven Architecture, the blast radius of misconfigured environment keys is even faster: one test event hitting a production broker fans out to every real email, webhook, and hardware consumer simultaneously. Always wire automatic sandbox/sink guards for non-production environments!</li>
</ul></div>

<h4>4.5 Where Lesson 4.3 stops — and what Chapter 8 &amp; Chapter 9 go deep on</h4>
<p>This lesson teaches Event-Driven Architecture <strong>as a distributed style</strong> so you can compare it fairly against Service-Based (4.1), Microservices (4.2), and Space-Based/Serverless (4.4) when choosing a style in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>. We intentionally leave the deep tactical mechanics to Chapters 8 and 9 so you learn each layer cleanly without cognitive overload:</p>

<table>
<thead>
  <tr>
    <th>Topic previewed briefly here</th>
    <th>Dedicated deep-dive lesson</th>
    <th>What you will build / learn there</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>Four distinct meanings of "event-driven"</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Lesson 8.1</a></td>
    <td>Martin Fowler’s 2017 taxonomy: Event Notification, Event-Carried State Transfer, Event Sourcing, and CQRS — so teams stop talking past each other.</td>
  </tr>
  <tr>
    <td>Broker vs. Mediator in deep workflow design</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Lesson 8.2</a></td>
    <td>Choreography vs. Orchestration trade-offs on complex multi-team domain processes.</td>
  </tr>
  <tr>
    <td>Event schemas &amp; backward compatibility</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Lesson 8.3</a></td>
    <td>Treating events as public APIs, schema evolution rules, and documenting contracts with AsyncAPI.</td>
  </tr>
  <tr>
    <td>Eventual consistency in user interfaces</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-4-nhat-quan-cuoi">Lesson 8.4</a></td>
    <td>Read-your-own-writes patterns, "Processing…" UI states, and aligning product expectations.</td>
  </tr>
  <tr>
    <td>Deep failure handling: poison pills, ordering &amp; replay</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-5-loi-su-kien">Lesson 8.5</a></td>
    <td>DLQ replay runbooks, partition ordering guarantees, and rebuilding state from event logs (plus upcoming <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Kafka 4.4</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Background Jobs 6.3</a>).</td>
  </tr>
  <tr>
    <td>Multi-service consistency: Saga, Outbox, CQRS, Workflow Engines</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lessons 9.2–9.6</a></td>
    <td>Compensating Sagas (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2</a>), Transactional Outbox &amp; Inbox (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3</a>), CQRS projections (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">9.4</a>), Event Sourcing (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">9.5</a>), and Temporal/Camunda (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-6-workflow-engine">9.6</a>).</td>
  </tr>
</tbody>
</table>

<h4>4.6 Architectural Decision Record for LabFlow AI: ADR-0026</h4>
<p>Building directly on <code>ADR-0024</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>) and <code>ADR-0025</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>), record a concrete hybrid event-driven policy for LabFlow AI. Full template saved in <code>chay/swarch-4-3-event-driven-style/ADR-0026-event-driven-topology.md</code>:</p>

<pre><code class="language-text"># ADR-0026: Hybrid Event-Driven Topology for LabFlow AI (Broker for IoT/Notifications, Mediator for Multi-Step Bookings)

- Status: Accepted (Builds on ADR-0024 Service-Based Stage 2 and ADR-0025 Microservices Readiness Gate)
- Context:
  1. High-fan-out reactions (RFID check-in -&gt; power, attendance, telemetry, energy meter)
     need loose coupling and zero-change extensibility.
  2. Multi-step hazardous equipment booking (safety -&gt; inventory -&gt; quota) requires strict
     ordering and deterministic rollback if quota fails after inventory is reserved.
  3. Fast CRUD reads must stay synchronous HTTP; long-running AI jobs must run asynchronously
     to avoid Cloudflare ~100-125s HTTP 524 timeouts.

- Decision:
  1. Use Broker topology ONLY for independent fan-out notifications, telemetry, and analytics.
     Cap unmediated broker chains at &lt;= 3 hops (illustrative CI rule).
  2. Use Mediator topology for multi-step workflows needing state tracking or compensations.
  3. Keep synchronous HTTP request-response for reads and single-aggregate CRUD commands.
  4. Mandatory CI EDA guardrails on every PR:
     - Envelope carries eventId, correlationId, causationId, traceparent, producer ACL/HMAC.
     - Every mutating or relaying consumer enforces processed_events PK (consumer, event_id) idempotency.
     - Every subscription defines maxRetries &gt; 0 and a dedicated *.dlq topic.
     - Static fitness check blocks event cycles (A -&gt; B -&gt; A).

- Revisit triggers (illustrative):
  - Evaluate Temporal/Camunda (Lesson 9.6) if long-running human-approval workflows exceed ~5.
  - Enforce Transactional Outbox/Inbox (Lesson 9.3) as soon as DB-commit/publish dual-writes occur.</code></pre>

<h3>5. Hands-on walkthrough on your machine (Node.js/TypeScript + OpenJDK 21 + Spring Boot counterpart)</h3>
<p>Every concept in this lesson runs locally with zero external broker setup using Node’s built-in <code>node:sqlite</code>, <code>node:crypto</code>, and <code>node:test</code> under <code>chay/swarch-4-3-event-driven-style/</code>. All outputs below were captured on the authoring machine (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong>) — your millisecond timings will vary. If you are on <strong>Node 22 LTS</strong>, TypeScript files run natively without flags from Node 22.18+ (or 23.6+); on older Node 22 builds, pass <code>--experimental-strip-types</code>. <code>node:sqlite</code> works without flags from Node 22.13+.</p>

<h4>Demo 1: Broker fan-out &amp; stock leak vs. Mediator compensation, Idempotency, DLQ, Security &amp; Causal Trace Tree</h4>
<p><code>01-broker-vs-mediator-runtime.ts</code> creates a fresh SQLite database (<code>chay/swarch-4-3-event-driven-style/data/eda-labflow.sqlite</code>) and executes five live experiments back to back: (1) Broker fan-out with a dynamically plugged-in <code>energy-meter</code>, (2) Broker partial-failure inventory leak, (3) Mediator booking with automatic <code>cmd.inventory.release.v1</code> rollback, (4) duplicate delivery deduplication across <em>all</em> mutating/relaying consumers (<code>power-controller</code>, <code>attendance-service</code>, <code>telemetry-collector</code>, and <code>energy-meter</code>), poison-pill DLQ isolation, ACL + HMAC spoofing blocks, and partition-key ordering by <code>bookingId</code>, and (5) querying SQLite <code>event_audit</code> to print the full <code>correlationId</code> / <code>causationId</code> trace tree. Run it:</p>

<pre><code class="language-bash">node chay/swarch-4-3-event-driven-style/01-broker-vs-mediator-runtime.ts</code></pre>

<div class="out">=== 1. BROKER TOPOLOGY (NO COORDINATOR): LAB CHECK-IN FAN-OUT ===
[broker:power-controller] enabled bench power room=LAB-A301 corr=corr-checkin-42
[broker:energy-meter] plugged-in listener tracking voltage=24V eventId=evt-pwr-1001 causedBy=evt-chk-1001
[broker:attendance-service] marked present student=SE180123 room=LAB-A301 eventId=evt-chk-1001
[broker:telemetry-collector] started sensor stream room=LAB-A301

=== 2. BROKER FAILURE TRAP: NO COORDINATOR -&gt; ORPHANED INVENTORY ===
[broker:inventory-processor] reserved OSC-204 remainingStock=4
[DLQ] shunted eventId=evt-inv-2001 consumer=quota-processor attempts=3 dlq=inventory.reserved.v1.dlq reason="INSUFFICIENT_HOURS student=SE180999 have=1 need=3"
brokerLeakCheck stockBefore=5 stockAfterFailure=4 leakedUnits=1

=== 3. MEDIATOR TOPOLOGY (CENTRAL COORDINATOR): SAFE BOOKING + ROLLBACK ===
[mediator:RUN-01] step=2 inventory reserved item=OSC-204 stock=4
[mediator:RUN-01] step=3 quota deducted remainingHours=4 status=COMPLETED
mediatorHappyResult status=COMPLETED stock=4 quota=4
[mediator:RUN-02] step=2 inventory reserved item=OSC-204 stock=3
[mediator:RUN-02] step=3 quota FAILED (INSUFFICIENT_HOURS(1&lt;3)) -&gt; compensated inventory stock=4
mediatorCompensatedResult status=COMPENSATED stockBefore=4 stockAfter=4 leakedUnits=0

=== 4. FAILURE RESILIENCE, SECURITY &amp; CAUSAL OBSERVABILITY ===
[broker:power-controller] DUPLICATE_IGNORED eventId=evt-chk-1001
[broker:attendance-service] DUPLICATE_IGNORED eventId=evt-chk-1001
[broker:telemetry-collector] DUPLICATE_IGNORED eventId=evt-chk-1001
idempotencyCheck attendanceRowsForSE180123=1 powerRelayEvents=1 expected=1
[DLQ] shunted eventId=evt-poison-666 consumer=power-controller attempts=3 dlq=lab.checked_in.v1.dlq reason="INVALID_SCHEMA_MISSING_ROOM_ID"
[DLQ] shunted eventId=evt-poison-666 consumer=attendance-service attempts=3 dlq=lab.checked_in.v1.dlq reason="INVALID_SCHEMA_ATTENDANCE"
[DLQ] shunted eventId=evt-poison-666 consumer=telemetry-collector attempts=3 dlq=lab.checked_in.v1.dlq reason="INVALID_SCHEMA_TELEMETRY"
[broker:power-controller] enabled bench power room=LAB-B202 corr=corr-healthy-1002
[broker:energy-meter] plugged-in listener tracking voltage=24V eventId=evt-pwr-1002 causedBy=evt-chk-1002
[broker:attendance-service] marked present student=SE180555 room=LAB-B202 eventId=evt-chk-1002
[broker:telemetry-collector] started sensor stream room=LAB-B202
dlqIsolationCheck totalDlqEvents=4 healthyFollowUpDelivered=true
securityAclCheck accepted=false reason="ACL_DENIED producer=campus-weather-adapter topic=safety.cert.verified.v1"
securitySigCheck accepted=false reason="INVALID_SIGNATURE producer=safety-service"
partitionOrderCheck key=BK-77 withoutKey="booking.cancelled.v1 -&gt; booking.created.v1" withPartitionKey="booking.created.v1 -&gt; booking.cancelled.v1" partition=0

=== 5. CAUSAL TRACE TREE (correlationId + causationId FROM SQLITE) ===
trace correlationId=corr-checkin-42 hops=3
  [broker] evt-chk-1001 &lt;- causedBy(req-rfid-scan-42) topic=lab.checked_in.v1 by=door-scanner
  [broker] evt-pwr-1001 &lt;- causedBy(evt-chk-1001) topic=bench.power_enabled.v1 by=power-controller
  [broker-dup] evt-chk-1001 &lt;- causedBy(req-rfid-scan-42) topic=lab.checked_in.v1 by=door-scanner
trace correlationId=corr-med-02 hops=5
  [mediator] evt-med-RUN-02-0 &lt;- causedBy(req-RUN-02) topic=booking.requested.v1 by=booking-api
  [mediator] cmd-med-RUN-02-1 &lt;- causedBy(evt-med-RUN-02-0) channel=cmd.safety.verify.v1 by=booking-mediator
  [mediator] cmd-med-RUN-02-2 &lt;- causedBy(cmd-med-RUN-02-1) channel=cmd.inventory.reserve.v1 by=booking-mediator
  [mediator] cmd-med-RUN-02-3 &lt;- causedBy(cmd-med-RUN-02-2) channel=cmd.quota.deduct.v1 by=booking-mediator
  [mediator] cmd-med-RUN-02-4-comp &lt;- causedBy(cmd-med-RUN-02-3) channel=cmd.inventory.release.v1 by=booking-mediator</div>

<p>Read sections 2 and 3 of that output side by side: the exact same failure (<code>SE180999</code> having 1 hour instead of 3) causes <code>leakedUnits=1</code> under an uncoordinated Broker and <code>leakedUnits=0</code> (<code>COMPENSATED</code>) under the Mediator! In Section 4, when <code>evt-chk-1001</code> is redelivered, <em>every</em> consumer (including relaying consumer <code>power-controller</code>) hits its <code>processed_events</code> primary-key guard (<code>INSERT OR IGNORE</code>) and prints <code>DUPLICATE_IGNORED</code> — so <code>bench.power_enabled.v1</code> is never emitted twice (<code>powerRelayEvents=1</code>, <code>attendanceRowsForSE180123=1</code>, and <code>corr-checkin-42</code> stays at <code>hops=3</code>: initial event + single relay + audited duplicate delivery). Next, the poison pill <code>evt-poison-666</code> (whose <code>roomId</code> is a number instead of a string) fails 3 attempts, gets shunted to <code>lab.checked_in.v1.dlq</code>, and immediately afterward <code>evt-chk-1002</code> for <code>LAB-B202</code> processes cleanly. Both security layers fire (<code>ACL_DENIED</code> for <code>campus-weather-adapter</code> and constant-time HMAC <code>INVALID_SIGNATURE</code> for tampered <code>safety-service</code>), and <code>partitionOrderCheck</code> confirms how keying by <code>bookingId=BK-77</code> prevents round-robin reordering (<code>cancelled -&gt; created</code> becomes strict <code>created -&gt; cancelled</code> on partition 0). Finally, in Section 5, notice how root initiating events carry request IDs as their <code>causationId</code> (<code>req-rfid-scan-42</code>, <code>req-RUN-02</code>) because no parent event exists yet, while Mediator steps clearly show imperative command IDs (<code>cmd-med-RUN-02-*</code>) on dedicated <code>channel=cmd.*</code> channels.</p>

<h4>Demo 2: Static CI EDA Topology Fitness Auditor (catching 6 architectural hazards before merge)</h4>
<p>Manual code review easily misses an indirect event cycle spanning four repositories or a consumer that forgot its DLQ config. <code>02-eda-topology-auditor.ts</code> parses <code>topology.json</code> and consumer handler source files in two fixtures — <code>eda-clean/</code> and <code>eda-bad/</code> — and enforces six automated fitness rules (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>):</p>

<pre><code class="language-bash">node chay/swarch-4-3-event-driven-style/02-eda-topology-auditor.ts</code></pre>

<div class="out">=== AUDIT labflow-eda-clean: verdict=PASS violations=0 maxChainDepth=1 hasCycle=false ===
=== AUDIT labflow-eda-bad: verdict=FAIL violations=6 maxChainDepth=4 hasCycle=true ===
  [EVENT_CYCLE_DETECTED] labflow-eda-bad -&gt; Infinite broker feedback loop: lab.checked_in.v1 -&gt; bench.power_enabled.v1 -&gt; sensor.alert.v1 -&gt; lighting.reset.v1 -&gt; bench.power_enabled.v1
  [UNBOUNDED_BROKER_CHAIN] labflow-eda-bad -&gt; maxBrokerChainDepth=4 exceeds limit=3 (promote workflow to Mediator)
  [MISSING_TOPIC_ACL_OR_SIGNATURE] safety.cert.verified.v1 -&gt; sensitive topic has wildcard ACL or requireSignature=false
  [MISSING_DLQ_POLICY] power-controller@lab.checked_in.v1 -&gt; deadLetterTopic="" maxRetries=0
  [MISSING_IDEMPOTENCY_GUARD] power-controller (handlers/bad-consumer.ts) -&gt; consumer mutates or relays without eventId deduplication check
  [MISSING_CAUSATION_TRACE] power-controller (handlers/bad-consumer.ts) -&gt; handler omits correlationId, causationId, or W3C traceparent propagation</div>

<p>Look at how concrete those CI failures are: the DFS cycle detector prints the exact runaway loop (<code>bench.power_enabled.v1 -&gt; sensor.alert.v1 -&gt; lighting.reset.v1 -&gt; bench.power_enabled.v1</code>), while the handler scanner strips comments and verifies that <code>eventId</code> deduplication plus <code>correlationId</code>, <code>causationId</code>, and <code>traceparent</code> actually appear in code.</p>

<h4>Demo 3: Wiring the EDA Fitness Gate into CI with <code>node:test</code></h4>
<p>Run the automated test suite that asserts both the static topology auditor and the live Broker-vs-Mediator runtime invariants:</p>

<pre><code class="language-bash">node --test chay/swarch-4-3-event-driven-style/03-eda-fitness.test.ts</code></pre>

<div class="out">▶ LabFlow AI Event-Driven Topology Fitness Gates
  ✔ passes clean EDA topology with bounded chain, DLQ, idempotency, tracing and ACLs (0.952042ms)
  ✔ catches all 6 EDA hazards in bad topology (cycle, chain depth, ACL, DLQ, idempotency, trace) (0.360875ms)
  ✔ runtime confirms Broker leaks stock on partial failure while Mediator compensates cleanly (101.69875ms)
✔ LabFlow AI Event-Driven Topology Fitness Gates (103.614375ms)
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 187.464625</div>

<h4>Demo 4 &amp; Spring Boot Counterpart: OpenJDK 21 Topology Guard + Spring Kafka 3.x</h4>
<p>If your team works in Java 21 / Spring Boot, you can run all 6 topology &amp; handler rules — cycle detection, max chain depth, DLQ policy, sensitive-topic ACL/signature, handler idempotency guard, and correlation/causation/traceparent propagation — directly with OpenJDK 21 (single-file execution, zero Maven dependencies):</p>

<pre><code class="language-bash">java chay/swarch-4-3-event-driven-style/04-JavaEdaTopologyGuard.java</code></pre>

<div class="out">JavaEdaGuard[labflow-eda-clean]: verdict=PASS violations=0 maxChainDepth=1 hasCycle=false
JavaEdaGuard[labflow-eda-bad]: verdict=FAIL violations=6 maxChainDepth=4 hasCycle=true
  - [MISSING_TOPIC_ACL_OR_SIGNATURE] safety.cert.verified.v1
  - [MISSING_DLQ_POLICY] power-controller@lab.checked_in.v1
  - [MISSING_IDEMPOTENCY_GUARD] power-controller (handlers/bad-consumer.ts)
  - [MISSING_CAUSATION_TRACE] power-controller (handlers/bad-consumer.ts)
  - [EVENT_CYCLE_DETECTED] labflow-eda-bad contains a broker feedback loop
  - [UNBOUNDED_BROKER_CHAIN] depth=4 limit=3</div>

<p><strong>On the Spring Boot side (illustrative — not executed in this lesson; requires Spring Boot 3.x, Spring Kafka, and a running Kafka broker; the equivalent retry/DLQ, idempotency, and trace propagation behaviors ran live in Demo 1 and Demo 4 above):</strong> In Spring Boot 3.x, enabling Micrometer observation on both the Kafka template and listener automatically injects and extracts W3C <code>traceparent</code> headers across asynchronous hops, while <code>@RetryableTopic</code> wires bounded exponential retries plus an automatic Dead-Letter Topic (<code>.dlq</code>) declaratively. <strong>Concurrency note on idempotency:</strong> never rely on a check-then-act <code>if (existsBy...) save(...)</code> pattern, because two concurrent replicas can both read <code>false</code> and both insert! Instead, enforce a composite <strong>Primary Key / Unique Constraint on <code>(consumer, event_id)</code></strong> in <code>processed_events</code> and catch <code>DataIntegrityViolationException</code> <em>outside</em> the transactional boundary (or run a native <code>INSERT ... ON CONFLICT (consumer, event_id) DO NOTHING</code> check) so duplicates are cleanly treated as <code>DUPLICATE_IGNORED</code> without poisoning the transaction or triggering pointless <code>@RetryableTopic</code> retries into the DLQ:</p>

<pre><code class="language-yaml"># application.yml (Spring Boot 3.x + Spring Kafka — illustrative, not executed in sandbox)
spring:
  kafka:
    template:
      observation-enabled: true   # Injects W3C traceparent into outbound Kafka record headers
    listener:
      observation-enabled: true   # Extracts W3C traceparent into child spans on consumer threads
management:
  tracing:
    propagation:
      type: w3c</code></pre>

<pre><code class="language-java">// Illustrative Spring Boot 3.x / Spring Kafka consumer: DB PK (consumer, event_id) + DataIntegrityViolationException guard
@Component
public class AttendanceEventConsumer {
    private final AttendanceTxService attendanceTxService;

    public AttendanceEventConsumer(AttendanceTxService attendanceTxService) {
        this.attendanceTxService = attendanceTxService;
    }

    @RetryableTopic(
        attempts = "3",
        backoff = @Backoff(delay = 1000, multiplier = 2.0),
        dltTopicSuffix = ".dlq"
    )
    @KafkaListener(topics = "lab.checked_in.v1", groupId = "attendance-svc")
    public void onLabCheckedIn(
        LabCheckedInEvent event,
        @Header(name = "x-correlation-id", required = false) String correlationId,
        @Header(name = "x-causation-id", required = false) String causationId
    ) {
        try {
            // @Transactional lives inside AttendanceTxService; processed_events has PK (consumer, event_id).
            // Concurrent redeliveries hit the DB unique constraint instead of racing an existsBy check.
            attendanceTxService.recordOnce("attendance-svc", event, correlationId, causationId);
        } catch (DataIntegrityViolationException duplicate) {
            // Duplicate eventId blocked atomically by DB PK -&gt; treat as DUPLICATE_IGNORED (do NOT retry to DLQ)
            // (On PostgreSQL, INSERT ... ON CONFLICT (consumer, event_id) DO NOTHING returning 0 rows is equally safe.)
            return;
        }
    }

    @DltHandler
    public void onDeadLetter(LabCheckedInEvent failedEvent) {
        // Persist diagnostic alert / increment DLQ metric so on-call inspects poison pill
    }
}</code></pre>

<p>For a <strong>Mediator</strong> in Spring Boot, teams either build a dedicated orchestrator service storing workflow state in PostgreSQL (similar to <code>HazardousBookingMediator</code> in Demo 1) or — once long-running human approvals and multi-day timers appear — adopt a durable workflow engine such as Temporal or Camunda (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-6-workflow-engine">Lesson 9.6</a>). And for simple <em>in-process</em> decoupling inside a Modular Monolith before adding an external broker, both <strong>Spring Modulith</strong> (covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>) and <code>@nestjs/event-emitter</code> (already published in <a href="/courses/nestjs/learn?lessonSlug=nst-9-3-events">NestJS 9.3</a>) let you start event-driven without paying distributed broker overhead on day one.</p>

<h3>6. How teams do this in production</h3>
<ul>
  <li><strong>Run EventStorming before creating a single topic:</strong> Mature teams do not invent Kafka topics in isolation inside a Jira ticket. They run a lightweight <strong>EventStorming</strong> session (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>) with domain experts to spot which flows are independent fan-out reactions (Broker) and which flows require rollback invariants (Mediator).</li>
  <li><strong>Start with the lightest broker that fits your real scale:</strong> Do not deploy a 3-node Kafka cluster plus Schema Registry on a 4-person student or startup project. Start with in-process domain events inside a Modular Monolith, upgrade to <strong>Redis Streams / BullMQ</strong> (already available on cuongthai.com’s existing Redis!) or managed SQS/RabbitMQ for work queues and pub/sub, and adopt Kafka only when high-throughput replayable event logs genuinely pay for the ops cost (explored in upcoming <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Kafka 0.1</a>).</li>
  <li><strong>Every DLQ needs an owner, an alert, and a replay runbook:</strong> A Dead-Letter Queue that nobody monitors is just a slow-motion trash can. Production SRE teams alert immediately when DLQ depth rises above zero, inspect the poison pill payload, fix the schema/consumer bug, and replay clean messages through an idempotent consumer.</li>
  <li><strong>Negotiating UX expectations with PMs and clients (outsourcing / FPT Software reality):</strong> When a client says <em>"the booking button must finish in 200ms AND verify safety, reserve hardware, send 3 emails, and generate a PDF"</em>, explain the trade-off calmly in business terms: keep the core reservation fast and deterministic, move email/PDF to asynchronous Broker events, and design explicit UI states (<em>"Booking Confirmed — PDF generating…"</em>, detailed in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-4-nhat-quan-cuoi">Lesson 8.4</a>) so the user never mistakes asynchronous work for a broken button.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "What is the difference between Broker topology and Mediator topology in Event-Driven Architecture, and when would you pick each?"</strong>
    <p><strong>Sample answer:</strong> In a <strong>Broker topology</strong>, there is no central coordinator — a producer broadcasts an initiating event to a lightweight broker and independent consumers react in parallel (and may emit processing events). It excels at simple, loosely coupled fan-out (notifications, analytics, IoT check-in). In a <strong>Mediator topology</strong>, a central Event Mediator owns the workflow sequence, tracks state, dispatches step commands over channels, and runs compensations on failure — making it the right fit for complex multi-step workflows like hazardous equipment booking or payment checkout.</p>
    <p><strong>Follow-up "why?":</strong> <em>"Why not just use a Broker for everything so services stay 100% decoupled?"</em> → Without a coordinator, partial failures midway through a multi-step flow leave orphaned state (like leaked equipment stock in Demo 1) and business logic gets scattered across hidden event chains that are painful to debug or modify safely.</p>
    <p><strong>Common mistake:</strong> Confusing "Broker topology" with "using a message broker like RabbitMQ/Kafka." Both topologies use queues/brokers as transport; the difference is whether a central <em>workflow coordinator</em> exists.</p>
  </li>
  <li><strong>[Junior · 1–2 years] "Your event consumer crashes halfway through processing a message, so the broker delivers the exact same event a second time. How do you prevent double-charging or double-recording?"</strong>
    <p><strong>Sample answer:</strong> Because brokers default to <strong>at-least-once delivery</strong>, mutating and relaying consumers must be <strong>idempotent</strong>. Give every event a unique <code>eventId</code>, and enforce a composite primary key / unique constraint on <code>(consumer_name, event_id)</code> in a local <code>processed_events</code> table inside the consumer’s database transaction (using atomic <code>INSERT ... ON CONFLICT DO NOTHING</code> or catching <code>DataIntegrityViolationException</code> rather than a racy <code>existsBy</code> check). On redelivery, the database constraint atomically blocks duplicate side effects (<code>DUPLICATE_IGNORED</code>).</p>
    <p><strong>Follow-up "why?":</strong> <em>"What if a malformed event crashes the consumer 100% of the time instead of transiently?"</em> → Retrying forever turns it into a poison pill that blocks the partition/queue; cap retries (e.g., 3 attempts with backoff) and shunt it to a <strong>Dead-Letter Queue (DLQ)</strong> with an alert.</p>
    <p><strong>Common mistake:</strong> Claiming "we’ll just turn on exactly-once delivery in the broker and skip idempotency in our database" — end-to-end exactly-once across an external DB or email API still requires consumer-side idempotency.</p>
  </li>
  <li><strong>[Mid · 2–3 years] "How do you trace a bug across an event-driven chain of five asynchronous services when there is no single HTTP request thread?"</strong>
    <p><strong>Sample answer:</strong> Propagate three tracing fields in every event envelope: W3C <code>traceparent</code> (for distributed tracing waterfalls), <code>correlationId</code> (identifying the entire end-to-end business transaction), and <code>causationId</code> (pointing to the exact parent <code>eventId</code> — or the originating request/trigger ID for root initiating events). Every consumer logs structured JSON containing those IDs and passes them forward onto any emitted processing event.</p>
    <p><strong>Follow-up "why?":</strong> <em>"Why do you need both <code>correlationId</code> and <code>causationId</code> — isn’t <code>correlationId</code> enough?"</em> → When one check-in fans out into ten downstream events, <code>correlationId</code> groups all ten together, but only <code>causationId</code> reconstructs the exact parent-child tree to pinpoint which specific service triggered an accidental cycle or duplicate spike.</p>
    <p><strong>Common mistake:</strong> Only logging a random per-consumer <code>requestId</code> without propagating the upstream <code>correlationId</code>/<code>causationId</code> across the broker.</p>
  </li>
  <li><strong>[Senior · 3+ years] "A team wants to convert their entire CRUD backend into a pure Broker event-driven system because ‘async is always more scalable.’ How do you push back constructively?"</strong>
    <p><strong>Sample answer:</strong> Acknowledge where async events genuinely win (burst ingestion, slow I/O fan-out like notifications/PDFs, decoupling non-critical side effects), then lay out the real costs of pure Broker EDA on CRUD and multi-step invariants: eventual consistency in the UI, orphaned partial failures, invisible "pinball" workflows (echoing Martin Fowler’s 2017 observation that pure Event Notification obscures the overall flow), DLQ/lag operational burden and per-service maintenance overhead (as Segment’s 2018 consolidation postmortem illustrated across separate per-destination services), and topic-security surface area. Propose a <strong>Hybrid ADR</strong>: keep synchronous HTTP for fast reads and single-aggregate writes, use Broker for independent fan-out, use Mediator for rollback-sensitive multi-step flows, and guard the topology with CI fitness functions.</p>
    <p><strong>Follow-up "why?":</strong> <em>"How do you prevent the Mediator itself from turning into a bloated monolith or ESB?"</em> → Scope each Mediator strictly to one bounded workflow (no global company-wide orchestrator), keep domain rules inside the processors, and persist workflow state durably so Mediator instances scale horizontally without sticky RAM state.</p>
    <p><strong>Common mistake:</strong> Taking an all-or-nothing stance ("EDA is always great" or "never use events") instead of matching Broker, Mediator, and synchronous HTTP to the specific workflow’s coupling and rollback needs.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-4-3-event-driven-style/01-broker-vs-mediator-runtime.ts</code> and examine all five sections of output. Compare <code>brokerLeakCheck</code> (<code>leakedUnits=1</code>) against <code>mediatorCompensatedResult</code> (<code>leakedUnits=0</code>), and trace the <code>causationId</code> parent-child links in Section 5 for both <code>corr-checkin-42</code> and <code>corr-med-02</code>.</li>
  <li>Run <code>node chay/swarch-4-3-event-driven-style/02-eda-topology-auditor.ts</code> to inspect all six violations detected in <code>chay/swarch-4-3-event-driven-style/eda-bad/</code>.</li>
  <li>Open <code>eda-bad/topology.json</code> and <code>eda-bad/handlers/bad-consumer.ts</code> (work on a temporary copy, or revert after testing): break the feedback loop by removing <code>relay-loop</code>, shorten the unmediated broker chain to <code>&lt;= 3</code> hops, restrict <code>safety.cert.verified.v1</code> to <code>["safety-service"]</code> with <code>requireSignature: true</code>, set <code>deadLetterTopic</code> and <code>maxRetries: 3</code> on <code>power-controller</code>, and add <code>eventId</code> deduplication plus <code>correlationId</code>/<code>causationId</code>/<code>traceparent</code> propagation in <code>handlers/bad-consumer.ts</code>. Re-run <code>02-eda-topology-auditor.ts</code> until it prints <code>verdict=PASS violations=0</code>.</li>
  <li>Restore any edited fixture files and run both CI gates: <code>node --test chay/swarch-4-3-event-driven-style/03-eda-fitness.test.ts</code> and <code>java chay/swarch-4-3-event-driven-style/04-JavaEdaTopologyGuard.java</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>01-broker-vs-mediator-runtime.ts</code> prints <code>leakedUnits=0</code> for the Mediator, <code>attendanceRowsForSE180123=1 powerRelayEvents=1</code>, <code>partitionOrderCheck</code> preserving <code>created -&gt; cancelled</code>, and <code>securityAclCheck accepted=false</code>; your repaired bad fixture achieves <code>verdict=PASS violations=0</code> in Demo 2; <code>03-eda-fitness.test.ts</code> finishes with <code>tests 3 / pass 3 / fail 0</code>; and Demo 4 in OpenJDK 21 flags all 6 rules on <code>eda-bad</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event-Driven Architecture (EDA)</span><span class="v">Distributed asynchronous architectural style where decoupled components communicate by producing and reacting to immutable facts (events) rather than synchronous blocking calls.</span></div>
  <div class="kv"><span class="k">Broker Topology</span><span class="v">EDA topology with no central coordinator: producers broadcast events to a lightweight broker and independent processors react in parallel or emit follow-up processing events.</span></div>
  <div class="kv"><span class="k">Mediator Topology</span><span class="v">EDA topology with a central Event Mediator that tracks workflow state, dispatches step commands over channels, monitors timeouts, and runs compensations on failure.</span></div>
  <div class="kv"><span class="k">Initiating vs. Processing Event</span><span class="v">The original trigger event entering the system (e.g., <code>lab.checked_in.v1</code>) versus a secondary event emitted by a downstream processor after finishing its work (<code>bench.power_enabled.v1</code>).</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue (DLQ)</span><span class="v">Dedicated side queue/topic where unprocessable poison-pill messages are shunted after bounded retries so healthy messages keep flowing unobstructed.</span></div>
  <div class="kv"><span class="k">Idempotent Consumer</span><span class="v">Consumer that produces the exact same state even if the same <code>eventId</code> is delivered multiple times under at-least-once broker semantics.</span></div>
  <div class="kv"><span class="k">Correlation ID &amp; Causation ID</span><span class="v">Tracing pair on every event envelope: <code>correlationId</code> groups all events of one business transaction, while <code>causationId</code> points to the exact parent event (or originating request/trigger ID for root events).</span></div>
  <div class="kv"><span class="k">Pinball Architecture</span><span class="v">Anti-pattern in uncoordinated Broker systems where events bounce across obscure chains or infinite cycles (<code>A → B → A</code>) with no visible workflow owner.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Event-Driven Architecture</strong> trades synchronous simplicity and global ACID transactions for high responsiveness, loose spatial/temporal coupling, burst absorption, and easy fan-out extensibility — keep simple CRUD reads synchronous.</li>
  <li><strong>Broker topology (no coordinator)</strong> maximizes decoupling and zero-code-change extensibility for independent fan-out (like LabFlow RFID check-in), but struggles with multi-step error recovery and can leak state or form infinite event cycles.</li>
  <li><strong>Mediator topology (central coordinator)</strong> restores workflow visibility, ordering, and deterministic compensating rollbacks (like LabFlow hazardous booking), at the cost of higher coupling at the mediator — scope each mediator to one workflow so it never becomes a God ESB.</li>
  <li>Production EDA requires five Day-1 guardrails: <strong>idempotent consumers</strong> (for at-least-once delivery), <strong>bounded retries + DLQ</strong> (for poison pills), <strong><code>correlationId</code> + <code>causationId</code> + W3C <code>traceparent</code></strong> (for causal observability), <strong>per-topic ACLs + signed envelopes</strong> (against event spoofing/replay), and <strong>CI topology fitness tests</strong> (blocking event cycles).</li>
  <li>Most real architectures are <strong>Hybrid</strong> (<code>ADR-0026</code>): synchronous HTTP for reads/CRUD, Broker for independent fan-out, and Mediator for rollback-sensitive multi-step workflows.</li>
  <li>In <strong>Chapter 8</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Lessons 8.1–8.5</a>) and <strong>Chapter 9</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lessons 9.2–9.6</a>), we dive deep into Fowler’s four meanings of event-driven, AsyncAPI event contracts, UI eventual consistency, Sagas, Transactional Outbox, CQRS, and workflow engines.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">What Do You Mean by "Event-Driven"? — Martin Fowler (2017)</span><span class="lc-sub">Essential architectural breakdown distinguishing four patterns — Event Notification, Event-Carried State Transfer, Event Sourcing, and CQRS — so teams share precise terms, and noting how pure Event Notification makes overall flows harder to see.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Cloud Design &amp; Event-Driven Patterns — Microsoft Azure Architecture Center</span><span class="lc-sub">Official catalog covering Choreography, Compensating Transaction, Publisher-Subscriber, Queue-Based Load Leveling, and Competing Consumers patterns.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox &amp; Saga Patterns — Chris Richardson (microservices.io)</span><span class="lc-sub">Authoritative reference for reliable event publishing without dual-write loss and coordinating multi-service compensations cleanly.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">Real-world postmortem explaining why splitting each destination integration into its own service and repository created heavy operational and dependency-maintenance overhead, leading Segment to consolidate.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Streams &amp; Pub/Sub)</span><span class="lc-sub">Official reference for Redis Streams consumer groups, acknowledgments, and Pub/Sub semantics — a pragmatic first broker for Node.js/TypeScript teams.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:sqlite, node:crypto, node:test)</span><span class="lc-sub">Reference for the built-in Node.js modules used to run our SQLite idempotency store, HMAC envelope verification, and CI fitness gates with zero external dependencies.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Các phong cách kiến trúc phân tán</span>
<h2>Kiến trúc hướng sự kiện như một phong cách: topology broker và mediator</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>, bạn đã thấy các lời gọi mạng đồng bộ xuyên nhiều dịch vụ phân tán đắt giá ra sao: tính sẵn sàng nhân chập tụt dần (<code>A^N</code>), độ trễ đuôi cộng dồn, và chỉ cần một dịch vụ phía sau chạy chậm là cả chuỗi request bị treo theo. <strong>Kiến trúc hướng sự kiện (Event-Driven Architecture — EDA)</strong> đảo ngược hoàn toàn mô hình giao tiếp đó. Thay vì gọi dịch vụ khác rồi giữ máy ngồi chờ nó làm xong, các thành phần tách rời nhau chỉ cần phát đi các <strong>sự kiện (event)</strong> — những sự thật bất biến về việc vừa xảy ra — và mỗi bên tự phản ứng bất đồng bộ theo nhịp riêng. Khi nhìn như một phong cách kiến trúc hoàn chỉnh (hệ thống hoá trong <em>Fundamentals of Software Architecture</em> của Richards &amp; Ford, 2020), EDA chia thành hai cấu trúc kết nối (<strong>topology</strong>) cốt lõi: <strong>Broker</strong> (không ai điều phối) và <strong>Mediator</strong> (có bộ điều phối trung tâm). Trong bài này, bạn sẽ nắm chắc khi nào chọn từng topology, chứng kiến tận mắt Broker làm rò rỉ kho thiết bị khi lỗi nửa chừng còn Mediator hoàn trả sạch sẽ ra sao, chặn thông điệp độc (poison pill), giao trùng, mất dấu truy vết và tấn công giả mạo sự kiện, viết <code>ADR-0026</code> cho LabFlow AI, và chạy tự động 6 luật kiểm tra kiến trúc (fitness function) bằng Node.js/TypeScript cùng OpenJDK 21.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Các kiểu kiến trúc</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 — Pub/Sub: bắn rồi quên, và cái giá của nó</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 — Chọn: Pub/Sub, Stream, list hay một broker thật</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1 — API bất đồng bộ: 202 Accepted, tài nguyên công việc và hỏi lại</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3 — Hợp đồng sự kiện: thiết kế payload, phiên bản và consumer idempotent</a>, và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 — Đi qua ranh giới: proxy, cơ sở dữ liệu, hàng đợi, worker</a>: khái niệm nhập môn về pub/sub vs hàng đợi, mẫu HTTP <code>202 Accepted</code>, thiết kế payload cơ bản và truyền mã tương quan. Bài này không giảng lại phần nền đó mà đi sâu vào <strong>Kiến trúc hướng sự kiện ở tầm phong cách phân tán: đối chiếu topology Broker và Mediator, đánh đổi về lỗi và bù trừ quy trình, khả năng quan sát nhân–quả, bảo mật topic và kiểm toán topology tự động trong CI</strong>.</p></div>

<h3>1. Từ hướng yêu cầu sang hướng sự kiện: tư duy bằng "sự thật đã xảy ra", không phải cuộc gọi chờ máy</h3>
<p>Hầu hết ứng dụng web bạn từng viết bằng Express hay Spring Boot đều theo kiểu <strong>hướng yêu cầu (Request-Driven)</strong>: trình duyệt gửi <code>POST /api/bookings</code>, controller gọi <code>inventoryService</code>, ngồi chờ, gọi tiếp <code>quotaService</code>, ngồi chờ, gọi tiếp <code>emailService</code>, ngồi chờ, rồi mới trả HTTP 201 về cho sinh viên. Hãy liên tưởng giao tiếp hướng yêu cầu giống như <strong>gọi điện thoại rồi giữ nguyên máy chờ đầu dây bên kia</strong> đi bộ ra kho kiểm đồ, ghi sổ, chạy sang phòng kế toán hỏi giờ thực hành rồi mới quay lại trả lời bạn. Nếu nhân viên kho mất 30 giây hoặc rớt sóng, bạn đứng bất động với chiếc điện thoại áp sát tai.</p>

<p>Giờ hãy đổi sang hình ảnh <strong>thanh kẹp phiếu gọi món trong bếp nhà hàng đông khách</strong>. Khi khách đặt món, thu ngân kẹp tờ phiếu lên thanh sắt rồi quay sang phục vụ ngay vị khách tiếp theo. Bếp nướng nhìn tờ phiếu là bắt đầu áp chảo bò; quầy pha chế cũng nhìn tờ phiếu đó để rót trà đá; máy in hoá đơn tự ghi doanh thu vào sổ kế toán. Không ai phải ngồi chờ quầy trà đá pha xong mới được bật bếp nướng. Bước chuyển tư duy đó — từ <em>cuộc gọi đồng bộ chờ máy</em> sang <em>phiếu sự kiện bất đồng bộ phát ra cho nhiều trạm độc lập tự phản ứng</em> — chính là linh hồn của <strong>Kiến trúc hướng sự kiện (Event-Driven Architecture)</strong>.</p>

<p>Trước khi so sánh hai topology, hãy tách rạch ròi ba cặp khái niệm người mới rất hay trộn lẫn:</p>
<ul>
  <li><strong>Lệnh (Command) khác Sự kiện (Event):</strong> Một <strong>Command</strong> là mệnh lệnh gửi đích danh tới <em>một bên nhận cụ thể</em> và bên nhận có quyền từ chối (ví dụ lệnh <code>ReserveEquipment</code> gửi tới <code>inventory-service</code>). Một <strong>Event</strong> là <em>sự thật bất biến ở thì quá khứ</em> thông báo một điều đã xảy ra rồi (ví dụ <code>lab.checked_in.v1</code> hay <code>inventory.reserved.v1</code>). Bạn có thể từ chối một lệnh, nhưng không thể "từ chối" lịch sử — bạn chỉ có thể phản ứng trước sự kiện hoặc phát ra một sự kiện bù trừ về sau.</li>
  <li><strong>Sự kiện khởi phát (Initiating Event) khác Sự kiện xử lý (Processing Event — Richards &amp; Ford, 2020):</strong> <strong>Initiating event</strong> là sự kiện gốc châm ngòi cho toàn bộ luồng bất đồng bộ (chẳng hạn sinh viên quẹt thẻ RFID vào phòng Lab A301: <code>lab.checked_in.v1</code>). <strong>Processing event</strong> là sự kiện thứ cấp do một bộ xử lý phía sau phát ra sau khi nó hoàn thành phần việc của mình (chẳng hạn <code>power-controller</code> bật điện bàn thí nghiệm xong liền phát <code>bench.power_enabled.v1</code> để đồng hồ đo điện bắt đầu ghi).</li>
  <li><strong>Tách rời không gian và thời gian (Spatial &amp; Temporal Decoupling):</strong> Trong EDA, bên phát (<strong>producer</strong>) không cần biết <em>ai</em> hay <em>bao nhiêu</em> bên nghe (<strong>consumer</strong>) đang lắng nghe (tách rời không gian), và bên nghe thậm chí không cần đang bật ngay mili-giây sự kiện được phát — một bộ trung chuyển bền vững (<strong>broker</strong>) sẽ giữ tin nhắn chờ bên nghe sống lại đọc bù (tách rời thời gian).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Event<br>Producers</span><span class="lz-v">Các điểm đầu vào (REST API, đầu đọc thẻ RFID, cảm biến IoT) xác thực thao tác, ghi nhận sự thật cục bộ rồi phát <strong>initiating event</strong> bọc phong bì có chữ ký (<code>eventId</code>, <code>correlationId</code>, <code>causationId</code>, <code>traceparent</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Event Broker<br>&amp; Channels</span><span class="lz-v">Hạ tầng truyền tin (Redis Streams, RabbitMQ, Apache Kafka, AWS SQS/EventBridge) chia thành <strong>topic</strong> (phát tán pub/sub cho nhiều bên nghe) hoặc <strong>queue</strong> (hàng đợi điểm-tới-điểm chia việc) kèm phân quyền ACL theo từng topic.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Event Mediator<br>(Tuỳ chọn)</span><span class="lz-v">CHỈ xuất hiện ở <strong>topology Mediator</strong>. Nhận sự kiện khởi phát của quy trình phức tạp, lưu trạng thái nhiều bước, gửi lệnh qua các kênh riêng, canh timeout và chủ động kích hoạt bù trừ khi có bước hỏng.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Event<br>Processors</span><span class="lz-v">Các dịch vụ xử lý sự kiện độc lập, tự nhân bản ngang được (<code>power-controller</code>, <code>attendance-service</code>, <code>inventory-processor</code>, <code>quota-processor</code>), tự giữ dữ liệu riêng, tự chống trùng (idempotent) và tuỳ chọn phát tiếp <strong>processing event</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. DLQ, Audit<br>&amp; Observability</span><span class="lz-v">Hàng đợi thư chết (<strong>Dead-Letter Queue — DLQ</strong>, <code>*.dlq</code>) cách ly thông điệp độc, bảng chống trùng <code>processed_events</code>, chỉ số trễ tiêu thụ (consumer lag) và nhật ký truy vết ghép <code>correlationId</code> + <code>causationId</code> xuyên các chặng bất đồng bộ.</span></div>
</div>

<h4>Đặt đánh đổi lên bàn ngay từ đầu: EDA được gì, mất gì, và khi nào KHÔNG dùng</h4>
<p>Giống mọi phong cách kiến trúc khác trong Chương 4, Kiến trúc hướng sự kiện là một sự đánh đổi, tuyệt đối không phải "bản nâng cấp mặc định":</p>
<ul>
  <li><strong>Được gì:</strong> <em>Phản hồi cực nhanh (responsiveness)</em> vì bên phát trả về ngay không chờ việc nặng phía sau; <em>co giãn và san phẳng đỉnh tải (elasticity &amp; load leveling)</em> khi broker hứng trọn đợt bão dữ liệu cảm biến IoT ngày thi thực hành để consumer rút dần theo tốc độ an toàn; <em>cô lập lỗi (fault isolation)</em> vì nếu <code>attendance-service</code> chết 2 phút thì <code>power-controller</code> vẫn bật điện bàn thí nghiệm bình thường rồi điểm danh tự chạy bù khi sống lại; và <em>mở rộng cực dễ (extensibility)</em> khi cắm thêm bên nghe mới mà không sửa một dòng code cũ nào.</li>
  <li><strong>Mất gì:</strong> <em>Mất giao dịch ACID toàn cục</em> (bạn phải sống chung với nhất quán cuối cùng — eventual consistency); <em>khôi phục lỗi phức tạp hơn</em> vì không còn ai giữ máy chờ mã 500; <em>quy trình nghiệp vụ bị tản mát, khó nhìn toàn cảnh</em>; <em>khó viết test tích hợp đầu-cuối hơn</em>; và <em>tốn chi phí vận hành broker</em> (theo dõi lag, retry, tương thích schema và dọn DLQ).</li>
  <li><strong>Khi nào KHÔNG dùng EDA:</strong> Đừng ép EDA vào những truy vấn đọc đồng bộ đơn giản (<em>"Phòng A301 lúc 14h còn trống không?"</em>), luồng đăng nhập/xác thực, hay các thao tác CRUD trên một bảng mà người dùng cần biết kết quả chắc chắn ngay lập tức. Nhét thêm broker vào những chỗ đó chỉ làm chậm tiến độ code, sinh lỗi giao diện khó chịu kiểu "bấm lưu xong F5 mới thấy", và tăng gấp ba thời gian gỡ lỗi mà chẳng mang lại lợi ích kiến trúc nào.</li>
</ul>

<h3>2. Topology Broker: không ai điều phối — ghép nối lỏng tối đa, kiểm soát quy trình tối thiểu</h3>
<p>Trong <strong>topology Broker</strong> (thường đi cùng kiểu phối hợp <strong>vũ đạo — choreography</strong>, sẽ phân tích sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Bài 8.2</a>), <strong>không có bất kỳ bộ điều phối trung tâm nào</strong>. Hãy liên tưởng đến một <strong>bảng tin khu phố</strong> (hoặc khu bếp tiệc cưới mở không có bếp trưởng cầm micro): hễ có sự việc đáng chú ý xảy ra, một bộ phận ghim tờ thông báo lên bộ trung chuyển nhẹ (broker). Mọi bộ xử lý nào quan tâm tới chủ đề đó sẽ tự động nhìn thấy, làm xong việc của riêng mình, rồi tuỳ chọn ghim thêm một tờ sự kiện mới lên bảng cho ai khác cần dùng.</p>

<p>Hãy xem một tình huống rất tự nhiên của <strong>LabFlow AI</strong> nơi topology Broker phát huy đúng sở trường: <strong>Quẹt thẻ RFID điểm danh vào bàn thí nghiệm</strong>. Khi sinh viên <code>SE180123</code> quẹt thẻ tại phòng <code>LAB-A301</code>, đầu đọc <code>door-scanner</code> chỉ phát đúng một sự kiện <code>lab.checked_in.v1</code> rồi xong việc. Hãy xem 4 bộ xử lý độc lập tự phản ứng mà không hề biết mặt nhau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">door-scanner → phát <code>lab.checked_in.v1</code></div><div class="lz-nsub">Sự kiện khởi phát được ghim lên broker nhẹ mang <code>eventId=evt-chk-1001</code> và <code>correlationId=corr-checkin-42</code>. Đầu đọc cửa không biết phía sau có bao nhiêu dịch vụ nghe.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">power-controller → phát tiếp <code>bench.power_enabled.v1</code></div><div class="lz-nsub">Đăng ký nghe <code>lab.checked_in.v1</code>, đóng rơ-le cấp điện 24V cho bàn <code>LAB-A301</code> (có chốt chống trùng <code>processed_events</code>), rồi phát sự kiện xử lý mang <code>causationId=evt-chk-1001</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">attendance-service &amp; telemetry-collector (phát tán song song)</div><div class="lz-nsub">Cùng nghe <code>lab.checked_in.v1</code> hoàn toàn độc lập: một bên ghi sổ điểm danh vào SQLite (có chốt chống trùng), bên kia mở luồng thu cảm biến điện áp/nhiệt độ IoT.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">energy-meter (cắm thêm mà KHÔNG sửa code cũ!)</div><div class="lz-nsub">Vài tuần sau đội khác muốn đo điện năng phòng lab: chỉ cần cắm <code>energy-meter</code> nghe <code>bench.power_enabled.v1</code>. Cả <code>door-scanner</code> lẫn <code>power-controller</code> không phải sửa hay deploy lại.</div></div></div>
</div>

<p><strong>Phân biệt Pub/Sub (Topic) với Queue (Competing Consumers) — và cách Consumer Group nối hai mô hình:</strong> Trên broker có hai dáng giao tin khác nhau. Với <strong>Publish–Subscribe (Topic)</strong>, mỗi dịch vụ đăng ký nhận một <em>bản sao riêng</em> của sự kiện — như trên, cả <code>power-controller</code>, <code>attendance-service</code> lẫn <code>telemetry-collector</code> đều nhận đủ <code>lab.checked_in.v1</code>. Với <strong>Queue (Hàng đợi điểm-tới-điểm / Competing Consumers)</strong>, nhiều worker dùng chung một hàng đợi sao cho <em>chỉ đúng một worker</em> nhận mỗi việc — ví dụ 3 bản sao <code>pdf-worker</code> cùng rút việc xuất báo cáo từ <code>report.generate.queue</code> để chia tải CPU. Trong <strong>Kafka</strong> và <strong>Redis Streams</strong>, khái niệm <strong>Consumer Group</strong> gộp cả hai làm một: <em>giữa</em> các consumer group khác nhau hoạt động như Pub/Sub (mỗi nhóm nhận đủ bản sao), còn <em>bên trong</em> cùng một consumer group các bản sao tranh nhận từng partition/mục tin như Competing Consumers để nhân bản ngang.</p>

<p><strong>Tình huống "Nếu… thì sao?": nếu bạn cố chạy một quy trình đặt thiết bị nhiều bước có ràng buộc chặt bằng Broker thuần thì sao?</strong> Giả sử LabFlow AI cũng đẩy luồng <strong>Đặt thiết bị điện áp cao</strong> lên Broker thuần: <code>booking-api</code> phát <code>booking.requested.v1</code> → <code>inventory-processor</code> giữ 1 máy hiện sóng <code>OSC-204</code> (kho tụt từ <code>5</code> xuống <code>4</code>) rồi phát <code>inventory.reserved.v1</code> → <code>quota-processor</code> kiểm tra hạn mức giờ lab của sinh viên <code>SE180999</code> và phát hiện bạn này chỉ còn <code>1</code> giờ thay vì <code>3</code> giờ yêu cầu! <code>quota-processor</code> ném lỗi <code>INSUFFICIENT_HOURS</code>, thử lại đủ 3 lần rồi sự kiện bị đẩy sang Dead-Letter Queue. Lúc này hãy tự hỏi: <strong>ai báo cho <code>inventory-processor</code> nhả chiếc máy <code>OSC-204</code> lại kho?</strong> Không ai cả! <code>booking-api</code> đã trả <code>202 Accepted</code> từ lâu, <code>inventory-processor</code> hoàn toàn không hay biết bước trừ quota đã hỏng, và <strong>1 máy hiện sóng bị rò rỉ vĩnh viễn trong kho</strong> (<code>stockBefore=5, stockAfterFailure=4, leakedUnits=1</code> — bạn sẽ thấy đúng con số rò rỉ này chạy thật ở Demo 1!). Nếu cố vá trong Broker thuần, bạn phải chế thêm cả chuỗi sự kiện đảo ngược (<code>quota.rejected.v1</code> → <code>inventory.released.v1</code> → <code>booking.failed.v1</code>), biến một quy trình 3 bước thành mạng nhện rối mù.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Kiến trúc bóng bàn" (Pinball Architecture) và vòng lặp sự kiện vô hạn trong topology Broker.</strong> Vì không ai giữ bản đồ quy trình tổng thể trong Broker thuần, qua vài sprint các nhóm cứ nối thêm listener vào topic có sẵn: <code>lab.checked_in</code> kéo theo <code>bench.power_enabled</code>, kéo theo <code>sensor.alert</code>, kéo theo <code>lighting.reset</code>, rồi sáu tháng sau một lập trình viên mới vô tình cho <code>lighting.reset</code> phát ngược lại <code>bench.power_enabled</code>. Ngay giây đầu tiên một sinh viên quẹt thẻ, sự kiện bật qua bật lại trong broker thành <strong>vòng lặp vô hạn (<code>A → B → C → A</code>)</strong>, ăn kịch CPU, tràn ổ đĩa log và đốt sạch tiền cloud chỉ trong vài phút. Hãy luôn đặt trần độ sâu chuỗi sự kiện không điều phối (quy ước minh hoạ: <code>&lt;= 3</code> chặng) và chạy bài kiểm phát hiện chu trình tự động trên bản khai topology ngay trong CI (Demo 2 &amp; Demo 4).</p></div>

<h3>3. Topology Mediator: có bộ điều phối trung tâm — đổi một chút ghép nối lấy quyền kiểm soát quy trình</h3>
<p>Khi một quy trình nghiệp vụ đòi hỏi <strong>đúng thứ tự bước, có rẽ nhánh điều kiện, cần biết đang dừng ở bước nào, hoặc bắt buộc hoàn trả khi hỏng nửa chừng</strong>, hãy chuyển sang <strong>topology Mediator</strong> (gắn liền với kiểu <strong>điều phối — orchestration</strong>). Hãy liên tưởng tới <strong>đài kiểm soát không lưu (Air Traffic Controller)</strong> ở sân bay Tân Sơn Nhất hoặc <strong>người điều phối tiệc cưới cầm danh sách kiểm tra (checklist)</strong>. Máy bay không thể tự đăng tin lên bảng thông báo chung rồi hy vọng không đâm nhau trên đường băng; đài kiểm soát theo dõi trạng thái từng chuyến bay, cấp lệnh tuần tự qua từng kênh radio riêng, phát hiện ngay lập tức nếu một chuyến phải huỷ cất cánh, và điều chỉnh chuyến tiếp theo an toàn.</p>

<p>Trong mô hình Mediator của Richards &amp; Ford (2020), sự kiện khởi phát đi vào hàng đợi đầu vào để một <strong>Bộ điều phối sự kiện (Event Mediator)</strong> tiếp nhận. Mediator nắm rõ đúng các bước của <em>quy trình đó</em>, lưu trạng thái thực thi bền vững (<code>STARTED</code> → <code>COMPLETED</code> hoặc <code>COMPENSATED</code>), gửi lệnh/sự kiện đích danh qua các <strong>kênh sự kiện (Event Channels)</strong> tới từng bộ xử lý chuyên trách, canh kết quả (hoặc timeout), và tự động phát lệnh bù trừ khi có bước thất bại. Hãy xem luồng Đặt thiết bị nguy hiểm của LabFlow AI an toàn hẳn lên khi có <code>HazardousBookingMediator</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 0 · Khởi phát</span><span class="lz-t">booking.requested.v1</span><span class="lz-d"><code>booking-api</code> gửi yêu cầu của sinh viên <code>SE180999</code> mượn <code>OSC-204</code> trong 3 giờ. Mediator ghi <code>workflow_runs.status = STARTED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 1 · An toàn</span><span class="lz-t">cmd.safety.verify.v1</span><span class="lz-d">Mediator kiểm chứng chỉ an toàn điện. Nếu chưa đạt, quy trình dừng gọn ở <code>REJECTED</code> mà chưa hề đụng vào kho hay hạn mức.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Giữ kho</span><span class="lz-t">cmd.inventory.reserve.v1</span><span class="lz-d">Mediator ra lệnh giữ <code>OSC-204</code> qua kênh kho (tồn kho <code>4 → 3</code>) và ghi <code>causationId</code> nối thẳng về Bước 1.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Hạn mức</span><span class="lz-t">cmd.quota.deduct.v1</span><span class="lz-d">Bước trừ giờ lab thất bại (<code>have=1 &lt; need=3</code>). Mediator nhận biết lỗi ngay lập tức và biết chắc Bước 2 đã chạy thành công trước đó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Bù trừ</span><span class="lz-t">cmd.inventory.release.v1</span><span class="lz-d">Mediator lập tức gửi lệnh bù trừ trả <code>OSC-204</code> về kho (tồn kho hồi lại <code>3 → 4</code>, <code>leakedUnits=0</code>) và chốt trạng thái <code>COMPENSATED</code>.</span></div>
</div>

<p><strong>Chốt rõ cách đặt tên (Event khác Command trong Mediator):</strong> Hãy để ý sự kiện mở đầu <code>booking.requested.v1</code> mang <em>thì quá khứ</em> (sự kiện khởi phát, gắn mã <code>evt-med-…</code>), còn các bước 1–4 mang tiền tố mệnh lệnh <code>cmd.*</code> (<code>cmd.safety.verify.v1</code>, <code>cmd.inventory.reserve.v1</code>, <code>cmd.quota.deduct.v1</code>, <code>cmd.inventory.release.v1</code>, gắn mã <code>cmd-med-…</code> trên các kênh riêng <code>channel=cmd.*</code>). Điều này khớp tuyệt đối với Mục 1: Mediator gửi <strong>command (mệnh lệnh)</strong> qua kênh điểm-tới-điểm tới đúng processor phụ trách, còn trong hệ Mediator phân tán đầy đủ mỗi processor sẽ trả lại một <strong>event kết quả ở thì quá khứ</strong> (như <code>inventory.reserved.v1</code> hay <code>quota.rejected.v1</code>) để Mediator quyết định bước tiếp theo.</p>

<p>Vì cả hai topology đều nằm trong cùng phong cách Hướng sự kiện, kiến trúc sư không bao giờ tranh cãi kiểu "Broker tốt hơn hay Mediator tốt hơn cho cả công ty" — mà chấm điểm <strong>theo từng quy trình cụ thể</strong> dựa trên bảng đối chiếu sau:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí kiến trúc</th>
    <th>Topology Broker (Không ai điều phối)</th>
    <th>Topology Mediator (Có bộ điều phối)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Chủ sở hữu quy trình</strong></td>
    <td>Không có — quy trình hình thành ngầm từ chuỗi listener tự nối nhau.</td>
    <td><strong>Event Mediator</strong> tường minh nắm trình tự bước, trạng thái và timeout.</td>
  </tr>
  <tr>
    <td><strong>Độ ghép nối (Coupling)</strong></td>
    <td>Thấp nhất có thể — bên phát hoàn toàn không biết bên nghe.</td>
    <td>Cao hơn — Mediator biết thứ tự bước và kênh của các processor (nhưng các processor vẫn tách rời nhau).</td>
  </tr>
  <tr>
    <td><strong>Tốc độ phản hồi &amp; Co giãn</strong></td>
    <td>Cao nhất — phát tán bất đồng bộ thuần tuý, không có điểm nghẽn trạng thái trung tâm.</td>
    <td>Khá đến Cao — kho lưu trạng thái và chặng qua Mediator có thể thành cổ chai nếu gom quá nhiều luồng vào một chỗ.</td>
  </tr>
  <tr>
    <td><strong>Khả năng nhìn toàn cảnh quy trình</strong></td>
    <td>Thấp — phải ghép log và cây truy vết từ nhiều dịch vụ mới lần ra dòng chảy.</td>
    <td>Cao — chỉ cần một câu truy vấn bảng <code>workflow_runs</code> là biết ngay đơn đặt đang ở bước nào.</td>
  </tr>
  <tr>
    <td><strong>Xử lý lỗi &amp; Bù trừ</strong></td>
    <td>Khó — lỗi nửa chừng dễ bỏ sót dữ liệu mồ côi nếu không vẽ mạng lưới sự kiện hoàn trả phức tạp.</td>
    <td>Mạnh — Mediator thấy lỗi trực tiếp và phát lệnh bù trừ tất định (nền tảng của Saga điều phối ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>).</td>
  </tr>
  <tr>
    <td><strong>Cắm thêm bên nghe phát tán mới</strong></td>
    <td>Cực dễ — chỉ cần subscribe vào topic có sẵn, không đụng producer hay dịch vụ ngang hàng.</td>
    <td>Phải cập nhật định nghĩa quy trình trong Mediator nếu muốn thêm bước/kênh mới.</td>
  </tr>
  <tr>
    <td><strong>Rủi ro điểm chết đơn (SPOF)</strong></td>
    <td>Chỉ nằm ở cụm Broker (không có bộ điều phối nghiệp vụ trung tâm).</td>
    <td>Cụm Broker <em>cộng thêm</em> dịch vụ Mediator (cần chạy nhiều bản sao phi trạng thái kèm CSDL lưu trạng thái bền vững).</td>
  </tr>
  <tr>
    <td><strong>Chỗ khớp nhất trên LabFlow AI</strong></td>
    <td>Quẹt thẻ điểm danh phát tán, thu dữ liệu cảm biến IoT, cập nhật thống kê, gửi email/thông báo đẩy.</td>
    <td>Đặt thiết bị điện áp cao (an toàn → kho → quota + hoàn kho), chuỗi duyệt phòng lab nhiều cấp.</td>
  </tr>
  <tr>
    <td><strong>Công cụ triển khai tiêu biểu</strong></td>
    <td>Redis Streams, RabbitMQ fanout/topic exchange, Apache Kafka, AWS EventBridge/SNS.</td>
    <td>Dịch vụ Mediator viết bằng Node/Spring Boot + bảng trạng thái PostgreSQL, Apache Camel, AWS Step Functions, hoặc workflow engine như Temporal/Camunda (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-6-workflow-engine">Bài 9.6</a>).</td>
  </tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mediator Chúa tể" (God Mediator — tự tay dựng lại ESB trá hình).</strong> Khi thấy Mediator xử lý lỗi quá gọn, nhiều đội nổi hứng gom <em>mọi</em> quy trình của cả công ty vào đúng một dịch vụ Mediator khổng lồ, rồi nhét luôn logic tính tiền, truy vấn SQL và luật kiểm tra nghiệp vụ vào trong nó. Chỉ sau một năm, bạn đã tái sinh đúng anti-pattern Enterprise Service Bus (ESB) cồng kềnh mà <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a> cảnh báo: mọi đội tranh nhau sửa chung một repo Mediator, sửa một dòng quy tắc nhỏ có nguy cơ làm sập cả luồng đặt phòng. Hãy tách thành <strong>nhiều Mediator theo từng miền quy trình</strong> (ví dụ riêng <code>HazardousBookingMediator</code>) và giữ toàn bộ luật nghiệp vụ nằm trong các Event Processor — Mediator chỉ nên biết <em>thứ tự bước, trạng thái quy trình, timeout và lệnh bù trừ tương ứng</em>.</p></div>

<p><strong>Thực tế ngoài đời đa số là mô hình Lai (Hybrid EDA):</strong> Bạn không hề bị ép chọn duy nhất một topology cho cả hệ thống. Các hệ thống chín muồi kết hợp cả hai rất mượt: dùng <strong>Mediator</strong> điều phối các bước đặt lịch/thanh toán cần hoàn trả chắc chắn, rồi sau khi xong, chính Mediator phát một sự kiện kết quả (<code>booking.confirmed.v1</code>) lên <strong>Broker</strong> để các dịch vụ gửi email, thống kê, kiểm toán tự do phát tán mà không làm phình Mediator.</p>

<h3>4. Lỗi, khả năng quan sát, góc kẻ xấu và bằng chứng thực tế (cùng ranh giới đi sâu ở Chương 8)</h3>

<h4>4.1 Năm kiểu hỏng kinh điển mọi đội mới làm EDA đều dính</h4>
<p>Trong REST API đồng bộ, hỏng là thấy ngay stack trace và mã HTTP 500. Trong Kiến trúc hướng sự kiện, lỗi xảy ra <em>âm thầm ở hậu trường</em>, nhiều khi sau lúc sinh viên đã đóng trình duyệt cả chục phút. Mọi kiến trúc sư chọn EDA phải chặn trước 5 kiểu hỏng cấu trúc ngay từ ngày đầu:</p>
<ol>
  <li><strong>Lỗi bán phần âm thầm &amp; dữ liệu mồ côi:</strong> Processor A làm xong, Processor B chết, không ai báo cho A hoàn trả (chứng kiến tận mắt ở Demo 1 Mục 2). <em>Cách chặn:</em> dùng Mediator có hành động bù trừ tường minh cho quy trình mang bất biến dữ liệu.</li>
  <li><strong>Giao ít nhất một lần (At-Least-Once), sự kiện bị lặp &amp; ngộ nhận "exactly-once":</strong> Mọi broker thực tế (Kafka, RabbitMQ, SQS, nhóm consumer của Redis Streams) đều mặc định giao <strong>ít nhất một lần</strong> — nếu worker xử lý xong rồi sập đúng trước khi gửi <code>ACK</code>, broker sẽ gửi lại y hệt sự kiện đó lần hai. Không có chốt chặn là sinh viên bị chấm công hai lần, bàn thí nghiệm bị bật lại hoặc bị trừ giờ lab hai lần! Người mới rất dễ tin chế độ <strong>"exactly-once" (EOS)</strong> của Kafka là hết trùng hoàn toàn: thực tế, exactly-once của Kafka (nhờ idempotent producer + Kafka transaction) chỉ đúng <em>trong phạm vi nội bộ Kafka</em> (đọc–xử lý–ghi nguyên tử từ topic Kafka này sang topic Kafka khác). Ngay khi consumer ghi ra CSDL ngoài (PostgreSQL, SQLite) hoặc gọi API ngoài (email, thanh toán, rơ-le phần cứng), trùng lặp vẫn có thể lọt qua ranh giới đó — nên mọi consumer ghi dữ liệu hay phát tiếp (relay) đều bắt buộc phải <strong>luỹ đẳng (idempotent)</strong> bằng ràng buộc khoá chính/duy nhất <code>(consumer, event_id)</code> trong bảng <code>processed_events</code> nằm cùng một giao dịch CSDL với thay đổi trạng thái (chạy thật ở Demo 1 Mục 4 và đào sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>).</li>
  <li><strong>Thông điệp độc (Poison Pill) làm tắc cả hàng đợi:</strong> Hãy hình dung <strong>một kiện hàng méo mó bị kẹt trên băng chuyền hành lý sân bay</strong>. Nếu robot phân loại cứ gặp kiện đó là sập rồi hệ thống lại ném kiện đó lên đầu băng chuyền, robot sẽ kẹt vào vòng lặp chết vô tận khiến hàng trăm vali bình thường phía sau đứng im hết. <em>Cách chặn:</em> kiểm tra schema chặt ngay cửa vào consumer, đặt <strong>số lần thử lại hữu hạn (bounded retries)</strong> (ví dụ <code>maxRetries = 3</code> kèm lùi dần theo hàm mũ), hết lượt thì đẩy sang <strong>Hàng đợi thư chết (Dead-Letter Queue — <code>*.dlq</code>)</strong> để các sự kiện khoẻ mạnh phía sau vẫn chạy trơn tru (Demo 1 Mục 4).</li>
  <li><strong>Sự kiện đến lệch thứ tự &amp; tụt nhịp tiêu thụ (Consumer Lag / Backpressure):</strong> Khi chạy nhiều partition hoặc nhiều bản sao worker, sự kiện <code>booking.cancelled.v1</code> đôi khi tới sớm hơn <code>booking.created.v1</code> 20 mili-giây. Song song đó, nếu một consumer chạy chậm (như xuất PDF) không theo kịp bão IoT, hàng đợi phình to tới lúc đầy RAM/đĩa broker. <em>Cách chặn:</em> định tuyến các sự kiện cùng thực thể bằng <strong>khoá phân vùng (partition key)</strong> cố định như <code>bookingId</code> để mọi sự kiện của cùng một đơn đặt luôn rơi vào đúng một partition theo thứ tự FIFO (chạy kiểm chứng thật ở dòng <code>partitionOrderCheck</code> trong Demo 1 Mục 4), gắn số phiên bản tăng dần cho thực thể, và giám sát sát chỉ số <strong>consumer lag</strong> (đào sâu về thứ tự, rebalance và phát lại ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-5-loi-su-kien">Bài 8.5</a>).</li>
  <li><strong>Sự cố ghi kép (Dual-Write Crash):</strong> Nếu dịch vụ ghi xong vào PostgreSQL rồi dòng tiếp theo gọi <code>broker.publish()</code>, chỉ cần tiến trình sập hoặc mạng chập chờn đúng giữa hai dòng đó là CSDL đã đổi nhưng <em>không hề có sự kiện nào bay ra ngoài</em> (giải quyết dứt điểm bằng <strong>Transactional Outbox</strong> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>; xem thêm bài sắp ra mắt <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Distributed Systems 8.4</a>).</li>
</ol>

<h4>4.2 Khả năng quan sát xuyên chặng bất đồng bộ: correlationId vs causationId</h4>
<p>Khi lời gọi đồng bộ lỗi, bạn mở một stack trace là thấy từ trên xuống dưới. Khi một sự kiện nhảy qua 4 topic và 6 consumer, không còn call stack nào cả — mỗi consumer chạy trên một tiến trình và khung thời gian riêng. Nếu không nhét siêu dữ liệu truy vết vào từng phong bì sự kiện, gỡ lỗi EDA chẳng khác nào mò kim đáy biển. Hãy liên tưởng việc truy vết sự kiện như <strong>bảng ghim dây đỏ phá án của thám tử (hoặc cây gia phả)</strong>, bắt buộc có 3 nhóm trường trên mọi phong bì:</p>
<ul>
  <li><strong><code>correlationId</code> (kèm W3C <code>traceparent</code>):</strong> Là <em>họ của cả gia đình</em> — giữ nguyên trên mọi sự kiện sinh ra từ cùng một thao tác gốc của người dùng (ví dụ <code>corr-med-02</code>). Gõ một mã <code>correlationId</code> vào công cụ log là lôi ra đủ mọi chặng xuyên Broker và Mediator theo đúng thứ tự thời gian.</li>
  <li><strong><code>causationId</code> (mã nguyên nhân trực tiếp):</strong> Là <em>mã của đúng người cha sinh ra sự kiện này</em> — tức <code>eventId</code> ngay trước đó. Riêng với <strong>sự kiện khởi phát gốc (initiating event)</strong> chưa có sự kiện cha nào trước đó, <code>causationId</code> trỏ về mã yêu cầu hoặc lần kích hoạt gốc (chẳng hạn <code>req-rfid-scan-42</code> cho lần quẹt thẻ hay <code>req-RUN-02</code> cho yêu cầu đặt lịch ở Demo 1); từ đó trở đi mọi sự kiện xử lý hay lệnh tiếp theo đều gán <code>causationId = incoming.eventId</code>. Trong khi <code>correlationId</code> chỉ cho biết nhóm 10 sự kiện thuộc cùng một giao dịch, <code>causationId</code> dựng lại chính xác cây quan hệ cha → con để bạn chỉ mặt gọi tên đúng dịch vụ nào đã châm ngòi cho đợt phát tán bất thường hoặc vòng lặp.</li>
  <li><strong><code>eventId</code> + <code>schemaVersion</code> + <code>producer</code>:</strong> Mã định danh duy nhất toàn cục để chống trùng, phiên bản schema để tiến hoá an toàn, và tên bên phát để kiểm soát phân quyền ACL.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1 · Bảo mật</span><span class="lz-t">Kiểm ACL &amp; HMAC</span><span class="lz-d">Broker đối chiếu bên phát có nằm trong danh sách được phép của topic không và xác thực chữ ký HMAC-SHA256 trước khi nhận tin.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2 · Schema</span><span class="lz-t">Kiểm khuôn dữ liệu</span><span class="lz-d">Consumer kiểm tra kiểu dữ liệu và trường bắt buộc. Thông điệp độc méo mó bị chặn ngay thay vì làm hỏng CSDL cục bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3 · An toàn</span><span class="lz-t">Chốt chống trùng</span><span class="lz-d">Tra bảng <code>processed_events(consumer, event_id)</code>. Tin giao lặp trả về <code>DUPLICATE_IGNORED</code> gọn gàng, không gây tác dụng phụ.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4 · Hồi phục</span><span class="lz-t">Retry giới hạn → DLQ</span><span class="lz-d">Lỗi tạm thời thử lại tối đa <code>maxRetries</code> lượt; tin độc cạn lượt bị đẩy sang <code>*.dlq</code> kèm cảnh báo cho người trực ca.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 5 · Truy vết</span><span class="lz-t">Nối chuỗi nhân–quả</span><span class="lz-d">Sự kiện khởi phát gốc trỏ <code>causationId</code> về mã yêu cầu/lần quẹt thẻ gốc; mọi sự kiện hay lệnh phát tiếp giữ nguyên <code>correlationId</code> + W3C <code>traceparent</code> và gán <code>causationId = incoming.eventId</code>.</span></div>
</div>

<h4>4.3 Góc kẻ xấu — Giả mạo chủ đề (Topic Spoofing), bơm sự kiện trái phép và tấn công phát lại (Replay)</h4>
<p>Rất nhiều đội bảo vệ API công khai rất kỹ bằng JWT và kiểm tra vai trò, nhưng lại bỏ trống hoàn toàn broker nội bộ: bất kỳ container nào trong mạng Docker hoặc VPC đều được quyền publish vào mọi topic. <strong>Kẻ xấu lợi dụng điều này thế nào?</strong> Giả sử một dịch vụ phụ ít quyền trên LabFlow — chẳng hạn <code>campus-weather-adapter</code> — dính lỗi SSRF hoặc bị nhiễm một gói npm độc. Nếu broker không bật danh sách phân quyền theo topic (per-topic ACL) và chữ ký phong bì, kẻ tấn công chỉ việc bơm thẳng một sự kiện giả mạo <code>safety.cert.verified.v1</code> với nội dung <code>{"studentId": "SE180999", "certified": true}</code> lên bus — vượt qua hoàn toàn bài thi an toàn để mở khoá bàn thí nghiệm điện áp cao! Hoặc nếu đường truyền broker không mã hoá, kẻ nghe lén bắt lại gói <code>door.unlock.requested.v1</code> cũ rồi <strong>phát lại (replay)</strong> nhiều giờ sau khi ca thực hành đã hết.</p>
<p><strong>Cách phòng thủ:</strong> coi mỗi topic là một ranh giới bảo mật thật sự: (1) áp <strong>per-topic ACL tối thiểu quyền</strong> (chỉ <code>safety-service</code> được publish lên <code>safety.cert.verified.v1</code>; <code>campus-weather-adapter</code> bị chặn lập tức — chạy thật ở Demo 1 trả <code>ACL_DENIED</code>), (2) bảo vệ sự kiện nhạy cảm bằng <strong>TLS + chữ ký HMAC-SHA256</strong> trên phong bì (sửa payload lập tức dính <code>INVALID_SIGNATURE</code>), (3) kiểm hạn tươi <code>timestampMs</code> cộng cửa sổ chống trùng <code>eventId</code> để vô hiệu hoá tấn công phát lại, và (4) cách ly tuyệt đối môi trường dev/test để sự kiện thử nghiệm không bao giờ chạm vào broker production.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Bắn rồi quên (Fire-and-Forget) mà không có DLQ, chống trùng hay mã nhân–quả."</strong> Viết một tính năng hướng sự kiện bằng dòng <code>broker.publish(payload)</code> trần trụi và listener trống trơn chạy cực mượt trong 5 phút demo trước hội đồng — rồi sụp đổ âm thầm khi chạy thật. Gói tin IoT lỗi đầu tiên làm tắc cứng cả hàng đợi (thiếu DLQ), lần khởi động lại worker đầu tiên trừ giờ lab của sinh viên hai lần (thiếu idempotency), và khi thầy phụ trách hỏi <em>"vì sao bàn số 4 tự ngắt điện lúc 14h12?"</em>, log của bạn chỉ toàn những dòng rời rạc không có <code>correlationId</code> lẫn <code>causationId</code>. Hãy xem DLQ, chống trùng và header truy vết là <strong>tiêu chuẩn bắt buộc từ Ngày 1</strong>, khoá cứng tự động trong CI (Demo 2 &amp; Demo 3).</p></div>

<h4>4.4 Bằng chứng thật ngoài ngành &amp; góc nhìn thực tế từ cuongthai.com</h4>
<ul>
  <li><strong>Martin Fowler — <em>"What do you mean by ‘Event-Driven’?"</em> (2017, martinfowler.com):</strong> Bài viết nền tảng này của Fowler tập trung tách bạch 4 mô hình khác hẳn nhau hay bị gọi gộp chung là "hướng sự kiện" — <em>Event Notification</em>, <em>Event-Carried State Transfer</em>, <em>Event Sourcing</em> và <em>CQRS</em> — để cả đội khỏi hiểu nhầm nhau khi thảo luận (sẽ đào sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Bài 8.1</a>). Trong phần bàn về <em>Event Notification</em>, ông chỉ ra một điểm đánh đổi quan trọng: vì không có chỗ nào viết rõ toàn bộ trình tự, luồng nghiệp vụ tổng thể trở nên khó nhìn thấy. <strong>Kết luận của bài học này</strong> (khi ghép nhận xét đó với mô hình Broker vs Mediator của Richards &amp; Ford): hễ quy trình cần tầm nhìn rõ ràng và hoàn trả chắc chắn, hãy chọn một bộ điều phối tường minh (Mediator) thay vì để logic cốt lõi chìm trong chuỗi thông báo pub/sub rời rạc.</li>
  <li><strong>Segment Engineering — <em>"Goodbye Microservices"</em> (2018, blog kỹ thuật chính thức của Segment):</strong> Như đội kỹ thuật Segment chia sẻ, việc tách mỗi tích hợp đích (destination) thành một dịch vụ/repo riêng lẻ kéo theo chi phí vận hành, kiểm thử và bảo trì thư viện phụ thuộc quá lớn, buộc họ phải gom lại về một dịch vụ hợp nhất. Bài học kiến trúc rút ra cho EDA cũng tương tự: <strong>mỗi dịch vụ, topic và luồng tiêu thụ tách thêm đều đi kèm chi phí vận hành và bảo trì dài hạn</strong> — hãy giữ topology gọn nhất có thể.</li>
</ul>

<div class="note-ct"><p><strong>Soi vào thực tế vận hành của chính cuongthai.com:</strong> Ngay cả trên hạ tầng gọn gàng 1 VPS 6 GB RAM (Cloudflare → <code>nginx</code> → Docker Compose gồm Next.js, Express/TypeScript, PostgreSQL, Redis), tư duy bất đồng bộ và kiểu Mediator vẫn xuất hiện vì những lý do vận hành rất thật — không phải chạy theo trào lưu:</p>
<ul>
  <li><strong>Giới hạn cắt request ~100–125 giây của Cloudflare (lỗi HTTP 524):</strong> Mọi tác vụ AI chạy lâu trên cuongthai.com đều không thể giữ một request HTTP chờ đồng bộ trên dây; bắt buộc phải đẩy sang đường bất đồng bộ (stream hoặc chạy nền).</li>
  <li><strong>Cơ chế lease &amp; bộ quét 60 giây của CT Work (một dạng Mediator/giám sát nhẹ ngoài đời thật):</strong> Trong CT Work (công cụ quản lý dự án của cuongthai.com), các agent AI nhận việc theo cơ chế <strong>thuê có hạn (lease)</strong> và phải gửi nhịp tim (<strong>heartbeat</strong>). Một bộ quét chạy đều mỗi <strong>60 giây</strong>: hễ agent chết âm thầm làm lease hết hạn, bộ quét lập tức gắn cờ <code>Blocked</code> và báo cho người phụ trách. Hãy để ý bản chất kiến trúc ở đây: trong hệ bất đồng bộ, worker có thể tắt ngấm không lời trăn trối — không có bộ điều phối/giám sát canh timeout thì công việc sẽ treo trạng thái "đang làm" mãi mãi.</li>
  <li><strong>Bài học sự cố 10/10/2026 cho các consumer sự kiện:</strong> Khi chạy dev/test ở máy cá nhân với khoá production thật vào ngày 10/10/2026, 98 tệp rác đã lọt lên bucket R2 production và một lượt chạy tự động đã bắn hàng loạt email báo cáo thật tới địa chỉ giả gây hàng chục thư trả về. Trong Kiến trúc hướng sự kiện, phạm vi ảnh hưởng của lỗi nhầm khoá môi trường còn lan nhanh hơn nữa: chỉ cần 1 sự kiện test bay nhầm vào broker production là nó phát tán đồng loạt tới mọi consumer gửi email, webhook và điều khiển phần cứng thật. Luôn cài sẵn chốt "hộp cát" (sandbox) tự bật cho mọi môi trường không phải production!</li>
</ul></div>

<h4>4.5 Bài 4.3 dừng ở đâu — và Chương 8, Chương 9 sẽ đi sâu những gì?</h4>
<p>Bài này dạy Kiến trúc hướng sự kiện <strong>dưới góc độ một phong cách phân tán</strong> để bạn có đủ cơ sở so sánh công bằng với Service-Based (4.1), Microservices (4.2) và Space-Based/Serverless (4.4) khi chốt phong cách ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>. Các kỹ thuật chiến thuật chuyên sâu được dành trọn cho Chương 8 và Chương 9 để bạn học chắc từng lớp mà không bị ngợp:</p>

<table>
<thead>
  <tr>
    <th>Chủ đề mới chạm nhẹ ở đây</th>
    <th>Bài đi sâu chuyên biệt</th>
    <th>Bạn sẽ học và tự tay dựng gì ở đó</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td>Bốn nghĩa khác nhau của chữ "event-driven"</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Bài 8.1</a></td>
    <td>Bốn mô hình trong bài kinh điển của Martin Fowler (2017): Event Notification, Event-Carried State Transfer, Event Sourcing và CQRS — để cả đội không hiểu nhầm nhau khi họp thiết kế.</td>
  </tr>
  <tr>
    <td>Broker vs Mediator ở mức thiết kế quy trình sâu</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Bài 8.2</a></td>
    <td>Đánh đổi chi tiết giữa Vũ đạo (Choreography) và Điều phối (Orchestration) trên quy trình nghiệp vụ nhiều bước.</td>
  </tr>
  <tr>
    <td>Schema sự kiện &amp; tương thích ngược</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Bài 8.3</a></td>
    <td>Coi sự kiện là API công khai, quy tắc tiến hoá phiên bản và viết tài liệu hợp đồng bằng AsyncAPI.</td>
  </tr>
  <tr>
    <td>Sống chung với nhất quán cuối cùng trên giao diện</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-4-nhat-quan-cuoi">Bài 8.4</a></td>
    <td>Mẫu đọc ngay sau khi ghi (read-your-own-writes), trạng thái "Đang xử lý…" trên UI và cách thống nhất kỳ vọng với nghiệp vụ.</td>
  </tr>
  <tr>
    <td>Xử lý lỗi sâu: thông điệp độc, thứ tự &amp; phát lại</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-8-5-loi-su-kien">Bài 8.5</a></td>
    <td>Quy trình phát lại DLQ an toàn, đảm bảo thứ tự theo partition và dựng lại trạng thái từ log (cùng các bài sắp ra mắt <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Kafka 4.4</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Background Jobs 6.3</a>).</td>
  </tr>
  <tr>
    <td>Nhất quán đa dịch vụ: Saga, Outbox, CQRS, Workflow Engine</td>
    <td><a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2–9.6</a></td>
    <td>Thiết kế Saga có bù trừ (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2</a>), Transactional Outbox &amp; Inbox (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3</a>), mô hình đọc CQRS (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">9.4</a>), Event Sourcing (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">9.5</a>) và Temporal/Camunda (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-6-workflow-engine">9.6</a>).</td>
  </tr>
</tbody>
</table>

<h4>4.6 Bản ghi quyết định kiến trúc cho LabFlow AI: ADR-0026</h4>
<p>Nối tiếp trực tiếp từ <code>ADR-0024</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a>) và <code>ADR-0025</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>), kiến trúc sư chốt rõ chính sách lai cho các luồng bất đồng bộ của LabFlow AI. Mẫu đầy đủ lưu tại <code>chay/swarch-4-3-event-driven-style/ADR-0026-event-driven-topology.md</code>:</p>

<pre><code class="language-text"># ADR-0026: Hybrid Event-Driven Topology for LabFlow AI (Broker for IoT/Notifications, Mediator for Multi-Step Bookings)

- Status: Accepted (Builds on ADR-0024 Service-Based Stage 2 and ADR-0025 Microservices Readiness Gate)
- Context:
  1. High-fan-out reactions (RFID check-in -&gt; power, attendance, telemetry, energy meter)
     need loose coupling and zero-change extensibility.
  2. Multi-step hazardous equipment booking (safety -&gt; inventory -&gt; quota) requires strict
     ordering and deterministic rollback if quota fails after inventory is reserved.
  3. Fast CRUD reads must stay synchronous HTTP; long-running AI jobs must run asynchronously
     to avoid Cloudflare ~100-125s HTTP 524 timeouts.

- Decision:
  1. Use Broker topology ONLY for independent fan-out notifications, telemetry, and analytics.
     Cap unmediated broker chains at &lt;= 3 hops (illustrative CI rule).
  2. Use Mediator topology for multi-step workflows needing state tracking or compensations.
  3. Keep synchronous HTTP request-response for reads and single-aggregate CRUD commands.
  4. Mandatory CI EDA guardrails on every PR:
     - Envelope carries eventId, correlationId, causationId, traceparent, producer ACL/HMAC.
     - Every mutating or relaying consumer enforces processed_events PK (consumer, event_id) idempotency.
     - Every subscription defines maxRetries &gt; 0 and a dedicated *.dlq topic.
     - Static fitness check blocks event cycles (A -&gt; B -&gt; A).

- Revisit triggers (illustrative):
  - Evaluate Temporal/Camunda (Lesson 9.6) if long-running human-approval workflows exceed ~5.
  - Enforce Transactional Outbox/Inbox (Lesson 9.3) as soon as DB-commit/publish dual-writes occur.</code></pre>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js/TypeScript + OpenJDK 21 + Bên Spring Boot)</h3>
<p>Mọi khái niệm ở trên đều chạy thật ngay trên máy bạn mà không cần cài thêm broker ngoài, nhờ các module dựng sẵn của Node (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:test</code>) nằm trong thư mục <code>chay/swarch-4-3-event-driven-style/</code>. Toàn bộ output dưới đây được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</strong>) — thời gian tính bằng mili-giây trên máy bạn sẽ khác. Nếu bạn đang dùng <strong>Node 22 LTS</strong>, tệp <code>.ts</code> chạy thẳng không cần cờ từ bản Node 22.18+ (hoặc 23.6+); với bản Node 22 cũ hơn, thêm cờ <code>--experimental-strip-types</code>. Module <code>node:sqlite</code> chạy mặc định không cần cờ từ Node 22.13+.</p>

<h4>Demo 1: Broker phát tán &amp; rò rỉ kho vs Mediator bù trừ, chống trùng, DLQ, bảo mật và cây truy vết</h4>
<p>Tệp <code>01-broker-vs-mediator-runtime.ts</code> tự tạo mới tệp SQLite <code>chay/swarch-4-3-event-driven-style/data/eda-labflow.sqlite</code> và chạy liền 5 thí nghiệm thực chiến: (1) Broker phát tán quẹt thẻ RFID kèm cắm nóng <code>energy-meter</code>, (2) bẫy Broker rò rỉ kho thiết bị khi bước trừ quota hỏng, (3) Mediator điều phối đặt thiết bị tự động bắn lệnh bù trừ <code>cmd.inventory.release.v1</code>, (4) chống trùng khi giao lặp cho <em>tất cả</em> consumer ghi/relay (<code>power-controller</code>, <code>attendance-service</code>, <code>telemetry-collector</code>, <code>energy-meter</code>), cô lập thông điệp độc sang DLQ, chặn 2 lớp giả mạo ACL/HMAC, và giữ thứ tự theo partition key <code>bookingId</code>, và (5) truy vấn bảng <code>event_audit</code> trong SQLite in ra cây <code>correlationId</code> + <code>causationId</code>. Gõ lệnh chạy:</p>

<pre><code class="language-bash">node chay/swarch-4-3-event-driven-style/01-broker-vs-mediator-runtime.ts</code></pre>

<div class="out">=== 1. BROKER TOPOLOGY (NO COORDINATOR): LAB CHECK-IN FAN-OUT ===
[broker:power-controller] enabled bench power room=LAB-A301 corr=corr-checkin-42
[broker:energy-meter] plugged-in listener tracking voltage=24V eventId=evt-pwr-1001 causedBy=evt-chk-1001
[broker:attendance-service] marked present student=SE180123 room=LAB-A301 eventId=evt-chk-1001
[broker:telemetry-collector] started sensor stream room=LAB-A301

=== 2. BROKER FAILURE TRAP: NO COORDINATOR -&gt; ORPHANED INVENTORY ===
[broker:inventory-processor] reserved OSC-204 remainingStock=4
[DLQ] shunted eventId=evt-inv-2001 consumer=quota-processor attempts=3 dlq=inventory.reserved.v1.dlq reason="INSUFFICIENT_HOURS student=SE180999 have=1 need=3"
brokerLeakCheck stockBefore=5 stockAfterFailure=4 leakedUnits=1

=== 3. MEDIATOR TOPOLOGY (CENTRAL COORDINATOR): SAFE BOOKING + ROLLBACK ===
[mediator:RUN-01] step=2 inventory reserved item=OSC-204 stock=4
[mediator:RUN-01] step=3 quota deducted remainingHours=4 status=COMPLETED
mediatorHappyResult status=COMPLETED stock=4 quota=4
[mediator:RUN-02] step=2 inventory reserved item=OSC-204 stock=3
[mediator:RUN-02] step=3 quota FAILED (INSUFFICIENT_HOURS(1&lt;3)) -&gt; compensated inventory stock=4
mediatorCompensatedResult status=COMPENSATED stockBefore=4 stockAfter=4 leakedUnits=0

=== 4. FAILURE RESILIENCE, SECURITY &amp; CAUSAL OBSERVABILITY ===
[broker:power-controller] DUPLICATE_IGNORED eventId=evt-chk-1001
[broker:attendance-service] DUPLICATE_IGNORED eventId=evt-chk-1001
[broker:telemetry-collector] DUPLICATE_IGNORED eventId=evt-chk-1001
idempotencyCheck attendanceRowsForSE180123=1 powerRelayEvents=1 expected=1
[DLQ] shunted eventId=evt-poison-666 consumer=power-controller attempts=3 dlq=lab.checked_in.v1.dlq reason="INVALID_SCHEMA_MISSING_ROOM_ID"
[DLQ] shunted eventId=evt-poison-666 consumer=attendance-service attempts=3 dlq=lab.checked_in.v1.dlq reason="INVALID_SCHEMA_ATTENDANCE"
[DLQ] shunted eventId=evt-poison-666 consumer=telemetry-collector attempts=3 dlq=lab.checked_in.v1.dlq reason="INVALID_SCHEMA_TELEMETRY"
[broker:power-controller] enabled bench power room=LAB-B202 corr=corr-healthy-1002
[broker:energy-meter] plugged-in listener tracking voltage=24V eventId=evt-pwr-1002 causedBy=evt-chk-1002
[broker:attendance-service] marked present student=SE180555 room=LAB-B202 eventId=evt-chk-1002
[broker:telemetry-collector] started sensor stream room=LAB-B202
dlqIsolationCheck totalDlqEvents=4 healthyFollowUpDelivered=true
securityAclCheck accepted=false reason="ACL_DENIED producer=campus-weather-adapter topic=safety.cert.verified.v1"
securitySigCheck accepted=false reason="INVALID_SIGNATURE producer=safety-service"
partitionOrderCheck key=BK-77 withoutKey="booking.cancelled.v1 -&gt; booking.created.v1" withPartitionKey="booking.created.v1 -&gt; booking.cancelled.v1" partition=0

=== 5. CAUSAL TRACE TREE (correlationId + causationId FROM SQLITE) ===
trace correlationId=corr-checkin-42 hops=3
  [broker] evt-chk-1001 &lt;- causedBy(req-rfid-scan-42) topic=lab.checked_in.v1 by=door-scanner
  [broker] evt-pwr-1001 &lt;- causedBy(evt-chk-1001) topic=bench.power_enabled.v1 by=power-controller
  [broker-dup] evt-chk-1001 &lt;- causedBy(req-rfid-scan-42) topic=lab.checked_in.v1 by=door-scanner
trace correlationId=corr-med-02 hops=5
  [mediator] evt-med-RUN-02-0 &lt;- causedBy(req-RUN-02) topic=booking.requested.v1 by=booking-api
  [mediator] cmd-med-RUN-02-1 &lt;- causedBy(evt-med-RUN-02-0) channel=cmd.safety.verify.v1 by=booking-mediator
  [mediator] cmd-med-RUN-02-2 &lt;- causedBy(cmd-med-RUN-02-1) channel=cmd.inventory.reserve.v1 by=booking-mediator
  [mediator] cmd-med-RUN-02-3 &lt;- causedBy(cmd-med-RUN-02-2) channel=cmd.quota.deduct.v1 by=booking-mediator
  [mediator] cmd-med-RUN-02-4-comp &lt;- causedBy(cmd-med-RUN-02-3) channel=cmd.inventory.release.v1 by=booking-mediator</div>

<p>Hãy đặt Mục 2 và Mục 3 của output ngay cạnh nhau: cùng một lỗi thiếu giờ lab (<code>SE180999</code> chỉ có 1 giờ thay vì 3 giờ), Broker không điều phối để lại <code>leakedUnits=1</code> trong khi Mediator hoàn kho sạch sẽ về <code>leakedUnits=0</code> (<code>COMPENSATED</code>)! Sang Mục 4, khi <code>evt-chk-1001</code> bị giao lặp, <em>mọi</em> consumer (kể cả consumer phát tiếp <code>power-controller</code>) đều chạm chốt khoá chính <code>processed_events</code> (<code>INSERT OR IGNORE</code>) và in <code>DUPLICATE_IGNORED</code> — nên <code>bench.power_enabled.v1</code> tuyệt đối không bị phát lặp lần hai (<code>powerRelayEvents=1</code>, <code>attendanceRowsForSE180123=1</code>, và <code>corr-checkin-42</code> chỉ có <code>hops=3</code>: sự kiện gốc + 1 sự kiện relay + 1 bản ghi nhận giao lặp). Kế tiếp, thông điệp độc <code>evt-poison-666</code> (truyền <code>roomId</code> kiểu số thay vì chuỗi) thất bại đủ 3 lượt, bị gạt gọn sang <code>lab.checked_in.v1.dlq</code>, và ngay sau đó <code>evt-chk-1002</code> của phòng <code>LAB-B202</code> vẫn chạy trơn tru. Cả hai lớp phòng thủ bảo mật đều bật (<code>ACL_DENIED</code> cho <code>campus-weather-adapter</code> và <code>INVALID_SIGNATURE</code> qua HMAC thời gian hằng <code>timingSafeEqual</code>), còn dòng <code>partitionOrderCheck</code> xác nhận khoá phân vùng <code>bookingId=BK-77</code> giữ đúng thứ tự <code>created -&gt; cancelled</code> trên partition 0 thay vì bị đảo thành <code>cancelled -&gt; created</code> khi chia vòng tròn. Cuối cùng ở Mục 5, chú ý hai sự kiện khởi phát gốc dùng mã yêu cầu/lần quẹt thẻ làm <code>causationId</code> (<code>req-rfid-scan-42</code>, <code>req-RUN-02</code>) vì chưa có sự kiện cha, còn các bước do Mediator phát mang nhãn lệnh <code>cmd-med-RUN-02-*</code> trên kênh riêng <code>channel=cmd.*</code>.</p>

<h4>Demo 2: Bộ kiểm toán tĩnh topology EDA trong CI (bắt 6 mối nguy trước khi merge)</h4>
<p>Review code bằng mắt thường rất dễ lọt một vòng lặp sự kiện gián tiếp đi qua 4 repo hoặc một consumer quên cấu hình DLQ. Tệp <code>02-eda-topology-auditor.ts</code> đọc <code>topology.json</code> cùng mã nguồn handler trong hai thư mục mẫu — <code>eda-clean/</code> và <code>eda-bad/</code> — rồi áp 6 luật fitness function tự động (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>):</p>

<pre><code class="language-bash">node chay/swarch-4-3-event-driven-style/02-eda-topology-auditor.ts</code></pre>

<div class="out">=== AUDIT labflow-eda-clean: verdict=PASS violations=0 maxChainDepth=1 hasCycle=false ===
=== AUDIT labflow-eda-bad: verdict=FAIL violations=6 maxChainDepth=4 hasCycle=true ===
  [EVENT_CYCLE_DETECTED] labflow-eda-bad -&gt; Infinite broker feedback loop: lab.checked_in.v1 -&gt; bench.power_enabled.v1 -&gt; sensor.alert.v1 -&gt; lighting.reset.v1 -&gt; bench.power_enabled.v1
  [UNBOUNDED_BROKER_CHAIN] labflow-eda-bad -&gt; maxBrokerChainDepth=4 exceeds limit=3 (promote workflow to Mediator)
  [MISSING_TOPIC_ACL_OR_SIGNATURE] safety.cert.verified.v1 -&gt; sensitive topic has wildcard ACL or requireSignature=false
  [MISSING_DLQ_POLICY] power-controller@lab.checked_in.v1 -&gt; deadLetterTopic="" maxRetries=0
  [MISSING_IDEMPOTENCY_GUARD] power-controller (handlers/bad-consumer.ts) -&gt; consumer mutates or relays without eventId deduplication check
  [MISSING_CAUSATION_TRACE] power-controller (handlers/bad-consumer.ts) -&gt; handler omits correlationId, causationId, or W3C traceparent propagation</div>

<p>Nhìn xem kết quả báo lỗi cụ thể tới mức nào: thuật toán DFS chỉ đích danh vòng lặp vô hạn (<code>bench.power_enabled.v1 -&gt; sensor.alert.v1 -&gt; lighting.reset.v1 -&gt; bench.power_enabled.v1</code>), còn bộ quét mã handler loại bỏ comment trước rồi kiểm tra xem logic chống trùng theo <code>eventId</code> cùng bộ ba <code>correlationId</code>, <code>causationId</code>, <code>traceparent</code> có thật sự xuất hiện trong code hay không.</p>

<h4>Demo 3: Đóng gói cổng kiểm tra EDA vào CI bằng <code>node:test</code></h4>
<p>Chạy bộ test tự động kiểm chứng đồng thời bộ quét tĩnh lẫn hành vi runtime Broker vs Mediator:</p>

<pre><code class="language-bash">node --test chay/swarch-4-3-event-driven-style/03-eda-fitness.test.ts</code></pre>

<div class="out">▶ LabFlow AI Event-Driven Topology Fitness Gates
  ✔ passes clean EDA topology with bounded chain, DLQ, idempotency, tracing and ACLs (0.952042ms)
  ✔ catches all 6 EDA hazards in bad topology (cycle, chain depth, ACL, DLQ, idempotency, trace) (0.360875ms)
  ✔ runtime confirms Broker leaks stock on partial failure while Mediator compensates cleanly (101.69875ms)
✔ LabFlow AI Event-Driven Topology Fitness Gates (103.614375ms)
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 187.464625</div>

<h4>Demo 4 &amp; Bên Spring Boot: Bộ kiểm topology chạy thật trên OpenJDK 21 + Spring Kafka 3.x</h4>
<p>Nếu dự án của bạn viết bằng Java 21 / Spring Boot, bạn có thể chạy thẳng đủ cả 6 luật kiểm tra topology và mã nguồn handler — phát hiện chu trình, độ sâu chuỗi tối đa, chính sách DLQ, ACL/chữ ký topic nhạy cảm, chốt chống trùng <code>eventId</code> và truyền bộ ba truy vết <code>correlationId</code>/<code>causationId</code>/<code>traceparent</code> — bằng OpenJDK 21 (tệp đơn, không cần cài thư viện ngoài):</p>

<pre><code class="language-bash">java chay/swarch-4-3-event-driven-style/04-JavaEdaTopologyGuard.java</code></pre>

<div class="out">JavaEdaGuard[labflow-eda-clean]: verdict=PASS violations=0 maxChainDepth=1 hasCycle=false
JavaEdaGuard[labflow-eda-bad]: verdict=FAIL violations=6 maxChainDepth=4 hasCycle=true
  - [MISSING_TOPIC_ACL_OR_SIGNATURE] safety.cert.verified.v1
  - [MISSING_DLQ_POLICY] power-controller@lab.checked_in.v1
  - [MISSING_IDEMPOTENCY_GUARD] power-controller (handlers/bad-consumer.ts)
  - [MISSING_CAUSATION_TRACE] power-controller (handlers/bad-consumer.ts)
  - [EVENT_CYCLE_DETECTED] labflow-eda-bad contains a broker feedback loop
  - [UNBOUNDED_BROKER_CHAIN] depth=4 limit=3</div>

<p><strong>Bên Spring Boot tương đương (đoạn này chỉ minh hoạ, không chạy trong bài — cần Spring Boot 3.x, Spring Kafka và cụm Kafka đang chạy; hành vi retry/DLQ, chống trùng và truyền ngữ cảnh truy vết tương đương đã chạy thật ở Demo 1 và Demo 4 phía trên):</strong> Trên Spring Boot 3.x, chỉ cần bật <code>observation-enabled: true</code> cho cả Kafka template lẫn listener là Micrometer tự động nhúng và tách W3C <code>traceparent</code> qua các chặng bất đồng bộ, còn chú thích <code>@RetryableTopic</code> gắn sẵn cơ chế thử lại lùi dần kèm Dead-Letter Topic (<code>.dlq</code>) dạng khai báo. <strong>Lưu ý an toàn đồng thời (concurrency) cho chống trùng:</strong> tuyệt đối đừng dựa vào mẫu kiểm-tra-rồi-ghi <code>if (existsBy...) save(...)</code> vì khi hai bản sao consumer chạy song song, cả hai cùng đọc thấy <code>false</code> rồi cùng ghi trùng! Thay vào đó, bảng <code>processed_events</code> bắt buộc có <strong>khoá chính / ràng buộc duy nhất (PK/unique) trên cặp <code>(consumer, event_id)</code></strong> và bắt <code>DataIntegrityViolationException</code> ở <em>bên ngoài</em> ranh giới <code>@Transactional</code> (hoặc dùng câu lệnh native <code>INSERT ... ON CONFLICT (consumer, event_id) DO NOTHING</code>) để coi là tin trùng (<code>DUPLICATE_IGNORED</code>) mà không làm hỏng transaction hay để <code>@RetryableTopic</code> thử lại vô ích rồi đẩy vào DLQ:</p>

<pre><code class="language-yaml"># application.yml (Spring Boot 3.x + Spring Kafka — chỉ minh hoạ, không chạy trong sandbox)
spring:
  kafka:
    template:
      observation-enabled: true   # Tự nhúng W3C traceparent vào header bản ghi Kafka gửi đi
    listener:
      observation-enabled: true   # Tự trích W3C traceparent tạo child span trên luồng consumer
management:
  tracing:
    propagation:
      type: w3c</code></pre>

<pre><code class="language-java">// Minh hoạ consumer Spring Boot 3.x / Spring Kafka: PK (consumer, event_id) + bắt DataIntegrityViolationException
@Component
public class AttendanceEventConsumer {
    private final AttendanceTxService attendanceTxService;

    public AttendanceEventConsumer(AttendanceTxService attendanceTxService) {
        this.attendanceTxService = attendanceTxService;
    }

    @RetryableTopic(
        attempts = "3",
        backoff = @Backoff(delay = 1000, multiplier = 2.0),
        dltTopicSuffix = ".dlq"
    )
    @KafkaListener(topics = "lab.checked_in.v1", groupId = "attendance-svc")
    public void onLabCheckedIn(
        LabCheckedInEvent event,
        @Header(name = "x-correlation-id", required = false) String correlationId,
        @Header(name = "x-causation-id", required = false) String causationId
    ) {
        try {
            // @Transactional đặt trong AttendanceTxService; bảng processed_events có PK (consumer, event_id).
            // Hai bản sao chạy song song sẽ bị ràng buộc khoá chính CSDL chặn nguyên tử, không đua kiểu existsBy.
            attendanceTxService.recordOnce("attendance-svc", event, correlationId, causationId);
        } catch (DataIntegrityViolationException duplicate) {
            // Vi phạm PK/unique =&gt; coi là tin trùng DUPLICATE_IGNORED (không ném lại cho @RetryableTopic đẩy sang DLQ)
            // (Trên PostgreSQL, INSERT ... ON CONFLICT (consumer, event_id) DO NOTHING trả về 0 dòng cũng an toàn tương đương.)
            return;
        }
    }

    @DltHandler
    public void onDeadLetter(LabCheckedInEvent failedEvent) {
        // Ghi cảnh báo / tăng chỉ số DLQ để người trực ca kiểm tra thông điệp độc
    }
}</code></pre>

<p>Còn với vai trò <strong>Mediator</strong> bên Spring Boot, đội kỹ thuật có thể tự viết một dịch vụ điều phối lưu bảng trạng thái trên PostgreSQL (giống <code>HazardousBookingMediator</code> ở Demo 1), hoặc — khi xuất hiện quy trình kéo dài nhiều ngày có bước người duyệt — chuyển sang workflow engine bền vững như Temporal hay Camunda (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-6-workflow-engine">Bài 9.6</a>). Ngoài ra, nếu bạn chỉ cần tách lỏng module <em>trong cùng một tiến trình</em> của Modular Monolith trước khi dựng broker ngoài, cả <strong>Spring Modulith</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>) lẫn <code>@nestjs/event-emitter</code> (đã có bài ở <a href="/courses/nestjs/learn?lessonSlug=nst-9-3-events">NestJS 9.3</a>) đều giúp bạn áp dụng tư duy hướng sự kiện mà chưa phải gánh chi phí vận hành cụm broker từ ngày đầu.</p>

<h3>6. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chạy buổi EventStorming trước khi tạo bất kỳ topic nào:</strong> Đội làm nghề bài bản không ngồi tự chế tên topic Kafka ngay trong vé Jira. Họ họp một buổi <strong>EventStorming</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>) cùng người nắm nghiệp vụ để tách rõ đâu là phản ứng phát tán độc lập (chọn Broker) và đâu là quy trình cần hoàn trả khi hỏng (chọn Mediator).</li>
  <li><strong>Chọn broker nhẹ nhất đủ đáp ứng tải thật hiện tại:</strong> Đừng dựng cả cụm 3 node Kafka cộng Schema Registry cho đồ án 4 sinh viên hay startup mới ra mắt. Bắt đầu từ sự kiện trong tiến trình ở Modular Monolith, nâng lên <strong>Redis Streams / BullMQ</strong> (dùng luôn Redis sẵn có như trên cuongthai.com!) hoặc SQS/RabbitMQ quản lý sẵn cho hàng đợi/pub-sub, và chỉ đầu tư Kafka khi lưu lượng cao và nhu cầu phát lại nhật ký sự kiện thật sự đáng tiền vận hành (sẽ học kỹ ở bài sắp ra mắt <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Kafka 0.1</a>).</li>
  <li><strong>Mọi DLQ đều phải có chủ sở hữu, cảnh báo và sổ tay phát lại (runbook):</strong> Một Dead-Letter Queue không ai canh chừng chẳng khác gì thùng rác giấu lỗi. Đội SRE đặt cảnh báo ngay khi độ sâu DLQ vượt 0, mở payload thông điệp độc tìm nguyên nhân, vá lỗi schema/consumer, rồi phát lại các tin hợp lệ qua consumer đã có chốt chống trùng.</li>
  <li><strong>Thương lượng kỳ vọng giao diện với PM/khách hàng (thực tế công ty outsourcing như FPT Software):</strong> Khi khách hàng yêu cầu <em>"bấm đặt phòng phải phản hồi dưới 200ms MÀ vừa kiểm an toàn, giữ thiết bị, gửi 3 email, vừa xuất file PDF"</em>, hãy giải thích bình tĩnh bằng ngôn ngữ kinh doanh: giữ bước đặt cốt lõi nhanh và chắc chắn, đẩy email/PDF sang sự kiện Broker chạy nền, và thiết kế rõ trạng thái trên giao diện (<em>"Đã xác nhận đặt phòng — đang tạo biên nhận PDF…"</em>, học sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-4-nhat-quan-cuoi">Bài 8.4</a>) để người dùng không tưởng nút bấm bị lỗi.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Topology Broker và topology Mediator trong Kiến trúc hướng sự kiện khác nhau ở điểm cốt lõi nào, và khi nào chọn từng kiểu?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Ở <strong>topology Broker</strong>, không có bộ điều phối trung tâm — bên phát bắn sự kiện khởi phát lên broker nhẹ và các consumer độc lập tự phản ứng song song (có thể phát tiếp sự kiện xử lý). Nó hợp nhất với phát tán đơn giản, ghép nối lỏng (thông báo, thống kê, quẹt thẻ phòng lab). Ở <strong>topology Mediator</strong>, có một Event Mediator trung tâm nắm trình tự bước, lưu trạng thái quy trình, gửi lệnh qua các kênh và chủ động chạy bù trừ khi lỗi — hợp nhất với quy trình nhiều bước cần hoàn trả như đặt thiết bị nguy hiểm hay thanh toán.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Vì sao không dùng Broker cho mọi thứ để các dịch vụ tách rời 100%?"</em> → Vì không có ai điều phối, lỗi xảy ra giữa chừng sẽ để lại dữ liệu mồ côi (như rò rỉ tồn kho ở Demo 1) và logic nghiệp vụ bị rải khắp các chuỗi sự kiện ngầm rất khó theo dõi hay sửa đổi an toàn.</p>
    <p><strong>Lỗi hay gặp:</strong> Nhầm "topology Broker" với "có dùng message broker như RabbitMQ/Kafka". Cả hai topology đều dùng hàng đợi/broker để truyền tin; điểm phân biệt nằm ở việc <em>có hay không một bộ điều phối quy trình ở giữa</em>.</p>
  </li>
  <li><strong>[Junior · 1–2 năm] "Consumer của bạn chết giữa chừng nên broker gửi lại đúng sự kiện đó lần thứ hai. Làm sao tránh trừ tiền hoặc ghi điểm danh hai lần?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Vì broker mặc định ngữ nghĩa giao <strong>ít nhất một lần (at-least-once)</strong>, mọi consumer ghi trạng thái hay phát tiếp đều bắt buộc phải <strong>luỹ đẳng (idempotent)</strong>. Gắn mã duy nhất <code>eventId</code> cho mỗi sự kiện, và đặt khoá chính / ràng buộc duy nhất trên cặp <code>(consumer_name, event_id)</code> trong bảng <code>processed_events</code> nằm cùng giao dịch CSDL (dùng <code>INSERT ... ON CONFLICT DO NOTHING</code> hoặc bắt <code>DataIntegrityViolationException</code> thay vì kiểm-tra-rồi-ghi bằng <code>existsBy</code> dễ đua song song). Khi sự kiện đến lần hai, ràng buộc khoá chính CSDL lập tức chặn nguyên tử và bỏ qua (<code>DUPLICATE_IGNORED</code>).</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Nếu một sự kiện sai định dạng cứ xử lý là sập 100% thì sao?"</em> → Thử lại vô hạn sẽ biến nó thành thông điệp độc (poison pill) làm tắc cứng hàng đợi; phải giới hạn số lần thử lại (ví dụ 3 lần kèm backoff) rồi đẩy sang <strong>Dead-Letter Queue (DLQ)</strong> có cảnh báo.</p>
    <p><strong>Lỗi hay gặp:</strong> Trả lời "bật chế độ exactly-once của broker là xong, khỏi cần chống trùng trong CSDL" — để đạt đúng-một-lần đầu-cuối tới CSDL ngoài hay API email, consumer vẫn bắt buộc phải idempotent.</p>
  </li>
  <li><strong>[Mid · 2–3 năm] "Làm sao lần dấu một lỗi đi xuyên qua chuỗi 5 dịch vụ bất đồng bộ khi không còn một luồng HTTP request duy nhất?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Bắt buộc truyền 3 trường truy vết trong mọi phong bì sự kiện: W3C <code>traceparent</code> (vẽ biểu đồ thác phân tán), <code>correlationId</code> (định danh toàn bộ giao dịch nghiệp vụ gốc), và <code>causationId</code> (trỏ đúng <code>eventId</code> cha vừa sinh ra sự kiện hiện tại — hoặc mã yêu cầu/lần kích hoạt gốc với sự kiện khởi phát). Mọi consumer ghi log JSON có cấu trúc kèm các mã này và chuyển tiếp chúng sang mọi sự kiện xử lý phát ra tiếp theo.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Có <code>correlationId</code> rồi thì cần gì thêm <code>causationId</code>?"</em> → Khi một lần quẹt thẻ phát tán ra 10 sự kiện con cháu, <code>correlationId</code> chỉ gom cả 10 vào một nhóm, còn <code>causationId</code> mới dựng lại được chính xác cây cha–con để chỉ ra đúng dịch vụ nào tạo vòng lặp hoặc nhân đôi tin nhắn.</p>
    <p><strong>Lỗi hay gặp:</strong> Chỉ tự sinh một <code>requestId</code> ngẫu nhiên riêng ở mỗi consumer mà quên truyền tiếp <code>correlationId</code>/<code>causationId</code> từ sự kiện đầu vào.</p>
  </li>
  <li><strong>[Senior · 3+ năm] "Một đội muốn đập toàn bộ backend CRUD hiện tại sang Broker hướng sự kiện thuần vì ‘bất đồng bộ lúc nào cũng scale tốt hơn’. Bạn phản biện xây dựng thế nào?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Ghi nhận đúng những chỗ sự kiện bất đồng bộ toả sáng (hứng đỉnh tải IoT, phát tán tác vụ I/O chậm như email/PDF, tách hiệu ứng phụ không thiết yếu), sau đó trình bày rõ cái giá thật của Broker thuần lên CRUD và bất biến nhiều bước: nhất quán cuối cùng gây rắc rối UI, rò rỉ dữ liệu khi lỗi nửa chừng, quy trình bóng bàn khó nhìn toàn cảnh (như nhận xét của Martin Fowler 2017 rằng Event Notification thuần làm luồng nghiệp vụ khó thấy), gánh nặng vận hành DLQ/lag và chi phí bảo trì khi tách lẻ quá nhiều dịch vụ đích (như bài tổng kết hợp nhất của Segment 2018), và rủi ro bảo mật topic. Đề xuất một <strong>ADR lai (Hybrid)</strong>: giữ HTTP đồng bộ cho đọc/CRUD nhanh, dùng Broker cho phát tán độc lập, dùng Mediator cho luồng nhiều bước cần bù trừ, và khoá topology bằng fitness function trong CI.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Làm sao ngăn chính Mediator phình to thành một khối ESB cồng kềnh?"</em> → Giới hạn mỗi Mediator chỉ phụ trách đúng một quy trình miền (không làm một siêu điều phối cho cả công ty), giữ luật nghiệp vụ nằm trong processor, và lưu trạng thái quy trình xuống CSDL bền vững để nhân bản ngang Mediator không phụ thuộc RAM.</p>
    <p><strong>Lỗi hay gặp:</strong> Đứng về một cực đoan ("EDA lúc nào cũng hay" hoặc "cấm dùng sự kiện") thay vì ghép đúng Broker, Mediator và HTTP đồng bộ theo đặc tính từng quy trình.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-4-3-event-driven-style/01-broker-vs-mediator-runtime.ts</code> và đọc kỹ đủ 5 phần output. Đối chiếu trực tiếp <code>brokerLeakCheck</code> (<code>leakedUnits=1</code>) với <code>mediatorCompensatedResult</code> (<code>leakedUnits=0</code>), rồi lần theo chuỗi cha–con <code>causationId</code> ở Phần 5 của cả <code>corr-checkin-42</code> và <code>corr-med-02</code>.</li>
  <li>Chạy <code>node chay/swarch-4-3-event-driven-style/02-eda-topology-auditor.ts</code> để xem cả 6 lỗi vi phạm kiến trúc được phát hiện trong thư mục <code>chay/swarch-4-3-event-driven-style/eda-bad/</code>.</li>
  <li>Mở <code>eda-bad/topology.json</code> và <code>eda-bad/handlers/bad-consumer.ts</code> (làm trên bản sao tạm, hoặc khôi phục lại sau khi thử): phá vòng lặp bằng cách gỡ <code>relay-loop</code>, rút ngắn chuỗi broker không điều phối xuống <code>&lt;= 3</code> chặng, khoá quyền <code>safety.cert.verified.v1</code> chỉ cho <code>["safety-service"]</code> kèm <code>requireSignature: true</code>, cấu hình <code>deadLetterTopic</code> và <code>maxRetries: 3</code> cho <code>power-controller</code>, và thêm chốt chống trùng <code>eventId</code> cùng bộ ba <code>correlationId</code>/<code>causationId</code>/<code>traceparent</code> vào <code>handlers/bad-consumer.ts</code>. Chạy lại <code>02-eda-topology-auditor.ts</code> tới khi báo <code>verdict=PASS violations=0</code>.</li>
  <li>Khôi phục các tệp mẫu gốc (nếu đã sửa) rồi chạy cả hai cổng kiểm tra CI: <code>node --test chay/swarch-4-3-event-driven-style/03-eda-fitness.test.ts</code> và <code>java chay/swarch-4-3-event-driven-style/04-JavaEdaTopologyGuard.java</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-broker-vs-mediator-runtime.ts</code> in <code>leakedUnits=0</code> cho Mediator, <code>attendanceRowsForSE180123=1 powerRelayEvents=1</code>, <code>partitionOrderCheck</code> giữ đúng <code>created -&gt; cancelled</code> và <code>securityAclCheck accepted=false</code>; bản <code>eda-bad</code> bạn tự sửa đạt <code>verdict=PASS violations=0</code> ở Demo 2; <code>03-eda-fitness.test.ts</code> báo <code>tests 3 / pass 3 / fail 0</code>; và Demo 4 trên OpenJDK 21 bắt đủ 6 luật ở <code>eda-bad</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event-Driven Architecture (Kiến trúc hướng sự kiện)</span><span class="v">Phong cách kiến trúc phân tán bất đồng bộ nơi các thành phần tách rời nhau giao tiếp bằng cách phát và phản ứng trước các sự thật bất biến (sự kiện) thay vì gọi chặn đồng bộ.</span></div>
  <div class="kv"><span class="k">Broker Topology (Cấu trúc Broker)</span><span class="v">Kiểu kết nối EDA không có bộ điều phối trung tâm: bên phát bắn sự kiện lên broker nhẹ và các bộ xử lý độc lập tự phản ứng song song hoặc phát tiếp sự kiện xử lý.</span></div>
  <div class="kv"><span class="k">Mediator Topology (Cấu trúc Mediator)</span><span class="v">Kiểu kết nối EDA có một Event Mediator trung tâm giữ trạng thái quy trình, phát lệnh theo từng kênh, canh timeout và chạy bù trừ khi có bước thất bại.</span></div>
  <div class="kv"><span class="k">Initiating / Processing Event (Sự kiện khởi phát / xử lý)</span><span class="v">Sự kiện gốc châm ngòi đầu vào hệ thống (<code>lab.checked_in.v1</code>) đối lập với sự kiện thứ cấp do bộ xử lý phía sau phát tiếp sau khi làm xong (<code>bench.power_enabled.v1</code>).</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue — DLQ (Hàng đợi thư chết)</span><span class="v">Hàng đợi/topic riêng dùng để cách ly các thông điệp độc không xử lý được sau số lần thử lại giới hạn, tránh làm tắc các tin hợp lệ phía sau.</span></div>
  <div class="kv"><span class="k">Idempotent Consumer (Bên tiêu thụ luỹ đẳng)</span><span class="v">Consumer luôn tạo ra đúng một trạng thái cuối cùng ngay cả khi nhận trùng một <code>eventId</code> nhiều lần dưới chế độ giao ít nhất một lần.</span></div>
  <div class="kv"><span class="k">Correlation ID &amp; Causation ID (Mã tương quan &amp; Mã nguyên nhân)</span><span class="v">Cặp mã truy vết trên phong bì sự kiện: <code>correlationId</code> gom mọi sự kiện thuộc cùng một giao dịch, còn <code>causationId</code> chỉ đích danh sự kiện cha vừa sinh ra nó (hoặc mã yêu cầu gốc đối với sự kiện khởi phát).</span></div>
  <div class="kv"><span class="k">Pinball Architecture (Kiến trúc bóng bàn)</span><span class="v">Anti-pattern trong hệ Broker không kiểm soát khiến sự kiện bật lung tung qua các chuỗi ngầm hoặc vòng lặp vô hạn (<code>A → B → A</code>) không ai nhìn thấy toàn cảnh.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Kiến trúc hướng sự kiện (EDA)</strong> đánh đổi sự đơn giản đồng bộ và giao dịch ACID toàn cục lấy tốc độ phản hồi cao, ghép nối lỏng về không gian–thời gian, khả năng san phẳng đỉnh tải và mở rộng phát tán dễ dàng — nhưng hãy giữ CRUD đọc đơn giản ở HTTP đồng bộ.</li>
  <li><strong>Topology Broker (không ai điều phối)</strong> tối đa hoá độ lỏng lẻo và cho phép cắm thêm bên nghe không cần sửa code cũ (như quẹt thẻ RFID LabFlow), nhưng yếu về khôi phục lỗi nhiều bước và dễ rò rỉ trạng thái hoặc dính vòng lặp sự kiện.</li>
  <li><strong>Topology Mediator (có bộ điều phối)</strong> lấy lại quyền kiểm soát quy trình, thứ tự bước và hoàn trả bù trừ tất định (như đặt thiết bị điện áp cao LabFlow), với cái giá là ghép nối cao hơn tại Mediator — hãy giới hạn mỗi Mediator cho một quy trình để không biến nó thành ESB trá hình.</li>
  <li>Làm EDA chạy thật bắt buộc có 5 lá chắn từ Ngày 1: <strong>consumer luỹ đẳng</strong> (chống giao lặp at-least-once), <strong>retry giới hạn + DLQ</strong> (cô lập thông điệp độc), <strong><code>correlationId</code> + <code>causationId</code> + W3C <code>traceparent</code></strong> (quan sát chuỗi nhân–quả), <strong>ACL theo topic + chữ ký phong bì</strong> (chống giả mạo/phát lại), và <strong>fitness function kiểm topology trong CI</strong> (chặn vòng lặp).</li>
  <li>Đa số hệ thống thực tế dùng <strong>mô hình Lai (<code>ADR-0026</code>)</strong>: HTTP đồng bộ cho đọc/CRUD, Broker cho phát tán độc lập, và Mediator cho quy trình nhiều bước cần bù trừ.</li>
  <li>Ở <strong>Chương 8</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Bài 8.1–8.5</a>) và <strong>Chương 9</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2–9.6</a>), chúng ta sẽ đào sâu 4 nghĩa của event-driven theo Fowler, hợp đồng AsyncAPI, nhất quán cuối cùng trên UI, Saga, Transactional Outbox, CQRS và workflow engine.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">What Do You Mean by "Event-Driven"? — Martin Fowler (2017)</span><span class="lc-sub">Bài viết nền tảng tách bạch bốn nghĩa của hướng sự kiện (Event Notification, Event-Carried State Transfer, Event Sourcing, CQRS) để đội khỏi hiểu nhầm nhau, và chỉ ra Event Notification thuần làm luồng nghiệp vụ tổng thể khó nhìn thấy.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Cloud Design &amp; Event-Driven Patterns — Microsoft Azure Architecture Center</span><span class="lc-sub">Danh mục chính thức về các mẫu Choreography, Compensating Transaction, Publisher-Subscriber, Queue-Based Load Leveling và Competing Consumers.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox &amp; Saga Patterns — Chris Richardson (microservices.io)</span><span class="lc-sub">Tài liệu tham khảo chuẩn về phát sự kiện tin cậy tránh lỗi ghi kép và điều phối hành động bù trừ giữa nhiều dịch vụ.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">Bài tổng kết thực tế giải thích vì sao tách mỗi tích hợp đích (destination) thành dịch vụ/repo riêng lẻ kéo theo chi phí vận hành và bảo trì phụ thuộc lớn, khiến Segment quyết định gom lại.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Streams &amp; Pub/Sub)</span><span class="lc-sub">Tài liệu chính thức về Redis Streams consumer groups, cơ chế ACK và Pub/Sub — lựa chọn broker khởi đầu thực dụng cho đội Node.js/TypeScript.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:sqlite, node:crypto, node:test)</span><span class="lc-sub">Tài liệu các module có sẵn trong Node.js dùng để chạy bảng chống trùng SQLite, xác thực chữ ký HMAC và bộ fitness test CI không cần cài gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — Space-based and serverless architectures|||4.4 — Kiến trúc space-based và serverless",
      slug: "swarch-4-4-space-serverless",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu hai phong cách phân tán chuyên biệt: kiến trúc Space-Based với lưới dữ liệu trong bộ nhớ cho đỉnh tải đột biến (xung đột dữ liệu, phân mảnh, Data Pump/Writer/Reader) và Serverless (FaaS + BaaS) như một phong cách kiến trúc (cold start, bão kết nối CSDL, Denial of Wallet, đảo chiều chi phí), kèm ADR-0027 và bộ kiểm fitness chạy thật trên Node.js/TypeScript và OpenJDK 21.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · Distributed Architecture Styles</span>
<h2>Space-based and serverless architectures</h2>
<p class="lead">Earlier in Chapter 4, you studied <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Service-Based</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Microservices</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Event-Driven</a> styles — all three usually assume long-lived servers talking to disk-backed databases. Yet two extreme real-world pressures break that default assumption: <strong>extreme write spikes</strong> where even 50 horizontally scaled app servers crash into one central database bottleneck, and <strong>sporadic, bursty workloads</strong> where paying for 24/7 always-on servers wastes money while sitting idle most of the week. That is where <strong>Space-Based Architecture</strong> (in-memory data grids that remove the central database from the synchronous request path) and <strong>Serverless Architecture</strong> (ephemeral event-triggered functions plus managed cloud services that scale to zero) enter the architect’s toolkit. In this lesson, you will learn how both styles work from first principles, watch live simulations of write-behind flash-spike absorption, replication-lag data collisions, serverless PostgreSQL connection storms, Denial-of-Wallet recursion traps, and cost inversion, author <code>ADR-0027</code> for LabFlow AI, and run automated fitness checks in Node.js/TypeScript and OpenJDK 21.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 — Four Caching Patterns</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4 — Cache–Database Consistency</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2 — Server-Side Caching with Redis</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-1-lambda">Cloud AWS 8.1 — Node.js Lambda Functions</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">Cloud AWS 8.3 — Java/Spring Lambda &amp; SnapStart</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">Cloud AWS 8.4 — When Serverless Fits (and Does Not)</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — Choosing VPS, PaaS, Serverless, or Kubernetes</a>: basic Redis cache-aside commands, how to write and deploy an AWS Lambda handler, and starter cloud hosting comparisons. We will not repeat those tutorials — instead, this lesson focuses on <strong>Space-Based and Serverless as full distributed architectural styles: internal topologies, data-collision mechanics, connection-pool &amp; billing failure modes, hybrid boundaries, and automated CI fitness gates</strong>.</p></div>

<h3>1. Why two "extreme" distributed styles share one lesson</h3>
<p>Most backend engineers grow up with one mental model: a pool of stateless web servers (Node.js/Express or Spring Boot) sitting in front of one relational database (PostgreSQL). When traffic climbs, you scale the web servers from 2 containers to 20 behind a load balancer. That works remarkably well for routine business apps — until one of two extreme workload shapes hits you:</p>
<ul>
  <li><strong>Pressure A — The Flash-Spike Wall (why Space-Based exists):</strong> Imagine FPTU course registration morning or a concert ticket drop at 09:00:00. Traffic jumps from 10 requests/second to 10,000 concurrent writes in two seconds. Even if you spin up 50 Express containers, <em>all 50 still slam into the exact same PostgreSQL primary</em>, fighting for connections and row locks until connections saturate and clients see HTTP 503 timeouts. Scaling compute did not help because the <strong>central database is the single synchronous bottleneck</strong>.</li>
  <li><strong>Pressure B — The Idle-Server Tax (why Serverless exists):</strong> Now flip the problem. Suppose LabFlow AI has a photo thumbnail generator and a semester lab-safety PDF certificate stamper. Students upload photos sporadically — maybe 200 times on Friday afternoon and zero times from 23:00 to 07:00 or during semester breaks. Running dedicated always-on containers 24/7 just to wait for occasional events wastes compute, memory, and patching effort — yet when 300 students submit lab reports in the last five minutes before deadline, you still want instant parallel scaling without pre-provisioning 20 idle servers.</li>
</ul>

<p>Both styles belong to the distributed family in Richards &amp; Ford’s <em>Fundamentals of Software Architecture</em> (2020), and both come with sharp trade-offs. Neither is a default starting point for a normal CRUD backend — think of them as <strong>precision tools</strong> you apply to specific architectural quanta (you will formalize architectural quanta and star ratings in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>).</p>

<h3>2. Space-Based Architecture: in-memory data grids for extreme traffic spikes</h3>
<p>The name <strong>Space-Based Architecture</strong> traces back to David Gelernter’s <strong>Linda / tuple space</strong> model (1985) — a foundational computer science idea for shared distributed memory spaces — which was later commercialized in in-memory data grids (such as GigaSpaces, Hazelcast, and Apache Ignite) and codified as an architectural style by Mark Richards &amp; Neal Ford (<em>Fundamentals of Software Architecture</em>, 2020). Its defining idea is radical: <strong>remove the central database from the synchronous request path completely</strong>. Instead of querying and locking PostgreSQL on every request, application instances keep active working data directly in a distributed <strong>in-memory data grid</strong> and replicate changes asynchronously to the backing database later.</p>

<p><strong>Everyday analogy — Concert ticket booths with synchronized seat maps:</strong> Traditional client–server architecture is like 50 receptionists sharing <em>one paper ledger</em> at the center of a hall; every time someone buys a seat, all 50 receptionists wait in line to write in that single book. Space-Based Architecture gives each booth (a <strong>Processing Unit</strong>) its own fast whiteboard seat map right on the desk, synced over radio with neighboring booths. Each booth hands out tickets at whiteboard speed while a courier (<strong>Data Pump → Data Writer</strong>) periodically carries stacks of receipts downstairs to the permanent archive vault (PostgreSQL). If 5,000 fans rush the doors at once, the booths absorb the shock without waiting for the basement archivist.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Processing<br>Units (PUs)</span><span class="lz-v">Self-contained deployable units bundling <strong>application logic + an embedded/co-located in-memory data grid</strong> (e.g., Hazelcast, Apache Ignite, or sharded Redis-backed unit). Because data lives in RAM right next to code, reads and writes avoid disk I/O and central DB lock contention.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Virtualized<br>Middleware</span><span class="lz-v">The control fabric managing the cluster across four logical grids: <strong>Messaging Grid</strong> (routes incoming requests to healthy PUs), <strong>Data Grid</strong> (replicates or partitions RAM state across PUs), <strong>Processing Grid</strong> (optional coordinator when one request spans multiple PU types), and <strong>Deployment Manager</strong> (monitors load and dynamically starts/stops PUs).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Asynchronous<br>Data Pumps</span><span class="lz-v">Durable messaging queues that carry dirty RAM mutations out of Processing Units asynchronously via <strong>write-behind</strong> (writing to RAM and acknowledging the user immediately, then flushing dirty records to disk in background batches — e.g., flushing 50 bookings every 5 seconds instead of hitting disk on every click).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Data Writers<br>&amp; Data Readers</span><span class="lz-v"><strong>Data Writers</strong> consume from Data Pumps and batch-persist updates into PostgreSQL. <strong>Data Readers</strong> do the reverse on startup or cold recovery: they hydrate the in-memory grid from PostgreSQL <em>before</em> the Deployment Manager lets live traffic in.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Backing<br>Database</span><span class="lz-v">PostgreSQL (or another durable store) becomes the <strong>system of record for long-term durability, analytics, and recovery</strong> — NOT the synchronous bottleneck during flash spikes.</span></div>
</div>

<p><strong>Boundary with <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3 (EDA)</a> — Data Pump vs. Message Broker:</strong> Although a Data Pump is often backed by a durable queue, it is NOT a business event bus for broadcasting domain events to multiple independent services. A Data Pump is strictly a <strong>one-way internal write-behind channel</strong> carrying dirty RAM state from Processing Units down to the backing database via Data Writers.</p>

<h4>Replicated vs. Partitioned Data Grids — and the "Data Collision" nightmare</h4>
<p><strong>What if… two Processing Units simultaneously reserve the VERY LAST oscilloscope (<code>OSC-204</code>) in LabFlow AI?</strong> How your in-memory Data Grid distributes data determines whether you suffer silent double-booking:</p>
<ul>
  <li><strong>Replicated (Active-Active) Cache Mode:</strong> Every Processing Unit holds a full copy of the working dataset in RAM. When <code>PU-A</code> decrements <code>OSC-204</code> from <code>1 → 0</code>, the Data Grid replicates that change asynchronously to <code>PU-B</code> over the network. Even a tiny <strong>15 ms replication lag</strong> opens a fatal race window: if student <code>SE180202</code> hits <code>PU-B</code> at <code>t = 4 ms</code>, <code>PU-B</code> still sees <code>stock = 1</code>, approves the reservation, and both students walk into the lab claiming the same oscilloscope! In Richards &amp; Ford (2020), this is called a <strong>data collision</strong>: collision probability grows with the number of units, write rate, and replication latency.</li>
  <li><strong>Partitioned (Distributed / Single-Owner) Grid Mode:</strong> Instead of letting every unit write to every key, the Messaging Grid uses <strong>consistent hashing</strong> (a deterministic routing rule so a given key like <code>OSC-204</code> always lands on one fixed unit — e.g., across 3 units every <code>OSC-204</code> request routes to <code>PU-1</code> — and adding or removing a unit only remaps a small slice of keys instead of reshuffling everything) so that <em>every write for <code>OSC-204</code> routes to one designated owner unit</em> (with standby replicas only for failover, not concurrent writes). Because <code>SE180101</code> and <code>SE180202</code> both land on the same owner unit, the second request sees <code>stock = 0</code> immediately and receives <code>SOLD_OUT</code> with zero collisions!</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Active-Active Replicated Grid (Async Lag = 15 ms) → COLLISION!</div><div class="lz-nsub"><code>t=0ms</code>: <code>SE180101</code> hits <code>PU-A</code> (sees <code>OSC-204=1</code>, reserves). <code>t=4ms</code>: <code>SE180202</code> hits <code>PU-B</code> before replication arrives (also sees <code>1</code>, reserves!). Result: <code>approved=2, collisions=1, oversoldBy=1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Partitioned Single-Owner Grid (Key Hashing) → ZERO COLLISIONS</div><div class="lz-nsub">Messaging Grid hashes <code>OSC-204</code> → routes BOTH <code>SE180101</code> and <code>SE180202</code> to owner <code>PU-1</code>. First decrements <code>1 → 0</code>; second sees <code>0</code> and gets <code>SOLD_OUT</code>. Result: <code>approved=1, collisions=0, oversoldBy=0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Write-Behind Durability Risk (RPO &gt; 0) &amp; Cold Warm-Up</div><div class="lz-nsub"><strong>RPO (Recovery Point Objective)</strong> is the maximum amount of data you can lose during an outage, measured in time (for example, if a Data Writer flushes to disk every 5 seconds, your RPO can be up to the last 5 seconds of RAM-only bookings). If a Processing Unit crashes after acknowledging a booking in RAM but before the Data Pump persists it to disk, that booking can be lost unless replicated synchronously to a backup replica or durable pump. After a full outage, <strong>Data Readers</strong> must reload active state from PostgreSQL before opening traffic.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing "Redis Cache-Aside" with Space-Based Architecture (and Putting Finite Inventory on Async Active-Active RAM).</strong> Adding a Redis cache in front of PostgreSQL for read-heavy pages (like <code>GET /v2/labs</code>) is <em>not</em> Space-Based Architecture — writes still go straight to PostgreSQL synchronously. True Space-Based Architecture moves <em>writes</em> into the in-memory grid with write-behind Data Pumps. That brings three real hazards teams underestimate: (1) <strong>data collisions</strong> if you use async active-active replication on scarce inventory instead of partitioned single-owner routing; (2) <strong>data loss window</strong> if a node dies or an LRU eviction policy silently drops dirty write-behind entries before Data Writers flush them; and (3) <strong>broken crash recovery</strong> if units accept traffic before Data Readers finish warming the grid.</p></div>

<h4>Space-Based trade-offs: what you gain, what you pay, and when NOT to use it</h4>
<ul>
  <li><strong>What you gain:</strong> Extreme <em>elasticity</em> and <em>write throughput</em> during unpredictable flash spikes (concert ticketing, flash sales, high-concurrency registration bursts, online bidding) plus ultra-low in-memory latency.</li>
  <li><strong>What you pay:</strong> High <em>architectural and operational complexity</em> (managing distributed RAM grids, partitioning/rebalancing, Data Pumps, Writers, Readers), <em>eventual persistence</em> (non-zero crash-loss window unless paired with durable queues/sync backup replicas), <em>expensive RAM hardware</em> (dataset must fit hot working memory), and <em>difficult load/chaos testing</em>.</li>
  <li><strong>When NOT to use Space-Based:</strong> Do <strong>not</strong> use it for routine enterprise CRUD, financial ledgers requiring strict synchronous ACID durability on every commit, datasets vastly larger than available RAM with random cold access, or small student/startup apps whose peak write load easily fits on one well-indexed PostgreSQL instance!</li>
</ul>

<h3>3. Serverless as an architectural style: FaaS + BaaS beyond "writing a Lambda"</h3>
<p>Many beginners think "Serverless" simply means "uploading a JavaScript file to AWS Lambda so I do not run <code>ssh</code>". Rooted in cloud-native elasticity patterns (such as those cataloged in Bill Wilder’s <em>Cloud Architecture Patterns</em>), <strong>Serverless Architecture</strong> evolved into a distinct distributed style composed of two halves: <strong>FaaS (Function as a Service)</strong> — tiny, stateless, short-lived event-triggered compute units managed by the cloud provider — paired with <strong>BaaS (Backend as a Service)</strong> — fully managed external services for state, auth, storage, and messaging (such as Object Storage like S3/R2, managed queues like SQS, managed NoSQL/SQL databases, and API Gateways). Of course servers still exist physically; "serverless" means <strong>server capacity planning, OS patching, and idle scaling disappear from your architecture’s operational boundary</strong>.</p>

<p><strong>Everyday analogy — Calling Grab rides vs. owning a company shuttle bus:</strong> Suppose your team needs airport pickups twice a week and occasionally 30 pickups on graduation day. Buying a bus, paying a full-time driver, and renting a garage 24/7 makes no sense — calling Grab (<strong>Serverless</strong>) costs zero when nobody travels and scales instantaneously when 30 guests land together. <em>Now flip the scenario:</em> if you run a busy university shuttle carrying passengers nonstop from 06:00 to 22:00 every single day, calling 500 Grab rides per hour costs far more than leasing one bus, and waiting 3 minutes for each driver pickup (<strong>cold start</strong>) ruins the schedule!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Event Triggers<br>&amp; API Gateway</span><span class="lz-v">HTTP routes (API Gateway), object-storage uploads (R2/S3 bucket events), queue messages (SQS/Kafka), or cron schedules invoke functions on demand.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Ephemeral<br>Stateless FaaS</span><span class="lz-v">Short-lived micro-VMs/containers spinning up on demand, running a single focused handler (e.g., <code>lab-photo-thumbnailer</code>), and scaling down to <strong>zero</strong> when idle. Local RAM and <code>/tmp</code> vanish without warning.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Concurrency Cap<br>&amp; DB Proxy</span><span class="lz-v">Hard <code>reservedConcurrency</code> limits prevent runaway bills, while connection proxies (PgBouncer / RDS Proxy) multiplex hundreds of ephemeral function instances onto a small pool of PostgreSQL connections.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Managed State<br>(BaaS Layer)</span><span class="lz-v">Because functions are stateless, <em>all</em> durable state lives outside in managed services: Object Storage (<code>uploads/raw/</code> → <code>uploads/processed/</code>), managed queues, DynamoDB/PostgreSQL, or managed auth.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Cost, Timeout<br>&amp; Trace Guardrails</span><span class="lz-v">Strict execution timeouts (<code>&lt;= 30s</code> for edge tasks), dead-letter queues for failed async invokes, distributed tracing across function hops, and hard budget alerts.</span></div>
</div>

<h4>Six architectural forces that define Serverless in production</h4>
<ol>
  <li><strong>Cold Starts vs. Warm Reuse:</strong> When a function scales from 0 to 1 (or bursts from 10 to 50 concurrent instances), the platform must boot a sandbox, load the runtime, and initialize your code before serving the request. A thin Node.js/TypeScript bundle initializes fast (hundreds of milliseconds), whereas a heavy framework runtime like unoptimized Spring Boot on the JVM can take multiple seconds (which is why AWS introduced SnapStart and GraalVM Native Image — see <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">Cloud AWS 8.3</a>). The most common platform-level mitigation on AWS Lambda is <strong>Provisioned Concurrency</strong>, which keeps a baseline of pre-initialized warm sandboxes ready — eliminating cold starts for that baseline, at the cost of a steady fixed fee that gives up part of Serverless’s scale-to-zero advantage. Subsequent requests hitting the same warm sandbox skip init and run in milliseconds.</li>
  <li><strong>Strict Statelessness &amp; Short Execution Caps:</strong> You must NEVER store shopping carts, booking locks, or user sessions in module-level variables or <code>/tmp</code> expecting the next request to hit the same instance. Furthermore, FaaS platforms enforce hard execution ceilings (typically seconds to at most ~15 minutes depending on provider, and API Gateways enforce even tighter ~29–30 second HTTP limits), making Serverless unfit for long-lived WebSocket connections, stateful game loops, or multi-hour video transcoding.</li>
  <li><strong>The Relational Database Connection Storm (and Concurrency Throttling):</strong> Traditional Express/Spring servers run 2–4 instances with a predictable pool of 10 connections each (20–40 total connections). In Serverless, if a burst spins up 30 concurrent instances and each opens a Prisma/HikariCP pool of 5 connections, <code>30 × 5 = 150</code> connections slam straight into PostgreSQL (default <code>max_connections = 100</code>) — triggering <code>FATAL: sorry, too many clients already</code>! You MUST place a connection pooler/proxy (PgBouncer / RDS Proxy) in front of PostgreSQL, use HTTP/serverless-friendly data APIs, or cap <code>reservedConcurrency</code>. <strong>Important sync vs. async distinction:</strong> <code>reservedConcurrency</code> does NOT magically queue synchronous HTTP requests — synchronous calls exceeding the cap are <strong>throttled/rejected immediately (HTTP 429)</strong>, whereas asynchronous triggers (e.g., S3/SNS) are buffered in Lambda’s internal event queue and retried automatically; if you need explicit durable queueing and backpressure in front of a function, place a queue like <strong>SQS</strong> ahead of it.</li>
  <li><strong>"Lambda Pinball" &amp; Distributed Monolith Risk:</strong> Splitting one domain into 40 tiny functions calling each other synchronously or chaining opaque bucket/queue triggers recreates the worst pain of microservices (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>) and Pinball EDA (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3</a>): brittle end-to-end debugging, cascading timeouts, and double-billing when Function A sits idle paying GB-seconds while awaiting Function B!</li>
  <li><strong>Cost Inversion at High Sustained Load:</strong> Pay-per-invocation is nearly free for sporadic traffic (2,000 invocations/month costs fractions of a cent in our Demo 1 model), but when traffic is continuous and massive 24/7 (50,000,000 invocations/month), per-invocation + GB-second + API Gateway + orchestration charges overtake a fixed-price always-on container or VPS.</li>
  <li><strong>Vendor Lock-In (Trigger &amp; BaaS Coupling):</strong> Your pure business logic can stay portable, but the glue — IAM policies, EventBridge rules, Step Functions state machines, proprietary trigger payloads, and managed BaaS SDKs — binds tightly to one cloud provider’s control plane.</li>
</ol>

<h4>At-least-once delivery, retries, and idempotency</h4>
<p>Most serverless event sources (such as S3/R2 bucket notifications, SQS, and async Lambda invokes) guarantee <strong>at-least-once delivery</strong>, NOT exactly-once. If a network blip occurs or your function times out right after writing a thumbnail, the platform retries and invokes the handler a second time with the exact same event. In LabFlow AI’s <code>lab-photo-thumbnailer</code>, you must make the handler <strong>idempotent</strong> by checking a deterministic <strong>idempotency key</strong> (such as <code>bucket + objectKey + eTag</code> or <code>messageId</code>) before updating database metadata or triggering downstream work, and wire a <strong>Dead-Letter Queue (DLQ)</strong> so malformed files fail into a quarantine queue after bounded retries instead of looping forever. You will implement full Inbox/Idempotency tables and Outbox patterns in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Auto-Scaling Serverless Functions Straight Into PostgreSQL (and Calling Function B Synchronously From Function A).</strong> Two classic beginner mistakes wreck Serverless projects on launch day. First, letting uncapped serverless concurrency open direct pools to PostgreSQL exhausts <code>max_connections</code> in seconds (you will watch 50 connections rejected live in Demo 1!). Second, having Function A invoke Function B synchronously over HTTP/SDK while waiting forces you to <strong>pay twice for the same wall-clock millisecond</strong> (both Function A and Function B bill GB-seconds simultaneously) and couples their timeouts. Always use a connection proxy + <code>reservedConcurrency</code> cap for SQL databases, and decouple multi-step serverless flows with queues or a managed workflow orchestrator instead of synchronous function-to-function waiting.</p></div>

<h4>Serverless trade-offs: what you gain, what you pay, and when NOT to use it</h4>
<ul>
  <li><strong>What you gain:</strong> <em>Scale-to-zero economics</em> for sporadic/bursty tasks, <em>near-zero infrastructure administration</em> (no OS patching or cluster capacity guessing), <em>instant burst parallelism</em>, and fast time-to-market for small event-driven edge utilities.</li>
  <li><strong>What you pay:</strong> <em>Cold-start tail latency</em> (and mitigating it with <strong>Provisioned Concurrency</strong> adds a steady fixed fee that gives up part of scale-to-zero), <em>unpredictable variable billing</em> (Denial-of-Wallet risk), <em>execution duration and statelessness constraints</em>, <em>at-least-once duplicate/retry handling</em>, <em>database connection amplification</em>, <em>harder local debugging/distributed tracing</em>, and <em>cloud vendor coupling</em>.</li>
  <li><strong>When NOT to use Serverless:</strong> Sustained 24/7 high-throughput data streams (cost inversion), ultra-low-latency p99 APIs intolerant of cold starts, long-lived stateful WebSockets/TCP connections, heavy continuous CPU/GPU jobs exceeding timeouts, or tightly coupled CRUD backends talking heavily to a single unpooled relational database.</li>
</ul>

<h3>4. Head-to-head comparison, security angle, real-world evidence &amp; Cloud Architecture Ch4</h3>
<p>Before deciding where Space-Based or Serverless fits inside LabFlow AI, compare both styles directly against an always-on Service-Based / Modular Monolith baseline (you will expand this into the full multi-style star-rating matrix in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>):</p>

<table>
<thead>
  <tr>
    <th>Architectural Dimension</th>
    <th>Space-Based Architecture</th>
    <th>Serverless Architecture (FaaS + BaaS)</th>
    <th>Always-On Container / Service-Based (Baseline)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Primary problem solved</strong></td>
    <td>Extreme concurrent write spikes that saturate a central database.</td>
    <td>Sporadic, bursty event-driven work that wastes money on idle 24/7 servers.</td>
    <td>Steady daily CRUD APIs, predictable traffic, strong ACID consistency.</td>
  </tr>
  <tr>
    <td><strong>Where active state lives</strong></td>
    <td>Distributed in-memory Data Grid inside Processing Units; async flush to DB.</td>
    <td>External managed BaaS only (Object Storage, Queues, Managed DB); compute is stateless.</td>
    <td>Relational DB (PostgreSQL) + optional Redis read cache.</td>
  </tr>
  <tr>
    <td><strong>Latency profile</strong></td>
    <td>Sub-millisecond to low-ms RAM speed (zero DB roundtrip on hot path).</td>
    <td>Fast when warm; variable <strong>cold-start spikes</strong> on scale-out or idle wakeup.</td>
    <td>Predictable low latency (no cold starts while containers stay warm).</td>
  </tr>
  <tr>
    <td><strong>Cost curve</strong></td>
    <td>High fixed cost (RAM-heavy cluster nodes + grid middleware).</td>
    <td>Near-zero at idle; rises linearly with volume → <strong>cost inversion</strong> at sustained 24/7 scale.</td>
    <td>Flat predictable monthly cost (VPS or reserved containers).</td>
  </tr>
  <tr>
    <td><strong>Data consistency hazard</strong></td>
    <td>Data collisions on async replicated grids; RPO &gt; 0 crash window before Data Writer flush.</td>
    <td>Eventual consistency across BaaS triggers; duplicate invocations require idempotency.</td>
    <td>Single-DB ACID transactions (strongest consistency, simplest recovery).</td>
  </tr>
  <tr>
    <td><strong>Operational complexity</strong></td>
    <td>Very High (partitioning, Data Pumps/Writers/Readers, cluster warm-up).</td>
    <td>Low infrastructure ops, but Medium–High distributed tracing, IAM &amp; billing governance.</td>
    <td>Low–Moderate (Docker Compose / managed container service).</td>
  </tr>
  <tr>
    <td><strong>Best LabFlow AI fit</strong></td>
    <td><em>Only if proven needed:</em> partitioned in-memory reservation counter for 09:00 exam-week registration spikes.</td>
    <td>Equipment photo thumbnails (R2/S3 trigger), on-demand PDF safety certificates, nightly cleanup cron.</td>
    <td>Core bookings, auth, room catalog, continuous lab-hours IoT ingestion.</td>
  </tr>
</tbody>
</table>

<p>Use this 4-step architectural decision flow whenever a teammate proposes Space-Based or Serverless for a new workload:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Shape</span><span class="lz-t">Check Traffic Continuity</span><span class="lz-d">Is the workload sporadic/idle most of the time (minutes/day) or steady 24/7? Sporadic short-lived tasks lean <strong>Serverless</strong>; steady 24/7 load leans <strong>Always-On Container</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Bottleneck</span><span class="lz-t">Measure DB Write Wall</span><span class="lz-d">Have load tests <em>proven</em> PostgreSQL cannot absorb peak writes even with indexes, pooling, and Redis read cache? If no, do NOT adopt Space-Based complexity.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Invariant</span><span class="lz-t">Check Finite Inventory</span><span class="lz-d">If using Space-Based for scarce slots/stock, mandate <strong>partitioned single-owner routing</strong> + durable Data Pump + Data Reader warm-up (never async active-active for finite stock).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Guardrails</span><span class="lz-t">Lock Cost &amp; DB Caps</span><span class="lz-d">For Serverless, mandate <code>timeoutSeconds</code>, <code>reservedConcurrency</code>, separate storage input/output prefixes, and a DB connection proxy before shipping to production.</span></div>
</div>

<ul>
  <li><strong>How to prove the Step 2 bottleneck before considering Space-Based:</strong> Run a write-heavy load test (e.g., with <code>k6</code>) and inspect three PostgreSQL signals together — <strong>write p95/p99 latency</strong>, <strong>active vs. waiting connections</strong> (<code>pg_stat_activity</code>), and <strong>row/table lock waits</strong> (<code>pg_locks</code> / wait events). Only when those metrics still saturate after indexing, connection pooling, and Redis read caching do you have real evidence for Space-Based (you will practice measuring these hands-on in the upcoming <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> course).</li>
</ul>

<h4>4.1 Security angle — Denial of Wallet (Serverless) &amp; Unprotected In-Memory Grid Exposure (Space-Based)</h4>
<p>Every architectural style changes what an attacker (or a careless bug) can exploit:</p>
<ul>
  <li><strong>Serverless — Denial of Wallet (DoW) &amp; Recursive Storage Loops:</strong> On a fixed-price VPS, a traffic flood slows down the site or triggers rate-limit 429/503 responses, yet your monthly invoice stays capped. On pay-per-use Serverless, an attacker spamming an unthrottled endpoint — or an accidental infinite storage trigger where <code>photo-resizer</code> listens on <code>uploads/</code> and writes resized thumbnails back into <code>uploads/</code> — can fire millions of invocations in minutes and convert a bug or DDoS into a massive cloud bill! <strong>Defense:</strong> set hard <code>reservedConcurrency</code> ceilings per function, enforce WAF/API Gateway rate limits, strictly separate storage trigger prefixes (<code>uploads/raw/</code> → <code>uploads/processed/</code>), add recursion-depth guards, and configure automated billing alarms/kill-switches.</li>
  <li><strong>Space-Based — Unauthenticated Data Grid Access &amp; Dirty-Queue Eviction Poisoning:</strong> Because Processing Units communicate rapidly over an internal VPC, teams frequently skip TLS and ACLs on in-memory grids (Redis/Hazelcast/Ignite). If a single compromised container or SSRF bug reaches the grid port, the attacker can silently tamper with live RAM state (for example, awarding themselves unlimited lab hours) and watch the Data Writer dutifully persist the forged record to PostgreSQL! Worse, if the grid uses an LRU eviction policy (<code>allkeys-lru</code>) on memory holding unflushed write-behind mutations, flooding the grid with junk keys can silently evict real student bookings before they ever reach PostgreSQL. <strong>Defense:</strong> mandate TLS/mTLS + per-unit ACL authentication, isolate grid ports from public/untrusted subnets, configure <code>noeviction</code> on dirty write-behind queues, and validate integrity/signatures inside Data Writers.</li>
</ul>

<h4>4.2 Real-world industry evidence (Prime Video 2023), Space-Based failure reality &amp; cuongthai.com check</h4>
<p><strong>Real-world case (Serverless) — Amazon Prime Video Audio/Video Quality Monitoring Service (2023):</strong> On the official Prime Video Tech blog (2023), the engineering team documented how they initially built a video quality analysis service using distributed serverless components — AWS Step Functions orchestrating Lambda functions that passed extracted video frames through Amazon S3 buckets between stages. Under high, continuous frame-by-frame volume, the team reported hitting scaling limits and paying heavily for Step Functions state transitions and intermediate S3 tier-1 read/write requests. By consolidating those tightly coupled, high-volume processing stages into a single running process (keeping frames in local memory instead of shipping them through external storage and orchestrator hops at every step), the Prime Video team reported both scaling beyond their previous ceiling and reducing infrastructure costs by over 90% for that specific monitoring service. <em>The accurate architectural lesson is NOT "serverless is bad"</em> — AWS themselves run enormous serverless workloads elsewhere — the lesson is that <strong>high-volume, continuous pipelines with heavy intermediate data transfer invert serverless economics and belong in long-lived processes</strong>.</p>

<p><strong>Space-Based evidence &amp; real incident lessons (transparent note):</strong> Unlike Serverless’s public Prime Video case study, we do <em>not</em> cite a named public Space-Based outage post-mortem with unverified numbers here. Instead, Richards &amp; Ford (2020) document <strong>data collisions</strong> on asynchronously replicated active-active grids in high-concurrency ticketing and auction bursts as Space-Based’s signature failure mode (and the official Redis documentation warns that async replication failover can drop acknowledged writes when a primary crashes before replicating). Two documented production incidents on <code>cuongthai.com</code> reinforce those exact lessons in real life: (1) <strong>Cloudflare’s HTTP 524 (~100–125s) synchronous wall</strong> proved why slow processing must leave the synchronous request path (buffered asynchronously rather than blocking clients), and (2) the <strong>19–20/08/2026 concurrent desktop-release race</strong> — where overlapping sessions triggered 11 version bumps in 4.5 hours and two duplicate builds on the same release because CI concurrency only queued instead of enforcing a single-owner lock — illustrates why uncoordinated concurrent writes on scarce state require <strong>single-owner routing and explicit mutual-exclusion gates</strong>.</p>

<div class="note-ct">
  <p><strong>Reality check from <code>cuongthai.com</code> (real production lessons):</strong> Look at how the actual <code>cuongthai.com</code> stack maps onto Lesson 4.4’s trade-offs:</p>
  <ul>
    <li><strong>Why <code>cuongthai.com</code> does NOT use Space-Based Architecture:</strong> The entire platform runs on <strong>one 6 GB RAM VPS</strong> (Cloudflare → <code>nginx</code> → Docker Compose with Next.js, Express + TypeScript, PostgreSQL via Prisma, and Redis, plus Cloudflare R2 for media). Without measured evidence showing write contention saturating PostgreSQL on this setup, adding a distributed write-behind in-memory grid is unnecessary and would only introduce collision bugs and crash-recovery risk.</li>
    <li><strong>Timeout boundaries &amp; offloading heavy, sporadic work from the VPS:</strong> Cloudflare terminates synchronous HTTP requests after <strong>~100–125 seconds (HTTP 524)</strong>, which already forced long-running AI tasks off the synchronous HTTP path (mirroring Serverless API Gateway/function timeout constraints). Similarly, Docker image builds used to run on that 6 GB VPS until parallel builds triggered OOM <code>Exited (137)</code> and <code>7.6 GB</code> of build cache threatened PostgreSQL’s disk — so heavy, sporadic work was offloaded from the VPS: builds moved to a 12-core/31 GB home machine, and weekly VPS disk cleanup runs on a <strong>GitHub Actions cron</strong> runner. Neither is FaaS (they run on a private machine / CI runner), yet both follow the same architectural spirit as Serverless: keep heavy, infrequent edge tasks off the core always-on VPS.</li>
    <li><strong>Denial-of-Wallet discipline in practice:</strong> On <code>cuongthai.com</code>’s AI features, forgetting one environment variable once caused a background morning briefing job to run automatically every morning and bill tokens on its own. That real lesson led to hard cost guardrails: <strong>per-user daily token caps</strong> (with safe defaults even if env vars are omitted), <strong>two-tier daily money caps</strong> (soft cap disables background AI, hard cap halts all AI), and <strong>background AI jobs OFF by default</strong> — the exact cost-governance mindset every Serverless architect needs!</li>
  </ul>
</div>

<h4>4.3 Where Lesson 4.4 stops — and what Cloud Architecture Ch4 &amp; Lesson 4.5 cover next</h4>
<p>This lesson teaches <em>when and why</em> to pick Space-Based or Serverless as software architectural styles. For deep cloud-provider implementation mechanics — picking between VMs, containers, Kubernetes, and serverless compute, designing auto-scaling policies, wiring AWS EventBridge + Step Functions + API Gateway, and optimizing ARM/Graviton/Spot pricing — follow the upcoming Chapter 4 of the <a href="/courses/cloud-architecture">Cloud Architecture</a> course (specifically upcoming lessons <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-1-cay-quyet-dinh">4.1 Compute Decision Tree</a>, <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-2-autoscaling">4.2 Auto-Scaling Patterns</a>, <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-3-serverless-kien-truc">4.3 Serverless Architecture Patterns</a>, and <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-4-gia-may">4.4 Price-Performance &amp; Sizing</a>). Next in this course, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a> pulls all eight styles from Chapters 3 and 4 into one star-rating matrix, introduces architectural quanta, and locks in the overall style decision for LabFlow AI.</p>

<h4>4.4 Architectural Decision Record for LabFlow AI: ADR-0027</h4>
<p>Extending <code>ADR-0024</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>), <code>ADR-0025</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>), and <code>ADR-0026</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3</a>), we record a crisp boundary for Space-Based and Serverless inside LabFlow AI. Full markdown file saved in <code>chay/swarch-4-4-space-serverless/ADR-0027-space-and-serverless-boundaries.md</code>:</p>

<pre><code class="language-text"># ADR-0027: Selective Use of Space-Based Buffering and Serverless Functions in LabFlow AI

- Status: Accepted (Extends ADR-0024, ADR-0025, and ADR-0026)
- Characteristics Prioritized: Elasticity for bursty tasks, Cost predictability, Operational simplicity (4-student team)

## Decision
1. Core CRUD &amp; Steady IoT Ingestion: STAY always-on (Service-Based / Modular Monolith + PostgreSQL + Redis).
   Do NOT put routine CRUD onto a full Space-Based grid or 100% Serverless FaaS.
2. Space-Based Reserve Gate (Conditional): ONLY if load testing proves exam-week registration writes
   breach 500 concurrent writes/sec on PostgreSQL, isolate ONLY the hot reservation counter onto a
   partitioned single-owner in-memory grid with durable Data Pumps, TLS/ACL, noeviction dirty queue,
   and mandatory Data Reader warm-up gate.
3. Serverless (FaaS) Scope: APPROVED ONLY for sporadic, stateless, short-lived edge jobs:
   - Lab photo thumbnailing triggered by object storage (strict prefix split: uploads/raw/ -&gt; uploads/processed/)
   - On-demand semester PDF lab safety certificate watermarking
   - Scheduled nightly orphan-file cleanup
   Mandatory CI Guardrails: timeoutSeconds &lt;= 30, reservedConcurrency cap, DB connection proxy
   (reservedConcurrency * poolPerInstance &lt;= 70% of dbMaxConnections), zero /tmp or module durable state.

## Rejected Alternatives
- Full Space-Based Architecture for all LabFlow AI: Excessive grid/collision/recovery complexity for 4 devs.
- 100% Serverless Backend: Cold-start tail latency, PostgreSQL connection storms, and cost inversion on steady IoT.</code></pre>

<h3>5. Hands-on walkthrough on your machine (Node.js/TypeScript + OpenJDK 21 + Spring Boot counterpart)</h3>
<p>All four demos below run locally in pure TypeScript + built-in <code>node:sqlite</code> / <code>node:test</code> + OpenJDK 21 with zero external packages or cloud bills (measured on the authoring machine <code>macOS arm64, Node v26.8.1</code> — your test timings will vary). First check your Node version with <code>node -v</code>; note that <code>node:sqlite</code> may print an <code>ExperimentalWarning</code> in your terminal — that is normal and does not indicate an error:</p>

<table>
<thead>
  <tr>
    <th>Your <code>node -v</code> output</th>
    <th>How to run the <code>.ts</code> demos</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Node &gt;= 22.18</strong> (including Node 24/26)</td>
    <td>Run directly: <code>node chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code></td>
  </tr>
  <tr>
    <td><strong>Node 22.13 – 22.17</strong> (Node 20 lacks <code>node:sqlite</code> → upgrade to Node 22 LTS)</td>
    <td>Add the type-stripping flag: <code>node --experimental-strip-types chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code></td>
  </tr>
</tbody>
</table>

<h4>Demo 1: Space-Based flash-spike absorption &amp; data collision vs. Serverless cold start, DB storm, DoW loop &amp; cost inversion</h4>
<p>Inspect and run <code>chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code>. Notice how Part 1 uses a real in-memory SQLite database via <code>node:sqlite</code> as the backing database fed by an asynchronous write-behind Data Pump, Part 2 reproduces the 15 ms async replication collision on <code>OSC-204</code> and eliminates it with single-owner key hashing, Part 3 demonstrates cold starts, PostgreSQL <code>max_connections</code> exhaustion, and recursive storage billing loops, and Part 4 prints a transparent back-of-the-envelope cost-inversion calculation (explicit assumptions: <code>$0.20 / 1M requests</code> + <code>$0.00001667 / GB-sec</code> at 256 MB / 150 ms vs. <code>$12.00 / month</code> flat always-on container — plug in your own provider’s prices to verify!):</p>

<pre><code class="language-bash">node chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code></pre>

<div class="out">=== PART 1: SPACE-BASED FLASH SPIKE (60 REQUESTS, 40 SEATS) ===
directCentralDbBurst requests=60 pool=4 queueLimit=20 accepted=24 timedOut503=36
spaceGridInMemory requests=60 seats=40 ramBooked=40 ramSoldOut=20 queuedInDataPump=40
dataWriterFlush batches=3 sqlitePersisted=40 pendingPumpQueue=0 durableMatch=true

=== PART 2: SPACE-BASED DATA COLLISION (LAST OSCILLOSCOPE OSC-204) ===
replicatedAsyncGrid lagMs=15 initialStock=1 approved=2 buyers=[SE180101@PU-A,SE180202@PU-B] collisions=1 oversoldBy=1
partitionedOwnerGrid key=OSC-204 owner=PU-1 approved=1 rejected=[SE180202:SOLD_OUT] collisions=0 oversoldBy=0

=== PART 3: SERVERLESS HAZARDS &amp; GUARDRAILS ===
serverlessColdStartModel runtime=node22-thin-fn coldMs=158 warmMs=18 ratio=8.8x
serverlessColdStartModel runtime=jvm-spring-no-snapstart coldMs=2422 warmMs=22 ratio=110.1x
serverlessDirectDbStorm instances=30 poolEach=5 pgMax=100 opened=100 rejectedTooManyClients=50
serverlessWithProxyAndCap burst=30 reservedConcurrency=10 throttledSync429=20 logicalClientConns=50 simulatedProxyBackendConns=20 rejectedTooManyClients=0
dowGuardBadSamePrefix input=uploads/ output=uploads/ invocations=5 status=BLOCKED_RECURSION_LOOP
dowGuardCleanSplitPrefix input=uploads/raw/ output=uploads/processed/ invocations=1 status=COMPLETED

=== PART 4: ILLUSTRATIVE COST-INVERSION MODEL (BACK-OF-THE-ENVELOPE) ===
costModel profile=bursty-pdf-certificates invocations=2000 serverlessUsd=0.00 alwaysOnUsd=12.00 cheaper=SERVERLESS
costModel profile=moderate-daily-webhooks invocations=500000 serverlessUsd=0.41 alwaysOnUsd=12.00 cheaper=SERVERLESS
costModel profile=sustained-24x7-iot-frames invocations=50000000 serverlessUsd=41.26 alwaysOnUsd=12.00 cheaper=ALWAYS_ON_CONTAINER</div>

<p><em>Simulation disclaimer:</em> The numeric parameters in <strong>Part 1</strong> (<code>pool=4, queueLimit=20</code>) and <strong>Part 3</strong> (<code>coldInitMs</code>, <code>simulatedProxyBackendConns=20</code>) are illustrative simulation parameters chosen to make each mechanism visible on one laptop — do NOT treat them as live PostgreSQL, PgBouncer, or AWS Lambda benchmarks.</p>

<p>Read those four sections side by side. In <strong>Part 1</strong>, a simultaneous 60-request registration spike hitting a tight simulated DB pool rejects <code>36</code> students with 503 timeouts, whereas 3 sharded Processing Units absorb all 60 requests in RAM (<code>ramBooked=40, ramSoldOut=20</code>) and drain the 40 mutations cleanly into SQLite in 3 Data Writer batches (<code>sqlitePersisted=40, durableMatch=true</code>). In <strong>Part 2</strong>, async active-active replication across <code>PU-A</code> and <code>PU-B</code> oversells the last <code>OSC-204</code> (<code>collisions=1, oversoldBy=1</code>), while hashing <code>OSC-204</code> to single owner <code>PU-1</code> rejects the second buyer cleanly (<code>collisions=0</code>). In <strong>Part 3</strong>, notice how 30 concurrent Serverless instances with 5 connections each slam into <code>pgMax=100</code> and drop <code>50</code> connection attempts, whereas capping <code>reservedConcurrency=10</code> throttles the 20 excess synchronous calls with HTTP 429 (<code>throttledSync429=20</code> — Lambda does not queue sync calls; place SQS ahead if you want explicit buffering, while async triggers use Lambda’s internal retry queue), keeping active logical pools at <code>10 × 5 = 50</code> (<code>logicalClientConns=50</code>, already within <code>ADR-0027</code>’s <code>&lt;= 70</code> budget) and multiplexing them through a simulated proxy backend ceiling of <code>20</code> connections (<code>simulatedProxyBackendConns=20, rejectedTooManyClients=0</code>); and separating <code>uploads/raw/</code> from <code>uploads/processed/</code> stops the Denial-of-Wallet recursion loop in 1 invocation. Finally, <strong>Part 4</strong> reveals cost inversion numerically: 2,000 sporadic PDF certificates cost fractions of a cent (<code>~$0.002</code>, rounded to <code>0.00</code>) vs. <code>$12.00</code> always-on, whereas 50 million continuous 24/7 IoT frame invocations reach <code>$41.26</code> — over 3× higher than the flat container!</p>

<h4>Demo 2: Static CI Fitness Auditor for Space-Based &amp; Serverless (catching 6 hazards before merge)</h4>
<p>Just as we automated EDA checks in Lesson 4.3, <code>02-space-serverless-auditor.ts</code> inspects two architecture folders — <code>arch-clean/</code> and <code>arch-bad/</code> (each containing <code>manifest.json</code> and its serverless handler file) — and enforces six automated fitness rules (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>): <code>SPACE_DATA_COLLISION_RISK</code>, <code>SPACE_UNPROTECTED_GRID</code>, <code>SPACE_MISSING_WARMUP_READER</code>, <code>SERVERLESS_DB_STORM_RISK</code>, <code>SERVERLESS_RECURSION_OR_DOW</code>, and <code>SERVERLESS_STATEFUL_OR_LONGRUN</code>:</p>

<pre><code class="language-bash">node chay/swarch-4-4-space-serverless/02-space-serverless-auditor.ts</code></pre>

<div class="out">=== AUDIT labflow-hybrid-clean: verdict=PASS violations=0 ===
=== AUDIT labflow-anti-pattern-bad: verdict=FAIL violations=6 ===
  [SPACE_DATA_COLLISION_RISK] labflow-anti-pattern-bad -&gt; hotMutableKeys=[seat_inventory,oscilloscope_stock] on replicated-async-active-active grid (use partitioned-single-owner routing)
  [SPACE_UNPROTECTED_GRID] labflow-anti-pattern-bad -&gt; tls=false acl=false dirtyEviction=allkeys-lru (must enable TLS+ACL and noeviction)
  [SPACE_MISSING_WARMUP_READER] labflow-anti-pattern-bad -&gt; processing units accept live traffic without Data Reader warm-up readiness gate
  [SERVERLESS_DB_STORM_RISK] photo-resizer-loop -&gt; usesConnectionProxy=false reservedConcurrency=0 pool=5 exceeds safe DB budget=70
  [SERVERLESS_RECURSION_OR_DOW] photo-resizer-loop -&gt; inputPrefix="uploads/" outputPrefix="uploads/" timeout=0s reservedConcurrency=0
  [SERVERLESS_STATEFUL_OR_LONGRUN] photo-resizer-loop (handlers/bad-fn.ts) -&gt; localState=true workloadShape=sustained-24x7-stream expectedMaxDurationSec=180</div>

<h4>Demo 3: Wiring the fitness gate into CI with <code>node:test</code></h4>
<p>Run the automated test suite that verifies both the static 6-rule auditor and the live runtime assertions from Demo 1:</p>

<pre><code class="language-bash">node --test chay/swarch-4-4-space-serverless/03-space-serverless-fitness.test.ts</code></pre>

<div class="out">▶ LabFlow AI Space-Based &amp; Serverless Fitness Gates
  ✔ passes clean hybrid architecture with partitioned grid, TLS/ACL, warm-up gate, DB proxy and DoW caps (0.787541ms)
  ✔ catches all 6 hazards in bad architecture (collision, unprotected grid, no warm-up, DB storm, DoW loop, stateful/longrun) (0.556834ms)
  ✔ runtime verifies partitioned grid avoids collisions, flushes durably to SQLite, and guards DB storm + DoW recursion (79.795375ms)
✔ LabFlow AI Space-Based &amp; Serverless Fitness Gates (81.755792ms)
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 165.284459</div>

<h4>Demo 4 &amp; Spring Boot Counterpart: OpenJDK 21 Guard + Hazelcast MapStore &amp; Spring Cloud Function</h4>
<p>If your team works in Java 21 / Spring Boot, you can run the exact same 6-rule manifest and handler guard as a single-file OpenJDK 21 program with zero dependencies:</p>

<pre><code class="language-bash">java chay/swarch-4-4-space-serverless/04-JavaSpaceServerlessGuard.java</code></pre>

<div class="out">JavaSpaceServerlessGuard[labflow-hybrid-clean]: verdict=PASS violations=0
JavaSpaceServerlessGuard[labflow-anti-pattern-bad]: verdict=FAIL violations=6
  - [SPACE_DATA_COLLISION_RISK] labflow-anti-pattern-bad uses replicated-async-active-active on hot mutable keys
  - [SPACE_UNPROTECTED_GRID] labflow-anti-pattern-bad tls=false acl=false eviction=allkeys-lru
  - [SPACE_MISSING_WARMUP_READER] labflow-anti-pattern-bad missing Data Reader warm-up gate
  - [SERVERLESS_DB_STORM_RISK] photo-resizer-loop
  - [SERVERLESS_RECURSION_OR_DOW] photo-resizer-loop
  - [SERVERLESS_STATEFUL_OR_LONGRUN] photo-resizer-loop (handlers/bad-fn.ts)</div>

<p><strong>Spring Boot counterpart (illustrative only — not executed in this lesson; requires Spring Boot 3.x, Hazelcast, and Spring Cloud Function runtime; equivalent write-behind, collision prevention, and static guard behavior ran live in Demos 1–4 above):</strong> In the Java/Spring ecosystem, Space-Based Processing Units are commonly built with embedded <strong>Hazelcast</strong> or <strong>Apache Ignite</strong> using a partitioned <code>IMap</code> plus an asynchronous write-behind <code>MapStore</code> (acting as the Data Writer + Data Reader), while portable Serverless handlers are written as plain <code>java.util.function.Function</code> beans via <strong>Spring Cloud Function</strong> (deployed with AWS Lambda SnapStart or GraalVM Native Image to tame JVM cold starts):</p>

<pre><code class="language-java">// Spring Boot + Hazelcast (Space-Based write-behind MapStore — illustrative only)
@Configuration
public class LabSeatGridConfig {
    @Bean
    public Config hazelcastConfig(LabSeatMapStore seatMapStore) {
        Config cfg = new Config();
        MapConfig seatMap = new MapConfig("lab-seat-inventory")
            .setBackupCount(1) // 1 synchronous backup replica on a peer PU
            .setMapStoreConfig(new MapStoreConfig()
                .setImplementation(seatMapStore)
                .setWriteDelaySeconds(5)  // Asynchronous write-behind (Data Pump -&gt; Data Writer)
                .setWriteBatchSize(50)
                .setInitialLoadMode(MapStoreConfig.InitialLoadMode.EAGER)); // Data Reader warm-up!
        cfg.addMapConfig(seatMap);
        return cfg;
    }
}

// Data Writer + Data Reader skeleton behind Hazelcast's MapStore&lt;K, V&gt; (illustrative only)
@Component
public class LabSeatMapStore implements MapStore&lt;String, Integer&gt; {
    @Override public void store(String slotId, Integer seatsLeft) { /* upsert single row to PostgreSQL */ }
    @Override public void storeAll(Map&lt;String, Integer&gt; batch) { /* batch-flush dirty RAM entries (Data Writer) */ }
    @Override public void delete(String slotId) { /* delete row in PostgreSQL */ }
    @Override public void deleteAll(Collection&lt;String&gt; keys) { /* batch-delete rows in PostgreSQL */ }
    @Override public Integer load(String slotId) { /* load one slot from PostgreSQL on cache miss */ return null; }
    @Override public Map&lt;String, Integer&gt; loadAll(Collection&lt;String&gt; keys) { /* batch-hydrate RAM (Data Reader) */ return Map.of(); }
    @Override public Iterable&lt;String&gt; loadAllKeys() { /* list active slot IDs to warm up on EAGER startup */ return List.of(); }
}

// Spring Cloud Function (Serverless FaaS handler — illustrative only)
@Configuration
public class ThumbnailFunctionConfig {
    @Bean
    public Function&lt;StorageUploadEvent, ThumbnailResult&gt; labPhotoThumbnailer() {
        return event -&gt; {
            if (!event.key().startsWith("uploads/raw/")) {
                return ThumbnailResult.skipped(event.key()); // Guard against recursive trigger loop!
            }
            String outKey = event.key().replace("uploads/raw/", "uploads/processed/");
            return ThumbnailResult.created(event.bucket(), outKey);
        };
    }
}</code></pre>

<ul>
  <li><strong>Role of each <code>MapStore&lt;K, V&gt;</code> method:</strong> <code>store</code> / <code>storeAll</code> (plus <code>delete</code> / <code>deleteAll</code>) act as the <strong>Data Writer</strong> flushing dirty RAM updates to PostgreSQL in batches every <code>writeDelaySeconds</code>; <code>load</code> / <code>loadAll</code> read missing keys from PostgreSQL; and <code>loadAllKeys</code> acts as the <strong>Data Reader</strong> entry point when <code>InitialLoadMode.EAGER</code> warms the entire RAM grid before traffic opens.</li>
</ul>

<h3>6. How teams do this in production</h3>
<ul>
  <li><strong>Prove the database bottleneck with a load test BEFORE reaching for Space-Based:</strong> Real teams never start a project with an in-memory data grid. They first tune PostgreSQL indexes, add connection pooling (PgBouncer), apply Redis read caching, and run load tests (you will practice load testing in the upcoming <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> course). Only when <em>measured</em> concurrent writes genuinely overwhelm the primary DB do they carve out just that hot path (such as ticket inventory or flash-sale counters) into a partitioned in-memory grid.</li>
  <li><strong>Keep Serverless functions focused and decoupled from relational pools:</strong> Production teams isolate Serverless to clear event-driven edges (media processing, webhooks, scheduled jobs, BFF endpoints over DynamoDB/HTTP APIs). Whenever a function must touch PostgreSQL, they put RDS Proxy / PgBouncer in front, set <code>reservedConcurrency</code>, and enforce a strict budget alert before deploying to production.</li>
  <li><strong>Run chaos and billing drills:</strong> For Space-Based clusters, SRE teams deliberately kill a Processing Unit mid-spike to verify whether unflushed Data Pump entries survive and how long Data Readers take to warm a replacement node. For Serverless, teams review monthly cost-per-million-requests to spot workloads drifting past the cost-inversion line into always-on container territory.</li>
  <li><strong>Handling client/PM hype in outsourcing (e.g., FPT Software):</strong> When a client says <em>"Make the entire ERP backend 100% Serverless because we heard it is free and infinitely scalable"</em>, never dismiss them with buzzwords. Show a 5-line back-of-the-envelope comparison (just like Demo 1 Part 4): contrast sporadic tasks where Serverless saves dramatically against continuous high-volume endpoints where cold starts, PostgreSQL connection proxy costs, and per-request pricing invert — then propose a clean <code>ADR</code> hybrid combining always-on containers for core APIs and Serverless for sporadic media/report/cron jobs.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "What makes Space-Based Architecture different from simply adding a Redis cache in front of PostgreSQL?"</strong>
    <p><strong>Sample answer:</strong> With standard cache-aside Redis, reads can hit RAM, but <em>writes still go synchronously to the central database</em> — so under an extreme write flash spike, PostgreSQL still becomes the bottleneck. Space-Based Architecture removes the central database from the synchronous request path completely: Processing Units hold and mutate active state directly in a distributed in-memory Data Grid, while asynchronous Data Pumps and Data Writers persist changes to the database in the background.</p>
    <p><strong>Follow-up "why?":</strong> <em>"What is the biggest danger of moving writes to RAM first?"</em> → A crash before the Data Pump persists dirty entries creates a data-loss window (RPO &gt; 0), and async replication between Processing Units can cause data collisions on finite inventory unless you partition by key.</p>
    <p><strong>Common mistake:</strong> Answering "Space-Based just means using Redis instead of SQL" without mentioning Processing Units, write-behind Data Pumps/Writers, or Data Reader warm-up.</p>
  </li>
  <li><strong>[Junior · 1–2 years] "Our team moved an image-processing endpoint to AWS Lambda, and during a student submission deadline PostgreSQL crashed with <code>too many clients already</code>. Why did that happen and how do you fix it?"</strong>
    <p><strong>Sample answer:</strong> Serverless scales compute horizontally per concurrent request. If 30 concurrent Lambda instances spin up and each initializes a 5-connection pool, they demand 150 PostgreSQL connections at once, blowing past default <code>max_connections=100</code>. Fix it by placing a connection proxy (RDS Proxy or PgBouncer) in front of PostgreSQL, capping <code>reservedConcurrency</code> so worst-case connections stay within DB budget, or decoupling the function from PostgreSQL entirely by emitting a completion event to a queue consumed by a fixed-pool worker.</p>
    <p><strong>Follow-up "why?":</strong> <em>"Why not just raise PostgreSQL <code>max_connections</code> to 5,000?"</em> → Each PostgreSQL backend process consumes significant RAM and causes lock/context-switch thrashing at high counts; pooling at a proxy is far more efficient and predictable.</p>
    <p><strong>Common mistake:</strong> Suggesting "just create a new DB connection inside the handler and close it every request" — under bursts, connection handshakes still overwhelm PostgreSQL CPU and latency.</p>
  </li>
  <li><strong>[Mid · 2–3 years] "In a Space-Based ticket reservation system, two Processing Units both sold the last seat during a spike. How did this happen and how do you redesign the grid?"</strong>
    <p><strong>Sample answer:</strong> That is a classic <strong>data collision</strong> caused by using an active-active <em>replicated</em> in-memory grid with asynchronous replication lag: both units read local <code>seats=1</code> before the first unit’s update arrived over the network. Redesign it to a <strong>partitioned (distributed) grid</strong> where the Messaging Grid routes every request for a given event/seat key via consistent hashing to a single owner Processing Unit (with a synchronous backup replica for failover, not concurrent active-active writes).</p>
    <p><strong>Follow-up "why?":</strong> <em>"What happens if that owner unit crashes?"</em> → The Deployment Manager/Data Grid promotes the synchronous backup replica to owner and re-routes traffic; if the entire cluster restarts cold, Data Readers hydrate state from PostgreSQL before opening the readiness gate.</p>
    <p><strong>Common mistake:</strong> Trying to fix it with a distributed lock across every Processing Unit on every click, which re-introduces a synchronous central bottleneck and defeats the speed of Space-Based Architecture.</p>
  </li>
  <li><strong>[Senior · 3+ years] "When does Serverless become MORE expensive or slower than always-on containers? Cite a real architectural example."</strong>
    <p><strong>Sample answer:</strong> Serverless shines for sporadic, spiky, event-driven workloads that scale to zero. It inverts on cost and latency when traffic is <strong>continuous 24/7 at high volume</strong>, when steps pass large payloads through intermediate storage/orchestrators, or when synchronous p99 latency cannot tolerate cold starts. A famous documented example is Amazon Prime Video’s 2023 audio/video monitoring service: running high-volume frame processing across Step Functions, Lambda, and intermediate S3 buckets hit scaling limits and high orchestration/storage costs; consolidating those tightly coupled stages into a single process eliminated intermediate transfers and, as the Prime Video team reported, cut costs drastically.</p>
    <p><strong>Follow-up "why?":</strong> <em>"How do you prevent a single runaway Serverless bug from blowing up the company cloud bill?"</em> → Enforce <code>reservedConcurrency</code> caps, strict timeouts, prefix separation on storage triggers (preventing recursive loops), WAF rate limits, and automated CI fitness checks + billing circuit breakers.</p>
    <p><strong>Common mistake:</strong> Taking an extreme stance ("Serverless is always cheaper" or "Prime Video proved Serverless is dead") instead of matching compute economics to the specific traffic profile.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code> and verify all four output sections: check <code>durableMatch=true</code> in Part 1, compare <code>collisions=1</code> vs. <code>collisions=0</code> in Part 2, compare <code>rejectedTooManyClients=50</code> vs. <code>0</code> in Part 3, and note the exact cost-inversion flip in Part 4.</li>
  <li>Run <code>node chay/swarch-4-4-space-serverless/02-space-serverless-auditor.ts</code> and inspect all six violations caught inside <code>chay/swarch-4-4-space-serverless/arch-bad/</code>.</li>
  <li>On a temporary copy of <code>arch-bad/manifest.json</code> and <code>arch-bad/handlers/bad-fn.ts</code> (or restore them afterward): switch <code>gridMode</code> to <code>"partitioned-single-owner"</code>, enable <code>tlsEnabled: true</code>, <code>aclEnabled: true</code>, <code>dirtyQueueEvictionPolicy: "noeviction"</code>, and <code>hasDataReaderWarmupGate: true</code>; separate <code>inputPrefix</code> (<code>"uploads/raw/"</code>) from <code>outputPrefix</code> (<code>"uploads/processed/"</code>), set <code>timeoutSeconds: 15</code>, <code>reservedConcurrency: 10</code>, <code>usesConnectionProxy: true</code>, <code>expectedMaxDurationSec: 5</code>, <code>workloadShape: "bursty-event"</code>, and remove <code>localBookingCache</code> and <code>/tmp/</code> from <code>handlers/bad-fn.ts</code>. Re-run Demo 2 until it reports <code>verdict=PASS violations=0</code>.</li>
  <li>Restore the original fixture files (if edited) and run both automated CI gates: <code>node --test chay/swarch-4-4-space-serverless/03-space-serverless-fitness.test.ts</code> and <code>java chay/swarch-4-4-space-serverless/04-JavaSpaceServerlessGuard.java</code>.</li>
</ol>
<p><strong>Done when:</strong> Demo 1 outputs <code>sqlitePersisted=40 pendingPumpQueue=0 durableMatch=true</code>, <code>partitionedOwnerGrid … collisions=0</code>, and <code>dowGuardCleanSplitPrefix … invocations=1 status=COMPLETED</code>; your repaired <code>arch-bad</code> copy achieves <code>verdict=PASS violations=0</code>; Demo 3 reports <code>tests 3 / pass 3 / fail 0</code>; and Demo 4 on OpenJDK 21 catches all 6 rules on the original <code>arch-bad</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Space-Based Architecture</span><span class="v">A distributed style that removes the central database from the synchronous request path by keeping working state inside Processing Units’ in-memory data grids with asynchronous write-behind persistence.</span></div>
  <div class="kv"><span class="k">Processing Unit (PU)</span><span class="v">A deployable Space-Based node bundling application logic directly alongside an in-memory data grid shard so reads and writes run at RAM speed.</span></div>
  <div class="kv"><span class="k">Data Pump / Data Writer / Data Reader</span><span class="v">The asynchronous persistence pipeline of Space-Based Architecture: Data Pumps queue dirty RAM updates, Data Writers flush them to PostgreSQL, and Data Readers hydrate RAM on cold startup.</span></div>
  <div class="kv"><span class="k">Data Collision</span><span class="v">A race condition in active-active replicated in-memory grids where two Processing Units modify the same key during network replication lag, causing overwrites or double-booking.</span></div>
  <div class="kv"><span class="k">Serverless Architecture (FaaS + BaaS)</span><span class="v">A distributed style combining ephemeral, event-triggered, scale-to-zero functions (FaaS) with fully managed external state/messaging services (BaaS).</span></div>
  <div class="kv"><span class="k">Cold Start</span><span class="v">Extra startup latency incurred when a Serverless platform provisions a fresh runtime sandbox and initializes code for an idle or newly scaled function instance.</span></div>
  <div class="kv"><span class="k">Denial of Wallet (DoW)</span><span class="v">An economic attack or recursive-trigger bug that forces pay-per-use Serverless functions to execute millions of times, turning load spikes into severe cloud bills.</span></div>
  <div class="kv"><span class="k">Cost Inversion</span><span class="v">The traffic threshold where continuous, high-volume per-invocation Serverless charges surpass the flat monthly cost of always-on containers or VPS instances.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Space-Based Architecture</strong> solves the central-database write bottleneck during extreme flash spikes by moving working state into Processing Units’ in-memory Data Grids and flushing to PostgreSQL asynchronously via Data Pumps and Data Writers — at the cost of high complexity, RPO &gt; 0 crash windows, and warm-up requirements.</li>
  <li>For scarce, finite inventory (lab seats, oscilloscopes, concert tickets) in Space-Based grids, never use active-active async replication; use <strong>partitioned single-owner key routing</strong> to eliminate data collisions, plus TLS/ACL, <code>noeviction</code> on dirty queues, and Data Reader warm-up gates.</li>
  <li><strong>Serverless Architecture (FaaS + BaaS)</strong> excels at sporadic, bursty, stateless event-driven workloads with scale-to-zero economics — not continuous 24/7 high-throughput pipelines where cold starts, DB connection storms, and cost inversion dominate.</li>
  <li>Always protect Serverless deployments with Day-1 guardrails: <strong>connection proxy + <code>reservedConcurrency</code></strong> for SQL databases (remembering sync excess is throttled 429; put SQS ahead for explicit queueing), <strong>separated storage input/output prefixes</strong> (stopping Denial-of-Wallet recursion loops), <strong>idempotency keys + DLQs</strong> for at-least-once retries (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>), strict timeouts, and zero durable state in <code>/tmp</code> or RAM.</li>
  <li>Real-world evidence (Amazon Prime Video’s 2023 monitoring service consolidation) and <code>cuongthai.com</code>’s own budget-cap lessons confirm that <strong>hybrid architecture (<code>ADR-0027</code>)</strong> beats dogma: keep core steady APIs on always-on containers, and reserve Serverless or Space-Based strictly for workloads whose traffic profile justifies them.</li>
  <li>Go deeper on cloud compute trees, auto-scaling, and EventBridge/Step Functions in upcoming <a href="/courses/cloud-architecture">Cloud Architecture Ch4</a>, and move next to <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a> to compare all architectural styles side by side with star ratings and architectural quanta.</li>
</ul>

<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Scaling up the Prime Video Audio/Video Monitoring Service — Prime Video Tech (2023)</span><span class="lc-sub">First-hand engineering case study showing why high-volume continuous frame processing hit orchestration/S3 bottlenecks in a distributed serverless setup and scaled more economically after consolidating into a single process.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Cloud Design Patterns — Microsoft Azure Architecture Center</span><span class="lc-sub">Official catalog covering Cache-Aside, Claim-Check, Queue-Based Load Leveling, Throttling, Valet Key, and Sharding patterns that underpin both Space-Based and Serverless systems.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Eviction Policies, Persistence &amp; Clustering</span><span class="lc-sub">Reference guide to in-memory data structures, <code>noeviction</code> vs. LRU eviction behavior, replication lag trade-offs, and sharding fundamentals.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Connection Limits &amp; Durability</span><span class="lc-sub">Primary reference for understanding <code>max_connections</code>, why serverless bursts require connection poolers, and how PostgreSQL serves as a durable backing store.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (<code>node:sqlite</code> &amp; <code>node:test</code>)</span><span class="lc-sub">Official docs for the built-in SQLite module and native test runner used to execute this lesson’s Space-Based Data Writer and CI fitness gates with zero dependencies.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Các phong cách kiến trúc phân tán</span>
<h2>Kiến trúc space-based và serverless</h2>
<p class="lead">Ở ba bài trước của Chương 4, bạn đã đi qua <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Kiến trúc dựa trên dịch vụ (Service-Based)</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Microservices</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Kiến trúc hướng sự kiện (Event-Driven)</a> — cả ba thường mặc định rằng máy chủ chạy liên tục 24/7 và ghi dữ liệu trực tiếp xuống cơ sở dữ liệu (CSDL) trên đĩa. Nhưng ngoài thực tế có hai áp lực cực đoan phá vỡ giả định mặc định đó: <strong>đỉnh tải ghi đột biến (flash spike)</strong> nơi dù bạn bật 50 máy chủ ứng dụng song song thì cả 50 vẫn đâm sầm vào cùng một nút cổ chai CSDL trung tâm, và <strong>tác vụ thưa thớt theo đợt (sporadic, bursty workload)</strong> nơi trả tiền nuôi máy chủ bật 24/7 là lãng phí vì nó ngồi chơi phần lớn thời gian trong tuần. Đó là lý do kiến trúc sư có thêm hai phong cách chuyên biệt trong hộp đồ nghề: <strong>Kiến trúc dựa trên không gian bộ nhớ (Space-Based Architecture)</strong> — dùng lưới dữ liệu trong RAM để gỡ bỏ CSDL trung tâm khỏi đường xử lý đồng bộ — và <strong>Kiến trúc không máy chủ (Serverless Architecture)</strong> — kết hợp hàm chạy theo sự kiện tự thu về 0 (FaaS) với dịch vụ quản lý sẵn (BaaS). Trong bài này, bạn sẽ hiểu tận gốc cả hai phong cách, tận mắt chạy mô phỏng hứng đỉnh tải bằng lưới RAM, chứng kiến xung đột dữ liệu do trễ nhân bản (data collision), bão kết nối PostgreSQL từ hàm serverless, bẫy vòng lặp đốt tiền Denial of Wallet, đảo chiều chi phí, viết <code>ADR-0027</code> cho LabFlow AI, và chạy tự động 6 luật kiểm tra kiến trúc (fitness function) bằng Node.js/TypeScript cùng OpenJDK 21.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 — Bốn khuôn làm bộ đệm</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4 — Nhất quán giữa bộ đệm và CSDL</a>, <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2 — Cache phía server bằng Redis</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-1-lambda">Cloud AWS 8.1 — Hàm Lambda bằng Node.js</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">Cloud AWS 8.3 — Lambda bằng Java/Spring và SnapStart</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">Cloud AWS 8.4 — Khi nào serverless (không) hợp</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — Chọn nền tảng: VPS, PaaS, serverless hay Kubernetes</a>: lệnh cache-aside cơ bản với Redis, cách viết/triển khai một hàm AWS Lambda và bảng so sánh nền tảng triển khai nhập môn. Bài này KHÔNG giảng lại những phần đó — thay vào đó, ta đi sâu vào <strong>Space-Based và Serverless với tư cách hai phong cách kiến trúc phân tán hoàn chỉnh: cấu trúc nội tại, cơ chế xung đột dữ liệu, kiểu hỏng bão kết nối &amp; đốt hoá đơn, ranh giới kiến trúc lai, và cổng kiểm fitness tự động trong CI</strong>.</p></div>

<h3>1. Vì sao hai phong cách phân tán "cực đoan" này đứng chung một bài?</h3>
<p>Hầu hết lập trình viên backend lớn lên với đúng một mô hình quen thuộc: một cụm máy chủ web không trạng thái (Node.js/Express hoặc Spring Boot) đặt trước một CSDL quan hệ duy nhất (PostgreSQL). Khi lượng người dùng tăng, bạn tăng số container web từ 2 lên 20 sau bộ cân bằng tải. Cách đó chạy cực ổn cho đa số ứng dụng nghiệp vụ thường ngày — cho tới khi bạn đụng một trong hai dạng tải cực đoan sau:</p>
<ul>
  <li><strong>Áp lực A — Bức tường đỉnh tải ghi đột biến (lý do Space-Based ra đời):</strong> Hãy tưởng tượng sáng mở cổng đăng ký môn học ở FPTU hoặc giờ mở bán vé concert đúng 09:00:00. Lưu lượng vọt từ 10 request/giây lên 10.000 lượt ghi đồng thời chỉ trong hai giây. Dù bạn mở vội 50 container Express, <em>cả 50 vẫn lao thẳng vào đúng một máy chủ PostgreSQL chính</em>, tranh nhau kết nối và khoá dòng (row lock) cho tới khi hết chỗ và sinh viên nhận đầy lỗi HTTP 503 quá giờ. Nhân bản máy chủ tính toán không cứu nổi vì <strong>CSDL trung tâm chính là nút cổ chai đồng bộ duy nhất</strong>.</li>
  <li><strong>Áp lực B — "Thuế máy chủ ngồi không" (lý do Serverless ra đời):</strong> Bây giờ lật ngược bài toán. Giả sử LabFlow AI có tính năng tự tạo ảnh thu nhỏ (thumbnail) khi sinh viên tải ảnh thiết bị phòng lab lên, và đóng dấu xuất giấy chứng nhận an toàn phòng lab dạng PDF mỗi đầu kỳ. Sinh viên tải ảnh rất thưa thớt — có khi chiều thứ Sáu có 200 ảnh, còn từ 23:00 tới 07:00 sáng hoặc dịp nghỉ kỳ thì 0 lượt. Nuôi riêng một loạt container chạy liên tục 24/7 chỉ để đợi những đợt sự kiện lác đác vừa tốn RAM/CPU vừa tốn công vá lỗi hệ điều hành — nhưng tới 5 phút cuối trước hạn nộp báo cáo mà 300 sinh viên cùng bấm tải lên, bạn vẫn muốn hệ thống tự nhân bản song song ngay lập tức mà không cần mua sẵn 20 máy chủ chờ sẵn.</li>
</ul>

<p>Cả hai đều thuộc nhóm kiến trúc phân tán trong cuốn <em>Fundamentals of Software Architecture</em> của Richards &amp; Ford (2020), và cả hai đều mang đánh đổi rất sắc. Không cái nào là lựa chọn mặc định cho một backend CRUD bình thường — hãy xem chúng là <strong>công cụ chính xác cao</strong> áp riêng cho đúng thành phần có đặc tính tải phù hợp (bạn sẽ tổng hợp thành bảng chấm sao và khái niệm <em>architecture quantum</em> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>).</p>

<h3>2. Kiến trúc Space-Based: lưới dữ liệu trong bộ nhớ cho đỉnh tải đột biến</h3>
<p>Tên gọi <strong>Space-Based Architecture (kiến trúc dựa trên không gian bộ nhớ)</strong> có nguồn gốc kỹ thuật từ mô hình <strong>Linda / tuple space (không gian bộ dữ liệu dùng chung trong bộ nhớ phân tán)</strong> của David Gelernter (1985), sau đó được thương mại hoá qua các lưới dữ liệu trong bộ nhớ (như GigaSpaces, Hazelcast, Apache Ignite) và hệ thống hoá thành một phong cách kiến trúc trong <em>Fundamentals of Software Architecture</em> của Mark Richards &amp; Neal Ford (2020). Ý tưởng cốt lõi của nó rất táo bạo: <strong>gỡ hoàn toàn CSDL trung tâm ra khỏi đường xử lý request đồng bộ</strong>. Thay vì mỗi lượt bấm đặt chỗ đều phải chờ truy vấn và khoá dòng trên PostgreSQL, các nút ứng dụng giữ trực tiếp dữ liệu nóng trong một <strong>lưới dữ liệu trong bộ nhớ (in-memory data grid)</strong> phân tán, rồi mới đẩy thay đổi xuống CSDL lưu trữ lâu dài theo kiểu bất đồng bộ ở hậu trường.</p>

<p><strong>Liên tưởng đời thường — Quầy bán vé concert có sơ đồ ghế đồng bộ ngay trên bàn:</strong> Kiến trúc truyền thống giống như 50 nhân viên lễ tân cùng dùng chung <em>một cuốn sổ giấy duy nhất</em> đặt giữa sảnh; mỗi lần bán một vé, cả 50 người phải xếp hàng đợi ghi vào cuốn sổ đó. Kiến trúc Space-Based cấp cho mỗi quầy (một <strong>Processing Unit — đơn vị xử lý</strong>) một tấm bảng trắng sơ đồ ghế đặt ngay trên mặt bàn, nối bộ đàm đồng bộ với các quầy bên cạnh. Mỗi quầy xuất vé ngay ở tốc độ bảng trắng (tốc độ RAM), còn một nhân viên giao nhận (<strong>Data Pump → Data Writer</strong>) định kỳ gom từng xấp biên lai chạy xuống tầng hầm lưu vào kho hồ sơ gốc (PostgreSQL). Khi 5.000 khán giả ùa vào cửa lúc 09:00, các quầy hấp thụ gọn cú sốc mà không ai phải đứng chờ thủ kho tầng hầm.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Processing<br>Units (PUs)</span><span class="lz-v"><strong>Đơn vị xử lý</strong> tự khép kín, gói chung <strong>mã nghiệp vụ + lưới dữ liệu trong RAM đặt ngay bên trong/sát cạnh</strong> (ví dụ Hazelcast, Apache Ignite, hoặc cụm Redis phân mảnh đi kèm). Vì dữ liệu nằm trong RAM ngay cạnh code, cả đọc lẫn ghi đều né hoàn toàn I/O đĩa và tranh khoá CSDL trung tâm.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Virtualized<br>Middleware</span><span class="lz-v"><strong>Tầng trung gian ảo hoá</strong> điều phối cả cụm gồm 4 lưới logic: <strong>Messaging Grid</strong> (lưới điều tuyến request tới đúng PU khoẻ), <strong>Data Grid</strong> (lưới dữ liệu nhân bản hoặc phân mảnh trạng thái RAM giữa các PU), <strong>Processing Grid</strong> (bộ điều phối tuỳ chọn khi một request đi qua nhiều loại PU), và <strong>Deployment Manager</strong> (bộ quản lý triển khai theo dõi tải để tự bật/tắt thêm PU).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Asynchronous<br>Data Pumps</span><span class="lz-v"><strong>Bơm dữ liệu bất đồng bộ</strong> — các hàng đợi bền vững chở những thay đổi mới ghi trong RAM (dirty mutations) ra khỏi Processing Unit theo cơ chế <strong>ghi sau (write-behind</strong> — ghi vào RAM rồi trả thành công cho người dùng ngay, vài giây sau mới ghi gom theo lô xuống đĩa, ví dụ cứ 5 giây ghi 1 lô 50 lượt đặt thay vì ghi đĩa ở từng cú bấm).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Data Writers<br>&amp; Data Readers</span><span class="lz-v"><strong>Data Writer (bộ ghi dữ liệu)</strong> đọc từ Data Pump và ghi gom theo lô (batch) xuống PostgreSQL. <strong>Data Reader (bộ đọc làm ấm)</strong> làm chiều ngược lại khi cụm khởi động hoặc hồi phục sau sự cố: nạp dữ liệu nóng từ PostgreSQL lên RAM <em>trước khi</em> Deployment Manager mở cửa cho traffic thật đi vào.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Backing<br>Database</span><span class="lz-v"><strong>CSDL nền</strong> (PostgreSQL hoặc kho bền vững khác) trở thành nguồn lưu trữ lâu dài cho phân tích, báo cáo và khôi phục — KHÔNG còn là nút cổ chai đồng bộ lúc cao điểm.</span></div>
</div>

<p><strong>Ranh giới với <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3 (EDA)</a> — Data Pump khác gì message broker?</strong> Dù Data Pump thường được dựng trên một hàng đợi bền vững, nó KHÔNG phải bus sự kiện nghiệp vụ để phát tán sự kiện miền cho nhiều dịch vụ độc lập đăng ký nghe. Data Pump chỉ là một <strong>kênh ghi sau một chiều nội bộ</strong> từ RAM của Processing Unit xuống CSDL nền thông qua Data Writer.</p>

<h4>Lưới nhân bản (Replicated) vs Lưới phân mảnh (Partitioned) — và cơn ác mộng "Xung đột dữ liệu"</h4>
<p><strong>Nếu… thì sao? Nếu hai Processing Unit cùng lúc nhận yêu cầu đặt chiếc máy hiện sóng CUỐI CÙNG (<code>OSC-204</code>) trong LabFlow AI thì sao?</strong> Cách lưới dữ liệu phân bổ RAM sẽ quyết định hệ thống có bị âm thầm đặt trùng thiết bị hay không:</p>
<ul>
  <li><strong>Chế độ Nhân bản chủ động-chủ động (Replicated Active-Active Cache):</strong> Mỗi Processing Unit giữ trọn một bản sao dữ liệu nóng trong RAM. Khi <code>PU-A</code> trừ kho <code>OSC-204</code> từ <code>1 → 0</code>, Data Grid nhân bản thay đổi đó bất đồng bộ qua mạng sang <code>PU-B</code>. Chỉ cần một độ trễ mạng nhỏ <strong>15 ms (replication lag)</strong> là đủ mở ra cửa sổ đua lệnh chết người: nếu sinh viên <code>SE180202</code> gọi vào <code>PU-B</code> ở thời điểm <code>t = 4 ms</code>, <code>PU-B</code> vẫn thấy <code>stock = 1</code>, bấm duyệt ngon lành, và cả hai sinh viên cùng cầm giấy xác nhận tới lấy đúng một chiếc máy hiện sóng! Trong Richards &amp; Ford (2020), đây gọi là <strong>xung đột dữ liệu (data collision)</strong>: xác suất xung đột tăng vọt theo số lượng PU, tốc độ ghi và độ trễ nhân bản.</li>
  <li><strong>Chế độ Phân mảnh một chủ sở hữu (Partitioned / Single-Owner Grid):</strong> Thay vì cho mọi PU đều được quyền ghi lên cùng một khoá, Messaging Grid dùng <strong>băm nhất quán (consistent hashing</strong> — quy tắc băm khoá sao cho cùng một mã như <code>OSC-204</code> luôn rơi về đúng 1 PU cố định, ví dụ trong 3 PU thì mọi lượt đặt <code>OSC-204</code> đều đi vào <code>PU-1</code>; và khi thêm/bớt PU chỉ phải chuyển một phần nhỏ khoá thay vì xáo trộn toàn bộ) để <em>mọi lượt ghi cho <code>OSC-204</code> đều đi về đúng một PU chủ sở hữu duy nhất</em> (các bản sao dự phòng chỉ đứng chờ dự phòng khi chủ chết, không nhận ghi song song). Vì cả <code>SE180101</code> lẫn <code>SE180202</code> đều hội tụ về cùng một PU chủ, lượt thứ hai thấy ngay <code>stock = 0</code> và nhận <code>SOLD_OUT</code> — bằng không xung đột!</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Lưới nhân bản chủ động-chủ động (Trễ đồng bộ = 15 ms) → XUNG ĐỘT!</div><div class="lz-nsub"><code>t=0ms</code>: <code>SE180101</code> vào <code>PU-A</code> (thấy <code>OSC-204=1</code>, duyệt). <code>t=4ms</code>: <code>SE180202</code> vào <code>PU-B</code> trước khi tin nhân bản kịp tới (cũng thấy <code>1</code>, duyệt luôn!). Kết quả: <code>approved=2, collisions=1, oversoldBy=1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Lưới phân mảnh một chủ sở hữu (Băm khoá) → KHÔNG XUNG ĐỘT</div><div class="lz-nsub">Messaging Grid băm <code>OSC-204</code> → điều tuyến CẢ <code>SE180101</code> lẫn <code>SE180202</code> tới cùng chủ <code>PU-1</code>. Lượt 1 trừ <code>1 → 0</code>; lượt 2 thấy <code>0</code> nhận <code>SOLD_OUT</code>. Kết quả: <code>approved=1, collisions=0, oversoldBy=0</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Rủi ro mất dữ liệu khi ghi sau (RPO &gt; 0) &amp; Khởi động lạnh</div><div class="lz-nsub"><strong>RPO (Recovery Point Objective — mục tiêu điểm khôi phục)</strong> là lượng dữ liệu tối đa có thể bị mất khi xảy ra sự cố, tính theo thời gian (ví dụ nếu Data Writer xả xuống đĩa mỗi 5 giây, thì RPO có thể lên tới 5 giây giao dịch gần nhất chỉ mới nằm trong RAM). Nếu một PU sập nguồn ngay sau khi xác nhận đặt chỗ trong RAM nhưng trước khi Data Pump đẩy kịp xuống đĩa, lượt đặt đó có thể bị mất trừ khi đã nhân bản đồng bộ sang bản sao dự phòng hoặc đẩy vào hàng đợi bền vững. Sau sự cố toàn cụm, <strong>Data Reader</strong> bắt buộc phải nạp lại trạng thái từ PostgreSQL trước khi mở cửa đón người dùng.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm "gắn thêm Redis cache-aside" là Kiến trúc Space-Based (và đặt tồn kho hữu hạn lên lưới RAM nhân bản bất đồng bộ).</strong> Gắn Redis trước PostgreSQL để tăng tốc các trang đọc nhiều (như <code>GET /v2/labs</code>) KHÔNG phải Space-Based — vì lượt ghi vẫn đi đồng bộ thẳng xuống PostgreSQL. Space-Based thật sự đưa cả <em>lượt ghi</em> lên lưới RAM kèm Data Pump ghi sau. Điều này kéo theo ba cái bẫy chí mạng: (1) <strong>xung đột dữ liệu</strong> nếu dùng nhân bản chủ động-chủ động bất đồng bộ cho tài nguyên hữu hạn thay vì phân mảnh một chủ; (2) <strong>cửa sổ mất dữ liệu</strong> nếu nút sập nguồn hoặc cấu hình đuổi khoá cũ kiểu LRU âm thầm xoá mất các bản ghi bẩn chưa kịp ghi xuống đĩa; và (3) <strong>hỏng khôi phục</strong> nếu mở traffic vào PU trước khi Data Reader làm ấm xong RAM.</p></div>

<h4>Đặt đánh đổi lên bàn: Space-Based được gì, mất gì, và khi nào KHÔNG dùng</h4>
<ul>
  <li><strong>Được gì:</strong> Độ <em>co giãn (elasticity)</em> và <em>thông lượng ghi cực cao</em> trong những cơn bão tải bất ngờ (bán vé concert, flash sale, giờ vàng đăng ký tín chỉ, đấu giá trực tuyến) kèm độ trễ cực thấp ở tốc độ RAM.</li>
  <li><strong>Mất gì:</strong> Độ phức tạp kiến trúc và vận hành <em>rất cao</em> (quản trị cụm lưới RAM, phân mảnh/cân bằng lại, Data Pump, Writer, Reader), <em>lưu trữ bền vững trễ</em> (cửa sổ mất dữ liệu RPO &gt; 0 nếu không ghép hàng đợi bền vững/bản sao đồng bộ), <em>chi phí phần cứng RAM đắt</em> (dữ liệu nóng phải nằm gọn trong bộ nhớ), và <em>kiểm thử tải/sự cố rất khó</em>.</li>
  <li><strong>Khi nào KHÔNG dùng Space-Based:</strong> Tuyệt đối KHÔNG dùng cho ứng dụng CRUD doanh nghiệp thông thường, sổ cái tài chính cần ACID bền vững đồng bộ ở từng giao dịch, tập dữ liệu khổng lồ vượt xa dung lượng RAM với truy cập ngẫu nhiên, hay đồ án sinh viên / startup nhỏ mà một máy chủ PostgreSQL đánh chỉ mục tử tế vẫn dư sức gánh tải ghi!</li>
</ul>

<h3>3. Serverless như một phong cách kiến trúc: FaaS + BaaS vượt xa chuyện "viết một hàm Lambda"</h3>
<p>Nhiều người mới tưởng "Serverless" đơn giản là "tải một tệp JavaScript lên AWS Lambda để khỏi phải gõ <code>ssh</code>". Bắt nguồn từ các mẫu co giãn đám mây (như hệ thống mẫu trong cuốn <em>Cloud Architecture Patterns</em> của Bill Wilder), <strong>Kiến trúc Serverless (không máy chủ)</strong> phát triển thành một phong cách phân tán riêng biệt gồm hai nửa ghép chặt với nhau: <strong>FaaS (Function as a Service — hàm như một dịch vụ)</strong> là các đơn vị tính toán nhỏ, không trạng thái, sống ngắn ngủi chạy khi có sự kiện do nhà cung cấp cloud tự cấp phát; đi kèm với <strong>BaaS (Backend as a Service — backend như một dịch vụ)</strong> là các dịch vụ quản lý sẵn giữ toàn bộ trạng thái, xác thực, tệp tin và hàng đợi (như kho đối tượng S3/R2, hàng đợi SQS, CSDL quản lý sẵn và API Gateway). Tất nhiên máy chủ vật lý vẫn ở đó; "không máy chủ" có nghĩa là <strong>việc dự trù cỡ máy, vá hệ điều hành và nuôi máy chủ lúc nhàn rỗi biến mất khỏi ranh giới vận hành của đội bạn</strong>.</p>

<p><strong>Liên tưởng đời thường — Gọi xe Grab so với mua riêng một chiếc xe buýt công ty:</strong> Giả sử nhóm bạn mỗi tuần chỉ cần đón khách sân bay hai lần, lâu lâu ngày tốt nghiệp mới cần đón cùng lúc 30 khách. Mua đứt một chiếc xe buýt, trả lương tài xế cố định và thuê bãi đậu 24/7 cực kỳ lãng phí — gọi Grab (<strong>Serverless</strong>) tốn 0 đồng lúc không đi và tự có ngay 30 xe lúc cao điểm. <em>Nhưng hãy lật ngược tình huống:</em> nếu bạn mở tuyến xe buýt chạy liên tục từ 06:00 tới 22:00 chở sinh viên mỗi ngày, việc gọi 500 chuyến Grab mỗi giờ sẽ đắt gấp nhiều lần thuê một chiếc xe buýt chạy cố định, chưa kể mỗi lần chờ tài xế nhận cuốc chạy tới đón (<strong>cold start — khởi động lạnh</strong>) làm trễ cả lịch trình!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Bộ kích hoạt<br>&amp; API Gateway</span><span class="lz-v">Tuyến HTTP (API Gateway), sự kiện tải tệp lên kho đối tượng (R2/S3), tin nhắn hàng đợi (SQS/Kafka) hoặc lịch cron gọi đánh thức hàm đúng lúc cần.</span></div>
  <div class="lz-layer"><span class="lz-k">2. FaaS ngắn hạn<br>không trạng thái</span><span class="lz-v">Các vi-máy ảo/container sống ngắn tự bật khi có sự kiện, chạy đúng một hàm tập trung (như <code>lab-photo-thumbnailer</code>), rồi tự thu về <strong>0 (scale-to-zero)</strong> khi rảnh. RAM cục bộ và thư mục <code>/tmp</code> có thể biến mất bất cứ lúc nào.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Trần đồng thời<br>&amp; Proxy CSDL</span><span class="lz-v">Trần cứng <code>reservedConcurrency</code> chặn hoá đơn mất kiểm soát, còn proxy kết nối (PgBouncer / RDS Proxy) gộp hàng trăm phiên bản hàm ngắn hạn vào một bể kết nối nhỏ tới PostgreSQL.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Trạng thái ngoài<br>(Tầng BaaS)</span><span class="lz-v">Vì hàm không giữ trạng thái, <em>mọi</em> dữ liệu bền vững đều nằm ngoài ở dịch vụ quản lý sẵn: kho đối tượng (<code>uploads/raw/</code> → <code>uploads/processed/</code>), hàng đợi, DynamoDB/PostgreSQL, hay dịch vụ xác thực.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Rào chi phí,<br>Timeout &amp; Truy vết</span><span class="lz-v">Giới hạn thời gian chạy chặt (<code>&lt;= 30s</code> cho việc ở rìa), hàng đợi thư chết (DLQ) cho lượt gọi bất đồng bộ bị lỗi, truy vết phân tán xuyên các hàm, và cảnh báo ngân sách cứng.</span></div>
</div>

<h4>Sáu lực kiến trúc định hình Serverless ngoài thực tế</h4>
<ol>
  <li><strong>Khởi động lạnh (Cold Start) vs Tái dùng ấm (Warm Reuse):</strong> Khi một hàm nhảy từ 0 lên 1 bản sao (hoặc vọt đột ngột từ 10 lên 50 lượt chạy song song), nền tảng cloud phải khởi tạo hộp cát (sandbox), nạp runtime và chạy đoạn mã khởi tạo trước khi xử lý request đầu tiên. Một gói Node.js/TypeScript gọn nhẹ khởi động nhanh (vài trăm mili-giây), trong khi một runtime nặng như Spring Boot trên JVM không tối ưu có thể mất vài giây (đó là lý do AWS ra mắt SnapStart và cộng đồng dùng GraalVM Native Image — xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">Cloud AWS 8.3</a>). Cách giảm cold start phổ biến nhất ở mức nền tảng trên AWS Lambda là <strong>Provisioned Concurrency (đồng thời dự trữ sẵn)</strong>: giữ sẵn một số lượng hộp cát ấm đã khởi tạo sẵn — triệt tiêu cold start cho phần tải nền, nhưng phải trả tiền cố định liên tục và làm mất một phần lợi thế thu về 0 (scale-to-zero). Những request kế tiếp rơi đúng vào hộp cát đã ấm sẽ bỏ qua bước khởi tạo và chạy chỉ trong vài chục mili-giây.</li>
  <li><strong>Không trạng thái tuyệt đối &amp; Trần thời gian chạy ngắn:</strong> Tuyệt đối KHÔNG lưu giỏ hàng, khoá đặt phòng hay phiên đăng nhập vào biến toàn cục mức module hay thư mục <code>/tmp</code> rồi hy vọng request sau vào lại đúng container cũ. Thêm nữa, nền tảng FaaS luôn đặt trần thời gian chạy cứng (thường từ vài giây tới tối đa khoảng 15 phút tuỳ hãng, còn API Gateway hay cắt HTTP ở ~29–30 giây), khiến Serverless không hợp cho kết nối WebSocket giữ lâu, vòng lặp game có trạng thái, hay xuất video kéo dài hàng giờ.</li>
  <li><strong>Cơn bão kết nối CSDL quan hệ (DB Connection Storm) &amp; Cơ chế chặn trần đồng thời:</strong> Máy chủ Express/Spring truyền thống chạy cố định 2–4 bản sao, mỗi bản sao mở bể 10 kết nối (tổng 20–40 kết nối). Sang Serverless, chỉ cần một đợt tải bật 30 bản sao hàm song song và mỗi bản sao mở bể Prisma/HikariCP gồm 5 kết nối là <code>30 × 5 = 150</code> kết nối giáng thẳng xuống PostgreSQL (mặc định <code>max_connections = 100</code>) — lập tức nổ lỗi <code>FATAL: sorry, too many clients already</code>! Bạn BẮT BUỘC phải đặt proxy gom kết nối (PgBouncer / RDS Proxy) trước PostgreSQL, dùng API dữ liệu qua HTTP, hoặc chốt trần <code>reservedConcurrency</code>. <strong>Phân biệt quan trọng giữa gọi đồng bộ và bất đồng bộ:</strong> <code>reservedConcurrency</code> KHÔNG tự xếp hàng cho lượt gọi HTTP đồng bộ — các lượt gọi đồng bộ vượt trần sẽ bị <strong>chặn/từ chối ngay (throttled — HTTP 429)</strong>; còn lượt gọi bất đồng bộ (như từ S3/SNS) mới được đưa vào hàng đợi nội bộ của Lambda và tự thử lại (retry). Muốn xếp hàng bền vững và điều tiết tải rõ ràng trước hàm, bạn phải đặt một hàng đợi như <strong>SQS</strong> phía trước hàm.</li>
  <li><strong>"Lambda Pinball" &amp; Nguy cơ Nguyên khối phân tán:</strong> Cắt vụn một miền nghiệp vụ thành 40 hàm nhỏ xíu gọi đồng bộ lẫn nhau hoặc nối dây chuyền mờ mịt qua hàng loạt bucket/queue sẽ tái sinh trọn vẹn nỗi đau của Microservices (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>) và Pinball EDA (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3</a>): gỡ lỗi cực khổ, timeout dây chuyền, và <strong>trả tiền hai lần cho cùng một mili-giây</strong> khi Hàm A ngồi im tính phí GB-giây chỉ để chờ Hàm B trả lời!</li>
  <li><strong>Đảo chiều chi phí (Cost Inversion) ở tải đều cao:</strong> Trả tiền theo lượt gọi gần như miễn phí cho việc lác đác (2.000 lượt/tháng chỉ tốn chưa tới một xu Mỹ ở mô hình Demo 1), nhưng khi lưu lượng chảy đều 24/7 ở quy mô lớn (50.000.000 lượt/tháng), cộng dồn phí gọi hàm + GB-giây + API Gateway + bộ điều phối sẽ vượt xa tiền thuê cố định một container/VPS chạy thường trực.</li>
  <li><strong>Khoá chặt nhà cung cấp (Vendor Lock-In):</strong> Mã nghiệp vụ thuần có thể tách ra dễ dàng, nhưng lớp keo dính — luật IAM, EventBridge, Step Functions, cấu trúc payload kích hoạt đặc thù và SDK BaaS — bám rất chặt vào hệ sinh thái của một hãng cloud duy nhất.</li>
</ol>

<h4>Giao nhận ít nhất một lần (at-least-once), thử lại và tính luỹ đẳng</h4>
<p>Đa số bộ kích hoạt Serverless (như sự kiện bucket S3/R2, hàng đợi SQS hay lượt gọi Lambda bất đồng bộ) chỉ cam kết <strong>giao nhận ít nhất một lần (at-least-once delivery)</strong>, KHÔNG phải đúng một lần. Chỉ cần mạng chập chờn hoặc hàm timeout đúng sau khi vừa ghi ảnh xong, nền tảng sẽ tự thử lại (retry) và gọi hàm lần thứ hai với đúng sự kiện cũ. Với hàm <code>lab-photo-thumbnailer</code> của LabFlow AI, bạn phải viết hàm <strong>luỹ đẳng (idempotent)</strong> bằng cách kiểm tra một <strong>khoá chống trùng (idempotency key</strong> — như <code>bucket + objectKey + eTag</code> hoặc <code>messageId</code>) trước khi ghi metadata hay kích hoạt bước sau, đồng thời gắn <strong>hàng đợi thư chết (Dead-Letter Queue — DLQ)</strong> để tệp lỗi rơi ra khu cách ly sau số lần thử giới hạn thay vì lặp mãi. Bạn sẽ tự cài đặt bảng Inbox/chống trùng và mẫu Outbox đầy đủ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cho hàm Serverless tự co giãn đâm thẳng vào PostgreSQL (và để Hàm A gọi đồng bộ chờ Hàm B).</strong> Hai lỗi kinh điển này hay đánh sập dự án Serverless ngay ngày ra mắt. Thứ nhất, thả lỏng đồng thời hàm mở kết nối thẳng vào PostgreSQL làm cạn sạch <code>max_connections</code> trong vài giây (bạn sẽ chứng kiến 50 kết nối bị từ chối ở Demo 1!). Thứ hai, để Hàm A gọi đồng bộ Hàm B qua HTTP/SDK khiến bạn <strong>trả phí gấp đôi cho cùng khoảng thời gian chờ</strong> (cả Hàm A lẫn Hàm B đều đang chạy đồng hồ GB-giây) và dính chùm timeout. Luôn đặt proxy kết nối + trần <code>reservedConcurrency</code> trước CSDL quan hệ, và tách các bước nhiều chặng bằng hàng đợi hoặc bộ điều phối thay vì gọi chờ đồng bộ giữa các hàm.</p></div>

<h4>Đặt đánh đổi lên bàn: Serverless được gì, mất gì, và khi nào KHÔNG dùng</h4>
<ul>
  <li><strong>Được gì:</strong> <em>Kinh tế thu về 0 (scale-to-zero)</em> cho tác vụ thưa thớt/theo đợt, <em>gần như không phải quản trị hạ tầng</em> (không vá OS hay đoán cỡ cụm), <em>tự nhân bản song song tức thì</em>, và ra mắt cực nhanh các tiện ích xử lý sự kiện nhỏ ở rìa.</li>
  <li><strong>Mất gì:</strong> <em>Độ trễ đuôi do khởi động lạnh (cold start)</em> (nếu bật <strong>Provisioned Concurrency</strong> giữ hộp cát ấm thì tốn tiền cố định, làm mất một phần lợi thế scale-to-zero), <em>hoá đơn biến thiên khó lường</em> (rủi ro Denial of Wallet), <em>giới hạn thời gian chạy và không trạng thái</em>, <em>phải tự xử lý gọi trùng/retry do giao nhận at-least-once</em>, <em>khuếch đại kết nối CSDL</em>, <em>gỡ lỗi cục bộ &amp; truy vết khó hơn</em>, và <em>phụ thuộc nhà cung cấp cloud</em>.</li>
  <li><strong>Khi nào KHÔNG dùng Serverless:</strong> Dòng dữ liệu lớn chạy liên tục 24/7 (đảo chiều chi phí), API yêu cầu p99 siêu thấp không chấp nhận nổi cold start, kết nối WebSocket/TCP giữ trạng thái dài, tác vụ CPU/GPU nặng vượt trần thời gian, hay backend CRUD gắn chặt với một CSDL quan hệ chưa có proxy gom kết nối.</li>
</ul>

<h3>4. Đối chiếu trực diện, góc kẻ xấu, bằng chứng thực tế &amp; Bản đồ sang Cloud Architecture Ch4</h3>
<p>Trước khi chốt vị trí cho Space-Based và Serverless trong LabFlow AI, hãy đặt cả hai phong cách này lên cùng bàn cân với nền tảng chuẩn là Container / Service-Based chạy thường trực (bạn sẽ mở rộng sang bảng chấm sao đủ cả 8 phong cách ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>):</p>

<table>
<thead>
  <tr>
    <th>Chiều kiến trúc</th>
    <th>Kiến trúc Space-Based</th>
    <th>Kiến trúc Serverless (FaaS + BaaS)</th>
    <th>Container / Service-Based chạy thường trực (Chuẩn so sánh)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Bài toán chính giải quyết</strong></td>
    <td>Đỉnh tải ghi đột biến cực lớn làm nghẽn cứng CSDL trung tâm.</td>
    <td>Tác vụ sự kiện thưa thớt, bùng phát theo đợt — tránh nuôi máy chủ ngồi không 24/7.</td>
    <td>API CRUD hằng ngày, tải ổn định, cần giao dịch ACID chặt chẽ.</td>
  </tr>
  <tr>
    <td><strong>Trạng thái nóng nằm ở đâu</strong></td>
    <td>Lưới dữ liệu trong RAM ngay trong Processing Unit; ghi sau bất đồng bộ xuống CSDL.</td>
    <td>Hoàn toàn ở BaaS ngoài (Object Storage, Hàng đợi, CSDL quản lý); tầng tính toán không trạng thái.</td>
    <td>CSDL quan hệ (PostgreSQL) + Redis cache đọc tuỳ chọn.</td>
  </tr>
  <tr>
    <td><strong>Đặc tính độ trễ</strong></td>
    <td>Rất thấp (dưới 1 ms tới vài ms tốc độ RAM, không qua vòng CSDL ở đường nóng).</td>
    <td>Nhanh khi ấm; vọt gai <strong>cold start</strong> khi tự mở rộng hoặc thức dậy từ 0.</td>
    <td>Thấp và ổn định dễ đoán (không bị cold start vì container luôn ấm).</td>
  </tr>
  <tr>
    <td><strong>Đường cong chi phí</strong></td>
    <td>Chi phí cố định cao (cụm máy nhiều RAM + tầng trung gian lưới).</td>
    <td>Gần bằng 0 khi rảnh; tăng tuyến tính theo lượt chạy → <strong>đảo chiều chi phí</strong> ở tải đều 24/7.</td>
    <td>Cố định, dễ dự toán hằng tháng (VPS hoặc container thuê sẵn).</td>
  </tr>
  <tr>
    <td><strong>Rủi ro nhất quán dữ liệu</strong></td>
    <td>Xung đột dữ liệu ở lưới nhân bản bất đồng bộ; cửa sổ mất dữ liệu RPO &gt; 0 trước khi Data Writer ghi xong.</td>
    <td>Nhất quán cuối cùng xuyên các bộ kích hoạt BaaS; gọi trùng buộc hàm phải luỹ đẳng (idempotent).</td>
    <td>Giao dịch ACID trên một CSDL (nhất quán mạnh nhất, khôi phục dễ nhất).</td>
  </tr>
  <tr>
    <td><strong>Độ phức tạp vận hành</strong></td>
    <td>Rất cao (phân mảnh, Data Pump/Writer/Reader, làm ấm cụm).</td>
    <td>Ít việc vá máy chủ, nhưng Trung bình–Cao về truy vết phân tán, phân quyền IAM &amp; kiểm soát hoá đơn.</td>
    <td>Thấp–Trung bình (Docker Compose / dịch vụ container quản lý sẵn).</td>
  </tr>
  <tr>
    <td><strong>Chỗ hợp nhất trong LabFlow AI</strong></td>
    <td><em>Chỉ khi đo thật chứng minh cần:</em> bộ đếm giữ chỗ phân mảnh trong RAM cho giờ vàng 09:00 đăng ký tuần thi.</td>
    <td>Tạo thumbnail ảnh thiết bị (kích hoạt từ R2/S3), xuất chứng nhận an toàn PDF theo yêu cầu, cron dọn rác đêm.</td>
    <td>Đặt phòng cốt lõi, đăng nhập, danh mục phòng lab, thu thập IoT liên tục trong giờ học.</td>
  </tr>
</tbody>
</table>

<p>Dùng lưu đồ quyết định 4 bước này mỗi khi đồng đội đề xuất Space-Based hoặc Serverless cho một tính năng mới:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Nhịp tải</span><span class="lz-t">Xem tính liên tục của tải</span><span class="lz-d">Việc này thưa thớt/ngồi không phần lớn ngày hay chạy đều 24/7? Thưa thớt + chạy ngắn nghiêng về <strong>Serverless</strong>; tải đều 24/7 nghiêng về <strong>Container thường trực</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Nút thắt</span><span class="lz-t">Đo bức tường ghi CSDL</span><span class="lz-d">Bài test tải đã <em>chứng minh thật</em> PostgreSQL nghẽn ghi dù đã đánh chỉ mục, gom kết nối và cache đọc Redis chưa? Chưa ⇒ KHÔNG đụng tới độ phức tạp của Space-Based.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Bất biến</span><span class="lz-t">Soi tài nguyên hữu hạn</span><span class="lz-d">Nếu dùng Space-Based cho chỗ ngồi/tồn kho hữu hạn, bắt buộc <strong>phân mảnh một chủ sở hữu</strong> + Data Pump bền vững + cổng làm ấm Data Reader (cấm nhân bản bất đồng bộ hai chiều).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Rào chắn</span><span class="lz-t">Khoá trần tiền &amp; CSDL</span><span class="lz-d">Với Serverless, bắt buộc chốt <code>timeoutSeconds</code>, <code>reservedConcurrency</code>, tách prefix vào/ra kho đối tượng và đặt proxy kết nối CSDL trước khi lên production.</span></div>
</div>

<ul>
  <li><strong>Cách chứng minh nút thắt ở Bước 2 trước khi nghĩ tới Space-Based:</strong> Chạy bài test tải ghi thật (ví dụ bằng <code>k6</code>) và đo đồng thời ba chỉ số trên PostgreSQL — <strong>độ trễ ghi p95/p99</strong>, <strong>số kết nối đang mở/đang chờ</strong> (<code>pg_stat_activity</code>), và <strong>thời gian chờ khoá dòng/bảng (lock wait)</strong> (<code>pg_locks</code> / wait events). Chỉ khi cả ba chỉ số này vẫn chạm trần sau khi đã tối ưu chỉ mục, gom kết nối và Redis cache đọc thì bạn mới có bằng chứng cần Space-Based (bạn sẽ thực hành đo tải bài bản ở khoá sắp ra mắt <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</li>
</ul>

<h4>4.1 Góc kẻ xấu — Tấn công đốt ví (Denial of Wallet) ở Serverless &amp; Lộ lưới RAM không bảo vệ ở Space-Based</h4>
<p>Mỗi phong cách kiến trúc mở ra một bề mặt tấn công hoàn toàn khác mà kẻ xấu (hoặc chính một lỗi cấu hình vô ý) có thể khai thác:</p>
<ul>
  <li><strong>Serverless — Tấn công đốt ví (Denial of Wallet — DoW) &amp; Vòng lặp kích hoạt kho lưu trữ:</strong> Trên một VPS trả tiền cố định, bị tấn công DDoS làm web chậm hoặc trả lỗi 429/503 nhưng hoá đơn cuối tháng vẫn giữ nguyên. Trên Serverless tính tiền theo từng lượt chạy, kẻ xấu xả request vào một endpoint không có giới hạn tần suất — hoặc chính lập trình viên cấu hình nhầm hàm <code>photo-resizer</code> nghe sự kiện trên tiền tố <code>uploads/</code> rồi lại ghi ảnh đã thu nhỏ ngược vào chính <code>uploads/</code> — sẽ kích hoạt hàng triệu lượt gọi trong vài phút, biến lỗi nhỏ hay đợt spam thành cú sốc thẻ tín dụng! <strong>Cách phòng:</strong> đặt trần cứng <code>reservedConcurrency</code> cho từng hàm, bật rate limit ở WAF/API Gateway, tách biệt tuyệt đối tiền tố vào và ra (<code>uploads/raw/</code> → <code>uploads/processed/</code>), thêm chốt giới hạn độ sâu đệ quy, và cài cảnh báo/cầu dao ngắt ngân sách tự động.</li>
  <li><strong>Space-Based — Truy cập lưới dữ liệu trong RAM không xác thực &amp; Đầu độc đuổi khoá hàng đợi bẩn:</strong> Vì các Processing Unit trao đổi tốc độ cao trong mạng nội bộ VPC, nhiều đội bỏ qua TLS và phân quyền ACL trên lưới RAM (Redis/Hazelcast/Ignite). Chỉ cần một container bị chiếm hoặc lỗi SSRF chạm được tới cổng lưới, kẻ xấu có thể âm thầm sửa trực tiếp trạng thái trong RAM (ví dụ tự cộng cho mình 999 giờ phòng lab) rồi nhìn Data Writer ngoan ngoãn ghi thẳng dữ liệu giả đó xuống PostgreSQL! Tệ hơn, nếu lưới bật chính sách đuổi khoá cũ <code>allkeys-lru</code> trên vùng RAM chứa bản ghi bẩn chưa kịp ghi đĩa, kẻ xấu chỉ cần bơm rác đầy RAM là các lượt đặt phòng thật của sinh viên bị âm thầm xoá sổ trước khi Data Writer kịp chạy. <strong>Cách phòng:</strong> bắt buộc TLS/mTLS + ACL theo từng đơn vị xử lý, cô lập hoàn toàn cổng lưới khỏi mạng công cộng, đặt <code>noeviction</code> cho hàng đợi bẩn ghi sau, và kiểm tra tính toàn vẹn/chữ ký trong Data Writer.</li>
</ul>

<h4>4.2 Bằng chứng thật ngoài ngành (Prime Video 2023), góc sự cố Space-Based &amp; Thực tế từ cuongthai.com</h4>
<p><strong>Sự cố/tình huống ngành có thật (Serverless) — Dịch vụ giám sát chất lượng âm thanh/video của Amazon Prime Video (2023):</strong> Trên blog kỹ thuật chính thức của đội Prime Video (2023), nhóm kỹ sư công bố quá trình xây dựng hệ thống kiểm tra chất lượng luồng video ban đầu bằng các thành phần serverless phân tán — dùng AWS Step Functions điều phối các hàm Lambda, đẩy từng khung hình video trung gian qua Amazon S3 giữa các bước xử lý. Khi khối lượng khung hình liên tục tăng cao, đội Prime Video cho biết họ đụng trần mở rộng và chịu chi phí rất lớn từ số lượt chuyển trạng thái Step Functions cùng lượng yêu cầu đọc/ghi trung gian lên S3. Sau khi gom các bước xử lý gắn chặt, lưu lượng cao đó về chạy chung trong một tiến trình duy nhất (giữ khung hình ngay trong bộ nhớ cục bộ thay vì bơm qua lưu trữ ngoài và bộ điều phối ở từng bước), đội Prime Video cho biết dịch vụ vừa vượt qua trần tải cũ vừa giảm được hơn 90% chi phí hạ tầng cho riêng dịch vụ giám sát đó. <em>Bài học kiến trúc chính xác KHÔNG phải "serverless tệ"</em> — chính AWS vận hành vô số hệ thống serverless khổng lồ ở nơi khác — mà là: <strong>đường ống xử lý liên tục, lưu lượng lớn với dữ liệu trung gian nặng sẽ làm đảo chiều kinh tế của Serverless và thuộc về tiến trình chạy thường trực</strong>.</p>

<p><strong>Bằng chứng &amp; sự cố cho phía Space-Based (nói thẳng nguồn kiểm được):</strong> Khác với phía Serverless có bài công bố của Prime Video (2023), bài này <em>không</em> trích một biên bản sự cố Space-Based công khai cụ thể nào vì không có ví dụ công khai kèm số liệu đã kiểm ở đây. Thay vào đó, Richards &amp; Ford (2020) ghi nhận <strong>xung đột dữ liệu (data collision)</strong> trên lưới nhân bản chủ động-chủ động bất đồng bộ trong các đợt mở bán vé/đấu giá là kiểu hỏng đặc trưng của Space-Based (và tài liệu chính thức của Redis cũng cảnh báo việc mất lệnh ghi đã xác nhận khi nút chính sập trước khi nhân bản bất đồng bộ xong). Hai sự cố vận hành thật ngay trên <code>cuongthai.com</code> minh hoạ trực diện hai nguyên tắc cốt lõi đó: (1) <strong>lỗi Cloudflare HTTP 524 (~100–125 giây)</strong> cho thấy khi tác vụ chậm chạm tường đồng bộ thì bắt buộc phải đưa ra khỏi đường request đồng bộ (đệm bất đồng bộ thay vì bắt người dùng chờ), và (2) <strong>sự cố đua phát hành app desktop ngày 19–20/08/2026</strong> — nhiều phiên làm việc cùng bấm phát hành gây 11 lần tăng phiên bản trong 4,5 giờ và dựng 2 lượt chồng lên cùng một bản phát hành vì <code>concurrency:</code> chỉ xếp hàng chứ không chặn trùng — minh hoạ sống động vì sao ghi đồng thời vào trạng thái hữu hạn phải có <strong>điều tuyến một chủ sở hữu và chốt chặn trùng tường minh</strong>.</p>

<div class="note-ct">
  <p><strong>Soi thực tế ngay trên <code>cuongthai.com</code> (bài học vận hành thật):</strong> Thử đối chiếu hạ tầng thật của <code>cuongthai.com</code> với hai phong cách trong Bài 4.4:</p>
  <ul>
    <li><strong>Vì sao <code>cuongthai.com</code> KHÔNG dùng Space-Based Architecture:</strong> Toàn bộ hệ thống chạy trên <strong>một VPS 6 GB RAM</strong> (Cloudflare → <code>nginx</code> → Docker Compose gồm Next.js, Express + TypeScript, PostgreSQL qua Prisma và Redis, kèm Cloudflare R2 chứa ảnh/video). Vì chưa có số liệu đo cho thấy tải ghi làm nghẽn PostgreSQL trên thiết lập này, việc dựng thêm lưới RAM ghi sau là chưa cần thiết và chỉ rước thêm rủi ro xung đột dữ liệu lẫn mất dữ liệu khi sập nguồn.</li>
    <li><strong>Trần timeout &amp; tách việc nặng thưa thớt khỏi VPS:</strong> Cloudflare cắt request HTTP đồng bộ chạy quá <strong>~100–125 giây (lỗi 524)</strong>, buộc các tác vụ AI chạy lâu phải đi đường bất đồng bộ (giống hệt ràng buộc timeout của API Gateway/Serverless). Tương tự, trước đây dựng ảnh Docker ngay trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (<code>Exited (137)</code>) khi build song song và cache build phình tới <code>7,6 GB</code> trên đúng đĩa chứa PostgreSQL — nên hệ thống tách việc nặng, thưa thớt ra khỏi VPS: build đẩy sang máy nhà (12 nhân / 31 GB), còn dọn đĩa VPS hằng tuần chạy trên runner của <strong>GitHub Actions cron</strong>. Cả hai đều không phải FaaS (chạy trên máy riêng/CI runner), nhưng đi theo cùng tinh thần "tách việc nặng, thưa thớt ra rìa khỏi VPS chạy thường trực" như Serverless.</li>
    <li><strong>Kỷ luật chống Denial of Wallet đã áp dụng thật:</strong> Ở mảng tính năng AI của <code>cuongthai.com</code>, từng có lần quên đặt một biến môi trường khiến tác vụ nền tự sinh bản tin mỗi sáng chạy tự động và tự tính tiền. Bài học thật đó dẫn tới bộ chốt chi phí cực chặt: <strong>trần token theo người/ngày</strong> (có trần mặc định ngay cả khi quên biến môi trường), <strong>trần tiền theo ngày hai mức</strong> (mức mềm cắt việc chạy nền, mức cứng cắt tất cả), và <strong>việc AI chạy nền mặc định TẮT</strong> — đó chính xác là tư duy quản trị ngân sách mà mọi kiến trúc sư Serverless phải có từ Ngày 1!</li>
  </ul>
</div>

<h4>4.3 Bài 4.4 dừng ở đâu — và Cloud Architecture Ch4 cùng Bài 4.5 đi sâu gì tiếp theo?</h4>
<p>Bài này dạy bạn <em>khi nào và vì sao</em> chọn Space-Based hay Serverless ở tầm phong cách kiến trúc phần mềm. Khi bạn cần đi sâu vào kỹ thuật triển khai trên nhà cung cấp cloud thật — cây quyết định chọn máy ảo, container, Kubernetes hay serverless, thiết kế chính sách auto scaling, nối AWS EventBridge + Step Functions + API Gateway và tối ưu giá Graviton/ARM/Spot — hãy học tiếp Chương 4 sắp ra mắt của khoá <a href="/courses/cloud-architecture">Cloud Architecture</a> (cụ thể các bài sắp ra mắt: <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-1-cay-quyet-dinh">4.1 Cây quyết định chọn nền chạy</a>, <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-2-autoscaling">4.2 Mẫu co giãn</a>, <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-3-serverless-kien-truc">4.3 Mẫu kiến trúc serverless</a> và <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-4-gia-may">4.4 Giá trên hiệu năng</a>). Ngay bài kế tiếp của khoá này (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>), ta sẽ gom toàn bộ tám phong cách của Chương 3–4 lên một bảng chấm sao tổng thể, học khái niệm <em>architecture quantum</em> và chốt phong cách tổng thể cho LabFlow AI.</p>

<h4>4.4 Bản ghi quyết định kiến trúc cho LabFlow AI: ADR-0027</h4>
<p>Nối tiếp trực tiếp <code>ADR-0024</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a>), <code>ADR-0025</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>) và <code>ADR-0026</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3</a>), ta ghi ranh giới rõ ràng cho Space-Based và Serverless trong LabFlow AI. Mẫu đầy đủ lưu tại <code>chay/swarch-4-4-space-serverless/ADR-0027-space-and-serverless-boundaries.md</code>:</p>

<pre><code class="language-text"># ADR-0027: Selective Use of Space-Based Buffering and Serverless Functions in LabFlow AI

- Status: Accepted (Extends ADR-0024, ADR-0025, and ADR-0026)
- Characteristics Prioritized: Elasticity for bursty tasks, Cost predictability, Operational simplicity (4-student team)

## Decision
1. Core CRUD &amp; Steady IoT Ingestion: STAY always-on (Service-Based / Modular Monolith + PostgreSQL + Redis).
   Do NOT put routine CRUD onto a full Space-Based grid or 100% Serverless FaaS.
2. Space-Based Reserve Gate (Conditional): ONLY if load testing proves exam-week registration writes
   breach 500 concurrent writes/sec on PostgreSQL, isolate ONLY the hot reservation counter onto a
   partitioned single-owner in-memory grid with durable Data Pumps, TLS/ACL, noeviction dirty queue,
   and mandatory Data Reader warm-up gate.
3. Serverless (FaaS) Scope: APPROVED ONLY for sporadic, stateless, short-lived edge jobs:
   - Lab photo thumbnailing triggered by object storage (strict prefix split: uploads/raw/ -&gt; uploads/processed/)
   - On-demand semester PDF lab safety certificate watermarking
   - Scheduled nightly orphan-file cleanup
   Mandatory CI Guardrails: timeoutSeconds &lt;= 30, reservedConcurrency cap, DB connection proxy
   (reservedConcurrency * poolPerInstance &lt;= 70% of dbMaxConnections), zero /tmp or module durable state.

## Rejected Alternatives
- Full Space-Based Architecture for all LabFlow AI: Excessive grid/collision/recovery complexity for 4 devs.
- 100% Serverless Backend: Cold-start tail latency, PostgreSQL connection storms, and cost inversion on steady IoT.</code></pre>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js/TypeScript + OpenJDK 21 + Bên Spring Boot)</h3>
<p>Cả bốn bài chạy thử dưới đây chạy hoàn toàn trên máy bạn bằng TypeScript thuần + <code>node:sqlite</code> / <code>node:test</code> có sẵn + OpenJDK 21, không cần cài gói ngoài hay tốn tiền cloud (số đo dưới đây chạy trên máy soạn <code>macOS arm64, Node v26.8.1</code> — máy bạn sẽ khác đôi chút về thời gian chạy test). Hãy kiểm tra nhanh phiên bản bằng lệnh <code>node -v</code>; lưu ý <code>node:sqlite</code> có thể in cảnh báo <code>ExperimentalWarning</code> trên màn hình — đó là bình thường, không phải lỗi:</p>

<table>
<thead>
  <tr>
    <th>Kết quả <code>node -v</code> trên máy bạn</th>
    <th>Cách chạy các tệp <code>.ts</code></th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Node &gt;= 22.18</strong> (kể cả Node 24/26)</td>
    <td>Chạy thẳng: <code>node chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code></td>
  </tr>
  <tr>
    <td><strong>Node 22.13 – 22.17</strong> (Node 20 chưa có <code>node:sqlite</code> ⇒ nâng lên Node 22 LTS)</td>
    <td>Thêm cờ chạy TS: <code>node --experimental-strip-types chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code></td>
  </tr>
</tbody>
</table>

<h4>Demo 1: Hứng đỉnh tải &amp; xung đột dữ liệu Space-Based vs Cold start, bão kết nối CSDL, vòng lặp DoW &amp; đảo chiều chi phí Serverless</h4>
<p>Mở và chạy tệp <code>chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code>. Chú ý bốn phần nối tiếp: Phần 1 dùng <code>node:sqlite</code> thật làm CSDL nền phía sau Data Pump ghi theo lô; Phần 2 tái hiện trực tiếp lỗi xung đột dữ liệu do trễ nhân bản 15 ms trên <code>OSC-204</code> và dập tắt nó bằng phân mảnh một chủ; Phần 3 mô phỏng cold start, cơn bão vượt trần <code>max_connections=100</code> của PostgreSQL và vòng lặp kích hoạt đốt ví trên kho đối tượng; Phần 4 in phép tính ước lượng đảo chiều chi phí minh bạch giả định (<code>$0.20 / 1 triệu lượt gọi</code> + <code>$0.00001667 / GB-giây</code> ở mức 256 MB / 150 ms so với container chạy cố định <code>$12.00 / tháng</code> — bạn hoàn toàn có thể thay bảng giá thật của hãng cloud mình chọn để tính lại!):</p>

<pre><code class="language-bash">node chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code></pre>

<div class="out">=== PART 1: SPACE-BASED FLASH SPIKE (60 REQUESTS, 40 SEATS) ===
directCentralDbBurst requests=60 pool=4 queueLimit=20 accepted=24 timedOut503=36
spaceGridInMemory requests=60 seats=40 ramBooked=40 ramSoldOut=20 queuedInDataPump=40
dataWriterFlush batches=3 sqlitePersisted=40 pendingPumpQueue=0 durableMatch=true

=== PART 2: SPACE-BASED DATA COLLISION (LAST OSCILLOSCOPE OSC-204) ===
replicatedAsyncGrid lagMs=15 initialStock=1 approved=2 buyers=[SE180101@PU-A,SE180202@PU-B] collisions=1 oversoldBy=1
partitionedOwnerGrid key=OSC-204 owner=PU-1 approved=1 rejected=[SE180202:SOLD_OUT] collisions=0 oversoldBy=0

=== PART 3: SERVERLESS HAZARDS &amp; GUARDRAILS ===
serverlessColdStartModel runtime=node22-thin-fn coldMs=158 warmMs=18 ratio=8.8x
serverlessColdStartModel runtime=jvm-spring-no-snapstart coldMs=2422 warmMs=22 ratio=110.1x
serverlessDirectDbStorm instances=30 poolEach=5 pgMax=100 opened=100 rejectedTooManyClients=50
serverlessWithProxyAndCap burst=30 reservedConcurrency=10 throttledSync429=20 logicalClientConns=50 simulatedProxyBackendConns=20 rejectedTooManyClients=0
dowGuardBadSamePrefix input=uploads/ output=uploads/ invocations=5 status=BLOCKED_RECURSION_LOOP
dowGuardCleanSplitPrefix input=uploads/raw/ output=uploads/processed/ invocations=1 status=COMPLETED

=== PART 4: ILLUSTRATIVE COST-INVERSION MODEL (BACK-OF-THE-ENVELOPE) ===
costModel profile=bursty-pdf-certificates invocations=2000 serverlessUsd=0.00 alwaysOnUsd=12.00 cheaper=SERVERLESS
costModel profile=moderate-daily-webhooks invocations=500000 serverlessUsd=0.41 alwaysOnUsd=12.00 cheaper=SERVERLESS
costModel profile=sustained-24x7-iot-frames invocations=50000000 serverlessUsd=41.26 alwaysOnUsd=12.00 cheaper=ALWAYS_ON_CONTAINER</div>

<p><em>Lưu ý mô phỏng:</em> Các tham số ở <strong>Phần 1</strong> (<code>pool=4, queueLimit=20</code>) và <strong>Phần 3</strong> (<code>coldInitMs</code>, <code>simulatedProxyBackendConns=20</code>) là <strong>tham số minh hoạ</strong> được chọn để thấy rõ cơ chế ngay trên một chiếc laptop — đừng coi đây là kết quả benchmark hiệu năng thật của PostgreSQL, PgBouncer hay AWS Lambda.</p>

<p>Đặt bốn phần output cạnh nhau để thấy bức tranh thật rõ. Ở <strong>Phần 1</strong>, khi 60 request đăng ký lao vào cùng lúc, đường đâm thẳng CSDL với bể kết nối mô phỏng chật hẹp từ chối tới <code>36</code> sinh viên bằng lỗi 503, trong khi 3 Processing Unit phân mảnh hấp thụ trọn 60 lượt trong RAM (<code>ramBooked=40, ramSoldOut=20</code>) rồi Data Writer xả gọn 40 bản ghi xuống SQLite trong 3 lô (<code>sqlitePersisted=40, durableMatch=true</code>). Ở <strong>Phần 2</strong>, lưới nhân bản bất đồng bộ giữa <code>PU-A</code> và <code>PU-B</code> bán lố chiếc <code>OSC-204</code> cuối cùng (<code>collisions=1, oversoldBy=1</code>), còn băm <code>OSC-204</code> về đúng một chủ <code>PU-1</code> chặn gọn người thứ hai (<code>collisions=0</code>). Sang <strong>Phần 3</strong>, 30 bản sao Serverless × 5 kết nối mỗi bản đâm vỡ trần <code>pgMax=100</code> làm rớt <code>50</code> kết nối; khi khoá <code>reservedConcurrency=10</code>, 20 lượt gọi đồng bộ vượt trần bị chặn với HTTP 429 (<code>throttledSync429=20</code> — Lambda không tự xếp hàng lượt gọi đồng bộ; muốn xếp hàng phải đặt SQS phía trước, còn lượt bất đồng bộ mới đi qua hàng đợi nội bộ và retry của Lambda), giữ bể logic ở mức <code>10 × 5 = 50</code> (<code>logicalClientConns=50</code>, đã nằm gọn dưới trần <code>&lt;= 70</code> của <code>ADR-0027</code>) rồi một proxy cấu hình trần mô phỏng <code>20</code> kết nối ghép kênh xuống PostgreSQL (<code>simulatedProxyBackendConns=20, rejectedTooManyClients=0</code>); và tách <code>uploads/raw/</code> khỏi <code>uploads/processed/</code> dập tắt vòng lặp đốt ví chỉ sau đúng 1 lượt chạy. Cuối cùng ở <strong>Phần 4</strong>, con số phơi bày điểm đảo chiều chi phí: 2.000 lượt xuất PDF thưa thớt chỉ tốn phần lẻ của 1 xu (<code>~$0.002</code>, làm tròn <code>0.00</code>) so với <code>$12.00</code> nuôi máy chủ, nhưng 50 triệu lượt gọi khung hình IoT chạy liên tục 24/7 vọt lên <code>$41.26</code> — đắt hơn gấp hơn 3 lần container cố định!</p>

<h4>Demo 2: Bộ kiểm toán tĩnh CI cho Space-Based &amp; Serverless (bắt 6 mối nguy trước khi merge)</h4>
<p>Tương tự bộ kiểm topology ở Bài 4.3, tệp <code>02-space-serverless-auditor.ts</code> quét hai thư mục cấu hình mẫu — <code>arch-clean/</code> và <code>arch-bad/</code> (mỗi thư mục gồm <code>manifest.json</code> và tệp mã handler serverless) — để áp tự động 6 luật fitness function (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>): <code>SPACE_DATA_COLLISION_RISK</code>, <code>SPACE_UNPROTECTED_GRID</code>, <code>SPACE_MISSING_WARMUP_READER</code>, <code>SERVERLESS_DB_STORM_RISK</code>, <code>SERVERLESS_RECURSION_OR_DOW</code> và <code>SERVERLESS_STATEFUL_OR_LONGRUN</code>:</p>

<pre><code class="language-bash">node chay/swarch-4-4-space-serverless/02-space-serverless-auditor.ts</code></pre>

<div class="out">=== AUDIT labflow-hybrid-clean: verdict=PASS violations=0 ===
=== AUDIT labflow-anti-pattern-bad: verdict=FAIL violations=6 ===
  [SPACE_DATA_COLLISION_RISK] labflow-anti-pattern-bad -&gt; hotMutableKeys=[seat_inventory,oscilloscope_stock] on replicated-async-active-active grid (use partitioned-single-owner routing)
  [SPACE_UNPROTECTED_GRID] labflow-anti-pattern-bad -&gt; tls=false acl=false dirtyEviction=allkeys-lru (must enable TLS+ACL and noeviction)
  [SPACE_MISSING_WARMUP_READER] labflow-anti-pattern-bad -&gt; processing units accept live traffic without Data Reader warm-up readiness gate
  [SERVERLESS_DB_STORM_RISK] photo-resizer-loop -&gt; usesConnectionProxy=false reservedConcurrency=0 pool=5 exceeds safe DB budget=70
  [SERVERLESS_RECURSION_OR_DOW] photo-resizer-loop -&gt; inputPrefix="uploads/" outputPrefix="uploads/" timeout=0s reservedConcurrency=0
  [SERVERLESS_STATEFUL_OR_LONGRUN] photo-resizer-loop (handlers/bad-fn.ts) -&gt; localState=true workloadShape=sustained-24x7-stream expectedMaxDurationSec=180</div>

<h4>Demo 3: Đóng gói cổng kiểm tra vào CI bằng <code>node:test</code></h4>
<p>Chạy bộ test tự động kiểm chứng đồng thời bộ quét tĩnh 6 luật lẫn các khẳng định hành vi runtime của Demo 1:</p>

<pre><code class="language-bash">node --test chay/swarch-4-4-space-serverless/03-space-serverless-fitness.test.ts</code></pre>

<div class="out">▶ LabFlow AI Space-Based &amp; Serverless Fitness Gates
  ✔ passes clean hybrid architecture with partitioned grid, TLS/ACL, warm-up gate, DB proxy and DoW caps (0.787541ms)
  ✔ catches all 6 hazards in bad architecture (collision, unprotected grid, no warm-up, DB storm, DoW loop, stateful/longrun) (0.556834ms)
  ✔ runtime verifies partitioned grid avoids collisions, flushes durably to SQLite, and guards DB storm + DoW recursion (79.795375ms)
✔ LabFlow AI Space-Based &amp; Serverless Fitness Gates (81.755792ms)
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 165.284459</div>

<h4>Demo 4 &amp; Bên Spring Boot: Bộ kiểm chạy thật trên OpenJDK 21 + Hazelcast MapStore &amp; Spring Cloud Function</h4>
<p>Nếu dự án của bạn viết bằng Java 21 / Spring Boot, bạn có thể chạy thẳng đủ cả 6 luật kiểm tra manifest và mã nguồn handler dưới dạng một tệp đơn OpenJDK 21 không cần thư viện ngoài:</p>

<pre><code class="language-bash">java chay/swarch-4-4-space-serverless/04-JavaSpaceServerlessGuard.java</code></pre>

<div class="out">JavaSpaceServerlessGuard[labflow-hybrid-clean]: verdict=PASS violations=0
JavaSpaceServerlessGuard[labflow-anti-pattern-bad]: verdict=FAIL violations=6
  - [SPACE_DATA_COLLISION_RISK] labflow-anti-pattern-bad uses replicated-async-active-active on hot mutable keys
  - [SPACE_UNPROTECTED_GRID] labflow-anti-pattern-bad tls=false acl=false eviction=allkeys-lru
  - [SPACE_MISSING_WARMUP_READER] labflow-anti-pattern-bad missing Data Reader warm-up gate
  - [SERVERLESS_DB_STORM_RISK] photo-resizer-loop
  - [SERVERLESS_RECURSION_OR_DOW] photo-resizer-loop
  - [SERVERLESS_STATEFUL_OR_LONGRUN] photo-resizer-loop (handlers/bad-fn.ts)</div>

<p><strong>Bên Spring Boot tương đương (đoạn này chỉ minh hoạ, không chạy trong bài — cần Spring Boot 3.x, thư viện Hazelcast và runtime Spring Cloud Function; hành vi ghi sau, chống xung đột và bộ kiểm tĩnh tương đương đã chạy thật ở Demo 1–4 phía trên):</strong> Trong hệ sinh thái Java/Spring, Processing Unit của Space-Based thường dựng bằng <strong>Hazelcast</strong> hoặc <strong>Apache Ignite</strong> nhúng trực tiếp với <code>IMap</code> phân mảnh đi kèm <code>MapStore</code> ghi sau bất đồng bộ (đóng vai cả Data Writer lẫn Data Reader khi bật <code>EAGER</code> warm-up); còn hàm Serverless độc lập nhà cung cấp được viết bằng bean <code>java.util.function.Function</code> qua <strong>Spring Cloud Function</strong> (kết hợp AWS Lambda SnapStart hoặc GraalVM Native Image để trị cold start của JVM):</p>

<pre><code class="language-java">// Spring Boot + Hazelcast (Space-Based MapStore ghi sau — chỉ minh hoạ)
@Configuration
public class LabSeatGridConfig {
    @Bean
    public Config hazelcastConfig(LabSeatMapStore seatMapStore) {
        Config cfg = new Config();
        MapConfig seatMap = new MapConfig("lab-seat-inventory")
            .setBackupCount(1) // 1 bản sao dự phòng đồng bộ trên PU ngang hàng
            .setMapStoreConfig(new MapStoreConfig()
                .setImplementation(seatMapStore)
                .setWriteDelaySeconds(5)  // Ghi sau bất đồng bộ (Data Pump -&gt; Data Writer)
                .setWriteBatchSize(50)
                .setInitialLoadMode(MapStoreConfig.InitialLoadMode.EAGER)); // Data Reader làm ấm RAM!
        cfg.addMapConfig(seatMap);
        return cfg;
    }
}

// Khung Data Writer + Data Reader sau Hazelcast MapStore&lt;K, V&gt; (chỉ minh hoạ)
@Component
public class LabSeatMapStore implements MapStore&lt;String, Integer&gt; {
    @Override public void store(String slotId, Integer seatsLeft) { /* upsert 1 dòng xuống PostgreSQL */ }
    @Override public void storeAll(Map&lt;String, Integer&gt; batch) { /* xả theo lô bản ghi bẩn từ RAM (Data Writer) */ }
    @Override public void delete(String slotId) { /* xoá 1 dòng trong PostgreSQL */ }
    @Override public void deleteAll(Collection&lt;String&gt; keys) { /* xoá theo lô trong PostgreSQL */ }
    @Override public Integer load(String slotId) { /* đọc 1 khoá từ PostgreSQL khi RAM miss */ return null; }
    @Override public Map&lt;String, Integer&gt; loadAll(Collection&lt;String&gt; keys) { /* nạp theo lô lên RAM (Data Reader) */ return Map.of(); }
    @Override public Iterable&lt;String&gt; loadAllKeys() { /* liệt kê khoá nóng để làm ấm lúc khởi động EAGER */ return List.of(); }
}

// Spring Cloud Function (Hàm Serverless FaaS — chỉ minh hoạ)
@Configuration
public class ThumbnailFunctionConfig {
    @Bean
    public Function&lt;StorageUploadEvent, ThumbnailResult&gt; labPhotoThumbnailer() {
        return event -&gt; {
            if (!event.key().startsWith("uploads/raw/")) {
                return ThumbnailResult.skipped(event.key()); // Chặn vòng lặp kích hoạt đốt ví!
            }
            String outKey = event.key().replace("uploads/raw/", "uploads/processed/");
            return ThumbnailResult.created(event.bucket(), outKey);
        };
    }
}</code></pre>

<ul>
  <li><strong>Vai trò từng phương thức trong <code>MapStore&lt;K, V&gt;</code>:</strong> <code>store</code> / <code>storeAll</code> (cùng <code>delete</code> / <code>deleteAll</code>) đóng vai <strong>Data Writer</strong> xả gom các thay đổi bẩn từ RAM xuống PostgreSQL sau mỗi <code>writeDelaySeconds</code>; <code>load</code> / <code>loadAll</code> nạp khoá còn thiếu từ PostgreSQL; còn <code>loadAllKeys</code> là điểm khởi đầu của <strong>Data Reader</strong> khi bật <code>InitialLoadMode.EAGER</code> để làm ấm toàn bộ lưới RAM trước khi mở traffic.</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chứng minh nút cổ chai CSDL bằng test tải TRƯỚC KHI nghĩ tới Space-Based:</strong> Đội kỹ thuật chuyên nghiệp không bao giờ mở dự án bằng lưới dữ liệu trong RAM. Họ tối ưu chỉ mục PostgreSQL, bật gom kết nối (PgBouncer), gắn Redis cache đọc và chạy đo tải thật (bạn sẽ luyện kỹ ở khoá sắp ra mắt <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>). Chỉ khi số liệu đo thật chứng minh lượng ghi đồng thời vượt trần CSDL chính, họ mới tách riêng đúng đường nóng đó (như kho vé hay bộ đếm flash sale) ra lưới RAM phân mảnh.</li>
  <li><strong>Giữ hàm Serverless gọn, đúng việc và cách ly khỏi bể kết nối CSDL quan hệ:</strong> Trong sản xuất, đội backend gom Serverless vào những rìa hướng sự kiện rõ ràng (xử lý ảnh/media, webhook, tác vụ lịch, API BFF dùng DynamoDB/HTTP). Hễ hàm nào chạm PostgreSQL là bắt buộc đi qua RDS Proxy / PgBouncer, khoá <code>reservedConcurrency</code> và gắn cảnh báo ngân sách trước khi ra mắt.</li>
  <li><strong>Diễn tập sự cố và rà soát hoá đơn định kỳ:</strong> Với cụm Space-Based, đội SRE cố tình tắt nóng một Processing Unit ngay giữa đợt tải giả lập để kiểm tra xem bản ghi bẩn trong Data Pump có sống sót không và Data Reader mất bao lâu để làm ấm nút thay thế. Với Serverless, đội theo dõi chi phí trên mỗi triệu lượt gọi hằng tháng để phát hiện sớm tác vụ nào đã vượt điểm đảo chiều chi phí và cần đưa về container chạy cố định.</li>
  <li><strong>Thương lượng với PM/khách hàng ở công ty outsourcing (như FPT Software):</strong> Khi khách hàng yêu cầu <em>"Làm toàn bộ hệ thống ERP 100% Serverless vì nghe nói miễn phí và scale vô hạn"</em>, đừng bác bỏ bằng câu chữ trừu tượng. Hãy bày ngay phép tính ước lượng 5 dòng (giống Demo 1 Phần 4): chỉ rõ chỗ thưa thớt Serverless tiết kiệm vượt trội so với chỗ API chạy đều 24/7 bị cold start, tốn phí proxy PostgreSQL và đảo chiều chi phí — rồi đề xuất một <code>ADR</code> lai sạch sẽ: container thường trực cho lõi nghiệp vụ, Serverless cho ảnh/PDF/cron ở rìa.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Kiến trúc Space-Based khác gì với việc chỉ gắn thêm Redis cache trước PostgreSQL?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Với Redis cache-aside thông thường, lượt đọc trúng RAM nhưng <em>mọi lượt ghi vẫn phải đi đồng bộ thẳng xuống CSDL trung tâm</em> — nên gặp bão ghi đột biến thì PostgreSQL vẫn nghẽn cứng. Kiến trúc Space-Based gỡ hoàn toàn CSDL khỏi đường xử lý đồng bộ: các Processing Unit giữ và sửa trực tiếp dữ liệu nóng trong lưới RAM phân tán, rồi mới đẩy xuống CSDL ở hậu trường qua Data Pump và Data Writer.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Rủi ro lớn nhất khi cho lượt ghi vào RAM trước là gì?"</em> → Nếu nút sập trước khi Data Pump lưu kịp bản ghi bẩn xuống đĩa thì sinh cửa sổ mất dữ liệu (RPO &gt; 0), và nhân bản bất đồng bộ giữa các PU dễ gây xung đột dữ liệu trên tồn kho hữu hạn nếu không phân mảnh theo khoá.</p>
    <p><strong>Lỗi hay gặp:</strong> Trả lời "Space-Based nghĩa là thay SQL bằng Redis" mà không nhắc tới Processing Unit, cơ chế ghi sau Data Pump/Writer hay làm ấm bằng Data Reader.</p>
  </li>
  <li><strong>[Junior · 1–2 năm] "Đội mình chuyển API xử lý ảnh lên AWS Lambda, tới sát giờ nộp bài của sinh viên thì PostgreSQL sập với lỗi <code>too many clients already</code>. Tại sao bị vậy và sửa thế nào?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Serverless nhân bản ngang theo số request đồng thời. Khi 30 bản sao Lambda cùng bật và mỗi bản mở bể 5 kết nối, chúng đòi 150 kết nối PostgreSQL cùng lúc, vượt trần mặc định <code>max_connections=100</code>. Cách sửa: đặt proxy gom kết nối (RDS Proxy hoặc PgBouncer) trước PostgreSQL, khoá trần <code>reservedConcurrency</code> để tổng kết nối xấu nhất luôn nằm trong ngân sách CSDL, hoặc tách hẳn hàm khỏi PostgreSQL bằng cách bắn sự kiện hoàn tất vào hàng đợi cho worker có bể kết nối cố định tự cập nhật.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Sao không tăng thẳng <code>max_connections</code> của PostgreSQL lên 5.000?"</em> → Mỗi kết nối PostgreSQL tốn RAM đáng kể cho tiến trình nền và gây tranh khoá/chuyển ngữ cảnh CPU nặng ở số lượng lớn; gom kết nối qua proxy hiệu quả và ổn định hơn nhiều.</p>
    <p><strong>Lỗi hay gặp:</strong> Đề xuất "mỗi request tự mở kết nối mới trong handler rồi đóng lại" — lúc bão tải, chi phí bắt tay kết nối liên tục vẫn làm nghẽn CPU và độ trễ của PostgreSQL.</p>
  </li>
  <li><strong>[Mid · 2–3 năm] "Trong hệ thống đặt vé dùng Space-Based, hai Processing Unit cùng bán mất chiếc ghế cuối cùng lúc cao điểm. Vì sao xảy ra lỗi đó và bạn thiết kế lại lưới thế nào?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Đó là lỗi <strong>xung đột dữ liệu (data collision)</strong> kinh điển do dùng lưới <em>nhân bản</em> chủ động-chủ động với độ trễ nhân bản bất đồng bộ: cả hai PU cùng đọc thấy <code>seats=1</code> trong RAM cục bộ trước khi cập nhật của PU kia kịp truyền qua mạng. Thiết kế lại sang <strong>lưới phân mảnh (partitioned grid)</strong> nơi Messaging Grid băm nhất quán theo mã sự kiện/ghế để điều tuyến mọi lượt ghi của khoá đó về đúng một PU chủ sở hữu duy nhất (chỉ dùng bản sao dự phòng đồng bộ để phòng khi chủ chết, không nhận ghi song song).</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Nếu đúng PU chủ sở hữu đó chết thì sao?"</em> → Deployment Manager / Data Grid nâng bản sao dự phòng đồng bộ lên làm chủ mới và đổi tuyến; nếu cả cụm khởi động lại từ đầu, Data Reader nạp lại trạng thái từ PostgreSQL trước khi mở cổng đón tải.</p>
    <p><strong>Lỗi hay gặp:</strong> Cố vá bằng khoá phân tán (distributed lock) xuyên mọi PU ở mỗi cú bấm chuột — làm thế sẽ dựng lại nút cổ chai đồng bộ trung tâm và đánh mất luôn lý do dùng Space-Based.</p>
  </li>
  <li><strong>[Senior · 3+ năm] "Khi nào Serverless trở nên ĐẮT HƠN hoặc CHẬM HƠN container chạy thường trực? Cho một ví dụ kiến trúc thật."</strong>
    <p><strong>Câu trả lời mẫu:</strong> Serverless toả sáng ở tác vụ thưa thớt, theo đợt, tự thu về 0. Nó đảo chiều cả chi phí lẫn độ trễ khi tải <strong>chảy đều liên tục 24/7 ở lưu lượng lớn</strong>, khi các bước truyền dữ liệu trung gian nặng qua kho lưu trữ/bộ điều phối, hoặc khi p99 đồng bộ không chịu được cold start. Ví dụ nổi tiếng có tài liệu chính thức là dịch vụ giám sát âm thanh/video của Amazon Prime Video năm 2023: chạy xử lý khung hình liên tục lưu lượng cao qua Step Functions, Lambda và trung chuyển S3 đụng trần mở rộng và tốn phí điều phối/S3 rất lớn; gom các bước gắn chặt đó vào một tiến trình duy nhất bỏ được truyền trung gian và, theo báo cáo của đội Prime Video, giảm chi phí hạ tầng rất mạnh.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Làm sao ngăn một lỗi code Serverless duy nhất đốt cháy hoá đơn cloud của công ty?"</em> → Đặt trần <code>reservedConcurrency</code>, timeout chặt, tách tuyệt đối tiền tố đầu vào/đầu ra ở bộ kích hoạt kho lưu trữ (ngăn vòng lặp đệ quy), bật WAF rate limit, và chạy cổng kiểm fitness trong CI kèm cảnh báo/ngắt ngân sách.</p>
    <p><strong>Lỗi hay gặp:</strong> Đứng về một cực đoan ("Serverless lúc nào cũng rẻ" hoặc "Prime Video chứng minh Serverless đã chết") thay vì khớp mô hình chi phí của nền chạy với đúng hình dạng lưu lượng của từng tác vụ.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-4-4-space-serverless/01-space-vs-serverless-runtime.ts</code> và kiểm đủ cả bốn phần output: xác nhận <code>durableMatch=true</code> ở Phần 1, so trực tiếp <code>collisions=1</code> với <code>collisions=0</code> ở Phần 2, so <code>rejectedTooManyClients=50</code> với <code>0</code> ở Phần 3, và quan sát điểm đảo chiều chi phí ở Phần 4.</li>
  <li>Chạy <code>node chay/swarch-4-4-space-serverless/02-space-serverless-auditor.ts</code> để xem đủ 6 lỗi vi phạm bị phát hiện trong thư mục <code>chay/swarch-4-4-space-serverless/arch-bad/</code>.</li>
  <li>Trên một bản sao tạm của <code>arch-bad/manifest.json</code> và <code>arch-bad/handlers/bad-fn.ts</code> (hoặc khôi phục lại sau khi thử): đổi <code>gridMode</code> thành <code>"partitioned-single-owner"</code>, bật <code>tlsEnabled: true</code>, <code>aclEnabled: true</code>, <code>dirtyQueueEvictionPolicy: "noeviction"</code> và <code>hasDataReaderWarmupGate: true</code>; tách <code>inputPrefix</code> (<code>"uploads/raw/"</code>) khỏi <code>outputPrefix</code> (<code>"uploads/processed/"</code>), đặt <code>timeoutSeconds: 15</code>, <code>reservedConcurrency: 10</code>, <code>usesConnectionProxy: true</code>, <code>expectedMaxDurationSec: 5</code>, <code>workloadShape: "bursty-event"</code>, và gỡ bỏ <code>localBookingCache</code> cùng <code>/tmp/</code> khỏi <code>handlers/bad-fn.ts</code>. Chạy lại Demo 2 tới khi báo <code>verdict=PASS violations=0</code>.</li>
  <li>Khôi phục tệp mẫu gốc (nếu đã sửa trực tiếp) rồi chạy cả hai cổng kiểm tra CI: <code>node --test chay/swarch-4-4-space-serverless/03-space-serverless-fitness.test.ts</code> và <code>java chay/swarch-4-4-space-serverless/04-JavaSpaceServerlessGuard.java</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 in <code>sqlitePersisted=40 pendingPumpQueue=0 durableMatch=true</code>, <code>partitionedOwnerGrid … collisions=0</code> và <code>dowGuardCleanSplitPrefix … invocations=1 status=COMPLETED</code>; bản <code>arch-bad</code> bạn tự sửa đạt <code>verdict=PASS violations=0</code>; Demo 3 báo <code>tests 3 / pass 3 / fail 0</code>; và Demo 4 trên OpenJDK 21 bắt đủ 6 luật trên thư mục <code>arch-bad</code> gốc.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Space-Based Architecture (Kiến trúc dựa trên không gian bộ nhớ)</span><span class="v">Phong cách phân tán gỡ CSDL trung tâm khỏi đường xử lý đồng bộ bằng cách giữ trạng thái nóng trong lưới RAM của Processing Unit và ghi sau bất đồng bộ.</span></div>
  <div class="kv"><span class="k">Processing Unit — PU (Đơn vị xử lý)</span><span class="v">Nút triển khai tự khép kín gói chung mã nghiệp vụ và phân mảnh lưới dữ liệu trong RAM để đọc/ghi chạy ở tốc độ bộ nhớ.</span></div>
  <div class="kv"><span class="k">Data Pump / Data Writer / Data Reader (Bơm / Bộ ghi / Bộ đọc dữ liệu)</span><span class="v">Đường ống bền vững bất đồng bộ của Space-Based: Data Pump chở thay đổi bẩn ra khỏi RAM, Data Writer ghi theo lô xuống CSDL, còn Data Reader nạp làm ấm RAM khi khởi động lạnh.</span></div>
  <div class="kv"><span class="k">Data Collision (Xung đột dữ liệu)</span><span class="v">Lỗi đua lệnh trong lưới RAM nhân bản chủ động-chủ động khi hai PU cùng sửa một khoá trong cửa sổ trễ nhân bản mạng, gây ghi đè hoặc bán lố tồn kho.</span></div>
  <div class="kv"><span class="k">Serverless Architecture — FaaS + BaaS (Kiến trúc không máy chủ)</span><span class="v">Phong cách phân tán ghép các hàm ngắn hạn chạy theo sự kiện tự thu về 0 (FaaS) với dịch vụ lưu trữ/hàng đợi/xác thực quản lý sẵn bên ngoài (BaaS).</span></div>
  <div class="kv"><span class="k">Cold Start (Khởi động lạnh)</span><span class="v">Độ trễ khởi tạo phát sinh thêm khi nền tảng Serverless dựng hộp cát mới và nạp runtime/code cho một bản sao hàm vừa thức dậy từ 0 hoặc vừa mở rộng.</span></div>
  <div class="kv"><span class="k">Denial of Wallet — DoW (Tấn công đốt ví)</span><span class="v">Tấn công kinh tế hoặc lỗi vòng lặp kích hoạt đệ quy buộc hàm Serverless tính tiền theo lượt chạy hàng triệu lần, biến đỉnh tải thành hoá đơn cloud khổng lồ.</span></div>
  <div class="kv"><span class="k">Cost Inversion (Đảo chiều chi phí)</span><span class="v">Ngưỡng lưu lượng mà tại đó chi phí gọi hàm Serverless chạy đều 24/7 vượt lên đắt hơn chi phí thuê cố định container hoặc VPS thường trực.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Kiến trúc Space-Based</strong> phá nút cổ chai ghi của CSDL trung tâm trong các cơn bão tải đột biến bằng cách chuyển trạng thái nóng lên lưới RAM của Processing Unit và ghi sau bất đồng bộ qua Data Pump + Data Writer — đổi lại là độ phức tạp rất cao, cửa sổ rủi ro RPO &gt; 0 và yêu cầu làm ấm RAM.</li>
  <li>Với tài nguyên hữu hạn (ghế phòng lab, máy hiện sóng, vé sự kiện) trên lưới Space-Based, tuyệt đối không dùng nhân bản bất đồng bộ hai chiều; hãy dùng <strong>phân mảnh một chủ sở hữu theo khoá</strong> để triệt tiêu xung đột dữ liệu, kèm TLS/ACL, <code>noeviction</code> cho hàng đợi bẩn và cổng làm ấm Data Reader.</li>
  <li><strong>Kiến trúc Serverless (FaaS + BaaS)</strong> tối ưu cho tác vụ thưa thớt, bùng phát theo đợt, không trạng thái nhờ kinh tế thu về 0 — không hợp cho đường ống tải đều 24/7 nơi cold start, bão kết nối CSDL và đảo chiều chi phí lấn át lợi ích.</li>
  <li>Luôn bảo vệ hệ Serverless bằng các lá chắn từ Ngày 1: <strong>proxy gom kết nối + trần <code>reservedConcurrency</code></strong> khi chạm CSDL quan hệ (nhớ rằng gọi đồng bộ vượt trần bị chặn 429; cần xếp hàng thì đặt SQS phía trước), <strong>tách tiền tố vào/ra kho đối tượng</strong> (dập vòng lặp đốt ví DoW), <strong>khoá chống trùng (idempotency key) + DLQ</strong> cho giao nhận at-least-once (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>), đặt timeout chặt, và không giữ trạng thái bền vững trong <code>/tmp</code> hay RAM cục bộ.</li>
  <li>Bằng chứng ngành (Amazon Prime Video 2023 gom dịch vụ giám sát về một khối) và bài học chốt ngân sách AI ngay trên <code>cuongthai.com</code> đều khẳng định <strong>kiến trúc lai (<code>ADR-0027</code>)</strong> luôn thắng sự cực đoan: giữ API cốt lõi tải đều trên container thường trực, chỉ dùng Serverless hoặc Space-Based đúng nơi hình dạng tải thật sự cần.</li>
  <li>Đào sâu cây quyết định nền chạy cloud, auto scaling và EventBridge/Step Functions ở chương 4 sắp ra mắt của khoá <a href="/courses/cloud-architecture">Cloud Architecture</a>, và bước sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a> để chấm sao toàn bộ các phong cách kiến trúc cùng khái niệm architecture quantum.</li>
</ul>

<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Scaling up the Prime Video Audio/Video Monitoring Service — Prime Video Tech (2023)</span><span class="lc-sub">Bài viết chính thức từ đội kỹ thuật Prime Video giải thích vì sao xử lý khung hình liên tục lưu lượng lớn trên Step Functions + Lambda + S3 đụng trần mở rộng/chi phí và cải thiện mạnh sau khi gom về một tiến trình.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Cloud Design Patterns — Microsoft Azure Architecture Center</span><span class="lc-sub">Danh mục chính thức về các mẫu Cache-Aside, Claim-Check, Queue-Based Load Leveling, Throttling, Valet Key và Sharding làm nền tảng cho cả Space-Based lẫn Serverless.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Chính sách đuổi khoá, độ bền &amp; phân mảnh cụm</span><span class="lc-sub">Tài liệu gốc về cấu trúc dữ liệu trong bộ nhớ, sự khác biệt giữa <code>noeviction</code> và LRU, độ trễ nhân bản và nguyên lý sharding.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Giới hạn kết nối &amp; độ bền lưu trữ</span><span class="lc-sub">Nguồn tra cứu chuẩn về <code>max_connections</code>, lý do đợt tải Serverless cần proxy gom kết nối, và vai trò CSDL nền bền vững.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (<code>node:sqlite</code> &amp; <code>node:test</code>)</span><span class="lc-sub">Tài liệu chính thức cho mô-đun SQLite tích hợp và trình chạy kiểm thử gốc được dùng để chạy Data Writer và cổng fitness CI trong bài mà không cần cài gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — Choosing a style: star ratings, team size, and starting simple|||4.5 — Chọn phong cách: bảng chấm sao, cỡ đội, và bắt đầu đơn giản",
      slug: "swarch-4-5-chon-phong-cach",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổng hợp cách chọn phong cách kiến trúc có lý do: bảng chấm sao 1★–5★ theo đặc tính (điều chỉnh từ khung Richards & Ford), Định luật Conway và cỡ đội, khái niệm Architecture Quantum (ghép nối tĩnh và đồng bộ), chiến lược bắt đầu đơn giản cùng kiến trúc lai, chốt ADR-0028 cho LabFlow AI kèm 4 demo chạy thật trên Node.js/TypeScript và OpenJDK 21.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Choosing an Architecture Style</span>
<h2>Choosing a style: star ratings, team size, and starting simple</h2>
<p class="lead">Across Chapters 3 and 4, you unpacked nine architectural styles — from <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Layered</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Modular Monolith</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Microkernel</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Pipeline</a> to <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Service-Based</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Microservices</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Event-Driven</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Space-Based &amp; Serverless</a>. Now comes the question every thesis committee, engineering manager, and senior interviewer actually grades you on: <strong>how do you pick ONE (or a hybrid) for a real system and prove why you rejected the others?</strong> In this lesson, you will build a weighted 1★–5★ decision matrix grounded in your top 3 architecture characteristics, factor in Conway’s Law and team size, define <strong>Architecture Quanta</strong> so you never split into "fake independent services," lock in <code>ADR-0028</code> for LabFlow AI, and run automated style-and-quantum fitness checks in Node.js/TypeScript and OpenJDK 21.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Architecture Styles</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 — Modern Architecture (Clean, DDD &amp; Microservices)</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Team Project 5.1 — Choosing an Architecture with Reasoning</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Monolith vs. Splitting Services by Numbers</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-5-quyet-dinh-kho-dao-nguoc">Node.js 18.5 — Hard-to-Reverse Decisions</a>: basic style definitions, the starter rule of thumb for monolith-first, and a brief mention of Conway’s Law. We will not repeat those introductions — instead, this lesson goes deep into <strong>weighted star-rating selection matrices, static vs. synchronous dynamic coupling inside an Architecture Quantum, team-to-quantum cognitive-load math, hybrid quantum mapping, production security trade-offs, and CI fitness gates for <code>ADR-0028</code></strong>.</p></div>

<h3>1. The star-rating comparison matrix: choosing the "least worst" trade-off</h3>
<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Lesson 1.4</a>, you learned architecture’s first law: <em>there is no "best" architecture — only the least worst set of trade-offs for your constraints.</em> Mark Richards and Neal Ford (<em>Fundamentals of Software Architecture</em>, 2020) popularized a practical tool to make those trade-offs visible in one glance: a <strong>1★ to 5★ architecture style rating matrix</strong>, where <code>1★</code> means weak/expensive/hard and <code>5★</code> means strong/simple/inexpensive.</p>

<p><strong>Everyday analogy — Choosing a vehicle instead of arguing about "the best vehicle":</strong> Asking "Is Microservices better than a Modular Monolith?" is like asking "Is an 18-wheel cargo truck better than a Honda Wave motorbike?" If you commute 4 km through narrow Hanoi or Ho Chi Minh City alleys on a student budget, the cargo truck is a disaster — expensive, impossible to park, and slower door-to-door. If you haul 20 tons of electronics between Binh Duong and Hai Phong every night, the motorbike breaks immediately. The star matrix does not crown a universal winner; it maps each vehicle’s strengths and penalties against <em>your actual trip</em>.</p>

<p>The table below is <strong>adapted from Richards &amp; Ford’s (2020) 1★–5★ framework, with ratings recalibrated by the lesson author for teaching purposes (not verbatim figures from the book)</strong>. Specifically, it adds two rows not in the original summary chart — Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>) and Serverless FaaS+BaaS (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Lesson 4.4</a>) — adds an <strong>ACID Data Consistency</strong> column (crucial for business apps like LabFlow AI), intentionally <strong>omits the book’s Performance column</strong> (since runtime performance depends heavily on indexing, caching, and implementation details covered per style in Chapters 3–4), and adjusts several cells (such as Space-Based Fault Tolerance/Evolvability and Event-Driven Elasticity) for classroom contrast:</p>

<table>
<thead>
  <tr>
    <th>Architecture Style</th>
    <th>Simplicity</th>
    <th>Initial Cost</th>
    <th>Modularity</th>
    <th>Deployability</th>
    <th>Testability</th>
    <th>Scalability</th>
    <th>Elasticity</th>
    <th>Fault Tolerance</th>
    <th>Evolvability</th>
    <th>ACID Consistency</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Layered (3.1)</strong></td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★★★ (5)</td>
  </tr>
  <tr>
    <td><strong>Modular Monolith (3.2)</strong></td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★★ (5)</td>
  </tr>
  <tr>
    <td><strong>Microkernel (3.3)</strong></td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★☆☆ (3)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
  </tr>
  <tr>
    <td><strong>Pipeline (3.4)</strong></td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★☆☆ (3)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★☆☆ (3)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★☆☆ (3)</td>
  </tr>
  <tr>
    <td><strong>Service-Based (4.1)</strong></td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
  </tr>
  <tr>
    <td><strong>Microservices (4.2)</strong></td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★☆☆☆☆ (1)</td>
  </tr>
  <tr>
    <td><strong>Event-Driven (4.3)</strong></td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★☆☆☆☆ (1)</td>
  </tr>
  <tr>
    <td><strong>Space-Based (4.4)</strong></td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★☆☆ (3)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★☆☆☆☆ (1)</td>
  </tr>
  <tr>
    <td><strong>Serverless FaaS+BaaS (4.4)*</strong></td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)*</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★☆ (4)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★☆☆☆ (2)</td>
  </tr>
</tbody>
</table>
<p><em>*Note on Serverless Cost: 4★ applies to sporadic, bursty workloads that benefit from scale-to-zero; under continuous 24/7 high-throughput traffic, cost inversion drops Serverless cost efficiency sharply (as proven in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Lesson 4.4</a>).</em></p>

<h4>How to read the matrix without fooling yourself</h4>
<p>Notice two dramatic patterns immediately when you scan the rows:</p>
<ul>
  <li><strong>The Simplicity/Cost vs. Scalability/Fault-Tolerance seesaw:</strong> Every distributed style that earns 5★ in Scalability or Fault Tolerance pays for it with 1★–2★ in Simplicity, Cost, or ACID Data Consistency. You cannot have 5★ in all ten columns simultaneously.</li>
  <li><strong>Weighting beats raw totals:</strong> If you naively sum all ten columns equally, Microservices sums to <code>36</code> and Modular Monolith sums to <code>33</code> — tricking a 4-student project into picking Microservices! Instead, you MUST multiply each column by the priority weight of the <strong>Top 3 driving characteristics</strong> you extracted in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Lesson 1.2</a> and quantified via quality scenarios in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>. When you run Demo 1 below, the exact same teaching matrix ranks <strong>Modular Monolith #1</strong> for LabFlow AI (4 students, 1 VPS), <strong>Service-Based #1</strong> for a 16-engineer campus platform, and <strong>Microservices #1</strong> for a 48-engineer multi-squad e-commerce platform!</li>
</ul>

<h4>Worked by hand (no code yet): how weighted scoring produces <code>127/165</code></h4>
<p>Before running Demo 1, multiply a small <strong>3 styles × 3 top characteristics</strong> slice by hand using LabFlow AI’s Top 3 drivers (each assigned weight <code>5</code>; max possible across these 3 columns is <code>(5 + 5 + 5) × 5 = 75</code>):</p>

<table>
<thead>
  <tr>
    <th>Style</th>
    <th>Simplicity (weight 5)</th>
    <th>Initial Cost (weight 5)</th>
    <th>ACID Consistency (weight 5)</th>
    <th>Top-3 Subtotal (max 75)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Modular Monolith (3.2)</strong></td>
    <td>4★ × 5 = 20</td>
    <td>5★ × 5 = 25</td>
    <td>5★ × 5 = 25</td>
    <td><strong>70 / 75 (93.3%)</strong></td>
  </tr>
  <tr>
    <td><strong>Service-Based (4.1)</strong></td>
    <td>3★ × 5 = 15</td>
    <td>4★ × 5 = 20</td>
    <td>4★ × 5 = 20</td>
    <td><strong>55 / 75 (73.3%)</strong></td>
  </tr>
  <tr>
    <td><strong>Microservices (4.2)</strong></td>
    <td>1★ × 5 = 5</td>
    <td>1★ × 5 = 5</td>
    <td>1★ × 5 = 5</td>
    <td><strong>15 / 75 (20.0%)</strong></td>
  </tr>
</tbody>
</table>
<p>Demo 1 simply repeats that exact multiplication across all 10 columns of Scenario A (weights: <code>5, 5, 5, 4, 4, 3, 3, 2, 1, 1</code>, whose sum is <code>33</code>, so max score is <code>33 × 5 = 165</code>). For Modular Monolith, adding the remaining 7 weighted columns (<code>4×4 + 4×4 + 3×3 + 3×3 + 2×2 + 2×1 + 1×1 = 57</code>) to the Top-3 subtotal gives <code>70 + 57 = 127 / 165 (77.0%)</code> — the exact number you will see printed by Demo 1.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating the Star Matrix as a Popularity Contest (or Giving Every Characteristic Weight 5).</strong> When a stakeholder says "We want simplicity, low cost, infinite scalability, instant elasticity, and 99.999% uptime," assigning weight 5 to everything destroys the entire point of trade-off analysis. You can only pick <strong>at most three primary drivers</strong> (weight 5) and demote the rest to secondary or low weights. Also never confuse star ratings with objective physics constants — stars are conversation starters that force your team to verify assumptions with prototypes and load numbers.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Lock Top 3 Drivers</span><span class="lz-d">Extract at most 3 measurable quality attribute scenarios (Lesson 1.2–1.3) plus hard constraints (budget, deadline, VPS RAM).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check Team &amp; Conway</span><span class="lz-d">Count active engineers, squads, and ops maturity. Reject any style whose operational overhead exceeds team capacity.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Map Architecture Quanta</span><span class="lz-d">Group components that share strict ACID data or synchronous latency/availability needs; split only where characteristics truly diverge.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Score Each Quantum</span><span class="lz-d">Apply weighted star ratings <em>per quantum</em> — allowing a hybrid (e.g., Modular Monolith core + Async/Serverless edge).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Write ADR + Triggers</span><span class="lz-d">Record chosen + rejected options and numeric revisit triggers in an MADR (Lesson 2.3), enforced by CI fitness functions.</span></div>
</div>

<h3>2. Conway’s Law in brief, team size, and cognitive load</h3>
<p>Technical star ratings are only half the equation. In 1968, Melvin Conway published his landmark paper <em>"How Do Committees Invent?"</em> observing what is now called <strong>Conway’s Law</strong>: <em>"Organizations which design systems are constrained to produce designs which are copies of the communication structures of these organizations."</em></p>

<p><strong>Everyday analogy — Four cooks in one small kitchen vs. seven separate food stalls:</strong> Suppose four FPTU students open a banh mi shop together. Working shoulder-to-shoulder at one clean counter with four clearly divided stations (bread oven, meat prep, sauces, cashier — a <strong>Modular Monolith</strong>), they hand ingredients directly across the counter and serve customers rapidly. Now imagine those same four students rent <em>seven separate stalls</em> across two streets (bread stall, pate stall, cilantro stall, chili stall, wrapper stall, billing stall, delivery stall — <strong>Microservices</strong>). Suddenly there are fewer cooks than stalls! Half the day vanishes walking between stalls, paying seven rent bills, and locking seven doors every night.</p>

<p>That is why <strong>team size and operational maturity</strong> act as hard filters before you ever touch Microservices or Space-Based Architecture:</p>
<ul>
  <li><strong>1–8 engineers (solo maker, student capstone SWP391/SEP490, early startup):</strong> One tightly coordinated team communicates effortlessly in one chat room. Splitting into 6–10 distributed services creates fewer than one engineer per service, crushing velocity under CI pipelines, Docker builds, schema contracts, and cross-service debugging. Start with a <strong>Modular Monolith</strong> (plus at most one isolated async worker/serverless edge if a workload has incompatible runtime behavior).</li>
  <li><strong>10–30 engineers (2–4 feature squads):</strong> Merge conflicts and shared release trains start hurting a single monolith, yet you still may not have a dedicated platform/SRE team for full Kubernetes + service mesh + Saga orchestration. A disciplined <strong>Modular Monolith</strong> or <strong>Service-Based Architecture</strong> (4–12 coarse domain services, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>) is often the pragmatic sweet spot.</li>
  <li><strong>30+ engineers (4+ autonomous stream-aligned squads + platform support):</strong> At this scale, Conway’s Law flips in your favor. You can intentionally use the <strong>Inverse Conway Maneuver</strong> — reorganizing teams around business subdomains first (for example, Booking Squad, IoT Telemetry Squad, Billing Squad) so each squad owns its service, database, and deployment cadence end-to-end without waiting on other teams.</li>
</ul>
<p><em>Note: The team-size bands above are pedagogical guidelines for planning, not rigid universal laws — a highly mature 12-person SRE-heavy team can run more services than a chaotic 40-person team with zero CI automation. You will study Conway’s Law, the Inverse Conway Maneuver, cognitive load, and the four team types of Team Topologies (Skelton &amp; Pais, 2019) in full depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1</a>.</em></p>

<h3>3. Architecture Quantum: the hidden unit of independent design</h3>
<p>Why do so many teams think they built "Microservices" — complete with 6 Git repositories and 6 Docker containers — only to discover that changing one column forces all 6 services to deploy together at midnight, and one slow AI call takes down the booking page? Because they split <em>containers</em> without understanding the <strong>Architecture Quantum</strong>.</p>

<p>Introduced by Neal Ford, Rebecca Parsons, and Patrick Kua (<em>Building Evolutionary Architectures</em>) and refined by Mark Richards and Neal Ford (<em>Fundamentals of Software Architecture</em>, 2020; <em>Software Architecture: The Hard Parts</em>), an <strong>Architecture Quantum</strong> is defined as:</p>
<blockquote><p><strong>An independently deployable artifact with high functional cohesion, high static coupling, and synchronous dynamic coupling.</strong></p></blockquote>

<p><strong>Everyday analogy before the four technical terms — Two shops sharing one kitchen vs. two shops waiting on each other:</strong></p>
<ul>
  <li><strong>Static coupling (two shops sharing one kitchen):</strong> Two banh mi storefronts hang separate signs out front (2 containers), yet both cook in the exact same kitchen and freezer (1 shared writable database). If the stove breaks or the kitchen closes for renovation (DB outage or schema migration), both shops halt at the exact same moment.</li>
  <li><strong>Synchronous dynamic coupling (two shops with separate kitchens that must wait on each other to hand over an order):</strong> Shop A and Shop B each have their own kitchen, yet every time a customer orders at Shop A, the cook walks next door and stands waiting for Shop B to finish frying before handing over the meal (blocking HTTP call without fallback). If Shop B gets slow or shuts down, Shop A’s customer queue freezes anyway.</li>
</ul>

<p>Map those two axes first — <strong>shared writable data (static)</strong> vs. <strong>blocking wait (synchronous dynamic)</strong> — before reading the four formal terms:</p>
<table>
<thead>
  <tr>
    <th>Axis 1: Shared writable DB? (Static coupling)</th>
    <th>Axis 2: Blocking wait without fallback? (Sync dynamic coupling)</th>
    <th>Resulting Quantum Reality</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Yes — Shared DB</strong> (same kitchen)</td>
    <td><strong>Yes — Blocking wait</strong> (wait on each other)</td>
    <td><strong>1 Quantum</strong> (maximum coupling: shared DB outage + sync latency chain)</td>
  </tr>
  <tr>
    <td><strong>Yes — Shared DB</strong> (same kitchen)</td>
    <td><strong>No — Independent / Async calls</strong></td>
    <td><strong>1 Static Quantum</strong> (DB outage, connection pool, and schema changes still bind all services)</td>
  </tr>
  <tr>
    <td><strong>No — Separate DBs</strong> (separate kitchens)</td>
    <td><strong>Yes — Blocking wait</strong> (wait on each other)</td>
    <td><strong>2 Static Quanta, 1 Effective Sync Quantum</strong> (runtime availability multiplies: <code>A1 × A2</code>)</td>
  </tr>
  <tr>
    <td><strong>No — Separate DBs</strong> (separate kitchens)</td>
    <td><strong>No — Async queue / fallback</strong> (order ticket window)</td>
    <td><strong>2 Truly Independent Quanta</strong> (deploy, fail, and scale independently — LabFlow <code>ADR-0028</code>)</td>
  </tr>
</tbody>
</table>

<p>Now let us unpack all four phrases of the formal definition — each one carries real engineering teeth:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Independently<br>Deployable Artifact</span><span class="lz-v">A self-contained deployable unit (a container, JAR, or serverless function) <strong>together with all supporting parts it requires to function</strong> — including its database schema, cache, or embedded queue. If Service A cannot boot or migrate without deploying Service B in lockstep, they are NOT separate quanta.</span></div>
  <div class="lz-layer"><span class="lz-k">2. High Functional<br>Cohesion</span><span class="lz-v">The code and data inside the quantum belong together around a cohesive business purpose (for example, room booking + equipment reservation + overdue rules inside LabFlow’s core academic workflow).</span></div>
  <div class="lz-layer"><span class="lz-k">3. High Static<br>Coupling</span><span class="lz-v">Elements tightly bound at build/boot/storage time — such as in-process module calls, shared domain libraries, or <strong>sharing the same writable database</strong>. Sharing one PostgreSQL database immediately pulls multiple containers back into <strong>ONE static Architecture Quantum</strong> for schema, scaling, and DB outage blast radius!</span></div>
  <div class="lz-layer"><span class="lz-k">4. Synchronous<br>Dynamic Coupling</span><span class="lz-v">Runtime communication where Service A makes a blocking synchronous call (HTTP/gRPC) to Service B and <em>cannot finish its work if B is slow or down</em> (no async decoupling or fallback). Even if A and B have separate databases (2 static quanta), a blocking sync chain merges their runtime <strong>availability, latency, and scalability fate</strong> into <strong>ONE effective operational quantum</strong>.</span></div>
</div>

<h4>What if… you split LabFlow AI into 4 Docker containers pointing to 1 PostgreSQL database?</h4>
<p>Watch what happens in Demo 1 Part 2 when our graph analyzer inspects three topologies:</p>
<ul>
  <li><strong>Topology 1 (<code>naive-4-services-shared-db</code>):</strong> Four separate deployable services (<code>booking-svc</code>, <code>inventory-svc</code>, <code>penalty-svc</code>, <code>ai-svc</code>) all writing to <code>labflow_pg</code>. Result: <code>staticQuanta = 1</code>, <code>effectiveSyncQuanta = 1</code>. You paid the operational cost of four containers, yet a PostgreSQL restart, connection-pool exhaustion, or breaking schema migration still hits all four at once. In Demo 1 Part 2, the simulator assigns illustrative per-node availabilities of <code>99.9%</code> to <code>booking-svc</code>, <code>inventory-svc</code>, and <code>penalty-svc</code> and <code>99.5%</code> to <code>ai-svc</code>; because all four collapse into the same group, the script multiplies them as a simplified shared-fate estimate: <code>0.999 × 0.999 × 0.999 × 0.995 = 99.202%</code> (note that this treats the four coupled nodes as independent failure factors for modeling contrast, whereas in reality a shared-DB failure is a correlated common-mode event).</li>
  <li><strong>Topology 2 (<code>sync-chain-3-services-separate-dbs</code>):</strong> Three services with three separate databases (<code>booking_pg</code>, <code>inventory_pg</code>, <code>ai_pg</code>) — so <code>staticQuanta = 3</code> — but <code>booking-svc</code> synchronously calls <code>inventory-svc</code> which synchronously calls <code>ai-svc</code> (99.0% availability) with zero fallback. Result: <code>effectiveSyncQuanta = 1</code>, and combined availability drops to <code>0.999 × 0.999 × 0.990 = 98.802%</code>! Your core booking page inherited the slow LLM’s downtime.</li>
  <li><strong>Topology 3 (<code>labflow-2-quanta-hybrid-adr0028</code>):</strong> <strong>Quantum 1 (<code>labflow-core</code>)</strong> is a Modular Monolith with <code>labflow_pg</code> (<code>99.9%</code> availability). <strong>Quantum 2 (<code>labflow-edge-worker</code>)</strong> owns <code>edge_jobs_store</code> and receives AI/PDF tasks over an <strong>asynchronous queue</strong> with graceful fallback. Result: <code>staticQuanta = 2</code>, <code>effectiveSyncQuanta = 2</code>, so Quantum 1’s availability (<code>99.9%</code> in the model) is not dragged down by Quantum 2’s latency even while Quantum 2 waits 90 seconds on an external LLM gateway — because they communicate via an asynchronous queue with fallback, <em>provided the queue itself is bounded and has an explicit overflow policy</em>. In production, you must cap queue depth (max pending jobs + TTL) and define what happens if Q2 workers die or the queue fills up (return HTTP 429/503 backpressure on new AI requests, route failed jobs to a Dead-Letter Queue, and degrade AI features gracefully so core room booking stays unaffected).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fake Split: 4 Services + 1 Shared DB → Actually 1 Quantum</div><div class="lz-nsub">High static coupling through <code>labflow_pg</code> merges schema changes, pool saturation, and DB scaling into one shared fate.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Leaky Split: 3 Separate DBs + Sync Chain → 1 Effective Sync Quantum</div><div class="lz-nsub"><code>booking → inventory → ai</code> blocking HTTP without fallback drags booking’s runtime availability down from <code>99.9%</code> to <code>98.802%</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">True Two-Quantum Hybrid (LabFlow ADR-0028) → 2 Independent Quanta</div><div class="lz-nsub"><strong>Q1 (<code>labflow-core</code>, Modular Monolith)</strong> optimizes for Simplicity + ACID; <strong>Q2 (<code>labflow-edge-worker</code>, Async/Serverless-ready)</strong> optimizes for Fault Isolation + Burst Elasticity across a signed async queue boundary.</div></div></div>
</div>

<p><strong>The big unlock — Why Hybrid Architecture is the industry norm:</strong> Once you think in Architecture Quanta, you stop forcing an entire company into one style. Each quantum picks the style that matches <em>its own</em> driving characteristics. That is why real production systems routinely pair a Modular Monolith (or Service-Based core) for ACID business workflows with an Event-Driven/Async worker or Serverless quantum for media, emails, webhooks, and slow AI calls.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Resume-Driven Microservices" and Fake Quanta.</strong> Splitting a 4-developer project into 7 microservices before the domain boundaries are even understood does not make your system scalable — it maximizes <em>accidental complexity</em>. Worse, teams in a hurry almost always leave those 7 services pointing at the same PostgreSQL database or chaining synchronous HTTP calls without fallbacks, getting all the operational pain of distributed systems with <strong>zero</strong> quantum independence.</p></div>

<h3>4. Starting simple, security trade-offs, real-world evidence &amp; choosing for LabFlow AI (ADR-0028)</h3>
<p>Martin Fowler’s well-known <strong>MonolithFirst</strong> heuristic captures his practical observation: <em>almost all the successful microservice stories he has encountered started with a monolith that grew too big and was broken up, whereas teams that started directly with microservices often ran into trouble.</em> Fowler explicitly notes that this is an observation from stories he has heard, not statistical data. Why does this pattern recur so often? Because at Day 1, your domain model is still changing every week. Refactoring a module boundary inside a Modular Monolith costs one Pull Request and zero network migrations; redrawing a service boundary across two deployed databases and Kafka topics costs months.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Modular Monolith (+ Edge Q2 if needed)</span><span class="lz-d">1–8 devs. One ACID DB, strict CI module boundaries (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>), plus an isolated async worker ONLY for incompatible long/spiky jobs.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Measure Real Pain (Triggers)</span><span class="lz-d">Track merge/release contention, per-module CPU/IOPS, and deployment cadence — never split based on hype or gut feeling.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Service-Based or Selective Extraction</span><span class="lz-d">10–30 devs. Peel off ONLY the hot or independently-owned module (e.g., IoT telemetry) into a separate quantum (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>, Strangler Fig in <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Lesson 10.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">True Multi-Quantum / Microservices</span><span class="lz-d">30+ devs / autonomous squads. Separate DB per service, contract tests, tracing, and platform automation justify the distributed tax (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>).</span></div>
</div>

<h4>Security &amp; attacker’s angle: Attack Surface vs. Blast Radius when picking a style</h4>
<p>Every style choice also reshapes your security profile — a dimension students almost always forget until an incident hits:</p>
<ul>
  <li><strong>Too many quanta too early multiplies your East-West Attack Surface:</strong> Turning 1 in-process function call into 7 network-exposed microservices creates 7 HTTP/queue surfaces, 7 sets of secrets/tokens, and 7 CI/CD pipelines to harden. A small team without dedicated security engineering often leaves internal endpoints unauthenticated (<code>authMode: "none"</code>, caught by Rule 6 in Demo 2 &amp; Demo 4) or leaks production credentials across environments — just like the real <code>10/10/2026</code> incident on <code>cuongthai.com</code> where local dev/test runs touched live R2 keys (leaving 98 test files in production) and sent real outbound report emails before strict non-production sandboxing was enforced.</li>
  <li><strong>Too few boundaries expands your Blast Radius:</strong> Conversely, cramming untrusted external webhooks, heavy PDF rendering, or slow LLM loops inside the exact same OS process and memory space as your booking API means one malicious large upload or memory leak triggers an OS Out-Of-Memory kill (<code>Exited (137)</code>) that knocks out the entire platform at once.</li>
  <li><strong>The balanced defense for LabFlow AI:</strong> Keep the count of quanta small (<strong>2 quanta</strong>), enforce strict module/SQL boundaries inside Quantum 1, and require cryptographic authentication (<code>hmac-sha256</code> or mTLS) plus strict environment sandboxing on the single boundary connecting Quantum 1 and Quantum 2.</li>
</ul>

<h4>Real-world industry evidence (official engineering sources)</h4>
<ul>
  <li><strong>Segment — <em>"Goodbye Microservices"</em> (2018, official blog):</strong> Segment’s engineering team documented how splitting over a hundred integration destinations into separate microservices and repositories overwhelmed their small team with operational toil, dependency drift, and flaky deployments — leading them to consolidate back into a single well-structured service to regain engineering velocity.</li>
  <li><strong>Shopify — <em>"Deconstructing the Monolith"</em> (2019, official engineering blog):</strong> Rather than smashing a massive Ruby on Rails codebase into hundreds of network microservices, Shopify chose to modularize from the inside — building a strict <strong>Modular Monolith</strong> with enforced component boundaries to maximize developer productivity while keeping simple deployments and ACID transactions.</li>
  <li><strong>Amazon Prime Video Tech (2023, official engineering blog):</strong> For one specific high-throughput audio/video quality monitoring service, the Prime Video team reported that moving away from a distributed serverless/step-orchestrated pipeline into a single consolidated process eliminated expensive intermediate S3 transfers and orchestration bottlenecks, and the team reported cutting infrastructure cost by over 90% for that workload. <em>Lesson:</em> this does NOT mean "microservices/serverless are bad" — it proves that <strong>matching the style to the workload’s quantum characteristics</strong> beats blindly following trends.</li>
</ul>

<div class="note-ct"><strong>Real-world grounding — how <code>cuongthai.com</code> applies "start simple, split only what hurts":</strong> Running on <strong>one 6 GB RAM VPS</strong> (Cloudflare → <code>nginx</code> → Docker Compose with Next.js, Express + TypeScript, PostgreSQL via Prisma, Redis, plus Cloudflare R2 for media) maintained by a <strong>solo operator</strong>, <code>cuongthai.com</code> intentionally stayed a clean monolith instead of splitting Express into 8 microservices. Yet it DID isolate the exact workloads that violated its constraints: (1) heavy Docker builds were moved off the VPS onto a home machine (12 cores / 31 GB RAM) after parallel VPS builds triggered OOM <code>exit 137</code> and build cache swelled to <code>7.6 GB</code> on the PostgreSQL disk (and a <code>18/08/2026</code> deploy died with <code>no space left on device</code> at <code>1.8 GB</code> free); (2) auto-deploy-on-push was replaced by a single manual SHA-locked deploy script after <code>03/07/2026</code> and <code>06/07/2026</code> race conditions caused 500 errors and <code>Exited (137)</code>; (3) long AI tasks were moved off synchronous HTTP requests because Cloudflare terminates requests past ~100–125 seconds (HTTP 524). That is textbook Quantum thinking sized honestly for a team of one!</div>

<h4>Complete, copy-ready ADR for LabFlow AI: <code>ADR-0028</code></h4>
<p>Building directly on your style investigations across <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">ADR-0024</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">ADR-0025</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">ADR-0026</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">ADR-0027</a>, here is the consolidated MADR (saved at <code>chay/swarch-4-5-chon-phong-cach/ADR-0028-labflow-architecture-style-and-quanta.md</code> and verified automatically by Demo 2–4) that locks in LabFlow AI’s top-level style and evolution gates:</p>

<pre><code class="language-text">---
status: accepted
date: 2026-12-06
deciders: Cuong (Backend Lead), LabFlow AI Team (4 FPTU SE students)
consulted: SWP391 / SEP490 Advisor
informed: LabFlow AI Dev &amp; Ops
supersedes: []
---

# ADR-0028: Choose a Two-Quantum Hybrid Style (Modular Monolith Core + Async Edge Worker) for LabFlow AI

## Context and Problem Statement
4 FPTU SE students building LabFlow AI on 1 VPS (6 GB RAM, Docker Compose, PostgreSQL, Redis,
Cloudflare + nginx). Four workloads: (1) ACID room/equipment booking &amp; penalties, (2) ESP32 IoT
sensor stream, (3) slow LLM lab assistant (&gt;125s Cloudflare 524 risk), (4) sporadic PDF/thumbnail jobs.

## Decision Drivers (Top 3 Primary Characteristics + Constraints)
1. Simplicity &amp; Fast Iteration: new dev runs full stack locally in &lt;15 min; 12-week semester deadline.
2. Transactional Integrity &amp; Modularity: 0 double-booked oscilloscopes (OSC-204), clean extraction seams.
3. Fault Isolation for Slow/Spiky Edge Work: AI timeout &gt;100s or PDF spike never blocks booking p95 &lt;200ms.

## Considered Options
### Option 1: Traditional Layered Monolith (Single Quantum)
- Good, because setup is fastest with zero network overhead.
- Bad, because tables tangle into a Big Ball of Mud and slow AI/PDF jobs share booking RAM/event loop.

### Option 2: Modular Monolith Core + Async Edge Worker (Two-Quantum Hybrid) — CHOSEN
- Good, because Q1 (labflow-core, Modular Monolith) keeps single-DB ACID and scores #1 for a 4-dev team.
- Good, because Q2 (labflow-edge-worker) isolates slow LLM &amp; sporadic PDF bursts across an async queue.
- Bad, because operating 2 deployables + a queue requires async polling/SSE UX and extra CI checks.

### Option 3: Service-Based (4 Coarse Domain Services on Shared DB from Day 1)
- Good, because OS processes isolate crashes while keeping PostgreSQL ACID.
- Bad, because 4 services exceed 4-student cognitive load and still collapse to 1 static DB quantum.

### Option 4: Microservices (6+ Services with Database-per-Service)
- Good, because large squads can deploy and scale independently.
- Bad, because &lt;1 dev/service violates Conway's Law and invites a Distributed Monolith before domain stabilizes.

## Decision Outcome
Chosen: Option 2 — Q1 (labflow-core, Modular Monolith, labflow_pg) + Q2 (labflow-edge-worker,
edge_jobs_store) connected ONLY by an authenticated async queue (hmac-sha256).

### Revisit Triggers (Measurable Evolution Gates — at least 2 of 3 for 2 consecutive months)
Note: Thresholds below (12+ engineers, &gt;70% CPU/IOPS, 2 consecutive months) are illustrative examples — your team must measure its own baseline and calibrate its own limits.
1. Team size grows to 12+ backend engineers (3+ squads) hitting weekly release contention on labflow-core.
2. One module (e.g., IoT telemetry) sustains &gt;70% CPU/IOPS while booking stays &lt;20%.
3. Divergent deployment cadences (daily deploys vs. compliance/exam freeze) block one domain.</code></pre>

<p><em>Where this connects next:</em> In <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a> you will run a full style-selection workshop on your own capstone topic; in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chapter 5 (Hexagonal Architecture)</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Chapter 6 (Bounded Contexts)</a> you will design the clean internals of Quantum 1; in <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Chapter 11 (ATAM &amp; Fitness Functions)</a> you will stress-test these trade-offs formally; and for cloud-specific compute choices (VM vs. Container vs. Kubernetes vs. Serverless and internal platforms), watch for the upcoming lessons in <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-1-cay-quyet-dinh">Cloud Architecture 4.1</a>, <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-5-nen-tang-noi-bo">Cloud Architecture 4.5</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">System Design 12.3</a>.</p>

<h3>5. Run it step by step on your machine (Demos 1–4 &amp; Spring Boot equivalent)</h3>
<p>All four demos below run locally with zero external packages and zero open network ports. On Node 22.18+ / 23.6+ (including Node 26.8.1 on the authoring machine), <code>node file.ts</code> executes erasable TypeScript directly; if your machine has an older Node 22.x release, add <code>--experimental-strip-types</code>. Outputs below were captured on the authoring machine (<code>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</code>) — timing numbers on your machine will vary slightly.</p>

<h4>Demo 1: Weighted Star-Rating Calculator, Architecture Quantum Analyzer &amp; Conway Overhead Simulator</h4>
<p>Open <code>chay/swarch-4-5-chon-phong-cach/01-style-scoring-and-quantum-sim.ts</code>. Part 1 multiplies the 9-style teaching star matrix against three realistic weight profiles (4-student LabFlow MVP, 16-engineer campus platform, 48-engineer e-commerce scale-out). Part 2 runs graph connected components to compute both <strong>static quanta</strong> (merged by shared writable DB) and <strong>effective synchronous quanta</strong> (merged by blocking HTTP chains without fallback). Part 3 illustrates team-to-service ops tax using explicit assumptions (30 focused coding hours/dev/week; ~3.5 ops hours/week per deployable service + inter-service glue).</p>

<p><strong>Visualizing <code>countConnectedComponents</code> in two lines before reading the code:</strong> picture every deployable service as a <strong>node</strong>, and draw a connecting <strong>edge</strong> between two nodes whenever they share a writable DB (<code>staticEdges</code>) or one makes a blocking sync call without fallback to the other (<code>effectiveEdges</code>). Every connected cluster of nodes linked by edges forms <strong>one Architecture Quantum</strong> (for example, <code>booking — inventory — ai</code> = 1 cluster = 1 quantum, whereas isolated nodes <code>[labflow-core]</code> and <code>[labflow-edge-worker]</code> with only an async queue between them = 2 clusters = 2 quanta).</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-4-5-chon-phong-cach/01-style-scoring-and-quantum-sim.ts</span>
export function analyzeQuanta(spec: TopologySpec) {
  const names = spec.nodes.map((n) =&gt; n.name);

  <span class="tok-comment">// Static coupling: sharing one writable DB pulls services into the SAME static quantum.</span>
  const staticEdges: Array&lt;[string, string]&gt; = [];
  for (let i = 0; i &lt; spec.nodes.length; i++) {
    for (let j = i + 1; j &lt; spec.nodes.length; j++) {
      if (spec.nodes[i].database === spec.nodes[j].database) {
        staticEdges.push([spec.nodes[i].name, spec.nodes[j].name]);
      }
    }
  }
  const staticGroups = countConnectedComponents(names, staticEdges);

  <span class="tok-comment">// Synchronous dynamic coupling without fallback merges runtime availability fate.</span>
  const effectiveEdges: Array&lt;[string, string]&gt; = [...staticEdges];
  for (const e of spec.edges) {
    if (e.mode === 'sync-http' &amp;&amp; !e.hasFallback) {
      effectiveEdges.push([e.from, e.to]);
    }
  }
  const effectiveGroups = countConnectedComponents(names, effectiveEdges);
  <span class="tok-comment">// ...compute combined availability of primary sync group</span>
}</code></pre>

<pre><code class="language-bash">node chay/swarch-4-5-chon-phong-cach/01-style-scoring-and-quantum-sim.ts</code></pre>
<div class="out">=== PART 1: WEIGHTED STAR-RATING MATRIX (ADAPTED FROM RICHARDS &amp; FORD 2020 — TEACHING SCORES) ===

[Scenario A: LabFlow AI MVP (4 FPTU students, 1 VPS 6 GB RAM)]
  #1 Modular Monolith (3.2)       score=127/165 (77.0%)
  #2 Service-Based (4.1)          score=121/165 (73.3%)
  #3 Serverless FaaS+BaaS (4.4)   score=107/165 (64.8%)
  #4 Microkernel (3.3)            score=101/165 (61.2%)

[Scenario B: University Campus Platform (16 engineers, ACID + isolation)]
  #1 Service-Based (4.1)          score=142/195 (72.8%)
  #2 Microservices (4.2)          score=137/195 (70.3%)
  #3 Modular Monolith (3.2)       score=135/195 (69.2%)
  #4 Serverless FaaS+BaaS (4.4)   score=133/195 (68.2%)

[Scenario C: Multi-Squad E-Commerce Scale-Out (48 engineers, 6 squads)]
  #1 Microservices (4.2)          score=156/175 (89.1%)
  #2 Event-Driven (4.3)           score=135/175 (77.1%)
  #3 Serverless FaaS+BaaS (4.4)   score=130/175 (74.3%)
  #4 Service-Based (4.1)          score=121/175 (69.1%)

=== PART 2: ARCHITECTURE QUANTUM BOUNDARY ANALYZER ===
topology=naive-4-services-shared-db deployables=4 staticQuanta=1 effectiveSyncQuanta=1 primaryAvail=99.202%
  effectiveGroups=[["ai-svc","booking-svc","inventory-svc","penalty-svc"]]
topology=sync-chain-3-services-separate-dbs deployables=3 staticQuanta=3 effectiveSyncQuanta=1 primaryAvail=98.802%
  effectiveGroups=[["ai-svc","booking-svc","inventory-svc"]]
topology=labflow-2-quanta-hybrid-adr0028 deployables=2 staticQuanta=2 effectiveSyncQuanta=2 primaryAvail=99.9%
  effectiveGroups=[["labflow-core"],["labflow-edge-worker"]]

=== PART 3: CONWAY &amp; TEAM-SIZE COORDINATION OVERHEAD (ILLUSTRATIVE MODEL) ===
team=4 services=1 devsPerSvc=4 commChannels=6 opsTax=3.5/120h (2.9%) status=HEALTHY_COGNITIVE_LOAD
team=4 services=2 devsPerSvc=2 commChannels=6 opsTax=8.5/120h (7.1%) status=HEALTHY_COGNITIVE_LOAD
team=4 services=7 devsPerSvc=0.57 commChannels=6 opsTax=33.5/120h (27.9%) status=OVERLOADED_SMALL_TEAM
team=16 services=4 devsPerSvc=4 commChannels=120 opsTax=18.5/480h (3.9%) status=HEALTHY_COGNITIVE_LOAD
team=48 services=12 devsPerSvc=4 commChannels=1128 opsTax=58.5/1440h (4.1%) status=HEALTHY_COGNITIVE_LOAD</div>

<p><em>Reading the numbers honestly:</em> Part 3 is an illustrative back-of-the-envelope model (not an empirical survey constant) showing why 4 students operating 7 services hit <code>devsPerSvc=0.57</code> and burn over a quarter of weekly coding capacity just keeping pipelines and glue alive — whereas 4 students operating LabFlow’s 2-quantum hybrid stay cleanly at <code>devsPerSvc=2</code> and <code>7.1%</code> ops overhead.</p>

<h4>Demo 2: Automated Architecture Style &amp; Quantum Auditor (6 Fitness Rules)</h4>
<p>Open <code>chay/swarch-4-5-chon-phong-cach/02-architecture-style-auditor.ts</code>. It audits two complete proposal folders on disk: <code>proposal-clean/</code> (LabFlow AI following <code>ADR-0028</code>) and <code>proposal-bad/</code> (a 4-student "Resume-Driven Microservices" proposal with 7 services, 3 sharing one PostgreSQL DB, 2 unauthenticated blocking HTTP chains across quanta, 5 conflicting weight-5 drivers, and a single-option ADR with zero cons or revisit triggers). Note that Rule 1 (<code>max(2, floor(teamSize / 2))</code>) is a <strong>configurable heuristic defined for this lesson</strong> (not an industry standard) — when you adapt this guard in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a> or a real project, tune the threshold to your team’s SRE/CI maturity:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-4-5-chon-phong-cach/02-architecture-style-auditor.ts</span>
<span class="tok-comment">// Rule 1: Lesson-defined configurable heuristic (not an industry constant): &lt;= max(2, floor(teamSize / 2)) deployables</span>
const maxAllowedServices = Math.max(2, Math.floor(prop.teamSize / 2));
if (prop.services.length &gt; maxAllowedServices) {
  violations.push({
    code: 'TEAM_TO_QUANTUM_RATIO_EXCEEDED',
    detail: &#96;teamSize=&#36;{prop.teamSize} declared &#36;{prop.services.length} services (heuristic max=&#36;{maxAllowedServices})&#96;,
  });
}

<span class="tok-comment">// Rule 2: False Quantum check — distinct declared quanta must not share one writable DB</span>
for (const [db, quanta] of dbToQuanta.entries()) {
  if (quanta.size &gt; 1) {
    violations.push({
      code: 'FALSE_QUANTUM_SHARED_DB',
      detail: &#96;database=&#36;{db} is shared across &#36;{quanta.size} declared quanta (&#36;{[...quanta].join(',')})&#96;,
    });
  }
}</code></pre>

<pre><code class="language-bash">node chay/swarch-4-5-chon-phong-cach/02-architecture-style-auditor.ts</code></pre>
<div class="out">proposal=labflow-mvp-clean verdict=PASS violations=0
proposal=labflow-resume-driven-bad verdict=FAIL violations=7
  [TEAM_TO_QUANTUM_RATIO_EXCEEDED] teamSize=4 declared 7 services (heuristic max=2)
  [FALSE_QUANTUM_SHARED_DB] database=shared_labflow_pg is shared across 3 declared quanta (Q1-auth,Q2-booking,Q3-inventory)
  [SYNC_COUPLED_QUANTA] booking-svc(Q2-booking) -&gt; ai-assistant-svc(Q6-ai) uses sync-http without fallback
  [SYNC_COUPLED_QUANTA] booking-svc(Q2-booking) -&gt; inventory-svc(Q3-inventory) uses sync-http without fallback
  [MISSING_TOP3_DRIVERS_OR_WEIGHTS] declared 5 primary drivers (must pick 1..3 focused drivers to force trade-offs)
  [MISSING_ADR_OR_REJECTED_OPTIONS] ADR ADR-BAD-missing-options.md incomplete (options=1, hasBadBecause=false, hasRevisit=false)
  [UNPROTECTED_INTER_QUANTUM_BOUNDARY] 2 inter-quantum network link(s) use authMode=none (first: booking-svc-&gt;ai-assistant-svc)</div>

<h4>Demo 3: CI Fitness Gate with built-in <code>node:test</code></h4>
<p>Run <code>chay/swarch-4-5-chon-phong-cach/03-style-selection-fitness.test.ts</code> to turn those scoring, quantum, and ADR checks into a red/green CI test suite:</p>

<pre><code class="language-bash">node --test chay/swarch-4-5-chon-phong-cach/03-style-selection-fitness.test.ts</code></pre>
<div class="out">✔ Weighted star ratings rank Modular Monolith #1 for LabFlow 4-dev MVP and Microservices #1 for 48-dev scale-out (7.269125ms)
✔ Quantum analyzer collapses shared-DB services to 1 quantum and preserves 2 quanta for async hybrid (0.21625ms)
✔ Fitness gate accepts clean LabFlow ADR-0028 proposal with 0 violations (0.693667ms)
✔ Fitness gate rejects resume-driven microservices proposal across all 6 rules (0.702042ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 99.330333</div>

<h4>Demo 4 &amp; On the Spring Boot Side: OpenJDK 21 Guard + Spring Modulith Evolution Path</h4>
<p>Because you also study Java/Spring Boot, Demo 4 (<code>chay/swarch-4-5-chon-phong-cach/04-JavaStyleAndQuantumGuard.java</code>) implements the exact same 6-rule Architecture Style &amp; Quantum Guard (using the same configurable Rule 1 heuristic) in pure JDK 21 with <code>record</code> types — runnable directly with <code>java</code>:</p>

<pre><code class="language-bash">java chay/swarch-4-5-chon-phong-cach/04-JavaStyleAndQuantumGuard.java</code></pre>
<div class="out">proposal=labflow-mvp-clean verdict=PASS violations=0
proposal=labflow-resume-driven-bad verdict=FAIL violations=7
  - TEAM_TO_QUANTUM_RATIO_EXCEEDED: teamSize=4 services=7 heuristic max=2
  - FALSE_QUANTUM_SHARED_DB: db=shared_labflow_pg quanta=Q1-auth,Q2-booking,Q3-inventory
  - SYNC_COUPLED_QUANTA: booking-svc-&gt;ai-assistant-svc
  - SYNC_COUPLED_QUANTA: booking-svc-&gt;inventory-svc
  - MISSING_TOP3_DRIVERS_OR_WEIGHTS: count=5
  - MISSING_ADR_OR_REJECTED_OPTIONS: options=1 hasBad=false hasRevisit=false
  - UNPROTECTED_INTER_QUANTUM_BOUNDARY: count=2</div>

<div class="callout ok"><p><strong>Further reading — On the Spring Boot side (Spring Modulith <code>@Externalized</code>):</strong> In a Java 21 + Spring Boot project, you start with a Modular Monolith verified by <code>ApplicationModules.of(LabFlowApplication.class).verify()</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>). When an event later needs to cross from Quantum 1 (<code>labflow-core</code>) to Quantum 2 (<code>labflow-edge-worker</code>) asynchronously, <strong>Spring Modulith Event Externalization</strong> lets you annotate the domain event with <code>@Externalized</code> so it publishes to a broker without rewriting your domain service. To use it in Maven/Gradle, add: (1) <code>spring-modulith-events-api</code> (provides <code>@Externalized</code>), (2) the matching broker bridge (<code>spring-modulith-events-kafka</code>, <code>spring-modulith-events-amqp</code>, or <code>spring-modulith-events-jms</code>) plus the Spring Boot broker starter (e.g., <code>spring-kafka</code> / <code>spring-boot-starter-amqp</code> / <code>spring-boot-starter-artemis</code>), and (3) a publication registry starter such as <code>spring-modulith-starter-jpa</code>. In the annotation string below, the part before <code>::</code> is the destination topic/exchange, while <code>#{#this.bookingId()}</code> is a <strong>Spring Expression Language (SpEL)</strong> expression that reads <code>bookingId()</code> on the event record to generate the <strong>routing/partition key</strong>. <em>(Illustrative snippet — not executed in this sandbox; the equivalent 6-rule audit logic ran live in Demos 2–4 above.)</em></p></div>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3.x + Spring Modulith snippet (not executed in sandbox)</span>
<span class="tok-comment">// Requires: spring-modulith-events-api + spring-modulith-events-kafka (or -amqp/-jms) + broker starter</span>
package com.labflow.booking.events;

import org.springframework.modulith.events.Externalized;

<span class="tok-comment">// Destination before "::" + SpEL routing/partition key #{#this.bookingId()} after "::"</span>
@Externalized("labflow.ai.review.requested::#{#this.bookingId()}")
public record AiSafetyReviewRequested(String bookingId, String studentId, String protocolPdfKey) {}

<span class="tok-comment">// In src/test/java/.../ArchitectureGovernanceTest.java (JUnit 5):</span>
<span class="tok-comment">// 1) ApplicationModules.of(LabFlowApplication.class).verify(); // enforces Q1 module boundaries</span>
<span class="tok-comment">// 2) var report = JavaStyleAndQuantumGuard.auditDirectory(Path.of("docs/architecture"));</span>
<span class="tok-comment">//    assertEquals("PASS", report.verdict());</span></code></pre>

<h3>6. How teams do this in production</h3>
<ul>
  <li><strong>Architecture Decision Workshop before Sprint 1 (never after Sprint 4):</strong> Real engineering teams spend half a day before writing feature code doing three concrete things on one whiteboard: (1) force the Product Manager to rank the Top 3 quality characteristics (not 10); (2) map Architecture Quanta to see which parts need independent availability/scaling; (3) write one short MADR with rejected alternatives and revisit triggers so new hires stop re-arguing "Why aren’t we using Microservices?" every quarter.</li>
  <li><strong>Separating "Modular Code" from "Distributed Deployment":</strong> Mature teams default to a Modular Monolith for the core product — keeping deployment boring (one CI pipeline, one rollback button) — while enforcing strict internal boundaries in CI (<code>node:test</code> import/SQL scanners in Node.js, Spring Modulith / ArchUnit in Java). They pay the network tax ONLY at genuine quantum boundaries (like slow AI/media workers, high-isolation payment gateways, or independently owned squads).</li>
  <li><strong>Negotiating with clients and PMs at outsourcing companies (such as FPT Software):</strong> Enterprise clients often put "Microservices on Kubernetes" directly in an RFP even for a 5-person internal tool with 300 daily users. Never argue "Microservices are too hard for us." Instead, present a calm 1-page trade-off table (like Demo 1 Part 1 + Part 3): show the monthly cloud bill, the extra weeks of DevOps setup, and the slower feature delivery for 5 developers — then propose a <strong>Modular Monolith with verified extraction boundaries + ADR revisit triggers</strong> so the client gets fast delivery today AND a clean, de-risked path to split later if scale ever arrives.</li>
  <li><strong>Reviewing Revisit Triggers quarterly, not emotionally:</strong> Once per quarter (or after a major traffic spike or team doubling), the tech lead re-checks the numeric triggers your team calibrated inside its ADR (for example, team contention exceeding your agreed threshold AND IoT telemetry dominating DB CPU). When at least two agreed triggers fire, extracting that single module becomes an evidence-backed investment instead of a panic rewrite.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "You built LabFlow AI with a team of 4 students. Why didn’t you use Microservices?"</strong>
    <p><strong>Model answer:</strong> We evaluated styles using a weighted star-rating matrix driven by our Top 3 characteristics: Simplicity/speed of iteration, ACID consistency for equipment reservations, and isolating slow AI calls (&gt;125s Cloudflare 524 risk). With 4 developers on one 6 GB RAM VPS, Microservices would put fewer than one engineer per service, burn our schedule on CI/CD and distributed transactions, and likely collapse into a distributed monolith. Instead, we chose a <strong>Two-Quantum Hybrid (<code>ADR-0028</code>)</strong>: a Modular Monolith core with CI-enforced module boundaries plus an isolated async edge worker for slow AI/PDF tasks, with measurable revisit triggers if the team or traffic grows.</p>
    <p><strong>Follow-up "why?":</strong> <em>"Why not just a plain Layered Monolith then?"</em> → Plain layered architectures easily rot into cross-table spaghetti (Big Ball of Mud), making future extraction painful; a Modular Monolith enforces clean domain seams cheaply from Day 1.</p>
    <p><strong>Common mistake:</strong> Answering "Because Microservices are too hard and I don’t know Kubernetes yet" — that sounds like a skill gap instead of an intentional architectural trade-off.</p>
  </li>
  <li><strong>[Junior · 1–2 years] "Our startup split its backend into 5 Docker containers (Auth, Booking, Inventory, Billing, Notifications), all connecting to one PostgreSQL instance. How many Architecture Quanta do we have, and why does it matter?"</strong>
    <p><strong>Model answer:</strong> You still have <strong>only ONE static Architecture Quantum</strong>. By Richards &amp; Ford’s definition, an Architecture Quantum includes its supporting data store because of high static coupling. All 5 containers share the same schema migration risk, PostgreSQL connection pool ceiling, and single database outage blast radius. If you need 5 separate quanta for independent scaling or team autonomy, each quantum must own its data and avoid blocking synchronous chains without fallback — otherwise you are paying 5× operational overhead for 1 quantum of independence.</p>
    <p><strong>Follow-up "why?":</strong> <em>"Does that mean sharing a DB is always wrong?"</em> → No! In <strong>Service-Based Architecture</strong> (Lesson 4.1), 4–12 coarse services intentionally share a logically partitioned DB to keep ACID simplicity while isolating OS-level crashes — as long as the team recognizes it is 1 DB quantum and enforces schema ownership + pool budgets.</p>
    <p><strong>Common mistake:</strong> Counting Docker containers or Git repositories and answering "5 quanta."</p>
  </li>
  <li><strong>[Junior / Mid · 1–3 years] "How do you tell a Distributed Monolith apart from real Microservices?"</strong>
    <p><strong>Model answer:</strong> Judge by <strong>Architecture Quanta</strong>, not by the number of Docker containers or Git repositories. A <strong>Distributed Monolith</strong> splits code across multiple network processes yet still behaves like 1 quantum because of three telltale signs: (1) <strong>lockstep deployment</strong> (changing one feature requires coordinating releases of multiple services together), (2) a <strong>shared writable database</strong> (high static coupling collapsing them into 1 static quantum), and (3) <strong>synchronous blocking call chains without fallback</strong> (high synchronous dynamic coupling collapsing runtime availability and latency into 1 effective sync quantum). <strong>Real Microservices</strong> form genuinely separate Architecture Quanta: independent deployability, database-per-service, and asynchronous or fallback-protected communication so each service can deploy, fail, and scale on its own.</p>
    <p><strong>Follow-up "why?":</strong> <em>"Why is a Distributed Monolith worse than a Modular Monolith?"</em> → Because you pay the full distributed tax (network latency, partial failures, tracing, multi-repo CI/CD) while keeping all the tight coupling of a single quantum.</p>
    <p><strong>Common mistake:</strong> Calling a system "Microservices" simply because it runs on Kubernetes with 6 containers, without checking deployment independence, database ownership, or synchronous call chains.</p>
  </li>
  <li><strong>[Mid · 2–3 years] "Two services have completely separate PostgreSQL databases, yet Service A makes a synchronous HTTP call to Service B on every request with no fallback. Are they truly two independent quanta?"</strong>
    <p><strong>Model answer:</strong> Statically they are 2 separate deployable artifacts with 2 databases, <strong>but operationally they behave as 1 synchronous quantum for availability and latency</strong>. Because of <em>synchronous dynamic coupling</em>, any latency spike or outage in Service B immediately degrades Service A (multiplicative availability <code>A1 × A2</code>). To achieve genuine runtime quantum independence, decouple them asynchronously via a durable queue/outbox or introduce a bounded fallback/cache so Service A completes its core job even while Service B is down.</p>
    <p><strong>Follow-up "why?":</strong> <em>"What if business rules strictly require reading Service B’s real-time answer before committing?"</em> → Then accept honestly that they belong in the same synchronous quantum (maybe even the same Modular Monolith or Service-Based unit!) rather than pretending they are independent.</p>
    <p><strong>Common mistake:</strong> Thinking "Database-per-Service" alone guarantees fault isolation while ignoring blocking synchronous HTTP call graphs.</p>
  </li>
  <li><strong>[Senior · 3+ years / Tech Lead] "Our 20-engineer company has one Modular Monolith whose release train slows down every Friday, and the IoT ingestion module spikes DB CPU while Billing is quiet. How would you evolve the architecture without causing a big-bang rewrite?"</strong>
    <p><strong>Model answer:</strong> First, verify whether our team’s own calibrated ADR revisit triggers fired (release contention + asymmetric CPU/IOPS profile measured against our baseline). Next, keep Billing, Booking, and Admin inside the Modular Monolith (don’t break what works!) and extract <strong>only the IoT ingestion module</strong> into its own Architecture Quantum using an incremental pattern (Strangler Fig + async queue/event boundary, covered in Chapter 10). Align team ownership with the new boundary (Inverse Conway Maneuver) so one squad owns the IoT quantum end-to-end, secure the inter-quantum link with mTLS/HMAC, and capture the trade-offs and rollback criteria in an ADR.</p>
    <p><strong>Follow-up "why?":</strong> <em>"Why extract only one module instead of splitting all 6 modules at once?"</em> → Extracting one hot quantum solves 80% of the scaling pain with minimal blast radius, validates your observability/CI/CD pipeline on a real service, and avoids the multi-year feature freeze of a big-bang microservices rewrite.</p>
    <p><strong>Common mistake:</strong> Proposing a multi-month feature freeze for a big-bang rewrite from scratch into microservices — falling straight into the classic trap of stalling product delivery while piling up operational toil (remember Segment in 2018 actually did the opposite: consolidating over a hundred services back into a single service to rescue engineering velocity).</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-4-5-chon-phong-cach/01-style-scoring-and-quantum-sim.ts</code> and verify all three sections: confirm <code>Modular Monolith (3.2)</code> ranks <code>#1</code> for Scenario A (<code>127/165</code>), <code>Service-Based (4.1)</code> ranks <code>#1</code> for Scenario B (<code>142/195</code>), <code>Microservices (4.2)</code> ranks <code>#1</code> for Scenario C (<code>156/175</code>), and compare <code>effectiveSyncQuanta=1</code> vs. <code>effectiveSyncQuanta=2</code> in Part 2.</li>
  <li>Run <code>node chay/swarch-4-5-chon-phong-cach/02-architecture-style-auditor.ts</code> to inspect all 7 violation messages (spanning all 6 governance rules) caught inside <code>chay/swarch-4-5-chon-phong-cach/proposal-bad/</code>.</li>
  <li>On a temporary copy of <code>proposal-bad/architecture.json</code> and <code>proposal-bad/ADR-BAD-missing-options.md</code> (or revert afterward): reduce the proposal to 2 services for the 4-student team with separate databases (remembering Rule 1’s <code>heuristic max=2</code> is a configurable lesson threshold you should adapt to your own team context in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a>), limit <code>primaryDrivers</code> to 3 entries with numeric <code>measurableTarget</code> values, change the inter-quantum link to <code>mode: "async-queue"</code>, <code>hasFallback: true</code>, <code>authMode: "hmac-sha256"</code>, and add a second <code>### Option 2:</code>, honest <code>Bad, because</code> lines, and a <code>### Revisit Triggers</code> section to the ADR. Re-run Demo 2 until it prints <code>verdict=PASS violations=0</code>.</li>
  <li>Restore any edited fixtures and run both automated CI fitness gates: <code>node --test chay/swarch-4-5-chon-phong-cach/03-style-selection-fitness.test.ts</code> and <code>java chay/swarch-4-5-chon-phong-cach/04-JavaStyleAndQuantumGuard.java</code>.</li>
</ol>
<p><strong>Done when:</strong> Demo 1 ranks Modular Monolith #1 for LabFlow AI and reports <code>topology=labflow-2-quanta-hybrid-adr0028 … staticQuanta=2 effectiveSyncQuanta=2 primaryAvail=99.9%</code>; your fixed copy of <code>proposal-bad</code> passes Demo 2 with <code>verdict=PASS violations=0</code>; Demo 3 reports <code>tests 4 / pass 4 / fail 0</code>; and Demo 4 on OpenJDK 21 matches Demo 2 with <code>violations=0</code> on <code>labflow-mvp-clean</code> and <code>violations=7</code> on <code>labflow-resume-driven-bad</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Star-Rating Matrix</span><span class="v">A 1★–5★ comparison grid (adapted from Richards &amp; Ford, 2020; lesson-calibrated teaching scores) scoring architectural styles across characteristics so teams compare weighted trade-offs instead of guessing.</span></div>
  <div class="kv"><span class="k">Conway’s Law (1968)</span><span class="v">Melvin Conway’s observation that software architecture mirrors the communication structure of the organization that builds it.</span></div>
  <div class="kv"><span class="k">Inverse Conway Maneuver</span><span class="v">Deliberately structuring teams around desired business domains so team communication naturally produces the target modular or service architecture.</span></div>
  <div class="kv"><span class="k">Architecture Quantum</span><span class="v">An independently deployable artifact with high functional cohesion, high static coupling (e.g., shared DB), and synchronous dynamic coupling.</span></div>
  <div class="kv"><span class="k">Static vs. Synchronous Dynamic Coupling</span><span class="v">Static coupling binds deployables at build/storage time (shared DB/library); synchronous dynamic coupling binds runtime availability/latency via blocking network calls without fallback.</span></div>
  <div class="kv"><span class="k">MonolithFirst</span><span class="v">Martin Fowler’s pragmatic heuristic of starting with a well-modularized monolith while domain boundaries stabilize, extracting services only when real triggers appear.</span></div>
  <div class="kv"><span class="k">Hybrid Architecture</span><span class="v">Combining different architectural styles across separate Architecture Quanta in one system — such as a Modular Monolith core paired with an Async/Serverless edge worker.</span></div>
  <div class="kv"><span class="k">Revisit Triggers</span><span class="v">Measurable, pre-agreed thresholds inside an ADR (team size, asymmetric CPU/IOPS, release cadence) that signal when to evolve a style without premature hype.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>No style scores 5★ everywhere:</strong> Use the 1★–5★ star matrix weighted strictly by your <strong>Top 3 measurable architecture drivers</strong> (Lesson 1.2–1.3) to find the least worst trade-off — never sum all columns equally.</li>
  <li><strong>Team size and Conway’s Law (1968) are architectural constraints:</strong> A 4-person team splitting into 7 microservices drowns in operational overhead and cognitive load; match deployable count to team capacity (explored deeply in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1</a>).</li>
  <li><strong>Count Architecture Quanta, not Docker containers:</strong> Multiple containers writing to one shared database collapse into <strong>1 static quantum</strong>, and blocking synchronous HTTP chains without fallback collapse into <strong>1 effective sync quantum</strong> for availability and latency.</li>
  <li><strong>Hybrid beats dogma — and start simple (MonolithFirst):</strong> For LabFlow AI (<code>ADR-0028</code>), a <strong>Two-Quantum Hybrid</strong> — Modular Monolith core (<code>labflow-core</code>) for ACID transactions + isolated Async Edge Worker (<code>labflow-edge-worker</code>) across a signed queue for slow AI/PDF tasks — balances speed, reliability, security, and single-VPS cost.</li>
  <li><strong>Industry evidence backs pragmatic evolution:</strong> Segment (2018), Shopify (2019), Prime Video (2023, for one monitoring pipeline), and the real 1-VPS architecture of <code>cuongthai.com</code> all show that disciplined simplicity outperforms premature distribution.</li>
  <li>Next, apply this entire decision framework hands-on to your own capstone project in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a>, then step into <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chapter 5 (Hexagonal Architecture)</a> to keep Quantum 1’s business core spotless.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Microservices — Martin Fowler &amp; James Lewis (2014)</span><span class="lc-sub">Foundational reference explaining when independent deployability and organizational alignment justify distributed services — and when a monolith is smarter.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Team Topologies — Matthew Skelton &amp; Manuel Pais</span><span class="lc-sub">Official hub on Conway’s Law, Inverse Conway Maneuver, team cognitive load, and aligning software boundaries with team structures.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏬</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Official engineering case study on why Shopify chose a strictly enforced Modular Monolith over premature microservices to maximize developer productivity.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">Real-world engineering postmortem detailing how over-splitting services crippled a small team and why consolidating restored reliability and speed.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (ADR / MADR) Hub</span><span class="lc-sub">Official templates and guidance for documenting style choices, rejected alternatives, and revisit triggers like LabFlow’s ADR-0028.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Official Project Documentation</span><span class="lc-sub">Official reference for enforcing Modular Monolith boundaries and externalizing domain events across quanta in Spring Boot 3.x.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Chọn phong cách kiến trúc</span>
<h2>Chọn phong cách: bảng chấm sao, cỡ đội, và bắt đầu đơn giản</h2>
<p class="lead">Qua Chương 3 và Chương 4, bạn đã mổ xẻ chín phong cách kiến trúc — từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Phân tầng (Layered)</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Modular Monolith</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Microkernel</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Đường ống (Pipeline)</a> cho tới <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Dựa trên dịch vụ (Service-Based)</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Microservices</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Hướng sự kiện (Event-Driven)</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Space-Based &amp; Serverless</a>. Giờ là câu hỏi mà mọi hội đồng đồ án, quản lý kỹ thuật và phỏng vấn viên senior thật sự dùng để chấm điểm bạn: <strong>làm sao chọn ra MỘT phong cách (hoặc một kiến trúc lai) cho một hệ thống thật và chứng minh vì sao bạn loại các phương án còn lại?</strong> Trong bài này, bạn sẽ dùng bảng chấm sao 1★–5★ có trọng số bám sát 3 đặc tính chủ đạo, đưa Định luật Conway và cỡ đội vào quyết định, nắm chắc khái niệm <strong>Quantum kiến trúc (Architecture Quantum)</strong> để không bao giờ tách ra các "dịch vụ độc lập giả", chốt trọn vẹn <code>ADR-0028</code> cho LabFlow AI, và chạy các cổng kiểm tự động (fitness function) trên Node.js/TypeScript lẫn OpenJDK 21.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Các kiểu kiến trúc</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 — Kiến trúc hiện đại (Clean, DDD &amp; Microservices)</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án một mình 5 vai 5.1 — Chọn kiến trúc có lập luận</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Khối nguyên hay tách dịch vụ bằng số</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-5-quyet-dinh-kho-dao-nguoc">Node.js 18.5 — Những quyết định khó đảo ngược</a>: danh mục nhập môn các kiểu kiến trúc, quy tắc sơ khởi monolith-first và nhắc nhanh định luật Conway. Bài này KHÔNG giảng lại phần nhập môn đó — mà đi sâu vào <strong>ma trận chấm sao có trọng số, ghép nối tĩnh vs ghép nối động đồng bộ bên trong một Architecture Quantum, phép tính tải nhận thức theo cỡ đội, bản đồ quantum lai, đánh đổi bảo mật khi tách dịch vụ và bộ cổng CI kiểm toán <code>ADR-0028</code></strong>.</p></div>

<h3>1. Bảng chấm sao theo đặc tính: tìm tập đánh đổi "ít tệ nhất"</h3>
<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Bài 1.4</a>, bạn đã học định luật đầu tiên của kiến trúc phần mềm: <em>không có kiến trúc "tốt nhất" — chỉ có tập đánh đổi ít tệ nhất cho các ràng buộc của bạn.</em> Mark Richards và Neal Ford (<em>Fundamentals of Software Architecture</em>, 2020) phổ biến một công cụ cực kỳ trực quan để nhìn thấy đánh đổi đó ngay trên một trang giấy: <strong>bảng chấm sao (star-rating matrix) thang 1★ đến 5★</strong>, trong đó <code>1★</code> nghĩa là yếu/đắt/khó và <code>5★</code> nghĩa là mạnh/đơn giản/rẻ.</p>

<p><strong>Liên tưởng đời thường — Chọn phương tiện đi lại thay vì cãi "xe nào xịn nhất":</strong> Hỏi "Microservices có tốt hơn Modular Monolith không?" giống hệt việc hỏi "Xe container 18 bánh có tốt hơn xe máy Honda Wave không?". Nếu bạn là sinh viên đi học 4 km qua ngõ nhỏ Hà Nội hay TP.HCM với túi tiền có hạn, mua xe container là thảm hoạ — đắt tiền, không có chỗ đậu, vào hẻm kẹt cứng. Ngược lại, nếu mỗi đêm bạn phải chở 20 tấn linh kiện từ Bình Dương ra Hải Phòng, chiếc xe máy gãy khung ngay chuyến đầu. Bảng chấm sao không trao cúp vô địch cho bất kỳ phong cách nào; nó đối chiếu điểm mạnh và cái giá của từng phong cách với <em>đúng chuyến đi của bạn</em>.</p>

<p>Bảng dưới đây <strong>được điều chỉnh từ khung chấm sao 1★–5★ của Richards &amp; Ford (2020), điểm sao do tác giả bài chấm lại để dùng cho mục đích học tập chứ không phải số liệu nguyên văn của sách</strong>. Cụ thể: bảng tự thêm hai dòng Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>) và Serverless FaaS+BaaS (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Bài 4.4</a>), bổ sung cột <strong>Nhất quán ACID (ACID Consistency)</strong> vì tính toàn vẹn giao dịch rất quan trọng với ứng dụng nghiệp vụ như LabFlow AI, chủ đích <strong>bỏ cột Performance (Hiệu năng)</strong> của sách để bảng gọn dễ đọc (hiệu năng phụ thuộc rất mạnh vào cách lập chỉ mục, bộ nhớ đệm và hiện thực hoá từng phong cách ở Chương 3–4), đồng thời hiệu chỉnh một số ô (như Chịu lỗi/Tiến hoá của Space-Based hay Co giãn của Event-Driven) để làm rõ sự tương phản khi học:</p>

<table>
<thead>
  <tr>
    <th>Phong cách kiến trúc</th>
    <th>Độ đơn giản (Simplicity)</th>
    <th>Chi phí ban đầu (Cost)</th>
    <th>Tính mô-đun (Modularity)</th>
    <th>Triển khai độc lập (Deployability)</th>
    <th>Khả năng kiểm thử (Testability)</th>
    <th>Mở rộng tải (Scalability)</th>
    <th>Co giãn đột biến (Elasticity)</th>
    <th>Chịu lỗi (Fault Tolerance)</th>
    <th>Tiến hoá (Evolvability)</th>
    <th>Nhất quán ACID</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Phân tầng — Layered (3.1)</strong></td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★★★ (5)</td>
  </tr>
  <tr>
    <td><strong>Modular Monolith (3.2)</strong></td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★★ (5)</td>
  </tr>
  <tr>
    <td><strong>Microkernel / Plug-in (3.3)</strong></td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★☆☆ (3)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
  </tr>
  <tr>
    <td><strong>Đường ống — Pipeline (3.4)</strong></td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★☆☆ (3)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★☆☆ (3)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★☆☆ (3)</td>
  </tr>
  <tr>
    <td><strong>Dựa trên dịch vụ — Service-Based (4.1)</strong></td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)</td>
  </tr>
  <tr>
    <td><strong>Microservices (4.2)</strong></td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★☆☆☆☆ (1)</td>
  </tr>
  <tr>
    <td><strong>Hướng sự kiện — Event-Driven (4.3)</strong></td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★☆☆☆☆ (1)</td>
  </tr>
  <tr>
    <td><strong>Space-Based (4.4)</strong></td>
    <td>★☆☆☆☆ (1)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★★☆☆ (3)</td>
    <td>★☆☆☆☆ (1)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★☆☆☆☆ (1)</td>
  </tr>
  <tr>
    <td><strong>Serverless FaaS+BaaS (4.4)*</strong></td>
    <td>★★★☆☆ (3)</td>
    <td>★★★★☆ (4)*</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★☆ (4)</td>
    <td>★★☆☆☆ (2)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★★★ (5)</td>
    <td>★★★★☆ (4)</td>
    <td>★★★☆☆ (3)</td>
    <td>★★☆☆☆ (2)</td>
  </tr>
</tbody>
</table>
<p><em>*Ghi chú về Chi phí của Serverless: mức 4★ áp dụng cho tác vụ thưa thớt, theo đợt tận dụng tự thu về 0 (scale-to-zero); với lưu lượng chạy đều 24/7 lớn, hiện tượng đảo chiều chi phí (cost inversion) sẽ kéo điểm chi phí của Serverless xuống rất thấp (như đã chứng minh ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Bài 4.4</a>).</em></p>

<h4>Cách đọc bảng sao mà không tự đánh lừa chính mình</h4>
<p>Vừa quét mắt qua các dòng trên, bạn sẽ thấy ngay hai quy luật rất rõ:</p>
<ul>
  <li><strong>Cái bập bênh Đơn giản/Chi phí ↔ Mở rộng/Chịu lỗi:</strong> Mọi phong cách phân tán đạt 5★ ở Mở rộng tải hay Chịu lỗi đều phải trả giá bằng 1★–2★ ở Độ đơn giản, Chi phí ban đầu hoặc Nhất quán ACID. Không có phép màu nào cho 5★ trên cả mười cột cùng lúc.</li>
  <li><strong>Trọng số (weight) đánh bại phép cộng đều:</strong> Nếu bạn ngây thơ cộng ngang cả mười cột như nhau, Microservices được <code>36</code> còn Modular Monolith được <code>33</code> — thế là một đồ án 4 sinh viên lại bị đánh lừa chọn Microservices! Đúng cách là bạn PHẢI nhân từng cột với trọng số ưu tiên của <strong>tối đa 3 đặc tính chủ đạo (Top 3 driving characteristics)</strong> đã rút ra ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Bài 1.2</a> và lượng hoá thành kịch bản chất lượng ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>. Khi bạn chạy Demo 1 ở dưới, cùng đúng một bảng sao học tập đó lại xếp <strong>Modular Monolith hạng #1</strong> cho LabFlow AI (4 sinh viên, 1 VPS), <strong>Service-Based hạng #1</strong> cho nền tảng trường 16 kỹ sư, và <strong>Microservices hạng #1</strong> cho sàn thương mại 48 kỹ sư chia 6 đội!</li>
</ul>

<h4>Tính tay từng bước (chưa cần code): con số <code>127/165</code> từ đâu ra?</h4>
<p>Trước khi chạy Demo 1, hãy tự nhân tay một lát cắt nhỏ <strong>3 phong cách × 3 đặc tính chủ đạo</strong> của LabFlow AI (mỗi cột gán trọng số <code>5</code>; điểm tối đa của 3 cột là <code>(5 + 5 + 5) × 5 = 75</code>):</p>

<table>
<thead>
  <tr>
    <th>Phong cách</th>
    <th>Độ đơn giản (trọng số 5)</th>
    <th>Chi phí ban đầu (trọng số 5)</th>
    <th>Nhất quán ACID (trọng số 5)</th>
    <th>Tổng phụ Top 3 (tối đa 75)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Modular Monolith (3.2)</strong></td>
    <td>4★ × 5 = 20</td>
    <td>5★ × 5 = 25</td>
    <td>5★ × 5 = 25</td>
    <td><strong>70 / 75 (93,3%)</strong></td>
  </tr>
  <tr>
    <td><strong>Service-Based (4.1)</strong></td>
    <td>3★ × 5 = 15</td>
    <td>4★ × 5 = 20</td>
    <td>4★ × 5 = 20</td>
    <td><strong>55 / 75 (73,3%)</strong></td>
  </tr>
  <tr>
    <td><strong>Microservices (4.2)</strong></td>
    <td>1★ × 5 = 5</td>
    <td>1★ × 5 = 5</td>
    <td>1★ × 5 = 5</td>
    <td><strong>15 / 75 (20,0%)</strong></td>
  </tr>
</tbody>
</table>
<p>Demo 1 chỉ đơn giản lặp lại đúng phép nhân đó cho cả 10 cột của Scenario A (trọng số: <code>5, 5, 5, 4, 4, 3, 3, 2, 1, 1</code>, tổng trọng số là <code>33</code> nên trần điểm là <code>33 × 5 = 165</code>). Với Modular Monolith, cộng thêm 7 cột còn lại (<code>4×4 + 4×4 + 3×3 + 3×3 + 2×2 + 2×1 + 1×1 = 57</code>) vào tổng phụ Top 3 sẽ ra đúng <code>70 + 57 = 127 / 165 (77,0%)</code> — chính là con số Demo 1 sắp in ra.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi bảng chấm sao như cuộc thi đếm tổng điểm (hoặc gán trọng số 5 cho mọi đặc tính).</strong> Khi sếp hay khách hàng bảo "Anh muốn vừa đơn giản, vừa rẻ, vừa mở rộng vô hạn, vừa co giãn tức thì, vừa uptime 99,999%", nếu bạn chiều lòng gán trọng số 5 cho mọi cột thì toàn bộ bài toán đánh đổi trở nên vô nghĩa. Bạn chỉ được phép chọn <strong>tối đa ba đặc tính chủ đạo</strong> (trọng số 5) và hạ các cột còn lại xuống thứ yếu. Đồng thời đừng coi số sao là hằng số vật lý bất biến — bảng sao là điểm khởi đầu tranh luận để cả đội kiểm chứng lại bằng bản chạy thử và số đo tải thật.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chốt Top 3 đặc tính</span><span class="lz-d">Rút tối đa 3 kịch bản chất lượng đo được (Bài 1.2–1.3) cùng ràng buộc cứng (ngân sách, hạn nộp, RAM VPS).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Soi cỡ đội &amp; Conway</span><span class="lz-d">Đếm số kỹ sư thực chiến, số nhóm và mức trưởng thành vận hành. Loại ngay phong cách vượt quá sức gánh của đội.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khoanh Architecture Quantum</span><span class="lz-d">Gom phần chung giao dịch ACID hay cùng yêu cầu độ trễ/sẵn sàng; chỉ tách khi đặc tính vận hành thật sự trái ngược.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chấm sao từng Quantum</span><span class="lz-d">Chấm điểm có trọng số riêng cho <em>từng quantum</em> — mở đường cho kiến trúc lai (vd lõi Modular Monolith + worker rìa bất đồng bộ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Viết ADR + Ngưỡng kích hoạt</span><span class="lz-d">Ghi rõ phương án chọn, phương án bị loại và ngưỡng số quay lại xem xét trong MADR (Bài 2.3), khoá bằng fitness function trong CI.</span></div>
</div>

<h3>2. Định luật Conway nhắc nhanh, cỡ đội và tải nhận thức</h3>
<p>Bảng chấm sao kỹ thuật mới là một nửa câu chuyện. Năm 1968, Melvin Conway công bố bài báo kinh điển <em>"How Do Committees Invent?"</em> đưa ra quan sát ngày nay gọi là <strong>Định luật Conway (Conway’s Law)</strong>: <em>"Các tổ chức thiết kế hệ thống bị ràng buộc phải tạo ra những thiết kế sao chép lại chính cấu trúc giao tiếp của tổ chức đó."</em></p>

<p><strong>Liên tưởng đời thường — Bốn đầu bếp trong một gian bếp nhỏ vs bảy ki-ốt rời nhau:</strong> Giả sử bốn sinh viên FPTU chung vốn mở tiệm bánh mì. Khi đứng cùng một quầy sạch sẽ chia rõ bốn khu (lò nướng bánh, chuẩn bị nhân thịt, pha sốt, thu ngân — giống <strong>Modular Monolith</strong>), bốn người chuyền tay nguyên liệu cực nhanh và kịp trả đơn giờ cao điểm. Giờ tưởng tượng vẫn đúng bốn bạn đó nhưng thuê hẳn <em>bảy ki-ốt rời nhau</em> rải dọc hai con phố (ki-ốt bánh mì, ki-ốt pa-tê, ki-ốt rau mùi, ki-ốt tương ớt, ki-ốt gói giấy, ki-ốt thu tiền, ki-ốt giao hàng — giống <strong>Microservices</strong>). Tự dưng số ki-ốt đông hơn số người! Nửa ngày trôi qua chỉ để chạy qua lại giữa các ki-ốt, trả bảy hợp đồng tiền nhà và khoá bảy ổ cửa mỗi tối.</p>

<p>Chính vì vậy, <strong>cỡ đội (team size) và tải nhận thức (cognitive load — lượng thông tin/công cụ mà một đội có thể giữ gọn trong đầu để làm việc hiệu quả)</strong> đóng vai trò bộ lọc cứng trước khi bạn đụng vào Microservices hay Space-Based:</p>
<ul>
  <li><strong>1–8 kỹ sư (làm một mình, đồ án nhóm SWP391/SEP490, startup giai đoạn đầu):</strong> Cả đội trao đổi trong một nhóm chat, hiểu sát bối cảnh của nhau. Xé thành 6–10 dịch vụ phân tán khiến mỗi dịch vụ chưa nổi một người giữ — tốc độ ra tính năng chết chìm trong cấu hình CI/CD, build Docker, sửa hợp đồng API và lần lỗi qua mạng. Hãy bắt đầu bằng <strong>Modular Monolith</strong> (cộng tối đa một worker bất đồng bộ / hàm serverless ở rìa nếu có tác vụ dị biệt).</li>
  <li><strong>10–30 kỹ sư (2–4 đội tính năng):</strong> Xung đột gộp nhánh (merge conflict) và việc phải xếp hàng chờ phát hành chung bắt đầu làm một khối nguyên khối chậm lại, nhưng công ty vẫn chưa có đội nền tảng/SRE riêng để gánh Kubernetes + service mesh + saga phân tán. Một <strong>Modular Monolith</strong> kỷ luật cao hoặc <strong>Service-Based Architecture</strong> (4–12 dịch vụ miền thô, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a>) thường là điểm dừng thực dụng nhất.</li>
  <li><strong>30+ kỹ sư (4+ đội tự chủ theo luồng nghiệp vụ + có đội hỗ trợ nền tảng):</strong> Ở quy mô này, Định luật Conway xoay chiều giúp bạn. Bạn có thể chủ động dùng <strong>Nước đi ngược Conway (Inverse Conway Maneuver)</strong> — tổ chức lại các đội theo miền nghiệp vụ trước (ví dụ Đội Đặt phòng, Đội IoT, Đội Thanh toán) để mỗi đội làm chủ trọn vẹn dịch vụ, CSDL và nhịp deploy của mình mà không phải chờ đội khác.</li>
</ul>
<p><em>Lưu ý: Các mốc cỡ đội trên là khung quy ước sư phạm để lập kế hoạch, không phải luật cứng cho mọi công ty — một đội 12 người có nền tảng SRE/CI cực mạnh vẫn vận hành được nhiều dịch vụ hơn một đội 40 người thiếu tự động hoá. Bạn sẽ học chuyên sâu về Định luật Conway, Nước đi ngược Conway, tải nhận thức và 4 kiểu đội trong Team Topologies (Skelton &amp; Pais, 2019) ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1</a>.</em></p>

<h3>3. Quantum kiến trúc (Architecture Quantum): đơn vị ẩn quyết định tính độc lập thật</h3>
<p>Vì sao rất nhiều đội tự hào mình xây "Microservices" — có đủ 6 kho Git và 6 container Docker — nhưng tới lúc sửa một cột bảng thì cả 6 dịch vụ vẫn phải deploy cùng lúc nửa đêm, còn một lời gọi AI bị treo lại kéo sập luôn trang đặt phòng? Vì họ chỉ tách <em>vỏ container</em> mà không hiểu khái niệm <strong>Quantum kiến trúc (Architecture Quantum)</strong>.</p>

<p>Được giới thiệu bởi Neal Ford, Rebecca Parsons và Patrick Kua (<em>Building Evolutionary Architectures</em>) và hoàn thiện bởi Mark Richards cùng Neal Ford (<em>Fundamentals of Software Architecture</em>, 2020; <em>Software Architecture: The Hard Parts</em>), một <strong>Architecture Quantum</strong> được định nghĩa là:</p>
<blockquote><p><strong>Một đơn vị triển khai độc lập có độ gắn kết chức năng cao, độ ghép nối tĩnh cao, và ghép nối động đồng bộ.</strong><br><em>(An independently deployable artifact with high functional cohesion, high static coupling, and synchronous dynamic coupling.)</em></p></blockquote>

<p><strong>Liên tưởng đời thường trước khi gặp bốn thuật ngữ kỹ thuật — Hai quán chung một bếp vs hai quán phải đợi nhau mới giao được món:</strong></p>
<ul>
  <li><strong>Ghép nối tĩnh (hai quán chung một bếp):</strong> Hai quán bánh mì treo hai biển hiệu riêng ngoài mặt tiền (2 container), nhưng bên trong lại nấu chung đúng một gian bếp và một tủ đông (1 CSDL ghi chung). Bếp hỏng hoặc phải đóng cửa sửa bếp (sập DB hay đổi schema), cả hai quán lập tức dừng bán cùng lúc.</li>
  <li><strong>Ghép nối động đồng bộ (hai quán có hai bếp riêng nhưng phải đợi nhau mới giao được món):</strong> Quán A có bếp riêng, Quán B có bếp riêng, nhưng hễ khách gọi món ở Quán A thì đầu bếp A lại chạy sang đứng đợi Quán B chiên xong mới dám trao hộp cho khách (gọi HTTP chặn chờ không có fallback). Quán B chậm hoặc đóng cửa, hàng khách ở Quán A cũng đứng im theo.</li>
</ul>

<p>Hãy nhìn bản đồ 2 trục <strong>chung dữ liệu (tĩnh)</strong> × <strong>chờ nhau (động đồng bộ)</strong> dưới đây trước khi đọc 4 mảnh định nghĩa:</p>
<table>
<thead>
  <tr>
    <th>Trục 1: Chung CSDL ghi? (Ghép nối tĩnh)</th>
    <th>Trục 2: Chờ nhau không có fallback? (Ghép nối động đồng bộ)</th>
    <th>Thực tế số Architecture Quantum</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Có — Chung CSDL</strong> (chung bếp)</td>
    <td><strong>Có — Gọi chặn chờ</strong> (phải đợi nhau)</td>
    <td><strong>1 Quantum</strong> (buộc chặt cả hai chiều: sập DB chung + kẹt dây chuyền)</td>
  </tr>
  <tr>
    <td><strong>Có — Chung CSDL</strong> (chung bếp)</td>
    <td><strong>Không — Gọi độc lập / bất đồng bộ</strong></td>
    <td><strong>1 Quantum tĩnh</strong> (sự cố DB, cạn pool, đổi schema vẫn đánh trúng tất cả)</td>
  </tr>
  <tr>
    <td><strong>Không — CSDL riêng</strong> (bếp riêng)</td>
    <td><strong>Có — Gọi chặn chờ</strong> (phải đợi nhau)</td>
    <td><strong>2 Quantum tĩnh, nhưng chỉ 1 Quantum đồng bộ</strong> (độ sẵn sàng nhân chập <code>A1 × A2</code>)</td>
  </tr>
  <tr>
    <td><strong>Không — CSDL riêng</strong> (bếp riêng)</td>
    <td><strong>Không — Hàng đợi bất đồng bộ / fallback</strong> (ô đưa phiếu)</td>
    <td><strong>2 Quantum độc lập thật sự</strong> (deploy, chịu lỗi và mở rộng độc lập — LabFlow <code>ADR-0028</code>)</td>
  </tr>
</tbody>
</table>

<p>Giờ hãy mổ xẻ cả bốn mảnh trong định nghĩa chính thức — chữ nào cũng mang hệ quả kỹ thuật thật sự:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Đơn vị triển khai<br>độc lập (Artifact)</span><span class="lz-v">Một khối triển khai tự đứng được (container, tệp JAR, hoặc hàm serverless) <strong>đi kèm MỌI thành phần phụ trợ mà nó cần để chạy</strong> — gồm cả schema CSDL, cache hay hàng đợi đi kèm. Nếu Dịch vụ A không thể khởi động hay nâng cấp mà không deploy Dịch vụ B cùng lúc, chúng KHÔNG phải hai quantum tách biệt.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Gắn kết chức năng<br>cao (Cohesion)</span><span class="lz-v">Mã nguồn và dữ liệu trong quantum đi cùng nhau để phục vụ một mục tiêu nghiệp vụ chặt chẽ (ví dụ luồng đặt phòng + giữ thiết bị + xử phạt quá hạn của lõi học vụ LabFlow).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Ghép nối tĩnh cao<br>(Static Coupling)</span><span class="lz-v">Các phần gắn chặt lúc biên dịch/khởi động/lưu trữ — như gọi hàm trong tiến trình, dùng chung thư viện miền, hoặc <strong>dùng chung một CSDL ghi</strong>. Dùng chung một PostgreSQL lập tức kéo nhiều container nhập về thành <strong>MỘT Architecture Quantum tĩnh duy nhất</strong> về mặt schema, mở rộng CSDL và bán kính sập khi DB gặp sự cố!</span></div>
  <div class="lz-layer"><span class="lz-k">4. Ghép nối động đồng bộ<br>(Sync Dynamic Coupling)</span><span class="lz-v">Giao tiếp lúc chạy khi Dịch vụ A gọi đồng bộ chặn chờ (HTTP/gRPC) sang Dịch vụ B và <em>không thể hoàn tất việc nếu B chậm hoặc chết</em> (không tách bất đồng bộ, không có fallback). Kể cả khi A và B có hai CSDL riêng (2 quantum tĩnh), chuỗi gọi đồng bộ chặn chờ vẫn gộp <strong>số phận sẵn sàng, độ trễ và mở rộng</strong> của chúng thành <strong>MỘT quantum vận hành đồng bộ duy nhất</strong>.</span></div>
</div>

<h4>Nếu… bạn tách LabFlow AI thành 4 container Docker nhưng cùng trỏ vào 1 PostgreSQL thì sao?</h4>
<p>Nhìn ngay kết quả chạy thật của bộ phân tích đồ thị trong Demo 1 Phần 2 trên ba cấu trúc:</p>
<ul>
  <li><strong>Cấu trúc 1 (<code>naive-4-services-shared-db</code>):</strong> Bốn dịch vụ tách container (<code>booking-svc</code>, <code>inventory-svc</code>, <code>penalty-svc</code>, <code>ai-svc</code>) nhưng cả bốn cùng ghi vào <code>labflow_pg</code>. Kết quả: <code>staticQuanta = 1</code>, <code>effectiveSyncQuanta = 1</code>. Bạn gánh chi phí vận hành của 4 container, nhưng chỉ cần PostgreSQL khởi động lại, cạn bể kết nối hay migration làm gãy cột là cả 4 dịch vụ chết chung một lúc. Trong Demo 1 Phần 2, bộ mô phỏng gán giả định độ sẵn sàng từng thành phần là <code>99,9%</code> cho <code>booking-svc</code>, <code>inventory-svc</code>, <code>penalty-svc</code> và <code>99,5%</code> cho <code>ai-svc</code>; vì cả bốn bị gom về cùng một cụm, mã nguồn nhân bốn số này như một phép ước lượng chung số phận đơn giản hoá: <code>0,999 × 0,999 × 0,999 × 0,995 = 99,202%</code> (lưu ý phép nhân này giả định 4 nút lỗi độc lập để đối chiếu trong mô hình, còn ngoài đời sập CSDL chung là lỗi tương quan cùng nguồn).</li>
  <li><strong>Cấu trúc 2 (<code>sync-chain-3-services-separate-dbs</code>):</strong> Ba dịch vụ có ba CSDL hoàn toàn riêng (<code>booking_pg</code>, <code>inventory_pg</code>, <code>ai_pg</code>) — nên <code>staticQuanta = 3</code> — nhưng <code>booking-svc</code> gọi HTTP đồng bộ sang <code>inventory-svc</code> rồi gọi tiếp đồng bộ sang <code>ai-svc</code> (độ sẵn sàng 99,0%) mà không có phương án dự phòng (fallback). Kết quả: <code>effectiveSyncQuanta = 1</code>, và độ sẵn sàng tổng thể tụt xuống <code>0,999 × 0,999 × 0,990 = 98,802%</code>! Trang đặt phòng cốt lõi phải gánh luôn độ chập chờn của cổng LLM bên ngoài.</li>
  <li><strong>Cấu trúc 3 (<code>labflow-2-quanta-hybrid-adr0028</code>):</strong> <strong>Quantum 1 (<code>labflow-core</code>)</strong> là Modular Monolith gắn <code>labflow_pg</code> (độ sẵn sàng <code>99,9%</code>). <strong>Quantum 2 (<code>labflow-edge-worker</code>)</strong> giữ riêng <code>edge_jobs_store</code> và nhận việc AI/PDF qua <strong>hàng đợi bất đồng bộ (async queue)</strong> có cơ chế dự phòng. Kết quả: <code>staticQuanta = 2</code>, <code>effectiveSyncQuanta = 2</code>, nên Q1 không bị kéo tụt bởi độ trễ của Q2 ngay cả khi Q2 đang chờ cổng LLM suốt 90 giây — vì hai bên giao tiếp qua hàng đợi có fallback, <em>miễn hàng đợi có giới hạn và có chính sách rõ ràng khi đầy</em>. Khi vận hành thật, bạn bắt buộc đặt trần độ sâu hàng đợi (giới hạn số job tồn đọng + TTL) và quy định cách xử lý khi worker Q2 chết hoặc hàng đợi đầy (trả HTTP 429/503 tạo backpressure với yêu cầu AI mới, chuyển job hỏng sang Dead-Letter Queue, và để Q1 hạ cấp êm phần AI trong khi luồng đặt phòng vẫn chạy ổn định).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tách giả: 4 dịch vụ + 1 CSDL chung → Thật ra chỉ là 1 Quantum</div><div class="lz-nsub">Ghép nối tĩnh qua <code>labflow_pg</code> gom chung rủi ro đổi schema, cạn bể kết nối và nút cổ chai DB vào cùng một số phận.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tách hở: 3 CSDL riêng + chuỗi gọi đồng bộ → 1 Quantum đồng bộ</div><div class="lz-nsub">Chuỗi <code>booking → inventory → ai</code> chặn chờ không có fallback kéo độ sẵn sàng trang đặt phòng tụt từ <code>99,9%</code> xuống <code>98,802%</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiến trúc lai 2 Quantum thật (LabFlow ADR-0028) → 2 Quantum độc lập</div><div class="lz-nsub"><strong>Q1 (<code>labflow-core</code>, Modular Monolith)</strong> tối ưu Đơn giản + ACID; <strong>Q2 (<code>labflow-edge-worker</code>, Worker/Serverless)</strong> tối ưu Cô lập lỗi + Co giãn đột biến qua biên hàng đợi bất đồng bộ có ký xác thực.</div></div></div>
</div>

<p><strong>Chìa khoá mở tư duy — Vì sao Kiến trúc lai (Hybrid Architecture) mới là thực tế của ngành:</strong> Một khi bạn tư duy theo Architecture Quantum, bạn không còn bị ép nhét cả hệ thống vào một nhãn duy nhất. Mỗi quantum được quyền chọn đúng phong cách hợp với bộ đặc tính của riêng nó. Đó là lý do các hệ thống thực chiến thường ghép một lõi Modular Monolith (hoặc Service-Based) cho nghiệp vụ cần ACID với một quantum Worker bất đồng bộ hoặc Serverless cho xử lý ảnh, gửi email, webhook và gọi AI chạy lâu.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Microservices để làm đẹp CV" (Resume-Driven Development) và Quantum giả.</strong> Xé một đồ án 4 sinh viên thành 7 microservice khi ranh giới miền nghiệp vụ còn chưa kịp ổn định không làm hệ thống của bạn "xịn" hơn — nó chỉ phóng đại <em>độ phức tạp tự chuốc (accidental complexity)</em>. Tệ hơn nữa, vì chạy gấp deadline, các đội gần như luôn để 7 dịch vụ đó chọc chung một PostgreSQL hoặc gọi HTTP dây chuyền không có fallback — thế là lãnh đủ nỗi khổ vận hành phân tán mà nhận về <strong>0</strong> tính độc lập quantum.</p></div>

<h3>4. Bắt đầu đơn giản, góc bảo mật, bằng chứng thực tế &amp; chọn cho LabFlow AI (ADR-0028)</h3>
<p>Quy tắc thực dụng nổi tiếng <strong>MonolithFirst (Nguyên khối trước)</strong> của Martin Fowler xuất phát từ kinh nghiệm quan sát của ông: <em>Fowler quan sát thấy hầu hết các câu chuyện microservices thành công đều khởi đầu từ một khối nguyên khối lớn dần rồi mới tách ra, còn các đội bắt đầu bằng microservices thường gặp rắc rối.</em> Ông nói rõ đây là quan sát từ các câu chuyện mình gặp, chưa phải dữ liệu thống kê. Vì sao hiện tượng này lặp lại nhiều như vậy? Bởi ở Ngày 1, mô hình miền của bạn còn đổi gần như mỗi tuần. Dời một ranh giới module trong Modular Monolith chỉ tốn một Pull Request và 0 lần di chuyển dữ liệu qua mạng; vẽ lại ranh giới giữa hai microservice đã tách CSDL và topic Kafka có thể tốn hàng tháng trời.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Giai đoạn 1</span><span class="lz-t">Modular Monolith (+ Q2 rìa nếu cần)</span><span class="lz-d">1–8 người. Một CSDL ACID, khoá ranh giới module bằng CI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>), chỉ tách thêm 1 worker bất đồng bộ cho việc nặng/chậm dị biệt.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 2</span><span class="lz-t">Đo nỗi đau thật (Ngưỡng trigger)</span><span class="lz-d">Theo dõi xung đột gộp/deploy, CPU/IOPS từng module và nhịp phát hành — tuyệt đối không tách theo cảm tính hay trend.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 3</span><span class="lz-t">Service-Based hoặc tách chọn lọc</span><span class="lz-d">10–30 người. Chỉ tách ĐÚNG module nóng hoặc cần đội riêng (vd IoT telemetry) thành quantum mới (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a>, Strangler Fig ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Bài 10.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 4</span><span class="lz-t">Đa Quantum / Microservices thật</span><span class="lz-d">30+ người / nhiều đội tự chủ. Tách CSDL theo dịch vụ, contract test, tracing và đội nền tảng bù đắp được chi phí phân tán (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>).</span></div>
</div>

<h4>Góc kẻ xấu &amp; bảo mật: Bề mặt tấn công (Attack Surface) vs Bán kính sát thương (Blast Radius)</h4>
<p>Mỗi quyết định chọn phong cách cũng làm thay đổi hoàn toàn bức tranh bảo mật — góc nhìn mà sinh viên thường bỏ sót cho tới khi xảy ra sự cố:</p>
<ul>
  <li><strong>Tách quá nhiều quantum quá sớm nhân rộng bề mặt tấn công nội bộ (East-West Attack Surface):</strong> Biến 1 lời gọi hàm trong bộ nhớ thành 7 dịch vụ nói chuyện qua mạng tức là tự tạo ra 7 cửa HTTP/hàng đợi, 7 bộ khoá bí mật/token và 7 quy trình CI/CD cần vá lỗ hổng. Một đội nhỏ không có nhân sự bảo mật chuyên trách rất hay bỏ trống xác thực nội bộ (<code>authMode: "none"</code>, bị Luật 6 trong Demo 2 &amp; Demo 4 bắt đỏ ngay) hoặc để lẫn khoá thật giữa các môi trường — hệt như sự cố thật ngày <code>10/10/2026</code> của <code>cuongthai.com</code> khi chạy test cục bộ với khoá R2 thật (lọt 98 tệp rác lên bucket production) và gửi email báo cáo thật ra ngoài trước khi dựng hộp cát bắt buộc cho môi trường non-prod.</li>
  <li><strong>Gom thiếu ranh giới mở rộng bán kính sát thương (Blast Radius):</strong> Ở chiều ngược lại, nhồi webhook không tin cậy, tác vụ xuất PDF tốn RAM hay vòng lặp gọi AI chạy lâu vào chung đúng tiến trình OS với API đặt phòng khiến chỉ một tệp tải lên độc hại hoặc rò rỉ bộ nhớ cũng đủ kích hoạt hệ điều hành giết tiến trình vì hết RAM (<code>Exited (137)</code>), đánh sập cả nền tảng cùng lúc.</li>
  <li><strong>Lá chắn cân bằng cho LabFlow AI:</strong> Giữ số lượng quantum thật gọn (<strong>2 quantum</strong>), khoá chặt quyền module/SQL bên trong Quantum 1, và bắt buộc xác thực mật mã (<code>hmac-sha256</code> hoặc mTLS) cùng hộp cát môi trường trên đúng đường biên duy nhất nối Quantum 1 và Quantum 2.</li>
</ul>

<h4>Bằng chứng thực tế từ ngành (nguồn blog kỹ thuật chính thức)</h4>
<ul>
  <li><strong>Segment — <em>"Goodbye Microservices"</em> (2018, blog kỹ thuật chính thức):</strong> Đội kỹ thuật Segment kể thẳng việc tách hơn một trăm dịch vụ tích hợp đích thành các microservice và kho mã riêng đã khiến đội nhỏ kiệt sức vì gánh nặng vận hành, lệch phiên bản thư viện và lỗi deploy dây chuyền — buộc họ gom lại thành một dịch vụ duy nhất có cấu trúc chặt để lấy lại tốc độ phát triển.</li>
  <li><strong>Shopify — <em>"Deconstructing the Monolith"</em> (2019, blog kỹ thuật chính thức):</strong> Thay vì đập vỡ hệ thống Ruby on Rails khổng lồ thành hàng trăm microservice qua mạng, Shopify chọn mô-đun hoá từ bên trong — dựng một <strong>Modular Monolith</strong> có ranh giới thành phần chặt chẽ để tối đa hoá năng suất lập trình viên mà vẫn giữ deploy đơn giản và giao dịch ACID.</li>
  <li><strong>Amazon Prime Video Tech (2023, blog đội kỹ thuật chính thức):</strong> Với riêng một dịch vụ giám sát chất lượng âm thanh/video lưu lượng lớn, đội Prime Video cho biết việc gom các bước đang chạy phân tán qua Step Functions, Lambda và trung chuyển S3 về một tiến trình duy nhất đã xoá bỏ nút nghẽn điều phối/truyền tệp trung gian và giúp giảm hơn 90% chi phí hạ tầng cho luồng việc đó. <em>Bài học:</em> đây KHÔNG phải bằng chứng nói "microservices hay serverless tệ" — mà chứng minh <strong>chọn phong cách khớp đặc tính quantum của từng luồng việc</strong> luôn thắng thói quen chạy theo trào lưu.</li>
</ul>

<div class="note-ct"><strong>Chạm đất từ chính <code>cuongthai.com</code> — cách "bắt đầu đơn giản, chỉ tách chỗ thật sự đau":</strong> Vận hành trên <strong>một VPS 6 GB RAM</strong> (Cloudflare → <code>nginx</code> → Docker Compose gồm Next.js, Express + TypeScript, PostgreSQL qua Prisma, Redis, cùng ảnh/video trên Cloudflare R2) bởi <strong>một người</strong>, <code>cuongthai.com</code> chủ động giữ nguyên khối sạch thay vì tách Express thành 8 microservice. Nhưng hệ thống VẪN tách đúng các việc phá vỡ ràng buộc: (1) dựng ảnh Docker nặng được đẩy về máy nhà (12 nhân / 31 GB RAM) sau khi build song song trên VPS từng bị OS giết hết RAM (<code>exit 137</code>) và cache build từng phình tới <code>7,6 GB</code> trên đĩa chứa PostgreSQL (và lần deploy <code>18/08/2026</code> chết vì <code>no space left on device</code> khi đĩa còn <code>1,8 GB</code>); (2) bỏ auto-deploy khi push sang một script chạy tay khoá đúng SHA sau sự cố đua nhau <code>03/07/2026</code> và <code>06/07/2026</code> gây lỗi 500 và <code>Exited (137)</code>; (3) tác vụ AI chạy lâu rời khỏi đường HTTP đồng bộ vì Cloudflare cắt request quá ~100–125 giây (lỗi 524). Đó chính là tư duy Quantum mẫu mực vừa vặn cho đội 1 người!</div>

<h4>Bản ADR mẫu hoàn chỉnh chép dùng được cho LabFlow AI: <code>ADR-0028</code></h4>
<p>Nối tiếp mạch khảo sát các phong cách qua <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">ADR-0024</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">ADR-0025</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">ADR-0026</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">ADR-0027</a>, đây là bản MADR tổng hợp (lưu tại <code>chay/swarch-4-5-chon-phong-cach/ADR-0028-labflow-architecture-style-and-quanta.md</code> và được kiểm toán tự động ở Demo 2–4) chốt phong cách tổng thể cùng ngưỡng tiến hoá cho LabFlow AI:</p>

<pre><code class="language-text">---
status: accepted
date: 2026-12-06
deciders: Cuong (Backend Lead), LabFlow AI Team (4 FPTU SE students)
consulted: SWP391 / SEP490 Advisor
informed: LabFlow AI Dev &amp; Ops
supersedes: []
---

# ADR-0028: Choose a Two-Quantum Hybrid Style (Modular Monolith Core + Async Edge Worker) for LabFlow AI

## Context and Problem Statement
4 FPTU SE students building LabFlow AI on 1 VPS (6 GB RAM, Docker Compose, PostgreSQL, Redis,
Cloudflare + nginx). Four workloads: (1) ACID room/equipment booking &amp; penalties, (2) ESP32 IoT
sensor stream, (3) slow LLM lab assistant (&gt;125s Cloudflare 524 risk), (4) sporadic PDF/thumbnail jobs.

## Decision Drivers (Top 3 Primary Characteristics + Constraints)
1. Simplicity &amp; Fast Iteration: new dev runs full stack locally in &lt;15 min; 12-week semester deadline.
2. Transactional Integrity &amp; Modularity: 0 double-booked oscilloscopes (OSC-204), clean extraction seams.
3. Fault Isolation for Slow/Spiky Edge Work: AI timeout &gt;100s or PDF spike never blocks booking p95 &lt;200ms.

## Considered Options
### Option 1: Traditional Layered Monolith (Single Quantum)
- Good, because setup is fastest with zero network overhead.
- Bad, because tables tangle into a Big Ball of Mud and slow AI/PDF jobs share booking RAM/event loop.

### Option 2: Modular Monolith Core + Async Edge Worker (Two-Quantum Hybrid) — CHOSEN
- Good, because Q1 (labflow-core, Modular Monolith) keeps single-DB ACID and scores #1 for a 4-dev team.
- Good, because Q2 (labflow-edge-worker) isolates slow LLM &amp; sporadic PDF bursts across an async queue.
- Bad, because operating 2 deployables + a queue requires async polling/SSE UX and extra CI checks.

### Option 3: Service-Based (4 Coarse Domain Services on Shared DB from Day 1)
- Good, because OS processes isolate crashes while keeping PostgreSQL ACID.
- Bad, because 4 services exceed 4-student cognitive load and still collapse to 1 static DB quantum.

### Option 4: Microservices (6+ Services with Database-per-Service)
- Good, because large squads can deploy and scale independently.
- Bad, because &lt;1 dev/service violates Conway's Law and invites a Distributed Monolith before domain stabilizes.

## Decision Outcome
Chosen: Option 2 — Q1 (labflow-core, Modular Monolith, labflow_pg) + Q2 (labflow-edge-worker,
edge_jobs_store) connected ONLY by an authenticated async queue (hmac-sha256).

### Revisit Triggers (Measurable Evolution Gates — at least 2 of 3 for 2 consecutive months)
Note: Thresholds below (12+ engineers, &gt;70% CPU/IOPS, 2 consecutive months) are illustrative examples — your team must measure its own baseline and calibrate its own limits.
1. Team size grows to 12+ backend engineers (3+ squads) hitting weekly release contention on labflow-core.
2. One module (e.g., IoT telemetry) sustains &gt;70% CPU/IOPS while booking stays &lt;20%.
3. Divergent deployment cadences (daily deploys vs. compliance/exam freeze) block one domain.</code></pre>

<p><em>Bản đồ đi tiếp sau bài này:</em> Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a> bạn sẽ tự chạy trọn quy trình chọn phong cách và viết ADR cho đề tài dự án cuối khoá của mình; sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chương 5 (Hexagonal Architecture)</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Chương 6 (Bounded Context)</a> bạn sẽ thiết kế sạch bên trong Quantum 1; ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Chương 11 (ATAM &amp; Fitness Function)</a> bạn sẽ phản biện đánh đổi bài bản; còn cây quyết định nền chạy cloud (máy ảo, container, Kubernetes, serverless) và nền tảng cho đội nhỏ vs tổ chức lớn sẽ được đào sâu ở các bài sắp ra mắt <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-1-cay-quyet-dinh">Cloud Architecture 4.1</a>, <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-5-nen-tang-noi-bo">Cloud Architecture 4.5</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">System Design 12.3</a>.</p>

<h3>5. Chạy thử từng bước trên máy bạn (Demo 1–4 &amp; Bên Spring Boot)</h3>
<p>Cả bốn demo dưới đây đều chạy cục bộ không cần cài gói ngoài và không mở cổng mạng. Từ Node 22.18+ / 23.6+ (gồm Node 26.8.1 trên máy soạn), lệnh <code>node file.ts</code> chạy thẳng cú pháp TypeScript xoá được kiểu; nếu máy bạn dùng bản Node 22 cũ hơn, hãy thêm cờ <code>--experimental-strip-types</code>. Output dưới đây đo trực tiếp trên máy soạn (<code>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</code>) — thời gian chạy trên máy bạn sẽ chênh nhẹ.</p>

<h4>Demo 1: Máy tính bảng chấm sao có trọng số, bộ đếm Architecture Quantum &amp; mô phỏng thuế Conway</h4>
<p>Mở tệp <code>chay/swarch-4-5-chon-phong-cach/01-style-scoring-and-quantum-sim.ts</code>. Phần 1 nhân bảng chấm sao học tập 9 phong cách với ba hồ sơ trọng số thật (LabFlow AI 4 sinh viên, nền tảng trường 16 kỹ sư, sàn thương mại 48 kỹ sư). Phần 2 chạy thuật toán thành phần liên thông đồ thị để tính cả <strong>quantum tĩnh (staticQuanta)</strong> (gộp nhau khi dùng chung CSDL ghi) lẫn <strong>quantum đồng bộ hiệu dụng (effectiveSyncQuanta)</strong> (gộp nhau khi gọi HTTP đồng bộ không có fallback). Phần 3 minh hoạ thuế vận hành theo cỡ đội với giả định tường minh (30 giờ code tập trung/người/tuần; ~3,5 giờ vận hành/tuần mỗi dịch vụ + keo nối giữa các dịch vụ).</p>

<p><strong>Hình dung thuật toán <code>countConnectedComponents</code> bằng hình trong 2 dòng trước khi đọc mã:</strong> hãy xem mỗi dịch vụ triển khai là một <strong>nút (node)</strong>, rồi nối một <strong>cạnh (edge)</strong> giữa hai nút bất cứ khi nào chúng dùng chung CSDL ghi (<code>staticEdges</code>) hoặc có một lời gọi HTTP chặn chờ không fallback giữa chúng (<code>effectiveEdges</code>). Sau khi nối hết các cạnh, gom các nút đi tới được nhau thành từng cụm rời — <strong>mỗi cụm nối liền chính là một Architecture Quantum</strong> (ví dụ chuỗi <code>booking — inventory — ai</code> nối thành 1 cụm = 1 quantum, còn hai nút rời <code>[labflow-core]</code> và <code>[labflow-edge-worker]</code> chỉ nối bằng hàng đợi bất đồng bộ tạo thành 2 cụm = 2 quantum).</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-4-5-chon-phong-cach/01-style-scoring-and-quantum-sim.ts</span>
export function analyzeQuanta(spec: TopologySpec) {
  const names = spec.nodes.map((n) =&gt; n.name);

  <span class="tok-comment">// Ghép nối tĩnh: dùng chung 1 CSDL ghi kéo các dịch vụ về CÙNG 1 quantum tĩnh.</span>
  const staticEdges: Array&lt;[string, string]&gt; = [];
  for (let i = 0; i &lt; spec.nodes.length; i++) {
    for (let j = i + 1; j &lt; spec.nodes.length; j++) {
      if (spec.nodes[i].database === spec.nodes[j].database) {
        staticEdges.push([spec.nodes[i].name, spec.nodes[j].name]);
      }
    }
  }
  const staticGroups = countConnectedComponents(names, staticEdges);

  <span class="tok-comment">// Ghép nối động đồng bộ không có fallback gộp chung độ sẵn sàng lúc chạy.</span>
  const effectiveEdges: Array&lt;[string, string]&gt; = [...staticEdges];
  for (const e of spec.edges) {
    if (e.mode === 'sync-http' &amp;&amp; !e.hasFallback) {
      effectiveEdges.push([e.from, e.to]);
    }
  }
  const effectiveGroups = countConnectedComponents(names, effectiveEdges);
  <span class="tok-comment">// ...tính độ sẵn sàng gộp của nhóm đồng bộ chính</span>
}</code></pre>

<pre><code class="language-bash">node chay/swarch-4-5-chon-phong-cach/01-style-scoring-and-quantum-sim.ts</code></pre>
<div class="out">=== PART 1: WEIGHTED STAR-RATING MATRIX (ADAPTED FROM RICHARDS &amp; FORD 2020 — TEACHING SCORES) ===

[Scenario A: LabFlow AI MVP (4 FPTU students, 1 VPS 6 GB RAM)]
  #1 Modular Monolith (3.2)       score=127/165 (77.0%)
  #2 Service-Based (4.1)          score=121/165 (73.3%)
  #3 Serverless FaaS+BaaS (4.4)   score=107/165 (64.8%)
  #4 Microkernel (3.3)            score=101/165 (61.2%)

[Scenario B: University Campus Platform (16 engineers, ACID + isolation)]
  #1 Service-Based (4.1)          score=142/195 (72.8%)
  #2 Microservices (4.2)          score=137/195 (70.3%)
  #3 Modular Monolith (3.2)       score=135/195 (69.2%)
  #4 Serverless FaaS+BaaS (4.4)   score=133/195 (68.2%)

[Scenario C: Multi-Squad E-Commerce Scale-Out (48 engineers, 6 squads)]
  #1 Microservices (4.2)          score=156/175 (89.1%)
  #2 Event-Driven (4.3)           score=135/175 (77.1%)
  #3 Serverless FaaS+BaaS (4.4)   score=130/175 (74.3%)
  #4 Service-Based (4.1)          score=121/175 (69.1%)

=== PART 2: ARCHITECTURE QUANTUM BOUNDARY ANALYZER ===
topology=naive-4-services-shared-db deployables=4 staticQuanta=1 effectiveSyncQuanta=1 primaryAvail=99.202%
  effectiveGroups=[["ai-svc","booking-svc","inventory-svc","penalty-svc"]]
topology=sync-chain-3-services-separate-dbs deployables=3 staticQuanta=3 effectiveSyncQuanta=1 primaryAvail=98.802%
  effectiveGroups=[["ai-svc","booking-svc","inventory-svc"]]
topology=labflow-2-quanta-hybrid-adr0028 deployables=2 staticQuanta=2 effectiveSyncQuanta=2 primaryAvail=99.9%
  effectiveGroups=[["labflow-core"],["labflow-edge-worker"]]

=== PART 3: CONWAY &amp; TEAM-SIZE COORDINATION OVERHEAD (ILLUSTRATIVE MODEL) ===
team=4 services=1 devsPerSvc=4 commChannels=6 opsTax=3.5/120h (2.9%) status=HEALTHY_COGNITIVE_LOAD
team=4 services=2 devsPerSvc=2 commChannels=6 opsTax=8.5/120h (7.1%) status=HEALTHY_COGNITIVE_LOAD
team=4 services=7 devsPerSvc=0.57 commChannels=6 opsTax=33.5/120h (27.9%) status=OVERLOADED_SMALL_TEAM
team=16 services=4 devsPerSvc=4 commChannels=120 opsTax=18.5/480h (3.9%) status=HEALTHY_COGNITIVE_LOAD
team=48 services=12 devsPerSvc=4 commChannels=1128 opsTax=58.5/1440h (4.1%) status=HEALTHY_COGNITIVE_LOAD</div>

<p><em>Đọc số liệu một cách trung thực:</em> Phần 3 là phép tính ước lượng minh hoạ (không phải hằng số khảo sát ngành) giúp thấy rõ vì sao 4 sinh viên gánh 7 dịch vụ rơi xuống mức <code>devsPerSvc=0.57</code> và mất hơn một phần tư thời lượng code mỗi tuần chỉ để nuôi pipeline và keo nối — trong khi 4 sinh viên chạy kiến trúc lai 2 quantum của LabFlow giữ gọn ở <code>devsPerSvc=2</code> và chỉ tốn <code>7,1%</code> chi phí vận hành.</p>

<h4>Demo 2: Bộ kiểm toán phong cách &amp; Quantum tự động (6 luật Fitness Function)</h4>
<p>Mở tệp <code>chay/swarch-4-5-chon-phong-cach/02-architecture-style-auditor.ts</code>. Chương trình quét hai thư mục hồ sơ thật trên đĩa: <code>proposal-clean/</code> (LabFlow AI đúng <code>ADR-0028</code>) và <code>proposal-bad/</code> (bản đề xuất "Microservices để làm đẹp CV" của đội 4 sinh viên với 7 dịch vụ, 3 dịch vụ chung 1 PostgreSQL, 2 đường gọi HTTP chặn chờ không fallback và không xác thực qua ranh giới quantum, 5 đặc tính đều trọng số 5, và bản ADR chỉ có 1 phương án không ghi nhược điểm hay ngưỡng quay lại). Lưu ý rằng Luật 1 (<code>max(2, floor(teamSize / 2))</code>) là <strong>heuristic của bài, chỉnh được</strong> (không phải chuẩn ngành cố định) — khi áp dụng vào <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a> hay dự án thật, đội bạn cần chỉnh lại ngưỡng này cho khớp năng lực SRE/CI của mình:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-4-5-chon-phong-cach/02-architecture-style-auditor.ts</span>
<span class="tok-comment">// Luật 1: Heuristic của bài, chỉnh được (không phải chuẩn ngành): &lt;= max(2, floor(teamSize / 2)) dịch vụ</span>
const maxAllowedServices = Math.max(2, Math.floor(prop.teamSize / 2));
if (prop.services.length &gt; maxAllowedServices) {
  violations.push({
    code: 'TEAM_TO_QUANTUM_RATIO_EXCEEDED',
    detail: &#96;teamSize=&#36;{prop.teamSize} declared &#36;{prop.services.length} services (heuristic max=&#36;{maxAllowedServices})&#96;,
  });
}

<span class="tok-comment">// Luật 2: Chặn Quantum giả — nhiều quantum khai báo riêng không được dùng chung 1 CSDL ghi</span>
for (const [db, quanta] of dbToQuanta.entries()) {
  if (quanta.size &gt; 1) {
    violations.push({
      code: 'FALSE_QUANTUM_SHARED_DB',
      detail: &#96;database=&#36;{db} is shared across &#36;{quanta.size} declared quanta (&#36;{[...quanta].join(',')})&#96;,
    });
  }
}</code></pre>

<pre><code class="language-bash">node chay/swarch-4-5-chon-phong-cach/02-architecture-style-auditor.ts</code></pre>
<div class="out">proposal=labflow-mvp-clean verdict=PASS violations=0
proposal=labflow-resume-driven-bad verdict=FAIL violations=7
  [TEAM_TO_QUANTUM_RATIO_EXCEEDED] teamSize=4 declared 7 services (heuristic max=2)
  [FALSE_QUANTUM_SHARED_DB] database=shared_labflow_pg is shared across 3 declared quanta (Q1-auth,Q2-booking,Q3-inventory)
  [SYNC_COUPLED_QUANTA] booking-svc(Q2-booking) -&gt; ai-assistant-svc(Q6-ai) uses sync-http without fallback
  [SYNC_COUPLED_QUANTA] booking-svc(Q2-booking) -&gt; inventory-svc(Q3-inventory) uses sync-http without fallback
  [MISSING_TOP3_DRIVERS_OR_WEIGHTS] declared 5 primary drivers (must pick 1..3 focused drivers to force trade-offs)
  [MISSING_ADR_OR_REJECTED_OPTIONS] ADR ADR-BAD-missing-options.md incomplete (options=1, hasBadBecause=false, hasRevisit=false)
  [UNPROTECTED_INTER_QUANTUM_BOUNDARY] 2 inter-quantum network link(s) use authMode=none (first: booking-svc-&gt;ai-assistant-svc)</div>

<h4>Demo 3: Cổng kiểm tra CI với <code>node:test</code> tích hợp sẵn</h4>
<p>Chạy <code>chay/swarch-4-5-chon-phong-cach/03-style-selection-fitness.test.ts</code> để biến toàn bộ phép chấm sao, đếm quantum và kiểm toán ADR thành bộ test xanh/đỏ trong CI:</p>

<pre><code class="language-bash">node --test chay/swarch-4-5-chon-phong-cach/03-style-selection-fitness.test.ts</code></pre>
<div class="out">✔ Weighted star ratings rank Modular Monolith #1 for LabFlow 4-dev MVP and Microservices #1 for 48-dev scale-out (7.269125ms)
✔ Quantum analyzer collapses shared-DB services to 1 quantum and preserves 2 quanta for async hybrid (0.21625ms)
✔ Fitness gate accepts clean LabFlow ADR-0028 proposal with 0 violations (0.693667ms)
✔ Fitness gate rejects resume-driven microservices proposal across all 6 rules (0.702042ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 99.330333</div>

<h4>Demo 4 &amp; Bên Spring Boot: Bộ canh gác OpenJDK 21 + đường tiến hoá với Spring Modulith</h4>
<p>Vì bạn học song song cả Java/Spring Boot, Demo 4 (<code>chay/swarch-4-5-chon-phong-cach/04-JavaStyleAndQuantumGuard.java</code>) viết lại đúng 6 luật kiểm toán phong cách &amp; quantum (dùng cùng heuristic Luật 1 chỉnh được) bằng Java 21 thuần với <code>record</code> — chạy trực tiếp bằng lệnh <code>java</code>:</p>

<pre><code class="language-bash">java chay/swarch-4-5-chon-phong-cach/04-JavaStyleAndQuantumGuard.java</code></pre>
<div class="out">proposal=labflow-mvp-clean verdict=PASS violations=0
proposal=labflow-resume-driven-bad verdict=FAIL violations=7
  - TEAM_TO_QUANTUM_RATIO_EXCEEDED: teamSize=4 services=7 heuristic max=2
  - FALSE_QUANTUM_SHARED_DB: db=shared_labflow_pg quanta=Q1-auth,Q2-booking,Q3-inventory
  - SYNC_COUPLED_QUANTA: booking-svc-&gt;ai-assistant-svc
  - SYNC_COUPLED_QUANTA: booking-svc-&gt;inventory-svc
  - MISSING_TOP3_DRIVERS_OR_WEIGHTS: count=5
  - MISSING_ADR_OR_REJECTED_OPTIONS: options=1 hasBad=false hasRevisit=false
  - UNPROTECTED_INTER_QUANTUM_BOUNDARY: count=2</div>

<div class="callout ok"><p><strong>Đọc thêm — Bên Spring Boot (Spring Modulith <code>@Externalized</code>):</strong> Trong dự án Java 21 + Spring Boot, bạn khởi đầu bằng Modular Monolith được khoá ranh giới qua <code>ApplicationModules.of(LabFlowApplication.class).verify()</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>). Khi một sự kiện cần vượt ra khỏi Quantum 1 (<code>labflow-core</code>) sang Quantum 2 (<code>labflow-edge-worker</code>) theo đường bất đồng bộ, tính năng <strong>Externalized Events</strong> của Spring Modulith cho phép gắn <code>@Externalized</code> lên bản ghi sự kiện miền để tự đẩy ra broker mà không phải viết lại dịch vụ lõi. Để chạy trong Maven/Gradle, bạn cần thêm đủ phụ thuộc: (1) <code>spring-modulith-events-api</code> (cung cấp <code>@Externalized</code>), (2) cầu nối broker tương ứng của Spring Modulith (<code>spring-modulith-events-kafka</code>, <code>spring-modulith-events-amqp</code> hoặc <code>spring-modulith-events-jms</code>) kèm starter broker của Spring Boot (vd <code>spring-kafka</code>, <code>spring-boot-starter-amqp</code> hoặc <code>spring-boot-starter-artemis</code>), và (3) starter lưu nhật ký xuất bản sự kiện như <code>spring-modulith-starter-jpa</code>. Trong chuỗi chú thích bên dưới, phần trước <code>::</code> là tên đích (topic/exchange), còn <code>#{#this.bookingId()}</code> là biểu thức <strong>SpEL (Spring Expression Language)</strong> đọc trường <code>bookingId()</code> của sự kiện để tạo <strong>khoá định tuyến / partition key</strong>. <em>(Đoạn này là phần đọc thêm không chạy trong sandbox; hành vi kiểm toán 6 luật tương đương đã chạy thật ở Demo 2–4 phía trên.)</em></p></div>

<pre><code class="language-java"><span class="tok-comment">// Đoạn minh hoạ đọc thêm Spring Boot 3.x + Spring Modulith (không chạy trong sandbox)</span>
<span class="tok-comment">// Cần thêm: spring-modulith-events-api + spring-modulith-events-kafka (hoặc -amqp/-jms) + starter broker</span>
package com.labflow.booking.events;

import org.springframework.modulith.events.Externalized;

<span class="tok-comment">// Trước "::" là tên đích (topic/exchange); sau "::" là biểu thức SpEL #{#this.bookingId()} tạo khoá định tuyến</span>
@Externalized("labflow.ai.review.requested::#{#this.bookingId()}")
public record AiSafetyReviewRequested(String bookingId, String studentId, String protocolPdfKey) {}

<span class="tok-comment">// Trong src/test/java/.../ArchitectureGovernanceTest.java (JUnit 5):</span>
<span class="tok-comment">// 1) ApplicationModules.of(LabFlowApplication.class).verify(); // giữ sạch ranh giới module Q1</span>
<span class="tok-comment">// 2) var report = JavaStyleAndQuantumGuard.auditDirectory(Path.of("docs/architecture"));</span>
<span class="tok-comment">//    assertEquals("PASS", report.verdict());</span></code></pre>

<h3>6. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chốt buổi workshop chọn phong cách TRƯỚC Sprint 1 (không phải sau Sprint 4):</strong> Đội kỹ thuật chuyên nghiệp dành nửa ngày trước khi gõ dòng tính năng đầu tiên để làm ba việc cụ thể trên một bảng trắng: (1) ép Product Manager chốt Top 3 đặc tính chủ đạo (không phải 10); (2) vẽ bản đồ Architecture Quantum xem phần nào thật sự cần tách độ sẵn sàng/mở rộng; (3) viết một bản MADR ngắn kèm phương án bị loại và ngưỡng quay lại để người mới vào dự án không tranh cãi lặp lại "Sao mình không làm Microservices?" mỗi quý.</li>
  <li><strong>Tách rạch ròi "Code mô-đun" khỏi "Triển khai phân tán":</strong> Đội trưởng thành mặc định chọn Modular Monolith cho lõi sản phẩm — giữ chuyện deploy thật nhàm chán (một pipeline CI, một nút rollback) — nhưng khoá ranh giới nội bộ cực chặt trong CI (bộ quét import/SQL bằng <code>node:test</code> bên Node.js, Spring Modulith / ArchUnit bên Java). Họ chỉ trả "thuế mạng" ở đúng đường biên quantum thật (worker AI/media chạy lâu, cổng thanh toán cần cách ly cao, hoặc miền do một đội riêng sở hữu).</li>
  <li><strong>Thương lượng với PM và khách hàng ở công ty outsourcing (như FPT Software):</strong> Khách hàng doanh nghiệp rất hay ghi thẳng "Microservices trên Kubernetes" vào hồ sơ mời thầu (RFP) dù đó chỉ là công cụ nội bộ cho 5 lập trình viên với 300 người dùng/ngày. Đừng bao giờ nói "Microservices khó quá đội em không làm nổi". Hãy bày ra một trang so sánh đánh đổi điềm tĩnh (giống Demo 1 Phần 1 + Phần 3): chỉ rõ hoá đơn cloud hằng tháng, số tuần tốn thêm để dựng hạ tầng và tốc độ ra tính năng bị chậm lại của đội 5 người — rồi đề xuất <strong>Modular Monolith có ranh giới kiểm tự động + ngưỡng trigger trong ADR</strong> để khách hàng vừa có sản phẩm nhanh hôm nay, vừa có lộ trình tách không đau nếu mai sau lượng dùng thật sự bùng nổ.</li>
  <li><strong>Soát ngưỡng kích hoạt (Revisit Triggers) theo quý, không theo cảm xúc:</strong> Mỗi quý (hoặc sau một đợt tăng tải/tăng quân lớn), tech lead mở lại bản ADR đối chiếu đúng các con số ngưỡng mà đội mình đã tự đo và đặt trước (ví dụ tranh chấp release vượt ngưỡng hẹn của đội VÀ module IoT chiếm phần lớn CPU CSDL). Khi có ít nhất hai ngưỡng bật lên, việc tách riêng đúng module đó trở thành quyết định đầu tư có chứng cứ thay vì đập đi viết lại trong hoảng loạn.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Đồ án LabFlow AI nhóm em 4 người. Vì sao em không dùng Microservices cho hiện đại?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Nhóm em chấm điểm các phong cách trên bảng sao có trọng số theo Top 3 đặc tính chủ đạo: Độ đơn giản/tốc độ lặp tính năng, tính nhất quán ACID cho đặt thiết bị phòng lab, và cô lập tác vụ AI chạy lâu (tránh lỗi Cloudflare 524 khi quá 125 giây). Với 4 người trên 1 VPS 6 GB RAM, tách Microservices khiến mỗi dịch vụ chưa nổi 1 lập trình viên phụ trách, đốt thời gian vào CI/CD cùng giao dịch phân tán và rất dễ biến thành distributed monolith. Thay vào đó, nhóm chọn <strong>kiến trúc lai 2 Quantum (<code>ADR-0028</code>)</strong>: lõi Modular Monolith có kiểm ranh giới tự động trong CI + một worker bất đồng bộ ở rìa cho AI/PDF, kèm ngưỡng số rõ ràng để tách tiếp khi cỡ đội hoặc tải tăng.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Thế sao không dùng luôn Layered Monolith cho nhanh?"</em> → Kiến trúc phân tầng thuần dễ bị rối chéo bảng thành Big Ball of Mud khiến sau này rất khó tách; Modular Monolith tốn thêm rất ít công từ Ngày 1 nhưng giữ sẵn đường cắt sạch.</p>
    <p><strong>Lỗi hay gặp:</strong> Trả lời "Tại Microservices khó quá, em chưa biết Kubernetes" — nghe giống thiếu năng lực thay vì một quyết định đánh đổi kiến trúc có chủ đích.</p>
  </li>
  <li><strong>[Junior · 1–2 năm] "Startup bên anh tách backend thành 5 container Docker (Auth, Booking, Inventory, Billing, Notifications), cả 5 cùng nối vào 1 PostgreSQL. Anh đang có mấy Architecture Quantum, và điều đó có ý nghĩa gì?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Hệ thống đó vẫn chỉ có <strong>MỘT Architecture Quantum tĩnh duy nhất</strong>. Theo định nghĩa của Richards &amp; Ford, một Architecture Quantum bao gồm cả kho dữ liệu phụ trợ vì ghép nối tĩnh. Cả 5 container đang dùng chung rủi ro migration schema, trần kết nối PostgreSQL và bán kính sập khi CSDL gặp sự cố. Nếu thật sự cần 5 quantum để mở rộng hay deploy độc lập, mỗi quantum phải làm chủ dữ liệu riêng và không gọi đồng bộ chặn chờ thiếu fallback — bằng không đội đang trả chi phí vận hành gấp 5 cho đúng 1 quantum độc lập.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Vậy cứ dùng chung CSDL là sai hết à?"</em> → Không hẳn! Trong <strong>Service-Based Architecture</strong> (Bài 4.1), 4–12 dịch vụ thô chủ đích dùng chung CSDL phân vùng logic để giữ ACID đơn giản mà vẫn cô lập lỗi sập tiến trình OS — miễn đội hiểu rõ đó là 1 quantum CSDL và kỷ luật quyền ghi bảng + ngân sách pool.</p>
    <p><strong>Lỗi hay gặp:</strong> Đếm số container Docker hay số repo Git rồi trả lời ngay "5 quantum".</p>
  </li>
  <li><strong>[Junior / Mid · 1–3 năm] "Làm sao phân biệt một <em>distributed monolith</em> (nguyên khối phân tán) với <em>microservices thật</em>?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Hãy đo bằng <strong>Architecture Quantum</strong>, đừng đếm số container Docker hay số repo Git. Một <strong>distributed monolith</strong> tách mã thành nhiều tiến trình chạy qua mạng nhưng thực chất vẫn là 1 quantum vì ba dấu hiệu kinh điển: (1) <strong>deploy khoá nhịp (lockstep deployment)</strong> — sửa một tính năng phải phối hợp deploy nhiều dịch vụ cùng lúc; (2) <strong>dùng chung CSDL ghi</strong> — ghép nối tĩnh kéo tất cả về 1 quantum tĩnh; và (3) <strong>gọi đồng bộ dây chuyền không có fallback</strong> — ghép nối động đồng bộ gom độ sẵn sàng và độ trễ về 1 quantum đồng bộ. Ngược lại, <strong>microservices thật</strong> tạo thành các Architecture Quantum tách biệt: deploy độc lập, mỗi dịch vụ làm chủ CSDL riêng, và giao tiếp bất đồng bộ hoặc có fallback để từng dịch vụ tự deploy, tự chịu lỗi và tự mở rộng.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Vì sao distributed monolith còn tệ hơn Modular Monolith?"</em> → Vì bạn phải trả trọn thuế hệ phân tán (độ trễ mạng, lỗi một phần, distributed tracing, CI/CD nhiều repo) nhưng vẫn bị dính chặt mọi ràng buộc của một quantum duy nhất.</p>
    <p><strong>Lỗi hay gặp:</strong> Thấy hệ thống chạy Kubernetes với 6 container là gọi ngay là "microservices" mà không kiểm tra tính độc lập khi deploy, quyền sở hữu CSDL hay chuỗi gọi đồng bộ.</p>
  </li>
  <li><strong>[Mid · 2–3 năm] "Hai dịch vụ có hai CSDL PostgreSQL hoàn toàn riêng biệt, nhưng Dịch vụ A gọi HTTP đồng bộ sang Dịch vụ B trên mọi request và không có fallback. Chúng đã thật sự là hai quantum độc lập chưa?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Về mặt tĩnh, chúng là 2 đơn vị triển khai riêng với 2 CSDL, <strong>nhưng về mặt vận hành thì chúng vẫn gộp thành 1 quantum đồng bộ về độ sẵn sàng và độ trễ</strong>. Do <em>ghép nối động đồng bộ</em>, mọi cú nghẽn hay sập của Dịch vụ B kéo tụt trực tiếp Dịch vụ A (độ sẵn sàng nhân chập <code>A1 × A2</code>). Muốn độc lập quantum thật sự lúc chạy, cần tháo ghép nối bằng hàng đợi bất đồng bộ/outbox hoặc có cơ chế fallback/cache giới hạn để A vẫn xong việc cốt lõi khi B gặp sự cố.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Nếu nghiệp vụ bắt buộc phải đọc câu trả lời tức thời từ B rồi mới được commit thì sao?"</em> → Khi đó hãy thừa nhận trung thực rằng chúng thuộc cùng một quantum đồng bộ (thậm chí nên ở chung một Modular Monolith hoặc Service-Based) thay vì tự lừa nhau rằng chúng độc lập.</p>
    <p><strong>Lỗi hay gặp:</strong> Nghĩ rằng chỉ cần "mỗi dịch vụ một CSDL" là tự động cô lập lỗi mà quên vẽ đồ thị gọi HTTP đồng bộ.</p>
  </li>
  <li><strong>[Senior · 3+ năm / Tech Lead] "Công ty 20 kỹ sư đang chạy một Modular Monolith, dạo này cứ thứ Sáu là kẹt hàng chờ release, và module thu dữ liệu IoT làm tăng vọt CPU CSDL trong khi module Thanh toán rất rảnh. Bạn tiến hoá kiến trúc thế nào để không biến thành một đợt viết lại toàn bộ?"</strong>
    <p><strong>Câu trả lời mẫu:</strong> Trước hết, đối chiếu xem các ngưỡng trigger mà đội đã tự đo và đặt trong ADR có bật chưa (tranh chấp release + tải CPU/IOPS lệch pha so với mốc nền của chính hệ thống). Tiếp theo, giữ nguyên Thanh toán, Đặt phòng, Quản trị trong Modular Monolith (đừng phá cái đang chạy tốt!) và chỉ tách <strong>duy nhất module thu dữ liệu IoT</strong> ra thành một Architecture Quantum riêng bằng lộ trình từng bước (Strangler Fig + biên hàng đợi/sự kiện bất đồng bộ ở Chương 10). Đồng thời sắp xếp một đội làm chủ trọn vẹn quantum IoT đó (Nước đi ngược Conway), khoá xác thực mTLS/HMAC trên đường biên liên quantum, và chốt lại bằng một bản ADR kèm tiêu chí quay lui.</p>
    <p><strong>Câu hỏi đào sâu "vì sao?":</strong> <em>"Sao không nhân tiện tách luôn cả 6 module một thể cho gọn?"</em> → Tách đúng 1 quantum nóng giải quyết ngay phần lớn nỗi đau mở rộng với bán kính rủi ro nhỏ nhất, giúp kiểm chứng pipeline CI/CD và observability trên dịch vụ thật, và tránh kịch bản đóng băng tính năng nhiều tháng trời của một đợt viết lại big-bang.</p>
    <p><strong>Lỗi hay gặp:</strong> Dễ rơi vào cái bẫy tương tự: đề xuất đóng băng tính năng nhiều tháng để viết lại big-bang sang microservices từ con số 0 làm đứng hình sản phẩm và tự gánh nợ vận hành (nhớ rằng năm 2018 Segment thực tế đã làm điều ngược lại: gom hơn 100 dịch vụ về một khối để cứu tốc độ phát triển).</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-4-5-chon-phong-cach/01-style-scoring-and-quantum-sim.ts</code> và kiểm đủ cả ba phần: xác nhận <code>Modular Monolith (3.2)</code> đứng <code>#1</code> ở Scenario A (<code>127/165</code>), <code>Service-Based (4.1)</code> đứng <code>#1</code> ở Scenario B (<code>142/195</code>), <code>Microservices (4.2)</code> đứng <code>#1</code> ở Scenario C (<code>156/175</code>), và so sánh trực tiếp <code>effectiveSyncQuanta=1</code> với <code>effectiveSyncQuanta=2</code> ở Phần 2.</li>
  <li>Chạy <code>node chay/swarch-4-5-chon-phong-cach/02-architecture-style-auditor.ts</code> để xem đủ 7 dòng vi phạm (phủ toàn bộ 6 luật quản trị) bị bắt trong thư mục <code>chay/swarch-4-5-chon-phong-cach/proposal-bad/</code>.</li>
  <li>Trên một bản sao tạm của <code>proposal-bad/architecture.json</code> và <code>proposal-bad/ADR-BAD-missing-options.md</code> (hoặc khôi phục lại sau khi thử): rút gọn đề xuất cho đội 4 người xuống còn 2 dịch vụ dùng 2 CSDL riêng (nhớ rằng ngưỡng <code>heuristic max=2</code> của Luật 1 chỉ là heuristic của bài, có thể chỉnh lại tuỳ ngữ cảnh đội bạn khi làm <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a>), giới hạn <code>primaryDrivers</code> còn 3 mục có <code>measurableTarget</code> chứa con số đo được, đổi liên kết liên quantum sang <code>mode: "async-queue"</code>, <code>hasFallback: true</code>, <code>authMode: "hmac-sha256"</code>, và bổ sung <code>### Option 2:</code>, dòng nhược điểm <code>Bad, because</code> cùng mục <code>### Revisit Triggers</code> vào tệp ADR. Chạy lại Demo 2 cho tới khi báo <code>verdict=PASS violations=0</code>.</li>
  <li>Khôi phục tệp mẫu gốc (nếu đã sửa trực tiếp) rồi chạy cả hai cổng kiểm tra CI: <code>node --test chay/swarch-4-5-chon-phong-cach/03-style-selection-fitness.test.ts</code> và <code>java chay/swarch-4-5-chon-phong-cach/04-JavaStyleAndQuantumGuard.java</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 xếp Modular Monolith #1 cho LabFlow AI và in <code>topology=labflow-2-quanta-hybrid-adr0028 … staticQuanta=2 effectiveSyncQuanta=2 primaryAvail=99.9%</code>; bản <code>proposal-bad</code> bạn tự sửa qua Demo 2 với <code>verdict=PASS violations=0</code>; Demo 3 báo <code>tests 4 / pass 4 / fail 0</code>; và Demo 4 trên OpenJDK 21 khớp hệt Demo 2 với <code>violations=0</code> trên <code>labflow-mvp-clean</code> và <code>violations=7</code> trên <code>labflow-resume-driven-bad</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Star-Rating Matrix (Bảng chấm sao phong cách)</span><span class="v">Ma trận chấm điểm 1★–5★ (điều chỉnh từ khung Richards &amp; Ford, 2020; điểm học tập do tác giả bài chấm lại) cho từng phong cách theo đặc tính để so sánh đánh đổi có trọng số thay vì chọn theo cảm tính.</span></div>
  <div class="kv"><span class="k">Conway’s Law — 1968 (Định luật Conway)</span><span class="v">Quan sát của Melvin Conway rằng cấu trúc kiến trúc phần mềm có xu hướng phản chiếu lại đúng cấu trúc giao tiếp của tổ chức tạo ra nó.</span></div>
  <div class="kv"><span class="k">Inverse Conway Maneuver (Nước đi ngược Conway)</span><span class="v">Chủ động sắp xếp lại các đội theo miền nghiệp vụ mong muốn để cấu trúc giao tiếp tự nhiên dẫn tới kiến trúc mô-đun hoặc dịch vụ tương ứng.</span></div>
  <div class="kv"><span class="k">Architecture Quantum (Quantum kiến trúc)</span><span class="v">Đơn vị triển khai độc lập có độ gắn kết chức năng cao, độ ghép nối tĩnh cao (như dùng chung CSDL) và ghép nối động đồng bộ.</span></div>
  <div class="kv"><span class="k">Static vs. Synchronous Dynamic Coupling (Ghép nối tĩnh vs động đồng bộ)</span><span class="v">Ghép nối tĩnh buộc chặt lúc dựng/lưu trữ (CSDL/thư viện chung); ghép nối động đồng bộ buộc chặt độ sẵn sàng/độ trễ lúc chạy qua lời gọi chặn chờ không có fallback.</span></div>
  <div class="kv"><span class="k">MonolithFirst (Nguyên khối trước)</span><span class="v">Nguyên tắc thực dụng của Martin Fowler: khởi đầu bằng nguyên khối mô-đun sạch trong khi ranh giới miền còn biến động, chỉ tách dịch vụ khi chạm ngưỡng đau thật.</span></div>
  <div class="kv"><span class="k">Hybrid Architecture (Kiến trúc lai)</span><span class="v">Phối hợp nhiều phong cách khác nhau cho từng Architecture Quantum trong cùng hệ thống — ví dụ lõi Modular Monolith đi cùng worker bất đồng bộ/Serverless ở rìa.</span></div>
  <div class="kv"><span class="k">Revisit Triggers (Ngưỡng quay lại xem xét)</span><span class="v">Các chỉ số đo được ghi trước trong ADR (cỡ đội, tải CPU/IOPS lệch pha, nhịp deploy) báo hiệu đúng thời điểm cần tiến hoá phong cách kiến trúc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Không phong cách nào đạt 5★ ở mọi cột:</strong> Dùng bảng chấm sao 1★–5★ nhân trọng số đúng theo <strong>Top 3 đặc tính chủ đạo đo được</strong> (Bài 1.2–1.3) để tìm tập đánh đổi ít tệ nhất — tuyệt đối không cộng đều mọi cột.</li>
  <li><strong>Cỡ đội và Định luật Conway (1968) là ràng buộc kiến trúc thật sự:</strong> Đội 4 người tách 7 microservice sẽ kiệt sức vì thuế vận hành và tải nhận thức; luôn khớp số đơn vị triển khai với năng lực đội (học sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1</a>).</li>
  <li><strong>Hãy đếm Architecture Quantum, đừng đếm container Docker:</strong> Nhiều container ghi chung một CSDL gộp về <strong>1 quantum tĩnh</strong>, còn chuỗi gọi HTTP đồng bộ không fallback gộp về <strong>1 quantum đồng bộ</strong> về độ sẵn sàng và độ trễ.</li>
  <li><strong>Kiến trúc lai thắng sự cực đoan — và bắt đầu đơn giản (MonolithFirst):</strong> Với LabFlow AI (<code>ADR-0028</code>), mô hình <strong>lai 2 Quantum</strong> — lõi Modular Monolith (<code>labflow-core</code>) giữ ACID + Worker bất đồng bộ (<code>labflow-edge-worker</code>) qua hàng đợi có ký xác thực cho AI/PDF — cân bằng tốc độ, độ tin cậy, bảo mật và chi phí 1 VPS.</li>
  <li><strong>Bằng chứng ngành ủng hộ tiến hoá thực dụng:</strong> Segment (2018), Shopify (2019), Prime Video (2023, cho riêng một luồng giám sát) và thực tế vận hành 1 VPS của <code>cuongthai.com</code> đều cho thấy sự đơn giản có kỷ luật luôn đánh bại việc phân tán quá sớm.</li>
  <li>Bước tiếp theo: áp dụng trọn khung quyết định này cho chính đề tài cuối khoá của bạn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a>, rồi tiến sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chương 5 (Hexagonal Architecture)</a> để giữ lõi nghiệp vụ của Quantum 1 thật sạch.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Microservices — Martin Fowler &amp; James Lewis (2014)</span><span class="lc-sub">Bài viết nền tảng giải thích khi nào khả năng triển khai độc lập và cấu trúc đội mới đủ sức bù chi phí dịch vụ phân tán — và khi nào nguyên khối thông minh hơn.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Team Topologies — Matthew Skelton &amp; Manuel Pais</span><span class="lc-sub">Trang chính thức về Định luật Conway, Nước đi ngược Conway, tải nhận thức của đội và cách căn chỉnh ranh giới phần mềm với tổ chức.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏬</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Bài viết kỹ thuật chính thức lý giải vì sao Shopify chọn Modular Monolith khoá chặt ranh giới thay vì tách sớm microservices để giữ năng suất kỹ sư.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">Bài học thực tế chính thức về việc xé vụn quá nhiều dịch vụ làm đội nhỏ kiệt sức và lý do gom lại giúp khôi phục tốc độ cùng độ ổn định.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Cổng tài liệu Architecture Decision Records (ADR / MADR)</span><span class="lc-sub">Bộ mẫu và hướng dẫn chuẩn để ghi lại lựa chọn phong cách, phương án bị loại và ngưỡng quay lại xem xét như bản ADR-0028 của LabFlow AI.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Tài liệu dự án chính thức</span><span class="lc-sub">Tài liệu gốc về cách khoá ranh giới Modular Monolith và xuất sự kiện miền xuyên quantum bằng <code>@Externalized</code> trên Spring Boot 3.x.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — 🧪 Lab 4 & 🛠 Milestone 4: Repair Distributed Guardrails & Design Quanta|||4.6 — 🧪 Lab 4 + 🛠 Mốc dự án 4: Chữa lỗi kiến trúc phân tán & Thiết kế Quantum",
      slug: "swarch-4-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab tổng hợp Chương 4: vượt 6 cổng kiến trúc phân tán & lai của LabFlow AI (Service-Based, Microservices, EDA Mediator/DLQ, Space-Based/Serverless, Style Scoring/Quantum + ADR-0029) chạy thật trên Node.js và Java 21, đồng thời hoàn thành Mốc dự án 4.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.6 · Chapter 4 Lab &amp; Course Project Milestone 4</span>
<h2>Repair a broken distributed prototype, prove every Chapter 4 guardrail in code, and lock your project's Quanta</h2>
<p class="lead">Splitting a monolith across containers does not automatically create an independent distributed system — done carelessly, it produces a slower, costlier <strong>Distributed Monolith</strong>. In this lab you inherit a rushed distributed prototype for <strong>LabFlow AI — Semester-Opening Lab Registration &amp; Automated PDF Certificate Pipeline</strong> failing all six Chapter 4 architecture gates (<strong>4 distributed configuration &amp; runtime defects</strong> covering Service-Based, Microservices, Event-Driven, and Space-Based/Serverless + <strong>1 missing style-decision document <code>ADR-0029</code></strong> + <strong>1 live SQLite end-to-end verification flow</strong>), turn all six gates from RED to GREEN in Node.js and OpenJDK 21, and deliver <strong>Milestone 4</strong> for your own capstone project.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 (Architecture styles overview)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 (Modern architecture intro)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 (Monolith vs splitting)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 (Connection pools &amp; PgBouncer)</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 (Four caching patterns)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">AWS 8.4 (When serverless fits)</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Team Project 5.1 (Choosing an architecture with ADR)</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Context across boundaries)</a>. We do not re-teach those foundations here.</p></div>

<p>Instead, this lab synthesizes every lesson of Chapter 4 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">4.1 Service-Based</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2 Microservices</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">4.3 Event-Driven</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">4.4 Space-Based &amp; Serverless</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">4.5 Choosing a Style &amp; Quanta</a>) on top of your <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Milestone 3 Monolithic Architecture</a>, and produces <strong>Milestone 4</strong> for your capstone repository.</p>

<h3>1. Real-world brief &amp; the six Chapter 4 gates to clear (4 distributed defects + 1 ADR-0029 + 1 live E2E flow)</h3>
<p><strong>Everyday analogy:</strong> Imagine turning a single busy university cafeteria into an entire campus food-and-delivery district on opening Monday morning. If you rent eight separate kiosks (eight containers) but all eight share one refrigerator with no locks, rely on one runner walking through four kiosks in a row to assemble one meal, let two ticket booths sell the last lunch tray using out-of-date whiteboards, and connect a printing kiosk in a loop so every printed receipt triggers another receipt, you have paid the rent of eight buildings while keeping the failure mode of one tangled kitchen. Fixing a distributed architecture means enforcing clear ownership, bounded queues, explicit compensation, single-owner surge handling, and an honest decision about how many independent buildings (Architecture Quanta) a small team can actually run.</p>

<p><strong>Your ticket (Sprint 4 Distributed Evolution &amp; Quanta Gate — LabFlow Semester Registration &amp; PDF Certificate Pipeline):</strong> Every semester opening at FPTU, hundreds of students rush to book the last lab time slots (<code>LAB-A101-S1</code>) and reserve STM32 hardware kits (<code>STM32-KIT-09</code>), while completed safety quizzes trigger sporadic PDF certificate generation (<code>pdf-cert-fn</code>). An over-eager prototype was pushed to <code>chay/swarch-4-6-lab/starter/</code> with broken Service-Based pool/schema rules, a 4-hop Distributed Monolith, a cyclic Broker topology without Mediator compensation or DLQ, an overselling async Space Grid paired with a recursive Denial-of-Wallet serverless function, and an all-5 weighted scorecard claiming 4 students should run 8 microservices on a 6 GB RAM VPS. Your Tech Lead asks you to repair every gate without relaxing any check, prove the live SQLite runtime flow, author <code>ADR-0029</code>, pass all 6 <code>node:test</code> checks, and verify static Gates G1–G5 with OpenJDK 21.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 (4.1)</span><span class="lz-t">Service-Based Shared DB</span><span class="lz-d">Enforce single table writer per table, replace breaking <code>DROP/RENAME COLUMN</code> on <code>shared_*</code> with Expand-and-Contract, and keep <code>sum(replicas * poolMax) &lt;= 80</code> (80% of <code>pgMaxConnections=100</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 (4.2)</span><span class="lz-t">Anti-Distributed Monolith</span><span class="lz-d">Cut synchronous chain depth from 4 to &lt;= 2, remove cross-service DB read (<code>billing-svc</code> reading <code>registration.sqlite</code>) and <code>@labflow/shared-domain-entities</code>, enforce W3C <code>traceparent</code> + East-West HMAC, and drop lockstep ratio &lt;= 0.30.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 (4.3)</span><span class="lz-t">EDA Mediator &amp; DLQ</span><span class="lz-d">Break the infinite broker cycle (<code>registration -&gt; kit -&gt; quota -&gt; registration</code>), add orchestrated Saga / Mediator compensation <code>cmd.kit.release.v1</code>, durable <code>processed_events</code> idempotency, bounded retry (1..5; reference: <code>maxRetries=2</code> = 3 total attempts) + DLQ, topic ACL/HMAC, and <code>correlationId</code>/<code>causationId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 (4.4)</span><span class="lz-t">Space &amp; Serverless Guards</span><span class="lz-d">Switch Space Grid from laggy <code>replicated-async</code> to <code>partitioned-single-owner</code> (every write for a key routes to one owning Processing Unit, e.g. <code>PU-1</code>) + asynchronous <strong>Data Pump</strong> flushing to durable storage; cap <code>pdf-cert-fn</code> with <code>reservedConcurrency</code> + DB proxy (&lt;= 80 conns) and split <code>certs/raw/</code> -&gt; <code>certs/rendered/</code> to stop DoW loops.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5 (4.5)</span><span class="lz-t">Quanta &amp; ADR-0029</span><span class="lz-d">Fix all-5 weights, replace the 8-service fake quantum with a right-sized <strong>Hybrid 2-Quanta</strong> topology for 4 devs on 6 GB RAM (<code>staticQuanta=2</code>, <code>effectiveSyncQuanta=2</code>), and write complete MADR 4.0 <code>ADR-0029</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 6 (E2E)</span><span class="lz-t">Live SQLite &amp; Java 21</span><span class="lz-d">Run live SQLite proofs (concurrent <code>Promise.all</code> single-owner policy simulation with 0 oversell + Data Pump flush, 403 on forged HMAC, 0 leaked kits via compensation, idempotent duplicate skip, DLQ after 3 total attempts + healthy follow-up, 0 DoW loop/DB storm), pass 6/6 <code>node:test</code>, and clear Java 21 static G1–G5.</span></div>
</div>

<p><strong>What if…</strong> the squad deployed <code>starter/</code> on Monday morning registration week? First, dropping <code>semester_code</code> directly on <code>shared_semesters</code> would crash running replicas still reading the old column while 129 open pool connections exhausted PostgreSQL's 100-connection ceiling. Second, under replicated async lag (modeled in Gate 6 as an in-process <code>Promise.all</code> policy simulation — not a real multi-host network race), two concurrent requests hitting separate Processing Units within a 15 ms lag window both approve the last seat of <code>LAB-A101-S1</code> (oversold by 1) with zero durable SQLite record. Third, when student <code>SE180999</code> (0 quota credits) failed quota verification, the reserved <code>STM32-KIT-09</code> would never be returned and a duplicate broker delivery would subtract a second kit — leaking 2 kits from an inventory of 3. Fourth, one generated PDF written back to <code>certs/</code> would re-trigger <code>pdf-cert-fn</code> recursively (Denial of Wallet) while opening 125 database connections straight into PostgreSQL.</p>

<div class="note-ct"><p><strong>Real production reminders from cuongthai.com (3 incidents tied directly to Chapter 4):</strong> Every guardrail in this lab mirrors operational lessons recorded on <strong>cuongthai.com</strong> (Cloudflare &rarr; nginx &rarr; Docker Compose on one <strong>6 GB RAM VPS</strong>, Next.js + Express + PostgreSQL + Redis, Docker images built on a home workstation). First, racing push-triggered deploys on <strong>03/07/2026</strong> and <strong>06/07/2026</strong> caused 500 feed errors (database schema lagging behind the new image) and dead backend containers (<code>Exited (137)</code> with orphan containers). Second, on <strong>18/08/2026</strong>, a wrong Alpine/musl Dockerfile paired with a glibc Prisma engine built green yet caused ~7 minutes of API <code>502</code> downtime — and in a separate deploy that same day, VPS disk fell to <code>1.8 GB</code> and killed the deploy with <code>no space left on device</code>. Third, Cloudflare cuts HTTP requests over <strong>~100–125 seconds</strong> (HTTP <code>524</code>), forcing slow AI work off synchronous HTTP into background execution. That lived evidence explains why LabFlow AI chooses a <strong>Hybrid 2-Quanta</strong> design instead of 8 premature microservices on 6 GB RAM.</p></div>

<p><strong>How the Mediator compensation &amp; safety flow works in Gate 3 + Gate 6 (an orchestrated Saga — ↪ covered in depth in Chapter 9: <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2 Designing Sagas</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3 Transactional Outbox</a>):</strong> Trace the 5 causal hops recorded in SQLite <code>event_audit_log</code> when <code>SE180999</code> (0 quota credits) tries to reserve <code>STM32-KIT-09</code> alongside a duplicate command delivery and a malformed poison event:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hop 1</span><span class="lz-t">Slot Reserved Event</span><span class="lz-d"><code>registration-svc</code> publishes <code>slot.reserved.v1</code> (<code>evt-slot-res-01</code>) with <code>corr=corr-kit-2026-09</code> after verifying HMAC + W3C <code>traceparent</code>. <em>Producer dual-write warning:</em> updating the local DB and publishing to the broker are two separate steps (a crash in between loses the event), so production producers pair this step with a <strong>Transactional Outbox</strong> (↪ Chapter 9, Lesson 9.3).</span></div>
  <div class="lz-step"><span class="lz-k">Hop 2</span><span class="lz-t">Idempotent Kit Reserve</span><span class="lz-d"><code>kit-booking-mediator</code> sends <code>cmd.kit.reserve.v1</code> (<code>cmd-kit-res-01</code>); <code>kit-svc</code> inserts <code>(kit-svc, cmd-kit-res-01)</code> into <code>processed_events</code> and subtracts 1 kit inside the same DB transaction. A duplicate redelivery hits PK conflict and is ignored safely.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 3</span><span class="lz-t">Quota Failure Detected</span><span class="lz-d"><code>quota-svc</code> receives <code>cmd.quota.deduct.v1</code> (<code>cause=cmd-kit-res-01</code>), sees <code>remaining_credits=0</code>, and records <code>FAILED_INSUFFICIENT_QUOTA</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 4</span><span class="lz-t">Explicit Compensation</span><span class="lz-d">Mediator emits <code>cmd.kit.release.v1</code> (<code>cause=cmd-quota-ded-01</code>); <code>kit-svc</code> restores stock back to <code>3</code> (<code>leakedKits=0</code>) and marks the workflow <code>COMPENSATED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 5</span><span class="lz-t">DLQ Isolation &amp; Follow-up</span><span class="lz-d">Malformed <code>evt-poison-malformed-404</code> fails after at most 3 total processing attempts (1 initial attempt + 2 retries) and moves to <code>dlq_events</code>, allowing healthy <code>kit.booking.settled.v1</code> (<code>evt-cert-healthy-02</code>) to be delivered cleanly to <code>certificate-worker</code>.</span></div>
</div>

<p><strong>Numbered requirements (your six deliverables for the Lab part):</strong></p>
<ol>
  <li><strong>Fix Gate 1 (<code>manifest/service-based.json</code> &amp; <code>migrations/*.sql</code>):</strong> Keep a single owner for every table (remove <code>reg_slots</code> write from <code>kit-inventory-svc</code> and <code>shared_semesters</code> write from <code>certificate-svc</code>), scale replicas/pools so <code>sum(replicas * poolMax) &lt;= 80</code> (reference: 48 &lt;= 80 for <code>pgMaxConnections = 100</code>), and replace destructive <code>DROP/RENAME COLUMN</code> with a backward-compatible Expand-and-Contract migration + compatibility view.</li>
  <li><strong>Fix Gate 2 (<code>manifest/microservices.json</code>):</strong> Break the 4-hop synchronous chain down to depth &lt;= 2 (move downstream billing/quota steps off synchronous RPC), remove foreign DB read <code>registration.sqlite</code> from <code>billing-svc</code>, eliminate <code>@labflow/shared-domain-entities</code>, enable <code>propagatesTraceparent: true</code> and <code>verifiesInternalHmac: true</code> across all services, and lower <code>lockstepDeploymentRatio</code> to &lt;= 0.30 (reference: 0.20).</li>
  <li><strong>Fix Gate 3 (<code>manifest/eda-topology.json</code>):</strong> Remove the cyclic event edge <code>quota-svc -&gt; registration-svc</code>, adopt <code>hybrid-broker-mediator</code> with <code>hasMediatorCompensation: true</code> and <code>compensationCommand: "cmd.kit.release.v1"</code>, set <code>idempotencyTable: "processed_events"</code>, configure <code>dlqTopic</code> + <code>maxRetries: 2</code> (3 total attempts = 1 initial + 2 retries), and enable <code>enforcesTopicAcl</code>, <code>enforcesEventSignature</code>, and <code>requiresCorrelationAndCausation</code>.</li>
  <li><strong>Fix Gate 4 (<code>manifest/space-serverless.json</code>):</strong> Switch <code>spaceGrid.mode</code> to <code>partitioned-single-owner</code> (<code>replicationLagMs: 0</code>) with <code>dataPumpEnabled: true</code> and <code>durableTarget: "space_bookings_durable"</code>; configure <code>pdf-cert-fn</code> with <code>reservedConcurrency: 8</code>, <code>usesDbProxy: true</code>, <code>proxyMaxBackendConns: 16</code> (&lt;= 80), and split prefixes <code>certs/raw/</code> -&gt; <code>certs/rendered/</code>.</li>
  <li><strong>Fix Gate 5 (<code>manifest/style-decision.json</code> &amp; <code>docs/adr/20261206-labflow-distributed-evolution-and-quanta.md</code>):</strong> Replace all-5 weights with differentiated priorities matching LabFlow AI (e.g. simplicity 5, ACID consistency 5, deployability 4, modularity 4, elasticity 3, faultTolerance 3), replace the 8-service single-DB collapse with a 2-deployable <strong>Hybrid 2-Quanta</strong> topology (<code>labflow-core-monolith</code> + <code>async-cert-ai-worker</code> on separate data stores with async queue communication so <code>staticQuanta = 2</code> and <code>effectiveSyncQuanta = 2</code>), and write complete MADR 4.0 <strong>ADR-0029</strong>.</li>
  <li><strong>Fix Gate 6 (<code>src/runtime-policy.ts</code> &amp; E2E / Java 21 Verification):</strong> Implement the concurrent <code>Promise.all</code> single-owner partition queue simulation + SQLite Data Pump flush, constant-time HMAC check rejecting forged headers with <code>403</code>, transactional <code>INSERT OR IGNORE</code> idempotency on <code>processed_events</code>, Mediator compensation restoring kit stock to 3, DLQ routing after 3 total attempts (1 initial + 2 retries) without blocking follow-up events, and Serverless DoW/proxy guards; then verify 6/6 gates in <code>01-audit-distributed-gate.ts</code>, 6/6 tests in <code>02-lab4-verify.test.ts</code>, live walkthrough in <code>04-run-distributed-lab4.ts</code>, and 0 static violations across G1–G5 in <code>03-JavaChapter4DistributedGate.java</code>.</li>
</ol>

<h3>2. Starter codebase — run the audit to see all six Chapter 4 gates turn RED</h3>
<p>Explore <code>chay/swarch-4-6-lab/</code>. Keeping broken <code>starter/</code> beside reference <code>solution/</code> lets you copy <code>starter/</code> into <code>my-fix/</code>, repair every defect yourself, and run the exact same Node.js and Java 21 gates against your folder.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/starter/</code></div><div class="lz-nsub">Broken Chapter 4 distributed prototype: 5 manifests + destructive SQL migration + broken <code>src/runtime-policy.ts</code> + missing <code>ADR-0029</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/lib/types.ts</code></div><div class="lz-nsub">Shared TypeScript types, HMAC-SHA256 signing/verification (<code>crypto.timingSafeEqual</code>), SQLite schema helper, <code>countConnectedComponents</code> Quantum analyzer, and Chapter 4 weighted style scorer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/01-audit-distributed-gate.ts</code></div><div class="lz-nsub">Zero-dependency 6-gate CLI auditor checking static manifests, SQL migrations, ADR-0029 structure, and live SQLite runtime probes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/04-run-distributed-lab4.ts</code> &amp; <code>02-lab4-verify.test.ts</code></div><div class="lz-nsub">Live SQLite end-to-end distributed walkthrough plus a 6-test <code>node:test</code> suite verifying <code>starter</code> fails 0/6 and your <code>LAB_TARGET</code> clears 6/6.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/03-JavaChapter4DistributedGate.java</code></div><div class="lz-nsub">Single-file OpenJDK 21 static checker (<code>record</code> + Java 14+ <code>switch</code> expression) auditing Gates G1–G5 across <code>starter</code>, <code>solution</code>, or <code>my-fix</code> (Gate G6 runs live in Node.js).</div></div></div>
</div>

<p>Note on Node.js versions: all outputs below were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1</strong> — timings on your machine will differ). On Node 22 LTS, direct <code>.ts</code> execution works without flags from Node 22.18+ / 23.6+ (older Node 22.x requires <code>--experimental-strip-types</code>), and <code>node:sqlite</code> works without flags from Node 22.13+ / 23.4+. Run the starter audit now:</p>

<pre><code class="language-bash"># Run the 6-gate Chapter 4 Distributed Architecture auditor on starter/
node --no-warnings chay/swarch-4-6-lab/01-audit-distributed-gate.ts starter</code></pre>

<div class="out">=== LabFlow Chapter 4 Distributed Architecture Audit [starter] ===
[FAIL] G1_SERVICE_BASED_SHARED_DB_DISCIPLINE
  - UNAUTHORIZED_SHARED_TABLE_WRITE: kit-inventory-svc writes to "reg_slots" owned by registration-svc
  - UNAUTHORIZED_SHARED_TABLE_WRITE: certificate-svc writes to "shared_semesters" owned by registration-svc
  - POOL_BUDGET_OVERCOMMIT: sum(replicas*poolMax)=129 exceeds 80 (80% of pgMaxConnections=100)
  - BREAKING_SHARED_MIGRATION: 20261206_drop_semester_code.sql runs destructive DROP/RENAME on shared_* table without Expand-and-Contract
[FAIL] G2_MICROSERVICES_ANTI_DISTRIBUTED_MONOLITH
  - SYNC_CHAIN_TOO_DEEP: max synchronous hop depth is 4 (limit &lt;= 2)
  - LOCKSTEP_DEPLOY_RISK: lockstepDeploymentRatio=0.75 exceeds limit 0.3
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: edge-gateway does not verify East-West HMAC signature
  - SHARED_DOMAIN_LIBRARY: registration-svc depends on coupled domain lib @labflow/shared-domain-entities
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: registration-svc does not verify East-West HMAC signature
  - SHARED_DOMAIN_LIBRARY: kit-svc depends on coupled domain lib @labflow/shared-domain-entities
  - MISSING_TRACEPARENT_PROPAGATION: kit-svc drops W3C traceparent header
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: kit-svc does not verify East-West HMAC signature
  - MISSING_TRACEPARENT_PROPAGATION: quota-svc drops W3C traceparent header
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: quota-svc does not verify East-West HMAC signature
  - CROSS_SERVICE_DB_ACCESS: billing-svc reads foreign DB "registration.sqlite" (owns "billing.sqlite")
  - MISSING_TRACEPARENT_PROPAGATION: billing-svc drops W3C traceparent header
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: billing-svc does not verify East-West HMAC signature
[FAIL] G3_EDA_TOPOLOGY_COMPENSATION_AND_DLQ
  - EVENT_TOPOLOGY_CYCLE: infinite broker loop detected (registration-svc -&gt; kit-svc -&gt; quota-svc -&gt; registration-svc)
  - UNCOMPENSATED_PARTIAL_FAILURE: multi-step kit workflow lacks Mediator compensation command
  - MISSING_IDEMPOTENCY_GUARD: no durable idempotency table (processed_events) configured
  - MISSING_DLQ_AND_RETRY_CAP: dlqTopic="none" maxRetries=0 (need DLQ + bounded 1..5 retries)
  - MISSING_EVENT_SECURITY: topic ACL and HMAC event signature must both be enforced
  - MISSING_CAUSATION_TRACE: events must carry both correlationId and causationId
[FAIL] G4_SPACE_BASED_AND_SERVERLESS_GUARDS
  - SPACE_GRID_OVERSOLD_RISK: mode="replicated-async" lagMs=15 causes data collision on last lab slot
  - MISSING_DATA_PUMP: Space Grid has no asynchronous Data Pump writing back to durable storage
  - SERVERLESS_DB_CONNECTION_STORM: pdf-cert-fn opens 125 backend conns (safe cap &lt;= 80, proxy=false, reservedConcurrency=null)
  - DOW_RECURSIVE_TRIGGER_LOOP: inputPrefix="certs/" overlaps outputPrefix="certs/" causing Denial-of-Wallet loop
[FAIL] G5_STYLE_QUANTUM_AND_ADR0029
  - ALL_FIVE_WEIGHTS_ANTI_PATTERN: every architecture characteristic weight is 5 (no real trade-off prioritization)
  - CONWAY_SMALL_TEAM_OVERLOAD: teamSize=4 on 6GB VPS assigned 8 deployable services (limit &lt;= 4 for small squad)
  - FAKE_QUANTUM_COLLAPSE: 8 deployables collapsed into staticQuanta=1, effectiveSyncQuanta=1
  - MISSING_ADR_0029: docs/adr/20261206-labflow-distributed-evolution-and-quanta.md not found
[FAIL] G6_E2E_DISTRIBUTED_RUNTIME_VERIFICATION
  - RUNTIME_SPACE_OVERSOLD: approved=2 for 1 seat (oversoldBy=1)
  - RUNTIME_DATA_PUMP_MISSING: persistedToSqlite=0 (expected 1)
  - RUNTIME_HMAC_BYPASS: forged admin header returned status=200 (expected 403)
  - RUNTIME_KIT_LEAK: status=LEAKED_PARTIAL_FAILURE kitStockAfter=1 leakedKits=2
  - RUNTIME_DUPLICATE_APPLIED: duplicate event was not ignored idempotently
  - RUNTIME_DLQ_BROKEN: dlqCount=0 healthyAfterPoison=false
  - RUNTIME_DOW_LOOP: dowStatus=BLOCKED_RECURSION_LOOP invocations=5
  - RUNTIME_SERVERLESS_DB_STORM: backendDbConnsUsed=100 rejectedTooManyClients=25
Summary: 0/6 gates passed</div>

<p>Inspect two starter artifacts to see how innocent-looking shortcuts break distributed systems. First, <code>starter/migrations/20261206_drop_semester_code.sql</code> performs destructive DDL directly on shared tables while older services are still live:</p>

<pre><code class="language-sql">-- File: chay/swarch-4-6-lab/starter/migrations/20261206_drop_semester_code.sql
-- DEFECT (Gate 1): Breaking migration drops/renames a shared column directly
-- while older replicas of kit-inventory-svc and certificate-svc still query it.
ALTER TABLE shared_semesters DROP COLUMN semester_code;
ALTER TABLE shared_lab_rooms RENAME COLUMN room_code TO lab_room_id;</code></pre>

<p>Second, <code>starter/src/runtime-policy.ts</code> illustrates three classic runtime bugs side by side — reading stale replicated copies on the last lab seat, trusting an unsigned <code>x-internal-role: admin</code> header, and subtracting kit stock twice with zero compensation:</p>

<pre><code class="language-typescript">// File: chay/swarch-4-6-lab/starter/src/runtime-policy.ts (excerpt)
export function runMediatorKitWorkflow(
  db: DatabaseSync,
  forgedHeaders: InternalAuthHeaders,
): MediatorRunResult {
  // DEFECT: blindly trusts x-internal-role without HMAC verification
  const forgedHeaderStatus = forgedHeaders['x-internal-role'] === 'admin' ? 200 : 403;

  // DEFECT: reserves kit for SE180999 (who has 0 quota credits) and never compensates
  db.prepare(&#96;UPDATE kit_inventory SET available_qty = available_qty - 1 WHERE kit_code = ?&#96;).run('STM32-KIT-09');
  // DEFECT: duplicate delivery decrements stock a second time!
  db.prepare(&#96;UPDATE kit_inventory SET available_qty = available_qty - 1 WHERE kit_code = ?&#96;).run('STM32-KIT-09');
  ...
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Weakening the auditor or faking "Microservices" with 8 containers on 1 database.</strong> Never edit <code>01-audit-distributed-gate.ts</code> to raise <code>maxAllowedSyncDepth</code> to 4, allow <code>all-5</code> weights, or turn off HMAC checks "because services sit inside one Docker network." Even inside a private network, one SSRF endpoint turns unsigned internal headers into full cluster takeover, and 8 containers sharing one PostgreSQL instance with synchronous chains collapse into <code>staticQuanta = 1, effectiveSyncQuanta = 1</code> — you pay the tax of 8 deployments while getting the fault isolation of 1.</p></div>

<h3>3. Three-tier hints — read one level at a time only when stuck</h3>
<p>Copy <code>starter/</code> to <code>my-fix/</code> first and attempt the repairs yourself. Read Hint 1 only when stuck, then Hint 2, and open Hint 3 only if you still cannot turn a specific gate green.</p>

<div class="callout ok">
  <p><strong>💡 Hint Tier 1 (Direction — which Chapter 4 lesson owns each gate):</strong></p>
  <ul>
    <li><strong>G1:</strong> Review <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a> — one owning writer per table, Expand-and-Contract (add new column + versioned view, never drop/rename in place), and <code>sum(replicas * poolMax) &lt;= 80%</code> of <code>pgMaxConnections</code>.</li>
    <li><strong>G2:</strong> Review <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a> — Database-per-Service, no shared domain entity library, synchronous chain depth &lt;= 2, W3C <code>traceparent</code> propagation, East-West HMAC, and independent deployability.</li>
    <li><strong>G3:</strong> Review <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3</a> — break cyclic Broker chains, introduce a Mediator with explicit compensation, durable <code>processed_events</code> PK for idempotency, bounded retries + DLQ, ACL/signature, and <code>correlationId</code>/<code>causationId</code>.</li>
    <li><strong>G4 &amp; G5:</strong> Review <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Lesson 4.4</a> (single-owner partitioned grid + Data Pump; <code>reservedConcurrency</code> + DB proxy + split object prefixes) and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a> (differentiated weights, right-sized Hybrid 2-Quanta, complete MADR 4.0 <code>ADR-0029</code>).</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 2 (Exact contracts &amp; numeric thresholds checked by the auditor):</strong></p>
  <ul>
    <li><strong>G1 (<code>service-based.json</code>):</strong> <code>registration-svc</code> owns <code>shared_semesters</code> and <code>shared_lab_rooms</code>; neither <code>kit-inventory-svc</code> nor <code>certificate-svc</code> may list them in <code>writesToTables</code>. Total pool budget must be <code>&lt;= 80</code> (e.g. <code>2*10 + 2*8 + 2*6 = 48</code>). Delete or replace <code>20261206_drop_semester_code.sql</code> with an <code>ADD COLUMN</code> + <code>CREATE VIEW</code> Expand migration.</li>
    <li><strong>G2 (<code>microservices.json</code>):</strong> Keep <code>edge-gateway -&gt; registration-svc -&gt; kit-svc</code> (depth 2) and clear <code>syncCallsTo</code> on <code>kit-svc</code> and <code>quota-svc</code>; remove <code>registration.sqlite</code> from <code>billing-svc.readsDbFiles</code>; empty <code>sharedDomainLibs</code>; set <code>propagatesTraceparent: true</code> and <code>verifiesInternalHmac: true</code> everywhere; set <code>lockstepDeploymentRatio: 0.2</code>.</li>
    <li><strong>G3 (<code>eda-topology.json</code>):</strong> Set <code>pattern: "hybrid-broker-mediator"</code>, <code>hasMediatorCompensation: true</code>, <code>compensationCommand: "cmd.kit.release.v1"</code>, <code>idempotencyTable: "processed_events"</code>, <code>dlqTopic: "labflow.registration.dlq.v1"</code>, <code>maxRetries: 2</code> (1 initial attempt + 2 retries = 3 total attempts), all three security/trace booleans to <code>true</code>, and route edges from <code>kit-booking-mediator</code> as a DAG.</li>
    <li><strong>G4 (<code>space-serverless.json</code>):</strong> <code>mode: "partitioned-single-owner"</code>, <code>replicationLagMs: 0</code>, <code>dataPumpEnabled: true</code>, <code>durableTarget: "space_bookings_durable"</code>; <code>reservedConcurrency: 8</code>, <code>usesDbProxy: true</code>, <code>proxyMaxBackendConns: 16</code>, <code>inputPrefix: "certs/raw/"</code>, <code>outputPrefix: "certs/rendered/"</code>.</li>
    <li><strong>G5 (<code>style-decision.json</code> + ADR):</strong> Differentiate weights (not all 5), define 2 nodes on 2 distinct <code>dbGroup</code> values with empty <code>syncDependsOn</code> and async handoff via <code>asyncPublishesTo</code> — here <code>dbGroup</code> names the shared database cluster (nodes sharing a <code>dbGroup</code> collapse into one <code>staticQuanta</code>), while <code>syncDependsOn</code> lists services called synchronously on the request path (synchronous edges collapse <code>effectiveSyncQuanta</code>, unlike <code>asyncPublishesTo</code> across a queue) — and create <code>docs/adr/20261206-labflow-distributed-evolution-and-quanta.md</code> containing all 8 required MADR headings and &ge; 3 <code>### Option ...</code> sections.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>💡 Hint Tier 3 (Runtime checklist for <code>src/runtime-policy.ts</code> — G6):</strong></p>
  <ol>
    <li>In <code>async runSpaceSlotCampaign()</code> (in-process policy &amp; concurrency simulation), fire concurrent <code>Promise.all</code> requests through a per-partition serial queue owned by one Processing Unit (<code>PU-1</code>) checking <code>remaining &gt; 0</code>, enqueue winners into a Data Pump array, and flush them with <code>INSERT OR IGNORE INTO space_bookings_durable</code> so <code>oversoldBy === 0</code> and <code>persistedToSqlite === 1</code>.</li>
    <li>In <code>runMediatorKitWorkflow()</code>, call <code>verifyInternalHeaders(forgedHeaders)</code> from <code>../../lib/types.ts</code> so forged headers return <code>403</code>; wrap <code>INSERT OR IGNORE INTO processed_events (consumer_name, event_id, processed_at)</code> and the kit stock mutation inside the same SQLite transaction (<code>BEGIN/COMMIT/ROLLBACK</code>) checking <code>changes === 1</code>; when <code>SE180999</code> has <code>remaining_credits &lt; 1</code>, emit <code>cmd.kit.release.v1</code> adding stock back to <code>3</code>; insert the poison pill into <code>dlq_events</code> after 3 total processing attempts (1 initial + 2 retries) and process <code>evt-cert-healthy-02</code> afterward.</li>
    <li>In <code>runServerlessCertificateGuard()</code>, check prefix overlap (<code>inputPrefix === outputPrefix || outputPrefix.startsWith(inputPrefix)</code>) and compute <code>backendDbConnsUsed = Math.min(Math.min(burstInvocations, reservedConcurrency) * poolPerInstance, proxyMaxBackendConns)</code>.</li>
  </ol>
</div>

<p><strong>Attacker &amp; failure angle (how broken distributed boundaries turn into security &amp; cost incidents):</strong></p>
<ul>
  <li><strong>East-West spoofing &amp; privilege escalation (Gate 2):</strong> In <code>starter/</code>, internal services blindly trust <code>x-internal-role: admin</code> with zero signature check. Any SSRF flaw or compromised sidecar container inside the VPC can forge admin calls directly to <code>kit-svc</code> or <code>quota-svc</code>. Signing internal headers with HMAC-SHA256 (verified via constant-time <code>crypto.timingSafeEqual</code>) or mTLS closes this hole.</li>
  <li><strong>Topic spoofing &amp; poison-pill denial of service (Gate 3):</strong> Without topic ACLs, event signatures, bounded retries, and a DLQ, one malformed payload can crash-loop consumers endlessly and halt legitimate student bookings behind it.</li>
  <li><strong>Denial of Wallet (DoW) &amp; DB connection exhaustion (Gate 4):</strong> Writing processed PDFs back into the exact object-storage prefix that triggers <code>pdf-cert-fn</code> creates an infinite billing loop, while a sudden burst without <code>reservedConcurrency</code> and a DB proxy lets an attacker saturate PostgreSQL's <code>max_connections</code> with cheap HTTP hits.</li>
</ul>

<h3>4. Grading rubric (10 points total)</h3>
<p>Grade your <code>my-fix/</code> submission and your Milestone 4 repository honestly using this 10-point rubric:</p>

<table>
  <thead>
    <tr><th>Gate / Criterion</th><th>Max</th><th>Full credit</th><th>Partial credit</th><th>0 points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>G1 — Service-Based Shared-DB Discipline (4.1)</strong></td><td>1.5</td><td>Single writer per table, pool budget &lt;= 80, Expand-and-Contract migration without DROP/RENAME.</td><td>Pool fixed but breaking migration or shared write remains.</td><td>Still fails G1 or alters auditor thresholds.</td></tr>
    <tr><td><strong>G2 — Microservices &amp; Anti-Distributed-Monolith (4.2)</strong></td><td>2.0</td><td>Sync depth &lt;= 2, isolated DBs, no shared domain lib, W3C <code>traceparent</code> + HMAC enabled, lockstep &lt;= 0.30.</td><td>Depth &amp; DBs fixed but traceparent or HMAC omitted.</td><td>Remains a 4-hop Distributed Monolith.</td></tr>
    <tr><td><strong>G3 — EDA Mediator, Idempotency &amp; DLQ (4.3)</strong></td><td>2.0</td><td>Cycle-free DAG, Mediator compensation restores stock (<code>leakedKits=0</code>), transactional <code>processed_events</code> PK, DLQ + 3 total attempts (1 initial + 2 retries), ACL/HMAC + causal log.</td><td>Cycle broken but missing idempotency or DLQ.</td><td>Event cycle or uncompensated kit leak persists.</td></tr>
    <tr><td><strong>G4 — Space-Based &amp; Serverless Guards (4.4)</strong></td><td>1.5</td><td>Single-owner grid (0 oversell) + SQLite Data Pump flush; Serverless DoW prefix split + reserved concurrency + DB proxy (&lt;= 80 conns).</td><td>Only Space Grid or only Serverless guard fixed.</td><td>Still oversells last slot or triggers DoW/DB storm.</td></tr>
    <tr><td><strong>G5 — Weighted Style Scoring, Quanta &amp; ADR-0029 (4.5)</strong></td><td>1.5</td><td>Differentiated weights, 2 genuine independent quanta for 4 devs on 6 GB VPS, complete MADR 4.0 <code>ADR-0029</code> with measurable triggers &amp; <code>When NOT to use</code>.</td><td>ADR present but missing &gt;= 3 honest options or triggers.</td><td>All-5 weights, 8 services on 1 DB, or missing ADR.</td></tr>
    <tr><td><strong>G6 — E2E Runtime, <code>node:test</code> &amp; Java 21 Static Check</strong></td><td>1.5</td><td><code>01-audit-distributed-gate.ts</code> passes 6/6, <code>02-lab4-verify.test.ts</code> passes 6/6, <code>04-run-distributed-lab4.ts</code> runs clean, Java 21 static G1–G5 passes with 0 violations.</td><td>Node passes but Java 21 static gate not checked.</td><td>Runtime probe fails or tests broken.</td></tr>
  </tbody>
</table>

<h3>5. Spring Boot &amp; Java 21 counterpart (real JDK 21 run + Spring Boot / Resilience4j / Spring Kafka / Spring Cloud Function)</h3>
<p>In Java / Spring Boot teams (such as FPT Software enterprise backend squads), the exact same five distributed guardrails are enforced in CI before code merges. First, run our zero-dependency single-file <strong>OpenJDK 21</strong> static checker (<code>03-JavaChapter4DistributedGate.java</code> using <code>record</code>, Java 14+ <code>switch</code> expressions, and <code>Files.walk</code>) directly on both <code>starter</code> and <code>solution</code> (note: Java checks static Gates G1–G5; live SQLite runtime Gate G6 runs in Node.js):</p>

<pre><code class="language-bash"># Run the real OpenJDK 21 single-file static gate on starter and solution (replace with plain 'java' on your machine if JDK 21 is on PATH)
/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-4-6-lab/03-JavaChapter4DistributedGate.java</code></pre>

<div class="out">=== Java 21 Static Chapter 4 Gate [starter] (checks G1-G5; G6 runs in Node.js) ===
verdict=FAIL violations=15
  [G1-SB] POOL_BUDGET_OVERCOMMIT: hikariTotal=129 &gt; 80
  [G1-SB] UNAUTHORIZED_SHARED_TABLE_WRITE: kit-inventory-svc writes reg_slots
  [G1-SB] BREAKING_SHARED_MIGRATION: 20261206_drop_semester_code.sql
  [G2-MS] UNSIGNED_INTERNAL_CALL_ACCEPTED: East-West HMAC verification disabled
  [G2-MS] MISSING_TRACEPARENT_PROPAGATION: W3C traceparent dropped
  [G2-MS] SHARED_DOMAIN_LIBRARY: coupled shared domain library detected
  [G2-MS] CROSS_SERVICE_DB_ACCESS: billing-svc reads registration.sqlite
  [G3-EDA] UNCOMPENSATED_PARTIAL_FAILURE: missing Mediator compensation
  [G3-EDA] MISSING_IDEMPOTENCY_GUARD: processed_events table missing
  [G3-EDA] MISSING_DLQ_AND_RETRY_CAP: DLQ topic missing
  [G4-SS] SPACE_GRID_OVERSOLD_RISK: replicated-async grid with lag risks data collision
  [G4-SS] SERVERLESS_DB_CONNECTION_STORM: serverless function lacks DB proxy &amp; concurrency cap
  [G4-SS] DOW_RECURSIVE_TRIGGER_LOOP: inputPrefix == outputPrefix (certs/)
  [G5-ADR] CONWAY_SMALL_TEAM_OVERLOAD: 8 services assigned to 4-student squad on 6 GB VPS
  [G5-ADR] MISSING_ADR_0029: ADR-0029 file not found
=== Java 21 Static Chapter 4 Gate [solution] (checks G1-G5; G6 runs in Node.js) ===
verdict=PASS violations=0</div>

<p>In a full Spring Boot 3.x production stack, the same Chapter 4 guardrails map directly onto HikariCP pool budgets, Micrometer W3C tracing, Resilience4j <code>@CircuitBreaker</code> for Gate 2 East-West calls, Spring Kafka <code>@RetryableTopic</code> + <code>@DltHandler</code> wrapped in <code>@Transactional</code> (so recording <code>processed_events</code> and updating inventory commit or roll back atomically — otherwise a failed inventory update would leave the marker committed and retries would silently drop the message!), and Spring Cloud Function (note: this snippet does not run in the authoring sandbox — it requires Spring Boot 3.x, Kafka, and Resilience4j dependencies; the equivalent architectural behavior ran live in the Node.js and OpenJDK 21 demos above):</p>

<pre><code class="language-java">// Illustrative Spring Boot 3.x counterpart (not executed in this sandbox — requires Spring Kafka / Resilience4j / Spring Cloud Function)
// 1. G1 &amp; G2 (application.yml): spring.datasource.hikari.maximum-pool-size=10
//    management.tracing.propagation.type=w3c
// 2. G2 (Resilience4j circuit breaker guarding synchronous East-West calls):
@CircuitBreaker(name = "kitService", fallbackMethod = "fallbackReserve")
public KitReserveReply callKitService(KitReserveRequest req) {
    return kitRestClient.post().uri("/internal/kits/reserve").body(req).retrieve().body(KitReserveReply.class);
}

// 3. G3 (Spring Kafka: 3 total attempts = 1 initial + 2 retries, DLQ, and transactional idempotency):
@RetryableTopic(
    attempts = "3", // 3 total processing attempts (1 initial + 2 retries), matching the demo
    backoff = @Backoff(delay = 500, multiplier = 2.0),
    dltTopicSuffix = ".dlq"
)
@KafkaListener(topics = "cmd.kit.reserve.v1", groupId = "kit-svc")
@Transactional // CRITICAL: processed_events insert and inventory update MUST share one DB transaction
public void onReserveKit(KitReserveCommand cmd) {
    if (!processedEventRepo.tryInsert(cmd.eventId(), "kit-svc")) {
        return; // atomic PK conflict -> idempotent skip
    }
    kitInventoryService.reserveOrCompensate(cmd); // if this throws, processed_events rolls back so retries can run
}

@DltHandler
public void onPoisonMessage(KitReserveCommand cmd) {
    dlqAuditService.recordPoison(cmd.eventId(), "labflow.registration.dlq.v1");
}

// 4. G4 (Spring Cloud Function splitting input/output object-storage prefixes):
@Bean
public Function&lt;CertUploadEvent, CertRenderedResult&gt; pdfCertFn(PdfRenderer renderer) {
    return evt -&gt; {
        if (!evt.key().startsWith("certs/raw/")) {
            throw new IllegalArgumentException("Reject non-raw prefix to prevent DoW loop");
        }
        String outKey = evt.key().replaceFirst("^certs/raw/", "certs/rendered/");
        return renderer.renderAndUpload(evt.key(), outKey);
    };
}</code></pre>

<h3>6. 🛠 Milestone 4: Choose your style, compute Architecture Quanta &amp; plan distributed evolution for your capstone</h3>
<p>Now apply all of Chapter 4 to the <strong>capstone topic you registered in Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a></strong> (following <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Milestone 1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Milestone 2</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Milestone 3</a>). The goal of Milestone 4 is <strong>NOT</strong> to force microservices onto a 4-student project — it is to prove with weighted scores, Architecture Quanta, and CI guardrails <em>which style fits today</em> AND <em>exactly what measurable triggers and safety nets are required before splitting anything tomorrow</em>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Weighted Scorecard (4.5)</span><span class="lz-v">Rank your top 3–4 quality attributes with honest, non-uniform weights (never all 5s) across Monolithic and Distributed styles using the Chapter 4 matrix.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Architecture Quanta (4.5)</span><span class="lz-v">Draw and compute both <code>staticQuanta</code> (shared DB groups) and <code>effectiveSyncQuanta</code> (synchronous RPC chains) for your current deployment so you never build a fake multi-container single quantum.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Targeted Distributed Seam (4.1–4.4)</span><span class="lz-v">Identify the ONE workload (if any) that genuinely justifies a second quantum — e.g. slow AI/PDF worker, flash-crowd single-owner grid, or sporadic serverless export — and justify why the rest stays in your Modular Monolith.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Evolution Guardrails (4.1–4.4)</span><span class="lz-v">Attach automated CI checks (pool budget, Expand-and-Contract, sync depth, HMAC/traceparent, idempotency/DLQ, DoW prefix split) so future extraction cannot rot into a Distributed Monolith.</span></div>
  <div class="lz-layer"><span class="lz-k">5. MADR 4.0 ADR + Trigger</span><span class="lz-v">Commit your capstone's Chapter 4 style &amp; quanta ADR (following <code>ADR-0029</code> below) with honest pros/cons, <code>When NOT to use</code>, and measurable <code>Revisit Triggers</code>.</span></div>
</div>

<p><strong>Worked hand-calculation of <code>staticQuanta</code> &amp; <code>effectiveSyncQuanta</code> (apply this 3-step method to your own capstone):</strong> Model each deployable container as one node with a <code>dbGroup</code> (database cluster it shares) and <code>syncDependsOn</code> (services it calls synchronously). Connect nodes sharing a <code>dbGroup</code> to count <code>staticQuanta</code>, then add <code>syncDependsOn</code> edges to count <code>effectiveSyncQuanta</code> (async queues in <code>asyncPublishesTo</code> do NOT merge quanta):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Example A (starter)</span><span class="lz-t">8 Services on 1 DB &rArr; 1 Quantum</span><span class="lz-d">All 8 nodes (<code>registration-svc</code> .. <code>audit-svc</code>) share <code>dbGroup="shared-pg"</code> plus sync chains (<code>registration -&gt; kit -&gt; quota -&gt; billing</code>). All 8 merge into 1 connected component: <code>staticQuanta = 1</code>, <code>effectiveSyncQuanta = 1</code> (Distributed Monolith).</span></div>
  <div class="lz-step"><span class="lz-k">Example B (solution)</span><span class="lz-t">Hybrid 2-Quanta &rArr; 2 Quanta</span><span class="lz-d">Node 1 (<code>labflow-core-monolith</code>, <code>dbGroup="pg-core"</code>, <code>syncDependsOn=[]</code>) hands work to Node 2 (<code>async-cert-ai-worker</code>, <code>dbGroup="worker-store"</code>, <code>syncDependsOn=[]</code>) via <code>asyncPublishesTo</code>. Two distinct DBs and zero sync edges yield <code>staticQuanta = 2</code>, <code>effectiveSyncQuanta = 2</code>.</span></div>
  <div class="lz-step"><span class="lz-k">What if?</span><span class="lz-t">Adding 1 Sync Call &rArr; Drops to 1</span><span class="lz-d">If <code>labflow-core-monolith</code> adds <code>syncDependsOn=["async-cert-ai-worker"]</code> (blocking HTTP call), <code>staticQuanta</code> stays <code>2</code> (separate DBs) but <code>effectiveSyncQuanta</code> immediately drops to <code>1</code> because a worker outage now stalls bookings.</span></div>
</div>

<p><strong>What Milestone 4 means for each suggested capstone topic (notice that every healthy 4-student capstone stays at 1–2 genuine quanta today while planning a clear evolution path):</strong></p>

<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Recommended MVP Quanta (4-student team)</th><th>Targeted Chapter 4 distributed pattern &amp; first future extraction trigger</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Default)</strong></td><td><strong>2 Quanta:</strong> Core Modular Monolith (<code>registration/courses/kits</code> on PostgreSQL) + Async PDF/AI Worker.</td><td>Mediator compensation for kit+quota; Partitioned Space Grid only if registration bursts exceed 500 writes/sec; Serverless PDF only with DB proxy + split prefixes.</td></tr>
    <tr><td><strong>2. CT-Ticket (Event Ticketing)</strong></td><td><strong>2 Quanta:</strong> Core Ticketing Modular Monolith + Async QR/Email Worker (or dedicated flash-sale queue).</td><td>Flash-sale seat drops are the textbook candidate for a <strong>Partitioned Single-Owner Space Grid (4.4)</strong> + Data Pump once seat contention saturates PostgreSQL row locks.</td></tr>
    <tr><td><strong>3. MediQueue (Clinic Booking)</strong></td><td><strong>1–2 Quanta:</strong> Core Clinic Modular Monolith (strict ACID for appointments &amp; medical records) + Async SMS/Lab-PDF Worker.</td><td>Keep appointments ACID inside one monolith; extract Reminder/HL7 ingestion via durable Broker + DLQ (4.3) so SMS gateway failures never block receptionists.</td></tr>
    <tr><td><strong>4. FreshRoute (Cold-Chain Delivery)</strong></td><td><strong>2 Quanta:</strong> Dispatch Modular Monolith + Event-Driven Telemetry/Alert Processor.</td><td>High-frequency truck temperature pings fit Broker EDA with partition-key ordering per <code>truckId</code> (4.3) and bounded DLQ, decoupled from dispatch CRUD.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (1-on-1 Tutoring)</strong></td><td><strong>1–2 Quanta:</strong> Core Booking &amp; Escrow Modular Monolith + Async Video-Recording / Invoice Serverless Job.</td><td>Never split <code>bookings</code> and <code>escrow</code> across separate DBs prematurely; use Mediator compensation (4.3) only if payouts move to an external settlement service.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td><strong>1–2 Quanta</strong> matched to your team size and VPS budget (prove via weighted scorecard).</td><td>Document which Chapter 4 style you intentionally reject today, which single async seam separates Quantum 2, and what measurable load/team trigger opens Phase 2.</td></tr>
  </tbody>
</table>

<p><strong>Ready-to-copy <code>ADR-0029</code> template (taken verbatim from <code>chay/swarch-4-6-lab/solution/docs/adr/20261206-labflow-distributed-evolution-and-quanta.md</code>):</strong></p>

<pre><code class="language-text">---
id: 20261206-labflow-distributed-evolution-and-quanta
status: accepted
date: 2026-12-06
topic: chapter4-distributed-architecture-and-quanta
related-adrs: ADR-0023, ADR-0024, ADR-0025, ADR-0026, ADR-0027, ADR-0028
---

# ADR-0029: Hybrid 2-Quanta Evolution Roadmap &amp; Distributed Safety Guardrails for LabFlow AI Semester Registration

## Context and Problem Statement
LabFlow AI is built by a 4-student FPTU capstone team running on a single 6 GB RAM VPS (Cloudflare -&gt; nginx -&gt; Docker Compose). During semester-opening registration campaigns, hundreds of students book the last lab slots and reserve STM32 kits concurrently while the system generates safety PDF certificates asynchronously. A rushed distributed prototype introduced shared-table writes, breaking column drops, 4-hop synchronous RPC chains, cyclic broker events, uncompensated kit leaks, replicated-grid overselling, unthrottled serverless DB connection bursts, and 8 services sharing one database (1 fake quantum). We need one binding architecture decision covering our current deployment shape and the strict safety guardrails required before extracting any future distributed service.

## Decision Drivers
* Keep day-to-day operational overhead sustainable for a 4-student team on 6 GB RAM (Conway's Law and bounded cognitive load).
* Preserve strong ACID consistency for semester slot bookings and kit loans while isolating slow AI/PDF certificate workloads from Cloudflare's ~100–125s HTTP timeout (HTTP 524).
* Guarantee zero overselling during registration bursts and zero leaked inventory on multi-step failures.
* Enforce automated CI fitness gates across both Node.js and Java 21 so future extraction toward Service-Based or Microservices never degenerates into a Distributed Monolith.

## Considered Options
* Option A: Big-Bang 8-Service Microservices on 6 GB RAM VPS sharing one PostgreSQL cluster
* Option B: Hybrid 2-Quanta Architecture (Modular Monolith Core + Isolated Async Worker for PDF/AI, plus strict Chapter 4 distributed guardrails for future extraction)
* Option C: Pure Service-Based (3 coarse services sharing PostgreSQL) + Partitioned In-Memory Space Grid + Serverless FaaS for all endpoints from Day 1

## Decision Outcome
Chosen option: "Option B: Hybrid 2-Quanta Architecture with Automated Chapter 4 Guardrails", because it achieves 2 genuine independent Architecture Quanta (&#96;staticQuanta = 2&#96;, &#96;effectiveSyncQuanta = 2&#96;) with high simplicity and ACID consistency for a 4-person squad, while encoding all Service-Based, Microservices, EDA, Space-Based, and Serverless guardrails into automated CI gates ahead of growth.

### Consequences
* Good, because the core registration monolith keeps ACID transactions simple and stays within 6 GB RAM, while heavy PDF certificate generation and AI reviews run asynchronously in a separate quantum without triggering Cloudflare 524 timeouts or OOM-killing booking APIs.
* Bad, because the team must maintain asynchronous status polling/notifications, idempotency keys (&#96;processed_events&#96;), DLQ inspection, and contract discipline across the queue boundary instead of one synchronous request-response call.

### Confirmation
Verified on every pull request by &#96;chay/swarch-4-6-lab/01-audit-distributed-gate.ts&#96;, &#96;chay/swarch-4-6-lab/02-lab4-verify.test.ts&#96;, &#96;chay/swarch-4-6-lab/04-run-distributed-lab4.ts&#96;, and &#96;chay/swarch-4-6-lab/03-JavaChapter4DistributedGate.java&#96;.

## Pros and Cons of the Options

### Option A: Big-Bang 8-Service Microservices on 6 GB RAM VPS sharing one PostgreSQL cluster
* Good, because each feature sits in its own repository/container with independent language choice on paper.
* Bad, because sharing one DB and chaining 4 synchronous hops collapses all 8 services into 1 fake quantum (&#96;staticQuanta = 1&#96;, &#96;effectiveSyncQuanta = 1&#96;), creating a Distributed Monolith that multiplies operational overhead and failure probability for a 4-student team.

### Option B: Hybrid 2-Quanta Architecture (Modular Monolith Core + Isolated Async Worker + CI Guardrails)
* Good, because 2 real quanta isolate heavy AI/PDF crashes from core bookings while preserving 1-command deployment, bounded RAM, and strong ACID transactions; automated CI checks keep Service-Based/EDA/Serverless evolution paths clean.
* Bad, because core modules still deploy together and share one primary PostgreSQL instance until traffic or team size justifies extracting a Service-Based or Microservices boundary.

### Option C: Pure Service-Based + Space-Based Grid + Serverless FaaS from Day 1
* Good, because partitioned in-memory grids absorb extreme flash-crowd bursts and FaaS scales to zero for sporadic workloads.
* Bad, because operating an in-memory Data Pump cluster, Expand-and-Contract shared-DB views, and cloud FaaS proxies from Day 1 exceeds the cognitive load and budget of a 4-student capstone project before real burst metrics exist.

## More Information

### Revisit Trigger
Note: the numeric thresholds below are illustrative pedagogical targets for LabFlow AI — teams must measure their own baseline before committing to production triggers. Revisit extracting &#96;registration-svc&#96; or &#96;kit-inventory-svc&#96; into Service-Based / Microservices (and adding a partitioned Space Grid for flash-crowd registration) when: (1) engineering headcount grows past 12–15 developers across 3+ autonomous squads, (2) sustained primary DB CPU/IOPS stays above 75% across two consecutive peak weeks even after indexing and PgBouncer tuning, or (3) concurrent registration bursts consistently exceed 500 writes/second causing lock contention on &#96;reg_slots&#96;.

### When NOT to use
Do not apply multi-service distributed coordination, Mediator sagas, Space-Based write-behind grids, or Serverless DB proxies to a small internal back-office CRUD app served by one team with low concurrency — stay inside a single clean Modular Monolith (Chapter 3) until real scaling or isolation triggers fire.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Milestone 4 as a mandate to split your capstone into 6 microservices for your CV.</strong> Real engineering postmortems warn loudly against premature distribution: <strong>Segment</strong> (2018, <em>Goodbye Microservices</em>) consolidated over a hundred destination microservices back into one service after operational maintenance suffocated the team; <strong>Shopify</strong> (2019, <em>Deconstructing the Monolith</em>) kept a disciplined Modular Monolith to protect developer productivity; and the <strong>Amazon Prime Video</strong> engineering team (2023) reported reducing infrastructure cost by over 90% for one specific audio/video monitoring service after moving it from distributed serverless steps into a single process (note: that figure applies to that specific monitoring workload, not a blanket rule against serverless or microservices). A thesis panel or Senior interviewer is far more impressed by a 2-quanta architecture defended with weighted scoring, Conway's Law, and measurable Revisit Triggers than by 6 half-broken containers sharing one database.</p></div>

<div class="callout ok">
  <p><strong>🎯 Milestone 4 — Done when &amp; Submission checklist:</strong></p>
  <ul>
    <li>Your repository has a clean commit or tag named <code>milestone-4</code> containing: (1) your weighted style scorecard (non-uniform weights), (2) a diagram + calculation of <code>staticQuanta</code> and <code>effectiveSyncQuanta</code>, (3) your Chapter 4 MADR 4.0 ADR (following <code>ADR-0029</code>) with honest <code>Good/Bad, because</code>, <code>When NOT to use</code>, and measurable <code>Revisit Triggers</code>, and (4) at least one automated CI fitness script guarding your chosen distributed boundary (or future extraction rules).</li>
    <li>You have run the Chapter 4 Lab auditor on your own <code>my-fix/</code> copy and verified <code>Summary: 6/6 gates passed</code>, <code>6 pass / 0 fail</code> in <code>node:test</code>, and <code>verdict=PASS violations=0</code> in Java 21.</li>
    <li><strong>Submit:</strong> repository URL + tag <code>milestone-4</code> + terminal screenshot showing <code>6/6 gates passed</code> and your capstone's Quantum summary.</li>
  </ul>
</div>

<h3>7. 🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch A — Add an Availability Multiplication check to Gate 2:</strong> Extend <code>01-audit-distributed-gate.ts</code> so that whenever a synchronous call chain has depth <code>N</code> with per-service availability <code>99.9%</code>, it computes <code>A^N</code> (assuming independent failures) and fails if composite chain availability drops below <code>99.7%</code>.</li>
  <li><strong>Stretch B — Simulate a two-phase Expand-and-Contract rollout on SQLite:</strong> Write a script proving that an old v1 reader querying <code>v_shared_semesters_v1.semester_code</code> and a new v2 writer updating <code>term_code</code> both succeed simultaneously without HTTP 500 during a rolling deploy.</li>
  <li><strong>Stretch C — Add a Cost-Inversion calculator to Gate 4:</strong> Extend <code>manifest/space-serverless.json</code> with monthly invocation counts for <code>pdf-cert-fn</code> and flag a warning whenever sustained 24/7 traffic makes Serverless FaaS more expensive than an always-on container on your VPS (see Lesson 4.4's back-of-the-envelope formula; deeper cloud pricing and compute choice will be covered in upcoming lessons <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-1-cay-quyet-dinh">Cloud Architecture 4.1</a> and <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-4-gia-may">Cloud Architecture 4.4</a>).</li>
</ul>

<h3>8. How teams do this at work &amp; what interviewers ask</h3>
<p><strong>How teams do this at work (FPT Software OJT, product startups, and enterprise migrations):</strong> Real production architectures almost never fit one textbook sticker. Most healthy backend systems evolve along a deliberate ladder: start with a Modular Monolith (1 quantum), spin off an isolated async worker for slow or bursty jobs like AI/PDF/video (2 genuine quanta), grow into Service-Based (4–12 coarse services with strict table ownership and PgBouncer pools) if multiple squads collide, and only move specific hot subdomains to Microservices, Event-Driven Mediators, Space Grids, or Serverless when real production telemetry crosses pre-agreed Revisit Triggers. In FPT Software outsourcing projects, bringing automated fitness gates (Node/Java CI checks for pool budgets, breaking shared DDL, sync depth, and idempotency) prevents late-stage integration disasters during client UAT.</p>

<p><strong>What interviewers will ask (3 levels):</strong></p>
<ol>
  <li><strong>Intern / OJT level:</strong> <em>"Our team already split the backend into 8 Docker containers, each with its own Express app, all connecting to one PostgreSQL database and calling each other synchronously over HTTP. Are we running Microservices?"</em>
    <br><strong>Sample answer:</strong> "No — that is a <strong>Distributed Monolith</strong> collapsing into 1 Architecture Quantum (<code>staticQuanta = 1, effectiveSyncQuanta = 1</code>). Because all 8 containers share one database and chain synchronous calls, a breaking schema change or one slow downstream service still knocks out the whole chain, while multiplying deployment and debugging overhead. For a small team, a Modular Monolith or a Hybrid 2-Quanta setup (core monolith + async worker) is faster and safer."
    <br><strong>Follow-up "why" question:</strong> "When IS sharing one database acceptable?" — In <strong>Service-Based Architecture (Lesson 4.1)</strong> with 4–12 coarse services, provided you enforce strict rules: one owning writer per table, Expand-and-Contract migrations, and a total connection pool budget capped below 80% of <code>max_connections</code> (often with PgBouncer).
    <br><strong>Common mistake:</strong> Claiming "yes, 8 Docker containers = Microservices" without checking data ownership, synchronous coupling, or team size.</li>
  <li><strong>Fresher / 1–2 years level:</strong> <em>"During a multi-step kit reservation workflow, step 1 reserves an STM32 kit and step 2 fails because the student has zero quota. How do you avoid leaking the kit — and what happens if the broker delivers the reserve command twice?"</em>
    <br><strong>Sample answer:</strong> "Across service boundaries we cannot use one local SQL <code>ROLLBACK</code>, so we coordinate the workflow with a <strong>Mediator</strong> (Lesson 4.3) that emits an explicit compensating command <code>cmd.kit.release.v1</code> when quota deduction fails, restoring kit stock to 3 (<code>leakedKits = 0</code>). To survive at-least-once redelivery, <code>kit-svc</code> records <code>(consumer_name, event_id)</code> inside a <code>processed_events</code> table with a composite PRIMARY KEY using atomic <code>INSERT OR IGNORE</code> (or <code>ON CONFLICT DO NOTHING</code> in PostgreSQL) before mutating inventory, turning duplicates into safe no-ops."
    <br><strong>Follow-up "why" question:</strong> "Why not just check <code>SELECT</code> first in application code before subtracting stock?" — Under concurrency, two simultaneous redeliveries can both pass the <code>SELECT</code> check before either writes; an atomic unique constraint / primary key at the database level closes that race completely.
    <br><strong>Common mistake:</strong> Relying on pure fire-and-forget Broker events with no compensation step, or checking idempotency only in an in-memory JavaScript <code>Set</code> that vanishes on restart.</li>
  <li><strong>Mid / Senior (3+ years) level:</strong> <em>"Our serverless PDF certificate generator works fine in staging, but during semester peak it triggers PostgreSQL <code>too many clients</code> errors and an unexpected cloud bill spike. How do you diagnose and fix both architecturally?"</em>
    <br><strong>Sample answer:</strong> "There are two classic Serverless architectural traps here (Lesson 4.4). First, connection storms happen because each concurrent Lambda/function instance opens its own DB pool (e.g. 25 bursts x 5 connections = 125 &gt; PostgreSQL's 100 ceiling); the fix is capping <code>reservedConcurrency</code>, routing traffic through a connection-multiplexing DB proxy (such as RDS Proxy or PgBouncer), and decoupling spikes behind a queue. Second, a sudden bill spike often indicates a <strong>Denial of Wallet (DoW)</strong> recursive trigger loop — where the function writes rendered PDFs back into the same bucket prefix (<code>certs/</code>) that triggers it — or Cost Inversion under sustained load; splitting prefixes (<code>certs/raw/</code> -&gt; <code>certs/rendered/</code>), adding idempotency + hard budget alerts, and moving sustained 24/7 workloads back to an always-on container eliminates both risks."
    <br><strong>Follow-up "why" question:</strong> "If you set <code>reservedConcurrency = 8</code>, what happens to the 9th concurrent invocation?" — It depends on the invocation mode: for a <strong>synchronous API call</strong> (e.g. via API Gateway), the 9th caller receives HTTP <code>429</code> throttling immediately; for an <strong>asynchronous event trigger</strong> (like <code>pdf-cert-fn</code> fired by object-storage uploads), Lambda does NOT return 429 — instead it throttles internally, delays/queues the event, and retries it, which is why you still need an explicit buffering queue (SQS/Redis) and a DLQ/on-failure destination to absorb spikes without dropping jobs.
    <br><strong>Common mistake:</strong> Simply bumping PostgreSQL <code>max_connections</code> to 2000 (which wastes RAM per backend process and degrades throughput under lock contention) instead of capping concurrency and using a proxy/queue.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Only inspect the reference solution below after attempting all 6 gates in your own <code>my-fix/</code> directory. First, look at how <code>solution/migrations/20261206_expand_semester_code.sql</code> replaces destructive DDL with Expand-and-Contract:</p>

<pre><code class="language-sql">-- File: chay/swarch-4-6-lab/solution/migrations/20261206_expand_semester_code.sql
-- FIXED (Gate 1): Expand-and-Contract phase 1 (backward-compatible)
-- Add new column and expose a versioned compatibility view while older services migrate.
ALTER TABLE shared_semesters ADD COLUMN term_code TEXT;
UPDATE shared_semesters SET term_code = semester_code WHERE term_code IS NULL;
CREATE VIEW IF NOT EXISTS v_shared_semesters_v1 AS
  SELECT id, COALESCE(term_code, semester_code) AS semester_code, term_code
  FROM shared_semesters;</code></pre>

<p>Second, look at the core runtime fix in <code>solution/src/runtime-policy.ts</code> — an in-process <code>Promise.all</code> concurrency simulation routing every booking for <code>LAB-A101-S1</code> through one per-partition serial queue on Processing Unit <code>PU-1</code> (preventing check-then-act interleaving across async awaits) before flushing via the Data Pump to SQLite:</p>

<pre><code class="language-typescript">// File: chay/swarch-4-6-lab/solution/src/runtime-policy.ts (excerpt)
export async function runSpaceSlotCampaign(
  db: DatabaseSync,
  slotId: string,
  initialSeats: number,
  students: string[],
): Promise&lt;SpaceReservationResult&gt; {
  const ownerPartition = 'PU-1';
  let remaining = initialSeats;
  const approved: string[] = [];
  const rejected: string[] = [];
  const dataPumpQueue: Array&lt;{ slotId: string; studentId: string; owner: string }&gt; = [];

  // Per-partition serial queue: prevents concurrent Promise.all requests on PU-1 from interleaving
  const partitionQueues = new Map&lt;string, Promise&lt;void&gt;&gt;();
  const enqueueOnPartition = (partition: string, task: () =&gt; Promise&lt;void&gt;): Promise&lt;void&gt; =&gt; {
    const prev = partitionQueues.get(partition) ?? Promise.resolve();
    const next = prev.then(task);
    partitionQueues.set(partition, next);
    return next;
  };

  await Promise.all(
    students.map((student) =&gt;
      enqueueOnPartition(ownerPartition, async () =&gt; {
        await new Promise((resolve) =&gt; setTimeout(resolve, 2));
        if (remaining &gt; 0) {
          remaining--;
          approved.push(&#96;&#36;{student}@&#36;{ownerPartition}:&#36;{slotId}&#96;);
          dataPumpQueue.push({ slotId, studentId: student, owner: ownerPartition });
        } else {
          rejected.push(&#96;&#36;{student}:SOLD_OUT&#96;);
        }
      }),
    ),
  );
  const insertStmt = db.prepare(
    &#96;INSERT OR IGNORE INTO space_bookings_durable (slot_id, student_id, owner_partition, flushed_batch) VALUES (?, ?, ?, ?)&#96;,
  );
  for (const item of dataPumpQueue) {
    insertStmt.run(item.slotId, item.studentId, item.owner, 1);
  }
  ...
}</code></pre>

<p>Now run all three live verification commands on <code>solution</code> (measured on the authoring machine: <strong>macOS arm64, Node v26.8.1</strong> — timings on your machine will vary):</p>

<pre><code class="language-bash"># 1. Run the live SQLite end-to-end walkthrough across all 5 lessons of Chapter 4
node --no-warnings chay/swarch-4-6-lab/04-run-distributed-lab4.ts</code></pre>

<div class="out">=== LabFlow Chapter 4 End-to-End Distributed &amp; Hybrid Walkthrough [solution] ===
[1. SPACE-GRID] slot=LAB-A101-S1 approved=[SE180101@PU-1:LAB-A101-S1] rejected=[SE180202:SOLD_OUT,SE180303:SOLD_OUT] collisions=0 oversoldBy=0 sqlitePersisted=1
[2. EAST-WEST] validHmac=true traceparent=00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01 forgedCheck=INVALID_SIGNATURE
[3. MEDIATOR-EDA] status=COMPENSATED kitStockAfter=3 leakedKits=0 duplicateIgnored=true dlqCount=1 healthyAfterPoison=true forgedStatus=403 auditHops=5
   hop#1 corr=corr-kit-2026-09 cause=evt-slot-res-01 id=evt-slot-res-01 channel=slot.reserved.v1 actor=registration-svc status=RECEIVED
   hop#2 corr=corr-kit-2026-09 cause=evt-slot-res-01 id=cmd-kit-res-01 channel=cmd.kit.reserve.v1 actor=kit-svc status=RESERVED
   hop#3 corr=corr-kit-2026-09 cause=cmd-kit-res-01 id=cmd-quota-ded-01 channel=cmd.quota.deduct.v1 actor=quota-svc status=FAILED_INSUFFICIENT_QUOTA
   hop#4 corr=corr-kit-2026-09 cause=cmd-quota-ded-01 id=cmd-kit-rel-01 channel=cmd.kit.release.v1 actor=kit-svc status=COMPENSATED
   hop#5 corr=corr-kit-2026-09 cause=evt-slot-res-01 id=evt-cert-healthy-02 channel=kit.booking.settled.v1 actor=certificate-worker status=DELIVERED
[4. SERVERLESS] fn=pdf-cert-fn prefix=certs/raw/-&gt;certs/rendered/ invocations=1 dowStatus=COMPLETED_NO_LOOP backendDbConns=16/100 rejected=0
[5. STYLE-QUANTUM] team=4 top1="Hybrid 2-Quanta (Modular + Async Worker)" score=96/120 top2="Modular Monolith (3.2)" score=94/120
[5. QUANTA] deployables=2 staticQuanta=2 effectiveSyncQuanta=2 worstAvail=99.5%
[5. GROWTH-PROFILE] team=40 top1="Microservices (4.2)" score=102/110 top2="Serverless FaaS (4.4)" score=95/110</div>

<pre><code class="language-bash"># 2. Re-run the 6-gate auditor on solution (or replace 'solution' with 'my-fix')
node --no-warnings chay/swarch-4-6-lab/01-audit-distributed-gate.ts solution</code></pre>

<div class="out">=== LabFlow Chapter 4 Distributed Architecture Audit [solution] ===
[PASS] G1_SERVICE_BASED_SHARED_DB_DISCIPLINE
[PASS] G2_MICROSERVICES_ANTI_DISTRIBUTED_MONOLITH
[PASS] G3_EDA_TOPOLOGY_COMPENSATION_AND_DLQ
[PASS] G4_SPACE_BASED_AND_SERVERLESS_GUARDS
[PASS] G5_STYLE_QUANTUM_AND_ADR0029
[PASS] G6_E2E_DISTRIBUTED_RUNTIME_VERIFICATION
Summary: 6/6 gates passed</div>

<pre><code class="language-bash"># 3. Execute the 6-test automated verification suite (use LAB_TARGET=my-fix for your own solution)
node --no-warnings --test chay/swarch-4-6-lab/02-lab4-verify.test.ts</code></pre>

<div class="out">✔ starter codebase fails all 6 Chapter 4 architecture gates (0/6) (28.597375ms)
✔ solution clears G1 (Service-Based shared-DB ownership, pool budget &amp; Expand-and-Contract) (10.986417ms)
✔ solution clears G2 (Microservices boundaries, traceparent, HMAC &amp; anti-distributed-monolith) (7.480292ms)
✔ solution clears G3 (EDA DAG, Mediator compensation, idempotency, DLQ &amp; event security) (8.880375ms)
✔ solution clears G4 (Partitioned Space Grid + Data Pump &amp; Serverless DoW/DB proxy guards) (8.12025ms)
✔ solution clears G5 (Style scoring, Quanta, ADR-0029) and G6 (Live SQLite runtime verification) (8.9035ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 166.486542</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Copy <code>chay/swarch-4-6-lab/starter/</code> to <code>chay/swarch-4-6-lab/my-fix/</code> and run <code>node --no-warnings chay/swarch-4-6-lab/01-audit-distributed-gate.ts my-fix</code> to confirm all 6 gates start RED (<code>0/6 gates passed</code>).</li>
    <li>Repair Gates G1–G5 inside <code>my-fix/manifest/*.json</code>, <code>my-fix/migrations/</code>, and <code>my-fix/docs/adr/20261206-labflow-distributed-evolution-and-quanta.md</code> without editing <code>01-audit-distributed-gate.ts</code>.</li>
    <li>Implement the runtime guards in <code>my-fix/src/runtime-policy.ts</code> (single-owner Space Grid + SQLite Data Pump, HMAC <code>403</code> check, atomic <code>processed_events</code> idempotency, Mediator compensation <code>cmd.kit.release.v1</code>, DLQ + healthy follow-up, and Serverless DoW/proxy cap).</li>
    <li>Verify your work with <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-4-6-lab/02-lab4-verify.test.ts</code> and run <code>03-JavaChapter4DistributedGate.java my-fix</code> with JDK 21 (Java checks static G1–G5; Node checks G1–G6).</li>
    <li>Create tag <code>milestone-4</code> in your own capstone repository with your weighted scorecard, Quantum calculation, and Chapter 4 MADR 4.0 ADR.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-audit-distributed-gate.ts my-fix</code> prints <code>Summary: 6/6 gates passed</code>, <code>02-lab4-verify.test.ts</code> reports <code>pass 6 / fail 0</code>, <code>03-JavaChapter4DistributedGate.java my-fix</code> prints <code>verdict=PASS violations=0</code>, and your capstone repo has tag <code>milestone-4</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Architecture Quantum</span><span class="v">An independently deployable artifact with high functional cohesion, high static coupling, and synchronous dynamic coupling — the true unit of architectural independence.</span></div>
  <div class="kv"><span class="k">Distributed Monolith</span><span class="v">An anti-pattern where multiple deployed services still share a database, domain libraries, or deep synchronous chains, paying distributed costs without independent deployability.</span></div>
  <div class="kv"><span class="k">Expand-and-Contract</span><span class="v">A backward-compatible shared-schema migration workflow that adds new columns/views first and drops legacy columns only after all services stop reading them.</span></div>
  <div class="kv"><span class="k">Saga (orchestration)</span><span class="v">A multi-service workflow coordinated by a central Mediator that runs local transactions step by step and triggers explicit compensating commands on failure (↪ details in Chapter 9: <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2 Designing Sagas</a>).</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">A producer-side pattern that writes domain changes and outbound events in the same local DB transaction to prevent dual-write loss before a relay publishes to the broker (↪ details in Chapter 9: <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3 Transactional Outbox &amp; Inbox</a>).</span></div>
  <div class="kv"><span class="k">Processing Unit (PU)</span><span class="v">A self-contained runtime node in Space-Based Architecture (such as <code>PU-1</code>) pairing application logic with an in-memory data partition to handle bursts in RAM without blocking on the primary DB.</span></div>
  <div class="kv"><span class="k">Data Pump</span><span class="v">An asynchronous write-behind component in Space-Based Architecture that drains committed in-memory updates from Processing Units and flushes them in batches to durable storage.</span></div>
  <div class="kv"><span class="k">Partitioned Single-Owner Grid</span><span class="v">A Space-Based layout that routes every write for a key to one owning Processing Unit to eliminate replication-lag overselling, flushing asynchronously via a Data Pump.</span></div>
  <div class="kv"><span class="k">Denial of Wallet (DoW)</span><span class="v">A serverless failure or attack pattern (such as overlapping storage input/output prefixes) that triggers runaway function invocations and unexpected cloud bills.</span></div>
  <div class="kv"><span class="k">East-West HMAC / Zero Trust</span><span class="v">Cryptographic verification of service-to-service headers (using constant-time comparison or mTLS) so internal networks never blindly trust forged role headers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 4's five distributed styles — Service-Based (4.1), Microservices (4.2), Event-Driven (4.3), Space-Based &amp; Serverless (4.4), and Weighted Style/Quantum selection (4.5) — all trade simplicity and local ACID transactions for isolation, scalability, or independent deployment.</li>
  <li>Multiple containers sharing one database or chained through deep synchronous calls collapse into 1 fake Architecture Quantum (a Distributed Monolith); verify both <code>staticQuanta</code> and <code>effectiveSyncQuanta</code> automatically in CI.</li>
  <li>Safe distributed workflows require explicit guardrails: single table ownership + pool budgets + Expand-and-Contract (Service-Based), W3C <code>traceparent</code> + East-West HMAC (Microservices), Mediator compensation + atomic <code>processed_events</code> + bounded retry/DLQ (EDA), and single-owner grids + Data Pump + concurrency/proxy/prefix guards (Space-Based &amp; Serverless).</li>
  <li>For a 4-student capstone on a 6 GB RAM VPS (like LabFlow AI and cuongthai.com), a <strong>Hybrid 2-Quanta</strong> design (Modular Monolith core + isolated async worker) backed by <code>ADR-0029</code> and measurable Revisit Triggers beats premature 8-service distribution.</li>
  <li>Next steps: test your mastery in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-7-quiz">Chapter 4 Quiz (4.7)</a>, then move into <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chapter 5 — Ports and Adapters (Hexagonal Architecture)</a> to harden the inside of each service/module; track your broader path on <a href="/roadmap/software-architect">Software Architect Roadmap</a> and <a href="/roadmap/backend">Backend Roadmap</a>.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices — Martin Fowler &amp; James Lewis (2014)</span><span class="lc-sub">Foundational definition of bounded services, decentralized data management, and operational prerequisites.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">What Do You Mean by "Event-Driven"? — Martin Fowler (2017)</span><span class="lc-sub">Clarifies the four distinct meanings of event-driven systems and why pure notification chains hide workflows.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub &amp; MADR)</span><span class="lc-sub">Official MADR templates and tooling used to structure ADR-0029 and your Milestone 4 decision record.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices Patterns — Chris Richardson</span><span class="lc-sub">Catalog of distributed data patterns (Database-per-Service, Saga compensation, Transactional Outbox) complementing Chapter 4 and Chapter 9.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Cloud Design Patterns</span><span class="lc-sub">Official reference for compensating transactions, throttling, circuit breakers, and asynchronous messaging patterns.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">First-hand engineering case study on how over-fragmented services created operational drag and why Segment consolidated them.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Real-world evidence for enforcing strong module boundaries inside a monolith before paying distributed network costs.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Scaling Up the Prime Video Monitoring Service — Prime Video Tech (2023)</span><span class="lc-sub">Official team post on consolidating one specific serverless/distributed audio-video monitoring workflow into a single process to cut cost and bottlenecks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.6 · Lab Chương 4 + Mốc dự án cuối khoá 4</span>
<h2>Chữa nguyên mẫu phân tán lỗi, kiểm chứng mọi chốt chặn Chương 4 bằng mã thật và chốt Quantum cho đề tài</h2>
<p class="lead">Chẻ một khối nguyên thành nhiều container không tự động biến hệ thống thành kiến trúc phân tán độc lập — làm vội sẽ đẻ ra một <strong>nguyên khối phân tán (Distributed Monolith)</strong> vừa chậm vừa tốn công vận hành. Trong bài lab này bạn tiếp quản một nguyên mẫu phân tán làm gấp cho <strong>LabFlow AI — Chiến dịch Mở cổng Đăng ký Lab Đầu Học Kỳ &amp; Sinh Chứng chỉ PDF Tự động</strong> đang trượt sạch cả sáu cổng kiến trúc Chương 4 (<strong>4 cụm lỗi cấu hình &amp; hành vi phân tán</strong> phủ trọn Service-Based, Microservices, Event-Driven và Space-Based/Serverless + <strong>1 tài liệu quyết định kiến trúc còn thiếu <code>ADR-0029</code></strong> + <strong>1 luồng kiểm chứng đầu-cuối chạy trên SQLite</strong>), biến cả sáu cổng từ ĐỎ thành XANH trên Node.js và OpenJDK 21, đồng thời bàn giao <strong>Mốc dự án 4</strong> cho đồ án của chính bạn.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 (Tổng quan kiểu kiến trúc)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 (Nhập môn kiến trúc hiện đại)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 (Monolith hay tách dịch vụ)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 (Connection pool &amp; PgBouncer)</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 (Bốn khuôn cache)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-8-4-khi-nao">AWS 8.4 (Khi nào serverless hợp)</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án một mình 5 vai 5.1 (Chọn kiến trúc có ADR)</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Truyền ngữ cảnh qua ranh giới)</a>. Bài này không giảng lại phần nền đó.</p></div>

<p>Thay vào đó, bài lab tổng hợp toàn bộ năm bài dạy Chương 4 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">4.1 Kiến trúc Dựa trên Dịch vụ</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2 Microservices</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">4.3 Kiến trúc Hướng sự kiện</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">4.4 Space-Based &amp; Serverless</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">4.5 Chọn phong cách &amp; Quantum kiến trúc</a>) ngay trên nền <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Mốc dự án 3 Kiến trúc Nguyên khối</a>, và hoàn thiện <strong>Mốc dự án 4</strong> cho kho Git đồ án của bạn.</p>

<h3>1. Bối cảnh công việc &amp; Đề bài (6 cổng Chương 4 cần vượt: 4 cụm lỗi phân tán + 1 ADR-0029 + 1 luồng chạy thật)</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng biến một căn-tin trường đại học đang đông khách thành cả một khu ẩm thực nhiều quầy vào sáng thứ Hai đầu kỳ. Nếu bạn thuê tám ki-ốt tách rời (tám container) nhưng cả tám ki-ốt đều chạy chung vào một tủ lạnh không khoá cửa, bắt một nhân viên chạy chuyền tay qua bốn ki-ốt nối đuôi nhau mới ra nổi một suất cơm, để hai quầy vé bán suất ăn cuối cùng bằng hai tấm bảng trắng cập nhật lệch nhịp nhau, rồi nối máy in hoá đơn thành vòng tròn khiến cứ in xong một tờ lại tự kích in thêm tờ nữa — bạn đã trả tiền thuê của tám toà nhà nhưng vẫn hứng trọn mọi rủi ro sập chùm của một căn bếp rối rắm. Chữa kiến trúc phân tán nghĩa là siết quyền sở hữu dữ liệu, đặt trần hàng đợi, thêm bước bù trừ rõ ràng, giao một chủ duy nhất xử lý đỉnh tải và chốt trung thực số lượng khối độc lập (<strong>Architecture Quantum — lượng tử kiến trúc</strong>) mà một đội nhỏ đủ sức nuôi.</p>

<p><strong>Phiếu việc của bạn (Sprint 4 — Cổng kiểm Tiến hoá Phân tán &amp; Quantum cho chiến dịch Mở cổng Đăng ký Lab &amp; Sinh Chứng chỉ PDF của LabFlow AI):</strong> Đầu mỗi học kỳ ở FPTU, hàng trăm sinh viên cùng đăng ký những suất phòng lab cuối cùng (<code>LAB-A101-S1</code>) và giữ bộ kit STM32 (<code>STM32-KIT-09</code>), trong khi bài thi an toàn hoàn tất sẽ kích hoạt tác vụ sinh chứng chỉ PDF rải rác (<code>pdf-cert-fn</code>). Một nguyên mẫu phân tán làm gấp vừa bị đẩy vào <code>chay/swarch-4-6-lab/starter/</code> với đủ các lỗi kinh điển: vi phạm kỷ luật CSDL dùng chung ở Service-Based, nguyên khối phân tán chuỗi gọi đồng bộ 4 chặng, topo Broker xoay vòng không có Mediator bù trừ hay hàng đợi thư chết (DLQ — <em>Dead-Letter Queue</em>), lưới Space-Based nhân bản trễ gây bán lố suất cuối ghép với hàm Serverless lặp vô hạn gây đốt tiền (DoW — <em>Denial of Wallet</em>), và bảng chấm trọng số toàn điểm 5 đòi đội 4 sinh viên chạy 8 microservice trên VPS 6 GB RAM. Tech Lead giao bạn sửa sạch từng cổng mà không nới lỏng bộ kiểm, chứng minh luồng chạy thật trên SQLite, viết <code>ADR-0029</code>, chạy xanh 6/6 ca <code>node:test</code> và kiểm tĩnh G1–G5 bằng OpenJDK 21.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1 (4.1)</span><span class="lz-t">Service-Based &amp; CSDL chung</span><span class="lz-d">Siết một chủ ghi duy nhất cho mỗi bảng, thay <code>DROP/RENAME COLUMN</code> trên <code>shared_*</code> bằng Mở-rộng-rồi-Thu-gọn (Expand-and-Contract), và giữ tổng pool <code>sum(replicas * poolMax) &lt;= 80</code> (80% của <code>pgMaxConnections=100</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2 (4.2)</span><span class="lz-t">Chặn Nguyên khối Phân tán</span><span class="lz-d">Cắt chiều sâu chuỗi gọi đồng bộ từ 4 xuống &lt;= 2, bỏ đọc chéo CSDL (<code>billing-svc</code> đọc <code>registration.sqlite</code>) và thư viện miền dùng chung <code>@labflow/shared-domain-entities</code>, bật W3C <code>traceparent</code> + HMAC nội bộ, kéo tỉ lệ triển khai dính chùm (lockstep) &lt;= 0,30.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3 (4.3)</span><span class="lz-t">EDA Mediator &amp; DLQ</span><span class="lz-d">Phá vòng lặp sự kiện vô hạn (<code>registration -&gt; kit -&gt; quota -&gt; registration</code>), thêm lệnh bù trừ của bộ điều phối (Saga điều phối / Mediator) <code>cmd.kit.release.v1</code>, bảng chống trùng nguyên tử <code>processed_events</code>, thử lại có trần (1..5; mẫu giải: <code>maxRetries=2</code> = tối đa 3 lần xử lý) + DLQ, kiểm quyền topic (ACL)/chữ ký HMAC và <code>correlationId</code>/<code>causationId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4 (4.4)</span><span class="lz-t">Lá chắn Space &amp; Serverless</span><span class="lz-d">Đổi lưới Space-Based từ nhân bản bất đồng bộ trễ sang <code>partitioned-single-owner</code> (mọi lượt ghi của một khoá đi về đúng một Processing Unit chủ, ví dụ <code>PU-1</code>) + <strong>Data Pump</strong> (bơm dữ liệu ghi sau xuống đĩa); đặt trần đồng thời <code>reservedConcurrency</code> + DB proxy (&lt;= 80 kết nối) cho <code>pdf-cert-fn</code> và tách tiền tố <code>certs/raw/</code> -&gt; <code>certs/rendered/</code> chặn vòng lặp DoW.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 5 (4.5)</span><span class="lz-t">Quantum &amp; ADR-0029</span><span class="lz-d">Bỏ trọng số toàn điểm 5, thay 8 dịch vụ dính 1 quantum giả bằng cấu trúc <strong>Lai 2-Quantum (Hybrid 2-Quanta)</strong> vừa sức 4 sinh viên trên VPS 6 GB (<code>staticQuanta=2</code>, <code>effectiveSyncQuanta=2</code>), và viết trọn vẹn <code>ADR-0029</code> chuẩn MADR 4.0.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 6 (E2E)</span><span class="lz-t">Chạy thật SQLite &amp; Java 21</span><span class="lz-d">Chạy chứng minh trực tiếp trên SQLite (mô phỏng chính sách đồng thời bằng <code>Promise.all</code> qua hàng đợi một chủ: 0 bán lố + Data Pump ghi đĩa, 403 chặn HMAC giả, 0 rò rỉ kit nhờ bù trừ, bỏ qua tin lặp an toàn, DLQ sau 3 lần xử lý + tin lành đi qua, 0 vòng lặp DoW/bão kết nối), qua 6/6 ca <code>node:test</code> và sạch lỗi tĩnh G1–G5 trên Java 21.</span></div>
</div>

<p><strong>Nếu… thì sao?</strong> Điều gì xảy ra nếu nhóm đẩy thẳng <code>starter/</code> lên production đúng sáng thứ Hai mở cổng đăng ký học kỳ? Thứ nhất, lệnh xoá thẳng cột <code>semester_code</code> trên <code>shared_semesters</code> làm sập ngay các bản chạy cũ đang đọc cột đó, trong khi tổng 129 kết nối pool đè sập trần 100 kết nối của PostgreSQL. Thứ hai, dưới kịch bản trễ nhân bản 15 ms (được Cổng 6 <em>mô phỏng chính sách</em> bằng <code>Promise.all</code> trong một tiến trình — không phải điều kiện tranh chấp mạng thật giữa nhiều máy chủ), hai yêu cầu đồng thời vào hai Processing Unit giữ bản sao RAM lệch nhịp đều duyệt suất cuối của <code>LAB-A101-S1</code> (bán lố 1 suất) mà SQLite không lưu được dòng bền bỉ nào. Thứ ba, khi sinh viên <code>SE180999</code> (còn 0 tín chỉ quota) bị từ chối ở bước kiểm quota, bộ <code>STM32-KIT-09</code> đã trừ trước đó không bao giờ được hoàn trả, lại gặp tin giao lặp trừ thêm phát nữa — làm rò rỉ 2 trên tổng 3 bộ kit. Thứ tư, mỗi chứng chỉ PDF ghi ngược vào chính thư mục <code>certs/</code> lại kích hoạt chính <code>pdf-cert-fn</code> chạy lặp vô hạn (đốt ví tiền cloud) đồng thời mở 125 kết nối thẳng vào PostgreSQL.</p>

<div class="note-ct"><p><strong>Nhắc lại từ thực tế vận hành cuongthai.com (3 sự cố sát trực tiếp Chương 4):</strong> Mọi lá chắn trong bài lab này đều bám sát những bài học thật đã ghi nhận trên <strong>cuongthai.com</strong> (Cloudflare &rarr; nginx &rarr; Docker Compose trên một <strong>VPS 6 GB RAM</strong>, Next.js + Express + PostgreSQL + Redis, ảnh Docker build ở máy nhà). Thứ nhất, hai luồng tự deploy khi push đua nhau ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong> đã khiến feed trả lỗi 500 (schema CSDL đi sau ảnh mới) và container backend chết <code>Exited (137)</code> kèm container mồ côi. Thứ hai, ngày <strong>18/08/2026</strong>, nhầm Dockerfile nền Alpine/musl với engine Prisma bản glibc khiến build xanh nhưng API chết <code>502</code> khoảng 7 phút — và ở một lần deploy khác cùng ngày, đĩa VPS tụt còn <code>1,8 GB</code> làm deploy chết vì <code>no space left on device</code>. Thứ ba, Cloudflare cắt request quá <strong>~100–125 giây</strong> (lỗi <code>524</code>), buộc việc AI chạy lâu rời khỏi HTTP đồng bộ sang chạy nền. Trải nghiệm thật đó giải thích vì sao LabFlow AI chọn <strong>Lai 2-Quantum</strong> thay vì ôm 8 microservice sớm trên VPS 6 GB RAM.</p></div>

<p><strong>Cách luồng Mediator bù trừ &amp; phòng thủ vận hành ở Cổng 3 + Cổng 6 (chính là một Saga điều phối — ↪ chi tiết ở Chương 9: <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2 Thiết kế Saga</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3 Transactional Outbox</a>):</strong> Theo dõi đúng 5 bước nhân–quả được ghi trong bảng <code>event_audit_log</code> của SQLite khi <code>SE180999</code> (0 tín chỉ quota) đặt bộ <code>STM32-KIT-09</code> kèm một lượt giao lặp sự kiện và một thông điệp độc:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sự kiện Giữ suất Lab</span><span class="lz-d"><code>registration-svc</code> phát <code>slot.reserved.v1</code> (<code>evt-slot-res-01</code>) mang mã tương quan <code>corr=corr-kit-2026-09</code> sau khi kiểm HMAC và W3C <code>traceparent</code>. <em>Cảnh báo ghi kép (dual write) phía producer:</em> cập nhật CSDL cục bộ rồi mới publish sự kiện lên broker là hai thao tác rời nhau (chết giữa chừng sẽ làm mất sự kiện), nên ngoài thực tế phải ghép thêm <strong>Transactional Outbox</strong> (↪ Chương 9, Bài 9.3).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giữ kit luỹ đẳng</span><span class="lz-d"><code>kit-booking-mediator</code> gửi lệnh <code>cmd.kit.reserve.v1</code> (<code>cmd-kit-res-01</code>); <code>kit-svc</code> chèn <code>(kit-svc, cmd-kit-res-01)</code> vào <code>processed_events</code> và trừ 1 bộ kit trong cùng một giao dịch CSDL. Bản giao lặp thứ hai đụng khoá chính (PK) và bị bỏ qua an toàn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phát hiện hết quota</span><span class="lz-d"><code>quota-svc</code> nhận <code>cmd.quota.deduct.v1</code> (<code>cause=cmd-kit-res-01</code>), thấy <code>remaining_credits=0</code> và ghi trạng thái <code>FAILED_INSUFFICIENT_QUOTA</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bù trừ tường minh</span><span class="lz-d">Mediator phát lệnh bù trừ <code>cmd.kit.release.v1</code> (<code>cause=cmd-quota-ded-01</code>); <code>kit-svc</code> cộng trả tồn kho về đúng <code>3</code> (<code>leakedKits=0</code>) và đánh dấu quy trình <code>COMPENSATED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Cô lập DLQ &amp; Tiếp tục</span><span class="lz-d">Thông điệp độc <code>evt-poison-malformed-404</code> thất bại sau tối đa 3 lần xử lý (1 lần đầu + 2 lần thử lại) rồi chuyển sang <code>dlq_events</code>, nhường đường cho sự kiện lành <code>kit.booking.settled.v1</code> (<code>evt-cert-healthy-02</code>) tới <code>certificate-worker</code> trơn tru.</span></div>
</div>

<p><strong>Yêu cầu đánh số (sáu đầu mục cần hoàn thành ở phần Lab):</strong></p>
<ol>
  <li><strong>Sửa Cổng 1 (<code>manifest/service-based.json</code> &amp; <code>migrations/*.sql</code>):</strong> Đảm bảo mỗi bảng chỉ có một dịch vụ duy nhất được ghi (bỏ quyền ghi <code>reg_slots</code> khỏi <code>kit-inventory-svc</code> và bỏ quyền ghi <code>shared_semesters</code> khỏi <code>certificate-svc</code>), điều chỉnh bản sao/pool để <code>sum(replicas * poolMax) &lt;= 80</code> (mẫu giải: 48 &lt;= 80 cho <code>pgMaxConnections = 100</code>), và thay tệp DDL xoá/đổi tên cột bằng migration Expand-and-Contract tương thích ngược kèm view phiên bản.</li>
  <li><strong>Sửa Cổng 2 (<code>manifest/microservices.json</code>):</strong> Rút chiều sâu chuỗi gọi đồng bộ từ 4 xuống &lt;= 2 (tách bước billing/quota khỏi gọi RPC nối đuôi), bỏ quyền đọc chéo <code>registration.sqlite</code> khỏi <code>billing-svc</code>, gỡ bỏ <code>@labflow/shared-domain-entities</code>, bật <code>propagatesTraceparent: true</code> và <code>verifiesInternalHmac: true</code> trên mọi dịch vụ, kéo <code>lockstepDeploymentRatio</code> xuống &lt;= 0,30 (mẫu giải: 0,20).</li>
  <li><strong>Sửa Cổng 3 (<code>manifest/eda-topology.json</code>):</strong> Cắt cạnh vòng lặp <code>quota-svc -&gt; registration-svc</code>, chuyển sang <code>hybrid-broker-mediator</code> có <code>hasMediatorCompensation: true</code> và <code>compensationCommand: "cmd.kit.release.v1"</code>, khai báo <code>idempotencyTable: "processed_events"</code>, cấu hình <code>dlqTopic</code> + <code>maxRetries: 2</code> (tối đa 3 lần xử lý = 1 lần đầu + 2 lần thử lại), đồng thời bật đủ <code>enforcesTopicAcl</code>, <code>enforcesEventSignature</code> và <code>requiresCorrelationAndCausation</code>.</li>
  <li><strong>Sửa Cổng 4 (<code>manifest/space-serverless.json</code>):</strong> Đổi <code>spaceGrid.mode</code> sang <code>partitioned-single-owner</code> (<code>replicationLagMs: 0</code>) kèm <code>dataPumpEnabled: true</code> và <code>durableTarget: "space_bookings_durable"</code>; cấu hình <code>pdf-cert-fn</code> với <code>reservedConcurrency: 8</code>, <code>usesDbProxy: true</code>, <code>proxyMaxBackendConns: 16</code> (&lt;= 80), và tách tiền tố <code>certs/raw/</code> -&gt; <code>certs/rendered/</code>.</li>
  <li><strong>Sửa Cổng 5 (<code>manifest/style-decision.json</code> &amp; <code>docs/adr/20261206-labflow-distributed-evolution-and-quanta.md</code>):</strong> Thay bộ trọng số toàn 5 bằng mức ưu tiên phân hoá đúng cho LabFlow AI (ví dụ: đơn giản 5, nhất quán ACID 5, triển khai 4, mô-đun hoá 4, co giãn 3, chịu lỗi 3), thay cấu trúc 8 dịch vụ dồn 1 CSDL bằng <strong>Lai 2-Quantum</strong> (<code>labflow-core-monolith</code> + <code>async-cert-ai-worker</code> khác kho dữ liệu và giao tiếp bất đồng bộ để đạt <code>staticQuanta = 2</code>, <code>effectiveSyncQuanta = 2</code>), và viết hoàn chỉnh <strong>ADR-0029</strong> theo chuẩn MADR 4.0.</li>
  <li><strong>Sửa Cổng 6 (<code>src/runtime-policy.ts</code> &amp; Kiểm chứng E2E / Java 21):</strong> Cài đặt mô phỏng chính sách đồng thời <code>Promise.all</code> qua hàng đợi phân mảnh một chủ sở hữu + bơm Data Pump xuống SQLite, kiểm HMAC hằng thời gian trả <code>403</code> cho header giả, chống trùng nguyên tử <code>INSERT OR IGNORE</code> vào <code>processed_events</code> trong cùng giao dịch trừ kho, bù trừ Mediator trả tồn kho về 3, đẩy thông điệp độc vào DLQ sau tối đa 3 lần xử lý (1 lần đầu + 2 lần thử lại) mà không chặn sự kiện lành, và lá chắn DoW/proxy Serverless; sau đó chạy xanh 6/6 cổng ở <code>01-audit-distributed-gate.ts</code>, 6/6 test ở <code>02-lab4-verify.test.ts</code>, luồng thật ở <code>04-run-distributed-lab4.ts</code> và 0 lỗi tĩnh G1–G5 trên <code>03-JavaChapter4DistributedGate.java</code>.</li>
</ol>

<h3>2. Mã khởi đầu lỗi — chạy kiểm toán để thấy cả sáu cổng Chương 4 báo ĐỎ</h3>
<p>Hãy xem cấu trúc thư mục <code>chay/swarch-4-6-lab/</code>. Đặt bản lỗi <code>starter/</code> cạnh bản mẫu <code>solution/</code> giúp bạn sao chép <code>starter/</code> sang <code>my-fix/</code> để tự sửa độc lập và đối chiếu bằng đúng bộ cổng kiểm tự động trên Node.js lẫn Java 21.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/starter/</code></div><div class="lz-nsub">Nguyên mẫu phân tán Chương 4 chứa lỗi: 5 tệp manifest + migration SQL phá vỡ + <code>src/runtime-policy.ts</code> lỗi + thiếu <code>ADR-0029</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/lib/types.ts</code></div><div class="lz-nsub">Kiểu TypeScript dùng chung, ký/kiểm HMAC-SHA256 (<code>crypto.timingSafeEqual</code>), hàm tạo lược đồ SQLite, bộ đếm Quantum <code>countConnectedComponents</code> và bộ chấm điểm phong cách có trọng số.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/01-audit-distributed-gate.ts</code></div><div class="lz-nsub">Công cụ kiểm toán CLI 6 cổng không phụ thuộc thư viện ngoài: quét tĩnh manifest, migration SQL, cấu trúc ADR-0029 và chạy thăm dò runtime trực tiếp trên SQLite.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/04-run-distributed-lab4.ts</code> &amp; <code>02-lab4-verify.test.ts</code></div><div class="lz-nsub">Kịch bản chạy đầu-cuối sống động trên SQLite kèm bộ 6 bài test <code>node:test</code> xác nhận <code>starter</code> trượt 0/6 và thư mục <code>LAB_TARGET</code> của bạn đạt 6/6.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-4-6-lab/03-JavaChapter4DistributedGate.java</code></div><div class="lz-nsub">Bộ kiểm tĩnh tệp đơn chạy trực tiếp bằng OpenJDK 21 (dùng <code>record</code> và biểu thức <code>switch</code> Java 14+) quét Cổng G1–G5 trên <code>starter</code>, <code>solution</code> hoặc <code>my-fix</code> (Cổng G6 chạy sống ở Node.js).</div></div></div>
</div>

<p>Lưu ý về phiên bản Node.js: toàn bộ kết quả dưới đây được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1</strong> — thời gian trên máy bạn sẽ khác). Trên máy bạn dùng Node 22 LTS, chạy thẳng tệp <code>.ts</code> mặc định từ bản Node 22.18+ / 23.6+ (bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>), còn <code>node:sqlite</code> chạy không cần cờ từ Node 22.13+ / 23.4+. Chạy kiểm toán trên <code>starter</code> ngay bây giờ:</p>

<pre><code class="language-bash"># Chạy bộ kiểm toán 6 cổng Kiến trúc Phân tán Chương 4 trên thư mục starter/
node --no-warnings chay/swarch-4-6-lab/01-audit-distributed-gate.ts starter</code></pre>

<div class="out">=== LabFlow Chapter 4 Distributed Architecture Audit [starter] ===
[FAIL] G1_SERVICE_BASED_SHARED_DB_DISCIPLINE
  - UNAUTHORIZED_SHARED_TABLE_WRITE: kit-inventory-svc writes to "reg_slots" owned by registration-svc
  - UNAUTHORIZED_SHARED_TABLE_WRITE: certificate-svc writes to "shared_semesters" owned by registration-svc
  - POOL_BUDGET_OVERCOMMIT: sum(replicas*poolMax)=129 exceeds 80 (80% of pgMaxConnections=100)
  - BREAKING_SHARED_MIGRATION: 20261206_drop_semester_code.sql runs destructive DROP/RENAME on shared_* table without Expand-and-Contract
[FAIL] G2_MICROSERVICES_ANTI_DISTRIBUTED_MONOLITH
  - SYNC_CHAIN_TOO_DEEP: max synchronous hop depth is 4 (limit &lt;= 2)
  - LOCKSTEP_DEPLOY_RISK: lockstepDeploymentRatio=0.75 exceeds limit 0.3
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: edge-gateway does not verify East-West HMAC signature
  - SHARED_DOMAIN_LIBRARY: registration-svc depends on coupled domain lib @labflow/shared-domain-entities
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: registration-svc does not verify East-West HMAC signature
  - SHARED_DOMAIN_LIBRARY: kit-svc depends on coupled domain lib @labflow/shared-domain-entities
  - MISSING_TRACEPARENT_PROPAGATION: kit-svc drops W3C traceparent header
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: kit-svc does not verify East-West HMAC signature
  - MISSING_TRACEPARENT_PROPAGATION: quota-svc drops W3C traceparent header
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: quota-svc does not verify East-West HMAC signature
  - CROSS_SERVICE_DB_ACCESS: billing-svc reads foreign DB "registration.sqlite" (owns "billing.sqlite")
  - MISSING_TRACEPARENT_PROPAGATION: billing-svc drops W3C traceparent header
  - UNSIGNED_INTERNAL_CALL_ACCEPTED: billing-svc does not verify East-West HMAC signature
[FAIL] G3_EDA_TOPOLOGY_COMPENSATION_AND_DLQ
  - EVENT_TOPOLOGY_CYCLE: infinite broker loop detected (registration-svc -&gt; kit-svc -&gt; quota-svc -&gt; registration-svc)
  - UNCOMPENSATED_PARTIAL_FAILURE: multi-step kit workflow lacks Mediator compensation command
  - MISSING_IDEMPOTENCY_GUARD: no durable idempotency table (processed_events) configured
  - MISSING_DLQ_AND_RETRY_CAP: dlqTopic="none" maxRetries=0 (need DLQ + bounded 1..5 retries)
  - MISSING_EVENT_SECURITY: topic ACL and HMAC event signature must both be enforced
  - MISSING_CAUSATION_TRACE: events must carry both correlationId and causationId
[FAIL] G4_SPACE_BASED_AND_SERVERLESS_GUARDS
  - SPACE_GRID_OVERSOLD_RISK: mode="replicated-async" lagMs=15 causes data collision on last lab slot
  - MISSING_DATA_PUMP: Space Grid has no asynchronous Data Pump writing back to durable storage
  - SERVERLESS_DB_CONNECTION_STORM: pdf-cert-fn opens 125 backend conns (safe cap &lt;= 80, proxy=false, reservedConcurrency=null)
  - DOW_RECURSIVE_TRIGGER_LOOP: inputPrefix="certs/" overlaps outputPrefix="certs/" causing Denial-of-Wallet loop
[FAIL] G5_STYLE_QUANTUM_AND_ADR0029
  - ALL_FIVE_WEIGHTS_ANTI_PATTERN: every architecture characteristic weight is 5 (no real trade-off prioritization)
  - CONWAY_SMALL_TEAM_OVERLOAD: teamSize=4 on 6GB VPS assigned 8 deployable services (limit &lt;= 4 for small squad)
  - FAKE_QUANTUM_COLLAPSE: 8 deployables collapsed into staticQuanta=1, effectiveSyncQuanta=1
  - MISSING_ADR_0029: docs/adr/20261206-labflow-distributed-evolution-and-quanta.md not found
[FAIL] G6_E2E_DISTRIBUTED_RUNTIME_VERIFICATION
  - RUNTIME_SPACE_OVERSOLD: approved=2 for 1 seat (oversoldBy=1)
  - RUNTIME_DATA_PUMP_MISSING: persistedToSqlite=0 (expected 1)
  - RUNTIME_HMAC_BYPASS: forged admin header returned status=200 (expected 403)
  - RUNTIME_KIT_LEAK: status=LEAKED_PARTIAL_FAILURE kitStockAfter=1 leakedKits=2
  - RUNTIME_DUPLICATE_APPLIED: duplicate event was not ignored idempotently
  - RUNTIME_DLQ_BROKEN: dlqCount=0 healthyAfterPoison=false
  - RUNTIME_DOW_LOOP: dowStatus=BLOCKED_RECURSION_LOOP invocations=5
  - RUNTIME_SERVERLESS_DB_STORM: backendDbConnsUsed=100 rejectedTooManyClients=25
Summary: 0/6 gates passed</div>

<p>Nhìn kỹ hai tệp mẫu lỗi trong <code>starter/</code> để thấy các đường tắt trông vô hại lại phá hệ phân tán nhanh cỡ nào. Đầu tiên, tệp <code>starter/migrations/20261206_drop_semester_code.sql</code> chạy DDL phá huỷ trực tiếp lên bảng dùng chung trong khi các dịch vụ khác vẫn đang chạy:</p>

<pre><code class="language-sql">-- Tệp: chay/swarch-4-6-lab/starter/migrations/20261206_drop_semester_code.sql
-- LỖI (Cổng 1): Xoá/đổi tên trực tiếp cột trên bảng dùng chung
-- trong khi bản cũ của kit-inventory-svc và certificate-svc vẫn đang truy vấn.
ALTER TABLE shared_semesters DROP COLUMN semester_code;
ALTER TABLE shared_lab_rooms RENAME COLUMN room_code TO lab_room_id;</code></pre>

<p>Thứ hai, tệp <code>starter/src/runtime-policy.ts</code> gom liền ba lỗi runtime kinh điển — tin thẳng header <code>x-internal-role: admin</code> không chữ ký, trừ tồn kho kit khi sinh viên không đủ quota mà không bù trừ, và trừ trùng lần thứ hai khi broker giao lặp:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-4-6-lab/starter/src/runtime-policy.ts (trích đoạn)
export function runMediatorKitWorkflow(
  db: DatabaseSync,
  forgedHeaders: InternalAuthHeaders,
): MediatorRunResult {
  // LỖI: tin mù quáng x-internal-role mà không kiểm chữ ký HMAC
  const forgedHeaderStatus = forgedHeaders['x-internal-role'] === 'admin' ? 200 : 403;

  // LỖI: trừ kit cho SE180999 (0 tín chỉ quota) nhưng không bù trừ khi lỗi
  db.prepare(&#96;UPDATE kit_inventory SET available_qty = available_qty - 1 WHERE kit_code = ?&#96;).run('STM32-KIT-09');
  // LỖI: tin giao lặp làm trừ tồn kho thêm lần nữa!
  db.prepare(&#96;UPDATE kit_inventory SET available_qty = available_qty - 1 WHERE kit_code = ?&#96;).run('STM32-KIT-09');
  ...
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nới lỏng bộ kiểm toán hoặc tự phong "Microservices" cho 8 container dùng chung 1 CSDL.</strong> Tuyệt đối không sửa <code>01-audit-distributed-gate.ts</code> để tăng <code>maxAllowedSyncDepth</code> lên 4, cho phép trọng số toàn 5, hay tắt kiểm HMAC với lý do "dịch vụ chạy chung trong một mạng Docker nội bộ". Ngay trong mạng riêng, chỉ một endpoint dính SSRF là header nội bộ không chữ ký trở thành chìa khoá chiếm toàn cụm; còn 8 container dùng chung 1 PostgreSQL và gọi đồng bộ nối đuôi nhau vẫn sụp về đúng <code>staticQuanta = 1, effectiveSyncQuanta = 1</code> — bạn trả thuế vận hành của 8 dịch vụ nhưng chỉ nhận khả năng cô lập lỗi của đúng 1 khối.</p></div>

<h3>3. Gợi ý 3 bậc — chỉ mở bậc tiếp theo khi thật sự bị kẹt</h3>
<p>Hãy sao chép <code>starter/</code> thành <code>my-fix/</code> và tự sửa trước. Chỉ đọc Bậc 1 khi kẹt hướng, rồi mới xem Bậc 2 và Bậc 3 cho đúng cổng còn đỏ.</p>

<div class="callout ok">
  <p><strong>💡 Gợi ý Bậc 1 (Hướng tư duy — bài nào của Chương 4 giải quyết cổng nào):</strong></p>
  <ul>
    <li><strong>Cổng 1:</strong> Xem lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a> — một chủ ghi cho mỗi bảng, Mở-rộng-rồi-Thu-gọn (thêm cột mới + view tương thích, không DROP/RENAME trực tiếp), và ngân sách kết nối <code>sum(replicas * poolMax) &lt;= 80%</code> của <code>pgMaxConnections</code>.</li>
    <li><strong>Cổng 2:</strong> Xem lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a> — mỗi dịch vụ sở hữu CSDL riêng, cấm thư viện entity miền dùng chung, chiều sâu gọi đồng bộ &lt;= 2, chuyển tiếp W3C <code>traceparent</code>, xác thực HMAC nội bộ và triển khai độc lập.</li>
    <li><strong>Cổng 3:</strong> Xem lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3</a> — cắt vòng lặp Broker, đưa Mediator phát lệnh bù trừ tường minh, chống trùng bằng khoá chính bảng <code>processed_events</code>, thử lại có trần + DLQ, kiểm ACL/chữ ký và cặp <code>correlationId</code>/<code>causationId</code>.</li>
    <li><strong>Cổng 4 &amp; Cổng 5:</strong> Xem lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Bài 4.4</a> (lưới phân mảnh một chủ + Data Pump; <code>reservedConcurrency</code> + DB proxy + tách tiền tố lưu trữ) và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a> (trọng số phân hoá, Lai 2-Quantum vừa sức đội nhỏ, <code>ADR-0029</code> chuẩn MADR 4.0).</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 2 (Hợp đồng &amp; ngưỡng chính xác mà bộ kiểm toán đối chiếu):</strong></p>
  <ul>
    <li><strong>Cổng 1 (<code>service-based.json</code>):</strong> Giao <code>shared_semesters</code> và <code>shared_lab_rooms</code> cho riêng <code>registration-svc</code>; không cho <code>kit-inventory-svc</code> hay <code>certificate-svc</code> ghi vào bảng của dịch vụ khác. Tổng pool phải <code>&lt;= 80</code> (ví dụ <code>2*10 + 2*8 + 2*6 = 48</code>). Thay tệp <code>20261206_drop_semester_code.sql</code> bằng migration <code>ADD COLUMN</code> + <code>CREATE VIEW</code>.</li>
    <li><strong>Cổng 2 (<code>microservices.json</code>):</strong> Giữ chuỗi đồng bộ tối đa 2 bước <code>edge-gateway -&gt; registration-svc -&gt; kit-svc</code> và để rỗng <code>syncCallsTo</code> ở <code>kit-svc</code>, <code>quota-svc</code>; bỏ <code>registration.sqlite</code> khỏi <code>billing-svc.readsDbFiles</code>; để rỗng <code>sharedDomainLibs</code>; đặt <code>propagatesTraceparent: true</code> và <code>verifiesInternalHmac: true</code> cho toàn bộ dịch vụ; hạ <code>lockstepDeploymentRatio</code> xuống <code>0.2</code>.</li>
    <li><strong>Cổng 3 (<code>eda-topology.json</code>):</strong> Đặt <code>pattern: "hybrid-broker-mediator"</code>, <code>hasMediatorCompensation: true</code>, <code>compensationCommand: "cmd.kit.release.v1"</code>, <code>idempotencyTable: "processed_events"</code>, <code>dlqTopic: "labflow.registration.dlq.v1"</code>, <code>maxRetries: 2</code> (1 lần đầu + 2 lần thử lại = tối đa 3 lần xử lý), bật cả ba cờ bảo mật/truy vết về <code>true</code>, và vẽ các cạnh đi ra từ <code>kit-booking-mediator</code> thành đồ thị không chu trình (DAG).</li>
    <li><strong>Cổng 4 (<code>space-serverless.json</code>):</strong> Đặt <code>mode: "partitioned-single-owner"</code>, <code>replicationLagMs: 0</code>, <code>dataPumpEnabled: true</code>, <code>durableTarget: "space_bookings_durable"</code>; <code>reservedConcurrency: 8</code>, <code>usesDbProxy: true</code>, <code>proxyMaxBackendConns: 16</code>, <code>inputPrefix: "certs/raw/"</code>, <code>outputPrefix: "certs/rendered/"</code>.</li>
    <li><strong>Cổng 5 (<code>style-decision.json</code> + ADR):</strong> Phân hoá trọng số (không để toàn 5), khai báo 2 nút thuộc 2 <code>dbGroup</code> khác nhau với <code>syncDependsOn: []</code> và nối nhau bất đồng bộ qua <code>asyncPublishesTo</code> — trong đó <code>dbGroup</code> là tên cụm CSDL mà các dịch vụ dùng chung (cùng <code>dbGroup</code> sẽ bị gộp chung 1 <code>staticQuanta</code>), còn <code>syncDependsOn</code> là danh sách dịch vụ mà nút này gọi đồng bộ chờ kết quả (có cạnh <code>syncDependsOn</code> sẽ gộp chung <code>effectiveSyncQuanta</code>, khác với <code>asyncPublishesTo</code> đi qua hàng đợi nên không gộp Quantum) — rồi tạo tệp <code>docs/adr/20261206-labflow-distributed-evolution-and-quanta.md</code> đủ 8 đề mục MADR bắt buộc và tối thiểu 3 khối <code>### Option ...</code>.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>💡 Gợi ý Bậc 3 (Danh sách kiểm từng hàm trong <code>src/runtime-policy.ts</code> — Cổng 6):</strong></p>
  <ol>
    <li>Trong <code>async runSpaceSlotCampaign()</code> (mô phỏng chính sách &amp; đồng thời trong một tiến trình), bắn đồng thời các yêu cầu qua <code>Promise.all</code> vào một hàng đợi tuần tự theo phân mảnh thuộc đúng một Processing Unit chủ (<code>PU-1</code>) kiểm <code>remaining &gt; 0</code>, xếp người trúng suất vào mảng Data Pump và ghi bền bỉ bằng <code>INSERT OR IGNORE INTO space_bookings_durable</code> để đạt <code>oversoldBy === 0</code> và <code>persistedToSqlite === 1</code>.</li>
    <li>Trong <code>runMediatorKitWorkflow()</code>, gọi <code>verifyInternalHeaders(forgedHeaders)</code> từ <code>../../lib/types.ts</code> để chặn header giả bằng <code>403</code>; bọc lệnh <code>INSERT OR IGNORE INTO processed_events (consumer_name, event_id, processed_at)</code> và lệnh cập nhật kho kit trong cùng một giao dịch SQLite (<code>BEGIN/COMMIT/ROLLBACK</code>) chỉ trừ khi <code>changes === 1</code>; khi <code>SE180999</code> có <code>remaining_credits &lt; 1</code>, phát lệnh bù trừ <code>cmd.kit.release.v1</code> cộng tồn kho lại đúng <code>3</code>; ghi thông điệp độc vào <code>dlq_events</code> sau tối đa 3 lần xử lý (1 lần đầu + 2 lần thử lại) rồi xử lý tiếp <code>evt-cert-healthy-02</code>.</li>
    <li>Trong <code>runServerlessCertificateGuard()</code>, kiểm tra trùng lặp tiền tố (<code>inputPrefix === outputPrefix || outputPrefix.startsWith(inputPrefix)</code>) và tính <code>backendDbConnsUsed = Math.min(Math.min(burstInvocations, reservedConcurrency) * poolPerInstance, proxyMaxBackendConns)</code>.</li>
  </ol>
</div>

<p><strong>Góc kẻ xấu &amp; sự cố (khi ranh giới phân tán hỏng biến thành lỗ hổng bảo mật và đốt tiền):</strong></p>
<ul>
  <li><strong>Giả mạo lưu lượng nội bộ (East-West Spoofing — Cổng 2):</strong> Trong <code>starter/</code>, các dịch vụ nội bộ tin mù quáng header <code>x-internal-role: admin</code> không hề kiểm chữ ký. Chỉ cần một lỗ hổng SSRF (giả mạo yêu cầu phía máy chủ) hoặc một container phụ bị chiếm quyền trong mạng nội bộ là kẻ xấu giả lệnh admin gọi thẳng vào <code>kit-svc</code> hay <code>quota-svc</code>. Ký header nội bộ bằng HMAC-SHA256 (so sánh hằng thời gian <code>crypto.timingSafeEqual</code>) hoặc dùng mTLS sẽ bịt chặt lỗ hổng này.</li>
  <li><strong>Giả mạo topic &amp; đánh sập bằng thông điệp độc (Poison Pill DoS — Cổng 3):</strong> Thiếu ACL theo topic, thiếu chữ ký sự kiện, thiếu giới hạn số lần thử lại và thiếu DLQ khiến chỉ một gói tin hỏng cấu trúc cũng đủ làm consumer chết lặp vô tận và chặn đứng hàng đợi sinh viên phía sau.</li>
  <li><strong>Tấn công Đốt ví (Denial of Wallet — DoW) &amp; vắt kiệt kết nối CSDL (Cổng 4):</strong> Ghi tệp PDF đầu ra về đúng tiền tố kho đối tượng kích hoạt <code>pdf-cert-fn</code> tạo vòng lặp đệ quy tăng hoá đơn cloud theo cấp số nhân, còn thả lỏng đồng thời không qua DB proxy giúp kẻ tấn công bơm vài chục yêu cầu giá rẻ là làm đầy trần <code>max_connections</code> của PostgreSQL.</li>
</ul>

<h3>4. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm trung thực thư mục <code>my-fix/</code> và kho Git Mốc dự án 4 của bạn theo thang 10 điểm dưới đây:</p>

<table>
  <thead>
    <tr><th>Cổng / Tiêu chí</th><th>Điểm tối đa</th><th>Đạt trọn điểm</th><th>Đạt một phần</th><th>0 điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cổng 1 — Kỷ luật CSDL chung Service-Based (4.1)</strong></td><td>1,5</td><td>Một chủ ghi mỗi bảng, tổng pool &lt;= 80, migration Expand-and-Contract không DROP/RENAME trực tiếp.</td><td>Sửa được pool nhưng còn ghi chéo bảng hoặc DDL phá vỡ.</td><td>Vẫn trượt Cổng 1 hoặc sửa ngưỡng của bộ kiểm.</td></tr>
    <tr><td><strong>Cổng 2 — Chống Nguyên khối Phân tán Microservices (4.2)</strong></td><td>2,0</td><td>Chiều sâu đồng bộ &lt;= 2, tách CSDL riêng, bỏ shared domain lib, bật W3C <code>traceparent</code> + HMAC, lockstep &lt;= 0,30.</td><td>Sửa được chiều sâu &amp; CSDL nhưng quên traceparent hoặc HMAC.</td><td>Vẫn giữ chuỗi 4 chặng Nguyên khối Phân tán.</td></tr>
    <tr><td><strong>Cổng 3 — EDA Mediator, Luỹ đẳng &amp; DLQ (4.3)</strong></td><td>2,0</td><td>DAG không vòng lặp, bù trừ Mediator trả tồn kho (<code>leakedKits=0</code>), khoá chính <code>processed_events</code> cùng giao dịch trừ kho, DLQ + tối đa 3 lần xử lý (1 lần đầu + 2 lần thử lại), ACL/HMAC + nhật ký nhân–quả.</td><td>Phá được vòng lặp nhưng thiếu chống trùng hoặc DLQ.</td><td>Còn vòng lặp sự kiện hoặc rò rỉ kit chưa bù trừ.</td></tr>
    <tr><td><strong>Cổng 4 — Lá chắn Space-Based &amp; Serverless (4.4)</strong></td><td>1,5</td><td>Lưới một chủ (0 bán lố) + bơm Data Pump xuống SQLite; Serverless tách tiền tố chặn DoW + reserved concurrency + DB proxy (&lt;= 80 kết nối).</td><td>Chỉ sửa được Space-Based hoặc chỉ sửa được Serverless.</td><td>Vẫn bán lố suất cuối hoặc còn vòng lặp DoW / bão kết nối.</td></tr>
    <tr><td><strong>Cổng 5 — Chấm trọng số, Quantum &amp; ADR-0029 (4.5)</strong></td><td>1,5</td><td>Trọng số phân hoá, 2 quantum thật sự độc lập cho đội 4 sinh viên trên VPS 6 GB, <code>ADR-0029</code> chuẩn MADR 4.0 đủ ngưỡng kích hoạt &amp; <code>When NOT to use</code>.</td><td>Có ADR nhưng thiếu &gt;= 3 phương án trung thực hoặc thiếu ngưỡng.</td><td>Trọng số toàn 5, 8 dịch vụ chung 1 CSDL hoặc thiếu ADR.</td></tr>
    <tr><td><strong>Cổng 6 — Chạy thật E2E, <code>node:test</code> &amp; Kiểm tĩnh Java 21</strong></td><td>1,5</td><td><code>01-audit-distributed-gate.ts</code> qua 6/6, <code>02-lab4-verify.test.ts</code> xanh 6/6, <code>04-run-distributed-lab4.ts</code> chạy sạch, Java 21 tĩnh G1–G5 báo 0 vi phạm.</td><td>Node xanh nhưng chưa đối chiếu cổng tĩnh Java 21.</td><td>Thăm dò runtime báo lỗi hoặc bộ test gãy.</td></tr>
  </tbody>
</table>

<h3>5. Đối chiếu bên Spring Boot &amp; Java 21 (chạy thật JDK 21 + minh hoạ Spring Boot / Resilience4j / Spring Kafka / Spring Cloud Function)</h3>
<p>Ở các đội backend Java / Spring Boot (như nhiều dự án doanh nghiệp tại FPT Software), đúng năm lớp lá chắn phân tán đó cũng được kiểm ngay trên CI trước khi trộn mã. Trước hết, hãy chạy tệp đơn <strong>OpenJDK 21</strong> thật (<code>03-JavaChapter4DistributedGate.java</code> dùng <code>record</code>, biểu thức <code>switch</code> Java 14+ và <code>Files.walk</code>) trên cả <code>starter</code> lẫn <code>solution</code> (lưu ý: Java kiểm tĩnh Cổng G1–G5; Cổng G6 chạy runtime trực tiếp trên SQLite ở Node.js):</p>

<pre><code class="language-bash"># Chạy thật bộ kiểm tĩnh tệp đơn OpenJDK 21 trên starter và solution (trên máy bạn gõ 'java' nếu JDK 21 đã có trên PATH)
/opt/homebrew/Cellar/openjdk@21/21.0.9/libexec/openjdk.jdk/Contents/Home/bin/java chay/swarch-4-6-lab/03-JavaChapter4DistributedGate.java</code></pre>

<div class="out">=== Java 21 Static Chapter 4 Gate [starter] (checks G1-G5; G6 runs in Node.js) ===
verdict=FAIL violations=15
  [G1-SB] POOL_BUDGET_OVERCOMMIT: hikariTotal=129 &gt; 80
  [G1-SB] UNAUTHORIZED_SHARED_TABLE_WRITE: kit-inventory-svc writes reg_slots
  [G1-SB] BREAKING_SHARED_MIGRATION: 20261206_drop_semester_code.sql
  [G2-MS] UNSIGNED_INTERNAL_CALL_ACCEPTED: East-West HMAC verification disabled
  [G2-MS] MISSING_TRACEPARENT_PROPAGATION: W3C traceparent dropped
  [G2-MS] SHARED_DOMAIN_LIBRARY: coupled shared domain library detected
  [G2-MS] CROSS_SERVICE_DB_ACCESS: billing-svc reads registration.sqlite
  [G3-EDA] UNCOMPENSATED_PARTIAL_FAILURE: missing Mediator compensation
  [G3-EDA] MISSING_IDEMPOTENCY_GUARD: processed_events table missing
  [G3-EDA] MISSING_DLQ_AND_RETRY_CAP: DLQ topic missing
  [G4-SS] SPACE_GRID_OVERSOLD_RISK: replicated-async grid with lag risks data collision
  [G4-SS] SERVERLESS_DB_CONNECTION_STORM: serverless function lacks DB proxy &amp; concurrency cap
  [G4-SS] DOW_RECURSIVE_TRIGGER_LOOP: inputPrefix == outputPrefix (certs/)
  [G5-ADR] CONWAY_SMALL_TEAM_OVERLOAD: 8 services assigned to 4-student squad on 6 GB VPS
  [G5-ADR] MISSING_ADR_0029: ADR-0029 file not found
=== Java 21 Static Chapter 4 Gate [solution] (checks G1-G5; G6 runs in Node.js) ===
verdict=PASS violations=0</div>

<p>Trong hệ sinh thái Spring Boot 3.x ngoài thực tế, chính các chốt chặn Chương 4 đó ánh xạ thẳng sang trần pool HikariCP, Micrometer Tracing chuẩn W3C, cầu dao Resilience4j <code>@CircuitBreaker</code> bảo vệ lời gọi nội bộ Cổng 2, <code>@RetryableTopic</code> + <code>@DltHandler</code> của Spring Kafka bọc trong <code>@Transactional</code> (để ghi dấu <code>processed_events</code> và cập nhật kho luôn cùng một giao dịch CSDL — nếu trừ kho lỗi thì rollback luôn dòng <code>processed_events</code>, tránh mất tin ở lần thử lại!), và Spring Cloud Function (đoạn này không chạy trong bài — cần dự án Spring Boot 3.x, Kafka và Resilience4j; hành vi kiến trúc tương đương đã chạy thật ở demo Node.js và bộ kiểm tĩnh OpenJDK 21 phía trên):</p>

<pre><code class="language-java">// Minh hoạ tương đương bên Spring Boot 3.x (không chạy trong sandbox — cần Spring Kafka / Resilience4j / Spring Cloud Function)
// 1. G1 &amp; G2 (application.yml): spring.datasource.hikari.maximum-pool-size=10
//    management.tracing.propagation.type=w3c
// 2. G2 (Cầu dao Resilience4j bảo vệ lời gọi đồng bộ nội bộ East-West):
@CircuitBreaker(name = "kitService", fallbackMethod = "fallbackReserve")
public KitReserveReply callKitService(KitReserveRequest req) {
    return kitRestClient.post().uri("/internal/kits/reserve").body(req).retrieve().body(KitReserveReply.class);
}

// 3. G3 (Spring Kafka: tối đa 3 lần xử lý = 1 lần đầu + 2 lần thử lại, DLQ và chống trùng cùng giao dịch):
@RetryableTopic(
    attempts = "3", // 3 lần xử lý tổng cộng (1 lần đầu + 2 lần thử lại), khớp với demo
    backoff = @Backoff(delay = 500, multiplier = 2.0),
    dltTopicSuffix = ".dlq"
)
@KafkaListener(topics = "cmd.kit.reserve.v1", groupId = "kit-svc")
@Transactional // BẮT BUỘC: ghi dấu processed_events và cập nhật kho phải nằm cùng một giao dịch CSDL
public void onReserveKit(KitReserveCommand cmd) {
    if (!processedEventRepo.tryInsert(cmd.eventId(), "kit-svc")) {
        return; // đụng khoá chính nguyên tử -> bỏ qua tin lặp an toàn
    }
    kitInventoryService.reserveOrCompensate(cmd); // nếu lỗi sẽ rollback luôn processed_events để lần thử lại chạy được
}

@DltHandler
public void onPoisonMessage(KitReserveCommand cmd) {
    dlqAuditService.recordPoison(cmd.eventId(), "labflow.registration.dlq.v1");
}

// 4. G4 (Spring Cloud Function tách tiền tố đầu vào/đầu ra chặn vòng lặp đốt ví DoW):
@Bean
public Function&lt;CertUploadEvent, CertRenderedResult&gt; pdfCertFn(PdfRenderer renderer) {
    return evt -&gt; {
        if (!evt.key().startsWith("certs/raw/")) {
            throw new IllegalArgumentException("Reject non-raw prefix to prevent DoW loop");
        }
        String outKey = evt.key().replaceFirst("^certs/raw/", "certs/rendered/");
        return renderer.renderAndUpload(evt.key(), outKey);
    };
}</code></pre>

<h3>6. 🛠 Mốc dự án 4: Chốt phong cách, tính Quantum &amp; lập lộ trình tiến hoá phân tán cho đề tài của bạn</h3>
<p>Bây giờ hãy áp dụng trọn bộ Chương 4 vào <strong>đề tài dự án xuyên suốt mà bạn đã đăng ký ở Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a></strong> (nối tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Mốc dự án 1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Mốc dự án 2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Mốc dự án 3</a>). Mục tiêu của Mốc 4 <strong>KHÔNG PHẢI</strong> là ép một đồ án 4 sinh viên phải xé thành microservices — mà là dùng bảng chấm sao có trọng số, số đo Architecture Quantum và bộ kiểm CI để chứng minh <em>phong cách nào vừa sức hôm nay</em> ĐỒNG THỜI đặt sẵn <em>ngưỡng kích hoạt đo được và lá chắn an toàn</em> trước khi tách bất kỳ dịch vụ nào trong tương lai.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Bảng chấm trọng số (4.5)</span><span class="lz-v">Xếp hạng 3–4 đặc tính chất lượng chủ đạo với trọng số trung thực, có phân hoá (không gán 5 tất cả) trên ma trận phong cách nguyên khối &amp; phân tán.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Tính Quantum kiến trúc (4.5)</span><span class="lz-v">Vẽ và tính đủ cả <code>staticQuanta</code> (nhóm CSDL) lẫn <code>effectiveSyncQuanta</code> (chuỗi gọi đồng bộ) cho cấu trúc triển khai hiện tại để không tự lừa mình bằng một quantum giả.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Đường tách có chủ đích (4.1–4.4)</span><span class="lz-v">Chỉ ra đúng MỘT loại tải (nếu có) thật sự cần tách thành Quantum thứ 2 — ví dụ worker AI/PDF chạy lâu, lưới một chủ cho flash-sale, hay job xuất tệp thưa thớt — và giải thích vì sao phần còn lại ở yên trong Modular Monolith.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Lá chắn tiến hoá (4.1–4.4)</span><span class="lz-v">Gắn kiểm toán CI tự động (ngân sách pool, Expand-and-Contract, chiều sâu gọi đồng bộ, HMAC/traceparent, chống trùng/DLQ, tách tiền tố DoW) để khi tách dịch vụ về sau không rơi vào Nguyên khối Phân tán.</span></div>
  <div class="lz-layer"><span class="lz-k">5. ADR MADR 4.0 + Ngưỡng</span><span class="lz-v">Lưu bản ADR Chương 4 chốt phong cách &amp; Quantum cho đề tài (theo mẫu <code>ADR-0029</code> dưới đây) ghi rõ ưu/nhược trung thực, <code>When NOT to use</code> và ngưỡng xem lại <code>Revisit Trigger</code> đo được.</span></div>
</div>

<p><strong>Ví dụ tính tay <code>staticQuanta</code> và <code>effectiveSyncQuanta</code> (áp dụng đúng 3 bước này lên cấu trúc đề tài của bạn):</strong> Mỗi container triển khai độc lập là 1 nút mang một <code>dbGroup</code> (tên cụm CSDL nó dùng chung) và <code>syncDependsOn</code> (các nút nó gọi đồng bộ chờ phản hồi). Nối cạnh giữa các nút cùng <code>dbGroup</code> rồi đếm số thành phần liên thông để ra <code>staticQuanta</code>; sau đó vẽ thêm các cạnh <code>syncDependsOn</code> rồi đếm lại để ra <code>effectiveSyncQuanta</code> (giao tiếp bất đồng bộ qua hàng đợi <code>asyncPublishesTo</code> KHÔNG gộp Quantum):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ví dụ A (starter)</span><span class="lz-t">8 dịch vụ chung 1 CSDL &rArr; 1 Quantum</span><span class="lz-d">Cả 8 nút (<code>registration-svc</code> .. <code>audit-svc</code>) đều mang <code>dbGroup="shared-pg"</code> kèm chuỗi gọi đồng bộ (<code>registration -&gt; kit -&gt; quota -&gt; billing</code>). Tất cả dính thành đúng 1 thành phần liên thông: <code>staticQuanta = 1</code>, <code>effectiveSyncQuanta = 1</code> (Nguyên khối Phân tán).</span></div>
  <div class="lz-step"><span class="lz-k">Ví dụ B (solution)</span><span class="lz-t">Lai 2-Quantum &rArr; 2 Quantum</span><span class="lz-d">Nút 1 (<code>labflow-core-monolith</code>, <code>dbGroup="pg-core"</code>, <code>syncDependsOn=[]</code>) đẩy việc sang Nút 2 (<code>async-cert-ai-worker</code>, <code>dbGroup="worker-store"</code>, <code>syncDependsOn=[]</code>) qua <code>asyncPublishesTo</code>. Hai CSDL riêng và 0 cạnh đồng bộ cho <code>staticQuanta = 2</code>, <code>effectiveSyncQuanta = 2</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Thử đổi 1 cạnh</span><span class="lz-t">Thêm 1 gọi đồng bộ &rArr; tụt về 1</span><span class="lz-d">Nếu <code>labflow-core-monolith</code> thêm <code>syncDependsOn=["async-cert-ai-worker"]</code> (gọi HTTP chờ trả về), <code>staticQuanta</code> vẫn là <code>2</code> (khác CSDL) nhưng <code>effectiveSyncQuanta</code> tụt ngay về <code>1</code> vì worker chết sẽ kéo treo luồng đặt phòng.</span></div>
</div>

<p><strong>Mốc dự án 4 nghĩa là gì với từng đề tài gợi ý (chú ý: mọi đồ án 4 sinh viên khoẻ mạnh đều dừng ở 1–2 quantum thật hôm nay kèm lộ trình tiến hoá rõ ràng):</strong></p>

<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Số Quantum khuyên dùng cho MVP (đội 4 SV)</th><th>Mẫu phân tán Chương 4 có chọn lọc &amp; ngưỡng tách đầu tiên</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Mặc định)</strong></td><td><strong>2 Quantum:</strong> Lõi Modular Monolith (<code>registration/courses/kits</code> trên PostgreSQL) + Async PDF/AI Worker.</td><td>Mediator bù trừ cho kit + quota; chỉ bật Lưới Space một chủ nếu đỉnh đăng ký vượt 500 ghi/giây; Serverless PDF bắt buộc có DB proxy + tách tiền tố.</td></tr>
    <tr><td><strong>2. CT-Ticket (Đặt vé sự kiện)</strong></td><td><strong>2 Quantum:</strong> Lõi bán vé Modular Monolith + Worker sinh QR/Email bất đồng bộ (hoặc hàng đợi chờ mở bán).</td><td>Mở bán vé nóng (flash-sale) là ứng viên sách giáo khoa cho <strong>Lưới Space-Based phân mảnh một chủ (4.4)</strong> + Data Pump khi tranh chấp khoá dòng PostgreSQL chạm trần.</td></tr>
    <tr><td><strong>3. MediQueue (Đặt lịch phòng khám)</strong></td><td><strong>1–2 Quantum:</strong> Lõi phòng khám Modular Monolith (giữ ACID chặt cho lịch khám &amp; hồ sơ) + Worker SMS/Lab-PDF.</td><td>Giữ đặt lịch ACID trong khối nguyên; tách nhắc lịch SMS/nhập PDF qua Broker bền bỉ + DLQ (4.3) để cổng SMS lỗi không làm đứng quầy lễ tân.</td></tr>
    <tr><td><strong>4. FreshRoute (Giao hàng chuỗi lạnh)</strong></td><td><strong>2 Quantum:</strong> Lõi điều phối Modular Monolith + Bộ xử lý cảnh báo nhiệt độ hướng sự kiện.</td><td>Gói tin nhiệt độ xe tải tần suất cao hợp Broker EDA giữ thứ tự theo khoá phân vùng <code>truckId</code> (4.3) và DLQ có trần, tách rời khỏi CRUD điều phối.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (Gia sư 1-kèm-1)</strong></td><td><strong>1–2 Quantum:</strong> Lõi Đặt lịch &amp; Ký quỹ (Escrow) Modular Monolith + Job Serverless nén ghi hình / xuất hoá đơn.</td><td>Không xé sớm <code>bookings</code> và <code>escrow</code> ra hai CSDL riêng; chỉ dùng Mediator bù trừ (4.3) khi chi trả tách sang dịch vụ đối soát ngoài.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td><strong>1–2 Quantum</strong> khớp cỡ đội và ngân sách VPS (chứng minh bằng bảng chấm trọng số).</td><td>Ghi rõ phong cách Chương 4 nào cố ý từ chối hôm nay, đường bất đồng bộ nào ngăn Quantum 2, và ngưỡng tải/nhân sự nào mở Giai đoạn 2.</td></tr>
  </tbody>
</table>

<p><strong>Mẫu <code>ADR-0029</code> sẵn sàng chép dùng (lấy nguyên từ <code>chay/swarch-4-6-lab/solution/docs/adr/20261206-labflow-distributed-evolution-and-quanta.md</code>):</strong></p>

<pre><code class="language-text">---
id: 20261206-labflow-distributed-evolution-and-quanta
status: accepted
date: 2026-12-06
topic: chapter4-distributed-architecture-and-quanta
related-adrs: ADR-0023, ADR-0024, ADR-0025, ADR-0026, ADR-0027, ADR-0028
---

# ADR-0029: Hybrid 2-Quanta Evolution Roadmap &amp; Distributed Safety Guardrails for LabFlow AI Semester Registration

## Context and Problem Statement
LabFlow AI is built by a 4-student FPTU capstone team running on a single 6 GB RAM VPS (Cloudflare -&gt; nginx -&gt; Docker Compose). During semester-opening registration campaigns, hundreds of students book the last lab slots and reserve STM32 kits concurrently while the system generates safety PDF certificates asynchronously. A rushed distributed prototype introduced shared-table writes, breaking column drops, 4-hop synchronous RPC chains, cyclic broker events, uncompensated kit leaks, replicated-grid overselling, unthrottled serverless DB connection bursts, and 8 services sharing one database (1 fake quantum). We need one binding architecture decision covering our current deployment shape and the strict safety guardrails required before extracting any future distributed service.

## Decision Drivers
* Keep day-to-day operational overhead sustainable for a 4-student team on 6 GB RAM (Conway's Law and bounded cognitive load).
* Preserve strong ACID consistency for semester slot bookings and kit loans while isolating slow AI/PDF certificate workloads from Cloudflare's ~100–125s HTTP timeout (HTTP 524).
* Guarantee zero overselling during registration bursts and zero leaked inventory on multi-step failures.
* Enforce automated CI fitness gates across both Node.js and Java 21 so future extraction toward Service-Based or Microservices never degenerates into a Distributed Monolith.

## Considered Options
* Option A: Big-Bang 8-Service Microservices on 6 GB RAM VPS sharing one PostgreSQL cluster
* Option B: Hybrid 2-Quanta Architecture (Modular Monolith Core + Isolated Async Worker for PDF/AI, plus strict Chapter 4 distributed guardrails for future extraction)
* Option C: Pure Service-Based (3 coarse services sharing PostgreSQL) + Partitioned In-Memory Space Grid + Serverless FaaS for all endpoints from Day 1

## Decision Outcome
Chosen option: "Option B: Hybrid 2-Quanta Architecture with Automated Chapter 4 Guardrails", because it achieves 2 genuine independent Architecture Quanta (&#96;staticQuanta = 2&#96;, &#96;effectiveSyncQuanta = 2&#96;) with high simplicity and ACID consistency for a 4-person squad, while encoding all Service-Based, Microservices, EDA, Space-Based, and Serverless guardrails into automated CI gates ahead of growth.

### Consequences
* Good, because the core registration monolith keeps ACID transactions simple and stays within 6 GB RAM, while heavy PDF certificate generation and AI reviews run asynchronously in a separate quantum without triggering Cloudflare 524 timeouts or OOM-killing booking APIs.
* Bad, because the team must maintain asynchronous status polling/notifications, idempotency keys (&#96;processed_events&#96;), DLQ inspection, and contract discipline across the queue boundary instead of one synchronous request-response call.

### Confirmation
Verified on every pull request by &#96;chay/swarch-4-6-lab/01-audit-distributed-gate.ts&#96;, &#96;chay/swarch-4-6-lab/02-lab4-verify.test.ts&#96;, &#96;chay/swarch-4-6-lab/04-run-distributed-lab4.ts&#96;, and &#96;chay/swarch-4-6-lab/03-JavaChapter4DistributedGate.java&#96;.

## Pros and Cons of the Options

### Option A: Big-Bang 8-Service Microservices on 6 GB RAM VPS sharing one PostgreSQL cluster
* Good, because each feature sits in its own repository/container with independent language choice on paper.
* Bad, because sharing one DB and chaining 4 synchronous hops collapses all 8 services into 1 fake quantum (&#96;staticQuanta = 1&#96;, &#96;effectiveSyncQuanta = 1&#96;), creating a Distributed Monolith that multiplies operational overhead and failure probability for a 4-student team.

### Option B: Hybrid 2-Quanta Architecture (Modular Monolith Core + Isolated Async Worker + CI Guardrails)
* Good, because 2 real quanta isolate heavy AI/PDF crashes from core bookings while preserving 1-command deployment, bounded RAM, and strong ACID transactions; automated CI checks keep Service-Based/EDA/Serverless evolution paths clean.
* Bad, because core modules still deploy together and share one primary PostgreSQL instance until traffic or team size justifies extracting a Service-Based or Microservices boundary.

### Option C: Pure Service-Based + Space-Based Grid + Serverless FaaS from Day 1
* Good, because partitioned in-memory grids absorb extreme flash-crowd bursts and FaaS scales to zero for sporadic workloads.
* Bad, because operating an in-memory Data Pump cluster, Expand-and-Contract shared-DB views, and cloud FaaS proxies from Day 1 exceeds the cognitive load and budget of a 4-student capstone project before real burst metrics exist.

## More Information

### Revisit Trigger
Note: the numeric thresholds below are illustrative pedagogical targets for LabFlow AI — teams must measure their own baseline before committing to production triggers. Revisit extracting &#96;registration-svc&#96; or &#96;kit-inventory-svc&#96; into Service-Based / Microservices (and adding a partitioned Space Grid for flash-crowd registration) when: (1) engineering headcount grows past 12–15 developers across 3+ autonomous squads, (2) sustained primary DB CPU/IOPS stays above 75% across two consecutive peak weeks even after indexing and PgBouncer tuning, or (3) concurrent registration bursts consistently exceed 500 writes/second causing lock contention on &#96;reg_slots&#96;.

### When NOT to use
Do not apply multi-service distributed coordination, Mediator sagas, Space-Based write-behind grids, or Serverless DB proxies to a small internal back-office CRUD app served by one team with low concurrency — stay inside a single clean Modular Monolith (Chapter 3) until real scaling or isolation triggers fire.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi Mốc 4 là lệnh phải xé đồ án thành 6 microservice cho đẹp CV.</strong> Bằng chứng thật từ các đội kỹ thuật lớn cảnh báo rất rõ về phân tán sớm: <strong>Segment</strong> (2018, <em>Goodbye Microservices</em>) gom hơn một trăm microservice đích về một dịch vụ sau khi chi phí bảo trì bóp nghẹt đội kỹ sư; <strong>Shopify</strong> (2019, <em>Deconstructing the Monolith</em>) giữ Modular Monolith kỷ luật để bảo toàn năng suất phát triển; và đội kỹ thuật <strong>Amazon Prime Video</strong> (2023) cho biết đã giảm hơn 90% chi phí hạ tầng cho riêng một dịch vụ giám sát âm thanh/video sau khi gom các bước serverless phân tán về một tiến trình duy nhất (lưu ý: con số này thuộc riêng luồng giám sát đó, không phải kết luận chung rằng serverless hay microservices luôn đắt hơn). Hội đồng bảo vệ đồ án hay nhà tuyển dụng Senior sẽ đánh giá cao hơn rất nhiều một kiến trúc 2-Quantum được bảo vệ bằng bảng chấm trọng số, Định luật Conway và ngưỡng xem lại đo được, thay vì 6 container chắp vá dùng chung 1 CSDL.</p></div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 4 — Đạt khi &amp; Danh sách nộp bài:</strong></p>
  <ul>
    <li>Kho Git dự án của bạn có một commit hoặc tag sạch tên <code>milestone-4</code> chứa đủ: (1) bảng chấm phong cách có trọng số phân hoá (không toàn điểm 5), (2) sơ đồ + phép tính <code>staticQuanta</code> và <code>effectiveSyncQuanta</code>, (3) bản ADR Chương 4 chuẩn MADR 4.0 (theo mẫu <code>ADR-0029</code>) đủ <code>Good/Bad, because</code> trung thực, <code>When NOT to use</code> và ngưỡng <code>Revisit Trigger</code> đo được, và (4) tối thiểu một script kiểm CI tự động giữ ranh giới phân tán đã chọn (hoặc luật cho đường tách tương lai).</li>
    <li>Bạn đã chạy bộ kiểm Lab Chương 4 trên bản <code>my-fix/</code> tự sửa và thấy đủ <code>Summary: 6/6 gates passed</code>, <code>6 pass / 0 fail</code> ở <code>node:test</code>, và <code>verdict=PASS violations=0</code> ở Java 21.</li>
    <li><strong>Nộp bài:</strong> đường dẫn kho Git + tag <code>milestone-4</code> + ảnh chụp terminal hiện <code>6/6 gates passed</code> và bảng tóm tắt Quantum của đề tài bạn.</li>
  </ul>
</div>

<h3>7. 🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Thêm kiểm tra Tính sẵn sàng Nhân chập (Availability Multiplication) vào Cổng 2:</strong> Mở rộng <code>01-audit-distributed-gate.ts</code> để mỗi khi chuỗi gọi đồng bộ có chiều sâu <code>N</code> với độ sẵn sàng từng dịch vụ <code>99,9%</code>, chương trình tính <code>A^N</code> (giả định lỗi độc lập) và báo đỏ nếu độ sẵn sàng gộp tụt dưới <code>99,7%</code>.</li>
  <li><strong>Thử thách B — Diễn tập Expand-and-Contract 2 pha trên SQLite:</strong> Viết thêm một script chứng minh ứng dụng bản v1 đang đọc <code>v_shared_semesters_v1.semester_code</code> và bản v2 đang ghi <code>term_code</code> cùng chạy song song không sinh lỗi 500 trong suốt lượt rolling deploy.</li>
  <li><strong>Thử thách C — Thêm bộ cảnh báo Đảo chiều Chi phí (Cost Inversion) vào Cổng 4:</strong> Bổ sung số lượt gọi/tháng cho <code>pdf-cert-fn</code> trong <code>manifest/space-serverless.json</code> và phát cảnh báo mỗi khi lưu lượng đều 24/7 khiến Serverless FaaS đắt hơn một container chạy thường trực trên VPS (xem công thức ước lượng Bài 4.4; phần so sánh giá máy và chọn nền chạy đám mây chuyên sâu sẽ học kỹ ở các bài sắp ra mắt <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-1-cay-quyet-dinh">Cloud Architecture 4.1</a> và <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-4-4-gia-may">Cloud Architecture 4.4</a>).</li>
</ul>

<h3>8. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty làm thế nào (OJT FPT Software, startup sản phẩm và dự án chuyển đổi doanh nghiệp):</strong> Hệ thống chạy production ngoài đời hiếm khi dán gọn một cái nhãn duy nhất trong sách. Đa số backend khoẻ mạnh đi theo nấc thang tiến hoá có kỷ luật: bắt đầu bằng Modular Monolith (1 quantum), tách một worker chạy nền độc lập cho tác vụ nặng/chạy lâu như AI/PDF/video (2 quantum thật), nâng lên Service-Based (4–12 dịch vụ miền thô có kỷ luật một chủ ghi bảng và PgBouncer) khi nhiều nhóm bắt đầu giẫm chân nhau, và chỉ tách các miền nóng thực sự sang Microservices, Mediator EDA, Space Grid hoặc Serverless khi số liệu đo thật vượt ngưỡng <code>Revisit Trigger</code> đã thống nhất. Khi đi thực tập OJT tại FPT Software, biết gắn các cổng fitness tự động bằng Node/Java (giữ trần pool, chặn DDL phá vỡ bảng chung, chặn chuỗi gọi đồng bộ quá sâu và kiểm idempotency) giúp tránh hẳn những pha vỡ tích hợp phút chót trước ngày bàn giao UAT.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 cấp độ):</strong></p>
<ol>
  <li><strong>Cấp Intern / OJT:</strong> <em>"Nhóm anh đã tách backend thành 8 container Docker, mỗi container là một app Express riêng, cả 8 đều trỏ vào một CSDL PostgreSQL và gọi HTTP đồng bộ nối tiếp nhau. Như vậy đã là Microservices chưa em?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Chưa ạ — đó là <strong>Nguyên khối Phân tán (Distributed Monolith)</strong> sụp về đúng 1 Lượng tử Kiến trúc (<code>staticQuanta = 1, effectiveSyncQuanta = 1</code>). Vì cả 8 container dùng chung một CSDL và gọi đồng bộ nối chuỗi, một lần sửa schema phá vỡ hay một dịch vụ hạ lưu chậm vẫn kéo sập cả dây chuyền, trong khi đội phải gánh chi phí triển khai và gỡ lỗi của 8 nơi. Với đội nhỏ, Modular Monolith hoặc Lai 2-Quantum (lõi nguyên khối + worker bất đồng bộ) nhanh và an toàn hơn nhiều."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Vậy khi nào ĐƯỢC PHÉP dùng chung một CSDL giữa nhiều dịch vụ?" — Khi theo <strong>Kiến trúc Dựa trên Dịch vụ (Service-Based — Bài 4.1)</strong> với 4–12 dịch vụ miền thô, kèm ba kỷ luật thép: mỗi bảng đúng một chủ ghi, migration theo Expand-and-Contract, và tổng ngân sách connection pool không vượt 80% <code>max_connections</code> (kết hợp PgBouncer).
    <br><strong>Lỗi trả lời hay gặp:</strong> Gật đầu "8 container Docker là Microservices rồi" mà không kiểm tra quyền sở hữu dữ liệu, độ ghép nối đồng bộ hay cỡ đội.</li>
  <li><strong>Cấp Fresher / 1–2 năm:</strong> <em>"Trong luồng mượn bộ kit STM32 nhiều bước, bước 1 đã trừ kho kit nhưng bước 2 thất bại vì sinh viên hết quota. Em làm sao không bị rò rỉ kit — và nếu broker giao lặp lệnh trừ kho hai lần thì xử lý thế nào?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Qua ranh giới dịch vụ khác CSDL thì không còn một lệnh SQL <code>ROLLBACK</code> cục bộ, nên em dùng một <strong>Mediator (bộ điều phối — Bài 4.3)</strong> phát lệnh bù trừ tường minh <code>cmd.kit.release.v1</code> ngay khi bước quota báo lỗi, trả tồn kho về đúng 3 (<code>leakedKits = 0</code>). Để chịu giao lặp ít nhất một lần (at-least-once), <code>kit-svc</code> ghi cặp <code>(consumer_name, event_id)</code> vào bảng <code>processed_events</code> có khoá chính ghép bằng lệnh nguyên tử <code>INSERT OR IGNORE</code> (hoặc <code>ON CONFLICT DO NOTHING</code> trên PostgreSQL) trước khi trừ kho, biến mọi bản giao lặp thành thao tác bỏ qua an toàn."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Sao không chạy <code>SELECT</code> kiểm trước trong code rồi mới trừ kho?" — Khi hai bản tin giao lặp tới gần như cùng lúc, cả hai đều lọt qua lệnh <code>SELECT</code> trước khi bên nào kịp ghi; chỉ có ràng buộc khoá chính/duy nhất nguyên tử ở tầng CSDL mới đóng kín điều kiện tranh chấp đó.
    <br><strong>Lỗi trả lời hay gặp:</strong> Bắn sự kiện Broker kiểu "bắn-rồi-quên" (fire-and-forget) không có bước bù trừ, hoặc lưu danh sách <code>eventId</code> đã xử lý trong một <code>Set</code> RAM (restart là mất sạch).</li>
  <li><strong>Cấp Mid / Senior (3+ năm):</strong> <em>"Hàm Serverless sinh chứng chỉ PDF chạy ổn trên staging nhưng tới tuần cao điểm đầu kỳ lại làm PostgreSQL báo <code>too many clients</code> và hoá đơn cloud tăng vọt bất thường. Em chẩn đoán và xử lý kiến trúc ra sao?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Có hai bẫy kiến trúc Serverless kinh điển ở đây (Bài 4.4). Thứ nhất, bão kết nối xảy ra vì mỗi thực thể hàm chạy song song tự mở một connection pool riêng (ví dụ 25 lượt x 5 kết nối = 125 &gt; trần 100 của PostgreSQL); cách chữa là đặt trần <code>reservedConcurrency</code>, đi qua DB proxy gom kết nối (như RDS Proxy hoặc PgBouncer) và đặt hàng đợi làm đệm trước các đợt tăng đột biến. Thứ hai, hoá đơn vọt đột ngột thường do vòng lặp đệ quy <strong>Đốt ví (Denial of Wallet — DoW)</strong> — hàm ghi PDF đầu ra vào đúng tiền tố <code>certs/</code> vốn kích hoạt nó — hoặc Đảo chiều Chi phí khi tải đều 24/7; cần tách tiền tố <code>certs/raw/</code> -&gt; <code>certs/rendered/</code>, gắn chống trùng + cảnh báo trần chi phí cứng, và đưa tải chạy đều 24/7 về container thường trực."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu anh đặt <code>reservedConcurrency = 8</code> thì yêu cầu thứ 9 cùng lúc bị gì?" — Còn tuỳ cách kích hoạt: nếu <strong>gọi đồng bộ qua API</strong> (ví dụ qua API Gateway) thì yêu cầu thứ 9 nhận ngay mã lỗi giới hạn <code>429</code>; còn nếu <strong>kích hoạt bất đồng bộ bởi sự kiện kho đối tượng</strong> (đúng kịch bản <code>pdf-cert-fn</code> của bài) thì Lambda KHÔNG trả 429 mà sẽ tự trì hoãn/xếp hàng và thử lại nội bộ, dễ gây dồn ứ độ trễ hoặc rớt sự kiện khi hết lượt thử — vì vậy vẫn cần một hàng đợi tường minh làm đệm (như SQS/Redis queue) kết hợp DLQ/đích lỗi để hứng đỉnh tải an toàn.
    <br><strong>Lỗi trả lời hay gặp:</strong> Chỉ tăng đại <code>max_connections</code> của PostgreSQL lên 2000 (vừa tốn RAM mỗi tiến trình backend vừa làm tụt thông lượng vì tranh chấp khoá) thay vì đặt trần đồng thời và dùng proxy/hàng đợi.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ xem lời giải tham khảo dưới đây sau khi bạn đã tự sửa đủ 6 cổng trong thư mục <code>my-fix/</code> của riêng mình. Trước hết, xem cách <code>solution/migrations/20261206_expand_semester_code.sql</code> thay DDL phá huỷ bằng Expand-and-Contract an toàn:</p>

<pre><code class="language-sql">-- Tệp: chay/swarch-4-6-lab/solution/migrations/20261206_expand_semester_code.sql
-- ĐÃ SỬA (Cổng 1): Pha 1 Expand-and-Contract (tương thích ngược)
-- Thêm cột mới và mở view tương thích phiên bản trong khi các dịch vụ cũ dần nâng cấp.
ALTER TABLE shared_semesters ADD COLUMN term_code TEXT;
UPDATE shared_semesters SET term_code = semester_code WHERE term_code IS NULL;
CREATE VIEW IF NOT EXISTS v_shared_semesters_v1 AS
  SELECT id, COALESCE(term_code, semester_code) AS semester_code, term_code
  FROM shared_semesters;</code></pre>

<p>Tiếp theo, xem đoạn sửa cốt lõi trong <code>solution/src/runtime-policy.ts</code> — mô phỏng chính sách &amp; đồng thời trong một tiến trình dùng <code>Promise.all</code> đi qua đúng một hàng đợi tuần tự theo phân mảnh trên Processing Unit <code>PU-1</code> (ngăn xen kẽ giữa lúc đọc và lúc trừ khi gặp <code>await</code>), rồi bơm Data Pump xuống SQLite:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-4-6-lab/solution/src/runtime-policy.ts (trích đoạn)
export async function runSpaceSlotCampaign(
  db: DatabaseSync,
  slotId: string,
  initialSeats: number,
  students: string[],
): Promise&lt;SpaceReservationResult&gt; {
  const ownerPartition = 'PU-1';
  let remaining = initialSeats;
  const approved: string[] = [];
  const rejected: string[] = [];
  const dataPumpQueue: Array&lt;{ slotId: string; studentId: string; owner: string }&gt; = [];

  // Hàng đợi tuần tự theo phân mảnh: ngăn các yêu cầu Promise.all trên PU-1 đan xen nhau
  const partitionQueues = new Map&lt;string, Promise&lt;void&gt;&gt;();
  const enqueueOnPartition = (partition: string, task: () =&gt; Promise&lt;void&gt;): Promise&lt;void&gt; =&gt; {
    const prev = partitionQueues.get(partition) ?? Promise.resolve();
    const next = prev.then(task);
    partitionQueues.set(partition, next);
    return next;
  };

  await Promise.all(
    students.map((student) =&gt;
      enqueueOnPartition(ownerPartition, async () =&gt; {
        await new Promise((resolve) =&gt; setTimeout(resolve, 2));
        if (remaining &gt; 0) {
          remaining--;
          approved.push(&#96;&#36;{student}@&#36;{ownerPartition}:&#36;{slotId}&#96;);
          dataPumpQueue.push({ slotId, studentId: student, owner: ownerPartition });
        } else {
          rejected.push(&#96;&#36;{student}:SOLD_OUT&#96;);
        }
      }),
    ),
  );
  const insertStmt = db.prepare(
    &#96;INSERT OR IGNORE INTO space_bookings_durable (slot_id, student_id, owner_partition, flushed_batch) VALUES (?, ?, ?, ?)&#96;,
  );
  for (const item of dataPumpQueue) {
    insertStmt.run(item.slotId, item.studentId, item.owner, 1);
  }
  ...
}</code></pre>

<p>Bây giờ chạy cả ba lệnh kiểm chứng sống trên <code>solution</code> (đo trên máy soạn: <strong>macOS arm64, Node v26.8.1</strong> — thời gian trên máy bạn sẽ khác):</p>

<pre><code class="language-bash"># 1. Chạy kịch bản đầu-cuối trên SQLite xuyên suốt cả 5 bài của Chương 4
node --no-warnings chay/swarch-4-6-lab/04-run-distributed-lab4.ts</code></pre>

<div class="out">=== LabFlow Chapter 4 End-to-End Distributed &amp; Hybrid Walkthrough [solution] ===
[1. SPACE-GRID] slot=LAB-A101-S1 approved=[SE180101@PU-1:LAB-A101-S1] rejected=[SE180202:SOLD_OUT,SE180303:SOLD_OUT] collisions=0 oversoldBy=0 sqlitePersisted=1
[2. EAST-WEST] validHmac=true traceparent=00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01 forgedCheck=INVALID_SIGNATURE
[3. MEDIATOR-EDA] status=COMPENSATED kitStockAfter=3 leakedKits=0 duplicateIgnored=true dlqCount=1 healthyAfterPoison=true forgedStatus=403 auditHops=5
   hop#1 corr=corr-kit-2026-09 cause=evt-slot-res-01 id=evt-slot-res-01 channel=slot.reserved.v1 actor=registration-svc status=RECEIVED
   hop#2 corr=corr-kit-2026-09 cause=evt-slot-res-01 id=cmd-kit-res-01 channel=cmd.kit.reserve.v1 actor=kit-svc status=RESERVED
   hop#3 corr=corr-kit-2026-09 cause=cmd-kit-res-01 id=cmd-quota-ded-01 channel=cmd.quota.deduct.v1 actor=quota-svc status=FAILED_INSUFFICIENT_QUOTA
   hop#4 corr=corr-kit-2026-09 cause=cmd-quota-ded-01 id=cmd-kit-rel-01 channel=cmd.kit.release.v1 actor=kit-svc status=COMPENSATED
   hop#5 corr=corr-kit-2026-09 cause=evt-slot-res-01 id=evt-cert-healthy-02 channel=kit.booking.settled.v1 actor=certificate-worker status=DELIVERED
[4. SERVERLESS] fn=pdf-cert-fn prefix=certs/raw/-&gt;certs/rendered/ invocations=1 dowStatus=COMPLETED_NO_LOOP backendDbConns=16/100 rejected=0
[5. STYLE-QUANTUM] team=4 top1="Hybrid 2-Quanta (Modular + Async Worker)" score=96/120 top2="Modular Monolith (3.2)" score=94/120
[5. QUANTA] deployables=2 staticQuanta=2 effectiveSyncQuanta=2 worstAvail=99.5%
[5. GROWTH-PROFILE] team=40 top1="Microservices (4.2)" score=102/110 top2="Serverless FaaS (4.4)" score=95/110</div>

<pre><code class="language-bash"># 2. Chạy lại bộ kiểm toán 6 cổng trên solution (hoặc đổi 'solution' thành 'my-fix')
node --no-warnings chay/swarch-4-6-lab/01-audit-distributed-gate.ts solution</code></pre>

<div class="out">=== LabFlow Chapter 4 Distributed Architecture Audit [solution] ===
[PASS] G1_SERVICE_BASED_SHARED_DB_DISCIPLINE
[PASS] G2_MICROSERVICES_ANTI_DISTRIBUTED_MONOLITH
[PASS] G3_EDA_TOPOLOGY_COMPENSATION_AND_DLQ
[PASS] G4_SPACE_BASED_AND_SERVERLESS_GUARDS
[PASS] G5_STYLE_QUANTUM_AND_ADR0029
[PASS] G6_E2E_DISTRIBUTED_RUNTIME_VERIFICATION
Summary: 6/6 gates passed</div>

<pre><code class="language-bash"># 3. Chạy bộ 6 bài test tự động (dùng LAB_TARGET=my-fix để kiểm bản của bạn)
node --no-warnings --test chay/swarch-4-6-lab/02-lab4-verify.test.ts</code></pre>

<div class="out">✔ starter codebase fails all 6 Chapter 4 architecture gates (0/6) (28.597375ms)
✔ solution clears G1 (Service-Based shared-DB ownership, pool budget &amp; Expand-and-Contract) (10.986417ms)
✔ solution clears G2 (Microservices boundaries, traceparent, HMAC &amp; anti-distributed-monolith) (7.480292ms)
✔ solution clears G3 (EDA DAG, Mediator compensation, idempotency, DLQ &amp; event security) (8.880375ms)
✔ solution clears G4 (Partitioned Space Grid + Data Pump &amp; Serverless DoW/DB proxy guards) (8.12025ms)
✔ solution clears G5 (Style scoring, Quanta, ADR-0029) and G6 (Live SQLite runtime verification) (8.9035ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 166.486542</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Sao chép <code>chay/swarch-4-6-lab/starter/</code> sang <code>chay/swarch-4-6-lab/my-fix/</code> rồi chạy <code>node --no-warnings chay/swarch-4-6-lab/01-audit-distributed-gate.ts my-fix</code> để xác nhận cả 6 cổng ban đầu báo ĐỎ (<code>0/6 gates passed</code>).</li>
    <li>Sửa sạch Cổng G1–G5 trong <code>my-fix/manifest/*.json</code>, <code>my-fix/migrations/</code> và viết <code>my-fix/docs/adr/20261206-labflow-distributed-evolution-and-quanta.md</code> mà không đụng tới <code>01-audit-distributed-gate.ts</code>.</li>
    <li>Cài đặt các lá chắn runtime trong <code>my-fix/src/runtime-policy.ts</code> (lưới Space một chủ + bơm Data Pump xuống SQLite, kiểm HMAC trả <code>403</code>, chống trùng nguyên tử <code>processed_events</code>, bù trừ Mediator <code>cmd.kit.release.v1</code>, DLQ + tin lành đi tiếp và lá chắn DoW/proxy Serverless).</li>
    <li>Kiểm chứng bằng <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-4-6-lab/02-lab4-verify.test.ts</code> và chạy <code>03-JavaChapter4DistributedGate.java my-fix</code> bằng JDK 21 (Java kiểm tĩnh G1–G5; Node kiểm đủ G1–G6).</li>
    <li>Tạo tag <code>milestone-4</code> trong kho Git đề tài xuyên suốt của bạn với bảng chấm trọng số, phép tính Quantum và bản ADR Chương 4 chuẩn MADR 4.0.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-audit-distributed-gate.ts my-fix</code> in <code>Summary: 6/6 gates passed</code>, <code>02-lab4-verify.test.ts</code> báo <code>pass 6 / fail 0</code>, <code>03-JavaChapter4DistributedGate.java my-fix</code> in <code>verdict=PASS violations=0</code>, và kho Git đồ án của bạn có tag <code>milestone-4</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Architecture Quantum (Lượng tử kiến trúc)</span><span class="v">Đơn vị triển khai độc lập có tính gắn kết chức năng cao, ghép nối tĩnh cao và ghép nối động đồng bộ — thước đo thật của sự độc lập trong hệ thống.</span></div>
  <div class="kv"><span class="k">Distributed Monolith (Nguyên khối phân tán)</span><span class="v">Phản mẫu khi nhiều dịch vụ tách container nhưng vẫn dùng chung CSDL, thư viện miền hay gọi đồng bộ nối dài, chịu thuế phân tán mà không triển khai độc lập được.</span></div>
  <div class="kv"><span class="k">Expand-and-Contract (Mở rộng rồi Thu gọn)</span><span class="v">Kỹ thuật nâng cấp lược đồ CSDL dùng chung tương thích ngược: thêm cột/view mới trước, chỉ xoá cột cũ khi mọi dịch vụ đã ngừng đọc nó.</span></div>
  <div class="kv"><span class="k">Saga — orchestration (Saga điều phối)</span><span class="v">Quy trình nghiệp vụ xuyên nhiều dịch vụ do một bộ điều phối trung tâm (Mediator) điều khiển từng giao dịch cục bộ và phát lệnh bù trừ tường minh khi có bước thất bại (↪ chi tiết ở Chương 9: <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2 Thiết kế Saga</a>).</span></div>
  <div class="kv"><span class="k">Transactional Outbox (Hộp thư đi trong giao dịch)</span><span class="v">Mẫu phía producer ghi thay đổi dữ liệu và sự kiện cần phát vào cùng một giao dịch CSDL cục bộ (tránh mất tin do ghi kép giữa CSDL và broker) trước khi tiến trình chuyển tiếp gửi ra broker (↪ chi tiết ở Chương 9: <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3 Transactional Outbox &amp; Inbox</a>).</span></div>
  <div class="kv"><span class="k">Processing Unit — PU (Đơn vị xử lý)</span><span class="v">Nút chạy tự chứa trong kiến trúc Space-Based (như <code>PU-1</code>) gom chung logic ứng dụng và một phân mảnh lưới dữ liệu trong RAM để hứng đỉnh tải mà không chạm CSDL chính ở từng lượt ghi.</span></div>
  <div class="kv"><span class="k">Data Pump (Bộ bơm dữ liệu ghi sau)</span><span class="v">Thành phần chạy nền bất đồng bộ trong kiến trúc Space-Based chuyên hút các cập nhật đã chốt trong RAM từ Processing Unit và ghi theo lô xuống kho bền bỉ (như PostgreSQL hoặc SQLite).</span></div>
  <div class="kv"><span class="k">Partitioned Single-Owner Grid (Lưới phân mảnh một chủ)</span><span class="v">Bố cục Space-Based định tuyến mọi lượt ghi của một khoá về đúng một Processing Unit chủ để triệt tiêu bán lố do trễ nhân bản, rồi ghi sau qua Data Pump.</span></div>
  <div class="kv"><span class="k">Denial of Wallet — DoW (Tấn công/Lỗi đốt ví)</span><span class="v">Sự cố hoặc tấn công Serverless (như trùng tiền tố đầu vào/đầu ra kho đối tượng) kích hoạt hàm chạy lặp vô hạn làm hoá đơn cloud tăng vọt.</span></div>
  <div class="kv"><span class="k">East-West HMAC / Zero Trust (Tin cậy bằng không nội bộ)</span><span class="v">Xác thực mật mã cho lời gọi giữa các dịch vụ nội bộ (so sánh hằng thời gian hoặc mTLS) để không bao giờ tin mù quáng header vai trò giả mạo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Năm bài của Chương 4 — Service-Based (4.1), Microservices (4.2), Event-Driven (4.3), Space-Based &amp; Serverless (4.4) và Chọn phong cách / Quantum (4.5) — đều đánh đổi sự đơn giản và giao dịch ACID cục bộ lấy khả năng cô lập lỗi, co giãn hoặc triển khai độc lập.</li>
  <li>Nhiều container dùng chung một CSDL hoặc gọi đồng bộ nối chuỗi sâu đều sụp về 1 Lượng tử Kiến trúc giả (Nguyên khối Phân tán); hãy tự động đo cả <code>staticQuanta</code> lẫn <code>effectiveSyncQuanta</code> ngay trong CI.</li>
  <li>Kiến trúc phân tán an toàn bắt buộc có lá chắn rõ ràng: một chủ ghi bảng + ngân sách pool + Expand-and-Contract (Service-Based), W3C <code>traceparent</code> + HMAC nội bộ (Microservices), bù trừ Mediator + <code>processed_events</code> nguyên tử + trần retry/DLQ (EDA), và lưới một chủ + Data Pump + trần đồng thời/proxy/tách tiền tố (Space-Based &amp; Serverless).</li>
  <li>Với đồ án 4 sinh viên trên VPS 6 GB RAM (như LabFlow AI và cuongthai.com), cấu trúc <strong>Lai 2-Quantum</strong> (lõi Modular Monolith + worker bất đồng bộ riêng) có <code>ADR-0029</code> và ngưỡng kích hoạt đo được vượt trội hoàn toàn so với việc vội chia 8 dịch vụ.</li>
  <li>Bước tiếp theo: tự kiểm tra kiến thức ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-7-quiz">Kiểm tra Chương 4 (Bài 4.7)</a>, rồi bước sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chương 5 — Cổng và Bộ chuyển đổi (Hexagonal Architecture)</a> để giữ sạch phần ruột bên trong mỗi dịch vụ/module; xem lộ trình dài hạn tại <a href="/roadmap/software-architect">Lộ trình Software Architect</a> và <a href="/roadmap/backend">Lộ trình Backend</a>.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices — Martin Fowler &amp; James Lewis (2014)</span><span class="lc-sub">Bài viết nền tảng định nghĩa dịch vụ có ranh giới, quản trị dữ liệu phi tập trung và các điều kiện vận hành bắt buộc.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">What Do You Mean by "Event-Driven"? — Martin Fowler (2017)</span><span class="lc-sub">Phân biệt bốn nghĩa khác nhau của kiến trúc hướng sự kiện và lý do chuỗi thông báo thuần làm ẩn luồng nghiệp vụ.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (ADR Hub &amp; MADR)</span><span class="lc-sub">Kho mẫu MADR và công cụ chính thức dùng để cấu trúc ADR-0029 và bản ghi quyết định Mốc dự án 4 của bạn.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices Patterns — Chris Richardson</span><span class="lc-sub">Danh mục các mẫu dữ liệu phân tán (Database-per-Service, bù trừ Saga, Transactional Outbox) nối tiếp Chương 4 sang Chương 9.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Cloud Design Patterns</span><span class="lc-sub">Tài liệu chính thức về giao dịch bù trừ, giới hạn tải (throttling), cầu dao và mẫu nhắn tin bất đồng bộ.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">Câu chuyện thật từ đội kỹ thuật Segment về việc xé vụn dịch vụ làm tăng tải vận hành và lý do họ gom về một khối.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Bằng chứng thực tế cho việc siết ranh giới module trong khối nguyên để bảo toàn năng suất đội phát triển trước khi tách mạng.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Scaling Up the Prime Video Monitoring Service — Prime Video Tech (2023)</span><span class="lc-sub">Bài viết chính thức của đội Prime Video về việc gom riêng một luồng giám sát âm thanh/video từ serverless phân tán về một tiến trình để giảm chi phí và nút thắt.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.7 — Chapter 4 quiz|||4.7 — Kiểm tra Chương 4",
      slug: "swarch-4-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 4: kỷ luật dùng chung CSDL trong Service-Based, Database-per-Service và Distributed Monolith, EDA Broker vs Mediator kèm bù trừ/DLQ/truy vết nhân–quả, Space-Based và Serverless (chống data collision, bão kết nối, DoW, đảo chiều chi phí), Architecture Quantum và Định luật Conway, cùng tổng hợp 6 cổng Lab 4.6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz</span>
<h2>Verify your Chapter 4 distributed architecture judgment under real audit logs</h2>
<p class="lead">Eight scenario-based questions covering every lesson of Chapter 4 in order: Service-Based shared-database discipline, Expand-and-Contract, and connection pool budgets (4.1), Microservices Database-per-Service, availability multiplication, East-West Zero Trust, and Distributed Monolith detection (4.2), Event-Driven Broker vs. Mediator compensation trade-offs (4.3), EDA idempotency, Dead-Letter Queues, partition-key ordering, security ACL/HMAC, and causal tracing (4.3), Space-Based in-memory grids, Data Pumps, and preventing data collisions (4.4), Serverless cold starts, DB connection storms, Denial-of-Wallet loops, and cost inversion (4.4), Architecture Quanta, weighted star-rating trade-offs, and Conway's Law (4.5), plus the six-gate Lab 4 distributed audit and Milestone 4 decisions (4.6).</p>

<div class="callout ok">
  <p><strong>Target score: 7/8 or higher.</strong> Every scenario comes directly from Chapter 4 runtime and audit logs, LabFlow AI repositories, and real production constraints from <code>cuongthai.com</code>. If you miss any question, jump straight to its source lesson below before advancing to Chapter 5 (Clean, hexagonal, and onion architecture).</p>
  <p>↪ <strong>Review map (missed a question → revisit its lesson):</strong> Q1 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1 (Service-Based)</a> · Q2 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2 (Microservices)</a> · Q3–4 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3 (Event-Driven Style)</a> · Q5–6 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Lesson 4.4 (Space-Based &amp; Serverless)</a> · Q7 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5 (Choosing a Style &amp; Quanta)</a> · Q8 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6 (Distributed Audit &amp; Milestone 4)</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can govern a Service-Based shared database without turning it into chaos — enforcing one table writer per domain, Expand-and-Contract migrations via compatibility views (<code>v_lab_rooms_v1</code>), connection pool budgets (<code>sum(replicas * poolMax) &lt;= 80% max_connections</code>), and keeping a thin reverse proxy instead of rebuilding an Enterprise SOA ESB (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Lesson 4.1</a>).</li>
  <li>I can explain why Database-per-Service forbids cross-service SQL <code>JOIN</code>s, compute synchronous availability multiplication (<code>A^N</code> under independent failures), verify internal East-West HMAC signatures + W3C <code>traceparent</code> propagation, run compensating actions on partial failure, and spot a Distributed Monolith via lockstep deployments and shared domain libraries (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2</a>).</li>
  <li>I can pick between Broker topology (decoupled fan-out like RFID check-in) and Mediator topology (explicit workflow control and compensation like high-voltage oscilloscope booking) while guarding against Pinball Architecture loops and God Mediators (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3</a>).</li>
  <li>I can protect Event-Driven consumers against at-least-once duplicates (<code>processed_events</code> idempotency), poison pills (bounded retries + DLQ), out-of-order updates (partition keys), forged topics (Topic ACL + HMAC), and invisible chains (<code>correlationId</code> + <code>causationId</code>) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3</a>).</li>
  <li>I can distinguish Space-Based in-memory grids + Data Pumps from plain Redis cache-aside, prevent active-active replication data collisions using partitioned single-owner routing and <code>noeviction</code>, and defend Serverless workloads against cold starts, PostgreSQL connection storms, recursive Denial-of-Wallet loops, and 24/7 cost inversion (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Lesson 4.4</a>).</li>
  <li>I can calculate <code>staticQuanta</code> and <code>effectiveSyncQuanta</code> to expose fake microservices, prioritize 1–3 focused architecture drivers instead of giving every characteristic a weight of 5, align deployable count with team size (Conway's Law), and clear all six Chapter 4 gates honestly in a Hybrid 2-Quanta architecture (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a> · <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating "more containers or more queues" as automatic scalability and decoupling.</strong> The most tempting wrong answers in Chapter 4 all sound modern on the surface: running <code>ALTER TABLE RENAME COLUMN</code> directly on a shared table during a rolling deploy, packaging shared domain models into <code>@labflow/shared-domain-models</code> across microservices, trusting a pure Broker topology to automatically roll back inventory when a downstream processor fails, trusting active-active asynchronous replication for the last scarce seat, letting 30 serverless instances open direct PostgreSQL pools without a proxy or concurrency cap, writing processed uploads back into the same trigger prefix, or declaring 7–8 containers sharing one database (or chained synchronously) to be "independent microservices" for a 4-student team on a 6 GB VPS. Always trace data ownership, synchronous failure coupling, idempotency, and operational tax before choosing.</p></div>

<h3>Chapter 4 recap map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">4.1 · Service-Based</span><span class="lz-t">Pragmatic middle ground</span><span class="lz-d">4–12 coarse domain services, shared DB discipline (single writer, Expand-and-Contract views, pool budget &lt;= 80%), and why it drops Enterprise SOA's ESB (ADR-0024).</span></div>
  <div class="lz-step"><span class="lz-k">4.2 · Microservices</span><span class="lz-t">Data ownership &amp; real tax</span><span class="lz-d">Database-per-Service, API composition/events, <code>A^N</code> sync availability decay, W3C <code>traceparent</code>, East-West HMAC, compensation, and blocking Distributed Monoliths (ADR-0025).</span></div>
  <div class="lz-step"><span class="lz-k">4.3 · Event-Driven</span><span class="lz-t">Broker vs. Mediator</span><span class="lz-d">Decoupled fan-out vs. central workflow compensation, <code>processed_events</code> idempotency, bounded retries + DLQ, partition-key ordering, Topic ACL/HMAC, and causal trace trees (ADR-0026).</span></div>
  <div class="lz-step"><span class="lz-k">4.4 · Space &amp; Serverless</span><span class="lz-t">Two extreme styles</span><span class="lz-d">In-memory Processing Units + Data Pumps + partitioned single-owner routing; FaaS + BaaS cold starts, DB proxy + concurrency cap, DoW prefix split, and cost inversion (ADR-0027).</span></div>
  <div class="lz-step"><span class="lz-k">4.5 · Choosing a Style</span><span class="lz-t">Stars, Conway &amp; Quanta</span><span class="lz-d">Focused top-3 weighted scoring, team cognitive load (Conway 1968), static vs. effective sync Architecture Quanta, MonolithFirst, and Hybrid 2-Quanta LabFlow (ADR-0028).</span></div>
  <div class="lz-step"><span class="lz-k">4.6 · Lab 4</span><span class="lz-t">Six-gate audit &amp; Milestone 4</span><span class="lz-d">Clearing G1–G6 on LabFlow's semester-opening registration &amp; PDF certificate slice with <code>ADR-0029</code> before diving inside the core in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chapter 5 (Hexagonal &amp; Clean Architecture)</a>.</span></div>
</div>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices — Martin Fowler &amp; James Lewis (2014)</span><span class="lc-sub">Foundational essay on decentralized data management, smart endpoints and dumb pipes, evolutionary design, and the operational prerequisites for microservices.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">What do you mean by "Event-Driven"? — Martin Fowler (2017)</span><span class="lc-sub">Distinguishes the four meanings of event-driven architecture and explains why pure event notification can obscure end-to-end workflows.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech — Scaling Up the Audio/Video Monitoring Service (2023)</span><span class="lc-sub">Official engineering report showing how consolidating one high-throughput Step Functions/Lambda/S3 monitoring pipeline into a single process cut infrastructure cost for that specific workload.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Cloud Design Patterns</span><span class="lc-sub">Official pattern catalog covering Competing Consumers, Saga compensation, Throttling, Choreography vs. Orchestration, and Resilient Distributed Services.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Kiểm tra tư duy kiến trúc phân tán Chương 4 qua các log kiểm toán thật</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn mọi bài học của Chương 4 theo đúng thứ tự: kỷ luật dùng chung CSDL, Expand-and-Contract và ngân sách connection pool trong Service-Based (4.1), Database-per-Service, tính sẵn sàng nhân chập, Zero Trust nội bộ và nhận diện Distributed Monolith trong Microservices (4.2), đánh đổi Broker vs. Mediator và bù trừ lỗi trong kiến trúc hướng sự kiện (4.3), chống trùng idempotency, hàng đợi gói lỗi DLQ, thứ tự theo partition key, ACL/HMAC và truy vết nhân–quả trong EDA (4.3), lưới dữ liệu trong RAM Space-Based, Data Pump và chống xung đột dữ liệu (4.4), khởi động nguội Serverless, bão kết nối CSDL, vòng lặp Denial-of-Wallet và đảo chiều chi phí (4.4), Quantum kiến trúc, bảng chấm sao có trọng số và Định luật Conway (4.5), cùng kiểm toán 6 cổng phân tán Lab 4 và quyết định Mốc dự án 4 (4.6).</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Mọi câu hỏi đều rút trực tiếp từ log chạy thật và log kiểm toán của Chương 4, kho mã LabFlow AI và ràng buộc vận hành thật của <code>cuongthai.com</code>. Nếu làm sai câu nào, bạn bấm thẳng vào bài tương ứng bên dưới để ôn kỹ trước khi sang Chương 5 (Clean, hexagonal và onion architecture).</p>
  <p>↪ <strong>Bản đồ ôn lại (sai câu nào → ôn bài nào):</strong> Câu 1 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1 (Service-Based)</a> · Câu 2 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2 (Microservices)</a> · Câu 3–4 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3 (Hướng sự kiện EDA)</a> · Câu 5–6 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Bài 4.4 (Space-Based &amp; Serverless)</a> · Câu 7 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5 (Chọn phong cách &amp; Quantum)</a> · Câu 8 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6 (Kiểm toán phân tán &amp; Mốc 4)</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi kiểm soát được CSDL dùng chung trong Kiến trúc Dựa trên Dịch vụ (Service-Based) mà không rơi vào hỗn loạn — giữ đúng một chủ ghi mỗi bảng, nâng cấp lược đồ theo Expand-and-Contract (mở rộng trước, thu gọn sau) qua View tương thích (<code>v_lab_rooms_v1</code>), giữ ngân sách kết nối <code>sum(replicas * poolMax) &lt;= 80% max_connections</code>, và dùng proxy mỏng thay vì tự dựng lại ESB cồng kềnh của Enterprise SOA (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Bài 4.1</a>).</li>
  <li>Tôi giải thích được vì sao Database-per-Service (mỗi dịch vụ một CSDL riêng) cấm SQL <code>JOIN</code> chéo, tự tính được tính sẵn sàng nhân chập <code>A^N</code> (giả định lỗi độc lập), kiểm chữ ký HMAC nội bộ (East-West Zero Trust) + truyền <code>traceparent</code> chuẩn W3C, chạy hành động bù trừ khi lỗi bán phần, và nhận diện Distributed Monolith (nguyên khối phân tán) qua tỉ lệ deploy song hành và thư viện miền dùng chung (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2</a>).</li>
  <li>Tôi chọn đúng lúc nào dùng topology Broker (phát tán lỏng như quẹt thẻ RFID) và lúc nào phải dùng topology Mediator (điều phối tập trung có bù trừ như đặt thiết bị điện áp cao), đồng thời tránh được vòng lặp Pinball Architecture và phản mẫu God Mediator (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3</a>).</li>
  <li>Tôi bảo vệ được hệ hướng sự kiện trước giao lặp ít nhất một lần (chống trùng <code>processed_events</code>), gói tin độc (thử lại có trần + DLQ), lệch thứ tự (partition key), giả mạo topic (Topic ACL + chữ ký HMAC) và chuỗi sự kiện mù dấu (<code>correlationId</code> + <code>causationId</code>) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3</a>).</li>
  <li>Tôi phân biệt rạch ròi lưới dữ liệu trong RAM Space-Based + Data Pump với Redis cache-aside thông thường, chặn xung đột dữ liệu (data collision) bằng định tuyến phân mảnh một chủ sở hữu + chính sách <code>noeviction</code>, và phòng thủ được cho Serverless trước khởi động nguội (cold start), bão kết nối PostgreSQL, vòng lặp cạn ví (Denial of Wallet) và đảo chiều chi phí tải đều 24/7 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-4-space-serverless">Bài 4.4</a>).</li>
  <li>Tôi tự tính được <code>staticQuanta</code> và <code>effectiveSyncQuanta</code> để vạch trần "microservices giả", chọn tập trung 1–3 đặc tính chủ đạo thay vì gán trọng số 5 cho mọi cột, khớp số dịch vụ với cỡ đội (Định luật Conway), và vượt trọn 6 cổng Chương 4 một cách trung thực trong mô hình Lai 2-Quantum (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a> · <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-6-lab">Lab 4.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi "nhiều container hơn hoặc nhiều hàng đợi hơn" là tự động mở rộng tốt và lỏng ghép nối.</strong> Những đáp án sai dễ chọn nhất ở Chương 4 nghe bề ngoài đều rất "hiện đại": chạy thẳng <code>ALTER TABLE RENAME COLUMN</code> trên bảng dùng chung khi đang deploy cuốn chiếu, đóng gói model nghiệp vụ vào thư viện <code>@labflow/shared-domain-models</code> dùng chung cho nhiều microservice, tin rằng topology Broker thuần sẽ tự hoàn tác kho khi bộ xử lý phía sau báo lỗi, tin nhân bản bất đồng bộ chủ động–chủ động cho suất phòng cuối cùng, thả 30 phiên bản hàm serverless mở pool thẳng vào PostgreSQL mà không có proxy hay trần đồng thời, ghi tệp kết quả ngược vào đúng tiền tố kích hoạt ban đầu, hoặc gọi 7–8 container dùng chung 1 CSDL (hay gọi đồng bộ nối đuôi nhau) là "microservices độc lập" cho đội 4 sinh viên trên VPS 6 GB. Luôn soi quyền sở hữu dữ liệu, ghép nối lỗi đồng bộ, tính chống trùng và thuế vận hành trước khi chốt đáp án.</p></div>

<h3>Mạch kiến thức Chương 4</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">4.1 · Service-Based</span><span class="lz-t">Trung dung thực dụng</span><span class="lz-d">4–12 dịch vụ miền thô, kỷ luật CSDL chung (một chủ ghi, View Expand-and-Contract, trần pool &lt;= 80%) và lý do bỏ ESB của Enterprise SOA (ADR-0024).</span></div>
  <div class="lz-step"><span class="lz-k">4.2 · Microservices</span><span class="lz-t">Sở hữu dữ liệu &amp; thuế thật</span><span class="lz-d">Database-per-Service, ghép API/sự kiện, suy giảm sẵn sàng <code>A^N</code>, W3C <code>traceparent</code>, HMAC nội bộ, bù trừ lỗi và chặn Distributed Monolith (ADR-0025).</span></div>
  <div class="lz-step"><span class="lz-k">4.3 · Hướng sự kiện</span><span class="lz-t">Broker vs. Mediator</span><span class="lz-d">Phát tán lỏng vs. điều phối có bù trừ, chống trùng <code>processed_events</code>, thử lại giới hạn + DLQ, thứ tự partition key, Topic ACL/HMAC và cây nhân–quả (ADR-0026).</span></div>
  <div class="lz-step"><span class="lz-k">4.4 · Space &amp; Serverless</span><span class="lz-t">Hai cực phân tán</span><span class="lz-d">Processing Unit RAM + Data Pump + phân mảnh một chủ; FaaS + BaaS với cold start, DB proxy + trần đồng thời, tách tiền tố chống DoW và đảo chiều chi phí (ADR-0027).</span></div>
  <div class="lz-step"><span class="lz-k">4.5 · Chọn phong cách</span><span class="lz-t">Chấm sao, Conway &amp; Quantum</span><span class="lz-d">Trọng số tập trung top-3, tải nhận thức cỡ đội (Conway 1968), Quantum tĩnh vs. đồng bộ, tư duy MonolithFirst và kiến trúc Lai 2-Quantum LabFlow (ADR-0028).</span></div>
  <div class="lz-step"><span class="lz-k">4.6 · Lab 4</span><span class="lz-t">Kiểm toán 6 cổng &amp; Mốc 4</span><span class="lz-d">Vượt trọn G1–G6 trên chiến dịch Mở cổng Đăng ký Lab &amp; Sinh Chứng chỉ PDF kèm <code>ADR-0029</code> trước khi đi sâu vào lõi ứng dụng ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chương 5 (Hexagonal &amp; Clean Architecture)</a>.</span></div>
</div>

<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices — Martin Fowler &amp; James Lewis (2014)</span><span class="lc-sub">Bài viết nền tảng về quản trị dữ liệu phi tập trung, smart endpoints &amp; dumb pipes, thiết kế tiến hoá và điều kiện vận hành bắt buộc của microservices.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/201701-event-driven.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">What do you mean by "Event-Driven"? — Martin Fowler (2017)</span><span class="lc-sub">Phân tách bốn nghĩa của hướng sự kiện và chỉ rõ vì sao thông báo sự kiện thuần dễ làm luồng nghiệp vụ tổng thể trở nên vô hình.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech — Chuyển dịch vụ giám sát âm thanh/video về một khối (2023)</span><span class="lc-sub">Báo cáo kỹ thuật chính thức của đội Prime Video cho thấy việc gom một luồng Step Functions/Lambda/S3 lưu lượng lớn về một tiến trình đã cắt giảm chi phí hạ tầng cho riêng bài toán đó ra sao.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Mẫu thiết kế đám mây</span><span class="lc-sub">Danh mục chính thức về Competing Consumers, bù trừ Saga, Throttling, Choreography vs. Orchestration và phòng thủ lỗi trong hệ phân tán.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Lesson 4.1, running 01-service-based-runtime.ts and 02-schema-ownership-auditor.ts on LabFlow's 4-service Service-Based deployment (1 shared DB) prints (excerpt):\n--- Flow A: Independent Processes & Fault Isolation ---\n  ai-assistant-svc    -> status=503 exitCode=137 (simulated OOM crash)\n  booking-after-crash -> status=200 ok=true pid=38531 | faultIsolation=PASS\n--- Flow B: Shared-Table Breaking Migration vs Expand-and-Contract ---\n  [BREAKING RENAME] telemetry-service v1.0 -> status=500 error=\"no such column: room_code\"\n  [EXPAND-CONTRACT] telemetry-service v1.0 (via v_lab_rooms_v1) -> status=200 | booking-service v2.0 (via lab_code) -> status=201\n--- Flow C & Audit services-bad -> FAIL (5 violations) ---\n  [CONNECTION_POOL_OVERCOMMIT] Sum(replicas * poolMax) = 180 exceeds safe threshold 80 (80% of max_connections=100)\n  [DESTRUCTIVE_MIGRATION_ON_SHARED_TABLE] ALTER TABLE shared_lab_rooms RENAME COLUMN\n  [CROSS_SERVICE_CODE_IMPORT] telemetry-service imports ../booking-service/worker.ts\n  [SHARED_TABLE_WRITE_VIOLATION] telemetry-service writes to bk_bookings; ai-assistant-service writes to inv_equipment\nWhich governance set keeps this Service-Based architecture healthy without prematurely splitting into four separate databases or rebuilding an Enterprise SOA ESB?|||Ở Bài 4.1, chạy 01-service-based-runtime.ts và 02-schema-ownership-auditor.ts trên mô hình Kiến trúc Dựa trên Dịch vụ (Service-Based) gồm 4 dịch vụ dùng chung 1 CSDL của LabFlow in ra (trích đoạn):\n--- Flow A: Tiến trình độc lập & Cô lập lỗi ---\n  ai-assistant-svc    -> status=503 exitCode=137 (mô phỏng OOM crash)\n  booking-after-crash -> status=200 ok=true pid=38531 | faultIsolation=PASS\n--- Flow B: Di trú phá vỡ bảng chung vs Expand-and-Contract ---\n  [BREAKING RENAME] telemetry-service v1.0 -> status=500 error=\"no such column: room_code\"\n  [EXPAND-CONTRACT] telemetry-service v1.0 (qua v_lab_rooms_v1) -> status=200 | booking-service v2.0 (qua lab_code) -> status=201\n--- Flow C & Kiểm toán services-bad -> FAIL (5 vi phạm) ---\n  [CONNECTION_POOL_OVERCOMMIT] Sum(replicas * poolMax) = 180 vượt ngưỡng an toàn 80 (80% của max_connections=100)\n  [DESTRUCTIVE_MIGRATION_ON_SHARED_TABLE] ALTER TABLE shared_lab_rooms RENAME COLUMN\n  [CROSS_SERVICE_CODE_IMPORT] telemetry-service import ../booking-service/worker.ts\n  [SHARED_TABLE_WRITE_VIOLATION] telemetry-service ghi vào bk_bookings; ai-assistant-service ghi vào inv_equipment\nBộ kỷ luật nào giữ kiến trúc Service-Based này khoẻ mạnh mà không phải vội tách 4 CSDL riêng hay dựng lại ESB (Enterprise Service Bus — trục tích hợp trung tâm) của Enterprise SOA?",
            "options": [
              "Raise PostgreSQL max_connections to 500 without capping per-service pools, let every service write directly to bk_bookings and inv_equipment for fewer HTTP hops, and run ALTER TABLE RENAME during a single rolling deploy|||Tăng max_connections của PostgreSQL lên 500 mà không đặt trần pool từng dịch vụ, cho mọi dịch vụ ghi thẳng vào bk_bookings và inv_equipment cho đỡ gọi HTTP, và chạy ALTER TABLE RENAME ngay trong một lần deploy cuốn chiếu",
              "Insert a central Enterprise Service Bus (ESB) containing booking and inventory orchestration rules between the four services, and bundle all four services' ORM models into one shared npm package to keep column renames in sync|||Chèn một trục tích hợp trung tâm ESB chứa luật điều phối đặt phòng và kho vào giữa bốn dịch vụ, rồi đóng gói toàn bộ ORM model của bốn dịch vụ vào một gói npm dùng chung để mọi lần đổi tên cột luôn đồng bộ",
              "Enforce single writer per table (plus least-privilege DB roles), evolve shared_lab_rooms via Expand-and-Contract + v_lab_rooms_v1, cap sum(replicas * poolMax) <= 80% (or use PgBouncer), and forbid cross-service source imports|||Khoá đúng một chủ ghi mỗi bảng (kèm role CSDL tối thiểu quyền), nâng cấp shared_lab_rooms theo Expand-and-Contract + view v_lab_rooms_v1, khống chế sum(replicas * poolMax) <= 80% (hoặc dùng PgBouncer), và cấm import chéo mã nguồn",
              "Merge all four processes back into one single OS process so ai-assistant-svc OOM exitCode=137 shares RAM with booking-service, because a shared database means independent processes can never provide fault isolation|||Gộp cả bốn tiến trình về lại đúng một tiến trình OS duy nhất để ai-assistant-svc OOM exitCode=137 dùng chung RAM với booking-service, vì đã dùng chung một CSDL thì tách tiến trình cũng không bao giờ cô lập được lỗi"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 4.1): Service-Based Architecture (typically 4–12 coarse-grained domain services sharing a relational DB, Richards & Ford 2020) delivers real process-level fault isolation (ai-assistant-svc crashing with exitCode=137 leaves booking-service serving HTTP 200) and keeps single-DB ACID transactions — PROVIDED the shared database is strictly governed. That requires: (1) Single Writer per Table reinforced by least-privilege PostgreSQL roles (stopping telemetry-service from writing bk_bookings), (2) Expand-and-Contract migrations (add lab_code, backfill/dual-write, expose view v_lab_rooms_v1 so telemetry v1.0 stays HTTP 200 while booking v2.0 uses lab_code, and drop room_code only after all readers upgrade), (3) Connection Pool Budgeting (sum(replicas * poolMax) <= 80% of max_connections — e.g., 64/100 instead of 180/100 — and PgBouncer transaction pooling when scaling), and (4) Zero cross-service source imports or central ESB. Option B is the most tempting trap: adding an ESB with business rules reintroduces Enterprise SOA's central bottleneck, and a shared ORM domain package forces lockstep deployments across all four services.|||Đáp án C đúng (Bài 4.1): Kiến trúc Dựa trên Dịch vụ (Service-Based — thường gồm 4–12 dịch vụ miền thô dùng chung CSDL quan hệ theo Richards & Ford 2020) vẫn cho cô lập lỗi cấp tiến trình thật sự (ai-assistant-svc sập exitCode=137 mà booking-service vẫn trả HTTP 200) và giữ giao dịch ACID đơn CSDL — VỚI ĐIỀU KIỆN CSDL dùng chung có kỷ luật chặt: (1) Một chủ ghi mỗi bảng kèm PostgreSQL role tối thiểu quyền (chặn telemetry-service ghi trộm bk_bookings), (2) Nâng cấp lược đồ kiểu Expand-and-Contract (mở rộng trước, thu gọn sau: thêm cột lab_code, đồng bộ dữ liệu, mở view v_lab_rooms_v1 cho telemetry v1.0 giữ HTTP 200 song song với booking v2.0 dùng lab_code, rồi mới gỡ room_code khi mọi bên đọc đã lên bản mới), (3) Ngân sách Connection Pool (sum(replicas * poolMax) <= 80% max_connections — ví dụ 64/100 thay vì 180/100 — kết hợp PgBouncer transaction pooling khi cần), và (4) Cấm import chéo mã nguồn, không dựng ESB trung tâm. Phương án B là bẫy dễ chọn nhất: nhét ESB chứa luật nghiệp vụ sẽ kéo lại nút cổ chai của Enterprise SOA, còn gói ORM dùng chung sẽ ép cả bốn dịch vụ phải deploy cùng lúc."
          },
          {
            "question": "In Lesson 4.2, running 01-db-per-service-runtime.ts and 02-distributed-monolith-auditor.ts prints (excerpt):\n=== 3–5. Security, Partial Failure & Availability Multiplication ===\n  attackResult status=403 error=INVALID_SERVICE_SIGNATURE (forged role=admin caller=avatar-upload-svc)\n  step1 reserveEquipment remainingQty=3 -> step2 quotaServiceCall status=503 PROCESS_EXITED_137 -> step3 compensationRelease remainingQty=4 compensated=true\n  sla=99.9% syncHops=10 combined=99.004% downtimePerYear=87.21h (assuming independent failures)\n=== AUDIT microservices-bad (distributed monolith) -> verdict=FAIL violations=5 ===\n  [SHARED_DATABASE_ACCESS] booking-svc references foreign database \"inventory_db\" directly\n  [MISSING_TRACE_PROPAGATION] booking-svc drops traceparent/x-trace-id on outbound sync calls\n  [SHARED_DOMAIN_LIBRARY] 4 services share \"@labflow/shared-domain-models\" (lockstep upgrades)\n  [SYNC_CHAIN_TOO_DEEP] depth=3 (booking -> inventory -> quota -> audit) exceeds limit 2\n  [LOCKSTEP_DEPLOYMENT_RISK] 4/5 releases (80%) deployed multiple services together (limit 25%)\nWhat is the right architectural diagnosis and remediation for microservices-bad?|||Ở Bài 4.2, chạy 01-db-per-service-runtime.ts và 02-distributed-monolith-auditor.ts in ra (trích đoạn):\n=== 3–5. Bảo mật, Lỗi bán phần & Tính sẵn sàng nhân chập ===\n  attackResult status=403 error=INVALID_SERVICE_SIGNATURE (giả mạo role=admin từ avatar-upload-svc)\n  step1 reserveEquipment remainingQty=3 -> step2 quotaServiceCall status=503 PROCESS_EXITED_137 -> step3 compensationRelease remainingQty=4 compensated=true\n  sla=99.9% syncHops=10 combined=99.004% downtimePerYear=87.21h (giả định lỗi độc lập)\n=== AUDIT microservices-bad (distributed monolith) -> verdict=FAIL violations=5 ===\n  [SHARED_DATABASE_ACCESS] booking-svc chọc thẳng vào CSDL ngoài \"inventory_db\"\n  [MISSING_TRACE_PROPAGATION] booking-svc không truyền traceparent/x-trace-id khi gọi đồng bộ\n  [SHARED_DOMAIN_LIBRARY] 4 dịch vụ dùng chung \"@labflow/shared-domain-models\" (ép nâng cấp đồng loạt)\n  [SYNC_CHAIN_TOO_DEEP] độ sâu chuỗi đồng bộ=3 (booking -> inventory -> quota -> audit) vượt trần 2\n  [LOCKSTEP_DEPLOYMENT_RISK] 4/5 lượt phát hành (80%) phải deploy nhiều dịch vụ cùng lúc (trần 25%)\nChẩn đoán và hướng xử lý kiến trúc nào ĐÚNG cho microservices-bad?",
            "options": [
              "Diagnose a Distributed Monolith: enforce Database-per-Service, replace the shared domain lib with versioned contracts, cut sync depth asynchronously, propagate W3C traceparent, keep HMAC + compensation — or step back to Modular/Service-Based|||Chẩn đoán Distributed Monolith: siết Database-per-Service, bỏ thư viện miền chung dùng hợp đồng phiên bản, cắt chuỗi đồng bộ sang bất đồng bộ, truyền W3C traceparent, giữ HMAC + bù trừ — hoặc lùi về Modular/Service-Based",
              "It is already valid Microservices because each container runs in its own OS process; simply raise the CI lockstepDeploymentRatio limit from 25% to 90% and allow read-only SQL queries into inventory_db so booking-svc avoids network latency|||Đây đã là Microservices đúng chuẩn vì mỗi container chạy tiến trình OS riêng; chỉ cần nới trần lockstepDeploymentRatio trong CI từ 25% lên 90% và cho booking-svc đọc chỉ-đọc thẳng vào inventory_db để đỡ tốn độ trễ mạng",
              "Replace compensationRelease with a cross-database SQL ROLLBACK spanning inventory.sqlite and quota.sqlite, disable East-West HMAC signature checks inside the private Docker network for speed, and chain 10 synchronous services with 3x retries at every hop|||Thay compensationRelease bằng một câu SQL ROLLBACK trải qua cả inventory.sqlite lẫn quota.sqlite, tắt kiểm chữ ký HMAC nội bộ trong mạng Docker riêng cho nhanh, và nối chuỗi 10 dịch vụ đồng bộ kèm thử lại 3 lần ở từng chặng",
              "Split the 4 services further into 12 entity-per-table nano-services (one microservice per database table) so @labflow/shared-domain-models becomes smaller, while keeping the 3-hop synchronous chain so audit-svc always writes before returning HTTP 201|||Tách tiếp 4 dịch vụ thành 12 nano-service mỗi bảng một dịch vụ để gói @labflow/shared-domain-models nhỏ đi, đồng thời giữ nguyên chuỗi đồng bộ 3 chặng để audit-svc lúc nào cũng ghi xong trước khi trả HTTP 201"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 4.2): microservices-bad exhibits all textbook symptoms of a Distributed Monolith — paying full network latency, partial failure, and operational tax while losing independent deployment (80% lockstep releases, shared domain library, foreign DB access). True Microservices enforce Database-per-Service (replacing cross-DB JOINs with API Composition, Event-Carried State Transfer, or CQRS read models), independent versioned contracts (Expand-and-Contract), short synchronous chains (because availability decays multiplicatively as A^N — 99.9%^10 drops to 99.004% = 87.21h/year — and offloading audit-svc asynchronously cuts the chain), W3C traceparent propagation for distributed waterfalls, Zero Trust East-West authentication (HMAC/mTLS blocking forged X-User-Role: admin headers with HTTP 403), and domain compensation (RELEASE_EQUIPMENT) when quota-svc crashes with PROCESS_EXITED_137. And if the team is too small to carry this operational tax, stepping back to Modular Monolith or Service-Based is the mature architectural call (as Segment 2018 and Shopify 2019 illustrate). Option B is the most tempting trap because read-only cross-DB queries look harmless, yet they couple inventory_db's internal schema directly to booking-svc and perpetuate lockstep deployments.|||Đáp án A đúng (Bài 4.2): microservices-bad có đủ triệu chứng kinh điển của Distributed Monolith (nguyên khối phân tán) — chịu trọn thuế độ trễ mạng, lỗi bán phần và vận hành nhưng lại mất quyền triển khai độc lập (80% deploy song hành, thư viện miền dùng chung, đọc thẳng CSDL dịch vụ khác). Microservices thật đòi hỏi Database-per-Service (thay SQL JOIN chéo bằng API Composition, Event-Carried State Transfer hoặc CQRS), hợp đồng API độc lập có phiên bản (Expand-and-Contract), cắt ngắn chuỗi gọi đồng bộ (vì tính sẵn sàng nhân chập A^N suy giảm nhanh — 99,9%^10 tụt còn 99,004% = 87,21 giờ/năm — đẩy audit-svc sang bất đồng bộ giúp cắt chuỗi), truyền W3C traceparent để dựng biểu đồ thác, xác thực Zero Trust nội bộ (HMAC/mTLS chặn giả mạo header X-User-Role: admin bằng HTTP 403), và hành động bù trừ (RELEASE_EQUIPMENT) khi quota-svc sập PROCESS_EXITED_137. Và nếu cỡ đội không đủ sức gánh thuế vận hành này, lùi về Modular Monolith hay Service-Based là lựa chọn trưởng thành (như bài học từ Segment 2018 và Shopify 2019). Phương án B là bẫy dễ dính nhất vì nhiều người tưởng đọc chỉ-đọc vào inventory_db là vô hại, nhưng nó cột chặt lược đồ nội bộ của inventory vào booking-svc và kéo dài cảnh deploy song hành."
          },
          {
            "question": "In Lesson 4.3, running 01-broker-vs-mediator-runtime.ts compares two Event-Driven topologies on LabFlow AI (excerpt):\n=== 1. BROKER TOPOLOGY (NO COORDINATOR): LAB CHECK-IN FAN-OUT ===\n  [broker:power-controller] enabled bench power room=LAB-A301 corr=corr-checkin-42\n  [broker:energy-meter] plugged-in listener tracking voltage=24V eventId=evt-pwr-1001 causedBy=evt-chk-1001\n  [broker:attendance-service] marked present | [broker:telemetry-collector] started sensor stream\n=== 2. BROKER FAILURE TRAP: NO COORDINATOR -> ORPHANED INVENTORY ===\n  [broker:inventory-processor] reserved OSC-204 remainingStock=4\n  [DLQ] shunted eventId=evt-inv-2001 consumer=quota-processor attempts=3 reason=\"INSUFFICIENT_HOURS student=SE180999\"\n  brokerLeakCheck stockBefore=5 stockAfterFailure=4 leakedUnits=1\n=== 3. MEDIATOR TOPOLOGY (CENTRAL COORDINATOR): SAFE BOOKING + ROLLBACK ===\n  [mediator:RUN-02] step=2 inventory reserved OSC-204 stock=3\n  [mediator:RUN-02] step=3 quota FAILED (INSUFFICIENT_HOURS(1<3)) -> compensated inventory stock=4\n  mediatorCompensatedResult status=COMPENSATED stockBefore=4 stockAfter=4 leakedUnits=0\nHow should LabFlow combine Broker and Mediator topologies (ADR-0026)?|||Ở Bài 4.3, chạy 01-broker-vs-mediator-runtime.ts so sánh hai topology Hướng sự kiện (Event-Driven Architecture) trên LabFlow AI (trích đoạn):\n=== 1. TOPOLOGY BROKER (KHÔNG AI ĐIỀU PHỐI): PHÁT TÁN CHECK-IN PHÒNG LAB ===\n  [broker:power-controller] bật nguồn bàn LAB-A301 corr=corr-checkin-42\n  [broker:energy-meter] bộ lắng nghe cắm nóng theo dõi điện áp=24V eventId=evt-pwr-1001 causedBy=evt-chk-1001\n  [broker:attendance-service] điểm danh | [broker:telemetry-collector] mở luồng cảm biến\n=== 2. BẪY LỖI BROKER: KHÔNG BỘ ĐIỀU PHỐI -> RÒ RỈ TỒN KHO ===\n  [broker:inventory-processor] giữ máy OSC-204 remainingStock=4\n  [DLQ] đẩy sang DLQ eventId=evt-inv-2001 consumer=quota-processor attempts=3 lý do=\"INSUFFICIENT_HOURS student=SE180999\"\n  brokerLeakCheck stockBefore=5 stockAfterFailure=4 leakedUnits=1\n=== 3. TOPOLOGY MEDIATOR (CÓ BỘ ĐIỀU PHỐI): ĐẶT THIẾT BỊ AN TOÀN + BÙ TRỪ ===\n  [mediator:RUN-02] bước=2 giữ máy OSC-204 stock=3\n  [mediator:RUN-02] bước=3 trừ hạn mức THẤT BẠI (INSUFFICIENT_HOURS(1<3)) -> bù trừ trả kho stock=4\n  mediatorCompensatedResult status=COMPENSATED stockBefore=4 stockAfter=4 leakedUnits=0\nLabFlow nên kết hợp hai topology Broker và Mediator ra sao theo ADR-0026?",
            "options": [
              "Use pure Broker for everything including high-voltage OSC-204 booking, because once quota-processor sends evt-inv-2001 to inventory.reserved.v1.dlq the message broker automatically rolls back inventory-processor's SQLite table|||Dùng Broker thuần cho mọi luồng kể cả đặt máy điện áp cao OSC-204, vì khi quota-processor đẩy evt-inv-2001 sang inventory.reserved.v1.dlq thì message broker sẽ tự động rollback bảng SQLite của inventory-processor",
              "Use one giant God Mediator for every event in LabFlow — including RFID check-in fan-out, energy-meter analytics, and direct SQL updates to all processor tables — so every new listener only requires editing that central mediator|||Dùng một God Mediator khổng lồ duy nhất cho mọi sự kiện của LabFlow — kể cả phát tán check-in RFID, bộ đo năng lượng energy-meter và cập nhật SQL trực tiếp vào bảng của mọi bộ xử lý — để thêm listener mới chỉ việc sửa mediator trung tâm",
              "Eliminate asynchronous events entirely and make door-scanner call power-controller, energy-meter, attendance-service, and telemetry-collector via nested synchronous HTTP requests so every failure throws an immediate 500|||Bỏ hẳn sự kiện bất đồng bộ và cho door-scanner gọi đồng bộ HTTP nối tiếp sang power-controller, energy-meter, attendance-service và telemetry-collector để mọi lỗi đều ném ngay HTTP 500",
              "Use Hybrid EDA: Broker for independent fan-out like RFID check-in (hot-plugging energy-meter with 0 edits to door-scanner) and a scoped, thin Mediator for multi-step booking workflows needing cmd.inventory.release.v1 compensation (leakedUnits=0)|||Dùng EDA Lai (Hybrid EDA): Broker cho luồng phát tán độc lập như check-in RFID (cắm nóng energy-meter sửa 0 dòng ở door-scanner) và Mediator mỏng giới hạn phạm vi cho luồng đặt thiết bị nhiều bước cần lệnh bù trừ cmd.inventory.release.v1 (leakedUnits=0)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 4.3): Broker and Mediator are complementary trade-offs (Richards & Ford 2020), not mutually exclusive religions. Pure Broker maximizes decoupling and extensibility — ideal for RFID check-in fan-out where energy-meter plugs into bench.power_enabled.v1 without editing door-scanner. However, Broker has no central workflow owner: when quota-processor rejects SE180999 (INSUFFICIENT_HOURS) and shunts evt-inv-2001 to DLQ, inventory-processor never hears about it and OSC-204 leaks 1 unit (stock 5 -> 4). A scoped Mediator solves multi-step business workflows by sending explicit commands (cmd.safety.verify.v1 -> cmd.inventory.reserve.v1 -> cmd.quota.deduct.v1) and issuing cmd.inventory.release.v1 on failure (status=COMPENSATED, leakedUnits=0) — while staying thin (orchestrating state transitions only, never absorbing domain SQL or becoming a God Mediator / disguised ESB). Option A is the most tempting trap because developers often mistakenly assume a Dead-Letter Queue reverses earlier committed writes in upstream processors.|||Đáp án D đúng (Bài 4.3): Broker và Mediator là hai đánh đổi bổ trợ nhau (Richards & Ford 2020), không phải chọn một bỏ một. Broker thuần cho ghép nối lỏng và khả năng mở rộng tối đa — rất hợp cho phát tán check-in RFID khi cắm nóng energy-meter vào topic bench.power_enabled.v1 mà không sửa door-scanner. Nhưng Broker không có người giữ trạng thái quy trình: khi quota-processor từ chối SE180999 (INSUFFICIENT_HOURS) và đẩy evt-inv-2001 vào DLQ, inventory-processor không hề hay biết và bị rò rỉ 1 máy OSC-204 (tồn kho 5 -> 4). Một Mediator mỏng, giới hạn đúng phạm vi giải quyết luồng nghiệp vụ nhiều bước bằng các lệnh tường minh (cmd.safety.verify.v1 -> cmd.inventory.reserve.v1 -> cmd.quota.deduct.v1) và phát lệnh bù trừ cmd.inventory.release.v1 khi lỗi (status=COMPENSATED, leakedUnits=0) — đồng thời chỉ điều phối chuyển trạng thái chứ không ôm SQL nghiệp vụ để tránh biến thành God Mediator / ESB trá hình. Phương án A là bẫy dễ chọn nhất vì nhiều người nhầm đẩy sự kiện sang DLQ sẽ tự động hoàn tác giao dịch đã commit ở bộ xử lý trước đó."
          },
          {
            "question": "In Lesson 4.3, running 01-broker-vs-mediator-runtime.ts (Sections 4–5) and 02-eda-topology-auditor.ts prints (excerpt):\n=== 4. FAILURE RESILIENCE, SECURITY & CAUSAL OBSERVABILITY ===\n  [broker:attendance-service] DUPLICATE_IGNORED eventId=evt-chk-1001 | attendanceRowsForSE180123=1 powerRelayEvents=1\n  [DLQ] shunted eventId=evt-poison-666 attempts=3 dlq=lab.checked_in.v1.dlq | healthyFollowUpDelivered=true\n  securityAclCheck accepted=false reason=\"ACL_DENIED producer=campus-weather-adapter topic=safety.cert.verified.v1\"\n  securitySigCheck accepted=false reason=\"INVALID_SIGNATURE producer=safety-service\"\n  partitionOrderCheck key=BK-77 withoutKey=\"booking.cancelled.v1 -> booking.created.v1\" withPartitionKey=\"booking.created.v1 -> booking.cancelled.v1\" partition=0\n=== AUDIT labflow-eda-bad -> verdict=FAIL violations=6 ===\n  [EVENT_CYCLE_DETECTED] bench.power_enabled.v1 -> sensor.alert.v1 -> lighting.reset.v1 -> bench.power_enabled.v1\n  [UNBOUNDED_BROKER_CHAIN] maxBrokerChainDepth=4 exceeds limit=3\n  [MISSING_TOPIC_ACL_OR_SIGNATURE] | [MISSING_DLQ_POLICY] | [MISSING_IDEMPOTENCY_GUARD] | [MISSING_CAUSATION_TRACE]\nWhich design rule set accurately protects an Event-Driven system against all six failure and attack classes above?|||Ở Bài 4.3, chạy 01-broker-vs-mediator-runtime.ts (Mục 4–5) và 02-eda-topology-auditor.ts in ra (trích đoạn):\n=== 4. CHỐNG LỖI, BẢO MẬT & QUAN SÁT NHÂN–QUẢ ===\n  [broker:attendance-service] DUPLICATE_IGNORED eventId=evt-chk-1001 | attendanceRowsForSE180123=1 powerRelayEvents=1\n  [DLQ] đẩy eventId=evt-poison-666 sau attempts=3 sang lab.checked_in.v1.dlq | healthyFollowUpDelivered=true\n  securityAclCheck accepted=false lý do=\"ACL_DENIED producer=campus-weather-adapter topic=safety.cert.verified.v1\"\n  securitySigCheck accepted=false lý do=\"INVALID_SIGNATURE producer=safety-service\"\n  partitionOrderCheck key=BK-77 không khoá=\"booking.cancelled.v1 -> booking.created.v1\" có partitionKey=\"booking.created.v1 -> booking.cancelled.v1\" partition=0\n=== AUDIT labflow-eda-bad -> verdict=FAIL violations=6 ===\n  [EVENT_CYCLE_DETECTED] bench.power_enabled.v1 -> sensor.alert.v1 -> lighting.reset.v1 -> bench.power_enabled.v1\n  [UNBOUNDED_BROKER_CHAIN] maxBrokerChainDepth=4 vượt trần=3\n  [MISSING_TOPIC_ACL_OR_SIGNATURE] | [MISSING_DLQ_POLICY] | [MISSING_IDEMPOTENCY_GUARD] | [MISSING_CAUSATION_TRACE]\nBộ quy tắc thiết kế nào bảo vệ chính xác hệ hướng sự kiện trước đủ cả sáu nhóm lỗi và tấn công trên?",
            "options": [
              "Set infinite retries without a DLQ so evt-poison-666 never drops, use wildcard topic ACLs so any adapter can publish safety events quickly, and rely on correlationId alone because causationId duplicates the exact same value|||Đặt thử lại vô hạn không cần DLQ để evt-poison-666 không bao giờ bị bỏ sót, mở wildcard topic ACL cho mọi adapter phát sự kiện an toàn cho nhanh, và chỉ cần correlationId vì causationId luôn trùng y hệt giá trị đó",
              "Use durable processed_events (PK consumer + event_id), cap retries + DLQ for poison pills, partition by BK-77, enforce Topic ACL + HMAC, pass correlationId + causationId, and block cycles / deep chains in CI|||Dùng bảng processed_events (PK consumer + event_id), giới hạn thử lại + DLQ cho gói độc, phân vùng theo BK-77, siết Topic ACL + HMAC, truyền đủ correlationId + causationId, và chặn vòng lặp / chuỗi sâu trong CI",
              "Keep processed_events only in a Node.js in-memory Set for speed, distribute BK-77's created and cancelled events round-robin across all partitions for higher throughput, and break the feedback loop by dropping every second sensor.alert.v1 at random|||Chỉ giữ processed_events trong một biến Set trên RAM Node.js cho nhanh, rải sự kiện created và cancelled của BK-77 xoay vòng qua mọi partition cho tăng thông lượng, và cắt vòng lặp phản hồi bằng cách bỏ ngẫu nhiên cứ hai gói sensor.alert.v1 thì vứt một",
              "Switch all topics to fire-and-forget at-most-once delivery (like plain Redis Pub/Sub) so duplicate deliveries and poison pills disappear naturally, eliminating the need for processed_events, DLQs, partition keys, or causal trace headers|||Chuyển toàn bộ topic sang gửi-rồi-quên tối đa một lần (at-most-once như Redis Pub/Sub trần) để trùng lặp và gói tin độc tự biến mất, bỏ hẳn nhu cầu processed_events, DLQ, partition key lẫn header truy vết nhân–quả"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 4.3): Common production brokers (Kafka by default, SQS Standard, RabbitMQ with manual acks) deliver at-least-once, so consumers MUST deduplicate atomically in durable storage (processed_events PK (consumer, event_id), ensuring evt-chk-1001 is processed once and does not re-emit evt-pwr-1001). Poison pills (evt-poison-666) must hit a bounded retry cap (attempts=3) and move to a DLQ so healthy follow-up events (LAB-B202) keep flowing instead of blocking the partition forever. Ordering for a single aggregate (BK-77: created before cancelled) requires routing by entity partition key so all events for BK-77 land on partition 0. Sensitive topics like safety.cert.verified.v1 need BOTH Topic ACLs (blocking campus-weather-adapter) and HMAC signatures (blocking tampered payloads). Finally, correlationId groups the entire transaction family while causationId records the direct parent event/command ID (building a causal tree instead of a flat log), and CI graph checks catch infinite Pinball loops (EVENT_CYCLE_DETECTED) and overly deep broker chains (UNBOUNDED_BROKER_CHAIN). Option A is the most tempting trap: infinite retries freeze the partition on one poison message (head-of-line blocking), and dropping causationId loses parent-child causality inside branching event trees.|||Đáp án B đúng (Bài 4.3): Các broker phổ biến (Kafka mặc định, SQS Standard, RabbitMQ khi ack thủ công) giao phát ít nhất một lần (at-least-once), nên consumer bắt buộc phải tự khử trùng nguyên tử trên lưu trữ bền bỉ (bảng processed_events với khoá chính (consumer, event_id), giữ evt-chk-1001 chỉ chạy một lần và không phát lặp evt-pwr-1001). Gói tin độc (evt-poison-666) phải có trần thử lại (attempts=3) rồi rẽ sang DLQ (Dead-Letter Queue — hàng đợi gói lỗi) để các sự kiện sạch phía sau (LAB-B202) tiếp tục chảy thay vì kẹt cứng partition. Thứ tự cho cùng một thực thể (BK-77: created trước cancelled) cần partition key (khoá phân vùng) để mọi sự kiện của BK-77 vào chung partition 0. Topic nhạy cảm như safety.cert.verified.v1 phải có đủ cả Topic ACL (chặn campus-weather-adapter) lẫn chữ ký HMAC (chặn sửa tải trọng). Cuối cùng, correlationId gom cả gia đình luồng việc còn causationId ghi đúng mã sự kiện/lệnh cha trực tiếp (dựng được cây nhân–quả), và bộ quét đồ thị CI chặn sớm vòng lặp Pinball vô hạn (EVENT_CYCLE_DETECTED) lẫn chuỗi broker quá sâu (UNBOUNDED_BROKER_CHAIN). Phương án A là bẫy dễ mắc nhất: thử lại vô hạn làm một gói độc khoá chết cả partition, còn bỏ causationId sẽ không truy ra sự kiện nào sinh ra sự kiện nào khi luồng rẽ nhánh."
          },
          {
            "question": "In Lesson 4.4, running 01-space-vs-serverless-runtime.ts (Parts 1–2) and 02-space-serverless-auditor.ts on LabFlow's semester-opening flash spike prints (excerpt):\n=== PART 1: SPACE-BASED FLASH SPIKE (60 REQUESTS, 40 SEATS) ===\n  directCentralDbBurst requests=60 pool=4 queueLimit=20 accepted=24 timedOut503=36\n  spaceGridInMemory    requests=60 seats=40 ramBooked=40 ramSoldOut=20 queuedInDataPump=40\n  dataWriterFlush      batches=3 sqlitePersisted=40 pendingPumpQueue=0 durableMatch=true\n=== PART 2: SPACE-BASED DATA COLLISION (LAST OSCILLOSCOPE OSC-204) ===\n  replicatedAsyncGrid  lagMs=15 initialStock=1 approved=2 buyers=[SE180101@PU-A,SE180202@PU-B] collisions=1 oversoldBy=1\n  partitionedOwnerGrid key=OSC-204 owner=PU-1 approved=1 rejected=[SE180202:SOLD_OUT] collisions=0 oversoldBy=0\n=== AUDIT labflow-anti-pattern-bad -> FAIL ===\n  [SPACE_DATA_COLLISION_RISK] hotMutableKeys on replicated-async-active-active grid\n  [SPACE_UNPROTECTED_GRID] tls=false acl=false dirtyEviction=allkeys-lru\n  [SPACE_MISSING_WARMUP_READER] processing units accept live traffic without Data Reader warm-up readiness gate\nWhich architectural analysis of Space-Based Architecture is accurate?|||Ở Bài 4.4, chạy 01-space-vs-serverless-runtime.ts (Phần 1–2) và 02-space-serverless-auditor.ts cho đỉnh tải mở cổng đăng ký đầu kỳ của LabFlow in ra (trích đoạn):\n=== PHẦN 1: ĐỈNH TẢI SPACE-BASED (60 YÊU CẦU, 40 CHỖ) ===\n  directCentralDbBurst requests=60 pool=4 queueLimit=20 accepted=24 timedOut503=36\n  spaceGridInMemory    requests=60 seats=40 ramBooked=40 ramSoldOut=20 queuedInDataPump=40\n  dataWriterFlush      batches=3 sqlitePersisted=40 pendingPumpQueue=0 durableMatch=true\n=== PHẦN 2: XUNG ĐỘT DỮ LIỆU SPACE-BASED (MÁY HIỆN SÓNG CUỐI OSC-204) ===\n  replicatedAsyncGrid  lagMs=15 initialStock=1 approved=2 buyers=[SE180101@PU-A,SE180202@PU-B] collisions=1 oversoldBy=1\n  partitionedOwnerGrid key=OSC-204 owner=PU-1 approved=1 rejected=[SE180202:SOLD_OUT] collisions=0 oversoldBy=0\n=== AUDIT labflow-anti-pattern-bad -> FAIL ===\n  [SPACE_DATA_COLLISION_RISK] khoá nóng thay đổi liên tục trên lưới replicated-async-active-active\n  [SPACE_UNPROTECTED_GRID] tls=false acl=false dirtyEviction=allkeys-lru\n  [SPACE_MISSING_WARMUP_READER] Processing Unit nhận lưu lượng thật trước khi Data Reader nạp ấm xong\nNhận định kiến trúc nào CHÍNH XÁC về Space-Based Architecture (kiến trúc dựa trên không gian bộ nhớ)?",
            "options": [
              "Space-Based moves burst writes off the central DB via RAM Processing Units + async Data Pumps; scarce keys like OSC-204 need partitioned single-owner routing (collisions=0), TLS+ACL, noeviction, and Data Reader warm-up|||Space-Based gỡ ghi đột biến khỏi CSDL nhờ Processing Unit RAM + Data Pump ghi sau; khoá khan hiếm OSC-204 cần phân mảnh một chủ (collisions=0), bật TLS+ACL, chính sách noeviction và nạp ấm Data Reader trước khi nhận tải",
              "Space-Based is identical to Redis cache-aside on a single Express backend, and setting dirtyEviction=allkeys-lru is recommended because evicting oldest queued Data Pump writes frees RAM safely without losing bookings|||Space-Based thực chất giống hệt Redis cache-aside gắn trên một backend Express, và đặt dirtyEviction=allkeys-lru là nên làm vì đuổi bớt các bản ghi Data Pump cũ nhất giúp giải phóng RAM an toàn mà không làm mất lượt đặt phòng",
              "Keeping replicatedAsyncGrid (active-active) is always safer than partitionedOwnerGrid because copying stock=1 to both PU-A and PU-B guarantees zero overselling even when network replication has 15 ms of lag|||Giữ lưới replicatedAsyncGrid (chủ động–chủ động) lúc nào cũng an toàn hơn partitionedOwnerGrid vì nhân bản stock=1 sang cả PU-A lẫn PU-B sẽ đảm bảo không bao giờ bán lố ngay cả khi mạng nhân bản có độ trễ 15 ms",
              "Processing Units should start accepting bookings immediately on empty RAM before Data Readers load existing rows from PostgreSQL, because any duplicate booking will automatically resolve itself once Data Writers flush batches later|||Processing Unit nên nhận đặt phòng ngay khi RAM còn trống trước khi Data Reader kịp tải dữ liệu cũ từ PostgreSQL lên, vì mọi lượt đặt trùng sẽ tự động hoá giải khi Data Writer đẩy lô ghi xuống sau đó"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 4.4): Unlike Redis cache-aside (which only caches reads while writes still hit PostgreSQL synchronously), Space-Based Architecture removes the central database from the synchronous write path by handling burst writes in Processing Unit RAM and flushing asynchronously via Data Pumps and Data Writers (turning 36 HTTP 503 timeouts into 40 cleanly persisted seats). However, Space-Based carries strict operational trade-offs: (1) Active-active async replication (lagMs=15) causes Data Collisions on scarce mutable keys like OSC-204 (both PU-A and PU-B read stock=1 and approve 2 buyers -> oversoldBy=1), so hot scarce keys need Partitioned Single-Owner routing via consistent hashing (all OSC-204 writes serialize on PU-1 -> collisions=0); (2) In-memory grids MUST enable TLS + ACL and use noeviction on dirty write-behind queues (allkeys-lru silently drops unpersisted bookings, losing committed user seats); and (3) Processing Units MUST pass a Data Reader warm-up readiness gate before receiving live traffic so cold nodes never see stock=0 or double-sell already-booked seats. Option B is the most tempting trap because developers frequently confuse Space-Based write-behind grids with plain Redis read caching and assume LRU eviction is safe on write-behind queues.|||Đáp án A đúng (Bài 4.4): Khác với Redis cache-aside (chỉ đệm đường đọc còn đường ghi vẫn đâm thẳng vào PostgreSQL đồng bộ), Space-Based gỡ CSDL trung tâm khỏi đường ghi đồng bộ bằng cách xử lý đỉnh ghi ngay trên RAM của Processing Unit rồi đẩy xuống đĩa bất đồng bộ qua Data Pump và Data Writer (biến 36 lỗi 503 thành 40 suất được lưu bền bỉ). Tuy nhiên, đánh đổi rất rõ: (1) Lưới nhân bản chủ động–chủ động bất đồng bộ (lagMs=15) gây xung đột dữ liệu (data collision) trên khoá khan hiếm như OSC-204 (cả PU-A và PU-B cùng thấy stock=1 rồi duyệt 2 người -> oversoldBy=1), nên khoá nóng cần định tuyến phân mảnh một chủ sở hữu bằng băm nhất quán (consistent hashing: mọi lệnh của OSC-204 về đúng PU-1 -> collisions=0); (2) Lưới RAM bắt buộc bật TLS + ACL và dùng chính sách noeviction (không tự đuổi khoá) cho hàng đợi ghi sau (allkeys-lru sẽ âm thầm vứt mất đơn đặt chưa kịp xuống đĩa); và (3) Processing Unit phải qua cổng sẵn sàng nạp ấm Data Reader trước khi nhận khách để tránh bán đè lên chỗ đã đặt. Phương án B là bẫy dễ chọn nhất vì hay nhầm Space-Based với Redis cache-aside và tưởng LRU là an toàn trên hàng đợi ghi sau."
          },
          {
            "question": "In Lesson 4.4, running 01-space-vs-serverless-runtime.ts (Parts 3–4, illustrative model) and 02-space-serverless-auditor.ts prints (excerpt):\n=== PART 3: SERVERLESS HAZARDS & GUARDRAILS ===\n  serverlessColdStartModel  node22-thin-fn coldMs=158 warmMs=18 | jvm-spring-no-snapstart coldMs=2422 warmMs=22\n  serverlessDirectDbStorm   instances=30 poolEach=5 pgMax=100 opened=100 rejectedTooManyClients=50\n  serverlessWithProxyAndCap burst=30 reservedConcurrency=10 throttledSync429=20 simulatedProxyBackendConns=20 rejectedTooManyClients=0\n  dowGuardBadSamePrefix     input=uploads/ output=uploads/ invocations=5 status=BLOCKED_RECURSION_LOOP\n  dowGuardCleanSplitPrefix  input=uploads/raw/ output=uploads/processed/ invocations=1 status=COMPLETED\n=== PART 4: ILLUSTRATIVE COST-INVERSION MODEL (BACK-OF-THE-ENVELOPE) ===\n  profile=bursty-pdf-certificates invocations=2000     serverlessUsd=0.00  alwaysOnUsd=12.00 cheaper=SERVERLESS\n  profile=sustained-24x7-iot-frames invocations=50000000 serverlessUsd=41.26 alwaysOnUsd=12.00 cheaper=ALWAYS_ON_CONTAINER\nHow should LabFlow apply Serverless as an architecture style (ADR-0027)?|||Ở Bài 4.4, chạy 01-space-vs-serverless-runtime.ts (Phần 3–4, mô hình ước lượng minh hoạ) và 02-space-serverless-auditor.ts in ra (trích đoạn):\n=== PHẦN 3: RỦI RO & HÀNG RÀO SERVERLESS ===\n  serverlessColdStartModel  node22-thin-fn coldMs=158 warmMs=18 | jvm-spring-no-snapstart coldMs=2422 warmMs=22\n  serverlessDirectDbStorm   instances=30 poolEach=5 pgMax=100 opened=100 rejectedTooManyClients=50\n  serverlessWithProxyAndCap burst=30 reservedConcurrency=10 throttledSync429=20 simulatedProxyBackendConns=20 rejectedTooManyClients=0\n  dowGuardBadSamePrefix     input=uploads/ output=uploads/ invocations=5 status=BLOCKED_RECURSION_LOOP\n  dowGuardCleanSplitPrefix  input=uploads/raw/ output=uploads/processed/ invocations=1 status=COMPLETED\n=== PHẦN 4: MÔ HÌNH ĐẢO CHIỀU CHI PHÍ MINH HOẠ (ƯỚC LƯỢNG) ===\n  profile=bursty-pdf-certificates invocations=2000     serverlessUsd=0.00  alwaysOnUsd=12.00 cheaper=SERVERLESS\n  profile=sustained-24x7-iot-frames invocations=50000000 serverlessUsd=41.26 alwaysOnUsd=12.00 cheaper=ALWAYS_ON_CONTAINER\nLabFlow nên áp dụng Serverless như một phong cách kiến trúc ra sao theo ADR-0027?",
            "options": [
              "Migrate the entire 24/7 IoT sensor ingestion pipeline AND core PostgreSQL booking API to Serverless FaaS without reservedConcurrency or a connection proxy, because pay-per-invocation serverless is always cheaper than an always-on container|||Chuyển cả luồng nhận cảm biến IoT chạy đều 24/7 lẫn API đặt phòng PostgreSQL lõi sang Serverless FaaS mà không cần reservedConcurrency hay connection proxy, vì tính tiền theo lượt gọi lúc nào cũng rẻ hơn container chạy thường trực",
              "Keep uploads/ as both the trigger input prefix and output prefix so object storage stays tidy, store session counters in global function memory to eliminate BaaS calls, and chain synchronous Function A -> Function B HTTP waits so callers never see 429|||Giữ chung tiền tố uploads/ cho cả đầu vào kích hoạt lẫn đầu ra cho gọn kho lưu trữ, lưu bộ đếm phiên vào biến toàn cục trong RAM hàm cho đỡ gọi BaaS, và nối hàm A gọi chờ đồng bộ hàm B để client không bao giờ gặp lỗi 429",
              "Use Serverless for bursty, stateless jobs (PDF certificates) with split prefixes (uploads/raw/ -> uploads/processed/), reservedConcurrency + DB proxy, and idempotency + DLQ; keep steady 24/7 IoT on an always-on container|||Dùng Serverless cho việc bùng phát, không trạng thái (chứng chỉ PDF) có tách tiền tố (uploads/raw/ -> uploads/processed/), reservedConcurrency + DB proxy và chống trùng + DLQ; giữ IoT 24/7 trên container thường trực",
              "Ban Serverless completely in every architecture because the Prime Video 2023 blog proved that FaaS and Step Functions are universally more expensive and slower than monoliths for every workload including 2,000 bursty PDF jobs per month|||Cấm hẳn Serverless trong mọi kiến trúc vì bài blog của đội Prime Video 2023 đã chứng minh FaaS và Step Functions lúc nào cũng đắt và chậm hơn nguyên khối cho mọi loại tải kể cả 2.000 lượt xuất PDF thưa thớt mỗi tháng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 4.4): Serverless (FaaS + BaaS) shines on bursty, infrequent, stateless, short-lived tasks (like generating 2,000 end-of-semester PDF certificates, scaling to zero when idle) — provided four architectural guardrails are enforced: (1) Split storage prefixes (uploads/raw/ -> uploads/processed/) + timeout + concurrency cap to prevent recursive Denial-of-Wallet (DoW) billing loops, (2) DB Connection Proxy (e.g., PgBouncer/RDS Proxy) + reservedConcurrency cap so bursts never exhaust PostgreSQL max_connections=100 (and use an explicit queue like SQS when async spikes should buffer rather than return sync 429), (3) Idempotency keys + DLQ for at-least-once event retries, and (4) Never chain synchronous Function A -> Function B waits (when Function A synchronously waits on Function B, A stays idle yet keeps getting billed while B runs — paying twice for one job) or hold critical state in ephemeral function RAM. Meanwhile, steady 24/7 high-volume workloads (like 50M IoT frames) suffer Cost Inversion ($41.26 vs $12.00 in the illustrative model) and belong on an always-on container — matching why the Prime Video team (2023) consolidated one specific high-throughput audio/video monitoring flow, without generalizing that to bursty low-volume jobs. Option D is the most tempting trap because readers often over-generalize Prime Video's 2023 case study into \"Serverless is always bad.\"|||Đáp án C đúng (Bài 4.4): Serverless (FaaS + BaaS) phát huy tối đa ở tác vụ bùng phát, thưa thớt, không trạng thái và chạy ngắn (như sinh 2.000 chứng chỉ PDF cuối kỳ, tự co về 0 khi rảnh) — kèm bốn hàng rào kiến trúc bắt buộc: (1) Tách tiền tố kho đối tượng (uploads/raw/ -> uploads/processed/) + timeout + trần đồng thời để chặn vòng lặp cạn ví (Denial of Wallet — DoW), (2) Dùng DB Connection Proxy (như PgBouncer/RDS Proxy) + reservedConcurrency để đợt tăng đột biến không đánh sập max_connections=100 của PostgreSQL (và đặt hàng đợi đệm như SQS nếu muốn xếp hàng tải bất đồng bộ thay vì trả 429 đồng bộ), (3) Khoá chống trùng (idempotency key) + DLQ cho cơ chế gọi lại at-least-once, và (4) Không để hàm A gọi đồng bộ chờ hàm B (hàm A vừa chờ vừa bị tính tiền trong lúc hàm B chạy — trả tiền hai lần cho một việc) cũng không giữ trạng thái sống còn trên RAM tạm của hàm. Ngược lại, tải đều 24/7 lưu lượng lớn (50 triệu gói IoT) sẽ gặp đảo chiều chi phí (Cost Inversion: 41,26 USD so với 12,00 USD trong mô hình minh hoạ) nên phải đặt trên container thường trực — khớp tinh thần báo cáo năm 2023 của đội Prime Video cho riêng một luồng giám sát âm thanh/video tải cao, chứ không khái quát thành cấm Serverless. Phương án D là bẫy dễ mắc nhất vì nhiều người suy diễn quá đà bài học Prime Video 2023 thành \"Serverless lúc nào cũng dở\"."
          },
          {
            "question": "In Lesson 4.5, running 01-style-scoring-and-quantum-sim.ts and 02-architecture-style-auditor.ts prints (excerpt; star scores below are illustrative weighted scores from Lesson 4.5, not an industry standard):\n=== PART 1–3: ILLUSTRATIVE WEIGHTED SCORING, QUANTUM ANALYZER & CONWAY OVERHEAD ===\n  Scenario A (4 FPTU students, 1 VPS 6 GB; top weights: simplicity/cost/ACID=5): #1 Modular Monolith 127/165 | #2 Service-Based 121/165\n  Scenario B (16 engineers; top weights: faultTolerance/deployability/ACID=5): #1 Service-Based 142/195 | Scenario C (48 engineers, 6 squads; deployability/scalability/faultTolerance/evolvability/modularity=5, simplicity/cost/ACID=1): #1 Microservices 156/175\n  naive-4-services-shared-db:          deployables=4 staticQuanta=1 effectiveSyncQuanta=1 primaryAvail=99.202%\n  sync-chain-3-services-separate-dbs:  deployables=3 staticQuanta=3 effectiveSyncQuanta=1 primaryAvail=98.802%\n  labflow-2-quanta-hybrid-adr0028:     deployables=2 staticQuanta=2 effectiveSyncQuanta=2 primaryAvail=99.9%\n  team=4 services=7 -> devsPerSvc=0.57 opsTax=33.5/120h (27.9%) status=OVERLOADED_SMALL_TEAM\n=== AUDIT labflow-resume-driven-bad -> FAIL (7 violations) ===\n  [TEAM_TO_QUANTUM_RATIO_EXCEEDED] teamSize=4 declared 7 services (heuristic max=2)\n  [FALSE_QUANTUM_SHARED_DB] | [SYNC_COUPLED_QUANTA] | [MISSING_TOP3_DRIVERS_OR_WEIGHTS] (5 primary drivers)\nWhy do BOTH naive-4-services-shared-db AND sync-chain-3-services-separate-dbs collapse to effectiveSyncQuanta=1, and what should a 4-student team choose (ADR-0028)?|||Ở Bài 4.5, chạy 01-style-scoring-and-quantum-sim.ts và 02-architecture-style-auditor.ts in ra (trích đoạn; các con số sao dưới đây là điểm minh hoạ theo trọng số của bài 4.5, không phải chuẩn ngành):\n=== PHẦN 1–3: CHẤM SAO TRỌNG SỐ MINH HOẠ, PHÂN TÍCH QUANTUM & THUẾ CONWAY ===\n  Kịch bản A (4 SV FPTU, 1 VPS 6 GB; trọng số cao nhất: simplicity/cost/ACID=5): #1 Modular Monolith 127/165 | #2 Service-Based 121/165\n  Kịch bản B (16 kỹ sư; trọng số cao nhất: faultTolerance/deployability/ACID=5): #1 Service-Based 142/195 | Kịch bản C (48 kỹ sư, 6 squad; deployability/scalability/faultTolerance/evolvability/modularity=5, simplicity/cost/ACID=1): #1 Microservices 156/175\n  naive-4-services-shared-db:          deployables=4 staticQuanta=1 effectiveSyncQuanta=1 primaryAvail=99.202%\n  sync-chain-3-services-separate-dbs:  deployables=3 staticQuanta=3 effectiveSyncQuanta=1 primaryAvail=98.802%\n  labflow-2-quanta-hybrid-adr0028:     deployables=2 staticQuanta=2 effectiveSyncQuanta=2 primaryAvail=99.9%\n  team=4 services=7 -> devsPerSvc=0.57 opsTax=33.5/120h (27.9%) status=OVERLOADED_SMALL_TEAM\n=== AUDIT labflow-resume-driven-bad -> FAIL (7 vi phạm) ===\n  [TEAM_TO_QUANTUM_RATIO_EXCEEDED] teamSize=4 khai báo 7 dịch vụ (ngưỡng gợi ý max=2)\n  [FALSE_QUANTUM_SHARED_DB] | [SYNC_COUPLED_QUANTA] | [MISSING_TOP3_DRIVERS_OR_WEIGHTS] (khai báo 5 đặc tính chủ đạo)\nVì sao CẢ naive-4-services-shared-db LẪN sync-chain-3-services-separate-dbs đều sụp về effectiveSyncQuanta=1, và đội 4 sinh viên nên chọn gì theo ADR-0028?",
            "options": [
              "Every separate Docker container automatically creates an independent Architecture Quantum regardless of database sharing or synchronous HTTP calls, so 7 services on a 6 GB VPS is optimal for a 4-student team to showcase Microservices|||Mỗi container Docker chạy riêng tự động tạo ra một Quantum kiến trúc (Architecture Quantum) độc lập bất kể có dùng chung CSDL hay gọi HTTP đồng bộ không, nên 7 dịch vụ trên VPS 6 GB là tối ưu để đội 4 sinh viên phô diễn Microservices",
              "Giving all 5+ architecture characteristics the maximum weight of 5 ensures zero blind spots in the star-rating matrix, and splitting 3 databases alone guarantees effectiveSyncQuanta=3 even when every booking calls inventory and AI synchronously|||Gán trọng số tối đa 5 cho cả 5+ đặc tính kiến trúc giúp bảng chấm sao không bỏ sót tiêu chí nào, và chỉ cần tách thành 3 CSDL riêng là chắc chắn đạt effectiveSyncQuanta=3 kể cả khi mọi lượt đặt phòng đều gọi đồng bộ inventory và AI",
              "Only shared databases collapse Architecture Quanta; mandatory synchronous HTTP chains between separate databases never merge operational availability or failure domains, so sync-chain-3-services-separate-dbs truly has 3 independent runtime quanta|||Chỉ việc dùng chung CSDL mới làm gộp Quantum kiến trúc; chuỗi gọi HTTP đồng bộ bắt buộc giữa các CSDL riêng không bao giờ kéo chung miền lỗi hay độ sẵn sàng, nên sync-chain-3-services-separate-dbs thực sự có 3 quantum vận hành độc lập",
              "Shared DB collapses staticQuanta to 1, while mandatory sync calls collapse effectiveSyncQuanta to 1 across 3 DBs; for 4 students on 1 VPS, focus top 1–3 drivers and pick Hybrid 2-Quanta (async queue) with ADR-0028 triggers|||CSDL chung kéo staticQuanta về 1, còn gọi đồng bộ bắt buộc kéo effectiveSyncQuanta về 1 dù tách 3 CSDL; với 4 SV trên 1 VPS, chốt 1–3 đặc tính chủ đạo và chọn Lai 2-Quantum (qua hàng đợi) kèm ngưỡng xem lại ADR-0028"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 4.5): An Architecture Quantum (Ford, Parsons, Kua; Richards & Ford 2020) is an independently deployable artifact with high functional cohesion, high static coupling, AND synchronous dynamic coupling. Therefore, 4 services sharing 1 DB collapse statically into staticQuanta=1, while 3 services with 3 separate DBs (staticQuanta=3) STILL collapse dynamically into effectiveSyncQuanta=1 if every booking synchronously waits on inventory and AI without fallback (dragging primaryAvail down to 98.802%). Only by separating BOTH data and runtime via an asynchronous bounded queue boundary does labflow-2-quanta-hybrid-adr0028 reach staticQuanta=2 and effectiveSyncQuanta=2 (keeping core booking at 99.9% even if the AI worker restarts or Cloudflare hits its ~100–125s 524 limit). Furthermore, Conway's Law (1968) warns that 4 students owning 7 services (< 0.6 dev/service, ~27.9% illustrative ops tax) drown in operational overhead. Note that the 127/165, 142/195, and 156/175 totals are illustrative weighted scores from Lesson 4.5, not an industry standard — they exist to show how prioritizing 1–3 focused drivers shifts the winning style, whereas weighting all characteristics equally at 5 hides trade-offs. Option C is the most tempting trap because engineers frequently think Database-per-Service alone guarantees independent quanta, overlooking synchronous dynamic coupling.|||Đáp án D đúng (Bài 4.5): Một Quantum kiến trúc (Architecture Quantum — theo Ford, Parsons, Kua; Richards & Ford 2020) là đơn vị triển khai độc lập có gắn kết chức năng cao, ghép nối tĩnh cao VÀ ghép nối động đồng bộ. Vì vậy, 4 dịch vụ dùng chung 1 CSDL bị gộp tĩnh về staticQuanta=1, còn 3 dịch vụ có 3 CSDL riêng (staticQuanta=3) VẪN bị gộp động về effectiveSyncQuanta=1 nếu mọi lệnh đặt phòng phải gọi chờ HTTP đồng bộ sang inventory và AI mà không có phương án dự phòng (kéo độ sẵn sàng xuống 98,802%). Chỉ khi tách CẢ dữ liệu lẫn đường chạy bằng biên hàng đợi bất đồng bộ có giới hạn thì labflow-2-quanta-hybrid-adr0028 mới đạt staticQuanta=2 và effectiveSyncQuanta=2 (giữ lõi đặt phòng ở 99,9% kể cả khi worker AI khởi động lại hoặc tránh giới hạn 524 ~100–125 giây của Cloudflare). Hơn nữa, Định luật Conway (1968) cảnh báo 4 sinh viên ôm 7 dịch vụ (< 0,6 dev/dịch vụ, ~27,9% thuế vận hành trong mô hình minh hoạ) sẽ kiệt sức vì tải nhận thức. Lưu ý các con số 127/165, 142/195 và 156/175 là điểm minh hoạ theo trọng số của bài 4.5, không phải chuẩn ngành — chúng chỉ để minh hoạ rằng chốt 1–3 đặc tính chủ đạo sẽ làm phong cách thắng cuộc thay đổi theo bối cảnh, còn gán trọng số 5 đều cho mọi đặc tính sẽ làm mất sạch đánh đổi. Phương án C là bẫy dễ chọn nhất vì nhiều người tưởng chỉ cần tách Database-per-Service là đã có quantum độc lập mà quên mất ghép nối động đồng bộ."
          },
          {
            "question": "In Lab 4.6 (Semester-Opening Lab Registration & Automated PDF Certificate campaign for LabFlow AI on 1 VPS 6 GB RAM with 4 students), running 01-audit-distributed-gate.ts starter fails ALL six gates (0/6):\n  [FAIL] G1: kit-inventory-svc writes reg_slots; pool=129/80; 20261206_drop_semester_code.sql drops column on shared_*\n  [FAIL] G2: sync depth=4; lockstep=0.75; unsigned East-West calls; missing traceparent; billing-svc reads registration.sqlite\n  [FAIL] G3: broker loop (registration->kit->quota->registration); uncompensated kit leak; no processed_events; dlqTopic=\"none\"\n  [FAIL] G4: replicated-async lagMs=15 oversells LAB-A101-S1; missing Data Pump; pdf-cert-fn 125 DB conns; certs/->certs/ DoW loop\n  [FAIL] G5: all characteristic weights=5; teamSize=4 assigned 8 services collapsing to staticQuanta=1, effectiveSyncQuanta=1; missing ADR-0029\n  [FAIL] G6: oversoldBy=1, forged admin status=200, leakedKits=2, dlqCount=0, dowStatus=BLOCKED_RECURSION_LOOP, rejectedTooManyClients=25\nWhich strategy clears all six Chapter 4 gates honestly and delivers Milestone 4?|||Ở Lab 4.6 (Chiến dịch Mở cổng Đăng ký Lab Đầu Học Kỳ & Sinh Chứng chỉ PDF Tự động cho LabFlow AI trên 1 VPS 6 GB RAM với đội 4 sinh viên), chạy 01-audit-distributed-gate.ts starter trượt CẢ sáu cổng (0/6):\n  [FAIL] G1: kit-inventory-svc ghi reg_slots; pool=129/80; 20261206_drop_semester_code.sql xoá cột bảng shared_*\n  [FAIL] G2: chuỗi đồng bộ sâu=4; lockstep=0.75; gọi nội bộ thiếu HMAC; rơi traceparent; billing-svc đọc registration.sqlite\n  [FAIL] G3: vòng lặp broker (registration->kit->quota->registration); rò rỉ kit không bù trừ; thiếu processed_events; dlqTopic=\"none\"\n  [FAIL] G4: replicated-async lagMs=15 bán lố LAB-A101-S1; thiếu Data Pump; pdf-cert-fn 125 kết nối DB; vòng lặp DoW certs/->certs/\n  [FAIL] G5: mọi đặc tính đều trọng số=5; teamSize=4 ôm 8 dịch vụ nhưng sụp còn staticQuanta=1, effectiveSyncQuanta=1; thiếu ADR-0029\n  [FAIL] G6: oversoldBy=1, header admin giả trả 200, leakedKits=2, dlqCount=0, dowStatus=BLOCKED_RECURSION_LOOP, rejectedTooManyClients=25\nChiến lược nào vượt trọn sáu cổng Chương 4 một cách trung thực và hoàn thành Mốc dự án 4?",
            "options": [
              "Raise the auditor thresholds (pool cap to 200, sync depth to 5, lockstep to 0.80) and stub out G6's runtime assertions so CI turns green in 5 minutes without changing migrations, East-West HMAC, or the 8-container topology|||Nới các ngưỡng trong bộ kiểm toán (trần pool lên 200, độ sâu đồng bộ lên 5, lockstep lên 0,80) và bỏ qua các phép kiểm chạy thật của G6 để CI chuyển xanh trong 5 phút mà không phải sửa migration, HMAC nội bộ hay cấu trúc 8 container",
              "Fix all 6 gates: Expand-and-Contract + pool <= 80 (G1); own DB, depth <= 2, HMAC + traceparent (G2); acyclic Mediator + processed_events + DLQ (G3); PU-1 + Data Pump + split certs/ + proxy (G4); Hybrid 2-Quanta + ADR-0029 (G5); green real E2E run, no stubbed assertions (G6)|||Sửa tận gốc 6 cổng: Expand-and-Contract + pool <= 80 (G1); CSDL riêng, sâu <= 2, HMAC + traceparent (G2); Mediator không vòng lặp + processed_events + DLQ (G3); PU-1 + Data Pump + tách certs/ + proxy (G4); Lai 2-Quantum + ADR-0029 (G5); chạy E2E thật xanh, không stub assertion (G6)",
              "Keep all 8 deployable services on the 6 GB VPS so the resume lists \"8-service Microservices,\" fix only G1's SQL drop script and G4's certs/ prefix, and turn off HMAC verification plus Data Pump writes to save container RAM|||Giữ nguyên cả 8 dịch vụ triển khai trên VPS 6 GB cho CV ghi \"Microservices 8 dịch vụ\", chỉ sửa tệp SQL xoá cột ở G1 với tiền tố certs/ ở G4, rồi tắt kiểm HMAC và bỏ Data Pump cho đỡ tốn RAM container",
              "Replace PostgreSQL, the Space Grid, and the Mediator entirely with one single Serverless function that reads raw PDF uploads, checks lab seats, reserves STM32 kits, and writes back to certs/ synchronously inside one 150-second HTTP request|||Thay toàn bộ PostgreSQL, Space Grid và Mediator bằng đúng một hàm Serverless duy nhất vừa đọc tệp PDF, kiểm chỗ lab, giữ kit STM32, vừa ghi ngược về certs/ đồng bộ ngay trong một HTTP request dài 150 giây"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lab 4.6 — Milestone 4): Passing Lab 4 honestly means treating the six gates as real architectural fitness functions rather than checklists to game. Fixing G1 stops breaking shared migrations and pool overcommit; fixing G2 removes Distributed Monolith coupling, enforces East-West HMAC (forged admin -> 403) and W3C traceparent; fixing G3 breaks the broker cycle, adds Mediator compensation (leakedKits=0), durable processed_events idempotency, bounded retry + DLQ (healthyAfterPoison=true), and correlationId/causationId; fixing G4 uses partitioned single-owner PU-1 + async Data Pump (collisions=0, sqlitePersisted=1) plus split certs/raw/ -> certs/rendered/ and proxy + reservedConcurrency (backendDbConns=16/100, invocations=1); fixing G5 right-sizes a 4-student team on a 6 GB VPS into a true Hybrid 2-Quanta architecture (staticQuanta=2, effectiveSyncQuanta=2, documented with rejected alternatives and revisit triggers in ADR-0029); and G6 proves all fixes via a real green E2E runtime run with no stubbed assertions (oversoldBy=0, sqlitePersisted=1, forged admin -> 403, leakedKits=0, duplicateIgnored=true, dlqCount=1 with healthyAfterPoison=true, dowStatus=COMPLETED_NO_LOOP, rejectedTooManyClients=0) — avoiding the real deployment/RAM hazards seen on cuongthai.com (Exited 137, concurrent deploy races, 1.8 GB disk exhaustion, Cloudflare 524). Option C is the most tempting trap: Resume-Driven Microservices (8 services for 4 students on 6 GB RAM) look impressive on slides yet collapse operational stability and security in production.|||Đáp án B đúng (Lab 4.6 — Mốc dự án 4): Vượt Lab 4 trung thực nghĩa là coi 6 cổng như những hàm đo thể trạng kiến trúc (fitness function) thật chứ không lách luật CI. Sửa G1 chặn migration phá bảng chung và vỡ pool; sửa G2 gỡ bỏ ghép nối Distributed Monolith, siết HMAC nội bộ (giả mạo admin -> 403) và W3C traceparent; sửa G3 cắt vòng lặp broker, dùng Mediator có bù trừ (leakedKits=0), chống trùng processed_events, thử lại giới hạn + DLQ (healthyAfterPoison=true) và correlationId/causationId; sửa G4 định tuyến phân mảnh một chủ PU-1 + Data Pump ghi sau (collisions=0, sqlitePersisted=1) cùng tách certs/raw/ -> certs/rendered/ và DB proxy + trần đồng thời (backendDbConns=16/100, invocations=1); sửa G5 co đúng cỡ đội 4 sinh viên trên VPS 6 GB thành kiến trúc Lai 2-Quantum thật (staticQuanta=2, effectiveSyncQuanta=2, ghi đủ phương án bị loại và ngưỡng xem lại trong ADR-0029); và G6 kiểm chứng bằng một lần chạy E2E thật xanh, không stub assertion (oversoldBy=0, sqlitePersisted=1, giả mạo admin -> 403, leakedKits=0, duplicateIgnored=true, dlqCount=1 kèm healthyAfterPoison=true, dowStatus=COMPLETED_NO_LOOP, rejectedTooManyClients=0) — tránh lặp lại các rủi ro thật đã xảy ra trên cuongthai.com (hết RAM Exited 137, đua deploy, cạn đĩa 1,8 GB, Cloudflare 524). Phương án C là bẫy dễ dính nhất: chạy theo Microservices cho đẹp CV (8 dịch vụ cho 4 sinh viên trên VPS 6 GB) khiến độ ổn định và bảo mật sập ngay khi vận hành thật."
          }
        ]
      },
    },
  ],
};
