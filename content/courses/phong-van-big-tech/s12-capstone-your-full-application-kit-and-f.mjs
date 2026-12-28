/**
 * phong-van-big-tech — Chapter 12 — Capstone: your full application kit and five scored mock loops / Chương 12 — Dự án cuối khoá: bộ hồ sơ hoàn chỉnh và năm buổi phỏng vấn thử có chấm điểm
 * Mọi nhân vật, website và sự cố trong ví dụ (Minh, notes.example, TaskHub, LabFlow) là tưởng tượng.
 * GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 12 — Capstone: your full application kit and five scored mock loops|||Chương 12 — Dự án cuối khoá: bộ hồ sơ hoàn chỉnh và năm buổi phỏng vấn thử có chấm điểm",
  description: "Sẵn sàng nộp đơn thật cho công ty mục tiêu.",
  lessons: [
    {
      title: "12.1 — The kit: CV in English tailored to three target companies, portfolio, story bank, target list|||12.1 — Bộ hồ sơ: CV tiếng Anh may đo cho ba công ty mục tiêu, portfolio, kho câu chuyện, danh sách mục tiêu",
      slug: "pvbt-12-1-ho-so",
      type: "LESSON",
      isFreePreview: true,
      description: "Lắp ráp và kiểm toán chéo trọn bộ hồ sơ ứng tuyển 4 mảnh cho dự án cuối khoá: 3 bản CV tiếng Anh may đo theo tin tuyển dụng, portfolio (bản mẫu dùng dự án tưởng tượng của Minh), kho 12 câu chuyện gắn biên lai và danh sách công ty theo 3 bậc từ nguồn chính thức.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · Capstone: Application Kit</span>
<h2>Assemble and cross-audit your four-piece application kit — three tailored English CVs, a verifiable portfolio, a synced 12-story bank, and a tiered target list</h2>
<p class="lead">Everything you practiced from Section 0 through Chapter 11 now locks into one deliverable: your complete <strong>Application Kit</strong>. Instead of patching scattered documents the night before a deadline, this lesson walks you through auditing every single CV line against three real target job descriptions, structuring a 90-second verifiable portfolio anchored by <code>notes.example</code> and <code>TaskHub</code>, binding every CV claim to a receipt-backed story in your 12-story bank, and organizing a realistic three-tier target company list using official career portals only — so your kit is verified before you enter the five scored mock loops in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a>.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-1-1-cv">IT Interview Prep 1.1 (One-page technical CV)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">IT Interview Prep 1.3 (GitHub &amp; portfolio)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-5-lab-cv">IT Interview Prep 1.5 (Lab 1: three CV variants)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-10-2-ho-so">IT Interview Prep 10.2 (Capstone D1–D3)</a>, <a href="/courses/git/learn?lessonSlug=git-15-1-ho-so-github">Git &amp; GitHub 15.1 (GitHub profile as CV)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1 (NDA boundaries)</a>, and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-12-2-bang-chung-nang-luc">Solo Team Project 12.2 (Turning projects into proof)</a>: basic one-page layout, four-part bullets, ATS copy-paste tests, pinned GitHub repos, and basic NDA rules. Earlier in this course, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Lesson 1.6</a> covered big-tech resume screening and referral outreach, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> built your 12-story bank, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Lesson 10.4</a> designed your multi-year public track record. This capstone lesson does <strong>not</strong> repeat those basics — it focuses on <strong>cross-artifact integration: auditing all four pieces together so there are zero contradictions, zero orphan claims, zero NDA leaks, and a balanced three-tier target plan</strong>.</p></div>

<h3>1. The four-piece interlocking architecture of a big-tech application kit</h3>
<p><strong>Everyday analogy:</strong> imagine preparing a car for a long-distance inspection before entering a mountain rally. Having three brand-new tires and one flat tire does not give you "75% readiness" — the car still fails inspection at the starting line. A big-tech application kit works the same way. A sharp English CV gets you past screening, a verifiable portfolio convinces a skeptical hiring manager or referral contact, a synced 12-story bank survives five-layer behavioral follow-ups, and a tiered target list keeps you climbing safely from Outsourcing OJT to regional product companies and global big tech.</p>

<p>In big-tech and regional hiring, different reviewers inspect different slices of your kit, and their notes converge in one hiring packet. Here is how the four interlocking layers back each other up:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Piece 4 · Tiered Target List</span><span class="lz-v">A realistic ladder (Tier 1 OJT/Foundation → Tier 2 VN Product &amp; Shopee/Grab → Tier 3 Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta) built strictly from official career portals, mapped to your exact CV variant, referral path, and readiness gate.</span></div>
<div class="lz-layer"><span class="lz-k">Piece 3 · Synced 12-Story Bank</span><span class="lz-v">Twelve verifiable STAR+L stories with hard receipts mapped to Amazon Leadership Principles and multi-company cultures — where <strong>every single bullet on your 3 CVs binds to at least one Story ID</strong> so you can defend it under five-layer questioning.</span></div>
<div class="lz-layer"><span class="lz-k">Piece 2 · 90-Second Portfolio</span><span class="lz-v">Concise, NDA-safe engineering case studies for <code>notes.example</code>, <code>TaskHub</code>, and <code>LabFlow</code> — architecture, sample production incidents, guardrails, and honest trade-offs verifiable in under two minutes.</span></div>
<div class="lz-layer"><span class="lz-k">Piece 1 · 3 Tailored English CVs</span><span class="lz-v">One Master Bullet Bank rendered into three crisp one-page English PDFs tailored line-by-line to three target JDs (Tier 1 Intern, Tier 2 Regional Backend/SRE, Tier 3 Big-Tech SDE/AI Product) with zero date mismatches and zero invented skills.</span></div>
</div>

<p>Why do strong candidates fail even when each individual file looks decent on its own? Because of <strong>silent cross-artifact breaks</strong>:</p>
<table>
  <thead>
    <tr><th>Cross-link pair</th><th>What breaks silently</th><th>How companies catch it</th><th>Capstone guardrail</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>CV ↔ CV (3 variants)</strong></td><td>Editing three separate Word files causes graduation dates, titles, or tech stacks to drift apart.</td><td>Recruiter sees two versions in the ATS; post-offer background check flags date discrepancies.</td><td>Maintain <strong>one Master Bullet Bank</strong>; lock Education/Dates/Header identically across all three PDFs.</td></tr>
    <tr><td><strong>CV ↔ Portfolio</strong></td><td>CV highlights <code>TaskHub</code> agent leases, but GitHub/portfolio only shows an empty repo or dead tutorial clone.</td><td>Hiring manager clicks your link for 60 seconds and loses trust before scheduling a call.</td><td>Every project on your CV must have a live link or 6-section architecture/incident case study.</td></tr>
    <tr><td><strong>CV ↔ Story Bank</strong></td><td>CV includes a cool-sounding bullet (e.g., "built circuit breaker") with no prepared numbers, rejected alternatives, or incident timeline.</td><td>Interviewer picks that exact bullet for a 10-minute deep dive ("Why 10 minutes? What broke?").</td><td>Enforce the <strong>1 Bullet → ≥1 Story ID</strong> rule in automated audit before exporting PDF.</td></tr>
    <tr><td><strong>CV ↔ Target List</strong></td><td>Submitting a Tier-1 generic resume cold to 15 Tier-3 big-tech links before running mock loops.</td><td>Low screening conversion and potential re-application waiting periods per company policy.</td><td>Pair every target company with its official portal URL, exact tailored CV ID, and mock-readiness gate.</td></tr>
  </tbody>
</table>

<h3>2. Line-by-line English CV tailoring across three target companies</h3>
<p><strong>Everyday analogy:</strong> think of a chef who keeps one clean cold-storage pantry of verified fresh ingredients (your Master Bullet Bank). When cooking for three different customers — a weekday diner, a regional bistro, and a fine-dining tasting menu — the chef never invents fake ingredients on the menu. Instead, the chef selects and reorders the exact real ingredients that fit each guest's request.</p>

<p>Follow this five-step workflow whenever you assemble your three capstone CVs:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Freeze Master Facts</span><span class="lz-d">Write 8–10 verified English bullets strictly from real work you did (<code>notes.example</code>, <code>TaskHub</code>, <code>LabFlow</code>). Zero invented user counts or unmeasured percentages.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Parse 3 Target JDs</span><span class="lz-d">Split each JD into <em>Required</em> vs <em>Preferred</em> terms. Check which terms you genuinely proved in bullets vs Skills only vs honest gaps.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Swap Lens &amp; Order</span><span class="lz-d">Keep Education and dates identical; tailor only the 2-line Summary, Skills grouping, and top 5–6 bullets to mirror each target role.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run Line Auditor</span><span class="lz-d">Verify strong action verb, 70–230 char 2-line fit, concrete receipt, zero NDA/secret leaks, and valid Story ID on every bullet.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Export &amp; Copy-Paste</span><span class="lz-d">Export text-selectable 1-page PDFs (<code>Name_TargetRole_Company_CV.pdf</code>) and verify plain-text paste order for ATS readability.</span></div>
</div>

<h4>How one real engineering history adapts across all three tiers</h4>
<p>Notice how <strong>the exact same sample work</strong> from <code>notes.example</code>, <code>TaskHub</code>, and <code>LabFlow</code> tells three sharp, honest stories without changing a single fact:</p>
<table>
  <thead>
    <tr><th>Dimension</th><th>CV Variant A — Tier 1 (Outsourcing DevOps / Backend Intern)</th><th>CV Variant B — Tier 2 (Shopee / Grab Backend / SRE)</th><th>CV Variant C — Tier 3 (Amazon/AWS or Google SDE / AI Product)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>2-line Summary focus</strong></td><td>SE student (Node.js/TS + Spring Boot learning) operating a real VPS/Docker/Nginx platform; ready for OJT DevOps/Backend team workflow.</td><td>Backend &amp; operations-minded engineer running production Express/PostgreSQL/Redis on Docker/Nginx with smoke-tests, deploy locks, and agent heartbeats.</td><td>Software &amp; AI-product builder operating a multi-provider LLM gateway (failover, circuit breaker, cost caps) and AI worker lease system on live infrastructure.</td></tr>
    <tr><td><strong>Top-ranked bullets</strong></td><td>1. Offloaded Docker builds (6 GB VPS → 8-core/32 GB home host, no exit 137 / 7.6 GB cache).<br>2. Diagnosed ~7-min Alpine/musl Prisma 502 + 404 smoke-test.<br>3. Fixed push-to-main deploy races + weekly disk cron.<br>4. Added R2/email non-prod sandbox (64 files).<br>5. <code>LabFlow</code> capstone PostgreSQL/Express APIs.</td><td>1. Alpine/musl 502 root-cause + pre-push gate + 404 smoke-test.<br>2. Concurrency deploy race fix (500 / Exited 137).<br>3. Offloaded builds + VPS resource isolation.<br>4. Pinned deploy commit SHA (after a deploy script reading HEAD pushed 19 undeployed commits to GitHub).<br>5. <code>TaskHub</code> agent lease/heartbeat + 60s scanner.<br>6. Multi-provider LLM gateway failover &amp; breaker.</td><td>1. Multi-provider LLM gateway (OpenAI + Anthropic routes, 3-provider failover, 10-min 401/403 breaker / 30s probe, 2-tier daily cost caps).<br>2. Cloudflare 524 (~100–125s) streaming/background mitigation, dropped runaway <code>max_tokens</code> model, per-question rate limits, PDF extraction.<br>3. <code>TaskHub</code> AI agent leases + 60s expiry alerts.<br>4. Alpine/musl 502 + R2/email sandbox + <code>LabFlow</code>.</td></tr>
    <tr><td><strong>Honest gaps (NOT on CV)</strong></td><td>None for intern baseline (mark Spring Boot clearly as <em>learning</em>).</td><td><code>Kubernetes</code> — logged in Gap List (will study deeply in <a href="/courses/kubernetes">Kubernetes</a>, not faked on CV).</td><td><code>PyTorch</code>, large-scale <code>distributed</code> training — logged in Gap List (will build across the AI roadmap, never faked).</td></tr>
  </tbody>
</table>

<p>Below is Minh's example in English, showing how the header, summary, and top bullets shift cleanly across the three PDFs while preserving identical facts and graduation dates:</p>
<pre><code class="language-text">=== SHARED LOCKED HEADER (IDENTICAL ACROSS ALL 3 PDFS) ===
[YOUR FULL NAME]
Ho Chi Minh City, Vietnam | [phone] | [email] | github.com/[user] | linkedin.com/in/[user] | notes.example
EDUCATION: [Your University] — B.S. in Software Engineering (Expected Graduation: [Month Year])

(Bullets below belong to Minh, an invented candidate. Copy the structure, not the facts.)
=== VARIANT A: OUTSOURCING FIRM — DEVOPS / BACKEND INTERN (TIER 1) ===
SUMMARY: Software Engineering student (Node.js/TypeScript, PostgreSQL, Docker, Linux) self-operating
a live web platform behind Cloudflare and Nginx. Seeking a DevOps/Backend OJT internship.
TOP BULLETS:
- [S04] Migrated Docker image builds off a 6 GB RAM VPS onto an 8-core/32 GB home build host pushing
  to a container registry, eliminating parallel-build OOM (exit 137) and 7.6 GB cache growth on the PostgreSQL disk.
- [S01] Diagnosed a ~7-minute API 502 outage caused by building a Prisma glibc engine inside an
  Alpine/musl Dockerfile; added a pre-push compatibility gate and post-deploy HTTP 404 smoke-test.

=== VARIANT B: SHOPEE / GRAB — BACKEND / SRE NEW GRAD (TIER 2) ===
SUMMARY: Backend/SRE-focused Software Engineering student building and operating Node.js/TypeScript,
PostgreSQL, Redis, and Docker services with automated release gates and failure recovery.
TOP BULLETS:
- [S02] Eliminated concurrent push-to-main deploy races (HTTP 500 schema lag and Exited 137 orphan
  containers) by replacing auto-deploy with a single ordered manual deploy script and weekly disk-cleanup cron.
- [S05] Pinned the exact git commit SHA at deploy start after a deploy script reading HEAD pushed
  19 undeployed commits to GitHub, ensuring deployed container images match repository state.

=== VARIANT C: AMAZON / AWS OR GOOGLE — SDE / AI PRODUCT NEW GRAD (TIER 3) ===
SUMMARY: Software &amp; AI-application engineer operating a multi-provider LLM gateway with failover,
circuit breaking, and cost caps alongside a self-built Jira-style AI worker orchestrator (TaskHub).
TOP BULLETS:
- [S09] Engineered a multi-provider LLM gateway (OpenAI + Anthropic routes) with task-to-model routing,
  3-provider failover, a 10-min 401/403 circuit breaker (30s probe), and two-tier daily cost caps.
- [S08] Built an AI agent member inside TaskHub (self-built Jira-style tracker) using time-bounded task
  leases, heartbeats, and a 60-second scanner that flags expired leases as Blocked and alerts owners.
(Note: remove [S0x] tags before exporting final PDFs — keep tags only in your Master Bullet Bank!)</code></pre>

<h4>Run it step by step (Demo 1): 3-Company Line-by-Line CV Auditor (Node.js)</h4>
<p>Before exporting a single PDF, let code inspect every bullet for weak verbs, length overflow, missing concrete receipts, NDA/secret leaks, fake scale claims, orphan bullets without a backing Story ID, and JD keyword alignment. Run <code>node chay/pvbt-12-1-ho-so/01-cv-jd-line-auditor.mjs</code> on your machine (Node 22+):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-1-ho-so/01-cv-jd-line-auditor.mjs</span>
<span class="tok-comment">// Capstone tool 1: Line-by-line English CV auditor across 3 target companies</span>
<span class="tok-comment">// Checks: JD keyword match (without faking gaps), action verb + concrete evidence,</span>
<span class="tok-comment">// 1-page bullet length, NDA/secret/fake-claim safety, and CV-to-Story-Bank links.</span>

import assert from 'node:assert/strict';

const STRONG_VERBS = new Set([
  'architected', 'automated', 'built', 'configured', 'created', 'debugged',
  'deployed', 'designed', 'diagnosed', 'eliminated', 'engineered', 'hardened',
  'implemented', 'isolated', 'migrated', 'mitigated', 'monitored', 'optimized',
  'pinned', 'prevented', 'reduced', 'refactored', 'resolved', 'routed',
  'separated', 'shipped', 'tested', 'wrote',
]);

const UNSAFE_PATTERNS = [
  { code: 'NDA_IP_OR_HOST', re: /&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b|&#92;.internal&#92;b/i },
  { code: 'SECRET_TOKEN', re: /&#92;b(?:sk-live|ghp_|AKIA)[A-Za-z0-9_-]{6,}/ },
  { code: 'UNVERIFIED_PERCENT', re: /&#92;b(?:improv(?:e|ed|ing)|increas(?:e|ed|ing)|boost(?:ed|ing)?|faster)&#92;b[^.&#92;n]{0,35}&#92;b&#92;d{1,3}%/i },
  { code: 'VAGUE_FAKE_SCALE', re: /&#92;b(?:thousands of users|millions of requests|100k&#92;+ users|99&#92;.999% uptime)&#92;b/i },
];

const MASTER_BULLETS = {
  B_OPS_BUILD: {
    storyId: 'S04', project: 'notes.example',
    text: 'Migrated Docker image builds off a 6 GB RAM VPS onto an 8-core/32 GB home build host pushing to a container registry, eliminating parallel-build OOM (exit 137) and 7.6 GB cache growth on the PostgreSQL disk.',
  },
  B_OPS_RACE: {
    storyId: 'S02', project: 'notes.example',
    text: 'Eliminated concurrent push-to-main deploy races (HTTP 500 schema lag and Exited 137 orphan containers) by replacing auto-deploy with a single ordered manual deploy script and weekly disk-cleanup GitHub Actions cron.',
  },
  B_OPS_MUSL: {
    storyId: 'S01', project: 'notes.example',
    text: 'Diagnosed a ~7-minute API 502 outage caused by building a Prisma glibc engine inside an Alpine/musl Dockerfile; added a pre-push compatibility gate and post-deploy HTTP 404 smoke-test.',
  },
  B_OPS_SHA: {
    storyId: 'S05', project: 'notes.example',
    text: 'Pinned the exact git commit SHA at deploy start after a deploy script reading HEAD pushed 19 undeployed commits to GitHub, ensuring deployed container images match repository state.',
  },
  B_OPS_SANDBOX: {
    storyId: 'S07', project: 'notes.example',
    text: 'Isolated non-production Cloudflare R2 storage and email delivery behind an automatic test/dev sandbox after a local run wrote 64 test files to production and sent real outbound emails.',
  },
  B_AI_GATEWAY: {
    storyId: 'S09', project: 'notes.example',
    text: 'Engineered a multi-provider LLM gateway (OpenAI + Anthropic routes) with task-to-model routing, 3-provider failover, a 10-min 401/403 circuit breaker (30s probe), and two-tier daily cost caps.',
  },
  B_AI_COST_TIMEOUT: {
    storyId: 'S10', project: 'notes.example',
    text: 'Mitigated Cloudflare 524 (~100-125s) timeouts via streaming/background paths, removed a model ignoring max_tokens, and added per-question rate limits plus server-side PDF text extraction.',
  },
  B_TASKHUB_AGENT: {
    storyId: 'S08', project: 'TaskHub',
    text: 'Built an AI agent member inside TaskHub (self-built Jira-style tracker) using time-bounded task leases, heartbeats, and a 60-second scanner that flags expired leases as Blocked and alerts owners.',
  },
  B_LABFLOW_API: {
    storyId: 'S11', project: 'LabFlow',
    text: 'Designed PostgreSQL schema and Express/TypeScript REST APIs for lab room booking, equipment lending, and IoT sensor ingestion in the capstone team project (in progress; real team metrics tracked in repo).',
  },
  B_BAD_SAMPLE: {
    storyId: '', project: 'Draft',
    text: 'Responsible for helping improve backend performance by 85% for thousands of users on 10.20.4.18 with Docker.',
  },
};

const VALID_STORY_IDS = new Set([
  'S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12',
]);

function auditBullet(bulletId, bullet, storyIds) {
  const issues = [];
  const words = bullet.text.trim().split(/&#92;s+/);
  const firstWord = words[0].replace(/[^a-z]/gi, '').toLowerCase();
  if (!STRONG_VERBS.has(firstWord)) issues.push(&#96;WEAK_VERB("&#36;{words[0]}")&#96;);
  if (bullet.text.length &lt; 70 || bullet.text.length &gt; 230) issues.push(&#96;LENGTH_OUT_OF_RANGE(&#36;{bullet.text.length}c)&#96;);
  const hasConcreteReceipt = /&#92;b&#92;d+&#92;b|exit 137|502|524|404|401&#92;/403|smoke-test|sandbox|lease|in progress/i.test(bullet.text);
  if (!hasConcreteReceipt) issues.push('MISSING_CONCRETE_EVIDENCE');
  for (const p of UNSAFE_PATTERNS) if (p.re.test(bullet.text)) issues.push(p.code);
  if (!bullet.storyId || !storyIds.has(bullet.storyId)) issues.push('ORPHAN_BULLET_NO_STORY');
  return { bulletId, storyId: bullet.storyId || 'NONE', chars: bullet.text.length, pass: issues.length === 0, issues };
}
<span class="tok-comment">// Full script (TARGET_JDS, auditTailoredCV, 8 assertions, benchmark) lives in chay/pvbt-12-1-ho-so/01-cv-jd-line-auditor.mjs</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — your timing will vary):</p>
<div class="out">Unit tests: OK 8/8
--- BAD DRAFT CHECK ---
B_BAD_SAMPLE | pass=false | issues=WEAK_VERB("Responsible"), NDA_IP_OR_HOST, UNVERIFIED_PERCENT, VAGUE_FAKE_SCALE, ORPHAN_BULLET_NO_STORY
--- 3-COMPANY TAILORED CV AUDIT ---
[Tier 1 (OJT / Foundation)] Outsourcing firm (DevOps / Backend Intern)
  Bullets verified &amp; story-linked : 5/5 | Required JD coverage: 100%
  Proven inside bullets           : docker, postgresql, git, github actions, rest api
  In Skills only (strengthen)     : linux, nginx, node.js
  Required gaps (DO NOT FAKE)     : none
  Preferred gaps (log to Gap List): none
  Verdict                         : TAILORED_PASS
[Tier 2 (Regional Product)] Shopee / Grab (Backend / SRE New Grad)
  Bullets verified &amp; story-linked : 6/6 | Required JD coverage: 100%
  Proven inside bullets           : postgresql, docker, failover
  In Skills only (strengthen)     : redis, nginx, typescript, rest api, rate limits
  Required gaps (DO NOT FAKE)     : none
  Preferred gaps (log to Gap List): kubernetes
  Verdict                         : TAILORED_PASS
[Tier 3 (Global Big Tech)] Amazon / AWS or Google (SDE / AI Product New Grad)
  Bullets verified &amp; story-linked : 6/6 | Required JD coverage: 100%
  Proven inside bullets           : typescript, postgresql, docker, llm, failover, circuit breaker, cost caps, lease
  In Skills only (strengthen)     : none
  Required gaps (DO NOT FAKE)     : none
  Preferred gaps (log to Gap List): pytorch, distributed
  Verdict                         : TAILORED_PASS
Benchmark: 10,000 CV-vs-JD audits -&gt; tailored_pass=10000/10000 in 138.84 ms (macOS arm64, Node v26.8.1, single run).</div>

<p>Read two subtleties in that real output: first, the Tier-1 and Tier-2 reports flag terms sitting in <em>Skills only</em> (such as <code>linux</code>, <code>nginx</code>, <code>redis</code>, <code>rate limits</code>) — that immediately tells you which concrete facts you can pull from your real stack into a bullet if space permits. Second, <code>kubernetes</code>, <code>pytorch</code>, and <code>distributed</code> stay in <code>Preferred gaps</code> rather than getting pasted into your Skills section. Passing an ATS scan by listing a tool you cannot answer one debugging question about guarantees a fast rejection in the technical screen.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Maintaining three separate Word files or stuffing unlearned JD keywords into Skills.</strong> When you edit three independent CV files over two months, one file ends up saying "Expected 2027" while another says "Expected 2028," or a project timeline shifts by three months. Even worse, pasting "Kubernetes, Kafka, PyTorch" from a JD to chase a keyword score triggers a one-minute lethal probe ("Walk me through a pod CrashLoopBackOff you debugged"). Keep <strong>one Master Bullet Bank</strong>, freeze identical dates/education across all three variants, and move genuine skill gaps to your study backlog instead of your CV.</p></div>

<h3>3. A 90-second verifiable portfolio anchored by notes.example and TaskHub</h3>
<p><strong>Everyday analogy:</strong> a CV is the real-estate brochure; your portfolio is the <strong>pre-purchase home inspection report</strong>. Nobody buys a house from a brochure alone — they open the electrical panel, check under the sink for leaks, and ask what repairs were done after the last storm. When a hiring manager or referral contact clicks your portfolio link, they give you roughly 90 seconds to prove your systems are real, thoughtfully built, and honestly documented.</p>

<div class="note-ct"><p><strong>Minh's three anchor projects (an invented example — list your own in the same shape and never invent user counts):</strong></p>
<ul>
  <li><strong>Anchor 1 — <code>notes.example</code> (Live Production Web &amp; AI Platform):</strong> Cloudflare (DNS + proxy) → Nginx → Docker Compose on a single 6 GB RAM VPS (Next.js frontend, Express + TypeScript backend, PostgreSQL via Prisma, Redis, Cloudflare R2 media); Docker images built on an 8-core/32 GB home host and pulled to VPS; smoke-test blocking HTTP 404 stale deploys; weekly disk-cleanup cron; multi-provider LLM gateway (OpenAI + Anthropic vision route, task-to-model routing via env, 3-provider failover, 10-minute 401/403 circuit breaker with 30s probe, two-tier daily cost caps, background AI jobs OFF by default); plus sanitized postmortems of sample incidents (23/01 &amp; 26/01 deploy race, 10/03 Alpine/musl 502 ~7 min &amp; 1.8 GB disk, 15/04 SHA pin, 02/05 R2/email sandbox).</li>
  <li><strong>Anchor 2 — <code>TaskHub</code> (Jira-Style Project Management Tool with AI Agent Member):</strong> Built inside <code>notes.example</code> (see <a href="/courses/huong-dan-ct-work/learn?lessonSlug=ctw-11-ai-agent-tich-hop">CT Work 11 — AI assistant &amp; AI agent integration</a>); its AI agent claims tasks via a time-bounded <code>lease</code> and must send periodic <code>heartbeat</code> signals, while a 60-second scanner marks expired leases as <code>Blocked</code> and alerts the human owner. This single subsystem proves distributed failure handling and practical AI engineering far better than ten generic chatbot demos.</li>
  <li><strong>Anchor 3 — <code>LabFlow</code> (capstone Team Capstone — In Progress):</strong> Lab room booking, equipment lending, IoT sensor ingestion, and AI assistant. Document clearly as <em>In progress (capstone)</em> with your exact owned modules, schema decisions, and local test benchmarks — never invent production traffic numbers.</li>
</ul>
<p><em>Note on deeper companion tracks:</em> you will later deepen production internals, formal incident response, and ML pipelines in upcoming courses currently being written: <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, and <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>.</p></div>

<h4>The 6-section 90-second case-study structure</h4>
<p>Whether hosted on your portfolio landing page or a pinned public GitHub README, structure both <code>notes.example</code> and <code>TaskHub</code> in this exact six-node order so a busy engineer can scan from top to bottom without hunting:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Problem &amp; Hard Constraints</div><div class="lz-nsub">State what the system does and what limits forced real decisions (e.g., single 6 GB VPS, Cloudflare ~100–125s 524 limit, strict daily AI budget).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Clean Architecture View</div><div class="lz-nsub">One clear request/data flow diagram (Cloudflare → Nginx → Docker Compose → Express/Postgres/Redis/R2) — no internal IPs, hostnames, or credentials.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Three Key Engineering Decisions</div><div class="lz-nsub">Why home-host Docker builds over on-VPS builds? Why task-to-model env routing? Why lease + 60s scanner for TaskHub agents? Always name the trade-off.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sanitized Sample Incidents &amp; Guardrails</div><div class="lz-nsub">Two dated outages (e.g., 10/03 Alpine/musl 502; 02/05 R2/email sandbox) showing root cause and the automated check that prevents recurrence.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">What I Would Redesign at 10× Scale</div><div class="lz-nsub">Proves systems maturity: separate read/write DB replicas, external managed queue, multi-node container orchestration — clearly separated from what exists today.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Live Proof &amp; Reproducible Artifact</div><div class="lz-nsub">Live URL (<code>notes.example</code>), short architecture write-up link, and one clean public demo repo with passing tests anyone can run safely.</div></div></div>
</div>

<p>Copy-paste skeleton for your portfolio case study (English, NDA-safe, zero fabricated user counts):</p>
<pre><code class="language-text">&lt;!-- Invented example by Minh. Keep the headings, replace every fact with your own. --&gt;
# Case Study: notes.example &amp; TaskHub — Self-Operated Web &amp; AI Platform
Role: Sole Builder &amp; Operator | Stack: Next.js, Express/TypeScript, PostgreSQL (Prisma), Redis, Docker, Nginx, Cloudflare R2

## 1. System &amp; Real Constraints
- Production runs on a single 6 GB RAM VPS behind Cloudflare DNS/proxy and Nginx, with media on Cloudflare R2.
- Constraints: memory ceiling (parallel Docker builds previously triggered exit 137 OOM and 7.6 GB cache bloat),
  Cloudflare ~100-125s request timeout (HTTP 524), and strict daily LLM budget control.

## 2. Key Engineering Decisions (with Trade-offs)
- Off-VPS Build Pipeline: Build images on an 8-core/32 GB home host -&gt; push to registry -&gt; VPS pulls and swaps.
  Trade-off: depends on home build machine availability, but keeps VPS RAM/disk predictable for PostgreSQL.
- Multi-Provider LLM Gateway: Routes by task (not module) via env vars, 3-provider failover, 10-min 401/403
  circuit breaker (30s probe), two-tier daily cost caps, and background AI jobs OFF by default.
- TaskHub AI Agent Orchestration: Agent claims tasks with a time-bounded lease + heartbeat; a 60-second
  scanner flags expired leases as Blocked and alerts the owner instead of letting stuck tasks fail silently.

## 3. Real Incidents &amp; Permanent Guardrails (Sanitized)
- 2026-01-23 &amp; 2026-01-26: Concurrent push-to-main deploys raced (HTTP 500 schema lag / Exited 137) -&gt; replaced
  with one ordered manual deploy script and weekly GitHub Actions disk-cleanup cron.
- 2026-03-10: Wrong Dockerfile (Alpine/musl + Prisma glibc engine) caused ~7-min API 502 -&gt; added pre-push check
  and post-deploy HTTP 404 smoke-test.
- 2026-05-02: Dev/test run hit real R2 keys (64 test files + real emails) -&gt; added automatic non-prod sandbox.

## 4. What I Would Change at 10x Load
- Separate PostgreSQL onto managed primary + read replica, move build pipeline to ephemeral CI runners with
  immutable digest deploys, and isolate long-running AI agent workers behind a dedicated queue.</code></pre>

<h4>Run it step by step (Demo 2): Full-Kit Cross-Artifact Consistency &amp; Safety Auditor (Node.js)</h4>
<p>Even a sharp individual CV or README can hide cross-file contradictions. Run <code>node chay/pvbt-12-1-ho-so/02-kit-cross-consistency-auditor.mjs</code> to watch how the capstone auditor checks all four pieces <em>simultaneously</em> — catching 14 blockers on a flawed kit and verifying 0 blockers on a ready kit:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-1-ho-so/02-kit-cross-consistency-auditor.mjs</span>
<span class="tok-comment">// Capstone tool 2: Audits all 4 kit artifacts together:</span>
<span class="tok-comment">//   3 Tailored CVs &lt;-&gt; Portfolio &lt;-&gt; 12-Story Bank &lt;-&gt; Tiered Official Target List.</span>

import assert from 'node:assert/strict';

const OFFICIAL_PORTAL_HOSTS = new Set([
  'www.amazon.jobs', 'aws.amazon.com', 'www.google.com', 'careers.google.com',
  'careers.microsoft.com', 'jobs.careers.microsoft.com', 'www.apple.com',
  'www.nvidia.com', 'www.metacareers.com', 'careers.shopee.sg',
  'careers.shopee.vn', 'www.grab.careers', 'career.fpt-software.com',
]);

const LEAK_RE = /(?:&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b|AKIA[0-9A-Z]{16}|sk-live-[A-Za-z0-9]+|password&#92;s*=|Client&#92;s+[A-Z][a-z]+Corp)/i;

function auditFullKit(kit) {
  const blockers = [];
  const warnings = [];

  if (kit.cvs.length &lt; 3) blockers.push(&#96;CV_COUNT_LOW(&#36;{kit.cvs.length}/3)&#96;);
  const gradDates = new Set(kit.cvs.map((c) =&gt; c.expectedGrad));
  if (gradDates.size &gt; 1) blockers.push(&#96;DATE_MISMATCH_ACROSS_CVS(&#36;{[...gradDates].join(' vs ')})&#96;);

  const portfolioNames = new Set(kit.portfolio.map((p) =&gt; p.name));
  for (const required of ['notes.example', 'TaskHub']) {
    if (!portfolioNames.has(required)) blockers.push(&#96;PORTFOLIO_MISSING_ANCHOR(&#36;{required})&#96;);
  }
  for (const p of kit.portfolio) {
    if (!p.hasArchitectureNote || !p.hasIncidentOrTradeoff) blockers.push(&#96;PORTFOLIO_THIN_CASE_STUDY(&#36;{p.name})&#96;);
    if (LEAK_RE.test(p.publicSummary)) blockers.push(&#96;PORTFOLIO_NDA_OR_SECRET_LEAK(&#36;{p.name})&#96;);
    if (p.claimsUnverifiedUsers) blockers.push(&#96;PORTFOLIO_FAKE_USER_COUNT(&#36;{p.name})&#96;);
  }

  const storyIds = new Set(kit.stories.map((s) =&gt; s.id));
  if (kit.stories.length &lt; 12) blockers.push(&#96;STORY_BANK_UNDER_12(&#36;{kit.stories.length}/12)&#96;);
  for (const cv of kit.cvs) {
    for (const b of cv.bullets) {
      if (!portfolioNames.has(b.project)) blockers.push(&#96;CV_PROJECT_NOT_IN_PORTFOLIO(&#36;{cv.id}:&#36;{b.project})&#96;);
      if (!storyIds.has(b.storyId)) blockers.push(&#96;CV_BULLET_NO_BACKING_STORY(&#36;{cv.id}:&#36;{b.storyId})&#96;);
      if (LEAK_RE.test(b.text)) blockers.push(&#96;CV_NDA_OR_SECRET_LEAK(&#36;{cv.id})&#96;);
    }
  }

  const tiers = new Set(kit.targets.map((t) =&gt; t.tier));
  for (const reqTier of [1, 2, 3]) if (!tiers.has(reqTier)) blockers.push(&#96;TARGET_LIST_MISSING_TIER(&#36;{reqTier})&#96;);
  for (const t of kit.targets) {
    let host = 'INVALID_URL';
    try { host = new URL(t.officialUrl).hostname; } catch {}
    if (!OFFICIAL_PORTAL_HOSTS.has(host)) blockers.push(&#96;UNOFFICIAL_CAREER_SOURCE(&#36;{t.company}:&#36;{host})&#96;);
    if (!t.tailoredCvId || !kit.cvs.some((c) =&gt; c.id === t.tailoredCvId)) blockers.push(&#96;TARGET_WITHOUT_TAILORED_CV(&#36;{t.company})&#96;);
  }
  return { status: blockers.length === 0 ? 'KIT_VERIFIED_READY_FOR_MOCKS' : 'KIT_BLOCKED_FIX_ISSUES', blockers, warnings };
}
<span class="tok-comment">// Full sample kits (FLAWED_KIT, READY_KIT) &amp; 8 assertions live in chay/pvbt-12-1-ho-so/02-kit-cross-consistency-auditor.mjs</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">Unit tests: OK 8/8
FLAWED_KIT -&gt; KIT_BLOCKED_FIX_ISSUES (14 blockers)
  [BLOCK] CV_COUNT_LOW(2/3)
  [BLOCK] DATE_MISMATCH_ACROSS_CVS(2028-05 vs 2027-12)
  [BLOCK] PORTFOLIO_MISSING_ANCHOR(TaskHub)
  [BLOCK] PORTFOLIO_THIN_CASE_STUDY(notes.example)
  [BLOCK] PORTFOLIO_NDA_OR_SECRET_LEAK(notes.example)
  [BLOCK] PORTFOLIO_FAKE_USER_COUNT(notes.example)
  [BLOCK] STORY_BANK_UNDER_12(2/12)
  [BLOCK] CV_NDA_OR_SECRET_LEAK(CV_OUT)
  [BLOCK] CV_PROJECT_NOT_IN_PORTFOLIO(CV_OUT:SecretApp)
  [BLOCK] CV_BULLET_NO_BACKING_STORY(CV_OUT:S99)
  [BLOCK] TARGET_LIST_MISSING_TIER(1)
  [BLOCK] TARGET_LIST_MISSING_TIER(2)
  [BLOCK] UNOFFICIAL_CAREER_SOURCE(Google:random-forum-rumor.example)
  [BLOCK] TARGET_WITHOUT_TAILORED_CV(Google)
READY_KIT  -&gt; KIT_VERIFIED_READY_FOR_MOCKS (0 blockers, 0 warnings)
  Verified CVs: 3 | Anchored Portfolio Projects: 3 | Stories: 12 (10 hard receipts + 2 capstone placeholders) | Official Targets: 6 across Tiers 1-3</div>

<h3>4. Syncing your 12-story bank and tiered target company list (official sources only)</h3>
<p><strong>Everyday analogy:</strong> mountaineers do not jump from sea level straight to an 8,000-meter summit in one morning; they establish Base Camp, acclimatize at Camp 2, and only attempt the summit once their oxygen gear is tested. Your <strong>tiered target company list</strong> is that acclimatization ladder, and your <strong>12-story bank</strong> is the verified logbook you carry at every camp.</p>

<h4>Cross-binding your CV bullets to your 12-story bank</h4>
<p>In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> you built the 12-story matrix. Now bind it directly to the three CVs so no bullet stands unsupported. Remember: always verify the exact wording of Amazon's Leadership Principles directly on <a href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">amazon.jobs</a>:</p>
<table>
  <thead>
    <tr><th>Story cluster</th><th>Sample anchor event (from <code>notes.example</code> / <code>TaskHub</code> / <code>LabFlow</code>)</th><th>Which CV variants feature it</th><th>Primary interview signal &amp; principles</th></tr>
  </thead>
  <tbody>
    <tr><td><code>S01–S03</code></td><td>Alpine/musl Prisma 502 (~7 min, 10/03) · Push-to-main deploy races (23/01 &amp; 26/01) · Stale build 404 smoke-test (22/01)</td><td>CV A (Tier 1), CV B (Tier 2), CV C (Tier 3)</td><td>Dive Deep · Insist on the Highest Standards · Blameless SRE debugging</td></tr>
    <tr><td><code>S04–S07</code></td><td>Off-VPS builds (6 GB VPS exit 137 / 7.6 GB cache / 1.8 GB disk) · SHA pin (19 commits, 15/04) · Desktop release lock (11 bumps, 11–12/03) · R2/email sandbox (64 files, 02/05)</td><td>CV A (Tier 1), CV B (Tier 2)</td><td>Ownership · Frugality · Invent and Simplify · Operational safety</td></tr>
    <tr><td><code>S08</code></td><td><code>TaskHub</code> AI agent task <code>lease</code> + <code>heartbeat</code> + 60-second stale-lease <code>Blocked</code> scanner</td><td>CV B (Tier 2), CV C (Tier 3)</td><td>Invent and Simplify · Bias for Action · Distributed reliability &amp; AI systems</td></tr>
    <tr><td><code>S09–S10</code></td><td>Multi-provider LLM gateway (3-provider failover, 10-min 401/403 circuit breaker, 2-tier cost caps) · Hidden agent tokens / <code>reasoning_tokens</code>, runaway <code>max_tokens</code>, Cloudflare 524 (~100–125s), PDF extraction</td><td>CV B (Tier 2), CV C (Tier 3)</td><td>Frugality · Are Right, A Lot · Dive Deep · Production AI engineering</td></tr>
    <tr><td><code>S11–S12</code></td><td><code>LabFlow</code> team schema/API decisions &amp; cross-role conflict/trade-offs (fill with <code>[your real verified team numbers]</code> as capstone completes)</td><td>CV A (Tier 1), CV C (Tier 3)</td><td>Earn Trust · Have Backbone; Disagree and Commit · Collaboration / Googleyness</td></tr>
  </tbody>
</table>

<h4>Your tiered target company list (official sources only)</h4>
<p>Build your master spreadsheet with exactly three tiers matching your multi-year ladder (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a> → <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">10.2</a> → <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">10.3</a>). Never base company rules, level titles, or salary expectations on forum rumors — check each official portal directly, and keep any crowd-sourced sites (such as <code>levels.fyi</code>) strictly labeled as unofficial self-reported data:</p>
<table>
  <thead>
    <tr><th>Tier &amp; Horizon</th><th>Target companies &amp; official portals</th><th>Target role &amp; CV variant</th><th>Readiness gate before applying</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Tier 1 — Launchpad (Now – Month 6)</strong></td><td>Outsourcing firm (OJT / Intern DevOps or Backend) + selected Vietnamese engineering teams (verify open tracks directly on official company career sites)</td><td>DevOps / Backend Intern · <strong>CV Variant A</strong></td><td>Kit passes Demo 1 &amp; Demo 2 with 0 blockers; 1–2 timed mocks in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">12.2</a></td></tr>
    <tr><td><strong>Tier 2 — Regional Product (Months 6–24)</strong></td><td>Vietnamese product companies · Shopee (<code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>) · Grab (<code>grab.careers</code>)</td><td>Backend / SRE / AI Product Engineer · <strong>CV Variant B</strong></td><td>Real internship/first-job receipts added; timed medium coding + 45-min design &amp; SRE mocks passed</td></tr>
    <tr><td><strong>Tier 3 — Global Big Tech (Months 18–48+ or University Recruiting when ready)</strong></td><td>Amazon / AWS (<code>amazon.jobs</code>, <code>aws.amazon.com/careers</code>) · Google (<code>google.com/about/careers/applications/how-we-hire/</code>, <code>students/</code>) · Microsoft (<code>careers.microsoft.com</code>) · Apple (<code>apple.com/careers/us/</code>) · NVIDIA (<code>nvidia.com/en-us/about-nvidia/careers/university-recruiting/</code>) · Meta (<code>metacareers.com</code>)</td><td>SDE / SRE / Cloud Support / AI Engineer · <strong>CV Variant C</strong></td><td>All 5 scored mock loops in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">12.2</a> above readiness bar + warm referral contact identified before portal submission</td></tr>
  </tbody>
</table>

<h4>The simple math behind the kit gate and a balanced three-tier target list (intuition → hand math → NumPy)</h4>
<p>Why does a single weak pillar block the whole kit, and why does a balanced 3-tier list beat going "all-in on Tier 3 cold"? Let us check both with small hand arithmetic first, then confirm with Python/NumPy. All weights and per-tier response probabilities below are <strong>hypothetical instructional parameters</strong> — not official company pass rates.</p>
<ul>
  <li><strong>Part A — Kit Readiness with Hard Veto Gate:</strong> score your four pillars from <code>0</code> to <code>10</code>: <code>[CV_Fit, Portfolio_Proof, Story_Sync, Target_Plan]</code> with weights <code>w = [0.30, 0.25, 0.25, 0.20]</code> (sum = <code>1.00</code>). The weighted average is <code>R = 0.30·CV + 0.25·Port + 0.25·Story + 0.20·Target</code>. <strong>Hard Gate:</strong> if <code>safety_violations &gt; 0</code> (an NDA leak, secret, or fake metric) OR <code>min(pillar) &lt; 6.0</code>, the kit is <code>BLOCKED</code> regardless of average!
    <br><em>Hand check on three kits:</em>
    <ul>
      <li><strong>Kit A (Thin Portfolio):</strong> <code>[8.5, 4.0, 7.0, 7.5]</code>, 0 violations → <code>0.30×8.5 + 0.25×4.0 + 0.25×7.0 + 0.20×7.5 = 2.55 + 1.00 + 1.75 + 1.50 = 6.80/10</code>, yet <strong>BLOCKED</strong> because Portfolio <code>4.0 &lt; 6.0</code>.</li>
      <li><strong>Kit B (NDA Leak):</strong> <code>[8.5, 8.2, 8.6, 8.2]</code>, 1 NDA violation → <code>2.55 + 2.05 + 2.15 + 1.64 = 8.39/10</code>, yet <strong>BLOCKED</strong> by Safety Veto!</li>
      <li><strong>Kit C (Capstone Ready):</strong> <code>[8.2, 8.0, 8.4, 8.0]</code>, 0 violations → <code>2.46 + 2.00 + 2.10 + 1.60 = 8.16/10</code>, every pillar ≥ 6.0 and ≥ 7.5 overall → <strong>READY_FOR_CH12_2_MOCKS</strong>.</li>
    </ul>
  </li>
  <li><strong>Part B — Expected Interview Yield Across 12 Applications:</strong> if you send <code>n<sub>k</sub></code> independent applications to Tier <code>k</code> with hypothetical screen-pass chance <code>p<sub>k</sub></code>, expected interviews are <code>E[I] = Σ n<sub>k</sub>·p<sub>k</sub></code>, and the chance of getting at least one interview is <code>P(I ≥ 1) = 1 − Π (1 − p<sub>k</sub>)<sup>n<sub>k</sub></sup></code>.
    <br><em>Hand check:</em> sending 12 cold Tier-3 applications at hypothetical <code>p = 0.03</code> gives <code>E[I] = 12 × 0.03 = 0.36</code> and <code>P(I ≥ 1) = 1 − 0.97<sup>12</sup> ≈ 1 − 0.6938 = 30.62%</code> (nearly a 7-in-10 chance of zero interviews!). Splitting the exact same 12 applications into a balanced tailored/warm 3-tier wave (<code>4 Tier-1 at 0.45</code> + <code>5 Tier-2 at 0.18</code> + <code>3 Tier-3 at 0.10</code>) gives <code>E[I] = 1.80 + 0.90 + 0.30 = 3.00</code> interviews and <code>P(I ≥ 1) = 1 − (0.55<sup>4</sup> × 0.82<sup>5</sup> × 0.90<sup>3</sup>) = 1 − (0.0915 × 0.3707 × 0.7290) ≈ 97.53%</code>.</li>
</ul>

<h4>Run it step by step (Demo 3): Kit Readiness Gate &amp; 20,000-Trial Target-Wave Simulation (Python + NumPy)</h4>
<p>Run <code>.venv/bin/python chay/pvbt-12-1-ho-so/03-capstone-kit-readiness-math.py</code> (or <code>python3</code> in your local Python 3.11+ venv with <code>numpy</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-12-1-ho-so/03-capstone-kit-readiness-math.py</span>
<span class="tok-comment"># Part A: Weighted Kit Readiness Score with Hard Veto Gate (hand-check + NumPy)</span>
<span class="tok-comment"># Part B: Tiered Target List Interview-Yield Simulation (20,000 synthetic trials, seed=42)</span>
<span class="tok-comment"># All weights and per-tier probabilities are HYPOTHETICAL instructional models.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)
WEIGHTS = np.array([0.30, 0.25, 0.25, 0.20], dtype=float)
MIN_PILLAR_FLOOR = 6.0
READY_THRESHOLD = 7.5


def evaluate_kit_readiness(scores: np.ndarray, safety_violations: int = 0) -&gt; tuple[float, str, str]:
    arr = np.asarray(scores, dtype=float)
    weighted = float(arr @ WEIGHTS)
    if safety_violations &gt; 0:
        return round(weighted, 2), "BLOCKED_SAFETY_VETO", f"safety_violations={safety_violations}"
    min_val = float(np.min(arr))
    if min_val &lt; MIN_PILLAR_FLOOR:
        return round(weighted, 2), "BLOCKED_WEAKEST_PILLAR", f"min_pillar={min_val:.1f} &lt; {MIN_PILLAR_FLOOR:.1f}"
    if weighted &gt;= READY_THRESHOLD:
        return round(weighted, 2), "READY_FOR_CH12_2_MOCKS", "all_gates_passed"
    return round(weighted, 2), "NEEDS_POLISH", f"weighted={weighted:.2f} &lt; {READY_THRESHOLD:.2f}"


def exact_wave_metrics(counts: np.ndarray, probs: np.ndarray) -&gt; tuple[float, float]:
    exp_interviews = float(np.sum(counts * probs))
    p_zero = float(np.prod((1.0 - probs) ** counts))
    return round(exp_interviews, 4), round(1.0 - p_zero, 4)


def simulate_wave_strategies(n_trials: int = 20000, seed: int = 42):
    rng = np.random.default_rng(seed)
    strategies = [
        ("S1_All_Tier3_Cold (12 T3 cold)", np.array([0, 0, 12]), np.array([0.00, 0.00, 0.03])),
        ("S2_Untailored_Spray (4 T1 + 4 T2 + 4 T3 generic)", np.array([4, 4, 4]), np.array([0.15, 0.05, 0.02])),
        ("S3_Balanced_3Tier_Kit (4 T1 + 5 T2 + 3 T3 tailored/warm)", np.array([4, 5, 3]), np.array([0.45, 0.18, 0.10])),
    ]
    rows = []
    for name, counts, probs in strategies:
        ex_mean, ex_p1 = exact_wave_metrics(counts, probs)
        draws = np.zeros(n_trials, dtype=int)
        for n_k, p_k in zip(counts, probs):
            if n_k &gt; 0 and p_k &gt; 0:
                draws += rng.binomial(n=int(n_k), p=float(p_k), size=n_trials)
        rows.append((name, ex_mean, float(np.mean(draws)), ex_p1, float(np.mean(draws &gt;= 1)), float(np.mean(draws &gt;= 2))))
    return rows
<span class="tok-comment"># Full script with 6 unit tests and ASCII bar chart lives in chay/pvbt-12-1-ho-so/03-capstone-kit-readiness-math.py</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Python 3.14, NumPy 2.5.2, single run — your machine will differ):</p>
<div class="out">Unit tests: OK 6/6
--- PART A: KIT READINESS HAND-CHECK vs NUMPY ---
Kit_A_Thin_Portfolio   | weighted=6.80/10 | status=BLOCKED_WEAKEST_PILLAR   | min_pillar=4.0 &lt; 6.0
Kit_B_NDA_Leak         | weighted=8.39/10 | status=BLOCKED_SAFETY_VETO      | safety_violations=1
Kit_C_Capstone_Ready   | weighted=8.16/10 | status=READY_FOR_CH12_2_MOCKS   | all_gates_passed
--- PART B: 3-TIER TARGET LIST SIMULATION (20,000 synthetic trials, seed=42) ---
Note: per-tier probabilities are HYPOTHETICAL instructional parameters.
S1_All_Tier3_Cold (12 T3 cold)
  E[interviews]: exact=0.36, sim=0.36 | P(&gt;=1): exact=30.62%, sim=30.61% | P(&gt;=2):  4.87% | #########
S2_Untailored_Spray (4 T1 + 4 T2 + 4 T3 generic)
  E[interviews]: exact=0.88, sim=0.88 | P(&gt;=1): exact=60.78%, sim=60.79% | P(&gt;=2): 21.48% | ##################
S3_Balanced_3Tier_Kit (4 T1 + 5 T2 + 3 T3 tailored/warm)
  E[interviews]: exact=3.00, sim=2.99 | P(&gt;=1): exact=97.53%, sim=97.44% | P(&gt;=2): 85.69% | #############################
Elapsed: 17.93 ms (macOS arm64, Python 3.14, NumPy 2.5.2, single run).</div>

<p>On your own laptop with <code>pandas</code> and <code>matplotlib</code> installed, you can turn your real Target Company List CSV into a visual tier-readiness chart (note: this snippet is <strong>not executed in this lesson</strong> because the authoring machine does not install <code>pandas</code>/<code>matplotlib</code>; on your machine run <code>uv add pandas matplotlib</code> or <code>pip install pandas matplotlib</code> — its summary mirrors Demo 3 above):</p>
<pre><code class="language-python"><span class="tok-comment"># Optional personal tracker visualization (not executed in sandbox — requires pandas &amp; matplotlib)</span>
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("target_companies.csv")  <span class="tok-comment"># columns: company, tier, cv_variant, referral_status, ready</span>
summary = df.groupby(["tier", "ready"]).size().unstack(fill_value=0)
summary.plot(kind="bar", stacked=True, title="Application Kit Readiness by Target Tier")
plt.ylabel("Companies")
plt.tight_layout()
plt.savefig("target_readiness.png")</code></pre>

<h3>5. What if…? Common traps, bad-actor risks, and lessons from real incidents</h3>
<ul>
  <li><strong>What if you have no prior internship yet and <code>LabFlow</code> is still in progress?</strong> Put your live production evidence first: <code>notes.example</code> and <code>TaskHub</code> already prove real deployment, incident handling, and AI engineering. List <code>LabFlow</code> honestly with <code>In progress — capstone</code> and describe only the schema, APIs, and tests you actually shipped — never invent traffic numbers or future milestones as if they are finished.</li>
  <li><strong>What if a Tier-2 or Tier-3 JD mentions Kubernetes or Kafka and you have not operated them yet?</strong> Never add them to your CV to "beat ATS." Keep them in your Gap List, highlight what you <em>have</em> operated deeply (Docker Compose, Nginx, PostgreSQL, Redis, Cloudflare, GitHub Actions), and be ready to explain how container isolation, reverse proxies, and lease/heartbeat mechanics transfer cleanly when you learn Kubernetes on the job.</li>
  <li><strong>What if a recruiter or interviewer asks to see source code for <code>notes.example</code> or a future client project?</strong> Never share private production credentials or NDA-covered client repositories (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1</a>). Instead, share your clean public case-study README, sanitized postmortem write-up, and a small standalone public demo repo containing zero secrets.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaking secrets or faking scale inside a public portfolio, or firing off 50 cold applications before Lesson 12.2 mocks.</strong> Two mistakes destroy months of work in one afternoon: (1) pushing a portfolio repo that still holds a production API key, IP address, or fake "50,000 users" badge — one <code>git log</code> check or follow-up question ends your candidacy on integrity grounds; and (2) applying cold to every Tier-3 company right after finishing your PDFs before running the five scored mock loops in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a>, wasting your warmest referral contacts and potentially triggering re-application waiting windows.</p></div>

<div class="callout danger"><p><strong>🕵️ Bad-actor angle &amp; real incident lessons:</strong> an active job-search kit is a prime target for social engineering and supply-chain attacks. Scammers impersonate big-tech recruiters on LinkedIn or email to harvest personal data from CVs, or send a "portfolio review / coding assessment repo" whose install scripts steal browser cookies, SSH keys, and cloud tokens. Real-world supply-chain mechanics are documented publicly in the <strong>Ultralytics PyPI incident (December 2024, official PyPI blog 11/12/2024 — versions <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> compromised via GitHub Actions workflow + PyPI token)</strong>. Closer to home, the sample <strong><code>notes.example</code> incident on 02/05/2026</strong> showed how easily local dev/test keys hit production (leaving 64 test files on the live R2 bucket and firing real emails). <strong>Concrete defenses:</strong> never put national ID numbers, full home addresses, or birthdates on a CV; verify every recruiter email domain against the company's official career portal; run automated secret scans (like Demo 2) before publishing any portfolio README; and run unfamiliar take-home repos only inside a disposable container or VM with zero access to your SSH/cloud keys. For how honest engineering transparency looks in public, study the official <strong>GitLab.com January 31, 2017 database outage postmortem</strong> (published Feb 10, 2017) — clear timeline, exact technical cause, no blame, concrete prevention actions. Finally, use AI honestly when polishing your kit: asking AI to tighten English grammar on <em>your real verified bullets</em> is great practice; using AI to invent fake achievements or cheat during an OA or live interview leads to immediate disqualification.</p></div>

<h3>6. How companies actually review your kit</h3>
<p>Knowing who reads which piece — and in what order — explains why cross-artifact consistency matters so much:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">ATS &amp; Recruiter</span><span class="lz-d">Scans your tailored 1-page English CV in seconds for role fit, graduation window, location/work authorization, and verified technical signals.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Hiring Manager / Referral</span><span class="lz-d">Opens 1–2 links (<code>notes.example</code> / portfolio README) for ~90 seconds to verify sample engineering depth beyond generic buzzwords.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Interview Panel</span><span class="lz-d">Treats every CV bullet as a deep-dive prompt; interviewers write independent signal scorecards immediately after each round.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Committee &amp; Team Match</span><span class="lz-d">An independent hiring committee (or bar raiser) reviews the combined written packet holistically; teams match candidates after approval.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Background Check</span><span class="lz-d">After you accept an offer, a verification vendor confirms exact dates, school graduation status, and job titles against your CV.</span></div>
</div>
<p>Notice the big takeaway: in standardized big-tech hiring, <strong>one great coding round does not erase an unverifiable CV claim</strong>, and behavioral depth carries equal weight to technical execution. Keep every date, title, metric, and project claim 100% consistent from Stage 1 to Stage 5.</p>

<h3>7. What interviewers will ask</h3>
<p>Every item inside your application kit can become an opening interview question. Practice these four tiered questions out loud before moving to Lesson 12.2:</p>
<ul>
  <li><strong>Intern / OJT level — "Walk me through the strongest project on your CV in two minutes."</strong>
    <br><em>Model answer:</em> "My strongest project is <code>notes.example</code>, a live learning platform I built and operate on a 6 GB VPS behind Cloudflare and Nginx using Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, and Docker Compose. Two things pushed me beyond classroom coding: first, offloading Docker builds to an 8-core/32 GB home host after parallel builds hit exit 137 OOM and 7.6 GB cache bloat on the VPS; second, adding a pre-push compatibility check and 404 smoke-test after an Alpine/musl Dockerfile caused a seven-minute API 502 outage. I also built an internal tracker, <code>TaskHub</code>, with an AI worker using leases and heartbeats."
    <br><em>Follow-up "why" probe:</em> "Why did you move builds to a home machine instead of simply upgrading the VPS RAM?"
    <br><em>Common mistake:</em> Reciting every library in <code>package.json</code> instead of highlighting constraints, decisions, and real lessons.</li>
  <li><strong>Fresher / New Grad level — "Your CV mentions an AI agent lease and a 60-second scanner in TaskHub. Why not just run a background promise or cron job?"</strong>
    <br><em>Model answer:</em> "An in-memory promise disappears silently if the worker crashes or restarts mid-task, leaving a ticket stuck 'In Progress' forever. By storing a time-bounded <code>lease</code> in the database and requiring periodic <code>heartbeat</code> renewals, a 60-second scanner can detect expired leases reliably, mark the task <code>Blocked</code>, and alert the human owner so work never vanishes silently."
    <br><em>Follow-up "why" probe:</em> "What happens if the agent finishes its work right after the 60-second scanner marks the task Blocked?"
    <br><em>Common mistake:</em> Saying "I just thought leases sounded cool" without explaining crash-recovery semantics.</li>
  <li><strong>1–2 years (Regional Product / SRE) — "I noticed Kubernetes is in our preferred skills, not on your CV. How would you ramp up if you joined our team?"</strong>
    <br><em>Model answer:</em> "I deliberately left Kubernetes off my CV because I have operated Docker Compose, Nginx, Linux, and GitHub Actions in production rather than a production Kubernetes cluster. That said, the failure modes I debugged firsthand — container OOM <code>exit 137</code>, musl vs glibc image mismatches, concurrent deploy races, and post-deploy smoke-tests — map directly onto resource limits, image verification, rolling-update locks, and readiness probes. In my first 30 days I would pair on your existing manifests and run staging rollback drills before touching production."
    <br><em>Follow-up "why" probe:</em> "Tell me about a time a green build still broke production — what exact guardrail did you add?"
    <br><em>Common mistake:</em> Bluffing ("I watched a tutorial so I basically know Kubernetes") and failing the next follow-up question.</li>
  <li><strong>3+ years (Mid / SDE II / AI Product Engineer) — "You built a multi-provider LLM gateway with two-tier daily cost caps. What broke in real testing that surprised you most?"</strong>
    <br><em>Model answer:</em> "Two things surprised me when we measured real traffic instead of trusting list prices. First, a model that looked cheaper per single request became several times more expensive inside an agent tool-calling loop because the gateway wrapped thousands of hidden tokens per iteration — plus reasoning models billed unseen <code>reasoning_tokens</code>. Second, one model ignored <code>max_tokens</code> completely and returned responses dozens of times longer, breaking our budget ceiling until we removed it and enforced soft/hard daily caps with background AI jobs OFF by default."
    <br><em>Follow-up "why" probe:</em> "How do you prevent a burst of concurrent requests from racing past your hard daily cost cap?"
    <br><em>Common mistake:</em> Claiming "we cut AI costs by 70%" without a real measurement methodology or architectural explanation.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Create a capstone folder on your laptop (e.g., <code>capstone-kit/</code>) containing four files: <code>master-bullets.md</code>, <code>portfolio-case-study.md</code>, <code>story-bank-12.md</code>, and <code>target-companies.csv</code> (spanning Tier 1, Tier 2, and Tier 3 using official portal URLs only).</li>
  <li>Run <code>node chay/pvbt-12-1-ho-so/01-cv-jd-line-auditor.mjs</code> and adapt <code>MASTER_BULLETS</code> and <code>TARGET_JDS</code> with your own work and three real JDs you want to apply for. Move any genuine unlearned skills to your Gap List instead of faking them.</li>
  <li>Draft your own 6-section portfolio README (mark any unfinished project honestly as in-progress), then run <code>node chay/pvbt-12-1-ho-so/02-kit-cross-consistency-auditor.mjs</code> to verify zero date mismatches, zero orphan bullets, zero NDA/secret leaks, and zero fake user counts.</li>
  <li>Run <code>.venv/bin/python chay/pvbt-12-1-ho-so/03-capstone-kit-readiness-math.py</code>, score your own four pillars honestly, and confirm you clear both the <code>&gt;= 6.0</code> per-pillar floor and <code>0</code> safety violations.</li>
  <li>Export your three 1-page English PDFs, run the plain-text copy-paste ATS test on each PDF, and keep your timed coding warm on <code>/codelab</code> while scheduling your five scored mock loops in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a> (followed by your 90-day plan in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Lesson 12.3</a>). You can also align your track with <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, or <a href="/roadmap/ai-engineer">AI Engineer</a>.</li>
</ol><p><strong>Done when:</strong> <code>01-cv-jd-line-auditor.mjs</code> prints <code>TAILORED_PASS</code> on all three target variants (<code>OK 8/8</code>), <code>02-kit-cross-consistency-auditor.mjs</code> prints <code>KIT_VERIFIED_READY_FOR_MOCKS</code> with <code>0 blockers</code>, <code>03-capstone-kit-readiness-math.py</code> clears <code>READY_FOR_CH12_2_MOCKS</code> with <code>0</code> safety violations, and all three exported PDFs pass the plain-text paste check cleanly.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Application Kit</span><span class="v">The four synchronized artifacts — tailored CVs, verifiable portfolio, 12-story bank, and tiered target list — audited as one unit.</span></div>
  <div class="kv"><span class="k">Master Bullet Bank</span><span class="v">One verified source-of-truth file of real project bullets from which all tailored CV versions are drawn so facts never drift.</span></div>
  <div class="kv"><span class="k">Orphan Claim</span><span class="v">A CV bullet or skill that has no backing portfolio evidence or prepared STAR+L story to survive five-layer follow-up questioning.</span></div>
  <div class="kv"><span class="k">90-Second Case Study</span><span class="v">A concise, NDA-safe project write-up showing constraints, architecture, key trade-offs, and sanitized real incidents verifiable in under two minutes.</span></div>
  <div class="kv"><span class="k">Hard Veto Gate</span><span class="v">A strict readiness rule where one critical failure (an NDA leak, fake metric, or pillar below 6/10) blocks submission regardless of overall average.</span></div>
  <div class="kv"><span class="k">Tiered Target List</span><span class="v">A ladder of target companies (Tier 1 OJT → Tier 2 Regional Product → Tier 3 Global Big Tech) built strictly from official career portals.</span></div>
  <div class="kv"><span class="k">Background Check</span><span class="v">Post-offer verification of exact education dates, employment history, and titles — why dates and facts must stay identical across all CVs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Treat your CV, portfolio, 12-story bank, and tiered target list as one interlocking system — one silent contradiction or NDA leak can block the entire kit.</li>
  <li>Maintain a single Master Bullet Bank and tailor three crisp 1-page English CVs line-by-line to Tier 1, Tier 2, and Tier 3 JDs without ever faking unlearned keywords.</li>
  <li>Anchor your 90-second portfolio in sample engineering from <code>notes.example</code>, <code>TaskHub</code> (AI agent leases/heartbeats/60s scanner), and <code>LabFlow</code> (honestly scoped, zero fabricated user numbers).</li>
  <li>Bind every single CV bullet to at least one Story ID in your 12-story bank so every claim survives five-layer deep dives and aligns with official company cultures.</li>
  <li>Build your tiered target list exclusively from official career portals, protect your kit against recruiter phishing and secret leaks, and use a balanced multi-tier wave rather than cold-spraying Tier 3 alone.</li>
  <li>Do not spray applications immediately — carry your verified kit into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a> to stress-test it across five scored mock loops first.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire</span><span class="lc-sub">Official overview of Amazon's application, assessment, and interview loop stages for calibrating your Tier-3 target checklist.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Amazon — Leadership Principles (Official)</span><span class="lc-sub">Read the exact official wording of all principles before cross-mapping your 12-story bank and CV bullets.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official guide to Google's resume review, structured interviews, hiring committee, and team-matching workflow.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Official resume, preparation, and growth-mindset guidance straight from Microsoft's recruiting team.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🛒</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers (Official Portal)</span><span class="lc-sub">Official regional engineering job descriptions for tailoring your Tier-2 Backend, SRE, or AI Product CV.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚗</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Official Portal)</span><span class="lc-sub">Official regional tech roles and early-career tracks to anchor your Tier-2 target company list.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Free, practical reference on software engineering resumes, ATS checks, and structured big-tech preparation.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Gold-standard public engineering postmortem showing how honest, specific, blameless incident write-ups earn technical trust.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Dự án cuối khoá: Bộ hồ sơ</span>
<h2>Lắp ráp và kiểm toán chéo bộ hồ sơ 4 mảnh — ba bản CV tiếng Anh may đo, portfolio kiểm chứng được, kho 12 câu chuyện đồng bộ và danh sách công ty theo bậc</h2>
<p class="lead">Toàn bộ công sức bạn tích luỹ từ Mục 0 tới Chương 11 giờ được khoá chặt thành một sản phẩm duy nhất: <strong>Bộ hồ sơ ứng tuyển (Application Kit)</strong> hoàn chỉnh. Thay vì chắp vá tài liệu rời rạc ngay đêm trước hạn nộp, bài này dẫn bạn kiểm từng dòng CV tiếng Anh theo ba tin tuyển dụng mục tiêu thật, dựng một portfolio xác minh được trong 90 giây, buộc từng gạch đầu dòng CV vào một câu chuyện có biên lai trong kho 12 câu chuyện, và lập danh sách công ty theo 3 bậc chỉ dùng trang tuyển dụng chính thức — sẵn sàng bước vào năm buổi phỏng vấn thử có chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a>.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-1-cv">IT Interview Prep 1.1 (CV kỹ thuật một trang)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">IT Interview Prep 1.3 (GitHub &amp; portfolio)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-5-lab-cv">IT Interview Prep 1.5 (Lab 1: may đo 3 bản CV)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-10-2-ho-so">IT Interview Prep 10.2 (Sản phẩm D1–D3)</a>, <a href="/courses/git/learn?lessonSlug=git-15-1-ho-so-github">Git &amp; GitHub 15.1 (Hồ sơ GitHub như CV)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1 (NDA và ranh giới chia sẻ)</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-12-2-bang-chung-nang-luc">Solo Team Project 12.2 (Biến dự án thành bằng chứng năng lực)</a>: bố cục một trang, gạch đầu dòng 4 phần, phép thử sao chép–dán ATS, ghim kho GitHub và luật NDA cơ bản. Trong chính khoá này, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-6-lay-phong-van">Bài 1.6</a> đã đi sâu vòng lọc CV big tech và nhắn recruiter, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> đã dựng kho 12 câu chuyện có biên lai, và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-4-ho-so-cong-khai">Bài 10.4</a> đã xây chiến lược hồ sơ công khai nhiều năm. Bài dự án cuối khoá này <strong>không</strong> giảng lại phần nền đó — mà đi thẳng vào <strong>lắp ráp và kiểm toán chéo cả 4 mảnh cùng lúc để không có mâu thuẫn ngày tháng, không có dòng CV mồ côi, không rò NDA và có danh sách công ty theo 3 bậc hợp lý</strong>.</p></div>

<h3>1. Kiến trúc 4 mảnh khớp nhau của Bộ hồ sơ Big Tech</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy tưởng tượng bạn đưa chiếc xe đi đăng kiểm trước khi chạy đường đèo. Xe lắp ba lốp mới tinh nhưng một lốp xẹp lép không gọi là "đạt 75%" — xe vẫn bị chặn ngay ở vạch xuất phát. Bộ hồ sơ ứng tuyển vào công ty khu vực và big tech cũng vậy. CV tiếng Anh sắc giúp bạn qua vòng lọc, portfolio xác minh được thuyết phục quản lý tuyển dụng (hiring manager) hoặc người giới thiệu nội bộ (referral), kho 12 câu chuyện đồng bộ giúp bạn trụ vững trước câu hỏi đào sâu năm tầng, và danh sách công ty theo bậc giúp bạn leo từng trạm từ OJT tới công ty sản phẩm khu vực rồi big tech toàn cầu.</p>

<p>Ở quy trình tuyển chuẩn hoá, nhiều người chấm độc lập đọc các mảnh khác nhau của bộ hồ sơ rồi gộp nhận xét vào chung một hồ sơ trình hội đồng. Bốn tầng của bộ hồ sơ gánh nhau như sau:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mảnh 4 · Danh sách công ty theo bậc</span><span class="lz-v">Bậc thang thực tế (Bậc 1 OJT/Nền tảng → Bậc 2 Sản phẩm VN &amp; Shopee/Grab → Bậc 3 Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta) lấy hoàn toàn từ cổng tuyển dụng chính thức, gắn rõ bản CV tương ứng, kênh referral và ngưỡng sẵn sàng.</span></div>
<div class="lz-layer"><span class="lz-k">Mảnh 3 · Kho 12 câu chuyện đồng bộ</span><span class="lz-v">Mười hai câu chuyện STAR+L có biên lai kiểm chứng được, ghép với Amazon Leadership Principles và văn hoá nhiều hãng — trong đó <strong>mọi gạch đầu dòng trên cả 3 bản CV đều nối tới ít nhất một mã câu chuyện</strong> để bạn bảo vệ được khi bị hỏi xoáy năm tầng.</span></div>
<div class="lz-layer"><span class="lz-k">Mảnh 2 · Portfolio 90 giây</span><span class="lz-v">Các bài phân tích hệ thống (case study) gọn gàng, sạch NDA cho <code>notes.example</code>, <code>TaskHub</code> và <code>LabFlow</code> — gồm kiến trúc, sự cố mẫu, chốt phòng ngừa và đánh đổi kỹ thuật xác minh được dưới hai phút.</span></div>
<div class="lz-layer"><span class="lz-k">Mảnh 1 · 3 bản CV tiếng Anh may đo</span><span class="lz-v">Một Kho Gạch Đầu Dòng Gốc (Master Bullet Bank) xuất ra ba tệp PDF tiếng Anh 1 trang sắc nét, may đo từng dòng cho ba tin tuyển dụng mục tiêu (Bậc 1 Intern, Bậc 2 Backend/SRE khu vực, Bậc 3 SDE/AI Product big tech), tuyệt đối không lệch ngày tháng và không bịa kỹ năng.</span></div>
</div>

<p>Vì sao nhiều ứng viên giỏi vẫn gãy dù từng tệp riêng lẻ trông khá ổn? Vì những <strong>vết gãy chéo âm thầm</strong> giữa bốn mảnh:</p>
<table>
  <thead>
    <tr><th>Cặp mảnh cần khớp</th><th>Lỗi gãy âm thầm hay gặp</th><th>Công ty phát hiện ra bằng cách nào</th><th>Chốt chặn của dự án cuối khoá</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>CV ↔ CV (3 phiên bản)</strong></td><td>Sửa rời rạc 3 tệp Word khiến năm tốt nghiệp, chức danh hoặc công nghệ lệch nhau.</td><td>Recruiter thấy hai bản khác nhau trong ATS (hệ thống quản lý hồ sơ); bên kiểm tra lý lịch sau offer báo lệch ngày.</td><td>Giữ <strong>một Kho Gạch Đầu Dòng Gốc</strong>; khoá chặt phần Học vấn/Ngày tháng/Đầu trang giống hệt nhau trên cả 3 PDF.</td></tr>
    <tr><td><strong>CV ↔ Portfolio</strong></td><td>CV khoe agent <code>lease</code> trong <code>TaskHub</code>, nhưng bấm link GitHub/portfolio chỉ thấy kho trống hoặc bài chép tutorial bỏ dở.</td><td>Quản lý tuyển dụng bấm link xem 60 giây rồi mất niềm tin trước khi gọi phỏng vấn.</td><td>Mọi dự án ghi trên CV bắt buộc có link sống hoặc bài case study 6 phần kiến trúc/sự cố.</td></tr>
    <tr><td><strong>CV ↔ Kho câu chuyện</strong></td><td>CV có dòng nghe rất kêu (ví dụ "xây cầu dao 401/403") nhưng không chuẩn bị sẵn con số, phương án đã loại hay diễn biến sự cố.</td><td>Phỏng vấn viên chọn đúng dòng đó hỏi đào sâu 10 phút ("Sao lại nghỉ 10 phút? Hỏng chỗ nào?").</td><td>Ép luật <strong>1 dòng CV → ≥ 1 mã câu chuyện</strong> trong bộ kiểm tự động trước khi xuất PDF.</td></tr>
    <tr><td><strong>CV ↔ Danh sách mục tiêu</strong></td><td>Lấy một bản CV chung chung nộp nguội tới 15 link big tech Bậc 3 trước khi tập phỏng vấn thử.</td><td>Tỉ lệ qua vòng lọc thấp và có nguy cơ vướng thời gian chờ nộp lại theo quy định từng hãng.</td><td>Mỗi công ty mục tiêu phải gắn kèm URL cổng chính thức, mã bản CV may đo và ngưỡng điểm mock.</td></tr>
  </tbody>
</table>

<h3>2. Kiểm từng dòng CV tiếng Anh theo 3 tin tuyển dụng mục tiêu</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy nghĩ tới một đầu bếp giữ đúng một kho lạnh chứa nguyên liệu tươi có thật (Kho Gạch Đầu Dòng Gốc). Khi nấu cho ba nhóm khách khác nhau — quán cơm văn phòng, nhà hàng khu vực và tiệc nếm món chuẩn quốc tế — đầu bếp KHÔNG BAO GIỜ bịa món không có trong kho. Người đó chỉ chọn và sắp xếp lại đúng những nguyên liệu thật khớp nhất với yêu cầu của từng bàn.</p>

<p>Làm theo đúng quy trình năm bước này mỗi khi bạn dựng bộ 3 CV cuối khoá:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chốt dữ kiện gốc</span><span class="lz-d">Viết 8–10 gạch đầu dòng tiếng Anh đã kiểm chứng từ dự án thật. Không bịa số người dùng hay phần trăm tự nghĩ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bóc 3 tin tuyển dụng</span><span class="lz-d">Tách mỗi tin tuyển dụng (JD — Job Description) thành từ khoá <em>Bắt buộc</em> và <em>Ưu tiên</em>. Kiểm từ nào đã có trong gạch đầu dòng, từ nào mới nằm ở mục Kỹ năng, từ nào là khoảng trống thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đổi ống kính &amp; thứ tự</span><span class="lz-d">Giữ nguyên Học vấn và ngày tháng; chỉ may đo 2 dòng Tóm tắt, cách nhóm Kỹ năng và 5–6 gạch đầu dòng đứng đầu cho khớp đúng vị trí.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy máy kiểm từng dòng</span><span class="lz-d">Kiểm động từ mạnh, độ dài gọn 70–230 ký tự (vừa 2 dòng), biên lai cụ thể, sạch rò NDA/bí mật và có mã câu chuyện hợp lệ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Xuất PDF &amp; thử dán chữ</span><span class="lz-d">Xuất 3 tệp PDF 1 trang chọn được chữ (<code>HoTen_ViTri_CongTy_CV.pdf</code>) và làm phép thử sao chép–dán văn bản thuần kiểm ATS.</span></div>
</div>

<h4>Cùng một lịch sử kỹ thuật thật — ba ống kính may đo trung thực</h4>
<p>Hãy nhìn cách <strong></strong>cùng những việc Minh làm ở notes.example, TaskHub và LabFlow<code></code> kể ba câu chuyện sắc nét cho ba bậc công ty mà không cần tô hồng dù chỉ một con số:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Bản CV A — Bậc 1 (Outsourcing Intern DevOps / Backend)</th><th>Bản CV B — Bậc 2 (Shopee / Grab Backend / SRE)</th><th>Bản CV C — Bậc 3 (Amazon/AWS hoặc Google SDE / AI Product)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Trọng tâm Tóm tắt (2 dòng)</strong></td><td>Sinh viên SE (Node.js/TS + đang học Spring Boot) tự vận hành nền tảng web thật trên VPS/Docker/Nginx; sẵn sàng vào nhịp dự án OJT DevOps/Backend.</td><td>Kỹ sư hướng Backend &amp; vận hành chạy hệ Express/PostgreSQL/Redis trên Docker/Nginx có smoke-test, khoá tuần tự deploy và agent heartbeat.</td><td>Người xây sản phẩm phần mềm &amp; AI vận hành cổng LLM nhiều nhà cung cấp (dự phòng, cầu dao, trần chi phí) và bộ điều phối agent AI dùng lease trên hệ thống thật.</td></tr>
    <tr><td><strong>Các gạch đầu dòng ưu tiên lên đầu</strong></td><td>1. Chuyển build ảnh Docker khỏi VPS 6 GB sang máy nhà 8 nhân/32 GB (hết OOM <code>exit 137</code> &amp; phình 7,6 GB cache).<br>2. Chẩn đoán 502 ~7 phút do Alpine/musl + Prisma glibc và thêm smoke-test 404.<br>3. Sửa lỗi hai deploy đua nhau + cron dọn đĩa hằng tuần.<br>4. Hộp cát R2/email ngoài production (64 tệp).<br>5. API PostgreSQL/Express của <code>LabFlow</code>.</td><td>1. Gốc rễ sự cố 502 Alpine/musl + chốt kiểm trước đẩy + smoke-test 404.<br>2. Sửa deploy đồng thời đua nhau (500 / Exited 137).<br>3. Tách máy build + cô lập tài nguyên đĩa PostgreSQL trên VPS.<br>4. Chốt mã commit SHA khi deploy (sau sự cố script đọc HEAD đẩy 19 commit chưa deploy lên GitHub).<br>5. <code>TaskHub</code> agent lease/heartbeat + bộ quét 60 giây.<br>6. Chuỗi dự phòng &amp; cầu dao trên cổng LLM.</td><td>1. Cổng LLM nhiều nhà cung cấp (tuyến OpenAI + Anthropic ảnh, bảng việc→model qua biến môi trường, dự phòng 3 cổng, cầu dao 401/403 nghỉ 10 phút / dò 30 giây, trần tiền 2 mức).<br>2. Xử lý cắt kết nối Cloudflare 524 (~100–125 giây) bằng stream/chạy nền, loại model phớt lờ <code>max_tokens</code>, giới hạn theo câu hỏi, rút chữ PDF.<br>3. <code>TaskHub</code> agent lease + cảnh báo hết hạn 60 giây.<br>4. Sự cố 502 Alpine/musl + hộp cát R2/email + <code>LabFlow</code>.</td></tr>
    <tr><td><strong>Khoảng trống trung thực (KHÔNG ghi lên CV)</strong></td><td>Đủ nền cho intern (ghi rõ Spring Boot ở trạng thái <em>đang học</em>).</td><td><code>Kubernetes</code> — đưa vào Sổ Khoảng Trống (sẽ học kỹ ở <a href="/courses/kubernetes">Kubernetes</a>, không bịa trên CV).</td><td><code>PyTorch</code>, huấn luyện <code>distributed</code> quy mô lớn — đưa vào Sổ Khoảng Trống theo lộ trình AI, tuyệt đối không bịa.</td></tr>
  </tbody>
</table>

<p>Dưới đây là ví dụ tiếng Anh của Minh cho ba bản PDF — phần đầu và ngày tốt nghiệp khoá cứng giống hệt nhau, chỉ đổi ống kính ở Tóm tắt và các dòng dẫn đầu:</p>
<pre><code class="language-text">=== SHARED LOCKED HEADER (IDENTICAL ACROSS ALL 3 PDFS) ===
[YOUR FULL NAME]
Ho Chi Minh City, Vietnam | [phone] | [email] | github.com/[user] | linkedin.com/in/[user] | notes.example
EDUCATION: [Your University] — B.S. in Software Engineering (Expected Graduation: [Month Year])

(Bullets below belong to Minh, an invented candidate. Copy the structure, not the facts.)
=== VARIANT A: OUTSOURCING FIRM — DEVOPS / BACKEND INTERN (TIER 1) ===
SUMMARY: Software Engineering student (Node.js/TypeScript, PostgreSQL, Docker, Linux) self-operating
a live web platform behind Cloudflare and Nginx. Seeking a DevOps/Backend OJT internship.
TOP BULLETS:
- [S04] Migrated Docker image builds off a 6 GB RAM VPS onto an 8-core/32 GB home build host pushing
  to a container registry, eliminating parallel-build OOM (exit 137) and 7.6 GB cache growth on the PostgreSQL disk.
- [S01] Diagnosed a ~7-minute API 502 outage caused by building a Prisma glibc engine inside an
  Alpine/musl Dockerfile; added a pre-push compatibility gate and post-deploy HTTP 404 smoke-test.

=== VARIANT B: SHOPEE / GRAB — BACKEND / SRE NEW GRAD (TIER 2) ===
SUMMARY: Backend/SRE-focused Software Engineering student building and operating Node.js/TypeScript,
PostgreSQL, Redis, and Docker services with automated release gates and failure recovery.
TOP BULLETS:
- [S02] Eliminated concurrent push-to-main deploy races (HTTP 500 schema lag and Exited 137 orphan
  containers) by replacing auto-deploy with a single ordered manual deploy script and weekly disk-cleanup cron.
- [S05] Pinned the exact git commit SHA at deploy start after a deploy script reading HEAD pushed
  19 undeployed commits to GitHub, ensuring deployed container images match repository state.

=== VARIANT C: AMAZON / AWS OR GOOGLE — SDE / AI PRODUCT NEW GRAD (TIER 3) ===
SUMMARY: Software &amp; AI-application engineer operating a multi-provider LLM gateway with failover,
circuit breaking, and cost caps alongside a self-built Jira-style AI worker orchestrator (TaskHub).
TOP BULLETS:
- [S09] Engineered a multi-provider LLM gateway (OpenAI + Anthropic routes) with task-to-model routing,
  3-provider failover, a 10-min 401/403 circuit breaker (30s probe), and two-tier daily cost caps.
- [S08] Built an AI agent member inside TaskHub (self-built Jira-style tracker) using time-bounded task
  leases, heartbeats, and a 60-second scanner that flags expired leases as Blocked and alerts owners.
(Lưu ý: xoá nhãn [S0x] trước khi xuất PDF cuối — chỉ giữ nhãn trong Kho Gạch Đầu Dòng Gốc!)</code></pre>

<h4>Chạy thử từng bước (Demo 1): Bộ kiểm từng dòng CV theo 3 tin tuyển dụng (Node.js)</h4>
<p>Trước khi xuất một tệp PDF nào, hãy để chương trình rà từng gạch đầu dòng: động từ yếu, tràn độ dài 2 dòng, thiếu biên lai cụ thể, rò IP/bí mật NDA, khoe quy mô bịa, dòng mồ côi không có mã câu chuyện và độ khớp từ khoá JD. Chạy <code>node chay/pvbt-12-1-ho-so/01-cv-jd-line-auditor.mjs</code> trên máy bạn (Node 22+):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-1-ho-so/01-cv-jd-line-auditor.mjs</span>
<span class="tok-comment">// Công cụ cuối khoá 1: kiểm từng dòng CV tiếng Anh theo 3 công ty mục tiêu</span>
<span class="tok-comment">// Kiểm: khớp từ khoá JD (không bịa khoảng trống), động từ mạnh + biên lai thật,</span>
<span class="tok-comment">// độ dài gọn 1 trang, an toàn NDA/bí mật/số bịa và liên kết tới Kho Câu Chuyện.</span>

import assert from 'node:assert/strict';

const STRONG_VERBS = new Set([
  'architected', 'automated', 'built', 'configured', 'created', 'debugged',
  'deployed', 'designed', 'diagnosed', 'eliminated', 'engineered', 'hardened',
  'implemented', 'isolated', 'migrated', 'mitigated', 'monitored', 'optimized',
  'pinned', 'prevented', 'reduced', 'refactored', 'resolved', 'routed',
  'separated', 'shipped', 'tested', 'wrote',
]);

const UNSAFE_PATTERNS = [
  { code: 'NDA_IP_OR_HOST', re: /&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b|&#92;.internal&#92;b/i },
  { code: 'SECRET_TOKEN', re: /&#92;b(?:sk-live|ghp_|AKIA)[A-Za-z0-9_-]{6,}/ },
  { code: 'UNVERIFIED_PERCENT', re: /&#92;b(?:improv(?:e|ed|ing)|increas(?:e|ed|ing)|boost(?:ed|ing)?|faster)&#92;b[^.&#92;n]{0,35}&#92;b&#92;d{1,3}%/i },
  { code: 'VAGUE_FAKE_SCALE', re: /&#92;b(?:thousands of users|millions of requests|100k&#92;+ users|99&#92;.999% uptime)&#92;b/i },
];

const MASTER_BULLETS = {
  B_OPS_BUILD: {
    storyId: 'S04', project: 'notes.example',
    text: 'Migrated Docker image builds off a 6 GB RAM VPS onto an 8-core/32 GB home build host pushing to a container registry, eliminating parallel-build OOM (exit 137) and 7.6 GB cache growth on the PostgreSQL disk.',
  },
  B_OPS_RACE: {
    storyId: 'S02', project: 'notes.example',
    text: 'Eliminated concurrent push-to-main deploy races (HTTP 500 schema lag and Exited 137 orphan containers) by replacing auto-deploy with a single ordered manual deploy script and weekly disk-cleanup GitHub Actions cron.',
  },
  B_OPS_MUSL: {
    storyId: 'S01', project: 'notes.example',
    text: 'Diagnosed a ~7-minute API 502 outage caused by building a Prisma glibc engine inside an Alpine/musl Dockerfile; added a pre-push compatibility gate and post-deploy HTTP 404 smoke-test.',
  },
  B_OPS_SHA: {
    storyId: 'S05', project: 'notes.example',
    text: 'Pinned the exact git commit SHA at deploy start after a deploy script reading HEAD pushed 19 undeployed commits to GitHub, ensuring deployed container images match repository state.',
  },
  B_OPS_SANDBOX: {
    storyId: 'S07', project: 'notes.example',
    text: 'Isolated non-production Cloudflare R2 storage and email delivery behind an automatic test/dev sandbox after a local run wrote 64 test files to production and sent real outbound emails.',
  },
  B_AI_GATEWAY: {
    storyId: 'S09', project: 'notes.example',
    text: 'Engineered a multi-provider LLM gateway (OpenAI + Anthropic routes) with task-to-model routing, 3-provider failover, a 10-min 401/403 circuit breaker (30s probe), and two-tier daily cost caps.',
  },
  B_AI_COST_TIMEOUT: {
    storyId: 'S10', project: 'notes.example',
    text: 'Mitigated Cloudflare 524 (~100-125s) timeouts via streaming/background paths, removed a model ignoring max_tokens, and added per-question rate limits plus server-side PDF text extraction.',
  },
  B_TASKHUB_AGENT: {
    storyId: 'S08', project: 'TaskHub',
    text: 'Built an AI agent member inside TaskHub (self-built Jira-style tracker) using time-bounded task leases, heartbeats, and a 60-second scanner that flags expired leases as Blocked and alerts owners.',
  },
  B_LABFLOW_API: {
    storyId: 'S11', project: 'LabFlow',
    text: 'Designed PostgreSQL schema and Express/TypeScript REST APIs for lab room booking, equipment lending, and IoT sensor ingestion in the capstone team project (in progress; real team metrics tracked in repo).',
  },
  B_BAD_SAMPLE: {
    storyId: '', project: 'Draft',
    text: 'Responsible for helping improve backend performance by 85% for thousands of users on 10.20.4.18 with Docker.',
  },
};

const VALID_STORY_IDS = new Set([
  'S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12',
]);

function auditBullet(bulletId, bullet, storyIds) {
  const issues = [];
  const words = bullet.text.trim().split(/&#92;s+/);
  const firstWord = words[0].replace(/[^a-z]/gi, '').toLowerCase();
  if (!STRONG_VERBS.has(firstWord)) issues.push(&#96;WEAK_VERB("&#36;{words[0]}")&#96;);
  if (bullet.text.length &lt; 70 || bullet.text.length &gt; 230) issues.push(&#96;LENGTH_OUT_OF_RANGE(&#36;{bullet.text.length}c)&#96;);
  const hasConcreteReceipt = /&#92;b&#92;d+&#92;b|exit 137|502|524|404|401&#92;/403|smoke-test|sandbox|lease|in progress/i.test(bullet.text);
  if (!hasConcreteReceipt) issues.push('MISSING_CONCRETE_EVIDENCE');
  for (const p of UNSAFE_PATTERNS) if (p.re.test(bullet.text)) issues.push(p.code);
  if (!bullet.storyId || !storyIds.has(bullet.storyId)) issues.push('ORPHAN_BULLET_NO_STORY');
  return { bulletId, storyId: bullet.storyId || 'NONE', chars: bullet.text.length, pass: issues.length === 0, issues };
}
<span class="tok-comment">// Bản đầy đủ (TARGET_JDS, auditTailoredCV, 8 kiểm thử và đo tốc độ) nằm tại chay/pvbt-12-1-ho-so/01-cv-jd-line-auditor.mjs</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Unit tests: OK 8/8
--- BAD DRAFT CHECK ---
B_BAD_SAMPLE | pass=false | issues=WEAK_VERB("Responsible"), NDA_IP_OR_HOST, UNVERIFIED_PERCENT, VAGUE_FAKE_SCALE, ORPHAN_BULLET_NO_STORY
--- 3-COMPANY TAILORED CV AUDIT ---
[Tier 1 (OJT / Foundation)] Outsourcing firm (DevOps / Backend Intern)
  Bullets verified &amp; story-linked : 5/5 | Required JD coverage: 100%
  Proven inside bullets           : docker, postgresql, git, github actions, rest api
  In Skills only (strengthen)     : linux, nginx, node.js
  Required gaps (DO NOT FAKE)     : none
  Preferred gaps (log to Gap List): none
  Verdict                         : TAILORED_PASS
[Tier 2 (Regional Product)] Shopee / Grab (Backend / SRE New Grad)
  Bullets verified &amp; story-linked : 6/6 | Required JD coverage: 100%
  Proven inside bullets           : postgresql, docker, failover
  In Skills only (strengthen)     : redis, nginx, typescript, rest api, rate limits
  Required gaps (DO NOT FAKE)     : none
  Preferred gaps (log to Gap List): kubernetes
  Verdict                         : TAILORED_PASS
[Tier 3 (Global Big Tech)] Amazon / AWS or Google (SDE / AI Product New Grad)
  Bullets verified &amp; story-linked : 6/6 | Required JD coverage: 100%
  Proven inside bullets           : typescript, postgresql, docker, llm, failover, circuit breaker, cost caps, lease
  In Skills only (strengthen)     : none
  Required gaps (DO NOT FAKE)     : none
  Preferred gaps (log to Gap List): pytorch, distributed
  Verdict                         : TAILORED_PASS
Benchmark: 10,000 CV-vs-JD audits -&gt; tailored_pass=10000/10000 in 138.84 ms (macOS arm64, Node v26.8.1, single run).</div>

<p>Nhìn kỹ hai chi tiết cực giá trị trong output thật này: thứ nhất, báo cáo Bậc 1 và Bậc 2 chỉ rõ các từ khoá hiện mới nằm ở <em>mục Skills</em> (như <code>linux</code>, <code>nginx</code>, <code>redis</code>, <code>rate limits</code>) — giúp bạn biết ngay điểm nào bạn đã dùng thật và có thể kéo thêm lên gạch đầu dòng nếu còn chỗ. Thứ hai, <code>kubernetes</code>, <code>pytorch</code> và <code>distributed</code> nằm gọn ở <code>Preferred gaps</code> chứ không bị nhét gian vào CV. Qua vòng máy nhờ nhồi một công cụ mình chưa từng chạy chỉ khiến bạn gãy ngay ở câu hỏi gỡ lỗi đầu tiên của vòng kỹ thuật.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa rời rạc ba tệp Word khác nhau hoặc nhồi từ khoá JD chưa học vào mục Kỹ năng.</strong> Sau hai tháng chỉnh tay ba tệp CV riêng biệt, bản này ghi "Expected 2027" trong khi bản kia ghi "Expected 2028", hoặc mốc dự án lệch ba tháng. Tệ hơn nữa, dán "Kubernetes, Kafka, PyTorch" từ JD để tăng điểm từ khoá sẽ tự gọi một câu hỏi chí mạng dài 60 giây ("Kể anh nghe một lần em gỡ lỗi pod CrashLoopBackOff"). Hãy giữ <strong>một Kho Gạch Đầu Dòng Gốc</strong>, khoá giống hệt ngày tháng/học vấn trên cả ba bản, và đưa phần chưa học vào sổ học tập thay vì đưa lên CV.</p></div>

<h3>3. Portfolio xác minh trong 90 giây: đặt notes.example và TaskHub làm trụ cột</h3>
<p><strong>Liên tưởng đời thường:</strong> CV giống tờ rơi bán nhà, còn portfolio là <strong>biên bản kiểm định kỹ thuật trước khi mua</strong>. Chẳng ai xuống tiền chỉ vì tờ rơi đẹp — người mua sẽ mở tủ điện, soi ống nước dưới bồn rửa và hỏi nhà đã từng sửa gì sau cơn bão trước. Khi quản lý tuyển dụng hoặc người giới thiệu bấm link portfolio của bạn, họ cho bạn khoảng 90 giây để chứng minh hệ thống bạn làm là thật, có tư duy kỹ thuật và được ghi chép trung thực.</p>

<div class="note-ct"><p><strong>Ba trụ cột dự án của Minh (ví dụ tưởng tượng — bạn lập danh sách của mình theo đúng khuôn này và không bịa số người dùng):</strong></p>
<ul>
  <li><strong>Trụ cột 1 — <code>notes.example</code> (website mẫu có tính năng AI):</strong> Cloudflare (DNS + proxy) → Nginx → Docker Compose trên một VPS 6 GB RAM (frontend Next.js, backend Express + TypeScript, PostgreSQL qua Prisma, Redis, ảnh/video trên Cloudflare R2); ảnh Docker build ở máy nhà (8 nhân / 32 GB) rồi VPS kéo về tráo; smoke-test chặn deploy hỏng trả 404; job GitHub Actions cron dọn đĩa hằng tuần; cổng LLM nhiều nhà cung cấp (OpenAI + tuyến Anthropic cho chat có ảnh, định tuyến việc→model qua biến môi trường, dự phòng 3 cổng, cầu dao 401/403 nghỉ 10 phút / dò 30 giây, trần tiền hai mức, việc AI nền mặc định TẮT); kèm các bài postmortem sạch bí mật từ sự cố thật (23/01 &amp; 26/01 deploy đua nhau, 10/03 Alpine/musl 502 ~7 phút &amp; đĩa còn 1,8 GB, 15/04 chốt SHA, 02/05 hộp cát R2/email).</li>
  <li><strong>Trụ cột 2 — <code>TaskHub</code> (Công cụ quản lý dự án kiểu Jira có agent AI là thành viên):</strong> Tự xây ngay trong <code>notes.example</code> (xem <a href="/courses/huong-dan-ct-work/learn?lessonSlug=ctw-11-ai-agent-tich-hop">CT Work 11 — Trợ lý AI và AI agent tích hợp</a>); agent AI nhận việc theo cơ chế <code>lease</code> (thuê việc có thời hạn) kèm gửi <code>heartbeat</code> (nhịp tim báo còn sống), còn bộ quét chạy mỗi 60 giây sẽ gắn cờ <code>Blocked</code> khi hết hạn và báo người phụ trách. Riêng phân hệ này chứng minh tư duy xử lý lỗi hệ phân tán và kỹ nghệ AI thực chiến nặng ký hơn mười bản demo chatbot giống nhau.</li>
  <li><strong>Trụ cột 3 — <code></code>LabFlow (Đồ án nhóm — Đang thực hiện):</strong> Đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến IoT và trợ lý AI. Ghi rõ trạng thái <em>Đang thực hiện (capstone)</em>, đúng phần lược đồ/API/test bạn phụ trách và số đo chạy cục bộ thật — không bao giờ bịa số liệu người dùng thật khi dự án chưa lên production.</li>
</ul>
<p><em>Ghi chú các khoá đi sâu sắp tới:</em> bạn sẽ học sâu hơn về bên trong hệ thống, trực sự cố chuyên sâu và quy trình ML ở các khoá đang soạn: <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>.</p></div>

<h4>Cấu trúc 6 phần của một bài case study đọc hiểu trong 90 giây</h4>
<p>Dù đặt trên trang portfolio hay README ghim đầu trang GitHub, hãy trình bày cả <code>notes.example</code> và <code>TaskHub</code> theo đúng 6 nút từ trên xuống dưới để kỹ sư bận rộn nắm trọn chiều sâu mà không phải lần mò:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bài toán &amp; Ràng buộc thật</div><div class="lz-nsub">Nói rõ hệ thống phục vụ việc gì và giới hạn nào ép bạn phải thiết kế (VPS 6 GB, giới hạn 524 ~100–125 giây của Cloudflare, trần ngân sách LLM mỗi ngày).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sơ đồ kiến trúc gọn sạch</div><div class="lz-nsub">Một sơ đồ luồng request/dữ liệu rõ ràng (Cloudflare → Nginx → Docker Compose → Express/Postgres/Redis/R2) — tuyệt đối không lộ IP, tên máy chủ nội bộ hay khoá bí mật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ba quyết định kỹ thuật &amp; Đánh đổi</div><div class="lz-nsub">Vì sao build Docker ở máy nhà thay vì build trên VPS? Vì sao phân model theo việc? Vì sao dùng lease + bộ quét 60 giây cho agent TaskHub? Luôn nêu rõ cái phải đánh đổi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sự cố thật đã lọc bí mật &amp; Chốt phòng ngừa</div><div class="lz-nsub">Hai sự cố có ngày tháng (ví dụ 10/03 Alpine/musl 502; 02/05 hộp cát R2/email) cho thấy nguyên nhân gốc và chốt tự động chặn lặp lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tôi sẽ thiết kế lại gì ở quy mô 10×</div><div class="lz-nsub">Chứng minh độ chín hệ thống: tách bản đọc PostgreSQL, hàng đợi tách biệt, điều phối đa máy — tách bạch rõ đâu là hiện tại và đâu là hướng mở rộng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Bằng chứng sống &amp; Kho kiểm chứng được</div><div class="lz-nsub">Đường dẫn đang chạy (<code>notes.example</code>), bài viết kiến trúc gọn và một kho demo công khai sạch có test xanh chạy lại được an toàn.</div></div></div>
</div>

<p>Ví dụ README case study của Minh bằng tiếng Anh (chép bố cục, còn dữ kiện thì thay bằng của bạn):</p>
<pre><code class="language-text">&lt;!-- Invented example by Minh. Keep the headings, replace every fact with your own. --&gt;
# Case Study: notes.example &amp; TaskHub — Self-Operated Web &amp; AI Platform
Role: Sole Builder &amp; Operator | Stack: Next.js, Express/TypeScript, PostgreSQL (Prisma), Redis, Docker, Nginx, Cloudflare R2

## 1. System &amp; Real Constraints
- Production runs on a single 6 GB RAM VPS behind Cloudflare DNS/proxy and Nginx, with media on Cloudflare R2.
- Constraints: memory ceiling (parallel Docker builds previously triggered exit 137 OOM and 7.6 GB cache bloat),
  Cloudflare ~100-125s request timeout (HTTP 524), and strict daily LLM budget control.

## 2. Key Engineering Decisions (with Trade-offs)
- Off-VPS Build Pipeline: Build images on an 8-core/32 GB home host -&gt; push to registry -&gt; VPS pulls and swaps.
  Trade-off: depends on home build machine availability, but keeps VPS RAM/disk predictable for PostgreSQL.
- Multi-Provider LLM Gateway: Routes by task (not module) via env vars, 3-provider failover, 10-min 401/403
  circuit breaker (30s probe), two-tier daily cost caps, and background AI jobs OFF by default.
- TaskHub AI Agent Orchestration: Agent claims tasks with a time-bounded lease + heartbeat; a 60-second
  scanner flags expired leases as Blocked and alerts the owner instead of letting stuck tasks fail silently.

## 3. Real Incidents &amp; Permanent Guardrails (Sanitized)
- 2026-01-23 &amp; 2026-01-26: Concurrent push-to-main deploys raced (HTTP 500 schema lag / Exited 137) -&gt; replaced
  with one ordered manual deploy script and weekly GitHub Actions disk-cleanup cron.
- 2026-03-10: Wrong Dockerfile (Alpine/musl + Prisma glibc engine) caused ~7-min API 502 -&gt; added pre-push check
  and post-deploy HTTP 404 smoke-test.
- 2026-05-02: Dev/test run hit real R2 keys (64 test files + real emails) -&gt; added automatic non-prod sandbox.

## 4. What I Would Change at 10x Load
- Separate PostgreSQL onto managed primary + read replica, move build pipeline to ephemeral CI runners with
  immutable digest deploys, and isolate long-running AI agent workers behind a dedicated queue.</code></pre>

<h4>Chạy thử từng bước (Demo 2): Trình kiểm toán chéo &amp; an toàn trọn bộ 4 mảnh (Node.js)</h4>
<p>Kể cả khi từng tệp CV hay README trông đẹp mắt, mâu thuẫn chéo vẫn có thể ẩn bên trong. Chạy <code>node chay/pvbt-12-1-ho-so/02-kit-cross-consistency-auditor.mjs</code> để thấy bộ kiểm soát đồng thời cả 4 mảnh — chặn 14 lỗi chí mạng ở bộ hồ sơ lỗi và xác nhận 0 lỗi ở bộ hồ sơ sẵn sàng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-1-ho-so/02-kit-cross-consistency-auditor.mjs</span>
<span class="tok-comment">// Công cụ cuối khoá 2: kiểm toán chéo trọn 4 mảnh cùng lúc:</span>
<span class="tok-comment">//   3 bản CV may đo &lt;-&gt; Portfolio &lt;-&gt; Kho 12 câu chuyện &lt;-&gt; Danh sách công ty 3 bậc chính thức.</span>

import assert from 'node:assert/strict';

const OFFICIAL_PORTAL_HOSTS = new Set([
  'www.amazon.jobs', 'aws.amazon.com', 'www.google.com', 'careers.google.com',
  'careers.microsoft.com', 'jobs.careers.microsoft.com', 'www.apple.com',
  'www.nvidia.com', 'www.metacareers.com', 'careers.shopee.sg',
  'careers.shopee.vn', 'www.grab.careers', 'career.fpt-software.com',
]);

const LEAK_RE = /(?:&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b|AKIA[0-9A-Z]{16}|sk-live-[A-Za-z0-9]+|password&#92;s*=|Client&#92;s+[A-Z][a-z]+Corp)/i;

function auditFullKit(kit) {
  const blockers = [];
  const warnings = [];

  if (kit.cvs.length &lt; 3) blockers.push(&#96;CV_COUNT_LOW(&#36;{kit.cvs.length}/3)&#96;);
  const gradDates = new Set(kit.cvs.map((c) =&gt; c.expectedGrad));
  if (gradDates.size &gt; 1) blockers.push(&#96;DATE_MISMATCH_ACROSS_CVS(&#36;{[...gradDates].join(' vs ')})&#96;);

  const portfolioNames = new Set(kit.portfolio.map((p) =&gt; p.name));
  for (const required of ['notes.example', 'TaskHub']) {
    if (!portfolioNames.has(required)) blockers.push(&#96;PORTFOLIO_MISSING_ANCHOR(&#36;{required})&#96;);
  }
  for (const p of kit.portfolio) {
    if (!p.hasArchitectureNote || !p.hasIncidentOrTradeoff) blockers.push(&#96;PORTFOLIO_THIN_CASE_STUDY(&#36;{p.name})&#96;);
    if (LEAK_RE.test(p.publicSummary)) blockers.push(&#96;PORTFOLIO_NDA_OR_SECRET_LEAK(&#36;{p.name})&#96;);
    if (p.claimsUnverifiedUsers) blockers.push(&#96;PORTFOLIO_FAKE_USER_COUNT(&#36;{p.name})&#96;);
  }

  const storyIds = new Set(kit.stories.map((s) =&gt; s.id));
  if (kit.stories.length &lt; 12) blockers.push(&#96;STORY_BANK_UNDER_12(&#36;{kit.stories.length}/12)&#96;);
  for (const cv of kit.cvs) {
    for (const b of cv.bullets) {
      if (!portfolioNames.has(b.project)) blockers.push(&#96;CV_PROJECT_NOT_IN_PORTFOLIO(&#36;{cv.id}:&#36;{b.project})&#96;);
      if (!storyIds.has(b.storyId)) blockers.push(&#96;CV_BULLET_NO_BACKING_STORY(&#36;{cv.id}:&#36;{b.storyId})&#96;);
      if (LEAK_RE.test(b.text)) blockers.push(&#96;CV_NDA_OR_SECRET_LEAK(&#36;{cv.id})&#96;);
    }
  }

  const tiers = new Set(kit.targets.map((t) =&gt; t.tier));
  for (const reqTier of [1, 2, 3]) if (!tiers.has(reqTier)) blockers.push(&#96;TARGET_LIST_MISSING_TIER(&#36;{reqTier})&#96;);
  for (const t of kit.targets) {
    let host = 'INVALID_URL';
    try { host = new URL(t.officialUrl).hostname; } catch {}
    if (!OFFICIAL_PORTAL_HOSTS.has(host)) blockers.push(&#96;UNOFFICIAL_CAREER_SOURCE(&#36;{t.company}:&#36;{host})&#96;);
    if (!t.tailoredCvId || !kit.cvs.some((c) =&gt; c.id === t.tailoredCvId)) blockers.push(&#96;TARGET_WITHOUT_TAILORED_CV(&#36;{t.company})&#96;);
  }
  return { status: blockers.length === 0 ? 'KIT_VERIFIED_READY_FOR_MOCKS' : 'KIT_BLOCKED_FIX_ISSUES', blockers, warnings };
}
<span class="tok-comment">// Bộ mẫu (FLAWED_KIT, READY_KIT) và 8 kiểm thử đầy đủ nằm tại chay/pvbt-12-1-ho-so/02-kit-cross-consistency-auditor.mjs</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">Unit tests: OK 8/8
FLAWED_KIT -&gt; KIT_BLOCKED_FIX_ISSUES (14 blockers)
  [BLOCK] CV_COUNT_LOW(2/3)
  [BLOCK] DATE_MISMATCH_ACROSS_CVS(2028-05 vs 2027-12)
  [BLOCK] PORTFOLIO_MISSING_ANCHOR(TaskHub)
  [BLOCK] PORTFOLIO_THIN_CASE_STUDY(notes.example)
  [BLOCK] PORTFOLIO_NDA_OR_SECRET_LEAK(notes.example)
  [BLOCK] PORTFOLIO_FAKE_USER_COUNT(notes.example)
  [BLOCK] STORY_BANK_UNDER_12(2/12)
  [BLOCK] CV_NDA_OR_SECRET_LEAK(CV_OUT)
  [BLOCK] CV_PROJECT_NOT_IN_PORTFOLIO(CV_OUT:SecretApp)
  [BLOCK] CV_BULLET_NO_BACKING_STORY(CV_OUT:S99)
  [BLOCK] TARGET_LIST_MISSING_TIER(1)
  [BLOCK] TARGET_LIST_MISSING_TIER(2)
  [BLOCK] UNOFFICIAL_CAREER_SOURCE(Google:random-forum-rumor.example)
  [BLOCK] TARGET_WITHOUT_TAILORED_CV(Google)
READY_KIT  -&gt; KIT_VERIFIED_READY_FOR_MOCKS (0 blockers, 0 warnings)
  Verified CVs: 3 | Anchored Portfolio Projects: 3 | Stories: 12 (10 hard receipts + 2 capstone placeholders) | Official Targets: 6 across Tiers 1-3</div>

<h3>4. Khớp kho 12 câu chuyện và Danh sách công ty theo 3 bậc (chỉ nguồn chính thức)</h3>
<p><strong>Liên tưởng đời thường:</strong> vận động viên leo núi không nhảy một cú từ mực nước biển lên thẳng đỉnh cao 8.000 mét trong một buổi sáng; họ dựng Trại 1, tập thích nghi ở Trại 2, rồi mới lên đỉnh khi bình dưỡng khí đã kiểm xong. <strong>Danh sách công ty theo bậc (tiered target list)</strong> chính là chuỗi trạm nghỉ đó, còn <strong>kho 12 câu chuyện (story bank)</strong> là cuốn sổ hành trình có chứng từ đi theo bạn qua từng trạm.</p>

<h4>Nối chéo gạch đầu dòng CV vào kho 12 câu chuyện</h4>
<p>Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> bạn đã dựng ma trận 12 câu chuyện. Giờ hãy buộc chặt nó vào cả ba bản CV để không dòng nào đứng trơ trọi. Nhớ luôn mở đối chiếu nguyên văn các nguyên tắc Amazon Leadership Principles trực tiếp tại <a href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">amazon.jobs</a>:</p>
<table>
  <thead>
    <tr><th>Nhóm câu chuyện</th><th>Sự kiện làm điểm tựa (ví dụ của Minh)</th><th>Xuất hiện ở bản CV nào</th><th>Tín hiệu phỏng vấn &amp; nguyên tắc chính</th></tr>
  </thead>
  <tbody>
    <tr><td><code>S01–S03</code></td><td>Alpine/musl Prisma 502 (~7 phút, 10/03) · Hai deploy đua nhau khi push (23/01 &amp; 26/01) · Bản build cũ 404 &amp; smoke-test (22/01)</td><td>CV A (Bậc 1), CV B (Bậc 2), CV C (Bậc 3)</td><td>Dive Deep (Đào sâu) · Insist on the Highest Standards · Gỡ lỗi SRE không đổ lỗi</td></tr>
    <tr><td><code>S04–S07</code></td><td>Tách build Docker khỏi VPS 6 GB (exit 137 / 7,6 GB cache / 1,8 GB đĩa) · Chốt SHA (lọt 19 commit, 15/04) · Khóa phát hành desktop (11 lần tăng bản, 11–12/03) · Hộp cát R2/email (64 tệp, 02/05)</td><td>CV A (Bậc 1), CV B (Bậc 2)</td><td>Ownership (Làm chủ) · Frugality (Tiết kiệm) · Invent and Simplify · An toàn vận hành</td></tr>
    <tr><td><code>S08</code></td><td>Agent AI trong <code>TaskHub</code> thuê việc bằng <code>lease</code> + <code>heartbeat</code> + bộ quét 60 giây gắn cờ <code>Blocked</code></td><td>CV B (Bậc 2), CV C (Bậc 3)</td><td>Invent and Simplify · Bias for Action · Độ tin cậy hệ phân tán &amp; kỹ nghệ AI</td></tr>
    <tr><td><code>S09–S10</code></td><td>Cổng LLM nhiều nhà cung cấp (dự phòng 3 cổng, cầu dao 401/403 nghỉ 10 phút, trần tiền 2 mức) · Token bọc ẩn / <code>reasoning_tokens</code>, loại model phớt lờ <code>max_tokens</code>, Cloudflare 524 (~100–125 giây), rút chữ PDF</td><td>CV B (Bậc 2), CV C (Bậc 3)</td><td>Frugality · Are Right, A Lot · Dive Deep · Kỹ thuật AI sản phẩm thật</td></tr>
    <tr><td><code>S11–S12</code></td><td>Quyết định lược đồ/API và xử lý bất đồng nhóm ở đồ án <code>LabFlow</code> — điền <code>[số liệu nhóm thật của bạn]</code> khi hoàn thành đồ án</td><td>CV A (Bậc 1), CV C (Bậc 3)</td><td>Earn Trust · Have Backbone; Disagree and Commit · Hợp tác / Googleyness</td></tr>
  </tbody>
</table>

<h4>Danh sách công ty mục tiêu theo 3 bậc (chỉ tin nguồn chính thức)</h4>
<p>Lập bảng theo dõi với đúng 3 bậc khớp lộ trình nhiều năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a> → <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">10.2</a> → <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">10.3</a>). Không lấy lời đồn diễn đàn làm quy định chính thức về cấp bậc, thời gian chờ nộp lại hay mức lương — luôn mở trực tiếp cổng chính thức, còn các trang tổng hợp do người dùng tự khai (như <code>levels.fyi</code>) chỉ ghi chú rõ là nguồn tham khảo không chính thức:</p>
<table>
  <thead>
    <tr><th>Bậc &amp; Khung thời gian</th><th>Công ty mục tiêu &amp; Cổng chính thức</th><th>Vị trí &amp; Bản CV khớp</th><th>Ngưỡng sẵn sàng trước khi nộp</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Bậc 1 — Bệ phóng (Hiện tại – Tháng 6)</strong></td><td>Công ty outsourcing (OJT / Intern DevOps hoặc Backend) + một vài đội kỹ thuật tốt tại Việt Nam (kiểm trực tiếp trên trang tuyển dụng chính thức của từng công ty)</td><td>DevOps / Backend Intern · <strong>Bản CV A</strong></td><td>Bộ hồ sơ qua Demo 1 &amp; Demo 2 với 0 lỗi chặn; xong 1–2 buổi mock có giờ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">12.2</a></td></tr>
    <tr><td><strong>Bậc 2 — Sản phẩm khu vực (Tháng 6–24)</strong></td><td>Công ty sản phẩm Việt Nam · Shopee (<code>careers.shopee.vn</code>, <code>careers.shopee.sg</code>) · Grab (<code>grab.careers</code>)</td><td>Backend / SRE / AI Product Engineer · <strong>Bản CV B</strong></td><td>Đã bổ sung biên lai từ kỳ OJT/việc đầu; qua buổi mock coding medium + system design 45 phút &amp; SRE</td></tr>
    <tr><td><strong>Bậc 3 — Big Tech toàn cầu (Tháng 18–48+ hoặc vòng sinh viên khi đủ chuẩn)</strong></td><td>Amazon / AWS (<code>amazon.jobs</code>, <code>aws.amazon.com/careers</code>) · Google (<code>google.com/about/careers/applications/how-we-hire/</code>, <code>students/</code>) · Microsoft (<code>careers.microsoft.com</code>) · Apple (<code>apple.com/careers/us/</code>) · NVIDIA (<code>nvidia.com/en-us/about-nvidia/careers/university-recruiting/</code>) · Meta (<code>metacareers.com</code>)</td><td>SDE / SRE / Cloud Support / AI Engineer · <strong>Bản CV C</strong></td><td>Đạt ngưỡng sẵn sàng ở trọn 5 buổi mock có chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">12.2</a> + đã kết nối người giới thiệu ấm trước khi nộp trên cổng</td></tr>
  </tbody>
</table>

<h4>Toán học đơn giản sau cổng chặn hồ sơ và chiến lược rải 3 bậc (trực giác → tính tay → NumPy)</h4>
<p>Vì sao chỉ một mảnh yếu hoặc một lỗi rò NDA phải chặn cả bộ hồ sơ, và vì sao danh sách 3 bậc cân bằng thắng áp đảo việc "dồn 12 đơn nộp nguội toàn Bậc 3"? Ta tính tay con số nhỏ trước rồi kiểm lại bằng Python/NumPy. Mọi trọng số và xác suất từng bậc dưới đây đều là <strong>tham số giả định để giảng dạy</strong> — không phải tỉ lệ đỗ thật của bất kỳ hãng nào.</p>
<ul>
  <li><strong>Phần A — Điểm sẵn sàng bộ hồ sơ kèm Cổng điểm liệt cứng (Hard Veto Gate):</strong> chấm 4 mảnh theo thang <code>0</code>–<code>10</code>: <code>[CV_Fit, Portfolio_Proof, Story_Sync, Target_Plan]</code> với trọng số <code>w = [0,30; 0,25; 0,25; 0,20]</code> (tổng = <code>1,00</code>). Điểm trung bình có trọng số là <code>R = 0,30·CV + 0,25·Port + 0,25·Story + 0,20·Target</code>. <strong>Cổng điểm liệt:</strong> nếu <code>safety_violations &gt; 0</code> (rò NDA, bí mật hoặc bịa số liệu) HOẶC có bất kỳ mảnh nào <code>&lt; 6,0</code>, bộ hồ sơ bị <code>BLOCKED</code> bất chấp điểm trung bình cao!
    <br><em>Tính tay kiểm chứng trên 3 bộ hồ sơ:</em>
    <ul>
      <li><strong>Kit A (Portfolio mỏng):</strong> <code>[8,5; 4,0; 7,0; 7,5]</code>, 0 lỗi an toàn → <code>0,30×8,5 + 0,25×4,0 + 0,25×7,0 + 0,20×7,5 = 2,55 + 1,00 + 1,75 + 1,50 = 6,80/10</code>, vẫn bị <strong>BLOCKED</strong> vì Portfolio <code>4,0 &lt; 6,0</code>.</li>
      <li><strong>Kit B (Rò NDA):</strong> <code>[8,5; 8,2; 8,6; 8,2]</code>, 1 lỗi rò NDA → <code>2,55 + 2,05 + 2,15 + 1,64 = 8,39/10</code>, vẫn bị <strong>BLOCKED</strong> bởi Cổng An Toàn!</li>
      <li><strong>Kit C (Đạt chuẩn cuối khoá):</strong> <code>[8,2; 8,0; 8,4; 8,0]</code>, 0 lỗi an toàn → <code>2,46 + 2,00 + 2,10 + 1,60 = 8,16/10</code>, mọi mảnh ≥ 6,0 và tổng ≥ 7,5 → <strong>READY_FOR_CH12_2_MOCKS</strong>.</li>
    </ul>
  </li>
  <li><strong>Phần B — Số buổi phỏng vấn kỳ vọng trên cùng 12 đơn ứng tuyển:</strong> nếu bạn nộp <code>n<sub>k</sub></code> đơn độc lập vào Bậc <code>k</code> với xác suất qua vòng lọc giả định <code>p<sub>k</sub></code>, số buổi phỏng vấn kỳ vọng là <code>E[I] = Σ n<sub>k</sub>·p<sub>k</sub></code>, còn xác suất có ít nhất một buổi phỏng vấn là <code>P(I ≥ 1) = 1 − Π (1 − p<sub>k</sub>)<sup>n<sub>k</sub></sup></code>.
    <br><em>Tính tay:</em> dồn cả 12 đơn nộp nguội Bậc 3 với mức giả định <code>p = 0,03</code> chỉ cho <code>E[I] = 12 × 0,03 = 0,36</code> buổi và <code>P(I ≥ 1) = 1 − 0,97<sup>12</sup> ≈ 1 − 0,6938 = 30,62%</code> (gần 7 phần 10 nguy cơ trắng tay!). Chia đúng 12 đơn ấy thành một đợt 3 bậc cân bằng có may đo/kênh ấm (<code>4 đơn Bậc 1 ở 0,45</code> + <code>5 đơn Bậc 2 ở 0,18</code> + <code>3 đơn Bậc 3 ở 0,10</code>) cho <code>E[I] = 1,80 + 0,90 + 0,30 = 3,00</code> buổi và <code>P(I ≥ 1) = 1 − (0,55<sup>4</sup> × 0,82<sup>5</sup> × 0,90<sup>3</sup>) = 1 − (0,0915 × 0,3707 × 0,7290) ≈ 97,53%</code>.</li>
</ul>

<h4>Chạy thử từng bước (Demo 3): Cổng sẵn sàng bộ hồ sơ &amp; Mô phỏng 20.000 lượt nộp 3 bậc (Python + NumPy)</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-12-1-ho-so/03-capstone-kit-readiness-math.py</code> (hoặc <code>python3</code> trong môi trường Python 3.11+ có cài <code>numpy</code> trên máy bạn):</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-12-1-ho-so/03-capstone-kit-readiness-math.py</span>
<span class="tok-comment"># Phần A: Điểm sẵn sàng bộ hồ sơ kèm Cổng điểm liệt cứng (tính tay + NumPy)</span>
<span class="tok-comment"># Phần B: Mô phỏng 20.000 lượt đợt nộp 3 bậc (dữ liệu tổng hợp, seed=42)</span>
<span class="tok-comment"># Mọi trọng số và xác suất từng bậc là MÔ HÌNH GIẢ ĐỊNH để học cách lập kế hoạch.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)
WEIGHTS = np.array([0.30, 0.25, 0.25, 0.20], dtype=float)
MIN_PILLAR_FLOOR = 6.0
READY_THRESHOLD = 7.5


def evaluate_kit_readiness(scores: np.ndarray, safety_violations: int = 0) -&gt; tuple[float, str, str]:
    arr = np.asarray(scores, dtype=float)
    weighted = float(arr @ WEIGHTS)
    if safety_violations &gt; 0:
        return round(weighted, 2), "BLOCKED_SAFETY_VETO", f"safety_violations={safety_violations}"
    min_val = float(np.min(arr))
    if min_val &lt; MIN_PILLAR_FLOOR:
        return round(weighted, 2), "BLOCKED_WEAKEST_PILLAR", f"min_pillar={min_val:.1f} &lt; {MIN_PILLAR_FLOOR:.1f}"
    if weighted &gt;= READY_THRESHOLD:
        return round(weighted, 2), "READY_FOR_CH12_2_MOCKS", "all_gates_passed"
    return round(weighted, 2), "NEEDS_POLISH", f"weighted={weighted:.2f} &lt; {READY_THRESHOLD:.2f}"


def exact_wave_metrics(counts: np.ndarray, probs: np.ndarray) -&gt; tuple[float, float]:
    exp_interviews = float(np.sum(counts * probs))
    p_zero = float(np.prod((1.0 - probs) ** counts))
    return round(exp_interviews, 4), round(1.0 - p_zero, 4)


def simulate_wave_strategies(n_trials: int = 20000, seed: int = 42):
    rng = np.random.default_rng(seed)
    strategies = [
        ("S1_All_Tier3_Cold (12 T3 cold)", np.array([0, 0, 12]), np.array([0.00, 0.00, 0.03])),
        ("S2_Untailored_Spray (4 T1 + 4 T2 + 4 T3 generic)", np.array([4, 4, 4]), np.array([0.15, 0.05, 0.02])),
        ("S3_Balanced_3Tier_Kit (4 T1 + 5 T2 + 3 T3 tailored/warm)", np.array([4, 5, 3]), np.array([0.45, 0.18, 0.10])),
    ]
    rows = []
    for name, counts, probs in strategies:
        ex_mean, ex_p1 = exact_wave_metrics(counts, probs)
        draws = np.zeros(n_trials, dtype=int)
        for n_k, p_k in zip(counts, probs):
            if n_k &gt; 0 and p_k &gt; 0:
                draws += rng.binomial(n=int(n_k), p=float(p_k), size=n_trials)
        rows.append((name, ex_mean, float(np.mean(draws)), ex_p1, float(np.mean(draws &gt;= 1)), float(np.mean(draws &gt;= 2))))
    return rows
<span class="tok-comment"># Bản đầy đủ kèm 6 kiểm thử và biểu đồ thanh ASCII nằm tại chay/pvbt-12-1-ho-so/03-capstone-kit-readiness-math.py</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Python 3.14, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Unit tests: OK 6/6
--- PART A: KIT READINESS HAND-CHECK vs NUMPY ---
Kit_A_Thin_Portfolio   | weighted=6.80/10 | status=BLOCKED_WEAKEST_PILLAR   | min_pillar=4.0 &lt; 6.0
Kit_B_NDA_Leak         | weighted=8.39/10 | status=BLOCKED_SAFETY_VETO      | safety_violations=1
Kit_C_Capstone_Ready   | weighted=8.16/10 | status=READY_FOR_CH12_2_MOCKS   | all_gates_passed
--- PART B: 3-TIER TARGET LIST SIMULATION (20,000 synthetic trials, seed=42) ---
Note: per-tier probabilities are HYPOTHETICAL instructional parameters.
S1_All_Tier3_Cold (12 T3 cold)
  E[interviews]: exact=0.36, sim=0.36 | P(&gt;=1): exact=30.62%, sim=30.61% | P(&gt;=2):  4.87% | #########
S2_Untailored_Spray (4 T1 + 4 T2 + 4 T3 generic)
  E[interviews]: exact=0.88, sim=0.88 | P(&gt;=1): exact=60.78%, sim=60.79% | P(&gt;=2): 21.48% | ##################
S3_Balanced_3Tier_Kit (4 T1 + 5 T2 + 3 T3 tailored/warm)
  E[interviews]: exact=3.00, sim=2.99 | P(&gt;=1): exact=97.53%, sim=97.44% | P(&gt;=2): 85.69% | #############################
Elapsed: 17.93 ms (macOS arm64, Python 3.14, NumPy 2.5.2, single run).</div>

<p>Trên máy cá nhân có cài <code>pandas</code> và <code>matplotlib</code>, bạn có thể vẽ nhanh biểu đồ tình trạng sẵn sàng từ tệp CSV danh sách công ty của mình (lưu ý: <strong>đoạn này không chạy trong bài</strong> — máy soạn không cài <code>pandas</code>/<code>matplotlib</code>; trên máy bạn chạy <code>uv add pandas matplotlib</code> hoặc <code>pip install pandas matplotlib</code> rồi chạy, phần tổng hợp tương đương Demo 3 phía trên):</p>
<pre><code class="language-python"><span class="tok-comment"># Biểu đồ theo dõi cá nhân tuỳ chọn (không chạy trong sandbox — cần pandas &amp; matplotlib)</span>
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("target_companies.csv")  <span class="tok-comment"># các cột: company, tier, cv_variant, referral_status, ready</span>
summary = df.groupby(["tier", "ready"]).size().unstack(fill_value=0)
summary.plot(kind="bar", stacked=True, title="Application Kit Readiness by Target Tier")
plt.ylabel("Companies")
plt.tight_layout()
plt.savefig("target_readiness.png")</code></pre>

<h3>5. Nếu… thì sao? Bẫy hay gặp và góc kẻ xấu khi nộp bộ hồ sơ</h3>
<ul>
  <li><strong>Nếu bạn chưa từng đi thực tập trước đó và đồ án <code>LabFlow</code> vẫn đang làm dở thì sao?</strong> Đưa bằng chứng đang chạy lên đầu: với Minh, notes.example và TaskHub cho thấy năng lực triển khai, xử lý sự cố và kỹ thuật AI. Ghi <code>LabFlow</code> trung thực ở trạng thái <code>Đang thực hiện — capstone</code> và chỉ mô tả lược đồ, API, test bạn đã làm thật — tuyệt đối không bịa con số người dùng hay ghi tính năng chưa code như đã xong.</li>
  <li><strong>Nếu tin tuyển dụng Bậc 2 hoặc Bậc 3 có nhắc Kubernetes hay Kafka mà bạn chưa từng vận hành thì sao?</strong> Không nhét vào CV để "vượt máy lọc ATS". Ghi chúng vào Sổ Khoảng Trống, làm nổi bật những gì bạn <em>đã</em> vận hành sâu (Docker Compose, Nginx, PostgreSQL, Redis, Cloudflare, GitHub Actions), và chuẩn bị cách giải thích vì sao các nguyên lý cô lập container, reverse proxy và lease/heartbeat chuyển giao tự nhiên sang Kubernetes khi vào việc.</li>
  <li><strong>Nếu recruiter hoặc phỏng vấn viên xin xem mã nguồn riêng của <code>notes.example</code> hay dự án khách hàng ở công ty outsourcing thì sao?</strong> Không bao giờ gửi kho chứa khoá bí mật production hoặc mã nguồn thuộc phạm vi NDA khách hàng (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1</a>). Thay vào đó, hãy gửi trang case study kiến trúc công khai, bài postmortem đã lọc bí mật và một kho demo độc lập sạch hoàn toàn.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lộ bí mật hay bịa quy mô trong portfolio công khai, hoặc rải ngay 50 đơn nguội trước khi tập 5 buổi mock ở Bài 12.2.</strong> Hai sai lầm có thể phá hỏng công sức cả nhiều tháng chỉ trong một buổi chiều: (1) đẩy lên GitHub công khai một kho còn dính khoá API thật, địa chỉ IP nội bộ hoặc mác bịa "50.000 người dùng" — chỉ cần một lượt xem <code>git log</code> hay một câu đào sâu là hồ sơ bị loại vì mất trung thực; và (2) vội nộp nguội hàng loạt vào các hãng Bậc 3 ngay sau khi xuất PDF mà chưa kiểm lửa qua 5 buổi mock có chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a>, làm lãng phí lượt giới thiệu ấm và có nguy cơ chạm thời gian chờ nộp lại.</p></div>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu &amp; Bài học từ sự cố thật:</strong> người đang rải bộ hồ sơ là mục tiêu ưa thích của chiêu lừa đảo xã hội và tấn công chuỗi cung ứng. Kẻ gian đóng giả recruiter big tech trên LinkedIn hoặc email để gom dữ liệu cá nhân từ CV, hoặc gửi một "kho bài tập đánh giá portfolio / take-home" có gắn mã độc trong script cài gói nhằm đánh cắp cookie trình duyệt, khoá SSH và token cloud. Cơ chế tấn công chuỗi cung ứng thật từng được ghi nhận công khai trong <strong>sự cố Ultralytics trên PyPI (tháng 12/2024, blog chính thức PyPI ngày 11/12/2024 — các phiên bản <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> bị chèn mã độc qua workflow GitHub Actions và token PyPI)</strong>. Gần hơn nữa, chính <strong>sự cố mẫu ngày 02/05/2026 của <code>notes.example</code></strong> cho thấy chỉ một lượt chạy dev/test bằng khoá thật đã đẩy 64 tệp rác lên bucket R2 production và bắn hàng chục email thật ra ngoài. <strong>Cách phòng cụ thể:</strong> không ghi số căn cước, địa chỉ nhà đầy đủ hay ngày sinh lên CV; đối chiếu tên miền email recruiter với cổng tuyển dụng chính thức của hãng; chạy máy rà bí mật (như Demo 2) trước khi công khai bất kỳ README nào; và chỉ chạy kho bài tập của người lạ trong container/máy ảo cách ly không gắn khoá SSH/cloud. Để thấy chuẩn mực công khai kỹ thuật đáng tin cậy trông thế nào, hãy đọc <strong>postmortem chính thức của GitLab.com về sự cố CSDL ngày 31/01/2017</strong> (đăng 10/02/2017) — mốc giờ rõ ràng, nguyên nhân kỹ thuật thẳng thắn, không đổ lỗi, chốt hành động phòng ngừa cụ thể. Cuối cùng, hãy dùng AI trung thực khi hoàn thiện hồ sơ: nhờ AI sửa ngữ pháp tiếng Anh trên <em>chính gạch đầu dòng thật của bạn</em> là cách luyện tốt; dùng AI bịa thành tích hoặc gian lận trong bài OA/phỏng vấn trực tiếp sẽ dẫn tới loại ngay lập tức.</p></div>

<h3>6. Ở công ty làm thế nào</h3>
<p>Hiểu rõ ai đọc mảnh nào — và theo thứ tự nào — sẽ giúp bạn thấy vì sao tính nhất quán chéo lại quan trọng đến vậy:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">ATS &amp; Recruiter</span><span class="lz-d">Lướt bản CV tiếng Anh 1 trang đã may đo trong vài chục giây để kiểm độ khớp vị trí, năm tốt nghiệp, địa điểm/giấy phép làm việc và tín hiệu kỹ thuật rõ ràng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hiring Manager / Referral</span><span class="lz-d">Bấm 1–2 đường dẫn (<code>notes.example</code> / README portfolio) trong ~90 giây để xác minh chiều sâu kỹ thuật thật ngoài những từ khoá bề mặt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hội đồng phỏng vấn</span><span class="lz-d">Lấy đúng từng dòng trên CV làm bàn đạp hỏi đào sâu; mỗi người chấm nộp phiếu tín hiệu độc lập ngay sau buổi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hội đồng tuyển &amp; Ghép đội</span><span class="lz-d">Hội đồng tuyển dụng độc lập (hoặc bar raiser) đọc tổng thể toàn bộ hồ sơ viết tay; các đội ghép ứng viên sau khi vượt qua chuẩn chung.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm tra lý lịch</span><span class="lz-d">Sau khi bạn nhận offer, đơn vị kiểm tra lý lịch (background check) đối chiếu chính xác ngày tháng, tình trạng tốt nghiệp và chức danh so với CV.</span></div>
</div>
<p>Điểm cốt lõi cần nhớ: trong quy trình tuyển chuẩn hoá của big tech, <strong>một vòng coding giỏi không thể cứu một dòng CV không chứng minh được</strong>, và phần behavioral nặng ngang kỹ thuật. Giữ mọi ngày tháng, chức danh, số liệu và mô tả dự án khớp 100% từ Bước 1 tới Bước 5.</p>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<p>Mọi chi tiết bạn đặt trong bộ hồ sơ đều có thể thành câu mở đầu của buổi phỏng vấn. Hãy tập nói thành tiếng bốn câu theo cấp độ dưới đây trước khi bước sang Bài 12.2:</p>
<ul>
  <li><strong>Cấp Intern / OJT — "Em hãy đi qua dự án mạnh nhất trên CV của em trong hai phút."</strong>
    <br><em>Câu trả lời mẫu:</em> "Dự án mạnh nhất của em là <code>notes.example</code>, một website ghi chú học tập mà em tự xây và vận hành trên VPS 6 GB sau Cloudflare và Nginx bằng Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis và Docker Compose. Hai việc giúp em trưởng thành nhất ngoài kiến thức trên lớp là: tách việc build ảnh Docker sang máy nhà 8 nhân/32 GB sau khi build song song trên VPS bị hết RAM <code>exit 137</code> và phình 7,6 GB cache; và thêm chốt kiểm tương thích trước khi đẩy cùng smoke-test 404 sau lần dựng nhầm Dockerfile Alpine/musl khiến API trả 502 khoảng bảy phút. Ngoài ra em tự viết <code>TaskHub</code> có agent AI dùng cơ chế lease và heartbeat."
    <br><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao em chuyển việc build về máy nhà thay vì nâng thẳng RAM của VPS?"
    <br><em>Lỗi hay gặp:</em> Đọc thuộc lòng toàn bộ danh sách thư viện trong <code>package.json</code> thay vì nói về ràng buộc, quyết định và bài học thật.</li>
  <li><strong>Cấp Fresher / New Grad — "CV em ghi agent AI trong TaskHub dùng lease và bộ quét 60 giây. Sao không chạy một promise nền hay cron đơn giản?"</strong>
    <br><em>Câu trả lời mẫu:</em> "Một promise nằm trên RAM sẽ biến mất im lặng nếu worker bị sập hoặc khởi động lại giữa chừng, để lại thẻ việc treo trạng thái 'Đang làm' mãi mãi. Khi lưu <code>lease</code> (thuê việc có hạn) trong cơ sở dữ liệu và bắt agent gửi <code>heartbeat</code> định kỳ, bộ quét chạy mỗi 60 giây có thể phát hiện lease hết hạn một cách tin cậy, gắn cờ <code>Blocked</code> và báo cho người phụ trách để công việc không rơi vào im lặng."
    <br><em>Câu đào sâu "vì sao" tiếp theo:</em> "Điều gì xảy ra nếu agent vừa làm xong việc ngay sau khoảnh khắc bộ quét 60 giây đánh dấu thẻ là Blocked?"
    <br><em>Lỗi hay gặp:</em> Trả lời "em thấy cơ chế lease hay nên làm" mà không giải thích được kịch bản sập tiến trình và khôi phục.</li>
  <li><strong>Cấp 1–2 năm (Sản phẩm khu vực / SRE) — "Anh thấy tin tuyển dụng có ghi Kubernetes ở mục ưu tiên nhưng CV em không ghi. Nếu vào đội anh thì em bắt nhịp thế nào?"</strong>
    <br><em>Câu trả lời mẫu:</em> "Em cố tình không ghi Kubernetes lên CV vì thực tế em mới vận hành Docker Compose, Nginx, Linux và GitHub Actions trên production chứ chưa vận hành cụm Kubernetes thật. Tuy nhiên những nhóm lỗi em đã tự tay gỡ — container chết OOM <code>exit 137</code>, lệch thư viện musl với glibc, deploy đồng thời đua nhau và smoke-test sau phát hành — ánh xạ trực tiếp sang giới hạn tài nguyên pod, kiểm ảnh, khoá cập nhật cuộn và readiness probe. Trong 30 ngày đầu em sẽ đọc manifest sẵn có của đội và tập diễn tập quay lui trên môi trường staging trước khi chạm production."
    <br><em>Câu đào sâu "vì sao" tiếp theo:</em> "Kể anh nghe một lần build xanh nhưng production vẫn hỏng — em đã thêm chốt chặn cụ thể nào?"
    <br><em>Lỗi hay gặp:</em> Nói vống ("em có xem video nên cũng biết Kubernetes") rồi gãy ngay ở câu hỏi tiếp theo.</li>
  <li><strong>Cấp 3+ năm (Mid / SDE II / AI Product Engineer) — "Em xây cổng LLM nhiều nhà cung cấp có trần chi phí hai mức theo ngày. Khi đo thật, điều gì hỏng làm em bất ngờ nhất?"</strong>
    <br><em>Câu trả lời mẫu:</em> "Hai điều làm em bất ngờ khi đo thực tế thay vì tin bảng giá lẻ. Thứ nhất, một model rẻ hơn khi gọi đơn lẻ lại đắt gấp nhiều lần trong vòng lặp agent gọi tool vì cổng bọc thêm hàng nghìn token ẩn mỗi vòng — cộng thêm model suy luận tính cả <code>reasoning_tokens</code> người dùng không nhìn thấy. Thứ hai, có một model phớt lờ hoàn toàn <code>max_tokens</code> và trả dài gấp hàng chục lần, làm vô hiệu mọi chốt ngân sách cho tới khi em loại nó ra, áp trần tiền mềm/cứng theo ngày và để mặc định TẮT toàn bộ việc AI chạy nền."
    <br><em>Câu đào sâu "vì sao" tiếp theo:</em> "Em chặn nhiều request đến cùng lúc vượt quá trần tiền cứng trong cùng một giây bằng cách nào?"
    <br><em>Lỗi hay gặp:</em> Khẳng định "em giảm 70% chi phí AI" mà không có cách đo thật hay giải thích cơ chế kiến trúc phía sau.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Tạo một thư mục dự án cuối khoá trên máy bạn (ví dụ <code>capstone-kit/</code>) gồm đúng bốn tệp: <code>master-bullets.md</code>, <code>portfolio-case-study.md</code>, <code>story-bank-12.md</code> và <code>target-companies.csv</code> (phủ đủ Bậc 1, Bậc 2 và Bậc 3, chỉ dán URL cổng tuyển dụng chính thức).</li>
  <li>Chạy <code>node chay/pvbt-12-1-ho-so/01-cv-jd-line-auditor.mjs</code> rồi thay <code>MASTER_BULLETS</code> và <code>TARGET_JDS</code> bằng việc bạn đã làm và ba tin tuyển dụng thật bạn muốn nộp. Chuyển mọi kỹ năng chưa học thật sang Sổ Khoảng Trống thay vì ghi gian lên CV.</li>
  <li>Soạn bản README portfolio 6 phần cho dự án của chính bạn (dự án chưa xong thì ghi trung thực là đang thực hiện), rồi chạy <code>node chay/pvbt-12-1-ho-so/02-kit-cross-consistency-auditor.mjs</code> để đảm bảo 0 lệch ngày tháng, 0 dòng CV mồ côi, 0 rò NDA/bí mật và 0 số người dùng bịa.</li>
  <li>Chạy <code>.venv/bin/python chay/pvbt-12-1-ho-so/03-capstone-kit-readiness-math.py</code>, tự chấm trung thực 4 trụ cột của chính bạn và xác nhận bạn vượt cả sàn <code>&gt;= 6,0</code> mỗi trụ cột lẫn <code>0</code> lỗi an toàn.</li>
  <li>Xuất ba tệp PDF tiếng Anh 1 trang, chạy phép thử sao chép–dán văn bản thuần kiểm ATS trên từng tệp, giữ nhịp coding có giờ trên <code>/codelab</code> và đặt lịch ngay cho năm buổi phỏng vấn thử có chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a> (sau đó chuyển thành kế hoạch 90 ngày ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Bài 12.3</a>). Bạn cũng có thể đối chiếu lộ trình dài hạn tại <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a> hoặc <a href="/roadmap/ai-engineer">AI Engineer</a>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-cv-jd-line-auditor.mjs</code> in <code>TAILORED_PASS</code> trên cả ba bản may đo (<code>OK 8/8</code>), <code>02-kit-cross-consistency-auditor.mjs</code> in <code>KIT_VERIFIED_READY_FOR_MOCKS</code> với <code>0 blockers</code>, <code>03-capstone-kit-readiness-math.py</code> đạt <code>READY_FOR_CH12_2_MOCKS</code> với <code>0</code> lỗi an toàn, và cả ba bản PDF xuất ra đều dán chữ đúng thứ tự.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Application Kit (Bộ hồ sơ ứng tuyển)</span><span class="v">Bốn tài liệu khớp nhau — CV may đo, portfolio kiểm chứng được, kho 12 câu chuyện và danh sách mục tiêu — được kiểm toán như một thể thống nhất.</span></div>
  <div class="kv"><span class="k">Master Bullet Bank (Kho gạch đầu dòng gốc)</span><span class="v">Một tệp nguồn chân lý duy nhất chứa các dòng dự án đã kiểm chứng để xuất mọi bản CV may đo mà không bị lệch dữ kiện.</span></div>
  <div class="kv"><span class="k">Orphan Claim (Dòng CV mồ côi)</span><span class="v">Một gạch đầu dòng hoặc kỹ năng ghi trên CV nhưng không có bằng chứng trên portfolio hay câu chuyện STAR+L chống lưng khi bị hỏi xoáy.</span></div>
  <div class="kv"><span class="k">90-Second Case Study (Hồ sơ dự án 90 giây)</span><span class="v">Bài trình bày dự án gọn, sạch NDA nêu rõ ràng buộc, kiến trúc, đánh đổi kỹ thuật và sự cố thật để kỹ sư kiểm chứng dưới hai phút.</span></div>
  <div class="kv"><span class="k">Hard Veto Gate (Cổng điểm liệt cứng)</span><span class="v">Quy tắc sẵn sàng chặn toàn bộ hồ sơ nếu có một lỗi chí mạng (rò NDA, số bịa, hoặc một trụ cột dưới 6/10) bất chấp điểm trung bình cao.</span></div>
  <div class="kv"><span class="k">Tiered Target List (Danh sách mục tiêu theo bậc)</span><span class="v">Bậc thang công ty từ Bậc 1 OJT → Bậc 2 Sản phẩm khu vực → Bậc 3 Big Tech toàn cầu, lập hoàn toàn từ cổng tuyển dụng chính thức.</span></div>
  <div class="kv"><span class="k">Background Check (Kiểm tra lý lịch)</span><span class="v">Bước xác minh sau khi nhận offer nhằm đối chiếu chính xác ngày tốt nghiệp, lịch sử làm việc và chức danh với CV đã nộp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Xem CV, portfolio, kho 12 câu chuyện và danh sách công ty theo bậc là một khối khớp nhau — chỉ một mâu thuẫn ngày tháng hay một lỗi rò NDA có thể chặn cả bộ hồ sơ.</li>
  <li>Giữ một Kho Gạch Đầu Dòng Gốc và may đo từng dòng thành ba bản CV tiếng Anh 1 trang cho Bậc 1, Bậc 2 và Bậc 3, tuyệt đối không bịa từ khoá chưa học.</li>
  <li>Chọn hai, ba dự án mạnh nhất của bạn làm trụ cột cho portfolio 90 giây, ghi đúng phạm vi thật và không bịa số người dùng.</li>
  <li>Buộc mọi gạch đầu dòng trên CV vào ít nhất một mã câu chuyện trong kho 12 câu chuyện để mọi phát biểu đều trụ vững trước câu hỏi đào sâu năm tầng và văn hoá từng hãng.</li>
  <li>Lập danh sách công ty theo 3 bậc chỉ từ cổng tuyển dụng chính thức, phòng chống recruiter giả cùng lộ bí mật, và nộp theo đợt 3 bậc cân bằng thay vì dồn toàn bộ vào Bậc 3 nguội.</li>
  <li>Đừng vội rải đơn ngay — mang bộ hồ sơ đã kiểm toán sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a> để thử lửa qua năm buổi phỏng vấn thử có chấm điểm trước.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire (Quy trình tuyển chính thức)</span><span class="lc-sub">Trang chính thức của Amazon giải thích các chặng nộp đơn, bài kiểm tra và vòng loop để đối chiếu danh sách mục tiêu Bậc 3.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Amazon — Leadership Principles (Nguyên văn chính thức)</span><span class="lc-sub">Đọc nguyên văn đầy đủ các nguyên tắc lãnh đạo của Amazon trước khi khớp kho 12 câu chuyện và gạch đầu dòng CV.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Tài liệu chính thức của Google về lọc hồ sơ, phỏng vấn cấu trúc, hội đồng tuyển dụng và ghép đội.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Hướng dẫn chính thức của đội tuyển dụng Microsoft về viết CV, chuẩn bị phỏng vấn và tư duy phát triển.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🛒</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers (Cổng tuyển dụng chính thức)</span><span class="lc-sub">Nguồn tin tuyển dụng khu vực chính thức để đối chiếu từ khoá khi may đo bản CV Bậc 2 cho Backend, SRE hoặc AI Product.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚗</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Cổng tuyển dụng chính thức)</span><span class="lc-sub">Trang vị trí kỹ thuật và chương trình sinh viên chính thức của Grab cho danh sách mục tiêu Bậc 2.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Tài liệu miễn phí, thực tế về cách viết CV kỹ sư phần mềm tiếng Anh, kiểm ATS và chuẩn bị vòng tuyển big tech.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bài postmortem công khai chuẩn mực cho thấy một bài viết sự cố minh bạch, cụ thể và không đổ lỗi tạo uy tín kỹ thuật lớn thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — Five scored mock loops: coding, design, SRE or ML, behavioral, English|||12.2 — Năm buổi thử có chấm điểm: coding, design, SRE hoặc ML, behavioral, tiếng Anh",
      slug: "pvbt-12-2-nam-buoi",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổ chức trọn vẹn năm buổi phỏng vấn thử có chấm điểm trong 14 ngày (coding, system design, SRE hoặc ML/AI, behavioral, tiếng Anh), chọn và hiệu chuẩn người phỏng vấn thử, rồi tổng hợp bảng điểm cùng ngưỡng sẵn sàng theo ba bậc sự nghiệp.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Capstone — Five Scored Mock Loops</span>
<h2>Stress-test your entire application kit across five scored loops in fourteen days</h2>
<p class="lead">A clean CV and a verified portfolio from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1</a> only open the door; the real interview loop tests whether all five of your skills hold up together under time pressure and independent scoring. In this capstone step, you will schedule five full scored mock loops over two weeks, pick and calibrate the right mock interviewers so friendly praise does not fool you, and aggregate every rubric into a single three-tier readiness packet ready for your 90-day plan in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Lesson 12.3</a>.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-1-phong-van-thu">IT Interview Prep 9.1</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-10-4-mock-cuoi">10.4</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-5-thu-3">Coding Interview Prep 11.4</a>, and <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-3-tu-cham">Technical English at Work 8.3</a>: how to record a single junior-level mock, run an individual coding rehearsal, and write a basic self-review. You also practiced each isolated big-tech round in Chapter 11 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">11.1 Coding</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">11.2 Design</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">11.3 SRE/ML</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">11.4 Behavioral</a>). This lesson does not repeat those individual prompts; instead, it teaches the <strong>five-loop orchestration</strong> — a 14-day schedule with a stamina test, interviewer calibration, a standalone English live loop, and hiring-committee readiness thresholds across all three career tiers.</p></div>

<h3>1. Why you must run all five loops together instead of isolated rounds</h3>
<p>Think of a graduation exam or a flight-readiness check before takeoff. Passing a math quiz on a relaxed Sunday morning and passing an English test two months later tells you very little about what happens when five independent examiners grade all five subjects in the same window and sit down together to decide whether you graduate. In a big-tech or regional-tech loop, <strong>a high score in one round does not cancel out a failure in another</strong>, and cognitive fatigue from switching gears between coding, architecture, debugging, behavioral stories, and spoken English exposes weaknesses that isolated practice hides.</p>

<p>Real engineering incidents teach the same lesson. On <strong>March 10, 2026</strong>, on <code>notes.example</code>, a backend Docker image built green, pushed green, and swapped green, yet the live API crashed with HTTP 502 for roughly seven minutes because it used an Alpine/musl base image while the Prisma engine required glibc — proving that a green build is not a runnable service. Even more famously, in the official postmortem of the <strong>GitLab.com database outage on January 31, 2017</strong> (published February 10, 2017 on <code>about.gitlab.com</code>), engineers discovered during a real crisis that five separate backup and recovery mechanisms failed because they had not been regularly tested end-to-end under realistic conditions. Reading algorithms and rehearsing answers silently is like having untested backups; five timed, scored mock loops in two weeks is your live failover drill.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">L1 · Coding (25%)</span><span class="lz-v">Two timed Medium/Hard problems in 45 minutes (Node.js or Python): clarify constraints, speak trade-offs aloud, write clean code, dry-run edge cases without relying on an IDE debugger.</span></div>
<div class="lz-layer"><span class="lz-k">L2 · System Design (20%)</span><span class="lz-v">45-minute structured architecture: scope requirements, explicit back-of-the-envelope estimates (NALSD style), clean 4-zone diagram, deep dive under probing, honest trade-offs.</span></div>
<div class="lz-layer"><span class="lz-k">L3 · Track Specialist (20%)</span><span class="lz-v">Choose your primary track: <strong>DevOps/SRE</strong> (live Linux/network/DB troubleshooting, mitigation first, NALSD numbers) OR <strong>ML/AI Engineer</strong> (ML fundamentals, ML/LLM system design, cost and safety).</span></div>
<div class="lz-layer"><span class="lz-k">L4 · Behavioral / LP (20%)</span><span class="lz-v">45 minutes in English anchored to your 12-story bank<code></code>, surviving 5-layer probing with personal "I" ownership and real receipts.</span></div>
<div class="lz-layer"><span class="lz-k">L5 · English Live Tech (15%)</span><span class="lz-v">40-minute standalone communication stress test: understanding unfamiliar accents, clarifying ambiguous specs aloud, explaining your own architecture clearly at 110–145 WPM, and recovering honestly when stuck.</span></div>
</div>

<table>
<thead>
<tr>
<th>Dimension</th>
<th>Isolated Chapter 11 mocks</th>
<th>Capstone five-loop sprint (Lesson 12.2)</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Scope</strong></td>
<td>One round at a time, fresh brain, single-round rubric.</td>
<td>All five rounds scored inside one 14-day window and aggregated like a hiring committee.</td>
</tr>
<tr>
<td><strong>Cognitive switching</strong></td>
<td>No back-to-back fatigue between different mental modes.</td>
<td>Includes a deliberate back-to-back pair in Week 2 (15-minute break) to test onsite stamina.</td>
</tr>
<tr>
<td><strong>Cross-round audit</strong></td>
<td>Cannot catch contradictions between CV, Behavioral, and SRE/Design.</td>
<td>Checks cross-loop gaps (for example, strong Coding paired with silent English or weak system proof).</td>
</tr>
<tr>
<td><strong>English assessment</strong></td>
<td>Embedded as one sub-axis inside Behavioral or Design.</td>
<td>Gets its own dedicated 40-minute scored loop (<code>L5</code>) with cross-accent listening and live recovery.</td>
</tr>
<tr>
<td><strong>Output deliverable</strong></td>
<td>Four separate round debrief notes.</td>
<td>One calibrated <strong>Five-Loop Readiness Packet</strong> with Tier 1/2/3 verdicts and Top 3 bottlenecks for Lesson 12.3.</td>
</tr>
</tbody>
</table>

<div class="note-ct"><strong>Which Track L3 should you choose right now?</strong> If, like the sample candidate Minh, you aim for a DevOps/Backend internship first and an AI Engineer role later, pick <strong>DevOps/SRE</strong> as your <code>L3</code> for your first 14-day sprint because Minh's evidence on <code>notes.example</code> (Cloudflare, Nginx, Docker Compose on a 6 GB VPS, off-VPS builds, smoke tests, sample deploy/disk/502 incidents) and <code>TaskHub</code> is already production-grade today. Once you complete the upcoming AI courses (<a href="/courses/machine-learning">Machine Learning Fundamentals</a>, <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>, <a href="/courses/rag-vector-search">RAG &amp; Vector Search</a>, <a href="/courses/ai-agents">AI Agents</a> — currently in preparation), run a second 14-day sprint with <strong>ML/AI Engineer</strong> as your <code>L3</code>, anchored by your multi-provider LLM gateway and cost-cap work.</div>

<h3>2. The two-week schedule: a 14-day rhythm with repair buffers and a stamina test</h3>
<p>Think of training for a half-marathon. Running five races across a single weekend breaks your legs before you can fix your stride; running one race every six weeks lets your endurance fade between attempts. Fourteen days is the sweet spot for a full mock loop: short enough that all five scores reflect your <em>current</em> ability simultaneously, yet spaced enough to give you <strong>36 to 48 hours of surgical repair</strong> after each Week-1 round before Week 2 tests your back-to-back stamina.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Day 1 (Mon)</span><span class="lz-t">L1 · Timed Coding</span><span class="lz-d">45m mock (2 Medium/Hard) + 15m debrief. Establishes your baseline pace and error log entries.</span></div>
<div class="lz-step"><span class="lz-k">Days 2–3</span><span class="lz-t">48h Repair Buffer</span><span class="lz-d">Re-solve missed edge cases on <code>/codelab</code>, review time split, no new heavy mock yet.</span></div>
<div class="lz-step"><span class="lz-k">Day 4 (Thu)</span><span class="lz-t">L5 · English Live Tech</span><span class="lz-d">40m standalone spoken drill (clarify, architecture walkthrough, accent recovery) + 10m notes.</span></div>
<div class="lz-step"><span class="lz-k">Days 5–6</span><span class="lz-t">Audio Surgery</span><span class="lz-d">Replay recording, cut filler words, practice clarifying phrases from Lesson 8.2 and <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-4-nghe">Technical English 6.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">Day 7 (Sun)</span><span class="lz-t">L2 · System Design</span><span class="lz-d">Morning 45m mock + 15m debrief. Fresh brain for estimating QPS, storage, and 4-zone whiteboard.</span></div>
<div class="lz-step"><span class="lz-k">Days 8–9</span><span class="lz-t">3-Pass Audit</span><span class="lz-d">Audit timestamps (HLD done before min 25?), redraw messy diagram cleanly, prep cue cards.</span></div>
<div class="lz-step"><span class="lz-k">Day 10 (Wed)</span><span class="lz-t">Back-to-Back: L3 + L4</span><span class="lz-d">19:00 <code>L3</code> (SRE or ML) → 15m water break → 20:15 <code>L4</code> (Behavioral in English). Real onsite stamina test.</span></div>
<div class="lz-step"><span class="lz-k">Days 11–14</span><span class="lz-t">Surgery &amp; Readiness Packet</span><span class="lz-d">48h repair on weakest loop (Days 11–12), then aggregate all 5 scorecards into your final packet (Days 13–14).</span></div>
</div>

<p>This calendar is deliberately shaped around a university student or intern schedule (university daytime classes or OJT working hours): weekday mocks sit in the 19:00–21:15 evening window, System Design sits on Sunday morning when mental energy is highest, and the back-to-back pair happens on Wednesday night of Week 2 — <em>after</em> you have already warmed up your English in Day 4 and your architecture phrasing in Day 7. Placing <code>L5 English</code> early on Day 4 is intentional: if spoken English is your main bottleneck, catching it on Day 4 lets you fix phrasing and pacing <em>before</em> you carry English into <code>L2 Design</code>, <code>L3 Track</code>, and <code>L4 Behavioral</code>.</p>

<table>
<thead>
<tr>
<th>Day</th>
<th>Time block</th>
<th>Activity</th>
<th>Mandatory deliverable</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Day 1 (Mon)</strong></td>
<td>19:30–20:30</td>
<td><strong>Loop 1: Timed Coding</strong> (45m + 15m debrief)</td>
<td>Code snapshot, timestamp log (Q1 vs Q2), 4-axis rubric score.</td>
</tr>
<tr>
<td><strong>Days 2–3</strong></td>
<td>45m/evening</td>
<td>Repair Coding errors + light <code>/codelab</code> re-solve</td>
<td>Updated Error Log + 1 clean dry-run re-recording of the bug you missed.</td>
</tr>
<tr>
<td><strong>Day 4 (Thu)</strong></td>
<td>19:30–20:20</td>
<td><strong>Loop 5: English Live Technical</strong> (40m + 10m debrief)</td>
<td>Full local audio recording + WPM, silence-gap, and recovery scorecard.</td>
</tr>
<tr>
<td><strong>Days 5–6</strong></td>
<td>45m/evening</td>
<td>English Audio Surgery + confirm Sunday mock brief</td>
<td>3 repaired 90-second explanations of <code>notes.example</code>, <code>TaskHub</code>, and <code>LabFlow</code>.</td>
</tr>
<tr>
<td><strong>Day 7 (Sun)</strong></td>
<td>09:00–10:00</td>
<td><strong>Loop 2: System Design</strong> (45m + 15m debrief)</td>
<td>Saved whiteboard PNG/PDF + back-of-the-envelope numbers + 5-axis rubric.</td>
</tr>
<tr>
<td><strong>Days 8–9</strong></td>
<td>45m/evening</td>
<td>3-Pass Design Recording Audit + send Day 10 briefs</td>
<td>Clean redrawn 4-zone diagram + confirmed Wednesday back-to-back partners.</td>
</tr>
<tr>
<td><strong>Day 10 (Wed)</strong></td>
<td>19:00–21:15</td>
<td><strong>Back-to-Back: Loop 3 (SRE or ML) + 15m break + Loop 4 (Behavioral)</strong></td>
<td>Two independent scorecards + fatigue note (did quality drop in hour 2?).</td>
</tr>
<tr>
<td><strong>Days 11–12</strong></td>
<td>60m/evening</td>
<td>48-hour Story Surgery &amp; weakest-loop patch</td>
<td>Patched cue cards (<code>[Receipt]</code>, <code>[Rejected]</code>, <code>[10x Scale]</code>) + postmortem/ML fix.</td>
</tr>
<tr>
<td><strong>Days 13–14</strong></td>
<td>90m weekend</td>
<td>Aggregate 5-Loop Readiness Packet</td>
<td>Calibrated scores, Tier 1/2/3 verdicts, Top 3 bottlenecks for Lesson 12.3.</td>
</tr>
</tbody>
</table>

<p>Let us run our first real verification tool in Node.js: <code>chay/pvbt-12-2-nam-buoi/01-two-week-mock-scheduler.mjs</code>. It builds both the SRE and ML 14-day plans and audits any proposed schedule against five hard invariants (all 5 loops present, 7–21 day span so signals do not go stale, max 2 mocks per day, minimum 36-hour repair buffer for non-back-to-back sessions, and at least 2 externally scored loops):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-2-nam-buoi/01-two-week-mock-scheduler.mjs (core audit excerpt)</span>
<span class="tok-comment">// Run: node chay/pvbt-12-2-nam-buoi/01-two-week-mock-scheduler.mjs</span>
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const REQUIRED_LOOPS = ['L1_CODING', 'L2_DESIGN', 'L3_TRACK', 'L4_BEHAVIORAL', 'L5_ENGLISH'];

export function auditSchedule(schedule) {
  const blockers = [];
  const warnings = [];
  const sessions = [...schedule.sessions].sort((a, b) =&gt; a.day - b.day);

  const seen = new Set(sessions.map((s) =&gt; s.id));
  for (const req of REQUIRED_LOOPS) {
    if (!seen.has(req)) blockers.push('MISSING_LOOP:' + req);
  }

  const spanDays = (sessions[sessions.length - 1]?.day ?? 0) - (sessions[0]?.day ?? 0) + 1;
  if (spanDays &lt; 7) blockers.push('CRAMMED_NO_REPAIR_WINDOW:span=' + spanDays + 'd');
  if (spanDays &gt; 21) blockers.push('STALE_SIGNAL_WINDOW:span=' + spanDays + 'd');

  const perDay = new Map();
  for (const s of sessions) perDay.set(s.day, (perDay.get(s.day) ?? 0) + 1);
  let backToBackDays = 0;
  for (const [day, count] of perDay.entries()) {
    if (count &gt; 2) blockers.push('BURNOUT_OVERLOAD:day=' + day + ',count=' + count);
    if (count === 2) backToBackDays++;
  }
  if (backToBackDays === 0) warnings.push('NO_BACK_TO_BACK_STAMINA_TEST');

  const externalCount = sessions.filter(
    (s) =&gt; !String(s.interviewerTier).startsWith('Tier_C_Solo')
  ).length;
  if (externalCount &lt; 2) blockers.push('ALL_SOLO_BLIND_SPOT:external=' + externalCount);

  return { verdict: blockers.length === 0 ? 'SCHEDULE_READY' : 'SCHEDULE_REJECTED', blockers, warnings };
}</code></pre>

<div class="out">=== 14-DAY FIVE-LOOP MOCK SCHEDULE (TRACK: SRE) ===
  Day 1 (Mon) 19:30-20:30 | L1 — Timed Coding (2 Medium/Hard problems, 45m + 15m debrief)
    Interviewer: Tier_A_Peer_Scripted | Buffer: 48h | After: Error log update, dry-run boundary bugs, Code Lab re-solve
  Day 4 (Thu) 19:30-20:20 | L5 — English Live Technical (Clarify, Think-Aloud, Cross-Accent Q&amp;A)
    Interviewer: Tier_B_Senior_Or_Tier_D_AI_Audio | Buffer: 48h | After: Replay recording, cut filler words, tighten notes.example/TaskHub explanations
  Day 7 (Sun) 09:00-10:00 | L2 — System Design 45m (Requirements, NALSD Math, Deep Dive, Trade-offs)
    Interviewer: Tier_B_Senior_Or_Alumni | Buffer: 48h | After: 3-pass recording audit, redraw clean 4-zone whiteboard, check estimates
  Day 10 (Wed) 19:00-20:00 [Back-to-Back #1] | L3 — DevOps/SRE (Live Troubleshooting + NALSD)
    Interviewer: Tier_B_Senior_Or_Peer_Scripted | Buffer: 0.25h | After: Stamina check: 15-minute reset before L4 Behavioral
  Day 10 (Wed) 20:15-21:15 [Back-to-Back #2] | L4 — Behavioral in English (Leadership Principles, 5-Layer Probing)
    Interviewer: Tier_B_Senior_Or_BarRaiser_Style | Buffer: 72h | After: 48h Story Surgery on notes.example &amp; TaskHub cue cards + Day 13-14 Final Packet
  Day 11-12 (Thu-Fri): 48h surgical repair on weakest loop + re-record 90s cue cards
  Day 13-14 (Sat-Sun): Aggregate 5-loop scorecard -&gt; Readiness Packet -&gt; Handoff to Lesson 12.3

=== SCHEDULE AUDIT SUMMARY ===
1) SRE 2-week plan : SCHEDULE_READY | span=10d | B2B_days=1 | buffers=4/4 | external=5/5
2) ML  2-week plan : SCHEDULE_READY | span=10d | B2B_days=1 | buffers=4/4 | external=5/5
3) Crammed 2-day   : SCHEDULE_REJECTED | blockers=7 (CRAMMED_NO_REPAIR_WINDOW:span=2d, BURNOUT_OVERLOAD:day=1,count=3)
4) Stale + Missing : SCHEDULE_REJECTED | blockers=MISSING_LOOP:L5_ENGLISH, STALE_SIGNAL_WINDOW:span=43d
5) All-Solo Blind  : SCHEDULE_REJECTED | blockers=ALL_SOLO_BLIND_SPOT:external=0

Unit tests: OK 8/8 assertions passed
Stress audit: 5,000 schedule checks (5000/5000 ready) in 6.23 ms (total 7.13 ms)</div>
<p><em>(Measured on authoring machine: macOS arm64, Node.js v26.8.1, single run — timing on your machine will differ.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Cramming all five mocks into one weekend or stretching them across two months.</strong> Cramming three mocks into Saturday and two into Sunday turns every session after the first into exhaustion with zero time to fix what broke — you collect five bruised scores and zero learning. Stretching five mocks across 60 days creates the opposite illusion: by the time you finish Loop 5, your Loop 1 coding speed has rusted, so the composite packet no longer represents who walks into an interview room next week. Keep the sprint tight inside 10–14 days with 48-hour repair buffers and exactly one back-to-back pair.</p></div>

<h3>3. Who your mock interviewers are: four sourcing tiers and the anti-leniency brief</h3>
<p>Think of a referee in a friendly football match. If your close friend refuses to call offside or hand out yellow cards because they do not want to embarrass you, you leave the pitch feeling invincible — and then get sent off in minute ten of the real tournament. <strong>The diagnostic value of a mock loop depends heavily on who sits across from you and whether they are armed with a strict script.</strong></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Tier A — Scripted Peer Swap (Classmates, university study group, algorithm partners)</div><div class="lz-nsub">Free, repeatable, and high-signal for <strong>L1 Coding</strong> and <strong>L3/L4</strong> — <em>only</em> when you hand your peer a strict interviewer script, hidden edge cases, and a scoring rubric 48 hours ahead. Trade: you run a 45m loop for them, they run one for you.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Tier B — Senior Engineer, Alumni, or OJT Mentor (1–5+ years experience)</div><div class="lz-nsub">Highest calibration value, especially for <strong>L2 System Design</strong>, <strong>L3 SRE/ML</strong>, and <strong>L4 Behavioral</strong>. Seniors know what "good" sounds like in production and will naturally interrupt vague hand-waving. Respect their time: ask for one focused 60-minute slot and send a clean Brief Packet two days early.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Tier C — Solo Timed Recording + Delayed Playback (Backup only)</div><div class="lz-nsub">Useful when a partner cancels at the last minute: screen-record + audio-record under a strict countdown, wait at least 12 hours to cool down, then grade yourself cold against the rubric. Never rely on Tier C for more than 1–2 of your 5 loops — you cannot surprise yourself with unexpected follow-ups.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Tier D — Honest AI Audio/Text Sparring (For L5 English &amp; follow-up reflexes)</div><div class="lz-nsub">Great for drilling spoken English clarification, varied prompts, and 5-layer "Why?" probing anytime at night. Watch out for <strong>AI praise bias (sycophancy)</strong>: unless you explicitly instruct the AI to grade strictly on missing evidence and refuse vague answers, default LLMs flatter you. And never use AI stealthily during a real or human-run mock loop.</div></div></div>
</div>

<table>
<thead>
<tr>
<th>Interviewer tier</th>
<th>Best loops</th>
<th>Main blind spot</th>
<th>How to neutralize bias</th>
<th>Model discount*</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Tier B — Senior / Alumni</strong></td>
<td><code>L2 Design</code>, <code>L3 SRE/ML</code>, <code>L4 Behavioral</code></td>
<td>Harder to schedule; may differ by company style.</td>
<td>Send 48h Brief + target tier (OJT vs Regional vs Big Tech).</td>
<td><code>0.00</code></td>
</tr>
<tr>
<td><strong>Tier A — Scripted Peer</strong></td>
<td><code>L1 Coding</code>, <code>L3</code>, <code>L4</code></td>
<td>Giving hints too early or softening No-Hire to Hire.</td>
<td>Require silent timer, written score before talk, exact hint rules.</td>
<td><code>-0.10</code></td>
</tr>
<tr>
<td><strong>Tier D — AI Audio Sparring</strong></td>
<td><code>L5 English</code>, <code>L4</code> follow-up drill</td>
<td>Polite flattery; misses screen/whiteboard pace.</td>
<td>Use strict rubric prompt demanding evidence quotes and red flags.</td>
<td><code>-0.20</code></td>
</tr>
<tr>
<td><strong>Tier C — Solo Recorded</strong></td>
<td>Emergency backup only (max 1–2 loops)</td>
<td>Zero surprise interruptions; self-grading bias.</td>
<td>Wait 12h before replay; score audio blind with eyes closed first.</td>
<td><code>-0.25</code></td>
</tr>
<tr>
<td><strong>Unscripted Friendly Peer</strong></td>
<td>Avoid for capstone scoring</td>
<td>Leniency bias (<code>+0.45</code> to <code>+0.60</code> inflation).</td>
<td>Upgrade them to Tier A by giving them the Brief Packet below.</td>
<td><code>-0.45</code></td>
</tr>
</tbody>
</table>
<p><em>(*Calibration discounts above are hypothetical teaching-model adjustments used in Demo 3 below so your readiness packet penalizes uncalibrated praise; they are not an official company formula.)</em></p>

<p>Even a fellow classmate who has never interviewed at Amazon or Google can become a sharp <strong>Tier A</strong> mock interviewer if you hand them a one-page <strong>Interviewer Brief Packet</strong> 48 hours before the session. Here is a ready-to-use invitation and 5-rule calibration brief you can copy and customize:</p>

<pre><code class="language-text">=== MESSAGE TO REQUEST A 60-MIN MOCK (SENIOR / ALUMNI / PEER) ===
Subject: Quick 60-min mock interview request (strict scoring, prep packet ready)

Hi [Name],
I am finishing a 2-week mock sprint targeting [Outsourcing DevOps OJT / Shopee Backend / New Grad SWE].
Could I borrow 60 minutes on [Day, Time] for a [System Design / SRE / Behavioral] mock?
To save your prep time, I already prepared a 1-page prompt + rubric + my 1-page CV and 90-second
project summary (notes.example &amp; TaskHub). Please grade me strictly — a tough No-Hire now helps
me far more than polite feedback. Happy to swap a coding mock for you anytime!

=== 5-RULE ANTI-LENIENCY BRIEF FOR YOUR INTERVIEWER ===
1. Stay in character for the full 45 minutes: do NOT rescue me during the first 60 seconds of silence.
2. Give hints ONLY if I explicitly ask or stay stuck &gt; 4 minutes — and log every hint on the rubric.
3. Interrupt politely if I ramble &gt; 2 minutes or say "we" instead of "I" ("What did YOU personally write?").
4. Write your 1.0-4.0 score and 3 verbatim evidence quotes BEFORE discussing feedback with me.
5. Flag any Hard Veto immediately: unverified numbers, NDA/secret leak, blaming teammates, or blind restarts.</code></pre>

<p>Because Chapter 11 already gave you full standalone scripts for <code>L1</code>–<code>L4</code>, here is the missing piece you need for Day 4: the standalone <strong>Loop 5 — English Live Technical Communication (40 minutes)</strong> protocol and rubric, anchored to your real projects and the multi-accent listening habits from <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-4-nghe">Technical English 6.4</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Lesson 8.2</a>:</p>

<pre><code class="language-text">=== LOOP 5 PROTOCOL: ENGLISH LIVE TECHNICAL COMMUNICATION (40 MIN + 10 MIN DEBRIEF) ===
[Min 00-05] Phase 1 — Ambiguous Spec &amp; Clarification Under Pace
  Interviewer reads a 3-sentence intentionally vague task at normal international pace (or uses a
  non-US accent clip / AI voice with Indian, Japanese, or British cadence):
  "We need a weekly cleanup job on our booking server because disk keeps filling up during builds.
   How would you scope it safely?"
  Pass signal: Candidate asks 2-3 crisp closed clarifying questions ("To confirm, are we running on
  a single VPS or multiple nodes? Should cleanup skip active build layers?"), paraphrases back, no panic.

[Min 05-18] Phase 2 — Architecture Walkthrough of Your Own System (notes.example or TaskHub)
  Prompt: "Walk me through the request path of notes.example (or TaskHub's AI agent lease loop),
  one real bottleneck you hit, and one trade-off you accepted."
  Pass signal: Clear top-down structure (Cloudflare -&gt; Nginx -&gt; Docker Compose -&gt; Express/Postgres/Redis),
  steady 110-145 WPM, short sentences (&lt;= 22 words), concrete receipts (6 GB VPS, off-VPS build after
  exit 137 / 7.6 GB cache, or 60-second heartbeat scanner marking expired leases Blocked).

[Min 18-30] Phase 3 — Live Polite Interruption &amp; Trade-Off Defense
  Interviewer interrupts twice mid-sentence:
  Probe A: "Wait — why not just add a bigger disk instead of moving Docker builds off the VPS?"
  Probe B: "Sorry, your audio cut out for five seconds — can you summarize your LLM cost guardrails
  in two sentences?"
  Pass signal: Does NOT get flustered; pauses 2 seconds, answers directly first ("Yes, a bigger disk
  delays the symptom, but parallel builds also hit RAM exit 137 on 6 GB..."), then gives 2-sentence recap.

[Min 30-40] Phase 4 — Honest Recovery When You Do Not Know a Term or Answer
  Prompt: "How would you tune Linux cgroup v2 memory.high for multi-tenant isolation at 100x scale?"
  Pass signal: Zero bluffing. Uses an honest bridge ("I have not tuned cgroup v2 in production yet;
  my experience is Docker memory limits on a single VPS. Here is how I would verify it first...").

=== LOOP 5 SCORING RUBRIC (1.0 - 4.0 TEACHING SCALE) ===
  4.0 (Strong): 110-145 WPM, &lt;= 1 awkward pause &gt; 10s, crisp paraphrasing, recovers smoothly from interruptions.
  3.0 (Ready) : Understandable despite minor grammar/accent slips; clarifies aloud; honest when unsure.
  2.0 (Weak)  : Multiple dead silences &gt; 15s, speaks &gt; 165 WPM when stressed, or drifts off-topic when interrupted.
  1.0 (Veto)  : Cannot clarify basic constraints, switches to Vietnamese, or bluffs technical facts to hide confusion.</code></pre>

<h3>4. Unified five-loop scorecard, calibration math, and three-tier readiness thresholds</h3>
<p>Think of a pre-flight safety inspection across five aircraft systems: engines, wings, radar, brakes, and radio. If four systems score 10/10 and the brakes score 1/10, nobody averages them to 8.2/10 and clears the plane for takeoff! Hiring committees work the exact same way. A candidate who crushes Coding (3.8/4.0) while freezing in Spoken English (1.8/4.0) or bluffing metrics in Behavioral gets rejected even if their simple average looks respectable.</p>

<p>Let us build the <strong>unified five-loop readiness math</strong> cleanly from intuition to hand calculation to NumPy verification. <em>Note: all weights, thresholds, calibration discounts, and Monte Carlo distributions below are a hypothetical teaching model designed for self-assessment — not the proprietary internal formula of Amazon, Google, Microsoft, Shopee, or Grab.</em></p>

<ul>
<li><strong>Plain-English rule:</strong> Your calibrated score in each loop is your raw score minus any interviewer leniency discount (clamped to <code>1.0–4.0</code>). Your composite score is the weighted sum of all five calibrated loops. To earn <code>GO_APPLY</code> for a target tier, you must pass <strong>three gates at once</strong>: (1) composite score above the tier bar, (2) <em>weakest single loop</em> above the tier floor, and (3) <strong>zero Hard Veto flags</strong> (no fabricated numbers, no NDA/secret leak, no cheating, no blaming teammates).</li>
<li><strong>Standard symbols:</strong>
  <code>s<sub>k</sub></code> = raw score of loop <code>k</code> (scale <code>1.0–4.0</code>, for <code>k = 1..5</code>);
  <code>b<sub>k</sub></code> = interviewer leniency discount for loop <code>k</code> (<code>0.00</code> for calibrated senior, up to <code>0.55</code> for an uncalibrated friendly peer);
  <code>c<sub>k</sub> = clip(s<sub>k</sub> − b<sub>k</sub>, 1.0, 4.0)</code> = calibrated loop score;
  <code>w<sub>k</sub></code> = loop weights <code>[0.25, 0.20, 0.20, 0.20, 0.15]</code> summing to <code>Σ w<sub>k</sub> = 1.00</code>;
  <code>S<sub>cal</sub> = Σ<sub>k=1..5</sub> w<sub>k</sub> · c<sub>k</sub></code> = calibrated composite score;
  <code>F<sub>cal</sub> = min<sub>k</sub>(c<sub>k</sub>)</code> = weakest-loop floor.</li>
<li><strong>Hand calculation on three concrete profiles:</strong>
  <ol>
    <li><strong>Profile A — Spiky Coder</strong> <code>[3.8, 2.8, 3.0, 2.2, 1.8]</code> with calibrated interviewers (<code>b<sub>k</sub> = 0</code>):
      <code>S<sub>cal</sub> = 0.25×3.8 + 0.20×2.8 + 0.20×3.0 + 0.20×2.2 + 0.15×1.8 = 0.95 + 0.56 + 0.60 + 0.44 + 0.27 = 2.8200</code>.
      Looks decent at first glance, yet <code>F<sub>cal</sub> = 1.80</code> (<code>L5_English</code>) falls below even the Tier 1 floor (<code>2.00</code>) and far below Tier 2 (<code>2.50</code>) → Tier 2 verdict is <code>REBUILD_90D</code>!</li>
    <li><strong>Profile B — Friendly Peer Bias</strong> <code>[3.4, 3.3, 3.4, 3.5, 3.2]</code> scored by lenient friends (<code>b<sub>k</sub> = 0.55</code>):
      Raw composite <code>S<sub>raw</sub> = 0.25×3.4 + 0.20×3.3 + 0.20×3.4 + 0.20×3.5 + 0.15×3.2 = 0.85 + 0.66 + 0.68 + 0.70 + 0.48 = 3.3700</code> (looks like a Tier 3 Big Tech pass!).
      After subtracting <code>0.55</code> leniency bias, calibrated scores drop to <code>[2.85, 2.75, 2.85, 2.95, 2.65]</code> → <code>S<sub>cal</sub> = 2.8200</code>, <code>F<sub>cal</sub> = 2.65</code> → Tier 3 verdict collapses from <code>GO_APPLY</code> to <code>REBUILD_90D</code>!</li>
    <li><strong>Profile D — Big Tech Ready</strong> <code>[3.5, 3.4, 3.5, 3.4, 3.2]</code> with calibrated interviewers (<code>b<sub>k</sub> = 0</code>):
      <code>S<sub>cal</sub> = 0.25×3.5 + 0.20×3.4 + 0.20×3.5 + 0.20×3.4 + 0.15×3.2 = 0.875 + 0.68 + 0.70 + 0.68 + 0.48 = 3.4150</code>, <code>F<sub>cal</sub> = 3.20 &gt;= 3.00</code> → <code>GO_APPLY</code> across all three tiers.</li>
  </ol>
</li>
</ul>

<p>Now let us verify those exact hand calculations in Python + NumPy and run a <strong>20,000-loop Monte Carlo committee simulation</strong> (<code>seed=42</code>) in <code>chay/pvbt-12-2-nam-buoi/02-five-loop-committee-math.py</code> to see how badly friendly-peer inflation and 1-day cramming distort your readiness signal:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-12-2-nam-buoi/02-five-loop-committee-math.py (core excerpt)</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-12-2-nam-buoi/02-five-loop-committee-math.py</span>
import numpy as np

LOOP_NAMES = ["L1_Coding", "L2_Design", "L3_Track", "L4_Behav", "L5_English"]
WEIGHTS = np.array([0.25, 0.20, 0.20, 0.20, 0.15], dtype=float)
TIERS = {
    "Tier1_OutsOJT":        {"min_weighted": 2.60, "min_floor": 2.00},
    "Tier2_Shopee_Grab":    {"min_weighted": 3.00, "min_floor": 2.50},
    "Tier3_BigTech_Global": {"min_weighted": 3.30, "min_floor": 3.00},
}

def evaluate_packet(scores, leniency_bias=0.0, hard_veto=False):
    raw = np.asarray(scores, dtype=float)
    calibrated = np.clip(raw - leniency_bias, 1.0, 4.0)
    cal_weighted = float(np.dot(WEIGHTS, calibrated))
    cal_floor = float(np.min(calibrated))
    tier_status = {}
    for tier_name, rule in TIERS.items():
        if hard_veto:
            tier_status[tier_name] = "BLOCKED_VETO"
        elif cal_weighted &gt;= rule["min_weighted"] and cal_floor &gt;= rule["min_floor"]:
            tier_status[tier_name] = "GO_APPLY"
        elif cal_weighted &gt;= rule["min_weighted"] - 0.30 and cal_floor &gt;= rule["min_floor"] - 0.50:
            tier_status[tier_name] = "PATCH_2W"
        else:
            tier_status[tier_name] = "REBUILD_90D"
    return cal_weighted, cal_floor, tier_status</code></pre>

<div class="out">=== PART A: 5-LOOP COMPOSITE SCORE &amp; HARD VETO GATE (HYPOTHETICAL TEACHING MODEL) ===
Weights: {'L1_Coding': 0.25, 'L2_Design': 0.2, 'L3_Track': 0.2, 'L4_Behav': 0.2, 'L5_English': 0.15} (sum=1.00)
  A_Spiky_Coder          | raw=2.8200 | cal=2.8200 | floor=1.80 (L5_English) | T1=PATCH_2W | T2=REBUILD_90D | T3=REBUILD_90D
  B_Friendly_Peer_Bias   | raw=3.3700 | cal=2.8200 | floor=2.65 (L5_English) | T1=GO_APPLY | T2=PATCH_2W | T3=REBUILD_90D
  C_Balanced_Tier2       | raw=3.0400 | cal=3.0400 | floor=2.80 (L5_English) | T1=GO_APPLY | T2=GO_APPLY | T3=PATCH_2W
  D_BigTech_Ready        | raw=3.4150 | cal=3.4150 | floor=3.20 (L5_English) | T1=GO_APPLY | T2=GO_APPLY | T3=GO_APPLY
  E_Integrity_Veto       | raw=3.5300 | cal=3.5300 | floor=3.40 (L5_English) | T1=BLOCKED_VETO | T2=BLOCKED_VETO | T3=BLOCKED_VETO

=== PART B: MONTE CARLO COMMITTEE SIMULATION (N=20,000, seed=42, SYNTHETIC) ===
  Real calibrated loop -&gt; Tier3 pass    |   2.36% | [#---------------------------]
  Friendly peer (+0.55) -&gt; Claims T3    |  92.36% | [##########################--]
  False Confidence (Claims T3, fails)   |  90.14% | [#########################---]
  Crammed 1-day fatigue -&gt; Tier2 pass   |  12.34% | [###-------------------------]
  14-day spaced + repair -&gt; Tier2 pass  |  96.47% | [###########################-]
  14-day spaced + repair -&gt; Tier3 pass  |  24.73% | [#######---------------------]

Unit tests: OK 7/7 assertions passed | Elapsed: 21.84 ms</div>
<p><em>(Synthetic teaching simulation run on authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — timing on your machine will differ.)</em></p>

<p>Read that ASCII chart twice — it explains why so many strong self-taught candidates feel shocked after a real rejection. In our synthetic model of a borderline Tier 3 candidate, an uncalibrated friendly peer with just <code>+0.55</code> leniency bias produces a <strong>90.14% False Confidence Rate</strong>: your friend tells you "you crushed it, apply to Big Tech tomorrow," while the real calibrated committee still clears you only <code>2.36%</code> of the time. Likewise, cramming all five rounds into one fatigued day drops the synthetic Tier 2 pass rate to <code>12.34%</code>, whereas spacing them over 14 days with targeted 48-hour repairs lifts it to <code>96.47%</code>.</p>

<p>If you want to draw a visual 5-loop bar chart against the Tier 1 / Tier 2 / Tier 3 threshold lines on your own laptop, you can run this short optional <code>matplotlib</code> script <em>(not executed in this article — the authoring machine does not have <code>matplotlib</code> installed; on your machine run <code>uv add matplotlib</code> or <code>pip install matplotlib</code> and plot the exact same calibrated scores from Demo 2 above)</em>:</p>

<pre><code class="language-python"><span class="tok-comment"># Optional local chart (not run on authoring machine — needs matplotlib on your machine)</span>
import matplotlib.pyplot as plt

loops = ["L1 Coding", "L2 Design", "L3 Track", "L4 Behav", "L5 English"]
scores = [3.4, 3.1, 3.3, 3.2, 2.8]  <span class="tok-comment"># replace with your calibrated scores</span>

plt.figure(figsize=(8, 4))
plt.bar(loops, scores)
plt.axhline(2.0, linestyle=":", label="Tier 1 floor (2.0)")
plt.axhline(2.5, linestyle="--", label="Tier 2 floor (2.5)")
plt.axhline(3.0, linestyle="-", label="Tier 3 floor (3.0)")
plt.ylim(0, 4.2)
plt.ylabel("Calibrated Score (1.0 - 4.0)")
plt.title("Five-Loop Capstone Scorecard vs Tier Floors")
plt.legend()
plt.tight_layout()
plt.show()</code></pre>

<p>Here is the complete <strong>Three-Tier Readiness Threshold Table</strong> mapping your calibrated 5-loop scorecard to concrete next actions before Lesson 12.3:</p>

<table>
<thead>
<tr>
<th>Career tier (from Lesson 12.1 target list)</th>
<th><code>GO_APPLY</code> threshold</th>
<th><code>CONDITIONAL_PATCH_2W</code></th>
<th><code>HOLD_REBUILD_90D</code> or <code>BLOCKED_VETO</code></th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Tier 1 — Outsourcing OJT / Intern</strong> (DevOps / Backend)</td>
<td><code>S<sub>cal</sub> &gt;= 2.60</code> AND <code>F<sub>cal</sub> &gt;= 2.00</code> AND <code>0 vetoes</code></td>
<td><code>S<sub>cal</sub> &gt;= 2.30</code> AND <code>F<sub>cal</sub> &gt;= 1.50</code> → patch weakest loop 2 weeks, then apply.</td>
<td>Below floor or any integrity veto → fix foundation before applying.</td>
</tr>
<tr>
<td><strong>Tier 2 — VN Product / Shopee / Grab</strong> (Regional)</td>
<td><code>S<sub>cal</sub> &gt;= 3.00</code> AND <code>F<sub>cal</sub> &gt;= 2.50</code> AND <code>0 vetoes</code></td>
<td><code>S<sub>cal</sub> &gt;= 2.70</code> AND <code>F<sub>cal</sub> &gt;= 2.00</code> → run 2-week targeted sprint on Top 2 bottlenecks.</td>
<td>Below floor or veto → enroll bottlenecks into the 90-day plan (Lesson 12.3).</td>
</tr>
<tr>
<td><strong>Tier 3 — Big Tech Global</strong> (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta)</td>
<td><code>S<sub>cal</sub> &gt;= 3.30</code> AND <code>F<sub>cal</sub> &gt;= 3.00</code> AND <code>0 vetoes</code></td>
<td><code>S<sub>cal</sub> &gt;= 3.00</code> AND <code>F<sub>cal</sub> &gt;= 2.50</code> → apply to Tier 2 now while patching Tier 3 gap for 2–4 weeks.</td>
<td>Below floor or veto → do NOT burn a big-tech cooling-off window; build evidence in 90-day plan.</td>
</tr>
</tbody>
</table>

<p>Now run the capstone aggregator <code>chay/pvbt-12-2-nam-buoi/03-five-loop-readiness-packet.mjs</code>. It takes all five raw debrief records, applies the interviewer calibration discount, detects cross-loop contradictions (such as <code>SILENT_CODER_ENGLISH_LAG</code> when Coding exceeds English by <code>&gt;= 1.0</code>), enforces the Hard Veto Gate, and outputs the ranked <strong>Top 3 Bottlenecks</strong> ready to drop straight into Lesson 12.3:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-2-nam-buoi/03-five-loop-readiness-packet.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/pvbt-12-2-nam-buoi/03-five-loop-readiness-packet.mjs</span>
const INTERVIEWER_LENIENCY_DISCOUNT = {
  SENIOR_CALIBRATED: 0.0,
  PEER_SCRIPTED_STRICT: 0.1,
  PEER_FRIENDLY_UNSCRIPTED: 0.45,
  SOLO_RECORDED_SELF: 0.25,
  AI_SPARRING_AUDIO: 0.2
};

export function aggregateReadinessPacket(packet) {
  <span class="tok-comment">// 1. Calibrate each loop score, accumulate weighted total &amp; floor, collect Hard Veto flags</span>
  <span class="tok-comment">// 2. Check cross-loop contradictions:</span>
  <span class="tok-comment">//    - L4_BEHAVIORAL - L3_TRACK &gt;= 1.0 -&gt; BEHAVIORAL_EXCEEDS_TRACK_PROOF</span>
  <span class="tok-comment">//    - L1_CODING - L5_ENGLISH   &gt;= 1.0 -&gt; SILENT_CODER_ENGLISH_LAG</span>
  <span class="tok-comment">// 3. Evaluate Tier 1 (OJT), Tier 2 (Regional), Tier 3 (Big Tech) verdicts</span>
  <span class="tok-comment">// 4. Rank Top 3 lowest calibrated loops -&gt; handoff list for Lesson 12.3</span>
}</code></pre>

<div class="out">=== FIVE-LOOP READINESS PACKET AGGREGATOR (TEACHING MODEL) ===
--- Minh_Sprint_1_Diagnostic (Track: SRE) ---
  Composite: raw=2.945 | calibrated=2.8 | floor=2.2
  Verdicts : T1_OJT=GO_APPLY | T2_Regional=CONDITIONAL_PATCH_2W | T3_BigTech=HOLD_REBUILD_90D
  Vetoes   : NONE
  Warnings : SILENT_CODER_ENGLISH_LAG_BY_1.00
  Top 3 Bottlenecks -&gt; Handoff to Lesson 12.3 (90-Day Plan):
    #1 L5_ENGLISH (cal=2.2) -&gt; tags: silence_over_15s_when_clarifying, fast_165wpm_under_stress
    #2 L2_DESIGN (cal=2.65) -&gt; tags: hld_finished_late_28m, no_retry_amplification_math
    #3 L4_BEHAVIORAL (cal=2.7) -&gt; tags: used_we_instead_of_I, shallow_at_layer4_scale

--- Minh_Sprint_2_After_Patch (Track: SRE) ---
  Composite: raw=3.205 | calibrated=3.19 | floor=2.8
  Verdicts : T1_OJT=GO_APPLY | T2_Regional=GO_APPLY | T3_BigTech=CONDITIONAL_PATCH_2W
  Vetoes   : NONE
  Warnings : NONE
  Top 3 Bottlenecks -&gt; Handoff to Lesson 12.3 (90-Day Plan):
    #1 L5_ENGLISH (cal=2.8) -&gt; tags: slight_hesitation_on_accent_probe
    #2 L2_DESIGN (cal=3.1) -&gt; tags: dlq_replay_rate_limit_late
    #3 L4_BEHAVIORAL (cal=3.2) -&gt; tags: notes_deploy_race_story_clear

--- Demo_Integrity_Veto (Track: ML) ---
  Composite: raw=3.205 | calibrated=3.19 | floor=2.8
  Verdicts : T1_OJT=BLOCKED_VETO | T2_Regional=BLOCKED_VETO | T3_BigTech=BLOCKED_VETO
  Vetoes   : L4_BEHAVIORAL:FABRICATED_USER_COUNT_IN_PROBE
  Warnings : NONE
  Top 3 Bottlenecks -&gt; Handoff to Lesson 12.3 (90-Day Plan):
    #1 L5_ENGLISH (cal=2.8) -&gt; tags: slight_hesitation_on_accent_probe
    #2 L2_DESIGN (cal=3.1) -&gt; tags: dlq_replay_rate_limit_late
    #3 L4_BEHAVIORAL (cal=3.2) -&gt; tags: notes_deploy_race_story_clear

Unit tests: OK 8/8 assertions passed
Stress test: 5,000 readiness packets (5000/5000 Tier2 GO_APPLY) in 13.07 ms</div>
<p><em>(Measured on authoring machine: macOS arm64, Node.js v26.8.1, single run — timing on your machine will differ.)</em></p>

<p>Look at how actionable <code>Minh_Sprint_1_Diagnostic</code> is: instead of guessing "I think I need more LeetCode," the packet proves Coding is already <code>3.20</code> calibrated while <strong>English (2.20)</strong> triggered <code>SILENT_CODER_ENGLISH_LAG_BY_1.00</code> and <strong>System Design (2.65)</strong> was downgraded because it was scored by an unscripted friendly peer. One focused patch sprint lifts the calibrated floor from <code>2.20</code> to <code>2.80</code>, unlocking <code>GO_APPLY</code> for both Tier 1 and Tier 2 without wasting a single real application. Meanwhile, <code>Demo_Integrity_Veto</code> shows that fabricating a user count on <code>LabFlow</code> or <code>notes.example</code> triggers <code>BLOCKED_VETO</code> across every tier regardless of technical strength.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating real big-tech applications as "mock practice" before passing your own five-loop bar.</strong> Remember the <strong>May 2, 2026</strong> incident on <code>notes.example</code>, when running local dev tests against production R2 and email credentials dumped 64 test files onto the live bucket and sent real emails to fake addresses. Applying cold to Amazon or Google "just to see what the loop feels like" is running unit tests in production: you risk burning a multi-month re-application cooling-off window (exact periods vary by company — always check official career pages) and draining your confidence when five low-cost mocks in a sandbox would have exposed the exact same bugs in 14 days.</p></div>

<h3>5. What if…? Edge cases, bad-actor traps, and integrity standards</h3>
<p>Real two-week sprints rarely go according to a tidy spreadsheet. Here is how to handle the three most common disruptions — and three bad-actor traps you must stay far away from:</p>

<ul>
<li><strong>What if you do not know any senior engineer to run a Tier B mock yet?</strong> Start immediately with <strong>Tier A</strong> (two classmates running strict peer swaps using the Brief Packet) plus <strong>Tier D</strong> (honest AI audio sparring for <code>L5 English</code>) so you never delay Day 1. Meanwhile, use your verified 90-second portfolio link from Lesson 12.1 to message three alumni or mentors politely asking for just <em>one</em> 60-minute Design or SRE mock in Week 2 — people say yes far more often when they see you have already prepared the prompt, rubric, and real project receipts.</li>
<li><strong>What if you bomb Loop 1 or Loop 2 badly and feel demoralized?</strong> Reframe it like a pre-deploy smoke test! On <strong>January 22, 2026</strong>, <code>notes.example</code> added a smoke test that rejects a deploy whenever a core GET route returns 404. Catching a 404 in staging is not a tragedy — it is the safety net doing its job. Record the exact timestamp where you lost control, update your Error Log, and build confidence from concrete fixed evidence (see <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Level Up Yourself 3.4</a> and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging Methodically 1.1</a>).</li>
<li><strong>What if two mock interviewers give wildly conflicting scores (for example, 2.2 vs 3.6) on similar performance?</strong> Ignore adjectives ("felt solid" vs "seemed nervous") and compare <strong>evidence quotes</strong>: did you finish HLD before minute 25? Did you dry-run an empty input? Did you give personal <code>"I"</code> actions with real receipts? On <code>notes.example</code>'s LLM gateway, an intermittent stream error (<code>Upstream stream ended without a terminal response event</code>) was nearly blamed on a broken model until checking overlapping load proved it was load contention, not the model. Treat conflicting scores the same way: inspect the test conditions and evidence, not your gut feeling.</li>
</ul>

<div class="callout danger"><p><strong>Bad-actor &amp; integrity corner — three traps that destroy candidates:</strong></p>
<ol>
<li><strong>Fake "guaranteed-pass" mock agencies and leaked-question brokers:</strong> Scammers sell "100% real upcoming Amazon/Google questions" or charge students steep fees for uncalibrated praise. Memorized answers collapse the moment an interviewer shifts one constraint or probes to Layer 3, and sharing leaked questions violates interview NDAs. Stick to official company preparation guides and transparent rubrics.</li>
<li><strong>Stealth AI overlay tools during mocks or real loops:</strong> Running a hidden AI assistant to feed you code or behavioral answers destroys your entire five-loop diagnostic (your score measures the AI, not you) and in real interviews triggers disqualification when interviewers notice delayed cadence, eye-tracking breaks, or inability to explain why you wrote line 14. Use AI <em>honestly</em> as a sparring partner during practice, never as a hidden crutch.</li>
<li><strong>Leaking secrets or client NDA data in shared mock recordings:</strong> Just as the <strong>Ultralytics PyPI supply-chain incident (December 2024, reported on <code>blog.pypi.org</code>)</strong> showed how a single leaked workflow token compromises an entire release, sharing a mock screen recording that exposes your <code>.env</code>, real VPS IP, private keys, or an OJT client repository creates real security and legal damage. Review <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Software Teamwork 10.1 (NDA)</a>: keep mock recordings strictly local, redact secrets before screen-sharing, and describe real projects at architecture level.</li>
</ol></div>

<h3>6. How companies actually run the loop and debrief</h3>
<p>Why did we insist on five independent loops, written scores before discussion, cross-loop contradiction checks, and a Hard Veto Gate? Because that is closely modeled on how structured big-tech and regional-tech hiring works on official career pages (including Google's structured interviewing and hiring committee on <code>google.com/about/careers</code>, Amazon's multi-interviewer loop and Bar Raiser philosophy on <code>amazon.jobs</code>, Microsoft's multi-signal hiring process on <code>careers.microsoft.com</code>, and Meta's onsite prep framework on <code>metacareers.com</code> — exact loop counts and titles vary by company and role, so always verify the official page for your target).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Independent Written Packets</span><span class="lz-d">Each interviewer writes a detailed evidence packet and score <em>before</em> reading anyone else's notes to prevent groupthink.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Signal-Based Evidence</span><span class="lz-d">Feedback quotes what you actually coded, drew, ran, or said ("missed null check", "quantified 6 GB RAM ceiling") — never vague impressions.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Cross-Loop Calibration</span><span class="lz-d">In the debrief (or with a Bar Raiser outside the hiring team), interviewers check whether Coding, Design, Track, and Behavioral reinforce each other.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Committee / Final Bar</span><span class="lz-d">An independent committee or hiring bar owner reviews the full packet; one strong round rarely overrides a major red flag in another.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Leveling &amp; Team Match</span><span class="lz-d">The packet determines not just Hire vs No-Hire, but also your level (Intern, New Grad, SDE I/II) and which teams match your strengths.</span></div>
</div>

<p>Notice the most reassuring consequence of this process: <strong>one minor bug or one awkward English sentence does not automatically fail you</strong> if the rest of your packet shows strong signal, clean recovery, and verified honesty. Conversely, a single integrity red flag or a consistently weak floor across two rounds is what triggers a No-Hire or a down-level.</p>

<h3>7. What interviewers will ask</h3>
<p>In multi-round loops, interviewers and recruiters also ask meta-questions across rounds — especially when testing how you recover from pressure, reconcile details across sessions, or process feedback. Prepare for these four levels:</p>

<ol>
<li><strong>Intern / Outsourcing OJT level — "You seemed quieter in the first 10 minutes of this round after your previous technical interview. How are you pacing yourself right now?"</strong>
  <ul>
    <li><em>Short sample answer:</em> "Thanks for checking in. The previous round stretched me on SQL indexing, so I took two minutes to reset with water. For this round, let me recap the constraints aloud first so we stay aligned on every step."</li>
    <li><em>Why follow-up probe:</em> "If you get stuck on a task during your internship right after a stressful morning incident, how do you reset without letting errors spill over?"</li>
    <li><em>Common mistake:</em> Complaining bitterly about the previous interviewer or letting frustration from Round 1 ruin Round 2.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "In your CV and earlier behavioral round you mentioned building an LLM gateway on <code>notes.example</code>, yet in our design round you jumped straight to a single API call. Can you reconcile those two?"</strong>
  <ul>
    <li><em>Short sample answer:</em> "Good catch. For the 10-minute MVP in our design round I started with one upstream call to keep the core flow simple, whereas on <code>notes.example</code> I added a three-provider fallback chain and a 10-minute circuit breaker on 401/403 once availability mattered. Let me add that resilience layer to our diagram now."</li>
    <li><em>Why follow-up probe:</em> "When would a single provider actually be the better engineering choice over a multi-provider gateway?"</li>
    <li><em>Common mistake:</em> Getting defensive or pretending you "forgot" — causing interviewers to doubt whether you truly built the project on your CV.</li>
  </ul>
</li>
<li><strong>1–2 years experience level — "Your coding and SRE troubleshooting signals are strong, but in our system design discussion you skipped capacity math until prompted. Why?"</strong>
  <ul>
    <li><em>Short sample answer:</em> "Fair point — under time pressure I prioritized getting the high-level components on the board first and postponed the storage and retry-amplification math too long. In practice I should spend three minutes up front stating assumptions so every component size has a number behind it."</li>
    <li><em>Why follow-up probe:</em> "Given five minutes right now, which single number would you calculate first for this system and why?"</li>
    <li><em>Common mistake:</em> Dismissing estimation as "theoretical" instead of owning the pacing gap cleanly.</li>
  </ul>
</li>
<li><strong>3+ years experience level — "The debrief panel felt your architecture depth matches mid-level, while your cross-team influence examples fit a more junior scope. How do you respond to a possible down-level?"</strong>
  <ul>
    <li><em>Short sample answer:</em> "I appreciate the transparent signal. Most of my strongest production receipts so far — like automating release guards and cost caps — were owned inside a small team rather than across multiple orgs. Could you share what concrete expectations define the next level in this team so I can evaluate the role accurately?"</li>
    <li><em>Why follow-up probe:</em> "Tell me about one decision where you had to align someone outside your direct control without formal authority."</li>
    <li><em>Common mistake:</em> Arguing emotionally with the recruiter or demanding a higher level without bringing new, verifiable scope evidence.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/pvbt-12-2-nam-buoi/01-two-week-mock-scheduler.mjs</code>, inspect the 14-day schedule for your chosen track (<code>'sre'</code> or <code>'ml'</code> inside <code>buildTwoWeekSchedule</code>), and put five real calendar blocks onto your own calendar over the next 14 days — including at least one back-to-back pair in Week 2 and 48-hour repair buffers.</li>
<li>Customize the <strong>Interviewer Brief Packet</strong> from Section 3 and send at least two real mock requests today (one Tier A scripted peer swap with a classmate and one Tier B request to an alumnus/mentor), attaching your verified CV and 90-second portfolio link from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1</a>.</li>
<li>Run <code>.venv/bin/python chay/pvbt-12-2-nam-buoi/02-five-loop-committee-math.py</code> and verify by hand why <code>B_Friendly_Peer_Bias</code> drops from <code>3.3700</code> raw to <code>2.8200</code> calibrated once <code>0.55</code> leniency bias is removed.</li>
<li>Run <code>node chay/pvbt-12-2-nam-buoi/03-five-loop-readiness-packet.mjs</code>, then copy <code>SPRINT_1_RAW</code> with your real (or pilot) 5-loop scores, interviewer sources, and failure tags so <code>aggregateReadinessPacket</code> prints your Tier 1 / Tier 2 / Tier 3 verdicts and your Top 3 bottlenecks. Keep your timed coding sharp on <code>/codelab</code> during repair days, then carry your Readiness Packet straight into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Lesson 12.3</a>.</li>
</ol><p><strong>Done when:</strong> <code>01-two-week-mock-scheduler.mjs</code> prints <code>SCHEDULE_READY</code> (<code>OK 8/8</code>), <code>02-five-loop-committee-math.py</code> prints <code>OK 7/7 assertions passed</code>, <code>03-five-loop-readiness-packet.mjs</code> prints your calibrated Tier verdicts and Top 3 bottlenecks (<code>OK 8/8</code>), and all five mock slots are booked on your real 14-day calendar.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Scored Mock Loop</span><span class="v">A timed, realistic multi-round rehearsal graded on written evidence rubrics rather than casual impressions.</span></div>
  <div class="kv"><span class="k">Back-to-Back Stamina Pair</span><span class="v">Two 45–60 minute mock rounds scheduled consecutively with only a 15-minute break to simulate real onsite fatigue.</span></div>
  <div class="kv"><span class="k">Interviewer Calibration</span><span class="v">Aligning a mock interviewer to strict written rubrics and hint rules so scores reflect real hiring bars.</span></div>
  <div class="kv"><span class="k">Leniency Bias</span><span class="v">The systematic score inflation that occurs when friendly peers or default AI tools soften criticism to be polite.</span></div>
  <div class="kv"><span class="k">Weakest-Loop Floor</span><span class="v">The minimum calibrated score across all five rounds, which hiring committees treat as a bottleneck that high averages cannot mask.</span></div>
  <div class="kv"><span class="k">Hard Veto Gate</span><span class="v">An automatic block triggered by any integrity, safety, or severe behavioral red flag regardless of technical score.</span></div>
  <div class="kv"><span class="k">Readiness Packet</span><span class="v">Your final aggregated 5-loop scorecard showing Tier 1/2/3 verdicts and the Top 3 ranked bottlenecks for your 90-day plan.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Isolated practice hides fatigue and cross-round gaps — run all five scored loops (Coding, System Design, SRE or ML, Behavioral, English) inside one 14-day sprint.</li>
  <li>Schedule 36–48 hour surgical repair buffers in Week 1, test English early on Day 4, and include one back-to-back pair in Week 2 to simulate onsite cognitive switching.</li>
  <li>Never let uncalibrated friendly praise fool you: arm peers with a 5-rule Brief Packet, earn at least one or two senior mocks, and account for leniency bias in your scores.</li>
  <li>Remember the committee rule: arithmetic average lies — you must clear the composite bar, the weakest-loop floor, and have zero Hard Veto flags simultaneously.</li>
  <li>Protect your integrity and your cooling-off windows: never buy leaked questions, never use stealth AI overlays, never leak NDA/secrets in recordings, and never use real big-tech loops as uncalibrated practice.</li>
  <li>Bring your finalized Five-Loop Readiness Packet and ranked Top 3 bottlenecks directly into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Lesson 12.3</a> to build your 90-day improvement and application plan.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official guide to Amazon's structured loop format, behavioral STAR expectations, and how interviewers gather signal.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Official breakdown of coding, system design, and Leadership Principles expectations to calibrate your mock briefs.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official overview of Google's structured interviews, independent feedback packets, hiring committee, and team matching.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Official interview guidance from Microsoft on problem-solving communication, clarification, and growth mindset.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Preparation</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Free official chapter on blameless analysis — the exact mindset to apply when reviewing a failed mock loop.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Open, structured interview preparation handbook for coding, system design, behavioral rubrics, and peer mock practice.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of Database Outage (Jan 31, 2017)</span><span class="lc-sub">Landmark real-world postmortem proving why untested backup plans fail under pressure — the engineering reason we run full mock drills.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Dự án cuối khoá — Năm buổi thử có chấm điểm</span>
<h2>Thử lửa toàn bộ bộ hồ sơ qua năm buổi phỏng vấn thử có chấm điểm trong 14 ngày</h2>
<p class="lead">Một bộ CV sạch và portfolio kiểm chứng được từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1</a> mới chỉ mở được cánh cửa; vòng phỏng vấn thật kiểm tra xem cả năm kỹ năng của bạn có đứng vững <em>cùng lúc</em> dưới áp lực giờ và thang chấm độc lập hay không. Trong bước dự án cuối khoá này, bạn sẽ xếp lịch trọn năm buổi thử có chấm điểm (scored mock loops) trong hai tuần, chọn và hiệu chuẩn đúng người phỏng vấn thử để không bị lời khen xã giao đánh lừa, rồi tổng hợp mọi phiếu chấm thành một Hồ sơ Sẵn Sàng (Readiness Packet) theo ba bậc để mang thẳng sang kế hoạch 90 ngày ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Bài 12.3</a>.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-1-phong-van-thu">IT Interview Prep 9.1</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-10-4-mock-cuoi">10.4</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-5-thu-3">Coding Interview Prep 11.4</a> và <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-3-tu-cham">Tiếng Anh kỹ thuật đi làm 8.3</a>: cách tự quay một buổi phỏng vấn thử mức junior, chạy buổi tổng duyệt thuật toán đơn lẻ và viết bản tự chấm cơ bản. Bạn cũng đã luyện rời từng vòng chuẩn big tech ở Chương 11 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">11.1 Coding</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">11.2 Design</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-3-mock-sre-ml">11.3 SRE/ML</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-4-mock-behavioral">11.4 Behavioral</a>). Bài này KHÔNG lặp lại từng đề rời đó; thay vào đó, ta tập trung vào <strong>cách điều phối cả năm vòng thành một hệ thống</strong> — lịch 14 ngày có bài thử sức bền nối tiếp, cách chọn và hiệu chuẩn người phỏng vấn thử, kịch bản vòng tiếng Anh trực tiếp độc lập, cùng bảng điểm tổng hợp và ngưỡng sẵn sàng kiểu hội đồng tuyển dụng cho cả ba bậc sự nghiệp.</p></div>

<h3>1. Vì sao phải chạy đủ năm buổi nối nhau thay vì làm lẻ từng vòng</h3>
<p>Hãy hình dung kỳ thi tốt nghiệp nhiều môn hoặc quy trình kiểm tra an toàn trước giờ cất cánh. Đỗ môn Toán vào một sáng Chủ nhật thảnh thơi rồi hai tháng sau mới thi môn Tiếng Anh chẳng nói lên điều gì về việc năm giám khảo độc lập cùng chấm năm môn trong cùng một đợt rồi họp hội đồng quyết định bạn có đủ chuẩn hay không. Ở các vòng tuyển big tech và công ty khu vực, <strong>điểm cao ở một vòng không bù được cho lỗi liệt ở vòng khác</strong>, và sự mệt mỏi khi chuyển đổi liên tục giữa tư duy thuật toán, thiết kế hệ thống, gỡ lỗi, kể chuyện hành vi và nói tiếng Anh sẽ làm lộ đúng những điểm yếu mà việc luyện rời từng buổi che mất.</p>

<p>Các sự cố kỹ thuật ngoài đời cũng dạy đúng bài học đó. Ngày <strong>10/03/2026</strong> trên <code>notes.example</code>, ảnh Docker backend build xanh, đẩy lên registry xanh, tráo container xanh, nhưng API chết HTTP 502 khoảng bảy phút vì dùng nhầm nền Alpine/musl trong khi engine Prisma cần glibc — chứng minh "build xanh không có nghĩa là ảnh chạy được". Nổi tiếng hơn nữa, trong bản postmortem (báo cáo phân tích sự cố sau khi khắc phục) chính thức của <strong>sự cố cơ sở dữ liệu GitLab.com ngày 31/01/2017</strong> (công bố ngày 10/02/2017 trên <code>about.gitlab.com</code>), các kỹ sư chỉ phát hiện ra năm cơ chế sao lưu và khôi phục gặp trục trặc khi sự cố thật nổ ra, vì chúng chưa được diễn tập toàn trình dưới áp lực thật. Chỉ đọc lời giải thuật toán và tự nhẩm câu trả lời trong đầu giống như có năm bản sao lưu chưa từng chạy thử; năm buổi phỏng vấn thử bấm giờ, chấm điểm trong hai tuần chính là cuộc diễn tập chuyển dự phòng thật của bạn.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">L1 · Coding (25%)</span><span class="lz-v">Hai bài Medium/Hard bấm giờ 45 phút (Node.js hoặc Python): hỏi làm rõ ràng buộc, nói thành tiếng đánh đổi độ phức tạp, viết code sạch, chạy tay ca biên không dựa vào trình gỡ lỗi IDE.</span></div>
<div class="lz-layer"><span class="lz-k">L2 · System Design (20%)</span><span class="lz-v">Thiết kế hệ thống 45 phút có cấu trúc: chốt yêu cầu, ước lượng con số có giả định (kiểu NALSD — thiết kế hệ thống lớn có số thật), sơ đồ bảng trắng 4 vùng, đào sâu khi bị hỏi xoáy và nêu đánh đổi.</span></div>
<div class="lz-layer"><span class="lz-k">L3 · Vòng chuyên ngành (20%)</span><span class="lz-v">Chọn đúng nhánh mục tiêu: <strong>DevOps/SRE</strong> (gỡ lỗi Linux/mạng/CSDL trực tiếp, giảm thiệt hại trước, tính toán NALSD) HOẶC <strong>ML/AI Engineer</strong> (nền tảng ML, thiết kế hệ ML/LLM, chi phí và an toàn).</span></div>
<div class="lz-layer"><span class="lz-k">L4 · Behavioral / LP (20%)</span><span class="lz-v">45 phút bằng tiếng Anh neo vào kho 12 câu chuyện của chính bạn<code></code>, trụ vững trước 5 tầng hỏi xoáy với vai trò cá nhân <code>"I"</code> và biên lai thật.</span></div>
<div class="lz-layer"><span class="lz-k">L5 · Tiếng Anh kỹ thuật trực tiếp (15%)</span><span class="lz-v">40 phút thử sức giao tiếp độc lập: nghe nhiều giọng khác nhau, hỏi làm rõ đề bài mơ hồ, thuyết minh kiến trúc dự án thật ở tốc độ ổn định 110–145 từ/phút (WPM) và gỡ lại trung thực khi bí.</span></div>
</div>

<table>
<thead>
<tr>
<th>Khía cạnh</th>
<th>Các buổi thử lẻ ở Chương 11</th>
<th>Đợt 5 buổi cuối khoá (Bài 12.2)</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Phạm vi đánh giá</strong></td>
<td>Mỗi buổi một vòng rời, đầu óc tỉnh táo, phiếu chấm từng vòng.</td>
<td>Cả năm vòng được chấm trong cùng khung 14 ngày và tổng hợp theo kiểu hội đồng tuyển dụng.</td>
</tr>
<tr>
<td><strong>Chuyển đổi não bộ</strong></td>
<td>Không có cảm giác mệt mỏi khi chuyển liên tiếp giữa các dạng bài.</td>
<td>Cài cố ý một cặp chạy nối tiếp (back-to-back) ở Tuần 2 (nghỉ 15 phút) để đo sức bền như vòng onsite.</td>
</tr>
<tr>
<td><strong>Soát mâu thuẫn chéo</strong></td>
<td>Không bắt được độ lệch giữa CV, Behavioral và SRE/Design.</td>
<td>Tự bắt độ lệch giữa các vòng (vd Coding rất tốt nhưng Tiếng Anh im lặng hoặc thiếu bằng chứng hệ thống).</td>
</tr>
<tr>
<td><strong>Đo tiếng Anh</strong></td>
<td>Nằm ghép như một trục phụ trong Behavioral hoặc Design.</td>
<td>Có riêng một buổi thử 40 phút độc lập (<code>L5</code>) kiểm nghe nhiều giọng và phản xạ gỡ khi bí.</td>
</tr>
<tr>
<td><strong>Sản phẩm đầu ra</strong></td>
<td>Bốn biên bản rút kinh nghiệm riêng lẻ.</td>
<td>Một <strong>Hồ sơ Sẵn Sàng 5 vòng</strong> đã hiệu chuẩn kèm phán quyết Bậc 1/2/3 và Top 3 điểm nghẽn chuyển sang Bài 12.3.</td>
</tr>
</tbody>
</table>

<div class="note-ct"><strong>Nên chọn nhánh L3 nào ngay lúc này?</strong> Nếu giống ứng viên mẫu Minh, bạn muốn thực tập DevOps/Backend trước rồi mới tới AI Engineer, hãy chọn <strong>DevOps/SRE</strong> làm <code>L3</code> cho đợt 14 ngày đầu tiên, vì bằng chứng mẫu trên <code>notes.example</code> (Cloudflare, Nginx, Docker Compose trên VPS 6 GB RAM, build ở máy nhà, smoke-test, các sự cố deploy/đĩa/502) và TaskHub đã sẵn sàng ở mức vận hành thật. Sau khi hoàn thành các khoá AI đang soạn tiếp theo (<a href="/courses/machine-learning">Machine Learning Fundamentals</a>, <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>, <a href="/courses/rag-vector-search">RAG &amp; Vector Search</a>, <a href="/courses/ai-agents">AI Agents</a> — sẽ học kỹ khi mở khoá), bạn chạy đợt 14 ngày thứ hai với <strong>ML/AI Engineer</strong> làm <code>L3</code>, lấy cổng LLM nhiều nhà cung cấp và chốt chi phí thật làm trụ cột.</div>

<h3>2. Lịch năm buổi trong hai tuần: nhịp 14 ngày có đệm sửa lỗi và bài thử sức bền</h3>
<p>Hãy liên tưởng tới việc luyện chạy giải bán marathon. Chạy năm cự ly nặng trong hai ngày cuối tuần chỉ làm chấn thương cơ trước khi kịp chỉnh bước chạy; còn mỗi tháng chạy một lần thì thể lực tụt sạch giữa các buổi. <strong>Mười bốn ngày (2 tuần) là điểm cân bằng chuẩn</strong> cho đợt năm buổi thử: đủ ngắn để cả năm con điểm phản ánh <em>đúng phong độ hiện tại</em> cùng một lúc, nhưng đủ giãn để mỗi buổi Tuần 1 đều có <strong>36–48 giờ đệm sửa lỗi (repair buffer)</strong> trước khi Tuần 2 kiểm tra sức bền chạy nối tiếp.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngày 1 (Thứ 2)</span><span class="lz-t">L1 · Coding có giờ</span><span class="lz-d">45p thử (2 bài Medium/Hard) + 15p debrief (rút kinh nghiệm). Chốt mốc tốc độ và sổ lỗi đầu tiên.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 2–3</span><span class="lz-t">Đệm sửa 48 giờ</span><span class="lz-d">Giải lại ca biên bị hụt trên <code>/codelab</code>, chỉnh phân bổ phút Q1/Q2, chưa chạy buổi nặng mới.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 4 (Thứ 5)</span><span class="lz-t">L5 · Tiếng Anh trực tiếp</span><span class="lz-d">40p nói kỹ thuật độc lập (hỏi làm rõ, trình bày kiến trúc, nghe giọng lạ) + 10p ghi chú.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 5–6</span><span class="lz-t">Phẫu thuật ghi âm</span><span class="lz-d">Nghe lại bản thu, cắt từ đệm, luyện câu hỏi làm rõ từ Bài 8.2 và <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-4-nghe">Tiếng Anh kỹ thuật 6.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 7 (Chủ nhật)</span><span class="lz-t">L2 · System Design</span><span class="lz-d">45p sáng sớm + 15p debrief. Đầu óc tỉnh táo nhất để ước lượng QPS, lưu trữ và vẽ bảng trắng 4 vùng.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 8–9</span><span class="lz-t">Soát băng 3 lượt</span><span class="lz-d">Kiểm mốc phút (xong HLD trước phút 25?), vẽ lại sơ đồ sạch, chốt thẻ nhắc câu chuyện.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 10 (Thứ 4)</span><span class="lz-t">Nối tiếp: L3 + L4</span><span class="lz-d">19:00 <code>L3</code> (SRE hoặc ML) → nghỉ uống nước 15p → 20:15 <code>L4</code> (Behavioral tiếng Anh). Bài thử sức bền onsite.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 11–14</span><span class="lz-t">Vá lỗi &amp; Chốt bảng điểm</span><span class="lz-d">48 giờ vá vòng yếu nhất (Ngày 11–12), rồi gộp cả 5 phiếu chấm thành Hồ sơ Sẵn Sàng (Ngày 13–14).</span></div>
</div>

<p>Lịch này được thiết kế vừa khít lịch sinh viên hoặc thực tập sinh OJT (ban ngày học/đi làm): các buổi trong tuần đặt khung tối 19:00–21:15, System Design đặt sáng Chủ nhật lúc tỉnh táo nhất, và cặp nối tiếp đặt tối Thứ 4 Tuần 2 — <em>sau khi</em> bạn đã làm nóng phản xạ tiếng Anh ở Ngày 4 và cách trình bày kiến trúc ở Ngày 7. Đưa <code>L5 Tiếng Anh</code> lên sớm ở Ngày 4 là chủ đích rõ ràng: nếu tiếng Anh là điểm nghẽn lớn nhất của bạn, bắt nó ngay Ngày 4 giúp bạn sửa nhịp nói trước khi mang tiếng Anh vào <code>L2 Design</code>, <code>L3 Chuyên ngành</code> và <code>L4 Behavioral</code>.</p>

<table>
<thead>
<tr>
<th>Ngày</th>
<th>Khung giờ</th>
<th>Hoạt động</th>
<th>Đầu ra bắt buộc</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Ngày 1 (Thứ 2)</strong></td>
<td>19:30–20:30</td>
<td><strong>Vòng 1: Coding có giờ</strong> (45p + 15p debrief)</td>
<td>Ảnh chụp mã, mốc phút Q1 vs Q2, phiếu chấm 4 trục.</td>
</tr>
<tr>
<td><strong>Ngày 2–3</strong></td>
<td>45p/tối</td>
<td>Sửa lỗi Coding + giải lại nhẹ trên <code>/codelab</code></td>
<td>Sổ lỗi cập nhật + 1 lần tự ghi âm chạy tay lại đúng ca biên vừa sai.</td>
</tr>
<tr>
<td><strong>Ngày 4 (Thứ 5)</strong></td>
<td>19:30–20:20</td>
<td><strong>Vòng 5: Tiếng Anh kỹ thuật trực tiếp</strong> (40p + 10p debrief)</td>
<td>Tệp ghi âm lưu cục bộ + điểm WPM, khoảng lặng và phục hồi khi bí.</td>
</tr>
<tr>
<td><strong>Ngày 5–6</strong></td>
<td>45p/tối</td>
<td>Phẫu thuật ghi âm + xác nhận lịch Chủ nhật</td>
<td>3 đoạn giải thích 90 giây đã sửa cho <code>notes.example</code>, <code>TaskHub</code> và <code>LabFlow</code>.</td>
</tr>
<tr>
<td><strong>Ngày 7 (Chủ nhật)</strong></td>
<td>09:00–10:00</td>
<td><strong>Vòng 2: System Design</strong> (45p + 15p debrief)</td>
<td>Ảnh bảng trắng PNG/PDF + phép tính ước lượng + phiếu chấm 5 trục.</td>
</tr>
<tr>
<td><strong>Ngày 8–9</strong></td>
<td>45p/tối</td>
<td>Soát ghi âm 3 lượt + gửi gói Brief cho Ngày 10</td>
<td>Bản vẽ 4 vùng sạch đẹp + xác nhận đối tác cho cặp nối tiếp tối Thứ 4.</td>
</tr>
<tr>
<td><strong>Ngày 10 (Thứ 4)</strong></td>
<td>19:00–21:15</td>
<td><strong>Chạy nối tiếp: Vòng 3 (SRE hoặc ML) + nghỉ 15p + Vòng 4 (Behavioral)</strong></td>
<td>Hai phiếu chấm độc lập + ghi chú sức bền (chất lượng giờ thứ 2 có tụt không?).</td>
</tr>
<tr>
<td><strong>Ngày 11–12</strong></td>
<td>60p/tối</td>
<td>Phẫu thuật câu chuyện 48 giờ &amp; vá vòng yếu nhất</td>
<td>Thẻ nhắc đã vá (<code>[Receipt]</code>, <code>[Rejected]</code>, <code>[10x Scale]</code>) + bản sửa lỗi chuyên ngành.</td>
</tr>
<tr>
<td><strong>Ngày 13–14</strong></td>
<td>90p cuối tuần</td>
<td>Tổng hợp Hồ sơ Sẵn Sàng 5 vòng</td>
<td>Điểm đã hiệu chuẩn, phán quyết Bậc 1/2/3, Top 3 điểm nghẽn bàn giao sang Bài 12.3.</td>
</tr>
</tbody>
</table>

<p>Hãy chạy chương trình kiểm toán lịch đầu tiên bằng Node.js: <code>chay/pvbt-12-2-nam-buoi/01-two-week-mock-scheduler.mjs</code>. Chương trình dựng trọn lịch 14 ngày cho cả hai nhánh SRE và ML, đồng thời tự động kiểm tra năm bất biến cứng (đủ 5 vòng bắt buộc, khung dài 7–21 ngày để tín hiệu không bị cũ, tối đa 2 buổi/ngày, đệm sửa tối thiểu 36 giờ cho buổi đơn và tối thiểu 2 buổi có người phỏng vấn ngoài):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-2-nam-buoi/01-two-week-mock-scheduler.mjs (phần lõi kiểm toán lịch)</span>
<span class="tok-comment">// Chạy: node chay/pvbt-12-2-nam-buoi/01-two-week-mock-scheduler.mjs</span>
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const REQUIRED_LOOPS = ['L1_CODING', 'L2_DESIGN', 'L3_TRACK', 'L4_BEHAVIORAL', 'L5_ENGLISH'];

export function auditSchedule(schedule) {
  const blockers = [];
  const warnings = [];
  const sessions = [...schedule.sessions].sort((a, b) =&gt; a.day - b.day);

  const seen = new Set(sessions.map((s) =&gt; s.id));
  for (const req of REQUIRED_LOOPS) {
    if (!seen.has(req)) blockers.push('MISSING_LOOP:' + req);
  }

  const spanDays = (sessions[sessions.length - 1]?.day ?? 0) - (sessions[0]?.day ?? 0) + 1;
  if (spanDays &lt; 7) blockers.push('CRAMMED_NO_REPAIR_WINDOW:span=' + spanDays + 'd');
  if (spanDays &gt; 21) blockers.push('STALE_SIGNAL_WINDOW:span=' + spanDays + 'd');

  const perDay = new Map();
  for (const s of sessions) perDay.set(s.day, (perDay.get(s.day) ?? 0) + 1);
  let backToBackDays = 0;
  for (const [day, count] of perDay.entries()) {
    if (count &gt; 2) blockers.push('BURNOUT_OVERLOAD:day=' + day + ',count=' + count);
    if (count === 2) backToBackDays++;
  }
  if (backToBackDays === 0) warnings.push('NO_BACK_TO_BACK_STAMINA_TEST');

  const externalCount = sessions.filter(
    (s) =&gt; !String(s.interviewerTier).startsWith('Tier_C_Solo')
  ).length;
  if (externalCount &lt; 2) blockers.push('ALL_SOLO_BLIND_SPOT:external=' + externalCount);

  return { verdict: blockers.length === 0 ? 'SCHEDULE_READY' : 'SCHEDULE_REJECTED', blockers, warnings };
}</code></pre>

<div class="out">=== 14-DAY FIVE-LOOP MOCK SCHEDULE (TRACK: SRE) ===
  Day 1 (Mon) 19:30-20:30 | L1 — Timed Coding (2 Medium/Hard problems, 45m + 15m debrief)
    Interviewer: Tier_A_Peer_Scripted | Buffer: 48h | After: Error log update, dry-run boundary bugs, Code Lab re-solve
  Day 4 (Thu) 19:30-20:20 | L5 — English Live Technical (Clarify, Think-Aloud, Cross-Accent Q&amp;A)
    Interviewer: Tier_B_Senior_Or_Tier_D_AI_Audio | Buffer: 48h | After: Replay recording, cut filler words, tighten notes.example/TaskHub explanations
  Day 7 (Sun) 09:00-10:00 | L2 — System Design 45m (Requirements, NALSD Math, Deep Dive, Trade-offs)
    Interviewer: Tier_B_Senior_Or_Alumni | Buffer: 48h | After: 3-pass recording audit, redraw clean 4-zone whiteboard, check estimates
  Day 10 (Wed) 19:00-20:00 [Back-to-Back #1] | L3 — DevOps/SRE (Live Troubleshooting + NALSD)
    Interviewer: Tier_B_Senior_Or_Peer_Scripted | Buffer: 0.25h | After: Stamina check: 15-minute reset before L4 Behavioral
  Day 10 (Wed) 20:15-21:15 [Back-to-Back #2] | L4 — Behavioral in English (Leadership Principles, 5-Layer Probing)
    Interviewer: Tier_B_Senior_Or_BarRaiser_Style | Buffer: 72h | After: 48h Story Surgery on notes.example &amp; TaskHub cue cards + Day 13-14 Final Packet
  Day 11-12 (Thu-Fri): 48h surgical repair on weakest loop + re-record 90s cue cards
  Day 13-14 (Sat-Sun): Aggregate 5-loop scorecard -&gt; Readiness Packet -&gt; Handoff to Lesson 12.3

=== SCHEDULE AUDIT SUMMARY ===
1) SRE 2-week plan : SCHEDULE_READY | span=10d | B2B_days=1 | buffers=4/4 | external=5/5
2) ML  2-week plan : SCHEDULE_READY | span=10d | B2B_days=1 | buffers=4/4 | external=5/5
3) Crammed 2-day   : SCHEDULE_REJECTED | blockers=7 (CRAMMED_NO_REPAIR_WINDOW:span=2d, BURNOUT_OVERLOAD:day=1,count=3)
4) Stale + Missing : SCHEDULE_REJECTED | blockers=MISSING_LOOP:L5_ENGLISH, STALE_SIGNAL_WINDOW:span=43d
5) All-Solo Blind  : SCHEDULE_REJECTED | blockers=ALL_SOLO_BLIND_SPOT:external=0

Unit tests: OK 8/8 assertions passed
Stress audit: 5,000 schedule checks (5000/5000 ready) in 6.23 ms (total 7.13 ms)</div>
<p><em>(Đo trên máy soạn: macOS arm64, Node.js v26.8.1, một lần chạy — máy bạn sẽ khác.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhồi cả năm buổi vào một cuối tuần hoặc kéo giãn ra hai tháng.</strong> Nhồi ba buổi vào Thứ 7 và hai buổi vào Chủ nhật khiến từ buổi thứ hai trở đi bạn kiệt sức mà không kịp sửa một lỗi nào — bạn chỉ thu về năm phiếu điểm bầm dập và chẳng tiến bộ thêm. Ngược lại, kéo năm buổi rải rác suốt 60 ngày tạo ra ảo giác ngược lại: lúc bạn xong Vòng 5 thì tốc độ code ở Vòng 1 đã nguội, bảng điểm tổng hợp không còn phản ánh đúng năng lực sẽ bước vào phòng phỏng vấn tuần tới. Giữ gọn cả đợt trong 10–14 ngày, có đệm sửa 48 giờ và đúng một cặp nối tiếp.</p></div>

<h3>3. Người phỏng vấn thử là ai: bốn tầng nguồn người chấm và gói hướng dẫn chống nới tay</h3>
<p>Hãy liên tưởng tới trọng tài bắt một trận bóng đá giao hữu. Nếu bạn thân của bạn làm trọng tài nhưng ngại làm bạn mất vui nên bỏ qua hết lỗi việt vị và không thổi phạt, bạn rời sân với cảm giác mình đá như tuyển thủ — để rồi bước vào giải thật bị thẻ đỏ ngay phút thứ 10. <strong>Giá trị chẩn đoán của năm buổi thử phụ thuộc rất lớn vào việc ai ngồi đối diện bạn và họ có cầm kịch bản chấm nghiêm hay không.</strong></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Tầng A — Đổi vai cùng bạn học có kịch bản cứng (Scripted Peer Swap)</div><div class="lz-nsub">Bạn cùng lớp hoặc nhóm học thuật toán — miễn phí, dễ duy trì, tín hiệu rất tốt cho <strong>L1 Coding</strong> và <strong>L3/L4</strong> <em>chỉ khi</em> bạn đưa sẵn kịch bản hỏi, ca biên ẩn và phiếu chấm trước 48 giờ. Đổi ngang: bạn chấm 45 phút cho bạn ấy, bạn ấy chấm 45 phút cho bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Tầng B — Kỹ sư Senior, Cựu sinh viên hoặc Mentor OJT (1–5+ năm kinh nghiệm)</div><div class="lz-nsub">Độ hiệu chuẩn cao nhất, đặc biệt quý cho <strong>L2 System Design</strong>, <strong>L3 SRE/ML</strong> và <strong>L4 Behavioral</strong>. Người đã làm sản phẩm thật biết ngay chỗ nào bạn đang nói chung chung và sẽ cắt ngang hỏi xoáy tự nhiên. Tôn trọng thời gian của họ: chỉ xin đúng 1 khung 60 phút và gửi Gói Brief gọn 1 trang trước 2 ngày.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Tầng C — Tự quay màn hình + ghi âm có giờ rồi chấm nguội (Chỉ làm phương án dự phòng)</div><div class="lz-nsub">Dùng khi đối tác bận đột xuất: bấm đồng hồ đếm ngược nghiêm, quay màn hình lẫn tiếng, để nguội tối thiểu 12 giờ rồi mở ra chấm lạnh như người lạ. Không bao giờ dùng Tầng C quá 1–2 trên 5 buổi vì bạn không thể tự tạo bất ngờ cho chính mình.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Tầng D — Luyện tập trung thực với AI bằng giọng nói/chữ (Honest AI Sparring)</div><div class="lz-nsub">Rất tiện cho <strong>L5 Tiếng Anh</strong> và luyện phản xạ hỏi xoáy 5 tầng ở <code>L4</code> vào buổi tối. Cảnh giác với <strong>thiên kiến nịnh nọt của AI (sycophancy)</strong>: mặc định LLM hay khen lịch sự, nên phải ép prompt bắt lỗi cụ thể và từ chối câu trả lời mơ hồ. Tuyệt đối không dùng AI lén trong vòng phỏng vấn thật hay vòng do người chấm.</div></div></div>
</div>

<table>
<thead>
<tr>
<th>Tầng người phỏng vấn thử</th>
<th>Hợp nhất với vòng nào</th>
<th>Điểm mù chính</th>
<th>Cách khử sai lệch</th>
<th>Khấu trừ mô hình*</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Tầng B — Senior / Cựu SV</strong></td>
<td><code>L2 Design</code>, <code>L3 SRE/ML</code>, <code>L4 Behavioral</code></td>
<td>Khó xếp lịch; khẩu vị có thể khác hãng mục tiêu.</td>
<td>Gửi Gói Brief trước 48h + nói rõ bậc mục tiêu (OJT / Khu vực / Big Tech).</td>
<td><code>0,00</code></td>
</tr>
<tr>
<td><strong>Tầng A — Bạn học cầm kịch bản</strong></td>
<td><code>L1 Coding</code>, <code>L3</code>, <code>L4</code></td>
<td>Hay gợi ý quá sớm hoặc ngại cho điểm No-Hire.</td>
<td>Bắt im lặng 60 giây đầu, ghi điểm ra giấy trước khi bàn, ghi số lần gợi ý.</td>
<td><code>-0,10</code></td>
</tr>
<tr>
<td><strong>Tầng D — AI luyện giọng trung thực</strong></td>
<td><code>L5 Tiếng Anh</code>, tập hỏi xoáy <code>L4</code></td>
<td>Hay khen xã giao; không thấy nhịp vẽ bảng trắng.</td>
<td>Ra lệnh chặt chấm theo biên lai và gắn cờ đỏ mọi câu thiếu số liệu.</td>
<td><code>-0,20</code></td>
</tr>
<tr>
<td><strong>Tầng C — Tự quay &amp; chấm nguội</strong></td>
<td>Dự phòng khẩn (tối đa 1–2 buổi)</td>
<td>Không có câu hỏi cắt ngang bất ngờ; dễ tự thương mình.</td>
<td>Đợi 12 giờ mới nghe lại; nhắm mắt chấm âm thanh trước khi xem hình.</td>
<td><code>-0,25</code></td>
</tr>
<tr>
<td><strong>Bạn thân không kịch bản</strong></td>
<td>Tránh dùng làm điểm cuối khoá</td>
<td>Thiên kiến nới tay (đội điểm lên <code>+0,45</code> tới <code>+0,60</code>).</td>
<td>Nâng họ lên Tầng A bằng cách gửi Gói Brief 5 quy tắc ngay bên dưới.</td>
<td><code>-0,45</code></td>
</tr>
</tbody>
</table>
<p><em>(*Mức khấu trừ hiệu chuẩn trên là tham số mô hình giảng dạy giả định dùng trong Demo 3 ở dưới để ngăn lời khen nới tay làm sai lệch quyết định, không phải quy tắc chấm chính thức của công ty nào.)</em></p>

<p>Ngay cả một người bạn cùng lớp chưa từng phỏng vấn Amazon hay Google vẫn có thể trở thành người phỏng vấn <strong>Tầng A</strong> sắc bén nếu bạn gửi trước 48 giờ một <strong>Gói Hướng Dẫn Người Phỏng Vấn (Interviewer Brief Packet)</strong> dài đúng một trang. Dưới đây là mẫu tin nhắn mời và 5 quy tắc chống nới tay bạn dùng được ngay:</p>

<pre><code class="language-text">=== MESSAGE TO REQUEST A 60-MIN MOCK (SENIOR / ALUMNI / PEER) ===
Subject: Quick 60-min mock interview request (strict scoring, prep packet ready)

Hi [Name],
I am finishing a 2-week mock sprint targeting [Outsourcing DevOps OJT / Shopee Backend / New Grad SWE].
Could I borrow 60 minutes on [Day, Time] for a [System Design / SRE / Behavioral] mock?
To save your prep time, I already prepared a 1-page prompt + rubric + my 1-page CV and 90-second
project summary (notes.example &amp; TaskHub). Please grade me strictly — a tough No-Hire now helps
me far more than polite feedback. Happy to swap a coding mock for you anytime!

=== 5-RULE ANTI-LENIENCY BRIEF FOR YOUR INTERVIEWER ===
1. Stay in character for the full 45 minutes: do NOT rescue me during the first 60 seconds of silence.
2. Give hints ONLY if I explicitly ask or stay stuck &gt; 4 minutes — and log every hint on the rubric.
3. Interrupt politely if I ramble &gt; 2 minutes or say "we" instead of "I" ("What did YOU personally write?").
4. Write your 1.0-4.0 score and 3 verbatim evidence quotes BEFORE discussing feedback with me.
5. Flag any Hard Veto immediately: unverified numbers, NDA/secret leak, blaming teammates, or blind restarts.</code></pre>

<p>Vì Chương 11 đã cung cấp trọn bộ kịch bản chi tiết cho <code>L1</code>–<code>L4</code>, đây là mảnh ghép còn thiếu cho Ngày 4: kịch bản độc lập cho <strong>Vòng 5 — Tiếng Anh kỹ thuật trực tiếp (40 phút)</strong> kèm phiếu chấm 4 mức, gắn trực tiếp với dự án thật của bạn cùng kỹ năng nghe nhiều giọng từ <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-4-nghe">Tiếng Anh kỹ thuật 6.4</a> và câu mua thời gian trung thực ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Bài 8.2</a>:</p>

<pre><code class="language-text">=== LOOP 5 PROTOCOL: ENGLISH LIVE TECHNICAL COMMUNICATION (40 MIN + 10 MIN DEBRIEF) ===
[Min 00-05] Phase 1 — Ambiguous Spec &amp; Clarification Under Pace
  Interviewer reads a 3-sentence intentionally vague task at normal international pace (or uses a
  non-US accent clip / AI voice with Indian, Japanese, or British cadence):
  "We need a weekly cleanup job on our booking server because disk keeps filling up during builds.
   How would you scope it safely?"
  Pass signal: Candidate asks 2-3 crisp closed clarifying questions ("To confirm, are we running on
  a single VPS or multiple nodes? Should cleanup skip active build layers?"), paraphrases back, no panic.

[Min 05-18] Phase 2 — Architecture Walkthrough of Your Real System (notes.example or TaskHub)
  Prompt: "Walk me through the request path of notes.example (or TaskHub's AI agent lease loop),
  one real bottleneck you hit, and one trade-off you accepted."
  Pass signal: Clear top-down structure (Cloudflare -&gt; Nginx -&gt; Docker Compose -&gt; Express/Postgres/Redis),
  steady 110-145 WPM, short sentences (&lt;= 22 words), concrete receipts (6 GB VPS, off-VPS build after
  exit 137 / 7.6 GB cache, or 60-second heartbeat scanner marking expired leases Blocked).

[Min 18-30] Phase 3 — Live Polite Interruption &amp; Trade-Off Defense
  Interviewer interrupts twice mid-sentence:
  Probe A: "Wait — why not just add a bigger disk instead of moving Docker builds off the VPS?"
  Probe B: "Sorry, your audio cut out for five seconds — can you summarize your LLM cost guardrails
  in two sentences?"
  Pass signal: Does NOT get flustered; pauses 2 seconds, answers directly first ("Yes, a bigger disk
  delays the symptom, but parallel builds also hit RAM exit 137 on 6 GB..."), then gives 2-sentence recap.

[Min 30-40] Phase 4 — Honest Recovery When You Do Not Know a Term or Answer
  Prompt: "How would you tune Linux cgroup v2 memory.high for multi-tenant isolation at 100x scale?"
  Pass signal: Zero bluffing. Uses an honest bridge ("I have not tuned cgroup v2 in production yet;
  my experience is Docker memory limits on a single VPS. Here is how I would verify it first...").

=== LOOP 5 SCORING RUBRIC (1.0 - 4.0 TEACHING SCALE) ===
  4.0 (Strong): 110-145 WPM, &lt;= 1 awkward pause &gt; 10s, crisp paraphrasing, recovers smoothly from interruptions.
  3.0 (Ready) : Understandable despite minor grammar/accent slips; clarifies aloud; honest when unsure.
  2.0 (Weak)  : Multiple dead silences &gt; 15s, speaks &gt; 165 WPM when stressed, or drifts off-topic when interrupted.
  1.0 (Veto)  : Cannot clarify basic constraints, switches to Vietnamese, or bluffs technical facts to hide confusion.</code></pre>

<h3>4. Bảng điểm tổng hợp 5 vòng, toán hiệu chuẩn và ngưỡng sẵn sàng theo ba bậc</h3>
<p>Hãy liên tưởng tới quy trình kiểm định an toàn bay gồm năm hệ thống: động cơ, cánh, radar, phanh và liên lạc. Nếu bốn hệ thống đạt 10/10 còn hệ thống phanh chỉ đạt 1/10, không ai lấy trung bình cộng ra 8,2/10 rồi cho máy bay cất cánh! Hội đồng tuyển dụng vận hành hệt như vậy. Một ứng viên code rất sắc (3,8/4,0) nhưng đứng hình khi nói tiếng Anh (1,8/4,0) hoặc bịa số liệu ở Behavioral vẫn trượt dù điểm trung bình trông có vẻ đẹp.</p>

<p>Ta hãy xây công thức <strong>tổng hợp bảng điểm 5 vòng</strong> rõ ràng từ trực giác đời thường → ví dụ tính tay nhỏ → kiểm chứng bằng NumPy. <em>Lưu ý: mọi trọng số, ngưỡng điểm, mức khấu trừ hiệu chuẩn và phân phối Monte Carlo dưới đây là mô hình giảng dạy giả định để bạn tự đánh giá — KHÔNG phải công thức chấm nội bộ chính thức của Amazon, Google, Microsoft, Shopee hay Grab.</em></p>

<ul>
<li><strong>Diễn giải bằng lời đời thường:</strong> Điểm đã hiệu chuẩn của mỗi vòng bằng điểm thô trừ đi mức khấu trừ nới tay của người phỏng vấn (kẹp trong khoảng <code>1,0–4,0</code>). Điểm tổng hợp là tổng có trọng số của cả năm vòng đã hiệu chuẩn. Muốn đạt <code>GO_APPLY</code> (sẵn sàng nộp đơn) cho một bậc mục tiêu, bạn phải qua <strong>đồng thời ba cửa</strong>: (1) điểm tổng hợp đạt ngưỡng bậc đó, (2) <em>vòng yếu nhất</em> đạt sàn tối thiểu của bậc đó, và (3) <strong>không dính bất kỳ Cổng điểm liệt cứng (Hard Veto Gate) nào</strong> (không bịa số liệu, không rò NDA/bí mật, không gian lận, không đổ lỗi đồng đội).</li>
<li><strong>Ký hiệu chuẩn (giải nghĩa từng chữ):</strong>
  <code>s<sub>k</sub></code> = điểm thô của vòng thứ <code>k</code> (thang <code>1,0–4,0</code>, với <code>k = 1..5</code>);
  <code>b<sub>k</sub></code> = mức khấu trừ thiên kiến nới tay (leniency bias) của nguồn chấm ở vòng <code>k</code> (<code>0,00</code> với senior chuẩn, tới <code>0,55</code> với bạn thân nới tay);
  <code>c<sub>k</sub> = clip(s<sub>k</sub> − b<sub>k</sub>, 1,0, 4,0)</code> = điểm đã hiệu chuẩn của vòng <code>k</code>;
  <code>w<sub>k</sub></code> = trọng số năm vòng <code>[0,25, 0,20, 0,20, 0,20, 0,15]</code> có tổng <code>Σ w<sub>k</sub> = 1,00</code>;
  <code>S<sub>cal</sub> = Σ<sub>k=1..5</sub> w<sub>k</sub> · c<sub>k</sub></code> = điểm tổng hợp đã hiệu chuẩn;
  <code>F<sub>cal</sub> = min<sub>k</sub>(c<sub>k</sub>)</code> = điểm sàn vòng yếu nhất (weakest-loop floor).</li>
<li><strong>Ví dụ số nhỏ tính tay từng bước trên ba hồ sơ:</strong>
  <ol>
    <li><strong>Hồ sơ A — Lệch kỹ năng (Spiky Coder)</strong> <code>[3,8, 2,8, 3,0, 2,2, 1,8]</code> với người chấm chuẩn (<code>b<sub>k</sub> = 0</code>):
      <code>S<sub>cal</sub> = 0,25×3,8 + 0,20×2,8 + 0,20×3,0 + 0,20×2,2 + 0,15×1,8 = 0,95 + 0,56 + 0,60 + 0,44 + 0,27 = 2,8200</code>.
      Thoạt nhìn điểm tổng khá ổn, nhưng điểm sàn <code>F<sub>cal</sub> = 1,80</code> (<code>L5_English</code>) rơi dưới cả sàn Bậc 1 (<code>2,00</code>) và thua xa sàn Bậc 2 (<code>2,50</code>) → phán quyết Bậc 2 là <code>REBUILD_90D</code>!</li>
    <li><strong>Hồ sơ B — Bạn thân nới tay (+0,55)</strong> <code>[3,4, 3,3, 3,4, 3,5, 3,2]</code> (<code>b<sub>k</sub> = 0,55</code>):
      Điểm thô <code>S<sub>raw</sub> = 0,25×3,4 + 0,20×3,3 + 0,20×3,4 + 0,20×3,5 + 0,15×3,2 = 0,85 + 0,66 + 0,68 + 0,70 + 0,48 = 3,3700</code> (tưởng mình đã vượt chuẩn Big Tech Bậc 3!).
      Sau khi trừ <code>0,55</code> nới tay, năm điểm thật tụt về <code>[2,85, 2,75, 2,85, 2,95, 2,65]</code> → <code>S<sub>cal</sub> = 2,8200</code>, <code>F<sub>cal</sub> = 2,65</code> → phán quyết Bậc 3 rơi thẳng từ <code>GO_APPLY</code> xuống <code>REBUILD_90D</code>!</li>
    <li><strong>Hồ sơ D — Cân bằng chuẩn Big Tech</strong> <code>[3,5, 3,4, 3,5, 3,4, 3,2]</code> (<code>b<sub>k</sub> = 0</code>):
      <code>S<sub>cal</sub> = 0,25×3,5 + 0,20×3,4 + 0,20×3,5 + 0,20×3,4 + 0,15×3,2 = 0,875 + 0,68 + 0,70 + 0,68 + 0,48 = 3,4150</code>, <code>F<sub>cal</sub> = 3,20 &gt;= 3,00</code> → đạt <code>GO_APPLY</code> cả ba bậc.</li>
  </ol>
</li>
</ul>

<p>Giờ ta kiểm khớp đúng các con số tính tay trên bằng Python + NumPy và chạy <strong>mô phỏng Monte Carlo 20.000 lượt hội đồng</strong> (<code>seed=42</code>) trong <code>chay/pvbt-12-2-nam-buoi/02-five-loop-committee-math.py</code> để thấy rõ thiên kiến nới tay và việc nhồi 1 ngày bóp méo tín hiệu sẵn sàng nặng tới mức nào:</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-12-2-nam-buoi/02-five-loop-committee-math.py (phần lõi)</span>
<span class="tok-comment"># Chạy: .venv/bin/python chay/pvbt-12-2-nam-buoi/02-five-loop-committee-math.py</span>
import numpy as np

LOOP_NAMES = ["L1_Coding", "L2_Design", "L3_Track", "L4_Behav", "L5_English"]
WEIGHTS = np.array([0.25, 0.20, 0.20, 0.20, 0.15], dtype=float)
TIERS = {
    "Tier1_OutsOJT":        {"min_weighted": 2.60, "min_floor": 2.00},
    "Tier2_Shopee_Grab":    {"min_weighted": 3.00, "min_floor": 2.50},
    "Tier3_BigTech_Global": {"min_weighted": 3.30, "min_floor": 3.00},
}

def evaluate_packet(scores, leniency_bias=0.0, hard_veto=False):
    raw = np.asarray(scores, dtype=float)
    calibrated = np.clip(raw - leniency_bias, 1.0, 4.0)
    cal_weighted = float(np.dot(WEIGHTS, calibrated))
    cal_floor = float(np.min(calibrated))
    tier_status = {}
    for tier_name, rule in TIERS.items():
        if hard_veto:
            tier_status[tier_name] = "BLOCKED_VETO"
        elif cal_weighted &gt;= rule["min_weighted"] and cal_floor &gt;= rule["min_floor"]:
            tier_status[tier_name] = "GO_APPLY"
        elif cal_weighted &gt;= rule["min_weighted"] - 0.30 and cal_floor &gt;= rule["min_floor"] - 0.50:
            tier_status[tier_name] = "PATCH_2W"
        else:
            tier_status[tier_name] = "REBUILD_90D"
    return cal_weighted, cal_floor, tier_status</code></pre>

<div class="out">=== PART A: 5-LOOP COMPOSITE SCORE &amp; HARD VETO GATE (HYPOTHETICAL TEACHING MODEL) ===
Weights: {'L1_Coding': 0.25, 'L2_Design': 0.2, 'L3_Track': 0.2, 'L4_Behav': 0.2, 'L5_English': 0.15} (sum=1.00)
  A_Spiky_Coder          | raw=2.8200 | cal=2.8200 | floor=1.80 (L5_English) | T1=PATCH_2W | T2=REBUILD_90D | T3=REBUILD_90D
  B_Friendly_Peer_Bias   | raw=3.3700 | cal=2.8200 | floor=2.65 (L5_English) | T1=GO_APPLY | T2=PATCH_2W | T3=REBUILD_90D
  C_Balanced_Tier2       | raw=3.0400 | cal=3.0400 | floor=2.80 (L5_English) | T1=GO_APPLY | T2=GO_APPLY | T3=PATCH_2W
  D_BigTech_Ready        | raw=3.4150 | cal=3.4150 | floor=3.20 (L5_English) | T1=GO_APPLY | T2=GO_APPLY | T3=GO_APPLY
  E_Integrity_Veto       | raw=3.5300 | cal=3.5300 | floor=3.40 (L5_English) | T1=BLOCKED_VETO | T2=BLOCKED_VETO | T3=BLOCKED_VETO

=== PART B: MONTE CARLO COMMITTEE SIMULATION (N=20,000, seed=42, SYNTHETIC) ===
  Real calibrated loop -&gt; Tier3 pass    |   2.36% | [#---------------------------]
  Friendly peer (+0.55) -&gt; Claims T3    |  92.36% | [##########################--]
  False Confidence (Claims T3, fails)   |  90.14% | [#########################---]
  Crammed 1-day fatigue -&gt; Tier2 pass   |  12.34% | [###-------------------------]
  14-day spaced + repair -&gt; Tier2 pass  |  96.47% | [###########################-]
  14-day spaced + repair -&gt; Tier3 pass  |  24.73% | [#######---------------------]

Unit tests: OK 7/7 assertions passed | Elapsed: 21.84 ms</div>
<p><em>(Mô phỏng giảng dạy dữ liệu tổng hợp chạy trên máy soạn: macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác.)</em></p>

<p>Hãy đọc kỹ biểu đồ thanh chữ ở Phần B — nó giải thích vì sao rất nhiều ứng viên tự học bị sốc khi đi phỏng vấn thật. Trong mô hình tổng hợp cho ứng viên ở mức cận ngưỡng Bậc 3, chỉ cần bạn thân nới tay <code>+0,55</code> là tạo ra <strong>tỉ lệ Tự Tin Ảo (False Confidence) 90,14%</strong>: bạn thân khen "quá ổn, nộp Big Tech ngay đi", trong khi hội đồng chấm đúng chuẩn chỉ cho qua <code>2,36%</code> số lượt. Tương tự, nhồi cả năm vòng trong một ngày kiệt sức làm tỉ lệ qua Bậc 2 trong mô phỏng tụt xuống <code>12,34%</code>, còn giãn 14 ngày kèm đệm sửa 48 giờ đẩy tỉ lệ qua Bậc 2 lên <code>96,47%</code>.</p>

<p>Nếu muốn vẽ biểu đồ cột so năm vòng với ba đường sàn Bậc 1 / Bậc 2 / Bậc 3 ngay trên máy cá nhân, bạn có thể chạy đoạn mã <code>matplotlib</code> ngắn này <em>(đoạn này không chạy trong bài — máy soạn không có <code>matplotlib</code>; trên máy bạn cài bằng <code>uv add matplotlib</code> hoặc <code>pip install matplotlib</code> rồi chạy, số liệu tương đương demo NumPy phía trên)</em>:</p>

<pre><code class="language-python"><span class="tok-comment"># Biểu đồ tuỳ chọn chạy trên máy cá nhân (không chạy trên máy soạn — cần matplotlib)</span>
import matplotlib.pyplot as plt

loops = ["L1 Coding", "L2 Design", "L3 Track", "L4 Behav", "L5 English"]
scores = [3.4, 3.1, 3.3, 3.2, 2.8]  <span class="tok-comment"># thay bằng 5 điểm đã hiệu chuẩn của bạn</span>

plt.figure(figsize=(8, 4))
plt.bar(loops, scores)
plt.axhline(2.0, linestyle=":", label="Sàn Bậc 1 (2.0)")
plt.axhline(2.5, linestyle="--", label="Sàn Bậc 2 (2.5)")
plt.axhline(3.0, linestyle="-", label="Sàn Bậc 3 (3.0)")
plt.ylim(0, 4.2)
plt.ylabel("Điểm hiệu chuẩn (1.0 - 4.0)")
plt.title("Bảng điểm 5 vòng cuối khoá so với sàn ba bậc")
plt.legend()
plt.tight_layout()
plt.show()</code></pre>

<p>Dưới đây là <strong>Bảng Ngưỡng Sẵn Sàng Ba Bậc</strong> nối trực tiếp bảng điểm 5 vòng đã hiệu chuẩn với hành động tiếp theo trước Bài 12.3:</p>

<table>
<thead>
<tr>
<th>Bậc sự nghiệp (từ danh sách mục tiêu Bài 12.1)</th>
<th>Ngưỡng <code>GO_APPLY</code> (Nộp đơn ngay)</th>
<th><code>CONDITIONAL_PATCH_2W</code> (Vá nhanh 2 tuần)</th>
<th><code>HOLD_REBUILD_90D</code> hoặc <code>BLOCKED_VETO</code></th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Bậc 1 — Outsourcing OJT / Intern</strong> (DevOps / Backend)</td>
<td><code>S<sub>cal</sub> &gt;= 2,60</code> VÀ <code>F<sub>cal</sub> &gt;= 2,00</code> VÀ <code>0 veto</code></td>
<td><code>S<sub>cal</sub> &gt;= 2,30</code> VÀ <code>F<sub>cal</sub> &gt;= 1,50</code> → vá vòng yếu nhất 2 tuần rồi nộp.</td>
<td>Dưới sàn hoặc dính lỗi liệt trung thực → củng cố nền trước khi nộp.</td>
</tr>
<tr>
<td><strong>Bậc 2 — Công ty sản phẩm VN / Shopee / Grab</strong> (Khu vực)</td>
<td><code>S<sub>cal</sub> &gt;= 3,00</code> VÀ <code>F<sub>cal</sub> &gt;= 2,50</code> VÀ <code>0 veto</code></td>
<td><code>S<sub>cal</sub> &gt;= 2,70</code> VÀ <code>F<sub>cal</sub> &gt;= 2,00</code> → chạy đợt vá 2 tuần vào Top 2 điểm nghẽn.</td>
<td>Dưới sàn hoặc dính veto → đưa điểm nghẽn vào kế hoạch 90 ngày (Bài 12.3).</td>
</tr>
<tr>
<td><strong>Bậc 3 — Big Tech toàn cầu</strong> (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta)</td>
<td><code>S<sub>cal</sub> &gt;= 3,30</code> VÀ <code>F<sub>cal</sub> &gt;= 3,00</code> VÀ <code>0 veto</code></td>
<td><code>S<sub>cal</sub> &gt;= 3,00</code> VÀ <code>F<sub>cal</sub> &gt;= 2,50</code> → nộp Bậc 2 ngay trong lúc vá Bậc 3 thêm 2–4 tuần.</td>
<td>Dưới sàn hoặc veto → KHÔNG đốt thời gian chờ nộp lại ở big tech; tích luỹ thêm trong kế hoạch 90 ngày.</td>
</tr>
</tbody>
</table>

<p>Giờ hãy chạy công cụ tổng hợp cuối khoá <code>chay/pvbt-12-2-nam-buoi/03-five-loop-readiness-packet.mjs</code>. Công cụ nhận đủ 5 bản ghi debrief thô, tự áp hệ số khấu trừ hiệu chuẩn theo nguồn người chấm, tự phát hiện mâu thuẫn chéo giữa các vòng (như <code>SILENT_CODER_ENGLISH_LAG</code> khi Coding cao hơn Tiếng Anh từ <code>1,0</code> điểm trở lên), thực thi Cổng điểm liệt cứng và xuất danh sách <strong>Top 3 điểm nghẽn</strong> sẵn sàng bàn giao thẳng sang Bài 12.3:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-2-nam-buoi/03-five-loop-readiness-packet.mjs (phần lõi)</span>
<span class="tok-comment">// Chạy: node chay/pvbt-12-2-nam-buoi/03-five-loop-readiness-packet.mjs</span>
const INTERVIEWER_LENIENCY_DISCOUNT = {
  SENIOR_CALIBRATED: 0.0,
  PEER_SCRIPTED_STRICT: 0.1,
  PEER_FRIENDLY_UNSCRIPTED: 0.45,
  SOLO_RECORDED_SELF: 0.25,
  AI_SPARRING_AUDIO: 0.2
};

export function aggregateReadinessPacket(packet) {
  <span class="tok-comment">// 1. Hiệu chuẩn điểm từng vòng, tính tổng trọng số &amp; sàn yếu nhất, gom cờ Hard Veto</span>
  <span class="tok-comment">// 2. Soát mâu thuẫn chéo giữa các vòng:</span>
  <span class="tok-comment">//    - L4_BEHAVIORAL - L3_TRACK &gt;= 1.0 -&gt; BEHAVIORAL_EXCEEDS_TRACK_PROOF</span>
  <span class="tok-comment">//    - L1_CODING - L5_ENGLISH   &gt;= 1.0 -&gt; SILENT_CODER_ENGLISH_LAG</span>
  <span class="tok-comment">// 3. Chốt phán quyết Bậc 1 (OJT), Bậc 2 (Khu vực), Bậc 3 (Big Tech)</span>
  <span class="tok-comment">// 4. Xếp hạng Top 3 vòng điểm thấp nhất -&gt; bàn giao sang Bài 12.3</span>
}</code></pre>

<div class="out">=== FIVE-LOOP READINESS PACKET AGGREGATOR (TEACHING MODEL) ===
--- Minh_Sprint_1_Diagnostic (Track: SRE) ---
  Composite: raw=2.945 | calibrated=2.8 | floor=2.2
  Verdicts : T1_OJT=GO_APPLY | T2_Regional=CONDITIONAL_PATCH_2W | T3_BigTech=HOLD_REBUILD_90D
  Vetoes   : NONE
  Warnings : SILENT_CODER_ENGLISH_LAG_BY_1.00
  Top 3 Bottlenecks -&gt; Handoff to Lesson 12.3 (90-Day Plan):
    #1 L5_ENGLISH (cal=2.2) -&gt; tags: silence_over_15s_when_clarifying, fast_165wpm_under_stress
    #2 L2_DESIGN (cal=2.65) -&gt; tags: hld_finished_late_28m, no_retry_amplification_math
    #3 L4_BEHAVIORAL (cal=2.7) -&gt; tags: used_we_instead_of_I, shallow_at_layer4_scale

--- Minh_Sprint_2_After_Patch (Track: SRE) ---
  Composite: raw=3.205 | calibrated=3.19 | floor=2.8
  Verdicts : T1_OJT=GO_APPLY | T2_Regional=GO_APPLY | T3_BigTech=CONDITIONAL_PATCH_2W
  Vetoes   : NONE
  Warnings : NONE
  Top 3 Bottlenecks -&gt; Handoff to Lesson 12.3 (90-Day Plan):
    #1 L5_ENGLISH (cal=2.8) -&gt; tags: slight_hesitation_on_accent_probe
    #2 L2_DESIGN (cal=3.1) -&gt; tags: dlq_replay_rate_limit_late
    #3 L4_BEHAVIORAL (cal=3.2) -&gt; tags: notes_deploy_race_story_clear

--- Demo_Integrity_Veto (Track: ML) ---
  Composite: raw=3.205 | calibrated=3.19 | floor=2.8
  Verdicts : T1_OJT=BLOCKED_VETO | T2_Regional=BLOCKED_VETO | T3_BigTech=BLOCKED_VETO
  Vetoes   : L4_BEHAVIORAL:FABRICATED_USER_COUNT_IN_PROBE
  Warnings : NONE
  Top 3 Bottlenecks -&gt; Handoff to Lesson 12.3 (90-Day Plan):
    #1 L5_ENGLISH (cal=2.8) -&gt; tags: slight_hesitation_on_accent_probe
    #2 L2_DESIGN (cal=3.1) -&gt; tags: dlq_replay_rate_limit_late
    #3 L4_BEHAVIORAL (cal=3.2) -&gt; tags: notes_deploy_race_story_clear

Unit tests: OK 8/8 assertions passed
Stress test: 5,000 readiness packets (5000/5000 Tier2 GO_APPLY) in 13.07 ms</div>
<p><em>(Đo trên máy soạn: macOS arm64, Node.js v26.8.1, một lần chạy — máy bạn sẽ khác.)</em></p>

<p>Hãy nhìn độ sắc nét của hồ sơ <code>Minh_Sprint_1_Diagnostic</code>: thay vì đoán mò "chắc mình phải cày thêm thuật toán", bảng điểm chỉ thẳng Coding đã đạt <code>3,20</code> sau hiệu chuẩn, trong khi <strong>Tiếng Anh (2,20)</strong> bật cảnh báo <code>SILENT_CODER_ENGLISH_LAG_BY_1.00</code> còn <strong>System Design (2,65)</strong> bị kéo xuống vì chấm bởi bạn thân không có kịch bản. Chỉ sau một đợt vá đúng chỗ, điểm sàn nhảy từ <code>2,20</code> lên <code>2,80</code>, mở khoá <code>GO_APPLY</code> cho cả Bậc 1 lẫn Bậc 2 mà không tốn một đơn thật nào. Ngược lại, <code>Demo_Integrity_Veto</code> cho thấy chỉ một lần bịa số người dùng cho <code>LabFlow</code> hoặc <code>notes.example</code> sẽ kích hoạt <code>BLOCKED_VETO</code> ở cả ba bậc dù điểm kỹ thuật cao tới đâu.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lấy buổi phỏng vấn big tech thật làm "buổi thử cho biết" trước khi vượt ngưỡng 5 vòng của chính mình.</strong> Nhớ lại sự cố ngày <strong>02/05/2026</strong> trên <code>notes.example</code>, khi chạy test/dev trên máy cá nhân với khoá R2 và email thật làm 64 tệp rác tràn lên bucket production và gửi email báo cáo thật tới địa chỉ giả. Nộp đơn nguội vào Amazon hay Google "để thử cảm giác" chẳng khác gì chạy unit test trên production: bạn có nguy cơ đốt luôn thời gian chờ nộp lại nhiều tháng (mốc cụ thể thay đổi theo hãng — luôn xem trang tuyển dụng chính thức) và tụt tinh thần, trong khi năm buổi thử trong hộp cát 14 ngày sẽ bắt ra đúng những lỗi đó với chi phí gần như bằng không.</p></div>

<h3>5. Nếu… thì sao? Rủi ro, góc kẻ xấu và chuẩn trung thực khi luyện phỏng vấn thử</h3>
<p>Đợt hai tuần ngoài đời hiếm khi phẳng lì như bảng tính. Dưới đây là cách xử lý ba tình huống phát sinh hay gặp nhất — cùng ba bẫy từ kẻ xấu/gian lận bạn phải tránh xa:</p>

<ul>
<li><strong>Nếu bạn chưa quen anh chị senior nào để nhờ chấm Tầng B thì sao?</strong> Đừng trì hoãn Ngày 1: hãy khởi động ngay với <strong>Tầng A</strong> (đổi vai cầm Gói Brief cùng hai bạn học) cộng <strong>Tầng D</strong> (luyện giọng AI trung thực cho <code>L5 Tiếng Anh</code>). Đồng thời, dùng chính đường link portfolio 90 giây đã kiểm toán ở Bài 12.1 để nhắn lịch sự cho ba cựu sinh viên hoặc mentor xin <em>duy nhất một</em> khung 60 phút chấm Design hoặc SRE ở Tuần 2 — người đi làm sẵn lòng giúp hơn nhiều khi thấy bạn đã chuẩn bị sẵn đề, phiếu chấm và sản phẩm thật.</li>
<li><strong>Nếu bạn làm hỏng nặng Vòng 1 hoặc Vòng 2 giữa chừng rồi thấy nản thì sao?</strong> Hãy nhìn nó như một cửa kiểm sau deploy (smoke-test)! Ngày <strong>22/01/2026</strong>, <code>notes.example</code> thêm smoke-test chặn deploy mỗi khi route GET cốt lõi trả 404. Bắt được lỗi 404 ở môi trường thử không phải thất bại — đó là lưới an toàn đang cứu bạn. Ghi lại đúng phút bị vấp, nạp vào Sổ lỗi và xây tự tin từ bằng chứng đã sửa được (xem <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Nâng cấp bản thân 3.4</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debug có phương pháp 1.1</a>).</li>
<li><strong>Nếu hai người phỏng vấn thử chấm lệch nhau rất xa (vd 2,2 và 3,6) trên cùng mức thể hiện thì sao?</strong> Bỏ qua tính từ cảm tính ("nghe ổn" hay "hơi run") và đối chiếu <strong>trích dẫn bằng chứng</strong>: bạn có xong sơ đồ tổng thể trước phút 25 không? Có chạy tay ca mảng rỗng không? Có nói rõ hành động <code>"I"</code> kèm biên lai thật không? Trên cổng LLM của <code>notes.example</code>, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ cho model hỏng trước khi kiểm tải chạy chồng cho thấy nguyên nhân nằm ở tải, không phải model. Chấm điểm thử cũng vậy: luôn kiểm điều kiện chạy và bằng chứng thay vì cảm giác.</li>
</ul>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; chuẩn trung thực — ba cái bẫy làm ứng viên trả giá đắt:</strong></p>
<ol>
<li><strong>Dịch vụ "bao đỗ" mập mờ và người bán bộ đề rò rỉ (leaked questions):</strong> Kẻ xấu rao bán "bộ đề thật 100% sắp thi ở Amazon/Google" hoặc thu phí cao của sinh viên để khen xã giao cho vui tai. Câu trả lời học vẹt sẽ sập ngay khi người phỏng vấn đổi một ràng buộc hoặc hỏi xoáy tới Tầng 3, còn chia sẻ đề rò rỉ vi phạm thoả thuận bảo mật (NDA) của kỳ tuyển. Chỉ bám trang hướng dẫn chính thức của hãng và phiếu chấm minh bạch.</li>
<li><strong>Dùng công cụ AI ẩn trên màn hình (stealth AI overlay) khi thử hoặc thi thật:</strong> Cho AI nhắc code hay đọc sẵn câu trả lời behavioral phá hỏng toàn bộ giá trị chẩn đoán của bảng điểm 5 vòng (điểm đó đo AI chứ không đo bạn), còn khi phỏng vấn thật sẽ bị loại ngay khi người phỏng vấn thấy độ trễ nhịp nói, hướng mắt bất thường hoặc bạn không giải thích được vì sao lại viết dòng code thứ 14. Dùng AI <em>trung thực</em> làm đối tác tập dượt, tuyệt đối không gian lận.</li>
<li><strong>Lộ bí mật hệ thống hoặc dữ liệu NDA khi chia sẻ bản ghi màn hình buổi thử:</strong> Giống như sự cố chuỗi cung ứng <strong>Ultralytics trên PyPI (12/2024, báo cáo chính thức trên <code>blog.pypi.org</code>)</strong> cho thấy chỉ một token workflow bị lộ đủ làm ảnh hưởng cả bản phát hành, việc tải bản ghi màn hình buổi thử có lộ tệp <code>.env</code>, IP máy chủ thật, khoá bí mật hay mã nguồn khách hàng OJT lên nhóm công khai gây rủi ro bảo mật và pháp lý thật. Ôn lại <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Làm việc nhóm 10.1 (NDA)</a>: lưu bản ghi cục bộ, che mọi bí mật trước khi chia sẻ màn hình và chỉ trình bày ở mức kiến trúc sạch.</li>
</ol></div>

<h3>6. Ở công ty làm thế nào</h3>
<p>Vì sao bài này buộc bạn phải chạy năm vòng độc lập, viết điểm trước khi trao đổi, soát mâu thuẫn chéo và đặt Cổng điểm liệt cứng? Vì đó là hình ảnh phản chiếu sát nhất quy trình tổng hợp phiếu chấm mà các trang tuyển dụng chính thức mô tả (như phỏng vấn cấu trúc và hội đồng tuyển dụng ở <code>google.com/about/careers</code>, vòng loop nhiều người chấm và vai trò Bar Raiser ở <code>amazon.jobs</code>, quy trình đánh giá đa tín hiệu ở <code>careers.microsoft.com</code>, hay hướng dẫn onsite ở <code>metacareers.com</code> — số vòng và tên gọi cụ thể thay đổi theo hãng và vị trí nên bạn luôn kiểm trực tiếp trang chính thức).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Phiếu chấm độc lập</span><span class="lz-d">Mỗi người phỏng vấn nộp biên bản và điểm <em>trước khi</em> đọc nhận xét của đồng nghiệp để tránh tâm lý bầy đàn (groupthink).</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Bằng chứng theo tín hiệu</span><span class="lz-d">Nhận xét trích nguyên văn code, sơ đồ, lệnh chạy hoặc câu trả lời ("sót ca rỗng", "chỉ ra trần RAM 6 GB") — không ghi cảm tính.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Hiệu chuẩn chéo (Debrief)</span><span class="lz-d">Buổi họp tổng kết (hoặc Bar Raiser ngoài tổ) đối chiếu xem Coding, Design, Chuyên ngành và Behavioral có củng cố lẫn nhau không.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Hội đồng / Chốt chuẩn</span><span class="lz-d">Hội đồng độc lập đọc trọn hồ sơ; một vòng xuất sắc hiếm khi cứu được một cờ đỏ nghiêm trọng ở vòng khác.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Xếp bậc &amp; Ghép đội</span><span class="lz-d">Hồ sơ không chỉ quyết định Đỗ/Trượt mà còn xếp ngạch (Intern, New Grad, SDE I/II) và ghép vào đội phù hợp.</span></div>
</div>

<p>Điểm đáng mừng nhất của quy trình này là: <strong>một lỗi nhỏ hay một câu tiếng Anh hơi lúng túng không đánh trượt bạn ngay lập tức</strong> nếu phần còn lại của hồ sơ cho thấy tín hiệu rõ ràng, biết tự gỡ và trung thực. Ngược lại, một cờ đỏ trung thực hoặc điểm sàn tụt sâu ở hai vòng mới là thứ kích hoạt No-Hire hoặc bị xếp xuống bậc thấp hơn (down-level).</p>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<p>Trong chuỗi nhiều vòng liên tiếp, người phỏng vấn và recruiter (nhân sự tuyển dụng) còn hỏi những câu "xuyên vòng" để xem cách bạn phục hồi sau áp lực, giải thích độ lệch giữa các vòng và đón nhận phản hồi. Hãy chuẩn bị sẵn bốn cấp độ:</p>

<ol>
<li><strong>Cấp độ Intern / Thực tập OJT — "Trong 10 phút đầu vòng này anh thấy em hơi trầm hơn sau vòng kỹ thuật trước. Hiện em đang giữ nhịp thế nào?"</strong>
  <ul>
    <li><em>Câu trả lời mẫu ngắn:</em> "Cảm ơn anh đã hỏi thăm ạ. Vòng trước có phần chỉ mục SQL khá căng nên em đã dành hai phút uống nước lấy lại nhịp. Ở vòng này, cho phép em nhắc lại các ràng buộc thành tiếng trước để hai anh em thống nhất ngay từ đầu ạ."</li>
    <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu đi thực tập mà buổi sáng vừa gặp một lỗi căng thẳng, vì sao cách em xả áp lại giúp lỗi không lây sang ticket buổi chiều?"</li>
    <li><em>Lỗi trả lời hay gặp:</em> Than vãn, chê người phỏng vấn vòng trước hoặc để cảm xúc vòng 1 làm hỏng luôn vòng 2.</li>
  </ul>
</li>
<li><strong>Cấp độ Fresher / New Grad — "Trên CV và vòng behavioral trước bạn kể đã xây cổng LLM trên <code>notes.example</code>, nhưng ở vòng design lúc nãy bạn lại vẽ gọi thẳng một API đơn. Vì sao có sự khác nhau đó?"</strong>
  <ul>
    <li><em>Câu trả lời mẫu ngắn:</em> "Câu hỏi rất sắc ạ. Ở bản MVP 10 phút đầu của vòng design, em cố ý bắt đầu bằng một tuyến gọi duy nhất cho luồng lõi gọn, còn trên <code>notes.example</code> thực tế em đã thêm chuỗi dự phòng ba cổng và cầu dao nghỉ 10 phút khi gặp 401/403 vì yêu cầu độ sẵn sàng. Em xin bổ sung lớp chịu lỗi đó lên sơ đồ ngay bây giờ."</li>
    <li><em>Câu hỏi đào sâu "vì sao":</em> "Khi nào thì gọi thẳng một nhà cung cấp lại là quyết định kỹ thuật tốt hơn xây cổng nhiều nhà cung cấp?"</li>
    <li><em>Lỗi trả lời hay gặp:</em> Phản ứng phòng thủ hoặc nói "em quên mất", khiến người phỏng vấn nghi ngờ liệu bạn có thật sự tự làm dự án ghi trên CV hay không.</li>
  </ul>
</li>
<li><strong>Cấp độ 1–2 năm kinh nghiệm — "Tín hiệu coding và gỡ lỗi SRE của bạn đều tốt, nhưng trong buổi system design bạn lại bỏ qua phép tính sức chứa cho tới khi được nhắc. Vì sao?"</strong>
  <ul>
    <li><em>Câu trả lời mẫu ngắn:</em> "Anh nhận xét đúng ạ — dưới áp lực giờ em ưu tiên dựng khối tổng thể lên bảng trước nên đã đẩy phần tính lưu trữ và hệ số khuếch đại thử lại quá muộn. Đúng ra em nên chốt ba phút ước lượng có giả định ngay đầu để mọi khối kiến trúc đều có con số chống lưng."</li>
    <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu chỉ còn đúng năm phút bây giờ, bạn sẽ chọn tính con số nào đầu tiên cho hệ thống này và vì sao?"</li>
    <li><em>Lỗi trả lời hay gặp:</em> Cho rằng ước lượng chỉ là "lý thuyết" thay vì nhận thẳng lỗ hổng phân bổ thời gian.</li>
  </ul>
</li>
<li><strong>Cấp độ 3+ năm kinh nghiệm — "Hội đồng debrief thấy độ sâu kiến trúc của bạn đạt mức mid-level, nhưng các ví dụ về ảnh hưởng liên nhóm vẫn ở phạm vi nhỏ hơn. Bạn phản hồi thế nào nếu công ty cân nhắc xếp thấp hơn một bậc (down-level)?"</strong>
  <ul>
    <li><em>Câu trả lời mẫu ngắn:</em> "Cảm ơn bạn đã chia sẻ tín hiệu minh bạch. Phần lớn biên lai vận hành mạnh nhất của tôi đến nay — như chốt phát hành tự động và trần chi phí — đều nằm trong quy mô một nhóm nhỏ thay vì phối hợp nhiều tổ chức. Bạn có thể chia sẻ tiêu chí cụ thể của bậc cao hơn trong đội để tôi đánh giá phù hợp vai trò không?"</li>
    <li><em>Câu hỏi đào sâu "vì sao":</em> "Hãy kể một quyết định bạn phải thuyết phục người không thuộc quyền quản lý trực tiếp của mình đồng thuận."</li>
    <li><em>Lỗi trả lời hay gặp:</em> Tranh cãi cảm tính với recruiter hoặc đòi bậc cao hơn mà không đưa ra được bằng chứng phạm vi mới có thể kiểm chứng.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/pvbt-12-2-nam-buoi/01-two-week-mock-scheduler.mjs</code>, xem lịch 14 ngày theo nhánh bạn chọn (<code>'sre'</code> hoặc <code>'ml'</code> trong hàm <code>buildTwoWeekSchedule</code>), rồi đặt năm khung giờ thật lên lịch cá nhân của bạn trong 14 ngày tới — bắt buộc có ít nhất một cặp chạy nối tiếp ở Tuần 2 và đệm sửa 48 giờ.</li>
<li>Chỉnh lại <strong>Gói Hướng Dẫn Người Phỏng Vấn</strong> ở Mục 3 và gửi ngay ít nhất hai lời mời phỏng vấn thử thật hôm nay (một lời mời đổi vai Tầng A với bạn học và một lời mời Tầng B tới cựu sinh viên/mentor), đính kèm CV và link portfolio 90 giây từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1</a>.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-12-2-nam-buoi/02-five-loop-committee-math.py</code> và tự kiểm lại bằng tay vì sao <code>B_Friendly_Peer_Bias</code> rơi từ <code>3,3700</code> điểm thô xuống <code>2,8200</code> điểm hiệu chuẩn sau khi trừ <code>0,55</code> thiên kiến nới tay.</li>
<li>Chạy <code>node chay/pvbt-12-2-nam-buoi/03-five-loop-readiness-packet.mjs</code>, rồi nhân bản đối tượng <code>SPRINT_1_RAW</code> thay bằng điểm 5 vòng thật (hoặc thử nghiệm) của chính bạn, nguồn người chấm và thẻ lỗi để <code>aggregateReadinessPacket</code> in phán quyết Bậc 1 / Bậc 2 / Bậc 3 cùng Top 3 điểm nghẽn. Giữ nhịp code bấm giờ trên <code>/codelab</code> vào các ngày đệm sửa, rồi mang Hồ sơ Sẵn Sàng đó sang thẳng <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Bài 12.3</a>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-two-week-mock-scheduler.mjs</code> in <code>SCHEDULE_READY</code> (<code>OK 8/8</code>), <code>02-five-loop-committee-math.py</code> in <code>OK 7/7 assertions passed</code>, <code>03-five-loop-readiness-packet.mjs</code> in phán quyết ba bậc cùng Top 3 điểm nghẽn của chính bạn (<code>OK 8/8</code>), và cả năm khung giờ thử đã được ghim thật trên lịch 14 ngày.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Scored Mock Loop (Chuỗi buổi thử có chấm điểm)</span><span class="v">Đợt diễn tập nhiều vòng bấm giờ như thi thật, chấm bằng phiếu tiêu chí có bằng chứng thay vì cảm tính.</span></div>
  <div class="kv"><span class="k">Back-to-Back Stamina Pair (Cặp chạy nối tiếp đo sức bền)</span><span class="v">Hai vòng thử 45–60 phút xếp liền nhau chỉ nghỉ 15 phút để mô phỏng mệt mỏi chuyển đổi tư duy của vòng onsite.</span></div>
  <div class="kv"><span class="k">Interviewer Calibration (Hiệu chuẩn người phỏng vấn)</span><span class="v">Đồng bộ người phỏng vấn thử theo kịch bản cứng, quy tắc gợi ý và thang điểm chung để điểm phản ánh sát chuẩn tuyển thật.</span></div>
  <div class="kv"><span class="k">Leniency Bias (Thiên kiến nới tay)</span><span class="v">Độ đội điểm hệ thống xảy ra khi bạn thân hoặc AI mặc định làm mềm lời phê bình để giữ lịch sự.</span></div>
  <div class="kv"><span class="k">Weakest-Loop Floor (Điểm sàn vòng yếu nhất)</span><span class="v">Mức điểm hiệu chuẩn thấp nhất trong năm vòng — nút thắt cổ chai mà điểm trung bình cao không che được trước hội đồng.</span></div>
  <div class="kv"><span class="k">Hard Veto Gate (Cổng điểm liệt cứng)</span><span class="v">Chốt chặn tự động huỷ trạng thái sẵn sàng khi phát hiện bịa số liệu, rò NDA/bí mật hoặc gian lận bất chấp điểm kỹ thuật cao.</span></div>
  <div class="kv"><span class="k">Readiness Packet (Hồ sơ Sẵn Sàng)</span><span class="v">Bản tổng hợp bảng điểm 5 vòng cuối đợt kèm phán quyết ba bậc và Top 3 điểm nghẽn để chuyển sang kế hoạch 90 ngày.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luyện rời từng buổi che mất mệt mỏi và mâu thuẫn chéo — hãy chạy trọn năm buổi có chấm điểm (Coding, System Design, SRE hoặc ML, Behavioral, Tiếng Anh) trong cùng khung 14 ngày.</li>
  <li>Đặt đệm sửa lỗi 36–48 giờ trong Tuần 1, kiểm Tiếng Anh sớm ở Ngày 4 và cài một cặp chạy nối tiếp ở Tuần 2 để đo sức bền chuyển đổi não bộ.</li>
  <li>Không để lời khen xã giao đánh lừa: đưa bạn học Gói Brief 5 quy tắc, xin ít nhất 1–2 buổi từ senior/mentor và luôn khấu trừ thiên kiến nới tay khi đọc điểm.</li>
  <li>Nhớ luật hội đồng: điểm trung bình cộng biết nói dối — bạn phải vượt đồng thời ngưỡng tổng hợp, điểm sàn vòng yếu nhất và đạt 0 cờ Hard Veto.</li>
  <li>Giữ trọn chuẩn trung thực và bảo vệ thời gian chờ nộp lại: không mua đề rò rỉ, không dùng AI ẩn, không lộ bí mật/NDA trong bản ghi và không lấy vòng big tech thật làm buổi thử nguội.</li>
  <li>Mang Hồ sơ Sẵn Sàng 5 vòng và Top 3 điểm nghẽn sang thẳng <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Bài 12.3</a> để lập kế hoạch 90 ngày và gửi những đơn ứng tuyển thật đầu tiên.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Hướng dẫn chính thức)</span><span class="lc-sub">Tài liệu chính thức của Amazon về cấu trúc vòng loop, kỳ vọng STAR và cách người phỏng vấn thu thập tín hiệu.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Chi tiết chính thức về kỳ vọng coding, system design và Leadership Principles để hiệu chuẩn gói Brief cho buổi thử.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Trang chính thức của Google giải thích phỏng vấn cấu trúc, phiếu chấm độc lập, hội đồng tuyển dụng và ghép đội.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Gợi ý phỏng vấn chính thức của Microsoft về giao tiếp khi giải bài, hỏi làm rõ và tư duy phát triển.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Preparation</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Chương sách chính thức miễn phí về văn hoá phân tích không đổ lỗi — đúng tâm thế cần dùng khi mổ băng một buổi thử chưa đạt.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Cẩm nang mở về luyện coding, system design, behavioral rubric và tổ chức đổi vai phỏng vấn thử.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bài postmortem thật nổi tiếng chứng minh phương án dự phòng chưa diễn tập sẽ hỏng khi vào trận thật — lý do phải chạy đủ 5 buổi thử.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — From scores to a 90-day plan and the first real applications|||12.3 — Từ bảng điểm tới kế hoạch 90 ngày và những đơn ứng tuyển thật đầu tiên",
      slug: "pvbt-12-3-ke-hoach",
      type: "LESSON",
      isFreePreview: true,
      description: "Chuyển bảng điểm năm vòng từ Bài 12.2 thành kế hoạch 90 ngày sửa điểm yếu nhất trước, lịch nộp đơn thật chia đợt theo ba bậc và quy trình theo dõi phễu tuyển dụng kèm postmortem không đổ lỗi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Capstone Finale — 90-Day Plan &amp; First Real Applications</span>
<h2>Turn your five-loop scorecard into a bottleneck-first 90-day plan and disciplined real applications</h2>
<p class="lead">You now hold an audited four-piece application kit from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1</a> and a calibrated Five-Loop Readiness Packet from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a>. This final capstone lesson turns those numbers into action: fixing your weakest bottleneck first with floor-constrained math, launching your first real applications in disciplined waves across Tiers 1, 2, and 3, and running an engineering-grade funnel tracker with 24-hour blameless retrospectives so every real interview makes the next one stronger.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-3-lab-bang-ung-tuyen">IT Interview Prep 0.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-2-sau-phong-van">9.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1</a>, and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Level Up Yourself 9.1</a> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">9.2</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">9.3</a>): how to set up a basic job-tracking spreadsheet, send a junior thank-you note, follow SM-2 spaced repetition for DSA, and hold general 90-day habit check-ins. In this course, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a> also covered Step-3 referral packets and official cooldown checks. This finale does <strong>not</strong> repeat those foundations; instead, it focuses strictly on the <strong>90-day transition engine</strong> — converting your five-loop mock floor into a bottleneck-first study allocation, scheduling phased real applications around university exams and OJT sprints, and diagnosing real hiring-funnel leaks like a production incident.</p></div>

<h3>1. Why a 90-day plan starts from your weakest floor — not your favorite skill</h3>
<p>Think of repairing a wooden barrel built from five vertical staves: Coding, System Design, Track Specialist (SRE or ML/AI), Behavioral, and Spoken English. How much water can the barrel hold? Not the average height of the five staves, and certainly not the height of the tallest stave — <strong>the barrel only holds water up to the shortest stave</strong>. If you spend another month polishing a Coding stave that is already at <code>3.20 / 4.00</code> while leaving your English stave at <code>2.20 / 4.00</code>, water keeps pouring straight out of the exact same gap.</p>

<p>That is why the handoff from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a> matters so much. Take Minh's sample Sprint 1<code> Diagnostic (Track: SRE)</code> scorecard from the previous lesson: <code>L1_CODING = 3.20</code>, <code>L2_DESIGN = 2.65</code>, <code>L3_TRACK = 3.00</code>, <code>L4_BEHAVIORAL = 2.70</code>, and <code>L5_ENGLISH = 2.20</code>. The calibrated composite is <code>2.800</code> and the floor is <code>2.20</code>, producing three clear verdicts: <strong>Tier 1 (Outsourcing OJT / Intern) = GO_APPLY</strong>, <strong>Tier 2 (VN Product / Shopee / Grab) = CONDITIONAL_PATCH_2W</strong>, and <strong>Tier 3 (Big Tech Global) = HOLD_REBUILD_90D</strong>. Notice what the scorecard tells you immediately: you do <em>not</em> wait 90 days in a cave before submitting your very first real application, nor do you burn your dream Tier 3 portals on Day 1. You split the next 90 days into three 30-day phases that pair <strong>surgical bottleneck repair</strong> with <strong>gated real-world waves</strong>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Phase 1 · Days 1–30</span><span class="lz-v"><strong>Bottleneck Surgery + Wave 1 (Tier 1):</strong> Put 75% of study hours into your #1 and #2 lowest calibrated loops (<code>L5_ENGLISH</code> and <code>L2_DESIGN</code>), keep the other three loops on a maintenance floor, and submit your first real Tier 1 applications (Outsourcing OJT / local baseline). End with a Day-30 mini re-mock on the two patched loops.</span></div>
<div class="lz-layer"><span class="lz-k">Phase 2 · Days 31–60</span><span class="lz-v"><strong>Re-allocate to New Bottlenecks + Wave 2 (Tier 2):</strong> Once Day-30 calibrated scores clear the Tier 2 bar (composite &gt;= <code>3.00</code>, floor &gt;= <code>2.50</code>), shift study weight to the new lowest pair (for example, <code>L4_BEHAVIORAL</code> and <code>L2_DESIGN</code>) and launch Wave 2 (VN Product, Shopee, Grab) while respecting exam blackout weeks. End with a Day-60 full calibration check.</span></div>
<div class="lz-layer"><span class="lz-k">Phase 3 · Days 61–90</span><span class="lz-v"><strong>Pipeline Diagnostics + Wave 3 or Next-Cycle Handoff:</strong> Audit your real conversion funnel (CV → OA → Loop). If Day-60 calibrated scores clear Tier 3 (composite &gt;= <code>3.30</code>, floor &gt;= <code>3.00</code>), launch selective Wave 3 applications via warm referrals; if not, lock in your best Tier 1/2 offer, build production evidence during OJT, and hand off cleanly to your next 90-day cycle.</span></div>
</div>

<div class="note-ct"><strong>Connecting a near goal (a DevOps internship) with a far goal (AI Engineer), using Minh as the example:</strong> In this first 90-day cycle, Minh runs the SRE/Backend track anchored on sample production proof from <code>notes.example</code> (Cloudflare → Nginx → Docker Compose on a 6 GB VPS, off-VPS image builds, smoke tests, and sample deploy/disk/502 incidents) and <code>TaskHub</code> (AI agent lease + heartbeat + 60-second <code>Blocked</code> scanner), while finishing <code>LabFlow</code>. Once the Tier 1 OJT seat is secured, your <em>next</em> 90-day blocks layer in the upcoming AI Engineer sequence — <a href="/courses/python">Python for Backend &amp; AI</a>, <a href="/courses/math-for-ml">Math for Machine Learning</a>, <a href="/courses/statistics-data-science">Statistics &amp; Data Science</a>, <a href="/courses/machine-learning">Machine Learning Fundamentals</a>, <a href="/courses/deep-learning">Deep Learning</a>, <a href="/courses/fastapi">FastAPI</a>, and <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a> (all currently in preparation) — building directly on top of the completed <a href="/courses/llm-apps">Building AI Apps with LLMs</a> course and your real multi-provider LLM gateway.</div>

<h3>2. Fix the weakest bottleneck first: the math behind the 46/29/25 rule</h3>
<p>Most candidates make an emotional study choice rather than a mathematical one: they practice the round that gives them the fastest dopamine hit. Solving another medium graph problem on <code>/codelab</code> feels productive because you see green tests in 20 minutes; recording yourself explaining a <code>notes.example</code> outage in English feels uncomfortable because you hear every pause and mispronunciation. Yet the math of diminishing returns and floor-gated committees shows why comfort-zone studying quietly ruins 90-day plans.</p>

<p><strong>Intuition first:</strong> Imagine you have a realistic budget of <code>12 focused hours per week</code> around classes or OJT work — that is <code>48 hours per 30-day phase</code> (4 weeks), or <code>144 focused hours</code> across 90 days. Moving a skill from <code>2.20</code> to <code>2.98</code> removes obvious, easy-to-fix habits (15-second silences, speaking at 165 WPM under stress, forgetting clarifying phrases). Moving a skill that is already at <code>3.20</code> up to <code>3.56</code> takes far more effort per tenth of a point because only hard edge cases remain. Meanwhile, if any loop receives fewer than <code>4 hours/month</code>, rust sets in (a small decay of <code>-0.05</code>).</p>

<p><strong>Formula in plain HTML notation</strong> (a <em>synthetic teaching model</em> to build intuition, NOT an official hiring formula of any company): for loop <code>k</code> with current calibrated score <code>s<sub>k</sub></code> and phase hours <code>h<sub>k</sub></code> (where <code>Σ h<sub>k</sub> = 48</code> hours per 30-day phase), let headroom to a perfect score be <code>(4.0 − s<sub>k</sub>)</code>, efficiency constant <code>α = 0.65</code>, and diminishing-returns time scale <code>τ = 20</code> hours:</p>
<p><code>Δs<sub>k</sub>(h<sub>k</sub>) = α × (4.0 − s<sub>k</sub>) × (1 − e<sup>−h<sub>k</sub> / τ</sup>) − d<sub>k</sub></code>, where rust decay <code>d<sub>k</sub> = 0.05</code> if <code>h<sub>k</sub> &lt; 4</code>, else <code>0</code>.</p>

<p><strong>Hand calculation on Phase 1 (Days 1–30) before running code:</strong></p>
<ul>
<li><strong>Fixing weakest loop <code>L5_ENGLISH</code> (<code>s = 2.20</code>) with <code>h = 22</code> hours:</strong> headroom = <code>4.0 − 2.20 = 1.80</code>. Next, <code>e<sup>−22/20</sup> = e<sup>−1.1</sup> ≈ 0.33287</code>, so <code>1 − 0.33287 = 0.66713</code>. Gain = <code>0.65 × 1.80 × 0.66713 = 1.17 × 0.66713 ≈ +0.7805</code>. New Day-30 score = <code>2.20 + 0.7805 = 2.9805</code>. In one single month, your floor jumps almost +0.80 points!</li>
<li><strong>Grinding strong loop <code>L1_CODING</code> (<code>s = 3.20</code>) with <code>h = 24</code> hours (Comfort-Zone strategy):</strong> headroom = <code>4.0 − 3.20 = 0.80</code>. Next, <code>e<sup>−24/20</sup> = e<sup>−1.2</sup> ≈ 0.30119</code>, so <code>1 − 0.30119 = 0.69881</code>. Gain = <code>0.65 × 0.80 × 0.69881 = 0.52 × 0.69881 ≈ +0.3634</code>. New Day-30 score = <code>3.20 + 0.3634 = 3.5634</code> — less than half the gain, even though you spent <em>more</em> hours, while <code>L5_ENGLISH</code> barely crawls to <code>2.26</code>!</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Maintenance Floor</span><span class="lz-t">4h/month per loop</span><span class="lz-d">Reserve <code>1h/week</code> (<code>4h/month</code>) for each of the 5 loops (20h total) so strong skills never rust — leaving the 3 non-bottleneck loops at <code>12h = 25%</code> of your month.</span></div>
<div class="lz-step"><span class="lz-k">2 · #1 Bottleneck</span><span class="lz-t">+18h surge (22h total)</span><span class="lz-d">Pour <code>~46%</code> of your month into the single lowest calibrated loop until it clears the next tier floor.</span></div>
<div class="lz-step"><span class="lz-k">3 · #2 Bottleneck</span><span class="lz-t">+10h surge (14h total)</span><span class="lz-d">Pour <code>~29%</code> of your month into the second-lowest loop so it does not become the next hidden leak.</span></div>
<div class="lz-step"><span class="lz-k">4 · Day-30 Re-sort</span><span class="lz-t">Mini re-mock &amp; rotate</span><span class="lz-d">Re-score the two patched loops on Day 30, sort all five scores again, and rotate the surge to the new bottom two.</span></div>
</div>

<p>Now verify our hand calculation in Python/NumPy with <code>chay/pvbt-12-3-ke-hoach/01-bottleneck-90d-allocator.py</code>, which simulates all 90 days across three strategies (A: Comfort-Zone Grind, B: Equal Split, C: Bottleneck-First) and runs a 20,000-trial Monte Carlo simulation (<code>seed=42</code>, realistic exam-day variance <code>sigma=0.22</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-12-3-ke-hoach/01-bottleneck-90d-allocator.py (core excerpt)</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-12-3-ke-hoach/01-bottleneck-90d-allocator.py</span>
import numpy as np

WEIGHTS = np.array([0.25, 0.20, 0.20, 0.20, 0.15], dtype=float)
START_SCORES = np.array([3.20, 2.65, 3.00, 2.70, 2.20], dtype=float)
ALPHA, TAU, PHASE_BUDGET = 0.65, 20.0, 48.0  <span class="tok-comment"># 12h/week x 4 weeks per 30-day phase</span>

def step_phase(scores, hours):
    gains = ALPHA * (4.0 - scores) * (1.0 - np.exp(-hours / TAU))
    decay = np.where(hours &lt; 4.0, 0.05, 0.0)
    return np.clip(scores + gains - decay, 1.0, 4.0)

def allocate_bottleneck_first(scores):
    hours = np.full(5, 4.0, dtype=float)  <span class="tok-comment"># 4h/month maintenance floor for all 5 loops</span>
    order = np.argsort(scores)            <span class="tok-comment"># sort from lowest calibrated score to highest</span>
    hours[order[0]] += 18.0               <span class="tok-comment"># #1 weakest -&gt; 22h (45.8%)</span>
    hours[order[1]] += 10.0               <span class="tok-comment"># #2 weakest -&gt; 14h (29.2%)</span>
    return hours</code></pre>

<div class="out">=== 90-DAY BOTTLENECK-FIRST ALLOCATOR (TEACHING MODEL, SEED=42) ===
Start (Lesson 12.2 Sprint 1): scores=[3.2  2.65 3.   2.7  2.2 ] | weighted=2.800 | floor=2.20
Phase 1 Bottleneck-First Allocation (Days 1-30, 48h/mo = 12h/wk):
  L5_ENGLISH    (score=2.20, #1 bottleneck): 22.0h/mo (5.5h/wk)
  L2_DESIGN     (score=2.65, #2 bottleneck): 14.0h/mo (3.5h/wk)
  L4_BEHAVIORAL (score=2.70, maintenance  ):  4.0h/mo (1.0h/wk)
  L3_TRACK      (score=3.00, maintenance  ):  4.0h/mo (1.0h/wk)
  L1_CODING     (score=3.20, maintenance  ):  4.0h/mo (1.0h/wk)
Hand-check Phase 1: L5_ENGLISH (2.20, 22h) -&gt; +0.7805 = 2.9805 | L1_CODING (3.20, 24h) -&gt; +0.3634 = 3.5634

Strategy: comfort_zone
  Day  0: [3.2  2.65 3.   2.7  2.2 ] | weighted=2.800 | floor=2.20
  Day 30: [3.5634 2.9953 3.2143 2.8532 2.2613] | weighted=3.043 | floor=2.26
  Day 60: [3.7617 3.2522 3.3827 2.9883 2.3189] | weighted=3.213 | floor=2.32
  Day 90: [3.8699 3.4435 3.515  3.1075 2.3729] | weighted=3.337 | floor=2.37
  Day 90 Verdict: Tier2=HOLD | Tier3=HOLD
  Monte Carlo (N=20,000, sigma=0.22): P(Tier2)=28.00% | P(Tier3)= 0.16%

Strategy: equal_split
  Day  0: [3.2  2.65 3.   2.7  2.2 ] | weighted=2.800 | floor=2.20
  Day 30: [3.3982 2.9845 3.2478 3.0221 2.646 ] | weighted=3.097 | floor=2.65
  Day 60: [3.5473 3.2361 3.4342 3.2644 2.9815] | weighted=3.321 | floor=2.98
  Day 90: [3.6595 3.4254 3.5744 3.4467 3.2339] | weighted=3.489 | floor=3.23
  Day 90 Verdict: Tier2=GO_APPLY | Tier3=GO_APPLY
  Monte Carlo (N=20,000, sigma=0.22): P(Tier2)=99.94% | P(Tier3)=79.74%

Strategy: bottleneck_first
  Day  0: [3.2  2.65 3.   2.7  2.2 ] | weighted=2.800 | floor=2.20
  Day 30: [3.2943 3.0917 3.1178 2.8532 2.9805] | weighted=3.083 | floor=2.85
  Day 60: [3.3774 3.1988 3.2218 3.3505 3.3141] | weighted=3.296 | floor=3.20
  Day 90: [3.4508 3.5462 3.4764 3.427  3.3949] | weighted=3.462 | floor=3.39
  Day 90 Verdict: Tier2=GO_APPLY | Tier3=GO_APPLY
  Monte Carlo (N=20,000, sigma=0.22): P(Tier2)=100.00% | P(Tier3)=86.88%

ASCII Comparison — P(Clear Tier 3 Big Tech Bar at Day 90, N=20,000):
  A. Comfort-Zone   | ---------------------------- |  0.16%
  B. Equal Split    | ######################------ | 79.74%
  C. Bottleneck-1st | ########################---- | 86.88%

Unit tests: OK 9/9 assertions passed | Elapsed: 18.90 ms</div>

<p><em>(Measured on the authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — timing on your machine will differ; all learning-curve constants are synthetic teaching parameters, not official company pass rates.)</em></p>

<p>Read two striking facts out of that real output:</p>
<ol>
<li><strong>Comfort-Zone Grind looks impressive on average and still fails completely.</strong> By Day 90, Strategy A reaches a stunning <code>3.87</code> in Coding and a composite of <code>3.337</code> (above the <code>3.30</code> Tier 3 weighted threshold!), yet its floor sits at <code>2.37</code> (English). In 20,000 simulated exam days, Strategy A clears Tier 3 only <strong>0.16%</strong> of the time and even fails Tier 2 more than 70% of the time!</li>
<li><strong>Bottleneck-First beats Equal Split even with a slightly lower weighted mean.</strong> Look closely at Day 90: Equal Split has a slightly higher composite (<code>3.489</code> vs <code>3.462</code>), yet Bottleneck-First beats it by <strong>+7.14 percentage points</strong> on Tier 3 pass probability (<code>86.88%</code> vs <code>79.74%</code>) and reaches Tier 2 readiness cleanly at Day 30 with a <code>2.85</code> floor (vs <code>2.65</code>). Why? Because committees gate on the <strong>minimum floor</strong>, and raising your lowest stave from <code>3.23</code> to <code>3.39</code> shields you against a bad day on any single round.</li>
</ol>

<p>If you want to plot your own 90-day trajectory on your personal computer with <code>matplotlib</code>, here is the equivalent plotting snippet <em>(this snippet is not executed in this lesson — the authoring machine does not have <code>matplotlib</code> installed; on your machine, install it via <code>uv add matplotlib</code> or <code>pip install matplotlib</code> and run it with the history arrays from <code>01-bottleneck-90d-allocator.py</code>)</em>:</p>

<pre><code class="language-python"><span class="tok-comment"># Optional local chart on your own machine (not executed in lesson; requires matplotlib)</span>
import matplotlib.pyplot as plt

days = [0, 30, 60, 90]
floors_comfort = [2.20, 2.26, 2.32, 2.37]
floors_equal = [2.20, 2.65, 2.98, 3.23]
floors_bottleneck = [2.20, 2.85, 3.20, 3.39]

plt.figure(figsize=(7, 4))
plt.plot(days, floors_comfort, marker="o", label="A. Comfort-Zone")
plt.plot(days, floors_equal, marker="s", label="B. Equal Split")
plt.plot(days, floors_bottleneck, marker="^", label="C. Bottleneck-First")
plt.axhline(2.50, linestyle="--", color="gray", label="Tier 2 Floor (2.50)")
plt.axhline(3.00, linestyle=":", color="black", label="Tier 3 Floor (3.00)")
plt.xlabel("Day"); plt.ylabel("Calibrated Floor Score"); plt.legend(); plt.tight_layout()
plt.savefig("90d-floor-trajectory.png", dpi=150)</code></pre>

<p>How do those <code>22h / 14h / 4h</code> monthly blocks turn into concrete weekly actions? Match each failure tag from Lesson 12.2 directly to a repeatable drill:</p>

<table>
<thead>
<tr>
<th>Bottleneck loop</th>
<th>Failure tags from Lesson 12.2</th>
<th>Concrete weekly drill (when #1 or #2 bottleneck)</th>
<th>Maintenance drill (<code>1h/week</code>)</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>L5 · English Live Tech</strong></td>
<td><code>silence_over_15s_when_clarifying</code>, <code>fast_165wpm_under_stress</code></td>
<td>Daily 20-min recorded walkthrough of <code>notes.example</code> / <code>TaskHub</code> + clarifying scripts from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">8.2</a> &amp; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">8.3</a>; play back at 1x, count pauses &gt; 5s, slow target to 120–140 WPM.</td>
<td>One 15-min recorded architecture update + one 45-min English peer chat.</td>
</tr>
<tr>
<td><strong>L2 · System Design</strong></td>
<td><code>hld_finished_late_28m</code>, <code>no_retry_amplification_math</code></td>
<td>Two timed 45-min whiteboard drills/week using <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2</a> clock (HLD locked by min 22) + back-of-the-envelope scripts for QPS, storage, and retry amplification.</td>
<td>Redraw one past design from memory in 20 min + check numbers.</td>
</tr>
<tr>
<td><strong>L4 · Behavioral / LP</strong></td>
<td><code>used_we_instead_of_I</code>, <code>shallow_at_layer4_scale</code></td>
<td>Rewrite 3 cue cards/week from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Lesson 7.4</a> using strict <code>"I"</code> ownership + your own dates/receipts; run 5-layer hostile probing with a peer.</td>
<td>Rehearse 2 stories aloud in English (2 min each) + 1 follow-up drill.</td>
</tr>
<tr>
<td><strong>L3 · Track (SRE or ML)</strong></td>
<td><code>checked_nginx_after_restarting_container</code></td>
<td>Two live fault-injection or log-triage drills/week (preserve logs before restart!) + one blameless postmortem (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>). For ML track later: one NumPy implementation + one LLM cost/eval case.</td>
<td>One 45-min SRE incident walkthrough or ML trade-off review.</td>
</tr>
<tr>
<td><strong>L1 · Timed Coding</strong></td>
<td><code>q2_ran_over_22m</code>, <code>missed_empty_input_dry_run</code></td>
<td>Three timed 45-min two-problem sets/week on <code>/codelab</code> (Node.js + Python) following <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a> error log; mandatory 4-case manual dry-run before running tests.</td>
<td>Two timed 25-min Medium problems on <code>/codelab</code> to keep speed sharp.</td>
</tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Studying in your comfort zone while burning Tier 3 portals "just to practice."</strong> Two silent killers often strike together in Week 1: you keep grinding your strongest round (Coding) because it feels good, and at the same time you submit cold applications to Google or Amazon "to see what the real test feels like." Real big-tech portals are <em>not</em> mock sandboxes. Just as running dev tests with live production Cloudflare R2 keys on <code>notes.example</code> on <strong>May 2, 2026</strong> polluted the production bucket with 64 test files and fired real emails to fake addresses, submitting unprepared applications triggers real interview records and official re-application waiting periods. Keep mocks inside your sandbox (Lesson 12.2); only send real applications to a tier once your calibrated score clears that tier's gate.</p></div>

<h3>3. The phased application calendar: Waves 1, 2, and 3 without burnout</h3>
<p>Think of deploying a new backend release using canary waves instead of switching 100% of users at midnight. If you push 15 job applications in a single Sunday night, three bad things happen at once: you have zero time to tailor each CV to its job description (Lesson 12.1), four Online Assessments (OAs) land in the exact same week as your midterm or OJT release sprint, and if your CV has a quiet defect, you burn 15 companies before noticing the leak.</p>

<p>Real engineering failure illustrates this exact concurrency trap. On <strong>January 23 and January 26, 2026</strong>, on <code>notes.example</code>, two automatic push-to-<code>main</code> deploy workflows raced against each other, leaving the feed returning HTTP 500 from schema drift and killing the backend container with <code>Exited (137)</code> and orphan containers. The fix was not "push harder" — it was replacing chaotic parallel triggers with one sequential, gated deploy pipeline. Your 90-day application calendar works the exact same way: <strong>maximum 2 applications per week, zero submissions during exam or OJT blackout weeks, referral outreach at least 7 days before portal submission, and strict readiness gates between waves.</strong></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Wave 1 (Weeks 2–4 · Tier 1 Baseline)</div><div class="lz-nsub">Submit 2–3 targeted Tier 1 applications (Outsourcing OJT / solid local VN teams where Sprint 1 already reads <code>GO_APPLY</code>). Goal: get real recruiter and technical interview reps while your Phase-1 bottleneck surgery lifts English and Design.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Day-30 Gate &amp; Blackout Protection (Weeks 4–5)</div><div class="lz-nsub">Run a 2-loop calibrated re-mock on your #1 and #2 bottlenecks (Day 30). Block off university exam / capstone milestone weeks (e.g., Week 5) as <strong>zero-application blackout weeks</strong> so OAs never collide with finals.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Wave 2 (Weeks 6–8 · Tier 2 Regional &amp; Product)</div><div class="lz-nsub">Only open Wave 2 if Day-30 calibrated scores clear Tier 2 (composite &gt;= <code>3.00</code>, floor &gt;= <code>2.50</code>). Send warm referral requests 1–2 weeks ahead (Week 4–6), then submit 2–3 tailored applications (VN Product, Shopee, Grab) via official portals.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Day-60 Gate &amp; Cooldown Check (Week 9)</div><div class="lz-nsub">Audit your real Wave 1–2 funnel data plus a Day-60 calibrated check. For any company where you interviewed previously, verify official re-application eligibility directly on the company's careers portal or via recruiter email — never guess from forum rumors.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Wave 3 (Weeks 10–12 · Selective Tier 3 or Next-Ladder Deferral)</div><div class="lz-nsub">If Day-60 scores clear Tier 3 (composite &gt;= <code>3.30</code>, floor &gt;= <code>3.00</code>), submit 1–2 high-conviction big-tech applications (e.g., AWS, Microsoft, Google intern/new-grad windows) with warm referrals. If not ready yet, <strong>defer Wave 3 cleanly</strong> — accept your strongest Tier 1/2 offer, build production track record (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a>–<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">10.2</a>), and enter Wave 3 on the next 90-day cycle.</div></div></div>
</div>

<p>Let us run our second real verification script, <code>chay/pvbt-12-3-ke-hoach/02-phased-application-scheduler.mjs</code>, which enforces seven hard calendar guardrails (official channel only, blackout protection, weekly cap &lt;= 2, max 2 Job IDs per company per wave, readiness gate check at submission week, referral-before-portal ordering, and verified cooldown):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-3-ke-hoach/02-phased-application-scheduler.mjs (core guardrail excerpt)</span>
<span class="tok-comment">// Run: node chay/pvbt-12-3-ke-hoach/02-phased-application-scheduler.mjs</span>
const TIER_GATES = {
  1: { minWeighted: 2.6, minFloor: 2.0 },
  2: { minWeighted: 3.0, minFloor: 2.5 },
  3: { minWeighted: 3.3, minFloor: 3.0 }
};
const OFFICIAL_CHANNELS = new Set(['OFFICIAL_PORTAL', 'WARM_REFERRAL', 'CAMPUS_RECRUITER']);

<span class="tok-comment">// Inside auditApplicationPlan(plan) loop for each app:</span>
if (!OFFICIAL_CHANNELS.has(app.channel)) {
  blockers.push('UNOFFICIAL_CHANNEL:' + app.id + ':' + app.channel);
}
if (blackoutSet.has(app.submitWeek)) {
  blockers.push('BLACKOUT_COLLISION:' + app.id + ':week=' + app.submitWeek);
}
if (snap.weighted &lt; gate.minWeighted || snap.floor &lt; gate.minFloor) {
  blockers.push('PREMATURE_TIER_' + app.tier + ':' + app.id + ':week=' + app.submitWeek);
}
if (app.channel === 'WARM_REFERRAL' &amp;&amp; app.submitWeek - app.referralOutreachWeek &lt; 1) {
  blockers.push('REFERRAL_TOO_LATE:' + app.id);
}
if (app.priorRejection &amp;&amp; !app.cooldownVerifiedOfficial) {
  blockers.push('UNVERIFIED_COOLDOWN:' + app.id + ':' + app.company);
}</code></pre>

<div class="out">=== 90-DAY PHASED APPLICATION SCHEDULER (TEACHING MODEL) ===
--- Plan_A_SprayAndBurn -&gt; PLAN_REJECTED (apps=4, blockers=10, warnings=2) ---
  [BLOCK] PREMATURE_TIER_3:APP-01:week=1(w=2.80&lt;3.3|f=2.20&lt;3)
  [BLOCK] PREMATURE_TIER_3:APP-02:week=1(w=2.80&lt;3.3|f=2.20&lt;3)
  [BLOCK] UNOFFICIAL_CHANNEL:APP-03:PAID_BROKER
  [BLOCK] WEEKLY_OVERLOAD:week=1:count=3
  [BLOCK] SPRAY_SAME_COMPANY:BigTech_Alpha:wave1:roles=3
  [BLOCK] PREMATURE_TIER_3:APP-03:week=1(w=2.80&lt;3.3|f=2.20&lt;3)
  [BLOCK] BLACKOUT_COLLISION:APP-04:week=5
  [BLOCK] PREMATURE_TIER_2:APP-04:week=5(w=2.80&lt;3|f=2.20&lt;2.5)
  [BLOCK] REFERRAL_TOO_LATE:APP-04:outreachW5_submitW5
  [BLOCK] UNVERIFIED_COOLDOWN:APP-04:Regional_Beta
  [WARN ] TIER3_COLD_PORTAL_CONSIDER_REFERRAL:APP-01
  [WARN ] TIER3_COLD_PORTAL_CONSIDER_REFERRAL:APP-02
--- Plan_B_Minh_90D_Phased -&gt; PLAN_READY (apps=7, blockers=0, warnings=0) ---
--- Plan_C_ExamCollision -&gt; PLAN_REJECTED (apps=3, blockers=1, warnings=0) ---
  [BLOCK] BLACKOUT_COLLISION:W2-BAD:week=5

Unit tests: OK 9/9 assertions passed
Stress test: 5,000 plan audits (5000/5000 PLAN_READY) in 8.40 ms</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node.js v26.8.1, single run — timing on your machine will differ; company names and schedules in the script are synthetic teaching examples.)</em></p>

<p>Notice how the scheduler protects you from yourself: <code>Plan_A_SprayAndBurn</code> catches <strong>10 distinct blockers</strong> before you click Submit a single time — including premature Tier 3 attempts, a paid broker channel, weekly overload, spraying 3 roles at one company, colliding with Week-5 exam blackout, asking for a referral the same week you submit, and ignoring cooldown verification. Meanwhile, <code>Plan_B_Minh_90D_Phased</code> passes cleanly with <code>0 blockers</code> across 7 high-conviction applications spread over 11 weeks.</p>

<h3>4. Track your funnel and run 24-hour blameless retrospectives</h3>
<p>Think of your real job applications as HTTP traffic flowing through a four-stage service pipeline: <code>Applied → Recruiter Screen → Online Assessment (OA) → Live Loop → Offer</code>. When an API starts failing in production, an SRE never guesses randomly or restarts servers in panic; they check <em>which hop</em> is dropping requests. In the same way, when real rejections arrive, your tracker tells you <strong>which exact stage is leaking</strong> so you fix the real root cause instead of rewriting your CV when the actual leak is your live English pacing.</p>

<p>And watch out for two quiet operational traps borrowed straight from <code>notes.example</code> and <code>TaskHub</code>:</p>
<ul>
<li><strong>Pin your exact artifact version:</strong> On <strong>April 15, 2026</strong>, a deploy script on <code>notes.example</code> pushed live <code>HEAD</code> instead of the pinned commit SHA, leaking 19 undeployed commits to GitHub. In your tracker, always log the exact CV filename/version (e.g., <code>CV_Tier2_Shopee_v3.pdf</code>), Job ID, and date submitted — otherwise you will sit in a recruiter call not remembering which project bullets they are looking at.</li>
<li><strong>Use a 14-day heartbeat (just like TaskHub's agent lease):</strong> In <code>TaskHub</code>, an AI agent holds a timed <code>lease</code> and sends a <code>heartbeat</code>; a scanner running every 60 seconds marks expired leases <code>Blocked</code> so tasks never die silently. Give every <code>ACTIVE</code> application in your tracker a <strong>14-day heartbeat</strong>: if 14 days pass with no recruiter update, send one polite two-sentence check-in email (below); if still silent after 28 days, archive it cleanly and move your energy forward.</li>
<li><strong>Check overlapping load before blaming your skill:</strong> On <code>notes.example</code>'s LLM gateway, the error <code>Upstream stream ended without a terminal response event</code> was nearly blamed on a broken model — until checking revealed another benchmark was running concurrently and overloading the gateway. Before labeling yourself "bad at algorithms" after one rough OA, log context in your retrospective: did you take that OA at 11 PM after a 6-hour exam?</li>
</ul>

<table>
<thead>
<tr>
<th>Tracker column</th>
<th>What to record</th>
<th>Why it matters for diagnostics</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>App_ID &amp; Wave</code></td>
<td><code>W2-01</code>, Tier 2, Official URL</td>
<td>Separates baseline Tier 1 reps from regional/big-tech conversion rates.</td>
</tr>
<tr>
<td><code>CV_Version &amp; Channel</code></td>
<td><code>CV_T2_v3.pdf</code> · <code>WARM_REFERRAL</code></td>
<td>Lets you compare warm-referral screen rate vs cold-portal screen rate accurately.</td>
</tr>
<tr>
<td><code>Highest_Stage</code></td>
<td><code>APPLIED / SCREEN / OA / LOOP / OFFER</code></td>
<td>Pinpoints the exact funnel hop where applications drop off.</td>
</tr>
<tr>
<td><code>Last_Update_Date</code></td>
<td><code>YYYY-MM-DD</code> (14-day heartbeat)</td>
<td>Triggers polite follow-up at +14d and clean archival at +28d so nothing hangs forever.</td>
</tr>
<tr>
<td><code>Retro_24h &amp; Root_Tag</code></td>
<td><code>YES/NO</code> + 1–2 standardized tags</td>
<td>Aggregates recurring failure tags across companies (e.g., <code>english_clarify_gap</code>) without self-blame.</td>
</tr>
<tr>
<td><code>Official_Cooldown</code></td>
<td>Confirmed date or <code>UNKNOWN_ASK</code></td>
<td>Prevents violating official re-application waiting policies (Lesson 10.3).</td>
</tr>
</tbody>
</table>

<p>Let us run our third real verification script, <code>chay/pvbt-12-3-ke-hoach/03-application-funnel-retro.mjs</code>, which computes conversion rates across three realistic 90-day tracker snapshots, diagnoses the dominant funnel leak, flags missing 24-hour retrospectives, and detects stale applications past the 14-day heartbeat:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-3-ke-hoach/03-application-funnel-retro.mjs (core diagnostic excerpt)</span>
<span class="tok-comment">// Run: node chay/pvbt-12-3-ke-hoach/03-application-funnel-retro.mjs</span>
let diagnosis = 'HEALTHY_FUNNEL_ITERATE';
let action = 'Keep weekly 30-min cadence; prepare Day-90 review and next-tier ladder.';

if (counts.APPLIED &gt;= 6 &amp;&amp; rates.screenRate &lt; 25.0) {
  diagnosis = 'LEAK_STAGE_1_CV_OR_CHANNEL';
  action = 'PAUSE new cold submissions; audit CV against JD (Lesson 12.1) and switch to warm referrals.';
} else if (counts.SCREEN_PASS &gt;= 4 &amp;&amp; rates.oaPassRate &lt; 50.0) {
  diagnosis = 'LEAK_STAGE_2_TIMED_OA';
  action = 'PAUSE new waves for 14 days; run timed /codelab drills + hidden edge-case testing (Ch2/Ch3).';
} else if (counts.OA_PASS &gt;= 3 &amp;&amp; rates.loopPassRate &lt; 40.0) {
  diagnosis = 'LEAK_STAGE_3_LIVE_LOOP';
  action = 'Target top rootCauseTags with 2 calibrated mocks before opening the next wave.';
}</code></pre>

<div class="out">=== APPLICATION FUNNEL DIAGNOSTIC &amp; RETRO AUDITOR (TEACHING MODEL) ===
--- Tracker_1_CV_BlackHole ---
  Funnel    : Applied=8 -&gt; Screen=1 (12.5%) -&gt; OA=0 (0%) -&gt; Loop=0 (0%) -&gt; Offer=0
  Diagnosis : LEAK_STAGE_1_CV_OR_CHANNEL
  Action    : PAUSE new cold submissions; audit CV against JD (Lesson 12.1) and switch to warm referrals.
  Top Tags  : cold_generic_cv(x4), unaligned_jd_keywords(x2), oa_timeout_q2(x1)
  Hygiene   : missing_24h_retros=5 | stale_gt_14d=A05(22d)
--- Tracker_2_LiveLoopDrop ---
  Funnel    : Applied=6 -&gt; Screen=5 (83.3%) -&gt; OA=4 (80%) -&gt; Loop=1 (25%) -&gt; Offer=0
  Diagnosis : LEAK_STAGE_3_LIVE_LOOP
  Action    : Target top rootCauseTags with 2 calibrated mocks before opening the next wave.
  Top Tags  : english_clarify_gap(x2), design_math_late(x2), used_we_not_I(x1)
  Hygiene   : missing_24h_retros=0 | stale_gt_14d=B04(17d)
--- Tracker_3_Healthy_90D_Cycle ---
  Funnel    : Applied=6 -&gt; Screen=5 (83.3%) -&gt; OA=4 (80%) -&gt; Loop=2 (50%) -&gt; Offer=1
  Diagnosis : HEALTHY_FUNNEL_ITERATE
  Action    : Keep weekly 30-min cadence; prepare Day-90 review and next-tier ladder.
  Top Tags  : design_dlq_backoff(x1), oa_q2_time_management(x1), role_requires_2y_exp(x1)
  Hygiene   : missing_24h_retros=0 | stale_gt_14d=NONE

Unit tests: OK 8/8 assertions passed
Stress test: 5,000 pipeline audits (5000/5000 HEALTHY) in 8.25 ms</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node.js v26.8.1, single run — timing on your machine will differ; conversion thresholds <code>25% / 50% / 40%</code> are teaching heuristics for self-diagnosis, not official hiring benchmarks.)</em></p>

<p>Look at how different the remedies are for <code>Tracker_1</code> versus <code>Tracker_2</code>: someone with <code>Tracker_2</code> already has an <code>83.3%</code> screen rate and <code>80%</code> OA pass rate — rewriting their CV again would waste two weeks! Their data points directly to <code>LEAK_STAGE_3_LIVE_LOOP</code> driven by <code>english_clarify_gap(x2)</code> and <code>design_math_late(x2)</code>, PLUS one stale live loop (<code>B04</code>, 17 days silent) that needs a polite heartbeat follow-up today.</p>

<p>Whenever a real interview or rejection happens, write a <strong>24-Hour Blameless Micro-Retrospective</strong> — modeled directly on Google's SRE postmortem culture (<code>sre.google/sre-book/postmortem-culture/</code>) and GitLab's transparent <strong>January 31, 2017</strong> database outage postmortem (published February 10, 2017 on <code>about.gitlab.com</code>), which turned a severe outage into numbered, verifiable engineering actions rather than blaming the engineer who ran the command:</p>

<pre><code class="language-text">=== 24-HOUR BLAMELESS INTERVIEW MICRO-RETROSPECTIVE (TEMPLATE) ===
App_ID / Company / Stage : W2-02 | Regional Product Co. | Live System Design (45m)
Date &amp; Energy Context    : 2027-02-14 19:30 | Normal workday (no overlapping exam load)
Outcome                  : Rejected after loop (polite feedback: "architecture pacing")

1. FACTS ONLY (no "I am terrible" — just timestamps &amp; events):
   - Min 00-10: Clarified requirements cleanly in English (125 WPM, asked 3 scope Qs).
   - Min 11-29: Spent 18m on DB schema details; finished high-level diagram at min 29.
   - Min 30-42: Interviewer probed retry storm on webhook worker; gave qualitative answer
     but did not estimate peak QPS or dead-letter queue replay rate.

2. STANDARDIZED ROOT-CAUSE TAGS (max 2):
   - design_hld_past_min25
   - design_missing_retry_math

3. CONCRETE PREVENTIVE ACTION (measurable, done within 7 days):
   - [ ] Run two 45m timed drills using Lesson 4.2 clock: hard alarm at min 20 to lock HLD.
   - [ ] Add a 3-line retry-amplification formula card to pre-interview scratchpad.
   - [ ] Re-test with a calibrated peer on Sunday before submitting W2-03.

4. NEXT ACTION ON PIPELINE:
   - Sent polite thank-you + asked official re-application eligibility window.</code></pre>

<p>Pair that 24-hour micro-retro with a <strong>30-minute Sunday Pipeline Review</strong> and a clean <strong>14-day heartbeat email</strong> in English (no apologizing, no nagging — short, calm, and professional):</p>

<pre><code class="language-text">=== SUNDAY 30-MINUTE WEEKLY PIPELINE REVIEW ===
[ ] 1. Update Highest_Stage &amp; Last_Update_Date for every active row (5 min).
[ ] 2. Run 03-application-funnel-retro.mjs on your tracker JSON (3 min).
[ ] 3. Check 14-day heartbeat: send polite check-in for any row &gt; 14d silent (7 min).
[ ] 4. Verify all rejections have a 24h micro-retro + 1 concrete action (10 min).
[ ] 5. Confirm next week's 12h study split + blackout guardrails (5 min).

=== 14-DAY POLITE HEARTBEAT FOLLOW-UP EMAIL (ENGLISH) ===
Subject: Follow-up on Software Engineer Intern application — [Your Full Name] (Job ID: [ID])

Hi [Recruiter Name],

Thank you again for coordinating my [OA / technical interview] for the [Role Title]
position on [Date]. I enjoyed discussing [one concrete technical topic from the round]
and remain very interested in the team.

Could you share a brief update on the current timeline or next steps when convenient?

Best regards,
[Your Full Name]
[Link to GitHub / Portfolio]</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Spray-and-pray without funnel diagnostics, or deleting rejection emails to "protect your mood."</strong> Sending 40 identical CVs without checking your stage conversion rate is like retrying a broken database migration 40 times without reading the error log. Worse, deleting a rejection email without writing a 5-minute blameless retro throws away the single most valuable feedback signal you earned. Treat every real interview as a paid telemetry run: log the facts within 24 hours while memory is sharp, extract at most two root-cause tags, turn them into one 7-day drill, and move on with zero self-attack.</p></div>

<h3>5. What if…? Edge cases, scammer traps, and staying honest under pressure</h3>
<p>Real 90-day plans never run in a straight line. Here is how to handle the three most common surprises — plus the real-world security risks targeting active job seekers.</p>

<ul>
<li><strong>What if your Day-30 re-mock still falls short of the Tier 2 floor (<code>&lt; 2.50</code>)?</strong> Do <em>not</em> push Wave 2 applications out of impatience. Extend Phase 1 by 14 days strictly on that single stubborn bottleneck (cut its scope in half — for example, drill only the 5-minute clarification opening instead of a whole 45-minute loop), keep Wave 1 Tier 1 interviews moving so you still gain live confidence, and re-test on Day 44. Delaying Wave 2 by two weeks costs almost nothing; failing Wave 2 unprepared can trigger a multi-month company waiting period.</li>
<li><strong>What if final exams or an urgent OJT sprint eats two full weeks of your 90-day plan?</strong> Switch immediately to <strong>Maintenance Gear</strong> (borrowed from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">DSA 11.1</a> and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Level Up Yourself 9.3</a>): zero new applications, zero full mocks, and just <strong>25 minutes/day</strong> (1 quick <code>/codelab</code> review or 1 recorded 2-minute English answer) so you never break the chain. Slide your remaining wave dates forward by two weeks in <code>02-phased-application-scheduler.mjs</code> — a 104-day plan you finish beats a 90-day plan you abandon in Week 5.</li>
<li><strong>What if you receive a solid Tier 1 offer in Week 5 while still mid-loop with a Tier 2 company?</strong> Never lie about offers and never ghost either company. First, check the Tier 1 offer deadline politely and ask if you can have a few extra days to complete an ongoing process (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>). Second, inform the Tier 2 recruiter transparently and politely that you hold an active deadline so they can tell you honestly whether their timeline can fit. If Tier 2 cannot finish in time, remember the multi-year ladder (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a>): taking a real Tier 1 engineering seat today and re-entering Tier 2 in 6–12 months with production receipts is a winning move, not a failure.</li>
</ul>

<p><strong>Attacker / scammer angle — Supply-chain and fake-recruiter traps during active job hunting:</strong> When you switch your LinkedIn to "Open to work" and start applying actively, you become a prime target for two real attacks:</p>
<ol>
<li><strong>Malicious "coding test" repositories (supply-chain malware):</strong> Just as the documented <strong>Ultralytics PyPI supply-chain attack in December 2024</strong> (official analysis published December 11, 2024 on <code>blog.pypi.org</code>, affecting versions <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> via compromised CI workflow + PyPI token) showed how an innocent package install can execute attacker code on developer machines, scammers now pose as recruiters on LinkedIn or Telegram and send a ZIP file or private repo asking you to run <code>npm install</code> or <code>python setup.py</code> for a "quick take-home test." Hidden <code>postinstall</code> scripts steal browser cookies, SSH keys, and <code>.env</code> secrets. <strong>How to defend:</strong> verify that the recruiter emails from an official corporate domain matching the company's careers portal, read <code>package.json</code> (especially <code>preinstall</code>/<code>postinstall</code>) before running anything, and execute unfamiliar take-home repos only inside a disposable Docker container or clean VM with <em>zero</em> access to your <code>~/.ssh</code>, R2/API keys, or browser profile.</li>
<li><strong>"Guaranteed referral", "leaked OA question packs", and hidden AI cheating tools:</strong> Never pay brokers for referrals (official portals flag suspicious referral patterns and can ban accounts) and never use stealth AI overlays during live OAs or interviews — proctored platforms and live interviewers detect unnatural gaze/latency/copy patterns, and getting flagged for dishonesty destroys your eligibility far worse than a normal rejection ever could. Use AI honestly <em>while practicing</em> (as a mock interviewer or post-session rubric checker), never during a live assessment.</li>
</ol>

<h3>6. How companies actually track and revisit your application</h3>
<p>Understanding what happens inside a company's Applicant Tracking System (ATS) and recruiting workflow explains why patience, clean records, and honest retrospectives pay off over a 2–5 year career:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Unified Candidate Profile</span><span class="lz-t">ATS merges your history</span><span class="lz-d">Most mid-to-large tech companies link every Job ID you apply to under one candidate profile — spraying 10 unrelated roles looks unfocused to the recruiter who opens your file.</span></div>
<div class="lz-step"><span class="lz-k">2 · Signal-Based Notes</span><span class="lz-t">Written rubrics persist</span><span class="lz-d">Interviewers submit independent written feedback mapped to competencies (coding, design, leadership/culture) immediately after each round; debriefs synthesize those signals rather than relying on one person's gut feeling.</span></div>
<div class="lz-step"><span class="lz-k">3 · Cooldown &amp; Re-entry</span><span class="lz-t">Not a permanent ban</span><span class="lz-d">A respectful rejection with strong areas and one clear gap is often noted as "re-engage after building X" — check the official careers page or ask the recruiter when you may re-apply.</span></div>
<div class="lz-step"><span class="lz-k">4 · Growth Evidence</span><span class="lz-t">Delta beats perfection</span><span class="lz-d">When you return 6–12 months later with concrete new production receipts (like shipping real features in OJT or raising your weakest loop), recruiters see measurable growth rather than a repeat attempt.</span></div>
</div>

<p>On the official hiring pages of Amazon (<code>amazon.jobs/content/en/how-we-hire</code>), Google (<code>google.com/about/careers/applications/how-we-hire/</code>), Microsoft (<code>careers.microsoft.com/v2/global/en/hiring-tips</code>), Shopee (<code>careers.shopee.sg</code>), and Grab (<code>grab.careers</code>), one theme repeats consistently: hiring is a structured, repeatable process, and many engineers who eventually receive offers did not pass on their very first attempt. Your job over the next 90 days is not to be flawless on Day 1 — it is to run a disciplined loop where every mock and every real application measurably lifts your floor.</p>

<h3>7. What interviewers will ask (and how your 90-day discipline shows up live)</h3>
<p>Interviewers rarely ask "show me your 90-day spreadsheet," but they routinely probe how you identify weaknesses, learn from setbacks, and plan growth under real constraints. Here are four questions scaled by seniority:</p>

<ol>
<li><strong>Intern / OJT level — "You have many skills to learn right now (Node.js, DevOps, AI). How do you decide what to improve first instead of getting overwhelmed?"</strong><br>
<em>Sample answer:</em> "I use evidence from mock tests and real production breaks rather than guessing. For example, after running five scored mock rounds on my own projects, my coding was solid, but spoken English clarification and system-design pacing were my lowest scores. So I put roughly 75% of my weekly study budget into fixing those two bottlenecks for 30 days while keeping coding on a 1-hour maintenance floor, then re-tested before applying to harder roles."<br>
<em>"Why" follow-up probe:</em> "Why not spend equal time on all five areas?" → Explain the wooden-barrel / floor-constraint intuition: a committee does not average away a weak floor, and diminishing returns mean hours spent on your lowest score produce the largest gain.<br>
<em>Common mistake:</em> Saying "I study everything 4 hours a day whenever I'm free" — sounds uncalibrated and unsustainable around school or OJT deadlines.</li>

<li><strong>New Grad / Fresher level — "Tell me about a time you failed an assessment, deploy, or milestone, and how you changed your process afterward."</strong><br>
<em>Sample answer:</em> "On March 10, 2026, my backend Docker build for <code>notes.example</code> built and pushed green, yet the live API returned 502 for roughly seven minutes because an Alpine/musl base image clashed with the glibc Prisma engine. Instead of just patching that one Dockerfile, I wrote a blameless retrospective and added a mandatory pre-push verification check plus a post-deploy smoke test. I apply the same 24-hour blameless retro habit to every mock or interview round that goes poorly."<br>
<em>"Why" follow-up probe:</em> "How do you know your fix actually prevented the problem from recurring?" → Point to a verifiable gate (automated smoke-test blocking 404/crash before declaring success, or re-testing the exact failure tag in a timed mock within 7 days).<br>
<em>Common mistake:</em> Either blaming external luck ("the interviewer was unfair") or purely emotional self-blame ("I panicked and I'm bad at design") with zero concrete process change.</li>

<li><strong>1–2 Years Experience — "You interviewed with a product or regional company earlier and did not get an offer. What changed between that attempt and today?"</strong><br>
<em>Sample answer:</em> "From my post-interview notes, I passed the online coding screen but lost momentum during live design because I spent nearly 30 minutes on schema details and never quantified retry load. Over the next 90 days, I ran timed 45-minute drills locking the high-level diagram by minute 22, practiced back-of-the-envelope capacity estimates, and applied that same discipline at work by instrumenting real bottlenecks before optimizing. On my Day-60 calibrated re-mock, my design score moved from conditional to clear pass."<br>
<em>"Why" follow-up probe:</em> "How did you verify you weren't just fooling yourself during practice?" → Explain external calibration (using a scripted senior/peer rubric rather than solo self-grading alone).<br>
<em>Common mistake:</em> Claiming "I practiced more LeetCode" when the actual failure was in system design, communication, or behavioral depth.</li>

<li><strong>3+ Years Experience — "How do you diagnose why a recruiting pipeline — or an engineering onboarding/delivery funnel — is stalling, and decide what to pause vs fix?"</strong><br>
<em>Sample answer:</em> "I measure stage-by-stage conversion rather than only looking at the final outcome. If stage-1 screening drops sharply, pushing more volume wastes everyone's time — you pause input volume and fix targeting or artifact quality first. If stage 1 and stage 2 are healthy but late-stage execution drops, you cluster the root-cause tags from post-session notes and fix the top one or two systemic bottlenecks before scaling volume again."<br>
<em>"Why" follow-up probe:</em> "What guardrails stop your metrics from creating perverse incentives?" → Mention quality/integrity vetoes (never gaming volume, verifying cooldowns/policies, and checking overlapping workload before misdiagnosing a root cause).<br>
<em>Common mistake:</em> Optimizing top-of-funnel volume (sending more cold applications or rushing more PRs) while ignoring a massive downstream conversion leak.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all three verification scripts from this lesson on your machine and confirm every assertion passes:
<code>.venv/bin/python chay/pvbt-12-3-ke-hoach/01-bottleneck-90d-allocator.py</code>,
<code>node chay/pvbt-12-3-ke-hoach/02-phased-application-scheduler.mjs</code>, and
<code>node chay/pvbt-12-3-ke-hoach/03-application-funnel-retro.mjs</code>.</li>
<li>Copy your actual five calibrated scores from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a> into <code>START_SCORES</code> inside a local copy of <code>01-bottleneck-90d-allocator.py</code> and run it. For custom scores, the script automatically skips Minh's default-baseline assertions and prints your exact Phase-1 (Days 1–30) monthly and weekly hour split (<code>allocate_bottleneck_first(START_SCORES)</code>) for your #1 and #2 weakest loops.</li>
<li>Edit <code>PLAN_B_PHASED_90D</code> inside a local copy of <code>02-phased-application-scheduler.mjs</code> with your real exam / OJT <code>blackoutWeeks</code> and your first 5–7 real target applications across Wave 1 (Tier 1) and Wave 2 (Tier 2). The script prints every <code>[BLOCK]</code> and <code>[WARN ]</code> line before running assertions, so adjust dates and channels until <code>auditApplicationPlan()</code> returns <code>PLAN_READY (blockers=0)</code> and all assertions pass.</li>
<li>Create your live tracker table (spreadsheet or JSON file fed into <code>03-application-funnel-retro.mjs</code>), put a recurring <strong>30-minute Sunday Pipeline Review</strong> on your calendar, and schedule your very first Wave-1 real application for this week!</li>
</ol>
<p><strong>Done when:</strong> All three scripts print <code>OK 9/9</code>, <code>OK 9/9</code>, and <code>OK 8/8</code>; your personalized 90-day schedule returns <code>PLAN_READY</code> with <code>0 blockers</code>; your Phase-1 #1/#2 bottleneck drills are blocked on your calendar; and your first Wave-1 application has a concrete submission date and pinned CV version.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Floor-constrained optimization</span><span class="v">Allocating effort to raise your single lowest score first, because hiring committees reject candidates who fall below the minimum floor in any loop.</span></div>
<div class="kv"><span class="k">Comfort-zone bias</span><span class="v">The habit of practicing rounds you already score well on (such as Coding) while avoiding uncomfortable bottlenecks (such as Spoken English).</span></div>
<div class="kv"><span class="k">Maintenance floor</span><span class="v">A small weekly time reserve (e.g., 1 hour/week per strong loop) that prevents existing skills from rusting while you surge on bottlenecks.</span></div>
<div class="kv"><span class="k">Phased application waves</span><span class="v">Submitting real applications in gated tiers (Wave 1 Tier 1 → Wave 2 Tier 2 → Wave 3 Tier 3) rather than spraying all dream companies at once.</span></div>
<div class="kv"><span class="k">Blackout week</span><span class="v">A pre-blocked week (such as university finals or a major OJT milestone) where zero new applications or OAs are scheduled to protect quality.</span></div>
<div class="kv"><span class="k">Funnel leak diagnostic</span><span class="v">Measuring conversion between Applied, Screen, OA, and Live Loop so you fix the exact stage dropping applications instead of guessing.</span></div>
<div class="kv"><span class="k">14-day heartbeat</span><span class="v">A timed check-in rule on active applications: send one polite English follow-up after 14 silent days and archive cleanly after 28 days.</span></div>
<div class="kv"><span class="k">Blameless micro-retrospective</span><span class="v">A 1-page, fact-only review written within 24 hours of any real interview or rejection to extract standardized root-cause tags and one 7-day drill.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Fix the shortest stave first:</strong> In floor-gated loops, our teaching simulation showed Bottleneck-First (<code>86.88%</code> Tier 3 clearance, floor <code>3.39</code>) decisively outperforming Comfort-Zone Grind (<code>0.16%</code>, floor <code>2.37</code>) and beating Equal Split (<code>79.74%</code>, floor <code>3.23</code>) with the exact same 12 hours/week budget.</li>
<li><strong>Pair bottleneck surgery with gated real waves:</strong> Do not wait 90 days to submit your first application, and do not burn Tier 3 portals on Day 1 — start Wave 1 (Tier 1) now while repairing your #1/#2 bottlenecks for Day-30 and Day-60 gates.</li>
<li><strong>Protect quality with hard calendar guardrails:</strong> Cap at 2 applications/week, block university exam and OJT blackout weeks, request warm referrals at least 7 days before portal submission, and verify official cooldowns before re-applying.</li>
<li><strong>Debug your pipeline like a production system:</strong> Pin your exact CV version, keep a 14-day heartbeat on active applications, and diagnose whether your funnel leaks at Stage 1 (CV/channel), Stage 2 (OA), or Stage 3 (live loop) before changing strategy.</li>
<li><strong>Turn every rejection into structured telemetry:</strong> Write a 24-hour blameless micro-retrospective (facts → max 2 tags → 1 measurable 7-day drill) and guard against fake-recruiter supply-chain scams by running unfamiliar code only in isolated containers.</li>
<li><strong>Congratulations on completing the Big Tech &amp; Regional Tech Interviews course!</strong> Keep your 90-day engine spinning, stay on the <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, and <a href="/roadmap/ai-engineer">AI Engineer</a> roadmaps, and come back to run your second 90-day sprint on the ML/AI track as soon as you complete your upcoming AI courses.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire (Official)</span><span class="lc-sub">Official reference for Amazon's application process, assessments, interviews, and hiring standards — always verify current policies here before scheduling Wave 3.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Official)</span><span class="lc-sub">Official walkthrough of Google's application review, structured interviews, and hiring decisions so your Wave 3 calendar follows verified steps rather than rumors.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips (Official)</span><span class="lc-sub">Official guidance on preparing for Microsoft interviews, communicating growth mindset, and following up professionally during your application cycle.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Official Portal</span><span class="lc-sub">Official regional portal to verify open Engineering/SRE roles, required skills, and application windows for your Wave 2 calendar.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Grab Careers — Official Portal</span><span class="lc-sub">Official portal for Grab regional engineering and student/new-grad roles — confirm job IDs and official channels directly here.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Official)</span><span class="lc-sub">The original blameless postmortem framework adapted in this lesson for your 24-hour post-interview micro-retrospectives.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Official Postmortem — January 31, 2017 Database Outage</span><span class="lc-sub">Real gold-standard example of separating facts from blame and turning a painful failure into concrete, trackable preventive actions.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Supply-Chain Attack Analysis (Dec 2024)</span><span class="lc-sub">Official incident report illustrating why running untrusted install scripts or fake take-home repos outside an isolated container is a real developer security risk.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Chốt dự án cuối khoá — Kế hoạch 90 ngày &amp; Đơn ứng tuyển thật đầu tiên</span>
<h2>Biến bảng điểm năm vòng thành kế hoạch 90 ngày sửa điểm yếu nhất trước và lịch nộp đơn kỷ luật</h2>
<p class="lead">Bạn đã có bộ hồ sơ bốn mảnh kiểm toán sạch từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1</a> và Hồ sơ Sẵn Sàng năm vòng có hiệu chuẩn từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a>. Bài kết khoá này biến đúng những con số đó thành hành động thực chiến: sửa điểm yếu nhất trước bằng toán tối ưu sàn điểm, khởi động những đơn ứng tuyển thật đầu tiên theo từng đợt chia bậc 1–2–3, và vận hành bảng theo dõi phễu tuyển dụng kèm postmortem không đổ lỗi trong 24 giờ để mỗi buổi phỏng vấn thật làm buổi tiếp theo mạnh hơn rõ rệt.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-0-3-lab-bang-ung-tuyen">IT Interview Prep 0.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-2-sau-phong-van">9.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Nâng cấp bản thân 9.1</a> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">9.2</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">9.3</a>): cách dựng bảng tính tìm việc cơ bản, viết email cảm ơn mức junior, ôn cách quãng SM-2 cho DSA và giữ check-in thói quen 90 ngày nói chung. Trong chính khoá này, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a> cũng đã dạy gói xin giới thiệu nội bộ Bậc 3 và kiểm thời gian chờ nộp lại theo trang chính thức. Bài kết này <strong>không</strong> giảng lại những nền tảng đó, mà tập trung trọn vẹn vào <strong>bộ máy chuyển đổi 90 ngày</strong> — đổi sàn điểm năm vòng thành lịch phân bổ giờ ưu tiên nút thắt, xếp lịch nộp đơn thật nhiều đợt tránh đụng lịch thi đại học/OJT, và chẩn đoán chỗ rò rỉ trong phễu tuyển dụng như gỡ lỗi một hệ thống production.</p></div>

<h3>1. Vì sao kế hoạch 90 ngày bắt đầu từ sàn điểm yếu nhất — chứ không phải môn bạn thích nhất</h3>
<p>Hãy hình dung một thùng gỗ ghép từ năm thanh gỗ đứng: Coding (giải thuật có giờ), System Design (thiết kế hệ thống), Chuyên ngành (SRE hoặc ML/AI), Behavioral (hành vi/câu chuyện thật) và Tiếng Anh kỹ thuật trực tiếp. Thùng gỗ đó chứa được tối đa bao nhiêu nước? Không phải chiều cao trung bình của năm thanh, càng không phải thanh cao nhất — <strong>thùng chỉ chứa được nước tới đúng mép thanh gỗ thấp nhất</strong>. Nếu bạn dành thêm cả tháng mài thanh Coding đang ở mức <code>3,20 / 4,00</code> mà bỏ mặc thanh Tiếng Anh ở mức <code>2,20 / 4,00</code>, nước vẫn chảy tràn ra ngoài qua đúng khe hở cũ.</p>

<p>Đó là lý do đầu ra bàn giao từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a> quan trọng đến vậy. Hãy cầm đúng bảng điểm <code>Sprint 1 Diagnostic (Track: SRE)</code> của ứng viên mẫu Minh ở bài trước: <code>L1_CODING = 3,20</code>, <code>L2_DESIGN = 2,65</code>, <code>L3_TRACK = 3,00</code>, <code>L4_BEHAVIORAL = 2,70</code> và <code>L5_ENGLISH = 2,20</code>. Điểm tổng hợp đã hiệu chuẩn (calibrated composite) là <code>2,800</code> và sàn điểm thấp nhất (floor) là <code>2,20</code>, cho ra ba phán quyết rất rõ ràng: <strong>Bậc 1 (Outsourcing OJT / Intern) = GO_APPLY (nộp ngay)</strong>, <strong>Bậc 2 (Công ty sản phẩm VN / Shopee / Grab) = CONDITIONAL_PATCH_2W (vá điểm nghẽn rồi nộp)</strong>, và <strong>Bậc 3 (Big Tech toàn cầu) = HOLD_REBUILD_90D (giữ lại, xây sàn 90 ngày)</strong>. Bảng điểm nói thẳng với bạn hai điều cùng lúc: bạn <em>không</em> trốn trong hang suốt 90 ngày mới nộp đơn thật đầu tiên, nhưng cũng <em>không</em> đốt sạch cổng tuyển dụng Bậc 3 mơ ước ngay Ngày 1. Bạn chia 90 ngày thành ba chặng 30 ngày ghép song song <strong>vá điểm nghẽn có đích</strong> với <strong>nộp đơn thật có cổng kiểm</strong>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chặng 1 · Ngày 1–30</span><span class="lz-v"><strong>Vá điểm nghẽn + Đợt nộp 1 (Bậc 1):</strong> Dồn 75% giờ luyện vào 2 vòng có điểm hiệu chuẩn thấp nhất (<code>L5_ENGLISH</code> và <code>L2_DESIGN</code>), giữ 3 vòng còn lại ở mức bảo trì, đồng thời nộp những đơn thật đầu tiên ở Bậc 1 (Outsourcing OJT / công ty nền tại Việt Nam). Chốt chặng bằng buổi chấm lại mini Ngày 30 cho đúng 2 vòng vừa vá.</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 2 · Ngày 31–60</span><span class="lz-v"><strong>Xoay giờ sang cặp nghẽn mới + Đợt nộp 2 (Bậc 2):</strong> Khi điểm hiệu chuẩn Ngày 30 vượt ngưỡng Bậc 2 (tổng hợp &gt;= <code>3,00</code>, sàn &gt;= <code>2,50</code>), xoay trọng tâm luyện sang cặp thấp nhất mới (ví dụ <code>L4_BEHAVIORAL</code> và <code>L2_DESIGN</code>) và mở Đợt nộp 2 (công ty sản phẩm VN, Shopee, Grab) nhưng né tuyệt đối tuần thi cử. Chốt chặng bằng đợt hiệu chuẩn Ngày 60.</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 3 · Ngày 61–90</span><span class="lz-v"><strong>Chẩn đoán phễu thật + Đợt nộp 3 hoặc bàn giao chu kỳ sau:</strong> Rà tỷ lệ chuyển đổi thật (CV → OA → Vòng phỏng vấn). Nếu điểm hiệu chuẩn Ngày 60 qua ngưỡng Bậc 3 (tổng hợp &gt;= <code>3,30</code>, sàn &gt;= <code>3,00</code>), mở Đợt nộp 3 có chọn lọc qua giới thiệu nội bộ; nếu chưa đủ sàn, chốt offer Bậc 1/2 tốt nhất, tích luỹ bằng chứng production khi đi làm/OJT rồi bàn giao gọn sang chu kỳ 90 ngày kế tiếp.</span></div>
</div>

<div class="note-ct"><strong>Nối mục tiêu gần (thực tập DevOps) với mục tiêu xa (AI Engineer), theo ví dụ của Minh:</strong> Trong chu kỳ 90 ngày đầu tiên này, Minh chạy nhánh SRE/Backend dựa trên bằng chứng production mẫu ở notes.example<code></code> (Cloudflare → Nginx → Docker Compose trên VPS 6 GB RAM, build ảnh ở máy nhà, smoke-test và các sự cố deploy/đĩa/502) cùng <code>TaskHub</code> (agent AI dùng <code>lease</code> + <code>heartbeat</code> + bộ quét 60 giây gắn cờ <code>Blocked</code>), song song hoàn thiện đồ án <code>LabFlow</code>. Khi đã giữ chắc vị trí OJT Bậc 1, các khối 90 ngày <em>kế tiếp</em> sẽ ghép dần chuỗi khoá AI Engineer sắp hoàn thiện — <a href="/courses/python">Python cho Backend &amp; AI</a>, <a href="/courses/math-for-ml">Toán cho Machine Learning</a>, <a href="/courses/statistics-data-science">Xác suất thống kê &amp; Khoa học dữ liệu</a>, <a href="/courses/machine-learning">Nền tảng Machine Learning</a>, <a href="/courses/deep-learning">Deep Learning</a>, <a href="/courses/fastapi">FastAPI</a> và <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a> (đều đang soạn) — đứng thẳng lên nền khoá <a href="/courses/llm-apps">Xây dựng ứng dụng AI với LLM</a> đã học và cổng LLM nhiều nhà cung cấp thật của bạn.</div>

<h3>2. Sửa điểm yếu nhất trước: trực giác toán học đằng sau quy tắc 46/29/25</h3>
<p>Phần lớn ứng viên chia giờ học theo cảm xúc thay vì theo bài toán tối ưu: họ luyện đúng vòng mang lại cảm giác "đã tay" nhanh nhất. Giải thêm một bài đồ thị mức Medium trên <code>/codelab</code> cho cảm giác tiến bộ ngay vì thấy test xanh sau 20 phút; còn tự ghi âm kể lại sự cố <code>notes.example</code> bằng tiếng Anh thì rất khó chịu vì nghe rõ từng đoạn ngập ngừng và nói vấp. Nhưng toán học của quy luật lợi suất giảm dần (diminishing returns — càng lên cao càng khó tăng thêm từng chút) và cổng lọc theo sàn điểm cho thấy thói quen học theo vùng an toàn âm thầm phá hỏng cả 90 ngày ra sao.</p>

<p><strong>Trực giác trước, ký hiệu sau:</strong> Giả sử bạn có ngân sách thực tế là <code>12 giờ tập trung mỗi tuần</code> xen giữa lịch học hoặc lịch OJT — tức là <code>48 giờ cho mỗi chặng 30 ngày</code> (4 tuần), hay <code>144 giờ tập trung</code> trọn 90 ngày. Đẩy một kỹ năng từ <code>2,20</code> lên <code>2,98</code> là gỡ những lỗi hiển nhiên rất dễ sửa (im lặng quá 15 giây, nói nhanh 165 từ/phút khi căng, quên câu xin làm rõ). Đẩy một kỹ năng đang ở <code>3,20</code> lên <code>3,56</code> tốn nhiều công sức hơn gấp bội cho từng 0,1 điểm vì chỉ còn toàn tình huống biên khó. Đồng thời, nếu một vòng nào đó nhận dưới <code>4 giờ/tháng</code>, kỹ năng bắt đầu "gỉ" nhẹ (mức suy giảm giả định <code>-0,05</code>).</p>

<p><strong>Công thức viết bằng HTML chuẩn</strong> (đây là <em>mô hình giảng dạy giả định</em> để nhìn rõ bản chất, KHÔNG phải công thức chấm chính thức của bất kỳ công ty nào): với vòng <code>k</code> đang có điểm hiệu chuẩn <code>s<sub>k</sub></code> và số giờ trong chặng 30 ngày là <code>h<sub>k</sub></code> (sao cho <code>Σ h<sub>k</sub> = 48</code> giờ), khoảng trống còn lại tới điểm tối đa 4,0 là <code>(4,0 − s<sub>k</sub>)</code>, hệ số hiệu suất <code>α = 0,65</code> và hằng số thời gian giảm dần <code>τ = 20</code> giờ:</p>
<p><code>Δs<sub>k</sub>(h<sub>k</sub>) = α × (4,0 − s<sub>k</sub>) × (1 − e<sup>−h<sub>k</sub> / τ</sup>) − d<sub>k</sub></code>, trong đó mức gỉ kỹ năng <code>d<sub>k</sub> = 0,05</code> nếu <code>h<sub>k</sub> &lt; 4</code> giờ, ngược lại bằng <code>0</code>.</p>

<p><strong>Tính tay từng bước cho Chặng 1 (Ngày 1–30) trước khi bấm chạy máy:</strong></p>
<ul>
<li><strong>Vá vòng yếu nhất <code>L5_ENGLISH</code> (<code>s = 2,20</code>) bằng <code>h = 22</code> giờ:</strong> khoảng trống tới trần = <code>4,0 − 2,20 = 1,80</code>. Tiếp theo, <code>e<sup>−22/20</sup> = e<sup>−1,1</sup> ≈ 0,33287</code>, nên <code>1 − 0,33287 = 0,66713</code>. Mức tăng = <code>0,65 × 1,80 × 0,66713 = 1,17 × 0,66713 ≈ +0,7805</code>. Điểm mới ở Ngày 30 = <code>2,20 + 0,7805 = 2,9805</code>. Chỉ trong một tháng, sàn điểm của bạn bật gần +0,80 điểm!</li>
<li><strong>Cày thêm vòng mạnh nhất <code>L1_CODING</code> (<code>s = 3,20</code>) bằng <code>h = 24</code> giờ (kiểu Vùng an toàn):</strong> khoảng trống tới trần = <code>4,0 − 3,20 = 0,80</code>. Tiếp theo, <code>e<sup>−24/20</sup> = e<sup>−1,2</sup> ≈ 0,30119</code>, nên <code>1 − 0,30119 = 0,69881</code>. Mức tăng = <code>0,65 × 0,80 × 0,69881 = 0,52 × 0,69881 ≈ +0,3634</code>. Điểm mới ở Ngày 30 = <code>3,20 + 0,3634 = 3,5634</code> — mức tăng chưa tới một nửa dù tốn <em>nhiều giờ hơn</em>, trong khi <code>L5_ENGLISH</code> vẫn bò quanh <code>2,26</code>!</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Sàn bảo trì</span><span class="lz-t">4 giờ/tháng mỗi vòng</span><span class="lz-d">Giữ cứng <code>1 giờ/tuần</code> (<code>4 giờ/tháng</code>) cho cả 5 vòng (tổng 20 giờ) để vòng mạnh không bị gỉ — 3 vòng không phải nút thắt giữ đúng <code>12 giờ = 25%</code> quỹ tháng.</span></div>
<div class="lz-step"><span class="lz-k">2 · Nút thắt #1</span><span class="lz-t">Dồn thêm +18 giờ (tổng 22 giờ)</span><span class="lz-d">Đổ <code>~46%</code> ngân sách tháng vào đúng một vòng có điểm hiệu chuẩn thấp nhất để đẩy sàn lên trước.</span></div>
<div class="lz-step"><span class="lz-k">3 · Nút thắt #2</span><span class="lz-t">Dồn thêm +10 giờ (tổng 14 giờ)</span><span class="lz-d">Đổ <code>~29%</code> ngân sách tháng vào vòng thấp thứ nhì để nó không biến thành nút thắt kế tiếp.</span></div>
<div class="lz-step"><span class="lz-k">4 · Xếp lại Ngày 30</span><span class="lz-t">Chấm lại mini &amp; xoay giờ</span><span class="lz-d">Chấm lại đúng 2 vòng vừa vá ở Ngày 30, sắp xếp lại cả 5 điểm rồi xoay mũi nhọn sang cặp thấp nhất mới.</span></div>
</div>

<p>Giờ hãy kiểm chứng phép tính tay bằng Python/NumPy qua chương trình chạy thật <code>chay/pvbt-12-3-ke-hoach/01-bottleneck-90d-allocator.py</code>, mô phỏng trọn 90 ngày cho ba chiến lược (A: Cày vùng an toàn, B: Chia đều 5 vòng, C: Vá nút thắt trước) kèm mô phỏng Monte Carlo 20.000 lượt (<code>seed=42</code>, dao động phong độ ngày thi <code>sigma=0,22</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-12-3-ke-hoach/01-bottleneck-90d-allocator.py (trích phần lõi)</span>
<span class="tok-comment"># Chạy: .venv/bin/python chay/pvbt-12-3-ke-hoach/01-bottleneck-90d-allocator.py</span>
import numpy as np

WEIGHTS = np.array([0.25, 0.20, 0.20, 0.20, 0.15], dtype=float)
START_SCORES = np.array([3.20, 2.65, 3.00, 2.70, 2.20], dtype=float)
ALPHA, TAU, PHASE_BUDGET = 0.65, 20.0, 48.0  <span class="tok-comment"># 12h/tuần x 4 tuần mỗi chặng 30 ngày</span>

def step_phase(scores, hours):
    gains = ALPHA * (4.0 - scores) * (1.0 - np.exp(-hours / TAU))
    decay = np.where(hours &lt; 4.0, 0.05, 0.0)
    return np.clip(scores + gains - decay, 1.0, 4.0)

def allocate_bottleneck_first(scores):
    hours = np.full(5, 4.0, dtype=float)  <span class="tok-comment"># sàn bảo trì 4h/tháng cho cả 5 vòng</span>
    order = np.argsort(scores)            <span class="tok-comment"># xếp từ điểm hiệu chuẩn thấp nhất lên cao nhất</span>
    hours[order[0]] += 18.0               <span class="tok-comment"># nút thắt #1 -&gt; 22h (45,8%)</span>
    hours[order[1]] += 10.0               <span class="tok-comment"># nút thắt #2 -&gt; 14h (29,2%)</span>
    return hours</code></pre>

<div class="out">=== 90-DAY BOTTLENECK-FIRST ALLOCATOR (TEACHING MODEL, SEED=42) ===
Start (Lesson 12.2 Sprint 1): scores=[3.2  2.65 3.   2.7  2.2 ] | weighted=2.800 | floor=2.20
Phase 1 Bottleneck-First Allocation (Days 1-30, 48h/mo = 12h/wk):
  L5_ENGLISH    (score=2.20, #1 bottleneck): 22.0h/mo (5.5h/wk)
  L2_DESIGN     (score=2.65, #2 bottleneck): 14.0h/mo (3.5h/wk)
  L4_BEHAVIORAL (score=2.70, maintenance  ):  4.0h/mo (1.0h/wk)
  L3_TRACK      (score=3.00, maintenance  ):  4.0h/mo (1.0h/wk)
  L1_CODING     (score=3.20, maintenance  ):  4.0h/mo (1.0h/wk)
Hand-check Phase 1: L5_ENGLISH (2.20, 22h) -&gt; +0.7805 = 2.9805 | L1_CODING (3.20, 24h) -&gt; +0.3634 = 3.5634

Strategy: comfort_zone
  Day  0: [3.2  2.65 3.   2.7  2.2 ] | weighted=2.800 | floor=2.20
  Day 30: [3.5634 2.9953 3.2143 2.8532 2.2613] | weighted=3.043 | floor=2.26
  Day 60: [3.7617 3.2522 3.3827 2.9883 2.3189] | weighted=3.213 | floor=2.32
  Day 90: [3.8699 3.4435 3.515  3.1075 2.3729] | weighted=3.337 | floor=2.37
  Day 90 Verdict: Tier2=HOLD | Tier3=HOLD
  Monte Carlo (N=20,000, sigma=0.22): P(Tier2)=28.00% | P(Tier3)= 0.16%

Strategy: equal_split
  Day  0: [3.2  2.65 3.   2.7  2.2 ] | weighted=2.800 | floor=2.20
  Day 30: [3.3982 2.9845 3.2478 3.0221 2.646 ] | weighted=3.097 | floor=2.65
  Day 60: [3.5473 3.2361 3.4342 3.2644 2.9815] | weighted=3.321 | floor=2.98
  Day 90: [3.6595 3.4254 3.5744 3.4467 3.2339] | weighted=3.489 | floor=3.23
  Day 90 Verdict: Tier2=GO_APPLY | Tier3=GO_APPLY
  Monte Carlo (N=20,000, sigma=0.22): P(Tier2)=99.94% | P(Tier3)=79.74%

Strategy: bottleneck_first
  Day  0: [3.2  2.65 3.   2.7  2.2 ] | weighted=2.800 | floor=2.20
  Day 30: [3.2943 3.0917 3.1178 2.8532 2.9805] | weighted=3.083 | floor=2.85
  Day 60: [3.3774 3.1988 3.2218 3.3505 3.3141] | weighted=3.296 | floor=3.20
  Day 90: [3.4508 3.5462 3.4764 3.427  3.3949] | weighted=3.462 | floor=3.39
  Day 90 Verdict: Tier2=GO_APPLY | Tier3=GO_APPLY
  Monte Carlo (N=20,000, sigma=0.22): P(Tier2)=100.00% | P(Tier3)=86.88%

ASCII Comparison — P(Clear Tier 3 Big Tech Bar at Day 90, N=20,000):
  A. Comfort-Zone   | ---------------------------- |  0.16%
  B. Equal Split    | ######################------ | 79.74%
  C. Bottleneck-1st | ########################---- | 86.88%

Unit tests: OK 9/9 assertions passed | Elapsed: 18.90 ms</div>

<p><em>(Đo trên máy soạn: macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác; toàn bộ hằng số đường cong học tập là tham số giả định phục vụ giảng dạy, không phải tỷ lệ đỗ chính thức của bất kỳ công ty nào.)</em></p>

<p>Hãy đọc kỹ hai sự thật rất đáng nhớ từ output thật trên:</p>
<ol>
<li><strong>Chiến lược A (Cày vùng an toàn) trông đẹp trên điểm trung bình nhưng vẫn trượt trắng.</strong> Tới Ngày 90, Coding leo tới <code>3,87</code> và điểm tổng hợp đạt <code>3,337</code> (vượt ngưỡng trung bình <code>3,30</code> của Bậc 3!), vậy mà sàn điểm vẫn kẹt ở <code>2,37</code> (Tiếng Anh). Trong 20.000 lượt mô phỏng ngày thi, chiến lược A chỉ qua ngưỡng Bậc 3 đúng <strong>0,16%</strong> số lần và thậm chí trượt cả Bậc 2 hơn 70% số lần!</li>
<li><strong>Chiến lược C (Vá nút thắt trước) thắng cả Chia đều dù điểm trung bình thấp hơn một chút.</strong> Nhìn kỹ Ngày 90: Chia đều có điểm tổng hợp cao hơn nhẹ (<code>3,489</code> so với <code>3,462</code>), nhưng Vá nút thắt trước vẫn dẫn trước tới <strong>+7,14 điểm phần trăm</strong> về xác suất qua Bậc 3 (<code>86,88%</code> so với <code>79,74%</code>) và đạt ngưỡng Bậc 2 rất êm ngay Ngày 30 với sàn <code>2,85</code> (so với <code>2,65</code>). Vì sao? Vì hội đồng tuyển dụng chặn theo <strong>sàn điểm thấp nhất</strong> — kéo thanh gỗ thấp nhất từ <code>3,23</code> lên <code>3,39</code> tạo tấm đệm an toàn khi một vòng bất kỳ gặp ngày phong độ kém.</li>
</ol>

<p>Nếu muốn tự vẽ đồ thị đường cong 90 ngày trên máy cá nhân bằng <code>matplotlib</code>, bạn có thể dùng đoạn mã tương đương dưới đây <em>(đoạn này không chạy trong bài — máy soạn không cài <code>matplotlib</code>; trên máy bạn: cài bằng <code>uv add matplotlib</code> hoặc <code>pip install matplotlib</code> rồi chạy với dữ liệu lịch sử từ <code>01-bottleneck-90d-allocator.py</code>, kết quả sẽ khớp đúng bảng số ở trên)</em>:</p>

<pre><code class="language-python"><span class="tok-comment"># Biểu đồ tuỳ chọn chạy trên máy cá nhân (không chạy trong bài; cần matplotlib)</span>
import matplotlib.pyplot as plt

days = [0, 30, 60, 90]
floors_comfort = [2.20, 2.26, 2.32, 2.37]
floors_equal = [2.20, 2.65, 2.98, 3.23]
floors_bottleneck = [2.20, 2.85, 3.20, 3.39]

plt.figure(figsize=(7, 4))
plt.plot(days, floors_comfort, marker="o", label="A. Comfort-Zone")
plt.plot(days, floors_equal, marker="s", label="B. Equal Split")
plt.plot(days, floors_bottleneck, marker="^", label="C. Bottleneck-First")
plt.axhline(2.50, linestyle="--", color="gray", label="Tier 2 Floor (2.50)")
plt.axhline(3.00, linestyle=":", color="black", label="Tier 3 Floor (3.00)")
plt.xlabel("Day"); plt.ylabel("Calibrated Floor Score"); plt.legend(); plt.tight_layout()
plt.savefig("90d-floor-trajectory.png", dpi=150)</code></pre>

<p>Để biến các khối <code>22 giờ / 14 giờ / 4 giờ</code> mỗi tháng thành bài tập cụ thể trong tuần, hãy nối thẳng từng nhãn lỗi (failure tag) từ Bài 12.2 sang đúng bài tập lặp lại:</p>

<table>
<thead>
<tr>
<th>Vòng nghẽn</th>
<th>Nhãn lỗi bàn giao từ Bài 12.2</th>
<th>Bài tập mũi nhọn theo tuần (khi là nút thắt #1/#2)</th>
<th>Bài tập bảo trì (<code>1 giờ/tuần</code>)</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>L5 · Tiếng Anh kỹ thuật</strong></td>
<td><code>silence_over_15s_when_clarifying</code>, <code>fast_165wpm_under_stress</code></td>
<td>Mỗi ngày 20 phút ghi âm giải thích <code>notes.example</code> / <code>TaskHub</code> + mẫu câu làm rõ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">8.2</a> &amp; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">8.3</a>; nghe lại tốc độ 1x, đếm chỗ im &gt; 5 giây, kéo tốc độ về 120–140 từ/phút.</td>
<td>Một bản ghi 15 phút cập nhật kiến trúc + một buổi trò chuyện kỹ thuật tiếng Anh 45 phút.</td>
</tr>
<tr>
<td><strong>L2 · System Design</strong></td>
<td><code>hld_finished_late_28m</code>, <code>no_retry_amplification_math</code></td>
<td>2 buổi vẽ bảng 45 phút có giờ/tuần theo đồng hồ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a> (chốt sơ đồ tổng thể trước phút 22) + tính nhẩm QPS, dung lượng đĩa và khuếch đại retry.</td>
<td>Vẽ lại từ trí nhớ một hệ thống cũ trong 20 phút + soát lại con số.</td>
</tr>
<tr>
<td><strong>L4 · Behavioral / LP</strong></td>
<td><code>used_we_instead_of_I</code>, <code>shallow_at_layer4_scale</code></td>
<td>Viết lại 3 thẻ gợi ý/tuần từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-4-kho-chuyen">Bài 7.4</a> giữ chặt ngôi <code>"I"</code> + ngày tháng/biên lai thật của bạn<code></code>; luyện hỏi xoáy 5 tầng với bạn đồng hành.</td>
<td>Tập kể to 2 câu chuyện bằng tiếng Anh (2 phút/chuyện) + 1 lượt hỏi xoáy.</td>
</tr>
<tr>
<td><strong>L3 · Chuyên ngành (SRE/ML)</strong></td>
<td><code>checked_nginx_after_restarting_container</code></td>
<td>2 kịch bản chẩn đoán log/mô phỏng sự cố mỗi tuần (giữ log trước khi khởi động lại!) + 1 bản postmortem không đổ lỗi (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-5-postmortem">5.5</a>). Nhánh ML sau này: 1 bài cài NumPy + 1 đề chi phí/đánh giá LLM.</td>
<td>Một lượt đi lại kịch bản sự cố SRE 45 phút hoặc ôn đánh đổi mô hình ML.</td>
</tr>
<tr>
<td><strong>L1 · Coding có giờ</strong></td>
<td><code>q2_ran_over_22m</code>, <code>missed_empty_input_dry_run</code></td>
<td>3 phiên 45 phút (mỗi phiên 2 bài) trên <code>/codelab</code> (Node.js + Python) ghi sổ lỗi theo <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>; bắt buộc chạy tay 4 ca biên trước khi bấm chạy test.</td>
<td>2 bài Medium bấm giờ 25 phút trên <code>/codelab</code> để giữ phản xạ.</td>
</tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Học trong vùng an toàn nhưng lại đốt cổng Bậc 3 "để thi thử cho biết."</strong> Hai cái bẫy âm thầm rất hay đi cùng nhau ngay Tuần 1: bạn tiếp tục cày vòng mạnh nhất (Coding) vì thấy dễ chịu, đồng thời nộp đơn lạnh vào Google hay Amazon "để xem đề thật thế nào". Cổng tuyển dụng thật của big tech <em>không phải</em> hộp cát để tập dượt. Giống như sự cố mẫu ngày <strong>02/05/2026</strong> trên <code>notes.example</code> khi chạy test ở máy cá nhân với khoá Cloudflare R2 thật khiến bucket production dính 64 tệp rác và bắn email thật ra địa chỉ giả, việc nộp đơn khi chưa đủ sàn tạo hồ sơ đánh trượt thật và kích hoạt thời gian chờ nộp lại chính thức. Hãy giữ mọi buổi thử trong hộp cát (Bài 12.2); chỉ mở đơn thật ở một bậc khi điểm hiệu chuẩn đã vượt cổng của bậc đó.</p></div>

<h3>3. Lịch nộp đơn chia đợt: Đợt 1, Đợt 2 và Đợt 3 không kiệt sức</h3>
<p>Hãy nghĩ về việc tung bản phát hành backend mới theo kiểu canary (thả từng đợt nhỏ có giám sát) thay vì đổ 100% lưu lượng vào lúc nửa đêm. Nếu bạn rải 15 đơn ứng tuyển trong một tối Chủ nhật, ba rắc rối xảy ra cùng lúc: bạn không đủ thời gian may đo từng bản CV theo tin tuyển dụng (Bài 12.1), bốn bài kiểm tra trực tuyến (OA — Online Assessment) rơi trùng đúng tuần thi giữa kỳ hoặc tuần chốt sprint OJT, và nếu CV đang có một lỗ hổng âm thầm, bạn đốt sạch 15 công ty trước khi kịp phát hiện chỗ rò.</p>

<p>Chính sự cố vận hành mẫu của <code>notes.example</code> cũng dạy đúng bài học đồng thời này. Ngày <strong>23/01 và 26/01/2026</strong>, hai quy trình deploy tự động khi push lên <code>main</code> chạy đua nhau, làm feed trả lỗi 500 vì lệch schema cơ sở dữ liệu và giết container backend với mã <code>Exited (137)</code> kèm container mồ côi. Cách sửa không phải "push mạnh hơn", mà là bỏ deploy-khi-push và thay bằng một quy trình chạy tuần tự có cổng kiểm. Lịch nộp đơn 90 ngày của bạn vận hành y hệt: <strong>tối đa 2 đơn mỗi tuần, 0 đơn trong tuần cấm nộp (blackout week — tuần thi cử hoặc mốc OJT lớn), nhắn xin giới thiệu nội bộ trước khi nộp ít nhất 7 ngày, và giữ chặt cổng điểm giữa các đợt.</strong></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 1 (Tuần 2–4 · Bậc 1 nền tảng)</div><div class="lz-nsub">Nộp 2–3 đơn Bậc 1 có chọn lọc (Outsourcing OJT / công ty phần mềm nền tại Việt Nam nơi Sprint 1 đã báo <code>GO_APPLY</code>). Mục tiêu: lấy phản xạ phỏng vấn thật với recruiter và kỹ thuật trong lúc Chặng 1 đang kéo sàn Tiếng Anh và System Design.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng Ngày 30 &amp; Tuần cấm nộp (Tuần 4–5)</div><div class="lz-nsub">Chạy buổi chấm lại 2 vòng nút thắt ở Ngày 30. Khoanh cứng tuần thi / chốt mốc đồ án nhóm (ví dụ Tuần 5) thành <strong>tuần cấm nộp (blackout week)</strong> để bài OA không bao giờ đè lên kỳ thi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 2 (Tuần 6–8 · Bậc 2 sản phẩm &amp; khu vực)</div><div class="lz-nsub">Chỉ mở Đợt 2 khi điểm hiệu chuẩn Ngày 30 qua ngưỡng Bậc 2 (tổng hợp &gt;= <code>3,00</code>, sàn &gt;= <code>2,50</code>). Nhắn xin giới thiệu nội bộ trước 1–2 tuần (Tuần 4–6), rồi nộp 2–3 đơn may đo (công ty sản phẩm VN, Shopee, Grab) qua cổng chính thức.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cổng Ngày 60 &amp; Kiểm thời gian chờ (Tuần 9)</div><div class="lz-nsub">Đọc lại dữ liệu phễu Đợt 1–2 cùng buổi chấm hiệu chuẩn Ngày 60. Với công ty bạn từng trượt trước đó, kiểm tra trực tiếp thời điểm đủ điều kiện nộp lại trên trang tuyển dụng chính thức hoặc email xác nhận của recruiter — không đoán theo tin đồn diễn đàn.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 3 (Tuần 10–12 · Bậc 3 chọn lọc hoặc dời chu kỳ sau)</div><div class="lz-nsub">Nếu điểm Ngày 60 vượt ngưỡng Bậc 3 (tổng hợp &gt;= <code>3,30</code>, sàn &gt;= <code>3,00</code>), nộp 1–2 đơn big tech có độ tự tin cao (ví dụ đợt intern/new grad AWS, Microsoft, Google) qua kênh giới thiệu nội bộ. Nếu chưa đủ sàn, <strong>dời Đợt 3 gọn gàng</strong> — nhận offer Bậc 1/2 tốt nhất, tích luỹ bằng chứng production (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a>–<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">10.2</a>) rồi mở Đợt 3 ở chu kỳ 90 ngày tiếp theo.</div></div></div>
</div>

<p>Hãy chạy chương trình kiểm toán thứ hai trên Node.js — <code>chay/pvbt-12-3-ke-hoach/02-phased-application-scheduler.mjs</code> — để ép bảy chốt chặn cứng cho lịch nộp đơn 90 ngày (chỉ kênh chính thức, tránh tuần cấm nộp, trần &lt;= 2 đơn/tuần, tối đa 2 Job ID mỗi công ty mỗi đợt, cổng điểm hiệu chuẩn theo tuần nộp, thứ tự xin referral trước khi nộp cổng, và xác nhận thời gian chờ nộp lại):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-3-ke-hoach/02-phased-application-scheduler.mjs (trích chốt chặn lõi)</span>
<span class="tok-comment">// Chạy: node chay/pvbt-12-3-ke-hoach/02-phased-application-scheduler.mjs</span>
const TIER_GATES = {
  1: { minWeighted: 2.6, minFloor: 2.0 },
  2: { minWeighted: 3.0, minFloor: 2.5 },
  3: { minWeighted: 3.3, minFloor: 3.0 }
};
const OFFICIAL_CHANNELS = new Set(['OFFICIAL_PORTAL', 'WARM_REFERRAL', 'CAMPUS_RECRUITER']);

<span class="tok-comment">// Bên trong vòng lặp auditApplicationPlan(plan) cho từng đơn ứng tuyển:</span>
if (!OFFICIAL_CHANNELS.has(app.channel)) {
  blockers.push('UNOFFICIAL_CHANNEL:' + app.id + ':' + app.channel);
}
if (blackoutSet.has(app.submitWeek)) {
  blockers.push('BLACKOUT_COLLISION:' + app.id + ':week=' + app.submitWeek);
}
if (snap.weighted &lt; gate.minWeighted || snap.floor &lt; gate.minFloor) {
  blockers.push('PREMATURE_TIER_' + app.tier + ':' + app.id + ':week=' + app.submitWeek);
}
if (app.channel === 'WARM_REFERRAL' &amp;&amp; app.submitWeek - app.referralOutreachWeek &lt; 1) {
  blockers.push('REFERRAL_TOO_LATE:' + app.id);
}
if (app.priorRejection &amp;&amp; !app.cooldownVerifiedOfficial) {
  blockers.push('UNVERIFIED_COOLDOWN:' + app.id + ':' + app.company);
}</code></pre>

<div class="out">=== 90-DAY PHASED APPLICATION SCHEDULER (TEACHING MODEL) ===
--- Plan_A_SprayAndBurn -&gt; PLAN_REJECTED (apps=4, blockers=10, warnings=2) ---
  [BLOCK] PREMATURE_TIER_3:APP-01:week=1(w=2.80&lt;3.3|f=2.20&lt;3)
  [BLOCK] PREMATURE_TIER_3:APP-02:week=1(w=2.80&lt;3.3|f=2.20&lt;3)
  [BLOCK] UNOFFICIAL_CHANNEL:APP-03:PAID_BROKER
  [BLOCK] WEEKLY_OVERLOAD:week=1:count=3
  [BLOCK] SPRAY_SAME_COMPANY:BigTech_Alpha:wave1:roles=3
  [BLOCK] PREMATURE_TIER_3:APP-03:week=1(w=2.80&lt;3.3|f=2.20&lt;3)
  [BLOCK] BLACKOUT_COLLISION:APP-04:week=5
  [BLOCK] PREMATURE_TIER_2:APP-04:week=5(w=2.80&lt;3|f=2.20&lt;2.5)
  [BLOCK] REFERRAL_TOO_LATE:APP-04:outreachW5_submitW5
  [BLOCK] UNVERIFIED_COOLDOWN:APP-04:Regional_Beta
  [WARN ] TIER3_COLD_PORTAL_CONSIDER_REFERRAL:APP-01
  [WARN ] TIER3_COLD_PORTAL_CONSIDER_REFERRAL:APP-02
--- Plan_B_Minh_90D_Phased -&gt; PLAN_READY (apps=7, blockers=0, warnings=0) ---
--- Plan_C_ExamCollision -&gt; PLAN_REJECTED (apps=3, blockers=1, warnings=0) ---
  [BLOCK] BLACKOUT_COLLISION:W2-BAD:week=5

Unit tests: OK 9/9 assertions passed
Stress test: 5,000 plan audits (5000/5000 PLAN_READY) in 8.40 ms</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node.js v26.8.1, một lần chạy — máy bạn sẽ khác; tên công ty và lịch nộp trong script là dữ liệu tổng hợp minh hoạ.)</em></p>

<p>Hãy nhìn cách bộ kiểm toán bảo vệ bạn trước chính sự nóng vội của mình: <code>Plan_A_SprayAndBurn</code> bị chặn ngay với <strong>10 lỗi chặn (blockers)</strong> trước khi kịp bấm nộp một đơn nào — từ nộp Bậc 3 quá sớm, dùng môi giới trả phí, quá tải tuần 1, rải 3 vị trí cùng một hãng, đụng tuần cấm nộp Tuần 5, xin giới thiệu muộn sát ngày nộp, tới bỏ qua xác minh thời gian chờ nộp lại. Trong khi đó, <code>Plan_B_Minh_90D_Phased</code> đi qua sạch với <code>0 blockers</code> cho 7 đơn có chọn lọc trải đều qua 11 tuần.</p>

<h3>4. Theo dõi phễu tuyển dụng và viết postmortem không đổ lỗi trong 24 giờ</h3>
<p>Hãy xem những đơn ứng tuyển thật của bạn giống như lưu lượng HTTP đi qua đường ống dịch vụ bốn chặng: <code>Đã nộp (Applied) → Qua lọc CV (Screen) → Qua OA → Qua vòng phỏng vấn trực tiếp (Loop) → Offer</code>. Khi một API ngoài production gặp lỗi, kỹ sư SRE không bao giờ đoán mò hay khởi động lại máy chủ trong hoảng loạn; họ kiểm tra xem <em>chặng nào</em> đang làm rơi yêu cầu. Tương tự, khi thư từ chối đến, bảng theo dõi chỉ thẳng cho bạn <strong>chặng nào trong phễu đang bị rò</strong> để bạn sửa đúng nguyên nhân gốc, thay vì hì hục sửa lại CV trong khi chỗ rò thật sự là nhịp nói tiếng Anh ở vòng trực tiếp.</p>

<p>Đừng quên ba thói quen vận hành rất nhỏ nhưng cực đắt giá rút trực tiếp từ <code>notes.example</code> và <code>TaskHub</code>:</p>
<ul>
<li><strong>Ghim đúng phiên bản hồ sơ (pin artifact version):</strong> Ngày <strong>15/04/2026</strong>, script deploy của <code>notes.example</code> đẩy <code>HEAD</code> lúc đẩy thay vì đúng mã commit SHA đã deploy, làm lọt 19 commit chưa deploy lên GitHub. Trong bảng theo dõi đơn, luôn ghi rõ tên tệp/phiên bản CV đã nộp (vd <code>CV_Tier2_Shopee_v3.pdf</code>), mã Job ID và ngày nộp — để khi recruiter gọi sau 2 tuần, bạn mở ra thấy ngay từng gạch đầu dòng họ đang cầm trên tay.</li>
<li><strong>Đặt nhịp tim 14 ngày (heartbeat — giống cơ chế lease của TaskHub):</strong> Trong <code>TaskHub</code>, agent AI nhận việc bằng <code>lease</code> có hạn và phải gửi <code>heartbeat</code>; bộ quét chạy mỗi 60 giây thấy lease hết hạn liền gắn cờ <code>Blocked</code> để việc không bao giờ chết im. Hãy đặt <strong>nhịp tim 14 ngày</strong> cho mọi đơn đang <code>ACTIVE</code> trong bảng của bạn: qua 14 ngày im lặng thì gửi đúng một email hỏi thăm ngắn gọn, lịch sự (mẫu ở dưới); quá 28 ngày vẫn im thì lưu trữ gọn và dồn năng lượng sang đơn kế tiếp.</li>
<li><strong>Kiểm tra tải chạy chồng trước khi đổ lỗi cho năng lực:</strong> Trên cổng LLM của <code>notes.example</code>, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị kết tội cho "model hỏng" — mãi tới khi kiểm tra lại mới thấy do một phép đo khác chạy chồng gây quá tải. Trước khi tự gắn nhãn "mình dở thuật toán" sau một bài OA tệ, hãy ghi rõ bối cảnh vào bản rút kinh nghiệm: hôm đó bạn có làm OA lúc 11 giờ đêm sau 6 tiếng thi trên trường không?</li>
</ul>

<table>
<thead>
<tr>
<th>Cột trong bảng theo dõi</th>
<th>Ghi cụ thể cái gì</th>
<th>Vì sao cần cho chẩn đoán phễu</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>App_ID &amp; Đợt</code></td>
<td><code>W2-01</code>, Bậc 2, URL cổng chính thức</td>
<td>Tách riêng tỷ lệ qua vòng của Bậc 1 nền tảng với Bậc 2 khu vực và Bậc 3 big tech.</td>
</tr>
<tr>
<td><code>CV_Version &amp; Kênh</code></td>
<td><code>CV_T2_v3.pdf</code> · <code>WARM_REFERRAL</code></td>
<td>So sánh chính xác tỷ lệ qua lọc CV giữa kênh giới thiệu ấm và kênh nộp cổng lạnh.</td>
</tr>
<tr>
<td><code>Highest_Stage</code></td>
<td><code>APPLIED / SCREEN / OA / LOOP / OFFER</code></td>
<td>Khoanh đúng một chặng duy nhất nơi đơn bị rơi nhiều nhất.</td>
</tr>
<tr>
<td><code>Last_Update_Date</code></td>
<td><code>YYYY-MM-DD</code> (nhịp tim 14 ngày)</td>
<td>Kích hoạt email hỏi thăm lịch sự ở ngày +14 và đóng hồ sơ gọn ở ngày +28.</td>
</tr>
<tr>
<td><code>Retro_24h &amp; Root_Tag</code></td>
<td><code>YES/NO</code> + 1–2 nhãn lỗi chuẩn hoá</td>
<td>Gom mẫu lỗi lặp lại xuyên nhiều công ty (vd <code>english_clarify_gap</code>) mà không tự trách cảm tính.</td>
</tr>
<tr>
<td><code>Official_Cooldown</code></td>
<td>Ngày xác nhận hoặc <code>UNKNOWN_ASK</code></td>
<td>Tránh nộp lại sai quy định thời gian chờ của từng hãng (Bài 10.3).</td>
</tr>
</tbody>
</table>

<p>Giờ hãy chạy công cụ kiểm toán thứ ba — <code>chay/pvbt-12-3-ke-hoach/03-application-funnel-retro.mjs</code> — để tính tỷ lệ chuyển đổi qua từng chặng trên ba ảnh chụp bảng theo dõi 90 ngày, chẩn đoán chặng rò rỉ chính, bắt lỗi quên viết postmortem trong 24 giờ và báo các đơn quá hạn nhịp tim 14 ngày:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-12-3-ke-hoach/03-application-funnel-retro.mjs (trích lõi chẩn đoán)</span>
<span class="tok-comment">// Chạy: node chay/pvbt-12-3-ke-hoach/03-application-funnel-retro.mjs</span>
let diagnosis = 'HEALTHY_FUNNEL_ITERATE';
let action = 'Keep weekly 30-min cadence; prepare Day-90 review and next-tier ladder.';

if (counts.APPLIED &gt;= 6 &amp;&amp; rates.screenRate &lt; 25.0) {
  diagnosis = 'LEAK_STAGE_1_CV_OR_CHANNEL';
  action = 'PAUSE new cold submissions; audit CV against JD (Lesson 12.1) and switch to warm referrals.';
} else if (counts.SCREEN_PASS &gt;= 4 &amp;&amp; rates.oaPassRate &lt; 50.0) {
  diagnosis = 'LEAK_STAGE_2_TIMED_OA';
  action = 'PAUSE new waves for 14 days; run timed /codelab drills + hidden edge-case testing (Ch2/Ch3).';
} else if (counts.OA_PASS &gt;= 3 &amp;&amp; rates.loopPassRate &lt; 40.0) {
  diagnosis = 'LEAK_STAGE_3_LIVE_LOOP';
  action = 'Target top rootCauseTags with 2 calibrated mocks before opening the next wave.';
}</code></pre>

<div class="out">=== APPLICATION FUNNEL DIAGNOSTIC &amp; RETRO AUDITOR (TEACHING MODEL) ===
--- Tracker_1_CV_BlackHole ---
  Funnel    : Applied=8 -&gt; Screen=1 (12.5%) -&gt; OA=0 (0%) -&gt; Loop=0 (0%) -&gt; Offer=0
  Diagnosis : LEAK_STAGE_1_CV_OR_CHANNEL
  Action    : PAUSE new cold submissions; audit CV against JD (Lesson 12.1) and switch to warm referrals.
  Top Tags  : cold_generic_cv(x4), unaligned_jd_keywords(x2), oa_timeout_q2(x1)
  Hygiene   : missing_24h_retros=5 | stale_gt_14d=A05(22d)
--- Tracker_2_LiveLoopDrop ---
  Funnel    : Applied=6 -&gt; Screen=5 (83.3%) -&gt; OA=4 (80%) -&gt; Loop=1 (25%) -&gt; Offer=0
  Diagnosis : LEAK_STAGE_3_LIVE_LOOP
  Action    : Target top rootCauseTags with 2 calibrated mocks before opening the next wave.
  Top Tags  : english_clarify_gap(x2), design_math_late(x2), used_we_not_I(x1)
  Hygiene   : missing_24h_retros=0 | stale_gt_14d=B04(17d)
--- Tracker_3_Healthy_90D_Cycle ---
  Funnel    : Applied=6 -&gt; Screen=5 (83.3%) -&gt; OA=4 (80%) -&gt; Loop=2 (50%) -&gt; Offer=1
  Diagnosis : HEALTHY_FUNNEL_ITERATE
  Action    : Keep weekly 30-min cadence; prepare Day-90 review and next-tier ladder.
  Top Tags  : design_dlq_backoff(x1), oa_q2_time_management(x1), role_requires_2y_exp(x1)
  Hygiene   : missing_24h_retros=0 | stale_gt_14d=NONE

Unit tests: OK 8/8 assertions passed
Stress test: 5,000 pipeline audits (5000/5000 HEALTHY) in 8.25 ms</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node.js v26.8.1, một lần chạy — máy bạn sẽ khác; các ngưỡng chẩn đoán <code>25% / 50% / 40%</code> là quy tắc định hướng tự kiểm, không phải chuẩn tuyển dụng chính thức của hãng nào.)</em></p>

<p>Hãy nhìn sự khác biệt rất rõ giữa <code>Tracker_1</code> và <code>Tracker_2</code>: người cầm <code>Tracker_2</code> đã có <code>83,3%</code> qua vòng lọc CV và <code>80%</code> qua OA — nếu lại ngồi sửa CV thêm hai tuần thì hoàn toàn lạc hướng! Dữ liệu chỉ thẳng <code>LEAK_STAGE_3_LIVE_LOOP</code> với hai nhãn lỗi lặp lại là <code>english_clarify_gap(x2)</code> và <code>design_math_late(x2)</code>, CỘNG thêm một đơn quá hạn nhịp tim (<code>B04</code>, im lặng 17 ngày) cần gửi email hỏi thăm ngay hôm nay.</p>

<p>Mỗi khi một buổi phỏng vấn thật hoặc thư từ chối diễn ra, hãy viết ngay một <strong>Bản Postmortem Mini Không Đổ Lỗi trong 24 giờ (Blameless Micro-Retrospective)</strong> — phỏng theo văn hoá postmortem không đổ lỗi trong sách SRE của Google (<code>sre.google/sre-book/postmortem-culture/</code>) và postmortem chính thức của sự cố cơ sở dữ liệu <strong>GitLab.com ngày 31/01/2017</strong> (đăng ngày 10/02/2017 trên <code>about.gitlab.com</code>), nơi cả đội biến một sự cố nặng thành các hạng mục hành động kỹ thuật đánh số cụ thể thay vì đổ tội cho người gõ lệnh:</p>

<pre><code class="language-text">=== 24-HOUR BLAMELESS INTERVIEW MICRO-RETROSPECTIVE (MẪU GHI CHÉP) ===
App_ID / Công ty / Vòng  : W2-02 | Công ty sản phẩm khu vực | Live System Design (45p)
Ngày &amp; Bối cảnh sức lực  : 2027-02-14 19:30 | Ngày thường (không đụng lịch thi/OJT)
Kết quả                  : Trượt sau vòng loop (góp ý ngắn: "nhịp trình bày kiến trúc")

1. CHỈ GHI SỰ THẬT (không viết "mình quá kém" — chỉ mốc phút và sự kiện):
   - Phút 00-10: Hỏi làm rõ yêu cầu bằng tiếng Anh rõ (125 từ/phút, hỏi 3 câu phạm vi).
   - Phút 11-29: Sa đà 18 phút vào chi tiết bảng CSDL; mãi phút 29 mới chốt sơ đồ tổng thể.
   - Phút 30-42: Phỏng vấn viên hỏi xoáy bão retry trên webhook worker; trả lời định tính
     nhưng không ước lượng QPS đỉnh hay tốc độ phát lại hàng đợi chết (DLQ).

2. NHÃN LỖI CHUẨN HOÁ (tối đa 2 nhãn):
   - design_hld_past_min25
   - design_missing_retry_math

3. HÀNH ĐỘNG KHẮC PHỤC ĐO ĐƯỢC (xong trong 7 ngày):
   - [ ] Chạy 2 buổi luyện 45p theo đồng hồ Bài 4.2: hẹn chuông cứng phút 20 để chốt HLD.
   - [ ] Ghi thẻ công thức 3 dòng tính khuếch đại retry vào nháp ôn trước buổi phỏng vấn.
   - [ ] Chấm lại với bạn đồng hành có kịch bản vào Chủ nhật trước khi nộp đơn W2-03.

4. BƯỚC TIẾP THEO TRÊN PHỄU:
   - Đã gửi email cảm ơn lịch sự + hỏi thời điểm đủ điều kiện nộp lại chính thức.</code></pre>

<p>Ghép bản rút kinh nghiệm 24 giờ đó với buổi <strong>Soát phễu 30 phút tối Chủ nhật</strong> và mẫu <strong>Email nhịp tim 14 ngày bằng tiếng Anh</strong> (không xin lỗi thừa, không giục giã — ngắn gọn, bình tĩnh, chuyên nghiệp):</p>

<pre><code class="language-text">=== SOÁT PHỄU HẰNG TUẦN — 30 PHÚT TỐI CHỦ NHẬT ===
[ ] 1. Cập nhật Highest_Stage và Last_Update_Date cho mọi dòng đang hoạt động (5 phút).
[ ] 2. Chạy 03-application-funnel-retro.mjs trên tệp theo dõi của bạn (3 phút).
[ ] 3. Kiểm nhịp tim 14 ngày: gửi email hỏi thăm cho mọi đơn im lặng &gt; 14 ngày (7 phút).
[ ] 4. Đảm bảo mọi đơn trượt đều có micro-retro 24h + 1 hành động 7 ngày (10 phút).
[ ] 5. Chốt bảng chia 12 giờ tuần tới + soát tuần cấm nộp (5 phút).

=== 14-DAY POLITE HEARTBEAT FOLLOW-UP EMAIL (TIẾNG ANH DÙNG NGAY) ===
Subject: Follow-up on Software Engineer Intern application — [Your Full Name] (Job ID: [ID])

Hi [Recruiter Name],

Thank you again for coordinating my [OA / technical interview] for the [Role Title]
position on [Date]. I enjoyed discussing [one concrete technical topic from the round]
and remain very interested in the team.

Could you share a brief update on the current timeline or next steps when convenient?

Best regards,
[Your Full Name]
[Link to GitHub / Portfolio]</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Rải đơn mù không chẩn đoán phễu, hoặc xoá email từ chối "cho đỡ tụt tâm trạng."</strong> Rải 40 bản CV giống hệt nhau mà không nhìn tỷ lệ chuyển đổi từng chặng cũng giống như chạy lại một migration CSDL lỗi suốt 40 lần mà không thèm mở log đọc nguyên nhân. Tệ hơn nữa, xoá thư từ chối mà không viết 5 phút rút kinh nghiệm không đổ lỗi là tự tay vứt đi tín hiệu đo đạc quý nhất bạn vừa đánh đổi thời gian mới có. Hãy coi mỗi buổi phỏng vấn thật như một lượt thu dữ liệu đo lường: ghi lại sự thật trong 24 giờ khi trí nhớ còn sắc nét, rút tối đa 2 nhãn lỗi, biến thành đúng 1 bài tập 7 ngày rồi bước tiếp nhẹ đầu.</p></div>

<h3>5. Nếu… thì sao? Tình huống ngoại lệ, góc kẻ xấu và giữ sự trung thực dưới áp lực</h3>
<p>Không có kế hoạch 90 ngày nào chạy thẳng tắp như kẻ thước. Dưới đây là cách xử lý ba tình huống hay gặp nhất — kèm những rủi ro an ninh thật nhắm thẳng vào người đang tìm việc.</p>

<ul>
<li><strong>Nếu buổi chấm lại Ngày 30 vẫn chưa kéo sàn vượt ngưỡng Bậc 2 (<code>&lt; 2,50</code>) thì sao?</strong> Tuyệt đối <em>không</em> cố đẩy Đợt nộp 2 vì sốt ruột. Hãy kéo dài Chặng 1 thêm 14 ngày tập trung vào đúng một nút thắt cứng đầu đó (thu nhỏ đề bài còn một nửa — ví dụ chỉ tập đúng 5 phút mở đầu hỏi làm rõ thay vì chạy cả buổi 45 phút), vẫn giữ đều các buổi phỏng vấn Bậc 1 để lấy phản xạ thực chiến, rồi chấm lại ở Ngày 44. Lùi Đợt 2 hai tuần gần như không mất gì; trượt Đợt 2 khi chưa sẵn sàng có thể mất nhiều tháng chờ nộp lại.</li>
<li><strong>Nếu tuần thi cuối kỳ hoặc sprint OJT gấp nuốt mất trọn hai tuần trong kế hoạch 90 ngày thì sao?</strong> Chuyển ngay sang <strong>Số bảo trì (Maintenance Gear)</strong> (kế thừa từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">DSA 11.1</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Nâng cấp bản thân 9.3</a>): 0 đơn nộp mới, 0 buổi mock nặng, chỉ giữ đúng <strong>25 phút/ngày</strong> (1 bài ôn ngắn trên <code>/codelab</code> hoặc 1 đoạn ghi âm tiếng Anh 2 phút) để không đứt mạch. Dời toàn bộ mốc đợt nộp còn lại lùi hai tuần trong <code>02-phased-application-scheduler.mjs</code> — một kế hoạch 104 ngày bạn đi tới đích luôn hơn đứt kế hoạch 90 ngày bỏ dở ở Tuần 5.</li>
<li><strong>Nếu bạn nhận được một offer Bậc 1 tốt ở Tuần 5 trong khi vẫn đang dở vòng với một công ty Bậc 2 thì sao?</strong> Không bao giờ nói dối về offer và không bao giờ biến mất im lặng với bên nào. Trước hết, kiểm hạn trả lời của offer Bậc 1 và xin gia hạn thêm vài ngày một cách lịch sự để hoàn tất quy trình đang dở (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>). Tiếp theo, báo minh bạch cho recruiter Bậc 2 biết bạn đang có hạn chót thật để họ chủ động trả lời xem lịch của họ có kịp không. Nếu Bậc 2 không kịp, hãy nhớ bậc thang nhiều năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">10.1</a>): nhận một vị trí kỹ sư Bậc 1 thật hôm nay rồi 6–12 tháng sau quay lại Bậc 2 với bằng chứng production là nước đi thắng, không phải thất bại.</li>
</ul>

<p><strong>Góc kẻ xấu / lừa đảo — Bẫy chuỗi cung ứng và recruiter giả khi bắt đầu nộp đơn:</strong> Ngay khi bạn bật trạng thái tìm việc trên LinkedIn và bắt đầu nộp hồ sơ, bạn lọt vào tầm ngắm của hai chiêu tấn công có thật:</p>
<ol>
<li><strong>Kho mã "bài test take-home" cài mã độc (tấn công chuỗi cung ứng):</strong> Giống như vụ tấn công chuỗi cung ứng thật <strong>Ultralytics trên PyPI tháng 12/2024</strong> (báo cáo phân tích chính thức đăng ngày 11/12/2024 trên <code>blog.pypi.org</code>, ảnh hưởng các bản <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> qua workflow GitHub Actions và token PyPI bị chiếm) cho thấy chỉ một lệnh cài gói tưởng vô hại đã đủ chạy mã độc trên máy lập trình viên, kẻ xấu nay hay giả làm recruiter trên LinkedIn hoặc Telegram rồi gửi tệp ZIP / kho GitHub bảo bạn chạy <code>npm install</code> hay <code>python setup.py</code> để làm "bài test nhanh". Script ẩn trong <code>postinstall</code> đánh cắp cookie trình duyệt, khoá SSH và tệp <code>.env</code>. <strong>Cách phòng cụ thể:</strong> chỉ làm việc với email thuộc tên miền chính thức khớp trang tuyển dụng của công ty, đọc kỹ <code>package.json</code> (đặc biệt mục <code>preinstall</code>/<code>postinstall</code>) trước khi chạy bất cứ thứ gì, và chỉ mở kho bài test lạ bên trong container Docker dùng một lần hoặc máy ảo sạch <em>không gắn</em> thư mục <code>~/.ssh</code>, khoá R2/API hay hồ sơ trình duyệt cá nhân.</li>
<li><strong>Dịch vụ "bao referral", "bán bộ đề OA rò rỉ" và công cụ AI gian lận ẩn:</strong> Không bao giờ trả tiền mua giới thiệu nội bộ (cổng chính thức phát hiện mẫu giới thiệu bất thường và có thể khoá hồ sơ) và tuyệt đối không dùng lớp phủ AI lén trong lúc làm OA hay phỏng vấn thật — nền tảng giám sát và phỏng vấn viên dễ nhận ra độ trễ/ánh mắt/văn phong bất thường, và bị gắn cờ thiếu trung thực đóng sập cánh cửa nặng hơn một lần trượt bình thường rất nhiều. Hãy dùng AI trung thực <em>khi luyện tập</em> (làm người phỏng vấn thử hoặc đối chiếu phiếu chấm sau buổi), tuyệt đối không dùng khi thi thật.</li>
</ol>

<h3>6. Ở công ty làm thế nào: hệ thống ATS lưu và đọc lại hồ sơ của bạn ra sao</h3>
<p>Hiểu rõ những gì diễn ra sau cánh cửa Hệ thống theo dõi ứng viên (ATS — Applicant Tracking System) và quy trình tuyển dụng nội bộ giải thích vì sao sự kiên nhẫn, sổ theo dõi sạch và bản rút kinh nghiệm trung thực lại sinh lời suốt lộ trình 2–5 năm:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Một hồ sơ thống nhất</span><span class="lz-t">ATS gộp lịch sử nộp đơn</span><span class="lz-d">Hầu hết công ty công nghệ vừa và lớn nối mọi mã Job ID bạn từng nộp vào cùng một hồ sơ ứng viên — rải 10 vị trí không liên quan khiến recruiter mở hồ sơ ra thấy thiếu định hướng ngay lập tức.</span></div>
<div class="lz-step"><span class="lz-k">2 · Phiếu chấm theo tín hiệu</span><span class="lz-t">Nhận xét viết tay được lưu lại</span><span class="lz-d">Mỗi phỏng vấn viên nộp phiếu chấm độc lập bám theo nhóm năng lực (coding, thiết kế, văn hoá/nguyên tắc) ngay sau buổi; hội đồng tổng hợp tín hiệu chứ không quyết định theo cảm tính một người.</span></div>
<div class="lz-step"><span class="lz-k">3 · Chờ nộp lại không phải cấm cửa</span><span class="lz-t">Cơ hội quay lại có điều kiện</span><span class="lz-d">Một lần trượt lịch sự với vài vòng mạnh và một điểm hổng rõ thường được ghi chú kiểu "liên hệ lại sau khi bồi đắp X" — hãy xem trang chính thức hoặc hỏi recruiter mốc đủ điều kiện nộp lại.</span></div>
<div class="lz-step"><span class="lz-k">4 · Bằng chứng tiến bộ</span><span class="lz-t">Bước nhảy giá trị hơn sự hoàn hảo</span><span class="lz-d">Khi bạn quay lại sau 6–12 tháng với bằng chứng production mới cụ thể (như chạy dự án thật trong OJT và kéo hẳn sàn điểm yếu nhất lên), recruiter thấy sự trưởng thành đo được chứ không phải nộp lại cầu may.</span></div>
</div>

<p>Đọc qua trang tuyển dụng chính thức của Amazon (<code>amazon.jobs/content/en/how-we-hire</code>), Google (<code>google.com/about/careers/applications/how-we-hire/</code>), Microsoft (<code>careers.microsoft.com/v2/global/en/hiring-tips</code>), Shopee (<code>careers.shopee.sg</code>) và Grab (<code>grab.careers</code>), có một điểm chung lặp đi lặp lại: tuyển dụng là quy trình chuẩn hoá có thể chuẩn bị bài bản, và rất nhiều kỹ sư đang làm việc ở đó từng trượt ít nhất một lần trước khi nhận offer. Nhiệm vụ 90 ngày tới của bạn không phải là trở nên hoàn hảo ngay Ngày 1 — mà là giữ một vòng lặp kỷ luật nơi mỗi buổi mock và mỗi đơn thật đều nâng sàn điểm của bạn lên một bậc đo được.</p>

<h3>7. Phỏng vấn viên sẽ hỏi (và kỷ luật 90 ngày lộ ra thế nào trong buổi nói chuyện)</h3>
<p>Phỏng vấn viên hiếm khi hỏi "cho xem bảng tính 90 ngày của bạn", nhưng họ rất hay hỏi xoáy cách bạn tự phát hiện điểm yếu, đứng dậy sau một lần hỏng và lập kế hoạch nâng cấp kỹ năng dưới áp lực thời gian. Dưới đây là 4 câu hỏi theo bốn cấp độ:</p>

<ol>
<li><strong>Cấp Intern / OJT — "Bạn đang cần học nhiều thứ cùng lúc (Node.js, DevOps, AI). Bạn chọn sửa cái gì trước để không bị quá tải?"</strong><br>
<em>Câu trả lời mẫu:</em> "Em chọn theo bằng chứng đo được từ các buổi chấm thử và sự cố thật thay vì học theo cảm giác. Ví dụ, sau khi chạy đủ năm vòng thử có chấm điểm trên dự án thật, phần coding của em ổn nhưng hỏi làm rõ bằng tiếng Anh và nhịp trình bày system design bị thấp nhất. Em dồn khoảng 75% quỹ giờ mỗi tuần trong 30 ngày để vá đúng hai nút thắt đó trong khi giữ coding ở mức bảo trì 1 giờ/tuần, rồi chấm lại trước khi nộp vào vòng khó hơn."<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Vì sao em không chia đều thời gian cho cả năm kỹ năng?" → Giải thích hình ảnh thùng gỗ / sàn điểm: hội đồng không lấy điểm cao vòng này bù cho điểm liệt vòng kia, và theo quy luật lợi suất giảm dần, giờ đổ vào điểm thấp nhất luôn tạo mức tăng lớn nhất.<br>
<em>Lỗi hay gặp:</em> Trả lời kiểu "em rảnh lúc nào học hết mọi thứ 4 tiếng mỗi ngày" — nghe thiếu thực tế và dễ sập ngay tuần thi trên trường.</li>

<li><strong>Cấp New Grad / Fresher — "Kể về một lần bạn làm hỏng bài kiểm tra, đợt deploy hoặc mốc dự án, và bạn đã đổi quy trình ra sao sau đó."</strong><br>
<em>Câu trả lời mẫu:</em> "Ngày 10/03/2026, bản build Docker backend cho <code>notes.example</code> của em build xanh và đẩy xanh, nhưng API thật chết 502 khoảng bảy phút vì dùng nhầm nền Alpine/musl lệch với engine Prisma bản glibc. Thay vì chỉ sửa vội một dòng Dockerfile, em viết lại sự cố không đổ lỗi rồi thêm chốt kiểm bắt buộc trước khi đẩy ảnh cùng smoke-test sau deploy. Em áp dụng đúng thói quen rút kinh nghiệm trong 24 giờ đó cho mọi buổi phỏng vấn thử hay thật chưa đạt."<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Làm sao bạn biết cách sửa đó thật sự chặn lỗi lặp lại?" → Chỉ ra cổng kiểm tự động kiểm chứng được (smoke-test chặn 404/lỗi khởi động, hoặc chấm lại đúng nhãn lỗi đó trong buổi bấm giờ sau 7 ngày).<br>
<em>Lỗi hay gặp:</em> Hoặc đổ lỗi hoàn cảnh ("đề khó/người hỏi khó tính"), hoặc chỉ tự trách cảm tính ("em run quá") mà không có hành động đổi quy trình cụ thể.</li>

<li><strong>Cấp 1–2 năm kinh nghiệm — "Bạn từng phỏng vấn một công ty sản phẩm/khu vực trước đây nhưng chưa đỗ. Giữa lần đó và hôm nay điều gì đã thật sự thay đổi?"</strong><br>
<em>Câu trả lời mẫu:</em> "Theo ghi chép sau buổi hôm đó, em qua vòng OA coding nhưng hụt nhịp ở vòng system design vì sa đà gần 30 phút vào chi tiết bảng CSDL và không ước lượng được tải bão retry. Trong 90 ngày kế tiếp, em luyện các phiên 45 phút bấm chuông chốt sơ đồ tổng thể trước phút 22, tập ước lượng nhanh dung lượng/QPS và áp dụng luôn vào công việc bằng cách đo nút thắt thật trước khi tối ưu. Tới buổi hiệu chuẩn Ngày 60 với người đi trước, điểm thiết kế của em đã qua ngưỡng rõ rệt."<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Làm sao bạn chắc mình không tự chấm nới tay khi tự luyện?" → Nêu cách hiệu chuẩn bên ngoài (dùng phiếu chấm chặt với senior hoặc bạn cầm kịch bản cứng thay vì chỉ tự chấm một mình).<br>
<em>Lỗi hay gặp:</em> Chỉ nói chung chung "em cày thêm nhiều bài thuật toán hơn" trong khi điểm trượt trước đó lại nằm ở thiết kế hệ thống, giao tiếp tiếng Anh hoặc chiều sâu câu chuyện behavioral.</li>

<li><strong>Cấp 3+ năm kinh nghiệm — "Bạn chẩn đoán thế nào khi một phễu tuyển dụng — hoặc một quy trình onboarding/giao hàng kỹ thuật — đang tắc, và quyết định tạm dừng hay sửa chỗ nào trước?"</strong><br>
<em>Câu trả lời mẫu:</em> "Em đo tỷ lệ chuyển đổi ở từng chặng thay vì chỉ nhìn kết quả cuối. Nếu tỷ lệ qua chặng 1 tụt mạnh, đẩy thêm số lượng đầu vào chỉ làm tốn công mọi người — cần tạm dừng tăng lượng và sửa chất lượng hồ sơ hoặc kênh tiếp cận trước. Nếu chặng 1 và chặng 2 tốt mà chặng cuối rơi nhiều, em gom nhóm các nhãn nguyên nhân gốc từ ghi chép sau buổi và sửa đúng 1–2 nút thắt hệ thống lớn nhất trước khi mở rộng đợt kế tiếp."<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Chốt chặn nào giúp các chỉ số đo lường đó không tạo ra hành vi đối phó?" → Nhắc tới điểm liệt trung thực/chất lượng (không chạy theo số lượng rải đơn, xác minh chính sách thời gian chờ và kiểm tải chạy chồng trước khi kết luận sai nguyên nhân gốc).<br>
<em>Lỗi hay gặp:</em> Cố tối ưu số lượng đầu vào (rải thêm thật nhiều đơn lạnh hoặc đẩy thêm PR vội) trong khi bỏ mặc một lỗ rò chuyển đổi rất lớn ở phía sau.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy đủ cả ba chương trình kiểm chứng của bài trên máy bạn và xác nhận mọi assertion đều xanh:
<code>.venv/bin/python chay/pvbt-12-3-ke-hoach/01-bottleneck-90d-allocator.py</code>,
<code>node chay/pvbt-12-3-ke-hoach/02-phased-application-scheduler.mjs</code>, và
<code>node chay/pvbt-12-3-ke-hoach/03-application-funnel-retro.mjs</code>.</li>
<li>Thay năm điểm hiệu chuẩn thật của bạn từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a> vào biến <code>START_SCORES</code> trong một bản sao riêng của <code>01-bottleneck-90d-allocator.py</code> rồi chạy lại. Khi nhận bộ điểm cá nhân, script tự động bỏ qua nhóm assert mẫu của Minh và in thẳng lịch chia giờ theo tháng và theo tuần cho Chặng 1 (Ngày 1–30) (<code>allocate_bottleneck_first(START_SCORES)</code>) của hai nút thắt #1 và #2.</li>
<li>Sửa <code>PLAN_B_PHASED_90D</code> trong một bản sao riêng của <code>02-phased-application-scheduler.mjs</code> với đúng tuần thi / mốc OJT bận (<code>blackoutWeeks</code>) cùng 5–7 công ty mục tiêu đầu tiên của bạn qua Đợt 1 (Bậc 1) và Đợt 2 (Bậc 2). Script in chi tiết mọi dòng <code>[BLOCK]</code> và <code>[WARN ]</code> trước khi chạy assertion, nên bạn cứ chỉnh lại ngày nộp và kênh nộp tới khi <code>auditApplicationPlan()</code> trả về <code>PLAN_READY (blockers=0)</code> và toàn bộ assertion đều xanh.</li>
<li>Tạo bảng theo dõi phễu thật của riêng bạn (bảng tính hoặc tệp JSON nối vào <code>03-application-funnel-retro.mjs</code>), ghim lịch cố định <strong>Soát phễu 30 phút tối Chủ nhật</strong> và chốt ngày nộp cụ thể cho đơn thật Đợt 1 đầu tiên ngay trong tuần này!</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script in đủ <code>OK 9/9</code>, <code>OK 9/9</code> và <code>OK 8/8</code>; lịch 90 ngày cá nhân hoá trả về <code>PLAN_READY</code> với <code>0 blockers</code>; các buổi vá nút thắt #1/#2 của Chặng 1 đã nằm trên lịch tuần; và đơn ứng tuyển thật đầu tiên của Đợt 1 đã có ngày nộp rõ ràng cùng tên phiên bản CV được ghim cứng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Floor-constrained optimization (tối ưu theo sàn điểm)</span><span class="v">Phân bổ công sức để nâng điểm thấp nhất lên trước, vì hội đồng tuyển dụng đánh trượt ứng viên tụt dưới sàn ở bất kỳ vòng nào.</span></div>
<div class="kv"><span class="k">Comfort-zone bias (thiên lệch vùng an toàn)</span><span class="v">Thói quen chỉ luyện vòng mình vốn làm tốt (như Coding) mà né tránh vòng khó chịu nhưng đang kéo sàn (như Tiếng Anh trực tiếp).</span></div>
<div class="kv"><span class="k">Maintenance floor (sàn bảo trì kỹ năng)</span><span class="v">Quỹ thời gian nhỏ giữ đều hằng tuần (vd 1 giờ/tuần mỗi vòng mạnh) để kỹ năng đã tốt không bị gỉ khi bạn dồn lực vá nút thắt.</span></div>
<div class="kv"><span class="k">Phased application waves (nộp đơn chia đợt theo bậc)</span><span class="v">Nộp đơn thật theo từng đợt có cổng kiểm (Đợt 1 Bậc 1 → Đợt 2 Bậc 2 → Đợt 3 Bậc 3) thay vì rải một lúc vào mọi hãng mơ ước.</span></div>
<div class="kv"><span class="k">Blackout week (tuần cấm nộp)</span><span class="v">Tuần khoanh sẵn trên lịch (như tuần thi đại học hoặc mốc OJT lớn) không nộp đơn mới và không nhận OA để bảo vệ chất lượng làm bài.</span></div>
<div class="kv"><span class="k">Funnel leak diagnostic (chẩn đoán lỗ rò phễu)</span><span class="v">Đo tỷ lệ chuyển đổi giữa Đã nộp → Lọc CV → OA → Vòng trực tiếp để sửa đúng chặng đang làm rơi đơn thay vì sửa mò.</span></div>
<div class="kv"><span class="k">14-day heartbeat (nhịp tim theo dõi 14 ngày)</span><span class="v">Quy tắc kiểm tra đơn đang hoạt động: gửi đúng một email hỏi thăm tiếng Anh lịch sự sau 14 ngày im lặng và đóng lưu trữ gọn sau 28 ngày.</span></div>
<div class="kv"><span class="k">Blameless micro-retrospective (postmortem mini không đổ lỗi)</span><span class="v">Bản ghi 1 trang chỉ nêu sự thật viết trong 24 giờ sau mỗi buổi phỏng vấn hoặc lần trượt để rút nhãn lỗi chuẩn và một bài tập 7 ngày.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Sửa thanh gỗ ngắn nhất trước:</strong> Trong mô hình giảng dạy có sàn điểm, chiến lược Vá nút thắt trước (<code>86,88%</code> qua Bậc 3, sàn <code>3,39</code>) vượt xa Cày vùng an toàn (<code>0,16%</code>, sàn <code>2,37</code>) và vượt cả Chia đều (<code>79,74%</code>, sàn <code>3,23</code>) với cùng đúng quỹ 12 giờ/tuần.</li>
<li><strong>Ghép vá nút thắt với nộp đơn thật có cổng kiểm:</strong> Không chờ đủ 90 ngày mới nộp đơn đầu tiên, nhưng cũng không đốt cổng Bậc 3 ngay Ngày 1 — mở Đợt 1 (Bậc 1) ngay trong lúc vá nút thắt #1/#2 cho cổng Ngày 30 và Ngày 60.</li>
<li><strong>Bảo vệ chất lượng bằng chốt chặn lịch cứng:</strong> Giữ trần tối đa 2 đơn/tuần, khoanh tuần cấm nộp lúc thi cử/OJT gấp, nhắn xin giới thiệu nội bộ trước ít nhất 7 ngày và luôn xác minh thời gian chờ nộp lại theo nguồn chính thức.</li>
<li><strong>Gỡ lỗi phễu tuyển dụng như gỡ hệ thống production:</strong> Ghim đúng phiên bản CV đã gửi, giữ nhịp tim 14 ngày cho mọi đơn đang mở, và khoanh chính xác phễu đang rò ở Chặng 1 (CV/kênh), Chặng 2 (OA) hay Chặng 3 (vòng trực tiếp) trước khi đổi cách làm.</li>
<li><strong>Biến mọi lời từ chối thành dữ liệu đo lường:</strong> Viết postmortem mini không đổ lỗi trong 24 giờ (sự thật → tối đa 2 nhãn lỗi → 1 bài tập 7 ngày đo được) và phòng bẫy mã độc recruiter giả bằng cách chỉ chạy kho bài test lạ trong container cô lập.</li>
<li><strong>Chúc mừng bạn đã hoàn thành trọn vẹn khoá Phỏng vấn Big Tech &amp; Công ty Khu vực!</strong> Hãy giữ bộ máy 90 ngày này quay đều, bám tiếp các lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a> và <a href="/roadmap/ai-engineer">AI Engineer</a>, rồi quay lại chạy chu kỳ 90 ngày thứ hai ở nhánh ML/AI ngay khi bạn hoàn thành các khoá AI sắp tới.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire (Trang chính thức)</span><span class="lc-sub">Tài liệu chính thức về quy trình nộp đơn, bài đánh giá, phỏng vấn và tiêu chí tuyển của Amazon — luôn đối chiếu trước khi lên lịch Đợt 3.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Trang chính thức)</span><span class="lc-sub">Mô tả chính thức các bước duyệt hồ sơ, phỏng vấn chuẩn hoá và ra quyết định của Google để kế hoạch Đợt 3 bám đúng sự thật thay vì tin đồn.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips (Trang chính thức)</span><span class="lc-sub">Hướng dẫn chính thức từ Microsoft về chuẩn bị phỏng vấn, tư duy cầu tiến (growth mindset) và giao tiếp chuyên nghiệp suốt quá trình ứng tuyển.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Cổng tuyển dụng chính thức</span><span class="lc-sub">Cổng chính thức để kiểm tra vị trí Engineering/SRE đang mở, yêu cầu kỹ năng và thời điểm nộp cho lịch Đợt 2 của bạn.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Grab Careers — Cổng tuyển dụng chính thức</span><span class="lc-sub">Cổng chính thức của Grab cho vị trí kỹ sư khu vực và sinh viên/new grad — luôn kiểm mã Job ID và kênh nộp trực tiếp tại đây.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá Postmortem không đổ lỗi (Chính thức)</span><span class="lc-sub">Khung tư duy postmortem không đổ lỗi gốc được áp dụng trong bài cho bản rút kinh nghiệm 24 giờ sau mỗi buổi phỏng vấn thật.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức GitLab.com — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Ví dụ mẫu mực ngoài đời thật về cách tách sự thật khỏi sự đổ lỗi và biến một sự cố nặng thành danh sách hành động phòng ngừa đo được.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Phân tích tấn công chuỗi cung ứng Ultralytics (12/2024)</span><span class="lc-sub">Báo cáo sự cố chính thức giải thích vì sao tuyệt đối không chạy lệnh cài gói hay kho bài test take-home lạ ngoài container cô lập.</span></span>
</a>
</div>
`,
    },
  ],
};
