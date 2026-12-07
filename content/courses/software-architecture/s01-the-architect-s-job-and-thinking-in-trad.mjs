/**
 * software-architecture — Chapter 1 — The architect’s job and thinking in trade-offs / Chương 1 — Việc của kiến trúc sư và tư duy đánh đổi
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-software-architecture/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-02T02:24. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — The architect’s job and thinking in trade-offs|||Chương 1 — Việc của kiến trúc sư và tư duy đánh đổi",
  description: "Kiến trúc sư làm gì, đặc tính kiến trúc, và vì sao mọi thứ đều là đánh đổi.",
  lessons: [
    {
      title: "1.1 — What counts as architecture: structure, characteristics, decisions, principles|||1.1 — Thế nào là kiến trúc: cấu trúc, đặc tính, quyết định, nguyên tắc",
      slug: "swarch-1-1-dinh-nghia",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân định rõ bốn chiều kiến trúc theo Richards & Ford, ranh giới thực tế giữa kiến trúc và thiết kế chi tiết, kèm thí nghiệm chạy thật về các quyết định khó đổi trong LabFlow AI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Foundations of Software Architecture</span>
<h2>Architecture is not just boxes on a slide — it is structure, characteristics, hard decisions, and guiding principles</h2>
<p class="lead">Ask ten backend developers to define "software architecture" and you will get ten different answers — from "the folder layout" to "whether we use microservices". This lesson replaces guesswork with Mark Richards and Neal Ford’s four-dimensional model, draws a practical boundary between <strong>architecture</strong> and <strong>detailed design</strong> using a three-question filter, and proves with runnable Node.js and Java 21 code why certain choices in <strong>LabFlow AI</strong> become ten to forty times more expensive if you postpone them.</p>

<div class="callout ok"><p>↪ Already covered on the platform: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-bat-dau-tai-day">SWD392 — Start here (1/2)</a> introduces the short textbook glossaries for architecture, design, coupling, cohesion, and information hiding; <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Team Project 5.1 — Choosing an architecture</a> compares monolith vs. microservices for a capstone; and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Software Teamwork 5.2 — Writing ADRs</a> walks through writing your first ADR. We will <strong>not</strong> repeat those introductions — here we go deep into the four-dimensional definition, the continuum between architecture and detailed design, hard decisions vs. soft principles, and automated enforcement on LabFlow.</p></div>

<h3>1. Why one-line definitions fail — and Richards &amp; Ford’s four dimensions</h3>
<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Section 0</a>, we started with a memorable everyday shortcut: <em>architecture is the set of decisions that are hard to change later</em> (like the load-bearing columns and plumbing risers of a building, versus the paint color on a bedroom wall). That shortcut builds great intuition, yet on a real engineering team it is too narrow by itself. Suppose a teammate asks: "Okay, we drew a box diagram — are we done with architecture?" No. A box diagram captures only <strong>one</strong> of the four dimensions.</p>

<p>In <em>Fundamentals of Software Architecture</em> (2020), Mark Richards and Neal Ford define software architecture across <strong>four interconnected dimensions</strong>. Think of designing a new university campus dormitory instead of just sketching its floor plan:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Structure — the overall style &amp; macro layout</div><div class="lz-nsub">The architectural style(s) organizing the system — e.g., layered, modular monolith, microkernel, event-driven, or microservices. <em>Dormitory analogy:</em> choosing a single 6-story block with separated wings vs. five detached pavilions.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Architecture Characteristics — the "-ilities" that define success</div><div class="lz-nsub">Non-functional success criteria the system must support alongside features: availability, scalability, auditability, security, deployability, testability. <em>Dormitory analogy:</em> earthquake rating, soundproofing, fire-exit time, and monthly operating cost (you cannot maximize all of them at once).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Architecture Decisions — hard rules &amp; explicit constraints</div><div class="lz-nsub">Mandatory "must / must not" rules that shape how the system is built and define what is permitted — recorded in ADRs and enforced in CI whenever possible. <em>Dormitory analogy:</em> building code rules ("no contractor may drill through load-bearing beam B2 without structural-engineer sign-off").</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Design Principles — guiding heuristics where rules cannot cover every case</div><div class="lz-nsub">Flexible "prefer / aim for" guidelines that steer daily engineering judgment when a hard rule would be too rigid. <em>Dormitory analogy:</em> construction handbook ("prefer modular wall panels so rooms can be reconfigured easily, unless a wet-zone pipe requires concrete").</div></div></div>
</div>

<p>Notice why all four dimensions matter together. If a team only specifies <strong>Structure</strong> ("LabFlow is a Modular Monolith") without <strong>Characteristics</strong> (what load, what timeout budget, what data integrity guarantees?), nobody knows <em>why</em> that structure was chosen. If they list characteristics without <strong>Decisions</strong> (enforceable boundary rules), a stressed developer two nights before the sprint demo will import another module’s internal database table directly and turn the modular monolith into tangled spaghetti. And if they write only rigid rules without <strong>Principles</strong>, the team either freezes waiting for approval on every small choice or ignores the rulebook completely.</p>

<p>We will dedicate <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Lesson 1.2</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a> to extracting and testing <strong>Architecture Characteristics</strong>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Chapters 3–4</a> to choosing <strong>Structure</strong>. In this lesson, let us sharpen the two distinctions that trip up interns and mid-level developers most often: <strong>Decision vs. Principle</strong> and <strong>Architecture vs. Detailed Design</strong>.</p>

<h3>2. Architecture Decisions (hard rules) vs. Design Principles (soft guidelines)</h3>
<p>Students frequently blur these two dimensions into one messy "coding conventions" wiki page. In production teams, separating them changes how code reviews and CI pipelines behave:</p>

<table>
<thead>
<tr><th>Criterion</th><th>Architecture Decision (Hard Rule)</th><th>Design Principle (Soft Guideline)</th></tr>
</thead>
<tbody>
<tr><td>Modal verb</td><td><strong>MUST / MUST NOT</strong> (creates a hard constraint).</td><td><strong>PREFER / STRIVE TO</strong> (guides judgment).</td></tr>
<tr><td>How it is checked</td><td>Automated <strong>fitness function</strong> in CI (build fails red) or mandatory ADR gate.</td><td>Human discussion in PR code review and design walkthroughs.</td></tr>
<tr><td>Handling exceptions</td><td>Requires a formal, time-boxed <strong>variance</strong> (temporary waiver with owner &amp; expiry date).</td><td>Developer leaves a short rationale comment in the PR/code explaining the context.</td></tr>
<tr><td>LabFlow example</td><td>"Every LLM call MUST go through <code>ai-gateway/</code> with a task-to-model table and daily cost cap."</td><td>"Prefer asynchronous domain events for cross-module notifications when no immediate reply is needed."</td></tr>
<tr><td>Real <code>cuongthai.com</code> example</td><td>"Never run production deploys on git push to <code>main</code>; deploy only via one manual script pinned to an exact commit SHA."</td><td>"Keep background AI features off by default and route cheap machine-read tasks to cheaper models."</td></tr>
</tbody>
</table>

<p><strong>What if…?</strong> Suppose you have a hard rule in LabFlow: <em>"Only <code>ai-gateway/</code> may call external LLM HTTP APIs."</em> Now a teammate wants to spend one week benchmarking a brand-new streaming endpoint before building full gateway support. Without a <strong>variance</strong> mechanism, the teammate faces two bad options: either delete your CI rule (breaking protection for everyone) or waste three days building abstractions for a throwaway experiment. With a formal variance, you allow the exception for <em>one specific file</em>, assign an owner, and attach an expiry date — once that date passes, CI turns red automatically until the code moves into the gateway or gets deleted.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Identify the need</span><span class="lz-d">A developer hits a real constraint where a hard Architecture Decision blocks a justified spike or legacy workaround.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Verify trade-offs</span><span class="lz-d">Confirm the risk is bounded (e.g., behind a feature flag or sandbox key) and does not expose production data.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Grant timed variance</span><span class="lz-d">Record owner, scope, reason, and expiry date in the ADR/rule config — never silently disable the global guard.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Expire &amp; close</span><span class="lz-d">Before the expiry date, either refactor to comply or promote the lesson into a new ADR that supersedes the old rule.</span></div>
</div>

<h3>3. Architecture vs. Detailed Design: a continuum, not a brick wall</h3>
<p>Older textbooks often drew a rigid horizontal line: <em>"Architects sit upstairs making architecture; developers sit downstairs writing detailed design and code."</em> Richards &amp; Ford show why that one-way wall fails in real companies: when architects hand down diagrams without feedback from code, assumptions collide with real framework limits, database locks, and deployment bugs — and developers silently work around the diagram until the documentation becomes fiction.</p>

<p>Instead of a brick wall, think of <strong>Architecture</strong> and <strong>Detailed Design</strong> as a <strong>continuum with two-way feedback</strong>, ordered by <em>cost of reversal</em> and <em>blast radius</em>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Macro Architecture</span><span class="lz-v">System boundaries, deployment topology, data ownership per module, sync vs. async integration, auth &amp; tenancy model. Changing after 6 months requires migrations, contract versions, and multi-team coordination.</span></div>
<div class="lz-layer"><span class="lz-k">Structural Decisions</span><span class="lz-v">Public module contracts (<code>public-api.ts</code>), UTC timestamp &amp; ID formats, single AI gateway + cost ceilings, DB uniqueness constraints. Recorded in ADRs and guarded by CI tests.</span></div>
<div class="lz-layer"><span class="lz-k">Shared Design Principles</span><span class="lz-v">Prefer async events across modules, keep controllers thin, validate value objects at the boundary, fail closed on unknown roles. Enforced via PR review &amp; templates.</span></div>
<div class="lz-layer"><span class="lz-k">Detailed Design</span><span class="lz-v">Class decomposition inside one module, choosing a GoF Strategy vs. a small function map, naming private helpers, choosing <code>Map</code> vs. plain object in a local formatter. Cheap to refactor in a single 15-minute PR.</span></div>
</div>

<p>How do you decide <em>quickly</em> during a meeting or pull request whether a choice belongs to architecture or detailed design? Run the <strong>three-question filter</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Reversibility cost</span><span class="lz-d">If we change our mind 6 months after launch, do we need a database migration, a breaking API version, or coordinated redeploys?</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Characteristic impact</span><span class="lz-d">Does this choice directly move a core "-ility" (availability, latency, security, data consistency, cost, deployability)?</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Blast radius</span><span class="lz-d">Does it cross module boundaries, external clients (web/mobile/IoT), or team ownership — or stay hidden inside one file?</span></div>
<div class="lz-step"><span class="lz-k">Verdict</span><span class="lz-t">Act proportionately</span><span class="lz-d">Yes to 2–3 questions → <strong>Architecture</strong> (write an ADR + add a CI guard if hard). Yes to 1 question → <strong>Borderline</strong> (guide with a soft <strong>Design Principle</strong> and settle in PR review instead of a hard CI block). No to all 3 → <strong>Detailed Design</strong> (decide in the PR).</span></div>
</div>

<p><strong>Crucial nuance — architecture is context-dependent.</strong> Martin Fowler often quotes Ralph Johnson’s practical observation: <em>"Architecture is about the important stuff — whatever that is."</em> A detail that is trivial in one system becomes architectural in another. Picking a date format inside a throwaway admin CSV script is detailed design. Picking how timestamps are stored and compared across LabFlow’s room-booking database, mobile app, and IoT sensor logs is <strong>architecture</strong> — get it wrong and two students book the same laboratory at the exact same physical hour.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating everything as architecture (analysis paralysis) OR treating everything as "just code details" (cowboy coding).</strong> If you require a formal ADR and committee review to pick a local variable structure or split a 50-line helper, your team will drown in paperwork and miss deadlines. Conversely, if you wave off database constraints, ID formats, auth placement, and sync-vs-async AI flows as "implementation details we can tidy up later", you lock in bugs that cost weeks of risky production migration to undo. Use the three-question filter to spend heavy thinking only where reversal is expensive.</p></div>

<h3>4. Hard-to-change decisions in LabFlow AI (and real lessons from cuongthai.com)</h3>
<p>Let us map six concrete choices from <strong>LabFlow AI</strong> (lab booking, equipment checkout, IoT telemetry, AI rubric assistant) onto Richards &amp; Ford’s four dimensions and examine what breaks if you treat an architectural decision like a casual coding detail:</p>

<table>
<thead>
<tr><th>Choice in LabFlow AI</th><th>4D Dimension</th><th>Architecture or Detailed Design?</th><th>Why changing it at Month 6 hurts (or does not)</th></tr>
</thead>
<tbody>
<tr><td><strong>C1.</strong> Modular Monolith with separate table ownership for <code>booking</code> &amp; <code>equipment</code></td><td>Structure</td><td><strong>Architecture</strong></td><td>Once 20 routes JOIN directly across tables, splitting ownership requires rewriting SQL queries, foreign keys, and transaction scopes.</td></tr>
<tr><td><strong>C2.</strong> Fault tolerance &amp; responsiveness in AI grading — zero lost submissions even when an LLM takes &gt;100–125s (driving a <code>202 Accepted</code> + queue/stream design)</td><td>Characteristics</td><td><strong>Architecture</strong></td><td>Cloudflare drops synchronous HTTP requests past ~100–125s (HTTP 524). Treating this quality commitment as an afterthought forces a late switch from sync to async that breaks frontend contracts, polling UI, and job-state tables.</td></tr>
<tr><td><strong>C3.</strong> Single <code>ai-gateway</code> with <code>task → model</code> table &amp; daily spending caps</td><td>Architecture Decision</td><td><strong>Architecture</strong></td><td>If five modules hard-code vendor SDK calls directly, swapping a misbehaving model or capping costs during a spike means patching and redeploying everywhere.</td></tr>
<tr><td><strong>C4.</strong> UTC ISO-8601 timestamps + DB <code>UNIQUE (room_code, slot_start_utc)</code> + non-sequential IDs</td><td>Architecture Decision</td><td><strong>Architecture</strong></td><td>Fixing double-booked historical rows and changing exposed integer IDs (<code>/bookings/1</code>) breaks mobile clients, printed QR codes, and audit logs.</td></tr>
<tr><td><strong>C5.</strong> Prefer async domain events for cross-module notifications when no immediate reply is needed</td><td>Design Principle</td><td><strong>Borderline (Guideline)</strong></td><td>Applied by default across modules; individual use cases that genuinely require synchronous reads document a short exception in PR review.</td></tr>
<tr><td><strong>C6.</strong> Use <code>Map</code> vs. plain object to look up 20 room names inside one CSV export helper</td><td>N/A</td><td><strong>Detailed Design</strong></td><td>Invisible outside one private function; zero impact on data, contracts, or other modules. Refactor in 15 minutes whenever you want.</td></tr>
</tbody>
</table>

<p><strong>Attacker / security angle: what happens when teams demote security boundaries to "coding details"?</strong> In many student and junior Express/Spring projects, developers leave two choices to individual route authors: (1) auto-increment integer IDs (<code>1, 2, 3…</code>) exposed directly in URLs, and (2) remembering to attach an ownership check inside every controller. An attacker only needs one newly added endpoint where a tired teammate forgot the ownership check — then loops <code>GET /api/bookings/1</code>, <code>2</code>, <code>3</code>… to harvest every student’s schedule (<strong>IDOR — Insecure Direct Object Reference</strong>). Making <em>non-sequential public IDs + mandatory auth policy at the boundary</em> a hard <strong>Architecture Decision</strong> (checked by CI — see <a href="/courses/authentication/learn?lessonSlug=auth-9-7-lab-can">Authentication Lab 9</a>) eliminates an entire class of mistakes instead of hoping nobody gets tired.</p>

<div class="note-ct"><p><strong>Real four-dimensional architecture on <code>cuongthai.com</code>:</strong> Even a single-VPS production system (Cloudflare → nginx → Docker Compose on a 6 GB RAM VPS running Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, plus Cloudflare R2) lives by all four dimensions. <em>Structure &amp; deployment decision:</em> Docker images are built on a home machine (12 cores / 31 GB RAM) and pulled onto the VPS — because building directly on the 6 GB VPS previously hit OS out-of-memory kills (<code>exit 137</code>) and swelled build cache to 7.6 GB on the same disk hosting PostgreSQL. <em>AI gateway decisions &amp; principles:</em> all LLM traffic goes through one gateway; models are assigned <strong>by task, not by module</strong> (changeable via environment variables without editing business code); background AI jobs stay <strong>off by default</strong>; and spending caps use two tiers (soft cap cuts background jobs, hard cap cuts everything). Real measurements on that gateway also proved why architecture must verify assumptions with data: a model that looked cheaper per single request turned out far more expensive inside a tool-calling loop due to hidden wrapper tokens, and one retired model ignored <code>max_tokens</code> entirely — rendering naive single-layer cost caps useless. Finally, Cloudflare’s ~100–125s request cutoff (error 524) forced long AI tasks off synchronous HTTP requests (see <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1</a>).</p></div>

<p>At industry scale, the same four-dimensional balance appears in public engineering postmortems. In <em>Deconstructing the Monolith</em> (2019, official <a href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">Shopify Engineering blog</a>), Shopify kept a monolithic deployment <strong>Structure</strong> to protect developer productivity (<strong>Characteristic</strong>) while introducing strict component boundaries and automated tooling (<strong>Architecture Decisions</strong>). Conversely, in <em>Goodbye Microservices</em> (2018, official <a href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">Segment blog</a>), Segment described how operating too many fine-grained services damaged team velocity and operational stability, leading them to consolidate parts of their data pipeline back into a single service. Neither team worshiped a style — both aligned structure, decisions, and principles with the characteristics that actually mattered to them.</p>

<h3>5. Run it yourself: proving 4D classification, hard-to-change data traps, and CI guards</h3>
<p>Architecture stops feeling abstract the moment you execute it. All four demos below run locally with zero external packages on Node 22+ (files with <code>.ts</code> run directly by default from Node <code>22.18</code> / <code>23.6+</code>; on older Node 22 releases add <code>--experimental-strip-types</code>; <code>node:sqlite</code> requires no flag from Node <code>22.13+</code>) and JDK 21.</p>

<h4>Demo 1 — Scoring LabFlow choices across 4 dimensions &amp; Architecture vs. Design</h4>
<p>Run the classifier script (note: the 1–5 scores and Week-1 vs. Month-6 hour estimates are transparent pedagogical assumptions — edit the array for your own capstone and re-run):</p>
<pre><code class="language-bash">node chay/swarch-1-1-dinh-nghia/01-four-dimensions-evaluator.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-1-dinh-nghia/01-four-dimensions-evaluator.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Weighted 3-question filter: Reversibility (2x) + Quality Impact (2x) + Blast Radius (1x)</span>
function classify(c: CandidateChoice) {
  const score = c.reversibilityCost * 2 + c.qualityImpact * 2 + c.blastRadius;
  const ratio = Number((c.month6ChangeHours / c.week1EffortHours).toFixed(1));
  if (score &gt;= 18) {
    return { bucket: 'ARCHITECTURE (ADR + CI/Review gate)', score, ratio };
  }
  if (score &gt;= 11) {
    return { bucket: 'BORDERLINE (Design Principle / PR Review)', score, ratio };
  }
  return { bucket: 'DETAILED DESIGN (Local code choice)', score, ratio };
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — logic output is deterministic):</p>
<div class="out">=== LabFlow 4-Dimensions &amp; Architecture-vs-Design Classifier ===
Formula: score = 2*Reversibility + 2*QualityImpact + BlastRadius (max 25)

[C1] Modular Monolith with separate table ownership for booking &amp; equipment
     4D Dimension : Structure
     Scores (R/Q/B): 5/4/5 -&gt; Total 23/25
     Change Cost   : Week 1 = 6h -&gt; Month 6 = 160h (26.7x)
     Classification: ARCHITECTURE (ADR + CI/Review gate)

[C2] Fault tolerance &amp; responsiveness in AI grading: zero lost submissions if LLM exceeds 100-125s (drives 202 + queue)
     4D Dimension : Characteristics
     Scores (R/Q/B): 4/5/4 -&gt; Total 22/25
     Change Cost   : Week 1 = 8h -&gt; Month 6 = 80h (10x)
     Classification: ARCHITECTURE (ADR + CI/Review gate)

[C3] All LLM calls MUST go through one ai-gateway with task-&gt;model routing &amp; cost caps
     4D Dimension : Architecture Decision
     Scores (R/Q/B): 4/5/4 -&gt; Total 22/25
     Change Cost   : Week 1 = 5h -&gt; Month 6 = 72h (14.4x)
     Classification: ARCHITECTURE (ADR + CI/Review gate)

[C4] Store booking slots in UTC ISO-8601 + DB UNIQUE constraint preventing double booking
     4D Dimension : Architecture Decision
     Scores (R/Q/B): 5/5/4 -&gt; Total 24/25
     Change Cost   : Week 1 = 3h -&gt; Month 6 = 120h (40x)
     Classification: ARCHITECTURE (ADR + CI/Review gate)

[C5] Prefer async domain events for cross-module notifications when no immediate reply is needed
     4D Dimension : Design Principle
     Scores (R/Q/B): 3/4/3 -&gt; Total 17/25
     Change Cost   : Week 1 = 2h -&gt; Month 6 = 24h (12x)
     Classification: BORDERLINE (Design Principle / PR Review)

[C6] Use Map instead of a plain object to look up 20 room names inside one CSV helper
     4D Dimension : N/A (Detailed Design)
     Scores (R/Q/B): 1/1/1 -&gt; Total 5/25
     Change Cost   : Week 1 = 0.5h -&gt; Month 6 = 0.5h (1x)
     Classification: DETAILED DESIGN (Local code choice)

Summary: 4 Architecture | 1 Borderline Principle | 1 Detailed Design</div>

<h4>Demo 2 — Seeing a hard-to-change LabFlow bug happen live on <code>node:sqlite</code></h4>
<p>Now run Demo 2 to see why <code>C4</code> (timestamp normalization + database uniqueness + non-sequential IDs + boundary auth gate) is a genuine architectural decision, not a minor detail:</p>
<pre><code class="language-bash">node chay/swarch-1-1-dinh-nghia/02-hard-to-change-labflow.ts</code></pre>

<p>Key excerpt from <code>chay/swarch-1-1-dinh-nghia/02-hard-to-change-labflow.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Architecture upfront: enforce UTC offset + DB UNIQUE constraint + UUID + owner auth gate</span>
db.exec(&#96;
  CREATE TABLE bookings_arch (
    id TEXT PRIMARY KEY,
    room_code TEXT NOT NULL,
    slot_start_utc TEXT NOT NULL,
    student_id TEXT NOT NULL,
    UNIQUE (room_code, slot_start_utc)
  );
&#96;);

function normalizeSlotToUtc(rawSlot: string): string {
  if (!/(Z|[+-]&#92;d{2}:&#92;d{2})&#36;/.test(rawSlot)) {
    throw new Error(&#96;AMBIGUOUS_TIMEZONE: "&#36;{rawSlot}" must include explicit offset or Z&#96;);
  }
  const d = new Date(rawSlot);
  if (Number.isNaN(d.getTime())) throw new Error(&#96;INVALID_TIMESTAMP: "&#36;{rawSlot}"&#96;);
  return d.toISOString();
}</code></pre>

<p>Real output from one run on the authoring machine (macOS arm64, Node v26.8.1 — the generated UUID will differ on your run):</p>
<div class="out">=== 1. Naive Design (No Data/Boundary Architecture Decisions) ===
Student A books LAB-B204 (09:00 local)       : {"ok":true,"id":1}
Student B books LAB-B204 (09:00+07:00 ISO)   : {"ok":true,"id":2}
Rows in bookings_naive for same physical slot: 2 (DOUBLE BOOKING!)
Attacker probes sequential id=1 without auth : {"id":1,"room_code":"LAB-B204","slot_label":"2026-12-10 09:00","student_id":"SE180101"}

=== 2. Architecture Decisions Upfront (UTC + DB UNIQUE + UUID + Auth Gate) ===
Ambiguous local time rejected                : AMBIGUOUS_TIMEZONE: "2026-12-10 09:00" must include explicit offset or Z
Student A books (+07:00 -&gt; UTC)              : {"ok":true,"id":"bk_2eaf4f70-17f5-4f04-8649-b00b686fea38","slotUtc":"2026-12-10T02:00:00.000Z"}
Student B books same instant in Z (UTC)      : {"ok":false,"reason":"SLOT_CONFLICT_DB_CONSTRAINT","slotUtc":"2026-12-10T02:00:00.000Z"}
Rows in bookings_arch for same physical slot : 1 (CONSISTENT)
Other student probes booking via Auth Gate   : {"status":403,"error":"FORBIDDEN_OWNER_MISMATCH"}
Owner reads booking via Auth Gate            : {"status":200,"room":"LAB-B204"}</div>

<p>Look closely at Part 1 vs. Part 2. In Part 1, <code>2026-12-10 09:00</code> and <code>2026-12-10T09:00+07:00</code> represent the <strong>exact same instant</strong> in Ho Chi Minh City, yet the naive <code>SELECT</code> string check let both rows slip into <code>bookings_naive</code> — and an unauthenticated probe of sequential <code>id=1</code> leaked Student A’s booking. In Part 2, normalizing to <code>2026-12-10T02:00:00.000Z</code> combined with a database <code>UNIQUE (room_code, slot_start_utc)</code> constraint stopped the second booking at the storage layer, while UUID + owner check returned <code>403 FORBIDDEN_OWNER_MISMATCH</code>.</p>

<h4>Demo 3 — Automated fitness test distinguishing Hard Decisions from Soft Principles</h4>
<p>Rules written only in a slide deck die within two sprints. Demo 3 scans real TypeScript modules under <code>chay/swarch-1-1-dinh-nghia/labflow-sample/src/modules/</code> using Node’s built-in <code>node:test</code> runner: three <strong>Hard Decisions</strong> (<code>D1</code> no cross-module <code>internal/</code> import, <code>D2</code> single <code>ai-gateway</code>, <code>D3</code> explicit <code>authPolicy</code>) fail the build on <code>bad-shortcut-handler.ts</code>, whereas soft <strong>Design Principle</strong> <code>P1</code> (prefer async cross-module calls) allows a documented <code>@principle-exception(P1)</code> comment on <code>good-handler.ts</code>:</p>
<pre><code class="language-bash">node --test chay/swarch-1-1-dinh-nghia/03-decision-vs-principle-fitness.test.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-1-dinh-nghia/03-decision-vs-principle-fitness.test.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Hard Decisions fail CI; Soft Principle P1 allows a documented @principle-exception(P1)</span>
if (/from&#92;s+['"]&#92;.&#92;.&#92;/[^/]+&#92;/internal&#92;//.test(content)) {
  violations.push({
    rule: 'D1_NO_CROSS_MODULE_INTERNAL_IMPORT',
    file: relFile,
    detail: 'Must import via ../&lt;module&gt;/public-api.ts instead of internal/',
  });
}
if (!relFile.startsWith('ai-gateway/') &amp;&amp; /api&#92;.openai&#92;.com|api&#92;.anthropic&#92;.com/.test(content)) {
  violations.push({
    rule: 'D2_SINGLE_AI_GATEWAY',
    file: relFile,
    detail: 'Direct vendor LLM URL forbidden outside ai-gateway/ (must use callLlmByTask)',
  });
}
if (relFile.endsWith('-handler.ts') &amp;&amp; !/export&#92;s+const&#92;s+authPolicy&#92;s*=/.test(content)) {
  violations.push({
    rule: 'D3_EXPLICIT_AUTH_POLICY',
    file: relFile,
    detail: 'Handler missing exported authPolicy declaration (risk of unprotected endpoint)',
  });
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — duration will vary on your machine):</p>
<div class="out">✔ Hard Decisions PASS on compliant booking/good-handler.ts (with documented P1 exception) (0.703ms)
✔ Hard Decisions CATCH all 3 violations on booking/bad-shortcut-handler.ts (0.525958ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 85.942458</div>

<h4>Spring Boot &amp; Java 21 counterpart (runnable JDK 21 + ArchUnit illustration)</h4>
<p>If your team works on Java 21 + Spring Boot (common on FPT Software ODC projects), the exact same separation applies. First, run the pure JDK 21 guard showing how a <strong>Hard Decision</strong> fails CI unless an active, time-boxed <strong>Variance</strong> exists, while a <strong>Design Principle</strong> emits an advisory without breaking the build:</p>
<pre><code class="language-bash">java chay/swarch-1-1-dinh-nghia/04-JavaArchDecisionGuard.java</code></pre>

<p>Core excerpt from <code>chay/swarch-1-1-dinh-nghia/04-JavaArchDecisionGuard.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Java 21 record + enum distinguishing Hard Decisions (with scoped, timed variance) vs Principles</span>
record VarianceRequest(String ruleId, String targetClass, String owner, LocalDate expiresOn, String reason) {
    boolean isActive(LocalDate today) { return !today.isAfter(expiresOn); }
}

static String evaluateViolation(
        ArchRule rule, String className, List&lt;VarianceRequest&gt; variances, LocalDate today) {
    if (rule.kind() == RuleKind.DESIGN_PRINCIPLE) {
        return "ADVISORY (" + rule.id() + "): Discuss in PR review — build stays GREEN";
    }
    var activeVariance = variances.stream()
            .filter(v -&gt; v.ruleId().equals(rule.id())
                    &amp;&amp; v.targetClass().equals(className)
                    &amp;&amp; v.isActive(today))
            .findFirst();
    return activeVariance
            .map(v -&gt; "TEMP_VARIANCE (" + rule.id() + "): Allowed until " + v.expiresOn()
                    + " [owner=" + v.owner() + ", scope=" + v.targetClass() + "]")
            .orElse("CI_BLOCKED (" + rule.id() + "): Hard Decision violated — build FAILS");
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">=== Java 21 Counterpart: Hard Decision vs Design Principle Guard ===
Checking: com.labflow.booking.BookingController
  -&gt; CI_BLOCKED (D1_MODULE_BOUNDARY): Hard Decision violated — build FAILS
Checking: com.labflow.grading.SpikeClient
  -&gt; TEMP_VARIANCE (D2_SINGLE_AI_GATEWAY): Allowed until 2026-12-15 [owner=cuong, scope=com.labflow.grading.SpikeClient]
Checking: com.labflow.booking.BookingService
  -&gt; ADVISORY (P1_PREFER_ASYNC_EVENTS): Discuss in PR review — build stays GREEN</div>

<p>In a full Spring Boot project, you enforce <code>D1</code> and <code>D2</code> automatically with <strong>ArchUnit</strong> (covered in depth in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a> and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Solo Team Project 5.2</a>). <em>(This snippet is illustrative and not executed here — it requires a Spring Boot + ArchUnit Maven/Gradle project; the equivalent boundary check already ran live in Demo 3 and Demo 4 above.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + ArchUnit JUnit 5 test (not executed in this standalone lesson)</span>
@AnalyzeClasses(packages = "com.labflow")
class ArchitectureDecisionsTest {

    @ArchTest
    static final ArchRule d1_noInternalEquipmentAccess =
        noClasses().that().resideInAPackage("..booking..")
            .should().dependOnClassesThat().resideInAPackage("..equipment.internal..");

    @ArchTest
    static final ArchRule d2_singleAiGateway =
        noClasses().that().resideOutsideOfPackage("..aigateway..")
            .should().dependOnClassesThat().haveNameMatching(".*OpenAi.*|.*Anthropic.*");
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing eloquent "Architecture Principles" on Confluence and assuming the codebase will follow them.</strong> If a rule protects security, data consistency, or spending caps (<code>D1</code>–<code>D3</code>), calling it a "best practice" on a wiki page guarantees it will be broken during the next deadline crunch. Separate your list into two clear buckets: a <em>small</em> set of hard Architecture Decisions enforced automatically by CI (with a formal timed variance process), and a short list of Design Principles discussed constructively during PR reviews.</p></div>

<h3>6. Trade-offs and a ready-to-use ADR-0007 for LabFlow AI</h3>
<p>Even the discipline of classifying architecture into four dimensions has trade-offs — never apply heavy governance blindly:</p>
<ul>
<li><strong>What you gain:</strong> High-risk choices (data ownership, time/ID contracts, AI gateway, auth boundaries) get deliberate review, ADR history, and CI protection before reversal becomes painful; meanwhile, developers keep full speed on local detailed design without asking permission.</li>
<li><strong>What you pay:</strong> Writing ADRs, maintaining CI fitness tests, and managing temporary variances costs real engineering hours up front. Every hard rule also narrows developer freedom — too many hard rules create review bottlenecks and resentment.</li>
<li><strong>When NOT to use heavy rules or ADRs:</strong> A 48-hour hackathon prototype, a disposable one-off migration script, or local implementation choices inside one module (like <code>C6</code> in Demo 1) where reversal takes 15 minutes. Keep the hard-decision list small (typically 5–10 high-leverage rules for a capstone or small product) and let Design Principles handle the rest.</li>
</ul>

<p>Continuing LabFlow’s ADR log from <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Lab 0.4</a> (<code>ADR-0001</code>..<code>ADR-0006</code>), here is a complete, copy-ready <strong>ADR-0007</strong> capturing today’s boundary policy (you will go deeper into MADR and ADR lifecycle in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>):</p>
<pre><code class="language-text"># ADR-0007: Separate Hard Architecture Decisions from Soft Design Principles in LabFlow

- Status: Accepted (2026-12-02)
- Deciders: LabFlow Capstone Team (Backend &amp; Tech Lead)
- Related: ADR-0001 (Modular Monolith), ADR-0006 (Sprint 0 Baseline Gates)

## Context
During early LabFlow sprints, teammates debated which choices required team-wide sign-off
vs. individual PR autonomy. Treating time/ID formats and LLM gateway routing as "minor code
details" risks double bookings, IDOR leaks, and runaway AI costs; treating every local helper
choice as an architectural review slows delivery.

## Decision
1. Classify choices using the 3-question filter (reversibility cost, characteristic impact,
   blast radius) and Richards &amp; Ford’s four dimensions.
2. Enforce only high-leverage Hard Decisions automatically in CI (node:test / ArchUnit):
   - D1: Cross-module calls MUST go through &lt;module&gt;/public-api.ts (no internal/ imports).
   - D2: All LLM traffic MUST route through ai-gateway/ with task-&gt;model mapping &amp; cost caps.
   - D3: Every route handler MUST declare an explicit authPolicy; public IDs are non-sequential
         UUIDs; booking timestamps are normalized to UTC ISO-8601 with DB UNIQUE constraints.
3. Temporary exceptions require a time-boxed Variance (owner, scope, expiry date &lt;= 14 days).
4. Guidelines such as P1 ("prefer async events across modules") remain Design Principles:
   discussed in PR reviews and documented with @principle-exception comments when overridden.

## Alternatives Considered
- Option A (No hard CI rules, wiki principles only): Rejected — deadlines erode boundaries.
- Option B (Require architect sign-off on all design choices): Rejected — creates bottlenecks.

## Consequences
- Positive: Prevents costly Month-6 migrations and silent security regressions while keeping
  detailed design fast inside each module.
- Negative: Team must keep CI fitness rules updated and review expiring variances each sprint.</code></pre>

<h3>7. How this works at real companies</h3>
<ul>
<li><strong>The "two-way door vs. one-way door" habit:</strong> In product companies and senior design reviews, engineers explicitly label proposals as reversible ("two-way door" → ship fast, tweak in a PR) or hard-to-reverse ("one-way door" → write a short RFC/ADR first — see <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Lesson 12.2</a>).</li>
<li><strong>Golden Paths instead of policing:</strong> Good platform/architecture teams encode hard decisions into starter templates and shared libraries (e.g., an Express/Spring router wrapper that requires an <code>authPolicy</code> argument to even compile) so doing the right thing is easier than bypassing it (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-4-quan-tri">Lesson 12.4</a>).</li>
<li><strong>Surviving outsourcing deadlines (e.g., FPT Software ODC/Fixed-Price):</strong> When a client PM pushes to skip database constraints or bypass the gateway to hit a Friday demo, never argue in abstract theory. Show the <strong>reversal cost</strong> in sprint days and risk (e.g., "skipping UTC + DB UNIQUE saves 2 hours today, but cleaning duplicate bookings in production later costs a full sprint and customer refunds"). If the client still insists, file a <strong>time-boxed Variance</strong> signed by the PM so the debt stays visible instead of forgotten.</li>
<li><strong>Keeping architecture grounded in code:</strong> Architects who never read PRs or run tests drift into "ivory tower" diagrams. Reviewing real pull requests is the feedback loop that tells you when a hard rule is outdated and needs a new ADR.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT] "How is software architecture different from software design? Give a concrete example from your project."</strong>
  <ul>
  <li><em>Sample answer:</em> "They sit on a continuum ordered by how hard a choice is to reverse and how wide its blast radius is. In my LabFlow project, storing booking slots in UTC ISO-8601 with a database <code>UNIQUE</code> constraint and routing all LLM calls through one gateway are <strong>architecture</strong> — changing them six months later means migrating live data or breaking contracts. Choosing a <code>Map</code> vs. an object inside a single CSV formatter function is <strong>detailed design</strong> — I can refactor it in one 15-minute PR."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Could an ID format ever be detailed design instead of architecture?" → Yes: an internal temporary map key inside one function is detailed design; a public booking ID exposed in REST URLs, mobile caches, and QR codes is architecture.</li>
  <li><em>Common mistake:</em> Saying "architecture is drawing diagrams and design is writing code" — that reinforces the broken wall between architects and developers.</li>
  </ul>
</li>
<li><strong>[Fresher / 1–2 years] "What are the four dimensions of architecture according to Richards &amp; Ford, and how do Decisions differ from Principles?"</strong>
  <ul>
  <li><em>Sample answer:</em> "The four dimensions are <strong>Structure</strong> (the macro style like modular monolith or microservices), <strong>Architecture Characteristics</strong> (the driving <em>-ilities</em> like availability or auditability), <strong>Architecture Decisions</strong> (hard must/must-not constraints recorded in ADRs and enforced in CI), and <strong>Design Principles</strong> (guiding heuristics like preferring async events where rules cannot foresee every case). Decisions require a formal timed variance to bend; principles are weighed in code review."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Why not turn every principle into a hard CI rule?" → Too many rigid rules slow delivery and cause false positives, pushing developers to bypass or disable the whole CI check.</li>
  <li><em>Common mistake:</em> Mentioning only architectural styles (Structure) and forgetting characteristics, decisions, and principles.</li>
  </ul>
</li>
<li><strong>[1–2 years] "A teammate needs to break one of your team’s hard architecture rules for a one-week performance spike. What do you do?"</strong>
  <ul>
  <li><em>Sample answer:</em> "I would not silently disable the global CI guard, nor block a legitimate experiment for days. I verify the blast radius is isolated (sandbox credentials, no production PII), then grant a time-boxed <strong>variance</strong> scoped to that specific file with an owner and a 14-day expiry date — after which CI turns red automatically unless the code is refactored into the gateway or removed."</li>
  <li><em>Likely follow-up ("Why?"):</em> "What if the spike proves the original architecture decision was actually wrong?" → That is healthy feedback from code to architecture: we write a new ADR that explicitly marks the old ADR as <code>Superseded</code>.</li>
  <li><em>Common mistake:</em> Answering either "never allow exceptions" (rigid gatekeeper) or "just comment out the test for now" (permanent rot).</li>
  </ul>
</li>
<li><strong>[3+ years / Senior] "Tell me about a choice people treated as a small coding detail that turned into an expensive architectural problem."</strong>
  <ul>
  <li><em>Sample answer:</em> "Leaving long-running AI calls inside synchronous Express HTTP handlers looked like a normal controller choice until real traffic hit Cloudflare’s ~100–125s timeout (524) and provider 401 errors leaked straight to users. Turning it into an asynchronous <code>202 Accepted</code> + outbox/worker flow later touched API contracts, database job tables, and frontend polling states — proving it was an architectural decision driven by fault-tolerance and timeout characteristics from day one."</li>
  <li><em>Likely follow-up ("Why?"):</em> "How do you prevent your team from missing similar decisions next time?" → Run the 3-question filter during RFC kickoff (especially checking infrastructure timeouts, data invariants, and external vendor edges) and encode recurring boundaries into CI fitness functions.</li>
  <li><em>Common mistake:</em> Blaming individual junior developers instead of fixing the missing architectural boundary or CI check.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/swarch-1-1-dinh-nghia/01-four-dimensions-evaluator.ts</code>. Then add a 7th item <code>C7</code> from your own capstone topic (chosen in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Lesson 0.8</a>), assign honest 1–5 scores for <code>reversibilityCost</code>, <code>qualityImpact</code>, and <code>blastRadius</code>, and re-run to see which bucket it lands in.</li>
<li>Run <code>node chay/swarch-1-1-dinh-nghia/02-hard-to-change-labflow.ts</code> and observe both the double-booking bug in <code>bookings_naive</code> and the <code>403 FORBIDDEN_OWNER_MISMATCH</code> protection in <code>bookings_arch</code>.</li>
<li>Run <code>node --test chay/swarch-1-1-dinh-nghia/03-decision-vs-principle-fitness.test.ts</code>. Now open <code>chay/swarch-1-1-dinh-nghia/labflow-sample/src/modules/booking/good-handler.ts</code>, temporarily delete the line <code>export const authPolicy = ...</code>, re-run the test to watch <code>D3_EXPLICIT_AUTH_POLICY</code> turn red, then restore the line so both tests pass again.</li>
<li><em>(Optional Java 21 check)</em> Run <code>java chay/swarch-1-1-dinh-nghia/04-JavaArchDecisionGuard.java</code>, change <code>expiresOn</code> in <code>VarianceRequest</code> from <code>2026-12-15</code> to <code>2026-11-30</code>, and re-run to verify that an expired variance automatically flips from <code>TEMP_VARIANCE</code> to <code>CI_BLOCKED</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>01-four-dimensions-evaluator.ts</code> classifies your added <code>C7</code> choice cleanly, <code>03-decision-vs-principle-fitness.test.ts</code> fails when <code>authPolicy</code> is removed and passes (<code>pass 2 / fail 0</code>) once restored, and you can state out loud why <code>D1</code>–<code>D3</code> are Hard Decisions while <code>P1</code> is a Design Principle.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Architecture Structure</span><span class="v">The macro architectural style(s) organizing a system’s components and deployment units (e.g., modular monolith, microservices).</span></div>
<div class="kv"><span class="k">Architecture Characteristic</span><span class="v">A non-functional "-ility" (availability, security, auditability, deployability) that determines whether the system succeeds beyond features.</span></div>
<div class="kv"><span class="k">Architecture Decision</span><span class="v">A mandatory rule ("must / must not") constraining how the system is built, documented in an ADR and ideally verified in CI.</span></div>
<div class="kv"><span class="k">Design Principle</span><span class="v">A flexible guiding heuristic ("prefer / aim for") that steers engineering judgment where rigid rules would be too brittle.</span></div>
<div class="kv"><span class="k">Variance (Architectural Waiver)</span><span class="v">A formal, scoped, time-boxed exception to a hard Architecture Decision with an assigned owner and expiry date.</span></div>
<div class="kv"><span class="k">Reversibility Cost</span><span class="v">The effort and risk required to change a choice months after launch (migrations, contract breaks, multi-team coordination).</span></div>
<div class="kv"><span class="k">Blast Radius</span><span class="v">How many modules, clients, databases, or teams are impacted when a decision changes or breaks.</span></div>
<div class="kv"><span class="k">Detailed Design</span><span class="v">Local implementation choices hidden inside a single module or file that can be refactored cheaply without changing external contracts.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Software architecture has <strong>four dimensions</strong> (Richards &amp; Ford, 2020): <strong>Structure</strong>, <strong>Architecture Characteristics</strong>, <strong>Architecture Decisions</strong>, and <strong>Design Principles</strong> — a box diagram alone covers only the first.</li>
<li><strong>Architecture Decisions</strong> are hard rules enforced automatically in CI (with formal time-boxed <strong>variances</strong>); <strong>Design Principles</strong> are flexible guidelines weighed in PR reviews.</li>
<li><strong>Architecture</strong> and <strong>Detailed Design</strong> form a two-way continuum, not a brick wall between roles — separate them using the <strong>3-question filter</strong> (reversibility cost, characteristic impact, blast radius).</li>
<li>What counts as architecture is <strong>context-dependent</strong>: in LabFlow, UTC timestamps + DB <code>UNIQUE</code> constraints, non-sequential IDs + boundary auth policies, and a single LLM gateway are hard-to-change architectural choices, whereas local helper data structures are detailed design.</li>
<li>Over-governing trivial code slows teams down, while under-governing boundaries invites double bookings, IDOR leaks, and costly Month-6 migrations — keep hard rules few, high-leverage, and automated.</li>
<li>Next up: in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Lesson 1.2 — Architecture characteristics</a>, we zoom into Dimension 2 to extract hidden <em>-ilities</em> from requirements and choose the top three that truly drive LabFlow’s design (see also the <a href="/roadmap/software-architect">Software Architect Roadmap</a> and <a href="/roadmap/backend">Backend Roadmap</a>).</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Official community hub collecting ADR templates (Nygard, MADR), lifecycle guidance, and tooling for recording hard architectural decisions.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">The original short article introducing lightweight Architecture Decision Records stored right next to source code.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model — Simon Brown</span><span class="lc-sub">Official reference for visualizing structural boundaries cleanly at four zoom levels without confusing macro architecture and code details.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">Pragmatic 12-section documentation structure connecting quality goals, constraints, building blocks, and architectural decisions.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Automated Architecture Tests for Java</span><span class="lc-sub">Official documentation for turning hard Architecture Decisions into executable JUnit tests in Spring Boot CI pipelines.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Real-world case study aligning structure, developer productivity characteristics, and strict component boundary decisions.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Segment — Goodbye Microservices (2018)</span><span class="lc-sub">Real engineering post explaining how mismatched structural complexity hurt operational stability and why they consolidated back.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Nền móng Kiến trúc phần mềm</span>
<h2>Kiến trúc không chỉ là mấy ô vuông trên slide — đó là cấu trúc, đặc tính, quyết định cứng và nguyên tắc mềm</h2>
<p class="lead">Hỏi mười lập trình viên backend "kiến trúc phần mềm là gì", bạn sẽ nhận mười câu trả lời khác nhau — từ "cách chia thư mục" tới "dùng monolith hay microservices". Bài này thay cách hiểu mơ hồ đó bằng mô hình <strong>bốn chiều</strong> của Mark Richards &amp; Neal Ford, vẽ ranh giới thực tế giữa <strong>kiến trúc (architecture)</strong> và <strong>thiết kế chi tiết (detailed design)</strong> bằng phép thử ba câu hỏi, và chứng minh bằng mã Node.js / Java 21 chạy thật vì sao một vài quyết định trong <strong>LabFlow AI</strong> sẽ đắt gấp mười đến bốn mươi lần nếu bạn để tới tháng thứ sáu mới sửa.</p>

<div class="callout ok"><p>↪ Đã học ở trên web: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-bat-dau-tai-day">SWD392 — Bắt đầu tại đây (1/2)</a> đã giới thiệu bảng thuật ngữ ngắn về <em>software architecture</em>, <em>software design</em>, <em>coupling/cohesion</em> và che giấu thông tin; <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án một mình 5 vai 5.1 — Chọn kiến trúc có lập luận</a> đã so sánh monolith và microservices cho đồ án; và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Software Teamwork 5.2 — Ghi ADR</a> đã hướng dẫn viết tệp ADR đầu tiên. Bài này <strong>không</strong> giảng lại phần nhập môn đó — ta đi thẳng vào mô hình bốn chiều, phổ liên tục giữa kiến trúc và thiết kế chi tiết, phân định luật cứng với nguyên tắc mềm, và chạy kiểm chứng thật trên LabFlow.</p></div>

<h3>1. Vì sao một câu định nghĩa ngắn là chưa đủ — và bốn chiều của Richards &amp; Ford</h3>
<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Mục 0</a>, bạn đã có một câu nhớ đời thường rất trúng: <em>kiến trúc là những quyết định khó thay đổi về sau</em> (như vị trí cột chịu lực và đường ống kỹ thuật trong toà nhà, khác với màu sơn phòng ngủ). Câu đó giúp bạn có trực giác đúng ngay từ đầu, nhưng khi đi làm nhóm thật, nó vẫn hơi hẹp. Nếu một bạn trong đội hỏi: "Nhóm mình vẽ xong sơ đồ mấy khối hộp rồi, vậy là xong phần kiến trúc chưa?", câu trả lời là <strong>chưa</strong> — sơ đồ khối mới chỉ chạm tới <strong>một</strong> trong bốn chiều.</p>

<p>Trong cuốn <em>Fundamentals of Software Architecture</em> (2020), Mark Richards và Neal Ford định nghĩa kiến trúc phần mềm gồm <strong>bốn chiều gắn chặt với nhau</strong>. Hãy liên tưởng tới việc thiết kế một toà ký túc xá mới trong khuôn viên trường đại học, thay vì chỉ vẽ mỗi mặt bằng phòng:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Structure (Cấu trúc) — phong cách và bố cục vĩ mô</div><div class="lz-nsub">Các phong cách kiến trúc tổ chức hệ thống ở tầm lớn — ví dụ phân tầng (<em>layered</em>), nguyên khối theo module (<em>modular monolith</em>), microkernel, hướng sự kiện hay microservices. <em>Liên tưởng ký túc xá:</em> chọn xây một khối 6 tầng tách cánh rõ ràng hay 5 dãy nhà rời nối nhau bằng hành lang.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Architecture Characteristics (Đặc tính kiến trúc) — các "-ility" quyết định thành bại</div><div class="lz-nsub">Những tiêu chí phi chức năng hệ thống phải đạt song song với tính năng: tính sẵn sàng (<em>availability</em>), khả năng mở rộng (<em>scalability</em>), khả năng kiểm toán (<em>auditability</em>), bảo mật (<em>security</em>), khả năng triển khai (<em>deployability</em>), khả năng kiểm thử (<em>testability</em>). <em>Liên tưởng ký túc xá:</em> chuẩn chống động đất, cách âm, thời gian thoát hiểm và chi phí vận hành mỗi tháng — không thể tối đa tất cả cùng lúc.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Architecture Decisions (Quyết định kiến trúc) — luật cứng và ràng buộc rõ ràng</div><div class="lz-nsub">Các quy tắc bắt buộc ("phải làm / cấm làm") tạo khung giới hạn cho cả đội kỹ thuật — được ghi vào ADR và kiểm tự động trong CI khi có thể. <em>Liên tưởng ký túc xá:</em> quy chuẩn xây dựng bắt buộc ("cấm bất kỳ đội thợ nào tự khoan xuyên dầm chịu lực B2 khi chưa có chữ ký kỹ sư kết cấu").</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Design Principles (Nguyên tắc thiết kế) — kim chỉ nam mềm cho mọi tình huống</div><div class="lz-nsub">Các hướng dẫn ("nên ưu tiên") định hướng phán đoán hằng ngày của lập trình viên ở những chỗ bộ luật cứng không thể dự đoán hết. <em>Liên tưởng ký túc xá:</em> cẩm nang thi công ("ưu tiên dùng vách ngăn lắp ghép để sau dễ đổi công năng phòng, trừ khu vực ẩm ướt cần tường gạch chống thấm").</div></div></div>
</div>

<p>Hãy để ý vì sao bốn chiều này phải đi cùng nhau. Nếu đội chỉ chọn <strong>Cấu trúc</strong> ("LabFlow dùng Modular Monolith") mà bỏ trống <strong>Đặc tính</strong> (chịu bao nhiêu tải, trần thời gian chờ bao nhiêu giây, cần đảm bảo không đặt trùng phòng mức nào?), không ai biết <em>vì sao</em> lại chọn cấu trúc đó. Nếu liệt kê đặc tính mà thiếu <strong>Quyết định cứng</strong> (luật ranh giới kiểm được), chỉ cần hai đêm trước buổi bảo vệ đồ án, một thành viên vội vàng <code>import</code> thẳng bảng dữ liệu nội bộ của module khác là khối modular monolith lập tức mục thành mớ mì rối. Ngược lại, nếu mọi thứ đều biến thành luật cấm cứng nhắc mà thiếu <strong>Nguyên tắc mềm</strong>, đội sẽ tê liệt chờ duyệt từng dòng code hoặc bực bội tìm cách lách luật.</p>

<p>Ta sẽ dành trọn <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Bài 1.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a> để mổ xẻ cách rút và viết kịch bản đo cho <strong>Đặc tính kiến trúc</strong>, rồi sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Chương 3–4</a> để chọn <strong>Cấu trúc</strong>. Ở bài mở đầu Chương 1 này, ta làm sắc hai ranh giới khiến sinh viên và dev 1–2 năm hay vấp nhất: <strong>Quyết định cứng vs. Nguyên tắc mềm</strong> và <strong>Kiến trúc vs. Thiết kế chi tiết</strong>.</p>

<h3>2. Quyết định kiến trúc (luật cứng) vs. Nguyên tắc thiết kế (hướng dẫn mềm)</h3>
<p>Nhiều đội hay trộn hai chiều này vào chung một trang wiki "Coding Guidelines" dài dằng dặc. Ở công ty làm bài bản, tách rạch ròi hai thứ này quyết định trực tiếp việc <em>CI sẽ đánh đỏ PR hay chỉ nhắc góp ý</em>:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Architecture Decision (Quyết định cứng)</th><th>Design Principle (Nguyên tắc mềm)</th></tr>
</thead>
<tbody>
<tr><td>Động từ diễn đạt</td><td><strong>PHẢI / CẤM</strong> (tạo ràng buộc cứng).</td><td><strong>ƯU TIÊN / HƯỚNG TỚI</strong> (định hướng suy xét).</td></tr>
<tr><td>Cách kiểm soát</td><td><strong>Fitness function</strong> (hàm kiểm thể trạng kiến trúc) tự chạy trong CI (vi phạm là build đỏ) hoặc cổng duyệt ADR.</td><td>Trao đổi giữa người với người trong buổi review Pull Request và design review.</td></tr>
<tr><td>Xử lý ngoại lệ</td><td>Phải xin <strong>variance</strong> (ngoại lệ kiến trúc có phạm vi, người chịu trách nhiệm và ngày hết hạn).</td><td>Dev ghi chú thích ngắn ngay trong code/PR giải thích vì sao tình huống này làm khác.</td></tr>
<tr><td>Ví dụ trên LabFlow</td><td>"Mọi lời gọi LLM PHẢI đi qua <code>ai-gateway/</code> kèm bảng <code>việc → model</code> và trần chi phí."</td><td>"Ưu tiên phát sự kiện bất đồng bộ khi thông báo sang module khác mà người dùng không cần kết quả tức thì."</td></tr>
<tr><td>Ví dụ thật trên <code>cuongthai.com</code></td><td>"CẤM tự deploy production khi push lên <code>main</code>; chỉ deploy qua một script chạy tay chốt đúng mã commit SHA."</td><td>"Mặc định tắt các việc AI chạy nền và ưu tiên giao việc máy đọc cho model rẻ hơn."</td></tr>
</tbody>
</table>

<p><strong>Nếu… thì sao?</strong> Giả sử LabFlow có quyết định cứng: <em>"Chỉ thư mục <code>ai-gateway/</code> mới được gọi API HTTP của nhà cung cấp LLM bên ngoài."</em> Tuần này, một bạn trong nhóm cần thử nghiệm (<em>spike</em>) nhanh trong 1 tuần để đo tốc độ stream của một endpoint mới trước khi tích hợp thật. Nếu không có cơ chế <strong>variance (ngoại lệ có thời hạn)</strong>, bạn đó bị kẹt giữa hai cách làm tệ: hoặc tắt luôn bài test CI (làm mất lá chắn của cả đội), hoặc mất ba ngày viết tầng bọc cầu kỳ cho một bản thử có thể sẽ vứt bỏ. Khi có cơ chế variance, bạn mở ngoại lệ cho <em>duy nhất một tệp thử nghiệm</em>, ghi tên chủ sở hữu và ngày hết hạn (ví dụ 14 ngày) — quá hạn, CI tự động báo đỏ cho tới khi mã được dọn vào gateway hoặc xoá đi.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nêu tình huống vướng</span><span class="lz-d">Dev gặp nhu cầu có lý do chính đáng (spike đo hiệu năng, xử lý hệ cũ) đang bị chặn bởi một Quyết định cứng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Soát rủi ro biên</span><span class="lz-d">Kiểm tra phạm vi ảnh hưởng có cô lập không (ví dụ chạy bằng khoá hộp cát, không đụng dữ liệu production).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cấp variance có hạn</span><span class="lz-d">Ghi rõ người chịu trách nhiệm, phạm vi tệp, lý do và ngày hết hạn vào cấu hình kiểm — tuyệt đối không tắt luật chung.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đóng khi hết hạn</span><span class="lz-d">Trước hạn, hoặc refactor về đúng chuẩn, hoặc nếu thử nghiệm chứng minh luật cũ sai thì viết ADR mới thay thế (<em>Supersede</em>).</span></div>
</div>

<h3>3. Kiến trúc vs. Thiết kế chi tiết: một phổ liên tục, không phải bức tường gạch</h3>
<p>Tài liệu cũ hay vẽ một đường kẻ ngang cứng nhắc: <em>"Kiến trúc sư ngồi tầng trên vẽ kiến trúc; lập trình viên ngồi tầng dưới thiết kế chi tiết và code."</em> Richards &amp; Ford chỉ ra vì sao bức tường một chiều đó sụp đổ ngoài đời: khi người vẽ không nhận phản hồi từ người code, các giả định trên giấy lập tức va vào giới hạn framework, khoá CSDL và lỗi hạ tầng — còn lập trình viên thì âm thầm code vòng qua sơ đồ cho tới khi tài liệu kiến trúc biến thành tiểu thuyết.</p>

<p>Thay vì bức tường gạch, hãy hình dung <strong>Kiến trúc</strong> và <strong>Thiết kế chi tiết</strong> là một <strong>phổ liên tục (continuum) có vòng phản hồi hai chiều</strong>, xếp theo <em>chi phí đảo ngược (reversibility cost)</em> và <em>phạm vi ảnh hưởng (blast radius)</em>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Kiến trúc vĩ mô</span><span class="lz-v">Ranh giới hệ thống, mô hình triển khai, quyền sở hữu dữ liệu theo module, tích hợp đồng bộ vs. bất đồng bộ, mô hình xác thực/phân quyền. Đổi sau 6 tháng phải di trú dữ liệu, nâng phiên bản hợp đồng và phối hợp nhiều người.</span></div>
<div class="lz-layer"><span class="lz-k">Quyết định cấu trúc</span><span class="lz-v">Hợp đồng công khai của module (<code>public-api.ts</code>), chuẩn múi giờ UTC và định dạng ID, một cổng AI gateway kèm trần tiền, ràng buộc <code>UNIQUE</code> ở CSDL. Ghi bằng ADR và canh gác bằng test CI.</span></div>
<div class="lz-layer"><span class="lz-k">Nguyên tắc thiết kế chung</span><span class="lz-v">Ưu tiên sự kiện bất đồng bộ giữa module, giữ controller mỏng, kiểm tra Value Object ngay ở biên, mặc định từ chối khi không rõ quyền. Duy trì qua review PR và mẫu dự án.</span></div>
<div class="lz-layer"><span class="lz-k">Thiết kế chi tiết</span><span class="lz-v">Chia lớp bên trong một module, chọn mẫu GoF Strategy hay một bảng hàm nhỏ, đặt tên hàm helper nội bộ, chọn <code>Map</code> hay object thường trong hàm xuất CSV. Đổi gọn trong một PR 15 phút.</span></div>
</div>

<p>Giữa cuộc họp đồ án SWP391/SEP490 hay lúc review một Pull Request, làm sao phân loại <em>nhanh</em> xem lựa chọn trước mắt là <strong>Kiến trúc</strong> hay <strong>Thiết kế chi tiết</strong>? Hãy chạy <strong>phép thử ba câu hỏi</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Chi phí đảo ngược</span><span class="lz-d">Nếu 6 tháng sau khi chạy thật ta đổi ý, có phải viết script di trú dữ liệu (migration), phá API cũ hay phối hợp deploy lại nhiều nơi không?</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Tác động đặc tính</span><span class="lz-d">Lựa chọn này có kéo trực tiếp một đặc tính cốt lõi (độ sẵn sàng, độ trễ, bảo mật, nhất quán dữ liệu, chi phí vận hành, khả năng deploy) không?</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Phạm vi ảnh hưởng</span><span class="lz-d">Nó có vượt ra khỏi một tệp/module, chạm tới client ngoài (web, mobile, thiết bị IoT) hay ranh giới giữa các thành viên không?</span></div>
<div class="lz-step"><span class="lz-k">Kết luận</span><span class="lz-t">Chọn độ nặng tương xứng</span><span class="lz-d">Trả lời "Có" 2–3 câu → <strong>Kiến trúc</strong> (viết ADR + thêm cổng CI nếu là luật cứng). Trả lời "Có" 1 câu → vùng <strong>Ranh giới (Borderline)</strong> (định hướng bằng <strong>Nguyên tắc thiết kế mềm</strong> và chốt qua review PR thay vì chặn cứng bằng CI). Cả 3 đều "Không" → <strong>Thiết kế chi tiết</strong> (chốt nhanh trong PR).</span></div>
</div>

<p><strong>Điểm tinh tế bắt buộc phải nhớ — kiến trúc phụ thuộc ngữ cảnh (context-dependent).</strong> Martin Fowler hay nhắc câu nói thực tế của Ralph Johnson: <em>"Kiến trúc là những thứ quan trọng — dù thứ đó là gì."</em> Cùng một chi tiết có thể rất vụn vặt ở hệ này nhưng lại là kiến trúc ở hệ khác. Chọn định dạng ngày tháng trong một script xuất file CSV nội bộ là thiết kế chi tiết. Nhưng chọn cách lưu và so sánh khung giờ đặt phòng giữa CSDL LabFlow, app điện thoại và nhật ký cảm biến IoT lại là <strong>kiến trúc</strong> — chọn sai thì hai sinh viên đặt đè lên nhau đúng một phòng lab trong cùng một giờ vật lý.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đẩy mọi chuyện vặt lên tầm kiến trúc (tê liệt vì họp hành) HOẶC coi mọi thứ đều là "chi tiết code tính sau" (code tuỳ hứng).</strong> Nếu đến việc chọn <code>Map</code> hay object thường trong một hàm phụ 30 dòng mà bạn cũng đòi viết ADR và họp cả nhóm, tiến độ sẽ đứng bánh. Ngược lại, nếu bạn phẩy tay coi ràng buộc chống đặt trùng ở CSDL, kiểu ID công khai, vị trí đặt kiểm tra phân quyền hay luồng AI đồng bộ/bất đồng bộ là "chi tiết code lúc nào rảnh sửa", bạn đang tự khoá mình vào những lỗi tốn hàng tuần di trú đầy rủi ro trên production. Dùng phép thử 3 câu hỏi để dồn chất xám đúng chỗ khó đổi.</p></div>

<h3>4. Những quyết định khó đổi trong LabFlow AI (và bài học thật từ cuongthai.com)</h3>
<p>Hãy đặt sáu lựa chọn rất thật của <strong>LabFlow AI</strong> (đặt phòng lab, mượn thiết bị, thu dữ liệu IoT, trợ lý chấm bài AI) lên bàn cân 4 chiều của Richards &amp; Ford và xem chuyện gì xảy ra nếu bạn xử lý sai tầm:</p>

<table>
<thead>
<tr><th>Lựa chọn trong LabFlow AI</th><th>Chiều 4D</th><th>Kiến trúc hay Thiết kế chi tiết?</th><th>Vì sao đổi ở Tháng 6 rất đau (hoặc rất nhẹ)</th></tr>
</thead>
<tbody>
<tr><td><strong>C1.</strong> Modular Monolith với quyền sở hữu bảng dữ liệu tách riêng cho <code>booking</code> và <code>equipment</code></td><td>Cấu trúc (Structure)</td><td><strong>Kiến trúc</strong></td><td>Một khi 20 route đã <code>JOIN</code> chéo thẳng giữa các bảng, tách quyền sở hữu đòi hỏi viết lại truy vấn SQL, tháo khoá ngoại và sửa ranh giới giao dịch.</td></tr>
<tr><td><strong>C2.</strong> Độ chịu lỗi và tính phản hồi khi chấm bài AI — không mất bài nộp dù LLM trễ quá 100–125 giây (từ đó kéo theo thiết kế <code>202 Accepted</code> + hàng đợi/stream)</td><td>Đặc tính (Characteristics)</td><td><strong>Kiến trúc</strong></td><td>Cloudflare cắt request HTTP đồng bộ quá ~100–125 giây (lỗi 524). Nếu không cam kết đặc tính này từ đầu, việc đổi muộn từ đồng bộ sang bất đồng bộ sẽ làm vỡ hợp đồng frontend, luồng polling UI và bảng trạng thái job.</td></tr>
<tr><td><strong>C3.</strong> Một cổng <code>ai-gateway</code> duy nhất kèm bảng <code>việc → model</code> và trần chi phí theo ngày</td><td>Quyết định (Decision)</td><td><strong>Kiến trúc</strong></td><td>Nếu năm module tự gọi thẳng SDK của nhà cung cấp LLM, lúc một model gặp sự cố hay đốt tiền quá trần bạn phải vá và deploy lại khắp nơi.</td></tr>
<tr><td><strong>C4.</strong> Lưu khung giờ đặt phòng chuẩn UTC ISO-8601 + ràng buộc <code>UNIQUE (room_code, slot_start_utc)</code> + ID không tuần tự</td><td>Quyết định (Decision)</td><td><strong>Kiến trúc</strong></td><td>Sửa sau 6 tháng phải dọn các bản ghi đã đặt trùng trong dữ liệu thật và làm hỏng mọi app mobile / mã QR đang lưu cứng ID số cũ (<code>/bookings/1</code>).</td></tr>
<tr><td><strong>C5.</strong> Ưu tiên phát sự kiện miền bất đồng bộ khi thông báo sang module khác không cần kết quả ngay</td><td>Nguyên tắc (Principle)</td><td><strong>Ranh giới (Hướng dẫn mềm)</strong></td><td>Áp dụng làm mặc định giữa các module; ca sử dụng nào thật sự cần đọc đồng bộ ngay thì ghi lý do ngắn khi review PR.</td></tr>
<tr><td><strong>C6.</strong> Dùng <code>Map</code> hay object thường để tra cứu 20 tên phòng trong một hàm xuất CSV nội bộ</td><td>Không thuộc 4D</td><td><strong>Thiết kế chi tiết</strong></td><td>Ẩn hoàn toàn trong một hàm nội bộ; không đụng dữ liệu, hợp đồng hay module khác. Đổi lại trong 15 phút lúc nào cũng được.</td></tr>
</tbody>
</table>

<p><strong>Góc kẻ xấu / bảo mật: chuyện gì xảy ra khi đội hạ cấp biên bảo mật xuống thành "chi tiết code"?</strong> Ở rất nhiều đồ án Express và Spring Boot, sinh viên để mặc hai lựa chọn cho từng người tự làm theo ý thích: (1) dùng ID số nguyên tăng dần (<code>1, 2, 3…</code>) phơi thẳng ra URL, và (2) tự nhớ gắn đoạn <code>if (booking.studentId !== req.user.id)</code> trong từng controller. Kẻ xấu chỉ cần rà đúng một endpoint mới thêm mà thành viên nào đó làm đêm quên kiểm tra quyền — rồi chạy vòng lặp <code>GET /api/bookings/1</code>, <code>2</code>, <code>3</code>… để gom trọn lịch sử dụng phòng của cả trường (lỗi <strong>IDOR — Insecure Direct Object Reference</strong>, tham chiếu đối tượng trực tiếp không kiểm quyền). Nâng <em>ID công khai không đoán được + chính sách phân quyền khai báo bắt buộc ở biên</em> lên thành <strong>Quyết định kiến trúc cứng</strong> có CI canh gác (xem thêm <a href="/courses/authentication/learn?lessonSlug=auth-9-7-lab-can">Authentication Lab 9 — Cổng phân quyền duy nhất</a>) sẽ chặn nguyên một họ lỗi, thay vì trông chờ không ai bao giờ mệt mỏi.</p>

<div class="note-ct"><p><strong>Bốn chiều kiến trúc đang chạy thật trên <code>cuongthai.com</code>:</strong> Ngay cả một hệ thống chạy trên một VPS duy nhất (Cloudflare → nginx → Docker Compose trên VPS 6 GB RAM gồm Next.js, Express + TypeScript, PostgreSQL qua Prisma, Redis, cùng ảnh/video trên Cloudflare R2) cũng vận hành bằng đủ cả bốn chiều. <em>Quyết định cấu trúc &amp; triển khai:</em> ảnh Docker được build ở máy nhà (12 nhân / 31 GB RAM) rồi VPS chỉ kéo về và tráo container — bởi vì build ngay trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) và cache build từng phình tới 7,6 GB trên chính ổ đĩa chứa PostgreSQL. <em>Quyết định &amp; nguyên tắc ở cổng AI:</em> mọi lời gọi LLM đi qua một cổng duy nhất; <strong>model phân theo VIỆC, không theo module</strong> (đổi bằng biến môi trường, không sửa mã nghiệp vụ); các việc AI chạy nền <strong>mặc định TẮT</strong>; và có trần tiền theo ngày hai mức (mức mềm cắt việc nền, mức cứng cắt tất cả). Phép đo thực tế trên chính cổng đó còn cho thấy vì sao kiến trúc phải dựa trên đo đạc thật: một model tưởng rẻ hơn theo bảng giá lẻ lại đắt gấp nhiều lần trong vòng lặp gọi tool vì token bọc ẩn, và một model cũ (đã loại) hoàn toàn không tôn trọng <code>max_tokens</code> làm vô hiệu lớp trần đơn lẻ. Cuối cùng, giới hạn Cloudflare cắt request quá ~100–125 giây (lỗi 524) buộc mọi việc AI chạy lâu phải đi đường bất đồng bộ hoặc stream (xem <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1</a>).</p></div>

<p>Ở quy mô công ty công nghệ lớn, câu chuyện cân bằng 4 chiều cũng hiện ra y hệt trong các bài tổng kết kỹ thuật chính thức. Trong bài <em>Deconstructing the Monolith</em> (2019, blog kỹ thuật chính thức của <a href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">Shopify Engineering</a>), Shopify giữ <strong>Cấu trúc</strong> triển khai nguyên khối để bảo vệ năng suất lập trình viên (<strong>Đặc tính</strong>) trong khi dựng ranh giới thành phần chặt chẽ kèm công cụ kiểm tự động (<strong>Quyết định kiến trúc</strong>). Ở chiều ngược lại, bài <em>Goodbye Microservices</em> (2018, blog chính thức của <a href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">Segment</a>) kể lại việc vận hành quá nhiều dịch vụ nhỏ đã kéo tụt tốc độ phát triển và độ ổn định, khiến họ hợp nhất lại một phần đường ống dữ liệu về một dịch vụ. Điểm chung là không ai thờ một phong cách — cả hai đều căn chỉnh cấu trúc, luật cứng và nguyên tắc sao cho phục vụ đúng đặc tính cốt lõi của mình.</p>

<h3>5. Chạy thử từng bước: phân loại 4 chiều, thấy tận mắt bẫy khó đổi và cổng CI phân biệt luật cứng/nguyên tắc mềm</h3>
<p>Kiến trúc sẽ hết trừu tượng ngay khi bạn tự tay chạy nó trên máy. Cả bốn demo dưới đây chạy trực tiếp không cần cài thêm bất kỳ gói npm nào trên Node 22+ (Node chạy thẳng tệp <code>.ts</code> mặc định từ <code>22.18</code> / <code>23.6+</code>; bản Node 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>; <code>node:sqlite</code> không cần cờ từ Node <code>22.13+</code>) và JDK 21.</p>

<h4>Demo 1 — Chấm điểm 6 lựa chọn của LabFlow theo 4 chiều &amp; Kiến trúc vs. Thiết kế chi tiết</h4>
<p>Chạy bộ phân loại (lưu ý: thang điểm 1–5 và số giờ ước lượng Tuần 1 vs. Tháng 6 là giả định sư phạm minh bạch để minh hoạ phép thử — bạn hãy sửa số theo bối cảnh dự án thật của đội mình rồi chạy lại):</p>
<pre><code class="language-bash">node chay/swarch-1-1-dinh-nghia/01-four-dimensions-evaluator.ts</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-1-1-dinh-nghia/01-four-dimensions-evaluator.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Phép lọc 3 câu hỏi có trọng số: Đảo ngược (2x) + Tác động đặc tính (2x) + Phạm vi ảnh hưởng (1x)</span>
function classify(c: CandidateChoice) {
  const score = c.reversibilityCost * 2 + c.qualityImpact * 2 + c.blastRadius;
  const ratio = Number((c.month6ChangeHours / c.week1EffortHours).toFixed(1));
  if (score &gt;= 18) {
    return { bucket: 'ARCHITECTURE (ADR + CI/Review gate)', score, ratio };
  }
  if (score &gt;= 11) {
    return { bucket: 'BORDERLINE (Design Principle / PR Review)', score, ratio };
  }
  return { bucket: 'DETAILED DESIGN (Local code choice)', score, ratio };
}</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1 — kết quả phân loại tất định, máy bạn ra giống hệt):</p>
<div class="out">=== LabFlow 4-Dimensions &amp; Architecture-vs-Design Classifier ===
Formula: score = 2*Reversibility + 2*QualityImpact + BlastRadius (max 25)

[C1] Modular Monolith with separate table ownership for booking &amp; equipment
     4D Dimension : Structure
     Scores (R/Q/B): 5/4/5 -&gt; Total 23/25
     Change Cost   : Week 1 = 6h -&gt; Month 6 = 160h (26.7x)
     Classification: ARCHITECTURE (ADR + CI/Review gate)

[C2] Fault tolerance &amp; responsiveness in AI grading: zero lost submissions if LLM exceeds 100-125s (drives 202 + queue)
     4D Dimension : Characteristics
     Scores (R/Q/B): 4/5/4 -&gt; Total 22/25
     Change Cost   : Week 1 = 8h -&gt; Month 6 = 80h (10x)
     Classification: ARCHITECTURE (ADR + CI/Review gate)

[C3] All LLM calls MUST go through one ai-gateway with task-&gt;model routing &amp; cost caps
     4D Dimension : Architecture Decision
     Scores (R/Q/B): 4/5/4 -&gt; Total 22/25
     Change Cost   : Week 1 = 5h -&gt; Month 6 = 72h (14.4x)
     Classification: ARCHITECTURE (ADR + CI/Review gate)

[C4] Store booking slots in UTC ISO-8601 + DB UNIQUE constraint preventing double booking
     4D Dimension : Architecture Decision
     Scores (R/Q/B): 5/5/4 -&gt; Total 24/25
     Change Cost   : Week 1 = 3h -&gt; Month 6 = 120h (40x)
     Classification: ARCHITECTURE (ADR + CI/Review gate)

[C5] Prefer async domain events for cross-module notifications when no immediate reply is needed
     4D Dimension : Design Principle
     Scores (R/Q/B): 3/4/3 -&gt; Total 17/25
     Change Cost   : Week 1 = 2h -&gt; Month 6 = 24h (12x)
     Classification: BORDERLINE (Design Principle / PR Review)

[C6] Use Map instead of a plain object to look up 20 room names inside one CSV helper
     4D Dimension : N/A (Detailed Design)
     Scores (R/Q/B): 1/1/1 -&gt; Total 5/25
     Change Cost   : Week 1 = 0.5h -&gt; Month 6 = 0.5h (1x)
     Classification: DETAILED DESIGN (Local code choice)

Summary: 4 Architecture | 1 Borderline Principle | 1 Detailed Design</div>

<h4>Demo 2 — Thấy tận mắt lỗi "quyết định khó đổi" trên <code>node:sqlite</code></h4>
<p>Chạy tiếp Demo 2 để nhìn trực tiếp vì sao <code>C4</code> (chuẩn hoá múi giờ UTC + ràng buộc <code>UNIQUE</code> ở CSDL + ID không tuần tự + cổng kiểm quyền ở biên) là quyết định kiến trúc đúng nghĩa, không phải chuyện lặt vặt:</p>
<pre><code class="language-bash">node chay/swarch-1-1-dinh-nghia/02-hard-to-change-labflow.ts</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-1-1-dinh-nghia/02-hard-to-change-labflow.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Quyết định kiến trúc từ đầu: ép chuẩn múi giờ UTC + UNIQUE ở CSDL + UUID + cổng kiểm quyền</span>
db.exec(&#96;
  CREATE TABLE bookings_arch (
    id TEXT PRIMARY KEY,
    room_code TEXT NOT NULL,
    slot_start_utc TEXT NOT NULL,
    student_id TEXT NOT NULL,
    UNIQUE (room_code, slot_start_utc)
  );
&#96;);

function normalizeSlotToUtc(rawSlot: string): string {
  if (!/(Z|[+-]&#92;d{2}:&#92;d{2})&#36;/.test(rawSlot)) {
    throw new Error(&#96;AMBIGUOUS_TIMEZONE: "&#36;{rawSlot}" must include explicit offset or Z&#96;);
  }
  const d = new Date(rawSlot);
  if (Number.isNaN(d.getTime())) throw new Error(&#96;INVALID_TIMESTAMP: "&#36;{rawSlot}"&#96;);
  return d.toISOString();
}</code></pre>

<p>Output thật từ một lần chạy trên máy soạn (macOS arm64, Node v26.8.1 — mã UUID sinh ngẫu nhiên sẽ khác ở máy bạn):</p>
<div class="out">=== 1. Naive Design (No Data/Boundary Architecture Decisions) ===
Student A books LAB-B204 (09:00 local)       : {"ok":true,"id":1}
Student B books LAB-B204 (09:00+07:00 ISO)   : {"ok":true,"id":2}
Rows in bookings_naive for same physical slot: 2 (DOUBLE BOOKING!)
Attacker probes sequential id=1 without auth : {"id":1,"room_code":"LAB-B204","slot_label":"2026-12-10 09:00","student_id":"SE180101"}

=== 2. Architecture Decisions Upfront (UTC + DB UNIQUE + UUID + Auth Gate) ===
Ambiguous local time rejected                : AMBIGUOUS_TIMEZONE: "2026-12-10 09:00" must include explicit offset or Z
Student A books (+07:00 -&gt; UTC)              : {"ok":true,"id":"bk_2eaf4f70-17f5-4f04-8649-b00b686fea38","slotUtc":"2026-12-10T02:00:00.000Z"}
Student B books same instant in Z (UTC)      : {"ok":false,"reason":"SLOT_CONFLICT_DB_CONSTRAINT","slotUtc":"2026-12-10T02:00:00.000Z"}
Rows in bookings_arch for same physical slot : 1 (CONSISTENT)
Other student probes booking via Auth Gate   : {"status":403,"error":"FORBIDDEN_OWNER_MISMATCH"}
Owner reads booking via Auth Gate            : {"status":200,"room":"LAB-B204"}</div>

<p>Đọc kỹ phần 1 so với phần 2. Ở phần 1, hai chuỗi <code>2026-12-10 09:00</code> và <code>2026-12-10T09:00+07:00</code> chỉ <strong>đúng một thời điểm vật lý</strong> ở Việt Nam, nhưng lệnh <code>SELECT</code> so chuỗi ở tầng app đã để lọt cả hai dòng vào bảng <code>bookings_naive</code> — đồng thời kẻ xấu dò <code>id=1</code> không qua kiểm quyền đọc luôn đơn của Sinh viên A. Ở phần 2, việc ép chuẩn về <code>2026-12-10T02:00:00.000Z</code> đi kèm ràng buộc <code>UNIQUE (room_code, slot_start_utc)</code> đã chặn đứng đơn thứ hai ngay tại tầng lưu trữ, còn UUID kết hợp cổng kiểm quyền trả về <code>403 FORBIDDEN_OWNER_MISMATCH</code>.</p>

<h4>Demo 3 — Bài test kiến trúc tự động phân biệt Quyết định cứng và Nguyên tắc mềm</h4>
<p>Luật chỉ viết trên slide sẽ bị quên sau hai sprint. Demo 3 quét thẳng các module TypeScript thật trong <code>chay/swarch-1-1-dinh-nghia/labflow-sample/src/modules/</code> bằng <code>node:test</code> có sẵn: ba <strong>Quyết định cứng</strong> (<code>D1</code> cấm import vào <code>internal/</code> của module khác, <code>D2</code> một cổng <code>ai-gateway</code> duy nhất, <code>D3</code> bắt buộc khai báo <code>authPolicy</code>) bắt trọn ba lỗi trên <code>bad-shortcut-handler.ts</code>, còn <strong>Nguyên tắc mềm</strong> <code>P1</code> (ưu tiên gọi bất đồng bộ giữa module) cho phép <code>good-handler.ts</code> đi qua khi đã ghi rõ chú thích <code>@principle-exception(P1)</code>:</p>
<pre><code class="language-bash">node --test chay/swarch-1-1-dinh-nghia/03-decision-vs-principle-fitness.test.ts</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-1-1-dinh-nghia/03-decision-vs-principle-fitness.test.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Quyết định cứng đánh đỏ CI; Nguyên tắc mềm P1 cho phép ngoại lệ có ghi @principle-exception(P1)</span>
if (/from&#92;s+['"]&#92;.&#92;.&#92;/[^/]+&#92;/internal&#92;//.test(content)) {
  violations.push({
    rule: 'D1_NO_CROSS_MODULE_INTERNAL_IMPORT',
    file: relFile,
    detail: 'Must import via ../&lt;module&gt;/public-api.ts instead of internal/',
  });
}
if (!relFile.startsWith('ai-gateway/') &amp;&amp; /api&#92;.openai&#92;.com|api&#92;.anthropic&#92;.com/.test(content)) {
  violations.push({
    rule: 'D2_SINGLE_AI_GATEWAY',
    file: relFile,
    detail: 'Direct vendor LLM URL forbidden outside ai-gateway/ (must use callLlmByTask)',
  });
}
if (relFile.endsWith('-handler.ts') &amp;&amp; !/export&#92;s+const&#92;s+authPolicy&#92;s*=/.test(content)) {
  violations.push({
    rule: 'D3_EXPLICIT_AUTH_POLICY',
    file: relFile,
    detail: 'Handler missing exported authPolicy declaration (risk of unprotected endpoint)',
  });
}</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1 — thời gian chạy <code>duration_ms</code> trên máy bạn sẽ khác):</p>
<div class="out">✔ Hard Decisions PASS on compliant booking/good-handler.ts (with documented P1 exception) (0.703ms)
✔ Hard Decisions CATCH all 3 violations on booking/bad-shortcut-handler.ts (0.525958ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 85.942458</div>

<h4>Bên Spring Boot &amp; Java 21 (chạy thật JDK 21 + minh hoạ ArchUnit)</h4>
<p>Nếu dự án OJT hoặc đồ án của bạn chạy Java 21 + Spring Boot (rất phổ biến ở FPT Software), cơ chế phân định hoàn toàn tương đương. Trước hết, chạy chương trình JDK 21 thuần dưới đây để thấy một <strong>Quyết định cứng</strong> sẽ đánh đỏ CI trừ khi có <strong>Variance</strong> còn hạn, còn <strong>Nguyên tắc mềm</strong> chỉ in cảnh báo review:</p>
<pre><code class="language-bash">java chay/swarch-1-1-dinh-nghia/04-JavaArchDecisionGuard.java</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-1-1-dinh-nghia/04-JavaArchDecisionGuard.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Java 21 record + enum phân tách Quyết định cứng (kèm variance giới hạn phạm vi &amp; thời hạn) với Nguyên tắc mềm</span>
record VarianceRequest(String ruleId, String targetClass, String owner, LocalDate expiresOn, String reason) {
    boolean isActive(LocalDate today) { return !today.isAfter(expiresOn); }
}

static String evaluateViolation(
        ArchRule rule, String className, List&lt;VarianceRequest&gt; variances, LocalDate today) {
    if (rule.kind() == RuleKind.DESIGN_PRINCIPLE) {
        return "ADVISORY (" + rule.id() + "): Discuss in PR review — build stays GREEN";
    }
    var activeVariance = variances.stream()
            .filter(v -&gt; v.ruleId().equals(rule.id())
                    &amp;&amp; v.targetClass().equals(className)
                    &amp;&amp; v.isActive(today))
            .findFirst();
    return activeVariance
            .map(v -&gt; "TEMP_VARIANCE (" + rule.id() + "): Allowed until " + v.expiresOn()
                    + " [owner=" + v.owner() + ", scope=" + v.targetClass() + "]")
            .orElse("CI_BLOCKED (" + rule.id() + "): Hard Decision violated — build FAILS");
}</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">=== Java 21 Counterpart: Hard Decision vs Design Principle Guard ===
Checking: com.labflow.booking.BookingController
  -&gt; CI_BLOCKED (D1_MODULE_BOUNDARY): Hard Decision violated — build FAILS
Checking: com.labflow.grading.SpikeClient
  -&gt; TEMP_VARIANCE (D2_SINGLE_AI_GATEWAY): Allowed until 2026-12-15 [owner=cuong, scope=com.labflow.grading.SpikeClient]
Checking: com.labflow.booking.BookingService
  -&gt; ADVISORY (P1_PREFER_ASYNC_EVENTS): Discuss in PR review — build stays GREEN</div>

<p>Trong dự án Spring Boot đầy đủ, bạn biến <code>D1</code> và <code>D2</code> thành test JUnit 5 tự động bằng <strong>ArchUnit</strong> (sẽ thực hành kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Dự án một mình 5 vai 5.2</a>). <em>(Đoạn này không chạy trong bài — cần một dự án Spring Boot + ArchUnit Maven/Gradle; hành vi kiểm ranh giới tương đương đã chạy thật ở Demo 3 và Demo 4 phía trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot + ArchUnit JUnit 5 (không chạy trong tệp đơn của bài này)</span>
@AnalyzeClasses(packages = "com.labflow")
class ArchitectureDecisionsTest {

    @ArchTest
    static final ArchRule d1_noInternalEquipmentAccess =
        noClasses().that().resideInAPackage("..booking..")
            .should().dependOnClassesThat().resideInAPackage("..equipment.internal..");

    @ArchTest
    static final ArchRule d2_singleAiGateway =
        noClasses().that().resideOutsideOfPackage("..aigateway..")
            .should().dependOnClassesThat().haveNameMatching(".*OpenAi.*|.*Anthropic.*");
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết bộ "Nguyên tắc kiến trúc" rất hay trên Confluence rồi tin rằng cả đội sẽ tự giác làm theo.</strong> Nếu một quy tắc dùng để bảo vệ bảo mật, tính toàn vẹn dữ liệu hay trần tiền AI (<code>D1</code>–<code>D3</code>), gọi nó là "best practice" trên trang tài liệu gần như chắc chắn sẽ bị phá vỡ ngay mùa chạy deadline đầu tiên. Hãy tách đôi danh sách thật rõ: một nhóm <em>ít nhưng sắc</em> các Quyết định cứng có CI tự gác cổng (kèm cơ chế xin variance có hạn), và một danh sách gọn các Nguyên tắc mềm để trao đổi cởi mở khi review PR.</p></div>

<h3>6. Đánh đổi và mẫu ADR-0007 hoàn chỉnh cho LabFlow AI</h3>
<p>Ngay cả việc phân loại kiến trúc thành bốn chiều và dựng cổng kiểm cũng có cái giá của nó — không bao giờ áp rập khuôn:</p>
<ul>
<li><strong>Được gì:</strong> Các lựa chọn rủi ro cao (sở hữu dữ liệu, chuẩn giờ/ID, cổng AI gateway, biên phân quyền) được cân nhắc, lưu ADR và canh gác ngay từ đầu trước khi trở nên đắt đỏ; đồng thời lập trình viên giữ trọn tốc độ tự chủ với thiết kế chi tiết bên trong module.</li>
<li><strong>Mất gì:</strong> Viết ADR, duy trì bộ test thể trạng (fitness test) trong CI và rà soát các variance sắp hết hạn tốn thời gian thật mỗi sprint. Quá nhiều luật cứng còn bóp nghẹt tự do kỹ thuật và gây tắc nghẽn review.</li>
<li><strong>Khi nào KHÔNG dùng luật cứng hay ADR dày:</strong> Bản thử nghiệm hackathon 48 giờ, script chuyển đổi dữ liệu dùng một lần, hoặc các lựa chọn thiết kế chi tiết nằm gọn trong một tệp (như <code>C6</code> ở Demo 1) đổi được trong 15 phút. Với đồ án hay sản phẩm nhỏ, hãy giữ bộ Quyết định cứng gọn (thường 5–10 luật đòn bẩy cao) và để Nguyên tắc mềm lo phần còn lại.</li>
</ul>

<p>Nối tiếp chuỗi hồ sơ ADR của LabFlow từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Lab 0.4</a> (<code>ADR-0001</code>..<code>ADR-0006</code>), dưới đây là mẫu <strong>ADR-0007</strong> hoàn chỉnh bạn chép dùng ngay được cho repo của mình (vòng đời MADR chuyên sâu sẽ học tiếp ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>):</p>
<pre><code class="language-text"># ADR-0007: Phân định Quyết định kiến trúc cứng và Nguyên tắc thiết kế mềm trong LabFlow

- Trạng thái: Accepted (2026-12-02)
- Người quyết định: Nhóm đồ án LabFlow (Backend &amp; Tech Lead)
- Liên quan: ADR-0001 (Modular Monolith), ADR-0006 (Cổng kiểm nền móng Sprint 0)

## Bối cảnh (Context)
Trong các sprint đầu của LabFlow, nhóm hay tranh luận việc nào cần cả đội chốt chung và việc
nào dev tự quyết trong PR. Nếu coi chuẩn giờ/ID hay cổng gọi LLM là "chi tiết code lặt vặt" sẽ
dễ dính đặt trùng phòng, lộ IDOR và vượt trần chi phí AI; còn bắt viết ADR cho mọi hàm helper
thì chậm tiến độ.

## Quyết định (Decision)
1. Phân loại lựa chọn bằng phép thử 3 câu hỏi (chi phí đảo ngược, tác động đặc tính, phạm vi
   ảnh hưởng) và mô hình 4 chiều Richards &amp; Ford.
2. Chỉ cưỡng chế tự động trong CI (node:test / ArchUnit) các Quyết định cứng có đòn bẩy cao:
   - D1: Gọi chéo module PHẢI đi qua &lt;module&gt;/public-api.ts (cấm import internal/).
   - D2: Mọi lời gọi LLM PHẢI đi qua ai-gateway/ kèm bảng việc-&gt;model và trần chi phí.
   - D3: Mọi route handler PHẢI khai báo authPolicy rõ ràng; ID công khai dùng UUID không tuần
         tự; khung giờ đặt phòng chuẩn hoá về UTC ISO-8601 kèm UNIQUE ở CSDL.
3. Ngoại lệ tạm thời phải lập Variance có thời hạn (chủ sở hữu, phạm vi, hạn &lt;= 14 ngày).
4. Các hướng dẫn như P1 ("ưu tiên sự kiện bất đồng bộ giữa module") là Nguyên tắc mềm:
   trao đổi trong review PR và ghi chú @principle-exception khi có lý do làm khác.

## Phương án đã cân nhắc và loại bỏ
- Phương án A (Chỉ viết nguyên tắc lên wiki, không kiểm CI): Loại — dễ bị bỏ qua khi gấp deadline.
- Phương án B (Mọi quyết định thiết kế đều phải chờ Tech Lead duyệt trước): Loại — gây cổ chai.

## Hệ quả (Consequences)
- Tích cực: Chặn sớm các lỗi di trú đắt đỏ ở Tháng 6 và lỗi rò bảo mật âm thầm, nhưng vẫn giữ
  tốc độ code cao ở thiết kế chi tiết nội bộ từng module.
- Đánh đổi: Đội phải cập nhật bộ fitness test khi thêm module mới và rà hạn variance mỗi sprint.</code></pre>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Thói quen "cửa hai chiều vs. cửa một chiều" (two-way door vs. one-way door):</strong> Trong buổi review thiết kế ở công ty sản phẩm, kỹ sư hay gọi tên thẳng: quyết định cửa hai chiều (đổi lại dễ → cứ ship rồi chỉnh trong PR) so với cửa một chiều (đổi lại rất tốn → viết RFC/ADR ngắn trước khi code — xem <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Bài 12.2</a>).</li>
<li><strong>Đường băng chuẩn (Golden Path) thay vì đi "bắt lỗi" từng người:</strong> Các đội nền tảng và kiến trúc giỏi đóng gói Quyết định cứng ngay vào khung dự án hoặc thư viện dùng chung (ví dụ hàm bọc route Express/Spring bắt buộc truyền <code>authPolicy</code> thì TypeScript/Java mới biên dịch xanh) để làm đúng còn nhanh hơn làm sai (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-4-quan-tri">Bài 12.4</a>).</li>
<li><strong>Thương lượng tiến độ ở công ty outsourcing (như FPT Software ODC / dự án trọn gói):</strong> Khi PM hoặc khách hàng ép bỏ qua ràng buộc CSDL hoặc gọi thẳng LLM ngoài gateway để kịp buổi demo thứ Sáu, đừng tranh luận bằng khẩu hiệu sách giáo khoa. Hãy nói bằng <strong>chi phí đảo ngược</strong> tính ra ngày công và rủi ro (ví dụ: "bỏ chuẩn UTC + <code>UNIQUE</code> hôm nay tiết kiệm 2 giờ, nhưng dọn dữ liệu đặt trùng trên production sau này mất cả một sprint và rủi ro khiếu nại"). Nếu khách hàng vẫn chốt làm nhanh, hãy mở một <strong>Variance có ngày hết hạn</strong> có xác nhận của PM để khoản nợ kỹ thuật hiện rõ thay vì chìm vào quên lãng.</li>
<li><strong>Giữ kiến trúc gắn chặt với code thật:</strong> Kiến trúc sư không đọc PR, không chạy test sẽ nhanh chóng rơi vào cảnh "tháp ngà" (<em>ivory tower</em>). Chính việc review code hằng tuần là kênh phản hồi giúp phát hiện sớm khi một Quyết định cứng đã lỗi thời và cần ADR mới thay thế.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / OJT] "Kiến trúc phần mềm khác gì thiết kế phần mềm? Lấy một ví dụ thật từ dự án của bạn."</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Hai khái niệm nằm trên cùng một phổ liên tục, phân biệt bởi chi phí đảo ngược và phạm vi ảnh hưởng. Trong đồ án LabFlow của em, việc lưu khung giờ chuẩn UTC ISO-8601 kèm ràng buộc <code>UNIQUE</code> ở CSDL và ép mọi lời gọi AI qua một cổng gateway là <strong>kiến trúc</strong> — đổi sau 6 tháng sẽ phải di trú dữ liệu thật hoặc phá hợp đồng. Còn chọn <code>Map</code> hay object thường trong một hàm xuất CSV nội bộ là <strong>thiết kế chi tiết</strong> — sửa gọn trong một PR 15 phút."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Có khi nào định dạng ID lại chỉ là thiết kế chi tiết không?" → Có: nếu là khoá tạm trong bộ nhớ của một hàm nội bộ thì là thiết kế chi tiết; nhưng khi ID lộ ra URL API, app mobile và mã QR in dán ngoài phòng lab thì nó trở thành kiến trúc.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời "kiến trúc là vẽ sơ đồ còn thiết kế là viết code" — cách nói đó dựng bức tường cứng giữa kiến trúc sư và lập trình viên.</li>
  </ul>
</li>
<li><strong>[Fresher / 1–2 năm] "Bốn chiều kiến trúc theo Richards &amp; Ford gồm những gì? Quyết định (Decision) khác Nguyên tắc (Principle) ở điểm nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Bốn chiều gồm <strong>Structure</strong> (phong cách vĩ mô như modular monolith hay microservices), <strong>Architecture Characteristics</strong> (các đặc tính phi chức năng như độ sẵn sàng, bảo mật), <strong>Architecture Decisions</strong> (luật cứng bắt buộc, ghi ADR và kiểm tự động trong CI), và <strong>Design Principles</strong> (nguyên tắc hướng dẫn mềm cho những tình huống đa dạng). Muốn đi ngược Decision phải có variance có thời hạn; còn Principle được cân nhắc linh hoạt khi review PR."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Sao không biến toàn bộ Principle thành luật cứng trong CI cho khoẻ?" → Quá nhiều luật cứng sẽ tạo báo động giả và làm chậm tốc độ giao hàng, khiến lập trình viên tìm cách tắt luôn cả bộ kiểm CI.</li>
  <li><em>Lỗi hay gặp:</em> Chỉ kể được tên phong cách kiến trúc (Structure) mà quên mất đặc tính, quyết định và nguyên tắc.</li>
  </ul>
</li>
<li><strong>[1–2 năm] "Một đồng đội cần tạm phá một luật kiến trúc cứng trong một tuần để làm bản thử nghiệm đo hiệu năng. Bạn xử lý thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Em sẽ không tắt luật CI toàn cục và cũng không chặn cứng một thử nghiệm hợp lý. Em kiểm tra phạm vi rủi ro đã cô lập chưa (chạy khoá hộp cát, không đụng dữ liệu người dùng thật), rồi cấp một <strong>variance có thời hạn</strong> (tối đa 14 ngày) chỉ cho đúng tệp thử nghiệm kèm tên người phụ trách — hết hạn CI tự báo đỏ để nhắc dọn về đúng chuẩn."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu sau 1 tuần thử nghiệm đó chứng minh luật kiến trúc ban đầu của nhóm thực sự sai thì sao?" → Đó là vòng phản hồi lành mạnh từ code lên kiến trúc: nhóm viết một ADR mới cập nhật luật và đánh dấu ADR cũ là <code>Superseded</code> (đã bị thay thế).</li>
  <li><em>Lỗi hay gặp:</em> Trả lời cực đoan theo kiểu "tuyệt đối không cho ngoại lệ" (cứng nhắc) hoặc "tạm comment bỏ test đi" (để hỏng vĩnh viễn).</li>
  </ul>
</li>
<li><strong>[3+ năm / Senior] "Kể một lựa chọn từng bị coi là chi tiết code nhỏ nhưng lại trở thành sự cố kiến trúc tốn kém."</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Để lệnh gọi LLM chạy lâu nằm đồng bộ ngay trong controller Express ban đầu trông chỉ như viết một route bình thường — nhưng khi chạy thật sau Cloudflare có ngưỡng cắt ~100–125 giây (lỗi 524) và gặp lỗi 401 từ nhà cung cấp, người dùng mất trắng kết quả. Chuyển sang luồng bất đồng bộ <code>202 Accepted</code> + outbox/worker về sau phải đụng cả hợp đồng API, bảng trạng thái công việc và giao diện polling — chứng tỏ nó là một quyết định kiến trúc xuất phát từ đặc tính chịu lỗi và giới hạn timeout ngay từ Ngày 1."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Bạn làm gì để đội không bỏ sót những lựa chọn kiểu này ở dự án sau?" → Chạy phép thử 3 câu hỏi ngay lúc chốt RFC (soi kỹ ngưỡng timeout hạ tầng, bất biến dữ liệu và điểm chạm bên ngoài) rồi mã hoá các ranh giới lặp lại thành fitness function trong CI.</li>
  <li><em>Lỗi hay gặp:</em> Đổ lỗi cá nhân cho dev mới thay vì nhìn ra việc thiếu ranh giới kiến trúc và thiếu cổng kiểm tự động.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/swarch-1-1-dinh-nghia/01-four-dimensions-evaluator.ts</code>. Sau đó thêm mục thứ 7 <code>C7</code> lấy từ chính đề tài dự án xuyên suốt bạn đã chọn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Bài 0.8</a>, tự chấm thang 1–5 cho <code>reversibilityCost</code>, <code>qualityImpact</code>, <code>blastRadius</code> rồi chạy lại để xem nó rơi vào nhóm nào.</li>
<li>Chạy <code>node chay/swarch-1-1-dinh-nghia/02-hard-to-change-labflow.ts</code> và đối chiếu tận mắt lỗi đặt trùng phòng trên <code>bookings_naive</code> với kết quả chặn trùng + <code>403 FORBIDDEN_OWNER_MISMATCH</code> trên <code>bookings_arch</code>.</li>
<li>Chạy <code>node --test chay/swarch-1-1-dinh-nghia/03-decision-vs-principle-fitness.test.ts</code>. Mở <code>chay/swarch-1-1-dinh-nghia/labflow-sample/src/modules/booking/good-handler.ts</code>, tạm xoá dòng <code>export const authPolicy = ...</code>, chạy lại test để thấy luật <code>D3_EXPLICIT_AUTH_POLICY</code> báo đỏ, rồi khôi phục lại dòng đó cho cả hai test xanh trở lại.</li>
<li><em>(Tuỳ chọn nhánh Java 21)</em> Chạy <code>java chay/swarch-1-1-dinh-nghia/04-JavaArchDecisionGuard.java</code>, đổi <code>expiresOn</code> trong <code>VarianceRequest</code> từ <code>2026-12-15</code> về <code>2026-11-30</code> rồi chạy lại để thấy variance quá hạn tự động chuyển từ <code>TEMP_VARIANCE</code> sang <code>CI_BLOCKED</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-four-dimensions-evaluator.ts</code> phân loại rõ mục <code>C7</code> của riêng bạn, <code>03-decision-vs-principle-fitness.test.ts</code> báo đỏ khi gỡ <code>authPolicy</code> và xanh trở lại (<code>pass 2 / fail 0</code>) sau khi khôi phục, và bạn tự giải thích trôi chảy vì sao <code>D1</code>–<code>D3</code> là Quyết định cứng còn <code>P1</code> là Nguyên tắc mềm.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Architecture Structure (Cấu trúc kiến trúc)</span><span class="v">Phong cách vĩ mô tổ chức các thành phần lớn và đơn vị triển khai của hệ thống (ví dụ modular monolith, microservices).</span></div>
<div class="kv"><span class="k">Architecture Characteristic (Đặc tính kiến trúc)</span><span class="v">Tiêu chí chất lượng phi chức năng dạng "-ility" (độ sẵn sàng, bảo mật, khả năng kiểm toán, khả năng triển khai) quyết định thành bại ngoài tính năng.</span></div>
<div class="kv"><span class="k">Architecture Decision (Quyết định kiến trúc)</span><span class="v">Luật cứng bắt buộc ("phải / cấm") tạo ràng buộc cho hệ thống, được ghi vào ADR và lý tưởng là kiểm tự động trong CI.</span></div>
<div class="kv"><span class="k">Design Principle (Nguyên tắc thiết kế)</span><span class="v">Kim chỉ nam mềm ("ưu tiên / hướng tới") dẫn dắt phán đoán hằng ngày ở nơi luật cứng quá cứng nhắc.</span></div>
<div class="kv"><span class="k">Variance (Ngoại lệ kiến trúc có hạn)</span><span class="v">Quyền tạm đi lệch một Quyết định cứng trong phạm vi hẹp, có người chịu trách nhiệm và ngày hết hạn rõ ràng.</span></div>
<div class="kv"><span class="k">Reversibility Cost (Chi phí đảo ngược)</span><span class="v">Công sức và rủi ro phải trả nếu đổi một lựa chọn sau nhiều tháng chạy thật (di trú dữ liệu, vỡ hợp đồng, phối hợp nhiều đội).</span></div>
<div class="kv"><span class="k">Blast Radius (Phạm vi ảnh hưởng)</span><span class="v">Số module, client, bảng dữ liệu hay đội ngũ bị tác động khi một lựa chọn thay đổi hoặc gặp lỗi.</span></div>
<div class="kv"><span class="k">Detailed Design (Thiết kế chi tiết)</span><span class="v">Lựa chọn cài đặt cục bộ nằm gọn trong một module/tệp, sửa nhanh trong một PR mà không phá hợp đồng bên ngoài.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiến trúc phần mềm gồm <strong>bốn chiều</strong> (Richards &amp; Ford, 2020): <strong>Cấu trúc (Structure)</strong>, <strong>Đặc tính (Characteristics)</strong>, <strong>Quyết định cứng (Decisions)</strong> và <strong>Nguyên tắc mềm (Principles)</strong> — vẽ sơ đồ khối mới chỉ là chiều đầu tiên.</li>
<li><strong>Quyết định kiến trúc</strong> là luật cứng có CI gác cổng (và cơ chế <strong>variance</strong> có thời hạn); <strong>Nguyên tắc thiết kế</strong> là hướng dẫn mềm được cân nhắc trong buổi review PR.</li>
<li><strong>Kiến trúc</strong> và <strong>Thiết kế chi tiết</strong> là một phổ liên tục có phản hồi hai chiều, không phải bức tường chia vai — phân định nhanh bằng <strong>phép thử 3 câu hỏi</strong> (chi phí đảo ngược, tác động đặc tính, phạm vi ảnh hưởng).</li>
<li>Thế nào là kiến trúc phụ thuộc vào <strong>ngữ cảnh</strong>: trong LabFlow, chuẩn giờ UTC + ràng buộc <code>UNIQUE</code> ở CSDL, ID không tuần tự + cổng phân quyền, và một cổng AI gateway duy nhất đều là quyết định kiến trúc khó đổi; còn cấu trúc dữ liệu nội bộ trong một hàm helper chỉ là thiết kế chi tiết.</li>
<li>Quản chặt việc vặt làm đội tê liệt, còn thả lỏng ranh giới lớn sẽ dính đặt trùng phòng, lỗ hổng IDOR và những đợt di trú đắt đỏ ở Tháng 6 — hãy giữ bộ luật cứng ít, trúng huyệt và chạy tự động.</li>
<li>Bước tiếp theo: sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Bài 1.2 — Đặc tính kiến trúc</a> để phóng to vào Chiều 2: cách rút đặc tính ngầm từ yêu cầu và chọn tối đa ba đặc tính chủ đạo cho LabFlow (xem thêm <a href="/roadmap/software-architect">Lộ trình Software Architect</a> và <a href="/roadmap/backend">Lộ trình Backend</a>).</li>
</ul>

<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Cổng tài liệu cộng đồng chính thức tổng hợp mẫu ADR (Nygard, MADR), vòng đời và công cụ lưu trữ quyết định kiến trúc.</span></span>
</a>
<a class="link-card" href="https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Documenting Architecture Decisions — Michael Nygard (2011)</span><span class="lc-sub">Bài viết gốc ngắn gọn khai sinh khái niệm ADR đặt ngay cạnh mã nguồn trong Git.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model — Simon Brown</span><span class="lc-sub">Tài liệu chính thức hướng dẫn biểu diễn ranh giới cấu trúc ở 4 mức phóng to mà không trộn lẫn kiến trúc vĩ mô với chi tiết code.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Mẫu tài liệu kiến trúc arc42</span><span class="lc-sub">Khung tài liệu thực dụng 12 mục nối liền mục tiêu chất lượng, ràng buộc, cấu trúc khối và quyết định kiến trúc.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc tự động cho Java</span><span class="lc-sub">Tài liệu chính thức để biến các Quyết định kiến trúc cứng thành bài test JUnit tự chạy trong CI Spring Boot.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Tình huống công nghiệp thật về căn chỉnh cấu trúc, đặc tính năng suất lập trình viên và quyết định ranh giới thành phần chặt chẽ.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Segment — Goodbye Microservices (2018)</span><span class="lc-sub">Bài tổng kết kỹ thuật chính thức phân tích cái giá khi cấu trúc phức tạp lệch pha với đặc tính vận hành và quyết định hợp nhất lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Architecture characteristics: finding the \"-ilities\" that really matter|||1.2 — Đặc tính kiến trúc: tìm ra những \"-ility\" thật sự quan trọng",
      slug: "swarch-1-2-dac-tinh",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách rút đặc tính ngầm từ yêu cầu nghiệp vụ, chọn tối đa ba đặc tính chủ đạo, tránh bẫy trung bình cộng và đo cả đặc tính vận hành lẫn cấu trúc bằng Node.js và Java 21.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Architecture Characteristics</span>
<h2>You cannot maximize every "-ility" — find the hidden ones, pick at most three to drive your design, and measure them</h2>
<p class="lead">Every software system has features (what it does) and <strong>architecture characteristics</strong> — the "-ilities" describing <em>how well</em> it survives real load, failures, deadlines, and attacks. In practice, stakeholders almost never hand you a neat list of "-ilities"; instead, they drop business wishes while hiding critical constraints between the lines. This lesson gives you a repeatable method to <strong>extract implicit characteristics</strong> from everyday requirements, ruthlessly narrow them down to <strong>at most three driving characteristics</strong>, and replace vague adjectives ("fast", "maintainable") with <strong>real metrics and automated tests</strong> in Node.js and Java 21.</p>

<div class="callout ok"><p>↪ Already covered on the platform: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd8-1">SWD392 3.A — Software quality attributes (Ch.20)</a> introduces the classic textbook list of nine quality attributes and why they conflict, and <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">SWD392 3.2 — Quality attributes &amp; trade-offs</a> reviews the core definitions and classic security-vs-performance or cache-vs-consistency trade-offs. We will <strong>not</strong> repeat those definitions here — instead, this lesson focuses on what working architects actually struggle with: uncovering <em>implicit</em> characteristics hidden inside business stories, enforcing the <strong>top-3 budget</strong> on LabFlow AI, and proving every chosen characteristic with executable numbers.</p></div>

<h3>1. What actually qualifies as an Architecture Characteristic?</h3>
<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Lesson 1.1</a>, we saw that <strong>Architecture Characteristics</strong> form Dimension 2 of Richards &amp; Ford’s four-dimensional model. Many developers casually treat the term as a synonym for "any non-functional requirement on a checklist." That is too loose. When choosing an apartment to rent near university, criteria like <em>distance to campus</em>, <em>monthly rent</em>, <em>quietness</em>, and <em>building security</em> genuinely shape which building you pick; the color of the kitchen curtains does not. Software works the exact same way.</p>

<p>In <em>Fundamentals of Software Architecture</em> (2020), Mark Richards and Neal Ford set <strong>three strict criteria</strong> that a quality must satisfy to count as an <strong>Architecture Characteristic</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Specifies a non-domain design consideration</div><div class="lz-nsub">It sits outside business feature logic ("book a room", "export rubric CSV"). Instead, it constrains <em>how</em> the system operates, evolves, or protects itself while running those features.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Influences some structural aspect of the design</div><div class="lz-nsub">If a requirement does not change your modules, data stores, sync-vs-async boundaries, deployment topology, or runtime guards, it is a local feature/UI requirement — not an architectural driver.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is critical or important to application success</div><div class="lz-nsub">Every characteristic adds cost and complexity. Only qualities whose failure would break trust, budget, legal compliance, or team delivery belong on your architectural shortlist.</div></div></div>
</div>

<p>To avoid blind spots when reading requirements, seasoned architects group characteristics into <strong>three practical buckets</strong> rather than memorizing one flat list:</p>
<ul>
<li><strong>Operational characteristics:</strong> How the system behaves while running — <em>availability</em>, <em>fault tolerance</em>, <em>performance</em>, <em>scalability</em>, <em>elasticity</em> (handling sudden bursts vs. steady growth), <em>recoverability</em> (how fast service must resume after a crash — RTO, Recovery Time Objective — and how much data loss is tolerable — RPO, Recovery Point Objective), and <em>cost feasibility</em>.</li>
<li><strong>Structural characteristics:</strong> How the codebase and deployment units behave when engineers change them — <em>modularity</em>, <em>maintainability</em>, <em>testability</em>, <em>deployability</em>, <em>configurability</em>, and <em>upgradeability</em>.</li>
<li><strong>Cross-cutting characteristics:</strong> System-wide properties that touch almost every module — <em>data integrity</em>, <em>security</em>, <em>auditability</em>, <em>privacy</em>, <em>legal compliance</em>, and <em>accessibility</em>.</li>
</ul>

<h3>2. Extracting implicit characteristics from everyday business requirements</h3>
<p>Real project specifications rarely contain a clean sentence saying: <em>"Please optimize for Fault Tolerance, Cost Boundedness, and Auditability."</em> Instead, a lecturer, product manager, or outsourcing client speaks in business stories. Your job as an engineer thinking architecturally is to separate <strong>Explicit characteristics</strong> (stated directly in the spec) from <strong>Implicit characteristics</strong> (never written down, yet guaranteed to break the project if ignored).</p>

<p>Use this four-step translation loop whenever you read a user story, Capstone SRS, or client RFP (Request for Proposal):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the business sentence</span><span class="lz-d">Capture the exact operational constraint, user behavior, budget cap, or regulatory fear — not just the happy-path button click.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ask "what breaks it?"</span><span class="lz-d">Imagine peak traffic, a hung external API, a teammate pushing a bug on Friday, or a hostile user spamming the endpoint.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Name the "-ility"</span><span class="lz-d">Map that failure mode to a precise characteristic (explicit or implicit) and note which structural choice it forces.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Attach a measurable signal</span><span class="lz-d">Write down the concrete number or CI test that proves whether the system still meets that characteristic next month.</span></div>
</div>

<p>Let us apply this exact translation to six realistic requirements from <strong>LabFlow AI</strong> (our course-wide capstone: lab booking, equipment checkout, IoT telemetry, and AI rubric assistant):</p>

<table>
<thead>
<tr><th>What the stakeholder / SRS actually says</th><th>Explicit or Implicit?</th><th>Extracted Characteristic</th><th>Structural impact forced on LabFlow</th></tr>
</thead>
<tbody>
<tr><td>"Two students must never hold the same lab room or oscilloscope in the same time slot."</td><td><strong>Explicit</strong></td><td>Data Integrity &amp; Consistency</td><td>Single source of truth per module + DB <code>UNIQUE</code> constraints + transactional writes (not naive check-then-insert in app RAM).</td></tr>
<tr><td>"500 students open the booking page during the 15-minute end-of-term registration window."</td><td><strong>Explicit</strong></td><td>Performance &amp; Burst Elasticity (local)</td><td>Composite DB indexes on <code>(room_code, slot_utc)</code>, bounded connection pool, pagination/read caching where safe.</td></tr>
<tr><td>"Students submit lab reports for AI rubric feedback; campus provides one 6 GB VPS and a tight monthly AI budget."</td><td><strong>Implicit</strong></td><td>Fault Tolerance &amp; Cost-Bounded Availability</td><td>Async queue/stream for long LLM calls (&gt;100–125s Cloudflare timeout), single AI gateway with fallback providers, daily soft/hard spending caps.</td></tr>
<tr><td>"Five students build booking, equipment, IoT, and AI in parallel and ship updates every week."</td><td><strong>Implicit</strong></td><td>Modularity &amp; Safe Deployability</td><td>Modular Monolith boundaries, zero cross-module internal table joins, reproducible image build + post-deploy smoke test.</td></tr>
<tr><td>"Next month the academic office might ask who overrode a student’s AI grade or canceled an approved loan."</td><td><strong>Implicit</strong></td><td>Auditability</td><td>Append-only audit log recording actor ID, UTC timestamp, old/new values, and reason — never destructive silent <code>UPDATE</code>s.</td></tr>
<tr><td>"Students log in with campus accounts and ask the AI assistant questions about lab safety."</td><td><strong>Implicit</strong></td><td>Security &amp; Abuse Resistance</td><td>Explicit boundary auth policy + per-user/per-IP request rate limits so one script cannot burn the whole daily token cap.</td></tr>
</tbody>
</table>

<p><strong>What if…?</strong> What happens when a team ignores an <em>implicit</em> characteristic because "nobody wrote it in the ticket"? Real production incidents on <code>cuongthai.com</code> answer that question better than any textbook:</p>

<div class="note-ct"><p><strong>Four implicit characteristics uncovered by real incidents on <code>cuongthai.com</code>:</strong></p>
<ul>
<li><strong>Runtime Portability / Verifiable Deployability (18/08/2026):</strong> The backend Docker image was accidentally built from the wrong Dockerfile (Alpine/musl base while the Prisma engine required glibc). The build turned green, the registry push turned green, and container swap succeeded — yet the backend entered an infinite restart loop and <strong>the API returned 502 for roughly seven minutes</strong>. Lesson: "green build" does not prove a runnable artifact; a pre-push verification gate became a mandatory deployability safeguard.</li>
<li><strong>Environment Isolation / Test Safety (10/10/2026):</strong> Running dev/test code on a personal laptop with live Cloudflare R2 credentials polluted the production bucket (98 test files had to be cleaned up manually), and an automated run sent real report emails outward, triggering dozens of bounces to fake addresses. Lesson: non-production runs must automatically switch storage and email into an isolated sandbox.</li>
<li><strong>Release Idempotency (19–20/08/2026, desktop app release):</strong> Multiple concurrent sessions triggered releases simultaneously, causing 11 version bumps in 4.5 hours — some versions were bumped and never actually published, while one version was built twice on top of the same release because GitHub Actions <code>concurrency:</code> queues rather than blocks duplicate versions. Lesson: a single release script plus a workflow guard blocking overwrites of already-published versions.</li>
<li><strong>Perceived Responsiveness (AI gateway streaming measurement):</strong> One gateway returned hundreds of chunks inside the exact same millisecond — technically using a streaming protocol, yet users saw a frozen screen followed by an instant wall of text ("fake streaming"), whereas another gateway streamed tokens progressively. Lesson: measure what the user actually experiences, not just the protocol header.</li>
</ul></div>

<p><strong>Attacker / abuse angle — when missing implicit characteristics become an attack surface:</strong> Suppose LabFlow launches its AI rubric assistant without identifying <strong>Abuse Resistance (Cost Boundedness)</strong> and <strong>Auditability</strong> as explicit architectural requirements. Two attacks immediately become trivial:</p>
<ol>
<li><strong>Denial of Wallet (cost-exhaustion attack):</strong> A curious student or external bot writes a 5-line script firing concurrent prompts at <code>POST /api/ai/ask</code>. Without per-user/per-day and per-IP rate limits (counting <em>user questions</em>, not internal tool-calling loops — exactly as <code>cuongthai.com</code> enforces) plus two-tier daily spending caps (soft cap cuts background tasks, hard cap cuts all LLM traffic), five minutes of spam drains the entire semester’s AI budget and knocks the assistant offline for everyone else.</li>
<li><strong>Repudiation (untraceable tampering):</strong> If a lab assistant’s compromised account edits a grade or deletes an equipment-damage record and the system only runs <code>UPDATE</code> without an immutable audit trail (actor, UTC time, before/after state), nobody can prove what happened or restore trust.</li>
</ol>

<p>At large industry scale, misidentifying which characteristics actually drive a workload carries huge consequences. In 2023, the official <a href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">Prime Video Tech engineering blog</a> published a widely studied case: their audio/video quality monitoring service had originally been decomposed into distributed serverless components (Step Functions, Lambda, passing video frames through S3) to maximize independent scaling of small pieces. Under high-throughput real load, however, the characteristics that actually determined survival were <strong>cost feasibility</strong> and <strong>high-throughput efficiency</strong> — and frequent state transitions plus S3 frame transfers became the bottleneck. After consolidating those components into a single process, the Prime Video team reported roughly a 90% infrastructure cost reduction alongside higher scaling capability. The takeaway is <em>not</em> "microservices or serverless are always expensive" — the takeaway is that <strong>if your structure optimizes the wrong characteristic, you pay for complexity that works against your real goal</strong>.</p>

<h3>3. The Rule of Three: why you must pick at most three Driving Characteristics</h3>
<p>Here is the hardest discipline for student teams and junior engineers: <strong>choosing what NOT to optimize</strong>. Every architecture characteristic you elevate to "top priority" pulls your design in a different direction and adds structural friction:</p>
<ul>
<li>Maximizing <strong>Data Consistency</strong> (strict relational transactions, serialized locks) pushes back against <strong>Extreme Write Scalability</strong>.</li>
<li>Maximizing <strong>Security &amp; Auditability</strong> (encryption, token validation, immutable audit writes on every mutation) adds CPU and I/O latency, pushing back against <strong>Ultra-Low Latency</strong>.</li>
<li>Maximizing <strong>Modularity / Deployability</strong> via many separate network services adds network hops, retries, and observability overhead, pushing back against <strong>Simplicity &amp; Cost Feasibility</strong>.</li>
</ul>

<p>Richards &amp; Ford recommend keeping your set of <strong>Driving Characteristics</strong> (the ones that actively dictate your architecture style and major ADRs) tightly constrained — in practice, <strong>select at most three top driving characteristics</strong> (aligned with the 3–5 top Quality Goals in <a href="https://arc42.org/" target="_blank" rel="noopener">arc42 Section 1.2</a>). Everything else falls into one of two explicit lower tiers:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 1 · Top 3 Driving</span><span class="lz-v"><strong>Shapes architecture style &amp; hard ADRs.</strong> For LabFlow AI: (1) <em>Data Integrity &amp; Consistency</em>, (2) <em>Fault Tolerance &amp; Cost-Bounded Availability</em>, (3) <em>Modularity &amp; Safe Deployability</em>. When trade-offs collide, these three win.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 · Baseline (Table Stakes)</span><span class="lz-v"><strong>Must meet clean engineering standards, not over-engineered.</strong> For LabFlow AI: <em>Security &amp; Abuse Resistance</em> (auth boundary + rate limits), <em>Auditability</em> (append-only log for grade/loan edits), and <em>Performance</em> (fast enough for 500 students — e.g., 95% of requests finishing under 250ms, written <code>p95 &lt; 250ms</code>, not microsecond trading speed).</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 · Explicitly Deprioritized</span><span class="lz-v"><strong>Documented as "NOT a goal in v1" so nobody wastes sprints on it.</strong> For LabFlow AI: <em>Multi-region active-active failover</em>, <em>auto-scaling 100 containers per second</em>, <em>offline mobile conflict-free replication</em>.</span></div>
</div>

<p>Notice a subtle but vital point about <strong>Tier 2 (Baseline)</strong>: putting <em>Security</em> in Tier 2 does <strong>not</strong> mean "security is unimportant"! It means security follows established baseline controls (auth boundary, parameterized queries, rate limits, sandbox keys) rather than dictating a custom multi-air-gapped deployment topology like a defense bank. Your Top 3 Driving Characteristics are the ones that <strong>differentiate your structural shape</strong> when choosing between styles in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Wishlist Architecture" (rating all 9 attributes as 5/5 priority).</strong> In countless SWP391/SEP490 slides and real kickoff decks, teams copy nine attributes from a textbook and write "High Priority" next to every single one. When everyone’s wish is P0, <strong>nothing is P0</strong>: as soon as caching conflicts with live seat availability or a tight 6 GB RAM budget conflicts with running six microservices, the team has no compass to decide. Force every stakeholder to fit the driving list into <strong>at most three slots</strong> — and write down what you deliberately deprioritized so nobody sneaks it back in mid-sprint.</p></div>

<h3>4. You cannot manage what you cannot measure</h3>
<p>Once you pick your Top 3 Driving Characteristics and Baseline thresholds, strip away every vague adjective. Words like <em>"fast"</em>, <em>"highly available"</em>, or <em>"clean and modular"</em> cannot be tested in CI, cannot settle an argument in a code review, and cannot warn you before production fails. Every characteristic needs an <strong>objective metric</strong> across three families:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Operational Metrics (Runtime behavior)</div><div class="lz-nsub"><strong>Latency percentiles (p50, p95, p99</strong> — e.g., <code>p95</code> is the threshold under which 95% of requests complete, exposing the slowest 5% tail) — never rely on average alone (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-9-1-do-cai-gi">Deploy VPS 9.1</a>); <strong>Error rate (%)</strong>; <strong>Availability SLO (Service Level Objective — internal service target, distinct from a contractual SLA) &amp; Error Budget</strong> (e.g., 99.5% = 216 min/month allowed downtime — see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5</a>); <strong>MTTR</strong> (Mean Time To Recovery); daily token/cost burn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Structural Metrics (Code &amp; module health)</div><div class="lz-nsub"><strong>Afferent Coupling (Ca)</strong>: how many other modules depend on this module. <strong>Efferent Coupling (Ce)</strong>: how many other modules this module depends on. <strong>Instability (I = Ce / (Ca + Ce))</strong>: measures resistance to change, <em>not</em> code quality — <code>I = 0.00</code> (<code>Ca &gt; 0, Ce = 0</code>, like <code>shared-kernel</code>) means many depend on it so edits cascade widely, while <code>I = 1.00</code> (<code>Ca = 0, Ce &gt;= 1</code>) simply means no other module depends on it so it is safe to change (every clean leaf/entrypoint module has <code>I = 1.00</code>). Teams use <code>I</code> to enforce the <em>Stable Dependencies Principle</em> (foundational modules like <code>shared-kernel</code> must stay near <code>I = 0.00</code> and never depend back on high-<code>I</code> modules). <strong>Cyclomatic Complexity (CC)</strong>: count of independent execution paths (decision branches). Automated import/layer violation count.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Delivery &amp; Process Metrics (Change safety)</div><div class="lz-nsub"><strong>Post-deploy smoke-test pass rate</strong> (remember <code>cuongthai.com</code>’s 404 gate after the 02/07/2026 partial-build incident), <strong>Change Failure Rate</strong> (percentage of deploys causing 502/rollback), and CI test runtime.</div></div></div>
</div>

<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>, you will wrap these metrics into the formal 6-part <strong>Quality Attribute Scenario</strong> format (stimulus, source, environment, artifact, response, response measure) used by SEI’s ATAM in <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Chapter 11</a>. Right now, let us prove with real running code why choosing the wrong metric — especially <strong>average latency</strong> or unmeasured "clean code" — fools teams every single week.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Judging performance by Average (Mean) Latency or Vanity Metrics.</strong> Suppose 188 out of 200 room-booking requests finish in 15–35 ms, while 12 requests hit a database lock or cold cache and stall for 420–2,240 ms. The arithmetic average is just <strong>103.75 ms</strong> — comfortably under a "200 ms average" dashboard target! Yet <strong>p95 is 510 ms</strong> and <strong>p99 is 1,910 ms</strong>: one in twenty students freezes on the booking button, clicks again, and triggers duplicate submissions. Always gate latency on <strong>p95 / p99</strong>, and pair every structural claim ("our code is modular") with an automated coupling/complexity check.</p></div>

<h3>5. Run it yourself: extracting characteristics, catching tail latency, and measuring modularity</h3>
<p>Every concept above runs locally on your machine with zero external npm installs on Node 22+ (direct <code>.ts</code> execution works by default from Node <code>22.18</code> / <code>23.6+</code>; on earlier Node 22 versions pass <code>--experimental-strip-types</code>; <code>node:sqlite</code> needs no flag from Node <code>22.13+</code>) and JDK 21.</p>

<h4>Demo 1 — Extracting Explicit &amp; Implicit Characteristics and enforcing the Top-3 budget</h4>
<p>Run the LabFlow extractor script (note: the 1–5 ratings for Business Impact, Failure Severity, and Structural Influence are transparent pedagogical assumptions — edit them for your own project and observe how rankings shift):</p>
<pre><code class="language-bash">node chay/swarch-1-2-dac-tinh/01-extract-implicit-characteristics.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-2-dac-tinh/01-extract-implicit-characteristics.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Weighted ranking (max 25) with StructuralInfluence tie-breaker to enforce Max 3 Driving</span>
const MAX_DRIVING = 3;

function priorityScore(c: CharacteristicCandidate): number {
  return c.businessImpact * 2 + c.failureSeverity * 2 + c.structuralInfluence;
}

const ranked = candidates
  .map((c) =&gt; ({ ...c, score: priorityScore(c) }))
  .sort((a, b) =&gt; (b.score - a.score) || (b.structuralInfluence - a.structuralInfluence));</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic logic output):</p>
<div class="out">=== LabFlow Architecture Characteristics Extraction &amp; Top-3 Selection ===
Formula: score = 2*BusinessImpact + 2*FailureSeverity + StructuralInfluence (max 25; tie-breaker: StructuralInfluence)
Budget : Maximum 3 Driving Characteristics

[AC-1] Data Integrity &amp; Consistency (Cross-Cutting | Explicit)
       From  : Two students must never hold the same lab room or oscilloscope in the same time slot.
       Score : 25/25 (B=5, F=5, S=5)
       Tier  : TOP-3 DRIVING (Shapes architecture structure)

[AC-2] Fault Tolerance &amp; Cost-Bounded Availability (Operational | Implicit)
       From  : AI rubric grading uses external LLM gateways (may timeout &gt;100s or 401); campus gives 1 VPS (6 GB RAM) and tight token budget.
       Score : 25/25 (B=5, F=5, S=5)
       Tier  : TOP-3 DRIVING (Shapes architecture structure)

[AC-3] Modularity &amp; Safe Deployability (Structural | Implicit)
       From  : 5 students build booking, equipment, IoT, and AI in parallel and deploy weekly without breaking other modules or causing 502 restarts.
       Score : 21/25 (B=4, F=4, S=5)
       Tier  : TOP-3 DRIVING (Shapes architecture structure)

[AC-5] Security &amp; Abuse Resistance (Cross-Cutting | Implicit)
       From  : Students log in with campus accounts; AI assistant endpoint must resist spam loops that burn daily budget.
       Score : 21/25 (B=4, F=5, S=3)
       Tier  : BASELINE / TABLE STAKES (Meet standard threshold)

[AC-4] Auditability (Cross-Cutting | Implicit)
       From  : Academic office may ask who overrode a lab grade or canceled an approved equipment loan last month.
       Score : 19/25 (B=4, F=4, S=3)
       Tier  : BASELINE / TABLE STAKES (Meet standard threshold)

[AC-6] Performance (p95 Latency) (Operational | Explicit)
       From  : 500 students open the lab booking page together during end-of-term registration window.
       Score : 17/25 (B=4, F=3, S=3)
       Tier  : BASELINE / TABLE STAKES (Meet standard threshold)

[AC-7] Global Multi-Region Elasticity (Operational | Explicit)
       From  : Stakeholder kickoff wish: auto-scale across US/EU/APAC regions for 100k concurrent users.
       Score : 9/25 (B=1, F=1, S=5)
       Tier  : EXPLICITLY DEPRIORITIZED (Do NOT over-engineer now)

Summary: 3 Explicit | 4 Implicit discovered | 3 Driving selected</div>

<p>Look at two crucial lessons in that output: first, <strong>four real characteristics (<code>AC-2</code>–<code>AC-5</code>)</strong> were <em>Implicit</em> (never written in the feature list, yet vital to survival), while even an <em>Explicit</em> kickoff wish (<code>AC-7</code>, Global Multi-Region Elasticity) is still consciously deprioritized because <code>B=1, F=1</code> fails criterion #3 (not critical to v1 success); second, notice the tie at <code>21/25</code> between <code>AC-3 (Modularity &amp; Safe Deployability)</code> and <code>AC-5 (Security &amp; Abuse Resistance)</code> — <code>AC-3</code> wins the 3rd Driving slot via the <code>StructuralInfluence</code> tie-breaker (<code>5</code> vs. <code>3</code>) because modularity directly determines our macro deployment style, while security is still rigorously enforced at Tier 2 Baseline.</p>

<h4>Demo 2 — Proving how Average (Mean) hides tail latency + real <code>node:sqlite</code> index measurement</h4>
<p>Now run Demo 2 to see both (1) a 200-request booking trace where a naive <code>mean &lt;= 200ms</code> gate gives false green while <code>p95 / p99</code> catches the stall, and (2) a live <code>performance.now()</code> benchmark over 30,000 distinct booking rows (50 rooms × 60 days × 10 hourly slots — zero double-bookings) in <code>node:sqlite</code> before and after adding a <code>UNIQUE</code> composite index on <code>(room_code, slot_utc)</code>:</p>
<pre><code class="language-bash">node chay/swarch-1-2-dac-tinh/02-mean-lies-percentile-truth.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-2-dac-tinh/02-mean-lies-percentile-truth.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Compute p50 / p95 / p99 alongside mean so tail spikes cannot hide behind fast median requests</span>
function percentile(sorted: number[], p: number): number {
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(idx, sorted.length - 1))];
}

const naiveMeanGatePass = traceStats.mean &lt;= 200;
const realPercentileGatePass = traceStats.p95 &lt;= 250 &amp;&amp; traceStats.p99 &lt;= 600;</code></pre>

<p>Real output from one run on the authoring machine (macOS arm64, Node v26.8.1 — Part 1 is deterministic; Part 2 timings will differ on your machine):</p>
<div class="out">=== Part 1: Why Average (Mean) Hides Tail Latency in LabFlow ===
Requests : 200 (188 fast 15-35ms + 12 lock/cache spikes)
Mean     : 103.75 ms
p50      : 26 ms
p95      : 510 ms
p99      : 1910 ms
Max      : 2240 ms
Naive gate  (mean &lt;= 200ms)             : PASS (FALSE CONFIDENCE!)
Strict gate (p95 &lt;= 250ms, p99 &lt;= 600ms): FAIL (CAUGHT TAIL LATENCY!)

=== Part 2: Real node:sqlite Measurement (30,000 unique rows, 120 lookups) ===
Before UNIQUE composite index -&gt; mean=1.064ms | p50=1.050ms | p95=1.131ms | p99=1.287ms
After  UNIQUE composite index -&gt; mean=0.006ms | p50=0.002ms | p95=0.003ms | p99=0.019ms
Observed p95 speedup on this run: 377x</div>

<p>Part 2 shows why "measure before and after" is non-negotiable: adding one <code>UNIQUE</code> composite index on <code>(room_code, slot_utc)</code> simultaneously enforces LabFlow’s Driving #1 (<strong>Data Integrity</strong> — zero duplicate room-slots across all 30,000 bookings) and dropped the measured <code>p95</code> lookup time from <code>1.131 ms</code> down to <code>0.003 ms</code> (a <strong>377x speedup</strong> on that run) without touching a single line of application logic or buying a bigger VPS.</p>

<h4>Demo 3 — Measuring Structural Characteristics (<code>Ca</code>, <code>Ce</code>, Instability, Cyclomatic Complexity) in CI</h4>
<p>Operational numbers like p95 are familiar, yet many developers think <strong>Modularity</strong> and <strong>Maintainability</strong> are subjective opinions. Demo 3 proves they are measurable: it scans five real TypeScript modules under <code>chay/swarch-1-2-dac-tinh/labflow-modules/</code>, computes <strong>Afferent Coupling (<code>Ca</code>)</strong>, <strong>Efferent Coupling (<code>Ce</code>)</strong>, <strong>Instability (<code>I</code>)</strong>, and <strong>Cyclomatic Complexity (<code>CC</code>)</strong>, and enforces structural thresholds via <code>node:test</code>:</p>
<pre><code class="language-bash">node --test chay/swarch-1-2-dac-tinh/03-structural-coupling-fitness.test.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-2-dac-tinh/03-structural-coupling-fitness.test.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Compute Instability I = Ce / (Ca + Ce) and Cyclomatic Complexity across real module files</span>
function measureCyclomatic(source: string): number {
  const matches = source.match(/&#92;b(if|else&#92;s+if|for|while|case)&#92;b|&amp;&amp;|&#92;|&#92;||&#92;?/g);
  return 1 + (matches ? matches.length : 0);
}

const ca = incoming.get(mod) ?? 0;
const ce = outgoing.get(mod)?.size ?? 0;
const instability = ca + ce === 0 ? 0 : Number((ce / (ca + ce)).toFixed(2));</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — test duration will vary on your machine):</p>
<div class="out">=== Structural Characteristics Report (Ca, Ce, Instability, Cyclomatic) ===
ai-assistant           | Ca=1 | Ce=1 | I=0.50 | CC= 2 | deps=[shared-kernel]
analytics-god-module   | Ca=0 | Ce=4 | I=1.00 | CC=14 | deps=[ai-assistant, booking, equipment, shared-kernel]
booking                | Ca=1 | Ce=1 | I=0.50 | CC= 3 | deps=[shared-kernel]
equipment              | Ca=1 | Ce=1 | I=0.50 | CC= 2 | deps=[shared-kernel]
shared-kernel          | Ca=4 | Ce=0 | I=0.00 | CC= 1 | deps=[]
✔ Core domain modules (booking, equipment, ai-assistant) satisfy Modularity &amp; Maintainability gates (0.440917ms)
✔ Fitness gate catches analytics-god-module violating Efferent Coupling &amp; Cyclomatic Complexity (0.0755ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 98.65525</div>

<p>Read that structural table like an X-ray of your codebase: <code>shared-kernel</code> has <code>Ca=4, Ce=0, I=0.00</code> — maximally stable because four modules rely on it and it relies on nobody (honoring the <em>Stable Dependencies Principle</em>). Notice that <code>I=1.00</code> on <code>analytics-god-module</code> is <strong>not</strong> what condemns it: any clean leaf or entrypoint module with no incoming callers (<code>Ca=0, Ce&gt;=1</code> — including <code>booking</code>, <code>equipment</code>, and <code>ai-assistant</code> once <code>analytics-god-module</code> is removed) naturally has <code>I=1.00</code>, meaning it can be modified without breaking downstream modules. What exposes <code>analytics-god-module</code> is its <strong>excessive outgoing fan-out (<code>Ce=4 &gt; 2</code>, importing across every module)</strong> and <strong>high branching complexity (<code>CC=14 &gt; 6</code>)</strong>. Instead of debating "is this code messy?" during PR review, CI flags the exact violations automatically (you will build full CI fitness suites in <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>).</p>

<h4>Spring Boot &amp; Java 21 counterpart (runnable JDK 21 scorecard + Micrometer illustration)</h4>
<p>In Java 21 + Spring Boot teams, the same two disciplines apply: enforce the Top-3 rule explicitly and quantify availability via <strong>Error Budget</strong>. Run the standalone JDK 21 scorecard:</p>
<pre><code class="language-bash">java chay/swarch-1-2-dac-tinh/04-JavaCharacteristicScorecard.java</code></pre>

<p>Core excerpt from <code>chay/swarch-1-2-dac-tinh/04-JavaCharacteristicScorecard.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Java 21 record + Top-3 validator + 30-day availability error budget calculator</span>
static String validateTopThreeRule(List&lt;ArchCharacteristic&gt; items) {
    long drivingCount = items.stream().filter(c -&gt; c.priority() == Priority.DRIVING).count();
    if (drivingCount &gt; 3) {
        return "REJECTED: " + drivingCount + " Driving characteristics selected (max is 3 — avoid wishlist architecture!)";
    }
    return "ACCEPTED: " + drivingCount + " Driving characteristics locked in";
}

static double monthlyErrorBudgetMinutes(double availabilityPercent) {
    double minutesIn30Days = 30.0 * 24.0 * 60.0; // 43,200 minutes
    return minutesIn30Days * (1.0 - availabilityPercent / 100.0);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">=== Java 21 Counterpart: Top-3 Characteristics &amp; Error Budget ===
Check 1 (Wishlist with 5 DRIVING) -&gt; REJECTED: 5 Driving characteristics selected (max is 3 — avoid wishlist architecture!)
Check 2 (LabFlow focused plan)    -&gt; ACCEPTED: 3 Driving characteristics locked in

LabFlow Measurable Scorecard:
  [DRIVING      ] Data Integrity &amp; Consistency                 | Duplicate slot rows -&gt; 0
  [DRIVING      ] Fault Tolerance &amp; Cost-Bounded Availability  | Monthly availability / AI daily cap -&gt; &gt;= 99.5% &amp; cap enforced
  [DRIVING      ] Modularity &amp; Safe Deployability              | Module Ce &amp; smoke-test pass rate -&gt; Ce &lt;= 2 &amp; 100% smoke pass
  [BASELINE     ] Auditability                                 | Grade/loan mutation logs -&gt; 100% logged with actor+UTC
  [DEPRIORITIZED] Global Multi-Region Elasticity               | Multi-region failover -&gt; Not targeted in v1

30-Day Availability Error Budget Reference (43,200 min/month):
  SLO  99.00% -&gt; allowed downtime = 432.00 minutes / 30 days
  SLO  99.50% -&gt; allowed downtime = 216.00 minutes / 30 days
  SLO  99.90% -&gt; allowed downtime =  43.20 minutes / 30 days
  SLO  99.99% -&gt; allowed downtime =   4.32 minutes / 30 days</div>

<p>Look at that last table — it instantly clarifies why teams never casually promise "99.99% uptime" on a single student VPS: <strong>99.5%</strong> gives you 216 minutes/month of budget (surviving planned updates and a brief incident like <code>cuongthai.com</code>’s 7-minute 502), whereas <strong>99.99%</strong> leaves just <strong>4.32 minutes</strong> in an entire month (meaning one bad restart blows the whole month’s budget and forces expensive multi-node active-active redundancy).</p>

<p>In a full Spring Boot service, you publish real <code>p50 / p95 / p99</code> latency percentiles automatically through <strong>Micrometer</strong> and Spring Boot Actuator (<code>/actuator/metrics</code>). <em>(This snippet is illustrative and not executed here — it requires a Spring Boot + Micrometer Maven/Gradle project; the equivalent percentile computation already ran live in Demo 2 above.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + Micrometer percentile Timer (not executed in this standalone lesson)</span>
@Service
public class BookingMetricsService {
    private final Timer bookingLatencyTimer;

    public BookingMetricsService(MeterRegistry registry) {
        this.bookingLatencyTimer = Timer.builder("labflow.booking.latency")
                .description("Room booking request duration")
                .publishPercentiles(0.5, 0.95, 0.99)
                .serviceLevelObjectives(Duration.ofMillis(250), Duration.ofMillis(600))
                .register(registry);
    }

    public BookingResult bookWithMetrics(Supplier&lt;BookingResult&gt; action) {
        return bookingLatencyTimer.record(action);
    }
}</code></pre>

<h3>6. Trade-offs and a copy-ready ADR-0008 for LabFlow AI</h3>
<p>Committing to a strict Top-3 shortlist and objective measurements is itself an architectural trade-off:</p>
<ul>
<li><strong>What you gain:</strong> Crystal-clear tie-breaking whenever requirements conflict (e.g., LabFlow sacrifices aggressive room-list caching if it risks stale double-booking), realistic infrastructure budgets (no paying for 99.99% multi-region hardware on a 6 GB VPS), and objective CI/observability signals instead of gut feelings.</li>
<li><strong>What you pay:</strong> Upfront discovery time with stakeholders (negotiating what gets deprioritized feels uncomfortable at first), plus ongoing effort to collect metrics (p95 histograms, coupling checks) and revisit the Top 3 if the business pivots later.</li>
<li><strong>When NOT to spend days scoring characteristics:</strong> A throwaway 2-day prototype or an internal script used by one person. Even then, spend 10 minutes writing down your one killer constraint (usually cost or data safety) so you do not accidentally leak credentials or burn API credits.</li>
</ul>

<p>Continuing LabFlow’s decision log after <code>ADR-0007</code> from <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Lesson 1.1</a>, here is a complete, ready-to-adapt <strong>ADR-0008</strong> locking in LabFlow’s Top-3 Driving Characteristics and baseline metrics:</p>
<pre><code class="language-text"># ADR-0008: Lock Top-3 Driving Architecture Characteristics &amp; Measurable Gates for LabFlow AI

- Status: Accepted (2026-12-02)
- Deciders: LabFlow Capstone Team (Backend, Frontend, Tech Lead)
- Related: ADR-0001 (Modular Monolith), ADR-0007 (Hard Decisions vs Soft Principles)

## Context
Stakeholder interviews and SRS analysis surfaced 7 quality expectations (3 explicit — including 1 kickoff wish deprioritized — and 4 implicit).
Treating all 7 as top priority creates conflicting design pressure on a 5-person student team
operating on one 6 GB RAM VPS with a capped monthly LLM budget.

## Decision
1. Adopt exactly THREE Driving Characteristics that govern structural &amp; trade-off decisions:
   - Driving #1 — Data Integrity &amp; Consistency:
     Metric: 0 duplicate (room_code, slot_start_utc) or overlapping equipment loan rows.
   - Driving #2 — Fault Tolerance &amp; Cost-Bounded Availability:
     Metric: Core booking/equipment availability &gt;= 99.5% (216 min/30-day error budget);
     LLM gateway timeout (&gt;100s) or 401 never cascades to booking; daily soft/hard cost caps enforced.
   - Driving #3 — Modularity &amp; Safe Deployability:
     Metric: Domain modules keep Efferent Coupling Ce &lt;= 2, Cyclomatic Complexity CC &lt;= 6,
     0 cross-module internal imports, and 100% pass on post-deploy smoke test (no 404/502).
2. Maintain Baseline (Table Stakes) thresholds without over-engineering:
   - Security &amp; Abuse Resistance (boundary authPolicy + per-user/IP AI rate limits),
   - Auditability (append-only actor + UTC log on grade/loan overrides),
   - Performance (booking lookup p95 &lt;= 250ms, p99 &lt;= 600ms under 500-student registration burst).
3. Explicitly Deprioritize in v1:
   - Global multi-region active-active failover, sub-10ms latency, automated container autoscaling.

## Alternatives Considered
- Option A (Optimize all 7 attributes equally): Rejected — causes wishlist paralysis &amp; budget overrun.
- Option B (Prioritize microsecond Performance over Data Integrity via eventual booking sync):
  Rejected — double-booked lab rooms destroy campus trust far more than a 30ms DB lock.

## Consequences
- Positive: Clear design compass for Chapters 3–11 (style choice, hexagonal boundaries, ATAM).
- Negative: Re-evaluating this ADR is mandatory if LabFlow later scales to multi-campus SaaS.</code></pre>

<h3>7. How this works at real companies</h3>
<ul>
<li><strong>The "$100 Test" / dot-voting workshop with PMs:</strong> When a product manager marks all nine characteristics as "High Priority," architects do not argue abstractly. They hand stakeholders 100 virtual dollars (or 3 sticky dots per person) and ask them to allocate that fixed budget across the characteristics. Suddenly the true Top 3 emerge in 15 minutes — and the PM co-owns the trade-off.</li>
<li><strong>Reading between the lines on outsourcing contracts (e.g., FPT Software):</strong> Enterprise RFPs (Requests for Proposal) often bury expensive implicit characteristics inside legal or SLA (Service Level Agreement — contractual commitment) appendices ("audit logs retained for 5 years," "zero downtime during Tokyo business hours," "must run inside client’s private VPC with no public internet"). Senior engineers hunt those clauses in Week 1 before writing an estimate.</li>
<li><strong>Making characteristics visible in CI and dashboards:</strong> A characteristic that only lives in a Word document is dead by Sprint 3. Real teams wire operational metrics (p95/p99 latency, error budget burn) into monitoring dashboards and wire structural metrics (ESLint complexity/import rules, <code>node:test</code> fitness gates, ArchUnit, SonarQube) into every pull request.</li>
<li><strong>Re-evaluating as the product matures:</strong> Your Top 3 are not engraved in stone forever. An early startup prioritizes <em>Deployability &amp; Time-to-Market</em>; two years later with paying enterprise customers, <em>Availability</em> and <em>Auditability</em> climb into the Top 3 — and a new ADR records the shift.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT] "What is an architecture characteristic (non-functional requirement)? Give an example of an <em>implicit</em> one that nobody wrote in the ticket, yet you had to handle."</strong>
  <ul>
  <li><em>Sample answer:</em> "An architecture characteristic is a non-domain quality that shapes system structure and determines success beyond features — like data integrity, fault tolerance, or deployability. In my LabFlow project, the spec only said 'AI grades student lab reports,' but the <em>implicit</em> characteristics were <strong>fault tolerance</strong> (handling Cloudflare’s ~100–125s timeout and provider 401s without crashing booking) and <strong>cost boundedness</strong> (daily spending caps and per-user rate limits so spam cannot burn the token budget)."</li>
  <li><em>Likely follow-up ("Why?"):</em> "How did you discover those implicit characteristics before launch?" → By asking "what breaks this under bad network, bad input, tight budget, or an angry user?" for each feature and reviewing real production failure modes.</li>
  <li><em>Common mistake:</em> Listing only textbook buzzwords ("security, scalability") without tying them to a concrete structural choice in a real project.</li>
  </ul>
</li>
<li><strong>[Fresher / 1–2 years] "A PM demands that our new system be the fastest, cheapest, most secure, infinitely scalable, and 99.99% available. How do you respond?"</strong>
  <ul>
  <li><em>Sample answer:</em> "I would acknowledge every goal, then explain gently with concrete trade-offs and numbers why maximizing all of them simultaneously is impossible — for example, 99.99% availability allows only 4.32 minutes of downtime per month, which requires multi-node redundancy and contradicts 'cheapest.' I would run a quick prioritization exercise to lock in <strong>at most three driving characteristics</strong>, set clean baseline standards for the rest, and record what we consciously defer in an ADR."</li>
  <li><em>Likely follow-up ("Why?"):</em> "If Security is not in your Top 3 Driving Characteristics, does that mean you skip security?" → No: Security sits in Tier 2 Baseline (mandatory controls like boundary auth, input validation, rate limits); it just does not dictate a specialized high-cost macro topology unless the domain demands it (e.g., banking/healthcare).</li>
  <li><em>Common mistake:</em> Either saying "yes, we will do all five" (setting the team up to fail) or bluntly saying "that’s impossible" without offering a structured prioritization trade-off.</li>
  </ul>
</li>
<li><strong>[1–2 years] "Our API dashboard shows an average response time of 95 ms, yet users complain the booking page freezes. What is happening, and what metrics would you track instead?"</strong>
  <ul>
  <li><em>Sample answer:</em> "Arithmetic average hides tail latency: if 95% of requests finish in 20 ms and 5% stall for 1.5 seconds due to a database lock, missing index, or cold cache, the average still looks healthy (~95 ms) while 1 in 20 users suffers a freeze. I would switch our SLO and alerts to <strong>p95 and p99 percentiles</strong> alongside error rate, then profile the slow 5% (query plans, locks, external timeouts)."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Why not track p100 (max) as your primary alert?" → A single outlier caused by a transient network blip or GC pause makes <code>max</code> too noisy and triggers alert fatigue; p95/p99 capture real systemic tail pain cleanly.</li>
  <li><em>Common mistake:</em> Guessing "let’s add more servers or Redis" before checking p95/p99 distributions and identifying whether the bottleneck is a missing composite index or lock contention.</li>
  </ul>
</li>
<li><strong>[3+ years / Senior] "Maintainability and modularity sound subjective. How do you measure and enforce them objectively across a growing engineering team?"</strong>
  <ul>
  <li><em>Sample answer:</em> "I translate them into concrete structural and delivery metrics enforced in CI: module dependency rules (zero cross-module internal imports), coupling metrics (<strong>Instability I</strong> to keep shared kernels near <code>0.00</code> under the Stable Dependencies Principle, plus <strong>Efferent Coupling Ce</strong> fan-out caps to catch god-modules early), <strong>Cyclomatic Complexity</strong> ceilings per function, plus delivery health metrics like change failure rate and smoke-test pass rate."</li>
  <li><em>Likely follow-up ("Why?"):</em> "What is the risk of enforcing strict structural metrics like Cyclomatic Complexity or Coupling in CI?" → Goodhart’s Law: teams can game a metric (e.g., splitting one clear function into ten unreadable micro-helpers just to lower CC). Metrics should trigger architectural conversations and catch clear regressions, not replace human judgment.</li>
  <li><em>Common mistake:</em> Saying "we enforce maintainability in manual code reviews" — manual vigilance degrades quickly under sprint pressure without automated checks.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/swarch-1-2-dac-tinh/01-extract-implicit-characteristics.ts</code>. Then add an 8th candidate <code>AC-8</code> from your own capstone project (picked in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Lesson 0.8</a>), classify whether it is <code>Explicit</code> or <code>Implicit</code>, assign honest 1–5 scores, and re-run to check whether it enters your Top 3 Driving list or stays in Baseline.</li>
<li>Run <code>node chay/swarch-1-2-dac-tinh/02-mean-lies-percentile-truth.ts</code> and verify that <code>Naive gate (mean &lt;= 200ms)</code> passes falsely while <code>Strict gate (p95 &lt;= 250ms, p99 &lt;= 600ms)</code> fails. Next, inspect Part 2’s before/after <code>UNIQUE</code> composite index timings on your own machine.</li>
<li>Run <code>node --test chay/swarch-1-2-dac-tinh/03-structural-coupling-fitness.test.ts</code>. Now inspect <code>chay/swarch-1-2-dac-tinh/labflow-modules/analytics-god-module/index.ts</code>, note why its <code>Ce=4</code> and <code>CC=14</code> tripped the gate, and try temporarily adding an import from <code>../equipment/index.ts</code> and <code>../ai-assistant/index.ts</code> inside <code>booking/index.ts</code> (raising <code>booking</code>’s <code>Ce</code> to 3) to watch Test 1 turn red — then revert <code>booking/index.ts</code> back to green.</li>
<li><em>(Optional Java 21 check)</em> Run <code>java chay/swarch-1-2-dac-tinh/04-JavaCharacteristicScorecard.java</code> and add <code>99.95</code> to the SLO array in <code>main</code> to compute its exact 30-day allowed downtime in minutes.</li>
</ol>
<p><strong>Done when:</strong> <code>01-extract-implicit-characteristics.ts</code> ranks your added <code>AC-8</code> cleanly within a Top-3 cap, <code>02-mean-lies-percentile-truth.ts</code> demonstrates both the false-positive mean gate and your local SQLite index speedup, and <code>03-structural-coupling-fitness.test.ts</code> fails when <code>booking</code> exceeds <code>Ce=2</code> and passes (<code>pass 2 / fail 0</code>) once reverted.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Architecture Characteristic ("-ility")</span><span class="v">A non-domain quality that shapes system structure and is critical to application success (e.g., availability, modularity, auditability).</span></div>
<div class="kv"><span class="k">Explicit vs. Implicit Characteristic</span><span class="v">Explicit is stated directly in the spec; implicit is unstated yet vital (cost cap, environment isolation, abuse resistance) and causes failure if overlooked.</span></div>
<div class="kv"><span class="k">Driving Characteristics (Top 3)</span><span class="v">At most three highest-priority characteristics that directly dictate your architectural style and break ties during design trade-offs.</span></div>
<div class="kv"><span class="k">Baseline (Table Stakes)</span><span class="v">Necessary qualities (standard security, basic audit logs, normal speed) that must meet solid engineering thresholds without over-engineering.</span></div>
<div class="kv"><span class="k">Tail Latency (p95 / p99)</span><span class="v">The response time below which 95% or 99% of requests finish — exposes slow stalls that arithmetic average (mean) hides.</span></div>
<div class="kv"><span class="k">Error Budget</span><span class="v">The allowable downtime or failure margin derived from an availability SLO (e.g., 99.5% SLO = 216 minutes per 30 days).</span></div>
<div class="kv"><span class="k">Afferent / Efferent Coupling (Ca / Ce)</span><span class="v">Ca counts incoming dependencies from other modules; Ce counts outgoing dependencies. Instability I = Ce / (Ca + Ce) spans 0.00 (stable core, risky to change) to 1.00 (leaf with Ca=0, safe to change).</span></div>
<div class="kv"><span class="k">Cyclomatic Complexity</span><span class="v">A structural metric counting independent branching paths through code; higher values signal harder testing and higher bug risk.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An <strong>Architecture Characteristic</strong> must satisfy three tests (Richards &amp; Ford, 2020): it is a non-domain consideration, it influences system structure, and it is critical to success — grouped into <strong>Operational</strong>, <strong>Structural</strong>, and <strong>Cross-Cutting</strong> families.</li>
<li>Most dangerous constraints are <strong>Implicit</strong>: extract them from business stories, budget limits, team size, and abuse scenarios before writing code (as real <code>cuongthai.com</code> incidents and the Prime Video 2023 case illustrate).</li>
<li>Avoid the <strong>Wishlist Trap</strong>: lock in <strong>at most three Driving Characteristics</strong>, place essential standards in <strong>Baseline</strong>, and explicitly document what is <strong>Deprioritized</strong> in an ADR (<code>ADR-0008</code>).</li>
<li><strong>You cannot manage what you cannot measure:</strong> replace vague adjectives with operational metrics (<code>p95 / p99</code>, error budget — never average alone), structural metrics (<code>Ca</code>, <code>Ce</code>, <code>I</code>, cyclomatic complexity), and delivery metrics (smoke tests, change failure rate).</li>
<li>Both Node.js (<code>node:test</code>, <code>performance.now()</code>, <code>node:sqlite</code>) and Java 21 / Spring Boot (Micrometer timers, ArchUnit) turn abstract "-ilities" into objective pass/fail checks.</li>
<li>Next up: in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3 — Quality attribute scenarios</a>, we turn today’s measurable characteristics into formal 6-part testable scenarios ready for <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">trade-off analysis</a> and ATAM (see also the <a href="/roadmap/software-architect">Software Architect Roadmap</a> and <a href="/roadmap/backend">Backend Roadmap</a>).</li>
</ul>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 — Quality Goals (Section 1.2)</span><span class="lc-sub">Official template recommending a focused shortlist of top 3–5 concrete quality goals rather than an endless wishlist.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech (2023) — Scaling Up Audio/Video Monitoring</span><span class="lc-sub">Official engineering post showing how realigning structure with cost feasibility and throughput solved a distributed bottleneck.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F — Software Architecture Certification</span><span class="lc-sub">Official curriculum body covering systematic extraction, prioritization, and evaluation of quality requirements.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Cloud Design Patterns</span><span class="lc-sub">Official pattern catalog organized directly by architecture characteristics (availability, data management, resiliency, performance).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in perf_hooks, node:test, and node:sqlite used in this lesson’s runnable metric and fitness demos.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference on composite indexes, unique constraints, and query planning behind data integrity and p95 latency.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Đặc tính Kiến trúc</span>
<h2>Không thể tối đa mọi "-ility" — hãy tìm đặc tính ngầm, chọn tối đa ba đặc tính chủ đạo, và đo chúng bằng số thật</h2>
<p class="lead">Mọi hệ thống phần mềm đều có hai mặt: <strong>tính năng (features)</strong> — hệ thống làm được việc gì, và <strong>đặc tính kiến trúc (architecture characteristics)</strong> — những chữ đuôi "-ility" quyết định hệ thống sống sót tốt tới đâu trước tải thật, sự cố, deadline và kẻ xấu. Ngoài đời đi làm, khách hàng hầu như không bao giờ đưa sẵn một bảng "-ility" gọn gàng; họ chỉ kể câu chuyện nghiệp vụ và giấu những ràng buộc sống còn ở giữa các dòng chữ. Bài này trao cho bạn quy trình bài bản để <strong>rút đặc tính ngầm (implicit characteristics)</strong> từ yêu cầu thường ngày, kiên quyết lọc xuống <strong>tối đa ba đặc tính chủ đạo (driving characteristics)</strong>, và biến những tính từ mơ hồ ("nhanh", "dễ bảo trì") thành <strong>chỉ số đo được cùng bài kiểm tự động</strong> trên Node.js và Java 21.</p>

<div class="callout ok"><p>↪ Đã học ở trên web: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-slide-swd8-1">SWD392 3.A — Thuộc tính chất lượng phần mềm: chín thuộc tính và đánh đổi (Ch.20)</a> đã giới thiệu danh sách chín thuộc tính chất lượng theo giáo trình và lý do chúng xung đột nhau, còn <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">SWD392 3.2 — Quality attributes &amp; đánh đổi</a> đã tóm tắt định nghĩa cốt lõi cùng các cặp đánh đổi kinh điển (mã hoá vs hiệu năng, cache vs nhất quán). Bài này <strong>không</strong> giảng lại phần định nghĩa sách giáo khoa đó — ta đi thẳng vào phần người đi làm thật sự vướng: săn tìm <em>đặc tính ngầm</em> giấu trong lời khách hàng, ép ngân sách <strong>tối đa 3 đặc tính chủ đạo</strong> cho LabFlow AI, và biến đặc tính thành con số đo thật chạy được.</p></div>

<h3>1. Thứ gì mới thật sự là một Đặc tính kiến trúc?</h3>
<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Bài 1.1</a>, bạn đã biết <strong>Đặc tính kiến trúc (Architecture Characteristics)</strong> là chiều thứ hai trong mô hình bốn chiều của Mark Richards &amp; Neal Ford. Nhiều lập trình viên hay gom mọi "yêu cầu phi chức năng" vào một rổ. Cách đó quá rộng. Hãy liên tưởng tới việc <strong>chọn thuê phòng trọ gần trường đại học</strong>: những tiêu chí như <em>gần trường</em>, <em>tiền thuê vừa túi</em>, <em>yên tĩnh để học</em> và <em>an ninh tốt</em> quyết định thẳng việc bạn chọn toà nhà nào — và bạn không thể tối đa cả bốn cùng lúc (gần trường + yên tĩnh + an ninh cao thì hiếm khi rẻ). Trong khi đó, màu rèm cửa sổ không phải "đặc tính kiến trúc" của căn nhà vì nó chẳng thay đổi việc bạn chọn toà nhà nào.</p>

<p>Trong <em>Fundamentals of Software Architecture</em> (2020), Richards &amp; Ford đặt ra <strong>ba tiêu chí rõ ràng</strong> để một phẩm chất được gọi là <strong>Đặc tính kiến trúc</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Là cân nhắc thiết kế ngoài nghiệp vụ (Non-domain consideration)</div><div class="lz-nsub">Nó không phải nghiệp vụ cụ thể ("đặt phòng lab", "xuất file CSV điểm"). Nó quy định <em>cách</em> hệ thống vận hành, thay đổi hoặc tự bảo vệ trong lúc chạy những nghiệp vụ đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tác động tới cấu trúc thiết kế (Influences structure)</div><div class="lz-nsub">Nếu một yêu cầu không làm thay đổi cách chia module, CSDL, ranh giới đồng bộ/bất đồng bộ, cách triển khai hay chốt bảo vệ khi chạy, nó chỉ là yêu cầu tính năng/giao diện cục bộ — không phải đặc tính dẫn dắt kiến trúc.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Then chốt cho thành công của hệ thống (Critical to success)</div><div class="lz-nsub">Mỗi đặc tính bạn thêm vào đều kéo theo chi phí và độ phức tạp. Chỉ những phẩm chất mà nếu hỏng sẽ phá vỡ niềm tin người dùng, ngân sách, pháp lý hoặc tiến độ đội mới xứng đáng nằm trong danh sách rút gọn.</div></div></div>
</div>

<p>Thay vì học thuộc lòng một danh sách trải dài dễ quên, kiến trúc sư gom các đặc tính vào <strong>ba nhóm lớn</strong> để soát không bị sót góc mù:</p>
<ul>
<li><strong>Nhóm Vận hành (Operational):</strong> Hệ thống cư xử ra sao khi đang chạy — <em>availability</em> (tính sẵn sàng), <em>fault tolerance</em> (khả năng chịu lỗi), <em>performance</em> (hiệu năng), <em>scalability</em> (khả năng mở rộng theo tải tăng dần), <em>elasticity</em> (độ đàn hồi trước đỉnh tải đột ngột), <em>recoverability</em> (khả năng khôi phục sau sự cố — mất bao lâu để chạy lại, gọi là RTO, và chấp nhận mất tối đa bao nhiêu dữ liệu, gọi là RPO) và <em>cost feasibility</em> (tính khả thi về chi phí).</li>
<li><strong>Nhóm Cấu trúc (Structural):</strong> Mã nguồn và gói triển khai cư xử ra sao khi đội dev đụng vào sửa — <em>modularity</em> (tính mô-đun), <em>maintainability</em> (khả năng bảo trì), <em>testability</em> (khả năng kiểm thử), <em>deployability</em> (khả năng triển khai an toàn), <em>configurability</em> (khả năng cấu hình) và <em>upgradeability</em> (khả năng nâng cấp).</li>
<li><strong>Nhóm Xuyên suốt (Cross-cutting):</strong> Chạm tới hầu hết mọi module — <em>data integrity</em> (tính toàn vẹn dữ liệu), <em>security</em> (bảo mật), <em>auditability</em> (khả năng kiểm toán/truy vết), <em>privacy</em> (quyền riêng tư), <em>legal compliance</em> (tuân thủ pháp lý) và <em>accessibility</em> (khả năng tiếp cận).</li>
</ul>

<h3>2. Rút đặc tính ngầm từ yêu cầu nghiệp vụ thường ngày</h3>
<p>Ngoài thực tế, gần như không có giảng viên hướng dẫn đồ án, PM hay khách hàng outsourcing nào mở miệng nói: <em>"Em hãy thiết kế hệ thống ưu tiên Fault Tolerance, Cost Boundedness và Auditability nhé."</em> Họ nói bằng ngôn ngữ đời sống và nỗi lo kinh doanh. Kỹ năng ăn tiền của người làm kiến trúc là phân biệt rạch ròi <strong>Đặc tính tường minh (Explicit characteristics)</strong> — ghi thẳng trên giấy yêu cầu — với <strong>Đặc tính ngầm (Implicit characteristics)</strong> — chẳng ai viết ra câu chữ rõ ràng, nhưng bỏ quên là hệ thống sập hoặc đội bị kẹt cứng.</p>

<p>Mỗi lần đọc bản SRS đồ án SWP391/SEP490 hay hồ sơ mời thầu (RFP — Request for Proposal) của khách hàng ở công ty, hãy chạy đều <strong>vòng dịch 4 bước</strong> này:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đúng câu nghiệp vụ</span><span class="lz-d">Nhặt ra ràng buộc vận hành, thói quen người dùng, trần tiền bạc hoặc nỗi sợ của bên quản lý — đừng chỉ đọc luồng bấm nút suôn sẻ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hỏi "cái gì làm nó gãy?"</span><span class="lz-d">Tưởng tượng lúc cao điểm cuối kỳ, lúc API ngoài bị treo, lúc đồng đội đẩy nhầm bản dựng chiều thứ Sáu, hay lúc kẻ xấu spam liên tục.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gọi đúng tên "-ility"</span><span class="lz-d">Ánh xạ kịch bản gãy đó sang đặc tính tường minh/ngầm cụ thể và ghi rõ nó ép mình chọn cấu trúc gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gắn tín hiệu đo được</span><span class="lz-d">Chốt một con số hoặc bài test CI chứng minh tháng sau hệ thống vẫn giữ đúng đặc tính ấy.</span></div>
</div>

<p>Áp dụng thẳng vòng dịch 4 bước cho sáu yêu cầu thực tế của dự án xuyên suốt <strong>LabFlow AI</strong> (đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến IoT, trợ lý chấm rubric bằng AI):</p>

<table>
<thead>
<tr><th>Câu nói thật của khách hàng / bản SRS</th><th>Tường minh hay Ngầm?</th><th>Đặc tính rút ra</th><th>Cấu trúc bắt buộc phải có ở LabFlow</th></tr>
</thead>
<tbody>
<tr><td>"Hai sinh viên tuyệt đối không bao giờ được giữ trùng một phòng lab hay cùng một máy hiện sóng trong một khung giờ."</td><td><strong>Tường minh (Explicit)</strong></td><td>Data Integrity &amp; Consistency (Toàn vẹn &amp; Nhất quán dữ liệu)</td><td>Một nguồn chân lý theo module + ràng buộc <code>UNIQUE</code> ở tầng CSDL + giao dịch ghi nguyên tử (không kiểm-rồi-ghi ngây thơ trên RAM app).</td></tr>
<tr><td>"500 sinh viên mở trang đặt lịch cùng lúc trong 15 phút đầu đợt đăng ký cuối kỳ."</td><td><strong>Tường minh (Explicit)</strong></td><td>Performance &amp; Local Burst Elasticity (Hiệu năng &amp; Đàn hồi đỉnh cục bộ)</td><td>Composite index trên <code>(room_code, slot_utc)</code>, giới hạn connection pool hợp lý, phân trang/cache đọc ở chỗ an toàn.</td></tr>
<tr><td>"Sinh viên nộp báo cáo để AI chấm gợi ý; trường cấp một VPS 6 GB RAM và hạn mức tiền AI hằng tháng rất chặt."</td><td><strong>Ngầm (Implicit)</strong></td><td>Fault Tolerance &amp; Cost-Bounded Availability (Chịu lỗi &amp; Sẵn sàng trong trần chi phí)</td><td>Chạy hàng đợi/stream bất đồng bộ cho việc AI lâu (vượt ngưỡng ~100–125s của Cloudflare), gom vào một cổng AI có chuỗi dự phòng, đặt trần tiền mềm/cứng theo ngày.</td></tr>
<tr><td>"Nhóm 5 sinh viên làm song song 4 mảng đặt phòng, thiết bị, IoT, AI và đẩy bản mới hằng tuần."</td><td><strong>Ngầm (Implicit)</strong></td><td>Modularity &amp; Safe Deployability (Tính mô-đun &amp; Triển khai an toàn)</td><td>Modular Monolith ranh giới rõ, cấm JOIN chéo bảng nội bộ module khác, dựng ảnh tái lập được + chốt smoke-test sau deploy.</td></tr>
<tr><td>"Tháng sau phòng đào tạo có thể hỏi lại ai đã sửa tay điểm chấm AI hoặc huỷ đơn mượn thiết bị đã duyệt."</td><td><strong>Ngầm (Implicit)</strong></td><td>Auditability (Khả năng kiểm toán)</td><td>Bảng nhật ký chỉ thêm (append-only audit log) lưu ID người thao tác, giờ UTC, giá trị cũ/mới và lý do — không ghi đè xoá dấu vết.</td></tr>
<tr><td>"Sinh viên đăng nhập tài khoản trường và hỏi trợ lý AI về quy định an toàn phòng lab."</td><td><strong>Ngầm (Implicit)</strong></td><td>Security &amp; Abuse Resistance (Bảo mật &amp; Chống lạm dụng chi phí)</td><td>Chốt phân quyền rõ ở biên + giới hạn tốc độ theo người dùng/IP để một đoạn script không đốt sạch ngân sách token cả ngày.</td></tr>
</tbody>
</table>

<p><strong>Nếu… thì sao?</strong> Điều gì xảy ra nếu đội làm phần mềm phớt lờ những <em>đặc tính ngầm</em> vì "trong ticket có ai ghi đâu"? Bốn sự cố thật từng xảy ra trên chính <code>cuongthai.com</code> trả lời rõ ràng hơn mọi bài giảng lý thuyết:</p>

<div class="note-ct"><p><strong>Bốn đặc tính ngầm lộ diện từ sự cố thật trên <code>cuongthai.com</code>:</strong></p>
<ul>
<li><strong>Khả năng tương thích môi trường chạy / Deployability kiểm chứng được (18/08/2026):</strong> Ảnh Docker backend bị dựng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma cần glibc). Kết quả: build xanh, đẩy registry xanh, tráo container xanh — nhưng ngay sau đó backend khởi động lại vô tận và <strong>API chết 502 khoảng bảy phút</strong>. Bài học: "build xanh không đồng nghĩa ảnh chạy được", buộc phải thêm chốt kiểm chạy thử trước khi đẩy.</li>
<li><strong>Cách ly môi trường / Test Safety (10/10/2026):</strong> Chạy test/dev trên máy cá nhân nhưng dùng nhầm khoá Cloudflare R2 thật khiến rác test nằm thẳng trên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo thật ra ngoài làm trả về hàng chục thư tới địa chỉ giả. Bài học: mọi môi trường ngoài production phải tự bật "hộp cát" (sandbox) lưu trữ và email.</li>
<li><strong>Tính luỹ đẳng khi phát hành / Release Idempotency (19–20/08/2026, phát hành app desktop):</strong> Nhiều phiên làm việc cùng bấm phát hành gây 11 lần tăng số phiên bản trong 4,5 giờ — vài phiên bản tăng xong không bao giờ được công bố, còn một phiên bản bị dựng hai lượt chồng lên nhau vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>. Bài học: gộp về một script phát hành duy nhất + chốt ngay trong workflow chặn dựng đè bản đã công bố.</li>
<li><strong>Độ phản hồi cảm nhận thực tế / Perceived Responsiveness (đo cổng AI):</strong> Một cổng trả hàng trăm mẩu (chunk) trong cùng một mili-giây — giao thức là stream nhưng người dùng thấy màn hình đứng im rồi hiện ụp cả đoạn ("stream giả"), trong khi cổng khác chảy chữ dần thật. Bài học: đo cảm nhận thật của người dùng cuối, đừng chỉ tin nhãn giao thức.</li>
</ul></div>

<p><strong>Góc kẻ xấu — khi bỏ sót đặc tính ngầm trở thành lỗ hổng bị khai thác:</strong> Giả sử LabFlow đưa trợ lý AI vào chạy mà không rút hai đặc tính ngầm là <strong>Abuse Resistance (chống lạm dụng đốt chi phí)</strong> và <strong>Auditability (khả năng kiểm toán)</strong>. Hai kịch bản tấn công xảy ra ngay lập tức:</p>
<ol>
<li><strong>Tấn công đốt ví (Denial of Wallet):</strong> Một sinh viên nghịch ngợm hoặc bot bên ngoài chạy vòng lặp gửi hàng trăm câu hỏi tới <code>POST /api/ai/ask</code>. Nếu không đặt giới hạn số câu/phút, câu/ngày và theo IP (đếm <em>số câu hỏi</em> của người dùng chứ không đếm số vòng gọi tool bên trong — đúng cách <code>cuongthai.com</code> đang chặn) kèm trần tiền 2 mức (mức mềm cắt việc chạy nền, mức cứng cắt toàn bộ AI), chỉ vài phút spam đủ đốt cạn ngân sách AI cả học kỳ và làm sập tính năng với mọi sinh viên khác.</li>
<li><strong>Chối bỏ trách nhiệm (Repudiation):</strong> Nếu tài khoản trợ giảng bị lộ và kẻ xấu vào sửa điểm hoặc xoá phiếu báo hỏng thiết bị mà hệ thống chỉ chạy lệnh <code>UPDATE</code> thẳng lên bảng không lưu nhật ký bất biến (ai sửa, giờ UTC nào, trước/sau ra sao), nhà trường không thể điều tra hay khôi phục công bằng.</li>
</ol>

<p>Ở quy mô công nghiệp, việc tối ưu lệch đặc tính kiến trúc còn để lại bài học đắt giá hơn nhiều. Năm 2023, blog kỹ thuật chính thức của <a href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">Prime Video Tech</a> chia sẻ một nghiên cứu tình huống nổi tiếng: dịch vụ giám sát chất lượng âm thanh/video của họ ban đầu được tách thành nhiều thành phần phân tán không máy chủ (Step Functions, Lambda, truyền khung hình qua S3) để mở rộng rời từng mảnh nhỏ. Nhưng dưới tải thực tế cao, hai đặc tính thật sự sống còn lại là <strong>tính khả thi chi phí (cost feasibility)</strong> và <strong>hiệu quả thông lượng cao (throughput efficiency)</strong> — và chính việc chuyển trạng thái dày đặc kèm đọc/ghi S3 liên tục lại thành nút thắt. Khi đội Prime Video gộp các thành phần đó về một tiến trình đơn, họ cho biết chi phí hạ tầng giảm khoảng 90% đồng thời tăng khả năng mở rộng. Bài học ở đây <em>không phải</em> "microservices hay serverless lúc nào cũng đắt" — bài học đúng là: <strong>nếu cấu trúc của bạn tối ưu sai đặc tính chủ đạo, bạn đang trả tiền cho sự phức tạp đi ngược lại mục tiêu thật của hệ thống</strong>.</p>

<h3>3. Luật số 3: vì sao chỉ được chọn tối đa ba Đặc tính chủ đạo</h3>
<p>Đây là kỷ luật khó nhất với sinh viên làm đồ án lẫn lập trình viên mới ra trường: <strong>dám chọn thứ KHÔNG tối ưu</strong>. Mỗi đặc tính bạn đẩy lên hàng đầu đều kéo kiến trúc về một hướng khác nhau và cộng thêm độ phức tạp:</p>
<ul>
<li>Tối đa <strong>Nhất quán dữ liệu (Data Consistency)</strong> bằng giao dịch chặt và khoá CSDL sẽ kéo ngược lại <strong>Khả năng mở rộng ghi cực lớn (Extreme Write Scalability)</strong>.</li>
<li>Tối đa <strong>Bảo mật &amp; Kiểm toán (Security &amp; Auditability)</strong> bằng mã hoá, kiểm quyền chặt, ghi nhật ký bất biến ở mọi thao tác sẽ tốn thêm CPU và I/O, kéo ngược lại <strong>Độ trễ siêu thấp (Ultra-Low Latency)</strong>.</li>
<li>Tối đa <strong>Triển khai độc lập từng mảnh nhỏ</strong> bằng hàng chục dịch vụ qua mạng sẽ kéo thêm độ trễ mạng, retry và hạ tầng giám sát, kéo ngược lại <strong>Đơn giản &amp; Chi phí thấp (Cost Feasibility)</strong>.</li>
</ul>

<p>Richards &amp; Ford khuyên giữ nhóm <strong>Đặc tính chủ đạo (Driving Characteristics)</strong> thật gọn — thực chiến hãy áp <strong>Luật số 3: chọn tối đa ba đặc tính chủ đạo</strong> định hình cấu trúc (cùng tinh thần mục 1.2 <em>Quality Goals</em> 3–5 mục tiêu của <a href="https://arc42.org/" target="_blank" rel="noopener">arc42</a>). Mọi đặc tính còn lại được xếp rạch ròi vào hai tầng dưới:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Top 3 Chủ đạo</span><span class="lz-v"><strong>Định hình phong cách kiến trúc &amp; các ADR cứng.</strong> Với LabFlow AI: (1) <em>Toàn vẹn &amp; Nhất quán dữ liệu</em>, (2) <em>Chịu lỗi &amp; Sẵn sàng trong trần chi phí</em>, (3) <em>Tính mô-đun &amp; Triển khai an toàn</em>. Khi đánh đổi đụng nhau, ba yếu tố này được quyền thắng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Ngưỡng đủ dùng (Baseline)</span><span class="lz-v"><strong>Phải làm tử tế theo chuẩn kỹ thuật, nhưng không tối ưu quá tay.</strong> Với LabFlow AI: <em>Bảo mật &amp; Chống lạm dụng</em> (chốt auth ở biên + rate limit), <em>Kiểm toán</em> (log sửa điểm/mượn trả), và <em>Hiệu năng</em> (đủ mượt cho 500 sinh viên — vd 95% lượt gọi xong dưới 250ms, ký hiệu <code>p95 &lt; 250ms</code>, không cần độ trễ microsecond kiểu sàn chứng khoán).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Chủ động gác lại</span><span class="lz-v"><strong>Ghi rõ "KHÔNG phải mục tiêu bản v1" để không ai đốt sprint vào nó.</strong> Với LabFlow AI: <em>Đa vùng địa lý active-active</em>, <em>tự nhân 100 container mỗi giây</em>, <em>đồng bộ offline không xung đột trên mobile</em>.</span></div>
</div>

<p>Cần hiểu thật đúng về <strong>Tầng 2 (Ngưỡng đủ dùng — Baseline)</strong>: xếp <em>Bảo mật</em> ở Tầng 2 <strong>KHÔNG</strong> có nghĩa là "bảo mật không quan trọng"! Nó có nghĩa là bảo mật được bảo vệ bằng các chốt chuẩn mực đã có (phân quyền ở biên, truy vấn có tham số, rate limit, hộp cát môi trường dev) thay vì bắt cả hệ thống phải dựng kiến trúc đa vùng cách ly vật lý kiểu ngân hàng trung ương. Top 3 Đặc tính chủ đạo là ba kim chỉ nam trực tiếp phân định hình hài phong cách kiến trúc khi bạn chọn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Danh sách điều ước" (Wishlist Architecture: đánh dấu 5/5 ưu tiên cho cả 9 thuộc tính).</strong> Rất nhiều slide bảo vệ đồ án SWP391/SEP490 và bản mở màn dự án chép đủ 9 thuộc tính từ giáo trình rồi ghi "Ưu tiên cao" cho tất cả. Khi mọi thứ đều là số 1 thì <strong>chẳng có thứ gì là số 1</strong>: hễ cache nhanh đụng độ với dữ liệu đặt phòng mới nhất, hoặc VPS 6 GB đụng độ với việc tách 6 microservice, cả đội mất la bàn và cãi nhau không dứt. Hãy ép dự án chỉ chọn <strong>tối đa ba đặc tính chủ đạo</strong> — và viết rõ những gì chủ động gác lại để không ai lén nhét vào giữa sprint.</p></div>

<h3>4. Đo được thì mới quản được</h3>
<p>Sau khi chốt xong Top 3 và ngưỡng Baseline, hãy gạch bỏ sạch các tính từ mơ hồ. Những câu như <em>"hệ thống nhanh"</em>, <em>"sẵn sàng cao"</em> hay <em>"code sạch dễ bảo trì"</em> không chạy được trong CI, không phân thắng bại được khi review PR, và không kịp báo động trước lúc production sập. Mọi đặc tính cần được neo vào <strong>ba nhóm chỉ số đo được (measurable metrics)</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ số Vận hành (Operational Metrics)</div><div class="lz-nsub"><strong>Độ trễ theo phân vị (p50, p95, p99</strong> — vd <code>p95</code> là ngưỡng thời gian mà 95% lượt gọi hoàn thành dưới mức đó, phơi bày nhóm 5% chậm nhất ở đuôi) — tuyệt đối không tin mình con số trung bình (đọc thêm <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-9-1-do-cai-gi">Deploy VPS 9.1</a>); <strong>Tỷ lệ lỗi (%)</strong>; <strong>Mục tiêu sẵn sàng SLO (Service Level Objective — mục tiêu mức dịch vụ nội bộ, phân biệt với cam kết hợp đồng SLA) &amp; Ngân sách lỗi (Error Budget)</strong> (vd 99,5% = tối đa 216 phút downtime/tháng — đọc thêm <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5</a>); <strong>MTTR</strong> (thời gian phục hồi trung bình); chi phí token theo ngày.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ số Cấu trúc (Structural Metrics)</div><div class="lz-nsub"><strong>Ghép nối hướng tâm — Afferent Coupling (Ca)</strong>: số module khác phụ thuộc vào mình. <strong>Ghép nối ly tâm — Efferent Coupling (Ce)</strong>: số module khác mà mình phụ thuộc ra ngoài. <strong>Độ bất ổn — Instability (I = Ce / (Ca + Ce))</strong>: đo mức độ <em>khó/dễ sửa đổi</em> chứ không chấm "code tốt hay xấu" — <code>I = 0,00</code> (<code>Ca &gt; 0, Ce = 0</code>, như <code>shared-kernel</code>) nghĩa là nhiều module phụ thuộc vào nó nên sửa sẽ dễ làm vỡ dây chuyền; còn <code>I = 1,00</code> (<code>Ca = 0, Ce &gt;= 1</code>) chỉ có nghĩa không ai phụ thuộc vào nó nên dễ sửa đổi mà không làm vỡ module khác (mọi module lá/entrypoint sạch đều có <code>I = 1,00</code>). Ta dùng <code>I</code> để giữ <em>Nguyên lý Phụ thuộc Ổn định (Stable Dependencies Principle)</em>: module nền như <code>shared-kernel</code> phải giữ <code>I ≈ 0</code> và không phụ thuộc ngược vào module có <code>I</code> cao. <strong>Độ phức tạp chu trình (Cyclomatic Complexity — CC)</strong>: số nhánh rẽ độc lập trong mã nguồn. Số lần vi phạm luật import trong CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ số Quy trình &amp; Triển khai (Delivery Metrics)</div><div class="lz-nsub"><strong>Tỷ lệ qua cửa kiểm khói sau deploy (smoke-test)</strong> (lá chắn của <code>cuongthai.com</code> sau sự cố 02/07/2026 dựng thiếu route 404), <strong>Tỷ lệ thay đổi gây lỗi (Change Failure Rate)</strong> — % lượt deploy gây 502/rollback, và thời gian chạy bộ kiểm thử CI.</div></div></div>
</div>

<p>Sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>, bạn sẽ đóng gói các chỉ số đo được hôm nay thành <strong>Kịch bản thuộc tính chất lượng (Quality Attribute Scenario)</strong> 6 phần chuẩn SEI để đưa vào đánh giá ATAM ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Chương 11</a>. Còn ngay bây giờ, hãy chạy mã thật để tự mắt chứng kiến vì sao chọn sai thước đo — đặc biệt là tin vào <strong>độ trễ trung bình</strong> hay cảm tính "code gọn" — đánh lừa cả đội ra sao.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đánh giá hiệu năng bằng Trung bình (Average/Mean) và chỉ số tự sướng.</strong> Giả sử trong 200 lượt đặt phòng lab, 188 lượt chạy trong 15–35 ms, nhưng 12 lượt gặp khoá CSDL hoặc hụt cache bị treo từ 420 đến 2.240 ms. Trung bình cộng vẫn chỉ là <strong>103,75 ms</strong> — lọt êm dưới ngưỡng "trung bình &lt;= 200 ms"! Nhưng thực tế <strong>p95 là 510 ms</strong> và <strong>p99 lên tới 1.910 ms</strong>: cứ 20 sinh viên thì có 1 người đứng hình ngay nút Đặt phòng, sốt ruột bấm lại lần hai gây gửi trùng. Luôn đặt cổng đo hiệu năng trên <strong>p95 / p99</strong>, và luôn đi kèm mọi tuyên bố "code mô-đun tốt" bằng bài đo coupling/complexity chạy tự động.</p></div>

<h3>5. Chạy thử từng bước: rút đặc tính, bóc trần độ trễ đuôi và đo tính mô-đun</h3>
<p>Cả bốn bản chạy thử dưới đây không cần cài thêm bất kỳ gói npm ngoài nào — chạy thẳng trên máy của bạn bằng Node 22+ (Node <code>22.18</code> / <code>23.6+</code> chạy trực tiếp tệp <code>.ts</code> không cần cờ; Node 22 bản cũ hơn thêm <code>--experimental-strip-types</code>; <code>node:sqlite</code> không cần cờ từ Node <code>22.13+</code>) và JDK 21.</p>

<h4>Demo 1 — Rút đặc tính tường minh/ngầm từ yêu cầu LabFlow và ép luật Top 3</h4>
<p>Chạy kịch bản phân loại LabFlow (lưu ý: các thang điểm 1–5 cho Business Impact, Failure Severity và Structural Influence là giả định sư phạm minh bạch — bạn hãy sửa điểm theo đúng dự án của mình rồi chạy lại):</p>
<pre><code class="language-bash">node chay/swarch-1-2-dac-tinh/01-extract-implicit-characteristics.ts</code></pre>

<p>Trích đoạn cốt lõi trong <code>chay/swarch-1-2-dac-tinh/01-extract-implicit-characteristics.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Chấm điểm ưu tiên (tối đa 25) + ưu tiên mức ảnh hưởng cấu trúc khi hoà để chốt tối đa 3 Chủ đạo</span>
const MAX_DRIVING = 3;

function priorityScore(c: CharacteristicCandidate): number {
  return c.businessImpact * 2 + c.failureSeverity * 2 + c.structuralInfluence;
}

const ranked = candidates
  .map((c) =&gt; ({ ...c, score: priorityScore(c) }))
  .sort((a, b) =&gt; (b.score - a.score) || (b.structuralInfluence - a.structuralInfluence));</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1 — kết quả logic hoàn toàn xác định):</p>
<div class="out">=== LabFlow Architecture Characteristics Extraction &amp; Top-3 Selection ===
Formula: score = 2*BusinessImpact + 2*FailureSeverity + StructuralInfluence (max 25; tie-breaker: StructuralInfluence)
Budget : Maximum 3 Driving Characteristics

[AC-1] Data Integrity &amp; Consistency (Cross-Cutting | Explicit)
       From  : Two students must never hold the same lab room or oscilloscope in the same time slot.
       Score : 25/25 (B=5, F=5, S=5)
       Tier  : TOP-3 DRIVING (Shapes architecture structure)

[AC-2] Fault Tolerance &amp; Cost-Bounded Availability (Operational | Implicit)
       From  : AI rubric grading uses external LLM gateways (may timeout &gt;100s or 401); campus gives 1 VPS (6 GB RAM) and tight token budget.
       Score : 25/25 (B=5, F=5, S=5)
       Tier  : TOP-3 DRIVING (Shapes architecture structure)

[AC-3] Modularity &amp; Safe Deployability (Structural | Implicit)
       From  : 5 students build booking, equipment, IoT, and AI in parallel and deploy weekly without breaking other modules or causing 502 restarts.
       Score : 21/25 (B=4, F=4, S=5)
       Tier  : TOP-3 DRIVING (Shapes architecture structure)

[AC-5] Security &amp; Abuse Resistance (Cross-Cutting | Implicit)
       From  : Students log in with campus accounts; AI assistant endpoint must resist spam loops that burn daily budget.
       Score : 21/25 (B=4, F=5, S=3)
       Tier  : BASELINE / TABLE STAKES (Meet standard threshold)

[AC-4] Auditability (Cross-Cutting | Implicit)
       From  : Academic office may ask who overrode a lab grade or canceled an approved equipment loan last month.
       Score : 19/25 (B=4, F=4, S=3)
       Tier  : BASELINE / TABLE STAKES (Meet standard threshold)

[AC-6] Performance (p95 Latency) (Operational | Explicit)
       From  : 500 students open the lab booking page together during end-of-term registration window.
       Score : 17/25 (B=4, F=3, S=3)
       Tier  : BASELINE / TABLE STAKES (Meet standard threshold)

[AC-7] Global Multi-Region Elasticity (Operational | Explicit)
       From  : Stakeholder kickoff wish: auto-scale across US/EU/APAC regions for 100k concurrent users.
       Score : 9/25 (B=1, F=1, S=5)
       Tier  : EXPLICITLY DEPRIORITIZED (Do NOT over-engineer now)

Summary: 3 Explicit | 4 Implicit discovered | 3 Driving selected</div>

<p>Đọc kỹ hai chi tiết cực đắt trong kết quả trên: thứ nhất, có <strong>4 đặc tính thật (<code>AC-2</code>–<code>AC-5</code>)</strong> là <em>Implicit</em> (không hề ghi thành chữ trong danh sách tính năng nhưng thiếu sẽ làm gãy dự án), trong khi một mong muốn <em>Explicit</em> nêu ngay lúc kickoff (<code>AC-7</code>, Global Multi-Region Elasticity) vẫn bị chủ động gác lại vì <code>B=1, F=1</code> không đạt tiêu chí sống còn ở bản v1; thứ hai, ở vị trí hoà điểm <code>21/25</code> giữa <code>AC-3 (Modularity &amp; Safe Deployability)</code> và <code>AC-5 (Security &amp; Abuse Resistance)</code>, <code>AC-3</code> giữ suất Chủ đạo số 3 nhờ điểm ảnh hưởng cấu trúc cao hơn (<code>S=5</code> so với <code>S=3</code>) vì nó quyết định trực tiếp hình dáng Modular Monolith của LabFlow, trong khi Bảo mật vẫn được giữ chặt ở Tầng 2 Baseline.</p>

<h4>Demo 2 — Chứng minh Trung bình nói dối + đo thật <code>node:sqlite</code> trước và sau index</h4>
<p>Chạy Demo 2 để thấy tận mắt: (Phần 1) chuỗi 200 lượt đặt phòng nơi cổng đo ngây thơ <code>mean &lt;= 200ms</code> báo xanh giả còn <code>p95 / p99</code> bắt ngay lỗi treo đuôi, và (Phần 2) phép đo thật bằng <code>performance.now()</code> trên bảng 30.000 lịch đặt phân biệt (50 phòng × 60 ngày × 10 ca — tuyệt đối không đặt trùng) trong <code>node:sqlite</code> trước và sau khi tạo <code>UNIQUE</code> composite index trên <code>(room_code, slot_utc)</code>:</p>
<pre><code class="language-bash">node chay/swarch-1-2-dac-tinh/02-mean-lies-percentile-truth.ts</code></pre>

<p>Trích đoạn cốt lõi trong <code>chay/swarch-1-2-dac-tinh/02-mean-lies-percentile-truth.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Tính p50 / p95 / p99 song song với mean để đỉnh trễ đuôi không ẩn sau đa số request nhanh</span>
function percentile(sorted: number[], p: number): number {
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(idx, sorted.length - 1))];
}

const naiveMeanGatePass = traceStats.mean &lt;= 200;
const realPercentileGatePass = traceStats.p95 &lt;= 250 &amp;&amp; traceStats.p99 &lt;= 600;</code></pre>

<p>Output thật từ một lần chạy trên máy soạn (macOS arm64, Node v26.8.1 — Phần 1 xác định; thời gian Phần 2 sẽ khác trên máy bạn):</p>
<div class="out">=== Part 1: Why Average (Mean) Hides Tail Latency in LabFlow ===
Requests : 200 (188 fast 15-35ms + 12 lock/cache spikes)
Mean     : 103.75 ms
p50      : 26 ms
p95      : 510 ms
p99      : 1910 ms
Max      : 2240 ms
Naive gate  (mean &lt;= 200ms)             : PASS (FALSE CONFIDENCE!)
Strict gate (p95 &lt;= 250ms, p99 &lt;= 600ms): FAIL (CAUGHT TAIL LATENCY!)

=== Part 2: Real node:sqlite Measurement (30,000 unique rows, 120 lookups) ===
Before UNIQUE composite index -&gt; mean=1.064ms | p50=1.050ms | p95=1.131ms | p99=1.287ms
After  UNIQUE composite index -&gt; mean=0.006ms | p50=0.002ms | p95=0.003ms | p99=0.019ms
Observed p95 speedup on this run: 377x</div>

<p>Phần 2 cho thấy giá trị của tư duy "đo trước — đổi một thứ — đo lại": chỉ thêm đúng một <code>UNIQUE</code> composite index trên <code>(room_code, slot_utc)</code> vừa chốt cứng Đặc tính chủ đạo #1 của LabFlow (<strong>Data Integrity</strong> — 0 dòng trùng phòng-giờ trên đủ 30.000 lịch đặt), vừa kéo <code>p95</code> từ <code>1,131 ms</code> xuống <code>0,003 ms</code> (nhanh gấp <strong>377 lần</strong> ở lần chạy này) mà chẳng cần sửa dòng logic nghiệp vụ nào hay nâng cấp VPS.</p>

<h4>Demo 3 — Đo đặc tính Cấu trúc (<code>Ca</code>, <code>Ce</code>, Độ bất ổn, Cyclomatic Complexity) ngay trong CI</h4>
<p>Các con số vận hành như p95 khá quen thuộc, nhưng nhiều người vẫn nghĩ <strong>Modularity (tính mô-đun)</strong> và <strong>Maintainability (khả năng bảo trì)</strong> là thứ cảm tính. Demo 3 chứng minh chúng đo được rành mạch: script quét năm module TypeScript thật trong <code>chay/swarch-1-2-dac-tinh/labflow-modules/</code>, tính <strong>Afferent Coupling (<code>Ca</code>)</strong>, <strong>Efferent Coupling (<code>Ce</code>)</strong>, <strong>Instability (<code>I</code>)</strong> và <strong>Cyclomatic Complexity (<code>CC</code>)</strong>, rồi kiểm ngưỡng bằng <code>node:test</code>:</p>
<pre><code class="language-bash">node --test chay/swarch-1-2-dac-tinh/03-structural-coupling-fitness.test.ts</code></pre>

<p>Trích đoạn cốt lõi trong <code>chay/swarch-1-2-dac-tinh/03-structural-coupling-fitness.test.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Tính Độ bất ổn I = Ce / (Ca + Ce) và Độ phức tạp nhánh Cyclomatic trực tiếp từ mã module</span>
function measureCyclomatic(source: string): number {
  const matches = source.match(/&#92;b(if|else&#92;s+if|for|while|case)&#92;b|&amp;&amp;|&#92;|&#92;||&#92;?/g);
  return 1 + (matches ? matches.length : 0);
}

const ca = incoming.get(mod) ?? 0;
const ce = outgoing.get(mod)?.size ?? 0;
const instability = ca + ce === 0 ? 0 : Number((ce / (ca + ce)).toFixed(2));</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1 — thời gian chạy test sẽ khác trên máy bạn):</p>
<div class="out">=== Structural Characteristics Report (Ca, Ce, Instability, Cyclomatic) ===
ai-assistant           | Ca=1 | Ce=1 | I=0.50 | CC= 2 | deps=[shared-kernel]
analytics-god-module   | Ca=0 | Ce=4 | I=1.00 | CC=14 | deps=[ai-assistant, booking, equipment, shared-kernel]
booking                | Ca=1 | Ce=1 | I=0.50 | CC= 3 | deps=[shared-kernel]
equipment              | Ca=1 | Ce=1 | I=0.50 | CC= 2 | deps=[shared-kernel]
shared-kernel          | Ca=4 | Ce=0 | I=0.00 | CC= 1 | deps=[]
✔ Core domain modules (booking, equipment, ai-assistant) satisfy Modularity &amp; Maintainability gates (0.440917ms)
✔ Fitness gate catches analytics-god-module violating Efferent Coupling &amp; Cyclomatic Complexity (0.0755ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 98.65525</div>

<p>Hãy đọc bảng cấu trúc đó như phim chụp X-quang mã nguồn: <code>shared-kernel</code> đạt <code>Ca=4, Ce=0, I=0.00</code> — ổn định tối đa vì bốn module khác dựa vào nó còn nó không phụ thuộc ai (đúng <em>Nguyên lý Phụ thuộc Ổn định</em>). Lưu ý rằng con số <code>I=1.00</code> của <code>analytics-god-module</code> <strong>không phải</strong> lý do kết tội nó: bất kỳ module lá/entrypoint sạch nào không có module khác phụ thuộc vào (<code>Ca=0, Ce&gt;=1</code> — kể cả chính <code>booking</code>, <code>equipment</code> và <code>ai-assistant</code> nếu xoá <code>analytics-god-module</code>) đều có <code>I=1.00</code>, nghĩa là dễ sửa đổi mà không làm vỡ module khác. Thứ khiến <code>analytics-god-module</code> lộ diện chính là <strong>fan-out phụ thuộc ra ngoài vượt ngưỡng (<code>Ce=4 &gt; 2</code>, import chéo mọi module)</strong> và <strong>độ phức tạp nhánh quá cao (<code>CC=14 &gt; 6</code>)</strong>. Thay vì tranh cãi cảm tính "đoạn này có rối không?" khi review PR, CI chỉ thẳng con số vi phạm (bạn sẽ dựng trọn bộ fitness function trong CI ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>).</p>

<h4>Bên Spring Boot &amp; Java 21 (chạy thật JDK 21 + minh hoạ Micrometer)</h4>
<p>Trong dự án Java 21 + Spring Boot (rất phổ biến ở các dự án thực tập/ODC tại FPT Software), bạn áp dụng đúng hai kỷ luật đó: kiểm luật tối đa 3 Đặc tính chủ đạo và quy đổi mục tiêu sẵn sàng thành <strong>Ngân sách lỗi (Error Budget)</strong>. Chạy tệp Java 21 thuần:</p>
<pre><code class="language-bash">java chay/swarch-1-2-dac-tinh/04-JavaCharacteristicScorecard.java</code></pre>

<p>Trích đoạn cốt lõi trong <code>chay/swarch-1-2-dac-tinh/04-JavaCharacteristicScorecard.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Java 21 record + bộ kiểm luật tối đa 3 Chủ đạo + tính ngân sách lỗi 30 ngày</span>
static String validateTopThreeRule(List&lt;ArchCharacteristic&gt; items) {
    long drivingCount = items.stream().filter(c -&gt; c.priority() == Priority.DRIVING).count();
    if (drivingCount &gt; 3) {
        return "REJECTED: " + drivingCount + " Driving characteristics selected (max is 3 — avoid wishlist architecture!)";
    }
    return "ACCEPTED: " + drivingCount + " Driving characteristics locked in";
}

static double monthlyErrorBudgetMinutes(double availabilityPercent) {
    double minutesIn30Days = 30.0 * 24.0 * 60.0; // 43.200 phút
    return minutesIn30Days * (1.0 - availabilityPercent / 100.0);
}</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">=== Java 21 Counterpart: Top-3 Characteristics &amp; Error Budget ===
Check 1 (Wishlist with 5 DRIVING) -&gt; REJECTED: 5 Driving characteristics selected (max is 3 — avoid wishlist architecture!)
Check 2 (LabFlow focused plan)    -&gt; ACCEPTED: 3 Driving characteristics locked in

LabFlow Measurable Scorecard:
  [DRIVING      ] Data Integrity &amp; Consistency                 | Duplicate slot rows -&gt; 0
  [DRIVING      ] Fault Tolerance &amp; Cost-Bounded Availability  | Monthly availability / AI daily cap -&gt; &gt;= 99.5% &amp; cap enforced
  [DRIVING      ] Modularity &amp; Safe Deployability              | Module Ce &amp; smoke-test pass rate -&gt; Ce &lt;= 2 &amp; 100% smoke pass
  [BASELINE     ] Auditability                                 | Grade/loan mutation logs -&gt; 100% logged with actor+UTC
  [DEPRIORITIZED] Global Multi-Region Elasticity               | Multi-region failover -&gt; Not targeted in v1

30-Day Availability Error Budget Reference (43,200 min/month):
  SLO  99.00% -&gt; allowed downtime = 432.00 minutes / 30 days
  SLO  99.50% -&gt; allowed downtime = 216.00 minutes / 30 days
  SLO  99.90% -&gt; allowed downtime =  43.20 minutes / 30 days
  SLO  99.99% -&gt; allowed downtime =   4.32 minutes / 30 days</div>

<p>Nhìn bảng ngân sách lỗi cuối cùng — bạn hiểu ngay vì sao không ai tỉnh táo lại cam kết "uptime 99,99%" trên một VPS sinh viên: mức <strong>99,5%</strong> cho bạn 216 phút/tháng (đủ chịu các đợt nâng cấp và cả một sự cố 502 dài 7 phút như <code>cuongthai.com</code> từng gặp), trong khi <strong>99,99%</strong> chỉ còn vỏn vẹn <strong>4,32 phút</strong> trong suốt cả tháng — một lần khởi động lại lỗi là đốt sạch ngân sách và bắt buộc phải dựng cụm nhiều máy chủ dự phòng cực tốn tiền.</p>

<p>Trong một dự án Spring Boot đầy đủ, bạn xuất trực tiếp các phân vị độ trễ <code>p50 / p95 / p99</code> qua <strong>Micrometer</strong> và Spring Boot Actuator (<code>/actuator/metrics</code>). <em>(Đoạn này không chạy trong bài — cần dự án Maven/Gradle Spring Boot + Micrometer; hành vi tính phân vị tương đương đã chạy thật ở Demo 2 phía trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ Spring Boot + Micrometer Timer đo phân vị (không chạy trong bài đơn lẻ này)</span>
@Service
public class BookingMetricsService {
    private final Timer bookingLatencyTimer;

    public BookingMetricsService(MeterRegistry registry) {
        this.bookingLatencyTimer = Timer.builder("labflow.booking.latency")
                .description("Room booking request duration")
                .publishPercentiles(0.5, 0.95, 0.99)
                .serviceLevelObjectives(Duration.ofMillis(250), Duration.ofMillis(600))
                .register(registry);
    }

    public BookingResult bookWithMetrics(Supplier&lt;BookingResult&gt; action) {
        return bookingLatencyTimer.record(action);
    }
}</code></pre>

<h3>6. Đánh đổi và mẫu ADR-0008 hoàn chỉnh cho LabFlow AI</h3>
<p>Ngay cả kỷ luật ép chọn Top 3 Đặc tính chủ đạo và bắt buộc đo đạc cũng mang theo đánh đổi rõ ràng:</p>
<ul>
<li><strong>Được gì:</strong> Có la bàn phân xử ngay lập tức mỗi khi yêu cầu xung đột (ví dụ: LabFlow chấp nhận không cache quá sâu danh sách phòng trống nếu điều đó làm tăng rủi ro đặt trùng), giữ ngân sách hạ tầng thực tế (không vẽ kiến trúc 99,99% đa vùng cho VPS 6 GB), và theo dõi sức khoẻ kiến trúc bằng số thật trong CI/dashboard thay vì cảm tính.</li>
<li><strong>Mất gì:</strong> Tốn thời gian ngồi thương lượng đầu dự án với PM/khách hàng (việc nói thẳng "cái này ta gác lại ở v1" ban đầu không dễ chịu), và tốn công duy trì hệ thống đo (histogram p95, kiểm coupling) cũng như xem lại Top 3 khi sản phẩm đổi giai đoạn.</li>
<li><strong>Khi nào KHÔNG nên tốn nhiều ngày chấm điểm đặc tính:</strong> Bản mẫu hackathon chạy 48 giờ hoặc một script xử lý nội bộ dùng một lần cho một người. Dù vậy, vẫn nên dành 10 phút chốt ít nhất một ràng buộc sống còn (thường là trần tiền API hoặc không chạm dữ liệu production) để khỏi tự làm hỏng hệ thống thật.</li>
</ul>

<p>Nối tiếp sổ ADR của LabFlow sau <code>ADR-0007</code> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Bài 1.1</a>, dưới đây là mẫu <strong>ADR-0008</strong> hoàn chỉnh bạn có thể chép dùng ngay cho đồ án:</p>
<pre><code class="language-text"># ADR-0008: Chốt Top 3 Đặc tính Kiến trúc Chủ đạo &amp; Ngưỡng Đo cho LabFlow AI

- Status: Accepted (2026-12-02)
- Deciders: LabFlow Capstone Team (Backend, Frontend, Tech Lead)
- Related: ADR-0001 (Modular Monolith), ADR-0007 (Luật cứng vs Nguyên tắc mềm)

## Context
Phân tích SRS và phỏng vấn các bên liên quan cho ra 7 kỳ vọng chất lượng (3 tường minh — trong đó 1 mong muốn lúc kickoff bị gác lại — và 4 ngầm).
Cố tối ưu cả 7 cùng lúc tạo áp lực kiến trúc xung đột lên đội 5 sinh viên vận hành trên một VPS
6 GB RAM với ngân sách token AI giới hạn theo tháng.

## Decision
1. Chốt đúng BA Đặc tính Chủ đạo (Driving Characteristics) dẫn dắt cấu trúc và đánh đổi:
   - Chủ đạo #1 — Toàn vẹn &amp; Nhất quán dữ liệu (Data Integrity &amp; Consistency):
     Thước đo: 0 dòng đặt trùng (room_code, slot_start_utc) hoặc mượn trùng thiết bị.
   - Chủ đạo #2 — Chịu lỗi &amp; Sẵn sàng trong trần chi phí (Fault Tolerance &amp; Cost-Bounded Availability):
     Thước đo: Sẵn sàng lõi đặt phòng/thiết bị &gt;= 99.5% (ngân sách lỗi 216 phút/30 ngày);
     lỗi timeout cổng LLM (&gt;100s) hoặc 401 không làm sập đặt phòng; trần tiền mềm/cứng hoạt động.
   - Chủ đạo #3 — Tính mô-đun &amp; Triển khai an toàn (Modularity &amp; Safe Deployability):
     Thước đo: Module miền giữ Efferent Coupling Ce &lt;= 2, Cyclomatic Complexity CC &lt;= 6,
     0 import nội bộ chéo module, và 100% qua smoke-test sau deploy (không 404/502).
2. Giữ Ngưỡng đủ dùng (Baseline) mà không làm phức tạp quá tay:
   - Bảo mật &amp; Chống lạm dụng (authPolicy ở biên + rate limit AI theo người dùng/IP),
   - Kiểm toán (bảng log bất biến lưu actor + UTC khi sửa điểm/huỷ phiếu mượn),
   - Hiệu năng (tra cứu đặt phòng p95 &lt;= 250ms, p99 &lt;= 600ms trong đợt 500 sinh viên đăng ký).
3. Chủ động gác lại ở bản v1 (Deprioritized):
   - Active-active đa vùng địa lý, độ trễ dưới 10ms, tự động nhân bản container theo giây.

## Alternatives Considered
- Phương án A (Tối ưu cả 7 đặc tính như nhau): Loại — rơi vào bẫy danh sách điều ước &amp; vỡ ngân sách.
- Phương án B (Ưu tiên hiệu năng microsecond hơn nhất quán bằng đồng bộ đặt phòng sau):
  Loại — đặt trùng phòng lab phá vỡ niềm tin nhà trường nặng hơn nhiều so với vài chục ms chờ khoá DB.

## Consequences
- Tích cực: Tạo la bàn rõ ràng cho Chương 3–11 (chọn phong cách, ranh giới hexagonal, ATAM).
- Tiêu cực: Bắt buộc mở lại ADR này nếu LabFlow mở rộng thành nền tảng SaaS nhiều trường.</code></pre>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bài tập "100 đô la" / bỏ phiếu chấm (dot-voting) với PM:</strong> Khi PM đánh dấu "Ưu tiên cao" cho cả 9 thuộc tính, kiến trúc sư không ngồi tranh luận lý thuyết suông. Họ phát cho các bên liên quan đúng 100 đô giả lập (hoặc mỗi người 3 chấm màu) để phân bổ vào bảng đặc tính. Chỉ sau 15 phút, Top 3 thật sự tự lộ ra — và chính PM là người đồng ký vào sự đánh đổi đó.</li>
<li><strong>Săn đặc tính ngầm trong hợp đồng outsourcing (như ở FPT Software):</strong> Các bản RFP (Request for Proposal — hồ sơ mời thầu) của khách hàng Nhật/Âu/Mỹ rất hay giấu những đặc tính tốn kém vào phụ lục SLA (Service Level Agreement — cam kết hợp đồng về mức dịch vụ) hoặc pháp lý ("lưu nhật ký kiểm toán 5 năm", "không downtime trong giờ hành chính Tokyo", "chạy trong VPC kín không ra internet"). Kỹ sư có kinh nghiệm soi kỹ các phụ lục này ngay Tuần 1 trước khi báo giá công số.</li>
<li><strong>Gắn chỉ số vào CI và dashboard vận hành:</strong> Một đặc tính chỉ nằm trên file Word sẽ bị lãng quên ở Sprint 3. Các đội mạnh nối thẳng chỉ số vận hành (p95/p99, tốc độ đốt ngân sách lỗi) lên bảng theo dõi và nối chỉ số cấu trúc (luật ESLint complexity/import, <code>node:test</code> fitness gate, ArchUnit, SonarQube) vào từng pull request.</li>
<li><strong>Cập nhật Top 3 theo vòng đời sản phẩm:</strong> Ba đặc tính chủ đạo không đóng băng mãi mãi. Lúc mới khởi nghiệp, đội ưu tiên <em>Deployability &amp; Tốc độ ra mắt</em>; hai năm sau khi có khách hàng doanh nghiệp trả tiền lớn, <em>Availability</em> và <em>Auditability</em> leo lên Top 3 — và đội viết một ADR mới thay thế ADR cũ.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / OJT] "Đặc tính kiến trúc (yêu cầu phi chức năng) là gì? Hãy kể một đặc tính <em>ngầm</em> không ghi trong đề bài nhưng bạn phải tự nhận ra trong dự án của mình."</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Đặc tính kiến trúc là những phẩm chất ngoài tính năng nghiệp vụ nhưng tác động trực tiếp đến cấu trúc và sự sống còn của hệ thống — như tính toàn vẹn dữ liệu, khả năng chịu lỗi hay triển khai an toàn. Trong dự án LabFlow của em, đề bài chỉ ghi 'AI chấm gợi ý báo cáo lab', nhưng hai đặc tính <em>ngầm</em> em phải rút ra là <strong>khả năng chịu lỗi</strong> (xử lý ngưỡng cắt ~100–125s của Cloudflare và lỗi 401 từ cổng LLM để không kéo sập chức năng đặt phòng) và <strong>giới hạn chi phí</strong> (trần tiền theo ngày + rate limit theo người dùng để chống spam đốt ví)."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Làm sao em phát hiện các đặc tính ngầm đó trước khi deploy thật?" → Bằng cách hỏi ngược trên từng tính năng: "chuyện gì xảy ra khi mạng chậm, nhà cung cấp ngoài lỗi, ngân sách cạn hoặc có người dùng cố tình phá?" rồi đối chiếu với những sự cố vận hành thực tế.</li>
  <li><em>Lỗi hay gặp:</em> Chỉ đọc thuộc lòng vài từ khoá ("bảo mật, mở rộng") mà không gắn với một ràng buộc cấu trúc cụ thể nào trong dự án đã làm.</li>
  </ul>
</li>
<li><strong>[Fresher / 1–2 năm] "Nếu PM yêu cầu hệ thống mới phải vừa nhanh nhất, vừa rẻ nhất, vừa bảo mật tối đa, vừa mở rộng vô hạn và sẵn sàng 99,99% — bạn trả lời thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Em sẽ ghi nhận mọi mong muốn của PM, sau đó giải thích bằng con số và đánh đổi cụ thể vì sao không thể tối đa tất cả cùng lúc — ví dụ sẵn sàng 99,99% chỉ cho phép downtime 4,32 phút/tháng, bắt buộc phải dựng cụm nhiều máy chủ dự phòng nên mâu thuẫn trực tiếp với yêu cầu 'rẻ nhất'. Em đề xuất chạy nhanh bài tập phân bổ ưu tiên để chốt <strong>tối đa 3 đặc tính chủ đạo</strong>, đặt ngưỡng chuẩn đủ dùng (Baseline) cho phần còn lại, và ghi rõ những gì gác lại ở v1 trong ADR."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu Bảo mật không nằm trong Top 3 Chủ đạo, có phải đội bỏ qua bảo mật không?" → Tuyệt đối không: Bảo mật nằm ở Tầng 2 Baseline (bắt buộc có chốt phân quyền, chống injection, rate limit); nó chỉ không buộc phải dựng hạ tầng cách ly tốn kém đặc biệt trừ khi miền nghiệp vụ đòi hỏi (như ngân hàng/y tế).</li>
  <li><em>Lỗi hay gặp:</em> Hoặc gật đầu nhận làm cả năm (đẩy đội vào chỗ thất bại), hoặc gạt phắt "không làm được" mà không đưa ra cách thương lượng ưu tiên.</li>
  </ul>
</li>
<li><strong>[1–2 năm] "Dashboard API báo thời gian phản hồi trung bình chỉ 95 ms, nhưng người dùng vẫn kêu trang đặt phòng bị đứng hình. Chuyện gì đang xảy ra và bạn đo bằng chỉ số nào thay thế?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Trung bình cộng đang che giấu độ trễ đuôi (tail latency): nếu 95% request xong trong 20 ms còn 5% bị kẹt khoá CSDL, thiếu index hoặc hụt cache mất 1,5 giây thì trung bình vẫn rất đẹp (~95 ms), nhưng cứ 20 người dùng lại có 1 người đứng hình. Em sẽ chuyển sang đo và đặt cảnh báo theo phân vị <strong>p95 và p99</strong> kèm tỷ lệ lỗi, sau đó soi riêng nhóm 5% request chậm đó (query plan, khoá bảng, timeout gọi ngoài)."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Sao không lấy luôn p100 (giá trị max) làm ngưỡng báo động chính?" → Vì một gói tin mạng chập chờn đơn lẻ hoặc một đợt GC đột xuất làm <code>max</code> nhảy vọt liên tục, gây nhiễu và mệt mỏi cảnh báo (alert fatigue); p95/p99 phản ánh chính xác vấn đề có hệ thống.</li>
  <li><em>Lỗi hay gặp:</em> Vội đoán "mua thêm server hoặc gắn Redis" trước khi đo phân vị p95/p99 và kiểm tra xem nguyên nhân có phải chỉ là thiếu một composite index hay khoá tranh chấp không.</li>
  </ul>
</li>
<li><strong>[3+ năm / Senior] "Khả năng bảo trì (Maintainability) và Tính mô-đun (Modularity) nghe rất cảm tính. Bạn đo và kiểm soát chúng khách quan trong một đội đang lớn dần bằng cách nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Em chuyển chúng thành các chỉ số cấu trúc và quy trình chạy tự động trong CI: cấm import vào thư mục nội bộ của module khác, đo <strong>Instability I</strong> để giữ nhân dùng chung gần <code>0,00</code> theo Nguyên lý Phụ thuộc Ổn định, kết hợp giới hạn fan-out <strong>Efferent Coupling Ce</strong> để bắt sớm các 'god module', đặt trần <strong>Cyclomatic Complexity</strong> theo hàm, cộng thêm chỉ số triển khai như tỷ lệ deploy hỏng và smoke-test."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Có rủi ro nào khi ép chặt chỉ số cấu trúc như Cyclomatic Complexity trong CI không?" → Có, đó là định luật Goodhart: lập trình viên có thể đối phó chỉ số (tách một hàm rõ ràng thành mười hàm nhỏ rời rạc khó đọc chỉ để hạ điểm CC). Chỉ số dùng để bắt dấu hiệu suy thoái rõ rệt và mở cuộc trao đổi kiến trúc, không thay thế hoàn toàn đánh giá con người.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời "nhắc nhau trong code review" — chỉ dựa vào trí nhớ con người sẽ nhanh chóng vỡ khi dự án chạy gấp deadline.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/swarch-1-2-dac-tinh/01-extract-implicit-characteristics.ts</code>. Sau đó thêm ứng viên thứ 8 tên <code>AC-8</code> từ chính đề tài dự án xuyên suốt của bạn (đã chọn ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Bài 0.8</a>), gắn rõ <code>Explicit</code> hay <code>Implicit</code>, chấm điểm 1–5 trung thực rồi chạy lại xem nó lọt Top 3 Chủ đạo hay nằm ở Baseline.</li>
<li>Chạy <code>node chay/swarch-1-2-dac-tinh/02-mean-lies-percentile-truth.ts</code> và kiểm tra <code>Naive gate (mean &lt;= 200ms)</code> báo PASS giả trong khi <code>Strict gate (p95 &lt;= 250ms, p99 &lt;= 600ms)</code> bắt được FAIL. Tiếp theo quan sát tốc độ truy vấn <code>node:sqlite</code> trước và sau khi tạo <code>UNIQUE</code> composite index ở Phần 2 trên chính máy bạn.</li>
<li>Chạy <code>node --test chay/swarch-1-2-dac-tinh/03-structural-coupling-fitness.test.ts</code>. Mở <code>chay/swarch-1-2-dac-tinh/labflow-modules/analytics-god-module/index.ts</code> xem vì sao <code>Ce=4</code> và <code>CC=14</code> bị bắt, rồi thử tạm thời thêm import từ <code>../equipment/index.ts</code> và <code>../ai-assistant/index.ts</code> vào <code>booking/index.ts</code> (đẩy <code>Ce</code> của <code>booking</code> lên 3), chạy lại test để thấy Test 1 báo đỏ — sau đó hoàn tác <code>booking/index.ts</code> về xanh.</li>
<li><em>(Tuỳ chọn kiểm Java 21)</em> Chạy <code>java chay/swarch-1-2-dac-tinh/04-JavaCharacteristicScorecard.java</code> và thêm mức <code>99.95</code> vào mảng SLO trong <code>main</code> để tự tính chính xác số phút downtime được phép trong 30 ngày.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-extract-implicit-characteristics.ts</code> xếp hạng gọn mục <code>AC-8</code> bạn tự thêm trong giới hạn Top 3, <code>02-mean-lies-percentile-truth.ts</code> in ra cả bẫy trung bình lẫn mức tăng tốc index thực tế trên máy bạn, và <code>03-structural-coupling-fitness.test.ts</code> báo đỏ khi <code>booking</code> vượt <code>Ce=2</code> rồi xanh trở lại (<code>pass 2 / fail 0</code>) sau khi hoàn tác.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Architecture Characteristic (Đặc tính kiến trúc / "-ility")</span><span class="v">Phẩm chất phi nghiệp vụ tác động đến cấu trúc thiết kế và mang tính sống còn với thành công của hệ thống (sẵn sàng, mô-đun, kiểm toán…).</span></div>
<div class="kv"><span class="k">Explicit vs. Implicit Characteristic (Đặc tính tường minh vs. ngầm)</span><span class="v">Tường minh được ghi thẳng trong yêu cầu; ngầm không ai viết ra nhưng thiếu sẽ gây sập, vỡ ngân sách hoặc lỗ hổng.</span></div>
<div class="kv"><span class="k">Driving Characteristics (Top 3 Đặc tính chủ đạo)</span><span class="v">Tối đa ba đặc tính ưu tiên cao nhất trực tiếp định hình phong cách kiến trúc và làm trọng tài khi đánh đổi.</span></div>
<div class="kv"><span class="k">Baseline / Table Stakes (Ngưỡng đủ dùng)</span><span class="v">Các đặc tính cần thiết (bảo mật chuẩn, log kiểm toán, tốc độ hợp lý) phải đạt chuẩn kỹ thuật tử tế nhưng không tối ưu quá tay.</span></div>
<div class="kv"><span class="k">Tail Latency — p95 / p99 (Độ trễ đuôi)</span><span class="v">Ngưỡng thời gian mà 95% hoặc 99% request hoàn thành dưới mức đó — phơi bày các ca đứng hình mà số trung bình che lấp.</span></div>
<div class="kv"><span class="k">Error Budget (Ngân sách lỗi)</span><span class="v">Khoảng thời gian gián đoạn cho phép suy ra từ mục tiêu sẵn sàng SLO (vd SLO 99,5% = 216 phút mỗi 30 ngày).</span></div>
<div class="kv"><span class="k">Afferent / Efferent Coupling — Ca / Ce (Ghép nối hướng tâm / ly tâm)</span><span class="v">Ca đếm số module khác phụ thuộc vào mình; Ce đếm số module mình phụ thuộc ra ngoài. Độ bất ổn I = Ce / (Ca + Ce) đi từ 0,00 (lõi ổn định, sửa dễ ảnh hưởng dây chuyền) tới 1,00 (module lá Ca=0, dễ sửa không làm vỡ ai).</span></div>
<div class="kv"><span class="k">Cyclomatic Complexity (Độ phức tạp chu trình)</span><span class="v">Chỉ số cấu trúc đếm số nhánh rẽ độc lập trong mã; giá trị càng cao thì càng khó kiểm thử và dễ sinh lỗi khi sửa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một <strong>Đặc tính kiến trúc</strong> phải qua ba bộ lọc (Richards &amp; Ford, 2020): nằm ngoài logic nghiệp vụ, ảnh hưởng đến cấu trúc hệ thống và sống còn với thành công — chia thành ba nhóm <strong>Vận hành</strong>, <strong>Cấu trúc</strong> và <strong>Xuyên suốt</strong>.</li>
<li>Các ràng buộc nguy hiểm nhất thường là <strong>Đặc tính ngầm (Implicit)</strong>: hãy rút chúng từ câu chuyện nghiệp vụ, giới hạn ngân sách, quy mô đội và kịch bản kẻ xấu trước khi viết code (như bốn sự cố thật trên <code>cuongthai.com</code> và câu chuyện Prime Video 2023 đã chứng minh).</li>
<li>Tránh <strong>Bẫy danh sách điều ước</strong>: chốt <strong>tối đa ba Đặc tính chủ đạo</strong>, đặt các chuẩn cần thiết ở tầng <strong>Baseline</strong>, và ghi rõ những gì <strong>chủ động gác lại</strong> trong ADR (<code>ADR-0008</code>).</li>
<li><strong>Đo được thì mới quản được:</strong> thay tính từ mơ hồ bằng chỉ số vận hành (<code>p95 / p99</code>, ngân sách lỗi — không dùng mỗi trung bình), chỉ số cấu trúc (<code>Ca</code>, <code>Ce</code>, <code>I</code>, độ phức tạp chu trình) và chỉ số triển khai (smoke-test, tỷ lệ deploy lỗi).</li>
<li>Cả Node.js (<code>node:test</code>, <code>performance.now()</code>, <code>node:sqlite</code>) lẫn Java 21 / Spring Boot (Micrometer, ArchUnit) đều biến các chữ "-ility" trừu tượng thành kiểm chứng xanh/đỏ khách quan.</li>
<li>Bài tiếp theo: ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3 — Kịch bản thuộc tính chất lượng</a>, ta biến những đặc tính đo được hôm nay thành kịch bản 6 phần kiểm thử được để phục vụ <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">lập luận đánh đổi</a> và ATAM (xem thêm lộ trình <a href="/roadmap/software-architect">Software Architect</a> và <a href="/roadmap/backend">Backend</a>).</li>
</ul>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 — Quality Goals (Mục 1.2)</span><span class="lc-sub">Mẫu tài liệu kiến trúc chính thức khuyên chỉ chốt danh sách gọn 3–5 mục tiêu chất lượng cụ thể thay vì liệt kê tràn lan.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech (2023) — Mở rộng dịch vụ giám sát âm thanh/video</span><span class="lc-sub">Bài viết kỹ thuật chính thức cho thấy việc chỉnh lại cấu trúc khớp với đặc tính chi phí và thông lượng đã gỡ nút thắt phân tán ra sao.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F — Chương trình Kiến trúc phần mềm chuẩn quốc tế</span><span class="lc-sub">Tổ chức xây dựng đề cương chuẩn về trích xuất, xếp hạng ưu tiên và đánh giá thuộc tính chất lượng phần mềm.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Danh mục Mẫu thiết kế Cloud</span><span class="lc-sub">Tài liệu chính thức phân nhóm các mẫu kiến trúc theo từng đặc tính chất lượng (sẵn sàng, chịu lỗi, dữ liệu, hiệu năng).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu perf_hooks, node:test và node:sqlite dùng trực tiếp trong các bài đo hiệu năng và fitness function của bài này.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu gốc về composite index, ràng buộc UNIQUE và kế hoạch truy vấn đứng sau tính toàn vẹn dữ liệu và độ trễ p95.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Quality attribute scenarios: making characteristics testable|||1.3 — Kịch bản thuộc tính chất lượng: biến đặc tính thành thứ kiểm được",
      slug: "swarch-1-3-kich-ban-chat-luong",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách viết kịch bản thuộc tính chất lượng 6 phần chuẩn SEI (nguồn kích thích, kích thích, môi trường, tạo tác, phản hồi, thước đo) cho LabFlow AI, chạy thành test tự động và đưa vào Cây tiện ích ATAM ở Chương 11.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Quality Attribute Scenarios</span>
<h2>An architecture characteristic without a six-part scenario is just a wish — make every quality testable before you design</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Lesson 1.2</a>, you extracted LabFlow AI’s Top 3 Driving Characteristics and attached raw metrics to them. Yet a metric floating on its own — "p95 &lt;= 250 ms" or "0% errors" — still invites endless arguments: <em>under what load? which endpoint? normal day or provider outage?</em> This lesson introduces the six-part <strong>Quality Attribute Scenario (QAS)</strong> standard from the Software Engineering Institute (SEI), shows how to cover operational, failure, security, and change scenarios, builds LabFlow AI’s complete <code>QAS-1</code>–<code>QAS-6</code> specification, executes key scenarios as automated Node.js &amp; Java 21 tests, and prepares your <strong>ATAM Utility Tree</strong> for Chapter 11.</p>

<div class="callout ok"><p>↪ Already covered on the platform: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">SWD392 3.2 — Quality attributes &amp; trade-offs</a> briefly previews the idea of turning "fast" into a four-piece testable statement, and <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1 — Anatomy of a test</a> teaches the Arrange–Act–Assert pattern. We will <strong>not</strong> repeat those introductions here — instead, this lesson goes deep into the complete six-part SEI structure (including <em>Source</em> and <em>Artifact</em>), explains why missing <em>Environment</em> causes false root-cause diagnoses, writes <em>Change/Modifiability</em> and <em>Security</em> scenarios alongside runtime ones, runs real automated scenario verifications, and wires everything into ATAM’s Utility Tree.</p></div>

<h3>1. Why characteristics alone fail — and the six-part anatomy of a Quality Attribute Scenario</h3>
<p>Think of buying a "water-resistant" smartphone. If the salesperson only promises <em>"this phone is very water-resistant,"</em> you have an architecture characteristic with no scenario. The next day you drop it into a swimming pool, it dies, and the shop argues: <em>"Water-resistant means light rain, not swimming!"</em> By contrast, an <strong>IP68 rating</strong> reads exactly like a <strong>Quality Attribute Scenario</strong>: <em>Source</em> (freshwater pool), <em>Stimulus</em> (submersion to 1.5 meters), <em>Environment</em> (room temperature, SIM tray sealed, freshwater — not saltwater), <em>Artifact</em> (enclosure and port gaskets), <em>Response</em> (no water enters the mainboard; screen stays operational), and <em>Response Measure</em> (30 continuous minutes with 0 leaks and 100% sensor function). Nobody can argue after reading those six parts — you can dunk the phone in a 1.5-meter tank for 30 minutes and know pass or fail.</p>

<p>Software architects at the Carnegie Mellon <strong>Software Engineering Institute (SEI)</strong> introduced scenario-based architecture evaluation in their ATAM report (2000, originally using a three-part scenario) and formalized the complete <strong>six-part</strong> Quality Attribute Scenario blueprint in SEI’s quality-attribute research (2000) and Bass, Clements &amp; Kazman’s <em>Software Architecture in Practice</em> (2nd edition, 2003). A scenario moves from left to right along one testable cause-and-effect chain:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Part 1</span><span class="lz-t">Source of Stimulus</span><span class="lz-d">Who or what triggers the event: a student, 500 concurrent browsers, an external LLM gateway, a backend developer, or an automated bot.</span></div>
<div class="lz-step"><span class="lz-k">Part 2</span><span class="lz-t">Stimulus</span><span class="lz-d">The concrete condition arriving at the system: a burst of booking POSTs, an HTTP 401/403 or timeout, a new sensor parser PR, or a spam flood.</span></div>
<div class="lz-step"><span class="lz-k">Part 3</span><span class="lz-t">Environment</span><span class="lz-d">The exact system state when it happens: normal load, end-of-term 15-minute registration spike, weekly deploy window, or background jobs running.</span></div>
<div class="lz-step"><span class="lz-k">Part 4</span><span class="lz-t">Artifact</span><span class="lz-d">The specific slice being stimulated: the whole VPS, the Booking module &amp; data store, the AI Gateway, or the IoT folder.</span></div>
<div class="lz-step"><span class="lz-k">Part 5</span><span class="lz-t">Response</span><span class="lz-d">Observable system behavior triggered by the stimulus — <em>what</em> happens (fail over, reject with 409, isolate edits), NOT which library you bought.</span></div>
<div class="lz-step"><span class="lz-k">Part 6</span><span class="lz-t">Response Measure</span><span class="lz-d">Objective, numeric pass/fail criterion (0 duplicate rows, p95 &lt;= 250 ms, &lt;= 2 hours dev effort, 0 USD past hard cap) that a test can assert.</span></div>
</div>

<p>Notice how cleanly this mirrors the <strong>Arrange – Act – Assert</strong> structure you already know from <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1</a>: <em>Environment + Artifact</em> is your <strong>Arrange</strong>, <em>Source + Stimulus</em> is your <strong>Act</strong>, and <em>Response + Response Measure</em> is your <strong>Assert</strong>. Textbooks also distinguish between a <strong>General Scenario</strong> (a reusable template like "an external dependency fails during normal operation") and a <strong>Concrete Scenario</strong> (filled with your system’s real numbers, endpoints, and modules — the kind you actually put into LabFlow’s documentation and CI).</p>

<table>
<thead>
<tr><th>Scenario Part</th><th>Key Question to Ask</th><th>Weak / Broken Version</th><th>Strong Concrete Version (LabFlow)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Source</strong></td><td>Internal or external? Human, partner service, or attacker?</td><td>"Users"</td><td>"20 students simultaneously" / "External LLM Gateway #1"</td></tr>
<tr><td><strong>2. Stimulus</strong></td><td>What exact request, fault, attack, or code change arrives?</td><td>"High traffic" / "Error"</td><td>"Returns HTTP 401/403 or exceeds 15 s per-gateway timeout"</td></tr>
<tr><td><strong>3. Environment</strong></td><td>Under what load, hardware, or operational mode?</td><td><em>(Left blank)</em></td><td>"Peak 15-min registration burst on 1 VPS (6 GB RAM) with 30,000 rows"</td></tr>
<tr><td><strong>4. Artifact</strong></td><td>Which exact module, data store, boundary, or pipeline is hit?</td><td>"The whole backend"</td><td>"Booking module &amp; reservation data store" / "LabFlow AI Gateway"</td></tr>
<tr><td><strong>5. Response</strong></td><td>What observable action must the system take?</td><td>"Handle it gracefully using Redis"</td><td>"Switch to Gateway #2 in the same request; isolate Gateway #1 on 401/403 and auto-resume once healthy"</td></tr>
<tr><td><strong>6. Measure</strong></td><td>How does a test script declare PASS or FAIL?</td><td>"Fast with minimal downtime"</td><td>"0% user-visible 5xx; &lt;= 1 probe call per 30 s on 401/403 outage; &lt;= 5 ms internal switching overhead once detected or isolated"</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Skipping the Environment or writing adjectives in the Response Measure.</strong> Two failures destroy scenarios in real projects. First, writing <em>"fast"</em> or <em>"minimal downtime"</em> makes automated verification impossible. Second, omitting <strong>Environment</strong> hides the real cause of failures: on <code>cuongthai.com</code>, the error <code>Upstream stream ended without a terminal response event</code> was nearly logged as "broken AI model" until measurements revealed it only happened under overlapping benchmark load — running the exact same request during quiet traffic succeeded cleanly. Without recording the <em>Environment</em> ("overlapping background load" vs. "idle system"), you misdiagnose both benchmarks and incidents.</p></div>

<h3>2. Three scenario families you must write: Operational/Failure, Security, and Change Scenarios</h3>
<p>Beginners assume quality scenarios are only for latency and uptime. That leaves a massive blind spot: some of the costliest architectural failures happen during <strong>code changes</strong>, <strong>deployments</strong>, or <strong>abuse attacks</strong>. Following <a href="https://arc42.org/" target="_blank" rel="noopener">arc42 Section 10</a> (which splits quality scenarios into <em>Usage Scenarios</em> and <em>Change Scenarios</em>) and SEI’s security/availability catalogs, every serious project writes across <strong>three families</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Operational &amp; Failure Scenarios (Runtime Usage)</div><div class="lz-nsub">Covers normal peak bursts (data integrity, tail latency) and runtime faults (external API timeout, 401 auth failure, stalled worker lease, container crash). Measured in <code>ms</code>, <code>%</code>, duplicate rows, and recovery seconds.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Security &amp; Abuse Scenarios (Hostile Stimulus)</div><div class="lz-nsub">Treats an attacker or compromised token as the <em>Source</em>: credential stuffing, IDOR probing, or AI prompt flooding (Denial of Wallet). Measured in blocked rate (<code>429</code>/<code>403</code>), decision latency before upstream calls, and <code>0 USD</code> burned past hard caps.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Change &amp; Deployability Scenarios (Design-Time &amp; Release)</div><div class="lz-nsub">Treats a <em>developer</em> or <em>release pipeline</em> as the Source: "add a new IoT sensor parser," "swap payment gateway," or "deploy a new container." Measured in <strong>blast radius</strong> (0 files touched outside module), <strong>person-hours</strong> (&lt;= 2 hours), and <strong>post-deploy smoke-test pass rate</strong> (100%, 0 HTTP 404/502).</div></div></div>
</div>

<p><strong>What if…?</strong> Imagine your SWP391/SEP490 team writes five runtime speed scenarios but zero <strong>Change Scenarios</strong>. Everything looks fast in Sprint 2. By Sprint 6, your lecturer asks to add a second IoT sensor type and a new equipment penalty rule. Because nobody ever specified <em>"adding a sensor parser touches 0 files outside <code>iot/</code> and takes &lt;= 2 hours,"</em> the original developer hardcoded sensor JSON fields inside the Booking controller and the shared database entity. One small feature now breaks three teammates’ PRs right before demo day.</p>

<p>Real operational history from <code>cuongthai.com</code> shows how quickly concrete production incidents translate into razor-sharp six-part scenarios that guard against repeat failures:</p>

<div class="note-ct"><p><strong>Four real <code>cuongthai.com</code> mechanics &amp; incidents expressed as 6-part Quality Scenarios:</strong></p>
<ul>
<li><strong>Concurrent Deploy Race (03/07/2026 &amp; 06/07/2026 — Deployability Scenario):</strong> <em>Source:</em> Two consecutive pushes to <code>main</code>. <em>Stimulus:</em> Overlapping auto-deploy workflows race while migrating schema and recreating the backend container (previously causing HTTP 500 on feed and <code>Exited (137)</code> + orphan containers). <em>Environment:</em> Live single 6 GB VPS. <em>Artifact:</em> Deployment script &amp; Docker Compose lifecycle. <em>Response:</em> Eliminate deploy-on-push; execute one manual serialized script in a fixed sequence. <em>Measure:</em> 0 concurrent deploy executions, 0 orphan containers, 0 schema-behind-image 500s.</li>
<li><strong>Release Commit Drift (23/09/2026 — Release Integrity Scenario):</strong> <em>Source:</em> Deploy script pushing git state after deployment. <em>Stimulus:</em> Pushing live <code>HEAD</code> instead of the deployed commit (previously leaked 26 undeployed commits onto GitHub). <em>Environment:</em> Active local development during deploy window. <em>Artifact:</em> Release script git-push step. <em>Response:</em> Pin the exact commit SHA at deploy start and push strictly that SHA. <em>Measure:</em> 0 undeployed commits pushed (100% SHA match between running image and pushed commit).</li>
<li><strong>LLM Gateway Failover &amp; Circuit Breaker (Fault Tolerance Scenario):</strong> <em>Source:</em> Upstream LLM Gateway #1. <em>Stimulus:</em> Returns <code>401/403</code> auth failure or fails/times out. <em>Environment:</em> Live user chat/AI requests. <em>Artifact:</em> Single AI Gateway with fallback chain (Gateway #1 → #2 → #3) and circuit breaker. <em>Response:</em> Fail over within the same request; trip breaker for 10 minutes on 401/403 while sending one health probe every 30 seconds; auto-return when probe succeeds. <em>Measure:</em> 0 user-visible errors during single-gateway outage; automatic recovery within at most 1 probe cycle (<code>&lt;= 30 s</code>) after upstream heals.</li>
<li><strong>CT Work Stalled AI Agent Recovery (Recoverability Scenario):</strong> <em>Source:</em> AI agent worker holding a task lease. <em>Stimulus:</em> Agent crashes or stops sending heartbeats until its task lease expires. <em>Environment:</em> Normal CT Work background operation. <em>Artifact:</em> Task lease sweeper running every 60 seconds. <em>Response:</em> Detect expired lease, flag task as <code>Blocked</code>, and notify the human owner. <em>Measure:</em> 100% stalled agent leases surfaced within <code>&lt;= 60 seconds + sweep duration</code> after lease expiration (i.e., <code>&lt;= remaining lease TTL + 60 seconds + sweep duration</code> from the last heartbeat; no silently hung tasks overnight).</li>
</ul></div>

<p><strong>Attacker / abuse angle — writing a Security Scenario that actually blocks Denial of Wallet:</strong> Suppose a hostile script obtains a student’s session token or rotates IPs to hammer <code>POST /api/ai/ask</code> during exam week. If your spec only says <em>"The AI endpoint must be secure,"</em> a developer might just check JWT validity — which does <strong>nothing</strong> against a valid-but-compromised student account burning $50 of API credits in ten minutes! Turning that threat into a <strong>six-part Security Scenario</strong> (<code>QAS-4</code> below) forces concrete defenses: counting <em>user questions</em> per minute/day (not internal agent tool loops — the exact rule on <code>cuongthai.com</code>), enforcing a two-tier daily spend cap (soft cap halts background jobs, hard cap halts all LLM traffic), returning <code>429 Too Many Requests</code> in under <code>15 ms</code> before touching the upstream provider, and verifying that legitimate students keep receiving <code>200 OK</code>.</p>

<h3>3. Copy-ready specification: six complete Quality Attribute Scenarios for LabFlow AI</h3>
<p>Building directly on the Top 3 Driving Characteristics (<code>AC-1</code>–<code>AC-3</code>) and 3 Baseline Characteristics (<code>AC-4</code>–<code>AC-6</code>) we locked in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">ADR-0008 (Lesson 1.2)</a>, here is the complete, copy-ready <strong>Quality Attribute Scenario Table</strong> for <strong>LabFlow AI</strong>. You can paste this exact table structure into your SWP391/SEP490 SRS or your <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">arc42 Section 10</a> document:</p>

<table>
<thead>
<tr><th>ID &amp; Type</th><th>Characteristic (from ADR-0008)</th><th>Source &amp; Stimulus</th><th>Environment &amp; Artifact</th><th>Observable Response</th><th>Testable Response Measure</th></tr>
</thead>
<tbody>
<tr><td><strong>QAS-1</strong><br>Usage</td><td><strong>Data Integrity</strong><br>(AC-1 · Driving #1)</td><td><strong>Source:</strong> 20 students simultaneously.<br><strong>Stimulus:</strong> Submit <code>POST /api/bookings</code> for room <code>LAB-301</code> at <code>2026-12-10T08:00Z</code>.</td><td><strong>Env:</strong> Peak 15-min end-of-term registration on 1 VPS (6 GB RAM).<br><strong>Artifact:</strong> Booking module &amp; reservation data store.</td><td>Commit exactly one reservation and cleanly reject all competing attempts without crashing or corrupting state.</td><td>Exactly <code>1</code> HTTP <code>201</code>, <code>19</code> HTTP <code>409 Conflict</code>, and <code>0</code> duplicate <code>(room_code, slot_utc)</code> rows.</td></tr>
<tr><td><strong>QAS-2</strong><br>Failure</td><td><strong>Fault Tolerance &amp; Availability</strong><br>(AC-2 · Driving #2)</td><td><strong>Source:</strong> External LLM Gateway #1.<br><strong>Stimulus:</strong> Returns HTTP <code>401/403</code> or exceeds a <code>15 s</code> per-gateway timeout (well below Cloudflare’s <code>~100–125 s</code> 524 limit; long grading runs asynchronously/streams).</td><td><strong>Env:</strong> Normal evening report submission (100 consecutive AI requests).<br><strong>Artifact:</strong> LabFlow AI Gateway.</td><td>Switch to backup Gateway #2 inside the same request; on 401/403 auth errors, isolate Gateway #1 for 10 minutes with periodic recovery checks and auto-resume once healthy.</td><td><code>0%</code> user-visible <code>5xx</code>; on 401/403 outage, <code>&lt;= 1</code> probe call to dead Gateway #1 per 30 s window; internal switching overhead <code>&lt;= 5 ms</code> once fault is detected or gateway is isolated.</td></tr>
<tr><td><strong>QAS-3</strong><br>Change</td><td><strong>Modularity &amp; Safe Deployability</strong><br>(AC-3 · Driving #3)</td><td><strong>Source:</strong> Backend developer on LabFlow team.<br><strong>Stimulus:</strong> Adds a new IoT sensor parser and deploys container image to VPS.</td><td><strong>Env:</strong> Weekly sprint release while Booking/Equipment serve live traffic.<br><strong>Artifact:</strong> <code>iot/</code> module &amp; release deployment pipeline.</td><td>Keep code edits inside <code>iot/</code> with zero cross-module internal imports; cut over cleanly to the new release or abort before switching traffic if post-deploy checks fail.</td><td><code>0</code> files changed outside <code>iot/</code>, <code>&lt;= 2 hours</code> dev integration effort, <code>100%</code> core GET routes pass post-deploy check (<code>0</code> HTTP 404/502).</td></tr>
<tr><td><strong>QAS-4</strong><br>Security</td><td><strong>Security &amp; Abuse Resistance</strong><br>(AC-5 · Baseline)</td><td><strong>Source:</strong> Compromised student token / spam script.<br><strong>Stimulus:</strong> Sends 40 prompts/min to <code>POST /api/ai/ask</code> (limit: 10 req/min).</td><td><strong>Env:</strong> Peak evening submission alongside 15 legitimate students.<br><strong>Artifact:</strong> AI Gateway request-intake &amp; quota boundary (<code>POST /api/ai/ask</code>).</td><td>Reject excess prompts before reaching upstream LLM while keeping legitimate students unaffected.</td><td><code>100%</code> excess (<code>30/40</code>) return HTTP <code>429</code> in <code>&lt;= 15 ms</code>, <code>0 USD</code> burned past hard cap, <code>15/15</code> legitimate requests return <code>200</code>.</td></tr>
<tr><td><strong>QAS-5</strong><br>Usage</td><td><strong>Auditability</strong><br>(AC-4 · Baseline)</td><td><strong>Source:</strong> Instructor or compromised admin account.<br><strong>Stimulus:</strong> Overrides an AI rubric grade or cancels an approved equipment loan.</td><td><strong>Env:</strong> Normal academic term operation.<br><strong>Artifact:</strong> Grading &amp; Equipment modules and audit log store.</td><td>Atomically store both the mutation and a tamper-evident audit entry (<code>actorId</code>, UTC timestamp, before/after state, reason).</td><td><code>100%</code> grade/loan mutations record <code>1</code> immutable audit entry atomically; <code>0</code> silent modifications or deletions allowed.</td></tr>
<tr><td><strong>QAS-6</strong><br>Usage</td><td><strong>Performance (Tail Latency)</strong><br>(AC-6 · Baseline)</td><td><strong>Source:</strong> 500 concurrent students.<br><strong>Stimulus:</strong> Query room availability via <code>GET /api/rooms/availability</code>.</td><td><strong>Env:</strong> End-of-term 15-min burst with 30,000 existing booking rows.<br><strong>Artifact:</strong> Room availability read API (<code>GET /api/rooms/availability</code>) &amp; reservation store.</td><td>Return paginated room availability on time without contention stalls or server errors.</td><td><code>p95 &lt;= 250 ms</code>, <code>p99 &lt;= 600 ms</code>, error rate <code>&lt;= 0.1%</code> (see also <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5</a>).</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Stuffing an implementation tool into the Response ("Use Redis Cluster / Kafka").</strong> A classic mistake in student specs is writing: <em>"Response: Cache rooms in Redis and push jobs to Kafka."</em> That mixes up <strong>requirements (what must happen)</strong> with <strong>architectural mechanisms (how we solve it)</strong>. If you bake "use Redis" into your scenario, you short-circuit trade-off analysis in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Lesson 1.4</a> — maybe a single PostgreSQL composite index already hits <code>p95 &lt;= 250 ms</code> without adding Redis memory overhead on a 6 GB VPS! Keep the <strong>Artifact</strong> and <strong>Response</strong> solution-neutral ("return paginated availability on time", "switch to a backup gateway inside the same request") so multiple design options can compete fairly against the same numeric measure.</p></div>

<h3>4. Bridging straight to ATAM in Chapter 11: the Utility Tree and (Importance, Difficulty)</h3>
<p>You might wonder: <em>"Once I write 6–15 quality scenarios, what happens to them?"</em> They become the centerpiece of <strong>ATAM (Architecture Tradeoff Analysis Method)</strong> — the SEI’s structured architecture review method you will run step by step in <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Lesson 11.1</a> and practice in a 2-hour lightweight session in <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-2-atam-rut-gon">Lesson 11.2</a>.</p>

<p>Think of an emergency room <strong>triage desk</strong>: a doctor does not spend three hours treating twenty minor paper cuts before checking the two patients whose injuries are both <em>life-threatening</em> and <em>surgically complex</em>. In ATAM, stakeholders organize your scenarios into a four-level <strong>Utility Tree</strong> and stamp every leaf scenario with a two-letter priority pair <strong><code>(Business Importance, Architectural Difficulty)</code></strong>, where each letter is <code>H</code> (High), <code>M</code> (Medium), or <code>L</code> (Low):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 1 · Root</span><span class="lz-v"><strong>Utility</strong> — the overall "goodness" of the LabFlow AI architecture for campus stakeholders.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 · Quality Attributes</span><span class="lz-v">Your shortlisted characteristics from <code>ADR-0008</code>: <em>Data Integrity</em>, <em>Fault Tolerance &amp; Cost</em>, <em>Modularity &amp; Deployability</em>, <em>Security</em>, <em>Auditability</em>, <em>Performance</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 · Attribute Refinements</span><span class="lz-v">Specific sub-concerns: e.g., under Fault Tolerance → <em>"Upstream LLM 401/403 outage &amp; 15 s timeout"</em>; under Data Integrity → <em>"Concurrent slot contention"</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Level 4 · Concrete Scenario Leaves</span><span class="lz-v">Your testable 6-part scenarios stamped with <code>(Importance, Difficulty)</code>: e.g., <code>QAS-1 (H, H)</code>, <code>QAS-2 (H, H)</code>, <code>QAS-3 (H, M)</code>, <code>QAS-4 (H, M)</code>, <code>QAS-6 (M, M)</code>, <code>QAS-5 (M, L)</code>.</span></div>
</div>

<p>Why stamp <em>two</em> letters instead of one? Because <strong>Business Importance</strong> (asked to the PM/lecturer: "how painful is it if this fails?") and <strong>Architectural Difficulty</strong> (asked to the lead engineer: "how risky/hard is it to achieve this structurally?") diverge sharply:</p>
<ul>
<li><strong><code>(H, H)</code> — Bucket 1 (ATAM Deep-Dive First):</strong> High business pain <em>and</em> structurally tricky (e.g., <code>QAS-1</code> concurrent slot contention, <code>QAS-2</code> LLM failover + circuit breaker + cost cap). In Chapter 11, your ATAM review probes these scenarios first to uncover <strong>risks</strong>, <strong>sensitivity points</strong> (decisions that strongly affect one attribute), and <strong>tradeoff points</strong> (decisions that improve one attribute while hurting another).</li>
<li><strong><code>(H, M)</code> or <code>(M, H)</code> — Bucket 2 (Secondary Review + CI Fitness Gate):</strong> Important or moderately intricate (<code>QAS-3</code> module isolation + smoke test, <code>QAS-4</code> AI rate limit). Review after Bucket 1 and wire directly into automated CI fitness functions (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>).</li>
<li><strong><code>(M, M)</code> / <code>(M, L)</code> / <code>(L, *)</code> — Bucket 3 (Baseline QA):</strong> Well-understood engineering work (<code>QAS-5</code> append-only audit row in the same SQL transaction). Do <strong>not</strong> burn precious architecture workshop hours debating <code>(M, L)</code> leaves — verify them in standard integration tests.</li>
</ul>

<p>Notice the continuity across Chapter 1 and Chapter 11: <strong>Lesson 1.2</strong> selects your Top 3 characteristics → <strong>Lesson 1.3</strong> turns them into testable 6-part scenarios and tags <code>(Importance, Difficulty)</code> → <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Lesson 1.4</a> evaluates competing options against those exact scenarios → <strong>Chapter 11</strong> feeds the exact same Utility Tree into your ATAM evaluation and CI fitness suite. Nothing you write today gets thrown away.</p>

<h3>5. Run it yourself: lint six-part scenarios, execute them as tests, and build an ATAM Utility Tree</h3>
<p>All four scripts below run locally with zero external installs on Node 22+ (direct <code>.ts</code> execution works out of the box from Node <code>22.18</code> / <code>23.6+</code>; on older Node 22 builds pass <code>--experimental-strip-types</code>; <code>node:sqlite</code> needs no flag from Node <code>22.13+</code>) and JDK 21.</p>

<h4>Demo 1 — Six-part SEI Scenario Linter (catching missing Environment, vague adjectives, and tool leakage)</h4>
<p>Run the linter against two realistic broken SRS scenarios (<code>BAD-1</code>, <code>BAD-2</code>) and LabFlow’s six concrete scenarios (<code>QAS-1</code>–<code>QAS-6</code>):</p>
<pre><code class="language-bash">node chay/swarch-1-3-kich-ban-chat-luong/01-scenario-linter.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-3-kich-ban-chat-luong/01-scenario-linter.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Reject vague adjectives (EN/VI), missing numeric units, or tool names leaked into Response</span>
const VAGUE_WORDS = /(?&lt;![&#92;p{L}&#92;p{N}_])(fast|quickly|good|better|secure|reliable|stable|scalable|minimal|easily|nhanh|tot|tốt|an toan|an toàn|on dinh|ổn định|toi thieu|tối thiểu)(?![&#92;p{L}&#92;p{N}_])/iu;
const QUANTITATIVE_SIGNAL = /((?&lt;![&#92;p{L}&#92;p{N}_])&#92;d+(&#92;.&#92;d+)?%|(?&lt;![&#92;p{L}&#92;p{N}_])&#92;d+(&#92;.&#92;d+)?&#92;s*(ms|s|sec|min|hours?|days?|rows?|files?|req&#92;/min|USD|users?|requests?|steps?|HTTP&#92;s+&#92;d{3}|duplicate|giây|phút|giờ|ngày|dòng|tệp|lỗi|yêu cầu)(?![&#92;p{L}&#92;p{N}_])|==&#92;s*&#92;d+|&lt;=&#92;s*&#92;d+|&gt;=&#92;s*&#92;d+)/iu;

if (VAGUE_WORDS.test(s.measure)) {
  issues.push(&#96;Measure contains vague adjective ("&#36;{s.measure}")&#96;);
}
if (/&#92;b(use redis|use kafka|microservice|kubernetes)&#92;b/i.test(s.response)) {
  issues.push('Response leaks an implementation tool instead of observable system behavior');
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic logic output):</p>
<div class="out">=== LabFlow Quality Attribute Scenario (6-Part SEI) Linter ===
[FAIL] BAD-1 (Usage) | Performance
       - Missing or too-short Environment
       - Measure contains vague adjective ("System responds fast and stays stable")
       - Measure lacks a concrete number + unit (e.g., &lt;= 250 ms, 0 rows, 100%)
[FAIL] BAD-2 (Failure) | Fault Tolerance
       - Measure contains vague adjective ("Minimal downtime for users")
       - Measure lacks a concrete number + unit (e.g., &lt;= 250 ms, 0 rows, 100%)
       - Response leaks an implementation tool instead of observable system behavior
[PASS] QAS-1 (Usage) | Data Integrity &amp; Consistency (AC-1 · Driving #1)
       Measure: Exactly 1 HTTP 201, 19 HTTP 409 Conflict, and 0 duplicate (room_code, slot_utc) rows
[PASS] QAS-2 (Failure) | Fault Tolerance &amp; Cost-Bounded Availability (AC-2 · Driving #2)
       Measure: 0% user-visible 5xx; on 401/403 outage, &lt;= 1 probe call to dead Gateway #1 per 30 s window; internal switching overhead &lt;= 5 ms once detected or isolated
[PASS] QAS-3 (Change) | Modularity &amp; Safe Deployability (AC-3 · Driving #3)
       Measure: 0 files modified outside iot/ module, &lt;= 2 hours integration effort, 100% core GET routes pass post-deploy check (0 HTTP 404/502)
[PASS] QAS-4 (Security) | Security &amp; Abuse Resistance (AC-5 · Baseline)
       Measure: 100% excess requests (30/40) return HTTP 429 in &lt;= 15 ms, 0 USD burned past hard cap, 15/15 legitimate requests return HTTP 200
[PASS] QAS-5 (Usage) | Auditability (AC-4 · Baseline)
       Measure: 100% grade/loan mutations record 1 immutable audit entry atomically; 0 silent modifications or deletions allowed
[PASS] QAS-6 (Usage) | Performance — Tail Latency (AC-6 · Baseline)
       Measure: p95 latency &lt;= 250 ms, p99 latency &lt;= 600 ms, error rate &lt;= 0.1%

Summary: 6 testable 6-part scenarios ACCEPTED | 2 vague/incomplete scenarios REJECTED</div>

<h4>Demo 2 — Turning <code>QAS-1</code>, <code>QAS-2</code>, and <code>QAS-4</code> into executable automated tests (<code>node:test</code> + <code>node:sqlite</code>)</h4>
<p>A scenario earns its keep when it runs automatically. Notice the clean separation between requirements and design here: Section 3 kept all six scenarios solution-neutral, and now in code we select concrete <strong>architectural tactics</strong> to satisfy them — (1) <code>GatewayCircuitBreaker</code> (10-minute cooldown + 30-second health probe on <code>401/403</code>, plus in-request failover after a 15 s per-gateway timeout) for <code>QAS-2</code> using a deterministic clock (see <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Testing 2.2</a>), (2) <code>AiAbuseGuard</code> (rate limit + daily hard spend cap) for <code>QAS-4</code>, and (3) a database <code>UNIQUE(room_code, slot_utc)</code> constraint in <code>node:sqlite</code> for <code>QAS-1</code> (just as Lesson 1.4 will pit a PostgreSQL composite index against Redis for <code>QAS-6</code>):</p>
<pre><code class="language-bash">node --no-warnings --test chay/swarch-1-3-kich-ban-chat-luong/02-fault-tolerance-scenario.test.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-3-kich-ban-chat-luong/02-fault-tolerance-scenario.test.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// QAS-2 executable verification: 401/403 trips 10-min breaker (30s probe); 15s timeout (504) fails over in-request</span>
test('QAS-2 (Fault Tolerance): 401/403 or 15s timeout on Gateway #1 fails over seamlessly; 401/403 trips 10-min breaker with 30s probe recovery', () =&gt; {
  const gw = new GatewayCircuitBreaker();
  let userErrors = 0;

  for (let i = 0; i &lt; 50; i++) {
    const res = gw.request(401, 200);
    if (res.status !== 200) userErrors++;
    gw.advanceClock(200);
  }
  assert.equal(userErrors, 0);
  assert.equal(gw.stats().primaryCalls, 1);

  gw.advanceClock(20_000); // 30s mark: probe while Gateway #1 is still 403
  assert.equal(gw.request(403, 200).servedBy, 'gateway-2');

  gw.advanceClock(30_000); // next 30s probe: Gateway #1 returns 200 -&gt; breaker closes
  assert.equal(gw.request(200, 200).servedBy, 'gateway-1-recovered');
  assert.equal(gw.request(504, 200).servedBy, 'gateway-2'); // 15s per-gateway timeout failover
});</code></pre>

<p>Real output from one run on the authoring machine (macOS arm64, Node v26.8.1 — test durations will vary on your machine):</p>
<div class="out">[QAS-2 PASS] 50 failover reqs -&gt; 0 user errors | primaryCallsDuringOutage=1 | probes=2 | recovered=true | timeoutFailover=gateway-2
[QAS-4 PASS] Attacker: 10 allowed / 30 blocked (429) | Legit students: 15/15 HTTP 200 | DailySpend=$0.50
[QAS-1 PASS] 20 competing requests -&gt; 1 HTTP 201 | 19 HTTP 409 | DB rows=1
✔ QAS-2 (Fault Tolerance): 401/403 or 15s timeout on Gateway #1 fails over seamlessly; 401/403 trips 10-min breaker with 30s probe recovery (0.854583ms)
✔ QAS-4 (Security &amp; Abuse Resistance): 40-request spam burst is blocked at 10 req/min while 15 legitimate students succeed (0.203333ms)
✔ QAS-1 (Data Integrity): 20 competing bookings for LAB-301 at the same slot yield exactly 1 HTTP 201 and 19 HTTP 409 (0.618042ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 103.066584</div>

<p>Notice the power of that green output: your <strong>architecture specification</strong> and your <strong>automated test suite</strong> now speak the exact same numbers. If a teammate accidentally removes the circuit breaker or drops the <code>UNIQUE(room_code, slot_utc)</code> constraint in Sprint 5, CI catches the architectural regression in under 100 milliseconds.</p>

<h4>Demo 3 — Building LabFlow’s ATAM Utility Tree and catching <code>(H, H)</code> inflation</h4>
<p>Run Demo 3 to render LabFlow AI’s full four-level Utility Tree, sort all six scenarios into ATAM priority buckets, and verify that <code>(H, H)</code> scenarios stay focused (below 50% of the tree):</p>
<pre><code class="language-bash">node chay/swarch-1-3-kich-ban-chat-luong/03-atam-utility-tree.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-3-kich-ban-chat-luong/03-atam-utility-tree.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Classify Utility Tree leaves into ATAM review buckets and detect (H, H) inflation</span>
function atamBucket(leaf: UtilityLeaf): string {
  if (leaf.businessImportance === 'H' &amp;&amp; leaf.archDifficulty === 'H') {
    return 'BUCKET 1 — ATAM Deep-Dive (Risks &amp; Tradeoff Points in Ch.11)';
  }
  if (leaf.businessImportance === 'H' || leaf.archDifficulty === 'H') {
    return 'BUCKET 2 — Secondary ATAM Review + Automated CI Fitness Gate';
  }
  return 'BUCKET 3 — Standard Baseline Test (Do not spend ATAM workshop hours)';
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic logic output):</p>
<div class="out">=== LabFlow AI — ATAM Utility Tree (Bridge to Chapter 11) ===
Utility (Root)
  +-- Data Integrity &amp; Consistency
        +-- Concurrent slot contention
              [QAS-1] (H, H) [DRIVING] -&gt; 20 simultaneous bookings on LAB-301 -&gt; exactly 1 HTTP 201, 19 HTTP 409, 0 duplicate rows
  +-- Fault Tolerance &amp; Cost-Bounded Availability
        +-- Upstream LLM 401/403 outage &amp; 15s timeout
              [QAS-2] (H, H) [DRIVING] -&gt; Gateway #1 returns 401/403 or 15s timeout -&gt; same-request failover to #2, 0% 5xx, &lt;= 1 probe/30s on 401/403
  +-- Modularity &amp; Safe Deployability
        +-- Isolated module change &amp; zero-404 swap
              [QAS-3] (H, M) [DRIVING] -&gt; Add IoT parser -&gt; 0 edits outside iot/, &lt;= 2h integration, 100% post-deploy smoke pass
  +-- Security &amp; Abuse Resistance
        +-- AI prompt spam burst
              [QAS-4] (H, M) [BASELINE] -&gt; 40 spam prompts/min -&gt; 30 blocked with 429 in &lt;= 15 ms, 0 USD past hard cap, legit users unaffected
  +-- Auditability
        +-- Grade &amp; loan override trail
              [QAS-5] (M, L) [BASELINE] -&gt; 100% grade/loan edits append immutable actor+UTC+before/after row in same transaction
  +-- Performance (Tail Latency)
        +-- Registration burst read query
              [QAS-6] (M, M) [BASELINE] -&gt; 500 concurrent students querying 30k bookings -&gt; p95 &lt;= 250 ms, p99 &lt;= 600 ms

=== ATAM Session Prioritization Queue ===
(H, H) QAS-1 | BUCKET 1 — ATAM Deep-Dive (Risks &amp; Tradeoff Points in Ch.11)
(H, H) QAS-2 | BUCKET 1 — ATAM Deep-Dive (Risks &amp; Tradeoff Points in Ch.11)
(H, M) QAS-3 | BUCKET 2 — Secondary ATAM Review + Automated CI Fitness Gate
(H, M) QAS-4 | BUCKET 2 — Secondary ATAM Review + Automated CI Fitness Gate
(M, M) QAS-6 | BUCKET 3 — Standard Baseline Test (Do not spend ATAM workshop hours)
(M, L) QAS-5 | BUCKET 3 — Standard Baseline Test (Do not spend ATAM workshop hours)

Sanity Check: (H, H) scenarios = 2/6 (33%)
HEALTHY: Focused (H, H) core ready for a 2-hour Lightweight ATAM in Chapter 11.</div>

<h4>Spring Boot &amp; Java 21 counterpart (runnable JDK 21 validator + Resilience4j JUnit 5 illustration)</h4>
<p>In Java 21 + Spring Boot projects, you can model the six-part scenario cleanly with a Java <code>record</code> and automate both completeness validation and ATAM triage. Run Demo 4 directly with JDK 21:</p>
<pre><code class="language-bash">java chay/swarch-1-3-kich-ban-chat-luong/04-JavaQualityScenarioRunner.java</code></pre>

<p>Core excerpt from <code>chay/swarch-1-3-kich-ban-chat-luong/04-JavaQualityScenarioRunner.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Java 21 record modeling the 6 SEI scenario parts + ATAM (Importance, Difficulty)</span>
record QualityScenario(
        String id, String attribute, String source, String stimulus,
        String environment, String artifact, String response, String measure,
        Rating importance, Rating difficulty
) {}

static String atamAction(QualityScenario s) {
    if (s.importance() == Rating.H &amp;&amp; s.difficulty() == Rating.H) {
        return "DEEP_DIVE_FIRST (ATAM Ch.11 Risk &amp; Tradeoff Probe)";
    }
    if (s.importance() == Rating.H || s.difficulty() == Rating.H) {
        return "CI_FITNESS_GATE (Verify automatically on every PR)";
    }
    return "BASELINE_TEST (Standard QA suite)";
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">=== Java 21 Counterpart: 6-Part QAS Validation &amp; ATAM Triage ===
[QAS-1   ] Data Integrity   | (H,H) | VALID_6_PART_QAS -&gt; DEEP_DIVE_FIRST (ATAM Ch.11 Risk &amp; Tradeoff Probe)
[QAS-2   ] Fault Tolerance  | (H,H) | VALID_6_PART_QAS -&gt; DEEP_DIVE_FIRST (ATAM Ch.11 Risk &amp; Tradeoff Probe)
[QAS-3   ] Modularity       | (H,M) | VALID_6_PART_QAS -&gt; CI_FITNESS_GATE (Verify automatically on every PR)
[BAD-JAVA] Performance      | (M,M) | REJECTED: missing one or more of the 6 SEI scenario parts -&gt; FIX_SCENARIO_BEFORE_ATAM</div>

<p>Inside a full Spring Boot service, teams typically verify a Fault Tolerance scenario like <code>QAS-2</code> using <strong>Resilience4j</strong> (<code>@CircuitBreaker</code> with a fallback method) plus a <strong>JUnit 5</strong> test asserting zero user-visible exceptions when Gateway #1 throws 401. <em>(This snippet is illustrative and not executed here — it requires a Spring Boot + Resilience4j Maven/Gradle project; the equivalent circuit-breaker &amp; failover verification already ran live in Demo 2 above.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + Resilience4j CircuitBreaker + JUnit 5 QAS-2 verification (not executed here)</span>
@Service
public class LabFlowAiGatewayService {
    private final LlmClient primaryClient;
    private final LlmClient fallbackClient;

    public LabFlowAiGatewayService(LlmClient primaryClient, LlmClient fallbackClient) {
        this.primaryClient = primaryClient;
        this.fallbackClient = fallbackClient;
    }

    @CircuitBreaker(name = "llmPrimary", fallbackMethod = "gradeViaFallback")
    public GradeResponse gradeReport(GradeRequest req) {
        return primaryClient.grade(req);
    }

    private GradeResponse gradeViaFallback(GradeRequest req, Throwable cause) {
        return fallbackClient.grade(req);
    }
}</code></pre>

<h3>6. Trade-offs and a copy-ready ADR-0009 for LabFlow AI</h3>
<p>Writing formal six-part scenarios is a powerful engineering lever, yet it carries real trade-offs:</p>
<ul>
<li><strong>What you gain:</strong> Unambiguous acceptance criteria that end "I thought fast meant 2 seconds" disputes, direct translation into automated CI tests (<code>node:test</code>, k6 load tests, JUnit 5), and a focused <code>(H, H)</code> Utility Tree ready for ATAM reviews.</li>
<li><strong>What you pay:</strong> Workshop time to extract realistic numbers (load volume, budget caps, allowed dev hours) from stakeholders who prefer hand-waving, plus ongoing upkeep — if campus doubles from 500 to 2,000 students next year, your <em>Environment</em> and <em>Measure</em> must be updated.</li>
<li><strong>When NOT to write full 6-part scenarios for every requirement:</strong> Tiny throwaway scripts, one-week hackathons, or low-risk <code>(L, L)</code> features (like changing a footer color). Apply full 6-part scenarios strictly to your <strong>Top 3 Driving Characteristics</strong> and critical <strong>Baseline</strong> guardrails (5–10 concrete scenarios total).</li>
</ul>

<p>Continuing LabFlow AI’s ADR chain after <code>ADR-0008</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Lesson 1.2</a>), here is a complete, ready-to-use <strong>ADR-0009</strong> locking the scenario catalog and ATAM Utility Tree baseline:</p>
<pre><code class="language-text"># ADR-0009: Adopt Six-Part SEI Quality Attribute Scenarios &amp; Utility Tree Baseline for LabFlow AI

- Status: Accepted (2026-12-02)
- Deciders: LabFlow Capstone Team (Backend, Frontend, Tech Lead)
- Related: ADR-0008 (Top-3 Driving Characteristics), Chapter 11 Lightweight ATAM

## Context
ADR-0008 locked in Top-3 Driving Characteristics and 3 Baseline thresholds, but raw metrics
without Source, Stimulus, Environment, and Artifact still leave ambiguity during PR reviews,
load testing, and capstone defense ("under what load?", "normal day or provider outage?").

## Decision
1. Represent every Driving and Baseline quality requirement as a concrete 6-part SEI Quality
   Attribute Scenario stored in Git (docs/architecture/quality-scenarios.md):
   - Bucket 1 (H, H — ATAM Deep-Dive): QAS-1 (Concurrent slot integrity), QAS-2 (LLM 401/403 &amp; 15s-timeout failover).
   - Bucket 2 (H, M — CI Fitness Gates): QAS-3 (IoT module isolation &amp; smoke-test swap), QAS-4 (AI spam 429 &amp; cost cap).
   - Bucket 3 (M, M / M, L — Baseline QA): QAS-5 (Atomic audit trail), QAS-6 (p95 &lt;= 250ms read burst).
2. Enforce two authoring rules in PR review:
   - Every Response Measure MUST contain a verifiable number + unit (no vague adjectives).
   - Every Artifact and Response MUST stay solution-neutral (no specific vendor/tool or implementation mechanism baked in).
3. Wire executable tests for QAS-1, QAS-2, QAS-3, and QAS-4 into CI before feature freeze.

## Alternatives Considered
- Option A (Free-text bullet list in Word/Confluence): Rejected — drifts out of sync and cannot be tested.
- Option B (Write 30+ scenarios covering every minor screen): Rejected — causes (H, H) inflation and review fatigue.

## Consequences
- Positive: Clear pass/fail criteria for Lesson 1.4 trade-off tables, automated CI guards, and Chapter 11 ATAM.
- Negative: Requires ~60 minutes upfront with stakeholders to validate Environment and Measure numbers.</code></pre>

<h3>7. How this works at real companies</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Decode the client RFP</span><span class="lz-d">At outsourcing firms (e.g., FPT Software), clients write "high availability, fast checkout." Architects send back a 6-part QAS clarification table before signing off effort estimates.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Store scenarios in Git</span><span class="lz-d">Keep <code>QAS-1</code>–<code>QAS-10</code> in <code>arc42</code> Section 10 right next to code and ADRs so reviewers reference <code>QAS-2</code> directly inside PR comments and RFCs.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Turn leaves into CI checks</span><span class="lz-d">Runtime scenarios become load/chaos tests (k6, JUnit/<code>node:test</code>, post-deploy smoke tests — see <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS 13.4</a>); Change scenarios become module-boundary checks.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Stop (H, H) inflation</span><span class="lz-d">When a PM stamps every row <code>(H, H)</code>, cap Bucket 1 at 2–3 scenarios per review workshop so the team actually finds hidden risks instead of skimming 20 items superficially.</span></div>
</div>

<h3>8. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT] "A business analyst writes: 'The booking module must be fast and reliable.' How would you rewrite that so developers and QA can actually test it?"</strong>
  <ul>
  <li><em>Sample answer:</em> "I would rewrite it using the six-part SEI Quality Attribute Scenario format — specifying <em>Source</em> (500 concurrent students), <em>Stimulus</em> (<code>GET /api/rooms/availability</code>), <em>Environment</em> (15-minute registration burst with 30,000 existing rows on 1 VPS), <em>Artifact</em> (<code>GET /api/rooms/availability</code> API &amp; reservation store), <em>Response</em> (return paginated open rooms on time without stalling or errors), and <em>Response Measure</em> (<code>p95 &lt;= 250 ms</code>, <code>p99 &lt;= 600 ms</code>, error rate <code>&lt;= 0.1%</code>). Now both backend and QA share one unambiguous pass/fail bar."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Why do you need the <em>Environment</em> part if you already gave <code>p95 &lt;= 250 ms</code>?" → Because 250 ms on an empty local DB with 10 rows means nothing compared to 250 ms under a 500-student burst with 30,000 rows or overlapping background load.</li>
  <li><em>Common mistake:</em> Giving only a number ("under 200 ms") without stating concurrency, dataset size, or whether it is mean vs. p95.</li>
  </ul>
</li>
<li><strong>[Fresher / 1–2 years] "Can you write a testable quality scenario for <em>Modifiability</em> or <em>Maintainability</em>? Those aren’t runtime latency numbers!"</strong>
  <ul>
  <li><em>Sample answer:</em> "Yes — that is a <strong>Change Scenario</strong>. The <em>Source</em> is a developer on the team, the <em>Stimulus</em> is a realistic future change (for example, adding a new IoT sensor parser in LabFlow), the <em>Environment</em> is a weekly sprint release, the <em>Artifact</em> is the <code>iot/</code> module, the <em>Response</em> is implementing and testing the parser with zero edits to Booking or Equipment, and the <em>Response Measure</em> is <code>0</code> files modified outside <code>iot/</code> and <code>&lt;= 2 hours</code> of integration effort."</li>
  <li><em>Likely follow-up ("Why?"):</em> "How do you enforce the '0 files modified outside <code>iot/</code>' part automatically?" → With module-boundary fitness tests in CI (such as import-graph checks in <code>node:test</code> or ArchUnit in Spring Boot) that fail the build on cross-module internal imports.</li>
  <li><em>Common mistake:</em> Answering "maintainability cannot be tested, we just follow Clean Code" — which shows unfamiliarity with Change Scenarios.</li>
  </ul>
</li>
<li><strong>[1–2 years] "Look at this scenario: 'When the payment API slows down, the system uses Redis and Kafka so downtime is minimal.' What is wrong with it?"</strong>
  <ul>
  <li><em>Sample answer:</em> "Three defects: (1) <em>Environment</em> is missing — normal load or flash sale? (2) <em>Response</em> leaks specific tools ('Redis and Kafka') instead of observable behavior ('queue pending requests asynchronously and show pending status'), locking out simpler solutions prematurely; (3) <em>Response Measure</em> uses the vague word 'minimal' instead of concrete bounds like <code>0%</code> lost orders and degraded response <code>&lt;= 300 ms</code>."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Why is naming Redis or Kafka inside a scenario harmful?" → Scenarios define the <em>problem bar</em> so competing architectural options can be evaluated fairly in trade-off analysis and ATAM; baking in a tool turns a requirement into an unjustified decision.</li>
  <li><em>Common mistake:</em> Criticizing Redis/Kafka technically instead of spotting that the scenario itself mixes solution mechanisms with measurable requirements.</li>
  </ul>
</li>
<li><strong>[3+ years / Senior] "You have 18 quality scenarios before an architecture review (ATAM) and only two hours. How do you prioritize them, and how do you handle stakeholders marking all 18 as High?"</strong>
  <ul>
  <li><em>Sample answer:</em> "I organize them into an <strong>ATAM Utility Tree</strong> and score each leaf on two separate axes: <strong>Business Importance</strong> (owned by product/business) and <strong>Architectural Difficulty</strong> (owned by engineering), each rated <code>H / M / L</code>. Even if business marks 10 scenarios <code>H</code> for importance, only the 2–3 that are <em>also</em> <code>H</code> for architectural difficulty — the <code>(H, H)</code> bucket — go into deep-dive ATAM analysis first, because that is where hidden risks and tradeoff points live. If <code>(H, H)</code> still inflates past a few items, I force a pairwise rank with stakeholders to pick the top three for this review window."</li>
  <li><em>Likely follow-up ("Why?"):</em> "What happens to a <code>(H, L)</code> scenario — high business importance, low architectural difficulty?" → It still gets built and verified via standard automated tests or CI gates, but it does not need expensive architecture workshop time because the solution is already low-risk and well-known.</li>
  <li><em>Common mistake:</em> Prioritizing by Business Importance alone and wasting a two-hour architecture review discussing trivial <code>(H, L)</code> features while missing a risky <code>(H, H)</code> failure mode.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/swarch-1-3-kich-ban-chat-luong/01-scenario-linter.ts</code> and inspect why <code>BAD-1</code> and <code>BAD-2</code> failed. Now add a new scenario <code>QAS-7</code> from your own capstone project (for example, a <em>Change Scenario</em> or a <em>Recoverability Scenario</em> like CT Work’s 60-second lease sweeper), intentionally leave its <code>measure</code> vague first to see <code>[FAIL]</code>, then replace it with concrete numbers + units (using standard symbols/units such as <code>ms</code>, <code>s</code>, <code>hours</code>, <code>%</code>, or <code>&lt;=</code>) and re-run until you see <code>7 testable 6-part scenarios ACCEPTED</code>.</li>
<li>Run <code>node --no-warnings --test chay/swarch-1-3-kich-ban-chat-luong/02-fault-tolerance-scenario.test.ts</code>. Next, open <code>02-fault-tolerance-scenario.test.ts</code> and temporarily break the circuit breaker inside <code>GatewayCircuitBreaker</code> (for example, comment out setting <code>this.cooldownUntilMs</code> on 401) — re-run the test to watch <code>QAS-2</code> turn red because <code>primaryCalls</code> jumps from <code>1</code> to <code>50</code>, then restore the line back to green.</li>
<li>Run <code>node chay/swarch-1-3-kich-ban-chat-luong/03-atam-utility-tree.ts</code>. Try temporarily changing <code>QAS-3</code> and <code>QAS-4</code> from <code>(H, M)</code> to <code>(H, H)</code> and re-run to observe the <code>WARNING: Too many (H, H) scenarios — ATAM inflation detected!</code> alert — then revert them back so <code>(H, H)</code> stays at <code>2/6 (33%)</code>.</li>
<li><em>(Optional Java 21 check)</em> Run <code>java chay/swarch-1-3-kich-ban-chat-luong/04-JavaQualityScenarioRunner.java</code> and fix <code>BAD-JAVA</code> by adding a real <code>environment</code> and numeric <code>measure</code> so all four Java scenarios print <code>VALID_6_PART_QAS</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>01-scenario-linter.ts</code> accepts your added <code>QAS-7</code> cleanly, <code>02-fault-tolerance-scenario.test.ts</code> catches your intentional circuit-breaker bug and returns to <code>pass 3 / fail 0</code> after reverting, and <code>03-atam-utility-tree.ts</code> triggers and clears the <code>(H, H)</code> inflation warning cleanly.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quality Attribute Scenario (QAS)</span><span class="v">A structured, testable six-part specification (Source, Stimulus, Environment, Artifact, Response, Response Measure) that turns a vague "-ility" into a pass/fail bar.</span></div>
<div class="kv"><span class="k">Source &amp; Stimulus</span><span class="v">Who or what triggers the scenario (user, partner gateway, developer, attacker) and the exact event, fault, attack, or code change arriving at the system.</span></div>
<div class="kv"><span class="k">Environment</span><span class="v">The operational conditions when the stimulus hits (peak burst, normal load, deploy window, overlapping background jobs) — omitting it invalidates benchmarks and diagnoses.</span></div>
<div class="kv"><span class="k">Artifact</span><span class="v">The specific slice of the system affected by the stimulus (a single module, reservation data store, AI gateway, or deployment pipeline).</span></div>
<div class="kv"><span class="k">Response &amp; Response Measure</span><span class="v">Observable system behavior (without baking in a vendor tool) paired with an objective numeric pass/fail criterion (ms, %, 0 duplicates, dev hours).</span></div>
<div class="kv"><span class="k">General vs. Concrete Scenario</span><span class="v">A General Scenario is a reusable catalog pattern; a Concrete Scenario fills in real system endpoints, load numbers, modules, and thresholds.</span></div>
<div class="kv"><span class="k">Change Scenario (Modifiability)</span><span class="v">A scenario whose Source is a developer making a future feature/tech change, measured in blast radius (touched files/modules) and integration hours.</span></div>
<div class="kv"><span class="k">ATAM Utility Tree &amp; (H, H) Rating</span><span class="v">A four-level tree organizing concrete scenarios by (Business Importance, Architectural Difficulty) so ATAM workshops focus first on high-risk (H, H) leaves.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A characteristic without a scenario is an untestable wish; the six-part <strong>SEI Quality Attribute Scenario</strong> (<em>Source → Stimulus → Environment → Artifact → Response → Response Measure</em>) turns every quality goal into an "IP68 spec" that code and tests can verify.</li>
<li>Never skip <strong>Environment</strong> (as <code>cuongthai.com</code>’s overlapping-load stream error proved) and never leak specific tools ("use Redis") into the <strong>Response</strong> — describe observable behavior and numeric thresholds so design alternatives compete fairly.</li>
<li>Cover all <strong>three scenario families</strong>: <em>Operational/Failure</em> (concurrency, failover, lease recovery), <em>Security/Abuse</em> (rate limits, hard spend caps), and <em>Change/Deployability</em> (blast radius, dev hours, post-deploy smoke pass).</li>
<li>Scenarios belong in executable code as well as Git docs: Demo 2 verified LabFlow’s <code>QAS-1</code>, <code>QAS-2</code>, and <code>QAS-4</code> directly via <code>node:test</code> and <code>node:sqlite</code>, with an equivalent Java 21 / Resilience4j path for Spring Boot teams.</li>
<li>Organize concrete scenarios into an <strong>ATAM Utility Tree</strong> stamped with <code>(Business Importance, Architectural Difficulty)</code> and guard against <code>(H, H)</code> inflation so your <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Chapter 11 ATAM review</a> targets real architectural risks first.</li>
<li>Next up: in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Lesson 1.4 — Everything is a trade-off</a>, we pit concrete design options head-to-head against today’s <code>QAS-1</code>–<code>QAS-6</code> scenarios to reason about consequences and future cost of change (see also the <a href="/roadmap/software-architect">Software Architect Roadmap</a> and <a href="/roadmap/backend">Backend Roadmap</a>).</li>
</ul>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 — Quality Requirements (Section 10: Quality Tree &amp; Scenarios)</span><span class="lc-sub">Official documentation template detailing how to organize Usage Scenarios, Change Scenarios, and a Quality Tree alongside your architecture docs.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F — Quality Scenarios &amp; Architecture Evaluation</span><span class="lc-sub">Official curriculum body covering concrete quality scenarios, quality trees, and ATAM-style evaluation basics.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Resiliency &amp; Circuit Breaker Patterns</span><span class="lc-sub">Official pattern reference covering Circuit Breaker, Rate Limiting, and Throttling mechanisms used to satisfy Fault Tolerance and Abuse scenarios.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Official ADR community hub for linking measurable quality scenarios directly to accepted architectural decisions like ADR-0009.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in node:test and node:sqlite used to turn LabFlow’s quality scenarios into fast, zero-dependency automated tests.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference on UNIQUE constraints, transactions, and indexes enforcing Data Integrity and tail-latency scenarios.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Kịch bản thuộc tính chất lượng</span>
<h2>Đặc tính kiến trúc mà thiếu kịch bản sáu phần thì chỉ là lời ước — hãy biến mọi phẩm chất thành thứ kiểm được trước khi thiết kế</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Bài 1.2</a>, bạn đã rút ra Top 3 Đặc tính chủ đạo của LabFlow AI và gắn chỉ số đo ban đầu cho chúng. Nhưng một con số đứng trơ trọi — kiểu "p95 &lt;= 250 ms" hay "0% lỗi" — vẫn mở cửa cho hàng loạt màn tranh cãi vô tận: <em>dưới mức tải nào? API nào? ngày thường hay lúc nhà cung cấp sập?</em> Bài này trang bị cho bạn chuẩn <strong>Kịch bản thuộc tính chất lượng 6 phần (Quality Attribute Scenario — QAS)</strong> của Viện Kỹ nghệ Phần mềm SEI (Software Engineering Institute), cách viết đủ cả kịch bản vận hành, chịu lỗi, bảo mật lẫn kịch bản thay đổi mã nguồn, hoàn thiện bộ <code>QAS-1</code>–<code>QAS-6</code> cho LabFlow AI, chạy thành test tự động trên Node.js &amp; Java 21, và dựng sẵn <strong>Cây tiện ích ATAM (Utility Tree)</strong> dùng lại ở Chương 11.</p>

<div class="callout ok"><p>↪ Đã học ở trên web: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">SWD392 3.2 — Quality attributes &amp; đánh đổi</a> đã giới thiệu sơ ở phần mở rộng ý tưởng biến chữ "nhanh" thành câu kịch bản 4 mảnh, còn <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1 — Giải phẫu một test</a> đã dạy cấu trúc Arrange–Act–Assert (Chuẩn bị – Hành động – Khẳng định). Bài này <strong>không</strong> nhắc lại phần nhập môn đó — ta đi sâu vào trọn bộ 6 thành phần chuẩn SEI (bổ sung đầy đủ <em>Nguồn kích thích</em> và <em>Tạo tác</em>), chỉ rõ vì sao bỏ quên <em>Môi trường</em> làm chẩn đoán sai hoàn toàn sự cố thật, viết cả <em>Kịch bản Thay đổi (Change Scenario)</em> và <em>Kịch bản Bảo mật</em>, chạy kiểm thử kịch bản tự động, và nối thẳng sang Cây tiện ích ATAM.</p></div>

<h3>1. Vì sao đặc tính kiến trúc thôi là chưa đủ — và giải phẫu 6 phần của Kịch bản thuộc tính chất lượng</h3>
<p>Hãy liên tưởng tới chuyện bạn đi mua một chiếc điện thoại "chống nước". Nếu nhân viên chỉ nói: <em>"Máy này chống nước tốt lắm em!"</em> — đó mới là một đặc tính mơ hồ, chưa phải kịch bản. Hôm sau bạn mang xuống hồ bơi, máy chết nguồn, cửa hàng liền cãi: <em>"Chống nước là đi mưa nhỏ thôi, ai bảo em ngâm hồ bơi!"</em> Ngược lại, chuẩn <strong>IP68</strong> được viết y hệt một <strong>Kịch bản thuộc tính chất lượng (Quality Attribute Scenario)</strong> đủ 6 phần: <em>Nguồn</em> (bể nước ngọt), <em>Kích thích</em> (ngâm nước sâu 1,5 mét), <em>Môi trường</em> (nhiệt độ phòng, khay SIM đóng chặt, nước ngọt — không phải nước biển), <em>Tạo tác</em> (vỏ máy và gioăng cao su cổng sạc), <em>Phản hồi</em> (nước không lọt vào bo mạch, màn hình vẫn hoạt động), và <em>Thước đo phản hồi</em> (ngâm liên tục 30 phút, 0 giọt lọt vào, 100% cảm biến sống). Đọc xong 6 phần đó thì không ai cãi được nữa — cứ thả vào bể 1,5 mét đúng 30 phút là biết Đạt hay Trượt.</p>

<p>Các kiến trúc sư tại <strong>Viện SEI (Carnegie Mellon Software Engineering Institute)</strong> đã đưa kịch bản vào phương pháp đánh giá kiến trúc ATAM (báo cáo kỹ thuật năm 2000, ban đầu gồm 3 phần) và chuẩn hoá khung <strong>Kịch bản thuộc tính chất lượng 6 phần</strong> trong nghiên cứu thuộc tính chất lượng của SEI (2000) cùng sách <em>Software Architecture in Practice</em> (Bass, Clements &amp; Kazman, ấn bản 2, 2003). Một kịch bản chạy từ trái sang phải theo một chuỗi nhân–quả kiểm được rõ ràng:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phần 1</span><span class="lz-t">Nguồn kích thích (Source)</span><span class="lz-d">Ai hoặc thứ gì phát ra sự kiện: một sinh viên, 500 trình duyệt cùng lúc, cổng LLM bên ngoài, lập trình viên trong đội, hay bot tấn công.</span></div>
<div class="lz-step"><span class="lz-k">Phần 2</span><span class="lz-t">Kích thích (Stimulus)</span><span class="lz-d">Tác động cụ thể ập tới hệ thống: loạt lệnh POST đặt phòng, lỗi HTTP 401/403 hoặc quá giờ, PR thêm bộ đọc cảm biến mới, hay đợt spam câu hỏi.</span></div>
<div class="lz-step"><span class="lz-k">Phần 3</span><span class="lz-t">Môi trường (Environment)</span><span class="lz-d">Trạng thái của hệ thống ngay lúc đó: tải bình thường, 15 phút cao điểm đăng ký cuối kỳ, lúc đang deploy bản mới, hay đang có job nền chạy chồng.</span></div>
<div class="lz-step"><span class="lz-k">Phần 4</span><span class="lz-t">Tạo tác (Artifact)</span><span class="lz-d">Đúng phần hệ thống bị tác động: cả VPS, riêng module Booking &amp; kho lưu lịch đặt, cổng AI Gateway, hay thư mục module <code>iot/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phần 5</span><span class="lz-t">Phản hồi (Response)</span><span class="lz-d">Hành vi quan sát được của hệ thống — hệ thống <em>làm gì</em> (chuyển cổng dự phòng, trả 409, cô lập thay đổi), KHÔNG ghi tên thư viện/công cụ.</span></div>
<div class="lz-step"><span class="lz-k">Phần 6</span><span class="lz-t">Thước đo phản hồi (Response Measure)</span><span class="lz-d">Tiêu chí Đạt/Trượt bằng con số + đơn vị cụ thể (0 dòng trùng, p95 &lt;= 250 ms, &lt;= 2 giờ tích hợp, 0 USD đốt quá trần) để máy test tự chấm được.</span></div>
</div>

<p>Nếu nhìn quen mắt, bạn sẽ thấy nó khớp hoàn hảo với mô hình <strong>Arrange – Act – Assert</strong> đã học ở <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1</a>: <em>Môi trường + Tạo tác</em> chính là <strong>Arrange (Chuẩn bị)</strong>, <em>Nguồn + Kích thích</em> là <strong>Act (Hành động)</strong>, còn <em>Phản hồi + Thước đo</em> chính là <strong>Assert (Khẳng định)</strong>. Tài liệu kiến trúc cũng phân biệt <strong>Kịch bản tổng quát (General Scenario)</strong> — khuôn mẫu dùng chung kiểu "một dịch vụ ngoài sập trong lúc vận hành bình thường" — với <strong>Kịch bản cụ thể (Concrete Scenario)</strong> đã điền đầy đủ API thật, con số tải thật và module thật của LabFlow AI để đưa thẳng vào tài liệu và CI.</p>

<table>
<thead>
<tr><th>Thành phần kịch bản</th><th>Câu hỏi tự soát</th><th>Cách viết yếu / sai</th><th>Cách viết cụ thể đạt chuẩn (LabFlow)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Nguồn (Source)</strong></td><td>Trong hay ngoài hệ thống? Người dùng, đối tác hay kẻ xấu?</td><td>"Người dùng"</td><td>"20 sinh viên cùng lúc" / "Cổng LLM ngoài #1"</td></tr>
<tr><td><strong>2. Kích thích (Stimulus)</strong></td><td>Request, lỗi, đòn tấn công hay thay đổi code cụ thể là gì?</td><td>"Tải cao" / "Bị lỗi"</td><td>"Trả về HTTP 401/403 hoặc quá 15 giây timeout mỗi cổng"</td></tr>
<tr><td><strong>3. Môi trường (Environment)</strong></td><td>Đang ở mức tải, phần cứng hay chế độ vận hành nào?</td><td><em>(Bỏ trống)</em></td><td>"15 phút cao điểm đăng ký cuối kỳ trên 1 VPS (6 GB RAM) có 30.000 dòng"</td></tr>
<tr><td><strong>4. Tạo tác (Artifact)</strong></td><td>Đúng module, kho dữ liệu, ranh giới hay pipeline nào chịu trận?</td><td>"Toàn bộ backend"</td><td>"Module Booking &amp; kho lưu lịch đặt" / "Cổng AI Gateway"</td></tr>
<tr><td><strong>5. Phản hồi (Response)</strong></td><td>Hành vi quan sát được mà hệ thống phải thực hiện?</td><td>"Xử lý mượt bằng Redis"</td><td>"Chuyển sang Cổng #2 ngay trong cùng request; tạm ngưng gửi lưu lượng vào Cổng #1 khi gặp 401/403 và tự quay lại khi cổng sống lại"</td></tr>
<tr><td><strong>6. Thước đo (Measure)</strong></td><td>Viết sao để một script test kết luận ĐẠT hay TRƯỢT?</td><td>"Nhanh, ít gián đoạn nhất"</td><td>"0% lỗi 5xx tới người dùng; &lt;= 1 lượt dò/30 giây khi lỗi 401/403; độ trễ chuyển mạch nội bộ &lt;= 5 ms sau khi phát hiện lỗi hoặc đang tạm ngưng"</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bỏ quên Môi trường (Environment) hoặc nhét tính từ mơ hồ vào Thước đo.</strong> Có hai lỗi khiến kịch bản chất lượng trở thành vô dụng. Thứ nhất, viết <em>"phản hồi nhanh"</em> hay <em>"gián đoạn tối thiểu"</em> thì không một bài test nào kiểm nổi. Thứ hai, bỏ trống ô <strong>Môi trường</strong> sẽ dẫn tới bắt nhầm bệnh ngay trong sản phẩm thật: trên <code>cuongthai.com</code>, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị kết luận oan là "model AI hỏng", cho tới khi kiểm tra lại mới phát hiện nó chỉ xảy ra do <strong>tải nền chạy chồng</strong> (có phép đo khác chạy cùng lúc) — chạy lại đúng yêu cầu đó lúc hệ thống vắng tải thì qua sạch. Không ghi rõ <em>Môi trường</em> ("có tải nền chạy chồng" vs "lúc vắng tải"), mọi phép đo và điều tra sự cố đều có thể sai hướng.</p></div>

<h3>2. Ba họ kịch bản bạn phải viết: Vận hành/Chịu lỗi, Bảo mật và Thay đổi (Change Scenarios)</h3>
<p>Người mới học rất dễ nghĩ kịch bản chất lượng chỉ dùng để đo tốc độ và uptime. Suy nghĩ đó để hở một lỗ hổng cực lớn: những cú sập tốn tiền nhất ngoài thực tế lại hay đến từ <strong>lúc sửa code</strong>, <strong>lúc deploy</strong> hoặc <strong>lúc bị kẻ xấu spam</strong>. Theo cấu trúc của <a href="https://arc42.org/" target="_blank" rel="noopener">arc42 Mục 10</a> (tách rõ <em>Usage Scenarios — Kịch bản sử dụng</em> và <em>Change Scenarios — Kịch bản thay đổi</em>) kết hợp danh mục của SEI, một bộ kịch bản đầy đủ phải phủ đủ <strong>ba họ</strong>:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kịch bản Vận hành &amp; Chịu lỗi (Operational &amp; Failure Scenarios)</div><div class="lz-nsub">Kiểm hành vi lúc chạy đỉnh tải (toàn vẹn dữ liệu, độ trễ đuôi) và lúc xảy ra sự cố (API ngoài quá giờ, lỗi xác thực 401, worker treo hết hạn lease, container chết). Đo bằng <code>ms</code>, <code>%</code>, số dòng trùng, số giây khôi phục.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kịch bản Bảo mật &amp; Chống lạm dụng (Security &amp; Abuse Scenarios)</div><div class="lz-nsub">Đặt kẻ xấu hoặc tài khoản bị lộ làm <em>Nguồn kích thích</em>: dò mật khẩu, mò IDOR, hay xả spam vào cổng AI (Denial of Wallet — đốt ví tiền). Đo bằng tỉ lệ chặn <code>429</code>/<code>403</code>, thời gian chặn trước khi chạm cổng ngoài, và <code>0 USD</code> đốt quá trần cứng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kịch bản Thay đổi &amp; Triển khai (Change &amp; Deployability Scenarios)</div><div class="lz-nsub">Đặt chính <em>lập trình viên</em> hoặc <em>quy trình phát hành</em> làm Nguồn: "thêm bộ đọc cảm biến IoT mới", "đổi cổng thanh toán", hay "deploy ảnh container mới". Đo bằng <strong>bán kính ảnh hưởng (blast radius)</strong> (0 tệp bị sửa ngoài module), <strong>số giờ công</strong> (&lt;= 2 giờ) và <strong>tỉ lệ vượt smoke-test sau deploy</strong> (100%, 0 lỗi 404/502).</div></div></div>
</div>

<p><strong>Nếu… thì sao?</strong> Thử hình dung nhóm đồ án SWP391/SEP490 của bạn viết năm kịch bản về tốc độ nhưng bỏ trắng <strong>Kịch bản Thay đổi (Change Scenario)</strong>. Sprint 2 chạy rất nhanh. Tới Sprint 6, giảng viên yêu cầu bổ sung thêm một loại cảm biến IoT thứ hai và luật phạt mượn thiết bị quá hạn. Vì từ đầu không ai đặt ra kịch bản <em>"thêm bộ đọc cảm biến chỉ sửa trong <code>iot/</code>, 0 tệp bị đụng ở module khác, mất &lt;= 2 giờ"</em>, bạn phụ trách IoT đã viết thẳng trường JSON của cảm biến vào controller Booking và entity chung. Một sửa đổi nhỏ phút chót làm vỡ PR của ba thành viên ngay sát ngày chấm đồ án.</p>

<p>Chính lịch sử vận hành thật của <code>cuongthai.com</code> cho thấy mỗi sự cố thực tế hay cơ chế bảo vệ đều có thể biến ngay thành một kịch bản 6 phần sắc bén để khoá chặt rủi ro không lặp lại:</p>

<div class="note-ct"><p><strong>Bốn cơ chế và sự cố thật trên <code>cuongthai.com</code> viết thành Kịch bản 6 phần:</strong></p>
<ul>
<li><strong>Đua deploy khi push (03/07/2026 &amp; 06/07/2026 — Kịch bản Triển khai):</strong> <em>Nguồn:</em> Hai lượt push liên tiếp lên nhánh <code>main</code>. <em>Kích thích:</em> Hai quy trình deploy tự động chạy chồng lúc cập nhật schema và tạo lại container backend (từng làm feed trả 500 vì schema đi sau ảnh mới, container backend chết <code>Exited (137)</code> + để lại container mồ côi). <em>Môi trường:</em> VPS đơn 6 GB RAM đang phục vụ thật. <em>Tạo tác:</em> Quy trình deploy &amp; vòng đời Docker Compose. <em>Phản hồi:</em> Bỏ deploy-khi-push; chỉ chạy một script deploy tay duy nhất theo trình tự cố định. <em>Thước đo:</em> 0 lượt deploy chạy song song, 0 container mồ côi, 0 lỗi 500 do lệch schema.</li>
<li><strong>Đẩy nhầm 26 commit chưa deploy (23/09/2026 — Kịch bản Toàn vẹn bản phát hành):</strong> <em>Nguồn:</em> Script deploy thực hiện bước push Git sau khi tráo container. <em>Kích thích:</em> Đẩy <code>HEAD</code> tại thời điểm đẩy thay vì đúng commit vừa deploy (từng làm 26 commit chưa deploy lọt lên GitHub). <em>Môi trường:</em> Máy dev đang có thêm commit mới trong lúc deploy. <em>Tạo tác:</em> Bước chốt commit của script deploy. <em>Phản hồi:</em> Chốt mã commit (SHA) ngay lúc bắt đầu và chỉ đẩy đúng SHA đó. <em>Thước đo:</em> 0 commit chưa deploy lọt lên remote (khớp 100% SHA giữa ảnh đang chạy và nhánh đã đẩy).</li>
<li><strong>Dự phòng &amp; cầu dao cổng LLM (Kịch bản Chịu lỗi):</strong> <em>Nguồn:</em> Cổng LLM ngoài #1. <em>Kích thích:</em> Gặp lỗi xác thực <code>401/403</code> hoặc lỗi/quá giờ kết nối. <em>Môi trường:</em> Người dùng đang hỏi AI trực tiếp. <em>Tạo tác:</em> Cổng AI Gateway duy nhất có chuỗi dự phòng (Cổng 1 → 2 → 3) và cầu dao (circuit breaker). <em>Phản hồi:</em> Chuyển sang Cổng 2 ngay trong cùng lượt để người dùng không thấy lỗi; gặp 401/403 thì cầu dao nghỉ cổng đó 10 phút, cứ 30 giây gửi một yêu cầu dò, cổng sống lại thì tự quay về. <em>Thước đo:</em> 0% lỗi lọt ra màn hình người dùng khi hỏng một cổng; tự hồi phục trong vòng tối đa 1 chu kỳ dò (<code>&lt;= 30 giây</code>) kể từ lúc cổng sống lại.</li>
<li><strong>Phát hiện Agent AI bị treo trong CT Work (Kịch bản Khôi phục):</strong> <em>Nguồn:</em> Agent AI đang nhận việc theo cơ chế "lease" (thuê việc có hạn). <em>Kích thích:</em> Agent đứng hình hoặc ngừng gửi tín hiệu nhịp tim (heartbeat) cho tới khi lease hết hạn. <em>Môi trường:</em> Vận hành nền bình thường của CT Work. <em>Tạo tác:</em> Bộ quét lease chạy định kỳ mỗi 60 giây. <em>Phản hồi:</em> Phát hiện lease đã hết hạn, tự gắn cờ <code>Blocked</code> cho đầu việc và báo người phụ trách. <em>Thước đo:</em> 100% đầu việc bị agent treo được cảnh báo trong <code>&lt;= 60 giây + thời gian một vòng quét</code> kể từ thời điểm lease hết hạn (tức <code>&lt;= thời hạn lease còn lại + 60 giây + thời gian một vòng quét</code> tính từ lần ngừng heartbeat; không để treo im lặng qua đêm).</li>
</ul></div>

<p><strong>Góc kẻ xấu — viết Kịch bản Bảo mật để chặn đòn đốt ví (Denial of Wallet):</strong> Giả sử một script xấu lấy được token đăng nhập của một sinh viên hoặc xoay nhiều IP để xả liên tục vào <code>POST /api/ai/ask</code> sát tuần thi. Nếu tài liệu chỉ ghi <em>"Cổng AI phải bảo mật"</em>, lập trình viên có thể chỉ gắn middleware kiểm tra JWT — nhưng JWT hợp lệ của một tài khoản bị lộ vẫn <strong>đốt sạch ngân sách API cả học kỳ</strong> chỉ trong mười phút! Khi viết mối đe doạ này thành <strong>Kịch bản Bảo mật 6 phần</strong> (<code>QAS-4</code> ở bảng dưới), kiến trúc bắt buộc phải có lớp chặn rõ ràng: giới hạn số <em>câu hỏi</em> theo phút/ngày/IP (đếm request câu hỏi, không đếm vòng gọi tool bên trong — đúng nguyên tắc của <code>cuongthai.com</code>), đặt trần tiền hai mức (mức mềm cắt việc nền, mức cứng cắt toàn bộ LLM), trả <code>429 Too Many Requests</code> trong <code>&lt;= 15 ms</code> trước khi chạm cổng ngoài, và chứng minh sinh viên bình thường vẫn nhận <code>200 OK</code>.</p>

<h3>3. Bộ mẫu dùng ngay: 6 Kịch bản thuộc tính chất lượng hoàn chỉnh cho LabFlow AI</h3>
<p>Nối tiếp trực tiếp Top 3 Đặc tính chủ đạo (<code>AC-1</code>–<code>AC-3</code>) và 3 Đặc tính nền (<code>AC-4</code>–<code>AC-6</code>) đã khoá trong <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">ADR-0008 (Bài 1.2)</a>, dưới đây là <strong>Bảng Kịch bản thuộc tính chất lượng đầy đủ</strong> của <strong>LabFlow AI</strong>. Bạn có thể chép nguyên cấu trúc 6 cột này vào tài liệu SRS đồ án SWP391/SEP490 hoặc Mục 10 của <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">tài liệu arc42</a>:</p>

<table>
<thead>
<tr><th>Mã &amp; Loại</th><th>Đặc tính (từ ADR-0008)</th><th>Nguồn &amp; Kích thích</th><th>Môi trường &amp; Tạo tác</th><th>Phản hồi quan sát được</th><th>Thước đo kiểm được</th></tr>
</thead>
<tbody>
<tr><td><strong>QAS-1</strong><br>Vận hành</td><td><strong>Toàn vẹn dữ liệu</strong><br>(AC-1 · Chủ đạo #1)</td><td><strong>Nguồn:</strong> 20 sinh viên cùng lúc.<br><strong>Kích thích:</strong> Gửi <code>POST /api/bookings</code> đặt phòng <code>LAB-301</code> ca <code>2026-12-10T08:00Z</code>.</td><td><strong>Môi trường:</strong> 15 phút cao điểm đăng ký cuối kỳ trên 1 VPS (6 GB RAM).<br><strong>Tạo tác:</strong> Module Booking &amp; kho lưu lịch đặt.</td><td>Chốt đúng một lượt đặt phòng và từ chối sạch sẽ toàn bộ lượt tranh chấp mà không sập hay lệch dữ liệu.</td><td>Đúng <code>1</code> HTTP <code>201</code>, <code>19</code> HTTP <code>409 Conflict</code>, và <code>0</code> dòng trùng <code>(room_code, slot_utc)</code>.</td></tr>
<tr><td><strong>QAS-2</strong><br>Chịu lỗi</td><td><strong>Chịu lỗi &amp; Sẵn sàng có trần chi phí</strong><br>(AC-2 · Chủ đạo #2)</td><td><strong>Nguồn:</strong> Cổng LLM ngoài #1.<br><strong>Kích thích:</strong> Trả về HTTP <code>401/403</code> hoặc không phản hồi sau <code>15 giây</code> timeout mỗi cổng (thấp hơn hẳn trần cắt 524 <code>~100–125 giây</code> của Cloudflare; chấm dài tách sang stream/chạy nền).</td><td><strong>Môi trường:</strong> Buổi tối nộp báo cáo (100 lượt chấm AI liên tiếp).<br><strong>Tạo tác:</strong> Cổng AI Gateway.</td><td>Chuyển sang Cổng dự phòng #2 ngay trong cùng request; khi gặp lỗi xác thực 401/403, tạm ngưng gửi lưu lượng vào Cổng #1 trong 10 phút kèm kiểm tra hồi phục định kỳ và tự quay lại khi cổng sống lại.</td><td><code>0%</code> lỗi <code>5xx</code> tới sinh viên; khi gặp sự cố 401/403, <code>&lt;= 1</code> lượt dò vào Cổng #1 mỗi cửa sổ 30 giây; độ trễ chuyển mạch nội bộ <code>&lt;= 5 ms</code> sau khi phát hiện lỗi hoặc cổng đang tạm ngưng.</td></tr>
<tr><td><strong>QAS-3</strong><br>Thay đổi</td><td><strong>Tính mô-đun &amp; Triển khai an toàn</strong><br>(AC-3 · Chủ đạo #3)</td><td><strong>Nguồn:</strong> Lập trình viên backend trong đội LabFlow.<br><strong>Kích thích:</strong> Thêm bộ đọc cảm biến IoT mới và deploy ảnh container lên VPS.</td><td><strong>Môi trường:</strong> Phát hành hằng tuần trong lúc Booking/Equipment đang có người dùng.<br><strong>Tạo tác:</strong> Module <code>iot/</code> &amp; quy trình triển khai bản phát hành.</td><td>Mọi sửa đổi gói gọn trong <code>iot/</code> (0 import nội bộ chéo module); chuyển sang bản mới an toàn hoặc tự dừng trước khi chuyển lưu lượng nếu kiểm tra sau dựng không đạt.</td><td><code>0</code> tệp bị sửa ngoài <code>iot/</code>, <code>&lt;= 2 giờ</code> tích hợp, <code>100%</code> route GET cốt lõi qua kiểm tra sau deploy (<code>0</code> HTTP 404/502).</td></tr>
<tr><td><strong>QAS-4</strong><br>Bảo mật</td><td><strong>Bảo mật &amp; Chống lạm dụng</strong><br>(AC-5 · Nền tảng)</td><td><strong>Nguồn:</strong> Token sinh viên bị lộ / script spam.<br><strong>Kích thích:</strong> Xả 40 câu hỏi/phút vào <code>POST /api/ai/ask</code> (vượt ngưỡng 10 câu/phút).</td><td><strong>Môi trường:</strong> Đỉnh nộp bài buổi tối cùng 15 sinh viên hợp lệ.<br><strong>Tạo tác:</strong> Biên tiếp nhận &amp; kiểm soát hạn mức của Cổng AI (<code>POST /api/ai/ask</code>).</td><td>Từ chối ngay các câu hỏi vượt ngưỡng trước khi gọi cổng LLM ngoài, giữ nguyên dịch vụ cho sinh viên hợp lệ.</td><td><code>100%</code> lượt vượt ngưỡng (<code>30/40</code>) trả HTTP <code>429</code> trong <code>&lt;= 15 ms</code>, <code>0 USD</code> đốt quá trần cứng, <code>15/15</code> sinh viên hợp lệ nhận <code>200</code>.</td></tr>
<tr><td><strong>QAS-5</strong><br>Vận hành</td><td><strong>Khả năng kiểm toán</strong><br>(AC-4 · Nền tảng)</td><td><strong>Nguồn:</strong> Giảng viên hoặc tài khoản quản trị bị chiếm.<br><strong>Kích thích:</strong> Sửa đè điểm AI hoặc huỷ phiếu mượn thiết bị đã duyệt.</td><td><strong>Môi trường:</strong> Vận hành học kỳ bình thường.<br><strong>Tạo tác:</strong> Module Chấm điểm/Thiết bị &amp; kho nhật ký kiểm toán.</td><td>Lưu nguyên tử cả thao tác thay đổi lẫn bản ghi kiểm toán không thể sửa xoá (<code>actorId</code>, giờ UTC, trước/sau, lý do).</td><td><code>100%</code> thao tác sửa điểm/huỷ mượn sinh đúng <code>1</code> bản ghi kiểm toán bất biến nguyên tử; <code>0</code> thao tác sửa/xoá âm thầm được phép.</td></tr>
<tr><td><strong>QAS-6</strong><br>Vận hành</td><td><strong>Hiệu năng (Độ trễ đuôi)</strong><br>(AC-6 · Nền tảng)</td><td><strong>Nguồn:</strong> 500 sinh viên truy cập đồng thời.<br><strong>Kích thích:</strong> Tra cứu phòng trống qua <code>GET /api/rooms/availability</code>.</td><td><strong>Môi trường:</strong> 15 phút cao điểm đăng ký với 30.000 dòng lịch đặt sẵn có.<br><strong>Tạo tác:</strong> API tra cứu phòng trống <code>GET /api/rooms/availability</code> &amp; kho lưu lịch đặt.</td><td>Trả danh sách phòng trống có phân trang đúng hạn mà không nghẽn hay lỗi.</td><td><code>p95 &lt;= 250 ms</code>, <code>p99 &lt;= 600 ms</code>, tỉ lệ lỗi <code>&lt;= 0.1%</code> (xem thêm <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5</a>).</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhồi công cụ cài đặt vào ô Phản hồi ("Dùng Redis Cluster / Kafka").</strong> Rất nhiều nhóm sinh viên viết trong tài liệu: <em>"Phản hồi: Cache danh sách phòng vào Redis và đẩy việc sang Kafka."</em> Viết vậy là trộn lẫn <strong>yêu cầu (cần đạt điều gì)</strong> với <strong>giải pháp kỹ thuật (dùng công cụ gì)</strong>. Nếu bạn khoá cứng "dùng Redis" ngay trong kịch bản, bạn tự bịt cửa bước so sánh đánh đổi ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Bài 1.4</a> — biết đâu chỉ một composite index PostgreSQL đã đạt <code>p95 &lt;= 250 ms</code> mà không phải gánh thêm RAM Redis trên VPS 6 GB! Hãy giữ ô <strong>Tạo tác</strong> và <strong>Phản hồi</strong> trung lập về giải pháp ("trả danh sách phòng trống có phân trang đúng hạn", "chuyển cổng dự phòng ngay trong cùng request") để các phương án thiết kế được thi đấu công bằng trên cùng một thước đo.</p></div>

<h3>4. Nối thẳng sang ATAM Chương 11: Cây tiện ích (Utility Tree) và nhãn (Importance, Difficulty)</h3>
<p>Nhiều bạn sẽ hỏi: <em>"Viết xong 6–15 kịch bản chất lượng rồi thì cất vào kho hay dùng để làm gì tiếp?"</em> Toàn bộ bộ kịch bản đó sẽ được đưa thẳng vào trung tâm của <strong>ATAM (Architecture Tradeoff Analysis Method — Phương pháp phân tích đánh đổi kiến trúc)</strong> của Viện SEI mà bạn sẽ học từng bước ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">Bài 11.1</a> và thực hành phiên rút gọn 2 giờ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-2-atam-rut-gon">Bài 11.2</a>.</p>

<p>Hãy liên tưởng tới <strong>bàn phân loại cấp cứu (triage) ở bệnh viện</strong>: bác sĩ không bao giờ ngồi khâu 20 vết xước nhẹ trước khi xử lý 2 ca vừa <em>nguy hiểm tính mạng</em> vừa <em>khó phẫu thuật</em>. Trong ATAM, đội dự án và các bên liên quan xếp toàn bộ kịch bản chất lượng vào một <strong>Cây tiện ích (Utility Tree)</strong> bốn tầng, rồi đóng lên mỗi kịch bản lá một cặp nhãn hai chiều <strong><code>(Tầm quan trọng nghiệp vụ, Độ khó kiến trúc)</code></strong> — tiếng Anh là <code>(Business Importance, Architectural Difficulty)</code> — với 3 mức <code>H</code> (Cao / High), <code>M</code> (Trung bình / Medium), <code>L</code> (Thấp / Low):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Gốc (Root)</span><span class="lz-v"><strong>Utility (Tiện ích tổng thể)</strong> — mức độ "tốt và đáng tin" của kiến trúc LabFlow AI đối với nhà trường và sinh viên.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Đặc tính chất lượng</span><span class="lz-v">Các đặc tính đã chốt từ <code>ADR-0008</code>: <em>Toàn vẹn dữ liệu</em>, <em>Chịu lỗi &amp; Chi phí</em>, <em>Tính mô-đun &amp; Triển khai</em>, <em>Bảo mật</em>, <em>Kiểm toán</em>, <em>Hiệu năng</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Tinh chỉnh con (Refinements)</span><span class="lz-v">Thu hẹp ngữ cảnh cụ thể: ví dụ dưới Chịu lỗi → <em>"Sập cổng LLM 401/403 &amp; quá giờ 15 giây"</em>; dưới Toàn vẹn dữ liệu → <em>"Tranh chấp đặt cùng ca phòng"</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Kịch bản lá (Scenario Leaves)</span><span class="lz-v">Đúng các kịch bản 6 phần của bạn kèm cặp nhãn <code>(Importance, Difficulty)</code>: <code>QAS-1 (H, H)</code>, <code>QAS-2 (H, H)</code>, <code>QAS-3 (H, M)</code>, <code>QAS-4 (H, M)</code>, <code>QAS-6 (M, M)</code>, <code>QAS-5 (M, L)</code>.</span></div>
</div>

<p>Vì sao phải đóng <em>hai</em> chữ cái thay vì một? Vì <strong>Tầm quan trọng nghiệp vụ</strong> (do PM/giảng viên chấm: "hỏng cái này có chết dự án không?") và <strong>Độ khó kiến trúc</strong> (do kiến trúc sư/tech lead chấm: "làm đạt cái này có rủi ro cấu trúc không?") thường lệch hẳn nhau:</p>
<ul>
<li><strong><code>(H, H)</code> — Nhóm 1 (Mổ xẻ ĐẦU TIÊN trong buổi ATAM):</strong> Vừa sống còn về nghiệp vụ vừa khó về cấu trúc (như <code>QAS-1</code> chống đặt trùng đồng thời, <code>QAS-2</code> chuyển mạch cổng LLM + cầu dao + trần chi phí). Ở Chương 11, buổi ATAM sẽ soi kỹ nhóm này trước tiên để lôi ra <strong>rủi ro (risks)</strong>, <strong>điểm nhạy (sensitivity points</strong> — quyết định tác động mạnh tới một đặc tính) và <strong>điểm đánh đổi (tradeoff points</strong> — quyết định làm tốt đặc tính này nhưng kéo tụt đặc tính khác).</li>
<li><strong><code>(H, M)</code> hoặc <code>(M, H)</code> — Nhóm 2 (Soát lượt 2 + Cổng kiểm CI):</strong> Quan trọng hoặc có độ phức tạp vừa (<code>QAS-3</code> cô lập module + smoke-test, <code>QAS-4</code> chặn spam AI). Xem sau Nhóm 1 và nối thẳng thành <strong>fitness function (hàm kiểm độ phù hợp kiến trúc)</strong> chạy tự động trong CI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>).</li>
<li><strong><code>(M, M)</code> / <code>(M, L)</code> / <code>(L, *)</code> — Nhóm 3 (Kiểm thử nền QA):</strong> Kỹ thuật đã quá rõ cách làm (ví dụ <code>QAS-5</code> chèn thêm 1 dòng audit trong cùng giao dịch SQL). <strong>Đừng</strong> đốt giờ họp ATAM quý giá vào các lá <code>(M, L)</code> — giao cho bộ test tích hợp thường quy là đủ.</li>
</ul>

<p>Bạn thấy mạch kiến thức xuyên suốt từ Chương 1 tới Chương 11 chưa: <strong>Bài 1.2</strong> lọc ra Top 3 đặc tính → <strong>Bài 1.3</strong> biến chúng thành kịch bản 6 phần kiểm được và gắn nhãn <code>(Importance, Difficulty)</code> → <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Bài 1.4</a> đặt các phương án kiến trúc lên bàn cân đánh đổi dựa vào chính bộ kịch bản này → <strong>Chương 11</strong> nạp nguyên Cây tiện ích hôm nay vào buổi ATAM và CI. Không một dòng nào bạn viết hôm nay bị bỏ phí.</p>

<h3>5. Chạy thử từng bước: kiểm kịch bản 6 phần, biến kịch bản thành test thật và dựng Cây tiện ích</h3>
<p>Cả bốn chương trình dưới đây đều chạy ngay trên máy bạn không cần <code>npm install</code> trên Node 22+ (chạy thẳng <code>.ts</code> mặc định từ Node <code>22.18</code> / <code>23.6+</code>; bản Node 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>; <code>node:sqlite</code> không cần cờ từ Node <code>22.13+</code>) và JDK 21.</p>

<h4>Demo 1 — Bộ kiểm kịch bản 6 phần SEI (bắt lỗi thiếu Môi trường, tính từ mơ hồ và lộ tên công cụ)</h4>
<p>Chạy bộ kiểm với hai kịch bản viết ẩu hay gặp trong SRS sinh viên (<code>BAD-1</code>, <code>BAD-2</code>) và sáu kịch bản chuẩn của LabFlow AI (<code>QAS-1</code>–<code>QAS-6</code>):</p>
<pre><code class="language-bash">node chay/swarch-1-3-kich-ban-chat-luong/01-scenario-linter.ts</code></pre>

<p>Đoạn mã cốt lõi trong <code>chay/swarch-1-3-kich-ban-chat-luong/01-scenario-linter.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Chặn tính từ mơ hồ (EN/VI), thước đo thiếu số + đơn vị, hoặc nhồi tên công cụ vào ô Phản hồi</span>
const VAGUE_WORDS = /(?&lt;![&#92;p{L}&#92;p{N}_])(fast|quickly|good|better|secure|reliable|stable|scalable|minimal|easily|nhanh|tot|tốt|an toan|an toàn|on dinh|ổn định|toi thieu|tối thiểu)(?![&#92;p{L}&#92;p{N}_])/iu;
const QUANTITATIVE_SIGNAL = /((?&lt;![&#92;p{L}&#92;p{N}_])&#92;d+(&#92;.&#92;d+)?%|(?&lt;![&#92;p{L}&#92;p{N}_])&#92;d+(&#92;.&#92;d+)?&#92;s*(ms|s|sec|min|hours?|days?|rows?|files?|req&#92;/min|USD|users?|requests?|steps?|HTTP&#92;s+&#92;d{3}|duplicate|giây|phút|giờ|ngày|dòng|tệp|lỗi|yêu cầu)(?![&#92;p{L}&#92;p{N}_])|==&#92;s*&#92;d+|&lt;=&#92;s*&#92;d+|&gt;=&#92;s*&#92;d+)/iu;

if (VAGUE_WORDS.test(s.measure)) {
  issues.push(&#96;Measure contains vague adjective ("&#36;{s.measure}")&#96;);
}
if (/&#92;b(use redis|use kafka|microservice|kubernetes)&#92;b/i.test(s.response)) {
  issues.push('Response leaks an implementation tool instead of observable system behavior');
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — kết quả logic xác định, máy bạn ra giống hệt):</p>
<div class="out">=== LabFlow Quality Attribute Scenario (6-Part SEI) Linter ===
[FAIL] BAD-1 (Usage) | Performance
       - Missing or too-short Environment
       - Measure contains vague adjective ("System responds fast and stays stable")
       - Measure lacks a concrete number + unit (e.g., &lt;= 250 ms, 0 rows, 100%)
[FAIL] BAD-2 (Failure) | Fault Tolerance
       - Measure contains vague adjective ("Minimal downtime for users")
       - Measure lacks a concrete number + unit (e.g., &lt;= 250 ms, 0 rows, 100%)
       - Response leaks an implementation tool instead of observable system behavior
[PASS] QAS-1 (Usage) | Data Integrity &amp; Consistency (AC-1 · Driving #1)
       Measure: Exactly 1 HTTP 201, 19 HTTP 409 Conflict, and 0 duplicate (room_code, slot_utc) rows
[PASS] QAS-2 (Failure) | Fault Tolerance &amp; Cost-Bounded Availability (AC-2 · Driving #2)
       Measure: 0% user-visible 5xx; on 401/403 outage, &lt;= 1 probe call to dead Gateway #1 per 30 s window; internal switching overhead &lt;= 5 ms once detected or isolated
[PASS] QAS-3 (Change) | Modularity &amp; Safe Deployability (AC-3 · Driving #3)
       Measure: 0 files modified outside iot/ module, &lt;= 2 hours integration effort, 100% core GET routes pass post-deploy check (0 HTTP 404/502)
[PASS] QAS-4 (Security) | Security &amp; Abuse Resistance (AC-5 · Baseline)
       Measure: 100% excess requests (30/40) return HTTP 429 in &lt;= 15 ms, 0 USD burned past hard cap, 15/15 legitimate requests return HTTP 200
[PASS] QAS-5 (Usage) | Auditability (AC-4 · Baseline)
       Measure: 100% grade/loan mutations record 1 immutable audit entry atomically; 0 silent modifications or deletions allowed
[PASS] QAS-6 (Usage) | Performance — Tail Latency (AC-6 · Baseline)
       Measure: p95 latency &lt;= 250 ms, p99 latency &lt;= 600 ms, error rate &lt;= 0.1%

Summary: 6 testable 6-part scenarios ACCEPTED | 2 vague/incomplete scenarios REJECTED</div>

<h4>Demo 2 — Biến <code>QAS-1</code>, <code>QAS-2</code> và <code>QAS-4</code> thành bộ test tự động chạy thật (<code>node:test</code> + <code>node:sqlite</code>)</h4>
<p>Kịch bản chỉ thật sự phát huy sức mạnh khi nó chạy thành test tự động. Hãy để ý ranh giới rõ ràng giữa yêu cầu và thiết kế ở đây: bảng ở Mục 3 giữ cả sáu kịch bản trung lập về giải pháp, còn sang mã nguồn dưới đây ta mới chọn <strong>chiến thuật kiến trúc</strong> cụ thể để thoả mãn từng kịch bản — (1) <code>GatewayCircuitBreaker</code> (nghỉ 10 phút + dò 30 giây khi gặp <code>401/403</code>, kèm chuyển mạch ngay trong cùng request khi quá timeout 15 giây mỗi cổng) cho <code>QAS-2</code> bằng đồng hồ mô phỏng xác định (xem <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Testing 2.2</a>), (2) <code>AiAbuseGuard</code> (giới hạn tốc độ + trần tiền cứng theo ngày) cho <code>QAS-4</code>, và (3) ràng buộc <code>UNIQUE(room_code, slot_utc)</code> thật trong <code>node:sqlite</code> cho <code>QAS-1</code> (tương tự cách Bài 1.4 sẽ đặt composite index PostgreSQL đấu với Redis cho <code>QAS-6</code>):</p>
<pre><code class="language-bash">node --no-warnings --test chay/swarch-1-3-kich-ban-chat-luong/02-fault-tolerance-scenario.test.ts</code></pre>

<p>Đoạn mã cốt lõi trong <code>chay/swarch-1-3-kich-ban-chat-luong/02-fault-tolerance-scenario.test.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Kiểm thử tự động QAS-2: 401/403 ngắt cầu dao 10 phút (dò 30 giây); timeout 15 giây (504) chuyển mạch ngay trong request</span>
test('QAS-2 (Fault Tolerance): 401/403 or 15s timeout on Gateway #1 fails over seamlessly; 401/403 trips 10-min breaker with 30s probe recovery', () =&gt; {
  const gw = new GatewayCircuitBreaker();
  let userErrors = 0;

  for (let i = 0; i &lt; 50; i++) {
    const res = gw.request(401, 200);
    if (res.status !== 200) userErrors++;
    gw.advanceClock(200);
  }
  assert.equal(userErrors, 0);
  assert.equal(gw.stats().primaryCalls, 1);

  gw.advanceClock(20_000); // Mốc 30 giây: gửi 1 lượt dò khi Cổng #1 vẫn trả 403
  assert.equal(gw.request(403, 200).servedBy, 'gateway-2');

  gw.advanceClock(30_000); // Nhịp dò 30 giây tiếp theo: Cổng #1 trả 200 -&gt; đóng cầu dao
  assert.equal(gw.request(200, 200).servedBy, 'gateway-1-recovered');
  assert.equal(gw.request(504, 200).servedBy, 'gateway-2'); // Timeout 15 giây mỗi cổng chuyển sang Cổng #2
});</code></pre>

<p>Output chạy thật một lần đo trên máy soạn (macOS arm64, Node v26.8.1 — thời gian chạy <code>duration_ms</code> trên máy bạn sẽ khác):</p>
<div class="out">[QAS-2 PASS] 50 failover reqs -&gt; 0 user errors | primaryCallsDuringOutage=1 | probes=2 | recovered=true | timeoutFailover=gateway-2
[QAS-4 PASS] Attacker: 10 allowed / 30 blocked (429) | Legit students: 15/15 HTTP 200 | DailySpend=$0.50
[QAS-1 PASS] 20 competing requests -&gt; 1 HTTP 201 | 19 HTTP 409 | DB rows=1
✔ QAS-2 (Fault Tolerance): 401/403 or 15s timeout on Gateway #1 fails over seamlessly; 401/403 trips 10-min breaker with 30s probe recovery (0.854583ms)
✔ QAS-4 (Security &amp; Abuse Resistance): 40-request spam burst is blocked at 10 req/min while 15 legitimate students succeed (0.203333ms)
✔ QAS-1 (Data Integrity): 20 competing bookings for LAB-301 at the same slot yield exactly 1 HTTP 201 and 19 HTTP 409 (0.618042ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 103.066584</div>

<p>Hãy để ý giá trị của ba dấu tick xanh kia: <strong>tài liệu kiến trúc</strong> và <strong>bộ test tự động</strong> bây giờ nói chung một bộ con số. Nếu sang Sprint 5 có đồng đội vô tình xoá cầu dao 401 hoặc bỏ nhầm ràng buộc <code>UNIQUE(room_code, slot_utc)</code>, CI báo đỏ ngay trong chưa đầy 100 mili-giây.</p>

<h4>Demo 3 — Sinh Cây tiện ích ATAM cho LabFlow AI và bắt lỗi lạm phát <code>(H, H)</code></h4>
<p>Chạy Demo 3 để in trọn Cây tiện ích 4 tầng của LabFlow AI, tự động chia 6 kịch bản vào 3 giỏ ưu tiên cho buổi ATAM Chương 11, và kiểm tra tỉ lệ <code>(H, H)</code> không vượt quá 50%:</p>
<pre><code class="language-bash">node chay/swarch-1-3-kich-ban-chat-luong/03-atam-utility-tree.ts</code></pre>

<p>Đoạn mã cốt lõi trong <code>chay/swarch-1-3-kich-ban-chat-luong/03-atam-utility-tree.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Phân nhóm các lá trong Cây tiện ích vào 3 giỏ hành động của buổi ATAM và cảnh báo lạm phát (H, H)</span>
function atamBucket(leaf: UtilityLeaf): string {
  if (leaf.businessImportance === 'H' &amp;&amp; leaf.archDifficulty === 'H') {
    return 'BUCKET 1 — ATAM Deep-Dive (Risks &amp; Tradeoff Points in Ch.11)';
  }
  if (leaf.businessImportance === 'H' || leaf.archDifficulty === 'H') {
    return 'BUCKET 2 — Secondary ATAM Review + Automated CI Fitness Gate';
  }
  return 'BUCKET 3 — Standard Baseline Test (Do not spend ATAM workshop hours)';
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — kết quả logic xác định):</p>
<div class="out">=== LabFlow AI — ATAM Utility Tree (Bridge to Chapter 11) ===
Utility (Root)
  +-- Data Integrity &amp; Consistency
        +-- Concurrent slot contention
              [QAS-1] (H, H) [DRIVING] -&gt; 20 simultaneous bookings on LAB-301 -&gt; exactly 1 HTTP 201, 19 HTTP 409, 0 duplicate rows
  +-- Fault Tolerance &amp; Cost-Bounded Availability
        +-- Upstream LLM 401/403 outage &amp; 15s timeout
              [QAS-2] (H, H) [DRIVING] -&gt; Gateway #1 returns 401/403 or 15s timeout -&gt; same-request failover to #2, 0% 5xx, &lt;= 1 probe/30s on 401/403
  +-- Modularity &amp; Safe Deployability
        +-- Isolated module change &amp; zero-404 swap
              [QAS-3] (H, M) [DRIVING] -&gt; Add IoT parser -&gt; 0 edits outside iot/, &lt;= 2h integration, 100% post-deploy smoke pass
  +-- Security &amp; Abuse Resistance
        +-- AI prompt spam burst
              [QAS-4] (H, M) [BASELINE] -&gt; 40 spam prompts/min -&gt; 30 blocked with 429 in &lt;= 15 ms, 0 USD past hard cap, legit users unaffected
  +-- Auditability
        +-- Grade &amp; loan override trail
              [QAS-5] (M, L) [BASELINE] -&gt; 100% grade/loan edits append immutable actor+UTC+before/after row in same transaction
  +-- Performance (Tail Latency)
        +-- Registration burst read query
              [QAS-6] (M, M) [BASELINE] -&gt; 500 concurrent students querying 30k bookings -&gt; p95 &lt;= 250 ms, p99 &lt;= 600 ms

=== ATAM Session Prioritization Queue ===
(H, H) QAS-1 | BUCKET 1 — ATAM Deep-Dive (Risks &amp; Tradeoff Points in Ch.11)
(H, H) QAS-2 | BUCKET 1 — ATAM Deep-Dive (Risks &amp; Tradeoff Points in Ch.11)
(H, M) QAS-3 | BUCKET 2 — Secondary ATAM Review + Automated CI Fitness Gate
(H, M) QAS-4 | BUCKET 2 — Secondary ATAM Review + Automated CI Fitness Gate
(M, M) QAS-6 | BUCKET 3 — Standard Baseline Test (Do not spend ATAM workshop hours)
(M, L) QAS-5 | BUCKET 3 — Standard Baseline Test (Do not spend ATAM workshop hours)

Sanity Check: (H, H) scenarios = 2/6 (33%)
HEALTHY: Focused (H, H) core ready for a 2-hour Lightweight ATAM in Chapter 11.</div>

<h4>Bên Spring Boot &amp; Java 21 (bộ kiểm chạy thật bằng JDK 21 + minh hoạ Resilience4j)</h4>
<p>Ở đội dùng Java 21 + Spring Boot, bạn mô hình hoá đúng 6 thành phần kịch bản bằng Java <code>record</code> và tự động kiểm độ đầy đủ lẫn phân luồng ATAM. Chạy thẳng Demo 4 bằng JDK 21:</p>
<pre><code class="language-bash">java chay/swarch-1-3-kich-ban-chat-luong/04-JavaQualityScenarioRunner.java</code></pre>

<p>Đoạn mã cốt lõi trong <code>chay/swarch-1-3-kich-ban-chat-luong/04-JavaQualityScenarioRunner.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Java 21 record mô hình hoá 6 phần kịch bản SEI + cặp nhãn ATAM (Importance, Difficulty)</span>
record QualityScenario(
        String id, String attribute, String source, String stimulus,
        String environment, String artifact, String response, String measure,
        Rating importance, Rating difficulty
) {}

static String atamAction(QualityScenario s) {
    if (s.importance() == Rating.H &amp;&amp; s.difficulty() == Rating.H) {
        return "DEEP_DIVE_FIRST (ATAM Ch.11 Risk &amp; Tradeoff Probe)";
    }
    if (s.importance() == Rating.H || s.difficulty() == Rating.H) {
        return "CI_FITNESS_GATE (Verify automatically on every PR)";
    }
    return "BASELINE_TEST (Standard QA suite)";
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">=== Java 21 Counterpart: 6-Part QAS Validation &amp; ATAM Triage ===
[QAS-1   ] Data Integrity   | (H,H) | VALID_6_PART_QAS -&gt; DEEP_DIVE_FIRST (ATAM Ch.11 Risk &amp; Tradeoff Probe)
[QAS-2   ] Fault Tolerance  | (H,H) | VALID_6_PART_QAS -&gt; DEEP_DIVE_FIRST (ATAM Ch.11 Risk &amp; Tradeoff Probe)
[QAS-3   ] Modularity       | (H,M) | VALID_6_PART_QAS -&gt; CI_FITNESS_GATE (Verify automatically on every PR)
[BAD-JAVA] Performance      | (M,M) | REJECTED: missing one or more of the 6 SEI scenario parts -&gt; FIX_SCENARIO_BEFORE_ATAM</div>

<p>Trong một dịch vụ Spring Boot hoàn chỉnh, đội backend thường kiểm chứng Kịch bản Chịu lỗi như <code>QAS-2</code> bằng <strong>Resilience4j</strong> (<code>@CircuitBreaker</code> kèm <code>fallbackMethod</code>) kết hợp test <strong>JUnit 5</strong> khẳng định 0 lỗi lọt ra người dùng khi Cổng #1 báo 401. <em>(Đoạn này không chạy trong bài — cần dự án Maven/Gradle Spring Boot có dependency Resilience4j; hành vi cầu dao và chuyển cổng dự phòng tương đương đã chạy thật ở Demo 2 phía trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot + Resilience4j CircuitBreaker cho kịch bản QAS-2 (không chạy độc lập ở đây)</span>
@Service
public class LabFlowAiGatewayService {
    private final LlmClient primaryClient;
    private final LlmClient fallbackClient;

    public LabFlowAiGatewayService(LlmClient primaryClient, LlmClient fallbackClient) {
        this.primaryClient = primaryClient;
        this.fallbackClient = fallbackClient;
    }

    @CircuitBreaker(name = "llmPrimary", fallbackMethod = "gradeViaFallback")
    public GradeResponse gradeReport(GradeRequest req) {
        return primaryClient.grade(req);
    }

    private GradeResponse gradeViaFallback(GradeRequest req, Throwable cause) {
        return fallbackClient.grade(req);
    }
}</code></pre>

<h3>6. Đánh đổi và mẫu ADR-0009 hoàn chỉnh cho LabFlow AI</h3>
<p>Chính việc viết kịch bản chất lượng 6 phần cũng có mặt được và cái giá phải trả:</p>
<ul>
<li><strong>Được gì:</strong> Chấm dứt hoàn toàn cảnh cãi nhau "em tưởng nhanh là dưới 2 giây", dịch thẳng thành bài test tự động trong CI (<code>node:test</code>, load test k6, JUnit 5), và có sẵn bộ lá <code>(H, H)</code> sắc nét cho buổi ATAM.</li>
<li><strong>Mất gì:</strong> Tốn thời gian ngồi hỏi kỹ các bên liên quan (PM, giảng viên, khách hàng) để chốt số tải, trần chi phí và giờ công thực tế thay vì nói chung chung; đồng thời phải cập nhật lại <em>Môi trường</em> và <em>Thước đo</em> khi quy mô đổi (ví dụ trường mở rộng từ 500 lên 2.000 sinh viên).</li>
<li><strong>Khi nào KHÔNG cần viết đủ 6 phần cho mọi yêu cầu:</strong> Script dùng một lần, hackathon 48 giờ, hay những màn hình rủi ro thấp <code>(L, L)</code> như đổi màu chân trang. Chỉ tập trung viết trọn 6 phần cho <strong>Top 3 Đặc tính chủ đạo</strong> và các chốt bảo vệ nền sống còn (gói gọn 5–10 kịch bản là đẹp nhất).</li>
</ul>

<p>Nối tiếp nhật ký quyết định của LabFlow AI sau <code>ADR-0008</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Bài 1.2</a>), đây là mẫu <strong>ADR-0009</strong> hoàn chỉnh bạn có thể chép thẳng vào repo đồ án để khoá bộ kịch bản và Cây tiện ích ATAM:</p>
<pre><code class="language-text"># ADR-0009: Áp dụng Kịch bản thuộc tính chất lượng 6 phần chuẩn SEI &amp; Cây tiện ích cho LabFlow AI

- Trạng thái (Status): Đã chấp thuận (Accepted · 2026-12-02)
- Người quyết định (Deciders): Nhóm đồ án LabFlow (Backend, Frontend, Tech Lead)
- Liên quan (Related): ADR-0008 (Top 3 Đặc tính chủ đạo), ATAM rút gọn Chương 11

## Bối cảnh (Context)
ADR-0008 đã chốt Top 3 Đặc tính chủ đạo và 3 ngưỡng nền, nhưng các chỉ số đo đứng lẻ
khi thiếu Nguồn, Kích thích, Môi trường và Tạo tác vẫn gây tranh cãi lúc review PR,
chạy kiểm thử tải và bảo vệ đồ án ("dưới mức tải nào?", "ngày thường hay lúc cổng ngoài sập?").

## Quyết định (Decision)
1. Biểu diễn mọi yêu cầu chất lượng Chủ đạo và Nền tảng thành Kịch bản thuộc tính chất lượng
   6 phần cụ thể của SEI, lưu trong Git (docs/architecture/quality-scenarios.md):
   - Nhóm 1 (H, H — Mổ xẻ sâu ATAM): QAS-1 (Toàn vẹn đặt phòng đồng thời),
     QAS-2 (Chuyển mạch khi cổng LLM lỗi 401/403 hoặc quá 15 giây timeout).
   - Nhóm 2 (H, M — Cổng kiểm CI Fitness Gate): QAS-3 (Cô lập module IoT &amp; deploy có smoke-test),
     QAS-4 (Chặn spam AI bằng 429 &amp; trần chi phí).
   - Nhóm 3 (M, M / M, L — Kiểm thử nền QA): QAS-5 (Nhật ký kiểm toán nguyên tử),
     QAS-6 (Tra cứu phòng trống p95 &lt;= 250 ms lúc cao điểm).
2. Áp dụng hai luật bắt buộc khi review PR:
   - Mọi ô Thước đo (Response Measure) BẮT BUỘC có con số + đơn vị kiểm được (cấm tính từ mơ hồ).
   - Mọi ô Tạo tác (Artifact) và Phản hồi (Response) PHẢI trung lập về giải pháp (không khoá cứng
     tên công cụ/nhà cung cấp hay cơ chế cài đặt sẵn).
3. Nối bài test tự động cho QAS-1, QAS-2, QAS-3 và QAS-4 vào CI trước mốc đóng băng tính năng (feature freeze).

## Phương án đã cân nhắc (Alternatives Considered)
- Phương án A (Ghi gạch đầu dòng tự do trên Word/Confluence): Loại — nhanh chóng lệch khỏi mã nguồn và không test tự động được.
- Phương án B (Viết trên 30 kịch bản phủ mọi màn hình nhỏ): Loại — gây lạm phát nhãn (H, H) và làm buổi review quá tải.

## Hệ quả (Consequences)
- Tích cực: Có vạch Đạt/Trượt rõ ràng cho bảng đánh đổi Bài 1.4, hàng rào CI tự động và buổi ATAM Chương 11.
- Tiêu cực: Cần khoảng 60 phút ban đầu làm việc với các bên liên quan để chốt đúng số liệu Môi trường và Thước đo.</code></pre>

<h3>7. Ở công ty làm thế nào</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giải mã RFP của khách hàng</span><span class="lz-d">Ở công ty outsourcing (như FPT Software), hồ sơ khách hàng hay ghi "sẵn sàng cao, thanh toán nhanh". Tech lead/Architect gửi lại bảng QAS 6 phần để chốt con số trước khi báo giá ngày công.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lưu kịch bản trong Git</span><span class="lz-d">Đặt <code>QAS-1</code>–<code>QAS-10</code> vào Mục 10 tài liệu <code>arc42</code> ngay cạnh mã nguồn và ADR để khi review PR hay RFC chỉ cần trích gọn mã <code>QAS-2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Biến lá thành cửa kiểm CI</span><span class="lz-d">Kịch bản chạy thật nối vào load test/test chịu lỗi và smoke-test sau deploy (xem <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS 13.4</a>); Kịch bản thay đổi nối vào test ranh giới module.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chặn lạm phát (H, H)</span><span class="lz-d">Khi PM đánh mọi dòng đều <code>(H, H)</code>, kiến trúc sư khoá cứng Nhóm 1 ở 2–3 kịch bản mỗi buổi review để thật sự đào sâu tìm rủi ro thay vì lướt hời hợt 20 dòng.</span></div>
</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / OJT] "BA viết trong tài liệu: 'Module đặt phòng phải nhanh và ổn định.' Em viết lại câu đó thế nào để dev và QA thật sự test được?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Em sẽ chuyển sang khung Kịch bản thuộc tính chất lượng 6 phần của SEI: <em>Nguồn</em> (500 sinh viên đồng thời), <em>Kích thích</em> (gọi <code>GET /api/rooms/availability</code>), <em>Môi trường</em> (15 phút cao điểm đăng ký cuối kỳ, bảng có 30.000 dòng trên 1 VPS), <em>Tạo tác</em> (API <code>GET /api/rooms/availability</code> &amp; kho lưu lịch đặt), <em>Phản hồi</em> (trả danh sách phòng trống có phân trang đúng hạn mà không nghẽn hay lỗi), và <em>Thước đo</em> (<code>p95 &lt;= 250 ms</code>, <code>p99 &lt;= 600 ms</code>, tỉ lệ lỗi <code>&lt;= 0.1%</code>). Khi đó cả backend lẫn QA đều dùng chung một vạch Đạt/Trượt rõ ràng."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Đã có con số <code>p95 &lt;= 250 ms</code> rồi thì cần gì phần <em>Môi trường</em>?" → Vì 250 ms trên máy dev có 10 dòng dữ liệu hoàn toàn khác 250 ms lúc 500 sinh viên bấm cùng lúc trên bảng 30.000 dòng hoặc lúc có job nền chạy chồng.</li>
  <li><em>Lỗi hay gặp:</em> Chỉ ném ra một con số ("dưới 200 ms") mà không nói số người dùng đồng thời, cỡ dữ liệu, hay đó là trung bình hay p95.</li>
  </ul>
</li>
<li><strong>[Fresher / 1–2 năm] "Khả năng bảo trì / thay đổi (Modifiability) đâu có độ trễ lúc chạy — làm sao viết kịch bản chất lượng kiểm được cho nó?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Ta dùng <strong>Kịch bản Thay đổi (Change Scenario)</strong>: <em>Nguồn</em> là một lập trình viên trong đội, <em>Kích thích</em> là một yêu cầu sửa đổi thực tế (ví dụ thêm bộ đọc cảm biến IoT mới trong LabFlow), <em>Môi trường</em> là đợt phát hành hằng tuần, <em>Tạo tác</em> là module <code>iot/</code>, <em>Phản hồi</em> là cài đặt và test xong không đụng sang Booking hay Equipment, và <em>Thước đo</em> là <code>0</code> tệp bị sửa ngoài <code>iot/</code> và tốn <code>&lt;= 2 giờ</code> tích hợp."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Làm sao kiểm tự động tiêu chí '0 tệp ngoài <code>iot/</code>'?" → Dùng bài test ranh giới module (fitness function) quét import bằng <code>node:test</code> bên Node hoặc ArchUnit bên Spring Boot; vi phạm là CI báo đỏ.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời "bảo trì chỉ đánh giá cảm tính theo Clean Code, không viết kịch bản được" — cho thấy chưa nắm họ Change Scenario.</li>
  </ul>
</li>
<li><strong>[1–2 năm] "Nhìn kịch bản này: 'Khi API thanh toán chậm, hệ thống dùng Redis và Kafka để gián đoạn ở mức tối thiểu.' Bạn thấy có những lỗi nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Có ba lỗi: (1) thiếu <em>Môi trường</em> (lúc bình thường hay giờ flash sale?); (2) ô <em>Phản hồi</em> làm lộ công cụ cài đặt ('Redis và Kafka') thay vì mô tả hành vi quan sát được ('đưa đơn vào hàng đợi xử lý bất đồng bộ và hiển thị trạng thái đang chờ'), vô tình loại sớm phương án đơn giản hơn; (3) ô <em>Thước đo</em> dùng chữ mơ hồ 'tối thiểu' thay vì con số cụ thể như <code>0%</code> mất đơn và thời gian phản hồi xuống cấp <code>&lt;= 300 ms</code>."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Tại sao ghi tên Redis hay Kafka vào kịch bản lại có hại?" → Kịch bản là <em>vạch đề bài</em> để các phương án kiến trúc thi đấu công bằng lúc phân tích đánh đổi và ATAM; nhét sẵn công cụ biến yêu cầu thành quyết định vô căn cứ.</li>
  <li><em>Lỗi hay gặp:</em> Sa đà bàn luận kỹ thuật Redis/Kafka tốt hay dở thay vì chỉ ra lỗi cấu trúc ngay trong câu kịch bản.</li>
  </ul>
</li>
<li><strong>[3+ năm / Senior] "Trước buổi review kiến trúc (ATAM) có 18 kịch bản nhưng chỉ họp được 2 tiếng. Bạn chọn kịch bản nào để soi trước, và xử lý sao khi bên kinh doanh chấm cả 18 câu là High?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Tôi gom cả 18 kịch bản vào <strong>Cây tiện ích ATAM (Utility Tree)</strong> và chấm theo hai trục độc lập: <strong>Tầm quan trọng nghiệp vụ</strong> (bên sản phẩm/kinh doanh chấm) và <strong>Độ khó kiến trúc</strong> (đội kỹ thuật chấm), mỗi trục mức <code>H / M / L</code>. Dù bên kinh doanh chấm 10 câu là <code>H</code>, chỉ 2–3 câu đồng thời là <code>H</code> về độ khó kiến trúc — tức nhóm <code>(H, H)</code> — mới được mổ xẻ sâu trước tiên, vì rủi ro và điểm đánh đổi nằm ở đó. Nếu nhóm <code>(H, H)</code> vẫn bị phình to, tôi ép xếp hạng so sánh từng cặp để chốt đúng top 3 cho buổi họp 2 tiếng."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Vậy các kịch bản <code>(H, L)</code> — nghiệp vụ rất quan trọng nhưng kiến trúc dễ làm — thì vứt đi sao?" → Không hề: chúng vẫn được làm và bảo vệ bằng test tự động/CI, chỉ là không tốn giờ họp hội đồng kiến trúc vì giải pháp đã rõ ràng, rủi ro thấp.</li>
  <li><em>Lỗi hay gặp:</em> Chỉ lọc theo mức quan trọng nghiệp vụ rồi đốt hết 2 tiếng họp kiến trúc vào các tính năng <code>(H, L)</code> dễ ợt, bỏ lọt rủi ro chết người ở nhóm <code>(H, H)</code>.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/swarch-1-3-kich-ban-chat-luong/01-scenario-linter.ts</code> và đọc kỹ lý do <code>BAD-1</code> và <code>BAD-2</code> bị loại. Tiếp theo, thêm một kịch bản mới <code>QAS-7</code> cho đề tài dự án cuối khoá của chính bạn (ví dụ một <em>Kịch bản Thay đổi</em> hoặc <em>Kịch bản Khôi phục</em> kiểu bộ quét lease 60 giây của CT Work): cố tình để ô <code>measure</code> là chữ mơ hồ trước để thấy máy báo <code>[FAIL]</code>, rồi sửa thành con số + đơn vị cụ thể (có thể dùng ký hiệu đơn vị chuẩn như <code>ms</code>, <code>s</code>, <code>hours</code>, <code>%</code>, <code>&lt;=</code> hoặc đơn vị tiếng Việt như <code>giây</code>, <code>phút</code>, <code>giờ</code>, <code>tệp</code>, <code>dòng</code>) và chạy lại cho tới khi thấy <code>7 testable 6-part scenarios ACCEPTED</code>.</li>
<li>Chạy <code>node --no-warnings --test chay/swarch-1-3-kich-ban-chat-luong/02-fault-tolerance-scenario.test.ts</code>. Sau đó mở tệp <code>02-fault-tolerance-scenario.test.ts</code> và cố tình phá cầu dao trong lớp <code>GatewayCircuitBreaker</code> (ví dụ comment dòng gán <code>this.cooldownUntilMs</code> khi gặp 401) — chạy lại test để thấy bài <code>QAS-2</code> lập tức báo đỏ vì <code>primaryCalls</code> vọt từ <code>1</code> lên <code>50</code>, rồi khôi phục lại cho xanh.</li>
<li>Chạy <code>node chay/swarch-1-3-kich-ban-chat-luong/03-atam-utility-tree.ts</code>. Thử đổi tạm <code>QAS-3</code> và <code>QAS-4</code> từ <code>(H, M)</code> lên <code>(H, H)</code> rồi chạy lại để quan sát cảnh báo <code>WARNING: Too many (H, H) scenarios — ATAM inflation detected!</code> — sau đó trả lại như cũ để giữ <code>(H, H)</code> gọn ở <code>2/6 (33%)</code>.</li>
<li><em>(Tuỳ chọn Java 21)</em> Chạy <code>java chay/swarch-1-3-kich-ban-chat-luong/04-JavaQualityScenarioRunner.java</code> rồi sửa <code>BAD-JAVA</code> bằng cách bổ sung <code>environment</code> và <code>measure</code> có số + đơn vị để cả 4 kịch bản Java cùng in <code>VALID_6_PART_QAS</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-scenario-linter.ts</code> chấp nhận gọn kịch bản <code>QAS-7</code> bạn tự thêm, <code>02-fault-tolerance-scenario.test.ts</code> bắt được lỗi cầu dao bạn cố tình gài và quay lại <code>pass 3 / fail 0</code> sau khi khôi phục, đồng thời <code>03-atam-utility-tree.ts</code> kích hoạt và tắt cảnh báo lạm phát <code>(H, H)</code> đúng như dự đoán.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quality Attribute Scenario — QAS (Kịch bản thuộc tính chất lượng)</span><span class="v">Bản đặc tả 6 phần kiểm được (Nguồn, Kích thích, Môi trường, Tạo tác, Phản hồi, Thước đo) biến đặc tính "-ility" mơ hồ thành vạch Đạt/Trượt rõ ràng.</span></div>
<div class="kv"><span class="k">Source &amp; Stimulus (Nguồn kích thích &amp; Kích thích)</span><span class="v">Tác nhân phát sinh sự kiện (người dùng, cổng ngoài, lập trình viên, kẻ xấu) và tác động cụ thể ập tới hệ thống (đỉnh tải, lỗi 401, PR sửa code, đợt spam).</span></div>
<div class="kv"><span class="k">Environment (Môi trường)</span><span class="v">Trạng thái vận hành ngay lúc kích thích xảy ra (cao điểm 15 phút, lúc đang deploy, lúc có tải nền chạy chồng) — thiếu phần này sẽ đo sai và chẩn đoán nhầm.</span></div>
<div class="kv"><span class="k">Artifact (Tạo tác)</span><span class="v">Đúng bộ phận hệ thống chịu tác động (một module, kho lưu lịch đặt, cổng AI Gateway, hay quy trình deploy).</span></div>
<div class="kv"><span class="k">Response &amp; Response Measure (Phản hồi &amp; Thước đo phản hồi)</span><span class="v">Hành vi quan sát được (không lộ tên công cụ cài đặt) đi kèm tiêu chí số học Đạt/Trượt (ms, %, 0 dòng trùng, giờ công).</span></div>
<div class="kv"><span class="k">General vs. Concrete Scenario (Kịch bản tổng quát vs. cụ thể)</span><span class="v">Bản tổng quát là khuôn mẫu dùng chung trong sách; bản cụ thể đã điền API, cỡ dữ liệu, module và ngưỡng số thật của dự án.</span></div>
<div class="kv"><span class="k">Change Scenario (Kịch bản thay đổi)</span><span class="v">Kịch bản kiểm khả năng bảo trì/mở rộng có Nguồn là lập trình viên thêm/sửa tính năng, đo bằng bán kính ảnh hưởng (số tệp sửa ngoài module) và số giờ tích hợp.</span></div>
<div class="kv"><span class="k">ATAM Utility Tree &amp; (H, H) (Cây tiện ích ATAM)</span><span class="v">Cây 4 tầng gom các kịch bản cụ thể kèm cặp nhãn (Tầm quan trọng nghiệp vụ, Độ khó kiến trúc) để buổi ATAM Chương 11 tập trung mổ xẻ trước các lá (H, H).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đặc tính kiến trúc mà không có kịch bản chỉ là lời hứa suông; <strong>Kịch bản thuộc tính chất lượng 6 phần chuẩn SEI</strong> (<em>Nguồn → Kích thích → Môi trường → Tạo tác → Phản hồi → Thước đo</em>) biến mọi mục tiêu chất lượng thành "chuẩn IP68" mà mã và test tự kiểm được.</li>
<li>Tuyệt đối không bỏ trống <strong>Môi trường</strong> (bài học thật từ lỗi stream chạy chồng trên <code>cuongthai.com</code>) và không nhồi tên công cụ ("dùng Redis/Kafka") vào ô <strong>Phản hồi</strong> — chỉ mô tả hành vi quan sát được cùng ngưỡng số để các phương án thiết kế thi đấu công bằng.</li>
<li>Phủ đủ <strong>ba họ kịch bản</strong>: <em>Vận hành/Chịu lỗi</em> (tranh chấp, chuyển mạch dự phòng, khôi phục lease), <em>Bảo mật/Chống lạm dụng</em> (giới hạn tốc độ, trần chi phí cứng), và <em>Thay đổi/Triển khai</em> (bán kính ảnh hưởng, giờ công, smoke-test sau deploy).</li>
<li>Kịch bản phải sống trong mã nguồn chứ không nằm im trong file Word: Demo 2 đã biến <code>QAS-1</code>, <code>QAS-2</code>, <code>QAS-4</code> thành test tự động bằng <code>node:test</code> + <code>node:sqlite</code>, song song bản Java 21 / Resilience4j cho đội Spring Boot.</li>
<li>Xếp bộ kịch bản vào <strong>Cây tiện ích ATAM</strong> với cặp nhãn <code>(Tầm quan trọng nghiệp vụ, Độ khó kiến trúc)</code> và chặn lạm phát <code>(H, H)</code> để buổi <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-1-atam">ATAM Chương 11</a> đánh trúng rủi ro thật.</li>
<li>Bước tiếp theo: ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Bài 1.4 — Mọi thứ đều là đánh đổi</a>, ta đặt các phương án kiến trúc đối đầu trực tiếp trên chính bộ kịch bản <code>QAS-1</code>–<code>QAS-6</code> hôm nay để cân nhắc hệ quả và chi phí sửa về sau (xem thêm <a href="/roadmap/software-architect">Lộ trình Software Architect</a> và <a href="/roadmap/backend">Lộ trình Backend</a>).</li>
</ul>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 — Quality Requirements (Mục 10: Cây chất lượng &amp; Kịch bản)</span><span class="lc-sub">Mẫu tài liệu kiến trúc chính thức hướng dẫn tổ chức Kịch bản sử dụng (Usage), Kịch bản thay đổi (Change) và Cây chất lượng ngay cạnh mã nguồn.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F — Kịch bản chất lượng &amp; Đánh giá kiến trúc</span><span class="lc-sub">Tổ chức khung chương trình chính thức về xây dựng kịch bản chất lượng cụ thể, cây tiện ích và đánh giá kiến trúc kiểu ATAM.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Mẫu Chịu lỗi &amp; Circuit Breaker</span><span class="lc-sub">Tài liệu mẫu chính thức về Circuit Breaker, Rate Limiting và Throttling dùng để đáp ứng các kịch bản chịu lỗi và chống lạm dụng.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Trang cộng đồng chính thức về ADR giúp gắn chặt bộ kịch bản chất lượng đo được với từng quyết định kiến trúc như ADR-0009.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tài liệu chuẩn cho node:test và node:sqlite dùng để biến kịch bản chất lượng của LabFlow thành bài test tự động không cần cài gói ngoài.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn chuẩn về ràng buộc UNIQUE, giao dịch và chỉ mục giúp thực thi các kịch bản Toàn vẹn dữ liệu và Độ trễ đuôi.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Everything is a trade-off: reasoning with options and consequences|||1.4 — Mọi thứ đều là đánh đổi: lập luận bằng phương án và hệ quả",
      slug: "swarch-1-4-danh-doi",
      type: "LESSON",
      isFreePreview: true,
      description: "Tư duy 'không có tốt nhất, chỉ có ít tệ nhất' trong kiến trúc phần mềm: lập bảng phương án & hệ quả gắn với QAS của LabFlow AI, tránh bẫy chấm điểm trọng số, đo thật đánh đổi Index vs Cache trên node:sqlite và quản trị chi phí thay đổi về sau bằng Cửa một chiều / Cửa hai chiều và ADR-0010.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Architectural Trade-off Reasoning</span>
<h2>There is no "best" architecture — only the least worst combination of consequences you can live with</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>, you turned LabFlow AI’s quality goals into six testable scenarios (<code>QAS-1</code>–<code>QAS-6</code>) while intentionally keeping them solution-neutral. Now comes the core craft of software architecture: choosing <em>how</em> to satisfy those scenarios when every single option gives you something valuable and takes something else away. This lesson teaches you to abandon "best practice" myths in favor of the <strong>least worst</strong> choice, build honest <strong>Options &amp; Consequences Tables</strong> (without falling for fake weighted-score theater), measure a real <strong>Composite Index vs. Cache-Aside</strong> trade-off in <code>node:sqlite</code>, manage the <strong>future cost of change</strong> via One-Way vs. Two-Way Doors and architectural seams, and lock LabFlow’s decision in <strong>ADR-0010</strong>.</p>

<div class="callout ok"><p>↪ Already covered on the platform: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">SWD392 3.2 — Quality attributes &amp; trade-offs</a> introduced the core fact that quality attributes conflict (such as encryption vs. speed or redundancy vs. cost), and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Team Project 5.1 — Choosing an architecture with reasoning</a> compared monolith and microservices at a project overview level. We will <strong>not</strong> repeat those introductory examples here — instead, this lesson goes deep into <strong>structured trade-off reasoning</strong>: separating real trade-offs from bad engineering, evaluating three concrete options against LabFlow’s <code>QAS-1</code>–<code>QAS-6</code>, exposing weighted-matrix manipulation, benchmarking consistency vs. latency live in Node.js, and engineering cheap reversibility into your code.</p></div>

<h3>1. No "best" architecture — only the "least worst" for your exact context</h3>
<p>Think about choosing daily transport in Hanoi or Ho Chi Minh City to commute four kilometers from your rented room to FPT University. Ask ten people <em>"What is the best vehicle?"</em> and watch a pointless argument erupt. A 125cc scooter weaves through narrow rush-hour alleys, parks for a few thousand dong, and sips fuel — yet you get soaked in tropical rain and cannot carry five teammates. A 7-seat SUV keeps everyone dry and comfortable — yet it crawls in gridlock, cannot enter your alley, and eats parking and fuel costs. A metro pass is predictable and cheap — yet only works if a station sits near your dorm and campus. Calling the 7-seat SUV "the best vehicle" regardless of alley width, budget, and trip length is absurd. In real life, you never pick the "best" vehicle; you pick the <strong>least worst combination of trade-offs</strong> for your exact route and wallet.</p>

<p>Software architecture works the exact same way. Mark Richards and Neal Ford (<em>Fundamentals of Software Architecture</em>, 2020) formalize this as the <strong>First Law of Software Architecture</strong>: <em>"Everything in software architecture is a trade-off"</em> — followed immediately by <strong>Corollary 1</strong>: if you think you found an architectural choice with zero downsides, you simply have not discovered the downside yet — and paired with the <strong>Second Law</strong>: <em>"Why is more important than how."</em> Building on those laws, <em>Software Architecture: The Hard Parts</em> (Ford, Richards, Sadalage &amp; Dehghani, 2021) rejects universal "best practices" altogether: an architect’s job is to surface every option’s hidden cost and select the <strong>least worst</strong> combination for your team size, budget, hardware, and top quality scenarios.</p>

<p>To analyze trade-offs methodically instead of debating opinions on Slack, apply the three-step <strong>Modern Trade-off Analysis</strong> framework from <em>The Hard Parts</em> (2021):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Find what is coupled</span><span class="lz-d">Identify which parts of the system interact around your decision — e.g., LabFlow’s read API (<code>GET /api/rooms/availability</code>), write path (<code>POST /api/bookings</code>), PostgreSQL on the 6 GB VPS, and an optional cache or queue.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Analyze how they couple</span><span class="lz-d">Trace runtime dependencies (synchronous wait, shared DB CPU, cache invalidation timing) and design-time dependencies (shared schemas, code imports, deploy pipelines).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Assess impact on QAS</span><span class="lz-d">Test each candidate option directly against your concrete scenarios (<code>QAS-1</code>–<code>QAS-6</code>), failure modes, team capacity, and cost to reverse later — then choose the least worst option.</span></div>
</div>

<p>Before comparing options, learn one critical filter that immediately upgrades your engineering judgment: <strong>not every bad outcome is a "trade-off."</strong> Juniors often defend sloppy engineering by shrugging <em>"well, everything is a trade-off!"</em> Distinguish three very different situations:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Genuine Trade-off (Pareto Frontier)</div><div class="lz-nsub">You sit on the <em>Pareto frontier</em> (the optimal boundary where you cannot improve one quality without worsening another — distinct from the 80/20 Pareto rule). Under current constraints, reading directly from indexed PostgreSQL guarantees <code>0</code> stale slots (<code>QAS-1</code>) but consumes DB CPU on every read; caching in Redis cuts DB CPU but introduces invalidation bugs, stale windows, and extra RAM on a 6 GB VPS.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Disguised Bad Engineering (Strict Dominance)</div><div class="lz-nsub">One option is <em>strictly dominated</em> (worse on key criteria with no meaningful gain elsewhere): forgetting a composite index on <code>(room_code, slot_utc)</code> so a 30,000-row query does a full table scan, or concatenating raw SQL strings (SQL injection), is <strong>not</strong> a trade-off — fixing it improves latency/security with virtually zero downside. Never dignify neglect as an "architectural choice."</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Context-Dependent Inversion</div><div class="lz-nsub">The exact same choice can be optimal in Context X and disastrous in Context Y. Building Docker images on a 12-core home machine is smart for a solo dev on a 6 GB VPS (<code>cuongthai.com</code>), whereas a 40-engineer enterprise team needs a shared CI runner for reproducibility and auditability.</div></div></div>
</div>

<h3>2. Reasoning with an Options &amp; Consequences Table (and avoiding weighted-score theater)</h3>
<p>In <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>, we left a cliffhanger on <code>QAS-6</code>: <em>500 concurrent students querying <code>GET /api/rooms/availability</code> across 30,000 booking rows on a single 6 GB VPS must stay at <code>p95 &lt;= 250 ms</code> and <code>p99 &lt;= 600 ms</code>, without undermining <code>QAS-1</code> (zero double-booking integrity) or <code>QAS-3</code> (modularity and safe deployability).</em></p>

<p>How do weak teams decide? Someone shouts <em>"Let’s add Redis — Redis is fast!"</em> and everyone nods. How does an architect decide? You put <strong>at least three genuine options</strong> on the table (never just two, and never fake strawmen) and compare them across concrete scenarios, failure modes, and future reversal cost in an <strong>Options &amp; Consequences Table</strong>:</p>

<table>
<thead>
<tr><th>Evaluation Axis</th><th>Option A · Indexed PostgreSQL (behind Reader Port) + HTTP ETag</th><th>Option B · Redis Cache-Aside (30s TTL) + Write Invalidation</th><th>Option C · Async CQRS Read Projection via Event Queue</th></tr>
</thead>
<tbody>
<tr><td><strong>How it works</strong></td><td>B-tree composite index on <code>(room_code, slot_utc)</code> behind <code>RoomAvailabilityPort</code> (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1</a>), paired with <code>ETag</code> + <code>If-None-Match</code> revalidation (<code>Cache-Control: no-cache</code> returning <code>304 Not Modified</code>) at the HTTP edge to cut JSON bandwidth while still verifying fresh state via PostgreSQL (see <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a>).</td><td>Read checks Redis first; misses query PostgreSQL and cache for 30 s; booking write invalidates key (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a>).</td><td>Booking writes emit domain events to a queue; a worker updates a dedicated denormalized read table (preview of <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>).</td></tr>
<tr><td><strong><code>QAS-1</code> Integrity &amp; Freshness</strong></td><td><strong>Strong pass:</strong> <code>0</code> stale slot reads; every student sees committed availability immediately.</td><td><strong>Risk window:</strong> if invalidation fails or lags during a burst, students see already-booked rooms as "FREE" for up to 30 s → wave of <code>409 Conflict</code> retries.</td><td><strong>Eventual lag:</strong> read table always trails writes by milliseconds to seconds; if worker stalls, schedule freezes silently.</td></tr>
<tr><td><strong><code>QAS-6</code> Peak Read Speed</strong></td><td><strong>Pass:</strong> indexed B-tree lookup on 30,000 rows finishes in sub-millisecond DB time (verified in Demo 2), comfortably under <code>p95 &lt;= 250 ms</code>.</td><td><strong>Pass (fastest hit):</strong> sub-millisecond in-memory hits reduce PostgreSQL CPU during read bursts.</td><td><strong>Pass (isolated):</strong> reads never touch the write table, scaling independently at multi-campus volume.</td></tr>
<tr><td><strong>1 VPS (6 GB RAM) &amp; 4-Student Ops</strong></td><td><strong>Lowest cost:</strong> zero new caching logic, minimal RAM footprint, trivial debugging during SWP391/SEP490.</td><td><strong>Medium cost:</strong> extra invalidation paths, TTL tuning, memory eviction monitoring on a shared 6 GB VPS.</td><td><strong>Highest cost:</strong> queue broker, worker process, dead-letter handling, projection replay — heavy overhead for 4 students.</td></tr>
<tr><td><strong>Primary Failure Mode</strong></td><td>DB CPU saturates if concurrent readers grow 10x beyond 500 students while writes spike simultaneously.</td><td>Cache stampede on TTL expiry; cache-busting attack floods RAM &amp; DB; subtle invalidation race leaves phantom slots.</td><td>Worker crash or poison message silently serves stale room availability with no immediate HTTP 500.</td></tr>
<tr><td><strong>Cost to Change Later</strong></td><td><strong>Two-Way Door (Low):</strong> hiding the query behind <code>RoomAvailabilityPort</code> lets you wrap Redis later with 0 controller edits.</td><td><strong>Moderate:</strong> removing cache once callers assume sub-ms latency or cache side-effects requires careful load re-testing.</td><td><strong>One-Way Door (High):</strong> unwinding async projections, queue topics, and eventual-consistency UI states takes weeks.</td></tr>
</tbody>
</table>

<p>Read that table row by row. Notice what happened the moment we wrote down <strong>failure modes</strong> and <strong>cost to change later</strong>: Option C is immediately disqualified for a 4-student single-VPS capstone, and Option B forces us to pay stale-read and invalidation complexity today to solve a DB CPU bottleneck that <strong>does not exist yet</strong> at 30,000 rows and 500 students! Meanwhile, <strong>Option A</strong> passes every single hard scenario today <em>and</em> keeps the door wide open to adopt Option B tomorrow if real traffic ever demands it. Option A is not "perfect" — its downside is clearly written in the table (all reads hit PostgreSQL) — it is simply the <strong>least worst</strong> choice for LabFlow right now.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Strawman Options and Weighted-Score Theater.</strong> Two subtle tricks ruin trade-off tables in real meetings. First, <strong>strawman options</strong>: listing your favorite tech alongside two absurdly weak alternatives ("Option A: No database at all, save bookings in a text file; Option B: Kubernetes + Kafka + 8 Microservices") so your favorite wins by default. Every option in your table must be something a sane senior engineer would seriously consider. Second, <strong>weighted-score theater</strong>: assigning made-up 1–5 scores and arbitrary weights ("Speed = 5, Resume Hype = 5, Simplicity = 0") and declaring "Option C won 52 to 35, it’s mathematical!" Demo 1 below proves that tweaking arbitrary weights flips the exact same three options completely upside down (A→B→C becomes C→B→A). Use numbers for <em>hard QAS thresholds and real measurements</em>, not to disguise gut bias as math.</p></div>

<p>Real-world production decisions on <code>cuongthai.com</code> illustrate the exact same "least worst for our constraints" discipline — every choice below has a visible price tag that the owner deliberately accepted:</p>

<div class="note-ct"><p><strong>Four real architectural trade-offs running on <code>cuongthai.com</code> today:</strong></p>
<ul>
<li><strong>Build Docker images on a home machine (12 cores / 31 GB RAM) → push → VPS pulls &amp; swaps</strong> vs. building directly on the 6 GB VPS: <em>Gained</em> zero OOM kills (<code>exit 137</code>) during parallel builds and stopped build cache (which previously ballooned to <code>7.6 GB</code>) from starving PostgreSQL’s disk. <em>Paid</em> dependency on the home machine and uplink bandwidth plus a manual release script.</li>
<li><strong>Single AI Gateway routing models by TASK via environment variables + background AI jobs OFF by default</strong> vs. one flagship model everywhere or per-module hardcoded SDKs: <em>Gained</em> fast model swaps without code edits, cheap models for background/machine-read work vs. stronger models for user-facing prose, and zero surprise morning bills from a forgotten flag. <em>Paid</em> ongoing routing-table maintenance and per-workflow benchmarking (because retail single-turn token prices do not predict agent tool-loop costs, and hidden reasoning tokens or models ignoring <code>max_tokens</code> can break naive budgets).</li>
<li><strong>One serialized manual deploy script</strong> vs. auto-deploy on every <code>git push main</code>: <em>Gained</em> complete elimination of the 03/07/2026 &amp; 06/07/2026 concurrent deploy races (schema-behind-image 500s, <code>Exited (137)</code>, orphan containers). <em>Paid</em> giving up hands-free push-to-deploy convenience until traffic/team size justifies a proper locked CD queue.</li>
<li><strong>Extract plain text from PDFs on the backend before calling the LLM</strong> (because gateway models do not accept native PDF files): <em>Gained</em> universal compatibility across all fallback models on the gateway. <em>Paid</em> loss of original PDF visual layout, tables, and embedded images.</li>
</ul></div>

<p><strong>Attacker / abuse angle — when an unexamined trade-off opens a security hole:</strong> Suppose a team picks Option B (Redis Cache-Aside) without writing down its failure modes. Two real attacks immediately target the blind side of caching:</p>
<ol>
<li><strong>Cache-Busting Denial of Service:</strong> If the cache key naively includes raw query parameters (e.g., <code>req.originalUrl</code>), an attacker fires <code>GET /api/rooms/availability?room=LAB-301&amp;bust=1</code>, <code>?bust=2</code>, <code>?bust=3</code>… Every single request misses Redis (<code>0%</code> hit rate), slams PostgreSQL anyway, <em>and</em> fills precious RAM on your 6 GB VPS with thousands of throwaway cache entries (measured live in Demo 2!).</li>
<li><strong>TOCTOU (Time-of-Check to Time-of-Use) Booking Race:</strong> If a junior developer checks room availability from a stale Redis cache before inserting — and forgot the database-level <code>UNIQUE(room_code, slot_utc)</code> constraint — an attacker sending two parallel <code>POST /api/bookings</code> requests reads "AVAILABLE" twice and corrupts the schedule.</li>
</ol>
<p><strong>Defense:</strong> Always enforce invariants at the authoritative database layer (<code>QAS-1</code>), canonicalize/allowlist cache keys strictly when you do introduce caching, and — best of all — do not add a cache layer before measurements prove PostgreSQL actually needs one.</p>

<h3>3. Cost of change over time: One-Way Doors, Two-Way Doors, and the Last Responsible Moment</h3>
<p>Two options can both pass today’s <code>QAS-1</code>–<code>QAS-6</code>, yet differ radically in one dimension beginners rarely model: <strong>how expensive is it to admit we were wrong six months from now?</strong></p>

<p>In engineering organizations, decisions are commonly sorted into <strong>Two-Way Doors</strong> (reversible choices you can walk through, observe, and walk back out cheaply — like swapping a private implementation behind a clean interface or changing a model routing env var) and <strong>One-Way Doors</strong> (irreversible or brutally expensive choices — like splitting a monolith into six networked services with separate databases, publishing a public v1 REST schema to external clients, or locking into a non-standard primary key format across forty tables). The further a decision radiates outward, the steeper its <strong>Cost of Change Curve</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Horizon 1 · Whiteboard &amp; ADR</span><span class="lz-v"><strong>Minutes to hours.</strong> Erasing a box on a C4 diagram or revising a Draft ADR costs almost nothing — this is why structured trade-off analysis happens <em>before</em> scaffolding repos.</span></div>
<div class="lz-layer"><span class="lz-k">Horizon 2 · Private Module Internals</span><span class="lz-v"><strong>Hours to 1–2 days (Two-Way Door).</strong> Swapping an algorithm, validation library, or <code>SqlIndexedAvailabilityAdapter</code> → <code>CachedAvailabilityAdapter</code> behind an internal Port touches zero callers.</span></div>
<div class="lz-layer"><span class="lz-k">Horizon 3 · Cross-Module &amp; Public API</span><span class="lz-v"><strong>Days to weeks.</strong> Changing REST payloads, event schemas, or shared module interfaces forces coordinated versioning or expand-and-contract rollouts (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy VPS 5.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Horizon 4 · Data Model &amp; Topology</span><span class="lz-v"><strong>Weeks to months (One-Way Door).</strong> Migrating live production rows, untangling a shared database, or reversing a premature microservices split consumes entire quarters of engineering capacity.</span></div>
</div>

<p>Two well-documented industry engineering posts prove how expensive Horizon-4 reversals are in real life:</p>
<ul>
<li><strong>Segment — "Goodbye Microservices" (2018, <a href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">official Segment engineering blog</a>):</strong> Segment’s team originally split their destination delivery pipeline into many small microservices and separate repositories to isolate failures per partner integration. Over time, the hidden costs compounded: updating shared libraries across dozens of repos, debugging cross-service queue backlogs, and heavy operational toil slowed the small engineering team down. Reversing that One-Way Door — consolidating the pipeline back into a single service and repo — required a major deliberate engineering effort, yet dramatically restored developer productivity once aligned with their actual context.</li>
<li><strong>Shopify — "Deconstructing the Monolith" (2019, <a href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">official Shopify engineering blog</a>):</strong> Facing massive scale inside a large Ruby on Rails monolith, Shopify did <em>not</em> jump straight into a multi-year microservices rewrite with extreme Horizon-4 migration risk. Instead, they chose the least worst path for developer productivity and change cost: restructuring their codebase into a <strong>modular monolith</strong> with explicit component boundaries and automated enforcement (which you will design in detail in <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>).</li>
</ul>

<p>This gives you one of the most valuable mental models in software architecture: the <strong>Last Responsible Moment (LRM)</strong>. Deferring a One-Way Door decision to the Last Responsible Moment does <em>not</em> mean procrastinating until launch week. It means waiting until the moment when <em>not</em> deciding becomes riskier than deciding — while deliberately building cheap <strong>architectural seams</strong> (interfaces/ports, clean module boundaries, config flags) so you can ship the simple Two-Way Door option today and evolve smoothly when real metrics demand it.</p>

<p><strong>What if…?</strong> Suppose LabFlow AI succeeds beyond expectations: next year, FPT University expands it from 500 students on one campus to 15,000 students across five campuses simultaneously booking labs during exam week. Did picking Option A (Indexed PostgreSQL) in Sprint 1 doom us? <strong>No — because we paired Option A with two safeguards:</strong> (1) a clean <code>RoomAvailabilityPort</code> seam (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chapter 5 — Hexagonal Architecture</a>) so <code>RoomAvailabilityService</code> never imports Prisma or Redis directly, and (2) an explicit <strong>Revisit Trigger</strong> inside <code>ADR-0010</code>: <em>"When <code>GET /api/rooms/availability</code> crosses <code>p95 &gt; 180 ms</code> or PostgreSQL CPU exceeds <code>70%</code> during registration bursts, activate <code>CachedAvailabilityAdapter</code> (Option B) at the composition root"</em> (the startup entry point where adapters are instantiated and wired together, such as <code>server.ts</code> or a Spring <code>@Configuration</code> class). Zero panic, zero controller rewrite, and zero premature complexity paid during Year 1.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sunk Cost Fallacy and Resume-Driven Development (RDD).</strong> Two psychological traps distort cost-of-change math. First, <strong>Resume-Driven Development</strong>: choosing Kafka, Elasticsearch, and six microservices for a 4-student SWP391 project simply because those buzzwords look shiny on an OJT resume — turning a simple Two-Way Door into a Horizon-4 maintenance nightmare right before defense week. Second, the <strong>Sunk Cost Fallacy</strong>: refusing to roll back a broken architecture because <em>"we already spent three weeks building it!"</em> Money and weeks already spent are gone forever; the only rational question is <strong>what costs less from today forward</strong> — keeping the painful design for the next twelve months, or spending three days reverting to the least worst path now.</p></div>

<h3>4. Run it yourself: expose weighted-matrix bias, benchmark Index vs. Cache, and test Two-Way Door seams</h3>
<p>All four scripts below run locally with zero external dependencies on Node 22+ (direct <code>.ts</code> execution works natively from Node <code>22.18</code> / <code>23.6+</code>; on older Node 22 builds pass <code>--experimental-strip-types</code>; <code>node:sqlite</code> needs no flag from Node <code>22.13+</code>) and JDK 21.</p>

<h4>Demo 1 — LabFlow Options &amp; Consequences Matrix + Weighted-Score Manipulation Detector</h4>
<p>Run Demo 1 to print LabFlow AI’s three-option trade-off evaluation and watch how merely shifting subjective weights completely flips the "mathematical winner" from Option A to Option C:</p>
<pre><code class="language-bash">node chay/swarch-1-4-danh-doi/01-tradeoff-matrix-qas.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-4-danh-doi/01-tradeoff-matrix-qas.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Same 3 options evaluated under two weight profiles — proving arbitrary weights can force any winner</span>
evaluateWeighted('Profile 1 — LabFlow Reality (1 VPS 6GB, 4-student team, QAS-1 Driving #1)', {
  simplicity: 3,
  peakReadSpeed: 2,
  consistency: 4,
  opsCost: 3,
  resumeHype: 0,
});

evaluateWeighted('Profile 2 — Resume-Driven Bias (over-weighting raw speed + trendy stack)', {
  simplicity: 0,
  peakReadSpeed: 5,
  consistency: 1,
  opsCost: 0,
  resumeHype: 5,
});</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic logic output; pedagogical 1–5 scores are explicit assumptions you can edit to test your own project):</p>
<div class="out">=== LabFlow AI — Options &amp; Consequences Matrix (GET /api/rooms/availability) ===

[Option A] PostgreSQL Composite Index (behind Reader Port) + HTTP ETag
  Hard QAS Check : QAS-1=PASS | QAS-6=PASS | VPS 6GB=LOW_OVERHEAD | Door=TWO_WAY_DOOR
  Gains          : Zero stale slot reads, 0 extra cache invalidation bugs, minimal RAM on 6 GB VPS
  Costs          : Every read hits PostgreSQL; write-heavy bursts share DB CPU with read queries
  Failure Mode   : DB CPU saturates if read traffic scales 10x beyond 500 concurrent students
  Revisit Trigger: Activate Option B if GET /api/rooms/availability p95 &gt; 180 ms or DB CPU &gt; 70%

[Option B] Redis Cache-Aside (30s TTL) + Write Invalidation
  Hard QAS Check : QAS-1=RISK | QAS-6=PASS_FAST | VPS 6GB=MEDIUM_OVERHEAD | Door=HARDER_TO_REVERSE
  Gains          : Sub-millisecond cache hits; shields PostgreSQL during extreme read spikes
  Costs          : Stale-slot window on invalidation failure; cache stampede &amp; cache-busting risk; extra RAM
  Failure Mode   : Stale "AVAILABLE" slots trigger 409 storms; unnormalized params flood RAM &amp; DB
  Revisit Trigger: Re-evaluate if invalidation bugs cause &gt; 1% user-facing 409 retries or OOM pressure

[Option C] Async CQRS Read Projection via Event Queue
  Hard QAS Check : QAS-1=RISK | QAS-6=PASS_FAST | VPS 6GB=HIGH_OVERHEAD | Door=ONE_WAY_DOOR
  Gains          : Independent read/write scaling for multi-campus workloads with complex analytics views
  Costs          : Eventual consistency lag, worker + queue ops overhead, high dev effort for 4-student team
  Failure Mode   : Projection worker stalls or falls behind; UI shows outdated room schedules for seconds/minutes
  Revisit Trigger: Only consider if LabFlow expands to multi-campus scale with separate read/write SLOs

=== Why Weighted Matrices Alone Can Lie (Same 3 Options, Tweaked Weights) ===

--- Weighted Scoring Simulation: Profile 1 — LabFlow Reality (1 VPS 6GB, 4-student team, QAS-1 Driving #1) ---
  Option A  | Score= 58 | PostgreSQL Composite Index (behind Reader Port) + HTTP ETag
  Option B  | Score= 40 | Redis Cache-Aside (30s TTL) + Write Invalidation
  Option C  | Score= 24 | Async CQRS Read Projection via Event Queue
  =&gt; "Winner" under this weight profile: Option A

--- Weighted Scoring Simulation: Profile 2 — Resume-Driven Bias (over-weighting raw speed + trendy stack) ---
  Option C  | Score= 52 | Async CQRS Read Projection via Event Queue
  Option B  | Score= 48 | Redis Cache-Aside (30s TTL) + Write Invalidation
  Option A  | Score= 35 | PostgreSQL Composite Index (behind Reader Port) + HTTP ETag
  =&gt; "Winner" under this weight profile: Option C

Takeaway: Never let arbitrary point totals hide hard QAS constraints or failure modes.
Least-worst choice today for LabFlow AI: Option A (keeps Two-Way Door open via Reader Port).</div>

<h4>Demo 2 — Live Trade-off Benchmark on <code>node:sqlite</code>: Option A (Composite Index) vs. Option B (Cache-Aside) &amp; Cache-Busting Attack</h4>
<p>Never argue speed vs. consistency in the abstract when you can measure both in one second. Demo 2 seeds <strong>30,000 bookings</strong> with a <code>UNIQUE(room_code, slot_utc)</code> index in <code>node:sqlite</code> and runs 500 reads across three workloads: (1) Option A direct indexed reads during a mid-burst booking commit, (2) Option B Cache-Aside when a write invalidation is missed, and (3) Option B hammered by an attacker’s <code>?bust=i</code> cache-busting loop:</p>
<pre><code class="language-bash">node --no-warnings chay/swarch-1-4-danh-doi/02-index-vs-cache-tradeoff.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-4-danh-doi/02-index-vs-cache-tradeoff.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Workload 2: Cache-Aside (30s TTL) — fast hits, but 300/300 stale reads after a missed write invalidation</span>
for (let i = 0; i &lt; 500; i++) {
  simulatedNowMs += 20;
  if (i === slotBookedAtIter) {
    insertStmt.run(TARGET_ROOM, TARGET_SLOT, 'SE189999');
  }
  const key = &#96;&#36;{TARGET_ROOM}|&#36;{TARGET_SLOT}&#96;;
  const hit = cache.get(key);
  let observedAvailable: boolean;
  if (hit &amp;&amp; hit.expiresAt &gt; simulatedNowMs) {
    optionBCacheHits++;
    observedAvailable = hit.available;
  } else {
    const row = checkSlotStmt.get(TARGET_ROOM, TARGET_SLOT);
    observedAvailable = row === undefined;
    cache.set(key, { available: observedAvailable, expiresAt: simulatedNowMs + 30_000 });
  }
  if (observedAvailable !== (i &lt; slotBookedAtIter)) optionBStaleReads++;
}</code></pre>

<p>Real output from one run measured on the authoring machine (macOS arm64, Node v26.8.1 — latency numbers will vary on your machine):</p>
<div class="out">=== LabFlow AI — Real Trade-off Benchmark on node:sqlite (30,000 bookings, 500 reads/run) ===
Option A: Indexed SQL Direct Read          | p50=0.0008 ms | p95=0.0012 ms | p99=0.0068 ms
Option B: Cache-Aside (30s TTL)            | p50=0.0001 ms | p95=0.0001 ms | p99=0.0002 ms
Option B under Cache-Busting Attack        | p50=0.0011 ms | p95=0.0018 ms | p99=0.0249 ms

=== Consistency &amp; Abuse Trade-off Summary ===
Option A | Stale reads after booking commit: 0/300 | Extra cache keys in RAM: 0
Option B | Stale reads after missed inval. : 300/300 | Cache hits: 499/500
Attack   | Cache hits under ?bust=i flood  : 0/500 (0%) | Junk keys leaked in RAM: 500
Verdict  : Option A already crushes QAS-6 (&lt;= 250 ms) with 0 stale reads and 0 cache RAM overhead.</div>

<p>Look closely at those three lines — that is the entire lesson in one screen! Yes, on an in-process micro-benchmark Option B’s cache hit (<code>p95 = 0.0001 ms</code>) is faster than Option A’s indexed lookup (<code>p95 = 0.0012 ms</code>). Yet Option A is already orders of magnitude below our <code>QAS-6</code> target (<code>&lt;= 250 ms</code> even after network + HTTP serialization), produces <strong><code>0/300</code> stale reads</strong>, uses <strong><code>0</code> extra cache RAM</strong>, and under a <code>?bust=i</code> attack Option B actually becomes <strong>slower</strong> than Option A (<code>p95 = 0.0018 ms</code> vs <code>0.0012 ms</code>) while leaking 500 junk keys into memory!</p>

<h4>Demo 3 — Verifying a Two-Way Door Seam &amp; Automating the One-Way Door ADR Gate (<code>node:test</code>)</h4>
<p>To prove that choosing Option A today does <em>not</em> trap us tomorrow, we split LabFlow’s read path into three tiny files under <code>chay/swarch-1-4-danh-doi/labflow-seam/</code> (<code>port.ts</code>, <code>adapters.ts</code>, <code>service.ts</code>). Demo 3 runs two automated tests: (1) swapping from <code>SqlIndexedAvailabilityAdapter</code> to <code>CachedAvailabilityAdapter</code> with <strong>zero edits</strong> to <code>RoomAvailabilityService</code>, and (2) an automated governance gate that rejects One-Way Door proposals missing genuine alternatives, negative consequences, or a measurable revisit trigger:</p>
<pre><code class="language-bash">node --no-warnings --test chay/swarch-1-4-danh-doi/03-reversibility-cost-guard.test.ts</code></pre>

<p>Core excerpt from <code>chay/swarch-1-4-danh-doi/03-reversibility-cost-guard.test.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Classify One-Way vs Two-Way Doors and enforce trade-off honesty in CI</span>
function classifyDoor(p: DecisionProposal): 'ONE_WAY_DOOR' | 'TWO_WAY_DOOR' {
  return p.touchesSharedSchemaOrPublicContract || p.touchesDeploymentTopology
    ? 'ONE_WAY_DOOR'
    : 'TWO_WAY_DOOR';
}

function validateDecisionRecord(p: DecisionProposal): string[] {
  const errors: string[] = [];
  if (p.genuineAlternativesCount &lt; 2) {
    errors.push('Strawman risk: must compare at least 2 genuine alternatives besides the chosen option');
  }
  if (p.negativeConsequences.length === 0) {
    errors.push('Missing trade-off honesty: every decision must list at least 1 accepted negative consequence');
  }
  if (classifyDoor(p) === 'ONE_WAY_DOOR' &amp;&amp; p.revisitTrigger.trim().length &lt; 15) {
    errors.push('One-Way Door requires a measurable revisit/migration trigger or exit strategy');
  }
  return errors;
}</code></pre>

<p>Real output from one run on the authoring machine (macOS arm64, Node v26.8.1 — test durations will vary on your machine):</p>
<div class="out">[SEAM PASS] Option A -&gt; Option B swap required 0 edits to RoomAvailabilityService | DB queries=3
[GATE PASS] ADR-0010 (TWO_WAY_DOOR) ACCEPTED | BAD-ADR-99 (ONE_WAY_DOOR) REJECTED (3 violations)
✔ Two-Way Door Seam: swapping Option A (Indexed SQL) -&gt; Option B (Cache-Aside) touches 0 lines in RoomAvailabilityService (0.816791ms)
✔ Trade-off Governance Gate: accepts honest ADR-0010 and rejects strawman / zero-consequence One-Way Door (0.150083ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 91.909041</div>

<h4>Spring Boot &amp; Java 21 counterpart (runnable JDK 21 evaluator + <code>@ConditionalOnProperty</code> seam illustration)</h4>
<p>In Java 21, you can model candidate options and door reversibility cleanly with a <code>record</code> and exhaustive <code>switch</code> expression. Run Demo 4 directly with JDK 21:</p>
<pre><code class="language-bash">java chay/swarch-1-4-danh-doi/04-JavaTradeoffEvaluator.java</code></pre>

<p>Core excerpt from <code>chay/swarch-1-4-danh-doi/04-JavaTradeoffEvaluator.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Java 21 record + exhaustive switch evaluating hard QAS constraints and door reversibility</span>
static String evaluate(ArchOption opt) {
    if (!opt.passesQas1Integrity() || !opt.passesQas6Latency()) {
        return "DISQUALIFIED (violates hard QAS bar)";
    }
    return switch (opt.doorType()) {
        case TWO_WAY_DOOR -&gt; opt.fitsSingle6GbVps()
                ? "RECOMMENDED_NOW (Least-worst + cheap to evolve later)"
                : "DEFER (exceeds 6 GB VPS budget)";
        case HARDER_TO_REVERSE -&gt; opt.fitsSingle6GbVps()
                ? "DEFER_UNTIL_TRIGGER (Keep behind Port; activate only on real load)"
                : "DEFER (extra ops &amp; RAM cost)";
        case ONE_WAY_DOOR -&gt; opt.fitsSingle6GbVps()
                ? "REQUIRES_SENIOR_RFC (High reversal cost — prove trigger first)"
                : "REJECT_FOR_CURRENT_CONTEXT (High reversal cost + exceeds VPS budget)";
    };
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">=== Java 21 Counterpart: Trade-off &amp; Reversibility Evaluator ===
[OPT-A] PostgreSQL Composite Index + Reader Port   | TWO_WAY_DOOR      -&gt; RECOMMENDED_NOW (Least-worst + cheap to evolve later)
[OPT-B] Redis Cache-Aside (30s TTL)                | HARDER_TO_REVERSE -&gt; DEFER_UNTIL_TRIGGER (Keep behind Port; activate only on real load)
[OPT-C] Async CQRS Read Projection + Queue         | ONE_WAY_DOOR      -&gt; REJECT_FOR_CURRENT_CONTEXT (High reversal cost + exceeds VPS budget)</div>

<p>Inside a real Spring Boot application, the exact same Two-Way Door Decorator seam from Demo 3 is wired using a Java interface (<code>RoomAvailabilityPort</code>) plus <code>@Primary</code> and <code>@ConditionalOnProperty</code>: <code>JdbcIndexedAvailabilityAdapter</code> stays active as a <code>@Repository</code>, and flipping one property in <code>application.yml</code> activates the <code>@Primary</code> <code>RedisCachedAvailabilityAdapter</code> decorator wrapping it with zero controller edits. <em>(This snippet is illustrative and not executed here — it requires a Spring Boot + Spring Data Redis project; the equivalent zero-edit seam swap already ran live in Demo 3 above.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot Two-Way Door seam via @Primary + @ConditionalOnProperty (not executed here)</span>
public interface RoomAvailabilityPort {
    boolean isSlotAvailable(String roomCode, String slotUtc);
}

@Repository
public class JdbcIndexedAvailabilityAdapter implements RoomAvailabilityPort {
    private final JdbcTemplate jdbc;
    public JdbcIndexedAvailabilityAdapter(JdbcTemplate jdbc) { this.jdbc = jdbc; }
    public boolean isSlotAvailable(String roomCode, String slotUtc) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM bookings WHERE room_code = ? AND slot_utc = ?",
                Integer.class, roomCode, slotUtc);
        return count == null || count == 0;
    }
}

@Service
@Primary
@ConditionalOnProperty(name = "labflow.availability.cache-enabled", havingValue = "true")
public class RedisCachedAvailabilityAdapter implements RoomAvailabilityPort {
    private final JdbcIndexedAvailabilityAdapter sqlAdapter;
    private final StringRedisTemplate redis;

    public RedisCachedAvailabilityAdapter(JdbcIndexedAvailabilityAdapter sqlAdapter, StringRedisTemplate redis) {
        this.sqlAdapter = sqlAdapter;
        this.redis = redis;
    }

    // Activated only when ADR-0010 Revisit Trigger fires (p95 &gt; 180 ms or DB CPU &gt; 70%)
    public boolean isSlotAvailable(String roomCode, String slotUtc) {
        String key = "avail:" + roomCode + ":" + slotUtc; // Canonical key (blocks ?bust=i DoS)
        String cached = redis.opsForValue().get(key);
        if (cached != null) return Boolean.parseBoolean(cached);
        boolean available = sqlAdapter.isSlotAvailable(roomCode, slotUtc);
        redis.opsForValue().set(key, Boolean.toString(available), Duration.ofSeconds(30));
        return available;
    }
}</code></pre>

<h3>5. Trade-offs of formal trade-off analysis — and copy-ready ADR-0010 for LabFlow AI</h3>
<p>Even structured trade-off analysis itself obeys the First Law — it has gains, costs, and limits:</p>
<ul>
<li><strong>What you gain:</strong> Transparent, defensible decisions that survive thesis committee questioning ("Why didn’t you use Redis/Kafka here?"), explicit failure-mode awareness before production, and measurable revisit triggers that stop premature optimization.</li>
<li><strong>What you pay:</strong> 1–2 hours of engineering research (or a quick benchmark like Demo 2) to evaluate three real options honestly instead of jumping straight into coding.</li>
<li><strong>When NOT to write a full 3-option matrix + ADR:</strong> Trivial local Two-Way Doors (naming a private helper, picking button padding, choosing between two tiny date formatting helpers wrapped inside one file). Reserve formal trade-off tables for decisions touching <code>QAS-1</code>–<code>QAS-6</code>, shared schemas, external contracts, or operational topology.</li>
</ul>

<p>Continuing LabFlow AI’s ADR chain after <code>ADR-0009</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>), here is a complete, copy-ready <strong>ADR-0010</strong> you can adapt directly for your own project (you will master full ADR templates, MADR, and lifecycle governance in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a>):</p>
<pre><code class="language-text"># ADR-0010: Serve Room Availability via Indexed PostgreSQL Behind a Reader Port (Defer Redis Read Cache)

- Status: Accepted (2026-12-02)
- Deciders: LabFlow Capstone Team (Backend, Frontend, Tech Lead)
- Related: ADR-0008 (Top-3 Driving Characteristics), ADR-0009 (QAS-1, QAS-3, QAS-6)

## Context
LabFlow AI must serve GET /api/rooms/availability under a 500-student registration burst across
30,000 booking rows on a single 6 GB VPS (QAS-6: p95 &lt;= 250 ms, p99 &lt;= 600 ms) while preserving
strict booking integrity (QAS-1: 0 duplicate/stale-confusion storms) and keeping ops simple for
a 4-student team (QAS-3).

## Options Considered
1. Option A (Chosen) — PostgreSQL composite index on (room_code, slot_utc) behind a
   RoomAvailabilityPort interface + HTTP ETag / If-None-Match revalidation (Cache-Control: no-cache,
   304 Not Modified) at the HTTP edge.
   - Gains: 0 stale reads, minimal RAM on 6 GB VPS, immune to cache-busting key floods, Two-Way Door.
   - Costs: Every read hits PostgreSQL CPU; shares DB load with concurrent booking writes.
2. Option B (Deferred) — Redis Cache-Aside (30 s TTL) + write invalidation.
   - Gains: Sub-ms memory hits; shields PostgreSQL during extreme read spikes.
   - Costs: Stale-slot window if invalidation fails/lags (409 retry storms), cache-busting RAM risk,
     extra invalidation code to test and operate.
3. Option C (Rejected for current context) — Async CQRS read projection via event queue.
   - Gains: Independent read/write scaling for multi-campus analytics workloads.
   - Costs: Eventual consistency lag, extra queue/worker ops on 6 GB VPS, One-Way Door complexity.

## Decision
Adopt Option A today and enforce a strict RoomAvailabilityPort seam so RoomAvailabilityService
and HTTP controllers never import SQL or Redis clients directly.

## Consequences
- Positive: Satisfies QAS-1 and QAS-6 with minimal operational complexity and RAM overhead.
- Negative (explicitly accepted): Read traffic shares PostgreSQL CPU with writes; no sub-ms
  memory shielding if campus load grows 10x overnight.

## Revisit / Evolution Trigger
Activate Option B behind RoomAvailabilityPort (0 controller edits) ONLY IF production telemetry
shows GET /api/rooms/availability p95 &gt; 180 ms OR PostgreSQL CPU &gt; 70% sustained during peak
registration bursts.</code></pre>

<h3>6. How this works at real companies</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Triage Door Type first</span><span class="lz-d">Tech leads separate <strong>Two-Way Doors</strong> (approve fast in a normal PR) from <strong>One-Way Doors</strong> (require an RFC/ADR with ≥ 2 real alternatives before coding — preview of <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Lesson 2.5</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Lesson 12.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mandatory "Why Not X?"</span><span class="lz-d">At mature engineering teams, a design doc without an honest <em>Alternatives Considered &amp; Negative Consequences</em> section is sent back unread — because hiding costs means you have not understood the design.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Speak PM &amp; Client Language</span><span class="lz-d">At outsourcing firms (such as FPT Software), never pitch "Option A is cleaner." Translate consequences into <strong>Schedule, Cost, Risk, and Reversibility</strong>: "Option A ships 2 weeks sooner with zero stale-booking bugs and can add Redis later in 2 days if load crosses 180 ms."</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Wire Revisit Triggers</span><span class="lz-d">Attach each ADR’s revisit trigger to real monitoring dashboards/alerts so the team upgrades from Option A to Option B based on production evidence rather than hallway rumors.</span></div>
</div>

<h3>7. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT] "Your teammate says: 'Every big company uses Redis to cache database queries, so we must add Redis for LabFlow’s room availability API right now.' How do you respond using trade-off reasoning?"</strong>
  <ul>
  <li><em>Sample answer:</em> "I would say that in architecture there is no universal 'best' — only the least worst option for our context. Adding Redis gains faster repeat reads and shields PostgreSQL CPU, but costs extra RAM on our 6 GB VPS, cache-invalidation code, stale-slot risk if invalidation lags, and cache-busting exposure. First, let’s benchmark a PostgreSQL composite index on 30,000 rows against our <code>QAS-6</code> target (<code>p95 &lt;= 250 ms</code>). If indexed SQL already passes cleanly, we hide it behind a <code>RoomAvailabilityPort</code> interface (a Two-Way Door) and write a revisit trigger — e.g., add Redis only if <code>p95 &gt; 180 ms</code> or DB CPU exceeds 70%."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Isn’t adding an interface premature abstraction too?" → One tiny one-method interface costs ten lines of code and zero runtime overhead, while turning a potential controller refactor into a cheap swap later.</li>
  <li><em>Common mistake:</em> Saying "Redis is overkill, we don’t need it" without stating what Redis would have gained, what it costs, or under what measurable trigger you <em>would</em> adopt it.</li>
  </ul>
</li>
<li><strong>[Fresher / 1–2 years] "What is the difference between a real architectural trade-off and a disguised bad decision? Give a concrete backend example."</strong>
  <ul>
  <li><em>Sample answer:</em> "A real trade-off sits on a frontier where improving one quality inevitably hurts another — for instance, caching room availability reduces database CPU at the cost of a stale-read window and invalidation complexity. A disguised bad decision is strictly dominated: you suffer pain without gaining anything meaningful — like forgetting a database index on <code>(room_code, slot_utc)</code> and scanning 30,000 rows, or concatenating user input into SQL. Adding that index or parameterized query fixes the problem at negligible cost; calling a missing index a 'trade-off for simpler schema' is just an excuse."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Does adding an index have <em>any</em> trade-off at all?" → Yes, every extra index slightly slows <code>INSERT/UPDATE</code> writes and consumes disk/RAM — which is why we only add indexes matched to real query patterns rather than indexing every column blindly.</li>
  <li><em>Common mistake:</em> Claiming every technical choice has equal pros and cons and failing to distinguish basic engineering hygiene from genuine architectural trade-offs.</li>
  </ul>
</li>
<li><strong>[1–2 years] "Why do senior architects often distrust weighted scoring tables (e.g., Option A = 78 points, Option B = 81 points) when choosing an architecture?"</strong>
  <ul>
  <li><em>Sample answer:</em> "Two reasons. First, weighted tables create an illusion of mathematical objectivity when both the 1–5 scores and the weights are subjective — as we saw in Demo 1, tweaking two weights flips the ranking completely from Option A to Option C. Second, a single summed score can hide a fatal hard-constraint violation (for example, an option scoring high on 'speed' and 'hype' while failing our 6 GB VPS RAM budget or <code>QAS-1</code> data integrity). It is much stronger to filter out options that fail hard QAS bars, then compare surviving options qualitatively by gains, accepted negative consequences, failure modes, and reversibility."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Is there any situation where a table still helps?" → Yes! A qualitative Options &amp; Consequences table (like Section 2) forces the team to examine every option along the same criteria — just drop the fake summed score column.</li>
  <li><em>Common mistake:</em> Saying "tables take too long to make" instead of explaining weight-gaming bias and how sums hide hard-constraint failures.</li>
  </ul>
</li>
<li><strong>[3+ years / Senior] "How do you decide whether to ship a simpler option today or invest upfront in a scalable architecture — how do you manage the future cost of change without over-engineering?"</strong>
  <ul>
  <li><em>Sample answer:</em> "I classify the decision as a <strong>Two-Way Door</strong> or a <strong>One-Way Door</strong> first. For Two-Way Doors (internal caching, model routing, private module internals), I pick the simplest option that passes our QAS bar today, wrap it behind a clean architectural seam (port/interface or config table), and record a numeric <strong>Revisit Trigger</strong> in the ADR — deferring complexity to the Last Responsible Moment. For true One-Way Doors (shared data schemas, public API contracts, multi-service deployment topology — where reversals look like Segment’s 2018 consolidation), I invest upfront in prototypes, peer RFC review, and expand-and-contract migration paths before committing."</li>
  <li><em>Likely follow-up ("Why?"):</em> "What if stakeholders pressure you to lock in a One-Way Door on Day 1 because 'we might have 10 million users next year'?" → I quantify the immediate cost of building for 10 million users today (delayed launch, higher ops risk on a small team) versus the cost of isolating a clean seam so we can migrate smoothly once real growth crosses our revisit trigger.</li>
  <li><em>Common mistake:</em> Answering either extreme — "always build for massive scale from Day 1" (over-engineering) or "never think about the future, YAGNI everything" (ignoring true One-Way Doors like data schemas and public APIs).</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/swarch-1-4-danh-doi/01-tradeoff-matrix-qas.ts</code> and inspect how Profile 1 picks <code>Option A (Score=58)</code> while Profile 2 flips the winner to <code>Option C (Score=52)</code>. Now add a <strong>Profile 3</strong> representing a <em>5-campus FPTU expansion</em> (where <code>peakReadSpeed: 5</code>, <code>consistency: 1</code>, <code>opsCost: 1</code>, <code>simplicity: 0</code>, <code>resumeHype: 0</code>) and observe how context legitimately promotes <code>Option B (Score=31)</code> ahead of <code>Option A (Score=30)</code> and <code>Option C (Score=28)</code> — even with <code>resumeHype: 0</code>.</li>
<li>Run <code>node --no-warnings chay/swarch-1-4-danh-doi/02-index-vs-cache-tradeoff.ts</code>. Look at the <code>Option B | Stale reads after missed inval.: 300/300</code> and <code>Attack | Junk keys leaked in RAM: 500</code> lines. Next, fix the <strong>Cache-Busting Attack</strong> inside <code>02-index-vs-cache-tradeoff.ts</code> by stripping/ignoring unknown query params (canonicalizing the key to <code>&#96;&#36;{TARGET_ROOM}|&#36;{TARGET_SLOT}&#96;</code>) and re-run to watch cache hits under the attack jump from <code>0/500 (0%)</code> to <code>499/500 (99.8%)</code> and leaked keys drop from <code>500</code> to <code>1</code> — then revert so the original demo stays intact.</li>
<li>Run <code>node --no-warnings --test chay/swarch-1-4-danh-doi/03-reversibility-cost-guard.test.ts</code>. Next, open <code>03-reversibility-cost-guard.test.ts</code> and add a third test verifying your own capstone’s <strong>One-Way Door</strong> proposal (e.g., choosing UUID vs. auto-increment IDs for public URLs) — first omit <code>negativeConsequences</code> to see <code>validateDecisionRecord</code> reject it, then add honest downsides and a revisit/migration note until all 3 tests pass.</li>
<li><em>(Optional Java 21 check)</em> Run <code>java chay/swarch-1-4-danh-doi/04-JavaTradeoffEvaluator.java</code> and add a fourth option <code>OPT-D</code> that sets <code>passesQas1Integrity = false</code> to verify it prints <code>DISQUALIFIED (violates hard QAS bar)</code> regardless of door type.</li>
</ol>
<p><strong>Done when:</strong> You have observed the Profile 1 vs. Profile 2 ranking flip in <code>01-tradeoff-matrix-qas.ts</code>, fixed and verified the cache-busting canonicalization in <code>02-index-vs-cache-tradeoff.ts</code>, and seen <code>03-reversibility-cost-guard.test.ts</code> catch a dishonest decision record before turning green (<code>pass 3 / fail 0</code>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">First Law of Software Architecture</span><span class="v">Richards &amp; Ford’s principle that everything in software architecture is a trade-off — there is no "best" design, only the least worst combination for your context.</span></div>
<div class="kv"><span class="k">Second Law of Software Architecture</span><span class="v">"Why is more important than how" — understanding why an option was chosen (and which downsides were accepted) matters more than memorizing how it is wired.</span></div>
<div class="kv"><span class="k">Options &amp; Consequences Table</span><span class="v">A structured qualitative matrix comparing ≥ 3 genuine candidate designs against hard QAS bars, gains, accepted downsides, failure modes, and reversal cost.</span></div>
<div class="kv"><span class="k">Strawman &amp; Weighted-Score Theater</span><span class="v">Anti-patterns where fake weak options or tweaked arbitrary 1–5 weights disguise personal bias as an "objective mathematical winner."</span></div>
<div class="kv"><span class="k">One-Way Door vs. Two-Way Door</span><span class="v">A reversibility classification separating high-cost, hard-to-undo choices (schemas, topology, public APIs) from cheap, easily reversible local choices.</span></div>
<div class="kv"><span class="k">Last Responsible Moment (LRM)</span><span class="v">Deferring costly One-Way Door commitments until the point where not deciding becomes riskier than deciding, while keeping cheap seams open.</span></div>
<div class="kv"><span class="k">Architectural Seam (Port)</span><span class="v">A clean boundary interface (like <code>RoomAvailabilityPort</code>) that lets you swap Option A for Option B later with zero edits to callers.</span></div>
<div class="kv"><span class="k">Revisit Trigger</span><span class="v">A concrete, measurable threshold written inside an ADR (e.g., <code>p95 &gt; 180 ms</code> or <code>DB CPU &gt; 70%</code>) defining exactly when to re-open a deferred decision.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Abandon "best practice" myths: every architectural option trades one quality for another, so your job is choosing the <strong>least worst</strong> combination for your concrete context (1 VPS, 4-student team, <code>QAS-1</code>–<code>QAS-6</code>).</li>
<li>Separate <strong>genuine trade-offs</strong> from <strong>disguised bad engineering</strong> (strictly dominated mistakes like missing indexes or raw SQL concatenation) — sloppy work is never a trade-off.</li>
<li>Compare at least <strong>three genuine options</strong> in a qualitative <strong>Options &amp; Consequences Table</strong> tied to hard QAS thresholds and failure modes; never trust arbitrary weighted point sums that can be gamed to justify Resume-Driven Development.</li>
<li>Measure before complicating: our live <code>node:sqlite</code> benchmark showed Option A (indexed SQL) already satisfies <code>QAS-6</code> with <code>0/300</code> stale reads and <code>0</code> cache-busting RAM leaks — making Redis unnecessary on Day 1.</li>
<li>Manage <strong>future cost of change</strong> by separating <strong>Two-Way Doors</strong> from <strong>One-Way Doors</strong>, deferring costly commitments to the <strong>Last Responsible Moment</strong>, isolating clean seams (<code>RoomAvailabilityPort</code>), and writing numeric <strong>Revisit Triggers</strong> in <code>ADR-0010</code>.</li>
<li>Next up: in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">Lesson 1.5 — Kinds of architects</a>, you will see who makes these trade-off calls across real organizations (Enterprise, Solution, Software Architect, and Tech Lead) — and how architects still code and negotiate every day (see also the <a href="/roadmap/software-architect">Software Architect Roadmap</a> and <a href="/roadmap/backend">Backend Roadmap</a>).</li>
</ul>

<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Real-world case study showing how premature microservice splitting compounded operational cost and why consolidating back was the least worst move for their team.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">How Shopify weighed high-cost microservices rewrites against a modular monolith to optimize developer productivity and manage change cost.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Official community hub for recording options considered, accepted negative consequences, and revisit triggers like ADR-0010.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &amp; James Lewis — Microservices (2014)</span><span class="lc-sub">Classic reference explaining both the benefits and operational trade-offs of distributed architectures — essential context for One-Way Door decisions.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference on composite B-tree indexes, query planning, and constraints backing Option A in LabFlow’s ADR-0010.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official guide to caching patterns, eviction policies, and memory overhead — essential reading before activating Option B when a revisit trigger fires.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Tư duy Đánh đổi Kiến trúc</span>
<h2>Không có kiến trúc "tốt nhất" — chỉ có tổ hợp hệ quả "ít tệ nhất" mà bạn chấp nhận sống chung được</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>, bạn đã biến các mục tiêu chất lượng của LabFlow AI thành sáu kịch bản kiểm được (<code>QAS-1</code>–<code>QAS-6</code>) nhưng cố tình giữ chúng trung lập về công cụ. Giờ là tay nghề cốt lõi nhất của kiến trúc phần mềm: chọn <em>cách</em> thoả mãn các kịch bản đó khi mọi phương án đều cho bạn một thứ đáng giá và lấy đi một thứ khác. Bài này giúp bạn bỏ hẳn ảo tưởng "giải pháp tốt nhất" để chuyển sang tư duy chọn phương án <strong>ít tệ nhất</strong>, dựng <strong>Bảng Phương án &amp; Hệ quả</strong> trung thực (tránh bẫy chấm điểm trọng số giả tạo), đo thật bài toán đánh đổi <strong>Chỉ mục tổng hợp (Composite Index) vs. Cache-Aside</strong> trên <code>node:sqlite</code>, kiểm soát <strong>chi phí thay đổi về sau</strong> bằng Cửa một chiều / Cửa hai chiều và đường nối kiến trúc, rồi chốt quyết định của LabFlow bằng mẫu <strong>ADR-0010</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở trên web: <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">SWD392 3.2 — Quality attributes &amp; đánh đổi</a> đã giới thiệu nguyên lý nền rằng các thuộc tính chất lượng xung đột nhau (ví dụ mã hoá vs. tốc độ, dự phòng vs. chi phí), và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án một mình 5 vai 5.1 — Chọn kiến trúc có lập luận</a> đã so sánh tổng quan monolith và microservices cho đồ án. Bài này <strong>không</strong> giảng lại các ví dụ nhập môn đó — ta đi sâu vào <strong>lập luận đánh đổi có cấu trúc</strong>: phân biệt đánh đổi thật với thiết kế kém, đặt ba phương án thật lên bàn cân trước bộ <code>QAS-1</code>–<code>QAS-6</code> của LabFlow, bóc trần bẫy ma trận trọng số, đo thật nhất quán vs. độ trễ bằng Node.js, và thiết kế đường lui giá rẻ ngay trong mã nguồn.</p></div>

<h3>1. Không có "tốt nhất", chỉ có "ít tệ nhất" cho đúng ngữ cảnh của bạn</h3>
<p>Hãy liên tưởng tới chuyện chọn phương tiện đi học hằng ngày ở Hà Nội hay TP.HCM cho quãng đường 4 km từ phòng trọ tới đại học FPT. Bạn hỏi mười người <em>"Xe nào là tốt nhất?"</em> là lập tức cãi nhau bất tận. Một chiếc xe máy 125cc luồn lách gọn qua hẻm giờ cao điểm, gửi xe vài nghìn đồng, ít tốn xăng — nhưng trời mưa là ướt sũng và không chở nổi cả nhóm đồ án 5 người. Một chiếc ô tô 7 chỗ mát mẻ, chở cả nhóm — nhưng kẹt cứng ở ngã tư, không chui lọt hẻm nhà trọ và tốn bộn tiền gửi xe lẫn xăng. Vé tàu điện trên cao đúng giờ, rẻ — nhưng chỉ hợp nếu nhà và trường đều gần ga. Khen ô tô 7 chỗ là "phương tiện tốt nhất" bất chấp chiều rộng con hẻm, túi tiền sinh viên và quãng đường 4 km là điều vô lý. Ngoài đời thật, không ai chọn thứ "tốt nhất" cả — bạn chỉ chọn <strong>tổ hợp đánh đổi ít tệ nhất</strong> cho đúng cung đường và túi tiền của mình.</p>

<p>Kiến trúc phần mềm vận hành y hệt như vậy. Mark Richards và Neal Ford (<em>Fundamentals of Software Architecture</em>, 2020) đúc kết thành <strong>Định luật Thứ nhất của Kiến trúc Phần mềm (First Law of Software Architecture)</strong>: <em>"Mọi thứ trong kiến trúc phần mềm đều là đánh đổi (Everything in software architecture is a trade-off)"</em> — nối tiếp ngay sau đó bằng <strong>Hệ quả 1 (Corollary 1)</strong>: nếu bạn tưởng mình vừa tìm ra một lựa chọn kiến trúc không có nhược điểm nào, đơn giản là bạn <strong>chưa tìm ra nhược điểm của nó thôi</strong> — và đi cùng với <strong>Định luật Thứ hai (Second Law)</strong>: <em>"Vì sao (Why) quan trọng hơn Như thế nào (How)."</em> Kế thừa nền tảng đó, cuốn <em>Software Architecture: The Hard Parts</em> (Ford, Richards, Sadalage &amp; Dehghani, 2021) bác bỏ hẳn ảo tưởng "best practices" (thực hành tốt nhất) vạn năng: việc của kiến trúc sư là lôi hết cái giá ẩn của từng phương án ra ánh sáng và chọn tổ hợp <strong>ít tệ nhất (least worst)</strong> cho cỡ đội, ngân sách, phần cứng và các kịch bản chất lượng hàng đầu của mình.</p>

<p>Để phân tích đánh đổi có phương pháp thay vì tranh cãi cảm tính trên nhóm chat, hãy chạy đúng khung 3 bước của <strong>Phân tích Đánh đổi Hiện đại (Modern Trade-off Analysis)</strong> từ <em>The Hard Parts</em> (2021):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm những phần đang ghép nối</span><span class="lz-d">Chỉ rõ các thành phần cùng chạm vào quyết định — ví dụ: API đọc lịch (<code>GET /api/rooms/availability</code>), luồng ghi đặt phòng (<code>POST /api/bookings</code>), PostgreSQL trên VPS 6 GB, và tầng cache/hàng đợi dự kiến.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân tích kiểu ghép nối</span><span class="lz-d">Truy vết cả ghép nối lúc chạy (chờ đồng bộ, dùng chung CPU CSDL, độ trễ xoá cache) lẫn ghép nối lúc phát triển (dùng chung schema, import chéo mã nguồn, quy trình deploy).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đo tác động lên bộ QAS</span><span class="lz-d">Chấm từng phương án trực tiếp trước bộ kịch bản cụ thể (<code>QAS-1</code>–<code>QAS-6</code>), kiểu hỏng (failure mode), sức vận hành của đội và chi phí đảo ngược về sau — rồi chốt phương án ít tệ nhất.</span></div>
</div>

<p>Trước khi lập bảng so sánh, hãy nắm một bộ lọc cực kỳ quan trọng để nâng tầm lập luận: <strong>không phải hậu quả tệ nào cũng là "đánh đổi".</strong> Người mới rất hay nguỵ biện cho code ẩu bằng câu <em>"thì kiến trúc cái gì chẳng là đánh đổi!"</em> Hãy tách bạch ba tình huống hoàn toàn khác nhau:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đánh đổi thật (Genuine Trade-off / Biên Pareto)</div><div class="lz-nsub">Bạn đang đứng trên <em>Biên Pareto</em> (ngưỡng tối ưu nơi không thể cải thiện thêm một phẩm chất mà không làm giảm phẩm chất khác — khác hẳn quy tắc Pareto 80/20). Trong ràng buộc hiện tại, đọc thẳng từ PostgreSQL có chỉ mục đảm bảo <code>0</code> dữ liệu cũ (<code>QAS-1</code>) nhưng mỗi lượt đọc tốn CPU CSDL; thêm Redis giảm tải CPU CSDL nhưng rước thêm lỗi xoá cache, cửa sổ dữ liệu cũ và tốn RAM trên VPS 6 GB.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thiết kế kém nguỵ trang (Bị trội hoàn toàn — Strict Dominance)</div><div class="lz-nsub">Một phương án bị phương án khác vượt trội toàn diện mà chẳng đánh đổi được lợi ích đáng kể nào: quên tạo chỉ mục tổng hợp trên <code>(room_code, slot_utc)</code> khiến bảng 30.000 dòng bị quét toàn bảng, hoặc nối chuỗi SQL trần gây lỗi SQL Injection <strong>không phải</strong> đánh đổi — sửa nó tốt lên toàn diện với cái giá gần như bằng không. Đừng bao giờ gắn mác "đánh đổi kiến trúc" cho sự cẩu thả.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đảo chiều theo ngữ cảnh (Context-Dependent Inversion)</div><div class="lz-nsub">Cùng một lựa chọn có thể rất thông minh ở Ngữ cảnh X nhưng lại là thảm hoạ ở Ngữ cảnh Y. Build ảnh Docker ở máy nhà 12 nhân là lựa chọn cực khôn cho một người vận hành VPS 6 GB (<code>cuongthai.com</code>), nhưng với công ty 40 kỹ sư thì bắt buộc cần CI runner dùng chung để tái lập bản dựng và kiểm toán.</div></div></div>
</div>

<h3>2. Lập luận bằng Bảng Phương án &amp; Hệ quả (và tránh màn kịch chấm điểm trọng số)</h3>
<p>Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>, ta để ngỏ đúng bài toán của <code>QAS-6</code>: <em>500 sinh viên đồng thời gọi <code>GET /api/rooms/availability</code> trên 30.000 dòng đặt phòng chạy trên một VPS 6 GB RAM phải đạt <code>p95 &lt;= 250 ms</code> và <code>p99 &lt;= 600 ms</code>, mà không làm tổn hại <code>QAS-1</code> (toàn vẹn đặt phòng, không rối loạn vì dữ liệu cũ) hay <code>QAS-3</code> (mô-đun gọn, deploy an toàn).</em></p>

<p>Đội yếu quyết định kiểu gì? Một bạn hô <em>"Lắp Redis đi, Redis nhanh lắm!"</em> rồi cả nhóm gật đầu. Kiến trúc sư quyết định kiểu gì? Bạn đặt lên bàn <strong>tối thiểu ba phương án thật</strong> (không chỉ có hai, và tuyệt đối không dựng phương án "bù nhìn" cho có) rồi đặt chúng cạnh nhau theo từng kịch bản QAS, kiểu hỏng và chi phí đổi về sau trong một <strong>Bảng Phương án &amp; Hệ quả (Options &amp; Consequences Table)</strong>:</p>

<table>
<thead>
<tr><th>Trục đánh giá</th><th>Phương án A · Chỉ mục PostgreSQL (sau Cổng đọc) + HTTP ETag</th><th>Phương án B · Redis Cache-Aside (TTL 30 giây) + Xoá khi ghi</th><th>Phương án C · Bảng đọc CQRS bất đồng bộ qua Hàng đợi sự kiện</th></tr>
</thead>
<tbody>
<tr><td><strong>Cách vận hành</strong></td><td>Chỉ mục B-tree tổng hợp <code>(room_code, slot_utc)</code> nằm sau <code>RoomAvailabilityPort</code> (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1</a>), kết hợp xác thực lại bằng <code>ETag</code> + <code>If-None-Match</code> (<code>Cache-Control: no-cache</code> trả <code>304 Not Modified</code>) ở rìa HTTP để giảm băng thông JSON mà vẫn kiểm tra trạng thái mới nhất qua PostgreSQL (xem <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1</a>).</td><td>Đọc hỏi Redis trước; hụt thì hỏi PostgreSQL rồi lưu 30 giây; lúc ghi đặt phòng thì xoá khoá (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-9-1-server-cache">API Design 9.2</a>).</td><td>Lệnh đặt phòng bắn sự kiện vào hàng đợi; một worker cập nhật bảng đọc đã phi chuẩn hoá riêng (sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>).</td></tr>
<tr><td><strong><code>QAS-1</code> Toàn vẹn &amp; Độ tươi dữ liệu</strong></td><td><strong>Đạt tuyệt đối:</strong> <code>0</code> lượt đọc dữ liệu cũ; sinh viên luôn thấy trạng thái phòng mới nhất sau khi commit.</td><td><strong>Có cửa sổ rủi ro:</strong> nếu lệnh xoá cache lỗi hoặc trễ lúc cao điểm, sinh viên thấy phòng đã kín vẫn hiện "TRỐNG" tới 30 giây → tạo bão bấm đặt và bão lỗi <code>409 Conflict</code>.</td><td><strong>Độ trễ nhất quán cuối:</strong> bảng đọc luôn đi sau bảng ghi vài mili-giây tới vài giây; worker treo là lịch phòng đứng yên âm thầm.</td></tr>
<tr><td><strong><code>QAS-6</code> Tốc độ đọc cao điểm</strong></td><td><strong>Đạt:</strong> tra B-tree trên 30.000 dòng tốn dưới 1 mili-giây tại CSDL (đo thật ở Demo 2), dư sức dưới ngưỡng <code>p95 &lt;= 250 ms</code>.</td><td><strong>Đạt (trúng cache nhanh nhất):</strong> đọc RAM dưới mili-giây giúp giảm tải CPU PostgreSQL khi lượng đọc tăng vọt.</td><td><strong>Đạt (tách tải):</strong> luồng đọc không chạm bảng ghi, mở rộng độc lập ở quy mô liên cơ sở.</td></tr>
<tr><td><strong>1 VPS (6 GB RAM) &amp; Đội 4 sinh viên</strong></td><td><strong>Rẻ nhất:</strong> không thêm tầng xoá cache, tốn ít RAM nhất trên VPS 6 GB, gỡ lỗi nhẹ nhàng trong đồ án SWP391/SEP490.</td><td><strong>Chi phí trung bình:</strong> thêm đường xoá cache, tinh chỉnh TTL, canh đầy RAM và đẩy khoá khỏi bộ nhớ (eviction) trên VPS 6 GB dùng chung.</td><td><strong>Đắt nhất:</strong> thêm hàng đợi, tiến trình worker, xử lý thông điệp lỗi (dead-letter), phát lại sự kiện — quá tải cho đội 4 sinh viên.</td></tr>
<tr><td><strong>Kiểu hỏng chính (Failure Mode)</strong></td><td>CPU CSDL bão hoà nếu lượng người đọc vọt lên gấp 10 lần mức 500 sinh viên ngay lúc ghi dày đặc.</td><td>Cú giẫm đạp khi hết hạn TTL (cache stampede); tấn công phá cache làm phình RAM &amp; dập CSDL; lỗi xoá cache để lại phòng "ma".</td><td>Worker chết hoặc nghẽn khiến giao diện hiển thị lịch cũ kéo dài mà API không hề báo lỗi HTTP 500.</td></tr>
<tr><td><strong>Chi phí thay đổi về sau</strong></td><td><strong>Cửa hai chiều (Thấp):</strong> giấu truy vấn sau cổng <code>RoomAvailabilityPort</code> cho phép bọc thêm Redis về sau với 0 dòng sửa ở controller.</td><td><strong>Trung bình:</strong> gỡ bỏ cache khi các bên gọi đã quen độ trễ dưới mili-giây hoặc phụ thuộc hiệu ứng phụ cần đo tải lại kỹ.</td><td><strong>Cửa một chiều (Rất cao):</strong> tháo bỏ bảng projection, topic hàng đợi và giao diện nhất quán cuối cùng tốn hàng tuần.</td></tr>
</tbody>
</table>

<p>Đọc kỹ từng hàng trong bảng. Hãy để ý điều kỳ diệu xảy ra ngay khi ta buộc phải ghi <strong>Kiểu hỏng chính</strong> và <strong>Chi phí thay đổi về sau</strong>: Phương án C bị loại ngay với đồ án 4 sinh viên chạy một VPS, còn Phương án B bắt ta trả trước cả núi phức tạp về dữ liệu cũ và xoá cache để đi chữa một nút thắt CPU CSDL <strong>vốn chưa hề tồn tại</strong> ở quy mô 30.000 dòng và 500 sinh viên! Trong khi đó, <strong>Phương án A</strong> vượt qua trọn vẹn mọi kịch bản cứng hôm nay <em>và</em> giữ nguyên đường nâng cấp lên Phương án B ngày mai nếu tải thật đòi hỏi. Phương án A không "hoàn hảo" — nhược điểm của nó đã ghi sờ sờ trong bảng (mọi lượt đọc đều chạm PostgreSQL) — nó đơn giản là lựa chọn <strong>ít tệ nhất</strong> cho LabFlow ngay lúc này.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phương án "bù nhìn" (Strawman) và Màn kịch Chấm điểm Trọng số (Weighted-Score Theater).</strong> Hai chiêu trò tinh vi phá nát bảng đánh đổi trong các buổi họp thật. Thứ nhất, <strong>phương án bù nhìn</strong>: đặt công nghệ bạn thích cạnh hai phương án ngớ ngẩn ("Phương án A: Không dùng CSDL, lưu lịch ra file text; Phương án B: Kubernetes + Kafka + 8 Microservices") để món bạn thích thắng áp đảo. Mọi phương án đưa lên bảng đều phải là thứ một kỹ sư giàu kinh nghiệm thật sự có thể chọn. Thứ hai, <strong>màn kịch chấm điểm trọng số</strong>: tự bịa thang 1–5 và tự gán trọng số ("Tốc độ = 5, Đẹp CV = 5, Đơn giản = 0") rồi tuyên bố "Phương án C thắng 52–35, toán học chứng minh rồi!" Demo 1 ngay bên dưới chứng minh chỉ cần nhích nhẹ vài trọng số cảm tính là thứ hạng của đúng ba phương án đó lộn ngược hoàn toàn (A→B→C thành C→B→A). Hãy dùng con số cho <em>ngưỡng QAS cứng và phép đo thật</em>, đừng dùng điểm cộng bịa để nguỵ trang thiên kiến thành toán học.</p></div>

<p>Chính các quyết định đang chạy thật trên <code>cuongthai.com</code> cho thấy rõ kỷ luật chọn phương án "ít tệ nhất cho ràng buộc của mình" — mỗi lựa chọn đều có cái giá thật được chủ hệ thống chấp nhận có chủ đích:</p>

<div class="note-ct"><p><strong>Bốn quyết định đánh đổi kiến trúc THẬT đang vận hành trên <code>cuongthai.com</code>:</strong></p>
<ul>
<li><strong>Build ảnh Docker ở máy nhà (12 nhân / 31 GB RAM) → đẩy lên registry → VPS chỉ kéo về và tráo</strong> so với build ngay trên VPS 6 GB: <em>Được</em> hết hẳn lỗi hệ điều hành giết tiến trình vì cạn RAM (<code>exit 137</code>) khi build song song, và chặn cache build (từng phình <code>7,6 GB</code>) ăn cạn đĩa chứa PostgreSQL. <em>Trả giá</em> phụ thuộc máy nhà + băng thông tải lên và phải giữ kỷ luật chạy script tay.</li>
<li><strong>Một cổng AI duy nhất phân model theo VIỆC bằng biến môi trường + việc AI chạy nền mặc định TẮT</strong> so với dùng một model đắt nhất cho mọi thứ hoặc nhúng SDK rời rạc ở từng module: <em>Được</em> đổi model không cần sửa mã, tách model rẻ cho việc chạy nền/máy đọc khỏi model tốt cho chữ người dùng đọc, và không bị hoá đơn bất ngờ mỗi sáng do quên biến môi trường. <em>Trả giá</em> phải duy trì bảng ánh xạ và đo thật theo từng luồng công việc (vì bảng giá lẻ một lượt không suy ra được giá trong vòng lặp gọi tool, chưa kể token suy luận ẩn hay model không tôn trọng <code>max_tokens</code>).</li>
<li><strong>Một script deploy chạy tay tuần tự</strong> so với tự động deploy mỗi lần <code>git push main</code>: <em>Được</em> chấm dứt triệt để sự cố đua deploy ngày 03/07/2026 &amp; 06/07/2026 (lỗi 500 do schema đi sau ảnh mới, container chết <code>Exited (137)</code> và container mồ côi). <em>Trả giá</em> mất sự tiện lợi "đẩy git là tự lên" cho tới khi quy mô đội đủ lớn để đầu tư hàng đợi CD có khoá chuẩn.</li>
<li><strong>Backend tự rút chữ thuần từ tệp PDF trước khi gửi lên LLM</strong> (vì các model trên cổng không đọc được tệp PDF gốc): <em>Được</em> chạy thống nhất trên mọi model dự phòng của cổng. <em>Trả giá</em> mất bố cục gốc, bảng biểu trực quan và hình ảnh bên trong PDF.</li>
</ul></div>

<p><strong>Góc kẻ xấu — khi mặt khuất chưa phân tích của một đánh đổi biến thành lỗ hổng:</strong> Giả sử đội bạn chọn bừa Phương án B (Redis Cache-Aside) mà không ghi ra kiểu hỏng của nó. Hai đòn tấn công thật đánh thẳng vào mặt khuất của cache:</p>
<ol>
<li><strong>Tấn công phá cache làm cạn tài nguyên (Cache-Busting DoS):</strong> Nếu khoá cache ghép thẳng chuỗi URL thô (kiểu <code>req.originalUrl</code>), kẻ xấu chỉ việc bắn liên tục <code>GET /api/rooms/availability?room=LAB-301&amp;bust=1</code>, <code>?bust=2</code>, <code>?bust=3</code>… Mọi request đều hụt Redis (tỉ lệ trúng <code>0%</code>), dập thẳng xuống PostgreSQL như thường, <em>đồng thời</em> bơm đầy bộ nhớ RAM quý giá trên VPS 6 GB bằng hàng nghìn khoá rác (đo thật ở Demo 2!).</li>
<li><strong>Đua đặt trùng do dữ liệu cũ (TOCTOU — Time-of-Check to Time-of-Use):</strong> Nếu lập trình viên kiểm tra phòng trống từ Redis cũ trước khi chèn bản ghi — mà lại quên ràng buộc <code>UNIQUE(room_code, slot_utc)</code> ở CSDL — kẻ xấu gửi hai lệnh <code>POST /api/bookings</code> song song sẽ cùng đọc thấy "TRỐNG" và làm hỏng toàn vẹn lịch đặt.</li>
</ol>
<p><strong>Cách phòng:</strong> Luôn giữ bất biến dữ liệu tại CSDL nguồn (<code>QAS-1</code>), chuẩn hoá và chỉ cho phép tham số hợp lệ vào khoá cache (allowlist) khi thật sự dùng cache, và — tốt nhất — đừng dựng thêm tầng cache trước khi số đo chứng minh PostgreSQL thật sự cần nó.</p>

<h3>3. Chi phí thay đổi về sau: Cửa một chiều, Cửa hai chiều và Khoảnh khắc trách nhiệm cuối cùng</h3>
<p>Hai phương án có thể cùng vượt qua bộ <code>QAS-1</code>–<code>QAS-6</code> hôm nay, nhưng khác nhau một trời một vực ở một chiều mà người mới ít khi tính tới: <strong>sáu tháng nữa nếu phát hiện mình chọn nhầm, giá phải trả để sửa là bao nhiêu?</strong></p>

<p>Trong các tổ chức kỹ thuật, quyết định thường được tách làm hai nhóm: <strong>Cửa hai chiều (Two-Way Door)</strong> — quyết định đảo ngược rẻ, bạn bước qua thử nghiệm rồi quay lại không đau (như đổi lớp cài đặt nội bộ sau một interface gọn, hoặc đổi model qua biến môi trường) — và <strong>Cửa một chiều (One-Way Door)</strong> — quyết định cực đắt để đảo ngược (như xẻ nguyên khối thành sáu dịch vụ qua mạng với CSDL tách rời, công bố hợp đồng REST v1 cho bên ngoài, hay chốt kiểu khoá chính dị biệt xuyên suốt bốn mươi bảng). Quyết định lan càng rộng, <strong>Đường cong Chi phí Thay đổi (Cost of Change Curve)</strong> dựng đứng càng gắt:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Bảng trắng &amp; ADR</span><span class="lz-v"><strong>Vài phút tới vài giờ.</strong> Xoá một ô trên sơ đồ C4 hay sửa bản nháp ADR gần như không tốn gì — đây là lý do phải phân tích đánh đổi <em>trước khi</em> dựng khung mã nguồn.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Nội bộ một module</span><span class="lz-v"><strong>Vài giờ tới 1–2 ngày (Cửa hai chiều).</strong> Đổi thuật toán, thư viện kiểm dữ liệu, hay đổi <code>SqlIndexedAvailabilityAdapter</code> sang <code>CachedAvailabilityAdapter</code> sau một Cổng nội bộ không đụng dòng nào của bên gọi.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Liên module &amp; API công khai</span><span class="lz-v"><strong>Vài ngày tới vài tuần.</strong> Đổi cấu trúc JSON REST, schema sự kiện hay giao diện giữa các module buộc phải quản lý phiên bản hoặc mở rộng–thu hẹp nhiều bước (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy VPS 5.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Mô hình dữ liệu &amp; Tô-pô triển khai</span><span class="lz-v"><strong>Nhiều tuần tới nhiều tháng (Cửa một chiều).</strong> Di chuyển dữ liệu production đang chạy, gỡ rối CSDL dùng chung hay gom lại một hệ microservices tách quá sớm ngốn trọn cả quý nhân lực.</span></div>
</div>

<p>Hai bài viết kỹ thuật chính thức nổi tiếng trong ngành cho thấy cái giá thật của các quyết định Tầng 4 ngoài đời:</p>
<ul>
<li><strong>Segment — "Goodbye Microservices" (2018, <a href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">blog kỹ thuật chính thức của Segment</a>):</strong> Đội ngũ Segment ban đầu tách đường ống gửi dữ liệu đối tác thành hàng loạt microservices và kho git riêng để cô lập lỗi theo từng đích đến. Theo thời gian, cái giá ẩn cộng dồn: nâng cấp thư viện dùng chung qua hàng chục kho mã, gỡ lỗi nghẽn hàng đợi chéo và gánh nặng vận hành kéo chậm cả đội kỹ sư nhỏ. Đảo ngược cánh Cửa một chiều đó — gom đường ống về lại một dịch vụ và một kho mã — tốn một đợt công sức lớn có chủ đích, nhưng khôi phục mạnh tốc độ phát triển khi kiến trúc khớp lại với ngữ cảnh thật của đội.</li>
<li><strong>Shopify — "Deconstructing the Monolith" (2019, <a href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">blog kỹ thuật chính thức của Shopify</a>):</strong> Khi khối nguyên khối Ruby on Rails phình tới quy mô khổng lồ, Shopify <em>không</em> lao ngay vào cuộc viết lại sang microservices kéo dài nhiều năm với rủi ro di chuyển Tầng 4 cực lớn. Họ chọn con đường ít tệ nhất cho năng suất lập trình viên và chi phí thay đổi: tái cấu trúc thành <strong>modular monolith</strong> (nguyên khối phân mô-đun) có ranh giới thành phần rõ ràng kèm kiểm tra tự động (bạn sẽ thiết kế sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>).</li>
</ul>

<p>Từ đó bạn rút ra một mô hình tư duy cực đắt giá trong kiến trúc phần mềm: <strong>Khoảnh khắc trách nhiệm cuối cùng (Last Responsible Moment — LRM)</strong>. Trì hoãn một quyết định Cửa một chiều tới Khoảnh khắc trách nhiệm cuối cùng <em>không</em> phải là "nước tới chân mới nhảy". Đó là việc chờ tới đúng thời điểm mà <em>cái giá của việc chưa quyết định</em> bắt đầu vượt <em>cái giá của việc quyết định</em> — trong khi chủ động đặt sẵn các <strong>đường nối kiến trúc (architectural seams)</strong> giá rẻ (interface/cổng, ranh giới module sạch, bảng cấu hình) để hôm nay ra hàng nhanh bằng Cửa hai chiều gọn nhẹ, còn ngày mai nâng cấp mượt khi số đo thật lên tiếng.</p>

<p><strong>Nếu… thì sao?</strong> Giả sử LabFlow AI thành công vượt mong đợi: sang năm, Đại học FPT mở rộng từ 500 sinh viên ở một cơ sở lên 15.000 sinh viên ở cả năm cơ sở cùng vào đặt phòng lab tuần thi. Việc chọn Phương án A (Chỉ mục PostgreSQL) ở Sprint 1 có làm ta bế tắc không? <strong>Không — vì ta đi kèm Phương án A hai chốt bảo vệ:</strong> (1) một đường nối sạch <code>RoomAvailabilityPort</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Chương 5 — Kiến trúc Hexagonal</a>) để <code>RoomAvailabilityService</code> không bao giờ import trực tiếp Prisma hay Redis, và (2) một <strong>Ngưỡng kích hoạt xem xét lại (Revisit Trigger)</strong> ghi rõ trong <code>ADR-0010</code>: <em>"Khi <code>GET /api/rooms/availability</code> vượt <code>p95 &gt; 180 ms</code> hoặc CPU PostgreSQL vượt <code>70%</code> trong giờ cao điểm đăng ký, bật <code>CachedAvailabilityAdapter</code> (Phương án B) ngay ở điểm lắp ráp"</em> (composition root — nơi khởi tạo và nối các adapter lúc khởi động ứng dụng, ví dụ <code>server.ts</code> hoặc lớp <code>@Configuration</code> trong Spring). Không hoảng loạn, không sửa dòng nào ở controller, và Năm 1 không phải trả một đồng phức tạp thừa nào.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ngụy biện Chi phí chìm (Sunk Cost Fallacy) và Thiết kế theo CV (Resume-Driven Development — RDD).</strong> Hai cái bẫy tâm lý làm méo sạch phép tính chi phí thay đổi. Thứ nhất, <strong>Thiết kế theo CV</strong>: nhồi Kafka, Elasticsearch và 6 microservices vào đồ án SWP391 4 sinh viên chỉ vì mấy từ khoá đó trông "oách" khi đi phỏng vấn OJT — tự biến một Cửa hai chiều đơn giản thành cơn ác mộng bảo trì Tầng 4 ngay sát tuần bảo vệ. Thứ hai, <strong>Ngụy biện Chi phí chìm</strong>: cố ôm một kiến trúc đang hành hạ cả nhóm chỉ vì <em>"nhưng tụi mình lỡ bỏ ba tuần dựng nó rồi!"</em> Ba tuần đã bỏ đi là mất vĩnh viễn rồi; câu hỏi duy nhất có lý trí là <strong>từ hôm nay trở về sau, cách nào ít tốn hơn</strong> — tiếp tục chịu trận suốt mười hai tháng tới, hay bỏ ba ngày quay về phương án ít tệ nhất ngay lúc này.</p></div>

<h3>4. Chạy thử từng bước: vạch trần bẫy trọng số, đo thật Index vs. Cache và kiểm đường nối Cửa hai chiều</h3>
<p>Cả bốn kịch bản dưới đây đều chạy ngay trên máy bạn mà không cần cài thêm gói nào trên Node 22+ (chạy thẳng tệp <code>.ts</code> mặc định từ Node <code>22.18</code> / <code>23.6+</code>; bản Node 22 cũ hơn truyền thêm cờ <code>--experimental-strip-types</code>; <code>node:sqlite</code> dùng không cần cờ từ Node <code>22.13+</code>) và JDK 21.</p>

<h4>Demo 1 — Bảng Phương án &amp; Hệ quả LabFlow + Bộ vạch trần bẫy chấm điểm trọng số</h4>
<p>Chạy Demo 1 để in ra đánh giá ba phương án thật của LabFlow AI và xem tận mắt cách chỉ đổi vài trọng số cảm tính đã lật ngược hoàn toàn "kẻ chiến thắng toán học" từ Phương án A sang Phương án C:</p>
<pre><code class="language-bash">node chay/swarch-1-4-danh-doi/01-tradeoff-matrix-qas.ts</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-1-4-danh-doi/01-tradeoff-matrix-qas.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Đúng 3 phương án đánh giá qua 2 bộ trọng số — chứng minh trọng số cảm tính có thể ép ra bất kỳ kết quả nào</span>
evaluateWeighted('Profile 1 — LabFlow Reality (1 VPS 6GB, 4-student team, QAS-1 Driving #1)', {
  simplicity: 3,
  peakReadSpeed: 2,
  consistency: 4,
  opsCost: 3,
  resumeHype: 0,
});

evaluateWeighted('Profile 2 — Resume-Driven Bias (over-weighting raw speed + trendy stack)', {
  simplicity: 0,
  peakReadSpeed: 5,
  consistency: 1,
  opsCost: 0,
  resumeHype: 5,
});</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1 — kết quả logic xác định; thang điểm 1–5 là giả định sư phạm minh bạch để bạn tự sửa theo dự án mình):</p>
<div class="out">=== LabFlow AI — Options &amp; Consequences Matrix (GET /api/rooms/availability) ===

[Option A] PostgreSQL Composite Index (behind Reader Port) + HTTP ETag
  Hard QAS Check : QAS-1=PASS | QAS-6=PASS | VPS 6GB=LOW_OVERHEAD | Door=TWO_WAY_DOOR
  Gains          : Zero stale slot reads, 0 extra cache invalidation bugs, minimal RAM on 6 GB VPS
  Costs          : Every read hits PostgreSQL; write-heavy bursts share DB CPU with read queries
  Failure Mode   : DB CPU saturates if read traffic scales 10x beyond 500 concurrent students
  Revisit Trigger: Activate Option B if GET /api/rooms/availability p95 &gt; 180 ms or DB CPU &gt; 70%

[Option B] Redis Cache-Aside (30s TTL) + Write Invalidation
  Hard QAS Check : QAS-1=RISK | QAS-6=PASS_FAST | VPS 6GB=MEDIUM_OVERHEAD | Door=HARDER_TO_REVERSE
  Gains          : Sub-millisecond cache hits; shields PostgreSQL during extreme read spikes
  Costs          : Stale-slot window on invalidation failure; cache stampede &amp; cache-busting risk; extra RAM
  Failure Mode   : Stale "AVAILABLE" slots trigger 409 storms; unnormalized params flood RAM &amp; DB
  Revisit Trigger: Re-evaluate if invalidation bugs cause &gt; 1% user-facing 409 retries or OOM pressure

[Option C] Async CQRS Read Projection via Event Queue
  Hard QAS Check : QAS-1=RISK | QAS-6=PASS_FAST | VPS 6GB=HIGH_OVERHEAD | Door=ONE_WAY_DOOR
  Gains          : Independent read/write scaling for multi-campus workloads with complex analytics views
  Costs          : Eventual consistency lag, worker + queue ops overhead, high dev effort for 4-student team
  Failure Mode   : Projection worker stalls or falls behind; UI shows outdated room schedules for seconds/minutes
  Revisit Trigger: Only consider if LabFlow expands to multi-campus scale with separate read/write SLOs

=== Why Weighted Matrices Alone Can Lie (Same 3 Options, Tweaked Weights) ===

--- Weighted Scoring Simulation: Profile 1 — LabFlow Reality (1 VPS 6GB, 4-student team, QAS-1 Driving #1) ---
  Option A  | Score= 58 | PostgreSQL Composite Index (behind Reader Port) + HTTP ETag
  Option B  | Score= 40 | Redis Cache-Aside (30s TTL) + Write Invalidation
  Option C  | Score= 24 | Async CQRS Read Projection via Event Queue
  =&gt; "Winner" under this weight profile: Option A

--- Weighted Scoring Simulation: Profile 2 — Resume-Driven Bias (over-weighting raw speed + trendy stack) ---
  Option C  | Score= 52 | Async CQRS Read Projection via Event Queue
  Option B  | Score= 48 | Redis Cache-Aside (30s TTL) + Write Invalidation
  Option A  | Score= 35 | PostgreSQL Composite Index (behind Reader Port) + HTTP ETag
  =&gt; "Winner" under this weight profile: Option C

Takeaway: Never let arbitrary point totals hide hard QAS constraints or failure modes.
Least-worst choice today for LabFlow AI: Option A (keeps Two-Way Door open via Reader Port).</div>

<h4>Demo 2 — Đo thật đánh đổi trên <code>node:sqlite</code>: Phương án A (Chỉ mục tổng hợp) vs. Phương án B (Cache-Aside) &amp; Đòn phá cache</h4>
<p>Đừng bao giờ cãi nhau suông về tốc độ vs. tính nhất quán khi bạn có thể đo thật cả hai trong một giây. Demo 2 nạp <strong>30.000 dòng đặt phòng</strong> kèm chỉ mục <code>UNIQUE(room_code, slot_utc)</code> vào <code>node:sqlite</code> rồi chạy 500 lượt đọc qua ba kịch bản tải: (1) Phương án A đọc thẳng qua chỉ mục khi có lệnh đặt phòng chen ngang, (2) Phương án B Cache-Aside khi một lần xoá cache bị sót, và (3) Phương án B bị kẻ xấu dội chuỗi tham số phá cache <code>?bust=i</code>:</p>
<pre><code class="language-bash">node --no-warnings chay/swarch-1-4-danh-doi/02-index-vs-cache-tradeoff.ts</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-1-4-danh-doi/02-index-vs-cache-tradeoff.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Tải 2: Cache-Aside (TTL 30 giây) — trúng cache siêu nhanh, nhưng trả 300/300 lượt dữ liệu cũ khi sót xoá cache</span>
for (let i = 0; i &lt; 500; i++) {
  simulatedNowMs += 20;
  if (i === slotBookedAtIter) {
    insertStmt.run(TARGET_ROOM, TARGET_SLOT, 'SE189999');
  }
  const key = &#96;&#36;{TARGET_ROOM}|&#36;{TARGET_SLOT}&#96;;
  const hit = cache.get(key);
  let observedAvailable: boolean;
  if (hit &amp;&amp; hit.expiresAt &gt; simulatedNowMs) {
    optionBCacheHits++;
    observedAvailable = hit.available;
  } else {
    const row = checkSlotStmt.get(TARGET_ROOM, TARGET_SLOT);
    observedAvailable = row === undefined;
    cache.set(key, { available: observedAvailable, expiresAt: simulatedNowMs + 30_000 });
  }
  if (observedAvailable !== (i &lt; slotBookedAtIter)) optionBStaleReads++;
}</code></pre>

<p>Output thật của một lần chạy đo trên máy soạn (macOS arm64, Node v26.8.1 — con số độ trễ trên máy bạn sẽ khác):</p>
<div class="out">=== LabFlow AI — Real Trade-off Benchmark on node:sqlite (30,000 bookings, 500 reads/run) ===
Option A: Indexed SQL Direct Read          | p50=0.0008 ms | p95=0.0012 ms | p99=0.0068 ms
Option B: Cache-Aside (30s TTL)            | p50=0.0001 ms | p95=0.0001 ms | p99=0.0002 ms
Option B under Cache-Busting Attack        | p50=0.0011 ms | p95=0.0018 ms | p99=0.0249 ms

=== Consistency &amp; Abuse Trade-off Summary ===
Option A | Stale reads after booking commit: 0/300 | Extra cache keys in RAM: 0
Option B | Stale reads after missed inval. : 300/300 | Cache hits: 499/500
Attack   | Cache hits under ?bust=i flood  : 0/500 (0%) | Junk keys leaked in RAM: 500
Verdict  : Option A already crushes QAS-6 (&lt;= 250 ms) with 0 stale reads and 0 cache RAM overhead.</div>

<p>Nhìn kỹ ba dòng số đo đó — cả bài học nằm gọn trên một màn hình! Đúng là ở phép đo trong bộ nhớ, lượt trúng cache của Phương án B (<code>p95 = 0.0001 ms</code>) nhanh hơn truy vấn có chỉ mục của Phương án A (<code>p95 = 0.0012 ms</code>). Nhưng Phương án A vốn đã thấp hơn hàng trăm lần so với ngưỡng <code>QAS-6</code> (<code>&lt;= 250 ms</code> kể cả cộng độ trễ mạng và JSON), đạt <strong><code>0/300</code> lượt đọc dữ liệu cũ</strong>, tốn <strong><code>0</code> khoá RAM thêm</strong>, và khi gặp đòn tấn công <code>?bust=i</code> thì Phương án B thậm chí chạy <strong>chậm hơn</strong> cả Phương án A (<code>p95 = 0.0018 ms</code> so với <code>0.0012 ms</code>) trong khi làm rò rỉ 500 khoá rác vào RAM!</p>

<h4>Demo 3 — Kiểm thử đường nối Cửa hai chiều &amp; Tự động hoá cổng kiểm ADR Cửa một chiều (<code>node:test</code>)</h4>
<p>Để chứng minh chọn Phương án A hôm nay <em>không</em> khoá chết tương lai, ta tách đường đọc của LabFlow thành ba tệp nhỏ trong <code>chay/swarch-1-4-danh-doi/labflow-seam/</code> (<code>port.ts</code>, <code>adapters.ts</code>, <code>service.ts</code>). Demo 3 chạy hai bài test tự động: (1) tráo từ <code>SqlIndexedAvailabilityAdapter</code> sang <code>CachedAvailabilityAdapter</code> với <strong>0 dòng sửa</strong> trong <code>RoomAvailabilityService</code>, và (2) một cổng kiểm quản trị tự động từ chối mọi đề xuất Cửa một chiều thiếu phương án thay thế thật, thiếu hệ quả tiêu cực hoặc thiếu ngưỡng xem xét lại:</p>
<pre><code class="language-bash">node --no-warnings --test chay/swarch-1-4-danh-doi/03-reversibility-cost-guard.test.ts</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-1-4-danh-doi/03-reversibility-cost-guard.test.ts</code>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Phân loại Cửa một chiều vs Cửa hai chiều và ép sự trung thực đánh đổi ngay trong CI</span>
function classifyDoor(p: DecisionProposal): 'ONE_WAY_DOOR' | 'TWO_WAY_DOOR' {
  return p.touchesSharedSchemaOrPublicContract || p.touchesDeploymentTopology
    ? 'ONE_WAY_DOOR'
    : 'TWO_WAY_DOOR';
}

function validateDecisionRecord(p: DecisionProposal): string[] {
  const errors: string[] = [];
  if (p.genuineAlternativesCount &lt; 2) {
    errors.push('Strawman risk: must compare at least 2 genuine alternatives besides the chosen option');
  }
  if (p.negativeConsequences.length === 0) {
    errors.push('Missing trade-off honesty: every decision must list at least 1 accepted negative consequence');
  }
  if (classifyDoor(p) === 'ONE_WAY_DOOR' &amp;&amp; p.revisitTrigger.trim().length &lt; 15) {
    errors.push('One-Way Door requires a measurable revisit/migration trigger or exit strategy');
  }
  return errors;
}</code></pre>

<p>Output thật của một lần chạy đo trên máy soạn (macOS arm64, Node v26.8.1 — thời gian chạy test trên máy bạn sẽ khác):</p>
<div class="out">[SEAM PASS] Option A -&gt; Option B swap required 0 edits to RoomAvailabilityService | DB queries=3
[GATE PASS] ADR-0010 (TWO_WAY_DOOR) ACCEPTED | BAD-ADR-99 (ONE_WAY_DOOR) REJECTED (3 violations)
✔ Two-Way Door Seam: swapping Option A (Indexed SQL) -&gt; Option B (Cache-Aside) touches 0 lines in RoomAvailabilityService (0.816791ms)
✔ Trade-off Governance Gate: accepts honest ADR-0010 and rejects strawman / zero-consequence One-Way Door (0.150083ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 91.909041</div>

<h4>Bên Spring Boot &amp; Java 21 tương đương (bộ đánh giá chạy thật trên JDK 21 + minh hoạ đường nối <code>@ConditionalOnProperty</code>)</h4>
<p>Ở Java 21, bạn mô hình hoá các phương án và mức độ đảo ngược rất gọn bằng <code>record</code> cùng biểu thức <code>switch</code> vét cạn. Chạy thẳng Demo 4 bằng JDK 21:</p>
<pre><code class="language-bash">java chay/swarch-1-4-danh-doi/04-JavaTradeoffEvaluator.java</code></pre>

<p>Đoạn cốt lõi trong <code>chay/swarch-1-4-danh-doi/04-JavaTradeoffEvaluator.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// Java 21 record + switch vét cạn kiểm ngưỡng QAS cứng và mức độ đảo ngược của từng phương án</span>
static String evaluate(ArchOption opt) {
    if (!opt.passesQas1Integrity() || !opt.passesQas6Latency()) {
        return "DISQUALIFIED (violates hard QAS bar)";
    }
    return switch (opt.doorType()) {
        case TWO_WAY_DOOR -&gt; opt.fitsSingle6GbVps()
                ? "RECOMMENDED_NOW (Least-worst + cheap to evolve later)"
                : "DEFER (exceeds 6 GB VPS budget)";
        case HARDER_TO_REVERSE -&gt; opt.fitsSingle6GbVps()
                ? "DEFER_UNTIL_TRIGGER (Keep behind Port; activate only on real load)"
                : "DEFER (extra ops &amp; RAM cost)";
        case ONE_WAY_DOOR -&gt; opt.fitsSingle6GbVps()
                ? "REQUIRES_SENIOR_RFC (High reversal cost — prove trigger first)"
                : "REJECT_FOR_CURRENT_CONTEXT (High reversal cost + exceeds VPS budget)";
    };
}</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">=== Java 21 Counterpart: Trade-off &amp; Reversibility Evaluator ===
[OPT-A] PostgreSQL Composite Index + Reader Port   | TWO_WAY_DOOR      -&gt; RECOMMENDED_NOW (Least-worst + cheap to evolve later)
[OPT-B] Redis Cache-Aside (30s TTL)                | HARDER_TO_REVERSE -&gt; DEFER_UNTIL_TRIGGER (Keep behind Port; activate only on real load)
[OPT-C] Async CQRS Read Projection + Queue         | ONE_WAY_DOOR      -&gt; REJECT_FOR_CURRENT_CONTEXT (High reversal cost + exceeds VPS budget)</div>

<p>Trong một ứng dụng Spring Boot hoàn chỉnh, đúng đường nối Decorator Cửa hai chiều ở Demo 3 được gắn bằng một interface Java (<code>RoomAvailabilityPort</code>) kết hợp <code>@Primary</code> và <code>@ConditionalOnProperty</code>: <code>JdbcIndexedAvailabilityAdapter</code> luôn hoạt động với <code>@Repository</code>, còn khi cần bật Phương án B chỉ phải đổi đúng một dòng cấu hình trong <code>application.yml</code> để kích hoạt bộ bọc <code>@Primary</code> <code>RedisCachedAvailabilityAdapter</code> mà không sửa dòng nào của controller. <em>(Đoạn này không chạy trong bài — cần dự án Spring Boot + Spring Data Redis; hành vi tráo adapter với 0 dòng sửa service tương đương đã chạy thật ở Demo 3 phía trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Minh hoạ đường nối Cửa hai chiều trong Spring Boot bằng @Primary + @ConditionalOnProperty (không chạy ở đây)</span>
public interface RoomAvailabilityPort {
    boolean isSlotAvailable(String roomCode, String slotUtc);
}

@Repository
public class JdbcIndexedAvailabilityAdapter implements RoomAvailabilityPort {
    private final JdbcTemplate jdbc;
    public JdbcIndexedAvailabilityAdapter(JdbcTemplate jdbc) { this.jdbc = jdbc; }
    public boolean isSlotAvailable(String roomCode, String slotUtc) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM bookings WHERE room_code = ? AND slot_utc = ?",
                Integer.class, roomCode, slotUtc);
        return count == null || count == 0;
    }
}

@Service
@Primary
@ConditionalOnProperty(name = "labflow.availability.cache-enabled", havingValue = "true")
public class RedisCachedAvailabilityAdapter implements RoomAvailabilityPort {
    private final JdbcIndexedAvailabilityAdapter sqlAdapter;
    private final StringRedisTemplate redis;

    public RedisCachedAvailabilityAdapter(JdbcIndexedAvailabilityAdapter sqlAdapter, StringRedisTemplate redis) {
        this.sqlAdapter = sqlAdapter;
        this.redis = redis;
    }

    // Chỉ bật khi Ngưỡng xem xét lại trong ADR-0010 kích hoạt (p95 &gt; 180 ms hoặc CPU DB &gt; 70%)
    public boolean isSlotAvailable(String roomCode, String slotUtc) {
        String key = "avail:" + roomCode + ":" + slotUtc; // Khoá chuẩn hoá (chặn DoS ?bust=i)
        String cached = redis.opsForValue().get(key);
        if (cached != null) return Boolean.parseBoolean(cached);
        boolean available = sqlAdapter.isSlotAvailable(roomCode, slotUtc);
        redis.opsForValue().set(key, Boolean.toString(available), Duration.ofSeconds(30));
        return available;
    }
}</code></pre>

<h3>5. Đánh đổi của chính việc phân tích đánh đổi — và mẫu ADR-0010 hoàn chỉnh cho LabFlow AI</h3>
<p>Ngay cả việc lập bảng phân tích đánh đổi bài bản cũng tuân theo Định luật Thứ nhất — có được, có mất và có chỗ không nên dùng:</p>
<ul>
<li><strong>Được gì:</strong> Quyết định minh bạch, bảo vệ vững trước hội đồng đồ án ("Vì sao nhóm em không dùng Redis/Kafka ở đây?"), lộ rõ kiểu hỏng trước khi lên production, và có ngưỡng xem xét lại bằng số để chặn tối ưu sớm.</li>
<li><strong>Mất gì:</strong> Tốn 1–2 giờ nghiên cứu kỹ thuật (hoặc viết một bài đo nhanh như Demo 2) để đánh giá công bằng ba phương án thay vì nhảy vào code ngay.</li>
<li><strong>Khi nào KHÔNG nên lập bảng 3 phương án + ADR đầy đủ:</strong> Các Cửa hai chiều nhỏ trong nội bộ một tệp (đặt tên hàm phụ, chỉnh khoảng cách nút bấm, chọn thư viện định dạng ngày ẩn sau một hàm bọc). Hãy dành bảng đánh đổi trang trọng cho những quyết định chạm tới <code>QAS-1</code>–<code>QAS-6</code>, schema dùng chung, hợp đồng API hay tô-pô triển khai.</li>
</ul>

<p>Nối tiếp chuỗi bản ghi quyết định của LabFlow AI ngay sau <code>ADR-0009</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>), dưới đây là mẫu <strong>ADR-0010</strong> hoàn chỉnh bạn có thể chép sửa thẳng cho đồ án của mình (bạn sẽ học sâu về mẫu MADR, vòng đời và review ADR ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a>):</p>
<pre><code class="language-text"># ADR-0010: Phục vụ tra cứu phòng trống qua PostgreSQL có chỉ mục sau Cổng đọc (Trì hoãn Redis Read Cache)

- Trạng thái (Status): Đã chấp thuận (Accepted · 2026-12-02)
- Người quyết định (Deciders): Nhóm đồ án LabFlow (Backend, Frontend, Tech Lead)
- Liên quan (Related): ADR-0008 (Top 3 Đặc tính chủ đạo), ADR-0009 (QAS-1, QAS-3, QAS-6)

## Bối cảnh (Context)
LabFlow AI cần phục vụ GET /api/rooms/availability trong đợt cao điểm 500 sinh viên đăng ký
cùng lúc trên 30.000 dòng đặt phòng, chạy trên một VPS 6 GB RAM (QAS-6: p95 &lt;= 250 ms,
p99 &lt;= 600 ms), đồng thời giữ toàn vẹn đặt phòng tuyệt đối (QAS-1: 0 đặt trùng / không tạo
bão nhầm lẫn do lịch cũ) và giữ vận hành gọn nhẹ cho đội 4 sinh viên (QAS-3).

## Các phương án đã cân nhắc (Options Considered)
1. Phương án A (Được chọn) — Chỉ mục tổng hợp PostgreSQL trên (room_code, slot_utc) nằm sau
   interface RoomAvailabilityPort + xác thực lại HTTP ETag / If-None-Match
   (Cache-Control: no-cache, trả 304 Not Modified) ở rìa HTTP.
   - Được: 0 lượt đọc dữ liệu cũ, tốn ít RAM nhất trên VPS 6 GB, miễn nhiễm tấn công phá cache
     bằng tham số rác, là Cửa hai chiều (Two-Way Door).
   - Trả giá: Mọi lượt đọc đều chạm CPU PostgreSQL; chia sẻ tải CSDL với các lệnh ghi đặt phòng.
2. Phương án B (Trì hoãn) — Redis Cache-Aside (TTL 30 giây) + xoá khoá khi ghi.
   - Được: Trúng cache dưới 1 ms; chắn bớt tải đọc cho PostgreSQL khi lượng truy vấn tăng đột biến.
   - Trả giá: Có cửa sổ hiện phòng cũ nếu lệnh xoá cache lỗi/trễ (gây bão lỗi 409), rủi ro tràn RAM
     khi bị phá cache, thêm mã nguồn xoá cache cần kiểm thử và vận hành.
3. Phương án C (Loại cho ngữ cảnh hiện tại) — Bảng đọc CQRS bất đồng bộ qua hàng đợi sự kiện.
   - Được: Tách tải đọc/ghi độc lập cho bài toán mở rộng nhiều cơ sở kèm bảng thống kê phức tạp.
   - Trả giá: Độ trễ nhất quán cuối cùng, thêm gánh nặng vận hành hàng đợi/worker trên VPS 6 GB,
     độ phức tạp Cửa một chiều (One-Way Door).

## Quyết định (Decision)
Áp dụng Phương án A ngay hôm nay và khoá chặt đường nối RoomAvailabilityPort để
RoomAvailabilityService cùng tầng HTTP controller không bao giờ import trực tiếp client SQL hay Redis.

## Hệ quả (Consequences)
- Tích cực: Đáp ứng QAS-1 và QAS-6 với độ phức tạp vận hành và mức chiếm RAM thấp nhất.
- Tiêu cực (chấp nhận có chủ đích): Lưu lượng đọc dùng chung CPU PostgreSQL với lưu lượng ghi;
  chưa có lớp đệm RAM dưới 1 ms nếu lượng truy cập toàn trường tăng gấp 10 lần đột ngột.

## Ngưỡng xem xét lại (Revisit Trigger)
CHỈ bật Phương án B phía sau RoomAvailabilityPort (0 dòng sửa controller) KHI số đo production
cho thấy GET /api/rooms/availability có p95 &gt; 180 ms HOẶC CPU PostgreSQL &gt; 70% kéo dài trong
các đợt cao điểm đăng ký phòng.</code></pre>

<h3>6. Ở công ty làm thế nào</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phân loại Cửa trước tiên</span><span class="lz-d">Tech lead tách nhanh <strong>Cửa hai chiều</strong> (duyệt nhanh ngay trong PR thường) khỏi <strong>Cửa một chiều</strong> (bắt buộc có RFC/ADR với ≥ 2 phương án thật trước khi code — xem tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Bài 2.5</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Bài 12.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bắt buộc có mục "Vì sao không chọn X?"</span><span class="lz-d">Ở các đội kỹ thuật chín muồi, một bản thiết kế thiếu mục <em>Phương án bị loại &amp; Hệ quả tiêu cực</em> sẽ bị trả về không đọc — vì giấu nhược điểm nghĩa là bạn chưa hiểu thiết kế của chính mình.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nói ngôn ngữ của PM &amp; Khách hàng</span><span class="lz-d">Ở công ty outsourcing (như FPT Software), đừng thuyết phục kiểu "Phương án A sạch hơn". Hãy dịch hệ quả sang <strong>Tiến độ, Chi phí, Rủi ro và Khả năng đảo ngược</strong>: "Phương án A ra hàng sớm hơn 2 tuần, không lỗi lịch cũ, và khi tải vượt 180 ms thì thêm Redis trong 2 ngày."</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gắn Ngưỡng xem xét lại vào giám sát</span><span class="lz-d">Nối ngưỡng trong ADR thẳng vào dashboard/cảnh báo thật để đội nâng cấp từ Phương án A lên Phương án B theo bằng chứng production chứ không theo lời đồn hành lang.</span></div>
</div>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / OJT] "Đồng đội em nói: 'Công ty lớn nào cũng dùng Redis cache truy vấn CSDL, nên mình phải lắp Redis cho API xem phòng trống của LabFlow ngay từ bây giờ.' Em phản hồi thế nào theo tư duy đánh đổi?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Em sẽ trao đổi rằng trong kiến trúc không có lựa chọn 'tốt nhất' cho mọi nơi — chỉ có phương án ít tệ nhất cho ngữ cảnh hiện tại. Thêm Redis được lượt đọc lặp lại nhanh hơn và giảm tải CPU PostgreSQL, nhưng phải trả giá bằng RAM thêm trên VPS 6 GB, code xoá cache, rủi ro hiện phòng trống cũ khi xoá cache trễ, và rủi ro tấn công phá cache. Trước hết tụi em đo thử chỉ mục tổng hợp PostgreSQL trên 30.000 dòng so với ngưỡng <code>QAS-6</code> (<code>p95 &lt;= 250 ms</code>). Nếu SQL có chỉ mục đã dư chuẩn, tụi em bọc sau interface <code>RoomAvailabilityPort</code> (Cửa hai chiều) và ghi rõ ngưỡng kích hoạt — chỉ bật Redis khi <code>p95 &gt; 180 ms</code> hoặc CPU CSDL vượt 70%."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Thế tạo thêm một interface có phải trừu tượng hoá sớm không?" → Một interface chỉ một phương thức chỉ tốn khoảng mười dòng code và không tốn chi phí lúc chạy, nhưng đổi lại giữ cho việc nâng cấp sau này không phải sửa controller hay nghiệp vụ.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời cộc lốc "Redis thừa lắm, không cần đâu" mà không nêu được Redis mua được gì, trả giá gì, và khi nào (ngưỡng số nào) thì <em>nên</em> dùng nó.</li>
  </ul>
</li>
<li><strong>[Fresher / 1–2 năm] "Khác biệt giữa một đánh đổi kiến trúc thật với một quyết định tồi bị nguỵ trang là gì? Cho một ví dụ backend cụ thể."</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Đánh đổi thật nằm trên biên đánh đổi, nơi kéo một phẩm chất lên thì bắt buộc phẩm chất khác chịu thiệt — ví dụ cache lịch phòng giảm tải CPU CSDL nhưng chấp nhận cửa sổ dữ liệu cũ và độ phức tạp xoá cache. Quyết định tồi bị nguỵ trang là trường hợp bị trội hoàn toàn (strict dominance): bạn chịu thiệt mà chẳng mua lại được lợi ích đáng kể nào — như quên tạo chỉ mục trên <code>(room_code, slot_utc)</code> làm quét toàn bảng 30.000 dòng, hay nối chuỗi SQL trần. Thêm đúng chỉ mục đó hoặc dùng câu lệnh tham số hoá sửa dứt điểm vấn đề với chi phí gần như không đáng kể; gọi việc quên index là 'đánh đổi để schema đơn giản' chỉ là bao biện."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Thế thêm chỉ mục có <em>chút</em> đánh đổi nào không?" → Có, mỗi chỉ mục thêm vào làm chậm nhẹ lệnh <code>INSERT/UPDATE</code> và tốn thêm đĩa/RAM — vì vậy ta chỉ tạo chỉ mục khớp truy vấn thật chứ không đánh chỉ mục tràn lan mọi cột.</li>
  <li><em>Lỗi hay gặp:</em> Cho rằng mọi quyết định kỹ thuật đều "có lợi có hại như nhau" và không phân biệt nổi vệ sinh kỹ thuật cơ bản với đánh đổi kiến trúc thật.</li>
  </ul>
</li>
<li><strong>[1–2 năm] "Vì sao nhiều kiến trúc sư lâu năm không tin bảng chấm điểm trọng số (kiểu Phương án A = 78 điểm, Phương án B = 81 điểm) khi chọn kiến trúc?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Vì hai lý do. Thứ nhất, bảng trọng số tạo ảo giác khách quan bằng toán học trong khi cả thang điểm 1–5 lẫn trọng số đều cảm tính — như Demo 1 chứng minh, nhích hai trọng số là thứ hạng lộn ngược từ Phương án A sang Phương án C. Thứ hai, một con số tổng có thể che lấp lỗi vi phạm ràng buộc cứng (ví dụ một phương án điểm cao ở 'tốc độ' và 'công nghệ hot' nhưng vượt RAM VPS 6 GB hoặc vỡ toàn vẹn <code>QAS-1</code>). Cách làm vững hơn là loại trước các phương án trượt ngưỡng QAS cứng, rồi so sánh định tính các phương án còn lại theo được/mất, kiểu hỏng và chi phí đảo ngược."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Vậy có lúc nào bảng so sánh vẫn hữu ích không?" → Có chứ! Bảng Phương án &amp; Hệ quả định tính (như Mục 2) ép cả đội soi đủ mọi phương án trên cùng các trục tiêu chí — chỉ cần bỏ cột tổng điểm cảm tính đi là được.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời "lập bảng mất thời gian" thay vì chỉ ra lỗi thao túng trọng số và lỗi con số tổng che khuất ràng buộc cứng.</li>
  </ul>
</li>
<li><strong>[3+ năm / Senior] "Bạn quyết định thế nào giữa việc làm phương án đơn giản hôm nay hay đầu tư sớm cho kiến trúc chịu tải lớn — quản trị chi phí thay đổi về sau thế nào để không thiết kế quá tay?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Tôi phân loại trước xem quyết định đó là <strong>Cửa hai chiều</strong> hay <strong>Cửa một chiều</strong>. Với Cửa hai chiều (tầng cache nội bộ, định tuyến model, cài đặt trong một module), tôi chọn phương án đơn giản nhất thoả mãn bộ QAS hôm nay, đặt nó sau một đường nối sạch (cổng/interface hoặc bảng cấu hình) và ghi rõ <strong>Ngưỡng xem xét lại</strong> bằng số trong ADR — trì hoãn độ phức tạp tới Khoảnh khắc trách nhiệm cuối cùng. Còn với Cửa một chiều thật sự (schema dữ liệu dùng chung, hợp đồng API công khai, tô-pô tách nhiều dịch vụ — nơi việc quay đầu đắt như vụ gom lại của Segment 2018), tôi đầu tư ngay từ đầu vào bản thử nghiệm, review RFC kỹ và kế hoạch di chuyển mở rộng–thu hẹp trước khi chốt."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu các bên liên quan ép chốt Cửa một chiều ngay Ngày 1 vì 'biết đâu sang năm có 10 triệu người dùng' thì sao?" → Tôi đặt lên bàn chi phí hữu hình phải trả ngay hôm nay (trễ ngày ra mắt, rủi ro vận hành trên đội nhỏ) đối chiếu với chi phí dựng một đường nối sạch để nâng cấp mượt khi tăng trưởng thật chạm ngưỡng xem xét lại.</li>
  <li><em>Lỗi hay gặp:</em> Rơi vào một trong hai thái cực — hoặc "lúc nào cũng thiết kế cho quy mô khổng lồ từ Ngày 1" (quá tay), hoặc "chẳng cần nghĩ tương lai, cứ YAGNI (You Aren’t Gonna Need It — chưa cần thì không làm) hết" (bỏ mặc các Cửa một chiều thật sự như schema dữ liệu và hợp đồng API).</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/swarch-1-4-danh-doi/01-tradeoff-matrix-qas.ts</code> và quan sát cách Profile 1 chọn <code>Option A (Score=58)</code> trong khi Profile 2 lật ngược thành <code>Option C (Score=52)</code>. Giờ thêm một <strong>Profile 3</strong> đại diện cho bối cảnh <em>mở rộng 5 cơ sở FPTU</em> (<code>peakReadSpeed: 5</code>, <code>consistency: 1</code>, <code>opsCost: 1</code>, <code>simplicity: 0</code>, <code>resumeHype: 0</code>) và xem ngữ cảnh đẩy <code>Option B (Score=31)</code> vươn lên vượt <code>Option A (Score=30)</code> và <code>Option C (Score=28)</code> một cách chính đáng như thế nào — ngay cả khi <code>resumeHype: 0</code>.</li>
<li>Chạy <code>node --no-warnings chay/swarch-1-4-danh-doi/02-index-vs-cache-tradeoff.ts</code>. Nhìn hai dòng <code>Option B | Stale reads after missed inval.: 300/300</code> và <code>Attack | Junk keys leaked in RAM: 500</code>. Tiếp theo, sửa đòn <strong>Cache-Busting Attack</strong> trong <code>02-index-vs-cache-tradeoff.ts</code> bằng cách bỏ tham số lạ (chuẩn hoá khoá về đúng <code>&#96;&#36;{TARGET_ROOM}|&#36;{TARGET_SLOT}&#96;</code>) rồi chạy lại để thấy tỉ lệ trúng cache nhảy từ <code>0/500 (0%)</code> lên <code>499/500 (99.8%)</code> và khoá rác giảm từ <code>500</code> còn <code>1</code> — xong hoàn nguyên để giữ nguyên demo gốc.</li>
<li>Chạy <code>node --no-warnings --test chay/swarch-1-4-danh-doi/03-reversibility-cost-guard.test.ts</code>. Mở tệp <code>03-reversibility-cost-guard.test.ts</code> và thêm bài test thứ ba kiểm một đề xuất <strong>Cửa một chiều</strong> của chính đồ án bạn (ví dụ chọn UUID hay ID tự tăng cho URL công khai) — cố tình bỏ trống <code>negativeConsequences</code> trước để thấy <code>validateDecisionRecord</code> chặn đỏ, rồi bổ sung nhược điểm trung thực và ngưỡng xem xét lại tới khi cả 3 test xanh.</li>
<li><em>(Tuỳ chọn kiểm tra Java 21)</em> Chạy <code>java chay/swarch-1-4-danh-doi/04-JavaTradeoffEvaluator.java</code> và thêm phương án thứ tư <code>OPT-D</code> đặt <code>passesQas1Integrity = false</code> để xác nhận chương trình in <code>DISQUALIFIED (violates hard QAS bar)</code> bất kể là loại cửa nào.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn đã thấy tận mắt pha lật thứ hạng giữa Profile 1 và Profile 2 ở <code>01-tradeoff-matrix-qas.ts</code>, tự tay vá và kiểm chứng chuẩn hoá khoá chống phá cache ở <code>02-index-vs-cache-tradeoff.ts</code>, và thấy <code>03-reversibility-cost-guard.test.ts</code> bắt lỗi một bản ghi quyết định thiếu trung thực rồi chuyển xanh (<code>pass 3 / fail 0</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">First Law of Software Architecture (Định luật Thứ nhất)</span><span class="v">Nguyên lý của Richards &amp; Ford: mọi thứ trong kiến trúc phần mềm đều là đánh đổi — không có thiết kế "tốt nhất", chỉ có tổ hợp ít tệ nhất cho ngữ cảnh của bạn.</span></div>
<div class="kv"><span class="k">Second Law of Software Architecture (Định luật Thứ hai)</span><span class="v">"Vì sao (Why) quan trọng hơn Như thế nào (How)" — hiểu lý do chọn phương án và cái giá đã chấp nhận quan trọng hơn học thuộc cách nối dây.</span></div>
<div class="kv"><span class="k">Options &amp; Consequences Table (Bảng Phương án &amp; Hệ quả)</span><span class="v">Bảng đối chiếu định tính ≥ 3 phương án thật theo ngưỡng QAS cứng, cái được, cái mất chấp nhận, kiểu hỏng chính và chi phí đảo ngược.</span></div>
<div class="kv"><span class="k">Strawman &amp; Weighted-Score Theater (Phương án bù nhìn &amp; Kịch trọng số)</span><span class="v">Hai phản mẫu dựng phương án yếu giả tạo hoặc chỉnh trọng số 1–5 tuỳ hứng để nguỵ trang thiên kiến thành "kết quả toán học".</span></div>
<div class="kv"><span class="k">One-Way Door vs. Two-Way Door (Cửa một chiều vs. Cửa hai chiều)</span><span class="v">Cách phân loại theo khả năng đảo ngược: tách quyết định đắt giá khó quay đầu (schema, tô-pô, API công khai) khỏi quyết định cục bộ dễ sửa.</span></div>
<div class="kv"><span class="k">Last Responsible Moment (Khoảnh khắc trách nhiệm cuối cùng)</span><span class="v">Trì hoãn các cam kết Cửa một chiều đắt đỏ tới đúng lúc việc không quyết trở nên rủi ro hơn việc quyết, trong khi vẫn giữ đường nối giá rẻ.</span></div>
<div class="kv"><span class="k">Architectural Seam / Port (Đường nối / Cổng kiến trúc)</span><span class="v">Một giao diện ranh giới sạch (như <code>RoomAvailabilityPort</code>) cho phép tráo Phương án A sang Phương án B về sau mà không sửa dòng nào ở bên gọi.</span></div>
<div class="kv"><span class="k">Revisit Trigger (Ngưỡng kích hoạt xem xét lại)</span><span class="v">Mốc số đo cụ thể ghi trong ADR (ví dụ <code>p95 &gt; 180 ms</code> hoặc <code>CPU DB &gt; 70%</code>) quy định chính xác khi nào mở lại quyết định đã hoãn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bỏ hẳn ảo tưởng "best practice": mọi lựa chọn kiến trúc đều đổi phẩm chất này lấy phẩm chất khác, nên việc của bạn là chọn tổ hợp <strong>ít tệ nhất</strong> cho đúng ngữ cảnh (1 VPS 6 GB, đội 4 sinh viên, bộ <code>QAS-1</code>–<code>QAS-6</code>).</li>
<li>Phân biệt rạch ròi <strong>đánh đổi thật</strong> với <strong>thiết kế kém bị nguỵ trang</strong> (những lỗi bị trội hoàn toàn như quên chỉ mục hay nối chuỗi SQL trần) — làm ẩu không bao giờ là đánh đổi.</li>
<li>Luôn đặt tối thiểu <strong>ba phương án thật</strong> vào <strong>Bảng Phương án &amp; Hệ quả</strong> định tính gắn với ngưỡng QAS cứng và kiểu hỏng; đừng tin cột tổng điểm trọng số dễ bị thao túng cho Thiết kế theo CV.</li>
<li>Đo thật trước khi làm phức tạp: phép đo trên <code>node:sqlite</code> cho thấy Phương án A (SQL có chỉ mục) đã vượt xa <code>QAS-6</code> với <code>0/300</code> lượt đọc cũ và <code>0</code> khoá rác phá cache — chưa cần Redis ở Ngày 1.</li>
<li>Quản trị <strong>chi phí thay đổi về sau</strong> bằng cách tách <strong>Cửa hai chiều</strong> khỏi <strong>Cửa một chiều</strong>, trì hoãn cam kết đắt tới <strong>Khoảnh khắc trách nhiệm cuối cùng</strong>, đặt sẵn đường nối sạch (<code>RoomAvailabilityPort</code>) và ghi rõ <strong>Ngưỡng xem xét lại</strong> trong <code>ADR-0010</code>.</li>
<li>Bài kế tiếp: ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">Bài 1.5 — Các loại kiến trúc sư</a>, bạn sẽ thấy ai chịu trách nhiệm ra những quyết định đánh đổi này trong công ty thật (Kiến trúc sư Doanh nghiệp, Giải pháp, Phần mềm và Tech Lead) — và vì sao kiến trúc sư vẫn phải code lẫn thương lượng mỗi ngày (xem thêm <a href="/roadmap/software-architect">Lộ trình Software Architect</a> và <a href="/roadmap/backend">Lộ trình Backend</a>).</li>
</ul>

<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Câu chuyện thực tế cho thấy việc tách microservices quá sớm cộng dồn chi phí vận hành ra sao và vì sao gom lại là lựa chọn ít tệ nhất cho đội của họ.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Cách Shopify cân đo chi phí viết lại microservices với mô hình modular monolith để tối ưu năng suất lập trình viên và chi phí thay đổi.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Cổng tài liệu chính thức hướng dẫn lưu phương án đã cân nhắc, hệ quả tiêu cực được chấp nhận và ngưỡng xem xét lại như ADR-0010.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &amp; James Lewis — Microservices (2014)</span><span class="lc-sub">Bài viết kinh điển phân tích cả lợi ích lẫn cái giá vận hành của kiến trúc phân tán — nền tảng quan trọng cho các quyết định Cửa một chiều.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về chỉ mục B-tree tổng hợp, lập kế hoạch truy vấn và ràng buộc dữ liệu làm chỗ dựa cho Phương án A trong ADR-0010.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Tài liệu chính thức về các mẫu cache, chính sách đẩy bộ nhớ (eviction) và chi phí RAM — cần đọc kỹ trước khi bật Phương án B khi chạm ngưỡng.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — Kinds of architects: enterprise, solution, software, technical lead|||1.5 — Các loại kiến trúc sư: doanh nghiệp, giải pháp, phần mềm, tech lead",
      slug: "swarch-1-5-loai-kien-truc-su",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tách rõ phạm vi, tầm nhìn và đầu ra của 4 vai Enterprise/Solution/Software Architect và Tech Lead (từ đồ án FPTU, OJT FPT Software đến vận hành thật cuongthai.com), chứng minh kiến trúc sư vẫn phải viết code mở đường mà không thành nút cổ chai qua Walking Skeleton & CI fitness test chạy thật, và thực hành kỹ năng mềm phiên dịch đánh đổi kèm ADR-0011.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Architect Roles</span>
<h2>Architecture is a team sport: four architect roles, why architects still code, and why soft skills carry the job</h2>
<p class="lead">Across Lessons <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1</a> to <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a>, you learned what counts as architecture, how to pick the top three driving characteristics, how to write testable six-part quality scenarios, and how to weigh trade-offs honestly in <code>ADR-0010</code>. One practical question closes Chapter 1: <strong>who actually makes which decisions inside a real company — Enterprise Architect, Solution Architect, Software Architect, or Tech Lead — how much code should they still write, and why do communication and negotiation matter more than any framework?</strong></p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-1-vai-tro">Agile Teamwork 0.1 — Team roles</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile Teamwork 9.1 — Outsourcing contracts &amp; BrSE</a>, and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-1-5-doi-mu">Solo 5-Role Project 1.5 — Wearing separate hats</a>: basic Scrum roles (PO, BA, QA, Scrum Master), outsourcing contract models (ODC, Fixed-Price, T&amp;M), and role-hat discipline. We will not re-teach those basics here — instead we dissect the exact scope and deliverables of the four architect roles, prove why an architect must write <em>enabling</em> code without bottlenecking the team, and practise turning technical trade-offs into business language.</p></div>

<h3>1. Scope and deliverables of each role: Enterprise, Solution, Software Architect, and Tech Lead</h3>
<p>Building on the high-level career map you saw in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Start here (2/2)</a>, let us zoom into all four concrete architect roles. When students open Vietnamese and global job boards (or enter OJT at an outsourcing company like FPT Software), they see "Enterprise Architect", "Solution Architect", "Software Architect", and "Tech Lead" used loosely — sometimes even interchangeably. The fastest way to separate them cleanly is an everyday <strong>urban planning and construction analogy</strong>:</p>
<ul>
  <li><strong>Enterprise Architect (EA) = City Urban Planner:</strong> Sets multi-year zoning, power-grid standards, safety regulations, and budget guardrails across <em>dozens of districts</em>. They make sure the whole city connects smoothly; they do <strong>not</strong> choose the kitchen tiles inside one apartment.</li>
  <li><strong>Solution Architect (SA) = Master Project Architect for one mixed-use complex:</strong> Takes one concrete business initiative (say, launching a multi-campus university platform), integrates multiple systems and external vendors, picks the cloud/hosting shape, estimates cost and delivery risk, and aligns the client or sponsor.</li>
  <li><strong>Software Architect (SwA) = Structural Engineer of the software product itself:</strong> Goes deep inside the application codebase across one or several squads — owning module boundaries, hexagonal ports, domain splits, quality attribute scenarios (<code>QAS-1</code>–<code>QAS-6</code>), ADRs, and automated CI fitness checks.</li>
  <li><strong>Technical Lead (Tech Lead) = Site Crew Lead on the construction floor:</strong> Works shoulder-to-shoulder with one squad (typically 4–8 developers) every sprint — writing foundational code, unblocking pull requests, keeping sprint code quality healthy, negotiating technical debt with the PM, and feeding real implementation friction back up to the Software and Solution Architects.</li>
</ul>

<p>Notice the critical principle: <strong>these four roles differ in scope, time horizon, and stakeholders — not in "who is allowed to boss whom around."</strong> A strong Tech Lead and a strong Solution Architect are peers solving different slices of the same system. Look at how the four scopes stack from widest organizational view down to daily squad execution:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Enterprise Architect<br>(Org-wide · 2–5 yrs)</span><span class="lz-v">Aligns technology strategy, security/compliance standards (<strong>SSO</strong> — Single Sign-On, one corporate/campus login across apps; student <strong>PII</strong> — Personally Identifiable Information — data residency), approved tech radar, and cross-department reuse across the <strong>entire organization</strong> (many products and business units).</span></div>
  <div class="lz-layer"><span class="lz-k">Solution Architect<br>(Multi-system · 3–18 mos)</span><span class="lz-v">Designs an <strong>end-to-end solution</strong> for one business problem or client contract: C4 Context/Container, system integrations (<strong>ERP</strong> — Enterprise Resource Planning, the core campus/company operations suite; SSO; LLM gateway), cloud/vendor selection, cost &amp; SLA estimates, and <strong>presales</strong> (pre-contract technical scoping with clients) / <strong>RFP</strong> (Request for Proposal) alignment.</span></div>
  <div class="lz-layer"><span class="lz-k">Software Architect<br>(Product core · 1–12 mos)</span><span class="lz-v">Owns the <strong>internal structural integrity</strong> of one product or platform (1–4 squads): architectural style, bounded contexts, ports/adapters, ADRs, walking skeleton, and CI fitness functions protecting quality attributes.</span></div>
  <div class="lz-layer"><span class="lz-k">Technical Lead<br>(One squad · days–sprints)</span><span class="lz-v">Owns <strong>day-to-day technical execution</strong> inside one squad (4–8 devs): PR reviews, sprint risk triage, unblocking tricky bugs/migrations, mentoring juniors, and surfacing real code constraints to architects.</span></div>
</div>

<p>What about other titles you will spot in job postings — <em>Cloud Architect</em>, <em>Data Architect</em>, <em>Security Architect</em>, or <em>Staff / Principal Engineer</em>? Cloud, Data, and Security Architects are <strong>specialist lenses</strong> that usually operate at the Solution or Enterprise scope for one deep pillar (infrastructure, data pipelines, or threat models). Meanwhile, many product tech companies skip the word "Architect" entirely and give the exact same responsibilities to <strong>Staff Engineer</strong> (similar to Software Architect across 2–4 squads) and <strong>Principal Engineer</strong> (spanning a whole domain or company). Never judge a job by its title alone — always ask about its <em>decision scope and weekly deliverables</em>:</p>

<table>
<thead>
  <tr>
    <th>Role</th>
    <th>Scope &amp; Horizon</th>
    <th>Primary Stakeholders</th>
    <th>Concrete Deliverables</th>
    <th>Hands-on Code</th>
    <th>Where You Meet Them</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Enterprise Architect</strong></td>
    <td>Whole company / university portfolio (2–5 years)</td>
    <td>CIO/CTO, Legal, Security, Finance, Business Unit Heads</td>
    <td>Enterprise standards, reference guardrails, tech radar, compliance &amp; governance policies</td>
    <td>Low (reviews <strong>policy-as-code</strong> — security and compliance rules written as runnable CI checks — rarely writes app features)</td>
    <td>Banks, telecoms, large universities, major outsourcing client headquarters</td>
  </tr>
  <tr>
    <td><strong>Solution Architect</strong></td>
    <td>One multi-system business initiative / client project (3–18 months)</td>
    <td>Client sponsors, PM, BrSE, Sales/Presales, Vendors, Tech Leads</td>
    <td>Solution blueprint (C4 L1/L2), integration map, cloud &amp; vendor <strong>TCO</strong> (Total Cost of Ownership) estimate, RFP response, risk log</td>
    <td>Selective (integration PoCs, vendor/cloud spikes, gateway prototypes)</td>
    <td>Very common at outsourcing firms (FPT Software), cloud providers, <strong>enterprise SI</strong> (System Integrators)</td>
  </tr>
  <tr>
    <td><strong>Software Architect</strong></td>
    <td>One product or core platform across 1–4 squads (1–12 months)</td>
    <td>Product Manager, Tech Leads, Dev Squads, QA, SRE/DevOps</td>
    <td>C4 L2/L3, ADRs (like <code>ADR-0007</code>–<code>0011</code>), QAS &amp; ATAM notes, walking skeleton, CI fitness tests</td>
    <td>Active (~20–40%: ports, walking skeleton, PoCs, CI fitness tests, boundary PRs)</td>
    <td>SaaS/product companies, multi-squad capstone/platform builds</td>
  </tr>
  <tr>
    <td><strong>Technical Lead</strong></td>
    <td>One delivery squad of 4–8 engineers (days to sprints)</td>
    <td>Squad Devs, QA, BA/PO, Sprint PM, Software Architect</td>
    <td>Clean foundational PRs, code reviews, sprint technical breakdown, local spikes, tech-debt log</td>
    <td>High (~50–70%: core foundations, debugging, pairing, PR reviews)</td>
    <td>Every real engineering team — your primary technical mentor during OJT</td>
  </tr>
</tbody>
</table>

<p><strong>How the roles look in your exact world right now:</strong></p>
<ul>
  <li><strong>In your FPTU SWP391 / SEP490 capstone (4–5 students):</strong> Nobody has a full-time Enterprise or Solution Architect job title. Instead, the team uses <strong>role hats</strong> (<a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-1-5-doi-mu">Solo 5-Role Project 1.5</a>): one strong backend student wears the <em>Tech Lead + Software Architect</em> hat for core boundaries and ADRs, while the lecturer and university deployment constraints act as a mini <em>Solution/Enterprise review</em>.</li>
  <li><strong>During OJT / Fresher year at an outsourcing company (e.g., FPT Software):</strong> You will frequently see all four layers in motion on a 20–100 person engagement (<a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-12-4-quy-mo-doanh-nghiep">Enterprise Scale 12.4</a>). The client’s <strong>Enterprise Architect</strong> mandates corporate SSO and data-residency rules; FPT Software’s <strong>Solution Architect</strong> (often partnering with a <strong>BrSE</strong> on Japanese accounts) scopes the cloud/integration proposal; a <strong>Software Architect</strong> defines backend/frontend module contracts across squads; and your squad’s <strong>Tech Lead</strong> reviews your Express or Spring Boot pull requests every afternoon.</li>
</ul>

<div class="note-ct"><strong>Real production proof from cuongthai.com — wearing all four hats cleanly on one 6 GB VPS:</strong>
When you build and operate a solo production system like <strong>cuongthai.com</strong> (Cloudflare → Nginx → Docker Compose on one 6 GB RAM VPS with Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, Cloudflare R2, and an LLM gateway), <em>you</em> wear all four hats. Naming which hat is acting prevents costly blind spots:
<ul>
  <li><strong>Enterprise hat (org-wide policy &amp; financial guardrails):</strong> Setting the two-tier daily LLM money cap (soft cap stops background AI jobs; hard cap stops all calls), keeping background AI jobs <strong>OFF by default</strong> so a forgotten env variable cannot burn money every morning, and enforcing automatic storage + email sandboxes whenever non-production after the <strong>10/10/2026</strong> incident (98 junk test files left on the production R2 bucket, plus an automated run sending real report emails externally and triggering dozens of bounce emails to fake addresses).</li>
  <li><strong>Solution hat (external integration, cost &amp; timeout resilience):</strong> Pairing Cloudflare R2 (zero egress fee) with a single OpenAI-compatible LLM gateway supporting 3-tier automatic failover and a circuit breaker (on <code>401/403</code>, pause that gateway 10 minutes and probe every 30 seconds), plus routing long-running AI jobs via streaming/background paths so Cloudflare’s ~100–125 s timeout (error <code>524</code>) never kills user work.</li>
  <li><strong>Software Architect hat (internal structure &amp; boundaries):</strong> Mapping <strong>LLM models by TASK rather than by module</strong> via an env-driven routing table, designing CT Work’s AI agent membership with timed <em>leases</em> + heartbeats + a 60-second expiry sweeper, and adding a pre-push runtime verification gate after the <strong>18/08/2026</strong> Alpine/musl vs. Prisma glibc outage (API down with <code>502</code> for ~7 minutes despite a green build).</li>
  <li><strong>Tech Lead hat (hands-on delivery &amp; measurement):</strong> Replacing racy push-to-deploy pipelines (<strong>03/07/2026</strong> &amp; <strong>06/07/2026</strong> incidents) and unpinned <code>HEAD</code> pushes (<strong>23/09/2026</strong>, leaking 26 undeployed commits to GitHub) with one sequential SHA-pinned deploy script, adding a post-deploy 404 smoke-test (after <strong>02/07/2026</strong>), and measuring real vs. fake streaming chunks and hidden tool-loop token costs directly in code.</li>
</ul></div>

<p><strong>Security &amp; attacker angle — "Shadow Architecture" in the cracks between roles:</strong> One of the most dangerous security bugs in multi-team companies is not a clever zero-day exploit; it is <strong>responsibility diffusion</strong> across architect roles. Picture LabFlow AI expanding across three university campuses. The <strong>Enterprise Architect</strong> publishes a 40-page PDF stating "all legacy student directory integrations must use least-privilege scoped tokens and audit logging." The <strong>Solution Architect</strong> draws a clean box arrow <code>LabFlow → Legacy Student API</code> on a kickoff slide. The <strong>Software Architect</strong> assumes the squad will wire a gateway. Under Friday sprint pressure, a developer grabs a shared <code>SHARED_SUPER_ADMIN_KEY</code> from an old wiki, pastes it into a shortcut file, and imports <code>equipment/internal/db.ts</code> directly to ship faster. If an attacker compromises a single log file or dev laptop, that unscoped super-admin key exposes <em>every student record in the university</em>. Notice how Demo 3 below closes this exact crack: instead of leaving policies in PDFs, the architects encode both the Enterprise credential rule and the Software module boundary into one automated CI test.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating architect titles as a boss hierarchy (or letting wider scope dictate local code).</strong> When an Enterprise Architect tries to approve variable naming inside a squad’s utility file (<code>DEC-05</code> in Demo 1), delivery grinds to a halt. Conversely, when a Tech Lead quietly picks an unapproved cloud vendor or copies a shared admin key without consulting Solution/Enterprise guardrails, security and cost explode. Match every decision to its true blast radius — and write decision rights down explicitly.</p></div>

<h3>2. Architects still have to code — without becoming the team’s bottleneck</h3>
<p>If there is one caricature that ruins the reputation of software architects, it is the <strong>Ivory Tower Architect</strong> — someone who stopped reading code, tests, and production logs years ago, yet still hands down rigid 60-slide mandates from an upper floor. Think of a <strong>chief surgeon who never enters an operating room anymore</strong>, or a bridge designer who never inspects real steel or soil samples: their blueprints look gorgeous on a projector and crack the moment builders touch real materials.</p>

<p>Real production evidence proves the point. On <strong>cuongthai.com</strong>, reading vendor pricing tables on slides would have led any non-coding architect to pick the "cheapest" LLM model by unit price. Only hands-on measurement in real code uncovered that a cheaper per-token model cost <em>several times more</em> inside an agent tool-calling loop (because the gateway injected thousands of hidden tokens per round), that another model ignored <code>max_tokens</code> completely (defeating every cost cap), and that one gateway emitted "fake streaming" (hundreds of chunks arriving in the exact same millisecond). At industry scale, both <a href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">Shopify Engineering (2019)</a> and <a href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">Prime Video Tech (2023)</a> succeeded because hands-on architects stayed close to live profiling, developer friction, and real infrastructure telemetry rather than worshipping slideware trends.</p>

<p>Yet the opposite extreme is just as harmful — a warning emphasized by <strong>Mark Richards &amp; Neal Ford</strong> (<em>Fundamentals of Software Architecture</em>, 2020): <strong>an architect who tries to code the team’s critical feature path becomes the squad’s worst bottleneck.</strong> Why? Because an architect’s calendar is constantly interrupted by cross-team alignment, vendor reviews, and incident triage. If three developers cannot finish their frontend and booking tickets until the architect finishes a 1,500-line core feature branch, the entire sprint stalls. Instead, a <strong>Coding Architect</strong> aims for focused <em>enabling code</em> (~20–40% of their week for a Software Architect; ~50–70% for a Tech Lead) across four high-leverage categories:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Walking Skeleton &amp; Public Ports (Day 1–2)</div><div class="lz-nsub">Write the thinnest runnable vertical slice (routing, auth middleware, one port interface like <code>EquipmentPort</code>, CI pipeline) so all 4 squad developers can build features in parallel immediately without waiting on you.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Time-boxed PoCs &amp; Technical Spikes</div><div class="lz-nsub">Before signing an irreversible ADR, write a 4-hour throwaway prototype proving whether a library, database index, or external API actually behaves as claimed (for example, checking real streaming latency or Prisma musl/glibc compatibility).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Automated Fitness Functions &amp; Developer Guardrails</div><div class="lz-nsub">Encode architectural boundaries, security scanners, and smoke tests into CI (<code>node:test</code>, ArchUnit, Spring Modulith) so enforcement is automatic, fast, and impersonal rather than endless manual policing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Boundary PR Reviews, Bug Hunts &amp; Painful Tech Debt</div><div class="lz-nsub">Take unglamorous shared-infrastructure cleanups and non-critical bug fixes so you personally feel the team’s build times, flaky tests, and <strong>DX</strong> (Developer Experience) pain — while leaving core sprint feature delivery to the squad developers.</div></div></div>
</div>

<p><strong>What if…</strong> a Software Architect who has not written TypeScript in two years mandates a heavy 7-layer enterprise pattern on a 4-developer Node.js team building LabFlow? Within three weeks, developers spend half their sprint copying identical fields across five DTO classes, PR reviews slow to a crawl, and under deadline pressure teammates invent "shadow shortcuts" that skip the layers completely — leaving you with <em>both</em> slow delivery and broken boundaries. Staying hands-on with a small walking skeleton catches that friction on Day 1.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Falling into either extreme: "0% code Ivory Tower" or "Hero Bottleneck."</strong> Zero code turns your diagrams into fantasy and destroys developer trust. Hogging the core sprint feature path makes you a single point of failure every time a stakeholder meeting pulls you away. Write <em>enabling code</em> (skeletons, ports, PoCs, CI fitness guards) that multiplies your teammates’ speed instead of making them wait in line behind you.</p></div>

<h3>3. Soft skills are the primary skill: influence without authority, negotiation, and translation</h3>
<p>In <em>Fundamentals of Software Architecture</em> (2020), Richards &amp; Ford list eight core expectations of an architect: making architecture decisions, continually analyzing, keeping current, ensuring compliance, diverse technical exposure, business domain knowledge, <strong>interpersonal skills</strong>, and <strong>understanding organizational politics</strong>. Likewise, the official <a href="https://www.isaqb.org/" target="_blank" rel="noopener">iSAQB CPSA-F</a> curriculum treats communication and stakeholder alignment as core competencies, not optional "extras." Why?</p>

<p>Because an architect almost <strong>never</strong> has direct line-management authority over the PM, the client, the Finance director, or even the developers in other squads. You cannot command a PM to delay a release or order another team to rewrite their API. Your real superpower is <strong>influence without authority</strong> — helping people with conflicting incentives reach a conscious, sustainable decision together. Think of the popular metaphor of <strong>riding the architectural elevator</strong>: you must step smoothly out of the <em>engine room</em> (SQL indexes, Node event loop, Docker layers) and ride up to the <em>executive floor</em> (launch date, cloud bill, SLA penalties, customer trust) without losing accuracy on either floor.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Listen for constraints &amp; fears</span><span class="lz-d">Before proposing any design, uncover what the PM, lecturer, or client is actually afraid of (missing a contract penalty, blowing a VPS budget, failing a security audit).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Translate into 4 business currencies</span><span class="lz-d">Never argue with jargon ("violates Clean Architecture"). Convert technical consequences into <strong>Schedule, Cost, Risk, and Reversibility</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Offer 2–3 options instead of a bare "No"</span><span class="lz-d">Saying "Impossible" turns stakeholders defensive. Saying "Option A ships Friday with X risk; Option B takes 3 extra days and eliminates X" turns them into co-owners of the trade-off.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Record &amp; stay humble</span><span class="lz-d">Write the agreed option and accepted risks in a 1-page ADR, review with empathy, and change your mind publicly whenever new benchmarks or dev feedback prove you wrong.</span></div>
</div>

<p>See how dramatically a conversation changes when you translate developer jargon into stakeholder currencies across four situations you will actually encounter in SWP391/SEP490, OJT, and outsourcing work:</p>

<table>
<thead>
  <tr>
    <th>Real-World Situation</th>
    <th>Developer Jargon (Usually Ignored / Overruled)</th>
    <th>Architect Translation (Heard &amp; Actionable)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>PM asks to skip CI boundary &amp; smoke tests to hit Friday’s client demo</strong></td>
    <td>"No, skipping fitness tests breaks Hexagonal Architecture and creates technical debt."</td>
    <td>"We have two options: (1) Ship Friday without our 2-minute smoke gate, accepting the risk of a broken route or 502 outage during the live client demo; or (2) Cut one low-priority report export so the core booking flow ships Friday <em>with</em> automated smoke protection. Which risk do you want to own?"</td>
  </tr>
  <tr>
    <td><strong>Outsourcing client / BrSE adds an "easy" real-time legacy ERP sync mid-sprint</strong></td>
    <td>"That causes tight temporal coupling and violates bounded context isolation."</td>
    <td>"Direct synchronous sync couples our room booking uptime to the legacy ERP — whenever ERP runs nightly maintenance, students cannot book labs. If we buffer sync via a scoped gateway + async job, booking stays 100% online and we add 2 man-days now instead of 2 weeks of incident firefighting later."</td>
  </tr>
  <tr>
    <td><strong>Junior dev’s PR imports <code>equipment/internal/db.ts</code> directly</strong></td>
    <td>"Garbage shortcut, didn’t you read the ADR? Rewrite the whole PR."</td>
    <td>"Nice work getting the booking flow running fast! One structural catch: importing <code>equipment/internal/db.ts</code> directly means next week’s schema refactor in Equipment will break your endpoint. Let’s add one method to <code>EquipmentPort</code> together — takes 10 minutes and keeps both modules safe."</td>
  </tr>
  <tr>
    <td><strong>SEP490 thesis panel asks: "Why didn’t you build 5 microservices?"</strong></td>
    <td>"Microservices are too complicated and our team didn’t have time."</td>
    <td>"We evaluated microservices against our actual constraints — 4 engineers, 14 weeks, one 6 GB VPS, and strict zero-double-booking integrity (<code>QAS-1</code>). Following <code>ADR-0002</code> and <code>ADR-0003</code>, a Modular Monolith with enforced CI port boundaries plus an async IoT worker gave us ACID safety and fast deployment today, while preserving clean seams to extract a service later if independent scaling or multi-team autonomy truly demands it."</td>
  </tr>
</tbody>
</table>

<p><strong>What if…</strong> at an outsourcing company, a presales Solution Architect promises a client a 6-week multi-campus ERP + AI integration before consulting the delivery Tech Lead, who knows the legacy ERP has flaky authentication and estimates 12 weeks? A defensive Tech Lead complains in private Slack channels and lets the project burn. A mature Tech Lead brings a <strong>1-page risk breakdown + 3 concrete options</strong> (phased Phase 1 MVP in 6 weeks with manual CSV/read-only student lookup, Phase 2 full ERP sync in Week 10; or adding 2 engineers with explicit ramp-up cost) to a joint Solution Architect + PM call <em>in Week 1</em> while the schedule is still negotiable.</p>

<p><em>Preview (no overlap):</em> In Chapter 12, we go much deeper into formal organizational frameworks — Conway’s Law and Team Topologies (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1</a>), the Advice Process for group decisions (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Lesson 12.2</a>), full stakeholder presentation playbooks (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-3-giao-tiep">Lesson 12.3</a>), lightweight governance (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-4-quan-tri">Lesson 12.4</a>), and long-term career building (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-5-nghe-nghiep">Lesson 12.5</a>).</p>

<h3>4. Hands-on step by step: routing roles, simulating the coding balance, and running a Walking Skeleton (Node.js &amp; Java 21)</h3>
<p><em>Environment note:</em> All TypeScript scripts below use erasable TypeScript syntax (no <code>enum</code>, no <code>namespace</code>, no parameter properties) and run directly on Node 23.6+ and Node 22.18+ (older Node 22 releases need <code>--experimental-strip-types</code>). Every output block below was captured live on the authoring machine (macOS arm64, Node 26.8.1, OpenJDK 21.0.9) — test durations on your machine will differ slightly while all verdicts remain identical.</p>

<p><strong>Demo 1 — Role Decision Rights &amp; Unowned-Boundary Router (<code>01-role-decision-router.ts</code>):</strong> Let us turn Section 1’s role matrix into runnable TypeScript. Given six realistic decisions from LabFlow AI and a multi-campus FPTU rollout, the router checks whether each decision sits with the right accountable role (<code>TECH_LEAD</code>, <code>SOFTWARE_ARCHITECT</code>, <code>SOLUTION_ARCHITECT</code>, or <code>ENTERPRISE_ARCHITECT</code>), flags over-centralized micromanagement (<code>MISROUTED</code>), and catches dangerous cracks where nobody is accountable (<code>UNOWNED_BOUNDARY_RISK</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-1-5-loai-kien-truc-su/01-role-decision-router.ts</span>
function routeDecision(item: ArchDecisionCase): RoutingVerdict {
  let recommendedOwner: Role;
  let consultedRoles: Role[];
  let expectedDeliverable: string;

  if (item.scope === 'ORG_WIDE_STANDARD' || item.touchesComplianceOrMultiOrg) {
    recommendedOwner = 'ENTERPRISE_ARCHITECT';
    consultedRoles = ['SOLUTION_ARCHITECT', 'SOFTWARE_ARCHITECT'];
    expectedDeliverable = 'Org-wide standard + automated policy guardrail (not PDF-only)';
  } else if (item.scope === 'MULTI_SYSTEM_DELIVERY' || item.touchesBudgetOrVendor) {
    recommendedOwner = 'SOLUTION_ARCHITECT';
    consultedRoles = ['SOFTWARE_ARCHITECT', 'TECH_LEAD'];
    expectedDeliverable = 'C4 Context/Container + integration &amp; cost estimate + SLA risk log';
  } else if (item.scope === 'PRODUCT_CORE') {
    recommendedOwner = 'SOFTWARE_ARCHITECT';
    consultedRoles = ['TECH_LEAD'];
    expectedDeliverable = 'ADR + module boundary contract + CI fitness test / walking skeleton';
  } else {
    recommendedOwner = 'TECH_LEAD';
    consultedRoles = ['SOFTWARE_ARCHITECT'];
    expectedDeliverable = 'PR review + unit/integration test + sprint tech-debt note';
  }
  if (!item.ownerAssigned) {
    return { id: item.id, recommendedOwner, consultedRoles, expectedDeliverable,
      status: 'UNOWNED_BOUNDARY_RISK',
      note: 'No accountable owner assigned -&gt; shadow shortcuts &amp; security gaps likely' };
  }
  ...
}</code></pre>
<pre><code class="language-bash">node chay/swarch-1-5-loai-kien-truc-su/01-role-decision-router.ts</code></pre>
<div class="out">=== LabFlow AI &amp; Multi-Campus: Architect Role Decision Router ===
[ALIGNED] DEC-01: Fix booking race condition in Express handler &amp; add retry test
  Owner=TECH_LEAD | Consult=[SOFTWARE_ARCHITECT]
  Output: PR review + unit/integration test + sprint tech-debt note
  Note:   Owner matches scope; must validate with runnable PoC or CI check
[ALIGNED] DEC-02: Isolate Equipment behind EquipmentPort &amp; enforce CI import guard
  Owner=SOFTWARE_ARCHITECT | Consult=[TECH_LEAD]
  Output: ADR + module boundary contract + CI fitness test / walking skeleton
  Note:   Owner matches scope; must validate with runnable PoC or CI check
[ALIGNED] DEC-03: Integrate LabFlow with 3-campus ERP + pick cloud host &amp; LLM budget
  Owner=SOLUTION_ARCHITECT | Consult=[SOFTWARE_ARCHITECT, TECH_LEAD]
  Output: C4 Context/Container + integration &amp; cost estimate + SLA risk log
  Note:   Owner matches scope; must validate with runnable PoC or CI check
[ALIGNED] DEC-04: Mandate SSO + student PII data-residency standard across all campus apps
  Owner=ENTERPRISE_ARCHITECT | Consult=[SOLUTION_ARCHITECT, SOFTWARE_ARCHITECT]
  Output: Org-wide standard + automated policy guardrail (not PDF-only)
  Note:   Owner matches scope; must validate with runnable PoC or CI check
[MISROUTED] DEC-05: Choose private helper naming inside booking/date-format.ts
  Owner=TECH_LEAD | Consult=[SOFTWARE_ARCHITECT]
  Output: PR review + unit/integration test + sprint tech-debt note
  Note:   Assigned to ENTERPRISE_ARCHITECT, but scope=SINGLE_SQUAD belongs to TECH_LEAD
[UNOWNED_BOUNDARY_RISK] DEC-06: Scoped credentials &amp; audit logging for Legacy Student API integration
  Owner=SOLUTION_ARCHITECT | Consult=[SOFTWARE_ARCHITECT, TECH_LEAD]
  Output: C4 Context/Container + integration &amp; cost estimate + SLA risk log
  Note:   No accountable owner assigned -&gt; shadow shortcuts &amp; security gaps likely
Summary: 4 ALIGNED | 1 MISROUTED | 1 UNOWNED_BOUNDARY_RISK</div>

<p>Read the last two cases carefully: <code>DEC-05</code> catches ivory-tower micromanagement (sending a local helper name to an Enterprise Architect), while <code>DEC-06</code> exposes the exact responsibility-diffusion crack that creates leaked super-admin credentials when nobody owns a cross-system integration boundary.</p>

<p><strong>Demo 2 — Simulating the "Coding Architect" Balance: Ivory Tower vs. Bottleneck vs. Enabler (<code>02-bottleneck-vs-enabler-sim.ts</code>):</strong> This deterministic 10-day sprint model (using explicit, editable pedagogical assumptions for a 4-developer LabFlow squad + 1 Architect) lets you see why <em>what</em> an architect codes matters just as much as <em>whether</em> they code:</p>

<pre><code class="language-bash">node chay/swarch-1-5-loai-kien-truc-su/02-bottleneck-vs-enabler-sim.ts</code></pre>
<div class="out">=== 10-Day LabFlow Sprint Model (4 Devs + 1 Architect, Pedagogical Assumptions) ===
Mode A: Ivory Tower (0% code, slides only)
  ArchCode=0% | Points=26 | Blocked=2 dev-days | Rework=6 dev-days | DriftShipped=2
  Verdict: HIGH_DRIFT_AND_LATE_REWORK
Mode B: Critical-Path Bottleneck (hogs core feature)
  ArchCode=~60% (interrupted) | Points=30 | Blocked=10 dev-days | Rework=1 dev-days | DriftShipped=0
  Verdict: TEAM_STARVED_BY_ARCHITECT_BOTTLENECK
Mode C: Enabler Coding Architect (skeleton + ports + CI)
  ArchCode=~30% (enabling code) | Points=39 | Blocked=0 dev-days | Rework=0 dev-days | DriftShipped=0
  Verdict: OPTIMAL_FLOW_AND_ZERO_DRIFT</div>

<p>Look at those three rows side by side (remembering the numbers come from explicit sprint assumptions you can tweak in Practice): <strong>Mode A</strong> produces the lowest output (<code>26</code> points), late rework (<code>6</code> dev-days), and <code>2</code> unguarded boundary shortcuts shipped. <strong>Mode B</strong> avoids drift but starves the team of <code>10</code> blocked dev-days whenever meetings pull the architect off the critical feature branch. <strong>Mode C</strong> unlocks parallel execution across all four developers (<code>39</code> points, <code>0</code> blocked days, <code>0</code> drift) by focusing the architect’s ~30% coding time on the Walking Skeleton, public ports, PoCs, and CI guards.</p>

<p><strong>Demo 3 — Real "Enabler Code": Walking Skeleton + Dual-Role CI Fitness Gate (<code>03-enabler-walking-skeleton.test.ts</code>):</strong> Now inspect what Mode C actually looks like in a real multi-file TypeScript repo under <code>chay/swarch-1-5-loai-kien-truc-su/labflow-org/</code>. The architect ships two tiny public ports (<code>equipment/port.ts</code> and <code>integration/gateway.ts</code> using scoped token <code>students:read:status</code> + audit ID), a working <code>BookingService</code>, a machine-readable contract (<code>contracts/decision-rights.json</code>), and one <code>node:test</code> suite that recursively scans every production <code>.ts</code> file under <code>labflow-org/src/</code> (excluding only the negative-test <code>shadow/</code> fixture) to enforce <strong>both</strong> Enterprise security policy and Software Architect module boundaries — proving it catches even a brand-new shortcut file or the simulated shadow shortcut (<code>src/shadow/legacy-shortcut.ts</code>) that leaks <code>SHARED_SUPER_ADMIN_KEY</code> and reaches into <code>equipment/internal/db.ts</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-1-5-loai-kien-truc-su/03-enabler-walking-skeleton.test.ts</span>
function scanFileViolations(relFile: string): string[] {
  const fullPath = path.join(ROOT, 'src', relFile);
  const content = fs.readFileSync(fullPath, 'utf8');
  const violations: string[] = [];
  const moduleName = relFile.split('/')[0];

  <span class="tok-comment">// 1. Enterprise Architect security policy check (executable, not a PDF)</span>
  for (const forbidden of CONTRACT.enterpriseSecurityRules.forbiddenPatterns) {
    if (content.includes(forbidden)) {
      violations.push(&#96;[ENTERPRISE_SECURITY] &#36;{relFile}: forbidden credential pattern "&#36;{forbidden}"&#96;);
    }
  }

  <span class="tok-comment">// 2. Software Architect module boundary check</span>
  const importRegex = /from&#92;s+['"]([^'"]+)['"]/g;
  for (const match of content.matchAll(importRegex)) {
    const spec = match[1];
    if (!spec.startsWith('.')) continue;
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(relFile), spec));
    const targetModule = resolved.split('/')[0];
    if (targetModule === moduleName) continue;

    const rule = CONTRACT.softwareArchitectBoundaries[moduleName];
    if (!rule) {
      if (resolved.includes('/internal/')) {
        violations.push(&#96;[SOFTWARE_BOUNDARY] &#36;{relFile}: crosses into internal path "&#36;{resolved}"&#96;);
      }
      continue;
    }
    if (!rule.allowedImports.includes(targetModule)) {
      violations.push(&#96;[SOFTWARE_BOUNDARY] &#36;{relFile}: "&#36;{moduleName}" cannot import "&#36;{targetModule}"&#96;);
    }
    if (rule.forbidInternalPath &amp;&amp; resolved.includes('/internal/')) {
      violations.push(&#96;[SOFTWARE_BOUNDARY] &#36;{relFile}: must use public port, not "&#36;{resolved}"&#96;);
    }
  }

  return violations;
}</code></pre>
<pre><code class="language-bash">node --no-warnings --test --test-reporter=spec chay/swarch-1-5-loai-kien-truc-su/03-enabler-walking-skeleton.test.ts</code></pre>
<div class="out">✔ Walking skeleton: BookingService works end-to-end via EquipmentPort + ScopedDirectoryGateway (0.55425ms)
✔ Production modules pass both Enterprise security &amp; Software Architect boundary gates (1.097875ms)
✔ Shadow-architecture shortcut is blocked on BOTH Enterprise secret &amp; Software internal-import rules (0.324583ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 101.243958</div>

<p>In just 101 ms, one executable test replaces two forgotten policy documents: every squad developer runs it locally and on every pull request, and because Test #2 recursively scans all <code>.ts</code> files under <code>labflow-org/src/</code>, neither a leaked super-admin credential nor an internal DB import — even in a brand-new shortcut file — can sneak into <code>main</code>.</p>

<p><strong>Demo 4 — Java 21 Counterpart &amp; Spring Boot Equivalent:</strong> If your OJT squad runs Java 21 + Spring Boot, the exact same anti-ivory-tower and stakeholder-translation gates apply. First, run our live JDK 21 single-file governance check classifying four proposals by role scope and blocking both slide-only mandates and jargon-only pitches:</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/swarch-1-5-loai-kien-truc-su/04-JavaRoleGovernanceCheck.java (runs on JDK 21)</span>
static String evaluate(Proposal p) {
    if (!p.hasRunnablePocOrCiGuard()) {
        return "BLOCKED_IVORY_TOWER (add runnable PoC or CI fitness check before sign-off)";
    }
    if (!p.statesScheduleCostRisk()) {
        return "NEEDS_STAKEHOLDER_TRANSLATION (add schedule, cost &amp; risk impact for PM/client)";
    }
    return "READY_FOR_REVIEW (code-verified + stakeholder-ready)";
}</code></pre>
<div class="out">=== Java 21 Counterpart: Architect Role &amp; Anti-Ivory-Tower Gate ===
[PROP-01] SOFTWARE_ARCHITECT  | Extract EquipmentPort + ArchUnit rule -&gt; READY_FOR_REVIEW (code-verified + stakeholder-ready)
[PROP-02] SOFTWARE_ARCHITECT  | Adopt 7-layer enterprise framework (slides only) -&gt; BLOCKED_IVORY_TOWER (add runnable PoC or CI fitness check before sign-off)
[PROP-03] SOLUTION_ARCHITECT  | Multi-campus Cloud + LLM Gateway integration -&gt; NEEDS_STAKEHOLDER_TRANSLATION (add schedule, cost &amp; risk impact for PM/client)
[PROP-04] ENTERPRISE_ARCHITECT | University-wide SSO + scoped token CI scanner -&gt; READY_FOR_REVIEW (code-verified + stakeholder-ready)</div>

<p>And inside a Spring Boot Modular Monolith, a Software Architect + Tech Lead enforce that exact Walking Skeleton by keeping the storage adapter <strong>package-private</strong> inside <code>com.labflow.equipment</code> (so Java’s compiler blocks cross-package internal access automatically) and placing external directory config in its own integration package (<code>com.labflow.integration</code>) via an immutable <code>@ConfigurationProperties</code> record whose compact constructor validates <code>baseUrl</code> and <code>requiredScope</code> at startup. <em>(This three-file snippet is illustrative and not executed here — it requires a Spring Boot project; the equivalent boundary + scoped-gateway verification already ran live in Demo 3 above, and you will enforce package rules automatically with ArchUnit in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot Walking Skeleton across 3 separate files (not executed here)</span>

<span class="tok-comment">// File 1: src/main/java/com/labflow/equipment/EquipmentPort.java</span>
package com.labflow.equipment;

public interface EquipmentPort { <span class="tok-comment">// Public API visible to com.labflow.booking</span>
    boolean isKitAvailable(String kitId);
}

<span class="tok-comment">// File 2: src/main/java/com/labflow/equipment/EquipmentPortAdapter.java</span>
package com.labflow.equipment;

<span class="tok-comment">// Package-private (no 'public'): com.labflow.booking CANNOT import this internal adapter</span>
@Service
class EquipmentPortAdapter implements EquipmentPort {
    private final EquipmentInternalRepository repo;
    EquipmentPortAdapter(EquipmentInternalRepository repo) { this.repo = repo; }
    public boolean isKitAvailable(String kitId) { return repo.existsByKitIdAndAvailableTrue(kitId); }
}

<span class="tok-comment">// File 3: src/main/java/com/labflow/integration/DirectoryClientProps.java</span>
package com.labflow.integration;

<span class="tok-comment">// Enterprise-compliant scoped integration config: compact constructor validates at startup</span>
@ConfigurationProperties(prefix = "labflow.directory")
public record DirectoryClientProps(String baseUrl, String requiredScope) {
    public DirectoryClientProps {
        if (baseUrl == null || !baseUrl.startsWith("https://")) {
            throw new IllegalArgumentException("labflow.directory.base-url must use https://");
        }
        if (requiredScope == null || requiredScope.isBlank()
                || requiredScope.toLowerCase().contains("admin")
                || requiredScope.equals("*")) {
            throw new IllegalArgumentException("requiredScope must be least-privilege, never super-admin");
        }
    }
}</code></pre>

<h3>5. Trade-offs of formalizing architect roles — and copy-ready ADR-0011 for LabFlow AI</h3>
<p>Just like every architectural pattern in this course, splitting architecture into distinct roles obeys the First Law — it has clear gains, costs, and places where it backfires:</p>
<ul>
  <li><strong>What you gain:</strong> Clear ownership of cross-team boundaries and security/compliance guardrails, fewer responsibility-diffusion cracks, faster local squad decisions (Tech Leads stop waiting on Enterprise committees), and sharper communication with clients and executives.</li>
  <li><strong>What you pay:</strong> Handoff overhead between roles; risk of "telephone game" distortion if Solution Architects sign client contracts without consulting Tech Leads; risk of Ivory Tower drift if architects stop touching code.</li>
  <li><strong>When NOT to create separate full-time architect titles:</strong> A 4-student SWP391/SEP490 capstone, a solo site like <code>cuongthai.com</code>, or a 5-person startup. Adding a dedicated non-coding Enterprise Architect or Solution Architect there creates pure bureaucracy. Instead, keep the four <em>hats</em> explicit in a lightweight Working Agreement so everyone knows when they are making a squad-level vs. product-level vs. policy-level decision.</li>
</ul>

<p>Continuing LabFlow AI’s decision log after <code>ADR-0010</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Lesson 1.4</a>), here is a complete, copy-ready <strong>ADR-0011</strong> defining architectural decision rights and anti-ivory-tower rules for your capstone or OJT squad:</p>

<pre><code class="language-text"># ADR-0011: Architectural Decision Rights, Role Hats &amp; Anti-Ivory-Tower Working Agreement

- Status: Accepted (2026-12-02)
- Deciders: LabFlow Capstone Team (Tech Lead, Backend/Frontend Devs, Mentor/Reviewer)
- Related: ADR-0008 (Top-3 Characteristics), ADR-0009 (QAS-1..6), ADR-0010 (Availability Trade-off)

## Context
As LabFlow AI moves from initial design into multi-sprint coding (and prepares for multi-campus
extensibility), unclear decision ownership causes two opposite failures: trivial coding choices
stall in long meetings, while cross-module and external-integration security rules fall through
the cracks into unreviewed "shadow shortcuts."

## Decision
1. Separate decision rights by blast radius (using lightweight role hats on our 4-person team):
   - Tech Lead hat: local implementation, PR reviews, sprint bug/debt triage (merge same-day).
   - Software Architect hat: module boundaries, public ports (EquipmentPort), QAS changes, ADRs.
   - Solution/Enterprise review hat (with Lecturer/Sponsor): external system integrations,
     hosting/LLM cost ceilings, and org-wide security/PII policies.
2. Anti-Ivory-Tower Rule: every Software/Solution/Enterprise rule that affects runtime safety or
   module boundaries MUST be backed by a runnable PoC, Walking Skeleton, or automated CI fitness
   test (such as 03-enabler-walking-skeleton.test.ts) — PDF-only or slide-only mandates are invalid.
3. Enabler-Not-Bottleneck Rule: the teammate wearing the Software Architect hat spends focused
   coding time on ports, PoCs, and CI guards — never blocking the team's critical feature branch.
4. Stakeholder Translation Rule: every proposal requesting schedule/scope adjustments must state
   at least two options with Schedule, Cost, Risk, and Reversibility consequences.

## Consequences
- Positive: Fast local PR flow, zero unowned security/module boundaries, high developer trust.
- Negative (explicitly accepted): Spending ~1–2 hours at sprint kickoff to write walking skeletons
  and CI checks before feature tickets begin.</code></pre>

<h3>6. How this works at real companies</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Practice 1</span><span class="lz-t">Architecture Guild, not Ivory Tower</span><span class="lz-d">Mature engineering orgs replace isolated architecture boards with a weekly <strong>Architecture Guild</strong> where Tech Leads and Software Architects review RFCs (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Lesson 2.5</a>) and share CI fitness templates across squads.</span></div>
  <div class="lz-step"><span class="lz-k">Practice 2</span><span class="lz-t">Mandatory SA + Tech Lead presales check</span><span class="lz-d">At healthy outsourcing firms (like FPT Software), a Solution Architect runs a 30-minute feasibility check with a delivery Tech Lead <em>before</em> locking fixed-price deadlines or legacy ERP estimates (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile Teamwork 9.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Practice 3</span><span class="lz-t">Rotate "walking the floor" pairing</span><span class="lz-d">Software Architects spend half a day per sprint pairing on real squad tickets, debugging production logs, or cleaning up painful test harnesses so they feel the exact friction developers face.</span></div>
  <div class="lz-step"><span class="lz-k">Practice 4</span><span class="lz-t">Act like an architect at Intern/Junior level</span><span class="lz-d">Even as an OJT intern, you stand out immediately when you read existing ADRs before touching shared ports, flag boundary risks early, and write calm, option-based comments in PRs and standups (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-4-khach-hang">Agile Teamwork 7.4</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">Interview Prep 3.1</a>).</span></div>
</div>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] "What is the practical difference between a Tech Lead, a Software Architect, and a Solution Architect — and which one will you interact with daily during OJT?"</strong>
    <ul>
      <li><em>Sample answer:</em> "They differ in decision scope, time horizon, and stakeholders, not boss-subordinate rank. A <strong>Tech Lead</strong> works daily inside one squad of 4–8 developers, reviewing PRs, writing foundational code, and unblocking sprint tasks — that is who I will interact with every day during OJT. A <strong>Software Architect</strong> looks across one product or multiple squads to guard module boundaries, quality attributes, ADRs, and CI fitness checks. A <strong>Solution Architect</strong> faces outward toward clients, vendors, cloud budgets, and multi-system integrations — very common in outsourcing presales and project kickoff."</li>
      <li><em>Likely follow-up ("Why?"):</em> "Then what does an Enterprise Architect do that a Solution Architect does not?" → An Enterprise Architect governs multi-year standards, compliance, and tech strategy across the <em>entire company portfolio</em>, whereas a Solution Architect solves one specific business initiative or client engagement within those standards.</li>
      <li><em>Common mistake:</em> Saying "Solution Architect is the manager of Software Architect, and Software Architect just draws UML diagrams without coding."</li>
    </ul>
  </li>
  <li><strong>[Fresher / 1–2 years] "Why do engineering teams warn against 'Ivory Tower Architects', and what specific code should an architect write so they stay hands-on without becoming a sprint bottleneck?"</strong>
    <ul>
      <li><em>Sample answer:</em> "An Ivory Tower Architect stops touching code and production logs, so their mandates drift away from reality — like choosing an LLM or ORM from pricing slides without measuring real tool-loop token overhead or musl/glibc compatibility — and developers stop trusting their designs. At the same time, an architect must not own the critical feature path because stakeholder meetings will interrupt them and block 3–4 teammates waiting on their branch. The right balance is focused <em>enabling code</em>: Day 1–2 walking skeletons and public ports, time-boxed PoCs to de-risk unknowns, automated CI fitness tests, and boundary PR reviews."</li>
      <li><em>Likely follow-up ("Why?"):</em> "How do you prove an architectural rule isn’t just slideware?" → By turning it into a fast automated CI check — like our <code>03-enabler-walking-skeleton.test.ts</code> or Spring Modulith/ArchUnit — that fails the build in milliseconds whenever a shortcut slips in.</li>
      <li><em>Common mistake:</em> Answering either "architects shouldn’t code at all, they should focus on strategy" or "the architect should write all the hardest core features personally."</li>
    </ul>
  </li>
  <li><strong>[1–2 years] "Your PM asks you to skip automated boundary and smoke checks so the team can hit Friday’s client demo. How do you handle that conversation?"</strong>
    <ul>
      <li><em>Sample answer:</em> "I never reply with a flat 'No' or pure jargon like 'it breaks Clean Architecture.' First, I acknowledge the PM’s real goal — delivering a reliable client demo on Friday. Then I translate the technical trade-off into Schedule, Cost, and Risk with two concrete options: Option A ships Friday without our 2-minute smoke gate, accepting the risk of a live 404/502 outage in front of the client (similar to real production builds that compiled green but failed at runtime); Option B cuts one low-priority screen so the core booking flow ships Friday <em>with</em> automated smoke and boundary protection. Then I document whichever risk we accept in a short note."</li>
      <li><em>Likely follow-up ("Why?"):</em> "What if the PM still picks Option A — shipping without the check?" → If it is not a severe security/data-loss violation, I respect the business call, log the accepted risk transparently, and schedule adding the guard back as the very first ticket Monday morning so technical debt stays visible.</li>
      <li><em>Common mistake:</em> Arguing aggressively about textbook design purity, or silently complying without warning the PM about concrete demo-day outage risks.</li>
    </ul>
  </li>
  <li><strong>[3+ years / Senior] "A presales Solution Architect promised a client a 6-week legacy ERP integration that your Tech Lead estimates at 12 weeks, and nobody clearly owns credential scoping. How do you resolve both the people conflict and the technical risk?"</strong>
    <ul>
      <li><em>Sample answer:</em> "I tackle both alignment and ownership immediately in Week 1 rather than waiting for crunch time. On the people side, I bring the Solution Architect, PM, and Tech Lead together with evidence instead of blame: run a 1-day technical spike against the legacy ERP auth/API to expose the concrete unknowns, then co-author phased options for the client (for example, Phase 1 read-only scoped lookup in Week 6 to hit the business milestone safely, Phase 2 full write-back sync in Week 10). On the technical/governance side, I assign explicit single ownership for the integration boundary in an ADR and back the Enterprise least-privilege policy with an automated CI scanner blocking hardcoded or unscoped keys before any code merges."</li>
      <li><em>Likely follow-up ("Why?"):</em> "How do you prevent this disconnect from happening on the next contract?" → Establish a lightweight presales sanity-check rule where a delivery Tech Lead or Software Architect reviews high-risk integration assumptions and timeboxes a quick spike before fixed-price sign-off.</li>
      <li><em>Common mistake:</em> Blaming the Solution Architect as "clueless," or jumping straight into writing code without resolving the schedule mismatch and unowned security boundary first.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/swarch-1-5-loai-kien-truc-su/01-role-decision-router.ts</code> and inspect why <code>DEC-05</code> prints <code>MISROUTED</code> and <code>DEC-06</code> prints <code>UNOWNED_BOUNDARY_RISK</code>. Now fix both inside <code>01-role-decision-router.ts</code> (assign <code>DEC-05</code> to <code>TECH_LEAD</code> and <code>DEC-06</code> to <code>SOLUTION_ARCHITECT</code>) and add a <code>DEC-07</code> from your own capstone project — re-run until the summary prints <code>0 MISROUTED | 0 UNOWNED_BOUNDARY_RISK</code> (then revert if you want the original demo preserved).</li>
    <li>Run <code>node chay/swarch-1-5-loai-kien-truc-su/02-bottleneck-vs-enabler-sim.ts</code>. Compare <code>Mode A</code> (<code>Points=26, Rework=6, DriftShipped=2</code>), <code>Mode B</code> (<code>Points=30, Blocked=10</code>), and <code>Mode C</code> (<code>Points=39, Blocked=0, DriftShipped=0</code>). Next, change the <code>interruptedDays</code> argument in <code>simulateBottleneckCoder(4)</code> from <code>4</code> to <code>1</code> (so the architect is interrupted by meetings for only 1 day instead of 4 days), re-run, and notice that even a single critical-path interruption still ripples into <code>Blocked=3 dev-days</code> across 3 teammates (<code>Points=37</code>, still trailing Mode C).</li>
    <li>Run <code>node --no-warnings --test --test-reporter=spec chay/swarch-1-5-loai-kien-truc-su/03-enabler-walking-skeleton.test.ts</code> and verify all 3 tests pass. Next, simulate a hurried sprint shortcut by temporarily adding <code>import { findKitRow } from '../equipment/internal/db.ts';</code> into <code>chay/swarch-1-5-loai-kien-truc-su/labflow-org/src/booking/service.ts</code>, re-run the test to watch test #2 turn <strong>red</strong> with <code>[SOFTWARE_BOUNDARY]</code>, then remove the bad import so all 3 tests turn green again.</li>
    <li><em>(Optional Java 21 check)</em> Run <code>java chay/swarch-1-5-loai-kien-truc-su/04-JavaRoleGovernanceCheck.java</code> and observe how <code>PROP-02</code> triggers <code>BLOCKED_IVORY_TOWER</code> while <code>PROP-03</code> triggers <code>NEEDS_STAKEHOLDER_TRANSLATION</code>. Flip both booleans to <code>true</code> on a copy and verify all four proposals reach <code>READY_FOR_REVIEW</code>.</li>
  </ol>
  <p><strong>Done when:</strong> You have resolved <code>DEC-05</code> and <code>DEC-06</code> cleanly in <code>01-role-decision-router.ts</code>, triggered and fixed a real red <code>[SOFTWARE_BOUNDARY]</code> failure inside <code>03-enabler-walking-skeleton.test.ts</code> (back to <code>pass 3 / fail 0</code>), and verified how <code>ADR-0011</code> maps onto your own project team.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Enterprise Architect</span><span class="v">An architect operating at whole-organization scope (2–5 years), aligning multi-product technology strategy, compliance, security standards, and shared platforms.</span></div>
  <div class="kv"><span class="k">Solution Architect</span><span class="v">An architect focused on one end-to-end business initiative or client engagement — integrating multiple systems, selecting cloud/vendors, and owning cost and SLA alignment.</span></div>
  <div class="kv"><span class="k">Software Architect</span><span class="v">An architect owning internal application structure across 1–4 squads: architectural style, module/domain boundaries, ADRs, walking skeletons, and CI fitness checks.</span></div>
  <div class="kv"><span class="k">Technical Lead (Tech Lead)</span><span class="v">The hands-on technical leader inside one squad (4–8 devs), owning daily code quality, PR reviews, foundational implementation, mentoring, and sprint technical risk.</span></div>
  <div class="kv"><span class="k">Ivory Tower Architect</span><span class="v">An anti-pattern where an architect stops reading code, tests, and production telemetry and issues detached slideware mandates that fail in real delivery.</span></div>
  <div class="kv"><span class="k">Walking Skeleton</span><span class="v">The thinnest end-to-end runnable vertical slice (routing, ports, auth/config, CI fitness check) built early so every squad developer can work in parallel without waiting.</span></div>
  <div class="kv"><span class="k">Influence Without Authority</span><span class="v">Leading technical alignment across PMs, clients, and peer teams through empathy, data, and clear business-currency trade-offs rather than formal boss rank.</span></div>
  <div class="kv"><span class="k">Shadow Architecture &amp; Responsibility Diffusion</span><span class="v">Unreviewed shortcuts (like hardcoded shared admin keys or internal DB imports) that slip through when boundaries sit unowned between architect roles.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Enterprise, Solution, Software Architect, and Tech Lead</strong> differ in <em>scope, time horizon, and primary stakeholders</em> — not boss-subordinate rank; small teams and solo systems like <code>cuongthai.com</code> wear these four <strong>role hats</strong> rather than hiring four separate titles.</li>
  <li>Explicit <strong>decision rights</strong> prevent both extremes: micromanaging local variable names at the Enterprise level and leaving cross-system security boundaries unowned in the cracks between roles.</li>
  <li><strong>Architects must still code</strong> to stay grounded in real runtime behavior and developer pain — but they must write <strong>enabling code</strong> (walking skeletons, public ports, PoCs, CI fitness tests) rather than hogging the squad’s critical feature path.</li>
  <li>Executable CI fitness tests turn PDF security policies and slide-deck boundaries into living reality that blocks shadow shortcuts in milliseconds.</li>
  <li><strong>Soft skills are the primary skill</strong> of architecture: listen for stakeholder fears, translate technical trade-offs into <strong>Schedule, Cost, Risk, and Reversibility</strong>, and always propose 2–3 honest options instead of a bare "No."</li>
  <li>You have now finished all five lessons of Chapter 1! Put everything from Lessons 1.1–1.5 together in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">1.6 — Chapter 1 Lab &amp; Project Milestone 1</a> and test your judgment in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-7-quiz">1.7 — Chapter 1 Quiz</a> (also see the <a href="/roadmap/software-architect">Software Architect Roadmap</a> and <a href="/roadmap/backend">Backend Roadmap</a>).</li>
</ul>

<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB — International Software Architecture Qualification Board</span><span class="lc-sub">Official CPSA-F curriculum defining the responsibilities, deliverables, and stakeholder communication skills expected of practicing software architects.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Authoritative framework on aligning team structures, cognitive load, and enabling interactions so architects empower squads instead of bottlenecking them.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Shared four-level visual language bridging Solution Architects (Context/Container), Software Architects (Component), and Tech Leads (Code).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Official hub for recording architectural decision rights, accepted trade-offs, and team working agreements like ADR-0011.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">Pragmatic 12-section template helping Enterprise, Solution, and Software Architects communicate constraints, stakeholders, and risks clearly.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Real-world proof of hands-on architectural leadership focused on developer productivity and enforced boundaries rather than ivory-tower trends.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Các vai kiến trúc sư</span>
<h2>Kiến trúc là môn thể thao đồng đội: bốn vai kiến trúc sư, vì sao vẫn phải code, và vì sao kỹ năng mềm mới là việc chính</h2>
<p class="lead">Qua các bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1</a> đến <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a>, bạn đã nắm thế nào là kiến trúc, cách rút tối đa ba đặc tính chủ đạo, cách viết kịch bản chất lượng 6 phần kiểm thử được, và cách lập luận đánh đổi trung thực trong <code>ADR-0010</code>. Còn một câu hỏi thực tế khép lại Chương 1: <strong>trong công ty thật, <em>ai</em> thực sự là người ra quyết định nào — Kiến trúc sư doanh nghiệp (Enterprise Architect), Kiến trúc sư giải pháp (Solution Architect), Kiến trúc sư phần mềm (Software Architect) hay Trưởng nhóm kỹ thuật (Tech Lead) — họ vẫn phải code bao nhiêu, và vì sao giao tiếp – thương lượng lại quan trọng hơn mọi framework?</strong></p>

<div class="callout ok"><p>↪ Đã học ở trên web tại <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-1-vai-tro">Agile Teamwork 0.1 — Vai trò trong đội</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile Teamwork 9.1 — Mô hình hợp đồng &amp; BrSE</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-1-5-doi-mu">Dự án 1 mình 5 vai 1.5 — Luật đổi mũ</a>: định nghĩa các vai Scrum cơ bản (PO, BA, QA, Scrum Master), các mô hình hợp đồng gia công (ODC, trọn gói, T&amp;M) và kỷ luật tách mũ. Bài này KHÔNG dạy lại những phần cơ bản đó — mà đi thẳng vào phạm vi – đầu ra chi tiết của bốn vai kiến trúc sư, chứng minh vì sao kiến trúc sư phải viết <em>code mở đường</em> mà không thành nút cổ chai, và thực hành "phiên dịch" đánh đổi kỹ thuật sang ngôn ngữ nghiệp vụ.</p></div>

<h3>1. Phạm vi và đầu ra của từng vai: Enterprise, Solution, Software Architect và Tech Lead</h3>
<p>Tiếp nối bức tranh nghề nghiệp tổng quát ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-9-bat-dau-lo-trinh">Bắt đầu tại đây (2/2)</a>, bây giờ ta soi kỹ cả bốn vai kiến trúc sư cụ thể. Khi lướt tin tuyển dụng IT ở Việt Nam hay chuẩn bị vào OJT ở công ty gia công phần mềm (như FPT Software), bạn sẽ thấy đủ tên gọi: <em>Enterprise Architect</em>, <em>Solution Architect</em>, <em>Software Architect</em>, <em>Technical Lead (Tech Lead)</em> — nhiều nơi dùng lẫn lộn khiến người mới hoang mang. Cách dễ nhớ và chính xác nhất là liên tưởng tới <strong>ngành quy hoạch đô thị và xây dựng</strong>:</p>
<ul>
  <li><strong>Enterprise Architect (Kiến trúc sư doanh nghiệp) = Cục Quy hoạch Đô thị:</strong> Đặt quy hoạch tổng thể 2–5 năm cho <em>cả thành phố gồm hàng chục quận</em> — chuẩn điện nước, luật an toàn, danh mục công nghệ được duyệt và ngân sách chung. Họ lo toàn thành phố ăn khớp với nhau, chứ <strong>không</strong> chọn màu gạch ốp bếp của từng căn hộ.</li>
  <li><strong>Solution Architect (Kiến trúc sư giải pháp) = Tổng thầu thiết kế một dự án khu phức hợp:</strong> Nhận một bài toán kinh doanh hoặc hợp đồng khách hàng cụ thể (ví dụ: triển khai hệ thống quản lý phòng lab cho 3 cơ sở đại học), ghép nhiều hệ thống và nhà cung cấp lại với nhau, chọn hạ tầng cloud, ước lượng chi phí – tiến độ – rủi ro và thống nhất với chủ đầu tư.</li>
  <li><strong>Software Architect (Kiến trúc sư phần mềm) = Kỹ sư kết cấu phần mềm bên trong sản phẩm:</strong> Đi sâu vào chính mã nguồn ứng dụng xuyên suốt một đến vài đội dev — chịu trách nhiệm cấu trúc module, cổng hexagonal (ports/adapters), ranh giới miền, kịch bản chất lượng (<code>QAS-1</code>–<code>QAS-6</code>), bộ ADR và các bài kiểm kiến trúc tự động trong CI.</li>
  <li><strong>Technical Lead / Tech Lead (Trưởng nhóm kỹ thuật) = Chỉ huy trưởng công trường của một đội thi công:</strong> Ngồi sát cánh hằng ngày với một đội 4–8 lập trình viên trong từng sprint — viết phần khung code khó, review PR, gỡ tắc bug/migration, kèm junior, thương lượng nợ kỹ thuật với PM và phản hồi ngược những vướng mắc thực tế lên Software/Solution Architect.</li>
</ul>

<p>Điểm cốt lõi cần khắc ghi: <strong>bốn vai này khác nhau ở phạm vi (scope), tầm nhìn thời gian (time horizon) và các bên liên quan (stakeholders) — KHÔNG phải cấp trên – cấp dưới để ra lệnh nhau.</strong> Một Tech Lead giỏi và một Solution Architect giỏi là hai đồng nghiệp ngang hàng giải quyết hai lát cắt khác nhau của cùng một hệ thống. Nhìn sơ đồ chồng tầng từ tầm toàn tổ chức xuống tới công việc hằng ngày trong sprint:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Enterprise Architect<br>(Toàn tổ chức · 2–5 năm)</span><span class="lz-v">Định hướng chiến lược công nghệ, chuẩn bảo mật/tuân thủ (<strong>SSO</strong> — Single Sign-On, đăng nhập một lần dùng chung cho mọi ứng dụng; nơi lưu dữ liệu cá nhân sinh viên — PII), danh mục công nghệ chuẩn (tech radar) và tái sử dụng xuyên suốt <strong>toàn doanh nghiệp</strong> (nhiều sản phẩm, nhiều phòng ban).</span></div>
  <div class="lz-layer"><span class="lz-k">Solution Architect<br>(Đa hệ thống · 3–18 tháng)</span><span class="lz-v">Thiết kế <strong>giải pháp đầu–cuối</strong> cho một sáng kiến kinh doanh hoặc hợp đồng khách hàng: sơ đồ C4 Ngữ cảnh/Container, tích hợp đa hệ thống (<strong>ERP</strong> — Enterprise Resource Planning, hệ thống quản trị nguồn lực lõi của trường/doanh nghiệp; SSO; cổng LLM), chọn cloud/vendor, ước lượng chi phí &amp; SLA, đồng hành <strong>presales</strong> (tư vấn giải pháp kỹ thuật trước khi ký hợp đồng) và hồ sơ <strong>RFP</strong> (Request for Proposal — yêu cầu chào thầu).</span></div>
  <div class="lz-layer"><span class="lz-k">Software Architect<br>(Lõi sản phẩm · 1–12 tháng)</span><span class="lz-v">Giữ <strong>kết cấu bền vững bên trong</strong> một sản phẩm hoặc nền tảng (1–4 đội): phong cách kiến trúc, bounded context, cổng/adapter, ADR, khung xương chạy được (walking skeleton) và fitness function trong CI.</span></div>
  <div class="lz-layer"><span class="lz-k">Technical Lead<br>(Một đội · ngày–sprint)</span><span class="lz-v">Dẫn dắt <strong>thực thi kỹ thuật hằng ngày</strong> trong một đội (4–8 dev): review PR, đánh giá rủi ro sprint, gỡ bug/migration hóc búa, kèm junior và đưa thực tế code ngược lên kiến trúc sư.</span></div>
</div>

<p>Còn những chức danh khác bạn hay gặp trên tin tuyển dụng như <em>Cloud Architect</em> (Kiến trúc sư đám mây), <em>Data Architect</em> (Kiến trúc sư dữ liệu), <em>Security Architect</em> (Kiến trúc sư bảo mật), hay <em>Staff / Principal Engineer</em> thì nằm ở đâu? Cloud, Data và Security Architect là các <strong>vai chuyên sâu theo một trụ cột</strong>, thường hoạt động ở tầm Solution hoặc Enterprise cho riêng mảng hạ tầng, dữ liệu hoặc bảo mật. Trong khi đó, nhiều công ty sản phẩm công nghệ không dùng chữ "Architect" mà giao đúng trách nhiệm đó cho <strong>Staff Engineer</strong> (tương đương Software Architect phụ trách 2–4 đội) và <strong>Principal Engineer</strong> (tầm một mảng lớn hoặc toàn công ty). Đừng bao giờ nhìn mỗi chức danh — hãy luôn hỏi <em>phạm vi quyết định và đầu ra hằng tuần</em> của vai đó là gì:</p>

<table>
<thead>
  <tr>
    <th>Vai trò</th>
    <th>Phạm vi &amp; Tầm nhìn</th>
    <th>Bên liên quan chính</th>
    <th>Đầu ra cụ thể (Deliverables)</th>
    <th>Mức độ code trực tiếp</th>
    <th>Bạn sẽ gặp ở đâu</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Enterprise Architect</strong><br><em>(Kiến trúc sư doanh nghiệp)</em></td>
    <td>Toàn công ty / toàn hệ thống trường (2–5 năm)</td>
    <td>CIO/CTO, Pháp chế, An toàn thông tin, Tài chính, Giám đốc khối</td>
    <td>Chuẩn toàn tổ chức, chính sách kiểm tự động, tech radar, khung quản trị tuân thủ</td>
    <td>Ít (duyệt <strong>policy-as-code</strong> — viết quy định bảo mật/tuân thủ thành mã tự kiểm trong CI — hiếm khi code tính năng app)</td>
    <td>Ngân hàng, viễn thông, đại học lớn, trụ sở khách hàng lớn của công ty outsourcing</td>
  </tr>
  <tr>
    <td><strong>Solution Architect</strong><br><em>(Kiến trúc sư giải pháp)</em></td>
    <td>Một sáng kiến đa hệ thống / dự án khách hàng (3–18 tháng)</td>
    <td>Khách hàng, PM, BrSE, Presales, Nhà cung cấp, Tech Lead</td>
    <td>Bản thiết kế giải pháp (C4 L1/L2), sơ đồ tích hợp, dự toán tổng chi phí sở hữu (<strong>TCO</strong> — Total Cost of Ownership) cloud/vendor, hồ sơ RFP, bảng rủi ro</td>
    <td>Chọn lọc (PoC tích hợp, spike thử cloud/vendor, mẫu cổng kết nối)</td>
    <td>Rất phổ biến ở công ty outsourcing (FPT Software), hãng cloud, công ty tích hợp hệ thống (<strong>enterprise SI</strong> — System Integrator)</td>
  </tr>
  <tr>
    <td><strong>Software Architect</strong><br><em>(Kiến trúc sư phần mềm)</em></td>
    <td>Một sản phẩm hoặc nền tảng lõi qua 1–4 đội (1–12 tháng)</td>
    <td>Product Manager, Tech Lead, các đội Dev, QA, SRE/DevOps</td>
    <td>C4 L2/L3, bộ ADR (như <code>ADR-0007</code>–<code>0011</code>), QAS &amp; biên bản ATAM, walking skeleton, CI fitness test</td>
    <td>Chủ động (~20–40%: cổng, walking skeleton, PoC, fitness test CI, review PR chạm ranh giới)</td>
    <td>Công ty sản phẩm SaaS, hệ thống nhiều đội, dự án nền tảng lõi</td>
  </tr>
  <tr>
    <td><strong>Technical Lead</strong><br><em>(Trưởng nhóm kỹ thuật)</em></td>
    <td>Một đội phát triển 4–8 kỹ sư (từng ngày đến từng sprint)</td>
    <td>Dev trong đội, QA, BA/PO, PM sprint, Software Architect</td>
    <td>PR khung lõi sạch, review code, chia việc kỹ thuật sprint, spike nhanh, sổ nợ kỹ thuật</td>
    <td>Cao (~50–70%: code nền quan trọng, debug khó, pair programming, review PR)</td>
    <td>Mọi đội phần mềm thật — người kèm kỹ thuật sát nhất với bạn khi đi OJT</td>
  </tr>
</tbody>
</table>

<p><strong>Bốn vai này hiện diện thế nào trong đúng bối cảnh của bạn hiện tại?</strong></p>
<ul>
  <li><strong>Trong đồ án nhóm FPTU (SWP391 / SEP490, 4–5 sinh viên):</strong> Không ai có chức danh Enterprise hay Solution Architect toàn thời gian. Đội sẽ áp dụng <strong>luật đổi mũ</strong> (<a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-1-5-doi-mu">Dự án 1 mình 5 vai 1.5</a>): một bạn cứng backend đội mũ <em>Tech Lead + Software Architect</em> giữ ranh giới module và bộ ADR, còn giảng viên hướng dẫn cùng ràng buộc VPS/quy chế trường đóng vai người rà soát ở góc nhìn <em>Solution/Enterprise</em>.</li>
  <li><strong>Khi đi OJT / Fresher ở công ty gia công (ví dụ FPT Software):</strong> Bạn sẽ thấy cả bốn tầng chạy thật trên dự án 20–100 người (<a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-12-4-quy-mo-doanh-nghiep">Quy mô doanh nghiệp 12.4</a>). <strong>Enterprise Architect</strong> phía khách hàng chốt luật SSO và lưu trữ dữ liệu; <strong>Solution Architect</strong> của FPT Software (hay phối hợp chặt với <strong>BrSE</strong> ở dự án Nhật) thiết kế phương án tích hợp và báo giá; <strong>Software Architect</strong> giữ hợp đồng giữa các module backend/frontend; còn <strong>Tech Lead</strong> trong đội 6 người của bạn là người review từng PR Express hay Spring Boot bạn mở mỗi chiều.</li>
</ul>

<div class="note-ct"><strong>Bằng chứng vận hành thật từ cuongthai.com — tự đội đủ bốn chiếc mũ trên một VPS 6 GB:</strong>
Khi bạn tự làm và vận hành một hệ thống thật như <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM gồm Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, Cloudflare R2 và cổng LLM), <em>chính bạn</em> đang đội cả bốn chiếc mũ. Gọi đúng tên chiếc mũ đang đội giúp bạn không bỏ sót mảng nào:
<ul>
  <li><strong>Mũ Enterprise (chính sách &amp; rào chi phí toàn hệ thống):</strong> Đặt trần tiền LLM theo ngày hai mức (mức mềm cắt việc nền, mức cứng cắt tất cả), để việc AI chạy nền <strong>mặc định TẮT</strong> nhằm tránh quên biến môi trường là mỗi sáng tự đốt tiền, và dựng hộp cát (sandbox) lưu trữ + email tự bật mọi lúc không phải production sau sự cố <strong>10/10/2026</strong> (98 tệp rác trên bucket R2 production, cộng thêm một lượt chạy tự động gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả).</li>
  <li><strong>Mũ Solution (tích hợp bên ngoài, chi phí &amp; ngưỡng timeout):</strong> Kết hợp Cloudflare R2 (không tính phí băng thông ra) với một cổng LLM duy nhất tương thích OpenAI có chuỗi dự phòng 3 cổng và cầu dao (gặp <code>401/403</code> nghỉ cổng đó 10 phút, cứ 30 giây dò lại một lần), đồng thời đẩy việc AI chạy lâu sang stream hoặc chạy nền để không đụng trần cắt request ~100–125 giây của Cloudflare (lỗi <code>524</code>).</li>
  <li><strong>Mũ Software Architect (cấu trúc nội bộ &amp; ranh giới):</strong> Thiết kế bảng <strong>model phân theo VIỆC chứ không theo module</strong> (đổi bằng biến môi trường không sửa code), xây cơ chế thành viên agent AI trên CT Work bằng <em>lease</em> (thuê việc có hạn + heartbeat + bộ quét mỗi 60 giây), và thêm chốt kiểm chạy thật trước khi đẩy ảnh sau sự cố <strong>18/08/2026</strong> (nhầm Dockerfile Alpine/musl cho engine Prisma glibc khiến API chết <code>502</code> khoảng 7 phút dù build xanh).</li>
  <li><strong>Mũ Tech Lead (thực thi trực tiếp &amp; đo thực nghiệm):</strong> Bỏ deploy-khi-push sau hai lần đua deploy (<strong>03/07/2026</strong> &amp; <strong>06/07/2026</strong>) và sự cố đẩy nhầm <code>HEAD</code> làm lọt 26 commit chưa deploy lên GitHub (<strong>23/09/2026</strong>) để thay bằng một script chạy tay tuần tự chốt đúng SHA; thêm cửa smoke-test chặn 404 (sau <strong>02/07/2026</strong>); và tự viết mã đo phát hiện "stream giả" cùng chi phí vòng lặp gọi tool thực tế.</li>
</ul></div>

<p><strong>Góc kẻ xấu &amp; lỗi tổ chức — "Kiến trúc ngầm" (Shadow Architecture) lọt qua khe hở giữa các vai:</strong> Một trong những lỗ hổng bảo mật nguy hiểm nhất ở công ty nhiều đội không phải chiêu hack tinh vi, mà là <strong>phân tán trách nhiệm (responsibility diffusion)</strong> giữa bốn vai kiến trúc sư. Hình dung LabFlow AI mở rộng ra ba cơ sở đại học. <strong>Enterprise Architect</strong> ban hành tệp PDF dài 40 trang ghi "mọi kết nối tới hệ thống sinh viên cũ phải dùng khoá phân quyền tối thiểu và ghi log kiểm toán". <strong>Solution Architect</strong> vẽ mũi tên đẹp mắt <code>LabFlow → Legacy Student API</code> trên slide kickoff. <strong>Software Architect</strong> đinh ninh đội dev sẽ tự bọc qua gateway. Dưới áp lực hạn chót thứ Sáu, một lập trình viên chép khoá siêu quản trị dùng chung <code>SHARED_SUPER_ADMIN_KEY</code> từ trang wiki cũ, dán vào một tệp đường tắt và import thẳng <code>equipment/internal/db.ts</code> cho kịp demo. Chỉ cần kẻ xấu lấy được một tệp log hoặc máy dev bị lộ, chiếc khoá không giới hạn quyền đó mở toang <em>toàn bộ hồ sơ sinh viên cả trường</em>. Ở Demo 3 bên dưới, bạn sẽ thấy cách biến cả luật Enterprise lẫn ranh giới Software thành một bài test CI chạy tự động để bịt kín khe hở này.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi chức danh kiến trúc sư là cấp bậc "làm sếp" (hoặc để tầng rộng can thiệp việc nhỏ).</strong> Khi Enterprise Architect đòi duyệt cả tên hàm tiện ích trong một tệp nội bộ của đội (<code>DEC-05</code> ở Demo 1), tiến độ cả đội bị đóng băng. Ngược lại, khi Tech Lead tự ý thuê dịch vụ cloud ngoài chuẩn hoặc dán khoá siêu quản trị dùng chung mà không hỏi rào chắn Solution/Enterprise, rủi ro bảo mật và hoá đơn sẽ nổ tung. Hãy khớp từng quyết định với đúng bán kính ảnh hưởng — và ghi rõ quyền quyết định thành văn bản.</p></div>

<h3>2. Kiến trúc sư vẫn phải code — nhưng không được trở thành nút cổ chai của đội</h3>
<p>Nếu có một hình mẫu khiến lập trình viên dị ứng nhất với chức danh kiến trúc sư, đó là <strong>Kiến trúc sư tháp ngà (Ivory Tower Architect)</strong> — người đã bỏ đọc code, bỏ chạy test và bỏ xem log vận hành nhiều năm, nhưng vẫn đều đặn gửi từ tầng trên xuống những bộ slide quy định cứng nhắc dài 60 trang. Hãy liên tưởng tới <strong>một bác sĩ trưởng khoa phẫu thuật nhiều năm không còn cầm dao mổ</strong>, hay một kỹ sư thiết kế cầu chưa từng kiểm tra mẫu đất và thép ngoài công trường: bản vẽ trên máy chiếu nhìn rất lung linh, nhưng đổ bê tông thật thì nứt ngay tuần đầu.</p>

<p>Thực tế vận hành chứng minh rất rõ điều này. Trên <strong>cuongthai.com</strong>, nếu một kiến trúc sư không code chỉ đọc bảng giá công bố trên slide, họ chắc chắn sẽ chọn model LLM có giá lẻ rẻ nhất. Chỉ khi tự tay chạy mã đo thực tế trên cổng mới phát hiện: một model có giá lẻ rẻ hơn lại <em>đắt gấp nhiều lần</em> trong vòng lặp gọi tool (vì cổng bọc thêm hàng nghìn token ẩn mỗi vòng), có model bỏ qua hoàn toàn <code>max_tokens</code> (làm vô hiệu mọi trần chi phí), và có cổng trả "stream giả" (hàng trăm chunk đổ về cùng một mili-giây). Ở quy mô ngành, cả <a href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">Shopify Engineering (2019)</a> lẫn <a href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">Prime Video Tech (2023)</a> đều thành công nhờ các kiến trúc sư bám sát mã nguồn, độ trễ đo thật và hoá đơn vận hành thay vì ra lệnh chạy theo trào lưu từ tháp ngà.</p>

<p>Thế nhưng cực đoan ngược lại cũng tệ ngang ngửa — cảnh báo rất nổi tiếng của <strong>Mark Richards &amp; Neal Ford</strong> (<em>Fundamentals of Software Architecture</em>, 2020): <strong>kiến trúc sư ôm code các tính năng nằm trên đường găng (critical path) sẽ trở thành nút cổ chai (bottleneck) tệ nhất của cả đội.</strong> Vì sao? Lịch của kiến trúc sư luôn bị cắt ngang bởi họp liên đội, rà soát rủi ro với khách hàng và xử lý sự cố. Nếu ba lập trình viên frontend và booking phải ngồi chờ kiến trúc sư viết xong một nhánh tính năng lõi 1.500 dòng, cả sprint lập tức tắc nghẽn. Thay vào đó, một <strong>Kiến trúc sư có code (Coding Architect)</strong> dồn thời lượng code có chọn lọc (~20–40% tuần với Software Architect; ~50–70% với Tech Lead) vào đúng bốn nhóm <em>code mở đường (enabling code)</em> có đòn bẩy cao nhất:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khung xương chạy được (Walking Skeleton) &amp; Cổng công khai</div><div class="lz-nsub">Dựng lát cắt dọc mỏng nhất chạy được ngay Ngày 1–2 (route, middleware xác thực, một cổng giao diện như <code>EquipmentPort</code>, luồng CI) để cả 4 dev trong đội lập tức làm song song mà không phải chờ bạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mẫu thử có giới hạn giờ (Time-boxed PoC / Spike)</div><div class="lz-nsub">Trước khi ký một ADR khó đảo ngược, tự tay viết bản thử 4 tiếng để kiểm chứng thư viện, chỉ mục CSDL hay API ngoài có chạy đúng như quảng cáo không (ví dụ kiểm tra stream thật hay tương thích Prisma musl/glibc).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fitness Function tự động &amp; Rào chắn phát triển</div><div class="lz-nsub">Đưa luật ranh giới module, bộ quét bảo mật và smoke-test vào CI (<code>node:test</code>, ArchUnit, Spring Modulith) để máy kiểm nhanh, khách quan thay vì nhắc miệng lặp đi lặp lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Review PR chạm ranh giới, săn bug khó &amp; dọn nợ kỹ thuật</div><div class="lz-nsub">Nhận phần việc dọn hạ tầng test chập chờn hay bug không nằm trên đường găng để tự mình "nếm mùi" thời gian build và nỗi khổ trải nghiệm lập trình (<strong>DX</strong> — Developer Experience) hằng ngày của dev — còn luồng tính năng chính trong sprint thì nhường trọn cho đội dev.</div></div></div>
</div>

<p><strong>Nếu… thì sao?</strong> Điều gì xảy ra nếu một Software Architect đã hai năm không gõ dòng TypeScript nào lại ép một đội Node.js 4 người làm LabFlow phải theo khuôn mẫu doanh nghiệp 7 tầng nặng nề? Chỉ sau ba tuần, lập trình viên mất nửa sprint để chép đi chép lại cùng một dữ liệu qua năm lớp DTO giống hệt nhau, review PR kéo lê lết, và đến sát hạn demo mọi người bắt đầu tự chế "đường tắt ngầm" bỏ qua hết các tầng — kết quả là đội gánh <em>cả hai</em>: vừa chậm ra tính năng, vừa vỡ nát ranh giới. Chỉ cần tự tay dựng một walking skeleton nhỏ vào Ngày 1, kiến trúc sư sẽ thấy ngay tầng nào thừa để cắt bỏ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Rơi vào một trong hai thái cực: "Tháp ngà 0% code" hoặc "Anh hùng nút cổ chai".</strong> Bỏ hẳn code khiến sơ đồ của bạn xa rời thực tế và làm đội dev mất niềm tin. Ôm trọn tính năng lõi của sprint khiến bạn thành điểm nghẽn duy nhất mỗi khi bận họp với khách hàng. Hãy viết <em>code mở đường</em> (walking skeleton, cổng giao diện, PoC, fitness test CI) để nhân tốc độ của cả đội lên thay vì bắt đồng đội xếp hàng chờ nhánh của bạn.</p></div>

<h3>3. Kỹ năng mềm mới là kỹ năng chính: dẫn dắt không cần chức quyền, thương lượng và "phiên dịch"</h3>
<p>Trong <em>Fundamentals of Software Architecture</em> (2020), Richards &amp; Ford liệt kê tám kỳ vọng cốt lõi của một kiến trúc sư: ra quyết định kiến trúc, phân tích liên tục, cập nhật công nghệ, đảm bảo tuân thủ, tiếp xúc đa dạng, hiểu miền nghiệp vụ, <strong>kỹ năng giao tiếp – làm việc với con người (interpersonal skills)</strong> và <strong>hiểu động lực tổ chức (understanding politics)</strong>. Tương tự, đề cương chính thức của chứng chỉ <a href="https://www.isaqb.org/" target="_blank" rel="noopener">iSAQB CPSA-F</a> xếp giao tiếp và thống nhất các bên liên quan là năng lực bắt buộc ngang hàng với thiết kế kỹ thuật. Vì sao vậy?</p>

<p>Bởi vì kiến trúc sư hầu như <strong>không bao giờ</strong> có quyền quản lý trực tiếp (line-management authority) lên PM, khách hàng, giám đốc tài chính hay thậm chí lập trình viên ở đội khác. Bạn không thể ra lệnh cho PM lùi ngày ra mắt hay bắt đội bên cạnh sửa API. Vũ khí thật sự của kiến trúc sư là <strong>dẫn dắt không cần chức quyền (influence without authority)</strong> — giúp những người có mục tiêu mâu thuẫn nhau cùng nhìn thấy sự thật và chốt được một đánh đổi tỉnh táo. Hãy nhớ hình ảnh <strong>chiếc thang máy kiến trúc (architectural elevator)</strong>: bạn phải bước ra khỏi <em>phòng máy</em> (chỉ mục SQL, event loop của Node, tầng ảnh Docker) rồi đi lên <em>tầng lãnh đạo</em> (ngày ra mắt, hoá đơn cloud, phạt SLA, niềm tin người dùng) mà vẫn nói đúng sự thật ở cả hai tầng.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lắng nghe ràng buộc &amp; nỗi lo thật</span><span class="lz-d">Trước khi đề xuất giải pháp, hãy tìm xem PM, giảng viên hay khách hàng đang sợ điều gì nhất (phạt trễ hợp đồng, vượt ngân sách VPS, trượt kiểm định bảo mật).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phiên dịch sang 4 "đồng tiền" nghiệp vụ</span><span class="lz-d">Đừng tranh cãi bằng thuật ngữ hàn lâm ("vi phạm Clean Architecture"). Hãy quy đổi hệ quả kỹ thuật ra <strong>Tiến độ (Schedule), Chi phí (Cost), Rủi ro (Risk) và Khả năng đảo ngược (Reversibility)</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đưa 2–3 phương án thay vì nói "Không"</span><span class="lz-d">Nói "Không làm được" làm đối phương phòng thủ ngay. Nói "Phương án A kịp thứ Sáu nhưng chịu rủi ro X; Phương án B thêm 3 ngày và triệt tiêu X" biến họ thành người đồng quyết định.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi lại &amp; giữ thái độ cầu thị</span><span class="lz-d">Chốt phương án và rủi ro đã chấp nhận vào ADR 1 trang, review code bằng sự tôn trọng, và sẵn sàng sửa quyết định công khai khi phép đo hay phản hồi của dev chứng minh bạn đã nhìn sót.</span></div>
</div>

<p>Hãy xem cuộc đối thoại xoay chuyển khác hẳn ra sao khi bạn dịch thuật ngữ dev sang ngôn ngữ của các bên liên quan qua bốn tình huống bạn chắc chắn sẽ gặp ở đồ án SWP391/SEP490, OJT và đi làm outsourcing:</p>

<table>
<thead>
  <tr>
    <th>Tình huống thực tế</th>
    <th>Cách nói thuật ngữ (Thường bị gạt bỏ)</th>
    <th>Cách "phiên dịch" của Kiến trúc sư (Được lắng nghe &amp; chốt việc)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>PM xin bỏ qua kiểm tra ranh giới &amp; smoke-test để kịp demo khách hàng thứ Sáu</strong></td>
    <td>"Không được, bỏ fitness test là phá vỡ Hexagonal Architecture và sinh nợ kỹ thuật."</td>
    <td>"Mình có hai phương án: (1) Lên bản thứ Sáu bỏ cổng smoke-test 2 phút, chấp nhận rủi ro dính lỗi 404 hoặc 502 ngay lúc đang demo trước khách; hoặc (2) Cắt một màn hình xuất báo cáo ưu tiên thấp để luồng đặt phòng lõi vẫn kịp thứ Sáu <em>kèm</em> cổng smoke bảo vệ. Anh/chị muốn chốt rủi ro nào?"</td>
  </tr>
  <tr>
    <td><strong>Khách hàng / BrSE đòi gắn thêm đồng bộ trực tiếp hệ thống ERP cũ giữa sprint</strong></td>
    <td>"Làm vậy gây ghép nối thời gian chặt và vi phạm cô lập bounded context."</td>
    <td>"Nếu gọi đồng bộ trực tiếp sang ERP cũ, mỗi đêm ERP bảo trì là sinh viên không đặt được phòng lab. Nếu bọc qua gateway có giới hạn quyền + hàng đợi nền, luồng đặt phòng vẫn sống 100% — tốn thêm 2 man-day hôm nay để khỏi tốn 2 tuần chữa cháy sự cố sau này."</td>
  </tr>
  <tr>
    <td><strong>PR của một bạn junior import thẳng <code>equipment/internal/db.ts</code></strong></td>
    <td>"Code đường tắt rác quá, không đọc ADR à? Đóng PR viết lại hết đi."</td>
    <td>"Luồng đặt phòng bạn làm chạy nhanh và gọn rồi! Có một điểm kết cấu nhỏ: gọi thẳng vào <code>equipment/internal/db.ts</code> khiến tuần sau bên Equipment đổi bảng là API của bạn vỡ theo. Mình cùng thêm một hàm trên <code>EquipmentPort</code> nhé — mất 10 phút mà hai module tách nhau sạch sẽ."</td>
  </tr>
  <tr>
    <td><strong>Hội đồng SEP490 hỏi: "Sao nhóm không tách 5 microservices cho hiện đại?"</strong></td>
    <td>"Microservices phức tạp quá, nhóm em không kịp thời gian làm ạ."</td>
    <td>"Nhóm em đã cân nhắc microservices trên ràng buộc thật: 4 sinh viên, 14 tuần, một VPS 6 GB và yêu cầu không trùng lịch tuyệt đối (<code>QAS-1</code>). Theo <code>ADR-0002</code> và <code>ADR-0003</code>, Modular Monolith có cổng CI khoá ranh giới cộng một worker bất đồng bộ cho IoT giúp giữ giao dịch ACID và triển khai gọn hôm nay, đồng thời để sẵn đường nối sạch để tách dịch vụ về sau nếu thật sự cần mở rộng độc lập hoặc tách đội."</td>
  </tr>
</tbody>
</table>

<p><strong>Nếu… thì sao?</strong> Ở công ty gia công, chuyện gì xảy ra nếu Solution Architect đi presales lỡ hứa với khách hàng tích hợp ERP cũ + AI trong 6 tuần mà chưa hỏi Delivery Tech Lead — người biết rõ hệ thống ERP cũ có cơ chế xác thực chập chờn và ước tính cần 12 tuần? Một Tech Lead thiếu kỹ năng mềm sẽ than phiền trong nhóm chat riêng rồi để dự án vỡ tiến độ. Một Tech Lead trưởng thành sẽ lập <strong>bảng phân tích rủi ro 1 trang + 3 phương án cụ thể</strong> (Giai đoạn 1 tuần 6 chạy tra cứu sinh viên chỉ đọc qua cổng giới hạn để kịp mốc demo, Giai đoạn 2 tuần 10 mới đồng bộ ghi hai chiều; hoặc bổ sung 2 kỹ sư kèm chi phí làm quen) rồi ngồi họp thẳng với Solution Architect và PM ngay <em>Tuần 1</em> khi lịch vẫn còn xoay được.</p>

<p><em>Xem trước (không dạy lấn):</em> Lên Chương 12, bạn sẽ học chuyên sâu các khuôn khổ làm việc trong tổ chức lớn — Định luật Conway và Team Topologies (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1</a>), quy trình ra quyết định Advice Process (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-2-ra-quyet-dinh">Bài 12.2</a>), kịch bản thuyết trình – đàm phán trước hội đồng và khách hàng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-3-giao-tiep">Bài 12.3</a>), quản trị kiến trúc không thành tháp ngà (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-4-quan-tri">Bài 12.4</a>) và lộ trình phát triển từ dev lên kiến trúc sư (<a href="/courses/software-architecture/learn?lessonSlug=swarch-12-5-nghe-nghiep">Bài 12.5</a>).</p>

<h3>4. Chạy thử từng bước: định tuyến vai kiến trúc, mô phỏng cân bằng code và dựng Walking Skeleton (Node.js &amp; Java 21)</h3>
<p><em>Lưu ý môi trường:</em> Mọi tệp TypeScript dưới đây chỉ dùng cú pháp kiểu xoá được (không <code>enum</code>, không <code>namespace</code>, không thuộc tính tham số constructor) và chạy trực tiếp từ Node 23.6+ và Node 22.18+ (bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Toàn bộ khối output bên dưới được chạy thật trên máy soạn (macOS arm64, Node 26.8.1, OpenJDK 21.0.9) — thời gian chạy (ms) trên máy bạn sẽ chênh nhẹ nhưng mọi kết quả đánh giá đều giữ nguyên.</p>

<p><strong>Demo 1 — Bộ định tuyến quyền quyết định theo vai &amp; phát hiện khoảng trống không chủ (<code>01-role-decision-router.ts</code>):</strong> Ta biến bảng bốn vai ở Mục 1 thành mã TypeScript chạy thật. Với sáu quyết định thực tế của LabFlow AI khi mở rộng đa cơ sở FPTU, chương trình đối chiếu từng quyết định với đúng vai chịu trách nhiệm chính (<code>TECH_LEAD</code>, <code>SOFTWARE_ARCHITECT</code>, <code>SOLUTION_ARCHITECT</code> hay <code>ENTERPRISE_ARCHITECT</code>), bắt lỗi ôm việc vặt sai tầng (<code>MISROUTED</code>) và cảnh báo khoảng trống không ai nhận chủ (<code>UNOWNED_BOUNDARY_RISK</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-1-5-loai-kien-truc-su/01-role-decision-router.ts</span>
function routeDecision(item: ArchDecisionCase): RoutingVerdict {
  let recommendedOwner: Role;
  let consultedRoles: Role[];
  let expectedDeliverable: string;

  if (item.scope === 'ORG_WIDE_STANDARD' || item.touchesComplianceOrMultiOrg) {
    recommendedOwner = 'ENTERPRISE_ARCHITECT';
    consultedRoles = ['SOLUTION_ARCHITECT', 'SOFTWARE_ARCHITECT'];
    expectedDeliverable = 'Org-wide standard + automated policy guardrail (not PDF-only)';
  } else if (item.scope === 'MULTI_SYSTEM_DELIVERY' || item.touchesBudgetOrVendor) {
    recommendedOwner = 'SOLUTION_ARCHITECT';
    consultedRoles = ['SOFTWARE_ARCHITECT', 'TECH_LEAD'];
    expectedDeliverable = 'C4 Context/Container + integration &amp; cost estimate + SLA risk log';
  } else if (item.scope === 'PRODUCT_CORE') {
    recommendedOwner = 'SOFTWARE_ARCHITECT';
    consultedRoles = ['TECH_LEAD'];
    expectedDeliverable = 'ADR + module boundary contract + CI fitness test / walking skeleton';
  } else {
    recommendedOwner = 'TECH_LEAD';
    consultedRoles = ['SOFTWARE_ARCHITECT'];
    expectedDeliverable = 'PR review + unit/integration test + sprint tech-debt note';
  }
  if (!item.ownerAssigned) {
    return { id: item.id, recommendedOwner, consultedRoles, expectedDeliverable,
      status: 'UNOWNED_BOUNDARY_RISK',
      note: 'No accountable owner assigned -&gt; shadow shortcuts &amp; security gaps likely' };
  }
  ...
}</code></pre>
<pre><code class="language-bash">node chay/swarch-1-5-loai-kien-truc-su/01-role-decision-router.ts</code></pre>
<div class="out">=== LabFlow AI &amp; Multi-Campus: Architect Role Decision Router ===
[ALIGNED] DEC-01: Fix booking race condition in Express handler &amp; add retry test
  Owner=TECH_LEAD | Consult=[SOFTWARE_ARCHITECT]
  Output: PR review + unit/integration test + sprint tech-debt note
  Note:   Owner matches scope; must validate with runnable PoC or CI check
[ALIGNED] DEC-02: Isolate Equipment behind EquipmentPort &amp; enforce CI import guard
  Owner=SOFTWARE_ARCHITECT | Consult=[TECH_LEAD]
  Output: ADR + module boundary contract + CI fitness test / walking skeleton
  Note:   Owner matches scope; must validate with runnable PoC or CI check
[ALIGNED] DEC-03: Integrate LabFlow with 3-campus ERP + pick cloud host &amp; LLM budget
  Owner=SOLUTION_ARCHITECT | Consult=[SOFTWARE_ARCHITECT, TECH_LEAD]
  Output: C4 Context/Container + integration &amp; cost estimate + SLA risk log
  Note:   Owner matches scope; must validate with runnable PoC or CI check
[ALIGNED] DEC-04: Mandate SSO + student PII data-residency standard across all campus apps
  Owner=ENTERPRISE_ARCHITECT | Consult=[SOLUTION_ARCHITECT, SOFTWARE_ARCHITECT]
  Output: Org-wide standard + automated policy guardrail (not PDF-only)
  Note:   Owner matches scope; must validate with runnable PoC or CI check
[MISROUTED] DEC-05: Choose private helper naming inside booking/date-format.ts
  Owner=TECH_LEAD | Consult=[SOFTWARE_ARCHITECT]
  Output: PR review + unit/integration test + sprint tech-debt note
  Note:   Assigned to ENTERPRISE_ARCHITECT, but scope=SINGLE_SQUAD belongs to TECH_LEAD
[UNOWNED_BOUNDARY_RISK] DEC-06: Scoped credentials &amp; audit logging for Legacy Student API integration
  Owner=SOLUTION_ARCHITECT | Consult=[SOFTWARE_ARCHITECT, TECH_LEAD]
  Output: C4 Context/Container + integration &amp; cost estimate + SLA risk log
  Note:   No accountable owner assigned -&gt; shadow shortcuts &amp; security gaps likely
Summary: 4 ALIGNED | 1 MISROUTED | 1 UNOWNED_BOUNDARY_RISK</div>

<p>Hãy nhìn kỹ hai dòng cuối: <code>DEC-05</code> bắt lỗi quan liêu kiểu tháp ngà (đẩy chuyện đặt tên hàm tiện ích nội bộ lên tận Enterprise Architect), còn <code>DEC-06</code> chỉ ra đúng kẽ hở phân tán trách nhiệm khiến khoá siêu quản trị bị dán bừa khi không ai đứng ra làm chủ ranh giới tích hợp liên hệ thống.</p>

<p><strong>Demo 2 — Mô phỏng cân bằng "Kiến trúc sư có code": Tháp ngà vs. Nút cổ chai vs. Người mở đường (<code>02-bottleneck-vs-enabler-sim.ts</code>):</strong> Mô hình sprint 10 ngày tất định dưới đây (với các giả định sư phạm minh bạch, in sẵn trong mã để bạn tự sửa lại) cho một đội LabFlow 4 dev + 1 kiến trúc sư giúp bạn <em>nhìn tận mắt</em> vì sao <em>code cái gì</em> quan trọng không kém chuyện <em>có code hay không</em>:</p>

<pre><code class="language-bash">node chay/swarch-1-5-loai-kien-truc-su/02-bottleneck-vs-enabler-sim.ts</code></pre>
<div class="out">=== 10-Day LabFlow Sprint Model (4 Devs + 1 Architect, Pedagogical Assumptions) ===
Mode A: Ivory Tower (0% code, slides only)
  ArchCode=0% | Points=26 | Blocked=2 dev-days | Rework=6 dev-days | DriftShipped=2
  Verdict: HIGH_DRIFT_AND_LATE_REWORK
Mode B: Critical-Path Bottleneck (hogs core feature)
  ArchCode=~60% (interrupted) | Points=30 | Blocked=10 dev-days | Rework=1 dev-days | DriftShipped=0
  Verdict: TEAM_STARVED_BY_ARCHITECT_BOTTLENECK
Mode C: Enabler Coding Architect (skeleton + ports + CI)
  ArchCode=~30% (enabling code) | Points=39 | Blocked=0 dev-days | Rework=0 dev-days | DriftShipped=0
  Verdict: OPTIMAL_FLOW_AND_ZERO_DRIFT</div>

<p>Đọc liền ba chế độ (nhớ rằng các con số là kết quả của giả định sprint minh bạch mà bạn sẽ tự thử chỉnh ở phần Thực hành): <strong>Mode A (Tháp ngà)</strong> cho sản lượng thấp nhất (<code>26</code> điểm), phải làm lại muộn (<code>6</code> ngày-người rework) và để lọt <code>2</code> đường tắt phá ranh giới lên sản phẩm. <strong>Mode B (Nút cổ chai)</strong> không bị lệch ranh giới nhưng làm cả đội "đói việc" mất <code>10</code> ngày-người chờ đợi mỗi khi kiến trúc sư bị gọi họp rời khỏi nhánh tính năng lõi. <strong>Mode C (Người mở đường)</strong> mở khoá cho cả 4 dev chạy song song (<code>39</code> điểm, <code>0</code> ngày bị chặn, <code>0</code> sai lệch) nhờ dồn ~30% thời lượng code vào Walking Skeleton, cổng giao diện, PoC và chốt kiểm CI.</p>

<p><strong>Demo 3 — "Code mở đường" ngoài đời thật: Walking Skeleton + Cổng kiểm CI kép hai vai (<code>03-enabler-walking-skeleton.test.ts</code>):</strong> Hãy xem trực tiếp Mode C trông như thế nào trong một mini-repo TypeScript nhiều tệp tại <code>chay/swarch-1-5-loai-kien-truc-su/labflow-org/</code>. Kiến trúc sư dựng sẵn hai cổng công khai gọn nhẹ (<code>equipment/port.ts</code> và <code>integration/gateway.ts</code> chỉ dùng quyền hẹp <code>students:read:status</code> kèm mã kiểm toán <code>auditId</code>), một <code>BookingService</code> chạy thông suốt, tệp hợp đồng đọc bằng máy (<code>contracts/decision-rights.json</code>) và một bộ test <code>node:test</code> tự quét đệ quy mọi tệp <code>.ts</code> production dưới <code>labflow-org/src/</code> (chỉ loại trừ thư mục mẫu lỗi <code>shadow/</code>) để kiểm <strong>đồng thời</strong> cả luật bảo mật của Enterprise Architect lẫn ranh giới module của Software Architect — chứng minh nó tóm gọn ngay cả tệp đường tắt mới tạo lẫn tệp đường tắt ngầm mô phỏng (<code>src/shadow/legacy-shortcut.ts</code>) vừa lộ khoá <code>SHARED_SUPER_ADMIN_KEY</code> vừa chọc thẳng vào <code>equipment/internal/db.ts</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-1-5-loai-kien-truc-su/03-enabler-walking-skeleton.test.ts</span>
function scanFileViolations(relFile: string): string[] {
  const fullPath = path.join(ROOT, 'src', relFile);
  const content = fs.readFileSync(fullPath, 'utf8');
  const violations: string[] = [];
  const moduleName = relFile.split('/')[0];

  <span class="tok-comment">// 1. Luật bảo mật tầm Enterprise Architect (chạy trong CI, không nằm chết trên PDF)</span>
  for (const forbidden of CONTRACT.enterpriseSecurityRules.forbiddenPatterns) {
    if (content.includes(forbidden)) {
      violations.push(&#96;[ENTERPRISE_SECURITY] &#36;{relFile}: forbidden credential pattern "&#36;{forbidden}"&#96;);
    }
  }

  <span class="tok-comment">// 2. Luật ranh giới module tầm Software Architect</span>
  const importRegex = /from&#92;s+['"]([^'"]+)['"]/g;
  for (const match of content.matchAll(importRegex)) {
    const spec = match[1];
    if (!spec.startsWith('.')) continue;
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(relFile), spec));
    const targetModule = resolved.split('/')[0];
    if (targetModule === moduleName) continue;

    const rule = CONTRACT.softwareArchitectBoundaries[moduleName];
    if (!rule) {
      if (resolved.includes('/internal/')) {
        violations.push(&#96;[SOFTWARE_BOUNDARY] &#36;{relFile}: crosses into internal path "&#36;{resolved}"&#96;);
      }
      continue;
    }
    if (!rule.allowedImports.includes(targetModule)) {
      violations.push(&#96;[SOFTWARE_BOUNDARY] &#36;{relFile}: "&#36;{moduleName}" cannot import "&#36;{targetModule}"&#96;);
    }
    if (rule.forbidInternalPath &amp;&amp; resolved.includes('/internal/')) {
      violations.push(&#96;[SOFTWARE_BOUNDARY] &#36;{relFile}: must use public port, not "&#36;{resolved}"&#96;);
    }
  }

  return violations;
}</code></pre>
<pre><code class="language-bash">node --no-warnings --test --test-reporter=spec chay/swarch-1-5-loai-kien-truc-su/03-enabler-walking-skeleton.test.ts</code></pre>
<div class="out">✔ Walking skeleton: BookingService works end-to-end via EquipmentPort + ScopedDirectoryGateway (0.55425ms)
✔ Production modules pass both Enterprise security &amp; Software Architect boundary gates (1.097875ms)
✔ Shadow-architecture shortcut is blocked on BOTH Enterprise secret &amp; Software internal-import rules (0.324583ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 101.243958</div>

<p>Chỉ trong 101 ms, một bộ test thực thi được đã thay thế hai tập tài liệu quy định hay bị bỏ quên: mọi lập trình viên đều chạy nó ngay trên máy và trên từng pull request, và nhờ Test #2 quét đệ quy mọi tệp <code>.ts</code> trong <code>labflow-org/src/</code>, không một khoá siêu quản trị lộ lọt hay đường import chọc ruột DB nào — kể cả trong tệp đường tắt mới tạo — có thể lọt vào nhánh <code>main</code>.</p>

<p><strong>Demo 4 — Bên Spring Boot / Java 21 tương đương:</strong> Nếu đội OJT của bạn dùng Java 21 + Spring Boot, đúng hai chốt chặn chống "tháp ngà" và chống "nói toàn thuật ngữ" ấy vẫn áp dụng y hệt. Trước hết, chạy tệp JDK 21 độc lập dưới đây để phân loại bốn đề xuất kiến trúc theo phạm vi vai và chặn cả đề xuất chỉ vẽ slide lẫn đề xuất thiếu tác động tiến độ – chi phí – rủi ro:</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/swarch-1-5-loai-kien-truc-su/04-JavaRoleGovernanceCheck.java (chạy trực tiếp bằng JDK 21)</span>
static String evaluate(Proposal p) {
    if (!p.hasRunnablePocOrCiGuard()) {
        return "BLOCKED_IVORY_TOWER (add runnable PoC or CI fitness check before sign-off)";
    }
    if (!p.statesScheduleCostRisk()) {
        return "NEEDS_STAKEHOLDER_TRANSLATION (add schedule, cost &amp; risk impact for PM/client)";
    }
    return "READY_FOR_REVIEW (code-verified + stakeholder-ready)";
}</code></pre>
<div class="out">=== Java 21 Counterpart: Architect Role &amp; Anti-Ivory-Tower Gate ===
[PROP-01] SOFTWARE_ARCHITECT  | Extract EquipmentPort + ArchUnit rule -&gt; READY_FOR_REVIEW (code-verified + stakeholder-ready)
[PROP-02] SOFTWARE_ARCHITECT  | Adopt 7-layer enterprise framework (slides only) -&gt; BLOCKED_IVORY_TOWER (add runnable PoC or CI fitness check before sign-off)
[PROP-03] SOLUTION_ARCHITECT  | Multi-campus Cloud + LLM Gateway integration -&gt; NEEDS_STAKEHOLDER_TRANSLATION (add schedule, cost &amp; risk impact for PM/client)
[PROP-04] ENTERPRISE_ARCHITECT | University-wide SSO + scoped token CI scanner -&gt; READY_FOR_REVIEW (code-verified + stakeholder-ready)</div>

<p>Còn bên trong một ứng dụng Spring Boot Modular Monolith thật, Software Architect và Tech Lead dựng chính Walking Skeleton ấy bằng cách để lớp adapter lưu trữ ở mức <strong>package-private</strong> trong <code>com.labflow.equipment</code> (không ghi <code>public</code> — trình biên dịch Java tự chặn luôn việc package <code>booking</code> import nội bộ của <code>equipment</code>) và đặt cấu hình tích hợp danh bạ vào đúng package tích hợp riêng (<code>com.labflow.integration</code>) qua một record <code>@ConfigurationProperties</code> có compact constructor tự kiểm tra <code>baseUrl</code> và <code>requiredScope</code> ngay lúc khởi động. <em>(Đoạn mã gồm 3 tệp tách biệt dưới đây không chạy trong bài — cần dự án Spring Boot đầy đủ; hành vi kiểm ranh giới và cổng phân quyền tương đương đã chạy thật ở Demo 3 phía trên, và bạn sẽ tự động khoá package bằng ArchUnit ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot Walking Skeleton tách rõ 3 tệp riêng biệt (không chạy tại đây)</span>

<span class="tok-comment">// Tệp 1: src/main/java/com/labflow/equipment/EquipmentPort.java</span>
package com.labflow.equipment;

public interface EquipmentPort { <span class="tok-comment">// Cổng công khai mà com.labflow.booking được phép gọi</span>
    boolean isKitAvailable(String kitId);
}

<span class="tok-comment">// Tệp 2: src/main/java/com/labflow/equipment/EquipmentPortAdapter.java</span>
package com.labflow.equipment;

<span class="tok-comment">// Package-private (không có 'public'): com.labflow.booking KHÔNG THỂ import lớp nội bộ này</span>
@Service
class EquipmentPortAdapter implements EquipmentPort {
    private final EquipmentInternalRepository repo;
    EquipmentPortAdapter(EquipmentInternalRepository repo) { this.repo = repo; }
    public boolean isKitAvailable(String kitId) { return repo.existsByKitIdAndAvailableTrue(kitId); }
}

<span class="tok-comment">// Tệp 3: src/main/java/com/labflow/integration/DirectoryClientProps.java</span>
package com.labflow.integration;

<span class="tok-comment">// Cấu hình tích hợp chuẩn Enterprise: compact constructor kiểm tra ngay lúc khởi động</span>
@ConfigurationProperties(prefix = "labflow.directory")
public record DirectoryClientProps(String baseUrl, String requiredScope) {
    public DirectoryClientProps {
        if (baseUrl == null || !baseUrl.startsWith("https://")) {
            throw new IllegalArgumentException("labflow.directory.base-url must use https://");
        }
        if (requiredScope == null || requiredScope.isBlank()
                || requiredScope.toLowerCase().contains("admin")
                || requiredScope.equals("*")) {
            throw new IllegalArgumentException("requiredScope must be least-privilege, never super-admin");
        }
    }
}</code></pre>

<h3>5. Đánh đổi khi phân vai kiến trúc — và mẫu ADR-0011 hoàn chỉnh cho LabFlow AI</h3>
<p>Cũng như mọi mẫu kiến trúc khác trong khoá học, việc tách rõ các vai kiến trúc sư tuân theo Định luật Thứ nhất — luôn có được, có mất và có lúc không nên dùng:</p>
<ul>
  <li><strong>Được gì:</strong> Rõ người chịu trách nhiệm cho ranh giới liên đội và rào chắn bảo mật/tuân thủ; giảm kẽ hở phân tán trách nhiệm; đội dev chạy nhanh hơn (Tech Lead giải quyết chuyện nội bộ trong ngày thay vì chờ hội đồng Enterprise); giao tiếp với khách hàng và ban lãnh đạo mạch lạc hơn.</li>
  <li><strong>Mất gì:</strong> Chi phí bàn giao thông tin giữa các vai; nguy cơ "tam sao thất bản" nếu Solution Architect chốt hợp đồng với khách mà không hỏi Tech Lead; nguy cơ trượt lên tháp ngà nếu kiến trúc sư tách hẳn khỏi mã nguồn.</li>
  <li><strong>Khi nào KHÔNG nên tách thành 4 chức danh toàn thời gian:</strong> Đồ án nhóm 4 sinh viên SWP391/SEP490, trang web tự vận hành như <code>cuongthai.com</code> hay startup 5 người. Bày ra một chức danh Enterprise Architect hay Solution Architect ngồi không code ở quy mô đó chỉ đẻ thêm thủ tục. Thay vào đó, hãy giữ bốn <em>chiếc mũ</em> minh bạch trong một Thoả thuận làm việc gọn nhẹ để ai cũng rõ lúc nào mình đang quyết việc cấp đội, cấp sản phẩm hay cấp chính sách.</li>
</ul>

<p>Nối tiếp mạch nhật ký quyết định của LabFlow AI sau <code>ADR-0010</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Bài 1.4</a>), đây là mẫu <strong>ADR-0011</strong> hoàn chỉnh bạn có thể chép dùng ngay cho đồ án nhóm hoặc đội OJT của mình:</p>

<pre><code class="language-text"># ADR-0011: Quyền quyết định kiến trúc, phân mũ vai trò &amp; luật chống Tháp ngà cho LabFlow AI
# (Architectural Decision Rights, Role Hats &amp; Anti-Ivory-Tower Working Agreement)

- Status (Trạng thái): Accepted (2026-12-02)
- Deciders (Người chốt): Đội đồ án LabFlow (Tech Lead, Dev BE/FE, Giảng viên hướng dẫn)
- Related (Liên quan): ADR-0008 (Top 3 Đặc tính), ADR-0009 (QAS-1..6), ADR-0010 (Đánh đổi tra cứu phòng)

## Context (Bối cảnh)
Khi LabFlow AI bước từ thiết kế sang lập trình nhiều sprint (và chuẩn bị khả năng mở rộng đa cơ sở),
việc không rõ quyền quyết định gây ra hai thái cực: chuyện code nhỏ bị kéo dài trong họp, trong khi
ranh giới liên module và bảo mật tích hợp ngoài lại rơi vào khe hở sinh ra "đường tắt ngầm".

## Decision (Quyết định)
1. Phân quyền quyết định theo bán kính ảnh hưởng (dùng mũ vai trò gọn nhẹ cho đội 4 người):
   - Mũ Tech Lead: cài đặt nội bộ, review PR, xử lý bug/nợ kỹ thuật trong sprint (merge trong ngày).
   - Mũ Software Architect: ranh giới module, cổng công khai (EquipmentPort), thay đổi QAS, bộ ADR.
   - Mũ rà soát Solution/Enterprise (cùng Giảng viên/Chủ đầu tư): tích hợp hệ thống ngoài, trần chi
     phí hạ tầng/LLM và chính sách bảo mật/dữ liệu cá nhân toàn trường.
2. Luật chống Tháp ngà: mọi quy định Software/Solution/Enterprise ảnh hưởng tới an toàn chạy thật
   hoặc ranh giới module BẮT BUỘC đi kèm PoC chạy được, Walking Skeleton hoặc fitness test CI tự
   động (như 03-enabler-walking-skeleton.test.ts) — quy định chỉ nằm trên PDF/slide không có hiệu lực.
3. Luật Người mở đường (không thành nút cổ chai): người đội mũ Software Architect dồn thời gian code
   vào cổng giao diện, PoC và chốt kiểm CI — không ôm nhánh tính năng trên đường găng của sprint.
4. Luật Phiên dịch cho các bên liên quan: mọi đề xuất xin đổi tiến độ/phạm vi phải đưa ít nhất hai
   phương án kèm hệ quả về Tiến độ, Chi phí, Rủi ro và Khả năng đảo ngược.

## Consequences (Hệ quả)
- Tích cực: PR nội bộ merge nhanh, không còn ranh giới bảo mật/module vô chủ, đội dev tin tưởng nhau.
- Đánh đổi chấp nhận: Tốn khoảng 1–2 giờ đầu sprint để dựng walking skeleton và bộ kiểm CI trước
  khi cả đội mở loạt ticket tính năng.</code></pre>

<h3>6. Ở công ty làm thế nào</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thói quen 1</span><span class="lz-t">Architecture Guild thay cho hội đồng tháp ngà</span><span class="lz-d">Các công ty kỹ thuật trưởng thành thay "uỷ ban kiến trúc ngồi trên cao" bằng <strong>Architecture Guild</strong> họp gọn hằng tuần — nơi Tech Lead và Software Architect cùng góp ý RFC (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Bài 2.5</a>) và chia sẻ mẫu fitness test CI giữa các đội.</span></div>
  <div class="lz-step"><span class="lz-k">Thói quen 2</span><span class="lz-t">SA + Tech Lead rà chéo trước khi ký hợp đồng</span><span class="lz-d">Ở công ty gia công làm bài bản (như FPT Software), Solution Architect luôn rà nhanh 30 phút với Delivery Tech Lead <em>trước</em> khi chốt hạn chót hợp đồng trọn gói hay ước lượng tích hợp ERP cũ (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-1-mo-hinh-hop-dong">Agile Teamwork 9.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Thói quen 3</span><span class="lz-t">Lịch "xuống xưởng" pair code định kỳ</span><span class="lz-d">Software Architect dành nửa ngày mỗi sprint để lập trình cặp cùng dev, đọc log sự cố thật hoặc dọn khung test chập chờn — nhờ vậy họ cảm nhận trực tiếp đúng nỗi đau của đội thực thi.</span></div>
  <div class="lz-step"><span class="lz-k">Thói quen 4</span><span class="lz-t">Tập tư duy kiến trúc ngay từ kỳ OJT</span><span class="lz-d">Dù mới là thực tập sinh, bạn sẽ ghi điểm vượt trội nếu biết đọc ADR trước khi đụng vào cổng dùng chung, báo sớm rủi ro ranh giới và viết góp ý bình tĩnh kèm phương án trong PR và standup (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-4-khach-hang">Agile Teamwork 7.4</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-3-1-nhom">Interview Prep 3.1</a>).</span></div>
</div>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] "Em phân biệt giúp anh sự khác nhau thực tế giữa Tech Lead, Software Architect và Solution Architect — và khi vào OJT thì em sẽ làm việc hằng ngày với vai nào nhiều nhất?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Ba vai này khác nhau ở phạm vi quyết định, tầm nhìn thời gian và bên liên quan, chứ không phải sếp và nhân viên. <strong>Tech Lead</strong> làm việc trực tiếp mỗi ngày trong một đội 4–8 dev để review PR, viết code khung lõi và gỡ tắc sprint — đó là người em sẽ làm việc sát nhất khi đi OJT. <strong>Software Architect</strong> nhìn rộng qua một sản phẩm hoặc nhiều đội để giữ ranh giới module, đặc tính chất lượng, bộ ADR và fitness test CI. Còn <strong>Solution Architect</strong> hướng ra ngoài về phía khách hàng, nhà cung cấp, chi phí cloud và tích hợp đa hệ thống — rất phổ biến ở mảng presales và khởi động dự án tại công ty gia công."</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Thế còn Enterprise Architect khác Solution Architect ở điểm nào?" → Enterprise Architect đặt chuẩn công nghệ, bảo mật và tuân thủ dài hạn (2–5 năm) cho <em>toàn bộ danh mục hệ thống của doanh nghiệp</em>, còn Solution Architect giải quyết một dự án hoặc hợp đồng cụ thể trong khuôn khổ các chuẩn đó.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "Solution Architect là sếp của Software Architect, còn Software Architect thì chỉ vẽ sơ đồ UML chứ không code."</li>
    </ul>
  </li>
  <li><strong>[Fresher / 1–2 năm] "Vì sao các đội kỹ thuật rất ngại 'Kiến trúc sư tháp ngà' (Ivory Tower Architect), và một kiến trúc sư nên viết loại code nào để bám sát thực tế mà không biến thành nút cổ chai của sprint?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Kiến trúc sư tháp ngà bỏ đọc code và log thật nên quyết định của họ lệch khỏi thực tế — chẳng hạn chọn model LLM hay ORM chỉ theo bảng giá trên slide mà không đo chi phí token ẩn trong vòng lặp tool hay lỗi tương thích musl/glibc — khiến đội dev mất niềm tin. Ngược lại, nếu kiến trúc sư ôm code tính năng trên đường găng thì mỗi lần bận họp khách hàng sẽ làm 3–4 dev ngồi chờ nhánh của mình. Cách cân bằng đúng là viết <em>code mở đường</em>: Walking Skeleton và cổng giao diện Ngày 1–2, PoC giới hạn giờ để kiểm chứng rủi ro, fitness test CI tự động và review các PR chạm ranh giới."</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Làm sao chứng minh một quy định kiến trúc không phải giấy tờ suông?" → Biến nó thành bài kiểm tự động chạy trong CI — như tệp <code>03-enabler-walking-skeleton.test.ts</code> hay Spring Modulith/ArchUnit — báo đỏ build ngay trong vài trăm mili-giây khi có đường tắt vi phạm.</li>
      <li><em>Lỗi hay gặp:</em> Nghiêng hẳn sang một cực đoan: hoặc bảo "kiến trúc sư không cần code, chỉ cần lo chiến lược", hoặc bảo "kiến trúc sư phải tự tay code hết phần khó nhất của sprint".</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "Giả sử PM đề nghị bỏ qua bước kiểm tra ranh giới và smoke-test tự động để kịp demo cho khách hàng vào thứ Sáu. Em sẽ xử lý cuộc trao đổi đó ra sao?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Em sẽ không nói 'Không' cụt lủn hay dùng thuật ngữ hàn lâm kiểu 'vi phạm Clean Architecture'. Trước hết em xác nhận chung mục tiêu với PM là có buổi demo thứ Sáu thật trơn tru. Sau đó em quy đổi hệ quả kỹ thuật sang Tiến độ, Chi phí và Rủi ro bằng hai phương án rõ ràng: Phương án A lên bản thứ Sáu bỏ cổng smoke 2 phút, chấp nhận rủi ro gặp lỗi 404/502 ngay trước mặt khách (giống các sự cố build xanh nhưng chết lúc chạy thật); Phương án B cắt một màn hình phụ ít quan trọng để luồng đặt phòng lõi vẫn kịp thứ Sáu <em>và</em> có cổng smoke bảo vệ. Rồi ghi lại ngắn gọn rủi ro đã thống nhất."</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu PM vẫn chốt Phương án A — chạy không cần cổng kiểm đó thì sao?" → Nếu không chạm ngưỡng mất dữ liệu hay lộ bảo mật nghiêm trọng, em tôn trọng quyết định kinh doanh, ghi nhận rõ rủi ro đã chấp nhận và đặt ticket lắp lại chốt kiểm làm việc đầu tiên sáng thứ Hai để nợ kỹ thuật luôn minh bạch.</li>
      <li><em>Lỗi hay gặp:</em> Tranh cãi gay gắt bảo vệ lý thuyết sách vở, hoặc im lặng làm theo mà không cảnh báo trước rủi ro sập demo cho PM.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / Senior] "Solution Architect đi presales lỡ hứa với khách hàng tích hợp hệ thống ERP cũ trong 6 tuần, trong khi Tech Lead ước tính cần 12 tuần và chưa ai nhận trách nhiệm quản lý phân quyền khoá kết nối. Anh/chị tháo gỡ cả mâu thuẫn con người lẫn rủi ro kỹ thuật thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> "Em xử lý đồng thời cả hai mặt ngay Tuần 1 chứ không đợi sát hạn mới báo cháy. Về phía con người, em gom Solution Architect, PM và Tech Lead lại làm việc trên bằng chứng thay vì đổ lỗi: chạy một spike kỹ thuật 1 ngày vào API xác thực của ERP cũ để lộ rõ các điểm ẩn, rồi cùng soạn phương án chia pha trình khách hàng (ví dụ Pha 1 tuần 6 tra cứu chỉ đọc bằng khoá quyền hẹp để kịp mốc nghiệp vụ an toàn, Pha 2 tuần 10 mới đồng bộ ghi hai chiều). Về phía quản trị kỹ thuật, em chốt một chủ sở hữu duy nhất cho ranh giới tích hợp trong ADR và bọc luật bảo mật Enterprise bằng bộ quét CI chặn mọi khoá dùng chung hoặc không giới hạn quyền trước khi cho merge."</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Làm sao ngăn tình huống lệch pha này tái diễn ở hợp đồng tiếp theo?" → Thiết lập quy trình rà nhanh presales: mọi hợp đồng trọn gói có tích hợp hệ cũ rủi ro cao đều có Delivery Tech Lead hoặc Software Architect xem qua giả định và chạy spike ngắn trước khi ký chốt hạn.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ trích Solution Architect là "không biết gì về code", hoặc lao vào viết code luôn mà bỏ mặc sự vênh lịch 6 tuần vs. 12 tuần và lỗ hổng phân quyền chưa ai nhận chủ.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/swarch-1-5-loai-kien-truc-su/01-role-decision-router.ts</code> và quan sát vì sao <code>DEC-05</code> in <code>MISROUTED</code> còn <code>DEC-06</code> in <code>UNOWNED_BOUNDARY_RISK</code>. Sửa cả hai trong <code>01-role-decision-router.ts</code> (giao <code>DEC-05</code> cho <code>TECH_LEAD</code> và <code>DEC-06</code> cho <code>SOLUTION_ARCHITECT</code>), đồng thời thêm một mục <code>DEC-07</code> lấy từ chính đồ án của bạn — chạy lại tới khi dòng tổng kết in <code>0 MISROUTED | 0 UNOWNED_BOUNDARY_RISK</code> (sau đó hoàn nguyên nếu muốn giữ bản demo gốc).</li>
    <li>Chạy <code>node chay/swarch-1-5-loai-kien-truc-su/02-bottleneck-vs-enabler-sim.ts</code>. So sánh <code>Mode A</code> (<code>Points=26, Rework=6, DriftShipped=2</code>), <code>Mode B</code> (<code>Points=30, Blocked=10</code>) và <code>Mode C</code> (<code>Points=39, Blocked=0, DriftShipped=0</code>). Tiếp theo, đổi tham số <code>interruptedDays</code> trong lời gọi <code>simulateBottleneckCoder(4)</code> từ <code>4</code> thành <code>1</code> (giả sử kiến trúc sư chỉ bị họp cắt ngang 1 ngày thay vì 4 ngày), chạy lại và quan sát rằng ngay cả 1 ngày gián đoạn nhỏ trên đường găng vẫn tạo hiệu ứng domino thành <code>Blocked=3 dev-days</code> cho 3 đồng đội (<code>Points=37</code>, vẫn thua Mode C).</li>
    <li>Chạy <code>node --no-warnings --test --test-reporter=spec chay/swarch-1-5-loai-kien-truc-su/03-enabler-walking-skeleton.test.ts</code> và xác nhận cả 3 bài kiểm đều xanh. Tiếp theo, mô phỏng một đường tắt lúc gấp sprint bằng cách tạm thêm dòng <code>import { findKitRow } from '../equipment/internal/db.ts';</code> vào <code>chay/swarch-1-5-loai-kien-truc-su/labflow-org/src/booking/service.ts</code>, chạy lại test để thấy bài kiểm số 2 báo <strong>đỏ</strong> với nhãn <code>[SOFTWARE_BOUNDARY]</code>, rồi xoá dòng import sai đó cho cả 3 test xanh trở lại.</li>
    <li><em>(Tuỳ chọn kiểm tra Java 21)</em> Chạy <code>java chay/swarch-1-5-loai-kien-truc-su/04-JavaRoleGovernanceCheck.java</code> để xem <code>PROP-02</code> bị chặn <code>BLOCKED_IVORY_TOWER</code> còn <code>PROP-03</code> bị báo <code>NEEDS_STAKEHOLDER_TRANSLATION</code>. Thử sửa hai cờ boolean đó sang <code>true</code> trên một bản sao để xác nhận cả 4 đề xuất đều đạt <code>READY_FOR_REVIEW</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn đã xử lý sạch <code>DEC-05</code> và <code>DEC-06</code> trong <code>01-role-decision-router.ts</code>, tự tay kích hoạt và sửa được lỗi đỏ <code>[SOFTWARE_BOUNDARY]</code> trong <code>03-enabler-walking-skeleton.test.ts</code> (quay về <code>pass 3 / fail 0</code>), và đối chiếu được cách áp <code>ADR-0011</code> vào nhóm đồ án của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Enterprise Architect (Kiến trúc sư doanh nghiệp)</span><span class="v">Kiến trúc sư hoạt động ở tầm toàn tổ chức (2–5 năm), thống nhất chiến lược công nghệ, chuẩn bảo mật/tuân thủ và nền tảng dùng chung qua nhiều sản phẩm.</span></div>
  <div class="kv"><span class="k">Solution Architect (Kiến trúc sư giải pháp)</span><span class="v">Kiến trúc sư chịu trách nhiệm một giải pháp kinh doanh hoặc dự án khách hàng đầu–cuối: tích hợp đa hệ thống, chọn cloud/vendor, ước lượng chi phí và SLA.</span></div>
  <div class="kv"><span class="k">Software Architect (Kiến trúc sư phần mềm)</span><span class="v">Kiến trúc sư giữ kết cấu bên trong của sản phẩm xuyên 1–4 đội: phong cách kiến trúc, ranh giới module/miền, ADR, walking skeleton và fitness test CI.</span></div>
  <div class="kv"><span class="k">Technical Lead / Tech Lead (Trưởng nhóm kỹ thuật)</span><span class="v">Người dẫn dắt kỹ thuật trực tiếp trong một đội (4–8 dev), giữ chất lượng code hằng ngày, review PR, viết nền tảng khó, kèm junior và xử lý rủi ro sprint.</span></div>
  <div class="kv"><span class="k">Ivory Tower Architect (Kiến trúc sư tháp ngà)</span><span class="v">Anti-pattern khi kiến trúc sư ngừng đọc code, test và log vận hành thật mà chỉ ban hành quy định xa thực tế qua slide và PDF.</span></div>
  <div class="kv"><span class="k">Walking Skeleton (Khung xương chạy được đầu tiên)</span><span class="v">Lát cắt dọc mỏng nhất chạy được đầu–cuối (route, cổng giao diện, cấu hình xác thực, bộ kiểm CI) dựng sớm để cả đội dev làm song song mà không phải chờ.</span></div>
  <div class="kv"><span class="k">Influence Without Authority (Dẫn dắt không cần chức quyền)</span><span class="v">Thuyết phục PM, khách hàng và các đội ngang hàng đồng thuận bằng lắng nghe, số liệu và đánh đổi rõ ràng thay vì mệnh lệnh hành chính.</span></div>
  <div class="kv"><span class="k">Shadow Architecture &amp; Responsibility Diffusion (Kiến trúc ngầm &amp; phân tán trách nhiệm)</span><span class="v">Các đường tắt không kiểm soát (như khoá siêu quản trị dán cứng hay chọc thẳng DB nội bộ) lọt qua khi ranh giới bị bỏ trống chủ sở hữu giữa các vai kiến trúc sư.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Enterprise, Solution, Software Architect và Tech Lead</strong> khác nhau ở <em>phạm vi, tầm nhìn thời gian và bên liên quan chính</em> — không phải quan hệ sếp và cấp dưới; đội nhỏ hay hệ thống tự vận hành như <code>cuongthai.com</code> tách bốn <strong>chiếc mũ</strong> thay vì bày bốn chức danh toàn thời gian.</li>
  <li>Phân rõ <strong>quyền quyết định</strong> giúp chặn cả hai thái cực: tầng Enterprise soi chuyện đặt tên hàm nhỏ, và ranh giới bảo mật tích hợp ngoài bị bỏ trống chủ sở hữu rơi vào kẽ hở giữa các vai.</li>
  <li><strong>Kiến trúc sư vẫn phải code</strong> để không rời xa thực tế chạy thật và nỗi khổ của dev — nhưng phải tập trung vào <strong>code mở đường</strong> (walking skeleton, cổng giao diện, PoC, fitness test CI) thay vì ôm nhánh tính năng trên đường găng làm nút cổ chai cả đội.</li>
  <li>Các bài kiểm tự động trong CI biến quy định bảo mật trên PDF và ranh giới trên slide thành chốt chặn thật, bắt đường tắt ngầm chỉ trong vài mili-giây.</li>
  <li><strong>Kỹ năng mềm mới là kỹ năng chính</strong> của nghề kiến trúc sư: lắng nghe nỗi lo thật của các bên, dịch đánh đổi kỹ thuật sang <strong>Tiến độ, Chi phí, Rủi ro và Khả năng đảo ngược</strong>, và luôn đưa 2–3 phương án trung thực thay cho lời từ chối cụt lủn.</li>
  <li>Bạn đã hoàn thành trọn năm bài học Chương 1! Hãy ghép toàn bộ kiến thức từ Bài 1.1–1.5 vào <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">1.6 — Lab Chương 1 &amp; Mốc dự án 1</a> và tự kiểm tra tư duy qua <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-7-quiz">1.7 — Kiểm tra Chương 1</a> (xem thêm lộ trình <a href="/roadmap/software-architect">Software Architect</a> và <a href="/roadmap/backend">Backend</a>).</li>
</ul>

<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB — International Software Architecture Qualification Board</span><span class="lc-sub">Đề cương chuẩn CPSA-F định nghĩa rõ trách nhiệm, đầu ra và kỹ năng giao tiếp với các bên liên quan của kiến trúc sư phần mềm thực chiến.</span></span>
</a>
<a class="link-card" href="https://teamtopologies.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Team Topologies (Skelton &amp; Pais)</span><span class="lc-sub">Tài liệu nền tảng về cách khớp cấu trúc đội, tải nhận thức và chế độ tương tác mở đường để kiến trúc sư tăng tốc cho đội thay vì thành nút cổ chai.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model — Ngôn ngữ hình ảnh chung cho bốn vai</span><span class="lc-sub">Bốn mức phóng to kết nối mạch lạc giữa Solution Architect (Ngữ cảnh/Container), Software Architect (Component) và Tech Lead (Code).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (adr.github.io)</span><span class="lc-sub">Trang cộng đồng chính thức hướng dẫn ghi quyền quyết định, đánh đổi chấp nhận và thoả thuận làm việc kiến trúc như ADR-0011.</span></span>
</a>
<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 — Mẫu tài liệu kiến trúc 12 mục</span><span class="lc-sub">Khung tài liệu gọn thực dụng giúp Enterprise, Solution và Software Architect trình bày ràng buộc, bên liên quan và rủi ro cùng một ngôn ngữ.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Bằng chứng thực tế về vai trò dẫn dắt kiến trúc bám sát mã nguồn, đặt năng suất lập trình viên và ranh giới kiểm chứng được lên hàng đầu.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — 🧪 Lab 1 & 🛠 Milestone 1: Audit & Repair a Chapter 1 Architecture Charter|||1.6 — 🧪 Lab 1 + 🛠 Mốc dự án 1: Kiểm toán và sửa Hồ sơ Kiến trúc Chương 1",
      slug: "swarch-1-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab tổng hợp Chương 1: sửa 6 lỗi hồ sơ kiến trúc LabFlow (quyết định cứng, Top 3 đặc tính, kịch bản 6 phần SEI, đánh đổi + đường nối, phân vai) kèm chạy thật Node.js/Java 21 và hoàn thành Mốc dự án 1.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Chapter 1 Lab &amp; Course Project Milestone 1</span>
<h2>Audit, repair, and verify a Chapter 1 Architecture Charter before Sprint 1</h2>
<p class="lead">Thinking like an architect only becomes muscle memory when you untangle a flawed design package under realistic constraints. In this lab you inherit a rushed Chapter 1 <strong>Architecture Charter</strong> for <strong>LabFlow AI</strong> (Equipment Checkout, IoT Telemetry Intake, and the AI Lab Assistant) with six real architectural defects spanning every lesson of Chapter 1 — misclassified decisions and expired security variances, wishlist characteristics missing implicit AI cost caps, broken 6-part SEI scenarios with ATAM inflation, weighted-score theater with one-way SQLite coupling, unowned ERP security boundaries with hero-bottleneck workload, and a missing <code>ADR-0012</code> — turn all six gates from RED to GREEN in Node.js (with a live 20,000-row <code>node:sqlite</code> benchmark, a 0-edit adapter swap, a Denial-of-Wallet test, and a Java 21 / Spring Boot counterpart), and deliver <strong>Milestone 1</strong> for your own capstone project.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">SWD392 3.2 (Quality attributes &amp; trade-offs)</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Team Project 5.1 (Choosing architecture with reasoning)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2 (Writing your first ADR)</a>, and <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1 (Anatomy of a test)</a>. We do not re-teach those fundamentals here.</p></div>

<p>Instead, this lab weaves all five lessons of Chapter 1 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">1.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">1.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">1.5</a>) into one Sprint 1 Pre-Kickoff Architecture Charter review and produces Milestone 1 on top of the <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Milestone 0 baseline</a>.</p>

<h3>1. Real-world brief &amp; the six Chapter 1 defects to fix</h3>
<p><strong>Everyday analogy:</strong> Before a university pours concrete for a new engineering lab building, the lead structural engineer submits a <em>Preliminary Design Approval Dossier</em> (Architecture Charter). The review board checks five concrete things before signing off: (1) which pillars are load-bearing vs. movable drywall partitions, (2) which three priorities govern the build instead of promising "cheapest + tallest + earthquake-proof + built in two weeks", (3) exact load-bearing tests with numbers and weather conditions, (4) an honest comparison of foundation alternatives that leaves room for expansion later, and (5) clear signatures showing who owns zoning compliance, structural calculations, and site supervision. Skip that dossier and you discover cracks only after four floors are poured.</p>
<p><strong>Your ticket (Sprint 1 Pre-Kickoff — Chapter 1 Architecture Charter Gate):</strong> Picture yourself entering Sprint 1 of your FPTU SWP391/SEP490 capstone or your first OJT week at FPT Software. Your squad is adding <strong>IoT Telemetry Intake</strong> (sensor stations posting temperature and current readings every 5 seconds) and an <strong>AI Lab Assistant</strong> (students asking circuit-wiring questions during lab sessions) to <strong>LabFlow AI</strong> on a single 6 GB RAM VPS. An intern drafted the charter and starter slice inside <code>chay/swarch-1-6-lab/starter/</code>. Your Tech Lead asks you to run the six-gate charter audit, fix every architectural defect without weakening the auditor, prove runtime latency, reversibility, and AI cost protection with <code>node:test</code>, commit <code>ADR-0012</code>, and verify the matching Java 21 charter checker.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 (1.1)</span><span class="lz-t">Decisions &amp; Variance</span><span class="lz-d">Keep hard-to-change UTC/UUID contracts as CI-enforced Architecture Decisions, demote UI hex colors to Principles, close expired <code>VAR-2026-01</code>, and restore <code>authPolicy</code> on every route.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 (1.2)</span><span class="lz-t">Top 3 &amp; Tail Metrics</span><span class="lz-d">Trim the 5-item wishlist down to at most 3 Driving Characteristics, surface the implicit AI Cost Governance requirement, and replace lying <code>mean</code> with <code>p95</code>/<code>p99</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 (1.3)</span><span class="lz-t">6-Part QAS &amp; ATAM</span><span class="lz-d">Fill missing <code>environment</code> and numeric units, strip tool names (Redis/Kafka) out of <code>response</code>, and fix 100% <code>(H, H)</code> ATAM triage inflation to &le; 50%.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 (1.4)</span><span class="lz-t">Trade-offs &amp; Seam</span><span class="lz-d">Drop weighted-score theater, record honest costs (<code>paid</code>) and a numeric <code>revisitTrigger</code>, pick a Two-Way Door (<code>OPT-A</code>), and decouple <code>TelemetryIngestionService</code> via <code>TelemetryStorePort</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5 (1.5)</span><span class="lz-t">Role Matrix &amp; Enabler</span><span class="lz-d">Move variable naming from Enterprise Architect to Tech Lead, assign ERP webhook security to Solution Architect, and rebalance workload from Hero Bottleneck to &ge; 20% enabling code.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 6 (1.1–1.5)</span><span class="lz-t">ADR-0012 &amp; Runtime</span><span class="lz-d">Author complete <code>ADR-0012</code>, prove <code>p95 &le; 15 ms</code> on 20,000 SQLite rows, swap <code>OPT-A &rarr; OPT-B</code> with 0 service edits, and stop a 25-prompt Denial-of-Wallet flood.</span></div>
</div>

<p><strong>What if…</strong> the squad skipped this charter audit and started coding Sprint 1 endpoints on Day 1? By Week 3, the team would still be arguing over whether to deploy Kafka on a 6 GB VPS (OOM crash risk), <code>GET /api/equipment/export</code> would ship to production with zero authentication because an old midterm Variance silently expired, unindexed telemetry queries would stall the supervisor dashboard during exam week, and one stuck frontend retry loop against the AI Lab Assistant could burn the team's entire API budget in a single night.</p>

<div class="note-ct"><p><strong>Real production reminders from cuongthai.com:</strong> Almost every gate in this charter mirrors a hard-won lesson from running a real VPS production stack (Cloudflare &rarr; nginx &rarr; Docker Compose on one 6 GB RAM VPS). On <strong>cuongthai.com</strong>, LLM traffic is guarded by a two-tier daily spend cap (soft cap cuts background jobs; hard cap cuts all calls), background AI jobs default <strong>OFF</strong> after a forgotten flag once auto-generated morning posts and billed automatically, anti-spam rate limits count <em>questions</em> rather than internal tool loops, and real measurements showed cheap single-turn models multiplying hidden tokens inside agent loops — plus a removed model that ignored <code>max_tokens</code>. Meanwhile, Cloudflare's ~100–125 s timeout (error 524), real deploy races on <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, and the <strong>23/09/2026</strong> incident where a manual deploy script pushed unpinned <code>HEAD</code> instead of a locked commit SHA (leaking 26 undeployed commits to GitHub) proved why explicit scenarios, honest constraints, and single-owner gates beat wishful thinking.</p></div>

<p><strong>Attacker &amp; failure angle (why Chapter 1 mistakes become security &amp; budget incidents):</strong></p>
<ul>
  <li><strong>Expired Variance = open backdoor (Gate 1):</strong> Leaving <code>VAR-2026-01</code> active past <code>2026-10-01</code> leaves <code>GET /api/equipment/export</code> without an <code>authPolicy</code>. Any unauthenticated laptop on campus Wi-Fi can dump the entire lab equipment serial list (Broken Access Control).</li>
  <li><strong>Missed Implicit Cost Governance = Denial of Wallet (Gates 2 &amp; 6):</strong> In <code>starter/src/ai/ai-cost-guard.ts</code>, <code>evaluate()</code> always returns <code>allowed: true</code>. A malicious script or buggy <code>useEffect</code> sending 25 prompts at <code>&#36;0.10</code> each immediately spends <code>&#36;2.50</code> — blowing past the <code>&#36;2.00</code> daily hard cap in seconds.</li>
  <li><strong>Unowned cross-system boundary = Shadow Architecture (Gate 5):</strong> When <code>R-INT-02</code> (Campus ERP equipment-fee webhook credentials &amp; OAuth scope) has <code>owner: "UNASSIGNED"</code>, developers paste an overly broad shared admin key into <code>.env</code> to hit the sprint demo, and nobody owns rotating or scoping it.</li>
</ul>

<p><strong>Numbered requirements (your six deliverables for the Lab part):</strong></p>
<ol>
  <li><strong>Fix Gate 1 (<code>charter/decisions.json</code> &amp; <code>src/api/routes.ts</code>):</strong> Reclassify <code>DEC-UI-COLOR</code> to <code>DESIGN_PRINCIPLE</code> (<code>PR_REVIEW_ONLY</code>) and <code>DEC-BOOKING-UTC-UUID</code> to <code>ARCHITECTURE_DECISION</code> (<code>CI_FITNESS_GATE</code>); mark expired <code>VAR-2026-01</code> as <code>CLOSED</code>; and attach <code>authPolicy: 'LAB_ADMIN'</code> to <code>/api/equipment/export</code>.</li>
  <li><strong>Fix Gate 2 (<code>charter/characteristics.json</code>):</strong> Cut <code>DRIVING</code> characteristics from 5 down to 3 (<code>Data Integrity</code>, implicit <code>Cost Governance</code>, and <code>Deployability</code>): replace <code>AC-2 ("Fault Tolerance")</code> with implicit <code>Cost Governance</code> (or demote <code>AC-2</code> to <code>BASELINE</code> if adding <code>Cost Governance</code> as a separate item, so at most 3 <code>DRIVING</code> items remain), move <code>Telemetry Query Latency</code> to <code>BASELINE</code> using tail latency (<code>p95 &le; 15 ms and p99 &le; 30 ms</code>), and explicitly mark <code>Global Multi-Region Scale</code> as <code>DEPRIORITIZED</code>.</li>
  <li><strong>Fix Gate 3 (<code>charter/scenarios.json</code>):</strong> Complete all 6 SEI fields on <code>QAS-CHECKOUT-01</code> (adding peak registration <code>environment</code> and numeric <code>1 HTTP 201, 19 HTTP 409, 0 duplicate rows</code> measure), remove <code>Redis Cluster</code> and <code>Kafka</code> from <code>QAS-AI-02.response</code> so it describes observable behavior only, and re-triage ATAM labels so at most 50% of scenarios are <code>(H, H)</code> (e.g., 2 of 5 = 40%).</li>
  <li><strong>Fix Gate 4 (<code>charter/tradeoffs.json</code> &amp; <code>src/telemetry/*</code>):</strong> Turn off <code>usesWeightedScoreTheater</code>, document honest <code>paid</code> costs for <code>OPT-A</code>/<code>OPT-B</code>/<code>OPT-C</code>, add a measurable <code>revisitTrigger</code>, select Two-Way Door <code>OPT-A</code>, extract <code>TelemetryStorePort</code>, create <code>IndexedSqliteTelemetryAdapter</code> (with composite index <code>(station_id, recorded_at_ms DESC)</code>) plus <code>RingBufferTelemetryAdapter</code>, and inject <code>TelemetryStorePort</code> into <code>TelemetryIngestionService</code> so <code>node:sqlite</code> disappears from service code.</li>
  <li><strong>Fix Gate 5 (<code>charter/role-matrix.json</code>):</strong> Assign <code>R-ENT-01</code> (<code>LOCAL_CODE</code>) to <code>TECH_LEAD</code>, assign <code>R-INT-02</code> (<code>CROSS_SYSTEM_INTEGRATION</code>) to <code>SOLUTION_ARCHITECT</code>, and fix <code>architectWorkload</code> to <code>enablingCodeRatio &ge; 0.20</code> (e.g., <code>0.35</code>) and <code>criticalPathFeatureCount: 0</code>.</li>
  <li><strong>Fix Gate 6 (<code>docs/adr/0012-chapter1-architecture-charter.md</code>, <code>src/ai/ai-cost-guard.ts</code> &amp; Java 21 parity):</strong> Write <code>ADR-0012</code> with all six required sections, implement the 10 req/min per-student HTTP 429 rate limit + two-tier daily cap (<code>&#36;1.00</code> soft cap shedding <code>BACKGROUND_SUMMARY</code> with HTTP 503; <code>&#36;2.00</code> hard cap halting all calls with HTTP 503), pass all four tests in <code>02-lab1-verify.test.ts</code>, and verify <code>03-JavaChapter1CharterAudit.java</code>.</li>
</ol>

<h3>2. Starter codebase — run the audit and benchmark to see every flaw live</h3>
<p>Before changing a single line, inspect the layout of <code>chay/swarch-1-6-lab/</code>. Keeping <code>starter/</code> (broken) and <code>solution/</code> (reference) side by side lets you reproduce all six RED gates first, copy <code>starter/</code> into <code>my-fix/</code> to solve independently, and verify your work with the exact same automated test suite.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/starter/</code></div><div class="lz-nsub">Broken Chapter 1 charter JSONs, unauthenticated route, tightly coupled unindexed SQLite telemetry service, and uncapped AI cost guard.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/01-audit-charter.ts</code></div><div class="lz-nsub">Zero-dependency Node.js CLI auditor running Gates G1–G6 against any target directory (<code>starter</code>, <code>my-fix</code>, or <code>solution</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/04-runtime-qas-bench.ts</code></div><div class="lz-nsub">Live 20,000-row <code>node:sqlite</code> tail-latency benchmark (starter unindexed vs. <code>OPT-A</code> indexed vs. <code>OPT-B</code> ring-buffer swap) and 25-prompt Denial-of-Wallet simulation.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/02-lab1-verify.test.ts</code></div><div class="lz-nsub"><code>node:test</code> automated verification suite checking structural gates, <code>ADR-0012</code>, <code>p95 &le; 15 ms</code>, 0-edit seam swap, and AI cost caps against <code>LAB_TARGET</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java</code></div><div class="lz-nsub">Single-file JDK 21 checker using <code>record</code> and pattern-matching <code>switch</code> to audit <code>starter-java/</code> vs. <code>solution-java/</code>.</div></div></div>
</div>

<p>Note on Node.js versions: outputs below were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1</strong> — your machine's timings will differ). On Node 22 LTS, direct <code>.ts</code> execution works natively from Node 22.18+ / 23.6+ (older Node 22.x needs <code>node --experimental-strip-types</code>), and <code>node:sqlite</code> works without flags from Node 22.13+ / 23.4+. Run the starter audit now:</p>

<pre><code class="language-bash"># Run the 6-gate Chapter 1 charter audit against the broken starter
node chay/swarch-1-6-lab/01-audit-charter.ts starter</code></pre>

<div class="out">=== LabFlow Chapter 1 Architecture Charter Audit [starter] ===
[FAIL] G1_DECISIONS_AND_VARIANCE
  - DEC-UI-COLOR ("Primary button hex color on booking form") is cheap to reverse (2h at Month 6) — classify as DESIGN_PRINCIPLE, not ARCHITECTURE_DECISION
  - DEC-BOOKING-UTC-UUID ("Store booking slots in UTC with UNIQUE(room_code, slot_start_utc) and UUIDv7 public IDs") costs 120h to reverse at Month 6 — must be ARCHITECTURE_DECISION with CI_FITNESS_GATE
  - Variance VAR-2026-01 on "/api/equipment/export" expired on 2026-10-01 (asOf 2026-12-01) and is still ACTIVE
  - src/api/routes.ts: route "/api/equipment/export" omits mandatory authPolicy
[FAIL] G2_CHARACTERISTICS_AND_METRICS
  - Wishlist architecture detected: 5 DRIVING characteristics selected (Rule of 3 allows max 3)
  - Missed IMPLICIT characteristic: AI assistant requirement requires explicit Cost Governance / spend cap
  - AC-5 ("Telemetry Query Latency") uses lying average metric "mean &lt;= 200 ms" — require tail latency p95/p99
[FAIL] G3_SIX_PART_QAS_AND_ATAM
  - QAS-CHECKOUT-01 missing required 6-part SEI field "environment"
  - QAS-CHECKOUT-01 measure "Responds very fast and reliably" is vague or lacks numeric threshold + unit
  - QAS-AI-02 embeds implementation tool name in "response" ("Use Redis Cluster and Kafka dead-letter topic to throttle traffic") — state observable behavior only
  - ATAM Utility Tree (H, H) inflation: 4/4 (100%) marked (H, H) — reserve (H, H) for &lt;= 50%
[FAIL] G4_TRADEOFFS_AND_SEAM
  - tradeoffs.json relies on weighted-score theater instead of qualitative QAS impact + explicit consequences
  - tradeoffs.json missing measurable "revisitTrigger" threshold
  - Option OPT-A omits honest trade-off cost ("paid" is empty/too short)
  - Option OPT-B omits honest trade-off cost ("paid" is empty/too short)
  - Option OPT-C omits honest trade-off cost ("paid" is empty/too short)
  - Selected option "OPT-C" locks Day 1 into a ONE_WAY door when a TWO_WAY seam satisfies QAS
  - src/telemetry/telemetry-service.ts imports "node:sqlite" directly (one-way coupling — inject TelemetryStorePort seam instead)
  - src/telemetry/telemetry-service.ts does not depend on TelemetryStorePort seam
[FAIL] G5_ROLE_OWNERSHIP_AND_ENABLER
  - R-ENT-01 routes LOCAL_CODE decision to ENTERPRISE_ARCHITECT (micromanagement — assign to TECH_LEAD)
  - R-INT-02 (CROSS_SYSTEM_INTEGRATION) has owner="UNASSIGNED" — shadow architecture boundary risk
  - architectWorkload.enablingCodeRatio=0 (&lt; 0.20) — Ivory Tower / zero enabling code risk
  - architectWorkload.criticalPathFeatureCount=5 (&gt; 0) — Hero Bottleneck risk
[FAIL] G6_ADR0012_AND_COST_GUARD
  - Missing docs/adr/0012-chapter1-architecture-charter.md
  - src/ai/ai-cost-guard.ts missing HTTP 429 per-student rate limit or daily hard spend cap
Summary: 0/6 gates passed</div>

<p>Look closely at why <code>starter/src/telemetry/telemetry-service.ts</code> fails Gate 4 structurally AND runs slow scans at runtime: it binds <code>DatabaseSync</code> straight inside the service constructor (so moving to Redis or a ring buffer forces rewriting service code) and creates <code>telemetry_readings</code> with no composite index:</p>

<pre><code class="language-typescript">// File: chay/swarch-1-6-lab/starter/src/telemetry/telemetry-service.ts (excerpt)
import { DatabaseSync } from 'node:sqlite';

export class TelemetryIngestionService {
  private db: DatabaseSync;

  constructor() {
    this.db = new DatabaseSync(':memory:');
    this.db.exec(&#96;
      CREATE TABLE telemetry_readings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        station_id TEXT NOT NULL,
        recorded_at_ms INTEGER NOT NULL,
        temp_c REAL NOT NULL,
        current_ma REAL NOT NULL
      )
    &#96;);
  }

  getLatest(stationId: string, limit: number): TelemetryReading[] {
    // Full scan across all stations because (station_id, recorded_at_ms DESC) is not indexed
    const stmt = this.db.prepare(
      'SELECT station_id, recorded_at_ms, temp_c, current_ma FROM telemetry_readings WHERE station_id = ? ORDER BY recorded_at_ms DESC LIMIT ?',
    );
    const rows = stmt.all(stationId, limit) as Array&lt;{
      station_id: string;
      recorded_at_ms: number;
      temp_c: number;
      current_ma: number;
    }&gt;;
    return rows.map((r) =&gt; ({
      stationId: r.station_id,
      recordedAtMs: r.recorded_at_ms,
      tempC: r.temp_c,
      currentMa: r.current_ma,
    }));
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating charter JSONs as "paperwork to pass a linter" while leaving runtime code unchanged.</strong> Some learners edit <code>charter/tradeoffs.json</code> to say "we use a Two-Way Door seam and a &#36;2.00 AI cap" but never refactor <code>telemetry-service.ts</code> or <code>ai-cost-guard.ts</code>. That creates <em>architecture theater</em> — slides and JSON say one thing while production code does another. That is why Gates G1, G4, and G6 inspect actual TypeScript source files AND <code>02-lab1-verify.test.ts</code> runs live queries and simulated attacks against your code.</p></div>

<h3>3. Three-tier hints — read one level at a time only when stuck</h3>
<p>Copy <code>starter/</code> to <code>my-fix/</code> and attempt the fixes yourself first. Move down one tier only if you stay blocked for more than ten minutes.</p>

<div class="callout warn">
<p><strong>Hint Tier 1 — Direction (which Chapter 1 lesson unlocks each gate):</strong></p>
<ul>
  <li><strong>G1:</strong> Re-read Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1</a> — apply the 3-question test (reversibility cost, characteristic impact, blast radius), enforce Hard Decisions in CI, and close or renew expired Variances.</li>
  <li><strong>G2:</strong> Re-read Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">1.2</a> — apply the Rule of 3 Driving Characteristics, ask "what happens if a student or bot abuses the AI assistant?" to uncover implicit Cost Governance, and always measure tail latency (<code>p95</code>/<code>p99</code>).</li>
  <li><strong>G3:</strong> Re-read Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">1.3</a> — check all 6 SEI slots (Source, Stimulus, Environment, Artifact, Response, Measure), keep vendor/tool names out of <code>response</code>, and reserve <code>(H, H)</code> for the true highest-risk leaves.</li>
  <li><strong>G4 &amp; G5:</strong> Re-read Lessons <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">1.5</a> — replace weighted-score theater with explicit <code>gained</code>/<code>paid</code>/<code>revisitTrigger</code> + an injected Port interface, and align every scope to the right architect hat with &ge; 20% enabling code.</li>
</ul>
</div>

<div class="callout warn">
<p><strong>Hint Tier 2 — Structural patterns &amp; exact test contracts to apply:</strong></p>
<ul>
  <li>Create <code>src/telemetry/telemetry-port.ts</code> defining <code>interface TelemetryStorePort</code> with <code>readonly adapterName: string</code>, <code>insertBatch</code>, <code>findLatestByStation</code>, and <code>close</code>.</li>
  <li>Move <code>node:sqlite</code> into <code>src/telemetry/sqlite-indexed-adapter.ts</code> (<code>IndexedSqliteTelemetryAdapter</code> with <code>readonly adapterName = 'OPT-A:IndexedSqliteTelemetryAdapter'</code>), add <code>CREATE INDEX idx_telemetry_station_time ON telemetry_readings (station_id, recorded_at_ms DESC);</code>, and keep the snake_case-to-camelCase <code>.map(...)</code> when returning rows. Build a second in-memory adapter <code>src/telemetry/ring-buffer-adapter.ts</code> (<code>RingBufferTelemetryAdapter</code> with <code>constructor(maxPerStation = 100)</code> and <code>readonly adapterName = 'OPT-B:RingBufferTelemetryAdapter'</code>) implementing the same interface.</li>
  <li>Refactor <code>TelemetryIngestionService</code> to accept <code>constructor(store: TelemetryStorePort)</code> with zero infrastructure imports, and expose <code>getAdapterName(): string</code> returning <code>this.store.adapterName</code> (verified by <code>02-lab1-verify.test.ts</code> during the 0-edit swap).</li>
  <li>In <code>src/ai/ai-cost-guard.ts</code>, give <code>AiCostGuard</code> the exact constructor signature <code>constructor(maxPerStudentPerMin = 10, softCapUsd = 1.0, hardCapUsd = 2.0)</code>, keep a <code>Map&lt;string, number&gt;</code> for per-student interactive request counts (return HTTP <code>429</code> with <code>reason: 'STUDENT_RATE_LIMIT_EXCEEDED'</code> once count reaches <code>maxPerStudentPerMin</code>), check <code>projected &gt; this.hardCapUsd</code> (HTTP <code>503</code>, <code>reason: 'DAILY_HARD_CAP_REACHED'</code>), and check <code>req.kind === 'BACKGROUND_SUMMARY' &amp;&amp; projected &gt; this.softCapUsd</code> (HTTP <code>503</code>, <code>reason: 'SOFT_CAP_BACKGROUND_SHED'</code>).</li>
</ul>
</div>

<div class="callout ok">
<p><strong>Hint Tier 3 — Near-solution checklist of exact edits:</strong></p>
<ol>
  <li><code>charter/decisions.json</code> + <code>src/api/routes.ts</code>: flip <code>DEC-UI-COLOR</code> to <code>DESIGN_PRINCIPLE</code>/<code>PR_REVIEW_ONLY</code> and <code>DEC-BOOKING-UTC-UUID</code> to <code>ARCHITECTURE_DECISION</code>/<code>CI_FITNESS_GATE</code>; set <code>VAR-2026-01.status = "CLOSED"</code>; add <code>authPolicy: 'LAB_ADMIN'</code> to <code>/api/equipment/export</code>.</li>
  <li><code>charter/characteristics.json</code>: replace <code>AC-2 ("Fault Tolerance")</code> with <code>Cost Governance</code> (<code>origin: "IMPLICIT"</code>, <code>tier: "DRIVING"</code>) — or demote <code>AC-2 ("Fault Tolerance")</code> to <code>BASELINE</code> if you add <code>Cost Governance</code> as a new entry (otherwise 4 <code>DRIVING</code> items remain and Gate 2 still fails) — so exactly 3 <code>DRIVING</code> items stay (<code>Data Integrity</code>, <code>Cost Governance</code>, <code>Deployability</code>); set <code>Telemetry Query Latency</code> to <code>BASELINE</code> with <code>p95 &lt;= 15 ms and p99 &lt;= 30 ms</code>, and set <code>Global Multi-Region Scale</code> to <code>DEPRIORITIZED</code>.</li>
  <li><code>charter/scenarios.json</code>: populate <code>QAS-CHECKOUT-01.environment</code> and numeric <code>measure</code>; rewrite <code>QAS-AI-02.response</code> without Redis/Kafka; downgrade <code>QAS-TELEMETRY-03</code> to <code>(H, M)</code> and <code>QAS-DEPLOY-04</code> to <code>(M, M)</code> (and optionally add <code>QAS-AUTH-05</code> at <code>(H, L)</code>) so <code>(H, H)</code> is &le; 50%.</li>
  <li><code>charter/tradeoffs.json</code>: set <code>selectedOptionId: "OPT-A"</code>, <code>usesWeightedScoreTheater: false</code>, add a numeric <code>revisitTrigger</code> (e.g., <code>p95 &gt; 12 ms</code> or <code>&gt; 200 readings/sec</code>), and write honest <code>paid</code> trade-offs for all 3 options.</li>
  <li><code>charter/role-matrix.json</code> + <code>docs/adr/0012-chapter1-architecture-charter.md</code>: set <code>R-ENT-01.owner = "TECH_LEAD"</code>, <code>R-INT-02.owner = "SOLUTION_ARCHITECT"</code>, <code>enablingCodeRatio: 0.35</code>, <code>criticalPathFeatureCount: 0</code>, and write <code>ADR-0012</code> with all six headings.</li>
  <li><code>src/telemetry/*</code> + <code>src/ai/ai-cost-guard.ts</code> (contracts asserted by <code>02-lab1-verify.test.ts</code>): add <code>getAdapterName(): string</code> on <code>TelemetryIngestionService</code>; set <code>RingBufferTelemetryAdapter(maxPerStation = 100)</code> with <code>adapterName = 'OPT-B:RingBufferTelemetryAdapter'</code>; and implement <code>AiCostGuard</code> with <code>constructor(maxPerStudentPerMin = 10, softCapUsd = 1.0, hardCapUsd = 2.0)</code> returning exact reasons <code>'SOFT_CAP_BACKGROUND_SHED'</code> (HTTP <code>503</code>) and <code>'DAILY_HARD_CAP_REACHED'</code> (HTTP <code>503</code>).</li>
</ol>
</div>

<h3>4. Grading rubric (10 points total)</h3>
<p>Grade your own branch strictly before opening the reference solution — this is the exact style of architecture review rubric used in FPTU SEP490 defenses and OJT onboarding.</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Max</th><th>Full credit</th><th>Partial credit</th><th>0 points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Decisions &amp; Variance (G1)</strong></td><td>1.5</td><td>Correct Hard Decision vs. Principle split, expired <code>VAR-2026-01</code> closed, and every route declares <code>authPolicy</code>.</td><td>Classifications fixed but route still lacks <code>authPolicy</code> or variance left active.</td><td>UI color still CI-gated or security gap open.</td></tr>
    <tr><td><strong>2. Top 3 &amp; Tail Metrics (G2)</strong></td><td>1.5</td><td>&le; 3 Driving Characteristics, implicit Cost Governance surfaced, <code>p95</code>/<code>p99</code> metric replaces <code>mean</code>, and Multi-Region explicitly deprioritized.</td><td>Trimmed to 3 Driving, but forgot implicit Cost Governance or kept <code>mean</code>.</td><td>Wishlist (&gt; 3 Driving) remains.</td></tr>
    <tr><td><strong>3. 6-Part QAS &amp; ATAM (G3)</strong></td><td>2.0</td><td>All 6 SEI fields present with numeric units, zero tool names in <code>response</code>, and <code>(H, H)</code> &le; 50% of leaves.</td><td>Fields filled, but tool names remain in <code>response</code> or <code>(H, H)</code> still inflated.</td><td>Missing <code>environment</code> or vague measure ("fast").</td></tr>
    <tr><td><strong>4. Trade-offs &amp; Seam (G4)</strong></td><td>2.0</td><td>Honest <code>paid</code> costs, measurable <code>revisitTrigger</code>, Two-Way Door <code>OPT-A</code> chosen, <code>TelemetryStorePort</code> injected, <code>p95 &le; 15 ms</code>, and <code>OPT-A &rarr; OPT-B</code> swap with 0 service edits.</td><td>JSON fixed, but service still imports <code>node:sqlite</code> directly or lacks composite index.</td><td>Weighted-score theater or One-Way Day-1 lock-in remains.</td></tr>
    <tr><td><strong>5. Role Matrix &amp; Enabler (G5)</strong></td><td>1.5</td><td>Zero <code>UNASSIGNED</code> boundaries, no Enterprise micromanagement, <code>enablingCodeRatio &ge; 0.20</code>, and <code>criticalPathFeatureCount === 0</code>.</td><td>Owners fixed, but workload still reflects Hero Bottleneck.</td><td>ERP security boundary stays <code>UNASSIGNED</code>.</td></tr>
    <tr><td><strong>6. ADR-0012, Cost Guard &amp; Java 21 (G6)</strong></td><td>1.5</td><td>Complete 6-section <code>ADR-0012</code>, <code>AiCostGuard</code> blocks prompt flood (HTTP 429) and enforces soft/hard caps (HTTP 503), and Java 21 audit verified.</td><td><code>ADR-0012</code> written, but soft cap shedding or Java 21 check incomplete.</td><td>Missing <code>ADR-0012</code> or uncapped AI endpoint.</td></tr>
  </tbody>
</table>

<h3>5. Spring Boot &amp; Java 21 counterpart (real JDK 21 run + Spring Boot / ArchUnit / Micrometer)</h3>
<p>If your OJT squad at FPT Software uses Java 21 and Spring Boot instead of Node.js/TypeScript, the exact same Chapter 1 charter rules apply — only the syntax changes. Run our single-file JDK 21 checker using <code>record</code> and pattern-matching <code>switch</code> against <code>starter-java/charter.properties</code> and <code>solution-java/charter.properties</code>:</p>

<pre><code class="language-java">// File: chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java (excerpt)
record CharterSpec(
    int drivingCount,
    boolean implicitCostGovernance,
    String qasMeasure,
    String revisitTrigger,
    String erpIntegrationOwner,
    double enablingCodeRatio
) {}

String ownerCheck = switch (spec.erpIntegrationOwner()) {
    case "SOLUTION_ARCHITECT" -&gt; "OK";
    case "UNASSIGNED" -&gt; "ERP webhook boundary is UNASSIGNED (shadow architecture risk)";
    default -&gt; "Unexpected owner for cross-system ERP boundary: " + spec.erpIntegrationOwner();
};</code></pre>

<pre><code class="language-bash"># Run with JDK 21 (on your machine: java chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java)
java chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java</code></pre>

<div class="out">[FAIL] Java 21 Chapter 1 charter audit: starter-java (violations=6)
  - Rule of 3 violated: drivingCount=5 (max 3)
  - Implicit Cost Governance missing for AI Lab Assistant
  - QAS measure lacks numeric threshold + unit: "responds fast and reliably"
  - Missing measurable Revisit Trigger for storage trade-off
  - ERP webhook boundary is UNASSIGNED (shadow architecture risk)
  - enablingCodeRatio=0.0 (&lt; 0.20 Ivory Tower / bottleneck risk)
[PASS] Java 21 Chapter 1 charter audit: solution-java (violations=0)</div>

<p>In a full Spring Boot 3.4+ backend, you wire the exact same Two-Way Door seam and tail-latency verification with a Spring Bean port (<code>TelemetryStorePort</code>), a <code>@ConditionalOnProperty</code> toggle between JPA/JDBC (<code>OPT-A</code>) and Redis (<code>OPT-B</code>), Micrometer percentile timers (<code>publishPercentiles(0.95, 0.99)</code>), and an ArchUnit test blocking direct JDBC/JPA imports inside the service package (this snippet is illustrative and does not execute in the course sandbox because Spring Boot / Micrometer / ArchUnit dependencies are not installed here; the equivalent charter audit, 0-edit seam swap, and p95 verification ran live in the Node.js and JDK 21 demos above):</p>

<pre><code class="language-java">// Illustrative Spring Boot 3.4+ seam + Micrometer p95/p99 + ArchUnit guard
@Service
public class TelemetryIngestionService {
    private final TelemetryStorePort store;
    private final Timer latestQueryTimer;

    public TelemetryIngestionService(TelemetryStorePort store, MeterRegistry registry) {
        this.store = store;
        this.latestQueryTimer = Timer.builder("labflow.telemetry.latest")
            .publishPercentiles(0.95, 0.99)
            .register(registry);
    }

    public List&lt;TelemetryReading&gt; getLatest(String stationId, int limit) {
        return latestQueryTimer.record(() -&gt; store.findLatestByStation(stationId, limit));
    }
}</code></pre>

<h3>6. 🛠 Milestone 1: Build the Chapter 1 Architecture Charter for your own capstone topic</h3>
<p>Now apply everything from Chapter 1 to <strong>your own registered capstone topic</strong> (chosen in Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a> and baselined in <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Milestone 0</a>). Milestone 1 turns your Milestone 0 skeleton into a defensible <strong>Chapter 1 Architecture Charter</strong> ready for a thesis proposal review or a technical interview walkthrough.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Hard vs. Soft Ledger</span><span class="lz-v"><code>charter/decisions.json</code> classifying 3+ Hard Architecture Decisions (CI-enforced) vs. Design Principles + time-boxed Variance policy.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Top 3 Driving + Implicit</span><span class="lz-v"><code>charter/characteristics.json</code> locking &le; 3 Driving Characteristics (at least 1 implicit), Baseline metrics in <code>p95</code>/<code>p99</code>, and 1 explicitly Deprioritized goal.</span></div>
  <div class="lz-layer"><span class="lz-k">3. 6-Part QAS + ATAM Tree</span><span class="lz-v"><code>charter/scenarios.json</code> containing 4–6 concrete 6-part SEI scenarios (Usage, Failure, Security, Change) with &le; 50% marked <code>(H, H)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Trade-off Table + Seam</span><span class="lz-v"><code>charter/tradeoffs.json</code> comparing 3 real options (no strawman, no weighted-score theater) + 1 Two-Way Door Port interface + measurable <code>revisitTrigger</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Role Matrix + ADR-0012</span><span class="lz-v"><code>charter/role-matrix.json</code> mapping 4 architect hats (0 <code>UNASSIGNED</code> external boundaries) + signed <code>ADR</code> + passing <code>node --test</code> gate.</span></div>
</div>

<p><strong>What Milestone 1 means for each suggested capstone topic:</strong></p>

<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Top 3 Driving Characteristics (incl. 1 implicit)</th><th>Key Two-Way Door Seam &amp; Revisit Trigger</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Default)</strong></td><td>Data Integrity, Cost Governance (implicit AI cap), Deployability</td><td><code>TelemetryStorePort</code> (SQLite/PG index &rarr; Redis ring buffer) when <code>p95 &gt; 12 ms</code> or <code>&gt; 200 readings/sec</code>.</td></tr>
    <tr><td><strong>2. CT-Ticket (Event Ticketing)</strong></td><td>Concurrency Integrity (no double-sold seat), Burst Availability, Abuse/Bot Protection (implicit)</td><td><code>SeatHoldPort</code> (PG row lock &rarr; Redis atomic hold) when flash-sale hold <code>p95 &gt; 150 ms</code> or lock wait &gt; 5%.</td></tr>
    <tr><td><strong>3. MediQueue (Clinic Booking)</strong></td><td>Privacy &amp; Access Control (implicit patient PII), Schedule Integrity, Auditability</td><td><code>ReminderDispatchPort</code> (DB polling table &rarr; managed queue) when reminder backlog exceeds 500 pending jobs.</td></tr>
    <tr><td><strong>4. FreshRoute (Cold-Chain Delivery)</strong></td><td>Telemetry Durability (cold-chain evidence), Alert Latency, Offline Edge Resilience (implicit)</td><td><code>ColdTelemetryPort</code> (indexed PG table &rarr; partitioned time-series store) when table exceeds 5M rows or read <code>p95 &gt; 50 ms</code>.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (1-on-1 Tutoring)</strong></td><td>Ledger Integrity (escrow balance), Booking Integrity, Dispute Auditability (implicit)</td><td><code>TutorSearchPort</code> (PG trigram index &rarr; OpenSearch) when tutor catalog &gt; 20,000 profiles or search <code>p95 &gt; 120 ms</code>.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Pick &le; 3 Driving Characteristics — at least 1 hidden/implicit risk (cost, privacy, abuse, or deploy safety)</td><td>Name 1 storage/integration choice behind a Port interface with 3 honest options and a numeric Revisit Trigger.</td></tr>
  </tbody>
</table>

<p><strong>Ready-to-copy sample <code>ADR-0012</code> (including Gained, Paid, Revisit Trigger, and When NOT to use):</strong></p>

<pre><code class="language-text"># ADR-0012: Chapter 1 Architecture Charter and Automated Decision Gate for LabFlow AI

## Status
Accepted

## Context
Before starting Sprint 1 of LabFlow AI's Equipment Checkout, IoT Telemetry Intake, and AI Lab
Assistant features on a single 6 GB VPS, the team needs one machine-checked Architecture Charter
uniting hard decisions, Top 3 Driving Characteristics (including implicit AI Cost Governance),
6-part SEI Quality Attribute Scenarios, honest trade-off options with reversibility seams, and
explicit architect role ownership.

## Decision
1. Enforce hard decisions (UTC + UNIQUE slot key, UUIDv7, mandatory authPolicy, closed/time-boxed
   Variances) in CI while keeping UI polish as a soft Design Principle.
2. Lock Top 3 Driving Characteristics: Data Integrity, Cost Governance (implicit), and Deployability;
   keep Telemetry Query Latency as Baseline (p95 &lt;= 15 ms) and deprioritize Multi-Region Scale.
3. Implement IoT telemetry storage with OPT-A (composite-indexed SQLite/PostgreSQL table) behind a
   TelemetryStorePort two-way door seam, paired with a two-tier AI Cost Guard (10 req/min/student,
   $1.00 soft cap cutting background jobs, $2.00 hard daily cap).
4. Route cross-system ERP security to the Solution Architect hat, local code conventions to Tech Lead,
   and reserve enabling code (&gt;= 25%) with zero critical-path feature hoarding for Software Architect.

## Consequences
- Gained: Eliminates wishlist architecture, expired security variances, unindexed telemetry scans,
  Denial-of-Wallet exposure, and one-way storage lock-in in a single &lt;150 ms automated gate.
- Paid (Trade-off): The squad must maintain structured charter JSON files and a thin
  TelemetryStorePort abstraction alongside code, and schedule a 90-day telemetry pruning job.

## Revisit Trigger
Revisit OPT-B (Redis ring-buffer cache) or OPT-C (dedicated streaming/time-series store) when
telemetry read p95 exceeds 12 ms for 3 consecutive lab sessions OR ingestion exceeds 200 readings/sec
on the 6 GB VPS.

## When NOT to use
Do not apply this full 6-gate charter ceremony to 24-hour throwaway hackathon proofs-of-concept or
one-off migration scripts that will be deleted after execution.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copying LabFlow's Top 3 characteristics or hiding an inconvenient trade-off.</strong> A clinic app (MediQueue) copying "AI Cost Governance" when it has no LLM, or claiming "Zero downsides" for PostgreSQL indexing, fails any real committee defense on the first question. Every topic has its own implicit risk (PII privacy for clinics, bot scalping for ticketing, ledger balance for tutoring) and every chosen option pays a real price — state that price openly before an interviewer asks.</p></div>

<div class="callout ok">
  <p><strong>🎯 Milestone 1 — Done when &amp; Submission checklist:</strong></p>
  <ul>
    <li>Your capstone Git repository has a clean <code>milestone-1</code> commit or tag adding <code>charter/decisions.json</code>, <code>charter/characteristics.json</code>, <code>charter/scenarios.json</code>, <code>charter/tradeoffs.json</code>, <code>charter/role-matrix.json</code>, at least one Two-Way Door Port + two runnable adapters, and your Chapter 1 Charter ADR.</li>
    <li>Your automated charter audit prints <code>6/6 gates passed</code> (for non-LabFlow topics such as CT-Ticket, MediQueue, FreshRoute, or FPT-PeerTutor, copy <code>01-audit-charter.ts</code> into your own repo and retarget <strong>Gate 4</strong> to your domain service file, forbidden infrastructure import, and Port interface name — e.g., <code>SeatHoldPort</code> or <code>ReminderDispatchPort</code> — plus <strong>Gate 6</strong> to your repo's Chapter 1 ADR path and your domain's implicit-risk guard file instead of <code>src/ai/ai-cost-guard.ts</code>; Gates 1–3 and 5 already check <code>charter/*.json</code> and <code>src/api/routes.ts</code> generically, and Gate 2 only requires AI Cost Governance when <code>businessRequirements</code> mentions AI/LLM), and your <code>node --test</code> suite proves at least one QAS metric numerically (tail latency, concurrency, or abuse/cost guard) and proves a 0-edit adapter swap.</li>
    <li><strong>Submit:</strong> repository URL + commit/tag <code>milestone-1</code> + terminal screenshot showing <code>6/6 gates passed</code> and your green <code>node:test</code> run.</li>
  </ul>
</div>

<h3>7. 🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — Automatic Variance expiry clock:</strong> Replace the static <code>asOfDate</code> string inside <code>01-audit-charter.ts</code> with <code>new Date().toISOString().slice(0, 10)</code> (overridable via <code>AUDIT_DATE</code> env var for deterministic CI tests) so any forgotten Variance automatically turns the build RED the morning after its deadline.</li>
  <li><strong>Challenge B — Wire the Chapter 1 Charter Gate into GitHub Actions:</strong> Add a workflow file (see <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>) that runs <code>01-audit-charter.ts</code> and <code>02-lab1-verify.test.ts</code> on every pull request touching <code>charter/</code> or <code>src/</code>.</li>
  <li><strong>Challenge C — Prove unindexed degradation at 100,000 rows:</strong> Bump <code>buildRows(40, 2500)</code> (100,000 rows) in a copy of <code>04-runtime-qas-bench.ts</code> and observe how <code>starter</code>'s unindexed scan scales linearly while <code>OPT-A</code>'s composite B-tree index stays flat well below 15 ms.</li>
</ul>

<h3>8. How teams do this at work &amp; what interviewers ask</h3>
<p><strong>At work (Architecture Kickoff &amp; Pre-Sprint Charter Review):</strong> In product engineering teams and FPT Software enterprise engagements, Chapter 1's five deliverables are rarely separate essays — they are assembled into a tight 2–4 page <strong>Architecture Inception Charter</strong> (or Sections 1, 3, 9, and 10 of an <code>arc42</code> repository) reviewed in a 60-minute Kickoff Gate before the squad scales up. Good teams pair that written charter with a fast automated fitness script (running in &lt; 200 ms) so decisions, variances, seams, and cost caps never quietly decay after kickoff week.</p>

<p><strong>What interviewers will ask (3 seniority levels):</strong></p>
<ol>
  <li><strong>Intern / OJT level:</strong> <em>"Your team already has a working prototype in <code>starter/</code>. Why did you spend time writing a <code>TelemetryStorePort</code> interface when you only use SQLite/PostgreSQL right now?"</em>
    <br><strong>Sample answer:</strong> "Because storage scaling is a predictable future change, not an imaginary one. A 15-line Port interface turns an expensive One-Way Door into a cheap Two-Way Door — we proved we can swap from indexed SQL to a ring buffer at the composition root with zero edits inside <code>TelemetryIngestionService</code>."
    <br><strong>Follow-up "why":</strong> "Should we wrap every helper function in an interface then?" — No; only wrap boundaries tied to real volatility or driving trade-offs (databases, external payment/ERP gateways, LLM providers), otherwise interfaces add noise without buying reversibility.
    <br><strong>Common mistake:</strong> Saying "interfaces are always good practice in OOP" without linking to reversibility cost or a concrete Revisit Trigger.</li>
  <li><strong>Junior / 1–2 years:</strong> <em>"In our last project, the client wrote 'the system must be fast, highly available, secure, cheap, and globally scalable'. How do you turn that sentence into an engineering plan?"</em>
    <br><strong>Sample answer:</strong> "First, I explain that those goals compete (for example, multi-region active-active raises cost and hurts simplicity) and facilitate a forced ranking to pick at most 3 Driving Characteristics. Second, I surface implicit risks — like AI spend caps or PII protection — and convert each into a 6-part Quality Attribute Scenario with concrete load conditions and numeric tail metrics (<code>p95</code>/<code>p99</code>), then verify them in automated tests."
    <br><strong>Follow-up "why":</strong> "What if the stakeholder refuses to rank and marks everything <code>(H, H)</code>?" — Give them a fixed budget (e.g., max 2–3 <code>(H, H)</code> slots) and translate each extra <code>(H, H)</code> into concrete timeline weeks and monthly infrastructure cost so they choose knowingly.
    <br><strong>Common mistake:</strong> Agreeing silently to all five goals and building a fragile, half-finished architecture that misses every deadline.</li>
  <li><strong>Mid / Senior (3+ years):</strong> <em>"You discover an expired temporary security exception (<code>Variance</code>) on an internal export route two days before a major release. Walk me through both the immediate technical fix and the organizational fix."</em>
    <br><strong>Sample answer:</strong> "Technically, I close the exposure immediately by attaching the least-privilege <code>authPolicy</code> and verifying with a negative integration test that unauthenticated calls return 401/403. Organizationally, I add an automated CI check that fails builds whenever a Variance passes its <code>expiresOn</code> date, and assign explicit boundary ownership in the role matrix so temporary demo shortcuts cannot linger silently."
    <br><strong>Follow-up "why":</strong> "What if an urgent customer demo genuinely needs a short-lived exception?" — Allow a time-boxed Variance with a named owner, narrow blast radius, compensating control (e.g., loopback/VPN restriction), and a hard CI expiry date that forces cleanup right after the demo.
    <br><strong>Common mistake:</strong> Either banning all exceptions rigidly (causing developers to bypass governance secretly) or patching the route manually without adding an expiry gate.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your work in <code>my-fix/</code> against the reference inside <code>chay/swarch-1-6-lab/solution/</code>. Below are the three core code repairs — first, the Two-Way Door seam (<code>telemetry-port.ts</code>) and pure service (<code>telemetry-service.ts</code>) free of <code>node:sqlite</code>:</p>

<pre><code class="language-typescript">// File: chay/swarch-1-6-lab/solution/src/telemetry/telemetry-port.ts
export type TelemetryReading = {
  stationId: string;
  recordedAtMs: number;
  tempC: number;
  currentMa: number;
};

export interface TelemetryStorePort {
  readonly adapterName: string;
  insertBatch(rows: TelemetryReading[]): void;
  findLatestByStation(stationId: string, limit: number): TelemetryReading[];
  close(): void;
}</code></pre>

<pre><code class="language-typescript">// File: chay/swarch-1-6-lab/solution/src/telemetry/telemetry-service.ts
import type { TelemetryReading, TelemetryStorePort } from './telemetry-port.ts';

export class TelemetryIngestionService {
  private readonly store: TelemetryStorePort;

  constructor(store: TelemetryStorePort) {
    this.store = store;
  }

  getAdapterName(): string {
    return this.store.adapterName;
  }

  recordBatch(rows: TelemetryReading[]): void {
    if (rows.length === 0) return;
    this.store.insertBatch(rows);
  }

  getLatest(stationId: string, limit: number): TelemetryReading[] {
    if (!stationId.trim()) {
      throw new Error('INVALID_STATION_ID: stationId must not be empty');
    }
    const safeLimit = Math.max(1, Math.min(limit, 100));
    return this.store.findLatestByStation(stationId.trim(), safeLimit);
  }
}</code></pre>

<p>Second, the repaired <code>AiCostGuard</code> (<code>solution/src/ai/ai-cost-guard.ts</code>) enforcing per-student rate limits (HTTP 429) and the two-tier daily budget cap inspired by <code>cuongthai.com</code> (HTTP 503):</p>

<pre><code class="language-typescript">// File: chay/swarch-1-6-lab/solution/src/ai/ai-cost-guard.ts
export class AiCostGuard {
  private readonly maxPerStudentPerMin: number;
  private readonly softCapUsd: number;
  private readonly hardCapUsd: number;
  private dailySpendUsd = 0;
  private readonly studentCounts = new Map&lt;string, number&gt;();

  constructor(maxPerStudentPerMin = 10, softCapUsd = 1.0, hardCapUsd = 2.0) {
    this.maxPerStudentPerMin = maxPerStudentPerMin;
    this.softCapUsd = softCapUsd;
    this.hardCapUsd = hardCapUsd;
  }

  evaluate(req: AiRequest): AiDecision {
    if (req.estimatedUsd &lt; 0) {
      return { allowed: false, statusCode: 429, reason: 'INVALID_NEGATIVE_COST', dailySpendUsd: this.dailySpendUsd };
    }
    if (req.kind === 'INTERACTIVE_QA') {
      const used = this.studentCounts.get(req.studentId) ?? 0;
      if (used &gt;= this.maxPerStudentPerMin) {
        return { allowed: false, statusCode: 429, reason: 'STUDENT_RATE_LIMIT_EXCEEDED', dailySpendUsd: this.dailySpendUsd };
      }
      this.studentCounts.set(req.studentId, used + 1);
    }
    const projected = Number((this.dailySpendUsd + req.estimatedUsd).toFixed(4));
    if (projected &gt; this.hardCapUsd) {
      return { allowed: false, statusCode: 503, reason: 'DAILY_HARD_CAP_REACHED', dailySpendUsd: this.dailySpendUsd };
    }
    if (req.kind === 'BACKGROUND_SUMMARY' &amp;&amp; projected &gt; this.softCapUsd) {
      return { allowed: false, statusCode: 503, reason: 'SOFT_CAP_BACKGROUND_SHED', dailySpendUsd: this.dailySpendUsd };
    }
    this.dailySpendUsd = projected;
    return { allowed: true, statusCode: 200, reason: 'ALLOWED', dailySpendUsd: this.dailySpendUsd };
  }
}</code></pre>

<p>Now run all three verification commands — the CLI charter auditor on <code>solution</code>, the live 20,000-row benchmark + Denial-of-Wallet simulation, and the full <code>node:test</code> verification suite (measured on macOS arm64, Node v26.8.1 — one run; timings will vary on your machine):</p>

<pre><code class="language-bash"># 1. Audit the repaired Chapter 1 charter
node chay/swarch-1-6-lab/01-audit-charter.ts solution

# 2. Measure live 20,000-row tail latency, 0-edit seam swap, and Denial-of-Wallet defense
node --no-warnings chay/swarch-1-6-lab/04-runtime-qas-bench.ts

# 3. Run the 4-test automated verification suite (pass LAB_TARGET=my-fix for your own folder)
node --no-warnings --test chay/swarch-1-6-lab/02-lab1-verify.test.ts</code></pre>

<div class="out">=== LabFlow Chapter 1 Architecture Charter Audit [solution] ===
[PASS] G1_DECISIONS_AND_VARIANCE
[PASS] G2_CHARACTERISTICS_AND_METRICS
[PASS] G3_SIX_PART_QAS_AND_ATAM
[PASS] G4_TRADEOFFS_AND_SEAM
[PASS] G5_ROLE_OWNERSHIP_AND_ENABLER
[PASS] G6_ADR0012_AND_COST_GUARD
Summary: 6/6 gates passed</div>

<div class="out">=== LabFlow Chapter 1 Runtime QAS Verification (20,000 telemetry rows, 100 queries) ===
[starter  unindexed ] p50=0.703 ms | p95=0.743 ms | p99=0.798 ms (one-way sqlite coupling)
[solution OPT-A idx ] p50=0.026 ms | p95=0.031 ms | p99=0.036 ms (adapter=OPT-A:IndexedSqliteTelemetryAdapter)
[solution OPT-B ring] p50=0.000 ms | p95=0.001 ms | p99=0.004 ms (adapter=OPT-B:RingBufferTelemetryAdapter, 0 service edits)
=== QAS-AI-02 Denial-of-Wallet Defense (25 flood prompts x $0.10 + background job) ===
[starter  AiCostGuard] allowed=25/25 | blocked429=0 | dailySpend=$2.50 (HARD CAP BREACHED!)
[solution AiCostGuard] allowed=10/25 | blocked429=15 | dailySpend=$1.00 | bgAfterSoftCap=503 (SOFT_CAP_BACKGROUND_SHED)</div>

<div class="out">✔ starter/ reproduces all 6 planted Chapter 1 charter defects (2.202833ms)
✔ solution/ passes all 6 Chapter 1 Architecture Charter gates and ADR-0012 (0.782333ms)
✔ solution/ satisfies QAS-TELEMETRY-03 (p95 &lt;= 15 ms on 20,000 rows) and QAS-DEPLOY-04 (0-edit seam swap) (33.600666ms)
✔ solution/ satisfies QAS-AI-02: stops Denial-of-Wallet prompt flood and enforces two-tier daily spend cap (0.820291ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 128.569375</div>

<p>Notice what the live numbers prove in one glance: adding the composite index inside <code>OPT-A</code> drops <code>p95</code> on 20,000 rows from <code>0.743 ms</code> to <code>0.031 ms</code> (~24x faster on this single run, well below the <code>15 ms</code> QAS target without adding Redis or Kafka on Day 1), swapping to <code>OPT-B</code> works with <strong>0 lines changed</strong> inside <code>TelemetryIngestionService</code>, and <code>AiCostGuard</code> cuts the 25-prompt flood at request 10 (<code>HTTP 429</code>) while shedding the background summary job (<code>HTTP 503</code>) once daily spend hits the <code>&#36;1.00</code> soft cap.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/swarch-1-6-lab/01-audit-charter.ts starter</code> and <code>node --no-warnings chay/swarch-1-6-lab/04-runtime-qas-bench.ts</code> to see all 6 failing charter gates, the unindexed latency baseline, and the uncapped AI spend breach.</li>
    <li>Copy <code>chay/swarch-1-6-lab/starter/</code> into <code>chay/swarch-1-6-lab/my-fix/</code> and repair Gates G1 through G6 without altering <code>01-audit-charter.ts</code>, running <code>node chay/swarch-1-6-lab/01-audit-charter.ts my-fix</code> after each gate.</li>
    <li>Verify both runtime tests and Java 21 parity by running <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-1-6-lab/02-lab1-verify.test.ts</code> and <code>java chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java</code>.</li>
    <li>Create the five Chapter 1 Charter artifacts + your Two-Way Door Port + your Charter ADR inside your own capstone repository (from Milestone 0), tailored to your registered topic's real Top 3 Driving Characteristics and implicit risk (and retarget Gate 4 and Gate 6 in your repo's copy of <code>01-audit-charter.ts</code> if your topic is not LabFlow AI), and tag the commit <code>milestone-1</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-audit-charter.ts my-fix</code> prints <code>Summary: 6/6 gates passed</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-1-6-lab/02-lab1-verify.test.ts</code> outputs <code>pass 4 / fail 0</code>, and your capstone repo has tag <code>milestone-1</code> with all five charter artifacts and a green local test run.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Architecture Charter</span><span class="v">A concise pre-Sprint-1 package uniting hard decisions, Top 3 characteristics, 6-part QAS, honest trade-offs, and role ownership before coding scales.</span></div>
  <div class="kv"><span class="k">Variance Governance</span><span class="v">Tracking temporary exceptions to an architecture rule with a named owner, narrow scope, and an automated CI expiry date.</span></div>
  <div class="kv"><span class="k">Wishlist Architecture</span><span class="v">Marking 5+ competing qualities as top priority at once, guaranteeing trade-off confusion and missed deadlines.</span></div>
  <div class="kv"><span class="k">ATAM Triage</span><span class="v">Tagging Quality Attribute Scenarios with (Business Importance, Architectural Difficulty) and capping (H, H) leaves so review focuses on real risk.</span></div>
  <div class="kv"><span class="k">Reversibility Seam</span><span class="v">A narrow Port interface (such as <code>TelemetryStorePort</code>) that turns a costly One-Way Door into a 0-edit Two-Way Door swap.</span></div>
  <div class="kv"><span class="k">Revisit Trigger</span><span class="v">A measurable runtime or scale threshold recorded in an ADR that tells the team exactly when to reconsider a deferred option.</span></div>
  <div class="kv"><span class="k">Decision Rights Matrix</span><span class="v">An explicit map assigning local code, module boundary, and cross-system integration decisions to specific architect hats so nothing goes unowned.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 1's five topics are one connected pipeline: Hard Decisions (1.1) protect Top 3 Characteristics (1.2), proven by 6-part QAS (1.3), chosen through honest Trade-offs and Two-Way Door seams (1.4), and kept healthy by clear Role Ownership and enabling code (1.5).</li>
  <li>Paper charters drift fast; pairing structured charter files with a ~125 ms automated gate turns Wishlist Architecture, expired Variances, and unowned ERP boundaries into immediate RED builds.</li>
  <li>Real runtime verification beats opinions: a composite SQL index behind <code>TelemetryStorePort</code> met <code>QAS-TELEMETRY-03</code> at <code>0.031 ms</code> p95 while keeping Day-1 operations simple and leaving <code>OPT-B</code> one 0-edit swap away.</li>
  <li>Implicit characteristics often carry the highest real-world blast radius — surfacing Cost Governance and enforcing per-student HTTP 429 limits plus a two-tier daily spend cap stops Denial-of-Wallet attacks before launch.</li>
  <li>Milestone 1 locks your capstone's Chapter 1 Charter into Git alongside Milestone 0, ready to defend in SEP490 reviews and OJT/backend interviews.</li>
  <li>Next up: test your Chapter 1 judgment in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-7-quiz">1.7 — Chapter 1 Quiz (8 questions)</a>, then move into Chapter 2 with <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1 — The C4 Model</a> (and track your journey on <a href="/roadmap/software-architect">/roadmap/software-architect</a> and <a href="/roadmap/backend">/roadmap/backend</a>).</li>
</ul>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 — Pragmatic Architecture Documentation Template</span><span class="lc-sub">Official 12-section template showing where Quality Goals (Section 1.2), Architecture Decisions (Section 9), and Quality Scenarios (Section 10) live.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Community standard for writing concise, append-only ADRs with Context, Decision, Consequences, and Revisit Triggers like ADR-0012.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F Curriculum</span><span class="lc-sub">Official software architecture certification foundation aligning quality scenarios, trade-off analysis, and architect communication skills.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Fitness Tests for Java</span><span class="lc-sub">Official reference for automating package purity and Two-Way Door Port boundaries inside Spring Boot JUnit 5 suites.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Authoritative reference for composite B-tree indexes, UNIQUE constraints, and query planning behind OPT-A.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official reference for bounded caches, eviction policies, and rate-limiting data structures behind deferred OPT-B.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API (node:sqlite &amp; node:test)</span><span class="lc-sub">Official docs for the built-in SQLite driver and zero-dependency test runner powering our Chapter 1 fitness gates.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Lab chương 1 &amp; Mốc dự án 1</span>
<h2>Kiểm toán, sửa lỗi và chứng minh Hồ sơ Kiến trúc Chương 1 trước Sprint 1</h2>
<p class="lead">Tư duy kiến trúc chỉ thật sự ngấm vào tay khi bạn tự gỡ một bộ hồ sơ thiết kế đầy lỗi dưới ràng buộc thật. Trong bài lab này, bạn tiếp quản một <strong>Hồ sơ Kiến trúc (Architecture Charter)</strong> làm vội cho <strong>LabFlow AI</strong> (mượn thiết bị phòng lab, thu dữ liệu cảm biến IoT và trợ lý AI) đang dính sáu lỗi kiến trúc thật phủ trọn mọi bài học Chương 1 — xếp nhầm quyết định cứng/nguyên tắc mềm cùng ngoại lệ bảo mật quá hạn, danh sách ước năm đặc tính chủ đạo bỏ sót trần chi phí AI ngầm, kịch bản 6 phần SEI thiếu điều kiện và lạm phát ATAM, màn kịch chấm điểm trọng số kèm ghép cứng SQLite một chiều, ranh giới ERP vô chủ kèm kiến trúc sư ôm đường găng, và thiếu <code>ADR-0012</code> — đưa toàn bộ sáu cổng kiểm từ ĐỎ sang XANH bằng Node.js (kèm phép đo 20.000 dòng trên <code>node:sqlite</code>, đổi adapter sửa 0 dòng dịch vụ, mô phỏng chặn tấn công đốt ví AI và bản đối chiếu Java 21 / Spring Boot), rồi hoàn thành <strong>Mốc dự án 1</strong> cho chính đề tài xuyên suốt của bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-2-quality-attributes">SWD392 3.2 (Quality attributes &amp; đánh đổi)</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án một mình 5 vai 5.1 (Chọn kiến trúc có lập luận)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork 5.2 (Ghi quyết định kiến trúc ADR)</a> và <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1 (Giải phẫu một test)</a>. Lab này không nhắc lại phần lý thuyết cơ bản đó.</p></div>

<p>Thay vào đó, bài lab gộp trọn năm bài của Chương 1 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">1.2</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">1.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">1.5</a>) thành một phiếu việc thẩm định Hồ sơ Kiến trúc trước Sprint 1 và dựng Mốc dự án 1 nối tiếp trực tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">nền móng Mốc dự án 0</a>.</p>

<h3>1. Bối cảnh công việc &amp; Đề bài (6 lỗi Hồ sơ Kiến trúc Chương 1 cần chữa)</h3>
<p><strong>Liên tưởng đời thường:</strong> Trước khi trường đại học đổ bê tông xây toà nhà phòng thí nghiệm mới, kỹ sư kết cấu trưởng luôn nộp <em>Hồ sơ thẩm định thiết kế cơ sở</em> (Architecture Charter — hồ sơ kiến trúc khởi đầu). Hội đồng thẩm định kiểm đúng năm việc trước khi ký duyệt: (1) đâu là cột chịu lực cố định và đâu là vách ngăn di động, (2) ba mục tiêu kết cấu hàng đầu là gì thay vì hứa "vừa rẻ nhất, vừa cao nhất, vừa chống động đất mạnh nhất, vừa xong trong hai tuần", (3) bài thử chịu tải có con số và điều kiện thời tiết cụ thể, (4) bảng so sánh trung thực các phương án nền móng có chừa đường mở rộng về sau, và (5) chữ ký rõ người chịu trách nhiệm quy hoạch, tính kết cấu và giám sát công trường. Bỏ qua bước thẩm định này, bạn chỉ phát hiện nứt tường khi đã đổ xong bốn tầng.</p>
<p><strong>Phiếu việc của bạn (Trước Sprint 1 — Cổng thẩm định Hồ sơ Kiến trúc Chương 1):</strong> Hãy đặt mình vào tuần mở màn Sprint 1 đồ án SWP391/SEP490 tại FPTU hoặc tuần đầu OJT ở FPT Software. Nhóm bạn chuẩn bị bổ sung tính năng <strong>Thu dữ liệu cảm biến IoT (IoT Telemetry Intake)</strong> (các trạm cảm biến đẩy số đo nhiệt độ và dòng điện mỗi 5 giây) và <strong>Trợ lý phòng lab AI (AI Lab Assistant)</strong> (sinh viên hỏi hướng dẫn lắp mạch trong giờ thực hành) cho <strong>LabFlow AI</strong> chạy trên một VPS 6 GB RAM. Một thực tập sinh đã soạn sẵn bộ hồ sơ và lát cắt mã nguồn trong <code>chay/swarch-1-6-lab/starter/</code>. Tech Lead giao bạn chạy bộ kiểm toán 6 cổng, sửa sạch mọi lỗi kiến trúc mà không được sửa yếu bộ kiểm, chứng minh độ trễ đuôi, khả năng đổi adapter và chặn đốt tiền AI bằng <code>node:test</code>, viết <code>ADR-0012</code> và đối chiếu luôn bản kiểm bên Java 21.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1 (Bài 1.1)</span><span class="lz-t">Quyết định &amp; Ngoại lệ</span><span class="lz-d">Giữ hợp đồng UTC/UUID khó đổi làm Quyết định kiến trúc (CI chặn), hạ màu nút UI xuống Nguyên tắc mềm, đóng <code>VAR-2026-01</code> đã quá hạn và gắn lại <code>authPolicy</code> cho mọi route.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2 (Bài 1.2)</span><span class="lz-t">Top 3 &amp; Độ trễ đuôi</span><span class="lz-d">Cắt danh sách ước 5 đặc tính xuống tối đa 3 Đặc tính chủ đạo, lôi ra đặc tính ngầm Quản trị chi phí AI, và thay <code>mean</code> (trung bình nói dối) bằng phân vị <code>p95</code>/<code>p99</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3 (Bài 1.3)</span><span class="lz-t">Kịch bản 6 phần &amp; ATAM</span><span class="lz-d">Điền đủ <code>environment</code> và đơn vị đo cụ thể, gỡ tên công cụ (Redis/Kafka) khỏi ô <code>response</code>, và hạ tỉ lệ <code>(H, H)</code> từ 100% xuống &le; 50%.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4 (Bài 1.4)</span><span class="lz-t">Đánh đổi &amp; Đường nối</span><span class="lz-d">Bỏ màn kịch chấm điểm trọng số, ghi trung thực cái giá phải trả (<code>paid</code>) cùng ngưỡng <code>revisitTrigger</code> có số, chọn Cửa hai chiều (<code>OPT-A</code>) và tách <code>TelemetryIngestionService</code> qua cổng <code>TelemetryStorePort</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 5 (Bài 1.5)</span><span class="lz-t">Ma trận vai &amp; Code mở đường</span><span class="lz-d">Chuyển việc đặt tên biến từ Enterprise Architect về Tech Lead, gán bảo mật webhook ERP cho Solution Architect, kéo tỉ lệ code mở đường lên &ge; 20% và không ôm nhánh đường găng.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 6 (Tổng hợp)</span><span class="lz-t">ADR-0012 &amp; Chạy thật</span><span class="lz-d">Hoàn thiện <code>ADR-0012</code>, chứng minh <code>p95 &le; 15 ms</code> trên 20.000 dòng SQLite, đổi <code>OPT-A &rarr; OPT-B</code> sửa 0 dòng service, và chặn đòn dội 25 câu hỏi đốt ví AI.</span></div>
</div>

<p><strong>Nếu… thì sao?</strong> Điều gì xảy ra nếu cả nhóm bỏ qua bước kiểm toán này và lao vào code API Sprint 1 ngay ngày đầu? Tới tuần 3, nhóm vẫn cãi nhau xem có nên dựng cụm Kafka trên VPS 6 GB hay không (nguy cơ tràn RAM chết container), route <code>GET /api/equipment/export</code> lọt lên production không có xác thực vì ngoại lệ giữa kỳ quá hạn mà không ai biết, truy vấn cảm biến không có chỉ mục làm đơ trang giám sát ngay tuần thi thực hành, và chỉ một vòng lặp gọi lại bị lỗi ở frontend gọi Trợ lý AI có thể đốt sạch ngân sách API cả tháng chỉ trong một đêm.</p>

<div class="note-ct"><p><strong>Nhắc nhớ từ vận hành thật trên cuongthai.com:</strong> Gần như mọi cổng kiểm trong hồ sơ này đều bắt nguồn từ bài học thật trên một VPS 6 GB RAM (Cloudflare &rarr; nginx &rarr; Docker Compose). Trên <strong>cuongthai.com</strong>, mọi lời gọi LLM (mô hình ngôn ngữ lớn) đều đi qua trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả), việc AI chạy nền mặc định <strong>TẮT</strong> sau khi một biến quên đặt từng làm hệ thống tự sinh bài mỗi sáng và tự tính tiền, giới hạn chống spam đếm <em>câu hỏi</em> thay vì đếm vòng gọi công cụ, và phép đo thật cho thấy model rẻ theo giá lẻ lại đội nhiều lần chi phí trong vòng lặp agent vì token ẩn — cộng thêm một model từng bị loại vì phớt lờ <code>max_tokens</code>. Song song đó, mốc cắt ~100–125 giây của Cloudflare (lỗi 524), các sự cố đua deploy thật ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, cùng sự cố ngày <strong>23/09/2026</strong> khi script deploy chạy tay đẩy <code>HEAD</code> chưa chốt mã commit SHA (làm lọt 26 commit chưa deploy lên GitHub) cho thấy kịch bản rõ ràng, ràng buộc trung thực và cổng kiểm tự động luôn thắng sự lạc quan cảm tính.</p></div>

<p><strong>Góc kẻ xấu &amp; sự cố (vì sao lỗi Chương 1 biến thành lỗ hổng bảo mật và cháy ngân sách):</strong></p>
<ul>
  <li><strong>Ngoại lệ quá hạn (Expired Variance) = cửa hậu bỏ ngỏ (Cổng 1):</strong> Để <code>VAR-2026-01</code> ở trạng thái <code>ACTIVE</code> quá hạn <code>2026-10-01</code> khiến <code>GET /api/equipment/export</code> không có <code>authPolicy</code>. Bất kỳ laptop chưa đăng nhập nào trong mạng Wi-Fi trường cũng tải trọn danh sách serial thiết bị phòng lab (lỗi Kiểm soát truy cập hỏng — Broken Access Control).</li>
  <li><strong>Bỏ sót Quản trị chi phí ngầm = tấn công đốt ví (Denial of Wallet, Cổng 2 &amp; 6):</strong> Ở <code>starter/src/ai/ai-cost-guard.ts</code>, hàm <code>evaluate()</code> luôn trả <code>allowed: true</code>. Một script phá hoại hoặc vòng lặp lỗi gửi 25 câu hỏi (<code>&#36;0,10</code>/câu) lập tức tiêu <code>&#36;2,50</code> — xuyên thủng trần cứng <code>&#36;2,00</code>/ngày chỉ trong vài giây.</li>
  <li><strong>Ranh giới tích hợp vô chủ = Kiến trúc ngầm (Shadow Architecture, Cổng 5):</strong> Khi <code>R-INT-02</code> (khoá xác thực và quyền OAuth cho webhook tính phí thiết bị nối hệ ERP trường) có <code>owner: "UNASSIGNED"</code>, lập trình viên sẽ dán tạm một khoá admin quá rộng vào <code>.env</code> cho kịp buổi demo, rồi chẳng ai đứng ra xoay vòng hay thu hẹp quyền khoá đó.</li>
</ul>

<p><strong>Yêu cầu đánh số (6 đầu việc cần hoàn thành cho phần Lab):</strong></p>
<ol>
  <li><strong>Sửa Cổng 1 (<code>charter/decisions.json</code> &amp; <code>src/api/routes.ts</code>):</strong> Chuyển <code>DEC-UI-COLOR</code> sang <code>DESIGN_PRINCIPLE</code> (<code>PR_REVIEW_ONLY</code>) và <code>DEC-BOOKING-UTC-UUID</code> sang <code>ARCHITECTURE_DECISION</code> (<code>CI_FITNESS_GATE</code>); đóng ngoại lệ quá hạn <code>VAR-2026-01</code> thành <code>CLOSED</code>; và gắn <code>authPolicy: 'LAB_ADMIN'</code> cho <code>/api/equipment/export</code>.</li>
  <li><strong>Sửa Cổng 2 (<code>charter/characteristics.json</code>):</strong> Rút gọn số đặc tính <code>DRIVING</code> từ 5 xuống tối đa 3 (<code>Data Integrity</code>, đặc tính ngầm <code>Cost Governance</code> và <code>Deployability</code>): thay <code>AC-2 ("Fault Tolerance")</code> bằng đặc tính ngầm <code>Cost Governance</code> (hoặc hạ <code>AC-2</code> xuống <code>BASELINE</code> nếu bạn thêm <code>Cost Governance</code> thành mục mới để giữ tối đa 3 mục <code>DRIVING</code>), đưa <code>Telemetry Query Latency</code> về tầng <code>BASELINE</code> với chỉ số độ trễ đuôi (<code>p95 &le; 15 ms and p99 &le; 30 ms</code>), và đánh dấu rõ <code>Global Multi-Region Scale</code> là <code>DEPRIORITIZED</code> (chủ động gác lại).</li>
  <li><strong>Sửa Cổng 3 (<code>charter/scenarios.json</code>):</strong> Điền đủ cả 6 phần SEI cho <code>QAS-CHECKOUT-01</code> (bổ sung <code>environment</code> giờ cao điểm đăng ký phòng và thước đo số <code>1 HTTP 201, 19 HTTP 409, 0 duplicate rows</code>), xoá tên công cụ <code>Redis Cluster</code> và <code>Kafka</code> khỏi <code>QAS-AI-02.response</code> để chỉ mô tả hành vi quan sát được, và phân loại lại nhãn ATAM sao cho tối đa 50% kịch bản là <code>(H, H)</code> (ví dụ 2/5 = 40%).</li>
  <li><strong>Sửa Cổng 4 (<code>charter/tradeoffs.json</code> &amp; <code>src/telemetry/*</code>):</strong> Tắt <code>usesWeightedScoreTheater</code>, điền trung thực cái giá phải trả (<code>paid</code>) cho cả <code>OPT-A</code>/<code>OPT-B</code>/<code>OPT-C</code>, thêm ngưỡng <code>revisitTrigger</code> đo được bằng số, chọn Cửa hai chiều <code>OPT-A</code>, tách giao diện cổng <code>TelemetryStorePort</code>, viết <code>IndexedSqliteTelemetryAdapter</code> (kèm chỉ mục tổng hợp <code>(station_id, recorded_at_ms DESC)</code>) cùng <code>RingBufferTelemetryAdapter</code>, và tiêm <code>TelemetryStorePort</code> vào <code>TelemetryIngestionService</code> để xoá sạch import <code>node:sqlite</code> khỏi tầng dịch vụ.</li>
  <li><strong>Sửa Cổng 5 (<code>charter/role-matrix.json</code>):</strong> Giao <code>R-ENT-01</code> (<code>LOCAL_CODE</code>) về <code>TECH_LEAD</code>, giao <code>R-INT-02</code> (<code>CROSS_SYSTEM_INTEGRATION</code>) cho <code>SOLUTION_ARCHITECT</code>, và cân bằng lại <code>architectWorkload</code> thành <code>enablingCodeRatio &ge; 0.20</code> (ví dụ <code>0.35</code>) cùng <code>criticalPathFeatureCount: 0</code>.</li>
  <li><strong>Sửa Cổng 6 (<code>docs/adr/0012-chapter1-architecture-charter.md</code>, <code>src/ai/ai-cost-guard.ts</code> &amp; đối chiếu Java 21):</strong> Viết trọn bộ <code>ADR-0012</code> đủ 6 mục bắt buộc, cài bộ chặn 10 câu/phút theo sinh viên (HTTP 429) + trần tiền hai mức theo ngày (mức mềm <code>&#36;1,00</code> cắt <code>BACKGROUND_SUMMARY</code> trả HTTP 503; mức cứng <code>&#36;2,00</code> chặn mọi lời gọi trả HTTP 503), chạy xanh cả 4 bài test trong <code>02-lab1-verify.test.ts</code> và kiểm tra <code>03-JavaChapter1CharterAudit.java</code>.</li>
</ol>

<h3>2. Mã khởi đầu lỗi — chạy kiểm toán và đo thật để thấy 6 cổng báo ĐỎ</h3>
<p>Trước khi sửa bất kỳ dòng nào, hãy xem bản đồ thư mục trong <code>chay/swarch-1-6-lab/</code>. Đặt song song <code>starter/</code> (bản lỗi) và <code>solution/</code> (lời giải tham khảo) giúp bạn tự mắt thấy đủ 6 cổng báo ĐỎ, chép <code>starter/</code> sang <code>my-fix/</code> để tự tay sửa, rồi chạy cùng một bộ test tự động để đối chiếu.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/starter/</code></div><div class="lz-nsub">Bộ JSON hồ sơ Chương 1 bị cài lỗi, route thiếu phân quyền, dịch vụ cảm biến ghép cứng SQLite không chỉ mục và cổng AI không trần chi phí.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/01-audit-charter.ts</code></div><div class="lz-nsub">Trình kiểm toán CLI Node.js không phụ thuộc ngoài, chạy Cổng G1–G6 trên mọi thư mục đích (<code>starter</code>, <code>my-fix</code> hoặc <code>solution</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/04-runtime-qas-bench.ts</code></div><div class="lz-nsub">Chương trình đo thật 20.000 dòng trên <code>node:sqlite</code> (starter không chỉ mục vs. <code>OPT-A</code> có chỉ mục vs. đổi sang <code>OPT-B</code> ring-buffer) và mô phỏng đòn dội 25 prompt đốt ví AI.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/02-lab1-verify.test.ts</code></div><div class="lz-nsub">Bộ kiểm thử tự động <code>node:test</code> xác minh đủ 6 cổng cấu trúc, <code>ADR-0012</code>, <code>p95 &le; 15 ms</code>, đổi adapter sửa 0 dòng và trần chi phí AI theo biến <code>LAB_TARGET</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java</code></div><div class="lz-nsub">Trình kiểm tệp đơn JDK 21 dùng <code>record</code> và <code>switch</code> đối sánh mẫu để kiểm toán <code>starter-java/</code> và <code>solution-java/</code>.</div></div></div>
</div>

<p>Lưu ý về phiên bản Node.js: các kết quả bên dưới được chạy thật trên máy soạn (<strong>macOS arm64, Node v26.8.1</strong> — thời gian chạy trên máy bạn sẽ khác đôi chút). Trên máy dùng Node 22 LTS, chạy thẳng tệp <code>.ts</code> được bật mặc định từ Node 22.18+ / 23.6+ (bản 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>), còn <code>node:sqlite</code> dùng không cần cờ từ Node 22.13+ / 23.4+. Hãy chạy kiểm toán bản khởi đầu ngay:</p>

<pre><code class="language-bash"># Chạy bộ kiểm toán 6 cổng Chương 1 trên bản starter lỗi
node chay/swarch-1-6-lab/01-audit-charter.ts starter</code></pre>

<div class="out">=== LabFlow Chapter 1 Architecture Charter Audit [starter] ===
[FAIL] G1_DECISIONS_AND_VARIANCE
  - DEC-UI-COLOR ("Primary button hex color on booking form") is cheap to reverse (2h at Month 6) — classify as DESIGN_PRINCIPLE, not ARCHITECTURE_DECISION
  - DEC-BOOKING-UTC-UUID ("Store booking slots in UTC with UNIQUE(room_code, slot_start_utc) and UUIDv7 public IDs") costs 120h to reverse at Month 6 — must be ARCHITECTURE_DECISION with CI_FITNESS_GATE
  - Variance VAR-2026-01 on "/api/equipment/export" expired on 2026-10-01 (asOf 2026-12-01) and is still ACTIVE
  - src/api/routes.ts: route "/api/equipment/export" omits mandatory authPolicy
[FAIL] G2_CHARACTERISTICS_AND_METRICS
  - Wishlist architecture detected: 5 DRIVING characteristics selected (Rule of 3 allows max 3)
  - Missed IMPLICIT characteristic: AI assistant requirement requires explicit Cost Governance / spend cap
  - AC-5 ("Telemetry Query Latency") uses lying average metric "mean &lt;= 200 ms" — require tail latency p95/p99
[FAIL] G3_SIX_PART_QAS_AND_ATAM
  - QAS-CHECKOUT-01 missing required 6-part SEI field "environment"
  - QAS-CHECKOUT-01 measure "Responds very fast and reliably" is vague or lacks numeric threshold + unit
  - QAS-AI-02 embeds implementation tool name in "response" ("Use Redis Cluster and Kafka dead-letter topic to throttle traffic") — state observable behavior only
  - ATAM Utility Tree (H, H) inflation: 4/4 (100%) marked (H, H) — reserve (H, H) for &lt;= 50%
[FAIL] G4_TRADEOFFS_AND_SEAM
  - tradeoffs.json relies on weighted-score theater instead of qualitative QAS impact + explicit consequences
  - tradeoffs.json missing measurable "revisitTrigger" threshold
  - Option OPT-A omits honest trade-off cost ("paid" is empty/too short)
  - Option OPT-B omits honest trade-off cost ("paid" is empty/too short)
  - Option OPT-C omits honest trade-off cost ("paid" is empty/too short)
  - Selected option "OPT-C" locks Day 1 into a ONE_WAY door when a TWO_WAY seam satisfies QAS
  - src/telemetry/telemetry-service.ts imports "node:sqlite" directly (one-way coupling — inject TelemetryStorePort seam instead)
  - src/telemetry/telemetry-service.ts does not depend on TelemetryStorePort seam
[FAIL] G5_ROLE_OWNERSHIP_AND_ENABLER
  - R-ENT-01 routes LOCAL_CODE decision to ENTERPRISE_ARCHITECT (micromanagement — assign to TECH_LEAD)
  - R-INT-02 (CROSS_SYSTEM_INTEGRATION) has owner="UNASSIGNED" — shadow architecture boundary risk
  - architectWorkload.enablingCodeRatio=0 (&lt; 0.20) — Ivory Tower / zero enabling code risk
  - architectWorkload.criticalPathFeatureCount=5 (&gt; 0) — Hero Bottleneck risk
[FAIL] G6_ADR0012_AND_COST_GUARD
  - Missing docs/adr/0012-chapter1-architecture-charter.md
  - src/ai/ai-cost-guard.ts missing HTTP 429 per-student rate limit or daily hard spend cap
Summary: 0/6 gates passed</div>

<p>Hãy nhìn kỹ đoạn mã lỗi trong <code>starter/src/telemetry/telemetry-service.ts</code> để hiểu vì sao nó vừa gãy Cổng 4 về cấu trúc, vừa quét bảng chậm lúc chạy thật: dịch vụ khởi tạo thẳng <code>DatabaseSync</code> ngay trong hàm tạo (khi muốn chuyển sang Redis hay bộ đệm vòng bắt buộc phải mổ sửa dịch vụ) và tạo bảng <code>telemetry_readings</code> hoàn toàn không có chỉ mục tổng hợp:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-1-6-lab/starter/src/telemetry/telemetry-service.ts (trích đoạn)
import { DatabaseSync } from 'node:sqlite';

export class TelemetryIngestionService {
  private db: DatabaseSync;

  constructor() {
    this.db = new DatabaseSync(':memory:');
    this.db.exec(&#96;
      CREATE TABLE telemetry_readings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        station_id TEXT NOT NULL,
        recorded_at_ms INTEGER NOT NULL,
        temp_c REAL NOT NULL,
        current_ma REAL NOT NULL
      )
    &#96;);
  }

  getLatest(stationId: string, limit: number): TelemetryReading[] {
    // Quét toàn bảng qua mọi trạm vì chưa có chỉ mục (station_id, recorded_at_ms DESC)
    const stmt = this.db.prepare(
      'SELECT station_id, recorded_at_ms, temp_c, current_ma FROM telemetry_readings WHERE station_id = ? ORDER BY recorded_at_ms DESC LIMIT ?',
    );
    const rows = stmt.all(stationId, limit) as Array&lt;{
      station_id: string;
      recorded_at_ms: number;
      temp_c: number;
      current_ma: number;
    }&gt;;
    return rows.map((r) =&gt; ({
      stationId: r.station_id,
      recordedAtMs: r.recorded_at_ms,
      tempC: r.temp_c,
      currentMa: r.current_ma,
    }));
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi các tệp JSON hồ sơ như "giấy tờ qua mặt máy kiểm" rồi bỏ mặc mã chạy thật.</strong> Nhiều người mới chỉ sửa <code>charter/tradeoffs.json</code> ghi rằng "nhóm dùng đường nối Cửa hai chiều và trần AI &#36;2,00" nhưng lại không tái cấu trúc <code>telemetry-service.ts</code> hay <code>ai-cost-guard.ts</code>. Đó chính là <em>kiến trúc sân khấu (architecture theater)</em> — tài liệu nói một đằng, code chạy một nẻo. Vì thế Cổng G1, G4 và G6 soi thẳng vào tệp TypeScript thật VÀ <code>02-lab1-verify.test.ts</code> chạy truy vấn cùng đòn tấn công mô phỏng lên chính mã nguồn của bạn.</p></div>

<h3>3. Gợi ý 3 bậc — chỉ mở bậc tiếp theo khi thật sự bị kẹt</h3>
<p>Hãy chép <code>starter/</code> sang <code>my-fix/</code> rồi tự tay sửa trước. Chỉ đọc xuống bậc kế tiếp nếu bạn kẹt quá mười phút.</p>

<div class="callout warn">
<p><strong>Gợi ý Bậc 1 — Hướng nghĩ (cổng nào tương ứng bài Chương 1 nào):</strong></p>
<ul>
  <li><strong>Cổng 1:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">1.1</a> — áp phép thử 3 câu hỏi (chi phí đảo ngược, tác động đặc tính, phạm vi ảnh hưởng), đưa Quyết định cứng vào CI và đóng hoặc gia hạn Ngoại lệ quá hạn.</li>
  <li><strong>Cổng 2:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">1.2</a> — áp Luật số 3 (tối đa 3 Đặc tính chủ đạo), tự hỏi "nếu sinh viên hay bot spam Trợ lý AI thì sao?" để rút ra Quản trị chi phí ngầm, và luôn đo độ trễ đuôi (<code>p95</code>/<code>p99</code>).</li>
  <li><strong>Cổng 3:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">1.3</a> — kiểm đủ 6 ô chuẩn SEI (Nguồn kích thích, Kích thích, Môi trường, Tạo tác, Phản hồi, Thước đo), không nhồi tên công cụ vào <code>response</code>, và giữ <code>(H, H)</code> cho các nhánh rủi ro cao thật sự.</li>
  <li><strong>Cổng 4 &amp; 5:</strong> Xem lại Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">1.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">1.5</a> — bỏ bảng điểm trọng số cảm tính để ghi trung thực <code>gained</code>/<code>paid</code>/<code>revisitTrigger</code> + tiêm giao diện Port, đồng thời khớp đúng vai kiến trúc sư cho từng phạm vi với tỉ lệ code mở đường &ge; 20%.</li>
</ul>
</div>

<div class="callout warn">
<p><strong>Gợi ý Bậc 2 — Mẫu cấu trúc &amp; hợp đồng test cần dựng:</strong></p>
<ul>
  <li>Tạo <code>src/telemetry/telemetry-port.ts</code> khai báo <code>interface TelemetryStorePort</code> gồm <code>readonly adapterName: string</code>, <code>insertBatch</code>, <code>findLatestByStation</code> và <code>close</code>.</li>
  <li>Chuyển <code>node:sqlite</code> sang <code>src/telemetry/sqlite-indexed-adapter.ts</code> (<code>IndexedSqliteTelemetryAdapter</code> có <code>readonly adapterName = 'OPT-A:IndexedSqliteTelemetryAdapter'</code>), thêm câu lệnh <code>CREATE INDEX idx_telemetry_station_time ON telemetry_readings (station_id, recorded_at_ms DESC);</code> và giữ nguyên bước <code>.map(...)</code> ánh xạ cột snake_case sang camelCase từ <code>starter/src/telemetry/telemetry-service.ts</code>. Viết thêm adapter thứ hai trong RAM là <code>src/telemetry/ring-buffer-adapter.ts</code> (<code>RingBufferTelemetryAdapter</code> với <code>constructor(maxPerStation = 100)</code> và <code>readonly adapterName = 'OPT-B:RingBufferTelemetryAdapter'</code>) cài cùng giao diện đó.</li>
  <li>Sửa <code>TelemetryIngestionService</code> nhận <code>constructor(store: TelemetryStorePort)</code> (không còn bất kỳ import hạ tầng nào) và bổ sung phương thức <code>getAdapterName(): string</code> trả về <code>this.store.adapterName</code> (được <code>02-lab1-verify.test.ts</code> kiểm chứng khi đổi adapter 0 dòng sửa).</li>
  <li>Trong <code>src/ai/ai-cost-guard.ts</code>, giữ đúng chữ ký <code>constructor(maxPerStudentPerMin = 10, softCapUsd = 1.0, hardCapUsd = 2.0)</code> cho <code>AiCostGuard</code>, dùng <code>Map&lt;string, number&gt;</code> đếm số câu hỏi tương tác của từng sinh viên (trả HTTP <code>429</code> với <code>reason: 'STUDENT_RATE_LIMIT_EXCEEDED'</code> khi chạm <code>maxPerStudentPerMin</code>), kiểm <code>projected &gt; this.hardCapUsd</code> (HTTP <code>503</code>, <code>reason: 'DAILY_HARD_CAP_REACHED'</code>), và kiểm <code>req.kind === 'BACKGROUND_SUMMARY' &amp;&amp; projected &gt; this.softCapUsd</code> (HTTP <code>503</code>, <code>reason: 'SOFT_CAP_BACKGROUND_SHED'</code>).</li>
</ul>
</div>

<div class="callout ok">
<p><strong>Gợi ý Bậc 3 — Danh sách chỉnh sửa sát lời giải cho từng tệp:</strong></p>
<ol>
  <li><code>charter/decisions.json</code> + <code>src/api/routes.ts</code>: đổi <code>DEC-UI-COLOR</code> thành <code>DESIGN_PRINCIPLE</code>/<code>PR_REVIEW_ONLY</code> và <code>DEC-BOOKING-UTC-UUID</code> thành <code>ARCHITECTURE_DECISION</code>/<code>CI_FITNESS_GATE</code>; đặt <code>VAR-2026-01.status = "CLOSED"</code>; thêm <code>authPolicy: 'LAB_ADMIN'</code> cho <code>/api/equipment/export</code>.</li>
  <li><code>charter/characteristics.json</code>: thay <code>AC-2 ("Fault Tolerance")</code> bằng <code>Cost Governance</code> (<code>origin: "IMPLICIT"</code>, <code>tier: "DRIVING"</code>) — hoặc hạ <code>AC-2 ("Fault Tolerance")</code> xuống <code>BASELINE</code> nếu bạn thêm <code>Cost Governance</code> thành mục mới (nếu bỏ quên <code>AC-2</code> sẽ còn 4 mục <code>DRIVING</code> và vẫn trượt Cổng 2) — để giữ đúng 3 mục <code>DRIVING</code> (<code>Data Integrity</code>, <code>Cost Governance</code>, <code>Deployability</code>); đặt <code>Telemetry Query Latency</code> sang <code>BASELINE</code> với <code>p95 &lt;= 15 ms and p99 &lt;= 30 ms</code>, và đặt <code>Global Multi-Region Scale</code> sang <code>DEPRIORITIZED</code>.</li>
  <li><code>charter/scenarios.json</code>: bổ sung <code>QAS-CHECKOUT-01.environment</code> cùng thước đo số; viết lại <code>QAS-AI-02.response</code> bỏ Redis/Kafka; hạ <code>QAS-TELEMETRY-03</code> xuống <code>(H, M)</code> và <code>QAS-DEPLOY-04</code> xuống <code>(M, M)</code> (có thể bổ sung <code>QAS-AUTH-05</code> mức <code>(H, L)</code>) để tỉ lệ <code>(H, H)</code> đạt &le; 50%.</li>
  <li><code>charter/tradeoffs.json</code>: đặt <code>selectedOptionId: "OPT-A"</code>, <code>usesWeightedScoreTheater: false</code>, thêm ngưỡng <code>revisitTrigger</code> có số (ví dụ <code>p95 &gt; 12 ms</code> hoặc <code>&gt; 200 readings/sec</code>), và điền trung thực mục <code>paid</code> cho cả 3 phương án.</li>
  <li><code>charter/role-matrix.json</code> + <code>docs/adr/0012-chapter1-architecture-charter.md</code>: gán <code>R-ENT-01.owner = "TECH_LEAD"</code>, <code>R-INT-02.owner = "SOLUTION_ARCHITECT"</code>, <code>enablingCodeRatio: 0.35</code>, <code>criticalPathFeatureCount: 0</code>, và viết <code>ADR-0012</code> đủ 6 tiêu đề mục.</li>
  <li><code>src/telemetry/*</code> + <code>src/ai/ai-cost-guard.ts</code> (các hợp đồng bị kiểm cứng trong <code>02-lab1-verify.test.ts</code>): thêm <code>getAdapterName(): string</code> vào <code>TelemetryIngestionService</code>; cài <code>RingBufferTelemetryAdapter(maxPerStation = 100)</code> với <code>adapterName = 'OPT-B:RingBufferTelemetryAdapter'</code>; và viết <code>AiCostGuard</code> nhận <code>constructor(maxPerStudentPerMin = 10, softCapUsd = 1.0, hardCapUsd = 2.0)</code> trả đúng hai hằng chuỗi <code>'SOFT_CAP_BACKGROUND_SHED'</code> (HTTP <code>503</code>) và <code>'DAILY_HARD_CAP_REACHED'</code> (HTTP <code>503</code>).</li>
</ol>
</div>

<h3>4. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Hãy tự chấm nhánh bài làm của mình thật nghiêm khắc trước khi mở lời giải tham khảo — đây là cấu trúc bảng chấm được dùng khi bảo vệ đồ án SEP490 và đánh giá onboarding OJT.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Đạt tối đa</th><th>Đạt một phần</th><th>0 điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Quyết định &amp; Ngoại lệ (G1)</strong></td><td>1,5</td><td>Tách đúng Quyết định cứng vs. Nguyên tắc mềm, đóng <code>VAR-2026-01</code> quá hạn và mọi route đều có <code>authPolicy</code>.</td><td>Sửa đúng phân loại nhưng còn route thiếu <code>authPolicy</code> hoặc quên đóng ngoại lệ.</td><td>Vẫn bắt CI duyệt màu nút UI hoặc để hở lỗ hổng phân quyền.</td></tr>
    <tr><td><strong>2. Top 3 &amp; Độ trễ đuôi (G2)</strong></td><td>1,5</td><td>&le; 3 Đặc tính chủ đạo, rút ra Quản trị chi phí ngầm, thay <code>mean</code> bằng <code>p95</code>/<code>p99</code> và gác Multi-Region rõ ràng.</td><td>Rút còn 3 đặc tính nhưng quên chi phí ngầm hoặc vẫn giữ <code>mean</code>.</td><td>Còn nguyên danh sách ước (&gt; 3 đặc tính chủ đạo).</td></tr>
    <tr><td><strong>3. Kịch bản 6 phần &amp; ATAM (G3)</strong></td><td>2,0</td><td>Đủ 6 phần SEI có số + đơn vị, không tên công cụ trong <code>response</code> và <code>(H, H)</code> &le; 50% tổng nhánh.</td><td>Điền đủ ô nhưng còn tên công cụ trong <code>response</code> hoặc lạm phát <code>(H, H)</code>.</td><td>Thiếu <code>environment</code> hoặc thước đo mơ hồ ("nhanh").</td></tr>
    <tr><td><strong>4. Đánh đổi &amp; Đường nối (G4)</strong></td><td>2,0</td><td>Ghi trung thực <code>paid</code>, có <code>revisitTrigger</code> bằng số, chọn Cửa hai chiều <code>OPT-A</code>, tiêm <code>TelemetryStorePort</code>, đạt <code>p95 &le; 15 ms</code> và đổi <code>OPT-A &rarr; OPT-B</code> sửa 0 dòng dịch vụ.</td><td>Sửa xong JSON nhưng dịch vụ vẫn import <code>node:sqlite</code> trực tiếp hoặc thiếu chỉ mục tổng hợp.</td><td>Còn màn kịch trọng số hoặc khoá Cửa một chiều ngay ngày đầu.</td></tr>
    <tr><td><strong>5. Ma trận vai &amp; Code mở đường (G5)</strong></td><td>1,5</td><td>Không còn ranh giới <code>UNASSIGNED</code>, hết vi quản lý từ Enterprise, <code>enablingCodeRatio &ge; 0.20</code> và <code>criticalPathFeatureCount === 0</code>.</td><td>Gán đúng chủ sở hữu nhưng vẫn giữ mô hình nút cổ chai đường găng.</td><td>Ranh giới bảo mật ERP vẫn <code>UNASSIGNED</code>.</td></tr>
    <tr><td><strong>6. ADR-0012, Chặn chi phí AI &amp; Java 21 (G6)</strong></td><td>1,5</td><td>Đủ 6 mục <code>ADR-0012</code>, <code>AiCostGuard</code> chặn spam 429 và cắt trần mềm/cứng 503, đồng thời xác minh bản Java 21.</td><td>Viết được <code>ADR-0012</code> nhưng thiếu cắt việc nền ở trần mềm hoặc chưa kiểm Java 21.</td><td>Thiếu <code>ADR-0012</code> hoặc cổng AI không có trần tiền.</td></tr>
  </tbody>
</table>

<h3>5. Đối chiếu bên Spring Boot &amp; Java 21 (chạy thật JDK 21 + minh hoạ Spring Boot / ArchUnit / Micrometer)</h3>
<p>Nếu đội OJT của bạn ở FPT Software dùng Java 21 và Spring Boot thay vì Node.js/TypeScript, toàn bộ luật thẩm định Hồ sơ Kiến trúc Chương 1 vẫn y hệt — chỉ khác cú pháp cài đặt. Hãy chạy trình kiểm tệp đơn JDK 21 dùng <code>record</code> và <code>switch</code> đối sánh mẫu trên <code>starter-java/charter.properties</code> và <code>solution-java/charter.properties</code>:</p>

<pre><code class="language-java">// Tệp: chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java (trích đoạn)
record CharterSpec(
    int drivingCount,
    boolean implicitCostGovernance,
    String qasMeasure,
    String revisitTrigger,
    String erpIntegrationOwner,
    double enablingCodeRatio
) {}

String ownerCheck = switch (spec.erpIntegrationOwner()) {
    case "SOLUTION_ARCHITECT" -&gt; "OK";
    case "UNASSIGNED" -&gt; "ERP webhook boundary is UNASSIGNED (shadow architecture risk)";
    default -&gt; "Unexpected owner for cross-system ERP boundary: " + spec.erpIntegrationOwner();
};</code></pre>

<pre><code class="language-bash"># Chạy bằng JDK 21 (trên máy bạn: java chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java)
java chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java</code></pre>

<div class="out">[FAIL] Java 21 Chapter 1 charter audit: starter-java (violations=6)
  - Rule of 3 violated: drivingCount=5 (max 3)
  - Implicit Cost Governance missing for AI Lab Assistant
  - QAS measure lacks numeric threshold + unit: "responds fast and reliably"
  - Missing measurable Revisit Trigger for storage trade-off
  - ERP webhook boundary is UNASSIGNED (shadow architecture risk)
  - enablingCodeRatio=0.0 (&lt; 0.20 Ivory Tower / bottleneck risk)
[PASS] Java 21 Chapter 1 charter audit: solution-java (violations=0)</div>

<p>Trong dự án Spring Boot 3.4+ đầy đủ, bạn nối đúng đường nối Cửa hai chiều và đo độ trễ đuôi bằng Bean giao diện <code>TelemetryStorePort</code>, công tắc <code>@ConditionalOnProperty</code> để tráo JPA/JDBC (<code>OPT-A</code>) sang Redis (<code>OPT-B</code>), bộ đếm phân vị Micrometer (<code>publishPercentiles(0.95, 0.99)</code>) và luật ArchUnit cấm tầng service import trực tiếp JPA/JDBC (đoạn này không chạy trong bài — cần dự án Maven/Gradle có Spring Boot, Micrometer và ArchUnit; hành vi kiểm toán hồ sơ, đổi adapter sửa 0 dòng và đo <code>p95</code> tương đương đã chạy thật ở demo Node.js và JDK 21 phía trên):</p>

<pre><code class="language-java">// Đoạn minh hoạ Spring Boot 3.4+ (đường nối Port + Micrometer p95/p99 + bảo vệ bằng ArchUnit)
@Service
public class TelemetryIngestionService {
    private final TelemetryStorePort store;
    private final Timer latestQueryTimer;

    public TelemetryIngestionService(TelemetryStorePort store, MeterRegistry registry) {
        this.store = store;
        this.latestQueryTimer = Timer.builder("labflow.telemetry.latest")
            .publishPercentiles(0.95, 0.99)
            .register(registry);
    }

    public List&lt;TelemetryReading&gt; getLatest(String stationId, int limit) {
        return latestQueryTimer.record(() -&gt; store.findLatestByStation(stationId, limit));
    }
}</code></pre>

<h3>6. 🛠 Mốc dự án 1: Đóng gói Hồ sơ Kiến trúc Chương 1 cho đề tài xuyên suốt của bạn</h3>
<p>Bây giờ hãy áp toàn bộ Chương 1 vào <strong>đề tài xuyên suốt của riêng bạn</strong> (đã đăng ký ở Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a> và dựng nền móng ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-4-lab">Mốc dự án 0</a>). Mốc dự án 1 nâng cấp bộ khung Mốc 0 thành một <strong>Hồ sơ Kiến trúc Chương 1</strong> có lập luận vững chắc để đem ra bảo vệ đề cương đồ án hoặc kể câu chuyện thiết kế khi phỏng vấn.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Sổ Quyết định cứng vs. mềm</span><span class="lz-v"><code>charter/decisions.json</code> phân tách &ge; 3 Quyết định kiến trúc cứng (CI kiểm) vs. Nguyên tắc thiết kế mềm + cơ chế Ngoại lệ (Variance) có hạn.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Top 3 Chủ đạo + Đặc tính ngầm</span><span class="lz-v"><code>charter/characteristics.json</code> chốt &le; 3 Đặc tính chủ đạo (ít nhất 1 đặc tính ngầm), chỉ số nền bằng <code>p95</code>/<code>p99</code> và 1 mục tiêu chủ động gác lại.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Kịch bản 6 phần + Cây ATAM</span><span class="lz-v"><code>charter/scenarios.json</code> gồm 4–6 kịch bản SEI 6 phần cụ thể (Sử dụng, Lỗi, Bảo mật, Thay đổi) với &le; 50% gắn nhãn <code>(H, H)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bảng Đánh đổi + Đường nối</span><span class="lz-v"><code>charter/tradeoffs.json</code> so sánh 3 phương án thật (không bù nhìn, không chấm điểm trọng số) + 1 giao diện Port Cửa hai chiều + ngưỡng <code>revisitTrigger</code> có số.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Ma trận vai + ADR-0012</span><span class="lz-v"><code>charter/role-matrix.json</code> phân đủ 4 chiếc mũ kiến trúc sư (0 ranh giới ngoài <code>UNASSIGNED</code>) + <code>ADR</code> hoàn chỉnh + bộ test <code>node --test</code> xanh.</span></div>
</div>

<p><strong>Mốc dự án 1 nghĩa là gì với từng đề tài gợi ý:</strong></p>

<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Top 3 Đặc tính chủ đạo (gồm ít nhất 1 đặc tính ngầm)</th><th>Đường nối Cửa hai chiều &amp; Ngưỡng xem xét lại (Revisit Trigger)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Mặc định)</strong></td><td>Toàn vẹn dữ liệu, Quản trị chi phí AI (ngầm), Khả năng triển khai</td><td><code>TelemetryStorePort</code> (chỉ mục SQLite/PG &rarr; bộ đệm vòng Redis) khi <code>p95 &gt; 12 ms</code> hoặc <code>&gt; 200 bản ghi/giây</code>.</td></tr>
    <tr><td><strong>2. CT-Ticket (Bán vé sự kiện)</strong></td><td>Toàn vẹn đồng thời (không bán trùng ghế), Sẵn sàng đỉnh tải, Chống bot/đầu cơ (ngầm)</td><td><code>SeatHoldPort</code> (khoá dòng PG &rarr; giữ chỗ nguyên tử Redis) khi giữ ghế mở bán <code>p95 &gt; 150 ms</code> hoặc chờ khoá &gt; 5%.</td></tr>
    <tr><td><strong>3. MediQueue (Đặt lịch phòng khám)</strong></td><td>Quyền riêng tư &amp; Phân quyền (PII bệnh nhân — ngầm), Toàn vẹn lịch khám, Khả năng kiểm toán</td><td><code>ReminderDispatchPort</code> (bảng nhắc lịch trong CSDL &rarr; hàng đợi riêng) khi tồn đọng quá 500 lượt nhắc chưa gửi.</td></tr>
    <tr><td><strong>4. FreshRoute (Giao hàng chuỗi lạnh)</strong></td><td>Độ bền dữ liệu nhiệt độ (bằng chứng pháp lý), Độ trễ cảnh báo, Chịu mất mạng ở xe tải (ngầm)</td><td><code>ColdTelemetryPort</code> (bảng PG có chỉ mục &rarr; kho chuỗi thời gian phân vùng) khi bảng vượt 5 triệu dòng hoặc đọc <code>p95 &gt; 50 ms</code>.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (Gia sư 1-kèm-1)</strong></td><td>Toàn vẹn sổ cái ký quỹ (escrow), Toàn vẹn lịch học, Kiểm toán tranh chấp (ngầm)</td><td><code>TutorSearchPort</code> (chỉ mục trigram PG &rarr; OpenSearch) khi vượt 20.000 hồ sơ gia sư hoặc tìm kiếm <code>p95 &gt; 120 ms</code>.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Chọn &le; 3 Đặc tính chủ đạo — có ít nhất 1 rủi ro ngầm (chi phí, PII, lạm dụng hoặc an toàn deploy)</td><td>Chỉ rõ 1 lựa chọn lưu trữ/tích hợp đặt sau giao diện Port kèm 3 phương án trung thực và 1 ngưỡng kích hoạt có số.</td></tr>
  </tbody>
</table>

<p><strong>Mẫu <code>ADR-0012</code> hoàn chỉnh chép dùng ngay cho LabFlow AI (đủ Được gì, Mất gì, Ngưỡng xem xét lại và Khi nào KHÔNG dùng):</strong></p>

<pre><code class="language-text"># ADR-0012: Hồ sơ Kiến trúc Chương 1 và Cổng kiểm Quyết định tự động cho LabFlow AI

## Status (Trạng thái)
Accepted (Đã chấp nhận)

## Context (Bối cảnh)
Trước Sprint 1 cho các tính năng Mượn thiết bị, Thu dữ liệu IoT và Trợ lý AI của LabFlow AI
trên một VPS 6 GB RAM, nhóm cần một Hồ sơ Kiến trúc kiểm được bằng máy hợp nhất quyết định cứng,
Top 3 Đặc tính chủ đạo (gồm Quản trị chi phí AI ngầm), Kịch bản 6 phần SEI, phương án đánh đổi
trung thực có đường nối đảo ngược và phân quyền vai kiến trúc sư rõ ràng.

## Decision (Quyết định)
1. Ép các quyết định cứng (giờ UTC + khoá UNIQUE khung giờ, UUIDv7, bắt buộc authPolicy, đóng/hạn
   chế thời hạn Variance) trong CI; giữ phần chỉnh sửa UI làm Nguyên tắc mềm duyệt PR.
2. Chốt Top 3 Đặc tính chủ đạo: Toàn vẹn dữ liệu, Quản trị chi phí (ngầm) và Khả năng triển khai;
   giữ Độ trễ truy vấn cảm biến ở tầng Nền (p95 &lt;= 15 ms) và chủ động gác Đa vùng địa lý.
3. Lưu dữ liệu cảm biến bằng OPT-A (bảng SQLite/PostgreSQL có chỉ mục tổng hợp) sau đường nối
   Cửa hai chiều TelemetryStorePort, kết hợp AiCostGuard hai mức (10 câu/phút/sinh viên, mức mềm
   $1.00 cắt việc nền, mức cứng $2.00/ngày).
4. Giao bảo mật webhook ERP ngoài cho mũ Solution Architect, quy ước code cục bộ cho Tech Lead,
   và giữ tối thiểu 25% code mở đường (0 tính năng đường găng) cho mũ Software Architect.

## Consequences (Hệ quả &amp; Đánh đổi)
- Được gì (Gained): Chặn kiến trúc danh sách ước, ngoại lệ bảo mật quá hạn, quét bảng không chỉ
  mục, tấn công đốt ví AI và khoá cứng Cửa một chiều trong một lượt kiểm tự động &lt; 150 ms.
- Mất gì (Paid / Trade-off): Nhóm phải bảo trì thêm các tệp charter JSON và một lớp Port mỏng
  cạnh mã nguồn, đồng thời gắn job định kỳ dọn dữ liệu cảm biến quá 90 ngày trên CSDL dùng chung.

## Revisit Trigger (Ngưỡng xem xét lại)
Xem xét chuyển sang OPT-B (bộ đệm vòng Redis) hoặc OPT-C (cụm streaming/time-series riêng) khi
p95 truy vấn cảm biến vượt 12 ms trong 3 ca thực hành liên tiếp HOẶC tốc độ ghi vượt 200 bản
ghi/giây trên VPS 6 GB.

## When NOT to use (Khi nào KHÔNG dùng)
Không áp bộ nghi thức 6 cổng này cho bản thử nghiệm hackathon 24 giờ bỏ đi hay script di chuyển
dữ liệu chạy một lần rồi xoá.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chép nguyên Top 3 của LabFlow sang đề tài khác hoặc giấu nhược điểm của phương án đã chọn.</strong> Một ứng dụng phòng khám (MediQueue) lại chép "Quản trị chi phí AI" trong khi chẳng hề dùng LLM, hay tuyên bố chỉ mục PostgreSQL "không có nhược điểm nào", sẽ lập tức mất điểm ngay câu hỏi đầu tiên trước hội đồng. Mỗi đề tài có rủi ro ngầm riêng (bảo mật hồ sơ bệnh án với phòng khám, bot săn vé với hệ bán vé, số dư sổ cái với gia sư) và phương án nào cũng phải trả giá — hãy nói thẳng cái giá đó trước khi người phản biện hỏi.</p></div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 1 — Đạt khi &amp; Checklist nộp bài:</strong></p>
  <ul>
    <li>Repo Git đề tài xuyên suốt của bạn có commit hoặc tag <code>milestone-1</code> sạch sẽ bổ sung đủ <code>charter/decisions.json</code>, <code>charter/characteristics.json</code>, <code>charter/scenarios.json</code>, <code>charter/tradeoffs.json</code>, <code>charter/role-matrix.json</code>, ít nhất một giao diện Port Cửa hai chiều + hai adapter chạy được, và bản ADR Hồ sơ Chương 1.</li>
    <li>Lệnh kiểm toán hồ sơ in <code>6/6 gates passed</code> (với các đề tài ngoài LabFlow như CT-Ticket, MediQueue, FreshRoute hay FPT-PeerTutor, hãy chép <code>01-audit-charter.ts</code> vào repo đề tài rồi trỏ lại <strong>Cổng 4</strong> sang tệp service, import hạ tầng bị cấm và tên giao diện Port của bạn — ví dụ <code>SeatHoldPort</code>, <code>ReminderDispatchPort</code> — cùng <strong>Cổng 6</strong> sang đường dẫn ADR Chương 1 và tệp chặn rủi ro ngầm của đề tài thay cho <code>src/ai/ai-cost-guard.ts</code>; các Cổng 1–3 và 5 đã kiểm chung theo <code>charter/*.json</code> cùng <code>src/api/routes.ts</code>, còn Cổng 2 chỉ yêu cầu Quản trị chi phí AI khi <code>businessRequirements</code> có nhắc AI/LLM), và bộ test <code>node --test</code> chứng minh ít nhất một chỉ số QAS bằng số thật (độ trễ đuôi, đồng thời hoặc chặn đốt ví/lạm dụng) kèm chứng minh đổi adapter sửa 0 dòng dịch vụ.</li>
    <li><strong>Đầu ra nộp:</strong> đường dẫn repo + commit/tag <code>milestone-1</code> + ảnh chụp terminal hiện <code>6/6 gates passed</code> và kết quả <code>node:test</code> xanh.</li>
  </ul>
</div>

<h3>7. 🚀 Thử thách thêm (dành cho người làm xong sớm)</h3>
<ul>
  <li><strong>Thử thách A — Đồng hồ tự động báo hết hạn Ngoại lệ (Variance):</strong> Thay chuỗi <code>asOfDate</code> tĩnh trong <code>01-audit-charter.ts</code> bằng <code>new Date().toISOString().slice(0, 10)</code> (cho phép ghi đè bằng biến môi trường <code>AUDIT_DATE</code> để test CI tất định) sao cho mọi Ngoại lệ bị quên tự động làm build báo ĐỎ ngay sáng hôm sau ngày hết hạn.</li>
  <li><strong>Thử thách B — Nối Cổng kiểm Hồ sơ Chương 1 vào GitHub Actions:</strong> Tạo tệp workflow CI (xem <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>) tự động chạy <code>01-audit-charter.ts</code> và <code>02-lab1-verify.test.ts</code> mỗi khi có pull request chạm vào <code>charter/</code> hoặc <code>src/</code>.</li>
  <li><strong>Thử thách C — Tự đo tốc độ tụt dốc ở 100.000 dòng:</strong> Tăng <code>buildRows(40, 2500)</code> (100.000 dòng) trên bản sao của <code>04-runtime-qas-bench.ts</code> để tận mắt thấy truy vấn không chỉ mục của <code>starter</code> tăng thời gian tuyến tính trong khi chỉ mục B-tree tổng hợp của <code>OPT-A</code> vẫn giữ phẳng sâu dưới 15 ms.</li>
</ul>

<h3>8. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty làm thế nào (Hồ sơ Khởi đầu Kiến trúc &amp; Cổng Duyệt Trước Sprint):</strong> Tại các đội sản phẩm và dự án doanh nghiệp ở FPT Software, năm đầu ra của Chương 1 hiếm khi là năm bài tiểu luận rời rạc — chúng được đóng gói thành một <strong>Hồ sơ Khởi đầu Kiến trúc (Architecture Inception Charter)</strong> gọn gàng 2–4 trang (hoặc các Mục 1, 3, 9, 10 của bộ tài liệu <code>arc42</code> trong Git), được rà soát trong một buổi họp 60 phút trước khi mở rộng đội phát triển. Các đội làm bài bản luôn gắn kèm một script fitness tự động chạy dưới 200 ms để quyết định cứng, ngoại lệ, đường nối và trần chi phí không bao giờ lặng lẽ mục ruỗng sau tuần khởi động.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 cấp độ):</strong></p>
<ol>
  <li><strong>Cấp độ Intern / OJT:</strong> <em>"Bản prototype trong <code>starter/</code> đã chạy được rồi. Tại sao bạn mất công tách giao diện <code>TelemetryStorePort</code> khi hiện tại nhóm mới chỉ dùng mỗi SQLite/PostgreSQL?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Vì mở rộng lưu trữ dữ liệu cảm biến là thay đổi có thể dự đoán trước, không phải tưởng tượng. Một giao diện Port 15 dòng biến một Cửa một chiều đắt đỏ thành Cửa hai chiều rẻ — chúng em đã chạy test chứng minh tráo từ SQL có chỉ mục sang bộ đệm vòng ngay tại điểm lắp ghép mà sửa 0 dòng trong <code>TelemetryIngestionService</code>."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Thế có nên bọc mọi hàm tiện ích vào interface hết không?" — Không; chỉ đặt đường nối ở ranh giới có biến động thật hoặc gắn với đánh đổi chủ đạo (CSDL, cổng thanh toán/ERP ngoài, nhà cung cấp LLM), nếu không interface chỉ tạo thêm mã thừa mà không mua được khả năng đảo ngược.
    <br><strong>Lỗi hay gặp:</strong> Trả lời chung chung "vì OOP dạy luôn phải tạo interface" mà không gắn với chi phí đảo ngược hay Ngưỡng xem xét lại (Revisit Trigger).</li>
  <li><strong>Cấp độ Fresher / 1–2 năm:</strong> <em>"Ở dự án trước, khách hàng viết 'hệ thống phải nhanh, sẵn sàng cao, bảo mật tuyệt đối, rẻ và mở rộng toàn cầu'. Bạn biến câu đó thành kế hoạch kỹ thuật thế nào?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Trước hết em chỉ ra các mục tiêu đó xung đột nhau (ví dụ đa vùng địa lý làm tăng mạnh chi phí và độ phức tạp) rồi dẫn dắt buổi xếp hạng bắt buộc để chọn tối đa 3 Đặc tính chủ đạo. Tiếp theo, em lôi ra rủi ro ngầm — như trần chi phí AI hay bảo vệ PII — rồi biến từng mục thành Kịch bản 6 phần có tải cụ thể và ngưỡng đuôi <code>p95</code>/<code>p99</code>, sau đó đưa vào test tự động."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu bên nghiệp vụ nhất quyết đánh dấu tất cả là <code>(H, H)</code> thì sao?" — Đặt trần số suất (ví dụ tối đa 2–3 suất <code>(H, H)</code>) và quy đổi mỗi suất <code>(H, H)</code> thêm ra số tuần tiến độ cùng chi phí hạ tầng hằng tháng để họ chọn có ý thức.
    <br><strong>Lỗi hay gặp:</strong> Gật đầu nhận hết cả năm yêu cầu rồi dựng một kiến trúc chắp vá, trễ hạn và không đạt nổi chỉ tiêu nào.</li>
  <li><strong>Cấp độ Mid / Senior (3+ năm):</strong> <em>"Còn hai ngày nữa là phát hành bản lớn thì bạn phát hiện một ngoại lệ bảo mật tạm (<code>Variance</code>) trên route xuất dữ liệu đã hết hạn từ tháng trước. Bạn xử lý cả kỹ thuật lẫn quy trình thế nào?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Về kỹ thuật, mình đóng ngay lỗ hổng bằng cách gắn <code>authPolicy</code> quyền tối thiểu và thêm bài test âm xác nhận request chưa đăng nhập bị chặn 401/403. Về quy trình, mình thêm cổng CI tự động đánh ĐỎ mọi bản build có Variance quá ngày <code>expiresOn</code>, và gán rõ chủ sở hữu ranh giới trong ma trận vai để đường tắt phục vụ demo không bao giờ tồn tại âm thầm."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu một buổi demo khách hàng gấp thật sự cần ngoại lệ ngắn hạn thì sao?" — Cho phép một Variance có hạn ngày rõ ràng, có người ký tên chịu trách nhiệm, phạm vi hẹp, kèm chốt bù (chỉ mở qua VPN/loopback) và ngày hết hạn cứng trong CI ép dọn ngay sau demo.
    <br><strong>Lỗi hay gặp:</strong> Hoặc cấm tuyệt đối mọi ngoại lệ (khiến dev lén lách quy trình), hoặc chỉ vá tay route đó mà không dựng cổng chặn hết hạn tự động.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy đối chiếu bài làm trong <code>my-fix/</code> của bạn với bản chuẩn trong <code>chay/swarch-1-6-lab/solution/</code>. Dưới đây là ba điểm sửa mã nguồn trọng tâm — đầu tiên là đường nối Cửa hai chiều (<code>telemetry-port.ts</code>) và dịch vụ sạch (<code>telemetry-service.ts</code>) không còn phụ thuộc <code>node:sqlite</code>:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-1-6-lab/solution/src/telemetry/telemetry-port.ts
export type TelemetryReading = {
  stationId: string;
  recordedAtMs: number;
  tempC: number;
  currentMa: number;
};

export interface TelemetryStorePort {
  readonly adapterName: string;
  insertBatch(rows: TelemetryReading[]): void;
  findLatestByStation(stationId: string, limit: number): TelemetryReading[];
  close(): void;
}</code></pre>

<pre><code class="language-typescript">// Tệp: chay/swarch-1-6-lab/solution/src/telemetry/telemetry-service.ts
import type { TelemetryReading, TelemetryStorePort } from './telemetry-port.ts';

export class TelemetryIngestionService {
  private readonly store: TelemetryStorePort;

  constructor(store: TelemetryStorePort) {
    this.store = store;
  }

  getAdapterName(): string {
    return this.store.adapterName;
  }

  recordBatch(rows: TelemetryReading[]): void {
    if (rows.length === 0) return;
    this.store.insertBatch(rows);
  }

  getLatest(stationId: string, limit: number): TelemetryReading[] {
    if (!stationId.trim()) {
      throw new Error('INVALID_STATION_ID: stationId must not be empty');
    }
    const safeLimit = Math.max(1, Math.min(limit, 100));
    return this.store.findLatestByStation(stationId.trim(), safeLimit);
  }
}</code></pre>

<p>Thứ hai là bộ bảo vệ chi phí <code>AiCostGuard</code> (<code>solution/src/ai/ai-cost-guard.ts</code>) vừa chặn spam theo sinh viên (HTTP 429) vừa áp trần ngân sách ngày hai mức học từ vận hành thật của <code>cuongthai.com</code> (HTTP 503):</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-1-6-lab/solution/src/ai/ai-cost-guard.ts
export class AiCostGuard {
  private readonly maxPerStudentPerMin: number;
  private readonly softCapUsd: number;
  private readonly hardCapUsd: number;
  private dailySpendUsd = 0;
  private readonly studentCounts = new Map&lt;string, number&gt;();

  constructor(maxPerStudentPerMin = 10, softCapUsd = 1.0, hardCapUsd = 2.0) {
    this.maxPerStudentPerMin = maxPerStudentPerMin;
    this.softCapUsd = softCapUsd;
    this.hardCapUsd = hardCapUsd;
  }

  evaluate(req: AiRequest): AiDecision {
    if (req.estimatedUsd &lt; 0) {
      return { allowed: false, statusCode: 429, reason: 'INVALID_NEGATIVE_COST', dailySpendUsd: this.dailySpendUsd };
    }
    if (req.kind === 'INTERACTIVE_QA') {
      const used = this.studentCounts.get(req.studentId) ?? 0;
      if (used &gt;= this.maxPerStudentPerMin) {
        return { allowed: false, statusCode: 429, reason: 'STUDENT_RATE_LIMIT_EXCEEDED', dailySpendUsd: this.dailySpendUsd };
      }
      this.studentCounts.set(req.studentId, used + 1);
    }
    const projected = Number((this.dailySpendUsd + req.estimatedUsd).toFixed(4));
    if (projected &gt; this.hardCapUsd) {
      return { allowed: false, statusCode: 503, reason: 'DAILY_HARD_CAP_REACHED', dailySpendUsd: this.dailySpendUsd };
    }
    if (req.kind === 'BACKGROUND_SUMMARY' &amp;&amp; projected &gt; this.softCapUsd) {
      return { allowed: false, statusCode: 503, reason: 'SOFT_CAP_BACKGROUND_SHED', dailySpendUsd: this.dailySpendUsd };
    }
    this.dailySpendUsd = projected;
    return { allowed: true, statusCode: 200, reason: 'ALLOWED', dailySpendUsd: this.dailySpendUsd };
  }
}</code></pre>

<p>Bây giờ hãy chạy đủ ba lệnh xác minh — trình kiểm toán trên <code>solution</code>, phép đo chạy thật 20.000 dòng + mô phỏng chặn đốt ví AI, và toàn bộ bộ test tự động <code>node:test</code> (đo trên máy soạn: macOS arm64, Node v26.8.1 — một lần chạy; thời gian trên máy bạn sẽ khác):</p>

<pre><code class="language-bash"># 1. Kiểm toán Hồ sơ Kiến trúc Chương 1 đã sửa
node chay/swarch-1-6-lab/01-audit-charter.ts solution

# 2. Đo thật độ trễ đuôi trên 20.000 dòng, đổi adapter 0 dòng và chặn đốt ví AI
node --no-warnings chay/swarch-1-6-lab/04-runtime-qas-bench.ts

# 3. Chạy bộ kiểm thử tự động 4 bài test (truyền LAB_TARGET=my-fix để kiểm bài của bạn)
node --no-warnings --test chay/swarch-1-6-lab/02-lab1-verify.test.ts</code></pre>

<div class="out">=== LabFlow Chapter 1 Architecture Charter Audit [solution] ===
[PASS] G1_DECISIONS_AND_VARIANCE
[PASS] G2_CHARACTERISTICS_AND_METRICS
[PASS] G3_SIX_PART_QAS_AND_ATAM
[PASS] G4_TRADEOFFS_AND_SEAM
[PASS] G5_ROLE_OWNERSHIP_AND_ENABLER
[PASS] G6_ADR0012_AND_COST_GUARD
Summary: 6/6 gates passed</div>

<div class="out">=== LabFlow Chapter 1 Runtime QAS Verification (20,000 telemetry rows, 100 queries) ===
[starter  unindexed ] p50=0.703 ms | p95=0.743 ms | p99=0.798 ms (one-way sqlite coupling)
[solution OPT-A idx ] p50=0.026 ms | p95=0.031 ms | p99=0.036 ms (adapter=OPT-A:IndexedSqliteTelemetryAdapter)
[solution OPT-B ring] p50=0.000 ms | p95=0.001 ms | p99=0.004 ms (adapter=OPT-B:RingBufferTelemetryAdapter, 0 service edits)
=== QAS-AI-02 Denial-of-Wallet Defense (25 flood prompts x $0.10 + background job) ===
[starter  AiCostGuard] allowed=25/25 | blocked429=0 | dailySpend=$2.50 (HARD CAP BREACHED!)
[solution AiCostGuard] allowed=10/25 | blocked429=15 | dailySpend=$1.00 | bgAfterSoftCap=503 (SOFT_CAP_BACKGROUND_SHED)</div>

<div class="out">✔ starter/ reproduces all 6 planted Chapter 1 charter defects (2.202833ms)
✔ solution/ passes all 6 Chapter 1 Architecture Charter gates and ADR-0012 (0.782333ms)
✔ solution/ satisfies QAS-TELEMETRY-03 (p95 &lt;= 15 ms on 20,000 rows) and QAS-DEPLOY-04 (0-edit seam swap) (33.600666ms)
✔ solution/ satisfies QAS-AI-02: stops Denial-of-Wallet prompt flood and enforces two-tier daily spend cap (0.820291ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 128.569375</div>

<p>Hãy nhìn điều mà những con số đo thật vừa chứng minh trong một lần nhìn: thêm chỉ mục tổng hợp trong <code>OPT-A</code> kéo <code>p95</code> trên 20.000 dòng từ <code>0,743 ms</code> xuống còn <code>0,031 ms</code> (nhanh hơn khoảng 24 lần ở lần chạy này, dư chuẩn dưới ngưỡng <code>15 ms</code> của QAS mà chưa cần đụng tới Redis hay Kafka từ ngày đầu), tráo sang <code>OPT-B</code> chỉ tốn <strong>0 dòng sửa</strong> bên trong <code>TelemetryIngestionService</code>, còn <code>AiCostGuard</code> chặn đứng đòn dội 25 câu hỏi ngay sau câu thứ 10 (<code>HTTP 429</code>) đồng thời cắt luôn job chạy nền (<code>HTTP 503</code>) khi chi tiêu chạm trần mềm <code>&#36;1,00</code>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/swarch-1-6-lab/01-audit-charter.ts starter</code> và <code>node --no-warnings chay/swarch-1-6-lab/04-runtime-qas-bench.ts</code> để quan sát đủ 6 cổng hồ sơ báo ĐỎ, tốc độ quét không chỉ mục và cảnh báo vỡ trần tiền AI.</li>
    <li>Chép <code>chay/swarch-1-6-lab/starter/</code> sang <code>chay/swarch-1-6-lab/my-fix/</code> rồi tự tay chữa từng Cổng G1 đến G6 mà không sửa <code>01-audit-charter.ts</code>; sau mỗi cổng hãy chạy lại <code>node chay/swarch-1-6-lab/01-audit-charter.ts my-fix</code>.</li>
    <li>Xác minh cả kiểm thử chạy thật lẫn bản đối chiếu Java 21 bằng lệnh <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-1-6-lab/02-lab1-verify.test.ts</code> và <code>java chay/swarch-1-6-lab/03-JavaChapter1CharterAudit.java</code>.</li>
    <li>Tạo đủ năm tệp Hồ sơ Chương 1 + giao diện Port Cửa hai chiều + bản ADR Hồ sơ Chương 1 ngay trong repo đề tài xuyên suốt của bạn (nối tiếp Mốc 0), điều chỉnh đúng Top 3 Đặc tính chủ đạo và rủi ro ngầm của đề tài bạn đăng ký (đồng thời trỏ lại Cổng 4 và Cổng 6 trong bản sao <code>01-audit-charter.ts</code> nếu đề tài của bạn không phải LabFlow AI), rồi gắn tag <code>milestone-1</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-audit-charter.ts my-fix</code> in <code>Summary: 6/6 gates passed</code>, lệnh <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-1-6-lab/02-lab1-verify.test.ts</code> báo <code>pass 4 / fail 0</code>, và repo đề tài xuyên suốt của bạn có tag <code>milestone-1</code> chứa đủ năm tạo tác hồ sơ kèm lần chạy kiểm thử xanh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Architecture Charter (Hồ sơ Kiến trúc)</span><span class="v">Gói tài liệu và chốt kiểm trước Sprint 1 hợp nhất quyết định cứng, Top 3 đặc tính, kịch bản 6 phần, đánh đổi trung thực và phân quyền vai trò.</span></div>
  <div class="kv"><span class="k">Variance Governance (Quản trị ngoại lệ)</span><span class="v">Cơ chế theo dõi ngoại lệ tạm thời của một luật kiến trúc với người chịu trách nhiệm, phạm vi hẹp và ngày hết hạn tự động báo đỏ trong CI.</span></div>
  <div class="kv"><span class="k">Wishlist Architecture (Kiến trúc danh sách ước)</span><span class="v">Lỗi chọn từ 5 đặc tính xung đột trở lên cùng làm ưu tiên hàng đầu, khiến đội không biết hy sinh cái gì và trễ tiến độ.</span></div>
  <div class="kv"><span class="k">ATAM Triage (Phân loại ưu tiên ATAM)</span><span class="v">Gắn cặp nhãn (Tầm quan trọng nghiệp vụ, Độ khó kiến trúc) và giới hạn tỉ lệ (H, H) để buổi đánh giá tập trung vào đúng rủi ro lớn nhất.</span></div>
  <div class="kv"><span class="k">Reversibility Seam (Đường nối đảo ngược)</span><span class="v">Một giao diện Port hẹp (như <code>TelemetryStorePort</code>) biến quyết định Cửa một chiều đắt đỏ thành Cửa hai chiều tráo đổi 0 dòng sửa.</span></div>
  <div class="kv"><span class="k">Revisit Trigger (Ngưỡng xem xét lại)</span><span class="v">Ngưỡng đo cụ thể về độ trễ hay lưu lượng ghi trong ADR báo cho đội biết chính xác khi nào cần lôi phương án đã trì hoãn ra làm.</span></div>
  <div class="kv"><span class="k">Decision Rights Matrix (Ma trận quyền quyết định)</span><span class="v">Bảng gán rõ phạm vi code cục bộ, ranh giới module và tích hợp liên hệ thống cho từng chiếc mũ kiến trúc sư để không kẽ hở nào bị bỏ trống.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Năm bài Chương 1 khớp nhau thành một chuỗi liền mạch: Quyết định cứng (1.1) bảo vệ Top 3 Đặc tính chủ đạo (1.2), được chứng minh bằng Kịch bản 6 phần (1.3), lựa chọn qua Đánh đổi trung thực + đường nối Cửa hai chiều (1.4) và duy trì bền vững nhờ Phân vai rõ ràng + code mở đường (1.5).</li>
  <li>Hồ sơ chỉ nằm trên giấy sẽ nhanh chóng lệch khỏi code; kết hợp tệp hồ sơ có cấu trúc với bộ kiểm tự động chạy ~125 ms giúp bắt ngay Danh sách ước, Ngoại lệ quá hạn và ranh giới ERP vô chủ.</li>
  <li>Phép đo chạy thật luôn thuyết phục hơn cảm tính: chỉ mục SQL tổng hợp sau <code>TelemetryStorePort</code> đạt <code>0,031 ms</code> ở <code>p95</code> trên 20.000 dòng trong khi giữ vận hành ngày đầu tối giản và vẫn để mở <code>OPT-B</code> chỉ cách một lần tráo 0 dòng sửa.</li>
  <li>Đặc tính ngầm thường chứa bán kính sát thương lớn nhất ngoài đời thật — rút ra Quản trị chi phí AI và chặn bằng giới hạn 429 theo sinh viên cùng trần ngân sách ngày hai mức dập tắt tấn công đốt ví trước khi ra mắt.</li>
  <li>Mốc dự án 1 đóng gói Hồ sơ Kiến trúc Chương 1 vào Git nối tiếp Mốc 0, sẵn sàng đem vào buổi bảo vệ đồ án SEP490 và vòng phỏng vấn backend/OJT.</li>
  <li>Bước tiếp theo: tự kiểm tra phản xạ tư duy Chương 1 qua <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-7-quiz">1.7 — Kiểm tra Chương 1 (8 câu)</a>, rồi bước sang Chương 2 với <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1 — Mô hình C4</a> (xem thêm lộ trình <a href="/roadmap/software-architect">/roadmap/software-architect</a> và <a href="/roadmap/backend">/roadmap/backend</a>).</li>
</ul>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">arc42 — Mẫu tài liệu kiến trúc thực dụng 12 mục</span><span class="lc-sub">Tài liệu chính thức chỉ rõ nơi đặt Mục tiêu chất lượng (Mục 1.2), Quyết định kiến trúc (Mục 9) và Kịch bản chất lượng (Mục 10).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Chuẩn cộng đồng hướng dẫn viết ADR gọn, chỉ thêm mới với Bối cảnh, Quyết định, Hệ quả và Ngưỡng xem xét lại như ADR-0012.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Đề cương iSAQB CPSA-F</span><span class="lc-sub">Khung chuẩn chứng chỉ kiến trúc sư phần mềm quốc tế kết nối kịch bản chất lượng, phân tích đánh đổi và giao tiếp với các bên liên quan.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc tự động cho Java</span><span class="lc-sub">Tài liệu chính thức để tự động giữ ranh giới gói sạch và giao diện Port Cửa hai chiều trong JUnit 5 bên Spring Boot.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Nguồn tra cứu chuẩn về chỉ mục B-tree tổng hợp, ràng buộc UNIQUE và kế hoạch thực thi truy vấn phía sau phương án OPT-A.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu chuẩn về bộ đệm có giới hạn, chính sách thu hồi RAM và cấu trúc giới hạn tốc độ phía sau phương án OPT-B dự phòng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (node:sqlite &amp; node:test)</span><span class="lc-sub">Tài liệu chuẩn cho trình điều khiển SQLite tích hợp và bộ chạy test không phụ thuộc ngoài làm nền cho các cổng kiểm Chương 1.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.7 — Chapter 1 quiz|||1.7 — Kiểm tra Chương 1",
      slug: "swarch-1-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 1: bốn chiều kiến trúc và Variance, rút đặc tính ngầm và luật tối đa 3 chủ đạo, kịch bản 6 phần SEI và cây tiện ích ATAM, tư duy đánh đổi ít tệ nhất và cửa hai chiều, phân vai kiến trúc sư và kiểm toán sáu cổng Hồ sơ Kiến trúc Lab 1.6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>Verify your Chapter 1 architect mindset under real trade-offs</h2>
<p class="lead">Eight scenario-based questions covering every lesson of Chapter 1 in order: the four dimensions and hard decisions vs. design principles (1.1), implicit characteristics, the Rule of 3, and tail/structural metrics (1.2), 6-part SEI quality scenarios and the ATAM utility tree (1.3), least-worst trade-off reasoning, two-way doors, and revisit triggers (1.4), architect roles, enabling code, and stakeholder translation (1.5), and the six-gate Architecture Charter audit (1.6).</p>

<div class="callout ok"><p><strong>Target score: 7/8 or higher.</strong> Every prompt is built from concrete LabFlow AI code, real benchmark numbers, or production lessons from <code>cuongthai.com</code>. If you miss two questions in the same area, review the linked lesson below before advancing to Chapter 2 (C4, ADR, and arc42).</p></div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can apply the 3-Question Test (reversibility cost, characteristic impact, blast radius) to classify choices along the Architecture — Design Principle — Detailed Design continuum (2–3 Yes, 1 Yes, 0 Yes), enforce hard Architecture Decisions in CI, and govern urgent exceptions with a time-boxed Variance (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Lesson 1.1</a>).</li>
  <li>I can extract implicit characteristics from everyday requirements, cap Driving Characteristics at 3 without neglecting Tier 2 Baseline security, and read <code>p95</code>/<code>p99</code> plus coupling metrics (<code>Ca</code>, <code>Ce</code>, <code>I</code>, <code>CC</code>) instead of trusting averages (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Lesson 1.2</a>).</li>
  <li>I can write testable 6-part SEI Quality Attribute Scenarios without dropping <em>Environment</em> or leaking tool names into <em>Response</em>, and avoid <code>(H, H)</code> inflation in an ATAM Utility Tree (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Lesson 1.3</a>).</li>
  <li>I can pick the "least worst" option using qualitative consequences instead of weighted-score theater, preserve a Two-Way Door behind a port seam until the Last Responsible Moment, and define a measurable Revisit Trigger (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Lesson 1.4</a>).</li>
  <li>I can route decisions cleanly across Enterprise, Solution, Software Architect, and Tech Lead scopes, avoid both Ivory Tower and Hero Bottleneck extremes via enabling code, and translate technical risk into Schedule, Cost, Risk, and Reversibility (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">Lesson 1.5</a>).</li>
  <li>I can spot "Theater Architecture" where JSON charter docs pass metadata checks while live routes, storage adapters, and AI spend guards remain broken (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Lab 1.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Falling for "sounds thorough" answers that break architectural discipline.</strong> The biggest traps in Chapter 1 look virtuous on the surface: keeping six Driving Characteristics "so nothing gets forgotten," naming Redis/Kafka inside a quality scenario so it "sounds concrete," trusting a green <code>mean &lt;= 200 ms</code> gate or a weighted point matrix because "numbers look objective," or having the architect code every critical-path feature personally. Read the real bottleneck, scope, and failure mode in each prompt before picking.</p></div>

<h3>Chapter 1 recap map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1.1 · Scope</span><span class="lz-t">Four dimensions &amp; decisions</span><span class="lz-d">Structure, characteristics, hard decisions (CI + time-boxed Variance) vs. soft principles, and the 3-Question Test.</span></div>
  <div class="lz-step"><span class="lz-k">1.2 · Qualities</span><span class="lz-t">Implicit "-ilities" &amp; Rule of 3</span><span class="lz-d">Extracting hidden risks (cost, sandboxing), picking &lt;= 3 Driving Characteristics, and measuring <code>p95</code>/<code>p99</code> &amp; coupling.</span></div>
  <div class="lz-step"><span class="lz-k">1.3 · Testability</span><span class="lz-t">6-part SEI scenarios &amp; ATAM</span><span class="lz-d">Source, Stimulus, Environment, Artifact, observable Response, numeric Measure, and focused <code>(H, H)</code> Utility Tree triage.</span></div>
  <div class="lz-step"><span class="lz-k">1.4 · Trade-offs</span><span class="lz-t">Least-worst &amp; two-way doors</span><span class="lz-d">Options &amp; consequences over score theater, architectural seams, Last Responsible Moment, and Revisit Triggers.</span></div>
  <div class="lz-step"><span class="lz-k">1.5 · People</span><span class="lz-t">Roles, enabling code &amp; talk</span><span class="lz-d">Enterprise/Solution/Software/Tech Lead scopes, killing Shadow Architecture, walking skeletons, and translating to 4 currencies.</span></div>
  <div class="lz-step"><span class="lz-k">1.6 · Charter</span><span class="lz-t">Six gates &amp; Milestone 1</span><span class="lz-d">Proving charter rules in real code (<code>TelemetryStorePort</code>, <code>AiCostGuard</code>, <code>ADR-0012</code>) before starting <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Chapter 2</a>.</span></div>
</div>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">arc42 Architecture Documentation Template</span><span class="lc-sub">Official reference for Section 1.2 (Quality Goals — top 3–5 priorities) and Section 10 (Quality Tree &amp; Quality Scenarios).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architectural Decision Records (adr.github.io)</span><span class="lc-sub">Standard templates for documenting options, honest trade-offs, consequences, and revisit triggers in Git.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F Curriculum (isaqb.org)</span><span class="lc-sub">Reference framework for architect responsibilities, quality requirement refinement, trade-off analysis, and stakeholder communication.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Kiểm tra tư duy kiến trúc sư và lập luận đánh đổi của Chương 1</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn mọi bài học của Chương 1 theo đúng thứ tự: bốn chiều kiến trúc và quyết định cứng vs. nguyên tắc mềm (1.1), rút đặc tính ngầm, luật số 3 và đo đuôi độ trễ/ghép nối (1.2), kịch bản 6 phần chuẩn SEI và cây tiện ích ATAM (1.3), tư duy đánh đổi "ít tệ nhất", cửa hai chiều và ngưỡng xem xét lại (1.4), bốn vai kiến trúc sư, code mở đường và phiên dịch cho các bên (1.5), cùng kiểm toán sáu cổng Hồ sơ Kiến trúc (1.6).</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Mọi câu hỏi đều lấy từ đoạn mã, log kiểm toán, phép đo thật của LabFlow AI hoặc bài học vận hành của <code>cuongthai.com</code>. Nếu sai từ hai câu cùng chủ đề, bạn bấm link bài tương ứng bên dưới để ôn kỹ trước khi sang Chương 2 (C4, ADR và arc42).</p></div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi áp dụng được phép thử 3 câu hỏi (chi phí đảo ngược, tác động đặc tính, phạm vi ảnh hưởng) để phân ranh phổ Kiến trúc (Architecture, 2–3 Có) — Nguyên tắc thiết kế mềm (Design Principle, 1 Có) — Thiết kế chi tiết (Detailed Design, 0 Có), ép Quyết định kiến trúc cứng bằng CI và kiểm soát ngoại lệ gấp bằng Variance (ngoại lệ có thời hạn) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-1-dinh-nghia">Bài 1.1</a>).</li>
  <li>Tôi rút được đặc tính ngầm từ yêu cầu đời thường, chốt tối đa 3 Driving Characteristics (đặc tính chủ đạo) mà không bỏ bê bảo mật ở tầng nền (Tier 2 Baseline), và đọc <code>p95</code>/<code>p99</code> cùng chỉ số ghép nối (<code>Ca</code>, <code>Ce</code>, <code>I</code>, <code>CC</code>) thay vì tin số trung bình (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-2-dac-tinh">Bài 1.2</a>).</li>
  <li>Tôi viết được Quality Attribute Scenario (kịch bản thuộc tính chất lượng) đủ 6 phần chuẩn SEI mà không bỏ quên <em>Môi trường (Environment)</em> hay nhồi tên công cụ vào <em>Phản hồi (Response)</em>, đồng thời tránh lạm phát nhãn <code>(H, H)</code> trên ATAM Utility Tree (cây tiện ích ATAM) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-3-kich-ban-chat-luong">Bài 1.3</a>).</li>
  <li>Tôi chọn được phương án "ít tệ nhất" (least worst) bằng bảng hệ quả định tính thay vì màn kịch chấm điểm trọng số, giữ Two-Way Door (cửa hai chiều) sau đường nối cổng (port seam) tới Khoảnh khắc trách nhiệm cuối cùng (Last Responsible Moment), và đặt Revisit Trigger (ngưỡng kích hoạt xem xét lại) đo được (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Bài 1.4</a>).</li>
  <li>Tôi phân tuyến quyết định đúng phạm vi giữa Enterprise, Solution, Software Architect và Tech Lead, tránh hai thái cực Tháp ngà (Ivory Tower) và Nút cổ chai (Hero Bottleneck) bằng code mở đường (enabling code), và phiên dịch lập luận kỹ thuật sang bốn đồng tiền: Tiến độ, Chi phí, Rủi ro, Khả năng đảo ngược (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-5-loai-kien-truc-su">Bài 1.5</a>).</li>
  <li>Tôi nhận ra ngay "Theater Architecture" (kiến trúc sân khấu) khi tệp JSON hồ sơ chỉ sửa cho đẹp mắt nhưng route thật, bộ chuyển đổi lưu trữ và chốt chi phí AI trong mã nguồn vẫn hỏng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Lab 1.6</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bị đánh lừa bởi phương án "nghe rất kỹ lưỡng" nhưng phá vỡ kỷ luật kiến trúc.</strong> Những cái bẫy hay sai nhất ở Chương 1 thường có vỏ bọc rất thuyết phục: giữ cả sáu đặc tính làm Chủ đạo "để không bỏ sót thứ nào", nhồi tên Redis/Kafka vào ô Phản hồi của kịch bản để "nghe cụ thể hơn", tin cổng <code>mean &lt;= 200 ms</code> xanh hoặc bảng điểm trọng số vì "có con số rõ ràng", hay để kiến trúc sư tự code toàn bộ tính năng đường găng cho yên tâm. Hãy đọc kỹ điểm nghẽn, phạm vi và chế độ lỗi thật trong từng câu trước khi chọn.</p></div>

<h3>Mạch kiến thức Chương 1</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1.1 · Phạm vi</span><span class="lz-t">Bốn chiều &amp; quyết định</span><span class="lz-d">Cấu trúc, đặc tính, quyết định cứng (CI + Variance có hạn) vs. nguyên tắc mềm và phép thử 3 câu hỏi.</span></div>
  <div class="lz-step"><span class="lz-k">1.2 · Phẩm chất</span><span class="lz-t">Đặc tính ngầm &amp; Luật số 3</span><span class="lz-d">Khui rủi ro ẩn (chi phí AI, hộp cát), chọn &lt;= 3 chủ đạo và đo <code>p95</code>/<code>p99</code> cùng độ ghép nối.</span></div>
  <div class="lz-step"><span class="lz-k">1.3 · Kiểm được</span><span class="lz-t">Kịch bản 6 phần &amp; ATAM</span><span class="lz-d">Nguồn, Kích thích, Môi trường, Tạo tác, Phản hồi quan sát được, Thước đo số và lọc <code>(H, H)</code> trên Cây tiện ích.</span></div>
  <div class="lz-step"><span class="lz-k">1.4 · Đánh đổi</span><span class="lz-t">Ít tệ nhất &amp; cửa hai chiều</span><span class="lz-d">Bảng phương án/hệ quả thay màn kịch trọng số, đường nối cổng, Khoảnh khắc trách nhiệm cuối và Ngưỡng xem xét lại.</span></div>
  <div class="lz-step"><span class="lz-k">1.5 · Con người</span><span class="lz-t">Phân vai, code mở đường &amp; nói</span><span class="lz-d">Phạm vi 4 vai kiến trúc sư, xoá Kiến trúc ngầm, Walking Skeleton và phiên dịch sang 4 đồng tiền giao tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">1.6 · Hồ sơ</span><span class="lz-t">Sáu cổng &amp; Mốc dự án 1</span><span class="lz-d">Chứng minh hồ sơ bằng mã chạy thật (<code>TelemetryStorePort</code>, <code>AiCostGuard</code>, <code>ADR-0012</code>) trước khi sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Chương 2</a>.</span></div>
</div>

<a class="link-card" href="https://arc42.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Mẫu tài liệu kiến trúc arc42</span><span class="lc-sub">Tài liệu chuẩn cho Mục 1.2 (Mục tiêu chất lượng — chọn 3–5 ưu tiên hàng đầu) và Mục 10 (Cây chất lượng &amp; Kịch bản chất lượng).</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bản ghi quyết định kiến trúc (adr.github.io)</span><span class="lc-sub">Mẫu chuẩn ghi lại các phương án đã xét, đánh đổi trung thực, hệ quả và ngưỡng xem xét lại ngay trong Git.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Đề cương iSAQB CPSA-F (isaqb.org)</span><span class="lc-sub">Khung chuẩn nghề kiến trúc sư phần mềm về tinh chỉnh yêu cầu chất lượng, phân tích đánh đổi và giao tiếp với các bên liên quan.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "During a LabFlow Sprint 1 review, two proposals land on the table: (1) Preferring async domain events for cross-module notifications when no immediate reply is needed, and (2) Storing all booking timestamps in UTC with UNIQUE(room_code, slot_start_utc) plus mandatory authPolicy on every API route — while a teammate asks to temporarily skip authPolicy on /api/equipment/export for Friday's demo. How should you classify and govern both under Richards & Ford's four dimensions?|||Trong buổi review Sprint 1 của LabFlow, hai đề xuất được đưa lên bàn: (1) Ưu tiên phát sự kiện miền bất đồng bộ cho thông báo liên module khi không cần kết quả ngay, và (2) Lưu mọi mốc đặt phòng theo giờ UTC kèm UNIQUE(room_code, slot_start_utc) cùng bắt buộc khai báo authPolicy trên mọi route API — trong khi một bạn xin tạm bỏ authPolicy ở /api/equipment/export để kịp demo thứ Sáu. Bạn nên phân loại và quản trị hai việc này thế nào theo bốn chiều của Richards & Ford?",
            "options": [
              "Turn both (1) and (2) into hard CI Architecture Decisions so every cross-module notification call and schema rule fails the build unless granted formal architecture sign-off|||Đưa cả (1) lẫn (2) thành Quyết định kiến trúc cứng chặn ở CI để mọi lời gọi thông báo liên module lẫn luật CSDL đều làm đỏ build nếu chưa qua kiến trúc sư phê duyệt",
              "Keep (1) as a soft Design Principle in PR review (allowing justified synchronous exceptions), enforce (2) as a hard Architecture Decision via CI fitness tests, and govern any approved urgent bypass on /api/equipment/export as a time-boxed Variance with owner, expiry date, and repayment ticket|||Giữ (1) làm Nguyên tắc thiết kế mềm trong PR review (cho phép ngoại lệ đồng bộ có lý do rõ), ép (2) thành Quyết định kiến trúc cứng bằng fitness test trong CI, và nếu thật sự duyệt ngoại lệ gấp ở /api/equipment/export thì ghi thành Variance có hạn, có người chịu trách nhiệm và phiếu trả nợ rõ ràng",
              "Keep both (1) and (2) as soft Design Principles documented in Notion, and let the teammate skip authPolicy silently on /api/equipment/export with a verbal promise to add it next sprint|||Giữ cả (1) lẫn (2) làm Nguyên tắc thiết kế mềm ghi trong Notion, và để bạn ấy bỏ qua authPolicy âm thầm ở /api/equipment/export kèm lời hứa miệng sẽ bổ sung vào sprint sau",
              "Classify (1) as pure Detailed Design invisible outside a single file, and leave (2) as a local coding detail for whichever developer writes the SQL migration and Express route|||Xếp (1) là Thiết kế chi tiết thuần tuý chỉ nằm trong một tệp, còn (2) chỉ là chi tiết cài đặt cục bộ tuỳ lập trình viên viết migration SQL và route Express tự quyết"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 1.1): under the 3-Question Test (reversibility cost, characteristic impact, blast radius), the continuum splits cleanly into three tiers — Architecture (2–3 Yes), borderline Design Principle (1 Yes), and Detailed Design (0 Yes, e.g., button hex colors or private helper naming). Proposal (1) crosses module boundaries (1 Yes), making it a soft Design Principle (Dimension 4) guided in PR review where genuine synchronous reads can document a short exception; proposal (2) answers Yes to 2–3 questions (high reversal cost, Data Integrity/Security impact, wide blast radius), making it a hard Architecture Decision enforced by CI, and any approved temporary exception must be a tracked, time-boxed Variance — never a silent bypass. Option A is the most tempting trap because turning soft cross-module guidelines into hard CI blocks causes rigid over-governance and stalls justified synchronous cases.|||Đáp án B đúng (Bài 1.1): theo phép thử 3 câu hỏi (chi phí đảo ngược, tác động đặc tính, phạm vi ảnh hưởng), phổ thiết kế chia rõ 3 nấc — Kiến trúc (2–3 Có), Nguyên tắc thiết kế mềm ở vùng ranh giới (1 Có) và Thiết kế chi tiết (0 Có, vd mã màu nút hay tên hàm phụ nội bộ). Đề xuất (1) chạm ranh giới liên module (1 Có) nên là Nguyên tắc thiết kế mềm (Chiều 4) duy trì qua PR review và cho phép ca đọc đồng bộ thật sự cần thiết ghi lý do ngoại lệ; đề xuất (2) đạt 2–3 Có (chi phí đảo ngược lớn, tác động Toàn vẹn/Bảo mật, phạm vi rộng) nên là Quyết định kiến trúc cứng canh bằng CI, và ngoại lệ gấp nếu được duyệt phải ghi thành Variance có hạn chứ tuyệt đối không bỏ qua âm thầm. Phương án A là bẫy dễ dính nhất vì biến hướng dẫn mềm liên module thành luật chặn cứng CI gây cứng nhắc quá mức và bóp nghẹt các ca đọc đồng bộ hợp lý."
          },
          {
            "question": "A 4-student capstone team hosting LabFlow AI on a single 6 GB VPS lists 6 \"Driving Characteristics\" in their kick-off doc: Data Integrity, Fault Tolerance, Modularity, Sub-10ms Global Multi-Region Latency, 99.999% Multi-Cloud High Availability, and Rich Real-Time Analytics. Meanwhile, even though LabFlow calls an LLM gateway and uploads files to cloud storage, they never wrote down AI spend caps or non-production storage/email sandboxing. What is the right architectural correction?|||Một nhóm đồ án 4 sinh viên chạy LabFlow AI trên một VPS 6 GB liệt kê 6 \"Đặc tính chủ đạo\" trong tài liệu khởi động: Toàn vẹn dữ liệu, Chịu lỗi, Tính module hoá, Độ trễ toàn cầu đa vùng dưới 10 ms, Độ sẵn sàng đa cloud 99,999% và Phân tích thời gian thực phức tạp. Trong khi đó, dù LabFlow gọi cổng LLM và lưu tệp lên cloud storage, nhóm lại không hề ghi trần chi phí AI hay hộp cát lưu trữ/email cho môi trường dev/test. Cách sửa kiến trúc ĐÚNG là gì?",
            "options": [
              "Keep all 6 as Driving Characteristics and add 2 more for Cost Governance and Sandboxing (8 total), because dropping any item from the Driving tier means the system is allowed to ignore it|||Giữ nguyên cả 6 mục ở nhóm Chủ đạo và thêm 2 mục Quản trị chi phí cùng Hộp cát (thành 8 mục), vì bỏ mục nào khỏi nhóm Chủ đạo đồng nghĩa hệ thống được phép phớt lờ nó",
              "Remove Data Integrity and Fault Tolerance to focus exclusively on 99.999% Multi-Cloud High Availability and Global Multi-Region Latency, since higher uptime automatically solves every other quality goal|||Bỏ Toàn vẹn dữ liệu và Chịu lỗi để dồn toàn lực vào Độ sẵn sàng đa cloud 99,999% và Độ trễ toàn cầu đa vùng, vì uptime cao nhất tự động giải quyết mọi phẩm chất khác",
              "Keep the 6 Driving Characteristics unchanged for the capstone slides, and handle AI spend caps or sandbox storage ad hoc only if a billing alert or data leak occurs after launch|||Giữ nguyên 6 Đặc tính chủ đạo cho đẹp slide đồ án, còn trần chi phí AI hay hộp cát lưu trữ chỉ xử lý tình thế nếu sau khi chạy thật có cảnh báo hoá đơn hoặc rò dữ liệu",
              "Eliminate Wishlist Architecture by capping Driving Characteristics at <= 3, moving non-negotiables like baseline Security/Auditability to Tier 2 Baseline, deprioritizing Multi-Region/99.999% to Tier 3, and surfacing the implicit Cost Governance and Sandboxing requirements|||Chấm dứt \"Kiến trúc danh sách ước\" bằng cách chốt tối đa 3 Đặc tính chủ đạo, đưa các chuẩn không thể bỏ như Bảo mật/Kiểm toán cơ bản vào Tầng 2 Nền tảng (Baseline), chủ động gác Đa vùng/99,999% xuống Tầng 3, và gọi tên rõ hai đặc tính ngầm là Quản trị chi phí AI cùng Hộp cát dev/test"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 1.2 & cuongthai.com lessons): selecting 6+ Driving Characteristics creates \"Wishlist Architecture\" with mutually conflicting goals that crush a 4-student team on one 6 GB VPS. Under the Rule of 3, pick <= 3 Driving Characteristics that directly drive structural choices, keep hygiene essentials in Tier 2 Baseline, explicitly deprioritize out-of-context goals to Tier 3, and surface Implicit characteristics (like AI spend caps and dev/test sandboxing — learned the hard way on cuongthai.com when live R2 keys left 98 stray test files on production on 10/10/2026). Option A is the most tempting trap because learners confuse \"not Top 3 Driving\" with \"ignored,\" whereas Tier 2 Baseline explicitly guarantees essential security/hygiene standards without distorting top-level topology.|||Đáp án D đúng (Bài 1.2 và bài học cuongthai.com): chọn 6+ Đặc tính chủ đạo tạo ra \"Kiến trúc danh sách ước\" (Wishlist Architecture) đầy mục tiêu xung đột, bóp nghẹt đội 4 sinh viên trên một VPS 6 GB. Theo Luật số 3, chỉ chọn tối đa 3 Đặc tính chủ đạo dẫn dắt cấu trúc, đặt các yêu cầu nền tảng vào Tầng 2 Baseline, chủ động gác mục tiêu lệch bối cảnh xuống Tầng 3, và khui rõ đặc tính ngầm (trần chi phí AI và hộp cát lưu trữ/email — bài học thật ngày 10/10/2026 của cuongthai.com khi khoá R2 thật để lại 98 tệp rác trên production). Phương án A là bẫy hay dính nhất do nhầm \"không vào Top 3 Chủ đạo\" nghĩa là \"bỏ mặc\", trong khi Tầng 2 Baseline vẫn bảo đảm các chuẩn an toàn thiết yếu mà không bẻ cong cấu trúc hệ thống."
          },
          {
            "question": "LabFlow's CI pipeline prints two real reports from Lesson 1.2:\n1) Latency on 200 requests: Mean = 103.75 ms | p50 = 26 ms | p95 = 510 ms | p99 = 1910 ms | Max = 2240 ms (current gate: mean <= 200 ms -> PASS)\n2) Structural coupling report: analytics-god-module | Ca=0 | Ce=4 | I=1.00 | CC=14 | deps=[ai-assistant, booking, equipment, shared-kernel]\nWhat is the accurate engineering assessment?|||Đường ống CI của LabFlow in hai báo cáo thật từ Bài 1.2:\n1) Độ trễ trên 200 request: Mean = 103.75 ms | p50 = 26 ms | p95 = 510 ms | p99 = 1910 ms | Max = 2240 ms (cổng hiện tại: mean <= 200 ms -> PASS)\n2) Báo cáo ghép nối cấu trúc: analytics-god-module | Ca=0 | Ce=4 | I=1.00 | CC=14 | deps=[ai-assistant, booking, equipment, shared-kernel]\nNhận định kỹ thuật nào ĐÚNG?",
            "options": [
              "The mean <= 200 ms gate gives false confidence by hiding 12 severe tail spikes (p95=510 ms, p99=1910 ms) — replace it with p95/p99 gates; also refactor analytics-god-module because its excessive outgoing fan-out (Ce=4 across domain modules) and high branching complexity (CC=14) violate modularity, while I=1.00 simply reflects a leaf module with Ca=0|||Cổng mean <= 200 ms đang tạo tự tin giả khi che lấp 12 cú vọt độ trễ đuôi (p95=510 ms, p99=1910 ms) — phải đổi sang cổng p95/p99; đồng thời tách lại analytics-god-module vì fan-out phụ thuộc ra ngoài vượt ngưỡng (Ce=4 chọc ngang các module miền) và độ phức tạp rẽ nhánh cao (CC=14) phá vỡ tính module hoá, còn I=1.00 chỉ phản ánh module lá có Ca=0",
              "Performance is healthy because p50=26 ms and Mean=103.75 ms both beat 200 ms; only increase the Max threshold to 3000 ms so rare lock spikes never turn CI red|||Hiệu năng đang rất khoẻ vì cả p50=26 ms lẫn Mean=103.75 ms đều thấp hơn 200 ms; chỉ cần nới ngưỡng Max lên 3000 ms để vài cú chậm hiếm gặp không làm CI đỏ",
              "analytics-god-module is actually well-isolated because Ca=0 means zero other modules depend on it, and Instability I=1.00 is the ideal score for shared core domain modules|||analytics-god-module thực ra được cô lập rất tốt vì Ca=0 nghĩa là không module nào phụ thuộc vào nó, còn độ bất ổn I=1.00 là điểm lý tưởng cho các module lõi dùng chung",
              "Replace Mean with p50 <= 50 ms as the sole operational gate, and merge booking, equipment, and ai-assistant into analytics-god-module so Ce drops to 0|||Thay Mean bằng p50 <= 50 ms làm cổng vận hành duy nhất, đồng thời gộp cả booking, equipment và ai-assistant vào trong analytics-god-module để Ce giảm về 0"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 1.2): an arithmetic mean (103.75 ms) hides severe tail latency (p95=510 ms, p99=1910 ms) where 1 in 20 users suffers lock or full-table-scan stalls; operational gates must enforce tail percentiles (p95/p99). Structurally, what condemns analytics-god-module is NOT I=1.00 — under Robert C. Martin's Instability formula I=Ce/(Ca+Ce), every clean leaf or entrypoint module with no incoming dependents (Ca=0, Ce>=1) naturally has I=1.00 (meaning editing it does not break downstream modules). Instead, analytics-god-module needs refactoring because of its excessive outgoing fan-out (Ce=4 reaching across every domain module) and high Cyclomatic Complexity (CC=14), which hurt Maintainability. Option C is the most tempting trap: while Ca=0 indeed means nothing imports analytics-god-module, Ce=4 + CC=14 still makes it a tangled god-module, and I=1.00 is normal for leaf layers — NOT shared core kernels like shared-kernel, which must stay near I=0.00 under the Stable Dependencies Principle.|||Đáp án A đúng (Bài 1.2): số trung bình cộng (103,75 ms) che lấp hoàn toàn độ trễ đuôi nặng (p95=510 ms, p99=1910 ms) khiến cứ 20 người lại có người treo chờ khoá hoặc quét cả bảng; cổng vận hành phải chặn theo phân vị đuôi (p95/p99). Về cấu trúc, thứ kết tội analytics-god-module KHÔNG phải I=1,00 — theo chỉ số Instability I=Ce/(Ca+Ce) của Robert C. Martin, mọi module lá/entrypoint sạch không có ai phụ thuộc vào (Ca=0, Ce>=1) đều tự nhiên có I=1,00 (nghĩa là sửa nó không làm vỡ module khác). Điều khiến analytics-god-module cần tách lại là fan-out phụ thuộc ra ngoài vượt ngưỡng (Ce=4 chọc ngang mọi module miền) và độ phức tạp rẽ nhánh quá cao (CC=14) làm hỏng khả năng bảo trì. Phương án C là bẫy hay dính nhất: dù Ca=0 đúng là chưa có module nào import nó, nhưng Ce=4 + CC=14 vẫn biến nó thành god-module rối rắm, và I=1,00 chỉ bình thường ở tầng rìa/lá — KHÔNG phải mục tiêu của hạt nhân dùng chung như shared-kernel vốn cần giữ gần I=0,00 theo Nguyên lý Phụ thuộc Ổn định."
          },
          {
            "question": "Before a 2-hour Lightweight ATAM workshop on LabFlow, you audit two drafts:\n- Draft Scenario: Source = Student; Stimulus = submits AI prompt burst; Artifact = AI Gateway; Response = \"Use Redis Cluster and Kafka dead-letter topic to throttle traffic\"; Measure = \"System responds very fast with minimal downtime.\"\n- Draft Utility Tree: All 6/6 scenarios are tagged (H, H) for (Business Importance, Architectural Difficulty).\nWhich set of defects must be fixed before these artifacts can guide architecture tests and ATAM?|||Trước buổi ATAM rút gọn 2 giờ cho LabFlow, bạn rà hai bản nháp:\n- Kịch bản nháp: Nguồn = Sinh viên; Kích thích = gửi dồn dập prompt AI; Tạo tác = AI Gateway; Phản hồi = \"Dùng cụm Redis Cluster và Kafka dead-letter topic để bóp lưu lượng\"; Thước đo = \"Hệ thống phản hồi rất nhanh với thời gian chết tối thiểu.\"\n- Cây tiện ích nháp: Cả 6/6 kịch bản đều gắn nhãn (H, H) cho cặp (Tầm quan trọng nghiệp vụ, Độ khó kiến trúc).\nCần sửa cụm lỗi nào trước khi đưa hai tài liệu này vào kiểm thử kiến trúc và buổi ATAM?",
            "options": [
              "Only replace \"very fast\" with \"<= 15 ms\" in Measure; naming Redis Cluster and Kafka in Response is good practice because it tells developers the exact stack, and tagging 6/6 as (H, H) shows commitment to quality|||Chỉ cần thay chữ \"rất nhanh\" bằng \"<= 15 ms\" ở Thước đo; ghi rõ Redis Cluster và Kafka trong Phản hồi là cách viết tốt để dev biết ngay công nghệ, còn gắn 6/6 nhãn (H, H) thể hiện quyết tâm làm chất lượng cao",
              "Remove Source and Artifact because a 4-part scenario is simpler for student projects, keep Response unchanged, and downgrade all 6 scenarios to (L, L) so the ATAM meeting finishes in 30 minutes|||Bỏ Nguồn và Tạo tác vì kịch bản 4 phần gọn hơn cho đồ án sinh viên, giữ nguyên Phản hồi, và hạ cả 6 kịch bản xuống (L, L) để buổi ATAM kết thúc trong 30 phút",
              "Add the missing Environment (e.g., peak load / concurrent jobs), rewrite Response as observable behavior without locking tool names (Redis/Kafka), replace vague adjectives in Measure with numeric thresholds + units, and stop (H, H) inflation by focusing on only the top 2–3 (H, H) scenarios|||Bổ sung phần Môi trường (Environment) đang thiếu (vd giờ cao điểm / có tác vụ chạy chồng), viết lại Phản hồi bằng hành vi quan sát được không nhồi tên công cụ (Redis/Kafka), thay tính từ mơ hồ ở Thước đo bằng con số + đơn vị, và chấm dứt lạm phát (H, H) để chỉ giữ 2–3 kịch bản (H, H) cốt lõi",
              "Delete the Utility Tree completely because ATAM only evaluates functional user stories, and move the AI prompt scenario into a frontend usability checklist instead of backend architecture|||Xoá hẳn Cây tiện ích vì ATAM chỉ đánh giá câu chuyện người dùng chức năng (functional user stories), và chuyển kịch bản dồn prompt AI sang bảng kiểm trải nghiệm giao diện thay vì kiến trúc backend"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 1.3): a valid 6-part SEI Quality Attribute Scenario MUST include Environment (recall cuongthai.com's stream error \"Upstream stream ended without a terminal response event\" that vanished when idle and only appeared under concurrent load!), describe observable system Response without hard-coding tools like Redis/Kafka, and quantify Response Measure with numbers and units (e.g., 30/40 excess prompts return HTTP 429 in <= 15 ms, 0 USD past hard cap). Marking 6/6 as (H, H) is priority inflation that destroys ATAM triage. Option A is the most tempting trap because embedding tool names looks \"specific\" at first glance, yet it prematurely locks implementation choices and hides simpler alternatives.|||Đáp án C đúng (Bài 1.3): một Kịch bản thuộc tính chất lượng 6 phần chuẩn SEI BẮT BUỘC có Môi trường (nhớ sự cố thật của cuongthai.com: lỗi \"Upstream stream ended without a terminal response event\" biến mất lúc vắng và chỉ lộ ra khi có tác vụ chạy chồng tải!), mô tả Phản hồi là hành vi quan sát được thay vì đóng đinh công cụ Redis/Kafka, và lượng hoá Thước đo bằng con số + đơn vị (vd 30/40 prompt vượt ngưỡng trả HTTP 429 trong <= 15 ms, 0 USD vượt trần cứng). Gắn 6/6 nhãn (H, H) là lạm phát ưu tiên khiến buổi ATAM không biết mổ xẻ cái nào trước. Phương án A là bẫy dễ dính nhất vì nhồi tên công cụ vào Phản hồi nghe có vẻ \"cụ thể\", nhưng thực chất là khoá chết giải pháp quá sớm và che mất các phương án gọn nhẹ hơn."
          },
          {
            "question": "For LabFlow's GET /api/rooms/availability on a single 6 GB VPS (QAS-1 Driving #1: zero stale/duplicate conflicts; QAS-6 Baseline: p95 <= 250 ms), Lesson 1.4 runs an in-process micro-benchmark on node:sqlite (:memory:, 30,000 rows) + Map simulating Option A and Option B:\n- Option A (direct indexed SQL read, modeling PostgreSQL Composite Index + HTTP ETag): p95 = 0.0012 ms (in-process) | 0/300 stale reads | 0 extra cache keys in RAM\n- Option B (in-memory Cache-Aside 30s TTL, modeling Redis Cache-Aside): p95 = 0.0001 ms (in-process) | 300/300 stale reads after a missed invalidation | 0/500 (0%) hits & 500 junk keys under a ?bust=i flood\n- Option C (Async CQRS Read Projection via Event Queue): scores 52 vs. 35 in a teammate's weighted table only after they boost weights for \"raw speed\" and \"trendy stack.\"\nWhich choice applies disciplined trade-off analysis?|||Cho endpoint GET /api/rooms/availability của LabFlow trên một VPS 6 GB (QAS-1 Chủ đạo #1: 0 xung đột đọc cũ/đặt trùng; QAS-6 Nền tảng: p95 <= 250 ms), phép đo vi mô mô phỏng trong cùng tiến trình trên node:sqlite (:memory:, 30.000 dòng) + Map ở Bài 1.4 cho Phương án A và B ghi nhận:\n- Phương án A (đọc thẳng qua chỉ mục SQL, mô phỏng Chỉ mục tổng hợp PostgreSQL + HTTP ETag): p95 = 0,0012 ms (trong tiến trình) | 0/300 lượt đọc cũ | 0 khoá cache thêm trong RAM\n- Phương án B (Cache-Aside trong bộ nhớ TTL 30s, mô phỏng Redis Cache-Aside): p95 = 0,0001 ms (trong tiến trình) | 300/300 lượt đọc cũ khi sót xoá cache | 0/500 (0%) trúng cache & 500 khoá rác dưới đòn ?bust=i\n- Phương án C (Bảng đọc CQRS bất đồng bộ qua hàng đợi): thắng 52 so với 35 trong bảng trọng số chỉ sau khi một bạn tăng mạnh trọng số cho \"tốc độ thô\" và \"công nghệ đẹp CV\".\nLựa chọn nào thể hiện tư duy phân tích đánh đổi ĐÚNG?",
            "options": [
              "Pick Option B immediately because 0.0001 ms is 12x faster than 0.0012 ms, and raw read speed should always win over consistency risk on any backend endpoint|||Chọn ngay Phương án B vì 0,0001 ms nhanh hơn 0,0012 ms tới 12 lần, và tốc độ đọc thô luôn nên được ưu tiên trên rủi ro nhất quán ở mọi endpoint backend",
              "Pick Option C because its weighted total (52 points) mathematically proves it is the \"best practice\" architecture for modern backend systems|||Chọn Phương án C vì tổng điểm trọng số (52 điểm) chứng minh về mặt toán học rằng đây là kiến trúc \"tốt nhất\" (best practice) cho mọi hệ backend hiện đại",
              "Pick Option A as the \"least worst\" choice for today's context: it already beats QAS-6 (<= 250 ms) with massive headroom, preserves QAS-1 with zero stale reads and low VPS RAM overhead, and rejects Weighted-Score Theater|||Chọn Phương án A làm phương án \"ít tệ nhất\" (least worst) cho bối cảnh hiện tại: nó đã vượt chuẩn QAS-6 (<= 250 ms) rất xa, bảo vệ QAS-1 với 0 lượt đọc cũ và ít tốn RAM VPS, đồng thời bác bỏ màn kịch chấm điểm trọng số",
              "Run Option A, Option B, and Option C simultaneously in production from week one so the 4-student team gets the benefits of all three approaches at the same time|||Chạy song song cả Phương án A, B và C trên production ngay từ tuần đầu để nhóm 4 sinh viên hưởng trọn ưu điểm của cả ba cách cùng lúc"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 1.4): in software architecture there is no universal \"best\" — only the \"least worst\" option for your concrete constraints and QAS. Even after adding real PostgreSQL network round-trips and HTTP serialization on the VPS, Option A easily meets QAS-6 (<= 250 ms) with massive headroom, avoids stale-slot 409 storms and cache-busting RAM leaks, and respects the 6 GB VPS and 4-student team budget. Option B is the most tempting trap because its 0.0001 ms in-process cache hit looks 12x faster in isolation, yet paying invalidation bugs, stale reads, and DoS exposure to shave query time that already sits far below the 250 ms QAS-6 threshold violates Driving #1 (QAS-1) for zero business gain; meanwhile Option C's score win is pure Weighted-Score Theater / Resume-Driven Development.|||Đáp án C đúng (Bài 1.4): trong kiến trúc phần mềm không có \"tốt nhất\" vạn năng — chỉ có tổ hợp \"ít tệ nhất\" cho đúng ràng buộc và QAS hiện tại. Ngay cả khi cộng chi phí mạng PostgreSQL và tuần tự hoá HTTP thật trên VPS, Phương án A vẫn dư dả rất xa dưới ngưỡng QAS-6 (<= 250 ms), tránh hoàn toàn bão lỗi 409 do cache cũ cùng nguy cơ phình RAM khi bị xả ?bust=i, và vừa sức VPS 6 GB lẫn đội 4 người. Phương án B là bẫy dễ chọn nhất vì nhìn riêng 0,0001 ms trong tiến trình thấy nhanh hơn 12 lần, nhưng đánh đổi bằng lỗi xoá cache, đọc dữ liệu cũ và rủi ro DoS chỉ để tối ưu độ trễ vốn đã nằm rất xa dưới ngưỡng 250 ms của QAS-6 là tự phá vỡ Chủ đạo #1 (QAS-1) mà không đổi lại lợi ích nghiệp vụ nào; còn điểm 52 của Phương án C chỉ là Màn kịch trọng số / Thiết kế theo CV."
          },
          {
            "question": "After choosing Option A (direct indexed SQL) for GET /api/rooms/availability, a teammate asks: \"What if LabFlow scales to 15,000 students across 5 campuses next year? Shouldn't we build Redis Cache-Aside or CQRS right now so we don't get stuck later?\" How do you apply Last Responsible Moment (LRM) and Cost-of-Change principles cleanly?|||Sau khi chốt Phương án A (đọc SQL có chỉ mục) cho GET /api/rooms/availability, một bạn hỏi: \"Nhỡ sang năm LabFlow mở rộng lên 15.000 sinh viên ở 5 cơ sở thì sao? Sao mình không dựng sẵn Redis Cache-Aside hay CQRS từ bây giờ kẻo sau này kẹt?\" Bạn áp dụng Khoảnh khắc trách nhiệm cuối cùng (LRM) và Đường cong Chi phí Thay đổi thế nào cho chuẩn?",
            "options": [
              "Hide the storage behind an architectural seam (RoomAvailabilityPort in Node.js, or an interface swapped via @ConditionalOnProperty in Spring Boot) so switching A -> B stays a Two-Way Door with 0 lines changed in the service, and record a measurable Revisit Trigger in the ADR (e.g., p95 > 180 ms or DB CPU > 70%)|||Giấu tầng lưu trữ sau một đường nối kiến trúc (RoomAvailabilityPort ở Node.js, hoặc interface đổi qua @ConditionalOnProperty bên Spring Boot) để chuyển A -> B là Cửa hai chiều sửa 0 dòng trong service, và ghi rõ Ngưỡng kích hoạt xem xét lại (Revisit Trigger, vd p95 > 180 ms hoặc DB CPU > 70%) trong ADR",
              "Build the full Async CQRS Event Queue cluster on Day 1 anyway, because Layer 4 deployment topologies are always cheaper to maintain from the start than to introduce after growth is proven|||Vẫn dựng trọn cụm CQRS qua hàng đợi sự kiện ngay từ Ngày 1, vì tô-pô triển khai Tầng 4 luôn rẻ hơn để vận hành từ đầu so với việc thêm vào sau khi tải thật xuất hiện",
              "Skip the port interface and embed raw Prisma/SQL queries directly inside Express controllers to save boilerplate now, promising to rewrite every controller if 5 campuses ever sign up|||Bỏ qua giao diện cổng (port) và viết thẳng câu truy vấn Prisma/SQL ngay trong các controller Express cho nhanh, rồi hứa sẽ viết lại toàn bộ controller nếu sau này có 5 cơ sở đăng ký",
              "Freeze Option A permanently in an immutable ADR and forbid the team from ever reconsidering Redis or CQRS regardless of future latency or CPU telemetry|||Đóng băng Phương án A vĩnh viễn trong một ADR bất biến và cấm đội sau này xem xét lại Redis hay CQRS bất kể số đo độ trễ hay CPU trong tương lai ra sao"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 1.4): Last Responsible Moment (LRM) does NOT mean procrastinating blindly — it means deferring expensive Layer 4 complexity until real telemetry justifies it, while paying a tiny upfront cost to keep the decision a Two-Way Door via a port seam (RoomAvailabilityPort) and wiring a concrete Revisit Trigger to monitoring. Option C is the most tempting trap for fast-moving student teams: skipping the thin port interface saves only a few lines today, yet spreads SQL coupling across controllers and turns a cheap Two-Way Door into a painful One-Way Door later.|||Đáp án A đúng (Bài 1.4): Khoảnh khắc trách nhiệm cuối cùng (LRM) KHÔNG phải trì hoãn mù quáng — mà là hoãn gánh nặng vận hành Tầng 4 tới khi số đo thật chứng minh cần thiết, đồng thời bỏ một chi phí nhỏ ban đầu để giữ Cửa hai chiều nhờ đường nối cổng (RoomAvailabilityPort) và gắn Ngưỡng xem xét lại (Revisit Trigger) vào hệ giám sát. Phương án C là bẫy các đội làm nhanh hay mắc nhất: tiết kiệm vài dòng interface hôm nay nhưng làm truy vấn SQL lan khắp controller, biến một Cửa hai chiều rẻ tiền thành Cửa một chiều đắt đỏ về sau."
          },
          {
            "question": "On an outsourcing project (4 developers, 1 Software Architect, 1 Solution Architect), two failures surface in the same sprint:\n(1) Nobody owns credentials and audit logging for connecting to the client's legacy Student ERP API (owner = UNASSIGNED), so a developer hardcodes SHARED_SUPER_ADMIN_KEY just to close the ticket.\n(2) The Software Architect writes 0% code (\"architects only draw diagrams\") and bluntly tells the PM \"No, we cannot cut smoke-test because it breaks deployability invariants\" without offering options.\nWhat fixes BOTH root causes?|||Trong một dự án gia công phần mềm (4 lập trình viên, 1 Software Architect, 1 Solution Architect), hai sự cố xảy ra cùng một sprint:\n(1) Không ai chịu trách nhiệm phần khoá xác thực và nhật ký kiểm toán khi nối vào API ERP sinh viên cũ của khách hàng (owner = UNASSIGNED), nên một dev điền cứng SHARED_SUPER_ADMIN_KEY cho xong ticket.\n(2) Software Architect viết 0% code (\"kiến trúc sư chỉ vẽ sơ đồ\") và nói thẳng với PM \"Không, cấm bỏ smoke-test vì vi phạm bất biến triển khai\" mà không đưa thêm phương án.\nCách xử lý nào chữa ĐÚNG cả hai nguyên nhân gốc?",
            "options": [
              "Have the Enterprise Architect review every single local TypeScript PR line by line, and tell the Software Architect to stay at 0% code so they have more hours to polish architecture slides|||Để Enterprise Architect duyệt từng dòng của mọi PR TypeScript nội bộ, còn Software Architect tiếp tục giữ 0% code để có thêm thời gian trau chuốt slide kiến trúc",
              "Assign 100% of the sprint's critical-path feature tickets directly to the Software Architect so no junior developer touches sensitive code, and keep the technical \"No\" verbatim with the PM|||Giao trọn 100% ticket tính năng đường găng của sprint cho Software Architect tự code để dev mới không đụng vào code nhạy cảm, và giữ nguyên câu từ chối kỹ thuật thẳng thừng với PM",
              "Let every developer invent their own ERP integration credentials freely without an owner, and silently drop the post-deploy smoke-test whenever the PM asks for a faster demo|||Để mỗi lập trình viên tự xoay xở khoá nối ERP tuỳ ý không cần người sở hữu, và lặng lẽ tắt smoke-test sau deploy mỗi khi PM muốn chạy demo sớm",
              "Assign cross-system ERP integration ownership to the Solution Architect (consulting Software Architect & Tech Lead) to close Shadow Architecture, have the Software Architect write enabling code (walking skeleton, scoped ports, CI guardrails — not critical-path bottlenecks), and translate the smoke-test pushback to the PM into Schedule, Cost, Risk, and Reversibility with 2–3 concrete options|||Giao quyền sở hữu ranh giới tích hợp ERP liên hệ thống cho Solution Architect (tham vấn Software Architect & Tech Lead) để xoá Kiến trúc ngầm, để Software Architect viết code mở đường (walking skeleton, cổng phân quyền hẹp, cổng kiểm CI — không ôm đường găng), và phiên dịch lập luận giữ smoke-test cho PM sang bốn đồng tiền Tiến độ, Chi phí, Rủi ro, Khả năng đảo ngược kèm 2–3 phương án cụ thể"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 1.5): unowned cross-system boundaries breed Shadow Architecture (like hardcoded SHARED_SUPER_ADMIN_KEY) and belong to the Solution Architect collaborating with Software Architect and Tech Lead. Meanwhile, an effective Software Architect avoids both the Ivory Tower (0% code) and the Hero Bottleneck (hogging critical-path tickets) by writing enabling code (walking skeletons, narrow ports, CI checks) and influencing stakeholders without authority by translating jargon into Schedule, Cost, Risk, and Reversibility with options. Option B is the most tempting trap because senior engineers often jump in to code every critical feature themselves — which Demo 2 of Lesson 1.5 proved starves the rest of the team with 10 blocked dev-days whenever the architect is pulled into meetings.|||Đáp án D đúng (Bài 1.5): ranh giới liên hệ thống vô chủ sinh ra Kiến trúc ngầm (như điền cứng SHARED_SUPER_ADMIN_KEY) và thuộc phạm vi sở hữu của Solution Architect phối hợp cùng Software Architect và Tech Lead. Đồng thời, Software Architect hiệu quả tránh cả hai thái cực Tháp ngà (0% code) lẫn Nút cổ chai (ôm sạch đường găng) bằng cách viết code mở đường (walking skeleton, cổng hẹp, cổng kiểm CI), và dẫn dắt không cần chức quyền bằng cách phiên dịch thuật ngữ sang Tiến độ, Chi phí, Rủi ro, Khả năng đảo ngược kèm 2–3 phương án. Phương án B là bẫy người giỏi kỹ thuật hay sa vào nhất: tự ôm code đường găng sẽ làm cả đội kẹt chờ (như Demo 2 Bài 1.5 chỉ ra: tới 10 ngày-dev bị chặn khi kiến trúc sư bị gọi đi họp)."
          },
          {
            "question": "In Lab 1.6, running node chay/swarch-1-6-lab/01-audit-charter.ts starter prints (excerpt):\n[FAIL] G1_DECISIONS_AND_VARIANCE\n  - Variance VAR-2026-01 on \"/api/equipment/export\" expired on 2026-10-01 (asOf 2026-12-01) and is still ACTIVE\n  - src/api/routes.ts: route \"/api/equipment/export\" omits mandatory authPolicy\n[FAIL] G4_TRADEOFFS_AND_SEAM\n  - src/telemetry/telemetry-service.ts imports \"node:sqlite\" directly (one-way coupling — inject TelemetryStorePort seam instead)\n[FAIL] G6_ADR0012_AND_COST_GUARD\n  - Missing docs/adr/0012-chapter1-architecture-charter.md\n  - src/ai/ai-cost-guard.ts missing HTTP 429 per-student rate limit or daily hard spend cap\nA teammate proposes editing ONLY the JSON charter files to make the documentation look compliant while leaving routes.ts, telemetry-service.ts, and ai-cost-guard.ts untouched until Sprint 3. What is wrong with that plan, and what is the honest fix?|||Trong Lab 1.6, chạy node chay/swarch-1-6-lab/01-audit-charter.ts starter in ra (trích đoạn):\n[FAIL] G1_DECISIONS_AND_VARIANCE\n  - Variance VAR-2026-01 on \"/api/equipment/export\" expired on 2026-10-01 (asOf 2026-12-01) and is still ACTIVE\n  - src/api/routes.ts: route \"/api/equipment/export\" omits mandatory authPolicy\n[FAIL] G4_TRADEOFFS_AND_SEAM\n  - src/telemetry/telemetry-service.ts imports \"node:sqlite\" directly (one-way coupling — inject TelemetryStorePort seam instead)\n[FAIL] G6_ADR0012_AND_COST_GUARD\n  - Missing docs/adr/0012-chapter1-architecture-charter.md\n  - src/ai/ai-cost-guard.ts missing HTTP 429 per-student rate limit or daily hard spend cap\nMột bạn đề xuất CHỈ sửa mấy tệp JSON hồ sơ cho đẹp phần giấy tờ, còn routes.ts, telemetry-service.ts và ai-cost-guard.ts để nguyên tới Sprint 3 mới sửa. Kế hoạch đó sai ở đâu và cách sửa trung thực là gì?",
            "options": [
              "Updating only the JSON charter files is completely fine for Milestone 1, because code-level ports, authPolicy guards, and rate limiters only belong to Chapter 5 and Chapter 11 and do not affect Chapter 1 quality goals|||Chỉ sửa mấy tệp JSON hồ sơ là hoàn toàn ổn cho Mốc dự án 1, vì cổng port, kiểm authPolicy hay giới hạn tần suất thuộc riêng Chương 5 và Chương 11 chứ không ảnh hưởng mục tiêu chất lượng của Chương 1",
              "It is \"Theater Architecture\" (paper compliance while real code stays broken): fix BOTH the charter JSON/ADR-0012 AND the live code (close VAR-2026-01 + add authPolicy on /api/equipment/export, inject TelemetryStorePort + composite index, enforce HTTP 429 per-prompt limit & two-tier spend cap in AiCostGuard) so 01-audit-charter.ts and 02-lab1-verify.test.ts pass honestly|||Đó là \"Kiến trúc sân khấu\" (Theater Architecture — giấy tờ xanh nhưng mã chạy thật vẫn hở): phải sửa ĐỒNG THỜI cả hồ sơ JSON/ADR-0012 LẪN mã nguồn thật (đóng VAR-2026-01 + gắn authPolicy cho /api/equipment/export, tiêm TelemetryStorePort + chỉ mục tổng hợp, dựng chặn HTTP 429 theo câu hỏi & trần tiền hai mức trong AiCostGuard) để cả 01-audit-charter.ts lẫn 02-lab1-verify.test.ts đều xanh trung thực",
              "Delete Gates G1, G4, and G6 from 01-audit-charter.ts so the audit checks only documentation format, and rely on a manual checklist before final thesis defense|||Xoá các cổng G1, G4 và G6 khỏi 01-audit-charter.ts để bộ kiểm chỉ soát định dạng tài liệu, rồi dựa vào bảng kiểm bằng tay trước ngày bảo vệ đồ án",
              "Leave VAR-2026-01 active by extending its expiry date to 2029, keep direct node:sqlite imports inside telemetry-service.ts, and remove the AI assistant endpoint entirely instead of adding AiCostGuard|||Gia hạn ngày hết hạn của VAR-2026-01 tới năm 2029 cho khỏi đỏ, giữ nguyên import node:sqlite trực tiếp trong telemetry-service.ts, và xoá hẳn endpoint trợ lý AI thay vì viết AiCostGuard"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lab 1.6): \"Theater Architecture\" happens when teams polish JSON/Markdown charters while leaving the running code unprotected — /api/equipment/export remains open without authPolicy, TelemetryService stays welded to node:sqlite (breaking Two-Way Door swaps), and the LLM endpoint stays vulnerable to Denial-of-Wallet bursts. Fixing both charter artifacts (including an honest ADR-0012 with costs and Revisit Trigger) and the real TypeScript code makes 01-audit-charter.ts (6/6 gates) and 02-lab1-verify.test.ts (4/4 runtime tests) genuinely green. Option A is the most tempting trap because many students treat early architecture milestones as \"paperwork only,\" ignoring that Chapter 1's core lesson is that architecture only counts when verified against real code and runtime behavior.|||Đáp án B đúng (Lab 1.6): \"Kiến trúc sân khấu\" xảy ra khi đội chỉ đánh bóng giấy tờ JSON/Markdown còn mã chạy thật vẫn thủng — /api/equipment/export vẫn mở toang không authPolicy, TelemetryService vẫn hàn cứng vào node:sqlite (phá Cửa hai chiều), và cổng LLM vẫn dễ bị tấn công đốt ví (Denial of Wallet). Sửa trọn cả hồ sơ (gồm ADR-0012 ghi trung thực cái giá phải trả và Revisit Trigger) lẫn mã TypeScript chạy thật giúp 01-audit-charter.ts (6/6 cổng) và 02-lab1-verify.test.ts (4/4 bài test chạy thật) xanh đúng bản chất. Phương án A là bẫy sinh viên hay dính nhất vì quen coi các mốc kiến trúc đầu khoá chỉ là \"làm báo cáo giấy\", quên mất bài học cốt lõi của Chương 1 là kiến trúc chỉ thật sự tồn tại khi được kiểm chứng trên mã nguồn và hành vi lúc chạy."
          }
        ]
      },
    },
  ],
};
