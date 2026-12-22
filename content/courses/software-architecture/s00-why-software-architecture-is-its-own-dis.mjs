/**
 * software-architecture — Section 0 — Why software architecture is its own discipline / Mục 0 — Vì sao kiến trúc phần mềm là một nghề riêng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-software-architecture/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-01T20:57. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Why software architecture is its own discipline|||Mục 0 — Vì sao kiến trúc phần mềm là một nghề riêng",
  description: "Kiến trúc là gì, lịch sử, những thất bại do kiến trúc, và nối tiếp từ SWD392.",
  lessons: [
    {
      title: "Start here (1/2) — Software architecture in everyday words, its history, and failures caused by architecture|||Bắt đầu tại đây (1/2) — Kiến trúc phần mềm bằng lời đời thường, lịch sử, và những thất bại do kiến trúc",
      slug: "swarch-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu kiến trúc phần mềm là những quyết định khó đổi qua ví dụ đời thường, lịch sử 1968–2023, ba sự cố kinh điển, demo chạy thật đo phạm vi ảnh hưởng và lộ trình dự án LabFlow AI.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — Software architecture: everyday words, history & failures|||Bắt đầu tại đây (1/2) — Kiến trúc phần mềm: lời đời thường, lịch sử & thất bại
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Software Architecture</span>
<h2>Software architecture is not drawing boxes on a whiteboard — it is the decisions that are hardest to change</h2>
<p class="lead">Welcome. If you have already built a multi-file backend project in Node.js/TypeScript or Spring Boot, or studied UML and design patterns in SWD392, you have probably wondered what a software architect actually does all day. In about twenty-five minutes you will understand software architecture in everyday language, trace almost sixty years of its history, dissect three famous architecture-driven failures, run a live Node.js experiment that measures the cost of a bad boundary, and pick your capstone project for the course.</p>
<p>This lesson and <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Start here (2/2)</a> are the two front doors of the course. Here we focus on what architecture really is, where its ideas came from, what happens when boundaries go wrong, and how this course connects to the rest of the platform. Lesson (2/2) zooms into the career ladder from developer to architect, day-to-day responsibilities, and how to pace your study week by week.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-bat-dau-tai-day">SWD392 — Start here (1/2)</a> and <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Architecture styles</a>: basic definitions of architecture vs. design, UML, COMET, SOLID, GoF patterns, and the introductory catalogue of six styles (Layered, Client-Server, MVC, Pipe-and-Filter, Event-Driven, Microservices). We will not repeat those textbook summaries here — instead we go deeper into why boundaries fail in production, how to reason in trade-offs, how to enforce rules with code, and how to defend real designs.</p></div>

<h3>What software architecture really is — in everyday words first</h3>
<p>Picture building a four-storey house. Choosing the wall paint colour or swapping the kitchen curtains after you move in is annoying, but cheap: a weekend and a small bill. Moving a <strong>load-bearing column</strong> or rerouting the main plumbing shaft after four floors of concrete have cured is a different story — you risk cracking the entire structure, halting everything inside, and paying ten times the original budget.</p>
<p>Software has the exact same split. Renaming a helper function, changing a loop to <code>map()</code>, or swapping an internal sorting helper is wall paint: that is <em>detailed design</em>. Deciding which module owns which database table, whether two features communicate through an in-process function call or across a network queue, whether business rules sit inside HTTP controllers or inside an isolated domain core, or whether one server builds and runs everything together — those are your load-bearing columns. As Ralph Johnson (quoted often by Martin Fowler) put it: <strong>architecture is the important stuff — whatever is hard to change later</strong>.</p>
<p>In Richards and Ford's framework (which we unpack in detail in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Lesson 1.1</a>), architecture spans four concrete things: the <strong>structure</strong> of the system (monolith, modular monolith, microservices, event-driven), the <strong>architecture characteristics</strong> it must satisfy (the "-ilities" such as reliability, evolvability, deployability, latency), the <strong>architecture decisions</strong> that constrain how teams build, and the <strong>design principles</strong> that guide daily choices.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 4 — Line &amp; function</span><span class="lz-v">Variable names, loops, helper utilities. Cost to change: minutes. Scope: one file.</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 — Class &amp; pattern</span><span class="lz-v">SOLID, GoF patterns (Strategy, Factory), clean service methods. Cost to change: hours to a day. Scope: one module.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 — Module &amp; boundary</span><span class="lz-v">Dependency direction, ports/adapters, bounded contexts, who owns which tables. Cost to change: days to weeks. Scope: multiple modules.</span></div>
<div class="lz-layer"><span class="lz-k">Level 1 — System architecture</span><span class="lz-v">Deployment units (monolith vs. services), sync vs. async integration, data consistency model: ACID transactions vs. saga (multi-step workflow with compensating undo actions) and outbox (transactional outbox table storing events in the same DB transaction). Cost to change: weeks to months.</span></div>
</div>

<p><strong>What if…</strong> you are building a four-student capstone project like <strong>LabFlow</strong> (lab room booking, equipment checkout, IoT telemetry, AI assistant). What if every Express route handler imports Prisma directly and joins across booking, equipment, and user tables with raw SQL? Week 1 feels blazingly fast. By Week 10, the lecturer asks to track equipment maintenance history separately and enforce a hard rule that no student holds more than two active lab bookings across web and mobile. Suddenly, changing one column name breaks six controllers, nobody dares touch the booking query before the demo, and unit tests require booting a whole database just to test an <code>if (count &gt;= 2)</code> check.</p>
<p>Now flip the "what if": what if the same four students jump straight to six microservices with separate Docker containers, Kafka topics, and distributed sagas on Week 1? They spend six weeks wiring network retries, debugging missing logs across containers, and fixing local RAM crashes before a single room can be booked. Good architecture is not "maximum sophistication" — it is matching the shape of the system to the real constraints of the team and workload.</p>

<div class="note-ct"><strong>Real architecture decisions already running on cuongthai.com:</strong>
<ul>
<li><strong>Single VPS, clear responsibilities:</strong> Cloudflare (DNS + proxy) → nginx → Docker Compose on one 6 GB RAM VPS running Next.js, Express + TypeScript, PostgreSQL via Prisma, and Redis, with images/videos offloaded to Cloudflare R2 (no egress fees). No Kubernetes, no premature microservices — one engineer can understand and operate the entire box.</li>
<li><strong>Build on the home machine, not on the VPS:</strong> Docker images are built on a 12-core / 31 GB home machine, pushed to a registry, and the VPS only pulls and swaps containers. Why? Building directly on the VPS previously triggered Linux OOM kills (<code>exit 137</code>) during parallel builds, and Docker build cache swelled to 7.6 GB on the exact same disk storing PostgreSQL.</li>
<li><strong>Designing around Cloudflare's timeout (~100–125 s, error 524):</strong> long-running AI tasks cannot sit inside one blocking HTTP request; they must stream or run asynchronously in the background.</li>
<li><strong>Task-mapped LLM gateway:</strong> all AI calls go through one gateway where models are mapped by <em>job type</em> via environment variables (cheap model for background/machine-read jobs, stronger model for user-facing text), with automatic fallback across gateways and a circuit breaker on 401/403 (10-minute cooldown, 30-second probe). Swapping a broken model requires zero code changes.</li>
</ul>
<p>Notice that none of those decisions came from a trend blog. Each one answered a real constraint — RAM, disk, timeout, cost, or reliability.</p></div>

<h3>See it and run it yourself: measuring the "cost of change" in Node.js</h3>
<p>Talking about "hard to change" stays fuzzy until you measure it on real code. Let us compare two tiny implementations of the exact same LabFlow rule — <em>a student may hold at most two active lab bookings, and two students cannot book the same room slot</em> — using Node's built-in <code>node:sqlite</code> database.</p>
<p><em>Environment note:</em> Node runs <code>.ts</code> files natively with erasable TypeScript syntax (no <code>enum</code>, no <code>namespace</code>, no parameter properties like <code>private x</code>) by default from Node 23.6 and Node 22.18 (older Node 22 releases need <code>--experimental-strip-types</code>). Built-in <code>node:sqlite</code> works without a flag from Node 22.13 / 23.4. Every output below was measured live on the authoring machine (macOS arm64, Node 26.8.1) — timings on your laptop will differ, while the structural results will match.</p>
<p>In <code>src/tangled/</code>, three services (<code>booking-service.ts</code>, <code>equipment-service.ts</code>, <code>report-service.ts</code>) all import <code>node:sqlite</code> directly and embed table and column names (<code>lab_bookings</code>, <code>slot_time</code>). In <code>src/decoupled/</code>, the business rule and use case depend only on a <code>BookingRepository</code> interface (a <strong>port</strong>, like a standard wall socket), while SQLite lives inside one replaceable <strong>adapter</strong>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/tangled/booking-service.ts — DB and column names wired directly into business logic</span>
import { DatabaseSync } from 'node:sqlite';

export function reserveLabTangled(db: DatabaseSync, studentId: string, room: string, slotTime: string): string {
  const row = db
    .prepare('SELECT COUNT(*) AS cnt FROM lab_bookings WHERE student_id = ? AND status = ?')
    .get(studentId, 'ACTIVE') as { cnt: number };
  if (row.cnt &gt;= 2) {
    throw new Error('Student ' + studentId + ' already has ' + row.cnt + ' active bookings (max 2)');
  }
  const conflict = db
    .prepare('SELECT id FROM lab_bookings WHERE room = ? AND slot_time = ? AND status = ?')
    .get(room, slotTime, 'ACTIVE');
  if (conflict) throw new Error('Room ' + room + ' at ' + slotTime + ' is already booked');
  const res = db
    .prepare('INSERT INTO lab_bookings (student_id, room, slot_time, status) VALUES (?, ?, ?, ?)')
    .run(studentId, room, slotTime, 'ACTIVE');
  return 'BK-' + res.lastInsertRowid;
}

<span class="tok-comment">// src/decoupled/ports/booking-repository.ts — the socket: WHAT the core needs, not HOW</span>
export interface BookingRepository {
  findActiveByStudent(studentId: string): LabBooking[];
  hasActiveConflict(room: string, slotTime: string): boolean;
  save(booking: Omit&lt;LabBooking, 'id'&gt;): LabBooking;
}

<span class="tok-comment">// src/decoupled/application/reserve-lab.ts — zero SQLite, zero SQL, zero HTTP</span>
export function reserveLab(repo: BookingRepository, studentId: string, room: string, slotTime: string): LabBooking {
  const active = repo.findActiveByStudent(studentId);
  const conflict = repo.hasActiveConflict(room, slotTime);
  assertCanReserve(active, conflict, studentId, room, slotTime);
  return repo.save({ studentId, room, slotTime, status: 'ACTIVE' });
}</code></pre>

<p>Now run <code>01-compare-change-cost.ts</code> to execute both versions against a real in-memory SQLite database, run the decoupled version with a zero-DB <code>MemoryBookingRepo</code>, and scan the <strong>blast radius</strong> if we migrate storage to PostgreSQL/Prisma or rename <code>slot_time</code> to <code>starts_at</code>:</p>

<pre><code class="language-bash">node chay/swarch-0-8-bat-dau-tai-day/01-compare-change-cost.ts</code></pre>
<div class="out">=== 1. Tangled version (SQLite wired into every service) ===
Booked: BK-1
Booked: BK-2
Can borrow kit at 09:00: true
Room AL-201 total rows: 2
3rd booking blocked: Student SE180001 already has 2 active bookings (max 2)

=== 2. Decoupled version (same use case, two adapters) ===
With SqliteBookingRepo: BK-1
With MemoryBookingRepo (zero DB): MEM-1 MEM-2
3rd booking blocked (zero DB): Student SE180002 already has 2 active bookings (max 2)

=== 3. Blast radius if we switch DB or rename column "slot_time" ===
src/tangled:   3/3 files import node:sqlite | 2/3 know column "slot_time"
  - booking-service.ts [sqlite=true, col_slot_time=true]
  - equipment-service.ts [sqlite=true, col_slot_time=true]
  - report-service.ts [sqlite=true, col_slot_time=false]
src/decoupled: 1/5 files import node:sqlite | 1/5 know column "slot_time"
  - adapters/memory-booking-repo.ts [sqlite=false, col_slot_time=false]
  - adapters/sqlite-booking-repo.ts [sqlite=true, col_slot_time=true]
  - application/reserve-lab.ts [sqlite=false, col_slot_time=false]
  - domain/booking.ts [sqlite=false, col_slot_time=false]
  - ports/booking-repository.ts [sqlite=false, col_slot_time=false]</div>

<p>Look at section 3 of that output. Both versions produce the exact same behaviour for users today. Yet when a storage change arrives next month, <code>src/tangled</code> forces edits across <strong>3 out of 3</strong> business modules (every new feature adds another file to that blast radius), whereas <code>src/decoupled</code> contains the entire database secret inside <strong>1 single adapter file</strong>. Even better, <code>reserveLab</code> runs its business rules cleanly with <code>MemoryBookingRepo</code> and zero database setup.</p>
<p>How do teams stop a hurried developer from accidentally pasting <code>import { DatabaseSync } from 'node:sqlite'</code> back into <code>domain/booking.ts</code> at 2 a.m. before a deadline? With an automated <strong>architectural fitness function</strong> — a test that fails the CI build whenever a boundary rule is broken (covered deeply in <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>). Here is a real one written with Node's built-in <code>node:test</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-0-8-bat-dau-tai-day/02-architecture-fitness.test.ts</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { reserveLab } from './src/decoupled/application/reserve-lab.ts';
import { MemoryBookingRepo } from './src/decoupled/adapters/memory-booking-repo.ts';

const baseDir = import.meta.dirname;

function findBoundaryViolations(relDirs: string[], forbiddenPatterns: string[]): string[] {
  const violations: string[] = [];
  for (const rel of relDirs) {
    const dir = path.join(baseDir, rel);
    for (const entry of fs.readdirSync(dir).sort()) {
      if (!entry.endsWith('.ts')) continue;
      const src = fs.readFileSync(path.join(dir, entry), 'utf8');
      for (const pat of forbiddenPatterns) {
        if (src.includes(pat)) violations.push(rel + '/' + entry + ' imports forbidden "' + pat + '"');
      }
    }
  }
  return violations;
}

test('fitness: decoupled core (domain + application) never imports SQLite or adapters', () =&gt; {
  const violations = findBoundaryViolations(
    ['src/decoupled/domain', 'src/decoupled/application', 'src/decoupled/ports'],
    ['node:sqlite', '/adapters/'],
  );
  assert.deepEqual(violations, []);
});

<span class="tok-comment">// Run: node --test --test-reporter=spec chay/swarch-0-8-bat-dau-tai-day/02-architecture-fitness.test.ts</span></code></pre>
<div class="out">✔ fitness: decoupled core (domain + application) never imports SQLite or adapters (1.199417ms)
✔ fitness: detector catches all 3 SQLite leaks in src/tangled (0.331792ms)
✔ business rule: student cannot hold more than 2 active lab bookings (zero DB) (0.328792ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 96.019916</div>

<p><strong>On the Spring Boot / Java 21 side:</strong> Because this course also equips you for enterprise Java teams (such as FPT Software backend tracks), every architecture pattern we build in TypeScript/Node has a direct Spring Boot counterpart. First, here is the exact same port-and-domain core running in pure Java 21 (single-file execution with JDK 21):</p>

<pre><code class="language-java"><span class="tok-comment">// chay/swarch-0-8-bat-dau-tai-day/04-JavaPortDemo.java (runs directly with JDK 21)</span>
record LabBooking(String id, String studentId, String room, String slotTime, String status) {}

interface BookingRepository {
    List&lt;LabBooking&gt; findActiveByStudent(String studentId);
    boolean hasActiveConflict(String room, String slotTime);
    LabBooking save(String studentId, String room, String slotTime);
}

static LabBooking reserveLab(BookingRepository repo, String studentId, String room, String slotTime) {
    var active = repo.findActiveByStudent(studentId);
    if (active.size() &gt;= 2) {
        throw new IllegalStateException("Student " + studentId + " already has " + active.size() + " active bookings (max 2)");
    }
    if (repo.hasActiveConflict(room, slotTime)) {
        throw new IllegalStateException("Room " + room + " at " + slotTime + " is already booked");
    }
    return repo.save(studentId, room, slotTime);
}</code></pre>
<div class="out">Java 21 booked: JAVA-1
Java 21 booked: JAVA-2
Java 21 blocked: Student SE180002 already has 2 active bookings (max 2)</div>

<p>Inside a full Spring Boot project (Chapters 5 and 7), JPA annotations stay inside the adapter class, and <strong>ArchUnit</strong> enforces the exact same rule our <code>node:test</code> script just ran:</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + ArchUnit snippet (not executed here — requires Spring Boot &amp; ArchUnit</span>
<span class="tok-comment">// dependencies; the exact same boundary check and domain rule ran in Demos 1, 2 and 4 above)</span>
@Repository
class JpaBookingAdapter implements BookingRepository {
    private final SpringDataBookingJpa jpa;
    JpaBookingAdapter(SpringDataBookingJpa jpa) { this.jpa = jpa; }
    // maps JPA entities to/from domain LabBooking records
}

// ArchUnit fitness test (Chapter 5.4)
ArchRule domainMustNotDependOnJpa = noClasses()
    .that().resideInAPackage("..booking.domain..")
    .should().dependOnClassesThat().resideInAnyPackage("jakarta.persistence..", "..booking.adapter..");</code></pre>

<p><strong>Trade-off check &amp; first sample ADR:</strong> Notice we are NOT saying "put ports and adapters around every 20-line CRUD script". Separating ports and adapters adds extra files and mapping boilerplate; for a throwaway prototype or trivial admin table, direct Prisma calls are fine. For a core business domain with invariants and a multi-semester lifespan like LabFlow, the boundary pays for itself quickly. Here is how an architect records that choice in a short <strong>Architecture Decision Record (ADR)</strong> — a template you can copy straight into your own repository:</p>

<pre><code class="language-text"># ADR-0001: Start LabFlow as a Modular Monolith with Port/Adapter Core

- Status: Accepted (2026-12-01)
- Context: A 4-student team is building LabFlow (lab booking, equipment checkout, IoT telemetry,
  AI assistant) with one PostgreSQL database on a single VPS. Requirements will evolve every sprint.
- Decision: Build one deployable backend structured as a modular monolith. Separate modules by
  business domain (booking, equipment, telemetry) and isolate booking business rules behind a
  BookingRepository port enforced by an automated fitness test in CI.
- Options rejected:
  1. Microservices from day 1 — too much network, deployment, and debugging overhead for 4 people.
  2. Flat CRUD services importing ORM everywhere — cheap in week 1, high blast radius by week 10.
- Consequences:
  + Gain: Single deploy, ACID transactions inside a module, fast zero-DB unit tests for core rules,
    clean seam to extract a module into its own service later if load truly demands it.
  - Give up: Extra interface/adapter files and discipline to avoid cross-module table joins.
  - Revisit when: One module (e.g. IoT telemetry ingestion) needs independent scaling or a separate team.</code></pre>

<h3>Almost sixty years of history: where these ideas came from</h3>
<p>Software architecture did not appear out of nowhere with cloud computing or microservices. Almost every pattern you will use in this course is an answer to a painful lesson learned over nearly six decades. Knowing the timeline stops you from mistaking a 50-year-old principle for a passing hype word:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1968</span><div class="lz-nbody"><div class="lz-ntitle">Edsger W. Dijkstra (THE system) &amp; Melvin Conway</div><div class="lz-nsub">Dijkstra structured the THE multiprogramming operating system in strict layers so each layer could be reasoned about and verified independently. The same year, Melvin Conway published <em>"How Do Committees Invent?"</em>: organisations inevitably build systems whose structure mirrors their own communication structure (Conway's Law).</div></div></div>
<div class="lz-node"><span class="lz-badge">1972</span><div class="lz-nbody"><div class="lz-ntitle">David Parnas — Information Hiding</div><div class="lz-nsub">In his landmark paper on decomposing systems into modules, Parnas showed that splitting code by <em>decisions likely to change</em> (data formats, storage, external protocols) beats splitting by flowchart steps. Demo 1 above is Parnas's 1972 rule running in TypeScript.</div></div></div>
<div class="lz-node"><span class="lz-badge">1992</span><div class="lz-nbody"><div class="lz-ntitle">Dewayne Perry &amp; Alexander Wolf — Foundations</div><div class="lz-nsub">Published <em>"Foundations for the Study of Software Architecture"</em>, helping establish software architecture as its own engineering discipline built on elements, form, and rationale (why decisions were made).</div></div></div>
<div class="lz-node"><span class="lz-badge">1994</span><div class="lz-nbody"><div class="lz-ntitle">Gang of Four (GoF) — Design Patterns</div><div class="lz-nsub">Gamma, Helm, Johnson and Vlissides published 23 reusable class-level patterns (which you met in SWD392). Crucial distinction: GoF solves micro-structure inside a module; architecture governs the macro-structure across modules and runtime boundaries.</div></div></div>
<div class="lz-node"><span class="lz-badge">1995</span><div class="lz-nbody"><div class="lz-ntitle">Philippe Kruchten — The 4+1 View Model</div><div class="lz-nsub">Showed that one diagram cannot answer every stakeholder's questions: Logical, Process, Development, Physical views tied together by Scenarios (+1). This laid groundwork for ISO/IEC/IEEE 42010, arc42, and C4 (Chapter 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">1996</span><div class="lz-nbody"><div class="lz-ntitle">Mary Shaw &amp; David Garlan — Architecture Styles</div><div class="lz-nsub">Published <em>"Software Architecture: Perspectives on an Emerging Discipline"</em>, cataloguing recurring macro-structures such as pipes-and-filters, layered, event-based, and blackboard architectures (Chapters 3–4).</div></div></div>
<div class="lz-node"><span class="lz-badge">2003</span><div class="lz-nbody"><div class="lz-ntitle">Eric Evans — Domain-Driven Design (DDD)</div><div class="lz-nsub">Shifted focus from technical database tables to the business domain: ubiquitous language, bounded contexts, context maps, and aggregates (Chapters 6–7).</div></div></div>
<div class="lz-node"><span class="lz-badge">2005</span><div class="lz-nbody"><div class="lz-ntitle">Alistair Cockburn — Hexagonal Architecture</div><div class="lz-nsub">Formulated <em>Ports and Adapters</em> (2005) so business logic stays independent of UI, frameworks, and databases — later echoed by Jeffrey Palermo's Onion Architecture (2008) and Robert C. Martin's Clean Architecture article (2012) (Chapter 5).</div></div></div>
<div class="lz-node"><span class="lz-badge">2014</span><div class="lz-nbody"><div class="lz-ntitle">James Lewis &amp; Martin Fowler — Microservices (and modern practice)</div><div class="lz-nsub">Their March 2014 article crystallised the microservices style — independently deployable services organised around business capabilities. Alongside Michael Nygard's ADR article (2011), Alberto Brandolini's EventStorming (~2013), Fowler's four meanings of Event-Driven (2017), Team Topologies (2019), and Richards &amp; Ford (2020), this forms the modern toolkit of this course.</div></div></div>
</div>

<h3>Three famous failures and reversals caused by architecture</h3>
<p>Architecture mistakes rarely look dramatic on the day the decision is made. They hide quietly until launch day, a deployment slip, or a 10x traffic jump turns a structural flaw into a headline. Let us study three well-documented cases — and simulate the structural bug behind the first one right on your machine.</p>

<h4>1. Knight Capital Group (1 August 2012) — roughly $440 million lost in 45 minutes</h4>
<p>According to the U.S. Securities and Exchange Commission (SEC) enforcement order of October 2013, Knight Capital — then one of the largest U.S. equity market makers — deployed new order-routing software for the NYSE Retail Liquidity Program (RLP) across eight production servers. The deployment was performed manually, and a technician missed the <strong>eighth server</strong>. Worse, the new RLP code reused a legacy flag that had been dormant on old servers since 2003 ("Power Peg", an old test-like algorithm never removed from the codebase). When live orders carrying that reused flag reached the un-updated eighth server at market open, the dormant code woke up and fired millions of erroneous trades onto the market for about 45 minutes. Knight lost roughly <strong>$440 million</strong> pre-tax and had to be rescued by outside investors.</p>
<p>Run <code>03-knight-flag-sim.ts</code> to see that exact structural failure pattern play out deterministically in memory — and see how two architectural safeguards (a deployment parity gate and never reusing an old contract flag) stop it completely:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-0-8-bat-dau-tai-day/03-knight-flag-sim.ts (excerpt)</span>
function handleOrder(node: ServerNode, order: Order) {
  if (node.version === 'v2-new-rlp') {
    return { fills: 1, runaway: false, note: node.id + ' (' + node.version + ') -&gt; normal fill' };
  }
  if (order.flag === 'FLAG_X') {
    return { fills: 500, runaway: true, note: node.id + ' (' + node.version + ') -&gt; RUNAWAY 500 unintended fills!' };
  }
  return { fills: 0, runaway: false, note: node.id + ' (' + node.version + ') -&gt; unknown flag rejected safely' };
}
<span class="tok-comment">// Run: node chay/swarch-0-8-bat-dau-tai-day/03-knight-flag-sim.ts</span></code></pre>
<div class="out">=== Scenario A: Reused flag + manual 7/8 deploy + no kill-switch ===
Order #8: srv-08 (v1-legacy-power-peg) -&gt; RUNAWAY 500 unintended fills!
Order #16: srv-08 (v1-legacy-power-peg) -&gt; RUNAWAY 500 unintended fills!
Summary A: 16 orders sent -&gt; 1014 total fills (2 runaway bursts from srv-08)

=== Scenario B: Automated parity gate + versioned contract (no reused flag) ===
Deploy parity gate BLOCKED traffic: mixed versions detected -&gt; v2-new-rlp, v1-legacy-power-peg
Even if traffic leaked to srv-08: srv-08 (v1-legacy-power-peg) -&gt; unknown flag rejected safely</div>

<p><strong>Architectural lesson:</strong> Never leave dead code wired behind live flags, never repurpose an old contract/flag meaning across versions, automate deployments with version-parity checks, and place circuit breakers / kill-switches on automated write loops.</p>
<div class="note-ct"><strong>The exact same family of failures happened on cuongthai.com (at student scale):</strong>
<ul>
<li><strong>02/07/2026:</strong> production accidentally ran an incomplete build missing <code>/api/v1/gifs</code> → 404 errors → fixed by adding a post-deploy smoke-test that fails deployment if any core GET route returns 404.</li>
<li><strong>03/07 &amp; 06/07/2026:</strong> concurrent auto-deploys on push to <code>main</code> raced each other → feed returned 500 (DB schema behind new image) and backend died with <code>Exited (137)</code> + orphan containers → fixed by removing deploy-on-push and switching to one manual deploy script with fixed ordering.</li>
<li><strong>18/08/2026:</strong> backend image was built with the wrong Dockerfile (Alpine/musl vs. Prisma glibc engine) → build green, push green, swap green, then infinite restart loop causing <strong>502 downtime for ~7 minutes</strong> → fixed by a pre-push runtime check ("green build does not mean runnable image").</li>
</ul>
<p>Same root principle as Knight Capital: deployment topology and automated verification gates are architecture, not afterthoughts.</p></div>

<h4>2. HealthCare.gov launch collapse (1 October 2013)</h4>
<p>When the U.S. federal health insurance marketplace opened on 1 October 2013, the site stalled and crashed almost immediately under launch-day demand. Subsequent U.S. Government Accountability Office (GAO) reports and official postmortems highlighted architectural causes rather than a single typo: dozens of separate contractors built subsystems under CMS without a single technical architect owning end-to-end integration; a late policy change forced visitors to create an account and log in <em>before</em> even browsing plans, multiplying load on the identity/account subsystem at the front door; tightly coupled synchronous calls chained across external federal data hubs; and realistic end-to-end load testing was skipped before go-live.</p>
<p><strong>Architectural lesson:</strong> Conway's Law bites hard when contractor boundaries replace domain boundaries. Architectural characteristics (peak concurrent browsing vs. authenticated checkout) must be stated as measurable scenarios (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>) and tested end-to-end before launch.</p>

<h4>3. Amazon Prime Video (2023) — consolidating one distributed pipeline back into a single process</h4>
<p>In March 2023, the Amazon Prime Video Video Quality Analysis (VQA) engineering team published a post on their official tech blog describing how they re-architected an audio/video monitoring service. Originally, the service ran as distributed serverless/microservice stages using AWS Step Functions and Lambda, passing intermediate video frames and state through Amazon S3 between steps. At high scale, orchestrating every frame transition through Step Functions and writing/reading intermediate media through S3 hit scaling bottlenecks and drove up infrastructure bills.</p>
<p>The team moved those tightly collaborating media-processing components into a single process (a monolith) running on Amazon ECS, transferring frames in memory instead of over S3 and Step Functions — while still scaling copies of that service horizontally. In their official blog post, the Prime Video team reported that this consolidation reduced infrastructure costs for that monitoring pipeline by over 90% and unlocked higher scaling capacity.</p>
<p><strong>Nuance matters — do not jump to dogma:</strong> This does <em>not</em> prove "microservices are bad" or "monoliths are always cheaper" — Prime Video as a whole remains a massive distributed system. It proves that <strong>placing a network and storage boundary in the middle of chatty, high-throughput, tightly collaborating steps is an architectural mismatch</strong>. Choosing where to draw a process boundary is always a workload-driven trade-off.</p>

<p><strong>Security &amp; attacker angle — when weak boundaries become attack surfaces:</strong> Bad architecture does not only burn money or cause 502 outages; it also hands attackers wide blast radius. When controllers query shared tables directly without domain boundaries or object-level authorization checks, one missing <code>WHERE owner_id = ?</code> leaks every tenant's data (BOLA — covered in <a href="/courses/api-design">API Design</a>). When development/test environments share credentials or storage buckets with production — just like the <strong>10/10/2026 incident on cuongthai.com</strong>, where local tests ran with live R2 credentials and left 98 test files on the production bucket while an automated run sent real report emails causing dozens of bounces — a single misconfigured dev script corrupts live customer state. Architectural defence: strict environment sandboxing (non-prod storage/email sandboxes turned on automatically), clear data ownership per bounded context, and automated boundary checks in CI.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Resume-Driven Development ("let's split a 4-person project into 8 microservices").</strong> Students and junior engineers often pick microservices because big tech talks about them. The result is a <em>distributed monolith</em>: every feature change still requires editing four services in lockstep, local debugging requires tailing eight logs, database joins disappear, network timeouts trigger partial writes, and half the semester vanishes into YAML files. Start with a well-structured <strong>modular monolith</strong>; extract a service only when a measurable constraint (independent scaling, fault isolation, or separate team cadence) justifies the network tax.</p></div>

<h3>How this course differs from SWD392 and neighbouring courses on this site</h3>
<p>If you browse the catalogue, you will see several courses with overlapping keywords. Each one owns a distinct layer of your engineering skill set:</p>

<table>
<thead>
<tr><th>Course on cuongthai.com</th><th>What it focuses on</th><th>How Software Architecture complements it</th></tr>
</thead>
<tbody>
<tr><td><a href="/courses/software-architecture-and-design">SWD392 (Academy)</a></td><td>University syllabus: UML diagrams, COMET, GoF 23 patterns, SOLID, intro to quality attributes and 6 styles.</td><td>Assumes that foundation (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Lesson 0.1</a> recaps it in 1 page) and goes deep into trade-off analysis, C4/ADR/arc42, runnable hexagonal code, strategic &amp; tactical DDD, sagas/outbox, ATAM (Architecture Tradeoff Analysis Method), and CI fitness functions.</td></tr>
<tr><td><a href="/courses/api-design">API Design</a></td><td>The external HTTP contract: resources, status codes, pagination, versioning, idempotency, OWASP API security.</td><td>Designs the <em>internal structure</em> behind the API and how multiple business domains collaborate without tangling.</td></tr>
<tr><td><a href="/courses/system-design">System Design</a></td><td>Large-scale infrastructure design for traffic &amp; interviews: load balancers, caching, sharding, CDN, capacity estimates.</td><td>Focuses on code/module structure, domain modelling, evolutionary boundaries, and architecture governance (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Lesson 0.2</a> maps the exact split).</td></tr>
<tr><td><a href="/courses/distributed-systems">Distributed Systems</a></td><td>Core theory: clocks, consensus (Raft/Paxos), replication, CAP, 2PC vs. saga theory.</td><td>Applies those constraints directly to application-level patterns: domain-driven sagas, outbox/inbox, and UX for eventual consistency (Chapters 8–9).</td></tr>
<tr><td><a href="/courses/kafka">Apache Kafka</a> &amp; <a href="/courses/background-jobs">Queues &amp; Background Jobs</a></td><td>Broker mechanics and operational pipelines: partitions, consumer groups, Debezium, BullMQ workers, retries.</td><td>Decides <em>when</em> to use events vs. synchronous calls, defines event contracts, and separates the 4 meanings of event-driven architecture.</td></tr>
<tr><td><a href="/courses/cloud-architecture">Cloud Architecture</a></td><td>Multi-account cloud topology, VPC networking, multi-AZ resilience, disaster recovery (RPO/RTO), FinOps.</td><td>Best taken <em>after</em> or alongside this course: software boundaries come first, then cloud accounts and regions host them.</td></tr>
</tbody>
</table>

<h3>Prerequisites, what you will be able to do, and real organisations using these practices</h3>
<p><strong>Prerequisites (what you should know first):</strong> You do not need to be a senior engineer to start, but you should be comfortable building a multi-file backend with <a href="/courses/nodejs">Node.js</a> and <a href="/courses/typescript">TypeScript</a> (or <a href="/courses/spring-boot">Spring Boot</a>), writing relational queries in <a href="/courses/postgresql">PostgreSQL</a>, and running basic containers with <a href="/courses/docker">Docker</a>. Having completed <a href="/courses/software-architecture-and-design">SWD392</a> and <a href="/courses/api-design">API Design</a> gives you a head start — if you have not, every foundational idea we reference is explained briefly on the spot so you never hit a dead end.</p>

<p><strong>What you can do after this course &amp; career paths:</strong> You will be able to extract implicit architecture characteristics from messy requirements, write testable quality scenarios, draw C4 diagrams as code and write persuasive ADRs/RFCs, implement hexagonal and modular-monolith boundaries with automated fitness functions in CI, run an EventStorming workshop, design DDD aggregates, sagas, transactional outbox/inbox, and CQRS (Command Query Responsibility Segregation — separating write and read models), and run a lightweight ATAM review. Those are the exact skills tested in mid-level/senior backend interviews, <em>architecture kata</em> rounds, thesis defences (SWP391 / SEP490), and the growth path from <strong>Backend Developer → Senior → Tech Lead → Software Architect / Solution Architect</strong> (explored deeply in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Lesson 0.9</a>).</p>

<p><strong>Real organisations applying these architectural principles (with official sources):</strong></p>
<ul>
<li><strong>Shopify (Modular Monolith — official engineering blog, 2019):</strong> Rather than fracturing its huge commerce platform into hundreds of microservices, Shopify's engineering team restructured its Rails codebase into a <em>modular monolith</em> with enforced component boundaries so teams could move fast without paying network-hop complexity.</li>
<li><strong>Segment (Consolidating Microservices — official blog, 2018):</strong> In <em>"Goodbye Microservices"</em>, Segment's engineers explained how splitting over a hundred destination integrations into separate microservice repositories turned shared library upgrades and testing into an operational burden — leading them to consolidate those workers back into a single service.</li>
<li><strong>Amazon Prime Video (Right-sizing Boundaries — official tech blog, 2023):</strong> As discussed above, the Prime Video audio/video monitoring team moved high-throughput frame processing from distributed Step Functions/Lambda/S3 stages into a single ECS process, reporting over 90% cost reduction for that specific pipeline.</li>
</ul>

<p><strong>Where this course sits in your learning map:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Foundations</span><span class="lz-t">Backend + DB + Docker</span><span class="lz-d"><a href="/courses/nodejs">Node.js</a> / <a href="/courses/typescript">TypeScript</a> (or <a href="/courses/spring-boot">Spring Boot</a>), <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a>, <a href="/courses/software-architecture-and-design">SWD392</a>, <a href="/courses/api-design">API Design</a>.</span></div>
<div class="lz-step"><span class="lz-k">2. Pair alongside</span><span class="lz-t">Scale &amp; Messaging</span><span class="lz-d">Before Chapters 8–9, pair with <a href="/courses/system-design">System Design</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/kafka">Apache Kafka</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, and <a href="/courses/testing">Testing</a>.</span></div>
<div class="lz-step"><span class="lz-k">3. This course</span><span class="lz-t">Software Architecture</span><span class="lz-d">15 sections: trade-offs, C4/ADR, styles, hexagonal, DDD, event-driven, saga/outbox/CQRS, Strangler Fig, ATAM, Team Topologies, LabFlow capstone.</span></div>
<div class="lz-step"><span class="lz-k">4. Next up</span><span class="lz-t">Cloud &amp; Production Ops</span><span class="lz-d">Continue with <a href="/courses/cloud-architecture">Cloud Architecture</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, and <a href="/courses/threat-modeling">Threat Modeling</a>. Full tracks: <a href="/roadmap/software-architect">Software Architect</a>, <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/system-design">System Design</a>, <a href="/roadmap/nodejs">Node.js</a>, <a href="/roadmap/cloud-architect">Cloud Architect</a>.</span></div>
</div>

<h3>Capstone project across the course: Architecting LabFlow AI end to end</h3>
<p>Reading architecture chapters without building something leaves only buzzwords behind. Every chapter in this course ends with a hands-on <strong>🛠 Project Milestone</strong> that produces a real architectural artifact or runnable code slice — and Chapter 14 combines everything into a complete architecture portfolio you can defend in an interview or reuse for SWP391 / SEP490:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ch. 1–2</span><span class="lz-t">Characteristics, C4 &amp; ADRs</span><span class="lz-d">Write testable quality scenarios, Structurizr C4 diagrams as code, and your first ADRs.</span></div>
<div class="lz-step"><span class="lz-k">Ch. 3–5</span><span class="lz-t">Style &amp; Hexagonal Core</span><span class="lz-d">Choose monolith vs. distributed with star ratings, build the port/adapter core, add CI fitness tests.</span></div>
<div class="lz-step"><span class="lz-k">Ch. 6–7</span><span class="lz-t">DDD Contexts &amp; Aggregates</span><span class="lz-d">Run EventStorming, draw a Context Map, and code Aggregates protecting real business invariants.</span></div>
<div class="lz-step"><span class="lz-k">Ch. 8–11</span><span class="lz-t">Events, Saga, ACL &amp; ATAM</span><span class="lz-d">Wire transactional outbox/inbox, booking saga with compensation, CQRS read model, ACL (Anti-Corruption Layer — translating a legacy system's schema), and lightweight ATAM.</span></div>
<div class="lz-step"><span class="lz-k">Ch. 14</span><span class="lz-t">Capstone Defence</span><span class="lz-d">Assemble the arc42 dossier and defend every trade-off against committee &amp; interview questions.</span></div>
</div>

<p><strong>Choose your capstone topic (default or one of 4 variants + custom option):</strong></p>
<div class="kv-grid">
  <div class="kv"><span class="k">1. LabFlow AI (Default)</span><span class="v">University lab booking, equipment checkout, IoT sensor ingestion, and AI lab assistant — directly follows every demo and milestone in the course.</span></div>
  <div class="kv"><span class="k">2. CT-Ticket (Event Ticketing)</span><span class="v">Club and campus conference ticketing: flash-sale bursts, timed seat holds, double-booking prevention, and payment/refund sagas.</span></div>
  <div class="kv"><span class="k">3. MediQueue (Clinic Booking)</span><span class="v">Private clinic appointment scheduling, strictly separated patient records context, async reminder notifications, and payment reconciliation.</span></div>
  <div class="kv"><span class="k">4. FreshRoute (Cold-Chain Delivery)</span><span class="v">Inter-province refrigerated produce orders, cold-storage inventory reservations, IoT temperature event pipeline, and trip-cancellation compensations.</span></div>
  <div class="kv"><span class="k">5. FPT-PeerTutor (1-on-1 Tutoring)</span><span class="v">Student-tutor matching, non-overlapping calendar slots, escrow credit ledger, and CQRS payout/audit projections.</span></div>
  <div class="kv"><span class="k">6. Custom topic (Your own)</span><span class="v">Bring your real SWP391/SEP490 project or indie product — as long as it has at least two interacting business domains and one strict invariant to protect.</span></div>
</div>
<div class="callout ok"><p><strong>Action before moving on:</strong> Register your capstone project topic below (pick one of the five ideas above or submit your own custom topic). Every chapter's <strong>🛠 Project Milestone</strong> will then accumulate into one real, defensible architecture portfolio of your own.</p></div>

<h3>How companies actually do this</h3>
<p>Forget the stereotype of a lone genius drawing boxes in Visio and handing down PDF decrees. In modern engineering organisations (from product companies to enterprise outsourcing teams like FPT Software), software architecture works through five everyday habits:</p>
<ul>
<li><strong>ADRs live in Git next to the code:</strong> Decisions sit in <code>docs/adr/0001-….md</code> and get reviewed in Pull Requests just like source code. Six months later, a new intern never has to guess <em>why</em> the team chose PostgreSQL over MongoDB or a modular monolith over microservices.</li>
<li><strong>Short RFCs before irreversible work:</strong> Before spending three weeks splitting a service or changing an authentication boundary, an engineer writes a 2–3 page Request for Comments (problem, 2–3 options, explicit trade-offs) so teammates poke holes in the design while changes still cost minutes.</li>
<li><strong>Collaborative workshops &amp; blameless design reviews:</strong> EventStorming sessions put developers and domain experts around one board. Good design reviews ask risk questions ("what happens if step 2 fails after step 1 committed?"), not ego questions.</li>
<li><strong>Automated fitness functions in CI:</strong> Instead of an architect manually policing every PR for forbidden imports or latency regressions, tests (like Demo 2 or ArchUnit) fail the pipeline automatically.</li>
<li><strong>Negotiating with PMs and outsourcing clients in business risk:</strong> Clients rarely care about the words "Hexagonal" or "DDD". Effective tech leads translate boundaries into cost and schedule: <em>"If we couple reporting queries directly to the checkout table today, next month's billing change will add five extra days of regression testing."</em></li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — The Ivory Tower Architect.</strong> An architect who stops reading code, never checks production logs, and only draws high-level slide decks produces "PowerPoint architecture" that drifts away from reality within weeks. Every architect still needs hands near the code, the build pipeline, and real incident postmortems.</p></div>

<h3>What interviewers will ask</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Intern / Fresher — "How is software architecture different from design patterns (GoF) or SOLID?"</span><span class="v"><strong>Model answer:</strong> SOLID and GoF guide micro-structure inside a module (classes, interfaces, object creation) and are relatively cheap to refactor. Architecture governs macro-decisions that are expensive to change later — deployment units, module boundaries, data ownership, sync vs. async integration, and system-wide quality attributes.<br><strong>Follow-up "why":</strong> "Give me one example from your own project that was hard to change later."<br><strong>Common mistake:</strong> Answering "architecture is drawing UML diagrams before coding" — diagrams communicate architecture; they are not the architecture itself.</span></div>
  <div class="kv"><span class="k">Fresher / 1 year — "A 4-person team is building a lab booking app for 5,000 students. Monolith or microservices?"</span><span class="v"><strong>Model answer:</strong> Start with a modular monolith backed by one PostgreSQL database. Five thousand students is well within a single well-indexed server, ACID transactions stay simple, and four developers avoid the network, deployment, and distributed-debugging tax. Keep clean module boundaries so a hot module (like IoT ingestion) can be extracted later if metrics prove it is needed.<br><strong>Follow-up "why":</strong> "At what concrete signal would you extract a separate service?"<br><strong>Common mistake:</strong> Picking microservices immediately "so it can scale to millions of users" without measuring team size or actual load.</span></div>
  <div class="kv"><span class="k">1–2 years — "Tell me about an architectural choice that increased change cost — and how you would guard against it."</span><span class="v"><strong>Model answer:</strong> Describe a concrete tight coupling (for example, raw ORM/SQL queries scattered across controllers, or dev tests sharing production object-storage credentials). Explain the blast radius you experienced, then show two fixes: isolating the volatile dependency behind a port/adapter and adding an automated CI fitness test or environment sandbox so the mistake cannot silently return.<br><strong>Follow-up "why":</strong> "Why not just rely on code review to catch it?"<br><strong>Common mistake:</strong> Blaming teammates ("people were careless") instead of naming the missing structural guardrail.</span></div>
  <div class="kv"><span class="k">3+ years / Tech Lead — "What does Amazon Prime Video's 2023 move back to a single process for one monitoring pipeline teach us?"</span><span class="v"><strong>Model answer:</strong> It shows that process boundaries must follow workload and coupling profiles, not fashion. Splitting chatty, high-throughput video-frame processing across Step Functions, Lambda, and S3 turned cheap in-memory calls into expensive I/O and orchestration hops. Consolidating those tightly collaborating steps into one ECS process cut cost and raised scale — while the rest of Prime Video stayed distributed.<br><strong>Follow-up "why":</strong> "When IS a network boundary worth paying for?"<br><strong>Common mistake:</strong> Over-generalising to either extreme ("microservices are dead" or "monoliths can't scale").</span></div>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Open a terminal in your workspace and run <code>node chay/swarch-0-8-bat-dau-tai-day/01-compare-change-cost.ts</code>. Inspect section 3 of the output and confirm why <code>src/tangled</code> has a 3/3 SQLite blast radius while <code>src/decoupled</code> isolates SQLite to 1/5 files.</li>
<li>Run the fitness test with <code>node --test --test-reporter=spec chay/swarch-0-8-bat-dau-tai-day/02-architecture-fitness.test.ts</code> and verify all 3 tests pass (green).</li>
<li><strong>Break the architecture on purpose:</strong> temporarily add <code>import { DatabaseSync } from 'node:sqlite';</code> at line 1 of <code>chay/swarch-0-8-bat-dau-tai-day/src/decoupled/domain/booking.ts</code>, re-run <code>node --test --test-reporter=spec chay/swarch-0-8-bat-dau-tai-day/02-architecture-fitness.test.ts</code>, observe the fitness test turn <strong>RED</strong> naming the exact offending file, then delete that import and re-run until all 3 tests are <strong>GREEN</strong> again.</li>
<li>Run <code>node chay/swarch-0-8-bat-dau-tai-day/03-knight-flag-sim.ts</code>. Then edit <code>buildFleetWithMissedServer()</code> temporarily so <code>srv-08</code> also runs <code>'v2-new-rlp'</code>, re-run, and observe <code>16 orders sent -&gt; 16 total fills</code> with zero runaway bursts (then revert).</li>
<li>Write a 6-line <code>ADR-0001</code> for the capstone project topic you picked above: state your Context, Decision, one Option rejected, and one Trade-off you accept.</li>
</ol>
<p><strong>Done when:</strong> you have seen the fitness test turn red on a real boundary violation and back to green after reverting, verified both the <code>01-compare-change-cost.ts</code> and <code>03-knight-flag-sim.ts</code> outputs on your machine, and written a short <code>ADR-0001</code> naming at least one trade-off.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Software architecture</span><span class="v">The macro-structure, quality characteristics, principles, and hard-to-change decisions that shape how a system runs and evolves.</span></div>
  <div class="kv"><span class="k">Information hiding (Parnas, 1972)</span><span class="v">Designing each module to hide one design decision likely to change (such as a DB engine or file format) behind a stable interface.</span></div>
  <div class="kv"><span class="k">Trade-off</span><span class="v">A deliberate give-and-take between competing qualities (e.g. faster deployment vs. stronger consistency); architecture has no "best", only "least worst" for the context.</span></div>
  <div class="kv"><span class="k">ADR (Architecture Decision Record)</span><span class="v">A short, version-controlled document in Git recording one significant architectural choice, its context, rejected options, and consequences.</span></div>
  <div class="kv"><span class="k">Modular monolith</span><span class="v">A single deployable application split internally into well-bounded domain modules with enforced boundaries — avoiding network overhead while keeping code maintainable.</span></div>
  <div class="kv"><span class="k">Bounded context</span><span class="v">An explicit boundary in Domain-Driven Design inside which a specific domain model and vocabulary have one clear meaning.</span></div>
  <div class="kv"><span class="k">Fitness function</span><span class="v">An automated check (unit test, static import scan, latency budget) run in CI to verify an architectural rule has not eroded over time.</span></div>
  <div class="kv"><span class="k">Blast radius</span><span class="v">How many files, modules, services, or users are impacted when one component changes or fails.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Software architecture is the set of decisions that are expensive to change later — structure, quality characteristics, boundaries, and integration choices — not pretty boxes on slides.</li>
<li>Almost sixty years of history (Dijkstra &amp; Conway 1968, Parnas 1972, Perry &amp; Wolf 1992, GoF 1994, Kruchten 1995, Shaw &amp; Garlan 1996, Evans 2003, Cockburn 2005, Lewis &amp; Fowler 2014) built the exact toolkit you will practise in this course.</li>
<li>Real failures — Knight Capital's $440M manual-deploy and reused-flag disaster (2012), HealthCare.gov's fragmented launch collapse (2013), and Prime Video's 2023 pipeline consolidation — show that misaligned boundaries and missing guardrails hurt far more than syntax bugs.</li>
<li>Every boundary is a trade-off: our runnable Node.js and Java 21 demos proved how a port/adapter seam cuts database blast radius from 3/3 files to 1/5 and lets a <code>node:test</code> fitness function guard the core automatically.</li>
<li>This course builds on SWD392 without repeating it, pairs cleanly with API Design, System Design, Distributed Systems, Kafka, and Cloud Architecture, and ties every chapter into your LabFlow AI (or chosen) capstone portfolio.</li>
<li>Before starting Lesson (2/2), pick and register your capstone topic so every chapter milestone turns into concrete interview and thesis evidence.</li>
</ul>

<h3>📚 Full references &amp; reading list</h3>
<p><strong>Core books (titles &amp; authors):</strong> <em>Fundamentals of Software Architecture</em> (Mark Richards &amp; Neal Ford) · <em>Software Architecture: The Hard Parts</em> (Neal Ford, Mark Richards, Pramod Sadalage &amp; Zhamak Dehghani) · <em>Building Evolutionary Architectures</em> (Neal Ford, Rebecca Parsons &amp; Patrick Kua) · <em>Domain-Driven Design</em> (Eric Evans, 2003) · <em>Implementing Domain-Driven Design</em> (Vaughn Vernon, 2013) · <em>Team Topologies</em> (Matthew Skelton &amp; Manuel Pais, 2019).</p>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (Simon Brown)</span><span class="lc-sub">Official guide to visualising software architecture at four zoom levels: Context, Containers, Components, and Code.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Community hub for ADR templates (Nygard, MADR), tooling, and team adoption guidelines.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Michael Nygard — Documenting Architecture Decisions (2011)</span><span class="lc-sub">The original blog post that introduced lightweight ADRs stored right inside the code repository.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">Practical 12-section template for documenting real systems without writing bloatware specs.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">James Lewis &amp; Martin Fowler — Microservices (2014)</span><span class="lc-sub">The foundational article defining microservices, bounded capabilities, and their operational trade-offs.</span></span>
</a>
<a class="link-card" href="https://alistair.cockburn.us/hexagonal-architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">⬡</span>
  <span class="lc-body"><span class="lc-title">Alistair Cockburn — Hexagonal Architecture (Ports &amp; Adapters)</span><span class="lc-sub">Original explanation of keeping application logic isolated from UI, databases, and external drivers.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">microservices.io — Transactional Outbox &amp; Patterns (Chris Richardson)</span><span class="lc-sub">Reference catalogue for saga, outbox, CQRS, and service decomposition patterns covered in Chapters 4 and 9.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Testing for Java</span><span class="lc-sub">Official documentation for writing automated architectural fitness functions in Java and Spring Boot tests.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith (Official Project)</span><span class="lc-sub">Building and verifying modular monoliths with domain events inside Spring Boot.</span></span>
</a>
<a class="link-card" href="https://docs.pact.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Pact — Consumer-Driven Contract Testing</span><span class="lc-sub">Official docs for testing service boundaries without brittle end-to-end environments (Chapter 10).</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB — Certified Professional for Software Architecture</span><span class="lc-sub">Official curriculum and certification body for software architects (mapped in Chapter 13).</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Four team types and three interaction modes for aligning teams with software boundaries (Chapter 12).</span></span>
</a>
<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming (Alberto Brandolini)</span><span class="lc-sub">Workshop method for discovering domain events, commands, and bounded contexts with business experts.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Structurizr DSL Documentation</span><span class="lc-sub">Generate multiple C4 views from a single text model stored in Git (Chapter 2).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Architecture Center — Cloud Design Patterns</span><span class="lc-sub">Clear, vendor-useful catalogue of reliability, data, and integration patterns (Strangler Fig, Circuit Breaker, Saga, CQRS).</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech (2023) — Scaling up the Audio/Video Monitoring Service</span><span class="lc-sub">Official engineering case study explaining why consolidating one distributed monitoring pipeline cut costs by over 90%.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering (2018) — Goodbye Microservices</span><span class="lc-sub">First-hand story of the operational cost of 100+ microservice repos and why consolidating simplified delivery.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🛍️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering (2019) — Deconstructing the Monolith</span><span class="lc-sub">How Shopify built a modular monolith with enforced boundaries to maximise developer productivity at scale.</span></span>
</a>

<div class="note-ct"><p><strong>Next:</strong> continue to <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Start here (2/2)</a> to see what you can build after the course, how the software architect career ladder works in real companies, and a sustainable weekly study rhythm.</p></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Kiến trúc phần mềm</span>
<h2>Kiến trúc phần mềm không phải vẽ hộp trên bảng trắng — mà là những quyết định khó đổi nhất của hệ thống</h2>
<p class="lead">Chào bạn. Nếu bạn đã từng dựng một dự án backend nhiều file bằng Node.js/TypeScript hay Spring Boot, hoặc đã qua môn SWD392 với UML và các mẫu thiết kế, hẳn bạn từng tự hỏi: "Kiến trúc sư phần mềm thật ra làm gì mỗi ngày?". Trong khoảng hai mươi lăm phút đọc và tự tay chạy code ở bài này, bạn sẽ hiểu kiến trúc phần mềm bằng lời đời thường, đi qua gần sáu mươi năm lịch sử của ngành, mổ xẻ ba sự cố kinh điển do kiến trúc, tự chạy một thí nghiệm Node.js đo chi phí thay đổi khi ranh giới sai, và chọn đề tài dự án xuyên suốt khoá học cho riêng mình.</p>
<p>Bài này và <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Bắt đầu tại đây (2/2)</a> là hai cánh cửa bước vào khoá. Ở đây bạn nắm bản chất kiến trúc là gì, các khái niệm ra đời từ đâu, hệ quả khi đặt sai ranh giới và cách khoá này nối với các khoá khác trên web. Bài (2/2) sẽ đi sâu vào nấc thang nghề nghiệp từ lập trình viên tới kiến trúc sư, công việc hằng ngày và nhịp học mỗi tuần để không bị ngợp.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-bat-dau-tai-day">SWD392 — Bắt đầu tại đây (1/2)</a> và <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Các kiểu kiến trúc</a>: định nghĩa cơ bản về kiến trúc và thiết kế, UML, phương pháp COMET, nguyên tắc SOLID, 23 mẫu GoF và bảng giới thiệu 6 kiểu kiến trúc nền tảng (Layered, Client-Server, MVC, Pipe-and-Filter, Event-Driven, Microservices). Khoá này KHÔNG giảng lại phần giáo trình đó — ta dành toàn bộ thời lượng để đi sâu vào đánh đổi thực chiến, tự viết mã rào ranh giới, Domain-Driven Design (thiết kế hướng miền), xử lý dữ liệu xuyên dịch vụ và cách bảo vệ thiết kế trước hội đồng hay nhà tuyển dụng.</p></div>

<h3>Kiến trúc phần mềm là gì — nói bằng lời đời thường trước</h3>
<p>Hãy hình dung bạn xây một căn nhà bốn tầng. Sau khi dọn vào ở rồi, nếu bạn không thích màu sơn tường hay bộ rèm cửa, đổi đi hơi phiền nhưng rất rẻ: mất một cuối tuần và ít tiền. Còn nếu đã đổ bê tông xong bốn tầng rồi bạn mới muốn <strong>dời cột chịu lực</strong> hay đi lại đường trục thoát nước chính giữa nhà — đó lại là chuyện hoàn toàn khác: nguy cơ nứt cả khối nhà, phải dừng sinh hoạt và tốn gấp nhiều lần ngân sách ban đầu.</p>
<p>Phần mềm có đúng ranh giới đó. Đổi tên một hàm phụ, viết lại vòng lặp bằng <code>map()</code> hay thay một thuật toán sắp xếp nội bộ giống như đổi màu sơn: đó là <em>thiết kế chi tiết</em> (detailed design). Còn quyết định module nào sở hữu bảng dữ liệu nào, hai tính năng gọi nhau trực tiếp trong cùng bộ nhớ hay đi qua hàng đợi mạng, luật nghiệp vụ nằm lẫn trong controller HTTP hay tách gọn trong một lõi độc lập, hay dựng và chạy tất cả trên một máy chủ — đó chính là những <strong>cột chịu lực</strong>. Ralph Johnson (câu được Martin Fowler hay trích lại) tóm gọn một câu dễ nhớ nhất: <strong>kiến trúc là những thứ quan trọng — cụ thể là những quyết định rất khó và rất đắt để đổi về sau</strong>.</p>
<p>Theo khung của Mark Richards và Neal Ford (ta sẽ mổ xẻ kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Bài 1.1</a>), kiến trúc phần mềm gồm bốn mảng cụ thể: <strong>cấu trúc</strong> (structure — nguyên khối, modular monolith, microservices, hướng sự kiện), <strong>đặc tính kiến trúc</strong> (architecture characteristics — các tiêu chí như độ tin cậy, dễ thay đổi, dễ triển khai, độ trễ; giống tiêu chí chọn phòng trọ gần trường, rẻ, yên tĩnh — không thể tối đa cùng lúc mọi thứ), <strong>quyết định kiến trúc</strong> (architecture decisions — luật chơi ràng buộc cả đội) và <strong>nguyên tắc thiết kế</strong> (design principles — kim chỉ nam khi code hằng ngày).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 — Dòng lệnh &amp; hàm</span><span class="lz-v">Tên biến, vòng lặp, hàm tiện ích nhỏ. Chi phí sửa: vài phút. Phạm vi: một file.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 — Lớp &amp; mẫu thiết kế</span><span class="lz-v">SOLID, mẫu GoF (Strategy, Factory), cách tổ chức method trong một service. Chi phí sửa: vài giờ tới một ngày. Phạm vi: một module.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — Module &amp; ranh giới</span><span class="lz-v">Hướng phụ thuộc, cổng/adapter (ports and adapters), bounded context (ngữ cảnh có ranh giới), ai sở hữu bảng dữ liệu nào. Chi phí sửa: nhiều ngày tới nhiều tuần. Phạm vi: nhiều module.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 — Kiến trúc hệ thống</span><span class="lz-v">Đơn vị triển khai (nguyên khối hay nhiều dịch vụ), giao tiếp đồng bộ hay bất đồng bộ, mô hình nhất quán dữ liệu: giao dịch ACID hay saga (chuỗi bước xuyên dịch vụ có bước bù trừ khi lỗi) và outbox (bảng ghi tạm sự kiện chung giao dịch CSDL). Chi phí sửa: nhiều tuần tới nhiều tháng.</span></div>
</div>

<p><strong>Nếu… thì sao?</strong> Thử đặt mình vào đồ án nhóm 4 sinh viên SWP391 làm hệ thống <strong>LabFlow</strong> (đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến IoT, trợ lý AI). <em>Nếu</em> ở tuần 1, để chạy nhanh, bạn để mọi route Express gọi thẳng Prisma và viết câu truy vấn JOIN chéo giữa bảng đặt phòng, thiết bị và người dùng khắp mọi file? Tuần đầu code ra tính năng cực nhanh. Tới tuần 10, giảng viên yêu cầu tách lịch sử bảo trì thiết bị riêng và bắt buộc luật: mỗi sinh viên tối đa chỉ được giữ 2 lịch đặt phòng đang hoạt động trên cả web lẫn app di động. Lúc đó, chỉ đổi tên một cột là 6 controller vỡ dây chuyền, không ai dám sửa câu truy vấn đặt phòng sát ngày bảo vệ, và muốn viết unit test cho một dòng <code>if (count &gt;= 2)</code> cũng phải khởi động cả cơ sở dữ liệu.</p>
<p>Giờ lật ngược câu hỏi: <em>nếu</em> cũng đúng 4 sinh viên đó nhưng tuần 1 lại vội tách ngay thành 6 microservices, 6 container Docker, Kafka và saga phân tán? Cả nhóm sẽ đốt hết 6 tuần đầu chỉ để nối mạng, sửa lỗi retry, dò log rải rác trên nhiều container và cứu laptop hết RAM — trong khi tính năng đặt phòng đầu tiên vẫn chưa chạy xong. Kiến trúc tốt không phải là kiến trúc "nghe xịn nhất", mà là kiến trúc khớp nhất với cỡ đội, ngân sách và bài toán thật.</p>

<div class="note-ct"><strong>Những quyết định kiến trúc thật đang chạy trên chính cuongthai.com:</strong>
<ul>
<li><strong>Một VPS duy nhất, phân vai rõ ràng:</strong> Cloudflare (DNS + proxy) → nginx → Docker Compose trên đúng một VPS 6 GB RAM chạy Next.js, backend Express + TypeScript, PostgreSQL qua Prisma và Redis; ảnh/video đẩy ra Cloudflare R2 (không tính phí băng thông ra). Không Kubernetes, không tách microservices sớm — một người vẫn nắm trọn và vận hành ổn định.</li>
<li><strong>Build ảnh Docker ở máy nhà, KHÔNG build trên VPS:</strong> ảnh Docker được build ở máy nhà (12 nhân / 31 GB RAM), đẩy lên registry, còn VPS chỉ việc kéo về và tráo container. Vì sao? Build thẳng trên VPS trước đó từng bị hệ điều hành Linux giết tiến trình do hết RAM (<code>exit 137</code>) khi build song song, và cache build từng phình tới 7,6 GB trên chính ổ đĩa chứa PostgreSQL.</li>
<li><strong>Thiết kế xoay quanh ngưỡng cắt của Cloudflare (~100–125 giây, lỗi 524):</strong> các tác vụ AI chạy lâu không thể giữ nguyên một request HTTP chờ tới khi xong — buộc phải truyền từng đoạn (stream) hoặc đẩy sang luồng chạy nền.</li>
<li><strong>Cổng LLM phân model theo VIỆC, không theo module:</strong> mọi lời gọi AI đi qua một cổng chung với bảng ánh xạ "việc → model" chỉnh bằng biến môi trường (việc chạy nền/máy đọc dùng model rẻ, việc người dùng đọc từng chữ dùng model tốt hơn), có chuỗi dự phòng tự chuyển cổng 1 → 2 → 3 và cầu dao (circuit breaker) khi gặp 401/403 (nghỉ 10 phút, cứ 30 giây dò một lần). Đổi model lỗi không cần sửa một dòng code nào.</li>
</ul>
<p>Bạn để ý: không quyết định nào trong số trên sinh ra vì chạy theo phong trào. Mỗi quyết định đều giải quyết đúng một ràng buộc thật về RAM, ổ đĩa, timeout, chi phí hay độ tin cậy.</p></div>

<h3>Chạy thử tận mắt: đo "chi phí thay đổi" giữa code dính chặt và code có ranh giới</h3>
<p>Nói "khó đổi" bằng chữ vẫn hơi mơ hồ cho tới khi bạn tự đo trên code chạy thật. Ta cùng so sánh hai bản cài đặt nhỏ của đúng một luật nghiệp vụ LabFlow — <em>mỗi sinh viên giữ tối đa 2 lịch đặt phòng đang hoạt động, và hai sinh viên không được đặt trùng cùng một phòng trong cùng khung giờ</em> — dùng cơ sở dữ liệu tích hợp sẵn <code>node:sqlite</code> của Node.js.</p>
<p><em>Lưu ý phiên bản máy bạn:</em> Node.js chạy thẳng tệp <code>.ts</code> mặc định từ Node 23.6 và Node 22.18 (với cú pháp kiểu xoá được: không dùng <code>enum</code>, <code>namespace</code> hay <code>private x</code> trong tham số constructor; bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Mô-đun <code>node:sqlite</code> dùng không cần cờ từ Node 22.13 / 23.4. Mọi output bên dưới đều đo trực tiếp trên máy soạn (macOS arm64, Node 26.8.1) — thời gian mili-giây trên máy bạn sẽ khác đôi chút, còn kết quả cấu trúc sẽ giống hệt.</p>
<p>Ở thư mục <code>src/tangled/</code> (code rối dính chặt), cả 3 service (<code>booking-service.ts</code>, <code>equipment-service.ts</code>, <code>report-service.ts</code>) đều <code>import</code> thẳng <code>node:sqlite</code> và viết cứng tên bảng <code>lab_bookings</code> cùng tên cột <code>slot_time</code>. Ngược lại, ở <code>src/decoupled/</code> (code tách ranh giới), luật nghiệp vụ chỉ phụ thuộc vào một interface <code>BookingRepository</code> — gọi là <strong>port</strong> (cổng, giống ổ cắm điện chuẩn trên tường) — còn toàn bộ mã SQLite nằm gọn trong đúng một tệp <strong>adapter</strong> (bộ chuyển đổi, giống phích cắm có thể rút ra đổi sang PostgreSQL/Prisma bất cứ lúc nào):</p>

<pre><code class="language-typescript"><span class="tok-comment">// src/tangled/booking-service.ts — CSDL và tên cột dính chặt vào thẳng luật nghiệp vụ</span>
import { DatabaseSync } from 'node:sqlite';

export function reserveLabTangled(db: DatabaseSync, studentId: string, room: string, slotTime: string): string {
  const row = db
    .prepare('SELECT COUNT(*) AS cnt FROM lab_bookings WHERE student_id = ? AND status = ?')
    .get(studentId, 'ACTIVE') as { cnt: number };
  if (row.cnt &gt;= 2) {
    throw new Error('Student ' + studentId + ' already has ' + row.cnt + ' active bookings (max 2)');
  }
  const conflict = db
    .prepare('SELECT id FROM lab_bookings WHERE room = ? AND slot_time = ? AND status = ?')
    .get(room, slotTime, 'ACTIVE');
  if (conflict) throw new Error('Room ' + room + ' at ' + slotTime + ' is already booked');
  const res = db
    .prepare('INSERT INTO lab_bookings (student_id, room, slot_time, status) VALUES (?, ?, ?, ?)')
    .run(studentId, room, slotTime, 'ACTIVE');
  return 'BK-' + res.lastInsertRowid;
}

<span class="tok-comment">// src/decoupled/ports/booking-repository.ts — ổ cắm (port): lõi cần GÌ, giấu lưu THẾ NÀO</span>
export interface BookingRepository {
  findActiveByStudent(studentId: string): LabBooking[];
  hasActiveConflict(room: string, slotTime: string): boolean;
  save(booking: Omit&lt;LabBooking, 'id'&gt;): LabBooking;
}

<span class="tok-comment">// src/decoupled/application/reserve-lab.ts — không hề có SQLite, không SQL, không HTTP</span>
export function reserveLab(repo: BookingRepository, studentId: string, room: string, slotTime: string): LabBooking {
  const active = repo.findActiveByStudent(studentId);
  const conflict = repo.hasActiveConflict(room, slotTime);
  assertCanReserve(active, conflict, studentId, room, slotTime);
  return repo.save({ studentId, room, slotTime, status: 'ACTIVE' });
}</code></pre>

<p>Chạy <code>01-compare-change-cost.ts</code> để xem cả hai bản chạy trên cơ sở dữ liệu SQLite thật trong bộ nhớ, thấy bản tách ranh giới còn chạy được với <code>MemoryBookingRepo</code> mà KHÔNG cần CSDL, và đo <strong>phạm vi ảnh hưởng</strong> (blast radius) nếu ta đổi sang PostgreSQL/Prisma hoặc đổi tên cột <code>slot_time</code> thành <code>starts_at</code>:</p>

<pre><code class="language-bash">node chay/swarch-0-8-bat-dau-tai-day/01-compare-change-cost.ts</code></pre>
<div class="out">=== 1. Tangled version (SQLite wired into every service) ===
Booked: BK-1
Booked: BK-2
Can borrow kit at 09:00: true
Room AL-201 total rows: 2
3rd booking blocked: Student SE180001 already has 2 active bookings (max 2)

=== 2. Decoupled version (same use case, two adapters) ===
With SqliteBookingRepo: BK-1
With MemoryBookingRepo (zero DB): MEM-1 MEM-2
3rd booking blocked (zero DB): Student SE180002 already has 2 active bookings (max 2)

=== 3. Blast radius if we switch DB or rename column "slot_time" ===
src/tangled:   3/3 files import node:sqlite | 2/3 know column "slot_time"
  - booking-service.ts [sqlite=true, col_slot_time=true]
  - equipment-service.ts [sqlite=true, col_slot_time=true]
  - report-service.ts [sqlite=true, col_slot_time=false]
src/decoupled: 1/5 files import node:sqlite | 1/5 know column "slot_time"
  - adapters/memory-booking-repo.ts [sqlite=false, col_slot_time=false]
  - adapters/sqlite-booking-repo.ts [sqlite=true, col_slot_time=true]
  - application/reserve-lab.ts [sqlite=false, col_slot_time=false]
  - domain/booking.ts [sqlite=false, col_slot_time=false]
  - ports/booking-repository.ts [sqlite=false, col_slot_time=false]</div>

<p>Hãy nhìn kỹ mục 3 của output thật đó. Với người dùng cuối hôm nay, hai bản chạy ra kết quả giống hệt nhau. Nhưng tháng sau khi cần đổi CSDL hay sửa schema, <code>src/tangled</code> bắt bạn đụng tay vào <strong>3 trên 3</strong> file nghiệp vụ (và dự án càng lớn thì con số đó càng phình thành 30 hay 300 file), còn <code>src/decoupled</code> khoanh toàn bộ bí mật CSDL nằm gọn trong <strong>đúng 1 file adapter</strong>. Chưa hết, hàm nghiệp vụ <code>reserveLab</code> chạy kiểm thử tức thì qua <code>MemoryBookingRepo</code> mà không cần bật bất kỳ server CSDL nào.</p>
<p>Nhưng làm sao ngăn một thành viên đang chạy deadline lúc 2 giờ sáng tiện tay dán lại dòng <code>import { DatabaseSync } from 'node:sqlite'</code> vào <code>domain/booking.ts</code>? Câu trả lời của kỹ thuật hiện đại là viết một <strong>fitness function</strong> (hàm kiểm thể trạng kiến trúc — một bài test tự động làm đỏ CI ngay khi ai đó phá vỡ ranh giới, ta sẽ học chuyên sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>). Đây là một bài test thật bằng <code>node:test</code> có sẵn trong Node:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-0-8-bat-dau-tai-day/02-architecture-fitness.test.ts</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { reserveLab } from './src/decoupled/application/reserve-lab.ts';
import { MemoryBookingRepo } from './src/decoupled/adapters/memory-booking-repo.ts';

const baseDir = import.meta.dirname;

function findBoundaryViolations(relDirs: string[], forbiddenPatterns: string[]): string[] {
  const violations: string[] = [];
  for (const rel of relDirs) {
    const dir = path.join(baseDir, rel);
    for (const entry of fs.readdirSync(dir).sort()) {
      if (!entry.endsWith('.ts')) continue;
      const src = fs.readFileSync(path.join(dir, entry), 'utf8');
      for (const pat of forbiddenPatterns) {
        if (src.includes(pat)) violations.push(rel + '/' + entry + ' imports forbidden "' + pat + '"');
      }
    }
  }
  return violations;
}

test('fitness: decoupled core (domain + application) never imports SQLite or adapters', () =&gt; {
  const violations = findBoundaryViolations(
    ['src/decoupled/domain', 'src/decoupled/application', 'src/decoupled/ports'],
    ['node:sqlite', '/adapters/'],
  );
  assert.deepEqual(violations, []);
});

<span class="tok-comment">// Lệnh chạy: node --test --test-reporter=spec chay/swarch-0-8-bat-dau-tai-day/02-architecture-fitness.test.ts</span></code></pre>
<div class="out">✔ fitness: decoupled core (domain + application) never imports SQLite or adapters (1.199417ms)
✔ fitness: detector catches all 3 SQLite leaks in src/tangled (0.331792ms)
✔ business rule: student cannot hold more than 2 active lab bookings (zero DB) (0.328792ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 96.019916</div>

<p><strong>Bên Spring Boot / Java 21 thì viết ra sao?</strong> Vì nhiều công ty phần mềm tại Việt Nam (trong đó có FPT Software) dùng Java/Spring Boot rất nhiều, trong suốt khoá này mỗi mẫu chạy bằng Node.js/TypeScript đều có bản đối chiếu tương đương bên Java/Spring Boot. Trước hết là chính phần lõi nghiệp vụ + cổng giao diện chạy thật bằng Java 21 thuần (JDK 21):</p>

<pre><code class="language-java"><span class="tok-comment">// chay/swarch-0-8-bat-dau-tai-day/04-JavaPortDemo.java (chạy thật bằng JDK 21)</span>
record LabBooking(String id, String studentId, String room, String slotTime, String status) {}

interface BookingRepository {
    List&lt;LabBooking&gt; findActiveByStudent(String studentId);
    boolean hasActiveConflict(String room, String slotTime);
    LabBooking save(String studentId, String room, String slotTime);
}

static LabBooking reserveLab(BookingRepository repo, String studentId, String room, String slotTime) {
    var active = repo.findActiveByStudent(studentId);
    if (active.size() &gt;= 2) {
        throw new IllegalStateException("Student " + studentId + " already has " + active.size() + " active bookings (max 2)");
    }
    if (repo.hasActiveConflict(room, slotTime)) {
        throw new IllegalStateException("Room " + room + " at " + slotTime + " is already booked");
    }
    return repo.save(studentId, room, slotTime);
}</code></pre>
<div class="out">Java 21 booked: JAVA-1
Java 21 booked: JAVA-2
Java 21 blocked: Student SE180002 already has 2 active bookings (max 2)</div>

<p>Khi đưa vào dự án Spring Boot đầy đủ (Chương 5 và 7), chú thích JPA chỉ nằm ở lớp adapter bên ngoài, còn thư viện <strong>ArchUnit</strong> đảm nhận đúng vai trò fitness function mà <code>node:test</code> vừa chạy ở trên:</p>

<pre><code class="language-java"><span class="tok-comment">// Đoạn này không chạy trong bài — cần dự án Spring Boot và thư viện ArchUnit;</span>
<span class="tok-comment">// hành vi kiểm ranh giới và luật nghiệp vụ tương đương đã chạy thật ở Demo 1, 2 và 4 phía trên.</span>
@Repository
class JpaBookingAdapter implements BookingRepository {
    private final SpringDataBookingJpa jpa;
    JpaBookingAdapter(SpringDataBookingJpa jpa) { this.jpa = jpa; }
    // ánh xạ giữa JPA entity và bản ghi miền LabBooking
}

// Bài test fitness bằng ArchUnit (học kỹ ở Bài 5.4)
ArchRule domainMustNotDependOnJpa = noClasses()
    .that().resideInAPackage("..booking.domain..")
    .should().dependOnClassesThat().resideInAnyPackage("jakarta.persistence..", "..booking.adapter..");</code></pre>

<p><strong>Nhìn thẳng vào đánh đổi (trade-off) &amp; mẫu ADR đầu tiên:</strong> Chúng ta KHÔNG nói "hễ viết backend là phải tách port/adapter cho mọi tính năng". Tách ranh giới có cái giá là thêm số lượng file và mã ánh xạ dữ liệu; với một script chạy một lần hoặc bảng danh mục CRUD mỏng không có luật nghiệp vụ phức tạp, gọi thẳng Prisma hoàn toàn hợp lý. Ngược lại, với miền nghiệp vụ lõi nhiều ràng buộc và sống lâu như LabFlow, ranh giới này hoàn vốn rất nhanh. Dưới đây là một <strong>ADR (Architecture Decision Record — Bản ghi quyết định kiến trúc)</strong> mẫu hoàn chỉnh cho LabFlow — giống biên bản họp ghi rõ "vì sao chọn" — mà bạn có thể chép ngay vào repo của mình:</p>

<pre><code class="language-text"># ADR-0001: Khởi đầu LabFlow bằng Modular Monolith có lõi Port/Adapter

- Trạng thái: Đã chấp nhận (2026-12-01)
- Bối cảnh: Đội 4 sinh viên dựng LabFlow (đặt phòng lab, mượn thiết bị, thu dữ liệu IoT,
  trợ lý AI) trên một CSDL PostgreSQL và một VPS duy nhất. Yêu cầu thay đổi qua từng sprint.
- Quyết định: Dựng một ứng dụng backend triển khai thành một khối nhưng chia chặt bên trong
  theo miền nghiệp vụ (modular monolith: booking, equipment, telemetry); tách luật đặt phòng
  sau cổng BookingRepository và rào bằng fitness test tự động trong CI.
- Phương án bị loại:
  1. Tách microservices ngay ngày đầu — chi phí mạng, triển khai và debug quá sức đội 4 người.
  2. Dịch vụ CRUD phẳng gọi ORM khắp nơi — nhanh ở tuần 1 nhưng phạm vi ảnh hưởng quá lớn ở tuần 10.
- Hệ quả (đánh đổi):
  + Được: triển khai một bước, giao dịch ACID gọn trong module, unit test lõi không cần CSDL,
    và giữ sẵn "đường cắt sạch" để tách riêng một module thành service nếu sau này tải thật sự đòi hỏi.
  - Mất: thêm file interface/adapter và phải giữ kỷ luật không JOIN chéo bảng giữa các module.
  - Xem xét lại khi: một module (ví dụ thu dữ liệu cảm biến IoT) cần mở rộng độc lập hoặc có đội riêng.</code></pre>

<h3>Lịch sử kiến trúc phần mềm: gần 60 năm từ phòng máy 1968 tới hệ phân tán hiện đại</h3>
<p>Kiến trúc phần mềm không phải thứ mới xuất hiện cùng thời cloud hay microservices. Gần như mọi kỹ thuật trong khoá học này đều là câu trả lời cho những bài học đắt giá tích luỹ suốt gần sáu thập kỷ. Nắm dòng thời gian giúp bạn phân biệt đâu là nguyên lý bền vững 50 năm, đâu chỉ là xu hướng nhất thời:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1968</span><div class="lz-nbody"><div class="lz-ntitle">Edsger W. Dijkstra (hệ THE) &amp; Melvin Conway</div><div class="lz-nsub">Dijkstra thiết kế hệ điều hành đa chương trình THE theo các tầng nghiêm ngặt để có thể kiểm chứng từng tầng độc lập. Cùng năm 1968, Melvin Conway công bố bài báo <em>"How Do Committees Invent?"</em>: mọi tổ chức cuối cùng đều tạo ra phần mềm có cấu trúc phản chiếu chính sơ đồ giao tiếp nội bộ của tổ chức đó (Định luật Conway).</div></div></div>
<div class="lz-node"><span class="lz-badge">1972</span><div class="lz-nbody"><div class="lz-ntitle">David Parnas — Che giấu thông tin (Information Hiding)</div><div class="lz-nsub">Trong bài báo kinh điển về cách chia hệ thống thành module, Parnas chứng minh chia mã nguồn theo <em>những quyết định thiết kế có khả năng thay đổi</em> (cách lưu dữ liệu, định dạng, giao thức) tốt hơn hẳn chia theo các bước lưu đồ. Demo 1 bạn vừa chạy chính là nguyên lý năm 1972 của Parnas viết bằng TypeScript.</div></div></div>
<div class="lz-node"><span class="lz-badge">1992</span><div class="lz-nbody"><div class="lz-ntitle">Dewayne Perry &amp; Alexander Wolf — Đặt nền móng ngành</div><div class="lz-nsub">Bài báo <em>"Foundations for the Study of Software Architecture"</em> góp phần định hình kiến trúc phần mềm thành một phân ngành kỹ thuật riêng dựa trên ba trụ: phần tử (elements), hình dạng (form) và lý do quyết định (rationale).</div></div></div>
<div class="lz-node"><span class="lz-badge">1994</span><div class="lz-nbody"><div class="lz-ntitle">Gang of Four (GoF) — Design Patterns</div><div class="lz-nsub">Gamma, Helm, Johnson và Vlissides xuất bản cuốn sách 23 mẫu thiết kế hướng đối tượng (bạn đã gặp ở SWD392). Điểm phân biệt sống còn: GoF giải quyết cấu trúc <em>bên trong</em> một module ở cấp lớp; kiến trúc quản trị cấu trúc <em>vĩ mô</em> giữa các module và ranh giới chạy thật.</div></div></div>
<div class="lz-node"><span class="lz-badge">1995</span><div class="lz-nbody"><div class="lz-ntitle">Philippe Kruchten — Mô hình góc nhìn 4+1</div><div class="lz-nsub">Chỉ ra rằng không một sơ đồ đơn lẻ nào trả lời hết câu hỏi của mọi bên liên quan: cần tách góc nhìn Logic, Tiến trình, Phát triển, Vật lý, gắn kết bằng Kịch bản (+1). Đây là tiền đề dẫn tới chuẩn ISO/IEC/IEEE 42010, mẫu tài liệu arc42 và mô hình C4 (Chương 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">1996</span><div class="lz-nbody"><div class="lz-ntitle">Mary Shaw &amp; David Garlan — Hệ thống hoá phong cách kiến trúc</div><div class="lz-nsub">Xuất bản cuốn <em>"Software Architecture: Perspectives on an Emerging Discipline"</em>, đặt tên và phân loại có hệ thống các phong cách kiến trúc lặp lại như đường ống (pipes-and-filters), phân tầng (layered), hướng sự kiện (event-based)… (Chương 3–4).</div></div></div>
<div class="lz-node"><span class="lz-badge">2003</span><div class="lz-nbody"><div class="lz-ntitle">Eric Evans — Domain-Driven Design (DDD — Thiết kế hướng miền)</div><div class="lz-nsub">Chuyển trọng tâm từ bảng cơ sở dữ liệu sang bản thân nghiệp vụ: ngôn ngữ chung (ubiquitous language), ngữ cảnh có ranh giới (bounded context), bản đồ ngữ cảnh (context map) và aggregate (Chương 6–7).</div></div></div>
<div class="lz-node"><span class="lz-badge">2005</span><div class="lz-nbody"><div class="lz-ntitle">Alistair Cockburn — Kiến trúc lục giác (Hexagonal / Ports &amp; Adapters)</div><div class="lz-nsub">Đề xuất mô hình Cổng và Bộ chuyển đổi để lõi nghiệp vụ không phụ thuộc vào giao diện, framework hay CSDL — sau đó được nối tiếp bởi Onion Architecture (Jeffrey Palermo, 2008) và bài viết Clean Architecture (Robert C. Martin, 2012) (Chương 5).</div></div></div>
<div class="lz-node"><span class="lz-badge">2014</span><div class="lz-nbody"><div class="lz-ntitle">James Lewis &amp; Martin Fowler — Microservices (và bộ đồ nghề hiện đại)</div><div class="lz-nsub">Bài viết tháng 3/2014 định danh phong cách dịch vụ nhỏ triển khai độc lập xoay quanh năng lực nghiệp vụ. Ghép cùng ADR của Michael Nygard (2011), EventStorming của Alberto Brandolini (khoảng 2013), bài bốn nghĩa Event-Driven của Fowler (2017), Team Topologies (2019) và Fundamentals of Software Architecture (2020), ta có trọn bộ đồ nghề hiện đại của khoá học này.</div></div></div>
</div>

<h3>Ba thất bại và cú quay đầu kinh điển do kiến trúc (kèm mô phỏng chạy thật)</h3>
<p>Sai lầm kiến trúc hiếm khi nổ ngay trong buổi họp đưa ra quyết định. Nó nằm im hàng tháng trời, chờ đúng ngày ra mắt, một cú triển khai trượt tay hay đợt tăng tải đột ngột để biến thành thảm hoạ. Hãy mổ xẻ ba vụ nổi tiếng đã được ghi nhận rõ ràng — và tự chạy mô phỏng cơ chế lỗi của vụ đầu tiên ngay trên máy bạn.</p>

<h4>1. Knight Capital Group (01/08/2012) — mất khoảng 440 triệu USD trong 45 phút</h4>
<p>Theo lệnh xử phạt chính thức của Uỷ ban Chứng khoán Hoa Kỳ (U.S. SEC, tháng 10/2013), Knight Capital — khi đó là một trong những nhà tạo lập thị trường chứng khoán lớn nhất nước Mỹ — triển khai phần mềm định tuyến lệnh mới cho chương trình NYSE Retail Liquidity Program (RLP) lên tám máy chủ production. Việc triển khai làm thủ công và kỹ thuật viên đã bỏ sót <strong>máy chủ thứ 8</strong>. Nguy hiểm hơn, mã RLP mới lại dùng lại một lá cờ (flag) từng gắn với đoạn mã cũ bị bỏ quên từ năm 2003 ("Power Peg", đoạn mã kiểm thử/cũ chưa bao giờ được xoá sạch khỏi mã nguồn). Khi sàn mở cửa và lệnh thật mang lá cờ mới chạy trúng máy chủ thứ 8 chưa cập nhật, đoạn mã cũ thức dậy và bắn ra hàng triệu giao dịch sai suốt khoảng 45 phút. Knight thiệt hại khoảng <strong>440 triệu USD</strong> trước thuế và phải nhờ nhà đầu tư bên ngoài giải cứu.</p>
<p>Chạy tệp <code>03-knight-flag-sim.ts</code> để nhìn thấy tận mắt cơ chế cấu trúc đó diễn ra trong bộ nhớ — và thấy hai lớp rào kiến trúc (chốt kiểm đồng bộ phiên bản tự động và cấm tái sử dụng tên cờ cũ) chặn đứng sự cố ra sao:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-0-8-bat-dau-tai-day/03-knight-flag-sim.ts (trích đoạn lõi)</span>
function handleOrder(node: ServerNode, order: Order) {
  if (node.version === 'v2-new-rlp') {
    return { fills: 1, runaway: false, note: node.id + ' (' + node.version + ') -&gt; normal fill' };
  }
  if (order.flag === 'FLAG_X') {
    return { fills: 500, runaway: true, note: node.id + ' (' + node.version + ') -&gt; RUNAWAY 500 unintended fills!' };
  }
  return { fills: 0, runaway: false, note: node.id + ' (' + node.version + ') -&gt; unknown flag rejected safely' };
}
<span class="tok-comment">// Lệnh chạy: node chay/swarch-0-8-bat-dau-tai-day/03-knight-flag-sim.ts</span></code></pre>
<div class="out">=== Scenario A: Reused flag + manual 7/8 deploy + no kill-switch ===
Order #8: srv-08 (v1-legacy-power-peg) -&gt; RUNAWAY 500 unintended fills!
Order #16: srv-08 (v1-legacy-power-peg) -&gt; RUNAWAY 500 unintended fills!
Summary A: 16 orders sent -&gt; 1014 total fills (2 runaway bursts from srv-08)

=== Scenario B: Automated parity gate + versioned contract (no reused flag) ===
Deploy parity gate BLOCKED traffic: mixed versions detected -&gt; v2-new-rlp, v1-legacy-power-peg
Even if traffic leaked to srv-08: srv-08 (v1-legacy-power-peg) -&gt; unknown flag rejected safely</div>

<p><strong>Bài học kiến trúc:</strong> Xoá sạch mã chết (dead code) thay vì để ngủ sau cờ cấu hình; không bao giờ gán nghĩa mới cho một cờ/hợp đồng cũ giữa các phiên bản; tự động hoá triển khai kèm chốt kiểm đồng bộ phiên bản; và đặt cầu dao (circuit breaker / kill-switch) chặn vòng lặp ghi tự động.</p>
<div class="note-ct"><strong>Đúng họ sự cố này đã xảy ra ngay trên cuongthai.com (ở quy mô dự án cá nhân):</strong>
<ul>
<li><strong>02/07/2026:</strong> production vô tình chạy một bản build cũ dựng dở không gắn route <code>/api/v1/gifs</code> → trả 404 → cách phòng: thêm cửa kiểm sau deploy (smoke-test), route GET cốt lõi nào trả 404 là đánh hỏng lượt deploy.</li>
<li><strong>03/07 &amp; 06/07/2026:</strong> hai quy trình tự deploy khi push lên <code>main</code> chạy đua nhau → feed trả lỗi 500 vì schema CSDL đi sau ảnh mới, rồi container backend chết <code>Exited (137)</code> + để lại container mồ côi → cách phòng: bỏ deploy-khi-push, chỉ deploy bằng một script chạy tay theo trình tự cố định.</li>
<li><strong>18/08/2026:</strong> dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) → build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, <strong>API chết 502 khoảng bảy phút</strong> → bài học: "build xanh không có nghĩa là ảnh chạy được", phải thêm chốt kiểm trước khi đẩy.</li>
</ul>
<p>Cùng một bài học gốc với Knight Capital: kiến trúc triển khai và cửa kiểm tự động là một phần của kiến trúc hệ thống, không phải chuyện phụ làm sau.</p></div>

<h4>2. HealthCare.gov ra mắt sập (01/10/2013)</h4>
<p>Khi cổng bảo hiểm y tế liên bang Mỹ mở cửa ngày 01/10/2013, trang web lập tức treo và sập gần như hoàn toàn trước lượng người truy cập ngày đầu. Các báo cáo của Văn phòng Trách nhiệm Chính phủ Mỹ (GAO) và hậu kiểm chính thức chỉ ra nguyên nhân mang tính kiến trúc chứ không chỉ một lỗi gõ nhầm: hàng chục nhà thầu khác nhau xây từng mảnh dưới sự điều phối của CMS mà thiếu một kiến trúc sư kỹ thuật đầu mối chịu trách nhiệm tích hợp đầu–cuối; một thay đổi yêu cầu vào phút chót buộc người dân phải tạo tài khoản và đăng nhập <em>trước cả khi xem thử gói bảo hiểm</em>, khiến tải dồn thẳng vào phân hệ xác thực ngay cửa vào; các lời gọi đồng bộ móc xích chặt sang nhiều kho dữ liệu chính phủ; và thiếu kiểm thử tải đầu–cuối ở quy mô thực tế trước ngày khai trương.</p>
<p><strong>Bài học kiến trúc:</strong> Định luật Conway sẽ phản đòn rất mạnh khi ranh giới giữa các nhà thầu thay thế cho ranh giới miền nghiệp vụ. Các đặc tính kiến trúc (xem công khai chịu tải đỉnh khác với đăng nhập giao dịch) phải viết thành kịch bản đo được (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>) và kiểm thử đầu–cuối trước khi mở cửa.</p>

<h4>3. Amazon Prime Video (2023) — quay về một khối cho đúng một luồng xử lý</h4>
<p>Tháng 3/2023, đội kỹ thuật giám sát chất lượng âm thanh/video (VQA) của Amazon Prime Video đăng bài trên blog kỹ thuật chính thức kể về việc tái cấu trúc dịch vụ giám sát luồng video của họ. Ban đầu, dịch vụ được tách qua nhiều bước serverless/microservices dùng AWS Step Functions và Lambda, chuyền các khung hình video và trạng thái trung gian qua Amazon S3 giữa các chặng. Khi mở rộng tải, việc điều phối từng bước chuyển trạng thái qua Step Functions và ghi/đọc dữ liệu trung gian qua S3 nhanh chóng chạm ngưỡng mở rộng và đẩy chi phí tăng vọt.</p>
<p>Đội kỹ thuật đã gom các thành phần phối hợp dày đặc đó về chạy trong một tiến trình duy nhất (nguyên khối) trên Amazon ECS, chuyền khung hình trực tiếp trong bộ nhớ thay vì qua S3 và Step Functions — đồng thời vẫn nhân bản ngang nhiều bản sao của dịch vụ khi tải tăng. Trên blog chính thức, đội Prime Video cho biết thay đổi này giúp giảm hơn 90% chi phí hạ tầng cho đúng luồng giám sát đó và tăng khả năng chịu tải.</p>
<p><strong>Chú ý chống cực đoan — kiến trúc là đánh đổi:</strong> Vụ này KHÔNG chứng minh "microservices luôn tệ hay đắt" — phần lớn hệ thống Amazon Prime Video vẫn là hệ phân tán. Nó chứng minh rằng <strong>đặt một ranh giới mạng và lưu trữ chen giữa hai bước phải chuyền lượng dữ liệu khổng lồ liên tục là đặt sai ranh giới</strong>. Tách hay gom tiến trình luôn phải căn cứ vào đặc tính tải thật.</p>

<p><strong>Góc kẻ xấu &amp; rủi ro bảo mật ở tầm kiến trúc:</strong> Ranh giới kiến trúc lỏng lẻo không chỉ đốt tiền hay gây 502 — nó còn mở cửa cho kẻ xấu hoặc sự cố dữ liệu nghiêm trọng. Khi controller truy vấn thẳng vào bảng dùng chung mà không đi qua ranh giới miền và lớp kiểm tra quyền sở hữu đối tượng, chỉ thiếu một điều kiện <code>WHERE owner_id = ?</code> là lộ sạch dữ liệu người dùng khác (lỗi BOLA — học kỹ ở <a href="/courses/api-design">API Design</a>). Hay khi môi trường dev/test dùng chung khoá lưu trữ hoặc cổng gửi thư với production — như <strong>sự cố ngày 10/10/2026 trên cuongthai.com</strong>, lúc chạy test trên máy cá nhân với khoá R2 thật làm rác 98 tệp lên bucket production và một lượt chạy tự động gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về — chỉ một cấu hình nhầm là làm hỏng dữ liệu thật. Cách phòng ở tầm kiến trúc: bật tự động "hộp cát" (sandbox) lưu trữ và email khi không phải production, tách rõ quyền sở hữu dữ liệu theo từng bounded context và rào ranh giới bằng kiểm tra tự động trong CI.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thiết kế để làm đẹp CV ("Resume-Driven Development"): tách dự án 4 sinh viên thành 8 microservices.</strong> Nhiều sinh viên và lập trình viên trẻ chọn microservices chỉ vì thấy các hãng công nghệ lớn hay nhắc tới. Kết quả thường là một <em>distributed monolith</em> (nguyên khối phân tán — vừa mang nhược điểm của cả hai): sửa một tính năng nhỏ vẫn phải sửa và deploy đồng loạt 4 dịch vụ, debug phải mở 8 cửa sổ log, không JOIN được bảng dữ liệu, timeout mạng gây ghi dở dang, và nửa học kỳ trôi qua chỉ để sửa file YAML. Hãy bắt đầu bằng một <strong>modular monolith</strong> có ranh giới sạch; chỉ tách dịch vụ khi có lý do đo được về tải, cô lập lỗi hoặc tốc độ phát hành độc lập giữa các đội.</p></div>

<h3>Khoá này khác gì với SWD392 và các khoá lân cận trên web?</h3>
<p>Khi nhìn danh mục trên web, bạn sẽ thấy nhiều khoá có từ khoá gần giống nhau. Mỗi khoá giữ đúng một mảnh ghép riêng để không chồng chéo:</p>

<table>
<thead>
<tr><th>Khoá trên cuongthai.com</th><th>Trọng tâm của khoá đó</th><th>Khoá Software Architecture bổ sung gì</th></tr>
</thead>
<tbody>
<tr><td><a href="/courses/software-architecture-and-design">SWD392 (Academy)</a></td><td>Giáo trình trường FPTU: vẽ UML, quy trình COMET, 23 mẫu GoF, SOLID, giới thiệu 9 thuộc tính chất lượng và 6 kiểu kiến trúc.</td><td>Kế thừa nền tảng đó (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Bài 0.1</a> tóm gọn trong 1 trang) rồi đi sâu thực chiến: lập luận đánh đổi, C4/ADR/arc42, dựng hexagonal chạy thật, DDD chiến lược &amp; chiến thuật, saga/outbox, ATAM (Architecture Tradeoff Analysis Method — phương pháp phân tích đánh đổi kiến trúc) và fitness function trong CI.</td></tr>
<tr><td><a href="/courses/api-design">API Design</a></td><td>Hợp đồng HTTP ở rìa ngoài: thiết kế tài nguyên, mã trạng thái, phân trang, versioning, idempotency, bảo mật OWASP API.</td><td>Thiết kế cấu trúc <em>bên trong</em> sau lớp API và cách nhiều miền nghiệp vụ phối hợp nhau mà không rối chằng chịt.</td></tr>
<tr><td><a href="/courses/system-design">System Design</a></td><td>Thiết kế hệ thống chịu tải quy mô lớn cho phỏng vấn &amp; hạ tầng: load balancer, cache, sharding, CDN, ước lượng QPS/lưu trữ.</td><td>Tập trung vào cấu trúc mã/module, mô hình hoá miền nghiệp vụ, ranh giới tiến hoá theo thời gian và quản trị quyết định (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Bài 0.2</a> phân chia chi tiết).</td></tr>
<tr><td><a href="/courses/distributed-systems">Distributed Systems</a></td><td>Lý thuyết lõi hệ phân tán: đồng hồ logic, đồng thuận Raft/Paxos, nhân bản, định lý CAP, lý thuyết 2PC và saga.</td><td>Áp dụng các ràng buộc đó thành thiết kế ứng dụng cụ thể: saga có bù trừ nghiệp vụ, outbox/inbox và xử lý nhất quán cuối cùng trên giao diện (Chương 8–9).</td></tr>
<tr><td><a href="/courses/kafka">Apache Kafka</a> &amp; <a href="/courses/background-jobs">Queues &amp; Background Jobs</a></td><td>Cơ chế vận hành broker và hàng đợi: partition, consumer group, Debezium CDC, worker BullMQ, retry.</td><td>Quyết định <em>khi nào</em> nên dùng sự kiện hay gọi đồng bộ, thiết kế hợp đồng sự kiện và phân biệt 4 nghĩa khác nhau của kiến trúc hướng sự kiện.</td></tr>
<tr><td><a href="/courses/cloud-architecture">Cloud Architecture</a></td><td>Kiến trúc hạ tầng đám mây đa tài khoản, mạng VPC, multi-AZ, khôi phục thảm hoạ (RPO/RTO), quản trị chi phí FinOps.</td><td>Hợp học <em>sau</em> hoặc song song khoá này: chia đúng ranh giới phần mềm trước, rồi mới chọn tài khoản và vùng cloud để chạy chúng.</td></tr>
</tbody>
</table>

<h3>Cần biết gì trước — học xong làm được gì — và tổ chức lớn áp dụng ra sao?</h3>
<p><strong>Kiến thức nền cần có trước:</strong> Bạn không cần phải là kỹ sư nhiều năm kinh nghiệm mới học được, nhưng nên đã tự code được một backend nhiều file bằng <a href="/courses/nodejs">Node.js</a> + <a href="/courses/typescript">TypeScript</a> (hoặc <a href="/courses/spring-boot">Spring Boot</a>), biết truy vấn SQL với <a href="/courses/postgresql">PostgreSQL</a> và chạy container cơ bản với <a href="/courses/docker">Docker</a>. Đã qua <a href="/courses/software-architecture-and-design">SWD392</a> và <a href="/courses/api-design">API Design</a> sẽ giúp bạn đi nhanh hơn — nhưng nếu quên hoặc chưa học đủ, mỗi khái niệm dùng tới đều được giải thích gọn ngay tại chỗ để bạn không bị hổng.</p>

<p><strong>Học xong làm được gì &amp; vị trí việc làm:</strong> Kết thúc khoá, bạn tự tay làm được trọn bộ việc thiết kế một hệ thống nghiêm túc: rút đặc tính kiến trúc từ yêu cầu mơ hồ, viết kịch bản chất lượng kiểm được; vẽ sơ đồ C4 bằng code (Structurizr) và viết ADR/RFC thuyết phục được đồng đội; dựng ứng dụng hexagonal / modular monolith có fitness function tự động canh ranh giới trong CI; chạy buổi EventStorming, vẽ Context Map, code Aggregate giữ bất biến, thiết kế Saga bù trừ, Outbox/Inbox và CQRS (Command Query Responsibility Segregation — tách mô hình ghi và đọc); chạy buổi đánh giá ATAM rút gọn. Đây chính là các kỹ năng mở khoá vòng phỏng vấn backend lên <strong>Senior → Tech Lead → Software Architect / Solution Architect</strong>, vòng thi thiết kế <em>architecture kata</em>, và giúp bạn bảo vệ mượt đồ án SWP391 / SEP490 (xem chi tiết lộ trình nghề ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Bài 0.9</a>).</p>

<p><strong>Các tổ chức lớn thật đang áp dụng những nguyên lý này (kèm nguồn chính thức):</strong></p>
<ul>
<li><strong>Shopify (Modular Monolith — blog kỹ thuật chính thức, 2019):</strong> Thay vì xé nền tảng thương mại điện tử khổng lồ thành hàng trăm microservices, đội kỹ thuật Shopify tái cấu trúc hệ thống Rails thành một <em>modular monolith</em> có ranh giới thành phần chặt chẽ để hàng trăm kỹ sư phát triển nhanh mà không gánh độ phức tạp của mạng phân tán.</li>
<li><strong>Segment (Gom lại từ microservices — blog chính thức, 2018):</strong> Trong bài <em>"Goodbye Microservices"</em>, kỹ sư của Segment kể lại việc tách hơn một trăm dịch vụ tích hợp đích thành các repo microservice riêng lẻ đã biến việc nâng cấp thư viện chung và kiểm thử thành gánh nặng vận hành — khiến họ quyết định gom các worker đó về một dịch vụ duy nhất.</li>
<li><strong>Amazon Prime Video (Đặt lại ranh giới theo tải — blog kỹ thuật chính thức, 2023):</strong> Như đã phân tích ở trên, đội giám sát âm thanh/video gom đường ống xử lý khung hình mật độ cao từ các chặng Step Functions/Lambda/S3 về một tiến trình trên ECS, và đội ngũ cho biết đã giảm hơn 90% chi phí hạ tầng cho riêng luồng đó.</li>
</ul>

<p><strong>Bản đồ học trước — song song — sau trên web:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Học trước</span><span class="lz-t">Backend + CSDL + Docker</span><span class="lz-d"><a href="/courses/nodejs">Node.js</a> / <a href="/courses/typescript">TypeScript</a> (hoặc <a href="/courses/spring-boot">Spring Boot</a>), <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a>, <a href="/courses/software-architecture-and-design">SWD392</a>, <a href="/courses/api-design">API Design</a>.</span></div>
<div class="lz-step"><span class="lz-k">2. Học kèm</span><span class="lz-t">Quy mô &amp; Hàng đợi</span><span class="lz-d">Nên học song song hoặc trước Chương 8–9: <a href="/courses/system-design">System Design</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/kafka">Apache Kafka</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, <a href="/courses/testing">Testing</a>.</span></div>
<div class="lz-step"><span class="lz-k">3. Khoá này</span><span class="lz-t">Software Architecture</span><span class="lz-d">15 phần: đánh đổi, C4/ADR, phong cách, hexagonal, DDD, event-driven, saga/outbox/CQRS, Strangler Fig, ATAM, Team Topologies, dự án LabFlow.</span></div>
<div class="lz-step"><span class="lz-k">4. Học tiếp</span><span class="lz-t">Cloud &amp; Vận hành thật</span><span class="lz-d">Đi tiếp <a href="/courses/cloud-architecture">Cloud Architecture</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> và <a href="/courses/threat-modeling">Threat Modeling</a>. Xem lộ trình tổng: <a href="/roadmap/software-architect">Software Architect</a>, <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/system-design">System Design</a>, <a href="/roadmap/nodejs">Node.js</a>, <a href="/roadmap/cloud-architect">Cloud Architect</a>.</span></div>
</div>

<h3>Dự án xuyên suốt khoá: Kiến trúc LabFlow AI từ đầu tới cuối (và 5 đề tài để bạn chọn)</h3>
<p>Đọc hết sách kiến trúc mà không áp vào một dự án thật thì chỉ đọng lại vài thuật ngữ tiếng Anh. Vì vậy, cuối mỗi chương trong khoá này đều có một bài <strong>🛠 Mốc dự án</strong> tạo ra một sản phẩm tài liệu hoặc đoạn mã chạy thật — và Chương 14 gom tất cả thành một hồ sơ kiến trúc hoàn chỉnh bạn mang đi bảo vệ trước hội đồng (SWP391 / SEP490) hoặc đưa vào CV khi đi phỏng vấn:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chương 1–2</span><span class="lz-t">Đặc tính, C4 &amp; ADR</span><span class="lz-d">Viết kịch bản chất lượng kiểm được, vẽ sơ đồ C4 bằng code Structurizr và 5 ADR đầu tiên.</span></div>
<div class="lz-step"><span class="lz-k">Chương 3–5</span><span class="lz-t">Phong cách &amp; Lõi Hexagonal</span><span class="lz-d">Chấm sao chọn phong cách, dựng lõi port/adapter (Node.js/TS + đối chiếu Spring Boot), gắn fitness test CI.</span></div>
<div class="lz-step"><span class="lz-k">Chương 6–7</span><span class="lz-t">DDD Context &amp; Aggregate</span><span class="lz-d">Chạy EventStorming, vẽ Context Map và cài đặt Aggregate giữ chặt bất biến nghiệp vụ.</span></div>
<div class="lz-step"><span class="lz-k">Chương 8–11</span><span class="lz-t">Sự kiện, Saga, ACL &amp; ATAM</span><span class="lz-d">Cài outbox/inbox, saga đặt lịch có bù trừ, mô hình đọc CQRS, ACL (Anti-Corruption Layer — lớp chống hỏng nối hệ cũ của trường) và ATAM rút gọn.</span></div>
<div class="lz-step"><span class="lz-k">Chương 14</span><span class="lz-t">Gom hồ sơ &amp; Bảo vệ</span><span class="lz-d">Hoàn thiện tài liệu arc42 rút gọn và luyện trả lời câu hỏi phản biện "vì sao không làm X?".</span></div>
</div>

<p><strong>Chọn đề tài dự án xuyên suốt của bạn (đề tài mặc định hoặc 4 biến thể gợi ý + ô tự chọn):</strong></p>
<div class="kv-grid">
  <div class="kv"><span class="k">1. LabFlow AI (Mặc định theo sát khoá)</span><span class="v">Hệ thống đặt phòng lab trường đại học, mượn thiết bị, thu dữ liệu cảm biến IoT và trợ lý AI tra cứu bài thực hành — khớp từng demo và mốc dự án trong khoá.</span></div>
  <div class="kv"><span class="k">2. CT-Ticket (Bán vé sự kiện CLB / hội thảo)</span><span class="v">Chịu đỉnh tải lúc mở bán vé đột biến, giữ ghế có thời hạn, chống bán trùng chỗ và saga thanh toán/hoàn vé.</span></div>
  <div class="kv"><span class="k">3. MediQueue (Đặt lịch khám phòng mạch tư)</span><span class="v">Đặt khung giờ bác sĩ tránh trùng, tách riêng ngữ cảnh hồ sơ bệnh án bảo mật, nhắc lịch bất đồng bộ và đối soát thanh toán.</span></div>
  <div class="kv"><span class="k">4. FreshRoute (Giao nông sản lạnh liên tỉnh)</span><span class="v">Đặt đơn hàng, giữ tồn kho lạnh, đường ống sự kiện giám sát nhiệt độ IoT trên xe và bù trừ tự động khi huỷ chuyến.</span></div>
  <div class="kv"><span class="k">5. FPT-PeerTutor (Đặt lịch kèm học 1–1)</span><span class="v">Ghép gia sư–sinh viên, chống trùng lịch rảnh, sổ cái ký quỹ điểm thưởng và mô hình đọc CQRS cho đối soát chi trả.</span></div>
  <div class="kv"><span class="k">6. Đề tài tự chọn của riêng bạn</span><span class="v">Mang thẳng đồ án SWP391/SEP490 hoặc sản phẩm cá nhân của bạn vào — chỉ cần có ít nhất 2 miền nghiệp vụ tương tác nhau và 1 bất biến chặt cần bảo vệ.</span></div>
</div>
<div class="callout ok"><p><strong>Việc cần làm ngay bây giờ:</strong> Hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới (chọn 1 trong 5 đề tài gợi ý trên hoặc nhập đề tài tự chọn của bạn). Từ Chương 1 trở đi, mỗi bài <strong>🛠 Mốc dự án</strong> sẽ bồi đắp thành đúng một hồ sơ kiến trúc thật của riêng bạn.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Hãy bỏ qua hình ảnh lỗi thời về một kiến trúc sư ngồi một mình vẽ sơ đồ bằng PowerPoint rồi ban hành xuống cho lập trình viên. Ở các đội kỹ thuật thực tế (từ công ty làm sản phẩm tới doanh nghiệp outsourcing như FPT Software), kiến trúc phần mềm diễn ra qua năm thói quen rất cụ thể:</p>
<ul>
<li><strong>ADR nằm trong Git ngay cạnh mã nguồn:</strong> Mỗi quyết định quan trọng là một file Markdown trong <code>docs/adr/0001-….md</code>, được review qua Pull Request y hệt code. Sáu tháng sau, thực tập sinh mới vào dự án không cần đoán mò <em>vì sao</em> đội từng chọn PostgreSQL hay giữ modular monolith.</li>
<li><strong>Viết RFC ngắn trước các quyết định khó quay đầu:</strong> Trước khi bỏ 3 tuần tách dịch vụ hay đổi cơ chế xác thực, kỹ sư viết bản RFC (Request for Comments — tài liệu xin góp ý) dài 2–3 trang nêu vấn đề, 2–3 phương án và đánh đổi rõ ràng để cả đội bắt lỗi ngay khi chi phí sửa chỉ mất vài phút.</li>
<li><strong>EventStorming &amp; Design Review không đổ lỗi:</strong> Buổi EventStorming kéo cả lập trình viên lẫn người làm nghiệp vụ đứng chung một bảng để thống nhất từ vựng. Buổi review thiết kế tập trung hỏi rủi ro ("bước 2 rớt mạng sau khi bước 1 đã lưu thì sao?"), không tranh thắng thua cá nhân.</li>
<li><strong>Fitness function chạy tự động trong CI:</strong> Thay vì kiến trúc sư phải căng mắt duyệt từng Pull Request xem có ai import sai tầng không, bài test tự động (như Demo 2 hay ArchUnit) sẽ đánh đỏ pipeline ngay khi vi phạm.</li>
<li><strong>Thương lượng với PM và khách hàng ở công ty outsourcing bằng chi phí và rủi ro:</strong> Khách hàng hiếm khi quan tâm chữ "Hexagonal" hay "DDD". Tech lead giỏi dịch ranh giới thành tiền và tiến độ: <em>"Nếu hôm nay viết báo cáo chọc thẳng vào bảng đơn hàng, tháng sau khách đổi luồng tính phí sẽ tốn thêm 5 ngày công kiểm thử hồi quy."</em></li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Kiến trúc sư tháp ngà" (Ivory Tower Architect).</strong> Người làm kiến trúc mà ngừng đọc code, không bao giờ xem log production và chỉ vẽ slide thật đẹp sẽ tạo ra thứ "kiến trúc trên giấy" tách rời hoàn toàn khỏi hệ thống đang chạy chỉ sau vài tuần. Kiến trúc sư tốt luôn giữ tay gần mã nguồn, quy trình build/deploy và biên bản sự cố thật.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Intern / Fresher — "Kiến trúc phần mềm khác gì với mẫu thiết kế (GoF) hay SOLID bạn học ở trường?"</span><span class="v"><strong>Trả lời mẫu:</strong> SOLID và GoF lo cấu trúc vi mô bên trong một module (cách chia lớp, interface, khởi tạo đối tượng) và chi phí sửa lại tương đối rẻ. Kiến trúc lo những quyết định vĩ mô rất đắt nếu phải đổi về sau — đơn vị triển khai, ranh giới module, quyền sở hữu dữ liệu, giao tiếp đồng bộ hay bất đồng bộ và các đặc tính chất lượng toàn hệ thống.<br><strong>Câu hỏi đào sâu "vì sao":</strong> "Kể một chỗ trong đồ án của bạn từng rất khó sửa về sau?"<br><strong>Lỗi hay gặp:</strong> Trả lời "kiến trúc là vẽ sơ đồ UML trước khi code" — sơ đồ chỉ là phương tiện truyền đạt, không phải bản thân kiến trúc.</span></div>
  <div class="kv"><span class="k">Fresher / 1 năm — "Đội 4 người làm app đặt phòng lab cho 5.000 sinh viên: chọn monolith hay microservices? Vì sao?"</span><span class="v"><strong>Trả lời mẫu:</strong> Bắt đầu bằng một modular monolith dùng một cơ sở dữ liệu PostgreSQL. 5.000 sinh viên nằm gọn trong sức chịu tải của một máy chủ đánh index tốt, giao dịch ACID đơn giản, và đội 4 người tránh được gánh nặng mạng, deploy và debug phân tán. Giữ ranh giới module sạch để sau này nếu đo thấy một phần nóng thật sự (ví dụ thu dữ liệu IoT) mới tách riêng.<br><strong>Câu hỏi đào sâu "vì sao":</strong> "Dấu hiệu đo được nào sẽ khiến bạn quyết định tách một module ra dịch vụ riêng?"<br><strong>Lỗi hay gặp:</strong> Chọn ngay microservices "để sau này chịu tải hàng triệu người dùng" mà bỏ qua cỡ đội và tải thực tế.</span></div>
  <div class="kv"><span class="k">1–2 năm — "Kể một quyết định kiến trúc làm tăng chi phí sửa đổi — và nếu làm lại bạn rào nó thế nào?"</span><span class="v"><strong>Trả lời mẫu:</strong> Nêu một tình huống ghép nối chặt cụ thể (ví dụ gọi thẳng truy vấn ORM/SQL rải rác khắp controller, hoặc môi trường dev/test dùng chung khoá lưu trữ production). Chỉ ra phạm vi ảnh hưởng thực tế đã gặp, rồi nêu hai lớp rào: cô lập phần dễ đổi sau port/adapter và gắn fitness test tự động trong CI hoặc hộp cát môi trường để lỗi không lén quay lại.<br><strong>Câu hỏi đào sâu "vì sao":</strong> "Sao không chỉ dựa vào code review bằng mắt để bắt lỗi đó?"<br><strong>Lỗi hay gặp:</strong> Đổ lỗi cho đồng đội ("do mọi người bất cẩn") thay vì chỉ ra lớp rào cấu trúc bị thiếu.</span></div>
  <div class="kv"><span class="k">3+ năm / Tech Lead — "Vụ Amazon Prime Video 2023 gom một luồng giám sát từ serverless/microservices về một khối dạy ta điều gì?"</span><span class="v"><strong>Trả lời mẫu:</strong> Nó cho thấy ranh giới tiến trình phải đi theo đặc tính tải và mức độ trao đổi dữ liệu, không đi theo trào lưu. Chẻ các bước xử lý khung hình video dày đặc qua Step Functions, Lambda và S3 biến thao tác rẻ trong RAM thành hàng loạt bước I/O và điều phối tốn kém. Gom đúng các bước gắn chặt đó về một tiến trình ECS giúp giảm chi phí và tăng khả năng mở rộng — trong khi phần còn lại của Prime Video vẫn phân tán.<br><strong>Câu hỏi đào sâu "vì sao":</strong> "Vậy khi nào cái giá của một ranh giới mạng mới thật sự đáng trả?"<br><strong>Lỗi hay gặp:</strong> Kết luận cực đoan về một phía ("microservices đã chết" hoặc "monolith không bao giờ mở rộng được").</span></div>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở terminal tại thư mục làm việc và chạy <code>node chay/swarch-0-8-bat-dau-tai-day/01-compare-change-cost.ts</code>. Đọc mục 3 trong output và kiểm chứng vì sao <code>src/tangled</code> có phạm vi ảnh hưởng 3/3 file nhập SQLite còn <code>src/decoupled</code> khoanh SQLite vào đúng 1/5 file.</li>
<li>Chạy bài kiểm thể trạng kiến trúc bằng lệnh <code>node --test --test-reporter=spec chay/swarch-0-8-bat-dau-tai-day/02-architecture-fitness.test.ts</code> và xác nhận cả 3 bài test đều xanh (pass).</li>
<li><strong>Tự tay phá ranh giới để thấy máy bắt lỗi:</strong> tạm thêm dòng <code>import { DatabaseSync } from 'node:sqlite';</code> vào dòng 1 của tệp <code>chay/swarch-0-8-bat-dau-tai-day/src/decoupled/domain/booking.ts</code>, chạy lại <code>node --test --test-reporter=spec chay/swarch-0-8-bat-dau-tai-day/02-architecture-fitness.test.ts</code>, nhìn fitness test chuyển <strong>ĐỎ</strong> và chỉ đích danh file vi phạm; sau đó xoá dòng import đó và chạy lại cho tới khi cả 3 test <strong>XANH</strong> trở lại.</li>
<li>Chạy <code>node chay/swarch-0-8-bat-dau-tai-day/03-knight-flag-sim.ts</code>. Sau đó tạm sửa hàm <code>buildFleetWithMissedServer()</code> để <code>srv-08</code> cũng chạy <code>'v2-new-rlp'</code>, chạy lại và xác nhận kết quả đổi thành <code>16 orders sent -&gt; 16 total fills</code> với 0 đợt lỗi bùng phát (rồi hoàn tác lại).</li>
<li>Tự viết một <code>ADR-0001</code> ngắn (6 dòng) cho đề tài dự án cuối khoá bạn vừa chọn ở trên: ghi rõ Bối cảnh, Quyết định, 1 Phương án bị loại và 1 Đánh đổi bạn chấp nhận.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã tận mắt thấy bài test fitness báo đỏ khi phá ranh giới rồi xanh lại sau khi sửa, chạy ra đúng kết quả của <code>01-compare-change-cost.ts</code> và <code>03-knight-flag-sim.ts</code> trên máy mình, và viết xong một bản <code>ADR-0001</code> ngắn có nêu ít nhất một đánh đổi cụ thể.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Software architecture (kiến trúc phần mềm)</span><span class="v">Cấu trúc vĩ mô, đặc tính chất lượng, nguyên tắc và những quyết định khó đổi định hình cách hệ thống vận hành và tiến hoá.</span></div>
  <div class="kv"><span class="k">Information hiding (che giấu thông tin — Parnas, 1972)</span><span class="v">Thiết kế mỗi module che giấu một quyết định dễ thay đổi (như CSDL hay định dạng tệp) phía sau một giao diện ổn định.</span></div>
  <div class="kv"><span class="k">Trade-off (đánh đổi)</span><span class="v">Sự đánh đổi có chủ đích giữa các mục tiêu cạnh tranh nhau (ví dụ tốc độ phát hành vs tính nhất quán mạnh); kiến trúc không có "tốt nhất", chỉ có "ít tệ nhất" cho bối cảnh.</span></div>
  <div class="kv"><span class="k">ADR (Architecture Decision Record — bản ghi quyết định kiến trúc)</span><span class="v">Tài liệu ngắn lưu trong Git ghi lại một quyết định kiến trúc quan trọng, bối cảnh, các phương án bị loại và hệ quả.</span></div>
  <div class="kv"><span class="k">Modular monolith (nguyên khối mô-đun hoá)</span><span class="v">Một ứng dụng triển khai thành một khối duy nhất nhưng chia nội bộ thành các module theo miền nghiệp vụ có ranh giới chặt — tránh chi phí mạng mà vẫn dễ bảo trì.</span></div>
  <div class="kv"><span class="k">Bounded context (ngữ cảnh có ranh giới)</span><span class="v">Ranh giới rõ ràng trong DDD mà bên trong đó một mô hình nghiệp vụ và bộ từ vựng chỉ mang một nghĩa thống nhất.</span></div>
  <div class="kv"><span class="k">Fitness function (hàm kiểm thể trạng kiến trúc)</span><span class="v">Bài kiểm tra tự động (test import, kiểm phụ thuộc, ngân sách độ trễ) chạy trong CI để phát hiện ngay khi kiến trúc bị xói mòn.</span></div>
  <div class="kv"><span class="k">Blast radius (phạm vi ảnh hưởng)</span><span class="v">Số lượng file, module, dịch vụ hoặc người dùng bị kéo theo khi một thành phần thay đổi hoặc gặp sự cố.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiến trúc phần mềm là tập hợp những quyết định rất đắt khi phải đổi về sau — cấu trúc, đặc tính chất lượng, ranh giới module và cách tích hợp — không phải việc vẽ hộp đẹp trên slide.</li>
<li>Gần 60 năm lịch sử (Dijkstra &amp; Conway 1968, Parnas 1972, Perry &amp; Wolf 1992, GoF 1994, Kruchten 1995, Shaw &amp; Garlan 1996, Evans 2003, Cockburn 2005, Lewis &amp; Fowler 2014) tạo nên đúng bộ công cụ bạn sẽ thực hành suốt khoá này.</li>
<li>Các vụ việc thật — Knight Capital mất 440 triệu USD vì deploy tay thiếu máy và tái dùng cờ cũ (2012), HealthCare.gov sập ngày ra mắt (2013), và Amazon Prime Video gom lại một luồng giám sát (2023) — chứng minh đặt sai ranh giới và thiếu chốt kiểm tự động gây thiệt hại nặng hơn lỗi cú pháp rất nhiều.</li>
<li>Mọi ranh giới đều là đánh đổi: hai bản demo chạy thật bằng Node.js và Java 21 đã chứng minh tách port/adapter thu hẹp phạm vi ảnh hưởng CSDL từ 3/3 file xuống 1/5 file và cho phép fitness test bằng <code>node:test</code> canh giữ lõi tự động.</li>
<li>Khoá này nối tiếp SWD392 mà không dạy lặp lại, phối hợp chặt với API Design, System Design, Distributed Systems, Kafka và Cloud Architecture, đồng thời gom từng chương vào hồ sơ dự án LabFlow AI (hoặc đề tài bạn chọn).</li>
<li>Trước khi sang Bài (2/2), hãy chọn và đăng ký đề tài dự án cuối khoá của bạn để mỗi mốc cuối chương trở thành bằng chứng năng lực thật cho đồ án và phỏng vấn.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p><strong>Sách nền tảng (chỉ ghi tên &amp; tác giả):</strong> <em>Fundamentals of Software Architecture</em> (Mark Richards &amp; Neal Ford) · <em>Software Architecture: The Hard Parts</em> (Neal Ford, Mark Richards, Pramod Sadalage &amp; Zhamak Dehghani) · <em>Building Evolutionary Architectures</em> (Neal Ford, Rebecca Parsons &amp; Patrick Kua) · <em>Domain-Driven Design</em> (Eric Evans, 2003) · <em>Implementing Domain-Driven Design</em> (Vaughn Vernon, 2013) · <em>Team Topologies</em> (Matthew Skelton &amp; Manuel Pais, 2019).</p>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 (Simon Brown)</span><span class="lc-sub">Tài liệu chính thức hướng dẫn vẽ kiến trúc phần mềm theo bốn mức phóng to: Context, Containers, Components và Code.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Kho mẫu ADR (Nygard, MADR), công cụ và hướng dẫn đưa ADR vào quy trình làm việc của đội.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Michael Nygard — Documenting Architecture Decisions (2011)</span><span class="lc-sub">Bài blog gốc khai sinh khái niệm ADR gọn nhẹ lưu trực tiếp trong kho mã nguồn.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Mẫu tài liệu kiến trúc arc42</span><span class="lc-sub">Khung 12 mục thực dụng để viết tài liệu kiến trúc đủ dùng mà không dài dòng dư thừa.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">James Lewis &amp; Martin Fowler — Microservices (2014)</span><span class="lc-sub">Bài viết nền tảng định nghĩa phong cách microservices, dịch vụ có ranh giới và cái giá vận hành.</span></span>
</a>
<a class="link-card" href="https://alistair.cockburn.us/hexagonal-architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">⬡</span>
  <span class="lc-body"><span class="lc-title">Alistair Cockburn — Hexagonal Architecture (Ports &amp; Adapters)</span><span class="lc-sub">Trang gốc giải thích cách giữ lõi ứng dụng độc lập khỏi giao diện, CSDL và tác nhân bên ngoài.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">microservices.io — Mẫu Transactional Outbox &amp; Microservices (Chris Richardson)</span><span class="lc-sub">Danh mục tham chiếu các mẫu saga, outbox, CQRS và tách dịch vụ sẽ học ở Chương 4 và Chương 9.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc tự động cho Java</span><span class="lc-sub">Tài liệu chính thức để viết fitness function giữ ranh giới tầng trong dự án Java và Spring Boot.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith (Trang dự án chính thức)</span><span class="lc-sub">Công cụ dựng và tự động kiểm ranh giới modular monolith kèm sự kiện miền trong Spring Boot.</span></span>
</a>
<a class="link-card" href="https://docs.pact.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Pact — Consumer-Driven Contract Testing</span><span class="lc-sub">Tài liệu chính thức về kiểm thử hợp đồng giữa các dịch vụ thay cho test end-to-end dễ vỡ (Chương 10).</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB — Chứng chỉ Kiến trúc sư phần mềm (CPSA-F)</span><span class="lc-sub">Đề cương chuẩn quốc tế và thông tin chứng chỉ kiến trúc sư phần mềm (đối chiếu ở Chương 13).</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Bốn kiểu đội và ba kiểu tương tác giúp khớp cấu trúc tổ chức với ranh giới phần mềm (Chương 12).</span></span>
</a>
<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming (Alberto Brandolini)</span><span class="lc-sub">Phương pháp tổ chức buổi khám phá miền nghiệp vụ, sự kiện và bounded context cùng chuyên gia nghiệp vụ.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Structurizr DSL</span><span class="lc-sub">Viết một mô hình C4 dạng văn bản lưu trong Git rồi tự sinh nhiều góc nhìn sơ đồ (Chương 2).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Architecture Center — Cloud Design Patterns</span><span class="lc-sub">Danh mục mẫu thiết kế độ tin cậy, dữ liệu và tích hợp rất rõ ràng (Strangler Fig, Circuit Breaker, Saga, CQRS).</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech (2023) — Tái cấu trúc dịch vụ giám sát âm thanh/video</span><span class="lc-sub">Bài viết chính thức của đội Prime Video giải thích vì sao gom một đường ống giám sát về một khối giảm hơn 90% chi phí.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering (2018) — Goodbye Microservices</span><span class="lc-sub">Câu chuyện người trong cuộc về chi phí vận hành hàng trăm repo microservice và lý do gom lại.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🛍️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering (2019) — Deconstructing the Monolith</span><span class="lc-sub">Cách Shopify biến hệ thống nguyên khối thành modular monolith để tăng tốc đội ngũ mà không cần tách microservices.</span></span>
</a>

<div class="note-ct"><p><strong>Tiếp theo:</strong> sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Bắt đầu tại đây (2/2)</a> để xem học xong làm được những gì, nấc thang nghề kiến trúc sư ở công ty thật ra sao, và lịch học theo tuần để đi tới đích mà không nản.</p></div>
</div>
`,
    },
    {
      title: "Start here (2/2) — What you can do after this course, the architect career, and where it sits in the path|||Bắt đầu tại đây (2/2) — Học xong làm được gì, nghề kiến trúc sư, và vị trí khoá trong lộ trình",
      slug: "swarch-0-9-bat-dau-lo-trinh",
      type: "LESSON",
      isFreePreview: true,
      description: "Bạn làm được gì sau khoá Kiến trúc phần mềm, lộ trình nghề từ dev tới software/solution architect, vị trí khoá trên web, nhịp học và bộ C4/ADR chạy thật cho đồ án LabFlow SEP490.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (2/2) — Outcomes, the architect career & where this course sits|||Bắt đầu tại đây (2/2) — Học xong làm được gì, nghề kiến trúc sư & vị trí khoá
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Career &amp; Learning Path</span>
<h2>What you can build after this course, what architects really do all week, and where this course sits in your path</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw what software architecture is, where its ideas came from, and what fails when boundaries are missing. Now we answer the four practical questions every student and backend engineer asks before investing fourteen weeks: what concrete artefacts you will be able to produce, how the career ladder from developer to architect actually works, how a Software Architect writes C4 diagrams and ADRs for the <strong>LabFlow SEP490</strong> capstone (with runnable Node.js and Java 21 checks), and exactly how this course fits with SWD392, API Design, System Design, Distributed Systems, Kafka, and Cloud Architecture.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-1-vai-tro">Agile Teamwork 0.1 — Team roles</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2 — Writing ADRs</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 — C4 &amp; ADR exercise</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Milestone 17 — Database ADR</a>: the basics of Scrum roles, why teams keep short decision logs, and writing your first single-topic database ADR. We will not re-teach Scrum role definitions or basic SQL-vs-NoSQL comparisons here — instead we zoom into the full architect career track, multi-module C4/ADR governance enforced by code, trade-off negotiation, and your end-to-end learning roadmap.</p></div>

<h3>What you can actually produce after this course — and what breaks when you skip it</h3>
<p>Think of learning architecture like learning to read structural blueprints and run load calculations before leading a house renovation. Anyone can buy bricks and cement; the difference shows up when the owner asks to knock down a wall three months later. Without architectural skills, four painful situations happen over and over in university capstones (SWP391 / SEP490), OJT internships, and junior backend jobs:</p>
<ul>
<li><strong>Two-hour meetings that re-argue the same question every sprint:</strong> Nobody wrote down <em>why</em> the team chose PostgreSQL over MongoDB or a modular monolith over microservices, so every new teammate reopens the debate from scratch.</li>
<li><strong>Boxes-and-arrows diagrams nobody trusts:</strong> The Report 4 SDD diagram shows five vague boxes ("Frontend", "Backend", "AI", "Database", "IoT"), while the actual codebase has <code>booking</code> importing internal queries from <code>equipment</code> and blocking HTTP threads on IoT sensor spikes.</li>
<li><strong>Hidden blast radius before demo day:</strong> Changing one column or payment status breaks three unrelated endpoints because no automated boundary check stops hurried midnight shortcuts.</li>
<li><strong>Losing arguments with PMs or clients:</strong> When a PM asks to skip refactoring for a tight deadline, saying "it violates Clean Architecture" sounds academic and gets overruled. Saying "putting IoT ingestion inside the booking API risks exhausting our 6 GB VPS during demo traffic and delaying regression testing by three days" gets heard immediately.</li>
</ul>
<p>Finish this course — including its weekly demos, chapter labs, and capstone milestones — and you will leave with six verifiable skills backed by real files in your Git repository:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Outcome 1</span><span class="lz-t">Turn vague wishes into testable quality scenarios</span><span class="lz-d">Extract the top 2–3 architecture characteristics that matter and turn them into measurable scenarios rather than buzzwords (Ch. 1).</span></div>
  <div class="lz-step"><span class="lz-k">Outcome 2</span><span class="lz-t">Publish living C4 diagrams &amp; ADRs in Git</span><span class="lz-d">Document Context, Containers, and Components as code and record every hard-to-change decision with rejected alternatives and trade-offs (Ch. 2).</span></div>
  <div class="lz-step"><span class="lz-k">Outcome 3</span><span class="lz-t">Choose styles with evidence &amp; build hexagonal cores</span><span class="lz-d">Compare monolithic vs. distributed styles objectively, isolate business logic behind ports/adapters, and lock boundaries with automated tests (Ch. 3–5).</span></div>
  <div class="lz-step"><span class="lz-k">Outcome 4</span><span class="lz-t">Split domains cleanly with strategic &amp; tactical DDD</span><span class="lz-d">Run EventStorming, draw Context Maps, and build small Aggregates that protect business invariants without tangled ORM models (Ch. 6–7).</span></div>
  <div class="lz-step"><span class="lz-k">Outcome 5</span><span class="lz-t">Design reliable async workflows across services</span><span class="lz-d">Model event-driven contracts, transactional outbox/inbox, compensating sagas, CQRS projections, and safe strangler-fig migrations (Ch. 8–10).</span></div>
  <div class="lz-step"><span class="lz-k">Outcome 6</span><span class="lz-t">Evaluate, govern &amp; defend before panels or interviewers</span><span class="lz-d">Run a two-hour lightweight ATAM, wire fitness functions into CI, and calmly answer "why did you NOT pick X?" in SEP490 or interviews (Ch. 11–14).</span></div>
</div>

<p><strong>What if…</strong> you are preparing for your FPT Software OJT interview or your SEP490 thesis defence and a senior engineer opens your GitHub repo? Most student repositories contain only source folders and a short README saying "run <code>npm install</code>". A repository that also contains a clean <code>docs/c4/</code> container map, five honest <code>docs/adr/</code> files explaining real trade-offs, and a green CI fitness test suite immediately signals that you think beyond individual tickets.</p>

<h3>The career ladder: Dev → Senior → Tech Lead → Software / Solution Architect</h3>
<p>A common misconception among students is that "Software Architect" is simply a higher boss rank where you stop coding and tell developers what to do — or that "Solution Architect" is a manager rank above "Software Architect". In reality, compare a software engineering organisation to a hospitality group running multiple kitchens: a line cook executes dishes cleanly; a senior chef designs stations and trains cooks; a head chef (Tech Lead) owns the entire evening service for one kitchen. Beyond Senior / Tech Lead, engineers branch into <strong>two peer specialist tracks</strong> at the same seniority level with different focuses (neither outranks the other): a <strong>Software Architect</strong> (head of kitchen systems) goes deep on how internal kitchens work — code structure, shared cold-storage boundaries, food-safety standards, and long-term product quality; while a <strong>Solution Architect</strong> (venue &amp; launch solutions partner) faces outward — aligning investors, clients, venues, cloud/vendors, budgets, and regulations to integrate multiple systems into an end-to-end launch.</p>
<p>Moving along this path changes <strong>three axes</strong>, not your permission to boss people around: the <em>scope</em> of systems affected, the <em>time horizon</em> of decisions (days → quarters → years), and the <em>cost of getting it wrong</em>. We unpack every architect archetype in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">Lesson 1.5</a> and career growth habits in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-5-nghe-nghiep">Lesson 12.5</a>; here is the practical map showing how Software Architect and Solution Architect sit side by side as peer tracks above Tech Lead:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Software / Solution Architect<br>(Two peer tracks)</span><span class="lz-v"><strong>Two parallel specialist tracks after Senior / Tech Lead — different focus, not boss-and-subordinate:</strong><br>• <strong>Software Architect:</strong> goes deep on cross-team code structure, domain boundaries, product quality attributes, ADRs, fitness functions, and evolutionary architecture (still reads code, builds PoCs, reviews high-risk PRs).<br>• <strong>Solution Architect:</strong> focuses on multi-system integration, cloud &amp; vendor selection, cost estimates, compliance, and client discovery/RFPs (very common in outsourcing firms such as FPT Software).</span></div>
  <div class="lz-layer"><span class="lz-k">Tech Lead</span><span class="lz-v">Owns day-to-day technical quality and delivery for one squad (typically 4–8 devs). Writes critical-path code, unblocks teammates, leads design/PR reviews, and negotiates technical debt with the PM.</span></div>
  <div class="lz-layer"><span class="lz-k">Mid / Senior Dev</span><span class="lz-v">Independently designs and ships whole features end-to-end, writes reliable tests, spots edge cases (timeouts, race conditions, schema migrations), and mentors juniors.</span></div>
  <div class="lz-layer"><span class="lz-k">Intern / Junior Dev</span><span class="lz-v">Delivers well-scoped tasks cleanly, learns existing boundaries, reads ADRs before changing shared code, and asks clear questions early when blocked.</span></div>
</div>

<table>
<thead>
  <tr>
    <th>Role</th>
    <th>Primary decision scope</th>
    <th>Typical weekly artefacts</th>
    <th>Common trap when stretching up</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Intern / Junior Dev</strong></td>
    <td>Single ticket, single module, local tests</td>
    <td>Clean PRs, unit tests, onboarding notes</td>
    <td>Copying code across modules without asking why a boundary exists</td>
  </tr>
  <tr>
    <td><strong>Senior Dev</strong></td>
    <td>Full feature across API, DB, cache, and UI contract</td>
    <td>Feature design notes, migration plans, thorough PR reviews</td>
    <td>Over-engineering every ticket with complex patterns just to show skill</td>
  </tr>
  <tr>
    <td><strong>Tech Lead</strong></td>
    <td>One squad's architecture, delivery risk, and code health</td>
    <td>Short RFCs, ADRs, spike PoCs, sprint risk trade-offs with PM</td>
    <td>Becoming a bottleneck by writing all hard code alone instead of enabling the team</td>
  </tr>
  <tr>
    <td><strong>Software Architect</strong><br><em>(Peer track — product &amp; code depth)</em></td>
    <td>Multiple modules or services, shared contracts, quality attributes</td>
    <td>C4 views, MADR logs, ATAM notes, CI fitness tests, walking skeletons</td>
    <td>Stopping code/log reading and drifting into disconnected slideware</td>
  </tr>
  <tr>
    <td><strong>Solution Architect</strong><br><em>(Peer track — multi-system &amp; client)</em></td>
    <td>End-to-end client solution: apps, cloud, vendor tools, cost &amp; SLA</td>
    <td>Solution proposals, C4 Context/Container, cost estimates, security &amp; compliance matrix</td>
    <td>Promising unrealistic delivery timelines without validating with the Tech Lead</td>
  </tr>
</tbody>
</table>

<h3>An architect does not just draw boxes: coding, writing, negotiating, and verifying</h3>
<p>If someone tells you "architects draw diagrams and developers write code", treat that as a warning sign. In healthy engineering teams, an architect's week stands on <strong>four legs</strong>. Remove any one leg and the table collapses:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Code — stay grounded in reality</div><div class="lz-nsub">Build the <strong>walking skeleton</strong> (the thinnest end-to-end runnable slice proving routing, auth, DB, and CI work together), run time-boxed PoCs when comparing two tools, write automated fitness tests, and review PRs that touch shared boundaries.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Write — force fuzzy thoughts into clear decisions</div><div class="lz-nsub">Write crisp 1-page ADRs, concise RFCs, and layered C4 diagrams stored next to code. Writing exposes gaps immediately: if you cannot write down the rejected alternative and what gets worse, you have not understood the trade-off yet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Negotiate — translate tech into risk, cost, and time</div><div class="lz-nsub">PMs, lecturers, and outsourcing clients rarely buy "hexagonal purity". They care about launch dates, downtime risk, cloud bills, and rework cost. Negotiating means presenting two or three honest options with concrete consequences and helping stakeholders choose consciously.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Verify — replace memory with automated guardrails</div><div class="lz-nsub">People forget rules under deadline pressure. Architects encode critical constraints as CI checks, environment sandboxes, smoke tests, and single-gate release scripts so violations fail loudly before reaching users.</div></div></div>
</div>

<p><strong>Security &amp; attacker / operational-failure angle — what happens when nobody owns boundaries:</strong> Weak architecture is not only slow to maintain; it creates direct security and operational holes. When a hurried developer bypasses an internal module port to query another module's table directly, authorisation checks and audit logs built on the public port are silently skipped — an attacker or misused admin screen can read or mutate records without triggering ownership validation. The exact same structural failure appears in deployment and environment boundaries.</p>

<div class="note-ct"><strong>Three real incidents from cuongthai.com showing why architects build guardrails instead of hoping people "be careful":</strong>
<ul>
<li><strong>10/10/2026 — Missing environment sandbox boundary:</strong> Running dev/test on a personal machine with real Cloudflare R2 keys wrote test junk straight onto the production storage bucket (requiring manual cleanup of 98 files), and an automated run sent real report emails outward, generating dozens of bounced emails to fake addresses. The architectural fix was not "remember to swap <code>.env</code>"; it was building an automatic storage and email sandbox whenever the environment is not production (mandatory and auto-enabled in tests).</li>
<li><strong>19–20/08/2026 — Missing single-gate release architecture (desktop app):</strong> Multiple sessions triggered releases concurrently, causing 11 version bumps in 4.5 hours; some versions were bumped and never published, while one release was built twice overwriting the same release asset (GitHub Actions <code>concurrency:</code> queues runs rather than blocking duplicates). The fix was architectural: one single release script verifying no build is running and the version was never published, plus a second guard inside the workflow blocking overwrites of published releases.</li>
<li><strong>23/09/2026 — Unpinned deploy artifact:</strong> A deploy script pushed current <code>HEAD</code> at push time instead of the exact commit SHA that had been deployed, leaking 26 undeployed commits to GitHub. Fix: pin the exact commit SHA at the start of the script and push only that SHA.</li>
</ul>
<p>Notice the pattern: none of these were syntax bugs. Every single one was a missing boundary or guardrail — the exact job of architectural thinking.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Waiting for the "Architect" title before practicing architecture.</strong> Many students and juniors think: "I will learn C4, ADRs, and trade-offs after 5 years when I get promoted." In reality, nobody promotes an engineer to Tech Lead or Architect <em>first</em> and hopes they figure out decision-making later. You get trusted with larger scope because you already write clear mini-ADRs in your PRs, spot cross-module risks during sprint planning, and explain trade-offs calmly today.</p></div>

<h3>LabFlow SEP490 in action: C4 + ADR + runnable governance checks (Node.js &amp; Java 21)</h3>
<p>Let us make the Software Architect role concrete right now on your running capstone project: <strong>LabFlow AI</strong> (lab room booking, oscilloscope/IoT kit checkout, real-time IoT sensor telemetry, and an AI assistant — see <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-0-3-ban-do-labflow">LabFlow AI map in 20 minutes</a> and <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3 — LabFlow API setup</a>). Imagine you are the Software Architect on a 4-student SEP490 team deploying onto one 6 GB RAM VPS.</p>
<p>First, instead of one messy "everything talks to everything" diagram, you sketch the <strong>C4 Context (Level 1), Container (Level 2), and Component (Level 3) Map</strong> (we go deep on all four C4 levels in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a> and diagrams-as-code in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>). <strong>Important C4 rule (Simon Brown):</strong> a <em>C4 Container ≠ Docker container</em> — Level 2 Containers are separately runnable/deployable applications or data stores (here: Next.js, Core API, IoT Worker, PostgreSQL, Redis), not Docker containers and not internal code folders. Internal modules inside Core API (<code>booking</code>, <code>equipment</code>) are <strong>Level 3 Components</strong>, while edge infrastructure like Cloudflare and Nginx belongs in the <strong>C4 Deployment view</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 1 — System Context</span><span class="lz-v">Students &amp; Lecturers (Browser) · ESP32 Lab Sensors (MQTT/HTTP telemetry) · External LLM Gateway &amp; University Auth.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 2 — 5 Containers<br>(C4 Container ≠ Docker)</span><span class="lz-v">Five separately runnable applications &amp; data stores:<br>• <strong>Next.js Web App</strong> (web app — UI for booking, equipment status, telemetry charts, AI chat)<br>• <strong>Core API</strong> (Express + TypeScript Modular Monolith — booking &amp; equipment HTTP API)<br>• <strong>IoT Ingest Worker</strong> (separate Node.js worker process — handles sensor bursts &amp; long AI jobs so spikes never stall booking requests)<br>• <strong>PostgreSQL</strong> (data store — ACID booking &amp; kit inventory)<br>• <strong>Redis</strong> (data store — IoT queue buffer &amp; availability cache)</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3 — Components<br>(inside Core API)</span><span class="lz-v"><code>booking</code>, <code>equipment</code>, and <code>shared-kernel</code> live inside the single <strong>Core API</strong> process: <code>booking</code> calls <code>equipment/port.ts</code> only, never <code>equipment/internal/*</code>. Meanwhile <code>iot-ingest</code> runs inside the separate <strong>IoT Ingest Worker</strong> container and talks to Core API's world via Redis/PostgreSQL, never via direct code imports.</span></div>
  <div class="lz-layer"><span class="lz-k">Deployment View<br>(Infrastructure edge)</span><span class="lz-v">Cloudflare (DNS/TLS/proxy, ~100–125 s timeout) → Nginx reverse proxy → 6 GB RAM VPS hosting the containers above.</span></div>
</div>

<p>In a real repo using Structurizr DSL (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a>), that exact container map lives in Git as text (illustrative — not executed here because Structurizr CLI is not installed in this environment; the machine-checked JSON contract and TypeScript validator run live in Demo 1 right below):</p>

<pre><code class="language-text"><span class="tok-comment">// docs/c4/workspace.dsl (illustrative Structurizr DSL — Lesson 2.2)</span>
workspace "LabFlow AI (SEP490)" {
  model {
    student = person "Student" "Books lab rooms and checks out hardware kits"
    labflow = softwareSystem "LabFlow AI" {
      web = container "Next.js Web App" "Browser UI" "Next.js"
      api = container "Core API (Modular Monolith)" "Booking + Equipment modules" "Node.js / Express / TS"
      worker = container "IoT Ingest Worker" "Processes sensor bursts asynchronously" "Node.js Worker"
      db = container "Primary Database" "ACID booking &amp; kit inventory" "PostgreSQL"
      queue = container "Queue &amp; Cache" "IoT telemetry buffer &amp; availability cache" "Redis"

      student -&gt; web "Uses via HTTPS"
      web -&gt; api "Calls REST API"
      api -&gt; db "Reads/writes booking &amp; kit state"
      api -&gt; queue "Enqueues async jobs / caches reads"
      worker -&gt; queue "Consumes telemetry batches"
      worker -&gt; db "Persists aggregated readings"
    }
  }
}</code></pre>

<p>Next, every load-bearing decision on that diagram gets a copy-pasteable <strong>ADR</strong> stored in <code>docs/adr/</code>. In <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Start here (1/2)</a>, we wrote <code>ADR-0001</code> isolating storage behind a repository port. Here is the complete, ready-to-copy <strong><code>ADR-0002</code></strong> for LabFlow SEP490 (living at <code>chay/swarch-0-9-bat-dau-lo-trinh/labflow-sep490/docs/adr/0002-modular-monolith-async-iot.md</code>; we study MADR and ADR lifecycles deeply in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>):</p>

<pre><code class="language-text"># ADR-0002: Modular Monolith for Booking &amp; Equipment + Async Worker for IoT Telemetry

## Status
Accepted (2026-12-01)

## Context
LabFlow SEP490 is built by 4 students over 14 weeks and deployed on a single 6 GB RAM VPS.
Booking a lab room and reserving an oscilloscope kit require strong consistency (no double
booking), whereas IoT sensor telemetry arrives in bursts and must never stall HTTP booking
requests.

## Decision
Deploy Booking and Equipment inside one Modular Monolith (Express + TypeScript + PostgreSQL)
with strict module boundaries (booking only calls equipment/port.ts, never equipment/internal/*).
Isolate IoT telemetry ingestion into a separate background worker process fed by a Redis queue.

## Rejected Alternatives
- 4 separate microservices with Kafka and 4 databases from Week 1: too much operational
  overhead, network debugging, and RAM pressure for a 4-person team on 1 VPS.
- Running heavy IoT batch writes inside the synchronous HTTP API process: sensor spikes or
  slow downstream AI calls risk exhausting the event loop and hitting proxy timeouts.

## Consequences
- Positive: ACID transactions stay simple across Booking &amp; Equipment; 1-command local dev;
  IoT spikes cannot freeze room booking.
- Trade-off: Team must enforce module boundaries with automated CI fitness tests so Booking
  does not quietly leak into Equipment internals; Redis queue adds one operational hop to
  monitor for IoT ingestion.</code></pre>

<h4>Step-by-step live runs on your machine</h4>
<p><em>Environment note:</em> All Node.js scripts below use erasable TypeScript syntax (no <code>enum</code>, no <code>namespace</code>, no parameter properties) and run natively from Node 23.6 / Node 22.18 (older Node 22 versions need <code>--experimental-strip-types</code>). Every output below was captured live on the authoring machine (macOS arm64, Node 26.8.1, OpenJDK 21.0.9) — timings on your machine will vary slightly while all audit verdicts will match.</p>

<p><strong>Demo 1 — Automated C4 (Level 2 &amp; Level 3) + ADR governance audit (<code>01-labflow-c4-adr-audit.ts</code>):</strong> Instead of hoping teammates remember the C4 boundaries and fill out every ADR section, our script checks <code>labflow-sep490/docs/adr/*.md</code> for all five required sections, scans every TypeScript import inside <code>labflow-sep490/src/</code> against the C4 contract in <code>docs/c4/c4-contract.json</code> (which declares all 5 Level 2 Containers and the Level 3 Component rules inside <code>core-api</code> and <code>iot-worker</code>), runs a real booking check through <code>EquipmentPort</code>, and simulates two "midnight shortcuts" to prove drift gets caught immediately:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-0-9-bat-dau-lo-trinh/arch-audit-lib.ts</span>
export function checkImportEdge(
  contract: C4Contract,
  fromComponent: string,
  relFile: string,
  importSpec: string,
): BoundaryViolation | null {
  if (!importSpec.startsWith('.')) return null;
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(relFile), importSpec));
  const targetComponent = resolved.split('/')[0];
  if (!targetComponent || targetComponent === fromComponent) return null;

  const rule = contract.components[fromComponent];
  const targetRule = contract.components[targetComponent];
  const targetContainer = targetRule ? targetRule.container : 'unknown';

  if (!rule.allowedImports.includes(targetComponent)) {
    return { file: relFile, fromComponent, targetPath: resolved,
      reason: 'C4 contract forbids "' + fromComponent + '" (' + rule.container + ') -&gt; "' + targetComponent + '" (' + targetContainer + ')' };
  }
  if (resolved.includes('/internal/')) {
    return { file: relFile, fromComponent, targetPath: resolved,
      reason: 'C4 Level 3 violation inside "' + rule.container + '": must use public port, not "/internal/" (' + resolved + ')' };
  }
  return null;
}

<span class="tok-comment">// Run: node chay/swarch-0-9-bat-dau-lo-trinh/01-labflow-c4-adr-audit.ts</span></code></pre>
<div class="out">=== 1. LabFlow SEP490 ADR governance check ===
[PASS] 0001-port-adapter-storage.md | status=Accepted (2026-12-01) | all 5 sections present
[PASS] 0002-modular-monolith-async-iot.md | status=Accepted (2026-12-01) | all 5 sections present
[INCOMPLETE] 0003-draft-missing-tradeoff.md | status=Draft (2026-12-01) | missing: ## Rejected Alternatives, ## Consequences

=== 2. C4 Level 2 (Container) &amp; Level 3 (Component) boundary check ===
System: LabFlow AI (SEP490 Capstone) (5 C4 containers, 4 components, 5 source files scanned)
Level 2 Containers: web-app, core-api, iot-worker, postgres-db, redis-queue
Real repo violations: 0
Runtime check via EquipmentPort: ok=true -&gt; Reserved AL-201 at 2026-12-05T09:00 with KIT-OSC-01
Runtime check busy kit:          ok=false -&gt; Kit KIT-ESP32-04 is unavailable for AL-201

=== 3. Simulating two midnight shortcuts (architectural drift) ===
[BLOCKED] booking/reserve-room.ts -&gt; equipment/internal/sqlite-store.ts | C4 Level 3 violation inside "core-api": must use public port, not "/internal/" (equipment/internal/sqlite-store.ts)
[BLOCKED] iot-ingest/sensor-worker.ts -&gt; booking/reserve-room.ts | C4 contract forbids "iot-ingest" (iot-worker) -&gt; "booking" (core-api)</div>

<p>Look closely at what just happened. First, <code>0003-draft-missing-tradeoff.md</code> was caught automatically because someone wrote a Context and Decision ("Cache in Redis") without listing Rejected Alternatives or Consequences (what about stale room availability causing double-booking attempts?). Second, both illegal shortcuts were blocked directly from <code>docs/c4/c4-contract.json</code>: reaching into <code>equipment/internal/sqlite-store.ts</code> was caught as a <strong>C4 Level 3 (Component) boundary violation inside <code>core-api</code></strong>, and coupling <code>iot-ingest</code> back into <code>booking</code> was caught as a <strong>cross-container violation</strong> between <code>iot-worker</code> and <code>core-api</code>.</p>

<p><strong>Demo 2 — Context flips the winning architecture (<code>02-tradeoff-decision-matrix.ts</code>):</strong> When defending <code>ADR-0002</code> to a lecturer, PM, or interviewer, never argue from gut feeling. Below is a transparent weighted decision matrix (explicit 1–5 assumptions you can edit and re-run) scoring the exact same three LabFlow architectures across three different team and traffic contexts:</p>

<pre><code class="language-bash">node chay/swarch-0-9-bat-dau-lo-trinh/02-tradeoff-decision-matrix.ts</code></pre>
<div class="out">=== Scenario 1: SEP490 MVP (4 students, 1 VPS, booking &amp; equipment only) ===
  64/70  A: Single Modular Monolith (API + IoT in 1 process)
  58/70  B: Modular Monolith + Async IoT Worker (Redis queue)
  25/70  C: 4 Microservices + Kafka + Separate DBs
  -&gt; Best fit for this context: A: Single Modular Monolith (API + IoT in 1 process)

=== Scenario 2: SEP490 Full LabFlow (4 students, 1 VPS, live IoT bursts + AI) ===
  57/70  B: Modular Monolith + Async IoT Worker (Redis queue)
  52/70  A: Single Modular Monolith (API + IoT in 1 process)
  40/70  C: 4 Microservices + Kafka + Separate DBs
  -&gt; Best fit for this context: B: Modular Monolith + Async IoT Worker (Redis queue)

=== Scenario 3: Multi-campus Scale-up (15+ devs / 3 squads, dedicated DevOps) ===
  55/70  C: 4 Microservices + Kafka + Separate DBs
  52/70  B: Modular Monolith + Async IoT Worker (Redis queue)
  40/70  A: Single Modular Monolith (API + IoT in 1 process)
  -&gt; Best fit for this context: C: 4 Microservices + Kafka + Separate DBs</div>

<p>Read all three scenarios together: <strong>the technology never changed — only the constraints did</strong>, and each of the three architectures won in its proper context. That single output summarizes the core mindset of this entire course: there is no universally "best" architecture, only the least-worst trade-off for your actual team size, hardware budget, and workload.</p>

<p><strong>Demo 3 — Wiring C4 and ADR checks into CI with <code>node:test</code> (<code>03-sep490-arch-guard.test.ts</code>):</strong> Running a script manually once a month still allows drift. Turning the same checks into a <code>node:test</code> fitness suite makes every pull request enforce your architecture automatically:</p>

<pre><code class="language-bash">node --test --test-reporter=spec chay/swarch-0-9-bat-dau-lo-trinh/03-sep490-arch-guard.test.ts</code></pre>
<div class="out">✔ ADR gate: every Accepted ADR documents Context, Decision, Rejected Alternatives and Consequences (1.348667ms)
✔ ADR gate: Draft ADR missing trade-offs is flagged before promotion (0.567542ms)
✔ C4 gate: real LabFlow SEP490 src/ matches docs/c4/c4-contract.json (5 containers, 0 violations) (9.039042ms)
✔ C4 Level 3 &amp; Level 2 gate: blocks internal import inside core-api and cross-container import from iot-worker (0.842375ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 108.884375</div>

<p><strong>On the Spring Boot / Java 21 side:</strong> If your OJT or future backend team uses Java 21 + Spring Boot, you enforce the exact same two guardrails. First, here is the live JDK 21 single-file ADR checker scanning the exact same LabFlow <code>docs/adr/</code> directory:</p>

<pre><code class="language-java"><span class="tok-comment">// chay/swarch-0-9-bat-dau-lo-trinh/04-JavaAdrCheck.java (runs directly with JDK 21)</span>
record AdrReport(String file, String status, List&lt;String&gt; missing) {
    boolean isComplete() { return missing.isEmpty(); }
}

static final List&lt;String&gt; REQUIRED = List.of(
    "## Status", "## Context", "## Decision", "## Rejected Alternatives", "## Consequences"
);

<span class="tok-comment">// Run: java chay/swarch-0-9-bat-dau-lo-trinh/04-JavaAdrCheck.java</span></code></pre>
<div class="out">=== JDK 21 ADR Governance Check (3 files) ===
  0001-port-adapter-storage.md [Accepted (2026-12-01)] -&gt; PASS
  0002-modular-monolith-async-iot.md [Accepted (2026-12-01)] -&gt; PASS
  0003-draft-missing-tradeoff.md [Draft (2026-12-01)] -&gt; INCOMPLETE missing=[## Rejected Alternatives, ## Consequences]</div>

<p>And in a Spring Boot Modular Monolith, <strong>Spring Modulith</strong> verifies package boundaries and even generates PlantUML/C4 component documentation straight from your verified modules in a single JUnit test (illustrative — not executed here; requires Spring Boot + Spring Modulith dependencies; equivalent boundary verification ran in Demo 3 above and is taught hands-on in <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Modulith test — verifies module boundaries &amp; refuses internal imports</span>
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

class LabFlowModularityTest {
    ApplicationModules modules = ApplicationModules.of(LabFlowApplication.class);

    @Test
    void verifiesModularBoundariesAndGeneratesDocs() {
        modules.verify(); <span class="tok-comment">// Fails CI if booking imports equipment.internal.*</span>
        new Documenter(modules).writeModulesAsPlantUml();
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Write-once" architecture diagrams that rot in a folder.</strong> Drawing a pretty C4 diagram in Week 1, exporting a PNG into Google Docs, and never checking it against the codebase guarantees that by Week 8 nobody believes the diagram. Store C4 definitions and ADRs in Git alongside code, review them in the same Pull Request that changes a boundary, and let an automated test (like Demo 3 or Spring Modulith) alert you the moment code drifts away from the diagram.</p></div>

<h3>Where this course sits in the full learning path</h3>
<p>Software Architecture does not live on an island — it is the synthesis layer connecting university fundamentals, API contracts, large-scale system design, distributed-systems theory, event streaming, and cloud architecture. Here is the complete seven-step path across this platform:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">SWD392 (Academy)</span><span class="lz-d">Foundations: UML, COMET, GoF 23 patterns, SOLID, introductory quality attributes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">API Design</span><span class="lz-d">Service boundaries on the wire: REST, OpenAPI, idempotency, concurrency, async 202.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">System Design</span><span class="lz-d">Scale &amp; capacity: caching, sharding, rate limiting, latency budgets, design docs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Distributed Systems</span><span class="lz-d">Theory of failure: consensus, clocks, 2PC (Two-Phase Commit) limits, saga/outbox theory.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Apache Kafka</span><span class="lz-d">Streaming backbone: partitions, consumer groups, schema evolution, Debezium CDC (Change Data Capture).</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 ★</span><span class="lz-t">Software Architecture (HERE)</span><span class="lz-d">Trade-offs, C4/ADR/arc42, styles, hexagonal, DDD, event-driven &amp; saga design, ATAM, fitness tests, architect career.</span></div>
  <div class="lz-step"><span class="lz-k">Step 7</span><span class="lz-t">Cloud Architecture</span><span class="lz-d">Multi-account landing zones, multi-AZ/DR (multi-zone availability / disaster recovery), data perimeter, FinOps (cloud cost governance) &amp; AWS/Azure/GCP mapping.</span></div>
</div>

<table>
<thead>
  <tr>
    <th>Course in path</th>
    <th>Status on platform</th>
    <th>What it owns</th>
    <th>How it connects to this course</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><a href="/courses/software-architecture-and-design">SWD392 — Software Architecture &amp; Design</a></td>
    <td>Available now</td>
    <td>UML, COMET, GoF 23 patterns, SOLID, university exam basics</td>
    <td>Recapped in one page in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Lesson 0.1</a>; we build straight on top without repeating textbook UML</td>
  </tr>
  <tr>
    <td><a href="/courses/api-design">API &amp; System Design (API Design)</a></td>
    <td>Available now</td>
    <td>HTTP/REST contracts, OpenAPI, ETag concurrency, async 202 jobs, LabFlow Express setup</td>
    <td>Direct prerequisite feel: API contracts become the public ports between your bounded contexts</td>
  </tr>
  <tr>
    <td><a href="/courses/system-design">System Design in Practice</a></td>
    <td>Upcoming track</td>
    <td>Traffic scaling, capacity math, caching, sharding, design-interview templates</td>
    <td>Complements Ch. 2 &amp; Ch. 4; topic ownership split clearly in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Lesson 0.2</a></td>
  </tr>
  <tr>
    <td><a href="/courses/distributed-systems">Distributed Systems</a></td>
    <td>Upcoming track</td>
    <td>Formal failure models, replication, consensus, 2PC blocking, CAP/PACELC</td>
    <td>Best paired alongside or before Ch. 8–9 (we recap essentials in Ch. 9 so this course stays self-contained)</td>
  </tr>
  <tr>
    <td><a href="/courses/kafka">Apache Kafka</a></td>
    <td>Upcoming track</td>
    <td>Broker internals, partitions, Schema Registry, Kafka Connect &amp; Debezium CDC</td>
    <td>Pairs with Ch. 8–9 when moving from in-process outbox/events to real event streaming</td>
  </tr>
  <tr>
    <td><strong>Software Architecture (this course)</strong></td>
    <td>In progress here</td>
    <td>Trade-offs, C4/ADR/arc42, architectural styles, hexagonal, DDD, event/saga/CQRS modelling, ATAM, fitness tests, organisation &amp; career</td>
    <td>Self-contained from zero to deep mastery — every prerequisite concept is explained inline when needed</td>
  </tr>
  <tr>
    <td><a href="/courses/cloud-architecture">Cloud Architecture</a></td>
    <td>Upcoming track</td>
    <td>Multi-account cloud governance, VPC/networking, DR (RPO/RTO), security perimeter, FinOps</td>
    <td>Natural next step after Ch. 4 &amp; Ch. 14 once you can design clean application boundaries</td>
  </tr>
</tbody>
</table>

<p><strong>Do you have to wait for every earlier course before starting this one?</strong> No. As long as you can build a multi-file backend project in <a href="/courses/nodejs">Node.js</a> / <a href="/courses/typescript">TypeScript</a> (or <a href="/courses/spring-boot">Spring Boot</a>), write basic <a href="/courses/postgresql">PostgreSQL</a> queries, and run <a href="/courses/docker">Docker</a>, you can start this course today — every needed concept from Distributed Systems or Kafka is explained in 2–3 plain sentences right where it appears. You can also track the broader career tracks on <a href="/roadmap/software-architect">Software Architect Roadmap</a>, <a href="/roadmap/backend">Backend Roadmap</a>, <a href="/roadmap/nodejs">Node.js Roadmap</a>, <a href="/roadmap/java">Java Roadmap</a>, <a href="/roadmap/system-design">System Design Roadmap</a>, and <a href="/roadmap/cloud-architect">Cloud Architect Roadmap</a>.</p>

<h3>How to study this course: weekly rhythm and two realistic schedules</h3>
<p>Reading architecture articles passively feels productive while leaving zero muscle memory. Every chapter in this course follows a repeating <strong>three-beat loop</strong>:</p>
<ol>
<li><strong>Read &amp; run the live demos (60–90 min):</strong> Execute every Node.js / TypeScript demo on your laptop, intentionally break one boundary or weight, and watch the test fail and recover. Read the "On the Spring Boot side" block to map the same pattern to Java teams.</li>
<li><strong>Complete the chapter Lab + 🛠 Project Milestone (90–120 min):</strong> Apply the chapter immediately to your chosen capstone project (LabFlow AI or your own topic registered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Start here (1/2)</a>) and commit the resulting C4 diagram, ADR, code module, or fitness test to Git.</li>
<li><strong>Pass the 8-question scenario Quiz (15 min):</strong> Test whether you can diagnose real trade-offs, not memorise definitions.</li>
</ol>
<p>Choose whichever pace fits your current deadline:</p>
<ul>
<li><strong>Pace A — Full Semester / SEP490 Track (14–15 weeks, ~4–5 hours/week):</strong> One chapter per week in order (Section 0 through Chapter 14). By Week 14, your Git repo holds a complete, thesis-ready architecture dossier (C4, ADRs, hexagonal modules, context map, saga/outbox design, lightweight ATAM report, and CI fitness tests).</li>
<li><strong>Pace B — 4-Week OJT / Backend Interview Sprint (~6–8 hours/week):</strong> Week 1: Section 0 + Ch. 1–2 (trade-offs, C4, ADR) · Week 2: Ch. 3–5 (modular monolith vs. microservices, hexagonal, fitness tests) · Week 3: Ch. 6–7 + Ch. 8–9 highlights (DDD boundaries, outbox, saga) · Week 4: Ch. 11 &amp; Ch. 13 (lightweight ATAM, interview reasoning, architecture kata). Then return to finish the remaining chapters at normal pace.</li>
</ul>
<p>Next up in Section 0: <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Lesson 0.1</a> recaps SWD392 in one clean page, <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Lesson 0.2</a> maps topic boundaries with System Design / Distributed Systems / Kafka, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Lesson 0.3</a> sets up your full lab toolbox.</p>

<h3>How companies actually do this</h3>
<p>Understanding how real engineering organisations work — especially outsourcing and enterprise software companies in Vietnam such as FPT Software — turns this course into an immediate career edge:</p>
<ul>
<li><strong>Onboarding with a C4 map during your OJT first two weeks:</strong> Instead of passively reading scattered wiki pages, sketch a rough C4 Container diagram of the services, queues, and databases your team touches and ask your mentor to review it for 15 minutes. Mentors remember interns who build accurate mental models fast.</li>
<li><strong>Mini-ADRs inside Pull Requests:</strong> Even as an intern or junior, whenever a PR introduces a new library, index, caching TTL, or module boundary, add a 5-line "Decision &amp; Trade-off" block in the PR description. That habit is one of the strongest signals managers use when deciding who is ready for Mid/Senior ownership.</li>
<li><strong>Working inside outsourcing contracts (ODC — Offshore Development Center, Fixed-Price, T&amp;M — Time &amp; Materials):</strong> In outsourcing projects (explored in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile Teamwork 9.1 — Contract models</a>), a BrSE (Bridge Software Engineer) or client architect may hand over incomplete requirements with a fixed deadline. Written ADRs and C4 diagrams protect your team: when the client later asks why two features were coupled or why a change takes extra effort, the signed trade-off record replaces finger-pointing with facts.</li>
<li><strong>Architecture guilds and lightweight RFCs over committees:</strong> Modern product teams rarely have a central "approval board" that slows every sprint. Instead, Senior Devs and Tech Leads draft short RFCs/ADRs, gather feedback asynchronously via Git PRs, and use automated CI fitness tests to keep boundaries intact across squads.</li>
<li><strong>Turning milestones into interview proof:</strong> Pair your LabFlow architecture repo with <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Interview Prep 1.2 — Writing projects on your CV</a>: list one concrete architectural decision, one failure or constraint it solved, and one measurable check you built.</li>
</ul>

<h3>What interviewers will ask</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Intern / Fresher (OJT) — "You are still a student — why did you put C4 diagrams and ADRs in your capstone repo?"</span><span class="v"><strong>Sample answer:</strong> Because even a 4-person team forgets why a decision was made after six weeks. Our C4 container and component map keeps service and module boundaries clear so two teammates do not accidentally query each other's internal tables, and our ADRs record what we rejected and why — so onboarding or defending the project takes minutes instead of guessing.<br><strong>Follow-up "why" question:</strong> "Walk me through one rejected alternative in your ADR — what would make you switch to it?"<br><strong>Common mistake:</strong> Saying "because my lecturer required Report 4" instead of showing how the documents helped the team ship safely.</span></div>
  <div class="kv"><span class="k">Fresher / 1–2 years — "A PM pushes for a 2-day deadline and tells you to query another module's table directly 'just for now'. How do you respond?"</span><span class="v"><strong>Sample answer:</strong> First acknowledge the deadline so it does not become a turf war. Then offer two explicit options with cost: Option 1 (add a clean read method on the other module's port — takes +3 hours, zero future rework); Option 2 (direct query — saves 3 hours today, but couples schemas and breaks when that module changes columns, plus we must log a short ADR and a payback ticket in the next sprint). Let the PM choose with eyes open.<br><strong>Follow-up "why" question:</strong> "What if the PM still picks Option 2 — what do you do next?"<br><strong>Common mistake:</strong> Either refusing rigidly with textbook jargon or silently taking the shortcut without recording the technical debt.</span></div>
  <div class="kv"><span class="k">2–3 years / Senior → Tech Lead — "How do Tech Lead, Software Architect, and Solution Architect differ, and should an architect still code?"</span><span class="v"><strong>Sample answer:</strong> A Tech Lead focuses on one team's day-to-day execution, PR reviews, and delivery risk. A Software Architect focuses on cross-module/cross-team structure, domain boundaries, quality attributes, and fitness governance. A Solution Architect aligns business goals, cost, vendors, compliance, and multiple systems end-to-end. A Software Architect should still code walking skeletons, spikes, and fitness tests — otherwise decisions drift away from real runtime constraints.<br><strong>Follow-up "why" question:</strong> "Where do Tech Lead and Software Architect responsibilities overlap, and how do you avoid conflict?"<br><strong>Common mistake:</strong> Describing the roles as a pure management hierarchy ("architect gives orders, tech lead obeys").</span></div>
  <div class="kv"><span class="k">3+ years / Tech Lead → Architect — "How do you stop C4 diagrams and ADRs from going stale after three months of fast shipping?"</span><span class="v"><strong>Sample answer:</strong> Three practices together: (1) keep diagrams-as-code and ADRs in the same Git repo as source code so they update in the same PR; (2) keep diagrams at Context and Container levels rather than volatile class-level details; (3) enforce declared module boundaries and ADR completeness automatically in CI (e.g., Node fitness tests, ArchUnit, or Spring Modulith) so architectural drift breaks the build immediately.<br><strong>Follow-up "why" question:</strong> "Which architectural rules are worth automating in CI versus reviewing manually?"<br><strong>Common mistake:</strong> Relying solely on quarterly manual documentation cleanups — those always slip when deadlines hit.</span></div>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/swarch-0-9-bat-dau-lo-trinh/01-labflow-c4-adr-audit.ts</code> from the workspace root. Verify why <code>0001</code> and <code>0002</code> pass while <code>0003-draft-missing-tradeoff.md</code> is flagged <code>INCOMPLETE</code>, and inspect the two blocked midnight shortcuts in section 3.</li>
<li>Run the automated fitness suite: <code>node --test --test-reporter=spec chay/swarch-0-9-bat-dau-lo-trinh/03-sep490-arch-guard.test.ts</code> and confirm all 4 tests pass.</li>
<li><strong>Fix a real incomplete ADR and verify the gate:</strong> open <code>chay/swarch-0-9-bat-dau-lo-trinh/labflow-sep490/docs/adr/0003-draft-missing-tradeoff.md</code>, temporarily add <code>## Rejected Alternatives</code> (e.g., querying PostgreSQL directly with a composite index) and <code>## Consequences</code> (e.g., up to 30 seconds of stale room status requiring optimistic checks on write), re-run <code>01-labflow-c4-adr-audit.ts</code> to see <code>[PASS]</code>, then revert the file so <code>03-sep490-arch-guard.test.ts</code> stays green.</li>
<li>Run <code>node chay/swarch-0-9-bat-dau-lo-trinh/02-tradeoff-decision-matrix.ts</code>. Temporarily change <code>iotBurstIsolation</code> weight in Scenario 1 from <code>1</code> to <code>5</code>, re-run, and observe how Option B overtakes Option A — proving constraints drive architecture (then revert).</li>
<li>Map your personal study plan: pick Pace A (14–15 weeks) or Pace B (4-week OJT sprint) and write down the exact date you will complete Section 0 and Chapter 1.</li>
</ol>
<p><strong>Done when:</strong> you have run all three Node commands cleanly, observed <code>0003-draft-missing-tradeoff.md</code> switch from <code>[INCOMPLETE]</code> to <code>[PASS]</code> after adding trade-offs, seen the Scenario 1 winner flip when changing constraint weights, and reverted the fixture files with all 4 tests in <code>03-sep490-arch-guard.test.ts</code> green.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Tech Lead</span><span class="v">The senior engineer accountable for one squad's daily technical direction, PR quality, unblocking teammates, and delivery-vs-debt trade-offs.</span></div>
  <div class="kv"><span class="k">Software Architect</span><span class="v">The role focused on cross-module/cross-team structure, quality attributes, domain boundaries, ADRs, and automated architectural fitness.</span></div>
  <div class="kv"><span class="k">Solution Architect</span><span class="v">The role bridging business objectives, cost, vendors, compliance, and multiple systems into an end-to-end solution blueprint.</span></div>
  <div class="kv"><span class="k">C4 Model</span><span class="v">Simon Brown's four-level zoomable map for software architecture: Context (L1), Containers (L2 — separately runnable apps/data stores, not Docker containers), Components (L3 — internal modules inside a container), and Code (L4).</span></div>
  <div class="kv"><span class="k">ADR Lifecycle</span><span class="v">The status progression of an Architecture Decision Record (Draft / Proposed → Accepted → Superseded or Deprecated) stored alongside code in Git.</span></div>
  <div class="kv"><span class="k">Walking Skeleton</span><span class="v">The thinnest end-to-end runnable implementation proving real boundaries, deployment, storage, and CI work together before scaling out features.</span></div>
  <div class="kv"><span class="k">Architectural Drift</span><span class="v">The gradual divergence between the intended architecture (C4 diagrams and ADRs) and the real codebase when boundaries are not enforced automatically.</span></div>
  <div class="kv"><span class="k">Trade-off Matrix</span><span class="v">A structured table scoring candidate architectures against weighted real-world constraints so stakeholders choose with explicit assumptions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Finishing this course gives you six portfolio-ready deliverables: testable quality scenarios, Git-versioned C4 + ADR docs, justified style &amp; hexagonal codebases, DDD context maps &amp; aggregates, async saga/outbox/CQRS designs, and lightweight ATAM + CI fitness governance.</li>
<li>The career path from Dev → Senior → Tech Lead and then branching into two peer tracks — Software Architect (deep product/code structure, domain boundaries, quality attributes) or Solution Architect (multi-system integration, cloud/vendors, cost, client discovery) — is a shift in decision scope, time horizon, and blast radius, not a promotion away from real code.</li>
<li>An architect's week stands on four legs: coding walking skeletons and fitness tests, writing crisp ADRs and C4 views, negotiating trade-offs in terms of cost/risk/time, and automating guardrails against drift and operational mistakes.</li>
<li>You ran live Node.js and JDK 21 governance checks on LabFlow SEP490 proving that C4 Level 2 Container &amp; Level 3 Component contracts (<code>docs/c4/c4-contract.json</code>) and ADR trade-off sections can be verified automatically in CI, and saw how changing constraints alone flips the winning architecture.</li>
<li>This course sits at Step 6 of the platform path (SWD392 → API Design → System Design → Distributed Systems → Kafka → Software Architecture → Cloud Architecture), yet stays self-contained so you can start right away with Node.js or Spring Boot basics.</li>
<li>Pick your pace (14–15 week SEP490 track or 4-week OJT interview sprint) and move to <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Lesson 0.1</a> to connect SWD392 directly into this course.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 model for visualising software architecture</span><span class="lc-sub">Official guide by Simon Brown covering Context, Containers, Components, and Code diagrams with clear notation tips.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Central community hub for ADR templates (including MADR), lifecycle rules, and Git-based decision tooling.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">The original short post that introduced lightweight ADRs stored inside the repository.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Structurizr Documentation</span><span class="lc-sub">Official reference for writing C4 diagrams as code in Structurizr DSL so diagrams stay versioned in Git.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Project</span><span class="lc-sub">How Java/Spring Boot teams enforce modular monolith boundaries and auto-generate module diagrams in JUnit tests.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB — Certified Professional for Software Architecture</span><span class="lc-sub">Official curriculum for CPSA-F showing how industry benchmarks software architect competencies (covered in Chapter 13).</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Official resources on how team boundaries, cognitive load, and Conway's law shape software architecture.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Nghề kiến trúc sư &amp; Lộ trình</span>
<h2>Học xong làm được gì, nghề kiến trúc sư thật sự làm gì cả tuần, và vị trí khoá này trong lộ trình</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã nắm kiến trúc phần mềm là những quyết định khó đổi, lịch sử hình thành và ba sự cố kinh điển. Bài (2/2) trả lời thẳng bốn câu hỏi thực tế nhất trước khi bạn đầu tư 14 tuần: học xong bạn <strong>làm ra được sản phẩm gì</strong>, con đường từ lập trình viên lên kiến trúc sư đi ra sao, một Software Architect viết <strong>C4 + ADR cho đồ án LabFlow SEP490</strong> (kèm bộ kiểm tự động chạy thật bằng Node.js và Java 21) như thế nào, và khoá này đứng ở đâu giữa SWD392, API Design, System Design, Distributed Systems, Kafka và Cloud Architecture.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-1-vai-tro">Agile Teamwork 0.1 — Vai trò trong đội</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2 — Ghi ADR</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 — Ôn C4 &amp; ADR</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Mốc 17 — ADR chọn CSDL</a>: khái niệm cơ bản về các vai Scrum, lý do đội giữ nhật ký quyết định ngắn và cách viết ADR đầu tiên cho một cơ sở dữ liệu. Ở đây ta không nhắc lại vai Scrum hay so SQL với NoSQL — ta đi sâu vào nấc thang nghề kiến trúc sư, kiểm soát C4/ADR đa module bằng code chạy thật, nghệ thuật thương lượng đánh đổi và bản đồ lộ trình học trọn vẹn.</p></div>

<h3>Học xong làm được gì — và điều gì hỏng khi thiếu kiến thức này?</h3>
<p>Hãy liên tưởng kiến trúc phần mềm giống như khả năng đọc bản vẽ kết cấu và tính tải trọng trước khi sửa nhà. Ai cũng có thể mua gạch và xi măng; sự khác biệt chỉ lộ ra ba tháng sau khi chủ nhà muốn đập thông một bức tường. Khi làm đồ án nhóm (SWP391 / SEP490), đi thực tập OJT hay làm backend năm đầu mà thiếu tư duy kiến trúc, bốn cảnh khổ sau lặp đi lặp lại rất đều:</p>
<ul>
<li><strong>Họp 2 tiếng mỗi sprint chỉ để cãi lại một chuyện cũ:</strong> Không ai ghi lại <em>vì sao</em> nhóm từng chọn PostgreSQL hay modular monolith, nên cứ có thành viên mới vào là lại tranh luận từ đầu.</li>
<li><strong>Sơ đồ "vẽ cho có" không ai dám tin:</strong> Trong báo cáo SDD (Report 4) có năm cái hộp đẹp đẽ ("Frontend", "Backend", "AI", "Database", "IoT"), nhưng mở code thật ra thì module <code>booking</code> đang import thẳng câu truy vấn nội bộ của <code>equipment</code> và nhồi luôn luồng dữ liệu cảm biến IoT vào cùng luồng HTTP đặt phòng.</li>
<li><strong>Phạm vi ảnh hưởng âm thầm nổ trước ngày bảo vệ:</strong> Đổi tên một cột hoặc sửa trạng thái thanh toán làm gãy ba API không liên quan vì không có chốt kiểm ranh giới tự động nào chặn những cú "code nhanh lúc 2 giờ sáng".</li>
<li><strong>Thua khi thương lượng với PM hoặc khách hàng:</strong> Khi PM giục làm gấp cho kịp hạn, câu "làm vậy vi phạm Clean Architecture" nghe rất sách vở và dễ bị gạt đi. Ngược lại, câu "nhồi luồng IoT chung tiến trình đặt phòng có nguy cơ làm kẹt VPS 6 GB ngay lúc demo và kéo thêm 3 ngày test hồi quy khi đổi luồng thiết bị" lập tức khiến PM lắng nghe.</li>
</ul>
<p>Học trọn khoá này — chạy hết các demo, làm đủ bài lab và các mốc dự án — bạn sẽ bước ra với <strong>6 năng lực kiểm chứng được bằng chính file thật trong repo Git</strong> của bạn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Năng lực 1</span><span class="lz-t">Biến yêu cầu mơ hồ thành kịch bản đo được</span><span class="lz-d">Rút ra 2–3 đặc tính kiến trúc chủ đạo và viết thành kịch bản thuộc tính chất lượng kiểm chứng được thay vì khẩu hiệu chung chung (Ch. 1).</span></div>
  <div class="lz-step"><span class="lz-k">Năng lực 2</span><span class="lz-t">Xuất bản sơ đồ C4 &amp; ADR sống ngay trong Git</span><span class="lz-d">Vẽ C4 (Context, Container, Component) dạng code và ghi mọi quyết định khó đổi kèm phương án bị loại cùng hệ quả đánh đổi (Ch. 2).</span></div>
  <div class="lz-step"><span class="lz-k">Năng lực 3</span><span class="lz-t">Chọn phong cách có cơ sở &amp; dựng lõi hexagonal</span><span class="lz-d">So sánh nguyên khối và phân tán theo ràng buộc thật, tách lõi nghiệp vụ sau cổng/adapter và khoá ranh giới bằng test tự động (Ch. 3–5).</span></div>
  <div class="lz-step"><span class="lz-k">Năng lực 4</span><span class="lz-t">Chia miền sạch bằng DDD chiến lược &amp; chiến thuật</span><span class="lz-d">Chạy buổi EventStorming, vẽ Context Map và thiết kế Aggregate (cụm đối tượng nghiệp vụ khoá qua một gốc để giữ bất biến) nhỏ gọn mà không bị ORM (thư viện ánh xạ bảng CSDL sang đối tượng) làm rối (Ch. 6–7).</span></div>
  <div class="lz-step"><span class="lz-k">Năng lực 5</span><span class="lz-t">Thiết kế luồng bất đồng bộ bền vững giữa dịch vụ</span><span class="lz-d">Thiết kế hợp đồng sự kiện, transactional outbox/inbox, saga có bù trừ, read model CQRS và tách hệ cũ bằng strangler fig (mẫu thay dần từng phần hệ thống cũ, Ch. 8–10).</span></div>
  <div class="lz-step"><span class="lz-k">Năng lực 6</span><span class="lz-t">Đánh giá, quản trị &amp; bảo vệ trước hội đồng/phỏng vấn</span><span class="lz-d">Chạy buổi ATAM rút gọn 2 giờ, gắn fitness function vào CI và bình tĩnh trả lời câu "vì sao em KHÔNG chọn X?" ở SEP490 hay phỏng vấn (Ch. 11–14).</span></div>
</div>

<p><strong>Nếu… thì sao?</strong> Giả sử tuần sau bạn đi phỏng vấn OJT ở FPT Software hoặc bước vào phòng bảo vệ đồ án SEP490, và một kỹ sư senior mở repo GitHub của bạn lên. Phần lớn repo sinh viên chỉ có thư mục code kèm file README ghi vài dòng <code>npm install</code>. Một repo có thêm thư mục <code>docs/c4/</code> rõ ràng, 5 bản <code>docs/adr/</code> ghi trung thực cả mặt được lẫn mặt mất, và một lệnh test fitness chạy xanh trong CI lập tức cho thấy bạn đã suy nghĩ vượt ra khỏi phạm vi một ticket đơn lẻ.</p>

<h3>Con đường nghề nghiệp: Dev → Senior → Tech Lead → Software / Solution Architect</h3>
<p>Rất nhiều sinh viên hiểu nhầm rằng "Software Architect" (kiến trúc sư phần mềm) là một chức sếp cao hơn để thôi viết code và ngồi ra lệnh cho lập trình viên — hoặc nhầm rằng "Solution Architect" là cấp trên của "Software Architect". Ngoài đời thật, hãy liên tưởng tổ chức kỹ thuật giống một <strong>chuỗi nhà hàng nhiều bếp</strong>: phụ bếp nấu sạch từng món được giao; đầu bếp chính tự lo trọn một quầy bếp và kèm người mới; bếp trưởng điều hành (Tech Lead — trưởng nhóm kỹ thuật) chịu trách nhiệm toàn bộ ca phục vụ của một nhà hàng. Sau bậc Senior / Tech Lead, kỹ sư có thể rẽ sang <strong>hai nhánh chuyên gia ngang hàng nhau khác trọng tâm (không bên nào là cấp trên của bên nào)</strong>: <strong>Software Architect</strong> (chuyên gia thiết kế hệ thống bếp nội bộ) đi sâu vào cấu trúc bên trong — ranh giới giữa các khu bếp, kho lạnh dùng chung, quy chuẩn an toàn thực phẩm và chất lượng sản phẩm lâu dài; còn <strong>Solution Architect</strong> (chuyên gia thiết kế giải pháp tổng thể cho cơ sở/khách hàng) hướng ra ngoài — làm việc với chủ đầu tư, khách hàng, mặt bằng, nhà cung cấp, ngân sách và quy định để tích hợp nhiều hệ thống thành giải pháp trọn gói.</p>
<p>Đi lên trên con đường này thay đổi <strong>ba trục</strong>, không phải quyền sai bảo: <em>phạm vi</em> hệ thống chịu ảnh hưởng, <em>tầm nhìn thời gian</em> của quyết định (vài ngày → vài quý → nhiều năm) và <em>cái giá phải trả nếu quyết sai</em>. Chương 1 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">Bài 1.5</a>) và Chương 12 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-5-nghe-nghiep">Bài 12.5</a>) sẽ mổ xẻ sâu từng vai; còn đây là bản đồ thực tế cho thấy Software Architect và Solution Architect là hai nhánh ngang hàng đặt cạnh nhau trên tầng Tech Lead:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Software / Solution Architect<br>(Hai nhánh ngang hàng)</span><span class="lz-v"><strong>Hai nhánh chuyên sâu ngang hàng sau Senior / Tech Lead — khác trọng tâm, không phải cấp trên – cấp dưới:</strong><br>• <strong>Software Architect (Kiến trúc sư phần mềm):</strong> sâu cấu trúc mã nguồn xuyên nhiều module/đội, ranh giới miền nghiệp vụ, đặc tính chất lượng sản phẩm, ADR, fitness function và hướng tiến hoá (vẫn đọc code, làm PoC, review PR chạm ranh giới).<br>• <strong>Solution Architect (Kiến trúc sư giải pháp):</strong> trọng tâm tích hợp đa hệ thống, chọn nền tảng cloud/nhà cung cấp, dự toán chi phí, tuân thủ và làm việc với khách hàng/pre-sales (rất phổ biến ở công ty outsourcing như FPT Software).</span></div>
  <div class="lz-layer"><span class="lz-k">Tech Lead (Trưởng nhóm kỹ thuật)</span><span class="lz-v">Lo chất lượng kỹ thuật và tiến độ hằng ngày của một đội (thường 4–8 dev). Tự viết các phần code khó/xương sống, gỡ vướng cho anh em, dẫn dắt review PR/thiết kế và thương lượng nợ kỹ thuật với PM.</span></div>
  <div class="lz-layer"><span class="lz-k">Mid / Senior Dev</span><span class="lz-v">Tự thiết kế và bàn giao trọn tính năng từ API tới CSDL/UI, viết test chắc, nhìn ra ca biên (timeout, race condition, migration dữ liệu) và kèm cặp junior.</span></div>
  <div class="lz-layer"><span class="lz-k">Intern / Junior Dev</span><span class="lz-v">Hoàn thành gọn các task rõ phạm vi, tôn trọng ranh giới có sẵn, đọc ADR trước khi đụng code dùng chung và hỏi rõ sớm khi kẹt.</span></div>
</div>

<table>
<thead>
  <tr>
    <th>Vai trò</th>
    <th>Phạm vi quyết định chính</th>
    <th>Đầu ra hằng tuần điển hình</th>
    <th>Sai lầm hay gặp khi nhảy bậc</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Intern / Junior Dev</strong></td>
    <td>Một ticket, một module, test cục bộ</td>
    <td>PR gọn, unit test, ghi chú khi onboard</td>
    <td>Chép/import chéo giữa module mà không hỏi vì sao có ranh giới</td>
  </tr>
  <tr>
    <td><strong>Senior Dev</strong></td>
    <td>Trọn tính năng qua API, CSDL, cache, hợp đồng UI</td>
    <td>Tài liệu thiết kế tính năng, kế hoạch migration, review PR kỹ</td>
    <td>Dùng mẫu phức tạp quá mức cho bài toán đơn giản để "thể hiện trình"</td>
  </tr>
  <tr>
    <td><strong>Tech Lead</strong></td>
    <td>Kiến trúc, rủi ro giao hàng và sức khoẻ code của một đội</td>
    <td>RFC ngắn, ADR, mã PoC thử nghiệm, bàn đánh đổi sprint với PM</td>
    <td>Ôm hết việc khó về tự code thay vì mở đường cho cả đội cùng làm</td>
  </tr>
  <tr>
    <td><strong>Software Architect</strong><br><em>(Nhánh ngang hàng — sâu mã nguồn &amp; sản phẩm)</em></td>
    <td>Nhiều module/dịch vụ, hợp đồng chung, đặc tính chất lượng</td>
    <td>Sơ đồ C4, sổ ADR, biên bản ATAM, fitness test trong CI, walking skeleton</td>
    <td>Bỏ đọc code và log thật rồi trượt thành "kiến trúc trên slide"</td>
  </tr>
  <tr>
    <td><strong>Solution Architect</strong><br><em>(Nhánh ngang hàng — tích hợp đa hệ thống &amp; khách hàng)</em></td>
    <td>Giải pháp trọn gói cho khách: app, cloud, công cụ bên thứ ba, chi phí &amp; SLA (cam kết mức chất lượng dịch vụ)</td>
    <td>Đề xuất giải pháp, C4 Context/Container, bảng dự toán, ma trận bảo mật &amp; tuân thủ</td>
    <td>Hứa tiến độ quá gắt với khách mà chưa kiểm lại với Tech Lead</td>
  </tr>
</tbody>
</table>

<h3>Kiến trúc sư không chỉ vẽ: còn code, viết, thương lượng và kiểm chứng</h3>
<p>Nếu ai đó nói với bạn "kiến trúc sư chỉ vẽ sơ đồ, lập trình viên mới viết code", hãy coi đó là một dấu hiệu báo động. Ở các đội kỹ thuật lành mạnh, một tuần làm việc của kiến trúc sư đứng trên <strong>bốn chân</strong>. Bỏ mất một chân là chiếc bàn nghiêng ngay:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Code — giữ chân chạm đất</div><div class="lz-nsub">Dựng <strong>walking skeleton</strong> (bộ khung chạy thông đầu–cuối mỏng nhất để chứng minh routing, xác thực, CSDL và CI nối được với nhau), làm PoC (Proof of Concept — bản thử nhanh có giới hạn thời gian) khi so hai công cụ, viết fitness test tự động và review những PR chạm vào ranh giới dùng chung.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Viết — ép suy nghĩ mơ hồ thành quyết định rõ ràng</div><div class="lz-nsub">Viết ADR 1 trang súc tích, RFC ngắn và sơ đồ C4 lưu ngay cạnh mã nguồn. Viết ra giấy phơi bày lỗ hổng ngay lập tức: nếu bạn chưa viết nổi "phương án bị loại" và "cái gì trở nên tệ hơn", nghĩa là bạn chưa hiểu hết đánh đổi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thương lượng — dịch kỹ thuật sang rủi ro, tiền và thời gian</div><div class="lz-nsub">PM, giảng viên hướng dẫn hay khách hàng outsourcing hiếm khi trả tiền cho chữ "Hexagonal thuần khiết". Họ quan tâm ngày ra mắt, rủi ro sập hệ thống, hoá đơn cloud và chi phí sửa lại. Thương lượng nghĩa là đưa 2–3 phương án trung thực kèm hệ quả cụ thể để các bên tự chọn trong tỉnh táo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm chứng — thay trí nhớ con người bằng chốt tự động</div><div class="lz-nsub">Con người luôn quên luật khi sát hạn chót. Kiến trúc sư biến các ràng buộc quan trọng thành bài kiểm trong CI, hộp cát môi trường, smoke-test sau deploy và script phát hành một cửa để sai phạm báo đỏ trước khi tới tay người dùng.</div></div></div>
</div>

<p><strong>Góc kẻ xấu / rủi ro vận hành — chuyện gì xảy ra khi không ai giữ ranh giới?</strong> Kiến trúc lỏng lẻo không chỉ làm code khó sửa; nó mở thẳng lỗ hổng bảo mật và sự cố production. Khi một lập trình viên đi đường tắt chọc thẳng vào bảng nội bộ của module khác thay vì gọi qua cổng công khai (port), toàn bộ lớp kiểm tra quyền truy cập (authorization) và ghi nhật ký kiểm toán đặt ở cổng đó bị bỏ qua hoàn toàn — kẻ xấu hoặc một màn hình quản trị viết thiếu kiểm tra có thể đọc/sửa dữ liệu trái phép mà hệ thống không hề hay biết. Chính mô thức thiếu ranh giới đó cũng là nguồn gốc của nhiều sự cố vận hành đắt giá.</p>

<div class="note-ct"><strong>Ba sự cố thật trên cuongthai.com cho thấy vì sao kiến trúc sư dựng hàng rào tự động thay vì dặn nhau "cẩn thận hơn":</strong>
<ul>
<li><strong>10/10/2026 — Thiếu ranh giới hộp cát giữa dev/test và production:</strong> Chạy test/dev trên máy cá nhân bằng khoá Cloudflare R2 thật khiến rác test đổ thẳng lên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả. Cách sửa mang tính kiến trúc không phải "nhớ đổi file <code>.env</code>", mà là dựng hộp cát lưu trữ + email tự động bật khi không phải production (trong test thì bắt buộc).</li>
<li><strong>19–20/08/2026 — Thiếu kiến trúc phát hành một cửa (app desktop):</strong> Nhiều phiên làm việc cùng bấm phát hành tạo ra 11 lần tăng số phiên bản trong 4,5 giờ; có phiên bản tăng rồi không bao giờ được phát hành, lại có bản bị dựng hai lượt chồng lên nhau (<code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng). Cách sửa: một script phát hành duy nhất kiểm "không có lượt dựng đang chạy" và "phiên bản chưa từng công bố", kèm chốt chặn thứ hai trong workflow cấm ghi đè bản đã phát hành.</li>
<li><strong>23/09/2026 — Không chốt mã commit (SHA) khi deploy:</strong> Script deploy đẩy <code>HEAD</code> tại lúc đẩy thay vì đúng commit vừa deploy, làm 26 commit chưa deploy lọt lên GitHub. Cách sửa: chốt đúng mã SHA ngay lúc bắt đầu và chỉ đẩy đúng SHA đó.</li>
</ul>
<p>Hãy để ý điểm chung: không vụ nào là lỗi cú pháp lập trình. Tất cả đều là thiếu ranh giới hoặc chốt kiểm — đúng công việc cốt lõi của tư duy kiến trúc.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chờ lên chức "Architect" rồi mới bắt đầu học kiến trúc.</strong> Nhiều sinh viên và lập trình viên trẻ nghĩ: "5 năm nữa lên Architect rồi mới cần đọc C4, ADR, đánh đổi." Thực tế hoàn toàn ngược lại: không công ty nào phong một người lên Tech Lead hay Architect <em>trước</em> rồi mới hy vọng họ biết ra quyết định. Bạn được giao phạm vi lớn hơn chính vì ngay từ hôm nay bạn đã biết viết mini-ADR trong PR, phát hiện rủi ro chéo module lúc lên kế hoạch sprint và trình bày đánh đổi mạch lạc.</p></div>

<h3>Chuỗi LabFlow: Software Architect viết C4/ADR cho đồ án SEP490 (chạy thật bằng Node.js &amp; Java 21)</h3>
<p>Bây giờ hãy biến vai Software Architect thành sản phẩm cầm nắm được ngay trên dự án xuyên suốt của chúng ta: <strong>LabFlow AI</strong> (đặt phòng lab, mượn bộ thiết bị dao động ký/IoT, thu dữ liệu cảm biến theo thời gian thực và trợ lý AI — xem bản đồ nghiệp vụ ở <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-0-3-ban-do-labflow">Bản đồ LabFlow AI trong 20 phút</a> và khung API đầu tiên ở <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3 — Dựng khung LabFlow</a>). Hãy đặt mình vào vai Software Architect của nhóm 4 sinh viên SEP490 triển khai trên một VPS 6 GB RAM.</p>
<p>Đầu tiên, thay vì một hình vẽ lộn xộn ai cũng nối mũi tên tới ai, bạn vẽ <strong>Bản đồ C4 mức Ngữ cảnh (Mức 1), Container (Mức 2) và Component (Mức 3)</strong> (ta sẽ học kỹ cả 4 mức C4 ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a> và viết sơ đồ bằng code ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>). <strong>Lưu ý quan trọng theo đúng định nghĩa C4 của Simon Brown:</strong> <em>C4 Container ≠ Docker container</em> — Container Mức 2 là một ứng dụng hoặc kho dữ liệu chạy độc lập (ở đây gồm 5 Container: Next.js, Core API, IoT Worker, PostgreSQL, Redis), không phải Docker container và không phải thư mục module nội bộ. Các module chạy chung bên trong tiến trình Core API (<code>booking</code>, <code>equipment</code>) thuộc <strong>C4 Mức 3 (Component)</strong>, còn Cloudflare và Nginx thuộc <strong>góc nhìn triển khai (Deployment view)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mức 1 — System Context (Ngữ cảnh)</span><span class="lz-v">Sinh viên &amp; Giảng viên (Trình duyệt) · Cảm biến ESP32 phòng lab (gửi telemetry qua MQTT/HTTP) · Cổng LLM bên ngoài &amp; Xác thực trường.</span></div>
  <div class="lz-layer"><span class="lz-k">Mức 2 — 5 Container độc lập<br>(C4 Container ≠ Docker)</span><span class="lz-v">Năm ứng dụng &amp; kho dữ liệu chạy độc lập:<br>• <strong>Next.js Web App</strong> (ứng dụng web — giao diện đặt phòng, xem thiết bị, biểu đồ cảm biến, hỏi trợ lý AI)<br>• <strong>Core API</strong> (Express + TypeScript Modular Monolith — API HTTP cho đặt phòng &amp; thiết bị)<br>• <strong>IoT Ingest Worker</strong> (tiến trình Node.js worker tách riêng — xử lý đợt dữ liệu cảm biến dồn dập &amp; việc AI chạy lâu để không làm treo luồng đặt phòng)<br>• <strong>PostgreSQL</strong> (kho dữ liệu chính — giao dịch ACID cho đặt phòng &amp; kho thiết bị)<br>• <strong>Redis</strong> (kho dữ liệu hàng đợi &amp; cache — bộ đệm telemetry IoT &amp; lịch trống)</span></div>
  <div class="lz-layer"><span class="lz-k">Mức 3 — Component<br>(Bên trong Core API)</span><span class="lz-v">Các module <code>booking</code>, <code>equipment</code> và <code>shared-kernel</code> nằm chung trong một tiến trình <strong>Core API</strong>: ranh giới <code>booking</code> chỉ gọi <code>equipment/port.ts</code> (cấm <code>equipment/internal/*</code>) là ranh giới <strong>C4 Mức 3 (Component)</strong>. Riêng <code>iot-ingest</code> chạy ở Container độc lập <strong>IoT Ingest Worker</strong> và giao tiếp qua Redis/PostgreSQL, không import trực tiếp mã của Core API.</span></div>
  <div class="lz-layer"><span class="lz-k">Góc nhìn Deployment<br>(Hạ tầng biên)</span><span class="lz-v">Cloudflare (DNS/TLS/proxy, timeout ~100–125 giây) → Nginx reverse proxy → VPS 6 GB RAM chạy các Container ở trên.</span></div>
</div>

<p>Trong một repo thật dùng Structurizr DSL (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a>), đúng bản đồ container đó nằm trong Git dạng văn bản thuần (đoạn này không chạy trong bài — cần cài Structurizr CLI; bản hợp đồng JSON tương đương và trình kiểm tra TypeScript chạy thật ngay ở Demo 1 bên dưới):</p>

<pre><code class="language-text"><span class="tok-comment">// docs/c4/workspace.dsl (minh hoạ Structurizr DSL — học sâu ở Bài 2.2)</span>
workspace "LabFlow AI (SEP490)" {
  model {
    student = person "Student" "Đặt phòng lab và mượn bộ thiết bị phần cứng"
    labflow = softwareSystem "LabFlow AI" {
      web = container "Next.js Web App" "Giao diện trình duyệt" "Next.js"
      api = container "Core API (Modular Monolith)" "Hai module Booking + Equipment" "Node.js / Express / TS"
      worker = container "IoT Ingest Worker" "Xử lý bất đồng bộ đợt dữ liệu cảm biến" "Node.js Worker"
      db = container "Primary Database" "Giao dịch ACID cho đặt phòng &amp; kho thiết bị" "PostgreSQL"
      queue = container "Queue &amp; Cache" "Bộ đệm telemetry IoT &amp; cache lịch trống" "Redis"

      student -&gt; web "Truy cập qua HTTPS"
      web -&gt; api "Gọi REST API"
      api -&gt; db "Đọc/ghi trạng thái đặt phòng &amp; thiết bị"
      api -&gt; queue "Đẩy job nền / đọc cache"
      worker -&gt; queue "Lấy từng lô dữ liệu cảm biến"
      worker -&gt; db "Lưu dữ liệu đã tổng hợp"
    }
  }
}</code></pre>

<p>Tiếp theo, mỗi quyết định mang tính "cột chịu lực" trên sơ đồ đó có ngay một bản <strong>ADR hoàn chỉnh</strong> lưu trong <code>docs/adr/</code>. Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, ta đã viết <code>ADR-0001</code> tách tầng lưu trữ sau cổng repository. Đây là bản <strong><code>ADR-0002</code></strong> hoàn chỉnh bạn có thể chép dùng thẳng cho đồ án SEP490 (đang nằm thật tại <code>chay/swarch-0-9-bat-dau-lo-trinh/labflow-sep490/docs/adr/0002-modular-monolith-async-iot.md</code>; ta sẽ học MADR (mẫu ADR chuẩn viết bằng Markdown) và vòng đời ADR sâu hơn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>):</p>

<pre><code class="language-text"># ADR-0002: Modular Monolith for Booking &amp; Equipment + Async Worker for IoT Telemetry

## Status
Accepted (2026-12-01)

## Context
LabFlow SEP490 is built by 4 students over 14 weeks and deployed on a single 6 GB RAM VPS.
Booking a lab room and reserving an oscilloscope kit require strong consistency (no double
booking), whereas IoT sensor telemetry arrives in bursts and must never stall HTTP booking
requests.

## Decision
Deploy Booking and Equipment inside one Modular Monolith (Express + TypeScript + PostgreSQL)
with strict module boundaries (booking only calls equipment/port.ts, never equipment/internal/*).
Isolate IoT telemetry ingestion into a separate background worker process fed by a Redis queue.

## Rejected Alternatives
- 4 separate microservices with Kafka and 4 databases from Week 1: too much operational
  overhead, network debugging, and RAM pressure for a 4-person team on 1 VPS.
- Running heavy IoT batch writes inside the synchronous HTTP API process: sensor spikes or
  slow downstream AI calls risk exhausting the event loop and hitting proxy timeouts.

## Consequences
- Positive: ACID transactions stay simple across Booking &amp; Equipment; 1-command local dev;
  IoT spikes cannot freeze room booking.
- Trade-off: Team must enforce module boundaries with automated CI fitness tests so Booking
  does not quietly leak into Equipment internals; Redis queue adds one operational hop to
  monitor for IoT ingestion.</code></pre>

<h4>Chạy thử từng bước trên máy bạn</h4>
<p><em>Lưu ý môi trường chạy:</em> Toàn bộ mã TypeScript dưới đây chỉ dùng cú pháp kiểu xoá được (không <code>enum</code>, không <code>namespace</code>, không tham số constructor kiểu <code>private x</code>) nên Node chạy thẳng tệp <code>.ts</code> mặc định từ Node 23.6 và 22.18 (bản Node 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>). Mọi output dưới đây đều đo chạy thật trên máy soạn (macOS arm64, Node 26.8.1, OpenJDK 21.0.9) — thời gian thực thi trên máy bạn sẽ hơi khác, còn kết quả kiểm tra cấu trúc thì giống hệt.</p>

<p><strong>Demo 1 — Kiểm toán tự động C4 (Mức 2 &amp; Mức 3) + ADR cho repo LabFlow SEP490 (<code>01-labflow-c4-adr-audit.ts</code>):</strong> Thay vì trông chờ đồng đội tự nhớ luật C4 và điền đủ 5 mục trong ADR, script này quét toàn bộ <code>labflow-sep490/docs/adr/*.md</code>, đối chiếu từng câu lệnh <code>import</code> trong <code>labflow-sep490/src/</code> với hợp đồng C4 tại <code>docs/c4/c4-contract.json</code> (khai báo tách bạch 5 Container Mức 2 và luật ranh giới Component Mức 3 bên trong <code>core-api</code> cùng <code>iot-worker</code>), chạy thử một lệnh đặt phòng đi đúng qua <code>EquipmentPort</code>, rồi giả lập hai cú "đi đường tắt lúc nửa đêm" để bạn thấy máy chặn ngay tại chỗ:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-0-9-bat-dau-lo-trinh/arch-audit-lib.ts</span>
export function checkImportEdge(
  contract: C4Contract,
  fromComponent: string,
  relFile: string,
  importSpec: string,
): BoundaryViolation | null {
  if (!importSpec.startsWith('.')) return null;
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(relFile), importSpec));
  const targetComponent = resolved.split('/')[0];
  if (!targetComponent || targetComponent === fromComponent) return null;

  const rule = contract.components[fromComponent];
  const targetRule = contract.components[targetComponent];
  const targetContainer = targetRule ? targetRule.container : 'unknown';

  if (!rule.allowedImports.includes(targetComponent)) {
    return { file: relFile, fromComponent, targetPath: resolved,
      reason: 'C4 contract forbids "' + fromComponent + '" (' + rule.container + ') -&gt; "' + targetComponent + '" (' + targetContainer + ')' };
  }
  if (resolved.includes('/internal/')) {
    return { file: relFile, fromComponent, targetPath: resolved,
      reason: 'C4 Level 3 violation inside "' + rule.container + '": must use public port, not "/internal/" (' + resolved + ')' };
  }
  return null;
}

<span class="tok-comment">// Chạy lệnh: node chay/swarch-0-9-bat-dau-lo-trinh/01-labflow-c4-adr-audit.ts</span></code></pre>
<div class="out">=== 1. LabFlow SEP490 ADR governance check ===
[PASS] 0001-port-adapter-storage.md | status=Accepted (2026-12-01) | all 5 sections present
[PASS] 0002-modular-monolith-async-iot.md | status=Accepted (2026-12-01) | all 5 sections present
[INCOMPLETE] 0003-draft-missing-tradeoff.md | status=Draft (2026-12-01) | missing: ## Rejected Alternatives, ## Consequences

=== 2. C4 Level 2 (Container) &amp; Level 3 (Component) boundary check ===
System: LabFlow AI (SEP490 Capstone) (5 C4 containers, 4 components, 5 source files scanned)
Level 2 Containers: web-app, core-api, iot-worker, postgres-db, redis-queue
Real repo violations: 0
Runtime check via EquipmentPort: ok=true -&gt; Reserved AL-201 at 2026-12-05T09:00 with KIT-OSC-01
Runtime check busy kit:          ok=false -&gt; Kit KIT-ESP32-04 is unavailable for AL-201

=== 3. Simulating two midnight shortcuts (architectural drift) ===
[BLOCKED] booking/reserve-room.ts -&gt; equipment/internal/sqlite-store.ts | C4 Level 3 violation inside "core-api": must use public port, not "/internal/" (equipment/internal/sqlite-store.ts)
[BLOCKED] iot-ingest/sensor-worker.ts -&gt; booking/reserve-room.ts | C4 contract forbids "iot-ingest" (iot-worker) -&gt; "booking" (core-api)</div>

<p>Hãy đọc kỹ ba khối kết quả vừa chạy. Thứ nhất, bản nháp <code>0003-draft-missing-tradeoff.md</code> bị bắt lỗi ngay lập tức vì tác giả chỉ ghi "dùng Redis cache 30 giây" mà quên ghi <em>Phương án bị loại</em> và <em>Hệ quả</em> (ví dụ: dữ liệu cache trễ 30 giây khiến hai sinh viên cùng thấy phòng trống và bấm đặt). Thứ hai, cả hai đường tắt trái phép đều bị chặn đứng dựa trên đúng bản hợp đồng <code>docs/c4/c4-contract.json</code>: việc <code>booking</code> thò tay vào <code>equipment/internal/sqlite-store.ts</code> bị bắt đúng là <strong>vi phạm ranh giới C4 Mức 3 (Component) bên trong <code>core-api</code></strong>, còn việc <code>iot-ingest</code> kéo ngược <code>booking</code> vào bị bắt là <strong>vi phạm vượt ranh giới giữa hai Container Mức 2</strong> (<code>iot-worker</code> → <code>core-api</code>).</p>

<p><strong>Demo 2 — Bối cảnh đổi là kiến trúc thắng cuộc cũng đổi (<code>02-tradeoff-decision-matrix.ts</code>):</strong> Khi bảo vệ <code>ADR-0002</code> trước hội đồng đồ án, PM hay nhà tuyển dụng, đừng tranh luận bằng cảm tính. Đoạn script dưới đây là một ma trận đánh đổi có trọng số minh bạch (thang điểm giả định 1–5 công khai, bạn có thể tự sửa trọng số rồi chạy lại) chấm đúng 3 phương án kiến trúc LabFlow trong 3 bối cảnh đội ngũ và tải hoàn toàn khác nhau:</p>

<pre><code class="language-bash">node chay/swarch-0-9-bat-dau-lo-trinh/02-tradeoff-decision-matrix.ts</code></pre>
<div class="out">=== Scenario 1: SEP490 MVP (4 students, 1 VPS, booking &amp; equipment only) ===
  64/70  A: Single Modular Monolith (API + IoT in 1 process)
  58/70  B: Modular Monolith + Async IoT Worker (Redis queue)
  25/70  C: 4 Microservices + Kafka + Separate DBs
  -&gt; Best fit for this context: A: Single Modular Monolith (API + IoT in 1 process)

=== Scenario 2: SEP490 Full LabFlow (4 students, 1 VPS, live IoT bursts + AI) ===
  57/70  B: Modular Monolith + Async IoT Worker (Redis queue)
  52/70  A: Single Modular Monolith (API + IoT in 1 process)
  40/70  C: 4 Microservices + Kafka + Separate DBs
  -&gt; Best fit for this context: B: Modular Monolith + Async IoT Worker (Redis queue)

=== Scenario 3: Multi-campus Scale-up (15+ devs / 3 squads, dedicated DevOps) ===
  55/70  C: 4 Microservices + Kafka + Separate DBs
  52/70  B: Modular Monolith + Async IoT Worker (Redis queue)
  40/70  A: Single Modular Monolith (API + IoT in 1 process)
  -&gt; Best fit for this context: C: 4 Microservices + Kafka + Separate DBs</div>

<p>Nhìn cả ba kịch bản đặt cạnh nhau: <strong>công nghệ không hề thay đổi — chỉ có ràng buộc thay đổi</strong>, và mỗi phương án A, B, C đều thắng ở đúng bối cảnh sinh ra cho nó. Một kết quả ngắn đó gói gọn tinh thần của cả khoá học: không có kiến trúc "tốt nhất cho mọi dự án", chỉ có lựa chọn đánh đổi hợp lý nhất cho cỡ đội, ngân sách máy chủ và đặc thù tải thực tế của bạn.</p>

<p><strong>Demo 3 — Gắn chốt kiểm C4 và ADR vào CI bằng <code>node:test</code> (<code>03-sep490-arch-guard.test.ts</code>):</strong> Nếu mỗi tháng mới nhớ chạy script một lần thì kiến trúc vẫn mục ruỗng dần. Biến đúng bộ kiểm đó thành bài test <code>node:test</code> chạy tự động ở mỗi Pull Request giúp giữ ranh giới bền vững suốt 14 tuần đồ án:</p>

<pre><code class="language-bash">node --test --test-reporter=spec chay/swarch-0-9-bat-dau-lo-trinh/03-sep490-arch-guard.test.ts</code></pre>
<div class="out">✔ ADR gate: every Accepted ADR documents Context, Decision, Rejected Alternatives and Consequences (1.348667ms)
✔ ADR gate: Draft ADR missing trade-offs is flagged before promotion (0.567542ms)
✔ C4 gate: real LabFlow SEP490 src/ matches docs/c4/c4-contract.json (5 containers, 0 violations) (9.039042ms)
✔ C4 Level 3 &amp; Level 2 gate: blocks internal import inside core-api and cross-container import from iot-worker (0.842375ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 108.884375</div>

<p><strong>Bên Spring Boot / Java 21:</strong> Nếu đội thực tập OJT hay công ty sau này dùng Java 21 + Spring Boot, bạn vẫn dựng đúng hai lớp chốt kiểm y hệt. Trước hết, đây là bản Java 21 thuần tệp đơn chạy thật quét chính thư mục <code>docs/adr/</code> của LabFlow:</p>

<pre><code class="language-java"><span class="tok-comment">// chay/swarch-0-9-bat-dau-lo-trinh/04-JavaAdrCheck.java (chạy thẳng bằng JDK 21)</span>
record AdrReport(String file, String status, List&lt;String&gt; missing) {
    boolean isComplete() { return missing.isEmpty(); }
}

static final List&lt;String&gt; REQUIRED = List.of(
    "## Status", "## Context", "## Decision", "## Rejected Alternatives", "## Consequences"
);

<span class="tok-comment">// Chạy lệnh: java chay/swarch-0-9-bat-dau-lo-trinh/04-JavaAdrCheck.java</span></code></pre>
<div class="out">=== JDK 21 ADR Governance Check (3 files) ===
  0001-port-adapter-storage.md [Accepted (2026-12-01)] -&gt; PASS
  0002-modular-monolith-async-iot.md [Accepted (2026-12-01)] -&gt; PASS
  0003-draft-missing-tradeoff.md [Draft (2026-12-01)] -&gt; INCOMPLETE missing=[## Rejected Alternatives, ## Consequences]</div>

<p>Còn trong một dự án Spring Boot Modular Monolith thật, <strong>Spring Modulith</strong> kiểm tra ranh giới package và thậm chí tự sinh sơ đồ module PlantUML/C4 ngay trong một bài JUnit test (đoạn này không chạy trong bài — cần phụ thuộc Spring Boot và Spring Modulith; hành vi kiểm ranh giới tương đương đã chạy ở Demo 3 phía trên và sẽ học thực hành ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a> cùng <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Modulith — kiểm ranh giới module &amp; cấm import vào gói internal</span>
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

class LabFlowModularityTest {
    ApplicationModules modules = ApplicationModules.of(LabFlowApplication.class);

    @Test
    void verifiesModularBoundariesAndGeneratesDocs() {
        modules.verify(); <span class="tok-comment">// Đánh đỏ CI nếu booking import equipment.internal.*</span>
        new Documenter(modules).writeModulesAsPlantUml();
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sơ đồ kiến trúc "vẽ một lần rồi bỏ quên trong thư mục".</strong> Vẽ một tấm sơ đồ C4 thật đẹp ở Tuần 1, xuất ảnh PNG dán vào Google Docs rồi không bao giờ đối chiếu lại với code thì chắc chắn tới Tuần 8 không còn ai tin tấm hình đó nữa. Hãy lưu định nghĩa C4 và ADR ngay trong Git cạnh mã nguồn, cập nhật chúng trong cùng Pull Request thay đổi ranh giới, và để test tự động (như Demo 3 hoặc Spring Modulith) báo đỏ ngay khoảnh khắc code trôi lệch khỏi sơ đồ.</p></div>

<h3>Vị trí khoá này trong lộ trình học trên web</h3>
<p>Kiến trúc phần mềm không đứng một mình trên hoang đảo — nó là tầng tổng hợp nối kiến thức nền đại học, thiết kế API, thiết kế hệ thống theo quy mô, lý thuyết hệ phân tán, luồng sự kiện và kiến trúc cloud. Đây là lộ trình 7 chặng trọn vẹn trên web:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">SWD392 (Academy)</span><span class="lz-d">Nền tảng trường học: UML, COMET, 23 mẫu GoF, SOLID, thuộc tính chất lượng nhập môn.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">API Design</span><span class="lz-d">Hợp đồng qua mạng: REST, OpenAPI, idempotency, khoá lạc quan, job bất đồng bộ 202.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">System Design</span><span class="lz-d">Quy mô &amp; tải: cache, sharding, rate limiting, ước lượng dung lượng, design doc.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Distributed Systems</span><span class="lz-d">Lý thuyết lỗi phân tán: đồng thuận, đồng hồ, giới hạn 2PC (giao thức cam kết hai pha), nền tảng saga/outbox.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Apache Kafka</span><span class="lz-d">Xương sống luồng sự kiện: partition, consumer group, schema evolution, Debezium CDC (bắt luồng thay đổi từ nhật ký CSDL).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 6 ★</span><span class="lz-t">Software Architecture (BẠN Ở ĐÂY)</span><span class="lz-d">Tư duy đánh đổi, C4/ADR/arc42, phong cách, hexagonal, DDD, thiết kế event/saga/CQRS, ATAM, fitness test, nghề kiến trúc sư.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 7</span><span class="lz-t">Cloud Architecture</span><span class="lz-d">Đa tài khoản cloud, multi-AZ/DR (đa vùng sẵn sàng / khôi phục thảm hoạ), vành đai dữ liệu, FinOps (quản trị chi phí cloud) và ánh xạ AWS/Azure/GCP.</span></div>
</div>

<table>
<thead>
  <tr>
    <th>Khoá trong lộ trình</th>
    <th>Trạng thái trên web</th>
    <th>Khoá đó sở hữu phần nào</th>
    <th>Nối với khoá Software Architecture ra sao</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><a href="/courses/software-architecture-and-design">SWD392 — Software Architecture &amp; Design</a></td>
    <td>Đã có đủ bài</td>
    <td>UML, COMET, 23 mẫu GoF, SOLID, nền tảng thi môn trường</td>
    <td>Tóm gọn trong 1 trang ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Bài 0.1</a>; khoá này đi thẳng vào quyết định và thực chiến mà không giảng lại UML cơ bản</td>
  </tr>
  <tr>
    <td><a href="/courses/api-design">API &amp; System Design (API Design)</a></td>
    <td>Đã có đủ bài</td>
    <td>Hợp đồng HTTP/REST, OpenAPI, khoá lạc quan ETag, 202 Accepted, dựng khung LabFlow Express</td>
    <td>Nền thực hành trực tiếp: hợp đồng API chính là cổng giao tiếp công khai giữa các bounded context</td>
  </tr>
  <tr>
    <td><a href="/courses/system-design">System Design in Practice</a></td>
    <td>Đang biên soạn (sẽ học kỹ ở khoá riêng đó)</td>
    <td>Mở rộng tải, tính dung lượng, cache, sharding, khung phỏng vấn system design</td>
    <td>Bổ trợ Ch. 2 &amp; Ch. 4; phân ranh chủ đề rõ ràng ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Bài 0.2</a></td>
  </tr>
  <tr>
    <td><a href="/courses/distributed-systems">Distributed Systems</a></td>
    <td>Đang biên soạn (sẽ học kỹ ở khoá riêng đó)</td>
    <td>Mô hình lỗi phân tán, nhân bản, đồng thuận, chặn ở 2PC, CAP/PACELC (định lý đánh đổi nhất quán – sẵn sàng – độ trễ)</td>
    <td>Nên học song song hoặc trước Ch. 8–9 (khoá này vẫn tóm ý nền tại chỗ để bạn học độc lập không bị hổng)</td>
  </tr>
  <tr>
    <td><a href="/courses/kafka">Apache Kafka</a></td>
    <td>Đang biên soạn (sẽ học kỹ ở khoá riêng đó)</td>
    <td>Bên trong broker, partition, Schema Registry, Kafka Connect &amp; Debezium CDC</td>
    <td>Ghép đôi với Ch. 8–9 khi bạn nâng cấp từ outbox/sự kiện nội bộ lên hạ tầng streaming thật</td>
  </tr>
  <tr>
    <td><strong>Software Architecture (khoá này)</strong></td>
    <td>Đang học tại đây</td>
    <td>Đánh đổi, C4/ADR/arc42, phong cách, hexagonal, DDD, thiết kế event/saga/CQRS, ATAM, fitness test, tổ chức &amp; nghề nghiệp</td>
    <td>Tự đủ từ số 0 tới chuyên sâu — mọi khái niệm nền dùng tới đều được giải thích ngay trong bài</td>
  </tr>
  <tr>
    <td><a href="/courses/cloud-architecture">Cloud Architecture</a></td>
    <td>Đang biên soạn (sẽ học kỹ ở khoá riêng đó)</td>
    <td>Quản trị nhiều tài khoản cloud, mạng VPC, khôi phục thảm hoạ (RPO/RTO — mốc dữ liệu chấp nhận mất / thời gian khôi phục mục tiêu), vành đai dữ liệu, FinOps</td>
    <td>Bước tiếp theo tự nhiên sau Ch. 4 và Ch. 14 khi bạn đã làm chủ ranh giới ứng dụng</td>
  </tr>
</tbody>
</table>

<p><strong>Có phải học xong hết 5 khoá trước mới được học khoá này không?</strong> Không. Miễn là bạn đã tự làm được một dự án backend nhiều file bằng <a href="/courses/nodejs">Node.js</a> / <a href="/courses/typescript">TypeScript</a> (hoặc <a href="/courses/spring-boot">Spring Boot</a>), viết được truy vấn <a href="/courses/postgresql">PostgreSQL</a> cơ bản và chạy được <a href="/courses/docker">Docker</a>, bạn học thẳng khoá này ngay hôm nay được — mỗi khái niệm cần từ Distributed Systems hay Kafka đều được giải thích gọn 2–3 câu ngay tại chỗ. Bạn cũng có thể đối chiếu bức tranh nghề nghiệp lớn hơn ở các lộ trình <a href="/roadmap/software-architect">Software Architect</a>, <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/nodejs">Node.js</a>, <a href="/roadmap/java">Java</a>, <a href="/roadmap/system-design">System Design</a> và <a href="/roadmap/cloud-architect">Cloud Architect</a>.</p>

<h3>Cách học khoá này &amp; nhịp tuần để học xong làm được thật</h3>
<p>Đọc bài kiến trúc mà chỉ lướt mắt sẽ cho cảm giác "hiểu rồi", nhưng tới lúc ngồi trước bảng trắng hay mở repo đồ án lại trống rỗng. Mỗi chương trong khoá này được thiết kế theo <strong>vòng lặp 3 nhịp</strong> cố định:</p>
<ol>
<li><strong>Đọc hiểu &amp; chạy thật demo (60–90 phút):</strong> Tự gõ chạy từng script Node.js / TypeScript trên máy mình, cố tình phá một ranh giới hoặc đổi một trọng số để nhìn bài test báo đỏ rồi sửa xanh lại. Đọc thêm đoạn "Bên Spring Boot" để ánh xạ cùng mẫu sang thế giới Java.</li>
<li><strong>Làm Lab chương + 🛠 Mốc dự án (90–120 phút):</strong> Áp ngay kiến thức chương vào đề tài cuối khoá bạn đã chọn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> (LabFlow AI hoặc đề tài tự chọn) và commit sơ đồ C4, ADR, module code hoặc fitness test vào Git.</li>
<li><strong>Làm Quiz 8 câu tình huống (15 phút):</strong> Tự kiểm xem mình đã phân tích được đánh đổi thực tế chưa, chứ không học vẹt định nghĩa.</li>
</ol>
<p>Chọn một trong hai nhịp học khớp với lịch của bạn hiện tại:</p>
<ul>
<li><strong>Nhịp A — Trọn học kỳ / Đồng bộ đồ án SEP490 (14–15 tuần, ~4–5 giờ/tuần):</strong> Học đều mỗi tuần một chương từ Mục 0 tới Chương 14. Tới Tuần 14, repo Git của bạn có trọn bộ hồ sơ kiến trúc sẵn sàng bảo vệ đồ án (C4, ADR, module hexagonal, context map, thiết kế saga/outbox, biên bản ATAM rút gọn và fitness test trong CI).</li>
<li><strong>Nhịp B — Nước rút 4 tuần trước OJT / Phỏng vấn backend (~6–8 giờ/tuần):</strong> Tuần 1: Mục 0 + Ch. 1–2 (đánh đổi, C4, ADR) · Tuần 2: Ch. 3–5 (modular monolith vs microservices, hexagonal, fitness test) · Tuần 3: trọng tâm Ch. 6–7 và Ch. 8–9 (ranh giới DDD, outbox, saga) · Tuần 4: Ch. 11 &amp; Ch. 13 (ATAM rút gọn, lập luận phỏng vấn, architecture kata). Sau khi xong đợt phỏng vấn thì quay lại hoàn thành nốt các chương còn lại.</li>
</ul>
<p>Bước tiếp theo trong Mục 0: <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Bài 0.1</a> gom trọn SWD392 vào một trang dễ đối chiếu, <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Bài 0.2</a> phân ranh chủ đề với System Design / Distributed Systems / Kafka, và <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Bài 0.3</a> dựng đủ bộ đồ nghề lab trên máy bạn.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Hiểu rõ cách các công ty phần mềm vận hành thật — đặc biệt là môi trường outsourcing và doanh nghiệp lớn tại Việt Nam như FPT Software — sẽ biến kiến thức khoá này thành lợi thế ngay từ kỳ OJT:</p>
<ul>
<li><strong>Tự vẽ bản đồ C4 trong hai tuần đầu onboard OJT:</strong> Thay vì ngồi đọc thụ động hàng chục trang wiki rời rạc, hãy tự phác một bản C4 Container đơn giản gồm các dịch vụ, hàng đợi và CSDL mà đội bạn chạm tới rồi xin mentor xem góp ý 15 phút. Mentor luôn nhớ rất kỹ những bạn thực tập xây được bức tranh tổng thể nhanh.</li>
<li><strong>Viết mini-ADR ngay trong mô tả Pull Request:</strong> Dù mới là intern hay junior, mỗi khi PR của bạn thêm một thư viện mới, một chỉ mục CSDL, một lớp cache TTL hay một ranh giới module, hãy thêm khối 5 dòng "Quyết định &amp; Đánh đổi" trong mô tả PR. Đây là một trong những tín hiệu rõ nhất để quản lý đánh giá bạn đã sẵn sàng lên Mid/Senior.</li>
<li><strong>Làm việc trong hợp đồng outsourcing (ODC — đội phát triển chuyên trách, trọn gói, T&amp;M — tính phí theo công thực tế):</strong> Ở dự án gia công phần mềm (xem thêm <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile Teamwork 9.1 — Mô hình hợp đồng</a>), BrSE (kỹ sư cầu nối) hoặc kiến trúc sư phía khách hàng thường giao yêu cầu chưa đủ chi tiết nhưng chốt hạn cứng. Bộ ADR và C4 lưu rõ trong Git bảo vệ chính đội bạn: khi khách hàng hỏi vì sao hai phần đang ghép chặt hoặc vì sao thay đổi mới tốn thêm công, biên bản đánh đổi đã thống nhất thay thế tranh cãi cảm tính bằng dữ kiện.</li>
<li><strong>Cộng đồng kiến trúc (architecture guild) và RFC gọn thay vì "hội đồng duyệt chậm":</strong> Các đội sản phẩm hiện đại ít khi để một hội đồng tập trung chặn mọi sprint. Thay vào đó, Senior Dev và Tech Lead viết RFC/ADR ngắn, xin góp ý bất đồng bộ ngay trên Git PR, rồi để fitness test trong CI tự canh giữ ranh giới xuyên các đội.</li>
<li><strong>Biến mốc dự án thành bằng chứng trên CV:</strong> Kết hợp repo kiến trúc LabFlow của bạn với <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Interview Prep 1.2 — Viết dự án trong CV</a>: mỗi gạch đầu dòng nêu rõ một quyết định kiến trúc, một ràng buộc/sự cố nó giải quyết và một bài kiểm tự động bạn đã dựng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Intern / Fresher (OJT) — "Em mới là sinh viên, sao lại viết ADR và vẽ sơ đồ C4 trong repo đồ án?"</span><span class="v"><strong>Trả lời mẫu:</strong> Vì ngay cả nhóm 4 người sau 6 tuần cũng quên mất lúc đầu mình chọn phương án đó vì lý do gì. Bản đồ C4 giúp các thành viên giữ ranh giới module để không vô tình chọc vào bảng nội bộ của nhau, còn ADR ghi lại phương án đã loại và mặt đánh đổi — nhờ vậy người mới đọc repo hay hội đồng chấm đồ án nắm mạch thiết kế chỉ trong vài phút.<br><strong>Câu hỏi đào sâu "vì sao":</strong> "Kể một phương án bị loại trong ADR của em — điều kiện nào xảy ra thì em sẽ đổi sang phương án đó?"<br><strong>Lỗi hay gặp:</strong> Trả lời "vì thầy bắt nộp Report 4" thay vì chỉ ra tài liệu đó giúp đội tránh lỗi thật nào.</span></div>
  <div class="kv"><span class="k">Fresher / 1–2 năm — "PM giục kịp hạn 2 ngày và bảo 'cứ query thẳng bảng của module khác cho nhanh, sau sửa'. Bạn xử lý thế nào?"</span><span class="v"><strong>Trả lời mẫu:</strong> Trước hết xác nhận mình hiểu áp lực tiến độ để không biến thành cuộc cãi vã. Sau đó đưa hai phương án kèm chi phí cụ thể: Phương án 1 (thêm hàm đọc gọn trên port công khai của module kia — tốn thêm khoảng 3 giờ nhưng giữ sạch ranh giới); Phương án 2 (query thẳng — tiết kiệm 3 giờ hôm nay nhưng dính chặt schema, đổi cột là vỡ chéo, bắt buộc ghi 1 ADR ngắn + ticket trả nợ ngay sprint sau). Để PM chọn có ý thức.<br><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu PM vẫn chốt Phương án 2 thì bước tiếp theo bạn làm gì?"<br><strong>Lỗi hay gặp:</strong> Từ chối cứng nhắc bằng thuật ngữ sách giáo khoa, hoặc im lặng làm tắt mà không ghi lại nợ kỹ thuật.</span></div>
  <div class="kv"><span class="k">2–3 năm / Senior → Tech Lead — "Tech Lead, Software Architect và Solution Architect khác nhau thế nào? Kiến trúc sư có cần code không?"</span><span class="v"><strong>Trả lời mẫu:</strong> Tech Lead lo chất lượng kỹ thuật, review PR và tiến độ hằng ngày của một đội. Software Architect lo cấu trúc xuyên nhiều module/đội, ranh giới miền, đặc tính chất lượng và fitness function. Solution Architect kết nối mục tiêu kinh doanh, chi phí, nhà cung cấp, tuân thủ và nhiều hệ thống thành giải pháp trọn gói. Software Architect vẫn cần viết code ở mức walking skeleton, PoC và fitness test để quyết định không rời xa thực tế chạy thật.<br><strong>Câu hỏi đào sâu "vì sao":</strong> "Tech Lead và Software Architect giao nhau ở đâu, và làm sao để hai vai không giẫm chân nhau?"<br><strong>Lỗi hay gặp:</strong> Mô tả ba vai như cấp bậc quân đội ("Architect ra lệnh, Tech Lead truyền xuống dev").</span></div>
  <div class="kv"><span class="k">3+ năm / Tech Lead → Architect — "Làm sao giữ sơ đồ C4 và ADR không bị lỗi thời sau 3 tháng khi 10 dev đẩy code mỗi ngày?"</span><span class="v"><strong>Trả lời mẫu:</strong> Kết hợp ba việc: (1) lưu sơ đồ dạng code và ADR ngay trong cùng repo Git để cập nhật trong đúng PR đổi ranh giới; (2) giữ sơ đồ ở mức Context và Container thay vì vẽ chi tiết từng class hay đổi; (3) tự động kiểm ranh giới module và độ đầy đủ của ADR trong CI (ví dụ fitness test bằng Node, ArchUnit hoặc Spring Modulith) để cứ trôi lệch là build báo đỏ ngay.<br><strong>Câu hỏi đào sâu "vì sao":</strong> "Luật kiến trúc nào đáng tự động hoá trong CI, luật nào nên để con người review?"<br><strong>Lỗi hay gặp:</strong> Chỉ hứa "cuối quý cả đội ngồi cập nhật lại tài liệu" — tới hạn giao hàng việc đó luôn bị bỏ qua đầu tiên.</span></div>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở terminal tại thư mục làm việc và chạy <code>node chay/swarch-0-9-bat-dau-lo-trinh/01-labflow-c4-adr-audit.ts</code>. Xem vì sao <code>0001</code> và <code>0002</code> đạt <code>[PASS]</code> còn <code>0003-draft-missing-tradeoff.md</code> bị gắn cờ <code>[INCOMPLETE]</code>, đồng thời đọc hai đường tắt bị chặn ở mục 3.</li>
<li>Chạy bộ bài kiểm ranh giới kiến trúc bằng lệnh <code>node --test --test-reporter=spec chay/swarch-0-9-bat-dau-lo-trinh/03-sep490-arch-guard.test.ts</code> và xác nhận cả 4 bài test đều xanh (pass).</li>
<li><strong>Tự tay hoàn thiện một ADR còn thiếu rồi kiểm chứng:</strong> mở tệp <code>chay/swarch-0-9-bat-dau-lo-trinh/labflow-sep490/docs/adr/0003-draft-missing-tradeoff.md</code>, tạm thêm hai mục <code>## Rejected Alternatives</code> (ví dụ: truy vấn thẳng PostgreSQL có composite index) và <code>## Consequences</code> (ví dụ: chấp nhận độ trễ hiển thị tối đa 30 giây nhưng vẫn phải kiểm tra xung đột lúc ghi), chạy lại <code>01-labflow-c4-adr-audit.ts</code> để thấy nó chuyển sang <code>[PASS]</code>; sau đó hoàn tác tệp về như cũ để bộ test <code>03-sep490-arch-guard.test.ts</code> vẫn xanh đủ 4/4.</li>
<li>Chạy <code>node chay/swarch-0-9-bat-dau-lo-trinh/02-tradeoff-decision-matrix.ts</code>. Tạm sửa trọng số <code>iotBurstIsolation</code> trong Scenario 1 từ <code>1</code> lên <code>5</code>, chạy lại và quan sát Phương án B vượt lên Phương án A — tự mắt thấy ràng buộc mới là thứ quyết định kiến trúc (xong thì hoàn tác lại).</li>
<li>Chốt nhịp học cá nhân của bạn: chọn Nhịp A (14–15 tuần khớp SEP490) hoặc Nhịp B (4 tuần nước rút phỏng vấn OJT) và ghi rõ ngày mục tiêu hoàn thành Mục 0 và Chương 1 vào sổ học tập.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn chạy ra đúng output của cả ba lệnh Node trên máy mình, tận mắt thấy <code>0003-draft-missing-tradeoff.md</code> đổi từ <code>[INCOMPLETE]</code> sang <code>[PASS]</code> khi bổ sung đánh đổi, thấy kết quả Scenario 1 đảo ngôi khi đổi trọng số, và hoàn tác sạch để 4/4 bài test trong <code>03-sep490-arch-guard.test.ts</code> đều xanh.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Tech Lead (trưởng nhóm kỹ thuật)</span><span class="v">Kỹ sư giàu kinh nghiệm chịu trách nhiệm định hướng kỹ thuật hằng ngày, chất lượng PR, gỡ vướng và cân bằng tiến độ/nợ kỹ thuật cho một đội.</span></div>
  <div class="kv"><span class="k">Software Architect (kiến trúc sư phần mềm)</span><span class="v">Vai trò tập trung vào cấu trúc xuyên nhiều module/đội, đặc tính chất lượng, ranh giới miền, ADR và các chốt kiểm thể trạng kiến trúc tự động.</span></div>
  <div class="kv"><span class="k">Solution Architect (kiến trúc sư giải pháp)</span><span class="v">Vai trò kết nối mục tiêu kinh doanh, chi phí, nhà cung cấp, tuân thủ và nhiều hệ thống lại thành một bản thiết kế giải pháp đầu–cuối.</span></div>
  <div class="kv"><span class="k">C4 Model (mô hình C4)</span><span class="v">Cách vẽ kiến trúc phần mềm của Simon Brown theo bốn mức phóng to dần: Context (Mức 1 — ngữ cảnh), Containers (Mức 2 — ứng dụng/kho dữ liệu chạy độc lập, không phải Docker container), Components (Mức 3 — module nội bộ trong một Container) và Code (Mức 4).</span></div>
  <div class="kv"><span class="k">ADR Lifecycle (vòng đời bản ghi quyết định)</span><span class="v">Chuỗi trạng thái của một ADR (Draft / Proposed → Accepted → Superseded hoặc Deprecated) được lưu và quản lý phiên bản trong Git cạnh mã nguồn.</span></div>
  <div class="kv"><span class="k">Walking Skeleton (bộ khung chạy thông đầu–cuối)</span><span class="v">Phiên bản mỏng nhất nhưng chạy thật trọn luồng (API, lưu trữ, kiểm thử, CI) để kiểm chứng ranh giới kiến trúc trước khi mở rộng tính năng.</span></div>
  <div class="kv"><span class="k">Architectural Drift (trôi lệch kiến trúc)</span><span class="v">Hiện tượng mã nguồn thật dần đi lệch khỏi sơ đồ C4 và ADR ban đầu khi không có chốt kiểm ranh giới tự động trong CI.</span></div>
  <div class="kv"><span class="k">Trade-off Matrix (ma trận đánh đổi)</span><span class="v">Bảng chấm điểm các phương án kiến trúc theo các ràng buộc có trọng số công khai để các bên liên quan chọn phương án một cách minh bạch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Học trọn khoá này giúp bạn tạo ra 6 nhóm sản phẩm thật trong repo: kịch bản chất lượng đo được, bộ C4 + ADR lưu trong Git, mã nguồn modular/hexagonal có kiểm ranh giới, context map &amp; aggregate DDD, thiết kế saga/outbox/CQRS, và biên bản ATAM rút gọn cùng fitness test trong CI.</li>
<li>Con đường từ Dev → Senior → Tech Lead rồi rẽ sang hai nhánh ngang hàng — Software Architect (sâu cấu trúc mã nguồn, ranh giới miền, đặc tính chất lượng sản phẩm) hoặc Solution Architect (tích hợp đa hệ thống, cloud/nhà cung cấp, chi phí, làm việc với khách hàng) — là sự mở rộng về phạm vi quyết định, tầm nhìn thời gian và phạm vi ảnh hưởng, không phải lên chức để bỏ viết code.</li>
<li>Tuần làm việc của kiến trúc sư đứng trên bốn chân: code walking skeleton &amp; fitness test, viết ADR &amp; C4 sắc gọn, thương lượng bằng chi phí/rủi ro/thời gian, và tự động hoá hàng rào chống trôi lệch hay sự cố vận hành.</li>
<li>Các demo chạy thật bằng Node.js và JDK 21 trên LabFlow SEP490 chứng minh hợp đồng C4 Mức 2 (Container) &amp; Mức 3 (Component) trong <code>docs/c4/c4-contract.json</code> cùng độ đầy đủ của ADR kiểm tra được tự động trong CI, đồng thời chứng minh chỉ cần đổi ràng buộc thì kiến trúc thắng cuộc cũng đổi theo.</li>
<li>Khoá này nằm ở Chặng 6 trong lộ trình 7 bước (SWD392 → API Design → System Design → Distributed Systems → Kafka → Software Architecture → Cloud Architecture), nhưng vẫn tự đủ để bạn học ngay với nền Node.js hoặc Spring Boot.</li>
<li>Hãy chọn nhịp học phù hợp (14–15 tuần theo SEP490 hoặc 4 tuần nước rút phỏng vấn OJT) rồi bước sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Bài 0.1</a> để nối thẳng kiến thức SWD392 vào khoá học.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 — Simon Brown (c4model.com)</span><span class="lc-sub">Tài liệu chính thức hướng dẫn vẽ kiến trúc theo bốn mức phóng to Context, Containers, Components và Code.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Kho mẫu và công cụ ADR (adr.github.io)</span><span class="lc-sub">Cổng tổng hợp mẫu ADR (gồm MADR), quy tắc vòng đời trạng thái và công cụ quản lý ADR trong Git.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">Bài viết gốc năm 2011 đặt nền móng cho cách ghi ADR ngắn gọn ngay trong kho mã nguồn.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Structurizr DSL</span><span class="lc-sub">Hướng dẫn chính thức viết sơ đồ C4 bằng code để đồng bộ và kiểm soát phiên bản cùng mã nguồn.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Trang chính thức</span><span class="lc-sub">Cách các đội Java/Spring Boot kiểm tra ranh giới modular monolith và tự sinh sơ đồ module ngay trong JUnit.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB — Chứng chỉ Kiến trúc sư phần mềm CPSA-F</span><span class="lc-sub">Đề cương năng lực kiến trúc sư phần mềm chuẩn quốc tế (được đối chiếu chi tiết ở Chương 13).</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Tài liệu chính thức về cách ranh giới đội nhóm, tải nhận thức và định luật Conway định hình kiến trúc.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — If you took SWD392: UML, COMET, GoF and Gomaa’s architecture chapters in one page — and what this course adds|||0.1 — Nếu đã học SWD392: UML, COMET, GoF và các chương kiến trúc của Gomaa trong một trang — và khoá này thêm gì",
      slug: "swarch-0-1-neu-da-hoc-swd392",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổng hợp trọn SWD392 (UML, COMET, 4+1, Gomaa Ch.12–20, GoF, SOLID) trong một trang, đối chiếu phần khoá này đi sâu thêm kèm 4 demo chạy thật bằng Node.js/TypeScript và Java 21.",
      // tiêu đề Gemini đề xuất (chưa dùng): 0.1 — If you took SWD392: UML, COMET, GoF & Gomaa in one page — what this course adds|||0.1 — Nếu đã học SWD392: UML, COMET, GoF & Gomaa trong một trang — khoá này thêm gì
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Bridge from SWD392</span>
<h2>SWD392 gave you the blueprint language; this course teaches you to make, prove, and defend architectural decisions</h2>
<p class="lead">Passing <strong>SWD392</strong> (Software Architecture and Design) is like earning your driving license inside a closed training yard: you can read every road sign (UML), follow a structured procedure (COMET), execute 23 named maneuvers (GoF), and quote the safety rules (SOLID). This course puts you on a crowded highway in heavy rain — where you have to choose routes under conflicting constraints (trade-offs), enforce lane boundaries automatically in CI (fitness functions), split large business domains cleanly (DDD), and recover when a service or gateway fails mid-flight (event-driven, outbox, and saga).</p>

<div class="callout ok"><p>↪ Already covered in the Academy SWD392 track (<a href="/courses/software-architecture-and-design">Software Architecture and Design</a>): <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">1.2 — UML diagrams</a> covers the four core diagrams, class relationships, and multiplicity; <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">3.2 — Quality attributes &amp; trade-offs</a> introduces non-functional qualities; <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-1-creational">4.1 — Design patterns &amp; creational group</a> introduces GoF notation and creational patterns; and <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">7.2 — Modern architecture</a> previews Clean Architecture, DDD, and microservices. We will <strong>not</strong> re-teach those fundamentals here — instead, we map all of SWD392 onto one page and run real Node.js and Java 21 experiments to show exactly what this course adds on top.</p></div>

<h3>All of SWD392 on one page: the five pillars you already have</h3>
<p>Whether you took SWD392 last semester or skipped straight to this course, treat the five pillars below as your baseline vocabulary. If any box looks unfamiliar, click its review link on <a href="/courses/software-architecture-and-design">/courses/software-architecture-and-design</a> — every concept used in this course will still be explained from scratch when its chapter arrives.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">UML notation &amp; Kruchten’s 4+1 View Model (1995)</div><div class="lz-nsub">Standard diagrams for structure and behavior (use case, class, sequence, statechart, deployment) organized into Logical, Process, Development, Physical views anchored by Scenarios. Review: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd2-1">SWD392 1.A</a> and <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">1.2</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">COMET methodology (Hassan Gomaa)</div><div class="lz-nsub">A use-case-driven workflow moving from requirements modeling → analysis modeling (entity, boundary, control objects) → architectural &amp; subsystem design. Review: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd6-1">SWD392 1.H</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gomaa’s architecture chapters (Ch.12–18) &amp; Quality Attributes (Ch.20)</div><div class="lz-nsub">Foundations in software architecture overview (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd16-1">Ch.12</a>) and subsystem design (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd17-1">Ch.13</a>), followed by five classic architectural families in Ch.14–18 — object-oriented (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd18-1">Ch.14</a>), client/server (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd19-1">Ch.15</a>), service-oriented / SOA (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd21-1">Ch.16</a>), component-based (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd23-1">Ch.17</a>), and concurrent &amp; real-time (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd25-1">Ch.18</a>) — evaluated against quality attributes (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd8-1">Ch.20</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">GoF 23 Design Patterns (Gamma et al., 1994)</div><div class="lz-nsub">Reusable class-level solutions split into Creational (how objects are built), Structural (how objects are composed), and Behavioral (how objects collaborate). Review: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-1-creational">SWD392 4.1</a> and <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-2-structural-behavioral">4.2</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">SOLID &amp; Chapter 7 preview of modern architecture</div><div class="lz-nsub">Five OO design principles (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-1-solid">SWD392 7.1</a>) plus a high-level introduction to Clean/Hexagonal Architecture, DDD vocabulary, and monolith-first microservices (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2</a>).</div></div></div>
</div>

<p>Notice a quick recap of Gomaa’s architecture chapters (Ch.12–18) if you did not take SWD392: <strong>object-oriented architecture (Ch.14)</strong> hides data inside classes behind methods; <strong>client/server (Ch.15)</strong> splits requesters from shared servers; <strong>SOA (Ch.16)</strong> exposes coarse business services via contracts and brokers; <strong>component-based (Ch.17)</strong> wires replaceable modules through provided and required ports; and <strong>concurrent/real-time (Ch.18)</strong> schedules parallel tasks with strict timing budgets. All five ideas still live inside modern backends — just dressed in newer tools like TypeScript modules, HTTP/gRPC APIs, message brokers, and worker queues.</p>

<h3>Side-by-side map: where SWD392 stops → what this course adds</h3>
<p>Think of software engineering as a four-story building. SWD392 builds floors 1 and 2 solidly and gives you a five-minute tour of floor 3. This course trains you to work daily on floors 3 and 4 — where the expensive mistakes actually happen.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Floor 4 · Decisions &amp; Evolution</span><span class="lz-v">Trade-off matrices, Architecture Decision Records (ADRs), event-driven choreography/orchestration, sagas &amp; outbox, lightweight ATAM, automated fitness functions, Conway’s law &amp; Team Topologies (this course Ch.1, 2, 8–14).</span></div>
<div class="lz-layer"><span class="lz-k">Floor 3 · Boundaries &amp; Domain</span><span class="lz-v">C4 model &amp; diagrams-as-code, Modular Monolith vs distributed styles, real Hexagonal/Clean implementations, Strategic &amp; Tactical DDD (EventStorming, Context Maps, Aggregates, Domain Events) (this course Ch.2–7).</span></div>
<div class="lz-layer"><span class="lz-k">Floor 2 · Class &amp; Module Design</span><span class="lz-v">GoF 23 design patterns, SOLID principles, coupling/cohesion, information hiding — <strong>SWD392’s core strength</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Floor 1 · Blueprint Notation</span><span class="lz-v">UML diagrams, COMET analysis workflow, Kruchten 4+1 views, classic Gomaa styles overview — <strong>SWD392’s starting foundation</strong>.</span></div>
</div>

<table>
<thead>
<tr><th>Area</th><th>Where SWD392 stops</th><th>What this course adds (with runnable practice)</th></tr>
</thead>
<tbody>
<tr><td>Diagrams &amp; docs</td><td>UML diagrams (use case, class, sequence, statechart), COMET, 4+1 views, academic SDD report.</td><td><strong>C4 model</strong> (4 zoom levels), diagrams-as-code (Structurizr DSL), <strong>arc42</strong> &amp; ISO/IEC/IEEE 42010, full <strong>ADR</strong> lifecycle, and <strong>RFCs</strong> engineers actually read (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Ch.2</a>).</td></tr>
<tr><td>Quality attributes</td><td>Gomaa Ch.20: names &amp; definitions of performance, security, maintainability, etc.</td><td>Extracting hidden characteristics from requirements, picking at most 3 driving <em>-ilities</em>, writing <strong>testable quality attribute scenarios</strong>, and running <strong>lightweight ATAM</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">1.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">1.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-2-atam-rut-gon">11.2</a>).</td></tr>
<tr><td>Monolithic styles</td><td>Gomaa Ch.12–14 &amp; <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">3.1</a>: layered, MVC, pipe-and-filter, object-oriented overview.</td><td>Open vs closed layers, avoiding the <em>sinkhole anti-pattern</em>, <strong>Modular Monolith</strong> with enforced module boundaries, Microkernel (plug-in), and Pipeline (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Ch.3</a>).</td></tr>
<tr><td>Distributed styles</td><td>Gomaa Ch.15–18: Client/Server, SOA (SOAP/broker), Component, Real-time concepts.</td><td><strong>Service-Based</strong> vs SOA, the real operational cost of <strong>Microservices</strong>, Event-Driven broker vs mediator topologies, Space-Based &amp; Serverless, star-rating matrices &amp; architectural quanta (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Ch.4</a>).</td></tr>
<tr><td>GoF 23 &amp; SOLID</td><td>23 class-level patterns + 5 SOLID rules for clean object-oriented code.</td><td>Keeping the domain core framework-free via <strong>Hexagonal / Clean / Onion</strong> in TypeScript and Spring Boot, plus <strong>automated boundary checks</strong> (<code>node:test</code> &amp; ArchUnit) so architecture never rots (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Ch.5</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">11.3</a>).</td></tr>
<tr><td>DDD</td><td>One-page preview in SWD392 7.2 mentioning Ubiquitous Language, Bounded Context, Aggregate.</td><td>Full <strong>Strategic DDD</strong> (Subdomains, Context Maps, Anti-Corruption Layers, EventStorming) and <strong>Tactical DDD</strong> (Value Objects, Vernon’s Aggregate rules, Domain Events, fixing anemic models) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Ch.6</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Ch.7</a>).</td></tr>
<tr><td>Events &amp; integration</td><td>Brief mention of Event-Driven as a style name.</td><td>Fowler’s <strong>4 meanings of event-driven</strong> (2017), choreography vs orchestration, <strong>Sagas</strong> with compensations, <strong>Transactional Outbox &amp; Inbox</strong>, <strong>CQRS</strong>, Event Sourcing, Strangler Fig, and Pact contract tests (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Ch.8</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Ch.10</a>).</td></tr>
</tbody>
</table>

<p><strong>What if…?</strong> Suppose your SWP391 or SEP490 capstone team submits a spotless 40-page SDD filled with UML class and sequence diagrams, uses Factory and Strategy patterns cleanly, and passes every functional demo. On defense day, a committee member asks: <em>"Your AI grading endpoint takes 2 minutes when 20 students submit together — what happens behind Cloudflare? Why did you put equipment stock in the same transaction as lab booking, and what stops a teammate from bypassing your service layer?"</em> No UML diagram answers those questions. Architectural decisions, explicit trade-offs, and automated checks do.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Memorizing all 23 GoF patterns and drawing four UML diagrams does not mean you can architect a system.</strong> GoF patterns solve <em>local, in-process</em> problems inside one codebase (how to swap an algorithm, how to compose wrappers). They say nothing about network timeouts, partial failure across databases, module ownership across teams, or how to evolve a live system without downtime. Treat GoF and SOLID as your interior carpentry — essential for clean rooms, powerless if the building’s load-bearing walls and plumbing were placed in the wrong spots.</p></div>

<h3>Experiment 1 — Clean GoF Strategy still breaks in production without an architectural layer</h3>
<p>Let’s prove the boundary between <strong>class design (SWD392)</strong> and <strong>software architecture (this course)</strong> with runnable code on LabFlow AI. Imagine LabFlow grades student lab reports using an LLM. A fresh SWD392 graduate applies GoF <strong>Strategy</strong> + SOLID Dependency Inversion so the grading algorithm is swappable — clean class diagram, clean interfaces. Now put that code behind real production constraints:</p>
<ul>
<li>On <code>cuongthai.com</code>, Cloudflare cuts any HTTP request exceeding roughly <strong>100–125 seconds</strong> with error <code>524</code>. A long AI rubric review running synchronously inside an HTTP handler dies mid-flight and the student loses the result.</li>
<li>If the primary LLM gateway returns <code>401 Unauthorized</code> (expired key), a plain synchronous Strategy fails directly to the user — and every following request hammers the same broken gateway again.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">SWD392 Sync</span><span class="lz-t">HTTP → GoF Strategy</span><span class="lz-d">Client holds the HTTP connection open while the LLM runs. Over 125s → Cloudflare 524; gateway 401 → user sees 502 error.</span></div>
<div class="lz-step"><span class="lz-k">Arch Step 1</span><span class="lz-t">202 + SQLite Outbox</span><span class="lz-d">HTTP handler writes the submission and an outbox row in ONE database transaction, then immediately replies <code>202 Accepted</code>.</span></div>
<div class="lz-step"><span class="lz-k">Arch Step 2</span><span class="lz-t">Task → Model Table</span><span class="lz-d">Background worker routes by task type (<code>syntax-check</code> vs <code>deep-rubric-review</code>) from configuration instead of hard-coding models in modules.</span></div>
<div class="lz-step"><span class="lz-k">Arch Step 3</span><span class="lz-t">Fallback + Circuit Breaker</span><span class="lz-d">When gateway-1 returns 401, the breaker opens for 600s (10 min) and fails over to gateway-2 inside the same run; job 2 skips gateway-1 entirely.</span></div>
</div>

<p>Run Demo 1 locally (uses Node’s built-in <code>node:sqlite</code> — no external packages needed; on Node 22 older than <code>22.18</code>, add <code>--experimental-strip-types</code>):</p>
<pre><code class="language-bash">node chay/swarch-0-1-neu-da-hoc-swd392/01-gof-vs-architecture.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-0-1-neu-da-hoc-swd392/01-gof-vs-architecture.ts</code> (full runnable file in the repo):</p>
<pre><code class="language-typescript"><span class="tok-comment">// Task-to-model routing table (separated from business modules, configurable by env)</span>
const MODEL_BY_TASK: Record&lt;GradeInput['taskType'], string[]&gt; = {
  'syntax-check': ['gateway-fast-1', 'gateway-fast-2'],
  'deep-rubric-review': ['gateway-quality-1', 'gateway-quality-2'],
};

function acceptSubmissionAsync(input: GradeInput) {
  db.exec('BEGIN');
  try {
    db.prepare('INSERT INTO submissions (id, task_type, status) VALUES (?, ?, ?)').run(
      input.submissionId, input.taskType, 'QUEUED',
    );
    db.prepare('INSERT INTO outbox_events (submission_id, task_type) VALUES (?, ?)').run(
      input.submissionId, input.taskType,
    );
    db.exec('COMMIT');
  } catch (err) { db.exec('ROLLBACK'); throw err; }
  return { httpStatus: 202, status: 'QUEUED', submissionId: input.submissionId };
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — timing on your machine may differ, logic output is deterministic; the simulated edge limit is set to 100 s, while Cloudflare's default today is 125 s):</p>
<div class="out">=== 1. SWD392 GoF Strategy ONLY (sync HTTP) ===
  SUB-101 -&gt; HTTP 524: Edge timeout after 100s (job needed 130s) -&gt; client loses result
  SUB-102 -&gt; HTTP 502: Upstream failure leaked to user: HTTP 401 Unauthorized (gateway-1 key expired)

=== 2. Architecture Layer (Outbox + Task Routing + Fallback + Breaker) ===
  POST /submissions (SUB-101) -&gt; HTTP 202 (QUEUED)
  POST /submissions (SUB-102) -&gt; HTTP 202 (QUEUED)
  [worker] SUB-101: gateway-quality-1 returned 401 -&gt; fallback
  [worker] SUB-101: GRADED via gateway-quality-2
  [worker] SUB-102: gateway-quality-1 returned 503 -&gt; fallback
  [worker] SUB-102: GRADED via gateway-quality-2
  Gateway network calls made: 3 (gateway-quality-1 skipped on 2nd job because breaker opened)
  SQLite submissions state: [{"id":"SUB-101","task_type":"deep-rubric-review","status":"GRADED","score":9},{"id":"SUB-102","task_type":"deep-rubric-review","status":"GRADED","score":9}]</div>

<p>Look closely at that line: <code>Gateway network calls made: 3</code> (not 4). On <code>SUB-101</code>, the worker called <code>gateway-quality-1</code> (call 1 → 401, tripped the breaker) and failed over to <code>gateway-quality-2</code> (call 2 → 200). On <code>SUB-102</code>, the breaker returned <code>503</code> locally without touching the dead gateway and went straight to <code>gateway-quality-2</code> (call 3 → 200). Notice that GoF Strategy was <em>not</em> wrong — it simply operates one level below architecture.</p>

<div class="note-ct"><p><strong>Real pattern on cuongthai.com:</strong> Every LLM call on <code>cuongthai.com</code> routes through one gateway with a <strong>task → model table</strong> (cheap model for background jobs, stronger model for user-facing text, swappable via environment variables without editing business code). It chains fallback gateways automatically in the same turn, opens a <strong>10-minute circuit breaker</strong> on 401/403 (probing every 30 seconds to self-heal), and moves long AI work off synchronous HTTP requests so Cloudflare’s ~100–125s timeout (524) never kills them. Even CT Work’s AI agent uses a <strong>lease + heartbeat</strong> scanned every 60 seconds so a crashed worker never leaves a task stuck forever. None of these decisions appear in a GoF class diagram — they live in software architecture.</p></div>

<h3>Experiment 2 — From a CRUD Class Diagram to an invariant-guarding DDD Aggregate (attacker angle &amp; Java 21)</h3>
<p>In SWD392, a class diagram often turns directly into an <strong>anemic domain model</strong> — plain data objects with public fields or getters/setters for every column, while business checks scatter across Express controllers or Spring services. Think of an anemic class as an <strong>unlocked lab closet with a whiteboard on the door</strong>: anyone walking past can erase the stock count and write any number. A <strong>DDD Aggregate</strong> (taught in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Lesson 7.2</a>) is a <strong>sealed cabinet with one counter window</strong>: every checkout must pass the clerk, who enforces the rules and logs an official receipt (Domain Event).</p>

<p><strong>Attacker / integrity angle:</strong> Never assume requests only come from your React frontend. An attacker (or a buggy client script using <code>curl</code>) sends <code>durationHours: -5</code> to bypass loan expiry, or fires two checkout requests when only 1 ESP32 kit remains. If validation only lived in one frontend form or one route handler while another service mutated <code>availableQty</code> directly, your database ends up with <code>availableQty = -1</code> and a negative-hour loan.</p>

<p>Run Demo 2 to see both models side by side:</p>
<pre><code class="language-bash">node chay/swarch-0-1-neu-da-hoc-swd392/02-swd-class-vs-ddd-aggregate.ts</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Value Object validates itself at creation; Aggregate enforces stock &amp; per-student limits</span>
function createLoanDuration(hours: number): LoanDuration {
  if (!Number.isInteger(hours) || hours &lt; 1 || hours &gt; 24) {
    throw new Error(&#96;Invalid LoanDuration: &#36;{hours}h (allowed: 1..24h)&#96;);
  }
  return Object.freeze({ hours });
}

<span class="tok-comment">// Inside EquipmentPoolAggregate.checkout(studentId, rawHours):</span>
const duration = createLoanDuration(rawHours);
if (this.availableQty &lt;= 0) {
  throw new Error(&#96;Invariant violated: &#36;{this.sku} is out of stock&#96;);
}
const current = this.activeByStudent.get(studentId) ?? 0;
if (current &gt;= EquipmentPoolAggregate.MAX_PER_STUDENT) {
  throw new Error(&#96;Invariant violated: &#36;{studentId} reached max &#36;{EquipmentPoolAggregate.MAX_PER_STUDENT} active loans&#96;);
}
this.availableQty -= 1;
this.activeByStudent.set(studentId, current + 1);
this.events.push({ type: 'EquipmentCheckedOut', sku: this.sku, studentId, hours: duration.hours, remaining: this.availableQty });</code></pre>

<div class="out">=== 1. Anemic CRUD Model (no invariant boundary) ===
  availableQty = -1 (CORRUPTED: negative stock!)
  loans = [{"studentId":"SE1801","sku":"ESP32-KIT-01","hours":4},{"studentId":"SE1802","sku":"ESP32-KIT-01","hours":-5}]

=== 2. DDD Aggregate + Value Object + Domain Event ===
  OK   checkout(SE1801, 4h) -&gt; remaining=0
  DENY checkout(SE1802, -5h) -&gt; Invalid LoanDuration: -5h (allowed: 1..24h)
  DENY checkout(SE1802, 3h) -&gt; Invariant violated: ESP32-KIT-01 is out of stock
  Domain events emitted: [{"type":"EquipmentCheckedOut","sku":"ESP32-KIT-01","studentId":"SE1801","hours":4,"remaining":0}]</div>

<p><strong>On the Spring Boot / Java 21 side:</strong> Java 21 makes the exact same upgrade from SWD392’s plain POJOs remarkably concise using <code>record</code> (immutable self-validating Value Object) and <code>sealed interface</code> (closed set of Domain Events). Run our pure JDK 21 single-file demo directly via JEP 330 (no separate <code>javac</code> step needed):</p>
<pre><code class="language-bash">java chay/swarch-0-1-neu-da-hoc-swd392/04-JavaBridgeDemo.java</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-0-1-neu-da-hoc-swd392/04-JavaBridgeDemo.java</span>
record LoanWindow(int hours) {
    LoanWindow {
        if (hours &lt; 1 || hours &gt; 24) {
            throw new IllegalArgumentException("LoanWindow must be 1..24 hours, got: " + hours);
        }
    }
}

sealed interface LabEvent permits EquipmentReserved {}
record EquipmentReserved(String sku, String studentId, int hours, int remaining) implements LabEvent {}</code></pre>

<div class="out">Reserved OK -&gt; events: [EquipmentReserved[sku=ESP32-KIT-01, studentId=SE1801, hours=4, remaining=0]]
Blocked bad Value Object -&gt; LoanWindow must be 1..24 hours, got: -2
Blocked invariant violation -&gt; Out of stock: ESP32-KIT-01</div>

<p>In a full Spring Boot project, your application service loads the aggregate inside <code>@Transactional</code>, calls <code>pool.reserve(...)</code>, saves it, and hands <code>pool.drainEvents()</code> to Spring’s <code>ApplicationEventPublisher</code> (with listeners annotated <code>@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)</code> — covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4</a>). <strong>Important concurrency boundary:</strong> the Aggregate closes <em>code-path bypasses</em> (no other controller or job can mutate stock around the rule), whereas blocking two <em>concurrent</em> requests racing on the last kit in a real database (where default <code>READ COMMITTED</code> lets both transactions read <code>available_qty = 1</code>) still requires optimistic locking (<code>@Version</code>) or an atomic conditional update (<code>WHERE available_qty &gt; 0</code>) — covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a>. <em>(This Spring wiring is illustrative only and not executed here — it requires Spring Boot; the exact domain invariant and event behavior ran above in Demo 4.)</em></p>

<h3>Experiment 3 — Boundaries on paper (SWD392) vs automated Fitness Functions in CI</h3>
<p>In SWD392, you draw clean boxes for layers and subsystems in your SDD report. By week 6 of a real project, a teammate rushing a deadline imports an internal table from another module because "it is faster than calling the public API". Static diagrams on Google Docs never fail a build when code violates them.</p>

<p>This course turns architectural boundaries into <strong>fitness functions</strong> — automated tests that run on every commit and fail CI the moment a forbidden dependency appears. Inspect the mini LabFlow folder inside <code>chay/swarch-0-1-neu-da-hoc-swd392/src/</code>:</p>
<ul>
<li><code>booking/domain/lab-booking.ts</code> — pure domain logic (no imports from outer layers or other modules; sibling imports inside <code>booking/domain/</code> remain allowed).</li>
<li><code>booking/application/book-lab.ts</code> — calls <code>equipment/public-api.ts</code> (legal).</li>
<li><code>equipment/internal/stock-table.ts</code> — private implementation detail of <code>equipment</code>.</li>
<li><code>booking/adapters/bad-shortcut.ts</code> — deliberately breaks the rule by importing <code>equipment/internal/stock-table.ts</code> so we can prove our scanner actually catches real violations!</li>
</ul>

<pre><code class="language-bash">node --test chay/swarch-0-1-neu-da-hoc-swd392/03-swd-layers-vs-fitness.test.ts</code></pre>

<div class="out">✔ booking/domain must not import adapters, application, or other modules (1.329333ms)
✔ booking/application must not import adapters and only touches equipment via public-api.ts (0.542083ms)
✔ fitness scanner catches cross-module internal shortcut in bad-shortcut.ts (1.322916ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 93.6375</div>

<p><strong>On the Spring Boot side (ArchUnit):</strong> the exact same boundary check is expressed declaratively with ArchUnit (taught in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>). <em>(This snippet is illustrative only and not executed here — it requires <code>com.tngtech.archunit:archunit-junit5</code>; the equivalent scanner ran above in Demo 3.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative ArchUnit rule for Spring Boot (not executed in this sandbox)</span>
@ArchTest
static final ArchRule booking_must_not_touch_equipment_internals =
    noClasses().that().resideInAPackage("..booking..")
        .should().dependOnClassesThat().resideInAPackage("..equipment.internal..");</code></pre>

<h3>Industry lessons (Shopify &amp; Segment), trade-offs, and a ready-to-use ADR-0003</h3>
<p>Real engineering teams learned the hard way that upgrading from basic class design does <strong>not</strong> mean jumping straight to microservices:</p>
<ul>
<li><strong>Shopify (“Deconstructing the Monolith”, 2019, official Shopify Engineering blog):</strong> Instead of ripping a large codebase into networked microservices, Shopify reorganized it into a <strong>Modular Monolith</strong> with strict component boundaries and automated dependency checks — gaining team autonomy and clarity without paying distributed-network tax.</li>
<li><strong>Segment (“Goodbye Microservices”, 2018, official Segment blog):</strong> Segment documented how splitting an event-ingestion pipeline into many separate services with shared libraries caused operational and testing overhead to snowball, leading the team to consolidate that pipeline back into a single deployable service.</li>
</ul>

<p><strong>Trade-offs — when to upgrade beyond SWD392, and when NOT to:</strong></p>
<ul>
<li><strong>What you gain</strong> by adding Clean/Hexagonal boundaries, DDD Aggregates, Outbox, and Fitness Functions: high testability without spinning up databases, protected business invariants, resilience against upstream timeouts/outages, and codebases that stay readable across semesters or teams.</li>
<li><strong>What you pay:</strong> more files, explicit mapping between domain models and ORM/database records, eventual consistency in the UI for async workflows, and team onboarding time to learn the vocabulary.</li>
<li><strong>When NOT to use heavy DDD/Hexagonal/Event-Driven:</strong> a simple CRUD admin panel with five forms, a two-week prototype, or a throwaway script. In those cases, a clean 3-layer architecture straight out of SWD392 is the smarter architectural choice — and writing a 10-line ADR saying <em>why</em> you kept it simple is still great architecture!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Splitting a four-student capstone into four microservices + Kafka + six-layer Clean Architecture in week 1 because SWD392 Chapter 7 mentioned them.</strong> Network serialization, Docker networking, distributed debugging, and cross-service transactions eat half your semester before a single core feature works. Start with a <strong>Modular Monolith</strong> (clear folders + fitness tests + local Outbox), and extract a service only when a concrete driver — like independent scaling or long-running AI workers — justifies the operational cost.</p></div>

<p>Below is a complete <strong>ADR-0003</strong> template for LabFlow AI (continuing <code>ADR-0001</code> from <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Start here 1/2</a> and <code>ADR-0002</code> from <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Start here 2/2</a>) that you can copy into <code>docs/adr/0003-modular-monolith-after-swd392.md</code> for your own SWP391/SEP490 repo:</p>
<pre><code class="language-text"># ADR-0003: Keep LabFlow as a Modular Monolith + Local Outbox instead of splitting into 4 microservices

- Status: Accepted
- Date: 2026-12-01
- Deciders: LabFlow Capstone Team (4 students, 1 VPS with 6 GB RAM)

## Context
After finishing SWD392 design, LabFlow has four clear areas: Room Booking, Equipment Lending,
IoT Telemetry, and AI Report Grading. AI grading can run over 125s (risking Cloudflare 524),
and equipment lending must never allow negative stock.

## Options Considered
1. Plain 3-layer CRUD monolith (SWD392 default) — fast start, but modules quickly cross-import
   internal tables and long AI calls time out behind Cloudflare.
2. Four separate microservices + Kafka — independent deploys, but too heavy for 4 students and
   a single 6 GB VPS; slows feature delivery and complicates local debugging.
3. Modular Monolith (Hexagonal core + DDD Aggregates + SQLite/Postgres Outbox + async AI worker
   + automated fitness tests in CI).

## Decision
Choose Option 3. Keep Booking and Equipment as strict in-process modules guarded by CI import
tests; protect stock invariants inside EquipmentPool Aggregate; decouple AI grading through a
transactional Outbox table processed by an async worker with gateway fallback + circuit breaker.

## Consequences &amp; Trade-offs
+ Zero network latency between Booking and Equipment; single database transaction for Outbox.
+ Simple deployment on one VPS; clear seam to extract AI worker or Equipment later if load grows.
- Team must respect module public APIs and write mapping code between domain and Prisma/JPA.
- UI must display "QUEUED / GRADING" status instead of waiting synchronously for AI scores.

## Verification
CI runs 'node --test' (or ArchUnit in Spring Boot) on every PR to block cross-module internal
imports and verify Aggregate invariant tests stay green.</code></pre>

<p>Here is how the rest of this course builds step by step on your SWD392 foundation:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ch.1–2</span><span class="lz-t">Decisions, C4 &amp; ADRs</span><span class="lz-d">Turn SWD392’s UML &amp; quality attributes into measurable scenarios, C4 diagrams-as-code, arc42, and ADRs.</span></div>
<div class="lz-step"><span class="lz-k">Ch.3–5</span><span class="lz-t">Styles &amp; Hexagonal</span><span class="lz-d">Upgrade Gomaa Ch.12–18 &amp; SOLID into Modular Monolith, distributed style selection, Hexagonal core, and ArchUnit.</span></div>
<div class="lz-step"><span class="lz-k">Ch.6–7</span><span class="lz-t">Deep DDD</span><span class="lz-d">Expand SWD392 7.2 into EventStorming, Context Maps, Value Objects, Aggregates, and Domain Events.</span></div>
<div class="lz-step"><span class="lz-k">Ch.8–14</span><span class="lz-t">Events, ATAM &amp; Capstone</span><span class="lz-d">Master Event-Driven, Saga/Outbox/CQRS, Strangler Fig, lightweight ATAM, Team Topologies, and LabFlow AI end to end.</span></div>
</div>

<p>Next up: <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Lesson 0.2</a> maps ownership between this course and <a href="/courses/system-design">System Design</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, and <a href="/courses/kafka">Apache Kafka</a>. For hands-on coding companions already published on this site, pair this course with <a href="/courses/nodejs">Node.js</a>, <a href="/courses/spring-boot">Spring Boot</a>, <a href="/courses/api-design">API Design</a>, <a href="/courses/doc-code-cu-va-refactor">Legacy Code &amp; Refactoring</a>, and <a href="/courses/testing">Testing</a>.</p>

<h3>How companies actually do this</h3>
<ul>
<li><strong>Selective diagrams, living in Git:</strong> Few production teams maintain all 14 UML diagram types. Most keep C4 Context/Container diagrams next to code, draw a Sequence diagram only for tricky cross-service flows, use a Statechart for money/booking lifecycles, and record every major choice in short ADRs.</li>
<li><strong>GoF hides inside your framework:</strong> You rarely write textbook GoF factories by hand in Express, NestJS, or Spring Boot — Express middleware <em>is</em> Chain of Responsibility, Node’s <code>EventEmitter</code> <em>is</em> Observer, and Spring’s DI container implements Factory and Proxy under the hood. Reading production code means recognizing the intent behind framework features.</li>
<li><strong>Automated guardrails replace manual policing:</strong> Senior engineers do not rely on remembering module boundaries during PR reviews; they put import-rule tests (<code>node:test</code>, ESLint boundary rules, ArchUnit, Spring Modulith) right in CI so violations fail before a human ever reviews the PR.</li>
<li><strong>In outsourcing projects (like FPT Software ODCs):</strong> When a client hands over an old SDD/UML document, strong teams immediately ask for the missing <em>quality attribute scenarios</em> (peak traffic, timeout budgets, audit rules, deployment windows) before committing to an implementation architecture.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT]</strong> <em>“You took SWD392 — what is the practical difference between a GoF Design Pattern and an Architectural Pattern? Give one example from a project.”</em><br>
<strong>Model answer:</strong> GoF patterns solve local, class-level design problems inside a single process (like using Strategy to swap pricing rules without touching callers). Architectural patterns govern high-level structure, boundaries, data ownership, and runtime qualities across modules or processes (like using a Modular Monolith plus Transactional Outbox so long AI jobs don’t hit a 100s gateway timeout).<br>
<strong>Follow-up “why”:</strong> <em>“Can a codebase follow GoF and SOLID perfectly yet still fail in production?”</em> → Yes, if it chooses synchronous calls over unreliable links, shares mutable tables across modules, or ignores concurrency and timeouts.<br>
<strong>Common mistake:</strong> Listing Singleton/Observer definitions without connecting scope (class vs system) or runtime consequences.</li>

<li><strong>[Fresher / 1 yr]</strong> <em>“Your Node.js/Spring API uses SOLID and Repository Pattern cleanly, yet users still hit 524 timeouts on heavy reports and inventory occasionally drops below zero. Why didn’t SOLID prevent those?”</em><br>
<strong>Model answer:</strong> SOLID improves code maintainability and substitutability, not runtime reliability or concurrency invariants. Fixing 524 timeouts requires an architectural switch to asynchronous processing (<code>202 Accepted</code> + outbox/queue + polling/stream). Fixing negative stock requires enclosing state transitions inside an Aggregate boundary plus database-level concurrency control (optimistic locking or atomic conditional update).<br>
<strong>Follow-up “why”:</strong> <em>“Why not just put an <code>if (qty &gt; 0)</code> check in the Express controller?”</em> → Controllers are easy to bypass from another route/worker, and two concurrent requests can both read <code>qty = 1</code> before either writes.<br>
<strong>Common mistake:</strong> Claiming “we just need to add more interfaces or refactor the controller.”</li>

<li><strong>[1–2 yrs]</strong> <em>“A new backend engineer joins your team. You have 15 minutes to explain the system architecture. Do you hand them a 10-page UML class diagram, or something else? Why?”</em><br>
<strong>Model answer:</strong> Start with a C4 Context and Container diagram to show users, deployable apps, databases, and external gateways; pair it with the top 3–5 ADRs explaining <em>why</em> key trade-offs were made, and use a single Sequence or Statechart diagram only for the most critical business flow. Class diagrams go stale too fast and drown newcomers in low-level noise.<br>
<strong>Follow-up “why”:</strong> <em>“When IS a UML diagram still worth drawing?”</em> → Statecharts for complex order/payment/booking lifecycles and Sequence diagrams when debugging race conditions or multi-service protocols.<br>
<strong>Common mistake:</strong> Saying “UML is completely useless now” (dismissive) or “always read the entire class diagram first” (impractical).</li>

<li><strong>[3+ yrs / Senior]</strong> <em>“Your team owns an 80k-LOC layered monolith (classic SWD392 style) where modules freely import each other’s repositories. Would you rewrite it into microservices right now, and how do you stop the new structure from rotting again?”</em><br>
<strong>Model answer:</strong> Do not jump straight to microservices — splitting tangled code over a network just builds a distributed monolith. First untangle into a <strong>Modular Monolith</strong> with explicit public APIs per business domain (like Shopify did), add automated fitness functions in CI (<code>node:test</code> import checks or ArchUnit/Spring Modulith) to block new cross-module shortcuts on day one, and only extract a separate service later if a clear scaling, team-autonomy, or isolation driver appears.<br>
<strong>Follow-up “why”:</strong> <em>“What if there are already 200 existing violations — won’t CI turn permanently red?”</em> → Freeze existing violations in a baseline/allowlist so CI blocks <em>any new violation</em> while paying old ones down incrementally.<br>
<strong>Common mistake:</strong> Proposing a “big-bang rewrite into 10 microservices” without measuring team size, operational maturity, or boundary cleanliness.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/swarch-0-1-neu-da-hoc-swd392/01-gof-vs-architecture.ts</code>. Add a third job <code>{ submissionId: 'SUB-103', taskType: 'syntax-check', estimatedSeconds: 5 }</code> to the <code>jobs</code> array, then re-run to verify it routes to <code>gateway-fast-1</code> without changing any business logic.</li>
<li>Run <code>node chay/swarch-0-1-neu-da-hoc-swd392/02-swd-class-vs-ddd-aggregate.ts</code>. Change initial stock of <code>EquipmentPoolAggregate</code> from <code>1</code> to <code>5</code> and add 2 more checkout attempts for student <code>SE1801</code> (3 total, since one already exists in <code>attempts</code>) to observe the <code>MAX_PER_STUDENT = 2</code> invariant rejecting the third checkout.</li>
<li>Run <code>node --test chay/swarch-0-1-neu-da-hoc-swd392/03-swd-layers-vs-fitness.test.ts</code>. Next, edit <code>chay/swarch-0-1-neu-da-hoc-swd392/src/booking/application/book-lab.ts</code> to import <code>rawStockRows</code> from <code>../../equipment/internal/stock-table.ts</code>, re-run the test to watch test #2 turn red immediately, then revert your change so all 3 tests pass again.</li>
<li>(Optional if you have JDK 21) Run <code>java chay/swarch-0-1-neu-da-hoc-swd392/04-JavaBridgeDemo.java</code> (direct single-file launch via JEP 330) and compare <code>record LoanWindow</code> + <code>sealed interface LabEvent</code> with the TypeScript version. Copy the <code>ADR-0003</code> template above into your own project’s <code>docs/adr/</code> folder and adapt the <em>Context</em> and <em>Options</em> to your chosen capstone topic.</li>
</ol>
<p><strong>Done when:</strong> Demo 1 prints <code>GRADED via gateway-fast-1</code> for <code>SUB-103</code>; Demo 2 prints <code>DENY ... reached max 2 active loans</code>; Demo 3 fails when you add the forbidden internal import and returns to <code>pass 3 / fail 0</code> once reverted; and your repo contains an adapted <code>ADR-0003</code> file.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">COMET</span><span class="v">Hassan Gomaa’s use-case-driven design method taught in SWD392, moving from requirements to analysis to UML architecture.</span></div>
<div class="kv"><span class="k">4+1 View Model</span><span class="v">Philippe Kruchten’s (1995) framework organizing architecture into Logical, Process, Development, and Physical views tied together by Scenarios.</span></div>
<div class="kv"><span class="k">Anemic Domain Model</span><span class="v">Classes that hold only data fields and getters/setters while business rules leak into controllers and services, making invariants easy to bypass.</span></div>
<div class="kv"><span class="k">Invariant</span><span class="v">A business rule that must remain true after every valid operation (for example, equipment stock can never be negative).</span></div>
<div class="kv"><span class="k">Value Object</span><span class="v">An immutable object defined by its value rather than an ID that validates itself upon creation (such as <code>LoanDuration</code> or <code>LoanWindow</code>).</span></div>
<div class="kv"><span class="k">Circuit Breaker</span><span class="v">A resilience mechanism that stops calling a failing upstream gateway for a cooldown window and fails over immediately.</span></div>
<div class="kv"><span class="k">Transactional Outbox</span><span class="v">Storing an outgoing event row in the same database transaction as the business write so background workers never miss events on crash.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>SWD392 gives you the essential floor-1 and floor-2 toolkit: UML, Kruchten’s 4+1 views, COMET, Gomaa’s classic styles (Ch.12–18) and quality attributes (Ch.20), GoF’s 23 patterns, SOLID, and a first peek at modern architecture.</li>
<li>This course builds floors 3 and 4 on top: measurable quality scenarios, explicit trade-offs, C4/arc42/ADRs, Modular Monolith vs distributed styles, runnable Hexagonal &amp; DDD, Event-Driven/Saga/Outbox/CQRS, ATAM, and CI fitness functions.</li>
<li>GoF patterns and SOLID operate inside a single process; they cannot by themselves prevent edge timeouts (Cloudflare 524), upstream auth failures, or cross-module architectural rot.</li>
<li>Moving from anemic CRUD classes to Value Objects + Aggregates closes invariant loopholes at the domain door — in both TypeScript/Node.js and Java 21/Spring Boot.</li>
<li>Paper diagrams do not enforce boundaries; automated fitness functions (<code>node:test</code> or ArchUnit) fail CI the instant a forbidden import is committed.</li>
<li>Architecture is always about trade-offs: as Shopify and Segment showed, a well-bounded Modular Monolith with clear ADRs often beats premature microservices.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture (Simon Brown)</span><span class="lc-sub">Official reference for the four zoom levels (Context, Container, Component, Code) that complement UML in modern teams.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Templates, tooling, and community practices for recording why architectural trade-offs were chosen right inside Git.</span></span>
</a>
<a class="link-card" href="https://alistair.cockburn.us/hexagonal-architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">⬡</span>
  <span class="lc-body"><span class="lc-title">Hexagonal Architecture (Ports and Adapters) — Alistair Cockburn</span><span class="lc-sub">Original article explaining why isolating business logic behind ports makes frameworks and databases replaceable.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Automated Architecture Tests for Java</span><span class="lc-sub">Official documentation for turning package and layer rules into executable JUnit fitness functions in Spring Boot.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Pattern: Transactional Outbox — Chris Richardson</span><span class="lc-sub">How to update business tables and publish events reliably inside one local database transaction.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Real-world case study of enforcing strong module boundaries inside a Modular Monolith instead of rushing into microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices: From 100s of problem children to a superstar — Segment (2018)</span><span class="lc-sub">First-hand engineering post on the operational trade-offs of premature service splitting and consolidating back.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Cầu nối từ SWD392</span>
<h2>SWD392 cho bạn ngôn ngữ bản vẽ; khoá này dạy bạn ra quyết định, kiểm chứng và bảo vệ kiến trúc</h2>
<p class="lead">Học xong <strong>SWD392</strong> (Software Architecture and Design — Kiến trúc và Thiết kế phần mềm) giống như vừa thi đậu bằng lái trong sa hình: bạn đọc thuộc biển báo (UML), nắm quy trình chuẩn (COMET), thuộc 23 bài thao tác mẫu (GoF) và nhớ luật an toàn (SOLID). Khoá này đưa bạn ra cao tốc đông xe giữa trời mưa — nơi bạn phải tự chọn tuyến đường dưới các ràng buộc xung đột (đánh đổi), gắn cảm biến giữ làn tự động trong CI (fitness function — hàm kiểm chuẩn kiến trúc), chia lãnh thổ nghiệp vụ lớn cho gọn (DDD), và xử lý trơn tru khi một cây cầu hay cổng dịch vụ gãy giữa đường (hướng sự kiện, outbox và saga).</p>

<div class="callout ok"><p>↪ Đã học ở môn Academy SWD392 (<a href="/courses/software-architecture-and-design">Software Architecture and Design</a>): <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">1.2 — Các sơ đồ UML bạn phải đọc &amp; vẽ</a> đã dạy 4 sơ đồ cốt lõi, quan hệ lớp và bội số; <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">3.2 — Quality attributes &amp; đánh đổi</a> đã giới thiệu các thuộc tính phi chức năng; <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-1-creational">4.1 — Pattern là gì? Nhóm creational</a> đã dạy cấu trúc GoF và nhóm khởi tạo; và <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">7.2 — Kiến trúc hiện đại</a> đã mở đầu Clean Architecture, DDD và microservices. Bài này <strong>không giảng lại</strong> các kiến thức nền đó — ta gom toàn bộ SWD392 vào đúng một trang đối chiếu, rồi chạy thật các thí nghiệm bằng Node.js và Java 21 để bạn thấy tận mắt khoá này đi sâu thêm chỗ nào.</p></div>

<h3>Toàn bộ SWD392 trên một trang: 5 trụ cột bạn đã có sẵn</h3>
<p>Dù bạn mới học SWD392 kỳ trước hay đi thẳng vào khoá này, hãy xem 5 trụ cột dưới đây là bộ vốn từ vựng nền tảng. Nếu mục nào còn mơ hồ, bạn bấm thẳng link ôn lại bên <a href="/courses/software-architecture-and-design">/courses/software-architecture-and-design</a> — còn trong khoá này, tới chương nào ta vẫn giải thích lại khái niệm cần dùng từ gốc để bạn học độc lập không bị hổng.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ký pháp UML &amp; mô hình 4+1 góc nhìn (Kruchten, 1995)</div><div class="lz-nsub">Hệ sơ đồ chuẩn cho cấu trúc và hành vi (use case, class, sequence, statechart, deployment), sắp xếp thành 4 góc nhìn Logic · Tiến trình · Phát triển · Vật lý xoay quanh các Kịch bản (+1). Ôn lại: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd2-1">SWD392 1.A</a> và <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-1-2-uml">1.2</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phương pháp COMET (Hassan Gomaa)</div><div class="lz-nsub">Quy trình thiết kế dẫn dắt bởi use case: từ mô hình yêu cầu → mô hình phân tích (lớp thực thể, biên, điều khiển) → thiết kế kiến trúc và hệ con. Ôn lại: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd6-1">SWD392 1.H</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Các chương kiến trúc của Gomaa (Ch.12–18) &amp; Thuộc tính chất lượng (Ch.20)</div><div class="lz-nsub">Phần nền gồm tổng quan kiến trúc phần mềm (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd16-1">Ch.12</a>) và thiết kế hệ con / subsystem (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd17-1">Ch.13</a>), đi cùng 5 họ kiến trúc kinh điển ở Ch.14–18 — hướng đối tượng (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd18-1">Ch.14</a>), client/server (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd19-1">Ch.15</a>), hướng dịch vụ SOA (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd21-1">Ch.16</a>), dựa trên thành phần component (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd23-1">Ch.17</a>), và đồng thời &amp; thời gian thực (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd25-1">Ch.18</a>) — đánh giá qua thuộc tính chất lượng (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd8-1">Ch.20</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bộ 23 mẫu thiết kế GoF (Gang of Four, 1994)</div><div class="lz-nsub">Lời giải tái dùng ở cấp lớp chia thành 3 nhóm: Creational (khởi tạo đối tượng), Structural (ghép cấu trúc) và Behavioral (phối hợp hành vi). Ôn lại: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-1-creational">SWD392 4.1</a> và <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-4-2-structural-behavioral">4.2</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">SOLID &amp; phần mở đầu kiến trúc hiện đại ở Chương 7</div><div class="lz-nsub">Năm nguyên tắc thiết kế hướng đối tượng (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-1-solid">SWD392 7.1</a>) cộng phần giới thiệu tổng quan về Clean/Hexagonal Architecture, từ khoá DDD và quy tắc monolith-first (<a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2</a>).</div></div></div>
</div>

<p>Tóm nhanh một câu cho người chưa học các chương kiến trúc của Gomaa (Ch.12–18): <strong>kiến trúc hướng đối tượng (Ch.14)</strong> giấu dữ liệu bên trong lớp sau các hàm công khai; <strong>client/server (Ch.15)</strong> tách bên gửi yêu cầu với máy chủ dùng chung; <strong>SOA — Service-Oriented Architecture (Ch.16)</strong> phơi các dịch vụ nghiệp vụ cỡ lớn qua hợp đồng và trung gian (broker); <strong>component-based (Ch.17)</strong> ghép các thành phần thay thế được qua cổng cung cấp và cổng yêu cầu; còn <strong>đồng thời &amp; thời gian thực (Ch.18)</strong> lập lịch nhiều tác vụ song song với ràng buộc thời gian chặt. Cả năm ý tưởng đó vẫn sống nguyên trong hệ backend hiện đại — chỉ khoác áo công cụ mới như module TypeScript, API HTTP/gRPC, message broker và hàng đợi worker.</p>

<h3>Bảng đối chiếu: SWD392 dừng ở đâu → Khoá này đi sâu thêm gì?</h3>
<p>Hãy tưởng tượng nghề thiết kế phần mềm như một toà nhà bốn tầng. SWD392 xây chắc tầng 1 và tầng 2, rồi dẫn bạn dạo 5 phút lên xem tầng 3. Khoá này rèn bạn làm việc thật hằng ngày ở tầng 3 và tầng 4 — đúng nơi những quyết định sai sẽ đốt nhiều tiền và thời gian nhất.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Quyết định &amp; Tiến hoá</span><span class="lz-v">Ma trận đánh đổi, ADR (Architecture Decision Record — bản ghi quyết định kiến trúc), choreography vs orchestration (tự phản ứng sự kiện vs điều phối trung tâm), saga &amp; outbox, ATAM rút gọn, fitness function tự động trong CI, định luật Conway &amp; Team Topologies (khoá này Ch.1, 2, 8–14).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Ranh giới &amp; Miền nghiệp vụ</span><span class="lz-v">Mô hình C4 &amp; sơ đồ dạng code, Modular Monolith vs phong cách phân tán, cài thật Hexagonal/Clean, DDD chiến lược &amp; chiến thuật (EventStorming, Context Map, Aggregate, Domain Event) (khoá này Ch.2–7).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Thiết kế lớp &amp; module</span><span class="lz-v">GoF 23 mẫu thiết kế, nguyên tắc SOLID, coupling/cohesion, che giấu thông tin — <strong>phần mạnh nhất của SWD392</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Ngôn ngữ bản vẽ</span><span class="lz-v">Sơ đồ UML, quy trình COMET, 4+1 góc nhìn, danh mục phong cách cổ điển của Gomaa — <strong>nền nhập môn của SWD392</strong>.</span></div>
</div>

<table>
<thead>
<tr><th>Mảng kiến thức</th><th>SWD392 dạy tới đâu</th><th>Khoá này đi sâu thêm gì (có mã chạy thật)</th></tr>
</thead>
<tbody>
<tr><td>Sơ đồ &amp; tài liệu</td><td>Sơ đồ UML (use case, class, sequence, statechart), COMET, 4+1 góc nhìn, báo cáo SDD học thuật.</td><td><strong>Mô hình C4</strong> (4 mức phóng to), sơ đồ dạng code (Structurizr DSL), mẫu <strong>arc42</strong> &amp; chuẩn ISO/IEC/IEEE 42010, vòng đời <strong>ADR</strong> đầy đủ và <strong>RFC</strong> mà đồng đội thật sự đọc (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Ch.2</a>).</td></tr>
<tr><td>Thuộc tính chất lượng</td><td>Gomaa Ch.20: tên gọi và định nghĩa hiệu năng, bảo mật, dễ bảo trì…</td><td>Rút đặc tính ngầm từ yêu cầu, chọn tối đa 3 đặc tính chủ đạo, viết <strong>kịch bản thuộc tính chất lượng đo được</strong>, và chạy <strong>ATAM rút gọn</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">1.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">1.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-2-atam-rut-gon">11.2</a>).</td></tr>
<tr><td>Phong cách nguyên khối</td><td>Gomaa Ch.12–14 &amp; <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">3.1</a>: tổng quan phân tầng (layered), MVC, pipe-and-filter và hướng đối tượng (object-oriented).</td><td>Tầng đóng/tầng mở, tránh anti-pattern <em>hố sụt (sinkhole)</em>, <strong>Modular Monolith</strong> (nguyên khối theo module có ranh giới cưỡng chế), Microkernel (lõi nhỏ + plug-in mở rộng) và Pipeline (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Ch.3</a>).</td></tr>
<tr><td>Phong cách phân tán</td><td>Gomaa Ch.15–18: khái niệm Client/Server, SOA (SOAP/broker), Component, thời gian thực.</td><td><strong>Service-Based</strong> so với SOA, cái giá vận hành thật của <strong>Microservices</strong>, Event-Driven kiểu broker vs mediator, Space-Based (lưới dữ liệu trên RAM) &amp; Serverless, bảng chấm sao &amp; architectural quantum (đơn vị triển khai độc lập nhỏ nhất) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Ch.4</a>).</td></tr>
<tr><td>GoF 23 &amp; SOLID</td><td>23 mẫu ở cấp lớp + 5 nguyên tắc SOLID cho mã hướng đối tượng sạch.</td><td>Giữ lõi nghiệp vụ độc lập khỏi framework bằng <strong>Hexagonal / Clean / Onion</strong> chạy thật (TypeScript &amp; Spring Boot), cộng <strong>kiểm ranh giới tự động</strong> (<code>node:test</code> &amp; ArchUnit) để kiến trúc không mục ruỗng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Ch.5</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">11.3</a>).</td></tr>
<tr><td>DDD (Thiết kế dẫn dắt bởi miền)</td><td>Giới thiệu một trang ở SWD392 7.2: nêu tên Ubiquitous Language, Bounded Context, Aggregate.</td><td>Trọn bộ <strong>DDD chiến lược</strong> gồm Subdomain (miền con), Context Map, Anti-Corruption Layer, EventStorming và <strong>DDD chiến thuật</strong> gồm Value Object, luật Aggregate của Vernon, Domain Event, chữa mô hình thiếu máu (<a href="/courses/software-architecture/learn?lessonSlug=swarch-6-1-ngon-ngu-chung">Ch.6</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Ch.7</a>).</td></tr>
<tr><td>Hướng sự kiện &amp; tích hợp</td><td>Nhắc tên Event-Driven trong danh sách kiểu kiến trúc.</td><td><strong>Bốn nghĩa của Event-Driven</strong> (Fowler, 2017), choreography vs orchestration (tự phản ứng sự kiện vs điều phối trung tâm), <strong>Saga</strong> có bù trừ, <strong>Transactional Outbox &amp; Inbox</strong>, <strong>CQRS</strong>, Event Sourcing (lưu chuỗi sự kiện thay vì chỉ trạng thái cuối), Strangler Fig và kiểm thử hợp đồng Pact (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Ch.8</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-10-5-contract-test">Ch.10</a>).</td></tr>
</tbody>
</table>

<p><strong>Nếu… thì sao?</strong> Thử đặt tình huống đồ án nhóm SWP391 hoặc SEP490: nhóm bạn nộp bản SDD dày 40 trang vẽ đủ class diagram và sequence diagram, dùng GoF Strategy và Factory rất gọn, chạy demo mọi tính năng đều ra màn hình. Tới hôm bảo vệ, giảng viên hỏi: <em>"API chấm bài AI của em chạy mất 2 phút khi 20 sinh viên nộp cùng lúc — đi qua Cloudflare chuyện gì xảy ra? Vì sao em gom tồn kho thiết bị vào chung transaction đặt phòng, và lấy gì đảm bảo tuần sau đồng đội không gọi tắt vượt tầng service?"</em> Không một sơ đồ UML nào trả lời nổi các câu đó. Quyết định kiến trúc có lý do, phân tích đánh đổi và bài kiểm tự động mới trả lời được.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thuộc lòng 23 mẫu GoF và vẽ đủ 4 loại sơ đồ UML KHÔNG đồng nghĩa với biết kiến trúc phần mềm.</strong> Mẫu GoF giải quyết bài toán <em>cục bộ, trong cùng một tiến trình</em> (đổi thuật toán, bọc đối tượng, giảm <code>if/else</code>). Chúng không hề trả lời chuyện timeout qua mạng, lỗi một nửa giữa hai cơ sở dữ liệu, ranh giới sở hữu giữa các đội, hay cách nâng cấp hệ đang chạy mà không sập. Hãy xem GoF và SOLID như nghề mộc nội thất — rất cần để từng căn phòng gọn đẹp, nhưng vô lực nếu cột chịu lực và đường ống nước của cả toà nhà đặt sai chỗ.</p></div>

<h3>Thí nghiệm 1 — GoF Strategy sạch đẹp vẫn sập trước thực tế nếu thiếu lớp kiến trúc</h3>
<p>Ta chứng minh ngay ranh giới giữa <strong>thiết kế cấp lớp (SWD392)</strong> và <strong>kiến trúc hệ thống (khoá này)</strong> bằng chương trình chạy thật trên bài toán của LabFlow AI: chấm bài thực hành sinh viên bằng LLM. Một sinh viên vừa học xong SWD392 áp dụng GoF <strong>Strategy</strong> (mẫu chiến lược) + chữ D trong SOLID để thay được model AI — sơ đồ lớp sạch bóng. Nhưng khi đẩy lên chạy thật, hai ràng buộc vận hành lập tức đập vào mặt:</p>
<ul>
<li>Trên <code>cuongthai.com</code>, Cloudflare cắt mọi HTTP request chạy lâu hơn khoảng <strong>100–125 giây</strong> bằng lỗi <code>524</code>. Nếu chạy chấm rubric AI nặng ngay trong request đồng bộ, kết nối đứt giữa chừng và sinh viên mất kết quả.</li>
<li>Nếu cổng LLM chính trả lỗi <code>401 Unauthorized</code> (hết hạn khoá), Strategy gọi đồng bộ sẽ ném thẳng lỗi <code>502</code> ra màn hình người dùng — và mọi request tiếp theo lại tiếp tục đâm đầu vào đúng cổng đang chết đó.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">SWD392 đồng bộ</span><span class="lz-t">HTTP → GoF Strategy</span><span class="lz-d">Client giữ kết nối HTTP chờ LLM chạy xong. Quá 125 giây → Cloudflare 524; cổng 401 → người dùng dính lỗi 502.</span></div>
<div class="lz-step"><span class="lz-k">Kiến trúc bước 1</span><span class="lz-t">202 + Outbox SQLite</span><span class="lz-d">API chỉ ghi bài nộp và một dòng outbox trong CÙNG một giao dịch CSDL, rồi trả ngay <code>202 Accepted</code>.</span></div>
<div class="lz-step"><span class="lz-k">Kiến trúc bước 2</span><span class="lz-t">Bảng Việc → Model</span><span class="lz-d">Worker nền chọn chuỗi cổng theo loại việc (<code>syntax-check</code> vs <code>deep-rubric-review</code>) từ cấu hình, không gắn cứng trong module.</span></div>
<div class="lz-step"><span class="lz-k">Kiến trúc bước 3</span><span class="lz-t">Dự phòng + Cầu dao</span><span class="lz-d">Gặp 401 ở cổng 1, cầu dao mở 600 giây (10 phút) và tự nhảy sang cổng 2 trong cùng lượt; bài nộp thứ 2 bỏ qua cổng 1 ngay lập tức.</span></div>
</div>

<p>Chạy thử Demo 1 trên máy bạn (dùng sẵn <code>node:sqlite</code> trong Node, không cần cài thêm gói; nếu dùng Node 22 bản cũ hơn <code>22.18</code> thì thêm cờ <code>--experimental-strip-types</code>):</p>
<pre><code class="language-bash">node chay/swarch-0-1-neu-da-hoc-swd392/01-gof-vs-architecture.ts</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-0-1-neu-da-hoc-swd392/01-gof-vs-architecture.ts</code> (bản đầy đủ nằm sẵn trong thư mục <code>chay/</code>):</p>
<pre><code class="language-typescript"><span class="tok-comment">// Bang "viec -> model" (tach khoi code nghiep vu, doi bang bien moi truong)</span>
const MODEL_BY_TASK: Record&lt;GradeInput['taskType'], string[]&gt; = {
  'syntax-check': ['gateway-fast-1', 'gateway-fast-2'],
  'deep-rubric-review': ['gateway-quality-1', 'gateway-quality-2'],
};

function acceptSubmissionAsync(input: GradeInput) {
  db.exec('BEGIN');
  try {
    db.prepare('INSERT INTO submissions (id, task_type, status) VALUES (?, ?, ?)').run(
      input.submissionId, input.taskType, 'QUEUED',
    );
    db.prepare('INSERT INTO outbox_events (submission_id, task_type) VALUES (?, ?)').run(
      input.submissionId, input.taskType,
    );
    db.exec('COMMIT');
  } catch (err) { db.exec('ROLLBACK'); throw err; }
  return { httpStatus: 202, status: 'QUEUED', submissionId: input.submissionId };
}</code></pre>

<p>Output chạy thật (đo trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn thời gian có thể khác, còn luồng kết quả giống hệt; bản mô phỏng đặt giới hạn biên là 100 giây, còn mặc định của Cloudflare hiện nay là 125 giây):</p>
<div class="out">=== 1. SWD392 GoF Strategy ONLY (sync HTTP) ===
  SUB-101 -&gt; HTTP 524: Edge timeout after 100s (job needed 130s) -&gt; client loses result
  SUB-102 -&gt; HTTP 502: Upstream failure leaked to user: HTTP 401 Unauthorized (gateway-1 key expired)

=== 2. Architecture Layer (Outbox + Task Routing + Fallback + Breaker) ===
  POST /submissions (SUB-101) -&gt; HTTP 202 (QUEUED)
  POST /submissions (SUB-102) -&gt; HTTP 202 (QUEUED)
  [worker] SUB-101: gateway-quality-1 returned 401 -&gt; fallback
  [worker] SUB-101: GRADED via gateway-quality-2
  [worker] SUB-102: gateway-quality-1 returned 503 -&gt; fallback
  [worker] SUB-102: GRADED via gateway-quality-2
  Gateway network calls made: 3 (gateway-quality-1 skipped on 2nd job because breaker opened)
  SQLite submissions state: [{"id":"SUB-101","task_type":"deep-rubric-review","status":"GRADED","score":9},{"id":"SUB-102","task_type":"deep-rubric-review","status":"GRADED","score":9}]</div>

<p>Để ý đúng dòng <code>Gateway network calls made: 3</code> (chứ không phải 4): ở <code>SUB-101</code>, worker gọi <code>gateway-quality-1</code> (lượt 1 → 401, lập tức bật cầu dao) rồi chuyển sang <code>gateway-quality-2</code> (lượt 2 → 200). Tới <code>SUB-102</code>, cầu dao trả <code>503</code> ngay tại chỗ không tốn thêm cuộc gọi mạng nào tới cổng chết, mà đi thẳng sang <code>gateway-quality-2</code> (lượt 3 → 200). Mẫu GoF Strategy không hề sai — nó chỉ đứng thấp hơn một tầng so với quyết định kiến trúc.</p>

<div class="note-ct"><p><strong>Chuyện thật trên cuongthai.com:</strong> Toàn bộ lời gọi LLM trên <code>cuongthai.com</code> đi qua một cổng chung với bảng <strong>model phân theo VIỆC</strong> (việc chạy nền dùng model rẻ, việc người dùng đọc từng chữ dùng model tốt hơn, đổi bằng biến môi trường không đụng mã nghiệp vụ). Cổng có chuỗi dự phòng tự nhảy trong cùng lượt, có <strong>cầu dao nghỉ 10 phút</strong> khi dính 401/403 (cứ 30 giây dò một lần để tự hồi phục), và tách tác vụ AI lâu khỏi HTTP đồng bộ để tránh ngưỡng cắt ~100–125 giây (524) của Cloudflare. Ngay cả agent AI trong CT Work cũng dùng cơ chế <strong>lease (thuê việc có hạn) + heartbeat</strong> quét mỗi 60 giây để việc không treo vĩnh viễn khi worker sập. Tất cả đều là quyết định kiến trúc mà sơ đồ lớp GoF không bao giờ vẽ ra.</p></div>

<h3>Thí nghiệm 2 — Từ Class Diagram CRUD sang DDD Aggregate giữ bất biến (góc kẻ xấu &amp; Java 21)</h3>
<p>Ở SWD392, nhiều sinh viên chuyển thẳng Class Diagram thành <strong>mô hình miền thiếu máu (Anemic Domain Model)</strong> — những lớp chỉ chứa dữ liệu và getter/setter cho từng cột, còn luật kiểm tra rải rác khắp các controller Express hoặc service Spring. Hãy liên tưởng mô hình thiếu máu như một <strong>tủ thiết bị phòng lab mở toang kèm tấm bảng trắng</strong>: ai đi ngang cũng tự xoá số tồn kho viết lại số mới. Còn <strong>DDD Aggregate</strong> (sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-2-aggregate">Bài 7.2</a>) giống <strong>tủ niêm phong chỉ mở qua một ô cửa có thủ kho</strong>: mọi lượt mượn đều đi qua đúng một hàm, thủ kho kiểm đủ luật rồi mới trừ kho và xuất biên lai (Domain Event — sự kiện miền).</p>

<p><strong>Góc kẻ xấu &amp; tính toàn vẹn dữ liệu:</strong> Đừng bao giờ tin rằng mọi request chỉ đến từ giao diện web bạn viết. Kẻ xấu (hoặc một script gọi thẳng API bằng <code>curl</code>/Postman) gửi <code>durationHours: -5</code> để lách hạn trả thiết bị, hoặc bắn liên tiếp hai yêu cầu mượn khi kho chỉ còn đúng 1 bộ ESP32. Nếu luật kiểm tra chỉ nằm ở form frontend hay quên viết ở một route phụ sửa trực tiếp <code>availableQty</code>, cơ sở dữ liệu lập tức dính tồn kho âm <code>-1</code> và lưu đơn mượn âm giờ.</p>

<p>Chạy Demo 2 để thấy tận mắt sự khác biệt giữa hai cách thiết kế:</p>
<pre><code class="language-bash">node chay/swarch-0-1-neu-da-hoc-swd392/02-swd-class-vs-ddd-aggregate.ts</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Value Object tu kiem tra luc tao; Aggregate giu bat bien ton kho va gioi han sinh vien</span>
function createLoanDuration(hours: number): LoanDuration {
  if (!Number.isInteger(hours) || hours &lt; 1 || hours &gt; 24) {
    throw new Error(&#96;Invalid LoanDuration: &#36;{hours}h (allowed: 1..24h)&#96;);
  }
  return Object.freeze({ hours });
}

<span class="tok-comment">// Ben trong EquipmentPoolAggregate.checkout(studentId, rawHours):</span>
const duration = createLoanDuration(rawHours);
if (this.availableQty &lt;= 0) {
  throw new Error(&#96;Invariant violated: &#36;{this.sku} is out of stock&#96;);
}
const current = this.activeByStudent.get(studentId) ?? 0;
if (current &gt;= EquipmentPoolAggregate.MAX_PER_STUDENT) {
  throw new Error(&#96;Invariant violated: &#36;{studentId} reached max &#36;{EquipmentPoolAggregate.MAX_PER_STUDENT} active loans&#96;);
}
this.availableQty -= 1;
this.activeByStudent.set(studentId, current + 1);
this.events.push({ type: 'EquipmentCheckedOut', sku: this.sku, studentId, hours: duration.hours, remaining: this.availableQty });</code></pre>

<div class="out">=== 1. Anemic CRUD Model (no invariant boundary) ===
  availableQty = -1 (CORRUPTED: negative stock!)
  loans = [{"studentId":"SE1801","sku":"ESP32-KIT-01","hours":4},{"studentId":"SE1802","sku":"ESP32-KIT-01","hours":-5}]

=== 2. DDD Aggregate + Value Object + Domain Event ===
  OK   checkout(SE1801, 4h) -&gt; remaining=0
  DENY checkout(SE1802, -5h) -&gt; Invalid LoanDuration: -5h (allowed: 1..24h)
  DENY checkout(SE1802, 3h) -&gt; Invariant violated: ESP32-KIT-01 is out of stock
  Domain events emitted: [{"type":"EquipmentCheckedOut","sku":"ESP32-KIT-01","studentId":"SE1801","hours":4,"remaining":0}]</div>

<p><strong>Bên Spring Boot / Java 21:</strong> Java 21 biểu diễn bước nâng cấp từ lớp POJO thuần getter/setter của SWD392 cực gọn nhờ <code>record</code> (Value Object bất biến tự kiểm tra ngay trong compact constructor) và <code>sealed interface</code> (tập đóng Domain Event). Chạy trực tiếp bản JDK 21 tệp đơn có sẵn theo chuẩn JEP 330 (không cần bước <code>javac</code> riêng):</p>
<pre><code class="language-bash">java chay/swarch-0-1-neu-da-hoc-swd392/04-JavaBridgeDemo.java</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Trich tu chay/swarch-0-1-neu-da-hoc-swd392/04-JavaBridgeDemo.java</span>
record LoanWindow(int hours) {
    LoanWindow {
        if (hours &lt; 1 || hours &gt; 24) {
            throw new IllegalArgumentException("LoanWindow must be 1..24 hours, got: " + hours);
        }
    }
}

sealed interface LabEvent permits EquipmentReserved {}
record EquipmentReserved(String sku, String studentId, int hours, int remaining) implements LabEvent {}</code></pre>

<div class="out">Reserved OK -&gt; events: [EquipmentReserved[sku=ESP32-KIT-01, studentId=SE1801, hours=4, remaining=0]]
Blocked bad Value Object -&gt; LoanWindow must be 1..24 hours, got: -2
Blocked invariant violation -&gt; Out of stock: ESP32-KIT-01</div>

<p>Trong dự án Spring Boot đầy đủ, tầng Application Service tải aggregate trong <code>@Transactional</code>, gọi <code>pool.reserve(...)</code>, lưu xuống CSDL rồi đẩy <code>pool.drainEvents()</code> qua <code>ApplicationEventPublisher</code> của Spring (bên nghe gắn <code>@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)</code> — học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4</a>). <strong>Phân biệt rõ ranh giới đồng thời:</strong> bản thân Aggregate khoá kẽ hở <em>lách luật qua nhánh code khác</em> (không controller hay job nào tự ý sửa tồn kho được), còn để chặn hai request <em>đua song song</em> cùng đọc thấy tồn kho bằng 1 dưới mức cô lập <code>READ COMMITTED</code> mặc định ở CSDL thật, bạn bắt buộc phải đi kèm khoá lạc quan (<code>@Version</code>) hoặc câu lệnh cập nhật có điều kiện <code>WHERE available_qty &gt; 0</code> — sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a>. <em>(Đoạn nối Spring này không chạy trong bài — cần Spring Boot; hành vi bảo vệ bất biến và phát sự kiện tương đương đã chạy thật ở Demo 4 phía trên.)</em></p>

<h3>Thí nghiệm 3 — Ranh giới trên giấy (SWD392) vs Fitness Function tự động trong CI</h3>
<p>Ở SWD392, bạn vẽ hộp tầng và hộp hệ con trong báo cáo SDD rất ngay ngắn. Tới tuần 6 làm đồ án thật, một bạn trong nhóm chạy gấp deadline viết một dòng <code>import</code> chọc thẳng vào bảng nội bộ của module khác vì "lười đi qua API công khai". Sơ đồ nằm trên Google Docs chẳng bao giờ tự kêu lên khi code phá ranh giới.</p>

<p>Khoá này biến ranh giới kiến trúc thành <strong>fitness function</strong> — bài kiểm tự động chạy trên mọi commit và làm đỏ build CI ngay khi xuất hiện phụ thuộc trái luật. Hãy nhìn cấu trúc thư mục LabFlow thu nhỏ nằm ngay trong <code>chay/swarch-0-1-neu-da-hoc-swd392/src/</code>:</p>
<ul>
<li><code>booking/domain/lab-booking.ts</code> — lõi miền sạch (không được import tầng ngoài hay module khác; chỉ được import nội bộ trong cùng <code>booking/domain/</code>).</li>
<li><code>booking/application/book-lab.ts</code> — gọi đúng cửa <code>equipment/public-api.ts</code> (hợp lệ).</li>
<li><code>equipment/internal/stock-table.ts</code> — chi tiết nội bộ của module <code>equipment</code>.</li>
<li><code>booking/adapters/bad-shortcut.ts</code> — tệp cố tình vi phạm (chọc thẳng vào <code>equipment/internal/stock-table.ts</code>) để chứng minh bộ quét thật sự bắt được lỗi chứ không phải test rỗng lúc nào cũng xanh!</li>
</ul>

<pre><code class="language-bash">node --test chay/swarch-0-1-neu-da-hoc-swd392/03-swd-layers-vs-fitness.test.ts</code></pre>

<div class="out">✔ booking/domain must not import adapters, application, or other modules (1.329333ms)
✔ booking/application must not import adapters and only touches equipment via public-api.ts (0.542083ms)
✔ fitness scanner catches cross-module internal shortcut in bad-shortcut.ts (1.322916ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 93.6375</div>

<p><strong>Bên Spring Boot (ArchUnit):</strong> cùng đúng một luật cấm chọc vào gói nội bộ đó được viết khai báo bằng ArchUnit (sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>). <em>(Đoạn này không chạy trong bài — cần thư viện <code>com.tngtech.archunit:archunit-junit5</code>; bộ quét tương đương đã chạy thật ở Demo 3 phía trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Luat ArchUnit minh hoa cho Spring Boot (khong chay trong sandbox nay)</span>
@ArchTest
static final ArchRule booking_must_not_touch_equipment_internals =
    noClasses().that().resideInAPackage("..booking..")
        .should().dependOnClassesThat().resideInAPackage("..equipment.internal..");</code></pre>

<h3>Bài học thực tế ngành (Shopify &amp; Segment), đánh đổi, và mẫu ADR-0003 cho LabFlow</h3>
<p>Các đội kỹ thuật lớn đều trả học phí thật để rút ra một bài học quan trọng: nâng cấp kiến trúc từ nền SWD392 <strong>không có nghĩa là vội xé mọi thứ thành microservices</strong>:</p>
<ul>
<li><strong>Shopify (“Deconstructing the Monolith”, 2019, blog kỹ thuật chính thức của Shopify):</strong> Thay vì xé khối nguyên khối lớn thành hàng loạt dịch vụ gọi nhau qua mạng, Shopify tổ chức lại bên trong thành <strong>Modular Monolith</strong> có ranh giới thành phần chặt và kiểm phụ thuộc tự động — giữ được tốc độ làm việc của lập trình viên mà không phải gánh chi phí mạng phân tán.</li>
<li><strong>Segment (“Goodbye Microservices”, 2018, blog chính thức của Segment):</strong> Đội ngũ Segment kể lại việc tách quá nhiều dịch vụ nhỏ kèm thư viện dùng chung làm chi phí kiểm thử, nâng cấp và vận hành phình to vượt sức đội, khiến họ phải gom phần đường ống dữ liệu đó trở lại một khối duy nhất để dễ kiểm soát.</li>
</ul>

<p><strong>Đánh đổi — được gì, mất gì, và khi nào KHÔNG nên nâng cấp quá tay:</strong></p>
<ul>
<li><strong>Được gì</strong> khi thêm ranh giới Hexagonal, DDD Aggregate, Outbox và Fitness Function: kiểm thử lõi cực nhanh không cần bật CSDL, khoá chặt bất biến nghiệp vụ, chịu lỗi trước timeout/sập cổng bên thứ ba, và giữ mã nguồn sạch qua nhiều kỳ phát triển.</li>
<li><strong>Mất gì:</strong> nhiều tệp hơn, tốn công ánh xạ (mapping) giữa mô hình miền với bảng Prisma/JPA, giao diện phải chấp nhận nhất quán cuối cùng (hiển thị trạng thái "đang xử lý" cho việc bất đồng bộ), và cả đội cần thời gian thống nhất từ vựng chung.</li>
<li><strong>Khi nào KHÔNG dùng DDD/Hexagonal/Event-Driven nặng:</strong> trang quản trị CRUD mỏng 5 màn hình, bản mẫu thử nghiệm 2 tuần, hoặc công cụ nội bộ chạy một lần. Khi đó, kiến trúc phân tầng gọn kiểu SWD392 là lựa chọn <em>tốt hơn</em> — và viết một ADR 10 dòng ghi rõ <em>vì sao giữ đơn giản</em> vẫn là kiến trúc giỏi!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Học xong SWD392 Chương 7 rồi chia ngay đồ án 4 sinh viên thành 4 microservices + Kafka + Clean Architecture 6 tầng ngay từ tuần đầu.</strong> Tuần tự hoá mạng, mạng Docker, gỡ lỗi phân tán và giao dịch xuyên dịch vụ sẽ ăn sạch nửa học kỳ trước khi tính năng chính chạy được. Hãy bắt đầu bằng <strong>Modular Monolith</strong> (thư mục theo miền + fitness test + Outbox cục bộ), và chỉ tách dịch vụ riêng khi có động lực rõ ràng — như nhu cầu mở rộng độc lập hoặc tách worker AI chạy lâu — đủ bù chi phí vận hành.</p></div>

<p>Dưới đây là mẫu <strong>ADR-0003</strong> hoàn chỉnh cho LabFlow AI (nối tiếp <code>ADR-0001</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Bắt đầu 1/2</a> và <code>ADR-0002</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Bắt đầu 2/2</a>) để bạn chép ngay vào <code>docs/adr/0003-modular-monolith-after-swd392.md</code> cho đồ án SWP391/SEP490:</p>
<pre><code class="language-text"># ADR-0003: Giữ LabFlow dạng Modular Monolith + Outbox cục bộ thay vì tách 4 microservices

- Trạng thái: Accepted (Đã chấp nhận)
- Ngày: 2026-12-01
- Người quyết định: Nhóm đồ án LabFlow (4 sinh viên, 1 VPS 6 GB RAM)

## Bối cảnh
Sau giai đoạn thiết kế kiểu SWD392, LabFlow có 4 mảng rõ: Đặt phòng (Booking), Mượn thiết bị
(Equipment), Thu dữ liệu IoT và Chấm bài bằng AI. Tác vụ chấm AI có thể chạy quá 125 giây
(nguy cơ lỗi 524 từ Cloudflare), còn kho thiết bị tuyệt đối không được phép âm.

## Các phương án đã xét
1. Monolith phân tầng CRUD thuần (mặc định kiểu SWD392) — khởi đầu nhanh, nhưng các module
   nhanh chóng import chéo bảng nội bộ và API AI đồng bộ bị timeout sau Cloudflare.
2. Tách 4 microservices + Kafka — triển khai độc lập, nhưng quá nặng cho 4 người trên 1 VPS
   6 GB RAM; kéo chậm tốc độ làm tính năng và làm rối quá trình gỡ lỗi cục bộ.
3. Modular Monolith (lõi Hexagonal + DDD Aggregate + bảng Outbox cục bộ + worker AI bất đồng
   bộ + fitness function kiểm ranh giới trong CI).

## Quyết định
Chọn Phương án 3. Giữ Booking và Equipment là hai module chặt trong cùng tiến trình được bảo
vệ bởi bài kiểm import trong CI; khoá bất biến tồn kho trong Aggregate EquipmentPool; tách việc
chấm AI qua bảng Outbox để worker nền chạy kèm chuỗi dự phòng cổng và cầu dao.

## Hệ quả &amp; Đánh đổi
+ Không tốn độ trễ mạng giữa Booking và Equipment; ghi nghiệp vụ + Outbox trong 1 transaction.
+ Triển khai gọn trên 1 VPS; vẫn sẵn đường cắt để tách worker AI hoặc Equipment về sau nếu tải tăng.
- Cả nhóm phải tôn trọng cửa công khai của module và viết lớp ánh xạ domain &lt;-&gt; Prisma/JPA.
- Giao diện phải hiển thị trạng thái "ĐANG CHỜ / ĐANG CHẤM" thay vì đứng chờ đồng bộ.

## Cách kiểm chứng
CI chạy 'node --test' (hoặc ArchUnit bên Spring Boot) trên mọi PR để chặn import chéo vào thư
mục 'internal' và giữ xanh bộ kiểm bất biến của Aggregate.</code></pre>

<p>Phần còn lại của khoá học sẽ nối tiếp thẳng từ nền SWD392 theo bốn chặng rõ ràng:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ch.1–2</span><span class="lz-t">Quyết định, C4 &amp; ADR</span><span class="lz-d">Biến UML &amp; thuộc tính chất lượng của SWD392 thành kịch bản đo được, sơ đồ C4 dạng code, arc42 và ADR.</span></div>
<div class="lz-step"><span class="lz-k">Ch.3–5</span><span class="lz-t">Phong cách &amp; Hexagonal</span><span class="lz-d">Nâng cấp Gomaa Ch.12–18 &amp; SOLID thành Modular Monolith, chọn phong cách phân tán, lõi Hexagonal và ArchUnit.</span></div>
<div class="lz-step"><span class="lz-k">Ch.6–7</span><span class="lz-t">DDD chuyên sâu</span><span class="lz-d">Mở rộng SWD392 7.2 thành EventStorming, Context Map, Value Object, Aggregate và Domain Event chạy thật.</span></div>
<div class="lz-step"><span class="lz-k">Ch.8–14</span><span class="lz-t">Sự kiện, ATAM &amp; Đồ án</span><span class="lz-d">Làm chủ Event-Driven, Saga/Outbox/CQRS, Strangler Fig, ATAM rút gọn, Team Topologies và dự án LabFlow AI.</span></div>
</div>

<p>Bài tiếp theo — <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Bài 0.2</a> — phân ranh rành mạch khoá nào sở hữu chủ đề nào giữa khoá này với <a href="/courses/system-design">System Design</a>, <a href="/courses/distributed-systems">Distributed Systems</a> và <a href="/courses/kafka">Apache Kafka</a>. Để thực hành phần code song hành đã có sẵn trên web, bạn ghép cùng <a href="/courses/nodejs">Node.js</a>, <a href="/courses/spring-boot">Spring Boot</a>, <a href="/courses/api-design">API Design</a>, <a href="/courses/doc-code-cu-va-refactor">Đọc code cũ &amp; Refactor</a> và <a href="/courses/testing">Testing</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Vẽ có chọn lọc, lưu ngay trong Git:</strong> Hiếm công ty nào duy trì đủ cả 14 loại sơ đồ UML. Đội thật thường giữ sơ đồ C4 mức Context/Container ngay cạnh mã nguồn, chỉ vẽ Sequence cho luồng liên dịch vụ rắc rối, vẽ Statechart cho vòng đời tiền/đặt lịch, và ghi mọi lựa chọn quan trọng thành ADR ngắn.</li>
<li><strong>GoF ẩn ngay trong framework:</strong> Khi viết Express, NestJS hay Spring Boot, bạn ít khi tự viết tay lớp Factory theo sách — chuỗi middleware của Express <em>chính là</em> Chain of Responsibility, <code>EventEmitter</code> của Node <em>chính là</em> Observer, còn DI container của Spring dựng sẵn Factory và Proxy bên dưới. Đọc mã dự án thật là nhận ra ý đồ mẫu đằng sau framework.</li>
<li><strong>Hàng rào tự động thay cho nhắc miệng:</strong> Kỹ sư có kinh nghiệm không trông chờ đồng đội "nhớ không import nhầm" lúc review PR; họ đưa luật kiểm ranh giới (<code>node:test</code>, luật ESLint boundary, ArchUnit, Spring Modulith) vào thẳng CI để build báo đỏ trước khi người duyệt kịp mở PR.</li>
<li><strong>Ở dự án outsourcing (như các đội ODC tại FPT Software):</strong> Khi khách hàng bàn giao một tài liệu SDD/UML cũ, việc đầu tiên của tech lead không phải chia bảng code ngay, mà là chốt lại các <em>kịch bản thuộc tính chất lượng</em> còn thiếu (lưu lượng đỉnh, giới hạn timeout, yêu cầu kiểm toán, cửa sổ triển khai) để không chọn nhầm kiến trúc.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / OJT]</strong> <em>“Em đã học SWD392 ở trường — khác nhau thực tế giữa Design Pattern (GoF) và Architectural Pattern là gì? Lấy một ví dụ từ dự án em làm.”</em><br>
<strong>Câu trả lời mẫu:</strong> Mẫu GoF giải quyết vấn đề cục bộ ở cấp lớp trong cùng một tiến trình (ví dụ dùng Strategy để đổi luật tính phí mà không sửa nơi gọi). Mẫu kiến trúc quyết định cấu trúc tổng thể, ranh giới module, quyền sở hữu dữ liệu và đặc tính lúc chạy trên toàn hệ thống (ví dụ dùng Modular Monolith kèm Transactional Outbox để tác vụ AI chạy lâu không dính timeout 100 giây).<br>
<strong>Câu hỏi đào sâu “vì sao”:</strong> <em>“Một mã nguồn áp đúng GoF và SOLID có thể vẫn hỏng khi chạy production không?”</em> → Có, nếu nó gọi đồng bộ qua mạng kém ổn định, cho các module sửa chung bảng dữ liệu không ranh giới, hoặc bỏ qua đồng thời và timeout.<br>
<strong>Lỗi hay gặp:</strong> Chỉ đọc thuộc lòng định nghĩa Singleton/Observer mà không phân biệt phạm vi (cấp lớp vs cấp hệ thống) và hệ quả lúc vận hành.</li>

<li><strong>[Fresher / 1 năm]</strong> <em>“API Node.js/Spring của nhóm em áp chuẩn SOLID và Repository Pattern, nhưng báo cáo nặng vẫn hay dính lỗi 524 và kho thiết bị thi thoảng bị âm khi hai người bấm cùng lúc. Vì sao SOLID không tự chặn được hai lỗi này?”</em><br>
<strong>Câu trả lời mẫu:</strong> SOLID tối ưu khả năng dễ bảo trì và thay thế mã, không giải quyết độ tin cậy mạng hay bất biến khi truy cập đồng thời. Muốn hết lỗi 524 phải đổi kiến trúc sang xử lý bất đồng bộ (<code>202 Accepted</code> + outbox/hàng đợi + hỏi lại trạng thái/stream). Muốn hết tồn kho âm phải gom mọi phép đổi trạng thái vào ranh giới Aggregate kết hợp kiểm soát đồng thời ở CSDL (khoá lạc quan hoặc câu lệnh cập nhật có điều kiện).<br>
<strong>Câu hỏi đào sâu “vì sao”:</strong> <em>“Sao không chỉ viết thêm dòng <code>if (qty &gt; 0)</code> ở Express controller là xong?”</em> → Controller dễ bị bỏ qua từ một route hoặc job khác, và hai request vào cùng lúc đều đọc thấy <code>qty = 1</code> trước khi bên nào kịp ghi.<br>
<strong>Lỗi hay gặp:</strong> Trả lời kiểu "tách thêm interface hoặc refactor lại controller cho gọn hơn".</li>

<li><strong>[1–2 năm]</strong> <em>“Một lập trình viên backend mới vào đội, bạn có 15 phút giới thiệu kiến trúc hệ thống đang chạy. Bạn đưa họ 10 trang Class Diagram hay bộ tài liệu nào? Vì sao?”</em><br>
<strong>Câu trả lời mẫu:</strong> Bắt đầu bằng sơ đồ C4 mức Context và Container để họ thấy ngay người dùng, các khối triển khai, CSDL và cổng bên ngoài; kèm 3–5 ADR quan trọng nhất giải thích <em>vì sao</em> đội chọn các đánh đổi hiện tại; chỉ rút thêm 1 Sequence hoặc Statechart cho luồng nghiệp vụ nhạy cảm nhất. Class diagram cũ rất nhanh và làm người mới ngộp trong chi tiết nhỏ.<br>
<strong>Câu hỏi đào sâu “vì sao”:</strong> <em>“Vậy khi nào sơ đồ UML vẫn đáng vẽ?”</em> → Statechart cho vòng đời đơn hàng/thanh toán/đặt lịch phức tạp, và Sequence khi phân tích lỗi tranh chấp hay giao thức giữa nhiều dịch vụ.<br>
<strong>Lỗi hay gặp:</strong> Phán cực đoan "UML giờ lỗi thời vô dụng" hoặc "cứ đọc hết class diagram từ đầu tới cuối".</li>

<li><strong>[3+ năm / Senior]</strong> <em>“Đội bạn tiếp nhận một monolith phân tầng kiểu SWD392 khoảng 80 nghìn dòng code, các module đang import chéo repository của nhau loạn xạ. Bạn có đập đi viết lại thành microservices ngay không, và làm sao để cấu trúc mới không mục ruỗng lại sau 3 tháng?”</em><br>
<strong>Câu trả lời mẫu:</strong> Không nhảy thẳng sang microservices — cắt một mớ mã đang dính chằng chịt qua mạng chỉ tạo ra distributed monolith (nguyên khối phân tán). Trước hết gom lại thành <strong>Modular Monolith</strong> có cửa công khai rõ cho từng miền (như cách Shopify đã làm), cài ngay fitness function trong CI (<code>node:test</code> quét import hoặc ArchUnit/Spring Modulith) để chặn mọi đường tắt mới ngay từ ngày đầu, và chỉ tách thành dịch vụ riêng về sau khi thật sự có nhu cầu mở rộng độc lập hoặc tự chủ đội.<br>
<strong>Câu hỏi đào sâu “vì sao”:</strong> <em>“Nếu mã cũ đang sẵn 200 chỗ vi phạm thì bật CI lên chẳng phải build đỏ vĩnh viễn sao?”</em> → Đóng băng danh sách 200 chỗ cũ làm mốc nền (baseline) để CI chặn tuyệt đối mọi <em>vi phạm mới phát sinh</em>, rồi trả nợ dần từng sprint.<br>
<strong>Lỗi hay gặp:</strong> Đề xuất "viết lại từ đầu thành 10 microservices" mà không hỏi cỡ đội, năng lực vận hành và mức độ sạch của ranh giới hiện tại.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/swarch-0-1-neu-da-hoc-swd392/01-gof-vs-architecture.ts</code>. Thêm bài nộp thứ ba <code>{ submissionId: 'SUB-103', taskType: 'syntax-check', estimatedSeconds: 5 }</code> vào mảng <code>jobs</code>, rồi chạy lại để thấy nó tự định tuyến sang <code>gateway-fast-1</code> mà không sửa dòng logic chấm bài nào.</li>
<li>Chạy <code>node chay/swarch-0-1-neu-da-hoc-swd392/02-swd-class-vs-ddd-aggregate.ts</code>. Đổi tồn kho ban đầu của <code>EquipmentPoolAggregate</code> từ <code>1</code> thành <code>5</code> và thêm 2 lượt mượn nữa cho sinh viên <code>SE1801</code> (tổng 3 lượt, vì mảng <code>attempts</code> đã có sẵn 1 lượt đầu) để quan sát bất biến <code>MAX_PER_STUDENT = 2</code> chặn đứng lượt thứ ba.</li>
<li>Chạy <code>node --test chay/swarch-0-1-neu-da-hoc-swd392/03-swd-layers-vs-fitness.test.ts</code>. Tiếp theo, sửa thử <code>chay/swarch-0-1-neu-da-hoc-swd392/src/booking/application/book-lab.ts</code> để import thẳng <code>rawStockRows</code> từ <code>../../equipment/internal/stock-table.ts</code>, chạy lại test để thấy test số 2 báo đỏ ngay lập tức, rồi hoàn tác lại để cả 3 test xanh.</li>
<li>(Tuỳ chọn nếu máy có JDK 21) Chạy <code>java chay/swarch-0-1-neu-da-hoc-swd392/04-JavaBridgeDemo.java</code> (chạy trực tiếp tệp đơn theo JEP 330) và đối chiếu <code>record LoanWindow</code> + <code>sealed interface LabEvent</code> với bản TypeScript ở bước 2. Chép mẫu <code>ADR-0003</code> phía trên vào thư mục <code>docs/adr/</code> trong dự án của bạn và sửa lại phần <em>Bối cảnh</em> và <em>Phương án</em> cho đúng đề tài cuối khoá bạn đã chọn.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 in <code>GRADED via gateway-fast-1</code> cho <code>SUB-103</code>; Demo 2 in <code>DENY ... reached max 2 active loans</code>; Demo 3 báo đỏ đúng lúc bạn thêm dòng import trái luật và quay về <code>pass 3 / fail 0</code> sau khi hoàn tác; và repo của bạn đã có tệp <code>ADR-0003</code> chỉnh theo đề tài riêng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">COMET (Phương pháp COMET của Gomaa)</span><span class="v">Quy trình thiết kế dẫn dắt bởi use case dạy trong SWD392, đi từ yêu cầu sang phân tích rồi tới kiến trúc UML.</span></div>
<div class="kv"><span class="k">4+1 View Model (Mô hình 4+1 góc nhìn)</span><span class="v">Khung của Philippe Kruchten (1995) chia kiến trúc thành 4 góc nhìn Logic, Tiến trình, Phát triển, Vật lý gắn kết qua Kịch bản (+1).</span></div>
<div class="kv"><span class="k">Anemic Domain Model (Mô hình miền thiếu máu)</span><span class="v">Các lớp chỉ chứa trường dữ liệu và getter/setter còn luật nghiệp vụ rơi rải rác ở controller/service, dễ bị lách bất biến.</span></div>
<div class="kv"><span class="k">Invariant (Bất biến nghiệp vụ)</span><span class="v">Quy tắc nghiệp vụ bắt buộc phải luôn đúng sau mọi thao tác hợp lệ (ví dụ tồn kho thiết bị không bao giờ âm).</span></div>
<div class="kv"><span class="k">Value Object (Đối tượng giá trị)</span><span class="v">Đối tượng bất biến xác định bằng giá trị chứ không bằng ID và tự kiểm tra tính hợp lệ lúc khởi tạo (như <code>LoanDuration</code> hay <code>LoanWindow</code>).</span></div>
<div class="kv"><span class="k">Circuit Breaker (Cầu dao ngắt mạch)</span><span class="v">Cơ chế chịu lỗi tạm ngừng gọi một cổng đang hỏng trong một khoảng nghỉ và chuyển ngay sang phương án dự phòng.</span></div>
<div class="kv"><span class="k">Transactional Outbox (Hộp thư đi cùng giao dịch)</span><span class="v">Ghi dòng sự kiện cần phát vào cùng một giao dịch CSDL với dữ liệu nghiệp vụ để worker nền không bao giờ làm rơi sự kiện khi sập.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>SWD392 trang bị chắc tầng 1 và tầng 2: UML, 4+1 góc nhìn, COMET, các phong cách cổ điển của Gomaa (Ch.12–18) và thuộc tính chất lượng (Ch.20), GoF 23 mẫu, SOLID và góc nhìn mở đầu về kiến trúc hiện đại.</li>
<li>Khoá này dựng tiếp tầng 3 và tầng 4: kịch bản chất lượng đo được, đánh đổi có lý do, C4/arc42/ADR, Modular Monolith vs phong cách phân tán, Hexagonal &amp; DDD chạy thật, Event-Driven/Saga/Outbox/CQRS, ATAM và fitness function trong CI.</li>
<li>Mẫu GoF và SOLID hoạt động trong phạm vi một tiến trình; tự chúng không chặn được timeout cổng biên (Cloudflare 524), lỗi xác thực cổng LLM hay tình trạng import chéo làm mục ranh giới.</li>
<li>Nâng cấp từ lớp CRUD thiếu máu lên Value Object + Aggregate khoá chặt kẽ hở bất biến ngay tại cửa miền — áp dụng y hệt được ở cả TypeScript/Node.js lẫn Java 21/Spring Boot.</li>
<li>Sơ đồ nằm trên giấy không giữ nổi ranh giới; chỉ fitness function tự động (<code>node:test</code> hay ArchUnit) mới làm đỏ build CI ngay giây phút ai đó viết dòng import sai luật.</li>
<li>Kiến trúc luôn là bài toán đánh đổi: bài học từ Shopify và Segment cho thấy một Modular Monolith có ranh giới chặt và ADR rõ ràng thường thắng microservices làm quá sớm.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 cho sơ đồ kiến trúc phần mềm (Simon Brown)</span><span class="lc-sub">Trang chính thức về 4 mức phóng to (Context, Container, Component, Code) bổ sung cho UML trong đội kỹ thuật hiện đại.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Mẫu ADR, công cụ và thực hành chuẩn để lưu lại lý do chọn đánh đổi kiến trúc ngay trong Git.</span></span>
</a>
<a class="link-card" href="https://alistair.cockburn.us/hexagonal-architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">⬡</span>
  <span class="lc-body"><span class="lc-title">Hexagonal Architecture (Ports and Adapters) — Alistair Cockburn</span><span class="lc-sub">Bài gốc giải thích vì sao cách ly lõi nghiệp vụ sau các cổng giúp thay framework và CSDL mà không sửa lõi.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc tự động cho Java</span><span class="lc-sub">Tài liệu chính thức biến luật tầng và ranh giới gói thành bài kiểm JUnit tự chạy trong CI cho Spring Boot.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Mẫu Transactional Outbox — Chris Richardson</span><span class="lc-sub">Cách cập nhật bảng nghiệp vụ và phát sự kiện tin cậy trong cùng một giao dịch cơ sở dữ liệu cục bộ.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Deconstructing the Monolith — Shopify Engineering (2019)</span><span class="lc-sub">Nghiên cứu thực tế về việc siết ranh giới module trong Modular Monolith để tăng năng suất đội thay vì vội tách microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Goodbye Microservices — Segment Engineering (2018)</span><span class="lc-sub">Bài chia sẻ thực tế về cái giá vận hành khi tách dịch vụ quá sớm và quyết định gom lại đường ống xử lý dữ liệu.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — If you took System Design, Distributed Systems or Kafka: who owns which topic|||0.2 — Nếu đã học System Design, Distributed Systems hay Kafka: khoá nào sở hữu chủ đề nào",
      slug: "swarch-0-2-neu-da-hoc-khoa-khac",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân ranh quyền sở hữu chủ đề giữa Software Architecture với System Design, Distributed Systems và Apache Kafka — kèm thí nghiệm chạy thật về 2PC vs Saga/Outbox/Inbox, Event Sourcing/CQRS và fitness function giữ ranh giới miền.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Topic Ownership Across Courses</span>
<h2>Four courses share the same buzzwords — here is who owns which decision so you never mix infrastructure with domain design</h2>
<p class="lead">Open the syllabi of <strong>System Design</strong>, <strong>Distributed Systems</strong>, <strong>Apache Kafka</strong>, and <strong>Software Architecture</strong>, and you will see the exact same words everywhere: <em>ADR, monolith vs microservices, outbox, saga, CDC, CQRS, event sourcing</em>. That overlap is not duplication — it is four engineers wearing four different pairs of glasses while staring at the same feature. This lesson draws clean ownership lines across all four courses and proves the difference with runnable Node.js (<code>node:sqlite</code>), Java 21, and automated fitness tests on LabFlow AI.</p>

<div class="callout ok"><p>↪ Already published on the platform (covered at the implementation/tooling level — we will <strong>not</strong> re-teach their examples): <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5</a> demonstrates cache-aside and a PostgreSQL transactional outbox pushing notifications to Redis Stream; <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> builds a RabbitMQ outbox relay and intentionally breaks it; <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1</a> covers <code>202 Accepted</code> async HTTP workflows; and <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Milestone 17</a> plus <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2</a> introduce writing your first ADR. Meanwhile, <a href="/courses/system-design">System Design</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/kafka">Apache Kafka</a>, and <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> are currently being authored in parallel — every concept referenced from those syllabi is explained from zero right here so this lesson is 100% self-contained.</p></div>

<h3>The four-lens map: four specialists around one LabFlow feature</h3>
<p>Imagine building a high-speed train station. Four specialists sit around the same blueprint, each accountable for a different set of failures. Now picture a single LabFlow feature: <em>"A student books Lab A301 together with two IoT sensor kits."</em> Watch how each course asks a completely different question about that exact same feature:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Software Architecture (This Course)</span><span class="lz-v"><strong>Domain model &amp; design decisions:</strong> Where do Bounded Contexts split (Booking vs Equipment)? What invariants must never break? What does the versioned Event Contract look like? What business compensation runs if step 2 fails? Why did we choose this trade-off (ADR)?</span></div>
<div class="lz-layer"><span class="lz-k">System Design (Scale, Ch.2, 6, 8–9, 12)</span><span class="lz-v"><strong>Scale, capacity &amp; proposal docs:</strong> At 50 universities during exam week, how many QPS (Queries Per Second) hit booking, where do caches/read replicas/queues sit, how do we write a Design Doc with capacity estimates, and when does traffic force splitting a monolith?</span></div>
<div class="lz-layer"><span class="lz-k">Distributed Systems (Ch.0–1, 5, 8)</span><span class="lz-v"><strong>Physics of partial failure:</strong> Why do network fallacies and partial failures break assumptions? Why does dual-write lose data under crashes? Why is Two-Phase Commit (2PC) a blocking protocol? What consistency and recovery guarantees make outbox, inbox, and sagas safe across unreliable networks?</span></div>
<div class="lz-layer"><span class="lz-k">Apache Kafka (Ch.2, 4–5, 7–9)</span><span class="lz-v"><strong>Log mechanics &amp; CDC plumbing:</strong> How many partitions and what partition key preserve order (Ch.2, Ch.5)? How do idempotent consumers, DLQs, and Schema Registry work (Ch.4–5)? How does Debezium stream PostgreSQL’s Write-Ahead Log (WAL — the database’s on-disk transaction log) into Kafka (Ch.7–8)? How do retention, compaction, and consumer lag behave (Ch.5, Ch.9)?</span></div>
</div>

<table>
<thead>
<tr><th>Shared topic</th><th>System Design (upcoming)</th><th>Distributed Systems (upcoming)</th><th>Apache Kafka (upcoming)</th><th>Software Architecture (THIS course owns)</th></tr>
</thead>
<tbody>
<tr><td><strong>Design Doc &amp; ADR</strong></td><td>Writing a project proposal Design Doc (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>) &amp; quick ADR overview (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>).</td><td>Not the focus (focuses on reading postmortems).</td><td>Not the focus.</td><td>Full <strong>ADR lifecycle</strong> (MADR, Superseded states, rejected options, review), <strong>C4 + arc42</strong>, and <strong>RFCs</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">2.5</a>).</td></tr>
<tr><td><strong>Monolith vs Microservices</strong></td><td>Scaling bottlenecks, deployment topology, and large migrations (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>).</td><td>Eight fallacies of distributed computing (<a href="/courses/distributed-systems/learn?lessonSlug=dist-0-2-nga-nhan">0.2</a>) and partial/cascading failures (<a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">1.3</a>).</td><td>Partition keys (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">2.2</a>), partition sizing &amp; topic naming (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">5.2</a>), and cross-service event backbones.</td><td><strong>Modular Monolith</strong> boundaries, architectural quanta (smallest independently deployable unit with its database), star-rating trade-offs, Bounded Contexts ≠ microservices, and Strangler Fig (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">4.5</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">6.3</a>).</td></tr>
<tr><td><strong>2PC, Dual-Write &amp; Outbox</strong></td><td>Payment idempotency &amp; double-entry ledgers (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>) and high-throughput booking (Ch.8–9).</td><td>Formal theory: why dual-write breaks (<a href="/courses/distributed-systems/learn?lessonSlug=dist-8-1-dual-write">8.1</a>), 2PC blocking proof (<a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">8.2</a>), why outbox/CDC is sound (<a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">8.4</a>).</td><td>Idempotent consumers &amp; DLQ (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">4.4</a>), event schemas &amp; Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">5.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">5.3</a>), and Debezium CDC from PostgreSQL WAL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a>).</td><td>Deciding <strong>when local ACID suffices</strong>, designing Outbox + <strong>Inbox</strong> in application code, keeping DB schemas private behind versioned Event Contracts (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">8.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3</a>).</td></tr>
<tr><td><strong>Saga</strong></td><td>Reserve → pay → confirm flow with expiry and compensation in flash-sale ticketing (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a>).</td><td>Failure modes and recovery invariants across nodes (<a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">8.3</a>).</td><td>Partition keys (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">2.2</a>), idempotent consumers/DLQ (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">4.4</a>), and topics carrying choreography events or orchestration commands.</td><td>Modeling <strong>compensatable, pivot (point-of-no-return), and retriable steps</strong>, semantic locks (<code>PENDING_*</code>), choreography (services react autonomously to events) vs orchestration (a central coordinator directs steps), and when to adopt Temporal/Camunda (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-6-workflow-engine">9.6</a>).</td></tr>
<tr><td><strong>CQRS &amp; Event Sourcing</strong></td><td>Separating read replicas (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">2.4</a>) and denormalized feeds at scale (<a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">6.1</a>).</td><td>Linearizability vs eventual consistency guarantees (<a href="/courses/distributed-systems/learn?lessonSlug=dist-5-3-mo-hinh">5.3</a>).</td><td>Retention &amp; log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>), Event Sourcing/CQRS demands on Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">8.4</a>), and consumer lag monitoring (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>).</td><td>Fowler’s 4 meanings of event-driven, designing <strong>read projections</strong>, <strong>snapshots</strong>, schema upcasting (converting old v1 events to v2 on read without mutating history), UI eventual consistency, and knowing when CRUD is better (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">8.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">9.4</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">9.5</a>).</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Drawing a shiny System Design box diagram with Kafka, Redis, and five microservices and calling your Software Architecture "done".</strong> An infrastructure diagram shows <em>where packets travel</em>, not <em>who owns which business rule</em>. If you drop Kafka between five services without defining Bounded Contexts, Aggregates, versioned Event Contracts, and Saga compensations, developers still leak internal database tables across services and build a fragile distributed monolith — just with more YAML and higher cloud bills.</p></div>

<h3>Lens 1 — System Design Ch.12 (Design Doc, ADR, Monolith vs Microservices) vs Software Architecture</h3>
<p>Why do both System Design and Software Architecture talk about Design Docs, ADRs, and monoliths? Think of a <strong>Design Doc</strong> as a <strong>renovation blueprint submitted before construction</strong>, and an <strong>ADR (Architecture Decision Record)</strong> as the <strong>signed engineering log entry</strong> explaining why a single load-bearing beam was made of steel instead of wood:</p>
<ul>
<li><strong>Design Doc (owned by System Design, <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>):</strong> Scoped to a <em>project or feature launch</em> (3–10 pages). It states goals, non-goals, traffic/storage estimates, API endpoints, rollout plan, and operational risks. Once the feature ships, a Design Doc freezes as historical context.</li>
<li><strong>ADR (deep-dived here in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>):</strong> Scoped to <em>one hard-to-reverse decision</em> (1–2 pages) stored in Git under <code>docs/adr/</code>. It records Context, Rejected Options, Decision, and Trade-offs. When reality changes a year later, you never erase the old ADR — you write a new ADR that marks the old one <code>Superseded</code>.</li>
<li><strong>Monolith vs Microservices:</strong> System Design (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>) asks <em>"Can one box handle the peak QPS and storage?"</em> Software Architecture (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Ch.3</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Ch.4</a>) asks <em>"How do we keep Booking and Equipment decoupled inside one codebase (Modular Monolith), what is our architectural quantum, and does our 4-person team have the operational budget for network hops?"</em></li>
</ul>

<div class="note-ct"><p><strong>Real example from cuongthai.com (System Design lens vs Software Architecture lens):</strong> <code>cuongthai.com</code> runs Next.js, Express, PostgreSQL, and Redis via Docker Compose on a single 6 GB VPS behind Cloudflare and nginx, while Docker images are <strong>built on a home workstation (12 cores / 31 GB RAM)</strong>, pushed to a registry, and only pulled/swapped on the VPS. Through a <em>System Design</em> lens, that choice solves concrete resource bottlenecks: parallel builds on the VPS used to get OOM-killed (<code>exit 137</code>), build cache swelled to 7.6 GB on the same disk as PostgreSQL, and on <code>18/08/2026</code> a deploy crashed with <code>no space left on device</code> when free disk dropped to 1.8 GB. Through a <em>Software Architecture</em> lens, that same setup is captured as an <strong>immutable deployment-boundary ADR</strong> paired with an automated post-deploy smoke test blocking 404 routes (born after the <code>02/07/2026</code> incident where a stale build missed <code>/api/v1/gifs</code>) and a pre-push runtime check (born after <code>18/08/2026</code> when an Alpine/musl Dockerfile broke the glibc Prisma engine and caused ~7 minutes of 502 errors). Both lenses are needed — neither replaces the other.</p></div>

<p><strong>What if…?</strong> Suppose your SWP391/SEP490 team writes a thorough 12-page Design Doc estimating traffic for 50 universities and chooses a Modular Monolith, but skips writing ADRs for data ownership. Six months later during maintenance (or when a new intern joins at FPT Software), someone joins Booking’s table directly with Equipment’s internal inventory table because "it saves one query". Nothing in the old Design Doc explains <em>why</em> cross-module SQL joins were rejected — and without an ADR plus a CI fitness test, the boundary dissolves silently.</p>

<h3>Lens 2 — Distributed Systems Ch.8 (2PC, Dual-Write, Saga, Outbox theory) → Runnable Domain Saga + Inbox</h3>
<p>In <a href="/courses/distributed-systems">Distributed Systems</a> (Chapter 8: <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-1-dual-write">8.1 Dual-write</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">8.2 2PC</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">8.3 Saga</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">8.4 Outbox/CDC</a>), you will study <em>why</em> cross-node atomic commits fail under network partitions. Here is the self-contained foundation in plain words before we turn it into domain design:</p>
<ul>
<li><strong>Two-Phase Commit (2PC):</strong> Imagine a clerk calling both the Room Office and the Equipment Warehouse: <em>"Phase 1: lock Room A301 and 2 sensor kits and promise not to lend them to anyone until I call back."</em> If the clerk’s phone dies right before <em>Phase 2 (Commit)</em>, both offices stand frozen holding locks — no other student can book Room A301. That is why distributed databases call 2PC a <strong>blocking protocol</strong>.</li>
<li><strong>Dual-Write problem:</strong> If Booking commits to its database and then makes a separate network call to Equipment (or publishes directly to a broker), a crash between the two lines leaves Booking confirmed while Equipment never heard about it.</li>
<li><strong>What Software Architecture adds (Chapter 9, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3</a>):</strong> Turning theory into <strong>domain modeling</strong>. Instead of locking across databases, Booking writes its row in a <em>semantic lock state</em> (<code>PENDING_EQUIPMENT</code>) plus a <code>LabBookingRequested</code> row in its local <code>outbox</code> table inside <strong>one local ACID transaction</strong>. Equipment processes the event using an <strong>idempotent Inbox table</strong> (<code>inbox_processed</code>). If Equipment rejects the request (insufficient stock), there is no SQL <code>ROLLBACK</code> across services — Booking executes an explicit <strong>business compensation action</strong> moving the booking to <code>CANCELLED_EQUIPMENT_SHORTAGE</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Booking</span><span class="lz-t">PENDING + Local Outbox</span><span class="lz-d">BookingContext saves the booking as <code>PENDING_EQUIPMENT</code> and writes <code>LabBookingRequested</code> to its outbox in one local SQLite/Postgres transaction.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Relay</span><span class="lz-t">At-least-once delivery</span><span class="lz-d">A relay forwards unpublished outbox rows to EquipmentContext. Network retries may deliver the exact same <code>event_id</code> twice.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Equipment</span><span class="lz-t">Inbox deduplication</span><span class="lz-d">EquipmentContext checks <code>inbox_processed</code> inside its own local transaction: duplicate events are ignored; valid stock emits <code>EquipmentReserved</code>, shortage emits <code>EquipmentReservationRejected</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Booking</span><span class="lz-t">Confirm or Compensate</span><span class="lz-d">On <code>EquipmentReserved</code> → status becomes <code>CONFIRMED</code>. On rejection → explicit domain compensation moves status to <code>CANCELLED_EQUIPMENT_SHORTAGE</code> without ever holding a distributed lock.</span></div>
</div>

<p><strong>Attacker / replay angle:</strong> Under at-least-once delivery (or if an attacker replays a captured webhook/event payload five times), any consumer without an <strong>idempotent Inbox</strong> deducts equipment inventory five times for a single booking! Watch Demo 1 simulate both the 2PC coordinator crash and a duplicate event delivery against two independent SQLite databases (on Node 22 older than <code>22.18</code>, add <code>--experimental-strip-types</code>):</p>
<pre><code class="language-bash">node chay/swarch-0-2-neu-da-hoc-khoa-khac/01-2pc-vs-domain-saga.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-0-2-neu-da-hoc-khoa-khac/01-2pc-vs-domain-saga.ts</code> (full runnable file in the repo — <code>BookingContext</code> runs a symmetric <code>inbox_processed</code> check plus <code>WHERE id = ? AND status = 'PENDING_EQUIPMENT'</code> on the reply side so late or duplicate replies can never overwrite a terminal state):</p>
<pre><code class="language-typescript"><span class="tok-comment">// Inside EquipmentContext: atomic Transactional Inbox prevents double stock deduction on replay</span>
function handleEquipmentInboxEvent(eventId: string, payloadJson: string) {
  const payload = JSON.parse(payloadJson) as { bookingId: string; kitSku: string; qty: number; schemaVersion: string };
  equipmentDb.exec('BEGIN');
  try {
    const inserted = equipmentDb
      .prepare('INSERT OR IGNORE INTO inbox_processed (event_id, processed_at) VALUES (?, ?)')
      .run(eventId, '2026-12-01T10:00:00Z');
    if (inserted.changes === 0) {
      equipmentDb.exec('COMMIT');
      console.log(&#96;  [EquipmentContext] DUPLICATE &#36;{eventId} ignored by Inbox (stock untouched)&#96;);
      return;
    }
    const row = equipmentDb.prepare('SELECT available_qty FROM inventory WHERE sku = ?').get(payload.kitSku) as {
      available_qty: number;
    };
    if (row.available_qty &gt;= payload.qty) {
      equipmentDb.prepare('UPDATE inventory SET available_qty = available_qty - ? WHERE sku = ?').run(payload.qty, payload.kitSku);
      equipmentDb.prepare('INSERT INTO outbox (event_id, event_type, payload) VALUES (?, ?, ?)').run(
        &#96;evt-res-&#36;{payload.bookingId}&#96;, 'EquipmentReserved',
        JSON.stringify({ bookingId: payload.bookingId, qty: payload.qty, schemaVersion: 'v1' }),
      );
    } else {
      equipmentDb.prepare('INSERT INTO outbox (event_id, event_type, payload) VALUES (?, ?, ?)').run(
        &#96;evt-rej-&#36;{payload.bookingId}&#96;, 'EquipmentReservationRejected',
        JSON.stringify({ bookingId: payload.bookingId, reason: 'INSUFFICIENT_STOCK', available: row.available_qty, schemaVersion: 'v1' }),
      );
    }
    equipmentDb.exec('COMMIT');
  } catch (err) { equipmentDb.exec('ROLLBACK'); throw err; }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic logic output):</p>
<div class="out">=== 1. Two-Phase Commit (2PC) coordinator crash -&gt; resources blocked ===
  [BK-2PC-01] Phase 1 PREPARE OK -&gt; LAB-A301 and IOT-SENSOR-KIT are LOCKED
  [BK-2PC-01] COORDINATOR CRASHED before Phase 2 COMMIT!
  [BK-2PC-02] BLOCKED: LAB-A301 is held in-doubt by crashed 2PC coordinator

=== 2. Domain Saga + Transactional Outbox + Idempotent Inbox (SQLite) ===
  [BookingContext] Created BK-101 (status=PENDING_EQUIPMENT) + outbox evt-req-BK-101
  [EquipmentContext] Reserved 2 x IOT-SENSOR-KIT for BK-101 (remaining=1)
  [EquipmentContext] DUPLICATE evt-req-BK-101 ignored by Inbox (stock untouched)
  [BookingContext] Saga completed -&gt; BK-101 status=CONFIRMED
  [BookingContext] DUPLICATE reply evt-res-BK-101 ignored by Inbox (state untouched)
  [BookingContext] Created BK-102 (status=PENDING_EQUIPMENT) + outbox evt-req-BK-102
  [EquipmentContext] REJECTED BK-102: requested 5, available 1
  [BookingContext] Compensation executed -&gt; BK-102 status=CANCELLED_EQUIPMENT_SHORTAGE (INSUFFICIENT_STOCK)
  Final bookings: [{"id":"BK-101","status":"CONFIRMED"},{"id":"BK-102","status":"CANCELLED_EQUIPMENT_SHORTAGE"}]
  Final equipment stock: [{"sku":"IOT-SENSOR-KIT","available_qty":1}]</div>

<p>Look at those last lines: even though both <code>evt-req-BK-101</code> and the reply <code>evt-res-BK-101</code> were delivered <strong>twice</strong>, stock dropped from 3 to 1 (not -1) and booking state stayed untouched. Notice also that every public event written to <code>outbox</code> carries <code>schemaVersion: 'v1'</code>, and <code>BookingContext</code> only transitions rows matching <code>WHERE id = ? AND status = 'PENDING_EQUIPMENT'</code>. When <code>BK-102</code> asked for 5 kits, Equipment rejected cleanly and Booking ran its domain compensation to <code>CANCELLED_EQUIPMENT_SHORTAGE</code> — zero cross-database locks.</p>

<p><strong>On the Spring Boot / Java 21 side:</strong> Software Architecture owns the <em>domain state machine</em> inside the Booking service, which Java 21 models cleanly with <code>sealed interface</code> and exhaustive <code>switch</code> pattern matching (zero Kafka or database imports in the domain class). Run our pure JDK 21 single-file demo:</p>
<pre><code class="language-bash">java chay/swarch-0-2-neu-da-hoc-khoa-khac/03-JavaSagaStateDemo.java</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-0-2-neu-da-hoc-khoa-khac/03-JavaSagaStateDemo.java</span>
sealed interface SagaReply permits EquipmentReserved, EquipmentRejected {}
record EquipmentReserved(String bookingId, int qty) implements SagaReply {}
record EquipmentRejected(String bookingId, String reason) implements SagaReply {}

static BookingStatus nextState(BookingStatus current, SagaReply reply) {
    if (current != BookingStatus.PENDING_EQUIPMENT) {
        throw new IllegalStateException("Cannot apply reply in terminal state: " + current);
    }
    return switch (reply) {
        case EquipmentReserved r -&gt; BookingStatus.CONFIRMED;
        case EquipmentRejected r -&gt; BookingStatus.CANCELLED_EQUIPMENT_SHORTAGE;
    };
}</code></pre>
<div class="out">BK-101 after EquipmentReserved -&gt; CONFIRMED
BK-102 after EquipmentRejected -&gt; CANCELLED_EQUIPMENT_SHORTAGE
Blocked invalid transition -&gt; Cannot apply reply in terminal state: CONFIRMED</div>

<p>In a full Spring Boot service, a thin adapter annotated with <code>@KafkaListener</code> and <code>@Transactional</code> keeps <code>record.key()</code> as the partition key (<code>bookingId</code>, preserving per-booking order in Kafka and Debezium Outbox Router), reads the unique <code>eventId</code> from the Kafka header (<code>eventId</code> / <code>id</code>) or JSON envelope, performs an <strong>atomic</strong> Inbox insert (<code>INSERT INTO inbox_processed ... ON CONFLICT DO NOTHING</code> — avoiding the check-then-insert race condition of <code>existsByEventId</code> + <code>save</code>), then loads the aggregate, calls <code>nextState(...)</code>, and saves the new status — keeping Kafka completely outside the domain package. <em>(This Spring Boot wiring is illustrative and not executed here — it requires Spring Boot and Spring for Apache Kafka; the exact domain transition behavior ran above in Demo 3.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot adapter wiring (not executed in this sandbox)</span>
@KafkaListener(topics = "equipment.replies.v1", groupId = "booking-saga")
@Transactional
public void onReply(ConsumerRecord&lt;String, String&gt; record) {
    <span class="tok-comment">// record.key() is bookingId (partition key for ordering), NOT eventId</span>
    EventEnvelope env = mapper.readValue(record.value(), EventEnvelope.class);
    String eventId = readHeaderOrDefault(record, "eventId", env.eventId());
    <span class="tok-comment">// Atomic dedup: INSERT INTO inbox_processed (event_id) VALUES (:id) ON CONFLICT DO NOTHING</span>
    if (inboxRepo.insertIfAbsent(eventId) == 0) return;
    <span class="tok-comment">// Map env.payload() -&gt; SagaReply and delegate to pure domain nextState(...)</span>
}</code></pre>

<h3>Lens 3 — Apache Kafka (Ch.4–5, Ch.7–9: Contracts, CDC, Event Sourcing &amp; Ops) → Domain Contracts, Event Sourcing &amp; CQRS</h3>
<p>In <a href="/courses/kafka">Apache Kafka</a>, the spotlight is on <strong>pipeline mechanics and broker operations</strong>: partition keys (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">2.2</a>), idempotent consumers and dead-letter topics (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">4.4</a>), event schemas, partition counts, Schema Registry, and retention/compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">5.1</a>–<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>, tying into our <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Lesson 8.3</a>), streaming PostgreSQL’s Write-Ahead Log (WAL) via Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a>), Event Sourcing/CQRS on Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">8.4</a>), and monitoring consumer lag (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>). Notice that <strong>you do not even need Kafka to understand or implement Event Sourcing and CQRS</strong> — they are <em>domain modeling patterns</em> owned by Software Architecture (Chapter 8–9):</p>
<ul>
<li><strong>Event Sourcing (everyday analogy: a bank statement):</strong> Instead of overwriting one mutable row <code>condition = 'AVAILABLE'</code> (losing who broke the oscilloscope last week), you append immutable domain facts (<code>KitRegistered</code> → <code>KitCheckedOut</code> → <code>KitReturnedDamaged</code> → <code>KitRepaired</code>). Current state is computed by replaying the facts; a periodic <strong>Snapshot</strong> acts like a monthly bank balance summary so you do not have to replay five years of history on every read.</li>
<li><strong>CQRS (Command Query Responsibility Segregation):</strong> Separating the <em>write model</em> (strict invariants, event stream) from one or more <em>read models (Projections)</em> shaped specifically for fast UI queries (like a flat <code>maintenance_dashboard</code> table for lab staff). As <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a> shows, CQRS does not require two separate database servers — two tables inside one PostgreSQL or SQLite instance already give you clean read/write separation!</li>
</ul>

<p>Run Demo 2 to see an Event Store, time-travel audit, Snapshot replay optimization, and CQRS Read Model running together on <code>node:sqlite</code>:</p>
<pre><code class="language-bash">node chay/swarch-0-2-neu-da-hoc-khoa-khac/02-event-sourcing-cqrs-domain.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-0-2-neu-da-hoc-khoa-khac/02-event-sourcing-cqrs-domain.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Rehydrate current state from the latest snapshot + only newer tail events</span>
function rehydrateFromSnapshot(streamId: string) {
  const snap = db.prepare('SELECT version, state_json FROM snapshots WHERE stream_id = ?').get(streamId) as
    | { version: number; state_json: string } | undefined;
  let state: KitState = snap
    ? (JSON.parse(snap.state_json) as KitState)
    : { serial: '', sku: '', condition: 'AVAILABLE', holder: null, damageCount: 0, version: 0 };
  const fromVersion = snap ? snap.version : 0;
  const tail = db
    .prepare('SELECT version, payload FROM event_store WHERE stream_id = ? AND version &gt; ? ORDER BY version')
    .all(streamId, fromVersion) as Array&lt;{ version: number; payload: string }&gt;;
  for (const r of tail) state = applyEvent(state, JSON.parse(r.payload) as EquipmentEvent, r.version);
  return { state, replayed: tail.length, snapshotVersion: fromVersion };
}</code></pre>

<div class="out">=== 1. Time-travel audit at version 3 (before repair) ===
  State @v3: {"serial":"OSC-007","sku":"OSCILLOSCOPE-PRO","condition":"DAMAGED","holder":null,"damageCount":1,"version":3}

=== 2. Full replay vs Snapshot replay at latest version 5 ===
  Full replay (5 events):     {"serial":"OSC-007","sku":"OSCILLOSCOPE-PRO","condition":"ON_LOAN","holder":"SE1809","damageCount":1,"version":5}
  Snapshot @v3 + 2 tail events: {"serial":"OSC-007","sku":"OSCILLOSCOPE-PRO","condition":"ON_LOAN","holder":"SE1809","damageCount":1,"version":5}
  States identical: true

=== 3. CQRS Read Model (flat query for lab staff dashboard) ===
  maintenance_dashboard: {"stream_id":"kit-OSC-007","sku":"OSCILLOSCOPE-PRO","current_condition":"ON_LOAN","current_holder":"SE1809","damage_incidents":1,"last_damage_note":"Probe tip bent"}</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Pointing Debezium CDC directly at internal Prisma/JPA domain tables and publishing raw row changes as public Kafka events.</strong> That creates <strong>database coupling in disguise</strong>: the moment Booking renames an internal column or normalizes a table, every downstream consumer (Equipment, Analytics, AI) shatters. Software Architecture’s rule is simple: treat events as a <strong>public API contract</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Lesson 8.3</a>). Point CDC only at a dedicated <code>outbox</code> table carrying clean, versioned payloads (<code>schemaVersion: 'v1'</code>) — never raw internal tables.</p></div>

<p>Let’s enforce that exact boundary automatically with a <strong>fitness function</strong> in CI! Inspect <code>chay/swarch-0-2-neu-da-hoc-khoa-khac/src/booking/</code>: <code>domain/booking-saga.ts</code> holds pure saga logic, <code>contracts/events.ts</code> defines versioned past-tense events, <code>adapters/outbox-relay.ts</code> handles SQLite, and <code>adapters/leaky-cdc-payload.ts</code> deliberately leaks internal DB columns (<code>internal_row_id</code>, <code>prisma_updated_at</code>, <code>raw_sql_status_code</code>) so we can prove our scanner catches it:</p>
<pre><code class="language-bash">node --test chay/swarch-0-2-neu-da-hoc-khoa-khac/04-boundary-ownership.test.ts</code></pre>
<div class="out">✔ booking/domain must stay pure: no infra imports (sqlite, kafka, redis, adapters) (1.314542ms)
✔ public event contracts use past-tense names, per-event schemaVersion, and zero leaked DB columns (0.635125ms)
✔ fitness scanner catches leaked internal DB/ORM columns in leaky-cdc-payload.ts (0.343ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 93.493459</div>

<h3>Trade-offs, industry lessons, and ADR-0004 for LabFlow AI</h3>
<p>Knowing all four courses exist creates a dangerous temptation: cramming Kafka, Debezium CDC, Sagas, CQRS, and Event Sourcing into every capstone feature. Remember what real teams learned in production:</p>
<ul>
<li><strong>Martin Fowler (“What do you mean by Event-Driven?”, 2017):</strong> Engineers constantly argue past each other because they mix up four distinct patterns — <em>Event Notification</em>, <em>Event-Carried State Transfer</em>, <em>Event Sourcing</em>, and <em>CQRS</em>. Naming which one you actually need prevents over-engineering.</li>
<li><strong>Amazon Prime Video (2023, official Prime Video Tech blog):</strong> The Prime Video engineering team reported that moving one audio/video monitoring workflow from a multi-step distributed serverless architecture into a single consolidated process reduced infrastructure costs by more than 90% for that specific workload. The lesson is <em>not</em> "distributed systems are bad" — the lesson is that <strong>infrastructure choices (System Design / Cloud / Kafka) must follow domain boundaries and quality characteristics (Software Architecture)</strong>, never hype.</li>
</ul>

<p><strong>Trade-off checklist — what you gain, what you pay, and when NOT to use these patterns:</strong></p>
<ul>
<li><strong>Saga + Outbox/Inbox:</strong> <em>Gain</em> reliable cross-service workflows with zero distributed locks. <em>Pay</em> eventual consistency in the UI (<code>PENDING_EQUIPMENT</code>), explicit compensation code, and Inbox storage/cleanup. <em>When NOT to use:</em> when Booking and Equipment live inside the same Modular Monolith sharing one PostgreSQL database — a single local ACID transaction is simpler, faster, and strictly consistent! Save Outbox/Saga for crossing a real database boundary or calling external systems (LLM gateways, school legacy APIs, email/notifications).</li>
<li><strong>Event Sourcing + CQRS:</strong> <em>Gain</em> lossless audit trail, time-travel debugging, and tailored read dashboards. <em>Pay</em> schema versioning and upcasting complexity (converting older v1 events into v2 format on read without mutating history), harder ad-hoc queries, and tricky personal-data deletion (privacy compliance). <em>When NOT to use:</em> ordinary CRUD screens (student profiles, room descriptions, static catalogs). Apply Event Sourcing selectively only to high-value audit domains (such as expensive lab oscilloscopes or financial ledgers).</li>
</ul>

<p>Here is a complete <strong>ADR-0004</strong> for LabFlow AI (continuing <code>ADR-0001</code>..<code>ADR-0003</code> from earlier lessons in Section 0 and staying aligned with <code>ADR-0002</code>) ready to copy into <code>docs/adr/0004-consistency-and-event-boundaries.md</code>:</p>
<pre><code class="language-text"># ADR-0004: Consistency strategy across LabFlow (local ACID on shared Postgres, Outbox/Saga across DB/external boundaries, selective Event Sourcing)

- Status: Accepted
- Date: 2026-12-01
- Deciders: LabFlow Architecture Team (Modular Monolith on 1 VPS, 6 GB RAM)

## Context
LabFlow has four domains: Room Booking, Equipment Lending, IoT Telemetry, and AI Report Grading.
We need clear rules for when to use local ACID transactions vs Outbox/Saga vs Event Sourcing,
and how to avoid coupling modules via raw database CDC.

## Options Considered
1. Distributed 2PC across separate service databases — blocks resources on coordinator failure
   and adds heavy operational overhead.
2. Full Kafka + Debezium CDC + Event Sourcing everywhere — excessive complexity for a 4-student
   team on a single 6 GB VPS; slows CRUD features and complicates privacy deletions.
3. Hybrid by consistency boundary (consistent with ADR-0002): synchronous calls through a module’s
   public port (e.g., Booking -&gt; Equipment port.ts) sharing the same PostgreSQL database use a
   single local ACID transaction when immediate consistency is required; Transactional Outbox +
   Idempotent Inbox (with Saga compensation) apply when crossing a separate database, background
   worker process, or external system boundary (IoT/AI workers, LLM gateway, school legacy API,
   notifications, or a future DB split for Equipment — note: teams may also choose async
   in-process/outbox module events like Spring Modulith when prioritizing decoupling over immediate
   consistency); selective Event Sourcing + CQRS Read Model only for the High-Value Equipment Audit Log.

## Decision
Choose Option 3. Public events must live in versioned contract files (schemaVersion: 'v1' on every
event) and be published exclusively from dedicated outbox tables — never raw CDC of internal
Prisma/JPA tables.

## Consequences &amp; Trade-offs
+ Zero distributed-lock stalls; simple CRUD and shared-DB Booking/Equipment calls stay fast and ACID.
+ High-value lab kits retain a complete, tamper-evident history of checkouts, damage, and repairs.
- Team must enforce domain/infra import boundaries and contract hygiene via CI fitness tests.
- UI must handle PENDING_* statuses gracefully on async cross-boundary steps.

## Verification
CI runs 'node --test' (and ArchUnit in Spring Boot) to block infra imports in domain packages,
require schemaVersion on every public event, and scan public event contracts for leaked DB columns.</code></pre>

<h3>Which course to open when a real question hits you</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Need to split domains, define invariants, write ADRs, or choose a style?</div><div class="lz-nsub">Stay right here in <strong>Software Architecture</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Lesson 0.3</a> next, then Ch.1–Ch.14) and track progress on <a href="/roadmap/software-architect">/roadmap/software-architect</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Need capacity math (QPS/storage), Design Docs, caching, or sharding at scale?</div><div class="lz-nsub">Open <a href="/courses/system-design">System Design</a> (currently being authored) and follow <a href="/roadmap/system-design">/roadmap/system-design</a> alongside <a href="/courses/api-design">API Design</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Need formal failure theory (CAP, Raft, clocks, fencing tokens, 2PC proofs)?</div><div class="lz-nsub">Open <a href="/courses/distributed-systems">Distributed Systems</a> (Ch.8 connects straight into our <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-1-neu-da-hoc">Lesson 9.1</a> bridge).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Need Kafka partition tuning, Debezium WAL connectors, or background job queues?</div><div class="lz-nsub">Open <a href="/courses/kafka">Apache Kafka</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, and later <a href="/courses/cloud-architecture">Cloud Architecture</a> — all mapped inside <a href="/roadmap/backend">/roadmap/backend</a>.</div></div></div>
</div>

<h3>How companies actually do this</h3>
<ul>
<li><strong>Design Docs and ADRs live side by side in Git:</strong> Engineering teams typically keep project proposals under <code>docs/rfcs/</code> (written before a major epic, reviewed once) and atomic decisions under <code>docs/adr/</code> (short, numbered, permanent history). Both are linked from pull requests so future engineers understand the "why".</li>
<li><strong>Outbox on Postgres first, Kafka + Debezium later:</strong> Experienced teams rarely start a fresh product by provisioning a Kafka cluster and Debezium Connect. They put an <code>outbox</code> table and a small polling worker on PostgreSQL first; only when throughput or fan-out to many downstream teams grows do they swap the polling relay for Debezium CDC — without touching domain code!</li>
<li><strong>Contract-first event reviews:</strong> Before publishing a cross-team event, the producer proposes a versioned JSON Schema or AsyncAPI spec reviewed by consumer teams — explicitly banning raw ORM/DB column dumps from CDC streams.</li>
<li><strong>Clear review roles in cross-team architecture meetings (including outsourcing projects at FPT Software):</strong> SRE/infra reviewers challenge capacity, timeouts, and blast radius (System Design / Distributed Systems); data-platform engineers check topic partitioning and consumer lag (Kafka); the Software Architect defends domain boundaries, invariants, and compensation semantics.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT]</strong> <em>"In a backend team, what is the practical difference between a Design Doc and an Architecture Decision Record (ADR)? When do you write each?"</em><br>
<strong>Model answer:</strong> A Design Doc proposes how to build a whole feature or system (scope, capacity estimates, APIs, rollout plan) and freezes once shipped. An ADR records one specific hard-to-reverse decision (context, rejected alternatives, trade-offs) and stays alive as an append-only decision log in Git — if replaced later, a new ADR marks the old one <code>Superseded</code>.<br>
<strong>Follow-up "why":</strong> <em>"Why bother keeping rejected options inside an ADR?"</em> → So a new teammate six months later does not waste two weeks re-proposing an option that already failed a key constraint.<br>
<strong>Common mistake:</strong> Saying "they are the same document with different names" or "only senior architects write ADRs".</li>

<li><strong>[Fresher / 1 year]</strong> <em>"Why do distributed services avoid Two-Phase Commit (2PC) across databases and prefer a Saga with Transactional Outbox and Inbox instead?"</em><br>
<strong>Model answer:</strong> 2PC is a blocking protocol: if the coordinator crashes after participants lock rows in Phase 1, those resources stay frozen in-doubt and block other users. A Saga keeps every step inside a short local ACID transaction using a semantic lock (like <code>PENDING_EQUIPMENT</code>), publishes reliably via local Outbox, deduplicates retries via an idempotent Inbox, and handles downstream failures with explicit business compensation.<br>
<strong>Follow-up "why":</strong> <em>"What happens if you implement Outbox on the producer side but forget the Inbox on the consumer side?"</em> → At-least-once delivery or a replayed message runs the consumer twice (e.g., deducting inventory or charging a card twice).<br>
<strong>Common mistake:</strong> Claiming a Saga gives automatic SQL rollback across microservices (Saga compensation is an explicit <em>forward</em> business action, not a DB rollback).</li>

<li><strong>[1–2 years]</strong> <em>"A team turned on Debezium CDC on their PostgreSQL <code>bookings</code> table and told three other services to consume that Kafka topic directly. What architectural risk did they create, and how would you fix it?"</em><br>
<strong>Model answer:</strong> They created hidden schema coupling: internal table columns and ORM structure became an accidental public API, so refactoring Booking’s database breaks three downstream services. The fix is the Outbox + CDC pattern: write explicit, versioned domain events (<code>schemaVersion: 'v1'</code>) into a dedicated <code>outbox</code> table in the same transaction, and point Debezium only at the <code>outbox</code> table.<br>
<strong>Follow-up "why":</strong> <em>"How do you prevent a developer from slipping an internal column back into the event contract later?"</em> → Enforce event schemas (JSON Schema / AsyncAPI) and automated CI fitness tests checking contract fields and domain imports.<br>
<strong>Common mistake:</strong> Answering only about Kafka partitions or Debezium WAL settings while missing the domain-coupling flaw.</li>

<li><strong>[3+ years / Senior]</strong> <em>"A teammate wants to apply Event Sourcing + CQRS + Kafka across our entire LabFlow capstone so it looks ‘enterprise’. How do you push back constructively?"</em><br>
<strong>Model answer:</strong> Frame the discussion in trade-offs and driving characteristics, not taste. Ask which subdomain truly requires an immutable audit log or time-travel replay. Propose keeping ordinary CRUD modules (room catalogs, profiles) as simple relational tables in a Modular Monolith with local ACID transactions, using Outbox only at real async/external boundaries, and applying Event Sourcing + CQRS selectively only where audit value justifies upcasting and privacy-deletion costs (e.g., high-value equipment ledger) — then record the consensus in an ADR.<br>
<strong>Follow-up "why":</strong> <em>"Can you use CQRS without running two separate database engines or Kafka?"</em> → Yes — separating write operations from a denormalized read table inside the same PostgreSQL database already delivers CQRS benefits without distributed ops overhead.<br>
<strong>Common mistake:</strong> Either saying "yes, Event Sourcing is always cleaner" or dismissing it emotionally without analyzing subdomain needs and trade-offs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/swarch-0-2-neu-da-hoc-khoa-khac/01-2pc-vs-domain-saga.ts</code>. Insert a third booking <code>requestLabBooking('BK-103', 'SE1803', 'LAB-A303', 'IOT-SENSOR-KIT', 1)</code> followed by <code>relayBookingToEquipment(true)</code> and <code>relayEquipmentToBooking()</code> <strong>right after Case B (<code>BK-102</code>), before the <code>const finalBookings = ...</code> line</strong>. Verify that <code>BK-103</code> succeeds with <code>available_qty = 0</code> even with duplicate delivery enabled.</li>
<li>Run <code>node chay/swarch-0-2-neu-da-hoc-khoa-khac/02-event-sourcing-cqrs-domain.ts</code>. Insert event version 6: <code>appendEvent(streamId, 6, { type: 'KitReturnedDamaged', studentId: 'SE1809', note: 'Power cord frayed' })</code> <strong>right after <code>appendEvent(streamId, 5, ...)</code>, before the <code>const full = rehydrateFull(...)</code> line</strong>. Re-run and verify that snapshot replay processes <code>3 tail events</code>, states remain identical, and <code>maintenance_dashboard</code> shows <code>damage_incidents: 2</code>.</li>
<li>Run <code>node --test chay/swarch-0-2-neu-da-hoc-khoa-khac/04-boundary-ownership.test.ts</code>. Temporarily add <code>import { DatabaseSync } from 'node:sqlite';</code> to <code>chay/swarch-0-2-neu-da-hoc-khoa-khac/src/booking/domain/booking-saga.ts</code>, run the test to watch test #1 turn red immediately, then revert it back to green.</li>
<li>(Optional if JDK 21 is installed) Run <code>java chay/swarch-0-2-neu-da-hoc-khoa-khac/03-JavaSagaStateDemo.java</code> and compare its <code>sealed interface SagaReply</code> with the TypeScript contracts in <code>src/booking/contracts/events.ts</code>. Copy <code>ADR-0004</code> into your project’s <code>docs/adr/</code> folder and customize which modules stay local ACID vs which need Outbox/Event Sourcing.</li>
</ol>
<p><strong>Done when:</strong> Demo 1 prints <code>"available_qty":0</code> for <code>BK-103</code> with duplicate ignored; Demo 2 prints <code>"damage_incidents":2</code> and <code>States identical: true</code>; Demo 4 fails test #1 when you add the forbidden SQLite import and returns to <code>pass 3 / fail 0</code> after reverting; and your repo contains a customized <code>ADR-0004</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Design Doc</span><span class="v">A project-scoped engineering proposal (goals, capacity math, rollout, risks) typical of System Design before building a major feature.</span></div>
<div class="kv"><span class="k">Two-Phase Commit (2PC)</span><span class="v">A distributed commit protocol (Prepare then Commit) that blocks locked resources if the coordinator crashes mid-flight.</span></div>
<div class="kv"><span class="k">Saga Compensation</span><span class="v">An explicit forward business action (such as cancelling a pending booking) executed to undo an earlier Saga step when a later step fails.</span></div>
<div class="kv"><span class="k">Transactional Inbox</span><span class="v">A consumer-side table recording processed <code>event_id</code>s in the same local transaction so duplicate or replayed messages never apply twice.</span></div>
<div class="kv"><span class="k">Change Data Capture (CDC)</span><span class="v">Streaming database write-ahead log (WAL) changes (e.g., via Debezium) to a broker — safest when pointed at an Outbox table rather than raw internal tables.</span></div>
<div class="kv"><span class="k">Event Sourcing</span><span class="v">Storing an entity’s full sequence of immutable domain events instead of overwriting one current-state row, often paired with periodic Snapshots.</span></div>
<div class="kv"><span class="k">CQRS Projection</span><span class="v">A dedicated read model updated from domain events and shaped specifically for fast UI/reporting queries, separate from write-side invariants.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>System Design, Distributed Systems, Kafka, and Software Architecture share terms like ADR, Outbox, Saga, CDC, and Event Sourcing, but each owns a distinct lens: scale, failure theory, log plumbing, and domain/design decisions.</li>
<li>Design Docs propose a feature build (System Design), while ADRs preserve atomic hard-to-reverse decisions permanently in Git (Software Architecture).</li>
<li>Two-Phase Commit blocks resources when a coordinator crashes; a Domain Saga combines local ACID transactions, semantic locks, Outbox, Idempotent Inbox, and explicit business compensations.</li>
<li>Event Sourcing (with Snapshots) and CQRS Read Models are domain design patterns — you can run them cleanly on a single relational database without requiring Kafka.</li>
<li>Never point raw CDC directly at internal ORM tables as a public event stream; publish explicit versioned Event Contracts from an Outbox table and guard the boundary with CI fitness tests.</li>
<li>Always weigh trade-offs: keep local ACID transactions and simple CRUD wherever they suffice, and apply Saga/Outbox or Event Sourcing selectively — documented in an ADR.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Official templates, lifecycle conventions, and tooling for storing architecture decisions in Git alongside Design Docs.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">The foundational article introducing lightweight, version-controlled ADRs and why Superseded decisions stay in history.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox Pattern — Chris Richardson</span><span class="lc-sub">Reference guide comparing polling publishers and transaction log tailing (CDC) to eliminate dual-write bugs.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Cloud Design Patterns — Azure Architecture Center</span><span class="lc-sub">Official reference catalog covering Saga, Compensating Transaction, CQRS, and Event Sourcing trade-offs.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices — James Lewis &amp; Martin Fowler (2014)</span><span class="lc-sub">Foundational guide explaining decentralized data ownership, smart endpoints, and evolutionary design trade-offs.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech Blog (2023): Scaling Up Audio/Video Monitoring</span><span class="lc-sub">Official engineering case study showing why infrastructure style must match domain workload rather than defaulting to distributed steps.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Official guide to keeping system, container, and component views cleanly separated from infrastructure noise.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Phân ranh chủ đề giữa các khoá</span>
<h2>Bốn khoá học dùng chung một loạt từ khoá — đây là ranh giới khoá nào sở hữu quyết định nào để bạn không trộn hạ tầng với mô hình miền</h2>
<p class="lead">Mở đề cương bốn khoá <strong>System Design</strong> (Thiết kế hệ thống), <strong>Distributed Systems</strong> (Hệ thống phân tán), <strong>Apache Kafka</strong> và <strong>Software Architecture</strong> (Kiến trúc phần mềm), bạn sẽ thấy cùng một loạt thuật ngữ lặp lại: <em>ADR, monolith vs microservices, outbox, saga, CDC, CQRS, event sourcing</em>. Đó KHÔNG phải là sự trùng lặp — mà là bốn kỹ sư đeo bốn cặp kính khác nhau cùng nhìn vào một tính năng. Bài này vạch ranh giới sở hữu rành mạch giữa bốn khoá và chứng minh sự khác biệt bằng mã chạy thật bằng Node.js (<code>node:sqlite</code>), Java 21 và bộ kiểm tự động (fitness function) trên dự án LabFlow AI.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá đã xuất bản trên web (ở mức cài đặt/công cụ — ta <strong>không</strong> giảng lại ví dụ của các bài đó): <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5</a> đã cài cache-aside và transactional outbox trên PostgreSQL đẩy thông báo qua Redis Stream; <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> đã dựng bộ relay outbox với RabbitMQ và cố tình làm hỏng nó; <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1</a> đã dạy API bất đồng bộ <code>202 Accepted</code>; còn <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Mốc 17</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2</a> đã cho bạn viết những bản ADR đầu tiên. Trong khi đó, các khoá <a href="/courses/system-design">System Design</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/kafka">Apache Kafka</a> và <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> hiện đang được biên soạn song song — nên mọi khái niệm nhắc tới từ đề cương của chúng đều được giải thích từ con số 0 ngay trong bài này để bạn tự học trọn vẹn 100%.</p></div>

<h3>Bản đồ bốn cặp kính: bốn kỹ sư cùng đứng trước một tính năng LabFlow</h3>
<p>Hãy liên tưởng tới việc xây một nhà ga tàu cao tốc: bốn chuyên gia cùng nhìn một bản vẽ, nhưng mỗi người chịu trách nhiệm chặn một nhóm thảm hoạ khác nhau. Bây giờ đặt đúng tính năng quen thuộc của LabFlow lên bàn: <em>“Sinh viên đặt phòng Lab A301 kèm mượn hai bộ kit cảm biến IoT.”</em> Xem bốn khoá đặt bốn câu hỏi khác hẳn nhau thế nào:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Software Architecture (Khoá này)</span><span class="lz-v"><strong>Quyết định thiết kế &amp; mô hình miền:</strong> Chia hệ thống thành những Bounded Context (ngữ cảnh giới hạn) nào (Đặt phòng vs Kho thiết bị)? Bất biến nào tuyệt đối không được vỡ? Hợp đồng sự kiện công khai (Event Contract) có phiên bản trông ra sao? Bước 2 hỏng thì hành động bù trừ nghiệp vụ (Saga compensation) là gì? Vì sao chọn đánh đổi này (ADR)?</span></div>
<div class="lz-layer"><span class="lz-k">System Design (Quy mô, Ch.2, 6, 8–9, 12)</span><span class="lz-v"><strong>Tải, năng lực &amp; tài liệu đề xuất:</strong> Khi 50 trường cùng đặt phòng tuần thi, hệ chịu bao nhiêu QPS (Queries Per Second — số truy vấn mỗi giây), đặt cache/bản sao đọc/hàng đợi ở đâu, viết Design Doc ước lượng dung lượng ra sao, và ngưỡng tải nào mới đáng tách nguyên khối?</span></div>
<div class="lz-layer"><span class="lz-k">Distributed Systems (Ch.0–1, 5, 8)</span><span class="lz-v"><strong>Vật lý của hỏng hóc một phần:</strong> Vì sao các ngộ nhận mạng và hỏng một phần làm vỡ giả định? Vì sao ghi kép (dual-write) mất dữ liệu khi máy sập? Vì sao cam kết hai pha (2PC) bị treo khoá (blocking)? Bảo chứng nhất quán và phục hồi nào làm outbox, inbox và saga an toàn qua mạng không tin cậy?</span></div>
<div class="lz-layer"><span class="lz-k">Apache Kafka (Ch.2, 4–5, 7–9)</span><span class="lz-v"><strong>Cơ chế nhật ký &amp; ống dẫn CDC:</strong> Chia bao nhiêu partition và chọn khoá nào để giữ thứ tự (Ch.2, Ch.5)? Consumer idempotent, DLQ và Schema Registry vận hành thế nào (Ch.4–5)? Debezium đọc WAL (Write-Ahead Log — nhật ký ghi-trước trên đĩa của CSDL) của PostgreSQL đẩy vào topic Kafka ra sao (Ch.7–8)? Lưu trữ (retention), nén log (compaction) và độ trễ consumer (lag) xử lý thế nào (Ch.5, Ch.9)?</span></div>
</div>

<table>
<thead>
<tr><th>Chủ đề giao nhau</th><th>System Design (đang biên soạn)</th><th>Distributed Systems (đang biên soạn)</th><th>Apache Kafka (đang biên soạn)</th><th>Software Architecture (KHOÁ NÀY sở hữu)</th></tr>
</thead>
<tbody>
<tr><td><strong>Design Doc &amp; ADR</strong></td><td>Viết tài liệu đề xuất dự án Design Doc (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>) &amp; nhắc nhanh ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>).</td><td>Không phải trọng tâm (chủ yếu đọc báo cáo hậu kiểm sự cố).</td><td>Không phải trọng tâm.</td><td>Vòng đời <strong>ADR đầy đủ</strong> (MADR, trạng thái <code>Superseded</code>, phương án bị loại, review), <strong>C4 + arc42</strong> và <strong>RFC</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">2.5</a>).</td></tr>
<tr><td><strong>Monolith vs Microservices</strong></td><td>Nút cổ chai mở rộng, cấu trúc triển khai và di chuyển quy mô lớn (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>).</td><td>Tám ngộ nhận về tính toán phân tán (<a href="/courses/distributed-systems/learn?lessonSlug=dist-0-2-nga-nhan">0.2</a>) và hỏng một phần/hỏng dây chuyền (<a href="/courses/distributed-systems/learn?lessonSlug=dist-1-3-partial-failure">1.3</a>).</td><td>Khoá chia partition (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">2.2</a>), số partition &amp; đặt tên topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">5.2</a>) và trục sự kiện liên dịch vụ.</td><td>Ranh giới <strong>Modular Monolith</strong>, architectural quantum (lượng tử kiến trúc — khối nhỏ nhất có thể triển khai độc lập kèm CSDL của nó), bảng chấm sao đánh đổi, Bounded Context ≠ microservice và Strangler Fig (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">4.5</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">6.3</a>).</td></tr>
<tr><td><strong>2PC, Dual-Write &amp; Outbox</strong></td><td>Idempotency/đối soát thanh toán (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>) và bài toán đặt chỗ chịu tải cao (Ch.8–9).</td><td>Lý thuyết: bài toán ghi kép (<a href="/courses/distributed-systems/learn?lessonSlug=dist-8-1-dual-write">8.1</a>), 2PC bị chặn (<a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">8.2</a>), vì sao outbox/CDC đúng (<a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">8.4</a>).</td><td>Consumer idempotent &amp; DLQ (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">4.4</a>), schema sự kiện &amp; Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">5.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">5.3</a>) và Debezium CDC từ WAL PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a>).</td><td>Quyết định <strong>khi nào ACID cục bộ là đủ</strong>, thiết kế Outbox + <strong>Inbox</strong> trong ứng dụng, giấu lược đồ bảng nội bộ sau Hợp đồng sự kiện có phiên bản (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">8.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3</a>).</td></tr>
<tr><td><strong>Saga</strong></td><td>Luồng giữ chỗ → thanh toán → xác nhận có hết hạn và bù trừ khi mở bán vé (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a>).</td><td>Các kiểu hỏng hóc và bất biến phục hồi xuyên nút (<a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">8.3</a>).</td><td>Khoá chia partition (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">2.2</a>), consumer idempotent/DLQ (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">4.4</a>) và topic mang sự kiện vũ đạo (choreography) hoặc lệnh điều phối (orchestration).</td><td>Mô hình hoá <strong>bước bù trừ được (compensatable), bước chốt (pivot — điểm không quay đầu của Saga), bước thử lại được (retriable)</strong>, khoá ngữ nghĩa (<code>PENDING_*</code>), vũ đạo (choreography — các dịch vụ tự nghe sự kiện phản ứng) vs điều phối (orchestration — có bộ điều phối trung tâm), và khi nào dùng Temporal/Camunda (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-6-workflow-engine">9.6</a>).</td></tr>
<tr><td><strong>CQRS &amp; Event Sourcing</strong></td><td>Tách bản sao đọc (<a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">2.4</a>) và bảng feed phi chuẩn hoá ở quy mô lớn (<a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">6.1</a>).</td><td>Đảm bảo nhất quán tuyến tính (linearizable) vs nhất quán cuối cùng (<a href="/courses/distributed-systems/learn?lessonSlug=dist-5-3-mo-hinh">5.3</a>).</td><td>Thời gian lưu &amp; log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>), Event Sourcing/CQRS trên Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">8.4</a>) và giám sát consumer lag (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>).</td><td>Bốn nghĩa event-driven của Fowler, thiết kế <strong>mô hình đọc (projection)</strong>, <strong>snapshot</strong>, upcasting (biến đổi sự kiện v1 cũ sang định dạng v2 lúc đọc lại mà không sửa lịch sử), UX cho nhất quán cuối cùng và khi nào CRUD tốt hơn (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">8.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">9.4</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">9.5</a>).</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vẽ một sơ đồ hộp kiểu System Design có đủ Kafka, Redis và năm microservice rồi tưởng là đã xong Software Architecture.</strong> Sơ đồ hạ tầng chỉ cho biết <em>gói tin đi qua máy nào</em>, không hề nói <em>ai sở hữu luật nghiệp vụ nào</em>. Nếu đặt Kafka giữa năm dịch vụ mà không chốt Bounded Context, Aggregate, Hợp đồng sự kiện có phiên bản và hành động bù trừ Saga, lập trình viên vẫn để lộ bảng dữ liệu nội bộ qua lại và tạo ra một khối nguyên khối phân tán giòn gãy (distributed monolith) — chỉ có thêm hàng tá tệp YAML và hoá đơn máy chủ đắt đỏ hơn.</p></div>

<h3>Cặp kính 1 — System Design Ch.12 (Design Doc, ADR, Monolith vs Microservices) so với Software Architecture</h3>
<p>Vì sao cả System Design lẫn Software Architecture đều nói về Design Doc, ADR và monolith? Hãy liên tưởng đời thường: <strong>Design Doc (tài liệu thiết kế đề xuất)</strong> giống <strong>hồ sơ xin phép sửa nhà trước khi thi công</strong>, còn <strong>ADR (Architecture Decision Record — bản ghi quyết định kiến trúc)</strong> giống <strong>biên bản kỹ thuật đã ký</strong> giải thích vì sao đúng chiếc dầm chịu lực số 3 lại đổ thép thay vì dùng gỗ:</p>
<ul>
<li><strong>Design Doc (System Design sở hữu, sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>):</strong> Gắn với <em>một dự án hoặc đợt ra mắt tính năng lớn</em> (3–10 trang). Nó nêu mục tiêu, ngoài phạm vi, ước lượng tải QPS/dung lượng, API, kế hoạch phát hành từng bước và rủi ro vận hành. Tính năng xong thì Design Doc đóng băng lại làm tài liệu tham chiếu.</li>
<li><strong>ADR (khoá này đi sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>):</strong> Gắn với <em>một quyết định nguyên tử khó đảo ngược</em> (1–2 trang) lưu ngay trong Git ở <code>docs/adr/</code>. Nó ghi rõ Bối cảnh, các Phương án bị loại, Quyết định và Đánh đổi. Một năm sau bối cảnh đổi thì không bao giờ xoá ADR cũ — bạn viết ADR mới đánh dấu bản cũ là <code>Superseded</code> (đã bị thay thế).</li>
<li><strong>Monolith vs Microservices:</strong> System Design (sẽ học ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>) hỏi <em>“Một máy chủ có gánh nổi đỉnh tải QPS và lưu trữ không?”</em> Còn Software Architecture (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Ch.3</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Ch.4</a>) hỏi <em>“Làm sao giữ Đặt phòng và Kho thiết bị tách bạch ngay trong một mã nguồn (Modular Monolith), architectural quantum (khối triển khai độc lập kèm CSDL của nó) nằm ở đâu, và đội 4 người có đủ sức gánh chi phí vận hành qua mạng hay không?”</em></li>
</ul>

<div class="note-ct"><p><strong>Ví dụ thật ngay trên cuongthai.com (cặp kính System Design vs cặp kính Software Architecture):</strong> <code>cuongthai.com</code> chạy Next.js, Express, PostgreSQL và Redis bằng Docker Compose trên MỘT VPS 6 GB RAM sau Cloudflare và nginx, còn ảnh Docker được <strong>build ở máy nhà (12 nhân / 31 GB RAM)</strong>, đẩy lên registry để VPS chỉ kéo về và tráo container. Nhìn bằng kính <em>System Design</em>, quyết định đó gỡ đúng nút thắt tài nguyên: build ngay trên VPS từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>), cache build phình tới 7,6 GB trên cùng ổ đĩa chứa PostgreSQL, và ngày <code>18/08/2026</code> một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa trống tụt còn 1,8 GB. Nhìn bằng kính <em>Software Architecture</em>, cách làm đó được chốt thành một <strong>ADR về biên triển khai (deployment boundary)</strong> đi kèm cửa kiểm smoke-test sau deploy chặn lỗi 404 (rút ra sau sự cố ngày <code>02/07/2026</code> khi bản dựng dở thiếu route <code>/api/v1/gifs</code>) và chốt kiểm trước khi đẩy ảnh (rút ra sau ngày <code>18/08/2026</code> khi dựng nhầm Dockerfile nền Alpine/musl làm hỏng engine Prisma bản glibc khiến API chết 502 khoảng bảy phút). Hai cặp kính bổ sung cho nhau — cái này không thay được cái kia.</p></div>

<p><strong>Nếu… thì sao?</strong> Giả sử nhóm đồ án SWP391/SEP490 của bạn viết một bản Design Doc dài 12 trang ước lượng tải cho 50 trường rất bài bản và chọn Modular Monolith, nhưng quên viết ADR về quyền sở hữu dữ liệu. Sáu tháng sau lúc bảo trì (hoặc khi một bạn thực tập sinh mới vào đội ở FPT Software), ai đó viết câu SQL <code>JOIN</code> thẳng từ module Đặt phòng vào bảng tồn kho nội bộ của module Thiết bị vì “đỡ tốn một lệnh gọi”. Bản Design Doc cũ không giải thích <em>vì sao</em> cấm join chéo bảng — và thiếu ADR kèm fitness function trong CI, ranh giới kiến trúc âm thầm tan rã.</p>

<h3>Cặp kính 2 — Distributed Systems Ch.8 (2PC, Dual-Write, Saga, Outbox lý thuyết) → Thiết kế Domain Saga + Inbox chạy thật</h3>
<p>Ở khoá <a href="/courses/distributed-systems">Distributed Systems</a> (Chương 8: <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-1-dual-write">8.1 Ghi kép</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">8.2 2PC</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">8.3 Saga</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">8.4 Outbox/CDC</a> — sẽ học chi tiết ở mức lý thuyết), bạn sẽ thấy <em>vì sao</em> giao dịch nguyên tử qua nhiều máy hỏng khi mạng đứt đoạn. Dưới đây là phần nền tự đủ bằng lời đời thường trước khi ta chuyển sang thiết kế mô hình miền:</p>
<ul>
<li><strong>Two-Phase Commit (2PC — cam kết hai pha):</strong> Hãy tưởng tượng cô thư ký gọi điện cho cả Phòng Đào tạo lẫn Kho Thiết bị: <em>“Pha 1: các anh khoá chặt Phòng A301 và 2 bộ cảm biến, cấm cho ai mượn để đợi tôi chốt.”</em> Đúng lúc chuẩn bị gọi <em>Pha 2 (Commit)</em> thì điện thoại cô thư ký sập nguồn. Cả hai phòng đứng im giữ khoá không dám mở — sinh viên khác đến đặt Phòng A301 cũng bị chặn đứng. Vì vậy trong hệ phân tán, 2PC gọi là <strong>giao thức chặn (blocking protocol)</strong>.</li>
<li><strong>Dual-Write (ghi kép):</strong> Nếu Đặt phòng ghi xong vào CSDL của mình rồi mới gọi mạng sang Kho Thiết bị (hoặc đẩy thẳng lên broker), máy sập đúng giữa hai dòng là Đặt phòng báo thành công còn Kho Thiết bị chẳng hay biết gì.</li>
<li><strong>Software Architecture làm gì tiếp theo (Chương 9, <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">9.2</a>–<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">9.3</a>):</strong> Biến lý thuyết thành <strong>thiết kế miền</strong>. Thay vì giữ khoá xuyên CSDL, Đặt phòng lưu đơn ở trạng thái <em>khoá ngữ nghĩa</em> (<code>PENDING_EQUIPMENT</code> — đang chờ thiết bị) cùng một dòng sự kiện <code>LabBookingRequested</code> vào bảng <code>outbox</code> cục bộ trong <strong>MỘT giao dịch ACID</strong>. Kho Thiết bị đọc sự kiện qua bảng <strong>Inbox chống xử lý trùng (Idempotent Inbox)</strong>. Nếu hết thiết bị, không có lệnh <code>ROLLBACK</code> SQL nào vươn sang dịch vụ Đặt phòng được — Đặt phòng chạy một <strong>hành động bù trừ nghiệp vụ (Saga compensation)</strong> rõ ràng để chuyển đơn sang <code>CANCELLED_EQUIPMENT_SHORTAGE</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Đặt phòng</span><span class="lz-t">PENDING + Outbox cục bộ</span><span class="lz-d">BookingContext lưu đơn ở trạng thái <code>PENDING_EQUIPMENT</code> và chèn <code>LabBookingRequested</code> vào bảng outbox trong cùng một giao dịch SQLite/Postgres.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Relay</span><span class="lz-t">Giao ít nhất một lần</span><span class="lz-d">Bộ chuyển tiếp đẩy các dòng outbox chưa phát sang EquipmentContext. Khi mạng chập chờn và thử lại, cùng một <code>event_id</code> có thể tới hai lần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Thiết bị</span><span class="lz-t">Khử trùng bằng Inbox</span><span class="lz-d">EquipmentContext kiểm tra <code>inbox_processed</code> trong giao dịch cục bộ: tin trùng bị bỏ qua êm; đủ hàng thì phát <code>EquipmentReserved</code>, thiếu hàng thì phát <code>EquipmentReservationRejected</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Đặt phòng</span><span class="lz-t">Xác nhận hoặc Bù trừ</span><span class="lz-d">Nhận <code>EquipmentReserved</code> → chuyển <code>CONFIRMED</code>. Nhận từ chối → chạy hành động bù trừ nghiệp vụ sang <code>CANCELLED_EQUIPMENT_SHORTAGE</code> mà không bao giờ giữ khoá phân tán.</span></div>
</div>

<p><strong>Góc kẻ xấu / lỗi phát lại (Replay):</strong> Dưới cơ chế giao ít nhất một lần (at-least-once) — hoặc khi kẻ xấu bắt được gói sự kiện/webhook rồi gửi lặp lại 5 lần — bất kỳ bên nhận nào thiếu bảng <strong>Inbox chống trùng</strong> sẽ trừ kho thiết bị tới 5 lần cho đúng một đơn đặt phòng! Chạy Thí nghiệm 1 trên máy bạn để xem cả cảnh điều phối viên 2PC sập làm treo khoá lẫn bản Domain Saga + Outbox + Inbox chạy trên hai CSDL SQLite tách biệt (trên Node 22 cũ hơn <code>22.18</code>, thêm cờ <code>--experimental-strip-types</code>):</p>
<pre><code class="language-bash">node chay/swarch-0-2-neu-da-hoc-khoa-khac/01-2pc-vs-domain-saga.ts</code></pre>

<p>Trích đoạn cốt lõi trong <code>chay/swarch-0-2-neu-da-hoc-khoa-khac/01-2pc-vs-domain-saga.ts</code> (tệp đầy đủ chạy ngay trong repo — chiều nhận phản hồi ở <code>BookingContext</code> cũng kiểm <code>inbox_processed</code> đối xứng và cập nhật có điều kiện <code>WHERE id = ? AND status = 'PENDING_EQUIPMENT'</code> để tin trễ/trùng không bao giờ ghi đè trạng thái kết thúc):</p>
<pre><code class="language-typescript"><span class="tok-comment">// Bên trong EquipmentContext: chèn Inbox nguyên tử chặn trừ kho 2 lần khi sự kiện đến trùng</span>
function handleEquipmentInboxEvent(eventId: string, payloadJson: string) {
  const payload = JSON.parse(payloadJson) as { bookingId: string; kitSku: string; qty: number; schemaVersion: string };
  equipmentDb.exec('BEGIN');
  try {
    const inserted = equipmentDb
      .prepare('INSERT OR IGNORE INTO inbox_processed (event_id, processed_at) VALUES (?, ?)')
      .run(eventId, '2026-12-01T10:00:00Z');
    if (inserted.changes === 0) {
      equipmentDb.exec('COMMIT');
      console.log(&#96;  [EquipmentContext] DUPLICATE &#36;{eventId} ignored by Inbox (stock untouched)&#96;);
      return;
    }
    const row = equipmentDb.prepare('SELECT available_qty FROM inventory WHERE sku = ?').get(payload.kitSku) as {
      available_qty: number;
    };
    if (row.available_qty &gt;= payload.qty) {
      equipmentDb.prepare('UPDATE inventory SET available_qty = available_qty - ? WHERE sku = ?').run(payload.qty, payload.kitSku);
      equipmentDb.prepare('INSERT INTO outbox (event_id, event_type, payload) VALUES (?, ?, ?)').run(
        &#96;evt-res-&#36;{payload.bookingId}&#96;, 'EquipmentReserved',
        JSON.stringify({ bookingId: payload.bookingId, qty: payload.qty, schemaVersion: 'v1' }),
      );
    } else {
      equipmentDb.prepare('INSERT INTO outbox (event_id, event_type, payload) VALUES (?, ?, ?)').run(
        &#96;evt-rej-&#36;{payload.bookingId}&#96;, 'EquipmentReservationRejected',
        JSON.stringify({ bookingId: payload.bookingId, reason: 'INSUFFICIENT_STOCK', available: row.available_qty, schemaVersion: 'v1' }),
      );
    }
    equipmentDb.exec('COMMIT');
  } catch (err) { equipmentDb.exec('ROLLBACK'); throw err; }
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — kết quả logic hoàn toàn tất định):</p>
<div class="out">=== 1. Two-Phase Commit (2PC) coordinator crash -&gt; resources blocked ===
  [BK-2PC-01] Phase 1 PREPARE OK -&gt; LAB-A301 and IOT-SENSOR-KIT are LOCKED
  [BK-2PC-01] COORDINATOR CRASHED before Phase 2 COMMIT!
  [BK-2PC-02] BLOCKED: LAB-A301 is held in-doubt by crashed 2PC coordinator

=== 2. Domain Saga + Transactional Outbox + Idempotent Inbox (SQLite) ===
  [BookingContext] Created BK-101 (status=PENDING_EQUIPMENT) + outbox evt-req-BK-101
  [EquipmentContext] Reserved 2 x IOT-SENSOR-KIT for BK-101 (remaining=1)
  [EquipmentContext] DUPLICATE evt-req-BK-101 ignored by Inbox (stock untouched)
  [BookingContext] Saga completed -&gt; BK-101 status=CONFIRMED
  [BookingContext] DUPLICATE reply evt-res-BK-101 ignored by Inbox (state untouched)
  [BookingContext] Created BK-102 (status=PENDING_EQUIPMENT) + outbox evt-req-BK-102
  [EquipmentContext] REJECTED BK-102: requested 5, available 1
  [BookingContext] Compensation executed -&gt; BK-102 status=CANCELLED_EQUIPMENT_SHORTAGE (INSUFFICIENT_STOCK)
  Final bookings: [{"id":"BK-101","status":"CONFIRMED"},{"id":"BK-102","status":"CANCELLED_EQUIPMENT_SHORTAGE"}]
  Final equipment stock: [{"sku":"IOT-SENSOR-KIT","available_qty":1}]</div>

<p>Nhìn kỹ các dòng cuối: dù cả <code>evt-req-BK-101</code> lẫn phản hồi <code>evt-res-BK-101</code> đều cố tình bị giao <strong>hai lần</strong>, tồn kho vẫn chỉ giảm từ 3 xuống 1 (không tụt về -1) và trạng thái đơn giữ nguyên. Để ý thêm mọi sự kiện công khai ghi vào <code>outbox</code> đều mang <code>schemaVersion: 'v1'</code>, và <code>BookingContext</code> chỉ đổi trạng thái khi khớp <code>WHERE id = ? AND status = 'PENDING_EQUIPMENT'</code>. Khi <code>BK-102</code> xin 5 bộ kit, Kho Thiết bị từ chối gọn gàng rồi Đặt phòng tự chạy bù trừ nghiệp vụ sang <code>CANCELLED_EQUIPMENT_SHORTAGE</code> — không hề treo khoá xuyên CSDL.</p>

<p><strong>Bên Spring Boot / Java 21:</strong> Phần mà Software Architecture sở hữu chính là <em>máy trạng thái miền</em> bên trong dịch vụ Đặt phòng — Java 21 viết cực gọn nhờ <code>sealed interface</code> và <code>switch</code> pattern matching vét cạn (không hề có dòng import Kafka hay SQL nào trong lớp miền). Chạy thử tệp đơn JDK 21 thuần:</p>
<pre><code class="language-bash">java chay/swarch-0-2-neu-da-hoc-khoa-khac/03-JavaSagaStateDemo.java</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Trích đoạn từ chay/swarch-0-2-neu-da-hoc-khoa-khac/03-JavaSagaStateDemo.java</span>
sealed interface SagaReply permits EquipmentReserved, EquipmentRejected {}
record EquipmentReserved(String bookingId, int qty) implements SagaReply {}
record EquipmentRejected(String bookingId, String reason) implements SagaReply {}

static BookingStatus nextState(BookingStatus current, SagaReply reply) {
    if (current != BookingStatus.PENDING_EQUIPMENT) {
        throw new IllegalStateException("Cannot apply reply in terminal state: " + current);
    }
    return switch (reply) {
        case EquipmentReserved r -&gt; BookingStatus.CONFIRMED;
        case EquipmentRejected r -&gt; BookingStatus.CANCELLED_EQUIPMENT_SHORTAGE;
    };
}</code></pre>
<div class="out">BK-101 after EquipmentReserved -&gt; CONFIRMED
BK-102 after EquipmentRejected -&gt; CANCELLED_EQUIPMENT_SHORTAGE
Blocked invalid transition -&gt; Cannot apply reply in terminal state: CONFIRMED</div>

<p>Trong dự án Spring Boot hoàn chỉnh, một lớp adapter mỏng gắn <code>@KafkaListener</code> và <code>@Transactional</code> giữ nguyên <code>record.key()</code> làm khoá chia partition (<code>bookingId</code>, để giữ đúng thứ tự mọi sự kiện của cùng một đơn trong Kafka và Debezium Outbox Router), đọc <code>eventId</code> duy nhất từ Kafka header (<code>eventId</code> / <code>id</code>) hoặc trường <code>envelope.eventId()</code> trong JSON, chèn chống trùng <strong>nguyên tử</strong> vào bảng Inbox (<code>INSERT INTO inbox_processed ... ON CONFLICT DO NOTHING</code> — tránh điều kiện đua của cặp <code>existsByEventId</code> + <code>save</code> khi hai tin trùng đến đồng thời), rồi mới tải aggregate, gọi <code>nextState(...)</code> và lưu lại — giữ Kafka đứng hẳn ngoài gói miền. <em>(Đoạn nối Spring Boot này không chạy trong bài — cần dự án Spring Boot và Spring for Apache Kafka; hành vi chuyển trạng thái miền tương đương đã chạy ở Demo 3 phía trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Minh hoạ lớp adapter bên Spring Boot (không chạy trong sandbox)</span>
@KafkaListener(topics = "equipment.replies.v1", groupId = "booking-saga")
@Transactional
public void onReply(ConsumerRecord&lt;String, String&gt; record) {
    <span class="tok-comment">// record.key() là bookingId (khoá chia partition giữ thứ tự), KHÔNG phải eventId</span>
    EventEnvelope env = mapper.readValue(record.value(), EventEnvelope.class);
    String eventId = readHeaderOrDefault(record, "eventId", env.eventId());
    <span class="tok-comment">// Chèn chống trùng nguyên tử: INSERT INTO inbox_processed (event_id) VALUES (:id) ON CONFLICT DO NOTHING</span>
    if (inboxRepo.insertIfAbsent(eventId) == 0) return;
    <span class="tok-comment">// Ánh xạ env.payload() -&gt; SagaReply rồi gọi hàm miền thuần nextState(...)</span>
}</code></pre>

<h3>Cặp kính 3 — Apache Kafka (Ch.4–5, Ch.7–9: Hợp đồng, CDC, Event Sourcing &amp; Vận hành) → Hợp đồng Sự kiện, Event Sourcing &amp; CQRS ở tầng miền</h3>
<p>Ở khoá <a href="/courses/kafka">Apache Kafka</a> (đang biên soạn), trọng tâm là <strong>cơ chế đường ống và vận hành broker</strong>: khoá chia partition (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">2.2</a>), consumer idempotent và dead-letter topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">4.4</a>), thiết kế sự kiện, số partition, Schema Registry và lưu trữ/compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">5.1</a>–<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>, nối thẳng với <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Bài 8.3</a> của khoá này), đọc nhật ký WAL (Write-Ahead Log) của PostgreSQL bằng Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a>), Event Sourcing/CQRS trên Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">8.4</a>) và giám sát consumer lag (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>). Điểm cực quan trọng bạn cần nhớ: <strong>không cần cài Kafka mới hiểu hay làm được Event Sourcing và CQRS</strong> — chúng là <em>mẫu thiết kế mô hình miền</em> do Software Architecture sở hữu (Chương 8–9):</p>
<ul>
<li><strong>Event Sourcing (lưu nguồn bằng sự kiện — liên tưởng: sổ sao kê ngân hàng):</strong> Thay vì ghi đè lên một dòng <code>condition = 'AVAILABLE'</code> (mất sạch dấu vết tuần trước ai làm hỏng máy hiện sóng), bạn chỉ ghi nối tiếp các sự kiện bất biến (<code>KitRegistered</code> → <code>KitCheckedOut</code> → <code>KitReturnedDamaged</code> → <code>KitRepaired</code>). Trạng thái hiện tại tính bằng cách cộng dồn chuỗi sự kiện; còn <strong>Snapshot (ảnh chụp trạng thái)</strong> giống con số “số dư chốt cuối tháng” để không phải cộng lại năm năm lịch sử mỗi lần mở trang.</li>
<li><strong>CQRS (Command Query Responsibility Segregation — tách trách nhiệm lệnh ghi và truy vấn đọc):</strong> Tách <em>mô hình ghi</em> (giữ bất biến chặt, lưu chuỗi sự kiện) khỏi một hoặc nhiều <em>mô hình đọc — Projection (phép chiếu đọc)</em> tạo hình phẳng riêng cho màn hình tra cứu (như bảng <code>maintenance_dashboard</code> cho kỹ thuật viên phòng lab). Như <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a> sẽ chỉ rõ, CQRS không bắt buộc phải dựng hai hệ quản trị CSDL riêng — hai bảng ngay trong cùng một PostgreSQL hay SQLite đã tách rạch ròi đường ghi và đường đọc!</li>
</ul>

<p>Chạy Thí nghiệm 2 để tận mắt thấy Event Store (kho sự kiện), du hành thời gian để kiểm toán, tối ưu dựng lại bằng Snapshot và mô hình đọc CQRS chạy ngay trên <code>node:sqlite</code>:</p>
<pre><code class="language-bash">node chay/swarch-0-2-neu-da-hoc-khoa-khac/02-event-sourcing-cqrs-domain.ts</code></pre>

<p>Trích đoạn cốt lõi trong <code>chay/swarch-0-2-neu-da-hoc-khoa-khac/02-event-sourcing-cqrs-domain.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Dựng lại trạng thái hiện tại từ snapshot gần nhất + chỉ các sự kiện đuôi phát sinh sau đó</span>
function rehydrateFromSnapshot(streamId: string) {
  const snap = db.prepare('SELECT version, state_json FROM snapshots WHERE stream_id = ?').get(streamId) as
    | { version: number; state_json: string } | undefined;
  let state: KitState = snap
    ? (JSON.parse(snap.state_json) as KitState)
    : { serial: '', sku: '', condition: 'AVAILABLE', holder: null, damageCount: 0, version: 0 };
  const fromVersion = snap ? snap.version : 0;
  const tail = db
    .prepare('SELECT version, payload FROM event_store WHERE stream_id = ? AND version &gt; ? ORDER BY version')
    .all(streamId, fromVersion) as Array&lt;{ version: number; payload: string }&gt;;
  for (const r of tail) state = applyEvent(state, JSON.parse(r.payload) as EquipmentEvent, r.version);
  return { state, replayed: tail.length, snapshotVersion: fromVersion };
}</code></pre>

<div class="out">=== 1. Time-travel audit at version 3 (before repair) ===
  State @v3: {"serial":"OSC-007","sku":"OSCILLOSCOPE-PRO","condition":"DAMAGED","holder":null,"damageCount":1,"version":3}

=== 2. Full replay vs Snapshot replay at latest version 5 ===
  Full replay (5 events):     {"serial":"OSC-007","sku":"OSCILLOSCOPE-PRO","condition":"ON_LOAN","holder":"SE1809","damageCount":1,"version":5}
  Snapshot @v3 + 2 tail events: {"serial":"OSC-007","sku":"OSCILLOSCOPE-PRO","condition":"ON_LOAN","holder":"SE1809","damageCount":1,"version":5}
  States identical: true

=== 3. CQRS Read Model (flat query for lab staff dashboard) ===
  maintenance_dashboard: {"stream_id":"kit-OSC-007","sku":"OSCILLOSCOPE-PRO","current_condition":"ON_LOAN","current_holder":"SE1809","damage_incidents":1,"last_damage_note":"Probe tip bent"}</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chĩa Debezium CDC thẳng vào bảng nghiệp vụ nội bộ của Prisma/JPA rồi phát nguyên thay đổi dòng DB làm sự kiện công khai lên Kafka.</strong> Đó chính là <strong>ghép nối dùng chung CSDL trá hình</strong>: chỉ cần đội Đặt phòng đổi tên một cột nội bộ hoặc tách bảng chuẩn hoá là toàn bộ dịch vụ đọc phía sau (Thiết bị, Phân tích, AI) sập dây chuyền. Luật của Software Architecture rất rõ: sự kiện là <strong>hợp đồng API công khai</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-8-3-hop-dong-su-kien">Bài 8.3</a>). CDC chỉ được phép đọc từ bảng <code>outbox</code> riêng chứa gói tin sạch có phiên bản (<code>schemaVersion: 'v1'</code>) — không bao giờ đọc thẳng bảng nội bộ.</p></div>

<p>Hãy biến đúng luật ranh giới đó thành một <strong>fitness function (hàm kiểm tra kiến trúc tự động)</strong> chạy trong CI! Mở thư mục <code>chay/swarch-0-2-neu-da-hoc-khoa-khac/src/booking/</code>: <code>domain/booking-saga.ts</code> chứa lõi saga thuần, <code>contracts/events.ts</code> định nghĩa sự kiện công khai ở thì quá khứ kèm phiên bản, <code>adapters/outbox-relay.ts</code> giữ phần nối SQLite, còn <code>adapters/leaky-cdc-payload.ts</code> cố tình để lọt cột nội bộ DB (<code>internal_row_id</code>, <code>prisma_updated_at</code>, <code>raw_sql_status_code</code>) để chứng minh bộ quét bắt đúng lỗi:</p>
<pre><code class="language-bash">node --test chay/swarch-0-2-neu-da-hoc-khoa-khac/04-boundary-ownership.test.ts</code></pre>
<div class="out">✔ booking/domain must stay pure: no infra imports (sqlite, kafka, redis, adapters) (1.314542ms)
✔ public event contracts use past-tense names, per-event schemaVersion, and zero leaked DB columns (0.635125ms)
✔ fitness scanner catches leaked internal DB/ORM columns in leaky-cdc-payload.ts (0.343ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 93.493459</div>

<h3>Đánh đổi kiến trúc, bài học thực tế ngành và mẫu ADR-0004 cho LabFlow AI</h3>
<p>Biết cả bốn khoá học tồn tại dễ sinh ra một cơn cám dỗ chết người: nhồi đủ Kafka, Debezium CDC, Saga, CQRS và Event Sourcing vào mọi màn hình đồ án. Hãy nhớ bài học thật từ các đội kỹ thuật lớn:</p>
<ul>
<li><strong>Martin Fowler (“What do you mean by Event-Driven?”, 2017):</strong> Rất nhiều cuộc tranh cãi kiến trúc đi vào ngõ cụt vì người trong phòng trộn lẫn bốn mẫu khác nhau — <em>Event Notification</em> (thông báo), <em>Event-Carried State Transfer</em> (mang theo trạng thái), <em>Event Sourcing</em> và <em>CQRS</em>. Gọi đúng tên mẫu mình cần đã cắt giảm một nửa độ phức tạp thừa.</li>
<li><strong>Amazon Prime Video (2023, blog chính thức của đội Prime Video Tech):</strong> Đội kỹ thuật Prime Video cho biết việc chuyển một luồng giám sát âm thanh/video từ kiến trúc serverless nhiều bước phân tán về một khối xử lý hợp nhất giúp giảm hơn 90% chi phí hạ tầng cho riêng luồng đó. Bài học ở đây <em>không phải</em> là “hệ phân tán là xấu” — mà là <strong>lựa chọn công cụ hạ tầng (System Design / Cloud / Kafka) phải phục vụ ranh giới miền và đặc tính chất lượng (Software Architecture)</strong>, không chạy theo trào lưu.</li>
</ul>

<p><strong>Bảng đánh đổi — được gì, mất gì và khi nào KHÔNG nên dùng:</strong></p>
<ul>
<li><strong>Saga + Outbox/Inbox:</strong> <em>Được</em> quy trình xuyên dịch vụ tin cậy mà không bị treo khoá phân tán. <em>Mất</em> độ phức tạp nhất quán cuối cùng trên giao diện (<code>PENDING_EQUIPMENT</code>), phải tự viết mã bù trừ nghiệp vụ và dọn bảng Inbox. <em>Khi nào KHÔNG dùng:</em> khi Đặt phòng và Kho Thiết bị vẫn nằm trong cùng một Modular Monolith dùng chung một PostgreSQL — một giao dịch ACID cục bộ đơn giản, nhanh và nhất quán mạnh hơn hẳn! Chỉ dùng Outbox/Saga khi vượt qua ranh giới CSDL thật hoặc gọi hệ thống bên ngoài (cổng LLM, hệ cũ của trường, dịch vụ email/thông báo).</li>
<li><strong>Event Sourcing + CQRS:</strong> <em>Được</em> nhật ký kiểm toán không mất dấu, du hành thời gian đối soát lỗi và bảng đọc tối ưu riêng cho dashboard. <em>Mất</em> gánh nặng nâng phiên bản sự kiện — upcasting (biến đổi sự kiện v1 cũ sang định dạng v2 lúc đọc lại mà không sửa lịch sử), truy vấn ad-hoc khó hơn và xử lý phức tạp khi phải xoá dữ liệu cá nhân theo luật bảo mật. <em>Khi nào KHÔNG dùng:</em> các màn hình CRUD thông thường (hồ sơ sinh viên, danh mục phòng lab). Chỉ áp Event Sourcing có chọn lọc cho miền thật sự cần kiểm toán bất biến (ví dụ sổ theo dõi máy móc đắt tiền hoặc sổ cái tài chính).</li>
</ul>

<p>Dưới đây là mẫu <strong>ADR-0004</strong> hoàn chỉnh cho LabFlow AI (nối tiếp <code>ADR-0001</code>..<code>ADR-0003</code> từ các bài đầu Mục 0 và khớp nhất quán với <code>ADR-0002</code>) để bạn chép vào <code>docs/adr/0004-consistency-and-event-boundaries.md</code> trong repo đồ án:</p>
<pre><code class="language-text"># ADR-0004: Chiến lược nhất quán trong LabFlow (ACID cục bộ trên Postgres chung, Outbox/Saga ở biên CSDL/hệ ngoài, Event Sourcing có chọn lọc)

- Trạng thái: Chấp nhận (Accepted)
- Ngày: 2026-12-01
- Người quyết định: Nhóm Kiến trúc LabFlow (Modular Monolith trên 1 VPS, 6 GB RAM)

## Bối cảnh
LabFlow gồm bốn miền: Đặt phòng lab, Mượn thiết bị, Thu dữ liệu IoT và Chấm báo cáo AI.
Đội cần quy ước rõ khi nào dùng giao dịch ACID cục bộ, khi nào dùng Outbox/Saga hay Event Sourcing,
và cách chặn ghép nối chéo qua CDC thô từ bảng CSDL.

## Các phương án đã cân nhắc
1. Dùng 2PC phân tán xuyên nhiều CSDL dịch vụ — treo khoá khi điều phối viên sập và quá nặng vận hành.
2. Dựng Kafka + Debezium CDC + Event Sourcing cho toàn bộ hệ thống — quá tải cho nhóm 4 sinh viên
   trên 1 VPS 6 GB RAM; kéo chậm tính năng CRUD và làm khó yêu cầu xoá dữ liệu cá nhân.
3. Lai theo ranh giới nhất quán (khớp với ADR-0002): các lời gọi đồng bộ qua public port giữa các
   module dùng chung một PostgreSQL (như Booking -&gt; Equipment port.ts) dùng một giao dịch ACID cục bộ
   khi cần nhất quán tức thì; Transactional Outbox + Idempotent Inbox (kèm bù trừ Saga) áp cho biên
   khác CSDL, tiến trình worker riêng hoặc hệ thống ngoài (worker IoT/AI, cổng LLM, hệ cũ của trường,
   thông báo, hoặc khi tách CSDL riêng cho Kho Thiết bị sau này — lưu ý: vẫn có thể chọn sự kiện bất
   đồng bộ liên module kiểu Spring Modulith khi ưu tiên tách rời hơn nhất quán tức thì); áp Event
   Sourcing + CQRS Read Model có chọn lọc chỉ cho Nhật ký kiểm toán thiết bị đắt tiền.

## Quyết định
Chọn Phương án 3. Mọi sự kiện công khai phải định nghĩa trong tệp hợp đồng có phiên bản
(schemaVersion: 'v1' ở từng sự kiện) và chỉ phát ra từ bảng outbox riêng — cấm CDC đọc thẳng bảng
Prisma/JPA nội bộ.

## Hệ quả &amp; Đánh đổi
+ Không có khoá phân tán bị treo; CRUD phổ thông và luồng Booking/Equipment chung CSDL giữ gọn, nhanh và ACID.
+ Thiết bị lab đắt tiền giữ trọn lịch sử mượn/hỏng/sửa không bị ghi đè mất dấu.
- Đội phải giữ kỷ luật ranh giới miền/hạ tầng và kiểm tra hợp đồng sự kiện bằng fitness test trong CI.
- Giao diện phải hiển thị rõ trạng thái PENDING_* cho các luồng bất đồng bộ qua biên.

## Cách kiểm chứng
CI chạy 'node --test' (và ArchUnit bên Spring Boot) để chặn import hạ tầng vào gói miền,
bắt buộc schemaVersion ở từng sự kiện công khai và quét mọi trường mang tên cột DB nội bộ lọt vào hợp đồng.</code></pre>

<h3>Khi gặp câu hỏi thực tế, mở khoá nào tra cứu?</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cần chia miền nghiệp vụ, giữ bất biến, viết ADR hay chọn phong cách?</div><div class="lz-nsub">Ở ngay đây trong <strong>Software Architecture</strong> (bài kế tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Bài 0.3</a> rồi Ch.1–Ch.14) và bám theo <a href="/roadmap/software-architect">/roadmap/software-architect</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cần tính tải QPS/lưu trữ, viết Design Doc, cache hay sharding ở quy mô lớn?</div><div class="lz-nsub">Mở <a href="/courses/system-design">System Design</a> (đang biên soạn) và theo lộ trình <a href="/roadmap/system-design">/roadmap/system-design</a> cùng <a href="/courses/api-design">API Design</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cần lý thuyết lỗi phân tán (CAP, Raft, đồng hồ, fencing token, chứng minh 2PC)?</div><div class="lz-nsub">Mở <a href="/courses/distributed-systems">Distributed Systems</a> (Chương 8 sẽ nối thẳng vào <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-1-neu-da-hoc">Bài 9.1</a> của khoá này).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần chỉnh partition Kafka, cấu hình Debezium WAL hay hàng đợi chạy nền?</div><div class="lz-nsub">Mở <a href="/courses/kafka">Apache Kafka</a>, <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> và sau đó là <a href="/courses/cloud-architecture">Cloud Architecture</a> — đều nối mạch trong <a href="/roadmap/backend">/roadmap/backend</a>.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Design Doc và ADR nằm cạnh nhau trong cùng repo Git:</strong> Đội kỹ thuật thường đặt tài liệu đề xuất dự án lớn ở <code>docs/rfcs/</code> (viết trước khi triển khai một đợt lớn, duyệt một lần) và đặt các quyết định nguyên tử khó đổi ở <code>docs/adr/</code> (ngắn, đánh số, lưu lịch sử lâu dài). Pull request dẫn thẳng link tới cả hai để người vào sau hiểu đúng “vì sao”.</li>
<li><strong>Outbox trên PostgreSQL trước, Kafka + Debezium tính sau:</strong> Rất ít đội giàu kinh nghiệm dựng cụm Kafka và Debezium Connect ngay ngày đầu mở dự án. Họ bắt đầu bằng một bảng <code>outbox</code> và worker đọc định kỳ trên PostgreSQL; chỉ khi lưu lượng tăng mạnh hoặc nhiều đội cần đăng ký cùng một sự kiện thì họ mới đổi lớp relay sang Debezium CDC — mà không phải đụng một dòng mã miền nào!</li>
<li><strong>Duyệt hợp đồng sự kiện trước khi code:</strong> Trước khi phát sự kiện liên đội, bên phát đề xuất trước bản JSON Schema hoặc AsyncAPI có phiên bản để các bên nhận cùng duyệt — cấm tuyệt đối kiểu chiếu thẳng cột bảng ORM từ CDC ra làm sự kiện.</li>
<li><strong>Phân vai rành mạch trong buổi review liên đội (kể cả dự án outsourcing tại FPT Software):</strong> Nhóm SRE/hạ tầng soi chịu tải, timeout và vùng ảnh hưởng khi sập (System Design / Distributed Systems); nhóm nền tảng dữ liệu soi partition và consumer lag (Kafka); còn Software Architect bảo vệ ranh giới miền, bất biến nghiệp vụ và kịch bản bù trừ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / OJT]</strong> <em>“Trong một đội backend, Design Doc khác gì với Architecture Decision Record (ADR)? Khi nào em viết cái nào?”</em><br>
<strong>Câu trả lời mẫu:</strong> Design Doc là tài liệu đề xuất cách dựng cả một tính năng hay hệ thống lớn (phạm vi, ước lượng tải, API, kế hoạch rollout) và dừng cập nhật sau khi phát hành. ADR ghi lại MỘT quyết định kiến trúc cụ thể khó đảo ngược (bối cảnh, phương án bị loại, đánh đổi) và sống lâu dài dạng nhật ký chỉ-thêm trong Git — khi quyết định đổi, viết ADR mới đánh dấu bản cũ là <code>Superseded</code>.<br>
<strong>Câu hỏi đào sâu “vì sao”:</strong> <em>“Vì sao phải mất công ghi cả những phương án đã bị loại vào ADR?”</em> → Để sáu tháng sau đồng đội mới không mất hai tuần đề xuất lại đúng phương án từng bị loại vì một ràng buộc sống còn.<br>
<strong>Lỗi hay gặp:</strong> Trả lời “hai cái là một chỉ khác tên gọi” hoặc “chỉ kiến trúc sư cấp cao mới viết ADR”.</li>

<li><strong>[Fresher / 1 năm]</strong> <em>“Vì sao hệ thống microservices thường tránh dùng Two-Phase Commit (2PC) xuyên CSDL mà chuyển sang Saga kèm Transactional Outbox và Inbox?”</em><br>
<strong>Câu trả lời mẫu:</strong> 2PC là giao thức chặn: nếu điều phối viên sập sau khi các bên đã khoá dữ liệu ở Pha 1, tài nguyên bị treo lơ lửng và chặn luôn người dùng khác. Saga giữ mỗi bước trong một giao dịch ACID cục bộ ngắn kèm trạng thái khoá ngữ nghĩa (như <code>PENDING_EQUIPMENT</code>), phát sự kiện tin cậy qua Outbox, khử trùng tin lặp qua Inbox và xử lý lỗi bước sau bằng hành động bù trừ nghiệp vụ rõ ràng.<br>
<strong>Câu hỏi đào sâu “vì sao”:</strong> <em>“Chuyện gì xảy ra nếu bên phát làm đủ Outbox nhưng bên nhận quên làm Inbox?”</em> → Cơ chế giao ít nhất một lần hoặc tin bị phát lại sẽ chạy nghiệp vụ hai lần (trừ kho hai lần hoặc trừ tiền hai lần).<br>
<strong>Lỗi hay gặp:</strong> Nói nhầm rằng Saga tự động chạy SQL rollback xuyên nhiều microservice (bù trừ Saga là một hành động nghiệp vụ <em>tiến về phía trước</em>, không phải rollback CSDL).</li>

<li><strong>[1–2 năm]</strong> <em>“Một đội bật Debezium CDC đọc thẳng bảng <code>bookings</code> trong PostgreSQL rồi bảo ba dịch vụ khác cứ vào topic Kafka đó mà đọc. Rủi ro kiến trúc ở đây là gì và bạn sửa ra sao?”</em><br>
<strong>Câu trả lời mẫu:</strong> Họ vừa tạo ra ghép nối lược đồ ngầm: cấu trúc cột nội bộ của bảng và ORM vô tình biến thành API công khai, nên hễ Đặt phòng đổi tên cột hay tách bảng là cả ba dịch vụ kia vỡ ngay. Cách sửa là mẫu Outbox + CDC: ghi sự kiện miền sạch có phiên bản (<code>schemaVersion: 'v1'</code>) vào một bảng <code>outbox</code> riêng trong cùng giao dịch, rồi chỉ trỏ Debezium vào bảng <code>outbox</code> đó.<br>
<strong>Câu hỏi đào sâu “vì sao”:</strong> <em>“Làm sao chặn lập trình viên lỡ tay nhét tên cột DB nội bộ vào sự kiện về sau?”</em> → Chốt schema sự kiện (JSON Schema / AsyncAPI) kết hợp fitness test tự động trong CI kiểm tra trường hợp đồng và hướng import.<br>
<strong>Lỗi hay gặp:</strong> Chỉ trả lời về số partition Kafka hay cấu hình WAL của Debezium mà bỏ sót hoàn toàn lỗi ghép nối miền.</li>

<li><strong>[3+ năm / Senior]</strong> <em>“Một thành viên muốn áp dụng Event Sourcing + CQRS + Kafka cho toàn bộ dự án quản lý phòng lab để nhìn cho ‘chuẩn enterprise’. Bạn phản biện thế nào cho thuyết phục?”</em><br>
<strong>Câu trả lời mẫu:</strong> Đưa cuộc thảo luận về đánh đổi và đặc tính kiến trúc chủ đạo thay vì cảm tính. Hỏi rõ miền con nào thật sự cần nhật ký kiểm toán bất biến hoặc du hành thời gian. Đề xuất giữ các module CRUD thông thường (danh mục phòng, hồ sơ) ở dạng bảng quan hệ gọn trong Modular Monolith dùng ACID cục bộ, chỉ dùng Outbox ở biên bất đồng bộ/hệ ngoài, và áp Event Sourcing + CQRS có chọn lọc cho nơi giá trị kiểm toán bù được chi phí upcasting và xoá dữ liệu cá nhân (như sổ theo dõi thiết bị đắt tiền) — rồi chốt thành ADR.<br>
<strong>Câu hỏi đào sâu “vì sao”:</strong> <em>“Có làm được CQRS mà không cần hai hệ CSDL riêng hay Kafka không?”</em> → Được — tách thao tác ghi khỏi một bảng đọc phi chuẩn hoá ngay trong cùng một PostgreSQL đã mang lại lợi ích CQRS mà không tốn chi phí vận hành phân tán.<br>
<strong>Lỗi hay gặp:</strong> Hoặc đồng ý ngay “Event Sourcing lúc nào cũng sạch hơn”, hoặc gạt phăng theo cảm tính mà không phân tích từng miền con và đánh đổi.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/swarch-0-2-neu-da-hoc-khoa-khac/01-2pc-vs-domain-saga.ts</code>. Chèn lượt đặt thứ ba <code>requestLabBooking('BK-103', 'SE1803', 'LAB-A303', 'IOT-SENSOR-KIT', 1)</code> kèm <code>relayBookingToEquipment(true)</code> và <code>relayEquipmentToBooking()</code> <strong>ngay sau Case B (<code>BK-102</code>), trước dòng <code>const finalBookings = ...</code></strong>. Kiểm tra xem <code>BK-103</code> có xác nhận thành công với <code>available_qty = 0</code> ngay cả khi cố tình giao trùng tin nhắn không.</li>
<li>Chạy <code>node chay/swarch-0-2-neu-da-hoc-khoa-khac/02-event-sourcing-cqrs-domain.ts</code>. Chèn thêm sự kiện phiên bản 6: <code>appendEvent(streamId, 6, { type: 'KitReturnedDamaged', studentId: 'SE1809', note: 'Power cord frayed' })</code> <strong>ngay sau <code>appendEvent(streamId, 5, ...)</code>, trước dòng <code>const full = rehydrateFull(...)</code></strong>. Chạy lại để thấy nhánh dựng từ snapshot chạy <code>3 tail events</code>, trạng thái khớp tuyệt đối và bảng <code>maintenance_dashboard</code> tăng lên <code>damage_incidents: 2</code>.</li>
<li>Chạy <code>node --test chay/swarch-0-2-neu-da-hoc-khoa-khac/04-boundary-ownership.test.ts</code>. Thêm thử dòng <code>import { DatabaseSync } from 'node:sqlite';</code> vào <code>chay/swarch-0-2-neu-da-hoc-khoa-khac/src/booking/domain/booking-saga.ts</code>, chạy lại test để thấy test số 1 báo đỏ ngay lập tức, rồi hoàn tác lại về xanh.</li>
<li>(Tuỳ chọn nếu máy có JDK 21) Chạy <code>java chay/swarch-0-2-neu-da-hoc-khoa-khac/03-JavaSagaStateDemo.java</code> và đối chiếu <code>sealed interface SagaReply</code> với hợp đồng TypeScript ở <code>src/booking/contracts/events.ts</code>. Chép mẫu <code>ADR-0004</code> vào thư mục <code>docs/adr/</code> trong dự án của bạn và chỉnh lại module nào giữ ACID cục bộ, module nào cần Outbox/Event Sourcing.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 in <code>"available_qty":0</code> cho <code>BK-103</code> kèm dòng bỏ qua tin trùng; Demo 2 in <code>"damage_incidents":2</code> và <code>States identical: true</code>; Demo 4 báo đỏ test số 1 khi thêm import SQLite trái luật và trở về <code>pass 3 / fail 0</code> sau khi hoàn tác; và repo của bạn đã có bản <code>ADR-0004</code> chỉnh theo đề tài riêng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Design Doc (Tài liệu thiết kế đề xuất)</span><span class="v">Tài liệu phạm vi một dự án/tính năng lớn (mục tiêu, ước lượng tải, API, kế hoạch rollout) đặc trưng của System Design trước khi triển khai.</span></div>
<div class="kv"><span class="k">Two-Phase Commit — 2PC (Cam kết hai pha)</span><span class="v">Giao thức giao dịch phân tán gồm pha Chuẩn bị và pha Cam kết, bị treo khoá tài nguyên nếu điều phối viên sập giữa chừng.</span></div>
<div class="kv"><span class="k">Saga Compensation (Hành động bù trừ Saga)</span><span class="v">Hành động nghiệp vụ tiến về phía trước (như huỷ đơn đang chờ) để hoàn tác bước trước của Saga khi một bước sau thất bại.</span></div>
<div class="kv"><span class="k">Transactional Inbox (Hộp thư đến chống trùng)</span><span class="v">Bảng phía bên nhận ghi lại <code>event_id</code> đã xử lý trong cùng giao dịch cục bộ để tin giao trùng hoặc bị phát lại không bao giờ chạy hai lần.</span></div>
<div class="kv"><span class="k">Change Data Capture — CDC (Bắt thay đổi dữ liệu)</span><span class="v">Đọc nhật ký WAL của CSDL (như qua Debezium) đẩy sang broker — an toàn nhất khi chỉ đọc bảng Outbox thay vì bảng nghiệp vụ nội bộ.</span></div>
<div class="kv"><span class="k">Event Sourcing (Lưu nguồn bằng sự kiện)</span><span class="v">Lưu trọn chuỗi sự kiện miền bất biến thay vì ghi đè một dòng trạng thái hiện tại, thường đi kèm Snapshot để dựng lại nhanh.</span></div>
<div class="kv"><span class="k">CQRS Projection (Mô hình đọc chiếu từ sự kiện)</span><span class="v">Bảng đọc tách riêng được cập nhật từ sự kiện miền và thiết kế tối ưu cho truy vấn màn hình, tách khỏi quy tắc ghi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>System Design, Distributed Systems, Kafka và Software Architecture dùng chung nhiều từ khoá (ADR, Outbox, Saga, CDC, Event Sourcing), nhưng mỗi khoá sở hữu một cặp kính riêng: quy mô, lý thuyết lỗi, ống dẫn log và quyết định thiết kế/mô hình miền.</li>
<li>Design Doc đề xuất kế hoạch dựng một tính năng (System Design), còn ADR lưu vĩnh viễn từng quyết định khó đổi cùng phương án bị loại trong Git (Software Architecture).</li>
<li>Cam kết hai pha (2PC) gây treo khoá khi điều phối viên sập; Domain Saga kết hợp giao dịch ACID cục bộ, khoá ngữ nghĩa, Outbox, Inbox chống trùng và hành động bù trừ nghiệp vụ rõ ràng.</li>
<li>Event Sourcing (kèm Snapshot) và mô hình đọc CQRS là mẫu thiết kế miền — hoàn toàn chạy sạch trên một CSDL quan hệ duy nhất mà chưa cần dựng Kafka.</li>
<li>Không chĩa CDC thô thẳng vào bảng ORM nội bộ để phát sự kiện công khai; hãy phát hợp đồng sự kiện có phiên bản từ bảng Outbox và khoá ranh giới bằng fitness function trong CI.</li>
<li>Luôn cân nhắc đánh đổi: giữ giao dịch ACID cục bộ và CRUD gọn ở nơi đã đủ tốt, chỉ áp Saga/Outbox hay Event Sourcing có chọn lọc — và chốt lý do trong ADR.</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Mẫu ADR chính thức, quy ước vòng đời và công cụ lưu quyết định kiến trúc trong Git song song với Design Doc.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">Bài viết gốc giới thiệu ADR gọn nhẹ lưu trong Git và lý do giữ lại các quyết định đã bị thay thế (Superseded).</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Mẫu Transactional Outbox — Chris Richardson</span><span class="lc-sub">Tài liệu chuẩn so sánh bộ đọc định kỳ (polling) với đọc log giao dịch (CDC) để triệt tiêu lỗi ghi kép.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Cloud Design Patterns — Azure Architecture Center</span><span class="lc-sub">Danh mục chính thức phân tích đánh đổi của Saga, Compensating Transaction, CQRS và Event Sourcing.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices — James Lewis &amp; Martin Fowler (2014)</span><span class="lc-sub">Bài viết nền tảng về quyền sở hữu dữ liệu phi tập trung, đầu cuối thông minh và đánh đổi tiến hoá kiến trúc.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Blog Kỹ thuật Prime Video (2023): Hợp nhất dịch vụ giám sát âm thanh/video</span><span class="lc-sub">Nghiên cứu thực tế cho thấy phong cách hạ tầng phải bám theo đặc tính miền chứ không mặc định tách nhỏ phân tán.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 cho sơ đồ kiến trúc phần mềm (Simon Brown)</span><span class="lc-sub">Trang chính thức hướng dẫn tách bạch góc nhìn hệ thống, container và component khỏi chi tiết nhiễu của hạ tầng.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — Setting up the lab: Java 21 + Spring Boot, Docker Compose, Structurizr, ArchUnit and an EventStorming board|||0.3 — Dựng lab: Java 21 + Spring Boot, Docker Compose, Structurizr, ArchUnit và bảng EventStorming",
      slug: "swarch-0-3-cai-dat",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng trọn bộ phòng lab kiến trúc cho LabFlow (Node.js/TypeScript song song Java 21 + Spring Boot): Docker Compose hộp cát, Structurizr Lite & C4-PlantUML, ADR toolchain, kiểm ranh giới tự động và bảng EventStorming Excalidraw/Miro.",
      // tiêu đề Gemini đề xuất (chưa dùng): 0.3 — Lab setup: Java 21, Spring Boot, Compose, Structurizr, ArchUnit & EventStorming|||0.3 — Dựng lab: Java 21, Spring Boot, Compose, Structurizr, ArchUnit & EventStorming
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · Setting Up the Architecture Lab</span>
<h2>Build your LabFlow architecture lab: diagrams as code, ADRs in Git, automated boundary guards, and an EventStorming board</h2>
<p class="lead">A structural engineer does not start pouring concrete before calibrating the measuring tools. Before jumping into Chapter 1, you need a clean, repeatable local workshop for <strong>LabFlow AI</strong> — running natively on <strong>Node.js 22+ / TypeScript</strong> (your primary stack) with side-by-side <strong>Java 21 / Spring Boot</strong> equivalents. In this lesson, you will assemble five architectural instruments you will reuse across all 14 chapters: the LabFlow starter repo layout, a loopback-safe Docker Compose sandbox, Structurizr Lite / C4-PlantUML diagrams as code, an ADR toolchain in Git, automated boundary fitness tests (Node <code>node:test</code> alongside ArchUnit &amp; Spring Modulith), and a versioned EventStorming board.</p>

<div class="callout ok"><p>↪ Already covered on the platform (we will <strong>not</strong> repeat basic installation steps here): <a href="/courses/nodejs/learn?lessonSlug=nodejs-0-3-cai-dat">Node.js 0.3</a> covers installing Node/npm; <a href="/courses/spring-boot/learn?lessonSlug=sb-0-1-cai-dat">Spring Boot 0.1</a> installs JDK 21 and creates a Spring Initializr project; <a href="/courses/docker/learn?lessonSlug=dk-0-2-cai-dat">Docker 0.2</a> and <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a> walk through Docker Engine and your first Compose file; <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3</a> scaffolds the first Express 5 LabFlow API; <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-6-4-docker-compose-seed-env">Solo 5-Role Project 6.4</a> covers local seed data and env files; and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2</a> introduces writing your first ADR. This lesson focuses strictly on wiring the <strong>architecture workbench</strong> that ties code, diagrams, decisions, and automated boundary rules together.</p></div>

<h3>1. The five-instrument lab: why architects build a measurement bench before features</h3>
<p>Picture a carpentry workshop before building a wardrobe. You do not just grab a saw and eyeball every cut — you set up a square, a tape measure, a workbench clamp, and a blueprint taped to the wall. Without those instruments, small 2 mm errors compound until the cabinet doors refuse to close. Software architecture fails the exact same way: when diagrams live in forgotten slides, decisions live in private chat threads, and module rules live only in a senior developer’s head, the codebase silently rots into a tangled ball of mud within two sprints.</p>

<p>Your LabFlow architecture lab organizes five lightweight layers right inside one Git repository:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Domain Discovery</span><span class="lz-v"><strong>EventStorming board (Excalidraw / Miro):</strong> Collaborative timeline of domain events, commands, aggregates, policies, and red hotspots — archived in <code>docs/eventstorming/</code> (raw <code>.excalidraw</code> canvas plus a normalized JSON manifest for CI linting) so workshop insights never vanish.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Architecture Maps</span><span class="lz-v"><strong>Diagrams as Code (Structurizr DSL / C4-PlantUML):</strong> One single text model in <code>docs/c4/workspace.dsl</code> renders System Context, Container, and Component views automatically and diffs cleanly in Pull Requests. (In C4, a <strong>Container</strong> is any separately runnable/deployable unit or data store — web app, Core API, worker, PostgreSQL, <em>not</em> the same thing as a Docker container — while a <strong>Component</strong> is a logical module inside one Container.)</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Decision Memory</span><span class="lz-v"><strong>ADR Toolchain (adr-tools / log4brains / Node script):</strong> Immutable Markdown records in <code>docs/adr/</code> (sequential <code>NNNN-*.md</code> with <code>adr-tools</code> or date-prefixed <code>YYYYMMDD-slug.md</code> with <code>log4brains</code>) capturing Context, Rejected Options, Decision, and Trade-offs with explicit <code>Superseded</code> links.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Automated Guardrails</span><span class="lz-v"><strong>Fitness Functions (Node <code>node:test</code> / ArchUnit / Spring Modulith):</strong> Executable tests that turn CI red whenever domain code imports a database/framework or one module bypasses another module’s public API (<code>public-api.ts</code> in Node / root module package in Spring Modulith).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 5 · Isolated Sandbox</span><span class="lz-v"><strong>Docker Compose Local Sandbox:</strong> PostgreSQL 16, Redis 7, and Structurizr (<code>structurizr/structurizr</code> local mode, formerly Structurizr Lite) bound strictly to <code>127.0.0.1</code> with memory limits and local-only sandbox flags for storage and email.</span></div>
</div>

<p>Because you specialize in Node.js/TypeScript while also learning Spring Boot (and preparing for FPT Software OJT where Java/Spring Boot appears frequently), every architectural instrument in this course has a <strong>runnable Node.js/TypeScript version</strong> and an exact <strong>Java 21 / Spring Boot counterpart</strong>:</p>

<table>
<thead>
<tr><th>Architectural job</th><th>Node.js 22+ / TypeScript track (runs directly on your machine)</th><th>Java 21 / Spring Boot track (enterprise counterpart)</th><th>Where deepened in this course</th></tr>
</thead>
<tbody>
<tr><td><strong>Module &amp; domain boundary checks</strong></td><td><code>node:test</code> import/AST fitness scanner (or ESLint boundary rules)</td><td><strong>ArchUnit</strong> (JVM bytecode rules in JUnit 5) &amp; <strong>Spring Modulith</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a></td></tr>
<tr><td><strong>Diagrams as Code (C4)</strong></td><td><code>docs/c4/workspace.dsl</code> rendered by <code>structurizr/structurizr</code> (local mode, formerly Lite) + Node drift checker</td><td>Exact same <code>workspace.dsl</code> (or C4-PlantUML + Spring Modulith <code>Documenter</code>)</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Lesson 2.2</a></td></tr>
<tr><td><strong>Decision Records (ADR)</strong></td><td><code>log4brains</code> (Node CLI, date-prefixed <code>YYYYMMDD-slug.md</code> + static portal) or custom Node linter on <code>docs/adr/NNNN-*.md</code></td><td>Same <code>docs/adr/</code> folder + <code>adr-tools</code> (Bash, sequential <code>NNNN-*.md</code>) or <code>log4brains</code> (<code>YYYYMMDD-slug.md</code>)</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a></td></tr>
<tr><td><strong>Domain discovery board</strong></td><td>Excalidraw / Miro → raw <code>*.excalidraw</code> archive + normalized JSON manifest in <code>docs/eventstorming/</code> + Node lint check</td><td>Exact same Excalidraw / Miro workflow — tool-agnostic</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-14-1-kham-pha-mien">Lesson 14.1</a></td></tr>
<tr><td><strong>Local backing services</strong></td><td><code>node:sqlite</code> for instant in-process demos; Docker Compose (Postgres 16, Redis 7) for integration</td><td>H2 / Testcontainers or the exact same Docker Compose (Postgres 16, Redis 7)</td><td>Chapters 7–10 &amp; 14</td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Real lesson from cuongthai.com (why local lab isolation is non-negotiable):</strong> On <strong>10/10/2026</strong>, running dev/test code on a personal laptop with live production Cloudflare R2 credentials left <strong>98 test files</strong> sitting inside the production storage bucket, and an automated run dispatched <strong>real report emails</strong> outward causing dozens of bounces to fake addresses. The permanent architectural fix was building an automatic <strong>storage &amp; email sandbox mode</strong> whenever <code>APP_ENV !== 'production'</code> (mandatory during tests). And on <strong>18/08/2026</strong>, building a backend image with the wrong Dockerfile (Alpine/musl base paired with a glibc Prisma engine) passed build and push checks, then crashed into an infinite restart loop causing roughly <strong>seven minutes of 502 downtime</strong> — proving that local/CI verification must test real runtime assumptions, not just syntax.</p></div>

<p><strong>Attacker &amp; network-exposure angle:</strong> A common student mistake when copying a <code>docker-compose.yml</code> from the internet is writing <code>ports: ["5432:5432"]</code> with password <code>123456</code>. On macOS or Linux connected to university or coffee-shop Wi-Fi, binding to all interfaces (<code>0.0.0.0</code>) can expose your local database or Redis instance across the local network — and committing a filled <code>.env</code> with cloud keys to a public GitHub repo lets automated bots scrape those keys within minutes (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 — Secrets in Git history are already leaked</a>). Two mandatory lab defenses: (1) always bind local Compose ports to loopback (<code>127.0.0.1:&lt;hostPort&gt;:&lt;containerPort&gt;</code>), and (2) keep <code>.env.example</code> strictly sandboxed with zero real keys while auditing it automatically in CI.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Installing Kubernetes, a multi-broker Kafka cluster, Prometheus, Grafana, and Elastic locally on Day 1.</strong> Your laptop fan screams like a jet engine, Docker consumes gigabytes of RAM before you write a single line of business logic, and you burn out by Chapter 2. Keep your everyday architecture lab featherweight: <strong>most exercises in this course run in a fraction of a second inside a single Node.js 22+ or JDK 21 process</strong> (Demo 3 below finished in <code>90.8 ms</code> on the authoring machine — macOS arm64, Node v26.8.1 — using built-in <code>node:sqlite</code> and <code>node:test</code>), and Docker Compose only spins up three small containers (PostgreSQL, Redis, Structurizr local) with explicit memory caps when you actually need them.</p></div>

<h3>2. The LabFlow starter repo &amp; Docker Compose sandbox</h3>
<p>Before running any tool, look at how the <strong>LabFlow starter repository</strong> is laid out. Instead of dumping every file into global technical buckets (<code>controllers/</code>, <code>services/</code>, <code>models/</code>), notice that architecture artifacts sit beside the code in <code>docs/</code>, and application code is sliced by <strong>business module</strong> (<code>booking/</code>, <code>equipment/</code>), where every module exposes one explicit entry point (<code>public-api.ts</code>) and hides its private persistence inside <code>internal/</code>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/c4/workspace.dsl</code></div><div class="lz-nsub">Single Structurizr DSL source describing LabFlow’s System Context, Containers, and Core API Components.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/adr/0000..0005-*.md</code></div><div class="lz-nsub">Chronological Architecture Decision Records tracked in Git — never edited to rewrite history, only superseded by newer ADRs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/eventstorming/booking-flow.json</code></div><div class="lz-nsub">Normalized EventStorming manifest summarized by the team from the raw <code>*.excalidraw</code> / Miro drawing into our project’s lintable schema so domain events and unresolved hotspots stay auditable in CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>src/modules/{booking,equipment}/</code></div><div class="lz-nsub">Modular Monolith slices in Node.js/TypeScript: pure <code>domain/</code>, hidden <code>internal/</code>, and one public door <code>public-api.ts</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>java-sample/com/labflow/…</code> &amp; <code>docker-compose.yml</code></div><div class="lz-nsub">Mirror package structure for Java 21 / Spring Boot plus a loopback-bound local sandbox (PostgreSQL, Redis, Structurizr local).</div></div></div>
</div>

<p>Here is the exact <code>docker-compose.yml</code> stored in <code>chay/swarch-0-3-cai-dat/labflow-starter/docker-compose.yml</code>. Notice every port binds strictly to <code>127.0.0.1</code> (using the course’s dedicated port range <code>18750–18799</code> so it never collides with your existing PostgreSQL or Redis on 5432/6379), every container has a <code>mem_limit</code>, and the <code>structurizr</code> service uses the current official unified image <code>structurizr/structurizr</code> with <code>command: ["local"]</code> mounting <code>./docs/c4</code> to <code>/usr/local/structurizr</code> on port <code>8080</code> (the standalone <strong>Structurizr Lite</strong> image <code>structurizr/lite</code> reached End of Life / was archived and merged into <code>structurizr/structurizr</code>). <em>(This Docker Compose configuration is illustrative and not executed in this sandbox because Docker is not available in the authoring environment; its safety invariants and the starter repo layout are verified live by Demo 1 immediately below.)</em></p>
<pre><code class="language-yaml"><span class="tok-comment"># File: chay/swarch-0-3-cai-dat/labflow-starter/docker-compose.yml</span>
<span class="tok-comment"># Run on your machine with Docker: docker compose up -d</span>
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: labflow_dev
      POSTGRES_PASSWORD: labflow_local_only_pw
      POSTGRES_DB: labflow_lab
    ports:
      - "127.0.0.1:18754:5432"
    mem_limit: 512m
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U labflow_dev -d labflow_lab"]
      interval: 5s
      timeout: 3s
      retries: 10

  redis:
    image: redis:7-alpine
    ports:
      - "127.0.0.1:18755:6379"
    mem_limit: 256m
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10

  structurizr:
    <span class="tok-comment"># Unified official image (replaces the archived/EOL structurizr/lite image)</span>
    image: structurizr/structurizr
    command: ["local"]
    ports:
      - "127.0.0.1:18780:8080"
    volumes:
      - ./docs/c4:/usr/local/structurizr
    mem_limit: 512m</code></pre>

<p><strong>Run Demo 1 step by step:</strong> Verify the LabFlow starter repo structure, audit that every Compose port binds to <code>127.0.0.1</code>, verify sandbox storage/email defaults in <code>.env.example</code>, and execute a real booking call crossing from <code>booking/public-api.ts</code> to <code>equipment/public-api.ts</code>. <em>(Note for Node 22 LTS users: Node runs <code>.ts</code> files natively by default from Node 22.18 / 23.6 onward; if your machine is on an older Node 22 release, add <code>--experimental-strip-types</code>.)</em></p>
<pre><code class="language-bash">node chay/swarch-0-3-cai-dat/01-labflow-scaffold-check.ts</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic check):</p>
<div class="out">=== 1. LabFlow Starter Repo Structure Audit ===
  [OK] docs/c4/workspace.dsl
  [OK] docs/adr/0005-architecture-lab-toolchain.md
  [OK] docs/eventstorming/booking-flow.json
  [OK] docker-compose.yml
  [OK] .env.example
  [OK] src/modules/booking/public-api.ts
  [OK] src/modules/equipment/public-api.ts

=== 2. Local Sandbox Safety Audit (Docker Compose + .env.example) ===
  Port bindings found: 3 | All bound to 127.0.0.1: true
  Storage sandbox enabled: true | Email sandbox enabled: true
  Production secret patterns leaked in .env.example: false

=== 3. Smoke Run Through Public Module Boundary ===
  Booking result: {"status":"CONFIRMED","roomId":"LAB-A301","studentId":"SE1809","kit":{"sku":"IOT-KIT-A","remaining":2}}
  Audit summary: missing=0, ready=true</div>

<h3>3. Diagrams as Code: Structurizr Lite (now <code>structurizr/structurizr</code> local) vs C4-PlantUML</h3>
<p>Think about the difference between a <strong>printed paper road map</strong> and <strong>Google Maps</strong>. If a city renames a street, someone has to redraw four separate paper maps (city overview, district zoom, street zoom, bus route) — and two of them inevitably stay outdated. Drawing architecture boxes by hand in draw.io or PowerPoint behaves like paper maps. <strong>Diagrams as Code</strong> — specifically <strong>Structurizr DSL</strong> created by Simon Brown (author of the C4 Model) — behaves like Google Maps: you describe the system <em>model</em> once in plain text, and then declare multiple <em>views</em> (System Context, Container, Component) projected from that single model. Rename a container on one line, and every diagram updates together.</p>

<p><strong>Quick vocabulary check before reading the DSL (we dive deeper in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Lesson 2.1</a>):</strong> Because Section 2 just started three <em>Docker containers</em>, do not confuse the word! In Simon Brown’s C4 Model, a <strong>Container</strong> does <em>not</em> mean a Docker container — it means any separately runnable/deployable unit or data store (such as our Next.js Web Portal, Core API, IoT Worker, PostgreSQL database, or Redis cache, whether deployed on bare metal, a VM, or Docker). Zooming one level inside a Container reveals its <strong>Components</strong> — the cohesive logical modules living inside that process (such as <code>booking</code> and <code>equipment</code> inside LabFlow’s Core API).</p>

<table>
<thead>
<tr><th>Criterion</th><th>Structurizr (<code>local</code> mode, formerly Structurizr Lite)</th><th>C4-PlantUML</th></tr>
</thead>
<tbody>
<tr><td><strong>Core strength</strong></td><td><strong>True model-first:</strong> define elements and relationships once; generate multiple consistent views automatically.</td><td><strong>Single-file portability:</strong> renders directly inside VS Code plugins, GitLab, GitHub Actions, or Markdown docs without running a web server.</td></tr>
<tr><td><strong>Setup in lab</strong></td><td>One lightweight Docker container using the unified official image <code>structurizr/structurizr</code> with <code>command: ["local"]</code> (the old standalone <code>structurizr/lite</code> image is EOL/archived), mounting <code>./docs/c4:/usr/local/structurizr</code> and serving live at <code>http://127.0.0.1:18780</code>.</td><td>Install PlantUML VS Code extension (uses Java/Graphviz or a local PlantUML server) and <code>!include</code> the C4 library.</td></tr>
<tr><td><strong>Trade-off / limitation</strong></td><td>Requires Structurizr local server or CLI to render visually; less flexible for non-C4 diagrams (like sequence diagrams or ERDs).</td><td>Each <code>.puml</code> file is a separate drawing — renaming a container requires editing every file unless you split shared <code>!include</code> files carefully.</td></tr>
<tr><td><strong>When NOT to use</strong></td><td>Do not use DSL for quick whiteboard brainstorming or UI wireframes — sketch on Excalidraw first, then promote stable decisions to DSL.</td><td>Do not duplicate many large architecture views by copy-pasting PlantUML files; switch to Structurizr DSL when multi-view consistency matters.</td></tr>
</tbody>
</table>

<p>Below is the complete, copy-ready <strong>LabFlow AI</strong> model from <code>docs/c4/workspace.dsl</code>. Drop it into your own project’s <code>docs/c4/</code> folder and start the <code>structurizr</code> container from Section 2 to explore all three C4 zoom levels interactively in your browser. <em>(This DSL file is not rendered by Structurizr inside this sandbox because Docker is unavailable here; Demo 2 parses this exact file and verifies zero drift against the real code modules.)</em></p>
<pre><code class="language-text"><span class="tok-comment">// File: chay/swarch-0-3-cai-dat/labflow-starter/docs/c4/workspace.dsl</span>
workspace "LabFlow AI" "Architecture lab model for LabFlow AI (Node.js/TypeScript &amp; Spring Boot)" {
    model {
        student = person "Student" "Books lab rooms and borrows IoT sensor kits."
        labAdmin = person "Lab Admin" "Manages lab schedules, kit condition, and maintenance."

        labflow = softwareSystem "LabFlow AI" "University lab booking, equipment lending, and IoT/AI platform." {
            webApp = container "Web Portal" "Next.js web UI for students and lab admins." "Next.js / TypeScript"
            coreApi = container "Core API (Modular Monolith)" "Handles room booking and equipment inventory." "Node.js TypeScript / Spring Boot" {
                bookingModule = component "booking" "Room reservation rules and booking lifecycle." "Module"
                equipmentModule = component "equipment" "Equipment pool invariants and checkouts." "Module"
            }
            iotWorker = container "IoT &amp; AI Worker" "Processes sensor telemetry and async AI grading jobs." "Worker Process"
            postgres = container "Primary Database" "Stores bookings, equipment stock, and outbox rows." "PostgreSQL 16"
            redis = container "Cache &amp; Queue" "Caches read views and dispatches background jobs." "Redis 7"
        }

        student -&gt; webApp "Books rooms and tracks kit loans via HTTPS"
        labAdmin -&gt; webApp "Audits inventory and approves maintenance"
        webApp -&gt; coreApi "Calls REST API (JSON/HTTPS)"
        bookingModule -&gt; equipmentModule "Checks and reserves kits through public port"
        coreApi -&gt; postgres "Reads/writes transactional state and outbox"
        coreApi -&gt; redis "Caches schedules and enqueues async jobs"
        iotWorker -&gt; postgres "Reads outbox jobs and records telemetry"
        iotWorker -&gt; redis "Consumes async job queue"
    }

    views {
        systemContext labflow "SystemContext" {
            include *
            autoLayout
        }
        container labflow "Containers" {
            include *
            autoLayout
        }
        component coreApi "CoreApiComponents" {
            include *
            autoLayout
        }
    }
}</code></pre>

<p>If your team or university report prefers <strong>C4-PlantUML</strong> inside VS Code or Markdown, here is the equivalent Container view snippet <em>(illustrative PlantUML syntax — not executed here; requires PlantUML/Graphviz on your machine)</em>:</p>
<pre><code class="language-text">@startuml LabFlow_Containers
!include &lt;C4/C4_Container&gt;

Person(student, "Student", "Books lab rooms and borrows IoT sensor kits")
System_Boundary(labflow, "LabFlow AI") {
    Container(web, "Web Portal", "Next.js / TypeScript", "Student &amp; Lab Admin UI")
    Container(api, "Core API", "Node.js TS / Spring Boot", "Modular Monolith: booking + equipment")
    ContainerDb(pg, "Primary Database", "PostgreSQL 16", "Bookings, stock, outbox")
    ContainerDb(redis, "Cache &amp; Queue", "Redis 7", "Read cache &amp; async jobs")
}
Rel(student, web, "Uses", "HTTPS")
Rel(web, api, "Calls", "JSON/HTTPS")
Rel(api, pg, "Reads/Writes", "SQL")
Rel(api, redis, "Caches &amp; Enqueues", "RESP")
@enduml</code></pre>

<p><strong>Run Demo 2 — automated code-to-diagram drift check + ADR toolchain audit:</strong> Because <code>workspace.dsl</code> is plain text in Git, a tiny Node script in CI can compare the <code>component</code> declarations inside <code>Core API</code> against the actual folders in <code>src/modules/</code> and catch forgotten diagram updates automatically, while also indexing every ADR under <code>docs/adr/</code>:</p>
<pre><code class="language-bash">node chay/swarch-0-3-cai-dat/02-dsl-and-adr-tools.ts</code></pre>
<div class="out">=== 1. Structurizr DSL Parser &amp; Code-to-Diagram Drift Check ===
  C4 Containers (5): Web Portal, Core API (Modular Monolith), IoT &amp; AI Worker, Primary Database, Cache &amp; Queue
  C4 Components in Core API (2): booking, equipment
  Code Modules in src/modules/ (2): booking, equipment
  Model-to-code drift: missingInDsl=0, missingInCode=0
  Relations modeled: 8 (e.g. bookingModule -&gt; equipmentModule (Checks and reserves kits through public port))

=== 2. ADR Toolchain Index &amp; Lifecycle Audit (docs/adr/) ===
  0000-initial-manual-diagrams.md | Status=Superseded by ADR-0005 | ADR-0000: Initial ad-hoc draw.io PNG diagrams (early prototype)
  0001-keep-domain-isolated.md | Status=Accepted | ADR-0001: Keep core domain isolated behind explicit ports
  0002-modular-monolith-start.md | Status=Accepted | ADR-0002: Start LabFlow as a Modular Monolith on a single VPS
  0003-modular-monolith-after-swd392.md | Status=Accepted | ADR-0003: Keep LabFlow as a Modular Monolith + Local Outbox instead of splitting into 4 microservices
  0004-consistency-and-event-boundaries.md | Status=Accepted | ADR-0004: Consistency strategy across LabFlow boundaries
  0005-architecture-lab-toolchain.md | Status=Accepted | ADR-0005: Standardize the LabFlow architecture lab toolchain

=== 3. Next ADR Preview (dry-run: adr-tools vs log4brains naming) ===
  adr-tools (sequential):     docs/adr/0006-eventstorming-board-convention.md
  log4brains (date-prefixed): docs/adr/20261202-eventstorming-board-convention.md
  Template sections: Context | Options Considered | Decision | Consequences</div>

<h3>4. ADR tooling in Git: adr-tools, log4brains, and never losing the "why"</h3>
<p>Think of an ADR folder like a <strong>numbered construction site logbook whose pages are stitched in</strong>. When a structural assumption changes six months later, you never rip out page 0000 and pretend it never happened — you write page 0005 and stamp page 0000 with <code>Superseded by ADR-0005</code>. That way, when a new teammate joins during OJT or maintenance, they immediately see <em>what was tried, why it failed, and what replaced it</em>.</p>

<p>Two popular open-source CLI tools automate ADR creation, naming, cross-linking, and publishing — notice they use <strong>different filename conventions</strong> (we will study full MADR templates and review workflows in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>):</p>
<ul>
<li><strong><code>adr-tools</code> (by Nat Pryce, Bash CLI):</strong> Ultra-lightweight shell scripts that initialize <code>docs/adr/</code> (starting at <code>0001-record-architecture-decisions.md</code>), auto-increment <strong>sequential numbers</strong> (<code>NNNN-slug.md</code>), create Nygard-format Markdown files, and wire bidirectional <code>Supersedes</code> / <code>Superseded by</code> links under the Nygard <code>## Status</code> section with a single flag (<code>-s &lt;number&gt;</code>).</li>
<li><strong><code>log4brains</code> (Node.js CLI &amp; static site generator):</strong> Ideal for Node.js/TypeScript teams and graduation projects (SEP490). Instead of sequential numbers, <code>log4brains</code> enforces <strong>date-prefixed filenames</strong> (<code>YYYYMMDD-slug.md</code>) so parallel Git branches never collide on the same ADR number, and builds a searchable static knowledge-base website with a visual decision timeline so PMs, testers, and thesis reviewers can browse ADRs in a browser without opening raw Markdown.</li>
</ul>

<p>Typical commands you run locally once you install either tool on your workstation <em>(illustrative CLI commands — not executed inside this sandbox because external package installation is disabled; Demo 2 above already demonstrated both sequential indexing and the two filename conventions in zero-dependency Node.js)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Option A: adr-tools (macOS Homebrew: brew install adr-tools)</span>
adr init docs/adr                                                 <span class="tok-comment"># creates 0001-record-architecture-decisions.md</span>
adr new "Use manual draw.io PNG diagrams"                         <span class="tok-comment"># creates 0002-use-manual-draw-io-png-diagrams.md</span>
adr new -s 2 "Standardize the LabFlow architecture lab toolchain" <span class="tok-comment"># creates 0003-... &amp; adds Superseded under ## Status in 0002</span>

<span class="tok-comment"># Option B: log4brains (Node.js ecosystem — creates YYYYMMDD-slug.md + searchable static portal)</span>
npx log4brains init
npx log4brains adr new "Standardize the LabFlow architecture lab toolchain"
npx log4brains preview</code></pre>

<p><strong>What if…?</strong> Suppose your SWP391/SEP490 team stores ADRs inside a teammate’s personal Notion workspace instead of <code>docs/adr/</code> in Git. Three months later, that teammate graduates or leaves the outsourcing project, the Notion link expires, and nobody reviewing a Pull Request can verify which decision applied to which Git tag. Keeping plain Markdown ADRs inside Git guarantees that every code branch carries the exact decisions that produced it — and requires zero paid SaaS subscriptions.</p>

<p>Here is the complete <strong>ADR-0005</strong> for LabFlow AI (continuing <code>ADR-0001</code>..<code>ADR-0004</code> from earlier lessons in Section 0 and formally superseding the week-1 static diagram approach in <code>ADR-0000</code>; note that our starter repo uses a compact bullet header parsed by Demo 2, whereas <code>adr-tools -s</code> updates Nygard’s <code>## Status</code> heading), ready to copy into your own project:</p>
<pre><code class="language-text"># ADR-0005: Standardize the LabFlow architecture lab toolchain

- Status: Accepted
- Date: 2026-12-02
- Supersedes: ADR-0000

## Context
The team needs one repeatable local lab supporting both Node.js/TypeScript (primary track)
and Java 21 / Spring Boot (secondary track) without leaking production credentials or
letting diagrams and module boundaries rot.

## Options Considered
1. Static draw.io PNGs + Notion ADRs + manual PR reviews — drifts out of sync and fails
   when team members leave.
2. Full local Kubernetes + Kafka cluster from day 1 — burns laptop RAM and slows feedback
   loops before domain boundaries exist.
3. Lightweight Git-first lab: Structurizr DSL in docs/c4/, Markdown ADRs in docs/adr/,
   EventStorming archives + normalized JSON manifests in docs/eventstorming/, automated
   boundary tests (node:test / ArchUnit / Spring Modulith), and a loopback-bound Docker
   Compose sandbox (127.0.0.1).

## Decision
Choose Option 3. Every architecture artifact lives in Git beside the code and is verified
automatically in CI.

## Consequences
+ New teammates bootstrap the architecture workspace in minutes with zero production keys.
+ Diagrams, ADRs, and module rules stay versioned with pull requests.
- Requires 10–15 minutes of upfront setup and discipline to update DSL/ADRs inside the
  same PR as structural changes.</code></pre>

<h3>5. Automated boundary guards: Node.js Fitness Suite alongside ArchUnit &amp; Spring Modulith</h3>
<p>Imagine a supermarket that hangs a paper sign saying <em>"Please do not walk out with unpaid items"</em> versus one that installs <strong>electronic security gates at the exit</strong>. Architecture guidelines written only in a wiki are paper signs — under deadline pressure at 11 PM before a sprint demo, someone takes a shortcut and imports another module’s internal database table directly. An automated <strong>fitness function</strong> (a term formalized by Neal Ford, Rebecca Parsons, and Patrick Kua in <em>Building Evolutionary Architectures</em>) is the electronic gate: it runs as an ordinary unit test on every commit and breaks the build the second a forbidden dependency appears.</p>

<p><strong>Run Demo 3 (Node.js / TypeScript track):</strong> Inspect <code>chay/swarch-0-3-cai-dat/03-arch-fitness.test.ts</code>. It scans every TypeScript file under <code>src/modules/</code> and enforces two non-negotiable rules: (1) <code>DOMAIN_MUST_STAY_PURE</code> — files inside <code>/domain/</code> must never import <code>node:sqlite</code>, Prisma, or Express; (2) <code>NO_CROSS_MODULE_INTERNAL_IMPORT</code> — any relative import targeting another module must point strictly to <code>&lt;module&gt;/public-api.ts</code> (blocking both <code>equipment/internal/*</code> and bypassing shortcuts like <code>equipment/domain/*</code>). The second test feeds it our deliberate offender <code>src/violations/illegal-internal-import.ts</code> and proves the scanner catches both violations:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Run: node --test chay/swarch-0-3-cai-dat/03-arch-fitness.test.ts</span>
<span class="tok-comment">// Core rule checks from 03-arch-fitness.test.ts</span>
for (const spec of imports) {
  if (isDomain &amp;&amp; (spec.startsWith('node:sqlite') || spec.includes('prisma') || spec.includes('express'))) {
    violations.push({
      file: rel,
      rule: 'DOMAIN_MUST_STAY_PURE',
      detail: &#96;Domain file imports infrastructure dependency "&#36;{spec}"&#96;,
    });
  }
  if (spec.startsWith('.')) {
    const resolvedRel = path
      .relative(SRC_ROOT, path.resolve(path.dirname(filePath), spec))
      .replaceAll(path.sep, '/');
    const targetMod = resolvedRel.match(/^modules&#92;/([^&#92;/]+)&#92;/(.+)$/);
    if (targetMod &amp;&amp; targetMod[1] !== currentModule &amp;&amp; targetMod[2] !== 'public-api.ts') {
      violations.push({
        file: rel,
        rule: 'NO_CROSS_MODULE_INTERNAL_IMPORT',
        detail: &#96;Cross-module import must target "&#36;{targetMod[1]}/public-api.ts", got "&#36;{spec}"&#96;,
      });
    }
  }
}</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — timing varies per machine):</p>
<div class="out">✔ all production modules under src/modules/ obey module &amp; domain boundaries (1.816625ms)
✔ fitness scanner catches cross-module internal import and domain DB leak in violations/ (0.524583ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 90.826291</div>

<p><strong>On the Java 21 / Spring Boot side — Demo 4 (runnable JDK 21) + ArchUnit &amp; Spring Modulith:</strong> First, run our pure JDK 21 single-file scanner on <code>labflow-starter/java-sample/</code> (containing clean <code>BookingService.java</code> and deliberately broken <code>BadDomainLeak.java</code>) to see the exact same boundary rules enforced in Java 21 using <code>record</code> and <code>java.nio.file.Files</code> — mirroring Spring Modulith’s rule that only <code>com.labflow.&lt;module&gt;</code>’s root package is public and any nested sub-package (<code>.internal.*</code>, <code>.domain.*</code>, etc.) is rejected across modules:</p>
<pre><code class="language-java"><span class="tok-comment">// Run: java chay/swarch-0-3-cai-dat/04-JavaModuleBoundaryCheck.java</span>
<span class="tok-comment">// Core excerpt from 04-JavaModuleBoundaryCheck.java (JDK 21)</span>
record ArchViolation(String file, String rule, String detail) {}
<span class="tok-comment">// Inside file scan loop:</span>
if (isDomain &amp;&amp; (imp.startsWith("jakarta.persistence.") || imp.startsWith("org.springframework."))) {
    violations.add(new ArchViolation(root.relativize(file).toString(),
            "DOMAIN_PURE", "Domain imports framework/JPA: " + imp));
}
if (imp.startsWith("com.labflow.")) {
    String rest = imp.substring("com.labflow.".length());
    int firstDot = rest.indexOf('.');
    if (firstDot &gt; 0) {
        String targetModule = rest.substring(0, firstDot);
        String afterModule = rest.substring(firstDot + 1);
        if (!targetModule.equals(module) &amp;&amp; afterModule.contains(".")) {
            violations.add(new ArchViolation(root.relativize(file).toString(),
                    "MODULITH_BOUNDARY",
                    "Cross-module sub-package import (only com.labflow." + targetModule + " root is public): " + imp));
        }
    }
}</code></pre>
<div class="out">Scanned Java files: 2
  [VIOLATION] DOMAIN_PURE in com/labflow/booking/domain/BadDomainLeak.java -&gt; Domain imports framework/JPA: jakarta.persistence.Entity
  [VIOLATION] MODULITH_BOUNDARY in com/labflow/booking/domain/BadDomainLeak.java -&gt; Cross-module sub-package import (only com.labflow.equipment root is public): com.labflow.equipment.internal.EquipmentJpaRepository
Total violations caught: 2</div>

<p>In a full Spring Boot project, you do not need to write a custom regex scanner — two battle-tested JVM libraries inspect compiled <code>.class</code> bytecode directly inside JUnit 5 (we will master both in <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>; you can also preview modular boundaries in <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Solo 5-Role Project 5.2</a>):</p>
<ul>
<li><strong>ArchUnit (<code>com.tngtech.archunit:archunit-junit5</code>):</strong> Lets you assert arbitrary package, layer, and annotation rules in plain fluent Java (e.g., <code>..domain..</code> must not depend on <code>jakarta.persistence..</code> or <code>org.springframework..</code>).</li>
<li><strong>Spring Modulith (<code>org.springframework.modulith:spring-modulith-starter-test</code>):</strong> Treats every direct sub-package under your main application class (<code>com.labflow.booking</code>, <code>com.labflow.equipment</code>) as an Application Module. By default, <strong>only each module’s root package is public</strong> — <em>every</em> nested sub-package beneath it (<code>.internal</code>, <code>.domain</code>, <code>.infra</code>, etc.) is encapsulated unless explicitly exposed with <code>@NamedInterface</code>. Calling <code>modules.verify()</code> rejects both cyclic dependencies and any cross-module import into another module’s nested sub-packages, and <code>new Documenter(modules).writeModulesAsPlantUml()</code> even generates C4/PlantUML diagrams automatically!</li>
</ul>

<p><strong>Maven setup (<code>pom.xml</code>):</strong> A fresh project generated from <a href="/courses/spring-boot/learn?lessonSlug=sb-0-1-cai-dat">Spring Boot 0.1</a> inherits <code>spring-boot-starter-parent</code>, which does <strong>not</strong> manage Spring Modulith versions automatically. If you paste <code>spring-modulith-starter-test</code> without importing <code>spring-modulith-bom</code> in <code>&lt;dependencyManagement&gt;</code>, Maven immediately fails with a missing-version error. Add this minimal block to your <code>pom.xml</code> <em>(illustrative Maven snippet — not executed inside this sandbox)</em>:</p>
<pre><code class="language-xml"><span class="tok-comment">&lt;!-- File: pom.xml (Spring Boot 3.x + Maven — illustrative, not executed here) --&gt;</span>
&lt;properties&gt;
  &lt;spring-modulith.version&gt;1.3.4&lt;/spring-modulith.version&gt;
  &lt;archunit.version&gt;1.3.0&lt;/archunit.version&gt;
&lt;/properties&gt;

&lt;dependencyManagement&gt;
  &lt;dependencies&gt;
    &lt;dependency&gt;
      &lt;groupId&gt;org.springframework.modulith&lt;/groupId&gt;
      &lt;artifactId&gt;spring-modulith-bom&lt;/artifactId&gt;
      &lt;version&gt;&#36;{spring-modulith.version}&lt;/version&gt;
      &lt;type&gt;pom&lt;/type&gt;
      &lt;scope&gt;import&lt;/scope&gt;
    &lt;/dependency&gt;
  &lt;/dependencies&gt;
&lt;/dependencyManagement&gt;

&lt;dependencies&gt;
  &lt;dependency&gt;
    &lt;groupId&gt;org.springframework.modulith&lt;/groupId&gt;
    &lt;artifactId&gt;spring-modulith-starter-test&lt;/artifactId&gt;
    &lt;scope&gt;test&lt;/scope&gt;
  &lt;/dependency&gt;
  &lt;dependency&gt;
    &lt;groupId&gt;com.tngtech.archunit&lt;/groupId&gt;
    &lt;artifactId&gt;archunit-junit5&lt;/artifactId&gt;
    &lt;version&gt;&#36;{archunit.version}&lt;/version&gt;
    &lt;scope&gt;test&lt;/scope&gt;
  &lt;/dependency&gt;
&lt;/dependencies&gt;</code></pre>

<p><em>(The Spring Boot JUnit 5 snippet below is illustrative and not executed in this sandbox — it requires Maven/Gradle with the dependencies above; the exact same boundary violation detection ran live above in Demo 3 and Demo 4.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative JUnit 5 tests in a Spring Boot + Maven/Gradle project (not executed here)</span>
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

@AnalyzeClasses(packages = "com.labflow")
class ArchitectureFitnessTest {

    @ArchTest
    static final ArchRule domainMustNotDependOnSpringOrJpa =
        noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework..", "jakarta.persistence..");

    @Test
    void verifyModularMonolithBoundariesAndGenerateDocs() {
        ApplicationModules modules = ApplicationModules.of(LabFlowApplication.class);
        modules.verify(); <span class="tok-comment">// fails build on cycles or cross-module access into any nested sub-package (unless @NamedInterface)</span>
        new Documenter(modules).writeModulesAsPlantUml();
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing dozens of hyper-strict ArchUnit / fitness rules on Day 1 before the team agrees on folder conventions.</strong> Every harmless helper class triggers a cryptic build failure, developers get frustrated, and within a week someone slaps <code>@Disabled</code> on the entire test class. Start with <strong>two high-signal rules</strong>: (1) pure domain cannot import DB/HTTP frameworks, and (2) cross-module imports may only target another module’s public API (<code>public-api.ts</code> in Node / root module package in Spring Modulith). Add more rules only after the team feels a real pain point.</p></div>

<h3>6. Setting up a virtual EventStorming board (Excalidraw / Miro) and archiving it in Git</h3>
<p>Ever watched a 4-person student group argue for two hours because everyone read the same 30-page Word specification and imagined a different workflow? <strong>EventStorming</strong> (created by Alberto Brandolini around 2013 — studied in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Lesson 6.5</a>) replaces endless text specs with a <strong>detective’s timeline wall</strong>. Everyone places color-coded sticky notes from left (earlier) to right (later) describing what actually happens in the business.</p>

<p>Prepare a reusable sticky-note palette on your virtual board right now using the standard six colors:</p>
<table>
<thead>
<tr><th>Sticky color</th><th>Element</th><th>Naming rule</th><th>LabFlow example</th></tr>
</thead>
<tbody>
<tr><td><strong>Orange</strong></td><td><strong>Domain Event</strong></td><td>Past tense verb (something that already happened)</td><td><code>LabSlotBooked</code>, <code>EquipmentReserved</code></td></tr>
<tr><td><strong>Blue</strong></td><td><strong>Command</strong></td><td>Imperative verb (what triggers the event)</td><td><code>BookLabSlot</code>, <code>ReserveSensorKit</code></td></tr>
<tr><td><strong>Small Yellow</strong></td><td><strong>Actor / Role</strong></td><td>Who initiates the command</td><td><code>Student</code>, <code>LabAdmin</code></td></tr>
<tr><td><strong>Lilac / Purple</strong></td><td><strong>Policy</strong></td><td>"Whenever [Event] → trigger [Command]"</td><td><code>Whenever LabSlotBooked → ReserveSensorKit</code></td></tr>
<tr><td><strong>Large Yellow</strong></td><td><strong>Aggregate</strong></td><td>Noun enforcing invariants between Command &amp; Event</td><td><code>BookingSchedule</code>, <code>EquipmentPool</code></td></tr>
<tr><td><strong>Red / Magenta</strong></td><td><strong>Hotspot</strong></td><td>Unresolved question, conflict, or edge case</td><td><code>Who pays if an oscilloscope probe breaks?</code></td></tr>
</tbody>
</table>

<p><strong>Excalidraw vs Miro for your lab:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Pick board</span><span class="lz-t">Excalidraw (solo/small team) or Miro (large workshop)</span><span class="lz-d"><strong>Excalidraw</strong> is free, fast, needs zero login, and exports clean <code>.excalidraw</code> JSON right into Git. <strong>Miro</strong> shines for live multi-team sessions with built-in EventStorming templates (free tier limits active editable boards).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Build legend</span><span class="lz-t">Pin the 6-color sticky legend at top-left</span><span class="lz-d">Clone six pre-colored rectangles before inviting teammates so nobody invents random colors mid-session.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Storm left → right</span><span class="lz-t">Events first, then commands, aggregates &amp; hotspots</span><span class="lz-d">Drop all orange past-tense events along a timeline first; mark every argument with a red Hotspot sticky instead of stalling the meeting.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Archive &amp; normalize</span><span class="lz-t">Commit <code>*.excalidraw</code> &amp; write a normalized manifest in <code>docs/eventstorming/</code></span><span class="lz-d">Never leave domain discovery trapped on a disposable cloud board. Commit the raw <code>*.excalidraw</code> drawing (which uses <code>{ "type": "excalidraw", "elements": [...] }</code>) to preserve the visual board, and maintain a normalized JSON manifest (<code>booking-flow.json</code>) matching your project’s lint schema (<code>stickies</code>, <code>emits</code>, <code>owner</code>) so CI can audit it and turn every red Hotspot into an issue or ADR.</span></div>
</div>

<p><strong>Run Demo 5 — lint a normalized EventStorming manifest in Node.js:</strong> Distinguish the two files clearly: the raw file exported from Excalidraw is <code>*.excalidraw</code> (used to reopen and edit the drawing, with shape <code>{ "type": "excalidraw", "elements": [...] }</code>), whereas <code>docs/eventstorming/booking-flow.json</code> is a <strong>normalized manifest</strong> distilled by the team into our project’s schema (<code>stickies</code>, <code>emits</code>, <code>owner</code>) so CI can lint it automatically. Our starter manifest plants two realistic workshop mistakes: one orange event named in imperative tense (<code>CheckKitReturn</code> instead of <code>KitReturnChecked</code>) and one red Hotspot with no assigned owner. Run the linter to catch both automatically:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Run: node chay/swarch-0-3-cai-dat/05-eventstorming-lint.ts</span>
<span class="tok-comment">// Core validation excerpt from 05-eventstorming-lint.ts</span>
const pastTenseEnding = /(ed|Booked|Reserved|Detected|Cancelled|Returned|Issued|Created|Failed)$/;
for (const s of board.stickies) {
  if (s.type === 'event' &amp;&amp; !pastTenseEnding.test(s.label)) {
    issues.push(&#96;[EVENT_TENSE] &#36;{s.id} "&#36;{s.label}" is not in past tense (rename e.g. KitReturnChecked)&#96;);
  }
  if (s.type === 'hotspot' &amp;&amp; (!s.owner || s.owner.trim() === '')) {
    issues.push(&#96;[UNOWNED_HOTSPOT] &#36;{s.id} "&#36;{s.label}" has no assigned owner to resolve it&#96;);
  }
}</code></pre>
<div class="out">=== EventStorming Board Audit: LabFlow Big-Picture Booking &amp; Lending Flow (Excalidraw) ===
  Stickies: 12 | actor=1, command=2, aggregate=2, event=4, policy=1, hotspot=2
  Candidate Bounded Contexts: booking, equipment
  Actionable findings (2):
    - [EVENT_TENSE] E4 "CheckKitReturn" is not in past tense (rename e.g. KitReturnChecked)
    - [UNOWNED_HOTSPOT] H2 "Who pays when an oscilloscope probe breaks?" has no assigned owner to resolve it</div>

<h3>7. Tooling trade-offs: what you gain, what you pay, and when NOT to adopt it</h3>
<p>Every tool in this lab has a maintenance cost. Good architects never install a tool simply because it looks impressive on a resume — they match the toolchain to team size and project lifespan:</p>
<table>
<thead>
<tr><th>Lab instrument</th><th>What you gain</th><th>What you pay</th><th>When NOT to use it</th></tr>
</thead>
<tbody>
<tr><td><strong>Structurizr DSL / C4-PlantUML</strong></td><td>Versioned diagrams in Git, PR diffs, zero drift across multiple zoom levels.</td><td>Initial DSL learning curve and occasional layout tuning if auto-layout looks cramped.</td><td>Throwaway weekend hackathons or quick whiteboard ideation.</td></tr>
<tr><td><strong>ADR toolchain (<code>adr-tools</code> / <code>log4brains</code>)</strong></td><td>Institutional memory of trade-offs; prevents teams from re-arguing settled decisions months later.</td><td>Discipline to write one concise page per major decision and keep statuses updated.</td><td>Trivial reversible choices (linter spacing, button colors) — keep ADRs for hard-to-reverse architectural choices only.</td></tr>
<tr><td><strong>ArchUnit / Spring Modulith / Node fitness tests</strong></td><td>Boundaries enforced objectively in seconds on every PR with zero human friction.</td><td>Tests must be updated intentionally when you reorganize modules; poorly scoped rules cause false positives.</td><td>Tiny single-module CRUD scripts maintained by one developer.</td></tr>
<tr><td><strong>Docker Compose local sandbox</strong></td><td>Reproducible PostgreSQL/Redis versions across Mac/Windows/Linux with zero cloud cost or prod key risk.</td><td>Extra local RAM overhead when running containers; requires Docker Engine installed.</td><td>Pure domain logic unit tests — keep those in-memory / <code>node:sqlite</code> so tests finish in milliseconds instead of waiting for containers (see also <a href="/courses/docker/learn?lessonSlug=dk-13-3-db-that-cho-test">Docker 13.3</a>).</td></tr>
</tbody>
</table>

<h3>8. How companies do this in practice</h3>
<ul>
<li><strong>Golden Path / Starter Template Repos:</strong> Mid-to-large engineering organizations (including product teams and mature outsourcing units at companies like FPT Software) maintain an internal starter template pre-wired with <code>docs/adr/</code>, <code>docs/c4/workspace.dsl</code>, a loopback-safe <code>docker-compose.yml</code>, and baseline ArchUnit or ESLint boundary rules. When a new project kicks off, developers clone the Golden Path instead of inventing conventions from scratch.</li>
<li><strong>Fast Architecture Gates in CI:</strong> Every Pull Request runs a GitHub Actions workflow (see <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>) that executes unit tests plus ArchUnit / Node boundary checks and validates Structurizr DSL syntax in seconds. Breaking a module boundary fails the PR automatically before a human reviewer even opens it.</li>
<li><strong>Digitizing Workshops Immediately:</strong> After a focused EventStorming session on Miro or Excalidraw with a client BA or Product Owner, the Tech Lead exports the board snapshot into Git, converts every red Hotspot into a tracked Jira/CT Work ticket with an explicit owner, and drafts the first 2–3 ADRs during the same week while context is fresh.</li>
<li><strong>Strict Credential Isolation Between Local Lab and Production:</strong> Mature teams never distribute production cloud storage buckets, real SMTP credentials, or live payment keys to developer laptops. Local Docker Compose + sandbox adapters (just like the post-10/10/2026 safeguard on <code>cuongthai.com</code>) ensure a buggy dev script can never pollute customer data.</li>
</ul>

<h3>9. What interviewers will ask</h3>
<ol>
<li><strong>(Intern / OJT) "Why bother with Structurizr DSL or C4-PlantUML instead of just drawing a PNG in draw.io and pasting it into our README?"</strong>
  <ul>
    <li><em>Model answer:</em> A PNG is a binary blob — Git cannot diff what changed, reviewers cannot inspect it inside a Pull Request, and renaming one container forces manual edits across multiple files. With Structurizr DSL, the architecture model lives as plain text right beside the code, produces clean diffs, generates multiple consistent views from one source, and can even be checked automatically against real code modules in CI.</li>
    <li><em>Follow-up "why" question:</em> "Then should we ban Excalidraw and draw.io completely?" → <em>Answer:</em> No — Excalidraw/Miro are far faster for live brainstorming and EventStorming; once a structure stabilizes, promote it into Structurizr DSL as the source of truth.</li>
    <li><em>Common mistake:</em> Saying "Structurizr looks prettier." Visually, hand-tuned slides often look prettier — the real win is <strong>version control, reviewability, and staying in sync with code</strong>.</li>
  </ul>
</li>
<li><strong>(Fresher / 1 year) "How do you stop a newly onboarded developer from accidentally importing another module’s internal repository in Spring Boot or Node.js without having a senior police every PR?"</strong>
  <ul>
    <li><em>Model answer:</em> Encode the module boundary as an automated fitness test that runs in CI. In Spring Boot, use <strong>Spring Modulith</strong> (<code>ApplicationModules.of(...).verify()</code>) — which exposes only each module’s root package by default and rejects cross-module access into <strong>any</strong> nested sub-package (<code>.internal</code>, <code>.domain</code>, etc.) unless annotated with <code>@NamedInterface</code> — paired with <strong>ArchUnit</strong> rules banning framework/JPA imports inside <code>..domain..</code>. In Node.js/TypeScript, enforce the exact same rule via a <code>node:test</code> import scanner or ESLint boundary plugin so only <code>public-api.ts</code> can be imported across modules.</li>
    <li><em>Follow-up "why" question:</em> "Does ArchUnit catch runtime reflection or dynamic SQL joins across tables?" → <em>Answer:</em> ArchUnit inspects compiled Java class dependencies — it stops code-level coupling, while database schema separation (separate schemas/roles or query reviews) is still needed to prevent cross-module SQL joins.</li>
    <li><em>Common mistake:</em> Saying "Write it in Confluence and remind people during code review." Documentation alone decays whenever deadlines tighten.</li>
  </ul>
</li>
<li><strong>(1–2 years) "If your team uses <code>adr-tools</code> or <code>log4brains</code> and discovers six months later that ADR-0002 was a bad choice, should you edit ADR-0002 directly?"</strong>
  <ul>
    <li><em>Model answer:</em> Never overwrite or delete an accepted ADR’s original rationale. Create a new ADR (e.g., ADR-0008) documenting the new context and decision, mark ADR-0008 with <code>Supersedes: ADR-0002</code>, and update only the status header of ADR-0002 to <code>Superseded by ADR-0008</code>. That preserves historical reasoning so future engineers do not repeat the abandoned approach.</li>
    <li><em>Follow-up "why" question:</em> "Should every single PR have an ADR?" → <em>Answer:</em> No — that creates bureaucracy and ADR fatigue. Write ADRs only for architecturally significant, hard-to-reverse decisions (boundaries, data ownership, consistency model, major tech choices).</li>
    <li><em>Common mistake:</em> Treating ADRs like living specification docs and silently rewriting old files, which destroys the decision history.</li>
  </ul>
</li>
<li><strong>(3+ years / Tech Lead) "You are bootstrapping a new 5-developer project. How do you roll out an architecture lab and CI guardrails without slowing the team down?"</strong>
  <ul>
    <li><em>Model answer:</em> Keep the Day-1 Golden Path minimal and fast: one loopback-bound <code>docker-compose.yml</code> (Postgres + Redis + Structurizr local), one starter <code>workspace.dsl</code>, a <code>docs/adr/</code> folder with the first 2 foundational ADRs, and just 2 high-value CI boundary tests (pure domain + cross-module imports restricted to each module’s public API) running in seconds. Expand rules incrementally only when real coupling incidents appear, and keep pure domain tests runnable without Docker so local feedback stays instant.</li>
    <li><em>Follow-up "why" question:</em> "How do you get buy-in if developers complain that writing ADRs and fixing ArchUnit errors slows down ticket velocity?" → <em>Answer:</em> Show concrete incident costs (e.g., how a cross-module shortcut broke two features during a sprint or how missing sandbox guards polluted production) and keep ADR templates short (1 page) reviewed right inside the normal PR workflow.</li>
    <li><em>Common mistake:</em> Dropping heavy enterprise frameworks, dozens of strict lint rules, and local Kubernetes on Day 1 — which turns architecture into a hated bottleneck.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run the starter repo and sandbox audit: <code>node chay/swarch-0-3-cai-dat/01-labflow-scaffold-check.ts</code> (on Node 22 older than 22.18, add <code>--experimental-strip-types</code>). Verify that all 7 required paths report <code>[OK]</code> and <code>All bound to 127.0.0.1: true</code>.</li>
<li>Run the Structurizr DSL drift check and ADR lifecycle audit: <code>node chay/swarch-0-3-cai-dat/02-dsl-and-adr-tools.ts</code>. Observe how <code>0000-initial-manual-diagrams.md</code> is marked <code>Superseded by ADR-0005</code> and how <code>missingInDsl=0, missingInCode=0</code> confirms code-to-diagram alignment.</li>
<li>Run the Node.js architecture fitness test suite: <code>node --test chay/swarch-0-3-cai-dat/03-arch-fitness.test.ts</code>. Then inspect <code>chay/swarch-0-3-cai-dat/labflow-starter/src/violations/illegal-internal-import.ts</code> and trace why both <code>DOMAIN_MUST_STAY_PURE</code> and <code>NO_CROSS_MODULE_INTERNAL_IMPORT</code> triggered.</li>
<li>(If JDK 21 is installed on your machine) Run <code>java chay/swarch-0-3-cai-dat/04-JavaModuleBoundaryCheck.java</code> and compare the two caught violations in <code>BadDomainLeak.java</code> against the Node.js fitness scanner in Step 3.</li>
<li>Run <code>node chay/swarch-0-3-cai-dat/05-eventstorming-lint.ts</code>, read the two actionable findings (<code>[EVENT_TENSE]</code> on <code>E4</code> and <code>[UNOWNED_HOTSPOT]</code> on <code>H2</code>), and then set up your own capstone repo skeleton (<code>docs/c4/</code>, <code>docs/adr/</code>, <code>docs/eventstorming/</code>, <code>docker-compose.yml</code> bound to <code>127.0.0.1</code>) plus a blank 6-color EventStorming legend in Excalidraw or Miro.</li>
</ol>
<p><strong>Done when:</strong> Demo 1 prints <code>Audit summary: missing=0, ready=true</code>; Demo 2 prints <code>Model-to-code drift: missingInDsl=0, missingInCode=0</code>; Demo 3 reports <code>pass 2 / fail 0</code>; Demo 4 (if JDK 21 is available) prints <code>Total violations caught: 2</code>; Demo 5 flags both <code>E4</code> and <code>H2</code>; and your own project repo has <code>docs/c4/workspace.dsl</code>, an adapted <code>ADR-0005</code>, and a 6-color EventStorming board ready for Chapter 1.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Diagrams as Code</span><span class="v">Describing architecture diagrams in plain-text files inside Git so they diff in Pull Requests and render deterministically from one model.</span></div>
<div class="kv"><span class="k">Structurizr DSL</span><span class="v">Domain-specific language created by Simon Brown to define a C4 architecture model once and project Context, Container, and Component views.</span></div>
<div class="kv"><span class="k">ArchUnit</span><span class="v">Open-source Java testing library that inspects compiled JVM bytecode in JUnit to enforce package, layer, and architecture rules automatically.</span></div>
<div class="kv"><span class="k">Spring Modulith</span><span class="v">Spring project that structures a Spring Boot Modular Monolith by package boundaries, verifies internal encapsulation, and generates module docs.</span></div>
<div class="kv"><span class="k">ADR Toolchain (adr-tools / log4brains)</span><span class="v">CLI utilities that create, organize (sequential <code>NNNN-*.md</code> in <code>adr-tools</code>; date-prefixed <code>YYYYMMDD-slug.md</code> plus a static web portal in <code>log4brains</code>), link (<code>Supersedes</code>), and publish Markdown Architecture Decision Records directly from Git.</span></div>
<div class="kv"><span class="k">EventStorming Hotspot</span><span class="v">A red/magenta sticky note marking an unresolved business question, risk, or conflict discovered during a domain-modeling workshop.</span></div>
<div class="kv"><span class="k">Loopback Sandbox Parity</span><span class="v">Binding local Docker Compose services strictly to <code>127.0.0.1</code> with sandbox storage/email defaults so local dev can never expose ports or pollute production.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An architecture lab is not a heavy cloud cluster — it is five lightweight, Git-first instruments: EventStorming archives/manifests, Diagrams as Code, immutable ADRs, automated boundary fitness tests, and a loopback-bound Docker Compose sandbox.</li>
<li>Always isolate local development from production credentials and bind local Docker Compose ports to <code>127.0.0.1</code> to prevent both accidental production pollution (like the 10/10/2026 incident on <code>cuongthai.com</code>) and LAN exposure.</li>
<li>Structurizr DSL keeps Context, Container, and Component views consistent from one text model, while C4-PlantUML shines for single-file portability inside VS Code and Markdown.</li>
<li>Tools like <code>adr-tools</code> (sequential <code>NNNN-*.md</code>) and <code>log4brains</code> (date-prefixed <code>YYYYMMDD-slug.md</code> + static web portal) keep ADR chronology and <code>Superseded</code> history intact inside Git — never delete or silently rewrite an accepted ADR.</li>
<li>Automated boundary checks (<code>node:test</code> scanners in Node.js/TypeScript; ArchUnit and Spring Modulith in Java 21 / Spring Boot) turn architectural rules from easily ignored wiki text into objective CI gates.</li>
<li>Now that your workbench is ready, put it to work in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Lab 0.4 + Project Milestone 0</a> before stepping into <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Chapter 1 — What Counts as Architecture</a> (you can also track the broader learning path on <a href="/roadmap/software-architect">Software Architect Roadmap</a> and <a href="/roadmap/backend">Backend Roadmap</a>).</li>
</ul>

<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Structurizr Official Documentation (DSL &amp; Local Server)</span><span class="lc-sub">Reference guide for Structurizr DSL syntax, multi-view C4 models, and running the unified structurizr/structurizr image in local mode via Docker (replacing the archived Structurizr Lite image).</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Simon Brown’s official guide to the four C4 abstraction levels (Context, Containers, Components, Code) and diagramming notation.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit Official User Guide</span><span class="lc-sub">Learn how to write JUnit 5 architecture rules enforcing layered, onion, hexagonal, and module boundaries on JVM bytecode.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Project Page</span><span class="lc-sub">Official documentation for verifying Spring Boot application modules, internal encapsulation, and auto-generating PlantUML diagrams.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Central directory of ADR templates (Nygard, MADR) and CLI tools including adr-tools and log4brains.</span></span>
</a>
<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming by Alberto Brandolini</span><span class="lc-sub">Official resource for Big Picture, Process Modeling, and Design Level EventStorming sticky-note conventions.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">Pragmatic 12-section documentation structure that complements C4 diagrams and ADRs in your repo’s docs folder.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · Dựng phòng lab kiến trúc</span>
<h2>Dựng phòng lab kiến trúc cho LabFlow: sơ đồ dạng mã, ADR trong Git, hàng rào ranh giới tự động và bảng EventStorming</h2>
<p class="lead">Kỹ sư kết cấu không bao giờ đổ bê tông trước khi cân chỉnh thước đo và dây dọi. Trước khi bước vào Chương 1, bạn cần một xưởng thực hành cục bộ gọn nhẹ, lặp lại được cho <strong>LabFlow AI</strong> — chạy thẳng trên <strong>Node.js 22+ / TypeScript</strong> (ngăn xếp chính của bạn) kèm bản đối chiếu <strong>Java 21 / Spring Boot</strong> song song. Trong bài này, bạn sẽ lắp ráp trọn bộ năm công cụ kiến trúc dùng xuyên suốt cả 14 chương: khung repo mẫu LabFlow, hộp cát (sandbox) Docker Compose an toàn trên <code>127.0.0.1</code>, sơ đồ dạng mã nguồn (Diagrams as Code) với Structurizr Lite / C4-PlantUML, chuỗi công cụ ADR (Architecture Decision Record — bản ghi quyết định kiến trúc) trong Git, bài kiểm thử ranh giới tự động (Node <code>node:test</code> song song với ArchUnit &amp; Spring Modulith), và bảng EventStorming (dán thẻ khám phá sự kiện miền) lưu được vào Git.</p>

<div class="callout ok"><p>↪ Đã học trên nền tảng (bài này <strong>không</strong> giảng lại bước cài đặt cơ bản): <a href="/courses/nodejs/learn?lessonSlug=nodejs-0-3-cai-dat">Node.js 0.3</a> hướng dẫn cài Node/npm; <a href="/courses/spring-boot/learn?lessonSlug=sb-0-1-cai-dat">Spring Boot 0.1</a> cài JDK 21 và tạo dự án bằng Spring Initializr; <a href="/courses/docker/learn?lessonSlug=dk-0-2-cai-dat">Docker 0.2</a> và <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a> dựng Docker Engine và file Compose đầu tiên; <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3</a> dựng khung Express 5 đầu tiên cho LabFlow; <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-6-4-docker-compose-seed-env">Dự án 1 mình 5 vai 6.4</a> lo dữ liệu mẫu (seed) và tệp cấu hình môi trường; còn <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2</a> giới thiệu cách viết ADR đầu tiên. Bài này tập trung hoàn toàn vào việc nối thành một <strong>bàn đo kiến trúc</strong> gắn chặt mã nguồn, sơ đồ, quyết định và luật ranh giới tự động với nhau.</p></div>

<h3>1. Phòng lab năm lớp: vì sao kiến trúc sư dựng bàn đo trước khi viết tính năng</h3>
<p>Hãy tưởng tượng một xưởng mộc trước khi đóng tủ quần áo. Người thợ không bao giờ cầm cưa lên rồi ước chừng bằng mắt — họ đặt sẵn thước vuông, thước dây, ê-tô kẹp gỗ và dán bản vẽ lên tường. Thiếu những dụng cụ đo đó, mỗi chỗ lệch 2 mm cộng dồn lại khiến cuối cùng cánh tủ không đóng khít được. Kiến trúc phần mềm cũng mục ruỗng đúng theo cách ấy: khi sơ đồ nằm chết trong slide báo cáo, lý do chọn công nghệ chìm trong tin nhắn chat, còn luật tách module chỉ tồn tại trong đầu một bạn senior, thì chỉ sau hai sprint mã nguồn sẽ tự quấn thành một mớ rối bòng bong.</p>

<p>Phòng lab kiến trúc LabFlow sắp xếp năm lớp công cụ gọn nhẹ nằm ngay trong cùng một kho Git:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Khám phá miền</span><span class="lz-v"><strong>Bảng EventStorming (Excalidraw / Miro):</strong> Dòng thời gian cộng tác ghi lại sự kiện miền (domain event), lệnh (command), aggregate (khối bảo vệ bất biến), chính sách (policy) và điểm nóng màu đỏ (hotspot) — lưu vết vào <code>docs/eventstorming/</code> (tệp hình vẽ <code>*.excalidraw</code> gốc kèm bản kê JSON chuẩn hoá để CI chạy lint) để kết quả họp không bao giờ thất lạc.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Bản đồ kiến trúc</span><span class="lz-v"><strong>Sơ đồ dạng mã (Structurizr DSL / C4-PlantUML):</strong> Một mô hình văn bản duy nhất tại <code>docs/c4/workspace.dsl</code> tự sinh các góc nhìn System Context (ngữ cảnh hệ thống), Container và Component, đồng thời hiện diff rõ ràng trong từng Pull Request. (Trong mô hình C4, <strong>Container</strong> là một đơn vị chạy/triển khai độc lập hoặc kho dữ liệu như web app, Core API, worker, PostgreSQL — <em>không</em> đồng nghĩa với Docker container — còn <strong>Component</strong> là khối/module logic nằm bên trong một Container.)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Trí nhớ quyết định</span><span class="lz-v"><strong>Chuỗi công cụ ADR (adr-tools / log4brains / script Node):</strong> Các tệp Markdown không xoá sửa lịch sử trong <code>docs/adr/</code> (đánh số tuần tự <code>NNNN-*.md</code> với <code>adr-tools</code> hoặc gắn ngày <code>YYYYMMDD-slug.md</code> với <code>log4brains</code>), ghi rõ Bối cảnh, Phương án bị loại, Quyết định và Đánh đổi kèm liên kết <code>Superseded</code> (đã bị thay thế).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Hàng rào tự động</span><span class="lz-v"><strong>Fitness Functions (hàm kiểm độ khoẻ kiến trúc — Node <code>node:test</code> / ArchUnit / Spring Modulith):</strong> Các bài test chạy tự động làm CI báo đỏ ngay lập tức nếu code tầng miền (domain) import CSDL/framework hoặc một module vượt mặt cửa công khai của module khác (<code>public-api.ts</code> bên Node / package gốc module bên Spring Modulith).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 · Hộp cát cô lập</span><span class="lz-v"><strong>Docker Compose Local Sandbox (hộp cát cục bộ):</strong> PostgreSQL 16, Redis 7 và Structurizr (<code>structurizr/structurizr</code> chế độ <code>local</code>, trước đây là Structurizr Lite) chỉ gắn chặt vào <code>127.0.0.1</code> (địa chỉ loopback nội bộ), có trần RAM rõ ràng và bật sẵn cờ hộp cát cho lưu trữ tệp lẫn email.</span></div>
</div>

<p>Vì bạn chuyên ngành Node.js/TypeScript nhưng đồng thời học thêm Spring Boot (và chuẩn bị đi OJT ở FPT Software nơi Java/Spring Boot xuất hiện rất dày), mỗi công cụ kiến trúc trong khoá đều có <strong>bản chạy thật bằng Node.js/TypeScript</strong> đặt cạnh <strong>bản tương đương bên Java 21 / Spring Boot</strong>:</p>

<table>
<thead>
<tr><th>Đầu việc kiến trúc</th><th>Nhánh Node.js 22+ / TypeScript (chạy thẳng trên máy bạn)</th><th>Nhánh Java 21 / Spring Boot (bản tương đương ở doanh nghiệp)</th><th>Học sâu ở đâu trong khoá</th></tr>
</thead>
<tbody>
<tr><td><strong>Kiểm ranh giới module &amp; tầng miền</strong></td><td>Trình quét import trong <code>node:test</code> (hoặc luật ranh giới ESLint)</td><td><strong>ArchUnit</strong> (kiểm bytecode JVM trong JUnit 5) &amp; <strong>Spring Modulith</strong></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a></td></tr>
<tr><td><strong>Sơ đồ dạng mã (C4)</strong></td><td><code>docs/c4/workspace.dsl</code> dựng bằng <code>structurizr/structurizr</code> (chế độ <code>local</code>, trước đây là Lite) + script Node kiểm lệch pha (drift)</td><td>Cùng tệp <code>workspace.dsl</code> đó (hoặc C4-PlantUML + Spring Modulith <code>Documenter</code>)</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Bài 2.2</a></td></tr>
<tr><td><strong>Bản ghi quyết định (ADR)</strong></td><td><code>log4brains</code> (CLI Node đặt tên theo ngày <code>YYYYMMDD-slug.md</code> + cổng web tĩnh) hoặc script Node trên <code>docs/adr/NNNN-*.md</code></td><td>Cùng thư mục <code>docs/adr/</code> + <code>adr-tools</code> (Bash đánh số tuần tự <code>NNNN-*.md</code>) hoặc <code>log4brains</code> (<code>YYYYMMDD-slug.md</code>)</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a></td></tr>
<tr><td><strong>Bảng khám phá miền</strong></td><td>Excalidraw / Miro → lưu tệp <code>*.excalidraw</code> gốc + bản kê JSON chuẩn hoá trong <code>docs/eventstorming/</code> + script Node rà lỗi</td><td>Cùng quy trình Excalidraw / Miro — không phụ thuộc ngôn ngữ lập trình</td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-14-1-kham-pha-mien">Bài 14.1</a></td></tr>
<tr><td><strong>Dịch vụ nền cục bộ</strong></td><td><code>node:sqlite</code> cho demo tức thì trong một tiến trình; Docker Compose (Postgres 16, Redis 7) cho tích hợp</td><td>H2 / Testcontainers hoặc dùng chung đúng tệp Docker Compose đó (Postgres 16, Redis 7)</td><td>Chương 7–10 &amp; 14</td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com (vì sao cô lập phòng lab là điều bắt buộc không thương lượng):</strong> Ngày <strong>10/10/2026</strong>, khi chạy dev/test trên máy cá nhân với khoá Cloudflare R2 thật, <strong>98 tệp rác thử nghiệm</strong> đã nằm thẳng trên bucket production, và một lượt chạy tự động đã gửi <strong>email báo cáo thật</strong> ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả. Cách sửa kiến trúc vĩnh viễn là dựng chế độ <strong>hộp cát (sandbox) lưu trữ và email</strong> tự bật mỗi khi <code>APP_ENV !== 'production'</code> (bắt buộc khi chạy test). Và ngày <strong>18/08/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl ghép với engine Prisma bản glibc) vẫn báo build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận làm <strong>API chết 502 khoảng bảy phút</strong> — chứng minh kiểm tra cục bộ/CI phải xác minh cả giả định lúc chạy thật, không chỉ kiểm cú pháp.</p></div>

<p><strong>Góc kẻ xấu &amp; rủi ro hở cổng mạng:</strong> Một lỗi sinh viên hay mắc khi chép <code>docker-compose.yml</code> trên mạng là viết <code>ports: ["5432:5432"]</code> kèm mật khẩu <code>123456</code>. Khi máy macOS hoặc Linux của bạn nối Wi-Fi trường học hay quán cà phê, mở cổng ra mọi giao diện mạng (<code>0.0.0.0</code>) có thể khiến CSDL hoặc Redis cục bộ bị thiết bị khác trong cùng mạng nội bộ quét thấy — và lỡ commit tệp <code>.env</code> chứa khoá cloud lên repo GitHub công khai thì bot tự động sẽ gom sạch khoá chỉ sau vài phút (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 — Bí mật lỡ vào lịch sử git là bí mật ĐÃ LỘ</a>). Hai lớp phòng thủ bắt buộc cho phòng lab: (1) mọi cổng Compose cục bộ phải trói chặt vào địa chỉ loopback (<code>127.0.0.1:&lt;cổng-máy&gt;:&lt;cổng-container&gt;</code>), và (2) giữ <code>.env.example</code> thuần hộp cát, tuyệt đối không chứa khoá thật và kiểm tự động trong CI.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cài Kubernetes, cụm Kafka nhiều broker, Prometheus, Grafana và Elastic trên laptop ngay Ngày 1.</strong> Quạt laptop kêu như phản lực, Docker ngốn nhiều gigabyte RAM trước khi bạn viết được dòng nghiệp vụ đầu tiên, và bạn kiệt sức ngay từ Chương 2. Hãy giữ phòng lab hằng ngày siêu nhẹ: <strong>phần lớn bài thực hành trong khoá chạy trong tích tắc bên trong một tiến trình Node.js 22+ hoặc JDK 21 duy nhất</strong> (Demo 3 dưới đây chạy hết <code>90.8 ms</code> trên máy soạn — macOS arm64, Node v26.8.1 — dùng <code>node:sqlite</code> và <code>node:test</code> có sẵn), còn Docker Compose chỉ bật ba container nhỏ (PostgreSQL, Redis, Structurizr local) có trần bộ nhớ rõ ràng khi bạn thật sự cần.</p></div>

<h3>2. Khung repo khởi đầu LabFlow &amp; hộp cát Docker Compose</h3>
<p>Trước khi chạy bất kỳ công cụ nào, hãy nhìn cách bố trí của <strong>repo khởi đầu LabFlow</strong>. Thay vì dồn toàn bộ tệp vào các thư mục kỹ thuật chung chung (<code>controllers/</code>, <code>services/</code>, <code>models/</code>), mọi tài liệu kiến trúc nằm cạnh mã nguồn trong <code>docs/</code>, còn mã ứng dụng được cắt lát theo <strong>module nghiệp vụ</strong> (<code>booking/</code> — đặt phòng, <code>equipment/</code> — thiết bị), trong đó mỗi module chỉ mở đúng một cửa công khai (<code>public-api.ts</code>) và giấu tầng lưu trữ riêng bên trong <code>internal/</code>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/c4/workspace.dsl</code></div><div class="lz-nsub">Nguồn Structurizr DSL duy nhất mô tả System Context, Containers và các Component bên trong Core API của LabFlow.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/adr/0000..0005-*.md</code></div><div class="lz-nsub">Các Bản ghi Quyết định Kiến trúc xếp theo thứ tự thời gian trong Git — không sửa đè lịch sử, chỉ tạo ADR mới để thay thế (supersede).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/eventstorming/booking-flow.json</code></div><div class="lz-nsub">Bản kê chuẩn hoá (normalized manifest) do nhóm tổng hợp từ bảng vẽ gốc <code>*.excalidraw</code> / Miro theo schema của dự án để CI tự động kiểm toán sự kiện miền và các điểm nóng (hotspot) chưa chốt.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>src/modules/{booking,equipment}/</code></div><div class="lz-nsub">Các lát cắt Modular Monolith (nguyên khối theo module) bằng Node.js/TypeScript: <code>domain/</code> thuần nghiệp vụ, <code>internal/</code> giấu kín và một cửa công khai <code>public-api.ts</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>java-sample/com/labflow/…</code> &amp; <code>docker-compose.yml</code></div><div class="lz-nsub">Cấu trúc package đối ứng cho Java 21 / Spring Boot kèm hộp cát cục bộ trói vào <code>127.0.0.1</code> (PostgreSQL, Redis, Structurizr local).</div></div></div>
</div>

<p>Dưới đây là đúng tệp <code>docker-compose.yml</code> lưu tại <code>chay/swarch-0-3-cai-dat/labflow-starter/docker-compose.yml</code>. Chú ý mọi cổng đều trói chặt vào <code>127.0.0.1</code> (dùng dải cổng riêng <code>18750–18799</code> của khoá để không đụng PostgreSQL/Redis sẵn có trên cổng 5432/6379), mỗi container đều có <code>mem_limit</code> (giới hạn RAM), và dịch vụ <code>structurizr</code> dùng ảnh hợp nhất chính thức hiện hành <code>structurizr/structurizr</code> kèm <code>command: ["local"]</code> gắn thẳng <code>./docs/c4</code> vào <code>/usr/local/structurizr</code> ở cổng <code>8080</code> (lưu ý: ảnh độc lập <strong>Structurizr Lite</strong> <code>structurizr/lite</code> đã chính thức ngừng hỗ trợ / End of Life và gộp vào ảnh hợp nhất <code>structurizr/structurizr</code>). <em>(Đoạn cấu hình Docker Compose này không chạy trong bài — cần Docker Engine trên máy bạn; các bất biến an toàn của chính tệp này và cấu trúc repo mẫu được kiểm chạy thật ngay ở Demo 1 phía dưới.)</em></p>
<pre><code class="language-yaml"><span class="tok-comment"># Tệp: chay/swarch-0-3-cai-dat/labflow-starter/docker-compose.yml</span>
<span class="tok-comment"># Chạy trên máy bạn khi có Docker: docker compose up -d</span>
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: labflow_dev
      POSTGRES_PASSWORD: labflow_local_only_pw
      POSTGRES_DB: labflow_lab
    ports:
      - "127.0.0.1:18754:5432"
    mem_limit: 512m
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U labflow_dev -d labflow_lab"]
      interval: 5s
      timeout: 3s
      retries: 10

  redis:
    image: redis:7-alpine
    ports:
      - "127.0.0.1:18755:6379"
    mem_limit: 256m
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10

  structurizr:
    <span class="tok-comment"># Ảnh hợp nhất chính thức (thay thế ảnh structurizr/lite đã ngừng hỗ trợ / EOL)</span>
    image: structurizr/structurizr
    command: ["local"]
    ports:
      - "127.0.0.1:18780:8080"
    volumes:
      - ./docs/c4:/usr/local/structurizr
    mem_limit: 512m</code></pre>

<p><strong>Chạy thử Demo 1 từng bước:</strong> Kiểm tra đủ cấu trúc repo mẫu LabFlow, kiểm toán chắc chắn mọi cổng trong Compose đều trói vào <code>127.0.0.1</code>, xác minh cờ hộp cát lưu trữ/email trong <code>.env.example</code> và chạy một lượt đặt phòng thật đi qua cửa công khai từ <code>booking/public-api.ts</code> sang <code>equipment/public-api.ts</code>. <em>(Lưu ý cho máy dùng Node 22 LTS: Node chạy thẳng tệp <code>.ts</code> mặc định từ bản 22.18 / 23.6 trở đi; nếu máy bạn đang ở bản Node 22 cũ hơn, hãy thêm cờ <code>--experimental-strip-types</code>.)</em></p>
<pre><code class="language-bash">node chay/swarch-0-3-cai-dat/01-labflow-scaffold-check.ts</code></pre>
<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — kết quả kiểm tất định):</p>
<div class="out">=== 1. LabFlow Starter Repo Structure Audit ===
  [OK] docs/c4/workspace.dsl
  [OK] docs/adr/0005-architecture-lab-toolchain.md
  [OK] docs/eventstorming/booking-flow.json
  [OK] docker-compose.yml
  [OK] .env.example
  [OK] src/modules/booking/public-api.ts
  [OK] src/modules/equipment/public-api.ts

=== 2. Local Sandbox Safety Audit (Docker Compose + .env.example) ===
  Port bindings found: 3 | All bound to 127.0.0.1: true
  Storage sandbox enabled: true | Email sandbox enabled: true
  Production secret patterns leaked in .env.example: false

=== 3. Smoke Run Through Public Module Boundary ===
  Booking result: {"status":"CONFIRMED","roomId":"LAB-A301","studentId":"SE1809","kit":{"sku":"IOT-KIT-A","remaining":2}}
  Audit summary: missing=0, ready=true</div>

<h3>3. Sơ đồ dạng mã (Diagrams as Code): Structurizr Lite (nay là <code>structurizr/structurizr</code> local) so với C4-PlantUML</h3>
<p>Hãy nghĩ về sự khác nhau giữa <strong>bản đồ giấy in sẵn</strong> và <strong>Google Maps</strong>. Khi thành phố đổi tên một con đường, người làm bản đồ giấy phải vẽ lại cả bốn tờ riêng biệt (toàn thành phố, quận, phố, tuyến xe buýt) — và chắc chắn có ít nhất hai tờ bị quên cập nhật. Kéo thả hộp thủ công trong draw.io hay PowerPoint y hệt bản đồ giấy. <strong>Diagrams as Code (sơ đồ dạng mã nguồn)</strong> — cụ thể là <strong>Structurizr DSL</strong> (ngôn ngữ đặc tả chuyên miền do Simon Brown, tác giả mô hình C4, tạo ra) — hoạt động như Google Maps: bạn mô tả <em>mô hình (model)</em> hệ thống đúng một lần bằng văn bản thuần, rồi khai báo nhiều <em>góc nhìn (views)</em> (System Context, Container, Component) chiếu ra từ cùng mô hình đó. Sửa tên một container ở một dòng, mọi sơ đồ tự đồng bộ theo.</p>

<p><strong>Phân biệt nhanh hai từ khoá trước khi đọc DSL (ta sẽ học sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Bài 2.1</a>):</strong> Vì Mục 2 vừa dựng ba <em>Docker container</em>, bạn đừng nhầm hai khái niệm trùng tên này! Trong mô hình C4 của Simon Brown, <strong>Container</strong> <em>không</em> đồng nghĩa với Docker container — nó chỉ một đơn vị chạy/triển khai độc lập hoặc một kho dữ liệu (như Web Portal Next.js, Core API, IoT Worker, PostgreSQL hay Redis, dù bạn chạy trên máy vật lý, VM hay Docker). Phóng to vào bên trong một Container sẽ thấy các <strong>Component</strong> — các khối/module logic phối hợp bên trong tiến trình đó (như module <code>booking</code> và <code>equipment</code> bên trong Core API của LabFlow).</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Structurizr (chế độ <code>local</code>, trước đây là Structurizr Lite)</th><th>C4-PlantUML</th></tr>
</thead>
<tbody>
<tr><td><strong>Điểm mạnh cốt lõi</strong></td><td><strong>Đúng tinh thần mô hình-trước (model-first):</strong> định nghĩa thành phần và quan hệ một lần; tự sinh nhiều góc nhìn khớp nhau hoàn toàn.</td><td><strong>Gọn nhẹ trong từng tệp lẻ:</strong> hiển thị trực tiếp ngay trong tiện ích VS Code, GitLab, GitHub Actions hoặc Markdown mà không cần bật web server.</td></tr>
<tr><td><strong>Cách dựng trong lab</strong></td><td>Một container Docker gọn nhẹ dùng ảnh hợp nhất chính thức <code>structurizr/structurizr</code> kèm <code>command: ["local"]</code> (ảnh độc lập <code>structurizr/lite</code> cũ đã ngừng hỗ trợ / EOL), gắn <code>./docs/c4:/usr/local/structurizr</code> và xem sống tại <code>http://127.0.0.1:18780</code>.</td><td>Cài extension PlantUML trong VS Code (dùng Java/Graphviz hoặc máy chủ PlantUML cục bộ) rồi <code>!include</code> thư viện C4.</td></tr>
<tr><td><strong>Đánh đổi / giới hạn</strong></td><td>Cần máy chủ Structurizr local hoặc CLI để dựng hình; ít linh hoạt với các sơ đồ ngoài C4 (như sequence diagram hay ERD).</td><td>Mỗi tệp <code>.puml</code> là một bức vẽ riêng — đổi tên container phải sửa từng tệp trừ khi bạn tách kỹ các tệp <code>!include</code> dùng chung.</td></tr>
<tr><td><strong>Khi nào KHÔNG dùng</strong></td><td>Đừng dùng DSL để phác thảo nhanh ý tưởng trên bảng trắng hay vẽ giao diện UI — cứ nháp bằng Excalidraw trước, chốt xong mới đưa vào DSL.</td><td>Đừng nhân bản nhiều sơ đồ kiến trúc lớn bằng cách copy-paste tệp PlantUML; hãy chuyển sang Structurizr DSL khi cần đồng bộ nhiều góc nhìn.</td></tr>
</tbody>
</table>

<p>Dưới đây là tệp mô hình <strong>LabFlow AI</strong> đầy đủ, chép dùng được ngay từ <code>docs/c4/workspace.dsl</code>. Thả tệp này vào thư mục <code>docs/c4/</code> trong dự án của bạn rồi bật container <code>structurizr</code> ở Mục 2 để phóng to thu nhỏ cả ba mức C4 ngay trên trình duyệt. <em>(Đoạn DSL này không được dựng ảnh bởi Structurizr trong bài — cần Docker trên máy bạn; hành vi phân tích cú pháp và đối chiếu chống lệch pha với mã nguồn thật đã chạy ngay ở Demo 2 phía dưới.)</em></p>
<pre><code class="language-text"><span class="tok-comment">// Tệp: chay/swarch-0-3-cai-dat/labflow-starter/docs/c4/workspace.dsl</span>
workspace "LabFlow AI" "Architecture lab model for LabFlow AI (Node.js/TypeScript &amp; Spring Boot)" {
    model {
        student = person "Student" "Books lab rooms and borrows IoT sensor kits."
        labAdmin = person "Lab Admin" "Manages lab schedules, kit condition, and maintenance."

        labflow = softwareSystem "LabFlow AI" "University lab booking, equipment lending, and IoT/AI platform." {
            webApp = container "Web Portal" "Next.js web UI for students and lab admins." "Next.js / TypeScript"
            coreApi = container "Core API (Modular Monolith)" "Handles room booking and equipment inventory." "Node.js TypeScript / Spring Boot" {
                bookingModule = component "booking" "Room reservation rules and booking lifecycle." "Module"
                equipmentModule = component "equipment" "Equipment pool invariants and checkouts." "Module"
            }
            iotWorker = container "IoT &amp; AI Worker" "Processes sensor telemetry and async AI grading jobs." "Worker Process"
            postgres = container "Primary Database" "Stores bookings, equipment stock, and outbox rows." "PostgreSQL 16"
            redis = container "Cache &amp; Queue" "Caches read views and dispatches background jobs." "Redis 7"
        }

        student -&gt; webApp "Books rooms and tracks kit loans via HTTPS"
        labAdmin -&gt; webApp "Audits inventory and approves maintenance"
        webApp -&gt; coreApi "Calls REST API (JSON/HTTPS)"
        bookingModule -&gt; equipmentModule "Checks and reserves kits through public port"
        coreApi -&gt; postgres "Reads/writes transactional state and outbox"
        coreApi -&gt; redis "Caches schedules and enqueues async jobs"
        iotWorker -&gt; postgres "Reads outbox jobs and records telemetry"
        iotWorker -&gt; redis "Consumes async job queue"
    }

    views {
        systemContext labflow "SystemContext" {
            include *
            autoLayout
        }
        container labflow "Containers" {
            include *
            autoLayout
        }
        component coreApi "CoreApiComponents" {
            include *
            autoLayout
        }
    }
}</code></pre>

<p>Nếu nhóm hoặc báo cáo đồ án của bạn chuộng <strong>C4-PlantUML</strong> ngay trong VS Code hoặc Markdown, đây là đoạn góc nhìn Container tương đương <em>(đoạn cú pháp PlantUML minh hoạ — không chạy trong bài vì cần PlantUML/Graphviz trên máy bạn)</em>:</p>
<pre><code class="language-text">@startuml LabFlow_Containers
!include &lt;C4/C4_Container&gt;

Person(student, "Student", "Books lab rooms and borrows IoT sensor kits")
System_Boundary(labflow, "LabFlow AI") {
    Container(web, "Web Portal", "Next.js / TypeScript", "Student &amp; Lab Admin UI")
    Container(api, "Core API", "Node.js TS / Spring Boot", "Modular Monolith: booking + equipment")
    ContainerDb(pg, "Primary Database", "PostgreSQL 16", "Bookings, stock, outbox")
    ContainerDb(redis, "Cache &amp; Queue", "Redis 7", "Read cache &amp; async jobs")
}
Rel(student, web, "Uses", "HTTPS")
Rel(web, api, "Calls", "JSON/HTTPS")
Rel(api, pg, "Reads/Writes", "SQL")
Rel(api, redis, "Caches &amp; Enqueues", "RESP")
@enduml</code></pre>

<p><strong>Chạy thử Demo 2 — tự động kiểm lệch pha giữa mã nguồn và sơ đồ + kiểm toán chuỗi ADR:</strong> Vì <code>workspace.dsl</code> là văn bản thuần nằm trong Git, một script Node nhỏ trong CI có thể so danh sách <code>component</code> khai báo bên trong <code>Core API</code> với các thư mục thật ở <code>src/modules/</code> để bắt ngay khi ai đó thêm module mà quên cập nhật sơ đồ, đồng thời lập chỉ mục toàn bộ ADR trong <code>docs/adr/</code>:</p>
<pre><code class="language-bash">node chay/swarch-0-3-cai-dat/02-dsl-and-adr-tools.ts</code></pre>
<div class="out">=== 1. Structurizr DSL Parser &amp; Code-to-Diagram Drift Check ===
  C4 Containers (5): Web Portal, Core API (Modular Monolith), IoT &amp; AI Worker, Primary Database, Cache &amp; Queue
  C4 Components in Core API (2): booking, equipment
  Code Modules in src/modules/ (2): booking, equipment
  Model-to-code drift: missingInDsl=0, missingInCode=0
  Relations modeled: 8 (e.g. bookingModule -&gt; equipmentModule (Checks and reserves kits through public port))

=== 2. ADR Toolchain Index &amp; Lifecycle Audit (docs/adr/) ===
  0000-initial-manual-diagrams.md | Status=Superseded by ADR-0005 | ADR-0000: Initial ad-hoc draw.io PNG diagrams (early prototype)
  0001-keep-domain-isolated.md | Status=Accepted | ADR-0001: Keep core domain isolated behind explicit ports
  0002-modular-monolith-start.md | Status=Accepted | ADR-0002: Start LabFlow as a Modular Monolith on a single VPS
  0003-modular-monolith-after-swd392.md | Status=Accepted | ADR-0003: Keep LabFlow as a Modular Monolith + Local Outbox instead of splitting into 4 microservices
  0004-consistency-and-event-boundaries.md | Status=Accepted | ADR-0004: Consistency strategy across LabFlow boundaries
  0005-architecture-lab-toolchain.md | Status=Accepted | ADR-0005: Standardize the LabFlow architecture lab toolchain

=== 3. Next ADR Preview (dry-run: adr-tools vs log4brains naming) ===
  adr-tools (sequential):     docs/adr/0006-eventstorming-board-convention.md
  log4brains (date-prefixed): docs/adr/20261202-eventstorming-board-convention.md
  Template sections: Context | Options Considered | Decision | Consequences</div>

<h3>4. Công cụ ADR trong Git: adr-tools, log4brains và cách không bao giờ mất chữ "vì sao"</h3>
<p>Hãy hình dung thư mục ADR giống như <strong>cuốn nhật ký công trình đã đánh số trang và đóng gáy chỉ</strong>. Khi một giả định kiến trúc thay đổi sáu tháng sau, bạn tuyệt đối không xé trang 0000 đi giả vờ như chưa từng tồn tại — bạn viết trang 0005 rồi đóng dấu lên trang 0000 dòng <code>Superseded by ADR-0005</code> (đã bị thay thế bởi ADR-0005). Nhờ vậy, khi một đồng đội mới vào dự án lúc đi OJT hay bảo trì, họ nhìn phát hiểu ngay <em>nhóm từng thử cách nào, vì sao bỏ và thứ gì thay vào</em>.</p>

<p>Hai công cụ mã nguồn mở phổ biến giúp tự động khởi tạo, đặt tên tệp, nối liên kết chéo và xuất bản ADR — lưu ý hai công cụ dùng <strong>hai quy ước đặt tên khác nhau</strong> (ta sẽ học sâu mẫu MADR và quy trình review ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>):</p>
<ul>
<li><strong><code>adr-tools</code> (của Nat Pryce, CLI viết bằng Bash):</strong> Bộ script siêu nhẹ tự khởi tạo <code>docs/adr/</code> (bắt đầu từ <code>0001-record-architecture-decisions.md</code>), tự tăng <strong>số thứ tự tuần tự</strong> (<code>NNNN-slug.md</code>), sinh tệp Markdown chuẩn mẫu Nygard và tự nối liên kết hai chiều <code>Supersedes</code> / <code>Superseded by</code> ngay dưới mục <code>## Status</code> chỉ bằng một cờ (<code>-s &lt;số&gt;</code>).</li>
<li><strong><code>log4brains</code> (CLI Node.js kèm trình sinh trang web tĩnh):</strong> Rất hợp với đội Node.js/TypeScript và đồ án tốt nghiệp (SEP490). Thay vì đánh số tuần tự, <code>log4brains</code> bắt buộc đặt tên <strong>theo ngày</strong> (<code>YYYYMMDD-slug.md</code>) để tránh xung đột số thứ tự khi nhiều nhánh Git cùng tạo ADR song song, đồng thời dựng hẳn một cổng web tri thức tĩnh có ô tìm kiếm và trục thời gian quyết định để PM, tester hay hội đồng chấm đồ án duyệt ADR trên trình duyệt mà không phải mở từng tệp Markdown thô.</li>
</ul>

<p>Các lệnh quen thuộc bạn chạy trên máy cá nhân sau khi cài một trong hai công cụ <em>(đoạn lệnh minh hoạ — không chạy trong bài vì môi trường soạn không cài gói ngoài; hành vi lập chỉ mục và đối chiếu cả hai quy ước đặt tên đã chạy thật bằng Node.js không phụ thuộc gói ngoài ở Demo 2 phía trên)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Cách A: adr-tools (trên macOS cài qua Homebrew: brew install adr-tools)</span>
adr init docs/adr                                                 <span class="tok-comment"># sinh 0001-record-architecture-decisions.md</span>
adr new "Use manual draw.io PNG diagrams"                         <span class="tok-comment"># sinh 0002-use-manual-draw-io-png-diagrams.md</span>
adr new -s 2 "Standardize the LabFlow architecture lab toolchain" <span class="tok-comment"># sinh 0003-... &amp; đánh dấu Superseded dưới ## Status của ADR 0002</span>

<span class="tok-comment"># Cách B: log4brains (hệ sinh thái Node.js — đặt tên YYYYMMDD-slug.md + cổng web tĩnh tìm kiếm được)</span>
npx log4brains init
npx log4brains adr new "Standardize the LabFlow architecture lab toolchain"
npx log4brains preview</code></pre>

<p><strong>Nếu… thì sao?</strong> Giả sử nhóm SWP391/SEP490 của bạn lưu toàn bộ ADR trên tài khoản Notion cá nhân của một thành viên thay vì <code>docs/adr/</code> trong Git. Ba tháng sau bạn đó ra trường hoặc chuyển dự án outsourcing, đường dẫn Notion hết quyền truy cập, và người duyệt Pull Request không tài nào biết quyết định nào áp cho nhánh code nào. Lưu ADR dạng Markdown thuần ngay trong Git bảo đảm mọi nhánh mã nguồn luôn mang theo đúng bộ quyết định sinh ra nó — lại hoàn toàn miễn phí, không lệ thuộc dịch vụ ngoài.</p>

<p>Dưới đây là bản <strong>ADR-0005</strong> hoàn chỉnh cho LabFlow AI (nối tiếp mạch <code>ADR-0001</code>..<code>ADR-0004</code> từ các bài trước trong Mục 0 và chính thức thay thế cách vẽ sơ đồ tĩnh tuần 1 ở <code>ADR-0000</code>; lưu ý repo khởi đầu dùng dòng metadata dạng bullet gọn nhẹ cho Demo 2 phân tích, còn <code>adr-tools -s</code> sửa trực tiếp dưới tiêu đề <code>## Status</code> chuẩn Nygard), bạn có thể chép thẳng vào dự án của mình:</p>
<pre><code class="language-text"># ADR-0005: Standardize the LabFlow architecture lab toolchain

- Status: Accepted
- Date: 2026-12-02
- Supersedes: ADR-0000

## Context
The team needs one repeatable local lab supporting both Node.js/TypeScript (primary track)
and Java 21 / Spring Boot (secondary track) without leaking production credentials or
letting diagrams and module boundaries rot.

## Options Considered
1. Static draw.io PNGs + Notion ADRs + manual PR reviews — drifts out of sync and fails
   when team members leave.
2. Full local Kubernetes + Kafka cluster from day 1 — burns laptop RAM and slows feedback
   loops before domain boundaries exist.
3. Lightweight Git-first lab: Structurizr DSL in docs/c4/, Markdown ADRs in docs/adr/,
   EventStorming archives + normalized JSON manifests in docs/eventstorming/, automated
   boundary tests (node:test / ArchUnit / Spring Modulith), and a loopback-bound Docker
   Compose sandbox (127.0.0.1).

## Decision
Choose Option 3. Every architecture artifact lives in Git beside the code and is verified
automatically in CI.

## Consequences
+ New teammates bootstrap the architecture workspace in minutes with zero production keys.
+ Diagrams, ADRs, and module rules stay versioned with pull requests.
- Requires 10–15 minutes of upfront setup and discipline to update DSL/ADRs inside the
  same PR as structural changes.</code></pre>

<h3>5. Hàng rào ranh giới tự động: Fitness Suite Node.js song song với ArchUnit &amp; Spring Modulith</h3>
<p>Hãy so sánh hai siêu thị: một nơi treo tấm bảng giấy ghi <em>"Xin vui lòng không mang hàng chưa tính tiền ra ngoài"</em>, còn nơi kia lắp <strong>cổng từ an ninh ngay lối ra</strong>. Quy ước kiến trúc chỉ viết trên wiki giống hệt tấm bảng giấy — tới 11 giờ đêm trước buổi demo sprint, ai đó vội vàng viết đường tắt import thẳng bảng CSDL nội bộ của module khác và không ai kịp thấy. Một <strong>fitness function (hàm kiểm độ khoẻ kiến trúc tự động</strong> — khái niệm được Neal Ford, Rebecca Parsons và Patrick Kua hệ thống hoá trong sách <em>Building Evolutionary Architectures</em>) chính là cổng từ: nó chạy như một bài unit test bình thường ở mỗi commit và báo đỏ build ngay giây phút có import vi phạm lọt vào.</p>

<p><strong>Chạy thử Demo 3 (nhánh Node.js / TypeScript):</strong> Mở xem <code>chay/swarch-0-3-cai-dat/03-arch-fitness.test.ts</code>. Tệp này quét mọi tệp TypeScript trong <code>src/modules/</code> và áp đúng hai luật cứng: (1) <code>DOMAIN_MUST_STAY_PURE</code> — tệp trong <code>/domain/</code> tuyệt đối không được import <code>node:sqlite</code>, Prisma hay Express; (2) <code>NO_CROSS_MODULE_INTERNAL_IMPORT</code> — mọi import tương đối trỏ sang module khác bắt buộc phải đi đúng qua <code>&lt;module&gt;/public-api.ts</code> (chặn cả <code>equipment/internal/*</code> lẫn đường tắt vượt mặt như <code>equipment/domain/*</code>). Bài test thứ hai đưa cho nó tệp cố tình vi phạm <code>src/violations/illegal-internal-import.ts</code> và chứng minh bộ quét tóm gọn cả hai lỗi:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Chạy: node --test chay/swarch-0-3-cai-dat/03-arch-fitness.test.ts</span>
<span class="tok-comment">// Phần lõi kiểm luật trích từ 03-arch-fitness.test.ts</span>
for (const spec of imports) {
  if (isDomain &amp;&amp; (spec.startsWith('node:sqlite') || spec.includes('prisma') || spec.includes('express'))) {
    violations.push({
      file: rel,
      rule: 'DOMAIN_MUST_STAY_PURE',
      detail: &#96;Domain file imports infrastructure dependency "&#36;{spec}"&#96;,
    });
  }
  if (spec.startsWith('.')) {
    const resolvedRel = path
      .relative(SRC_ROOT, path.resolve(path.dirname(filePath), spec))
      .replaceAll(path.sep, '/');
    const targetMod = resolvedRel.match(/^modules&#92;/([^&#92;/]+)&#92;/(.+)$/);
    if (targetMod &amp;&amp; targetMod[1] !== currentModule &amp;&amp; targetMod[2] !== 'public-api.ts') {
      violations.push({
        file: rel,
        rule: 'NO_CROSS_MODULE_INTERNAL_IMPORT',
        detail: &#96;Cross-module import must target "&#36;{targetMod[1]}/public-api.ts", got "&#36;{spec}"&#96;,
      });
    }
  }
}</code></pre>
<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — thời gian chạy trên máy bạn sẽ khác):</p>
<div class="out">✔ all production modules under src/modules/ obey module &amp; domain boundaries (1.816625ms)
✔ fitness scanner catches cross-module internal import and domain DB leak in violations/ (0.524583ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 90.826291</div>

<p><strong>Bên Java 21 / Spring Boot — Demo 4 (chạy thật bằng JDK 21) + ArchUnit &amp; Spring Modulith:</strong> Trước hết, chạy trình quét Java 21 tệp đơn trên <code>labflow-starter/java-sample/</code> (gồm <code>BookingService.java</code> sạch và <code>BadDomainLeak.java</code> cố tình vi phạm) để thấy đúng hai luật ranh giới đó chạy bằng <code>record</code> và <code>java.nio.file.Files</code> của JDK 21 — mô phỏng đúng quy tắc của Spring Modulith rằng chỉ package gốc <code>com.labflow.&lt;module&gt;</code> là công khai, còn mọi sub-package con (<code>.internal.*</code>, <code>.domain.*</code>…) đều bị chặn xuyên module:</p>
<pre><code class="language-java"><span class="tok-comment">// Chạy: java chay/swarch-0-3-cai-dat/04-JavaModuleBoundaryCheck.java</span>
<span class="tok-comment">// Đoạn lõi trích từ 04-JavaModuleBoundaryCheck.java (JDK 21)</span>
record ArchViolation(String file, String rule, String detail) {}
<span class="tok-comment">// Bên trong vòng lặp quét từng tệp:</span>
if (isDomain &amp;&amp; (imp.startsWith("jakarta.persistence.") || imp.startsWith("org.springframework."))) {
    violations.add(new ArchViolation(root.relativize(file).toString(),
            "DOMAIN_PURE", "Domain imports framework/JPA: " + imp));
}
if (imp.startsWith("com.labflow.")) {
    String rest = imp.substring("com.labflow.".length());
    int firstDot = rest.indexOf('.');
    if (firstDot &gt; 0) {
        String targetModule = rest.substring(0, firstDot);
        String afterModule = rest.substring(firstDot + 1);
        if (!targetModule.equals(module) &amp;&amp; afterModule.contains(".")) {
            violations.add(new ArchViolation(root.relativize(file).toString(),
                    "MODULITH_BOUNDARY",
                    "Cross-module sub-package import (only com.labflow." + targetModule + " root is public): " + imp));
        }
    }
}</code></pre>
<div class="out">Scanned Java files: 2
  [VIOLATION] DOMAIN_PURE in com/labflow/booking/domain/BadDomainLeak.java -&gt; Domain imports framework/JPA: jakarta.persistence.Entity
  [VIOLATION] MODULITH_BOUNDARY in com/labflow/booking/domain/BadDomainLeak.java -&gt; Cross-module sub-package import (only com.labflow.equipment root is public): com.labflow.equipment.internal.EquipmentJpaRepository
Total violations caught: 2</div>

<p>Trong một dự án Spring Boot đầy đủ, bạn không cần tự viết bộ quét regex — hai thư viện JVM đã qua thực chiến kiểm trực tiếp <code>.class</code> bytecode (mã trung gian đã biên dịch) ngay trong JUnit 5 (ta sẽ làm chủ cả hai ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>; bạn cũng có thể xem trước nguyên tắc ranh giới ở <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Dự án 1 mình 5 vai 5.2</a>):</p>
<ul>
<li><strong>ArchUnit (<code>com.tngtech.archunit:archunit-junit5</code>):</strong> Cho phép viết mọi luật kiểm package, tầng kiến trúc và annotation bằng cú pháp Java mạch lạc (ví dụ: <code>..domain..</code> cấm phụ thuộc vào <code>jakarta.persistence..</code> hay <code>org.springframework..</code>).</li>
<li><strong>Spring Modulith (<code>org.springframework.modulith:spring-modulith-starter-test</code>):</strong> Xem mỗi package con trực tiếp dưới lớp khởi chạy chính (<code>com.labflow.booking</code>, <code>com.labflow.equipment</code>) là một Application Module (module ứng dụng). Mặc định <strong>chỉ package gốc của mỗi module là công khai</strong> — <em>mọi</em> package con bên dưới (<code>.internal</code>, <code>.domain</code>, <code>.infra</code>…) đều bị đóng gói nội bộ trừ khi bạn chủ động gắn <code>@NamedInterface</code>. Gọi <code>modules.verify()</code> sẽ tự động chặn cả phụ thuộc vòng tròn lẫn mọi import chéo vào bất kỳ package con nào của module khác, thậm chí tự xuất sơ đồ C4/PlantUML bằng <code>new Documenter(modules).writeModulesAsPlantUml()</code>!</li>
</ul>

<p><strong>Khai báo Maven (<code>pom.xml</code>):</strong> Dự án mới tạo từ <a href="/courses/spring-boot/learn?lessonSlug=sb-0-1-cai-dat">Spring Boot 0.1</a> kế thừa <code>spring-boot-starter-parent</code>, vốn <strong>không</strong> quản lý sẵn phiên bản Spring Modulith. Nếu chỉ chép <code>spring-modulith-starter-test</code> mà thiếu <code>spring-modulith-bom</code> trong <code>&lt;dependencyManagement&gt;</code>, Maven sẽ báo lỗi thiếu version ngay khi build. Hãy thêm khối gọn dưới đây vào <code>pom.xml</code> <em>(đoạn cấu hình Maven minh hoạ — không chạy trong bài)</em>:</p>
<pre><code class="language-xml"><span class="tok-comment">&lt;!-- Tệp: pom.xml (Spring Boot 3.x + Maven — minh hoạ, không chạy ở đây) --&gt;</span>
&lt;properties&gt;
  &lt;spring-modulith.version&gt;1.3.4&lt;/spring-modulith.version&gt;
  &lt;archunit.version&gt;1.3.0&lt;/archunit.version&gt;
&lt;/properties&gt;

&lt;dependencyManagement&gt;
  &lt;dependencies&gt;
    &lt;dependency&gt;
      &lt;groupId&gt;org.springframework.modulith&lt;/groupId&gt;
      &lt;artifactId&gt;spring-modulith-bom&lt;/artifactId&gt;
      &lt;version&gt;&#36;{spring-modulith.version}&lt;/version&gt;
      &lt;type&gt;pom&lt;/type&gt;
      &lt;scope&gt;import&lt;/scope&gt;
    &lt;/dependency&gt;
  &lt;/dependencies&gt;
&lt;/dependencyManagement&gt;

&lt;dependencies&gt;
  &lt;dependency&gt;
    &lt;groupId&gt;org.springframework.modulith&lt;/groupId&gt;
    &lt;artifactId&gt;spring-modulith-starter-test&lt;/artifactId&gt;
    &lt;scope&gt;test&lt;/scope&gt;
  &lt;/dependency&gt;
  &lt;dependency&gt;
    &lt;groupId&gt;com.tngtech.archunit&lt;/groupId&gt;
    &lt;artifactId&gt;archunit-junit5&lt;/artifactId&gt;
    &lt;version&gt;&#36;{archunit.version}&lt;/version&gt;
    &lt;scope&gt;test&lt;/scope&gt;
  &lt;/dependency&gt;
&lt;/dependencies&gt;</code></pre>

<p><em>(Đoạn test JUnit 5 Spring Boot dưới đây không chạy trong bài — cần dự án Maven/Gradle đã khai báo các phụ thuộc trên; hành vi bắt đúng hai loại vi phạm ranh giới tương đương đã chạy thật ở Demo 3 và Demo 4 phía trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Minh hoạ test JUnit 5 trong dự án Spring Boot + Maven/Gradle (không chạy ở đây)</span>
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

@AnalyzeClasses(packages = "com.labflow")
class ArchitectureFitnessTest {

    @ArchTest
    static final ArchRule domainMustNotDependOnSpringOrJpa =
        noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework..", "jakarta.persistence..");

    @Test
    void verifyModularMonolithBoundariesAndGenerateDocs() {
        ApplicationModules modules = ApplicationModules.of(LabFlowApplication.class);
        modules.verify(); <span class="tok-comment">// báo đỏ build khi có phụ thuộc vòng hoặc chọc vào bất kỳ package con nào của module khác (trừ khi gắn @NamedInterface)</span>
        new Documenter(modules).writeModulesAsPlantUml();
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết hàng chục luật ArchUnit / fitness cực gắt ngay Ngày 1 khi đội còn chưa thống nhất cấu trúc thư mục.</strong> Cứ thêm một lớp tiện ích vô hại là build lại báo đỏ với thông báo khó hiểu, cả đội bực bội và chỉ sau một tuần ai đó dán <code>@Disabled</code> tắt luôn cả lớp test. Hãy khởi đầu bằng <strong>đúng hai luật giá trị cao nhất</strong>: (1) domain thuần không được import framework CSDL/HTTP, và (2) import xuyên module chỉ được đi qua cửa công khai của module kia (<code>public-api.ts</code> bên Node / package gốc module bên Spring Modulith). Chỉ thêm luật mới khi đội thật sự vấp nỗi đau đó.</p></div>

<h3>6. Dựng bảng EventStorming ảo (Excalidraw / Miro) và lưu vết vào Git</h3>
<p>Bạn đã từng thấy một nhóm đồ án 4 sinh viên tranh cãi suốt hai tiếng chỉ vì ai cũng đọc cùng một bản đặc tả Word 30 trang nhưng lại tưởng tượng ra một quy trình khác nhau chưa? <strong>EventStorming</strong> (do Alberto Brandolini sáng tạo khoảng năm 2013 — học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-5-eventstorming">Bài 6.5</a>) thay tập đặc tả dài dòng bằng <strong>bức tường dòng thời gian kiểu thám tử</strong>. Mọi người cùng dán giấy nhớ phân màu từ trái (xảy ra trước) sang phải (xảy ra sau) để mô tả điều thật sự diễn ra trong nghiệp vụ.</p>

<p>Hãy chuẩn bị sẵn bộ 6 màu giấy nhớ chuẩn ngay trên bảng ảo của bạn từ bây giờ:</p>
<table>
<thead>
<tr><th>Màu giấy nhớ</th><th>Thành phần</th><th>Quy tắc đặt tên</th><th>Ví dụ trong LabFlow</th></tr>
</thead>
<tbody>
<tr><td><strong>Cam (Orange)</strong></td><td><strong>Domain Event (Sự kiện miền)</strong></td><td>Động từ thì quá khứ (điều đã xảy ra rồi)</td><td><code>LabSlotBooked</code>, <code>EquipmentReserved</code></td></tr>
<tr><td><strong>Xanh dương (Blue)</strong></td><td><strong>Command (Lệnh)</strong></td><td>Động từ mệnh lệnh (hành động kích hoạt sự kiện)</td><td><code>BookLabSlot</code>, <code>ReserveSensorKit</code></td></tr>
<tr><td><strong>Vàng nhỏ (Small Yellow)</strong></td><td><strong>Actor / Role (Tác nhân)</strong></td><td>Người hoặc hệ thống bấm nút gửi lệnh</td><td><code>Student</code>, <code>LabAdmin</code></td></tr>
<tr><td><strong>Tím nhạt (Lilac)</strong></td><td><strong>Policy (Chính sách phản ứng)</strong></td><td>"Hễ xảy ra [Sự kiện] → kích hoạt [Lệnh]"</td><td><code>Whenever LabSlotBooked → ReserveSensorKit</code></td></tr>
<tr><td><strong>Vàng lớn (Large Yellow)</strong></td><td><strong>Aggregate (Khối bảo vệ bất biến)</strong></td><td>Danh từ kiểm luật giữa Lệnh và Sự kiện</td><td><code>BookingSchedule</code>, <code>EquipmentPool</code></td></tr>
<tr><td><strong>Đỏ / Hồng đậm (Red)</strong></td><td><strong>Hotspot (Điểm nóng)</strong></td><td>Câu hỏi chưa chốt, mâu thuẫn hoặc tình huống biên</td><td><code>Ai đền tiền nếu làm gãy đầu đo máy hiện sóng?</code></td></tr>
</tbody>
</table>

<p><strong>Chọn Excalidraw hay Miro cho phòng lab của bạn:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Chọn bảng</span><span class="lz-t">Excalidraw (cá nhân/nhóm nhỏ) hay Miro (họp đông)</span><span class="lz-d"><strong>Excalidraw</strong> miễn phí, mở tức thì không cần đăng nhập và xuất thẳng JSON <code>.excalidraw</code> gọn gàng vào Git. <strong>Miro</strong> rất mạnh khi họp trực tuyến đông đội với mẫu EventStorming có sẵn (gói miễn phí giới hạn số bảng chỉnh sửa đồng thời).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Ghim chú giải</span><span class="lz-t">Đặt bộ 6 màu giấy nhớ ở góc trên bên trái</span><span class="lz-d">Tạo sẵn 6 ô chữ nhật đúng màu mẫu trước khi mời thành viên vào để không ai tự chế màu giữa buổi họp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Dán trái → phải</span><span class="lz-t">Dán sự kiện trước, rồi mới tới lệnh, aggregate &amp; điểm nóng</span><span class="lz-d">Dải toàn bộ thẻ cam (thì quá khứ) theo dòng thời gian trước; hễ hai người tranh cãi thì dán một thẻ đỏ Hotspot rồi đi tiếp thay vì làm kẹt buổi họp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Lưu &amp; chuẩn hoá</span><span class="lz-t">Commit <code>*.excalidraw</code> &amp; lập bản kê chuẩn hoá trong <code>docs/eventstorming/</code></span><span class="lz-d">Đừng để kết quả khám phá miền kẹt mãi trên bảng web dễ mất. Hãy commit tệp gốc <code>*.excalidraw</code> (có cấu trúc <code>{ "type": "excalidraw", "elements": [...] }</code>) để lưu hình vẽ, đồng thời lập một bản kê JSON chuẩn hoá (<code>booking-flow.json</code>) theo schema dự án (<code>stickies</code>, <code>emits</code>, <code>owner</code>) để CI chạy lint và biến mọi thẻ đỏ Hotspot thành ticket hoặc ADR.</span></div>
</div>

<p><strong>Chạy thử Demo 5 — kiểm lỗi (lint) bản kê EventStorming chuẩn hoá bằng Node.js:</strong> Phân biệt rõ hai tệp: tệp gốc xuất từ Excalidraw là <code>*.excalidraw</code> dùng để lưu và mở lại hình vẽ (có cấu trúc <code>{ "type": "excalidraw", "elements": [...] }</code>), còn <code>docs/eventstorming/booking-flow.json</code> là <strong>bản kê chuẩn hoá (normalized manifest)</strong> do nhóm tổng hợp theo schema dự án (<code>stickies</code>, <code>emits</code>, <code>owner</code>) để CI chạy lint tự động. Bản kê mẫu này cài sẵn hai lỗi rất hay gặp trong buổi họp thật: một thẻ sự kiện màu cam viết sai sang thì mệnh lệnh (<code>CheckKitReturn</code> thay vì <code>KitReturnChecked</code>) và một thẻ đỏ Hotspot bị bỏ trống người phụ trách. Chạy bộ kiểm để bắt cả hai tự động:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Chạy: node chay/swarch-0-3-cai-dat/05-eventstorming-lint.ts</span>
<span class="tok-comment">// Đoạn lõi kiểm tra trích từ 05-eventstorming-lint.ts</span>
const pastTenseEnding = /(ed|Booked|Reserved|Detected|Cancelled|Returned|Issued|Created|Failed)$/;
for (const s of board.stickies) {
  if (s.type === 'event' &amp;&amp; !pastTenseEnding.test(s.label)) {
    issues.push(&#96;[EVENT_TENSE] &#36;{s.id} "&#36;{s.label}" is not in past tense (rename e.g. KitReturnChecked)&#96;);
  }
  if (s.type === 'hotspot' &amp;&amp; (!s.owner || s.owner.trim() === '')) {
    issues.push(&#96;[UNOWNED_HOTSPOT] &#36;{s.id} "&#36;{s.label}" has no assigned owner to resolve it&#96;);
  }
}</code></pre>
<div class="out">=== EventStorming Board Audit: LabFlow Big-Picture Booking &amp; Lending Flow (Excalidraw) ===
  Stickies: 12 | actor=1, command=2, aggregate=2, event=4, policy=1, hotspot=2
  Candidate Bounded Contexts: booking, equipment
  Actionable findings (2):
    - [EVENT_TENSE] E4 "CheckKitReturn" is not in past tense (rename e.g. KitReturnChecked)
    - [UNOWNED_HOTSPOT] H2 "Who pays when an oscilloscope probe breaks?" has no assigned owner to resolve it</div>

<h3>7. Đánh đổi của bộ công cụ: được gì, mất gì và khi nào KHÔNG dùng</h3>
<p>Mọi công cụ trong phòng lab đều có chi phí bảo trì. Kiến trúc sư giỏi không bao giờ cài công cụ chỉ để CV trông oách — họ chọn vừa vặn với cỡ đội và tuổi thọ dự án:</p>
<table>
<thead>
<tr><th>Công cụ trong lab</th><th>Được gì</th><th>Mất gì</th><th>Khi nào KHÔNG dùng</th></tr>
</thead>
<tbody>
<tr><td><strong>Structurizr DSL / C4-PlantUML</strong></td><td>Sơ đồ có lịch sử trong Git, nhìn diff trên PR, không lệch pha giữa nhiều mức phóng to.</td><td>Tốn chút công làm quen cú pháp DSL ban đầu và đôi lúc phải chỉnh tay nếu bố cục tự động hơi chật.</td><td>Hackathon làm xong bỏ trong một cuối tuần hoặc buổi nháp nhanh trên bảng trắng.</td></tr>
<tr><td><strong>Chuỗi ADR (<code>adr-tools</code> / <code>log4brains</code>)</strong></td><td>Lưu giữ trí nhớ tổ chức về các đánh đổi; tránh cảnh vài tháng sau cả đội lại cãi nhau chuyện cũ.</td><td>Cần kỷ luật viết một trang gọn cho mỗi quyết định lớn và giữ trạng thái cập nhật.</td><td>Các lựa chọn nhỏ dễ đổi (quy tắc format dấu cách, màu nút bấm) — chỉ viết ADR cho quyết định kiến trúc khó đảo ngược.</td></tr>
<tr><td><strong>ArchUnit / Spring Modulith / Node fitness test</strong></td><td>Giữ ranh giới khách quan trong vài giây trên từng PR mà không cần người nhắc nhở căng thẳng.</td><td>Phải chủ động cập nhật test khi tái cấu trúc module; viết luật quá rộng sẽ gây báo giả.</td><td>Các script CRUD siêu nhỏ một module do một người tự làm và bảo trì.</td></tr>
<tr><td><strong>Hộp cát Docker Compose cục bộ</strong></td><td>Cùng phiên bản PostgreSQL/Redis trên Mac/Windows/Linux, không tốn tiền cloud và không sợ đụng khoá production.</td><td>Tốn thêm RAM cục bộ khi bật container; đòi hỏi máy đã cài Docker Engine.</td><td>Unit test logic miền thuần — hãy giữ chúng chạy trong bộ nhớ / <code>node:sqlite</code> để xong trong vài mili-giây thay vì chờ container (xem thêm <a href="/courses/docker/learn?lessonSlug=dk-13-3-db-that-cho-test">Docker 13.3</a>).</td></tr>
</tbody>
</table>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Golden Path (khuôn mẫu dự án chuẩn):</strong> Các tổ chức kỹ thuật quy mô vừa và lớn (cả công ty sản phẩm lẫn các đơn vị outsourcing trưởng thành như FPT Software) thường duy trì một repo khởi tạo mẫu gắn sẵn <code>docs/adr/</code>, <code>docs/c4/workspace.dsl</code>, tệp <code>docker-compose.yml</code> trói <code>127.0.0.1</code> và luật ArchUnit hoặc ESLint cơ bản. Khi mở dự án mới, lập trình viên chỉ việc nhân bản Golden Path thay vì ngồi tự nghĩ quy ước từ đầu.</li>
<li><strong>Cổng kiểm kiến trúc chạy nhanh trong CI:</strong> Mỗi Pull Request kích hoạt workflow GitHub Actions (xem <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>) chạy unit test kèm ArchUnit / bộ kiểm ranh giới Node và kiểm cú pháp Structurizr DSL trong vài giây. Code chọc thủng ranh giới module sẽ làm PR đỏ ngay trước khi người review kịp mở mắt xem.</li>
<li><strong>Số hoá kết quả workshop ngay khi còn nóng:</strong> Sau buổi EventStorming tập trung trên Miro hoặc Excalidraw cùng BA khách hàng hay Product Owner, Tech Lead xuất ảnh chụp bảng vào Git, chuyển toàn bộ thẻ đỏ Hotspot thành ticket Jira/CT Work có người phụ trách rõ ràng và nháp luôn 2–3 ADR đầu tiên trong tuần đó lúc ngữ cảnh còn nguyên vẹn.</li>
<li><strong>Cô lập tuyệt đối bí mật giữa máy dev và production:</strong> Đội chuyên nghiệp không bao giờ phát khoá bucket lưu trữ thật, tài khoản SMTP gửi mail thật hay khoá cổng thanh toán thật cho laptop lập trình viên. Docker Compose cục bộ kèm adapter hộp cát (đúng bài học sau sự cố 10/10/2026 trên <code>cuongthai.com</code>) bảo đảm một script dev chạy lỗi không bao giờ làm bẩn dữ liệu khách hàng.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Thực tập sinh / OJT) "Vì sao phải mất công dùng Structurizr DSL hay C4-PlantUML thay vì cứ vẽ ảnh PNG bằng draw.io rồi dán vào README?"</strong>
  <ul>
    <li><em>Câu trả lời mẫu:</em> Ảnh PNG là tệp nhị phân — Git không diff được chỗ nào vừa đổi, người duyệt PR không kiểm tra được trong lúc review, và đổi tên một container là phải mở sửa tay hàng loạt tệp ảnh khác nhau. Với Structurizr DSL, mô hình kiến trúc nằm dạng văn bản thuần ngay cạnh mã nguồn, hiện diff sạch sẽ, sinh nhiều góc nhìn đồng nhất từ một nguồn, thậm chí viết script CI đối chiếu lệch pha với thư mục code thật được.</li>
    <li><em>Câu hỏi đào sâu "vì sao":</em> "Vậy có nên cấm hẳn Excalidraw và draw.io không?" → <em>Trả lời:</em> Không — Excalidraw/Miro nhanh hơn hẳn lúc họp nháp ý tưởng và chạy EventStorming; chỉ khi cấu trúc đã ổn định mới đưa vào Structurizr DSL làm nguồn sự thật chính thức.</li>
    <li><em>Lỗi hay gặp:</em> Trả lời "vì Structurizr vẽ đẹp hơn". Về mặt thẩm mỹ, slide vẽ tay thường đẹp hơn — lợi ích thật nằm ở <strong>quản lý phiên bản, khả năng review trên PR và luôn đồng bộ với mã nguồn</strong>.</li>
  </ul>
</li>
<li><strong>(Fresher / 1 năm) "Làm sao ngăn một bạn mới vào dự án vô tình import thẳng repository nội bộ của module khác trong Spring Boot hoặc Node.js mà không bắt senior phải soi từng dòng PR?"</strong>
  <ul>
    <li><em>Câu trả lời mẫu:</em> Biến luật ranh giới thành bài test kiến trúc tự động chạy trên CI. Bên Spring Boot thì dùng <strong>Spring Modulith</strong> (<code>ApplicationModules.of(...).verify()</code>) — mặc định chỉ mở package gốc của mỗi module và chặn truy cập xuyên module vào <strong>mọi</strong> package con bên dưới (<code>.internal</code>, <code>.domain</code>…) trừ khi gắn <code>@NamedInterface</code> — kết hợp cùng <strong>ArchUnit</strong> để cấm <code>..domain..</code> import JPA/Spring. Bên Node.js/TypeScript thì chạy bộ quét import bằng <code>node:test</code> hoặc plugin ranh giới ESLint để xuyên module chỉ được phép import đúng <code>public-api.ts</code>.</li>
    <li><em>Câu hỏi đào sâu "vì sao":</em> "ArchUnit có bắt được reflection lúc chạy hoặc câu SQL join chéo bảng giữa hai module không?" → <em>Trả lời:</em> ArchUnit kiểm phụ thuộc trên bytecode Java đã biên dịch — nó chặn ghép nối ở mức mã nguồn, còn ở mức CSDL vẫn cần tách schema/quyền truy cập hoặc review truy vấn để tránh join chéo bảng nội bộ.</li>
    <li><em>Lỗi hay gặp:</em> Trả lời "viết vào Confluence rồi nhắc nhau khi review code". Tài liệu trên giấy luôn bị bỏ qua ngay khi deadline dí sát.</li>
  </ul>
</li>
<li><strong>(1–2 năm) "Nếu đội dùng <code>adr-tools</code> hoặc <code>log4brains</code> rồi sáu tháng sau phát hiện ADR-0002 là lựa chọn dở, bạn có nên mở tệp ADR-0002 ra sửa thẳng nội dung không?"</strong>
  <ul>
    <li><em>Câu trả lời mẫu:</em> Tuyệt đối không ghi đè hay xoá lập luận gốc của một ADR đã được chấp nhận. Hãy tạo ADR mới (ví dụ ADR-0008) nêu bối cảnh mới và quyết định mới, gắn dòng <code>Supersedes: ADR-0002</code>, rồi chỉ cập nhật phần trạng thái ở đầu tệp ADR-0002 thành <code>Superseded by ADR-0008</code>. Nhờ vậy lịch sử suy nghĩ được giữ nguyên để người đến sau không dẫm lại vết xe đổ.</li>
    <li><em>Câu hỏi đào sâu "vì sao":</em> "Vậy có phải mọi Pull Request đều bắt buộc kèm một ADR không?" → <em>Trả lời:</em> Không — làm vậy sẽ thành thủ tục hành chính gây ngán ADR. Chỉ viết ADR cho các quyết định mang tầm kiến trúc, khó đảo ngược (ranh giới module, quyền sở hữu dữ liệu, mô hình nhất quán, lựa chọn hạ tầng lớn).</li>
    <li><em>Lỗi hay gặp:</em> Xem ADR như tài liệu đặc tả sống rồi âm thầm sửa đè tệp cũ, làm bay mất lịch sử quyết định.</li>
  </ul>
</li>
<li><strong>(3+ năm / Tech Lead) "Bạn dựng một dự án mới cho đội 5 lập trình viên. Bạn triển khai phòng lab kiến trúc và hàng rào CI thế nào để không làm chậm tiến độ đội?"</strong>
  <ul>
    <li><em>Câu trả lời mẫu:</em> Giữ Golden Path Ngày 1 thật gọn và nhanh: một tệp <code>docker-compose.yml</code> trói <code>127.0.0.1</code> (Postgres + Redis + Structurizr local), một tệp <code>workspace.dsl</code> khởi đầu, thư mục <code>docs/adr/</code> với 2 ADR nền móng đầu tiên, và chỉ 2 bài test ranh giới giá trị nhất trên CI (domain thuần + import xuyên module chỉ được qua cửa công khai của module) chạy xong trong vài giây. Chỉ mở rộng thêm luật khi phát sinh sự cố ghép nối thật, và giữ test domain chạy không cần Docker để vòng phản hồi cục bộ tức thì.</li>
    <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu lập trình viên phàn nàn rằng viết ADR và sửa lỗi ArchUnit làm chậm tốc độ làm ticket, bạn thuyết phục thế nào?" → <em>Trả lời:</em> Đưa dẫn chứng chi phí sự cố cụ thể (chẳng hạn một đường tắt chéo module từng làm vỡ hai tính năng giữa sprint hay thiếu hộp cát làm rác production) và giữ mẫu ADR ngắn gọn trong đúng 1 trang, review chung luôn trong quy trình PR bình thường.</li>
    <li><em>Lỗi hay gặp:</em> Đổ hàng loạt framework doanh nghiệp cồng kềnh, hàng chục luật lint khắc nghiệt và Kubernetes cục bộ ngay Ngày 1 — biến kiến trúc thành nút cổ chai ai cũng ghét.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy kiểm toán repo khởi đầu và hộp cát: <code>node chay/swarch-0-3-cai-dat/01-labflow-scaffold-check.ts</code> (nếu máy dùng Node 22 cũ hơn bản 22.18, thêm <code>--experimental-strip-types</code>). Kiểm tra cả 7 đường dẫn bắt buộc đều báo <code>[OK]</code> và dòng <code>All bound to 127.0.0.1: true</code>.</li>
<li>Chạy kiểm lệch pha Structurizr DSL và chỉ mục ADR: <code>node chay/swarch-0-3-cai-dat/02-dsl-and-adr-tools.ts</code>. Quan sát cách <code>0000-initial-manual-diagrams.md</code> mang trạng thái <code>Superseded by ADR-0005</code> và <code>missingInDsl=0, missingInCode=0</code> xác nhận sơ đồ khớp mã nguồn.</li>
<li>Chạy bộ test fitness kiến trúc Node.js: <code>node --test chay/swarch-0-3-cai-dat/03-arch-fitness.test.ts</code>. Sau đó mở xem <code>chay/swarch-0-3-cai-dat/labflow-starter/src/violations/illegal-internal-import.ts</code> và lần theo lý do cả hai luật <code>DOMAIN_MUST_STAY_PURE</code> và <code>NO_CROSS_MODULE_INTERNAL_IMPORT</code> cùng nổ.</li>
<li>(Nếu máy bạn đã cài JDK 21) Chạy <code>java chay/swarch-0-3-cai-dat/04-JavaModuleBoundaryCheck.java</code> rồi so sánh hai vi phạm bị bắt trong <code>BadDomainLeak.java</code> với bộ quét Node.js ở Bước 3.</li>
<li>Chạy <code>node chay/swarch-0-3-cai-dat/05-eventstorming-lint.ts</code>, đọc hai phát hiện cần xử lý (<code>[EVENT_TENSE]</code> ở <code>E4</code> và <code>[UNOWNED_HOTSPOT]</code> ở <code>H2</code>), rồi dựng khung thư mục tương tự cho đề tài dự án cuối khoá của chính bạn (<code>docs/c4/</code>, <code>docs/adr/</code>, <code>docs/eventstorming/</code>, <code>docker-compose.yml</code> trói <code>127.0.0.1</code>) kèm bảng chú giải 6 màu EventStorming trên Excalidraw hoặc Miro.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 in <code>Audit summary: missing=0, ready=true</code>; Demo 2 in <code>Model-to-code drift: missingInDsl=0, missingInCode=0</code>; Demo 3 báo <code>pass 2 / fail 0</code>; Demo 4 (nếu có JDK 21) in <code>Total violations caught: 2</code>; Demo 5 chỉ rõ cả <code>E4</code> và <code>H2</code>; và repo dự án riêng của bạn đã có sẵn <code>docs/c4/workspace.dsl</code>, một bản <code>ADR-0005</code> điều chỉnh theo đề tài cùng bảng EventStorming 6 màu sẵn sàng cho Chương 1.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Diagrams as Code (sơ đồ dạng mã nguồn)</span><span class="v">Mô tả sơ đồ kiến trúc bằng tệp văn bản thuần trong Git để nhìn được diff trong Pull Request và dựng hình tất định từ một mô hình duy nhất.</span></div>
<div class="kv"><span class="k">Structurizr DSL (ngôn ngữ mô hình C4 của Structurizr)</span><span class="v">Ngôn ngữ đặc tả do Simon Brown tạo ra giúp khai báo mô hình kiến trúc C4 một lần rồi tự chiếu ra các góc nhìn Context, Container và Component.</span></div>
<div class="kv"><span class="k">ArchUnit (thư viện kiểm kiến trúc Java)</span><span class="v">Thư viện kiểm thử mã nguồn mở đọc trực tiếp bytecode JVM trong JUnit để tự động giữ luật package, tầng và ranh giới kiến trúc.</span></div>
<div class="kv"><span class="k">Spring Modulith (khung Modular Monolith của Spring)</span><span class="v">Dự án của Spring giúp tổ chức ứng dụng Spring Boot theo ranh giới module package, tự kiểm đóng gói nội bộ và tự xuất sơ đồ module.</span></div>
<div class="kv"><span class="k">ADR Toolchain (chuỗi công cụ ADR — adr-tools / log4brains)</span><span class="v">Các tiện ích dòng lệnh giúp tạo, tổ chức tên tệp (đánh số tuần tự <code>NNNN-*.md</code> ở <code>adr-tools</code>; gắn ngày <code>YYYYMMDD-slug.md</code> kèm cổng web tĩnh ở <code>log4brains</code>), nối liên kết thay thế (<code>Supersedes</code>) và xuất bản Bản ghi Quyết định Kiến trúc ngay từ kho Git.</span></div>
<div class="kv"><span class="k">EventStorming Hotspot (điểm nóng trên bảng EventStorming)</span><span class="v">Tờ giấy nhớ màu đỏ/hồng đậm đánh dấu một câu hỏi nghiệp vụ chưa chốt, rủi ro hoặc mâu thuẫn được phát hiện trong buổi khám phá miền.</span></div>
<div class="kv"><span class="k">Loopback Sandbox Parity (cô lập hộp cát trên địa chỉ nội bộ)</span><span class="v">Trói chặt mọi cổng Docker Compose cục bộ vào <code>127.0.0.1</code> kèm cờ hộp cát lưu trữ/email để máy dev không bao giờ hở cổng mạng hay làm bẩn production.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phòng lab kiến trúc không phải cụm cloud nặng nề — nó là năm công cụ siêu nhẹ ưu tiên Git: lưu trữ &amp; bản kê EventStorming, sơ đồ dạng mã, ADR bất biến, bài test ranh giới tự động và hộp cát Docker Compose trói vào <code>127.0.0.1</code>.</li>
<li>Luôn cách ly máy dev khỏi khoá production và trói cổng Docker Compose cục bộ vào <code>127.0.0.1</code> để chặn cả rủi ro làm bẩn dữ liệu thật (như sự cố 10/10/2026 trên <code>cuongthai.com</code>) lẫn rủi ro lộ cổng trên mạng LAN.</li>
<li>Structurizr DSL giữ các góc nhìn Context, Container và Component đồng bộ từ một mô hình văn bản duy nhất, còn C4-PlantUML mạnh ở sự gọn nhẹ từng tệp lẻ trong VS Code và Markdown.</li>
<li>Các công cụ như <code>adr-tools</code> (đánh số tuần tự <code>NNNN-*.md</code>) và <code>log4brains</code> (đặt tên theo ngày <code>YYYYMMDD-slug.md</code> + cổng web tĩnh) giữ trọn mạch lịch sử và trạng thái <code>Superseded</code> trong Git — tuyệt đối không xoá hay âm thầm sửa đè ADR đã chấp nhận.</li>
<li>Hàng rào ranh giới tự động (bộ quét <code>node:test</code> bên Node.js/TypeScript; ArchUnit và Spring Modulith bên Java 21 / Spring Boot) biến quy ước kiến trúc trên giấy thành chốt kiểm CI khách quan.</li>
<li>Bàn đo đã xong — hãy đưa nó vào chạy thực tế ngay ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Lab 0.4 + Mốc dự án 0</a> trước khi bước sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Chương 1 — Thế nào là kiến trúc</a> (bạn cũng có thể xem bức tranh lộ trình tổng thể tại <a href="/roadmap/software-architect">Lộ trình Software Architect</a> và <a href="/roadmap/backend">Lộ trình Backend</a>).</li>
</ul>

<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Structurizr (DSL &amp; chế độ local)</span><span class="lc-sub">Tra cứu cú pháp Structurizr DSL, mô hình C4 đa góc nhìn và cách chạy ảnh hợp nhất structurizr/structurizr với lệnh local bằng Docker (thay thế Structurizr Lite đã ngừng hỗ trợ).</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 trực quan hoá kiến trúc phần mềm</span><span class="lc-sub">Hướng dẫn chính thức của Simon Brown về bốn mức phóng to C4 (Context, Containers, Components, Code) và quy ước ký hiệu.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn sử dụng chính thức ArchUnit</span><span class="lc-sub">Học cách viết luật kiểm kiến trúc trong JUnit 5 để giữ ranh giới layered, onion, hexagonal và module trực tiếp trên bytecode JVM.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Trang dự án chính thức Spring Modulith</span><span class="lc-sub">Tài liệu gốc về tổ chức module ứng dụng trong Spring Boot, kiểm đóng gói nội bộ và tự động sinh sơ đồ PlantUML.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Thư mục trung tâm tổng hợp các mẫu ADR (Nygard, MADR) cùng công cụ dòng lệnh như adr-tools và log4brains.</span></span>
</a>
<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming — Alberto Brandolini</span><span class="lc-sub">Nguồn chính thức về quy ước giấy nhớ phân màu cho các cấp độ Big Picture, Process Modeling và Design Level EventStorming.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Mẫu tài liệu kiến trúc arc42</span><span class="lc-sub">Khung tài liệu thực dụng 12 mục kết hợp ăn ý cùng sơ đồ C4 và ADR ngay trong thư mục docs của repo.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — 🧪 Lab 0 & 🛠 Milestone 0: Audit, Fix & Baseline Your Architecture Lab|||0.4 — 🧪 Lab 0 + 🛠 Mốc dự án 0: Kiểm toán, sửa ranh giới và đóng gói nền móng kiến trúc",
      slug: "swarch-0-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp Chương 0: kiểm toán 6 cổng kiến trúc trên repo khởi đầu LabFlow lỗi, sửa ranh giới module/ADR/C4/EventStorming kèm bản Java 21, và hoàn thành Mốc dự án 0 cho đề tài xuyên suốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.4 · Chapter 0 Lab &amp; Course Project Milestone 0</span>
<h2>Audit, fix, and lock down a broken architecture baseline before Sprint 1</h2>
<p class="lead">Reading about architecture never sticks until you repair a messy repository with your own hands. In this lab you inherit a hackathon prototype of <strong>LabFlow AI</strong> with six real architectural defects spanning every lesson of Section 0 — sandbox safety, C4-to-code drift, broken ADR history, leaked module internals, dirty event contracts, and unowned EventStorming hotspots — turn all six automated gates from RED to GREEN in Node.js (with a Java 21 / Spring Boot counterpart), and package <strong>Milestone 0</strong> for your own capstone topic.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 (UML, C4 &amp; ADR review)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2 (Writing your first ADR)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Milestone 17 (Database choice ADR)</a>, and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Solo Team Project 5.2 (Modular Monolith boundaries)</a>. We do not re-teach those basics here.</p></div>

<p>Instead, this lab fuses all five lessons of Section 0 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">0.9</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">0.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">0.2</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">0.3</a>) into one realistic Sprint 0 engineering ticket and kicks off your course-long capstone repository.</p>

<h3>1. Real-world brief &amp; the six defects to fix before Sprint 1</h3>
<p><strong>Everyday analogy:</strong> Before a workshop owner moves expensive laser cutters into a newly rented hall, they sign a <em>handover inspection checklist</em> (building baseline audit). You check that the breaker panel is isolated from the street grid, that the floor plan actually matches the walls standing in front of you, that the storeroom door has a real lock instead of a paper warning sign, and that the logbook explains why any load-bearing pillar was moved. Skipping that 30-minute audit means discovering a short circuit only after the machines are bolted to the floor.</p>
<p><strong>Your ticket (Sprint 0 — Architecture Baseline Audit):</strong> Imagine starting Week 1 of your FPTU SWP391/SEP490 capstone or your FPT Software OJT internship. Another student team built a 48-hour hackathon prototype of <strong>LabFlow AI</strong> (lab room booking, sensor kit lending, and booking notifications) in <code>chay/swarch-0-4-lab/starter/</code>. Before four engineers begin Sprint 1 features, your Tech Lead assigns you one clear job: run the six-gate architecture baseline audit, repair every structural defect without breaking business behavior, add <code>ADR-0006</code> recording the baseline gate, and verify the parallel Java 21 package boundary check.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 (0.3)</span><span class="lz-t">Sandbox &amp; env safety</span><span class="lz-d">Bind local Postgres/Redis to <code>127.0.0.1</code>, cap memory with <code>mem_limit</code>, default <code>SANDBOX_MODE=true</code>, remove prod bucket/live SMTP names.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 (0.9 &amp; 0.3)</span><span class="lz-t">C4 DSL parity</span><span class="lz-d">Keep <code>docs/c4/workspace.dsl</code> components in strict 1-to-1 sync with real folders under <code>src/modules/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 (0.8 &amp; 0.3)</span><span class="lz-t">ADR lifecycle</span><span class="lz-d">Ensure every ADR has Status, Context, Decision, and Consequences, and keep <code>Supersedes</code> ↔ <code>Superseded by</code> links consistent.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 (0.8 &amp; 0.1)</span><span class="lz-t">Module &amp; domain purity</span><span class="lz-d">Keep <code>domain/</code> free of <code>node:sqlite</code>/ORM imports, route cross-module calls only through <code>public-api.ts</code>, and guard aggregate invariants.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5 (0.2)</span><span class="lz-t">Event contract &amp; Inbox</span><span class="lz-d">Require <code>schemaVersion</code> on public events, strip leaked internal/PII columns, and deduplicate replays with an Inbox table.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 6 (0.3)</span><span class="lz-t">EventStorming lint</span><span class="lz-d">Rename command-verb event stickies to past tense and assign a concrete owner to every red Hotspot.</span></div>
</div>

<p><strong>What if…</strong> the team ignored Sprint 0 and jumped straight into Sprint 1 features? Within two weeks, one teammate adds a mobile endpoint that calls <code>equipment/internal/stock-table.ts</code> directly, skipping the kit quantity check; a QA test runs against a production storage bucket because <code>.env.example</code> pointed to <code>labflow-prod-uploads</code>; and downstream analytics consumers start depending on raw PII columns leaked inside <code>LabSlotBookedEvent</code>. Refactoring those three leaks in Week 10 costs ten times more than closing them in Sprint 0.</p>

<div class="note-ct"><p><strong>Real production reminder from cuongthai.com:</strong> Every gate in this lab traces back to a real failure mode. On <strong>10/10/2026</strong>, local dev/test runs using live Cloudflare R2 credentials left 98 test files on the production bucket and sent real report emails to fake addresses — fixed only by enforcing a sandbox mode that turns on automatically outside production. On <strong>02/07/2026</strong> and <strong>18/08/2026</strong>, "build green" ships still broke production (missing <code>/api/v1/gifs</code> returning 404, and an Alpine/musl image mismatch causing a ~7-minute 502 outage), proving that automated pre-ship gates catch what manual visual checks miss.</p></div>

<p><strong>Attacker &amp; failure angle (why these six gates protect security too):</strong></p>
<ul>
  <li><strong>Exposed loopback &amp; live credentials (Gate 1):</strong> Publishing <code>5432:5432</code> without <code>127.0.0.1:</code> binds PostgreSQL to <code>0.0.0.0</code> on campus or cafe Wi-Fi; anyone on the same LAN can probe your local dev database with default credentials.</li>
  <li><strong>Bypassing the aggregate &amp; public port (Gate 4):</strong> In <code>starter/src/modules/booking/domain/booking-service.ts</code>, calling <code>unsafeDecrementRow(kitCode, -3)</code> lets a malicious client pass <code>quantity: -3</code> and <em>inflate</em> available equipment stock instead of reserving kits — a classic business-logic tamper bug.</li>
  <li><strong>PII leakage &amp; replay abuse (Gate 5):</strong> Emitting <code>student_phone_raw</code> and <code>internal_audit_note</code> in a public event leaks personal data to every future subscriber. Worse, without an idempotent Inbox, a network retry or malicious replay of the same <code>eventId</code> triggers duplicate SMS/email alerts.</li>
</ul>

<p><strong>Numbered requirements (your six deliverables for the Lab part):</strong></p>
<ol>
  <li><strong>Fix Gate 1 (Sandbox safety):</strong> Update <code>docker-compose.yml</code> to bind PostgreSQL and Redis strictly to <code>127.0.0.1</code> (ports in the <code>18750–18799</code> range) with <code>mem_limit</code> caps, and set <code>.env.example</code> to <code>SANDBOX_MODE=true</code> with local sandbox placeholders only.</li>
  <li><strong>Fix Gate 2 (C4 parity):</strong> Update <code>docs/c4/workspace.dsl</code> so <code>coreApi</code> declares all three real modules (<code>booking</code>, <code>equipment</code>, <code>notification</code>) matching <code>src/modules/</code> 1-to-1.</li>
  <li><strong>Fix Gate 3 (ADR lifecycle):</strong> Add the missing <code>## Consequences</code> section to <code>docs/adr/0002-lab-toolchain.md</code>, mark <code>0001-initial-stack.md</code> as <code>Superseded by ADR-0002</code> (never delete old ADRs), and author <code>docs/adr/0006-baseline-architecture-gate.md</code> documenting why the team enforces these six gates.</li>
  <li><strong>Fix Gate 4 (Module boundaries &amp; pure domain invariants):</strong> Remove <code>node:sqlite</code> and the illegal cross-module import <code>../../equipment/internal/stock-table.ts</code> from <code>booking/domain/</code>; move orchestration into <code>booking/application/book-slot.ts</code> talking only to <code>equipment/public-api.ts</code>; expose <code>booking/public-api.ts</code> so <code>notification</code> never reaches into <code>booking/events.ts</code> directly; and enforce domain invariants (<code>1 &lt;= quantity &lt;= 3</code>, non-empty room code, <code>studentActiveCount &lt; 2</code>).</li>
  <li><strong>Fix Gate 5 (Event contract &amp; Inbox idempotency):</strong> Add <code>schemaVersion: '1.0'</code> to <code>LabSlotBookedEvent</code>, strip <code>internal_audit_note</code> and <code>student_phone_raw</code>, and back <code>notification/public-api.ts</code> with a SQLite Inbox table (<code>event_id PRIMARY KEY</code>) so replaying the same event produces <code>DUPLICATE_SKIPPED</code>.</li>
  <li><strong>Fix Gate 6 (EventStorming &amp; Java 21 parity):</strong> Rename event <code>E2</code> from <code>ReserveKit</code> to past-tense <code>EquipmentReserved</code>, assign a concrete owner to Hotspot <code>H1</code> in <code>docs/eventstorming/booking-flow.json</code>, and verify the matching Java 21 package-boundary fix in <code>starter-java/</code> vs <code>solution-java/</code>.</li>
</ol>

<h3>2. Starter codebase — run the audit first to see all six gates fail</h3>
<p>Before changing a single file, inspect the workspace map under <code>chay/swarch-0-4-lab/</code>. Keeping <code>starter/</code> (broken) and <code>solution/</code> (reference) side by side lets you reproduce every red failure first, experiment on a copy of <code>starter/</code>, and compare your work against the reference suite.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/starter/</code></div><div class="lz-nsub">Broken hackathon repo containing all 6 planted architectural defects (Compose, C4 DSL, ADRs, modules, events, EventStorming).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/01-audit-starter.ts</code></div><div class="lz-nsub">Zero-dependency Node.js CLI auditor running Gates G1–G6 against any target folder (<code>starter</code> or <code>solution</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/solution/</code></div><div class="lz-nsub">Clean reference baseline passing all 6 gates, blocking attacker payloads in domain code, and deduplicating replayed events via SQLite Inbox.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/02-lab0-verify.test.ts</code></div><div class="lz-nsub"><code>node:test</code> automated verification harness testing structural gates, <code>ADR-0006</code>, and runtime domain/Inbox behavior against <code>LAB_TARGET</code> (defaults to <code>solution</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/03-JavaLab0BoundaryCheck.java</code></div><div class="lz-nsub">Single-file JDK 21 checker auditing <code>starter-java/</code> (illegal <code>equipment.internal</code> import) vs <code>solution-java/</code> (root package port).</div></div></div>
</div>

<p>Note on Node versions: the authoring machine runs <strong>Node v26.8.1</strong> (macOS arm64), which executes <code>.ts</code> files directly with erasable TypeScript syntax. On your own machine with Node 22 LTS, native <code>.ts</code> execution works out of the box from Node 22.18+ / 23.6+ (older Node 22.x needs <code>node --experimental-strip-types</code>), and <code>node:sqlite</code> works without flags from Node 22.13+ / 23.4+. Run the starter audit now:</p>

<pre><code class="language-bash"># Run the 6-gate audit against the broken hackathon starter
node chay/swarch-0-4-lab/01-audit-starter.ts starter</code></pre>

<div class="out">=== LabFlow Sprint 0 Architecture Audit [starter] ===
[FAIL] G1_SANDBOX_SAFETY
  - docker-compose.yml exposes non-loopback port "5432:5432" (must bind 127.0.0.1)
  - docker-compose.yml exposes non-loopback port "6379:6379" (must bind 127.0.0.1)
  - docker-compose.yml missing mem_limit cap (OOM risk on local/VPS)
  - .env.example must default SANDBOX_MODE=true
  - .env.example references production bucket or live mail transport
[FAIL] G2_C4_DSL_PARITY
  - Module "equipment" exists in src/modules/ but missing from docs/c4/workspace.dsl
  - Module "notification" exists in src/modules/ but missing from docs/c4/workspace.dsl
[FAIL] G3_ADR_LIFECYCLE
  - 0002-lab-toolchain.md missing required section "## Consequences"
  - ADR-0002 supersedes ADR-0001, but ADR-0001 Status is not marked "Superseded by ADR-0002"
[FAIL] G4_MODULE_AND_DOMAIN_BOUNDARY
  - modules/booking/domain/booking-service.ts: domain layer imports infrastructure "node:sqlite"
  - modules/booking/domain/booking-service.ts: cross-module import must target "equipment/public-api.ts", got "../../equipment/internal/stock-table.ts"
  - modules/notification/public-api.ts: cross-module import must target "booking/public-api.ts", got "../booking/events.ts"
[FAIL] G5_EVENT_CONTRACT_HYGIENE
  - src/modules/booking/events.ts: public event contract missing "schemaVersion" field
  - src/modules/booking/events.ts: leaks forbidden internal/PII column "internal_audit_note"
  - src/modules/booking/events.ts: leaks forbidden internal/PII column "student_phone_raw"
[FAIL] G6_EVENTSTORMING_LINT
  - booking-flow.json: Event E2 ("ReserveKit") is not named in past tense
  - booking-flow.json: Hotspot H1 ("How should we handle sensor kit damage fees?") has no assigned owner
Summary: 0/6 gates passed</div>

<p>Look closely at the starter booking domain file (<code>starter/src/modules/booking/domain/booking-service.ts</code>) to see why Gate 4 and our security check reject it:</p>

<pre><code class="language-typescript">import { DatabaseSync } from 'node:sqlite';
import { unsafeDecrementRow } from '../../equipment/internal/stock-table.ts';
import type { LabSlotBookedEvent } from '../events.ts';

// Broken domain file: imports node:sqlite directly, bypasses equipment/public-api.ts,
// and skips invariant validation (allows negative or excessive kit quantities).
export function createBookingUnsafe(
  studentId: string,
  roomCode: string,
  kitCode: string,
  quantity: number,
): LabSlotBookedEvent {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE IF NOT EXISTS bookings (id TEXT, student_id TEXT, qty INTEGER)');
  const bookingId = &#96;BK-&#36;{Date.now()}&#96;;
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?)').run(bookingId, studentId, quantity);
  db.close();

  // Direct internal shortcut into another module's table helper
  unsafeDecrementRow(kitCode, quantity);

  return {
    eventId: &#96;EV-&#36;{bookingId}&#96;,
    bookingId,
    roomCode,
    kitCode,
    quantity,
    internal_audit_note: 'bypassed-review',
    student_phone_raw: '0900000000',
  };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Breaking the thermometer instead of curing the fever.</strong> When a fitness script turns CI red, beginners often feel tempted to weaken the regex, add an exception list, or comment out the failing assertion in <code>01-audit-starter.ts</code> so the build turns green before a deadline. Never touch the audit rules to hide a real violation. If a rule is genuinely too strict for a prototype, write an ADR explaining the trade-off and narrow the scope deliberately — never silence a red gate secretly.</p></div>

<h3>3. Three-tier hints — read one level at a time only when stuck</h3>
<p>Try fixing a copy of <code>starter/</code> on your own first. Only move to the next tier if you stay stuck for more than ten minutes.</p>

<div class="callout warn">
<p><strong>Hint Tier 1 — Direction (which Section 0 lesson unlocks each gate):</strong></p>
<ul>
  <li><strong>G1 &amp; G6:</strong> Re-read Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">0.3</a> — sandbox ports bound to loopback, memory caps, non-prod defaults, past-tense domain events, and named Hotspot owners.</li>
  <li><strong>G2 &amp; G3:</strong> Re-read Lessons <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">0.9</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">0.3</a> — C4 Component names must match module folders, and ADRs are append-only (mark old ones <code>Superseded</code>, never delete).</li>
  <li><strong>G4:</strong> Re-read Lessons <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">0.1</a> — split pure business rules (<code>domain/</code>) from orchestration (<code>application/</code>), and route all inter-module imports through <code>public-api.ts</code>.</li>
  <li><strong>G5:</strong> Re-read Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">0.2</a> — treat published events as a versioned public API, never expose ORM/PII columns, and use an Inbox primary key on <code>event_id</code> for idempotency.</li>
</ul>
</div>

<div class="callout warn">
<p><strong>Hint Tier 2 — Structural patterns to apply:</strong></p>
<ul>
  <li>In <code>docker-compose.yml</code>, rewrite <code>"5432:5432"</code> to <code>"127.0.0.1:18754:5432"</code> and <code>"6379:6379"</code> to <code>"127.0.0.1:18755:6379"</code>, and add <code>mem_limit: 512m</code> / <code>256m</code>.</li>
  <li>In <code>docs/c4/workspace.dsl</code>, add two <code>component</code> lines inside <code>coreApi</code> named <code>"equipment"</code> and <code>"notification"</code>, plus their arrows.</li>
  <li>Create <code>src/modules/booking/public-api.ts</code> re-exporting <code>LabSlotBookedEvent</code> and <code>bookLabSlot</code>, so <code>notification/public-api.ts</code> imports <code>../booking/public-api.ts</code> instead of <code>../booking/events.ts</code>.</li>
  <li>In <code>notification/public-api.ts</code>, create an in-memory <code>node:sqlite</code> table <code>processed_events (event_id TEXT PRIMARY KEY, booking_id TEXT NOT NULL)</code> and execute <code>INSERT OR IGNORE</code>; when <code>res.changes === 0</code>, skip duplicate delivery.</li>
</ul>
</div>

<div class="callout ok">
<p><strong>Hint Tier 3 — Near-solution checklist of exact edits:</strong></p>
<ol>
  <li><code>.env.example</code>: set <code>SANDBOX_MODE=true</code>, <code>STORAGE_BUCKET=labflow-local-sandbox</code>, and <code>MAIL_TRANSPORT=sandbox-console</code>.</li>
  <li><code>docs/adr/0001-initial-stack.md</code>: change Status line to <code>Superseded by ADR-0002</code>. In <code>0002-lab-toolchain.md</code>, add <code>## Consequences</code> listing both positive gains and boilerplate trade-offs. Add <code>0006-baseline-architecture-gate.md</code>.</li>
  <li>Split <code>booking/domain/booking-aggregate.ts</code> (pure function throwing <code>INVARIANT_EMPTY_ROOM</code>, <code>INVARIANT_INVALID_QTY</code>, <code>INVARIANT_MAX_BOOKINGS</code>) from <code>booking/application/book-slot.ts</code> (calls aggregate then <code>../../equipment/public-api.ts</code>).</li>
  <li>Update <code>booking/events.ts</code> to include <code>schemaVersion: '1.0'</code> and <code>occurredAt: string</code>, removing <code>internal_audit_note</code> and <code>student_phone_raw</code>.</li>
  <li>In <code>docs/eventstorming/booking-flow.json</code>, change <code>E2</code> label to <code>"EquipmentReserved"</code> and set <code>H1.owner</code> to <code>"LabAdmin + TechLead"</code>.</li>
</ol>
</div>

<h3>4. Grading rubric (10 points total)</h3>
<p>Score your own pull request strictly before opening the reference solution — this is the same style of rubric used in SEP490 architecture reviews and OJT onboarding tasks.</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Max</th><th>Full credit</th><th>Partial credit</th><th>0 points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Sandbox &amp; env safety (G1)</strong></td><td>1.5</td><td>Loopback <code>127.0.0.1</code> ports, <code>mem_limit</code> set, <code>SANDBOX_MODE=true</code>, zero prod/live references.</td><td>Ports fixed but missing <code>mem_limit</code> or unsafe <code>.env.example</code>.</td><td>Still exposes <code>0.0.0.0</code> or prod bucket/SMTP.</td></tr>
    <tr><td><strong>2. C4 DSL ↔ code parity (G2)</strong></td><td>1.5</td><td><code>workspace.dsl</code> matches <code>src/modules/</code> 1-to-1 and includes views (Context, Container, Component).</td><td>Component names match but relationships/views incomplete.</td><td>Drift remains or audit script disabled.</td></tr>
    <tr><td><strong>3. ADR lifecycle + ADR-0006 (G3)</strong></td><td>1.5</td><td>All ADRs complete, <code>0001</code> marked <code>Superseded by ADR-0002</code>, and <code>ADR-0006</code> states trade-offs clearly.</td><td>Lifecycle fixed, but <code>ADR-0006</code> omits negative consequences.</td><td>Deleted <code>ADR-0001</code> or missing required sections.</td></tr>
    <tr><td><strong>4. Module purity &amp; invariants (G4)</strong></td><td>2.0</td><td>Zero infra imports in <code>domain/</code>, all cross-module imports go via <code>public-api.ts</code>, negative/over-limit payloads rejected cleanly.</td><td>Imports fixed, but negative qty or active-count invariant still slips through.</td><td>Cross-module internal import or DB call remains in domain.</td></tr>
    <tr><td><strong>5. Event contract &amp; Inbox (G5)</strong></td><td>2.0</td><td><code>schemaVersion</code> present, PII/internal fields removed, SQLite Inbox skips replayed <code>eventId</code> with <code>deliveredCount === 1</code>.</td><td>Contract cleaned, but duplicate replay still delivers twice.</td><td>Missing version or PII still leaked.</td></tr>
    <tr><td><strong>6. EventStorming &amp; Java 21 check (G6)</strong></td><td>1.5</td><td>Past-tense events, owned Hotspots, and Java 21 boundary checker reports 0 violations on clean tree.</td><td>EventStorming fixed, Java counterpart not verified.</td><td>Present-tense event or unowned Hotspot remains.</td></tr>
  </tbody>
</table>

<h3>5. Spring Boot &amp; Java 21 counterpart (real JDK 21 run + ArchUnit / Spring Modulith)</h3>
<p>Even if Node.js/TypeScript is your primary specialty, many FPT Software backend projects run on Java 21 and Spring Boot. Notice how the exact same architectural rule — <em>cross-module code may only import a module's public entry package, never its <code>internal</code> sub-package</em> — translates directly to Java packages. Run our single-file JDK 21 boundary checker against <code>starter-java/</code> and <code>solution-java/</code>:</p>

<pre><code class="language-java">// File: chay/swarch-0-4-lab/solution-java/com/labflow/booking/BookingService.java
package com.labflow.booking;

import com.labflow.equipment.EquipmentPort;

public class BookingService {
    public int book(String kitCode, int qty) {
        // Clean: talks to equipment only through its root-package public port
        return EquipmentPort.reserveKit(kitCode, qty);
    }
}</code></pre>

<pre><code class="language-bash"># Run with JDK 21 (on your machine: java chay/swarch-0-4-lab/03-JavaLab0BoundaryCheck.java)
java chay/swarch-0-4-lab/03-JavaLab0BoundaryCheck.java</code></pre>

<div class="out">[FAIL] Java 21 boundary audit: starter-java (violations=1)
  - com/labflow/booking/BookingService.java -&gt; illegal import of com.labflow.equipment.internal.StockTable (must import root package com.labflow.equipment.*)
[PASS] Java 21 boundary audit: solution-java (violations=0)</div>

<p>In a full Maven/Gradle Spring Boot 3.4+ project, you do not need to maintain a custom regex scanner: <strong>Spring Modulith</strong> automatically treats every sub-package under <code>com.labflow.&lt;module&gt;.*</code> as encapsulated unless annotated with <code>@NamedInterface</code>, and <strong>ArchUnit</strong> enforces domain purity directly inside JUnit 5 (this snippet is illustrative and does not execute in the course sandbox because Maven/Spring dependencies are not installed here; the equivalent boundary verification ran live in the JDK 21 and Node.js demos above):</p>

<pre><code class="language-java">// Illustrative JUnit 5 test for a Spring Boot project (ArchUnit + Spring Modulith)
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

@AnalyzeClasses(packages = "com.labflow")
class Lab0ArchitectureBaselineTest {

    @ArchTest
    static final ArchRule domainMustNotDependOnJpaOrWeb =
        noClasses().that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAnyPackage(
                "jakarta.persistence..", "org.springframework.web..");

    @Test
    void verifySpringModulithBoundaries() {
        ApplicationModules modules = ApplicationModules.of(LabFlowApplication.class);
        modules.verify(); // Fails build if booking imports equipment.internal.*
    }
}</code></pre>

<h3>6. 🛠 Milestone 0: Package the architecture baseline for your own capstone topic</h3>
<p>Now shift from the practice repo to <strong>your own course-long project</strong> — the topic you registered in Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a>. Milestone 0 creates the permanent foundation inside your Git repository so that every upcoming chapter (Ch. 1 characteristics, Ch. 2 C4/ADR, Ch. 5 Hexagonal, Ch. 6–7 DDD, Ch. 9 Saga/Outbox, Ch. 11 ATAM) simply adds to one living portfolio rather than starting from scratch.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Topic Charter (<code>README.md</code>)</span><span class="lz-v">Registered topic name, 1-paragraph business goal, 3 core actors, and 3 initial modules.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Safe Local Sandbox</span><span class="lz-v"><code>docker-compose.yml</code> (127.0.0.1 + <code>mem_limit</code>) &amp; <code>.env.example</code> (<code>SANDBOX_MODE=true</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Living C4 Model</span><span class="lz-v"><code>docs/c4/workspace.dsl</code> declaring System Context, Containers, and your 3 starter Components.</span></div>
  <div class="lz-layer"><span class="lz-k">4. ADR Foundation</span><span class="lz-v"><code>docs/adr/0001-*.md</code> (initial architectural style &amp; boundary choice with explicit trade-offs).</span></div>
  <div class="lz-layer"><span class="lz-k">5. EventStorming + Baseline Gate</span><span class="lz-v"><code>docs/eventstorming/flow-01.json</code> (past-tense events + owned Hotspots) and a green <code>node --test</code> gate.</span></div>
</div>

<p><strong>What Milestone 0 means for each suggested capstone topic:</strong></p>

<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>3 initial modules in <code>src/modules/</code> &amp; C4</th><th>Key invariant &amp; Hotspot for Milestone 0</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Default)</strong></td><td><code>booking</code>, <code>equipment</code>, <code>notification</code></td><td>Invariant: max 2 active bookings per student &amp; <code>1–3</code> kits/request. Hotspot: damaged sensor probe fee policy.</td></tr>
    <tr><td><strong>2. CT-Ticket (Event Ticketing)</strong></td><td><code>ticketing</code>, <code>inventory</code>, <code>payment</code></td><td>Invariant: seat hold cannot exceed quota or have negative ticket count. Hotspot: expired hold release timing during flash sale.</td></tr>
    <tr><td><strong>3. MediQueue (Clinic Booking)</strong></td><td><code>scheduling</code>, <code>patient_record</code>, <code>reminder</code></td><td>Invariant: one doctor cannot hold overlapping slots; patient PII stays inside <code>patient_record</code>. Hotspot: late cancellation cutoff.</td></tr>
    <tr><td><strong>4. FreshRoute (Cold-Chain Delivery)</strong></td><td><code>order</code>, <code>cold_storage</code>, <code>telemetry</code></td><td>Invariant: reserved crate weight cannot exceed truck cold-box capacity. Hotspot: threshold for temperature-breach refund.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (1-on-1 Tutoring)</strong></td><td><code>matching</code>, <code>escrow_ledger</code>, <code>notification</code></td><td>Invariant: session booking requires non-overlapping tutor slot &amp; positive credit balance. Hotspot: student no-show payout split.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Pick 3 cohesive domain modules (not <code>controllers</code>/<code>models</code>/<code>utils</code>)</td><td>Define 1 domain invariant that an attacker could abuse via negative/duplicate payloads + 1 business Hotspot with an owner.</td></tr>
  </tbody>
</table>

<p><strong>Ready-to-copy sample <code>ADR-0006</code> (with explicit trade-offs):</strong> Notice how an architect never pretends a guardrail is free. Copy this structure into your own Milestone 0 repository and adapt the context to your chosen topic:</p>

<pre><code class="language-text"># ADR-0006: Enforce Six Automated Architecture Baseline Gates Before Sprint 1

## Status
Accepted

## Context
Chapter 0 established C4 DSL, ADR history, modular boundaries, public event contracts,
EventStorming manifests, and local Docker sandboxes. Without an automated check,
diagrams drift from code and unsafe defaults (0.0.0.0 ports, prod buckets) leak into dev.

## Decision
Run a zero-dependency Node.js fitness script (plus a Java 21 package check on Spring Boot
tracks) on every pull request verifying: (G1) sandbox safety, (G2) C4-to-code parity,
(G3) ADR lifecycle integrity, (G4) module/domain purity, (G5) event contract hygiene,
and (G6) EventStorming manifest validity.

## Consequences
- Gained: Structural drift, leaked PII columns, and cross-module shortcuts fail locally in
  ~100 ms instead of surfacing during Week 10 integration or production deploys.
- Paid (Trade-off): Engineers must update workspace.dsl and ADR status in the same PR as
  new modules — a small ceremony cost.
- When NOT to use: Throwaway 24-hour spikes or single-file admin scripts where the code
  will be discarded rather than evolved across sprints.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copy-pasting LabFlow names blindly or over-polishing Sprint 0 for two weeks.</strong> Two opposite mistakes ruin Milestone 0. First, learners who picked MediQueue or CT-Ticket sometimes leave <code>equipment</code> and <code>LabSlotBooked</code> inside their repo — your capstone loses all credibility in a thesis defense or interview. Second, some learners spend ten days tweaking diagram colors and adding 15 modules before running a single test. Keep Milestone 0 lean: 3 real modules, 1 working invariant, 1 green test suite, completed in one focused evening.</p></div>

<div class="callout ok">
  <p><strong>🎯 Milestone 0 — Done when &amp; Submission checklist:</strong></p>
  <ul>
    <li>Your capstone Git repository has a clean <code>milestone-0</code> commit or Git tag containing <code>README.md</code>, safe <code>docker-compose.yml</code> + <code>.env.example</code>, <code>docs/c4/workspace.dsl</code>, <code>docs/adr/0001-*.md</code>, <code>docs/eventstorming/flow-01.json</code>, and your 3 starter modules.</li>
    <li>Running <code>01-audit-starter.ts</code> (with Gate 5's <code>forbiddenFields</code> tailored to your domain's PII/internal columns; Gate 2 already scans <code>src/modules/</code> and Gate 6 scans all <code>docs/eventstorming/*.json</code> files dynamically) prints <code>6/6 gates passed</code> (0 violations), and your domain invariant test rejects at least one invalid/malicious payload.</li>
    <li><strong>Submit:</strong> repository URL + commit/tag <code>milestone-0</code> + terminal screenshot showing <code>6/6 gates passed</code>.</li>
  </ul>
</div>

<h3>7. 🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — Circular module dependency detector:</strong> Extend <code>01-audit-starter.ts</code> with a directed dependency graph across <code>src/modules/*</code> (DFS cycle check) so <code>booking -&gt; equipment -&gt; booking</code> fails Gate 4 immediately, even if both imports go through <code>public-api.ts</code>.</li>
  <li><strong>Challenge B — Wire the gate into GitHub Actions CI:</strong> Add a <code>.github/workflows/arch-baseline.yml</code> workflow (see <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>) that runs <code>node --test</code> on every pull request so broken boundaries cannot merge to <code>main</code>.</li>
  <li><strong>Challenge C — Add a fourth module cleanly:</strong> Introduce an <code>iot_telemetry</code> module into your LabFlow copy, watch Gate 2 turn RED immediately because <code>workspace.dsl</code> lacks it, then bring the whole pipeline back to 6/6 GREEN in a single atomic commit.</li>
</ul>

<h3>8. How teams do this at work &amp; what interviewers ask</h3>
<p><strong>At work (Walking Skeleton &amp; Architecture Readiness Review):</strong> Strong engineering teams call Milestone 0 a <strong>Walking Skeleton</strong> — the thinnest end-to-end slice of a system that compiles, runs locally in a safe sandbox, enforces module boundaries, and passes CI on Day 1. In outsourcing projects (like FPT Software ODC engagements), Tech Leads often run a 60-minute <strong>Architecture Readiness Review (ARR)</strong> at the end of Sprint 0 to verify environment isolation, secret handling, C4 alignment, and CI quality gates before 8–10 developers start parallel feature branches.</p>

<p><strong>What interviewers will ask (3 seniority levels):</strong></p>
<ol>
  <li><strong>Intern / OJT level:</strong> <em>"Why bother writing automated boundary tests in Sprint 0 when the repo only has three small modules?"</em>
    <br><strong>Sample answer:</strong> "Boundaries are cheapest to establish when the codebase is small. A 50-line fitness test runs in ~100 milliseconds and stops cross-module shortcuts and leaked DB imports before 20 features pile on top."
    <br><strong>Follow-up "why":</strong> "What happens if the test slows down a hotfix?" — Explain why structural import checks run fast and catch real coupling rather than nitpicking code style.
    <br><strong>Common mistake:</strong> Answering "because Clean Architecture says so" without mentioning blast radius, onboarding speed, or regression cost.</li>
  <li><strong>Junior / 1–2 years:</strong> <em>"A teammate says we can just delete ADR-0001 because we replaced it with ADR-0002. How do you respond?"</em>
    <br><strong>Sample answer:</strong> "Keep ADR-0001 and mark its status as <code>Superseded by ADR-0002</code>. Six months later, a new engineer will wonder why we did not pick the simpler option — preserving the superseded ADR prevents the team from repeating old debates."
    <br><strong>Follow-up "why":</strong> "When should an ADR NOT be written?" — Only record decisions that are costly to reverse (boundaries, persistence, messaging), not minor variable naming or CSS tweaks.
    <br><strong>Common mistake:</strong> Treating ADRs like mutable wiki pages that get overwritten and lose decision history.</li>
  <li><strong>Mid / Senior (3+ years):</strong> <em>"Your team inherits a messy hackathon repo with zero boundaries and a hard release deadline in six weeks. Do you rewrite everything from scratch in Sprint 0?"</em>
    <br><strong>Sample answer:</strong> "No. A full rewrite stalls feature delivery. I first add safety guardrails (sandbox isolation, CI boundary checks on <em>new</em> modules, versioned event contracts) and isolate the highest-risk core invariant first, then strangle legacy shortcuts incrementally."
    <br><strong>Follow-up "why":</strong> "How do you convince a PM to spend 2 days on Sprint 0 gates?" — Translate technical gates into business risk: preventing production data pollution, 502 outages, and multi-day merge conflicts right before demo week.
    <br><strong>Common mistake:</strong> Proposing a 3-week "architecture freeze" with zero business value shipped.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your fixes against the clean reference inside <code>chay/swarch-0-4-lab/solution/</code>. Below are the three core refactors — first, the pure domain aggregate (<code>booking-aggregate.ts</code>), which stays deterministic by receiving <code>occurredAt</code> from the caller instead of calling the system clock or hardcoding a fixed timestamp:</p>

<pre><code class="language-typescript">// File: chay/swarch-0-4-lab/solution/src/modules/booking/domain/booking-aggregate.ts
import type { LabSlotBookedEvent } from '../events.ts';

export type BookingInput = {
  bookingId: string;
  eventId: string;
  studentActiveCount: number;
  roomCode: string;
  kitCode: string;
  quantity: number;
  occurredAt?: string;
};

// Pure domain aggregate: ZERO infrastructure or system-clock calls; protects LabFlow invariants
export function createBookingDecision(
  input: BookingInput &amp; { occurredAt: string },
): LabSlotBookedEvent {
  if (!input.roomCode.trim()) {
    throw new Error('INVARIANT_EMPTY_ROOM: roomCode must not be blank');
  }
  if (!Number.isInteger(input.quantity) || input.quantity &lt; 1 || input.quantity &gt; 3) {
    throw new Error('INVARIANT_INVALID_QTY: quantity must be an integer between 1 and 3');
  }
  if (input.studentActiveCount &gt;= 2) {
    throw new Error('INVARIANT_MAX_BOOKINGS: student already holds 2 active lab bookings');
  }

  return {
    schemaVersion: '1.0',
    eventId: input.eventId,
    occurredAt: input.occurredAt,
    bookingId: input.bookingId,
    roomCode: input.roomCode.trim(),
    kitCode: input.kitCode.trim(),
    quantity: input.quantity,
  };
}</code></pre>

<p>Second, the Application Service (<code>booking/application/book-slot.ts</code>) and module entry point (<code>booking/public-api.ts</code>), which supply the real timestamp at the application boundary and coordinate cross-module calls solely through <code>equipment/public-api.ts</code> without polluting <code>domain/</code>:</p>

<pre><code class="language-typescript">// File: chay/swarch-0-4-lab/solution/src/modules/booking/application/book-slot.ts
import { createBookingDecision, type BookingInput } from '../domain/booking-aggregate.ts';
import { reserveEquipmentKit } from '../../equipment/public-api.ts';
import type { LabSlotBookedEvent } from '../events.ts';

export function bookLabSlot(input: BookingInput): {
  event: LabSlotBookedEvent;
  remainingKits: number;
} {
  // 1. Supply wall-clock timestamp at the application boundary so domain stays deterministic
  const event = createBookingDecision({
    ...input,
    occurredAt: input.occurredAt ?? new Date().toISOString(),
  });
  // 2. Talk to equipment ONLY via its public-api.ts port
  const reserved = reserveEquipmentKit(event.kitCode, event.quantity);
  if (!reserved.ok) {
    throw new Error(&#96;EQUIPMENT_&#36;{reserved.reason}: remaining=&#36;{reserved.remaining}&#96;);
  }
  return { event, remainingKits: reserved.remaining };
}</code></pre>

<pre><code class="language-typescript">// File: chay/swarch-0-4-lab/solution/src/modules/booking/public-api.ts
export type { LabSlotBookedEvent } from './events.ts';
export { bookLabSlot } from './application/book-slot.ts';</code></pre>

<p>Third, the idempotent SQLite Inbox consumer inside <code>solution/src/modules/notification/public-api.ts</code> importing strictly from <code>../booking/public-api.ts</code>:</p>

<pre><code class="language-typescript">// File: chay/swarch-0-4-lab/solution/src/modules/notification/public-api.ts
import { DatabaseSync } from 'node:sqlite';
import type { LabSlotBookedEvent } from '../booking/public-api.ts';

// Idempotent Inbox consumer backed by SQLite PRIMARY KEY on event_id
export function createNotificationInbox() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE processed_events (event_id TEXT PRIMARY KEY, booking_id TEXT NOT NULL)');
  let deliveredCount = 0;

  return {
    handle(ev: LabSlotBookedEvent): { status: 'DELIVERED' | 'DUPLICATE_SKIPPED'; deliveredCount: number } {
      const res = db
        .prepare('INSERT OR IGNORE INTO processed_events (event_id, booking_id) VALUES (?, ?)')
        .run(ev.eventId, ev.bookingId);
      if (res.changes === 0) {
        return { status: 'DUPLICATE_SKIPPED', deliveredCount };
      }
      deliveredCount++;
      return { status: 'DELIVERED', deliveredCount };
    },
    close() {
      db.close();
    },
  };
}</code></pre>

<p>Now run both the CLI auditor against <code>solution</code> and the full <code>node:test</code> verification suite (measured on the authoring machine: macOS arm64, Node v26.8.1 — your timings will vary slightly):</p>

<pre><code class="language-bash"># 1. Audit the repaired baseline
node chay/swarch-0-4-lab/01-audit-starter.ts solution

# 2. Run the full 4-test verification suite (pass LAB_TARGET=my-fix to verify your own folder)
node --test chay/swarch-0-4-lab/02-lab0-verify.test.ts</code></pre>

<div class="out">=== LabFlow Sprint 0 Architecture Audit [solution] ===
[PASS] G1_SANDBOX_SAFETY
[PASS] G2_C4_DSL_PARITY
[PASS] G3_ADR_LIFECYCLE
[PASS] G4_MODULE_AND_DOMAIN_BOUNDARY
[PASS] G5_EVENT_CONTRACT_HYGIENE
[PASS] G6_EVENTSTORMING_LINT
Summary: 6/6 gates passed</div>

<div class="out">✔ starter/ reproduces all 6 planted architectural defects (3.263458ms)
✔ solution/ passes all 6 architecture baseline gates and includes ADR-0006 (1.731125ms)
✔ solution/ domain aggregate blocks attacker payloads and enforces invariants (3.948125ms)
✔ solution/ booking flow emits versioned event and notification Inbox deduplicates replay (1.045541ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 108.213292</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/swarch-0-4-lab/01-audit-starter.ts starter</code> and read all 6 failing gates carefully.</li>
    <li>Copy <code>chay/swarch-0-4-lab/starter/</code> to a working folder (for example <code>chay/swarch-0-4-lab/my-fix/</code>) and repair Gates G1 through G6 one by one without modifying <code>01-audit-starter.ts</code>, running <code>node chay/swarch-0-4-lab/01-audit-starter.ts my-fix</code> after each fix.</li>
    <li>Run <code>LAB_TARGET=my-fix node --test chay/swarch-0-4-lab/02-lab0-verify.test.ts</code> (to verify all 6 gates, <code>ADR-0006</code>, domain invariants, and the SQLite Inbox directly against your <code>my-fix/</code> folder) and <code>java chay/swarch-0-4-lab/03-JavaLab0BoundaryCheck.java</code> to confirm both the Node.js and Java 21 checks pass.</li>
    <li>Initialize your own Milestone 0 capstone repo (for your registered topic from Lesson 0.8), update the forbidden PII/internal field list (<code>forbiddenFields</code> in Gate 5 of <code>01-audit-starter.ts</code>) to match your chosen domain (Gate 2 already scans <code>src/modules/</code> and Gate 6 scans all <code>docs/eventstorming/*.json</code> files dynamically), and tag your commit <code>milestone-0</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-audit-starter.ts</code> prints <code>Summary: 6/6 gates passed</code> on your <code>my-fix/</code> folder, <code>LAB_TARGET=my-fix node --test chay/swarch-0-4-lab/02-lab0-verify.test.ts</code> reports <code>pass 4 / fail 0</code>, and your Milestone 0 capstone repo has all five baseline artifacts committed with a passing audit run.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Architecture Baseline</span><span class="v">The verified starting state of boundaries, diagrams, ADRs, and safety defaults established before Sprint 1 feature work begins.</span></div>
  <div class="kv"><span class="k">Walking Skeleton</span><span class="v">The thinnest end-to-end runnable slice of an application that proves build, sandbox, module boundaries, and CI gates work together from Day 1.</span></div>
  <div class="kv"><span class="k">Architecture Drift</span><span class="v">Silent divergence between documented diagrams/ADRs and actual source code when no automated check keeps them in sync.</span></div>
  <div class="kv"><span class="k">Fitness Gate</span><span class="v">An automated check in local runs or CI that fails the build immediately when an architectural rule is violated.</span></div>
  <div class="kv"><span class="k">Invariant Enforcement</span><span class="v">Protecting critical business rules inside a pure domain aggregate so no endpoint or caller can store invalid or tampered state.</span></div>
  <div class="kv"><span class="k">Sandbox Isolation</span><span class="v">Keeping local development and tests bound to loopback ports and fake storage/mail transports so production data is never polluted.</span></div>
  <div class="kv"><span class="k">Architecture Readiness Review (ARR)</span><span class="v">A focused pre-Sprint-1 checkpoint verifying that environments, boundaries, ADRs, and CI guardrails are ready for parallel team development.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A messy Sprint 0 baseline multiplies bugs across every feature branch; a 6-gate automated audit turns structural expectations into a ~100 ms repeatable check.</li>
  <li>Sandbox safety (<code>127.0.0.1</code>, <code>mem_limit</code>, <code>SANDBOX_MODE=true</code>) prevents real production pollution and LAN database exposure before a single feature ships.</li>
  <li>Keeping C4 DSL, append-only ADR chains (<code>Superseded by</code>), and EventStorming manifests inside Git and linted by code stops documentation drift permanently.</li>
  <li>Pure domain aggregates protect business invariants against tampered inputs, while <code>public-api.ts</code> ports (and Java root packages / Spring Modulith) block cross-module internal shortcuts.</li>
  <li>Public events need an explicit <code>schemaVersion</code>, zero leaked internal/PII columns, and an idempotent Inbox consumer to survive retries and replays.</li>
  <li>Next up: test your Section 0 mastery in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-5-quiz">0.5 — Section 0 Quiz (8 questions)</a>, then dive into <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1 — What counts as architecture</a> (and check your path on <a href="/roadmap/software-architect">/roadmap/software-architect</a> and <a href="/roadmap/backend">/roadmap/backend</a>).</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (Simon Brown)</span><span class="lc-sub">Official guide to System Context, Container, Component, and Code zoom levels used in Gate 2 and Milestone 0.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Structurizr DSL Documentation</span><span class="lc-sub">Official reference for modeling C4 diagrams as code in workspace.dsl right beside your source tree.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Templates, lifecycle states (Accepted, Superseded), and tooling guidelines applied in Gate 3 and ADR-0006.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Unit Tests for Java</span><span class="lc-sub">Official docs for enforcing domain purity and package dependency rules automatically inside JUnit 5.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith</span><span class="lc-sub">Official Spring project for verifying modular monolith boundaries and generating module documentation in Java 21.</span></span>
</a>
<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming (Alberto Brandolini)</span><span class="lc-sub">Official reference for past-tense domain events, policies, and Hotspot tracking validated in Gate 6.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox Pattern (Chris Richardson)</span><span class="lc-sub">Authoritative pattern reference pairing with our clean versioned event contract and idempotent Inbox in Gate 5.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.4 · Lab chương 0 &amp; Mốc dự án 0</span>
<h2>Kiểm toán, sửa ranh giới và đóng gói nền móng kiến trúc trước Sprint 1</h2>
<p class="lead">Đọc lý thuyết kiến trúc sẽ trôi tuột rất nhanh nếu bạn chưa tự tay chữa một repo lộn xộn. Trong bài lab này, bạn tiếp quản một bản dựng hackathon của <strong>LabFlow AI</strong> đang dính sáu lỗi kiến trúc thật phủ trọn mọi bài học của Chương 0 — an toàn hộp cát, lệch sơ đồ C4 với code, đứt vòng đời ADR, chọc thẳng vào nội bộ module khác, hợp đồng sự kiện rò dữ liệu nhạy cảm và bảng EventStorming sai chuẩn — đưa toàn bộ sáu cổng kiểm tự động từ ĐỎ sang XANH bằng Node.js (kèm bản đối ứng Java 21 / Spring Boot), rồi đóng gói <strong>Mốc dự án 0</strong> cho chính đề tài xuyên suốt của bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-cs1-on">SWD392 CS.1 (Ôn tập UML, C4 &amp; ADR)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2 (Ghi ADR đầu tiên)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-17">PostgreSQL Mốc 17 (ADR chọn CSDL)</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Dự án một mình 5 vai 5.2 (Ranh giới Modular Monolith)</a>. Lab này không nhắc lại phần cơ bản đó.</p></div>

<p>Thay vào đó, bài lab gộp cả năm bài của Chương 0 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">0.9</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">0.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">0.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">0.3</a>) thành một phiếu việc Sprint 0 như đi làm thật, đồng thời mở móng cho dự án xuyên suốt khoá.</p>

<h3>1. Bối cảnh công việc &amp; Đề bài (6 lỗi kiến trúc cần cứu trước Sprint 1)</h3>
<p><strong>Liên tưởng đời thường:</strong> Trước khi chủ xưởng cơ khí khiêng dàn máy cắt đắt tiền vào nhà xưởng mới thuê, kỹ sư luôn làm một <em>biên bản nghiệm thu mặt bằng</em> (architecture baseline audit — kiểm toán nền móng kiến trúc). Bạn kiểm xem tủ điện có tách an toàn khỏi lưới tổng không, bản vẽ mặt bằng có khớp với các bức tường thực tế không, cửa kho dụng cụ có ổ khoá thật hay chỉ dán tờ giấy "cấm vào", và sổ bàn giao có ghi rõ vì sao một bức tường từng bị dời không. Bỏ qua 30 phút nghiệm thu đó, bạn sẽ chỉ phát hiện chập điện khi máy đã bắt vít cứng xuống nền.</p>
<p><strong>Phiếu việc của bạn (Sprint 0 — Architecture Baseline Audit):</strong> Hãy hình dung bạn đang bước vào tuần 1 đồ án nhóm SWP391/SEP490 tại FPTU hoặc tuần đầu OJT ở FPT Software. Một nhóm khác vừa dựng nhanh bản prototype 48 giờ của <strong>LabFlow AI</strong> (đặt phòng lab, mượn bộ thiết bị cảm biến và gửi thông báo đặt phòng) tại <code>chay/swarch-0-4-lab/starter/</code>. Trước khi 4 lập trình viên bắt tay chia nhánh code Sprint 1, Tech Lead giao bạn một việc rõ ràng: chạy bộ kiểm toán 6 cổng nền móng kiến trúc, sửa sạch toàn bộ 6 lỗi cấu trúc mà không làm gãy nghiệp vụ, viết thêm <code>ADR-0006</code> ghi nhận bộ chốt kiểm này và xác minh luôn bản kiểm ranh giới package bên Java 21.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1 (Bài 0.3)</span><span class="lz-t">An toàn hộp cát &amp; env</span><span class="lz-d">Trói Postgres/Redis cục bộ vào <code>127.0.0.1</code>, giới hạn RAM bằng <code>mem_limit</code>, mặc định <code>SANDBOX_MODE=true</code>, xoá tên bucket prod / SMTP thật.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2 (Bài 0.9 &amp; 0.3)</span><span class="lz-t">Khớp C4 DSL với code</span><span class="lz-d">Giữ danh sách component trong <code>docs/c4/workspace.dsl</code> khớp 1-đối-1 với thư mục thật dưới <code>src/modules/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3 (Bài 0.8 &amp; 0.3)</span><span class="lz-t">Vòng đời ADR</span><span class="lz-d">Đủ 4 mục Status, Context, Decision, Consequences; giữ chuỗi <code>Supersedes</code> ↔ <code>Superseded by</code> nhất quán, không xoá lịch sử.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4 (Bài 0.8 &amp; 0.1)</span><span class="lz-t">Ranh giới &amp; lõi miền sạch</span><span class="lz-d">Cấm <code>domain/</code> import <code>node:sqlite</code>/ORM, mọi lời gọi xuyên module phải đi qua <code>public-api.ts</code>, bảo vệ bất biến trong aggregate.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 5 (Bài 0.2)</span><span class="lz-t">Hợp đồng sự kiện &amp; Inbox</span><span class="lz-d">Bắt buộc có <code>schemaVersion</code> trên sự kiện công khai, cắt cột nội bộ/PII rò rỉ và chống xử lý trùng bằng bảng Inbox.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 6 (Bài 0.3)</span><span class="lz-t">Soát bảng EventStorming</span><span class="lz-d">Đổi tên sự kiện dạng động từ mệnh lệnh sang thì quá khứ và gán rõ người phụ trách cho mọi thẻ Hotspot đỏ.</span></div>
</div>

<p><strong>Nếu… thì sao?</strong> <em>Nếu</em> cả nhóm bỏ qua Sprint 0 và lao thẳng vào chia task Sprint 1? Chỉ hai tuần sau, một bạn làm API cho app di động gọi tắt thẳng vào <code>equipment/internal/stock-table.ts</code>, bỏ qua luật kiểm số lượng thiết bị; một bạn chạy test trên máy nhà làm bắn rác lên bucket lưu trữ production vì <code>.env.example</code> trỏ sẵn vào <code>labflow-prod-uploads</code>; và module báo cáo bám luôn vào cột PII rò ra từ <code>LabSlotBookedEvent</code>. Đến tuần 10 trước ngày bảo vệ, sửa ba lỗ hổng đó tốn công gấp nhiều lần việc chốt ngay từ Sprint 0.</p>

<div class="note-ct"><p><strong>Nhắc lại bài học thật từ cuongthai.com:</strong> Cả sáu cổng kiểm trong bài lab này đều bước ra từ sự cố đời thật. Ngày <strong>10/10/2026</strong>, chạy dev/test bằng khoá Cloudflare R2 thật đã để lại 98 tệp rác trên bucket production và gửi email báo cáo thật tới địa chỉ giả — chỉ chấm dứt khi bật cơ chế hộp cát tự động ngoài production. Ngày <strong>02/07/2026</strong> và <strong>18/08/2026</strong>, những bản dựng "build xanh" vẫn làm hỏng production (thiếu route <code>/api/v1/gifs</code> trả 404; dựng nhầm ảnh Alpine/musl cho Prisma glibc gây 502 khoảng bảy phút), chứng minh rằng chốt kiểm tự động trước khi đẩy mới là thứ cứu bạn chứ không phải nhìn bằng mắt.</p></div>

<p><strong>Góc kẻ xấu &amp; rủi ro bảo mật (vì sao 6 cổng này đồng thời là lá chắn an toàn):</strong></p>
<ul>
  <li><strong>Mở cổng <code>0.0.0.0</code> và nhúng cấu hình thật (Cổng 1):</strong> Ghi <code>5432:5432</code> mà không khoá <code>127.0.0.1:</code> sẽ mở thẳng cổng PostgreSQL ra toàn mạng Wi-Fi trường hoặc quán cà phê; bất kỳ máy nào cùng LAN đều có thể thử đăng nhập DB dev của bạn.</li>
  <li><strong>Vượt cửa aggregate &amp; cổng công khai (Cổng 4):</strong> Trong <code>starter/src/modules/booking/domain/booking-service.ts</code>, lời gọi tắt <code>unsafeDecrementRow(kitCode, -3)</code> cho phép kẻ xấu gửi <code>quantity: -3</code> để <em>tăng khống</em> tồn kho thiết bị thay vì trừ kho — lỗi sửa logic nghiệp vụ (business-logic tampering) cực hay gặp.</li>
  <li><strong>Rò dữ liệu cá nhân (PII) &amp; tấn công phát lại (Cổng 5):</strong> Đẩy nguyên <code>student_phone_raw</code> và <code>internal_audit_note</code> vào sự kiện công khai khiến mọi dịch vụ đăng ký sau này đều đọc được số điện thoại sinh viên. Tệ hơn, không có bảng Inbox chống trùng (idempotency — tính luỹ đẳng) thì mạng gửi lại hoặc kẻ xấu phát lại cùng <code>eventId</code> sẽ làm hệ thống bắn thông báo lặp vô hạn.</li>
</ul>

<p><strong>Yêu cầu đánh số (6 hạng mục bạn cần sửa cho phần Lab):</strong></p>
<ol>
  <li><strong>Sửa Cổng 1 (An toàn hộp cát):</strong> Chỉnh <code>docker-compose.yml</code> trói PostgreSQL và Redis về <code>127.0.0.1</code> (dùng cổng thuộc dải <code>18750–18799</code>), thêm <code>mem_limit</code>; sửa <code>.env.example</code> thành <code>SANDBOX_MODE=true</code> và chỉ dùng tên bucket/mail cục bộ dạng sandbox.</li>
  <li><strong>Sửa Cổng 2 (Khớp C4 với code):</strong> Bổ sung đủ ba module thật (<code>booking</code>, <code>equipment</code>, <code>notification</code>) vào <code>coreApi</code> trong <code>docs/c4/workspace.dsl</code> để khớp 1-đối-1 với <code>src/modules/</code>.</li>
  <li><strong>Sửa Cổng 3 (Vòng đời ADR):</strong> Thêm mục <code>## Consequences</code> còn thiếu cho <code>docs/adr/0002-lab-toolchain.md</code>, cập nhật trạng thái của <code>0001-initial-stack.md</code> thành <code>Superseded by ADR-0002</code> (tuyệt đối không xoá tệp cũ), và viết mới <code>docs/adr/0006-baseline-architecture-gate.md</code> ghi rõ vì sao đội áp dụng 6 cổng kiểm này.</li>
  <li><strong>Sửa Cổng 4 (Ranh giới module &amp; bất biến lõi miền):</strong> Bỏ <code>node:sqlite</code> và dòng import chui <code>../../equipment/internal/stock-table.ts</code> khỏi <code>booking/domain/</code>; tách điều phối ra <code>booking/application/book-slot.ts</code> chỉ gọi <code>equipment/public-api.ts</code>; mở <code>booking/public-api.ts</code> để <code>notification</code> không import thẳng <code>booking/events.ts</code>; và chặn chặt các bất biến (<code>1 &lt;= quantity &lt;= 3</code>, mã phòng không rỗng, <code>studentActiveCount &lt; 2</code>).</li>
  <li><strong>Sửa Cổng 5 (Hợp đồng sự kiện &amp; Inbox chống trùng):</strong> Thêm <code>schemaVersion: '1.0'</code> vào <code>LabSlotBookedEvent</code>, xoá hai cột rò <code>internal_audit_note</code> và <code>student_phone_raw</code>, đồng thời gắn bảng Inbox SQLite (<code>event_id PRIMARY KEY</code>) vào <code>notification/public-api.ts</code> để phát lại cùng sự kiện trả về <code>DUPLICATE_SKIPPED</code>.</li>
  <li><strong>Sửa Cổng 6 (EventStorming &amp; đối ứng Java 21):</strong> Đổi nhãn sự kiện <code>E2</code> từ <code>ReserveKit</code> sang thì quá khứ <code>EquipmentReserved</code>, gán người phụ trách cụ thể cho Hotspot <code>H1</code> trong <code>docs/eventstorming/booking-flow.json</code>, và kiểm chứng bản sửa ranh giới package Java 21 giữa <code>starter-java/</code> và <code>solution-java/</code>.</li>
</ol>

<h3>2. Mã khởi đầu lỗi (chạy thật để thấy 6 cổng báo ĐỎ)</h3>
<p>Trước khi sửa bất kỳ dòng code nào, hãy nhìn toàn cảnh cây thư mục tại <code>chay/swarch-0-4-lab/</code>. Việc đặt song song <code>starter/</code> (bản lỗi) và <code>solution/</code> (bản tham khảo) giúp bạn tự mắt thấy đủ 6 lỗi báo đỏ, tự sửa trên bản sao của <code>starter/</code> rồi mới đối chiếu lời giải.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/starter/</code></div><div class="lz-nsub">Repo hackathon lỗi chứa sẵn đủ 6 lỗi kiến trúc (Compose, C4 DSL, ADR, ranh giới module, hợp đồng sự kiện, EventStorming).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/01-audit-starter.ts</code></div><div class="lz-nsub">Script kiểm toán Node.js không cần cài thêm gói, chạy 6 cổng G1–G6 trên bất kỳ thư mục mục tiêu nào (<code>starter</code> hoặc <code>solution</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/solution/</code></div><div class="lz-nsub">Bản nền móng tham khảo đã sửa sạch 6/6 cổng, chặn dữ liệu phá bất biến ở lõi miền và chống xử lý trùng bằng SQLite Inbox.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/02-lab0-verify.test.ts</code></div><div class="lz-nsub">Bộ kiểm thử tự động bằng <code>node:test</code> kiểm 6 cổng cấu trúc, <code>ADR-0006</code> và hành vi chạy thật của aggregate/Inbox trên thư mục <code>LAB_TARGET</code> (mặc định <code>solution</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-0-4-lab/03-JavaLab0BoundaryCheck.java</code></div><div class="lz-nsub">Chương trình JDK 21 tệp đơn kiểm <code>starter-java/</code> (bắt lỗi import chui <code>equipment.internal</code>) so với <code>solution-java/</code> (qua cổng package gốc).</div></div></div>
</div>

<p>Lưu ý phiên bản Node: máy soạn chạy <strong>Node v26.8.1</strong> (macOS arm64), chạy thẳng tệp <code>.ts</code> với cú pháp kiểu xoá được. Trên máy bạn dùng Node 22 LTS, lệnh <code>node file.ts</code> chạy mặc định từ Node 22.18+ / 23.6+ (bản 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>), còn <code>node:sqlite</code> không cần cờ từ Node 22.13+ / 23.4+. Hãy chạy kiểm toán trên <code>starter</code> ngay:</p>

<pre><code class="language-bash"># Chạy bộ kiểm toán 6 cổng lên bản khởi đầu lỗi
node chay/swarch-0-4-lab/01-audit-starter.ts starter</code></pre>

<div class="out">=== LabFlow Sprint 0 Architecture Audit [starter] ===
[FAIL] G1_SANDBOX_SAFETY
  - docker-compose.yml exposes non-loopback port "5432:5432" (must bind 127.0.0.1)
  - docker-compose.yml exposes non-loopback port "6379:6379" (must bind 127.0.0.1)
  - docker-compose.yml missing mem_limit cap (OOM risk on local/VPS)
  - .env.example must default SANDBOX_MODE=true
  - .env.example references production bucket or live mail transport
[FAIL] G2_C4_DSL_PARITY
  - Module "equipment" exists in src/modules/ but missing from docs/c4/workspace.dsl
  - Module "notification" exists in src/modules/ but missing from docs/c4/workspace.dsl
[FAIL] G3_ADR_LIFECYCLE
  - 0002-lab-toolchain.md missing required section "## Consequences"
  - ADR-0002 supersedes ADR-0001, but ADR-0001 Status is not marked "Superseded by ADR-0002"
[FAIL] G4_MODULE_AND_DOMAIN_BOUNDARY
  - modules/booking/domain/booking-service.ts: domain layer imports infrastructure "node:sqlite"
  - modules/booking/domain/booking-service.ts: cross-module import must target "equipment/public-api.ts", got "../../equipment/internal/stock-table.ts"
  - modules/notification/public-api.ts: cross-module import must target "booking/public-api.ts", got "../booking/events.ts"
[FAIL] G5_EVENT_CONTRACT_HYGIENE
  - src/modules/booking/events.ts: public event contract missing "schemaVersion" field
  - src/modules/booking/events.ts: leaks forbidden internal/PII column "internal_audit_note"
  - src/modules/booking/events.ts: leaks forbidden internal/PII column "student_phone_raw"
[FAIL] G6_EVENTSTORMING_LINT
  - booking-flow.json: Event E2 ("ReserveKit") is not named in past tense
  - booking-flow.json: Hotspot H1 ("How should we handle sensor kit damage fees?") has no assigned owner
Summary: 0/6 gates passed</div>

<p>Nhìn kỹ tệp lỗi <code>starter/src/modules/booking/domain/booking-service.ts</code> để thấy vì sao Cổng 4 lẫn góc bảo mật đều tuýt còi:</p>

<pre><code class="language-typescript">import { DatabaseSync } from 'node:sqlite';
import { unsafeDecrementRow } from '../../equipment/internal/stock-table.ts';
import type { LabSlotBookedEvent } from '../events.ts';

// Tệp lõi miền bị lỗi: import thẳng node:sqlite, chọc vượt equipment/public-api.ts
// và bỏ quên kiểm tra bất biến (cho phép số lượng âm hoặc vượt trần).
export function createBookingUnsafe(
  studentId: string,
  roomCode: string,
  kitCode: string,
  quantity: number,
): LabSlotBookedEvent {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE IF NOT EXISTS bookings (id TEXT, student_id TEXT, qty INTEGER)');
  const bookingId = &#96;BK-&#36;{Date.now()}&#96;;
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?)').run(bookingId, studentId, quantity);
  db.close();

  // Đi đường tắt chọc thẳng vào bảng nội bộ của module khác
  unsafeDecrementRow(kitCode, quantity);

  return {
    eventId: &#96;EV-&#36;{bookingId}&#96;,
    bookingId,
    roomCode,
    kitCode,
    quantity,
    internal_audit_note: 'bypassed-review',
    student_phone_raw: '0900000000',
  };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa nhiệt kế để tưởng hết sốt.</strong> Khi script fitness làm CI báo đỏ sát giờ nộp bài, người mới rất hay nảy ý định nới lỏng regex, thêm ngoại lệ bỏ qua file lỗi, hoặc xoá bớt dòng <code>assert</code> trong <code>01-audit-starter.ts</code> cho màu xanh hiện ra. Tuyệt đối không sửa luật kiểm toán để che lỗi thật. Nếu một luật thật sự quá chặt cho giai đoạn thử nghiệm, hãy viết ADR giải thích đánh đổi và thu hẹp phạm vi công khai — đừng bao giờ âm thầm tắt còi báo cháy.</p></div>

<h3>3. Gợi ý 3 bậc — mở từng bước khi bị kẹt</h3>
<p>Hãy tự sửa trên một bản sao của <code>starter/</code> trước. Chỉ đọc xuống bậc tiếp theo nếu bạn đã loay hoay quá 10 phút mà chưa ra hướng.</p>

<div class="callout warn">
<p><strong>Gợi ý bậc 1 — Hướng nghĩ (mỗi cổng gắn với bài nào của Chương 0):</strong></p>
<ul>
  <li><strong>G1 &amp; G6:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">0.3</a> — khoá cổng cục bộ về loopback, giới hạn RAM, bật mặc định hộp cát, đặt tên sự kiện ở thì quá khứ và gắn tên người sở hữu cho Hotspot.</li>
  <li><strong>G2 &amp; G3:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">0.9</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">0.3</a> — tên component trong C4 phải khớp thư mục module thật, và ADR chỉ được nối tiếp lịch sử (đánh dấu <code>Superseded</code>, không xoá tệp cũ).</li>
  <li><strong>G4:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">0.1</a> — tách quy tắc nghiệp vụ thuần (<code>domain/</code>) khỏi lớp điều phối (<code>application/</code>), và mọi import xuyên module phải đi đúng cửa <code>public-api.ts</code>.</li>
  <li><strong>G5:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">0.2</a> — xem sự kiện công khai như một API có phiên bản, cắt sạch cột ORM/PII và dựng bảng Inbox khoá chính <code>event_id</code> để chống xử lý trùng.</li>
</ul>
</div>

<div class="callout warn">
<p><strong>Gợi ý bậc 2 — Mẫu cấu trúc cần áp dụng:</strong></p>
<ul>
  <li>Trong <code>docker-compose.yml</code>, đổi <code>"5432:5432"</code> thành <code>"127.0.0.1:18754:5432"</code>, đổi <code>"6379:6379"</code> thành <code>"127.0.0.1:18755:6379"</code>, và thêm <code>mem_limit: 512m</code> / <code>256m</code>.</li>
  <li>Trong <code>docs/c4/workspace.dsl</code>, khai báo thêm hai dòng <code>component</code> bên trong <code>coreApi</code> mang tên <code>"equipment"</code> và <code>"notification"</code> cùng các mũi tên tương tác.</li>
  <li>Tạo tệp <code>src/modules/booking/public-api.ts</code> xuất lại <code>LabSlotBookedEvent</code> và <code>bookLabSlot</code>, để <code>notification/public-api.ts</code> import từ <code>../booking/public-api.ts</code> thay vì chọc vào <code>../booking/events.ts</code>.</li>
  <li>Trong <code>notification/public-api.ts</code>, tạo bảng <code>node:sqlite</code> trong bộ nhớ <code>processed_events (event_id TEXT PRIMARY KEY, booking_id TEXT NOT NULL)</code> và dùng <code>INSERT OR IGNORE</code>; nếu <code>res.changes === 0</code> thì bỏ qua không gửi trùng.</li>
</ul>
</div>

<div class="callout ok">
<p><strong>Gợi ý bậc 3 — Danh sách các chỉnh sửa gần lời giải:</strong></p>
<ol>
  <li><code>.env.example</code>: đặt <code>SANDBOX_MODE=true</code>, <code>STORAGE_BUCKET=labflow-local-sandbox</code> và <code>MAIL_TRANSPORT=sandbox-console</code>.</li>
  <li><code>docs/adr/0001-initial-stack.md</code>: sửa dòng trạng thái thành <code>Superseded by ADR-0002</code>. Ở <code>0002-lab-toolchain.md</code>, thêm <code>## Consequences</code> ghi đủ mặt được lẫn cái giá đánh đổi. Viết thêm <code>0006-baseline-architecture-gate.md</code>.</li>
  <li>Tách <code>booking/domain/booking-aggregate.ts</code> (hàm thuần ném lỗi <code>INVARIANT_EMPTY_ROOM</code>, <code>INVARIANT_INVALID_QTY</code>, <code>INVARIANT_MAX_BOOKINGS</code>) khỏi <code>booking/application/book-slot.ts</code> (gọi aggregate rồi gọi <code>../../equipment/public-api.ts</code>).</li>
  <li>Sửa <code>booking/events.ts</code> để thêm <code>schemaVersion: '1.0'</code> và <code>occurredAt: string</code>, xoá hẳn <code>internal_audit_note</code> và <code>student_phone_raw</code>.</li>
  <li>Trong <code>docs/eventstorming/booking-flow.json</code>, đổi nhãn <code>E2</code> thành <code>"EquipmentReserved"</code> và gán <code>H1.owner</code> là <code>"LabAdmin + TechLead"</code>.</li>
</ol>
</div>

<h3>4. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Hãy tự chấm pull request của chính mình thật nghiêm trước khi kéo xuống xem lời giải tham khảo — đây cũng là khung tiêu chí hay dùng trong buổi soát kiến trúc SEP490 và phiếu onboarding OJT.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Đạt tối đa</th><th>Đạt một phần</th><th>0 điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. An toàn hộp cát &amp; env (G1)</strong></td><td>1,5</td><td>Cổng khoá <code>127.0.0.1</code>, có <code>mem_limit</code>, <code>SANDBOX_MODE=true</code>, không còn tên prod/SMTP thật.</td><td>Sửa cổng nhưng quên <code>mem_limit</code> hoặc chưa làm sạch <code>.env.example</code>.</td><td>Vẫn hở <code>0.0.0.0</code> hoặc trỏ bucket/mail thật.</td></tr>
    <tr><td><strong>2. Khớp C4 DSL với code (G2)</strong></td><td>1,5</td><td><code>workspace.dsl</code> khớp 1-đối-1 với <code>src/modules/</code> và đủ các view Context, Container, Component.</td><td>Đủ tên component nhưng thiếu quan hệ hoặc view.</td><td>Vẫn lệch module hoặc tắt cổng kiểm.</td></tr>
    <tr><td><strong>3. Vòng đời ADR + ADR-0006 (G3)</strong></td><td>1,5</td><td>Đủ 4 mục bắt buộc, <code>0001</code> đánh dấu <code>Superseded by ADR-0002</code> và <code>ADR-0006</code> nêu rõ đánh đổi.</td><td>Sửa đúng vòng đời nhưng <code>ADR-0006</code> thiếu mặt đánh đổi/khi nào không dùng.</td><td>Xoá mất <code>ADR-0001</code> hoặc thiếu mục bắt buộc.</td></tr>
    <tr><td><strong>4. Ranh giới module &amp; bất biến (G4)</strong></td><td>2,0</td><td><code>domain/</code> sạch hạ tầng, mọi import xuyên module qua <code>public-api.ts</code>, chặn sạch số lượng âm/vượt trần.</td><td>Sửa hết import nhưng payload <code>quantity: -3</code> hoặc quá 2 lịch vẫn lọt.</td><td>Còn import chui nội bộ hoặc gọi DB trong lõi miền.</td></tr>
    <tr><td><strong>5. Hợp đồng sự kiện &amp; Inbox (G5)</strong></td><td>2,0</td><td>Có <code>schemaVersion</code>, cắt sạch cột nội bộ/PII, bảng Inbox SQLite bỏ qua <code>eventId</code> lặp (<code>deliveredCount === 1</code>).</td><td>Làm sạch hợp đồng nhưng phát lại sự kiện vẫn gửi 2 lần.</td><td>Thiếu phiên bản hoặc vẫn rò PII.</td></tr>
    <tr><td><strong>6. EventStorming &amp; kiểm Java 21 (G6)</strong></td><td>1,5</td><td>Sự kiện thì quá khứ, Hotspot có chủ sở hữu và kiểm toán Java 21 đạt 0 vi phạm trên nhánh sạch.</td><td>Sửa xong EventStorming nhưng chưa đối chiếu bản Java.</td><td>Còn sự kiện mệnh lệnh hoặc Hotspot vô chủ.</td></tr>
  </tbody>
</table>

<h3>5. Đối chiếu bên Spring Boot &amp; Java 21 (chạy thật JDK 21 + minh hoạ ArchUnit / Spring Modulith)</h3>
<p>Dù chuyên ngành hẹp của bạn là Node.js/TypeScript, rất nhiều dự án backend ở FPT Software chạy Java 21 và Spring Boot. Điều hay nhất của tư duy kiến trúc là <em>nguyên lý giữ nguyên khi đổi ngôn ngữ</em>: quy tắc "chỉ gọi cổng công khai, cấm chọc vào thư mục nội bộ của module khác" ánh xạ thẳng sang cấu trúc package Java. Hãy chạy bộ kiểm ranh giới JDK 21 tệp đơn lên <code>starter-java/</code> và <code>solution-java/</code>:</p>

<pre><code class="language-java">// Tệp: chay/swarch-0-4-lab/solution-java/com/labflow/booking/BookingService.java
package com.labflow.booking;

import com.labflow.equipment.EquipmentPort;

public class BookingService {
    public int book(String kitCode, int qty) {
        // Đúng chuẩn: chỉ giao tiếp với equipment qua cổng công khai ở package gốc
        return EquipmentPort.reserveKit(kitCode, qty);
    }
}</code></pre>

<pre><code class="language-bash"># Chạy bằng JDK 21 (trên máy bạn: java chay/swarch-0-4-lab/03-JavaLab0BoundaryCheck.java)
java chay/swarch-0-4-lab/03-JavaLab0BoundaryCheck.java</code></pre>

<div class="out">[FAIL] Java 21 boundary audit: starter-java (violations=1)
  - com/labflow/booking/BookingService.java -&gt; illegal import of com.labflow.equipment.internal.StockTable (must import root package com.labflow.equipment.*)
[PASS] Java 21 boundary audit: solution-java (violations=0)</div>

<p>Trong một dự án Spring Boot 3.4+ dùng Maven/Gradle thật, bạn không phải tự viết regex quét file: <strong>Spring Modulith</strong> mặc định đóng gói kín mọi sub-package dưới <code>com.labflow.&lt;module&gt;.*</code> trừ khi được gắn <code>@NamedInterface</code>, còn <strong>ArchUnit</strong> giữ lõi miền sạch phụ thuộc ngay trong JUnit 5 (đoạn này không chạy trong bài — cần dự án Maven/Gradle Spring Boot có dependency ArchUnit và Spring Modulith; hành vi kiểm ranh giới tương đương đã chạy thật ở demo JDK 21 và Node.js phía trên):</p>

<pre><code class="language-java">// Minh hoạ test JUnit 5 trong dự án Spring Boot (ArchUnit + Spring Modulith)
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

@AnalyzeClasses(packages = "com.labflow")
class Lab0ArchitectureBaselineTest {

    @ArchTest
    static final ArchRule domainMustNotDependOnJpaOrWeb =
        noClasses().that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAnyPackage(
                "jakarta.persistence..", "org.springframework.web..");

    @Test
    void verifySpringModulithBoundaries() {
        ApplicationModules modules = ApplicationModules.of(LabFlowApplication.class);
        modules.verify(); // Đỏ build ngay nếu booking import equipment.internal.*
    }
}</code></pre>

<h3>6. 🛠 Mốc dự án 0: Đóng gói nền móng kiến trúc cho đề tài xuyên suốt của bạn</h3>
<p>Bây giờ hãy chuyển từ repo thực hành sang <strong>chính đề tài dự án xuyên suốt</strong> bạn đã đăng ký ở Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a>. Mốc dự án 0 đặt nền móng cố định trong repo Git của bạn để từ Chương 1 đến Chương 14 (đặc tính, C4/ADR sâu, Hexagonal, DDD, Saga/Outbox, ATAM), mỗi chương chỉ cần bồi đắp thêm vào đúng một hồ sơ sống thay vì vẽ lại từ đầu.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Bản giới thiệu đề tài (<code>README.md</code>)</span><span class="lz-v">Tên đề tài đã đăng ký, mục tiêu nghiệp vụ 1 đoạn, 3 tác nhân chính và 3 module khởi đầu.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Hộp cát cục bộ an toàn</span><span class="lz-v"><code>docker-compose.yml</code> (khoá <code>127.0.0.1</code> + <code>mem_limit</code>) và <code>.env.example</code> (<code>SANDBOX_MODE=true</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Mô hình C4 sống trong Git</span><span class="lz-v"><code>docs/c4/workspace.dsl</code> khai báo đủ System Context, Containers và 3 Components khởi đầu.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Nền móng ADR</span><span class="lz-v"><code>docs/adr/0001-*.md</code> (quyết định phong cách khởi đầu và ranh giới module kèm đánh đổi rõ ràng).</span></div>
  <div class="lz-layer"><span class="lz-k">5. EventStorming + Cổng kiểm xanh</span><span class="lz-v"><code>docs/eventstorming/flow-01.json</code> (sự kiện quá khứ + Hotspot có chủ) và bộ test <code>node --test</code> xanh.</span></div>
</div>

<p><strong>Mốc dự án 0 nghĩa là gì với từng đề tài gợi ý:</strong></p>

<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>3 module khởi đầu trong <code>src/modules/</code> &amp; C4</th><th>Bất biến lõi &amp; Hotspot mẫu cho Mốc 0</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Mặc định)</strong></td><td><code>booking</code>, <code>equipment</code>, <code>notification</code></td><td>Bất biến: tối đa 2 lịch đặt hoạt động/sinh viên &amp; <code>1–3</code> bộ kit/lượt. Hotspot: quy định bồi thường đầu dò hỏng.</td></tr>
    <tr><td><strong>2. CT-Ticket (Bán vé sự kiện)</strong></td><td><code>ticketing</code>, <code>inventory</code>, <code>payment</code></td><td>Bất biến: giữ chỗ không vượt hạn mức và không nhận số vé âm. Hotspot: thời hạn tự nhả ghế khi mở bán đỉnh tải.</td></tr>
    <tr><td><strong>3. MediQueue (Đặt lịch phòng mạch)</strong></td><td><code>scheduling</code>, <code>patient_record</code>, <code>reminder</code></td><td>Bất biến: một bác sĩ không nhận hai lịch chồng giờ; PII bệnh nhân khoá kín trong <code>patient_record</code>. Hotspot: mốc giờ huỷ hẹn muộn.</td></tr>
    <tr><td><strong>4. FreshRoute (Giao nông sản lạnh)</strong></td><td><code>order</code>, <code>cold_storage</code>, <code>telemetry</code></td><td>Bất biến: khối lượng thùng đặt giữ không vượt tải kho lạnh xe. Hotspot: ngưỡng nhiệt độ kích hoạt hoàn tiền.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (Kèm học 1–1)</strong></td><td><code>matching</code>, <code>escrow_ledger</code>, <code>notification</code></td><td>Bất biến: ghép buổi học không trùng lịch gia sư và số dư ký quỹ phải dương. Hotspot: chia điểm khi sinh viên bỏ buổi.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Chọn 3 module theo miền nghiệp vụ (tránh chia kiểu <code>controllers</code>/<code>models</code>/<code>utils</code>)</td><td>Xác định 1 bất biến dễ bị phá nếu kẻ xấu gửi số âm/gửi lặp + 1 Hotspot nghiệp vụ có người phụ trách.</td></tr>
  </tbody>
</table>

<p><strong>Mẫu <code>ADR-0006</code> hoàn chỉnh để chép dùng ngay (nêu rõ đánh đổi):</strong> Kiến trúc sư thật không bao giờ coi hàng rào tự động là miễn phí. Bạn có thể chép khuôn này vào repo Mốc 0 và điều chỉnh ngữ cảnh theo đề tài mình chọn:</p>

<pre><code class="language-text"># ADR-0006: Áp dụng 6 cổng kiểm nền móng kiến trúc tự động trước Sprint 1

## Status
Accepted

## Context
Chương 0 đã dựng C4 DSL, lịch sử ADR, ranh giới module, hợp đồng sự kiện công khai,
bản kê EventStorming và hộp cát Docker cục bộ. Nếu thiếu chốt kiểm tự động, sơ đồ sẽ
nhanh chóng lệch khỏi code và cấu hình nguy hiểm (cổng 0.0.0.0, bucket prod) dễ lọt vào dev.

## Decision
Chạy một script fitness Node.js không phụ thuộc gói ngoài (kèm bản kiểm package Java 21
cho nhánh Spring Boot) trên mọi pull request để kiểm 6 cổng: (G1) an toàn hộp cát,
(G2) khớp C4 với code, (G3) vòng đời ADR, (G4) ranh giới module &amp; lõi miền sạch,
(G5) hợp đồng sự kiện không rò PII, và (G6) tính hợp lệ của bản kê EventStorming.

## Consequences
- Được gì: Phát hiện lệch sơ đồ, rò cột PII và import tắt xuyên module trong ~100 ms ngay
  tại máy dev thay vì nổ lỗi vào tuần 10 tích hợp hay lúc deploy production.
- Mất gì (Đánh đổi): Dev phải cập nhật workspace.dsl và trạng thái ADR trong cùng PR khi
  thêm module mới — tốn thêm một bước thủ tục nhỏ.
- Khi nào KHÔNG dùng: Bản thử nghiệm dùng một lần trong 24 giờ hoặc script quản trị một
  tệp không phát triển qua nhiều sprint.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chép nguyên tên LabFlow sang đề tài khác, hoặc trau chuốt Sprint 0 suốt hai tuần.</strong> Có hai sai lầm trái ngược hay làm hỏng Mốc 0. Thứ nhất, bạn chọn MediQueue hay CT-Ticket nhưng vẫn để nguyên tên thư mục <code>equipment</code> và sự kiện <code>LabSlotBooked</code> trong repo — hồ sơ mất sạch độ tin cậy khi bảo vệ đồ án hay phỏng vấn. Thứ hai, có người dành cả chục ngày chỉnh màu sơ đồ và đẻ ra 15 module trước khi viết nổi một test chạy thật. Giữ Mốc 0 gọn và sắc: đúng 3 module thật, 1 bất biến chạy được, 1 bộ kiểm xanh, làm gọn trong một buổi tối tập trung.</p></div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi &amp; 📤 Đầu ra nộp Mốc dự án 0:</strong></p>
  <ul>
    <li>Repo Git đề tài của bạn có một commit hoặc thẻ tag <code>milestone-0</code> chứa đủ: <code>README.md</code>, <code>docker-compose.yml</code> + <code>.env.example</code> an toàn, <code>docs/c4/workspace.dsl</code>, <code>docs/adr/0001-*.md</code>, <code>docs/eventstorming/flow-01.json</code> và 3 module khởi đầu.</li>
    <li>Chạy <code>01-audit-starter.ts</code> (đã cập nhật danh sách <code>forbiddenFields</code> ở Cổng 5 theo các trường PII/nội bộ của đề tài; Cổng 2 đã quét động <code>src/modules/</code> và Cổng 6 quét mọi tệp <code>docs/eventstorming/*.json</code>) in ra <code>6/6 gates passed</code> (0 vi phạm), và test bất biến lõi miền chặn được ít nhất 1 dữ liệu phá luật.</li>
    <li><strong>Nộp bài:</strong> link repo Git + mã commit/tag <code>milestone-0</code> + ảnh chụp terminal hiện <code>6/6 gates passed</code>.</li>
  </ul>
</div>

<h3>7. 🚀 Thử thách thêm (dành cho người làm xong sớm)</h3>
<ul>
  <li><strong>Thử thách A — Bắt vòng phụ thuộc xoay tròn giữa module:</strong> Mở rộng <code>01-audit-starter.ts</code> bằng một đồ thị có hướng giữa các thư mục trong <code>src/modules/*</code> (duyệt DFS tìm chu trình) để tình huống <code>booking -&gt; equipment -&gt; booking</code> lập tức làm Cổng 4 báo đỏ, kể cả khi hai bên đều đi qua <code>public-api.ts</code>.</li>
  <li><strong>Thử thách B — Gắn cổng kiểm vào GitHub Actions CI:</strong> Tạo tệp <code>.github/workflows/arch-baseline.yml</code> (xem <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>) chạy <code>node --test</code> trên mọi pull request để code phạm ranh giới không thể merge vào nhánh <code>main</code>.</li>
  <li><strong>Thử thách C — Thêm module thứ tư đúng quy trình:</strong> Thêm module <code>iot_telemetry</code> vào bản LabFlow của bạn, quan sát Cổng 2 lập tức báo ĐỎ vì <code>workspace.dsl</code> chưa khai báo nó, rồi đưa toàn bộ hệ thống về 6/6 XANH trong đúng một commit gọn gàng.</li>
</ul>

<h3>8. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty (Walking Skeleton &amp; Architecture Readiness Review):</strong> Các đội kỹ thuật bài bản gọi Mốc 0 là <strong>Walking Skeleton (khung xương biết đi)</strong> — lát cắt mỏng nhất chạy thông từ đầu đến cuối, có hộp cát an toàn, ranh giới module rõ và CI chạy xanh ngay từ Ngày 1. Ở các dự án outsourcing (như hợp đồng ODC tại FPT Software), Tech Lead thường tổ chức buổi <strong>Architecture Readiness Review (ARR — Rà soát sẵn sàng kiến trúc)</strong> kéo dài khoảng 60 phút vào cuối Sprint 0 để chốt cô lập môi trường, không lộ bí mật, khớp C4 và hàng rào CI trước khi 8–10 lập trình viên cùng rẽ nhánh code tính năng song song.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 cấp độ):</strong></p>
<ol>
  <li><strong>Mức Intern / OJT:</strong> <em>"Dự án mới có ba module bé xíu ở Sprint 0, viết test kiểm tra ranh giới import làm gì cho mất công?"</em>
    <br><strong>Trả lời mẫu:</strong> "Dựng ranh giới khi code còn nhỏ là lúc rẻ nhất. Một test fitness dài vài chục dòng chạy mất khoảng 100 mili-giây nhưng chặn ngay thói quen import chui và kéo DB vào lõi nghiệp vụ trước khi 20 tính năng mới đè lên."
    <br><strong>Câu đào sâu "vì sao":</strong> "Nếu test làm chậm lúc cần sửa gấp production thì sao?" — Giải thích rằng test quét import chỉ kiểm cấu trúc và chạy rất nhanh, không bắt bẻ tiểu tiết format code.
    <br><strong>Lỗi hay gặp:</strong> Trả lời kiểu "vì sách Clean Architecture dạy thế" mà không nói được về bán kính nổ (blast radius) hay chi phí sửa về sau.</li>
  <li><strong>Mức Fresher / 1–2 năm:</strong> <em>"Đồng đội bảo ADR-0001 cũ rồi, mình thay bằng ADR-0002 thì xoá luôn file ADR-0001 cho gọn repo. Bạn xử lý thế nào?"</em>
    <br><strong>Trả lời mẫu:</strong> "Giữ lại ADR-0001 và đổi trạng thái thành <code>Superseded by ADR-0002</code>. Sáu tháng sau có người mới vào sẽ thắc mắc vì sao đội không chọn cách đơn giản cũ — giữ lại lịch sử giúp cả đội không cãi lại cùng một chủ đề."
    <br><strong>Câu đào sâu "vì sao":</strong> "Vậy quyết định nào KHÔNG cần viết ADR?" — Chỉ viết cho quyết định tốn công đổi (ranh giới, lưu trữ, giao tiếp, bảo mật), không viết cho việc đặt tên biến hay đổi màu nút.
    <br><strong>Lỗi hay gặp:</strong> Coi ADR như trang wiki sửa đè thoải mái làm mất sạch lý do lịch sử.</li>
  <li><strong>Mức Mid / Senior (3+ năm):</strong> <em>"Đội bạn tiếp nhận một repo hackathon rối rắm không có ranh giới và còn đúng 6 tuần là phải ra mắt bản đầu tiên. Bạn có đập đi viết lại toàn bộ ở Sprint 0 không?"</em>
    <br><strong>Trả lời mẫu:</strong> "Không. Đập đi viết lại sẽ làm đứng hình toàn bộ tiến độ tính năng. Tôi đặt các chốt an toàn trước (cô lập hộp cát, cổng CI áp cho module <em>mới</em>, hợp đồng sự kiện có phiên bản), cô lập bất biến rủi ro cao nhất trước rồi bóp dần đường tắt cũ theo từng sprint."
    <br><strong>Câu đào sâu "vì sao":</strong> "Làm sao thuyết phục PM duyệt 2 ngày dựng chốt kiểm Sprint 0?" — Dịch ngôn ngữ kỹ thuật sang rủi ro kinh doanh: chặn rác dữ liệu production, tránh sập 502 và tránh kẹt merge nhiều ngày sát buổi demo.
    <br><strong>Lỗi hay gặp:</strong> Đòi đóng băng tính năng 3 tuần để tái cấu trúc toàn bộ trong khi khách hàng chưa thấy sản phẩm nào chạy.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy đối chiếu bài sửa của bạn với bản chuẩn tại <code>chay/swarch-0-4-lab/solution/</code>. Dưới đây là ba đoạn sửa trọng tâm — đầu tiên là lõi aggregate thuần (<code>booking-aggregate.ts</code>), giữ tính tất định bằng cách nhận <code>occurredAt</code> từ bên gọi thay vì gọi đồng hồ hệ thống hay gán cứng mốc giờ giả:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-0-4-lab/solution/src/modules/booking/domain/booking-aggregate.ts
import type { LabSlotBookedEvent } from '../events.ts';

export type BookingInput = {
  bookingId: string;
  eventId: string;
  studentActiveCount: number;
  roomCode: string;
  kitCode: string;
  quantity: number;
  occurredAt?: string;
};

// Aggregate lõi miền thuần: KHÔNG import hạ tầng hay gọi đồng hồ hệ thống; bảo vệ bất biến LabFlow
export function createBookingDecision(
  input: BookingInput &amp; { occurredAt: string },
): LabSlotBookedEvent {
  if (!input.roomCode.trim()) {
    throw new Error('INVARIANT_EMPTY_ROOM: roomCode must not be blank');
  }
  if (!Number.isInteger(input.quantity) || input.quantity &lt; 1 || input.quantity &gt; 3) {
    throw new Error('INVARIANT_INVALID_QTY: quantity must be an integer between 1 and 3');
  }
  if (input.studentActiveCount &gt;= 2) {
    throw new Error('INVARIANT_MAX_BOOKINGS: student already holds 2 active lab bookings');
  }

  return {
    schemaVersion: '1.0',
    eventId: input.eventId,
    occurredAt: input.occurredAt,
    bookingId: input.bookingId,
    roomCode: input.roomCode.trim(),
    kitCode: input.kitCode.trim(),
    quantity: input.quantity,
  };
}</code></pre>

<p>Thứ hai là tầng Application Service (<code>booking/application/book-slot.ts</code>) cùng cổng công khai của module (<code>booking/public-api.ts</code>), nơi sinh mốc thời gian thật ở ranh giới ứng dụng và điều phối gọi sang <code>equipment/public-api.ts</code> mà không làm bẩn <code>domain/</code>:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-0-4-lab/solution/src/modules/booking/application/book-slot.ts
import { createBookingDecision, type BookingInput } from '../domain/booking-aggregate.ts';
import { reserveEquipmentKit } from '../../equipment/public-api.ts';
import type { LabSlotBookedEvent } from '../events.ts';

export function bookLabSlot(input: BookingInput): {
  event: LabSlotBookedEvent;
  remainingKits: number;
} {
  // 1. Cấp mốc giờ thật ở tầng ứng dụng để lõi domain giữ tính tất định thuần khiết
  const event = createBookingDecision({
    ...input,
    occurredAt: input.occurredAt ?? new Date().toISOString(),
  });
  // 2. Chỉ giao tiếp với module equipment qua đúng cổng public-api.ts
  const reserved = reserveEquipmentKit(event.kitCode, event.quantity);
  if (!reserved.ok) {
    throw new Error(&#96;EQUIPMENT_&#36;{reserved.reason}: remaining=&#36;{reserved.remaining}&#96;);
  }
  return { event, remainingKits: reserved.remaining };
}</code></pre>

<pre><code class="language-typescript">// Tệp: chay/swarch-0-4-lab/solution/src/modules/booking/public-api.ts
export type { LabSlotBookedEvent } from './events.ts';
export { bookLabSlot } from './application/book-slot.ts';</code></pre>

<p>Thứ ba là bộ tiêu thụ Inbox chống trùng dùng SQLite trong <code>solution/src/modules/notification/public-api.ts</code>, chỉ import đúng cổng <code>../booking/public-api.ts</code>:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-0-4-lab/solution/src/modules/notification/public-api.ts
import { DatabaseSync } from 'node:sqlite';
import type { LabSlotBookedEvent } from '../booking/public-api.ts';

// Consumer Inbox luỹ đẳng nhờ khoá chính event_id trong SQLite
export function createNotificationInbox() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE processed_events (event_id TEXT PRIMARY KEY, booking_id TEXT NOT NULL)');
  let deliveredCount = 0;

  return {
    handle(ev: LabSlotBookedEvent): { status: 'DELIVERED' | 'DUPLICATE_SKIPPED'; deliveredCount: number } {
      const res = db
        .prepare('INSERT OR IGNORE INTO processed_events (event_id, booking_id) VALUES (?, ?)')
        .run(ev.eventId, ev.bookingId);
      if (res.changes === 0) {
        return { status: 'DUPLICATE_SKIPPED', deliveredCount };
      }
      deliveredCount++;
      return { status: 'DELIVERED', deliveredCount };
    },
    close() {
      db.close();
    },
  };
}</code></pre>

<p>Bây giờ chạy cả lệnh kiểm toán CLI lên <code>solution</code> lẫn bộ kiểm thử <code>node:test</code> đầy đủ (đo trên máy soạn macOS arm64, Node v26.8.1 — thời gian trên máy bạn sẽ khác nhẹ):</p>

<pre><code class="language-bash"># 1. Kiểm toán lại nền móng đã sửa
node chay/swarch-0-4-lab/01-audit-starter.ts solution

# 2. Chạy trọn 4 ca kiểm thử (thêm LAB_TARGET=my-fix để kiểm trực tiếp thư mục của bạn)
node --test chay/swarch-0-4-lab/02-lab0-verify.test.ts</code></pre>

<div class="out">=== LabFlow Sprint 0 Architecture Audit [solution] ===
[PASS] G1_SANDBOX_SAFETY
[PASS] G2_C4_DSL_PARITY
[PASS] G3_ADR_LIFECYCLE
[PASS] G4_MODULE_AND_DOMAIN_BOUNDARY
[PASS] G5_EVENT_CONTRACT_HYGIENE
[PASS] G6_EVENTSTORMING_LINT
Summary: 6/6 gates passed</div>

<div class="out">✔ starter/ reproduces all 6 planted architectural defects (3.263458ms)
✔ solution/ passes all 6 architecture baseline gates and includes ADR-0006 (1.731125ms)
✔ solution/ domain aggregate blocks attacker payloads and enforces invariants (3.948125ms)
✔ solution/ booking flow emits versioned event and notification Inbox deduplicates replay (1.045541ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 108.213292</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/swarch-0-4-lab/01-audit-starter.ts starter</code> và đọc kỹ từng dòng báo lỗi của cả 6 cổng.</li>
    <li>Sao chép <code>chay/swarch-0-4-lab/starter/</code> sang thư mục làm việc riêng (ví dụ <code>chay/swarch-0-4-lab/my-fix/</code>) rồi tự sửa lần lượt từ G1 đến G6 mà không động vào <code>01-audit-starter.ts</code>, sau mỗi cổng chạy lại <code>node chay/swarch-0-4-lab/01-audit-starter.ts my-fix</code>.</li>
    <li>Chạy <code>LAB_TARGET=my-fix node --test chay/swarch-0-4-lab/02-lab0-verify.test.ts</code> (để kiểm đủ 6 cổng, tệp <code>ADR-0006</code>, bất biến lõi miền và bảng SQLite Inbox ngay trên thư mục <code>my-fix/</code> của bạn) cùng <code>java chay/swarch-0-4-lab/03-JavaLab0BoundaryCheck.java</code> để xác nhận cả hai nhánh Node.js và Java 21 đều xanh.</li>
    <li>Khởi tạo repo Mốc dự án 0 cho đề tài bạn đã chọn ở Bài 0.8, cập nhật danh sách trường PII/nội bộ bị cấm (<code>forbiddenFields</code> ở Cổng 5 trong <code>01-audit-starter.ts</code>) theo đúng đề tài (Cổng 2 đã quét động <code>src/modules/</code> và Cổng 6 quét mọi tệp <code>docs/eventstorming/*.json</code>), rồi gắn tag <code>milestone-0</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-audit-starter.ts</code> in đúng <code>Summary: 6/6 gates passed</code> trên thư mục <code>my-fix/</code>, <code>LAB_TARGET=my-fix node --test chay/swarch-0-4-lab/02-lab0-verify.test.ts</code> đạt <code>pass 4 / fail 0</code>, và repo Mốc dự án 0 của bạn có đủ 5 đầu ra nền móng kèm kết quả kiểm toán xanh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Architecture Baseline (Nền móng kiến trúc chuẩn)</span><span class="v">Trạng thái khởi đầu đã kiểm chứng về ranh giới, sơ đồ, ADR và chốt an toàn trước khi bắt đầu Sprint 1.</span></div>
  <div class="kv"><span class="k">Walking Skeleton (Khung xương biết đi)</span><span class="v">Lát cắt mỏng nhất chạy thông từ đầu đến cuối để chứng minh build, hộp cát, ranh giới module và CI ăn khớp ngay từ Ngày 1.</span></div>
  <div class="kv"><span class="k">Architecture Drift (Độ lệch kiến trúc)</span><span class="v">Tình trạng sơ đồ/tài liệu âm thầm lệch khỏi code thật vì không có chốt kiểm tự động giữ đồng bộ.</span></div>
  <div class="kv"><span class="k">Fitness Gate (Cổng kiểm độ khoẻ kiến trúc)</span><span class="v">Phép kiểm tự động ở máy dev hoặc CI làm đỏ build ngay khi một quy tắc kiến trúc bị phá vỡ.</span></div>
  <div class="kv"><span class="k">Invariant Enforcement (Cưỡng chế bất biến)</span><span class="v">Khoá chặt quy tắc nghiệp vụ cốt lõi trong aggregate lõi miền để mọi lời gọi không thể ghi trạng thái sai hoặc bị sửa gian.</span></div>
  <div class="kv"><span class="k">Sandbox Isolation (Cô lập hộp cát)</span><span class="v">Giữ môi trường dev và test bám cổng loopback và kho lưu trữ/mail giả để tuyệt đối không làm bẩn dữ liệu production.</span></div>
  <div class="kv"><span class="k">Architecture Readiness Review (Rà soát sẵn sàng kiến trúc — ARR)</span><span class="v">Buổi kiểm tra ngắn cuối Sprint 0 để xác nhận môi trường, ranh giới, ADR và CI đã sẵn sàng cho cả đội chia nhánh code song song.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một nền móng Sprint 0 lộn xộn sẽ nhân bản lỗi ra mọi nhánh tính năng; bộ kiểm toán 6 cổng biến kỳ vọng kiến trúc thành phép thử tự động chạy khoảng 100 ms.</li>
  <li>Cô lập hộp cát (<code>127.0.0.1</code>, <code>mem_limit</code>, <code>SANDBOX_MODE=true</code>) chặn ngay nguy cơ làm rác dữ liệu thật và lộ cổng DB trên mạng LAN trước khi viết tính năng đầu tiên.</li>
  <li>Đặt C4 DSL, chuỗi ADR nối tiếp (<code>Superseded by</code>) và bản kê EventStorming trong Git kèm script kiểm giúp chấm dứt cảnh tài liệu lệch khỏi code.</li>
  <li>Aggregate lõi miền thuần chặn payload phá luật của kẻ xấu, còn cổng <code>public-api.ts</code> (và package gốc Java / Spring Modulith) chặn mọi đường tắt chọc vào nội bộ module khác.</li>
  <li>Sự kiện công khai bắt buộc có <code>schemaVersion</code>, sạch cột nội bộ/PII và đi kèm consumer Inbox chống trùng để đứng vững trước lỗi gửi lại hay phát lại.</li>
  <li>Bước tiếp theo: tự kiểm tra kiến thức Chương 0 ở bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-5-quiz">0.5 — Kiểm tra Chương 0 (8 câu)</a>, rồi bước vào <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1 — Thế nào là kiến trúc</a> (xem thêm lộ trình tổng thể tại <a href="/roadmap/software-architect">/roadmap/software-architect</a> và <a href="/roadmap/backend">/roadmap/backend</a>).</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 (Simon Brown)</span><span class="lc-sub">Tài liệu chính thức về 4 mức Context, Container, Component, Code dùng cho Cổng 2 và Mốc dự án 0.</span></span>
</a>
<a class="link-card" href="https://docs.structurizr.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Structurizr DSL</span><span class="lc-sub">Hướng dẫn chính thức viết sơ đồ C4 dạng mã trong workspace.dsl ngay cạnh mã nguồn.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Mẫu ADR, vòng đời trạng thái (Accepted, Superseded) và công cụ áp dụng trong Cổng 3 và ADR-0006.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc cho Java</span><span class="lc-sub">Trang chính thức hướng dẫn viết test tự động giữ lõi miền sạch và khoá ranh giới package trong JUnit 5.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith</span><span class="lc-sub">Dự án chính thức của Spring kiểm ranh giới Modular Monolith và tự sinh tài liệu module trên Java 21.</span></span>
</a>
<a class="link-card" href="https://www.eventstorming.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">EventStorming (Alberto Brandolini)</span><span class="lc-sub">Nguồn chính thức về sự kiện thì quá khứ, chính sách và quản lý điểm nóng Hotspot trong Cổng 6.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Mẫu Transactional Outbox (Chris Richardson)</span><span class="lc-sub">Tài liệu chuẩn về phát sự kiện tin cậy, đi cặp với hợp đồng sự kiện có phiên bản và Inbox chống trùng ở Cổng 5.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.5 — Chapter 0 quiz|||0.5 — Kiểm tra Chương 0",
      slug: "swarch-0-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 0: quyết định khó đổi và sự cố kiến trúc, nghề kiến trúc sư và C4/ADR, cầu nối SWD392, phân ranh bốn khoá, phòng lab năm lớp và sáu cổng nền móng Sprint 0.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Quiz</span>
<h2>Check whether your Chapter 0 foundation holds under pressure</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Chapter 0, in order: hard-to-change decisions and real outages (0.8), the architect role and C4/ADR (0.9), the SWD392 bridge (0.1), boundaries across the four sibling courses (0.2), the five-layer lab toolchain (0.3), and the Sprint 0 six-gate baseline (0.4). Answer by reasoning through trade-offs rather than memorising labels.</p>

<div class="callout ok"><p><strong>Target score: 7/8 or higher.</strong> Every question mirrors a real mistake seen in student capstones (SWP391/SEP490), OJT onboarding, or production incidents on <code>cuongthai.com</code>. If you miss two questions on the same topic, jump back to the linked lesson below before moving on to Chapter 1.</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can explain why architecture means hard-to-change decisions, how separating ports/adapters shrinks blast radius, and what Knight Capital (2012) and Prime Video (2023) actually teach (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Lesson 0.8</a>).</li>
  <li>I can distinguish the four C4 levels (especially why a C4 Container is NOT a Docker container), contrast Software Architect vs Solution Architect, and prevent architectural drift (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Lesson 0.9</a>).</li>
  <li>I can tell where class-level GoF/SOLID patterns stop and where architectural mechanisms (Outbox, Circuit Breaker, DDD Aggregate invariants, Modular Monolith) take over (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Lesson 0.1</a>).</li>
  <li>I can tell Design Docs apart from ADRs, choose Domain Saga + Outbox + Inbox over blocking 2PC, and refuse to point raw Debezium CDC directly at internal ORM tables (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Lesson 0.2</a>).</li>
  <li>I can isolate a local Docker Compose sandbox on <code>127.0.0.1</code>, manage immutable ADR history with <code>Superseded</code> status, and pick between Structurizr DSL and C4-PlantUML (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Lesson 0.3</a>).</li>
  <li>I can keep a six-gate Sprint 0 fitness suite green honestly — fixing module imports through <code>public-api.ts</code> (or Spring Modulith root packages) instead of weakening test rules (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Lab 0.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Picking the "most famous buzzword" instead of matching the constraint.</strong> The two most missed questions in Chapter 0 happen when learners see familiar words like <em>Microservices</em>, <em>2PC</em>, <em>GoF Strategy</em>, or <em>Docker container</em> and pick them on reflex. Read the exact failure mode in each prompt first: a timeout at the network edge is not fixed by an in-process GoF pattern, a C4 Container is not a Docker container, and silencing a failing fitness test hides architectural rot rather than fixing it.</p></div>

<h3>Chapter 0 recap map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0.8 · Mindset</span><span class="lz-t">Hard-to-change decisions</span><span class="lz-d">History (1968–2020), Knight Capital &amp; Prime Video lessons, port/adapter blast radius, and picking your capstone topic.</span></div>
  <div class="lz-step"><span class="lz-k">0.9 · Career &amp; Docs</span><span class="lz-t">Architect role &amp; C4/ADR</span><span class="lz-d">Four legs of the job (code, write, negotiate, verify), C4 levels, ADR lifecycle, and SEP490 guardrails.</span></div>
  <div class="lz-step"><span class="lz-k">0.1 · SWD392 Bridge</span><span class="lz-t">Class vs Architecture</span><span class="lz-d">Why GoF/SOLID alone cannot stop edge timeouts or anemic CRUD bugs; upgrading to Outbox, Circuit Breaker, and DDD Aggregates.</span></div>
  <div class="lz-step"><span class="lz-k">0.2 · Four Lenses</span><span class="lz-t">Course ownership</span><span class="lz-d">Design Doc vs ADR, Domain Saga + Inbox vs 2PC, public versioned event contracts vs raw CDC, and DB-only Event Sourcing/CQRS.</span></div>
  <div class="lz-step"><span class="lz-k">0.3 · Toolchain</span><span class="lz-t">Five-layer Git lab</span><span class="lz-d">Loopback sandbox on <code>127.0.0.1</code>, Structurizr DSL, immutable ADRs (<code>adr-tools</code>/<code>log4brains</code>), fitness tests, EventStorming manifests.</span></div>
  <div class="lz-step"><span class="lz-k">0.4 · Baseline</span><span class="lz-t">Six Sprint 0 gates</span><span class="lz-d">Auditing starter defects to 6/6 green in Node.js &amp; JDK 21 and packaging Milestone 0 before entering <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Chapter 1</a>.</span></div>
</div>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (Simon Brown)</span><span class="lc-sub">Official reference for Context, Container, Component, and Code diagrams — review before answering C4 abstraction questions.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Templates, lifecycle rules (Proposed, Accepted, Superseded), and ADR tools (adr-tools, log4brains) maintained by the community.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox Pattern (Chris Richardson)</span><span class="lc-sub">Reference explanation for atomic database updates plus reliable event publishing without distributed 2PC locks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Kiểm tra</span>
<h2>Kiểm tra nền móng Chương 0 trước khi bước sang Chương 1</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn mọi bài học của Chương 0 theo đúng thứ tự: quyết định khó đổi và sự cố thực tế (0.8), nghề kiến trúc sư và C4/ADR (0.9), cầu nối từ SWD392 (0.1), phân ranh bốn khoá lân cận (0.2), phòng lab năm lớp (0.3) và bộ kiểm toán sáu cổng Sprint 0 (0.4). Hãy lập luận theo đánh đổi (trade-off) thay vì học thuộc nhãn.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Mỗi câu đều mô phỏng một tình huống hay gặp trong đồ án SWP391/SEP490, kỳ thực tập OJT hoặc sự cố chạy thật của <code>cuongthai.com</code>. Nếu sai từ hai câu cùng chủ đề, bạn bấm link bài tương ứng bên dưới để ôn lại nhanh trước khi sang Chương 1.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi giải thích được vì sao kiến trúc là những quyết định khó đổi, tách cổng/bộ chuyển đổi (port/adapter) thu hẹp phạm vi ảnh hưởng (blast radius) ra sao, và bài học thật từ Knight Capital (2012) cùng Amazon Prime Video (2023) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Bài 0.8</a>).</li>
  <li>Tôi phân biệt được bốn mức của mô hình C4 (đặc biệt: C4 Container KHÔNG phải Docker container), phân biệt hai nhánh Software Architect và Solution Architect, và biết cách chặn trôi lệch kiến trúc (architectural drift) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Bài 0.9</a>).</li>
  <li>Tôi phân biệt được giới hạn của mẫu GoF/SOLID trong một tiến trình với các cơ chế tầng kiến trúc (Transactional Outbox, cầu dao Circuit Breaker, bất biến của DDD Aggregate, Modular Monolith) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-1-neu-da-hoc-swd392">Bài 0.1</a>).</li>
  <li>Tôi phân biệt được Design Doc (tài liệu đề xuất) với ADR (bản ghi quyết định), biết khi nào chọn Domain Saga + Outbox + Inbox thay cho 2PC (cam kết hai pha), và vì sao cấm chĩa Debezium CDC thô thẳng vào bảng ORM nội bộ (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Bài 0.2</a>).</li>
  <li>Tôi cô lập được hộp cát Docker Compose cục bộ trên <code>127.0.0.1</code>, giữ nguyên lịch sử ADR bất biến với trạng thái <code>Superseded</code> (bị thay thế), và chọn đúng giữa Structurizr DSL với C4-PlantUML (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-3-cai-dat">Bài 0.3</a>).</li>
  <li>Tôi giữ sáu cổng kiểm thể trạng (fitness gate) Sprint 0 xanh trung thực — sửa import đi qua <code>public-api.ts</code> (hoặc package gốc trong Spring Modulith) thay vì nới luật test (<a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Lab 0.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn theo "từ khoá nghe oai nhất" thay vì bám đúng ràng buộc của đề.</strong> Hai lỗi sai nhiều nhất ở Chương 0 xảy ra khi người học thấy các từ quen như <em>Microservices</em>, <em>2PC</em>, <em>GoF Strategy</em> hay <em>Docker container</em> là bấm chọn theo phản xạ. Hãy đọc kỹ triệu chứng hỏng trong từng tình huống trước: lỗi quá giờ (timeout) ở cổng mạng biên không sửa được bằng mẫu GoF trong tiến trình, C4 Container không đồng nghĩa với Docker container, và tắt bớt bài test kiểm ranh giới chỉ che đi lỗi mục kiến trúc chứ không sửa nó.</p></div>

<h3>Mạch kiến thức Chương 0</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">0.8 · Tư duy</span><span class="lz-t">Quyết định khó đổi</span><span class="lz-d">Lịch sử (1968–2020), bài học Knight Capital &amp; Prime Video, thu hẹp phạm vi ảnh hưởng bằng port/adapter và chọn đề tài xuyên suốt.</span></div>
  <div class="lz-step"><span class="lz-k">0.9 · Nghề &amp; Tài liệu</span><span class="lz-t">Kiến trúc sư &amp; C4/ADR</span><span class="lz-d">Bốn chân nghề nghiệp (code, viết, thương lượng, kiểm chứng), bốn mức C4, vòng đời ADR và hàng rào đồ án SEP490.</span></div>
  <div class="lz-step"><span class="lz-k">0.1 · Cầu nối SWD392</span><span class="lz-t">Cấp lớp vs Kiến trúc</span><span class="lz-d">Vì sao GoF/SOLID chưa đủ chặn timeout cổng biên hay lỗi CRUD thiếu máu; nâng lên Outbox, Circuit Breaker và DDD Aggregate.</span></div>
  <div class="lz-step"><span class="lz-k">0.2 · Bốn cặp kính</span><span class="lz-t">Phân ranh bốn khoá</span><span class="lz-d">Design Doc vs ADR, Domain Saga + Inbox vs 2PC, hợp đồng sự kiện có phiên bản vs CDC thô, và Event Sourcing/CQRS trên một CSDL.</span></div>
  <div class="lz-step"><span class="lz-k">0.3 · Phòng lab</span><span class="lz-t">Năm lớp ưu tiên Git</span><span class="lz-d">Hộp cát <code>127.0.0.1</code>, Structurizr DSL, ADR bất biến (<code>adr-tools</code>/<code>log4brains</code>), fitness test và bản kê EventStorming.</span></div>
  <div class="lz-step"><span class="lz-k">0.4 · Nền móng</span><span class="lz-t">Sáu cổng Sprint 0</span><span class="lz-d">Sửa repo lỗi từ 0/6 lên 6/6 cổng xanh bằng Node.js &amp; JDK 21 và đóng gói Mốc dự án 0 trước khi vào <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Chương 1</a>.</span></div>
</div>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 (Simon Brown)</span><span class="lc-sub">Tài liệu gốc bốn mức Context, Container, Component và Code — tra nhanh trước khi làm các câu về ranh giới sơ đồ.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bản ghi quyết định kiến trúc (adr.github.io)</span><span class="lc-sub">Tổng hợp mẫu ADR, quy tắc vòng đời (Proposed, Accepted, Superseded) và công cụ adr-tools, log4brains.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Mẫu Transactional Outbox (Chris Richardson)</span><span class="lc-sub">Tài liệu chuẩn về cập nhật CSDL nguyên tử kèm phát sự kiện tin cậy mà không cần khoá phân tán 2PC.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In 2023, the Amazon Prime Video team moved one audio/video monitoring pipeline from distributed serverless components into a single-process service and reported major infrastructure cost savings. Your 4-student capstone team cites that post to argue: \"Microservices are dead; we should put everything into one folder with no module boundaries.\" What is the accurate architectural takeaway?|||Năm 2023, đội Amazon Prime Video gom một luồng giám sát âm thanh/video từ các thành phần serverless phân tán về một tiến trình duy nhất và cho biết giảm mạnh chi phí hạ tầng. Nhóm đồ án 4 sinh viên của bạn trích bài đó để kết luận: \"Microservices đã lỗi thời; ta nên dồn hết code vào một thư mục không cần ranh giới module.\" Bài học kiến trúc ĐÚNG ở đây là gì?",
            "options": [
              "They are right: serverless and microservices always cost more than a monolith, so any modern backend should stay as one unstructured codebase without internal boundaries|||Họ nói đúng: serverless và microservices luôn đắt hơn nguyên khối, nên mọi backend hiện đại chỉ cần gộp chung một khối code không chia ranh giới nội bộ",
              "They are wrong: microservices are always better for long-term scalability, so a 4-student team should split into 6–8 independent services with separate databases from week one|||Họ nói sai: microservices luôn tốt hơn cho mở rộng dài hạn, nên nhóm 4 sinh viên vẫn nên tách ngay 6–8 dịch vụ độc lập kèm CSDL riêng từ tuần đầu",
              "Architecture is a trade-off based on bottlenecks and team size: starting with a modular monolith keeps strict internal boundaries without paying distributed overhead|||Kiến trúc là đánh đổi theo điểm nghẽn và cỡ đội: bắt đầu bằng modular monolith giúp giữ ranh giới nội bộ chặt mà không phải gánh chi phí hệ phân tán",
              "The Prime Video case was only about programming language speed and video codec choice, so it offers no lesson about network boundaries or data serialisation costs|||Vụ Prime Video chỉ xoay quanh tốc độ ngôn ngữ lập trình và bộ giải mã video, nên không rút ra bài học nào về ranh giới mạng hay chi phí tuần tự hoá"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 0.8): the Prime Video post showed that putting network and S3 serialisation boundaries in the wrong place for a high-throughput pipeline was expensive — NOT that microservices are always bad, and NOT that you should drop internal boundaries. Option A is the most tempting trap because it over-generalises one case study and throws away information hiding (Parnas, 1972), turning a clean monolith into an unmaintainable tangle.|||Đáp án C đúng (Bài 0.8): bài của Prime Video chỉ ra việc đặt ranh giới mạng và tuần tự hoá qua S3 sai chỗ cho một luồng lưu lượng cao gây tốn kém — KHÔNG có nghĩa microservices luôn tệ, và càng không phải bỏ sạch ranh giới nội bộ. Phương án A là bẫy dễ dính nhất vì khái quát hoá quá đà một trường hợp và vứt bỏ nguyên lý che giấu thông tin (Parnas, 1972), biến khối nguyên khối gọn gàng thành một cục rối khó sửa."
          },
          {
            "question": "You are drawing a C4 Level 2 (Container) diagram for LabFlow on a single 6 GB VPS running Next.js, an Express Core API, an IoT Worker, PostgreSQL, and Redis inside Docker Compose behind Nginx. A teammate asks how to map these into C4 Containers. Which approach follows the C4 model accurately?|||Bạn đang vẽ sơ đồ C4 Mức 2 (Container) cho LabFlow chạy trên một VPS 6 GB gồm Next.js, Express Core API, IoT Worker, PostgreSQL và Redis qua Docker Compose sau Nginx. Một bạn trong nhóm hỏi cách đưa các phần này vào C4 Container. Cách vẽ nào đúng chuẩn mô hình C4?",
            "options": [
              "Draw each separately runnable app or data store (Next.js, Core API, IoT Worker, PostgreSQL, Redis) as a C4 Container; show the single VPS and Nginx on a Deployment diagram|||Vẽ mỗi ứng dụng chạy độc lập hoặc kho dữ liệu (Next.js, Core API, IoT Worker, PostgreSQL, Redis) thành một C4 Container; đưa VPS đơn và Nginx sang sơ đồ Deployment",
              "Draw a single C4 Container box named \"VPS 6 GB\" because every process shares one physical server, and only split C4 Containers once you migrate across multiple hosts|||Vẽ một C4 Container duy nhất tên \"VPS 6 GB\" vì mọi tiến trình chạy chung một máy chủ vật lý, chỉ tách nhiều C4 Container khi bạn chuyển sang chạy nhiều máy chủ",
              "Draw one C4 Container for every TypeScript folder inside Core API (booking, equipment, notification) so every internal module boundary appears directly on Level 2|||Vẽ mỗi thư mục TypeScript bên trong Core API (booking, equipment, notification) thành một C4 Container riêng để mọi ranh giới module hiện thẳng ở Mức 2",
              "Copy the exact docker-compose.yml service list verbatim, because in Simon Brown's C4 model the term \"Container\" is defined specifically as a Docker container|||Chép nguyên danh sách service trong docker-compose.yml làm sơ đồ, vì trong mô hình C4 của Simon Brown thuật ngữ \"Container\" được định nghĩa chính là Docker container"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 0.9): in the C4 model, a Container is an independently runnable application or data store (web app, API process, worker, database, cache), regardless of whether they share one VPS; hosting topology belongs on a Deployment diagram. Option D is the most tempting trap because the word \"Container\" collides with Docker, yet a native PostgreSQL install or a browser SPA is still a C4 Container even with zero Docker involved.|||Đáp án A đúng (Bài 0.9): trong mô hình C4, Container là một ứng dụng chạy độc lập hoặc kho lưu trữ dữ liệu (web app, API, worker, CSDL, cache) bất kể chúng chạy chung một VPS hay nhiều máy; hạ tầng triển khai nằm ở sơ đồ Deployment riêng. Phương án D là bẫy hay dính nhất do trùng chữ \"Container\" với Docker, nhưng một CSDL PostgreSQL cài trực tiếp hay ứng dụng chạy trên trình duyệt vẫn là C4 Container dù không hề dùng Docker."
          },
          {
            "question": "In LabFlow, your team applied the GoF Strategy pattern cleanly so the AI assistant can swap between two LLM providers without changing controller code. In production behind Cloudflare, long AI report requests still fail with HTTP 524 after ~100–125 seconds, and when one provider returns HTTP 401/403 every user request stalls on retries. Why did clean GoF code not prevent this, and what fixes it?|||Trong LabFlow, đội bạn áp dụng mẫu GoF Strategy rất gọn để trợ lý AI đổi giữa hai nhà cung cấp LLM mà không sửa controller. Khi chạy thật sau Cloudflare, yêu cầu báo cáo AI chạy lâu vẫn dính lỗi HTTP 524 sau khoảng 100–125 giây, còn khi một cổng trả 401/403 thì mọi yêu cầu đều bị kẹt chờ thử lại. Vì sao code GoF sạch vẫn không chặn được lỗi này, và cách sửa đúng là gì?",
            "options": [
              "GoF Strategy is outdated in Node.js; replacing it with an Abstract Factory plus a Singleton HTTP client inside the same synchronous Express route will prevent the 524 timeout|||GoF Strategy đã lỗi thời trong Node.js; thay bằng Abstract Factory kèm một HTTP client dạng Singleton ngay trong cùng route đồng bộ sẽ hết lỗi 524",
              "The Strategy interface lacked a Decorator wrapper; adding two Decorator classes to log latency and retry synchronously five times will resolve both the 524 and 401 failures|||Giao diện Strategy thiếu lớp bọc Decorator; thêm hai lớp Decorator ghi độ trễ và thử lại đồng bộ năm lần sẽ xử lý trọn cả lỗi 524 lẫn lỗi 401",
              "Cloudflare only times out Express routes written with async/await; rewriting the controller with nested callbacks and larger JSON headers keeps the connection open indefinitely|||Cloudflare chỉ ngắt các route Express viết bằng async/await; viết lại controller bằng chuỗi callback và header JSON lớn hơn sẽ giữ kết nối mở vô thời hạn",
              "GoF only decouples classes in one process; edge timeouts and failed gateways need architectural controls — async jobs/outbox (or streaming), fallback routing, and a circuit breaker|||GoF chỉ tách lớp trong một tiến trình; timeout cổng biên và lỗi cổng ngoài cần cơ chế kiến trúc — chạy nền/outbox (hoặc stream), chuỗi dự phòng và cầu dao (circuit breaker)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 0.1 & cuongthai.com production lessons): GoF patterns organise code inside a single process, whereas Cloudflare's ~100–125s edge timeout (524) and upstream auth failures (401/403) are cross-boundary architectural concerns solved by asynchronous execution/streaming, task-based routing with fallbacks, and a circuit breaker. Option B is the most tempting trap because adding synchronous retries inside a Decorator actually makes edge timeouts and cascading latency worse.|||Đáp án D đúng (Bài 0.1 và thực tế vận hành cuongthai.com): mẫu GoF chỉ tổ chức code trong cùng một tiến trình, còn giới hạn cắt request ~100–125 giây của Cloudflare (524) và lỗi xác thực cổng ngoài (401/403) là bài toán ranh giới kiến trúc — cần chạy nền/outbox hoặc stream, kết hợp chuỗi dự phòng và cầu dao tạm nghỉ cổng hỏng. Phương án B là bẫy dễ dính nhất vì nhồi thêm vòng thử lại đồng bộ vào Decorator chỉ làm request treo lâu hơn và nhanh dính 524 hơn."
          },
          {
            "question": "Look at this Express handler from a CRUD-style LabFlow codebase:\nconst item = await repo.findById(req.body.equipmentId);\nitem.setAvailable(item.getAvailable() - req.body.quantity);\nawait repo.save(item);\nAn attacker sends { \"equipmentId\": \"OSC-01\", \"quantity\": -5 } and inflates stock by 5 units. Which tactical DDD upgrade closes this invariant hole at the domain boundary?|||Xem đoạn handler Express lấy từ mã nguồn LabFlow kiểu CRUD:\nconst item = await repo.findById(req.body.equipmentId);\nitem.setAvailable(item.getAvailable() - req.body.quantity);\nawait repo.save(item);\nKẻ xấu gửi { \"equipmentId\": \"OSC-01\", \"quantity\": -5 } và tăng khống tồn kho thêm 5 chiếc. Nâng cấp DDD chiến thuật nào khoá chặt lỗ hổng bất biến (invariant) này ngay tại cửa miền?",
            "options": [
              "Keep setAvailable() public on the entity and rely on frontend HTML input min=\"1\" plus client-side toast warnings so students cannot enter negative numbers in the browser|||Giữ nguyên setAvailable() công khai trên entity và dựa vào thuộc tính HTML min=\"1\" cùng cảnh báo phía trình duyệt để sinh viên không nhập được số âm",
              "Remove the public setter, wrap quantity in a self-validating Value Object (> 0), and expose item.reserve(qty) on the Aggregate to enforce stock >= qty before changing state|||Xoá setter công khai, bọc số lượng bằng Value Object tự kiểm (> 0), và chỉ mở item.reserve(qty) trên Aggregate để kiểm stock >= qty trước khi đổi trạng thái",
              "Add a B-tree SQL index on the available column and move the raw subtraction statement into a shared BaseCrudService helper class called by every Express controller|||Thêm chỉ mục SQL B-tree trên cột available và chuyển phép trừ trần sang lớp tiện ích BaseCrudService dùng chung cho mọi controller Express",
              "Migrate the route from Express to Spring Boot with Lombok @Data on the JPA entity, because Java static types automatically reject negative integers inside JSON payloads|||Chuyển route từ Express sang Spring Boot gắn Lombok @Data trên JPA entity, vì kiểu tĩnh của Java tự động từ chối số nguyên âm trong JSON gửi lên"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 0.1): exposing raw getters/setters is an Anemic Domain Model — any caller or second endpoint can bypass checks and break invariants. Putting validation inside a Value Object and state transitions inside an Aggregate method (reserve) guarantees the rule holds regardless of which API, worker, or CLI invokes it. Option A is the most tempting trap for juniors because attackers bypass browsers completely with curl or Postman; Option D is also false because int/number accepts negative values and Lombok @Data actually generates public setters.|||Đáp án B đúng (Bài 0.1): phơi getter/setter trần là dấu hiệu của mô hình miền thiếu máu (Anemic Domain Model) — bất kỳ route hay worker nào gọi sau này cũng dễ bỏ sót kiểm tra và làm vỡ bất biến. Khoá kiểm tra trong Value Object và dồn chuyển trạng thái vào phương thức miền của Aggregate (reserve) bảo đảm luật luôn được giữ dù gọi từ API, worker hay CLI. Phương án A là bẫy người mới hay chọn nhất vì kẻ xấu gọi thẳng API bằng curl/Postman chứ không qua trình duyệt; còn phương án D sai vì kiểu int vẫn nhận số âm và @Data thậm chí tự sinh thêm setter công khai."
          },
          {
            "question": "In LabFlow, booking a slot must reserve a room in the Booking database AND lock an oscilloscope in the Equipment database (two separate Bounded Contexts). A teammate proposes wrapping both databases in a distributed Two-Phase Commit (2PC) transaction. Why do architects usually prefer a Domain Saga with Transactional Outbox + Inbox instead?|||Trong LabFlow, đặt lịch phải giữ phòng ở CSDL Booking VÀ giữ máy đo dao động ở CSDL Equipment (hai Bounded Context tách biệt). Một bạn đề xuất bọc cả hai CSDL bằng giao dịch phân tán Cam kết hai pha (2PC). Vì sao kiến trúc sư thường chọn Domain Saga kết hợp Transactional Outbox + Inbox thay cho 2PC?",
            "options": [
              "2PC blocks locks if the coordinator crashes mid-protocol; a Saga uses short local ACID commits, an Outbox for reliable events, an Inbox to deduplicate, and business compensations|||2PC gây treo khoá khi điều phối viên sập giữa chừng; Saga dùng giao dịch ACID cục bộ ngắn, Outbox phát tin tin cậy, Inbox chống trùng và hành động bù trừ nghiệp vụ",
              "2PC only provides eventual consistency across services, whereas a Domain Saga guarantees immediate strong consistency with zero intermediate pending state visible to users|||2PC chỉ cho nhất quán cuối cùng giữa các dịch vụ, trong khi Domain Saga bảo đảm nhất quán mạnh tức thì và không bao giờ có trạng thái \"đang chờ\" tạm thời",
              "Transactional Outbox removes the need for idempotency or deduplication on consumers, because an outbox relay guarantees every event crosses the network strictly once|||Transactional Outbox xoá hẳn nhu cầu kiểm tra luỹ đẳng hay chống trùng ở bên nhận, vì bộ chuyển tiếp outbox bảo đảm mỗi sự kiện chỉ đi qua mạng đúng một lần",
              "2PC only exists for distributed NoSQL document stores such as MongoDB and cannot coordinate relational databases like PostgreSQL across two services|||2PC chỉ tồn tại cho các CSDL tài liệu NoSQL phân tán như MongoDB và không thể điều phối các CSDL quan hệ như PostgreSQL giữa hai dịch vụ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 0.2): 2PC couples availability across databases and blocks locks if the coordinator fails between Prepare and Commit. A Domain Saga trades immediate global atomicity for higher availability using local ACID commits + Outbox (atomic state + event write) + Inbox (deduplicating at-least-once deliveries) + explicit compensating actions. Option C is the most tempting trap: Outbox delivers at-least-once (if the relay crashes after publishing but before marking sent, it republishes), so an Inbox or idempotent consumer is still mandatory.|||Đáp án A đúng (Bài 0.2): 2PC buộc chặt tính sẵn sàng giữa các CSDL và gây treo khoá khi điều phối viên sập giữa pha Prepare và Commit. Domain Saga đánh đổi tính nguyên tử tức thời lấy độ sẵn sàng cao hơn bằng giao dịch ACID cục bộ + Outbox (ghi trạng thái và sự kiện cùng giao dịch) + Inbox (chống trùng khi nhận ít nhất một lần) + hành động bù trừ nghiệp vụ. Phương án C là bẫy hấp dẫn nhất: Outbox giao theo kiểu ít nhất một lần (relay sập sau khi đẩy tin nhưng trước khi đánh dấu đã gửi sẽ đẩy lại), nên Inbox chống trùng vẫn là bắt buộc."
          },
          {
            "question": "To notify students when a lab slot is booked, a developer points Debezium CDC directly at Booking's internal Prisma table lab_bookings and publishes every raw row change (id, student_phone_raw, internal_prisma_ver, deleted_at) for Notification to read. Later, Booking renames an internal column and Notification crashes in production. What went wrong, and what is the clean fix?|||Để báo cho sinh viên khi phòng lab được đặt, một dev chĩa Debezium CDC thẳng vào bảng Prisma nội bộ lab_bookings của Booking rồi phát nguyên từng dòng đổi (id, student_phone_raw, internal_prisma_ver, deleted_at) cho Notification đọc. Về sau, Booking đổi tên cột nội bộ làm Notification sập trên production. Lỗi cốt lõi là gì và cách sửa chuẩn là gì?",
            "options": [
              "Raw table CDC was fine; Notification simply should have queried Booking's PostgreSQL table directly with cross-schema SQL JOINs instead of subscribing to events|||CDC trực tiếp trên bảng nội bộ không sai; đáng lẽ Notification nên chạy thẳng câu lệnh SQL JOIN xuyên schema vào bảng PostgreSQL của Booking thay vì đọc sự kiện",
              "The team forgot to install an Apache Kafka cluster first; Event Sourcing and CQRS read models cannot operate unless every table mutation passes through multi-broker Kafka|||Đội quên cài cụm Apache Kafka trước; Event Sourcing và mô hình đọc CQRS không thể chạy nếu mọi thay đổi bảng không đi qua cụm Kafka nhiều broker",
              "Exposing raw ORM columns via CDC creates hidden shared-DB coupling and leaks internal/PII fields; emit a clean, versioned contract (with schemaVersion) via Outbox and check it in CI|||Phơi cột ORM nội bộ qua CDC tạo ghép nối dùng chung CSDL trá hình và rò cột nội bộ/PII; hãy phát hợp đồng sạch có schemaVersion qua Outbox và kiểm trong CI",
              "Debezium CDC cannot read PostgreSQL write-ahead logs reliably in production, so backend teams must replace PostgreSQL triggers with fire-and-forget Redis Pub/Sub|||Debezium CDC không đọc được nhật ký WAL của PostgreSQL ổn định trên production, nên các đội backend phải thay bằng Redis Pub/Sub bắn-và-quên cho mọi sự kiện"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 0.2): pointing CDC directly at internal ORM tables turns your database schema into a public API — any internal refactor breaks downstream consumers and leaks sensitive fields like raw phone numbers. Writing an explicit versioned contract to an Outbox table decouples internal storage from external contracts (and CDC can safely tail the Outbox table later). Option B is a common myth debunked in Lesson 0.2: Event Sourcing and CQRS are domain patterns that run cleanly on a single relational database without Kafka.|||Đáp án C đúng (Bài 0.2): chĩa CDC thẳng vào bảng ORM nội bộ biến cấu trúc bảng thành API công khai — chỉ cần refactor cột nội bộ là dịch vụ nhận gãy ngay và dễ rò dữ liệu nhạy cảm như số điện thoại thô. Ghi hợp đồng sự kiện công khai có schemaVersion vào bảng Outbox giúp tách lưu trữ nội bộ khỏi hợp đồng bên ngoài (sau này vẫn có thể dùng Debezium đọc chính bảng Outbox đó). Phương án B là hiểu nhầm đã bác bỏ ở Bài 0.2: Event Sourcing và CQRS là mẫu thiết kế miền, chạy sạch trên một CSDL quan hệ mà chưa cần Kafka."
          },
          {
            "question": "During local LabFlow setup (Lesson 0.3 / Lab 0.4), you review a teammate's PR and spot two issues: (1) docker-compose.yml exposes PostgreSQL as ports: [\"5432:5432\"] with production R2 keys committed in .env, and (2) they deleted docs/adr/0001-modular-monolith.md after deciding to extract the IoT pipeline into a worker. What is the right review feedback?|||Khi dựng môi trường lab LabFlow (Bài 0.3 / Lab 0.4), bạn review PR của đồng đội và thấy hai điểm: (1) docker-compose.yml mở PostgreSQL là ports: [\"5432:5432\"] kèm khoá R2 production bị commit trong .env, và (2) bạn ấy xoá hẳn docs/adr/0001-modular-monolith.md sau khi đội chốt tách luồng IoT ra worker riêng. Góp ý review nào ĐÚNG?",
            "options": [
              "Approve deleting 0001 to keep docs/adr/ tidy, keep .env in the PR for quick teammate setup, and remap the Compose port from 5432 to 18754 without specifying a loopback bind address|||Duyệt xoá 0001 để docs/adr/ gọn gàng, giữ nguyên .env trong PR cho đồng đội chạy nhanh, và chỉ cần đổi cổng Compose từ 5432 sang 18754 mà không cần ghi thêm địa chỉ loopback",
              "Bind ports to 127.0.0.1, remove .env from Git (keep sandbox .env.example: STORAGE_MODE=local_sandbox / SANDBOX_MODE=true), rotate the leaked R2 keys, and restore 0001 as Superseded by a new ADR|||Trói cổng vào 127.0.0.1, gỡ .env khỏi Git (chỉ giữ .env.example hộp cát STORAGE_MODE=local_sandbox / SANDBOX_MODE=true), xoay ngay khoá R2 đã lộ, và khôi phục 0001 giữ nguyên nội dung ở trạng thái Superseded by ADR mới",
              "Keep production R2 keys inside .env so local tests mirror production storage accurately, leave port 5432 open on all interfaces, and overwrite 0001-modular-monolith.md in place as the sole ADR|||Giữ khoá R2 production trong .env để chạy cục bộ sát môi trường thật nhất, để cổng 5432 mở trên mọi giao diện mạng, và sửa đè trực tiếp bên trong 0001-modular-monolith.md để Git chỉ còn đúng một tệp ADR",
              "Drop Docker Compose and .env.example completely, require every teammate to run a local Kubernetes cluster plus Kafka on day one, and track all architecture decisions only inside PR comments|||Bỏ hẳn Docker Compose cùng .env.example, bắt cả đội cài cụm Kubernetes kèm Kafka trên laptop từ ngày đầu, và chỉ ghi lại các quyết định kiến trúc rải rác trong bình luận Pull Request thay vì tệp ADR"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 0.3, Lab 0.4 & cuongthai.com incident 10/10/2026): omitting 127.0.0.1 binds Docker ports to 0.0.0.0 (exposed on campus Wi-Fi). Moreover, .env must NEVER be committed to Git (commit only a sandboxed .env.example using STORAGE_MODE=local_sandbox & EMAIL_MODE=console_sandbox from Lesson 0.3 / SANDBOX_MODE=true from Lab 0.4), and any production R2 key pushed in a PR is already compromised in Git history so it must be revoked/rotated immediately — running local dev/tests with live R2 keys left 98 stray test files on production storage on 10/10/2026. Likewise, ADRs are an immutable log: restore 0001 unchanged and mark it Superseded by a new ADR instead of deleting or editing it in place. Option A is the most tempting trap because remapping 5432 to 18754 still binds to 0.0.0.0, keeping .env leaves live keys exposed, and deleting old ADRs destroys decision history.|||Đáp án B đúng (Bài 0.3, Lab 0.4 và sự cố 10/10/2026 của cuongthai.com): thiếu 127.0.0.1 khiến Docker mở cổng ra 0.0.0.0 (ai chung Wi-Fi trường cũng quét thấy). Hơn nữa, tệp .env TUYỆT ĐỐI không được commit lên Git (chỉ commit .env.example hộp cát với STORAGE_MODE=local_sandbox & EMAIL_MODE=console_sandbox ở Bài 0.3 / SANDBOX_MODE=true ở Lab 0.4), và khoá R2 production đã đẩy lên PR coi như đã lộ trong lịch sử Git nên phải thu hồi và xoay khoá ngay — chạy dev/test bằng khoá R2 thật từng để lại 98 tệp rác trên production ngày 10/10/2026. Tương tự, ADR là sổ nhật ký bất biến: phải khôi phục 0001 giữ nguyên nội dung rồi tạo ADR mới liên kết chéo Superseded by / Supersedes. Phương án A dễ đánh lừa nhất vì đổi 5432 sang 18754 mà thiếu 127.0.0.1 vẫn lộ ra 0.0.0.0, giữ .env trong PR làm lộ khoá thật, còn xoá ADR cũ làm đứt lịch sử."
          },
          {
            "question": "Two hours before the Sprint 0 review (Lab 0.4), the CI fitness gate (01-audit-starter.ts) fails with:\n[FAIL] G4_MODULE_AND_DOMAIN_BOUNDARY\n  - modules/booking/application/book-slot.ts: cross-module import must target \"equipment/public-api.ts\", got \"../../equipment/internal/stock-table.ts\"\nA teammate suggests adding book-slot.ts to an ignore list in 01-audit-starter.ts so CI turns green in time. What should you do?|||Hai tiếng trước buổi review Sprint 0 (Lab 0.4), cổng kiểm thể trạng CI (01-audit-starter.ts) báo đỏ:\n[FAIL] G4_MODULE_AND_DOMAIN_BOUNDARY\n  - modules/booking/application/book-slot.ts: cross-module import must target \"equipment/public-api.ts\", got \"../../equipment/internal/stock-table.ts\"\nMột thành viên đề xuất thêm book-slot.ts vào danh sách bỏ qua trong 01-audit-starter.ts cho CI xanh kịp giờ. Bạn nên làm gì?",
            "options": [
              "Add book-slot.ts to the ignore list now and promise verbally to clean it up after Sprint 4, because passing the Sprint 0 demo on time is the top priority for the team|||Thêm book-slot.ts vào danh sách bỏ qua ngay lúc này rồi hẹn miệng dọn lại sau Sprint 4, vì qua buổi demo Sprint 0 đúng hạn là ưu tiên số một của đội",
              "Disable Gate 4 permanently across the repository and rely on an exported PNG C4 diagram in Google Docs to remind teammates not to import internal module files|||Tắt vĩnh viễn Cổng 4 trên toàn bộ repo và dựa vào tấm ảnh PNG sơ đồ C4 trong Google Docs để nhắc các bạn trong nhóm không import tệp nội bộ",
              "Merge equipment and booking into one shared folder with no public-api.ts boundary so relative imports stay inside a single directory and never trigger Gate 4|||Gộp luôn equipment và booking vào chung một thư mục không có cổng public-api.ts để mọi import tương đối nằm cùng chỗ và không bao giờ dính Cổng 4",
              "Keep the fitness rule intact, expose the needed call through equipment/public-api.ts (like a module root package or @NamedInterface in Spring Modulith), update book-slot.ts, and re-run CI|||Giữ nguyên luật fitness, mở đúng hàm cần gọi qua equipment/public-api.ts (như package gốc hoặc @NamedInterface bên Spring Modulith), sửa book-slot.ts rồi chạy lại CI"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lab 0.4): bypassing or weakening a fitness gate (\"fixing the thermometer to pretend the fever is gone\") defeats automated architecture protection — the first shortcut gets copied into every future feature branch. Exposing the call through equipment/public-api.ts takes minutes and preserves clean boundaries in both Node.js and Spring Modulith/ArchUnit. Option A is the most tempting trap under deadline pressure, because undocumented verbal promises to fix shortcuts almost always become permanent coupling.|||Đáp án D đúng (Lab 0.4): nới luật hay thêm ngoại lệ bỏ qua file lỗi (\"sửa nhiệt kế để tưởng hết sốt\") phá hỏng hoàn toàn ý nghĩa của fitness function — một đường tắt được châm chước sẽ bị mọi nhánh tính năng sau chép theo. Đưa hàm cần gọi ra equipment/public-api.ts chỉ mất vài phút mà vẫn giữ sạch ranh giới module ở cả Node.js lẫn Spring Modulith/ArchUnit. Phương án A là bẫy dễ sa vào nhất khi sát hạn nộp, vì lời hẹn miệng \"sau này sửa\" hầu như luôn biến thành nợ kiến trúc vĩnh viễn."
          }
        ]
      },
    },
  ],
};
