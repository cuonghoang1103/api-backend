/**
 * system-design — Chapter 12 — Design docs, reviews and evolving architecture / Chương 12 — Tài liệu thiết kế, review và tiến hoá kiến trúc
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T09:45. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G12_1 from './giang/sysd-12-1.mjs';
import G12_2 from './giang/sysd-12-2.mjs';
import G12_3 from './giang/sysd-12-3.mjs';
import G12_4 from './giang/sysd-12-4.mjs';
import G12_5 from './giang/sysd-12-5.mjs';

export default {
  title: "Chapter 12 — Design docs, reviews and evolving architecture|||Chương 12 — Tài liệu thiết kế, review và tiến hoá kiến trúc",
  description: "Thiết kế ở công ty trông như thế nào.",
  lessons: [
    {
      title: "12.1 — Writing a design doc people actually read|||12.1 — Viết design doc người ta thật sự đọc",
      slug: "sysd-12-1-design-doc",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách viết tài liệu thiết kế (design doc) ngắn gọn, có số liệu mà tech lead và đồng đội thật sự đọc hết: chốt Bối cảnh, Mục tiêu đo được và Phi mục tiêu chặn trượt phạm vi; trình bày Phương án đã loại kèm đánh đổi thật; viết Kế hoạch triển khai Expand-Contract, ngưỡng dừng khẩn cấp và quy trình rollback kiểm chứng được trên SQLite.",
      content: `
${G12_1}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · Design docs, reviews and evolving architecture</span>
<h2>Write a design doc your tech lead finishes in 20 minutes — and your on-call self trusts at 2 AM</h2>
<p class="lead">Across Chapters 1 to 11, you learned how to estimate load, pick databases, prevent double-booking, and model cost. None of that engineering matters if you cannot persuade a busy tech lead, a skeptical peer, and an operations team to approve it <em>before</em> you spend a month writing code. This lesson teaches how to write a concise, numbers-first <strong>design doc</strong> (technical specification written before building) with sharp Context, measurable Goals, scope-locking Non-Goals, honest Rejected Alternatives, and an executable Expand-Contract Rollout and Rollback Plan — verified with a real Node.js linter and a live SQLite rollback simulation.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Software Teamwork 5.3 — Design docs and RFCs</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging 10.3 — Feature flags, kill switches, canary and rollback</a>, <a href="/courses/fullstack-project/learn?lessonSlug=fp-11-3-smoke-rollback">Full-Stack Project 11.3 — Production smoke tests and rollback plans</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>: basic RFC templates, feature-flag toggles, and CI/CD redeploy mechanics. We do not repeat those basics here. Instead, this lesson goes deep from the <strong>system designer&#39;s seat</strong>: ROI math for when a design doc pays off (and when it wastes time), defending Non-Goals against scope creep, scoring genuinely rejected architectural alternatives with cost/SLO numbers, automating a 10-gate design-doc quality linter, and proving on SQLite why a rollback plan fails without Expand-Contract schema compatibility.</p></div>

<div class="callout warn"><p><strong>Boundary with the next lessons:</strong> Do not confuse a <strong>Design Doc</strong> (a proposal written <em>before</em> building a multi-week change) with an <strong>ADR</strong> (Architecture Decision Record — a short immutable log of one architectural decision and its "why", covered in <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>). For deep trade-offs on splitting a monolith into microservices, see <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a>; for running live design-review meetings and large multi-phase database migrations (dual-write → backfill → read switch), see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>. Deeper formal architecture documentation methods (RFC review culture, Nygard ADRs, arc42) will also be covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Software Architecture 2.5</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Software Architecture 2.3</a> (course in progress).</p></div>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself.</em></p>

<h3>1. Why most design docs die unread — and the 6-part anatomy people actually finish</h3>
<p>Picture renovating the kitchen of a busy restaurant <em>while dinner service is still running</em>. Nobody on the staff will read a 35-page essay detailing the paint brand of every wall tile. Equally, the restaurant owner will never approve a two-sentence chat message saying, "Trust me, I&#39;ll knock down the main wall tomorrow morning." What the owner, head chef, and structural engineer actually read in 15 minutes is a crisp <strong>3-to-5-page blueprint</strong> answering three questions: (1) what bottleneck is hurting service right now and which parts of the kitchen we will <em>not</em> touch, (2) which three layouts we priced out and why we rejected two of them, and (3) how we phase the work without shutting down dinner — plus how we put the temporary partition back if a water pipe bursts.</p>
<p>A production <strong>design doc</strong> plays that exact role for backend systems. Its goal is <em>not</em> to show off how many words you can write or to document code after it is already merged. Its goal is to <strong>surface expensive misunderstandings while changing the design costs 10 minutes of deleting text instead of 3 weeks of rewriting database migrations</strong>.</p>

<div class="callout ok"><p><strong>Quick glossary (mapped to the restaurant kitchen analogy) — read these 5 terms before the diagrams below:</strong></p>
<ul>
  <li><strong>Canary rollout:</strong> opening the new stove to just 1 table (5–10% of diners) first to verify food quality before switching the whole dining room.</li>
  <li><strong>Expand-Contract &amp; Dual-Write:</strong> building the new prep counter beside the old one and logging orders in both notebooks; you only dismantle the old counter in a <em>later</em> renovation once the new one runs smoothly.</li>
  <li><strong>Rollback:</strong> closing the curtain on the new counter and serving 100% from the old counter again in under a minute if something breaks.</li>
  <li><strong>Backfill &amp; Smoke-test:</strong> copying older orders into the new notebook in small batches so nothing is missing; tasting the core dishes right after opening to catch obvious failures early.</li>
  <li><strong>p99 latency &amp; Blast radius:</strong> how long the slowest 1% of tables wait for their dish (p99); the maximum number of tables affected if one kitchen station fails (blast radius).</li>
</ul></div>

<p>Before diving into each section, distinguish the four technical documents you will encounter between school projects, outsourcing teams, and product companies:</p>

<table>
  <thead>
    <tr>
      <th>Document type</th>
      <th>Written when?</th>
      <th>Primary audience</th>
      <th>Length &amp; core job</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Design Doc / RFC</strong> (this lesson)</td>
      <td><em>Before</em> coding a 1–6 week system change</td>
      <td>Tech lead, peer engineers, QA, Ops</td>
      <td>2–6 pages (+ appendix). Aligns problem, numbers, rejected options, failure modes, and rollout/rollback.</td>
    </tr>
    <tr>
      <td><strong>ADR</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>)</td>
      <td>When one lasting architectural choice is finalized</td>
      <td>Future maintainers (6–24 months later)</td>
      <td>0.5–1 page, immutable. Records one decision, context, and consequences (e.g., why <code>cuongthai.com</code> builds Docker images outside the VPS).</td>
    </tr>
    <tr>
      <td><strong>BD / DD Spec</strong> (Basic / Detailed Design)</td>
      <td>Contract sign-off in outsourcing projects</td>
      <td>Client BA, offshore dev team, QC testers</td>
      <td>Screen/API/table-level Excel or Word spec specifying every field and validation rule (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Software Teamwork 9.3</a>).</td>
    </tr>
    <tr>
      <td><strong>PR Description</strong></td>
      <td>When code is ready to merge</td>
      <td>Code reviewer</td>
      <td>10–30 lines. Explains <em>what</em> changed in this diff and how it was tested — too late for architecture debates.</td>
    </tr>
  </tbody>
</table>

<p>A design doc that busy engineers actually read from top to bottom follows a strict <strong>6-layer inverted pyramid</strong> — the most decisive information sits at the top, and raw SQL/JSON payloads move to the appendix:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Header &amp; TL;DR</span><span class="lz-v">Author, review status, target approval date, stakeholders, and a 3–5 sentence summary (&le; 100 words) stating what changes, why now, and the core trade-off.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Context &amp; Numbers</span><span class="lz-v">Current architecture pain with concrete numbers: traffic (QPS/peak), data volume, current p99 latency, incident history, and monthly infrastructure cost.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Goals &amp; Non-Goals</span><span class="lz-v">Measurable SLOs/targets (<code>overlap_count = 0</code>, <code>p99 &le; 250 ms</code>) paired with an explicit list of what this project intentionally refuses to solve right now.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Proposed Design &amp; Failures</span><span class="lz-v">C4-style architecture diagram, API contract, schema delta, data flow, and a concrete table of Failure Modes + Blast Radius (what breaks if Redis/gateway/VPS dies).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 5 · Rejected Alternatives</span><span class="lz-v">At least 2 serious alternative designs compared on cost, correctness, latency, and ops burden — plus the exact threshold that would make you change your mind later.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 6 · Rollout, Rollback &amp; Appendix</span><span class="lz-v">Expand-Contract schema steps, phased canary percentages, quantitative Abort Thresholds, zero-restore rollback procedure, and smoke tests. Full DDL/payloads go in Appendix.</span></div>
</div>

<p><strong>What Layer 4 looks like in practice — sample Failure Modes &amp; Blast Radius table (EduHive Booking v2):</strong> Never just write "we will handle failures." Spell out what breaks, who feels it, how you detect it, and how the system degrades:</p>

<table>
  <thead>
    <tr>
      <th>Failure Mode</th>
      <th>Symptom</th>
      <th>Blast Radius</th>
      <th>Detection</th>
      <th>Mitigation</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Redis down / unreachable</strong></td>
      <td>Rate-limiter and cache calls time out</td>
      <td>API latency rises if not short-circuited; booking correctness is <em>unaffected</em> (constraints live in Postgres)</td>
      <td>Redis health check + <code>redis_errors_total</code> alert (&gt; 1% in 1 min)</td>
      <td>Short 100 ms timeout; fail-open to nginx per-IP rate limit; skip cache reads</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL primary failover</strong></td>
      <td>Write queries return connection-reset or read-only errors for 10–30 s</td>
      <td>100% of new booking/deposit writes during failover; cached read pages stay up</td>
      <td>DB pool error spike + <code>POST /api/v2/bookings</code> 5xx alert</td>
      <td>Return 503 with <code>Retry-After</code>; clients retry safely with <code>Idempotency-Key</code></td>
    </tr>
    <tr>
      <td><strong>Outbox worker stuck / crashed</strong></td>
      <td>Bookings succeed, but deposit refunds / confirmation emails stop sending</td>
      <td>Pending refunds and notifications only; active room locks remain intact</td>
      <td>Alert when oldest unprocessed <code>outbox_events</code> row age &gt; 5 min</td>
      <td>Auto-restart worker; drain backlog with bounded concurrency and idempotent handlers</td>
    </tr>
    <tr>
      <td><strong>VPS disk full (Docker cache / WAL / logs)</strong></td>
      <td>PostgreSQL refuses writes (<code>ENOSPC</code>); container restarts fail</td>
      <td>Entire single-VPS app (100% writes + logins)</td>
      <td>Disk usage alerts at 75% (warn) and 85% (page)</td>
      <td>Build Docker images off-VPS (like <code>cuongthai.com</code>), rotate logs, prune old images, alert before 85%</td>
    </tr>
  </tbody>
</table>

<p>Two short subsections also save hours of review back-and-forth right beside Layer 4 and Layer 6: <strong>Monitoring &amp; Alerts</strong> (list the exact dashboards and alerts that must exist <em>before</em> launch — canary-slice 5xx, p99 latency, <code>overlap_count</code>, outbox lag, and VPS disk %) and <strong>Open Questions</strong> (a 3–5 bullet list of unresolved trade-offs, each tagged with an owner and target date so reviewers know exactly where you still need decisions before sign-off).</p>

<p>Notice how a good design doc moves through a short, time-boxed lifecycle instead of sitting forever in a Google Drive folder:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Draft</span><span class="lz-t">Numbers first</span><span class="lz-d">Run estimation &amp; cost scripts before writing prose. Keep the core body at or under 2,500 words (~5.5 pages A4) so a reviewer finishes in one sitting.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Self-Lint</span><span class="lz-t">Check 10 gates</span><span class="lz-d">Verify Non-Goals, &ge; 2 rejected options, backward compatibility, and quantitative abort thresholds before asking anyone for time.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Pre-Read</span><span class="lz-t">Async comments</span><span class="lz-d">Share 48 hours before review. Reviewers leave questions inline so the live meeting focuses only on unresolved disagreements.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Sign-off</span><span class="lz-t">Freeze &amp; log ADR</span><span class="lz-d">Record final decision, spin off lasting choices into ADRs (Lesson 12.2), and link the doc inside the epic/PRs.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Verify</span><span class="lz-t">Match reality</span><span class="lz-d">During rollout, verify smoke tests, abort thresholds, and rollback drill match what the doc promised.</span></div>
</div>

<h3>2. Numbers first: Design Doc ROI, Reading Budget, and the cost of missing Non-Goals</h3>
<p>Do you need a 5-page design doc for every Jira ticket? <strong>No.</strong> Writing a heavyweight design doc for a 1-day bug fix is pure bureaucracy and teaches teammates to hate documentation. On the other hand, skipping a design doc on a 4-week stateful change (like changing how EduHive books rooms and holds deposits) almost guarantees expensive mid-sprint rework.</p>
<p>Put real numbers on the decision first. In <code>chay/sysd-12-1-design-doc/01-uoc-luong-roi-design-doc.mjs</code>, we model three dimensions with explicit, overridable assumptions: (A) expected engineering hours saved or wasted across four project sizes (including the fatal "25-page thesis nobody reads"), (B) the <strong>Reviewer Reading Budget</strong> (how many words a busy senior engineer can genuinely digest in 25 minutes of pre-read), and (C) the <strong>Scope Creep Tax</strong> when you omit a signed-off <code>Non-Goals</code> list.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-1-design-doc/01-uoc-luong-roi-design-doc.mjs</span>
<span class="tok-comment">// Part A: expected hours without doc vs. (write + review + residual rework) with doc</span>
const docHours = s.writeDocH + s.reviewPerPersonH * REVIEWER_COUNT;
const expectedNoDocH = s.reworkProbNoDoc * s.reworkHoursIfHit;
const expectedWithDocH = docHours + s.reworkProbWithDoc * s.reworkHoursIfHit;
const netSavedH = expectedNoDocH - expectedWithDocH;

<span class="tok-comment">// Part B: Core body reading budget (50% reading prose, 50% inspecting diagrams &amp; commenting -&gt; 2,500-word cap)</span>
const activeReadRatio = 0.5;
const maxWordsCore = Math.floor(REVIEW_BUDGET_MIN * activeReadRatio * READING_WPM);</code></pre>

<p>Measured by running the script on the authoring machine (macOS arm64, Node v26.8.1 — all inputs are transparent back-of-the-envelope assumptions you can override with environment variables):</p>
<div class="out">=== PHAN A: ROI VIET DESIGN DOC THEO QUY MO THAY DOI (GIA DINH CONG KHAI) ===
Gia dinh: Gio cong ky su = 200,000 VND/h | So reviewer = 3 nguoi (VND tinh tu gio chinh xac)

- 1) Sua nho (1-2 ngay: them 1 cot/fix bug nho)
  Cong viet+review: 8.25h | Ky vong sua loi KHONG doc: 1.20h | CO doc (gom cong viet): 8.65h
  Chenh lech rong: -7.45h (-1,490,000 VND) -&gt; KHONG can Design Doc -&gt; chi can mo ta PR ro rang
- 2) Tinh nang vua (1-2 tuan: smoke-test / nhac lich EduHive)
  Cong viet+review: 4.50h | Ky vong sua loi KHONG doc: 15.40h | CO doc (gom cong viet): 7.86h
  Chenh lech rong: +7.54h (+1,508,000 VND) -&gt; Mini Design Doc 1-2 trang (lai gio cong ro ret)
- 3) Thay doi he thong lon (4-6 tuan: EduHive Booking v2 + dat coc)
  Cong viet+review: 18.50h | Ky vong sua loi KHONG doc: 90.00h | CO doc (gom cong viet): 36.50h
  Chenh lech rong: +53.50h (+10,700,000 VND) -&gt; BAT BUOC Design Doc 4-6 trang (tranh dap di lam lai)
- 4) "Luan van" 25 trang khong ai doc (qua tai thong tin)
  Cong viet+review: 41.50h | Ky vong sua loi KHONG doc: 90.00h | CO doc (gom cong viet): 119.50h
  Chenh lech rong: -29.50h (-5,900,000 VND) -&gt; BAY CHET: ton 40h viet nhung loi van lot len production

=== PHAN B: NGAN SACH DO DAI DOC (READING BUDGET) CHO REVIEWER ===
Gia dinh: Toc do doc ky thuat = 200 tu/phut | Ngan sach doc truoc hop = 25 phut (50% doc chu, 50% soi so do/comment)
=&gt; Tran than bai chinh (Core Body): &lt;= 2,500 tu (~5.6 trang A4, 450 tu/trang).
- Mini-Doc (1-2 trang)             |    800 tu | Can   8.0 phut -&gt; DOC HET TRONG 1 LAN
- Design Doc chuan (4-5 trang)     |  2,200 tu | Can  22.0 phut -&gt; DOC HET TRONG 1 LAN
- Design Doc nang (8 trang)        |  3,600 tu | Can  36.0 phut -&gt; HOI DAI - NEN DAY CHI TIET SANG PHU LUC
- Tai lieu "luan van" (25 trang)   | 11,250 tu | Can 112.5 phut -&gt; QUA TAI - REVIEWER SE LUOT HOAC BO QUA

=== PHAN C: CHI PHI TRUOT PHAM VI (SCOPE CREEP) KHI THIEU MUC NON-GOALS ===
Gia dinh: Ke hoach goc = 160h (2 dev x 2 tuan) | Phat sinh 3 yeu cau "tien tay lam luon" x 16h/yeu cau
- Khong co Non-Goals: tong 208h (+48h, tre tien do +30.0%, doi chi phi them 9,600,000 VND)
- Co muc Non-Goals da duoc stakeholder ky: giu dung 160h, day 3 yeu cau phu sang backlog Giai doan 2.</div>

<div class="callout warn"><p><strong>Reading the numbers honestly:</strong> The hourly rate (<code>200,000 VND/h</code>), rework probabilities (<code>15%–75%</code>), reading speed (<code>200 words/min</code>), and scope-creep hours (<code>16h/item</code>) are transparent modeling assumptions, not universal constants. Note also that VND totals are computed from exact unrounded hours (<code>-7.45h &times; 200,000 = -1,490,000 VND</code>; <code>+7.54h &times; 200,000 = +1,508,000 VND</code>). What matters is the structural curve they prove: (1) small 1–2 day changes lose time if wrapped in a full design doc (<code>-7.45h</code>), (2) a crisp 4–5 page doc on a stateful multi-week project pays back heavily (<code>+53.50h</code> in this model), and (3) a 25-page "thesis" is actually <em>worse than writing nothing</em> (<code>-29.50h</code>) because reviewers skim past the bug after facing 112+ minutes of dense prose.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — confusing "thorough" with "long".</strong> Junior engineers often copy-paste entire 400-line Prisma schemas, full TypeScript interfaces, and every HTTP error body straight into the middle of the design doc. Reviewers hit page 9 before seeing what problem is being solved, skim the rest, and click "LGTM" (Looks Good To Me) without spotting the broken rollback path on page 21. <strong>Fix:</strong> Keep the Core Body at or under <strong>2,500 words (~4–5.5 pages, enforced by linter gate G02)</strong> so every reviewer reads 100% of it in ~20–25 minutes; move exhaustive DDL, JSON examples, and benchmark logs into a clearly marked <strong>Appendix</strong> at the bottom.</p></div>

<h3>3. Context, Goals, and Non-Goals: locking the problem before touching the solution</h3>
<p>The fastest way to derail a design review is to open with a technology choice: <em>"We will introduce Kafka and split Booking into a microservice."</em> Instantly, reviewers argue about tools instead of the actual business and system constraint. Always lock the <strong>problem space</strong> first across three tightly coupled sections:</p>
<ul>
  <li><strong>Context &amp; Numbers (Bối cảnh kèm số liệu):</strong> What exists today, why changing it matters <em>now</em>, and what exact numbers bound the problem? Pull directly from <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Lesson 1.1</a> (DAU → average/peak QPS, 3-to-5-year storage) and <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a> (current infra budget). For EduHive, that means stating explicitly: 50 target universities, 12,000 bookings/day (peak ~2.1 bookings/s), ~49 GiB over 3 years, running on 1 VPS (6 GB RAM) + PostgreSQL + Redis + R2.</li>
  <li><strong>Goals (Mục tiêu đo được):</strong> Every goal must be falsifiable — after launch, you must be able to query a dashboard or database and prove whether it passed or failed. Tie each goal to an SLO or invariant (<a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Lesson 0.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>).</li>
  <li><strong>Non-Goals (Phi mục tiêu — lá chắn chống trượt phạm vi):</strong> This is the most underrated section in engineering. <strong>Non-Goals are NOT "things we forgot" or "obvious absurdities"</strong> (never write "Non-goal: build a mobile game"). Non-Goals are <strong>plausible, tempting adjacent requests</strong> that a PM, lecturer, or teammate <em>will</em> ask for halfway through Sprint 2 unless you explicitly negotiate them out on Day 1.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Section</th>
      <th>Weak draft (triggers endless debate)</th>
      <th>Strong design doc (locks alignment)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Context</strong></td>
      <td>"EduHive booking is kind of slow and sometimes overlaps during exam week."</td>
      <td>"EduHive handles 12,000 bookings/day (peak 2.1/s, ~49 GiB/3yr) on 1 VPS (6 GB RAM). Legacy string <code>slot_label</code> cannot block partial overlaps like <code>13:30–15:30</code> vs <code>14:00–16:00</code>."</td>
    </tr>
    <tr>
      <td><strong>Goals</strong></td>
      <td>"Make booking fast, scalable, and highly available."</td>
      <td>"<code>overlap_count = 0</code> under 50 req/s burst; <code>POST /api/v2/bookings</code> <code>p99 &le; 250 ms</code>; availability &ge; 99.9% (&le; 43.2 min/month); auto-refund p95 &le; 5 min with <code>ledger_drift = 0</code>; infra delta &le; +20 USD/month."</td>
    </tr>
    <tr>
      <td><strong>Non-Goals</strong></td>
      <td><em>(Missing — or "We will not build a chat app.")</em></td>
      <td>"No recurring weekly semester bookings (Phase 2); no splitting into a separate Booking microservice or adding Kafka; no payment-gateway migration; no multi-region active-active."</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real connection to <code>cuongthai.com</code> and student projects:</strong> In student capstone projects and solo products like <code>cuongthai.com</code>, unspoken requirements kill deadlines faster than hard bugs. When AI features were added to <code>cuongthai.com</code>, putting explicit guardrails in place — background AI jobs <strong>OFF by default</strong>, hard daily money caps, and a soft cap cutting background work first — acted as operational Non-Goals: "we will NOT let an unconfigured env var wake up every morning and burn API budget." Write those boundaries into the design doc before writing code.</div>

<p>Below is an excerpt of the real, linter-passing EduHive Design Doc stored in <code>chay/sysd-12-1-design-doc/docs/mau-3-eduhive-dat-chuan.md</code> — notice how compact and scannable every section is (1,017 words total, readable in ~10 minutes):</p>

<pre><code class="language-text"># Design Doc: EduHive Booking v2 — Anti-overlap &amp; Equipment Deposit
- Author: Khanh (Backend) | Status: In Review | Target Approval: 2026-12-20

## TL;DR
Upgrade EduHive room &amp; AIoT equipment booking to structured [start_ts, end_ts)
ranges with PostgreSQL overlap constraints and Mini-Saga deposits, keeping the
1 VPS (6 GB RAM) + PostgreSQL + Redis footprint, rolled out via 4-phase
Expand-Contract with zero-data-loss rollback.

## Goals
- Zero overlapping bookings (overlap_count = 0) under 50 req/s burst.
- POST /api/v2/bookings p99 &lt;= 250 ms; availability &gt;= 99.9% (&lt;= 43.2 min/mo).
- Auto-refund via Outbox &lt;= 5 min (p95) with ledger_drift = 0.
- Infrastructure cost increase &lt;= +20 USD/month at 50-university scale.

## Non-Goals
- No recurring weekly semester bookings (deferred to Phase 2).
- No separate Booking microservice or Kafka broker (see Alternatives).
- No payment-provider swap or auth/RBAC rewrite.
- No multi-region deployment (Vietnam traffic only).</code></pre>

<h3>4. Rejected Alternatives: proving you thought, not rubber-stamping your favorite tool</h3>
<p>When a senior engineer or principal architect opens your design doc, there is one section they scroll to almost immediately: <strong>Alternatives Considered (and why they were rejected)</strong>. Why? Because anyone can make their favorite design look reasonable in isolation. Real engineering is <strong>trade-off analysis</strong> — proving that you seriously evaluated at least two other viable paths, measured what each one wins and loses, and documented the exact scale or condition where you would <em>switch</em> to a rejected option later.</p>
<p>Use this 5-check honesty filter to make sure your Alternatives section earns instant respect instead of eye-rolls:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Always include "Do Nothing / Enhance Current System"</div><div class="lz-nsub">Before proposing a new database or service, price out fixing the current architecture (e.g., adding one PostgreSQL constraint or index on your existing VPS). Often the simplest option wins.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">No strawman options</div><div class="lz-nsub">Never pad the table with an obviously silly option ("Store bookings in a CSV file") just to make your chosen option look brilliant. Every rejected option must be something a smart engineer might genuinely suggest.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">State what the rejected option is BETTER at</div><div class="lz-nsub">If your chosen design has zero weaknesses and every rejected option has zero strengths, reviewers know you are hiding downsides. Admit honestly what you are giving up.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Compare on concrete axes with numbers</div><div class="lz-nsub">Score options on: monthly infra cost, engineering/ops complexity for your actual team size, correctness invariants, p99 latency, and blast radius.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Write the "Reversibility Trigger" ("When would we change our mind?")</div><div class="lz-nsub">Example (illustrative trigger): "Keep Booking inside the monolith on 1 PostgreSQL instance; revisit splitting only if sustained writes on <code>lab_bookings</code> exceed ~500 write/s or &ge; 3 independent teams deploy daily."</div></div></div>
</div>

<p>Look at how cleanly this works for <strong>EduHive Booking v2</strong> (building directly on the PostgreSQL exclusion constraint from <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a> and the Mini-Saga from <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>). <em>Note:</em> the latency targets, extra cloud costs, and write-rate triggers in the table below are <strong>illustrative design assumptions</strong> for the 50-university scenario — in a real review, replace them with k6 staging benchmarks and current cloud pricing (see <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Lesson 1.3</a>):</p>

<table>
  <thead>
    <tr>
      <th>Option</th>
      <th>Monthly cost &amp; Ops load (illustrative estimate)</th>
      <th>Correctness &amp; Latency (illustrative assumption)</th>
      <th>Decision &amp; Reversibility Trigger</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Option A (Chosen):</strong> PostgreSQL <code>EXCLUDE USING gist</code> + Mini-Saga in existing Monolith</td>
      <td><code>+0 USD/month</code> (existing VPS + Postgres), 1 repo, 1 deploy pipeline</td>
      <td><code>0</code> overlaps guaranteed by ACID DB; illustrative target p99 ~40–80 ms at 50 req/s (verify via k6 on staging)</td>
      <td><strong>CHOSEN:</strong> fits 50 universities easily; simplest rollback. <em>Illustrative trigger:</em> revisit if writes exceed ~500 write/s on one table or &ge; 3 teams block each other&#39;s deploys.</td>
    </tr>
    <tr>
      <td><strong>Option B (Rejected):</strong> Redis distributed lock (<code>SET NX</code> / Redlock) without DB constraint</td>
      <td><code>+0 USD/month</code> (existing Redis)</td>
      <td>Faster in-memory check, <em>but</em> lock loss on Redis failover or GC pause past TTL still allows double-booking</td>
      <td><strong>REJECTED:</strong> Redis is great for rate limiting/caching, never as the sole source of truth for money or room exclusivity.</td>
    </tr>
    <tr>
      <td><strong>Option C (Rejected):</strong> Dedicated Booking Microservice + Kafka Choreography</td>
      <td>Illustrative estimate <code>~+120 USD/month</code> (extra compute node + small managed broker; price against current cloud rates in Lesson 1.3); adds separate CI/CD, distributed tracing, broker monitoring, and on-call load for a 2–3 person team</td>
      <td>Strong team decoupling at huge scale, <em>but</em> higher network hops and hard-to-trace stuck sagas</td>
      <td><strong>REJECTED:</strong> severe over-engineering for 2.1 peak bookings/s (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a> covers monolith vs. microservices in depth).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — writing a "post-hoc rubber stamp" after you already built the feature.</strong> Many teams treat the design doc as an annoying form to fill out <em>after</em> coding is 80% finished. Because the author is emotionally attached to their code, they omit real alternatives and hide failure modes. Reviewers sense it immediately — either they rubber-stamp it blindly (letting bugs ship) or force a painful rewrite right before release. <strong>Fix:</strong> Share the 2–4 page draft <em>before</em> opening the first migration PR, and run an automated self-check first.</p></div>

<p>To catch missing mandatory sections before wasting reviewers&#39; time, we built a 10-gate Markdown Design Doc Linter in <code>chay/sysd-12-1-design-doc/02-design-doc-linter-va-cham-diem.mjs</code>. It grades three EduHive drafts stored in <code>chay/sysd-12-1-design-doc/docs/</code>: (1) a vague essay (<code>mau-1-van-xuoi-mo-ho.md</code>), (2) a mid-level "solution-first" draft with no rejected alternatives and a same-release <code>DROP COLUMN</code> (<code>mau-2-khong-co-phuong-an-loai.md</code>), and (3) the EduHive Booking v2 draft (<code>mau-3-eduhive-dat-chuan.md</code>), which keeps <code>DROP COLUMN</code> strictly inside its separate Phase 4 Contract release.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-1-design-doc/02-design-doc-linter-va-cham-diem.mjs</span>
<span class="tok-comment">// Gate G06: at least 2 rejected alternatives with trade-off reasoning (15 pts)</span>
{
  id: &#39;G06&#39;,
  name: &#39;Co &gt;= 2 phuong an da LOAI va neu ly do/danh doi&#39;,
  weight: 15,
  pass:
    Boolean(alternatives) &amp;&amp;
    (alternatives.match(/option&#92;s+[a-z]|phuong an&#92;s+&#92;d/gi)?.length ?? 0) &gt;= 3 &amp;&amp;
    /(loai|reject|khong chon)/i.test(alternatives),
},
<span class="tok-comment">// Gate G08: forbid DROP/RENAME in Expand/Canary, allow inside a clearly separated Phase 4 Contract release</span>
{
  id: &#39;G08&#39;,
  name: &#39;An toan tuong thich nguoc (cam DROP/RENAME o buoc Expand/Canary; cho phep o Contract tach dot)&#39;,
  weight: 10,
  pass: unsafeDdl.length === 0 &amp;&amp; /(expand-?contract|tuong thich nguoc|dual-?write)/i.test(md),
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== KIEM DINH CAU TRUC DESIGN DOC (10 CHOT SO BO / 100 DIEM) ===

Tai lieu: mau-1-van-xuoi-mo-ho.md (109 tu) -&gt; DIEM: 0/100 [TU CHOI - CHUA DAT CHUAN]
  [FAIL] G01 (10d) Co TL;DR ngan gon (&lt;= 100 tu) — Thieu muc ## TL;DR
  [FAIL] G02 ( 5d) Nam trong ngan sach doc (&lt;= 2500 tu) — Tong 109 tu (nguong 180..2500)
  [FAIL] G03 (10d) Boi canh co con so (QPS/tai/dung luong/chi phi) — Thieu muc ## Context
  [FAIL] G04 (10d) Muc tieu (Goals) do duoc bang con so/SLO — So dong Goals = 0
  [FAIL] G05 (10d) Phi muc tieu (Non-Goals) ro rang (&gt;= 3 y) — So dong Non-Goals = 0
  [FAIL] G06 (15d) Co &gt;= 2 phuong an da LOAI va neu ly do/danh doi — So phuong an neu trong ## Alternatives = 0
  [FAIL] G07 (10d) Phan tich Failure Modes / Blast Radius — Kiem tu khoa diem hong &amp; pham vi anh huong (can nguoi review kiem chieu sau)
  [FAIL] G08 (10d) An toan tuong thich nguoc (cam DROP/RENAME o buoc Expand/Canary; cho phep o Contract tach dot) — PHAT HIEN DROP/RENAME ngoai muc Contract tach dot (se pha rollback o Expand/Canary)!
  [FAIL] G09 (10d) Ke hoach Rollout theo nac (Canary %) + Nguong dung dinh luong — Kiem buoc tang luu luong va nguong Abort dinh luong
  [FAIL] G10 (10d) Ke hoach Rollback cu the + Buoc kiem chung (khong chi "git revert") — Kiem quy trinh chuyen luu luong ve ban cu + buoc kiem chung

Tai lieu: mau-2-khong-co-phuong-an-loai.md (221 tu) -&gt; DIEM: 45/100 [TU CHOI - CHUA DAT CHUAN]
  [PASS] G01 (10d) Co TL;DR ngan gon (&lt;= 100 tu) — TL;DR = 28 tu
  [PASS] G02 ( 5d) Nam trong ngan sach doc (&lt;= 2500 tu) — Tong 221 tu (nguong 180..2500)
  [PASS] G03 (10d) Boi canh co con so (QPS/tai/dung luong/chi phi) — Kiem so lieu dinh luong trong ## Context
  [PASS] G04 (10d) Muc tieu (Goals) do duoc bang con so/SLO — So dong Goals = 3
  [PASS] G05 (10d) Phi muc tieu (Non-Goals) ro rang (&gt;= 3 y) — So dong Non-Goals = 3
  [FAIL] G06 (15d) Co &gt;= 2 phuong an da LOAI va neu ly do/danh doi — So phuong an neu trong ## Alternatives = 0
  [FAIL] G07 (10d) Phan tich Failure Modes / Blast Radius — Kiem tu khoa diem hong &amp; pham vi anh huong (can nguoi review kiem chieu sau)
  [FAIL] G08 (10d) An toan tuong thich nguoc (cam DROP/RENAME o buoc Expand/Canary; cho phep o Contract tach dot) — PHAT HIEN DROP/RENAME ngoai muc Contract tach dot (se pha rollback o Expand/Canary)!
  [FAIL] G09 (10d) Ke hoach Rollout theo nac (Canary %) + Nguong dung dinh luong — Kiem buoc tang luu luong va nguong Abort dinh luong
  [FAIL] G10 (10d) Ke hoach Rollback cu the + Buoc kiem chung (khong chi "git revert") — Kiem quy trinh chuyen luu luong ve ban cu + buoc kiem chung

Tai lieu: mau-3-eduhive-dat-chuan.md (1017 tu) -&gt; DIEM: 100/100 [SAN SANG REVIEW]
  [PASS] G01 (10d) Co TL;DR ngan gon (&lt;= 100 tu) — TL;DR = 62 tu
  [PASS] G02 ( 5d) Nam trong ngan sach doc (&lt;= 2500 tu) — Tong 1017 tu (nguong 180..2500)
  [PASS] G03 (10d) Boi canh co con so (QPS/tai/dung luong/chi phi) — Kiem so lieu dinh luong trong ## Context
  [PASS] G04 (10d) Muc tieu (Goals) do duoc bang con so/SLO — So dong Goals = 4
  [PASS] G05 (10d) Phi muc tieu (Non-Goals) ro rang (&gt;= 3 y) — So dong Non-Goals = 4
  [PASS] G06 (15d) Co &gt;= 2 phuong an da LOAI va neu ly do/danh doi — So phuong an neu trong ## Alternatives = 3
  [PASS] G07 (10d) Phan tich Failure Modes / Blast Radius — Kiem tu khoa diem hong &amp; pham vi anh huong (can nguoi review kiem chieu sau)
  [PASS] G08 (10d) An toan tuong thich nguoc (cam DROP/RENAME o buoc Expand/Canary; cho phep o Contract tach dot) — Khong co DROP/RENAME trong Expand/Canary; co chien luoc Expand-Contract
  [PASS] G09 (10d) Ke hoach Rollout theo nac (Canary %) + Nguong dung dinh luong — Kiem buoc tang luu luong va nguong Abort dinh luong
  [PASS] G10 (10d) Ke hoach Rollback cu the + Buoc kiem chung (khong chi "git revert") — Kiem quy trinh chuyen luu luong ve ban cu + buoc kiem chung

Luu y: Linter chi do cau truc &amp; tu khoa de loc nhap so bo; dat 100/100 KHONG chung minh thiet ke tot.</div>

<p>Look closely at <code>mau-2</code> (<code>45/100</code>): it already looks "pretty clean" to an untrained eye — it has a TL;DR, numbers, Goals, and Non-Goals! Yet the linter catches five structural gaps: zero rejected alternatives (<code>G06</code>), no failure-mode section (<code>G07</code>), a destructive <code>DROP COLUMN</code> sitting inside the same-release migration rather than a separate Contract phase (<code>G08</code>), no canary/abort thresholds (<code>G09</code>), and a hand-wavy rollback sentence (<code>G10</code>). <strong>Keep the linter&#39;s limit firmly in mind:</strong> it only scans structure and keywords (for example, <code>G07</code> passes as soon as a keyword like "failure mode" appears), so scoring <code>100/100</code> does <em>not</em> prove a design doc is technically sound — it only stops incomplete drafts from wasting three senior engineers&#39; review hour.</p>

<h3>5. Rollout &amp; Rollback Plan: why "git revert" fails at 2 AM — proven on SQLite</h3>
<p>If there is one section in junior design docs that is almost always pure fiction, it is the last two lines: <em>"Rollback plan: if anything goes wrong, run <code>git revert</code> and redeploy the previous Docker image."</em> That sentence works ONLY for stateless code changes that do not touch database schema, cache serialization formats, or external message schemas. The moment your change alters a database column, <strong>code rollback is impossible unless the schema stays backward-compatible with version N-1</strong>.</p>
<p>Real-world production outages prove how brutal rollout details are:</p>
<ul>
  <li><strong>Slack&#39;s 22/02/2022 ("2-22-22") outage</strong> (official postmortem by Laura Nolan, Glen D. Sanford, Jamie Scheinblum, and Chris Sullivan, Slack Engineering, 26/04/2022): a percentage-based rollout of the Consul agent (25% step) caused Memcached nodes to temporarily deregister and re-register; the cache control plane (Mcrib) replaced them with cold standby nodes and flushed caches when nodes returned — the postmortem&#39;s root causes were Mcrib&#39;s cache flushing and the system&#39;s heavy dependency on high cache hit rates, which unleashed Group Direct Message scatter queries onto Vitess/MySQL, while the 25% step amplified the blast radius. Operations recovered by <strong>pausing the Consul rollout</strong> and <strong>throttling client boot traffic</strong> at the API tier. The design-doc lesson: explicitly map <strong>blast radius and cold-cache dependencies</strong>, write a <strong>Pause + Throttle Abort Playbook</strong> before rollout, and recognize that smaller rollout steps limit damage when an unexpected cache-flush bug strikes.</li>
  <li><strong><code>cuongthai.com</code>&#39;s real deploy incidents:</strong> On <strong>03/07/2026</strong>, competing auto-deploys left the database schema lagging behind the new backend image, causing HTTP 500 on the feed. On <strong>18/08/2026</strong>, building the backend with the wrong Dockerfile (Alpine/musl with a glibc Prisma engine) passed build, push, and container swap — then crashed in a restart loop, causing a <strong>~7-minute API 502 outage</strong> ("a green build does not mean a runnable image"). On <strong>02/07/2026</strong>, a partial build shipped without <code>/api/v1/gifs</code> (404), which directly led to adding a post-deploy smoke-test gate.</li>
</ul>

<p>Think back to our restaurant kitchen analogy from Section 1: to pull back a failed renovation in under 60 seconds without closing dinner service, you keep the old stove running behind a temporary partition until the new line proves itself. In backend systems, every stateful design doc structures its Rollout Plan around the <strong>4-Phase Expand-Contract Gate</strong> (we cover large cross-database dual-write/backfill orchestration in <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>; here we lock the exact 4 phases inside the design doc):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 · Expand</span><span class="lz-t">Additive schema only</span><span class="lz-d">Add new nullable columns/tables (<code>start_ts</code>, <code>end_ts</code>). Never <code>DROP</code>, rename, or tighten old columns. App <code>v1</code> keeps running untouched.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 · Canary</span><span class="lz-t">Dual-write &amp; step up</span><span class="lz-d">Deploy <code>v2</code> (dual-writing both old <code>slot_label</code> and new <code>start_ts/end_ts</code>) at small steps (e.g., 1%–5%–10% → 50% → 100%) pinned to an exact commit SHA.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 · Abort &amp; Rollback</span><span class="lz-t">Canary gate + 0% flip</span><span class="lz-d">Watch <strong>canary-slice 5xx</strong> (after a minimum sample size), <code>p99</code>, and invariants. Breach ⇒ flip canary <code>→ 0%</code> (100% <code>v1</code>) in &lt; 1 min and verify via smoke test.</span></div>
<div class="lz-step"><span class="lz-k">Phase 4 · Backfill, Enforce &amp; Contract</span><span class="lz-t">Batched backfill + separate drop</span><span class="lz-d">After fixed <code>v2.1</code> reaches 100% and <code>v1</code> stops writing: backfill <code>start_ts/end_ts</code> from <code>slot_label</code>, verify 0 overlaps, add <code>EXCLUDE USING gist</code>, switch reads to <code>start_ts/end_ts</code>, soak &ge; 7 days, then drop <code>slot_label</code> in a <em>separate</em> release.</span></div>
</div>

<p>Notice a critical PostgreSQL detail that weak design docs miss: EduHive v2&#39;s real goal is the anti-overlap constraint <code>EXCLUDE USING gist</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>), yet <strong>PostgreSQL does NOT support <code>NOT VALID</code> or <code>CONCURRENTLY</code> on exclusion constraints</strong>: adding one fails immediately if any pre-existing overlapping rows remain in the table, and <code>ALTER TABLE ... ADD CONSTRAINT ... EXCLUDE</code> holds an <strong><code>ACCESS EXCLUSIVE</code> lock for the entire GiST index build (blocking both reads and writes)</strong> — so run it in a low-traffic window on a small-enough table or during a maintenance window. Also remember that <code>lock_timeout</code> only caps how long the statement waits to <em>acquire</em> the lock, not how long the index build itself holds the lock. Likewise, <code>ADD CONSTRAINT ... NOT VALID</code>, <code>SET NOT NULL</code>, and <code>DROP COLUMN</code> each still require a brief <code>ACCESS EXCLUSIVE</code> lock (only <code>VALIDATE CONSTRAINT</code> runs under <code>SHARE UPDATE EXCLUSIVE</code>), so every DDL step must set <code>lock_timeout</code> with retry-with-backoff so it never queues behind a long-running query and stalls the table:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Release 1 (Phase 1: EXPAND — 100% backward-compatible with App v1)</span>
SET lock_timeout = &#39;3s&#39;; <span class="tok-comment">-- Abort &amp; retry with backoff if a long query blocks the brief ACCESS EXCLUSIVE lock</span>
ALTER TABLE lab_bookings
  ADD COLUMN IF NOT EXISTS start_ts TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS end_ts   TIMESTAMPTZ;
<span class="tok-comment">-- Keep slot_label intact! App v1 still reads/writes slot_label; App v2 dual-writes both.</span>

<span class="tok-comment">-- Release 2 (Phase 4a: AFTER v2.1 is at 100% and ZERO v1 instances remain writing):</span>
<span class="tok-comment">-- 1) Backfill start_ts/end_ts in throttled batches by parsing slot_label.</span>
<span class="tok-comment">-- 2) Audit &amp; resolve any pre-existing overlapping rows (otherwise EXCLUDE fails).</span>
<span class="tok-comment">-- 3) Install btree_gist and add EXCLUDE USING gist (no NOT VALID / no CONCURRENTLY;</span>
<span class="tok-comment">--    holds ACCESS EXCLUSIVE for the entire GiST index build, blocking BOTH reads &amp; writes</span>
<span class="tok-comment">--    -&gt; run in a low-traffic window on a small-enough table or in a maintenance window):</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;
SET lock_timeout = &#39;3s&#39;; <span class="tok-comment">-- Caps lock-wait time only, NOT the GiST index build duration</span>
ALTER TABLE lab_bookings
  ADD CONSTRAINT no_room_overlap
  EXCLUDE USING gist (room_code WITH =, tstzrange(start_ts, end_ts, &#39;[)&#39;) WITH &amp;&amp;);
<span class="tok-comment">-- 4) Now switch App v2 to read exclusively from start_ts/end_ts (stop reading slot_label).</span>

<span class="tok-comment">-- Release 3 (Phase 4b: CONTRACT — SEPARATE release after &gt;= 7 days soak &amp; 0 reads on slot_label)</span>
SET lock_timeout = &#39;3s&#39;; <span class="tok-comment">-- Brief ACCESS EXCLUSIVE lock (metadata-only, no table scan)</span>
ALTER TABLE lab_bookings
  ADD CONSTRAINT chk_booking_ts_not_null CHECK (start_ts IS NOT NULL AND end_ts IS NOT NULL) NOT VALID;
<span class="tok-comment">-- VALIDATE uses SHARE UPDATE EXCLUSIVE (scans table while allowing concurrent reads &amp; writes):</span>
ALTER TABLE lab_bookings VALIDATE CONSTRAINT chk_booking_ts_not_null;
<span class="tok-comment">-- PostgreSQL 12+: SET NOT NULL reuses the validated CHECK without a second table scan:</span>
SET lock_timeout = &#39;3s&#39;;
ALTER TABLE lab_bookings
  ALTER COLUMN start_ts SET NOT NULL,
  ALTER COLUMN end_ts   SET NOT NULL;
ALTER TABLE lab_bookings DROP CONSTRAINT chk_booking_ts_not_null;
<span class="tok-comment">-- Finally drop legacy column (brief ACCESS EXCLUSIVE lock under lock_timeout + retry):</span>
ALTER TABLE lab_bookings DROP COLUMN slot_label;</code></pre>

<p>Now let us <strong>prove the 4-phase rollout &amp; rollback live on <code>node:sqlite</code></strong> in <code>chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</code> (the PostgreSQL DDL above is illustrative since this authoring machine has no PostgreSQL daemon; the exact destructive-vs-Expand-Contract behavior runs for real on SQLite below). Experiment A runs the classic "fake rollback" (dropping <code>slot_label</code> in the same release and attempting to roll back to App <code>v1</code>). Experiment B runs our Design-Doc-grade 4-phase rollout with deterministic canary traffic (<code>10%</code>), an injected <code>v2</code> bug (<code>25%</code> error rate on canary traffic), a <strong>canary-slice Abort Gate</strong> (<code>v2Err / v2Total &gt; 1.0%</code> guarded by <code>MIN_CANARY_SAMPLES = 12</code> so one isolated error in 4 requests does not false-alarm), instant rollback to <code>0%</code>, and batched backfill parsed directly from <code>slot_label</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</span>
<span class="tok-comment">// Experiment B: Phase 2-3 Canary-slice Abort Gate with minimum sample floor (every 40 requests)</span>
<span class="tok-comment">// (GATE_MODE=global is kept as a counter-example in Practice Step 2)</span>
if (i &gt;= 40 &amp;&amp; i % 40 === 0) {
  const v2Total = v2Ok + v2Err;
  const canaryErrPct = v2Total &gt; 0 ? (v2Err / v2Total) * 100 : 0;
  if (GATE_MODE === &#39;canary&#39;) {
    if (v2Total &lt; MIN_CANARY_SAMPLES) { skippedSmallSample++; continue; }
    if (canaryErrPct &gt; ABORT_ERR_PCT) {
      abortedAtReq = i;
      break; <span class="tok-comment">// Shift traffic 10% -&gt; 0% (100% v1) immediately</span>
    }
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, <code>node:sqlite</code>):</p>
<div class="out">=== THI NGHIEM A: ROLLBACK "GIA" (MIGRATION PHA TUONG THICH TRONG 1 DOT DEPLOY) ===
1) Trang thai ban dau (App v1): 2 don trong bang lab_bookings.
2) Da chay migration pha vo tuong thich: DROP COLUMN slot_label.
3) Ops rollback ve App v1:
   - App v1 doc danh sach -&gt; THAT BAI: no such column: slot_label
   - App v1 tao don moi   -&gt; THAT BAI: table lab_bookings has no column named slot_label
=&gt; KET QUA THI NGHIEM A: Rollback code ve v1 THAT BAI 100% — phai chiu downtime de phuc hoi DB (PITR/backup, rui ro mat du lieu sau moc phuc hoi) hoac va khan cap roll-forward!

=== THI NGHIEM B: ROLLOUT &amp; ROLLBACK DAT CHUAN DESIGN DOC (4 PHA EXPAND-CONTRACT) ===
Tham so: Gate = canary | Canary = 10% | Ti le bug v2 = 25% | Nguong Abort 5xx &gt; 1% | Mau canary toi thieu = 12 | Tong luu luong thu = 200 req
Pha 1 (Expand): Da them start_ts, end_ts (nullable), giu nguyen slot_label. App v1 doc/ghi binh thuong.
Pha 2-3 (Canary 10% &amp; Cong Abort): Bo qua 2 cua so mau nho (&lt; 12 req canary). Tai req #120 (v2_total=12) -&gt; 5xx rieng canary = 25.00% (3/12) &gt; 1.00% [5xx toan cuc = 2.50%] =&gt; KICH HOAT ABORT!
Pha 3 (Rollback ve 0% canary / 100% v1): Da xu ly v1_ok=108, v2_ok=9, v2_5xx=3.
  Smoke-test sau rollback: App v1 doc duoc 120/120 don (2 don goc + 108 v1 + 9 v2 dual-write + 1 don smoke-test BK-AFTER-RB), 0 loi doc/ghi.
Pha 4 (Sau khi v2.1 dat 100% va KHONG con v1 ghi): Backfill 111 dong cu qua 5 lo (parse tu slot_label) -&gt; remaining_null=0, overlap_pairs=0 -&gt; san sang them EXCLUDE USING gist va len lich dot Contract rieng xoa slot_label.
TAT CA BAT BIEN ROLLOUT &amp; ROLLBACK KHOP 100%: true</div>

<p>Read Experiment A and Experiment B side by side. In Experiment A, the moment Ops rolled back to App <code>v1</code>, <strong>both reads and writes crashed with <code>no such column: slot_label</code></strong> — killing fast code rollback and forcing an expensive, high-risk P1 recovery (downtime for PITR/WAL replay or backup restore with data-loss risk after the recovery point, or an emergency roll-forward patch to <code>ADD COLUMN slot_label</code> and regenerate it from <code>start_ts/end_ts</code> if <code>v2</code> preserved the data). In Experiment B, the Abort Gate skipped 2 small-sample windows (<code>&lt; 12</code> canary requests), fired cleanly at request #120 when canary-slice 5xx hit <code>3/12 = 25.00% &gt; 1.00%</code>, flipped traffic to <code>0%</code> canary, and App <code>v1</code> immediately read <strong><code>120/120</code> bookings (<code>2</code> initial seed rows + <code>108</code> written by <code>v1</code> + <code>9</code> dual-written by <code>v2</code> + <code>1</code> post-rollback smoke-test row <code>BK-AFTER-RB</code>)</strong> with zero lost data and zero downtime. In Phase 4, notice two real-world rules our demo also enforces: backfill parses <code>slot_label</code> in small batches (5 batches with <code>batchSize = 25</code>: 4 full batches + 1 final batch of 11 rows = 111 rows, avoiding long locks and WAL spikes in production), and <code>remaining_null = 0</code> is only trustworthy <em>after</em> all <code>v1</code> instances have stopped writing (otherwise <code>v1</code> keeps inserting new rows with <code>NULL</code> timestamps).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting that rollback ALSO breaks on cache/queue payloads, not just SQL columns.</strong> Even if you keep PostgreSQL backward-compatible, changing a Redis JSON shape (for example, renaming <code>user.role</code> to <code>user.roles[]</code> under the same cache key) or changing a BullMQ job payload format breaks App <code>v1</code> the moment you roll back while <code>v2</code>&#39;s data is still sitting in Redis. <strong>Fix:</strong> Version your cache keys (<code>booking:v2:&lt;id&gt;</code>) and make queue consumers tolerate both <code>v1</code> and <code>v2</code> payload versions during the transition window.</p></div>

<h3>6. Security blind spots, bad-faith docs, and 5 "What if…?" operational tests</h3>
<p>A design doc is also your cheapest <strong>security and failure-mode shield</strong>. Look at three adversarial or bad-faith failure vectors that routinely slip past weak docs:</p>
<ul>
  <li><strong>Vector 1 — Missing Threat / Abuse Surface in the Design Doc:</strong> If your doc describes only the happy path for a feature flag, canary header, or admin rollback route, an attacker can exploit an unauthenticated <code>X-Canary: true</code> header to bypass rate limits, force traffic onto an unhardened beta path, or trigger expensive unindexed queries. <strong>Defense:</strong> Every design doc that exposes new endpoints or flags must include a 5-line <em>Security &amp; Abuse Check</em> (authN/authZ boundary, rate limit, input caps, and banning client-controlled routing headers unless signed/internal).</li>
  <li><strong>Vector 2 — Resume-Driven Strawman Manipulation:</strong> An engineer who wants Kubernetes + Kafka on their CV writes biased alternatives that exaggerate monolith pain and hide the added operational tax (extra CI/CD pipelines, distributed tracing, broker monitoring, and on-call burden). Six months later, a 2-person team drowns in pager alerts. <strong>Defense:</strong> Require explicit monthly cost estimates, concrete ops responsibilities for your real team size, and a "Do Nothing / Enhance Current System" baseline in every Alternatives table.</li>
  <li><strong>Vector 3 — Leaking Production Secrets or Topology in Shared Docs:</strong> Developers frequently paste raw <code>.env</code> snippets, live R2 keys, internal VPS IPs, or real student emails into Notion/Google Docs or external AI tools when drafting a design doc. <strong>Defense:</strong> Use placeholders only (<code>&lt;R2_BUCKET&gt;</code>, <code>&lt;VPS_INTERNAL_IP&gt;</code>) and keep production secrets strictly inside secret managers.</li>
</ul>

<p>Before submitting any design doc for review, stress-test it against five concrete <strong>"What if…?"</strong> questions drawn straight from production operations:</p>
<ul>
  <li><strong>What if your deploy script pushes live <code>HEAD</code> instead of the exact reviewed commit?</strong> Then commits that nobody has reviewed or deployed go out with it. <strong>Design-doc rule:</strong> State in the Rollout Plan that builds and deploys pin an immutable commit SHA (and image digest), never a floating <code>latest</code> tag or moving branch tip.</li>
  <li><strong>What if the new Docker image builds green, pushes green, and still crashes on boot?</strong> Exactly what happened on <strong>18/08/2026</strong> on <code>cuongthai.com</code> (Alpine/musl vs. Prisma glibc → 7-minute 502). <strong>Design-doc rule:</strong> Require a pre-push container boot check and a post-deploy smoke test hitting core GET routes (blocking 404/500 before declaring rollout healthy).</li>
  <li><strong>What if a developer runs tests from their laptop using production keys while implementing the doc?</strong> Test files land in the live bucket and real emails go out to fake addresses. Many teams learn this the hard way. <strong>Design-doc rule:</strong> Include an <em>Environment Isolation</em> line requiring sandboxed storage and email stubs for non-production runs.</li>
  <li><strong>What if the canary percentage is too small to hit a global abort threshold — or too large to contain blast radius?</strong> Look at the math: if canary is <code>20%</code> and <code>v2</code> has a <code>5%</code> bug rate, global 5xx is <code>20% &times; 5% = 1.00%</code>, which silently passes a <code>&gt; 1.0%</code> <em>global</em> threshold! Conversely, in Slack&#39;s 02/2022 outage, a 25% rollout step amplified the blast radius once Mcrib flushed caches and exposed the system&#39;s cold-cache fragility. <strong>Design-doc rule:</strong> Track abort thresholds on <strong>canary-slice 5xx</strong> with a minimum sample size (not only global 5xx) AND start stateful rollouts at small steps (1%–5%–10%) to cap blast radius.</li>
  <li><strong>What if requirements change halfway through implementation after the doc was approved?</strong> Never silently diverge from the approved doc. Add a dated <strong>"Decision Delta"</strong> note at the top of the doc, re-notify the stakeholders whose boundary changed (schema, SLO, or cost), and keep the final shipped reality traceable.</li>
</ul>

<h3>7. How companies actually do this</h3>
<p>When you start an internship at an outsourcing company or join a product startup, you will notice two different documentation cultures — and knowing how to bridge both is a massive career advantage:</p>
<ul>
  <li><strong>Product companies:</strong> Many engineering-driven product teams write concise 2–6 page <strong>Design Docs / RFCs</strong> (in Google Docs, Notion, or a Git repo under <code>docs/rfcs/</code>) before major backend changes. Amazon is publicly known for its narrative <strong>6-pager</strong> culture for proposals. Meanwhile, Google&#39;s public <em>Site Reliability Engineering</em> book (<a href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">Embracing Risk</a> and <a href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">Release Engineering</a>) defines SLOs, error budgets, and repeatable release engineering practices that teams routinely borrow as quantitative inputs for their design doc&#39;s Goals and Rollout Plan.</li>
  <li><strong>Outsourcing &amp; enterprise IT (e.g., Japanese/US client projects):</strong> Formal deliverables are often <strong>BD/DD (Basic Design / Detailed Design)</strong> spreadsheets or Word templates signed off by the client (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Software Teamwork 9.3</a>). Those files specify every screen field and SQL column, <em>but often omit trade-offs and rollback safety</em>. Bringing a crisp 1-page internal mini-design-doc (Context, Alternatives, Expand-Contract Rollout/Rollback) to your tech lead <em>before</em> filling out a 40-tab DD Excel sheet saves your whole team from painful late-stage rework.</li>
</ul>

<p>In real Node.js (Express/TypeScript) or Spring Boot services, your Rollout &amp; Rollback Plan translates directly into two small, concrete pieces of code: (1) a deterministic canary/feature-flag router (so switching <code>CANARY_PCT=0</code> rolls back traffic in seconds without redeploying) and (2) a post-deploy smoke-test script (illustrative production snippet below — not executed here because it requires a live nginx/VPS environment; the exact same canary routing and abort invariant ran in Demo 3 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Express/TypeScript canary router + post-deploy smoke gate (not executed here; see Demo 3)</span>
import crypto from &#39;node:crypto&#39;;

export function routeToBookingV2(
  userId: string,
  releaseKey: string,
  canaryPct: number
): boolean {
  if (canaryPct &lt;= 0) return false;   <span class="tok-comment">// Instant kill-switch rollback (0% -&gt; 100% v1)</span>
  if (canaryPct &gt;= 100) return true;
  <span class="tok-comment">// Use readUInt32BE(0) % 100 (avoids 1-byte % 100 bias where buckets 0..55 hit 3/256 vs 2/256 -&gt; ~11.7% for "10%")</span>
  <span class="tok-comment">// Salt with releaseKey so each release picks a different user cohort instead of hitting the same 10% every time</span>
  const digest = crypto.createHash(&#39;sha256&#39;).update(releaseKey + &#39;:&#39; + userId).digest();
  const bucket = digest.readUInt32BE(0) % 100;
  return bucket &lt; canaryPct;
}
<span class="tok-comment">// In Spring Boot: @ConfigurationProperties alone binds only at startup; hot toggling canaryPct -&gt; 0</span>
<span class="tok-comment">// without restarting the JVM requires @RefreshScope + Spring Cloud Actuator /refresh, or a feature-flag</span>
<span class="tok-comment">// SDK such as Unleash / LaunchDarkly that polls or streams updates.</span>
<span class="tok-comment">// Post-deploy smoke test (inspired by cuongthai.com 02/07/2026 &amp; 18/08/2026):</span>
<span class="tok-comment">//   curl -fsS http://127.0.0.1:3000/api/v1/health &amp;&amp; curl -fsS http://127.0.0.1:3000/api/v2/bookings?limit=1</span></code></pre>

<p>Before any design doc gets final sign-off, attach a 4-item <strong>Pre-Flight Checklist</strong> directly at the bottom of the Rollout section:</p>
<ol>
  <li><strong>Pinned artifact:</strong> Deploy uses exact commit SHA + immutable Docker digest (no <code>:latest</code>).</li>
  <li><strong>Backward compatibility verified:</strong> Migration adds only nullable/defaulted columns or new tables; old image <code>v1</code> boots and passes smoke tests against the migrated staging database.</li>
  <li><strong>Abort dashboard live BEFORE 10% canary:</strong> Charts for canary-slice 5xx, p99 latency, and business invariants (<code>overlap_count</code>, <code>ledger_drift</code>) exist before flipping the switch.</li>
  <li><strong>Rollback command tested on staging:</strong> At least one engineer ran the exact rollback command (flag flip / upstream swap) and verified <code>v1</code> reads rows written by <code>v2</code>.</li>
</ol>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Why write a design doc before coding a 3-week backend feature instead of jumping straight into code and writing documentation afterwards?"</strong>
    <br><em>Sample answer:</em> Writing a 2–5 page design doc takes a few hours and exposes missing requirements, schema compatibility bugs, and scope creep while fixing them means editing text instead of rewriting migrations and APIs. It also aligns frontend, QA, and Ops on contracts and SLOs before anyone builds against wrong assumptions. For tiny 1–2 day tasks, though, a clean PR description is better — you match document weight to risk.
    <br><em>"Why" follow-up:</em> "Why is the Non-Goals section so important?" → Explain that Non-Goals prevent silent scope creep ("while you&#39;re in there…") by getting explicit stakeholder agreement upfront on what is deferred to Phase 2.
    <br><em>Common mistake:</em> Answering "Because management requires paperwork for ISO compliance" or claiming every bug fix needs a 10-page design doc.</li>
  <li><strong>1–2 years — "How do you write the Alternatives Considered section so senior reviewers take your recommendation seriously?"</strong>
    <br><em>Sample answer:</em> Always include a baseline ("enhance the existing monolith/DB") plus at least one serious alternative that a competent engineer would propose — never strawmen. Compare them quantitatively across monthly infra cost, team ops complexity, correctness invariants, latency, and blast radius. Explicitly state what each rejected option does <em>better</em> than your choice, and define the exact metric or team-size threshold that would trigger switching later.
    <br><em>"Why" follow-up:</em> "How is a Design Doc different from an ADR?" → A Design Doc is a forward-looking proposal covering a full project (context, API, schema, alternatives, rollout/rollback) before building; an ADR is a short immutable record of one specific architectural decision and its "why" for future maintainers (Lesson 12.2).
    <br><em>Common mistake:</em> Listing only one option or writing fake strawman alternatives with zero pros.</li>
  <li><strong>3+ years — "Your design doc says &#39;Rollback: redeploy the previous Docker image&#39;, and your PR drops an obsolete column <code>slot_label</code>. What happens if you roll back during a 10% canary?"</strong>
    <br><em>Sample answer:</em> Code rollback fails immediately and turns a partial canary bug into a full outage: the old <code>v1</code> container still queries <code>slot_label</code> and crashes with a missing-column error. Recovery becomes expensive and high-risk — either enduring downtime for PITR/WAL replay or backup restore (risking data loss after the recovery point) or shipping an emergency roll-forward patch to re-add <code>slot_label</code> and regenerate it from <code>start_ts/end_ts</code> if <code>v2</code> preserved the data. The fix is Expand-Contract: Phase 1 adds new nullable columns while keeping <code>slot_label</code>; Phase 2 deploys <code>v2</code> dual-writing both columns under a canary; Phase 3 watches canary-slice 5xx (with a minimum sample floor) for instant 0% rollback; Phase 4 backfills from <code>slot_label</code> after <code>v1</code> stops writing, adds <code>EXCLUDE USING gist</code>, soaks, and drops <code>slot_label</code> only in a separate release.
    <br><em>"Why" follow-up:</em> "What else besides SQL columns breaks backward compatibility on rollback?" → Shared Redis cache serialization formats, BullMQ/Kafka event schemas, and browser cookies/JWT claims.
    <br><em>Common mistake:</em> Assuming <code>prisma migrate</code> or a database snapshot makes instant rollback safe without backward-compatible code.</li>
  <li><strong>Senior / Staff — "A teammate sends a 25-page design doc two hours before a 30-minute review meeting. How do you handle it, and what makes a design-doc culture work across a 50-engineer org?"</strong>
    <br><em>Sample answer:</em> Reschedule the meeting rather than rubber-stamping an unread doc — ask the author to distill a 1-page TL;DR + Context/Non-Goals + Alternatives table + Rollout/Rollback plan into the core body (&le; 2,500 words) and move raw payloads/DDL to an appendix, shared 48 hours ahead for async comments. At org scale, lightweight templates, clear review triggers (e.g., changes spanning &gt; 1 week, stateful schemas, public APIs, or cross-team boundaries), and separating async fact-finding from synchronous disagreement resolution keep design docs high-signal instead of bureaucratic theater.
    <br><em>"Why" follow-up:</em> "How do you prevent a design doc from becoming stale the week after approval?" → Treat the design doc as a point-in-time proposal (stamp its status as Approved/Shipped with any Decision Deltas), and extract lasting architectural invariants into living ADRs and runbooks.
    <br><em>Common mistake:</em> Trying to force every approved design doc to be manually edited forever as system documentation — nobody maintains 200 historical design docs.</li>
</ol>

<h3>9. Run it step by step on your machine</h3>
<p>All three demos use only built-in Node.js modules (zero <code>npm install</code>, zero external network calls). On Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> works with no flags (if you are on Node 22.5–22.12, add <code>--experimental-sqlite</code> right after <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Calculate Design Doc ROI, Reviewer Reading Budget, and Scope Creep cost</span>
node chay/sysd-12-1-design-doc/01-uoc-luong-roi-design-doc.mjs

<span class="tok-comment"># 2. Run the 10-gate Design Doc Quality Linter on 3 EduHive drafts</span>
node chay/sysd-12-1-design-doc/02-design-doc-linter-va-cham-diem.mjs

<span class="tok-comment"># 3. Prove Fake Rollback vs. Expand-Contract Canary + Abort Rollback on real SQLite</span>
node chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</code></pre>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2 (ADRs from the system designer&#39;s seat)</a>, you will learn how to distill the lasting "why" decisions out of a design doc into crisp ADRs (using real decisions from <code>cuongthai.com</code>). Then <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lesson 12.5 (🧪 Lab Chapter 12 + 🛠 Project Milestone 12)</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Lesson 13.4 (Capstone Defense)</a> will put your own complete Design Doc + 3 ADRs through a full defense.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tighten the Reading Budget and increase Scope Creep:</strong> Run <code>DEV_RATE_VND=300000 READING_WPM=150 REVIEW_BUDGET_MIN=20 EXTRA_UNSTATED_ITEMS=5 node chay/sysd-12-1-design-doc/01-uoc-luong-roi-design-doc.mjs</code>. Note the new Core Body word cap (<code>1,500</code> words / ~3.3 pages), why a 2,200-word doc flips to <code>HOI DAI</code>, and how missing Non-Goals adds <code>+80h (+50.0% / 24,000,000 VND)</code> to a 2-week sprint.</li>
  <li><strong>Compare the "Global Gate" counter-example vs. the "Canary-Slice Gate" in Demo 3:</strong> Run two experiments back-to-back:
    <br>(a) <code>GATE_MODE=global CANARY_PCT=20 V2_BUG_RATE_PCT=5 ABORT_ERR_PCT=1.0 node chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</code>
    <br>(b) <code>GATE_MODE=canary CANARY_PCT=20 V2_BUG_RATE_PCT=5 ABORT_ERR_PCT=1.0 node chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</code>
    <br>Explain why counter-example (a) finishes all 200 requests WITHOUT aborting (global 5xx = <code>1.00% &lt;= 1.00%</code>) even though <code>v2</code> itself has a <code>5.00%</code> error rate — while the default canary-slice gate (b) catches it and aborts cleanly at req <code>#120</code>.</li>
  <li><strong>Fix <code>mau-2-khong-co-phuong-an-loai.md</code> (or write your own mini Design Doc):</strong> Copy <code>chay/sysd-12-1-design-doc/docs/mau-2-khong-co-phuong-an-loai.md</code> to a temporary file in <code>/tmp/my-labflow-doc.md</code>, add 2 real rejected alternatives, failure modes, Expand-Contract steps (moving <code>DROP COLUMN</code> out of Expand/same-release into a separate Phase 4 Contract release), canary steps, quantitative abort thresholds, and a concrete rollback + smoke-test step. Run <code>node chay/sysd-12-1-design-doc/02-design-doc-linter-va-cham-diem.mjs /tmp/my-labflow-doc.md</code> until it passes.</li>
  <li><strong>Audit one real feature on your own project (LabFlow or <code>cuongthai.com</code>):</strong> Write 4 concrete Non-Goals and 3 quantitative Abort Thresholds for the next feature you plan to ship, and check whether your current migration script keeps version <code>N-1</code> runnable on rollback.</li>
</ol>
<p><strong>Done when:</strong> Run (b) in Step 2 triggers <code>KICH HOAT ABORT!</code> at req <code>#120</code> with <code>5xx rieng canary = 4.17% (1/24)</code>, <code>122/122</code> bookings readable by <code>v1</code> (<code>2</code> seed + <code>96</code> v1 + <code>23</code> v2 dual-write + <code>1</code> smoke-test) and <code>TAT CA BAT BIEN ROLLOUT &amp; ROLLBACK KHOP 100%: true</code>, AND your edited Markdown doc in Step 3 scores <code>&gt;= 85/100 [SAN SANG REVIEW]</code> on the linter with <code>G06</code>, <code>G08</code>, <code>G09</code>, and <code>G10</code> all <code>PASS</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Design Doc / RFC</span><span class="v">A concise 2–6 page engineering proposal written before coding to align on problem numbers, Non-Goals, rejected alternatives, failure modes, and rollout/rollback.</span></div>
<div class="kv"><span class="k">Reading Budget</span><span class="v">The realistic word/time ceiling (&le; 2,500 core words, ~4–5.5 pages for a 25-minute pre-read, matching gate G02) that determines whether reviewers read deeply or skim past bugs.</span></div>
<div class="kv"><span class="k">Non-Goals</span><span class="v">Explicit, plausible adjacent features that a project intentionally declines to build right now in order to block scope creep and protect deadlines.</span></div>
<div class="kv"><span class="k">Strawman Alternative</span><span class="v">An artificially weak or absurd option inserted into an Alternatives table just to rubber-stamp the author&#39;s preferred tool instead of doing honest trade-off analysis.</span></div>
<div class="kv"><span class="k">Reversibility Trigger</span><span class="v">The explicit traffic, cost, or team-size threshold documented in a design doc that tells future engineers when to revisit a rejected alternative.</span></div>
<div class="kv"><span class="k">Expand-Contract Migration</span><span class="v">A multi-phase schema rollout (add new nullable columns → dual-write &amp; canary → backfill &amp; enforce constraints → drop old column in a separate release) that keeps rollback safe.</span></div>
<div class="kv"><span class="k">Abort Threshold</span><span class="v">A pre-agreed quantitative stop-the-line trigger (e.g., canary-slice 5xx &gt; 1% with minimum samples, p99 &gt; 300 ms, or invariant drift != 0) that halts rollout and triggers immediate rollback.</span></div>
<div class="kv"><span class="k">Blast Radius</span><span class="v">The maximum percentage of users, endpoints, or data affected if a rollout step or dependency fails.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Match document weight to risk: use a PR description for 1–2 day tasks, a 1–2 page mini-doc for 1–2 week features, and a &le; 2,500-word design doc (never a 25-page unread thesis) for multi-week stateful changes.</li>
  <li>Start with Context + concrete numbers (QPS, storage, cost), falsifiable Goals (SLOs/invariants), and explicit Non-Goals negotiated upfront to block scope creep.</li>
  <li>Earn reviewer trust in <strong>Rejected Alternatives</strong>: include a "enhance current system" baseline, compare &ge; 2 serious options with clearly labeled assumptions or measured numbers, admit your chosen option&#39;s downsides, and state when you would change your mind.</li>
  <li>Never write "Rollback: run <code>git revert</code>" for stateful changes — destructive schema changes (<code>DROP COLUMN</code>) in Expand/Canary make code rollback crash <code>v1</code> immediately, as proven on SQLite.</li>
  <li>Structure stateful rollouts with <strong>Expand → Dual-Write &amp; Canary → Canary-Slice Abort Gate &amp; Instant Rollback → Batched Backfill, <code>EXCLUDE</code> Enforcement &amp; Separate Contract Release</strong>, pinned to an exact commit SHA and backed by smoke tests.</li>
  <li>Keep your design doc as a point-in-time proposal, and extract lasting architectural decisions into short immutable ADRs (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 3: Embracing Risk</span><span class="lc-sub">Official chapter on SLOs and error budgets — quantitative reliability concepts that anchor a design doc&#39;s measurable Goals.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 8: Release Engineering</span><span class="lc-sub">Official chapter on repeatable, automated release engineering practices that inform safe rollout and rollback checklists.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library — Safe Deployments &amp; Rollback</span><span class="lc-sub">Official AWS engineering articles on automating safe, hands-off deployments, blast-radius containment, and rollback safety in production systems.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Practical standard (Context, Containers, Components, Code) for drawing crisp, unambiguous diagrams inside your design doc instead of vague boxes-and-arrows.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite &amp; node:fs)</span><span class="lc-sub">Official reference for the built-in modules powering the Design Doc Linter and live Expand-Contract SQLite rollback simulation in this lesson.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Tài liệu thiết kế, review và tiến hoá kiến trúc</span>
<h2>Viết design doc mà tech lead đọc hết trong 20 phút — và bản thân bạn lúc trực sự cố 2 giờ sáng vẫn tin được</h2>
<p class="lead">Suốt từ Chương 1 đến Chương 11, bạn đã biết cách ước lượng tải, chọn CSDL, chống đặt trùng và tính chi phí. Nhưng mọi thiết kế giỏi đều vô nghĩa nếu bạn không thuyết phục được một tech lead bận rộn, đồng đội kỹ tính và người vận hành duyệt nó <em>trước khi</em> bạn bỏ ra một tháng để code. Bài này hướng dẫn cách viết một <strong>design doc</strong> (tài liệu thiết kế kỹ thuật viết trước khi làm) gọn, có con số, có Bối cảnh sắc, Mục tiêu đo được, Phi mục tiêu khoá phạm vi, Phương án đã loại trung thực, và Kế hoạch triển khai — rollback theo Expand-Contract được kiểm chứng trực tiếp bằng công cụ linter Node.js và mô phỏng rollback trên SQLite thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Software Teamwork 5.3 — Tài liệu thiết kế và RFC</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging 10.3 — Feature flag, công tắc ngắt, canary và rollback</a>, <a href="/courses/fullstack-project/learn?lessonSlug=fp-11-3-smoke-rollback">Full-Stack Project 11.3 — Kiểm nhanh production và kế hoạch rollback</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>: khung RFC cơ bản, công tắc feature flag và cơ chế redeploy trong CI/CD. Bài này không lặp lại phần nền đó. Thay vào đó, ta đi sâu từ <strong>ghế người thiết kế hệ thống</strong>: bài toán ROI bằng con số (khi nào viết design doc có lãi, khi nào là lãng phí), dùng Phi mục tiêu chặn trượt phạm vi, chấm điểm phương án đã loại bằng chi phí/SLO thật, tự động hoá bộ kiểm định 10 chốt chất lượng design doc, và chứng minh trên SQLite vì sao kế hoạch rollback sẽ sập nếu thiếu tương thích ngược Expand-Contract.</p></div>

<div class="callout warn"><p><strong>Ranh giới với các bài kế tiếp:</strong> Đừng nhầm <strong>Design Doc</strong> (đề xuất viết <em>trước</em> khi làm một thay đổi dài nhiều tuần) với <strong>ADR</strong> (Architecture Decision Record — bản ghi ngắn, bất biến lưu lại "vì sao" của một quyết định kiến trúc, học ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>). Phần nói thật về tách monolith sang microservices nằm ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a>; còn cách điều phối buổi review thiết kế và di chuyển dữ liệu lớn nhiều pha (dual-write → backfill → chuyển đọc) nằm ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>. Các phương pháp tài liệu kiến trúc bài bản hơn (văn hoá review RFC, mẫu Nygard, arc42) sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Software Architecture 2.5</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Software Architecture 2.3</a> (khoá đang hoàn thiện).</p></div>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế.</em></p>

<h3>1. Vì sao phần lớn design doc chết không ai đọc — và cấu trúc 6 tầng người ta đọc hết</h3>
<p>Hãy tưởng tượng bạn cần sửa lại khu bếp của một nhà hàng đang đông khách <em>ngay trong lúc quán vẫn mở bán buổi tối</em>. Sẽ không có đầu bếp hay chủ quán nào đủ kiên nhẫn đọc một bài văn 35 trang tả từng viên gạch ốp tường. Ngược lại, chủ quán cũng không bao giờ gật đầu với một tin nhắn 2 dòng: "Tin em đi, sáng mai em đập bức tường chính ra làm lại." Thứ mà chủ quán, bếp trưởng và kỹ sư kết cấu thật sự đọc hết trong 15 phút là một <strong>bản thiết kế gọn 3–5 trang</strong> trả lời thẳng ba câu: (1) chỗ nào đang nghẽn bếp ngay lúc này và khu nào ta <em>không</em> đụng vào, (2) đã cân nhắc 3 phương án bố trí nào và vì sao loại 2 phương án kia kèm chi phí, và (3) thi công từng chặng ra sao để không phải đóng cửa quán — cộng thêm cách dựng lại vách ngăn tạm nếu lỡ vỡ đường ống nước.</p>
<p>Một <strong>design doc</strong> (tài liệu thiết kế hệ thống) ngoài công ty đóng đúng vai trò đó. Mục đích của nó <em>không phải</em> khoe chữ, càng không phải viết báo cáo đối phó sau khi code đã merge xong. Mục đích duy nhất của nó là <strong>lôi hết các hiểu nhầm tốn tiền ra ánh sáng khi sửa thiết kế chỉ tốn 10 phút xoá vài dòng chữ, thay vì tốn 3 tuần đập đi viết lại migration CSDL</strong>.</p>

<div class="callout ok"><p><strong>Từ điển nhanh (gắn với ví dụ sửa bếp nhà hàng) — đọc 5 khái niệm này trước khi xem các sơ đồ bên dưới:</strong></p>
<ul>
  <li><strong>Canary (triển khai thăm dò):</strong> mở thử bếp mới cho 1 bàn (5–10% khách) để kiểm chất lượng món trước khi chuyển cả quán.</li>
  <li><strong>Expand-Contract &amp; Dual-write (Mở rộng–Thu gọn &amp; Ghi kép):</strong> dựng quầy bếp mới bên cạnh quầy cũ và ghi đơn vào cả hai sổ; chỉ dỡ quầy cũ ở <em>đợt sau</em> khi quầy mới chạy êm.</li>
  <li><strong>Rollback (lùi phiên bản):</strong> kéo rèm đóng quầy mới và phục vụ lại 100% bằng quầy cũ trong dưới 1 phút nếu phát sinh sự cố.</li>
  <li><strong>Backfill (điền bù dữ liệu cũ) &amp; Smoke-test (kiểm nhanh sau deploy):</strong> chép các đơn cũ sang sổ mới theo từng lô nhỏ; nếm thử món chính ngay lúc mở bếp để bắt lỗi rõ rệt.</li>
  <li><strong>p99 &amp; Blast radius (độ trễ đuôi p99 &amp; vùng ảnh hưởng):</strong> thời gian chờ của 1% bàn chậm nhất (p99); số bàn tối đa bị ảnh hưởng nếu một khu bếp gặp sự cố (blast radius).</li>
</ul></div>

<p>Trước khi đi vào từng mục, hãy phân biệt rạch ròi 4 loại tài liệu kỹ thuật bạn sẽ gặp giữa đồ án trường, công ty outsourcing và công ty làm sản phẩm (product):</p>

<table>
  <thead>
    <tr>
      <th>Loại tài liệu</th>
      <th>Viết lúc nào?</th>
      <th>Ai đọc chính?</th>
      <th>Độ dài &amp; nhiệm vụ cốt lõi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Design Doc / RFC</strong> (bài này)</td>
      <td><em>Trước khi</em> code một thay đổi hệ thống 1–6 tuần</td>
      <td>Tech lead, đồng đội backend, QA, Ops</td>
      <td>2–6 trang (+ phụ lục). Chốt bài toán, số liệu, phương án đã loại, điểm hỏng và kế hoạch rollout/rollback.</td>
    </tr>
    <tr>
      <td><strong>ADR</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>)</td>
      <td>Khi chốt xong một quyết định kiến trúc dài hạn</td>
      <td>Người bảo trì sau 6–24 tháng</td>
      <td>0,5–1 trang, bất biến. Lưu lại đúng một quyết định, bối cảnh và hệ quả (vd: vì sao <code>cuongthai.com</code> build ảnh Docker ở máy build riêng).</td>
    </tr>
    <tr>
      <td><strong>Tài liệu BD / DD</strong> (Basic / Detailed Design)</td>
      <td>Ký chốt đặc tả với khách hàng ở công ty outsourcing</td>
      <td>BA khách hàng, đội dev, QC test</td>
      <td>File Excel/Word mô tả chi tiết từng màn hình, từng cột bảng, từng quy tắc kiểm dữ liệu (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Software Teamwork 9.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Mô tả PR</strong> (Pull Request Description)</td>
      <td>Khi đã code xong, chuẩn bị merge</td>
      <td>Người review code</td>
      <td>10–30 dòng. Giải thích <em>diff này sửa gì</em> và đã test ra sao — quá muộn để tranh luận kiến trúc.</td>
    </tr>
  </tbody>
</table>

<p>Một design doc mà kỹ sư bận rộn thật sự đọc từ đầu tới cuối luôn đi theo <strong>cấu trúc kim tự tháp ngược 6 tầng</strong> — thông tin quyết định nằm ngay trên đầu, còn DDL dài hay mẫu JSON đẩy xuống phụ lục:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Tiêu đề &amp; TL;DR</span><span class="lz-v">Tác giả, trạng thái duyệt, hạn chốt, các bên liên quan và đoạn tóm tắt 3–5 câu (&le; 100 từ) nêu rõ thay đổi gì, vì sao làm lúc này và đánh đổi lớn nhất.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Bối cảnh &amp; Con số</span><span class="lz-v">Nỗi đau của hệ hiện tại kèm số liệu cụ thể: tải (QPS trung bình/đỉnh), dung lượng lưu trữ, độ trễ p99 hiện tại, sự cố đã xảy ra và chi phí hạ tầng/tháng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Mục tiêu &amp; Phi mục tiêu</span><span class="lz-v">Các SLO/bất biến đo được (<code>overlap_count = 0</code>, <code>p99 &le; 250 ms</code>) đi cặp với danh sách rõ ràng những thứ dự án cố tình KHÔNG làm đợt này.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Thiết kế &amp; Điểm hỏng</span><span class="lz-v">Sơ đồ kiến trúc kiểu C4, hợp đồng API, thay đổi schema, luồng dữ liệu, kèm bảng Điểm hỏng (Failure Modes) + Vùng ảnh hưởng (Blast Radius) khi Redis/cổng/VPS chết.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 · Phương án đã loại</span><span class="lz-v">Ít nhất 2 phương án thay thế nghiêm túc được so theo chi phí, tính đúng đắn, độ trễ và công vận hành — kèm ngưỡng cụ thể để sau này đổi ý.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 6 · Rollout, Rollback &amp; Phụ lục</span><span class="lz-v">Các pha schema Expand-Contract, nấc canary theo %, Ngưỡng dừng khẩn cấp (Abort Threshold) định lượng, quy trình rollback không cần restore DB và smoke-test. Chi tiết DDL dài đưa xuống Phụ lục.</span></div>
</div>

<p><strong>Tầng 4 ngoài đời trông như thế nào — bảng mẫu Điểm hỏng (Failure Modes) &amp; Vùng ảnh hưởng (Blast Radius) cho EduHive Booking v2:</strong> Đừng chỉ viết chung chung "hệ thống sẽ xử lý lỗi". Hãy chỉ rõ cái gì hỏng, ai bị tác động, phát hiện ra sao và giảm thiểu thế nào:</p>

<table>
  <thead>
    <tr>
      <th>Điểm hỏng (Failure Mode)</th>
      <th>Triệu chứng</th>
      <th>Vùng ảnh hưởng (Blast Radius)</th>
      <th>Cách phát hiện</th>
      <th>Cách giảm thiểu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Redis chết / mất kết nối</strong></td>
      <td>Lời gọi rate-limit và cache bị timeout</td>
      <td>Độ trễ API tăng nếu không cắt nhanh; tính đúng đắn chống đặt trùng <em>không ảnh hưởng</em> (ràng buộc nằm ở PostgreSQL)</td>
      <td>Health-check Redis + cảnh báo <code>redis_errors_total</code> (&gt; 1% trong 1 phút)</td>
      <td>Đặt timeout ngắn 100 ms; giảm cấp fail-open về rate-limit theo IP trên nginx; bỏ qua đọc cache</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL primary failover</strong></td>
      <td>Truy vấn ghi báo rớt kết nối hoặc chỉ đọc trong 10–30 giây</td>
      <td>100% lượt đặt phòng / đặt cọc mới trong cửa sổ failover; các trang đọc từ cache vẫn sống</td>
      <td>Đột biến lỗi connection pool + cảnh báo 5xx trên <code>POST /api/v2/bookings</code></td>
      <td>Trả 503 kèm <code>Retry-After</code>; client tự thử lại an toàn nhờ <code>Idempotency-Key</code></td>
    </tr>
    <tr>
      <td><strong>Worker outbox kẹt / dừng</strong></td>
      <td>Đặt phòng vẫn thành công nhưng hoàn cọc và email xác nhận ngừng gửi</td>
      <td>Chỉ ảnh hưởng hàng đợi hoàn cọc &amp; thông báo; lịch giữ phòng đã xác nhận không bị mất</td>
      <td>Cảnh báo khi bản ghi <code>outbox_events</code> chưa xử lý lâu nhất &gt; 5 phút</td>
      <td>Tự khởi động lại worker; xả tồn đọng có giới hạn đồng thời với handler luỹ đẳng</td>
    </tr>
    <tr>
      <td><strong>VPS đầy đĩa (Docker cache / WAL / log)</strong></td>
      <td>PostgreSQL từ chối ghi (<code>ENOSPC</code>); container không khởi động lại được</td>
      <td>Toàn bộ ứng dụng trên VPS đơn (100% lượt ghi &amp; đăng nhập)</td>
      <td>Cảnh báo dung lượng đĩa ở 75% (cảnh báo) và 85% (báo động trực)</td>
      <td>Build ảnh Docker ngoài VPS (như <code>cuongthai.com</code>), xoay vòng log, dọn ảnh cũ, cảnh báo trước 85%</td>
    </tr>
  </tbody>
</table>

<p>Hai tiểu mục ngắn đi kèm Tầng 4 và Tầng 6 cũng tiết kiệm hàng giờ hỏi đáp khi review: <strong>Giám sát &amp; Cảnh báo (Monitoring &amp; Alerts)</strong> (liệt kê sẵn biểu đồ và ngưỡng báo động bắt buộc bật <em>trước</em> ngày ra mắt: 5xx nhánh canary, độ trễ p99, <code>overlap_count</code>, độ trễ outbox và % đĩa VPS) và <strong>Câu hỏi mở (Open Questions)</strong> (3–5 gạch đầu dòng ghi rõ điểm đánh đổi chưa chốt kèm người phụ trách và hạn chốt để reviewer biết chính xác cần góp ý chỗ nào).</p>

<p>Một design doc tốt đi theo vòng đời ngắn, có hạn chót rõ ràng thay vì nằm phủ bụi trong thư mục Google Drive:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Nháp</span><span class="lz-t">Con số trước</span><span class="lz-d">Chạy script ước lượng tải và chi phí trước khi viết chữ. Giữ thân bài chính &le; 2.500 từ (~5,5 trang A4) để reviewer đọc hết trong một lần ngồi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Tự kiểm</span><span class="lz-t">Soi 10 chốt</span><span class="lz-d">Tự kiểm Phi mục tiêu, &ge; 2 phương án loại, tương thích ngược và ngưỡng dừng khẩn cấp trước khi xin thời gian của người khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Đọc trước</span><span class="lz-t">Góp ý bất đồng bộ</span><span class="lz-d">Gửi trước buổi review ít nhất 48 giờ. Reviewer bình luận trực tiếp trên tài liệu để buổi họp chỉ tập trung chốt các điểm bất đồng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Chốt &amp; ADR</span><span class="lz-t">Khoá phương án</span><span class="lz-d">Đóng dấu Approved, tách các quyết định dài hạn sang ADR (Bài 12.2) và gắn link tài liệu vào epic/PR triển khai.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Đối chiếu</span><span class="lz-t">Khớp lúc deploy</span><span class="lz-d">Lúc triển khai thật, kiểm đúng smoke-test, ngưỡng dừng và diễn tập rollback như tài liệu đã cam kết.</span></div>
</div>

<h3>2. Con số trước: ROI viết Design Doc, ngân sách đọc và cái giá khi thiếu Non-Goals</h3>
<p>Có phải ticket Jira nào cũng cần viết design doc 5 trang không? <strong>Không.</strong> Viết tài liệu 5 trang cho một đầu việc sửa 1 ngày là quan liêu thuần tuý và khiến cả đội ghét tài liệu. Ngược lại, bỏ qua design doc cho một thay đổi có trạng thái kéo dài 4 tuần (như nâng cấp đặt phòng + đặt cọc của EduHive) gần như chắc chắn dẫn tới cảnh giữa sprint phải đập schema làm lại.</p>
<p>Hãy đặt con số lên bàn trước. Trong <code>chay/sysd-12-1-design-doc/01-uoc-luong-roi-design-doc.mjs</code>, ta mô hình hoá ba chiều với giả định công khai (bạn ghi đè được bằng biến môi trường): (A) số giờ công kỹ sư kỳ vọng lãi hay lỗ ở 4 quy mô công việc (gồm cả cái bẫy "luận văn 25 trang không ai đọc"), (B) <strong>Ngân sách độ dài đọc (Reading Budget)</strong> mà một senior bận rộn chịu bỏ ra trong 25 phút đọc trước buổi họp, và (C) <strong>Chi phí trượt phạm vi (Scope Creep)</strong> khi thiếu mục <code>Non-Goals</code> đã được các bên ký chốt.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sysd-12-1-design-doc/01-uoc-luong-roi-design-doc.mjs</span>
<span class="tok-comment">// Phần A: so giờ công sửa lỗi kỳ vọng khi KHÔNG doc vs (viết + review + sửa lỗi còn lại) khi CÓ doc</span>
const docHours = s.writeDocH + s.reviewPerPersonH * REVIEWER_COUNT;
const expectedNoDocH = s.reworkProbNoDoc * s.reworkHoursIfHit;
const expectedWithDocH = docHours + s.reworkProbWithDoc * s.reworkHoursIfHit;
const netSavedH = expectedNoDocH - expectedWithDocH;

<span class="tok-comment">// Phần B: Trần từ thân bài chính (50% đọc chữ, 50% soi sơ đồ và để lại comment -&gt; khớp trần 2.500 từ G02)</span>
const activeReadRatio = 0.5;
const maxWordsCore = Math.floor(REVIEW_BUDGET_MIN * activeReadRatio * READING_WPM);</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — toàn bộ đầu vào là giả định ước lượng back-of-the-envelope công khai, bạn có thể đổi bằng biến môi trường):</p>
<div class="out">=== PHAN A: ROI VIET DESIGN DOC THEO QUY MO THAY DOI (GIA DINH CONG KHAI) ===
Gia dinh: Gio cong ky su = 200,000 VND/h | So reviewer = 3 nguoi (VND tinh tu gio chinh xac)

- 1) Sua nho (1-2 ngay: them 1 cot/fix bug nho)
  Cong viet+review: 8.25h | Ky vong sua loi KHONG doc: 1.20h | CO doc (gom cong viet): 8.65h
  Chenh lech rong: -7.45h (-1,490,000 VND) -&gt; KHONG can Design Doc -&gt; chi can mo ta PR ro rang
- 2) Tinh nang vua (1-2 tuan: smoke-test / nhac lich EduHive)
  Cong viet+review: 4.50h | Ky vong sua loi KHONG doc: 15.40h | CO doc (gom cong viet): 7.86h
  Chenh lech rong: +7.54h (+1,508,000 VND) -&gt; Mini Design Doc 1-2 trang (lai gio cong ro ret)
- 3) Thay doi he thong lon (4-6 tuan: EduHive Booking v2 + dat coc)
  Cong viet+review: 18.50h | Ky vong sua loi KHONG doc: 90.00h | CO doc (gom cong viet): 36.50h
  Chenh lech rong: +53.50h (+10,700,000 VND) -&gt; BAT BUOC Design Doc 4-6 trang (tranh dap di lam lai)
- 4) "Luan van" 25 trang khong ai doc (qua tai thong tin)
  Cong viet+review: 41.50h | Ky vong sua loi KHONG doc: 90.00h | CO doc (gom cong viet): 119.50h
  Chenh lech rong: -29.50h (-5,900,000 VND) -&gt; BAY CHET: ton 40h viet nhung loi van lot len production

=== PHAN B: NGAN SACH DO DAI DOC (READING BUDGET) CHO REVIEWER ===
Gia dinh: Toc do doc ky thuat = 200 tu/phut | Ngan sach doc truoc hop = 25 phut (50% doc chu, 50% soi so do/comment)
=&gt; Tran than bai chinh (Core Body): &lt;= 2,500 tu (~5.6 trang A4, 450 tu/trang).
- Mini-Doc (1-2 trang)             |    800 tu | Can   8.0 phut -&gt; DOC HET TRONG 1 LAN
- Design Doc chuan (4-5 trang)     |  2,200 tu | Can  22.0 phut -&gt; DOC HET TRONG 1 LAN
- Design Doc nang (8 trang)        |  3,600 tu | Can  36.0 phut -&gt; HOI DAI - NEN DAY CHI TIET SANG PHU LUC
- Tai lieu "luan van" (25 trang)   | 11,250 tu | Can 112.5 phut -&gt; QUA TAI - REVIEWER SE LUOT HOAC BO QUA

=== PHAN C: CHI PHI TRUOT PHAM VI (SCOPE CREEP) KHI THIEU MUC NON-GOALS ===
Gia dinh: Ke hoach goc = 160h (2 dev x 2 tuan) | Phat sinh 3 yeu cau "tien tay lam luon" x 16h/yeu cau
- Khong co Non-Goals: tong 208h (+48h, tre tien do +30.0%, doi chi phi them 9,600,000 VND)
- Co muc Non-Goals da duoc stakeholder ky: giu dung 160h, day 3 yeu cau phu sang backlog Giai doan 2.</div>

<div class="callout warn"><p><strong>Đọc số liệu một cách trung thực:</strong> Mức giờ công (<code>200.000 VND/h</code>), xác suất phải sửa lại (<code>15%–75%</code>), tốc độ đọc kỹ thuật (<code>200 từ/phút</code>) và công phát sinh (<code>16h/yêu cầu</code>) là các giả định ước lượng minh bạch, không phải hằng số cố định của mọi công ty. Lưu ý số tiền VND được tính từ giờ công chính xác chưa làm tròn (<code>-7,45h &times; 200.000 = -1.490.000 VND</code>; <code>+7,54h &times; 200.000 = +1.508.000 VND</code>). Điều quan trọng là đường cong đánh đổi mà mô hình phơi bày: (1) việc nhỏ 1–2 ngày mà viết full design doc là lỗ thời gian (<code>-7,45h</code>), (2) dự án có trạng thái kéo dài nhiều tuần viết gọn 4–5 trang lại lãi rất đậm (<code>+53,50h</code> trong mô hình này), và (3) tài liệu "luận văn" 25 trang còn <em>tệ hơn không viết</em> (<code>-29,50h</code>) vì reviewer nhìn 112+ phút đọc sẽ lướt bỏ qua đúng chỗ chết người.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm "đầy đủ" với "dài dòng".</strong> Sinh viên và junior rất hay dán nguyên 400 dòng file Prisma schema, toàn bộ interface TypeScript và từng mẫu JSON lỗi vào ngay giữa thân bài. Reviewer đọc tới trang 9 vẫn chưa thấy bài toán đang giải quyết cái gì, bèn lướt nhanh và bấm "LGTM" (Looks Good To Me — trông ổn đấy) mà bỏ lọt luôn lỗi rollback nằm ở trang 21. <strong>Cách tránh:</strong> Khoá chặt thân bài chính ở mức <strong>&le; 2.500 từ (~4–5,5 trang, khớp đúng chốt G02 của linter)</strong> để mọi reviewer đọc trọn 100% trong ~20–25 phút; đẩy toàn bộ DDL chi tiết, ví dụ payload và log đo tải xuống mục <strong>Phụ lục (Appendix)</strong> ở cuối.</p></div>

<h3>3. Bối cảnh, Mục tiêu và Phi mục tiêu: khoá chặt bài toán trước khi chạm vào giải pháp</h3>
<p>Cách nhanh nhất làm hỏng một buổi review thiết kế là mở miệng bằng tên công nghệ: <em>"Em đề xuất dựng thêm Kafka và tách module Booking sang microservice."</em> Ngay lập tức cả phòng sẽ cãi nhau về công cụ thay vì bàn bài toán thật. Hãy luôn khoá chặt <strong>không gian bài toán</strong> trước qua ba mục dính chặt với nhau:</p>
<ul>
  <li><strong>Bối cảnh &amp; Con số (Context &amp; Numbers):</strong> Hệ thống hiện tại đang chạy ra sao, vì sao <em>lúc này</em> phải sửa, và những con số nào đóng khung bài toán? Kéo thẳng số từ <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">Bài 1.1</a> (DAU → QPS trung bình/đỉnh, dung lượng 3–5 năm) và <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a> (ngân sách hạ tầng hiện tại). Với EduHive, đó là: quy mô mục tiêu 50 trường, 12.000 lượt đặt/ngày (đỉnh ~2,1 booking/s), ~49 GiB sau 3 năm, đang chạy trên 1 VPS (6 GB RAM) + PostgreSQL + Redis + R2.</li>
  <li><strong>Mục tiêu (Goals — phải đo được):</strong> Mọi dòng mục tiêu đều phải kiểm chứng đúng/sai được sau ngày ra mắt bằng truy vấn CSDL hoặc đồ thị giám sát. Gắn từng dòng với một SLO hoặc bất biến (<a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">Bài 0.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>).</li>
  <li><strong>Phi mục tiêu (Non-Goals — lá chắn chặn trượt phạm vi):</strong> Đây là mục bị đánh giá thấp nhất nhưng cứu deadline nhiều nhất. <strong>Phi mục tiêu KHÔNG phải "những thứ ngớ ngẩn hiển nhiên"</strong> (đừng viết "Phi mục tiêu: làm game mobile"). Phi mục tiêu là <strong>những yêu cầu lân cận nghe rất hợp lý</strong> mà PM, giảng viên hoặc đồng đội <em>chắc chắn sẽ hỏi chen vào</em> giữa Sprint 2 nếu bạn không chốt rõ ngay từ Ngày 1 rằng đợt này chưa làm.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Mục</th>
      <th>Bản nháp yếu (gây tranh cãi vô tận)</th>
      <th>Design doc đạt chuẩn (khoá thẳng đồng thuận)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bối cảnh</strong></td>
      <td>"Hệ đặt phòng EduHive hơi chậm và mùa thi hay bị trùng lịch."</td>
      <td>"EduHive phục vụ 12.000 lượt đặt/ngày (đỉnh 2,1/s, ~49 GiB/3 năm) trên 1 VPS (6 GB RAM). Cột chuỗi <code>slot_label</code> cũ không chặn được trùng lệch giờ <code>13:30–15:30</code> với <code>14:00–16:00</code>."</td>
    </tr>
    <tr>
      <td><strong>Mục tiêu</strong></td>
      <td>"Làm đặt phòng nhanh, dễ mở rộng và sẵn sàng cao."</td>
      <td>"<code>overlap_count = 0</code> dưới đỉnh 50 req/s; <code>POST /api/v2/bookings</code> <code>p99 &le; 250 ms</code>; sẵn sàng &ge; 99,9% (&le; 43,2 phút/tháng); hoàn cọc tự động p95 &le; 5 phút với <code>ledger_drift = 0</code>; chi phí tăng &le; +20 USD/tháng."</td>
    </tr>
    <tr>
      <td><strong>Phi mục tiêu</strong></td>
      <td><em>(Bỏ trống — hoặc viết "Không viết tính năng chat.")</em></td>
      <td>"Không làm đặt lặp hàng tuần cả học kỳ (Giai đoạn 2); không tách microservice Booking hay thêm Kafka; không đổi cổng thanh toán; không triển khai multi-region."</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><strong>Liên hệ <code>cuongthai.com</code> và đồ án sinh viên:</strong> Trong đồ án sinh viên lẫn dự án tự vận hành như <code>cuongthai.com</code>, những yêu cầu không nói rõ mới là thứ phá lịch nhanh hơn cả bug khó. Khi gắn tính năng AI lên <code>cuongthai.com</code>, việc đặt ranh giới cứng — việc AI chạy nền <strong>mặc định TẮT</strong>, trần tiền theo ngày hai mức (mức mềm cắt việc nền trước, mức cứng cắt hết) — chính là Phi mục tiêu vận hành: "ta KHÔNG cho phép một biến môi trường bị quên tự đánh thức mỗi sáng và đốt tiền API." Hãy viết các đường ranh đó thành chữ trong design doc trước khi code.</div>

<p>Dưới đây là trích đoạn từ bản Design Doc EduHive đạt chuẩn <code>100/100</code> đặt trong <code>chay/sysd-12-1-design-doc/docs/mau-3-eduhive-dat-chuan.md</code> — để ý cách mỗi mục đều ngắn, rạch ròi và có số (tổng cộng 1.017 từ, đọc kỹ hết trong khoảng 10 phút):</p>

<pre><code class="language-text"># Design Doc: EduHive Booking v2 — Chong dat trung &amp; Dat coc thiet bi
- Tac gia: Khanh (Backend) | Trang thai: In Review | Muc tieu duyet: 2026-12-20

## TL;DR
Nang cap luong dat phong va muon thiet bi AIoT cua EduHive len khung gio
[start_ts, end_ts) kem rang buoc chong trung PostgreSQL va dat coc Mini-Saga,
giu nguyen 1 VPS (6 GB RAM) + PostgreSQL + Redis, trien khai 4 pha
Expand-Contract co rollback khong mat du lieu.

## Goals
- Giu 0 ca dat trung khung gio (overlap_count = 0) duoi tai 50 req/s.
- POST /api/v2/bookings p99 &lt;= 250 ms; availability &gt;= 99.9% (&lt;= 43.2 phut/thang).
- Hoan coc tu dong qua Outbox &lt;= 5 phut (p95) voi ledger_drift = 0.
- Khong tang chi phi ha tang qua +20 USD/thang o quy mo 50 truong.

## Non-Goals
- Khong ho tro dat lap lai hang tuan cho ca hoc ky (day sang Phase 2).
- Khong tach dich vu Booking ra microservice rieng hay them Kafka (xem Alternatives).
- Khong doi cong thanh toan hoac viet lai dang nhap/phan quyen.
- Khong di chuyen sang multi-region (chi phuc vu khu vuc Viet Nam).</code></pre>

<h3>4. Phương án đã loại và vì sao: chứng minh bạn đã cân nhắc, không ép đồng đội đóng dấu</h3>
<p>Khi một senior hoặc principal engineer mở design doc của bạn, có một mục họ kéo thẳng xuống đọc gần như đầu tiên: <strong>Phương án đã cân nhắc và vì sao loại (Alternatives Considered)</strong>. Tại sao? Bởi đứng một mình thì phương án nào nghe cũng có lý. Thiết kế hệ thống thực chất là <strong>phân tích đánh đổi (trade-off analysis)</strong> — chứng minh bạn đã đặt ít nhất hai con đường nghiêm túc khác lên bàn cân, tính ra cái được và cái mất của từng phương án, và chốt luôn điều kiện cụ thể để sau này <em>đổi ý</em> nếu tải tăng.</p>
<p>Dùng bộ lọc trung thực 5 bước dưới đây để mục Phương án đã loại tạo uy tín ngay lập tức thay vì bị reviewer nhíu mày:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Luôn có phương án mốc "Không thêm mới / Nâng cấp hệ hiện tại"</div><div class="lz-nsub">Trước khi đề xuất thêm CSDL hay dịch vụ mới, hãy tính giá việc sửa ngay trên hạ tầng đang có (vd thêm một ràng buộc hoặc chỉ mục PostgreSQL trên VPS hiện tại). Rất nhiều lần cách đơn giản nhất lại thắng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cấm phương án "bù nhìn" (Strawman)</div><div class="lz-nsub">Đừng nhét một phương án ngớ ngẩn ("Lưu lịch đặt phòng vào file CSV") chỉ để làm nền tôn phương án bạn thích. Mọi phương án bị loại đều phải là lựa chọn mà một kỹ sư giỏi khác có thể thật sự đề xuất.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nói thẳng phương án bị loại GIỎI HƠN ở điểm nào</div><div class="lz-nsub">Nếu phương án bạn chọn toàn ưu điểm còn các phương án loại toàn nhược điểm, reviewer biết ngay bạn đang giấu rủi ro. Hãy thừa nhận thẳng cái giá bạn chấp nhận trả.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">So trên các trục định lượng có số liệu</div><div class="lz-nsub">Chấm theo: chi phí hạ tầng/tháng, công vận hành theo đúng quy mô đội của bạn, bất biến tính đúng đắn, độ trễ p99 và vùng ảnh hưởng khi hỏng (blast radius).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ghi rõ "Ngưỡng đổi ý" (Reversibility Trigger)</div><div class="lz-nsub">Ví dụ (ngưỡng giả định minh hoạ): "Giữ Booking trong monolith trên 1 PostgreSQL; chỉ xem xét tách khi tải ghi bền vững vượt ~500 write/s trên cùng bảng hoặc có &ge; 3 đội độc lập cùng deploy mỗi ngày."</div></div></div>
</div>

<p>Nhìn cách bảng đánh đổi này làm rõ quyết định cho <strong>EduHive Booking v2</strong> (kế thừa trực tiếp ràng buộc <code>EXCLUDE USING gist</code> từ <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a> và Mini-Saga từ <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>). <em>Lưu ý:</em> các mốc độ trễ, chi phí cloud tăng thêm và ngưỡng tốc độ ghi dưới đây là <strong>giả định minh hoạ</strong> cho kịch bản 50 trường — khi làm thật, bạn phải đo p99 bằng k6 trên staging và tính giá cloud theo bảng giá hiện hành như ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">Bài 1.3</a>:</p>

<table>
  <thead>
    <tr>
      <th>Phương án</th>
      <th>Chi phí/tháng &amp; Vận hành (ước lượng minh hoạ)</th>
      <th>Tính đúng đắn &amp; Độ trễ (giả định minh hoạ)</th>
      <th>Quyết định &amp; Ngưỡng đổi ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Option A (Chọn):</strong> PostgreSQL <code>EXCLUDE USING gist</code> + Mini-Saga trong Monolith hiện có</td>
      <td><code>+0 USD/tháng</code> (dùng sẵn VPS + Postgres), 1 repo, 1 đường deploy</td>
      <td><code>0</code> ca đặt trùng đảm bảo bằng ACID; mục tiêu giả định p99 ~40–80 ms ở 50 req/s (cần đo k6 trên staging)</td>
      <td><strong>CHỌN:</strong> dư sức cho 50 trường, rollback gọn nhất. <em>Ngưỡng đổi ý (giả định):</em> ghi vượt ~500 write/s trên một bảng hoặc &ge; 3 đội chặn lịch deploy nhau.</td>
    </tr>
    <tr>
      <td><strong>Option B (Loại):</strong> Khoá phân tán Redis (<code>SET NX</code> / Redlock) không có ràng buộc DB</td>
      <td><code>+0 USD/tháng</code> (dùng sẵn Redis)</td>
      <td>Kiểm nhanh trên RAM, <em>nhưng</em> mất khoá khi Redis failover hoặc dừng GC quá TTL vẫn gây đặt trùng</td>
      <td><strong>LOẠI:</strong> Redis rất tốt cho cache/rate limit, nhưng không bao giờ làm tuyến phòng thủ duy nhất cho tiền và lịch phòng.</td>
    </tr>
    <tr>
      <td><strong>Option C (Loại):</strong> Tách Microservice Booking + Kafka Choreography</td>
      <td>Ước lượng minh hoạ <code>~+120 USD/tháng</code> (thêm node ứng dụng + managed broker cỡ nhỏ; tính lại theo giá thực tế ở Bài 1.3); thêm pipeline CI/CD riêng, truy vết phân tán, giám sát broker và gánh nặng trực sự cố cho đội 2–3 người</td>
      <td>Tách đội tốt ở quy mô rất lớn, <em>nhưng</em> thêm chặng mạng và khó truy vết saga treo</td>
      <td><strong>LOẠI:</strong> quá thừa thãi cho đỉnh 2,1 booking/s (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a> phân tích sâu monolith vs microservices).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết design doc kiểu "đóng dấu hợp thức hoá" sau khi đã code xong 80%.</strong> Nhiều đội coi design doc như giấy tờ hành chính phải nộp cho đủ thủ tục <em>sau khi</em> đã viết gần xong code. Vì tác giả đã luyến tiếc đống code đó, họ bỏ qua các phương án thay thế và giấu nhẹm điểm hỏng. Reviewer nhận ra ngay lập tức — hoặc nhắm mắt duyệt cho xong (để bug lọt lên production), hoặc bắt đập làm lại ngay sát ngày ra mắt. <strong>Cách tránh:</strong> Gửi bản nháp 2–4 trang <em>trước khi</em> mở PR migration đầu tiên, và tự chạy qua bộ kiểm định trước.</p></div>

<p>Để bắt sớm các bản nháp thiếu mục bắt buộc trước khi tốn giờ họp của đồng đội, ta tự viết một <strong>công cụ kiểm định 10 chốt sơ bộ (Design Doc Linter)</strong> trong <code>chay/sysd-12-1-design-doc/02-design-doc-linter-va-cham-diem.mjs</code>. Script đọc và chấm điểm 3 bản nháp EduHive nằm trong <code>chay/sysd-12-1-design-doc/docs/</code>: (1) bản văn xuôi mơ hồ (<code>mau-1-van-xuoi-mo-ho.md</code>), (2) bản nháp "nghĩ giải pháp trước" thiếu phương án loại và cài lệnh <code>DROP COLUMN</code> ngay trong cùng đợt deploy (<code>mau-2-khong-co-phuong-an-loai.md</code>), và (3) bản EduHive Booking v2 (<code>mau-3-eduhive-dat-chuan.md</code>) chỉ đặt <code>DROP COLUMN</code> trong mục Pha 4 Contract tách đợt riêng.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sysd-12-1-design-doc/02-design-doc-linter-va-cham-diem.mjs</span>
<span class="tok-comment">// Chốt G06: có ít nhất 2 phương án đã LOẠI kèm lý do đánh đổi (15 điểm)</span>
{
  id: &#39;G06&#39;,
  name: &#39;Co &gt;= 2 phuong an da LOAI va neu ly do/danh doi&#39;,
  weight: 15,
  pass:
    Boolean(alternatives) &amp;&amp;
    (alternatives.match(/option&#92;s+[a-z]|phuong an&#92;s+&#92;d/gi)?.length ?? 0) &gt;= 3 &amp;&amp;
    /(loai|reject|khong chon)/i.test(alternatives),
},
<span class="tok-comment">// Chốt G08: chỉ cấm DROP/RENAME ở bước Expand/Canary, cho phép trong mục Pha 4 Contract tách đợt riêng</span>
{
  id: &#39;G08&#39;,
  name: &#39;An toan tuong thich nguoc (cam DROP/RENAME o buoc Expand/Canary; cho phep o Contract tach dot)&#39;,
  weight: 10,
  pass: unsafeDdl.length === 0 &amp;&amp; /(expand-?contract|tuong thich nguoc|dual-?write)/i.test(md),
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== KIEM DINH CAU TRUC DESIGN DOC (10 CHOT SO BO / 100 DIEM) ===

Tai lieu: mau-1-van-xuoi-mo-ho.md (109 tu) -&gt; DIEM: 0/100 [TU CHOI - CHUA DAT CHUAN]
  [FAIL] G01 (10d) Co TL;DR ngan gon (&lt;= 100 tu) — Thieu muc ## TL;DR
  [FAIL] G02 ( 5d) Nam trong ngan sach doc (&lt;= 2500 tu) — Tong 109 tu (nguong 180..2500)
  [FAIL] G03 (10d) Boi canh co con so (QPS/tai/dung luong/chi phi) — Thieu muc ## Context
  [FAIL] G04 (10d) Muc tieu (Goals) do duoc bang con so/SLO — So dong Goals = 0
  [FAIL] G05 (10d) Phi muc tieu (Non-Goals) ro rang (&gt;= 3 y) — So dong Non-Goals = 0
  [FAIL] G06 (15d) Co &gt;= 2 phuong an da LOAI va neu ly do/danh doi — So phuong an neu trong ## Alternatives = 0
  [FAIL] G07 (10d) Phan tich Failure Modes / Blast Radius — Kiem tu khoa diem hong &amp; pham vi anh huong (can nguoi review kiem chieu sau)
  [FAIL] G08 (10d) An toan tuong thich nguoc (cam DROP/RENAME o buoc Expand/Canary; cho phep o Contract tach dot) — PHAT HIEN DROP/RENAME ngoai muc Contract tach dot (se pha rollback o Expand/Canary)!
  [FAIL] G09 (10d) Ke hoach Rollout theo nac (Canary %) + Nguong dung dinh luong — Kiem buoc tang luu luong va nguong Abort dinh luong
  [FAIL] G10 (10d) Ke hoach Rollback cu the + Buoc kiem chung (khong chi "git revert") — Kiem quy trinh chuyen luu luong ve ban cu + buoc kiem chung

Tai lieu: mau-2-khong-co-phuong-an-loai.md (221 tu) -&gt; DIEM: 45/100 [TU CHOI - CHUA DAT CHUAN]
  [PASS] G01 (10d) Co TL;DR ngan gon (&lt;= 100 tu) — TL;DR = 28 tu
  [PASS] G02 ( 5d) Nam trong ngan sach doc (&lt;= 2500 tu) — Tong 221 tu (nguong 180..2500)
  [PASS] G03 (10d) Boi canh co con so (QPS/tai/dung luong/chi phi) — Kiem so lieu dinh luong trong ## Context
  [PASS] G04 (10d) Muc tieu (Goals) do duoc bang con so/SLO — So dong Goals = 3
  [PASS] G05 (10d) Phi muc tieu (Non-Goals) ro rang (&gt;= 3 y) — So dong Non-Goals = 3
  [FAIL] G06 (15d) Co &gt;= 2 phuong an da LOAI va neu ly do/danh doi — So phuong an neu trong ## Alternatives = 0
  [FAIL] G07 (10d) Phan tich Failure Modes / Blast Radius — Kiem tu khoa diem hong &amp; pham vi anh huong (can nguoi review kiem chieu sau)
  [FAIL] G08 (10d) An toan tuong thich nguoc (cam DROP/RENAME o buoc Expand/Canary; cho phep o Contract tach dot) — PHAT HIEN DROP/RENAME ngoai muc Contract tach dot (se pha rollback o Expand/Canary)!
  [FAIL] G09 (10d) Ke hoach Rollout theo nac (Canary %) + Nguong dung dinh luong — Kiem buoc tang luu luong va nguong Abort dinh luong
  [FAIL] G10 (10d) Ke hoach Rollback cu the + Buoc kiem chung (khong chi "git revert") — Kiem quy trinh chuyen luu luong ve ban cu + buoc kiem chung

Tai lieu: mau-3-eduhive-dat-chuan.md (1017 tu) -&gt; DIEM: 100/100 [SAN SANG REVIEW]
  [PASS] G01 (10d) Co TL;DR ngan gon (&lt;= 100 tu) — TL;DR = 62 tu
  [PASS] G02 ( 5d) Nam trong ngan sach doc (&lt;= 2500 tu) — Tong 1017 tu (nguong 180..2500)
  [PASS] G03 (10d) Boi canh co con so (QPS/tai/dung luong/chi phi) — Kiem so lieu dinh luong trong ## Context
  [PASS] G04 (10d) Muc tieu (Goals) do duoc bang con so/SLO — So dong Goals = 4
  [PASS] G05 (10d) Phi muc tieu (Non-Goals) ro rang (&gt;= 3 y) — So dong Non-Goals = 4
  [PASS] G06 (15d) Co &gt;= 2 phuong an da LOAI va neu ly do/danh doi — So phuong an neu trong ## Alternatives = 3
  [PASS] G07 (10d) Phan tich Failure Modes / Blast Radius — Kiem tu khoa diem hong &amp; pham vi anh huong (can nguoi review kiem chieu sau)
  [PASS] G08 (10d) An toan tuong thich nguoc (cam DROP/RENAME o buoc Expand/Canary; cho phep o Contract tach dot) — Khong co DROP/RENAME trong Expand/Canary; co chien luoc Expand-Contract
  [PASS] G09 (10d) Ke hoach Rollout theo nac (Canary %) + Nguong dung dinh luong — Kiem buoc tang luu luong va nguong Abort dinh luong
  [PASS] G10 (10d) Ke hoach Rollback cu the + Buoc kiem chung (khong chi "git revert") — Kiem quy trinh chuyen luu luong ve ban cu + buoc kiem chung

Luu y: Linter chi do cau truc &amp; tu khoa de loc nhap so bo; dat 100/100 KHONG chung minh thiet ke tot.</div>

<p>Nhìn kỹ <code>mau-2</code> (<code>45/100</code>): với người mới, bản đó trông đã "khá bài bản" vì có TL;DR, có số liệu, có Goals và Non-Goals! Vậy mà bộ kiểm định lập tức tóm sống 5 lỗ hổng cấu trúc: không có phương án đã loại (<code>G06</code>), thiếu mục điểm hỏng (<code>G07</code>), cài lệnh <code>DROP COLUMN</code> ngay trong cùng đợt migration thay vì tách sang Pha 4 Contract (<code>G08</code>), không có nấc canary lẫn ngưỡng dừng định lượng (<code>G09</code>), và câu rollback viết cho có (<code>G10</code>). <strong>Cần nhớ rõ giới hạn của công cụ này:</strong> linter chỉ dò cấu trúc và từ khoá (chẳng hạn <code>G07</code> chỉ cần xuất hiện từ khoá "failure mode" là qua), nên đạt <code>100/100</code> hoàn toàn <em>chưa chứng minh design doc đó tốt</em> — nó chỉ giúp chặn các bản nháp thiếu mục trước khi tốn giờ họp của ba kỹ sư senior.</p>

<h3>5. Kế hoạch triển khai và rollback: vì sao "git revert" chết lúc 2 giờ sáng — chứng minh trên SQLite</h3>
<p>Nếu có một chỗ trong design doc của người mới gần như luôn là lời hứa suông, thì đó là hai dòng cuối: <em>"Kế hoạch rollback: nếu có lỗi thì chạy <code>git revert</code> rồi deploy lại ảnh Docker cũ."</em> Câu đó CHỈ đúng với thay đổi mã thuần không trạng thái (stateless) không đụng tới schema CSDL, định dạng cache hay cấu trúc message. Ngay khoảnh khắc bản cập nhật đổi một cột bảng, <strong>rollback code trở thành bất khả thi nếu schema không giữ tương thích ngược với phiên bản N-1</strong>.</p>
<p>Những sự cố thật ngoài đời cho thấy chi tiết của Kế hoạch triển khai quan trọng tới mức nào:</p>
<ul>
  <li><strong>Sự cố Slack ngày 22/02/2022 ("2-22-22")</strong> (bài hậu kiểm chính thức của Laura Nolan, Glen D. Sanford, Jamie Scheinblum và Chris Sullivan, Slack Engineering, 26/04/2022): đợt nâng cấp cuốn chiếu Consul agent theo bước 25% làm các node Memcached tạm huỷ và đăng ký lại; tầng điều khiển cache Mcrib thay chúng bằng node dự phòng rỗng và xả cache khi node quay lại — hậu kiểm chỉ ra gốc rễ là Mcrib xả cache và hệ thống phụ thuộc nặng vào tỉ lệ cache hit cao (kéo theo cơn bão truy vấn quét toàn shard cho Group Direct Message xuống cụm Vitess/MySQL), còn cỡ bước 25% đóng vai trò khuếch đại thiệt hại. Đội vận hành xử lý bằng cách <strong>tạm dừng rollout Consul</strong> và <strong>giới hạn tốc độ (throttle) lưu lượng client boot</strong> ở tầng API. Bài học cho design doc: phải chỉ rõ <strong>vùng ảnh hưởng (blast radius) và phụ thuộc vào cache lạnh</strong>, viết sẵn <strong>Kịch bản Tạm dừng + Siết tải (Pause &amp; Throttle Playbook)</strong>, và nhớ rằng bước rollout nhỏ hơn sẽ giảm thiệt hại khi lỗi xả cache bất ngờ xảy ra.</li>
  <li><strong>Các sự cố deploy thật của chính <code>cuongthai.com</code>:</strong> Ngày <strong>03/07/2026</strong>, hai luồng deploy tự chạy khi push đua nhau khiến schema CSDL đi sau ảnh backend mới và feed trả lỗi 500. Ngày <strong>18/08/2026</strong>, dựng ảnh bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) qua trót lọt bước build, push và tráo container rồi khởi động lại vô tận, làm <strong>API chết 502 khoảng 7 phút</strong> ("build xanh không có nghĩa là ảnh chạy được"). Ngày <strong>02/07/2026</strong>, bản build dở không gắn route <code>/api/v1/gifs</code> gây 404, trực tiếp buộc phải thêm cửa kiểm smoke-test chặn 404 sau deploy.</li>
</ul>

<p>Hãy nối lại ví dụ sửa bếp nhà hàng ở Mục 1: để có thể rút lui trong dưới 60 giây mà không phải đóng cửa quán, bạn dựng vách ngăn tạm và giữ nguyên bếp cũ đang chạy song song cho đến khi bếp mới chứng minh ổn định. Trong hệ thống backend, mọi design doc có thay đổi trạng thái đều viết Kế hoạch triển khai theo đúng <strong>4 pha Expand-Contract (Mở rộng — Thu gọn)</strong> (chi tiết kỹ thuật di chuyển dữ liệu lớn nhiều pha sẽ học sâu ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>; ở đây ta chốt đúng 4 pha khớp từ sơ đồ tới mã chạy thật):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1 · Expand</span><span class="lz-t">Chỉ thêm mới</span><span class="lz-d">Chỉ thêm cột mới cho phép NULL hoặc bảng mới (<code>start_ts</code>, <code>end_ts</code>). Tuyệt đối không <code>DROP</code>, đổi tên hay siết cột cũ. App <code>v1</code> vẫn chạy nguyên vẹn.</span></div>
<div class="lz-step"><span class="lz-k">Pha 2 · Canary</span><span class="lz-t">Ghi kép &amp; tăng nấc</span><span class="lz-d">Chạy <code>v2</code> (ghi đồng thời cả <code>slot_label</code> cũ lẫn <code>start_ts/end_ts</code> mới) theo từng nấc nhỏ (1%–5%–10% → 50% → 100%), chốt đúng mã commit SHA.</span></div>
<div class="lz-step"><span class="lz-k">Pha 3 · Cổng Abort &amp; Rollback</span><span class="lz-t">5xx canary + kéo về 0%</span><span class="lz-d">Theo dõi <strong>5xx riêng nhánh canary</strong> (kèm cỡ mẫu tối thiểu), <code>p99</code> và bất biến. Chạm ngưỡng ⇒ đẩy canary <code>→ 0%</code> (100% <code>v1</code>) trong &lt; 1 phút rồi chạy smoke-test kiểm chứng.</span></div>
<div class="lz-step"><span class="lz-k">Pha 4 · Backfill, Ràng buộc &amp; Contract</span><span class="lz-t">Điền bù theo lô + đợt xoá riêng</span><span class="lz-d">Sau khi <code>v2.1</code> chạy 100% và tắt hẳn <code>v1</code>: backfill <code>start_ts/end_ts</code> từ <code>slot_label</code> theo lô, kiểm 0 cặp trùng, thêm <code>EXCLUDE USING gist</code>, chuyển đọc hẳn sang <code>start_ts/end_ts</code>, chạy ổn định &ge; 7 ngày rồi mới xoá <code>slot_label</code> ở <em>đợt phát hành riêng</em>.</span></div>
</div>

<p>Để ý một chi tiết sống còn trên PostgreSQL mà design doc sơ sài hay bỏ sót: mục tiêu thật của EduHive v2 là ràng buộc chống đặt trùng <code>EXCLUDE USING gist</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>), nhưng <strong>PostgreSQL KHÔNG hỗ trợ <code>NOT VALID</code> lẫn <code>CONCURRENTLY</code> cho ràng buộc exclusion</strong>: lệnh thêm ràng buộc sẽ lỗi ngay nếu trong bảng vẫn còn bất kỳ cặp dòng trùng giờ nào, và <code>ALTER TABLE ... ADD CONSTRAINT ... EXCLUDE</code> giữ khoá <strong><code>ACCESS EXCLUSIVE</code> suốt lúc dựng chỉ mục GiST (chặn cả đọc lẫn ghi)</strong> — nên phải chạy ở khung giờ thấp tải trên bảng đủ nhỏ hoặc trong cửa sổ bảo trì. Cũng cần nhớ rằng <code>lock_timeout</code> chỉ chặn việc <em>chờ khoá</em>, không giới hạn thời gian dựng chỉ mục. Ngoài ra, <code>ADD CONSTRAINT ... NOT VALID</code>, <code>SET NOT NULL</code> và <code>DROP COLUMN</code> đều vẫn xin khoá <code>ACCESS EXCLUSIVE</code> trong chốc lát — có thể xếp hàng sau một truy vấn dài rồi chặn cả bảng (chỉ <code>VALIDATE CONSTRAINT</code> chạy dưới khoá <code>SHARE UPDATE EXCLUSIVE</code>). Vì vậy mọi bước DDL đều phải đặt <code>SET lock_timeout = &#39;3s&#39;</code> kèm cơ chế thử lại:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Đợt phát hành 1 (Pha 1: EXPAND — tương thích ngược 100% với App v1)</span>
SET lock_timeout = &#39;3s&#39;; <span class="tok-comment">-- Hủy &amp; thử lại có backoff nếu truy vấn dài đang chặn khóa ACCESS EXCLUSIVE</span>
ALTER TABLE lab_bookings
  ADD COLUMN IF NOT EXISTS start_ts TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS end_ts   TIMESTAMPTZ;
<span class="tok-comment">-- Giữ nguyên slot_label! App v1 vẫn đọc/ghi slot_label; App v2 ghi kép cả hai.</span>

<span class="tok-comment">-- Đợt phát hành 2 (Pha 4a: SAU KHI v2.1 đạt 100% và KHÔNG CÒN instance v1 nào ghi):</span>
<span class="tok-comment">-- 1) Backfill start_ts/end_ts theo lô nhỏ bằng cách parse từ slot_label.</span>
<span class="tok-comment">-- 2) Kiểm tra &amp; xử lý mọi cặp dòng trùng giờ cũ (nếu còn trùng, lệnh EXCLUDE sẽ lỗi).</span>
<span class="tok-comment">-- 3) Cài btree_gist và thêm EXCLUDE USING gist (không có NOT VALID / không có CONCURRENTLY;</span>
<span class="tok-comment">--    giữ khóa ACCESS EXCLUSIVE suốt lúc dựng chỉ mục GiST, chặn CẢ đọc lẫn ghi</span>
<span class="tok-comment">--    -&gt; chạy ở khung giờ thấp tải trên bảng đủ nhỏ hoặc có cửa sổ bảo trì):</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;
SET lock_timeout = &#39;3s&#39;; <span class="tok-comment">-- Chỉ chặn việc chờ khóa, KHÔNG giới hạn thời gian dựng chỉ mục</span>
ALTER TABLE lab_bookings
  ADD CONSTRAINT no_room_overlap
  EXCLUDE USING gist (room_code WITH =, tstzrange(start_ts, end_ts, &#39;[)&#39;) WITH &amp;&amp;);
<span class="tok-comment">-- 4) Bây giờ mới bật App v2 chỉ đọc từ start_ts/end_ts (ngừng đọc slot_label).</span>

<span class="tok-comment">-- Đợt phát hành 3 (Pha 4b: CONTRACT — ĐỢT RIÊNG sau &gt;= 7 ngày ổn định &amp; 0 truy vấn đọc slot_label)</span>
SET lock_timeout = &#39;3s&#39;; <span class="tok-comment">-- Xin khóa ACCESS EXCLUSIVE ngắn (chỉ cập nhật metadata, không quét bảng)</span>
ALTER TABLE lab_bookings
  ADD CONSTRAINT chk_booking_ts_not_null CHECK (start_ts IS NOT NULL AND end_ts IS NOT NULL) NOT VALID;
<span class="tok-comment">-- VALIDATE dùng khóa SHARE UPDATE EXCLUSIVE (quét bảng mà vẫn cho phép đọc &amp; ghi đồng thời):</span>
ALTER TABLE lab_bookings VALIDATE CONSTRAINT chk_booking_ts_not_null;
<span class="tok-comment">-- PostgreSQL 12+: SET NOT NULL tận dụng CHECK đã VALIDATE mà không quét lại bảng:</span>
SET lock_timeout = &#39;3s&#39;;
ALTER TABLE lab_bookings
  ALTER COLUMN start_ts SET NOT NULL,
  ALTER COLUMN end_ts   SET NOT NULL;
ALTER TABLE lab_bookings DROP CONSTRAINT chk_booking_ts_not_null;
<span class="tok-comment">-- Cuối cùng mới xóa cột cũ (khóa ACCESS EXCLUSIVE ngắn dưới lock_timeout + thử lại):</span>
ALTER TABLE lab_bookings DROP COLUMN slot_label;</code></pre>

<p>Bây giờ ta <strong>chứng minh tận mắt 4 pha trên <code>node:sqlite</code></strong> trong <code>chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</code> (đoạn DDL PostgreSQL ở trên mang tính minh hoạ vì máy soạn không bật PostgreSQL daemon; hành vi phá tương thích vs Expand-Contract chạy thật trên SQLite bên dưới). Thí nghiệm A chạy kiểu "rollback giả" (xoá ngay cột <code>slot_label</code> trong cùng đợt deploy rồi cố lùi về App <code>v1</code>). Thí nghiệm B chạy quy trình 4 pha đạt chuẩn design doc với lưu lượng canary xác định (<code>10%</code>), tiêm lỗi thật vào <code>v2</code> (<code>25%</code> tỉ lệ lỗi trên nhánh canary), <strong>Cổng Abort đo 5xx riêng nhánh canary</strong> (<code>v2Err / v2Total &gt; 1,0%</code> kèm cỡ mẫu tối thiểu <code>MIN_CANARY_SAMPLES = 12</code> để không báo giả chỉ vì 1 lỗi đơn lẻ trong 4 request), lùi tức thì về <code>0%</code> và backfill theo lô bằng cách parse trực tiếp từ <code>slot_label</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</span>
<span class="tok-comment">// Thí nghiệm B: Pha 2-3 Cổng Abort đo 5xx riêng nhánh canary + cỡ mẫu tối thiểu (mỗi 40 request)</span>
<span class="tok-comment">// (Chế độ GATE_MODE=global được giữ lại làm phản ví dụ ở Thực hành Bước 2)</span>
if (i &gt;= 40 &amp;&amp; i % 40 === 0) {
  const v2Total = v2Ok + v2Err;
  const canaryErrPct = v2Total &gt; 0 ? (v2Err / v2Total) * 100 : 0;
  if (GATE_MODE === &#39;canary&#39;) {
    if (v2Total &lt; MIN_CANARY_SAMPLES) { skippedSmallSample++; continue; }
    if (canaryErrPct &gt; ABORT_ERR_PCT) {
      abortedAtReq = i;
      break; <span class="tok-comment">// Kéo lưu lượng 10% -&gt; 0% (100% v1) ngay lập tức</span>
    }
  }
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, <code>node:sqlite</code>):</p>
<div class="out">=== THI NGHIEM A: ROLLBACK "GIA" (MIGRATION PHA TUONG THICH TRONG 1 DOT DEPLOY) ===
1) Trang thai ban dau (App v1): 2 don trong bang lab_bookings.
2) Da chay migration pha vo tuong thich: DROP COLUMN slot_label.
3) Ops rollback ve App v1:
   - App v1 doc danh sach -&gt; THAT BAI: no such column: slot_label
   - App v1 tao don moi   -&gt; THAT BAI: table lab_bookings has no column named slot_label
=&gt; KET QUA THI NGHIEM A: Rollback code ve v1 THAT BAI 100% — phai chiu downtime de phuc hoi DB (PITR/backup, rui ro mat du lieu sau moc phuc hoi) hoac va khan cap roll-forward!

=== THI NGHIEM B: ROLLOUT &amp; ROLLBACK DAT CHUAN DESIGN DOC (4 PHA EXPAND-CONTRACT) ===
Tham so: Gate = canary | Canary = 10% | Ti le bug v2 = 25% | Nguong Abort 5xx &gt; 1% | Mau canary toi thieu = 12 | Tong luu luong thu = 200 req
Pha 1 (Expand): Da them start_ts, end_ts (nullable), giu nguyen slot_label. App v1 doc/ghi binh thuong.
Pha 2-3 (Canary 10% &amp; Cong Abort): Bo qua 2 cua so mau nho (&lt; 12 req canary). Tai req #120 (v2_total=12) -&gt; 5xx rieng canary = 25.00% (3/12) &gt; 1.00% [5xx toan cuc = 2.50%] =&gt; KICH HOAT ABORT!
Pha 3 (Rollback ve 0% canary / 100% v1): Da xu ly v1_ok=108, v2_ok=9, v2_5xx=3.
  Smoke-test sau rollback: App v1 doc duoc 120/120 don (2 don goc + 108 v1 + 9 v2 dual-write + 1 don smoke-test BK-AFTER-RB), 0 loi doc/ghi.
Pha 4 (Sau khi v2.1 dat 100% va KHONG con v1 ghi): Backfill 111 dong cu qua 5 lo (parse tu slot_label) -&gt; remaining_null=0, overlap_pairs=0 -&gt; san sang them EXCLUDE USING gist va len lich dot Contract rieng xoa slot_label.
TAT CA BAT BIEN ROLLOUT &amp; ROLLBACK KHOP 100%: true</div>

<p>Đặt Thí nghiệm A và Thí nghiệm B cạnh nhau. Ở Thí nghiệm A, ngay giây Ops bấm rollback về App <code>v1</code>, <strong>cả đọc lẫn ghi đều nổ lỗi <code>no such column: slot_label</code></strong> — rollback code chết ngay lập tức, buộc đội vận hành phải chọn giữa các phương án phục hồi đắt và rủi ro cao: chịu downtime để phục hồi CSDL (PITR/WAL replay hoặc restore backup, đối mặt nguy cơ mất dữ liệu sau mốc phục hồi) hoặc vá khẩn cấp theo hướng roll-forward (<code>ADD COLUMN slot_label</code> rồi sinh lại từ <code>start_ts/end_ts</code> nếu <code>v2</code> còn đủ dữ liệu). Ở Thí nghiệm B, Cổng Abort bỏ qua 2 cửa sổ mẫu nhỏ (<code>&lt; 12</code> request canary), nổ gọn tại request #120 khi 5xx riêng nhánh canary đạt <code>3/12 = 25,00% &gt; 1,00%</code> (trong khi 5xx toàn cục là <code>2,50%</code>), kéo lưu lượng về <code>0%</code> canary, và App <code>v1</code> lập tức đọc trọn <strong><code>120/120</code> đơn (<code>2</code> đơn gốc ban đầu + <code>108</code> đơn do <code>v1</code> tạo + <code>9</code> đơn do <code>v2</code> ghi kép + <code>1</code> đơn smoke-test sau rollback <code>BK-AFTER-RB</code>)</strong> — không mất dữ liệu, không có một giây downtime nào. Ở Pha 4, hãy để ý hai quy tắc thực tế mà demo cũng mô phỏng đúng: backfill thật phải parse từ <code>slot_label</code> và chạy theo từng lô nhỏ (5 lô với <code>batchSize = 25</code>: 4 lô đầy + 1 lô 11 dòng cuối = 111 dòng, tránh khoá bảng dài hay tăng vọt WAL trên production), và chỉ số <code>remaining_null = 0</code> chỉ có ý nghĩa <em>sau khi không còn bản <code>v1</code> nào đang ghi vào bảng</em> (nếu không, <code>v1</code> vẫn tiếp tục chèn thêm dòng có <code>start_ts IS NULL</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên rằng rollback CŨNG hỏng vì định dạng cache/hàng đợi, không chỉ vì cột SQL.</strong> Dù bạn giữ PostgreSQL tương thích ngược, nhưng chỉ cần đổi cấu trúc JSON trong Redis (vd đổi <code>user.role</code> thành mảng <code>user.roles[]</code> trên cùng một khoá cache) hoặc đổi payload job BullMQ, App <code>v1</code> vẫn sẽ vỡ ngay khi rollback vì đọc phải dữ liệu do <code>v2</code> vừa ghi. <strong>Cách tránh:</strong> Đánh phiên bản cho khoá cache (<code>booking:v2:&lt;id&gt;</code>) và để consumer hàng đợi đọc hiểu được cả payload <code>v1</code> lẫn <code>v2</code> suốt giai đoạn chuyển tiếp.</p></div>

<h3>6. Góc kẻ xấu, tài liệu "đánh tráo" và 5 tình huống "Nếu… thì sao?"</h3>
<p>Một design doc sắc bén cũng là <strong>tấm khiên bảo mật và quản trị rủi ro rẻ nhất</strong> của đội kỹ thuật. Dưới đây là ba lỗ hổng từ kẻ xấu hoặc tác giả thiếu trung thực rất hay lọt qua những bản thiết kế sơ sài:</p>
<ul>
  <li><strong>Đòn 1 — Điểm mù bảo mật trong Design Doc (thiếu mô hình lạm dụng):</strong> Nếu tài liệu chỉ vẽ đường đi thuận lợi cho feature flag, header canary hay route rollback nội bộ, kẻ tấn công có thể tự gửi header <code>X-Canary: true</code> để né rate limit, ép request chạy vào nhánh beta chưa khoá chặt, hoặc kích hoạt truy vấn nặng không có chỉ mục. <strong>Phòng thủ:</strong> Mọi design doc mở thêm endpoint hoặc công tắc định tuyến đều phải có 5 dòng <em>Kiểm tra Bảo mật &amp; Chống lạm dụng</em> (ranh giới xác thực/phân quyền, rate limit, giới hạn kích thước đầu vào, cấm đọc header định tuyến từ client trừ khi đã ký/nội bộ).</li>
  <li><strong>Đòn 2 — "Thiết kế để làm đẹp CV" bằng phương án bù nhìn:</strong> Một kỹ sư muốn ghi thêm Kubernetes + Kafka vào CV nên viết bảng so sánh thiên lệch, phóng đại nhược điểm của monolith và giấu biến gánh nặng vận hành tăng thêm (pipeline CI/CD riêng, truy vết phân tán, cảnh báo broker và trực sự cố). Sáu tháng sau, đội 2 người kiệt sức vì trực cảnh báo. <strong>Phòng thủ:</strong> Bắt buộc ghi rõ ước lượng chi phí hạ tầng/tháng, đầu việc vận hành cụ thể theo quy mô đội thật và luôn có phương án mốc "nâng cấp hệ hiện tại".</li>
  <li><strong>Đòn 3 — Rò rỉ khoá bí mật và cấu trúc nội bộ qua tài liệu chia sẻ:</strong> Dev hay tiện tay dán nguyên đoạn <code>.env</code>, khoá R2 thật, IP nội bộ VPS hoặc email thật của sinh viên vào Google Docs/Notion hay prompt AI khi soạn design doc. <strong>Phòng thủ:</strong> Chỉ dùng ký hiệu giữ chỗ (<code>&lt;R2_BUCKET&gt;</code>, <code>&lt;VPS_INTERNAL_IP&gt;</code>), tuyệt đối không dán khoá hay dữ liệu thật vào tài liệu.</li>
</ul>

<p>Trước khi gửi tài liệu đi review, hãy tự hỏi mình năm câu <strong>"Nếu… thì sao?"</strong> rút thẳng từ vận hành thực tế:</p>
<ul>
  <li><strong>Nếu script deploy đẩy nhầm nhánh <code>HEAD</code> hiện tại thay vì đúng commit đã review?</strong> Khi đó những commit chưa ai review hay deploy cũng đi theo. <strong>Luật trong design doc:</strong> Ghi rõ trong Kế hoạch triển khai rằng mọi bản dựng và deploy phải chốt mã commit SHA (và digest ảnh Docker) bất biến, cấm dùng tag trôi nổi <code>:latest</code>.</li>
  <li><strong>Nếu ảnh Docker mới build xanh, đẩy xanh nhưng khởi động lên là chết?</strong> Đúng sự cố <strong>18/08/2026</strong> của <code>cuongthai.com</code> (Alpine/musl đụng Prisma glibc → API 502 khoảng 7 phút). <strong>Luật trong design doc:</strong> Bắt buộc có chốt chạy thử container trước khi đẩy ảnh và cửa kiểm smoke-test gọi các route GET cốt lõi chặn 404/500 sau khi tráo container.</li>
  <li><strong>Nếu lập trình viên chạy test ở máy cá nhân bằng khoá thật trong lúc triển khai theo doc?</strong> Tệp rác sẽ nằm trên bucket thật và email thật bay tới địa chỉ giả. Rất nhiều đội từng dính lỗi này. <strong>Luật trong design doc:</strong> Có mục <em>Cô lập môi trường</em> bắt buộc bật hộp cát lưu trữ và email giả cho mọi môi trường không phải production.</li>
  <li><strong>Nếu tỉ lệ canary quá nhỏ làm ngưỡng dừng toàn cục không nhảy — hoặc quá lớn làm lan vùng ảnh hưởng?</strong> Nhìn vào phép nhân: nếu canary là <code>20%</code> và <code>v2</code> bị lỗi <code>5%</code>, thì tỉ lệ 5xx <em>toàn cục</em> là <code>20% &times; 5% = 1,00%</code> — vừa khít lọt qua ngưỡng <code>&gt; 1,0%</code> toàn cục! Ngược lại, trong sự cố Slack tháng 02/2022, bước rollout 25% đã khuếch đại vùng ảnh hưởng khi Mcrib xả cache và phơi bày độ nhạy với cache lạnh. <strong>Luật trong design doc:</strong> Đặt ngưỡng Abort trên <strong>5xx riêng của nhánh canary</strong> kèm cỡ mẫu tối thiểu (không chỉ 5xx toàn cục) VÀ bắt đầu cụm có trạng thái ở nấc nhỏ (1%–5%–10%) để giới hạn vùng ảnh hưởng.</li>
  <li><strong>Nếu giữa chừng lúc code yêu cầu thay đổi so với bản doc đã duyệt?</strong> Tuyệt đối không âm thầm code lệch tài liệu. Hãy thêm một mục nhỏ có ghi ngày <strong>"Cập nhật thay đổi (Decision Delta)"</strong> ngay đầu tài liệu và báo lại đúng các bên bị ảnh hưởng (schema, SLO hoặc chi phí) để dấu vết luôn khớp thực tế.</li>
</ul>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Khi bạn đi thực tập ở công ty outsourcing hoặc vào đội sản phẩm (product), bạn sẽ gặp hai văn hoá tài liệu khác nhau — và biết cách kết nối cả hai là lợi thế cực lớn:</p>
<ul>
  <li><strong>Công ty làm sản phẩm (product):</strong> Nhiều đội ngũ kỹ thuật viết <strong>Design Doc / RFC</strong> gọn 2–6 trang (trên Google Docs, Notion hoặc ngay trong repo Git tại <code>docs/rfcs/</code>) trước các thay đổi backend quan trọng. Amazon nổi tiếng công khai với văn hoá tài liệu <strong>6 trang tự sự (6-pager)</strong> cho các đề xuất. Trong khi đó, sách <em>Site Reliability Engineering</em> của Google (<a href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">Embracing Risk</a> và <a href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">Release Engineering</a>) đặt nền tảng về SLO, ngân sách lỗi và kỹ nghệ phát hành lặp lại được — những khái niệm mà các đội thường lấy làm đầu vào định lượng cho mục Mục tiêu và Rollout của design doc.</li>
  <li><strong>Công ty outsourcing &amp; doanh nghiệp lớn (vd dự án khách hàng Nhật/Mỹ):</strong> Đầu ra bàn giao hợp đồng thường là bộ <strong>BD/DD (Basic Design / Detailed Design)</strong> dạng Excel hoặc Word để khách hàng ký duyệt (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Software Teamwork 9.3</a>). Bộ file đó ghi rất kỹ từng ô màn hình và từng cột bảng, <em>nhưng hay thiếu phần đánh đổi kiến trúc và kịch bản rollback</em>. Chủ động viết một mini design doc 1 trang nội bộ (Bối cảnh, Phương án loại, Rollout/Rollback Expand-Contract) đưa tech lead xem <em>trước khi</em> điền 40 sheet DD Excel sẽ giúp cả nhóm tránh cảnh phải sửa hàng loạt tài liệu lẫn code vào phút chót.</li>
</ul>

<p>Ở mức mã nguồn trên Node.js (Express/TypeScript) hoặc Spring Boot, Kế hoạch Rollout &amp; Rollback được hiện thực hoá bằng đúng hai mảnh ghép nhỏ: (1) bộ định tuyến canary/feature-flag xác định (kéo <code>CANARY_PCT=0</code> là rollback tức thì không cần deploy lại) và (2) lệnh kiểm nhanh smoke-test sau deploy (đoạn mã minh hoạ bên dưới không chạy trong bài — cần máy chủ VPS/nginx đang chạy thật; logic phân luồng canary và cổng Abort tương đương đã chạy thật ở Demo 3 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ bộ chia luồng Canary Express/TypeScript + chốt smoke-test (không chạy ở đây; xem Demo 3)</span>
import crypto from &#39;node:crypto&#39;;

export function routeToBookingV2(
  userId: string,
  releaseKey: string,
  canaryPct: number
): boolean {
  if (canaryPct &lt;= 0) return false;   <span class="tok-comment">// Công tắc ngắt tức thì (0% -&gt; 100% v1)</span>
  if (canaryPct &gt;= 100) return true;
  <span class="tok-comment">// Dùng readUInt32BE(0) % 100 (tránh lệch 1 byte % 100: 256 giá trị khiến bucket 0..55 trúng 3/256 vs 2/256 -&gt; "10%" thành ~11,7%)</span>
  <span class="tok-comment">// Thêm salt theo releaseKey để mỗi đợt phát hành chọn nhóm người dùng khác nhau, không dồn rủi ro vào cùng 10% mãi</span>
  const digest = crypto.createHash(&#39;sha256&#39;).update(releaseKey + &#39;:&#39; + userId).digest();
  const bucket = digest.readUInt32BE(0) % 100;
  return bucket &lt; canaryPct;
}
<span class="tok-comment">// Bên Spring Boot: @ConfigurationProperties tự nó chỉ bind lúc khởi động; để kéo canaryPct -&gt; 0 nóng</span>
<span class="tok-comment">// không cần khởi động lại JVM cần @RefreshScope + Spring Cloud Actuator /refresh, hoặc SDK feature flag</span>
<span class="tok-comment">// như Unleash / LaunchDarkly tự poll hoặc stream cấu hình mới.</span>
<span class="tok-comment">// Chốt smoke-test sau deploy (rút từ sự cố cuongthai.com 02/07/2026 &amp; 18/08/2026):</span>
<span class="tok-comment">//   curl -fsS http://127.0.0.1:3000/api/v1/health &amp;&amp; curl -fsS http://127.0.0.1:3000/api/v2/bookings?limit=1</span></code></pre>

<p>Trước khi đóng dấu duyệt bất kỳ design doc nào, hãy ghim 4 chốt <strong>Kiểm trước giờ bay (Pre-Flight Checklist)</strong> ngay dưới mục Rollout:</p>
<ol>
  <li><strong>Cố định bản dựng:</strong> Deploy bằng đúng mã commit SHA + digest ảnh Docker bất biến (không dùng <code>:latest</code>).</li>
  <li><strong>Đã kiểm tương thích ngược:</strong> Migration chỉ thêm cột nullable/có giá trị mặc định hoặc bảng mới; ảnh cũ <code>v1</code> khởi động được và qua smoke-test trên bản CSDL staging đã migrate.</li>
  <li><strong>Bảng đo Abort bật TRƯỚC nấc 10%:</strong> Biểu đồ 5xx riêng nhánh canary, độ trễ p99 và các bất biến nghiệp vụ (<code>overlap_count</code>, <code>ledger_drift</code>) phải chạy sẵn trước khi bật công tắc.</li>
  <li><strong>Đã diễn tập lệnh rollback trên staging:</strong> Ít nhất một kỹ sư đã chạy thật lệnh rollback (tắt flag / đổi upstream) và xác nhận <code>v1</code> đọc được dòng dữ liệu do <code>v2</code> vừa tạo.</li>
</ol>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Vì sao phải viết design doc trước khi code một tính năng backend 3 tuần, thay vì code xong rồi mới viết tài liệu?"</strong>
    <br><em>Trả lời mẫu:</em> Viết design doc gọn 2–5 trang chỉ tốn vài giờ nhưng giúp phơi bày yêu cầu thiếu, lỗi tương thích schema và nguy cơ trượt phạm vi ngay lúc sửa đổi chỉ tốn xoá vài dòng chữ, thay vì tốn vài tuần đập đi làm lại migration và API. Nó cũng giúp frontend, QA và Ops đồng bộ hợp đồng và SLO từ đầu. Tuy nhiên với việc nhỏ 1–2 ngày thì chỉ cần mô tả PR rõ ràng — độ nặng tài liệu phải khớp rủi ro.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao mục Phi mục tiêu (Non-Goals) lại quan trọng đến vậy?" → Giải thích Non-Goals chặn trượt phạm vi ("tiện tay làm luôn…") bằng cách chốt đồng thuận với các bên ngay từ đầu xem thứ gì để sang Giai đoạn 2.
    <br><em>Lỗi hay gặp:</em> Trả lời "Vì sếp bắt làm cho đủ thủ tục ISO" hoặc khẳng định lỗi nhỏ nào cũng phải viết tài liệu 10 trang.</li>
  <li><strong>1–2 năm — "Bạn viết mục Phương án đã loại (Alternatives Considered) thế nào để reviewer senior tin vào đề xuất của bạn?"</strong>
    <br><em>Trả lời mẫu:</em> Luôn đưa vào phương án mốc ("nâng cấp ngay trên hệ/CSDL hiện tại") cộng ít nhất một phương án thay thế nghiêm túc mà kỹ sư giỏi khác có thể đề xuất — tuyệt đối không dùng phương án bù nhìn. So sánh có số liệu theo chi phí hạ tầng/tháng, độ phức tạp vận hành theo quy mô đội thật, bất biến tính đúng đắn, độ trễ và vùng ảnh hưởng. Thừa nhận thẳng điểm mạnh của phương án bị loại, và ghi rõ ngưỡng tải hoặc quy mô đội sẽ khiến mình đổi ý sau này.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Design Doc khác gì ADR?" → Design Doc là đề xuất hướng tới tương lai bao quát cả một đợt xây dựng (bối cảnh, API, schema, phương án, rollout/rollback) viết trước khi làm; còn ADR là bản ghi ngắn bất biến lưu đúng một quyết định kiến trúc và lý do "vì sao" cho người bảo trì sau này (Bài 12.2).
    <br><em>Lỗi hay gặp:</em> Chỉ nêu đúng 1 phương án duy nhất hoặc bịa phương án đối thủ ngớ ngẩn không có ưu điểm nào.</li>
  <li><strong>3+ năm — "Design doc của bạn ghi &#39;Rollback: deploy lại ảnh Docker cũ&#39;, nhưng trong PR bạn xoá cột cũ <code>slot_label</code>. Chuyện gì xảy ra nếu phải rollback khi đang chạy canary 10%?"</strong>
    <br><em>Trả lời mẫu:</em> Rollback code chết ngay lập tức và biến lỗi cục bộ của canary thành sập diện rộng: container <code>v1</code> cũ vẫn truy vấn <code>slot_label</code> và văng lỗi thiếu cột ngay khi nhận lưu lượng. Lúc đó phục hồi vừa đắt vừa rủi ro cao — hoặc chịu downtime để phục hồi CSDL (PITR/WAL replay hay restore backup, đối mặt nguy cơ mất dữ liệu sau mốc phục hồi), hoặc phải vá khẩn cấp theo hướng roll-forward bằng cách <code>ADD COLUMN slot_label</code> rồi sinh lại từ <code>start_ts/end_ts</code> nếu <code>v2</code> còn lưu đủ. Cách làm đúng là Expand-Contract: Pha 1 chỉ thêm cột mới nullable, giữ nguyên <code>slot_label</code>; Pha 2 chạy <code>v2</code> ghi kép cả hai cột kèm canary; Pha 3 theo dõi 5xx riêng nhánh canary (có cỡ mẫu tối thiểu) để kéo về 0% tức thì; Pha 4 sau khi <code>v1</code> ngừng ghi thì backfill từ <code>slot_label</code>, thêm <code>EXCLUDE USING gist</code>, chạy ổn định rồi mới xoá <code>slot_label</code> ở một đợt phát hành riêng.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Ngoài cột SQL, còn thứ gì làm vỡ tương thích ngược khi rollback?" → Định dạng JSON lưu trong Redis cache, cấu trúc payload sự kiện trên BullMQ/Kafka và trường dữ liệu trong cookie/JWT.
    <br><em>Lỗi hay gặp:</em> Nghĩ rằng cứ chạy <code>prisma migrate</code> hay có snapshot CSDL là rollback tức thì được mà không cần code tương thích ngược.</li>
  <li><strong>Senior / Staff — "Đồng đội gửi một design doc dài 25 trang ngay trước buổi họp review 30 phút có 2 tiếng. Bạn xử lý thế nào, và làm sao xây văn hoá design doc hiệu quả cho tổ chức 50 kỹ sư?"</strong>
    <br><em>Trả lời mẫu:</em> Hoãn buổi họp thay vì nhắm mắt duyệt một tài liệu chưa ai đọc kỹ — nhờ tác giả rút gọn phần thân bài chính xuống &le; 2.500 từ gồm TL;DR, Bối cảnh/Phi mục tiêu, bảng Phương án loại và Rollout/Rollback, đẩy DDL/payload thô xuống Phụ lục, rồi gửi trước 48 giờ để góp ý bất đồng bộ. Ở quy mô tổ chức, đặt ngưỡng kích hoạt rõ ràng (việc &gt; 1 tuần, thay đổi schema có trạng thái, API công khai hoặc liên đội), dùng mẫu nhẹ và tách phần hỏi thông tin (bất đồng bộ) khỏi phần chốt tranh luận (họp trực tiếp) để tài liệu thực sự tạo giá trị thay vì hành chính.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao tránh việc design doc bị lỗi thời ngay tuần sau khi duyệt?" → Coi design doc là ảnh chụp đề xuất tại một mốc thời gian (đóng trạng thái Approved/Shipped kèm Decision Delta nếu có chỉnh), còn các bất biến kiến trúc dài hạn thì tách sang ADR và runbook sống.
    <br><em>Lỗi hay gặp:</em> Ép đội phải sửa thủ công lại 200 file design doc cũ mãi mãi như tài liệu hệ thống — không đội nào duy trì nổi.</li>
</ol>

<h3>9. Chạy thử từng bước trên máy bạn</h3>
<p>Cả ba demo đều chỉ dùng mô-đun có sẵn của Node.js (không cần <code>npm install</code>, không gọi mạng ngoài). Trên Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> chạy thẳng không cần cờ (nếu máy bạn dùng Node 22.5–22.12 thì thêm cờ <code>--experimental-sqlite</code> ngay sau <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tính ROI viết Design Doc, Ngân sách đọc của reviewer và chi phí trượt phạm vi</span>
node chay/sysd-12-1-design-doc/01-uoc-luong-roi-design-doc.mjs

<span class="tok-comment"># 2. Chạy bộ kiểm định 10 chốt chất lượng Design Doc trên 3 bản nháp EduHive</span>
node chay/sysd-12-1-design-doc/02-design-doc-linter-va-cham-diem.mjs

<span class="tok-comment"># 3. Chứng minh Rollback giả vs Expand-Contract Canary + Cổng Abort trên SQLite thật</span>
node chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</code></pre>

<p>Sang <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2 (ADR nhìn từ ghế người thiết kế hệ thống)</a>, bạn sẽ học cách chưng cất những quyết định "vì sao" dài hạn ra khỏi design doc thành các bản ghi ADR gọn sắc (dùng chính quyết định thật của <code>cuongthai.com</code>). Sau đó <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Bài 12.5 (🧪 Lab chương 12 + 🛠 Mốc dự án 12)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Bài 13.4 (Nộp design doc + 3 ADR và bảo vệ)</a> sẽ đưa bộ tài liệu do chính bạn viết vào vòng phản biện thật.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Siết Ngân sách đọc và tăng Trượt phạm vi:</strong> Chạy <code>DEV_RATE_VND=300000 READING_WPM=150 REVIEW_BUDGET_MIN=20 EXTRA_UNSTATED_ITEMS=5 node chay/sysd-12-1-design-doc/01-uoc-luong-roi-design-doc.mjs</code>. Ghi lại trần thân bài mới (<code>1.500</code> từ / ~3,3 trang), quan sát vì sao tài liệu 2.200 từ lập tức chuyển sang <code>HOI DAI</code>, và thấy việc thiếu Non-Goals đội thêm <code>+80h (+50,0% / 24.000.000 VND)</code> cho một sprint 2 tuần.</li>
  <li><strong>So sánh phản ví dụ "Cổng 5xx toàn cục" với "Cổng 5xx riêng canary" ở Demo 3:</strong> Chạy liên tiếp hai lệnh:
    <br>(a) <code>GATE_MODE=global CANARY_PCT=20 V2_BUG_RATE_PCT=5 ABORT_ERR_PCT=1.0 node chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</code>
    <br>(b) <code>GATE_MODE=canary CANARY_PCT=20 V2_BUG_RATE_PCT=5 ABORT_ERR_PCT=1.0 node chay/sysd-12-1-design-doc/03-mo-phong-rollout-va-rollback-sqlite.mjs</code>
    <br>Giải thích vì sao phản ví dụ (a) chạy hết 200 request mà KHÔNG Abort (5xx toàn cục = <code>1.00% &lt;= 1.00%</code>) dù bản thân <code>v2</code> đang có tỉ lệ lỗi <code>5.00%</code> — trong khi cổng mặc định đo 5xx riêng nhánh canary (b) bắt gọn và Abort ngay tại req <code>#120</code>.</li>
  <li><strong>Sửa <code>mau-2-khong-co-phuong-an-loai.md</code> (hoặc viết mini Design Doc của riêng bạn):</strong> Sao chép <code>chay/sysd-12-1-design-doc/docs/mau-2-khong-co-phuong-an-loai.md</code> ra tệp tạm <code>/tmp/my-labflow-doc.md</code>, bổ sung 2 phương án đã loại thật sự, mục Failure Modes, chiến lược Expand-Contract (chuyển <code>DROP COLUMN</code> ra khỏi bước Expand/cùng đợt sang mục Pha 4 Contract tách đợt riêng), các nấc canary, ngưỡng dừng định lượng và quy trình rollback + smoke-test. Chạy <code>node chay/sysd-12-1-design-doc/02-design-doc-linter-va-cham-diem.mjs /tmp/my-labflow-doc.md</code> tới khi đạt chuẩn.</li>
  <li><strong>Soi một tính năng thật trên dự án của bạn (LabFlow hoặc <code>cuongthai.com</code>):</strong> Viết 4 Phi mục tiêu cụ thể và 3 Ngưỡng dừng khẩn cấp định lượng cho tính năng tiếp theo bạn định làm, rồi tự kiểm xem script migration hiện tại có cho phép bản <code>N-1</code> chạy tiếp khi rollback hay không.</li>
</ol>
<p><strong>Đạt khi:</strong> Lượt (b) ở Bước 2 in <code>KICH HOAT ABORT!</code> tại req <code>#120</code> với <code>5xx rieng canary = 4.17% (1/24)</code>, <code>122/122</code> đơn được <code>v1</code> đọc trọn (<code>2</code> đơn gốc + <code>96</code> v1 + <code>23</code> v2 ghi kép + <code>1</code> smoke-test) và <code>TAT CA BAT BIEN ROLLOUT &amp; ROLLBACK KHOP 100%: true</code>, ĐỒNG THỜI bản Markdown bạn sửa ở Bước 3 đạt <code>&gt;= 85/100 [SAN SANG REVIEW]</code> trên bộ linter với cả <code>G06</code>, <code>G08</code>, <code>G09</code>, <code>G10</code> đều <code>PASS</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Design Doc / RFC (Tài liệu thiết kế / Đề xuất kỹ thuật)</span><span class="v">Tài liệu gọn 2–6 trang viết trước khi code để chốt bối cảnh có số, Phi mục tiêu, phương án đã loại, điểm hỏng và kế hoạch triển khai/rollback.</span></div>
<div class="kv"><span class="k">Reading Budget (Ngân sách độ dài đọc)</span><span class="v">Trần số từ/thời gian thực tế (&le; 2.500 từ thân bài, ~4–5,5 trang cho 25 phút đọc trước họp, khớp chốt G02) quyết định reviewer đọc kỹ hay lướt bỏ qua lỗi.</span></div>
<div class="kv"><span class="k">Non-Goals (Phi mục tiêu)</span><span class="v">Danh sách các tính năng lân cận nghe hợp lý nhưng dự án cố tình KHÔNG làm đợt này để chặn trượt phạm vi (scope creep) và giữ tiến độ.</span></div>
<div class="kv"><span class="k">Strawman Alternative (Phương án bù nhìn)</span><span class="v">Phương án cố tình viết yếu hoặc ngớ ngẩn để hợp thức hoá công cụ tác giả thích thay vì phân tích đánh đổi trung thực.</span></div>
<div class="kv"><span class="k">Reversibility Trigger (Ngưỡng đổi ý)</span><span class="v">Mốc tải, chi phí hoặc quy mô đội cụ thể ghi trong tài liệu cho biết khi nào đội sau này nên quay lại chọn phương án từng bị loại.</span></div>
<div class="kv"><span class="k">Expand-Contract Migration (Di chuyển Mở rộng — Thu gọn)</span><span class="v">Quy trình nhiều pha (thêm cột nullable → ghi kép &amp; canary → backfill &amp; bật ràng buộc → xoá cột cũ ở đợt phát hành riêng) giúp rollback không làm chết bản cũ.</span></div>
<div class="kv"><span class="k">Abort Threshold (Ngưỡng dừng khẩn cấp)</span><span class="v">Mốc số liệu thống nhất trước (vd 5xx riêng nhánh canary &gt; 1% kèm cỡ mẫu tối thiểu, p99 &gt; 300 ms, sai lệch bất biến != 0) để dừng ngay rollout và kéo lưu lượng về bản cũ.</span></div>
<div class="kv"><span class="k">Blast Radius (Vùng ảnh hưởng sự cố)</span><span class="v">Tỉ lệ người dùng, endpoint hoặc dữ liệu tối đa bị tác động nếu một bước triển khai hay thành phần phụ thuộc gặp sự cố.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chọn độ nặng tài liệu theo rủi ro: việc 1–2 ngày dùng mô tả PR, tính năng 1–2 tuần viết mini-doc 1–2 trang, thay đổi có trạng thái nhiều tuần viết design doc gọn &le; 2.500 từ (tuyệt đối tránh "luận văn" 25 trang không ai đọc).</li>
  <li>Mở đầu bằng Bối cảnh kèm số liệu (QPS, dung lượng, chi phí), Mục tiêu kiểm chứng được (SLO/bất biến) và Phi mục tiêu chốt trước để chặn trượt phạm vi.</li>
  <li>Tạo niềm tin ở mục <strong>Phương án đã loại</strong>: luôn có phương án nâng cấp hệ hiện tại, so sánh &ge; 2 lựa chọn nghiêm túc có số liệu đo được hoặc gắn nhãn giả định rõ ràng, thừa nhận nhược điểm của lựa chọn mình thích và ghi rõ ngưỡng đổi ý.</li>
  <li>Không bao giờ viết "Rollback: chạy <code>git revert</code>" cho thay đổi có trạng thái — lệnh phá tương thích ngược (<code>DROP COLUMN</code>) ở bước Expand/Canary sẽ làm chính bước rollback code giết chết App <code>v1</code> như đã chứng minh trên SQLite.</li>
  <li>Triển khai thay đổi có trạng thái theo chuỗi <strong>Expand → Ghi kép &amp; Canary → Cổng Abort 5xx riêng canary &amp; Rollback tức thì → Backfill theo lô, bật <code>EXCLUDE</code> &amp; Đợt Contract riêng</strong>, chốt đúng commit SHA và có cửa kiểm smoke-test.</li>
  <li>Xem design doc là đề xuất theo mốc thời gian, còn các quyết định kiến trúc dài hạn thì tách thành ADR ngắn, bất biến (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 3: Embracing Risk</span><span class="lc-sub">Chương sách chính thức của Google về SLO và ngân sách lỗi (error budget) — nền tảng định lượng để neo vào mục Mục tiêu của design doc.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 8: Release Engineering</span><span class="lc-sub">Chương sách chính thức về kỹ nghệ phát hành lặp lại được, tự động hoá và kỷ luật triển khai an toàn làm đầu vào cho mục Rollout của design doc.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library — Safe Deployments &amp; Rollback</span><span class="lc-sub">Loạt bài kỹ thuật chính thức của AWS về tự động hoá triển khai an toàn, giới hạn vùng ảnh hưởng (blast radius) và đảm bảo rollback không gãy trên production.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Chuẩn vẽ sơ đồ kiến trúc 4 cấp (Context, Containers, Components, Code) giúp sơ đồ trong design doc rõ ràng, không mơ hồ kiểu hộp-và-mũi-tên chung chung.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite &amp; node:fs)</span><span class="lc-sub">Tài liệu chính thức của mô-đun có sẵn node:sqlite và node:fs dùng để chạy bộ kiểm định Design Doc Linter và mô phỏng rollout/rollback trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — ADRs from the system designer’s seat (full method → Software Architecture)|||12.2 — ADR nhìn từ ghế người thiết kế hệ thống (bài bản → khoá Software Architecture)",
      slug: "sysd-12-2-adr",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách viết và vận hành ADR (Architecture Decision Record) từ ghế người thiết kế hệ thống bên cạnh design doc: phân tích con số chống quên quyết định, phân loại cửa hai chiều vs một chiều, giải phẫu hai ADR thật của cuongthai.com (build Docker ngoài VPS và bỏ push-to-deploy), mô phỏng có 2 cơ chế SQLite chạy thật, tự động hoá bộ kiểm định 9 chốt trên CI, và bản đồ gọn về mẫu Nygard, C4 và arc42 dẫn sang khoá Software Architecture.",
      content: `
${G12_2}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Design docs, reviews and evolving architecture</span>
<h2>Record the &ldquo;why&rdquo; next to your design doc — so nobody removes a life-saving guardrail six months later</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>, you wrote a crisp design doc to get a multi-week change approved. Six months later, that design doc is archived, a new teammate opens your repository, sees something &ldquo;weird&rdquo; — like building Docker images on a separate machine instead of on the VPS, or refusing push-to-deploy on <code>main</code> — and &ldquo;fixes&rdquo; it straight into a production outage. This lesson teaches how to use an <strong>ADR</strong> (Architecture Decision Record — a short, immutable log of one lasting decision and its <em>why</em>) from the <strong>system designer&#39;s seat</strong>: quantifying Decision Amnesia, triaging Two-way vs. One-way doors, dissecting two real ADRs from <code>cuongthai.com</code>, simulating their operational guards on SQLite (with 2 real SQLite mechanisms), automating a 9-gate ADR lifecycle validator in CI, and mapping Nygard, C4, and arc42 cleanly toward the Software Architecture course.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Software Teamwork 5.2 — Architecture Decision Records (ADR)</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-4-nguoi-viet-cu">Legacy Code 8.4 — When the original author left: ADRs</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-2-4-chon-duong-va-dung-o-dau">Deploy to VPS 2.4 — Choosing the shipping path and where to build</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">Deploy to VPS 8.5 — Building on a small live server</a>: basic ADR note-taking in team workflows and the mechanics of small-VPS builds. We do not repeat those basics here. Instead, this lesson goes deep from the <strong>system designer&#39;s seat</strong>: modeling the exact engineering-hour cost of Decision Amnesia, triaging Two-way vs. One-way doors, extracting lasting ADRs from a Design Doc with explicit <strong>Reversibility Triggers</strong>, simulating <code>cuongthai.com</code>&#39;s build-off-the-VPS and no-push-to-deploy decisions with real two-connection SQLite locking, and enforcing 9-gate ADR quality + unique-ID / supersede-graph integrity in CI.</p></div>

<div class="callout warn"><p><strong>Boundary with other courses &amp; next lessons:</strong> This lesson teaches the practical <em>system-design</em> view of ADRs — enough to defend trade-offs, prevent repeat outages, and ship Capstone 13.4. For the full formal architecture-documentation craft — deep Nygard/MADR variants, governance workflows, C4-as-code with Structurizr DSL, and the complete 12-section arc42 / ISO/IEC/IEEE 42010 standard — you will study Chapter 2 of <a href="/courses/software-architecture">Software Architecture</a> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1 C4 Model</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2 Diagrams as Code</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3 Deep ADRs</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4 arc42 &amp; ISO 42010</a> — course in progress). Inside this course, see <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a> for modular monolith vs. microservices trade-offs and <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a> for live design reviews and multi-phase migrations.</p></div>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself.</em></p>

<h3>1. Why a Design Doc alone isn&#39;t enough — &ldquo;Chesterton&#39;s Fence&rdquo; and the real job of an ADR</h3>
<p>In 1929, writer G. K. Chesterton described a rule that every senior systems engineer learns the hard way — known today as <strong>Chesterton&#39;s Fence</strong>: imagine walking down a road and finding a fence built straight across it. An impulsive reformer says, <em>&ldquo;I don&#39;t see any use for this fence — tear it down!&rdquo;</em> A wise engineer replies, <em>&ldquo;If you don&#39;t see why it was built, you are the last person who should tear it down. Go find out why it&#39;s there first; only then decide whether the original reason still holds.&rdquo;</em></p>
<p>Connect that straight back to our restaurant kitchen renovation from <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>. Your <strong>Design Doc</strong> was the 4-page renovation blueprint you handed the owner <em>before</em> knocking down walls. Once the kitchen reopened, that blueprint went into a filing cabinet. An <strong>ADR</strong> is the small brass plaque bolted permanently onto the load-bearing beam beside the stove: <em>&ldquo;Do NOT remove this steel pillar — it holds the second-floor water tank; safe to remove only if the tank is relocated.&rdquo;</em> Without the plaque, a new chef hired nine months later sees an ugly pillar taking up floor space, calls a contractor to cut it out, and floods the entire restaurant.</p>
<p>In software systems, code and Git history tell you <strong>what</strong> exists today, and occasionally <strong>how</strong> a commit changed a file. They almost never explain <strong>why</strong> you rejected the &ldquo;obvious&rdquo; standard approach — especially when your choice looks unconventional to a newcomer (like an intern or a newly hired mid-level backend dev). That missing &ldquo;why&rdquo; is the exact gap an ADR fills right beside your design doc:</p>

<table>
  <thead>
    <tr>
      <th>Artifact</th>
      <th>Primary question answered</th>
      <th>Lifespan &amp; mutability</th>
      <th>Where it lives &amp; size</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Design Doc</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>)</td>
      <td><em>&ldquo;Should we build this 4-week project, and how do we roll it out safely?&rdquo;</em></td>
      <td>Point-in-time proposal; frozen once Approved/Shipped</td>
      <td>Docs/Notion or <code>docs/design/</code> · 2–5 pages</td>
    </tr>
    <tr>
      <td><strong>ADR</strong> (this lesson)</td>
      <td><em>&ldquo;Why did we choose X over Y, what pain did we accept, and when should we revisit?&rdquo;</em></td>
      <td><strong>Immutable append-only log</strong>; never deleted, only marked <code>Superseded by ADR-XXXX</code></td>
      <td>Right inside Git at <code>docs/adr/</code> · 0.5–1 page</td>
    </tr>
    <tr>
      <td><strong>Postmortem</strong></td>
      <td><em>&ldquo;What broke on date D, what was the root cause, and what action items prevent recurrence?&rdquo;</em></td>
      <td>Incident history; often <em>triggers</em> a new ADR</td>
      <td>Incident tracker / <code>docs/incidents/</code> · 1–3 pages</td>
    </tr>
    <tr>
      <td><strong>Git Commit / PR</strong></td>
      <td><em>&ldquo;What lines changed in this diff and did tests pass?&rdquo;</em></td>
      <td>Fine-grained code history; buried after 500 commits</td>
      <td>Git history / GitHub PR · 5–30 lines</td>
    </tr>
  </tbody>
</table>

<p>From the system designer&#39;s seat, notice how four documentation layers fit together without duplicating work — each layer answers a different altitude of question:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Design Doc (Project Proposal)</span><span class="lz-v">Written <em>before</em> a multi-week project to align Goals, Non-Goals, API/schema delta, Alternatives, and Expand-Contract Rollout. Spawns 1–3 ADRs once approved.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · ADR Log (<code>docs/adr/</code>)</span><span class="lz-v">One short immutable Markdown file per lasting architectural choice: quantitative Context, rejected options, positive &amp; negative Consequences, and a measurable Reversibility Trigger.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · C4 Diagrams (Context &amp; Container)</span><span class="lz-v">Visual map of <em>what boxes exist right now</em> (users, web app, API, PostgreSQL, Redis, R2) so readers immediately see where each ADR applies.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · arc42 Overview (Optional Roof)</span><span class="lz-v">A lightweight 12-section architecture handbook (used in larger/long-lived systems) whose Section 9 points directly to your ADR log (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Software Architecture 2.4</a>, in progress).</span></div>
</div>

<h3>2. Numbers first: Decision Amnesia cost, Triage Matrix, and the 6 GB VPS math</h3>
<p>Before adopting any engineering process, put numbers on it. Writing an ADR for every minor refactor is bureaucratic waste; skipping an ADR for a surprising operational guardrail quietly burns hours in endless re-debates (&ldquo;re-litigating&rdquo;) and accidental outages when someone tears down Chesterton&#39;s Fence.</p>
<p>A fast mental model from Jeff Bezos&#39;s 2015 Amazon shareholder letter splits choices into <strong>Two-way doors</strong> and <strong>One-way doors</strong>: a <strong>Two-way door</strong> (Type 2) is cheaply reversible — walk through, see if it works, and walk back out if not (e.g., renaming a helper, tweaking a cache TTL, adding a nullable column); decide fast in a PR without an ADR. A <strong>One-way door</strong> (Type 1) is expensive or near-irreversible once shipped (e.g., picking a primary database engine, splitting prematurely into microservices, locking in a public contract or production deploy topology); slow down, compare alternatives, and write an ADR.</p>
<p>To turn that intuition into a repeatable triage rule, score each axis from <code>1</code> to <code>5</code> (write an ADR when total &ge; <code>9/15</code>):</p>
<ul>
  <li><strong>Reverse Cost (1–5):</strong> <code>1</code> = minutes / 1 PR revert (rename a function); <code>3</code> = days to a few sprints of planned migration (moving Docker builds to CI, or extracting one module out of a clean modular monolith); <code>5</code> = months of risky migration or near-irreversible (replacing a live primary database engine, or collapsing premature microservices back together).</li>
  <li><strong>Blast Radius (1–5):</strong> <code>1</code> = one file or isolated module; <code>3</code> = one service or team workflow; <code>5</code> = entire production uptime, database integrity, or every developer on the repo.</li>
  <li><strong>Surprise Factor (1–5):</strong> <code>1</code> = standard convention everyone expects; <code>3</code> = non-obvious trade-off needing brief context; <code>5</code> = looks &ldquo;wrong&rdquo; or &ldquo;backwards&rdquo; to a smart newcomer (e.g., building Docker outside the VPS, banning push-to-deploy) — extreme Chesterton&#39;s Fence risk.</li>
</ul>
<p>Notice item 5 below (&ldquo;Keep Modular Monolith&rdquo;) scores <code>3/5</code> on Reverse Cost — <em>not</em> <code>5/5</code>: keeping clean module boundaries leaves the door open to extract a single hotspot later (as EduHive&#39;s <code>ADR-0004</code> does for AIoT telemetry), whereas jumping prematurely to microservices is the true <code>5/5</code> one-way door. Yet keeping the monolith still scores <code>12/15</code> and requires an ADR because its blast radius (<code>5/5</code>) and surprise factor (<code>4/5</code>) are high.</p>
<p>In <code>chay/sysd-12-2-adr/01-uoc-luong-chi-phi-quen-quyet-dinh.mjs</code>, we model three concrete quantities with explicit, overridable assumptions: (A) the 18-month cost of <strong>Decision Amnesia</strong> vs. writing a 1-page ADR, (B) the <strong>Decision Triage Matrix</strong> above, and (C) the <strong>RAM &amp; disk headroom</strong> math behind <code>cuongthai.com</code>&#39;s <code>ADR-0001</code> (6 GB VPS vs. a separate build machine, assumed 32 GB).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-2-adr/01-uoc-luong-chi-phi-quen-quyet-dinh.mjs</span>
<span class="tok-comment">// Part A: 18-month cost of forgetting "why" vs. writing and re-reading a 1-page ADR</span>
const noAdrRelitigateH = RELITIGATE_EVENTS * RELITIGATE_HOURS_EACH;
const noAdrOutageExpectedH = ACCIDENTAL_REVERT_PROB * OUTAGE_HOURS_IF_BROKEN;
const totalNoAdrH = noAdrRelitigateH + noAdrOutageExpectedH;

const withAdrReadH = RELITIGATE_EVENTS * ADR_READ_H;
const withAdrOutageExpectedH = 0.05 * OUTAGE_HOURS_IF_BROKEN;
const totalWithAdrH = ADR_WRITE_H + ADR_REVIEW_H + withAdrReadH + withAdrOutageExpectedH;
const netSavedH = totalNoAdrH - totalWithAdrH;</code></pre>

<p>Measured by running the script on the authoring machine (macOS arm64, Node v26.8.1 — all modeling assumptions are printed transparently and can be overridden via environment variables):</p>
<div class="out">=== PHAN A: CHI PHI "QUEN QUYET DINH" (DECISION AMNESIA) TRONG 18 THANG ===
Gia dinh cong khai: Gio cong = 200,000 VND/h | Viet+review ADR = 1.50h | Tranh luan lai = 3 lan x 3.0h | Xac suat go nham rao chan = 40% (ton 5.0h xu ly)
- KHONG co ADR: tranh luan lai 9.00h + ky vong su co go nham 2.00h = 11.00h (2,200,000 VND)
- CO ADR 1 trang: viet+review 1.50h + doc lai 0.45h + rui ro du 0.25h = 2.20h (440,000 VND)
=&gt; Chenh lech rong moi quyet dinh lon: +8.80h (+1,760,000 VND)

=== PHAN B: MA TRAN PHAN LOAI QUYET DINH (KHI NAO CAN ADR, KHI NAO LA LANG PHI) ===
Quy tac: Diem rui ro = Chi phi dao nguoc (1-5) + Vung anh huong (1-5) + Tinh bat ngo voi nguoi moi (1-5). Nguong &gt;= 9 =&gt; BAT BUOC ADR.
- 1) Doi ten bien/tach ham trong 1 file Express
  Dao nguoc=1/5 | Anh huong=1/5 | Bat ngo=1/5 =&gt; Tong 3/15 -&gt; KHONG VIET ADR (chi can commit/PR description)
- 2) Them 1 cot nullable de hien thi UI phu
  Dao nguoc=2/5 | Anh huong=2/5 | Bat ngo=1/5 =&gt; Tong 5/15 -&gt; KHONG VIET ADR (chi can commit/PR description)
- 3) Build Docker o may build rieng (32 GB) thay vi tren VPS 6 GB (cuongthai.com)
  Dao nguoc=3/5 | Anh huong=4/5 | Bat ngo=5/5 =&gt; Tong 12/15 -&gt; BAT BUOC ADR (ghi ro "vi sao" + Reversibility Trigger)
- 4) Bo push-to-deploy, chi deploy bang 1 script chot SHA (cuongthai.com)
  Dao nguoc=3/5 | Anh huong=5/5 | Bat ngo=5/5 =&gt; Tong 13/15 -&gt; BAT BUOC ADR (ghi ro "vi sao" + Reversibility Trigger)
- 5) Giu Monolith + PostgreSQL cho EduHive 50 truong (chua tach Microservices)
  Dao nguoc=3/5 | Anh huong=5/5 | Bat ngo=4/5 =&gt; Tong 12/15 -&gt; BAT BUOC ADR (ghi ro "vi sao" + Reversibility Trigger)

=== PHAN C: CON SO NEN CHO ADR-0001 CUA CUONGTHAI.COM (RAM &amp; DIA VPS 6 GB VS MAY BUILD RIENG 32 GB) ===
Gia dinh minh hoa RAM: Dich vu dang chay tren VPS = 2.6 GB | Dinh build song song = 4.2 GB | Overhead pull+swap = 0.7 GB
- Phuong an A (Build ngay tren VPS 6.0 GB): tong dinh 6.8 GB -&gt; VUOT TRAN +0.8 GB =&gt; OOM KILLER (EXIT 137)!
- Phuong an B (Build o may rieng 32.0 GB, VPS chi pull+swap):
  + Tren VPS: dinh 3.3 / 6.0 GB (du dia an toan 2.7 GB)
  + Tren may build rieng: dinh 4.2 / 32.0 GB (du dia 27.8 GB)
  + Dia VPS: tranh phinh Docker build cache (tung len 7.6 GB) va su co ENOSPC (dia tut con 1.8 GB ngay 18/08/2026) tren cung dia PostgreSQL.</div>

<div class="callout warn"><p><strong>Separating real facts from modeling assumptions:</strong> In Part C, the incident numbers are <em>real</em> facts from <code>cuongthai.com</code> (single <strong>6 GB RAM</strong> VPS, Docker build cache hitting <strong>7.6 GB</strong> on the PostgreSQL disk, and free disk dropping to <strong>1.8 GB</strong> on <strong>18/08/2026</strong> causing <code>no space left on device</code>). Meanwhile, the build machine size (<code>32 GB</code>), the per-process RAM split (<code>2.6 GB</code> steady, <code>4.2 GB</code> parallel build, <code>0.7 GB</code> pull+swap) and Part A&#39;s engineering hours (<code>200,000 VND/h</code>, <code>3</code> re-debates, <code>40%</code> revert risk) are <strong>transparent modeling assumptions</strong> you can override via env vars to match your own team or server.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — &ldquo;ADR spam&rdquo; destroys the value of real ADRs.</strong> If a team writes 80 ADRs covering trivial choices (Prettier semicolons, renaming a helper function, adding a nullable UI column — items scoring <code>3–5/15</code> in Part B), nobody reads <code>docs/adr/</code> anymore. When a truly critical constraint (<code>12–13/15</code>) gets buried at <code>ADR-0074</code> between formatting bikesheds, a newcomer misses it and triggers an outage. <strong>Fix:</strong> Reserve ADRs strictly for decisions that are <strong>expensive to reverse</strong>, carry a <strong>wide blast radius</strong>, or look <strong>surprising</strong> to a smart newcomer (anything scoring <code>&gt;= 9/15</code> on the Triage Matrix).</p></div>

<h3>3. Real case study: why cuongthai.com builds Docker outside the VPS and refuses push-to-deploy</h3>
<p>Nothing makes ADRs click faster than reading two real decisions that look &ldquo;backwards&rdquo; to someone who has only read blog tutorials — until they see the actual production incidents behind them.</p>
<p>Imagine a new teammate joins <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose on one <strong>6 GB RAM VPS</strong> running Next.js, Express + TypeScript, PostgreSQL via Prisma, Redis, plus Cloudflare R2 for media — see <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Lesson 2.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Lesson 2.2</a>). On Day 1, the newcomer asks two perfectly reasonable questions:</p>
<ol>
  <li><em>&ldquo;Why are we building Docker images on a separate machine and pushing them to a registry instead of just running <code>docker compose build</code> on the VPS?&rdquo;</em></li>
  <li><em>&ldquo;Why isn&#39;t there a GitHub Actions workflow that auto-deploys whenever we push to <code>main</code>? Everyone else uses push-to-deploy!&rdquo;</em></li>
</ol>
<p>Without ADRs, the owner either spends an hour retelling six months of painful incidents from memory — or forgets one detail, gets talked into &ldquo;simplifying&rdquo; the pipeline, and hits the exact same outages all over again. Look at the real operational history of <code>cuongthai.com</code> that forced both choices:</p>
<ul>
  <li><strong>Build-on-VPS failures (driving <code>ADR-0001</code>):</strong> Parallel Docker builds on the 6 GB VPS ran out of RAM and were terminated by the Linux OOM killer (<strong>exit 137</strong>). Worse, Docker&#39;s build cache ballooned to <strong>7.6 GB</strong> on the exact same disk serving PostgreSQL. On <strong>18/08/2026</strong>, a deploy died halfway with <code>no space left on device</code> when VPS free disk plunged to <strong>1.8 GB</strong> during a Next.js build. Moving builds to a separate machine and restricting the VPS to pull-and-swap (plus a weekly GitHub Actions cron disk-cleanup job) eliminated both failure modes immediately.</li>
  <li><strong>Push-to-deploy races &amp; floating-HEAD leaks (directly driving <code>ADR-0002</code>):</strong>
    <ul>
      <li><strong>03/07/2026:</strong> Two push-triggered auto-deploy runs on <code>main</code> raced each other; the new container went live while the PostgreSQL schema still lagged behind ⇒ feed returned <strong>HTTP 500</strong>.</li>
      <li><strong>06/07/2026:</strong> Another auto-deploy race while recreating the backend container ⇒ container crashed with <code>Exited (137)</code> and left an orphan container.</li>
      <li><strong>Related risk (by design, not a dated incident):</strong> an unpinned script pushes the floating <code>HEAD</code> at push time, so commits nobody has deployed go out with it → pin the exact commit SHA at step 1.</li>
    </ul>
  </li>
  <li><strong>Related release-pipeline &amp; build-gate lessons (NOT caused by web push-to-deploy itself, but folded into the same single deploy script):</strong>
    <ul>
      <li><strong>19–20/08/2026 (desktop app release pipeline — separate from web <code>main</code> auto-deploy):</strong> Concurrent sessions triggered overlapping releases ⇒ <strong>11 version bumps in 4.5 hours</strong>, some bumped versions never shipped, and one version built twice overlapping. Why? In GitHub Actions, each <code>concurrency:</code> group keeps only <strong>1 running job and at most 1 pending job</strong>, automatically <strong>cancelling</strong> older pending runs — and with <code>cancel-in-progress: true</code> it even cancels a running deploy mid-flight! That cancellation explains why some bumped versions never shipped: <code>concurrency:</code> only serializes runs and cancels older pending jobs; it does <strong>not</strong> check business preconditions (whether a release is already running or whether a version was already published).</li>
      <li><strong>02/07/2026 (image verification):</strong> Production accidentally ran an old/half-built image missing route <code>/api/v1/gifs</code> ⇒ <strong>404</strong> → added a post-deploy smoke test blocking 404s on core GET routes.</li>
      <li><strong>18/08/2026 (base-image ABI verification):</strong> Built the backend image with the wrong Dockerfile (Alpine/musl base while the Prisma engine expected glibc) ⇒ build green, push green, swap green, then backend boot-looped and <strong>API stayed 502 for ~7 minutes</strong> → added a pre-push boot verification gate.</li>
    </ul>
  </li>
</ul>

<p>Below are complete, validator-ready versions (condensed only in wording) of the two real ADR Markdown files stored in <code>chay/sysd-12-2-adr/adrs/0001-build-docker-off-vps.md</code> and <code>0002-no-push-to-deploy.md</code>. Notice every required section — including <code>## Alternatives Considered</code> and split <code>### Positive</code> / <code>### Negative</code> subheadings — fits cleanly on one screen:</p>

<pre><code class="language-text"># ADR-0001: Build Docker images on a separate build machine instead of on the production VPS

- Status: Accepted
- Date: 2026-08-19
- Deciders: System Owner

## Context
cuongthai.com runs Cloudflare -&gt; nginx -&gt; Docker Compose on one 6 GB RAM VPS.
1. Parallel Docker builds on the 6 GB VPS hit Linux OOM killer (exit 137).
2. Docker build cache grew to 7.6 GB on the same disk serving PostgreSQL.
3. On 2026-08-18, a deploy died with "no space left on device" (free disk 1.8 GB).

## Alternatives Considered
- Option A (Rejected): Keep building on the 6 GB VPS + add 4 GB swap. Downside: swap thrashing slows live PostgreSQL/Express, and build cache still fills the Postgres disk.
- Option B (Rejected): Build on cloud CI runners on every push. Downside: cold-layer overhead and paid runner/cache cost for a solo project at current scale.
- Option C (Chosen): Build on a separate build machine, verify boot locally, push pinned images to registry, and let the VPS only pull and swap.

## Decision
Build all production Docker images on the separate build machine, verify container boot locally before push, push to registry, and restrict the 6 GB VPS strictly to pulling pre-built images and swapping containers.

## Consequences
### Positive
- Eliminates VPS OOM (exit 137) and keeps 7.6 GB+ build cache off the PostgreSQL disk.

### Negative
- Emergency hotfixes depend on the build machine being up and on its upload bandwidth; still requires pre-push ABI verification (2026-08-18 Alpine/musl vs. Prisma glibc -&gt; ~7 min 502).

## Reversibility Trigger
Move builds to dedicated cloud CI runners when &gt;= 2 engineers deploy independently without sharing one machine, or revenue justifies a dedicated build runner.</code></pre>

<pre><code class="language-text"># ADR-0002: Drop push-to-deploy on main; deploy only via a single pinned-SHA manual script

- Status: Accepted
- Date: 2026-09-24
- Deciders: System Owner

## Context
Auto-deploy on push to main and unpinned pushes caused direct outages: 2026-07-03 (race -&gt; schema lag 500), 2026-07-06 (race -&gt; Exited 137 + orphan container), and an unpinned script can push a floating HEAD with undeployed commits. Separately, on 2026-08-19/20 (desktop release pipeline), GitHub Actions concurrency: only serialized runs and cancelled older pending jobs without checking business preconditions (11 version bumps in 4.5 hours). Build/verification bugs (2026-07-02 missing /api/v1/gifs 404; 2026-08-18 Alpine/musl vs. glibc 502) motivated bundling boot and smoke gates into the same script.

## Alternatives Considered
- Option A (Rejected): Keep push-to-deploy relying only on GitHub Actions concurrency:. Downside: serializes and cancels older pending runs (or active runs if cancel-in-progress: true) without enforcing deploy-lock or version preconditions.
- Option B (Rejected): Adopt Kubernetes + ArgoCD GitOps. Downside: excessive RAM/ops overhead for a single 6 GB VPS solo product.
- Option C (Chosen): Drop push-to-deploy; run one serialized manual script with exclusive lock, pinned SHA, pre-push boot check, migration-before-swap order, and smoke tests.
- Option D (Rejected): Keep automated push-to-deploy + add an external distributed lock (Redis/DB) + pinned SHA. Downside: for a solo owner deploying infrequently, maintaining an extra lock service, lease cleanup, and CI deploy secrets adds ops overhead; deferred to the Reversibility Trigger below.

## Decision
Disable push-to-deploy on main. Execute every release through one serialized manual script with an exclusive lock, commit SHA pinned at step 1, pre-push boot check, fixed migration-before-swap order, and post-deploy smoke tests blocking 404/500.

## Consequences
### Positive
- Eliminates push-to-deploy races, floating-HEAD leaks, and unverified half-builds.

### Negative
- Extra manual step after merge; single-operator bottleneck once the team grows.

## Reversibility Trigger
Adopt Option D (automated CD) only when &gt;= 3 engineers deploy daily AND the pipeline enforces an external distributed lock (rejecting overlaps, not silently cancelling), SHA pinning, boot check, and canary gates.</code></pre>

<p>Compare the trade-offs side by side — notice that every chosen option explicitly admits what it <em>loses</em> and when to reverse course:</p>

<table>
  <thead>
    <tr>
      <th>Decision</th>
      <th>Rejected Options</th>
      <th>Chosen Option (cuongthai.com)</th>
      <th>What we give up &amp; Reversibility Trigger</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Where to build Docker?</strong> (<code>ADR-0001</code>)</td>
      <td><strong>A:</strong> Build on 6 GB VPS + swap (thrashing slows Postgres; cache still fills Postgres disk).<br><strong>B:</strong> Cloud CI runners on every push (cold-layer overhead + runner/cache billing for solo app).</td>
      <td><strong>C: Separate build machine → registry → VPS pull &amp; swap</strong></td>
      <td>Depends on that machine being up and on its upload speed. <em>Trigger:</em> &ge; 2 engineers deploying independently or budget for dedicated runner.</td>
    </tr>
    <tr>
      <td><strong>How to trigger deploy?</strong> (<code>ADR-0002</code>)</td>
      <td><strong>A:</strong> <code>git push</code> auto-deploy + GH Actions <code>concurrency:</code> (only serializes &amp; cancels older pending runs — or kills an active deploy with <code>cancel-in-progress: true</code> — without checking business preconditions).<br><strong>B:</strong> Kubernetes + ArgoCD GitOps (heavy RAM/ops cost unfit for 1 VPS of 6 GB).<br><strong>D:</strong> Keep automated CD + external lock + pinned SHA (extra lock service/secrets overhead for infrequent solo deploys).</td>
      <td><strong>C: Single manual serialized script</strong> (exclusive lock + pinned SHA + fixed order + smoke test)</td>
      <td>No instant merge-to-prod; manual step. <em>Trigger:</em> &ge; 3 devs deploying daily + Option D (external lock + SHA pin + canary/rollback CD).</td>
    </tr>
  </tbody>
</table>

<p>Together, <code>ADR-0001</code> and <code>ADR-0002</code> turn a fragile push-to-deploy habit into a deterministic 5-step pipeline where every historical failure is blocked at the earliest possible gate:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Lock &amp; Pin</span><span class="lz-t">Exclusive lock + SHA</span><span class="lz-d">Reject any overlapping deploy immediately (no silent queueing) and pin exact <code>pinned_sha</code> so later commits never leak.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Off-VPS Build</span><span class="lz-t">Separate build machine</span><span class="lz-d">Compile Next.js + Express Docker images off the 6 GB VPS so build RAM and 7.6 GB cache never touch PostgreSQL.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Pre-Push Gate</span><span class="lz-t">Boot &amp; ABI check</span><span class="lz-d">Boot the container locally before pushing to catch Alpine/musl vs. Prisma glibc mismatches (0 seconds of 502 on VPS).</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Ordered Swap</span><span class="lz-t">Migrate → Pull → Swap</span><span class="lz-d">Run backward-compatible DB migration <em>first</em>, then pull pinned image and swap container cleanly on the VPS.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Smoke &amp; Push</span><span class="lz-t">Verify 200 → Release</span><span class="lz-d">Hit core GET routes (blocking 404/500 with auto-rollback), push exact <code>pinned_sha</code>, and release the deploy lock.</span></div>
</div>

<div class="note-ct"><strong>Two more real operational ADRs inside <code>cuongthai.com</code>:</strong> The exact same pattern governs <code>cuongthai.com</code>&#39;s AI gateway and non-production sandboxing: (1) <em>AI cost guardrails</em> — route models by <strong>task</strong> (not module) via env table, keep background AI jobs <strong>OFF by default</strong>, and enforce two daily money caps (soft cuts background jobs, hard cuts all); (2) <em>Storage &amp; email sandbox</em> — so a local dev/test run can never write to the production bucket or send real email. Writing both as 1-page ADRs guarantees nobody &ldquo;cleans up that annoying sandbox check&rdquo; six months later.</div>

<h3>4. Simulating on SQLite (with 2 real SQLite mechanisms): deploy races vs. ADR-0001 &amp; ADR-0002</h3>
<p>In <code>chay/sysd-12-2-adr/03-mo-phong-tranh-chap-deploy-va-chot-adr.mjs</code>, we walk through the full ADR-0001 &amp; ADR-0002 pipeline as a <strong>scenario simulation with 2 real SQLite mechanisms</strong> running on a temporary <strong>file-backed SQLite database</strong> (<code>node:sqlite</code> <code>DatabaseSync</code>) opened by <strong>two separate connections</strong> (<code>connMain</code> and <code>connSecond</code>):</p>
<ul>
  <li><strong>Real SQLite mechanism #1 — Schema-lag HTTP 500 &amp; smoke-test rollback:</strong> In Experiment A, container <code>sha-b202</code> queries <code>feed_rank</code> before <code>ALTER TABLE</code> runs, hitting a real SQLite error <code>no such column: feed_rank</code> (reproducing the <code>03/07/2026</code> failure mode). In Experiment B, migrating first and running smoke tests passes cleanly — and setting <code>SIMULATE_MISSING_ROUTE=1</code> triggers an automatic rollback back to <code>sha-v1-stable</code>.</li>
  <li><strong>Real SQLite mechanism #2 — Two-connection lock contention (<code>BEGIN IMMEDIATE</code> + <code>PRIMARY KEY</code>):</strong> Using two separate connections to the same SQLite file with <code>PRAGMA busy_timeout = 0</code>, while <code>connMain</code> holds an uncommitted <code>BEGIN IMMEDIATE</code> write transaction, <code>connSecond</code> attempting <code>BEGIN IMMEDIATE</code> fails immediately with a real SQLite <code>database is locked</code> error. After <code>connMain</code> commits the lock row, <code>connSecond</code> trying to insert into <code>deploy_locks (env PRIMARY KEY)</code> fails with a real <code>UNIQUE constraint failed: deploy_locks.env</code> error.</li>
  <li><strong>Modeled scenario steps (not real OS/Docker execution):</strong> The RAM comparison (<code>6.8 &gt; 6.0 GB</code> OOM threshold), pre-push ABI check (<code>musl-alpine != glibc</code>), and pinned SHA vs. floating-HEAD 26-commit leak are lightweight modeled steps included so you can trace the full 5-step deploy order end to end without needing a live 6 GB VPS or Docker daemon.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-2-adr/03-mo-phong-tranh-chap-deploy-va-chot-adr.mjs</span>
<span class="tok-comment">// Real two-connection contention on one file-backed SQLite DB (PRAGMA busy_timeout = 0)</span>
connMain.exec(&#39;BEGIN IMMEDIATE&#39;);
connMain
  .prepare(&quot;INSERT INTO deploy_locks (env, holder_sha, acquired_at) VALUES (&#39;prod&#39;, ?, &#39;2026-12-14T10:00:00Z&#39;)&quot;)
  .run(pinnedSha);

try {
  connSecond.exec(&#39;BEGIN IMMEDIATE&#39;); <span class="tok-comment">// real SQLite contention -&gt; throws "database is locked"</span>
} catch (err) {
  immediateContentionErr = err.message;
}
connMain.exec(&#39;COMMIT&#39;); <span class="tok-comment">// afterwards, a second INSERT hits real "UNIQUE constraint failed: deploy_locks.env"</span></code></pre>

<p>Real output from running Demo 3 on the authoring machine (macOS arm64, Node v26.8.1 — note: SQLite is used here for local two-connection reproducibility; in PostgreSQL production, use <code>pg_try_advisory_lock</code> or a single-row lock table with a lease timestamp so a crashed script cannot hold the lock forever):</p>
<div class="out">=== THI NGHIEM A: PUSH-TO-DEPLOY + BUILD TREN VPS 6 GB (KHONG CO ADR-0001 &amp; ADR-0002) ===
1) [SQLITE THAT] Push #1 (sha-a101) va Push #2 (sha-b202) dua nhau khong khoa:
   - Feed request sau khi sha-b202 trao truoc migration -&gt; HTTP 500: Loi truy van feed: no such column: feed_rank
     (Tai hien su co 03/07/2026: schema CSDL di sau anh moi -&gt; 500)
2) [MO HINH HOA] Build container song song ngay tren VPS (6.0 GB RAM):
   - RAM uoc tinh = 6.8 GB &gt; 6.0 GB =&gt; Vuot tran RAM (kich ban OOM Killer Exited 137)
3) [MO HINH HOA] Script cu day theo git push HEAD luc cuoi thay vi chot sha-b202:
   - Kich ban: 26 commit chua deploy bi day nham len GitHub (tinh huong gia dinh).

=== THI NGHIEM B: AP DUNG ADR-0001 (BUILD MAY RIENG) + ADR-0002 (1 SCRIPT CHOT SHA + KHOA 2 KET NOI) ===
1) [SQLITE THAT] Ket noi #1 (connMain, pinned_sha=sha-a101) giu khoa BEGIN IMMEDIATE; ket noi #2 (connSecond) chen cung luc -&gt; BI TU CHOI NGAY (database is locked)
2) [SQLITE THAT] Sau khi connMain COMMIT dong khoa, connSecond (sha-b202) thu chiem khoa -&gt; BI TU CHOI NGAY (UNIQUE constraint failed: deploy_locks.env)
3) [MO HINH HOA] Build o may rieng: 4.2/32.0 GB OK | Dinh RAM VPS luc pull+swap: 3.3/6.0 GB (du dia 2.7 GB)
4) [MO HINH HOA] Pre-push boot check: chan anh lech ABI (musl-alpine != glibc) truoc khi push -&gt; tranh lap 502 tren VPS.
5) [SQLITE THAT] Migrate truoc -&gt; Swap -&gt; Smoke-test: HTTP 200 (Tat ca 3 route tra 200 (anh sha-a101))
6) [MO HINH HOA] Day len GitHub dung commit da chot (sha-a101, khong day HEAD troi noi) -&gt; 0 commit chua deploy bi lot.
7) [SQLITE THAT] Nha khoa deploy (active_locks doc tu connSecond = 0)
Ket thuc mo phong: 2 co che SQLite chay that (loi schema 500 + khoa 2 ket noi BEGIN IMMEDIATE/PRIMARY KEY) hoat dong dung; cac buoc RAM/ABI/SHA da mo hinh hoa tron chuoi.</div>

<h3>5. The compact map: Nygard template, ADR lifecycle, C4, and arc42 (→ Software Architecture Ch2)</h3>
<p>You do not need a 300-page architecture textbook to write sharp ADRs during system design — you only need four clean building blocks and a clear sense of where to go deeper later in <a href="/courses/software-architecture">Software Architecture Chapter 2</a> (course in progress):</p>

<h4>A. The Nygard template (+ 2 system-designer upgrades)</h4>
<p>In 2011, architect <strong>Michael Nygard</strong> popularized the lightweight ADR format in his essay <em>Documenting Architecture Decisions</em>: five plain Markdown headings — <strong>Title</strong>, <strong>Status</strong>, <strong>Context</strong>, <strong>Decision</strong>, and <strong>Consequences</strong>. From the system designer&#39;s seat, we add two high-leverage sections (<strong>Alternatives Considered</strong> and <strong>Reversibility Trigger</strong>) so every ADR carries numbers and an expiration condition:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Title + Metadata (ID, Status, Date, Supersedes)</div><div class="lz-nsub">Sequential immutable ID (<code>ADR-0001</code>) and a verb phrase stating the choice (never vague like &ldquo;Database thoughts&rdquo;).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Context (with real numbers &amp; constraints)</div><div class="lz-nsub">Traffic (QPS/events/s), hardware limits (6 GB VPS), team size, budget, and real incident dates that force a decision right now.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternatives Considered (System-Designer upgrade)</div><div class="lz-nsub">At least 2 serious options evaluated — including why the rejected option lost on cost, latency, correctness, or ops load.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Decision + Balanced Consequences (Positive AND Negative)</div><div class="lz-nsub">One clear active-voice decision, followed honestly by what gets better <em>and</em> what new pain/risk we knowingly accept.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Reversibility Trigger (System-Designer upgrade)</div><div class="lz-nsub">The exact metric (e.g., <code>&gt; 500 events/s</code>, <code>p99 &gt; 250 ms</code>, or <code>&gt;= 3 teams</code>) that tells future engineers: &ldquo;Now it is time to supersede this ADR.&rdquo;</div></div></div>
</div>

<h4>B. The ADR Lifecycle (append-only history, like an accounting ledger)</h4>
<p>Remember the double-entry ledger from <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>: you never erase yesterday&#39;s ledger row — you post a new entry. ADRs work the exact same way:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">State 1</span><span class="lz-t">Proposed</span><span class="lz-d">Open in a Pull Request under <code>docs/adr/</code> for peer review alongside (or right after) the Design Doc.</span></div>
<div class="lz-step"><span class="lz-k">State 2</span><span class="lz-t">Accepted</span><span class="lz-d">Merged into <code>main</code>. Becomes binding system history — never silently rewritten or deleted.</span></div>
<div class="lz-step"><span class="lz-k">State 3a</span><span class="lz-t">Deprecated</span><span class="lz-d">The underlying feature or system was retired, so the decision no longer applies (file stays for historical context).</span></div>
<div class="lz-step"><span class="lz-k">State 3b</span><span class="lz-t">Superseded by ADR-XXXX</span><span class="lz-d">Scale crossed the Reversibility Trigger! Create a <em>new</em> ADR with <code>Supersedes: ADR-0003</code> and stamp the old one <code>Superseded by ADR-0004</code>.</span></div>
</div>

<p>Real-world systems follow this exact supersede chain over years. For example, in Discord&#39;s official engineering blog posts (<em>How Discord Stores Billions of Messages</em>, 2017, and <em>How Discord Stores Trillions of Messages</em>, 2023 — covered in detail in <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>), Discord did not make a &ldquo;stupid mistake&rdquo; choosing MongoDB early on or Cassandra in 2017; each database matched the scale and engineering constraints of its era, and each migration superseded the previous choice once real operational pain crossed a threshold. In our EduHive capstone project, <code>ADR-0003</code> (single-VPS modular monolith for 1–10 universities) stays preserved in Git when 50-university AIoT telemetry crosses <code>500 events/s</code> and <code>ADR-0004</code> supersedes it by decoupling only the telemetry ingestion path into a queue + time-series store.</p>

<h4>C. C4 Model &amp; arc42 — how they pair with ADRs</h4>
<ul>
  <li><strong>C4 Model (Simon Brown — <a href="https://c4model.com/" target="_blank" rel="noopener">c4model.com</a>):</strong> Think of C4 like Google Maps zoom levels for software architecture (<a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do">Legacy Code 2.5</a> already introduced drawing C4 Context/Container while reading code):
    <ul>
      <li><strong>Level 1 — System Context:</strong> Who uses the system and which external systems it talks to (e.g., <em>Learner &amp; Admin → <code>cuongthai.com</code> → Cloudflare R2 &amp; LLM Gateway</em>).</li>
      <li><strong>Level 2 — Container:</strong> Separately deployable/runnable units (<em>Cloudflare/nginx, Next.js container, Express API container, PostgreSQL, Redis, Home Build PC</em>). <strong>From the system designer&#39;s seat, Levels 1 &amp; 2 are the diagrams you attach beside your Design Doc and ADRs</strong> — they immediately show <em>where</em> <code>ADR-0001</code> and <code>ADR-0002</code> live.</li>
      <li><strong>Level 3 — Component &amp; Level 4 — Code:</strong> Internal modules inside Express/Spring Boot (Level 3) and class-level diagrams (Level 4). Structurizr DSL models C4 <strong>Levels 1–3</strong> as code; Level 4 (Code) diagrams are rarely maintained by hand because code changes too fast and are typically generated straight from source code by an IDE or UML tool (covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Software Architecture 2.1</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a>, in progress).</li>
    </ul>
  </li>
  <li><strong>arc42 (Gernot Starke &amp; Peter Hruschka):</strong> A pragmatic, open 12-section architecture documentation template used widely in European and enterprise Java/Spring Boot teams. You do <em>not</em> need all 12 sections for a small startup — just know where your work fits: Section 3 is System Context (C4 L1), Section 5 is Building Blocks (C4 L2–L3), Section 6 is Runtime View, and <strong>Section 9 is Architecture Decisions (your ADR log)</strong>! Full arc42 and ISO/IEC/IEEE 42010 views/viewpoints are covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Software Architecture 2.4</a> (in progress).</li>
</ul>

<h4>D. Automating ADR quality &amp; supersede-graph checks in CI (Demo 2)</h4>
<p>Humans forget to list negative consequences, leave dangling <code>Supersedes: ADR-9999</code> links, or accidentally merge two PRs with duplicate ADR numbers (e.g., <code>0006-a.md</code> and <code>0006-b.md</code>). In <code>chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs</code>, we run a <strong>9-gate ADR Validator &amp; Lifecycle Graph Checker</strong> (<code>A01</code>–<code>A09</code>, where <code>A09</code> hard-blocks duplicate ADR numbers and any failing ADR sets <code>process.exitCode = 1</code> so CI genuinely turns red) across all 5 Markdown ADRs in <code>chay/sysd-12-2-adr/adrs/</code> — including a deliberately broken &ldquo;marketing ADR&rdquo; (<code>0005-bad-marketing-adr.md</code>) that has zero numbers, zero rejected options, zero downsides, and a dangling supersede link:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs</span>
<span class="tok-comment">// Gates A05 (balanced trade-offs), A06 (Reversibility Trigger), A07 (supersede link), A09 (unique ADR ID), + exit code 1</span>
{ id: &#39;A05&#39;, name: &#39;Consequences can bang (co CA Positive va Negative)&#39;, weight: 15, pass: hasPositive &amp;&amp; hasNegative },
{ id: &#39;A06&#39;, name: &#39;Co Reversibility Trigger (nguong doi y dinh luong)&#39;, weight: 15, pass: hasTriggerCondition },
{ id: &#39;A07&#39;, name: &#96;Lien ket Supersedes/Superseded-By 2 chieu hop le (&#36;{linkNote})&#96;, weight: 10, pass: linkOk },
{ id: &#39;A09&#39;, name: &#96;So ADR duy nhat trong thu muc — chan cung (&#36;{uniqueNote})&#96;, weight: 5, pass: uniqueId },
<span class="tok-comment">// At end of script: fail CI with non-zero exit code when any ADR is rejected</span>
if (rejectedDrafts.length &gt; 0) process.exitCode = 1;</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1 — note that the process exits with code <code>1</code> specifically because <code>ADR-0005</code> fails; a static validator checks structural completeness, ID uniqueness, and link integrity, while human reviewers still verify whether the technical reasoning and numbers are truthful):</p>
<div class="out">=== KIEM DINH CHAT LUONG ADR &amp; DO THI VONG DOI (5 tep) ===

[ADR-0001] 0001-build-docker-off-vps.md — 100/100 (DAT CHUAN MERGE)
  Status: Accepted | Date: 2026-08-19
  [ALL PASS] Qua ca 9 chot he thong.

[ADR-0002] 0002-no-push-to-deploy.md — 100/100 (DAT CHUAN MERGE)
  Status: Accepted | Date: 2026-09-24
  [ALL PASS] Qua ca 9 chot he thong.

[ADR-0003] 0003-eduhive-single-vps-monolith.md — 100/100 (DAT CHUAN MERGE)
  Status: Superseded by ADR-0004 | Date: 2026-10-01
  [ALL PASS] Qua ca 9 chot he thong.

[ADR-0004] 0004-eduhive-decouple-iot-telemetry.md — 100/100 (DAT CHUAN MERGE)
  Status: Accepted | Date: 2026-12-10
  [ALL PASS] Qua ca 9 chot he thong.

[ADR-0005] 0005-bad-marketing-adr.md — 30/100 (TU CHOI (CAN SUA))
  Status: Accepted | Date: 2026-12-12
  [FAIL -15d] A02: Context co bang chung/so lieu cu the
  [FAIL -15d] A03: Co &gt;= 2 phuong an va it nhat 1 phuong an da LOAI
  [FAIL -15d] A05: Consequences can bang (co CA Positive va Negative)
  [FAIL -15d] A06: Co Reversibility Trigger (nguong doi y dinh luong)
  [FAIL -10d] A07: Lien ket Supersedes/Superseded-By 2 chieu hop le (Supersedes tro toi ADR-9999 khong ton tai)

=== CHI MUC &amp; DO THI VONG DOI ADR ===
- ADR-0001 | Accepted                | 100/100 | DAT CHUAN MERGE (hieu luc doc lap)
- ADR-0002 | Accepted                | 100/100 | DAT CHUAN MERGE (hieu luc doc lap)
- ADR-0003 | Superseded by ADR-0004  | 100/100 | DAT CHUAN MERGE --(thay the boi)--&gt; ADR-0004
- ADR-0004 | Accepted                | 100/100 | DAT CHUAN MERGE &lt;--(thay the cho)-- ADR-0003
- ADR-0005 | Accepted                |  30/100 | TU CHOI (CAN SUA) &lt;--(thay the cho)-- ADR-9999

Tong ket: Hieu luc &amp; dat chuan = [ADR-0001, ADR-0002, ADR-0004] | Lich su da thay the (giu nguyen, KHONG xoa) = [ADR-0003] | Bi chan o CI = [ADR-0005]
Exit code: 1 (chan merge tren CI vi co 1 ADR khong dat chuan)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — &ldquo;Marketing ADRs&rdquo; and silent rewrites.</strong> Two bad habits ruin ADR repos fast: (1) writing an ADR like a sales pitch (&ldquo;Positive: scalable and looks great on CVs&rdquo;, zero downsides — exactly what gate <code>A05</code> just caught on <code>ADR-0005</code>), and (2) editing an existing <code>Accepted</code> ADR in place when requirements change, erasing why earlier code was written that way. <strong>Fix:</strong> Never approve an ADR without at least one concrete negative consequence and a measurable Reversibility Trigger; when a choice changes, always add a new numbered ADR with <code>Supersedes: ADR-XXXX</code> and only update the old file&#39;s <code>Status</code> line.</p></div>

<h3>6. Attacker &amp; failure-mode lens, plus 5 &ldquo;What if…?&rdquo; scenarios</h3>
<p>Architecture records live in Git — and sometimes get exposed in public repos, contractor handoffs, or incident audits. Think through three security and governance failure modes before committing your first ADR:</p>
<ul>
  <li><strong>Risk 1 — Information disclosure through architecture docs:</strong> An engineer pastes production VPS IP addresses, internal subnet ranges, R2 bucket names, or step-by-step details of an unpatched rate-limit bypass into <code>docs/adr/</code> to &ldquo;give full context.&rdquo; If the repo is public, open-sourced later, or accessed by a compromised laptop, attackers receive a ready-made reconnaissance map. <strong>Defense:</strong> Record <em>abstract topology, capacities, and invariants</em> (e.g., &ldquo;single 6 GB RAM VPS&rdquo;, &ldquo;object storage bucket isolated via sandbox env&rdquo;) — never hostnames/IPs, secrets, credentials, or live exploit steps.</li>
  <li><strong>Risk 2 — Silent guardrail erosion (careless or malicious tampering):</strong> To &ldquo;unblock a Friday release,&rdquo; someone deletes or edits the ADR enforcing non-production R2/email sandboxing or hard daily AI cost caps. Without review controls, a critical financial or security boundary disappears quietly. <strong>Defense:</strong> Add <code>CODEOWNERS</code> for <code>docs/adr/</code> <em>and</em> enforce it via GitHub <strong>Branch Protection / Repository Rulesets</strong> with <strong>&ldquo;Require review from Code Owners&rdquo;</strong> enabled, paired with disabling admin bypass (turning on <strong>&ldquo;Do not allow bypassing the above settings&rdquo;</strong> in Branch Protection or omitting admins from the Ruleset bypass list) if you also want to block repo owners from self-merging, plus setting the <code>adr-lint</code> CI job (Demo 2, configured without a <code>paths:</code> filter so every PR reports a status) as a <strong>Required status check</strong> — because <code>CODEOWNERS</code> alone only requests reviewers and blocks nothing.</li>
  <li><strong>Risk 3 — &ldquo;ADR laundering&rdquo; (post-hoc rubber-stamping):</strong> A developer silently deploys an unreviewed MongoDB cluster or turns push-to-deploy back on, then opens an ADR PR two weeks later marked <code>Accepted</code> to fake team consensus. <strong>Defense:</strong> New ADRs must open in <code>Proposed</code> status <em>before</em> the corresponding infrastructure PR merges; reviewers check timestamps and real rejected alternatives.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — mistaking &ldquo;immutable ADR&rdquo; for &ldquo;frozen architecture.&rdquo;</strong> Some juniors refuse to write ADRs because they think &ldquo;once it&#39;s Accepted, we can never change our mind!&rdquo; That is backwards. Immutability applies only to the <strong>historical record</strong> (just like a Git commit or accounting entry). The <strong>system</strong> is expected to evolve — and writing a clear Reversibility Trigger makes changing direction <em>easier</em> and less emotional because the team agreed in advance what metric unlocks the next stage.</p></div>

<p>Stress-test your ADR practice against five everyday <strong>&ldquo;What if…?&rdquo;</strong> questions:</p>
<ol>
  <li><strong>What if the build machine dies or loses power at 11 PM during a P0 outage on <code>cuongthai.com</code>?</strong> Because <code>ADR-0001</code> explicitly recorded this exact <em>Negative</em> consequence, you plan the fallback ahead of time: keep a documented emergency break-glass build profile (e.g., an on-demand cloud runner or secondary laptop with the same pinned Dockerfile + pre-push glibc boot check) and roll back immediately to the previous pinned image digest already cached in the registry instead of trying to compile live on the 6 GB VPS.</li>
  <li><strong>What if two engineers open conflicting ADRs in the same sprint (both picking <code>ADR-0006</code>)?</strong> Do <em>not</em> rely on Git merge conflicts: the two PRs usually pick different slugs (<code>0006-a.md</code> and <code>0006-b.md</code>), so Git merges both cleanly and silently leaves two <code>ADR-0006</code> files in <code>docs/adr/</code>! <strong>Defense:</strong> Enforce unique ADR IDs in CI (gate <code>A09</code> in Demo 2 hard-fails with exit code <code>1</code> whenever two files share an ID) or assign final numbers only at merge time (use <code>NNNN-slug.md</code> in draft PRs and renumber right before merge).</li>
  <li><strong>What if an ADR&#39;s Reversibility Trigger fires (e.g., EduHive AIoT sensors cross 500 events/s)?</strong> Celebrate — the ADR did its job! Open a new <code>Proposed</code> ADR (<code>ADR-0004</code>) with fresh measured metrics, reference <code>Supersedes: ADR-0003</code>, and once merged, update only the status header of <code>ADR-0003</code> to <code>Superseded by ADR-0004</code>.</li>
  <li><strong>What if a client or capstone defense jury asks 6 months later: &ldquo;Why didn&#39;t you use microservices / Kubernetes?&rdquo;</strong> Instead of stumbling defensively, you open <code>ADR-0003</code> (and <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a>), show the 3-person team size, <code>~2,400 bookings/day</code>, <code>&lt; 50 events/s</code>, <code>~20–40 USD/month</code> budget, and the exact Reversibility Trigger (even later at 50 universities in <code>ADR-0004</code>, core bookings only peak at <code>~2.1 bookings/s</code>). Instant senior-level credibility.</li>
  <li><strong>What if you inherit a legacy project during an internship with zero ADRs and the previous dev already quit?</strong> Do not guess and rip code out. Perform &ldquo;archaeology&rdquo; via Git logs, incident tickets, and stakeholder interviews (<a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-4-nguoi-viet-cu">Legacy Code 8.4</a>), then write a retroactive <code>ADR-0001</code> noting explicitly in Context: <em>&ldquo;Recorded retroactively on YYYY-MM-DD based on existing production behavior and incident logs.&rdquo;</em></li>
</ol>

<h3>7. How companies actually do this</h3>
<p>Across both product engineering teams and outsourcing projects (or your own team capstone), teams that make ADRs stick follow three simple habits:</p>
<ul>
  <li><strong>Co-locate ADRs inside the Git repository at <code>docs/adr/</code>:</strong> Wiki pages rot because engineers forget to update Confluence when changing code. Keeping <code>docs/adr/0001-….md</code> in Git means ADRs travel with branches, appear in Pull Request diffs, link directly from code comments (<code>// See docs/adr/0002-no-push-to-deploy.md</code>), and show up in <code>git grep</code>.</li>
  <li><strong>Guard with <code>CODEOWNERS</code> + Branch Protection + a required CI check:</strong> Important nuance: a <code>CODEOWNERS</code> file <em>alone</em> only auto-requests reviewers and blocks nothing (a repo owner or collaborator can still self-merge). To make it a real gate on GitHub, configure <strong>Branch Protection / Repository Rulesets</strong> on <code>main</code> with: (1) <strong>&ldquo;Require review from Code Owners&rdquo;</strong> — paired with the separate admin-bypass lock (<strong>&ldquo;Do not allow bypassing the above settings&rdquo;</strong> in Branch Protection or omitting admins from the Ruleset bypass list) if you also want to block repo owners, and (2) mark the <code>adr-lint</code> job below as a <strong>Required status check</strong>. <strong>Critical CI detail:</strong> do <em>not</em> add a <code>paths:</code> filter to <code>on.pull_request</code> when a job is a Required status check — otherwise any PR that does not touch <code>docs/adr/</code> never triggers the workflow and stays stuck at <code>Expected — Waiting for status</code> forever, blocking every merge in the repo. Omit <code>paths:</code> so <code>adr-lint</code> always runs and lets the validator decide whether any ADRs need checking (it exits <code>0</code> cleanly if <code>docs/adr</code> has no failing or missing files; if you prefer keeping a <code>paths:</code> filter, do not mark that job as Required directly). Because Demo 2 sets <code>process.exitCode = 1</code> whenever any ADR fails the 9 gates, a broken or duplicate-ID ADR turns the check red and blocks merge automatically. Below is an illustrative GitHub Actions workflow and <code>CODEOWNERS</code> snippet (<em>not executed here because the authoring sandbox has no live GitHub runner; the exact validator command runs locally in Demo 2 above — in your own repo, you can also copy it to <code>scripts/check-adrs.mjs</code></em>):</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># Illustrative .github/workflows/adr-check.yml (not executed here; runs Demo 2 validator, exits 1 on failure)</span>
<span class="tok-comment"># Intentionally NO paths: filter — because adr-lint is a Required status check, it must run on every PR</span>
<span class="tok-comment"># so PRs outside docs/adr/ never hang at &quot;Expected — Waiting for status&quot;.</span>
<span class="tok-comment"># In your own repo, either point to this script or copy it to scripts/check-adrs.mjs</span>
name: Validate ADRs
on:
  pull_request:
jobs:
  adr-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Run 9-gate ADR quality &amp; lifecycle graph check
        run: node chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs docs/adr

<span class="tok-comment"># Illustrative .github/CODEOWNERS (pair with Branch Protection/Ruleset:</span>
<span class="tok-comment"># &quot;Require review from Code Owners&quot; + disable admin bypass if needed + required check &quot;adr-lint&quot;)</span>
<span class="tok-comment"># /docs/adr/   @tech-lead @system-owner</span></code></pre>

<ul>
  <li><strong>Bridge Product and Outsourcing:</strong> In outsourcing projects with strict BD/DD spreadsheets, clients frequently rotate PMs or question past choices during UAT (&ldquo;Why doesn&#39;t the app auto-deploy on commit?&rdquo; or &ldquo;Why is telemetry stored separately from bookings?&rdquo;). Keeping a clean <code>docs/adr/</code> folder (even 5–8 files across a whole project, each 1 page) turns emotional blame into an objective 2-minute lookup. For solo builders (<a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Team Project 5.1</a>), ADRs are letters to your future self — because six months from now, <em>you</em> are the newcomer who forgot why that guardrail exists!</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — &ldquo;What is an ADR, and how is it different from a Design Doc or a Git commit message?&rdquo;</strong>
    <br><em>Sample answer:</em> An ADR (Architecture Decision Record) is a short, immutable 0.5–1 page Markdown file in Git that records the <em>why</em> behind one lasting architectural choice: its Context with numbers, rejected alternatives, positive and negative consequences, and when to revisit. A Design Doc is a larger 2–6 page proposal written before a multi-week project (covering API, schema, rollout, rollback) that often spawns 1–3 ADRs; a Git commit message only explains a small code diff and gets buried after hundreds of commits.
    <br><em>&ldquo;Why&rdquo; follow-up:</em> &ldquo;Why should you never delete an outdated ADR?&rdquo; → Because deleting it causes Decision Amnesia: future engineers won&#39;t know why earlier code or constraints existed and may repeat an old outage. Mark it <code>Superseded by ADR-XXXX</code> instead.
    <br><em>Common mistake:</em> Saying an ADR is a 20-page architecture document or a log of every daily code change.</li>
  <li><strong>1–2 years — &ldquo;Give a real example of an unconventional decision you made (or would document) in an ADR, including its negative consequences.&rdquo;</strong>
    <br><em>Sample answer:</em> On <code>cuongthai.com</code> (running on a single 6 GB RAM VPS), we documented two ADRs: building Docker images on a separate build machine instead of on the VPS (after parallel VPS builds hit Linux OOM exit 137, cache grew to 7.6 GB on the Postgres disk, and disk hit 1.8 GB <code>ENOSPC</code>), and disabling push-to-deploy in favor of one serialized pinned-SHA script (after racing auto-deploys caused schema-lag 500s and orphan containers). We explicitly documented the downsides — dependence on the build machine for hotfixes and an extra manual release step — plus clear Reversibility Triggers (e.g., moving to dedicated CI/CD once &ge; 2–3 engineers deploy daily with hard locking).
    <br><em>&ldquo;Why&rdquo; follow-up:</em> &ldquo;Why didn&#39;t GitHub Actions <code>concurrency:</code> alone solve your push-to-deploy race?&rdquo; → Because each <code>concurrency:</code> group only keeps 1 running job + at most 1 pending job and cancels older pending runs (or even cancels an active deploy mid-flight if <code>cancel-in-progress: true</code>). It only serializes and cancels pending runs — it does <em>not</em> check business preconditions (whether a release is already active or a version was already published), nor does it enforce pinned SHAs, pre-push boot checks, or migration-before-swap order.
    <br><em>Common mistake:</em> Listing only positives (&ldquo;our choice is cleaner and faster&rdquo;) with zero trade-offs or numbers.</li>
  <li><strong>3+ years — &ldquo;How do you decide which decisions deserve an ADR vs. which ones are bureaucracy, and how do you keep ADRs alive in a growing repo?&rdquo;</strong>
    <br><em>Sample answer:</em> Use a triage rule based on reversibility cost, blast radius, and surprise factor (Two-way vs. One-way doors — e.g., cheap PR-revert changes skip ADRs while hard-to-reverse or high-surprise choices require one): trivial refactors or easily reversed UI tweaks stay in PR descriptions; database engines, deployment topology, consistency boundaries, and non-obvious operational guardrails require an ADR. Keep ADRs alive by storing them in <code>docs/adr/</code> right beside code, enforcing <code>CODEOWNERS</code> via Branch Protection (&ldquo;Require review from Code Owners&rdquo;, plus disabling admin bypass where needed) and a required 9-gate CI status check (<code>adr-lint</code>, without a <code>paths:</code> filter so PRs outside <code>docs/adr/</code> never hang waiting for status; checking unique IDs and bidirectional <code>Supersedes</code> links), and linking active ADRs from C4 Container diagrams and PR templates.
    <br><em>&ldquo;Why&rdquo; follow-up:</em> &ldquo;Where do C4 and arc42 fit next to ADRs?&rdquo; → C4 Level 1–2 diagrams show the current system map (<em>what</em> exists), ADRs explain <em>why</em> key choices in that map were made, and arc42 provides an optional 12-section handbook structure where Section 9 indexes the ADR log.
    <br><em>Common mistake:</em> Putting ADRs in an external Word/Confluence folder disconnected from Git and PR review, where they immediately go stale.</li>
  <li><strong>Senior / Staff — &ldquo;Six months after approving an ADR, metrics cross your Reversibility Trigger — or a vocal engineer insists on reversing an ADR even though the trigger hasn&#39;t fired. How do you handle both cases?&rdquo;</strong>
    <br><em>Sample answer:</em> When the quantitative trigger fires (e.g., EduHive AIoT telemetry exceeds 500 events/s and pushes booking p99 past 250 ms), we open a new <code>Proposed</code> ADR backed by fresh production metrics, supersede the old ADR cleanly without erasing it, and execute a phased migration. When someone wants to reverse an ADR <em>without</em> hitting the trigger, the ADR depersonalizes the debate: we ask what new evidence (cost, incident, latency, or team constraint) invalidated the original Context. If real new evidence exists, we write a new superseding ADR; if it is pure preference (&ldquo;Kubernetes looks cooler&rdquo;), the ADR saves hours of circular debate.
    <br><em>&ldquo;Why&rdquo; follow-up:</em> &ldquo;What security mistake do teams make when putting ADRs in Git?&rdquo; → Leaking internal IPs, credentials, or unpatched exploit paths into architecture context; ADRs should document threat classes and invariants, never secrets.
    <br><em>Common mistake:</em> Treating an old ADR as sacred dogma even after traffic grew 10&times;, OR letting anyone silently override an ADR without writing down the new trade-offs.</li>
</ol>

<h3>9. Run it step by step on your machine</h3>
<p>All three demos use only built-in Node.js modules (zero <code>npm install</code>, zero external network calls). On Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> runs with no flags (on Node 22.5–22.12, add <code>--experimental-sqlite</code> right after <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Model Decision Amnesia cost, Triage Matrix, and 6 GB VPS vs. separate build machine RAM math</span>
node chay/sysd-12-2-adr/01-uoc-luong-chi-phi-quen-quyet-dinh.mjs

<span class="tok-comment"># 2. Validate 5 real ADR files across 9 gates (exits with code 1 because ADR-0005 is blocked!)</span>
node chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs

<span class="tok-comment"># 3. Simulate deploy races vs. 2-connection SQLite lock (BEGIN IMMEDIATE/PRIMARY KEY) + smoke test</span>
node chay/sysd-12-2-adr/03-mo-phong-tranh-chap-deploy-va-chot-adr.mjs</code></pre>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3 (Modular monolith vs. microservices, honestly)</a>, we apply this exact trade-off discipline to the most debated architectural ADR in backend engineering. Then <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lesson 12.5 (🧪 Lab Chapter 12 + 🛠 Project Milestone 12)</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Lesson 13.4 (Capstone Defense)</a> require you to submit and defend a complete Design Doc paired with <strong>3 ADRs</strong> for your own project.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test the Decision Amnesia model for a higher-turnover team:</strong> Run <code>DEV_RATE_VND=300000 RELITIGATE_EVENTS=5 OUTAGE_HOURS_IF_BROKEN=8 node chay/sysd-12-2-adr/01-uoc-luong-chi-phi-quen-quyet-dinh.mjs</code>. Compare the new net savings (<code>+15.55h</code> / <code>+4,665,000 VND</code> per major decision over 18 months) against the default run (<code>+8.80h</code> / <code>+1,760,000 VND</code>), and explain why high onboarding turnover multiplies the ROI of ADRs.</li>
  <li><strong>Trigger the 02/07/2026 missing-route 404 inside Demo 3:</strong> Run <code>SIMULATE_MISSING_ROUTE=1 node chay/sysd-12-2-adr/03-mo-phong-tranh-chap-deploy-va-chot-adr.mjs</code>. Observe Steps 1–2 rejecting <code>connSecond</code> with real SQLite errors (<code>database is locked</code> and <code>UNIQUE constraint failed: deploy_locks.env</code>), and Step 5 catching <code>HTTP 404: Thieu route /api/v1/gifs tren anh sha-a101</code> then automatically rolling back to <code>sha-v1-stable</code> (<code>HTTP 200 OK!</code>). Explain why the rollback succeeded even though <code>ALTER TABLE posts ADD COLUMN feed_rank</code> had already run.</li>
  <li><strong>Repair the rejected &ldquo;marketing ADR&rdquo; (<code>0005-bad-marketing-adr.md</code>):</strong> Copy <code>chay/sysd-12-2-adr/adrs/0005-bad-marketing-adr.md</code> to <code>/tmp/0005-fixed-adr.md</code>. Remove the dangling <code>- Supersedes: ADR-9999</code> line, rewrite <code>Context</code> with real load/cost numbers, add <code>## Alternatives Considered</code> (&ge; 2 options with at least 1 <code>Rejected</code>), add <code>### Negative</code> under <code>## Consequences</code>, and add a quantitative <code>## Reversibility Trigger</code>. Validate it with <code>node chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs /tmp/0005-fixed-adr.md</code>.</li>
  <li><strong>Draft 1 real ADR for your own project (LabFlow AI or your team project):</strong> Pick one decision scoring <code>&gt;= 9/15</code> on the Triage Matrix (for example: why you chose Cloudflare R2 over S3, or why you enforce PostgreSQL exclusion constraints instead of Redis-only locks), save it to <code>/tmp/my-adr-0001.md</code> using the copy-ready template below, and run Demo 2 on it until it passes all 9 gates with <code>Exit code: 0</code>.</li>
</ol>
<p><strong>Copy-ready ADR template matching all 9 validator gates</strong> (copy and replace placeholders in brackets):</p>
<pre><code class="language-text"># ADR-0001: &lt;Verb phrase stating the concrete architectural choice&gt;

- Status: Proposed
- Date: 2026-12-14
- Deciders: &lt;Your Name / Team&gt;
- Supersedes: ADR-0000

## Context
&lt;Describe current scale, hardware, budget, or incident dates with at least one number + accepted unit, e.g., 2,400 bookings/day, 6 GB RAM, 40 USD, 250 ms, 40% cost cut, or an ISO date 2026-12-14.&gt;

## Alternatives Considered
- Option A (Rejected): &lt;Serious alternative&gt;. Downside: &lt;concrete cost, latency, or ops trade-off&gt;.
- Option B (Chosen): &lt;Selected option&gt;. Reason: &lt;why it wins under current constraints&gt;.

## Decision
&lt;One or two clear active-voice sentences (&gt;= 40 characters) stating exactly what the team commits to do.&gt;

## Consequences
### Positive
- &lt;Concrete benefit 1&gt;

### Negative
- &lt;Concrete pain, limit, or risk we knowingly accept&gt;

## Reversibility Trigger
&lt;At least 30 characters with a measurable threshold (&gt;=, &gt;, &lt;, number, events/s, ms, USD, or engineers) stating when to supersede this ADR.&gt;</code></pre>
<p><strong>Validator syntax notes:</strong> Remove the <code>- Supersedes: ADR-0000</code> line unless your ADR actually replaces an existing file in the same folder (and that old file has matching <code>- Superseded-By: ADR-XXXX</code>). Accepted <code>Status</code> values: <code>Proposed</code>, <code>Accepted</code>, <code>Deprecated</code>, or <code>Superseded by ADR-NNNN</code>. Accepted <code>Context</code> units: <code>GB</code>, <code>MB</code>, <code>ms</code>, <code>s</code>, <code>USD</code>, <code>VND</code>, <code>%</code>, <code>events/s</code>, <code>req/s</code>, <code>QPS</code>, <code>write/s</code>, <code>bookings</code>, <code>bookings/day</code>, <code>bookings/s</code>, <code>users</code>, <code>cores</code>, <code>nhan</code>, <code>commits</code>, <code>hours</code>, <code>phut</code>, or an ISO date (<code>YYYY-MM-DD</code>).</p>
<p><strong>Done when:</strong> Step 1 prints <code>+15.55h (+4,665,000 VND)</code>, Step 2 rejects <code>connSecond</code> with real SQLite lock errors and auto-rolls back from <code>HTTP 404</code> to <code>sha-v1-stable</code> (<code>HTTP 200 OK!</code>), and both <code>/tmp/0005-fixed-adr.md</code> and <code>/tmp/my-adr-0001.md</code> score <code>100/100 (DAT CHUAN MERGE)</code> with <code>Exit code: 0</code> on Demo 2.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ADR (Architecture Decision Record)</span><span class="v">A concise (0.5–1 page), immutable Markdown record stored in Git capturing one lasting architectural decision, its quantitative context, rejected alternatives, balanced consequences, and reversibility trigger.</span></div>
<div class="kv"><span class="k">Chesterton&#39;s Fence</span><span class="v">The principle that you must never remove an existing constraint or workaround until you understand the original problem it was built to prevent.</span></div>
<div class="kv"><span class="k">Decision Amnesia</span><span class="v">The recurring loss of engineering hours and repeat outages caused when a team forgets why an unconventional architectural guardrail was put in place.</span></div>
<div class="kv"><span class="k">Nygard Template</span><span class="v">The classic lightweight ADR format popularized by Michael Nygard (2011): Title, Status, Context, Decision, and Consequences — extended here with Alternatives and Reversibility Trigger.</span></div>
<div class="kv"><span class="k">Supersede (Append-Only Lifecycle)</span><span class="v">Replacing an outdated Accepted ADR by authoring a new numbered ADR (<code>Supersedes: ADR-XXXX</code>) and marking the old one <code>Superseded by</code> without deleting history.</span></div>
<div class="kv"><span class="k">Reversibility Trigger</span><span class="v">The explicit traffic, latency, cost, or team-size threshold documented inside an ADR that signals when to revisit and supersede the decision.</span></div>
<div class="kv"><span class="k">C4 Model</span><span class="v">Simon Brown&#39;s 4-level zoom map (Context, Container, Component, Code) whose Levels 1–2 pair directly with Design Docs and ADRs to show where decisions live.</span></div>
<div class="kv"><span class="k">arc42</span><span class="v">A pragmatic 12-section architecture documentation template whose Section 9 (&ldquo;Architecture Decisions&rdquo;) indexes a project&#39;s ADR log alongside system context and quality goals.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>Design Doc</strong> aligns a multi-week project <em>before</em> coding and gets archived; an <strong>ADR</strong> stays alive in <code>docs/adr/</code> as a 0.5–1 page immutable plaque explaining <em>why</em> a lasting guardrail exists (preventing Chesterton&#39;s Fence outages).</li>
  <li>Avoid ADR spam: score changes on reverse cost + blast radius + surprise factor, and write ADRs only for high-impact or non-obvious choices (<code>&gt;= 9/15</code>).</li>
  <li><code>cuongthai.com</code>&#39;s real <code>ADR-0001</code> (build on a separate machine, not on the 6 GB VPS) and <code>ADR-0002</code> (drop push-to-deploy for one locked, pinned-SHA script) grew straight out of real OOM (exit 137), ENOSPC (1.8 GB disk), schema-lag 500, and floating-HEAD incidents — simulated in Demo 3 with two real SQLite mechanisms (schema-lag 500 and two-connection <code>BEGIN IMMEDIATE</code>/<code>PRIMARY KEY</code> lock contention).</li>
  <li>Every system-designer ADR must contain quantitative Context, &ge; 2 Alternatives (with rejected trade-offs), <em>both</em> Positive and Negative Consequences, a measurable <strong>Reversibility Trigger</strong>, and a unique ADR number — enforced automatically via a 9-gate CI script returning exit code <code>1</code> on failure (Demo 2).</li>
  <li>Treat ADRs as an append-only ledger: never silently edit or delete an <code>Accepted</code> ADR; when scale crosses the trigger (like Discord&#39;s MongoDB → Cassandra → ScyllaDB or EduHive&#39;s <code>ADR-0003</code> → <code>ADR-0004</code>), write a new superseding ADR.</li>
  <li>Pair ADRs with C4 Levels 1–2 for the current map, protect <code>docs/adr/</code> with <code>CODEOWNERS</code> + Branch Protection (&ldquo;Require review from Code Owners&rdquo; and required check <code>adr-lint</code>) without leaking secrets/IPs, and continue to <a href="/courses/software-architecture">Software Architecture Chapter 2</a> (in progress) for full Nygard/MADR, Structurizr C4, and arc42/ISO 42010 methodology.</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture (Simon Brown)</span><span class="lc-sub">Official reference for Context, Container, Component, and Code diagrams — Levels 1 and 2 give your ADRs an unmistakable system map.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 8: Release Engineering</span><span class="lc-sub">Official chapter on repeatable, hermetic builds, pinned artifacts, and safe release pipelines that underpin operational ADRs like ADR-0001 and ADR-0002.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Official AWS production engineering articles demonstrating trade-off reasoning, blast-radius isolation, and operational guardrails at scale.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Open-source trade-off reference for evaluating databases, caching, queues, and deployment options when filling out an ADR&#39;s Alternatives section.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite &amp; node:fs)</span><span class="lc-sub">Official docs for the built-in Node.js modules powering the 9-gate ADR validator and the two-connection SQLite deploy-lock simulation in this lesson.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Tài liệu thiết kế, review và tiến hoá kiến trúc</span>
<h2>Ghi lại &ldquo;vì sao&rdquo; ngay bên cạnh design doc — để sáu tháng sau không ai tiện tay gỡ mất hàng rào cứu mạng</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>, bạn đã viết được một bản design doc sắc gọn để thuyết phục đội ngũ duyệt một thay đổi kéo dài nhiều tuần. Sáu tháng sau, bản design doc đó đã nằm trong thư mục lưu trữ; một thành viên mới vào kho mã, thấy vài thứ trông &ldquo;lạ đời&rdquo; — như build ảnh Docker ở một máy riêng thay vì trên VPS, hay từ chối push-to-deploy lên nhánh <code>main</code> — rồi hăng hái &ldquo;sửa cho gọn&rdquo; và kéo sập luôn production. Bài này dạy cách dùng <strong>ADR</strong> (Architecture Decision Record — bản ghi quyết định kiến trúc ngắn, bất biến lưu lại chữ <em>vì sao</em>) từ <strong>ghế người thiết kế hệ thống</strong>: lượng hoá cái giá của việc quên quyết định, phân loại cửa hai chiều vs một chiều, giải phẫu hai bản ADR thật của <code>cuongthai.com</code>, mô phỏng chốt bảo vệ trên SQLite (với 2 cơ chế chạy thật), tự động hoá bộ kiểm định 9 chốt + đồ thị vòng đời ADR trên CI, và vẽ bản đồ gọn nối mẫu Nygard, C4 và arc42 sang khoá Software Architecture.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Software Teamwork 5.2 — Ghi quyết định kiến trúc (ADR)</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-4-nguoi-viet-cu">Legacy Code 8.4 — Khi người viết đã nghỉ: hỏi ai, ghi lại quyết định, ADR</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-2-4-chon-duong-va-dung-o-dau">Deploy lên VPS 2.4 — Chọn đường vận chuyển, và dựng ở đâu</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">Deploy lên VPS 8.5 — Dựng bản trên cái máy ĐANG phục vụ khách</a>: khuôn ghi ADR cơ bản trong quy trình nhóm và cơ chế kỹ thuật khi dựng bản trên VPS nhỏ. Bài này không lặp lại phần nền đó. Thay vào đó, ta đi sâu từ <strong>ghế người thiết kế hệ thống</strong>: mô hình hoá chi phí giờ công khi &ldquo;quên quyết định&rdquo;, phân loại cửa hai chiều vs một chiều để tránh rác ADR, rút ADR bất biến kèm <strong>Ngưỡng đổi ý (Reversibility Trigger)</strong> từ Design Doc, mô phỏng hai quyết định deploy thật của <code>cuongthai.com</code> kèm khoá 2 kết nối chạy thật trên tệp SQLite, và tự động kiểm định 9 chốt (gồm trùng mã ADR + đồ thị thay thế) ngay trên CI.</p></div>

<div class="callout warn"><p><strong>Ranh giới với khoá khác và các bài kế tiếp:</strong> Bài này dạy góc nhìn thực chiến của <em>người thiết kế hệ thống</em> — đủ để bạn bảo vệ đánh đổi, chặn lặp lại sự cố và nộp bộ tài liệu ở Mục 13.4. Phần phương pháp bài bản đầy đủ về tài liệu kiến trúc — so sánh sâu mẫu Nygard/MADR, quy trình quản trị vòng đời ADR, vẽ C4 dạng code bằng Structurizr DSL, và bộ khung 12 mục arc42 / chuẩn ISO/IEC/IEEE 42010 — sẽ học kỹ ở Chương 2 khoá <a href="/courses/software-architecture">Software Architecture</a> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">2.1 Mô hình C4</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2 Sơ đồ dạng code</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">2.3 ADR chuyên sâu</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">2.4 arc42 &amp; ISO 42010</a> — khoá đang hoàn thiện). Trong cùng khoá này, xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a> cho đánh đổi modular monolith vs microservices và <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a> cho buổi họp review thiết kế và di chuyển dữ liệu lớn.</p></div>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế.</em></p>

<h3>1. Vì sao Design Doc thôi chưa đủ — &ldquo;Hàng rào Chesterton&rdquo; và việc thật sự của ADR</h3>
<p>Năm 1929, nhà văn G. K. Chesterton nêu một nguyên tắc mà mọi kỹ sư hệ thống lâu năm đều thấm — ngày nay gọi là <strong>Hàng rào Chesterton (Chesterton&#39;s Fence)</strong>: tưởng tượng bạn đi trên một con đường và thấy một hàng rào chắn ngang. Người nóng vội nói: <em>&ldquo;Tôi chẳng thấy cái hàng rào này có ích gì cả — dỡ bỏ đi!&rdquo;</em> Người tỉnh táo đáp: <em>&ldquo;Nếu bạn chưa hiểu vì sao người ta dựng nó, bạn là người cuối cùng được phép dỡ nó. Hãy tìm hiểu lý do trước đã; rồi mới xét xem lý do đó ngày nay còn đúng hay không.&rdquo;</em></p>
<p>Hãy nối thẳng sang ví dụ sửa bếp nhà hàng ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>. Bản <strong>Design Doc</strong> giống bản vẽ thi công 4 trang bạn nộp cho chủ quán <em>trước khi</em> đập tường sửa bếp. Khi bếp sửa xong và mở bán lại, bản vẽ đó được cất vào tủ hồ sơ. Còn một bản <strong>ADR</strong> (Architecture Decision Record — bản ghi quyết định kiến trúc) giống tấm bảng đồng nhỏ bắt vít cố định ngay trên cây cột chịu lực cạnh bếp lò: <em>&ldquo;KHÔNG được cắt bỏ cây cột thép này — nó đang đỡ bồn nước tầng 2; chỉ được dỡ sau khi đã di dời bồn nước.&rdquo;</em> Không có tấm bảng đó, chín tháng sau một bếp trưởng mới vào làm, thấy cây cột vướng lối đi liền gọi thợ cắt phăng đi — và làm ngập cả nhà hàng.</p>
<p>Trong hệ thống phần mềm, mã nguồn và lịch sử Git cho bạn biết hệ thống <strong>đang có gì</strong>, và đôi khi <strong>đã sửa dòng nào</strong>. Chúng gần như không bao giờ giải thích <strong>vì sao</strong> bạn lại từ chối cách làm &ldquo;trông có vẻ chuẩn sách giáo khoa&rdquo; — đặc biệt là những quyết định trông hơi lạ mắt với người mới (như thực tập sinh hay dev mới vào dự án). Đúng chữ &ldquo;vì sao&rdquo; bị thất lạc đó là khoảng trống mà ADR lấp đầy ngay cạnh design doc:</p>

<table>
  <thead>
    <tr>
      <th>Loại tài liệu</th>
      <th>Câu hỏi cốt lõi nó trả lời</th>
      <th>Vòng đời &amp; tính bất biến</th>
      <th>Nơi lưu &amp; độ dài</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Design Doc</strong> (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>)</td>
      <td><em>&ldquo;Có nên làm dự án 4 tuần này không, và triển khai/rollback an toàn ra sao?&rdquo;</em></td>
      <td>Đề xuất tại một thời điểm; đóng băng khi đã duyệt/lên production</td>
      <td>Docs/Notion hoặc <code>docs/design/</code> · 2–5 trang</td>
    </tr>
    <tr>
      <td><strong>ADR</strong> (bài này)</td>
      <td><em>&ldquo;Vì sao chọn X mà bỏ Y, ta chấp nhận đánh đổi gì, và khi nào thì đổi ý?&rdquo;</em></td>
      <td><strong>Sổ chỉ ghi thêm, bất biến (immutable)</strong>; không xoá, chỉ đánh dấu <code>Superseded by ADR-XXXX</code></td>
      <td>Nằm ngay trong Git tại <code>docs/adr/</code> · 0,5–1 trang</td>
    </tr>
    <tr>
      <td><strong>Postmortem</strong> (hậu kiểm sự cố)</td>
      <td><em>&ldquo;Ngày D hỏng cái gì, gốc rễ là gì, và hành động nào chặn tái diễn?&rdquo;</em></td>
      <td>Hồ sơ sự cố; thường là nguyên nhân <em>sinh ra</em> một ADR mới</td>
      <td>Kho sự cố / <code>docs/incidents/</code> · 1–3 trang</td>
    </tr>
    <tr>
      <td><strong>Git Commit / PR</strong></td>
      <td><em>&ldquo;Đợt sửa này đổi dòng mã nào và test có xanh không?&rdquo;</em></td>
      <td>Lịch sử mã chi tiết; chìm sâu sau vài trăm commit</td>
      <td>Lịch sử Git / GitHub PR · 5–30 dòng</td>
    </tr>
  </tbody>
</table>

<p>Nhìn từ ghế người thiết kế hệ thống, bốn tầng tài liệu kiến trúc xếp chồng lên nhau rất gọn mà không giẫm chân nhau — mỗi tầng trả lời một độ cao khác nhau:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Design Doc (Đề xuất dự án)</span><span class="lz-v">Viết <em>trước</em> một thay đổi nhiều tuần để chốt Mục tiêu, Phi mục tiêu, API/schema, Phương án loại và kế hoạch Expand-Contract. Khi duyệt xong sẽ tách ra 1–3 ADR cốt lõi.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Sổ ADR (<code>docs/adr/</code>)</span><span class="lz-v">Mỗi quyết định kiến trúc sống lâu là một tệp Markdown ngắn, bất biến: Bối cảnh có số, phương án đã loại, Hệ quả tích cực + tiêu cực và Ngưỡng đổi ý đo được.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Sơ đồ C4 (Ngữ cảnh &amp; Container)</span><span class="lz-v">Bản đồ trực quan cho thấy <em>hệ thống hiện có những hộp nào</em> (người dùng, web, API, PostgreSQL, Redis, R2) để người đọc biết ngay mỗi ADR áp vào đâu.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Khung arc42 (Mái nhà tuỳ chọn)</span><span class="lz-v">Cẩm nang kiến trúc 12 mục gọn nhẹ (dùng cho hệ lớn/sống dài nhiều năm) trong đó Mục 9 trỏ thẳng về sổ ADR của bạn (<a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Software Architecture 2.4</a>, khoá đang hoàn thiện).</span></div>
</div>

<h3>2. Con số trước: Chi phí &ldquo;quên quyết định&rdquo;, Ma trận phân loại và bài toán RAM 6 GB</h3>
<p>Trước khi áp dụng bất kỳ quy trình kỹ thuật nào, ta đặt con số lên bàn trước. Viết ADR cho mọi lần sửa lặt vặt là lãng phí giấy tờ; nhưng bỏ qua ADR cho một hàng rào vận hành trông lạ mắt lại âm thầm đốt hàng chục giờ tranh luận đi tranh luận lại (<em>re-litigating</em> — lật lại chuyện đã chốt) và gây sự cố thật khi có người tiện tay dỡ mất Hàng rào Chesterton.</p>
<p>Một khuôn phân loại nhanh từ thư gửi cổ đông năm 2015 của Jeff Bezos (Amazon) chia quyết định thành <strong>cửa hai chiều (Two-way door)</strong> và <strong>cửa một chiều (One-way door)</strong>: <strong>cửa hai chiều</strong> là quyết định đảo ngược rất rẻ — bước qua thử, thấy không ổn thì lùi lại ngay (vd đổi tên hàm, chỉnh TTL cache, thêm một cột nullable); cứ chốt nhanh trên PR, không cần viết ADR. <strong>Cửa một chiều</strong> là quyết định tốn kém hoặc gần như không thể quay đầu sau khi lên production (vd chọn CSDL chính, tách sớm thành microservices, chốt hợp đồng API công khai hay mô hình deploy production); cần chậm lại, so sánh phương án và ghi thành ADR.</p>
<p>Để biến trực giác đó thành quy tắc chấm điểm nhất quán, ta chấm từng trục từ <code>1</code> đến <code>5</code> (tổng &ge; <code>9/15</code> ⇒ bắt buộc viết ADR):</p>
<ul>
  <li><strong>Chi phí đảo ngược (1–5):</strong> <code>1</code> = vài phút / revert 1 PR (đổi tên hàm); <code>3</code> = vài ngày đến vài sprint di chuyển có kế hoạch (chuyển build Docker lên CI, hoặc tách một module nóng ra khỏi modular monolith); <code>5</code> = nhiều tháng di chuyển rủi ro cao hoặc gần như không thể quay đầu (đổi CSDL chính đang chạy, hoặc gộp ngược một hệ microservices đã tách vội).</li>
  <li><strong>Vùng ảnh hưởng (1–5):</strong> <code>1</code> = một tệp/module cục bộ; <code>3</code> = một service hoặc quy trình của một nhóm; <code>5</code> = toàn bộ uptime production, toàn vẹn CSDL hoặc mọi lập trình viên trên kho mã.</li>
  <li><strong>Tính bất ngờ với người mới (1–5):</strong> <code>1</code> = thông lệ chuẩn ai cũng đoán được; <code>3</code> = đánh đổi không hiển nhiên, cần vài dòng giải thích; <code>5</code> = trông &ldquo;sai sách giáo khoa&rdquo; với kỹ sư giỏi mới vào (vd build Docker ngoài VPS, cấm push-to-deploy) — rủi ro Hàng rào Chesterton cực cao.</li>
</ul>
<p>Chú ý mục 5 bên dưới (&ldquo;Giữ Modular Monolith&rdquo;) được chấm Chi phí đảo ngược là <code>3/5</code> — <em>không</em> phải <code>5/5</code>: giữ ranh giới module sạch cho phép bạn tách riêng một luồng nóng sau này (đúng như <code>ADR-0004</code> của EduHive tách riêng dữ liệu cảm biến AIoT), còn tách vội thành microservices ngay từ đầu mới là cửa một chiều <code>5/5</code> thật sự. Dù vậy, việc giữ monolith vẫn đạt <code>12/15</code> và bắt buộc có ADR vì vùng ảnh hưởng (<code>5/5</code>) và tính bất ngờ với người mới/hội đồng (<code>4/5</code>) rất cao.</p>
<p>Trong <code>chay/sysd-12-2-adr/01-uoc-luong-chi-phi-quen-quyet-dinh.mjs</code>, ta mô hình hoá ba đại lượng với giả định công khai, ghi đè được qua biến môi trường: (A) chi phí 18 tháng của việc <strong>quên quyết định (Decision Amnesia)</strong> so với viết 1 trang ADR, (B) <strong>Ma trận phân loại quyết định (Triage Matrix)</strong> ở trên, và (C) bài toán <strong>dư địa RAM &amp; đĩa</strong> đằng sau <code>ADR-0001</code> của <code>cuongthai.com</code> (VPS 6 GB so với máy build riêng, giả định 32 GB).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sysd-12-2-adr/01-uoc-luong-chi-phi-quen-quyet-dinh.mjs</span>
<span class="tok-comment">// Phần A: so sánh chi phí 18 tháng quên chữ "vì sao" với chi phí viết + đọc lại 1 trang ADR</span>
const noAdrRelitigateH = RELITIGATE_EVENTS * RELITIGATE_HOURS_EACH;
const noAdrOutageExpectedH = ACCIDENTAL_REVERT_PROB * OUTAGE_HOURS_IF_BROKEN;
const totalNoAdrH = noAdrRelitigateH + noAdrOutageExpectedH;

const withAdrReadH = RELITIGATE_EVENTS * ADR_READ_H;
const withAdrOutageExpectedH = 0.05 * OUTAGE_HOURS_IF_BROKEN;
const totalWithAdrH = ADR_WRITE_H + ADR_REVIEW_H + withAdrReadH + withAdrOutageExpectedH;
const netSavedH = totalNoAdrH - totalWithAdrH;</code></pre>

<p>Đo bằng cách chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn sẽ cho cùng kết quả tính toán và bạn có thể đổi toàn bộ giả định bằng biến môi trường):</p>
<div class="out">=== PHAN A: CHI PHI "QUEN QUYET DINH" (DECISION AMNESIA) TRONG 18 THANG ===
Gia dinh cong khai: Gio cong = 200,000 VND/h | Viet+review ADR = 1.50h | Tranh luan lai = 3 lan x 3.0h | Xac suat go nham rao chan = 40% (ton 5.0h xu ly)
- KHONG co ADR: tranh luan lai 9.00h + ky vong su co go nham 2.00h = 11.00h (2,200,000 VND)
- CO ADR 1 trang: viet+review 1.50h + doc lai 0.45h + rui ro du 0.25h = 2.20h (440,000 VND)
=&gt; Chenh lech rong moi quyet dinh lon: +8.80h (+1,760,000 VND)

=== PHAN B: MA TRAN PHAN LOAI QUYET DINH (KHI NAO CAN ADR, KHI NAO LA LANG PHI) ===
Quy tac: Diem rui ro = Chi phi dao nguoc (1-5) + Vung anh huong (1-5) + Tinh bat ngo voi nguoi moi (1-5). Nguong &gt;= 9 =&gt; BAT BUOC ADR.
- 1) Doi ten bien/tach ham trong 1 file Express
  Dao nguoc=1/5 | Anh huong=1/5 | Bat ngo=1/5 =&gt; Tong 3/15 -&gt; KHONG VIET ADR (chi can commit/PR description)
- 2) Them 1 cot nullable de hien thi UI phu
  Dao nguoc=2/5 | Anh huong=2/5 | Bat ngo=1/5 =&gt; Tong 5/15 -&gt; KHONG VIET ADR (chi can commit/PR description)
- 3) Build Docker o may build rieng (32 GB) thay vi tren VPS 6 GB (cuongthai.com)
  Dao nguoc=3/5 | Anh huong=4/5 | Bat ngo=5/5 =&gt; Tong 12/15 -&gt; BAT BUOC ADR (ghi ro "vi sao" + Reversibility Trigger)
- 4) Bo push-to-deploy, chi deploy bang 1 script chot SHA (cuongthai.com)
  Dao nguoc=3/5 | Anh huong=5/5 | Bat ngo=5/5 =&gt; Tong 13/15 -&gt; BAT BUOC ADR (ghi ro "vi sao" + Reversibility Trigger)
- 5) Giu Monolith + PostgreSQL cho EduHive 50 truong (chua tach Microservices)
  Dao nguoc=3/5 | Anh huong=5/5 | Bat ngo=4/5 =&gt; Tong 12/15 -&gt; BAT BUOC ADR (ghi ro "vi sao" + Reversibility Trigger)

=== PHAN C: CON SO NEN CHO ADR-0001 CUA CUONGTHAI.COM (RAM &amp; DIA VPS 6 GB VS MAY BUILD RIENG 32 GB) ===
Gia dinh minh hoa RAM: Dich vu dang chay tren VPS = 2.6 GB | Dinh build song song = 4.2 GB | Overhead pull+swap = 0.7 GB
- Phuong an A (Build ngay tren VPS 6.0 GB): tong dinh 6.8 GB -&gt; VUOT TRAN +0.8 GB =&gt; OOM KILLER (EXIT 137)!
- Phuong an B (Build o may rieng 32.0 GB, VPS chi pull+swap):
  + Tren VPS: dinh 3.3 / 6.0 GB (du dia an toan 2.7 GB)
  + Tren may build rieng: dinh 4.2 / 32.0 GB (du dia 27.8 GB)
  + Dia VPS: tranh phinh Docker build cache (tung len 7.6 GB) va su co ENOSPC (dia tut con 1.8 GB ngay 18/08/2026) tren cung dia PostgreSQL.</div>

<div class="callout warn"><p><strong>Phân biệt rạch ròi sự thật thật với giả định mô hình hoá:</strong> Ở Phần C, các thông số phần cứng và sự cố là số liệu <em>thật</em> của <code>cuongthai.com</code> (một VPS <strong>6 GB RAM</strong>, cache build Docker từng phình tới <strong>7,6 GB</strong> trên chính đĩa chứa PostgreSQL, và ngày <strong>18/08/2026</strong> đĩa VPS tụt còn <strong>1,8 GB</strong> gây <code>no space left on device</code>). Trong khi đó, mức tách RAM từng tiến trình (<code>2,6 GB</code> chạy ổn định, <code>4,2 GB</code> đỉnh build song song, <code>0,7 GB</code> pull+swap) và đơn giá giờ công ở Phần A (<code>200.000 VND/h</code>, <code>3</code> lần tranh luận lại, <code>40%</code> rủi ro gỡ nhầm) là <strong>giả định mô hình hoá minh bạch</strong> để bạn tự thay số của đội/máy chủ mình vào tính lại.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — &ldquo;rác ADR&rdquo; (ADR spam) làm chết luôn giá trị của những bản ADR thật.</strong> Nếu cả đội viết 80 bản ADR cho đủ thứ lặt vặt (dấu chấm phẩy Prettier, đổi tên một hàm tiện ích, thêm một cột UI nullable — những việc chỉ đạt <code>3–5/15</code> ở Phần B), không ai buồn mở thư mục <code>docs/adr/</code> nữa. Khi một ràng buộc sống còn (<code>12–13/15</code>) bị chôn vùi ở <code>ADR-0074</code> giữa hàng chục tranh luận vặt, người mới sẽ lướt qua và kéo sập hệ thống. <strong>Cách tránh:</strong> Chỉ viết ADR cho quyết định <strong>tốn kém để đảo ngược</strong>, có <strong>vùng ảnh hưởng rộng</strong>, hoặc <strong>gây bất ngờ</strong> cho một kỹ sư giỏi mới vào (tổng điểm <code>&gt;= 9/15</code> trên Ma trận phân loại).</p></div>

<h3>3. Case study thật: vì sao cuongthai.com build Docker ngoài VPS và bỏ push-to-deploy</h3>
<p>Không gì giúp bạn thấm vai trò của ADR nhanh bằng việc đọc hai quyết định thật mà thoạt nhìn trông rất &ldquo;đi ngược sách giáo khoa&rdquo; — cho tới khi bạn thấy chuỗi sự cố production đứng sau chúng.</p>
<p>Hãy tưởng tượng một bạn mới vào phụ phát triển <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một <strong>VPS 6 GB RAM</strong> chạy Next.js, Express + TypeScript, PostgreSQL qua Prisma, Redis, còn ảnh/video ở Cloudflare R2 — xem <a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">Bài 2.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-2-2-tach-cdn">Bài 2.2</a>). Ngay ngày đầu tiên, bạn ấy chắc chắn sẽ hỏi hai câu cực kỳ hợp lý:</p>
<ol>
  <li><em>&ldquo;Sao mình phải build ảnh Docker ở một máy riêng rồi đẩy lên registry cho VPS kéo về, sao không chạy thẳng <code>docker compose build</code> trên VPS cho nhanh?&rdquo;</em></li>
  <li><em>&ldquo;Sao không gắn GitHub Actions cứ <code>git push</code> lên <code>main</code> là tự deploy lên web luôn? Ngoài kia ai chẳng dùng push-to-deploy!&rdquo;</em></li>
</ol>
<p>Nếu không có ADR, người vận hành sẽ phải tốn cả tiếng kể lại sáu tháng sự cố theo trí nhớ — hoặc quên mất một chi tiết, bị thuyết phục &ldquo;làm gọn lại cho hiện đại&rdquo;, rồi ăn lại đúng những cú sập cũ. Hãy nhìn lịch sử vận hành thật của <code>cuongthai.com</code> đã ép ra hai quyết định này:</p>
<ul>
  <li><strong>Sự cố build ngay trên VPS (đẻ ra <code>ADR-0001</code>):</strong> Build ảnh Docker song song ngay trên VPS 6 GB từng bị nhân Linux giết thẳng tay vì hết RAM (<strong>mã thoát exit 137 / OOM killer</strong>). Nặng hơn, cache build Docker từng phình tới <strong>7,6 GB</strong> trên chính ổ đĩa chứa PostgreSQL. Ngày <strong>18/08/2026</strong>, một lần deploy chết giữa chừng với lỗi <code>no space left on device</code> khi đĩa trống VPS tụt xuống còn <strong>1,8 GB</strong> lúc build Next.js. Chuyển việc build sang một máy riêng và khoá cứng VPS chỉ kéo ảnh + tráo container (kèm một job cron GitHub Actions dọn đĩa VPS hằng tuần) đã triệt tiêu cả hai kiểu chết này.</li>
  <li><strong>Sự cố trực tiếp do auto-deploy &amp; script đẩy <code>HEAD</code> trôi nổi (lý do trực tiếp đẻ ra <code>ADR-0002</code>):</strong>
    <ul>
      <li><strong>03/07/2026:</strong> Hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau ⇒ ảnh mới lên trước trong khi schema CSDL đi sau ⇒ feed trả lỗi <strong>HTTP 500</strong>.</li>
      <li><strong>06/07/2026:</strong> Lại đua nhau lúc tạo lại container backend ⇒ container chết <code>Exited (137)</code> kèm container mồ côi.</li>
      <li><strong>Rủi ro liên quan (suy ra từ thiết kế, không phải sự cố có ngày):</strong> script không chốt SHA sẽ đẩy <code>HEAD</code> <em>tại lúc đẩy</em>, nên commit chưa ai deploy cũng đi theo → chốt cứng mã commit SHA ngay bước đầu.</li>
    </ul>
  </li>
  <li><strong>Các sự cố phát hành &amp; kiểm ảnh liên quan (KHÔNG do push-to-deploy web gây ra, nhưng được gom chốt chặn vào chung một script deploy):</strong>
    <ul>
      <li><strong>19–20/08/2026 (pipeline phát hành app desktop — tách biệt với push lên <code>main</code> của web):</strong> Nhiều phiên cùng bấm phát hành ⇒ <strong>11 lần tăng số phiên bản trong 4,5 giờ</strong>, có bản tăng rồi không bao giờ phát hành, có bản bị dựng 2 lượt chồng lên nhau. Vì sao? Trong GitHub Actions, mỗi nhóm <code>concurrency:</code> chỉ giữ <strong>1 job đang chạy và tối đa 1 job đang chờ (pending)</strong>, job pending cũ bị <strong>huỷ</strong> tự động — còn nếu bật <code>cancel-in-progress: true</code> thì huỷ luôn cả job đang chạy, kể cả giữa lúc deploy! Chính cơ chế huỷ này giải thích vì sao có bản tăng số phiên bản rồi không bao giờ phát hành: <code>concurrency:</code> chỉ tuần tự hoá và huỷ pending cũ chứ <strong>không kiểm điều kiện nghiệp vụ</strong> (đã có lượt chạy chưa, số phiên bản đó đã công bố chưa).</li>
      <li><strong>02/07/2026 (kiểm ảnh trước/sau swap):</strong> Production chạy nhầm bản build cũ (dựng dở) không gắn route <code>/api/v1/gifs</code> ⇒ <strong>404</strong> → thêm cửa kiểm smoke-test sau deploy chặn 404 các route GET cốt lõi.</li>
      <li><strong>18/08/2026 (kiểm ABI nền container):</strong> Dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma cần glibc) ⇒ build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, <strong>API chết 502 khoảng 7 phút</strong> → thêm chốt kiểm khởi chạy trước khi đẩy.</li>
    </ul>
  </li>
</ul>

<p>Dưới đây là bản đầy đủ cấu trúc đạt chuẩn validator (chỉ cô gọn câu chữ) của hai tệp ADR Markdown thật trong <code>chay/sysd-12-2-adr/adrs/0001-build-docker-off-vps.md</code> và <code>0002-no-push-to-deploy.md</code>. Chú ý đủ cả <code>## Alternatives Considered</code> và hai mục con <code>### Positive</code> / <code>### Negative</code> — mỗi bản vẫn đọc gọn trong một màn hình:</p>

<pre><code class="language-text"># ADR-0001: Build Docker images on a separate build machine instead of on the production VPS

- Status: Accepted
- Date: 2026-08-19
- Deciders: System Owner

## Context
cuongthai.com runs Cloudflare -&gt; nginx -&gt; Docker Compose on one 6 GB RAM VPS.
1. Parallel Docker builds on the 6 GB VPS hit Linux OOM killer (exit 137).
2. Docker build cache grew to 7.6 GB on the same disk serving PostgreSQL.
3. On 2026-08-18, a deploy died with "no space left on device" (free disk 1.8 GB).

## Alternatives Considered
- Option A (Rejected): Keep building on the 6 GB VPS + add 4 GB swap. Downside: swap thrashing slows live PostgreSQL/Express, and build cache still fills the Postgres disk.
- Option B (Rejected): Build on cloud CI runners on every push. Downside: cold-layer overhead and paid runner/cache cost for a solo project at current scale.
- Option C (Chosen): Build on a separate build machine, verify boot locally, push pinned images to registry, and let the VPS only pull and swap.

## Decision
Build all production Docker images on the separate build machine, verify container boot locally before push, push to registry, and restrict the 6 GB VPS strictly to pulling pre-built images and swapping containers.

## Consequences
### Positive
- Eliminates VPS OOM (exit 137) and keeps 7.6 GB+ build cache off the PostgreSQL disk.

### Negative
- Emergency hotfixes depend on the build machine being up and on its upload bandwidth; still requires pre-push ABI verification (2026-08-18 Alpine/musl vs. Prisma glibc -&gt; ~7 min 502).

## Reversibility Trigger
Move builds to dedicated cloud CI runners when &gt;= 2 engineers deploy independently without sharing one machine, or revenue justifies a dedicated build runner.</code></pre>

<pre><code class="language-text"># ADR-0002: Drop push-to-deploy on main; deploy only via a single pinned-SHA manual script

- Status: Accepted
- Date: 2026-09-24
- Deciders: System Owner

## Context
Auto-deploy on push to main and unpinned pushes caused direct outages: 2026-07-03 (race -&gt; schema lag 500), 2026-07-06 (race -&gt; Exited 137 + orphan container), and an unpinned script can push a floating HEAD with undeployed commits. Separately, on 2026-08-19/20 (desktop release pipeline), GitHub Actions concurrency: only serialized runs and cancelled older pending jobs without checking business preconditions (11 version bumps in 4.5 hours). Build/verification bugs (2026-07-02 missing /api/v1/gifs 404; 2026-08-18 Alpine/musl vs. glibc 502) motivated bundling boot and smoke gates into the same script.

## Alternatives Considered
- Option A (Rejected): Keep push-to-deploy relying only on GitHub Actions concurrency:. Downside: serializes and cancels older pending runs (or active runs if cancel-in-progress: true) without enforcing deploy-lock or version preconditions.
- Option B (Rejected): Adopt Kubernetes + ArgoCD GitOps. Downside: excessive RAM/ops overhead for a single 6 GB VPS solo product.
- Option C (Chosen): Drop push-to-deploy; run one serialized manual script with exclusive lock, pinned SHA, pre-push boot check, migration-before-swap order, and smoke tests.
- Option D (Rejected): Keep automated push-to-deploy + add an external distributed lock (Redis/DB) + pinned SHA. Downside: for a solo owner deploying infrequently, maintaining an extra lock service, lease cleanup, and CI deploy secrets adds ops overhead; deferred to the Reversibility Trigger below.

## Decision
Disable push-to-deploy on main. Execute every release through one serialized manual script with an exclusive lock, commit SHA pinned at step 1, pre-push boot check, fixed migration-before-swap order, and post-deploy smoke tests blocking 404/500.

## Consequences
### Positive
- Eliminates push-to-deploy races, floating-HEAD leaks, and unverified half-builds.

### Negative
- Extra manual step after merge; single-operator bottleneck once the team grows.

## Reversibility Trigger
Adopt Option D (automated CD) only when &gt;= 3 engineers deploy daily AND the pipeline enforces an external distributed lock (rejecting overlaps, not silently cancelling), SHA pinning, boot check, and canary gates.</code></pre>

<p>Đặt bảng đánh đổi cạnh nhau — chú ý mọi phương án được chọn đều thừa nhận thẳng mình <em>mất gì</em> và <em>khi nào đổi ý</em>:</p>

<table>
  <thead>
    <tr>
      <th>Quyết định</th>
      <th>Các phương án đã loại</th>
      <th>Phương án chọn (cuongthai.com)</th>
      <th>Cái giá chấp nhận &amp; Ngưỡng đổi ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Build Docker ở đâu?</strong> (<code>ADR-0001</code>)</td>
      <td><strong>A:</strong> Build trên VPS 6 GB + thêm swap (tráo swap làm chậm Postgres; cache vẫn ăn đĩa Postgres).<br><strong>B:</strong> Build trên cloud CI runner mỗi lần push (nạp lớp cache nguội chậm + phí runner/cache với sản phẩm một người).</td>
      <td><strong>C: Máy build riêng → registry → VPS chỉ pull &amp; tráo</strong></td>
      <td>Phụ thuộc máy build bật và đường truyền upload. <em>Ngưỡng đổi ý:</em> &ge; 2 kỹ sư cần deploy độc lập hoặc doanh thu đủ thuê build runner riêng.</td>
    </tr>
    <tr>
      <td><strong>Kích hoạt deploy ra sao?</strong> (<code>ADR-0002</code>)</td>
      <td><strong>A:</strong> <code>git push</code> tự deploy + <code>concurrency:</code> của GH Actions (chỉ tuần tự hoá &amp; huỷ pending cũ — hoặc huỷ luôn job đang deploy nếu bật <code>cancel-in-progress: true</code> — không kiểm điều kiện nghiệp vụ).<br><strong>B:</strong> Dựng Kubernetes + ArgoCD GitOps (gánh nặng RAM và vận hành quá lớn cho 1 VPS 6 GB).<br><strong>D:</strong> Giữ tự động + khoá ngoài + chốt SHA (một người làm, deploy thưa; nuôi thêm dịch vụ khoá phụ và secret CI tốn công hơn lợi ích hiện tại).</td>
      <td><strong>C: Một script chạy tay tuần tự</strong> (khoá độc quyền + chốt SHA + trình tự cố định + smoke-test)</td>
      <td>Thêm thao tác chạy tay sau khi merge. <em>Ngưỡng đổi ý:</em> &ge; 3 dev deploy mỗi ngày + quay sang Phương án D (khoá ngoài + chốt SHA + canary/rollback).</td>
    </tr>
  </tbody>
</table>

<p>Gộp lại, <code>ADR-0001</code> và <code>ADR-0002</code> biến thói quen push-to-deploy dễ vỡ thành một đường ống 5 bước tất định, chặn từng kiểu lỗi lịch sử ngay tại cửa sớm nhất:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Khoá &amp; Chốt</span><span class="lz-t">Khoá độc quyền + SHA</span><span class="lz-d">Từ chối ngay mọi lượt deploy chen ngang (không âm thầm xếp hàng) và chốt cứng <code>pinned_sha</code> để commit mới không lọt ra.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Build ngoài VPS</span><span class="lz-t">Máy build riêng</span><span class="lz-d">Biên dịch ảnh Docker Next.js + Express ngoài VPS 6 GB để RAM build và 7,6 GB cache không bao giờ đụng tới PostgreSQL.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Chốt trước đẩy</span><span class="lz-t">Kiểm boot &amp; ABI</span><span class="lz-d">Khởi chạy thử container cục bộ trước khi push để bắt lỗi Alpine/musl lệch Prisma glibc (0 giây 502 trên VPS).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Trình tự cứng</span><span class="lz-t">Migrate → Pull → Tráo</span><span class="lz-d">Chạy migration tương thích ngược <em>trước</em>, rồi mới kéo ảnh đã chốt và tráo container trên VPS.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Smoke &amp; Đẩy</span><span class="lz-t">Kiểm 200 → Nhả khoá</span><span class="lz-d">Gọi các route GET cốt lõi (chặn 404/500 kèm tự lùi bản), đẩy đúng <code>pinned_sha</code> lên GitHub, rồi nhả khoá deploy.</span></div>
</div>

<div class="note-ct"><strong>Hai bản ADR vận hành thật nữa ngay trong <code>cuongthai.com</code>:</strong> Cùng khuôn tư duy ấy đang bảo vệ cổng AI và hộp cát dữ liệu của <code>cuongthai.com</code>: (1) <em>Chốt chi phí AI</em> — phân model theo <strong>việc</strong> (không theo module) qua bảng biến môi trường, khoá việc AI chạy nền <strong>mặc định TẮT</strong>, và đặt trần tiền ngày hai mức (mức mềm cắt việc nền, mức cứng cắt tất cả); (2) <em>Hộp cát R2 &amp; email ngoài production</em> — để một lần chạy dev/test ở máy cá nhân không bao giờ ghi được lên bucket production hay gửi email thật. Ghi cả hai thành ADR 1 trang bảo đảm sáu tháng sau không ai &ldquo;dọn bỏ cho đỡ vướng&rdquo;.</div>

<h3>4. Mô phỏng trên SQLite (có 2 cơ chế chạy thật): tranh chấp deploy và chốt bảo vệ ADR-0001 &amp; ADR-0002</h3>
<p>Trong <code>chay/sysd-12-2-adr/03-mo-phong-tranh-chap-deploy-va-chot-adr.mjs</code>, ta chạy một bản <strong>mô phỏng kịch bản có 2 cơ chế chạy thật trên tệp SQLite</strong> (<code>node:sqlite</code> <code>DatabaseSync</code>) được mở đồng thời bởi <strong>hai kết nối riêng</strong> (<code>connMain</code> và <code>connSecond</code>):</p>
<ul>
  <li><strong>Cơ chế SQLite thật #1 — Lỗi 500 lệch schema &amp; tự rollback theo smoke-test:</strong> Ở Thí nghiệm A, container <code>sha-b202</code> truy vấn cột <code>feed_rank</code> trước khi <code>ALTER TABLE</code> chạy, gặp lỗi SQLite thật <code>no such column: feed_rank</code> (tái hiện đúng kiểu lỗi ngày <code>03/07/2026</code>). Ở Thí nghiệm B, chạy migration trước rồi mới swap &amp; smoke-test thì trả 200 êm — còn khi bật <code>SIMULATE_MISSING_ROUTE=1</code>, smoke-test bắt 404 và tự lùi bản về <code>sha-v1-stable</code>.</li>
  <li><strong>Cơ chế SQLite thật #2 — Tranh chấp khoá giữa hai kết nối (<code>BEGIN IMMEDIATE</code> + <code>PRIMARY KEY</code>):</strong> Hai kết nối cùng mở một tệp SQLite tạm với <code>PRAGMA busy_timeout = 0</code>. Khi <code>connMain</code> đang giữ giao dịch <code>BEGIN IMMEDIATE</code> chưa commit, <code>connSecond</code> gọi <code>BEGIN IMMEDIATE</code> lập tức vấp lỗi SQLite thật <code>database is locked</code>. Sau khi <code>connMain</code> commit dòng khoá, <code>connSecond</code> thử chèn vào bảng <code>deploy_locks (env PRIMARY KEY)</code> lại đụng lỗi SQLite thật <code>UNIQUE constraint failed: deploy_locks.env</code>.</li>
  <li><strong>Các bước mô hình hoá kịch bản (không chạy OS/Docker thật):</strong> Phép so RAM (<code>6,8 &gt; 6,0 GB</code>), so chuỗi ABI (<code>musl-alpine != glibc</code>) và đối chiếu <code>pinned_sha</code> so với <code>HEAD</code> trôi nổi 26 commit là các bước mô hình hoá nhẹ giúp bạn nhìn trọn thứ tự 5 chốt của script deploy mà không cần VPS 6 GB hay Docker daemon.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sysd-12-2-adr/03-mo-phong-tranh-chap-deploy-va-chot-adr.mjs</span>
<span class="tok-comment">// Tranh chấp khoá thật giữa 2 kết nối trên cùng 1 tệp SQLite (PRAGMA busy_timeout = 0)</span>
connMain.exec(&#39;BEGIN IMMEDIATE&#39;);
connMain
  .prepare(&quot;INSERT INTO deploy_locks (env, holder_sha, acquired_at) VALUES (&#39;prod&#39;, ?, &#39;2026-12-14T10:00:00Z&#39;)&quot;)
  .run(pinnedSha);

try {
  connSecond.exec(&#39;BEGIN IMMEDIATE&#39;); <span class="tok-comment">// tranh chấp SQLite thật -&gt; ném lỗi "database is locked"</span>
} catch (err) {
  immediateContentionErr = err.message;
}
connMain.exec(&#39;COMMIT&#39;); <span class="tok-comment">// sau đó lượt INSERT thứ hai đụng lỗi thật "UNIQUE constraint failed: deploy_locks.env"</span></code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — lưu ý: demo dùng tệp SQLite để tái lập tranh chấp 2 kết nối dễ dàng trên máy bạn; trên PostgreSQL production, bạn dùng <code>pg_try_advisory_lock</code> hoặc bảng khoá kèm hạn thuê <em>lease</em> để một script bị chết giữa chừng không giữ khoá vĩnh viễn):</p>
<div class="out">=== THI NGHIEM A: PUSH-TO-DEPLOY + BUILD TREN VPS 6 GB (KHONG CO ADR-0001 &amp; ADR-0002) ===
1) [SQLITE THAT] Push #1 (sha-a101) va Push #2 (sha-b202) dua nhau khong khoa:
   - Feed request sau khi sha-b202 trao truoc migration -&gt; HTTP 500: Loi truy van feed: no such column: feed_rank
     (Tai hien su co 03/07/2026: schema CSDL di sau anh moi -&gt; 500)
2) [MO HINH HOA] Build container song song ngay tren VPS (6.0 GB RAM):
   - RAM uoc tinh = 6.8 GB &gt; 6.0 GB =&gt; Vuot tran RAM (kich ban OOM Killer Exited 137)
3) [MO HINH HOA] Script cu day theo git push HEAD luc cuoi thay vi chot sha-b202:
   - Kich ban: 26 commit chua deploy bi day nham len GitHub (tinh huong gia dinh).

=== THI NGHIEM B: AP DUNG ADR-0001 (BUILD MAY RIENG) + ADR-0002 (1 SCRIPT CHOT SHA + KHOA 2 KET NOI) ===
1) [SQLITE THAT] Ket noi #1 (connMain, pinned_sha=sha-a101) giu khoa BEGIN IMMEDIATE; ket noi #2 (connSecond) chen cung luc -&gt; BI TU CHOI NGAY (database is locked)
2) [SQLITE THAT] Sau khi connMain COMMIT dong khoa, connSecond (sha-b202) thu chiem khoa -&gt; BI TU CHOI NGAY (UNIQUE constraint failed: deploy_locks.env)
3) [MO HINH HOA] Build o may rieng: 4.2/32.0 GB OK | Dinh RAM VPS luc pull+swap: 3.3/6.0 GB (du dia 2.7 GB)
4) [MO HINH HOA] Pre-push boot check: chan anh lech ABI (musl-alpine != glibc) truoc khi push -&gt; tranh lap 502 tren VPS.
5) [SQLITE THAT] Migrate truoc -&gt; Swap -&gt; Smoke-test: HTTP 200 (Tat ca 3 route tra 200 (anh sha-a101))
6) [MO HINH HOA] Day len GitHub dung commit da chot (sha-a101, khong day HEAD troi noi) -&gt; 0 commit chua deploy bi lot.
7) [SQLITE THAT] Nha khoa deploy (active_locks doc tu connSecond = 0)
Ket thuc mo phong: 2 co che SQLite chay that (loi schema 500 + khoa 2 ket noi BEGIN IMMEDIATE/PRIMARY KEY) hoat dong dung; cac buoc RAM/ABI/SHA da mo hinh hoa tron chuoi.</div>

<h3>5. Bản đồ gọn: Mẫu Nygard, Vòng đời ADR, C4 và arc42 (→ khoá Software Architecture Ch2)</h3>
<p>Bạn không cần đọc hết một cuốn giáo trình kiến trúc 300 trang mới viết được ADR tốt khi thiết kế hệ thống — chỉ cần nắm chắc bốn mảnh ghép cốt lõi dưới đây, rồi sau này đi sâu phần bài bản ở Chương 2 khoá <a href="/courses/software-architecture">Software Architecture</a> (khoá đang hoàn thiện):</p>

<h4>A. Mẫu Nygard (+ 2 nâng cấp từ ghế người thiết kế hệ thống)</h4>
<p>Năm 2011, kiến trúc sư phần mềm <strong>Michael Nygard</strong> phổ biến mẫu ADR gọn nhẹ trong bài viết <em>Documenting Architecture Decisions</em>: năm mục Markdown phẳng — <strong>Title (Tiêu đề)</strong>, <strong>Status (Trạng thái)</strong>, <strong>Context (Bối cảnh)</strong>, <strong>Decision (Quyết định)</strong> và <strong>Consequences (Hệ quả)</strong>. Từ ghế người thiết kế hệ thống, ta bổ sung thêm hai mục sắc bén — <strong>Alternatives Considered (Phương án đã cân nhắc)</strong> và <strong>Reversibility Trigger (Ngưỡng đổi ý)</strong> — để mọi bản ADR đều gắn với con số và điều kiện hết hạn:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tiêu đề + Siêu dữ liệu (ID, Status, Date, Supersedes)</div><div class="lz-nsub">Mã tăng dần bất biến (<code>ADR-0001</code>) kèm cụm động từ nêu thẳng lựa chọn (đừng đặt mơ hồ kiểu &ldquo;Bàn về CSDL&rdquo;).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Context — Bối cảnh kèm con số &amp; ràng buộc thật</div><div class="lz-nsub">Lưu lượng (QPS/sự kiện/giây), trần phần cứng (VPS 6 GB), cỡ đội, ngân sách và ngày xảy ra sự cố thật đang ép ta chọn ngay.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternatives Considered — Phương án đã loại (nâng cấp)</div><div class="lz-nsub">Ít nhất 2 phương án nghiêm túc đã cân nhắc — ghi rõ vì sao phương án kia thua về chi phí, độ trễ, tính đúng hoặc tải vận hành.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Decision &amp; Consequences cân bằng (Tích cực + Tiêu cực)</div><div class="lz-nsub">Một câu quyết định dứt khoát, theo sau trung thực là thứ ta <em>được</em> lẫn cái đau/rủi ro mới ta chủ động <em>chấp nhận</em>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Reversibility Trigger — Ngưỡng đổi ý (nâng cấp)</div><div class="lz-nsub">Con số cụ thể (vd <code>&gt; 500 events/s</code>, <code>p99 &gt; 250 ms</code>, hay <code>&gt;= 3 đội</code>) báo cho người sau biết: &ldquo;Tới mốc này thì viết ADR mới thay thế.&rdquo;</div></div></div>
</div>

<h4>B. Vòng đời ADR (chỉ ghi thêm, giống sổ cái kế toán)</h4>
<p>Nhớ lại sổ cái bút toán kép ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>: bạn không bao giờ xoá dòng sổ cái hôm qua — bạn ghi thêm một bút toán mới. ADR tuân thủ đúng quy luật đó:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trạng thái 1</span><span class="lz-t">Proposed (Đề xuất)</span><span class="lz-d">Mở trong một Pull Request dưới <code>docs/adr/</code> để đồng đội review song song (hoặc ngay sau) Design Doc.</span></div>
<div class="lz-step"><span class="lz-k">Trạng thái 2</span><span class="lz-t">Accepted (Đã duyệt)</span><span class="lz-d">Đã merge vào <code>main</code>. Trở thành lịch sử có hiệu lực — không bao giờ âm thầm sửa nội dung cũ hay xoá tệp.</span></div>
<div class="lz-step"><span class="lz-k">Trạng thái 3a</span><span class="lz-t">Deprecated (Ngưng dùng)</span><span class="lz-d">Tính năng hoặc thành phần liên quan đã giải thể, quyết định không còn áp dụng (vẫn giữ tệp làm hồ sơ).</span></div>
<div class="lz-step"><span class="lz-k">Trạng thái 3b</span><span class="lz-t">Superseded by ADR-XXXX</span><span class="lz-d">Tải đã vượt Ngưỡng đổi ý! Tạo ADR <em>mới</em> ghi <code>Supersedes: ADR-0003</code> và đóng dấu bản cũ là <code>Superseded by ADR-0004</code>.</span></div>
</div>

<p>Các hệ thống lớn ngoài đời đều tiến hoá đúng theo chuỗi thay thế (<em>supersede chain</em>) này qua nhiều năm. Ví dụ, trong các bài blog kỹ thuật chính thức của Discord (<em>How Discord Stores Billions of Messages</em>, 2017 và <em>How Discord Stores Trillions of Messages</em>, 2023 — xem kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>), Discord không hề &ldquo;chọn sai ngớ ngẩn&rdquo; khi dùng MongoDB lúc đầu hay Cassandra năm 2017; mỗi kho dữ liệu đều hợp với quy mô của thời điểm đó, và mỗi lần đổi đều thay thế quyết định cũ khi nỗi đau vận hành thật sự vượt ngưỡng. Ngay trong dự án xuyên suốt EduHive của chúng ta, <code>ADR-0003</code> (giữ modular monolith trên 1 VPS cho 1–10 trường) vẫn được giữ nguyên trong Git khi dữ liệu cảm biến AIoT ở mốc 50 trường vượt <code>500 events/s</code> và <code>ADR-0004</code> thay thế nó bằng cách tách riêng đường ghi cảm biến qua hàng đợi + CSDL chuỗi thời gian.</p>

<h4>C. Mô hình C4 &amp; khung arc42 — ghép với ADR thế nào?</h4>
<ul>
  <li><strong>Mô hình C4 (Simon Brown — <a href="https://c4model.com/" target="_blank" rel="noopener">c4model.com</a>):</strong> Hãy hình dung C4 giống 4 mức phóng to của Google Maps cho kiến trúc phần mềm (<a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do">Legacy Code 2.5</a> đã làm quen với vẽ C4 Context/Container khi đọc mã cũ):
    <ul>
      <li><strong>Mức 1 — System Context (Ngữ cảnh hệ thống):</strong> Ai dùng hệ thống và nó nói chuyện với hệ thống ngoài nào (vd <em>Người học &amp; Quản trị → <code>cuongthai.com</code> → Cloudflare R2 &amp; Cổng LLM</em>).</li>
      <li><strong>Mức 2 — Container (Đơn vị chạy độc lập):</strong> Các tiến trình/kho dữ liệu triển khai riêng được (<em>Cloudflare/nginx, container Next.js, container Express API, PostgreSQL, Redis, máy build</em>). <strong>Từ ghế người thiết kế hệ thống, Mức 1 và Mức 2 là hai sơ đồ bạn kẹp ngay cạnh Design Doc và ADR</strong> — nhìn vào biết ngay <code>ADR-0001</code> và <code>ADR-0002</code> tác động vào hộp nào.</li>
      <li><strong>Mức 3 — Component &amp; Mức 4 — Code:</strong> Các module bên trong Express/Spring Boot (Mức 3) và sơ đồ lớp chi tiết (Mức 4). Structurizr DSL dùng để mô tả mô hình C4 <strong>Mức 1–3</strong> dưới dạng code; còn Mức 4 (Code) ít khi vẽ tay vì mã đổi quá nhanh và thường được sinh trực tiếp từ mã nguồn bằng IDE hoặc công cụ UML (học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-1-c4">Software Architecture 2.1</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">2.2</a> — khoá đang hoàn thiện).</li>
    </ul>
  </li>
  <li><strong>arc42 (Gernot Starke &amp; Peter Hruschka):</strong> Một bộ khung tài liệu kiến trúc mã nguồn mở gồm 12 mục gọn nhẹ, rất phổ biến ở các đội doanh nghiệp và dự án Java/Spring Boot. Với dự án nhỏ, bạn <em>không</em> cần viết đủ cả 12 mục — chỉ cần biết chỗ khớp của từng thứ mình đã học: Mục 3 là Ngữ cảnh (C4 Mức 1), Mục 5 là Khối xây dựng (C4 Mức 2–3), Mục 6 là Luồng chạy, và <strong>Mục 9 chính là Quyết định kiến trúc (sổ ADR của bạn)</strong>! Toàn bộ khung arc42 và chuẩn ISO/IEC/IEEE 42010 sẽ học bài bản ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-4-arc42-42010">Software Architecture 2.4</a> (khoá đang hoàn thiện).</li>
</ul>

<h4>D. Tự động kiểm định chất lượng ADR &amp; đồ thị vòng đời trên CI (Demo 2)</h4>
<p>Con người rất hay quên ghi hệ quả tiêu cực, để sót liên kết chết kiểu <code>Supersedes: ADR-9999</code>, hoặc vô tình merge hai PR trùng số ADR (vd <code>0006-a.md</code> và <code>0006-b.md</code>). Trong <code>chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs</code>, ta chạy <strong>Bộ kiểm định 9 chốt &amp; Đồ thị vòng đời ADR</strong> (<code>A01</code>–<code>A09</code>, trong đó <code>A09</code> chặn cứng trùng mã ADR và bất kỳ ADR nào trượt sẽ đặt <code>process.exitCode = 1</code> để CI báo đỏ thật sự) trên cả 5 tệp Markdown thật trong <code>chay/sysd-12-2-adr/adrs/</code> — gồm cả một bản nháp &ldquo;ADR quảng cáo&rdquo; cố tình viết ẩu (<code>0005-bad-marketing-adr.md</code>) không số liệu, không phương án loại, không điểm yếu và trỏ liên kết ma:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs</span>
<span class="tok-comment">// Các chốt A05 (đánh đổi cân bằng), A06 (Ngưỡng đổi ý), A07 (liên kết thay thế), A09 (trùng mã ADR), + mã thoát 1</span>
{ id: &#39;A05&#39;, name: &#39;Consequences can bang (co CA Positive va Negative)&#39;, weight: 15, pass: hasPositive &amp;&amp; hasNegative },
{ id: &#39;A06&#39;, name: &#39;Co Reversibility Trigger (nguong doi y dinh luong)&#39;, weight: 15, pass: hasTriggerCondition },
{ id: &#39;A07&#39;, name: &#96;Lien ket Supersedes/Superseded-By 2 chieu hop le (&#36;{linkNote})&#96;, weight: 10, pass: linkOk },
{ id: &#39;A09&#39;, name: &#96;So ADR duy nhat trong thu muc — chan cung (&#36;{uniqueNote})&#96;, weight: 5, pass: uniqueId },
<span class="tok-comment">// Cuối script: trả mã thoát khác 0 để chặn merge trên CI khi có ADR bị từ chối</span>
if (rejectedDrafts.length &gt; 0) process.exitCode = 1;</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — lưu ý script thoát với mã <code>1</code> chính vì <code>ADR-0005</code> bị chặn; máy kiểm dò cấu trúc, tính duy nhất của mã và toàn vẹn liên kết, còn người review vẫn phải soát xem lập luận và con số có trung thực không):</p>
<div class="out">=== KIEM DINH CHAT LUONG ADR &amp; DO THI VONG DOI (5 tep) ===

[ADR-0001] 0001-build-docker-off-vps.md — 100/100 (DAT CHUAN MERGE)
  Status: Accepted | Date: 2026-08-19
  [ALL PASS] Qua ca 9 chot he thong.

[ADR-0002] 0002-no-push-to-deploy.md — 100/100 (DAT CHUAN MERGE)
  Status: Accepted | Date: 2026-09-24
  [ALL PASS] Qua ca 9 chot he thong.

[ADR-0003] 0003-eduhive-single-vps-monolith.md — 100/100 (DAT CHUAN MERGE)
  Status: Superseded by ADR-0004 | Date: 2026-10-01
  [ALL PASS] Qua ca 9 chot he thong.

[ADR-0004] 0004-eduhive-decouple-iot-telemetry.md — 100/100 (DAT CHUAN MERGE)
  Status: Accepted | Date: 2026-12-10
  [ALL PASS] Qua ca 9 chot he thong.

[ADR-0005] 0005-bad-marketing-adr.md — 30/100 (TU CHOI (CAN SUA))
  Status: Accepted | Date: 2026-12-12
  [FAIL -15d] A02: Context co bang chung/so lieu cu the
  [FAIL -15d] A03: Co &gt;= 2 phuong an va it nhat 1 phuong an da LOAI
  [FAIL -15d] A05: Consequences can bang (co CA Positive va Negative)
  [FAIL -15d] A06: Co Reversibility Trigger (nguong doi y dinh luong)
  [FAIL -10d] A07: Lien ket Supersedes/Superseded-By 2 chieu hop le (Supersedes tro toi ADR-9999 khong ton tai)

=== CHI MUC &amp; DO THI VONG DOI ADR ===
- ADR-0001 | Accepted                | 100/100 | DAT CHUAN MERGE (hieu luc doc lap)
- ADR-0002 | Accepted                | 100/100 | DAT CHUAN MERGE (hieu luc doc lap)
- ADR-0003 | Superseded by ADR-0004  | 100/100 | DAT CHUAN MERGE --(thay the boi)--&gt; ADR-0004
- ADR-0004 | Accepted                | 100/100 | DAT CHUAN MERGE &lt;--(thay the cho)-- ADR-0003
- ADR-0005 | Accepted                |  30/100 | TU CHOI (CAN SUA) &lt;--(thay the cho)-- ADR-9999

Tong ket: Hieu luc &amp; dat chuan = [ADR-0001, ADR-0002, ADR-0004] | Lich su da thay the (giu nguyen, KHONG xoa) = [ADR-0003] | Bi chan o CI = [ADR-0005]
Exit code: 1 (chan merge tren CI vi co 1 ADR khong dat chuan)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — &ldquo;ADR quảng cáo&rdquo; và thói quen sửa đè âm thầm.</strong> Hai thói quen xấu phá hỏng sổ ADR rất nhanh: (1) viết ADR như bài PR công nghệ (&ldquo;Tích cực: mở rộng tốt, đẹp CV&rdquo;, không ghi nổi một điểm yếu — đúng lỗi chốt <code>A05</code> vừa tóm gọn ở <code>ADR-0005</code>), và (2) sửa đè trực tiếp vào tệp ADR đã <code>Accepted</code> khi đổi ý, xoá sạch dấu vết vì sao đoạn mã cũ từng tồn tại. <strong>Cách tránh:</strong> Không duyệt bất kỳ ADR nào thiếu hệ quả tiêu cực và Ngưỡng đổi ý đo được; khi đổi quyết định, luôn mở một ADR đánh số mới kèm <code>Supersedes: ADR-XXXX</code> và chỉ cập nhật đúng dòng <code>Status</code> ở tệp cũ.</p></div>

<h3>6. Góc kẻ xấu, rủi ro vận hành và 5 tình huống &ldquo;Nếu… thì sao?&rdquo;</h3>
<p>Bản ghi ADR nằm ngay trong kho Git — đôi khi được mở công khai, bàn giao cho nhà thầu ngoài, hoặc kiểm tra khi kiểm toán. Hãy lường trước ba rủi ro bảo mật và quản trị dưới đây trước khi commit bản ADR đầu tiên:</p>
<ul>
  <li><strong>Rủi ro 1 — Lộ lọt hạ tầng (information disclosure) qua tài liệu kiến trúc:</strong> Một dev dán nguyên địa chỉ IP VPS production, dải mạng nội bộ, tên bucket R2 thật hoặc từng bước tái hiện một lỗ hổng vượt rate-limit chưa vá vào <code>docs/adr/</code> để &ldquo;đủ bối cảnh&rdquo;. Nếu kho mã bị công khai, chia sẻ cho bên thứ ba hoặc rò rỉ từ máy cá nhân, kẻ xấu nhận ngay bản đồ trinh sát miễn phí. <strong>Cách phòng:</strong> Chỉ ghi <em>kiến trúc trừu tượng, dung lượng và bất biến</em> (vd &ldquo;một VPS 6 GB RAM&rdquo;, &ldquo;bucket lưu trữ tách hộp cát ngoài production&rdquo;) — tuyệt đối không ghi IP/hostname nội bộ, bí mật, khoá API hay bước khai thác lỗ hổng.</li>
  <li><strong>Rủi ro 2 — Âm thầm bào mòn hàng rào bảo vệ:</strong> Để &ldquo;đẩy nhanh bản phát hành chiều thứ Sáu&rdquo;, ai đó âm thầm xoá hoặc sửa ADR quy định hộp cát R2/email ngoài production hoặc trần chi phí AI theo ngày. Nếu không có chốt duyệt, một hàng rào tài chính hay an ninh quan trọng biến mất không ai hay. <strong>Cách phòng:</strong> Thêm <code>CODEOWNERS</code> cho <code>docs/adr/</code> <em>kèm</em> cấu hình <strong>Branch Protection / Repository Rulesets</strong> trên GitHub bật <strong>&ldquo;Require review from Code Owners&rdquo;</strong>, kèm tắt quyền bypass của admin (bật <strong>&ldquo;Do not allow bypassing the above settings&rdquo;</strong> trong Branch Protection hoặc bỏ quyền bypass trong Ruleset) nếu muốn chặn cả chủ repo tự merge, và đặt job CI <code>adr-lint</code> (Demo 2, không đặt bộ lọc <code>paths:</code> để mọi PR đều báo trạng thái) làm <strong>Required status check</strong> — vì một mình tệp <code>CODEOWNERS</code> chỉ tự gắn reviewer chứ không chặn merge.</li>
  <li><strong>Rủi ro 3 — &ldquo;Rửa quyết định&rdquo; (ADR laundering):</strong> Một thành viên tự ý dựng cụm MongoDB hoặc bật lại push-to-deploy mà không hỏi ai, rồi hai tuần sau mới mở PR tạo ADR gắn sẵn <code>Accepted</code> để hợp thức hoá. <strong>Cách phòng:</strong> Mọi ADR mới phải mở ở trạng thái <code>Proposed</code> <em>trước khi</em> PR hạ tầng tương ứng được merge; người duyệt kiểm mốc thời gian và các phương án loại thật sự.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm &ldquo;ADR bất biến&rdquo; với &ldquo;kiến trúc không bao giờ được đổi.&rdquo;</strong> Nhiều bạn mới ngại viết ADR vì sợ &ldquo;lỡ ký Accepted rồi sau này không được đổi nữa thì sao?&rdquo; Đó là hiểu ngược. Tính bất biến chỉ áp cho <strong>nhật ký lịch sử</strong> (giống commit Git hay dòng sổ cái). Còn <strong>hệ thống</strong> đương nhiên phải tiến hoá — và ghi sẵn Ngưỡng đổi ý lại khiến việc đổi hướng <em>dễ và ít tranh cãi cảm tính hơn</em> vì cả đội đã thống nhất từ đầu xem con số nào mở khoá giai đoạn tiếp theo.</p></div>

<p>Hãy thử sức sổ ADR của bạn với 5 câu hỏi <strong>&ldquo;Nếu… thì sao?&rdquo;</strong> hay gặp nhất ngoài thực tế:</p>
<ol>
  <li><strong>Nếu máy build bị hỏng hoặc mất điện lúc 11 giờ đêm đúng lúc <code>cuongthai.com</code> gặp sự cố P0 thì sao?</strong> Chính vì <code>ADR-0001</code> đã ghi thẳng <em>Hệ quả tiêu cực</em> này, bạn chuẩn bị sẵn đường lui từ trước: lưu một cấu hình dựng khẩn cấp dự phòng (vd runner cloud bật khi cần hoặc laptop dự phòng có cùng Dockerfile đã chốt + bước kiểm glibc trước khi push), và ưu tiên rollback ngay về digest ảnh cũ đã nằm sẵn trên registry thay vì liều biên dịch sống trên VPS 6 GB.</li>
  <li><strong>Nếu hai thành viên cùng mở hai ADR trùng mã <code>ADR-0006</code> trong cùng một sprint thì sao?</strong> Đừng tin vào xung đột tên tệp của Git: hai PR gần như luôn đặt slug khác nhau (<code>0006-a.md</code> và <code>0006-b.md</code>) nên Git merge êm cả hai và sổ ADR có hai bản <code>ADR-0006</code> mà không ai hay! <strong>Cách chặn:</strong> Bắt buộc mã ADR duy nhất ngay trên CI (chốt <code>A09</code> trong Demo 2 chặn cứng với mã thoát <code>1</code> hễ phát hiện hai tệp trùng số) hoặc áp dụng quy ước đánh số lúc merge (PR nháp ghi <code>NNNN-slug.md</code> và chỉ gán số thứ tự ngay trước khi merge).</li>
  <li><strong>Nếu hệ thống chạm đúng Ngưỡng đổi ý trong ADR (vd cảm biến AIoT EduHive vượt 500 events/s) thì sao?</strong> Đáng mừng — bản ADR đã hoàn thành nhiệm vụ! Bạn mở một ADR <code>Proposed</code> mới (<code>ADR-0004</code>) kèm số đo tải mới, ghi <code>Supersedes: ADR-0003</code>, rồi khi merge xong chỉ sửa đúng dòng trạng thái của <code>ADR-0003</code> thành <code>Superseded by ADR-0004</code>.</li>
  <li><strong>Nếu sáu tháng sau khách hàng hoặc hội đồng bảo vệ đồ án hỏi: &ldquo;Sao không dùng microservices hay Kubernetes?&rdquo; thì sao?</strong> Thay vì lúng túng giải thích suông, bạn mở thẳng <code>ADR-0003</code> (kèm lập luận <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a>): cỡ đội 3 người, tải <code>~2.400 booking/ngày</code>, <code>&lt; 50 events/s</code>, ngân sách <code>~20–40 USD/tháng</code> và Ngưỡng đổi ý cụ thể (ngay cả khi lên 50 trường ở <code>ADR-0004</code>, luồng đặt phòng cốt lõi cũng chỉ đạt đỉnh <code>~2,1 booking/s</code>). Uy tín kỹ thuật tăng vọt ngay lập tức.</li>
  <li><strong>Nếu đi thực tập bạn tiếp quản một dự án cũ không có lấy một bản ADR nào và người viết cũ đã nghỉ thì sao?</strong> Đừng đoán mò rồi tiện tay xoá mã. Hãy &ldquo;khảo cổ&rdquo; qua lịch sử Git, ticket sự cố và hỏi người vận hành (<a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-4-nguoi-viet-cu">Legacy Code 8.4</a>), rồi viết một bản <code>ADR-0001</code> hồi cố ghi rõ trong Context: <em>&ldquo;Ghi nhận hồi cố ngày YYYY-MM-DD dựa trên hành vi production hiện tại và log sự cố.&rdquo;</em></li>
</ol>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Dù bạn làm ở công ty sản phẩm (product) hay đi thực tập ở công ty outsourcing hay làm đồ án nhóm, các đội duy trì được thói quen ADR lâu dài đều làm ba việc rất gọn:</p>
<ul>
  <li><strong>Đặt sổ ADR ngay trong kho Git tại <code>docs/adr/</code>:</strong> Tài liệu nằm tách rời trên Confluence rất dễ mốc vì dev sửa mã xong quên cập nhật wiki. Đặt <code>docs/adr/0001-….md</code> trong Git giúp ADR đi cùng nhánh mã, hiện trong diff của Pull Request, gắn link trực tiếp từ chú thích mã (<code>// Xem docs/adr/0002-no-push-to-deploy.md</code>) và tìm thấy ngay bằng <code>git grep</code>.</li>
  <li><strong>Khoá bằng <code>CODEOWNERS</code> + Branch Protection + job CI bắt buộc:</strong> Điểm cực quan trọng: một mình tệp <code>CODEOWNERS</code> <em>không chặn bất kỳ thứ gì</em> (nó chỉ tự động mời reviewer; chủ repo hoặc thành viên vẫn tự bấm merge được). Để biến nó thành chốt chặn thật trên GitHub, bạn phải bật <strong>Branch Protection / Repository Rulesets</strong> cho nhánh <code>main</code> gồm: (1) bật <strong>&ldquo;Require review from Code Owners&rdquo;</strong> — kèm tuỳ chọn riêng để tắt quyền bypass của admin (bật <strong>&ldquo;Do not allow bypassing the above settings&rdquo;</strong> trong Branch Protection hoặc bỏ quyền bypass trong Ruleset) nếu muốn chặn cả chủ repo, và (2) đặt job <code>adr-lint</code> bên dưới làm <strong>Required status check</strong>. <strong>Lưu ý CI cực quan trọng:</strong> <em>không</em> thêm bộ lọc <code>paths:</code> vào <code>on.pull_request</code> khi job đó là Required status check — nếu không, mọi PR không chạm tới <code>docs/adr/</code> sẽ không kích hoạt workflow và bị treo ở trạng thái <code>Expected — Waiting for status</code> mãi mãi, chặn merge toàn bộ kho mã. Hãy bỏ <code>paths:</code> để <code>adr-lint</code> luôn chạy và để script tự quyết định có ADR nào cần kiểm (script thoát <code>0</code> êm khi <code>docs/adr</code> chưa có tệp hoặc mọi tệp đều đạt; nếu muốn giữ <code>paths:</code> thì không đặt job đó làm Required trực tiếp). Vì Demo 2 đặt <code>process.exitCode = 1</code> mỗi khi có ADR trượt 9 chốt, mọi ADR thiếu mục hoặc trùng số sẽ làm job báo đỏ và chặn merge tự động. Dưới đây là cấu hình minh hoạ cho GitHub Actions và <code>CODEOWNERS</code> (<em>đoạn này không chạy trong bài — cần runner GitHub Actions thật; lệnh kiểm định tương đương đã chạy cục bộ ở Demo 2 phía trên — ở kho mã riêng của bạn, có thể chép script đó sang <code>scripts/check-adrs.mjs</code></em>):</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># Minh hoạ .github/workflows/adr-check.yml (không chạy ở đây; gọi đúng bộ kiểm Demo 2, thoát mã 1 khi trượt)</span>
<span class="tok-comment"># Cố ý KHÔNG dùng bộ lọc paths: — vì adr-lint là Required status check, job phải chạy trên mọi PR</span>
<span class="tok-comment"># để PR ngoài docs/adr/ không bị treo mãi ở &quot;Expected — Waiting for status&quot;.</span>
<span class="tok-comment"># Trong kho mã riêng, bạn có thể trỏ thẳng hoặc chép script này thành scripts/check-adrs.mjs</span>
name: Validate ADRs
on:
  pull_request:
jobs:
  adr-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Run 9-gate ADR quality &amp; lifecycle graph check
        run: node chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs docs/adr

<span class="tok-comment"># Minh hoạ .github/CODEOWNERS (phải đi kèm Branch Protection/Ruleset:</span>
<span class="tok-comment"># bật &quot;Require review from Code Owners&quot; + tắt bypass admin nếu cần + đặt &quot;adr-lint&quot; làm Required status check)</span>
<span class="tok-comment"># /docs/adr/   @tech-lead @system-owner</span></code></pre>

<ul>
  <li><strong>Nối cầu giữa đội Product và Outsourcing:</strong> Trong dự án outsourcing dùng bảng tính BD/DD chặt chẽ, khách hàng rất hay đổi PM giữa chừng hoặc chất vấn lại quyết định cũ lúc nghiệm thu UAT (&ldquo;Sao hệ thống không tự deploy khi commit?&rdquo; hoặc &ldquo;Sao dữ liệu cảm biến tách khỏi bảng đặt phòng?&rdquo;). Chỉ cần một thư mục <code>docs/adr/</code> gọn 5–8 tệp suốt cả dự án, mỗi tệp đúng 1 trang, là mọi cuộc tranh luận cảm tính đổi thành 2 phút tra cứu minh bạch. Còn với người làm sản phẩm một mình (<a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án một mình 5 vai 5.1</a>), ADR chính là bức thư gửi cho bản thân mình của sáu tháng sau — vì lúc đó chính <em>bạn</em> là người mới đã quên vì sao mình đặt hàng rào ấy!</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — &ldquo;ADR là gì, và nó khác gì với Design Doc hay tin nhắn commit Git?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> ADR (Architecture Decision Record) là tệp Markdown ngắn 0,5–1 trang, bất biến, lưu trong Git để ghi lại chữ <em>vì sao</em> của một quyết định kiến trúc sống lâu: Bối cảnh kèm con số, phương án đã loại, hệ quả tích cực lẫn tiêu cực và ngưỡng đổi ý. Design Doc là bản đề xuất dài 2–6 trang viết trước dự án nhiều tuần (gồm API, schema, kế hoạch triển khai và rollback) rồi thường tách ra 1–3 ADR; còn commit Git chỉ mô tả một diff mã nhỏ và sẽ chìm sau vài trăm commit.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao không được xoá ADR đã lỗi thời?&rdquo; → Vì xoá sẽ gây quên quyết định (Decision Amnesia): người sau không hiểu ràng buộc cũ tồn tại vì cái gì và dễ lặp lại sự cố cũ. Hãy giữ tệp đó và đánh dấu <code>Superseded by ADR-XXXX</code>.
    <br><em>Lỗi hay gặp:</em> Nói ADR là tài liệu kiến trúc dày 20 trang hoặc ghi nhật ký sửa từng bug nhỏ hằng ngày.</li>
  <li><strong>1–2 năm — &ldquo;Hãy kể một quyết định hơi ngược số đông mà bạn đã (hoặc sẽ) ghi vào ADR, nêu rõ cả mặt tiêu cực của nó.&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Trên <code>cuongthai.com</code> (chạy 1 VPS 6 GB RAM), có hai ADR điển hình: build ảnh Docker ở một máy build riêng thay vì trên VPS (sau khi build song song trên VPS bị OOM exit 137, cache phình 7,6 GB chung đĩa Postgres và đĩa tụt còn 1,8 GB <code>ENOSPC</code>), và bỏ push-to-deploy để dùng một script chạy tay chốt SHA (sau khi auto-deploy đua nhau gây 500 lệch schema và container mồ côi). Cả hai đều ghi rõ mặt tiêu cực — phụ thuộc máy build khi hotfix gấp và thêm bước thao tác tay — kèm Ngưỡng đổi ý định lượng (chuyển sang CD tự động khi có &ge; 2–3 kỹ sư deploy hằng ngày và đủ khoá cứng).
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Sao không dùng mỗi <code>concurrency:</code> của GitHub Actions là xong?&rdquo; → Vì mỗi nhóm <code>concurrency:</code> chỉ giữ 1 job đang chạy và tối đa 1 job pending, tự huỷ job pending cũ (thậm chí huỷ luôn job đang deploy giữa chừng nếu bật <code>cancel-in-progress: true</code>). Nó chỉ tuần tự hoá và huỷ pending cũ chứ <em>không</em> kiểm điều kiện nghiệp vụ (đã có lượt chạy nào chưa, phiên bản đó đã công bố chưa), và cũng không thay thế được chốt SHA, kiểm ABI trước đẩy hay trình tự migrate trước swap.
    <br><em>Lỗi hay gặp:</em> Chỉ kể mặt tốt (&ldquo;gọn hơn, nhanh hơn&rdquo;) mà giấu nhẹm điểm yếu hoặc không có con số thật.</li>
  <li><strong>3+ năm — &ldquo;Bạn phân biệt việc nào đáng viết ADR với việc nào là giấy tờ rườm rà ra sao, và giữ sổ ADR không bị chết mốc thế nào?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Dùng bộ lọc theo chi phí đảo ngược, vùng ảnh hưởng và độ bất ngờ (cửa hai chiều vs cửa một chiều — việc revert 1 PR là xong thì bỏ qua ADR, việc khó đảo ngược hoặc gây bất ngờ cao thì bắt buộc viết): refactor nhỏ hoặc sửa UI dễ hoàn tác chỉ để ở mô tả PR; chọn CSDL, mô hình deploy, ranh giới nhất quán và các hàng rào vận hành không hiển nhiên thì bắt buộc viết ADR. Để ADR không mốc, đặt ngay tại <code>docs/adr/</code> trong Git, bật Branch Protection (&ldquo;Require review from Code Owners&rdquo; đi kèm <code>CODEOWNERS</code>, và tắt quyền bypass admin nếu cần) + đặt job CI 9 chốt (<code>adr-lint</code>, không dùng bộ lọc <code>paths:</code> để PR ngoài <code>docs/adr/</code> không bị treo chờ trạng thái; gồm chặn trùng mã và kiểm liên kết <code>Supersedes</code> 2 chiều) làm Required status check, và trỏ ADR từ sơ đồ C4 Container cùng mẫu PR.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;C4 và arc42 ghép vào đâu cạnh ADR?&rdquo; → C4 Mức 1–2 vẽ bản đồ hệ thống hiện tại (<em>có gì</em>), ADR giải thích <em>vì sao</em> các lựa chọn quan trọng trên bản đồ đó ra đời, còn arc42 là bộ khung 12 mục tuỳ chọn có Mục 9 trỏ thẳng về sổ ADR.
    <br><em>Lỗi hay gặp:</em> Cất ADR vào thư mục Word/Confluence tách khỏi Git và PR, dẫn tới tài liệu lệch hẳn thực tế chỉ sau vài sprint.</li>
  <li><strong>Senior / Staff — &ldquo;Sáu tháng sau khi duyệt ADR, số đo chạm đúng Ngưỡng đổi ý — hoặc có kỹ sư muốn đảo ngược ADR dù chưa chạm ngưỡng. Bạn xử lý hai tình huống đó thế nào?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Khi chạm ngưỡng định lượng (vd cảm biến AIoT EduHive vượt 500 events/s kéo p99 đặt phòng quá 250 ms), ta mở ADR <code>Proposed</code> mới kèm số đo production mới, đánh dấu <code>Supersedes</code> bản cũ mà không xoá lịch sử, rồi lập kế hoạch di chuyển từng pha. Còn khi ai đó muốn lật lại ADR mà <em>chưa</em> chạm ngưỡng, ADR giúp gỡ cảm tính khỏi cuộc họp: hỏi xem có bằng chứng mới nào (chi phí, sự cố, độ trễ, ràng buộc đội ngũ) làm sai bối cảnh cũ không. Có bằng chứng mới thì viết ADR thay thế; còn nếu chỉ theo sở thích (&ldquo;dùng Kubernetes cho oai&rdquo;) thì bản ADR cắt gọn cuộc tranh luận trong 5 phút.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Lỗi bảo mật nào hay gặp khi lưu ADR trong Git?&rdquo; → Dán IP nội bộ, khoá bí mật hoặc bước khai thác lỗ hổng chưa vá vào mục Context; ADR chỉ nên ghi lớp mối đe doạ và bất biến bảo vệ.
    <br><em>Lỗi hay gặp:</em> Hoặc biến ADR cũ thành giáo điều dù tải đã tăng 10 lần, hoặc để mọi người tự ý phá rào mà không ghi lại đánh đổi mới.</li>
</ol>

<h3>9. Chạy thử từng bước trên máy bạn</h3>
<p>Cả ba chương trình demo chỉ dùng module dựng sẵn của Node.js (không cần <code>npm install</code>, không gọi mạng ngoài). Trên Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> chạy thẳng không cần cờ (nếu máy bạn đang ở Node 22.5–22.12, thêm <code>--experimental-sqlite</code> ngay sau <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tính chi phí Quên quyết định, Ma trận phân loại và bài toán RAM VPS 6 GB vs máy build riêng</span>
node chay/sysd-12-2-adr/01-uoc-luong-chi-phi-quen-quyet-dinh.mjs

<span class="tok-comment"># 2. Kiểm định 5 tệp ADR thật qua 9 chốt (thoát mã 1 chính vì ADR-0005 bị chặn!)</span>
node chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs

<span class="tok-comment"># 3. Mô phỏng đua push-to-deploy vs khoá 2 kết nối SQLite (BEGIN IMMEDIATE/PRIMARY KEY) + smoke-test</span>
node chay/sysd-12-2-adr/03-mo-phong-tranh-chap-deploy-va-chot-adr.mjs</code></pre>

<p>Sang <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3 (Modular monolith và microservices, nói thật)</a>, bạn sẽ áp dụng đúng kỷ luật đánh đổi này cho quyết định kiến trúc gây tranh cãi nhiều nhất trong giới backend. Sau đó ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Bài 12.5 (🧪 Lab chương 12 + 🛠 Mốc dự án 12)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Bài 13.4 (Bảo vệ dự án cuối khoá)</a>, bạn sẽ nộp và bảo vệ một bản Design Doc hoàn chỉnh kèm đúng <strong>3 bản ADR</strong> cho dự án của riêng mình.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Thử tải mô hình Quên quyết định ở đội ngũ có biến động nhân sự cao:</strong> Chạy <code>DEV_RATE_VND=300000 RELITIGATE_EVENTS=5 OUTAGE_HOURS_IF_BROKEN=8 node chay/sysd-12-2-adr/01-uoc-luong-chi-phi-quen-quyet-dinh.mjs</code>. So sánh mức tiết kiệm mới (<code>+15.55h</code> / <code>+4,665,000 VND</code> cho mỗi quyết định lớn trong 18 tháng) với lần chạy mặc định (<code>+8.80h</code> / <code>+1,760,000 VND</code>), và giải thích vì sao đội hay đón người mới/thực tập sinh càng hưởng lợi lớn từ ADR.</li>
  <li><strong>Kích hoạt sự cố thiếu route 404 ngày 02/07/2026 trong Demo 3:</strong> Chạy <code>SIMULATE_MISSING_ROUTE=1 node chay/sysd-12-2-adr/03-mo-phong-tranh-chap-deploy-va-chot-adr.mjs</code>. Quan sát Bước 1–2 từ chối <code>connSecond</code> bằng hai lỗi SQLite thật (<code>database is locked</code> và <code>UNIQUE constraint failed: deploy_locks.env</code>), và Bước 5 bắt lỗi <code>HTTP 404: Thieu route /api/v1/gifs tren anh sha-a101</code> rồi tự động lùi về <code>sha-v1-stable</code> (<code>HTTP 200 OK!</code>). Giải thích vì sao cú rollback chạy êm dù <code>ALTER TABLE posts ADD COLUMN feed_rank</code> đã thực thi xong.</li>
  <li><strong>Sửa bản &ldquo;ADR quảng cáo&rdquo; bị từ chối (<code>0005-bad-marketing-adr.md</code>):</strong> Chép <code>chay/sysd-12-2-adr/adrs/0005-bad-marketing-adr.md</code> sang <code>/tmp/0005-fixed-adr.md</code>. Xoá dòng liên kết ma <code>- Supersedes: ADR-9999</code>, viết lại mục <code>Context</code> kèm số liệu tải/chi phí thật, thêm <code>## Alternatives Considered</code> (&ge; 2 phương án có ít nhất 1 phương án <code>Rejected</code>), thêm mục <code>### Negative</code> dưới <code>## Consequences</code>, và thêm <code>## Reversibility Trigger</code> định lượng. Chạy kiểm bằng <code>node chay/sysd-12-2-adr/02-adr-validator-va-do-thi-vong-doi.mjs /tmp/0005-fixed-adr.md</code>.</li>
  <li><strong>Tự viết 1 bản ADR thật cho dự án của bạn (LabFlow AI hoặc đồ án nhóm):</strong> Chọn một quyết định đạt <code>&gt;= 9/15</code> trên Ma trận phân loại (vd vì sao chọn Cloudflare R2 thay vì S3, hoặc vì sao chặn đặt trùng bằng ràng buộc PostgreSQL thay vì chỉ dùng khoá Redis), lưu vào <code>/tmp/my-adr-0001.md</code> theo khuôn mẫu chép sẵn bên dưới, rồi chạy Demo 2 kiểm định cho tới khi qua đủ 9 chốt với <code>Exit code: 0</code>.</li>
</ol>
<p><strong>Khuôn mẫu ADR rỗng khớp đủ 9 chốt validator</strong> (chép nguyên khối rồi thay phần trong ngoặc nhọn):</p>
<pre><code class="language-text"># ADR-0001: &lt;Verb phrase stating the concrete architectural choice&gt;

- Status: Proposed
- Date: 2026-12-14
- Deciders: &lt;Your Name / Team&gt;
- Supersedes: ADR-0000

## Context
&lt;Describe current scale, hardware, budget, or incident dates with at least one number + accepted unit, e.g., 2,400 bookings/day, 6 GB RAM, 40 USD, 250 ms, 40% cost cut, or an ISO date 2026-12-14.&gt;

## Alternatives Considered
- Option A (Rejected): &lt;Serious alternative&gt;. Downside: &lt;concrete cost, latency, or ops trade-off&gt;.
- Option B (Chosen): &lt;Selected option&gt;. Reason: &lt;why it wins under current constraints&gt;.

## Decision
&lt;One or two clear active-voice sentences (&gt;= 40 characters) stating exactly what the team commits to do.&gt;

## Consequences
### Positive
- &lt;Concrete benefit 1&gt;

### Negative
- &lt;Concrete pain, limit, or risk we knowingly accept&gt;

## Reversibility Trigger
&lt;At least 30 characters with a measurable threshold (&gt;=, &gt;, &lt;, number, events/s, ms, USD, or engineers) stating when to supersede this ADR.&gt;</code></pre>
<p><strong>Lưu ý cú pháp validator:</strong> Xoá dòng <code>- Supersedes: ADR-0000</code> nếu ADR của bạn không thay thế tệp cũ nào cùng thư mục (nếu có thay thế, tệp cũ phải ghi khớp <code>- Superseded-By: ADR-XXXX</code>). Giá trị <code>Status</code> hợp lệ: <code>Proposed</code>, <code>Accepted</code>, <code>Deprecated</code>, hoặc <code>Superseded by ADR-NNNN</code>. Danh sách đơn vị được chấp nhận trong <code>Context</code>: <code>GB</code>, <code>MB</code>, <code>ms</code>, <code>s</code>, <code>USD</code>, <code>VND</code>, <code>%</code>, <code>events/s</code>, <code>req/s</code>, <code>QPS</code>, <code>write/s</code>, <code>bookings</code>, <code>bookings/day</code>, <code>bookings/s</code>, <code>users</code>, <code>cores</code>, <code>nhan</code>, <code>commits</code>, <code>hours</code>, <code>phut</code>, hoặc ngày chuẩn ISO (<code>YYYY-MM-DD</code>).</p>
<p><strong>Đạt khi:</strong> Bước 1 in ra <code>+15.55h (+4,665,000 VND)</code>, Bước 2 từ chối <code>connSecond</code> bằng lỗi khoá SQLite thật và tự lùi bản từ <code>HTTP 404</code> về <code>sha-v1-stable</code> (<code>HTTP 200 OK!</code>), và cả hai tệp <code>/tmp/0005-fixed-adr.md</code> lẫn <code>/tmp/my-adr-0001.md</code> đều đạt <code>100/100 (DAT CHUAN MERGE)</code> với <code>Exit code: 0</code> trên Demo 2.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ADR — Architecture Decision Record (Bản ghi quyết định kiến trúc)</span><span class="v">Tệp Markdown ngắn (0,5–1 trang), bất biến lưu trong Git ghi lại một quyết định kiến trúc sống lâu kèm bối cảnh có số, phương án loại, hệ quả hai chiều và ngưỡng đổi ý.</span></div>
<div class="kv"><span class="k">Chesterton&#39;s Fence (Hàng rào Chesterton)</span><span class="v">Nguyên tắc không bao giờ gỡ bỏ một ràng buộc hay rào chắn sẵn có cho tới khi bạn hiểu rõ sự cố ban đầu mà nó được dựng lên để chặn.</span></div>
<div class="kv"><span class="k">Decision Amnesia (Quên quyết định)</span><span class="v">Tình trạng cả đội tốn giờ tranh luận lại chuyện đã chốt và gây lại sự cố cũ chỉ vì không ghi lại chữ &ldquo;vì sao&rdquo; của một rào chắn kiến trúc.</span></div>
<div class="kv"><span class="k">Nygard Template (Mẫu Nygard)</span><span class="v">Khuôn ADR gọn nhẹ do Michael Nygard phổ biến năm 2011 (Title, Status, Context, Decision, Consequences), được mở rộng thêm Alternatives và Reversibility Trigger.</span></div>
<div class="kv"><span class="k">Supersede (Thay thế chỉ ghi thêm)</span><span class="v">Cơ chế thay một ADR <code>Accepted</code> đã hết thời bằng cách viết ADR đánh số mới (<code>Supersedes: ADR-XXXX</code>) và đóng dấu bản cũ là <code>Superseded by</code> mà không xoá lịch sử.</span></div>
<div class="kv"><span class="k">Reversibility Trigger (Ngưỡng đổi ý)</span><span class="v">Mốc lưu lượng, độ trễ, chi phí hoặc cỡ đội cụ thể ghi sẵn trong ADR báo hiệu thời điểm nên mở lại và thay thế quyết định cũ.</span></div>
<div class="kv"><span class="k">C4 Model (Mô hình C4)</span><span class="v">Bản đồ kiến trúc 4 mức phóng to của Simon Brown (Context, Container, Component, Code), trong đó Mức 1–2 kẹp thẳng cạnh Design Doc và ADR.</span></div>
<div class="kv"><span class="k">arc42 (Khung tài liệu arc42)</span><span class="v">Bộ khung tài liệu kiến trúc thực dụng gồm 12 mục, trong đó Mục 9 (&ldquo;Quyết định kiến trúc&rdquo;) là chỗ gắn trực tiếp sổ ADR của hệ thống.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Design Doc</strong> giúp thống nhất một dự án nhiều tuần <em>trước khi</em> code rồi được lưu trữ; <strong>ADR</strong> sống lâu dài trong <code>docs/adr/</code> như tấm bảng đồng 0,5–1 trang giải thích <em>vì sao</em> một hàng rào tồn tại (chặn lặp lại sự cố kiểu Hàng rào Chesterton).</li>
  <li>Tránh rác ADR: chấm điểm theo chi phí đảo ngược + vùng ảnh hưởng + độ bất ngờ, chỉ viết ADR cho quyết định tác động lớn hoặc dễ gây ngạc nhiên cho người mới (<code>&gt;= 9/15</code>).</li>
  <li>Hai ADR thật của <code>cuongthai.com</code> — <code>ADR-0001</code> (build ở máy riêng, không build trên VPS 6 GB) và <code>ADR-0002</code> (bỏ push-to-deploy, dùng 1 script có khoá + chốt SHA) — sinh ra trực tiếp từ sự cố OOM (exit 137), ENOSPC (1,8 GB đĩa), 500 lệch schema và rò rỉ <code>HEAD</code>, được mô phỏng ở Demo 3 với 2 cơ chế chạy thật trên SQLite (lỗi 500 lệch schema và tranh chấp khoá 2 kết nối <code>BEGIN IMMEDIATE</code>/<code>PRIMARY KEY</code>).</li>
  <li>Mỗi ADR từ ghế người thiết kế hệ thống bắt buộc có Bối cảnh kèm số liệu, &ge; 2 Phương án (nêu rõ phương án loại), <em>đủ cả</em> Hệ quả tích cực lẫn tiêu cực, <strong>Ngưỡng đổi ý</strong> đo được và mã ADR duy nhất — kiểm tự động bằng bộ kiểm 9 chốt trên CI trả mã thoát <code>1</code> khi trượt (Demo 2).</li>
  <li>Xem sổ ADR như sổ cái chỉ ghi thêm: không sửa đè hay xoá ADR đã <code>Accepted</code>; khi tải vượt ngưỡng (như chuỗi MongoDB → Cassandra → ScyllaDB của Discord hay <code>ADR-0003</code> → <code>ADR-0004</code> của EduHive), hãy viết một ADR mới thay thế.</li>
  <li>Ghép ADR với C4 Mức 1–2 để có bản đồ hiện tại, bảo vệ <code>docs/adr/</code> bằng <code>CODEOWNERS</code> kèm Branch Protection (&ldquo;Require review from Code Owners&rdquo; và Required status check <code>adr-lint</code>) mà không làm lộ bí mật/IP, và đi sâu phương pháp bài bản (Nygard/MADR, Structurizr C4, arc42/ISO 42010) ở Chương 2 khoá <a href="/courses/software-architecture">Software Architecture</a> (khoá đang hoàn thiện).</li>
</ul>

<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 trực quan hoá kiến trúc phần mềm (Simon Brown)</span><span class="lc-sub">Trang chính thức của C4 (Context, Container, Component, Code) — Mức 1 và Mức 2 giúp sổ ADR có bản đồ hệ thống rõ ràng.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chương 8: Release Engineering</span><span class="lc-sub">Chương chính thức về dựng bản tái lập, chốt tạo tác và đường ống phát hành an toàn — nền tảng cho các ADR vận hành như ADR-0001 và ADR-0002.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Loạt bài kỹ thuật production chính thức của AWS minh hoạ cách lập luận đánh đổi, cô lập vùng ảnh hưởng và đặt hàng rào vận hành.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu tham chiếu đánh đổi mã nguồn mở giúp bạn cân nhắc các phương án CSDL, cache, hàng đợi khi viết mục Alternatives trong ADR.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js API (node:sqlite &amp; node:fs)</span><span class="lc-sub">Tài liệu chính thức cho hai module dựng sẵn chạy bộ kiểm định ADR 9 chốt và mô phỏng khoá deploy 2 kết nối trên SQLite trong bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — Modular monolith vs microservices, honestly|||12.3 — Modular monolith và microservices, nói thật",
      slug: "sysd-12-3-monolith-micro",
      type: "LESSON",
      isFreePreview: true,
      description: "Đánh đổi trung thực giữa Modular Monolith và Microservices bằng con số: lượng hoá thuế vận hành theo cỡ đội, nhân xác suất sẵn sàng nối tiếp và khuếch đại độ trễ đuôi trên 10.000 request, khoá ranh giới mã + quyền sở hữu dữ liệu bằng CI linter không cần gói ngoài, mô phỏng Strangler Fig 4 pha (Shadow Parity + Canary + Kill-Switch) trên 2 tệp SQLite tách biệt, và quy tắc Định luật Conway cho đội nhỏ.",
      content: `
${G12_3}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Design docs, reviews and evolving architecture</span>
<h2>Modular monolith vs. microservices, honestly — pay the distributed tax only when the numbers demand it</h2>
<p class="lead">Almost every student capstone and early startup faces the same temptation: <em>&ldquo;Big tech uses microservices, so let&#39;s split our 4-table backend into 6 containers and a message broker on Day 1.&rdquo;</em> Months later, half the sprint disappears into Docker networking, broken contracts, and cascading timeouts — while traffic is still 5 requests per second. This lesson gives you an honest, numbers-first engineering view of <strong>Modular Monolith</strong> vs. <strong>Microservices</strong>: quantifying the <em>Microservices Tax</em> (ops hours, serial availability multiplication, and tail-latency amplification), enforcing strict <strong>code and data boundaries</strong> inside a single deployable with a zero-dependency Architectural Fitness Function, executing a safe <strong>Strangler Fig</strong> extraction across two physically separate SQLite databases (with shadow parity and an instant kill-switch), and knowing exactly when a small team should keep a monolith — and when splitting is finally justified.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Monolith or split services: deciding by numbers</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Team Project 5.1 — Choosing architecture with reasoning</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Solo Team Project 5.2 — Doing Modular Monolith right</a>, and <a href="/courses/nestjs/learn?lessonSlug=nst-10-3-microservice">NestJS 10.3 — Microservices in NestJS</a>: the basic definitions of monolith vs. microservices, solo-project framing, and NestJS transport syntax. We do not repeat those basics here. Instead, this lesson goes deep from the <strong>system designer&#39;s seat</strong>: modeling the exact engineering-capacity tax and serial-availability math by team size, simulating tail-latency explosion across 10,000 requests, building a real AST/regex boundary &amp; SQL-ownership CI gate, enforcing PostgreSQL schema/role isolation, and running a 4-stage Strangler Fig cutover on two separate SQLite databases.</p></div>

<div class="callout warn"><p><strong>Boundary with other courses &amp; next lessons:</strong> This lesson focuses on <em>system-design trade-offs, operational math, data ownership, and safe Strangler Fig routing</em> — connecting directly to EduHive&#39;s <code>ADR-0003</code> &rarr; <code>ADR-0004</code> from <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>. For deep historical data backfill, zero-downtime dual-write reconciliation across millions of rows, and live design-review tactics, continue to <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>. For formal architectural style theory, anti-patterns, and infrastructure-level Strangler Fig patterns, you will study <a href="/courses/software-architecture">Software Architecture</a> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2 Modular Monolith</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2 Microservices</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-3-anti-pattern">10.3 Integration Anti-Patterns</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">10.4 Strangler Fig</a> — course in progress) and <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-12-5-strangler">Cloud Architecture 12.5</a> (in progress).</p></div>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself.</em></p>

<h3>1. Four architectures people confuse — and the kitchen analogy that cuts through the hype</h3>
<p>Most online debates argue &ldquo;Monolith vs. Microservices&rdquo; as if there are only two boxes: a hideous pile of tangled spaghetti code on the left, and clean, infinitely scalable microservices on the right. That framing is a false choice — and it tricks junior engineers into jumping straight into the worst architecture in software engineering.</p>
<p>Think of running a growing restaurant kitchen (continuing the analogy from <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>). There are actually <strong>four</strong> distinct ways to organize the kitchen — and confusing them is expensive:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Big Ball of Mud (Unstructured Monolith)</span><span class="lz-v">One cramped room with zero dividers. The grill cook reaches into the cashier&#39;s drawer, washes lettuce in the soup pot, and changes prices without telling anyone. Every module imports every other module&#39;s internals and runs <code>JOIN</code>s across every table. Cheap on Day 1, paralyzing by Month 12.</span></div>
<div class="lz-layer"><span class="lz-k">2. Modular Monolith (One Roof, Strict Stations)</span><span class="lz-v">Still <strong>one deployable process</strong> under one lease (one VPS, one CI pipeline, one ACID database), but partitioned into strict stations (<code>users</code>, <code>booking</code>, <code>billing</code>, <code>telemetry</code>). Stations communicate only through a clean counter window (<code>public-api</code>) and never touch another station&#39;s private ingredients (owned tables/schemas). Instant in-RAM handoffs, zero network failure modes, and any single overloaded station can be moved out cleanly later.</span></div>
<div class="lz-layer"><span class="lz-k">3. Microservices (Separate Shopfronts + Couriers)</span><span class="lz-v">Each domain runs in its own rented shopfront (separate process, separate CI/CD pipeline, <strong>separate private database</strong>) and talks across city streets via HTTP/gRPC or a message broker. Gives independent scaling and deploy autonomy for large multi-squad orgs — at the price of multiple rents, courier latency, lost deliveries, and distributed coordination.</span></div>
<div class="lz-layer"><span class="lz-k">4. Distributed Monolith (The Worst of Both Worlds)</span><span class="lz-v">Four separate shopfronts paying four rents and waiting on motorbikes — yet all four share <strong>one single locked fridge</strong> (shared database) and must open/close at the exact same minute (lockstep deployments). You pay 100% of the microservices operational tax and get 0% of the independence.</span></div>
</div>

<p>Notice the core insight: <strong>modularity is a property of code and data boundaries, NOT a property of how many Docker containers you spin up.</strong> If a team cannot keep clean module boundaries inside one repository where the compiler and CI can enforce them in milliseconds, putting an HTTP boundary between those same messy modules will not magically make them clean — it will simply turn fast in-memory coupling into slow, flaky network coupling.</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Modular Monolith</th>
      <th>Selective Extraction (Monolith + 1 Worker/Service)</th>
      <th>Full Microservices</th>
      <th>Distributed Monolith (Trap!)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cross-module call latency</strong></td>
      <td>Microseconds (in-process RAM function call)</td>
      <td>Microseconds for core; ms/async for extracted hot path</td>
      <td>Milliseconds + serialization + TLS + tail spikes</td>
      <td>Milliseconds + lock contention on shared DB</td>
    </tr>
    <tr>
      <td><strong>Transactions &amp; consistency</strong></td>
      <td>Native single-DB ACID transactions</td>
      <td>ACID inside core; eventual consistency only on extracted path</td>
      <td>No cross-service ACID; requires Outbox + Saga + compensation (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>)</td>
      <td>Fragile shared-DB locks across services</td>
    </tr>
    <tr>
      <td><strong>Deploy &amp; rollback</strong></td>
      <td>1 artifact, 1 smoke test, 1 rollback command</td>
      <td>2 artifacts, decoupled release cadence</td>
      <td>N pipelines, contract versioning, coordinated observability</td>
      <td>Must deploy all N services together (lockstep!)</td>
    </tr>
    <tr>
      <td><strong>Independent scaling</strong></td>
      <td>Scale whole app horizontally behind LB</td>
      <td>Scale only the real bottleneck (e.g., AIoT ingest or video transcode)</td>
      <td>Scale every service independently</td>
      <td>Bottlenecked by the shared database anyway</td>
    </tr>
    <tr>
      <td><strong>Best fit (team size)</strong></td>
      <td>1–15 engineers (solo projects, startups, team projects, early product)</td>
      <td>3–25 engineers with 1 proven CPU/GPU/storage-lifecycle or burst outlier</td>
      <td>25+ engineers across &ge; 3 independent squads</td>
      <td><strong>Never</strong> — accidental failure mode</td>
    </tr>
  </tbody>
</table>

<p><strong>Quick jargon check for the table above:</strong> When you lose single-database ACID across microservices, you have to combine two patterns: the <strong>Transactional Outbox</strong> (writing an event row into an <code>outbox</code> table inside the same local DB transaction so a background worker can reliably publish it to a message queue — see <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>) and a <strong>Saga with compensation</strong> (a multi-step workflow across services where each step runs locally and, if a later step fails, earlier services run explicit undo actions like refunding payment or releasing a seat — see <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — &ldquo;We&#39;ll build microservices from Day 1 so we don&#39;t have to refactor later.&rdquo;</strong> On Day 1 of a product, you know the <em>least</em> you will ever know about your domain boundaries. Drawing network walls and separate databases before real users touch the system almost guarantees you draw the walls in the wrong places. Moving a function between two folders in a modular monolith takes 15 minutes in an IDE; moving ownership of a table between two live microservices takes weeks of dual-write migration, contract deprecation, and client updates. As Martin Fowler observed in his <em>MonolithFirst</em> analysis, almost every successful microservices architecture started as a monolith that outgrew its boundaries — whereas teams that began with microservices from scratch frequently stalled under premature complexity.</p></div>

<h3>2. Numbers first: the honest operational cost of microservices (ops tax, availability math &amp; tail latency)</h3>
<p>Instead of trading opinions, put concrete numbers on the three hidden costs that never show up in a 10-minute microservices tutorial:</p>
<ol>
  <li><strong>The Engineering-Capacity Tax (&ldquo;Keeping the Lights On&rdquo;):</strong> Every extra deployable service adds a recurring fixed overhead: its own CI/CD workflow, Dockerfile and base-image security patches, environment secrets, health checks, dashboards, alerts, log correlation, database backups, and cross-service API contract tests. Under the explicit modeling assumptions in Demo 1 below (<code>+14h</code> ops per extra service and per-engineer coordination assumptions), a 25-engineer org (4,000 dev-hours/month) spends <code>189h</code> (~4.7%) on 4 services — easily paid back if splitting removes daily release-queue collisions — whereas a <strong>3-engineer team</strong> (480 dev-hours/month) burns <code>82–158h</code> (<strong>17%–33% of the whole team</strong>) on 4–8 services before writing a single feature!</li>
  <li><strong>Serial Availability Multiplication:</strong> Recall <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Lesson 1.4</a>. When a user request synchronously calls <code>k</code> independent microservices in a chain (<code>API Gateway &rarr; Auth &rarr; Booking &rarr; Equipment &rarr; Billing</code>), the chain succeeds only if <em>every</em> hop succeeds. If each service meets a respectable <code>99.9%</code> monthly SLO (43.2 minutes of downtime per 30-day month), a 4-service serial chain drops to <code>0.999^4 = 99.6006%</code> (<strong>172.54 minutes/month</strong> — 4&times; more downtime!), and an 8-service chain drops to <code>99.2028%</code> (<strong>344.39 minutes/month</strong> — 8&times; more downtime, nearly 6 hours/month!).</li>
  <li><strong>Tail-Latency Amplification (&ldquo;The Tail at Scale&rdquo;):</strong> Even if every microservice looks healthy on its own dashboard (say 94% of calls finish in 3–10 ms, 5% hit 18–35 ms GC/network jitter, and only 1% hit an 80–160 ms spike), chaining <code>k</code> hops synchronously makes the probability of hitting <em>at least one</em> slow hop grow roughly as <code>1 - (0.99)^k</code>. Across 8 hops, nearly 8% of requests suffer a tail spike even when every single service is &ldquo;99% fast&rdquo;!</li>
</ol>

<p>In <code>chay/sysd-12-3-monolith-micro/01-chi-phi-van-hanh-va-do-tin-cay.mjs</code>, we quantify all three effects transparently (every modeling assumption can be overridden via environment variables) and score four real-world scenarios:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-3-monolith-micro/01-chi-phi-van-hanh-va-do-tin-cay.mjs</span>
<span class="tok-comment">// Serial availability multiplication + deterministic 10,000-request tail-latency simulation</span>
const minutesPerMonth = 30 * 24 * 60; <span class="tok-comment">// 43,200 min</span>
const pSingle = SERVICE_SLO_PCT / 100;
for (const k of [1, 2, 4, 8]) {
  const combined = Math.pow(pSingle, k);
  const downtimeMin = (1 - combined) * minutesPerMonth;
  console.log(&#96;k = &#36;{k} =&gt; &#36;{(combined * 100).toFixed(4)}% | &#36;{downtimeMin.toFixed(2)} min/mo&#96;);
}</code></pre>

<p>Output from running the script on the authoring machine (macOS arm64, Node v26.8.1 — Part A computes back-of-the-envelope estimates from explicit input assumptions printed right in the log, while Part B runs exact serial-availability math and a 10,000-request latency simulation):</p>
<div class="out">=== PHAN A: THUE VAN HANH MICROSERVICES (GIA DINH MO HINH HOA CONG KHAI) ===
Gia dinh: Gio cong = 200,000 VND/h | 1 dev = 160h/thang | Ops nen monolith = 12h/thang | Moi dich vu tach them = +14h/thang
Luu y: Day la gia dinh mo hinh hoa de uoc luong nhanh (doi qua bien moi truong), KHONG phai so do thuc te hay bao gia co dinh.

--- Kich ban doi ngu: 3 ky su (480h cong/thang) ---
- 1) Modular Monolith (1 goi deploy, 1 VPS + 1 PG + 1 Redis)
  Ha tang ~35 USD/thang | Ops=12h + Dieu phoi gia dinh=0h (0h/dev) = 12h (2.5% doi ngu, 2,400,000 VND) | Con lai = 468h
- 2) Tach chon loc 1 luong nong (Monolith + 1 IoT Worker — ADR-0004)
  Ha tang ~110 USD/thang | Ops=26h + Dieu phoi gia dinh=6h (2h/dev) = 32h (6.7% doi ngu, 6,400,000 VND) | Con lai = 448h
- 3) Full Microservices (4 dich vu: Auth, Booking, Billing, IoT + Gateway)
  Ha tang ~280 USD/thang | Ops=64h + Dieu phoi gia dinh=18h (6h/dev) = 82h (17.1% doi ngu, 16,400,000 VND) | Con lai = 398h
- 4) Tach qua tay (8 microservices cho san pham co vua)
  Ha tang ~520 USD/thang | Ops=128h + Dieu phoi gia dinh=30h (10h/dev) = 158h (32.9% doi ngu, 31,600,000 VND) | Con lai = 322h

--- Kich ban doi ngu: 25 ky su (4000h cong/thang) ---
- 1) Modular Monolith (1 goi deploy, 1 VPS + 1 PG + 1 Redis)
  Ha tang ~35 USD/thang | Ops=12h + Dieu phoi gia dinh=250h (10h/dev) = 262h (6.6% doi ngu, 52,400,000 VND) | Con lai = 3738h
- 2) Tach chon loc 1 luong nong (Monolith + 1 IoT Worker — ADR-0004)
  Ha tang ~110 USD/thang | Ops=26h + Dieu phoi gia dinh=175h (7h/dev) = 201h (5.0% doi ngu, 40,200,000 VND) | Con lai = 3799h
- 3) Full Microservices (4 dich vu: Auth, Booking, Billing, IoT + Gateway)
  Ha tang ~280 USD/thang | Ops=64h + Dieu phoi gia dinh=125h (5h/dev) = 189h (4.7% doi ngu, 37,800,000 VND) | Con lai = 3811h
- 4) Tach qua tay (8 microservices cho san pham co vua)
  Ha tang ~520 USD/thang | Ops=128h + Dieu phoi gia dinh=200h (8h/dev) = 328h (8.2% doi ngu, 65,600,000 VND) | Con lai = 3672h

=== PHAN B: DO TIN CAY NOI TIEP &amp; DO TRE DUOI (MO PHONG 10000 REQUESTS) ===
1) Nhan xac suat san sang khi chuoi goi dong bo qua k dich vu (moi dich vu SLO 99.9%):
   k = 1 dich vu noi tiep =&gt; San sang tong = 99.9000% | Downtime du kien = 43.20 phut/thang (1.0x moc 99.9%)
   k = 2 dich vu noi tiep =&gt; San sang tong = 99.8001% | Downtime du kien = 86.36 phut/thang (2.0x moc 99.9%)
   k = 4 dich vu noi tiep =&gt; San sang tong = 99.6006% | Downtime du kien = 172.54 phut/thang (4.0x moc 99.9%)
   k = 8 dich vu noi tiep =&gt; San sang tong = 99.2028% | Downtime du kien = 344.39 phut/thang (8.0x moc 99.9%)

2) So sanh do tre chuoi 4/8 buoc (seed co dinh 20261214):
   Modular Monolith (4 ham RAM + 1 DB)        | p50=  7.8ms | p95= 11.9ms | p99=  52.4ms | &gt;100ms: 0.00%
   Microservices dong bo (4 chang RPC)        | p50= 27.5ms | p95= 59.2ms | p99= 163.2ms | &gt;100ms: 3.66%
   Microservices dong bo (8 chang RPC)        | p50= 57.3ms | p95=161.5ms | p99= 211.3ms | &gt;100ms: 8.73%

=== PHAN C: THANG DIEM QUYET DINH KIEN TRUC (4 TINH HUONG THUC TE) ===
Quy tac: Diem tach = Quy mo doi (0-3) + Va cham deploy (0-3) + Nut that tai rieng biet (0-3) + Yeu cau co lap/phap ly (0-3).
  0..3 =&gt; GIU MODULAR MONOLITH | 4..6 =&gt; TACH CHON LOC 1 LUONG NONG | 7..12 =&gt; MICROSERVICES CO DIEU KIEN

- cuongthai.com (1 dev, 1 VPS 6 GB RAM, Express+Next+PG+Redis)
  Diem: Doi=0 + Deploy=0 + NutThat=1 + CoLap=0 =&gt; 1/12 -&gt; GIU MODULAR MONOLITH
- EduHive Phase 1 (3 dev, 10 truong, &lt;50 IoT events/s, 2,400 booking/ngay)
  Diem: Doi=0 + Deploy=0 + NutThat=1 + CoLap=0 =&gt; 1/12 -&gt; GIU MODULAR MONOLITH
- EduHive Phase 2 (5 dev, 50 truong, gia dinh 3,000 IoT events/s: cach ly tai dot bien &amp; retention)
  Diem: Doi=1 + Deploy=1 + NutThat=3 + CoLap=0 =&gt; 5/12 -&gt; TACH CHON LOC 1 LUONG NONG (giu loi Monolith)
- San TMDT/Fintech (35 dev, 5 squad doc lap, PCI-DSS tach rieng Thanh toan)
  Diem: Doi=3 + Deploy=3 + NutThat=2 + CoLap=3 =&gt; 11/12 -&gt; DU DIEU KIEN TACH MICROSERVICES</div>

<div class="callout warn"><p><strong>Separating real facts from modeling assumptions:</strong> In Part A, the hardware profile of <code>cuongthai.com</code> (1 VPS, 6 GB RAM, Express + Next.js + PostgreSQL + Redis) and the <code>99.9% = 43.2 min/month</code> SLO math are real facts, while the EduHive scale figures (<code>2,400 bookings/day</code>, the <code>3,000 IoT events/s</code> scenario assumption, and <code>+60–90 USD/month</code> in <code>ADR-0004</code>) are the course&#39;s running capstone parameters. The hourly rate (<code>200,000 VND/h</code>), ops hours per extra service (<code>+14h</code>), <strong>per-engineer coordination hours</strong> (<code>coordPerDevLarge = 10h/dev</code> for a single shared deployable vs. <code>5h/dev</code> for 4 services — which directly produce <code>262h</code> vs. <code>189h</code>), infra brackets (<code>$35 / $110 / $280 / $520</code>), and RPC latency distribution are <strong>input modeling assumptions, NOT empirical measurements</strong>. Treat Part A as a sensitivity calculator you tune with your own numbers.</p></div>

<p>Read Part A and Part B side by side and notice why this is NOT an anti-microservices rant — it is a <strong>scale-matching</strong> lesson:</p>
<ul>
  <li><strong>At 3 engineers:</strong> Under the model&#39;s fixed per-service ops cost, Modular Monolith leaves <code>468h/480h</code> (97.5%) for product work, whereas 8 microservices leave only <code>322h/480h</code> (67.1%) — you effectively lose one of your three engineers to YAML pipelines, gateways, and health checks.</li>
  <li><strong>At 25 engineers (above the 1–15 sweet spot in Section 1):</strong> Notice how the crossover in the script (<code>262h / 6.6%</code> for a single-deployable Modular Monolith vs. <code>189h / 4.7%</code> for 4 services) is a direct consequence of our <em>assumed</em> coordination penalty (<code>10h/dev</code> waiting on a single shared release train vs. <code>5h/dev</code> across 4 independent deployables) — it illustrates <em>when</em> the curve flips if release-queue friction really grows faster than per-service ops overhead, not a universal law. And even under those assumptions, over-splitting to 8 services hurts again (<code>328h / 8.2%</code>).</li>
  <li><strong>Numbers-first check on EduHive Phase 2 (<code>ADR-0004</code> assumption: 3,000 IoT events/s):</strong> Never claim &ldquo;3,000 events/s kills PostgreSQL&rdquo; without doing the math! At ~200 bytes per sensor reading, <code>3,000 events/s &times; 200 B &approx; 0.6 MB/s</code> (~52 GB/day raw). Only naive row-by-row autocommit <code>INSERT</code>s choke WAL/IOPS; <strong>PostgreSQL with batched <code>INSERT</code>/<code>COPY</code>, time-based partitioning, or TimescaleDB handles tens of thousands of rows/s on a single server</strong> — so always try batching, partitioning, or TimescaleDB inside the monolith first! When EduHive Phase 2 still chooses <strong>selective extraction</strong> (keeping Auth, Booking, and Billing in the Modular Monolith while isolating <em>only</em> the telemetry ingestion worker/service), the real engineering reasons are: (1) <strong>burst isolation</strong> (campus Wi-Fi reconnect storms spiking 5–10&times; cannot starve booking connections or WAL), (2) <strong>separate retention &amp; storage lifecycle</strong> (append-only time-series compression/TTL vs. multi-year relational bookings), and (3) <strong>independent deploy cadence</strong> for sensor parsers — at a modest modeled ops tax (<code>6.7%</code>) instead of full microservices!</li>
</ul>

<div class="note-ct"><strong>Real-world grounding on <code>cuongthai.com</code>:</strong> Remember the real operational incidents on <code>cuongthai.com</code> from <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>: a missing route causing 404 (02/07/2026), concurrent auto-deploy schema lag causing 500 (03/07/2026), an Alpine/musl vs. Prisma glibc Dockerfile mismatch causing ~7 minutes of 502 (18/08/2026), and disk shrinking to 1.8 GB (18/08/2026). All of those happened with <strong>one</strong> Express backend on <strong>one</strong> 6 GB VPS! Now imagine multiplying that exact surface area across 5 separate backend microservices with 1 solo developer: five Dockerfiles to verify, five schemas to migrate in order, five secret sets to sandbox, and five containers fighting for the same 6 GB of RAM. Keeping a single modular monolith is not &ldquo;less professional&rdquo; — it is the only reason one engineer can ship reliably.</div>

<h3>3. Split by data boundaries — never split code while leaving a shared database</h3>
<p>If there is one technical rule that separates a real Modular Monolith (and healthy Microservices) from a Distributed Monolith, it is this: <strong>every module or service owns its data exclusively — no other module may directly <code>SELECT</code>, <code>JOIN</code>, <code>INSERT</code>, or <code>UPDATE</code> its private tables.</strong></p>
<p>Why is a shared database fatal? Because the moment <code>booking-service</code> runs <code>JOIN users_accounts</code> and <code>JOIN telemetry_readings</code> directly in SQL:</p>
<ul>
  <li>The <code>users</code> team cannot rename a column, split a table, or migrate to another storage engine without secretly breaking <code>booking</code> in production.</li>
  <li>The <code>telemetry</code> team cannot move high-write sensor rows to TimescaleDB or ClickHouse because <code>booking</code>&#39;s SQL query expects <code>telemetry_readings</code> to sit inside the same PostgreSQL instance.</li>
  <li>Schema migrations across teams become lockstep release events — destroying the #1 reason you wanted independent modules in the first place.</li>
</ul>

<p>How do you draw clean <strong>data boundaries</strong> <em>before</em> paying any network tax? Follow a 5-step boundary discipline inside your Modular Monolith:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Group folders by business capability, not technical layer</div><div class="lz-nsub">Use <code>modules/users/</code>, <code>modules/booking/</code>, <code>modules/telemetry/</code> instead of dumping 60 files into flat <code>controllers/</code> and <code>models/</code> folders where everything imports everything.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Expose ONE explicit <code>public-api</code> file per module</div><div class="lz-nsub">Other modules may import ONLY <code>../users/public-api.mjs</code> (or a Spring <code>@NamedInterface</code> / Java package-private boundary). Importing anything under <code>internal/</code> or <code>*.repo.*</code> is forbidden.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Assign strict table/schema ownership</div><div class="lz-nsub">Every table belongs to exactly one module (prefix <code>users_*</code>, <code>booking_*</code>, <code>telemetry_*</code> — or separate PostgreSQL schemas <code>users</code>, <code>booking</code>, <code>telemetry</code>). No cross-module foreign keys or SQL joins across boundaries; store opaque IDs (e.g., <code>user_id</code>) and query via the owner&#39;s public API or an explicit <strong>read projection</strong> (a dedicated read-only summary table updated asynchronously from domain events so reporting queries never join across another module&#39;s write tables).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Forbid circular dependencies (keep a DAG)</div><div class="lz-nsub">If <code>booking</code> calls <code>users</code> AND <code>users</code> calls <code>booking</code>, neither can ever be extracted independently. Break cycles by inverting direction with an in-process domain event (e.g., <code>BookingCreated</code>) or moving shared read summaries to a query layer.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Enforce boundaries automatically in CI (Fitness Function)</div><div class="lz-nsub">Polite conventions die during deadline week. A 100-line CI boundary script (or <code>eslint-plugin-boundaries</code> / <code>dependency-cruiser</code> in Node, <code>ArchUnit</code> / Spring Modulith in Java) fails any PR that crosses a module wall.</div></div></div>
</div>

<p>In PostgreSQL, you can even enforce data ownership <strong>at the database permission level</strong> while still running on a single PostgreSQL server — zero extra VPS cost! Each module gets its own PostgreSQL <code>SCHEMA</code> and restricted role (<em>illustrative PostgreSQL DDL — not executed here because the authoring environment runs SQLite; the equivalent static SQL-ownership check runs live in Demo 2 below</em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL DDL: enforce module data ownership on ONE Postgres server</span>
<span class="tok-comment">-- (Not executed here — requires a live PostgreSQL server; Demo 2 enforces this statically in CI)</span>
CREATE SCHEMA users;
CREATE SCHEMA booking;
CREATE SCHEMA telemetry;

<span class="tok-comment">-- Revoke default public schema access from pseudo-role PUBLIC (revoking from mod_booking alone does nothing!)</span>
REVOKE ALL ON SCHEMA public FROM PUBLIC;

CREATE ROLE mod_booking LOGIN PASSWORD &#39;...&#39;;
REVOKE ALL ON SCHEMA users, telemetry FROM PUBLIC, mod_booking;
GRANT USAGE ON SCHEMA booking TO mod_booking;

<span class="tok-comment">-- Existing tables &amp; sequences in schema booking</span>
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA booking TO mod_booking;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA booking TO mod_booking;

<span class="tok-comment">-- Future tables &amp; sequences created by migrations (run as the migration role, or add FOR ROLE db_migrator)</span>
ALTER DEFAULT PRIVILEGES IN SCHEMA booking
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO mod_booking;
ALTER DEFAULT PRIVILEGES IN SCHEMA booking
  GRANT USAGE, SELECT ON SEQUENCES TO mod_booking;

<span class="tok-comment">-- Rule: NEVER add cross-schema foreign keys (e.g. REFERENCES users.accounts(id)); store plain user_id instead!</span>
<span class="tok-comment">-- If booking tries: SELECT * FROM users.accounts -&gt; ERROR: permission denied for schema users!</span>
<span class="tok-comment">-- Later, moving schema telemetry to a separate DB server breaks ZERO booking SQL queries.</span></code></pre>

<p>Now let&#39;s run a real <strong>Architectural Fitness Function</strong> in Node.js (<code>chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs</code>) against two sample repositories sitting inside <code>chay/sysd-12-3-monolith-micro/</code>: (1) <code>mau-monolith-loi/modules</code> (a &ldquo;Big Ball of Mud&rdquo; disguised in module folders) and (2) <code>mau-monolith-sach/modules</code> (a clean Modular Monolith). The script inspects every relative <code>import</code> (Rule <strong>B01</strong>), scans raw SQL table references after <code>FROM / JOIN / INTO / UPDATE</code> matching <code>&lt;module&gt;_*</code> or <code>&lt;module&gt;.*</code> via regex (Rule <strong>B02</strong>), and builds a module dependency graph to run DFS cycle detection (Rule <strong>B03</strong>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs</span>
<span class="tok-comment">// Rule B01 (Public API only) + Rule B02 (Regex SQL Ownership: prefix or schema.table) + Rule B03 (DAG)</span>
if (targetRel !== &#96;&#36;{targetModule}/public-api.mjs&#96;) {
  violations.push({
    rule: &#39;B01&#39;,
    file: relFile,
    detail: &#96;Module [&#36;{owner}] import thang noi bo [&#36;{targetRel}] (phai di qua &#36;{targetModule}/public-api.mjs)&#96;,
  });
}
const sqlTableRe = /&#92;b(?:FROM|JOIN|INTO|UPDATE)&#92;s+([a-z0-9_]+(?:&#92;.[a-z0-9_]+)?)/gi;
for (const m of src.matchAll(sqlTableRe)) {
  const table = m[1].toLowerCase();
  const tableOwner = KNOWN_MODULES.find((mod) =&gt; table.startsWith(&#96;&#36;{mod}_&#96;) || table.startsWith(&#96;&#36;{mod}.&#96;));
  if (tableOwner &amp;&amp; tableOwner !== owner) {
    violations.push({ rule: &#39;B02&#39;, file: relFile, detail: &#96;Module [&#36;{owner}] ... bang [&#36;{table}] ... [&#36;{tableOwner}]&#96; });
  }
}</code></pre>

<p>Measured by running Demo 2 on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== KIEM DINH RANH GIOI: KHO MAU 1 — "Big Ball of Mud" gia danh Modular Monolith (mau-monolith-loi) ===
So tep da quet: 5 | Module: users, booking, telemetry
Do thi phu thuoc: users -&gt; booking, booking -&gt; users
[FAIL B01] booking/booking.service.mjs: Module [booking] import thang noi bo [users/internal/user.repo.mjs] (phai di qua users/public-api.mjs)
[FAIL B02] booking/booking.service.mjs: Module [booking] truy van xuyen ranh gioi vao bang [users_accounts] thuoc so huu cua module [users]
[FAIL B02] booking/booking.service.mjs: Module [booking] truy van xuyen ranh gioi vao bang [telemetry_readings] thuoc so huu cua module [telemetry]
[FAIL B03] (module-graph): Phat hien vong lap phu thuoc giua cac module: booking -&gt; users -&gt; booking
=&gt; BI CHAN O CI (4 vi pham). Neu tach Microservice ngay luc nay se tao "Distributed Monolith"!

=== KIEM DINH RANH GIOI: KHO MAU 2 — Modular Monolith chuan ranh gioi (mau-monolith-sach) ===
So tep da quet: 5 | Module: users, booking, telemetry
Do thi phu thuoc: booking -&gt; users
[ALL PASS] 0 vi pham (qua ca B01 Public API, B02 Quyen so huu bang SQL, B03 Khong vong lap).
=&gt; SAN SANG TACH MODULE [telemetry] SANG DICH VU RIENG MA KHONG BI "DISTRIBUTED MONOLITH"!

Tong ket so sanh: mau-monolith-loi = 4 vi pham (CI se tra exit 1) | mau-monolith-sach = 0 vi pham (CI tra exit 0)</div>

<p>Look closely at the dependency graph of Sample 2 (<code>mau-monolith-sach</code>): <code>booking -&gt; users</code> is a clean acyclic arrow through <code>users/public-api.mjs</code>, and <code>telemetry</code> has <strong>zero</strong> incoming or outgoing cross-module SQL joins or imports! When EduHive reaches its <code>ADR-0004</code> scenario assumption (3,000 IoT events/s with burst &amp; retention isolation needs), extracting <code>telemetry</code> out of <code>mau-monolith-sach</code> takes days. Trying to extract <code>telemetry</code> out of <code>mau-monolith-loi</code> breaks <code>booking.service.mjs</code> immediately because <code>booking</code> silently joined against <code>telemetry_readings</code>.</p>

<div class="callout warn"><p><strong>Honest scope of regex checks like Rule <code>B02</code>:</strong> Demo 2&#39;s <code>B02</code> uses a lightweight <strong>regex</strong> over raw SQL strings — it catches prefix tables (<code>users_accounts</code>) and schema-qualified tables (<code>users.accounts</code>), <em>only</em> when your team writes raw SQL following those conventions. <strong>ORMs</strong> (<code>prisma.user.findMany(...)</code>), <strong>query builders</strong> (<code>knex(&#39;accounts&#39;)</code>), dynamic SQL strings, or unqualified names on a shared <code>search_path</code> will slip past a regex! In production, combine three layers: (1) AST/import linters (<code>dependency-cruiser</code> / <code>eslint-plugin-boundaries</code> in Node, <code>ArchUnit</code> / Spring Modulith in Java) so <code>booking</code> cannot import <code>users</code>&#39;s ORM entities/repositories, (2) SQL checks covering both <code>prefix_*</code> and <code>schema.table</code>, and (3) the PostgreSQL schema/role permissions above as a hard runtime wall.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Splitting by technical verbs (&ldquo;CRUD microservices&rdquo;) instead of data cohesion.</strong> Juniors often split a domain into <code>RoomService</code>, <code>ReservationService</code>, <code>SlotLockService</code>, and <code>UserValidationService</code> — four tiny services that all need to update together on every single room booking! Because those tables change together under one business invariant (preventing double-booking from <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Lesson 9.2</a>), splitting them forces expensive distributed Sagas (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>) and multiplies failure points. <strong>Rule of thumb:</strong> Things that must stay strictly consistent inside one transaction belong in the <em>same</em> module/service; split along natural consistency seams where eventual consistency (1–5 s lag) is acceptable — like separating EduHive&#39;s high-write IoT telemetry from ACID room bookings.</p></div>

<h3>4. Strangler Fig: extracting one piece safely without a Big Bang Rewrite</h3>
<p>Suppose your Modular Monolith hits a real Reversibility Trigger — like EduHive&#39;s <code>ADR-0004</code> scenario assumption (crossing 500 toward 3,000 IoT events/s after already applying batching/partitioning, when burst, retention, and deploy isolation justify splitting <code>telemetry</code> — see <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>). How do you extract <code>telemetry</code> into its own service + private database <strong>without</strong> freezing features for 6 months?</p>
<p>First, understand why the <strong>Big Bang Rewrite</strong> (freezing the old app while building &ldquo;v2 microservices&rdquo; from scratch for a year, then flipping the switch overnight) fails so often: requirements keep changing while you rewrite, subtle edge cases buried in the old code get forgotten, and on cutover night you discover 30 bugs simultaneously with no clean way back.</p>
<p>In 2004, Martin Fowler named the safer alternative the <strong>Strangler Fig</strong> pattern — inspired by Australian strangler fig vines that grow gradually around an existing host tree until they can stand on their own. Think of replacing an aging wooden bridge without closing the highway: you build a single steel lane right beside it behind one shared toll plaza, run sensor-equipped test trucks across the steel lane while real cars still drive on the wooden lane, shift 25% &rarr; 50% &rarr; 100% of cars onto the steel lane with a barrier gate ready to divert them back in seconds if a bolt rattles, and only dismantle the wooden lane once it carries zero traffic.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 · Facade</span><span class="lz-t">Freeze the external contract behind a router</span><span class="lz-d">Put a thin routing layer (nginx, API gateway, or in-app Strangler Facade) in front of <code>/api/v1/telemetry/*</code>. Clients never change their URL. Traffic starts 100% on Monolith.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 · Shadow Parity</span><span class="lz-t">Dark-launch async &amp; diff out-of-band</span><span class="lz-d">Monolith answers every caller immediately (0% user latency/error risk). The facade fires an <strong>asynchronous (fire-and-forget)</strong> shadow copy with a tight timeout and <code>catch</code> (e.g., nginx <code>mirror</code>) to the new service and diffs outputs out-of-band. Any mismatch blocks cutover!</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 · Canary + Kill-Switch</span><span class="lz-t">Shift traffic progressively with instant fallback</span><span class="lz-d">Hash by <code>roomId</code> to ramp 10% &rarr; 25% &rarr; 50% &rarr; 100% to the new service. If the new service throws 5xx or times out, the Kill-Switch falls back to Monolith immediately — then you reconcile split fallback writes using idempotency keys before Phase 4.</span></div>
<div class="lz-step"><span class="lz-k">Phase 4 · Retire Legacy</span><span class="lz-t">Stop legacy writes, then archive/delete old code</span><span class="lz-d">Once 100% runs cleanly on the new service (and historical data is migrated — see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>), remove the old telemetry path from Monolith. Core bookings stay untouched in ACID Monolith.</span></div>
</div>

<p>Let&#39;s watch all four Strangler Fig phases execute for real across <strong>two physically separate SQLite databases</strong> in <code>chay/sysd-12-3-monolith-micro/03-mo-phong-strangler-fig-sqlite.mjs</code>: <code>eduhive-monolith.sqlite</code> (holding <code>booking_slots</code> + legacy <code>telemetry_readings</code>) and <code>telemetry-service.sqlite</code> (holding <code>sensor_events</code> — zero shared tables!). Watch what happens in <strong>Phase 2A</strong> when we deliberately ship a classic off-by-one boundary bug (<code>tempC &gt; 40.0</code> instead of <code>tempC &gt;= 40.0</code>) in <code>v2.0-buggy</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-3-monolith-micro/03-mo-phong-strangler-fig-sqlite.mjs</span>
<span class="tok-comment">// Strangler Fig Facade: Async fire-and-forget Shadow (timeout + catch) + Canary hash + Kill-Switch</span>
if (config.mode === &#39;shadow&#39;) {
  <span class="tok-comment">// 1. Return Monolith&#39;s response immediately — never block or fail the caller on the new service!</span>
  const legacyRes = handleMonolithIngest(ev);
  <span class="tok-comment">// 2. Fire-and-forget shadow copy with timeout + catch; diff parity out-of-band (nginx uses &#96;mirror&#96;)</span>
  const shadowTask = withTimeout(
    Promise.resolve().then(() =&gt; handleNewServiceIngest(ev, { version: config.svcVersion, forceOutage: Boolean(config.shadowOutage) })),
    config.shadowTimeoutMs ?? SHADOW_TIMEOUT_MS
  )
    .then((shadowRes) =&gt; config.onShadowResult?.({ eventId: ev.eventId, tempC: ev.tempC, match: legacyRes.overheat === shadowRes.overheat, error: null }))
    .catch((err) =&gt; config.onShadowResult?.({ eventId: ev.eventId, tempC: ev.tempC, match: false, error: err.message }));
  pendingShadowTasks.push(shadowTask);
  return { response: legacyRes, fellBack: false };
}
if (config.mode === &#39;canary&#39;) {
  const useNew = hashBucket(ev.roomId) &lt; config.canaryPct;
  if (!useNew) return { response: handleMonolithIngest(ev), fellBack: false };
  try {
    return { response: handleNewServiceIngest(ev, { version: config.svcVersion, forceOutage: config.forceOutage }), fellBack: false };
  } catch {
    <span class="tok-comment">// Kill-switch: fallback to monolith (writes split across 2 DBs -&gt; reconcile by event_id before Phase 4!)</span>
    return { response: handleMonolithIngest(ev), fellBack: true };
  }
}</code></pre>

<p>Measured by running Demo 3 on the authoring machine (macOS arm64, Node v26.8.1 — two real temporary SQLite files created and cleaned up in <code>finally</code>; note that to stay concise, Demo 3 executes one representative canary step <code>CANARY_PCT=25%</code> and jumps to Phase 4, skipping the intermediate <code>50%</code> and <code>100%</code> ramps you would monitor in production):</p>
<div class="out">=== MO PHONG STRANGLER FIG TREN 2 CSDL SQLITE TACH BIET VAT LY ===
Tham so: CANARY_PCT=25% (1 moc canary dai dien; demo bo qua cac buoc tang dan khac) | SHADOW_TIMEOUT_MS=50ms | SIMULATE_NEW_SVC_OUTAGE=false

[PHA 1 - LEGACY 100%] 20 su kien -&gt; 100% vao monolithDb.telemetry_readings | telemetryServiceDb = 0 dong.
[PHA 2A - SHADOW ASYNC v2.0-buggy] Khop = 14/20 (70.00%) | Lech = 6 (vd: P2A-004(40C), P2A-007(40C))
  =&gt; CHAN CHUYEN LUONG! Client da nhan ngay phan hoi Monolith (khong doi shadow), KHONG ai bi anh huong boi bug &gt; 40.0C.
[PHA 2B - SHADOW ASYNC v2.1-fixed] Khop = 20/20 (100.00%) | Lech = 0 =&gt; MO CONG CANARY!
[PHA 3 - CANARY 25%] 40 su kien -&gt; Dich vu moi xu ly: 10 | Monolith xu ly: 30 | Kill-Switch quay ve Monolith: 0 | Loi 5xx tra client: 0
[PHA 4 - CAT DUONG CU] 40 su kien moi -&gt; Monolith nhan them 0 dong (DA NGAT HOAN TOAN!) | 100% ghi sang telemetryServiceDb.

=== KIEM CHUNG 2 TEP SQLITE TACH BIET (KHONG DUNG CHUNG DB) ===
- monolithDb.booking_slots        : 5 dong (giu nguyen ACID trong Monolith)
- monolithDb.telemetry_readings   : 90 dong (chi chua du lieu truoc khi ngat)
- telemetryServiceDb.sensor_events: 90 dong (CSDL rieng cua dich vu moi; v2.1 overheat = 35)
- Client phai doi URL endpoint?   : KHONG (lop mat tien Strangler Fig giu nguyen hop dong)</div>

<p>Notice three concrete engineering takeaways from that run:</p>
<ol>
  <li><strong>True zero-risk shadow parity:</strong> Calling the new service <em>synchronously</em> in shadow mode would break the &ldquo;0% user risk&rdquo; promise — any latency spike or thrown exception in the new service would slow down or crash real callers! By running shadow <strong>asynchronously (fire-and-forget) with a timeout and <code>catch</code></strong> (just like nginx&#39;s <code>mirror</code> directive shown in Section 7) and comparing outputs out-of-band, Phase 2A caught <code>6/20</code> exact-boundary mismatches (<code>40.0 C</code>) on <code>v2.0-buggy</code> without delaying or failing a single caller.</li>
  <li><strong>Clean data-boundary cutover (and what Kill-Switch fallback means for data!):</strong> In a clean run, Phase 4 stops legacy writes completely (<code>+0</code> rows into <code>monolithDb</code>) while <code>booking_slots</code> stays untouched in ACID Monolith. <strong>Critical caveat for Phase 3 Kill-Switch:</strong> when a Kill-Switch redirects failing canary writes back to Monolith (as you will test in Practice Step 3 with <code>SIMULATE_NEW_SVC_OUTAGE=1</code>), clients avoid 5xx errors — <em>but sensor writes are now split across two databases</em> (<code>monolithDb</code> holds the fallback rows, while <code>telemetryServiceDb</code> holds earlier healthy canary rows). Therefore, you MUST enforce an <strong>idempotency key</strong> (<code>event_id</code> primary key with <code>INSERT OR IGNORE</code> / <code>ON CONFLICT DO NOTHING</code>) and run <strong>reconciliation + backfill</strong> before proceeding to Phase 4 cutover (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</li>
  <li><strong>Zero client churn:</strong> IoT devices and web dashboards never changed their endpoint URL — all routing lived behind the Strangler Fig facade. (Remember that Demo 3 tests one representative canary percentage <code>25%</code> and skips the <code>50%</code>/<code>100%</code> production ramps so the script stays readable.)</li>
</ol>

<h3>5. Most small teams should keep a monolith — Conway&#39;s Law and the honest split checklist</h3>
<p>In 1968, computer scientist Melvin Conway stated what is now called <strong>Conway&#39;s Law</strong>: <em>&ldquo;Organizations which design systems are constrained to produce designs which are copies of the communication structures of these organizations.&rdquo;</em></p>
<p>Read that again — because it explains the entire microservices debate in one sentence. <strong>Microservices are primarily an organizational scaling tool, not a code-cleanliness tool.</strong></p>
<ul>
  <li>When Netflix, Uber, or a 300-engineer e-commerce platform splits into microservices, it is because 40 teams cannot merge 500 PRs/day into one monolithic release train without stepping on each other&#39;s toes. They also have dedicated SRE / Platform teams running Kubernetes, service meshes, distributed tracing, and automated canary rollouts.</li>
  <li>When a <strong>1-to-8 engineer team</strong> (your team capstone, an early startup, an outsourcing squad, or <code>cuongthai.com</code>) splits into 6 microservices, Conway&#39;s Law bites in reverse: <strong>the same 3 engineers now own all 6 services</strong>. One feature still requires the same developer to touch 3 repos, wait on 3 CI pipelines, bump 2 contract versions, and debug 3 log streams — all the overhead of a giant company with none of the staff!</li>
</ul>

<p>Real-world industry case studies confirm that consolidating over-split services back into a monolith is a mature engineering move — not a step backward:</p>
<ul>
  <li><strong>Segment (2018) — <em>&ldquo;Goodbye Microservices&rdquo;</em> (Alexandra Noonan):</strong> Segment initially split each third-party integration destination into its own microservice and repository to prevent slow destinations from blocking shared queues. As destinations multiplied, shared-library drift, repository sprawl, and constant infrastructure maintenance buried a small team in operational toil. Consolidating those services back into a single well-structured monolithic service inside a monorepo (paired with a redesigned centralized routing queue and offline traffic replay) restored both developer velocity and reliability.</li>
  <li><strong>Amazon Prime Video (2023) — <em>&ldquo;Scaling up the Prime Video audio/video monitoring service&rdquo;</em> (Marcin Kolny, Prime Video Tech):</strong> Prime Video&#39;s Video Quality Analysis team prototyped a live-stream monitoring pipeline as distributed serverless components (AWS Step Functions, AWS Lambda, and Amazon S3 passing intermediate audio/video frames between stages). Under real scale, state-machine orchestration and repeated S3/network frame transfers hit hard scaling limits and drove steep infrastructure costs. Packing those tightly coupled pipeline stages into a single monolithic process (passing frames in local memory instead of over S3) eliminated the distributed transfer bottleneck, simplified orchestration, and substantially lowered operating costs.</li>
</ul>
<p>Likewise, EduHive&#39;s own evolution from <code>ADR-0003</code> to <code>ADR-0004</code> keeps Users, Bookings, and Billing inside one Modular Monolith even at 50 universities (~2.1 peak bookings/s) and extracts <em>only</em> the high-burst AIoT ingestion path (assumed 3,000 events/s) once batching/partitioning alone is no longer enough for burst, retention, and deploy isolation.</p>

<p>So when <strong>IS</strong> splitting genuinely justified? Separate the <strong>4 measurable split triggers</strong> from the <strong>1 mandatory platform prerequisite</strong> below — matching Demo 1 Part C:</p>
<ul>
  <li><strong>0 triggers met</strong> &rarr; Keep a <strong>Modular Monolith</strong>.</li>
  <li><strong>1 trigger met (with measured numbers)</strong> &rarr; Use <strong>Selective Extraction</strong> (extract <em>only</em> that single hot path/worker, keeping the core as a Modular Monolith — like EduHive Phase 2 hitting Trigger 2).</li>
  <li><strong>&ge; 2 triggers met (with measured numbers) AND the Ops Readiness prerequisite is satisfied</strong> &rarr; Graduate to <strong>Full Microservices</strong>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trigger 1 · Org Pain</span><span class="lz-t">&ge; 3 independent squads colliding daily</span><span class="lz-d">Multiple autonomous squads constantly block each other&#39;s release train or break each other&#39;s CI builds despite strict module boundaries.</span></div>
<div class="lz-step"><span class="lz-k">Trigger 2 · Resource / Lifecycle Outlier</span><span class="lz-t">Radically different hardware, burst, or storage profile</span><span class="lz-d">One slice needs GPU nodes (FFmpeg transcode / ML inference) or has bursty append-only time-series retention needs (like EduHive&#39;s assumed 3,000 IoT events/s after batching/partitioning) that should be isolated from core ACID tables.</span></div>
<div class="lz-step"><span class="lz-k">Trigger 3 · Blast Radius</span><span class="lz-t">Hard fault or compliance isolation</span><span class="lz-d">PCI-DSS payment vaults, untrusted user code/media parsers, or strict data-residency boundaries that legally require isolated network &amp; DB access.</span></div>
<div class="lz-step"><span class="lz-k">Trigger 4 · Release Cadence</span><span class="lz-t">10&times; different deploy speed &amp; risk</span><span class="lz-d">A fast-changing ranking/recommendation engine deploying 10 times/day should not force a risky redeploy of a stable double-entry ledger (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>).</span></div>
<div class="lz-step"><span class="lz-k">Prerequisite · Ops Readiness</span><span class="lz-t">Mandatory platform floor before full microservices</span><span class="lz-d">Not a reason to split, but a prerequisite: automated CI/CD, centralized logs + trace IDs, per-service SLO alerts, and timeouts/retries with jitter — without this floor, splitting amplifies outages!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — &ldquo;Resume-Driven Development&rdquo; (splitting to look impressive in interviews).</strong> Many students assume an interviewer will be impressed by a 3-person capstone running 7 microservices + Kafka + Kubernetes on a tiny free-tier server. Experienced senior interviewers see the exact opposite: they immediately ask <em>&ldquo;What was your QPS? How do you handle partial failures between Service B and Service C? What is your distributed trace ID strategy? Why did you pay $280/month for 2 requests/second?&rdquo;</em> A clean <strong>Modular Monolith</strong> backed by a sharp ADR with a quantitative Reversibility Trigger (and one selective worker only where measured load proves it) scores far higher than cargo-cult microservices.</p></div>

<h3>6. Attacker &amp; failure-mode lens, plus 5 &ldquo;What if…?&rdquo; scenarios</h3>
<p>Turning an in-process function call into a network call does not only add latency — it opens brand-new failure modes and security attack surfaces that do not exist inside a single process:</p>
<ul>
  <li><strong>Real Incident Lesson — Distributed networks fail in non-obvious ways (Slack Global Outage, 04/01/2021):</strong> In Slack Engineering&#39;s official postmortem (<em>&ldquo;Slack&#39;s Outage on January 4th 2021&rdquo;</em>, Laura Nolan, Feb 2021), a massive post-holiday client surge with cold caches overloaded AWS Transit Gateways connecting VPCs, causing packet loss and high network latency. Because worker processes were stuck waiting on network I/O instead of burning CPU, CPU-based autoscaling misread the low CPU as &ldquo;idle&rdquo; and <em>scaled the fleet down</em>; meanwhile, internal provisioning (<code>provision-service</code>) hit open-file limits and timeouts over the degraded network until AWS manually raised gateway capacity. <strong>Takeaway:</strong> An in-process function call never suffers packet loss, gateway saturation, or retry storms (see also Marc Brooker&#39;s AWS Builders&#39; Library analysis <em>&ldquo;Timeouts, retries, and backoff with jitter&rdquo;</em>, 2019). Every network boundary you add requires explicit timeouts, bounded retries with jitter, and load shedding.</li>
  <li><strong>Attacker Lens 1 — East-West trust bypass (&ldquo;soft crunchy shell&rdquo;):</strong> In a monolith, the Express/Spring auth middleware runs once before calling internal functions. When teams split into microservices, they often leave internal HTTP services unauthenticated on the &ldquo;private&rdquo; Docker/VPC network. If an attacker finds a single SSRF bug (Server-Side Request Forgery) or compromises one low-privilege container (e.g., an image/PDF thumbnailer), they can call <code>http://billing-service:8080/internal/refund</code> directly! <strong>Defense:</strong> Authenticate every service-to-service call using <strong>mTLS</strong> (<em>mutual TLS</em> — two-way TLS where both the calling service and receiving service present cryptographic certificates to prove identity, not just the server) or short-lived signed service tokens with narrow scopes, and enforce strict network policies so only allowed callers reach sensitive services.</li>
  <li><strong>Attacker Lens 2 — Secret &amp; config sprawl across N repositories:</strong> A very common mistake is a test or dev run that hits production storage and real email because environment isolation is not enforced everywhere. Multiply 1 <code>.env</code> surface into 6 services and 6 CI pipelines, and the odds of leaking a production DB URL, forgetting a sandbox guard, or leaving a stale vulnerable base image in Service #5 skyrocket. <strong>Defense:</strong> Centralize secret management, enforce automatic non-prod sandboxing, and minimize the number of deployable units until team scale justifies dedicated platform tooling.</li>
  <li><strong>Attacker Lens 3 — Shadow-traffic side-effect leak during Strangler Fig:</strong> A team turns on Phase 2 Shadow Traffic on a <em>payment</em> or <em>email notification</em> endpoint without stubbing external side effects — so every shadowed request charges the customer&#39;s card twice or sends duplicate emails! <strong>Defense:</strong> Shadow traffic on write paths MUST disable or sandbox all external side effects (payments, emails, SMS, webhooks) and only persist into the new service&#39;s isolated shadow store.</li>
</ul>

<p>Stress-test your judgment against five practical <strong>&ldquo;What if…?&rdquo;</strong> questions:</p>
<ol>
  <li><strong>What if your monolith&#39;s CI build or test suite slows down to 25 minutes as the codebase grows?</strong> That is a <em>build-tooling</em> problem, not proof you need microservices! Before splitting into network services, fix your tooling: run affected-module tests only (based on the clean module graph from Demo 2), parallelize test workers, and cache build layers (or offload Docker builds like <code>cuongthai.com</code>&#39;s <code>ADR-0001</code>).</li>
  <li><strong>What if one endpoint in your monolith has a memory leak or CPU spike (e.g., heavy PDF/video processing) that crashes the whole Express process?</strong> You do NOT need full microservices! Extract <em>only</em> that heavy workload into an async background worker queue (see <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Lesson 11.2</a>) running in its own container with its own memory limit — keeping the rest of your app as a simple Modular Monolith.</li>
  <li><strong>What if two modules inside our Modular Monolith need a combined report (e.g., Admin Dashboard showing Bookings + User Names + Room Temperature)?</strong> Never violate Rule <code>B02</code> by reaching across write-model tables from inside <code>booking.service.mjs</code>! Instead, either (a) aggregate via each module&#39;s <code>public-api</code> in a thin <strong>BFF</strong> (<em>Backend for Frontend</em> — a dedicated aggregation layer for a specific UI client like an Admin web panel or mobile app that combines module API calls into one JSON payload) for low-volume views, or (b) maintain a dedicated <strong>read projection / materialized view</strong> (a pre-built, read-only reporting table updated asynchronously from domain events) — keeping write ownership 100% intact.</li>
  <li><strong>What if during Strangler Fig Phase 3 (Canary 25%), a client writes an event to the new Telemetry service, then immediately reads a room summary from the Monolith?</strong> Great catch — that is the classic <strong>split-brain read</strong> bug! Notice how Demo 3 hashes by <strong><code>roomId</code></strong> (not random per request): every read and write for a given room routes consistently to the <em>same</em> side during Canary, AND before flipping reads for historical rooms, you run dual-write + backfill reconciliation (covered in full detail in <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</li>
  <li><strong>What if you already inherited a painful Distributed Monolith during an internship (5 tiny services sharing 1 MySQL database, constantly breaking together)?</strong> Don&#39;t add Service #6! First, map every cross-service table query; second, <em>merge</em> tightly coupled &ldquo;CRUD chatter&rdquo; services back into one Modular Monolith (yes — merging over-split services back together is a real, mature senior move!); third, enforce strict schema/API ownership before ever splitting again.</li>
</ol>

<h3>7. How companies actually do this</h3>
<p>In real engineering teams — from solo SaaS to product startups and enterprise outsourcing squads — keeping a Modular Monolith clean (and extracting selectively when needed) relies on three concrete practices:</p>
<ul>
  <li><strong>Automated Boundary Enforcement in CI:</strong> Every PR runs a fast boundary check (in Node/TS: <code>dependency-cruiser</code>, <code>eslint-plugin-boundaries</code>, or a focused script like Demo 2; in Java/Spring Boot: <code>ArchUnit</code> or <code>Spring Modulith</code>) as a required status check. Combined with per-module <code>CODEOWNERS</code> (e.g., <code>/src/modules/booking/ @squad-booking</code>), a 15-person team can work in one monorepo/monolith with clear ownership and zero cross-module spaghetti. Below is an illustrative GitHub Actions workflow calling Demo 2 directly (<em>not executed here because the authoring sandbox has no GitHub runner; the exact command runs locally in Demo 2 above</em>):</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># Illustrative .github/workflows/module-boundaries.yml (not executed here; runs Demo 2 validator)</span>
name: Modular Monolith Boundaries
on:
  pull_request:
jobs:
  boundary-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Enforce B01 Public API, B02 SQL Ownership &amp; B03 Acyclic Graph
        run: node chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs src/modules

<span class="tok-comment"># Illustrative .github/CODEOWNERS inside a Modular Monolith</span>
<span class="tok-comment"># /src/modules/users/      @squad-identity</span>
<span class="tok-comment"># /src/modules/booking/    @squad-booking</span>
<span class="tok-comment"># /src/modules/telemetry/  @squad-iot</span></code></pre>

<ul>
  <li><strong>Strangler Fig at the Edge / Reverse Proxy (nginx / API Gateway):</strong> When a module does graduate into a separate service, teams place the Strangler Fig rules right in <code>nginx</code> or an API Gateway so the monolith and new service sit behind one domain without touching mobile/web clients. Below is an illustrative nginx configuration covering <strong>Phase 2 Shadow</strong> (<code>mirror</code>), <strong>Phase 3 Canary</strong> (<code>split_clients</code> hashed by <code>X-Room-Id</code>), and <strong>Kill-Switch fallback</strong> (<code>backup</code> + <code>proxy_next_upstream</code>) (<em>not executed here because nginx is not running in the authoring sandbox; the equivalent logic runs live in Demo 3 above</em>):</li>
</ul>

<pre><code class="language-text"><span class="tok-comment"># Illustrative nginx Strangler Fig config: Shadow (mirror) + Canary (split_clients) + Kill-Switch (backup)</span>
<span class="tok-comment"># (Not executed here; equivalent logic verified in Demo 3)</span>
upstream eduhive_monolith      { server 127.0.0.1:4000; }
upstream eduhive_telemetry_svc { server 127.0.0.1:4100; }

<span class="tok-comment"># Phase 3 Canary pool: new service is primary; Monolith is automatic backup (Kill-Switch)</span>
upstream eduhive_telemetry_canary {
  server 127.0.0.1:4100 max_fails=2 fail_timeout=10s;
  server 127.0.0.1:4000 backup;
}

<span class="tok-comment"># Deterministic 25% canary hash by roomId header (same room always hits same side)</span>
split_clients &quot;$http_x_room_id&quot; $telemetry_pool {
  25% eduhive_telemetry_canary;
  *   eduhive_monolith;
}

server {
  <span class="tok-comment"># Phase 2 (Shadow mode): Monolith answers immediately; nginx fires async mirror copy to new service</span>
  location = /internal-shadow {
    internal;
    proxy_pass http://eduhive_telemetry_svc$request_uri;
    proxy_connect_timeout 50ms;
    proxy_read_timeout 100ms;
  }

  <span class="tok-comment"># Phase 3 (Canary 25% + Kill-Switch); in Phase 2 set proxy_pass to eduhive_monolith + enable mirror;</span>
  <span class="tok-comment"># in Phase 4 remove split_clients &amp; backup to route 100% directly to eduhive_telemetry_svc.</span>
  location /api/v1/telemetry/ {
    <span class="tok-comment"># mirror /internal-shadow;       # &lt;-- Enable during Phase 2 Shadow Parity</span>
    <span class="tok-comment"># mirror_request_body on;</span>
    proxy_pass http://$telemetry_pool;
    proxy_connect_timeout 2s;
    proxy_read_timeout 5s;
    <span class="tok-comment"># Kill-Switch fallback; add non_idempotent ONLY when POST carries an idempotency key (eventId)!</span>
    proxy_next_upstream error timeout http_502 http_503 non_idempotent;
  }

  <span class="tok-comment"># Everything else (Auth, Booking, Billing) remains inside the Modular Monolith</span>
  location /api/v1/ {
    proxy_pass http://eduhive_monolith;
  }
}</code></pre>

<ul>
  <li><strong>Honest expectation at Enterprise Outsourcing vs. Startups:</strong> During an internship, you may encounter enterprise clients who already run microservices because they have 50–200 developers across multiple vendors (so knowing how to work cleanly inside one service, respect API contracts, and add timeouts/trace IDs matters!). Conversely, for a 3-to-5 student capstone or a greenfield MVP, recommending a <strong>Modular Monolith with strict CI boundary checks + an ADR Reversibility Trigger</strong> shows genuine engineering maturity rather than buzzword chasing.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — &ldquo;What is the difference between a regular monolith, a modular monolith, and microservices? Which would you choose for a 4-person startup MVP?&rdquo;</strong>
    <br><em>Sample answer:</em> A regular monolith often degrades into a Big Ball of Mud where files and SQL tables are tightly tangled. A <strong>Modular Monolith</strong> still ships as one deployable artifact with one ACID database, but enforces strict business-module boundaries (public APIs only, separate table ownership, no dependency cycles) via CI checks. Microservices run separate deployables with separate private databases communicating over the network. For a 4-person MVP, I would choose a <strong>Modular Monolith</strong>: it avoids paying 17%–33% of team capacity on distributed ops, keeps single-DB ACID transactions, and leaves clean seams to extract one service later if load or team size demands it.
    <br><em>&ldquo;Why&rdquo; follow-up:</em> &ldquo;How do you stop a modular monolith from turning into spaghetti after 6 months?&rdquo; &rarr; By enforcing automated CI boundary rules (like Demo 2: public-API-only imports, per-module table/schema ownership, acyclic graph detection) and PostgreSQL schema/role permissions so violations fail PRs immediately.
    <br><em>Common mistake:</em> Saying &ldquo;Microservices are always more scalable and modern, so we should start with them.&rdquo;</li>
  <li><strong>1–2 years — &ldquo;What is a Distributed Monolith, how do teams accidentally build one, and why is it worse than a regular monolith?&rdquo;</strong>
    <br><em>Sample answer:</em> A Distributed Monolith happens when you split code into multiple network services while keeping tight coupling — most commonly by sharing one database with cross-service SQL joins, or chaining synchronous calls that require lockstep deployments. It is worse than a regular monolith because you pay all the distributed costs (network latency, partial failures, 4&times;–8&times; more downtime as serial availability drops from 99.9% to 99.6%–99.2%, multiple CI pipelines) while gaining none of the independent deployability or fault isolation.
    <br><em>&ldquo;Why&rdquo; follow-up:</em> &ldquo;If Service A needs user quota owned by Service B, how should it get that data without joining Service B&#39;s table?&rdquo; &rarr; Either call Service B&#39;s explicit API (with timeout, cache, and fallback) or subscribe to Service B&#39;s domain events to maintain a local read projection (a read-only summary table owned by Service A).
    <br><em>Common mistake:</em> Thinking &ldquo;each service has its own Git repo and Docker container&rdquo; guarantees it is not a distributed monolith — ignoring shared database tables.</li>
  <li><strong>3+ years — &ldquo;Walk me through extracting a high-write module (like IoT telemetry or notifications) out of a live monolith without downtime.&rdquo;</strong>
    <br><em>Sample answer:</em> Use the <strong>Strangler Fig</strong> pattern — never a Big Bang Rewrite. First, ensure data-boundary cleanliness (eliminate cross-module joins). Second, freeze the external API behind a routing facade (nginx/gateway). Third, dark-launch the new service with its own private database using <strong>Shadow Traffic</strong> (with external side effects disabled) and run automated Parity Diffs until mismatches hit 0% (catching edge-case bugs before users see them). Fourth, shift traffic progressively via deterministic canary hashing (e.g., by <code>roomId</code> to avoid split-brain reads) paired with an instant Kill-Switch fallback, backfill historical rows safely (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>), and only retire the monolith code path once it receives zero traffic.
    <br><em>&ldquo;Why&rdquo; follow-up:</em> &ldquo;Why hash canary traffic by <code>roomId</code> instead of picking 25% of requests at random?&rdquo; &rarr; Random per-request routing causes split-brain reads where a room&#39;s write lands in the new DB while its next read hits the old DB and misses the fresh data.
    <br><em>Common mistake:</em> Flipping 100% of traffic overnight without shadow parity or a tested rollback switch.</li>
  <li><strong>Senior / Staff — &ldquo;Give concrete numbers for why splitting synchronously across 6 microservices hurts SLOs, and explain when microservices actually become worth the cost.&rdquo;</strong>
    <br><em>Sample answer:</em> Two quantitative effects hit immediately: (1) <strong>Serial availability multiplication</strong> — if 6 synchronous services each hit 99.9% SLO, combined availability drops to <code>0.999^6 = 99.40%</code> (~259 min/month downtime — 6&times; the monthly downtime budget of a 99.9% target); (2) <strong>Tail-latency amplification</strong> — even a 1% slow tail per hop accumulates across hops, pushing p99 sharply upward (and retries without backoff/jitter amplify load into retry storms). Selective extraction is justified by 1 measured trigger (e.g., GPU transcoding or burst/retention isolation after batching/partitioning); full microservices become worth the cost only when &ge; 2 measured triggers apply — such as &ge; 3 autonomous squads colliding daily on deployments (Conway&#39;s Law), distinct hardware/lifecycle profiles, or hard compliance isolation — <em>plus</em> the prerequisite platform floor (observability, CI/CD, and on-call readiness).
    <br><em>&ldquo;Why&rdquo; follow-up:</em> &ldquo;How do you mitigate serial availability loss when you DO need multiple services?&rdquo; &rarr; Replace synchronous chains with asynchronous event/queue decoupling (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>) wherever possible, cache read dependencies locally, enforce strict timeouts + jittered backoff + <strong>circuit breakers</strong> (a safeguard that automatically short-circuits calls to a repeatedly failing downstream service to prevent thread exhaustion, then probes periodically for recovery), and design graceful degradation.
    <br><em>Common mistake:</em> Answering purely with abstract slogans (&ldquo;microservices scale better&rdquo;) without availability math, team-size economics, or decoupling strategies.</li>
</ol>

<h3>9. Run it step by step on your machine</h3>
<p>All three demos use only built-in Node.js modules (zero <code>npm install</code>, zero external network calls, zero ports opened). On Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> runs with no flags (on Node 22.5–22.12, add <code>--experimental-sqlite</code> right after <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Quantify Microservices Ops Tax, Serial Availability, and 10,000-request Tail Latency</span>
node chay/sysd-12-3-monolith-micro/01-chi-phi-van-hanh-va-do-tin-cay.mjs

<span class="tok-comment"># 2. Run the 3-rule Modular Monolith Boundary Linter (Big Ball of Mud vs. Clean Monolith)</span>
node chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs

<span class="tok-comment"># 3. Simulate 4-stage Strangler Fig extraction across two physically separate SQLite DBs</span>
node chay/sysd-12-3-monolith-micro/03-mo-phong-strangler-fig-sqlite.mjs</code></pre>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4 (Design reviews and large migrations)</a>, we take the next step from Strangler Fig into live architectural review meetings, multi-phase historical backfill (<code>dual-write &rarr; backfill &rarr; cutover &rarr; drop old</code>), and feature-flag governance before completing <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lab 12.5</a> and designing LabFlow&#39;s final architecture in <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Lesson 13.2</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test the Microservices Tax under stricter ops and lower per-service SLO:</strong> Run <code>DEV_RATE_VND=300000 OPS_H_PER_EXTRA_SVC=20 SERVICE_SLO_PCT=99.5 node chay/sysd-12-3-monolith-micro/01-chi-phi-van-hanh-va-do-tin-cay.mjs</code>. Record how much of a 3-person team is lost on 4 services (<code>100h / 20.8%</code>) and 8 services (<code>200h / 41.7%</code>), and note what happens to 4-hop serial availability at <code>99.5%</code> per service (<code>98.0150%</code>, <code>857.54 min/month</code> downtime — nearly 14.3 hours!).</li>
  <li><strong>Run Demo 2 in strict CI gate mode and fix a real boundary violation:</strong> First run <code>node chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs chay/sysd-12-3-monolith-micro/mau-monolith-loi/modules</code> and run <code>echo $?</code> right after the command to confirm OS exit status <code>1</code> (in CI mode with a directory argument, the script also prints <code>Exit code: 1</code> on 4 violations: <code>B01</code>, 2&times; <code>B02</code>, <code>B03</code>). Then copy <code>chay/sysd-12-3-monolith-micro/mau-monolith-loi/modules</code> to <code>/tmp/my-fixed-modules</code>, remove the circular import in <code>users/public-api.mjs</code>, switch <code>booking/booking.service.mjs</code> to import <code>../users/public-api.mjs</code>, and remove the cross-module <code>JOIN</code>s to <code>users_accounts</code> and <code>telemetry_readings</code>. Re-run Demo 2 on <code>/tmp/my-fixed-modules</code> and check <code>echo $?</code> until it prints <code>[ALL PASS] 0 vi pham</code>, <code>Exit code: 0</code>, and shell status <code>0</code>.</li>
  <li><strong>Trigger a live Telemetry microservice outage during Strangler Fig Canary 50%:</strong> Run <code>CANARY_PCT=50 SIMULATE_NEW_SVC_OUTAGE=1 node chay/sysd-12-3-monolith-micro/03-mo-phong-strangler-fig-sqlite.mjs</code>. Verify that Phase 3 catches <code>20</code> failing canary calls via the Kill-Switch, falls back cleanly to Monolith with <code>Loi 5xx tra client: 0</code>, and automatically defers Phase 4 (<code>TAM HOAN PHA 4</code>) — noting that fallback rows landed in <code>monolithDb.telemetry_readings</code> (<code>100</code> rows) while earlier shadow/canary rows sit in <code>telemetryServiceDb</code> (<code>40</code> rows), so idempotent backfill/reconciliation by <code>event_id</code> is required before cutover.</li>
  <li><strong>Audit your own project&#39;s architecture (LabFlow AI or your team project):</strong> Score your project on Demo 1&#39;s 4-axis rubric (<code>0–12</code>), draw a 3-to-5 module boundary table listing each module&#39;s <code>public-api</code> and owned SQL tables, and write one 3-line Reversibility Trigger stating which <em>single</em> module would be extracted first via Strangler Fig if traffic grows 10&times;.</li>
</ol>
<p><strong>Done when:</strong> Step 1 prints <code>41.7%</code> ops tax for 8 services and <code>98.0150%</code> for 4 serial services at 99.5% SLO; Step 2 returns <code>echo $?</code> = <code>1</code> (and prints <code>Exit code: 1</code>) on <code>mau-monolith-loi/modules</code> and <code>echo $?</code> = <code>0</code> (printing <code>Exit code: 0</code>) on <code>/tmp/my-fixed-modules</code>; Step 3 prints <code>Kill-Switch quay ve Monolith: 20 | Loi 5xx tra client: 0</code> and <code>TAM HOAN PHA 4</code>; and Step 4 produces a concrete module-ownership table for your own project.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Modular Monolith</span><span class="v">A single deployable application with one ACID database whose internal business modules enforce strict code APIs, isolated table/schema ownership, and acyclic dependencies.</span></div>
<div class="kv"><span class="k">Big Ball of Mud</span><span class="v">An unstructured monolith where modules freely import each other&#39;s internals and join across every table, making changes slow and future extraction painful.</span></div>
<div class="kv"><span class="k">Distributed Monolith</span><span class="v">Multiple network-separated services that remain tightly coupled (e.g., via a shared database or lockstep deploys), paying full microservices cost with zero independence.</span></div>
<div class="kv"><span class="k">Microservices Tax</span><span class="v">The recurring fixed cost of running multiple deployables: CI/CD pipelines, patching, secrets, tracing, contract testing, serial availability loss, and tail-latency amplification.</span></div>
<div class="kv"><span class="k">Data Ownership (Bounded Context)</span><span class="v">The rule that every database table/schema has exactly one owning module or service; other modules access it only through its public API or event-driven read projections.</span></div>
<div class="kv"><span class="k">Architectural Fitness Function</span><span class="v">An automated CI check (like Demo 2, ArchUnit, or eslint-plugin-boundaries) that fails builds whenever code violates architectural rules such as module boundaries or dependency direction.</span></div>
<div class="kv"><span class="k">Strangler Fig Pattern</span><span class="v">Gradually extracting one capability out of a legacy system behind a routing facade using Shadow Parity, progressive Canary cutover, and a Kill-Switch — avoiding risky Big Bang Rewrites.</span></div>
<div class="kv"><span class="k">Conway&#39;s Law</span><span class="v">Melvin Conway&#39;s (1968) observation that system architectures mirror the communication structure of the organization that builds them — explaining why microservices fit multi-squad orgs, not 3-person teams.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Do not treat &ldquo;Monolith vs. Microservices&rdquo; as a binary choice: the real winner for most 1–15 engineer teams is a <strong>Modular Monolith</strong> (clean boundaries without network tax), while the deadliest trap is a <strong>Distributed Monolith</strong> (separate containers sharing one coupled database).</li>
  <li>The <strong>Microservices Tax</strong> is measurable: for a 3-person team, 4–8 services can consume 17%–33% of engineering hours on plumbing, while chaining 4–8 synchronous 99.9% services cuts combined availability to <code>99.60%</code>–<code>99.20%</code> (4&times;–8&times; more downtime) and explodes p99 latency.</li>
  <li>Split by <strong>data boundaries</strong> first inside your monolith: enforce public-API-only imports (<code>B01</code>), per-module table/schema ownership with zero cross-module SQL joins (<code>B02</code>), and an acyclic dependency graph (<code>B03</code>) automatically in CI — plus PostgreSQL schema/role permissions if needed.</li>
  <li>When a real Reversibility Trigger fires (like EduHive&#39;s <code>ADR-0004</code> scenario after exhausting batching/partitioning), extract <em>only</em> the proven bottleneck via the <strong>Strangler Fig</strong> pattern: Routing Facade &rarr; async fire-and-forget Shadow Parity (timeout + catch, catching boundary bugs at 0% user risk) &rarr; deterministic Canary + Kill-Switch (with idempotency keys and reconciliation) &rarr; Retire legacy path.</li>
  <li>Network hops introduce real distributed failure modes (Slack&#39;s 04/01/2021 VPC Transit Gateway outage, retry storms, East-West SSRF trust bypasses, and secret sprawl) — every service boundary demands timeouts, jittered retries, authentication, and centralized observability.</li>
  <li>Remember <strong>Conway&#39;s Law</strong> (and real consolidation stories from Segment 2018 and Amazon Prime Video 2023): keep a Modular Monolith for solo apps (<code>cuongthai.com</code>), capstones, and small teams; use selective extraction for 1 measured trigger, and full microservices only when &ge; 2 measured triggers plus the platform readiness prerequisite hold.</li>
</ul>

<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library (Timeouts, Retries &amp; Distributed Systems)</span><span class="lc-sub">Official AWS production engineering articles explaining why network calls fail differently from in-process calls — including Marc Brooker&#39;s analysis of timeouts, retries, and backoff with jitter.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 3: Embracing Risk (SLOs &amp; Error Budgets)</span><span class="lc-sub">Official reference behind the 99.9% = 43.2 min/month math and why multiplying serial microservice dependencies rapidly burns through your monthly error budget.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation (Schemas, Roles &amp; ACID Transactions)</span><span class="lc-sub">Reference for using separate PostgreSQL schemas and per-module roles to enforce strict data ownership inside a single Modular Monolith database before ever splitting servers.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture (Simon Brown)</span><span class="lc-sub">Official guide to mapping Containers (deployables) vs. Components (modules inside a Modular Monolith) so teams stop confusing logical modularity with container count.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (node:sqlite, node:fs &amp; node:crypto)</span><span class="lc-sub">Official reference for the built-in Node.js modules running the boundary fitness function and the two-database Strangler Fig simulation in this lesson.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Tài liệu thiết kế, review và tiến hoá kiến trúc</span>
<h2>Modular monolith và microservices, nói thật — chỉ trả thuế phân tán khi con số bắt buộc</h2>
<p class="lead">Gần như đồ án sinh viên hay startup nhỏ nào cũng từng bị cám dỗ bởi cùng một câu: <em>&ldquo;Công ty lớn dùng microservices, hay mình tách backend 4 bảng thành 6 container và thêm message broker ngay từ ngày đầu cho chuyên nghiệp?&rdquo;</em> Vài tháng sau, nửa sprint trôi vào sửa mạng Docker, lệch hợp đồng API và lỗi timeout dây chuyền — trong khi hệ thống mới có 5 request mỗi giây. Bài này cho bạn góc nhìn trung thực, đặt con số lên trước về <strong>Modular Monolith</strong> (khối nguyên chia module chặt) và <strong>Microservices</strong> (vi dịch vụ): lượng hoá <em>Thuế vận hành Microservices</em> (giờ công, nhân xác suất sẵn sàng nối tiếp, bùng nổ độ trễ đuôi), khoá chặt <strong>ranh giới mã và quyền sở hữu dữ liệu</strong> ngay trong một khối deploy bằng bộ kiểm định tự động không cần cài gói, chạy thật quy trình tách <strong>Strangler Fig</strong> (cây đa bóp cổ — thay dần từng phần) trên 2 tệp SQLite tách biệt vật lý (có đối chiếu ngầm Shadow Parity và công tắc ngắt Kill-Switch), và chốt rõ vì sao phần lớn đội nhỏ nên giữ monolith.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Khối nguyên hay tách dịch vụ: quyết định bằng số</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án một mình 5 vai 5.1 — Chọn kiến trúc có lập luận</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Dự án một mình 5 vai 5.2 — Modular Monolith làm đúng</a> và <a href="/courses/nestjs/learn?lessonSlug=nst-10-3-microservice">NestJS 10.3 — Microservice trong Nest</a>: khái niệm nền tảng của monolith vs microservices, góc nhìn dự án một mình và cú pháp transport trong NestJS. Bài này không giảng lại phần nền đó. Thay vào đó, ta đi sâu từ <strong>ghế người thiết kế hệ thống</strong>: mô hình hoá chính xác tỉ lệ công suất kỹ sư bị ăn mòn theo quy mô đội và phép nhân xác suất sẵn sàng nối tiếp, mô phỏng bùng nổ độ trễ đuôi trên 10.000 request, tự viết công cụ CI kiểm định ranh giới mã + quyền sở hữu bảng SQL, khoá schema/role ngay trong PostgreSQL, và chạy mô phỏng Strangler Fig 4 pha trên hai tệp SQLite tách biệt vật lý.</p></div>

<div class="callout warn"><p><strong>Ranh giới với khoá khác và các bài kế tiếp:</strong> Bài này tập trung vào <em>đánh đổi thiết kế hệ thống, con số vận hành, ranh giới dữ liệu và luồng định tuyến Strangler Fig</em> — nối thẳng mạch <code>ADR-0003</code> &rarr; <code>ADR-0004</code> của EduHive từ <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>. Phần kỹ thuật backfill hàng triệu dòng dữ liệu cũ, đối soát dual-write không gián đoạn và cách phản biện trong buổi họp review sẽ học sâu ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>. Phần lý thuyết phong cách kiến trúc bài bản, anti-pattern tích hợp và Strangler Fig ở tầng hạ tầng cloud sẽ học kỹ ở khoá <a href="/courses/software-architecture">Software Architecture</a> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2 Modular Monolith</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">4.2 Microservices</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-3-anti-pattern">10.3 Anti-pattern tích hợp</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">10.4 Strangler Fig</a> — khoá đang hoàn thiện) và <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-12-5-strangler">Cloud Architecture 12.5</a> (đang soạn).</p></div>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế.</em></p>

<h3>1. Bốn kiểu kiến trúc người ta hay đánh đồng — và liên tưởng gian bếp cắt xuyên mọi lời thổi phồng</h3>
<p>Phần lớn tranh luận trên mạng đặt &ldquo;Monolith vs Microservices&rdquo; như thể chỉ có đúng hai hộp: bên trái là đống code mì Ý rối tung, còn bên phải là microservices sạch đẹp, mở rộng vô hạn. Cách đặt vấn đề đó là một cái bẫy chọn nhầm — và nó đẩy rất nhiều dev mới nhảy thẳng vào kiểu kiến trúc tệ nhất của ngành phần mềm.</p>
<p>Hãy quay lại hình ảnh quản lý một gian bếp nhà hàng đang đông khách dần (nối tiếp <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>). Thật ra có tới <strong>bốn</strong> cách tổ chức bếp khác hẳn nhau — nhầm lẫn giữa chúng trả giá rất đắt:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Big Ball of Mud (Monolith rối tung / cục bùn)</span><span class="lz-v">Một căn phòng chật không vách ngăn. Đầu bếp đứng nướng thò tay sang ngăn kéo thu ngân, rửa rau trong nồi nước dùng, tự sửa giá bán không báo ai. Mọi thư mục import lung tung vào ruột nhau và <code>JOIN</code> chéo mọi bảng trong CSDL. Ngày 1 làm nhanh, tới tháng 12 sửa một dòng vỡ năm chỗ.</span></div>
<div class="lz-layer"><span class="lz-k">2. Modular Monolith (Một mái nhà, quầy phân khu chặt)</span><span class="lz-v">Vẫn chỉ là <strong>một tiến trình deploy duy nhất</strong> chung một tiền thuê mặt bằng (1 VPS, 1 pipeline CI, 1 CSDL ACID), nhưng chia quầy cực rõ (<code>users</code>, <code>booking</code>, <code>billing</code>, <code>telemetry</code>). Các quầy chỉ trao đồ qua đúng ô cửa nhận phiếu (<code>public-api</code>), tuyệt đối không đụng nguyên liệu riêng (bảng/schema) của quầy khác. Chuyền tay trong RAM tức thì, không rớt mạng, và khi một quầy quá tải thì nhấc riêng quầy đó ra ngoài cực êm.</span></div>
<div class="lz-layer"><span class="lz-k">3. Microservices (Nhiều ki-ốt riêng + shipper chạy qua lại)</span><span class="lz-v">Mỗi mảng nghiệp vụ thuê một mặt bằng riêng (tiến trình riêng, pipeline CI/CD riêng, <strong>CSDL riêng biệt</strong>) và giao tiếp qua đường phố bằng HTTP/gRPC hoặc hàng đợi. Đổi lại quyền tự chủ deploy và mở rộng độc lập cho tổ chức đông người — nhưng phải trả nhiều tiền thuê, độ trễ shipper, rủi ro thất lạc đơn và điều phối phân tán.</span></div>
<div class="lz-layer"><span class="lz-k">4. Distributed Monolith (Monolith phân tán — cái bẫy tệ nhất!)</span><span class="lz-v">Bốn ki-ốt riêng trả bốn tiền thuê và chờ shipper chạy qua lại — nhưng cả bốn lại dùng chung <strong>một chiếc tủ lạnh khoá giữa ngã tư</strong> (dùng chung CSDL) và phải mở/đóng cửa cùng một phút (deploy khoá chặt nhau). Bạn trả 100% thuế vận hành microservices nhưng nhận lại 0% sự độc lập.</span></div>
</div>

<p>Chốt ý cốt lõi: <strong>tính module hoá là đặc tính của ranh giới mã và dữ liệu, KHÔNG phải số lượng container Docker bạn bật lên.</strong> Nếu một đội không giữ nổi ranh giới sạch bên trong một kho mã duy nhất — nơi trình biên dịch và CI kiểm tra được trong vài mili-giây — thì việc đặt thêm tường mạng HTTP giữa chính những đống mã rối đó không làm nó sạch lên; nó chỉ biến sự ràng buộc nhanh trong RAM thành sự ràng buộc chậm và hay rớt qua mạng.</p>

<table>
  <thead>
    <tr>
      <th>Trục so sánh</th>
      <th>Modular Monolith</th>
      <th>Tách chọn lọc (Monolith + 1 Worker/Service)</th>
      <th>Full Microservices</th>
      <th>Distributed Monolith (Bẫy!)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Độ trễ gọi liên module</strong></td>
      <td>Vài micro-giây (gọi hàm trực tiếp trong RAM)</td>
      <td>Micro-giây cho lõi; ms/bất đồng bộ cho luồng nóng tách ra</td>
      <td>Nhiều mili-giây + tuần tự hoá JSON + TLS + đỉnh trễ đuôi</td>
      <td>Nhiều mili-giây + tranh chấp khoá trên CSDL chung</td>
    </tr>
    <tr>
      <td><strong>Giao dịch &amp; nhất quán</strong></td>
      <td>ACID nguyên bản trên một CSDL</td>
      <td>ACID trong lõi; nhất quán cuối cùng chỉ ở luồng tách</td>
      <td>Không có ACID xuyên dịch vụ; phải dùng Outbox + Saga + bù trừ (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>)</td>
      <td>Khoá CSDL chung mong manh giữa nhiều dịch vụ</td>
    </tr>
    <tr>
      <td><strong>Deploy &amp; rollback</strong></td>
      <td>1 gói dựng, 1 smoke-test, 1 lệnh quay lui</td>
      <td>2 gói dựng, nhịp phát hành tách nhau</td>
      <td>N pipeline, quản lý phiên bản hợp đồng, tracing phân tán</td>
      <td>Phải deploy cả N dịch vụ cùng lúc (lockstep!)</td>
    </tr>
    <tr>
      <td><strong>Mở rộng độc lập</strong></td>
      <td>Nhân ngang toàn bộ app sau load balancer</td>
      <td>Nhân riêng đúng nút thắt thật (vd thu nhận AIoT hoặc transcode video)</td>
      <td>Nhân độc lập từng dịch vụ</td>
      <td>Vẫn nghẽn cổ chai ngay tại CSDL dùng chung</td>
    </tr>
    <tr>
      <td><strong>Phù hợp nhất (cỡ đội)</strong></td>
      <td>1–15 kỹ sư (làm một mình, startup, đồ án nhóm, sản phẩm mới)</td>
      <td>3–25 kỹ sư có đúng 1 luồng CPU/GPU/vòng đời lưu trữ hoặc tải đột biến khác biệt</td>
      <td>25+ kỹ sư chia &ge; 3 nhóm (squad) độc lập</td>
      <td><strong>Không bao giờ</strong> — là tai nạn kiến trúc</td>
    </tr>
  </tbody>
</table>

<p><strong>Giải nghĩa nhanh thuật ngữ trong bảng trên:</strong> Khi mất giao dịch ACID chung một CSDL giữa nhiều microservice, bạn phải ghép hai mẫu: <strong>Transactional Outbox</strong> (ghi sự kiện vào bảng <code>outbox</code> trong cùng giao dịch CSDL cục bộ để worker nền đẩy ra hàng đợi mà không mất tin — xem <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a>) và <strong>Saga kèm bước bù trừ</strong> (chuỗi bước cục bộ qua nhiều dịch vụ; nếu một bước phía sau thất bại thì các dịch vụ trước phải chạy hành động hoàn tác ngược lại như hoàn tiền hay nhả chỗ — xem <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — &ldquo;Tách microservices từ ngày đầu để sau này đỡ phải refactor.&rdquo;</strong> Ngày đầu tiên của dự án là lúc bạn hiểu <em>ít nhất</em> về ranh giới nghiệp vụ. Dựng tường mạng và tách CSDL trước khi người dùng thật đụng vào sản phẩm gần như chắc chắn sẽ vẽ tường sai chỗ. Dời một hàm giữa hai thư mục trong modular monolith tốn 15 phút trên IDE; dời quyền sở hữu một bảng giữa hai microservice đang chạy thật tốn nhiều tuần dual-write, giữ hợp đồng cũ và nâng cấp client. Như nhận xét nổi tiếng <em>MonolithFirst</em> của Martin Fowler, gần như mọi hệ microservices thành công đều đi lên từ một monolith lớn dần rồi mới tách — còn các dự án đẻ ra đã tách microservices từ con số 0 rất hay chết ngạt vì độ phức tạp quá sớm.</p></div>

<h3>2. Con số trước: chi phí vận hành thật sự của microservices (thuế giờ công, nhân xác suất sẵn sàng &amp; độ trễ đuôi)</h3>
<p>Thay vì tranh cãi cảm tính, hãy đặt con số lên bàn cho ba loại chi phí ngầm không bao giờ xuất hiện trong các video hướng dẫn microservices dài 10 phút:</p>
<ol>
  <li><strong>Thuế công suất kỹ sư (&ldquo;giữ đèn sáng&rdquo;):</strong> Mỗi dịch vụ deploy riêng bạn tách thêm đều cộng một khoản chi phí cố định lặp lại hằng tháng: workflow CI/CD riêng, Dockerfile và bản vá lỗ hổng base image riêng, bộ biến môi trường/secret riêng, health check, dashboard, cảnh báo, nối trace log, lịch sao lưu CSDL riêng và kiểm thử hợp đồng API giữa các dịch vụ. Theo bộ giả định mô hình hoá công khai ở Demo 1 bên dưới (<code>+14h</code> vận hành mỗi dịch vụ thêm và giả định giờ điều phối theo đầu người), với tổ chức 25 kỹ sư (4.000 giờ công/tháng), tốn <code>189h</code> (~4,7%) lo 4 dịch vụ có thể bù lại nếu thật sự gỡ được tắc hàng đợi phát hành; nhưng với <strong>đội 3 kỹ sư</strong> (480 giờ công/tháng), tốn <code>82–158h</code> cho 4–8 dịch vụ đã đốt mất <strong>17%–33% toàn bộ sức người</strong> trước khi kịp viết thêm tính năng nào cho khách!</li>
  <li><strong>Nhân xác suất sẵn sàng nối tiếp (Serial Availability):</strong> Nhắc lại <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">Bài 1.4</a>. Khi một request đi đồng bộ qua chuỗi <code>k</code> dịch vụ độc lập (<code>API Gateway &rarr; Auth &rarr; Booking &rarr; Equipment &rarr; Billing</code>), request chỉ thành công khi <em>tất cả</em> chặng đều sống. Nếu mỗi dịch vụ đạt SLO khá tốt là <code>99,9%</code> (43,2 phút chết/tháng 30 ngày), chuỗi 4 dịch vụ tụt xuống <code>0,999^4 = 99,6006%</code> (<strong>172,54 phút/tháng</strong> — tăng gấp 4 lần thời gian chết!), còn chuỗi 8 dịch vụ tụt xuống <code>99,2028%</code> (<strong>344,39 phút/tháng</strong> — tăng gấp 8 lần thời gian chết, gần 6 tiếng mỗi tháng!).</li>
  <li><strong>Khuếch đại độ trễ đuôi (Tail-Latency Amplification — &ldquo;Tail at Scale&rdquo;):</strong> Kể cả khi từng dịch vụ nhìn riêng trên biểu đồ đều &ldquo;rất nhanh&rdquo; (giả sử 94% lượt chạy 3–10 ms, 5% gặp jitter/GC 18–35 ms, chỉ 1% dính đỉnh chậm 80–160 ms), khi xâu chuỗi đồng bộ <code>k</code> chặng, xác suất vấp phải <em>ít nhất một</em> chặng chậm tăng xấp xỉ <code>1 - (0,99)^k</code>. Qua 8 chặng, gần 8% người dùng dính độ trễ đuôi dù mọi dịch vụ đơn lẻ đều báo xanh &ldquo;99% nhanh&rdquo;!</li>
</ol>

<p>Trong <code>chay/sysd-12-3-monolith-micro/01-chi-phi-van-hanh-va-do-tin-cay.mjs</code>, ta tính minh bạch cả ba đại lượng này (mọi giả định mô hình hoá đều ghi đè được qua biến môi trường) và chấm điểm 4 tình huống thực tế:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/sysd-12-3-monolith-micro/01-chi-phi-van-hanh-va-do-tin-cay.mjs</span>
<span class="tok-comment">// Nhân xác suất sẵn sàng nối tiếp + mô phỏng 10.000 request đo độ trễ đuôi</span>
const minutesPerMonth = 30 * 24 * 60; <span class="tok-comment">// 43.200 phút</span>
const pSingle = SERVICE_SLO_PCT / 100;
for (const k of [1, 2, 4, 8]) {
  const combined = Math.pow(pSingle, k);
  const downtimeMin = (1 - combined) * minutesPerMonth;
  console.log(&#96;k = &#36;{k} =&gt; &#36;{(combined * 100).toFixed(4)}% | &#36;{downtimeMin.toFixed(2)} min/mo&#96;);
}</code></pre>

<p>Kết quả chạy script trên máy soạn (macOS arm64, Node v26.8.1 — Phần A tính nhẩm từ các giả định đầu vào in công khai ngay trong log, còn Phần B tính chính xác xác suất sẵn sàng nối tiếp và mô phỏng độ trễ 10.000 request):</p>
<div class="out">=== PHAN A: THUE VAN HANH MICROSERVICES (GIA DINH MO HINH HOA CONG KHAI) ===
Gia dinh: Gio cong = 200,000 VND/h | 1 dev = 160h/thang | Ops nen monolith = 12h/thang | Moi dich vu tach them = +14h/thang
Luu y: Day la gia dinh mo hinh hoa de uoc luong nhanh (doi qua bien moi truong), KHONG phai so do thuc te hay bao gia co dinh.

--- Kich ban doi ngu: 3 ky su (480h cong/thang) ---
- 1) Modular Monolith (1 goi deploy, 1 VPS + 1 PG + 1 Redis)
  Ha tang ~35 USD/thang | Ops=12h + Dieu phoi gia dinh=0h (0h/dev) = 12h (2.5% doi ngu, 2,400,000 VND) | Con lai = 468h
- 2) Tach chon loc 1 luong nong (Monolith + 1 IoT Worker — ADR-0004)
  Ha tang ~110 USD/thang | Ops=26h + Dieu phoi gia dinh=6h (2h/dev) = 32h (6.7% doi ngu, 6,400,000 VND) | Con lai = 448h
- 3) Full Microservices (4 dich vu: Auth, Booking, Billing, IoT + Gateway)
  Ha tang ~280 USD/thang | Ops=64h + Dieu phoi gia dinh=18h (6h/dev) = 82h (17.1% doi ngu, 16,400,000 VND) | Con lai = 398h
- 4) Tach qua tay (8 microservices cho san pham co vua)
  Ha tang ~520 USD/thang | Ops=128h + Dieu phoi gia dinh=30h (10h/dev) = 158h (32.9% doi ngu, 31,600,000 VND) | Con lai = 322h

--- Kich ban doi ngu: 25 ky su (4000h cong/thang) ---
- 1) Modular Monolith (1 goi deploy, 1 VPS + 1 PG + 1 Redis)
  Ha tang ~35 USD/thang | Ops=12h + Dieu phoi gia dinh=250h (10h/dev) = 262h (6.6% doi ngu, 52,400,000 VND) | Con lai = 3738h
- 2) Tach chon loc 1 luong nong (Monolith + 1 IoT Worker — ADR-0004)
  Ha tang ~110 USD/thang | Ops=26h + Dieu phoi gia dinh=175h (7h/dev) = 201h (5.0% doi ngu, 40,200,000 VND) | Con lai = 3799h
- 3) Full Microservices (4 dich vu: Auth, Booking, Billing, IoT + Gateway)
  Ha tang ~280 USD/thang | Ops=64h + Dieu phoi gia dinh=125h (5h/dev) = 189h (4.7% doi ngu, 37,800,000 VND) | Con lai = 3811h
- 4) Tach qua tay (8 microservices cho san pham co vua)
  Ha tang ~520 USD/thang | Ops=128h + Dieu phoi gia dinh=200h (8h/dev) = 328h (8.2% doi ngu, 65,600,000 VND) | Con lai = 3672h

=== PHAN B: DO TIN CAY NOI TIEP &amp; DO TRE DUOI (MO PHONG 10000 REQUESTS) ===
1) Nhan xac suat san sang khi chuoi goi dong bo qua k dich vu (moi dich vu SLO 99.9%):
   k = 1 dich vu noi tiep =&gt; San sang tong = 99.9000% | Downtime du kien = 43.20 phut/thang (1.0x moc 99.9%)
   k = 2 dich vu noi tiep =&gt; San sang tong = 99.8001% | Downtime du kien = 86.36 phut/thang (2.0x moc 99.9%)
   k = 4 dich vu noi tiep =&gt; San sang tong = 99.6006% | Downtime du kien = 172.54 phut/thang (4.0x moc 99.9%)
   k = 8 dich vu noi tiep =&gt; San sang tong = 99.2028% | Downtime du kien = 344.39 phut/thang (8.0x moc 99.9%)

2) So sanh do tre chuoi 4/8 buoc (seed co dinh 20261214):
   Modular Monolith (4 ham RAM + 1 DB)        | p50=  7.8ms | p95= 11.9ms | p99=  52.4ms | &gt;100ms: 0.00%
   Microservices dong bo (4 chang RPC)        | p50= 27.5ms | p95= 59.2ms | p99= 163.2ms | &gt;100ms: 3.66%
   Microservices dong bo (8 chang RPC)        | p50= 57.3ms | p95=161.5ms | p99= 211.3ms | &gt;100ms: 8.73%

=== PHAN C: THANG DIEM QUYET DINH KIEN TRUC (4 TINH HUONG THUC TE) ===
Quy tac: Diem tach = Quy mo doi (0-3) + Va cham deploy (0-3) + Nut that tai rieng biet (0-3) + Yeu cau co lap/phap ly (0-3).
  0..3 =&gt; GIU MODULAR MONOLITH | 4..6 =&gt; TACH CHON LOC 1 LUONG NONG | 7..12 =&gt; MICROSERVICES CO DIEU KIEN

- cuongthai.com (1 dev, 1 VPS 6 GB RAM, Express+Next+PG+Redis)
  Diem: Doi=0 + Deploy=0 + NutThat=1 + CoLap=0 =&gt; 1/12 -&gt; GIU MODULAR MONOLITH
- EduHive Phase 1 (3 dev, 10 truong, &lt;50 IoT events/s, 2,400 booking/ngay)
  Diem: Doi=0 + Deploy=0 + NutThat=1 + CoLap=0 =&gt; 1/12 -&gt; GIU MODULAR MONOLITH
- EduHive Phase 2 (5 dev, 50 truong, gia dinh 3,000 IoT events/s: cach ly tai dot bien &amp; retention)
  Diem: Doi=1 + Deploy=1 + NutThat=3 + CoLap=0 =&gt; 5/12 -&gt; TACH CHON LOC 1 LUONG NONG (giu loi Monolith)
- San TMDT/Fintech (35 dev, 5 squad doc lap, PCI-DSS tach rieng Thanh toan)
  Diem: Doi=3 + Deploy=3 + NutThat=2 + CoLap=3 =&gt; 11/12 -&gt; DU DIEU KIEN TACH MICROSERVICES</div>

<div class="callout warn"><p><strong>Phân biệt sự thật và giả định mô hình hoá:</strong> Ở Phần A, cấu hình thật của <code>cuongthai.com</code> (1 VPS 6 GB RAM, Express + Next.js + PostgreSQL + Redis) và phép tính SLO <code>99,9% = 43,2 phút/tháng</code> là sự thật cố định; các con số EduHive (<code>2.400 booking/ngày</code>, giả định kịch bản <code>3.000 IoT events/s</code>, <code>+60–90 USD/tháng</code> của <code>ADR-0004</code>) là tham số kịch bản xuyên suốt khoá học. Còn đơn giá giờ công (<code>200.000 VND/h</code>), giờ vận hành mỗi dịch vụ thêm (<code>+14h</code>), <strong>giờ điều phối giả định theo đầu người</strong> (<code>coordPerDevLarge = 10h/dev</code> cho 1 gói deploy chung vs <code>5h/dev</code> cho 4 dịch vụ — trực tiếp tạo ra con số <code>262h</code> và <code>189h</code>), mức hạ tầng minh hoạ (<code>35 / 110 / 280 / 520 USD</code>) và phân phối độ trễ RPC là <strong>giả định đầu vào, KHÔNG phải kết quả đo thực nghiệm</strong>. Hãy xem Phần A như bảng tính độ nhạy để bạn tự thay bằng số của đội mình.</p></div>

<p>Đặt Phần A cạnh Phần B, bạn sẽ thấy đây KHÔNG phải bài &ldquo;chống microservices cực đoan&rdquo; — đây là bài học <strong>chọn kiến trúc khớp đúng quy mô</strong>:</p>
<ul>
  <li><strong>Ở quy mô 3 kỹ sư:</strong> Dưới giả định chi phí vận hành cố định cho mỗi dịch vụ, Modular Monolith giữ lại <code>468h/480h</code> (97,5%) cho việc làm sản phẩm, còn tách quá tay thành 8 microservices chỉ còn <code>322h/480h</code> (67,1%) — tương đương tự &ldquo;mất trắng&rdquo; gần một kỹ sư trong nhóm chỉ để nuôi tệp YAML, gateway và health check.</li>
  <li><strong>Ở quy mô 25 kỹ sư (vượt ngưỡng ngọt 1–15 người ở Mục 1):</strong> Lưu ý rằng điểm đảo chiều trong script (<code>262h / 6,6%</code> cho Modular Monolith 1 gói deploy chung so với <code>189h / 4,7%</code> cho 4 dịch vụ) xuất phát trực tiếp từ <em>giả định đầu vào</em> về chi phí điều phối (<code>10h/dev</code> chờ chung một chuyến tàu phát hành so với <code>5h/dev</code> khi 4 dịch vụ deploy độc lập) — nó minh hoạ <em>khi nào</em> đường cong đảo chiều nếu va chạm phát hành thật sự lớn hơn thuế vận hành, chứ không phải phát hiện đo đạc cố định. Và ngay dưới bộ giả định đó, tách vụn thành 8 dịch vụ lại làm tổng thuế tăng ngược lên <code>328h / 8,2%</code>.</li>
  <li><strong>Kiểm tra kiểu &ldquo;con số trước&rdquo; với EduHive Giai đoạn 2 (giả định <code>ADR-0004</code>: 3.000 IoT events/s):</strong> Tuyệt đối đừng phán &ldquo;3.000 sự kiện/giây làm sập PostgreSQL&rdquo; mà không ước lượng! Với mỗi bản tin cảm biến ~200 byte, <code>3.000 sự kiện/s &times; 200 B &approx; 0,6 MB/s</code> (~52 GB/ngày thô). Chỉ khi ghi ngây thơ từng dòng autocommit <code>INSERT</code> mới dễ nghẽn WAL/IOPS; còn <strong>PostgreSQL ghi theo lô (batch <code>INSERT</code>/<code>COPY</code>), chia partition theo thời gian hoặc dùng TimescaleDB hoàn toàn chịu được hàng chục nghìn dòng/giây trên một máy chủ</strong> — nên luôn thử batch + partition + TimescaleDB ngay trong monolith trước! Lý do thật khiến EduHive Giai đoạn 2 chọn <strong>tách chọn lọc</strong> (giữ Auth, Booking, Billing trong Modular Monolith, chỉ tách riêng đường thu nhận telemetry) là: (1) <strong>cách ly tải đột biến</strong> (bão cảm biến nối lại gấp 5–10 lần sau khi rớt Wi-Fi không chiếm hết connection pool hay WAL của đặt phòng ACID), (2) <strong>vòng đời lưu trữ &amp; retention khác biệt</strong> (chuỗi thời gian chỉ nối thêm cần nén/xoá theo TTL khác hẳn dữ liệu đặt phòng giữ nhiều năm), và (3) <strong>nhịp deploy riêng</strong> cho các bộ giải mã cảm biến — với mức thuế ops mô hình hoá chỉ <code>6,7%</code> thay vì lên full microservices!</li>
</ul>

<div class="note-ct"><strong>Chạm đất từ chính <code>cuongthai.com</code>:</strong> Hãy nhớ lại những sự cố vận hành thật của <code>cuongthai.com</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>: thiếu route <code>/api/v1/gifs</code> gây 404 (02/07/2026), hai luồng auto-deploy đua nhau lệch schema gây 500 (03/07/2026), dựng nhầm Dockerfile Alpine/musl lệch Prisma glibc gây 502 khoảng 7 phút (18/08/2026), và đĩa tụt còn 1,8 GB (18/08/2026). Tất cả chuyện đó xảy ra khi mới có <strong>một</strong> backend Express trên <strong>một</strong> VPS 6 GB! Giờ hãy thử nhân bề mặt vận hành đó lên 5 microservice backend với 1 người làm: 5 Dockerfile cần kiểm tra, 5 schema phải migrate đúng thứ tự, 5 bộ biến môi trường phải hộp cát, và 5 container giành nhau đúng 6 GB RAM. Giữ modular monolith không hề &ldquo;kém sang&rdquo; — đó là lý do duy nhất một kỹ sư vận hành hệ thống thật ổn định.</div>

<h3>3. Tách theo ranh giới dữ liệu — cấm tách code mà vẫn dùng chung CSDL</h3>
<p>Nếu chỉ được nhớ một quy tắc kỹ thuật duy nhất để phân biệt Modular Monolith thật (và Microservices khoẻ mạnh) với Distributed Monolith, thì đó là: <strong>mỗi module hoặc dịch vụ sở hữu độc quyền dữ liệu của mình — không module nào khác được phép chạy <code>SELECT</code>, <code>JOIN</code>, <code>INSERT</code> hay <code>UPDATE</code> thẳng vào bảng riêng của module kia.</strong></p>
<p>Vì sao dùng chung CSDL là án tử? Ngay khoảnh khắc <code>booking-service</code> chạy <code>JOIN users_accounts</code> và <code>JOIN telemetry_readings</code> thẳng trong SQL:</p>
<ul>
  <li>Đội <code>users</code> không thể đổi tên cột, tách bảng hay đổi công cụ lưu trữ mà không âm thầm làm sập <code>booking</code> trên production.</li>
  <li>Đội <code>telemetry</code> không thể chuyển dòng cảm biến ghi nhiều sang TimescaleDB hay ClickHouse vì câu SQL của <code>booking</code> đang đòi bảng <code>telemetry_readings</code> phải nằm chung trong cùng máy PostgreSQL.</li>
  <li>Mọi đợt nâng cấp schema giữa các đội biến thành cuộc họp deploy đồng bộ — phá huỷ đúng lý do số 1 khiến bạn muốn tách module.</li>
</ul>

<p>Làm sao kẻ <strong>ranh giới dữ liệu</strong> sạch <em>trước khi</em> phải trả bất kỳ xu thuế mạng nào? Áp dụng kỷ luật 5 bước ngay trong Modular Monolith:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chia thư mục theo nghiệp vụ, không chia theo tầng kỹ thuật</div><div class="lz-nsub">Dùng <code>modules/users/</code>, <code>modules/booking/</code>, <code>modules/telemetry/</code> thay vì dồn 60 tệp vào thư mục phẳng <code>controllers/</code> và <code>models/</code> nơi mọi tệp đều import chéo nhau.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi module chỉ mở MỘT cửa công khai (<code>public-api</code>)</div><div class="lz-nsub">Module khác chỉ được import <code>../users/public-api.mjs</code> (hoặc <code>@NamedInterface</code> / package-private trong Spring Boot). Cấm tuyệt đối import vào <code>internal/</code> hay <code>*.repo.*</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gán chủ sở hữu bảng/schema dứt khoát</div><div class="lz-nsub">Mỗi bảng chỉ có đúng một module làm chủ (tiền tố <code>users_*</code>, <code>booking_*</code>, <code>telemetry_*</code> — hoặc tách riêng schema PostgreSQL <code>users</code>, <code>booking</code>, <code>telemetry</code>). Không nối khoá ngoại (FK) hay SQL JOIN xuyên ranh giới; chỉ lưu ID dạng giá trị (vd <code>user_id</code>) và hỏi qua public API hoặc <strong>bảng đọc chiếu (read projection)</strong> — tức bảng tóm tắt chỉ đọc dựng sẵn, cập nhật bất đồng bộ từ sự kiện miền để truy vấn báo cáo không bao giờ phải JOIN xuyên bảng ghi của module khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cấm vòng lặp phụ thuộc (giữ đồ thị DAG)</div><div class="lz-nsub">Nếu <code>booking</code> gọi <code>users</code> VÀ <code>users</code> lại gọi ngược <code>booking</code>, không bên nào tách độc lập được. Cắt vòng lặp bằng sự kiện nội bộ (in-process domain event như <code>BookingCreated</code>) hoặc tách tầng truy vấn tổng hợp riêng.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Khoá ranh giới tự động bằng CI (Fitness Function)</div><div class="lz-nsub">Lời hứa bằng miệng chết sạch vào tuần chạy deadline. Một script kiểm định ~100 dòng (hoặc <code>eslint-plugin-boundaries</code> / <code>dependency-cruiser</code> ở Node, <code>ArchUnit</code> / Spring Modulith ở Java) sẽ đánh đỏ mọi PR vượt rào.</div></div></div>
</div>

<p>Trên PostgreSQL, bạn còn có thể khoá quyền sở hữu dữ liệu <strong>ngay ở tầng phân quyền CSDL</strong> mà vẫn chạy trên duy nhất một máy chủ PostgreSQL — tốn 0 USD hạ tầng thêm! Mỗi module có một <code>SCHEMA</code> và tài khoản (role) riêng (<em>đoạn DDL PostgreSQL minh hoạ — không chạy trong bài vì môi trường soạn dùng SQLite; hành vi kiểm định quyền sở hữu bảng SQL tương đương chạy thật ở Demo 2 ngay dưới</em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL PostgreSQL minh hoạ: khoá quyền sở hữu dữ liệu theo module trên CÙNG MỘT máy PostgreSQL</span>
<span class="tok-comment">-- (Đoạn này không chạy trong bài — cần máy chủ PostgreSQL thật; Demo 2 kiểm tĩnh tương đương trên CI)</span>
CREATE SCHEMA users;
CREATE SCHEMA booking;
CREATE SCHEMA telemetry;

<span class="tok-comment">-- Phải thu hồi quyền trên public từ pseudo-role PUBLIC (thu hồi riêng từ mod_booking không có tác dụng!)</span>
REVOKE ALL ON SCHEMA public FROM PUBLIC;

CREATE ROLE mod_booking LOGIN PASSWORD &#39;...&#39;;
REVOKE ALL ON SCHEMA users, telemetry FROM PUBLIC, mod_booking;
GRANT USAGE ON SCHEMA booking TO mod_booking;

<span class="tok-comment">-- Cấp quyền cho các bảng và sequence đã có trong schema booking</span>
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA booking TO mod_booking;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA booking TO mod_booking;

<span class="tok-comment">-- Cấp quyền mặc định cho bảng &amp; sequence tạo mới trong tương lai (chạy bằng role chạy migration, hoặc thêm FOR ROLE db_migrator)</span>
ALTER DEFAULT PRIVILEGES IN SCHEMA booking
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO mod_booking;
ALTER DEFAULT PRIVILEGES IN SCHEMA booking
  GRANT USAGE, SELECT ON SEQUENCES TO mod_booking;

<span class="tok-comment">-- Lưu ý bắt buộc: KHÔNG đặt khoá ngoại (FK) xuyên schema (vd REFERENCES users.accounts(id)); chỉ lưu cột user_id trần!</span>
<span class="tok-comment">-- Nếu booking cố chạy: SELECT * FROM users.accounts -&gt; ERROR: permission denied for schema users!</span>
<span class="tok-comment">-- Sau này dời schema telemetry sang máy CSDL riêng thì ZERO câu SQL của booking bị vỡ.</span></code></pre>

<p>Giờ hãy chạy thật một <strong>Hàm kiểm định kiến trúc (Architectural Fitness Function)</strong> viết bằng Node thuần (<code>chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs</code>) trên hai kho mã mẫu đặt sẵn trong <code>chay/sysd-12-3-monolith-micro/</code>: (1) <code>mau-monolith-loi/modules</code> (cục bùn giả danh modular monolith) và (2) <code>mau-monolith-sach/modules</code> (modular monolith đúng chuẩn). Script quét mọi lệnh <code>import</code> tương đối (Luật <strong>B01</strong>), quét regex tên bảng SQL đứng sau <code>FROM / JOIN / INTO / UPDATE</code> theo dạng <code>&lt;module&gt;_*</code> hoặc <code>&lt;module&gt;.*</code> (Luật <strong>B02</strong>), và dựng đồ thị phụ thuộc chạy DFS bắt vòng lặp (Luật <strong>B03</strong>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs</span>
<span class="tok-comment">// Luật B01 (Chỉ gọi Public API) + Luật B02 (Regex quyền sở hữu bảng SQL: tiền tố hoặc schema.table) + Luật B03 (DAG)</span>
if (targetRel !== &#96;&#36;{targetModule}/public-api.mjs&#96;) {
  violations.push({
    rule: &#39;B01&#39;,
    file: relFile,
    detail: &#96;Module [&#36;{owner}] import thang noi bo [&#36;{targetRel}] (phai di qua &#36;{targetModule}/public-api.mjs)&#96;,
  });
}
const sqlTableRe = /&#92;b(?:FROM|JOIN|INTO|UPDATE)&#92;s+([a-z0-9_]+(?:&#92;.[a-z0-9_]+)?)/gi;
for (const m of src.matchAll(sqlTableRe)) {
  const table = m[1].toLowerCase();
  const tableOwner = KNOWN_MODULES.find((mod) =&gt; table.startsWith(&#96;&#36;{mod}_&#96;) || table.startsWith(&#96;&#36;{mod}.&#96;));
  if (tableOwner &amp;&amp; tableOwner !== owner) {
    violations.push({ rule: &#39;B02&#39;, file: relFile, detail: &#96;Module [&#36;{owner}] ... bang [&#36;{table}] ... [&#36;{tableOwner}]&#96; });
  }
}</code></pre>

<p>Kết quả chạy thật Demo 2 trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== KIEM DINH RANH GIOI: KHO MAU 1 — "Big Ball of Mud" gia danh Modular Monolith (mau-monolith-loi) ===
So tep da quet: 5 | Module: users, booking, telemetry
Do thi phu thuoc: users -&gt; booking, booking -&gt; users
[FAIL B01] booking/booking.service.mjs: Module [booking] import thang noi bo [users/internal/user.repo.mjs] (phai di qua users/public-api.mjs)
[FAIL B02] booking/booking.service.mjs: Module [booking] truy van xuyen ranh gioi vao bang [users_accounts] thuoc so huu cua module [users]
[FAIL B02] booking/booking.service.mjs: Module [booking] truy van xuyen ranh gioi vao bang [telemetry_readings] thuoc so huu cua module [telemetry]
[FAIL B03] (module-graph): Phat hien vong lap phu thuoc giua cac module: booking -&gt; users -&gt; booking
=&gt; BI CHAN O CI (4 vi pham). Neu tach Microservice ngay luc nay se tao "Distributed Monolith"!

=== KIEM DINH RANH GIOI: KHO MAU 2 — Modular Monolith chuan ranh gioi (mau-monolith-sach) ===
So tep da quet: 5 | Module: users, booking, telemetry
Do thi phu thuoc: booking -&gt; users
[ALL PASS] 0 vi pham (qua ca B01 Public API, B02 Quyen so huu bang SQL, B03 Khong vong lap).
=&gt; SAN SANG TACH MODULE [telemetry] SANG DICH VU RIENG MA KHONG BI "DISTRIBUTED MONOLITH"!

Tong ket so sanh: mau-monolith-loi = 4 vi pham (CI se tra exit 1) | mau-monolith-sach = 0 vi pham (CI tra exit 0)</div>

<p>Nhìn kỹ đồ thị phụ thuộc của Kho mẫu 2 (<code>mau-monolith-sach</code>): <code>booking -&gt; users</code> chỉ có một mũi tên một chiều qua <code>users/public-api.mjs</code>, còn <code>telemetry</code> có <strong>không một</strong> câu SQL JOIN hay import chéo nào! Khi EduHive chạm giả định kịch bản <code>ADR-0004</code> (3.000 IoT events/s cần cách ly tải đột biến và retention), nhấc <code>telemetry</code> khỏi <code>mau-monolith-sach</code> chỉ mất vài ngày. Còn cố tách <code>telemetry</code> khỏi <code>mau-monolith-loi</code> sẽ làm gãy ngay <code>booking.service.mjs</code> vì nó đang lén JOIN vào <code>telemetry_readings</code>.</p>

<div class="callout warn"><p><strong>Giới hạn trung thực của kiểm định regex như Luật <code>B02</code>:</strong> Luật <code>B02</code> trong Demo 2 là bộ quét <strong>regex</strong> nhẹ trên chuỗi SQL trần — nó chỉ bắt đúng khi đội tuân theo quy ước tiền tố bảng (<code>users_accounts</code>) hoặc ghi rõ <code>schema.table</code> (<code>users.accounts</code>). Các lời gọi qua <strong>ORM</strong> (<code>prisma.user.findMany(...)</code>), <strong>query builder</strong> (<code>knex(&#39;accounts&#39;)</code>), nối chuỗi SQL động, hay tên bảng không ghi schema trên <code>search_path</code> chung đều lọt qua regex! Ở môi trường thật, hãy ghép đủ ba lớp: (1) công cụ kiểm import theo AST (<code>dependency-cruiser</code> / <code>eslint-plugin-boundaries</code> ở Node, <code>ArchUnit</code> / Spring Modulith ở Java) để <code>booking</code> không thể import entity/repository ORM của <code>users</code>, (2) luật SQL phủ cả <code>tiền_tố_*</code> lẫn <code>schema.table</code>, và (3) phân quyền schema/role PostgreSQL phía trên làm chốt chặn cứng lúc chạy thật.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tách dịch vụ theo &ldquo;động từ CRUD&rdquo; thay vì theo tính gắn kết dữ liệu.</strong> Người mới hay tách một luồng nghiệp vụ thành <code>RoomService</code>, <code>ReservationService</code>, <code>SlotLockService</code> và <code>UserValidationService</code> — bốn dịch vụ nhỏ xíu mà mỗi lần đặt phòng đều phải sửa cả bốn! Vì những bảng đó phải nhất quán chặt trong cùng một giao dịch chống đặt trùng (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">Bài 9.2</a>), tách chúng ra chỉ tự chuốc lấy Saga phân tán đắt đỏ (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>) và nhân bốn điểm hỏng. <strong>Quy tắc bỏ túi:</strong> Những dữ liệu phải nhất quán chặt trong cùng một giao dịch ACID hãy để <em>chung</em> một module/dịch vụ; chỉ cắt dọc theo đường ranh nơi độ trễ nhất quán cuối cùng 1–5 giây là chấp nhận được — như tách luồng cảm biến IoT khỏi luồng đặt phòng ACID của EduHive.</p></div>

<h3>4. Strangler Fig: rút một mảnh ra an toàn mà không làm &ldquo;Đập đi xây lại&rdquo; (Big Bang Rewrite)</h3>
<p>Giả sử Modular Monolith của bạn thật sự chạm Ngưỡng đổi ý — như giả định kịch bản <code>ADR-0004</code> của EduHive (vượt 500 tiến tới 3.000 IoT events/s sau khi đã thử batch/partition, lúc cần cách ly tải đột biến, retention và nhịp deploy riêng cho <code>telemetry</code> — xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>). Làm sao rút riêng <code>telemetry</code> sang dịch vụ và CSDL riêng <strong>mà không phải</strong> đóng băng tính năng suốt 6 tháng?</p>
<p>Trước hết, hiểu vì sao kiểu <strong>Big Bang Rewrite</strong> (đóng băng bản cũ, ngồi xây mới nguyên bộ &ldquo;v2 microservices&rdquo; cả năm trời rồi một đêm đẹp trời bật công tắc đổi toàn bộ) rất hay sụp đổ: nghiệp vụ ngoài đời vẫn đổi liên tục trong lúc bạn viết lại, hàng chục trường hợp biên nằm ẩn trong mã cũ bị sót, và tới đêm chuyển hệ thống bạn dính liền lúc 30 lỗi mà không còn đường quay lui sạch.</p>
<p>Năm 2004, Martin Fowler đặt tên cho con đường an toàn hơn là mẫu <strong>Strangler Fig</strong> (cây đa bóp cổ — lấy cảm hứng từ loài dây leo ở Úc bám dần quanh cây chủ cho tới khi tự đứng vững được). Liên tưởng đời thường: muốn thay một cây cầu gỗ cũ mà không được cấm xe qua quốc lộ, bạn dựng một làn cầu thép mới chạy song song phía sau cùng một trạm thu phí, cho xe thử nghiệm gắn cảm biến chạy trên làn thép trong khi xe dân vẫn đi cầu gỗ, sau đó phân luồng dần 25% &rarr; 50% &rarr; 100% sang cầu thép với thanh chắn sẵn sàng bẻ lái lại trong vài giây nếu có rung lắc, và chỉ tháo bỏ cầu gỗ khi nó không còn chiếc xe nào đi qua.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1 · Mặt tiền</span><span class="lz-t">Khoá hợp đồng ngoài sau một lớp định tuyến</span><span class="lz-d">Đặt một lớp định tuyến mỏng (nginx, API gateway hoặc Strangler Facade trong app) trước <code>/api/v1/telemetry/*</code>. Client không bao giờ phải đổi URL. Ban đầu 100% lưu lượng đi vào Monolith.</span></div>
<div class="lz-step"><span class="lz-k">Pha 2 · Shadow Parity</span><span class="lz-t">Chạy ngầm bất đồng bộ &amp; đối chiếu ngoài luồng</span><span class="lz-d">Monolith trả lời client ngay lập tức (0% rủi ro trễ/lỗi). Mặt tiền bắn bản sao <strong>bất đồng bộ (fire-and-forget)</strong> có timeout và <code>catch</code> (vd lệnh <code>mirror</code> của nginx) sang dịch vụ mới rồi so sánh ngoài luồng trả lời. Hễ lệch là chặn chuyển luồng!</span></div>
<div class="lz-step"><span class="lz-k">Pha 3 · Canary + Kill-Switch</span><span class="lz-t">Chuyển luồng dần kèm công tắc quay lui tức thì</span><span class="lz-d">Băm cố định theo <code>roomId</code> để tăng dần 10% &rarr; 25% &rarr; 50% &rarr; 100% sang dịch vụ mới. Nếu dịch vụ mới bắn 5xx hoặc timeout, Kill-Switch bẻ lái về Monolith ngay lập tức — rồi đối soát dữ liệu ghi lệch bằng khoá idempotency trước Pha 4.</span></div>
<div class="lz-step"><span class="lz-k">Pha 4 · Cắt đường cũ</span><span class="lz-t">Ngắt ghi cũ rồi mới dọn mã lỗi thời</span><span class="lz-d">Khi 100% đã chạy êm trên dịch vụ mới (và dữ liệu lịch sử đã backfill xong — xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>), bỏ đường ghi telemetry cũ trong Monolith. Luồng đặt phòng ACID vẫn yên vị trong Monolith.</span></div>
</div>

<p>Hãy xem tận mắt cả bốn pha Strangler Fig chạy thật trên <strong>hai tệp CSDL SQLite tách biệt vật lý</strong> trong <code>chay/sysd-12-3-monolith-micro/03-mo-phong-strangler-fig-sqlite.mjs</code>: <code>eduhive-monolith.sqlite</code> (chứa <code>booking_slots</code> + bảng cũ <code>telemetry_readings</code>) và <code>telemetry-service.sqlite</code> (chứa bảng riêng <code>sensor_events</code> — không dùng chung bất kỳ bảng nào!). Hãy chú ý <strong>Pha 2A</strong> khi ta cố tình cài một lỗi ranh giới rất hay gặp ở đời thật (viết nhầm <code>tempC &gt; 40.0</code> thay vì <code>tempC &gt;= 40.0</code>) trong bản <code>v2.0-buggy</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/sysd-12-3-monolith-micro/03-mo-phong-strangler-fig-sqlite.mjs</span>
<span class="tok-comment">// Lớp mặt tiền Strangler Fig: Shadow bất đồng bộ (timeout + catch) + Băm Canary + Kill-Switch</span>
if (config.mode === &#39;shadow&#39;) {
  <span class="tok-comment">// 1. Trả ngay phản hồi của Monolith cho client — không bao giờ để dịch vụ mới làm chậm hay lỗi user!</span>
  const legacyRes = handleMonolithIngest(ev);
  <span class="tok-comment">// 2. Chạy shadow bất đồng bộ (fire-and-forget) kèm timeout + catch; so sánh ngoài luồng (nginx dùng &#96;mirror&#96;)</span>
  const shadowTask = withTimeout(
    Promise.resolve().then(() =&gt; handleNewServiceIngest(ev, { version: config.svcVersion, forceOutage: Boolean(config.shadowOutage) })),
    config.shadowTimeoutMs ?? SHADOW_TIMEOUT_MS
  )
    .then((shadowRes) =&gt; config.onShadowResult?.({ eventId: ev.eventId, tempC: ev.tempC, match: legacyRes.overheat === shadowRes.overheat, error: null }))
    .catch((err) =&gt; config.onShadowResult?.({ eventId: ev.eventId, tempC: ev.tempC, match: false, error: err.message }));
  pendingShadowTasks.push(shadowTask);
  return { response: legacyRes, fellBack: false };
}
if (config.mode === &#39;canary&#39;) {
  const useNew = hashBucket(ev.roomId) &lt; config.canaryPct;
  if (!useNew) return { response: handleMonolithIngest(ev), fellBack: false };
  try {
    return { response: handleNewServiceIngest(ev, { version: config.svcVersion, forceOutage: config.forceOutage }), fellBack: false };
  } catch {
    <span class="tok-comment">// Kill-switch: quay về Monolith (dữ liệu chia 2 CSDL -&gt; cần đối soát bằng event_id trước Pha 4!)</span>
    return { response: handleMonolithIngest(ev), fellBack: true };
  }
}</code></pre>

<p>Kết quả chạy thật Demo 3 trên máy soạn (macOS arm64, Node v26.8.1 — tự tạo 2 tệp SQLite tạm và tự dọn trong <code>finally</code>; lưu ý để giữ output gọn, Demo 3 chạy một mốc canary đại diện <code>CANARY_PCT=25%</code> rồi chuyển sang Pha 4, bỏ qua các bước tăng dần <code>50%</code> và <code>100%</code> mà ngoài production bạn vẫn phải theo dõi đầy đủ):</p>
<div class="out">=== MO PHONG STRANGLER FIG TREN 2 CSDL SQLITE TACH BIET VAT LY ===
Tham so: CANARY_PCT=25% (1 moc canary dai dien; demo bo qua cac buoc tang dan khac) | SHADOW_TIMEOUT_MS=50ms | SIMULATE_NEW_SVC_OUTAGE=false

[PHA 1 - LEGACY 100%] 20 su kien -&gt; 100% vao monolithDb.telemetry_readings | telemetryServiceDb = 0 dong.
[PHA 2A - SHADOW ASYNC v2.0-buggy] Khop = 14/20 (70.00%) | Lech = 6 (vd: P2A-004(40C), P2A-007(40C))
  =&gt; CHAN CHUYEN LUONG! Client da nhan ngay phan hoi Monolith (khong doi shadow), KHONG ai bi anh huong boi bug &gt; 40.0C.
[PHA 2B - SHADOW ASYNC v2.1-fixed] Khop = 20/20 (100.00%) | Lech = 0 =&gt; MO CONG CANARY!
[PHA 3 - CANARY 25%] 40 su kien -&gt; Dich vu moi xu ly: 10 | Monolith xu ly: 30 | Kill-Switch quay ve Monolith: 0 | Loi 5xx tra client: 0
[PHA 4 - CAT DUONG CU] 40 su kien moi -&gt; Monolith nhan them 0 dong (DA NGAT HOAN TOAN!) | 100% ghi sang telemetryServiceDb.

=== KIEM CHUNG 2 TEP SQLITE TACH BIET (KHONG DUNG CHUNG DB) ===
- monolithDb.booking_slots        : 5 dong (giu nguyen ACID trong Monolith)
- monolithDb.telemetry_readings   : 90 dong (chi chua du lieu truoc khi ngat)
- telemetryServiceDb.sensor_events: 90 dong (CSDL rieng cua dich vu moi; v2.1 overheat = 35)
- Client phai doi URL endpoint?   : KHONG (lop mat tien Strangler Fig giu nguyen hop dong)</div>

<p>Ba điểm kỹ thuật quan trọng thấy rõ từ lần chạy trên:</p>
<ol>
  <li><strong>Shadow Parity chuẩn &ldquo;0% rủi ro&rdquo;:</strong> Nếu gọi dịch vụ mới <em>đồng bộ</em> trong luồng trả lời shadow, chỉ cần dịch vụ mới chậm hoặc ném lỗi là người dùng thật lãnh đủ! Khi chạy shadow <strong>bất đồng bộ (fire-and-forget) có timeout và <code>catch</code></strong> (ngoài đời <code>nginx</code> có sẵn chỉ thị <code>mirror</code> ở Mục 7) rồi đối chiếu ngoài luồng, Pha 2A tóm gọn <code>6/20</code> lượt lệch ngay tại mốc biên <code>40.0 C</code> của <code>v2.0-buggy</code> mà không làm trễ hay lỗi một người dùng nào.</li>
  <li><strong>Cắt sạch ranh giới dữ liệu (và hệ quả dữ liệu khi Kill-Switch bật!):</strong> Ở lần chạy sạch, Pha 4 dừng hoàn toàn ghi cũ (<code>+0</code> dòng vào <code>monolithDb</code>) trong khi <code>booking_slots</code> vẫn yên vị trong ACID Monolith. <strong>Lưu ý sống còn ở Pha 3 Kill-Switch:</strong> khi Kill-Switch chuyển các request lỗi quay lại ghi vào Monolith (như bạn sẽ thử ở Thực hành bước 3 với <code>SIMULATE_NEW_SVC_OUTAGE=1</code>), người dùng không gặp 5xx — <em>nhưng dữ liệu cảm biến lúc đó bị chia ở hai CSDL</em> (<code>monolithDb</code> giữ các dòng fallback, còn <code>telemetryServiceDb</code> giữ các dòng canary chạy trước đó). Vì vậy BẮT BUỘC phải có <strong>khoá idempotency</strong> (<code>event_id</code> làm khoá chính kèm <code>INSERT OR IGNORE</code> / <code>ON CONFLICT DO NOTHING</code>) và chạy <strong>đối soát + backfill</strong> hai CSDL trước khi cắt hẳn ở Pha 4 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</li>
  <li><strong>Không làm vỡ client:</strong> Cảm biến IoT lẫn dashboard web không phải đổi một ký tự URL nào — toàn bộ việc chuyển mạch nằm gọn sau mặt tiền Strangler Fig. (Nhớ rằng Demo 3 chỉ chạy một mốc canary đại diện <code>25%</code> và bỏ qua các bước trung gian <code>50%</code>/<code>100%</code> để ngắn gọn.)</li>
</ol>

<h3>5. Phần lớn đội nhỏ nên giữ monolith — Định luật Conway và bảng kiểm trung thực khi nào mới tách</h3>
<p>Năm 1968, nhà khoa học máy tính Melvin Conway phát biểu quy luật ngày nay gọi là <strong>Định luật Conway (Conway&#39;s Law)</strong>: <em>&ldquo;Các tổ chức thiết kế hệ thống sẽ luôn bị ràng buộc tạo ra những kiến trúc sao chép đúng cấu trúc giao tiếp của chính tổ chức đó.&rdquo;</em></p>
<p>Đọc lại câu đó một lần nữa — vì nó giải mã toàn bộ cuộc tranh luận microservices trong đúng một dòng. <strong>Microservices về bản chất là công cụ mở rộng TỔ CHỨC (con người), không phải công cụ làm sạch code.</strong></p>
<ul>
  <li>Khi Netflix, Uber hay một sàn thương mại điện tử 300 kỹ sư tách microservices, lý do là 40 nhóm không thể cùng merge 500 PR mỗi ngày vào một chuyến tàu deploy duy nhất mà không giẫm chân nhau. Họ đồng thời có nguyên đội SRE / Platform riêng chuyên nuôi Kubernetes, service mesh, tracing phân tán và canary tự động.</li>
  <li>Khi một <strong>đội 1 đến 8 kỹ sư</strong> (đồ án nhóm, startup mới mở, một team dự án outsourcing, hay chính <code>cuongthai.com</code>) tách thành 6 microservices, Định luật Conway phản đòn ngược lại: <strong>vẫn đúng 3 người đó phải gánh cả 6 dịch vụ</strong>. Làm một tính năng vẫn phải một tay sửa 3 kho mã, chờ 3 pipeline CI, nâng 2 phiên bản hợp đồng và soi 3 luồng log — gánh trọn bộ gánh nặng của tập đoàn lớn mà không có nhân sự vận hành đi kèm!</li>
</ul>

<p>Các ca thật nổi tiếng trong ngành cho thấy việc <em>gộp ngược</em> microservices tách quá tay về monolith là một quyết định kỹ thuật bản lĩnh, không hề &ldquo;đi lùi&rdquo;:</p>
<ul>
  <li><strong>Segment (2018) — <em>&ldquo;Goodbye Microservices&rdquo;</em> (Alexandra Noonan):</strong> Ban đầu Segment tách mỗi đích tích hợp (destination) sang một microservice và kho mã riêng để tránh một đối tác chậm làm nghẽn hàng đợi chung. Khi số lượng dịch vụ tăng mạnh, thư viện dùng chung bị lệch phiên bản khắp nơi, số kho mã phình to và đội ngũ nhỏ bị kẹt trong công việc vận hành lặp lại. Họ quyết định gộp ngược lại thành một dịch vụ monolith cấu trúc chặt trong monorepo (kèm cơ chế hàng đợi định tuyến mới và hệ thống phát lại lưu lượng offline), qua đó lấy lại tốc độ phát triển lẫn độ ổn định.</li>
  <li><strong>Amazon Prime Video (2023) — <em>&ldquo;Scaling up the Prime Video audio/video monitoring service&rdquo;</em> (Marcin Kolny, Prime Video Tech):</strong> Nhóm kiểm định chất lượng luồng video (VQA) của Prime Video ban đầu dựng pipeline giám sát theo kiểu phân tán serverless (AWS Step Functions, AWS Lambda và dùng Amazon S3 trung chuyển khung hình/âm thanh giữa các bước). Khi tải thật tăng lên, chi phí điều phối và việc ghi/đọc truyền khung hình liên tục qua S3 trở thành nút thắt mở rộng cứng lẫn nguồn đội chi phí lớn. Việc gộp các thành phần liên kết chặt đó về một tiến trình monolith duy nhất (truyền dữ liệu ngay trong RAM thay vì qua S3) đã gỡ sạch nút thắt truyền mạng, đơn giản hoá điều phối và giảm chi phí hạ tầng rất đáng kể.</li>
</ul>
<p>Tương tự, lộ trình <code>ADR-0003</code> &rarr; <code>ADR-0004</code> của EduHive vẫn giữ Users, Bookings và Billing trong một Modular Monolith ngay cả khi phục vụ 50 trường (~2,1 booking/giây lúc đỉnh) và chỉ tách chọn lọc <em>duy nhất</em> luồng thu nhận AIoT (giả định 3.000 sự kiện/giây) sau khi batch/partition một mình không còn đủ để cách ly tải đột biến, retention và nhịp deploy.</p>

<p>Vậy khi nào việc tách <strong>THẬT SỰ</strong> đáng tiền? Hãy tách bạch <strong>4 ngưỡng đo được để xét tách</strong> với <strong>1 điều kiện tiên quyết về nền tảng</strong> bên dưới — thống nhất hoàn toàn với Demo 1 Phần C:</p>
<ul>
  <li><strong>Chưa chạm ngưỡng nào (0 ngưỡng)</strong> &rarr; Giữ <strong>Modular Monolith</strong>.</li>
  <li><strong>Chạm đúng 1 ngưỡng có số đo</strong> &rarr; Chọn <strong>Tách chọn lọc</strong> (chỉ tách riêng đúng 1 luồng nóng/worker đó, giữ nguyên lõi Modular Monolith — như EduHive Giai đoạn 2 chạm Ngưỡng 2).</li>
  <li><strong>Chạm &ge; 2 ngưỡng có số đo CỘNG Điều kiện tiên quyết về nền tảng</strong> &rarr; Mới tiến lên <strong>Microservices đầy đủ</strong>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngưỡng 1 · Tổ chức</span><span class="lz-t">&ge; 3 nhóm độc lập va chạm deploy hằng ngày</span><span class="lz-d">Nhiều squad tự chủ liên tục chặn chuyến tàu phát hành hoặc làm gãy CI của nhau dù đã giữ ranh giới module chặt.</span></div>
<div class="lz-step"><span class="lz-k">Ngưỡng 2 · Phần cứng / Vòng đời</span><span class="lz-t">Hồ sơ tài nguyên, tải đột biến hoặc lưu trữ khác hẳn</span><span class="lz-d">Một mảng cần máy GPU (transcode FFmpeg / suy luận AI) hoặc có đặc thù chuỗi thời gian đột biến/retention riêng (như giả định 3.000 IoT events/s của EduHive sau khi đã thử batch/partition) cần cách ly khỏi bảng ACID lõi.</span></div>
<div class="lz-step"><span class="lz-k">Ngưỡng 3 · Cách ly</span><span class="lz-t">Yêu cầu cô lập sự cố hoặc pháp lý cứng</span><span class="lz-d">Két thanh toán chuẩn PCI-DSS, bộ xử lý tệp/mã không tin cậy của người dùng, hoặc quy định lưu trữ dữ liệu theo vùng bắt buộc cách ly mạng và CSDL.</span></div>
<div class="lz-step"><span class="lz-k">Ngưỡng 4 · Nhịp đổi</span><span class="lz-t">Tốc độ deploy &amp; mức rủi ro chênh 10 lần</span><span class="lz-d">Bộ gợi ý/xếp hạng đổi 10 lần/ngày không nên ép phải deploy lại sổ cái bút toán kép (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>) vốn cần sự ổn định tuyệt đối.</span></div>
<div class="lz-step"><span class="lz-k">Điều kiện tiên quyết · Nền tảng</span><span class="lz-t">Tầng vận hành tối thiểu bắt buộc trước khi lên full microservices</span><span class="lz-d">Không phải lý do để tách, mà là điều kiện tiên quyết: đã có CI/CD tự động, log tập trung + trace ID, cảnh báo SLO theo từng dịch vụ và timeout/retry có jitter — thiếu tầng này thì tách ra chỉ nhân rộng sự cố!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — &ldquo;Kiến trúc để làm đẹp CV&rdquo; (Resume-Driven Development).</strong> Nhiều sinh viên nghĩ nhà tuyển dụng sẽ ấn tượng nếu đồ án 3 người chạy 7 microservices + Kafka + Kubernetes trên một máy ảo nhỏ. Người phỏng vấn cấp senior nhìn ngược lại ngay lập tức: họ sẽ hỏi <em>&ldquo;QPS thật của bạn là bao nhiêu? Dịch vụ B thành công mà Dịch vụ C timeout bạn xử lý sao? Trace ID xuyên dịch vụ bạn nối bằng gì? Vì sao trả 280 USD/tháng cho 2 request/giây?&rdquo;</em> Một bản <strong>Modular Monolith</strong> sạch ranh giới, có ADR ghi rõ Ngưỡng đổi ý (và chỉ tách đúng 1 worker chỗ tải đo được) ghi điểm cao hơn rất nhiều so với microservices phong trào.</p></div>

<h3>6. Góc kẻ xấu &amp; điểm hỏng phân tán, cộng 5 tình huống &ldquo;Nếu… thì sao?&rdquo;</h3>
<p>Biến một lời gọi hàm trong RAM thành một lời gọi qua mạng không chỉ thêm độ trễ — nó mở ra cả một lớp sự cố và bề mặt tấn công hoàn toàn mới mà monolith không hề có:</p>
<ul>
  <li><strong>Bài học sự cố thật — Mạng phân tán hỏng theo những cách rất khó lường (Sự cố toàn cầu của Slack ngày 04/01/2021):</strong> Theo bài hậu kiểm chính thức của Slack Engineering (<em>&ldquo;Slack&#39;s Outage on January 4th 2021&rdquo;</em>, Laura Nolan, tháng 2/2021), ngày làm việc đầu tiên sau kỳ nghỉ lễ, lượng lớn client kết nối với cache nguội làm quá tải các AWS Transit Gateway nối các VPC, gây mất gói và độ trễ mạng cao. Vì các worker bị kẹt chờ mạng thay vì đốt CPU, cơ chế autoscaling dựa trên CPU hiểu nhầm là &ldquo;nhàn rỗi&rdquo; rồi <em>tự co cụm bớt máy</em>; cùng lúc dịch vụ cấp phát nội bộ (<code>provision-service</code>) chạy qua mạng lỗi chạm trần open-file limits và timeout cho tới khi AWS tăng thủ công dung lượng gateway. <strong>Bài học:</strong> Một lời gọi hàm trong cùng tiến trình không bao giờ mất gói, nghẽn gateway hay dính bão retry (xem thêm phân tích <em>&ldquo;Timeouts, retries, and backoff with jitter&rdquo;</em> của Marc Brooker trên Amazon Builders&#39; Library, 2019). Mỗi ranh giới mạng bạn thêm vào đều bắt buộc phải có timeout chặt, retry giới hạn kèm jitter và cơ chế xả tải.</li>
  <li><strong>Góc kẻ xấu 1 — Vượt rào tin cậy nội bộ (East-West trust bypass):</strong> Trong monolith, middleware xác thực Express/Spring chạy một lần ở cửa trước khi vào hàm nội bộ. Khi tách microservices, nhiều đội để trống xác thực các dịch vụ HTTP nội bộ vì nghĩ &ldquo;nằm trong mạng Docker/VPC riêng là an toàn&rdquo;. Chỉ cần kẻ xấu khai thác được một lỗi SSRF (Server-Side Request Forgery — ép máy chủ gọi URL nội bộ) hoặc chiếm được một container ít quyền (như bộ tạo ảnh thumbnail), hắn gọi thẳng <code>http://billing-service:8080/internal/refund</code>! <strong>Cách phòng:</strong> Xác thực mọi lời gọi dịch vụ-tới-dịch vụ bằng <strong>mTLS</strong> (<em>mutual TLS</em> — TLS hai chiều nơi cả dịch vụ gọi lẫn dịch vụ nhận đều phải trình chứng chỉ số chứng minh danh tính, không chỉ một chiều máy chủ) hoặc service token ký số ngắn hạn theo phạm vi hẹp, và khoá luật mạng (network policy) để chỉ đúng nguồn hợp lệ mới chạm được dịch vụ nhạy cảm.</li>
  <li><strong>Góc kẻ xấu 2 — Rò rỉ cấu hình &amp; secret tràn lan trên N kho mã:</strong> Một lỗi rất hay gặp là chạy test/dev bằng khoá lưu trữ và email của production. Nhân bề mặt tệp <code>.env</code> lên 6 dịch vụ và 6 pipeline CI, xác suất để lọt chuỗi kết nối CSDL thật, quên bật hộp cát test, hoặc bỏ sót một base image cũ có lỗ hổng ở Dịch vụ số 5 tăng vọt. <strong>Cách phòng:</strong> Quản lý secret tập trung, bật hộp cát tự động ngoài production, và giữ số lượng khối deploy nhỏ nhất có thể cho tới khi đủ người vận hành nền tảng.</li>
  <li><strong>Góc kẻ xấu 3 — Lộ tác dụng phụ khi bật Shadow Traffic trong Strangler Fig:</strong> Một đội bật Pha 2 Shadow Traffic cho API <em>thanh toán</em> hoặc <em>gửi email</em> mà quên chặn tác dụng phụ bên ngoài — thế là mọi request chạy ngầm trừ tiền thẻ khách hai lần hoặc gửi đúp email! <strong>Cách phòng:</strong> Nhánh shadow ở đường ghi BẮT BUỘC phải tắt hoặc hộp cát toàn bộ tác dụng phụ ngoài (thanh toán, email, SMS, webhook) và chỉ ghi vào kho dữ liệu tách riêng của dịch vụ mới.</li>
</ul>

<p>Tự kiểm tra phán đoán của bạn qua năm câu hỏi <strong>&ldquo;Nếu… thì sao?&rdquo;</strong> hay gặp khi đi làm:</p>
<ol>
  <li><strong>Nếu bộ build và test CI của monolith chậm dần lên 25 phút khi mã nguồn phình to thì sao?</strong> Đó là bài toán <em>công cụ build</em>, chưa phải bằng chứng cần microservices! Trước khi tách tường mạng, hãy sửa công cụ: chỉ chạy test các module bị ảnh hưởng (dựa trên đồ thị module sạch từ Demo 2), chia song song worker test và cache lớp build (hoặc dời build Docker sang máy khoẻ như <code>ADR-0001</code> của <code>cuongthai.com</code>).</li>
  <li><strong>Nếu một endpoint trong monolith bị rò RAM hoặc ngốn CPU (như xử lý PDF/video nặng) làm sập cả tiến trình Express thì sao?</strong> Bạn KHÔNG cần tách toàn bộ thành microservices! Chỉ cần tách <em>riêng</em> việc nặng đó ra hàng đợi worker chạy nền (xem <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-11-2-xu-ly">Bài 11.2</a>) đặt trong container có giới hạn RAM riêng — phần còn lại vẫn là Modular Monolith gọn nhẹ.</li>
  <li><strong>Nếu màn hình Admin cần báo cáo gộp dữ liệu của cả 3 module (Đơn đặt phòng + Tên người dùng + Nhiệt độ phòng) thì sao?</strong> Tuyệt đối không phá Luật <code>B02</code> bằng cách nhảy vào <code>booking.service.mjs</code> viết SQL JOIN xuyên bảng! Thay vào đó, với trang admin ít lượt xem hãy gọi ghép qua <code>public-api</code> của từng module ở tầng <strong>BFF</strong> (<em>Backend for Frontend</em> — tầng trung gian mỏng dựng riêng cho một giao diện cụ thể như trang Admin hay app di động để gọi ghép API các module rồi đóng gói JSON trả về); với báo cáo nặng hãy dựng <strong>bảng đọc chiếu (read projection / materialized view)</strong> — một bảng chỉ đọc dựng sẵn và cập nhật dần từ sự kiện miền — giữ nguyên 100% quyền sở hữu dữ liệu ghi.</li>
  <li><strong>Nếu trong Strangler Fig Pha 3 (Canary 25%), cảm biến vừa ghi sự kiện vào dịch vụ Telemetry mới xong lại gọi đọc tóm tắt vào Monolith thì sao?</strong> Bắt bài cực chuẩn — đó là lỗi <strong>đọc chệch hai nửa (split-brain read)</strong>! Hãy để ý Demo 3 băm định tuyến theo <strong><code>roomId</code></strong> (không chia ngẫu nhiên theo từng request): mọi lượt ghi và đọc của cùng một phòng luôn rơi về <em>cùng một phía</em> trong suốt Canary; và trước khi chuyển đọc cho phòng có dữ liệu cũ, ta chạy dual-write + backfill đối soát (học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</li>
  <li><strong>Nếu khi đi thực tập bạn nhận bàn giao sẵn một Distributed Monolith (5 dịch vụ tí hon dùng chung 1 MySQL, sửa đâu cũng vỡ dây chuyền) thì sao?</strong> Đừng đẻ thêm Dịch vụ số 6! Bước 1: lập bản đồ toàn bộ truy vấn chéo bảng giữa các dịch vụ; Bước 2: <em>gộp ngược</em> những dịch vụ &ldquo;CRUD nói chuyện quá nhiều&rdquo; về lại thành một Modular Monolith (đúng — gộp lại dịch vụ tách lố là quyết định rất bản lĩnh của kỹ sư senior!); Bước 3: khoá quyền sở hữu schema/API chặt rồi sau này mới tính chuyện tách lại.</li>
</ol>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Trong các đội kỹ thuật thực chiến — từ sản phẩm làm một mình, startup cho tới đội dự án lớn ở công ty outsourcing — việc giữ Modular Monolith sạch (và chỉ tách chọn lọc khi tới lúc) dựa trên ba thói quen cụ thể:</p>
<ul>
  <li><strong>Ép ranh giới tự động ngay trên CI:</strong> Mọi PR đều chạy chốt kiểm ranh giới nhanh (ở Node/TS: <code>dependency-cruiser</code>, <code>eslint-plugin-boundaries</code> hoặc script gọn như Demo 2; ở Java/Spring Boot: <code>ArchUnit</code> hoặc <code>Spring Modulith</code>) ở chế độ Required status check. Kết hợp <code>CODEOWNERS</code> theo từng module (vd <code>/src/modules/booking/ @squad-booking</code>), một đội 15 người vẫn làm việc cực êm trong một monolith mà không thành mì Ý. Dưới đây là cấu hình GitHub Actions minh hoạ gọi thẳng Demo 2 (<em>không chạy trực tiếp ở đây vì môi trường soạn không có GitHub runner; lệnh kiểm định tương đương chạy thật ở Demo 2 phía trên</em>):</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># Minh hoạ .github/workflows/module-boundaries.yml (không chạy ở đây; gọi trực tiếp validator Demo 2)</span>
name: Modular Monolith Boundaries
on:
  pull_request:
jobs:
  boundary-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Enforce B01 Public API, B02 SQL Ownership &amp; B03 Acyclic Graph
        run: node chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs src/modules

<span class="tok-comment"># Minh hoạ .github/CODEOWNERS bên trong một Modular Monolith</span>
<span class="tok-comment"># /src/modules/users/      @squad-identity</span>
<span class="tok-comment"># /src/modules/booking/    @squad-booking</span>
<span class="tok-comment"># /src/modules/telemetry/  @squad-iot</span></code></pre>

<ul>
  <li><strong>Đặt mặt tiền Strangler Fig ngay ở lớp biên / Reverse Proxy (nginx / API Gateway):</strong> Khi một module đủ điều kiện ra ở riêng, đội vận hành đặt luật Strangler Fig ngay trên <code>nginx</code> hoặc API Gateway để Monolith và dịch vụ mới đứng chung một tên miền mà app web/mobile không hay biết. Dưới đây là cấu hình nginx minh hoạ đầy đủ cả <strong>Pha 2 Shadow</strong> (<code>mirror</code>), <strong>Pha 3 Canary</strong> (<code>split_clients</code> băm theo header <code>X-Room-Id</code>) và <strong>Kill-Switch quay lui</strong> (<code>backup</code> + <code>proxy_next_upstream</code>) (<em>không chạy ở đây vì môi trường soạn không bật nginx; logic tương đương chạy thật ở Demo 3 phía trên</em>):</li>
</ul>

<pre><code class="language-text"><span class="tok-comment"># Cấu hình nginx Strangler Fig minh hoạ: Shadow (mirror) + Canary (split_clients) + Kill-Switch (backup)</span>
<span class="tok-comment"># (Không chạy ở đây; hành vi tương đương đã chạy kiểm chứng ở Demo 3)</span>
upstream eduhive_monolith      { server 127.0.0.1:4000; }
upstream eduhive_telemetry_svc { server 127.0.0.1:4100; }

<span class="tok-comment"># Nhóm Canary Pha 3: dịch vụ mới làm chính; Monolith đứng làm backup tự động (Kill-Switch)</span>
upstream eduhive_telemetry_canary {
  server 127.0.0.1:4100 max_fails=2 fail_timeout=10s;
  server 127.0.0.1:4000 backup;
}

<span class="tok-comment"># Băm cố định 25% theo header roomId (cùng một phòng luôn đi về cùng một phía)</span>
split_clients &quot;$http_x_room_id&quot; $telemetry_pool {
  25% eduhive_telemetry_canary;
  *   eduhive_monolith;
}

server {
  <span class="tok-comment"># Pha 2 (Chế độ Shadow): Monolith trả lời ngay; nginx nhân bản bất đồng bộ sang dịch vụ mới</span>
  location = /internal-shadow {
    internal;
    proxy_pass http://eduhive_telemetry_svc$request_uri;
    proxy_connect_timeout 50ms;
    proxy_read_timeout 100ms;
  }

  <span class="tok-comment"># Pha 3 (Canary 25% + Kill-Switch); ở Pha 2 trỏ proxy_pass về eduhive_monolith + mở mirror;</span>
  <span class="tok-comment"># tới Pha 4 bỏ split_clients và backup để đẩy 100% thẳng sang eduhive_telemetry_svc.</span>
  location /api/v1/telemetry/ {
    <span class="tok-comment"># mirror /internal-shadow;       # &lt;-- Bật trong Pha 2 Shadow Parity</span>
    <span class="tok-comment"># mirror_request_body on;</span>
    proxy_pass http://$telemetry_pool;
    proxy_connect_timeout 2s;
    proxy_read_timeout 5s;
    <span class="tok-comment"># Kill-Switch fallback; CHỈ thêm non_idempotent khi POST có khoá idempotency (eventId)!</span>
    proxy_next_upstream error timeout http_502 http_503 non_idempotent;
  }

  <span class="tok-comment"># Mọi mảng còn lại (Auth, Booking, Billing) vẫn nằm yên trong Modular Monolith</span>
  location /api/v1/ {
    proxy_pass http://eduhive_monolith;
  }
}</code></pre>

<ul>
  <li><strong>Thực tế ở công ty outsourcing vs Startup &amp; Đồ án:</strong> Khi đi thực tập, bạn rất có thể sẽ gặp dự án khách hàng doanh nghiệp đang chạy sẵn microservices vì họ có 50–200 lập trình viên trải nhiều nhà thầu (nên biết cách làm gọn trong một dịch vụ, tôn trọng hợp đồng API, đặt timeout và trace ID là kỹ năng thiết yếu!). Ngược lại, với đồ án nhóm 3–5 sinh viên hoặc MVP mới mở, việc chọn <strong>Modular Monolith có chốt kiểm CI + ADR ghi Ngưỡng đổi ý</strong> cho thấy tư duy kỹ sư chín chắn thay vì chạy theo từ khoá thời thượng.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Thực tập / Fresher — &ldquo;Khác nhau giữa monolith thường, modular monolith và microservices là gì? Nếu làm MVP startup 4 người bạn chọn cái nào?&rdquo;</strong>
    <br><em>Trả lời mẫu:</em> Monolith thường dễ trượt thành Big Ball of Mud khi mọi tệp import ruột nhau và JOIN chéo bảng. <strong>Modular Monolith</strong> vẫn là một gói deploy duy nhất dùng một CSDL ACID, nhưng ép ranh giới nghiệp vụ chặt (chỉ gọi public API, mỗi module sở hữu bảng riêng, đồ thị không vòng lặp) bằng CI. Microservices là nhiều dịch vụ deploy độc lập có CSDL riêng giao tiếp qua mạng. Với startup 4 người, em chọn <strong>Modular Monolith</strong> để tránh mất 17%–33% thời gian đội vào vận hành phân tán, tận dụng ACID đơn giản, và vẫn giữ đường ranh sạch để tách sau khi tải hoặc quy mô đội tăng.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Làm sao chắc chắn 6 tháng sau modular monolith không biến thành mì Ý?&rdquo; &rarr; Khoá tự động ngay trên CI bằng bộ kiểm định ranh giới (như Demo 2: cấm import <code>internal/</code>, cấm SQL chạm bảng module khác, cấm vòng lặp) kết hợp tách schema/role trên PostgreSQL để mọi PR vượt rào đều bị chặn merge.
    <br><em>Lỗi hay gặp:</em> Trả lời &ldquo;Microservices hiện đại và mở rộng tốt hơn nên cứ tách từ đầu cho chắc.&rdquo;</li>
  <li><strong>1–2 năm — &ldquo;Distributed Monolith là gì, vì sao nhiều đội vô tình tạo ra nó, và vì sao nó tệ hơn cả monolith thường?&rdquo;</strong>
    <br><em>Trả lời mẫu:</em> Distributed Monolith là khi tách mã thành nhiều dịch vụ chạy qua mạng nhưng vẫn dính chặt nhau — phổ biến nhất là dùng chung một CSDL có SQL JOIN xuyên dịch vụ, hoặc chuỗi gọi đồng bộ buộc deploy đồng loạt. Nó tệ hơn monolith thường vì bạn gánh trọn chi phí phân tán (độ trễ mạng, lỗi một phần, thời gian chết tăng 4–8 lần do độ sẵn sàng nối tiếp tụt từ 99,9% xuống 99,6%–99,2%, nhiều pipeline CI) nhưng không nhận được quyền deploy độc lập hay cô lập lỗi.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Nếu Dịch vụ A cần hạn mức người dùng của Dịch vụ B mà cấm JOIN bảng B thì lấy cách nào?&rdquo; &rarr; Gọi qua API công khai của B (có timeout, cache và fallback), hoặc đăng ký nhận sự kiện miền từ B để tự nuôi một bảng đọc chiếu (read projection — bảng tóm tắt chỉ đọc thuộc sở hữu của A).
    <br><em>Lỗi hay gặp:</em> Tưởng chỉ cần mỗi dịch vụ nằm ở một kho Git và một container Docker riêng là không còn là distributed monolith — mà bỏ qua việc chúng dùng chung bảng CSDL.</li>
  <li><strong>3+ năm — &ldquo;Hãy trình bày cách tách một module ghi nặng (như thu nhận IoT hoặc thông báo) ra khỏi monolith đang chạy production mà không gây downtime.&rdquo;</strong>
    <br><em>Trả lời mẫu:</em> Dùng mẫu <strong>Strangler Fig</strong> — tuyệt đối tránh Big Bang Rewrite. Bước 1: làm sạch ranh giới dữ liệu (xoá mọi SQL JOIN chéo bảng). Bước 2: khoá hợp đồng ngoài sau một mặt tiền định tuyến (nginx/API gateway). Bước 3: bật <strong>Shadow Traffic</strong> chạy ngầm sang dịch vụ mới (có CSDL riêng, đã tắt/hộp cát tác dụng phụ ngoài) và chạy đối chiếu Parity tự động cho tới khi 0% lệch để bắt bug biên trước khi chạm người dùng. Bước 4: chuyển lưu lượng dần theo hàm băm định danh ổn định (như <code>roomId</code> để tránh split-brain read) kèm công tắc Kill-Switch quay lui tức thì, backfill dữ liệu lịch sử (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>), và chỉ gỡ đường mã cũ khi lưu lượng về 0.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao phải băm Canary theo <code>roomId</code> chứ không chọn ngẫu nhiên 25% số request?&rdquo; &rarr; Chọn ngẫu nhiên theo từng request gây lỗi đọc chệch hai nửa: lượt ghi của một phòng rơi sang CSDL mới, nhưng lượt đọc ngay sau rơi về CSDL cũ nên không thấy dữ liệu mới ghi.
    <br><em>Lỗi hay gặp:</em> Chuyển 100% lưu lượng một phát qua đêm mà không có Shadow Parity lẫn công tắc quay lui đã thử thật.</li>
  <li><strong>Senior / Staff — &ldquo;Đưa con số cụ thể giải thích vì sao chuỗi gọi đồng bộ qua 6 microservices làm hỏng SLO, và khi nào microservices thật sự đáng tiền?&rdquo;</strong>
    <br><em>Trả lời mẫu:</em> Hai hiệu ứng định lượng đánh thẳng ngay lập tức: (1) <strong>Nhân xác suất sẵn sàng nối tiếp</strong> — nếu 6 dịch vụ gọi nối tiếp đều đạt 99,9%, độ sẵn sàng tổng tụt còn <code>0,999^6 = 99,40%</code> (~259 phút chết/tháng — gấp 6 lần ngân sách thời gian chết của mục tiêu 99,9%); (2) <strong>Khuếch đại độ trễ đuôi</strong> — dù mỗi chặng chỉ chậm 1% số lượt, cộng dồn qua nhiều chặng đẩy p99 tăng vọt (chưa kể retry không jitter gây bão tải). Tách chọn lọc chỉ cần 1 ngưỡng đo được (vd GPU transcode hay cách ly tải đột biến/retention sau khi đã thử batch/partition); còn microservices đầy đủ chỉ đáng tiền khi chạm &ge; 2 ngưỡng đo được — như &ge; 3 nhóm độc lập đụng nhau hằng ngày lúc deploy (Định luật Conway), hồ sơ phần cứng/lưu trữ khác hẳn, hoặc yêu cầu pháp lý/cách ly cứng — <em>cộng</em> điều kiện tiên quyết về tầng vận hành (observability, CI/CD và trực sự cố).
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Khi bắt buộc phải có nhiều dịch vụ, làm sao giảm thiệt hại của phép nhân xác suất sẵn sàng?&rdquo; &rarr; Chuyển chuỗi gọi đồng bộ sang bất đồng bộ qua hàng đợi/sự kiện (<a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a>) ở mọi chỗ có thể, cache dữ liệu đọc cục bộ, đặt timeout chặt + backoff có jitter + <strong>circuit breaker</strong> (cầu dao ngắt mạch — tự động cắt nhanh các lời gọi tới dịch vụ hạ nguồn đang lỗi liên tục để tránh nghẽn luồng, rồi thăm dò lại sau một khoảng nghỉ), và thiết kế suy giảm có chủ đích.
    <br><em>Lỗi hay gặp:</em> Chỉ trả lời khẩu hiệu chung chung (&ldquo;microservices scale tốt hơn&rdquo;) mà không đưa được phép tính độ sẵn sàng, kinh tế theo cỡ đội hay chiến lược giảm ghép nối đồng bộ.</li>
</ol>

<h3>9. Chạy thử từng bước trên máy của bạn</h3>
<p>Cả ba demo chỉ dùng thư viện có sẵn của Node.js (không cần <code>npm install</code>, không gọi mạng ngoài, không mở cổng). Trên Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> chạy thẳng không cần cờ (trên Node 22.5–22.12, thêm <code>--experimental-sqlite</code> ngay sau chữ <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tính Thuế vận hành Microservices, Nhân xác suất sẵn sàng và mô phỏng độ trễ đuôi 10.000 req</span>
node chay/sysd-12-3-monolith-micro/01-chi-phi-van-hanh-va-do-tin-cay.mjs

<span class="tok-comment"># 2. Chạy bộ kiểm định ranh giới Modular Monolith 3 luật (Big Ball of Mud vs. Modular Monolith sạch)</span>
node chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs

<span class="tok-comment"># 3. Mô phỏng Strangler Fig 4 pha trên 2 tệp CSDL SQLite tách biệt vật lý</span>
node chay/sysd-12-3-monolith-micro/03-mo-phong-strangler-fig-sqlite.mjs</code></pre>

<p>Sang <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4 (Review thiết kế và di chuyển lớn)</a>, ta đi tiếp từ Strangler Fig sang cách bảo vệ thiết kế trong buổi họp review, quy trình di chuyển dữ liệu lịch sử đa pha (<code>dual-write &rarr; backfill &rarr; chuyển đọc &rarr; tắt cũ</code>) và quản trị feature flag, trước khi làm <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lab 12.5</a> và chốt kiến trúc tổng thể LabFlow ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-2-kien-truc">Bài 13.2</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Thử độ khắc nghiệt của Thuế Microservices khi chi phí ops cao hơn và SLO mỗi dịch vụ thấp hơn:</strong> Chạy <code>DEV_RATE_VND=300000 OPS_H_PER_EXTRA_SVC=20 SERVICE_SLO_PCT=99.5 node chay/sysd-12-3-monolith-micro/01-chi-phi-van-hanh-va-do-tin-cay.mjs</code>. Ghi lại tỉ lệ giờ công của đội 3 người bị đốt khi chạy 4 dịch vụ (<code>100h / 20.8%</code>) và 8 dịch vụ (<code>200h / 41.7%</code>), đồng thời xem độ sẵn sàng nối tiếp của 4 dịch vụ ở mức <code>99.5%</code> tụt mạnh xuống mức nào (<code>98.0150%</code>, <code>857.54 phút/tháng</code> — gần 14,3 tiếng!).</li>
  <li><strong>Chạy Demo 2 ở chế độ chốt chặn CI thật rồi tự tay sửa một kho mã vượt rào:</strong> Trước hết chạy <code>node chay/sysd-12-3-monolith-micro/02-kiem-dinh-ranh-gioi-module.mjs chay/sysd-12-3-monolith-micro/mau-monolith-loi/modules</code> rồi chạy <code>echo $?</code> ngay sau lệnh để xác nhận mã thoát shell là <code>1</code> (ở chế độ CI có truyền đường dẫn thư mục, script cũng in dòng <code>Exit code: 1</code> do 4 vi phạm: <code>B01</code>, 2&times; <code>B02</code>, <code>B03</code>). Tiếp theo chép <code>chay/sysd-12-3-monolith-micro/mau-monolith-loi/modules</code> sang <code>/tmp/my-fixed-modules</code>, gỡ lệnh import vòng lặp trong <code>users/public-api.mjs</code>, sửa <code>booking/booking.service.mjs</code> chỉ import <code>../users/public-api.mjs</code> và xoá hai câu <code>JOIN</code> sang bảng <code>users_accounts</code> và <code>telemetry_readings</code>. Chạy lại Demo 2 trên <code>/tmp/my-fixed-modules</code> rồi kiểm tra <code>echo $?</code> tới khi in <code>[ALL PASS] 0 vi pham</code>, <code>Exit code: 0</code> và mã thoát shell là <code>0</code>.</li>
  <li><strong>Bơm sự cố chết dịch vụ Telemetry ngay giữa Pha Canary 50% của Strangler Fig:</strong> Chạy <code>CANARY_PCT=50 SIMULATE_NEW_SVC_OUTAGE=1 node chay/sysd-12-3-monolith-micro/03-mo-phong-strangler-fig-sqlite.mjs</code>. Kiểm tra Pha 3 bắt gọn <code>20</code> lượt lỗi qua công tắc Kill-Switch, quay lui về Monolith với <code>Loi 5xx tra client: 0</code>, và tự động hoãn Pha 4 (<code>TAM HOAN PHA 4</code>) — đồng thời nhận thấy dữ liệu fallback đã rơi vào <code>monolithDb.telemetry_readings</code> (<code>100</code> dòng) trong khi các dòng shadow/canary trước đó nằm ở <code>telemetryServiceDb</code> (<code>40</code> dòng), nên bắt buộc cần đối soát/backfill theo khoá idempotency <code>event_id</code> trước khi cắt hẳn.</li>
  <li><strong>Tự soi kiến trúc dự án của chính bạn (LabFlow AI hoặc đồ án nhóm):</strong> Chấm điểm dự án của bạn theo thang 4 trục ở Demo 1 (<code>0–12</code>), kẻ bảng ranh giới 3–5 module ghi rõ cửa <code>public-api</code> và danh sách bảng SQL từng module sở hữu, rồi viết một Ngưỡng đổi ý dài 3 dòng nêu rõ <em>duy nhất một</em> module sẽ được tách đầu tiên bằng Strangler Fig nếu tải tăng gấp 10 lần.</li>
</ol>
<p><strong>Đạt khi:</strong> Bước 1 in <code>41.7%</code> thuế ops cho 8 dịch vụ và <code>98.0150%</code> cho chuỗi 4 dịch vụ ở SLO 99,5%; Bước 2 trả <code>echo $?</code> = <code>1</code> (và in <code>Exit code: 1</code>) trên <code>mau-monolith-loi/modules</code> và <code>echo $?</code> = <code>0</code> (in <code>Exit code: 0</code>) trên <code>/tmp/my-fixed-modules</code>; Bước 3 in <code>Kill-Switch quay ve Monolith: 20 | Loi 5xx tra client: 0</code> kèm <code>TAM HOAN PHA 4</code>; và Bước 4 hoàn thành bảng sở hữu dữ liệu theo module cho dự án của bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Modular Monolith (Khối nguyên phân module chặt)</span><span class="v">Một ứng dụng deploy duy nhất dùng một CSDL ACID, nhưng chia module nghiệp vụ có cửa public API, chủ sở hữu bảng/schema riêng và đồ thị phụ thuộc không vòng lặp.</span></div>
<div class="kv"><span class="k">Big Ball of Mud (Cục bùn rối)</span><span class="v">Khối nguyên không ranh giới nơi các tệp import thẳng vào ruột nhau và JOIN chéo mọi bảng, khiến sửa lỗi rất chậm và không thể tách dịch vụ sạch.</span></div>
<div class="kv"><span class="k">Distributed Monolith (Monolith phân tán)</span><span class="v">Nhiều dịch vụ chạy tách qua mạng nhưng vẫn dính chặt nhau (vd dùng chung CSDL hoặc phải deploy cùng lúc), gánh trọn chi phí microservices mà mất sạch tính độc lập.</span></div>
<div class="kv"><span class="k">Microservices Tax (Thuế vận hành vi dịch vụ)</span><span class="v">Khoản chi phí cố định hằng tháng của nhiều gói deploy: pipeline CI/CD, vá ảnh, quản lý secret, tracing, kiểm hợp đồng, tụt sẵn sàng nối tiếp và khuếch đại độ trễ đuôi.</span></div>
<div class="kv"><span class="k">Data Ownership (Quyền sở hữu dữ liệu)</span><span class="v">Nguyên tắc mỗi bảng/schema CSDL chỉ có đúng một module hoặc dịch vụ làm chủ; nơi khác chỉ đọc/ghi gián tiếp qua public API hoặc bảng đọc chiếu theo sự kiện.</span></div>
<div class="kv"><span class="k">Architectural Fitness Function (Hàm kiểm định kiến trúc)</span><span class="v">Bài kiểm tra tự động chạy trên CI (như Demo 2, ArchUnit, eslint-plugin-boundaries) tự đánh đỏ PR mỗi khi mã vi phạm ranh giới module hoặc tạo vòng lặp phụ thuộc.</span></div>
<div class="kv"><span class="k">Strangler Fig (Mẫu cây đa bóp cổ)</span><span class="v">Chiến lược tách dần từng phần khỏi hệ thống cũ phía sau lớp mặt tiền định tuyến qua Shadow Parity, Canary dần và Kill-Switch — tránh rủi ro đập đi xây lại (Big Bang Rewrite).</span></div>
<div class="kv"><span class="k">Conway&#39;s Law (Định luật Conway)</span><span class="v">Nhận định của Melvin Conway (1968) rằng kiến trúc phần mềm luôn phản chiếu cấu trúc giao tiếp của tổ chức làm ra nó — giải thích vì sao microservices hợp công ty nhiều squad, không hợp đội 3 người.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đừng nhìn &ldquo;Monolith vs Microservices&rdquo; kiểu trắng đen: lựa chọn tối ưu cho phần lớn đội 1–15 kỹ sư là <strong>Modular Monolith</strong> (ranh giới sạch không tốn thuế mạng), còn cái bẫy chết người nhất là <strong>Distributed Monolith</strong> (tách container nhưng dùng chung CSDL rối).</li>
  <li><strong>Thuế Microservices</strong> đo được bằng số: với đội 3 người, 4–8 dịch vụ có thể ăn mòn 17%–33% giờ công vào hạ tầng, còn gọi nối tiếp 4–8 dịch vụ 99,9% kéo độ sẵn sàng tổng tụt về <code>99,60%</code>–<code>99,20%</code> (tăng 4–8 lần thời gian chết) và làm nổ độ trễ p99.</li>
  <li>Luôn tách theo <strong>ranh giới dữ liệu</strong> ngay từ trong monolith: ép tự động trên CI luật chỉ gọi public API (<code>B01</code>), chủ sở hữu bảng SQL cấm JOIN chéo (<code>B02</code>) và đồ thị không vòng lặp (<code>B03</code>) — có thể khoá thêm bằng schema và role riêng ngay trên một máy PostgreSQL.</li>
  <li>Khi chạm Ngưỡng đổi ý có số liệu (như giả định kịch bản <code>ADR-0004</code> của EduHive sau khi đã thử batch/partition), chỉ tách đúng nút thắt bằng mẫu <strong>Strangler Fig</strong>: Mặt tiền định tuyến &rarr; Shadow Parity bất đồng bộ (timeout + catch, tóm lỗi ranh giới với 0% rủi ro cho khách) &rarr; Canary băm ổn định + Kill-Switch (kèm khoá idempotency và đối soát) &rarr; Cắt đường cũ.</li>
  <li>Mỗi bước nhảy qua mạng đều mang theo lỗi phân tán và lỗ hổng thật (sự cố AWS Transit Gateway 04/01/2021 của Slack, bão retry, lỗ hổng SSRF tin cậy nội bộ, tràn lan secret) — tách dịch vụ bắt buộc đi kèm timeout, backoff có jitter, xác thực nội bộ và observability.</li>
  <li>Ghi nhớ <strong>Định luật Conway</strong> (cùng các ca gộp ngược thật như Segment 2018 và Amazon Prime Video 2023): hãy giữ Modular Monolith cho web cá nhân (<code>cuongthai.com</code>), đồ án và đội nhỏ; dùng tách chọn lọc khi chạm 1 ngưỡng đo được, và chỉ lên microservices đầy đủ khi chạm &ge; 2 ngưỡng đo được cộng điều kiện tiên quyết về nền tảng.</li>
</ul>

<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library (Timeouts, Retries &amp; Distributed Systems)</span><span class="lc-sub">Loạt bài kỹ thuật production chính thức của AWS giải thích vì sao gọi qua mạng hỏng rất khác gọi hàm trong RAM — gồm bài của Marc Brooker về timeout, retry và backoff có jitter.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chương 3: Embracing Risk (SLO &amp; Ngân sách lỗi)</span><span class="lc-sub">Tài liệu gốc phía sau phép tính 99,9% = 43,2 phút/tháng và lý do vì sao nối tiếp nhiều dịch vụ đồng bộ đốt sạch ngân sách lỗi của hệ thống.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL (Schemas, Roles &amp; Giao dịch ACID)</span><span class="lc-sub">Tài liệu tra cứu cách dùng schema và role phân quyền riêng theo module ngay trên một máy PostgreSQL để khoá ranh giới dữ liệu cho Modular Monolith.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 — Trực quan hoá Kiến trúc Phần mềm (Simon Brown)</span><span class="lc-sub">Chuẩn vẽ Container (khối deploy) tách bạch với Component (module bên trong Modular Monolith) giúp đội ngũ không nhầm lẫn giữa tính module hoá và số lượng container.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js (node:sqlite, node:fs &amp; node:crypto)</span><span class="lc-sub">Tài liệu chính thức của các module tích hợp sẵn trong Node.js dùng để chạy bộ kiểm định ranh giới module và mô phỏng Strangler Fig 2 CSDL trong bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.4 — Design reviews and large migrations|||12.4 — Review thiết kế và di chuyển lớn",
      slug: "sysd-12-4-review-migration",
      type: "LESSON",
      isFreePreview: true,
      description: "6 nhóm câu hỏi reviewer luôn xoáy trong buổi Design Review, kịch bản di chuyển dữ liệu sống từ Pha 0 đến Pha 5 (Rà đường ghi & khoá version → Dual-write → Keyset Backfill có Version Guard & Checkpoint → Đối soát 2 chiều liên tục → Chuyển đọc từng nấc có cổng kiểm & bảo vệ đọc-sau-ghi → Đảo quyền ghi chính kèm Pha 5A ghi kép ngược) chứng minh trên 2 tệp SQLite tách biệt, cùng hệ thống Feature Flag SHA-256 tất định, circuit-breaker/kill-switch và cổng CI chặn nợ cờ.",
      content: `
${G12_4}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.4 · Design docs, reviews and evolving architecture</span>
<h2>Design reviews and large migrations — catch cracks on paper, then move live data without stopping the system</h2>
<p class="lead">Writing a crisp design doc (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>) and logging ADRs (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>) only pay off when your plan survives two real-world gauntlets: a tough <strong>design review</strong> where experienced engineers hunt for cracks before a single line of code is written, and a <strong>large zero-downtime migration</strong> where millions of actively changing rows move to a new store while live users keep clicking every second. This lesson gives you the 6 question categories reviewers actually ask, the 5-phase live migration playbook (<strong>dual-write &rarr; throttled keyset backfill &rarr; reconciliation &rarr; shadow/canary read cutover &rarr; flip primary &amp; stop old</strong>) proven live across two separate SQLite databases, and the <strong>feature-flag control plane</strong> (sticky bucketing, instant kill-switch, and a flag-debt CI gate) that decouples deploy from release.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork 4.2 &amp; 4.3</a> (giving and receiving code review feedback), <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Solo Team Project 5.7</a> (3-hat SDS review checklist), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-3-khoa-va-thoi-gian">Deploy VPS 5.3 &amp; 5.5</a> (PostgreSQL table locks and where migrations sit in deploy scripts), <a href="/courses/prisma-orm/learn?lessonSlug=pr-11-3-migration-khi-deploy">Prisma ORM 11.3 &amp; 11.4</a> (two app versions during deploy; seed vs. data migration vs. backfill), <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2</a> (keyset cursor pagination where deep pages cost the same as page 1), <a href="/courses/object-storage/learn?lessonSlug=os-8-2-sipper">Object Storage 8.2</a> (Sipper: dual-write during object-storage migration), and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging Methodically 10.3</a> (basic feature flag, kill-switch, and rollback concepts). We do not repeat those fundamentals here. Instead, this lesson goes deep at the <strong>system-design level</strong>: modeling backfill IOPS budgets and blast-radius math, reproducing and fixing the <em>stale backfill overwrite race</em> on mutable rows across two physical SQLite databases, running resumable checkpointed backfill + bidirectional reconciliation + shadow reads, and building a deterministic SHA-256 feature-flag engine plus a flag-debt CI linter.</p></div>

<div class="callout warn"><p><strong>Boundary with neighboring lessons &amp; related courses:</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a> introduced 1-column Expand-Contract inside one table, and <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a> used Strangler Fig for append-only telemetry writes. Here we tackle <strong>mutable historical data</strong> (rows continuously updated and soft-deleted mid-migration) and the review &amp; feature-flag discipline wrapping it. You will later study deeper theoretical/cloud specifics in <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-1-dual-write">Distributed Systems 8.1 — The Dual-Write Problem</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Software Architecture 2.5 — RFCs &amp; Design Reviews</a>, <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-12-4-di-chuyen-du-lieu">Cloud Architecture 12.4 — Database Migrations (DMS &amp; Logical Replication)</a>, and <a href="/courses/incident-response/learn?lessonSlug=ir-6-2-cam-mau">Incident Response 6.2 — Stopping the Bleeding with Feature Flags</a> (all four courses are currently in progress).</p></div>

<p><em>EduHive in this lesson is a fictional learning platform for 50 universities. It is our worked example, and its numbers are assumptions. Your own capstone, LabFlow, only gets requirements and hints, so you design it yourself.</em></p>

<h3>1. What a real Design Review looks like: 6 question categories reviewers actually ask</h3>
<p>Many interns and students walk into their first design review imagining a university thesis defense: stand at the whiteboard, defend every choice so you do not &ldquo;lose,&rdquo; and walk out with a grade. In real engineering teams, that mindset is backwards. Think of a <strong>design review like a structural bridge inspection on blueprints before pouring concrete</strong> while highway traffic still crosses the old lanes. The reviewer is not an adversary trying to fail you — they are a second pair of eyes hunting for hairline cracks on paper, where fixing a flaw takes 10 minutes of editing instead of 10 weeks of emergency incident response.</p>

<p>Before diving into the questions, notice <em>how</em> high-signal teams run the meeting so it never degenerates into a 90-minute debate over button colors:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pre-read (&ge; 24–48h early)</span><span class="lz-d">Share the concise core-body design doc (~4–5.5 pages / &le; 2,500 core words per the reading-budget convention in <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>) with a clear <strong>Review Ask</strong>: which sections need sign-off vs. which are already decided.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Async comment sweep</span><span class="lz-d">Reviewers leave questions on the doc. Author resolves typos, clarifies facts, and tags the 3–5 unresolved high-stakes trade-offs for live discussion.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">45-min focused review</span><span class="lz-d">Because everyone pre-read the doc in Steps 1–2, skip reading it aloud and spend all 45 minutes <strong>only</strong> on the unresolved risks, failure modes, and data invariants (reserve a 10–15 min silent-read opening <em>only</em> for teams that do not distribute docs ahead of time).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Explicit verdict &amp; blockers</span><span class="lz-d">Classify every open comment into <em>Blocker</em> (must fix before coding), <em>Follow-up</em> (track as ticket), or <em>Nit</em> (optional). Record who owns each blocker.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Lock decisions into ADR</span><span class="lz-d">Update the design doc with the resolved trade-offs and commit a short ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>) for any hard-to-reverse choice.</span></div>
</div>

<p>Whether you are presenting LabFlow AI to a senior architect during an internship, defending your team capstone, or facing your Capstone review in <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Lesson 13.4</a>, senior reviewers almost always probe the same <strong>6 categories</strong>. Memorize what they are <em>really</em> testing underneath each question:</p>

<table>
  <thead>
    <tr>
      <th>Review Category</th>
      <th>What the Reviewer Asks</th>
      <th>What They Are Really Probing</th>
      <th>Weak Answer (Red Flag)</th>
      <th>Strong Answer (EduHive Example)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Load, Bottlenecks &amp; Cost</strong></td>
      <td>&ldquo;What happens at 10&times; peak traffic, and how much does this cost per month?&rdquo;</td>
      <td>Did you estimate QPS, IOPS, storage growth, and egress before picking tools?</td>
      <td>&ldquo;Postgres and Redis are fast, we can scale later if needed.&rdquo;</td>
      <td>&ldquo;Peak live load is 1,200 IOPS against an 80% safe ceiling of 2,400 IOPS; backfill is capped at 250 rows/s (+625 IOPS) so total stays at 60.8% of the 3,000 IOPS limit; zero new monthly infra cost.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>2. Failure Modes &amp; Blast Radius</strong></td>
      <td>&ldquo;If Redis / the new store / the external webhook dies right now, what does the user see?&rdquo;</td>
      <td>Have you mapped single points of failure, timeouts, retries with jitter, and graceful degradation?</td>
      <td>&ldquo;Our cloud provider has 99.99% uptime so it won&#39;t go down.&rdquo;</td>
      <td>&ldquo;During dual-write, legacy DB stays Primary; if the new store times out after 100 ms, we log <code>dual_write_error</code>, return 200 to the user, and reconcile out-of-band.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>3. Data Integrity &amp; Live Migration</strong></td>
      <td>&ldquo;How do existing rows move without locking the table or losing updates mid-flight?&rdquo;</td>
      <td>Did you handle concurrent updates, deletes, stale backfill overwrites, and parity verification?</td>
      <td>&ldquo;We&#39;ll run a script at midnight to copy all rows into the new table.&rdquo;</td>
      <td>&ldquo;Dual-write first, then resumable keyset backfill guarded by <code>WHERE excluded.version &gt; target.version</code>, soft-delete tombstones, and continuous bidirectional reconciliation until persistent drift converges to 0 before read cutover.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>4. Compatibility &amp; Rollback</strong></td>
      <td>&ldquo;If we have to roll back 2 hours after launch, will the old binary crash or lose data?&rdquo;</td>
      <td>Are schema/API changes backward-compatible across the two-version deployment window?</td>
      <td>&ldquo;We can just run <code>git revert</code> and redeploy the previous image.&rdquo;</td>
      <td>&ldquo;Old schema remains untouched and still receives 100% of writes through Phase 4; flipping the kill-switch returns read traffic to legacy in &lt; 1 minute with zero data loss.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>5. Security, Privacy &amp; Abuse</strong></td>
      <td>&ldquo;What if a malicious user replays this request 1,000 times or tampers with client flags?&rdquo;</td>
      <td>Are authorization, rate limits, idempotency, and PII boundaries enforced server-side?</td>
      <td>&ldquo;The frontend hides the button for unauthorized users.&rdquo;</td>
      <td>&ldquo;Feature flags are evaluated strictly server-side; both v1 and v2 endpoints enforce RBAC + idempotency keys; backfill jobs set <code>is_backfill=true</code> so no real emails/webhooks fire.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>6. Scope &amp; Alternatives</strong></td>
      <td>&ldquo;Why not keep the current monolith/table and add an index instead?&rdquo;</td>
      <td>Are you resume-driven engineering, or did you honestly compare against the simplest baseline?</td>
      <td>&ldquo;Every big tech company uses Kafka/microservices for this.&rdquo;</td>
      <td>&ldquo;We priced Option A (index + partitioning) vs. Option B (new store); Option A fails our multi-tenant isolation requirement, and we recorded the reversibility trigger in ADR-0004.&rdquo;</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating review comments as personal attacks, or bringing slides to a doc review.</strong> Two habits instantly ruin design reviews: (1) getting defensive when a senior asks &ldquo;what if the backfill worker crashes at 60%?&rdquo; and improvising a shaky answer on the spot instead of saying <em>&ldquo;Good catch — I haven&#39;t modeled checkpointing yet; I&#39;ll add a keyset checkpoint table and update the doc by tomorrow&rdquo;</em>; (2) dropping a 20-page doc 5 minutes before the meeting and clicking through slides. Slides hide missing details behind pretty boxes; a written doc read silently forces every gap into the open.</p></div>

<div class="note-ct"><strong>Real connection for your capstone and internship:</strong> At most outsourcing and product companies, seniors do not expect an intern or junior to know every answer upfront. What earns immediate trust is showing up to review with: (1) a written 1-page mini design doc, (2) an explicit list of <em>Open Questions</em> where you admit what you are unsure about, and (3) a clear rollback/migration plan instead of &ldquo;we&#39;ll test on prod and see.&rdquo; You will practice defending this exact structure in <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Lesson 13.4</a>.</div>

<h3>2. Numbers first: sizing a Backfill, protecting DB IOPS, and quantifying blast radius</h3>
<p>One of the fastest ways to crash a healthy production system is treating a <strong>large data migration</strong> like a routine SQL query. Imagine moving 10 million boxes from an old warehouse to a new warehouse while customer delivery trucks still enter and exit the main gate every second. If you dispatch 50 cargo trucks simultaneously to finish in 30 minutes (an unthrottled <code>INSERT INTO new_table SELECT * FROM old_table</code>), you completely block the main gate — live customer orders stall, database locks pile up, replication lag climbs into minutes, and your monitoring wakes everyone up.</p>

<p>Before running a single migration script, put numbers on three things:</p>
<ol>
  <li><strong>Backfill IOPS Budget:</strong> Every migrated row does not cost just 1 I/O operation — in a B-tree database like PostgreSQL, inserting/updating a row writes to the heap page, updates primary and secondary indexes, and writes WAL (Write-Ahead Log) bytes (a write-amplification factor of ~2–4&times; depending on index count). You must subtract live peak write IOPS from your safe ceiling (commonly <strong>80%</strong> of max DB write IOPS so you keep 20% headroom for spikes and autovacuum), then divide by write amplification to find your <strong>maximum safe backfill rows/second</strong>.</li>
  <li><strong>Blast Radius Reduction via Feature Flags:</strong> If a subtle read bug slips past testing into a 100,000-user system, a Big-Bang 100% cutover without a kill-switch exposes all 100,000 users for ~120 minutes (30-minute detection + 90-minute redeploy/rollback). Holding the same 30-minute detection time constant, cutting over at <code>1%</code> with a 1-minute kill-switch (31 minutes exposure) reduces user-minutes of damage by <strong>~387&times;</strong> (<code>100,000 &times; 120 &divide; (1,000 &times; 31) &approx; 387.1&times;</code>). <em>Important caveat:</em> in practice, a tiny <code>1%</code> canary carries 100&times; less traffic and weaker signal, so subtle bugs can actually take <strong>longer</strong> to detect than in Big-Bang unless you pair it with per-cohort error-rate alerts and synthetic probes.</li>
  <li><strong>The Cost Multiplier of Late Catching:</strong> Catching a missing invariant (like forgetting a version guard or tombstone) on paper in Design Review costs ~2 engineering hours; catching it during a Staging Game Day costs ~16 hours; catching it mid-backfill in Production (incident triage + writing a data-repair script + re-verifying millions of rows) easily costs 64+ engineering hours — <strong>32&times; more expensive</strong>, before even counting customer impact.</li>
</ol>

<p>In <code>chay/sysd-12-4-review-migration/01-uoc-luong-backfill-va-review.mjs</code>, we model all three calculations transparently (every input assumption can be overridden via environment variables so you can plug in your own VPS or cloud DB numbers):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-4-review-migration/01-uoc-luong-backfill-va-review.mjs</span>
<span class="tok-comment">// Compute safe backfill IOPS ceiling and adaptive day/night completion time</span>
const safeTotalIops = DB_MAX_IOPS * (SAFE_UTIL_PCT / 100);
const backfillIopsBudget = Math.max(0, safeTotalIops - LIVE_PEAK_IOPS);
const maxSafeRowsPerSec = Math.floor(backfillIopsBudget / WRITE_AMP);

for (const p of profiles) {
  const bfIops = p.rowsPerSec * WRITE_AMP;
  const utilPct = ((LIVE_PEAK_IOPS + bfIops) / DB_MAX_IOPS) * 100;
  const hours = TOTAL_ROWS / p.rowsPerSec / 3600;
  console.log(&#96;&#36;{p.name} | &#36;{p.rowsPerSec} rows/s | Total &#36;{utilPct.toFixed(1)}% | &#36;{hours.toFixed(2)}h&#96;);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — your numbers will vary when you override the input env vars):</p>
<div class="out">=== PHAN A: DINH CO BACKFILL &amp; TRAN TAI CSDL (GIA DINH CONG KHAI) ===
Gia dinh: Tong dong = 10,000,000 | Co dong ~1024 B (~9.54 GiB) | He so khuech dai ghi = 2.5x IOPS/dong
Ha tang: Tran DB = 3,000 write IOPS | Tai dinh nguoi dung = 1,200 IOPS | Nguong an toan = 80% (2,400 IOPS)
Ngan sach IOPS con lai cho Backfill gio cao diem: 1,200 IOPS =&gt; Toc do an toan toi da ~480 dong/s
Luu y: Cac tham so tren la gia dinh uoc luong nhanh (doi qua bien moi truong), KHONG phai benchmark phan cung co dinh.

1. Chay 1 lenh INSERT..SELECT (khong ham)    | 5000 dong/s | +12,500 IOPS | Tong 456.7% |   0.56 gio | QUA TAI &gt;100% (NGHEN TRAFFIC SONG!)
2. Lo nhanh (1,000 dong / 1s)                | 1000 dong/s | + 2,500 IOPS | Tong 123.3% |   2.78 gio | QUA TAI &gt;100% (NGHEN TRAFFIC SONG!)
3. Lo ham toc an toan (500 dong / 2s)        |  250 dong/s | +   625 IOPS | Tong  60.8% |  11.11 gio | AN TOAN
4. Lo cuc nhe cho VPS nho (200 dong / 2s)    |  100 dong/s | +   250 IOPS | Tong  48.3% |  27.78 gio | AN TOAN
=&gt; Lich thich ung (cao diem 14h: 288 dong/s | thap diem 10h: 816 dong/s): chay tu 22:00 xong trong ~3.40 gio; chay tu 08:00 xong trong ~9.65 gio

=== PHAN B: VUNG ANH HUONG (BLAST RADIUS) KHI CHUYEN DOC CO FEATURE FLAG ===
Gia dinh: 100,000 nguoi dung hoat dong; cung thoi gian phat hien = 30 phut cho moi kich ban.
Luu y: Thuc te canary nho (1%) it luu luong va it tin hieu hon nen co the phat hien cham hon Big-Bang neu thieu canh bao theo nhom.
Big-Bang 100% (khong co, phai redeploy 90 phut)    | Anh huong: 100,000 user | Phoi nhiem: 120 phut | Giam thiet hai:   1.0x
Canary 25% + Kill-Switch (tat trong 1 phut)        | Anh huong:  25,000 user | Phoi nhiem:  31 phut | Giam thiet hai:  15.5x
Canary 5% + Kill-Switch (tat trong 1 phut)         | Anh huong:   5,000 user | Phoi nhiem:  31 phut | Giam thiet hai:  77.4x
Canary 1% + Kill-Switch (tat trong 1 phut)         | Anh huong:   1,000 user | Phoi nhiem:  31 phut | Giam thiet hai: 387.1x

=== PHAN C: CHI PHI PHAT HIEN LOI THIEU INVARIANT THEO THOI DIEM (GIA DINH) ===
Gia dinh don gia ky su: 200,000 VND/gio (chi phi gian doan kinh doanh chua tinh vao).
1. Bat duoc tai buoi Design Review (sua tren giay)             |  2 gio |     400,000 VND | Gap  1x
2. Bat duoc luc chay thu Staging / Game Day                    | 16 gio |   3,200,000 VND | Gap  8x
3. Lot len Production giua pha Backfill (su co + sua du lieu)  | 64 gio |  12,800,000 VND | Gap 32x</div>

<div class="callout warn"><p><strong>About the numbers above:</strong> The arithmetic (IOPS utilization %, hours to completion, user-minute blast-radius ratio, cost ratios) is exact given the inputs, while the inputs themselves (<code>3,000</code> write IOPS, <code>2.5&times;</code> write amplification, <code>200,000 VND/h</code>, <code>2h / 16h / 64h</code>) are transparent back-of-the-envelope modeling assumptions — <strong>not</strong> fixed hardware benchmarks or industry survey claims. Always measure your real database write capacity on staging before setting production backfill speed.</p></div>

<table>
  <thead>
    <tr>
      <th>Backfill Strategy</th>
      <th>Peak DB Load</th>
      <th>Time for 10M Rows</th>
      <th>Crash Recovery</th>
      <th>When to Use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Single <code>INSERT..SELECT</code></strong></td>
      <td>&gt; 100% (starves live traffic, giant WAL spike)</td>
      <td>~0.56h (if it doesn&#39;t OOM/timeout)</td>
      <td>Full rollback from 0%</td>
      <td><strong>Only</strong> during an announced offline maintenance window or on tiny tables (&lt; 50k rows).</td>
    </tr>
    <tr>
      <td><strong>Fast unthrottled batches</strong></td>
      <td>123.3% (still saturates peak traffic)</td>
      <td>~2.78h</td>
      <td>Resumes at checkpoint</td>
      <td>Never during daytime peak; risky for read-replica lag.</td>
    </tr>
    <tr>
      <td><strong>Safe throttled keyset batches</strong></td>
      <td>60.8% (39.2% headroom left)</td>
      <td>~11.11h</td>
      <td>Resumes cleanly at <code>last_id</code></td>
      <td>Standard production baseline for 24/7 systems.</td>
    </tr>
    <tr>
      <td><strong>Adaptive day/night schedule</strong></td>
      <td>&le; 80% in both peak &amp; off-peak windows</td>
      <td>~3.40h (start 22:00) / ~9.65h (start 08:00)</td>
      <td>Resumes cleanly + dynamic speed knob</td>
      <td>Multi-million-row migrations with clear day/night traffic curves (check live replica lag every batch!).</td>
    </tr>
  </tbody>
</table>

<h3>3. Zero-downtime large migrations: Dual-write &rarr; Backfill &rarr; Reconcile &rarr; Read Cutover &rarr; Stop Old</h3>
<p>When a system outgrows its original storage engine or data model — like <strong>Discord</strong> migrating its message store from MongoDB to Cassandra (2017) and later from Cassandra to ScyllaDB (2023, documented in Discord&#39;s official engineering blog; see <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>) — you cannot put up a &ldquo;Back in 48 hours&rdquo; banner. Nor can you rely on the simpler append-only Strangler Fig from <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a> when existing rows are <strong>mutable</strong> (users keep updating and deleting historical records every second, such as EduHive&#39;s <code>equipment_loans</code> or a wallet/booking table).</p>

<p>To move live mutable data without downtime and without losing or corrupting a single update, production teams follow a strict <strong>5-phase migration state machine</strong> where <strong>only ONE store is the authoritative source of truth (Primary) at any moment</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 0</span><span class="lz-t">Audit Writers + Enforce <code>version</code></span><span class="lz-d">Before enabling dual-write, inventory <strong>every</strong> write path to the legacy table (API services, cron jobs, workers, admin panels, manual SQL) and add a monotonic <code>version</code> column enforced by a DB-level <code>BEFORE UPDATE</code> trigger (or DB-managed <code>updated_at</code>/LSN) so no writer can bypass the version guard.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Expand + Dual-Write</span><span class="lz-d">Create the new table/store. <strong>Old store remains Primary</strong> (all reads &amp; authoritative writes). Every live write/update/soft-delete bumps <code>version</code> and dual-writes to the new store. If the secondary write fails, log it and return 200 to the user — never fail live traffic on an unproven store.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Throttled Keyset Backfill</span><span class="lz-d">Copy historical rows from Old &rarr; New in small keyset batches (<code>WHERE id &gt; $last_id LIMIT $N</code>), saving checkpoints after each batch and guarding every upsert with <code>WHERE excluded.version &gt; target.version</code> so stale backfill snapshots can <strong>never</strong> overwrite newer live dual-writes.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Continuous Reconciliation + Shadow Read</span><span class="lz-d">Run an out-of-band <strong>Verifier / Reconciler</strong> comparing Old &harr; New in both directions (missing/stale rows <em>and</em> extra ghost rows in New) by <code>version</code>, skipping rows modified in the last <code>N</code> seconds to avoid false diffs on moving data, and keep it running continuously until drift converges to 0. Enable <strong>Dark / Shadow Read</strong>: serve Old to users, compare against New silently, and verify latency + 0 mismatches.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Phased Read Cutover (Feature Flag)</span><span class="lz-d">Ramp reads via sticky flag (<code>1% &rarr; 5% &rarr; 25% &rarr; 100%</code>) <strong>only while</strong> <code>dual_write_errors == 0</code>, reconciliation lag stays below threshold, and reconciliation keeps running. Because a dual-write timeout can cause a canary user to read stale data (breaking read-your-own-writes), temporarily pin recently mutated rows/users to Old Store. Old is still Primary Writer, so flipping the kill-switch rolls reads back in seconds with <strong>zero data loss</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 5</span><span class="lz-t">Flip Primary &rarr; Reverse Dual-Write &rarr; Stop Old</span><span class="lz-d">After a clean soak window at 100% reads, flip write authority to New. For critical tables, hold a <strong>Phase 5A Reverse Dual-Write</strong> window (New &rarr; Old for 3–7 days) so rollback stays open; once confident, stop writes to Old, take a cold archive snapshot, delete migration flags, and finally drop Old.</span></div>
</div>

<h4>The 3 silent traps that corrupt live migrations (and how to defeat each one)</h4>
<ol>
  <li><strong>Trap A — Stale Backfill Overwrites Fresh Dual-Write (The Race Condition):</strong> Suppose the backfill worker reads loan <code>#42</code> at <code>10:00:01</code> (<code>status = &#39;BORROWED&#39;, version = 1</code>). Before the worker writes to New Store, the student returns the device at <code>10:00:05</code>; the live API updates Old Store to <code>RETURNED (version = 2)</code> and dual-writes <code>version = 2</code> to New Store. At <code>10:00:06</code>, the slow backfill worker executes a naive <code>INSERT OR REPLACE</code> with its stale <code>v1</code> snapshot — <strong>silently downgrading New Store back to <code>BORROWED (v1)</code> with zero SQL errors!</strong><br>
  <strong>Fix (and prerequisite):</strong> Stamp every row with a strictly increasing <code>version</code> (or DB-managed <code>updated_at</code> / WAL LSN) and guard every upsert with <code>ON CONFLICT(loan_id) DO UPDATE SET ... WHERE excluded.version &gt; loans_v2.version</code>. <strong>Crucial Phase 0 prerequisite:</strong> this guard is completely useless if the legacy table lacks <code>version</code> or if <em>any</em> writer (another service, a nightly cron job, an admin script, or an engineer running ad-hoc SQL) updates the old table without bumping <code>version</code>! Before enabling dual-write, audit every writer to the old table and enforce <code>NEW.version = OLD.version + 1</code> inside a database-level <code>BEFORE UPDATE</code> trigger so no code path can forget it.</li>
  <li><strong>Trap B — Hard Deletes Vanish Between Stores (Missed Deletes):</strong> If your legacy app runs a hard <code>DELETE FROM loans_v1 WHERE id = 88</code> and the dual-write delete to New Store times out, the row is now gone from Old Store — so a naive backfill scanning existing rows in Old Store will <em>never</em> notice that <code>#88</code> still lingers as a ghost in New Store!<br>
  <strong>Fix:</strong> Convert hard deletes into <strong>soft-delete tombstones</strong> (<code>deleted_at = NOW(), version = version + 1</code>) for the duration of the migration (or stream deletes via CDC/Outbox), and make the Reconciler check <strong>both directions</strong>: missing/stale rows from Old &rarr; New <em>and</em> extra ghost rows present in New but absent from Old.</li>
  <li><strong>Trap C — Skipping Checkpoints and Single-Flight Locks (and Misusing <code>OFFSET</code>):</strong> Never paginate multi-million-row backfills with <code>OFFSET</code> — use an indexed keyset cursor (<code>WHERE id &gt; $last_id ORDER BY id ASC LIMIT $batch</code>; see <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2</a> for why deep <code>OFFSET</code> degrades to <code>O(N&sup2;)</code> while keyset stays constant). What really breaks production migrations is omitting a <strong>checkpoint table</strong> and an <strong>exclusive single-flight lock</strong>: without persisting <code>last_id</code> in <code>migration_checkpoints</code> after every batch, a container restart rescans from row 1; without a lock (such as PostgreSQL <code>pg_try_advisory_lock</code>), two backfill workers can launch concurrently (just like the duplicate release race on <code>cuongthai.com</code> on 19–20/08/2026!).</li>
</ol>

<div class="callout warn"><p><strong>Reconciling a live moving table (not a frozen snapshot):</strong> Demo 2 below runs reconciliation on a quiet dataset to make the diff logic transparent. On a real table receiving continuous writes, reading Old and then New milliseconds apart will produce <em>false-positive diffs</em> on in-flight rows and can still miss skew that lands right after the cursor passes. In production, a reconciler (1) compares by <code>version</code> and re-reads suspect rows before repairing, (2) <strong>skips or defers rows modified within the last <code>N</code> seconds</strong> (e.g., 5–30s settle window) so normal dual-writes land first, (3) scans in both directions (Old &rarr; New and New &rarr; Old for ghost rows), and (4) runs <strong>continuously throughout Phase 3 and Phase 4</strong> — using &ldquo;persistent drift converging to 0 across consecutive passes&rdquo; as the phase-transition gate rather than a one-shot frozen 100% check.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating both stores as &ldquo;dual-masters&rdquo; at the same time.</strong> Beginners often think dual-write means &ldquo;half the servers write to Old, half write to New, and they sync each other.&rdquo; That creates split-brain conflicts, divergent sequences, and impossible rollbacks. During Phases 1–4, <strong>Old Store is the single authoritative Primary</strong> and New Store is strictly a derived shadow copy. At Phase 5, you flip authority cleanly so <strong>New Store becomes the single Primary</strong>. Never run two independent sources of truth for the same row.</p></div>

<p>Below is the production PostgreSQL SQL pattern combining an advisory lock (so two backfill workers cannot race), keyset cursor pagination, and a version-guarded upsert <em>(illustrative PostgreSQL syntax — not executed directly here because the authoring environment runs <code>node:sqlite</code>; the exact version-guarded upsert and checkpointed keyset cursor run live in Demo 2 right below)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL pattern (not run directly here; equivalent SQLite logic runs in Demo 2)</span>
<span class="tok-comment">-- 1. Prevent two backfill workers from running simultaneously (single-flight lock)</span>
SELECT pg_try_advisory_lock(hashtext(&#39;backfill:loans_v1_to_v2&#39;));

<span class="tok-comment">-- 2. Read next batch via indexed keyset cursor (O(log N), never OFFSET!)</span>
SELECT id, student_id, equipment_id, status, qty, version, updated_at, deleted_at
FROM loans_v1
WHERE id &gt; $1
ORDER BY id ASC
LIMIT 500;

<span class="tok-comment">-- 3. Idempotent version-guarded upsert: stale backfill snapshot CANNOT overwrite fresher live dual-write</span>
INSERT INTO loans_v2 (loan_id, student_id, equipment_id, status_code, qty, version, updated_at, deleted_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
ON CONFLICT (loan_id) DO UPDATE SET
  student_id   = EXCLUDED.student_id,
  equipment_id = EXCLUDED.equipment_id,
  status_code  = EXCLUDED.status_code,
  qty          = EXCLUDED.qty,
  version      = EXCLUDED.version,
  updated_at   = EXCLUDED.updated_at,
  deleted_at   = EXCLUDED.deleted_at
WHERE EXCLUDED.version &gt; loans_v2.version;</code></pre>

<h3>4. Live proof on two physical SQLite databases: reproduce the backfill overwrite bug, then run all 5 phases safely</h3>
<p>Reading about race conditions is easy; watching your own database silently corrupt a row and then watching the version guard block that corruption is what makes it stick forever. In <code>chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs</code>, we create <strong>two physically separate SQLite database files</strong> (<code>legacy-store.db</code> and <code>new-store.db</code> in a temporary folder cleaned up in <code>finally</code>) and run two experiments back to back:</p>
<ul>
  <li><strong>Experiment A (Naive Backfill):</strong> Proves how <code>INSERT OR REPLACE</code> without a version guard silently downgrades loan <code>#42</code> on <code>new-store.db</code> from <code>RETURNED (v2)</code> back to <code>BORROWED (v1)</code> while <code>legacy-store.db</code> holds <code>RETURNED (v2)</code>.</li>
  <li><strong>Experiment B (Full 5-Phase Migration):</strong> Turns on dual-write (injecting realistic transient secondary timeouts on <code>#77</code> and soft-deleted tombstone <code>#88</code>), runs a <strong>resumable keyset backfill</strong> that deliberately crashes at <code>id = 80</code> and resumes from <code>migration_checkpoints</code> without rescanning row 1, blocks the stale <code>v1</code> write to <code>#42</code> (<code>stale_blocked=1</code>), then simulates post-backfill mutations on <code>#77</code> (<code>OVERDUE, v3</code>) and <code>#88</code> (<code>CANCELLED/tombstone, v3</code>) with dual-write timeouts plus an orphan ghost row <code>#999</code> in <code>new-store.db</code>. Next, the <strong>bidirectional Reconciler</strong> detects and repairs both the 2 drifted rows and the extra ghost row (<code>0</code> diffs, <code>0</code> extras on the quiet demo dataset), runs <strong>Shadow Read &rarr; Canary Read (25%) &rarr; 100% Read Cutover</strong> via deterministic feature-flag bucketing (measuring real <code>client_errors</code>, with an automatic circuit-breaker drill via <code>SIMULATE_NEW_READ_ERROR=1</code>), and finally flips Primary Writer to <code>new-store.db</code>. By default, Phase 5 <strong>intentionally cuts the bridge (<code>reverseDualWrite=false</code>)</strong> so you can see <code>#150</code> freeze on <code>legacy-store.db</code> (the point of no return); in Practice Step 3 you will enable <code>REVERSE_DUAL_WRITE=1</code> to see Phase 5A keep <code>legacy-store.db</code> updated!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs</span>
<span class="tok-comment">// Conditional upsert on SQLite (same invariant as PostgreSQL)</span>
const guardedUpsertNew = newDb.prepare(&#96;
  INSERT INTO loans_v2 (loan_id, student_id, equipment_id, status_code, qty, version, updated_at, deleted_at, source_origin)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(loan_id) DO UPDATE SET
    student_id = excluded.student_id,
    equipment_id = excluded.equipment_id,
    status_code = excluded.status_code,
    qty = excluded.qty,
    version = excluded.version,
    updated_at = excluded.updated_at,
    deleted_at = excluded.deleted_at,
    source_origin = excluded.source_origin
  WHERE excluded.version &gt; loans_v2.version
&#96;);</code></pre>

<p>Real output from running Demo 2 on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== THI NGHIEM A: BACKFILL NGAY THO (KHONG VERSION GUARD, KHONG DOI SOAT) ===
Dong #42 tren Legacy (su that): status=RETURNED, version=2
Dong #42 tren New Store (bi de): status=BORROWED, version=1, origin=naive_backfill
=&gt; HAU QUA: Backfill ngay tho am tham ha cap du lieu song tu RETURNED (v2) ve BORROWED (v1) ma khong bao loi!

=== THI NGHIEM B: DI CHUYEN 5 PHA CHUAN (VERSION GUARD + CHECKPOINT + DOI SOAT + FLAG) ===
-- Pha 1: Bat Dual-Write (Legacy = Primary, New = Secondary) --
Ghi song trong Pha 1: #42=RETURNED(v2), #77=RETURNED(v2, secondary timeout), #88=CANCELLED(tombstone, secondary timeout) | dual_write_errors=2
-- Pha 2: Keyset Backfill (batch=40) + gia lap worker sap o id=80 va chay tiep tu checkpoint --
Lan chay 1: worker sap tai last_id=80 (da xong 2 lo). Khoi dong lai tu checkpoint...
Lan chay 2: hoan tat tai last_id=200 (tong 5 lo, khong quet lai tu 0) | backfill_written=199 | stale_blocked=1
Kiem tra dong #42 sau Backfill: status=RETURNED, version=2, origin=dual_write (KHONG BI GHI DE!)
Sau backfill: #77-&gt;OVERDUE(v3), #88-&gt;CANCELLED/tombstone(v3) [ca 2 dual-write timeout] + #999 ton du o New (gia lap sot hard DELETE)
-- Pha 3: Chay bo Doi soat 2 chieu (Reconciliation) phat hien lech version &amp; dong thua o New --
Doi soat lan 1: phat hien 2/200 dong lech (#77:v3!=v2, #88:v3!=v2) + 1 dong thua o New (#999) =&gt; Da sua tu dong.
Doi soat lan 2: 0/200 dong lech, 0 dong thua o New =&gt; Do khop tren tap tinh = 100.00%
-- Pha 4: Dark/Shadow Read -&gt; Chuyen doc tung nac bang Feature Flag --
4A. Shadow Read (tra ket qua tu Legacy, so ngam voi New): khop 100/100 (100.00%)
4B. Canary Read (muc tieu 25%): New=22, Legacy=78, Circuit-Breaker tu dong=false (fallback=0, client_errors=0)
4C. Read Cutover 100%: New=100/100, client_errors=0, san sang dao quyen ghi chinh.
-- Pha 5: Dao Primary Writer sang New Store &amp; Tat ghi sang Legacy (co y cat cau) --
Sau khi dao quyen ghi (reverseDualWrite=false): #150 tren Legacy dong bang o BORROWED(v1); #150 tren New Store la RETURNED(v2, origin=new_primary)
TAT CA BAT BIEN DI CHUYEN 5 PHA KHOP 100%: true</div>

<p>Look closely at three details in that output: (1) Right after backfill copied <code>v2</code> of <code>#77</code> and <code>#88</code>, the printed line <code>Sau backfill: #77-&gt;OVERDUE(v3), #88-&gt;CANCELLED/tombstone(v3)</code> shows live updates advancing Legacy to <code>v3</code> while dual-write timed out (plus ghost row <code>#999</code> in New); Phase 3&#39;s <strong>bidirectional reconciler</strong> caught both <code>#77:v3!=v2, #88:v3!=v2</code> and the extra row <code>#999</code> and healed them on the quiet demo snapshot (remember: on a live busy table, reconciliation keeps running continuously throughout Phase 4). (2) In 4B, deterministic hashing of 100 distinct student IDs placed 22 students into the 25% canary bucket (Demo 3 verifies convergence on 10,000 users), and <code>client_errors</code> is actually measured per request rather than hardcoded. Notice also the distinction between the <strong>automatic circuit breaker</strong> in Demo 2 (which trips immediately on a read error during <code>SIMULATE_NEW_READ_ERROR=1</code>) and a <strong>manual kill-switch</strong> (which an on-call engineer still needs when New Store returns wrong business data without throwing an exception). (3) In Phase 5, the default run intentionally sets <code>reverseDualWrite=false</code> so you observe <code>#150</code> freeze on <code>legacy-store.db</code>; Practice Step 3 turns on <code>REVERSE_DUAL_WRITE=1</code> so you can verify Phase 5A keeping <code>legacy-store.db</code> synchronized.</p>

<h3>5. Feature Flags: decoupling Deploy from Release — and the discipline of killing flag debt</h3>
<p>If a large migration is a water-main replacement, a <strong>Feature Flag</strong> is the system of <strong>branch valves and emergency shutoff breakers</strong>. It separates two events that beginners mistakenly glue together: <strong>Deploy</strong> (installing the new pipe/code onto servers) and <strong>Release</strong> (opening the valve so live users actually flow through the new code path). With feature flags, you can merge and deploy incomplete migration code safely dark (<code>0%</code>), enable it for internal QA first (<code>allowlist</code>), ramp deterministically <code>1% &rarr; 5% &rarr; 25% &rarr; 100%</code>, and slam the valve shut in 1 second if error rates spike — without waiting for a CI build, Docker push, or container restart.</p>

<p>Not all feature flags are alike. Confusing a temporary migration flag with a permanent ops breaker is how codebases rot. Organize every flag into <strong>4 strict categories</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Release Flag (Short-lived: 1–4 weeks)</span><span class="lz-v">Hides unfinished features deployed to <code>main</code> (trunk-based development) until ready to launch. <strong>Must have an expiration date</strong> and be deleted right after 100% launch.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Migration Flag (Lifecycle: Phases 1–5)</span><span class="lz-v">Controls <code>dual_write</code>, <code>shadow_read</code>, <code>read_cutover_pct</code>, and <code>write_authority</code> during a live migration. Deleted strictly after Phase 5 soak completes; <strong>flag name is retired forever</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Experiment / A-B Flag (Short-lived: 2–8 weeks)</span><span class="lz-v">Splits users deterministically into control vs. variant groups (e.g., EduHive booking UI v2) with an independent hash salt so experiments do not bias each other. Deleted once a winner is picked.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Ops / Kill-Switch Flag (Long-lived)</span><span class="lz-v">Permanent circuit-breaker / load-shedding switches for high-cost or fragile subsystems — like <code>cuongthai.com</code> keeping automated morning AI digest jobs <strong>OFF by default</strong> so forgetting an env var never silently drains money, or Slack throttling client boot during the <strong>22/02/2022 (&ldquo;2-22-22&rdquo;)</strong> Consul/Memcached outage.</span></div>
</div>

<h4>Real-world disaster: why stale flags and flag reuse can destroy a company (Knight Capital, 01/08/2012)</h4>
<p>According to the official SEC enforcement order <strong>SEC Release No. 34-70694</strong> (Administrative Proceeding File No. 3-15570, October 16, 2013; official PDF at <code>https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf</code>), in late July 2012 Knight Capital Americas LLC manually deployed new trading code for the NYSE Retail Liquidity Program across <strong>8 servers</strong> in its SMARS routing system — and accidentally missed updating the <strong>8th server</strong>. Worse, instead of creating a brand-new feature flag, developers had <strong>repurposed an old flag name</strong> previously used for <em>&ldquo;Power Peg,&rdquo;</em> a legacy market-making algorithm discontinued back in 2003 whose dead code had never been deleted (and whose internal stop-counter had been moved during a 2005 refactor). When the market opened on <strong>August 1, 2012</strong> and the flag was turned on, 7 servers ran the new code — while the 8th server awoke the broken, dead Power Peg code, flooding the market with erroneous orders for <strong>45 minutes</strong> and causing over <strong>$460 million in trading losses</strong>.</p>
<p><strong>Three ironclad lessons from Knight Capital (2012) and Slack (22/02/2022):</strong> (1) <strong>Never reuse a retired feature flag name</strong> — maintain a permanent blocklist of retired keys in CI; (2) <strong>Delete dead flag branches on a strict expiration date</strong> — every temporary flag creates an extra code path and test combinations grow exponentially as <code>2<sup>N</sup></code>; (3) <strong>Always default flags to the safe state (Fail-Safe Default)</strong> so a missing config, outdated node, or unreachable flag service fails safely instead of unleashing unintended writes or charges.</p>

<table>
  <thead>
    <tr>
      <th>Flag Type</th>
      <th>Max Lifetime</th>
      <th>Fail-Safe Default</th>
      <th>Who Flips It</th>
      <th>Cleanup Rule</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Release Flag</strong></td>
      <td>1–4 weeks</td>
      <td><code>false</code> (feature hidden)</td>
      <td>Product / Feature owner</td>
      <td>Delete flag + old branch within 14 days of 100% rollout</td>
    </tr>
    <tr>
      <td><strong>Migration Flag</strong></td>
      <td>Duration of Phases 1–5</td>
      <td><code>legacy</code> (old primary)</td>
      <td>Migration lead / On-call</td>
      <td>Delete after Phase 5 soak; add key to <code>RETIRED_FLAG_KEYS</code></td>
    </tr>
    <tr>
      <td><strong>Experiment (A/B)</strong></td>
      <td>2–8 weeks</td>
      <td><code>control</code></td>
      <td>Product / Data</td>
      <td>Remove losing branch immediately after decision</td>
    </tr>
    <tr>
      <td><strong>Ops / Kill-Switch</strong></td>
      <td>Permanent (reviewed quarterly)</td>
      <td>Safe degraded mode / <code>OFF</code> for costly jobs</td>
      <td>SRE / On-call engineer</td>
      <td>Keep permanently, test quarterly in Game Day drills</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Bucketing with <code>Math.random()</code> or hashing without a per-flag salt.</strong> Never decide canary membership with <code>Math.random() &lt; 0.25</code>: the same student will flip-flop between Legacy Store and New Store on every page refresh, making bugs impossible to reproduce and breaking read-your-own-writes! Always hash deterministically with <code>SHA-256(flagKey + &quot;:&quot; + entityId)</code> into basis points (<code>0..9999</code>). Including <code>flagKey</code> as a salt guarantees two critical properties: (1) <strong>Monotonicity</strong> — ramping <code>10% &rarr; 25% &rarr; 50%</code> strictly adds new users without dropping anyone already inside 10%; (2) <strong>Statistical independence</strong> — two separate flags at 25% overlap on only ~6.25% of users instead of always hammering the exact same unlucky 25% cohort!</p></div>

<p>In <code>chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code>, we implement both a zero-dependency deterministic feature-flag engine (with basis-point hashing, allowlist, kill-switch precedence, and corrupt-config fail-safe) and a <strong>Flag-Debt CI Linter (<code>F01</code>–<code>F06</code>)</strong> that enforces expiration dates and permanently blocks reused retired flag names:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</span>
<span class="tok-comment">// Deterministic basis-point bucketing (0..9999 =&gt; 0.01% resolution) + Kill-Switch precedence</span>
function bucketBps(flagKey, entityId) {
  const digest = crypto.createHash(&#39;sha256&#39;).update(&#96;&#36;{flagKey}:&#36;{entityId}&#96;).digest();
  return digest.readUInt32BE(0) % 10000;
}

function evaluateFlag(flagConfig, entityId) {
  if (!flagConfig || typeof flagConfig !== &#39;object&#39; || typeof flagConfig.fallback === &#39;undefined&#39;) {
    return { value: false, reason: &#39;CORRUPT_CONFIG_FAIL_SAFE&#39; };
  }
  if (flagConfig.killSwitch === true) return { value: flagConfig.fallback, reason: &#39;KILL_SWITCH_ACTIVE&#39; };
  if (Array.isArray(flagConfig.allowlist) &amp;&amp; flagConfig.allowlist.includes(entityId)) {
    return { value: true, reason: &#39;ALLOWLIST&#39; };
  }
  const thresholdBps = Math.round((flagConfig.rolloutPct ?? 0) * 100);
  const bps = bucketBps(flagConfig.key, entityId);
  return { value: bps &lt; thresholdBps, reason: bps &lt; thresholdBps ? &#96;BUCKET_IN(&#36;{bps}&lt;&#36;{thresholdBps})&#96; : &#96;BUCKET_OUT(&#36;{bps}&gt;=&#36;{thresholdBps})&#96; };
}</code></pre>

<p>Real output from running Demo 3 on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== PHAN A: BO DANH GIA FEATURE FLAG TAT DINH &amp; TINH DON DIEU (10,000 USER) ===
Muc 10%: 930/10000 (9.30%)
Muc 25%: 2432/10000 (24.32%) | User bi roi khi tang 10%-&gt;25%: 0
Muc 50%: 4971/10000 (49.71%) | User bi roi khi tang 25%-&gt;50%: 0
Kiem doc lap 2 co khac salt (25% x 25%, ly thuyet ~6.25%): trung nhau 630/10000 (6.30%)
Allowlist (&#39;qa-khanh&#39;): value=true (ALLOWLIST)
Kill-Switch bat (&#39;qa-khanh&#39; cung bi cat): value=false (KILL_SWITCH_ACTIVE)
Cau hinh hong (null): value=false (CORRUPT_CONFIG_FAIL_SAFE)

=== PHAN B: CONG KIEM DINH NO CO TINH NANG (FLAG-DEBT LINTER F01..F06) ===
[DAT ] mig.loans_v2.read_cutover
[DAT ] ops.ai_morning_digest
[LOI ] mig.old_wallet_dual_write =&gt; F04: co qua han tu 2026-03-01 (can don bo)
[LOI ] legacy.power_peg_router =&gt; F01: thieu owner chiu trach nhiem | F03: co tam thoi bat buoc co expiresAt | F05: thieu gia tri fallback fail-safe | F06: CAM tai su dung ten co da khai tu (rui ro kich hoat ma chet)
Tong ket Flag-Debt Linter (ngay tham chieu 2026-12-14): 2/4 dat, 2 vi pham.</div>

<p>Notice how every mathematical invariant holds in real execution: <code>0</code> users dropped when ramping <code>10% &rarr; 25% &rarr; 50%</code>, two differently salted 25% flags overlap on <code>6.30%</code> (right next to theoretical <code>6.25%</code>), Kill-Switch overrides even the QA allowlist immediately, corrupt config falls back safely to <code>false</code>, and the Flag-Debt Linter catches both the 9-month-overdue migration flag and the forbidden reuse of <code>legacy.power_peg_router</code>!</p>

<h3>6. Attacker &amp; operational-failure lens, plus 5 &ldquo;What if…?&rdquo; scenarios</h3>
<p>Migrations and feature flags temporarily double the moving parts of your system — which means they also open three favorite attack and failure surfaces:</p>
<ol>
  <li><strong>Client-Side Flag Tampering &amp; Unprotected v2 Endpoints:</strong> Never ship the entire raw list of unreleased feature flags to the browser JavaScript bundle, and never trust a client-supplied header like <code>X-Use-New-Store: true</code>. Attackers inspect frontend bundles to discover hidden admin/beta endpoints (e.g., <code>/api/v2/loans</code>) that may lack rate limits or RBAC checks during early rollout. <strong>Defense:</strong> Evaluate flags strictly server-side, send only the final evaluated booleans the UI actually needs, and apply identical auth/RBAC/rate-limit middleware to both v1 and v2 routes.</li>
  <li><strong>Backfill Side-Effect Leakage &amp; Production Environment Mix-ups:</strong> A common mistake is to run dev/test code with real storage keys and email credentials: junk objects land in the production bucket and real emails go out. During a migration, if your backfill worker triggers ORM hooks or domain events without an explicit <code>isBackfill: true</code> guard, replaying 1 million historical rows will blast 1 million duplicate emails/webhooks to real users and payment providers! <strong>Defense:</strong> Suppress all external side-effects in backfill code paths, require explicit target-cluster confirmation tokens, and enforce sandbox storage/email outside production.</li>
  <li><strong>Dual-Write / Shadow-Read Cascading Overload:</strong> If your new store slows down or hangs while dual-write or shadow-read shares the same Node.js connection pool or lacks a tight timeout, every request to the healthy legacy store piles up waiting for the unhealthy secondary store — turning a safe migration into a full outage. <strong>Defense:</strong> Isolate connection pools, put a short timeout (e.g., 50–150 ms) on secondary/shadow calls, run shadow comparisons off the critical response path, and wire an automatic circuit breaker / kill-switch.</li>
</ol>

<h4>5 &ldquo;What if…?&rdquo; scenarios you will hit in real life</h4>
<ul>
  <li><strong>What if two seniors argue for 45 minutes in a Design Review without reaching consensus?</strong> Do not schedule three more endless meetings. Name a single decision owner (&ldquo;Disagree and Commit&rdquo;), define a strict time-boxed 2-day spike to measure the contested assumption (e.g., benchmark query latency on 1M synthetic rows), then lock the choice in an ADR with a concrete Reversibility Trigger (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</li>
  <li><strong>What if a serious bug appears in Phase 4 when 50% of reads are already on New Store — and what about stale reads during canary?</strong> Flip the manual Kill-Switch (<code>killSwitch = true</code> or <code>readCanaryPct = 0</code>) immediately. Within seconds, 100% of reads return to Legacy Store with <strong>zero data loss</strong> in the authoritative store, because Legacy Store is still the Primary Writer receiving every single write. However, remember the subtle Phase 4 risk shown by case <code>#77</code>: if a dual-write to New Store times out while a user is inside the canary cohort, that user can immediately read stale data from New Store (e.g., returning equipment and still seeing <code>BORROWED</code> — a <em>read-your-own-writes</em> violation). Therefore: (1) only step up canary percentages while <code>dual_write_errors == 0</code> and reconciliation lag is below your threshold, and (2) pin recently mutated rows or the writing user/session (e.g., a short-TTL Redis key or session marker) to keep reading from Legacy Store until reconciliation catches up.</li>
  <li><strong>What if a serious bug appears in Phase 5 <em>after</em> you already flipped Primary Writer to New Store and stopped writing to Legacy?</strong> Now you <strong>cannot</strong> blindly flip reads back to Legacy — Legacy has missed every write since the cutover timestamp! For mission-critical tables (payments, bookings), insert a <strong>Phase 5A Reverse Dual-Write</strong> window (New Store is Primary, reverse-syncing to Legacy for 3–7 days) before stopping Legacy writes completely; otherwise your only safe path is roll-forward or running a reverse backfill.</li>
  <li><strong>What if you have to run a large backfill on a single 6 GB VPS like <code>cuongthai.com</code> with no read replica?</strong> Cut batch sizes down (e.g., 100–200 rows every 500–2,000 ms). The VPS disk previously ran out of space during a Next.js build on <strong>18/08/2026</strong> (<code>no space left on device</code>, dropping to 1.8 GB free); running a large backfill that adds heavy WAL and MVCC dead tuples on that same PostgreSQL disk will hit the exact same ceiling, so continuously monitor free disk space and run periodic manual <code>VACUUM</code> between chunks if you are updating rows in place!</li>
  <li><strong>What if your external Feature Flag service (LaunchDarkly / Unleash / Redis) goes down during peak traffic?</strong> Your backend must <strong>never</strong> make a blocking network call to a flag server on every HTTP request. Standard SDKs stream or poll updates into an <strong>in-memory local snapshot</strong> inside each app instance; if the flag server disappears, evaluation continues in microseconds from the last good snapshot — and on cold start with no snapshot, every flag uses its hardcoded <code>fallback</code> (Fail-Safe Default).</li>
</ul>

<h3>7. How companies actually do this</h3>
<p>At mature engineering teams, large migrations are never &ldquo;one developer running a bash script on Friday evening.&rdquo; They pass through five operational gates:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Design Review Sign-off</div><div class="lz-nsub">Reviewer verifies all 6 categories, backfill IOPS budget, version-guard invariant, and explicit rollback criteria before coding starts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Staging Runbook &amp; Rollback Game Day</div><div class="lz-nsub">Execute the entire 5-phase runbook — including deliberately tripping the Kill-Switch — on staging with production-like row counts before touching prod.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Control Plane + Parity Dashboard</div><div class="lz-nsub">Wire live metrics on one screen: <code>dual_write_errors</code>, <code>backfill_rows_per_sec</code>, DB CPU/IOPS, replication lag, <code>reconciliation_diffs</code>, and <code>shadow_read_mismatches</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Soak Window Before Point of No Return</div><div class="lz-nsub">Hold at 100% reads on New Store (and reverse dual-write on critical tables) through at least one full business cycle (e.g., Monday morning peak or billing close) before stopping Old.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Decommission + Flag-Debt Cleanup</div><div class="lz-nsub">Archive Old Store snapshot, drop dead dual-write branches, add retired flag keys to CI blocklist (<code>F06</code>), and close the migration ADR.</div></div></div>
</div>

<p>In a real <strong>Node.js / Express + TypeScript</strong> backend (the stack used on <code>cuongthai.com</code>), you inject an in-memory cached Flag Service once at startup (backed by Redis pub/sub, Unleash, or a versioned config file) and evaluate migration flags inside the repository adapter — never scattering raw <code>process.env</code> checks across 30 controllers <em>(illustrative TypeScript integration — not executed directly here; the exact flag evaluation and CI linter run live in Demo 3 above)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Node.js/Express + TypeScript migration repository adapter (not run directly here;</span>
<span class="tok-comment">// equivalent deterministic flag evaluator and SQLite 5-phase migration run in Demos 2 &amp; 3)</span>
interface LoanMigrationFlags {
  writeAuthority: &#39;legacy&#39; | &#39;new&#39;;
  dualWriteToNew: boolean;
  readMode: &#39;legacy&#39; | &#39;shadow_compare&#39; | &#39;canary&#39; | &#39;new_only&#39;;
  readCanaryPct: number;
  killSwitchToLegacy: boolean;
}

export async function getLoanById(loanId: number, userId: string, flags: LoanMigrationFlags) {
  if (flags.killSwitchToLegacy || flags.readMode === &#39;legacy&#39;) {
    return legacyLoanRepo.findById(loanId);
  }
  if (flags.readMode === &#39;shadow_compare&#39;) {
    const legacyRow = await legacyLoanRepo.findById(loanId);
    <span class="tok-comment">// Fire-and-forget bounded shadow compare so New Store never slows down live users</span>
    void compareShadowAsync(loanId, legacyRow, { timeoutMs: 100 });
    return legacyRow;
  }
  const routeToNew =
    flags.readMode === &#39;new_only&#39; || bucketBps(&#39;mig.loans_v2.read_cutover&#39;, userId) &lt; flags.readCanaryPct * 100;
  return routeToNew ? newLoanRepo.findById(loanId) : legacyLoanRepo.findById(loanId);
}</code></pre>

<p><strong>If you work on Spring Boot / Java</strong> (common in enterprise teams): the exact same architecture maps to <strong>Unleash Java SDK</strong> or <strong>Togglz</strong> (polling/streaming flag state into local JVM memory so reads take nanoseconds) paired with two Spring Data repositories behind a single <code>LoanMigrationFacade</code> service, plus a <strong>GitHub Actions CI check</strong> invoking your Flag-Debt Linter on your repository&#39;s real flag registry file (e.g., <code>config/flags.json</code>) on every pull request so expired flags cannot pile up silently. Note that our Demo 3 script defaults to a hardcoded <code>dirtyRegistry</code> so you can watch exit code <code>1</code> locally; in real CI you pass the repo&#39;s JSON file (<code>FLAGS_FILE=config/flags.json</code>) into the exact same <code>lintFlagRegistry()</code> function:</p>

<pre><code class="language-yaml"><span class="tok-comment"># Illustrative GitHub Actions gate reading your repo&#39;s real flag registry file (config/flags.json).</span>
<span class="tok-comment"># Note: running Demo 3 without FLAGS_FILE or CLEAN_ONLY=1 lints its hardcoded dirtyRegistry demo data and always exits 1!</span>
name: Flag Debt &amp; Retired Key Gate
on: [pull_request]
jobs:
  flag-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Reject expired flags and reused retired flag keys
        run: CI_CHECK=1 FLAGS_FILE=config/flags.json node chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code></pre>

<p><strong>Outsourcing vs. Product note:</strong> On client outsourcing projects, customers sometimes ask for a Sunday 02:00 AM maintenance window for migrations. Even when a downtime window is permitted, proposing a <strong>resumable keyset backfill + automated reconciliation script + feature-flag kill-switch</strong> shows senior-level maturity: if the migration hits a surprise at 03:30 AM, you can abort cleanly in 60 seconds instead of missing the 06:00 AM reopen deadline!</p>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>(Intern / Fresher) How is a feature flag different from an environment variable (<code>.env</code>), and why can&#39;t you use <code>.env</code> for a 1% &rarr; 10% &rarr; 100% rollout?</strong>
    <ul>
      <li><em>Model answer:</em> Changing <code>.env</code> usually requires restarting or redeploying containers and flips all users on that instance at once (0% or 100%). A feature flag evaluates dynamically in memory from a live config/control plane, supports allowlists and deterministic per-user percentage rollouts (<code>1% &rarr; 10% &rarr; 100%</code>), and gives an instant kill-switch without redeploying.</li>
      <li><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why must percentage bucketing hash <code>flagKey + userId</code> instead of calling <code>Math.random()</code>?&rdquo; &rarr; For stickiness (same user stays on the same experience), monotonicity during ramp-up, and independence between simultaneous flags.</li>
      <li><em>Common trap:</em> Saying &ldquo;feature flags call a REST API on every user request&rdquo; — that adds network latency and turns the flag server into a single point of failure; real SDKs cache locally in memory with a fail-safe fallback.</li>
    </ul>
  </li>
  <li><strong>(1–2 years) Why shouldn&#39;t you migrate a live 10-million-row table using one <code>INSERT INTO new_table SELECT * FROM old_table</code> query?</strong>
    <ul>
      <li><em>Model answer:</em> A single giant statement saturates DB write IOPS (triggering write amplification across heap, indexes, and WAL), spikes replication lag, holds long transactions that block PostgreSQL <code>VACUUM</code> cleanup, cannot resume if it fails at 85%, and still misses live writes arriving after the snapshot starts. Instead, use dual-write first, then throttled keyset backfill with checkpoints.</li>
      <li><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why keyset pagination (<code>WHERE id &gt; last_id</code>) instead of <code>LIMIT/OFFSET</code>?&rdquo; &rarr; <code>OFFSET</code> scans and discards all preceding rows on every batch (<code>O(N&sup2;)</code> total work), whereas an indexed keyset cursor stays <code>O(log N)</code> per batch.</li>
      <li><em>Common trap:</em> Suggesting &ldquo;run it at 2 AM&rdquo; without calculating IOPS budget or handling concurrent live writes and crash resume.</li>
    </ul>
  </li>
  <li><strong>(2–3 years) While Dual-Write and Backfill run concurrently on mutable rows, how do you prevent stale backfill from overwriting newer updates — and how do you prove both stores match before cutting over reads?</strong>
    <ul>
      <li><em>Model answer:</em> First ensure Phase 0 is done: audit all write paths to the old table and enforce a monotonic <code>version</code> via a DB <code>BEFORE UPDATE</code> trigger (or DB-managed <code>updated_at</code>/LSN), then guard every upsert with <code>ON CONFLICT DO UPDATE ... WHERE excluded.version &gt; target.version</code> so older backfill snapshots become no-ops. Convert hard deletes into soft-delete tombstones (or CDC delete events), then run a continuous bidirectional Reconciliation verifier (skipping rows updated within the last N seconds to avoid false diffs on live writes, and checking extra ghost rows in New) until drift converges to 0, followed by Dark/Shadow Reads and gated canary ramp (<code>dual_write_errors == 0</code>, pinning recently written rows/users to Old for read-your-own-writes).</li>
      <li><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;What if a serious bug appears in Phase 4 at 50% read cutover vs. Phase 5 after stopping old writes?&rdquo; &rarr; Phase 4 rolls back instantly via kill-switch with zero data loss because Old is still Primary Writer; Phase 5 requires reverse dual-write (or roll-forward/reverse backfill) because Old has stopped receiving new writes.</li>
      <li><em>Common trap:</em> Forgetting missed deletes or assuming dual-write is 100% atomic across two separate databases (ignoring partial failure when Store B times out).</li>
    </ul>
  </li>
  <li><strong>(Senior / Staff) You are reviewing a teammate&#39;s design doc for a major live database migration. What are the first 5 questions you ask — and what makes you block approval?</strong>
    <ul>
      <li><em>Model answer:</em> (1) Which store is the single authoritative Primary at every phase? (2) What is the backfill IOPS budget, keyset checkpoint plan, and Phase 0 version-guard trigger against stale overwrites? (3) How are deletes and partial dual-write failures continuously reconciled until persistent drift converges to 0? (4) What exact metric triggers an automatic circuit-breaker or manual kill-switch during read cutover, and have we practiced rollback on staging? (5) When is the point of no return (stopping old writes), and what is the cleanup date for all migration flags? I block approval if there is no rollback plan, no reconciliation proof, or any destructive <code>DROP</code> mixed into the same deploy as code rollout.</li>
      <li><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;How do you stop feature flags from turning into a Knight Capital-style disaster two years later?&rdquo; &rarr; Enforce mandatory owners, expiration dates, fail-safe defaults, and a permanent retired-key blocklist in CI.</li>
      <li><em>Common trap:</em> Focusing only on database syntax or arguing about which framework is cooler instead of checking data invariants, blast radius, and rollback safety.</li>
    </ul>
  </li>
</ol>

<h3>9. Run it step by step on your machine</h3>
<p>All three demos use pure Node.js built-ins (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:fs</code>, <code>node:os</code>) — zero external packages, zero network ports, works on macOS, Windows, and Linux. On Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> runs without flags (if you are on Node 22.5–22.12, add <code>--experimental-sqlite</code> right after <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Backfill IOPS sizing, blast-radius math, and design-review catch cost</span>
node chay/sysd-12-4-review-migration/01-uoc-luong-backfill-va-review.mjs

<span class="tok-comment"># 2. Two physical SQLite DBs: reproduce stale backfill overwrite, then run full 5-phase migration</span>
node chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs

<span class="tok-comment"># 3. Deterministic SHA-256 feature-flag engine + Flag-Debt CI Linter (F01..F06)</span>
node chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Resize backfill for a smaller VPS:</strong> Run <code>TOTAL_ROWS=25000000 DB_MAX_IOPS=2000 LIVE_PEAK_IOPS=1000 DEV_RATE_VND=300000 node chay/sysd-12-4-review-migration/01-uoc-luong-backfill-va-review.mjs</code>. Notice how profile #3 (<code>250 rows/s</code>), which was safe before, now jumps to <code>81.3%</code> (<code>VUOT NGUONG 80%</code>) — leaving only profile #4 (<code>100 rows/s</code>, <code>62.5%</code>) or the adaptive schedule (<code>144 rows/s</code> peak / <code>520 rows/s</code> off-peak, <code>~22.11h</code> from 22:00) safe.</li>
  <li><strong>Drill the Phase 4 automatic Circuit-Breaker:</strong> Run <code>SIMULATE_NEW_READ_ERROR=1 node chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs</code>. Verify that the moment a read on <code>new-store.db</code> errors during the 25% canary, the automatic circuit breaker trips (<code>Circuit-Breaker tu dong=true</code>, <code>fallback=1</code>, <code>client_errors=0</code>), all remaining reads fall back to <code>legacy-store.db</code>, and Phase 5 is automatically aborted. (Remember: in production you also keep a <em>manual kill-switch</em> for subtle logic bugs that do not throw read exceptions.)</li>
  <li><strong>Test Phase 5A Reverse Dual-Write (keeping rollback open):</strong> Run <code>REVERSE_DUAL_WRITE=1 node chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs</code>. Compare Phase 5 against the default run: now <code>new-store.db</code> is Primary Writer (<code>#150 RETURNED v2, origin=new_primary</code>), AND <code>legacy-store.db</code> is <strong>still updated</strong> to <code>RETURNED(v2)</code> instead of freezing at <code>BORROWED(v1)</code> — proving how a 3–7 day reverse dual-write soak window keeps rollback alive for critical tables.</li>
  <li><strong>Test the Flag-Debt CI Gate exit codes:</strong> Run <code>CI_CHECK=1 node chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code> followed by <code>echo $?</code> (Linux/macOS) or <code>$LASTEXITCODE</code> (PowerShell) and confirm exit code <code>1</code> blocking the PR on the hardcoded dirty demo data (<code>F04</code> expired flag + <code>F06</code> reused retired flag key). Then run <code>CI_CHECK=1 CLEAN_ONLY=1 node chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code> (or point <code>FLAGS_FILE=...</code> at your own clean JSON file) and confirm exit code <code>0</code>.</li>
  <li><strong>Upgrade your LabFlow Design Doc for Lab 12.5 &amp; Capstone 13.4:</strong> Open your LabFlow design doc from Lesson 12.1 and add a 10-line <em>Migration &amp; Feature-Flag Plan</em> table covering: (a) Phase 0 writer audit &amp; version trigger, (b) Primary Writer per phase, (c) continuous reconciliation &amp; RYOW rule, (d) circuit-breaker + manual kill-switch triggers, and (e) flag expiration date.</li>
</ol>
<p><strong>Done when:</strong> Step 1 shows profile #3 crossing <code>81.3%</code> while the adaptive schedule stays &le; 80%; Step 2 prints <code>Circuit-Breaker tu dong=true</code> and halts before Phase 5 with <code>client_errors=0</code>; Step 3 prints <code>reverseDualWrite=true</code> with <code>#150</code> updated to <code>RETURNED(v2)</code> on both stores; Step 4 returns OS exit code <code>1</code> on the dirty demo registry and <code>0</code> with <code>CLEAN_ONLY=1</code>; and your LabFlow doc passes all 6 Design Review categories ready for <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lab 12.5</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Design Review</span><span class="v">A pre-coding architectural inspection of a written design doc to catch load, failure, data-migration, security, and rollback flaws on paper before implementation.</span></div>
  <div class="kv"><span class="k">Dual-Write</span><span class="v">Writing every live mutation to both the authoritative old store (Primary) and the new store (Secondary) during migration so new changes stay mirrored while historical data backfills.</span></div>
  <div class="kv"><span class="k">Throttled Keyset Backfill</span><span class="v">Copying historical rows in rate-limited batches ordered by an indexed cursor (<code>WHERE id &gt; last_id</code>) with persisted checkpoints so live traffic stays healthy and crashes resume cleanly.</span></div>
  <div class="kv"><span class="k">Version Guard (Stale Overwrite Protection)</span><span class="v">A conditional upsert predicate (<code>WHERE excluded.version &gt; target.version</code>) preventing a slow backfill snapshot from overwriting a fresher live dual-write.</span></div>
  <div class="kv"><span class="k">Reconciliation (Verifier)</span><span class="v">An out-of-band job running continuously in both directions (Old &harr; New) to detect and heal transient dual-write drops, missed soft-deletes, and extra ghost rows until persistent drift converges to 0.</span></div>
  <div class="kv"><span class="k">Dark Read / Shadow Read</span><span class="v">Serving users from the old store while silently reading and comparing results from the new store in the background to verify correctness and latency with zero user impact.</span></div>
  <div class="kv"><span class="k">Feature Flag &amp; Kill-Switch</span><span class="v">A runtime control mechanism decoupling code deployment from user release via deterministic sticky bucketing and instant rollback to a fail-safe default without redeploying.</span></div>
  <div class="kv"><span class="k">Flag Debt</span><span class="v">Accumulated expired or unowned feature flags and dead code branches that multiply test states (<code>2<sup>N</sup></code>) and risk catastrophic reactivation if old flag names are ever reused.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Design reviews hunt for cracks on paper, not winners in an argument:</strong> share the written doc 24–48 hours early, resolve typos asynchronously, and spend the 45-minute review strictly on the 6 high-risk categories (load/cost, failure modes, live data migration, rollback compatibility, security/abuse, and rejected alternatives).</li>
  <li><strong>Calculate backfill IOPS before touching production:</strong> leave at least 20% headroom above peak live traffic, paginate with an indexed keyset cursor (never <code>OFFSET</code>), persist checkpoints after every batch, and guard single-flight execution with a lock.</li>
  <li><strong>Never let two stores be dual-masters:</strong> start with Phase 0 (audit every writer + enforce DB-level <code>version</code>), then follow Phases 1–5 strictly — Dual-Write (Old = Primary) &rarr; Version-Guarded Backfill &rarr; Continuous Bidirectional Reconciliation (drift &rarr; 0) + Shadow Read &rarr; Gated Feature-Flag Read Cutover (instant zero-loss rollback + RYOW protection) &rarr; Flip Primary Writer (with Phase 5A reverse dual-write soak on critical tables) &rarr; Stop &amp; Archive Old.</li>
  <li><strong>Version guards and tombstones defeat silent corruption:</strong> without <code>WHERE excluded.version &gt; target.version</code> and soft-delete tombstones, concurrent live updates and deletes will silently corrupt your new store with zero SQL errors.</li>
  <li><strong>Feature flags decouple deploy from release — and require strict hygiene:</strong> evaluate locally in memory with deterministic <code>SHA-256(flagKey:entityId)</code> bucketing, enforce fail-safe defaults, delete temporary flags on expiration, and permanently block reuse of retired flag keys (the Knight Capital 2012 lesson).</li>
  <li><strong>Next up:</strong> put everything from Chapter 12 (Design Doc, ADR, Modular Monolith/Strangler Fig, Design Review &amp; 5-Phase Migration) together in <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lab 12.5 + Project Milestone 12</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-12-6-quiz">Quiz 12.6</a>, right before the LabFlow AI Capstone in Chapter 13!</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world engineering postmortem of migrating a live message store from Cassandra to ScyllaDB without shutting down the service.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 8: Release Engineering</span><span class="lc-sub">Official guidance on reproducible builds, staged rollouts, configuration separation, and safe operational releases.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 3: Embracing Risk</span><span class="lc-sub">How error budgets govern rollout velocity, when to freeze risky launches/migrations, and how to balance reliability with speed.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Production articles on automating safe hands-off deployments, blast-radius reduction, timeouts/retries, and operational readiness reviews.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Explicit Locking &amp; Advisory Locks</span><span class="lc-sub">Official reference on table lock modes and session/transaction advisory locks (<code>pg_try_advisory_lock</code>) for safe live migrations.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.4 · Tài liệu thiết kế, review và tiến hoá kiến trúc</span>
<h2>Review thiết kế và di chuyển lớn — bắt vết nứt trên giấy, rồi chuyển dữ liệu sống mà không tắt hệ thống</h2>
<p class="lead">Viết một tài liệu thiết kế sắc gọn (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>) và ghi nhật ký quyết định kiến trúc ADR (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>) chỉ thật sự phát huy tác dụng khi kế hoạch của bạn vượt qua hai cửa ải thực chiến: buổi <strong>review thiết kế (design review — thẩm định kiến trúc trước khi code)</strong> nơi kỹ sư có kinh nghiệm soi tìm vết nứt ngay trên giấy, và cuộc <strong>di chuyển lớn không gián đoạn (zero-downtime large migration)</strong> đưa hàng triệu dòng dữ liệu đang thay đổi liên tục sang kho mới trong khi người dùng vẫn bấm từng giây. Bài này trang bị cho bạn 6 nhóm câu hỏi reviewer hay hỏi nhất, kịch bản di chuyển sống 5 pha (<strong>ghi kép dual-write &rarr; nạp bù keyset hãm tốc backfill &rarr; đối soát reconciliation &rarr; chuyển đọc từng nấc &rarr; đảo quyền ghi chính &amp; tắt cũ</strong>) chạy chứng minh trực tiếp trên hai tệp SQLite tách biệt, và bảng điều khiển <strong>cờ tính năng (feature flag)</strong> có chia nhóm tất định, công tắc ngắt tức thì (kill-switch) cùng cổng CI dọn nợ cờ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork 4.2 &amp; 4.3</a> (cách viết và nhận góp ý code review), <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-7-report4-sds-review">Dự án một mình 5 vai 5.7</a> (checklist review SDS 3 mũ), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-3-khoa-va-thoi-gian">Deploy VPS 5.3 &amp; 5.5</a> (khoá bảng PostgreSQL và vị trí migration trong script deploy), <a href="/courses/prisma-orm/learn?lessonSlug=pr-11-3-migration-khi-deploy">Prisma ORM 11.3 &amp; 11.4</a> (cửa sổ hai phiên bản app chạy song song; phân biệt seed, data migration và nạp bù), <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2</a> (phân trang con trỏ keyset, trang sâu tốn như trang đầu), <a href="/courses/object-storage/learn?lessonSlug=os-8-2-sipper">Object Storage 8.2</a> (Sipper: ghi kép dual-write khi migrate), và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debug có phương pháp 10.3</a> (khái niệm cơ bản về feature flag, công tắc ngắt và rollback). Bài này không giảng lại các phần nền đó, mà đi sâu ở <strong>tầng thiết kế hệ thống</strong>: tính ngân sách IOPS cho backfill và toán vùng ảnh hưởng (blast radius), tái hiện và vá tận gốc lỗi <em>backfill cũ ghi đè dữ liệu sống</em> trên hai tệp SQLite vật lý, chạy nạp bù lưu điểm dừng (checkpoint) + đối soát 2 chiều + đọc bóng (shadow read), và tự viết bộ đánh giá feature flag SHA-256 kèm cổng CI chặn nợ cờ.</p></div>

<div class="callout warn"><p><strong>Ranh giới với các bài lân cận &amp; khoá liên quan:</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a> đã trình bày mẫu Mở rộng–Thu gọn (Expand-Contract) cho 1 cột trong cùng bảng, còn <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a> dùng Strangler Fig cho luồng ghi mới chỉ thêm (append-only). Bài 12.4 đi thẳng vào bài toán khó hơn: <strong>dữ liệu lịch sử đang bị sửa và xoá liên tục (mutable rows)</strong> cùng kỷ luật review và feature flag bao quanh nó. Phần lý thuyết phân tán và công cụ cloud sâu hơn sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-1-dual-write">Hệ thống phân tán 8.1 — Bài toán ghi kép</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-5-rfc">Software Architecture 2.5 — RFC và buổi review thiết kế</a>, <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-12-4-di-chuyen-du-lieu">Cloud Architecture 12.4 — Di chuyển CSDL (DMS &amp; Logical Replication)</a>, và <a href="/courses/incident-response/learn?lessonSlug=ir-6-2-cam-mau">Incident Response 6.2 — Cầm máu bằng feature flag</a> (cả 4 khoá này đều đang hoàn thiện).</p></div>

<p><em>EduHive trong bài này là một nền tảng học tập hư cấu cho 50 trường. Đây là ví dụ làm mẫu, các con số của nó là giả định. Còn LabFlow, dự án cuối khoá của bạn, chỉ có yêu cầu và gợi ý để bạn tự thiết kế.</em></p>

<h3>1. Buổi Design Review thật sự: 6 nhóm câu hỏi reviewer hay hỏi — và cách vượt qua không phòng thủ</h3>
<p>Nhiều bạn sinh viên hay thực tập sinh bước vào buổi <strong>design review (review thiết kế)</strong> đầu tiên với tâm thế giống buổi bảo vệ đồ án tốt nghiệp: đứng lên thuyết trình, cố cãi bằng được để không bị &ldquo;bắt lỗi&rdquo; rồi nhận điểm. Ở công ty phần mềm thật, tâm thế đó đi ngược hoàn toàn mục đích buổi họp. Hãy liên tưởng <strong>design review như buổi thẩm định bản vẽ cải tạo một cây cầu đang có xe chạy trước khi công trường được phép đổ bê tông</strong>. Người review (reviewer) không phải giám khảo muốn đánh trượt bạn — họ là cặp mắt thứ hai đi tìm vết nứt kết cấu ngay trên giấy, nơi sửa một dòng chữ tốn 10 phút thay vì sửa trên cây cầu thật tốn 10 tuần và làm kẹt xe cả thành phố.</p>

<p>Trước khi xem reviewer hỏi gì, hãy nắm đúng <em>cách vận hành buổi họp</em> để nó không biến thành cuộc cãi vã 90 phút về màu nút bấm:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gửi tài liệu trước &ge; 24–48 giờ</span><span class="lz-d">Gửi bản design doc phần thân chính gọn (~4–5,5 trang / &le; 2.500 từ theo trần ngân sách đọc ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>) kèm dòng <strong>Review Ask (yêu cầu review rõ ràng)</strong>: mục nào cần ký duyệt, mục nào đã chốt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Quét bình luận bất đồng bộ</span><span class="lz-d">Reviewer góp ý trực tiếp trên tài liệu. Tác giả sửa lỗi câu chữ, làm rõ số liệu, rồi gom đúng 3–5 điểm đánh đổi lớn chưa ngã ngũ để đưa vào buổi họp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Họp tập trung 45 phút</span><span class="lz-d">Vì mọi người đã đọc trước ở Bước 1–2, không đọc lại tài liệu thành tiếng mà dành trọn 45 phút <strong>chỉ bàn</strong> rủi ro chưa chốt, điểm hỏng và bất biến dữ liệu (chỉ dành 10–15 phút đầu đọc im lặng nếu nhóm theo kiểu <em>chưa</em> gửi tài liệu trước giờ họp).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Phân loại góp ý &amp; chốt người giữ</span><span class="lz-d">Gắn nhãn mọi ý kiến còn mở thành <em>Blocker (chặn — phải sửa trước khi code)</em>, <em>Follow-up (việc sau — tạo ticket)</em>, hoặc <em>Nit (góp ý nhỏ, tuỳ chọn)</em>. Ghi rõ ai chịu trách nhiệm từng blocker.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khoá quyết định vào ADR</span><span class="lz-d">Cập nhật lại design doc theo phương án đã chốt và ghi một tệp ADR ngắn (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>) cho mọi lựa chọn khó đảo ngược.</span></div>
</div>

<p>Dù bạn đang trình bày kiến trúc LabFlow AI trước kiến trúc sư cấp cao lúc thực tập, bảo vệ đồ án nhóm, hay bước vào vòng bảo vệ dự án cuối khoá ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Bài 13.4</a>, reviewer dày dạn gần như luôn xoáy vào đúng <strong>6 nhóm câu hỏi</strong> sau. Hãy học thuộc điều họ <em>thật sự</em> đang kiểm tra bên dưới từng câu hỏi:</p>

<table>
  <thead>
    <tr>
      <th>Nhóm câu hỏi review</th>
      <th>Câu reviewer thường hỏi</th>
      <th>Điều họ thật sự đang dò</th>
      <th>Câu trả lời yếu (cờ đỏ)</th>
      <th>Câu trả lời đạt chuẩn (ví dụ EduHive)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Tải, Nút thắt &amp; Chi phí</strong></td>
      <td>&ldquo;Tải đỉnh gấp 10 lần thì chỗ nào nghẽn đầu tiên, và tốn bao nhiêu tiền/tháng?&rdquo;</td>
      <td>Bạn đã ước lượng QPS (số yêu cầu/giây), IOPS (số thao tác đọc/ghi đĩa mỗi giây), tăng trưởng đĩa và băng thông ra trước khi chọn công cụ chưa?</td>
      <td>&ldquo;Postgres và Redis nhanh lắm, sau này đông thì nâng server lên.&rdquo;</td>
      <td>&ldquo;Tải sống đỉnh 1.200 IOPS, trần an toàn 80% = 2.400 IOPS; backfill giới hạn 250 dòng/s (+625 IOPS) nên tổng tải 60,8% của 3.000 IOPS; chi phí hạ tầng tăng thêm 0 đồng.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>2. Điểm hỏng &amp; Vùng ảnh hưởng</strong></td>
      <td>&ldquo;Nếu Redis / kho mới / webhook đối tác chết ngay bây giờ, người dùng thấy gì?&rdquo;</td>
      <td>Bạn đã lập bản đồ điểm hỏng đơn, timeout, retry có jitter và chế độ suy giảm êm chưa?</td>
      <td>&ldquo;Cloud cam kết 99,99% uptime nên chắc không sập đâu.&rdquo;</td>
      <td>&ldquo;Trong lúc ghi kép, kho cũ vẫn là nguồn chính; nếu kho mới timeout sau 100 ms thì ghi log <code>dual_write_error</code>, vẫn trả 200 cho người dùng và để bộ đối soát vá sau.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>3. Toàn vẹn dữ liệu &amp; Di chuyển sống</strong></td>
      <td>&ldquo;Dữ liệu cũ chuyển sang thế nào mà không khoá bảng và không mất cập nhật đang chạy?&rdquo;</td>
      <td>Bạn có xử lý đồng thời việc sửa/xoá, chống backfill ghi đè dữ liệu mới và kiểm khớp 100% không?</td>
      <td>&ldquo;Nửa đêm tụi em chạy script copy hết dữ liệu sang bảng mới.&rdquo;</td>
      <td>&ldquo;Ghi kép trước, rồi nạp bù keyset có checkpoint và chốt <code>WHERE excluded.version &gt; target.version</code>, xoá mềm bằng tombstone, và đối soát 2 chiều liên tục tới khi số lệch dai dẳng tiến về 0 mới chuyển đọc.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>4. Tương thích &amp; Rollback (Lùi bản)</strong></td>
      <td>&ldquo;Nếu sau khi mở 2 tiếng phải rollback, bản code cũ có bị crash hay mất dữ liệu không?&rdquo;</td>
      <td>Thay đổi schema/API có tương thích ngược trong cửa sổ hai phiên bản cùng chạy không?</td>
      <td>&ldquo;Lỗi thì mình chạy <code>git revert</code> rồi deploy lại bản cũ thôi.&rdquo;</td>
      <td>&ldquo;Schema cũ giữ nguyên và vẫn nhận 100% lượt ghi xuyên suốt Pha 4; gạt công tắc kill-switch là toàn bộ lượt đọc quay về kho cũ dưới 1 phút, không mất một dòng nào.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>5. Bảo mật, Riêng tư &amp; Lạm dụng</strong></td>
      <td>&ldquo;Nếu kẻ xấu gửi lặp request 1.000 lần hoặc tự sửa feature flag trên trình duyệt thì sao?&rdquo;</td>
      <td>Phân quyền, rate limit, idempotency và ranh giới dữ liệu nhạy cảm có khoá ở server không?</td>
      <td>&ldquo;Frontend ẩn nút bấm đi rồi nên người thường không thấy đâu.&rdquo;</td>
      <td>&ldquo;Feature flag đánh giá hoàn toàn phía server; cả endpoint v1 và v2 đều gắn chung middleware RBAC (phân quyền theo vai trò) + idempotency key (khoá chống trùng lặp); job backfill bật <code>is_backfill=true</code> để tắt toàn bộ email/webhook thật.&rdquo;</td>
    </tr>
    <tr>
      <td><strong>6. Phạm vi &amp; Phương án đã loại</strong></td>
      <td>&ldquo;Sao không giữ nguyên monolith/bảng cũ rồi đánh thêm index cho gọn?&rdquo;</td>
      <td>Bạn đang thiết kế vì bài toán thật hay vì muốn ghi tên công nghệ mới vào CV?</td>
      <td>&ldquo;Thấy các công ty lớn đều tách microservices và dùng Kafka.&rdquo;</td>
      <td>&ldquo;Đã so Phương án A (index + phân vùng) với Phương án B (kho mới); A không đáp ứng cách ly nhiều trường (multi-tenant), và đã ghi Ngưỡng đổi ý trong ADR-0004.&rdquo;</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi góp ý review là công kích cá nhân, hoặc mang slide đi thuyết trình thay vì gửi tài liệu.</strong> Hai thói quen phá hỏng buổi design review nhanh nhất là: (1) xù lông cãi lại khi anh senior hỏi &ldquo;lỡ worker backfill sập ở 60% thì sao?&rdquo; rồi bịa vội một câu trả lời lơ mơ, thay vì nói thẳng <em>&ldquo;Cảm ơn anh bắt trúng chỗ hổng — em chưa thiết kế bảng checkpoint, em sẽ bổ sung keyset checkpoint và cập nhật tài liệu trước trưa mai&rdquo;</em>; (2) gửi tài liệu dài 20 trang sát giờ họp 5 phút rồi chiếu slide. Slide che giấu lỗ hổng đằng sau những chiếc hộp vẽ đẹp; văn bản đọc im lặng lôi mọi giả định yếu ra ánh sáng.</p></div>

<div class="note-ct"><strong>Liên hệ đồ án và kỳ thực tập:</strong> Khi đi thực tập, không senior nào mong sinh viên biết sẵn mọi câu trả lời ngay từ đầu. Thứ khiến bạn nổi bật ngay lập tức là bước vào buổi review với: (1) một bản mini design doc 1 trang có số liệu, (2) mục <em>Câu hỏi mở (Open Questions)</em> ghi thẳng những điểm bạn chưa chắc để xin góc nhìn, và (3) kế hoạch di chuyển + rollback rõ ràng thay vì &ldquo;đẩy lên rồi xem sao&rdquo;. Bạn sẽ trực tiếp luyện bảo vệ cấu trúc này ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Bài 13.4</a>.</div>

<h3>2. Con số trước: định cỡ Backfill, bảo vệ trần IOPS và lượng hoá vùng ảnh hưởng</h3>
<p>Một trong những cách nhanh nhất làm sập một hệ thống production đang khoẻ mạnh là đối xử với <strong>di chuyển dữ liệu lớn (large data migration)</strong> như một câu lệnh SQL thông thường. Hãy hình dung việc chuyển 10 triệu thùng hàng từ kho cũ sang kho mới trong khi xe giao hàng của khách sống vẫn ra vào cổng chính từng giây. Nếu bạn điều 50 xe tải cỡ lớn chạy ào ạt cùng lúc để chuyển xong trong 30 phút (tức chạy một câu <code>INSERT INTO new_table SELECT * FROM old_table</code> không hãm tốc), bạn bịt kín luôn cổng chính: đơn hàng của khách sống tắc cứng, khoá CSDL xếp hàng, độ trễ bản sao đọc (replication lag) vọt lên hàng phút và hệ thống cảnh báo réo khắp công ty.</p>

<p>Trước khi gõ một dòng script di chuyển nào, hãy đặt con số lên bàn cho ba đại lượng sau:</p>
<ol>
  <li><strong>Ngân sách IOPS cho Backfill (nạp bù lịch sử):</strong> Mỗi dòng dữ liệu được copy sang không chỉ tốn đúng 1 thao tác đĩa — trên CSDL B-tree như PostgreSQL, một lượt ghi phải chạm trang dữ liệu (heap), cập nhật chỉ mục khoá chính/chỉ mục phụ, và ghi nhật ký WAL (Write-Ahead Log — nhật ký ghi trước), tạo ra <strong>hệ số khuếch đại ghi (write amplification)</strong> khoảng 2–4 lần tuỳ số lượng index. Bạn phải lấy trần an toàn (thường <strong>80%</strong> tổng IOPS ghi của DB để chừa 20% dự phòng cho đỉnh tải và <code>autovacuum</code>), trừ đi IOPS giờ cao điểm của người dùng sống, rồi chia cho hệ số khuếch đại ghi để ra <strong>tốc độ backfill an toàn tối đa (dòng/giây)</strong>.</li>
  <li><strong>Thu nhỏ Vùng ảnh hưởng (Blast Radius) nhờ Feature Flag:</strong> Giả sử một lỗi đọc âm thầm lọt qua vòng test trên hệ thống 100.000 người dùng hoạt động. Nếu chuyển đổi kiểu &ldquo;một phát ăn ngay&rdquo; (Big-Bang 100%, không cờ, phải redeploy mất 90 phút + 30 phút phát hiện), toàn bộ 100.000 người chịu lỗi suốt 120 phút. Giữ nguyên cùng thời gian phát hiện 30 phút để so công bằng, nếu chuyển từng nấc bắt đầu ở <code>1%</code> kèm công tắc ngắt (kill-switch) tắt trong 1 phút (phơi nhiễm 31 phút), tổng thiệt hại theo <em>người-phút</em> giảm khoảng <strong>387 lần</strong> (<code>100.000 &times; 120 &divide; (1.000 &times; 31) &approx; 387,1&times;</code>). <em>Lưu ý quan trọng:</em> thực tế canary nhỏ (<code>1%</code>) có ít người dùng và ít tín hiệu hơn 100 lần nên lỗi âm thầm thường phát hiện <strong>chậm hơn</strong> chứ không nhanh hơn Big-Bang nếu thiếu cảnh báo tỉ lệ lỗi theo từng nhóm và lượt dò chủ động (synthetic probe).</li>
  <li><strong>Hệ số đội chi phí khi phát hiện lỗi muộn:</strong> Bắt được lỗ hổng thiếu bất biến (như quên chốt phiên bản version guard hay quên tombstone) ngay trên giấy ở buổi Design Review chỉ tốn ~2 giờ công; bắt lúc diễn tập Staging tốn ~16 giờ; để lọt lên Production giữa lúc đang backfill (trực sự cố + viết script vá dữ liệu hỏng + đối soát lại hàng triệu dòng) dễ ngốn 64+ giờ — <strong>đắt gấp 32 lần</strong>, chưa tính mất uy tín với khách hàng.</li>
</ol>

<p>Trong tệp <code>chay/sysd-12-4-review-migration/01-uoc-luong-backfill-va-review.mjs</code>, ta tính minh bạch cả ba phần (mọi giả định đều ghi đè được qua biến môi trường để bạn nhập đúng thông số VPS hay DB cloud của mình):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/sysd-12-4-review-migration/01-uoc-luong-backfill-va-review.mjs</span>
<span class="tok-comment">// Tính trần IOPS an toàn cho backfill và thời gian hoàn tất theo lịch ngày/đêm</span>
const safeTotalIops = DB_MAX_IOPS * (SAFE_UTIL_PCT / 100);
const backfillIopsBudget = Math.max(0, safeTotalIops - LIVE_PEAK_IOPS);
const maxSafeRowsPerSec = Math.floor(backfillIopsBudget / WRITE_AMP);

for (const p of profiles) {
  const bfIops = p.rowsPerSec * WRITE_AMP;
  const utilPct = ((LIVE_PEAK_IOPS + bfIops) / DB_MAX_IOPS) * 100;
  const hours = TOTAL_ROWS / p.rowsPerSec / 3600;
  console.log(&#96;&#36;{p.name} | &#36;{p.rowsPerSec} rows/s | Total &#36;{utilPct.toFixed(1)}% | &#36;{hours.toFixed(2)}h&#96;);
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn sẽ đổi số tương ứng khi bạn thay biến môi trường):</p>
<div class="out">=== PHAN A: DINH CO BACKFILL &amp; TRAN TAI CSDL (GIA DINH CONG KHAI) ===
Gia dinh: Tong dong = 10,000,000 | Co dong ~1024 B (~9.54 GiB) | He so khuech dai ghi = 2.5x IOPS/dong
Ha tang: Tran DB = 3,000 write IOPS | Tai dinh nguoi dung = 1,200 IOPS | Nguong an toan = 80% (2,400 IOPS)
Ngan sach IOPS con lai cho Backfill gio cao diem: 1,200 IOPS =&gt; Toc do an toan toi da ~480 dong/s
Luu y: Cac tham so tren la gia dinh uoc luong nhanh (doi qua bien moi truong), KHONG phai benchmark phan cung co dinh.

1. Chay 1 lenh INSERT..SELECT (khong ham)    | 5000 dong/s | +12,500 IOPS | Tong 456.7% |   0.56 gio | QUA TAI &gt;100% (NGHEN TRAFFIC SONG!)
2. Lo nhanh (1,000 dong / 1s)                | 1000 dong/s | + 2,500 IOPS | Tong 123.3% |   2.78 gio | QUA TAI &gt;100% (NGHEN TRAFFIC SONG!)
3. Lo ham toc an toan (500 dong / 2s)        |  250 dong/s | +   625 IOPS | Tong  60.8% |  11.11 gio | AN TOAN
4. Lo cuc nhe cho VPS nho (200 dong / 2s)    |  100 dong/s | +   250 IOPS | Tong  48.3% |  27.78 gio | AN TOAN
=&gt; Lich thich ung (cao diem 14h: 288 dong/s | thap diem 10h: 816 dong/s): chay tu 22:00 xong trong ~3.40 gio; chay tu 08:00 xong trong ~9.65 gio

=== PHAN B: VUNG ANH HUONG (BLAST RADIUS) KHI CHUYEN DOC CO FEATURE FLAG ===
Gia dinh: 100,000 nguoi dung hoat dong; cung thoi gian phat hien = 30 phut cho moi kich ban.
Luu y: Thuc te canary nho (1%) it luu luong va it tin hieu hon nen co the phat hien cham hon Big-Bang neu thieu canh bao theo nhom.
Big-Bang 100% (khong co, phai redeploy 90 phut)    | Anh huong: 100,000 user | Phoi nhiem: 120 phut | Giam thiet hai:   1.0x
Canary 25% + Kill-Switch (tat trong 1 phut)        | Anh huong:  25,000 user | Phoi nhiem:  31 phut | Giam thiet hai:  15.5x
Canary 5% + Kill-Switch (tat trong 1 phut)         | Anh huong:   5,000 user | Phoi nhiem:  31 phut | Giam thiet hai:  77.4x
Canary 1% + Kill-Switch (tat trong 1 phut)         | Anh huong:   1,000 user | Phoi nhiem:  31 phut | Giam thiet hai: 387.1x

=== PHAN C: CHI PHI PHAT HIEN LOI THIEU INVARIANT THEO THOI DIEM (GIA DINH) ===
Gia dinh don gia ky su: 200,000 VND/gio (chi phi gian doan kinh doanh chua tinh vao).
1. Bat duoc tai buoi Design Review (sua tren giay)             |  2 gio |     400,000 VND | Gap  1x
2. Bat duoc luc chay thu Staging / Game Day                    | 16 gio |   3,200,000 VND | Gap  8x
3. Lot len Production giua pha Backfill (su co + sua du lieu)  | 64 gio |  12,800,000 VND | Gap 32x</div>

<div class="callout warn"><p><strong>Lưu ý về các con số phía trên:</strong> Phép tính (% tải IOPS, giờ hoàn tất, tỉ lệ giảm thiệt hại người-phút, hệ số chi phí) là chính xác theo công thức, còn các đầu vào (<code>3.000</code> write IOPS, hệ số khuếch đại ghi <code>2,5&times;</code>, đơn giá <code>200.000 VND/giờ</code>, mức <code>2h / 16h / 64h</code>) là <strong>giả định ước lượng minh bạch</strong> để tính nhẩm độ nhạy — KHÔNG phải số đo benchmark phần cứng cố định hay số liệu khảo sát ngành. Luôn đo khả năng ghi thật của CSDL trên staging trước khi chốt tốc độ backfill cho production.</p></div>

<table>
  <thead>
    <tr>
      <th>Chiến lược Backfill</th>
      <th>Tổng tải DB giờ cao điểm</th>
      <th>Thời gian cho 10 triệu dòng</th>
      <th>Khi worker sập giữa chừng</th>
      <th>Khi nào nên dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Một lệnh <code>INSERT..SELECT</code></strong></td>
      <td>&gt; 100% (chèn nghẽn traffic sống, WAL phình cực đại)</td>
      <td>~0,56 giờ (nếu không OOM/timeout)</td>
      <td>Rollback toàn bộ về 0%</td>
      <td><strong>Chỉ</strong> khi có cửa sổ bảo trì tắt web có báo trước, hoặc bảng rất nhỏ (&lt; 50.000 dòng).</td>
    </tr>
    <tr>
      <td><strong>Chia lô nhanh không hãm</strong></td>
      <td>123,3% (vẫn vỡ trần giờ cao điểm)</td>
      <td>~2,78 giờ</td>
      <td>Chạy tiếp từ checkpoint</td>
      <td>Không dùng giờ cao điểm; dễ kéo độ trễ replica tăng vọt.</td>
    </tr>
    <tr>
      <td><strong>Lô keyset hãm tốc an toàn</strong></td>
      <td>60,8% (còn 39,2% dự phòng)</td>
      <td>~11,11 giờ</td>
      <td>Chạy tiếp sạch từ <code>last_id</code></td>
      <td>Mức tiêu chuẩn an toàn cho hệ thống chạy 24/7.</td>
    </tr>
    <tr>
      <td><strong>Lịch thích ứng ngày/đêm</strong></td>
      <td>&le; 80% ở cả khung cao điểm &amp; thấp điểm</td>
      <td>~3,40 giờ (từ 22:00) / ~9,65 giờ (từ 08:00)</td>
      <td>Chạy tiếp + chỉnh tốc độ động</td>
      <td>Bảng nhiều triệu dòng có biểu đồ tải ngày/đêm rõ rệt (đo replica lag sau mỗi lô!).</td>
    </tr>
  </tbody>
</table>

<h3>3. Di chuyển lớn không downtime: Dual-write &rarr; Backfill &rarr; Đối soát &rarr; Chuyển đọc &rarr; Tắt cũ</h3>
<p>Khi một hệ thống vượt khỏi giới hạn của kho dữ liệu cũ — như câu chuyện thật của <strong>Discord</strong> di chuyển kho tin nhắn từ MongoDB sang Cassandra (2017) rồi từ Cassandra sang ScyllaDB (2023, theo blog kỹ thuật chính thức của Discord; xem lại <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>) — bạn không thể treo biển &ldquo;Bảo trì 48 tiếng&rdquo;. Bạn cũng không thể dùng lại mẫu Strangler Fig đơn giản kiểu chỉ-ghi-thêm (append-only) ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a> khi dữ liệu lịch sử đang <strong>bị sửa và xoá liên tục (mutable rows)</strong> — ví dụ bảng phiếu mượn thiết bị <code>equipment_loans</code> của EduHive hay bảng ví/đặt phòng.</p>

<p>Để chuyển dữ liệu sống đang biến đổi mà không dừng hệ thống và không làm hỏng một bản ghi nào, các đội vận hành tuân thủ nghiêm ngặt <strong>máy trạng thái 5 pha</strong> với nguyên tắc vàng: <strong>tại mọi thời điểm, CHỈ CÓ DUY NHẤT MỘT KHO là Nguồn sự thật (Primary Authoritative Store)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 0</span><span class="lz-t">Rà mọi đường ghi + Khoá cột <code>version</code></span><span class="lz-d">Trước khi bật ghi kép, liệt kê <strong>mọi</strong> nơi ghi vào bảng cũ (các service API, cron job, worker, trang admin, SQL chạy tay) và thêm cột <code>version</code> tăng đơn điệu được cưỡng chế bằng trigger <code>BEFORE UPDATE</code> ở tầng DB (hoặc <code>updated_at</code>/LSN do DB kiểm soát) để không đường ghi nào bỏ quên tăng <code>version</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 1</span><span class="lz-t">Mở rộng + Ghi kép (Expand + Dual-Write)</span><span class="lz-d">Tạo bảng/kho mới. <strong>Kho cũ vẫn là Nguồn sự thật (Primary)</strong> phục vụ toàn bộ lượt đọc và lượt ghi chính. Mọi lệnh tạo/sửa/xoá mềm đều tăng <code>version</code> và ghi song song sang kho mới. Nếu ghi sang kho mới lỗi/timeout, chỉ ghi log và vẫn trả 200 cho người dùng — tuyệt đối không để kho mới chưa kiểm chứng làm lỗi traffic sống.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2</span><span class="lz-t">Nạp bù Keyset hãm tốc (Throttled Backfill)</span><span class="lz-d">Copy dữ liệu lịch sử từ Cũ &rarr; Mới theo từng lô nhỏ dùng con trỏ chỉ mục (<code>WHERE id &gt; $last_id LIMIT $N</code>), lưu checkpoint sau mỗi lô và khoá mọi lệnh upsert bằng <code>WHERE excluded.version &gt; target.version</code> để dữ liệu backfill cũ <strong>không bao giờ</strong> ghi đè được lượt ghi kép mới hơn.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3</span><span class="lz-t">Đối soát liên tục (Reconciliation) + Đọc bóng (Shadow Read)</span><span class="lz-d">Chạy job <strong>Đối soát 2 chiều (Verifier/Reconciler)</strong> so Cũ &harr; Mới (dòng thiếu/lệch <code>version</code> <em>và</em> dòng thừa ở Mới), bỏ qua các dòng vừa sửa trong <code>N</code> giây gần nhất để tránh báo lệch giả khi dữ liệu đang chuyển động, và chạy lặp liên tục tới khi số lệch tiến về <strong>0</strong>. Bật <strong>Đọc bóng (Dark/Shadow Read)</strong>: vẫn trả kết quả từ Kho cũ cho người dùng, ngầm đọc đối chiếu Kho mới để kiểm độ trễ và 0 sai lệch.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 4</span><span class="lz-t">Chuyển đọc từng nấc qua Feature Flag</span><span class="lz-d">Mở dần lưu lượng đọc bằng cờ bám dính (<code>1% &rarr; 5% &rarr; 25% &rarr; 100%</code>) <strong>chỉ khi</strong> <code>dual_write_errors == 0</code>, độ trễ đối soát dưới ngưỡng và job đối soát vẫn chạy liên tục. Vì timeout ghi kép có thể khiến user nhóm canary đọc nhầm dữ liệu cũ (vi phạm đọc-sau-ghi), hãy ghim các dòng vừa sửa gần đây hoặc chính user đó đọc tạm từ Kho cũ. Kho cũ vẫn là Nguồn ghi chính nên gạt Kill-Switch quay về trong vài giây với <strong>0 mất dữ liệu</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 5</span><span class="lz-t">Đảo quyền ghi chính &rarr; Ghi kép ngược &rarr; Tắt cũ</span><span class="lz-d">Sau cửa sổ chạy êm (soak window) ở mức 100% đọc, đảo quyền ghi chính sang Kho mới. Với bảng tiền/đặt chỗ tối quan trọng, giữ thêm <strong>Pha 5A Ghi kép ngược</strong> (Mới &rarr; Cũ trong 3–7 ngày) để còn đường quay đầu; khi chắc chắn mới tắt ghi vào Kho cũ, chụp bản lưu trữ lạnh, xoá cờ di chuyển, rồi khai tử Kho cũ.</span></div>
</div>

<h4>3 cái bẫy âm thầm làm hỏng dữ liệu khi di chuyển sống (và cách diệt từng cái)</h4>
<ol>
  <li><strong>Bẫy A — Backfill cũ ghi đè Ghi kép mới (Stale Backfill Clobber):</strong> Giả sử worker backfill đọc phiếu mượn <code>#42</code> lúc <code>10:00:01</code> (<code>status = &#39;BORROWED&#39;, version = 1</code>). Chưa kịp ghi sang Kho mới thì lúc <code>10:00:05</code> sinh viên bấm trả thiết bị; API cập nhật Kho cũ thành <code>RETURNED (version = 2)</code> và ghi kép <code>version = 2</code> sang Kho mới. Đến <code>10:00:06</code>, worker backfill chậm chạp chạy lệnh <code>INSERT OR REPLACE</code> ngây thơ bằng bản chụp <code>v1</code> cũ — <strong>âm thầm hạ cấp Kho mới ngược về <code>BORROWED (v1)</code> mà SQL không báo một lỗi nào!</strong><br>
  <strong>Cách diệt (và điều kiện tiên quyết):</strong> Gắn cột <code>version</code> tăng đơn điệu (hoặc <code>updated_at</code> / WAL LSN do DB quản lý) và khoá cứng điều kiện cập nhật trong SQL: <code>ON CONFLICT(loan_id) DO UPDATE SET ... WHERE excluded.version &gt; loans_v2.version</code>. <strong>Điều kiện tiên quyết ở Pha 0:</strong> chốt này hoàn toàn vô dụng nếu bảng cũ chưa có cột <code>version</code> hoặc có <em>bất kỳ</em> đường ghi nào (service khác, cron job chạy đêm, script admin, hay câu SQL chạy tay) sửa bảng cũ mà quên tăng <code>version</code>! Trước khi bật dual-write, phải kiểm kê đủ mọi nơi ghi vào bảng cũ và thêm cột <code>version</code> kèm trigger <code>BEFORE UPDATE</code> ở tầng DB (<code>NEW.version = OLD.version + 1</code>) để không đường ghi nào lọt qua được.</li>
  <li><strong>Bẫy B — Xoá cứng (Hard Delete) biến mất giữa hai kho (Missed Deletes):</strong> Nếu code cũ chạy lệnh <code>DELETE FROM loans_v1 WHERE id = 88</code> và lượt ghi kép lệnh xoá sang Kho mới bị timeout, dòng <code>#88</code> đã biến mất khỏi Kho cũ — nên script backfill quét các dòng hiện có ở Kho cũ sẽ <em>không bao giờ</em> biết <code>#88</code> vẫn còn tồn tại như một &ldquo;bóng ma&rdquo; ở Kho mới!<br>
  <strong>Cách diệt:</strong> Đổi xoá cứng thành <strong>xoá mềm bằng dấu bia mộ (soft-delete tombstone: <code>deleted_at = NOW(), version = version + 1</code>)</strong> trong suốt kỳ di chuyển (hoặc đẩy sự kiện xoá qua Outbox / CDC — Change Data Capture, bắt luồng thay đổi dữ liệu), đồng thời bộ Đối soát phải quét <strong>đủ cả hai chiều</strong>: dòng thiếu/lệch từ Cũ &rarr; Mới <em>lẫn</em> dòng thừa còn sót ở Mới nhưng không còn ở Cũ.</li>
  <li><strong>Bẫy C — Quên Checkpoint và Khoá đơn luồng (và dùng sai <code>OFFSET</code>):</strong> Đừng bao giờ phân trang backfill nhiều triệu dòng bằng <code>OFFSET</code> — hãy dùng con trỏ chỉ mục keyset (<code>WHERE id &gt; $last_id ORDER BY id ASC LIMIT $batch</code>; xem lại <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2</a> vì sao <code>OFFSET</code> sâu tụt xuống <code>O(N&sup2;)</code> còn keyset giữ chi phí ổn định). Điểm dễ làm hỏng di chuyển thật nhất là thiếu <strong>bảng checkpoint</strong> và <strong>khoá chạy đơn luồng</strong>: không lưu <code>last_id</code> vào <code>migration_checkpoints</code> sau mỗi lô thì container khởi động lại sẽ quét lại từ đầu; thiếu khoá độc quyền (như <code>pg_try_advisory_lock</code> của PostgreSQL) thì hai worker backfill dễ chạy chồng lên nhau (y hệt sự cố đua phát hành trùng lặp của <code>cuongthai.com</code> ngày 19–20/08/2026!).</li>
</ol>

<div class="callout warn"><p><strong>Đối soát trên bảng đang bị sửa liên tục (khác với bản chụp đứng yên):</strong> Demo 2 bên dưới đối soát trên tập dữ liệu đứng yên để dễ quan sát. Trên bảng production đang có người ghi từng mili-giây, hai lượt đọc Kho cũ và Kho mới lệch nhau vài mili-giây sẽ sinh <em>báo lệch giả</em> (false positive) ở dòng đang ghi dở và có thể bỏ sót lệch thật mới phát sinh sau khi con trỏ vừa đi qua. Ngoài đời thật, bộ đối soát phải: (1) so theo <code>version</code> và đọc kiểm lại trước khi vá, (2) <strong>bỏ qua hoặc hoãn kiểm các dòng vừa sửa trong <code>N</code> giây gần nhất</strong> (vd cửa sổ lắng 5–30 giây) để lượt ghi kép bình thường kịp hạ cánh, (3) quét đủ hai chiều (Cũ &rarr; Mới và Mới &rarr; Cũ tìm dòng thừa), và (4) chạy <strong>liên tục xuyên suốt Pha 3 và Pha 4</strong> — lấy điều kiện &ldquo;số lệch dai dẳng tiến về 0 qua nhiều vòng liền&rdquo; làm cửa chuyển pha thay vì ảo tưởng một lượt quét tĩnh 100%.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cho cả hai kho cùng làm &ldquo;nguồn sự thật song song&rdquo; (Dual-Master ngây thơ).</strong> Người mới hay hiểu nhầm dual-write là &ldquo;nửa server ghi vào Kho cũ, nửa server ghi vào Kho mới rồi đồng bộ qua lại&rdquo;. Làm vậy sẽ tạo xung đột chia đôi não (split-brain), lệch số thứ tự ID và không thể rollback sạch sẽ. Xuyên suốt Pha 1–4, <strong>Kho cũ là Nguồn sự thật duy nhất</strong> và Kho mới chỉ là bản sao phái sinh. Tới Pha 5 mới đảo quyền rõ ràng để <strong>Kho mới thành Nguồn sự thật duy nhất</strong>.</p></div>

<p>Dưới đây là mẫu SQL PostgreSQL thực chiến kết hợp khoá tư vấn đơn luồng (chặn 2 worker backfill chạy trùng), phân trang keyset và lệnh upsert có chốt phiên bản <em>(đoạn này không chạy trực tiếp trong bài — cần máy chủ PostgreSQL; hành vi upsert có chốt phiên bản và keyset checkpoint tương đương đã chạy thật ở Demo 2 ngay bên dưới trên <code>node:sqlite</code>)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Mẫu PostgreSQL minh hoạ (không chạy trực tiếp trong bài; logic tương đương chạy thật ở Demo 2)</span>
<span class="tok-comment">-- 1. Chặn hai worker backfill chạy trùng nhau (khoá tư vấn đơn luồng)</span>
SELECT pg_try_advisory_lock(hashtext(&#39;backfill:loans_v1_to_v2&#39;));

<span class="tok-comment">-- 2. Đọc lô tiếp theo bằng con trỏ chỉ mục keyset (O(log N), tuyệt đối không dùng OFFSET!)</span>
SELECT id, student_id, equipment_id, status, qty, version, updated_at, deleted_at
FROM loans_v1
WHERE id &gt; $1
ORDER BY id ASC
LIMIT 500;

<span class="tok-comment">-- 3. Upsert luỹ đẳng có chốt phiên bản: bản chụp backfill cũ KHÔNG THỂ ghi đè ghi kép mới hơn</span>
INSERT INTO loans_v2 (loan_id, student_id, equipment_id, status_code, qty, version, updated_at, deleted_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
ON CONFLICT (loan_id) DO UPDATE SET
  student_id   = EXCLUDED.student_id,
  equipment_id = EXCLUDED.equipment_id,
  status_code  = EXCLUDED.status_code,
  qty          = EXCLUDED.qty,
  version      = EXCLUDED.version,
  updated_at   = EXCLUDED.updated_at,
  deleted_at   = EXCLUDED.deleted_at
WHERE EXCLUDED.version &gt; loans_v2.version;</code></pre>

<h3>4. Chạy thật trên 2 tệp SQLite: tái hiện lỗi Backfill ghi đè dữ liệu sống, rồi chạy trọn 5 pha an toàn</h3>
<p>Đọc lý thuyết về race condition rất dễ gật gù rồi quên; nhìn tận mắt CSDL của chính mình âm thầm làm hỏng một dòng dữ liệu rồi nhìn chốt <code>WHERE excluded.version &gt; loans_v2.version</code> chặn đứng nó mới đọng lại mãi. Trong <code>chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs</code>, ta tạo <strong>hai tệp CSDL SQLite tách biệt vật lý</strong> (<code>legacy-store.db</code> và <code>new-store.db</code> trong thư mục tạm, tự dọn trong <code>finally</code>) rồi chạy liền hai thí nghiệm:</p>
<ul>
  <li><strong>Thí nghiệm A (Backfill ngây thơ):</strong> Chứng minh lệnh <code>INSERT OR REPLACE</code> thiếu chốt phiên bản âm thầm hạ cấp phiếu <code>#42</code> trên <code>new-store.db</code> từ <code>RETURNED (v2)</code> ngược về <code>BORROWED (v1)</code> trong khi <code>legacy-store.db</code> đang lưu <code>RETURNED (v2)</code>.</li>
  <li><strong>Thí nghiệm B (Trọn bộ 5 pha chuẩn production):</strong> Bật ghi kép (cố ý bơm lỗi timeout kho mới ở <code>#77</code> và xoá mềm tombstone ở <code>#88</code>), chạy <strong>Keyset Backfill có checkpoint</strong> cố ý làm worker sập tại <code>id = 80</code> rồi chạy tiếp mà không quét lại từ dòng 1, chặn đứng lượt backfill cũ v1 đè lên <code>#42</code> (<code>stale_blocked=1</code>), rồi mô phỏng thêm lượt sửa sau backfill cho <code>#77</code> (<code>OVERDUE, v3</code>) và <code>#88</code> (<code>CANCELLED/tombstone, v3</code>) bị timeout ghi kép cùng 1 dòng thừa <code>#999</code> ở <code>new-store.db</code>. Kế đó, bộ <strong>Đối soát 2 chiều (Reconciliation)</strong> tự tìm và vá cả 2 dòng lệch version lẫn 1 dòng thừa (<code>0</code> lệch, <code>0</code> thừa trên tập tĩnh của demo), chạy <strong>Đọc bóng (Shadow Read) &rarr; Đọc Canary (25%) &rarr; Chuyển đọc 100%</strong> qua Feature Flag tất định (đo thật <code>client_errors</code>, kèm bài diễn tập <strong>circuit-breaker tự động</strong> qua <code>SIMULATE_NEW_READ_ERROR=1</code>), rồi đảo quyền ghi chính sang <code>new-store.db</code>. Ở lần chạy mặc định, Pha 5 <strong>cố ý cắt cầu (<code>reverseDualWrite=false</code>)</strong> để bạn thấy tận mắt <code>#150</code> đóng băng trên <code>legacy-store.db</code> (điểm không quay đầu); ở Thực hành bước 3 bạn sẽ bật <code>REVERSE_DUAL_WRITE=1</code> để thấy Pha 5A vẫn tiếp tục cập nhật <code>legacy-store.db</code>!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs</span>
<span class="tok-comment">// Upsert có chốt phiên bản trên SQLite (cùng bất biến với PostgreSQL)</span>
const guardedUpsertNew = newDb.prepare(&#96;
  INSERT INTO loans_v2 (loan_id, student_id, equipment_id, status_code, qty, version, updated_at, deleted_at, source_origin)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(loan_id) DO UPDATE SET
    student_id = excluded.student_id,
    equipment_id = excluded.equipment_id,
    status_code = excluded.status_code,
    qty = excluded.qty,
    version = excluded.version,
    updated_at = excluded.updated_at,
    deleted_at = excluded.deleted_at,
    source_origin = excluded.source_origin
  WHERE excluded.version &gt; loans_v2.version
&#96;);</code></pre>

<p>Output chạy thật của Demo 2 trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== THI NGHIEM A: BACKFILL NGAY THO (KHONG VERSION GUARD, KHONG DOI SOAT) ===
Dong #42 tren Legacy (su that): status=RETURNED, version=2
Dong #42 tren New Store (bi de): status=BORROWED, version=1, origin=naive_backfill
=&gt; HAU QUA: Backfill ngay tho am tham ha cap du lieu song tu RETURNED (v2) ve BORROWED (v1) ma khong bao loi!

=== THI NGHIEM B: DI CHUYEN 5 PHA CHUAN (VERSION GUARD + CHECKPOINT + DOI SOAT + FLAG) ===
-- Pha 1: Bat Dual-Write (Legacy = Primary, New = Secondary) --
Ghi song trong Pha 1: #42=RETURNED(v2), #77=RETURNED(v2, secondary timeout), #88=CANCELLED(tombstone, secondary timeout) | dual_write_errors=2
-- Pha 2: Keyset Backfill (batch=40) + gia lap worker sap o id=80 va chay tiep tu checkpoint --
Lan chay 1: worker sap tai last_id=80 (da xong 2 lo). Khoi dong lai tu checkpoint...
Lan chay 2: hoan tat tai last_id=200 (tong 5 lo, khong quet lai tu 0) | backfill_written=199 | stale_blocked=1
Kiem tra dong #42 sau Backfill: status=RETURNED, version=2, origin=dual_write (KHONG BI GHI DE!)
Sau backfill: #77-&gt;OVERDUE(v3), #88-&gt;CANCELLED/tombstone(v3) [ca 2 dual-write timeout] + #999 ton du o New (gia lap sot hard DELETE)
-- Pha 3: Chay bo Doi soat 2 chieu (Reconciliation) phat hien lech version &amp; dong thua o New --
Doi soat lan 1: phat hien 2/200 dong lech (#77:v3!=v2, #88:v3!=v2) + 1 dong thua o New (#999) =&gt; Da sua tu dong.
Doi soat lan 2: 0/200 dong lech, 0 dong thua o New =&gt; Do khop tren tap tinh = 100.00%
-- Pha 4: Dark/Shadow Read -&gt; Chuyen doc tung nac bang Feature Flag --
4A. Shadow Read (tra ket qua tu Legacy, so ngam voi New): khop 100/100 (100.00%)
4B. Canary Read (muc tieu 25%): New=22, Legacy=78, Circuit-Breaker tu dong=false (fallback=0, client_errors=0)
4C. Read Cutover 100%: New=100/100, client_errors=0, san sang dao quyen ghi chinh.
-- Pha 5: Dao Primary Writer sang New Store &amp; Tat ghi sang Legacy (co y cat cau) --
Sau khi dao quyen ghi (reverseDualWrite=false): #150 tren Legacy dong bang o BORROWED(v1); #150 tren New Store la RETURNED(v2, origin=new_primary)
TAT CA BAT BIEN DI CHUYEN 5 PHA KHOP 100%: true</div>

<p>Để ý kỹ ba chi tiết đáng giá trong output trên: (1) Ngay sau khi backfill đã chép bản <code>v2</code> của <code>#77</code> và <code>#88</code>, dòng log <code>Sau backfill: #77-&gt;OVERDUE(v3), #88-&gt;CANCELLED/tombstone(v3)</code> cho thấy hai lượt sửa sống tiếp theo đẩy Kho cũ lên <code>v3</code> nhưng dual-write bị timeout (kèm 1 dòng ma <code>#999</code> tồn dư ở Kho mới); bộ <strong>Đối soát 2 chiều</strong> ở Pha 3 tóm gọn cả <code>#77:v3!=v2, #88:v3!=v2</code> lẫn dòng thừa <code>#999</code> rồi vá sạch trên tập tĩnh của demo (nhớ rằng trên bảng đang có người ghi liên tục, job đối soát phải chạy lặp suốt Pha 4). (2) Ở bước 4B, hàm băm tất định trên 100 mã sinh viên chia 22 bạn vào nhóm canary 25% (Demo 3 kiểm chứng độ hội tụ trên 10.000 người dùng), và <code>client_errors</code> được đếm thật trên từng lượt đọc chứ không in cứng. Chú ý phân biệt rạch ròi: cơ chế tự cắt ngay khi gặp lỗi đọc lúc bật <code>SIMULATE_NEW_READ_ERROR=1</code> là <strong>circuit-breaker tự động (ngắt mạch tự động)</strong>, còn ngoài đời thực đội vận hành vẫn cần thêm <strong>kill-switch thủ công</strong> do người trực gạt khi Kho mới trả sai dữ liệu nghiệp vụ mà không hề văng exception. (3) Ở Pha 5, lần chạy mặc định cố ý để <code>reverseDualWrite=false</code> (cắt cầu) để bạn thấy rõ <code>#150</code> đóng băng trên <code>legacy-store.db</code>; sang Thực hành bước 3 bạn bật <code>REVERSE_DUAL_WRITE=1</code> để thấy Pha 5A vẫn giữ <code>legacy-store.db</code> được cập nhật.</p>

<h3>5. Feature Flag: bảng điều khiển tách Deploy khỏi Release — và kỷ luật dọn nợ cờ</h3>
<p>Nếu di chuyển lớn là thay đường ống nước chính, thì <strong>Feature Flag (cờ tính năng)</strong> chính là hệ thống <strong>van điều lưu và cầu dao nhánh</strong>. Nó tách rời hai sự kiện mà người mới hay dính chùm làm một: <strong>Deploy (triển khai — lắp ống mới vào máy chủ)</strong> và <strong>Release (phát hành — mở van cho nước chảy vào nhà dân)</strong>. Nhờ feature flag, bạn có thể merge và deploy code di chuyển lên production ở trạng thái tối (<code>0%</code>), bật cho nhóm QA nội bộ trước (<code>allowlist</code>), vặn dần <code>1% &rarr; 5% &rarr; 25% &rarr; 100%</code>, và đóng sập van trong 1 giây khi thấy lỗi tăng — không phải chờ CI build, đẩy ảnh Docker hay khởi động lại container.</p>

<p>Không phải cờ tính năng nào cũng giống nhau. Đánh đồng cờ di chuyển tạm thời với công tắc vận hành lâu dài là con đường ngắn nhất làm code mục nát. Hãy chia mọi cờ vào đúng <strong>4 loại</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Release Flag (Cờ phát hành — ngắn hạn 1–4 tuần)</span><span class="lz-v">Ẩn tính năng chưa làm xong đã merge vào <code>main</code> (trunk-based development — phát triển thẳng trên nhánh chính) cho tới ngày ra mắt. <strong>Bắt buộc có ngày hết hạn</strong> và xoá ngay sau khi mở 100%.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Migration Flag (Cờ di chuyển — sống theo 5 pha)</span><span class="lz-v">Điều khiển <code>dual_write</code>, <code>shadow_read</code>, <code>read_cutover_pct</code> và <code>write_authority</code> trong cuộc di chuyển. Xoá ngay sau cửa sổ soak của Pha 5; <strong>tên cờ bị khai tử vĩnh viễn</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Experiment / A-B Flag (Cờ thử nghiệm — 2–8 tuần)</span><span class="lz-v">Chia người dùng tất định giữa nhóm đối chứng và nhóm mới (ví dụ giao diện đặt phòng EduHive v2) dùng muối băm (salt) độc lập để hai thí nghiệm không làm nhiễu nhau. Xoá ngay khi chốt phương án thắng.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Ops / Kill-Switch Flag (Công tắc vận hành — lâu dài)</span><span class="lz-v">Cầu dao cắt tải / tắt phân hệ đắt tiền khi gặp sự cố — y như cách <code>cuongthai.com</code> để các job AI chạy nền (bản tin tự sinh mỗi sáng) <strong>mặc định TẮT</strong> để quên đặt biến môi trường cũng không tự đốt tiền, hay cách Slack giới hạn lưu lượng client boot trong sự cố <strong>22/02/2022 (&ldquo;2-22-22&rdquo;)</strong> sau khi nâng cấp Consul xả cache Memcached.</span></div>
</div>

<h4>Thảm hoạ có thật: vì sao cờ hết hạn và tái sử dụng tên cờ cũ có thể đánh sập cả công ty (Knight Capital, 01/08/2012)</h4>
<p>Theo lệnh xử phạt chính thức <strong>SEC Release No. 34-70694</strong> (Administrative Proceeding File No. 3-15570, công bố ngày 16/10/2013; bản PDF chính thức tại <code>https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf</code>), cuối tháng 7/2012 công ty giao dịch chứng khoán Knight Capital Americas LLC triển khai thủ công mã mới cho chương trình thanh khoản sàn NYSE lên <strong>8 máy chủ</strong> của hệ thống định tuyến lệnh SMARS — và kỹ thuật viên vô tình <strong>bỏ sót máy chủ thứ 8</strong>. Nguy hiểm hơn, thay vì tạo một feature flag mới tinh, đội phát triển đã <strong>tái sử dụng tên một cờ cũ</strong> từng dùng cho tính năng <em>&ldquo;Power Peg&rdquo;</em> đã ngừng từ năm 2003 nhưng đoạn mã chết chưa bao giờ bị xoá (và bộ đếm dừng lệnh của nó đã bị di chuyển trong một đợt refactor năm 2005). Khi thị trường mở cửa sáng <strong>01/08/2012</strong> và cờ được bật lên, 7 máy chạy đúng mã mới — còn máy thứ 8 đánh thức đoạn mã Power Peg chết bị mất phanh, bơm lệnh lỗi liên tục suốt <strong>45 phút</strong> gây thiệt hại giao dịch hơn <strong>460 triệu USD</strong>.</p>
<p><strong>Ba kỷ luật sống còn rút ra từ Knight Capital (2012) và Slack (22/02/2022):</strong> (1) <strong>Tuyệt đối không tái sử dụng tên cờ đã khai tử</strong> — khoá cứng danh sách đen tên cờ cũ ngay trong CI; (2) <strong>Xoá nhánh code cờ tạm đúng ngày hết hạn</strong> — mỗi cờ sống thừa nhân đôi tổ hợp trạng thái kiểm thử theo hàm mũ <code>2<sup>N</sup></code>; (3) <strong>Luôn đặt mặc định ở trạng thái an toàn (Fail-Safe Default)</strong> để thiếu cấu hình, máy cũ hay mất kết nối tới dịch vụ cờ đều rơi về hướng an toàn thay vì ghi bậy hay đốt tiền.</p>

<table>
  <thead>
    <tr>
      <th>Loại cờ (Flag Type)</th>
      <th>Tuổi thọ tối đa</th>
      <th>Mặc định an toàn (Fail-Safe)</th>
      <th>Ai có quyền bật/tắt</th>
      <th>Luật dọn dẹp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Release Flag</strong></td>
      <td>1–4 tuần</td>
      <td><code>false</code> (ẩn tính năng)</td>
      <td>Product / Chủ tính năng</td>
      <td>Xoá cờ + nhánh cũ trong vòng 14 ngày sau khi mở 100%</td>
    </tr>
    <tr>
      <td><strong>Migration Flag</strong></td>
      <td>Trọn Pha 1–5</td>
      <td><code>legacy</code> (kho cũ)</td>
      <td>Trưởng dự án migration / Trực sự cố</td>
      <td>Xoá sau cửa sổ soak Pha 5; thêm tên cờ vào <code>RETIRED_FLAG_KEYS</code></td>
    </tr>
    <tr>
      <td><strong>Experiment (A/B)</strong></td>
      <td>2–8 tuần</td>
      <td><code>control</code> (bản gốc)</td>
      <td>Product / Data</td>
      <td>Xoá nhánh thua ngay khi chốt kết quả đo</td>
    </tr>
    <tr>
      <td><strong>Ops / Kill-Switch</strong></td>
      <td>Lâu dài (soát theo quý)</td>
      <td>Chế độ suy giảm an toàn / <code>TẮT</code> cho job tốn tiền</td>
      <td>SRE / Kỹ sư trực sự cố</td>
      <td>Giữ lâu dài, diễn tập bấm thử mỗi quý trong buổi Game Day</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chia tỷ lệ canary bằng <code>Math.random()</code> hoặc băm mà không ghép muối theo tên cờ (per-flag salt).</strong> Đừng bao giờ viết <code>Math.random() &lt; 0.25</code> để chia luồng đọc: cùng một sinh viên nhấn F5 sẽ nhảy qua nhảy lại giữa Kho cũ và Kho mới, lỗi không tài nào tái hiện và phá vỡ tính nhất quán đọc-sau-ghi! Luôn băm tất định <code>SHA-256(flagKey + &quot;:&quot; + entityId)</code> ra thang điểm cơ sở (basis points <code>0..9999</code>, chia mịn tới <code>0,01%</code>). Việc ghép <code>flagKey</code> làm muối băm đảm bảo hai tính chất toán học quan trọng: (1) <strong>Đơn điệu (Monotonicity)</strong> — nâng từ <code>10% &rarr; 25% &rarr; 50%</code> chỉ mở thêm người mới chứ không làm rơi ai đã ở nhóm 10%; (2) <strong>Độc lập thống kê</strong> — hai cờ 25% khác nhau chỉ giao nhau khoảng ~6,25% người dùng thay vì lúc nào cũng đè đúng cùng một nhóm 25% xui xẻo!</p></div>

<p>Trong <code>chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code>, ta tự xây cả bộ đánh giá feature flag tất định không cần gói ngoài (basis points, allowlist, ưu tiên Kill-Switch, fallback khi cấu hình hỏng) lẫn <strong>Cổng kiểm định Nợ cờ tính năng (Flag-Debt Linter <code>F01</code>–<code>F06</code>)</strong> chặn cờ quá hạn và cấm vĩnh viễn việc tái sử dụng tên cờ đã khai tử:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</span>
<span class="tok-comment">// Chia bucket tất định theo basis points (0..9999 =&gt; độ mịn 0,01%) + ưu tiên Kill-Switch</span>
function bucketBps(flagKey, entityId) {
  const digest = crypto.createHash(&#39;sha256&#39;).update(&#96;&#36;{flagKey}:&#36;{entityId}&#96;).digest();
  return digest.readUInt32BE(0) % 10000;
}

function evaluateFlag(flagConfig, entityId) {
  if (!flagConfig || typeof flagConfig !== &#39;object&#39; || typeof flagConfig.fallback === &#39;undefined&#39;) {
    return { value: false, reason: &#39;CORRUPT_CONFIG_FAIL_SAFE&#39; };
  }
  if (flagConfig.killSwitch === true) return { value: flagConfig.fallback, reason: &#39;KILL_SWITCH_ACTIVE&#39; };
  if (Array.isArray(flagConfig.allowlist) &amp;&amp; flagConfig.allowlist.includes(entityId)) {
    return { value: true, reason: &#39;ALLOWLIST&#39; };
  }
  const thresholdBps = Math.round((flagConfig.rolloutPct ?? 0) * 100);
  const bps = bucketBps(flagConfig.key, entityId);
  return { value: bps &lt; thresholdBps, reason: bps &lt; thresholdBps ? &#96;BUCKET_IN(&#36;{bps}&lt;&#36;{thresholdBps})&#96; : &#96;BUCKET_OUT(&#36;{bps}&gt;=&#36;{thresholdBps})&#96; };
}</code></pre>

<p>Output chạy thật của Demo 3 trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== PHAN A: BO DANH GIA FEATURE FLAG TAT DINH &amp; TINH DON DIEU (10,000 USER) ===
Muc 10%: 930/10000 (9.30%)
Muc 25%: 2432/10000 (24.32%) | User bi roi khi tang 10%-&gt;25%: 0
Muc 50%: 4971/10000 (49.71%) | User bi roi khi tang 25%-&gt;50%: 0
Kiem doc lap 2 co khac salt (25% x 25%, ly thuyet ~6.25%): trung nhau 630/10000 (6.30%)
Allowlist (&#39;qa-khanh&#39;): value=true (ALLOWLIST)
Kill-Switch bat (&#39;qa-khanh&#39; cung bi cat): value=false (KILL_SWITCH_ACTIVE)
Cau hinh hong (null): value=false (CORRUPT_CONFIG_FAIL_SAFE)

=== PHAN B: CONG KIEM DINH NO CO TINH NANG (FLAG-DEBT LINTER F01..F06) ===
[DAT ] mig.loans_v2.read_cutover
[DAT ] ops.ai_morning_digest
[LOI ] mig.old_wallet_dual_write =&gt; F04: co qua han tu 2026-03-01 (can don bo)
[LOI ] legacy.power_peg_router =&gt; F01: thieu owner chiu trach nhiem | F03: co tam thoi bat buoc co expiresAt | F05: thieu gia tri fallback fail-safe | F06: CAM tai su dung ten co da khai tu (rui ro kich hoat ma chet)
Tong ket Flag-Debt Linter (ngay tham chieu 2026-12-14): 2/4 dat, 2 vi pham.</div>

<p>Nhìn mọi bất biến toán học khớp chặt trong lần chạy thật: <code>0</code> người bị rớt khỏi nhóm khi tăng <code>10% &rarr; 25% &rarr; 50%</code>, hai cờ 25% khác muối băm chỉ trùng nhau <code>6.30%</code> (sát lý thuyết <code>6.25%</code>), Kill-Switch cắt ngay cả tài khoản QA trong allowlist, cấu hình <code>null</code> tự rơi về <code>false</code> an toàn, và Flag-Debt Linter bắt sống cả cờ di chuyển quá hạn 9 tháng lẫn hành vi tái sử dụng tên cờ cấm <code>legacy.power_peg_router</code>!</p>

<h3>6. Góc kẻ xấu &amp; điểm hỏng vận hành, cộng 5 tình huống &ldquo;Nếu… thì sao?&rdquo;</h3>
<p>Giai đoạn di chuyển và gắn nhiều cờ tính năng tạm thời làm nhân đôi các bộ phận chuyển động trong hệ thống — và đó là ba bề mặt kẻ xấu lẫn lỗi vận hành hay đánh trúng nhất:</p>
<ol>
  <li><strong>Giả mạo Feature Flag phía trình duyệt &amp; vượt rào endpoint v2:</strong> Đừng bao giờ trả toàn bộ danh sách cờ nội bộ chưa phát hành xuống bundle JavaScript frontend, và tuyệt đối không tin header do trình duyệt gửi lên kiểu <code>X-Use-New-Store: true</code>. Kẻ xấu đọc mã nguồn JS để lần ra các route beta/v2 (như <code>/api/v2/loans</code>) vốn đôi khi bị quên gắn rate limit hoặc kiểm quyền. <strong>Cách phòng:</strong> Đánh giá cờ hoàn toàn phía server, chỉ gửi xuống UI đúng giá trị boolean đã đánh giá mà màn hình đó cần, và gắn cùng lớp middleware xác thực/RBAC/rate-limit cho cả v1 lẫn v2.</li>
  <li><strong>Rò rỉ tác dụng phụ khi Backfill &amp; chạy nhầm môi trường production:</strong> Lỗi hay gặp là chạy dev/test với khoá lưu trữ thật và dịch vụ email thật: tệp rác lọt lên bucket production, email thật bay ra ngoài. Trong một đợt backfill, nếu script ghi qua hook ORM hay phát sự kiện domain mà quên cờ <code>isBackfill: true</code>, việc chạy lại 1 triệu dòng lịch sử sẽ bắn 1 triệu email/webhook giả tới người dùng và cổng thanh toán thật! <strong>Cách phòng:</strong> Tắt sạch tác dụng phụ (side-effect: email, push, webhook) trong nhánh backfill, bắt buộc xác nhận mã cụm đích, và bật mặc định hộp cát (sandbox) lưu trữ + email ngoài production.</li>
  <li><strong>Khuếch đại tải dây chuyền từ Dual-Write / Shadow Read:</strong> Nếu kho mới bị chậm hoặc treo trong khi ghi kép hay đọc bóng dùng chung nhóm kết nối (connection pool) với kho cũ hoặc không có timeout ngắn, mọi request tới kho cũ khoẻ mạnh sẽ bị kẹt chờ kho mới — biến một đợt di chuyển an toàn thành sập toàn hệ thống. <strong>Cách phòng:</strong> Tách riêng connection pool cho kho mới, đặt timeout ngắn (50–150 ms) cho nhánh secondary/shadow, chạy so sánh đọc bóng ngoài đường phản hồi chính, và nối sẵn cầu dao ngắt mạch (circuit breaker) / kill-switch tự cắt.</li>
</ol>

<h4>5 tình huống &ldquo;Nếu… thì sao?&rdquo; bạn sẽ gặp ngoài đời thật</h4>
<ul>
  <li><strong>Nếu trong buổi Design Review hai anh senior cãi nhau suốt 45 phút (ví dụ Postgres vs MongoDB) mà không ai chịu ai?</strong> Đừng đặt thêm 3 cuộc họp kéo dài nữa. Chỉ định một người chốt quyết định cuối (nguyên tắc &ldquo;Disagree and Commit — Không đồng tình nhưng cùng thực thi&rdquo;), chốt một thử nghiệm giới hạn 2 ngày đo số thật trên 1 triệu dòng giả lập, rồi khoá kết luận vào một ADR kèm Ngưỡng đổi ý (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</li>
  <li><strong>Nếu phát hiện lỗi nặng ở Pha 4 khi đã chuyển 50% lưu lượng đọc sang Kho mới — và còn rủi ro đọc dữ liệu cũ lúc canary thì sao?</strong> Gạt Kill-Switch thủ công (<code>killSwitch = true</code> hoặc <code>readCanaryPct = 0</code>) ngay lập tức. Chỉ vài giây sau, 100% lượt đọc quay về Kho cũ với <strong>0 mất dữ liệu</strong> trên kho gốc vì Kho cũ vẫn đang là Nguồn ghi chính nhận trọn 100% lượt ghi. Tuy nhiên, nhớ kỹ rủi ro tinh vi ở Pha 4 như ca <code>#77</code>: nếu một lượt ghi kép sang Kho mới bị timeout khi user đang nằm trong nhóm canary, user đó có thể đọc ngay dữ liệu cũ từ Kho mới (vừa trả thiết bị xong vẫn thấy <code>BORROWED</code> — vi phạm tính nhất quán <em>đọc-sau-ghi</em>). Vì vậy: (1) chỉ nâng nấc canary khi <code>dual_write_errors == 0</code> và độ trễ đối soát dưới ngưỡng, và (2) ghim các dòng vừa ghi gần đây hoặc chính user/phiên vừa ghi (vd một khoá Redis TTL ngắn hoặc cờ session) đọc tạm từ Kho cũ cho tới khi đối soát bắt kịp.</li>
  <li><strong>Nếu phát hiện lỗi nặng ở Pha 5 <em>sau khi</em> đã đảo quyền ghi chính sang Kho mới và tắt ghi sang Kho cũ?</strong> Lúc này bạn <strong>không được</strong> gạt ngược đọc thẳng về Kho cũ — vì Kho cũ đã thiếu toàn bộ dữ liệu phát sinh từ mốc cắt trở đi! Với bảng tối quan trọng (ví tiền, đặt phòng), hãy chèn thêm <strong>Pha 5A Ghi kép ngược (Reverse Dual-Write)</strong> — Kho mới làm Chính nhưng vẫn ghi ngược về Kho cũ thêm 3–7 ngày trước khi cắt hẳn; nếu đã tắt hẳn rồi thì chỉ còn cách vá tiến (roll-forward) hoặc backfill ngược.</li>
  <li><strong>Nếu phải chạy backfill lớn trên đúng 1 VPS 6 GB RAM như <code>cuongthai.com</code> (không có read replica riêng)?</strong> Hạ nhỏ cỡ lô (100–200 dòng mỗi 500–2.000 ms). Đĩa VPS từng đầy khi build Next.js ngày <strong>18/08/2026</strong> (<code>no space left on device</code>, tụt còn 1,8 GB trống); chạy backfill sinh thêm WAL và dead tuple MVCC trên chính đĩa PostgreSQL đó sẽ chạm trần tương tự, nên hãy theo dõi dung lượng đĩa trống liên tục và chủ động chạy <code>VACUUM</code> định kỳ giữa các chặng nếu backfill thực hiện <code>UPDATE</code> tại chỗ!</li>
  <li><strong>Nếu dịch vụ Feature Flag bên ngoài (LaunchDarkly / Unleash / Redis) sập đúng giờ cao điểm?</strong> Backend tuyệt đối <strong>không bao giờ</strong> gọi mạng đồng bộ tới máy chủ cờ trên từng HTTP request. Các SDK chuẩn giữ một <strong>bản chụp cấu hình ngay trong RAM (in-memory snapshot)</strong> cập nhật ngầm theo luồng/định kỳ; nếu máy chủ cờ sập, app vẫn đánh giá cờ trong vài micro-giây từ bản chụp gần nhất — còn khi khởi động lạnh mà mất kết nối, mọi cờ rơi về giá trị <code>fallback</code> ghi cứng trong mã nguồn (Fail-Safe Default).</li>
</ul>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Ở các đội ngũ vận hành bài bản, di chuyển lớn không bao giờ là &ldquo;một dev chạy script bash chiều thứ Sáu rồi cầu nguyện&rdquo;. Nó đi qua năm cổng kiểm soát rõ ràng:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ký duyệt ở buổi Design Review</div><div class="lz-nsub">Reviewer kiểm đủ 6 nhóm câu hỏi, ngân sách IOPS backfill, bất biến version guard và tiêu chí rollback cụ thể trước khi bắt đầu code.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Runbook &amp; Diễn tập Rollback (Game Day) trên Staging</div><div class="lz-nsub">Chạy trọn bộ kịch bản 5 pha — bao gồm cố ý gạt Kill-Switch — trên staging với lượng dữ liệu gần giống production trước khi chạm hệ thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bảng điều khiển + Dashboard đối soát thời gian thực</div><div class="lz-nsub">Gom các chỉ số sống lên một màn hình: <code>dual_write_errors</code>, <code>backfill_rows_per_sec</code>, CPU/IOPS DB, độ trễ replica, <code>reconciliation_diffs</code> và <code>shadow_read_mismatches</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cửa sổ chạy êm (Soak Window) trước điểm không quay đầu</div><div class="lz-nsub">Giữ mức 100% đọc ở Kho mới (và ghi kép ngược với bảng quan trọng) qua ít nhất một chu kỳ cao điểm thật (vd sáng thứ Hai hoặc kỳ chốt hoá đơn) trước khi tắt Kho cũ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Khai tử kho cũ + Dọn nợ cờ</div><div class="lz-nsub">Chụp bản lưu trữ lạnh Kho cũ, xoá sạch nhánh code dual-write cũ, đưa tên cờ đã xong vào danh sách cấm trên CI (<code>F06</code>) và đóng ADR di chuyển.</div></div></div>
</div>

<p>Trong một backend <strong>Node.js / Express + TypeScript</strong> thực tế (stack đang dùng trên <code>cuongthai.com</code>), bạn khởi tạo một Flag Service đọc bản chụp từ RAM một lần lúc app bật (cập nhật ngầm qua Redis pub/sub, Unleash hoặc tệp cấu hình có phiên bản) rồi bọc logic chọn kho ngay trong tầng repository adapter — không rải rác lệnh đọc <code>process.env</code> ở 30 controller <em>(đoạn TypeScript minh hoạ tích hợp — không chạy trực tiếp trong bài; bộ đánh giá cờ và mô phỏng 5 pha tương đương đã chạy thật ở Demo 2 và Demo 3 phía trên)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ tầng repository adapter di chuyển bằng Node.js/Express + TypeScript (không chạy trực tiếp;</span>
<span class="tok-comment">// bộ đánh giá cờ tất định và di chuyển 5 pha trên SQLite đã chạy thật ở Demo 2 &amp; Demo 3)</span>
interface LoanMigrationFlags {
  writeAuthority: &#39;legacy&#39; | &#39;new&#39;;
  dualWriteToNew: boolean;
  readMode: &#39;legacy&#39; | &#39;shadow_compare&#39; | &#39;canary&#39; | &#39;new_only&#39;;
  readCanaryPct: number;
  killSwitchToLegacy: boolean;
}

export async function getLoanById(loanId: number, userId: string, flags: LoanMigrationFlags) {
  if (flags.killSwitchToLegacy || flags.readMode === &#39;legacy&#39;) {
    return legacyLoanRepo.findById(loanId);
  }
  if (flags.readMode === &#39;shadow_compare&#39;) {
    const legacyRow = await legacyLoanRepo.findById(loanId);
    <span class="tok-comment">// So sánh ngầm bất đồng bộ có timeout ngắn để Kho mới không bao giờ làm chậm người dùng sống</span>
    void compareShadowAsync(loanId, legacyRow, { timeoutMs: 100 });
    return legacyRow;
  }
  const routeToNew =
    flags.readMode === &#39;new_only&#39; || bucketBps(&#39;mig.loans_v2.read_cutover&#39;, userId) &lt; flags.readCanaryPct * 100;
  return routeToNew ? newLoanRepo.findById(loanId) : legacyLoanRepo.findById(loanId);
}</code></pre>

<p><strong>Nếu bạn làm Spring Boot / Java</strong> (hay gặp ở các dự án doanh nghiệp): kiến trúc hoàn toàn tương đương dùng <strong>Unleash Java SDK</strong> hoặc <strong>Togglz</strong> (cache cờ ngay trong bộ nhớ JVM nên đánh giá cờ mất vài nano-giây) kết hợp hai Spring Data repository đứng sau một <code>LoanMigrationFacade</code> duy nhất, cộng thêm cổng <strong>GitHub Actions CI</strong> chạy Flag-Debt Linter lên tệp đăng ký cờ thật của repo (ví dụ <code>config/flags.json</code>) trên mọi pull request để chặn nợ cờ âm thầm tích tụ. Lưu ý rằng script Demo 3 mặc định dùng sẵn <code>dirtyRegistry</code> viết cứng để bạn thử mã thoát <code>1</code> trên máy; cổng CI thật bắt buộc đọc tệp JSON của repo (<code>FLAGS_FILE=config/flags.json</code>) rồi đưa vào đúng cùng hàm <code>lintFlagRegistry()</code> đó:</p>

<pre><code class="language-yaml"><span class="tok-comment"># Minh hoạ cổng GitHub Actions đọc tệp registry thật của repo (config/flags.json).</span>
<span class="tok-comment"># Lưu ý: script Demo 3 khi không truyền FLAGS_FILE hay CLEAN_ONLY=1 sẽ kiểm dirtyRegistry viết cứng nên luôn exit 1!</span>
name: Flag Debt &amp; Retired Key Gate
on: [pull_request]
jobs:
  flag-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Chặn cờ quá hạn và tái sử dụng tên cờ đã khai tử
        run: CI_CHECK=1 FLAGS_FILE=config/flags.json node chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code></pre>

<p><strong>Góc độ Outsourcing vs Product:</strong> Ở dự án outsourcing, khách hàng đôi khi vẫn cho phép đóng hệ thống bảo trì lúc 2 giờ sáng Chủ nhật để migrate. Dù được phép downtime, việc bạn chủ động đề xuất <strong>backfill keyset có checkpoint + script đối soát tự động + công tắc kill-switch</strong> vẫn ghi điểm rất mạnh: nếu 3 giờ 30 sáng gặp lỗi bất ngờ, cả đội dừng sạch trong 60 giây thay vì vỡ mốc mở cửa 6 giờ sáng!</p>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>(Intern / Fresher) Feature flag khác biến môi trường (<code>.env</code>) ở chỗ nào, và vì sao không dùng <code>.env</code> để mở dần 1% &rarr; 10% &rarr; 100%?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Sửa <code>.env</code> thường phải khởi động lại hoặc deploy lại container và đổi toàn bộ người dùng trên instance đó cùng lúc (0% hoặc 100%). Feature flag đánh giá động từ bản chụp cấu hình trong RAM, hỗ trợ allowlist và chia tỷ lệ tất định theo từng người dùng (<code>1% &rarr; 10% &rarr; 100%</code>), đồng thời cho phép tắt sự cố tức thì (kill-switch) không cần redeploy.</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao chia tỷ lệ phải băm <code>flagKey + userId</code> mà không dùng <code>Math.random()</code>?&rdquo; &rarr; Để đảm bảo bám dính (1 user không nhảy qua lại giữa 2 phiên bản mỗi lần F5), tính đơn điệu khi tăng %, và độc lập thống kê giữa các cờ chạy cùng lúc.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &ldquo;mỗi request gọi HTTP sang server feature flag để hỏi&rdquo; — làm tăng độ trễ và biến server cờ thành điểm hỏng đơn; SDK thật luôn cache cục bộ trong RAM kèm giá trị fallback an toàn.</li>
    </ul>
  </li>
  <li><strong>(1–2 năm) Vì sao không nên di chuyển bảng sống 10 triệu dòng bằng một câu <code>INSERT INTO new_table SELECT * FROM old_table</code>?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Một câu lệnh khổng lồ vắt kiệt IOPS ghi của DB (do khuếch đại ghi lên heap, index và WAL), kéo độ trễ replica tăng vọt, giữ giao dịch dài chặn <code>VACUUM</code> dọn rác MVCC trên PostgreSQL, sập ở 85% phải chạy lại từ 0, và vẫn bỏ sót toàn bộ lượt ghi sống phát sinh trong lúc copy. Chuẩn phải là bật ghi kép trước, rồi backfill keyset hãm tốc có lưu checkpoint.</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao phải dùng con trỏ keyset (<code>WHERE id &gt; last_id</code>) thay vì <code>LIMIT/OFFSET</code>?&rdquo; &rarr; Vì <code>OFFSET</code> bắt DB quét rồi bỏ toàn bộ các dòng đứng trước ở mỗi lô (tổng chi phí <code>O(N&sup2;)</code>), còn keyset trên chỉ mục giữ ổn định <code>O(log N)</code> mỗi lô.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ trả lời &ldquo;chạy lúc 2 giờ sáng cho vắng&rdquo; mà không tính ngân sách IOPS, không xử lý dữ liệu đang thay đổi và không có checkpoint khi worker sập.</li>
    </ul>
  </li>
  <li><strong>(2–3 năm) Khi Dual-Write và Backfill chạy song song trên dữ liệu đang bị <code>UPDATE</code>/<code>DELETE</code>, làm sao chặn Backfill cũ ghi đè dữ liệu mới và làm sao chứng minh hai kho khớp 100% trước khi chuyển đọc?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Trước hết làm xong Pha 0: rà soát mọi đường ghi vào bảng cũ và cưỡng chế cột <code>version</code> tăng đơn điệu bằng trigger <code>BEFORE UPDATE</code> ở tầng DB (hoặc <code>updated_at</code>/LSN do DB kiểm soát), rồi khoá mọi upsert bằng <code>ON CONFLICT DO UPDATE ... WHERE excluded.version &gt; target.version</code> để bản chụp backfill cũ tự động bị bỏ qua. Đổi xoá cứng thành xoá mềm tombstone (hoặc truyền sự kiện xoá qua Outbox/CDC), sau đó chạy bộ Đối soát 2 chiều liên tục (bỏ qua dòng vừa sửa trong N giây gần nhất để tránh báo lệch giả trên dữ liệu sống, đồng thời kiểm cả dòng thừa bên Mới) tới khi số lệch tiến về 0, rồi bật Dark/Shadow Read và nâng canary có cổng kiểm (<code>dual_write_errors == 0</code>, ghim dòng/user vừa ghi đọc từ Kho cũ để giữ đọc-sau-ghi).</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Rollback ở Pha 4 (50% đọc) khác gì rollback ở Pha 5 (sau khi đã tắt ghi Kho cũ)?&rdquo; &rarr; Pha 4 gạt Kill-Switch quay về Kho cũ tức thì không mất dữ liệu vì Kho cũ vẫn là Primary Writer; Pha 5 đã ngừng ghi Kho cũ nên muốn quay đầu an toàn phải có cửa sổ Reverse Dual-Write (ghi kép ngược) hoặc phải vá tiến/backfill ngược.</li>
      <li><em>Lỗi hay gặp:</em> Quên xử lý bản ghi bị xoá (missed deletes) hoặc tưởng rằng dual-write vào 2 CSDL riêng là nguyên tử 100% (bỏ qua tình huống kho B bị timeout).</li>
    </ul>
  </li>
  <li><strong>(Senior / Staff) Bạn được mời review tài liệu thiết kế cho một cuộc di chuyển CSDL sống lớn. 5 câu hỏi đầu tiên bạn hỏi là gì — và khi nào bạn sẽ chặn (block) chưa ký duyệt?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> (1) Ở mỗi pha, kho nào là Nguồn sự thật duy nhất? (2) Ngân sách IOPS backfill, cơ chế checkpoint keyset và trigger Pha 0 khoá cột version chống ghi đè là gì? (3) Xoá dữ liệu và lỗi ghi kép một nửa được đối soát 2 chiều liên tục tới khi số lệch tiến về 0 như thế nào? (4) Chỉ số nào kích hoạt circuit-breaker tự động hay kill-switch thủ công khi chuyển đọc, và đã diễn tập rollback trên staging chưa? (5) Đâu là điểm không quay đầu (tắt ghi cũ) và hạn chót xoá toàn bộ cờ di chuyển? Tôi chặn ký duyệt nếu thiếu kế hoạch rollback, thiếu chứng minh đối soát, hoặc gộp lệnh phá huỷ <code>DROP</code> chung đợt với deploy code mới.</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Làm sao ngăn feature flag biến thành thảm hoạ kiểu Knight Capital 2 năm sau?&rdquo; &rarr; Khoá cứng trong CI: bắt buộc có owner, ngày hết hạn cho cờ tạm, giá trị fallback an toàn, và danh sách đen cấm vĩnh viễn việc tái sử dụng tên cờ đã khai tử.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ soi cú pháp SQL hay tranh luận framework mà bỏ quên bất biến dữ liệu, vùng ảnh hưởng và đường lui khi sự cố xảy ra.</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước trên máy của bạn</h3>
<p>Cả ba bản demo đều dùng thuần thư viện có sẵn của Node.js (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:fs</code>, <code>node:os</code>) — không cần cài gói ngoài, không mở cổng mạng, chạy mượt trên macOS, Windows và Linux. Trên Node 22.13+ / 23.4+ / 26+, <code>node:sqlite</code> chạy thẳng không cần cờ (nếu máy bạn đang ở Node 22.5–22.12, thêm <code>--experimental-sqlite</code> ngay sau chữ <code>node</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Định cỡ IOPS backfill, toán vùng ảnh hưởng feature flag và chi phí phát hiện lỗi muộn</span>
node chay/sysd-12-4-review-migration/01-uoc-luong-backfill-va-review.mjs

<span class="tok-comment"># 2. Hai tệp SQLite vật lý: tái hiện lỗi backfill ghi đè dữ liệu sống, rồi chạy trọn 5 pha an toàn</span>
node chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs

<span class="tok-comment"># 3. Bộ đánh giá Feature Flag SHA-256 tất định + Cổng CI chặn nợ cờ (F01..F06)</span>
node chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Định cỡ lại backfill cho một VPS nhỏ hơn:</strong> Chạy <code>TOTAL_ROWS=25000000 DB_MAX_IOPS=2000 LIVE_PEAK_IOPS=1000 DEV_RATE_VND=300000 node chay/sysd-12-4-review-migration/01-uoc-luong-backfill-va-review.mjs</code>. Quan sát mức #3 (<code>250 dòng/s</code>) vốn an toàn trước đó nay nhảy lên <code>81.3%</code> (<code>VUOT NGUONG 80%</code>) — chỉ còn mức #4 (<code>100 dòng/s</code>, <code>62.5%</code>) hoặc lịch thích ứng (<code>144 dòng/s</code> cao điểm / <code>520 dòng/s</code> thấp điểm, xong trong <code>~22.11 giờ</code> nếu chạy từ 22:00) giữ được dưới trần 80%.</li>
  <li><strong>Diễn tập Circuit-Breaker tự động ở Pha 4:</strong> Chạy <code>SIMULATE_NEW_READ_ERROR=1 node chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs</code>. Kiểm tra ngay khi có lỗi đọc kho mới ở canary 25%, bộ ngắt mạch tự động bật (<code>Circuit-Breaker tu dong=true</code>, <code>fallback=1</code>, <code>client_errors=0</code>), toàn bộ lượt đọc còn lại rơi về <code>legacy-store.db</code> và Pha 5 tự động bị tạm dừng. (Nhớ rằng ngoài thực tế vẫn cần thêm <em>kill-switch thủ công</em> để trực sự cố tự gạt khi có lỗi nghiệp vụ tinh vi không văng exception.)</li>
  <li><strong>Thử Pha 5A Ghi kép ngược (Reverse Dual-Write, giữ đường quay đầu):</strong> Chạy <code>REVERSE_DUAL_WRITE=1 node chay/sysd-12-4-review-migration/02-mo-phong-di-chuyen-du-lieu-sqlite.mjs</code>. So sánh Pha 5 với lần chạy mặc định: lúc này <code>new-store.db</code> là Nguồn ghi chính (<code>#150 RETURNED v2, origin=new_primary</code>) VÀ <code>legacy-store.db</code> <strong>vẫn được cập nhật</strong> lên <code>RETURNED(v2)</code> thay vì đóng băng ở <code>BORROWED(v1)</code> — chứng minh cách cửa sổ ghi kép ngược 3–7 ngày giữ đường lui an toàn cho bảng quan trọng.</li>
  <li><strong>Kiểm mã thoát thật của cổng CI Flag-Debt Linter:</strong> Chạy <code>CI_CHECK=1 node chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code> rồi kiểm tra bằng <code>echo $?</code> (macOS/Linux) hoặc <code>$LASTEXITCODE</code> (PowerShell) để xác nhận mã thoát <code>1</code> chặn PR trên dữ liệu bẩn mẫu (<code>F04</code> cờ quá hạn + <code>F06</code> tái sử dụng tên cờ đã khai tử). Sau đó chạy <code>CI_CHECK=1 CLEAN_ONLY=1 node chay/sysd-12-4-review-migration/03-feature-flag-va-cong-review.mjs</code> (hoặc trỏ <code>FLAGS_FILE=...</code> tới tệp JSON sạch của bạn) và xác nhận mã thoát <code>0</code>.</li>
  <li><strong>Nâng cấp Design Doc của dự án LabFlow cho Lab 12.5 &amp; Capstone 13.4:</strong> Mở lại bản Design Doc LabFlow bạn đã viết từ Bài 12.1 và bổ sung một bảng <em>Kế hoạch Di chuyển &amp; Feature Flag</em> 10 dòng gồm đủ 5 cột: (a) Pha 0 kiểm kê đường ghi &amp; trigger version, (b) Kho ghi chính từng pha, (c) quy tắc đối soát liên tục &amp; đọc-sau-ghi, (d) ngưỡng circuit-breaker + kill-switch thủ công, và (e) ngày hết hạn cờ.</li>
</ol>
<p><strong>Đạt khi:</strong> Bước 1 in ra mức #3 vượt <code>81.3%</code> trong khi lịch thích ứng giữ &le; 80%; Bước 2 in <code>Circuit-Breaker tu dong=true</code> và dừng trước Pha 5 với <code>client_errors=0</code>; Bước 3 in <code>reverseDualWrite=true</code> với <code>#150</code> cập nhật lên <code>RETURNED(v2)</code> ở cả hai kho; Bước 4 trả mã thoát hệ điều hành <code>1</code> trên kho cờ bẩn mẫu và <code>0</code> khi bật <code>CLEAN_ONLY=1</code>; và bản Design Doc LabFlow của bạn trả lời gọn đủ 6 nhóm câu hỏi review để bước sang <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lab 12.5</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Design Review (Thẩm định thiết kế)</span><span class="v">Buổi kiểm tra tài liệu thiết kế trước khi viết mã để bắt sớm lỗ hổng tải, điểm hỏng, di chuyển dữ liệu, bảo mật và rollback ngay trên giấy.</span></div>
  <div class="kv"><span class="k">Dual-Write (Ghi kép)</span><span class="v">Kỹ thuật ghi mọi thay đổi sống vào cả kho cũ (Nguồn sự thật) lẫn kho mới (bản sao phụ) trong thời kỳ di chuyển để giữ dữ liệu mới đồng bộ lúc đang nạp bù lịch sử.</span></div>
  <div class="kv"><span class="k">Throttled Keyset Backfill (Nạp bù keyset hãm tốc)</span><span class="v">Copy dữ liệu lịch sử theo từng lô nhỏ có giới hạn tốc độ dùng con trỏ chỉ mục (<code>WHERE id &gt; last_id</code>) kèm checkpoint để không làm nghẽn traffic sống và chạy tiếp được khi sập.</span></div>
  <div class="kv"><span class="k">Version Guard (Chốt phiên bản chống ghi đè cũ)</span><span class="v">Điều kiện cập nhật <code>WHERE excluded.version &gt; target.version</code> chặn bản chụp backfill cũ ghi đè lên dữ liệu sống mới hơn vừa được ghi kép.</span></div>
  <div class="kv"><span class="k">Reconciliation / Verifier (Bộ đối soát)</span><span class="v">Tiến trình chạy ngoài luồng liên tục cả hai chiều (Cũ &harr; Mới) để phát hiện và vá mọi lượt ghi kép bị rơi do timeout, bản ghi xoá mềm và dòng thừa tới khi số lệch dai dẳng tiến về 0.</span></div>
  <div class="kv"><span class="k">Dark Read / Shadow Read (Đọc bóng)</span><span class="v">Trả kết quả từ Kho cũ cho người dùng nhưng ngầm đọc và so sánh thêm với Kho mới để kiểm tra độ đúng và độ trễ với 0% rủi ro cho khách.</span></div>
  <div class="kv"><span class="k">Feature Flag &amp; Kill-Switch (Cờ tính năng &amp; Công tắc ngắt)</span><span class="v">Cơ chế điều khiển lúc chạy tách việc triển khai mã (deploy) khỏi việc mở cho người dùng (release), hỗ trợ chia tỷ lệ bám dính và tắt khẩn cấp về mặc định an toàn không cần redeploy.</span></div>
  <div class="kv"><span class="k">Flag Debt (Nợ cờ tính năng)</span><span class="v">Các cờ tạm quá hạn hoặc vô chủ cùng nhánh mã chết bị bỏ quên làm bùng nổ số trạng thái test (<code>2<sup>N</sup></code>) và có nguy cơ kích hoạt lại mã hỏng nếu tên cờ cũ bị tái sử dụng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Design review đi tìm vết nứt trên giấy, không phải trận cãi thắng-thua:</strong> gửi tài liệu trước 24–48 giờ, xử lý góp ý nhỏ bất đồng bộ, và dành trọn 45 phút họp cho 6 nhóm câu hỏi rủi ro cao (tải/chi phí, điểm hỏng, di chuyển sống, tương thích rollback, bảo mật/lạm dụng và phương án đã loại).</li>
  <li><strong>Định cỡ IOPS backfill trước khi chạm production:</strong> luôn chừa tối thiểu 20% dự phòng trên đỉnh tải sống, phân trang bằng con trỏ keyset (cấm <code>OFFSET</code>), lưu checkpoint sau mỗi lô và khoá đơn luồng để 2 worker không chạy chồng nhau.</li>
  <li><strong>Tuyệt đối không để hai kho làm nguồn sự thật song song:</strong> bắt đầu từ Pha 0 (rà mọi đường ghi + khoá cột <code>version</code> ở tầng DB), rồi đi đúng Pha 1–5 — Dual-Write (Cũ = Chính) &rarr; Backfill có Version Guard &rarr; Đối soát 2 chiều liên tục (số lệch &rarr; 0) + Đọc bóng &rarr; Chuyển đọc có cổng kiểm qua Feature Flag (rollback tức thì 0 mất dữ liệu + bảo vệ đọc-sau-ghi) &rarr; Đảo quyền ghi chính (kèm Pha 5A ghi kép ngược với bảng quan trọng) &rarr; Tắt và lưu trữ kho cũ.</li>
  <li><strong>Version guard và tombstone chặn đứng lỗi hỏng dữ liệu âm thầm:</strong> thiếu <code>WHERE excluded.version &gt; target.version</code> và xoá mềm tombstone, các lượt sửa/xoá đồng thời sẽ âm thầm làm sai lệch kho mới mà không hề phát sinh lỗi SQL.</li>
  <li><strong>Feature flag tách deploy khỏi release — nhưng đòi hỏi kỷ luật dọn dẹp thép:</strong> đánh giá trong RAM bằng băm tất định <code>SHA-256(flagKey:entityId)</code>, luôn có mặc định an toàn (fail-safe), xoá cờ tạm đúng hạn và cấm vĩnh viễn việc tái sử dụng tên cờ đã khai tử (bài học Knight Capital 2012).</li>
  <li><strong>Bước tiếp theo:</strong> ghép trọn toàn bộ Chương 12 (Design Doc, ADR, Modular Monolith/Strangler Fig, Design Review &amp; Di chuyển 5 pha) vào <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lab 12.5 + Mốc dự án 12</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-12-6-quiz">Kiểm tra Chương 12 (12.6)</a> ngay trước dự án cuối khoá LabFlow AI ở Chương 13!</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Bài viết kỹ thuật chính thức kể lại cuộc di chuyển kho tin nhắn đang chạy thật của Discord từ Cassandra sang ScyllaDB không cần tắt hệ thống.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chương 8: Release Engineering</span><span class="lc-sub">Hướng dẫn chính thức về bản dựng tái lập được, phát hành từng nấc, tách cấu hình khỏi mã nguồn và quy trình phát hành an toàn.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chương 3: Embracing Risk</span><span class="lc-sub">Cách dùng ngân sách lỗi (error budget) để quyết định tốc độ phát hành, thời điểm tạm dừng di chuyển rủi ro và cân bằng độ tin cậy với tốc độ.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&#39; Library</span><span class="lc-sub">Tập bài viết thực chiến về tự động hoá triển khai an toàn, thu nhỏ vùng ảnh hưởng (blast radius), timeout/retry và quy trình sẵn sàng vận hành.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking &amp; Advisory Locks</span><span class="lc-sub">Tham chiếu chính xác về các chế độ khoá bảng và khoá tư vấn (<code>pg_try_advisory_lock</code>) để chạy migration và backfill đơn luồng an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.5 — 🧪 Lab 12: Design Docs, ADRs & Live Migration (FleetGrid) & 🛠 Milestone 12|||12.5 — 🧪 Lab 12: Design Doc, ADR & Di chuyển sống (FleetGrid) & 🛠 Mốc dự án 12",
      slug: "sysd-12-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 12 qua bài lab kiểm toán 4 cửa cho hệ điều phối bảo dưỡng xe FleetGrid chạy thật trên node:sqlite và node:crypto (Design Doc 8 chốt & Expand-Contract rollback, sổ ADR 8 chốt + đồ thị Supersedes 2 chiều + khoá deploy 2 kết nối chốt SHA, Fitness Function Modular Monolith + Strangler Fig 2 CSDL, và ngân sách IOPS backfill + di chuyển sống 5 pha có Version Guard/Checkpoint/Đối soát 2 chiều/Circuit-Breaker + Feature Flag SHA-256 & Flag-Debt Linter) cùng Mốc dự án 12 sẵn sàng cho Capstone Chương 13.",
      content: `
${G12_5}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.5 · Lab &amp; Course Project Milestone 12</span>
<h2>Auditing Design Docs, ADRs, Modular Monolith Boundaries, and 5-Phase Live Migrations Through 4 Executable Gates</h2>
<p class="lead">Put every pillar of Chapter 12 to the test at once: audit and rescue four real architectural blind spots in <strong>FleetGrid (<code>fleetgrid.vn</code>)</strong> with standalone Node.js + <code>node:sqlite</code> + <code>node:crypto</code> verification scripts, then complete <strong>Project Milestone 12</strong> so your own design doc and ADR ledger are ready for the Chapter 13 Capstone defense.</p>

<div class="callout ok"><p>↪ Covered in earlier courses: basic RFC &amp; ADR writing in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork 5.3</a> &amp; <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">5.2</a>, monolith-vs-services trade-offs in <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4</a>, DDL locking &amp; two-version migration windows in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-3-khoa-va-thoi-gian">Deploy VPS 5.3</a> &amp; <a href="/courses/prisma-orm/learn?lessonSlug=pr-11-3-migration-khi-deploy">Prisma ORM 11.3</a>, and feature-flag basics in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging Methodically 10.3</a>. This lab skips those fundamentals and wires all four lessons of Chapter 12 (Lessons 12.1–12.4) into one end-to-end executable architecture audit.</p></div>

<div class="callout warn"><p><strong>Looking ahead:</strong> Formal Nygard/MADR governance and Strangler Fig anti-corruption layers will be explored further in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Software Architecture 2.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Software Architecture 10.4</a>, and <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-12-5-strangler">Cloud Architecture 12.5</a> (those courses are still being finalized). Everything required to complete this lab is self-contained right here.</p></div>

<h3>1. Real-World Scenario &amp; Lab 12 Brief: Rescuing 4 Architectural Blind Spots at FleetGrid Before Peak Season</h3>
<p>Picture renovating a <strong>busy vehicle inspection and maintenance center that cannot close a single service bay</strong> while cars keep rolling in every minute. Four safeguards keep that renovation from turning into gridlock: (1) a <strong>clear engineering blueprint</strong> that states what you will NOT touch and keeps the old lane drivable until the new lane passes inspection (Design Doc + Expand-Contract); (2) <strong>permanent brass plaques bolted to the load-bearing pillars</strong> explaining why lane 2 exists and banning two crews from pouring concrete over each other (ADRs + exclusive SHA-pinned deploy lock); (3) <strong>solid partition walls between the parts warehouse and the cashier desk</strong> so mechanics cannot sneak into the ledger, plus a parallel test lane before redirecting live cars (Modular Monolith Fitness Function + Strangler Fig); and (4) <strong>traffic-throttling cones and a master lane switch</strong> so moving 8 million historical service records never clogs live check-ins and one flick returns traffic to safety (IOPS-budgeted 5-phase migration + deterministic Feature Flags).</p>

<p>Your 4-engineer backend team operates <strong>FleetGrid (<code>fleetgrid.vn</code>)</strong>, an automotive and EV maintenance dispatch platform serving <strong>120 workshops</strong> (~80,000 service orders/month, <strong>8,000,000 historical rows</strong>) on a Modular Monolith (Express/TypeScript + PostgreSQL + Redis). Ahead of the seasonal maintenance surge, the team must migrate the legacy free-text column <code>bay_label</code> (e.g. <code>"BAY-01@09:00"</code>) to structured slots, isolate a hot EV battery telemetry stream, and move mutable <code>service_orders</code> rows onto a versioned store with <strong>zero planned downtime</strong> (staying within a <strong>99.9% SLO = 43.2 minutes/month</strong> error budget). Right now, the repository fails all four Chapter 12 audit gates.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · 12.1</span><span class="lz-t">Design Doc &amp; Expand-Contract</span><span class="lz-d">Pass an 8-check Design Doc linter (&le; 2,500 words, Non-Goals, Alternatives Rejected + Reversibility Trigger, no premature DROP COLUMN) and prove v1 survives a canary-scoped 5xx Abort on SQLite.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · 12.2</span><span class="lz-t">ADR Ledger &amp; Deploy Lock</span><span class="lz-d">Eliminate duplicate ADR IDs and ghost <code>Supersedes</code> links across 8 checks (<code>ADR-&#92;d{3,4}</code>), then prove two live SQLite connections use <code>BEGIN IMMEDIATE</code> for atomic lock acquisition on a lease-backed <code>PRIMARY KEY</code> row (<code>expires_at</code> + owner/SHA release).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · 12.3</span><span class="lz-t">Boundaries &amp; Strangler Fig</span><span class="lz-d">Quantify modeled 4-dev ops tax &amp; serial availability across 4 synchronous hops (of 6 microservices: 99.9%^4), pass B01/B02/B03 fitness checks with 0 violations, and run 4-phase Strangler Fig across 2 SQLite DBs with Shadow Parity gating.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · 12.4</span><span class="lz-t">5-Phase Migration &amp; Flags</span><span class="lz-d">Throttle backfill &le; 80% DB_MAX_IOPS, survive worker crash/resume + block stale overwrites with Version Guard + 2-way reconciler + Circuit-Breaker, and pass SHA-256 Flag + Flag-Debt Linter (F01–F06).</span></div>
</div>

<p><strong>Numbered Lab Requirements:</strong></p>
<ol>
  <li><strong>Run the starter audit first</strong> (<code>chay/sysd-12-5-lab/01-khung-bat-dau.mjs</code>) and inspect every failing metric: <code>doc_score=13/100</code>, <code>no such column: bay_label</code>, duplicate <code>ADR-0002</code>, ghost link <code>ADR-0099</code>, 3 boundary violations (<code>B01/B02/B03</code>), <code>2/20</code> leaked telemetry bugs, <code>248.3%</code> IOPS overload, clobbered order <code>#37</code>, and <code>182/500</code> flickering flags.</li>
  <li><strong>Fix Gate 1 (Design Doc &amp; Rollback):</strong> bring the FleetGrid Design Doc to <code>100/100</code> (8/8 checks) and replace the destructive <code>DROP COLUMN</code> with 4-phase Expand-Contract + a canary-only 5xx Abort gate (<code>MIN_CANARY_SAMPLES=12</code> demo floor paired with <code>MIN_CANARY_ERRORS=3</code>) so <code>v1</code> reads <code>120/120</code> orders cleanly after rollback and backfill leaves <code>0</code> nulls.</li>
  <li><strong>Fix Gate 2 (ADR Ledger &amp; Deploy Exclusivity):</strong> create a clean 3-ADR ledger (<code>ADR-0001</code>–<code>ADR-0003</code>, checked with <code>ADR-&#92;d{3,4}</code> so both 3- and 4-digit IDs work) with bidirectional <code>Superseded by</code> &harr; <code>Supersedes</code> links and quantified Reversibility Triggers, then verify two real SQLite connections block concurrent deploys with <code>database is locked</code> (during atomic claim) and <code>UNIQUE constraint failed</code> (while the lease row is active) while pinning <code>commit_sha</code>, setting <code>expires_at</code>, and guarding release by <code>owner + commit_sha</code>.</li>
  <li><strong>Fix Gate 3 (Modular Monolith &amp; Strangler Fig):</strong> prove with numbers why 4 engineers stay on Modular Monolith (with selective extraction only), pass the <code>B01/B02/B03</code> Fitness Function with <code>0</code> violations, and execute 4-phase Strangler Fig across 2 physical SQLite files so Phase 2A catches <code>v2.0-buggy</code> (<code>18/20</code>), Phase 2B approves <code>v2.1-fixed</code> (<code>20/20</code>), Phase 3 routes Canary stably by <code>vehicleId</code>, and Phase 4 cuts over with <code>+0</code> new writes to Monolith.</li>
  <li><strong>Fix Gate 4 (IOPS Budget, 5-Phase Live Migration &amp; Flags):</strong> cap backfill below <code>80%</code> IOPS, protect mutable rows with <code>ON CONFLICT ... WHERE excluded.version &gt; service_orders_v2.version</code> (<code>#37</code> stays <code>DONE v2</code>), persist keyset checkpoints across a simulated crash, converge 2-way reconciliation to <code>0</code> drift, wire an automatic Canary Read Circuit-Breaker, and enforce monotonic SHA-256 flags + Flag-Debt Linter (<code>F01</code>–<code>F06</code>).</li>
  <li><strong>Verify 2&times; Stress &amp; Incident Drill modes:</strong> pass the exact same script under <code>2&times;</code> row volume + lower IOPS + <code>FG_REVERSE_DUAL_WRITE=1</code>, and prove safety under <code>FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1</code>.</li>
</ol>

<h3>2. Starter Code (Standalone &amp; Executable) — Seeing All 4 Chapter 12 Blind Spots Fail by the Numbers</h3>
<p class="note-ct"><strong>Runtime note:</strong> All scripts in <code>chay/sysd-12-5-lab/</code> run strictly on built-in Node.js modules (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:fs</code>, <code>node:os</code>, <code>node:path</code>) with zero external packages and zero open sockets. Measured on the authoring machine (macOS arm64, Node v26.8.1) — your machine may differ slightly in wall-clock speed. On Node 22 LTS, <code>node:sqlite</code> works without flags from Node 22.13+ (use <code>--experimental-sqlite</code> on Node 22.5–22.12).</p>

<pre><code class="language-javascript">// chay/sysd-12-5-lab/01-khung-bat-dau.mjs (excerpt of the 4 intentional blind spots)
// Run full file: node chay/sysd-12-5-lab/01-khung-bat-dau.mjs

// --- GATE 1 BLIND SPOT: DROP COLUMN in the first release breaks v1 rollback ---
db1.exec(&#96;ALTER TABLE service_orders ADD COLUMN bay_code TEXT;&#96;);
db1.exec(&#96;ALTER TABLE service_orders DROP COLUMN bay_label;&#96;);
// When v2 spikes 5xx and ops rolls back to Docker image v1:
db1.prepare('SELECT id, bay_label FROM service_orders').all(); // -&gt; no such column: bay_label!

// --- GATE 2 BLIND SPOT: duplicate ADR-0002 (different filenames -&gt; Git does NOT conflict!) ---
const brokenAdrs = [
  { file: '0002-direct-orders-table.md', id: 'ADR-0002', supersedes: null },
  { file: '0002-auto-deploy-on-push.md', id: 'ADR-0002', supersedes: 'ADR-0099' }, // ghost link!
];

// --- GATE 3 BLIND SPOT: cross-module internal import + SQL JOIN + cycle + no Shadow Parity ---
// orders/order.service.mjs imports '../parts/internal/stock.repo.mjs' (B01),
// runs 'SELECT ... FROM orders_tickets JOIN parts_inventory' (B02),
// and cycles orders &lt;-&gt; billing (B03); telemetry v2.0-buggy uses tempC &gt;= 55 instead of &gt; 55.

// --- GATE 4 BLIND SPOT: 2500 rows/s IOPS overload + INSERT OR REPLACE clobber + random flag ---
const naiveUtilPct = ((CFG.livePeakIops + 2500 * CFG.writeAmp) / CFG.dbMaxIops) * 100; // 248.3%!
newDb.prepare('INSERT OR REPLACE INTO service_orders_v2 VALUES (?, ?, ?)')
  .run(staleSnap.id, staleSnap.status, staleSnap.version); // downgrades #37 DONE(v2) -&gt; OPEN(v1)!
const flicker = (pseudoRand() &lt; 0.25) !== (pseudoRand() &lt; 0.25); // flips every request!</code></pre>

<p>Real terminal output from running <code>node chay/sysd-12-5-lab/01-khung-bat-dau.mjs</code>:</p>
<div class="out">========================================================================
FLEETGRID (fleetgrid.vn) — KIEM TOAN 4 CUA CHUONG 12 (BAN KHOI DAU LOI)
Cau hinh: team=4 dev | rows=8,000,000 | DB_MAX_IOPS=3000 | LIVE_PEAK=1200
========================================================================

[FAIL] GATE-1 — Design Doc (8 chot) &amp; Rollback Expand-Contract (12.1)
       doc_score=13/100 (truot: G02,G03,G04,G05,G06,G07,G08) | rollback_v1_ok=false | loi_sqlite="no such column: bay_label"
[FAIL] GATE-2 — So ADR + Do thi Supersedes + Khoa Deploy chot SHA (12.2)
       trung_ma=[ADR-0002] | lien_ket_ma=[ADR-0002-&gt;ADR-0099] | thieu_Alt_Trigger=2 | loi_race="no such column: priority_tier"
[FAIL] GATE-3 — Modular Monolith Fitness Function &amp; Strangler Fig (12.3)
       vi_pham_ranh_gioi=3 (B01:orders/order.service.mjs-&gt;parts/internal/stock.repo.mjs; B02:orders/order.service.mjs-&gt;table:parts_inventory; B03:cycle(billing&lt;-&gt;orders)) | shadow_parity=BO_QUA | loi_lot_khach=2/20
[FAIL] GATE-4 — Ngan sach IOPS + Di chuyen song 5 pha + Feature Flag (12.4)
       iops_backfill=248.3% (&gt; 80%) | don_#37_sau_backfill=OPEN(v1) [CLOBBERED!] | flag_flicker=182/500

------------------------------------------------------------------------
TONG KET BAN KHOI DAU: 0/4 cua PASS | ALL_PASS=false
Nhiem vu cua ban: sua lan luot 4 cua de dat 4/4 PASS ca mac dinh lan stress 2x.
------------------------------------------------------------------------</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>git revert</code> or rolling back a Docker image as an automatic safety net.</strong> As Gate 1 just proved on real SQLite, the moment you drop or rename a column in the same deployment window, rolling back application image <code>v2 &rarr; v1</code> crashes immediately with <code>no such column: bay_label</code>. Only an Expand-Contract schema that remains backward-compatible with <code>v1</code> throughout the canary window makes instant rollback genuinely safe.</p></div>

<h3>3. 3-Tier Hints (Open the Next Tier Only When Stuck)</h3>
<p>Modify <code>chay/sysd-12-5-lab/01-khung-bat-dau.mjs</code> (or write your own script) gate by gate until every line turns <code>[PASS]</code>. Read Tier 1 for architectural direction, Tier 2 for exact formulas and invariants, and Tier 3 only if a subtle bug keeps blocking you.</p>

<div class="callout ok"><p><strong>Tier 1 Hint — Architectural direction (no code):</strong></p>
<ul>
  <li><strong>Gate 1 (12.1):</strong> Keep the Design Doc inside the reading budget (&le; 2,500 words) with explicit <code>Non-Goals</code>, a baseline option plus rejected option with a numeric <code>Reversibility Trigger</code>, Failure Modes, and a 4-phase Expand-Contract plan where <code>DROP COLUMN</code> lives strictly inside Phase 4 (a separate release). Measure 5xx error rate on the <em>canary slice alone</em>, not the global average.</li>
  <li><strong>Gate 2 (12.2):</strong> Give each ADR a unique 3- or 4-digit zero-padded ID (<code>ADR-&#92;d{3,4}</code>, matching both FleetGrid's <code>ADR-0001</code> and Milestone 12's <code>ADR-001</code>–<code>ADR-013</code>) checked by CI (never rely on Git merge conflicts), enforce two-way lifecycle links (<code>Superseded by ADR-0003</code> must match <code>Supersedes: ADR-0002</code>), and use a short SQLite <code>BEGIN IMMEDIATE</code> transaction (like holding the key to the accounting room just long enough to record your entry) to atomically claim a lease-backed <code>PRIMARY KEY(env)</code> lock row (<code>owner</code>, <code>commit_sha</code>, <code>expires_at</code>) before any migration or swap.</li>
  <li><strong>Gate 3 (12.3):</strong> Enforce Modular Monolith boundaries automatically (public API imports only, module-owned table prefixes only, DFS cycle check). In Strangler Fig, keep the Monolith as the primary responder during Shadow Parity (silently mirroring live requests to the new service and comparing responses 1-to-1) and refuse to open Canary unless parity hits 100%.</li>
  <li><strong>Gate 4 (12.4):</strong> Compute backfill rows/s from remaining IOPS headroom below <code>80%</code>, guard every backfill upsert with an increasing <code>version</code> predicate, save keyset <code>last_id</code> checkpoints (cursor of the last copied primary key) per batch, reconcile bidirectionally (updates + soft-delete tombstones — stamping "VOID" on a receipt instead of tearing it up — + orphan deletes), and evaluate flags via SHA-256 basis points (<code>1/100</code> of 1%, i.e., <code>0..9999</code>) with per-flag salt and a strict precedence chain.</li>
</ul></div>

<div class="callout warn"><p><strong>Tier 2 Hint — Exact formulas, schemas, and invariants:</strong></p>
<ul>
  <li><strong>Gate 1:</strong> Split the doc text before <code>Phase 4 (Contract</code> and verify regex <code>/ALTER&#92;s+TABLE&#92;s+&#92;w+&#92;s+(DROP|RENAME)&#92;s+COLUMN/i</code> does NOT match the pre-Contract portion. Require BOTH <code>v2Total &gt;= 12</code> (<code>MIN_CANARY_SAMPLES</code> — a small demo floor for 200 simulated requests) AND <code>v2Err &gt;= 3</code> (<code>MIN_CANARY_ERRORS</code>) before evaluating <code>(v2Err / v2Total) * 100 &gt; 1.0</code>. Note why: against a <code>1%</code> threshold, <code>1</code> error out of <code>12</code> requests is already <code>8.33% &gt; 1%</code>, so a sample floor of <code>12</code> alone cannot prevent single-error false alarms; production gates combine an absolute error floor (&ge; 3 errors) with a much larger sample floor (hundreds of requests) or a statistical confidence interval (e.g., Wilson lower bound).</li>
  <li><strong>Gate 2:</strong> Match ADR IDs with <code>ADR-&#92;d{3,4}</code> so both 3-digit (<code>ADR-013</code>) and 4-digit (<code>ADR-0001</code>) ledgers pass cleanly. Open <strong>two separate</strong> <code>DatabaseSync(lockDbPath)</code> connections to the same temporary file in WAL (Write-Ahead Logging) mode. Hold <code>BEGIN IMMEDIATE</code> on <code>conn1</code> only for the short atomic claim of the <code>deploy_locks(env PK, commit_sha, owner, status, expires_at)</code> row (never wrap the entire deploy inside one SQLite transaction!), attempt <code>BEGIN IMMEDIATE</code> on <code>conn2</code> (expects <code>database is locked</code>), commit <code>conn1</code>, then attempt a duplicate <code>INSERT</code> on <code>conn2</code> (expects <code>UNIQUE constraint failed</code>), and verify that release checks both <code>owner</code> and <code>commit_sha</code>.</li>
  <li><strong>Gate 3:</strong> Suppose a 6-microservice architecture puts <strong>4 synchronous services on a single order request's critical path</strong> (e.g., Auth &rarr; Orders &rarr; Parts &rarr; Billing, while Telemetry and Notifications run asynchronously). At 99.9% each, serial availability drops to <code>0.999^4 = 99.6006%</code> (~<code>172.54</code> min/month downtime, 4&times; a single 43.2 min budget; if all 6 were synchronous, <code>0.999^6 &approx; 99.40%</code> &approx; <code>259</code> min/month). Hash <code>vehicleId</code> into basis points <code>0..9999</code> so Canary traffic stays sticky per vehicle, and backfill Phase 2 events into <code>telemetry-svc.db</code> before Phase 3.</li>
  <li><strong>Gate 4:</strong> Safe peak backfill budget: <code>avail = DB_MAX_IOPS * (safeUtilPct/100) - livePeakIops</code>; keep a 75% safety margin: <code>rowsPerSec = Math.floor((avail * 0.75) / writeAmp)</code>. Version Guard SQL: <code>INSERT INTO service_orders_v2 ... ON CONFLICT(id) DO UPDATE SET ... WHERE excluded.version &gt; service_orders_v2.version</code>. Flag precedence: <code>corruptConfig (false) &rarr; killSwitch (false) &rarr; allowlist (true) &rarr; SHA-256(key:salt:userId) % 10000 &lt; pct * 100</code>.</li>
</ul></div>

<div class="callout danger"><p><strong>Tier 3 Hint — The 4 most common implementation pitfalls (close to the solution):</strong></p>
<ul>
  <li><strong>Global 5xx masks canary failures (and a tiny sample floor alone does not stop false alarms):</strong> At 10% canary traffic, a 25% bug on <code>v2</code> looks like only 2.5% globally — and a 5% bug on a 20% canary equals <strong>exactly 1.0%</strong> globally, failing to cross a <code>&gt; 1.0%</code> gate (while a 4% bug drops to 0.8%). Always compute the Abort rate on <code>v2Err / (v2Ok + v2Err)</code>, AND pair it with a minimum absolute error count (e.g., <code>MIN_CANARY_ERRORS = 3</code>) plus a large enough sample size or confidence interval in production — because with <code>MIN_CANARY_SAMPLES = 12</code> (used here strictly for a small 200-request demo), even 1 single error is <code>8.33% &gt; 1%</code>!</li>
  <li><strong>Two connections to <code>:memory:</code> do NOT share a database:</strong> In Gate 2, opening two <code>new DatabaseSync(':memory:')</code> instances creates two completely isolated RAM databases — <code>conn2</code> will never collide with <code>conn1</code>! You must point both connections at the same temporary file path in <code>os.tmpdir()</code> and clean it up in <code>finally</code>.</li>
  <li><strong>Using <code>&gt;=</code> instead of <code>&gt;</code> in Version Guard:</strong> Writing <code>WHERE excluded.version &gt;= service_orders_v2.version</code> lets a stale or retried backfill batch overwrite metadata of an equal-version row unnecessarily and breaks idempotent change counting (<code>res.changes === 0</code>). Strict <code>&gt;</code> ensures stale snapshots are ignored cleanly.</li>
  <li><strong>Hashing only <code>userId</code>, skipping per-flag <code>salt</code>, or reusing retired keys:</strong> Hashing <em>only</em> <code>userId</code> (omitting both <code>flagKey</code> and <code>salt</code>) routes the exact same 25% of users into every 25% rollout (100% overlap!). In our function <code>SHA-256(flagKey:salt:userId)</code>, two flags with different <code>flagKey</code>s already intersect independently around ~<code>6.25%</code>; the dedicated per-flag <code>salt</code> exists so you can <strong>reshuffle user cohorts when rerunning an experiment</strong> (or decouple two rollouts that accidentally share a key/suffix) without renaming the flag key. And never reuse a retired flag key — as the 2012 Knight Capital incident proved, resurrecting an old key can awaken dormant code paths.</li>
</ul></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Design Doc + Expand-Contract (12.1)</div><div class="lz-nsub">&le; 2,500 words, Non-Goals, Alternatives + Trigger, Canary-only 5xx Abort &rarr; v1 rollback reads 120/120 with 0 errors.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ADR Ledger + SHA Deploy Lock (12.2)</div><div class="lz-nsub">8-check validator (<code>ADR-&#92;d{3,4}</code> unique IDs + 2-way Supersedes graph) + short <code>BEGIN IMMEDIATE</code> atomic claim on a lease-backed <code>PRIMARY KEY</code> lock row.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Modular Monolith + Strangler Fig (12.3)</div><div class="lz-nsub">B01/B02/B03 CI fitness function (0 violations) + 4-phase Strangler Fig across 2 DBs gated by 100% Shadow Parity.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">IOPS Budget + 5-Phase + Flags (12.4)</div><div class="lz-nsub">&le; 80% IOPS throttling, Version Guard + Checkpoint + 2-way Reconciler + Circuit-Breaker + SHA-256 Flag &amp; F01–F06 Linter.</div></div></div>
</div>

<h3>4. Lab 12 Rubric (Total: 10 Points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max Points</th><th>Pass Evidence (Directly Verifiable from Code &amp; Output)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Gate 1 — Design Doc (8 Checks) &amp; Expand-Contract Rollback</strong></td><td>2.25</td><td>Design Doc scores <code>100/100</code> (&le; 2,500 words, no <code>DROP/RENAME</code> before Phase 4); Canary-only 5xx Abort fires at req <code>#120</code> (<code>25.00% = 3/12, &gt;= 3 errors &gt; 1.00%</code>); rollback <code>v1</code> reads <code>120/120</code> rows cleanly; backfill finishes with <code>remaining_null=0</code>.</td></tr>
    <tr><td><strong>2. Gate 2 — ADR Ledger (8 Checks + 2-Way Graph) &amp; Deploy Lock</strong></td><td>2.25</td><td>All 3 ADRs pass <code>8/8</code> checks (<code>ADR-&#92;d{3,4}</code>) with <code>0</code> duplicate IDs and valid <code>ADR-0002 &harr; ADR-0003</code> bidirectional links; 2 real SQLite connections prove <code>database is locked</code> + <code>UNIQUE constraint failed</code> while pinning <code>commit_sha</code> + <code>expires_at</code> lease and guarding release by <code>owner + commit_sha</code>.</td></tr>
    <tr><td><strong>3. Gate 3 — Modular Monolith Fitness Function &amp; Strangler Fig</strong></td><td>2.25</td><td>Quantifies modeled 4-dev ops tax &amp; serial availability across 4 synchronous hops (of 6 microservices: <code>99.9%^4 = 99.6006%</code>); Fitness Function passes <code>B01/B02/B03</code> with <code>0</code> violations &amp; <code>0</code> cycles; Strangler Fig catches <code>v2.0-buggy</code> (<code>18/20</code>), passes <code>v2.1-fixed</code> (<code>20/20</code>), cuts over with <code>+0</code> Monolith writes and <code>120/120</code> telemetry rows.</td></tr>
    <tr><td><strong>4. Gate 4 — IOPS Budget, 5-Phase Live Migration &amp; Feature Flags</strong></td><td>2.25</td><td>Backfill stays <code>&le; 80%</code> DB_MAX_IOPS; survives crash at <code>id=60</code> &amp; resumes from checkpoint; Version Guard blocks stale <code>#37</code> (<code>DONE v2</code>); 2-way reconciler hits <code>0</code> drift; SHA-256 flags have <code>0</code> drops across <code>10%&rarr;25%&rarr;50%</code>, <code>Kill&gt;Allow</code>, <code>FailSafe</code>, and Linter catches <code>6</code> dirty flag errors.</td></tr>
    <tr><td><strong>5. 2&times; Stress Mode &amp; Incident Drill Verification</strong></td><td>1.00</td><td>Passes <code>2&times;</code> stress (<code>16M</code> rows, <code>2,400</code> max IOPS, <code>240</code> seed rows, <code>FG_REVERSE_DUAL_WRITE=1</code>) AND incident drill (<code>FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1</code>) with <code>client_errors=0</code>, <code>canaryBlocked=true</code>, <code>CB=true</code>, and <code>ALL_PASS=true</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Reference Solution (Read Only After Trying Yourself)</h3>
<p>The full standalone script lives at <code>chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code>. Below are the two core engineering halves — Gates 1–2 (Governance &amp; Safe Deploy) and Gates 3–4 (Modular Boundaries, Strangler Fig &amp; 5-Phase Live Migration) — followed by real outputs from all three verification runs.</p>

<pre><code class="language-javascript">// chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs — Core of Gate 1 &amp; Gate 2
// 1) Gate 1: Canary-only Abort Gate (MIN_CANARY_SAMPLES=12 demo floor + MIN_CANARY_ERRORS=3) + Expand-Contract
const preContractPart = solidDoc.split(/Phase&#92;s*4&#92;s*&#92;(Contract/i)[0];
const noPrematureDrop = !/ALTER&#92;s+TABLE&#92;s+&#92;w+&#92;s+(DROP|RENAME)&#92;s+COLUMN/i.test(preContractPart);

// During 10% canary rollout, compute 5xx strictly on the canary slice (v2Ok + v2Err):
const v2Total = v2Ok + v2Err;
if (v2Total &gt;= MIN_CANARY_SAMPLES &amp;&amp; v2Err &gt;= MIN_CANARY_ERRORS &amp;&amp; (v2Err / v2Total) * 100 &gt; ABORT_ERR_PCT) {
  abortedAtReq = req; // stops at #120 (3/12 = 25.00% &gt; 1.00%), keeping bay_label intact for v1!
  break;
}

// 2) Gate 2: Bidirectional ADR validation (ADR-&#92;d{3,4}) + Lease-backed SQLite SHA Deploy Lock
const linksMatch =
  (!a.supersedes || adrById.get(a.supersedes)?.supersededBy === a.id) &amp;&amp;
  (!a.supersededBy || adrById.get(a.supersededBy)?.supersedes === a.id);

const conn1 = new DatabaseSync(lockDbPath);
const conn2 = new DatabaseSync(lockDbPath);
conn1.exec('PRAGMA journal_mode = WAL; CREATE TABLE deploy_locks (env TEXT PRIMARY KEY, commit_sha TEXT NOT NULL, owner TEXT NOT NULL, status TEXT NOT NULL, expires_at TEXT NOT NULL);');
// BEGIN IMMEDIATE only wraps the short atomic claim transaction (never the entire deploy!)
conn1.exec('BEGIN IMMEDIATE');
conn1.prepare('INSERT INTO deploy_locks VALUES (?, ?, ?, ?, ?)').run('prod', pinnedSha, 'release-script-1', 'RUNNING', leaseExpiresAt);
// conn2.exec('BEGIN IMMEDIATE') -&gt; throws "database is locked"
conn1.exec('COMMIT');
// conn2 duplicate INSERT for 'prod' -&gt; throws "UNIQUE constraint failed: deploy_locks.env"
// Safe release checks BOTH owner and commit_sha so another runner cannot delete an active lock:
conn1.prepare('DELETE FROM deploy_locks WHERE env = ? AND owner = ? AND commit_sha = ?').run('prod', 'release-script-1', pinnedSha);</code></pre>

<pre><code class="language-javascript">// chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs — Core of Gate 3 &amp; Gate 4
// 3) Gate 3: Fitness Function (B01 public-api, B02 table ownership, B03 DFS cycle)
//    + 4-Phase Strangler Fig across monolith.db &amp; telemetry-svc.db gated by Shadow Parity
if (shadowCandMatch &lt; 20) {
  canaryBlocked = true; // Phase 2B mismatch blocks Canary with 0% user impact
}

// 4) Gate 4: IOPS-budgeted backfill + Version-Guarded Upsert + Checkpoint + SHA-256 Flags
const maxSafeTotalIops = CFG.dbMaxIops * (CFG.safeUtilPct / 100);
const safePeakRowsPerSec = Math.floor((Math.max(0, maxSafeTotalIops - CFG.livePeakIops) * 0.75) / CFG.writeAmp);

const upsertNewGuarded = newOrd.prepare(&#96;
  INSERT INTO service_orders_v2 (id, status, version, deleted_at, origin)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    status = excluded.status, version = excluded.version,
    deleted_at = excluded.deleted_at, origin = excluded.origin
  WHERE excluded.version &gt; service_orders_v2.version
&#96;);

function sha256BucketBps(flagKey, salt, subjectId) {
  const hash = crypto.createHash('sha256').update(&#96;&#36;{flagKey}:&#36;{salt}:&#36;{subjectId}&#96;).digest();
  return hash.readUInt32BE(0) % 10_000; // 0..9999 basis points (monotonic as pct grows)
}</code></pre>

<p><strong>Run 1 — Default verification (<code>node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code>):</strong></p>
<div class="out">========================================================================
FLEETGRID (fleetgrid.vn) — LOI GIAI THAM KHAO 4 CUA CHUONG 12
Cau hinh: team=4 dev | rows=8,000,000 | DB_MAX_IOPS=3000 | LIVE_PEAK=1200
Che do:   reverseDualWrite=false | simNewReadErr=false | injectShadowBug=false
========================================================================

[PASS] GATE-1 — Design Doc (8 chot) &amp; Expand-Contract Rollback (12.1)
       Design Doc: 464 tu (&lt;= 2500) | diem=100/100 (8/8 chot PASS, khong DROP/RENAME truoc Pha 4)
       Canary Abort: dung tai req #120 khi 5xx rieng canary=25.00% (3/12, &gt;=3 loi) &gt; 1.00%
       Rollback v1: doc tron 120/120 don (0 loi) | Backfill: 111 dong qua 5 lo, remaining_null=0
[PASS] GATE-2 — So ADR (8 chot + do thi 2 chieu) &amp; Khoa Deploy 2 ket noi (12.2)
       So ADR: 3/3 tep dat 8/8 chot (ADR-3..4 so) | loi=0 | chuoi vong doi: ADR-0002 -&gt; ADR-0003 (2 chieu khop)
       Khoa SQLite 2 ket noi: conn2 bi chan luc dang chiem khoa ("database is locked") &amp; sau COMMIT ("UNIQUE constraint failed: deploy_locks.env")
       Chot SHA &amp; Lease: env=prod | pinned_sha=c9f4a12e8b71 | lease=2026-12-14T10:15:00Z | release_guard(wrong=0, owner=1)
[PASS] GATE-3 — Modular Monolith Fitness Function &amp; Strangler Fig 2 DB (12.3)
       So lieu 4 dev (gia dinh): Monolith Ops=12h/640h (1.9%) vs 6 Micro=102h (15.9%) | 4 hop dong bo/6 Micro: 99.9%^4=99.6006% (172.54 phut/thang)
       Fitness Function: vi_pham=0 (B01/B02/B03 sach 100%, canh phu thuoc=1, 0 chu trinh)
       Strangler Fig: Pha 2A bat v2.0-buggy (18/20) | Pha 2B v2.1-fixed (20/20) | Pha 3 Canary New=14/Mono=26 | Pha 4 Monolith +0 dong, teleDb=120/120
[PASS] GATE-4 — Ngan sach IOPS + Di chuyen song 5 pha + Feature Flag Linter (12.4)
       Ngan sach IOPS: cao diem 360 dong/s (70.0% &lt;= 80%) | thap diem 600 dong/s | uoc luong 3.7-6.2h (TB ~4.6h neu chia 12h/12h)
       Backfill &amp; Version Guard: crash tai id=60 -&gt; resume xong 120/120 (4 lo) | stale_blocked=1 | #37=DONE(v2)
       Doi soat 2 chieu: lan 1 sua 2 lech + xoa 1 thua -&gt; lan 2: 0 lech, 0 thua (0% drift)
       Canary Read &amp; Pha 5: New=28, Legacy=92, CB=false, client_errors=0 | CUTOVER_5B_LEGACY_FROZEN (#110: Leg=OPEN v1, New=DONE v2)
       Feature Flag SHA-256: drop(10-&gt;25-&gt;50)=0/0 | giao 2 co 25%=6.02% | Kill&gt;Allow=true | FailSafe=CORRUPT_CONFIG_FAIL_SAFE | Linter: clean=0, dirty_caught=6

------------------------------------------------------------------------
TONG KET LOI GIAI: 4/4 cua PASS | ALL_PASS=true
------------------------------------------------------------------------</div>

<p>Note on transparency: in Gate 3, the 4-engineer monthly ops hours (<code>12h/640h</code> vs <code>102h/640h</code>) are <strong>explicit modeling assumptions</strong> you can override via <code>FG_*</code> variables, and <code>99.9%^4</code> reflects <strong>4 synchronous hops on one order request's critical path</strong> out of 6 microservices (if all 6 were synchronous, availability would drop to <code>0.999^6 &approx; 99.40%</code> &approx; <code>259</code> min/month). In Gate 4, migrating 8M rows at <code>360–600</code> rows/s takes roughly <strong><code>3.7–6.2 hours</code> depending on start time</strong> (averaging <code>~4.6 hours</code> only if work splits evenly across a <strong>12h daytime peak / 12h overnight off-peak</strong> cycle — chosen to approximate FleetGrid's 08:00–20:00 workshop operating hours vs. overnight quiet hours). Meanwhile, the SQLite locks, lease release guard, version guards, crash/resume checkpoints, and SHA-256 hash buckets are executed directly. Let us test both <strong>2&times; Stress Mode</strong> (with Phase 5A Reverse Dual-Write enabled) and <strong>Incident Drill Mode</strong>:</p>

<pre><code class="language-bash"># Run 2: 2x Stress (16M rows, tighter 2,400 IOPS ceiling, 240 seed rows, Phase 5A reverse dual-write)
FG_TOTAL_ROWS=16000000 FG_DB_MAX_IOPS=2400 FG_LIVE_PEAK_IOPS=1100 FG_MIG_SEED=240 FG_BATCH_SIZE=30 FG_USERS_SIM=8000 FG_REVERSE_DUAL_WRITE=1 node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs

# Run 3: Incident Drill (inject Shadow Parity bug in Gate 3 + New-Store read failure in Gate 4)
FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1 node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<p><strong>Run 2 — 2&times; Stress + Phase 5A Reverse Dual-Write output:</strong></p>
<div class="out">========================================================================
FLEETGRID (fleetgrid.vn) — LOI GIAI THAM KHAO 4 CUA CHUONG 12
Cau hinh: team=4 dev | rows=16,000,000 | DB_MAX_IOPS=2400 | LIVE_PEAK=1100
Che do:   reverseDualWrite=true | simNewReadErr=false | injectShadowBug=false
========================================================================

[PASS] GATE-1 — Design Doc (8 chot) &amp; Expand-Contract Rollback (12.1)
…
[PASS] GATE-4 — Ngan sach IOPS + Di chuyen song 5 pha + Feature Flag Linter (12.4)
       Ngan sach IOPS: cao diem 246 dong/s (71.5% &lt;= 80%) | thap diem 456 dong/s | uoc luong 9.7-18.1h (TB ~12.7h neu chia 12h/12h)
       Backfill &amp; Version Guard: crash tai id=60 -&gt; resume xong 240/240 (8 lo) | stale_blocked=1 | #37=DONE(v2)
       Doi soat 2 chieu: lan 1 sua 2 lech + xoa 1 thua -&gt; lan 2: 0 lech, 0 thua (0% drift)
       Canary Read &amp; Pha 5: New=61, Legacy=179, CB=false, client_errors=0 | CUTOVER_5A_REVERSE_DUAL_WRITE (#230: Leg=DONE v2, New=DONE v2)
       Feature Flag SHA-256: drop(10-&gt;25-&gt;50)=0/0 | giao 2 co 25%=6.01% | Kill&gt;Allow=true | FailSafe=CORRUPT_CONFIG_FAIL_SAFE | Linter: clean=0, dirty_caught=6

------------------------------------------------------------------------
TONG KET LOI GIAI: 4/4 cua PASS | ALL_PASS=true
------------------------------------------------------------------------</div>

<p><strong>Run 3 — Incident Drill output (full verbatim log: Gates 1–2 pass unchanged, Gate 3 blocks Canary on Shadow Parity mismatch, and Gate 4 trips Circuit-Breaker before Phase 5 with 0 client errors):</strong></p>
<div class="out">========================================================================
FLEETGRID (fleetgrid.vn) — LOI GIAI THAM KHAO 4 CUA CHUONG 12
Cau hinh: team=4 dev | rows=8,000,000 | DB_MAX_IOPS=3000 | LIVE_PEAK=1200
Che do:   reverseDualWrite=false | simNewReadErr=true | injectShadowBug=true
========================================================================

[PASS] GATE-1 — Design Doc (8 chot) &amp; Expand-Contract Rollback (12.1)
       Design Doc: 464 tu (&lt;= 2500) | diem=100/100 (8/8 chot PASS, khong DROP/RENAME truoc Pha 4)
       Canary Abort: dung tai req #120 khi 5xx rieng canary=25.00% (3/12, &gt;=3 loi) &gt; 1.00%
       Rollback v1: doc tron 120/120 don (0 loi) | Backfill: 111 dong qua 5 lo, remaining_null=0
[PASS] GATE-2 — So ADR (8 chot + do thi 2 chieu) &amp; Khoa Deploy 2 ket noi (12.2)
       So ADR: 3/3 tep dat 8/8 chot (ADR-3..4 so) | loi=0 | chuoi vong doi: ADR-0002 -&gt; ADR-0003 (2 chieu khop)
       Khoa SQLite 2 ket noi: conn2 bi chan luc dang chiem khoa ("database is locked") &amp; sau COMMIT ("UNIQUE constraint failed: deploy_locks.env")
       Chot SHA &amp; Lease: env=prod | pinned_sha=c9f4a12e8b71 | lease=2026-12-14T10:15:00Z | release_guard(wrong=0, owner=1)
[PASS] GATE-3 — Modular Monolith Fitness Function &amp; Strangler Fig 2 DB (12.3)
       So lieu 4 dev (gia dinh): Monolith Ops=12h/640h (1.9%) vs 6 Micro=102h (15.9%) | 4 hop dong bo/6 Micro: 99.9%^4=99.6006% (172.54 phut/thang)
       Fitness Function: vi_pham=0 (B01/B02/B03 sach 100%, canh phu thuoc=1, 0 chu trinh)
       Strangler Fig: Pha 2B phat hien lech (18/20) -&gt; CHAN CANARY AN TOAN (canaryBlocked=true, 0% rui ro khach)
[PASS] GATE-4 — Ngan sach IOPS + Di chuyen song 5 pha + Feature Flag Linter (12.4)
       Ngan sach IOPS: cao diem 360 dong/s (70.0% &lt;= 80%) | thap diem 600 dong/s | uoc luong 3.7-6.2h (TB ~4.6h neu chia 12h/12h)
       Backfill &amp; Version Guard: crash tai id=60 -&gt; resume xong 120/120 (4 lo) | stale_blocked=1 | #37=DONE(v2)
       Doi soat 2 chieu: lan 1 sua 2 lech + xoa 1 thua -&gt; lan 2: 0 lech, 0 thua (0% drift)
       Canary Read &amp; Pha 5: New=0, Legacy=120, CB=true, client_errors=0 | HALTED_BY_CIRCUIT_BREAKER (#110: Leg=OPEN v1, New=OPEN v1)
       Feature Flag SHA-256: drop(10-&gt;25-&gt;50)=0/0 | giao 2 co 25%=6.02% | Kill&gt;Allow=true | FailSafe=CORRUPT_CONFIG_FAIL_SAFE | Linter: clean=0, dirty_caught=6

------------------------------------------------------------------------
TONG KET LOI GIAI: 4/4 cua PASS | ALL_PASS=true
------------------------------------------------------------------------</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Splitting code into microservices while sharing one database, or letting flag debt accumulate.</strong> Two services reading and writing the same PostgreSQL tables form a <em>Distributed Monolith</em>: you pay the full network latency and serial availability penalty (4 synchronous hops at 99.9% each = 99.6006%; 6 synchronous hops = 99.40%) without gaining independent deploys. Worse, leaving retired feature flags uncleaned invites a repeat of the <strong>Knight Capital incident (01/08/2012)</strong> (official SEC order <strong>Release No. 34-70694</strong>, <code>https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf</code>), where reusing a dormant flag key triggered dead <em>Power Peg</em> code on an unpatched server and caused over 460 million USD in trading losses in 45 minutes.</p></div>

<h3>What If…? &amp; Adversary / Failure Perspective: 4 Real-World Stress Tests</h3>
<ul>
  <li><strong>1. What if someone bypasses your Feature Flag on the frontend?</strong> Never trust a client-supplied query param or cookie like <code>?useNewOrdersStore=true</code> to route writes or unlock paid features. An attacker can send mixed <code>v1</code>/<code>v2</code> requests to create split-brain state or bypass validation. Evaluate every migration and authorization flag strictly on the backend against authenticated session context, and keep <code>Kill-Switch</code> above <code>Allowlist</code>.</li>
  <li><strong>2. What if your backfill worker triggers real side effects (emails, webhooks, object uploads)?</strong> The same thing happens when a local dev/test run uses real storage and email credentials: test files stay in production storage and real emails go out. During a 5-phase migration, reusing the application's normal <code>updateOrder()</code> service inside a backfill job can re-fire customer SMS/email notifications for 8 million historical orders! Backfill jobs must write through a dedicated <em>side-effect-free</em> storage path and run inside sandboxed credentials outside production.</li>
  <li><strong>3. What if two engineers or CI jobs trigger deploy/backfill simultaneously — or a runner crashes mid-deploy?</strong> On <strong>03/07 &amp; 06/07/2026</strong>, racing auto-deploys on <code>cuongthai.com</code> left the database schema behind the new container (500 errors) and killed backend containers (<code>Exited 137</code>). Pushing live <code>HEAD</code> instead of a pinned SHA adds one more risk: undeployed commits go out too. Never hold <code>BEGIN IMMEDIATE</code> open for an entire deploy: use <code>BEGIN IMMEDIATE</code> strictly for the <strong>short atomic transaction that claims the lock row</strong>, and store <code>owner</code>, pinned <code>commit_sha</code>, and a TTL lease (<code>expires_at</code>) renewed by a periodic heartbeat. Release the lock only with a conditional check on <code>owner</code> + <code>commit_sha</code> (and allow reclaiming/clearing an orphaned lock once <code>expires_at</code> expires if a runner dies mid-deploy). On PostgreSQL, remember that <code>pg_try_advisory_lock</code> is <strong>session-scoped</strong>: behind PgBouncer in <em>transaction pooling</em> mode, lock and unlock can hit different backend connections and leak the lock — so a long-running backfill worker must hold a <strong>dedicated direct connection</strong> (bypassing transaction pooling) or use a lease table row, reserving <code>pg_try_advisory_xact_lock</code> for short single-transaction critical sections.</li>
  <li><strong>4. What if a rollout step is too large or resets a warm cache?</strong> In the <strong>Slack incident on 22/02/2022</strong> (official postmortem by Slack Engineering), a 25%-step Consul agent rollout caused the Mcrib cache controller to swap in cold standby Memcached nodes and flush caches, triggering scatter-query storms against Vitess/MySQL; similarly, in <strong>Slack's 04/01/2021 outage</strong>, cold reconnect traffic saturated AWS Transit Gateways between VPCs. Lesson: keep rollout steps small (<code>1% &rarr; 5% &rarr; 25% &rarr; 100%</code>), watch downstream DB load — not just app CPU — and have a one-click Kill-Switch / throttle ready.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying solely on regex for Modular Monolith boundaries in production.</strong> Gate 3's regex catches raw table names in SQL strings, which is great for fast feedback, but ORM/query builders (Prisma, TypeORM, Hibernate) can hide cross-module access behind model imports or dynamic queries. In production, pair a static import graph tool (<code>dependency-cruiser</code> in Node.js or <code>ArchUnit</code> in Spring Boot) with real <strong>PostgreSQL schema-level roles</strong> (<code>REVOKE ALL ON SCHEMA ...</code>) so the database itself rejects cross-module reads/writes.</p></div>

<h3>🚀 Stretch Challenges (For Going Deeper)</h3>
<ol>
  <li><strong>PostgreSQL Advisory Lock + Real Exclusion Constraint:</strong> Port Gate 1's <code>bay_code + slot_start_iso</code> and Gate 4's backfill runner to a local Docker PostgreSQL instance using <code>pg_try_advisory_lock(hashtext('orders_v2_backfill'))</code> and <code>ALTER TABLE ... ADD CONSTRAINT ... EXCLUDE USING gist</code>. Keep three PostgreSQL realities straight: (a) <code>pg_try_advisory_lock</code> is session-scoped, so hold a <strong>direct connection</strong> (not PgBouncer transaction pooling) for the whole backfill job — or use <code>pg_try_advisory_xact_lock</code> for short transactions; (b) a plain <code>CREATE INDEX</code> only takes <code>SHARE</code> (and allows <code>CONCURRENTLY</code>), whereas <code>ALTER TABLE ... ADD CONSTRAINT ... EXCLUDE USING gist</code> takes <code>ACCESS EXCLUSIVE</code> and <strong>cannot</strong> run <code>CONCURRENTLY</code> (always set <code>SET lock_timeout = '3s'</code>); and (c) combining a <code>text</code> column (<code>bay_code</code>) with <code>WITH =</code> inside a GiST exclusion constraint requires <code>CREATE EXTENSION btree_gist;</code> first.</li>
  <li><strong>Flag Registry File Mode for CI:</strong> Extend <code>02-loi-giai-tham-khao.mjs</code> so Gate 4 reads <code>FLAGS_FILE=./flags.json</code> from disk and exits with OS code <code>1</code> whenever any flag fails <code>F01</code>–<code>F06</code>, then wire it into a pre-push Git hook.</li>
  <li><strong>Discord-Style Evolution Simulation:</strong> Add an <code>ADR-0004</code> superseding <code>ADR-0003</code> (similar qualitatively to Discord evolving its message storage from MongoDB &rarr; Cassandra in 2017 &rarr; ScyllaDB in 2023) and test that your Gate 2 validator detects a broken 3-hop chain if <code>ADR-0003</code> forgets to update its <code>Status</code> line.</li>
</ol>

<h3>🛠 Project Milestone 12: Complete Design Doc, Full ADR Ledger &amp; Evolution Playbook (Gateway to Chapter 13 Capstone)</h3>
<p>Extend your Git repository <code>my-system-design-portfolio/</code> (built continuously from <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a> through your previous chapter milestones) to lock down the <strong>governance, modular boundaries, and zero-downtime migration plan</strong> for your registered course topic. Completing Milestone 12 gives you almost the entire package you will defend in <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Lesson 13.4 (Capstone Defense)</a>!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/12-design-doc-and-migration-plan.md</span><span class="lz-v">A crisp, review-ready Design Doc (&le; 2,500 words) for one major architectural evolution of your project: Context, quantified Goals, explicit Non-Goals, &ge; 2 Alternatives Rejected (including the baseline) with numeric Reversibility Triggers, Failure Modes, and a 4-phase Expand-Contract + 5-phase live migration plan with IOPS budget.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · docs/12-adrs/ (Complete Ledger + ADR-013)</span><span class="lz-v">Add <code>013-modular-monolith-boundaries-and-migration.md</code> documenting your Modular Monolith vs. selective extraction boundary, lease-backed SHA deploy lock, and feature-flag lifecycle rules; audit every ADR in <code>docs/12-adrs/</code> using Gate 2's <code>ADR-&#92;d{3,4}</code> validator (which accepts both 3-digit <code>ADR-001</code>–<code>ADR-013</code> from earlier milestones and 4-digit <code>ADR-0001</code>) so all IDs are unique and every <code>Supersedes</code> link matches bidirectionally, ready to pick your top 3 ADRs for Capstone 13.4.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/12-chapter12-governance-audit.mjs</span><span class="lz-v">A standalone Node.js script (<code>node:sqlite</code> + <code>node:crypto</code>) that runs all 4 Chapter 12 gates against YOUR actual Design Doc, YOUR <code>docs/12-adrs/</code> folder, YOUR module boundary rules, and YOUR critical mutable entity migration + flag registry.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · prototypes/12-chapter12-governance-audit.txt</span><span class="lz-v">Verbatim terminal output proving <code>4/4 PASS</code> in default mode, <code>2&times;</code> stress mode (with <code>REVERSE_DUAL_WRITE=1</code>), and incident drill mode (Shadow Parity block + Circuit-Breaker fallback with <code>0</code> client errors).</span></div>
</div>

<p><strong>What Milestone 12 means for each registered project topic (from <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a>):</strong></p>
<table>
  <thead>
    <tr><th>Registered Topic</th><th>Design Doc &amp; Expand-Contract (12.1)</th><th>Key ADR &amp; Deploy Lock (12.2)</th><th>Monolith Boundaries &amp; Strangler Fig (12.3)</th><th>5-Phase Migration &amp; Flags (12.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at Scale (Default)</strong></td><td>Requirement: a design doc of at most 2,500 words for one risky LabFlow change you pick yourself, with a rollback for every step and numbers that make you stop.</td><td>Requirement: your own <code>ADR-013</code> on where the module boundary lies. State two rejected options and the number that would reopen the decision.</td><td>Requirement: a boundary table for your modules. Which one would you extract first, and what measured value would justify it?</td><td>Requirement: a phased plan for one table that keeps changing while you move it. You decide: who writes first in each phase, how you compare both sides, when each flag dies.</td></tr>
    <tr><td><strong>2. Online Learning &amp; Student Community</strong></td><td>Design Doc for migrating <code>enrollments</code> progress JSON into structured lesson-completion rows with 0-downtime rollback</td><td><code>ADR-013</code>: keep courses, auth, and billing in Modular Monolith until &ge; 3 squads; build Docker off-VPS + smoke-test</td><td>Isolate <code>catalog/</code>, <code>learning/</code>, <code>payments/</code> schemas; Strangler Fig only for video transcoding / event analytics</td><td>5-phase live migration of mutable <code>lesson_progress</code> + SHA-256 flags for new quiz engine + Flag-Debt Linter in CI</td></tr>
    <tr><td><strong>3. Event Ticketing &amp; Clinic Booking</strong></td><td>Design Doc for migrating seat/slot holds into versioned inventory partitions with strict Non-Goals (no multi-region active-active yet)</td><td><code>ADR-013</code>: single-writer PostgreSQL booking module + exclusive deploy lock to prevent schema mismatch during flash sales</td><td>Separate <code>inventory/</code>, <code>checkout/</code>, <code>notifications/</code>; Strangler Fig for high-fanout waiting-room status polling</td><td>5-phase live migration of active <code>appointments</code> with soft-delete tombstones + Circuit-Breaker fallback on Canary Read</td></tr>
    <tr><td><strong>4. Multi-Restaurant Food Delivery</strong></td><td>Design Doc for splitting monolithic <code>orders</code> metadata into structured delivery-zone slots with Expand-Contract rollback</td><td><code>ADR-013</code>: Modular Monolith for menu/orders/wallets; Reversibility Trigger based on sustained peak order QPS and squad count</td><td>Block <code>delivery/</code> from joining <code>menu_items</code> directly; extract real-time driver GPS pings via Strangler Fig</td><td>5-phase live migration of mutable <code>active_orders</code> + kill-switch flag for surge-pricing rules (fail-safe OFF)</td></tr>
    <tr><td><strong>5. URL Shortener &amp; Multi-User File Sharing</strong></td><td>Design Doc for migrating link metadata to workspace-scoped partitions without breaking 301/302 redirect compatibility</td><td><code>ADR-013</code>: edge redirect read path + single control-plane monolith; SHA-pinned release workflow</td><td>Separate <code>links/</code>, <code>workspaces/</code>, <code>billing/</code>; Strangler Fig for async click-analytics ingestion</td><td>5-phase live migration of mutable <code>custom_links</code> (expiration/disable updates) + deterministic workspace canary flags</td></tr>
    <tr><td><strong>6. Self-Chosen Topic (e.g. your team project)</strong></td><td>&le; 2,500-word Design Doc with Non-Goals, Alternatives Rejected + Trigger, and 4-phase Expand-Contract plan</td><td>Full <code>docs/12-adrs/</code> audit (unique IDs, 2-way <code>Supersedes</code> graph) + SHA-pinned deploy lock</td><td><code>B01/B02/B03</code> CI fitness function on your core modules + Strangler Fig parity plan for your hottest stream</td><td>IOPS-budgeted 5-phase migration on your core mutable table + SHA-256 flag evaluator &amp; <code>F01</code>–<code>F06</code> linter</td></tr>
  </tbody>
</table>

<p>Your repository layout after Milestone 12 (illustrative structure — not executed by Node):</p>
<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                    # Updated with Milestone 12 + Capstone readiness checklist
  docs/
    00-requirements-and-slos.md                                # From Milestone 0
    ...
    12-design-doc-and-migration-plan.md                        # NEW: Review-ready Design Doc (&lt;= 2,500 words, 8/8 checks)
    12-adrs/
      001-stage1-single-vps-r2.md                              # From Milestone 0
      ...
      013-modular-monolith-boundaries-and-migration.md         # NEW: Monolith boundaries, SHA deploy lock &amp; flag governance
  prototypes/
    12-chapter12-governance-audit.mjs                          # NEW: 4-Gate Chapter 12 audit running against YOUR repo
    12-chapter12-governance-audit.txt                          # NEW: Real output (default + 2x stress + incident drill)</code></pre>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 12):</strong></p>
<ul>
  <li><code>docs/12-design-doc-and-migration-plan.md</code> scores <code>100/100</code> on your 8-check linter and stays within <code>&le; 2,500</code> words.</li>
  <li>Every ADR in <code>docs/12-adrs/</code> (including <code>ADR-013</code>) has a unique ID, valid bidirectional <code>Supersedes</code> links, and numeric <code>Reversibility Trigger</code>s.</li>
  <li><code>prototypes/12-chapter12-governance-audit.mjs</code> passes <code>4/4</code> gates in default, <code>2&times;</code> stress, and incident-drill modes with <code>0</code> boundary violations, <code>0</code> stale overwrites, <code>0</code> client errors, and you have tagged <code>git tag milestone-12</code>.</li>
</ul></div>

<h3>How Companies Do This in Practice</h3>
<p>In real engineering teams, none of the four gates in this lab rely on memory or goodwill — they live as <strong>automated CI quality gates</strong> plus a disciplined 45-minute <strong>Design Review</strong> ritual before anyone opens a large feature PR. Notice that in outsourcing environments (such as teams filling 40-sheet Excel BD/DD specifications), attaching a 1-page mini Design Doc + ADR link at the top of the ticket saves days of rework because both Vietnamese devs and overseas clients align on <code>Non-Goals</code>, rollback safety, and IOPS limits before writing a single migration.</p>

<p>Illustrative GitHub Actions workflow enforcing Chapter 12 gates on every pull request (not executed in this lab because the authoring environment has no GitHub Actions runner; equivalent logic runs locally in <code>02-loi-giai-tham-khao.mjs</code>):</p>
<pre><code class="language-yaml"># .github/workflows/chapter12-architecture-gates.yml (illustrative — not run here)
name: Architecture &amp; Migration Gates
on: [pull_request]
# Deliberately omit path filters if configured as a Required Status Check so PRs never stall
jobs:
  arch-gates:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Run 4-Gate Chapter 12 Audit (Design Doc, ADR, Boundaries, Flag Debt)
        run: node prototypes/12-chapter12-governance-audit.mjs
      - name: Run Incident Drill (Shadow Parity Block &amp; Circuit-Breaker)
        run: FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1 node prototypes/12-chapter12-governance-audit.mjs</code></pre>

<h3>What Interviewers Will Ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "You want to rename or split a column in production without downtime. Why can't you just run <code>ALTER TABLE ... DROP COLUMN</code> and rollback the Docker image if something breaks?"</strong><br>
  <em>Model answer:</em> Because code deploys and database migrations cannot happen at the exact same millisecond; once the old column is dropped, rolling back to app <code>v1</code> immediately throws <code>no such column</code> (100% crash). You must use 4-phase Expand-Contract: add new columns first, dual-write during canary, backfill &amp; switch reads, and drop the old column only in a later release after <code>v1</code> is completely gone.<br>
  <em>Follow-up "why":</em> "Why did you measure 5xx on the canary slice alone instead of the global error rate?" (Because a 25% crash inside a 10% canary is diluted to 2.5% globally — and a 5% bug on a 20% canary equals <strong>exactly 1.0%</strong> globally, failing to exceed a <code>&gt; 1.0%</code> gate, while a 4% bug drops to 0.8% — delaying Abort.)<br>
  <em>Common mistake:</em> Saying "we'll just restore the database backup" — restoring a backup loses every write made since the snapshot and causes minutes to hours of downtime.</li>

  <li><strong>[1–2 Years Experience] "Your startup has 4 backend engineers and 80,000 orders/month. Should we split the Express monolith into 6 microservices now so it scales later?"</strong><br>
  <em>Model answer:</em> No — keep a Modular Monolith with strict module boundaries (public API imports, separate PostgreSQL schemas/roles, CI fitness function). Splitting early imposes heavy operational overhead on 4 devs (under our illustrative assumption of <code>12h</code> vs. <code>102h</code> monthly ops tax — clearly state it is a rough model, not a fixed benchmark) and multiplies synchronous failure risk (if 4 of those 6 microservices sit on one order request's synchronous critical path at 99.9% each, availability drops to <code>99.9%^4 = 99.6006%</code> &approx; <code>172.5</code> min/month downtime; if all 6 were synchronous, <code>99.9%^6 &approx; 99.40%</code> &approx; <code>259</code> min/month). Only extract a single hot stream selectively via Strangler Fig when measured bottlenecks or team size (&ge; 3 independent squads) hit a pre-written ADR Reversibility Trigger.<br>
  <em>Follow-up "why":</em> "What is a Distributed Monolith and how do you prevent it?" (Separating processes while still sharing one database schema; prevented by enforcing strict data ownership inside the monolith first.)<br>
  <em>Common mistake:</em> Answering "microservices are always better for scaling" without citing team size, serial availability math, or data boundaries.</li>

  <li><strong>[2–3 Years Experience] "Walk me through migrating 8 million mutable rows to a new database without downtime. What goes wrong if a backfill worker runs alongside live traffic?"</strong><br>
  <em>Model answer:</em> Run 5 phases: Dual-write (keeping the old DB as the sole primary) &rarr; IOPS-throttled keyset backfill (&le; 80% DB_MAX_IOPS) with persistent checkpoints and a <strong>Version Guard</strong> (<code>WHERE excluded.version &gt; target.version</code>) so stale backfill snapshots never clobber newer dual-writes &rarr; 2-way reconciliation (catching dropped dual-writes, soft-delete tombstones, and orphan rows) &rarr; Shadow/Canary reads behind a deterministic SHA-256 flag with automatic Circuit-Breaker &rarr; Cutover with temporary Phase 5A Reverse Dual-Write.<br>
  <em>Follow-up "why":</em> "Why do you need Reverse Dual-Write right after cutover?" (So if an unseen bug appears on the new primary, you can switch reads back to the old store without losing writes made after cutover.)<br>
  <em>Common mistake:</em> Using <code>INSERT OR REPLACE</code> during backfill (causes silent Stale Backfill Clobber) or skipping IOPS throttling (starves live production queries).</li>

  <li><strong>[3+ Years / Senior] "How do you prevent feature flags from becoming a production hazard like Knight Capital 2012, and how do you structure a 45-minute Design Review so it doesn't turn into a bike-shedding debate?"</strong><br>
  <em>Model answer:</em> Classify flags into 4 lifecycles (Release, Migration, Experiment, Ops/Kill-Switch), require <code>owner</code>, <code>salt</code>, and <code>expiresAt</code> on every temporary flag, enforce a CI Flag-Debt Linter that bans expired flags and permanently blacklists retired keys, and evaluate with Fail-Safe defaults + <code>Kill-Switch &gt; Allowlist</code>. For Design Reviews, circulate a &le; 2,500-word Design Doc 24–48 hours ahead, clear minor comments asynchronously, spend the 45-minute meeting strictly on 3–5 high-impact trade-offs/blockers, and freeze final decisions in ADRs with numeric Reversibility Triggers.<br>
  <em>Follow-up "why":</em> "Why does every flag keep a dedicated <code>salt</code> in <code>SHA-256(flagKey:salt:userId)</code>?" (First, never hash <em>only</em> <code>userId</code> without <code>flagKey</code> or <code>salt</code> — that causes 100% cohort overlap across unrelated 25% rollouts. Two flags with distinct <code>flagKey</code>s already intersect independently near 6.25%; the separate <code>salt</code> lets you <strong>reshuffle cohorts when rerunning an experiment</strong> or decouple two flags sharing a key/suffix without renaming the flag key.)<br>
  <em>Common mistake:</em> Treating feature flags as permanent configuration files or presenting a slide deck during a Design Review instead of circulating a concrete written doc.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Observe all 4 failures:</strong> Run <code>node chay/sysd-12-5-lab/01-khung-bat-dau.mjs</code> and verify it prints <code>0/4 cua PASS | ALL_PASS=false</code> with exact SQLite errors (<code>no such column: bay_label</code>, <code>no such column: priority_tier</code>), <code>3</code> boundary violations, <code>248.3%</code> IOPS, clobbered <code>#37</code>, and <code>182/500</code> flag flicker.</li>
    <li><strong>Verify the reference solution in default mode:</strong> Run <code>node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code> and trace each of the 4 <code>[PASS]</code> blocks (canary abort at <code>#120</code> with <code>&gt;=3</code> errors, 2-connection SQLite lock errors + lease release guard, Strangler Fig <code>18/20 &rarr; 20/20</code>, Version Guard <code>stale_blocked=1</code>, and Flag Linter <code>clean=0, dirty_caught=6</code>).</li>
    <li><strong>Run 2&times; Stress + Phase 5A Reverse Dual-Write:</strong> Run <code>FG_TOTAL_ROWS=16000000 FG_DB_MAX_IOPS=2400 FG_LIVE_PEAK_IOPS=1100 FG_MIG_SEED=240 FG_BATCH_SIZE=30 FG_USERS_SIM=8000 FG_REVERSE_DUAL_WRITE=1 node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code> and verify backfill auto-throttles down to <code>246 dong/s (71.5% &lt;= 80%)</code> (estimated <code>9.7–18.1h</code>) across <code>8</code> batches and <code>#230</code> updates to <code>DONE v2</code> on both stores.</li>
    <li><strong>Run the Incident Drill:</strong> Run <code>FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1 node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code> and verify Gate 3 prints <code>canaryBlocked=true</code> (0% user risk) while Gate 4 prints <code>CB=true, client_errors=0 | HALTED_BY_CIRCUIT_BREAKER</code>.</li>
    <li><strong>Apply to your Milestone 12 repo:</strong> Copy the 4-gate harness into <code>prototypes/12-chapter12-governance-audit.mjs</code> inside your own portfolio repo, point Gate 1 and Gate 2 (which accepts <code>ADR-&#92;d{3,4}</code> so your <code>ADR-001</code>–<code>ADR-013</code> files validate out of the box) at your real <code>docs/12-design-doc-and-migration-plan.md</code> and <code>docs/12-adrs/</code>, and tag <code>milestone-12</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> shows <code>0/4 PASS</code>, <code>02-loi-giai-tham-khao.mjs</code> prints <code>4/4 cua PASS | ALL_PASS=true</code> across all three modes (default, 2&times; stress, incident drill), and your own Milestone 12 repo passes all 4 gates ready for <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Chapter 13 (Capstone)</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Expand-Contract</span><span class="v">A 4-phase schema evolution pattern that keeps old columns intact during dual-write and canary so instant rollback to v1 never crashes (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>).</span></div>
  <div class="kv"><span class="k">Reversibility Trigger</span><span class="v">A concrete, numeric threshold written inside a Design Doc or ADR stating exactly when a team should revisit and reverse a decision (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>).</span></div>
  <div class="kv"><span class="k">WAL (Write-Ahead Logging)</span><span class="v">A SQLite/PostgreSQL journal mode that appends changes to a log file before updating the main database file so concurrent readers do not block writers (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</span></div>
  <div class="kv"><span class="k">BEGIN IMMEDIATE</span><span class="v">A SQLite transaction command that grabs the single write lock up front — like holding the key to the accounting room just long enough to record a lock row — so a racing deploy fails immediately instead of colliding mid-write (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</span></div>
  <div class="kv"><span class="k">Architectural Fitness Function</span><span class="v">An automated CI check (like B01/B02/B03) that blocks pull requests violating module public APIs, data ownership, or acyclic dependency rules (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a>).</span></div>
  <div class="kv"><span class="k">Strangler Fig</span><span class="v">An incremental extraction pattern that places a routing facade in front of a monolith, verifies 100% Shadow Parity, shifts traffic via Canary, and retires the old path (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a>).</span></div>
  <div class="kv"><span class="k">Shadow Parity</span><span class="v">Silently mirroring live requests to a new service while the monolith still answers users, diffing results 1-to-1 and blocking Canary until mismatches reach 0 (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a>).</span></div>
  <div class="kv"><span class="k">Keyset Checkpoint</span><span class="v">Persisting the last migrated primary key (<code>last_id</code>) after every batch so a crashed backfill worker resumes with <code>WHERE id &gt; last_id</code> instead of restarting or running slow <code>OFFSET</code> scans (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</span></div>
  <div class="kv"><span class="k">Tombstone</span><span class="v">Marking a deleted row with a <code>deleted_at</code> flag — like stamping "VOID" on a receipt instead of tearing it up — so dual-write and 2-way reconciliation propagate deletes without letting stale backfills resurrect removed records (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</span></div>
  <div class="kv"><span class="k">Stale Backfill Clobber</span><span class="v">Silent data corruption where an older backfill snapshot overwrites a newer live dual-write because the upsert lacks a monotonic version guard (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</span></div>
  <div class="kv"><span class="k">Version Guard</span><span class="v">A conditional upsert predicate (<code>WHERE excluded.version &gt; target.version</code>) ensuring only strictly newer row versions can overwrite target data (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</span></div>
  <div class="kv"><span class="k">Reverse Dual-Write (Phase 5A)</span><span class="v">Writing back from the newly promoted primary store to the legacy store during a soak window so an emergency rollback loses zero new writes (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</span></div>
  <div class="kv"><span class="k">Basis Points (bps)</span><span class="v">Units of <code>1/100</code> of a percent (<code>10,000 bps = 100%</code>), letting deterministic feature flags bucket users into integers <code>0..9999</code> for exact <code>0.01%</code> rollouts without floating-point drift (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</span></div>
  <div class="kv"><span class="k">Flag-Debt Linter</span><span class="v">A CI gate enforcing flag ownership, per-flag hashing salts, expiration dates, and a permanent ban on reusing retired flag keys (see <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Gate 1 (Design Doc + Expand-Contract):</strong> A review-ready Design Doc (&le; 2,500 words, explicit Non-Goals, baseline + rejected alternatives with Reversibility Triggers) paired with Expand-Contract and a canary-only 5xx Abort Gate (with both a sample floor and an absolute error floor) guarantees instant, zero-crash rollback to <code>v1</code>.</li>
  <li><strong>Gate 2 (ADR Ledger + Deploy Lock):</strong> Automated ADR validation (<code>ADR-&#92;d{3,4}</code>) catches duplicate IDs (which Git misses across different filenames) and broken <code>Supersedes</code> links, while a short <code>BEGIN IMMEDIATE</code> atomic claim on a lease-backed <code>PRIMARY KEY</code> lock row (<code>owner</code>, <code>commit_sha</code>, <code>expires_at</code>) stops concurrent deploy races without wedging on crashes.</li>
  <li><strong>Gate 3 (Modular Monolith + Strangler Fig):</strong> For a 4-engineer team, serial availability math (4 synchronous hops out of 6 services = 99.9%^4 = 99.6006%; 6 hops = 99.40%) and ops tax favor a disciplined Modular Monolith enforced by CI fitness functions, extracting hot streams only via Shadow-Parity-gated Strangler Fig.</li>
  <li><strong>Gate 4 (5-Phase Live Migration + Feature Flags):</strong> Safe zero-downtime data migration requires IOPS throttling (&le; 80%), Version-Guarded upserts, crash-resumable checkpoints, 2-way reconciliation, Circuit-Breaker fallback, and deterministic SHA-256 flags with automated flag-debt hygiene.</li>
  <li><strong>Milestone 12 bridges directly to Capstone 13:</strong> With your Design Doc, full ADR ledger, and 4-gate audit script passing in default, 2&times; stress, and incident-drill modes, you are ready for <a href="/courses/system-design/learn?lessonSlug=sysd-12-6-quiz">Quiz 12.6</a> and the <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">LabFlow AI Capstone (Chapter 13)</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 8: Release Engineering</span><span class="lc-sub">Official guide on repeatable builds, SHA pinning, staged rollouts, and safe rollback discipline.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 3: Embracing Risk</span><span class="lc-sub">How SLOs and error budgets (e.g., 99.9% = 43.2 min/month) govern release velocity and migration risk.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Production engineering articles on safe deployments, timeouts/backoff, and reducing blast radius.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The C4 Model for Visualising Software Architecture</span><span class="lc-sub">Official reference for pairing Context/Container diagrams alongside your Design Docs and ADRs.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Explicit Locking &amp; Advisory Locks</span><span class="lc-sub">Official reference for table locks during DDL migrations and session/transaction advisory locks for backfill workers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.5 · Lab &amp; Mốc dự án cuối khoá 12</span>
<h2>Kiểm toán Design Doc, Sổ ADR, Ranh giới Modular Monolith và Di chuyển dữ liệu sống 5 pha qua 4 cửa xác minh chạy thật</h2>
<p class="lead">Ghép trọn bốn trụ cột Chương 12 vào một cuộc diễn tập duy nhất: tự tay kiểm toán và giải cứu 4 điểm mù kiến trúc thật trên hệ mẫu <strong>FleetGrid (<code>fleetgrid.vn</code>)</strong> bằng kịch bản Node.js + <code>node:sqlite</code> + <code>node:crypto</code> chạy độc lập, rồi hoàn thiện <strong>Mốc dự án 12</strong> để sẵn sàng bước vào vòng bảo vệ dự án cuối khoá Chương 13.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước: khung viết RFC và ADR cơ bản ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Làm việc nhóm Agile 5.3</a> &amp; <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">5.2</a>, cân nhắc khối nguyên (monolith) vs tách dịch vụ ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4</a>, khoá bảng DDL và cửa sổ hai phiên bản khi migration ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-3-khoa-va-thoi-gian">Deploy VPS 5.3</a> &amp; <a href="/courses/prisma-orm/learn?lessonSlug=pr-11-3-migration-khi-deploy">Prisma ORM 11.3</a>, cùng kiến thức nền về cờ tính năng ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debug có phương pháp 10.3</a>. Bài lab này không giảng lại phần cơ bản đó mà nối trọn 4 bài dạy Chương 12 (Bài 12.1–12.4) thành một bộ kiểm toán kiến trúc chạy thật từ đầu tới cuối.</p></div>

<div class="callout warn"><p><strong>Học sâu hơn ở chặng sau:</strong> Phương pháp chuẩn hoá mẫu Nygard/MADR và lớp chống hỏng (Anti-Corruption Layer) cho Strangler Fig sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Software Architecture 2.3</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-10-4-strangler">Software Architecture 10.4</a> và <a href="/courses/cloud-architecture/learn?lessonSlug=cloudarch-12-5-strangler">Cloud Architecture 12.5</a> (các khoá này đang hoàn thiện). Mọi kiến thức cần để làm trọn bài lab này đều đã tự đủ ngay tại đây.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 12: Giải cứu 4 điểm mù kiến trúc của FleetGrid trước mùa cao điểm bảo dưỡng</h3>
<p>Hãy hình dung bạn đang <strong>cải tạo một trung tâm đăng kiểm và xưởng bảo dưỡng xe đang mở cửa đón khách liên tục</strong>, không được phép đóng cổng dù chỉ một buổi sáng. Có bốn chốt an toàn giữ công trình không biến thành kẹt xe dây chuyền: (1) một <strong>bản vẽ thi công sắc gọn</strong> ghi rõ những hạng mục <em>không</em> đụng vào và giữ nguyên làn xe cũ chạy thông suốt cho tới khi làn mới nghiệm thu xong (Design Doc — tài liệu thiết kế + Expand-Contract — mở rộng rồi mới thu gọn); (2) những <strong>tấm bảng đồng bắt vít cố định lên cột chịu lực</strong> giải thích vì sao làn số 2 phải thiết kế như vậy và cấm hai đội thợ cùng đổ bê tông đè lên nhau (ADR — bản ghi quyết định kiến trúc + khoá deploy độc quyền chốt đúng mã commit SHA); (3) <strong>vách ngăn cứng giữa kho phụ tùng và quầy thu ngân</strong> cấm thợ chạy sang sửa thẳng sổ kế toán, kèm một làn chạy thử song song trước khi nắn xe thật sang (Modular Monolith — khối nguyên có mô-đun + Fitness Function — hàm kiểm định kiến trúc tự động + Strangler Fig — cây đa bóp nghẹt rút dần từng mảnh); và (4) <strong>cọc tiêu hãm tốc cùng cầu dao đổi làn</strong> để việc chuyển 8 triệu hồ sơ bảo dưỡng cũ không làm nghẽn quầy tiếp nhận xe đang sống và chỉ một cú gạt là rút lui an toàn (Di chuyển dữ liệu sống 5 pha theo ngân sách IOPS + Feature Flag — cờ tính năng tất định).</p>

<p>Đội backend <strong>4 kỹ sư</strong> của bạn đang vận hành <strong>FleetGrid (<code>fleetgrid.vn</code>)</strong> — nền tảng điều phối bảo dưỡng ô tô &amp; xe máy điện cho <strong>120 xưởng dịch vụ</strong> (~80.000 phiếu bảo dưỡng/tháng, <strong>8.000.000 dòng lịch sử</strong>) trên một Modular Monolith (Express/TypeScript + PostgreSQL + Redis). Trước mùa cao điểm bảo dưỡng, đội phải tách cột văn bản tự do <code>bay_label</code> (vd <code>"BAY-01@09:00"</code>) thành hai cột có cấu trúc, cô lập luồng dữ liệu cảm biến pin nóng (<code>telemetry</code>), và di chuyển bảng phiếu bảo dưỡng biến đổi liên tục (<code>service_orders</code>) sang kho mới có kiểm soát phiên bản với <strong>0 phút downtime có kế hoạch</strong> (giữ trọn ngân sách lỗi <strong>SLO 99,9% = 43,2 phút/tháng</strong>). Hiện tại kho mã đang trượt cả 4 cửa kiểm toán Chương 12.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 · 12.1</span><span class="lz-t">Design Doc &amp; Expand-Contract</span><span class="lz-d">Đạt 100/100 bộ kiểm 8 chốt (&le; 2.500 từ, đủ Phi mục tiêu, Phương án đã loại + Ngưỡng đổi ý, cấm DROP COLUMN sớm) và chứng minh bản cũ v1 sống sót sau cổng Abort 5xx riêng nhánh canary trên SQLite.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 · 12.2</span><span class="lz-t">Sổ ADR &amp; Khoá Deploy</span><span class="lz-d">Dọn sạch trùng mã ADR và liên kết ma <code>Supersedes</code> qua 8 chốt kiểm (<code>ADR-&#92;d{3,4}</code>), rồi chứng minh 2 kết nối SQLite thật dùng <code>BEGIN IMMEDIATE</code> để chiếm nguyên tử hàng khoá <code>PRIMARY KEY</code> có lease (<code>expires_at</code> + gỡ khoá kiểm owner/SHA).</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 · 12.3</span><span class="lz-t">Ranh giới &amp; Strangler Fig</span><span class="lz-d">Định lượng thuế vận hành mô phỏng đội 4 người &amp; sẵn sàng nối tiếp qua 4 chặng đồng bộ (trong 6 microservice: 99,9%^4), qua sạch Fitness Function B01/B02/B03 (0 vi phạm) và chạy Strangler Fig 4 pha trên 2 CSDL SQLite có cổng Shadow Parity.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 · 12.4</span><span class="lz-t">Di chuyển 5 pha &amp; Feature Flag</span><span class="lz-d">Hãm tốc backfill &le; 80% DB_MAX_IOPS, vượt qua crash/resume + chặn ghi đè bản cũ bằng Version Guard + đối soát 2 chiều + cầu dao tự động (Circuit-Breaker), cùng cờ SHA-256 &amp; Flag-Debt Linter (F01–F06).</span></div>
</div>

<p><strong>Yêu cầu bài lab (đánh số):</strong></p>
<ol>
  <li><strong>Chạy mã khởi đầu trước</strong> (<code>chay/sysd-12-5-lab/01-khung-bat-dau.mjs</code>) và đọc từng chỉ số lỗi thật: <code>doc_score=13/100</code>, <code>no such column: bay_label</code>, trùng mã <code>ADR-0002</code>, liên kết ma <code>ADR-0099</code>, 3 vi phạm ranh giới (<code>B01/B02/B03</code>), <code>2/20</code> lỗi lọt ra khách, quá tải IOPS <code>248,3%</code>, đơn <code>#37</code> bị ghi đè ngược, và <code>182/500</code> người dùng bị cờ tính năng nhấp nháy.</li>
  <li><strong>Sửa Cửa 1 (Design Doc &amp; Rollback):</strong> đưa bản Design Doc FleetGrid lên <code>100/100</code> (đủ 8/8 chốt) và thay lệnh xoá cột sớm <code>DROP COLUMN</code> bằng Expand-Contract 4 pha + cổng Abort đo 5xx riêng nhánh canary (sàn demo <code>MIN_CANARY_SAMPLES=12</code> ghép cùng tối thiểu <code>MIN_CANARY_ERRORS=3</code> lỗi tuyệt đối) sao cho sau khi rollback, app <code>v1</code> đọc trọn <code>120/120</code> đơn không lỗi và backfill xong còn <code>0</code> dòng rỗng (<code>remaining_null=0</code>).</li>
  <li><strong>Sửa Cửa 2 (Sổ ADR &amp; Khoá Deploy độc quyền):</strong> dựng sổ 3 ADR sạch (<code>ADR-0001</code>–<code>ADR-0003</code>, kiểm bằng <code>ADR-&#92;d{3,4}</code> để tương thích cả mã 3 và 4 chữ số) khớp liên kết vòng đời 2 chiều <code>Superseded by</code> &harr; <code>Supersedes</code> kèm Ngưỡng đổi ý có số, rồi kiểm chứng 2 kết nối SQLite thật chặn luồng deploy thứ hai bằng <code>database is locked</code> (lúc chiếm hàng khoá nguyên tử) và <code>UNIQUE constraint failed</code> (khi hàng khoá còn hạn), đồng thời chốt <code>commit_sha</code>, đặt hạn thuê <code>expires_at</code> (lease) và kiểm tra cả <code>owner + commit_sha</code> khi gỡ khoá.</li>
  <li><strong>Sửa Cửa 3 (Modular Monolith &amp; Strangler Fig):</strong> chứng minh bằng số liệu vì sao đội 4 người giữ Modular Monolith (chỉ tách chọn lọc 1 luồng nóng), qua sạch Fitness Function <code>B01/B02/B03</code> với <code>0</code> vi phạm, và chạy Strangler Fig 4 pha trên 2 tệp SQLite tách biệt vật lý: Pha 2A bắt <code>v2.0-buggy</code> (<code>18/20</code>), Pha 2B duyệt <code>v2.1-fixed</code> (<code>20/20</code>), Pha 3 chia Canary ổn định theo <code>vehicleId</code>, Pha 4 cắt hẳn đường cũ với <code>+0</code> dòng ghi mới vào Monolith.</li>
  <li><strong>Sửa Cửa 4 (Ngân sách IOPS, Di chuyển sống 5 pha &amp; Feature Flag):</strong> giữ tốc độ backfill dưới trần <code>80%</code> IOPS, bảo vệ dòng biến đổi bằng <code>ON CONFLICT ... WHERE excluded.version &gt; service_orders_v2.version</code> (<code>#37</code> giữ nguyên <code>DONE v2</code>), lưu checkpoint keyset qua một lần crash giả lập, đưa đối soát 2 chiều về <code>0</code> lệch, gắn Circuit-Breaker tự động ở Pha 4 Canary Read, và cài bộ đánh giá cờ SHA-256 đơn điệu + Flag-Debt Linter (<code>F01</code>–<code>F06</code>).</li>
  <li><strong>Kiểm chứng tải nặng 2&times; và diễn tập sự cố:</strong> cùng một chương trình phải qua sạch cả cấu hình gấp đôi dữ liệu + hạ trần IOPS + bật <code>FG_REVERSE_DUAL_WRITE=1</code>, lẫn kịch bản diễn tập sự cố <code>FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1</code>.</li>
</ol>

<h3>2. Mã khởi đầu (tự chạy độc lập) — tận mắt thấy cả 4 điểm mù Chương 12 hỏng bằng con số</h3>
<p class="note-ct"><strong>Lưu ý môi trường chạy:</strong> Toàn bộ kịch bản trong <code>chay/sysd-12-5-lab/</code> chỉ dùng thư viện tích hợp sẵn của Node.js (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:fs</code>, <code>node:os</code>, <code>node:path</code>), không cài gói ngoài và không mở cổng mạng. Số đo trong bài chạy trên máy soạn (macOS arm64, Node v26.8.1) — thời gian chạy trên máy bạn có thể chênh nhẹ. Nếu máy bạn dùng Node 22 LTS, <code>node:sqlite</code> chạy thẳng không cần cờ từ bản 22.13+ (bản 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>).</p>

<pre><code class="language-javascript">// chay/sysd-12-5-lab/01-khung-bat-dau.mjs (trích 4 điểm mù cố ý)
// Chạy trọn tệp: node chay/sysd-12-5-lab/01-khung-bat-dau.mjs

// --- ĐIỂM MÙ CỬA 1: DROP COLUMN ngay đợt deploy đầu làm rollback v1 chết 100% ---
db1.exec(&#96;ALTER TABLE service_orders ADD COLUMN bay_code TEXT;&#96;);
db1.exec(&#96;ALTER TABLE service_orders DROP COLUMN bay_label;&#96;);
// Khi v2 tăng 5xx và vận hành quay lại ảnh Docker v1:
db1.prepare('SELECT id, bay_label FROM service_orders').all(); // -&gt; no such column: bay_label!

// --- ĐIỂM MÙ CỬA 2: trùng mã ADR-0002 (khác tên tệp -&gt; Git KHÔNG báo xung đột!) ---
const brokenAdrs = [
  { file: '0002-direct-orders-table.md', id: 'ADR-0002', supersedes: null },
  { file: '0002-auto-deploy-on-push.md', id: 'ADR-0002', supersedes: 'ADR-0099' }, // liên kết ma!
];

// --- ĐIỂM MÙ CỬA 3: import nội bộ chéo module + SQL JOIN chéo bảng + vòng lặp + bỏ Shadow Parity ---
// orders/order.service.mjs import '../parts/internal/stock.repo.mjs' (B01),
// chạy 'SELECT ... FROM orders_tickets JOIN parts_inventory' (B02),
// và tạo vòng lặp orders &lt;-&gt; billing (B03); telemetry v2.0-buggy dùng tempC &gt;= 55 thay vì &gt; 55.

// --- ĐIỂM MÙ CỬA 4: backfill 2500 dòng/s vượt trần IOPS + INSERT OR REPLACE ghi đè + cờ ngẫu nhiên ---
const naiveUtilPct = ((CFG.livePeakIops + 2500 * CFG.writeAmp) / CFG.dbMaxIops) * 100; // 248.3%!
newDb.prepare('INSERT OR REPLACE INTO service_orders_v2 VALUES (?, ?, ?)')
  .run(staleSnap.id, staleSnap.status, staleSnap.version); // hạ cấp #37 DONE(v2) -&gt; OPEN(v1)!
const flicker = (pseudoRand() &lt; 0.25) !== (pseudoRand() &lt; 0.25); // đảo chiều mỗi lần gọi!</code></pre>

<p>Output chạy thật khi gõ <code>node chay/sysd-12-5-lab/01-khung-bat-dau.mjs</code>:</p>
<div class="out">========================================================================
FLEETGRID (fleetgrid.vn) — KIEM TOAN 4 CUA CHUONG 12 (BAN KHOI DAU LOI)
Cau hinh: team=4 dev | rows=8,000,000 | DB_MAX_IOPS=3000 | LIVE_PEAK=1200
========================================================================

[FAIL] GATE-1 — Design Doc (8 chot) &amp; Rollback Expand-Contract (12.1)
       doc_score=13/100 (truot: G02,G03,G04,G05,G06,G07,G08) | rollback_v1_ok=false | loi_sqlite="no such column: bay_label"
[FAIL] GATE-2 — So ADR + Do thi Supersedes + Khoa Deploy chot SHA (12.2)
       trung_ma=[ADR-0002] | lien_ket_ma=[ADR-0002-&gt;ADR-0099] | thieu_Alt_Trigger=2 | loi_race="no such column: priority_tier"
[FAIL] GATE-3 — Modular Monolith Fitness Function &amp; Strangler Fig (12.3)
       vi_pham_ranh_gioi=3 (B01:orders/order.service.mjs-&gt;parts/internal/stock.repo.mjs; B02:orders/order.service.mjs-&gt;table:parts_inventory; B03:cycle(billing&lt;-&gt;orders)) | shadow_parity=BO_QUA | loi_lot_khach=2/20
[FAIL] GATE-4 — Ngan sach IOPS + Di chuyen song 5 pha + Feature Flag (12.4)
       iops_backfill=248.3% (&gt; 80%) | don_#37_sau_backfill=OPEN(v1) [CLOBBERED!] | flag_flicker=182/500

------------------------------------------------------------------------
TONG KET BAN KHOI DAU: 0/4 cua PASS | ALL_PASS=false
Nhiem vu cua ban: sua lan luot 4 cua de dat 4/4 PASS ca mac dinh lan stress 2x.
------------------------------------------------------------------------</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng <code>git revert</code> hay tráo lại ảnh Docker cũ luôn cứu được hệ thống lúc 2 giờ sáng.</strong> Như Cửa 1 vừa chứng minh ngay trên SQLite thật, hễ bạn xoá hoặc đổi tên cột trong cùng đợt deploy, việc quay về ảnh app <code>v1</code> sẽ chết ngay lập tức với lỗi <code>no such column: bay_label</code>. Chỉ khi lược đồ (schema) đi theo 4 pha Expand-Contract — giữ nguyên cột cũ suốt cửa sổ canary — thì nút rollback nhanh mới thực sự hoạt động.</p></div>

<h3>3. Gợi ý theo 3 bậc (bí mới mở bậc tiếp theo)</h3>
<p>Hãy tự sửa <code>chay/sysd-12-5-lab/01-khung-bat-dau.mjs</code> (hoặc viết tệp lời giải của riêng bạn) lần lượt từng cửa cho tới khi cả 4 dòng chuyển thành <code>[PASS]</code>. Chỉ đọc Bậc 1 để lấy hướng kiến trúc, Bậc 2 để đối chiếu công thức/bất biến, và Bậc 3 khi vướng các lỗi ngầm hay dính nhất.</p>

<div class="callout ok"><p><strong>Gợi ý Bậc 1 — Hướng kiến trúc (chưa có mã):</strong></p>
<ul>
  <li><strong>Cửa 1 (12.1):</strong> Giữ bản Design Doc gọn trong ngân sách đọc (&le; 2.500 từ), đủ mục <code>Non-Goals</code> (Phi mục tiêu), có phương án mốc + phương án đã loại kèm <code>Reversibility Trigger</code> (Ngưỡng đổi ý) có số liệu, mục Failure Modes (Điểm hỏng), và kế hoạch Expand-Contract 4 pha trong đó <code>DROP COLUMN</code> nằm tách hẳn ở Pha 4 (đợt phát hành sau). Tính tỉ lệ lỗi 5xx <em>riêng trên nhánh canary</em>, không tính gộp toàn cục.</li>
  <li><strong>Cửa 2 (12.2):</strong> Kiểm tra mã ADR duy nhất dạng 3 hoặc 4 chữ số có số 0 đệm (<code>ADR-&#92;d{3,4}</code>, khớp cả <code>ADR-0001</code> của FleetGrid lẫn <code>ADR-001</code>–<code>ADR-013</code> ở Mốc dự án 12) bằng CI (đừng trông chờ Git báo conflict khi hai tệp khác tên), bắt khớp liên kết vòng đời 2 chiều (<code>Superseded by ADR-0003</code> phải khớp <code>Supersedes: ADR-0002</code>), và dùng giao dịch SQLite ngắn <code>BEGIN IMMEDIATE</code> (như giữ chìa khoá phòng ghi sổ chỉ đúng vài mili-giây đủ để ghi tên người phụ trách) để chiếm nguyên tử hàng khoá <code>PRIMARY KEY(env)</code> có <code>owner</code>, <code>commit_sha</code> và hạn thuê <code>expires_at</code> (lease) trước khi chạy migration hay tráo container.</li>
  <li><strong>Cửa 3 (12.3):</strong> Bảo vệ ranh giới Modular Monolith bằng cổng tự động (chỉ import qua <code>public-api.mjs</code>, chỉ chạm bảng mang tiền tố của chính module đó, duyệt đồ thị DFS chặn vòng lặp). Trong Strangler Fig, giữ Monolith làm nguồn phục vụ chính suốt pha Shadow Parity (đối chiếu bóng — âm thầm sao chép request thật sang dịch vụ mới để so kết quả 1-1) và tuyệt đối không mở Canary nếu độ khớp chưa đạt 100%.</li>
  <li><strong>Cửa 4 (12.4):</strong> Tính tốc độ backfill từ phần IOPS còn dư dưới trần <code>80%</code>, bảo vệ mọi lệnh nạp bù bằng chốt phiên bản tăng dần (Version Guard), lưu checkpoint keyset (<code>last_id</code> — con trỏ khoá chính của dòng vừa chép xong) sau mỗi lô, đối soát 2 chiều (bắt cả sửa đổi, xoá mềm tombstone — dán nhãn "đã huỷ" lên phiếu thay vì xé bỏ phiếu — lẫn dòng thừa), và đánh giá cờ tính năng bằng băm SHA-256 theo điểm phần vạn (basis points: <code>1/100</code> của 1%, tức <code>0..9999</code>) có muối riêng cho từng cờ (per-flag salt) cùng thứ tự ưu tiên chặt chẽ.</li>
</ul></div>

<div class="callout warn"><p><strong>Gợi ý Bậc 2 — Công thức, lược đồ và bất biến chính xác:</strong></p>
<ul>
  <li><strong>Cửa 1:</strong> Tách văn bản Design Doc trước mốc <code>Phase 4 (Contract</code> rồi kiểm tra biểu thức <code>/ALTER&#92;s+TABLE&#92;s+&#92;w+&#92;s+(DROP|RENAME)&#92;s+COLUMN/i</code> KHÔNG được khớp phần trước Pha 4. Yêu cầu ĐỒNG THỜI <code>v2Total &gt;= 12</code> (<code>MIN_CANARY_SAMPLES</code> — chỉ là giá trị demo gọn cho mô phỏng 200 request) VÀ <code>v2Err &gt;= 3</code> (<code>MIN_CANARY_ERRORS</code>) trước khi xét <code>(v2Err / v2Total) * 100 &gt; 1.0</code>. Lý do rất quan trọng: với ngưỡng Abort <code>1%</code>, ở cỡ mẫu <code>n = 12</code> chỉ cần <code>1</code> lỗi đơn lẻ đã là <code>8,33% &gt; 1%</code>, nên riêng sàn <code>12</code> KHÔNG đủ chống báo giả; trên production phải ghép số lỗi tuyệt đối tối thiểu (&ge; 3 lỗi) cùng cỡ mẫu đủ lớn (hàng trăm request) hoặc khoảng tin cậy thống kê (vd cận dưới Wilson).</li>
  <li><strong>Cửa 2:</strong> Bắt mã ADR bằng <code>ADR-&#92;d{3,4}</code> để cả sổ 3 chữ số (<code>ADR-013</code>) lẫn 4 chữ số (<code>ADR-0001</code>) đều hợp lệ. Mở <strong>hai kết nối riêng biệt</strong> <code>DatabaseSync(lockDbPath)</code> cùng trỏ tới một tệp tạm ở chế độ WAL (Write-Ahead Logging — nhật ký ghi trước). Cho <code>conn1</code> giữ <code>BEGIN IMMEDIATE</code> chỉ trong giao dịch ngắn chiếm hàng khoá <code>deploy_locks(env PK, commit_sha, owner, status, expires_at)</code> (tuyệt đối không bọc cả buổi deploy dài trong một giao dịch SQLite!), cho <code>conn2</code> gọi <code>BEGIN IMMEDIATE</code> (bắt buộc báo <code>database is locked</code>), sau khi <code>conn1</code> gọi <code>COMMIT</code> thì cho <code>conn2</code> chèn trùng khoá <code>'prod'</code> (bắt buộc báo <code>UNIQUE constraint failed</code>), và kiểm tra lệnh gỡ khoá bắt buộc khớp cả <code>owner</code> lẫn <code>commit_sha</code>.</li>
  <li><strong>Cửa 3:</strong> Giả sử trong hệ 6 microservice có <strong>4 dịch vụ đồng bộ nằm trên đường đi của một request đặt phiếu</strong> (vd Auth &rarr; Orders &rarr; Parts &rarr; Billing, còn Telemetry và Notifications chạy bất đồng bộ). Khi mỗi dịch vụ đạt 99,9%, sẵn sàng nối tiếp tụt còn <code>0,999^4 = 99,6006%</code> (~<code>172,54</code> phút chết/tháng, gấp 4 lần ngân sách 43,2 phút; nếu cả 6 dịch vụ đều nối tiếp đồng bộ thì còn <code>0,999^6 &approx; 99,40%</code> &approx; <code>259</code> phút/tháng). Băm <code>vehicleId</code> vào khoảng <code>0..9999</code> để cùng một xe luôn đi cùng một nhánh Canary, và nạp bù các sự kiện Pha 2 sang <code>telemetry-svc.db</code> trước khi mở Pha 3.</li>
  <li><strong>Cửa 4:</strong> Ngân sách IOPS cao điểm khả dụng: <code>avail = DB_MAX_IOPS * (safeUtilPct/100) - livePeakIops</code>; giữ vùng đệm an toàn 75%: <code>rowsPerSec = Math.floor((avail * 0.75) / writeAmp)</code>. Câu SQL Version Guard: <code>INSERT INTO service_orders_v2 ... ON CONFLICT(id) DO UPDATE SET ... WHERE excluded.version &gt; service_orders_v2.version</code>. Thứ tự đánh giá cờ: <code>config hỏng (false) &rarr; killSwitch (false) &rarr; allowlist (true) &rarr; SHA-256(key:salt:userId) % 10000 &lt; pct * 100</code>.</li>
</ul></div>

<div class="callout danger"><p><strong>Gợi ý Bậc 3 — Bốn lỗi hay dính nhất khi tự viết (gần lời giải):</strong></p>
<ul>
  <li><strong>Đo 5xx toàn cục làm mờ lỗi canary (và riêng sàn 12 mẫu không chặn được báo giả):</strong> Ở mức 10% lưu lượng canary, một lỗi làm hỏng 25% nhánh <code>v2</code> chỉ hiện ra là 2,5% toàn cục — còn lỗi 5% ở mức 20% canary thì <strong>đúng bằng 1,0%</strong> toàn cục nên không vượt ngưỡng <code>&gt; 1,0%</code> (lỗi 4% tụt xuống 0,8%)! Luôn tính tỉ lệ Abort trên <code>v2Err / (v2Ok + v2Err)</code>, ĐỒNG THỜI kèm tối thiểu số lỗi tuyệt đối (vd <code>MIN_CANARY_ERRORS = 3</code>) và cỡ mẫu đủ lớn hoặc khoảng tin cậy trên production — vì với <code>MIN_CANARY_SAMPLES = 12</code> (chỉ là giá trị demo cho 200 request ở bài này), chỉ 1 lỗi đơn lẻ đã là <code>8,33% &gt; 1%</code>!</li>
  <li><strong>Mở hai kết nối tới <code>:memory:</code> KHÔNG dùng chung CSDL:</strong> Ở Cửa 2, gọi hai lần <code>new DatabaseSync(':memory:')</code> tạo ra hai CSDL hoàn toàn độc lập trong RAM — <code>conn2</code> sẽ chẳng bao giờ va chạm khoá với <code>conn1</code>! Bạn bắt buộc phải trỏ cả hai kết nối vào cùng một đường dẫn tệp tạm trong <code>os.tmpdir()</code> và xoá sạch trong <code>finally</code>.</li>
  <li><strong>Viết <code>&gt;=</code> thay vì <code>&gt;</code> trong Version Guard:</strong> Viết <code>WHERE excluded.version &gt;= service_orders_v2.version</code> khiến các lô backfill chạy lại ghi đè không cần thiết lên bản ghi cùng phiên bản và làm hỏng phép đếm bỏ qua bản cũ (<code>res.changes === 0</code>). Dấu lớn hơn chặt <code>&gt;</code> đảm bảo ảnh chụp cũ bị bỏ qua êm ái.</li>
  <li><strong>Chỉ băm <code>userId</code>, quên muối riêng <code>salt</code>, hoặc dùng lại tên cờ cũ:</strong> Nếu chỉ băm mình <code>userId</code> (không có cả <code>flagKey</code> lẫn <code>salt</code>), hai đợt rollout 25% khác nhau sẽ dính <strong>trùng 100%</strong> cùng một nhóm người dùng! Trong hàm <code>SHA-256(flagKey:salt:userId)</code>, hai cờ có <code>flagKey</code> khác nhau vốn đã giao nhau độc lập quanh ~<code>6,25%</code>; muối <code>salt</code> riêng tồn tại để bạn <strong>xáo lại nhóm người dùng khi chạy lại thí nghiệm</strong> (hoặc tách rời hai cờ lỡ dùng chung key/hậu tố) mà không phải đổi tên cờ. Và tuyệt đối không dùng lại tên cờ đã nghỉ hưu — như vụ Knight Capital 2012 đã chứng minh, đánh thức một tên cờ cũ có thể bật lại mã chết trên máy chủ chưa vá.</li>
</ul></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Design Doc + Expand-Contract (12.1)</div><div class="lz-nsub">&le; 2.500 từ, đủ Phi mục tiêu, Phương án loại + Ngưỡng đổi ý, Abort 5xx riêng canary &rarr; rollback v1 đọc trọn 120/120 không lỗi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sổ ADR + Khoá Deploy chốt SHA (12.2)</div><div class="lz-nsub">Bộ kiểm 8 chốt (mã duy nhất <code>ADR-&#92;d{3,4}</code> + đồ thị Supersedes 2 chiều) + giao dịch ngắn <code>BEGIN IMMEDIATE</code> chiếm nguyên tử hàng khoá <code>PRIMARY KEY</code> có lease.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Modular Monolith + Strangler Fig (12.3)</div><div class="lz-nsub">Fitness Function CI B01/B02/B03 (0 vi phạm) + Strangler Fig 4 pha trên 2 tệp DB bị chặn bởi cổng Shadow Parity 100%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ngân sách IOPS + 5 Pha + Cờ (12.4)</div><div class="lz-nsub">Hãm tốc &le; 80% IOPS, Version Guard + Checkpoint + Đối soát 2 chiều + Circuit-Breaker + cờ SHA-256 &amp; Linter F01–F06.</div></div></div>
</div>

<h3>4. Thang chấm Lab 12 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Yêu cầu đạt (kiểm trực tiếp được từ mã &amp; output)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Cửa 1 — Design Doc (8 chốt) &amp; Rollback Expand-Contract</strong></td><td>2,25</td><td>Design Doc đạt <code>100/100</code> (&le; 2.500 từ, không <code>DROP/RENAME</code> trước Pha 4); cổng Abort 5xx riêng canary nổ tại req <code>#120</code> (<code>25,00% = 3/12, &gt;= 3 lỗi &gt; 1,00%</code>); rollback <code>v1</code> đọc trọn <code>120/120</code> đơn sạch; backfill xong <code>remaining_null=0</code>.</td></tr>
    <tr><td><strong>2. Cửa 2 — Sổ ADR (8 chốt + đồ thị 2 chiều) &amp; Khoá Deploy</strong></td><td>2,25</td><td>Cả 3 ADR qua đủ <code>8/8</code> chốt (<code>ADR-&#92;d{3,4}</code>) với <code>0</code> trùng mã và khớp 2 chiều <code>ADR-0002 &harr; ADR-0003</code>; 2 kết nối SQLite thật chứng minh <code>database is locked</code> + <code>UNIQUE constraint failed</code>, chốt cứng <code>commit_sha</code> + hạn lease <code>expires_at</code> và kiểm <code>owner + commit_sha</code> khi gỡ khoá.</td></tr>
    <tr><td><strong>3. Cửa 3 — Modular Monolith Fitness Function &amp; Strangler Fig</strong></td><td>2,25</td><td>Tính rõ thuế vận hành mô phỏng đội 4 dev &amp; sẵn sàng nối tiếp qua 4 chặng đồng bộ (trong 6 microservice: <code>99,9%^4 = 99,6006%</code>); Fitness Function qua sạch <code>B01/B02/B03</code> (<code>0</code> vi phạm, <code>0</code> chu trình); Strangler Fig bắt <code>v2.0-buggy</code> (<code>18/20</code>), duyệt <code>v2.1-fixed</code> (<code>20/20</code>), cắt luồng với <code>+0</code> dòng vào Monolith và đủ <code>120/120</code> dòng bên <code>teleDb</code>.</td></tr>
    <tr><td><strong>4. Cửa 4 — Ngân sách IOPS, Di chuyển 5 pha &amp; Feature Flag</strong></td><td>2,25</td><td>Backfill giữ <code>&le; 80%</code> DB_MAX_IOPS; vượt crash tại <code>id=60</code> và chạy tiếp từ checkpoint; Version Guard chặn ghi đè <code>#37</code> (giữ <code>DONE v2</code>); đối soát 2 chiều về <code>0</code> lệch; cờ SHA-256 <code>0</code> rơi người dùng qua <code>10%&rarr;25%&rarr;50%</code>, <code>Kill&gt;Allow</code>, <code>FailSafe</code>, Linter bắt đủ <code>6</code> lỗi cờ bẩn.</td></tr>
    <tr><td><strong>5. Chạy tải nặng 2&times; &amp; Diễn tập sự cố</strong></td><td>1,00</td><td>Qua sạch tải nặng <code>2&times;</code> (<code>16M</code> dòng, trần <code>2.400</code> IOPS, <code>240</code> dòng mẫu, <code>FG_REVERSE_DUAL_WRITE=1</code>) VÀ diễn tập sự cố (<code>FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1</code>) với <code>client_errors=0</code>, <code>canaryBlocked=true</code>, <code>CB=true</code> và <code>ALL_PASS=true</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Kịch bản hoàn chỉnh tự chạy độc lập nằm tại <code>chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code>. Dưới đây là hai phần mã cốt lõi — Cửa 1–2 (Quản trị tài liệu &amp; Deploy an toàn) và Cửa 3–4 (Ranh giới Monolith, Strangler Fig &amp; Di chuyển sống 5 pha) — kèm output chạy thật của cả ba chế độ kiểm chứng.</p>

<pre><code class="language-javascript">// chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs — Phần lõi Cửa 1 &amp; Cửa 2
// 1) Cửa 1: Cổng Abort 5xx riêng nhánh canary (sàn demo MIN_CANARY_SAMPLES=12 + MIN_CANARY_ERRORS=3) + Expand-Contract
const preContractPart = solidDoc.split(/Phase&#92;s*4&#92;s*&#92;(Contract/i)[0];
const noPrematureDrop = !/ALTER&#92;s+TABLE&#92;s+&#92;w+&#92;s+(DROP|RENAME)&#92;s+COLUMN/i.test(preContractPart);

// Trong lúc canary 10%, tính tỉ lệ lỗi 5xx chỉ riêng trên nhánh canary (v2Ok + v2Err):
const v2Total = v2Ok + v2Err;
if (v2Total &gt;= MIN_CANARY_SAMPLES &amp;&amp; v2Err &gt;= MIN_CANARY_ERRORS &amp;&amp; (v2Err / v2Total) * 100 &gt; ABORT_ERR_PCT) {
  abortedAtReq = req; // dừng tại #120 (3/12 = 25.00% &gt; 1.00%), bay_label vẫn nguyên vẹn cho v1!
  break;
}

// 2) Cửa 2: Kiểm tra liên kết vòng đời ADR 2 chiều (ADR-&#92;d{3,4}) + Khoá deploy SQLite có lease chốt SHA
const linksMatch =
  (!a.supersedes || adrById.get(a.supersedes)?.supersededBy === a.id) &amp;&amp;
  (!a.supersededBy || adrById.get(a.supersededBy)?.supersedes === a.id);

const conn1 = new DatabaseSync(lockDbPath);
const conn2 = new DatabaseSync(lockDbPath);
conn1.exec('PRAGMA journal_mode = WAL; CREATE TABLE deploy_locks (env TEXT PRIMARY KEY, commit_sha TEXT NOT NULL, owner TEXT NOT NULL, status TEXT NOT NULL, expires_at TEXT NOT NULL);');
// BEGIN IMMEDIATE chỉ bọc giao dịch ngắn để chiếm hàng khoá nguyên tử (không bọc cả buổi deploy!)
conn1.exec('BEGIN IMMEDIATE');
conn1.prepare('INSERT INTO deploy_locks VALUES (?, ?, ?, ?, ?)').run('prod', pinnedSha, 'release-script-1', 'RUNNING', leaseExpiresAt);
// conn2.exec('BEGIN IMMEDIATE') -&gt; báo lỗi thật "database is locked"
conn1.exec('COMMIT');
// conn2 chèn trùng env 'prod' -&gt; báo lỗi thật "UNIQUE constraint failed: deploy_locks.env"
// Gỡ khoá an toàn bắt buộc khớp cả owner lẫn commit_sha để runner khác không xoá nhầm khoá đang chạy:
conn1.prepare('DELETE FROM deploy_locks WHERE env = ? AND owner = ? AND commit_sha = ?').run('prod', 'release-script-1', pinnedSha);</code></pre>

<pre><code class="language-javascript">// chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs — Phần lõi Cửa 3 &amp; Cửa 4
// 3) Cửa 3: Fitness Function (B01 public-api, B02 quyền sở hữu bảng, B03 DFS chu trình)
//    + Strangler Fig 4 pha trên monolith.db &amp; telemetry-svc.db có cổng Shadow Parity
if (shadowCandMatch &lt; 20) {
  canaryBlocked = true; // Pha 2B lệch kết quả -&gt; chặn Canary, 0% rủi ro người dùng
}

// 4) Cửa 4: Hãm tốc backfill theo ngân sách IOPS + Version-Guarded Upsert + Checkpoint + Cờ SHA-256
const maxSafeTotalIops = CFG.dbMaxIops * (CFG.safeUtilPct / 100);
const safePeakRowsPerSec = Math.floor((Math.max(0, maxSafeTotalIops - CFG.livePeakIops) * 0.75) / CFG.writeAmp);

const upsertNewGuarded = newOrd.prepare(&#96;
  INSERT INTO service_orders_v2 (id, status, version, deleted_at, origin)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    status = excluded.status, version = excluded.version,
    deleted_at = excluded.deleted_at, origin = excluded.origin
  WHERE excluded.version &gt; service_orders_v2.version
&#96;);

function sha256BucketBps(flagKey, salt, subjectId) {
  const hash = crypto.createHash('sha256').update(&#96;&#36;{flagKey}:&#36;{salt}:&#36;{subjectId}&#96;).digest();
  return hash.readUInt32BE(0) % 10_000; // 0..9999 phần vạn (đơn điệu khi tăng phần trăm)
}</code></pre>

<p><strong>Lần chạy 1 — Kiểm chứng mặc định (<code>node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code>):</strong></p>
<div class="out">========================================================================
FLEETGRID (fleetgrid.vn) — LOI GIAI THAM KHAO 4 CUA CHUONG 12
Cau hinh: team=4 dev | rows=8,000,000 | DB_MAX_IOPS=3000 | LIVE_PEAK=1200
Che do:   reverseDualWrite=false | simNewReadErr=false | injectShadowBug=false
========================================================================

[PASS] GATE-1 — Design Doc (8 chot) &amp; Expand-Contract Rollback (12.1)
       Design Doc: 464 tu (&lt;= 2500) | diem=100/100 (8/8 chot PASS, khong DROP/RENAME truoc Pha 4)
       Canary Abort: dung tai req #120 khi 5xx rieng canary=25.00% (3/12, &gt;=3 loi) &gt; 1.00%
       Rollback v1: doc tron 120/120 don (0 loi) | Backfill: 111 dong qua 5 lo, remaining_null=0
[PASS] GATE-2 — So ADR (8 chot + do thi 2 chieu) &amp; Khoa Deploy 2 ket noi (12.2)
       So ADR: 3/3 tep dat 8/8 chot (ADR-3..4 so) | loi=0 | chuoi vong doi: ADR-0002 -&gt; ADR-0003 (2 chieu khop)
       Khoa SQLite 2 ket noi: conn2 bi chan luc dang chiem khoa ("database is locked") &amp; sau COMMIT ("UNIQUE constraint failed: deploy_locks.env")
       Chot SHA &amp; Lease: env=prod | pinned_sha=c9f4a12e8b71 | lease=2026-12-14T10:15:00Z | release_guard(wrong=0, owner=1)
[PASS] GATE-3 — Modular Monolith Fitness Function &amp; Strangler Fig 2 DB (12.3)
       So lieu 4 dev (gia dinh): Monolith Ops=12h/640h (1.9%) vs 6 Micro=102h (15.9%) | 4 hop dong bo/6 Micro: 99.9%^4=99.6006% (172.54 phut/thang)
       Fitness Function: vi_pham=0 (B01/B02/B03 sach 100%, canh phu thuoc=1, 0 chu trinh)
       Strangler Fig: Pha 2A bat v2.0-buggy (18/20) | Pha 2B v2.1-fixed (20/20) | Pha 3 Canary New=14/Mono=26 | Pha 4 Monolith +0 dong, teleDb=120/120
[PASS] GATE-4 — Ngan sach IOPS + Di chuyen song 5 pha + Feature Flag Linter (12.4)
       Ngan sach IOPS: cao diem 360 dong/s (70.0% &lt;= 80%) | thap diem 600 dong/s | uoc luong 3.7-6.2h (TB ~4.6h neu chia 12h/12h)
       Backfill &amp; Version Guard: crash tai id=60 -&gt; resume xong 120/120 (4 lo) | stale_blocked=1 | #37=DONE(v2)
       Doi soat 2 chieu: lan 1 sua 2 lech + xoa 1 thua -&gt; lan 2: 0 lech, 0 thua (0% drift)
       Canary Read &amp; Pha 5: New=28, Legacy=92, CB=false, client_errors=0 | CUTOVER_5B_LEGACY_FROZEN (#110: Leg=OPEN v1, New=DONE v2)
       Feature Flag SHA-256: drop(10-&gt;25-&gt;50)=0/0 | giao 2 co 25%=6.02% | Kill&gt;Allow=true | FailSafe=CORRUPT_CONFIG_FAIL_SAFE | Linter: clean=0, dirty_caught=6

------------------------------------------------------------------------
TONG KET LOI GIAI: 4/4 cua PASS | ALL_PASS=true
------------------------------------------------------------------------</div>

<p>Ghi chú minh bạch về số liệu: ở Cửa 3, mức giờ vận hành tháng cho đội 4 người (<code>12h/640h</code> vs <code>102h/640h</code>) là <strong>giả định mô hình hoá tường minh</strong> bạn đổi được qua biến <code>FG_*</code>, còn <code>99,9%^4</code> phản ánh <strong>4 chặng dịch vụ đồng bộ nằm trên đường đi của một request đặt phiếu</strong> trong tổng số 6 microservice (nếu cả 6 dịch vụ đều nối tiếp đồng bộ thì độ sẵn sàng tụt còn <code>0,999^6 &approx; 99,40%</code> &approx; <code>259</code> phút/tháng). Ở Cửa 4, nạp bù 8 triệu dòng ở dải <code>360–600</code> dòng/s mất khoảng <strong><code>3,7–6,2 giờ</code> tuỳ giờ bắt đầu</strong> (chỉ đạt trung bình <code>~4,6 giờ</code> nếu chia đều ngày thành <strong>12 giờ cao điểm ban ngày / 12 giờ thấp điểm ban đêm</strong> — ước lượng xấp xỉ khung giờ mở cửa xưởng FleetGrid 08:00–20:00 so với ca đêm). Còn khoá SQLite 2 kết nối, chốt gỡ khoá theo owner/SHA, Version Guard, checkpoint crash/resume và băm SHA-256 là kết quả chạy thật trực tiếp. Bây giờ hãy kiểm chứng tiếp ở chế độ <strong>Tải nặng 2&times;</strong> (kèm Pha 5A Ghi kép ngược — Reverse Dual-Write) và <strong>Diễn tập sự cố</strong>:</p>

<pre><code class="language-bash"># Lần chạy 2: Tải nặng 2x (16 triệu dòng, trần IOPS siết còn 2.400, 240 dòng mẫu, bật Pha 5A ghi kép ngược)
FG_TOTAL_ROWS=16000000 FG_DB_MAX_IOPS=2400 FG_LIVE_PEAK_IOPS=1100 FG_MIG_SEED=240 FG_BATCH_SIZE=30 FG_USERS_SIM=8000 FG_REVERSE_DUAL_WRITE=1 node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs

# Lần chạy 3: Diễn tập sự cố (cài lỗi Shadow Parity ở Cửa 3 + lỗi đọc kho mới ở Cửa 4)
FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1 node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<p><strong>Lần chạy 2 — Output tải nặng 2&times; + Pha 5A Ghi kép ngược:</strong></p>
<div class="out">========================================================================
FLEETGRID (fleetgrid.vn) — LOI GIAI THAM KHAO 4 CUA CHUONG 12
Cau hinh: team=4 dev | rows=16,000,000 | DB_MAX_IOPS=2400 | LIVE_PEAK=1100
Che do:   reverseDualWrite=true | simNewReadErr=false | injectShadowBug=false
========================================================================

[PASS] GATE-1 — Design Doc (8 chot) &amp; Expand-Contract Rollback (12.1)
…
[PASS] GATE-4 — Ngan sach IOPS + Di chuyen song 5 pha + Feature Flag Linter (12.4)
       Ngan sach IOPS: cao diem 246 dong/s (71.5% &lt;= 80%) | thap diem 456 dong/s | uoc luong 9.7-18.1h (TB ~12.7h neu chia 12h/12h)
       Backfill &amp; Version Guard: crash tai id=60 -&gt; resume xong 240/240 (8 lo) | stale_blocked=1 | #37=DONE(v2)
       Doi soat 2 chieu: lan 1 sua 2 lech + xoa 1 thua -&gt; lan 2: 0 lech, 0 thua (0% drift)
       Canary Read &amp; Pha 5: New=61, Legacy=179, CB=false, client_errors=0 | CUTOVER_5A_REVERSE_DUAL_WRITE (#230: Leg=DONE v2, New=DONE v2)
       Feature Flag SHA-256: drop(10-&gt;25-&gt;50)=0/0 | giao 2 co 25%=6.01% | Kill&gt;Allow=true | FailSafe=CORRUPT_CONFIG_FAIL_SAFE | Linter: clean=0, dirty_caught=6

------------------------------------------------------------------------
TONG KET LOI GIAI: 4/4 cua PASS | ALL_PASS=true
------------------------------------------------------------------------</div>

<p><strong>Lần chạy 3 — Output diễn tập sự cố (chép nguyên văn đủ 4 cửa: Cửa 1–2 giữ nguyên PASS, Cửa 3 chặn Canary khi lệch Shadow Parity, Cửa 4 ngắt Circuit-Breaker trước Pha 5 với 0 lỗi tới khách):</strong></p>
<div class="out">========================================================================
FLEETGRID (fleetgrid.vn) — LOI GIAI THAM KHAO 4 CUA CHUONG 12
Cau hinh: team=4 dev | rows=8,000,000 | DB_MAX_IOPS=3000 | LIVE_PEAK=1200
Che do:   reverseDualWrite=false | simNewReadErr=true | injectShadowBug=true
========================================================================

[PASS] GATE-1 — Design Doc (8 chot) &amp; Expand-Contract Rollback (12.1)
       Design Doc: 464 tu (&lt;= 2500) | diem=100/100 (8/8 chot PASS, khong DROP/RENAME truoc Pha 4)
       Canary Abort: dung tai req #120 khi 5xx rieng canary=25.00% (3/12, &gt;=3 loi) &gt; 1.00%
       Rollback v1: doc tron 120/120 don (0 loi) | Backfill: 111 dong qua 5 lo, remaining_null=0
[PASS] GATE-2 — So ADR (8 chot + do thi 2 chieu) &amp; Khoa Deploy 2 ket noi (12.2)
       So ADR: 3/3 tep dat 8/8 chot (ADR-3..4 so) | loi=0 | chuoi vong doi: ADR-0002 -&gt; ADR-0003 (2 chieu khop)
       Khoa SQLite 2 ket noi: conn2 bi chan luc dang chiem khoa ("database is locked") &amp; sau COMMIT ("UNIQUE constraint failed: deploy_locks.env")
       Chot SHA &amp; Lease: env=prod | pinned_sha=c9f4a12e8b71 | lease=2026-12-14T10:15:00Z | release_guard(wrong=0, owner=1)
[PASS] GATE-3 — Modular Monolith Fitness Function &amp; Strangler Fig 2 DB (12.3)
       So lieu 4 dev (gia dinh): Monolith Ops=12h/640h (1.9%) vs 6 Micro=102h (15.9%) | 4 hop dong bo/6 Micro: 99.9%^4=99.6006% (172.54 phut/thang)
       Fitness Function: vi_pham=0 (B01/B02/B03 sach 100%, canh phu thuoc=1, 0 chu trinh)
       Strangler Fig: Pha 2B phat hien lech (18/20) -&gt; CHAN CANARY AN TOAN (canaryBlocked=true, 0% rui ro khach)
[PASS] GATE-4 — Ngan sach IOPS + Di chuyen song 5 pha + Feature Flag Linter (12.4)
       Ngan sach IOPS: cao diem 360 dong/s (70.0% &lt;= 80%) | thap diem 600 dong/s | uoc luong 3.7-6.2h (TB ~4.6h neu chia 12h/12h)
       Backfill &amp; Version Guard: crash tai id=60 -&gt; resume xong 120/120 (4 lo) | stale_blocked=1 | #37=DONE(v2)
       Doi soat 2 chieu: lan 1 sua 2 lech + xoa 1 thua -&gt; lan 2: 0 lech, 0 thua (0% drift)
       Canary Read &amp; Pha 5: New=0, Legacy=120, CB=true, client_errors=0 | HALTED_BY_CIRCUIT_BREAKER (#110: Leg=OPEN v1, New=OPEN v1)
       Feature Flag SHA-256: drop(10-&gt;25-&gt;50)=0/0 | giao 2 co 25%=6.02% | Kill&gt;Allow=true | FailSafe=CORRUPT_CONFIG_FAIL_SAFE | Linter: clean=0, dirty_caught=6

------------------------------------------------------------------------
TONG KET LOI GIAI: 4/4 cua PASS | ALL_PASS=true
------------------------------------------------------------------------</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tách mã thành microservices nhưng vẫn dùng chung một CSDL, hoặc để nợ cờ tính năng chất đống.</strong> Hai dịch vụ riêng tiến trình nhưng vẫn đọc/ghi chung bảng PostgreSQL tạo ra <em>Distributed Monolith (khối nguyên phân tán)</em>: bạn gánh trọn độ trễ mạng và rủi ro nhân xác suất hỏng nối tiếp (4 chặng đồng bộ 99,9% = 99,6006%; 6 chặng đồng bộ = 99,40%) mà không có quyền deploy độc lập. Tệ hơn, không dọn cờ tính năng cũ có thể lặp lại thảm hoạ <strong>Knight Capital (01/08/2012)</strong> (lệnh xử phạt chính thức của SEC <strong>Release No. 34-70694</strong>, <code>https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf</code>): việc tái sử dụng một tên cờ cũ đã đánh thức mã chết <em>Power Peg</em> trên máy chủ thứ 8 bị sót lúc deploy, gây lỗ giao dịch hơn 460 triệu USD chỉ trong 45 phút.</p></div>

<h3>Nếu… thì sao? &amp; Góc kẻ xấu / Điểm hỏng: 4 tình huống thực chiến</h3>
<ul>
  <li><strong>1. Nếu kẻ xấu tự sửa cờ tính năng từ phía trình duyệt thì sao?</strong> Tuyệt đối không tin tham số URL hay cookie do client gửi lên kiểu <code>?useNewOrdersStore=true</code> để định tuyến ghi dữ liệu hoặc mở tính năng trả phí. Kẻ xấu có thể gửi xen kẽ request <code>v1</code>/<code>v2</code> làm lệch dữ liệu giữa hai kho hoặc lách kiểm tra nghiệp vụ. Mọi cờ migration và phân quyền phải được đánh giá ở backend dựa trên phiên đã xác thực, với quy tắc <code>Kill-Switch</code> luôn đè lên <code>Allowlist</code>.</li>
  <li><strong>2. Nếu worker backfill vô tình kích hoạt tác dụng phụ thật (email, webhook, tải tệp lên kho)?</strong> Chạy test cục bộ bằng khoá lưu trữ và email thật cũng gây ra đúng chuyện này: tệp rác nằm lại trên bucket production, email thật bay đi. Khi chạy di chuyển 5 pha, nếu bạn gọi lại hàm <code>updateOrder()</code> thông thường của app trong vòng lặp backfill, hệ thống có thể bắn lại hàng triệu tin nhắn SMS/email cho phiếu cũ từ nhiều năm trước! Job backfill bắt buộc đi qua lớp ghi dữ liệu <em>thuần lưu trữ, không tác dụng phụ</em> và môi trường dev/test phải bật hộp cát lưu trữ + email tự động.</li>
  <li><strong>3. Nếu hai kỹ sư hoặc hai job CI cùng bấm deploy / chạy backfill một lúc — hoặc runner chết giữa chừng thì sao?</strong> Ngày <strong>03/07 &amp; 06/07/2026</strong>, hai quy trình auto-deploy khi push của <code>cuongthai.com</code> đua nhau khiến schema CSDL đi sau ảnh mới (feed trả lỗi 500) và container backend bị giết <code>Exited (137)</code>. Đẩy <code>HEAD</code> lúc đẩy thay vì chốt SHA còn thêm một rủi ro: commit chưa deploy cũng đi theo. Tuyệt đối không giữ <code>BEGIN IMMEDIATE</code> suốt cả buổi deploy: chỉ dùng <code>BEGIN IMMEDIATE</code> cho <strong>giao dịch ngắn chiếm hàng khoá một cách nguyên tử</strong>, còn hàng khoá thật phải lưu <code>owner</code>, mã <code>commit_sha</code> đã chốt và hạn thuê <code>expires_at</code> (lease/TTL) được gia hạn bằng heartbeat định kỳ. Khi xong, chỉ gỡ khoá bằng lệnh có kiểm tra cả <code>owner</code> lẫn <code>commit_sha</code> (và cho phép thu hồi/gỡ khoá mồ côi khi <code>expires_at</code> hết hạn nếu runner chết giữa chừng). Trên PostgreSQL, lưu ý <code>pg_try_advisory_lock</code> là <strong>khoá theo phiên (session-scoped)</strong>: đi qua PgBouncer ở chế độ <em>transaction pooling</em>, lệnh lock và unlock có thể rơi vào hai kết nối khác nhau khiến khoá bị rò hoặc không giữ được — vì vậy worker backfill dài phải mở <strong>một kết nối trực tiếp</strong> (không qua transaction pool) giữ suốt job hoặc dùng bảng lease, còn <code>pg_try_advisory_xact_lock</code> chỉ dùng cho đoạn xử lý ngắn trong một giao dịch.</li>
  <li><strong>4. Nếu cỡ bước rollout quá to hoặc làm xả sạch cache nóng thì sao?</strong> Trong <strong>sự cố Slack ngày 22/02/2022</strong> (bài hậu kiểm chính thức của Slack Engineering), đợt nâng cấp Consul agent theo bước 25% khiến tầng điều khiển Mcrib thay node Memcached dự phòng rỗng và xả cache, kéo bão truy vấn quét toàn shard xuống cụm Vitess/MySQL; tương tự trong <strong>sự cố Slack 04/01/2021</strong>, lượng lớn client nối lại với cache nguội làm nghẽn AWS Transit Gateway giữa các VPC. Bài học: chia nhỏ bước rollout (<code>1% &rarr; 5% &rarr; 25% &rarr; 100%</code>), soi cả tải CSDL phía sau chứ không chỉ CPU app, và luôn giữ công tắc ngắt / hãm lưu lượng tức thì.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ dựa vào regex để bảo vệ ranh giới Modular Monolith trên production.</strong> Bộ kiểm regex ở Cửa 3 bắt tên bảng thô trong chuỗi SQL rất nhanh trên CI, nhưng các ORM/query builder (Prisma, TypeORM, Hibernate) có thể giấu việc truy cập chéo bảng sau các lệnh import model hoặc truy vấn động. Ở production, hãy kết hợp công cụ kiểm đồ thị import tĩnh (<code>dependency-cruiser</code> với Node.js hoặc <code>ArchUnit</code> với Spring Boot) cùng <strong>phân quyền PostgreSQL theo từng schema/role</strong> (<code>REVOKE ALL ON SCHEMA ...</code>) để chính CSDL từ chối mọi truy cập trái ranh giới.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu)</h3>
<ol>
  <li><strong>Khoá tư vấn PostgreSQL + Ràng buộc Exclusion thật:</strong> Mang thiết kế <code>bay_code + slot_start_iso</code> ở Cửa 1 và worker backfill ở Cửa 4 lên PostgreSQL thật trong Docker với <code>pg_try_advisory_lock(hashtext('orders_v2_backfill'))</code> và <code>ALTER TABLE ... ADD CONSTRAINT ... EXCLUDE USING gist</code>. Cần nhớ ba thực tế của PostgreSQL: (a) <code>pg_try_advisory_lock</code> là khoá theo phiên nên hãy giữ <strong>một kết nối trực tiếp</strong> (không đi qua PgBouncer transaction pooling) suốt job backfill — hoặc dùng <code>pg_try_advisory_xact_lock</code> cho đoạn ngắn; (b) dựng chỉ mục thường (<code>CREATE INDEX</code>) chỉ lấy khoá <code>SHARE</code> (và chạy được <code>CONCURRENTLY</code>), còn <code>ALTER TABLE ... ADD CONSTRAINT ... EXCLUDE USING gist</code> lấy khoá <code>ACCESS EXCLUSIVE</code> và <strong>không dùng được <code>CONCURRENTLY</code></strong> (luôn đặt <code>SET lock_timeout = '3s'</code>); và (c) dùng cột <code>text</code> (<code>bay_code</code>) với toán tử <code>WITH =</code> trong ràng buộc GiST bắt buộc phải chạy <code>CREATE EXTENSION btree_gist;</code> trước.</li>
  <li><strong>Chế độ đọc tệp Registry cờ cho CI thật:</strong> Mở rộng <code>02-loi-giai-tham-khao.mjs</code> để Cửa 4 đọc tệp <code>FLAGS_FILE=./flags.json</code> từ ổ đĩa và thoát mã <code>1</code> hễ có bất kỳ cờ nào trượt <code>F01</code>–<code>F06</code>, rồi gắn vào hook Git <code>pre-push</code>.</li>
  <li><strong>Mô phỏng chuỗi tiến hoá kiểu Discord:</strong> Thêm <code>ADR-0004</code> thay thế <code>ADR-0003</code> (tương tự hành trình tiến hoá lưu trữ tin nhắn của Discord: MongoDB &rarr; Cassandra năm 2017 &rarr; ScyllaDB năm 2023) và kiểm chứng bộ kiểm Cửa 2 bắt được lỗi đứt chuỗi 3 mắt xích nếu <code>ADR-0003</code> quên đổi dòng <code>Status</code>.</li>
</ol>

<h3>🛠 Mốc dự án 12: Hoàn thiện Design Doc, Sổ ADR đầy đủ &amp; Kịch bản Tiến hoá (Cầu nối thẳng vào Capstone Chương 13)</h3>
<p>Mở rộng kho Git <code>my-system-design-portfolio/</code> của bạn (đã tích luỹ từ <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a> qua các mốc chương trước) để khoá chặt <strong>hồ sơ quản trị kiến trúc, ranh giới Modular Monolith và kế hoạch di chuyển sống không downtime</strong> cho đúng đề tài xuyên suốt bạn đã đăng ký. Xong Mốc 12 là bạn đã hoàn thành phần lớn bộ hồ sơ dùng để bảo vệ ở <a href="/courses/system-design/learn?lessonSlug=sysd-13-4-bao-ve">Bài 13.4 (Nộp design doc + 3 ADR và bảo vệ)</a>!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/12-design-doc-and-migration-plan.md</span><span class="lz-v">Bản Design Doc hoàn chỉnh (&le; 2.500 từ) cho một đợt tiến hoá kiến trúc lớn của đề tài bạn: Bối cảnh, Mục tiêu có số, Phi mục tiêu rõ ràng, &ge; 2 Phương án đã loại (gồm phương án mốc) kèm Ngưỡng đổi ý có số, Điểm hỏng, và kế hoạch Expand-Contract 4 pha + di chuyển sống 5 pha có ngân sách IOPS.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · docs/12-adrs/ (Sổ ADR đầy đủ + ADR-013)</span><span class="lz-v">Thêm <code>013-modular-monolith-boundaries-and-migration.md</code> ghi rõ quyết định giữ Modular Monolith vs tách chọn lọc, khoá deploy chốt SHA có lease và kỷ luật vòng đời cờ tính năng; rà toàn bộ thư mục <code>docs/12-adrs/</code> bằng bộ kiểm <code>ADR-&#92;d{3,4}</code> của Cửa 2 (hỗ trợ cả mã 3 chữ số <code>ADR-001</code>–<code>ADR-013</code> từ các mốc trước lẫn 4 chữ số <code>ADR-0001</code>) đảm bảo 0 trùng mã và khớp liên kết <code>Supersedes</code> 2 chiều, sẵn sàng chọn 3 ADR trọng tâm nộp ở Capstone 13.4.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/12-chapter12-governance-audit.mjs</span><span class="lz-v">Kịch bản Node.js tự chạy độc lập (<code>node:sqlite</code> + <code>node:crypto</code>) chạy đủ 4 cửa Chương 12 trực tiếp lên bản Design Doc THẬT, thư mục <code>docs/12-adrs/</code> THẬT, luật ranh giới module THẬT và bảng dữ liệu biến đổi cốt lõi + kho cờ của đề tài bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · prototypes/12-chapter12-governance-audit.txt</span><span class="lz-v">Output terminal chép nguyên văn chứng minh đạt <code>4/4 PASS</code> ở cả chế độ mặc định, tải nặng <code>2&times;</code> (bật <code>REVERSE_DUAL_WRITE=1</code>) và diễn tập sự cố (chặn Canary khi lệch Shadow Parity + Circuit-Breaker với <code>0</code> lỗi tới khách).</span></div>
</div>

<p><strong>Mốc dự án 12 nghĩa là gì với từng đề tài bạn đã đăng ký (từ <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a>):</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đăng ký</th><th>Design Doc &amp; Expand-Contract (12.1)</th><th>ADR trọng tâm &amp; Khoá Deploy (12.2)</th><th>Ranh giới Monolith &amp; Strangler Fig (12.3)</th><th>Di chuyển 5 pha &amp; Feature Flag (12.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Yêu cầu: design doc tối đa 2.500 từ cho một thay đổi rủi ro của LabFlow do bạn tự chọn, bước nào cũng có đường lùi và có con số buộc phải dừng.</td><td>Yêu cầu: <code>ADR-013</code> của riêng bạn về ranh giới module. Nêu hai phương án đã loại và con số khiến bạn phải xét lại quyết định.</td><td>Yêu cầu: bảng ranh giới các module của bạn. Bạn sẽ tách cái nào trước, và số đo nào đủ để biện minh cho việc đó?</td><td>Yêu cầu: kế hoạch theo pha cho một bảng vẫn đang bị sửa trong lúc chuyển. Bạn quyết: mỗi pha kho nào ghi chính, đối soát hai bên ra sao, cờ nào hết hạn khi nào.</td></tr>
    <tr><td><strong>2. Nền tảng học online &amp; cộng đồng sinh viên</strong></td><td>Design Doc tách JSON tiến độ <code>enrollments</code> sang bảng hoàn thành từng bài với rollback 0 downtime</td><td><code>ADR-013</code>: giữ khoá học, auth, thanh toán trong Modular Monolith tới khi &ge; 3 nhóm; build Docker ngoài VPS + smoke-test</td><td>Tách schema <code>catalog/</code>, <code>learning/</code>, <code>payments/</code>; chỉ dùng Strangler Fig cho chuyển mã video / sự kiện thống kê</td><td>Di chuyển 5 pha bảng <code>lesson_progress</code> + cờ SHA-256 cho máy chấm quiz mới + Flag-Debt Linter trên CI</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; đặt lịch phòng khám</strong></td><td>Design Doc chuyển giữ ghế/khung giờ sang bảng tồn kho có version kèm Phi mục tiêu chặt (chưa làm multi-region active-active)</td><td><code>ADR-013</code>: giữ module đặt chỗ trên 1 nguồn ghi PostgreSQL + khoá deploy độc quyền chống lệch schema lúc mở bán</td><td>Tách ranh giới <code>inventory/</code>, <code>checkout/</code>, <code>notifications/</code>; Strangler Fig cho luồng hỏi trạng thái phòng chờ ảo</td><td>Di chuyển 5 pha bảng <code>appointments</code> có xoá mềm tombstone + Circuit-Breaker quay về kho cũ khi Canary Read lỗi</td></tr>
    <tr><td><strong>4. Giao đồ ăn nhiều quán &amp; đặt bàn</strong></td><td>Design Doc tách metadata đơn hàng thành các cột vùng giao có cấu trúc theo Expand-Contract</td><td><code>ADR-013</code>: giữ Modular Monolith cho thực đơn/đơn/ví; ghi rõ Ngưỡng đổi ý theo QPS đỉnh và số nhóm kỹ sư</td><td>Cấm <code>delivery/</code> JOIN trực tiếp <code>menu_items</code>; rút luồng toạ độ GPS tài xế tần suất cao bằng Strangler Fig</td><td>Di chuyển 5 pha bảng <code>active_orders</code> + cờ Kill-Switch cho luật tính giá giờ cao điểm (mặc định TẮT khi lỗi cấu hình)</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ tệp đa người dùng</strong></td><td>Design Doc phân vùng metadata link theo workspace mà không phá tương thích chuyển hướng 301/302</td><td><code>ADR-013</code>: tách đường đọc redirect ở biên (edge) nhưng giữ control-plane dạng monolith + chốt SHA khi phát hành</td><td>Tách <code>links/</code>, <code>workspaces/</code>, <code>billing/</code>; Strangler Fig cho luồng thu nhận thống kê lượt click bất đồng bộ</td><td>Di chuyển 5 pha bảng <code>custom_links</code> (cập nhật hết hạn/tắt link) + cờ Canary tất định theo <code>workspace_id</code></td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd đồ án nhóm của bạn)</strong></td><td>Design Doc &le; 2.500 từ đủ Phi mục tiêu, Phương án loại + Ngưỡng đổi ý và kế hoạch Expand-Contract 4 pha</td><td>Kiểm toán toàn bộ <code>docs/12-adrs/</code> (không trùng mã, khớp 2 chiều <code>Supersedes</code>) + khoá deploy chốt SHA</td><td>Fitness Function <code>B01/B02/B03</code> trên các module chính + kế hoạch Shadow Parity Strangler Fig cho luồng nóng nhất</td><td>Di chuyển 5 pha có ngân sách IOPS trên bảng biến đổi cốt lõi + bộ đánh giá cờ SHA-256 &amp; Linter <code>F01</code>–<code>F06</code></td></tr>
  </tbody>
</table>

<p>Cây thư mục kho dự án của bạn sau Mốc 12 (cấu trúc minh hoạ — không chạy bằng Node):</p>
<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                    # Cập nhật tóm tắt Mốc 12 + checklist sẵn sàng Capstone
  docs/
    00-requirements-and-slos.md                                # Từ Mốc 0
    ...
    12-design-doc-and-migration-plan.md                        # MỚI: Design Doc chuẩn review (&lt;= 2.500 từ, 8/8 chốt)
    12-adrs/
      001-stage1-single-vps-r2.md                              # Từ Mốc 0
      ...
      013-modular-monolith-boundaries-and-migration.md         # MỚI: Ranh giới Monolith, khoá deploy SHA &amp; quản trị cờ
  prototypes/
    12-chapter12-governance-audit.mjs                          # MỚI: Bộ kiểm toán 4 cửa Chương 12 chạy lên chính repo của bạn
    12-chapter12-governance-audit.txt                          # MỚI: Output chạy thật (mặc định + tải nặng 2x + diễn tập sự cố)</code></pre>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 12):</strong></p>
<ul>
  <li><code>docs/12-design-doc-and-migration-plan.md</code> đạt <code>100/100</code> trên bộ kiểm 8 chốt và nằm gọn trong <code>&le; 2.500</code> từ.</li>
  <li>Mọi ADR trong <code>docs/12-adrs/</code> (gồm cả <code>ADR-013</code>) đều có mã duy nhất, khớp liên kết <code>Supersedes</code> 2 chiều và có <code>Reversibility Trigger</code> kèm con số cụ thể.</li>
  <li><code>prototypes/12-chapter12-governance-audit.mjs</code> đạt <code>4/4</code> cửa ở cả 3 chế độ (mặc định, tải nặng <code>2&times;</code>, diễn tập sự cố) với <code>0</code> vi phạm ranh giới, <code>0</code> ghi đè bản cũ, <code>0</code> lỗi tới khách, và bạn đã gắn thẻ <code>git tag milestone-12</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật thực thụ, không chốt an toàn nào trong 4 cửa của bài lab này trông chờ vào trí nhớ hay sự cẩn thận bằng miệng — tất cả đều chạy thành <strong>cổng kiểm CI tự động</strong> đi kèm nghi thức <strong>Design Review 45 phút</strong> trước khi mở PR tính năng lớn. Đặc biệt khi bạn đi thực tập ở các công ty outsourcing (nơi thường phải điền bộ đặc tả BD/DD Excel dài hàng chục trang), việc kẹp thêm một bản mini Design Doc 1 trang + link ADR ngay đầu ticket giúp cả đội dev Việt Nam lẫn khách hàng nước ngoài chốt sớm <code>Non-Goals</code>, đường rollback và trần IOPS trước khi viết bất kỳ dòng migration nào.</p>

<p>Đoạn workflow GitHub Actions minh hoạ gác cổng toàn bộ Chương 12 trên mọi Pull Request (đoạn này không chạy trong bài — cần runner GitHub Actions; hành vi kiểm toán tương đương đã chạy cục bộ ở <code>02-loi-giai-tham-khao.mjs</code>):</p>
<pre><code class="language-yaml"># .github/workflows/chapter12-architecture-gates.yml (minh hoạ — không chạy trong bài)
name: Architecture &amp; Migration Gates
on: [pull_request]
# Cố ý không lọc paths: khi đặt làm Required Status Check để PR không bao giờ bị treo chờ trạng thái
jobs:
  arch-gates:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Chay kiem toan 4 cua Chuong 12 (Design Doc, ADR, Ranh gioi, No co)
        run: node prototypes/12-chapter12-governance-audit.mjs
      - name: Chay dien tap su co (Chan Shadow Parity &amp; Circuit-Breaker)
        run: FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1 node prototypes/12-chapter12-governance-audit.mjs</code></pre>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Bạn muốn đổi tên hoặc tách một cột trên production mà không downtime. Vì sao không chạy luôn <code>ALTER TABLE ... DROP COLUMN</code> rồi lỡ lỗi thì rollback ảnh Docker?"</strong><br>
  <em>Câu trả lời mẫu:</em> Vì deploy mã nguồn và migration CSDL không thể đổi đồng thời trong cùng một mili-giây; hễ xoá cột cũ xong mà quay về ảnh <code>v1</code> thì toàn bộ truy vấn của <code>v1</code> sẽ chết ngay với lỗi <code>no such column</code>. Phải đi theo Expand-Contract 4 pha: thêm cột mới trước, ghi kép suốt lúc canary, nạp bù &amp; chuyển đọc, rồi mới xoá cột cũ ở một đợt phát hành sau khi <code>v1</code> đã tắt hẳn.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao bạn đo 5xx riêng nhánh canary thay vì nhìn tỉ lệ 5xx chung của toàn hệ thống?" (Vì lỗi chết 25% trên nhánh canary 10% bị pha loãng thành 2,5% toàn cục — còn lỗi 5% ở canary 20% thì <strong>đúng bằng 1,0%</strong> toàn cục nên không vượt ngưỡng <code>&gt; 1,0%</code>, trong khi lỗi 4% tụt xuống 0,8% — làm chậm việc ngắt rollout.)<br>
  <em>Lỗi hay gặp:</em> Trả lời "lỡ hỏng thì khôi phục backup CSDL" — khôi phục backup làm mất toàn bộ giao dịch phát sinh sau thời điểm chụp và gây downtime kéo dài.</li>

  <li><strong>[1–2 năm kinh nghiệm] "Đội startup có 4 kỹ sư backend và 80.000 đơn/tháng. Có nên tách Express monolith thành 6 microservices ngay bây giờ để sau này dễ mở rộng không?"</strong><br>
  <em>Câu trả lời mẫu:</em> Không — hãy giữ Modular Monolith có kỷ luật ranh giới rõ (import qua <code>public-api</code>, tách schema/role PostgreSQL, gắn Fitness Function trên CI). Tách sớm làm thuế vận hành nuốt lớn công suất đội 4 người (theo giả định mô phỏng minh hoạ <code>12h</code> vs <code>102h</code> vận hành/tháng — cần nói rõ đây là giả định ước lượng, không phải con số chuẩn cứng) và nhân xác suất hỏng nối tiếp (nếu 4 trong 6 microservice nằm trên đường đi đồng bộ của một request đặt phiếu với 99,9% mỗi dịch vụ, sẵn sàng tụt còn <code>99,9%^4 = 99,6006%</code> &approx; <code>172,5</code> phút chết/tháng; nếu cả 6 dịch vụ đều đồng bộ thì còn <code>99,9%^6 &approx; 99,40%</code> &approx; <code>259</code> phút/tháng). Chỉ tách chọn lọc đúng một luồng nóng bằng Strangler Fig khi số đo thực tế hoặc quy mô đội (&ge; 3 nhóm độc lập) chạm Ngưỡng đổi ý đã ghi trong ADR.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Distributed Monolith là gì và tránh nó bằng cách nào?" (Là tách tiến trình nhưng vẫn dùng chung một lược đồ CSDL; cách tránh là ép tách quyền sở hữu dữ liệu ngay từ khi còn ở trong Modular Monolith.)<br>
  <em>Lỗi hay gặp:</em> Nói chung chung "microservices dễ scale hơn nên cứ tách trước" mà không tính công suất đội, nhân xác suất sẵn sàng và ranh giới dữ liệu.</li>

  <li><strong>[2–3 năm kinh nghiệm] "Hãy trình bày cách di chuyển 8 triệu dòng dữ liệu đang được cập nhật liên tục sang kho mới không downtime. Điều gì hỏng nếu worker backfill chạy song song với người dùng thật?"</strong><br>
  <em>Câu trả lời mẫu:</em> Chạy đủ 5 pha: Ghi kép (giữ kho cũ làm nguồn chính duy nhất) &rarr; Backfill keyset có hãm tốc dưới <code>80%</code> trần IOPS, lưu checkpoint chống crash và bọc <strong>Version Guard</strong> (<code>WHERE excluded.version &gt; target.version</code>) để ảnh chụp cũ không ghi đè bản ghi mới từ dual-write &rarr; Đối soát 2 chiều (bắt gói dual-write rớt timeout, xoá mềm tombstone và dòng thừa) &rarr; Đọc bóng / Canary Read sau cờ SHA-256 kèm Circuit-Breaker tự động &rarr; Cắt nguồn sang kho mới có Pha 5A Ghi kép ngược tạm thời.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao sau khi chuyển nguồn ghi chính sang kho mới vẫn cần bật Ghi kép ngược (Reverse Dual-Write)?" (Để nếu gặp lỗi ẩn trên kho mới, ta chuyển ngược về kho cũ mà không mất các đơn phát sinh sau thời điểm cắt luồng.)<br>
  <em>Lỗi hay gặp:</em> Dùng <code>INSERT OR REPLACE</code> khi backfill (gây lỗi âm thầm Stale Backfill Clobber) hoặc quên hãm tốc IOPS (làm treo truy vấn của khách đang dùng).</li>

  <li><strong>[3+ năm / Senior] "Làm sao tránh thảm hoạ nợ cờ tính năng như Knight Capital 2012, và bạn điều phối buổi họp Design Review 45 phút thế nào để không lạc đề tranh cãi vụn vặt?"</strong><br>
  <em>Câu trả lời mẫu:</em> Phân loại cờ theo 4 vòng đời (Release, Migration, Experiment, Ops/Kill-Switch), bắt buộc khai báo <code>owner</code>, <code>salt</code> và <code>expiresAt</code> cho mọi cờ tạm, đặt Flag-Debt Linter trên CI chặn cờ quá hạn và cấm vĩnh viễn việc tái sử dụng tên cờ cũ, đồng thời đánh giá theo mặc định an toàn (Fail-Safe) + <code>Kill-Switch &gt; Allowlist</code>. Với Design Review, gửi tài liệu &le; 2.500 từ trước 24–48 giờ, xử lý góp ý nhỏ bất đồng bộ trên văn bản, dành trọn 45 phút họp cho 3–5 điểm đánh đổi/chốt chặn lớn nhất, rồi khoá kết luận vào ADR có Ngưỡng đổi ý bằng số.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao mỗi cờ vẫn nên giữ muối băm (<code>salt</code>) riêng trong hàm <code>SHA-256(flagKey:salt:userId)</code>?" (Trước hết, tuyệt đối không chỉ băm mỗi <code>userId</code> mà bỏ cả <code>flagKey</code> lẫn <code>salt</code> — làm vậy hai đợt rollout 25% sẽ trùng 100% cùng một nhóm khách. Hai cờ khác <code>flagKey</code> vốn đã giao nhau độc lập quanh 6,25%; muối <code>salt</code> riêng dùng để <strong>xáo lại nhóm người dùng khi chạy lại thí nghiệm</strong> hoặc tách rời hai cờ lỡ dùng chung key/hậu tố mà không cần đổi tên cờ.)<br>
  <em>Lỗi hay gặp:</em> Coi cờ tính năng là cấu hình sống mãi không cần xoá, hoặc mang slide trình chiếu vào buổi Design Review thay vì gửi tài liệu đọc trước.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tận mắt thấy cả 4 điểm mù:</strong> Chạy <code>node chay/sysd-12-5-lab/01-khung-bat-dau.mjs</code> và kiểm tra output in <code>0/4 cua PASS | ALL_PASS=false</code> với đúng lỗi SQLite (<code>no such column: bay_label</code>, <code>no such column: priority_tier</code>), <code>3</code> vi phạm ranh giới, <code>248.3%</code> IOPS, đơn <code>#37</code> bị ghi đè ngược và <code>182/500</code> cờ nhấp nháy.</li>
    <li><strong>Kiểm chứng lời giải tham khảo ở chế độ mặc định:</strong> Chạy <code>node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code> và soi từng dòng trong 4 khối <code>[PASS]</code> (Abort tại <code>#120</code> với <code>&gt;=3</code> lỗi, lỗi khoá 2 kết nối SQLite + chốt gỡ khoá theo owner/SHA, Strangler Fig <code>18/20 &rarr; 20/20</code>, Version Guard <code>stale_blocked=1</code> và Flag Linter <code>clean=0, dirty_caught=6</code>).</li>
    <li><strong>Chạy tải nặng 2&times; + Pha 5A Ghi kép ngược:</strong> Chạy <code>FG_TOTAL_ROWS=16000000 FG_DB_MAX_IOPS=2400 FG_LIVE_PEAK_IOPS=1100 FG_MIG_SEED=240 FG_BATCH_SIZE=30 FG_USERS_SIM=8000 FG_REVERSE_DUAL_WRITE=1 node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code> và xác nhận backfill tự hạ tốc xuống <code>246 dong/s (71.5% &lt;= 80%)</code> (ước lượng <code>9,7–18,1h</code>) qua <code>8</code> lô, đơn <code>#230</code> cập nhật lên <code>DONE v2</code> ở cả hai kho.</li>
    <li><strong>Chạy diễn tập sự cố:</strong> Chạy <code>FG_SIMULATE_NEW_READ_ERR=1 FG_INJECT_SHADOW_BUG=1 node chay/sysd-12-5-lab/02-loi-giai-tham-khao.mjs</code> và xác nhận Cửa 3 in <code>canaryBlocked=true</code> (0% rủi ro khách) còn Cửa 4 in <code>CB=true, client_errors=0 | HALTED_BY_CIRCUIT_BREAKER</code>.</li>
    <li><strong>Áp vào kho Mốc dự án 12 của bạn:</strong> Chép bộ kiểm 4 cửa vào <code>prototypes/12-chapter12-governance-audit.mjs</code> trong kho dự án cá nhân, trỏ Cửa 1 và Cửa 2 (vốn chấp nhận <code>ADR-&#92;d{3,4}</code> nên các tệp <code>ADR-001</code>–<code>ADR-013</code> qua sạch ngay) sang tệp <code>docs/12-design-doc-and-migration-plan.md</code> và thư mục <code>docs/12-adrs/</code> thật của bạn rồi gắn thẻ <code>milestone-12</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> in <code>0/4 PASS</code>, <code>02-loi-giai-tham-khao.mjs</code> in <code>4/4 cua PASS | ALL_PASS=true</code> ở trọn cả 3 chế độ (mặc định, tải nặng 2&times;, diễn tập sự cố), và kho Mốc dự án 12 của chính bạn qua đủ 4 cửa sẵn sàng vào <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Chương 13 (Dự án cuối khoá)</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Expand-Contract (Mở rộng rồi thu gọn)</span><span class="v">Kỹ thuật tiến hoá lược đồ 4 pha giữ nguyên cột cũ suốt lúc ghi kép và canary để rollback về v1 không bao giờ lỗi (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>).</span></div>
  <div class="kv"><span class="k">Reversibility Trigger (Ngưỡng đổi ý)</span><span class="v">Mốc con số cụ thể ghi trong Design Doc hoặc ADR nêu rõ khi nào đội sẽ mở lại và đảo ngược một quyết định kiến trúc (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>).</span></div>
  <div class="kv"><span class="k">WAL — Write-Ahead Logging (Nhật ký ghi trước)</span><span class="v">Chế độ nhật ký của SQLite/PostgreSQL ghi thay đổi vào tệp log riêng trước khi cập nhật tệp chính để luồng đọc song song không bị chặn khi có luồng ghi (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</span></div>
  <div class="kv"><span class="k">BEGIN IMMEDIATE (Chiếm quyền ghi ngay)</span><span class="v">Lệnh mở giao dịch SQLite giữ ngay quyền ghi duy nhất — giống giữ chìa khoá phòng ghi sổ chỉ đúng lúc ghi hàng khoá — để tiến trình deploy đua nhau bị từ chối lập tức thay vì đụng độ giữa chừng (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</span></div>
  <div class="kv"><span class="k">Architectural Fitness Function (Hàm kiểm định kiến trúc)</span><span class="v">Cổng CI tự động (như B01/B02/B03) chặn mọi PR phá ranh giới public API, quyền sở hữu bảng hoặc tạo vòng lặp giữa các module (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a>).</span></div>
  <div class="kv"><span class="k">Strangler Fig (Cây đa bóp nghẹt)</span><span class="v">Mẫu tách hệ thống từng phần bằng mặt tiền định tuyến, kiểm Shadow Parity 100%, chuyển dần qua Canary rồi tắt đường cũ (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a>).</span></div>
  <div class="kv"><span class="k">Shadow Parity (Đối chiếu bóng)</span><span class="v">Âm thầm gửi bản sao lưu lượng thật sang dịch vụ mới trong khi monolith vẫn trả lời khách, so kết quả 1-1 và chặn Canary tới khi độ lệch bằng 0 (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a>).</span></div>
  <div class="kv"><span class="k">Keyset Checkpoint (Điểm đánh dấu theo khoá)</span><span class="v">Lưu lại khoá chính của dòng vừa di chuyển xong (<code>last_id</code>) sau mỗi lô để worker backfill bị crash nối tiếp ngay bằng <code>WHERE id &gt; last_id</code> mà không phải quét lại từ đầu hay dùng <code>OFFSET</code> chậm (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</span></div>
  <div class="kv"><span class="k">Tombstone (Bản ghi bia mộ / xoá mềm)</span><span class="v">Đánh dấu dòng đã xoá bằng cột <code>deleted_at</code> — giống dán nhãn "đã huỷ" lên phiếu thay vì xé bỏ phiếu — để ghi kép và đối soát 2 chiều lan truyền thao tác xoá mà không bị backfill cũ làm sống lại dòng đã huỷ (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</span></div>
  <div class="kv"><span class="k">Stale Backfill Clobber (Backfill cũ ghi đè bản mới)</span><span class="v">Lỗi hỏng dữ liệu âm thầm khi ảnh chụp cũ của worker backfill ghi đè lên bản ghi mới hơn từ dual-write do thiếu kiểm tra phiên bản (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</span></div>
  <div class="kv"><span class="k">Version Guard (Chốt phiên bản)</span><span class="v">Điều kiện cập nhật có chốt (<code>WHERE excluded.version &gt; target.version</code>) đảm bảo chỉ bản ghi mới hơn chặt mới được ghi đè đích (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</span></div>
  <div class="kv"><span class="k">Reverse Dual-Write (Ghi kép ngược — Pha 5A)</span><span class="v">Ghi đồng bộ ngược từ kho mới vừa lên làm nguồn chính về kho cũ trong giai đoạn quan sát để rút lui khẩn cấp không mất dữ liệu (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</span></div>
  <div class="kv"><span class="k">Basis Points — bps (Điểm phần vạn)</span><span class="v">Đơn vị <code>1/100</code> của 1% (<code>10.000 bps = 100%</code>), giúp cờ tính năng băm người dùng vào số nguyên <code>0..9999</code> để mở rollout chuẩn tới <code>0,01%</code> không sai số dấu phẩy động (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</span></div>
  <div class="kv"><span class="k">Flag-Debt Linter (Bộ kiểm nợ cờ tính năng)</span><span class="v">Cổng kiểm CI ép khai báo người phụ trách, muối băm riêng, hạn sử dụng và cấm vĩnh viễn việc tái sử dụng tên cờ đã nghỉ hưu (xem <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Cửa 1 (Design Doc + Expand-Contract):</strong> Một bản Design Doc chuẩn review (&le; 2.500 từ, đủ Phi mục tiêu, phương án mốc + phương án loại kèm Ngưỡng đổi ý) đi cùng Expand-Contract và cổng Abort 5xx riêng canary (kết hợp cả sàn mẫu lẫn số lỗi tuyệt đối tối thiểu) bảo đảm nút rollback về <code>v1</code> chạy sạch 100%.</li>
  <li><strong>Cửa 2 (Sổ ADR + Khoá Deploy):</strong> Bộ kiểm ADR tự động (<code>ADR-&#92;d{3,4}</code>) bắt trùng mã (thứ Git bỏ lọt khi khác tên tệp) và liên kết <code>Supersedes</code> hỏng, còn giao dịch ngắn <code>BEGIN IMMEDIATE</code> chiếm nguyên tử hàng khoá <code>PRIMARY KEY</code> có lease (<code>owner</code>, <code>commit_sha</code>, <code>expires_at</code>) chặn tranh chấp deploy mà không treo khoá khi runner chết.</li>
  <li><strong>Cửa 3 (Modular Monolith + Strangler Fig):</strong> Với đội 4 người, phép nhân sẵn sàng nối tiếp (4 chặng đồng bộ trong 6 dịch vụ = 99,9%^4 = 99,6006%; 6 chặng = 99,40%) và thuế vận hành chỉ rõ nên giữ Modular Monolith bảo vệ bằng Fitness Function trên CI, chỉ tách chọn lọc luồng nóng qua Strangler Fig có cổng Shadow Parity.</li>
  <li><strong>Cửa 4 (Di chuyển sống 5 pha + Feature Flag):</strong> Di chuyển dữ liệu biến đổi không downtime đòi hỏi hãm tốc IOPS (&le; 80%), Version Guard, checkpoint chịu crash, đối soát 2 chiều, Circuit-Breaker tự động và cờ SHA-256 gắn Flag-Debt Linter.</li>
  <li><strong>Mốc dự án 12 nối thẳng sang Capstone 13:</strong> Khi bản Design Doc, sổ ADR đầy đủ và bộ kiểm 4 cửa của bạn đều xanh ở cả 3 chế độ, bạn đã sẵn sàng cho <a href="/courses/system-design/learn?lessonSlug=sysd-12-6-quiz">Kiểm tra Chương 12 (12.6)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-13-1-yeu-cau">Dự án cuối khoá LabFlow AI (Chương 13)</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chương 8: Release Engineering</span><span class="lc-sub">Tài liệu chính thức về build lặp lại được, chốt SHA, phát hành từng nấc và kỷ luật rollback an toàn.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chương 3: Embracing Risk</span><span class="lc-sub">Cách dùng SLO và ngân sách lỗi (vd 99,9% = 43,2 phút/tháng) để quyết định tốc độ phát hành và rủi ro migration.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Chuỗi bài kỹ thuật production về triển khai an toàn, timeout/backoff và thu nhỏ vùng ảnh hưởng sự cố.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mô hình C4 trực quan hoá kiến trúc phần mềm</span><span class="lc-sub">Tài liệu gốc về cách ghép sơ đồ Context/Container vào ngay bên cạnh Design Doc và sổ ADR của bạn.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking &amp; Advisory Locks</span><span class="lc-sub">Tham khảo chính thức về khoá bảng khi chạy migration DDL và khoá tư vấn đơn luồng cho worker backfill.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.6 — Chapter 12 quiz|||12.6 — Kiểm tra Chương 12",
      slug: "sysd-12-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 12 (Tài liệu thiết kế, review và tiến hoá kiến trúc): viết Design Doc ngắn gọn có ngân sách đọc, Non-Goals, phương án đã loại kèm ngưỡng đổi ý và triển khai Expand-Contract (cổng Abort 5xx riêng canary, khoá EXCLUDE USING gist); vận hành sổ ADR chỉ ghi thêm theo hàng rào Chesterton, cửa một/hai chiều và hai ca thật của cuongthai.com; đánh đổi Modular Monolith vs Microservices (thuế ops, sẵn sàng nối tiếp, độ trễ đuôi, Fitness Function và Strangler Fig 4 pha); thẩm định Design Review, di chuyển dữ liệu sống 5 pha (ngân sách IOPS, Version Guard, checkpoint, đối soát 2 chiều, Circuit-Breaker, Pha 5A) và Feature Flag SHA-256 tất định cùng cổng CI chặn nợ cờ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.6 · Chapter 12 Quiz</span>
<h2>Verify your Chapter 12 instincts: design docs, ADRs, modular monoliths, live migrations, and feature flags</h2>
<p class="lead">Eight production-scenario questions testing how engineering teams actually make, document, review, and evolve architectural decisions across Chapter 12 — writing concise design docs (Reading Budget, Non-Goals, honest Alternatives Rejected, Expand-Contract rollouts with canary-only 5xx abort gates), keeping append-only ADRs (Chesterton&apos;s Fence, Two-Way vs One-Way Doors, exclusive deploy locks pinning SHA), choosing Modular Monolith vs Microservices honestly (ops tax, serial availability, tail latency, CI Fitness Functions, 4-phase Strangler Fig), and executing zero-downtime 5-phase live migrations plus deterministic SHA-256 feature flags with CI Flag-Debt Linters. You have 15 minutes; choose by failure modes, trade-offs, and invariants rather than memorizing numbers.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 12 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1 Writing a Design Doc People Actually Read</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2 ADRs from the System Designer&apos;s Seat</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3 Modular Monolith vs Microservices, Honestly</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4 Design Reviews &amp; Large Migrations</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">12.5 Lab 12 &amp; Milestone 12</a>). Every explanation links back to the exact lesson to review before you start the Capstone in Chapter 13 (LabFlow AI for 50 Universities).</p></div>

<h3>Mental model: four engineering governance pillars across Chapter 12 (12.1 &rarr; 12.4)</h3>
<p>Follow how Chapter 12 turns risky rewrites and tribal memory into repeatable, reversible engineering decisions enforced by CI:</p>
<pre><code class="language-text">[Architectural Change Proposal: EduHive / FleetGrid / cuongthai.com]
      |
      +--&gt; (12.1 Design Doc &amp; Expand-Contract: Decide BEFORE writing code)
      |      Reading Budget &lt;= 2,500 words (~4-5.5 A4 pages, deep specs in Appendix)
      |      -&gt; Goals + Non-Goals + Honest Alternatives Rejected (+ Reversibility Trigger)
      |      -&gt; Expand nullable -&gt; Dual-Write + Canary-Only 5xx Abort (MIN_CANARY_SAMPLES)
      |      -&gt; Backfill + CREATE EXTENSION btree_gist + EXCLUDE USING gist (low-traffic, ACCESS EXCLUSIVE)
      |      -&gt; Contract separately: CHECK (... IS NOT NULL) NOT VALID -&gt; VALIDATE -&gt; SET NOT NULL (PG 12+) -&gt; DROP
      |
      +--&gt; (12.2 ADR &amp; Deploy Safety: Preserve WHY forever, never edit Accepted ADRs)
      |      Chesterton&apos;s Fence + Classification Matrix (skip cheap Two-Way Doors like ESLint)
      |      -&gt; Append-only lifecycle (Proposed -&gt; Accepted -&gt; Superseded by ADR-XXXX, 2-way link)
      |      -&gt; CI validator blocks duplicate IDs across filenames (0006-a.md vs 0006-b.md)
      |      -&gt; Single deploy script + Exclusive lock (lease + owner/SHA guard) + Pinned commit SHA
      |
      +--&gt; (12.3 Modular Monolith vs Microservices &amp; Strangler Fig: Split only on proof)
      |      Serial math (every request crosses all k hops, independent failures):
      |      99.9%^4 = 99.6006% (~4x downtime) | 99.9%^8 = 99.2028% (~8x) + p99 amplification
      |      -&gt; Avoid Distributed Monolith (split processes + shared DB tables/FKs)
      |      -&gt; Enforce dedicated DB schemas/roles + CI Fitness Function (B01 API, B02 SQL, B03 Cycles)
      |      -&gt; Selective extraction via Strangler Fig: Facade -&gt; Async Shadow Parity (0% user risk) -&gt; Canary + Kill-Switch -&gt; Cutover
      |
      +--&gt; (12.4 Design Review, 5-Phase Live Migration &amp; Feature Flags: Move live data safely)
             Design Review: send doc 24-48h early, 45-min trade-off meeting, label Blocker/Follow-up/Nit
             -&gt; Phase 0 (all writers + DB version) -&gt; Dual-Write (1 Primary) -&gt; Keyset Backfill (&lt;= 80% IOPS, checkpoints, Version Guard)
             -&gt; Continuous 2-way Reconciliation (0 drift + tombstones) -&gt; Shadow/Canary Read + Circuit-Breaker -&gt; Phase 5 (+ 5A reverse)
             -&gt; Salted SHA-256(flagKey:salt:userId) % 10000 | Kill-Switch &gt; Allowlist &gt; % | Fail-Safe | CI Flag-Debt Linter (F01-F06)</code></pre>

<h4>Quick-distinction table: commonly confused Chapter 12 gates &amp; rules</h4>
<table>
  <thead>
    <tr><th>Gate / Lesson</th><th>Tempting shortcut (breaks production)</th><th>Chapter 12 standard rule</th></tr>
  </thead>
  <tbody>
    <tr><td>Gate 1 · Abort metric (12.1)</td><td>Global 5xx across <code>v1 + v2</code> (5% bug on 10% canary = 0.50% global &rarr; missed) or aborting on 1/2 errors</td><td><strong>Canary-only 5xx</strong> guarded by <code>MIN_CANARY_SAMPLES</code> floor so real bugs trip fast without tiny-sample false alarms</td></tr>
    <tr><td>Gate 1 · PostgreSQL locks (12.1)</td><td>Assuming <code>NOT VALID</code> applies to <code>SET NOT NULL</code> or <code>EXCLUDE USING gist</code>, or omitting <code>btree_gist</code></td><td><code>CHECK (... IS NOT NULL) NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL</code> (PG 12+ skips full scan) <code>&rarr; DROP CONSTRAINT &rarr; DROP COLUMN</code>; <code>EXCLUDE USING gist</code> needs <code>CREATE EXTENSION btree_gist</code> (for <code>room_id WITH =</code>), has no <code>NOT VALID</code>/<code>CONCURRENTLY</code>, and runs in low-traffic window</td></tr>
    <tr><td>Gate 2 · Doors &amp; Deploy lock (12.2)</td><td>Writing ADRs for ESLint tweaks, editing Accepted ADRs in place, or using GitHub Actions <code>concurrency:</code> alone</td><td>Score via Two-Way vs One-Way Door matrix (<code>&gt;= 9/15</code>), keep ADRs append-only (2-way <code>Supersedes</code> + CI duplicate-ID check), and enforce exclusive deploy lock + pinned commit SHA</td></tr>
    <tr><td>Gate 3 · Shadow vs Canary (12.3)</td><td>Running Shadow Parity synchronously or with live emails on, or cutting over after Kill-Switch without reconciling</td><td>Shadow = <strong>async</strong> (short timeout + catch, side-effects OFF, 0% user risk); Canary = consistent-key live slice + Kill-Switch + <code>event_id</code> reconciliation before Phase 4</td></tr>
    <tr><td>Gate 4 · Live backfill (12.4)</td><td>Uncapped <code>OFFSET/LIMIT</code> without checkpoints, naive <code>INSERT OR REPLACE</code> (clobbers <code>v2 &rarr; v1</code>), or 1-way checks</td><td>Keyset backfill <code>&lt;= 80%</code> IOPS + advisory lock + checkpoints + Version Guard (<code>WHERE EXCLUDED.version &gt; target.version</code>) + tombstones + continuous 2-way reconciliation</td></tr>
    <tr><td>Gate 4 · Feature flags (12.4)</td><td><code>Math.random()</code> (flicker), unsalted <code>SHA-256(userId)</code> (cohort collision), Allowlist &gt; Kill-Switch, or reusing retired keys</td><td>Server-side <code>SHA-256(flagKey:salt:userId) % 10000</code> (0 drops, ~6.25% two-flag overlap), <code>Kill-Switch &gt; Allowlist &gt; %</code>, Fail-Safe Defaults, CI Flag-Debt Linter (<code>F01–F06</code>)</td></tr>
  </tbody>
</table>

<h4>Live verification snapshot (re-running real numbers from 12.1, 12.3 &amp; 12.4)</h4>
<p>Before starting the quiz, inspect this real local verification run (pure Node <code>node:sqlite</code> + <code>node:crypto</code>) proving the exact canary dilution math, serial availability compounding, SQLite Version Guard clobber defense, and salted SHA-256 flag cohort independence:</p>
<pre><code class="language-bash">node chay/sysd-12-6-quiz/demo-doi-chieu-4-cua.mjs</code></pre>
<div class="out">=== DEMO CHAY THAT BAI 12.6: KIEM CHUNG NHANH 4 QUY TAC DE NHAM CHUONG 12 ===

[12.1] Canary-only 5xx vs Global 5xx (10% canary, 5% loi v2, nguong Abort &gt; 1.0%):
  Global 5xx      = 5/1000 = 0.50% &lt;= 1.0% -&gt; BO LOT LOI
  Canary-only 5xx = 5/100 = 5.00% &gt; 1.0% (mau=100 &gt;= 12) -&gt; KICH HOAT ABORT

[12.3] Do san sang noi tiep (moi request qua du k dich vu 99.9%, loi doc lap):
  k=1 chang: 99.9%^1 = 99.9000% | Downtime = 43.20 phut/thang (1.0x)
  k=2 chang: 99.9%^2 = 99.8001% | Downtime = 86.36 phut/thang (2.0x)
  k=4 chang: 99.9%^4 = 99.6006% | Downtime = 172.54 phut/thang (4.0x)
  k=8 chang: 99.9%^8 = 99.2028% | Downtime = 344.39 phut/thang (8.0x)

[12.4] Version Guard chay that tren node:sqlite (backfill cu v1 den sau dual-write v2):
  Naive INSERT OR REPLACE -&gt; #42: status=BORROWED, version=1, origin=stale_backfill (CLOBBER!)
  Version Guard (WHERE)   -&gt; #42: status=RETURNED, version=2, origin=dual_write (stale_blocked=1)

[12.4] Feature Flag SHA-256 chay that tren 10,000 user (2 co 25%):
  Unsalted SHA-256(userId)               -&gt; giao 2 co = 24.70% (trung tron nhom 25%)
  Salted SHA-256(flagKey:salt:userId)    -&gt; giao 2 co = 6.13% (doc lap ~6.25%) | roi 10%-&gt;25%: 0, 25%-&gt;50%: 0

KET QUA KIEM CHUNG 4 CUA: PASS</div>

<p><strong>Everyday analogy — renovating a busy restaurant kitchen and river bridge without closing service:</strong></p>
<ul>
  <li><strong>12.1 Design Doc &amp; Expand-Contract:</strong> Before tearing down a kitchen wall during dinner rush, draw a concise 5-page renovation plan that states what you will <em>not</em> touch (Non-Goals), why you rejected renting a second building (Alternatives Rejected), and how to add the new stove beside the old one before ever disconnecting gas to the old stove (Expand-Contract).</li>
  <li><strong>12.2 ADRs (Chesterton&apos;s Fence):</strong> After renovation finishes, the blueprint goes into a drawer, but you bolt a permanent bronze plaque onto the load-bearing pillar explaining <em>why</em> that beam cannot be removed and what structural change is required first (Reversibility Trigger) — never scratch out old plaques; bolt a new one beside it noting which plaque it supersedes.</li>
  <li><strong>12.3 Modular Monolith &amp; Strangler Fig:</strong> Running four cooks inside one clean, zoned kitchen with strict pantry boundaries beats renting eight separate storefronts connected by delivery motorbikes. When one hot dish truly outgrows the stove, build a parallel steel bridge lane behind one toll booth (Routing Facade), test traffic silently on the side (Async Shadow Parity), and shift drivers gradually with a gate arm ready to drop (Kill-Switch).</li>
  <li><strong>12.4 Design Review, 5-Phase Migration &amp; Feature Flags:</strong> Have senior structural engineers inspect the plan before pouring concrete (Design Review), move live cargo across to the new warehouse in throttled trucks without letting older trips overwrite newer inventory slips (Version Guard + Two-Way Reconciliation), and wire every new lane to a server-side breaker panel (Deterministic Feature Flags) that trips safely OFF and never reuses retired breaker labels.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">12.1</span><div class="lz-nbody"><div class="lz-ntitle">Design Docs &amp; Expand-Contract &rarr; Reading Budget, Non-Goals &amp; Safe Rollback</div><div class="lz-nsub">Keep body <code>&lt;= 2,500</code> words (~4–5.5 A4 pages for ~25 min review; deep DDL/JSON in Appendix), lock measurable Goals and Non-Goals, include the upgraded current-system baseline + strengths of rejected options + Reversibility Trigger, and split schema changes across Expand &rarr; Dual-Write + canary-only 5xx abort (<code>MIN_CANARY_SAMPLES</code>) &rarr; Backfill + <code>CREATE EXTENSION btree_gist</code> + low-traffic <code>EXCLUDE USING gist</code> (<code>ACCESS EXCLUSIVE</code>) &rarr; separate Contract release (<code>CHECK ... IS NOT NULL NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL &rarr; DROP</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">12.2</span><div class="lz-nbody"><div class="lz-ntitle">ADRs &amp; Deploy Safety &rarr; Chesterton&apos;s Fence, Append-Only Ledger &amp; Pinned SHA</div><div class="lz-nsub">Classify Two-Way vs One-Way Doors (<code>&gt;= 9/15</code> threshold blocks ESLint ADR spam), extend Nygard&apos;s template with <code>Alternatives Considered</code> and <code>Reversibility Trigger</code>, keep Accepted ADRs append-only with 2-way <code>Supersedes</code> links and CI duplicate-ID validation (<code>0006-a.md</code> vs <code>0006-b.md</code>), map C4 Levels 1–2 and arc42 Section 9, and protect deploys with an exclusive lock + pinned commit SHA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">12.3</span><div class="lz-nbody"><div class="lz-ntitle">Monolith vs Microservices &rarr; Serial Availability Math, Fitness Function &amp; Strangler Fig</div><div class="lz-nsub">Respect serial availability compounding when every request crosses all hops with independent failures (<code>99.9%^4 = 99.6006%</code> / ~4&times; downtime; <code>99.9%^8 = 99.2028%</code> / ~8&times; downtime), p99 tail-latency amplification, small-team ops tax, and Conway&apos;s Law (stay Modular Monolith until <code>&gt;= 3</code> independent squads or a measured bottleneck). Enforce isolated PostgreSQL schemas/roles + CI Fitness Function (<code>B01/B02/B03</code>), and extract hot paths via 4-phase Strangler Fig with async Shadow Parity (side-effects off) + Kill-Switch + <code>event_id</code> reconciliation.</div></div></div>
  <div class="lz-node"><span class="lz-badge">12.4</span><div class="lz-nbody"><div class="lz-ntitle">Review, 5-Phase Migration &amp; Feature Flags &rarr; Version Guard, IOPS Cap &amp; Flag Debt</div><div class="lz-nsub">Run 45-min non-defensive Design Reviews across 6 reviewer question groups; move mutable tables via Phase 0 DB-level <code>version</code> &rarr; Dual-Write (1 Primary) &rarr; keyset backfill <code>&lt;= 80%</code> IOPS (advisory lock + checkpoints + <code>WHERE EXCLUDED.version &gt; target.version</code> + tombstones) &rarr; continuous 2-way reconciliation &rarr; Shadow/Canary Read + Circuit-Breaker &rarr; Phase 5 (+ 5A reverse dual-write). Evaluate flags server-side via salted <code>SHA-256</code> basis points (<code>Kill-Switch &gt; Allowlist &gt; %</code>, Fail-Safe) + CI Flag-Debt Linter (<code>F01–F06</code>).</div></div></div>
</div>

<h3>How companies do it &amp; real-world connection (<code>cuongthai.com</code> / LabFlow / FleetGrid)</h3>
<div class="note-ct">
  <p><strong>Real 6 GB VPS operational lessons from <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose):</strong> Each incident stays strictly separated by its true root cause and single lesson:</p>
  <ul>
    <li><strong>Home Docker builds (<code>ADR-0001</code>):</strong> parallel Docker builds on the 6 GB VPS triggered OS OOM kills (<code>exit 137</code>) and bloated build cache to <code>7.6 GB</code> on PostgreSQL&apos;s disk &rarr; <em>Lesson:</em> build on a separate machine, push to registry, and let the VPS only pull and swap containers.</li>
    <li><strong>Separate disk-full failure (18/08/2026):</strong> a deploy aborted with <code>no space left on device</code> (VPS disk dropped to <code>1.8 GB</code> during a Next.js build) &rarr; <em>Lesson:</em> enforce a weekly GitHub Actions disk-cleanup cron.</li>
    <li><strong>Competing push-to-deploy runs (<code>ADR-0002</code> — 03/07/2026 &amp; 06/07/2026):</strong> two deploy-on-push workflows raced, causing feed HTTP <code>500</code> schema drift (<strong>03/07/2026</strong>) and <code>Exited (137)</code> + orphan containers (<strong>06/07/2026</strong>) &rarr; <em>Lesson:</em> drop push-to-deploy; run one manual deploy script in a fixed sequence.</li>
    <li><strong>Missing route on stale/partial build (02/07/2026):</strong> production ran an older/incomplete build without <code>/api/v1/gifs</code> (<code>404</code>) &rarr; <em>Lesson:</em> run a post-deploy smoke-test on core <code>GET</code> routes so any <code>404</code> marks the deploy failed.</li>
    <li><strong>Wrong Dockerfile base image (18/08/2026):</strong> Alpine/musl backend image shipped with a glibc Prisma engine; build/push/swap looked green, then backend crash-looped and API returned <code>502</code> for ~7 min &rarr; <em>Lesson:</em> &quot;green build &ne; runnable image&quot; — add a pre-push image runtime check.</li>
    <li><strong>Pushing mutable <code>HEAD</code> instead of the deployed commit:</strong> a script that pushes <code>HEAD</code> at push time also sends commits that were never deployed &rarr; <em>Lesson:</em> pin the exact commit SHA at deploy start and push only that SHA.</li>
    <li><strong>Desktop app release race (19–20/08/2026):</strong> concurrent release sessions caused 11 version bumps in 4.5 h (some bumped yet never published; one version built twice over the same release), proving GitHub Actions <code>concurrency:</code> only queues jobs rather than checking business invariants &rarr; <em>Lesson:</em> enforce a single release lock checking &quot;no active build + version never published&quot; plus a workflow overwrite gate.</li>
    <li><strong>Side-effect leak (a common mistake) &amp; Fail-Safe Defaults:</strong> dev/test runs with live storage keys and sends real emails &rarr; <em>Lesson:</em> auto-enable storage/email sandboxes outside production (suppress external side-effects in Shadow/Backfill), and keep background AI jobs <strong>OFF by default</strong> with daily soft/hard spend caps (real-world Ops Kill-Switch / Fail-Safe Default).</li>
  </ul>
  <p><strong>LabFlow &amp; FleetGrid context:</strong> <strong>LabFlow</strong> is your own capstone in Chapter 13, for 50 universities, while <strong>FleetGrid</strong> in <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lab 12</a> is a simulated 4-gate governance harness where <code>4/4</code> gates PASS (<code>ALL_PASS=true</code>) are local demo audit results rather than live production metrics. Packaging your own Design Doc, <code>ADR-013</code>, migration plan, and CI checks in <code>milestone-12</code> feeds directly into Chapter 13 Capstone Defense.</p>
  <p><strong>Industry milestones (what happened &rarr; Chapter 12 lesson):</strong></p>
  <ul>
    <li><strong>Foundations — Conway (1968), Fowler (2004 / 2015), Nygard (2011):</strong> Conway&apos;s Law explains why system boundaries mirror team structure; Fowler popularized MonolithFirst and Strangler Fig (12.3); Nygard shaped the concise ADR template (12.2).</li>
    <li><strong>Knight Capital Americas LLC (01/08/2012, SEC Release No. 34-70694, <code>https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf</code>):</strong> A manual rollout missed 1 of 8 trading servers and reused a retired flag that revived dead trading code, losing over $460M in 45 minutes ($12M SEC penalty) &rarr; <em>Chapter 12 lesson:</em> automate pinned deploys (12.2) and ban reusing retired feature-flag keys in CI (12.4).</li>
    <li><strong>Slack (04/01/2021 &amp; 22/02/2022):</strong> A 2021 network transit bottleneck made CPU look artificially low so autoscaling shrank capacity during an outage, and a 2022 25% config rollout flushed caches and flooded the database until engineers paused rollout and throttled reconnects &rarr; <em>Chapter 12 lesson:</em> design failure-mode abort gates and progressive canary rollouts with instant pause/kill-switches (12.1, 12.4).</li>
    <li><strong>Discord (2017 &amp; 2023):</strong> Migrated live message storage incrementally from MongoDB &rarr; Cassandra &rarr; ScyllaDB without halting users &rarr; <em>Chapter 12 lesson:</em> large storage moves need phased dual-write, throttled backfill, and reconciliation rather than Big Bang rewrites (12.4).</li>
    <li><strong>Segment (2018) &amp; Amazon Prime Video (2023):</strong> Moved specific distributed workloads back toward monolithic processes when network and operational overhead outweighed benefits (qualitative) &rarr; <em>Chapter 12 lesson:</em> stay Modular Monolith until a bottleneck is measured, not assumed (12.3).</li>
  </ul>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>12.1 Concise Design Docs &amp; Expand-Contract:</strong> I can enforce a <code>&lt;= 2,500</code>-word Reading Budget (moving deep specs to an Appendix), write measurable Goals and explicit Non-Goals, include the upgraded current-system baseline + strengths of rejected options + Reversibility Trigger, and execute 4-phase Expand-Contract using canary-only 5xx abort (<code>MIN_CANARY_SAMPLES</code>), <code>CREATE EXTENSION btree_gist</code> + low-traffic <code>EXCLUDE USING gist</code> (<code>ACCESS EXCLUSIVE</code>), and a separate Contract release (<code>CHECK ... IS NOT NULL NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL &rarr; DROP CONSTRAINT &rarr; DROP COLUMN</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Lesson 12.1</a>).</li>
  <li><strong>12.2 ADRs, Chesterton&apos;s Fence &amp; Deploy Safety:</strong> I can distinguish Two-Way vs One-Way Doors (<code>&gt;= 9/15</code> matrix to prevent ESLint ADR spam), maintain append-only ADRs with 2-way <code>Supersedes</code> links and CI duplicate-ID validation, connect ADRs to C4 Levels 1–2 and arc42 Section 9 (deeper coverage in the upcoming Software Architecture course), and protect deploys with an exclusive lock + pinned commit SHA (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Lesson 12.2</a>).</li>
  <li><strong>12.3 Modular Monolith, Microservices &amp; Strangler Fig:</strong> I can calculate serial availability decay when every request traverses all hops with independent failures (<code>99.9%^4 = 99.6006%</code>, <code>99.9%^8 = 99.2028%</code>), explain p99 tail-latency amplification and Distributed Monolith traps, lock module boundaries via PostgreSQL schemas/roles + CI Fitness Function (<code>B01/B02/B03</code>), and extract a measured hot path via 4-phase Strangler Fig (Routing Facade &rarr; async Shadow Parity with side-effects off &rarr; Canary + Kill-Switch &rarr; <code>event_id</code> reconciliation &rarr; Cutover) (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Lesson 12.3</a>).</li>
  <li><strong>12.4 Design Reviews &amp; 5-Phase Live Migrations:</strong> I can prepare for all 6 reviewer question groups in a 45-minute trade-off review, throttle keyset backfill under <code>&lt;= 80%</code> IOPS (factoring write amplification), guard live updates with Phase 0 DB-level <code>version</code> + <code>WHERE EXCLUDED.version &gt; target.version</code> + checkpoints + advisory lock, clear ghost rows via tombstones + continuous 2-way reconciliation, and protect cutover with Shadow/Canary Read + Circuit-Breaker + Phase 5A reverse dual-write (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</li>
  <li><strong>12.4 Deterministic Feature Flags &amp; Flag-Debt Linter:</strong> I can compute salted <code>SHA-256(flagKey:salt:userId) % 10000</code> on the server for monotonic expansion (<code>0</code> drops <code>10% &rarr; 25% &rarr; 50%</code>) and independent cohorts (~<code>6.25%</code> two-flag overlap), enforce <code>Kill-Switch &gt; Allowlist &gt; %</code> with Fail-Safe Defaults, and block expired or reused retired keys in CI (<code>F01–F06</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>).</li>
  <li><strong>12.5 4-Gate Governance &amp; Milestone 12:</strong> I can combine all four gates (Design Doc + Expand-Contract, ADR ledger + deploy lock, Modular Monolith Fitness Function + Strangler Fig, 5-phase migration + Feature Flag Linter) into a cohesive CI governance package ready for Chapter 13 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lesson 12.5</a>).</li>
</ul>

<h3>Quick jargon decoder (1-line refreshers)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Reading Budget &amp; Non-Goals (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>)</span><span class="v">Cap design doc body at <code>&lt;= 2,500</code> words (~25 min review) and state explicitly what is out of scope to block silent scope creep.</span></div>
  <div class="kv"><span class="k">Expand-Contract, <code>btree_gist</code> &amp; <code>EXCLUDE USING gist</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>)</span><span class="v">Add nullable columns + dual-write first; install <code>CREATE EXTENSION btree_gist</code> (for <code>room_id WITH =</code>) and run <code>EXCLUDE USING gist</code> in low traffic (<code>ACCESS EXCLUSIVE</code>); in Contract use <code>CHECK ... IS NOT NULL NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL</code> (PG 12+ skips scan) <code>&rarr; DROP</code>.</span></div>
  <div class="kv"><span class="k">Chesterton&apos;s Fence &amp; Two-Way Door (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>)</span><span class="v">Never remove a safeguard before reading why it was built (ADR Context/Trigger), and reserve ADRs for hard-to-reverse One-Way Doors rather than trivial tweaks.</span></div>
  <div class="kv"><span class="k">Append-Only ADR, C4 &amp; arc42 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>)</span><span class="v">Never edit an Accepted ADR in place — supersede it with a 2-way link; pair ADRs with C4 Levels 1–2 diagrams and arc42 Section 9.</span></div>
  <div class="kv"><span class="k">Distributed Monolith &amp; Conway&apos;s Law (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>)</span><span class="v">Splitting services while sharing one database combines network failure with coupled deploys; system boundaries naturally mirror team communication structures.</span></div>
  <div class="kv"><span class="k">Architectural Fitness Function (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>)</span><span class="v">Automated CI test blocking boundary drift — e.g., <code>B01</code> public API imports, <code>B02</code> no cross-module table SQL, <code>B03</code> no circular dependencies.</span></div>
  <div class="kv"><span class="k">Strangler Fig &amp; Async Shadow Parity (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>)</span><span class="v">Route traffic through a facade and mirror requests asynchronously (short timeout + catch, side-effects disabled) to verify 100% parity at 0% user risk before Canary.</span></div>
  <div class="kv"><span class="k">Version Guard &amp; Stale Backfill Clobber (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>)</span><span class="v">Enforce DB-level monotonic <code>version</code> (Phase 0) and <code>ON CONFLICT ... WHERE EXCLUDED.version &gt; target.version</code> so slow backfill rows never overwrite newer live dual-writes.</span></div>
  <div class="kv"><span class="k">2-Way Reconciliation &amp; Phase 5A (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>)</span><span class="v">Compare both Legacy &rarr; New and New &rarr; Legacy (catching missed hard deletes via tombstones) until drift hits 0, and run Phase 5A reverse dual-write if instant post-cutover rollback is required.</span></div>
  <div class="kv"><span class="k">Salted Basis Points &amp; Flag-Debt Linter (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>)</span><span class="v">Hash <code>SHA-256(flagKey:salt:userId) % 10000</code> server-side for monotonic, independent rollouts, and enforce owner, TTL, and permanent retired-key bans in CI (<code>F01–F06</code>).</span></div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Five Chapter 12 reflexes that break production or derail reviews:</strong></p>
  <ul>
    <li><strong>Design Docs &amp; Expand-Contract (12.1):</strong> Writing an 18-page essay after 80% of the code is done, dropping <code>slot_label</code> in the same release as <code>v2</code> (killing <code>v1</code> rollback with PostgreSQL <code>column &quot;slot_label&quot; does not exist</code>), measuring global 5xx instead of canary-only 5xx (missing a 5% bug diluted to 0.5% in 10% traffic), forgetting <code>CREATE EXTENSION btree_gist</code>, or assuming <code>EXCLUDE USING gist</code> supports <code>NOT VALID</code>/<code>CONCURRENTLY</code> (remember: <code>NOT VALID</code> applies to <code>CHECK (... IS NOT NULL)</code> in Contract, not to <code>SET NOT NULL</code> or <code>EXCLUDE</code>).</li>
    <li><strong>ADRs &amp; Deploy Safety (12.2):</strong> Editing an Accepted ADR in place (erasing why a fence existed), spamming ADRs for tiny ESLint tweaks, assuming Git conflicts catch duplicate ADR IDs across different filenames (<code>0006-a.md</code> vs <code>0006-b.md</code>), or trusting GitHub Actions <code>concurrency:</code> alone instead of an exclusive deploy lock + pinned commit SHA.</li>
    <li><strong>Monolith vs Microservices &amp; Strangler Fig (12.3):</strong> Splitting a 4-person app into 8 synchronous services over one shared <code>public</code> schema (Distributed Monolith + <code>99.9%^8</code> collapse on 8 independent serial hops), running Shadow Parity synchronously or with live emails enabled, or cutting straight to Phase 4 after a Kill-Switch fallback without reconciling split writes via <code>event_id</code>.</li>
    <li><strong>5-Phase Live Migrations (12.4):</strong> Running uncapped <code>INSERT ... SELECT</code> or <code>OFFSET/LIMIT</code> backfill without checkpoints/advisory locks, using unconditional <code>INSERT OR REPLACE</code> (clobbering live <code>v2</code> rows back to <code>v1</code>), doing only one-way reconciliation (leaving ghost rows from hard deletes), or disabling Phase 5A reverse dual-write while still promising instant rollback.</li>
    <li><strong>Feature Flags &amp; CI Governance (12.4 / 12.5):</strong> Using <code>Math.random()</code> (flicker) or unsalted <code>SHA-256(userId)</code> (cohort collision), letting Allowlist override Kill-Switch or browsers pass <code>?flag=1</code>, defaulting fail-open on corrupt config, or reusing a retired flag name (Knight Capital 01/08/2012) because no CI Flag-Debt Linter blocks it.</li>
  </ul>
</div>

<h3>Chapter 12 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">12.1 · Design Doc</span><span class="lz-t">Reading Budget &amp; Expand-Contract</span><span class="lz-d">Keep body <code>&lt;= 2,500</code> words, lock Non-Goals and honest Alternatives Rejected (+ Reversibility Trigger), and deploy via Expand-Contract with canary-only 5xx abort.</span></div>
  <div class="lz-step"><span class="lz-k">12.2 · ADR</span><span class="lz-t">Chesterton&apos;s Fence &amp; Deploy Lock</span><span class="lz-d">Preserve the &quot;why&quot; in append-only ADRs (2-way <code>Supersedes</code> + CI duplicate-ID check), connect to C4/arc42, and protect deploys with exclusive locks + pinned SHA.</span></div>
  <div class="lz-step"><span class="lz-k">12.3 · Boundaries</span><span class="lz-t">Modular Monolith &amp; Strangler Fig</span><span class="lz-d">Prove ops tax, serial availability, and p99 math; enforce DB schemas + CI Fitness Function; extract hot paths safely via async Shadow Parity + Canary + Kill-Switch.</span></div>
  <div class="lz-step"><span class="lz-k">12.4 · Migrate &amp; Flags</span><span class="lz-t">Review, 5-Phase Move &amp; SHA-256 Flags</span><span class="lz-d">Pass 6 reviewer question groups; move live tables with <code>&lt;= 80%</code> IOPS, Version Guard, checkpoints, and 2-way reconciliation; govern rollouts with salted SHA-256 flags + Flag-Debt Linter.</span></div>
  <div class="lz-step"><span class="lz-k">12.5 &rarr; Ch. 13</span><span class="lz-t">Lab 12, Milestone 12 &amp; Capstone</span><span class="lz-d">Verify FleetGrid&apos;s 4 gates, tag <code>milestone-12</code> (<code>ADR-013</code>), complete this 8-question quiz, then move into Chapter 13 to architect and defend LabFlow AI for 50 universities.</span></div>
</div>

<h3>What an interviewer will ask (Chapter 12 synthesis)</h3>
<div class="callout warn">
  <p>After finishing the 8 multiple-choice questions, practice answering these three open-ended synthesis prompts out loud (3–5 minutes each) — interviewers use them to separate engineers who merely draw boxes from engineers who can ship and evolve live production systems:</p>
  <ol>
    <li><strong>&quot;Your team needs to redesign a busy 10M-row booking/loan table and move it to a new schema/database with zero downtime. How do you write the Design Doc, run the Design Review, and guarantee safe rollback at 2 a.m.?&quot;</strong>
      <br><em>Strong structure:</em> (1) Keep the Design Doc <code>&lt;= 2,500</code> words (~25 min read, deep SQL/JSON in Appendix) with measurable Goals, explicit Non-Goals, Failure Modes, and honest Alternatives Rejected including the upgraded current-system baseline and Reversibility Trigger; send it 24–48 h before a 45-min review focused on 3–5 trade-offs and Blocker/Follow-up labels; (2) use Expand-Contract (install <code>CREATE EXTENSION btree_gist</code> and schedule <code>EXCLUDE USING gist</code> in a low-traffic window due to <code>ACCESS EXCLUSIVE</code>; gate canary on canary-only 5xx above <code>MIN_CANARY_SAMPLES</code>; defer Contract to a separate release using <code>CHECK ... IS NOT NULL NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL</code> [PG 12+ skips full scan] <code>&rarr; DROP CONSTRAINT &rarr; DROP COLUMN</code>); (3) for cross-store live data, run Phase 0 DB-level <code>version</code> &rarr; Dual-Write (Legacy = single Primary) &rarr; throttled keyset backfill (<code>&lt;= 80%</code> IOPS with write amplification, advisory lock, checkpoints, <code>WHERE EXCLUDED.version &gt; target.version</code>, tombstones) &rarr; continuous 2-way reconciliation to 0 drift &rarr; Shadow/Canary Read + Circuit-Breaker &rarr; Phase 5A reverse dual-write through the rollback window.</li>
    <li><strong>&quot;A 4-engineer startup asks whether to split their monolith into 6–8 microservices right now so they can scale later. How do you decide with numbers, enforce boundaries today, and record the decision so no one undoes it blindly next year?&quot;</strong>
      <br><em>Strong structure:</em> (1) Quantify why premature splitting hurts a 4-person team: ops tax consumes engineering capacity, when every request crosses all hops in series with independent failures availability compounds down (<code>99.9%^4 = 99.6006%</code> / ~4&times; downtime; <code>99.9%^8 = 99.2028%</code> / ~8&times; downtime) and p99 tail latency spikes, and sharing one DB creates a Distributed Monolith; (2) stay Modular Monolith under Conway&apos;s Law (revisit only at <code>&gt;= 3</code> independent squads or a measured scaling/isolation bottleneck), lock boundaries via separate PostgreSQL schemas/roles (<code>REVOKE ALL ON SCHEMA public</code>, no cross-schema FKs) + a CI Fitness Function (<code>B01</code> public API, <code>B02</code> no cross-table SQL, <code>B03</code> no cycles), and extract a truly hot path selectively via 4-phase Strangler Fig (Routing Facade &rarr; async Shadow Parity with side-effects off &rarr; Canary + Kill-Switch &rarr; <code>event_id</code> reconciliation &rarr; Cutover); (3) capture the decision in an append-only ADR with <code>Alternatives Considered</code> and a numeric <code>Reversibility Trigger</code> (Chesterton&apos;s Fence), enforced by a CI ADR validator checking 2-way <code>Supersedes</code> links and duplicate IDs.</li>
    <li><strong>&quot;How do you design a feature-flag system and deployment pipeline that prevents both Knight Capital-style dead-code resurrection (2012) and competing-deploy outages like <code>cuongthai.com</code>&apos;s early push-to-deploy races?&quot;</strong>
      <br><em>Strong structure:</em> (1) Evaluate feature flags strictly server-side using salted <code>SHA-256(flagKey + &quot;:&quot; + salt + &quot;:&quot; + userId) % 10000</code> so rollouts expand monotonically (<code>0</code> drops from <code>10% &rarr; 25% &rarr; 50%</code>) and separate experiments stay independent (~<code>6.25%</code> overlap for two 25% flags); (2) enforce strict precedence (<code>Kill-Switch &gt; Allowlist &gt; Percentage</code>) and Fail-Safe Defaults when config is missing or corrupt (mirroring <code>cuongthai.com</code> keeping background AI jobs OFF by default); (3) run a CI Flag-Debt Linter (<code>F01–F06</code>) requiring owner, type, expiry TTL, dead-code removal, and a permanent retired-key registry banning key reuse (Knight Capital SEC Release No. 34-70694); (4) pair flags with a single deploy script pinning the exact commit SHA, an exclusive deploy lock with lease + owner/SHA release guard (never relying solely on GitHub Actions <code>concurrency:</code>), and post-deploy smoke-tests.</li>
  </ol>
</div>

<h3>Missed a question? Jump straight to the lesson</h3>
<table>
  <thead>
    <tr><th>Quiz questions</th><th>Topic tested</th><th>Review lesson</th></tr>
  </thead>
  <tbody>
    <tr><td>Q1 &amp; Q2</td><td>Design Doc Reading Budget (<code>&lt;= 2,500</code> words), Non-Goals, honest Alternatives Rejected + Reversibility Trigger, 4-phase Expand-Contract rollback, canary-only 5xx abort (<code>MIN_CANARY_SAMPLES</code>), <code>btree_gist</code> + <code>EXCLUDE USING gist</code> locking &amp; PG 12+ <code>CHECK NOT VALID</code> Contract</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1 Writing a Design Doc People Actually Read</a></td></tr>
    <tr><td>Q3</td><td>Chesterton&apos;s Fence, Two-Way vs One-Way Door matrix, append-only ADR lifecycle (2-way <code>Supersedes</code> + CI duplicate-ID guard), C4/arc42 map, <code>cuongthai.com</code> <code>ADR-0001</code>/<code>ADR-0002</code> &amp; exclusive deploy lock pinning SHA</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2 ADRs from the System Designer&apos;s Seat</a></td></tr>
    <tr><td>Q4 &amp; Q5</td><td>Modular Monolith vs Microservices vs Distributed Monolith, serial independent availability (<code>99.9%^4</code>, <code>99.9%^8</code>), p99 tail latency, Conway&apos;s Law, PostgreSQL schema/role isolation + CI Fitness Function (<code>B01/B02/B03</code>) &amp; 4-phase Strangler Fig (async Shadow Parity + Kill-Switch + <code>event_id</code> reconciliation)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3 Modular Monolith vs Microservices, Honestly</a></td></tr>
    <tr><td>Q6 &amp; Q7</td><td>6 Design Review question groups, 5-phase live migration (Phase 0 DB <code>version</code>, <code>&lt;= 80%</code> IOPS keyset backfill, advisory lock, checkpoints, Version Guard, tombstones, 2-way reconciliation, Circuit-Breaker, Phase 5A), salted <code>SHA-256</code> Feature Flags, Kill-Switch precedence, Fail-Safe Defaults &amp; CI Flag-Debt Linter (Knight Capital 2012)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4 Design Reviews &amp; Large Migrations</a></td></tr>
    <tr><td>Q8 &amp; All (synthesis)</td><td>4-gate Chapter 12 architecture governance (FleetGrid lab audit, <code>milestone-12</code>, <code>ADR-013</code>) &amp; readiness for Chapter 13</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">12.5 Lab 12 &amp; Milestone 12</a></td></tr>
  </tbody>
</table>

<h3>Review references</h3>
<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 8: Release Engineering</span><span class="lc-sub">Official reference on reproducible builds, pinned artifacts, progressive rollouts, and safe rollback discipline across Lessons 12.1, 12.2, and 12.4.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chapter 3: Embracing Risk</span><span class="lc-sub">Official reference for SLOs, error budgets (<code>99.9% = 43.2 min/mo</code>), and serial availability trade-offs across Lessons 12.1 and 12.3.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Production engineering essays on safe rollouts, timeouts/retries, blast-radius containment, and evolving large systems without downtime.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (Simon Brown)</span><span class="lc-sub">Official specification for Context, Container, Component, and Code diagrams paired with Design Docs and ADRs in Lesson 12.2.</span></span>
</a>
<a class="link-card" href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Software Teamwork 5.3 — Design Docs &amp; RFCs</span><span class="lc-sub">Review team RFC collaboration foundations extended into Reading Budgets, Non-Goals, and Expand-Contract rollback in Lesson 12.1.</span></span>
</a>
<a class="link-card" href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Software Teamwork 5.2 — Architecture Decision Records (ADR)</span><span class="lc-sub">Review foundational ADR workflow extended into Chesterton&apos;s Fence, Reversibility Triggers, and CI lifecycle graphs in Lesson 12.2.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Node.js 18.4 — Monolith vs Microservices by the Numbers</span><span class="lc-sub">Review Node.js service-split fundamentals extended into serial availability math, CI Fitness Functions, and 4-phase Strangler Fig in Lesson 12.3.</span></span>
</a>
<a class="link-card" href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">
  <span class="lc-ico">🚩</span>
  <span class="lc-body"><span class="lc-title">Debugging Methodically 10.3 — Feature Flags, Kill Switches, Canary &amp; Rollback</span><span class="lc-sub">Review incident kill-switch fundamentals upgraded into salted SHA-256 evaluation and CI Flag-Debt Linters in Lesson 12.4.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.6 · Kiểm tra Chương 12</span>
<h2>Kiểm tra phản xạ Chương 12: design doc, ADR, modular monolith, di chuyển dữ liệu sống và feature flag</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến kiểm tra cách đội kỹ sư thật sự ra quyết định, ghi chép, phản biện và tiến hoá kiến trúc xuyên suốt Chương 12: viết design doc người ta đọc hết (Ngân sách đọc, Phi mục tiêu, Phương án đã loại trung thực, triển khai Expand-Contract có cổng Abort 5xx riêng canary), vận hành sổ ADR chỉ ghi thêm (Hàng rào Chesterton, cửa một/hai chiều, khoá deploy độc quyền chốt SHA), chọn Modular Monolith vs Microservices bằng con số (thuế ops, sẵn sàng nối tiếp, độ trễ đuôi, CI Fitness Function, Strangler Fig 4 pha), cùng thẩm định Design Review, di chuyển dữ liệu sống 5 pha và Feature Flag SHA-256 tất định kèm CI Flag-Debt Linter. Bạn có 15 phút; hãy chọn theo cơ chế hỏng, đánh đổi và bất biến hệ thống thay vì học vẹt con số.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 12 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1 Viết design doc người ta thật sự đọc</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2 ADR nhìn từ ghế người thiết kế hệ thống</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3 Modular monolith và microservices, nói thật</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4 Review thiết kế và di chuyển lớn</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">12.5 Lab 12 &amp; Mốc dự án 12</a>). Mỗi lời giải đều gắn sẵn liên kết tới đúng bài cần ôn lại trước khi bạn bước vào dự án cuối khoá ở Chương 13 (thiết kế LabFlow AI cho 50 trường đại học).</p></div>

<h3>Hình dung mạch Chương 12: bốn trụ cột thiết kế và tiến hoá kiến trúc (12.1 &rarr; 12.4)</h3>
<p>Theo dõi cách Chương 12 biến những đợt đập đi xây lại đầy rủi ro và trí nhớ truyền miệng thành các quyết định kiến trúc có số liệu, quay lui được và được khoá chặt bởi CI:</p>
<pre><code class="language-text">[De xuat thay doi kien truc: EduHive / FleetGrid / cuongthai.com]
      |
      +--&gt; (12.1 Design Doc &amp; Expand-Contract: Quyet dinh TRUOC khi viet code)
      |      Ngan sach doc &lt;= 2.500 tu (~4-5,5 trang A4, chi tiet day sang Phu luc)
      |      -&gt; Muc tieu + Phi muc tieu + Phuong an da loai trung thuc (+ Nguong doi y)
      |      -&gt; Mo rong cot nullable -&gt; Ghi kep + Abort 5xx rieng canary (MIN_CANARY_SAMPLES)
      |      -&gt; Backfill + CREATE EXTENSION btree_gist + EXCLUDE USING gist (thap tai, ACCESS EXCLUSIVE)
      |      -&gt; Contract dot rieng: CHECK (... IS NOT NULL) NOT VALID -&gt; VALIDATE -&gt; SET NOT NULL (PG 12+) -&gt; DROP
      |
      +--&gt; (12.2 ADR &amp; An toan Deploy: Giu mai ly do VI SAO, khong sua de ADR da duyet)
      |      Hang rao Chesterton + Ma tran phan loai (bo qua cua hai chieu re nhu ESLint)
      |      -&gt; Vong doi chi ghi them (Proposed -&gt; Accepted -&gt; Superseded by ADR-XXXX, 2 chieu)
      |      -&gt; CI validator chan trung ma khac ten tep (0006-a.md vs 0006-b.md)
      |      -&gt; Mot script deploy + Khoa doc quyen (lease + kiem chu/SHA) + Chot commit SHA
      |
      +--&gt; (12.3 Modular Monolith vs Microservices &amp; Strangler Fig: Chi tach khi co so do)
      |      Toan san sang (moi request qua du k chang noi tiep, loi doc lap):
      |      99,9%^4 = 99,6006% (~4x downtime) | 99,9%^8 = 99,2028% (~8x) + p99 tang vot
      |      -&gt; Tranh Distributed Monolith (tach tien trinh nhung dung chung bang/khoa ngoai DB)
      |      -&gt; Khoa schema/role PostgreSQL rieng + CI Fitness Function (B01 API, B02 SQL, B03 Vong lap)
      |      -&gt; Tach chon loc Strangler Fig: Mat tien -&gt; Shadow Parity bat dong bo (0% rui ro) -&gt; Canary + Kill-Switch -&gt; Cat
      |
      +--&gt; (12.4 Design Review, Di chuyen song 5 pha &amp; Feature Flag: Chuyen du lieu khong downtime)
             Design Review: gui truoc 24-48h, hop 45 phut ban danh doi, gan nhan Blocker/Follow-up/Nit
             -&gt; Pha 0 (ra moi duong ghi + version DB) -&gt; Dual-Write (1 Primary) -&gt; Keyset Backfill (&lt;= 80% IOPS, checkpoint, Version Guard)
             -&gt; Doi soat 2 chieu lien tuc (0 lech + tombstone) -&gt; Shadow/Canary Read + Circuit-Breaker -&gt; Pha 5 (+ 5A ghi kep nguoc)
             -&gt; Co SHA-256 co muoi (flagKey:salt:userId) % 10000 | Kill-Switch &gt; Allowlist &gt; % | Fail-Safe | CI Flag-Debt Linter (F01-F06)</code></pre>

<h4>Bảng phân biệt nhanh 4 cửa &amp; các quy tắc dễ nhầm nhất Chương 12</h4>
<table>
  <thead>
    <tr><th>Cửa / Bài</th><th>Đường tắt dễ nhầm (làm vỡ production)</th><th>Quy tắc chuẩn Chương 12</th></tr>
  </thead>
  <tbody>
    <tr><td>Cửa 1 · Cổng Abort (12.1)</td><td>Đo 5xx toàn cục gộp <code>v1 + v2</code> (lỗi 5% ở canary 10% chỉ còn 0,50% toàn cục &rarr; lọt) hoặc huỷ ngay khi thấy 1/2 lỗi</td><td>Đo <strong>5xx riêng nhánh canary</strong> kèm sàn cỡ mẫu <code>MIN_CANARY_SAMPLES</code> để bắt lỗi thật nhanh mà không báo động giả</td></tr>
    <tr><td>Cửa 1 · Khoá PostgreSQL (12.1)</td><td>Tưởng <code>NOT VALID</code> áp lên <code>SET NOT NULL</code> hay <code>EXCLUDE USING gist</code>, hoặc quên <code>btree_gist</code></td><td><code>CHECK (... IS NOT NULL) NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL</code> (PG 12+ bỏ qua quét bảng) <code>&rarr; DROP CONSTRAINT &rarr; DROP COLUMN</code>; <code>EXCLUDE USING gist</code> cần <code>CREATE EXTENSION btree_gist</code> (cho <code>room_id WITH =</code>), không hỗ trợ <code>NOT VALID</code>/<code>CONCURRENTLY</code>, phải chạy lúc thấp tải</td></tr>
    <tr><td>Cửa 2 · Phân cửa &amp; Khoá deploy (12.2)</td><td>Mở ADR cho chỉnh ESLint nhỏ, sửa đè ADR đã duyệt, hoặc chỉ dùng <code>concurrency:</code> của GitHub Actions</td><td>Chấm điểm bằng ma trận Cửa hai/một chiều (<code>&gt;= 9/15</code>), giữ ADR chỉ ghi thêm (<code>Supersedes</code> 2 chiều + CI chặn trùng mã), và ép khoá deploy độc quyền + chốt commit SHA</td></tr>
    <tr><td>Cửa 3 · Shadow vs Canary (12.3)</td><td>Chạy Shadow Parity đồng bộ hoặc để nguyên email thật, hay cắt thẳng Pha 4 sau Kill-Switch mà không đối soát</td><td>Shadow = <strong>bất đồng bộ</strong> (timeout ngắn + catch, tắt tác dụng phụ, 0% rủi ro khách); Canary = lát cắt tải thật theo khoá nhất quán + Kill-Switch + đối soát <code>event_id</code> trước Pha 4</td></tr>
    <tr><td>Cửa 4 · Backfill dữ liệu sống (12.4)</td><td><code>OFFSET/LIMIT</code> không hãm tốc/không checkpoint, dùng <code>INSERT OR REPLACE</code> (đè <code>v2 &rarr; v1</code>), hay chỉ đối soát 1 chiều</td><td>Keyset backfill <code>&lt;= 80%</code> IOPS + khoá tư vấn + checkpoint + Version Guard (<code>WHERE EXCLUDED.version &gt; target.version</code>) + tombstone + đối soát 2 chiều liên tục</td></tr>
    <tr><td>Cửa 4 · Feature Flag (12.4)</td><td><code>Math.random()</code> (chớp tắt), <code>SHA-256(userId)</code> thiếu muối (trùng nhóm), Allowlist &gt; Kill-Switch, hay tái dùng tên cờ cũ</td><td>Băm phía server <code>SHA-256(flagKey:salt:userId) % 10000</code> (0 rơi, giao 2 cờ ~6,25%), <code>Kill-Switch &gt; Allowlist &gt; %</code>, Fail-Safe Default, CI Flag-Debt Linter (<code>F01–F06</code>)</td></tr>
  </tbody>
</table>

<h4>Output chạy thật đối chiếu nhanh số liệu 12.1, 12.3 &amp; 12.4</h4>
<p>Trước khi làm bài kiểm tra, hãy nhìn lại kết quả chạy thật (thuần Node <code>node:sqlite</code> + <code>node:crypto</code>) chứng minh trực tiếp độ pha loãng 5xx canary, phép nhân độ sẵn sàng <code>99,9%^8</code>, lỗi backfill đè bản mới vs Version Guard trên SQLite và sự độc lập nhóm của SHA-256 có muối:</p>
<pre><code class="language-bash">node chay/sysd-12-6-quiz/demo-doi-chieu-4-cua.mjs</code></pre>
<div class="out">=== DEMO CHAY THAT BAI 12.6: KIEM CHUNG NHANH 4 QUY TAC DE NHAM CHUONG 12 ===

[12.1] Canary-only 5xx vs Global 5xx (10% canary, 5% loi v2, nguong Abort &gt; 1.0%):
  Global 5xx      = 5/1000 = 0.50% &lt;= 1.0% -&gt; BO LOT LOI
  Canary-only 5xx = 5/100 = 5.00% &gt; 1.0% (mau=100 &gt;= 12) -&gt; KICH HOAT ABORT

[12.3] Do san sang noi tiep (moi request qua du k dich vu 99.9%, loi doc lap):
  k=1 chang: 99.9%^1 = 99.9000% | Downtime = 43.20 phut/thang (1.0x)
  k=2 chang: 99.9%^2 = 99.8001% | Downtime = 86.36 phut/thang (2.0x)
  k=4 chang: 99.9%^4 = 99.6006% | Downtime = 172.54 phut/thang (4.0x)
  k=8 chang: 99.9%^8 = 99.2028% | Downtime = 344.39 phut/thang (8.0x)

[12.4] Version Guard chay that tren node:sqlite (backfill cu v1 den sau dual-write v2):
  Naive INSERT OR REPLACE -&gt; #42: status=BORROWED, version=1, origin=stale_backfill (CLOBBER!)
  Version Guard (WHERE)   -&gt; #42: status=RETURNED, version=2, origin=dual_write (stale_blocked=1)

[12.4] Feature Flag SHA-256 chay that tren 10,000 user (2 co 25%):
  Unsalted SHA-256(userId)               -&gt; giao 2 co = 24.70% (trung tron nhom 25%)
  Salted SHA-256(flagKey:salt:userId)    -&gt; giao 2 co = 6.13% (doc lap ~6.25%) | roi 10%-&gt;25%: 0, 25%-&gt;50%: 0

KET QUA KIEM CHUNG 4 CUA: PASS</div>

<p><strong>Liên tưởng đời thường — cải tạo gian bếp nhà hàng và cây cầu đang có xe chạy mà không được đóng cửa:</strong></p>
<ul>
  <li><strong>12.1 Design Doc &amp; Expand-Contract:</strong> Trước khi đập tường bếp ngay giờ cao điểm buổi tối, bạn phải vẽ bản kế hoạch gọn 5 trang chốt rõ khu nào <em>không</em> đụng vào (Phi mục tiêu), vì sao không thuê thêm mặt bằng mới (Phương án đã loại), và lắp bếp mới song song bên cạnh trước khi khoá van bếp cũ (Expand-Contract).</li>
  <li><strong>12.2 ADR (Hàng rào Chesterton):</strong> Thi công xong thì bản vẽ cất vào tủ, nhưng bạn bắt vít một tấm bảng đồng cố định lên cột chịu lực ghi rõ <em>vì sao</em> không được tháo dầm đó và chỉ khi nào đủ điều kiện mới được đổi (Ngưỡng đổi ý) — tuyệt đối không cạo xoá bảng cũ mà gắn thêm bảng mới ghi rõ nó thay thế bảng cũ nào.</li>
  <li><strong>12.3 Modular Monolith &amp; Strangler Fig:</strong> Bốn đầu bếp đứng trong một gian bếp phân khu sạch sẽ, tách riêng kho nguyên liệu luôn nhanh hơn thuê tám cửa tiệm lẻ phải chở hàng qua lại bằng xe máy. Khi một món thật sự quá tải bếp lò, dựng làn cầu thép song song sau một trạm thu phí (Mặt tiền định tuyến), cho xe chạy thử song song ngoài luồng (Shadow Parity bất đồng bộ), rồi chuyển làn dần kèm thanh chắn hạ tức thì (Kill-Switch).</li>
  <li><strong>12.4 Design Review, Di chuyển 5 pha &amp; Feature Flag:</strong> Nhờ kỹ sư kết cấu thẩm định bản vẽ trước khi đổ bê tông (Design Review), chuyển hàng đang xuất nhập liên tục sang kho mới bằng xe tải hãm tốc không để chuyến cũ đè phiếu mới hơn (Version Guard + Đối soát 2 chiều), và đấu mọi làn mới vào bảng cầu dao phía server (Feature Flag tất định) tự ngắt về trạng thái an toàn và không bao giờ dùng lại nhãn cầu dao cũ đã tháo.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">12.1</span><div class="lz-nbody"><div class="lz-ntitle">Design Doc &amp; Expand-Contract &rarr; Ngân sách đọc, Phi mục tiêu &amp; Rollback an toàn</div><div class="lz-nsub">Giữ phần thân <code>&lt;= 2.500</code> từ (~4–5,5 trang A4 cho ~25 phút đọc; đẩy DDL/JSON sang Phụ lục), khoá Mục tiêu đo được và Phi mục tiêu, luôn có phương án mốc nâng cấp hệ hiện tại + thừa nhận điểm mạnh phương án loại + Ngưỡng đổi ý, và tách đổi schema qua 4 pha Expand &rarr; Dual-Write + Abort theo 5xx riêng canary (<code>MIN_CANARY_SAMPLES</code>) &rarr; Backfill + <code>CREATE EXTENSION btree_gist</code> + <code>EXCLUDE USING gist</code> lúc thấp tải (<code>ACCESS EXCLUSIVE</code>) &rarr; Contract ở đợt riêng (<code>CHECK ... IS NOT NULL NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL &rarr; DROP</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">12.2</span><div class="lz-nbody"><div class="lz-ntitle">ADR &amp; An toàn Deploy &rarr; Hàng rào Chesterton, Sổ chỉ ghi thêm &amp; Chốt SHA</div><div class="lz-nsub">Phân loại cửa hai chiều vs cửa một chiều (ngưỡng <code>&gt;= 9/15</code> chặn rác ADR kiểu ESLint), mở rộng mẫu Nygard thêm <code>Alternatives Considered</code> và <code>Reversibility Trigger</code>, giữ ADR đã duyệt chỉ ghi thêm kèm liên kết <code>Supersedes</code> 2 chiều và CI chặn trùng mã khác tên tệp (<code>0006-a.md</code> vs <code>0006-b.md</code>), nối C4 Mức 1–2 và arc42 Mục 9, đồng thời khoá deploy bằng khoá độc quyền + chốt commit SHA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">12.3</span><div class="lz-nbody"><div class="lz-ntitle">Monolith vs Microservices &rarr; Toán sẵn sàng, Fitness Function &amp; Strangler Fig</div><div class="lz-nsub">Tôn trọng phép nhân sẵn sàng nối tiếp khi mỗi request đi qua đủ các chặng với lỗi độc lập (<code>99,9%^4 = 99,6006%</code> / ~4&times; downtime; <code>99,9%^8 = 99,2028%</code> / ~8&times; downtime), bùng nổ p99, thuế ops đội nhỏ và Định luật Conway (giữ Modular Monolith tới khi có <code>&gt;= 3</code> nhóm độc lập hoặc nút thắt đo được). Khoá ranh giới bằng schema/role PostgreSQL riêng + CI Fitness Function (<code>B01/B02/B03</code>), và rút luồng nóng qua Strangler Fig 4 pha có Shadow Parity bất đồng bộ (tắt tác dụng phụ) + Kill-Switch + đối soát <code>event_id</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">12.4</span><div class="lz-nbody"><div class="lz-ntitle">Review, Di chuyển 5 pha &amp; Feature Flag &rarr; Version Guard, Trần IOPS &amp; Nợ cờ</div><div class="lz-nsub">Họp Design Review 45 phút không phòng thủ qua 6 nhóm câu hỏi reviewer; chuyển bảng sống từ Pha 0 gắn <code>version</code> tầng DB &rarr; Dual-Write (1 Primary) &rarr; keyset backfill <code>&lt;= 80%</code> IOPS (khoá tư vấn + checkpoint + <code>WHERE EXCLUDED.version &gt; target.version</code> + tombstone) &rarr; đối soát 2 chiều liên tục &rarr; Shadow/Canary Read + Circuit-Breaker &rarr; Pha 5 (+ 5A ghi kép ngược). Đánh giá cờ phía server bằng <code>SHA-256</code> có muối (<code>Kill-Switch &gt; Allowlist &gt; %</code>, Fail-Safe) + CI Flag-Debt Linter (<code>F01–F06</code>).</div></div></div>
</div>

<h3>Ở công ty làm thế nào &amp; nối với thực tế (<code>cuongthai.com</code> / LabFlow / FleetGrid)</h3>
<div class="note-ct">
  <p><strong>Bài học vận hành thật trên VPS 6 GB của <code>cuongthai.com</code> (Cloudflare &rarr; nginx &rarr; Docker Compose):</strong> Tách bạch rạch ròi từng sự cố theo đúng nguyên nhân gốc và bài học tương ứng:</p>
  <ul>
    <li><strong>Build Docker ngoài VPS (<code>ADR-0001</code>):</strong> build song song ngay trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) và cache build phình <code>7,6 GB</code> trên chính đĩa chứa PostgreSQL &rarr; <em>Bài học:</em> build trên một máy riêng, đẩy lên registry, VPS chỉ kéo ảnh về và tráo container.</li>
    <li><strong>Sự cố đầy đĩa riêng biệt ngày 18/08/2026:</strong> một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn <code>1,8 GB</code> khi build Next.js) &rarr; <em>Bài học:</em> chạy job GitHub Actions cron dọn đĩa hằng tuần.</li>
    <li><strong>Bỏ push-to-deploy (<code>ADR-0002</code> — chỉ 03/07/2026 &amp; 06/07/2026):</strong> hai luồng deploy-khi-push đua nhau gây lệch schema trả feed HTTP <code>500</code> (<strong>03/07/2026</strong>) và làm container chết <code>Exited (137)</code> + container mồ côi (<strong>06/07/2026</strong>) &rarr; <em>Bài học:</em> bỏ push-to-deploy, chỉ deploy bằng một script chạy tay theo trình tự cố định.</li>
    <li><strong>Thiếu route do bản build cũ/dựng dở (02/07/2026):</strong> production chạy ảnh cũ không gắn route <code>/api/v1/gifs</code> gây <code>404</code> &rarr; <em>Bài học:</em> thêm smoke-test sau deploy gọi các route <code>GET</code> cốt lõi, gặp <code>404</code> là coi deploy hỏng.</li>
    <li><strong>Nhầm ảnh nền Dockerfile (18/08/2026):</strong> dựng backend bằng ảnh Alpine/musl trong khi Prisma engine cần glibc; build/push/tráo đều xanh nhưng backend khởi động lại liên tục làm API <code>502</code> ~7 phút &rarr; <em>Bài học:</em> &quot;build xanh không có nghĩa ảnh chạy được&quot; — thêm chốt kiểm chạy thử ảnh trước khi đẩy.</li>
    <li><strong>Đẩy <code>HEAD</code> động thay vì commit đã deploy:</strong> script đẩy <code>HEAD</code> tại thời điểm đẩy sẽ kéo theo cả commit chưa deploy &rarr; <em>Bài học:</em> chốt đúng mã commit SHA ngay lúc bắt đầu và chỉ đẩy đúng SHA đó.</li>
    <li><strong>Đua phát hành app desktop (19–20/08/2026):</strong> nhiều phiên cùng bấm phát hành gây 11 lần tăng phiên bản trong 4,5 giờ (có bản tăng rồi không bao giờ công bố; có bản dựng đè 2 lượt), chứng minh <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không kiểm bất biến nghiệp vụ &rarr; <em>Bài học:</em> dựng khoá phát hành kiểm &quot;không có lượt dựng đang chạy + phiên bản chưa từng công bố&quot; kèm chốt chặn ghi đè trong workflow.</li>
    <li><strong>Lộ tác dụng phụ (lỗi hay gặp) &amp; Mặc định an toàn Fail-Safe:</strong> dev/test chạy với khoá lưu trữ thật và gửi email thật &rarr; <em>Bài học:</em> tự bật hộp cát lưu trữ/email ngoài production (tắt tác dụng phụ khi Shadow/Backfill), và giữ AI chạy nền <strong>mặc định TẮT</strong> kèm trần tiền mềm/cứng theo ngày (Ops Kill-Switch / Fail-Safe Default).</li>
  </ul>
  <p><strong>Bối cảnh LabFlow &amp; FleetGrid:</strong> <strong>LabFlow</strong> là dự án cuối khoá của chính bạn ở Chương 13, cho 50 trường, còn <strong>FleetGrid</strong> trong <a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Lab 12</a> là bộ kiểm toán mô phỏng 4 cửa nơi kết quả <code>4/4</code> cửa PASS (<code>ALL_PASS=true</code>) là kết quả chạy kiểm chứng demo của lab, không phải số liệu production thật. Gói tài liệu Design Doc, <code>ADR-013</code>, kế hoạch di chuyển và cổng CI chốt ở <code>milestone-12</code> sẽ nối thẳng sang phần Bảo vệ đồ án Chương 13.</p>
  <p><strong>Các mốc lớn trong ngành (chuyện gì &rarr; bài học Chương 12):</strong></p>
  <ul>
    <li><strong>Nền móng — Conway (1968), Fowler (2004 / 2015), Nygard (2011):</strong> Định luật Conway lý giải ranh giới hệ thống phản chiếu cấu trúc đội ngũ; Fowler phổ biến MonolithFirst và Strangler Fig (12.3); Nygard định hình mẫu ADR gọn (12.2).</li>
    <li><strong>Knight Capital Americas LLC (01/08/2012, SEC Release No. 34-70694, <code>https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf</code>):</strong> Triển khai tay bỏ sót 1 trong 8 máy chủ giao dịch và tái sử dụng một cờ cũ làm sống lại mã giao dịch chết, lỗ hơn 460 triệu USD trong 45 phút (bị SEC phạt 12 triệu USD) &rarr; <em>Bài học Chương 12:</em> tự động hoá deploy chốt bản dựng (12.2) và cấm vĩnh viễn tái dùng tên cờ đã nghỉ hưu trên CI (12.4).</li>
    <li><strong>Slack (04/01/2021 &amp; 22/02/2022):</strong> Sự cố 2021 nghẽn mạng làm CPU tụt giả khiến autoscaler tự co cụm giữa lúc lỗi, còn sự cố 2022 nâng cấp cấu hình ở bước 25% xả sạch cache làm ngập CSDL cho tới khi đội kỹ sư dừng rollout và hãm tốc kết nối lại &rarr; <em>Bài học Chương 12:</em> thiết kế cổng Abort theo đúng cơ chế hỏng và triển khai canary từng nấc kèm nút dừng/Kill-Switch tức thì (12.1, 12.4).</li>
    <li><strong>Discord (2017 &amp; 2023):</strong> Di chuyển kho tin nhắn sống từng bước từ MongoDB &rarr; Cassandra &rarr; ScyllaDB mà không dừng dịch vụ &rarr; <em>Bài học Chương 12:</em> chuyển kho dữ liệu lớn phải đi qua ghi kép, backfill hãm tốc và đối soát thay vì đập đi xây lại (12.4).</li>
    <li><strong>Segment (2018) &amp; Amazon Prime Video (2023):</strong> Gộp ngược một số luồng phân tán về tiến trình monolith khi chi phí mạng và vận hành vượt lợi ích (trình bày định tính) &rarr; <em>Bài học Chương 12:</em> giữ Modular Monolith tới khi đo thấy nút thắt thật thay vì tách theo cảm tính (12.3).</li>
  </ul>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>12.1 Design Doc ngắn gọn &amp; Expand-Contract:</strong> Tôi áp được trần Ngân sách đọc <code>&lt;= 2.500</code> từ (đẩy chi tiết sang Phụ lục), viết Mục tiêu đo được và Phi mục tiêu rõ ràng, luôn có mốc nâng cấp hệ hiện tại + điểm mạnh phương án loại + Ngưỡng đổi ý, và triển khai Expand-Contract 4 pha có cổng Abort theo 5xx riêng canary (<code>MIN_CANARY_SAMPLES</code>), cài <code>CREATE EXTENSION btree_gist</code> + lên lịch <code>EXCLUDE USING gist</code> lúc thấp tải (<code>ACCESS EXCLUSIVE</code>) và tách Pha 4 Contract sang đợt riêng (<code>CHECK ... IS NOT NULL NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL &rarr; DROP CONSTRAINT &rarr; DROP COLUMN</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">Bài 12.1</a>).</li>
  <li><strong>12.2 ADR, Hàng rào Chesterton &amp; An toàn Deploy:</strong> Tôi phân biệt được cửa hai chiều vs cửa một chiều (ma trận <code>&gt;= 9/15</code> chặn rác ADR kiểu ESLint), vận hành sổ ADR chỉ ghi thêm với liên kết <code>Supersedes</code> 2 chiều và CI chặn trùng mã khác tên tệp, nối ADR với C4 Mức 1–2 và arc42 Mục 9 (xem sâu hơn ở khoá Software Architecture, sắp có), và bảo vệ deploy bằng khoá độc quyền + chốt commit SHA (<a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">Bài 12.2</a>).</li>
  <li><strong>12.3 Modular Monolith, Microservices &amp; Strangler Fig:</strong> Tôi tính được độ sẵn sàng nối tiếp khi mỗi request đi qua đủ các chặng với lỗi độc lập (<code>99,9%^4 = 99,6006%</code>, <code>99,9%^8 = 99,2028%</code>), giải thích được khuếch đại độ trễ đuôi p99 và bẫy Distributed Monolith, khoá ranh giới bằng schema/role PostgreSQL riêng + CI Fitness Function (<code>B01/B02/B03</code>), và tách luồng nóng đo được bằng Strangler Fig 4 pha (Mặt tiền &rarr; Shadow Parity bất đồng bộ tắt tác dụng phụ &rarr; Canary + Kill-Switch &rarr; đối soát <code>event_id</code> &rarr; Cắt luồng) (<a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">Bài 12.3</a>).</li>
  <li><strong>12.4 Design Review &amp; Di chuyển dữ liệu sống 5 pha:</strong> Tôi trả lời vững cả 6 nhóm câu hỏi reviewer trong buổi họp 45 phút, hãm tốc keyset backfill dưới <code>&lt;= 80%</code> IOPS (tính cả hệ số khuếch đại ghi), bảo vệ dữ liệu sống bằng <code>version</code> tầng DB Pha 0 + <code>WHERE EXCLUDED.version &gt; target.version</code> + checkpoint + khoá tư vấn, xoá sạch dòng ma bằng tombstone + đối soát 2 chiều liên tục, và bọc cutover bằng Shadow/Canary Read + Circuit-Breaker + Pha 5A ghi kép ngược (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</li>
  <li><strong>12.4 Feature Flag tất định &amp; Flag-Debt Linter:</strong> Tôi cài được băm <code>SHA-256(flagKey:salt:userId) % 10000</code> phía server cho mở rộng đơn điệu (<code>0</code> rơi <code>10% &rarr; 25% &rarr; 50%</code>) và độc lập nhóm thử nghiệm (~<code>6,25%</code> giao 2 cờ 25%), ép thứ tự <code>Kill-Switch &gt; Allowlist &gt; %</code> kèm Fail-Safe Default, và chặn cờ quá hạn hoặc tái dùng tên cờ đã nghỉ hưu trên CI (<code>F01–F06</code>) (<a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>).</li>
  <li><strong>12.5 Quản trị 4 cửa &amp; Mốc dự án 12:</strong> Tôi ghép trọn 4 cửa (Design Doc + Expand-Contract, sổ ADR + khoá deploy, Fitness Function Modular Monolith + Strangler Fig, di chuyển 5 pha + Feature Flag Linter) thành một gói quản trị CI sẵn sàng bước vào Chương 13 (<a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">Bài 12.5</a>).</li>
</ul>

<h3>Giải nghĩa nhanh thuật ngữ Chương 12 (1 dòng/khái niệm)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Reading Budget &amp; Non-Goals (Ngân sách đọc &amp; Phi mục tiêu · <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>)</span><span class="v">Giữ phần thân design doc <code>&lt;= 2.500</code> từ (~25 phút đọc) và nêu rõ những thứ KHÔNG làm để chặn trượt phạm vi âm thầm.</span></div>
  <div class="kv"><span class="k">Expand-Contract, <code>btree_gist</code> &amp; <code>EXCLUDE USING gist</code> (Mở rộng – Thu gọn · <a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1</a>)</span><span class="v">Thêm cột nullable + ghi kép trước; cài <code>CREATE EXTENSION btree_gist</code> (cho <code>room_id WITH =</code>) rồi chạy <code>EXCLUDE USING gist</code> lúc thấp tải (<code>ACCESS EXCLUSIVE</code>); ở Contract chạy <code>CHECK ... IS NOT NULL NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL</code> (PG 12+ bỏ qua quét bảng) <code>&rarr; DROP</code>.</span></div>
  <div class="kv"><span class="k">Chesterton&apos;s Fence &amp; Two-Way Door (Hàng rào Chesterton &amp; Cửa hai chiều · <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>)</span><span class="v">Không gỡ rào an toàn trước khi đọc rõ lý do nó ra đời (Bối cảnh/Ngưỡng đổi ý của ADR), và chỉ viết ADR cho cửa một chiều khó đảo ngược.</span></div>
  <div class="kv"><span class="k">Append-Only ADR, C4 &amp; arc42 (Sổ ADR chỉ ghi thêm · <a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2</a>)</span><span class="v">Không sửa đè ADR đã duyệt — tạo ADR mới thay thế có liên kết 2 chiều; gắn ADR với sơ đồ C4 Mức 1–2 và Mục 9 của khung arc42.</span></div>
  <div class="kv"><span class="k">Distributed Monolith &amp; Conway&apos;s Law (Monolith phân tán &amp; Định luật Conway · <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>)</span><span class="v">Tách dịch vụ mà dùng chung CSDL gánh cả lỗi mạng lẫn trói deploy; kiến trúc hệ thống tự nhiên phản chiếu cơ cấu giao tiếp của đội ngũ.</span></div>
  <div class="kv"><span class="k">Architectural Fitness Function (Hàm kiểm định kiến trúc · <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>)</span><span class="v">Bài kiểm tự động trên CI chặn xói mòn ranh giới — gồm <code>B01</code> chỉ import Public API, <code>B02</code> cấm SQL chạm bảng module khác, <code>B03</code> cấm vòng lặp.</span></div>
  <div class="kv"><span class="k">Strangler Fig &amp; Async Shadow Parity (Cây đa bóp cổ &amp; Chạy bóng bất đồng bộ · <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3</a>)</span><span class="v">Đặt mặt tiền định tuyến và nhân bản request bất đồng bộ (timeout ngắn + catch, tắt tác dụng phụ) để đối chiếu khớp 100% ở 0% rủi ro trước khi Canary.</span></div>
  <div class="kv"><span class="k">Version Guard &amp; Stale Backfill Clobber (Chốt phiên bản &amp; Backfill đè bản mới · <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>)</span><span class="v">Khoá tăng <code>version</code> ở tầng DB (Pha 0) và dùng <code>ON CONFLICT ... WHERE EXCLUDED.version &gt; target.version</code> để dòng backfill cũ không hạ cấp ghi kép mới hơn.</span></div>
  <div class="kv"><span class="k">2-Way Reconciliation &amp; Phase 5A (Đối soát 2 chiều &amp; Ghi kép ngược · <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>)</span><span class="v">So cả Kho cũ &rarr; Kho mới lẫn Kho mới &rarr; Kho cũ (dọn dòng ma từ hard delete nhờ tombstone) tới 0 lệch, và bật Pha 5A ghi kép ngược nếu cần cửa sổ rollback tức thì.</span></div>
  <div class="kv"><span class="k">Salted Basis Points &amp; Flag-Debt Linter (Băm muối &amp; Linter nợ cờ · <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4</a>)</span><span class="v">Băm <code>SHA-256(flagKey:salt:userId) % 10000</code> phía server để mở rộng đơn điệu, độc lập, và dùng CI (<code>F01–F06</code>) ép chủ sở hữu, TTL, cấm tái dùng tên cờ cũ.</span></div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Năm phản xạ Chương 12 dễ làm sập production hoặc hỏng buổi review nhất:</strong></p>
  <ul>
    <li><strong>Design Doc &amp; Expand-Contract (12.1):</strong> Viết luận văn 18 trang sau khi đã code xong 80%, chạy <code>DROP COLUMN slot_label</code> chung đợt với <code>v2</code> (làm rollback <code>v1</code> chết với lỗi PostgreSQL <code>column &quot;slot_label&quot; does not exist</code>), đo 5xx toàn cục thay vì 5xx riêng nhánh canary (bỏ lọt lỗi 5% bị pha loãng còn 0,5% ở 10% lưu lượng), quên <code>CREATE EXTENSION btree_gist</code>, hoặc tưởng <code>EXCLUDE USING gist</code> hỗ trợ <code>NOT VALID</code>/<code>CONCURRENTLY</code> (nhớ rằng <code>NOT VALID</code> áp lên <code>CHECK (... IS NOT NULL)</code> ở pha Contract, không áp lên <code>SET NOT NULL</code> hay <code>EXCLUDE</code>).</li>
    <li><strong>ADR &amp; An toàn Deploy (12.2):</strong> Sửa đè trực tiếp tệp ADR đã duyệt (xoá dấu lý do dựng rào), viết tràn lan ADR cho chỉnh sửa ESLint nhỏ, tin rằng Git tự báo xung đột khi hai tệp khác tên trùng mã ADR (<code>0006-a.md</code> vs <code>0006-b.md</code>), hoặc chỉ dựa vào <code>concurrency:</code> của GitHub Actions thay vì khoá deploy độc quyền + chốt commit SHA.</li>
    <li><strong>Monolith vs Microservices &amp; Strangler Fig (12.3):</strong> Tách đội 4 người thành 8 microservice đồng bộ dùng chung schema <code>public</code> (Distributed Monolith + sụt sẵn sàng <code>99,9%^8</code> khi mọi request qua đủ 8 chặng độc lập), chạy Shadow Parity đồng bộ hoặc để lộ email/webhook thật, hay cắt thẳng Pha 4 sau một lần bật Kill-Switch mà không đối soát dữ liệu bị chia 2 kho qua <code>event_id</code>.</li>
    <li><strong>Di chuyển dữ liệu sống 5 pha (12.4):</strong> Chạy <code>INSERT ... SELECT</code> không hãm tốc hoặc phân trang <code>OFFSET/LIMIT</code> không checkpoint/khoá tư vấn, dùng <code>INSERT OR REPLACE</code> vô điều kiện (hạ cấp dòng <code>v2</code> sống về <code>v1</code>), chỉ đối soát 1 chiều (để sót dòng ma từ hard delete), hay tắt Pha 5A ghi kép ngược mà vẫn hứa rollback tức thì.</li>
    <li><strong>Feature Flag &amp; Quản trị CI (12.4 / 12.5):</strong> Dùng <code>Math.random()</code> (chớp tắt) hoặc <code>SHA-256(userId)</code> thiếu muối riêng từng cờ (trùng xô người dùng), để Allowlist đè Kill-Switch hay nhận <code>?flag=1</code> từ trình duyệt, mặc định fail-open khi cấu hình hỏng, hoặc tái dùng tên cờ đã nghỉ hưu (Knight Capital 01/08/2012) vì thiếu CI Flag-Debt Linter.</li>
  </ul>
</div>

<h3>Ôn nhanh mạch Chương 12</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">12.1 · Design Doc</span><span class="lz-t">Ngân sách đọc &amp; Expand-Contract</span><span class="lz-d">Giữ thân bài <code>&lt;= 2.500</code> từ, chốt Phi mục tiêu và Phương án đã loại trung thực (+ Ngưỡng đổi ý), triển khai Expand-Contract có Abort theo 5xx riêng canary.</span></div>
  <div class="lz-step"><span class="lz-k">12.2 · ADR</span><span class="lz-t">Hàng rào Chesterton &amp; Khoá Deploy</span><span class="lz-d">Lưu mãi lý do &quot;vì sao&quot; trong sổ ADR chỉ ghi thêm (<code>Supersedes</code> 2 chiều + CI chặn trùng mã), nối C4/arc42 và khoá deploy độc quyền chốt SHA.</span></div>
  <div class="lz-step"><span class="lz-k">12.3 · Ranh giới</span><span class="lz-t">Modular Monolith &amp; Strangler Fig</span><span class="lz-d">Chứng minh thuế ops, sẵn sàng nối tiếp và p99; khoá schema DB + CI Fitness Function; tách luồng nóng an toàn bằng Shadow Parity bất đồng bộ + Canary + Kill-Switch.</span></div>
  <div class="lz-step"><span class="lz-k">12.4 · Di chuyển &amp; Cờ</span><span class="lz-t">Review, 5 pha &amp; Cờ SHA-256</span><span class="lz-d">Vượt 6 nhóm câu hỏi reviewer; chuyển bảng sống dưới <code>&lt;= 80%</code> IOPS có Version Guard, checkpoint, đối soát 2 chiều; kiểm soát bật/tắt bằng cờ SHA-256 có muối + Flag-Debt Linter.</span></div>
  <div class="lz-step"><span class="lz-k">12.5 &rarr; Ch. 13</span><span class="lz-t">Lab 12, Mốc 12 &amp; Capstone</span><span class="lz-d">Vượt 4 cửa FleetGrid, gắn thẻ <code>milestone-12</code> (<code>ADR-013</code>), hoàn thành bài kiểm tra 8 câu này rồi bước sang Chương 13 thiết kế và bảo vệ LabFlow AI cho 50 trường.</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi (tổng hợp Chương 12)</h3>
<div class="callout warn">
  <p>Sau khi làm xong 8 câu trắc nghiệm, hãy tự nói thành tiếng lời đáp cho ba câu hỏi mở tổng hợp dưới đây (mỗi câu 3–5 phút) — đây là cách phỏng vấn viên tách người chỉ biết vẽ hộp khỏi kỹ sư đủ sức vận hành và tiến hoá hệ thống production sống:</p>
  <ol>
    <li><strong>&quot;Đội bạn cần thiết kế lại bảng đặt chỗ/mượn thiết bị 10 triệu dòng đang chạy sống và chuyển sang schema/CSDL mới không downtime. Bạn viết Design Doc, chạy Design Review và bảo đảm rollback an toàn lúc 2 giờ sáng thế nào?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Giữ Design Doc <code>&lt;= 2.500</code> từ (~25 phút đọc, đẩy SQL/JSON sang Phụ lục) với Mục tiêu đo được, Phi mục tiêu rõ ràng, bảng Điểm hỏng và Phương án đã loại trung thực gồm mốc nâng cấp hệ hiện tại + Ngưỡng đổi ý; gửi trước 24–48 giờ để buổi họp 45 phút chỉ xoáy vào 3–5 điểm đánh đổi và gán nhãn Blocker/Follow-up; (2) áp Expand-Contract (cài <code>CREATE EXTENSION btree_gist</code> và chạy <code>EXCLUDE USING gist</code> lúc thấp tải vì giữ <code>ACCESS EXCLUSIVE</code>; đặt cổng Abort theo 5xx riêng nhánh canary kèm <code>MIN_CANARY_SAMPLES</code>; dời Contract sang đợt riêng với chuỗi <code>CHECK ... IS NOT NULL NOT VALID &rarr; VALIDATE &rarr; SET NOT NULL</code> [PG 12+ bỏ qua quét bảng] <code>&rarr; DROP CONSTRAINT &rarr; DROP COLUMN</code>); (3) khi chuyển dữ liệu xuyên kho, chạy Pha 0 gắn <code>version</code> tầng DB &rarr; Dual-Write (Kho cũ là Primary duy nhất) &rarr; keyset backfill hãm tốc (<code>&lt;= 80%</code> IOPS tính cả khuếch đại ghi, khoá tư vấn, checkpoint, <code>WHERE EXCLUDED.version &gt; target.version</code>, tombstone) &rarr; đối soát 2 chiều liên tục về 0 lệch &rarr; Shadow/Canary Read + Circuit-Breaker &rarr; Pha 5A ghi kép ngược suốt cửa sổ rollback.</li>
    <li><strong>&quot;Một startup 4 kỹ sư hỏi có nên tách monolith thành 6–8 microservice ngay từ bây giờ để sau dễ mở rộng không. Bạn dùng con số gì để quyết định, khoá ranh giới hôm nay ra sao, và ghi lại quyết định thế nào để năm sau không ai gỡ nhầm?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Định lượng vì sao tách sớm làm hại đội 4 người: thuế ops vắt kiệt giờ công tính năng, khi mỗi request đi đồng bộ nối tiếp qua đủ các chặng với lỗi độc lập thì độ sẵn sàng nhân tụt mạnh (<code>99,9%^4 = 99,6006%</code> / ~4&times; downtime; <code>99,9%^8 = 99,2028%</code> / ~8&times; downtime) và khuếch đại p99, còn chung 1 CSDL biến thành Distributed Monolith; (2) giữ Modular Monolith theo Định luật Conway (chỉ xét tách toàn diện khi có <code>&gt;= 3</code> nhóm độc lập hoặc tách chọn lọc khi đo thấy nút thắt tải/cô lập rõ ràng), khoá ranh giới bằng schema/role PostgreSQL tách biệt (<code>REVOKE ALL ON SCHEMA public</code>, cấm FK chéo schema) + CI Fitness Function (<code>B01</code> Public API, <code>B02</code> cấm SQL chéo bảng, <code>B03</code> cấm vòng lặp), và tách luồng nóng qua Strangler Fig 4 pha (Mặt tiền &rarr; Shadow Parity bất đồng bộ tắt tác dụng phụ &rarr; Canary + Kill-Switch &rarr; đối soát <code>event_id</code> &rarr; Cắt luồng); (3) khoá lý do vào một ADR chỉ ghi thêm có đủ <code>Alternatives Considered</code> và <code>Reversibility Trigger</code> định lượng (Hàng rào Chesterton), kiểm bằng CI ADR validator soát liên kết <code>Supersedes</code> 2 chiều và chống trùng mã.</li>
    <li><strong>&quot;Thiết kế hệ thống Feature Flag và quy trình deploy vừa chặn được thảm hoạ hồi sinh mã chết kiểu Knight Capital (2012), vừa chặn được sự cố đua deploy như thời đầu của <code>cuongthai.com</code>.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Đánh giá cờ hoàn toàn phía server bằng băm có muối <code>SHA-256(flagKey + &quot;:&quot; + salt + &quot;:&quot; + userId) % 10000</code> để tăng tỉ lệ đơn điệu (<code>0</code> user rơi từ <code>10% &rarr; 25% &rarr; 50%</code>) và giữ hai thử nghiệm 25% độc lập (~<code>6,25%</code> giao nhau); (2) ép thứ tự ưu tiên cứng (<code>Kill-Switch &gt; Allowlist &gt; Tỉ lệ</code>) và mặc định Fail-Safe khi cấu hình rỗng/hỏng (như việc AI nền mặc định TẮT ở <code>cuongthai.com</code>); (3) chạy CI Flag-Debt Linter (<code>F01–F06</code>) bắt buộc chủ sở hữu, phân loại, hạn TTL, dọn mã chết và danh sách cờ đã nghỉ hưu cấm tái sử dụng vĩnh viễn (Knight Capital SEC Release No. 34-70694); (4) ghép cùng một script deploy duy nhất chốt đúng commit SHA, khoá deploy độc quyền có hạn lease + kiểm chủ/SHA khi nhả khoá (không dựa mỗi vào <code>concurrency:</code> của GitHub Actions) và smoke-test sau deploy.</li>
  </ol>
</div>

<h3>Sai câu nào? Mở thẳng lại đúng bài</h3>
<table>
  <thead>
    <tr><th>Câu trong bài kiểm tra</th><th>Chủ đề kiểm tra</th><th>Bài cần ôn lại</th></tr>
  </thead>
  <tbody>
    <tr><td>Câu 1 &amp; Câu 2</td><td>Ngân sách đọc Design Doc (<code>&lt;= 2.500</code> từ), Phi mục tiêu, Phương án đã loại trung thực + Ngưỡng đổi ý, Expand-Contract 4 pha, Abort theo 5xx riêng canary (<code>MIN_CANARY_SAMPLES</code>), <code>btree_gist</code> + khoá <code>EXCLUDE USING gist</code> &amp; Contract <code>CHECK NOT VALID</code> trên PG 12+</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc">12.1 Viết design doc người ta thật sự đọc</a></td></tr>
    <tr><td>Câu 3</td><td>Hàng rào Chesterton, ma trận cửa hai/một chiều, vòng đời ADR chỉ ghi thêm (<code>Supersedes</code> 2 chiều + CI chặn trùng mã), bản đồ C4/arc42, <code>ADR-0001</code>/<code>ADR-0002</code> của <code>cuongthai.com</code> &amp; khoá deploy chốt SHA</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-2-adr">12.2 ADR nhìn từ ghế người thiết kế hệ thống</a></td></tr>
    <tr><td>Câu 4 &amp; Câu 5</td><td>Modular Monolith vs Microservices vs Distributed Monolith, sẵn sàng nối tiếp với lỗi độc lập (<code>99,9%^4</code>, <code>99,9%^8</code>), độ trễ đuôi p99, Định luật Conway, tách schema/role PostgreSQL + CI Fitness Function (<code>B01/B02/B03</code>) &amp; Strangler Fig 4 pha (Shadow Parity bất đồng bộ + Kill-Switch + đối soát <code>event_id</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">12.3 Modular monolith và microservices, nói thật</a></td></tr>
    <tr><td>Câu 6 &amp; Câu 7</td><td>6 nhóm câu hỏi Design Review, di chuyển sống 5 pha (Pha 0 <code>version</code> DB, keyset backfill <code>&lt;= 80%</code> IOPS, khoá tư vấn, checkpoint, Version Guard, tombstone, đối soát 2 chiều, Circuit-Breaker, Pha 5A), Feature Flag <code>SHA-256</code> có muối, thứ tự Kill-Switch, Fail-Safe &amp; CI Flag-Debt Linter (Knight Capital 2012)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">12.4 Review thiết kế và di chuyển lớn</a></td></tr>
    <tr><td>Câu 8 &amp; Tổng hợp</td><td>Quản trị kiến trúc 4 cửa Chương 12 (kiểm toán FleetGrid trong lab, <code>milestone-12</code>, <code>ADR-013</code>) &amp; bước đệm sang Chương 13</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-12-5-lab">12.5 Lab 12 &amp; Mốc dự án 12</a></td></tr>
  </tbody>
</table>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://sre.google/sre-book/release-engineering/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chương 8: Release Engineering</span><span class="lc-sub">Tài liệu chính thống về bản dựng tái lập, chốt mã commit, triển khai từng bước và kỷ luật rollback an toàn xuyên suốt Bài 12.1, 12.2 và 12.4.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Chương 3: Embracing Risk</span><span class="lc-sub">Tài liệu chính thống về SLO, ngân sách lỗi (<code>99,9% = 43,2 phút/tháng</code>) và đánh đổi độ sẵn sàng nối tiếp trong Bài 12.1 và 12.3.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Tập bài viết kỹ thuật thực chiến về triển khai an toàn, timeout/retry, giới hạn vùng ảnh hưởng và tiến hoá hệ thống lớn không downtime.</span></span>
</a>
<a class="link-card" href="https://c4model.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The C4 Model (Simon Brown)</span><span class="lc-sub">Đặc tả chính thức 4 mức sơ đồ Context, Container, Component và Code dùng kẹp cạnh Design Doc và ADR ở Bài 12.2.</span></span>
</a>
<a class="link-card" href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Software Teamwork 5.3 — Tài liệu thiết kế và RFC</span><span class="lc-sub">Ôn phần nền phối hợp RFC nhóm được mở rộng thành Ngân sách đọc, Phi mục tiêu và rollback Expand-Contract ở Bài 12.1.</span></span>
</a>
<a class="link-card" href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Software Teamwork 5.2 — Ghi quyết định kiến trúc (ADR)</span><span class="lc-sub">Ôn quy trình ghi ADR nền tảng được nâng lên Hàng rào Chesterton, Ngưỡng đổi ý và đồ thị vòng đời trên CI ở Bài 12.2.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Node.js 18.4 — Khối nguyên hay tách dịch vụ: quyết định bằng số</span><span class="lc-sub">Ôn phần nền quyết định tách dịch vụ ở Node.js được mở rộng thành toán sẵn sàng nối tiếp, CI Fitness Function và Strangler Fig 4 pha ở Bài 12.3.</span></span>
</a>
<a class="link-card" href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">
  <span class="lc-ico">🚩</span>
  <span class="lc-body"><span class="lc-title">Debugging Methodically 10.3 — Feature flag, công tắc ngắt, canary và rollback</span><span class="lc-sub">Ôn phần nền công tắc ngắt sự cố được nâng cấp thành băm SHA-256 có muối và CI Flag-Debt Linter ở Bài 12.4.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "A 4-engineer team is starting a 5-week redesign of EduHive's booking engine. The draft design doc is 18 pages long, omits Non-Goals so stakeholders keep slipping in extra features, and dismisses keeping PostgreSQL as 'too slow' without numbers or a Reversibility Trigger. Which revision fixes all three problems?|||Một đội 4 kỹ sư chuẩn bị làm lại bộ đặt phòng EduHive trong 5 tuần. Bản nháp design doc dài 18 trang, bỏ mục Phi mục tiêu nên các bên liên tục nhét thêm tính năng, và gạt phương án nâng cấp PostgreSQL hiện tại bằng câu 'quá chậm' không số liệu lẫn Ngưỡng đổi ý. Cách sửa nào khắc phục đúng cả ba?",
            "options": [
              "Trim the body to <= 2,500 words with measurable Goals and Non-Goals, but write the doc after 80% of coding finishes and skip the current-system baseline to save review time.|||Cắt phần thân còn <= 2.500 từ kèm Mục tiêu đo được và Phi mục tiêu, nhưng đợi code xong 80% mới hoàn thiện tài liệu và bỏ qua phương án mốc hệ hiện tại cho gọn.",
              "Keep the body <= 2,500 words (specs in Appendix), lock Goals and Non-Goals, and compare honest alternatives (including upgraded PostgreSQL, strengths, and Reversibility Trigger) before coding.|||Giữ thân <= 2.500 từ (chi tiết sang Phụ lục), khoá Mục tiêu và Phi mục tiêu, so sánh trung thực phương án loại (có mốc PostgreSQL, điểm mạnh, Ngưỡng đổi ý) trước khi code.",
              "Add explicit Non-Goals, an upgraded PostgreSQL baseline, and a Reversibility Trigger, but keep all 18 pages of raw DDL, JSON payloads, and traces inline so reviewers never open an Appendix.|||Thêm đủ Phi mục tiêu, mốc nâng cấp PostgreSQL và Ngưỡng đổi ý, nhưng giữ nguyên cả 18 trang DDL, JSON mẫu và log ngay trong thân bài để người đọc khỏi phải mở Phụ lục.",
              "Cap the body at <= 2,500 words with honest alternatives and a Reversibility Trigger before coding, but skip written Non-Goals (reject extras verbally) and use 'git revert' as the entire rollback plan.|||Giữ thân bài <= 2.500 từ có phương án loại trung thực và Ngưỡng đổi ý trước khi code, nhưng bỏ Phi mục tiêu bằng văn bản (từ chối miệng) và chỉ ghi 'git revert' cho rollback."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(1) Why B is right: Capping the body at <= 2,500 words (~4-5.5 A4 pages for ~25 min review, deep specs in Appendix) ensures reviewers read it; written Non-Goals block scope creep; honest Alternatives Rejected (upgraded current-system baseline, admitted strengths, Reversibility Trigger) prove real trade-off analysis before coding.\n(2) Why A, C, and D fail:\n- A turns the doc into a post-hoc rubber stamp after 80% of the code exists and hides the upgraded baseline.\n- C blows past the <= 2,500-word Reading Budget by leaving 18 pages of raw DDL/JSON inline, causing reviewers to skim or skip.\n- D leaves scope creep unprotected without written Non-Goals and relies on 'git revert', which breaks on incompatible schema changes.\n(3) Review: Lesson 12.1 (/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc).|||(1) Vì sao B đúng: Giữ thân bài <= 2.500 từ (~4-5,5 trang A4 cho ~25 phút đọc, đẩy chi tiết xuống Phụ lục) giúp đồng đội đọc hết; Phi mục tiêu bằng văn bản chặn trượt phạm vi; còn Phương án đã loại trung thực (mốc nâng cấp hệ hiện tại, thừa nhận điểm mạnh, Ngưỡng đổi ý) chứng minh đã cân nhắc trước khi code.\n(2) Vì sao A, C và D sai:\n- A biến tài liệu thành thủ tục đóng dấu sau khi code xong 80% và giấu mất phương án mốc hiện tại.\n- C phá vỡ Ngân sách đọc <= 2.500 từ khi giữ 18 trang DDL/JSON ngay thân bài, khiến người review đọc lướt hoặc bỏ qua.\n- D bỏ trống Phi mục tiêu dễ trượt tiến độ và tin vào 'git revert', vốn gãy ngay khi schema không tương thích ngược.\n(3) Bài cần ôn: Bài 12.1 (/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc)."
          },
          {
            "question": "While migrating PostgreSQL table lab_bookings from slot_label to start_at/end_at with an EXCLUDE USING gist overlap constraint, an earlier deploy dropped slot_label in the same release (breaking v1 rollback) and a global 5xx gate missed a 5% bug on a 10% canary. Which plan fixes both?|||Khi đổi bảng PostgreSQL lab_bookings từ cột chữ slot_label sang start_at/end_at kèm ràng buộc chống trùng EXCLUDE USING gist, đợt trước đã xoá slot_label chung đợt (làm rollback v1 chết) còn cổng 5xx toàn cục bỏ lọt lỗi 5% ở nhánh canary 10%. Kế hoạch nào sửa đúng cả hai?",
            "options": [
              "Dual-write with canary-only 5xx abort above MIN_CANARY_SAMPLES, but run DROP COLUMN slot_label right after 10% canary stabilizes and add EXCLUDE USING gist assuming it builds CONCURRENTLY without blocking traffic.|||Ghi kép kèm Abort 5xx riêng canary vượt MIN_CANARY_SAMPLES, nhưng chạy luôn DROP COLUMN slot_label ngay khi canary 10% tạm ổn và thêm EXCLUDE USING gist vì tưởng lệnh dựng được CONCURRENTLY không chặn tải.",
              "Defer DROP COLUMN to a separate release and add btree_gist + EXCLUDE USING gist in a low-traffic window, but gate abort on global 5xx and abort immediately on 1/2 canary errors with no sample floor.|||Dời DROP COLUMN sang đợt riêng và thêm btree_gist + EXCLUDE USING gist lúc thấp tải, nhưng đặt cổng Abort theo 5xx toàn cục và huỷ ngay khi thấy 1/2 lỗi canary mà không có sàn cỡ mẫu.",
              "Gate abort on canary-only 5xx with MIN_CANARY_SAMPLES and defer DROP COLUMN, but skip dual-writing slot_label for v2 rows and run EXCLUDE USING gist NOT VALID at peak assuming zero ACCESS EXCLUSIVE lock.|||Đặt Abort theo 5xx riêng canary có MIN_CANARY_SAMPLES và dời DROP COLUMN, nhưng bỏ ghi kép slot_label ở v2 và chạy EXCLUDE USING gist NOT VALID giờ cao điểm vì tưởng tránh được khoá ACCESS EXCLUSIVE.",
              "Expand nullable + dual-write + canary-only 5xx abort (MIN_CANARY_SAMPLES); backfill + CREATE EXTENSION btree_gist + low-traffic EXCLUDE USING gist; separate Contract (CHECK NOT NULL NOT VALID -> VALIDATE -> SET NOT NULL -> DROP).|||Mở rộng nullable + ghi kép + Abort 5xx riêng canary (MIN_CANARY_SAMPLES); backfill + CREATE EXTENSION btree_gist + EXCLUDE USING gist lúc thấp tải; Contract đợt riêng (CHECK NOT NULL NOT VALID -> VALIDATE -> SET NOT NULL -> DROP)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "(1) Why D is right: Expand-Contract keeps v1 and v2 compatible via dual-write and defers DROP COLUMN to a separate Contract release; canary-only 5xx with MIN_CANARY_SAMPLES catches a 5% canary bug without tiny-sample false alarms; CREATE EXTENSION btree_gist enables room_id WITH = inside GiST, and EXCLUDE USING gist runs in a low-traffic window because it lacks NOT VALID/CONCURRENTLY and holds ACCESS EXCLUSIVE during index build. In Contract, NOT VALID applies to CHECK (not SET NOT NULL): ADD CONSTRAINT ... CHECK (start_at IS NOT NULL AND end_at IS NOT NULL) NOT VALID -> VALIDATE CONSTRAINT -> SET NOT NULL (PostgreSQL 12+ skips a full table scan by reusing the validated CHECK) -> DROP CONSTRAINT -> DROP COLUMN.\n(2) Why A, B, and C fail:\n- A drops slot_label while v1 still serves 90% of traffic (causing PostgreSQL error 'column \"slot_label\" does not exist' on rollback) and wrongly assumes EXCLUDE USING gist supports CONCURRENTLY.\n- B uses global 5xx (a 5% bug on 10% canary is diluted to 0.5% and missed) and lacks MIN_CANARY_SAMPLES (1/2 error causes false alarms).\n- C breaks v1 reads after rollback by skipping dual-write and assumes EXCLUDE USING gist supports NOT VALID.\n(3) Review: Lesson 12.1 (/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc).|||(1) Vì sao D đúng: Expand-Contract giữ v1 và v2 tương thích nhờ ghi kép và dời DROP COLUMN sang đợt Contract riêng; 5xx riêng canary kèm MIN_CANARY_SAMPLES bắt được lỗi 5% mà không báo động giả ở mẫu nhỏ; CREATE EXTENSION btree_gist cần có để dùng room_id WITH = trong GiST, và EXCLUDE USING gist chạy lúc thấp tải vì không hỗ trợ NOT VALID/CONCURRENTLY mà giữ khoá ACCESS EXCLUSIVE suốt lúc dựng chỉ mục. Ở pha Contract, NOT VALID gắn lên ràng buộc CHECK (không phải SET NOT NULL): ADD CONSTRAINT ... CHECK (start_at IS NOT NULL AND end_at IS NOT NULL) NOT VALID -> VALIDATE CONSTRAINT -> SET NOT NULL (PostgreSQL 12+ bỏ qua bước quét bảng nhờ đã có CHECK hợp lệ) -> DROP CONSTRAINT -> DROP COLUMN.\n(2) Vì sao A, B và C sai:\n- A xoá slot_label khi v1 còn phục vụ 90% lưu lượng (gây lỗi PostgreSQL 'column \"slot_label\" does not exist' khi rollback) và nhầm EXCLUDE USING gist chạy được CONCURRENTLY.\n- B đo 5xx toàn cục (lỗi 5% trên canary 10% bị pha loãng còn 0,5% nên lọt) và thiếu sàn MIN_CANARY_SAMPLES (1/2 lỗi đã báo động giả).\n- C bỏ ghi kép slot_label làm v1 đọc lỗi sau rollback và nhầm EXCLUDE USING gist hỗ trợ NOT VALID.\n(3) Bài cần ôn: Bài 12.1 (/courses/system-design/learn?lessonSlug=sysd-12-1-design-doc)."
          },
          {
            "question": "Months after cuongthai.com recorded ADR-0001 (Docker builds moved off the VPS after 6 GB VPS parallel builds hit OOM exit 137) and ADR-0002 (no push-to-deploy after competing runs caused schema drift), a teammate proposes re-enabling auto-deploy on main, editing ADR-0002 in place, and writing ADRs for small ESLint tweaks. Which practice is right?|||Nhiều tháng sau khi cuongthai.com ghi ADR-0001 (build Docker ngoài VPS sau khi build song song trên VPS 6 GB bị OOM exit 137) và ADR-0002 (bỏ push-to-deploy sau khi chạy đua làm lệch schema), một đồng đội muốn bật lại auto-deploy khi push main, sửa đè tệp ADR-0002, và mở ADR cho chỉnh sửa ESLint nhỏ. Cách vận hành nào đúng?",
            "options": [
              "Apply Chesterton's Fence (read ADR-0002's Context/Trigger first), skip cheap ESLint tweaks, keep Accepted ADRs append-only (2-way Supersedes + CI duplicate-ID check), and require an exclusive deploy lock + pinned SHA.|||Theo Hàng rào Chesterton (đọc Bối cảnh/Ngưỡng đổi ý ADR-0002 trước), bỏ qua chỉnh ESLint nhỏ, giữ ADR đã duyệt chỉ ghi thêm (Supersedes 2 chiều + CI chặn trùng mã) và đòi khoá deploy độc quyền + chốt SHA.",
              "Skip trivial ESLint tweaks and check ADR-0002's Reversibility Trigger first, but edit ADR-0002 directly in place so only active rules remain and rely on Git conflicts to catch duplicate ADR numbers.|||Bỏ qua chỉnh ESLint nhỏ và đọc Ngưỡng đổi ý của ADR-0002 trước, nhưng sửa đè thẳng trong tệp ADR-0002 để chỉ giữ luật đang chạy và tin xung đột Git sẽ tự bắt trùng số hiệu ADR.",
              "Keep Accepted ADRs append-only with 2-way Supersedes links and CI duplicate-ID checks, but write a formal ADR for every ESLint tweak and rely on GitHub Actions concurrency: alone to serialize deploys.|||Giữ ADR đã duyệt chỉ ghi thêm có Supersedes 2 chiều và CI chặn trùng mã, nhưng viết ADR chính thức cho từng chỉnh ESLint nhỏ và chỉ dựa vào concurrency: của GitHub Actions để khoá deploy.",
              "Keep ADRs append-only with 2-way Supersedes links and enforce a single SHA-pinned deploy script, but omit Alternatives Considered and Reversibility Triggers because teammates can read old pull request threads later.|||Giữ ADR chỉ ghi thêm có Supersedes 2 chiều và dùng một script deploy chốt SHA, nhưng bỏ hai mục Phương án đã loại và Ngưỡng đổi ý vì sau này ai cần thì tự lội lại luồng pull request cũ."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(1) Why A is right: Chesterton's Fence prevents re-introducing past outages until the original constraints change (Reversibility Trigger); the classification matrix blocks ADR spam on cheap Two-Way Doors like ESLint; Accepted ADRs are append-only with 2-way Supersedes links plus a CI duplicate-ID check (Git merges 0006-a.md and 0006-b.md cleanly); and safe automation requires an exclusive deploy lock + pinned SHA.\n(2) Why B, C, and D fail:\n- B erases decision history by editing Accepted ADRs in place and misreads Git (different filenames with the same ID prefix never conflict).\n- C causes ADR spam on trivial Two-Way Doors and mistakes GitHub Actions concurrency: (which only queues/cancels jobs) for a deploy lock checking business invariants.\n- D strips out Alternatives Considered and Reversibility Triggers; old PR threads get buried, leaving future engineers with a bare verdict and no clear condition to revisit it.\n(3) Review: Lesson 12.2 (/courses/system-design/learn?lessonSlug=sysd-12-2-adr).|||(1) Vì sao A đúng: Hàng rào Chesterton ngăn gỡ chốt an toàn khi chưa hiểu lý do gốc (đối chiếu Ngưỡng đổi ý); ma trận phân loại chặn rác ADR cho cửa hai chiều rẻ như ESLint; ADR đã duyệt luôn chỉ ghi thêm kèm Supersedes 2 chiều và chốt CI chặn trùng mã (Git merge trơn 0006-a.md và 0006-b.md); còn tự động hoá an toàn cần khoá deploy độc quyền + chốt SHA.\n(2) Vì sao B, C và D sai:\n- B xoá mất lịch sử quyết định khi sửa đè ADR cũ và hiểu nhầm Git tự bắt trùng số hiệu giữa hai tệp khác tên.\n- C gây ngập rác ADR cho cửa hai chiều nhỏ và nhầm concurrency: của GitHub Actions (chỉ xếp hàng/huỷ job) với khoá kiểm bất biến nghiệp vụ.\n- D bỏ Phương án đã loại và Ngưỡng đổi ý; thảo luận PR cũ rất dễ chìm, khiến người đến sau chỉ thấy kết luận trụi mà không rõ khi nào được đổi.\n(3) Bài cần ôn: Bài 12.2 (/courses/system-design/learn?lessonSlug=sysd-12-2-adr)."
          },
          {
            "question": "A 4-engineer startup plans to split its app into 8 synchronous microservices before launch (where every request crosses all 8 services in series with independent failures), while letting all 8 share one PostgreSQL public schema with cross-module JOINs and FKs. Why does this backfire, and what should they do instead?|||Một startup 4 kỹ sư định tách ứng dụng thành 8 microservice gọi đồng bộ trước khi ra mắt (mỗi request đi nối tiếp qua đủ cả 8 dịch vụ, giả sử lỗi độc lập), nhưng vẫn cho cả 8 dùng chung một schema public PostgreSQL có JOIN và FK chéo nhau. Vì sao cách này phản tác dụng, và nên làm gì thay thế?",
            "options": [
              "Keep a Modular Monolith to avoid 8-hop availability loss and RPC latency, but leave all modules sharing one unrestricted PostgreSQL public schema with cross-module imports and foreign keys to ship faster now.|||Giữ Modular Monolith để tránh sụt sẵn sàng 8 chặng và độ trễ RPC, nhưng để mọi module dùng chung một schema public không phân quyền kèm import và khoá ngoại chéo nhau để ra tính năng nhanh hơn.",
              "Split into 4 synchronous microservices with separate PostgreSQL schemas, reasoning that if each service meets 99.9% SLO, a 4-hop serial path still stays at 99.9% availability with lower p99 than in-process calls.|||Tách thành 4 microservice đồng bộ có schema PostgreSQL riêng, lập luận rằng miễn từng dịch vụ đạt SLO 99,9% thì chuỗi nối tiếp 4 chặng vẫn giữ sẵn sàng 99,9% và p99 thấp hơn gọi trong RAM.",
              "Shared DB + split processes create a Distributed Monolith; 8 serial independent 99.9% hops drop to 99.2028% (~8x downtime) and spike p99; stay Modular Monolith with isolated DB schemas/roles + CI Fitness Function.|||Chung DB mà tách tiến trình tạo Distributed Monolith; 8 chặng nối tiếp 99,9% lỗi độc lập tụt còn 99,2028% (~8x downtime) và tăng p99; giữ Modular Monolith có schema/role riêng + CI Fitness Function.",
              "Extract all 8 microservices behind an API gateway right away so the repo matches Conway's Law ahead of future hiring, while keeping cross-service foreign keys in one public schema until queues are built.|||Tách luôn 8 microservice sau API gateway ngay từ đầu để kho mã khớp sẵn Định luật Conway đón đợt tuyển dụng tương lai, tạm giữ khoá ngoại xuyên dịch vụ trong chung schema public tới khi dựng hàng đợi."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) Why C is right: Splitting processes over one shared database builds a Distributed Monolith (network failure + coupled deploys). Under the stated premise—every request synchronously crosses all 8 services in series with independent failures—availability multiplies down to 99.9%^8 = 99.2028% (~344 min/mo, ~8x downtime), p99 spikes, and ops tax drains a 4-person team. Stay Modular Monolith with isolated PostgreSQL schemas/roles and a CI Fitness Function (B01 public API, B02 no cross-table SQL, B03 no cycles) until bottlenecks are measured.\n(2) Why A, B, and D fail:\n- A rots into a Big Ball of Mud because shared tables, cross-module imports, and foreign keys cement coupling before any future split.\n- B gets serial probability backwards: across 4 independent serial hops, availability drops to 99.9%^4 = 99.6006% (~4x downtime), never stays at 99.9%, and network hops raise p99.\n- D misapplies Conway's Law to a 4-person team (splitting ahead of hiring adds pure ops overhead) and keeping cross-service FKs in one public schema still creates a Distributed Monolith.\n(3) Review: Lesson 12.3 (/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro).|||(1) Vì sao C đúng: Tách tiến trình nhưng dùng chung bảng tạo ra Distributed Monolith (vừa gánh lỗi mạng vừa dính chặt deploy). Với giả thiết mọi request đi đồng bộ nối tiếp qua đủ cả 8 dịch vụ và lỗi độc lập nhau, độ sẵn sàng nhân tụt còn 99,9%^8 = 99,2028% (~344 phút/tháng, gấp ~8 lần downtime), p99 tăng vọt và thuế ops vắt kiệt đội 4 người. Hãy giữ Modular Monolith có schema/role PostgreSQL riêng và CI Fitness Function (B01 Public API, B02 cấm SQL chéo bảng, B03 cấm vòng lặp) tới khi đo thấy nút thắt thật.\n(2) Vì sao A, B và D sai:\n- A nhanh chóng biến thành Big Ball of Mud vì bảng chung, import chéo và khoá ngoại trói chặt các module.\n- B sai toán xác suất nối tiếp: qua 4 chặng độc lập, độ sẵn sàng tụt còn 99,9%^4 = 99,6006% (~4 lần downtime) chứ không giữ nguyên 99,9%, còn gọi qua mạng luôn tăng p99.\n- D áp sai Định luật Conway cho đội 4 người (tách đón đầu tuyển dụng chỉ gánh thêm thuế ops) và giữ khoá ngoại chung schema public vẫn là Distributed Monolith.\n(3) Bài cần ôn: Bài 12.3 (/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro)."
          },
          {
            "question": "EduHive's IoT sensor ingestion hits a measured bottleneck and must be extracted from the Modular Monolith into a standalone telemetry-svc with its own database. An engineer suggests either a 3-month Big Bang Rewrite or jumping straight to 50% live traffic on the new service. Which Strangler Fig plan extracts it safely?|||Luồng thu nhận cảm biến IoT của EduHive chạm nút thắt đo được và cần tách chọn lọc khỏi Modular Monolith sang telemetry-svc có CSDL riêng. Một kỹ sư đề xuất viết lại toàn bộ trong 3 tháng hoặc đổ thẳng 50% lưu lượng thật sang dịch vụ mới. Kế hoạch Strangler Fig nào tách an toàn?",
            "options": [
              "Put a Routing Facade in front, run async Shadow Parity (short timeout + catch, side-effects off) to 100% parity at 0% risk, roll consistent-key Canary + Kill-Switch, and reconcile event_id before cutover.|||Đặt Mặt tiền định tuyến, chạy Shadow Parity bất đồng bộ (timeout ngắn + catch, tắt tác dụng phụ) tới khớp 100%, mở Canary khoá nhất quán + Kill-Switch, rồi đối soát event_id trước khi cắt.",
              "Put a Routing Facade in front with Canary and Kill-Switch, but run Shadow Parity synchronously in the live request path and keep real alert emails enabled in shadow mode for realistic testing.|||Đặt Mặt tiền định tuyến kèm Canary và Kill-Switch, nhưng chạy Shadow Parity đồng bộ ngay trong luồng request sống và giữ nguyên gửi email cảnh báo thật ở nhánh shadow để kiểm thử giống thật nhất.",
              "Run async Shadow Parity with side-effects off and roll Canary with a Kill-Switch, but retire the old Monolith route immediately after a mid-Canary Kill-Switch fallback without reconciling split writes.|||Chạy Shadow Parity bất đồng bộ tắt tác dụng phụ và mở Canary có Kill-Switch, nhưng tắt luôn tuyến Monolith cũ ngay sau một lần bật Kill-Switch giữa chừng mà không đối soát dữ liệu đã bị ghi tách 2 kho.",
              "Avoid a 3-month Big Bang Rewrite using a Routing Facade, but skip Shadow Parity to save time and jump straight to 50% Canary, relying on the Kill-Switch whenever live users report boundary bugs.|||Tránh viết lại 3 tháng bằng Mặt tiền định tuyến, nhưng bỏ qua Shadow Parity cho nhanh để nhảy thẳng lên Canary 50%, dựa vào Kill-Switch quay lui mỗi khi người dùng thật báo lỗi biên."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(1) Why A is right: 4-phase Strangler Fig (Routing Facade -> async Shadow Parity with short timeout/catch and suppressed side-effects -> consistent-key Canary + Kill-Switch -> Cutover) catches boundary bugs (e.g., tempC > 40.0) at 0% user risk before live traffic, and reconciles split DB writes via event_id idempotency keys whenever Kill-Switch triggers.\n(2) Why B, C, and D fail:\n- B exposes live user latency/availability to the untested service by running Shadow synchronously and leaks duplicate real emails/webhooks (a very common mistake in shadow runs).\n- C loses events written to the Monolith during Kill-Switch fallback by cutting straight to Phase 4 without event_id reconciliation.\n- D skips Shadow Parity and jumps straight to 50% live traffic, exposing half of real users to undetected boundary bugs before parity is proven.\n(3) Review: Lesson 12.3 (/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro).|||(1) Vì sao A đúng: Strangler Fig 4 pha (Mặt tiền định tuyến -> Shadow Parity bất đồng bộ có timeout ngắn/catch và tắt tác dụng phụ -> Canary theo khoá nhất quán + Kill-Switch -> Cắt luồng) bắt sạch lỗi biên (như tempC > 40.0) ở 0% rủi ro khách trước khi đổ tải thật, và đối soát dữ liệu ghi tách 2 kho qua khoá luỹ đẳng event_id sau mỗi lần bật Kill-Switch.\n(2) Vì sao B, C và D sai:\n- B làm người dùng dính độ trễ/lỗi của dịch vụ mới khi chạy Shadow đồng bộ và gây gửi trùng email/webhook thật (lỗi rất hay gặp khi chạy shadow).\n- C làm mất sự kiện ghi về Monolith trong lúc bật Kill-Switch do cắt thẳng Pha 4 không đối soát event_id.\n- D bỏ qua Shadow Parity để nhảy thẳng 50% tải thật, đẩy một nửa người dùng vào lỗi biên chưa kịp kiểm chứng độ khớp.\n(3) Bài cần ôn: Bài 12.3 (/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro)."
          },
          {
            "question": "You must migrate a live, frequently updated 10M-row equipment_loans table to a new database without downtime. Uncapped INSERT...SELECT saturates IOPS, naive INSERT OR REPLACE backfill silently downgrades a live RETURNED (v2) row to BORROWED (v1), and hard DELETEs leave ghost rows in the new store. Which plan prevents all three?|||Bạn cần di chuyển bảng sống equipment_loans 10 triệu dòng (bị sửa/xoá liên tục) sang CSDL mới không downtime. Lệnh INSERT...SELECT không hãm tốc làm nghẽn IOPS, backfill INSERT OR REPLACE âm thầm hạ cấp dòng RETURNED (v2) về BORROWED (v1), còn hard DELETE để lại dòng ma ở kho mới. Kế hoạch nào chặn đúng cả ba?",
            "options": [
              "Run Phase 0 DB version, Dual-Write (Legacy = Primary), and throttled keyset backfill (<= 80% IOPS) with checkpoints, but write backfill via unconditional INSERT OR REPLACE and run only one-way Legacy-to-New checks.|||Chạy Pha 0 version tầng DB, Dual-Write (Kho cũ = Primary) và keyset backfill hãm tốc (<= 80% IOPS) có checkpoint, nhưng ghi backfill bằng INSERT OR REPLACE vô điều kiện và chỉ đối soát một chiều Kho cũ sang Kho mới.",
              "Use Version Guard (EXCLUDED.version > target.version), tombstones, and 2-way reconciliation, but paginate the 10M-row backfill via OFFSET/LIMIT without checkpoints or advisory locks at uncapped peak speed.|||Dùng Version Guard (EXCLUDED.version > target.version), dấu mộ và đối soát 2 chiều, nhưng phân trang backfill 10 triệu dòng bằng OFFSET/LIMIT không có checkpoint hay khoá tư vấn và chạy hết tốc độ giờ cao điểm.",
              "Run Phase 0 DB version, Dual-Write (1 Primary), keyset backfill (<= 80% IOPS, lock, checkpoints, Version Guard, tombstones), continuous 2-way reconciliation, Shadow/Canary Read + Circuit-Breaker, and Phase 5 (+ 5A rollback).|||Chạy Pha 0 version DB, Dual-Write (1 Primary), keyset backfill (<= 80% IOPS, khoá tư vấn, checkpoint, Version Guard, tombstone), đối soát 2 chiều liên tục, Shadow/Canary Read + Circuit-Breaker, và Pha 5 (+ 5A rollback).",
              "Throttle keyset backfill (<= 80% IOPS) with checkpoints, Version Guard, tombstones, and 2-way reconciliation, but let both DBs act as concurrent Primary Writers in Phase 2 and skip Phase 5A while promising instant rollback.|||Hãm tốc keyset backfill (<= 80% IOPS) có checkpoint, Version Guard, dấu mộ và đối soát 2 chiều, nhưng cho cả hai kho cùng làm Primary Writer ở Pha 2 và bỏ Pha 5A dù vẫn cam kết rollback tức thì."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) Why C is right: Phase 0 locks DB-level monotonic version across all writers; keyset backfill under <= 80% IOPS (including write amplification) with advisory lock + checkpoints protects live load and supports crash/resume; Version Guard (ON CONFLICT ... WHERE EXCLUDED.version > target.version) stops stale backfill from clobbering v2 to v1; tombstones + continuous 2-way reconciliation purge ghost rows; Shadow/Canary Read + Circuit-Breaker guards readers; and Phase 5A reverse dual-write preserves instant rollback.\n(2) Why A, B, and D fail:\n- A still clobbers live v2 rows via unconditional INSERT OR REPLACE and leaves ghost rows in New because one-way checks miss extra rows.\n- B degrades and skips/duplicates rows under OFFSET/LIMIT as live data changes, saturates IOPS with uncapped peak batches, and forces a full restart on crash without checkpoints or advisory locks.\n- D causes split-brain writes with two concurrent primaries and breaks rollback safety when Phase 5A reverse dual-write is off.\n(3) Review: Lesson 12.4 (/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration).|||(1) Vì sao C đúng: Pha 0 khoá tăng version đơn điệu ở tầng DB cho mọi đường ghi; keyset backfill dưới <= 80% IOPS (tính cả khuếch đại ghi) kèm khoá tư vấn + checkpoint vừa giữ tải sống vừa chạy tiếp được sau sập; Version Guard (ON CONFLICT ... WHERE EXCLUDED.version > target.version) chặn backfill cũ hạ cấp v2 về v1; tombstone + đối soát 2 chiều liên tục dọn dòng ma; Shadow/Canary Read + Circuit-Breaker bảo vệ người đọc; còn Pha 5A ghi kép ngược giữ đường rollback tức thì.\n(2) Vì sao A, B và D sai:\n- A vẫn bị backfill đè bản mới (INSERT OR REPLACE vô điều kiện) và bỏ sót dòng ma ở Kho mới do chỉ đối soát 1 chiều.\n- B dùng OFFSET/LIMIT nên chậm dần và lệch/sót dòng khi dữ liệu sống thay đổi, chạy không hãm tốc làm nghẽn IOPS, và không có checkpoint/khoá tư vấn thì sập giữa chừng phải chạy lại từ đầu.\n- D gây xung đột split-brain khi hai kho cùng là Primary và mất đường rollback khi tắt Pha 5A ghi kép ngược.\n(3) Bài cần ôn: Bài 12.4 (/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration)."
          },
          {
            "question": "During a feature-flag rollout, users flicker across reloads (Math.random()), two unrelated 25% flags hit the exact same 25% cohort, expired migration flags pile up, and an engineer suggests reusing a retired flag key (echoing Knight Capital 2012). Which flag design fixes all four?|||Trong đợt bật tính năng bằng feature flag, người dùng cứ F5 là chớp tắt (Math.random()), hai cờ 25% độc lập luôn trúng cùng một nhóm 25%, cờ di chuyển quá hạn chất đống, và một kỹ sư định tái sử dụng tên cờ đã nghỉ hưu (nhắc vụ Knight Capital 2012). Thiết kế nào sửa đúng cả bốn?",
            "options": [
              "Hash SHA-256(userId) % 10000 on the server with a CI Flag-Debt Linter, but omit per-flag salt so buckets stay uniform across flags and let QA Allowlist override Kill-Switch during incidents.|||Băm SHA-256(userId) % 10000 phía server kèm CI Flag-Debt Linter, nhưng bỏ muối riêng từng cờ để xô người dùng thống nhất mọi cờ và cho Allowlist của QA ghi đè Kill-Switch khi có sự cố.",
              "Evaluate server-side via SHA-256(flagKey:salt:userId) % 10000 (0 drops 10%->25%->50%, ~6.25% two-flag overlap), enforce Kill-Switch > Allowlist > % + Fail-Safe, and run CI Flag-Debt Linter (owner, TTL, ban retired reuse).|||Đánh giá phía server bằng SHA-256(flagKey:salt:userId) % 10000 (0 rơi 10%->25%->50%, giao 2 cờ ~6,25%), ép Kill-Switch > Allowlist > % + Fail-Safe, và chạy CI Flag-Debt Linter (chủ, TTL, cấm tái dùng cờ cũ).",
              "Use salted SHA-256 basis points with Kill-Switch > Allowlist and Fail-Safe Defaults, but allow browser ?flag_v2=1 query overrides for QA and recycle retired flag keys after expiry to keep config compact.|||Dùng SHA-256 có muối riêng từng cờ với Kill-Switch > Allowlist và Fail-Safe, nhưng cho trình duyệt truyền ?flag_v2=1 để QA thử tiện hơn và tái sử dụng tên cờ cũ sau khi hết hạn để bảng cấu hình gọn.",
              "Evaluate flags server-side with Kill-Switch > Allowlist and ban retired-key reuse in CI, but use Math.random() for ~6.25% two-flag overlap and default true (fail-open) if the flag store is unreachable.|||Đánh giá cờ phía server với Kill-Switch > Allowlist và cấm tái dùng cờ cũ trên CI, nhưng dùng Math.random() để hai cờ 25% giao ~6,25% và trả mặc định true (fail-open) khi kho cờ tạm mất kết nối."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(1) Why B is right: Salted SHA-256(flagKey:salt:userId) % 10000 prevents flicker, expands monotonically (0 drops from 10% -> 25% -> 50%), and keeps two 25% flags independent (~6.25% overlap); Kill-Switch > Allowlist > % with Fail-Safe Defaults stops broken configs from turning features on (like cuongthai.com keeping background AI jobs OFF by default); and CI Flag-Debt Linter enforces owner, TTL, and a permanent ban on reusing retired keys (Knight Capital 01/08/2012, SEC Release No. 34-70694).\n(2) Why A, C, and D fail:\n- A omits per-flag salt (causing 25% cohort collision instead of ~6.25%) and lets QA Allowlist bypass Kill-Switch during an incident.\n- C creates a client-side privilege bypass (?flag_v2=1) and repeats Knight Capital's exact retired-key reuse bug.\n- D makes users flicker on every reload with Math.random() and turns a brief config-store outage into an unsafe 100% rollout via fail-open (true).\n(3) Review: Lesson 12.4 (/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration).|||(1) Vì sao B đúng: Băm SHA-256(flagKey:salt:userId) % 10000 chống chớp tắt, mở rộng đơn điệu (0 user rơi khi tăng 10% -> 25% -> 50%) và giữ hai cờ 25% độc lập (~6,25% giao nhau); thứ tự Kill-Switch > Allowlist > % kèm Fail-Safe ngăn cấu hình hỏng tự bật tính năng (như AI nền mặc định TẮT ở cuongthai.com); và CI Flag-Debt Linter bắt buộc chủ sở hữu, TTL và cấm vĩnh viễn tái dùng tên cờ đã nghỉ hưu (Knight Capital 01/08/2012, SEC Release No. 34-70694).\n(2) Vì sao A, C và D sai:\n- A thiếu muối riêng từng cờ nên hai cờ 25% trùng trọn cùng một nhóm người thay vì ~6,25%, lại để Allowlist vượt mặt Kill-Switch.\n- C mở lỗ hổng giả mạo cờ từ trình duyệt (?flag_v2=1) và lặp đúng sai lầm tái sử dụng cờ cũ của Knight Capital.\n- D dùng Math.random() khiến người dùng chớp tắt mỗi lần F5 và đặt fail-open (true) biến sự cố mất kết nối kho cờ thành bật 100% ngoài ý muốn.\n(3) Bài cần ôn: Bài 12.4 (/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration)."
          },
          {
            "question": "You are assembling Milestone 12 (Design Doc, ADR-013, migration plan, and CI gates) for a 4-engineer team growing from one 6 GB VPS toward 50 universities (EduHive / FleetGrid scale). Which end-to-end governance plan aligns with all four gates of Chapter 12?|||Bạn đang chốt gói Mốc dự án 12 (Design Doc, ADR-013, kế hoạch di chuyển và cổng CI) cho đội 4 kỹ sư mở rộng từ một VPS 6 GB hướng tới 50 trường đại học (quy mô EduHive / FleetGrid). Kế hoạch quản trị kiến trúc trọn gói nào khớp đúng cả bốn cửa của Chương 12?",
            "options": [
              "Keep a Modular Monolith with <= 2,500-word Design Doc, append-only ADRs, Expand-Contract, and Strangler Fig Shadow Parity, but skip CI Fitness Function and Flag-Debt Linter and rely on verbal PR reminders.|||Giữ Modular Monolith với Design Doc <= 2.500 từ, sổ ADR chỉ ghi thêm, Expand-Contract và Strangler Fig Shadow Parity, nhưng bỏ CI Fitness Function lẫn Flag-Debt Linter và chỉ nhắc miệng trên PR.",
              "Automate Design Doc, ADR, and Flag-Debt linters with Expand-Contract and canary-only 5xx abort, but split the 4-person app into 6 synchronous microservices prematurely and skip Phase 5A while promising instant rollback.|||Tự động hoá linter Design Doc, ADR, Flag-Debt cùng Expand-Contract và Abort 5xx riêng canary, nhưng tách sớm app đội 4 người thành 6 microservice đồng bộ và bỏ Pha 5A dù vẫn hứa rollback tức thì.",
              "Stay Modular Monolith with CI Fitness Function and throttled 5-phase migration (<= 80% IOPS, Version Guard, 2-way reconciliation), but use global 5xx abort, rely on concurrency: as deploy lock, and leave backfill emails on.|||Giữ Modular Monolith có CI Fitness Function và di chuyển 5 pha (<= 80% IOPS, Version Guard, đối soát 2 chiều), nhưng dùng Abort 5xx toàn cục, coi concurrency: là khoá deploy và để nguyên email thật lúc backfill.",
              "Unify <= 2,500-word Design Doc + Expand-Contract (canary-only 5xx), append-only ADRs + SHA-pinned deploy lock, Modular Monolith + CI Fitness Function, and 5-phase migration + salted SHA-256 flags with CI linter.|||Gộp Design Doc <= 2.500 từ + Expand-Contract (5xx canary), sổ ADR chỉ ghi thêm + khoá deploy chốt SHA, Modular Monolith + CI Fitness Function, và di chuyển 5 pha + cờ SHA-256 có muối kèm CI linter."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "(1) Why D is right: Option D unifies all four Chapter 12 gates verified in Lab 12 (FleetGrid): Gate 1 concise Design Doc + Expand-Contract with canary-only 5xx abort; Gate 2 append-only ADRs (CI duplicate-ID + 2-way Supersedes) + exclusive SHA-pinned deploy lock; Gate 3 Modular Monolith + CI Fitness Function (B01/B02/B03) + selective Strangler Fig; and Gate 4 throttled 5-phase migration (<= 80% IOPS, Version Guard, 2-way reconciliation, Circuit-Breaker) + salted SHA-256 flags with CI Flag-Debt Linter.\n(2) Why A, B, and C fail:\n- A leaves module boundaries and retired-flag bans to human memory (the exact failure path to Big Ball of Mud and Knight Capital).\n- B burns 4-person capacity on premature 6-service ops tax and serial availability loss, while turning off Phase 5A reverse dual-write breaks any promise of instant zero-data-loss rollback.\n- C trips three operational traps: global 5xx dilutes canary bugs, GitHub Actions concurrency: is not a deploy lock, and live backfill emails leak external side-effects.\n(3) Review: Lessons 12.1-12.5 (/courses/system-design/learn?lessonSlug=sysd-12-5-lab).|||(1) Vì sao D đúng: Phương án D kết nối đủ cả 4 cửa kiểm chứng ở Lab 12 (FleetGrid): Cửa 1 Design Doc gọn + Expand-Contract có Abort 5xx riêng canary; Cửa 2 sổ ADR chỉ ghi thêm (CI chặn trùng + Supersedes 2 chiều) + khoá deploy độc quyền chốt SHA; Cửa 3 Modular Monolith + CI Fitness Function (B01/B02/B03) + Strangler Fig chọn lọc; và Cửa 4 di chuyển sống 5 pha (<= 80% IOPS, Version Guard, đối soát 2 chiều, Circuit-Breaker) + cờ SHA-256 có muối kèm CI Flag-Debt Linter.\n(2) Vì sao A, B và C sai:\n- A phó mặc ranh giới module và cấm tái dùng cờ cũ cho trí nhớ con người (đúng lối dẫn tới Big Ball of Mud và Knight Capital).\n- B vắt kiệt đội 4 người bằng thuế ops và sụt sẵn sàng khi tách sớm 6 microservice không có nút thắt đo được, còn tắt Pha 5A ghi kép ngược làm gãy cam kết rollback tức thì không mất dữ liệu.\n- C vướng 3 bẫy vận hành: 5xx toàn cục làm loãng lỗi canary, concurrency: của GitHub Actions không phải khoá deploy, và để nguyên email thật lúc backfill gây lộ tác dụng phụ.\n(3) Bài cần ôn: Các Bài 12.1-12.5 (/courses/system-design/learn?lessonSlug=sysd-12-5-lab)."
          }
        ]
      },
    },
  ],
};
