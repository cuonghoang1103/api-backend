/**
 * web-security — Chapter 11 — Capstone: break and fix an app / Chương 11 — Dự án cuối khoá: phá rồi vá một ứng dụng
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-01T11:55. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 11 — Capstone: break and fix an app|||Chương 11 — Dự án cuối khoá: phá rồi vá một ứng dụng",
  description: "App \"Đặt lịch phòng khám\" có 10 lỗ hổng cài sẵn.",
  lessons: [
    {
      title: "11.1 — Finding the ten vulnerabilities|||11.1 — Tìm mười lỗ hổng",
      slug: "sec-11-1-tim-lo",
      type: "LESSON",
      isFreePreview: true,
      description: "Áp dụng toàn bộ kỹ thuật từ Chương 0–10 để lập bản đồ, kiểm thử hộp xám, xác minh 10 lỗ hổng bảo mật cài sẵn trên ứng dụng đặt lịch phòng khám cục bộ và phân loại ưu tiên xử lý.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · Capstone: break and fix an app</span>
<h2>Finding ten real bugs takes a systematic hunt across every layer, not lucky guessing</h2>
<p class="lead">Across Chapters 0 through 10, you practised each security skill one topic at a time: injection, XSS, broken access control, sessions, headers, SSRF, secrets, supply chain, logging, checklists, scanners, and code review. In a real project, vulnerabilities never arrive neatly labelled by chapter — they hide side by side inside the same codebase. In this capstone opening lesson, you will audit a deliberately vulnerable local clinic-booking application (<strong>ClinicBook</strong>) on <code>127.0.0.1</code>, combine static surface mapping with ten live diagnostic checks to uncover all ten built-in vulnerabilities (<code>F01</code>&ndash;<code>F10</code>), verify how a hardened build closes every single one, and triage your findings so you are ready to fix them properly in <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a>.</p>

<h3>1. The clinic building inspection model — why random testing always misses bugs</h3>
<p>Imagine you are hired to inspect a brand-new medical clinic before opening day. If you walk straight to the front door, shake the handle, see that it locks, and sign off the inspection form, you will miss the unlocked side window into the records room, the sticky note with the pharmacy PIN taped to the reception monitor, the filing cabinet that lets any patient pull out their neighbour's chart, and the broken CCTV camera pointing at the ceiling. A trained inspector never tests at random. They walk the blueprint first, list every room and doorway, test each boundary with a written checklist, and record clear photographic evidence before calling the contractors.</p>
<p>Auditing a web application works the exact same way. Whether you are doing a final security pass on your SWP391 group project before defence week, reviewing an Express + PostgreSQL + Next.js service during your software engineering internship (OJT), or inheriting a legacy Spring Boot API, randomly typing test strings into one search box will catch at most one or two obvious bugs while leaving critical flaws untouched. You need a <strong>grey-box audit workflow</strong> (combining white-box source-code reading with black-box HTTP requests against a local running app) that sweeps every layer of the stack systematically.</p>
<p><strong>What if you rely on only one technique?</strong> Suppose you run only an automated HTTP scanner against ClinicBook. It will quickly flag missing security headers (<code>F06</code>) and maybe a noisy warning about a public doctor list, yet it will stay completely silent on cross-patient appointment reading (<code>F03</code>, because it does not know which patient owns appointment <code>#102</code>) and on stale tokens remaining valid after a password reset (<code>F05</code>, because it does not understand your account-lifecycle state). Conversely, if you read source files without running the server, you can easily miss runtime CORS reflection headers injected by middleware or reverse-proxy configuration. Combining <strong>surface mapping + static data-flow review + live HTTP diagnostics + triage</strong> closes those blind spots.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Threat &amp; asset scope</span><span class="lz-d">List what must be protected (patient medical notes, appointment ownership, admin roles, internal services, API keys) and who can call each endpoint (<a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Lesson 0.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Static surface map</span><span class="lz-d">Inventory every HTTP route, auth guard, client-facing config file, and dangerous sink (SQL, HTML, filesystem, outbound <code>fetch</code>, logs) before sending a single request.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Live diagnostic probes</span><span class="lz-d">Start the test app locally on <code>127.0.0.1</code> and run repeatable HTTP checks with two test accounts (<code>u-an</code> and <code>u-binh</code>) to prove each finding with concrete evidence.</span></div>
<div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Hardened re-verification</span><span class="lz-d">Verify that your audit checks accurately turn green only when root-cause controls exist — preventing weak checks that give false reassurance.</span></div>
<div class="lz-step"><span class="lz-k">Phase 5</span><span class="lz-t">Triage &amp; handoff</span><span class="lz-d">Separate confirmed vulnerabilities from false positives, rank them into remediation waves (<code>P0</code>/<code>P1</code>/<code>P2</code>), and hand off clean tickets for fixing (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a>) and CI regression tests (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</span></div>
</div>

<h3>2. The attacker's angle: real breaches and real student-project findings from missed layers</h3>
<p>Real-world security incidents rarely happen because a team ignored every single rule — they happen because an adversary found the <em>one</em> layer or endpoint the team forgot to audit:</p>
<ul>
<li><strong>Equifax (2017 &mdash; <code>CVE-2017-5638</code>, Apache Struts):</strong> Public post-incident reports documented how an unpatched web framework vulnerability on an internet-facing dispute portal exposed personal records at massive scale. One core lesson for developers is <strong>complete asset and entrypoint inventory</strong>: you cannot audit or patch endpoints and components you forgot were exposed (<a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Lesson 0.9</a>).</li>
<li><strong>Capital One (2019 &mdash; SSRF to cloud metadata):</strong> Public legal and technical analyses documented how a misconfigured web application allowed Server-Side Request Forgery (SSRF) against the cloud instance metadata service, enabling access to overly broad temporary credentials. This shows why auditing outbound URL fetchers (<code>F07</code>) and internal network boundaries matters even when login screens look solid (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>, mapped to <strong>A01:2025 Broken Access Control</strong>, formerly A10:2021).</li>
<li><strong>MOVEit Transfer (2023 &mdash; <code>CVE-2023-34362</code>, Progress Software):</strong> A critical SQL injection flaw in a widely used enterprise file-transfer application allowed unauthenticated database access. Even mature products can ship an unparameterized query when a single input path escapes review (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>, <strong>A05:2025 Injection</strong>, formerly A03:2021).</li>
</ul>

<div class="note-ct"><strong>Real patterns from a live student production project (same families as our 10 capstone bugs):</strong>
<ul>
<li><strong>Missing session version check after password change (found on live web &amp; mobile apps):</strong> Changing a password incremented <code>roleVersion</code> in the database, yet REST authentication and token-refresh handlers never compared the token's version against the database — leaving old sessions valid and refreshable for up to 30 days. Our ClinicBook defect <code>F05</code> reproduces this exact lifecycle blind spot.</li>
<li><strong>Third-party API key shipped to the browser:</strong> A GIF picker built a third-party key into the frontend bundle via <code>NEXT_PUBLIC_*</code>, exposing it to every visitor and breaking when the key changed until moved behind a backend proxy route. ClinicBook defect <code>F08</code> models this exact client-side secret leak.</li>
<li><strong>Unowned file key and unsafe upload type (caught during course authoring and reproduced in a local MinIO lab, no production exploitation observed):</strong> Two presigned upload routes signed client-supplied <code>ContentType</code> directly and a completion endpoint accepted an object key without checking ownership. Just like ClinicBook's <code>F03</code> (missing ownership check) and <code>F09</code> (unvalidated file path), trusting client-provided identifiers or paths breaks isolation.</li>
<li><strong>OAuth account merge keeping an unverified password (found by reading source code, not observed in production):</strong> Merging an OAuth login into an unverified email/password account marked the account verified without clearing the pre-set password. Only reading state transitions — not scanners — catches bugs like this.</li>
</ul>
</div>

<h3>3. Anatomy of ClinicBook: the four layers and ten hidden vulnerabilities</h3>
<p>Before touching the terminal, look at the architecture of our capstone target — <strong>ClinicBook</strong>, a simplified Node.js + SQLite clinic appointment portal where patients browse doctors, book appointments, update their profile, view receipts, and leave notes for their doctor. Its attack surface spans four architectural layers:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Browser &amp; Edge</span><span class="lz-v">Public client configuration (<code>/api/public-config</code>), HTTP security headers, CORS policy, and HTML schedule rendering (<code>/doctor/schedule</code>). Defects hiding here: <code>F02</code> (Stored XSS), <code>F06</code> (CORS reflection + missing headers), <code>F08</code> (leaked API key).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Auth &amp; Access Control</span><span class="lz-v">Bearer token verification, password hashing, session revocation after password change, per-record ownership, and profile field updates. Defects hiding here: <code>F03</code> (IDOR/BOLA), <code>F04</code> (Mass assignment), <code>F05</code> (unrevoked session + fast unsalted hash).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Data, Files &amp; Outbound</span><span class="lz-v">SQLite doctor lookup, outbound avatar URL import, and receipt file retrieval from disk. Defects hiding here: <code>F01</code> (SQL injection), <code>F07</code> (SSRF), <code>F09</code> (Path traversal).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Observability &amp; Errors</span><span class="lz-v">Request logging pipeline and top-level exception handler. Defect hiding here: <code>F10</code> (raw <code>Authorization: Bearer</code> token logged + internal error stack returned in HTTP 500).</span></div>
</div>

<p>Notice how the ten built-in vulnerabilities intentionally span the full course syllabus — from Chapter 1 through Chapter 10 — and align cleanly with <strong>OWASP Top 10:2025</strong> (with 2021 cross-references where categories moved):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">F01 &middot; SQL Injection on <code>GET /api/doctors</code></div><div class="lz-nsub"><strong>A05:2025 Injection</strong> (formerly A03:2021) &middot; Chapter 1 (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1</a>) &mdash; <code>specialty</code> query parameter concatenated directly into SQL.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">F02 &middot; Stored XSS on <code>GET /doctor/schedule</code></div><div class="lz-nsub"><strong>A05:2025 Injection</strong> (formerly A03:2021) &middot; Chapter 2 (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">2.1</a>) &mdash; Patient note rendered into HTML without escaping or CSP.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">F03 &middot; IDOR / BOLA on <code>GET /api/appointments/:id</code></div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Chapter 3 (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1</a>) &mdash; Authenticated patient reads another patient's private appointment note.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">F04 &middot; Mass Assignment on <code>PATCH /api/profile</code></div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Chapter 3 (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">3.3</a>) &mdash; Client-supplied <code>role</code> updates the user's privilege level.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">F05 &middot; Missing Session Revocation &amp; Fast Unsalted Hash</div><div class="lz-nsub"><strong>A07:2025 Authentication Failures</strong> &amp; <strong>A04:2025 Cryptographic Failures</strong> &middot; Chapter 4 (<a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">4.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">4.3</a>) &mdash; Plain SHA-256 hash; old token stays valid after password change.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">F06 &middot; Permissive CORS Reflection &amp; Missing Headers</div><div class="lz-nsub"><strong>A02:2025 Security Misconfiguration</strong> &middot; Chapter 5 (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">5.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>) &mdash; Arbitrary <code>Origin</code> reflected with credentials; no CSP or <code>nosniff</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">F07 &middot; SSRF on <code>POST /api/clinic/import-avatar</code></div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> (formerly A10:2021 SSRF) &middot; Chapter 6 (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">6.1</a>) &mdash; Server fetches unvalidated URLs including internal loopback services.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">F08 &middot; Client-Side Secret Leak in <code>/api/public-config</code></div><div class="lz-nsub"><strong>A02:2025 Security Misconfiguration</strong> &middot; Chapter 7 (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">7.4</a>) &mdash; Internal SMS API key exposed to unauthenticated browsers.</div></div></div>
<div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">F09 &middot; Path Traversal on <code>GET /api/receipts</code></div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Chapter 1 (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3</a>) &mdash; Relative file parameter escapes the <code>receipts/</code> folder.</div></div></div>
<div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">F10 &middot; Sensitive Token Logged &amp; Verbose 500 Errors</div><div class="lz-nsub"><strong>A09:2025 Security Logging and Alerting Failures</strong> &amp; <strong>A10:2025 Mishandling of Exceptional Conditions</strong> &middot; Chapter 9 (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1</a>) &mdash; Raw Bearer tokens captured in logs and stack traces returned in 500 JSON.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — stopping the audit as soon as you find one "big" bug.</strong> Beginners often spot SQL injection on route #1, celebrate, write a quick note, and stop reading the rest of the codebase. In real engineering teams and capstone assessments, finding 1 out of 10 bugs means 9 vulnerabilities still ship to production. Always finish your full surface map and work through every single layer before switching into fix mode.</p></div>

<h3>4. Hands-on Step 1: Static surface mapping before running the app</h3>
<div class="callout warn"><strong>Ethics &amp; safety rule (read before running any demo):</strong> Every script in this lesson runs strictly locally on your own machine against temporary folders created in your OS temp directory or a local HTTP server bound exclusively to <code>127.0.0.1</code> (loopback) with an in-memory SQLite database, and tears everything down inside <code>finally</code>. Never run security probes, scanners, or diagnostic checks against any website, school portal, API, or server you do not own or have explicit written permission to test.</div>

<p>Your first move on an unfamiliar app is <strong>static surface mapping</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Lesson 10.3</a>). Instead of guessing URLs, extract every route, see which ones carry <code>requireAuth</code>, and flag source-to-sink patterns to build a focused review queue. Note a small Node.js detail used below: <code>fs.mkdtempSync(path.join(os.tmpdir(), 'clinic-map-'))</code> creates a fresh isolated directory in your OS temp folder so our demo never leaves clutter in your project, and <code>src.matchAll(ROUTE_RE)</code> returns an iterator over every regex match in a file.</p>
<p>Run Demo 1 on Node 22+ (macOS, Linux, or Windows) with <code>node chay/sec-11-1-tim-lo/01-clinic-surface-map.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-1-tim-lo/01-clinic-surface-map.mjs</span>
<span class="tok-comment">// Static reconnaissance: builds a mini ClinicBook snapshot in a temp folder</span>
<span class="tok-comment">// and maps endpoints, auth guards, and high-priority source-to-sink signals.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROUTE_RE = /router&#92;.(get|post|put|patch|delete)&#92;(&#92;s*'([^']+)'&#92;s*,&#92;s*([^)]*)&#92;)/g;
const RULES = [
  { id: 'SQL_CONCAT', label: 'SQL string concatenation', re: /SELECT[&#92;s&#92;S]*&#92;+&#92;s*[a-zA-Z0-9_.]+/ },
  { id: 'RAW_HTML', label: 'Unescaped HTML concat in res.send', re: /res&#92;.send&#92;(.*&lt;li/ },
  { id: 'NO_OWNER_FILTER', label: 'Record lookup by :id without owner filter', re: /WHERE id = &#92;?/ },
  { id: 'BODY_SPREAD', label: 'Direct req.body spread (mass assignment)', re: /&#92;.&#92;.&#92;.req&#92;.body/ },
  { id: 'LOG_SECRET', label: 'Sensitive field logged to stdout', re: /console&#92;.log&#92;([^)]*password/ },
  { id: 'RAW_FETCH', label: 'Outbound fetch with user-supplied URL', re: /fetch&#92;(&#92;s*req&#92;.body&#92;./ },
  { id: 'CLIENT_SECRET', label: 'Secret key in public client config', re: /NEXT_PUBLIC_.*KEY/ },
  { id: 'RAW_PATH_JOIN', label: 'path.join with raw req.query parameter', re: /path&#92;.join&#92;([^)]*req&#92;.query&#92;./ }
];

<span class="tok-comment">// Walks tempRoot, extracts route metadata and line-level review signals,</span>
<span class="tok-comment">// then removes tempRoot cleanly in finally { fs.rmSync(tempRoot, { recursive: true, force: true }); }</span></code></pre>

<div class="out">=== CLINICBOOK STATIC SURFACE MAP (5 FILES) ===

[1] Endpoint &amp; Auth Inventory:
  - GET    /doctor/schedule             | requireAuth            | src/routes/appointments.js
  - GET    /api/appointments/:id        | requireAuth            | src/routes/appointments.js
  - GET    /api/doctors                 | PUBLIC (verify intent) | src/routes/doctors.js
  - POST   /api/clinic/import-avatar    | requireAuth            | src/routes/files.js
  - GET    /api/receipts                | requireAuth            | src/routes/files.js
  - PATCH  /api/profile                 | requireAuth            | src/routes/users.js
  - POST   /api/auth/login              | PUBLIC (verify intent) | src/routes/users.js

[2] Source-to-Sink Review Queue (8 high-priority signals):
  - [CLIENT_SECRET] src/config/publicConfig.js:4 -&gt; Secret key in public client config
  - [RAW_HTML] src/routes/appointments.js:8 -&gt; Unescaped HTML concat in res.send
  - [NO_OWNER_FILTER] src/routes/appointments.js:13 -&gt; Record lookup by :id without owner filter
  - [SQL_CONCAT] src/routes/doctors.js:7 -&gt; SQL string concatenation
  - [RAW_FETCH] src/routes/files.js:8 -&gt; Outbound fetch with user-supplied URL
  - [RAW_PATH_JOIN] src/routes/files.js:14 -&gt; path.join with raw req.query parameter
  - [BODY_SPREAD] src/routes/users.js:7 -&gt; Direct req.body spread (mass assignment)
  - [LOG_SECRET] src/routes/users.js:13 -&gt; Sensitive field logged to stdout

Next step: verify each static signal + runtime headers/CORS/errors against 127.0.0.1.</div>

<p>Read that output carefully. In under one second, static surface mapping uncovered <strong>8 strong signals</strong> across 5 files — AND notice what it did <em>not</em> see yet: HTTP response headers / CORS reflection (<code>F06</code>), runtime error stack leaks (<code>F10</code> part 2), and whether a token stays accepted after password change (<code>F05</code>). That proves why Phase 2 (static mapping) must always be paired with Phase 3 (live runtime diagnostics)!</p>

<h3>5. Hands-on Step 2: Confirming all 10 vulnerabilities on the local ClinicBook server</h3>
<p>Now let's start the intentionally vulnerable ClinicBook server locally on <code>127.0.0.1:18571</code> using built-in <code>node:http</code> and <code>node:sqlite</code> (<code>DatabaseSync</code> works without extra flags on Node &ge; 22.13 / 23.4, printing a normal <code>ExperimentalWarning</code>; on Node 22.5&ndash;22.12 pass <code>--experimental-sqlite</code>). Instead of guessing in the dark, Demo 2 runs ten structured, harmless diagnostic checks — one for each finding <code>F01</code>&ndash;<code>F10</code> — using two seeded patient accounts (<code>u-an</code> owning appointment <code>#101</code>, and <code>u-binh</code> owning appointment <code>#102</code>) and an isolated temporary receipts directory.</p>
<p>Run <code>node chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs (core diagnostic checks on 127.0.0.1:18571)</span>
<span class="tok-comment">// Starts the vulnerable ClinicBook server in memory, tests F01..F10 with benign probes,</span>
<span class="tok-comment">// prints structured evidence for every finding, and shuts down cleanly in finally.</span>
const tokenAn = signToken({ sub: 'u-an', role: 'patient', ver: 1 });
const authAn = { Authorization: &#96;Bearer &#36;{tokenAn}&#96;, 'Content-Type': 'application/json' };

<span class="tok-comment">// F01: Single quote checks if SQL string concatenation breaks the query parser</span>
const r01 = await fetch(&#96;&#36;{BASE}/api/doctors?specialty=cardiology'&#96;);

<span class="tok-comment">// F02: Benign custom tag checks if doctor schedule renders patient notes unescaped</span>
<span class="tok-comment">// (Also checks GET /doctor/schedule without a token to test whether static requireAuth holds at runtime)</span>
await fetch(&#96;&#36;{BASE}/api/appointments/note&#96;, {
  method: 'POST', headers: authAn, body: JSON.stringify({ note: 'Checkup &lt;audit-marker-x2&gt;' })
});
const r02 = await fetch(&#96;&#36;{BASE}/doctor/schedule&#96;);
const html02 = await r02.text();

<span class="tok-comment">// F03: u-an requests u-binh's appointment #102 (IDOR/BOLA check)</span>
const r03 = await fetch(&#96;&#36;{BASE}/api/appointments/102&#96;, { headers: authAn });

<span class="tok-comment">// F04: u-an sends extra "role": "admin" field to PATCH /api/profile (mass assignment)</span>
const r04 = await fetch(&#96;&#36;{BASE}/api/profile&#96;, {
  method: 'PATCH', headers: authAn, body: JSON.stringify({ role: 'admin' })
});

<span class="tok-comment">// F05: Change password increments session_version, then test old token + inspect DB password_hash</span>
await fetch(&#96;&#36;{BASE}/api/auth/change-password&#96;, { method: 'POST', headers: authAn });
const r05 = await fetch(&#96;&#36;{BASE}/api/me&#96;, { headers: authAn });
const row05 = db.prepare('SELECT password_hash FROM users WHERE id = ?').get('u-an');
const expectedSha256 = crypto.createHash('sha256').update('ClinicPass123!').digest('hex');
const isUnsaltedSha256 = row05?.password_hash === expectedSha256;

<span class="tok-comment">// F06..F10: Check CORS reflection + security headers, internal loopback avatar fetch (SSRF),</span>
<span class="tok-comment">// /api/public-config key leak, relative receipt filename traversal, raw Bearer log capture, and 500 stackLine.</span></code></pre>

<div class="out">=== CLINICBOOK VULNERABLE AUDIT (http://127.0.0.1:18571) ===
[VULN] F01 | A05:2025     | SQL Injection (Unparameterized Query)
       Evidence: HTTP 500 error="unrecognized token: "'cardiology''""
[VULN] F02 | A05:2025     | Stored XSS (Unescaped HTML Render)
       Evidence: HTTP 200 (no auth); raw &lt;audit-marker-x2&gt; rendered unescaped
[VULN] F03 | A01:2025     | IDOR / BOLA (Cross-Patient Record Read)
       Evidence: u-an read appt#102 owner=u-binh note="Private allergy history"
[VULN] F04 | A01:2025     | Mass Assignment (Client Mutated Role)
       Evidence: u-an role after PATCH = "admin"
[VULN] F05 | A07:2025     | Auth/Session Flaw (No Revocation + Fast Hash)
       Evidence: HTTP 200 tokenVer=1 vs dbVer=2; db hash matches unsalted SHA-256=true (len=64)
[VULN] F06 | A02:2025     | CORS Reflection + Missing Security Headers
       Evidence: ACAO=https://untrusted.example ACAC=true CSP=MISSING nosniff=MISSING
[VULN] F07 | A01:2025     | SSRF (Unvalidated Outbound Fetch)
       Evidence: Server fetched internal endpoint: {"service":"internal-billing-node","status":"internal-only"}
[VULN] F08 | A02:2025     | Client-Side Secret Exposure
       Evidence: Exposed key prefix=sms_live_dem...
[VULN] F09 | A01:2025     | Path Traversal (Escaped Receipts Dir)
       Evidence: Read outside receipts/: "INTERNAL_CLINIC_CONFIG_SAMPLE"
[VULN] F10 | A09/A10:2025 | Leaky Logs + Verbose 500 Error Details
       Evidence: Bearer in logs=true; 500 stackLine="Error: unrecognized token: "'cardiology''" -&gt; at Server.&lt;anonymous&gt; (chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs:115:25)"

Summary: 10/10 vulnerabilities confirmed on local ClinicBook app.</div>

<p>Every single one of the ten findings now has <strong>reproducible, objective evidence</strong> — exact HTTP status code, exact route, exact OWASP Top 10:2025 mapping, and exact symptom. Notice four crucial details in that output that real auditors look for:</p>
<ul>
<li><strong>Why a single quote caused HTTP 500 in <code>F01</code> (the concatenated SQL query):</strong> The vulnerable handler builds SQL by string concatenation: <code>"SELECT id, full_name, specialty FROM doctors WHERE specialty = '" + spec + "'"</code>. When <code>spec</code> is <code>cardiology'</code>, the resulting query sent to SQLite becomes:<br>
<code>SELECT id, full_name, specialty FROM doctors WHERE specialty = 'cardiology''</code><br>
That extra quote closes the string literal early and leaves an unmatched trailing quote, causing SQLite's parser to throw <code>unrecognized token: "'cardiology''"</code> and hit the server's 500 <code>catch</code> block — proving that raw user input went straight into the SQL parser as executable syntax instead of being bound as data.</li>
<li><strong>One response can reveal two bugs at once (<code>F01</code> + <code>F10</code>):</strong> That same 500 response returned JSON containing both <code>error</code> and <code>stackLine</code> — look directly at the <code>F10</code> line in the output above: <code>500 stackLine="Error: unrecognized token: "'cardiology''" -&gt; at Server.&lt;anonymous&gt; (chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs:115:25)"</code>. Leaking internal SQL messages and exact server file paths/line numbers helps attackers map your stack and craft follow-up payloads.</li>
<li><strong>Static map &ne; runtime reality (<code>F02</code> on <code>GET /doctor/schedule</code>):</strong> Remember that Demo 1's static map reported <code>requireAuth</code> on <code>GET /doctor/schedule</code>, yet Demo 2's live probe returned <code>HTTP 200 (no auth)</code> because the running server route omitted the <code>if (!session)</code> guard! In real codebases, stale router snapshots, miswired middleware, or refactor drift cause this exact gap — which is why you must always verify static auth inventories with live unauthenticated requests. Also notice how using a benign custom marker (<code>&lt;audit-marker-x2&gt;</code>) proves missing HTML escaping cleanly without breaking the test page.</li>
<li><strong>HTTP probes alone cannot prove password-hashing strength (<code>F05</code>):</strong> Calling <code>/api/me</code> with the old token proves missing session revocation (<code>tokenVer=1 vs dbVer=2</code>), while proving the weak unsalted SHA-256 hash requires a grey-box database check — reading <code>users.password_hash</code> and verifying it equals plain <code>sha256('ClinicPass123!')</code> hex (<code>len=64</code>).</li>
</ul>

<h3>6. Hands-on Step 3: Verifying that our audit checks recognize a hardened build</h3>
<p>How do you know your audit checks are trustworthy — and not stuck reporting false positives or false negatives? Run the <em>exact same</em> 10 diagnostic checks against a hardened preview build on <code>127.0.0.1:18572</code> (we will dive deep into every root-cause fix and refactoring pattern in <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a>, and turn these into permanent <code>node:test</code> CI suites in <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>). Notice a helpful Node.js cryptography pattern used in Demo 3: <code>crypto.timingSafeEqual(a, b)</code> compares two equal-length <code>Buffer</code> values in constant time so signature comparison does not leak timing differences, and <code>crypto.scryptSync(password, salt, 32)</code> applies a slow memory-hard key derivation function with a per-user random salt instead of fast unsalted SHA-256.</p>
<p>Run <code>node chay/sec-11-1-tim-lo/03-clinic-hardened-verify.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-1-tim-lo/03-clinic-hardened-verify.mjs (key server-side controls preview)</span>
<span class="tok-comment">// Re-runs the exact same 10 audit probes against hardened ClinicBook on 127.0.0.1:18572.</span>
function verifyTokenSafe(token, db) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  const user = db.prepare('SELECT id, role, session_version FROM users WHERE id = ?').get(claims.sub);
  <span class="tok-comment">// Rejects revoked tokens immediately when session_version changed (F05)</span>
  if (!user || user.session_version !== claims.ver) return null;
  return user;
}

<span class="tok-comment">// F01: db.prepare('SELECT ... WHERE specialty = ?').all(spec)</span>
<span class="tok-comment">// F02: Require doctor session (401/403) + escapeHtml(r.note) + CSP header</span>
<span class="tok-comment">// F03: WHERE id = ? AND owner_id = ? (403 Forbidden if not owned)</span>
<span class="tok-comment">// F04: Allow-list displayName only; ignore role</span>
<span class="tok-comment">// F05: Reject stale session_version + store salted scrypt password hashes</span>
<span class="tok-comment">// F06: Exact ALLOWED_ORIGINS + CSP + X-Content-Type-Options: nosniff + X-Frame-Options: DENY</span>
<span class="tok-comment">// F07: https: + ALLOWED_AVATAR_HOSTS allow-list</span>
<span class="tok-comment">// F08: Public config omits internal SMS key</span>
<span class="tok-comment">// F09: Strict basename regex + path.resolve(receiptsDir, file).startsWith(receiptsDir + path.sep)</span>
<span class="tok-comment">// F10: Log auth=[REDACTED] + generic 500 error body</span></code></pre>

<div class="out">=== CLINICBOOK HARDENED RE-VERIFICATION (http://127.0.0.1:18572) ===
[SECURE] F01 | HTTP 200 rows=0
[SECURE] F02 | Unauth HTTP 401; doctor view HTML-escaped
[SECURE] F03 | HTTP 403 Forbidden on cross-patient read
[SECURE] F04 | Role preserved as "patient"
[SECURE] F05 | HTTP 401 stale token rejected; salted scrypt hash=true
[SECURE] F06 | Untrusted CORS blocked + CSP &amp; nosniff present
[SECURE] F07 | HTTP 400 internal host blocked
[SECURE] F08 | Public keys=clinicName,smsEnabled
[SECURE] F09 | HTTP 400 traversal filename rejected
[SECURE] F10 | Raw Bearer in logs=false; [REDACTED] present=true

Summary: 10/10 hardened verification checks passed.</div>

<p>Compare the two outputs side by side: <code>10/10 VULN</code> on the vulnerable ClinicBook build versus <code>10/10 SECURE</code> on the hardened preview. That contrast confirms your audit harness has strong signal — zero flaky checks, clear pass/fail criteria, and immediate verification value once you start patching in <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a>.</p>

<h3>7. Hands-on Step 4: Triaging findings and filtering out false positives</h3>
<p>Finding vulnerabilities is only half the audit job. When a real team finishes an assessment, they rarely fix all ten tickets in random order — and they always have a few noisy scanner alerts mixed in. <strong>Triage</strong> (ranking confirmed issues by exploitability and impact while discarding false positives) ensures engineers fix internet-facing, high-impact bugs first instead of wasting an afternoon on harmless warnings.</p>
<p>Demo 4 (pure Node.js, zero network needed) scores our 10 confirmed findings alongside 2 typical scanner false positives (<code>Math.random()</code> used purely for a UI spinner color, and a scanner complaining that a public clinic doctor directory does not require login). Notice how unauthenticated exposure (<code>authRequired: false</code>) adds an exposure bonus, lifting externally reachable flaws higher in the queue. Run <code>node chay/sec-11-1-tim-lo/04-clinic-triage-score.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-1-tim-lo/04-clinic-triage-score.mjs (triage priority function)</span>
function computePriority(item) {
  if (!item.confirmed) return { severity: 'FALSE_POSITIVE', score: 0, wave: 'Skip (document rationale)' };
  const impactScore = { critical: 4, high: 3, medium: 2, low: 1 }[item.dataImpact] || 1;
  <span class="tok-comment">// Unauthenticated endpoints increase urgency because anyone on the internet can hit them</span>
  const exposureBonus = item.authRequired ? 0 : 1;
  const score = impactScore + exposureBonus;
  if (score &gt;= 4) return { severity: 'P0-CRITICAL', score, wave: 'Wave 1 (Fix immediately)' };
  if (score === 3) return { severity: 'P1-HIGH', score, wave: 'Wave 2 (Fix before release)' };
  return { severity: 'P2-MEDIUM', score, wave: 'Wave 3 (Hardening sprint)' };
}</code></pre>

<div class="out">=== CLINICBOOK AUDIT TRIAGE &amp; REMEDIATION QUEUE ===

Confirmed vulnerabilities (10):
  - [P0-CRITICAL] F01 | A05:2025     | SQL Injection on GET /api/doctors -&gt; Wave 1 (Fix immediately)
  - [P0-CRITICAL] F02 | A05:2025     | Stored XSS on GET /doctor/schedule -&gt; Wave 1 (Fix immediately)
  - [P0-CRITICAL] F04 | A01:2025     | Mass Assignment on PATCH /api/profile -&gt; Wave 1 (Fix immediately)
  - [P0-CRITICAL] F08 | A02:2025     | Client-Side SMS API Key in /api/public-config -&gt; Wave 1 (Fix immediately)
  - [P0-CRITICAL] F09 | A01:2025     | Path Traversal on GET /api/receipts -&gt; Wave 1 (Fix immediately)
  - [P1-HIGH    ] F03 | A01:2025     | IDOR/BOLA on GET /api/appointments/:id -&gt; Wave 2 (Fix before release)
  - [P1-HIGH    ] F05 | A07:2025     | Unrevoked Session + Fast SHA-256 Password Hash -&gt; Wave 2 (Fix before release)
  - [P1-HIGH    ] F06 | A02:2025     | Permissive CORS + Missing Security Headers -&gt; Wave 2 (Fix before release)
  - [P1-HIGH    ] F07 | A01:2025     | SSRF on POST /api/clinic/import-avatar -&gt; Wave 2 (Fix before release)
  - [P1-HIGH    ] F10 | A09/A10:2025 | Bearer Token Logged + 500 Stack Trace Exposed -&gt; Wave 2 (Fix before release)

Filtered out as False Positives (2):
  - [FALSE_POS  ] FP1 | Scanner warning: Math.random() used for UI spinner color
  - [FALSE_POS  ] FP2 | Scanner warning: GET /api/doctors is public

Triage summary: P0=5, P1=5, P2=0, FalsePositives=2.</div>

<p>Notice two key scoring decisions in that output. First, <code>F02</code> landed in <code>P0-CRITICAL</code> because our live probe proved <code>GET /doctor/schedule</code> is reachable without a session (<code>authRequired: false</code>) even though Demo 1's static map listed <code>requireAuth</code> — always score based on <em>verified runtime behavior</em>, not assumptions from a static diagram. Second, <code>F06</code> and <code>F10</code> moved into <code>P1-HIGH</code> because both sit on unauthenticated endpoints, while <code>FP1</code> and <code>FP2</code> are documented with a clear rationale rather than silently deleted.</p>
<div class="callout warn"><strong>Important caveat — teaching formula vs. real-world triage:</strong> This two-variable formula (<code>impactScore + exposureBonus</code>) is strictly a <em>simplified teaching model</em> to illustrate how unauthenticated exposure lifts urgency. In real security teams, vulnerabilities are scored with <strong>CVSS</strong> combined with real exploitability and data-sensitivity context: on a live clinic system, <strong>SSRF reaching an internal billing or cloud metadata service (<code>F07</code>)</strong> and <strong>IDOR/BOLA exposing another patient's medical records (<code>F03</code>)</strong> are typically escalated to <strong><code>P0-CRITICAL</code></strong> even though they require a basic patient login (any stranger can self-register as a patient, and health data is strictly regulated). (In <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4</a>, you will package this triage table and context into a formal security report.)</div>

<h3>8. Right way to audit vs. incomplete habits people think are enough</h3>
<p>When auditing your own project or a capstone app, watch out for these six common shortcuts that feel productive while quietly missing real bugs:</p>

<table>
<thead>
<tr><th>Audit area</th><th>Incomplete habit (feels enough, misses bugs)</th><th>Right way (catches real issues reliably)</th></tr>
</thead>
<tbody>
<tr><td><strong>Access control (<code>F03</code>, <code>F04</code>)</strong></td><td>Testing only with one admin account or checking that logged-out requests return <code>401</code>.</td><td>Always test with <strong>two standard accounts</strong> (<code>u-an</code> and <code>u-binh</code>) to verify cross-user reads/writes return <code>403</code>, and send unexpected privilege fields (<code>role</code>) on update endpoints.</td></tr>
<tr><td><strong>Input &amp; injection (<code>F01</code>, <code>F02</code>, <code>F09</code>)</strong></td><td>Testing only the main login form and trusting ORM/framework defaults everywhere else.</td><td>Grep every raw SQL helper, HTML template concatenation, and filesystem path join across the entire codebase, then verify each one with a benign diagnostic marker.</td></tr>
<tr><td><strong>Session lifecycle (<code>F05</code>)</strong></td><td>Checking only that login returns a signed JWT and invalid signatures return <code>401</code>.</td><td>Test state transitions: keep the old token, call change-password or role-change, and verify the old token and refresh flow are rejected immediately.</td></tr>
<tr><td><strong>Config &amp; secrets (<code>F06</code>, <code>F08</code>)</strong></td><td>Checking only <code>.env</code> is in <code>.gitignore</code> without scanning Git history (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">see Lesson 7.2</a>) or inspecting browser responses and built assets.</td><td>Inspect actual HTTP response headers (with an untrusted <code>Origin</code> header), scan Git history (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>), and check public config endpoints / frontend bundles for leaked keys (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>).</td></tr>
<tr><td><strong>Outbound &amp; file paths (<code>F07</code>, <code>F09</code>)</strong></td><td>Checking only that a valid happy-path URL or filename works.</td><td>Test internal loopback URLs (<code>127.0.0.1</code>) on URL fetchers and relative parent segments (<code>../</code>) on file-download routes inside an isolated local lab.</td></tr>
<tr><td><strong>Logs &amp; error paths (<code>F10</code>)</strong></td><td>Auditing only HTTP <code>200</code> success responses and never checking stdout/log output.</td><td>Deliberately trigger a safe validation/parser error in your local lab to inspect the 500 JSON payload AND inspect captured server logs for raw <code>Authorization</code>, cookies, or passwords.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — auditing only with a single test user ("happy-path blindness").</strong> If you log in as <code>u-an</code> and request <code>GET /api/appointments/101</code>, everything looks normal: <code>200 OK</code>, An's own record. You will <strong>never</strong> discover an IDOR/BOLA vulnerability like <code>F03</code> unless you seed a second user (<code>u-binh</code>, record <code>#102</code>) and actively verify that <code>u-an</code> is blocked from reading, modifying, or deleting <code>u-binh</code>'s resources.</p></div>

<h3>9. What about Spring Boot / Java? — and advanced audit edge cases</h3>
<p>If your internship or university project uses <strong>Spring Boot 3 / Java</strong> instead of Express, the exact same 10 vulnerabilities exist — only the syntax changes! When auditing a Spring Boot ClinicBook controller, your eyes should immediately check five annotations and sinks: native SQL strings in <code>@Query</code> or <code>JdbcTemplate</code> (<code>F01</code>), Thymeleaf <code>th:utext</code> instead of <code>th:text</code> (<code>F02</code>), missing ownership checks or <code>@PreAuthorize</code> on <code>@GetMapping("/{id}")</code> (<code>F03</code>), binding JPA entities directly in <code>@RequestBody</code> instead of a dedicated Java <code>record</code> DTO (<code>F04</code>), and overly broad CORS — such as <code>@CrossOrigin(origins = "*")</code>, or the exact Spring equivalent of <code>F06</code>'s origin reflection with credentials: <code>allowedOriginPatterns("*")</code> combined with <code>allowCredentials(true)</code> (since <code>origins = "*"</code> cannot be paired with credentials and browsers reject it) — alongside <code>server.error.include-stacktrace=always</code> (<code>F06</code>, <code>F10</code>).</p>
<p>Quick Java note for the snippet below: a Java <code>record</code> (e.g., <code>record ProfilePatchDto(...)</code>) is a concise immutable data class that automatically generates constructor and getter methods, guaranteeing that Spring deserializes <em>only</em> the fields declared in the record — blocking mass assignment cleanly; <code>@AuthenticationPrincipal Jwt jwt</code> injects the verified logged-in token claims directly into the controller method. <em>(This snippet is illustrative and is not executed in this Node.js lesson; it demonstrates the exact same audit checkpoints as Demo 3 above.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3 reference (not executed here; mirrors Demo 3 controls)</span>
<span class="tok-comment">// Audit checkpoint: look for DTO records, @AuthenticationPrincipal, and owner-scoped queries.</span>
<span class="tok-comment">// File 1: ProfilePatchDto.java</span>
public record ProfilePatchDto(
    @jakarta.validation.constraints.Size(min = 1, max = 60) String displayName
) {}

<span class="tok-comment">// File 2: ClinicAuditSafeController.java</span>
@org.springframework.web.bind.annotation.RestController
@org.springframework.web.bind.annotation.RequestMapping("/api")
public class ClinicAuditSafeController {
  private final AppointmentRepository appointments;
  private final UserService users;

  public ClinicAuditSafeController(AppointmentRepository appointments, UserService users) {
    this.appointments = appointments;
    this.users = users;
  }

  <span class="tok-comment">// F03 audit check: query filters by BOTH id AND jwt.getSubject() (ownerId)</span>
  @org.springframework.web.bind.annotation.GetMapping("/appointments/{id}")
  public AppointmentDto getOwnAppointment(
      @org.springframework.security.core.annotation.AuthenticationPrincipal
      org.springframework.security.oauth2.jwt.Jwt jwt,
      @org.springframework.web.bind.annotation.PathVariable Long id) {
    return appointments.findByIdAndOwnerId(id, jwt.getSubject())
        .orElseThrow(() -&gt; new org.springframework.web.server.ResponseStatusException(
            org.springframework.http.HttpStatus.FORBIDDEN));
  }

  <span class="tok-comment">// F04 audit check: accepts ProfilePatchDto (only displayName), never raw User entity</span>
  @org.springframework.web.bind.annotation.PatchMapping("/profile")
  public UserProfileDto patchProfile(
      @org.springframework.security.core.annotation.AuthenticationPrincipal
      org.springframework.security.oauth2.jwt.Jwt jwt,
      @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody ProfilePatchDto body) {
    return users.updateDisplayName(jwt.getSubject(), body.displayName());
  }
}</code></pre>

<p><strong>Three advanced audit edge cases that distinguish thorough reviewers (and come up in interviews):</strong></p>
<ol>
<li><strong>Vulnerability chaining (combining findings into a critical compromise):</strong> On paper, <code>F02</code> (Stored XSS on the doctor's schedule view) and missing CSP in <code>F06</code> look like separate tickets. Together, an unescaped patient note running <em>same-origin</em> inside a doctor's browser — with no CSP to block inline scripts or exfiltration and a token stored where JavaScript can read it (such as <code>localStorage</code>) or same-origin authenticated requests — lets the attacker read doctor-only records directly through the API (note: same-origin XSS does <em>not</em> need CORS). Permissive CORS in <code>F06</code> (reflecting arbitrary <code>Origin</code> headers with <code>Access-Control-Allow-Credentials: true</code>) enables a different, <em>cross-origin</em> chain: an attacker's page hosted on another origin can read authenticated ClinicBook API responses using the victim's cookies without needing XSS at all. Always ask during triage: <em>"If an attacker already has Finding A, what does Finding B unlock?"</em></li>
<li><strong>Sibling routes &amp; background jobs:</strong> Finding and verifying <code>F03</code> on <code>GET /api/appointments/:id</code> does not mean <code>DELETE /api/appointments/:id</code>, <code>GET /api/appointments/:id/pdf</code>, or a nightly cleanup cron job checks ownership. Always grep for every sibling route touching the same table.</li>
<li><strong>Silent failure modes (<code>A10:2025 Mishandling of Exceptional Conditions</code>):</strong> Sometimes an error handler fails <em>open</em> instead of failing closed — for example, a catch block around an authorization or Redis lookup that logs a warning and still calls <code>next()</code>. During an audit, inspect every <code>catch</code> block in auth and middleware files to confirm errors always deny access safely.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to rotate secrets you found in a real audit.</strong> In our local ClinicBook lab, <code>sms_live_demo_9f8e7d6c5b4a</code> is a harmless dummy string. On a real project, if your audit uncovers a real API key exposed in a public endpoint or Git history (<code>F08</code>), simply removing the line from code is <strong>not enough</strong> — anyone who cached the bundle or cloned the repo already has it. Mark key rotation as an immediate action right in the triage ticket (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>).</p></div>

<h3>How engineering teams do this at work</h3>
<ul>
<li><strong>Dedicated local/staging audit environments:</strong> Companies never run invasive diagnostics against live production databases. Teams spin up an ephemeral staging or Docker Compose environment with seeded synthetic test users (<code>patientA</code>, <code>patientB</code>, <code>doctorA</code>, <code>admin</code>) so every finding can be reproduced safely without touching real customer data.</li>
<li><strong>Layered tooling + human walkthrough:</strong> CI runs SAST (Semgrep/CodeQL), dependency scanning, and secret scanning on every Pull Request (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>), while engineers perform targeted grey-box walkthroughs before major releases (payments, healthcare records, multi-tenant permissions) to catch logic flaws like <code>F03</code>, <code>F04</code>, and <code>F05</code>.</li>
<li><strong>Evidence-first ticket hygiene:</strong> Every confirmed finding gets a reproducible local script or minimal HTTP request/response transcript, an OWASP category, a severity wave (<code>P0</code>/<code>P1</code>/<code>P2</code>), and a clear owner — never a vague chat message saying "the API looks insecure."</li>
<li><strong>Legal &amp; regulatory exposure on medical records:</strong> Patient clinical notes, allergy histories, and appointment details are classified as <em>sensitive personal / health data</em> under personal-data protection laws and healthcare privacy rules (such as Vietnam's personal-data protection regulations — the Personal Data Protection Law 91/2025/QH15 and Decree 356/2025/ND-CP — GDPR special-category health data in the EU, or HIPAA in the US). Leaking medical records triggers mandatory incident-reporting obligations to regulators and affected patients on tight statutory deadlines plus legal liability — which is why healthcare engineering teams treat cross-patient record leaks (<code>F03</code> IDOR/BOLA) and unauthenticated schedule exposure as <code>P0-CRITICAL</code> incidents, not routine backlog items.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"We give you a small web app with 10 hidden security issues and 45 minutes to audit it. Walk me through your strategy."</strong><br>
<em>Concise answer:</em> I start by defining the crown-jewel assets and roles, then build a quick static map of every route, auth middleware, config file, and dangerous sink (SQL, HTML rendering, filesystem paths, outbound HTTP, logs). Next, I run the app locally with two test accounts to test cross-user access control (IDOR, mass assignment, session revocation) alongside injection, headers/CORS, SSRF, secret exposure, and error/log leakage. Finally, I triage confirmed issues by exposure and impact while documenting any false positives.</li>
<li><strong>"Why do you need at least two non-admin test accounts when auditing a REST API?"</strong><br>
<em>Concise answer:</em> With only one user account, you can verify authentication (logged-out returns <code>401</code>), but you cannot detect Broken Object Level Authorization (IDOR/BOLA). You need User A's token requesting User B's record IDs, file keys, and update endpoints to prove the server enforces per-record ownership rather than just checking whether a user is logged in.</li>
<li><strong>"During a security audit, your scanner flags 15 warnings, including <code>Math.random()</code> in a UI animation. How do you handle it?"</strong><br>
<em>Concise answer:</em> I verify each alert against its actual security context. Because a UI animation color is not a cryptographic secret or session token, I mark it as a false positive with a brief documented rationale so the team focuses remediation capacity on confirmed high-impact issues like SQL injection, access-control bypasses, or leaked secrets.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four local scripts in sequence and inspect every output line: <code>node chay/sec-11-1-tim-lo/01-clinic-surface-map.mjs</code>, <code>node chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs</code>, <code>node chay/sec-11-1-tim-lo/03-clinic-hardened-verify.mjs</code>, and <code>node chay/sec-11-1-tim-lo/04-clinic-triage-score.mjs</code>.</li>
<li>Look back at the output of <code>01-clinic-surface-map.mjs</code> versus <code>02-clinic-vuln-audit.mjs</code>: list in a short note which of the 10 vulnerabilities (<code>F01</code>&ndash;<code>F10</code>) were spotted statically, and which ones only showed up during live HTTP runtime checks (and why).</li>
<li>Make a local copy of <code>chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs</code> and add a dedicated 11th diagnostic check (<code>F11</code> — Missing Authentication on <code>GET /doctor/schedule</code>, <code>A01:2025</code>): formally verify the static-vs-runtime discrepancy we uncovered (Demo 1 reported <code>requireAuth</code>, yet Demo 2's server lacked <code>if (!session)</code>) by calling <code>GET /doctor/schedule</code> with no <code>Authorization</code> header and asserting that it leaks patient names and notes with <code>HTTP 200</code>.</li>
<li>Update a local copy of <code>chay/sec-11-1-tim-lo/04-clinic-triage-score.mjs</code> to include your new <code>F11</code> finding (<code>authRequired: false</code>, <code>dataImpact: 'high'</code>) and confirm it lands in <code>Wave 1 (P0-CRITICAL)</code> alongside <code>F02</code>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts run cleanly on your machine (<code>10/10 VULN</code> in Demo 2, <code>10/10 SECURE</code> in Demo 3), you have written down the static-vs-runtime gap, and your local copy confirms <code>F11</code> as <code>P0-CRITICAL</code> — ready for deep root-cause fixing in <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Grey-box audit</span><span class="v">An audit method combining source-code inspection (white-box) with live HTTP diagnostic requests against a running local app (black-box).</span></div>
<div class="kv"><span class="k">Attack surface map</span><span class="v">A complete inventory of every endpoint, auth guard, client-facing config, and dangerous sink in an application before testing begins.</span></div>
<div class="kv"><span class="k">IDOR / BOLA</span><span class="v">Broken Object Level Authorization — accessing another user's record (such as appointment <code>#102</code>) because the server forgot to verify ownership.</span></div>
<div class="kv"><span class="k">Mass assignment</span><span class="v">Accepting raw client JSON properties into a database update without an allow-list, letting callers alter protected fields like <code>role</code>.</span></div>
<div class="kv"><span class="k">SSRF</span><span class="v">Server-Side Request Forgery — tricking a server into fetching an unvalidated URL, such as an internal billing or cloud metadata endpoint.</span></div>
<div class="kv"><span class="k">Path traversal</span><span class="v">Escaping an intended download directory using relative path segments (<code>../</code>) when filenames are joined without canonical boundary checks.</span></div>
<div class="kv"><span class="k">Triage &amp; false positive</span><span class="v">Ranking confirmed vulnerabilities into priority waves (<code>P0</code>/<code>P1</code>/<code>P2</code>) while filtering out and documenting non-issues flagged by automated scanners.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never audit an application by guessing at random: follow a repeatable five-phase workflow (scope &rarr; static surface map &rarr; live diagnostic probes &rarr; hardened re-verification &rarr; triage).</li>
<li>Static mapping catches code-level sinks fast, while live runtime checks catch headers, CORS reflection, session-lifecycle gaps, and verbose 500 error leaks — you need both.</li>
<li>Always test access control with at least two normal accounts (<code>u-an</code> and <code>u-binh</code>) so cross-patient IDOR/BOLA flaws cannot hide behind happy-path tests.</li>
<li>Benign diagnostic markers (like a custom HTML tag or single quote on a local lab) prove root causes cleanly without destructive side effects.</li>
<li>Triage turns a raw list of alerts into an actionable remediation plan by factoring in both data impact and unauthenticated exposure while documenting false positives clearly.</li>
<li>Keep every finding's reproducible evidence ready: next, you will fix all ten defects at the root in <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a> and lock them permanently with CI tests in <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-2-va">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 11.2 — Fixing them properly</span><span class="lc-sub">Take all ten confirmed ClinicBook findings and apply clean, root-cause fixes without band-aid workarounds.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-3-test">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Coming up: 11.3 — Regression tests so they never return</span><span class="lc-sub">Convert your audit checks into automated security regression tests that guard every future Pull Request in CI.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Coming up: 11.4 — Writing the security report</span><span class="lc-sub">Package severity, reproducible evidence, and remediation guidance into a clear engineering security report.</span></span>
</a>
<a class="link-card" href="/courses/threat-modeling">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Related course: Threat Modeling &amp; Secure Design</span><span class="lc-sub">Go deeper into structuring asset scopes, trust boundaries, and STRIDE reviews before a single line of code is written.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Official Standard</span><span class="lc-sub">Reference the official 2025 vulnerability categories used to classify F01 through F10 across ClinicBook.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Official hardening checklist for Node.js applications to cross-check every audit finding and fix.</span></span>
</a>
<a class="link-card" href="https://www.zaproxy.org/docs/docker/baseline-scan/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OWASP ZAP Docker Baseline Scan Docs</span><span class="lc-sub">Official guide for pairing automated local DAST header/configuration scans with your manual grey-box audit.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · Dự án cuối khoá: phá rồi vá một ứng dụng</span>
<h2>Tìm đủ mười lỗ hổng thật cần một quy trình quét theo từng tầng, không phải đoán mò may rủi</h2>
<p class="lead">Suốt từ Chương 0 đến Chương 10, bạn đã học từng kỹ năng bảo mật theo từng chủ đề riêng: injection (chèn mã), XSS (chèn mã kịch bản phía trình duyệt), phân quyền hỏng, phiên đăng nhập, header bảo mật, SSRF (giả mạo request phía server), bí mật, chuỗi cung ứng, log, checklist, công cụ quét và rà soát mã nguồn. Nhưng ngoài dự án thật, lỗ hổng không bao giờ dán nhãn theo từng chương — chúng nằm xen kẽ nhau trong cùng một kho mã. Ở bài mở đầu dự án cuối khoá này, bạn sẽ kiểm toán ứng dụng đặt lịch phòng khám cố ý có lỗ chạy cục bộ (<strong>ClinicBook</strong>) trên <code>127.0.0.1</code>, ghép lập bản đồ bề mặt tĩnh với 10 phép kiểm chẩn đoán chạy thật để lật đủ 10 lỗ hổng cài sẵn (<code>F01</code>&ndash;<code>F10</code>), xác minh trên bản tăng cứng để kiểm chứng độ tin cậy của phép đo, và phân loại ưu tiên xử lý sẵn sàng cho bước vá tận gốc ở <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>.</p>

<h3>1. Mô hình nghiệm thu toà nhà phòng khám — vì sao thử ngẫu nhiên luôn bỏ sót lỗ hổng</h3>
<p>Hãy tưởng tượng bạn được thuê đi kiểm tra an ninh cho một phòng khám mới xây trước ngày khai trương. Nếu bạn chỉ bước tới cửa chính, lay tay nắm thấy đã khoá rồi ký biên bản đạt chuẩn, bạn sẽ bỏ sót ngay cửa sổ hông phòng hồ sơ không chốt, tờ giấy ghi mã PIN kho thuốc dán ngay màn hình lễ tân, tủ bệnh án cho phép bất kỳ bệnh nhân nào rút nhầm hồ sơ của người bên cạnh, và chiếc camera hành lang đang chĩa lên trần nhà. Một kiểm toán viên bài bản không bao giờ đi thử bừa. Họ cầm bản vẽ mặt bằng trước, liệt kê mọi phòng và mọi cửa ra vào, kiểm tra từng ranh giới theo danh mục rõ ràng, rồi chụp đủ bằng chứng trước khi gọi thợ vào sửa.</p>
<p>Kiểm toán bảo mật một ứng dụng web vận hành y hệt như vậy. Dù bạn đang rà soát lần cuối cho đồ án nhóm SWP391 trước tuần bảo vệ, kiểm tra một dịch vụ Express + PostgreSQL + Next.js trong kỳ thực tập OJT, hay tiếp nhận một API Spring Boot cũ ở công ty, việc ngồi gõ đại vài chuỗi thử vào một ô tìm kiếm nhiều lắm chỉ bắt được một hai lỗi lộ thiên và bỏ lọt hàng loạt lỗ hổng nghiêm trọng khác. Thứ bạn cần là một <strong>quy trình kiểm toán hộp xám (grey-box audit — kết hợp đọc mã nguồn hộp trắng với gửi request HTTP hộp đen vào ứng dụng chạy cục bộ)</strong> quét đều qua mọi tầng của hệ thống.</p>
<p><strong>Nếu bạn chỉ dựa vào một kỹ thuật duy nhất thì sao?</strong> Giả sử bạn chỉ chạy một máy quét HTTP tự động vào ClinicBook. Máy quét sẽ báo rất nhanh chuyện thiếu header bảo mật (<code>F06</code>) và có thể báo thêm cảnh báo nhiễu về danh sách bác sĩ công khai, nhưng nó sẽ im bặt trước lỗi bệnh nhân này đọc trộm lịch khám của bệnh nhân khác (<code>F03</code>, vì máy quét không hiểu bệnh nhân nào là chủ lịch hẹn <code>#102</code>) và lỗi token cũ vẫn dùng được sau khi đổi mật khẩu (<code>F05</code>, vì máy quét không hiểu vòng đời tài khoản của bạn). Ngược lại, nếu chỉ ngồi đọc từng tệp mã mà không chạy server lên, bạn rất dễ bỏ qua header CORS phản chiếu được gắn ở tầng middleware hoặc cấu hình proxy khi chạy thật. Kết hợp <strong>lập bản đồ bề mặt + rà soát luồng dữ liệu tĩnh + phép kiểm HTTP chạy thật + phân loại ưu tiên (triage)</strong> mới bịt kín các điểm mù đó.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khoanh tài sản &amp; phạm vi</span><span class="lz-d">Liệt kê thứ cần bảo vệ (ghi chú bệnh án, quyền sở hữu lịch khám, vai trò quản trị, dịch vụ nội bộ, khoá API) và ai được gọi tuyến nào (<a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bài 0.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lập bản đồ bề mặt tĩnh</span><span class="lz-d">Thống kê toàn bộ tuyến HTTP, chốt xác thực, tệp cấu hình gửi ra trình duyệt và các đích nhạy cảm (SQL, HTML, hệ thống tệp, lệnh <code>fetch</code> ra ngoài, log) trước khi gửi request đầu tiên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy phép kiểm chẩn đoán thật</span><span class="lz-d">Dựng ứng dụng thử cục bộ trên <code>127.0.0.1</code> và chạy các phép kiểm HTTP lặp lại được bằng hai tài khoản thử (<code>u-an</code> và <code>u-binh</code>) để chứng minh từng lỗ hổng bằng bằng chứng rõ ràng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xác minh lại trên bản tăng cứng</span><span class="lz-d">Chạy đúng bộ phép kiểm đó lên bản đã vá để khẳng định phép đo chỉ báo xanh khi có cơ chế bảo vệ tận gốc — tránh phép kiểm lỏng lẻo tạo cảm giác an toàn giả.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Phân loại ưu tiên &amp; bàn giao</span><span class="lz-d">Tách lỗ hổng đã xác nhận khỏi dương tính giả (false positive), xếp đợt ưu tiên (<code>P0</code>/<code>P1</code>/<code>P2</code>) và bàn giao rõ ràng cho bước vá (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>) và viết test hồi quy CI (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</span></div>
</div>

<h3>2. Góc kẻ xấu: các sự cố thật và phát hiện trên dự án sinh viên do bỏ sót tầng kiểm toán</h3>
<p>Những vụ lộ lọt ngoài đời thật hiếm khi xảy ra vì đội phát triển không làm bất kỳ biện pháp bảo mật nào — chúng xảy ra vì kẻ xấu tìm đúng <em>một</em> tầng hoặc một tuyến mà đội đã quên kiểm toán:</p>
<ul>
<li><strong>Equifax (2017 &mdash; <code>CVE-2017-5638</code>, Apache Struts):</strong> Các báo cáo điều tra công khai ghi nhận một lỗ hổng chưa vá trong framework web trên cổng giải quyết khiếu nại công khai đã dẫn đến lộ dữ liệu cá nhân quy mô rất lớn. Bài học cốt lõi cho lập trình viên là <strong>kiểm kê đầy đủ tài sản và điểm vào (asset &amp; entrypoint inventory)</strong>: bạn không thể kiểm toán hay vá những tuyến và thành phần mà chính mình quên là đang mở ra ngoài (<a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bài 0.9</a>).</li>
<li><strong>Capital One (2019 &mdash; SSRF tới dịch vụ metadata đám mây):</strong> Các phân tích kỹ thuật và hồ sơ công khai cho thấy cấu hình sai ở lớp ứng dụng web đã cho phép thực hiện SSRF (giả mạo request phía server) chạm tới dịch vụ metadata của máy chủ đám mây, mở đường lấy thông tin xác thực tạm thời có quyền quá rộng. Điều này cho thấy vì sao phải kiểm toán kỹ các tuyến cho phép server tự gọi URL ngoài (<code>F07</code>) và ranh giới mạng nội bộ ngay cả khi màn hình đăng nhập trông rất chắc chắn (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>, nay nằm trong <strong>A01:2025 Phân quyền hỏng</strong>, trước là A10:2021).</li>
<li><strong>MOVEit Transfer (2023 &mdash; <code>CVE-2023-34362</code>, Progress Software):</strong> Lỗ hổng SQL injection nghiêm trọng trong ứng dụng truyền tệp doanh nghiệp phổ biến cho phép truy cập cơ sở dữ liệu mà không cần đăng nhập. Ngay cả sản phẩm lâu năm cũng có thể lọt một câu truy vấn ghép chuỗi nếu một luồng đầu vào thoát khỏi quy trình rà soát (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>, <strong>A05:2025 Injection</strong>, trước là A03:2021).</li>
</ul>

<div class="note-ct"><strong>Các mẫu lỗi có thật từ một dự án sinh viên đang chạy thật (cùng họ với 10 lỗ hổng cuối khoá của chúng ta):</strong>
<ul>
<li><strong>Quên kiểm tra phiên bản phiên sau khi đổi mật khẩu (gặp thật trên web và app di động):</strong> Khi đổi mật khẩu, hệ thống đã tăng cột <code>roleVersion</code> trong cơ sở dữ liệu, nhưng các tuyến REST xác thực và làm mới token lại không hề đối chiếu số phiên bản trong token với CSDL — khiến phiên cũ vẫn gọi API và gia hạn được tới 30 ngày. Lỗ hổng <code>F05</code> trong ClinicBook tái hiện chính xác điểm mù vòng đời này.</li>
<li><strong>Khoá API bên thứ ba bị gói xuống trình duyệt:</strong> Tính năng chọn ảnh động GIF đưa khoá API vào gói frontend qua biến môi trường <code>NEXT_PUBLIC_*</code>, làm lộ khoá ra phía trình duyệt và hỏng khi khoá bị thu hồi cho đến khi chuyển sang gọi qua proxy ở backend. Lỗ hổng <code>F08</code> trong ClinicBook mô phỏng đúng lỗi lộ bí mật phía client này.</li>
<li><strong>Khoá tệp không kiểm chủ và kiểu tệp tải lên nguy hiểm (phát hiện khi soạn khoá học, tái hiện trong phòng lab MinIO, chưa thấy khai thác trên bản chạy thật):</strong> Hai tuyến tạo URL tải lên ký sẵn đã ký thẳng <code>ContentType</code> do client khai báo và tuyến hoàn tất upload nhận khoá tệp mà không đối chiếu chủ sở hữu. Y như <code>F03</code> (thiếu kiểm chủ bản ghi) và <code>F09</code> (đường dẫn tệp chưa kiểm ranh giới) trong ClinicBook, cứ tin mã định danh hoặc đường dẫn từ client là ranh giới cách ly sẽ vỡ.</li>
<li><strong>Gộp tài khoản OAuth mà giữ lại mật khẩu cũ chưa xác thực (phát hiện khi đọc mã nguồn, chưa xảy ra thật):</strong> Khi gộp đăng nhập OAuth vào tài khoản email/mật khẩu chưa xác thực, hệ thống đánh dấu đã xác thực mà không xoá mật khẩu cũ do người khác đăng ký trước. Chỉ có đọc kỹ luồng chuyển trạng thái — chứ không phải máy quét — mới bắt ra lỗi kiểu này.</li>
</ul>
</div>

<h3>3. Giải phẫu ứng dụng ClinicBook: bốn tầng kiến trúc và mười lỗ hổng cài sẵn</h3>
<p>Trước khi gõ lệnh trên terminal, hãy nhìn tổng thể kiến trúc mục tiêu cuối khoá của chúng ta — <strong>ClinicBook</strong>, một cổng đặt lịch phòng khám gọn nhẹ bằng Node.js + SQLite cho phép bệnh nhân tra cứu bác sĩ, đặt lịch hẹn, cập nhật hồ sơ, tải biên lai và để lại ghi chú cho bác sĩ. Bề mặt tấn công (attack surface — toàn bộ các cửa ngõ nơi dữ liệu và request đi vào hoặc đi ra khỏi hệ thống) trải đều trên 4 tầng kiến trúc:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Trình duyệt &amp; Biên HTTP</span><span class="lz-v">Cấu hình công khai gửi cho client (<code>/api/public-config</code>), các header bảo mật HTTP, chính sách CORS và trang HTML lịch khám bác sĩ (<code>/doctor/schedule</code>). Lỗ hổng ẩn tại đây: <code>F02</code> (Stored XSS), <code>F06</code> (phản chiếu CORS + thiếu header), <code>F08</code> (lộ khoá API).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Xác thực &amp; Phân quyền</span><span class="lz-v">Kiểm tra Bearer token (chuỗi token gửi trong header <code>Authorization</code>), hàm băm mật khẩu, thu hồi phiên sau khi đổi mật khẩu, kiểm tra chủ sở hữu từng bản ghi và cập nhật hồ sơ. Lỗ hổng ẩn tại đây: <code>F03</code> (IDOR/BOLA), <code>F04</code> (Mass assignment — gán hàng loạt), <code>F05</code> (không thu hồi phiên + băm nhanh không salt).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Dữ liệu, Tệp &amp; Gọi ra ngoài</span><span class="lz-v">Truy vấn danh sách bác sĩ trong SQLite, tải ảnh đại diện từ URL bên ngoài và đọc tệp biên lai trên ổ đĩa. Lỗ hổng ẩn tại đây: <code>F01</code> (SQL injection), <code>F07</code> (SSRF), <code>F09</code> (Path traversal — đi ngược thư mục).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Giám sát, Log &amp; Xử lý lỗi</span><span class="lz-v">Luồng ghi log request và bộ bắt ngoại lệ tổng ở tầng cao nhất. Lỗ hổng ẩn tại đây: <code>F10</code> (ghi thẳng header <code>Authorization: Bearer</code> vào log và trả dấu vết ngăn xếp stack trace trong mã lỗi HTTP 500).</span></div>
</div>

<p>Hãy để ý cách 10 lỗ hổng cài sẵn phủ trọn khung kiến thức toàn khoá từ Chương 1 đến Chương 10, đồng thời ánh xạ chuẩn theo <strong>OWASP Top 10:2025</strong> (có ghi chú mã năm 2021 ở những mục đã đổi vị trí để bạn tự tin khi gặp tài liệu cũ hay phỏng vấn):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">F01 &middot; SQL Injection tại <code>GET /api/doctors</code></div><div class="lz-nsub"><strong>A05:2025 Injection</strong> (trước là A03:2021) &middot; Chương 1 (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>) &mdash; Tham số truy vấn <code>specialty</code> bị nối chuỗi thẳng vào câu lệnh SQL.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">F02 &middot; Stored XSS tại <code>GET /doctor/schedule</code></div><div class="lz-nsub"><strong>A05:2025 Injection</strong> (trước là A03:2021) &middot; Chương 2 (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>) &mdash; Ghi chú của bệnh nhân được ghép thô vào HTML mà không escape (mã hoá ký tự đặc biệt) và không có CSP.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">F03 &middot; IDOR / BOLA tại <code>GET /api/appointments/:id</code></div><div class="lz-nsub"><strong>A01:2025 Broken Access Control (Phân quyền hỏng)</strong> &middot; Chương 3 (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>) &mdash; Bệnh nhân đã đăng nhập đọc được ghi chú bệnh án riêng tư của bệnh nhân khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">F04 &middot; Mass Assignment (Gán hàng loạt) tại <code>PATCH /api/profile</code></div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Chương 3 (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>) &mdash; Trường <code>role</code> gửi từ client tự nâng quyền cho tài khoản bệnh nhân.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">F05 &middot; Quên thu hồi phiên &amp; Băm mật khẩu nhanh không salt</div><div class="lz-nsub"><strong>A07:2025 Authentication Failures (Lỗi xác thực)</strong> &amp; <strong>A04:2025 Cryptographic Failures (Lỗi mật mã)</strong> &middot; Chương 4 (<a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">4.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">4.3</a>) &mdash; Dùng SHA-256 trơn; token cũ vẫn hợp lệ sau khi đổi mật khẩu.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">F06 &middot; Phản chiếu CORS tuỳ tiện &amp; Thiếu header bảo mật</div><div class="lz-nsub"><strong>A02:2025 Security Misconfiguration (Cấu hình bảo mật sai)</strong> &middot; Chương 5 (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">5.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>) &mdash; Phản chiếu mọi <code>Origin</code> kèm credentials; thiếu CSP và <code>nosniff</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">F07 &middot; SSRF tại <code>POST /api/clinic/import-avatar</code></div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> (trước là A10:2021 SSRF) &middot; Chương 6 (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>) &mdash; Server gọi <code>fetch</code> thẳng tới URL chưa kiểm danh sách trắng, chạm được cả dịch vụ nội bộ.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">F08 &middot; Lộ bí mật phía client tại <code>/api/public-config</code></div><div class="lz-nsub"><strong>A02:2025 Security Misconfiguration</strong> &middot; Chương 7 (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>) &mdash; Khoá API gửi SMS nội bộ bị trả công khai ra trình duyệt không cần đăng nhập.</div></div></div>
<div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">F09 &middot; Path Traversal (Đi ngược thư mục) tại <code>GET /api/receipts</code></div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Chương 1 (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>) &mdash; Tham số tên tệp chứa đoạn đường dẫn tương đối thoát ra ngoài thư mục <code>receipts/</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">F10 &middot; Lộ token trong log &amp; Trả chi tiết lỗi 500 ra ngoài</div><div class="lz-nsub"><strong>A09:2025 Security Logging and Alerting Failures</strong> &amp; <strong>A10:2025 Mishandling of Exceptional Conditions</strong> &middot; Chương 9 (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>) &mdash; Ghi thẳng Bearer token vào log và trả stack trace nội bộ trong JSON lỗi 500.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dừng kiểm toán ngay khi vừa bắt được một lỗi "to".</strong> Người mới học rất hay mừng rơn khi thấy lỗi SQL injection ngay ở tuyến đầu tiên, ghi vội vài dòng rồi dừng đọc phần còn lại của kho mã. Trong đội kỹ thuật thật cũng như bài thi cuối khoá, tìm được 1 trên 10 lỗ hổng đồng nghĩa 9 lỗ hổng còn lại vẫn trôi lên môi trường chạy thật. Luôn hoàn tất bản đồ toàn bề mặt và quét đủ mọi tầng trước khi chuyển sang bước vá.</p></div>

<h3>4. Chạy thử Bước 1: Lập bản đồ bề mặt tĩnh trước khi bật ứng dụng</h3>
<div class="callout warn"><strong>Luật đạo đức và an toàn (đọc kỹ trước khi chạy bất kỳ demo nào):</strong> Mọi kịch bản trong bài này chỉ chạy cục bộ trên chính máy tính của bạn, trên thư mục tạm tách biệt của hệ điều hành hoặc server HTTP cục bộ gắn chặt vào <code>127.0.0.1</code> (địa chỉ loopback nội máy) kèm cơ sở dữ liệu SQLite trên RAM, rồi tự đóng và dọn sạch ngay trong khối <code>finally</code>. Tuyệt đối không chạy phép thử, máy quét hay kiểm tra chẩn đoán lên bất kỳ trang web, cổng trường học, API hay máy chủ nào không thuộc quyền sở hữu của bạn hoặc chưa có sự cho phép bằng văn bản.</div>

<p>Nước đi đầu tiên khi mở một dự án lạ là <strong>lập bản đồ bề mặt tĩnh (static surface mapping)</strong> như đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-10-3-ra-soat">Bài 10.3</a>. Thay vì ngồi đoán URL, ta trích toàn bộ danh sách tuyến, xem tuyến nào có gắn <code>requireAuth</code>, và đánh dấu các mẫu nguồn-tới-đích (source-to-sink) đáng ngờ để lập hàng đợi rà soát. Giải thích nhanh hai cú pháp Node.js dùng ngay dưới đây: <code>fs.mkdtempSync(path.join(os.tmpdir(), 'clinic-map-'))</code> tự tạo một thư mục tạm sạch trong thư mục tạm của hệ điều hành để demo không làm rác dự án của bạn; còn <code>src.matchAll(ROUTE_RE)</code> trả về bộ lặp chứa mọi đoạn khớp biểu thức chính quy trong tệp.</p>
<p>Chạy Demo 1 trên Node 22+ (macOS, Linux hoặc Windows) bằng lệnh <code>node chay/sec-11-1-tim-lo/01-clinic-surface-map.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-1-tim-lo/01-clinic-surface-map.mjs</span>
<span class="tok-comment">// Trinh sát tĩnh: dựng bản chụp mini của ClinicBook trong thư mục tạm</span>
<span class="tok-comment">// và lập bản đồ tuyến HTTP, chốt xác thực cùng tín hiệu nguồn-tới-đích ưu tiên cao.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROUTE_RE = /router&#92;.(get|post|put|patch|delete)&#92;(&#92;s*'([^']+)'&#92;s*,&#92;s*([^)]*)&#92;)/g;
const RULES = [
  { id: 'SQL_CONCAT', label: 'SQL string concatenation', re: /SELECT[&#92;s&#92;S]*&#92;+&#92;s*[a-zA-Z0-9_.]+/ },
  { id: 'RAW_HTML', label: 'Unescaped HTML concat in res.send', re: /res&#92;.send&#92;(.*&lt;li/ },
  { id: 'NO_OWNER_FILTER', label: 'Record lookup by :id without owner filter', re: /WHERE id = &#92;?/ },
  { id: 'BODY_SPREAD', label: 'Direct req.body spread (mass assignment)', re: /&#92;.&#92;.&#92;.req&#92;.body/ },
  { id: 'LOG_SECRET', label: 'Sensitive field logged to stdout', re: /console&#92;.log&#92;([^)]*password/ },
  { id: 'RAW_FETCH', label: 'Outbound fetch with user-supplied URL', re: /fetch&#92;(&#92;s*req&#92;.body&#92;./ },
  { id: 'CLIENT_SECRET', label: 'Secret key in public client config', re: /NEXT_PUBLIC_.*KEY/ },
  { id: 'RAW_PATH_JOIN', label: 'path.join with raw req.query parameter', re: /path&#92;.join&#92;([^)]*req&#92;.query&#92;./ }
];

<span class="tok-comment">// Duyệt tempRoot, trích danh sách tuyến và tín hiệu kèm số dòng,</span>
<span class="tok-comment">// rồi dọn sạch tempRoot trong khối finally { fs.rmSync(tempRoot, { recursive: true, force: true }); }</span></code></pre>

<div class="out">=== CLINICBOOK STATIC SURFACE MAP (5 FILES) ===

[1] Endpoint &amp; Auth Inventory:
  - GET    /doctor/schedule             | requireAuth            | src/routes/appointments.js
  - GET    /api/appointments/:id        | requireAuth            | src/routes/appointments.js
  - GET    /api/doctors                 | PUBLIC (verify intent) | src/routes/doctors.js
  - POST   /api/clinic/import-avatar    | requireAuth            | src/routes/files.js
  - GET    /api/receipts                | requireAuth            | src/routes/files.js
  - PATCH  /api/profile                 | requireAuth            | src/routes/users.js
  - POST   /api/auth/login              | PUBLIC (verify intent) | src/routes/users.js

[2] Source-to-Sink Review Queue (8 high-priority signals):
  - [CLIENT_SECRET] src/config/publicConfig.js:4 -&gt; Secret key in public client config
  - [RAW_HTML] src/routes/appointments.js:8 -&gt; Unescaped HTML concat in res.send
  - [NO_OWNER_FILTER] src/routes/appointments.js:13 -&gt; Record lookup by :id without owner filter
  - [SQL_CONCAT] src/routes/doctors.js:7 -&gt; SQL string concatenation
  - [RAW_FETCH] src/routes/files.js:8 -&gt; Outbound fetch with user-supplied URL
  - [RAW_PATH_JOIN] src/routes/files.js:14 -&gt; path.join with raw req.query parameter
  - [BODY_SPREAD] src/routes/users.js:7 -&gt; Direct req.body spread (mass assignment)
  - [LOG_SECRET] src/routes/users.js:13 -&gt; Sensitive field logged to stdout

Next step: verify each static signal + runtime headers/CORS/errors against 127.0.0.1.</div>

<p>Hãy đọc thật kỹ kết quả vừa in ra. Chỉ trong chưa đầy một giây, lập bản đồ tĩnh đã chỉ thẳng <strong>8 tín hiệu rủi ro cao</strong> nằm rải rác trên 5 tệp — VÀ hãy chú ý những thứ nó <em>chưa hề nhìn thấy</em>: các header phản hồi HTTP / phản chiếu CORS (<code>F06</code>), lộ stack trace khi phát sinh lỗi thật (<code>F10</code> phần 2), và việc token cũ có còn được chấp nhận sau khi đổi mật khẩu hay không (<code>F05</code>). Đó là bằng chứng rõ ràng nhất cho thấy Bước 2 (quét tĩnh) bắt buộc phải đi cặp với Bước 3 (phép kiểm chẩn đoán lúc chạy thật)!</p>

<h3>5. Chạy thử Bước 2: Xác nhận đủ 10 lỗ hổng trên server ClinicBook cục bộ</h3>
<p>Bây giờ ta khởi chạy server ClinicBook cố ý có lỗ ngay trên <code>127.0.0.1:18571</code> bằng mô-đun có sẵn <code>node:http</code> và <code>node:sqlite</code> (lưu ý phiên bản: <code>DatabaseSync</code> dùng không cần cờ từ Node &ge; 22.13 / 23.4, có in <code>ExperimentalWarning</code> là bình thường; riêng Node 22.5&ndash;22.12 cần thêm cờ <code>--experimental-sqlite</code>). Thay vì bấm mò, Demo 2 chạy 10 phép kiểm chẩn đoán lành tính, rõ ràng — ứng với từng lỗ hổng <code>F01</code>&ndash;<code>F10</code> — dùng hai tài khoản bệnh nhân mẫu (<code>u-an</code> là chủ lịch khám <code>#101</code>, còn <code>u-binh</code> là chủ lịch khám <code>#102</code>) và một thư mục biên lai tạm hoàn toàn cô lập.</p>
<p>Chạy lệnh <code>node chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs (trích các phép kiểm chính trên 127.0.0.1:18571)</span>
<span class="tok-comment">// Bật server ClinicBook có lỗ trong RAM, kiểm F01..F10 bằng phép thử lành tính,</span>
<span class="tok-comment">// in bằng chứng có cấu trúc cho từng lỗ hổng rồi đóng sạch trong finally.</span>
const tokenAn = signToken({ sub: 'u-an', role: 'patient', ver: 1 });
const authAn = { Authorization: &#96;Bearer &#36;{tokenAn}&#96;, 'Content-Type': 'application/json' };

<span class="tok-comment">// F01: Một dấu nháy đơn kiểm xem nối chuỗi SQL có làm vỡ bộ phân tích truy vấn không</span>
const r01 = await fetch(&#96;&#36;{BASE}/api/doctors?specialty=cardiology'&#96;);

<span class="tok-comment">// F02: Thẻ đánh dấu vô hại kiểm xem trang lịch bác sĩ có in thô HTML không escape không</span>
<span class="tok-comment">// (Đồng thời gọi GET /doctor/schedule không kèm token để kiểm xem requireAuth trên bản đồ tĩnh có thật khi chạy không)</span>
await fetch(&#96;&#36;{BASE}/api/appointments/note&#96;, {
  method: 'POST', headers: authAn, body: JSON.stringify({ note: 'Checkup &lt;audit-marker-x2&gt;' })
});
const r02 = await fetch(&#96;&#36;{BASE}/doctor/schedule&#96;);
const html02 = await r02.text();

<span class="tok-comment">// F03: u-an yêu cầu đọc lịch khám #102 thuộc về u-binh (kiểm IDOR/BOLA)</span>
const r03 = await fetch(&#96;&#36;{BASE}/api/appointments/102&#96;, { headers: authAn });

<span class="tok-comment">// F04: u-an gửi kèm trường thừa "role": "admin" vào PATCH /api/profile (mass assignment)</span>
const r04 = await fetch(&#96;&#36;{BASE}/api/profile&#96;, {
  method: 'PATCH', headers: authAn, body: JSON.stringify({ role: 'admin' })
});

<span class="tok-comment">// F05: Đổi mật khẩu làm tăng session_version, sau đó kiểm token cũ + đối chiếu password_hash trong CSDL</span>
await fetch(&#96;&#36;{BASE}/api/auth/change-password&#96;, { method: 'POST', headers: authAn });
const r05 = await fetch(&#96;&#36;{BASE}/api/me&#96;, { headers: authAn });
const row05 = db.prepare('SELECT password_hash FROM users WHERE id = ?').get('u-an');
const expectedSha256 = crypto.createHash('sha256').update('ClinicPass123!').digest('hex');
const isUnsaltedSha256 = row05?.password_hash === expectedSha256;

<span class="tok-comment">// F06..F10: Kiểm phản chiếu CORS + header bảo mật, fetch nội bộ (SSRF),</span>
<span class="tok-comment">// lộ khoá tại /api/public-config, đường dẫn biên lai tương đối, lộ Bearer token trong log và stackLine lỗi 500.</span></code></pre>

<div class="out">=== CLINICBOOK VULNERABLE AUDIT (http://127.0.0.1:18571) ===
[VULN] F01 | A05:2025     | SQL Injection (Unparameterized Query)
       Evidence: HTTP 500 error="unrecognized token: "'cardiology''""
[VULN] F02 | A05:2025     | Stored XSS (Unescaped HTML Render)
       Evidence: HTTP 200 (no auth); raw &lt;audit-marker-x2&gt; rendered unescaped
[VULN] F03 | A01:2025     | IDOR / BOLA (Cross-Patient Record Read)
       Evidence: u-an read appt#102 owner=u-binh note="Private allergy history"
[VULN] F04 | A01:2025     | Mass Assignment (Client Mutated Role)
       Evidence: u-an role after PATCH = "admin"
[VULN] F05 | A07:2025     | Auth/Session Flaw (No Revocation + Fast Hash)
       Evidence: HTTP 200 tokenVer=1 vs dbVer=2; db hash matches unsalted SHA-256=true (len=64)
[VULN] F06 | A02:2025     | CORS Reflection + Missing Security Headers
       Evidence: ACAO=https://untrusted.example ACAC=true CSP=MISSING nosniff=MISSING
[VULN] F07 | A01:2025     | SSRF (Unvalidated Outbound Fetch)
       Evidence: Server fetched internal endpoint: {"service":"internal-billing-node","status":"internal-only"}
[VULN] F08 | A02:2025     | Client-Side Secret Exposure
       Evidence: Exposed key prefix=sms_live_dem...
[VULN] F09 | A01:2025     | Path Traversal (Escaped Receipts Dir)
       Evidence: Read outside receipts/: "INTERNAL_CLINIC_CONFIG_SAMPLE"
[VULN] F10 | A09/A10:2025 | Leaky Logs + Verbose 500 Error Details
       Evidence: Bearer in logs=true; 500 stackLine="Error: unrecognized token: "'cardiology''" -&gt; at Server.&lt;anonymous&gt; (chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs:115:25)"

Summary: 10/10 vulnerabilities confirmed on local ClinicBook app.</div>

<p>Từng lỗi trong số 10 phát hiện giờ đều có <strong>bằng chứng tái hiện được, khách quan</strong> — đúng mã trạng thái HTTP, đúng tuyến, đúng mã mục OWASP Top 10:2025 và đúng triệu chứng. Hãy để ý bốn chi tiết rất quan trọng trong output trên mà kiểm toán viên chuyên nghiệp luôn soi kỹ:</p>
<ul>
<li><strong>Vì sao một dấu nháy đơn làm phát sinh lỗi 500 ở <code>F01</code> (câu SQL sau khi ghép chuỗi):</strong> Tuyến có lỗ ghép thẳng tham số vào chuỗi SQL: <code>"SELECT id, full_name, specialty FROM doctors WHERE specialty = '" + spec + "'"</code>. Khi <code>spec</code> là <code>cardiology'</code>, câu truy vấn thật gửi xuống SQLite biến thành:<br>
<code>SELECT id, full_name, specialty FROM doctors WHERE specialty = 'cardiology''</code><br>
Dấu nháy đơn thêm vào đóng chuỗi sớm và để dư một dấu nháy lẻ phía sau, làm bộ phân tích cú pháp SQL (SQL parser) của SQLite ném lỗi <code>unrecognized token: "'cardiology''"</code> và rơi vào nhánh <code>catch</code> trả HTTP 500 — đây là dấu hiệu rõ ràng cho thấy dữ liệu người dùng đi thẳng vào parser SQL như cú pháp thực thi thay vì được ràng buộc như dữ liệu.</li>
<li><strong>Một phản hồi có thể lật mặt hai lỗi cùng lúc (<code>F01</code> + <code>F10</code>):</strong> Chính phản hồi HTTP 500 đó trả về JSON chứa cả <code>error</code> lẫn <code>stackLine</code> — hãy nhìn thẳng vào dòng <code>F10</code> trong output trên: <code>500 stackLine="Error: unrecognized token: "'cardiology''" -&gt; at Server.&lt;anonymous&gt; (chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs:115:25)"</code>. Việc in thẳng thông báo lỗi SQL nội bộ cùng tên tệp và số dòng trên server giúp kẻ xấu dựng lại bản đồ công nghệ và chuẩn bị bước tấn công tiếp theo.</li>
<li><strong>Bản đồ tĩnh &ne; thực tế khi chạy (<code>F02</code> tại <code>GET /doctor/schedule</code>):</strong> Hãy nhớ bản đồ tĩnh ở Demo 1 in <code>requireAuth</code> cho <code>GET /doctor/schedule</code>, nhưng phép kiểm chạy thật ở Demo 2 lại nhận về <code>HTTP 200 (no auth)</code> vì tuyến trên server đang chạy bị thiếu chốt <code>if (!session)</code>! Ngoài dự án thật, bản đồ router cũ, gắn nhầm middleware hoặc lệch code sau khi refactor rất hay gây ra khoảng trống "tĩnh &ne; runtime" này — vì vậy luôn phải xác minh lại các tuyến trên bản đồ tĩnh bằng request thật không kèm token. Đồng thời, dùng thẻ đánh dấu lành tính (<code>&lt;audit-marker-x2&gt;</code>) đủ chứng minh thiếu bước escape HTML gọn gàng mà không làm hỏng trang thử.</li>
<li><strong>Riêng phép kiểm HTTP không chứng minh được hàm băm mật khẩu (<code>F05</code>):</strong> Gọi <code>/api/me</code> bằng token cũ chứng minh lỗi không thu hồi phiên (<code>tokenVer=1 vs dbVer=2</code>), còn để chứng minh phần băm SHA-256 nhanh không salt ta cần bước kiểm hộp xám trực tiếp vào CSDL — đọc cột <code>users.password_hash</code> và so khớp với chuỗi hex của <code>sha256('ClinicPass123!')</code> (<code>len=64</code>).</li>
</ul>

<h3>6. Chạy thử Bước 3: Kiểm chứng bộ phép đo trên bản tăng cứng</h3>
<p>Làm sao bạn biết 10 phép kiểm vừa viết thật sự đáng tin — chứ không bị kẹt ở trạng thái báo lỗi giả hoặc bỏ lọt lỗi thật? Hãy chạy <em>đúng nguyên bộ</em> 10 phép kiểm đó lên một bản tăng cứng xem trước trên <code>127.0.0.1:18572</code> (chúng ta sẽ mổ xẻ kỹ từng cách vá tận gốc ở <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>, rồi chuyển toàn bộ thành bộ test <code>node:test</code> chạy tự động trong CI ở <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>). Giải thích nhanh hai hàm mật mã có sẵn của Node.js dùng trong Demo 3: <code>crypto.timingSafeEqual(a, b)</code> so sánh hai mảng byte <code>Buffer</code> cùng độ dài trong thời gian không đổi (constant-time) để không rò thông tin qua độ trễ phản hồi; còn <code>crypto.scryptSync(password, salt, 32)</code> áp dụng hàm dẫn xuất khoá chậm, tốn RAM kèm chuỗi muối ngẫu nhiên (salt) riêng cho từng người dùng thay cho SHA-256 nhanh không salt.</p>
<p>Chạy lệnh <code>node chay/sec-11-1-tim-lo/03-clinic-hardened-verify.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-1-tim-lo/03-clinic-hardened-verify.mjs (xem trước các chốt chặn phía server)</span>
<span class="tok-comment">// Chạy lại đúng 10 phép kiểm trên bản ClinicBook tăng cứng tại 127.0.0.1:18572.</span>
function verifyTokenSafe(token, db) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  const user = db.prepare('SELECT id, role, session_version FROM users WHERE id = ?').get(claims.sub);
  <span class="tok-comment">// Chặn ngay token cũ khi session_version trong CSDL đã đổi (F05)</span>
  if (!user || user.session_version !== claims.ver) return null;
  return user;
}

<span class="tok-comment">// F01: db.prepare('SELECT ... WHERE specialty = ?').all(spec)</span>
<span class="tok-comment">// F02: Bắt buộc phiên bác sĩ (401/403) + escapeHtml(r.note) + header CSP</span>
<span class="tok-comment">// F03: WHERE id = ? AND owner_id = ? (trả 403 Forbidden nếu không phải chủ)</span>
<span class="tok-comment">// F04: Chỉ cho phép trường displayName; bỏ qua role</span>
<span class="tok-comment">// F05: Chặn token cũ lệch session_version + băm mật khẩu bằng scrypt có salt</span>
<span class="tok-comment">// F06: Danh sách trắng ALLOWED_ORIGINS + CSP + X-Content-Type-Options: nosniff + X-Frame-Options: DENY</span>
<span class="tok-comment">// F07: Chỉ cho phép https: + danh sách trắng tên miền ALLOWED_AVATAR_HOSTS</span>
<span class="tok-comment">// F08: Cấu hình công khai bỏ hẳn khoá SMS nội bộ</span>
<span class="tok-comment">// F09: Kiểm tên tệp chặt bằng regex + path.resolve(receiptsDir, file).startsWith(receiptsDir + path.sep)</span>
<span class="tok-comment">// F10: Che log thành auth=[REDACTED] + trả thông báo lỗi 500 chung chung</span></code></pre>

<div class="out">=== CLINICBOOK HARDENED RE-VERIFICATION (http://127.0.0.1:18572) ===
[SECURE] F01 | HTTP 200 rows=0
[SECURE] F02 | Unauth HTTP 401; doctor view HTML-escaped
[SECURE] F03 | HTTP 403 Forbidden on cross-patient read
[SECURE] F04 | Role preserved as "patient"
[SECURE] F05 | HTTP 401 stale token rejected; salted scrypt hash=true
[SECURE] F06 | Untrusted CORS blocked + CSP &amp; nosniff present
[SECURE] F07 | HTTP 400 internal host blocked
[SECURE] F08 | Public keys=clinicName,smsEnabled
[SECURE] F09 | HTTP 400 traversal filename rejected
[SECURE] F10 | Raw Bearer in logs=false; [REDACTED] present=true

Summary: 10/10 hardened verification checks passed.</div>

<p>Đặt hai bảng kết quả cạnh nhau: <code>10/10 VULN</code> trên bản ClinicBook có lỗ và <code>10/10 SECURE</code> trên bản tăng cứng. Sự tương phản sạch sẽ đó chứng minh bộ công cụ kiểm toán của bạn có tín hiệu sắc nét — không chập chờn, tiêu chí đạt/không đạt rõ ràng, và dùng kiểm chứng lại được ngay lập tức khi bạn bước vào sửa từng lỗi ở <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>.</p>

<h3>7. Chạy thử Bước 4: Phân loại ưu tiên (triage) và lọc dương tính giả</h3>
<p>Tìm ra lỗ hổng mới đi được nửa chặng đường kiểm toán. Ngoài công ty, đội kỹ thuật không bao giờ sửa 10 lỗi theo thứ tự ngẫu nhiên — và danh sách cảnh báo đầu vào luôn lẫn vài cảnh báo nhiễu từ máy quét. <strong>Phân loại ưu tiên (triage — chấm mức độ khẩn cấp theo khả năng tiếp cận và thiệt hại, đồng thời loại bỏ cảnh báo sai)</strong> giúp kỹ sư xử lý ngay những lỗ hổng phơi ra ngoài Internet gây hậu quả nặng thay vì tốn cả buổi chiều cho một cảnh báo vô hại.</p>
<p>Demo 4 (thuần Node.js, không cần mạng) chấm điểm 10 lỗ hổng đã xác nhận kèm 2 cảnh báo dương tính giả (false positive) kinh điển từ máy quét (<code>Math.random()</code> chỉ dùng chọn màu vòng xoay chờ giao diện, và máy quét kêu ca rằng danh sách bác sĩ công khai không bắt đăng nhập). Hãy để ý cách trạng thái không cần đăng nhập (<code>authRequired: false</code>) cộng thêm điểm phơi nhiễm, đẩy các lỗi ai ngoài Internet cũng gọi được lên mức ưu tiên cao hơn. Chạy lệnh <code>node chay/sec-11-1-tim-lo/04-clinic-triage-score.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-1-tim-lo/04-clinic-triage-score.mjs (hàm chấm mức độ ưu tiên)</span>
function computePriority(item) {
  if (!item.confirmed) return { severity: 'FALSE_POSITIVE', score: 0, wave: 'Skip (document rationale)' };
  const impactScore = { critical: 4, high: 3, medium: 2, low: 1 }[item.dataImpact] || 1;
  <span class="tok-comment">// Tuyến không cần đăng nhập tăng mức khẩn cấp vì ai ngoài Internet cũng gọi tới được</span>
  const exposureBonus = item.authRequired ? 0 : 1;
  const score = impactScore + exposureBonus;
  if (score &gt;= 4) return { severity: 'P0-CRITICAL', score, wave: 'Wave 1 (Fix immediately)' };
  if (score === 3) return { severity: 'P1-HIGH', score, wave: 'Wave 2 (Fix before release)' };
  return { severity: 'P2-MEDIUM', score, wave: 'Wave 3 (Hardening sprint)' };
}</code></pre>

<div class="out">=== CLINICBOOK AUDIT TRIAGE &amp; REMEDIATION QUEUE ===

Confirmed vulnerabilities (10):
  - [P0-CRITICAL] F01 | A05:2025     | SQL Injection on GET /api/doctors -&gt; Wave 1 (Fix immediately)
  - [P0-CRITICAL] F02 | A05:2025     | Stored XSS on GET /doctor/schedule -&gt; Wave 1 (Fix immediately)
  - [P0-CRITICAL] F04 | A01:2025     | Mass Assignment on PATCH /api/profile -&gt; Wave 1 (Fix immediately)
  - [P0-CRITICAL] F08 | A02:2025     | Client-Side SMS API Key in /api/public-config -&gt; Wave 1 (Fix immediately)
  - [P0-CRITICAL] F09 | A01:2025     | Path Traversal on GET /api/receipts -&gt; Wave 1 (Fix immediately)
  - [P1-HIGH    ] F03 | A01:2025     | IDOR/BOLA on GET /api/appointments/:id -&gt; Wave 2 (Fix before release)
  - [P1-HIGH    ] F05 | A07:2025     | Unrevoked Session + Fast SHA-256 Password Hash -&gt; Wave 2 (Fix before release)
  - [P1-HIGH    ] F06 | A02:2025     | Permissive CORS + Missing Security Headers -&gt; Wave 2 (Fix before release)
  - [P1-HIGH    ] F07 | A01:2025     | SSRF on POST /api/clinic/import-avatar -&gt; Wave 2 (Fix before release)
  - [P1-HIGH    ] F10 | A09/A10:2025 | Bearer Token Logged + 500 Stack Trace Exposed -&gt; Wave 2 (Fix before release)

Filtered out as False Positives (2):
  - [FALSE_POS  ] FP1 | Scanner warning: Math.random() used for UI spinner color
  - [FALSE_POS  ] FP2 | Scanner warning: GET /api/doctors is public

Triage summary: P0=5, P1=5, P2=0, FalsePositives=2.</div>

<p>Hãy chú ý hai điểm chấm điểm quan trọng trong bảng kết quả trên. Thứ nhất, <code>F02</code> nhảy lên <code>P0-CRITICAL</code> vì phép kiểm chạy thật đã chứng minh <code>GET /doctor/schedule</code> mở không cần đăng nhập (<code>authRequired: false</code>) dù bản đồ tĩnh ở Demo 1 có in <code>requireAuth</code> — khi phân loại ưu tiên luôn căn cứ vào <em>hành vi thực tế khi chạy</em>, không đoán theo bản vẽ tĩnh. Thứ hai, <code>F06</code> và <code>F10</code> lên <code>P1-HIGH</code> do đều lộ trên tuyến không cần đăng nhập, còn <code>FP1</code> và <code>FP2</code> được ghi rõ lý do loại chứ không xoá âm thầm.</p>
<div class="callout warn"><strong>Lưu ý quan trọng — công thức minh hoạ vs. thực tế doanh nghiệp:</strong> Công thức hai biến (<code>impactScore + exposureBonus</code>) trên đây chỉ là <em>mô hình dạy học đơn giản</em> để minh hoạ tác động của yếu tố không cần đăng nhập. Trong thực tế, các công ty chấm điểm bằng chuẩn <strong>CVSS</strong> kết hợp thêm khả năng khai thác và ngữ cảnh nhạy cảm của dữ liệu: với một hệ thống phòng khám chạy thật, <strong>SSRF chạm tới dịch vụ nội bộ hoặc metadata đám mây (<code>F07</code>)</strong> và <strong>IDOR/BOLA đọc chéo dữ liệu bệnh án của bệnh nhân khác (<code>F03</code>)</strong> thường được nâng thẳng lên <strong><code>P0-CRITICAL</code></strong> dù cần tài khoản bệnh nhân cơ bản (vì bất kỳ ai cũng có thể tự đăng ký tài khoản bệnh nhân, còn hồ sơ y tế chịu ràng buộc pháp lý rất chặt). (Ở <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4</a>, bạn sẽ đóng gói bảng phân loại và ngữ cảnh này thành báo cáo bảo mật hoàn chỉnh.)</div>

<h3>8. Cách kiểm toán đúng vs. cách làm chưa đủ mà nhiều người tưởng đủ</h3>
<p>Khi kiểm toán đồ án của chính mình hoặc ứng dụng cuối khoá, hãy tránh 6 thói quen làm tắt rất dễ tạo cảm giác "đã kiểm kỹ rồi" nhưng lại bỏ lọt lỗ hổng thật:</p>

<table>
<thead>
<tr><th>Mảng kiểm toán</th><th>Cách làm CHƯA ĐỦ (tưởng xong nhưng bỏ sót lỗi)</th><th>Cách làm ĐÚNG (bắt trúng lỗ hổng thật)</th></tr>
</thead>
<tbody>
<tr><td><strong>Phân quyền (<code>F03</code>, <code>F04</code>)</strong></td><td>Chỉ thử bằng một tài khoản admin hoặc chỉ kiểm tra chưa đăng nhập trả về <code>401</code>.</td><td>Luôn thử bằng <strong>hai tài khoản thường</strong> (<code>u-an</code> và <code>u-binh</code>) để xác nhận đọc/sửa chéo trả <code>403</code>, đồng thời thử gửi kèm trường quyền hạn thừa (<code>role</code>) ở tuyến cập nhật hồ sơ.</td></tr>
<tr><td><strong>Dữ liệu vào &amp; Injection (<code>F01</code>, <code>F02</code>, <code>F09</code>)</strong></td><td>Chỉ thử mỗi biểu mẫu đăng nhập rồi tin rằng ORM/framework tự lo hết mọi chỗ khác.</td><td>Grep toàn bộ câu SQL thô, đoạn ghép chuỗi HTML và lệnh ghép đường dẫn tệp trên cả repo, sau đó kiểm từng điểm bằng thẻ/ký tự đánh dấu lành tính.</td></tr>
<tr><td><strong>Vòng đời phiên (<code>F05</code>)</strong></td><td>Chỉ kiểm đăng nhập có trả JWT đã ký và chữ ký sai bị trả <code>401</code>.</td><td>Kiểm tra chuyển trạng thái: giữ lại token cũ, gọi đổi mật khẩu hoặc đổi vai trò, rồi xác nhận token cũ và luồng làm mới đều bị từ chối ngay.</td></tr>
<tr><td><strong>Cấu hình &amp; Bí mật (<code>F06</code>, <code>F08</code>)</strong></td><td>Chỉ nhìn xem <code>.env</code> đã nằm trong <code>.gitignore</code> chưa mà không quét lịch sử Git (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">xem Bài 7.2</a>) hay soi phản hồi và gói mã gửi xuống trình duyệt.</td><td>Soi trực tiếp header HTTP trả về (kèm header <code>Origin</code> lạ), rà lịch sử Git (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>) và kiểm các tuyến cấu hình công khai / gói mã frontend xem có lộ khoá nào không (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>).</td></tr>
<tr><td><strong>Gọi ra ngoài &amp; Tệp (<code>F07</code>, <code>F09</code>)</strong></td><td>Chỉ thử URL hợp lệ hoặc tên tệp đúng chuẩn (luồng thuận).</td><td>Thử URL loopback nội bộ (<code>127.0.0.1</code>) trên tuyến tải URL và đoạn thư mục cha (<code>../</code>) trên tuyến tải tệp ngay trong môi trường lab cục bộ cô lập.</td></tr>
<tr><td><strong>Log &amp; Nhánh lỗi (<code>F10</code>)</strong></td><td>Chỉ nhìn các phản hồi thành công <code>200</code> mà không bao giờ soi luồng log hay mã lỗi 500.</td><td>Chủ động kích hoạt lỗi phân tích an toàn trong lab cục bộ để xem thân JSON lỗi 500 VÀ kiểm log server xem có dính <code>Authorization</code>, cookie hay mật khẩu thô không.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm toán chỉ bằng một tài khoản thử ("điểm mù luồng thuận").</strong> Nếu bạn đăng nhập bằng <code>u-an</code> rồi gọi <code>GET /api/appointments/101</code>, mọi thứ trông đẹp như mơ: <code>200 OK</code>, đúng hồ sơ của An. Bạn sẽ <strong>không bao giờ</strong> phát hiện ra lỗ hổng IDOR/BOLA như <code>F03</code> nếu không tạo sẵn người dùng thứ hai (<code>u-binh</code>, lịch khám <code>#102</code>) rồi chủ động kiểm tra xem <code>u-an</code> có bị chặn khi đọc, sửa hay xoá tài nguyên của <code>u-binh</code> hay không.</p></div>

<h3>9. Bên Spring Boot / Java thì sao? — và các góc kiểm toán nâng cao</h3>
<p>Nếu dự án thực tập OJT hoặc môn học của bạn dùng <strong>Spring Boot 3 / Java</strong> thay cho Express, vẫn y nguyên 10 lỗ hổng đó — chỉ khác cú pháp! Khi kiểm toán một controller ClinicBook viết bằng Spring Boot, mắt bạn cần dừng ngay ở 5 điểm: chuỗi SQL ghép tay trong <code>@Query</code> hoặc <code>JdbcTemplate</code> (<code>F01</code>), dùng <code>th:utext</code> thay vì <code>th:text</code> trong Thymeleaf (<code>F02</code>), thiếu lọc chủ sở hữu hoặc <code>@PreAuthorize</code> ở <code>@GetMapping("/{id}")</code> (<code>F03</code>), nhận thẳng entity JPA trong <code>@RequestBody</code> thay vì một Java <code>record</code> DTO riêng (<code>F04</code>), và cấu hình CORS quá lỏng — như <code>@CrossOrigin(origins = "*")</code>, hoặc đúng bản Spring của lỗi phản chiếu Origin kèm credentials ở <code>F06</code> là <code>allowedOriginPatterns("*")</code> đi cùng <code>allowCredentials(true)</code> (vì <code>origins = "*"</code> không đi cùng credentials và trình duyệt sẽ từ chối) — kèm theo <code>server.error.include-stacktrace=always</code> (<code>F06</code>, <code>F10</code>).</p>
<p>Giải thích nhanh cú pháp Java trong đoạn dưới: từ khoá <code>record</code> (như <code>record ProfilePatchDto(...)</code>) định nghĩa gọn một lớp dữ liệu bất biến tự sinh constructor và getter, buộc Spring chỉ giải mã <em>đúng</em> các trường khai báo trong record — chặn gán hàng loạt gọn gàng; còn chú thích (annotation) <code>@AuthenticationPrincipal Jwt jwt</code> bơm trực tiếp thông tin JWT đã xác thực vào tham số hàm controller. <em>(Đoạn này là mã minh hoạ, không chạy trong bài Node.js; nó thể hiện đúng các chốt kiểm toán tương đương với Demo 3 ở trên.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ Spring Boot 3 (không chạy trong bài; tương đương các chốt kiểm ở Demo 3)</span>
<span class="tok-comment">// Điểm dừng mắt khi kiểm toán: DTO dạng record, @AuthenticationPrincipal, và truy vấn lọc theo chủ sở hữu.</span>
<span class="tok-comment">// Tệp 1: ProfilePatchDto.java</span>
public record ProfilePatchDto(
    @jakarta.validation.constraints.Size(min = 1, max = 60) String displayName
) {}

<span class="tok-comment">// Tệp 2: ClinicAuditSafeController.java</span>
@org.springframework.web.bind.annotation.RestController
@org.springframework.web.bind.annotation.RequestMapping("/api")
public class ClinicAuditSafeController {
  private final AppointmentRepository appointments;
  private final UserService users;

  public ClinicAuditSafeController(AppointmentRepository appointments, UserService users) {
    this.appointments = appointments;
    this.users = users;
  }

  <span class="tok-comment">// Chốt kiểm F03: truy vấn lọc theo CẢ id LẪN jwt.getSubject() (ownerId)</span>
  @org.springframework.web.bind.annotation.GetMapping("/appointments/{id}")
  public AppointmentDto getOwnAppointment(
      @org.springframework.security.core.annotation.AuthenticationPrincipal
      org.springframework.security.oauth2.jwt.Jwt jwt,
      @org.springframework.web.bind.annotation.PathVariable Long id) {
    return appointments.findByIdAndOwnerId(id, jwt.getSubject())
        .orElseThrow(() -&gt; new org.springframework.web.server.ResponseStatusException(
            org.springframework.http.HttpStatus.FORBIDDEN));
  }

  <span class="tok-comment">// Chốt kiểm F04: chỉ nhận ProfilePatchDto (duy nhất displayName), không nhận thẳng entity User</span>
  @org.springframework.web.bind.annotation.PatchMapping("/profile")
  public UserProfileDto patchProfile(
      @org.springframework.security.core.annotation.AuthenticationPrincipal
      org.springframework.security.oauth2.jwt.Jwt jwt,
      @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody ProfilePatchDto body) {
    return users.updateDisplayName(jwt.getSubject(), body.displayName());
  }
}</code></pre>

<p><strong>Ba góc kiểm toán nâng cao giúp bạn nổi bật khi đi làm (và phỏng vấn viên rất hay hỏi):</strong></p>
<ol>
<li><strong>Xâu chuỗi lỗ hổng (Vulnerability chaining — ghép các lỗi thành hậu quả nghiêm trọng):</strong> Nhìn riêng lẻ, <code>F02</code> (Stored XSS trên trang lịch bác sĩ) và thiếu CSP ở <code>F06</code> trông như hai phiếu lỗi tách biệt. Nhưng khi ghép lại, ghi chú chưa escape của bệnh nhân chạy <em>cùng origin (same-origin)</em> ngay trong trình duyệt bác sĩ — không có CSP chặn script hoặc chặn gửi dữ liệu ra ngoài, cộng thêm token lưu ở nơi JavaScript đọc được (như <code>localStorage</code>) hoặc request cùng origin tự gửi kèm phiên — cho phép kẻ xấu đọc thẳng dữ liệu chỉ dành cho bác sĩ qua API (lưu ý: XSS cùng origin <em>không cần</em> CORS). Còn lỗi CORS phản chiếu tuỳ tiện kèm <code>Access-Control-Allow-Credentials: true</code> ở <code>F06</code> lại tạo thành một chuỗi <em>khác origin (cross-origin)</em>: trang của kẻ xấu đặt ở origin khác có thể gọi API phòng khám và đọc phản hồi bằng cookie của nạn nhân mà không cần XSS. Khi phân loại ưu tiên, luôn tự hỏi: <em>"Nếu kẻ xấu đã có Lỗi A, thì Lỗi B mở thêm cánh cửa nào?"</em></li>
<li><strong>Các tuyến anh em và tác vụ chạy nền (Sibling routes &amp; background jobs):</strong> Tìm và xác minh <code>F03</code> ở <code>GET /api/appointments/:id</code> chưa có nghĩa là <code>DELETE /api/appointments/:id</code>, <code>GET /api/appointments/:id/pdf</code> hay cron job dọn dẹp ban đêm đã kiểm chủ sở hữu. Luôn grep mọi tuyến anh em cùng chạm vào một bảng dữ liệu.</li>
<li><strong>Lỗi mở cửa khi gặp ngoại lệ (Fail-open &mdash; <code>A10:2025 Mishandling of Exceptional Conditions</code>):</strong> Đôi khi khối <code>catch</code> quanh bước kiểm quyền hoặc tra Redis chỉ ghi một dòng cảnh báo rồi vẫn gọi <code>next()</code> cho đi qua! Khi kiểm toán, hãy đọc kỹ mọi khối <code>catch</code> trong middleware xác thực để chắc chắn gặp lỗi luôn đóng cửa an toàn (fail-closed).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tìm thấy bí mật lộ trong dự án thật nhưng quên bước xoay khoá (key rotation).</strong> Trong phòng lab ClinicBook cục bộ, chuỗi <code>sms_live_demo_9f8e7d6c5b4a</code> chỉ là chuỗi giả vô hại. Nhưng trên dự án thật, nếu cuộc kiểm toán phát hiện một khoá API thật từng lộ ở tuyến công khai hoặc trong lịch sử Git (<code>F08</code>), chỉ xoá dòng mã đó đi là <strong>chưa đủ</strong> — bất kỳ ai từng tải gói frontend hoặc clone repo đều đã giữ bản sao. Phải ghi luôn yêu cầu thu hồi và cấp khoá mới ngay trong phiếu ưu tiên (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>).</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Môi trường kiểm toán tách biệt (staging / local):</strong> Doanh nghiệp không bao giờ chạy các phép thử chẩn đoán lên cơ sở dữ liệu khách hàng thật. Đội kỹ thuật dựng môi trường staging riêng hoặc Docker Compose cục bộ kèm bộ tài khoản giả lập sẵn (<code>patientA</code>, <code>patientB</code>, <code>doctorA</code>, <code>admin</code>) để tái hiện mọi lỗi an toàn mà không chạm vào dữ liệu thật.</li>
<li><strong>Kết hợp công cụ tự động và rà soát tay hộp xám:</strong> CI chạy SAST (Semgrep/CodeQL), quét thư viện phụ thuộc và quét bí mật trên từng Pull Request (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>), còn kỹ sư thực hiện buổi rà soát hộp xám có trọng tâm trước các đợt ra mắt tính năng nhạy cảm (thanh toán, hồ sơ y tế, phân quyền đa người dùng) để bắt các lỗi logic như <code>F03</code>, <code>F04</code> và <code>F05</code>.</li>
<li><strong>Phiếu lỗi luôn đi kèm bằng chứng tái hiện:</strong> Mỗi phát hiện đã xác nhận đều có kịch bản chạy cục bộ gọn nhẹ hoặc bản ghi request/response tối giản, mã phân loại OWASP, đợt ưu tiên (<code>P0</code>/<code>P1</code>/<code>P2</code>) và người phụ trách rõ ràng — không bao giờ nhắn mơ hồ kiểu "API này thấy có vẻ không an toàn".</li>
<li><strong>Rủi ro pháp lý và nghĩa vụ báo cáo khi lộ dữ liệu y tế:</strong> Ghi chú khám bệnh, tiền sử dị ứng và hồ sơ lịch hẹn thuộc nhóm <em>dữ liệu cá nhân nhạy cảm / dữ liệu y tế</em> chịu sự điều chỉnh của pháp luật bảo vệ dữ liệu cá nhân và quy định riêng cho ngành y tế (tại Việt Nam là Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP; quốc tế có nhóm dữ liệu sức khoẻ đặc biệt theo GDPR ở châu Âu hoặc HIPAA ở Mỹ). Lộ dữ liệu bệnh án không chỉ là lỗi kỹ thuật mà còn kéo theo nghĩa vụ báo cáo sự cố bắt buộc cho cơ quan chức năng và bệnh nhân trong thời hạn luật định cùng chế tài pháp lý — vì vậy với phần mềm phòng khám, nhóm ưu tiên <code>P0-CRITICAL</code> luôn bao gồm cả lỗi đọc chéo bệnh án (<code>F03</code> IDOR/BOLA) và lộ lịch khám không cần đăng nhập.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Công ty giao bạn một ứng dụng web nhỏ có 10 lỗi bảo mật ẩn và 45 phút kiểm toán. Bạn sẽ đi theo trình tự nào?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Trước hết khoanh rõ tài sản quan trọng và các vai trò người dùng, rồi lập nhanh bản đồ bề mặt tĩnh gồm mọi route, middleware xác thực, tệp cấu hình công khai và các đích nhạy cảm (SQL, in HTML, đọc tệp, gọi HTTP ra ngoài, log). Tiếp theo chạy ứng dụng cục bộ với ít nhất hai tài khoản thường để kiểm tra phân quyền chéo (IDOR, mass assignment, thu hồi phiên) song song với injection, header/CORS, SSRF, lộ bí mật và rò rỉ trong log/lỗi 500. Cuối cùng phân loại ưu tiên các lỗi đã xác nhận theo mức phơi nhiễm và thiệt hại, đồng thời ghi rõ lý do loại dương tính giả.</li>
<li><strong>"Vì sao kiểm toán một REST API bắt buộc cần ít nhất hai tài khoản thường (không phải admin)?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Chỉ có một tài khoản thì bạn mới kiểm được xác thực (chưa đăng nhập bị trả <code>401</code>), chứ không thể phát hiện lỗi phân quyền cấp đối tượng (IDOR/BOLA). Phải cầm token của người A gọi vào ID bản ghi, khoá tệp và tuyến sửa/xoá của người B mới chứng minh được server có kiểm tra chủ sở hữu từng bản ghi hay chỉ kiểm "đã đăng nhập là cho qua".</li>
<li><strong>"Khi kiểm toán, máy quét báo 15 cảnh báo trong đó có dòng cảnh báo <code>Math.random()</code> dùng chọn màu hiệu ứng giao diện. Bạn xử lý thế nào?"</strong><br>
<em>Gợi ý trả lời gọn:</em> Tôi xác minh từng cảnh báo theo đúng ngữ cảnh bảo mật. Vì màu hiệu ứng giao diện không phải bí mật mật mã hay token phiên, tôi đánh dấu là dương tính giả (false positive) kèm một dòng giải thích ngắn gọn trong tài liệu kiểm toán, để đội dồn sức vá trước các lỗi đã xác nhận có tác động cao như SQL injection, hổng phân quyền hay lộ khoá API.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy lần lượt cả 4 script cục bộ trên máy bạn và đọc kỹ từng dòng kết quả: <code>node chay/sec-11-1-tim-lo/01-clinic-surface-map.mjs</code>, <code>node chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs</code>, <code>node chay/sec-11-1-tim-lo/03-clinic-hardened-verify.mjs</code> và <code>node chay/sec-11-1-tim-lo/04-clinic-triage-score.mjs</code>.</li>
<li>Đối chiếu kết quả của <code>01-clinic-surface-map.mjs</code> với <code>02-clinic-vuln-audit.mjs</code>: ghi ngắn gọn ra giấy hoặc ghi chú xem lỗ hổng nào trong 10 lỗi (<code>F01</code>&ndash;<code>F10</code>) bắt được từ quét tĩnh, và lỗi nào chỉ lộ ra khi chạy kiểm tra HTTP thật (vì sao).</li>
<li>Tạo một bản sao cục bộ của tệp <code>chay/sec-11-1-tim-lo/02-clinic-vuln-audit.mjs</code> rồi viết thêm phép kiểm thứ 11 riêng biệt (<code>F11</code> — Thiếu xác thực trên <code>GET /doctor/schedule</code>, <code>A01:2025</code>): xác nhận chính thức độ lệch "tĩnh &ne; runtime" ta vừa phát hiện (Demo 1 báo <code>requireAuth</code>, nhưng server ở Demo 2 thiếu <code>if (!session)</code>) bằng cách gọi <code>GET /doctor/schedule</code> không gửi header <code>Authorization</code> và khẳng định nó trả <code>HTTP 200</code> kèm tên và ghi chú bệnh nhân.</li>
<li>Cập nhật một bản sao cục bộ của tệp <code>chay/sec-11-1-tim-lo/04-clinic-triage-score.mjs</code> để thêm lỗi <code>F11</code> vừa tìm được (<code>authRequired: false</code>, <code>dataImpact: 'high'</code>) và xác nhận nó tự động xếp vào <code>Wave 1 (P0-CRITICAL)</code> cùng <code>F02</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script chạy trơn tru trên máy bạn (Demo 2 báo <code>10/10 VULN</code>, Demo 3 báo <code>10/10 SECURE</code>), bạn ghi rõ được khoảng cách giữa quét tĩnh và kiểm tra chạy thật, và bản sao cục bộ của bạn xác nhận thêm được <code>F11</code> ở mức <code>P0-CRITICAL</code> — sẵn sàng bước sang vá tận gốc ở <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Grey-box audit (kiểm toán hộp xám)</span><span class="v">Phương pháp kiểm toán kết hợp đọc mã nguồn (hộp trắng) với gửi request HTTP chẩn đoán vào ứng dụng chạy cục bộ (hộp đen).</span></div>
<div class="kv"><span class="k">Attack surface map (bản đồ bề mặt tấn công)</span><span class="v">Danh mục đầy đủ mọi tuyến HTTP, chốt xác thực, cấu hình gửi ra client và đích nhạy cảm của ứng dụng lập ra trước khi thử nghiệm.</span></div>
<div class="kv"><span class="k">IDOR / BOLA (lỗ hổng phân quyền cấp đối tượng)</span><span class="v">Truy cập nhầm hoặc trái phép vào bản ghi của người khác (như lịch khám <code>#102</code>) vì server quên kiểm tra quyền sở hữu.</span></div>
<div class="kv"><span class="k">Mass assignment (gán hàng loạt)</span><span class="v">Đổ thẳng các trường JSON từ client vào lệnh cập nhật CSDL không qua danh sách trắng, cho phép người gọi tự đổi cột nhạy cảm như <code>role</code>.</span></div>
<div class="kv"><span class="k">SSRF (giả mạo request phía server)</span><span class="v">Lợi dụng server gọi <code>fetch</code> tới một URL chưa kiểm danh sách trắng để chạm vào dịch vụ nội bộ hoặc metadata đám mây.</span></div>
<div class="kv"><span class="k">Path traversal (đi ngược thư mục)</span><span class="v">Dùng đoạn đường dẫn tương đối (<code>../</code>) thoát ra khỏi thư mục tải tệp dự kiến khi server ghép tên tệp mà không kiểm ranh giới đường dẫn chuẩn hoá.</span></div>
<div class="kv"><span class="k">Triage &amp; False positive (phân loại ưu tiên &amp; dương tính giả)</span><span class="v">Sắp xếp các lỗ hổng đã xác nhận thành từng đợt xử lý (<code>P0</code>/<code>P1</code>/<code>P2</code>) đồng thời tách và ghi chú rõ các cảnh báo không phải lỗi thật từ máy quét.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không bao giờ kiểm toán ứng dụng bằng cách đoán mò: hãy bám quy trình 5 bước lặp lại được (khoanh phạm vi &rarr; lập bản đồ tĩnh &rarr; kiểm chẩn đoán chạy thật &rarr; xác minh bản tăng cứng &rarr; phân loại ưu tiên).</li>
<li>Lập bản đồ tĩnh bắt rất nhanh các đích nguy hiểm trong mã, còn phép kiểm lúc chạy thật bắt header, phản chiếu CORS, lỗi vòng đời phiên và lỗi 500 lộ stack trace — bạn cần cả hai.</li>
<li>Luôn kiểm tra phân quyền bằng ít nhất hai tài khoản thường (<code>u-an</code> và <code>u-binh</code>) để lỗ hổng IDOR/BOLA không thể ẩn sau các lần thử luồng thuận.</li>
<li>Các thẻ và ký tự đánh dấu lành tính (như thẻ đánh dấu HTML riêng hay một dấu nháy đơn trong lab cục bộ) chứng minh nguyên nhân gốc gọn gàng mà không gây tác dụng phụ phá hỏng hệ thống thử.</li>
<li>Phân loại ưu tiên biến danh sách cảnh báo thô thành kế hoạch sửa khả thi bằng cách tính cả mức thiệt hại lẫn khả năng gọi không cần đăng nhập, kèm ghi chú rõ cho dương tính giả.</li>
<li>Giữ trọn bằng chứng tái hiện của cả 10 lỗ hổng: bước tiếp theo bạn sẽ vá tận gốc từng lỗi ở <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a> và khoá vĩnh viễn bằng bộ test CI ở <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-2-va">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 11.2 — Vá cho đúng</span><span class="lc-sub">Cầm đủ 10 lỗ hổng ClinicBook vừa xác nhận để sửa tận gốc từng lỗi, tránh kiểu vá tạm vá hổng.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-3-test">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài sắp tới: 11.3 — Test hồi quy để lỗ không quay lại</span><span class="lc-sub">Chuyển các phép kiểm kiểm toán vừa làm thành bộ test bảo mật tự động canh gác mọi Pull Request trong CI.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Bài sắp tới: 11.4 — Viết báo cáo bảo mật</span><span class="lc-sub">Đóng gói mức độ nghiêm trọng, bằng chứng tái hiện và khuyến nghị xử lý thành báo cáo bảo mật chuẩn đi làm.</span></span>
</a>
<a class="link-card" href="/courses/threat-modeling">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Threat Modeling &amp; Secure Design</span><span class="lc-sub">Học sâu hơn cách khoanh tài sản, ranh giới tin cậy và rà soát STRIDE trước khi viết dòng mã đầu tiên.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — Chuẩn phân loại chính thức</span><span class="lc-sub">Tra cứu trực tiếp các nhóm lỗ hổng bản 2025 dùng để gắn nhãn từ F01 đến F10 trên ứng dụng ClinicBook.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Cẩm nang chính thức về các tiêu chuẩn tăng cứng Node.js để đối chiếu khi kiểm toán và lập phương án vá.</span></span>
</a>
<a class="link-card" href="https://www.zaproxy.org/docs/docker/baseline-scan/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Tài liệu OWASP ZAP — Quét baseline bằng Docker</span><span class="lc-sub">Hướng dẫn chính thức kết hợp quét cấu hình/header DAST tự động cục bộ với bước kiểm toán hộp xám bằng tay.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — Fixing them properly|||11.2 — Vá cho đúng",
      slug: "sec-11-2-va",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt vá tạm và sửa tận gốc trên ứng dụng ClinicBook: xem 5 bản vá tạm bị vượt qua, vá đủ 10 lỗ hổng F01–F10 theo hai đợt, gom lớp bảo vệ dùng chung cho các tuyến anh em và đối chiếu sang Express/Prisma cùng Spring Boot 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · Capstone: break and fix an app</span>
<h2>Fix the root cause across the whole class of bugs &mdash; never slap on a band-aid patch</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Lesson 11.1</a>, you audited the local <strong>ClinicBook</strong> portal and confirmed ten real vulnerabilities (<code>F01</code>&ndash;<code>F10</code>). Knowing where bugs hide is only half the job: under deadline pressure, many developers rush in with quick string filters or one-line blacklists that silence one test payload while leaving the underlying flaw wide open. In this lesson, you will first watch five classic <strong>band-aid patches</strong> collapse on <code>127.0.0.1</code>, then remediate all ten findings at the root cause across two structured waves, centralize shared guards so sibling routes cannot drift, and compare the same controls in Express/Prisma and Spring Boot 3 before locking them down with CI regression tests in <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>.</p>

<h3>1. The leaky clinic roof &mdash; why band-aid patches always fail</h3>
<p>Picture a rainstorm hitting the medical clinic from Lesson 11.1, and water starts dripping onto the reception desk. A <strong>band-aid patch</strong> is sliding a plastic bucket under that single drip and painting over the ceiling stain. From across the lobby, the problem looks gone &mdash; until the wind shifts slightly and water runs along the next rafter straight into the records cabinet. A <strong>root-cause fix</strong> means climbing onto the roof, replacing the cracked tiles, sealing the entire flashing seam, and spraying it with a hose to verify that water cannot get in from any angle.</p>
<p>Software teams hit this exact fork in the road every week. Imagine it is the night before your SWP391 capstone defence, or your mentor during an internship (OJT) flags five security issues on your pull request. The fastest temptation is to write <code>filename.replace('../', '')</code> for path traversal, <code>delete req.body.role</code> for mass assignment, or <code>note.replace(/&lt;script&gt;/gi, '')</code> for XSS. Those edits take thirty seconds and make the original proof-of-concept string stop working &mdash; which creates a dangerous illusion of safety.</p>
<p><strong>What if you stop at a band-aid patch?</strong> Attackers never limit themselves to the single test string from your bug ticket. If you strip <code>&lt;script&gt;</code>, they use an event handler attribute such as <code>&lt;img src="x" onerror="..."&gt;</code>. If you delete <code>body.role</code>, they target a newer column such as <code>is_admin</code>. If you fix IDOR on <code>GET /api/appointments/:id</code> by copying an <code>if</code> statement into one handler, the sibling route <code>POST /api/appointments/note</code> stays wide open. Real remediation fixes the <strong>mechanism</strong> (safe APIs, strict allow-lists, shared middleware) and sweeps every sibling code path in the same family.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Isolate root cause</span><span class="lz-d">Ask <em>why</em> the boundary failed (untrusted data reached a SQL parser, HTML sink, filesystem path, or missing auth guard) &mdash; not just which input string triggered it.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Sweep sibling routes</span><span class="lz-d">Search the whole codebase for every endpoint, service method, and background job touching the same resource family (appointments, sessions, uploads, outbound HTTP).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix at a shared layer</span><span class="lz-d">Replace blocklists with allow-lists and safe primitives (parameterized SQL, output encoding, canonical path containment, central auth/ownership helpers).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify bypasses + happy paths</span><span class="lz-d">Test alternate bypass payloads, verify normal user flows still work (like names with apostrophes), and perform post-fix ops (key rotation, historical data cleanup).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Lock in regression tests</span><span class="lz-d">Turn every confirmed finding and sibling check into automated CI tests so a future refactor can never re-introduce the flaw (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</span></div>
</div>

<h3>2. The attacker's angle: real breaches from incomplete patches &mdash; and lessons from a live student project</h3>
<p>History shows that even elite engineering teams get burned when an initial security patch treats only one symptom instead of eliminating the root mechanism:</p>
<ul>
<li><strong>Apache HTTP Server (2021 &mdash; <code>CVE-2021-41773</code> &amp; <code>CVE-2021-42013</code>):</strong> A path normalization bug in Apache 2.4.49 allowed path traversal outside the document root. The initial fix shipped in 2.4.50 turned out to be incomplete &mdash; attackers bypassed it using double URL-encoded sequences, forcing an immediate second advisory (<code>CVE-2021-42013</code>) and release 2.4.51. It remains a textbook reminder that ad-hoc path cleaning loses to strict canonical containment.</li>
<li><strong>Log4Shell (2021 &mdash; <code>CVE-2021-44228</code> &rarr; <code>CVE-2021-45046</code>):</strong> When Log4j 2.15.0 shipped its first patch restricting JNDI lookups by default, researchers quickly found an incomplete edge case in certain non-default logging configurations (<code>CVE-2021-45046</code>). Maintainers closed the root cause in 2.16.0 by disabling message lookups entirely and turning off JNDI support by default.</li>
<li><strong>MOVEit Transfer (2023 &mdash; <code>CVE-2023-34362</code> and follow-up SQLi patches):</strong> After patching the first actively exploited SQL injection vector, deeper auditing across the codebase uncovered additional SQL injection paths that required subsequent patches. Fixing one reported URL without sweeping every query in the same family leaves attackers with a second doorway.</li>
</ul>

<div class="note-ct"><strong>Real remediation lessons from a live student production project (why root-cause &amp; sibling sweeps matter):</strong>
<ul>
<li><strong>Incrementing a version counter is NOT session revocation:</strong> In a live web + mobile backend, password change and role update paths incremented <code>roleVersion</code> in the database, yet none of the REST auth middlewares or <code>/auth/refresh</code> actually read it &mdash; leaving old tokens valid and refreshable for up to 30 days. The root fix created one shared helper (<code>phienConHieuLuc</code> returning <code>401 SESSION_REVOKED</code>) and wired it into all four auth/refresh entrypoints plus <code>POST /auth/logout-all</code>.</li>
<li><strong>Fixing one upload path while sibling presign routes stay open (found while authoring the Object Storage course and reproduced in a local MinIO lab; no production exploitation observed):</strong> A comment claimed unsafe upload types were rejected on every upload path, yet two presigned R2 endpoints signed client-supplied <code>ContentType</code> directly, and <code>complete</code> + a cleanup cron did not verify key ownership. The root fix routed every upload path through one <code>safePresignContentType()</code> helper (downgrading HTML/SVG/JS/XML to <code>application/octet-stream</code>), added <code>keyBelongsToUser</code> checks to both <code>complete</code> and the cron job, and logged a follow-up manual sweep for objects uploaded <em>before</em> the fix.</li>
<li><strong>State-transition cleanup &amp; constant-time comparison (found by reading source code; not observed in production):</strong> Merging an OAuth login into an unverified email/password account marked the account verified without clearing the pre-existing password; the root fix set <code>password: null</code> on unverified merges and replaced <code>===</code> on an internal header token with <code>timingSafeEqual</code> (checking byte length first).</li>
<li><strong>Re-checking privacy rules at the moment of use:</strong> In a Messenger socket handler, broadcasting offline status used a recipient list cached at connect time, leaking presence to a user blocked mid-session. The root fix moved the privacy check into a shared helper re-evaluated right at disconnect.</li>
</ul>
</div>

<h3>3. The remediation blueprint: four shared defense layers for ClinicBook</h3>
<p>Before writing a single line of fix code, map every vulnerability to the <strong>architectural layer</strong> that should own its defense. When security lives in shared layers instead of scattered route handlers, a new developer adding a route next month inherits the protection automatically:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 &middot; Edge &amp; Response Policy</span><span class="lz-v">One response middleware sets <code>Content-Security-Policy</code>, <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Referrer-Policy</code>, and checks <code>ALLOWED_ORIGINS.has(origin)</code> with <code>Vary: Origin</code> (<code>F06</code>). Public config serves non-secret flags only; third-party calls run through a backend proxy (<code>F08</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 &middot; Central Auth &amp; AuthZ</span><span class="lz-v">One <code>authenticateRequest()</code> verifier checks HMAC with <code>timingSafeEqual</code> and enforces <code>claims.ver === user.session_version</code> on every API and refresh route (<code>F05</code>). Shared ownership helpers (<code>findOwnedAppointment</code>) and strict allow-list DTOs (<code>pickAllowedProfilePatch</code>) guard every resource mutation (<code>F02</code>, <code>F03</code>, <code>F04</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 &middot; Safe I/O Primitives</span><span class="lz-v">Parameterized SQL queries (<code>?</code> placeholders, <code>F01</code>), context-aware HTML escaping (<code>escapeHtml</code>, <code>F02</code>), strict outbound URL &amp; private-IP validation &mdash; plus in production, DNS resolution, checking and pinning the resolved IP at connect time, and <code>redirect: 'error'</code> (Demo 3 verifies the URL gate only, <code>F07</code>) &mdash; and filename allow-list + canonical <code>realpathSync</code> containment + receipt owner lookup (<code>F09</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 &middot; Redacted Logs &amp; Error Boundary</span><span class="lz-v">A recursive <code>redactForLog()</code> serializer strips sensitive keys before logging, and a single top-level error boundary returns a generic <code>Internal server error</code> + opaque <code>errorId</code> while keeping diagnostic details server-side (<code>F10</code>).</span></div>
</div>

<p>We execute the remediation in <strong>two structured waves</strong> matching our triage priority from Lesson 11.1 (with OWASP Top 10:2025 categories and 2021 cross-references):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Wave 1 &middot; F01 SQL Injection &rarr; Parameterized SQL</div><div class="lz-nsub"><strong>A05:2025 Injection</strong> (formerly A03:2021) &middot; Bind <code>specialty</code> via <code>?</code> placeholder instead of concatenating strings (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Wave 1 &middot; F02 Stored XSS &amp; Unauth View &rarr; Auth + Role + <code>escapeHtml</code> + CSP</div><div class="lz-nsub"><strong>A05:2025 Injection</strong> &amp; <strong>A01:2025</strong> &middot; Gate <code>/doctor/schedule</code> to <code>doctor</code> role, escape all dynamic HTML text, and enforce strict CSP (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">2.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Wave 1 &middot; F03 IDOR / BOLA &rarr; Shared <code>owner_id</code> Helper Across All Sibling Routes</div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Enforce <code>WHERE id = ? AND owner_id = ?</code> on both appointment reads AND note writes (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Wave 1 &middot; F04 Mass Assignment &rarr; Explicit Allow-List DTO</div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Extract only validated <code>displayName</code>; ignore <code>role</code>, <code>is_admin</code>, and unknown keys (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Wave 1 &middot; F09 Path Traversal &rarr; Allow-List + Canonical <code>realpathSync</code> + Owner Check</div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Validate basename regex, confirm resolved real path stays inside <code>receipts/</code>, and verify receipt owner (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Wave 2 &middot; F05 Auth &amp; Sessions &rarr; Salted <code>scrypt</code> + Central <code>session_version</code> Check</div><div class="lz-nsub"><strong>A07:2025 Authentication Failures</strong> &amp; <strong>A04:2025</strong> &middot; Per-user random salt, <code>timingSafeEqual</code>, and version check on API + <code>/api/auth/refresh</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">4.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Wave 2 &middot; F06 CORS &amp; Headers &rarr; Exact <code>Set.has</code> + Unified Header Middleware</div><div class="lz-nsub"><strong>A02:2025 Security Misconfiguration</strong> &middot; Allow exact trusted origins with <code>Vary: Origin</code> and attach CSP, <code>nosniff</code>, <code>DENY</code> everywhere (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">5.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Wave 2 &middot; F07 SSRF &rarr; HTTPS + Host Allow-List + DNS/IP Pinning + No Redirects</div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> (formerly A10:2021) &middot; Parse via <code>new URL()</code> and block loopback/private/metadata IPs; in production also resolve DNS, check &amp; pin the resolved IP, and set <code>redirect: 'error'</code> (Demo 3 tests the URL gate only &mdash; <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">Wave 2 &middot; F08 Client Secret Leak &rarr; Server Proxy + Immediate Key Rotation</div><div class="lz-nsub"><strong>A02:2025 Security Misconfiguration</strong> &middot; Remove secret from <code>/api/public-config</code>, call SMS API via server proxy, and rotate the exposed key (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">Wave 2 &middot; F10 Leaky Logs &amp; Errors &rarr; Recursive Redaction + Opaque <code>errorId</code></div><div class="lz-nsub"><strong>A09:2025</strong> &amp; <strong>A10:2025</strong> &middot; Redact sensitive keys automatically and return generic 500 JSON with correlation ID (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; confusing "the original PoC string stopped working" with "the bug is fixed."</strong> If a bug report shows <code>?file=../secret.txt</code> and you add <code>file.replaceAll('../', '')</code>, re-running that single request returns an error and tricks you into closing the ticket. An attacker immediately tries <code>....//secret.txt</code> and walks right through. Always ask: <em>"Did I eliminate the underlying unsafe mechanism, or did I only block one spelling of the attack?"</em></p></div>

<h3>4. Hands-on Step 1: Watching five band-aid patches collapse on 127.0.0.1</h3>
<div class="callout warn"><strong>Ethics &amp; safety rule (read before running any demo):</strong> Every script in this lesson runs strictly locally on your own machine against a loopback HTTP server bound to <code>127.0.0.1</code>, an in-memory SQLite database, and isolated folders in your OS temporary directory, and tears everything down inside <code>finally</code>. Never run bypass probes against any website, school portal, API, or server you do not own or have explicit written authorization to test.</div>

<p>Before building our real fixes, let's prove <em>why</em> band-aid patches are dangerous. Demo 1 starts a "band-aid patched" ClinicBook server on <code>127.0.0.1:18575</code> where a rushed developer applied five popular shortcuts: stripping <code>&lt;script&gt;</code> tags (<code>F02</code>), deleting <code>body.role</code> (<code>F04</code>), checking <code>origin.includes('clinic.local')</code> (<code>F06</code>), blocking literal <code>"127.0.0.1"</code> and <code>"localhost"</code> strings (<code>F07</code>), and calling <code>rawFile.replaceAll('../', '')</code> (<code>F09</code>). Note two small JavaScript details in the snippet: <code>Object.entries(body)</code> loops over every <code>[key, value]</code> pair in a JSON object, and <code>fs.mkdtempSync(...)</code> creates a clean temporary folder that <code>finally</code> deletes automatically.</p>
<p>Run Demo 1 on Node 22+ (macOS, Linux, or Windows) with <code>node chay/sec-11-2-va/01-bandaid-bypass-lab.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-2-va/01-bandaid-bypass-lab.mjs (5 classic band-aid patches on 127.0.0.1:18575)</span>
<span class="tok-comment">// F02 band-aid: strips only literal &lt;script&gt; tags</span>
const bandAidNote = String(body.note || '').replace(/&lt;script&gt;/gi, '').replace(/&lt;&#92;/script&gt;/gi, '');

<span class="tok-comment">// F04 band-aid: blocklists "role", forgets newer privileged column "is_admin"</span>
delete body.role;
for (const [k, v] of Object.entries(body)) {
  if (['display_name', 'is_admin'].includes(k)) {
    db.prepare(&#96;UPDATE users SET &#36;{k} = ? WHERE id = 'u-an'&#96;).run(v);
  }
}

<span class="tok-comment">// F06 band-aid: substring match instead of exact origin allow-list</span>
if (origin &amp;&amp; origin.includes('clinic.local')) {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
}

<span class="tok-comment">// F07 band-aid: checks raw string for "127.0.0.1" or "localhost"</span>
if (rawUrl.includes('127.0.0.1') || rawUrl.includes('localhost')) {
  res.writeHead(400); return res.end('BLOCKED_BY_BANDAID');
}

<span class="tok-comment">// F09 band-aid: single-pass replaceAll('../', '') collapses '....//' back into '../'</span>
const cleaned = rawFile.replaceAll('../', '');
const targetPath = path.join(tempRoot, 'receipts', cleaned);</code></pre>

<div class="out">=== BAND-AID PATCH BYPASS LAB (http://127.0.0.1:18575) ===
[BYPASSED] F02 | Band-aid: replace(/&lt;script&gt;/gi, "")
           Evidence: Rendered raw HTML: &lt;ul&gt;&lt;li&gt;An Nguyen: Checkup &lt;img src="x" onerror="auditMarker()"&gt;&lt;/li&gt;&lt;/ul&gt;
[BYPASSED] F04 | Band-aid: delete body.role (blocklist)
           Evidence: role="patient" (blocked), but is_admin=1 (escalated!)
[BYPASSED] F06 | Band-aid: origin.includes("clinic.local")
           Evidence: ACAO=https://clinic.local.evil.example ACAC=true
[BYPASSED] F07 | Band-aid: block "127.0.0.1" &amp; "localhost"
           Evidence: 0x7f000001 resolved to loopback: {"service":"internal-billing-node","status":"internal-only"}
[BYPASSED] F09 | Band-aid: rawFile.replaceAll("../", "")
           Evidence: ....// collapsed to ../ and read: "INTERNAL_CLINIC_CONFIG_SAMPLE"

Summary: 5/5 band-aid patches were bypassed — fix root causes, not symptoms.</div>

<p>Read every single line of that output &mdash; all five shortcuts broke on the very first bypass attempt:</p>
<ul>
<li><strong>F02:</strong> HTML executes JavaScript in dozens of places besides <code>&lt;script&gt;</code> tags, including <code>onerror</code> on <code>&lt;img&gt;</code>. Stripping one tag leaves all other sinks intact.</li>
<li><strong>F04:</strong> Blocklisting <code>body.role</code> breaks the moment a teammate adds a second privileged flag like <code>is_admin</code> (or <code>verified</code>) to the table.</li>
<li><strong>F06:</strong> Any attacker can register <code>clinic.local.evil.example</code> &mdash; it contains the substring <code>"clinic.local"</code>, so the server happily reflects it with <code>Access-Control-Allow-Credentials: true</code>!</li>
<li><strong>F07:</strong> The string <code>http://0x7f000001:18575/internal-health</code> contains neither <code>"127.0.0.1"</code> nor <code>"localhost"</code>, yet the URL parser normalizes hexadecimal IPv4 <code>0x7f000001</code> straight to <code>127.0.0.1</code> and reaches the internal billing endpoint.</li>
<li><strong>F09:</strong> Removing <code>../</code> once from <code>....//clinic-private-note.txt</code> deletes the middle <code>../</code> and stitches the outer <code>..</code> and <code>/</code> back together into <code>../clinic-private-note.txt</code>!</li>
</ul>

<h3>5. Hands-on Step 2: Wave 1 root-cause fixes &mdash; F01, F02, F03, F04, and F09</h3>
<p>Now let's replace every band-aid with its true root-cause control for <strong>Wave 1 (P0 Critical)</strong> on <code>127.0.0.1:18576</code>. Notice that this script uses Node's built-in <code>node:sqlite</code> (<code>DatabaseSync</code> runs without extra flags on Node &ge; 22.13 / 23.4, printing a normal <code>ExperimentalWarning</code>; on Node 22.5&ndash;22.12 pass <code>--experimental-sqlite</code>). Let's unpack two important Node.js helpers used in Wave 1:</p>
<ul>
<li><code>path.resolve(receiptsDir, fileParam)</code> computes the absolute normalized path, and <code>fs.realpathSync(candidate)</code> resolves any symbolic links on disk; checking <code>realTarget.startsWith(receiptsDir + path.sep)</code> (notice the trailing <code>path.sep</code>!) guarantees the file stays inside <code>receipts/</code> and cannot match a sibling directory like <code>receipts-backup/</code>. Crucially, <code>receiptsDir</code> itself must also be initialized with <code>fs.realpathSync(...)</code> &mdash; for example, on macOS <code>os.tmpdir()</code> returns <code>/var/...</code> while <code>realpathSync</code> resolves files to <code>/private/var/...</code>; without canonicalizing <code>receiptsDir</code> first, <code>startsWith</code> always returns <code>false</code> and every legitimate receipt fails with HTTP <code>400</code>.</li>
<li><code>crypto.timingSafeEqual(a, b)</code> compares two equal-length <code>Buffer</code> objects in constant time so response timing cannot leak signature bytes one character at a time.</li>
</ul>
<p>Also notice what we verify in Demo 2: we don't only test attacks &mdash; we also test <strong>happy paths</strong>. A parameterized query for <code>F01</code> safely blocks <code>cardiology' OR '1'='1</code> <em>while still returning</em> <code>Dr. O'Connor</code> under specialty <code>"children's care"</code> (a quote-stripping band-aid would have broken legitimate apostrophes!). And for <code>F03</code>, our shared helper <code>findOwnedAppointment</code> protects <strong>both</strong> reading an appointment and writing a note to it.</p>
<p>Run <code>node chay/sec-11-2-va/02-wave1-root-fixes.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-2-va/02-wave1-root-fixes.mjs (shared root-cause helpers for Wave 1)</span>
<span class="tok-comment">// F03: Every route touching an appointment calls this single ownership query</span>
function findOwnedAppointment(db, apptId, userId) {
  return db
    .prepare('SELECT id, owner_id, patient_name, note FROM appointments WHERE id = ? AND owner_id = ?')
    .get(apptId, userId);
}

<span class="tok-comment">// F04: Strict allow-list DTO (ignores role, is_admin, and unknown keys)</span>
function pickAllowedProfilePatch(body) {
  const patch = {};
  if (typeof body?.displayName === 'string') {
    const trimmed = body.displayName.trim();
    if (trimmed.length &gt;= 2 &amp;&amp; trimmed.length &lt;= 60) patch.displayName = trimmed;
  }
  return patch;
}

<span class="tok-comment">// F09: Canonicalize receiptsDir once at startup (same realpath basis as realTarget)</span>
const receiptsDir = fs.realpathSync(path.join(tempRoot, 'receipts'));

function resolveSafeReceiptPath(receiptsDir, fileParam) {
  if (typeof fileParam !== 'string' || !/^[a-z0-9-]+&#92;.txt$/i.test(fileParam)) return null;
  const candidate = path.resolve(receiptsDir, fileParam);
  if (!candidate.startsWith(receiptsDir + path.sep)) return null;
  if (!fs.existsSync(candidate)) return null;
  const realTarget = fs.realpathSync(candidate);
  return realTarget.startsWith(receiptsDir + path.sep) ? realTarget : null;
}

<span class="tok-comment">// F01: Parameterized query binds user input as data, never SQL syntax</span>
const rows = db.prepare('SELECT id, full_name, specialty FROM doctors WHERE specialty = ?').all(spec);</code></pre>

<div class="out">=== WAVE 1 ROOT-CAUSE FIX VERIFICATION (http://127.0.0.1:18576) ===
[ROOT-FIXED] F01 | SQLi probe rows=0; legit apostrophe match="Dr. O'Connor"
[ROOT-FIXED] F02 | anon=401, patient=403, doctor=200 with escaped HTML
[ROOT-FIXED] F03 | own read=200; cross-patient read=403; cross-patient write=403
[ROOT-FIXED] F04 | displayName="An N.", role="patient", is_admin=0
[ROOT-FIXED] F09 | ../=400, ....//=400, other-user=403, own=200

Summary: 5/5 Wave 1 root-cause fixes verified (security + happy paths).</div>

<p>Look closely at <code>F09</code> in that output: our root fix added <strong>two layers of protection</strong>. First, <code>resolveSafeReceiptPath</code> rejects both <code>../</code> and <code>....//</code> with HTTP <code>400</code>. Second, checking the <code>receipts</code> ownership table blocks patient An from requesting Binh's valid filename <code>rcpt-102.txt</code> with HTTP <code>403</code> &mdash; closing a hidden IDOR right inside the receipt download route while keeping An's own <code>rcpt-101.txt</code> working with HTTP <code>200</code>!</p>

<h3>6. Hands-on Step 3: Wave 2 root-cause fixes &mdash; F05, F06, F07, F08, and F10</h3>
<p>Next, Wave 2 fixes the five cross-cutting infrastructure, authentication, SSRF, secrets, and observability flaws on <code>127.0.0.1:18577</code>. Look at three Node.js built-ins we rely on so we don't even need third-party libraries for core crypto and validation:</p>
<ul>
<li><code>crypto.scryptSync(password, salt, 32)</code> runs a slow, memory-hard password key derivation function with a fresh 16-byte random salt per user &mdash; replacing fast unsalted SHA-256 (<code>F05</code>).</li>
<li><code>net.isIPv4(clean)</code> and <code>net.isIPv6(clean)</code> detect IP literals <em>after</em> <code>new URL()</code> normalizes hex/octal/decimal forms (so <code>0x7f000001</code> becomes <code>127.0.0.1</code> before our private/loopback/metadata IP check runs, closing <code>F07</code>).</li>
<li><code>Vary: Origin</code> tells browsers and CDNs not to serve a cached CORS response generated for <code>https://clinic.local</code> to another origin (<code>F06</code>).</li>
</ul>
<p>Run <code>node chay/sec-11-2-va/03-wave2-auth-ssrf-edge.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-2-va/03-wave2-auth-ssrf-edge.mjs (Wave 2 root-cause helpers)</span>
<span class="tok-comment">// F05: Teaching-only HMAC verifier (production: use jose/jsonwebtoken with pinned algorithms + exp)</span>
<span class="tok-comment">// Enforces timingSafeEqual, exp &gt; now, expected token typ ('access' vs 'refresh'), and session_version</span>
function authenticateRequest(req, db, expectedType = 'access') {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const [body, sig] = authHeader.slice(7).split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof claims.exp !== 'number' || claims.exp &lt;= nowSec) return null;
  if (claims.typ !== expectedType) return null;
  const user = db.prepare('SELECT id, role, session_version FROM users WHERE id = ?').get(claims.sub);
  if (!user || user.session_version !== claims.ver) return null;
  return { ...user, tokenType: claims.typ };
}

<span class="tok-comment">// F07: URL gate only in this offline demo (production ALSO needs DNS lookup, IP pinning &amp; redirect: 'error')</span>
function validateOutboundAvatarUrl(rawUrl) {
  let parsed;
  try { parsed = new URL(String(rawUrl || '')); } catch { return { ok: false, reason: 'INVALID_URL' }; }
  if (parsed.protocol !== 'https:') return { ok: false, reason: 'HTTPS_REQUIRED' };
  if (parsed.username || parsed.password) return { ok: false, reason: 'USERINFO_DISALLOWED' };
  if (isBlockedIpLiteral(parsed.hostname)) return { ok: false, reason: 'PRIVATE_OR_LOOPBACK_IP' };
  if (!ALLOWED_AVATAR_HOSTS.has(parsed.hostname.toLowerCase())) return { ok: false, reason: 'HOST_NOT_ALLOWED' };
  return { ok: true, url: parsed.toString() };
}

<span class="tok-comment">// F10: Recursive redaction serializer + central 500 boundary with opaque errorId</span>
function redactForLog(value) {
  if (Array.isArray(value)) return value.map(redactForLog);
  if (value &amp;&amp; typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : redactForLog(v);
    }
    return out;
  }
  return value;
}</code></pre>

<div class="out">=== WAVE 2 ROOT-CAUSE FIX VERIFICATION (http://127.0.0.1:18577) ===
[ROOT-FIXED] F05 | old /api/me=401, old /api/auth/refresh=401, refresh-as-access=401, expired=401, salted scrypt verify=true
[ROOT-FIXED] F06 | evil-origin ACAO=NONE; good-origin ACAO=https://clinic.local; Vary=Origin
[ROOT-FIXED] F07 | 0x7f000001=400, 169.254.169.254=400, cdn.clinic.example=200 (URL gate only; no live fetch)
[ROOT-FIXED] F08 | publicKeys=clinicName,smsEnabled; proxy keyVersion=v2-rotated
[ROOT-FIXED] F10 | rawBearerInLogs=false, redactedEntries=14, client500="Internal server error" (ERR-2a2edecb)

Summary: 5/5 Wave 2 root-cause fixes verified (auth, edge, SSRF, proxy, logs).</div>

<p>Notice two subtle wins in Wave 2: first, for <code>F05</code>, changing the password kills <strong>both</strong> the old access token on <code>/api/me</code> AND the old refresh token on <code>/api/auth/refresh</code> (preventing the exact 30-day stale-refresh bug from our real student project!), while also rejecting expired tokens and refusing a refresh token presented to <code>/api/me</code>. Second, for <code>F08</code>, removing the SMS key from <code>/api/public-config</code> is paired with moving the provider call behind a server-side proxy <code>/api/clinic/send-reminder</code> using a <strong>rotated runtime secret</strong> (<code>v2-rotated</code>).</p>

<div class="callout warn"><strong>Two production boundaries you must NOT skip after reading Demo 3:</strong>
<ul>
<li><strong>F05 &mdash; Hand-rolled HMAC tokens are a teaching toy only:</strong> Real tokens must always carry an expiration claim <code>exp</code> (checked via <code>claims.exp &gt; now</code>), and regular API routes must strictly require <code>typ === 'access'</code> so a long-lived refresh token can never act as an access token. Never copy a custom HMAC parser into production &mdash; use a vetted library such as <code>jose</code> or <code>jsonwebtoken</code> with pinned <code>algorithms</code> (e.g., <code>['HS256']</code> or <code>['RS256']</code>) and mandatory <code>exp</code> enforcement.</li>
<li><strong>F07 &mdash; Demo 3 checks the URL gate only, not live redirects or DNS:</strong> Because this script runs offline on localhost, it never invokes a real outbound <code>fetch()</code> &mdash; HTTP <code>200</code> on <code>cdn.clinic.example</code> only proves the URL passed syntax, scheme, IP-literal, and host allow-list validation. In production, a hostname allow-list alone cannot prevent an allowed domain from resolving to a private/loopback IP (via misconfiguration or DNS rebinding): you must resolve DNS explicitly, verify every returned IP is public, <strong>connect directly to that validated IP (IP pinning)</strong>, and disable automatic redirects with <code>redirect: 'error'</code> (or route outbound calls through a hardened egress proxy).</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; deleting a leaked secret from the code without rotating it.</strong> If <code>NEXT_PUBLIC_SMS_API_KEY</code> ever shipped to a public endpoint or got committed to Git history (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Lesson 7.2</a>), assume it was already copied. Removing it from <code>/api/public-config</code> stops <em>future</em> leaks, but the old key remains valid at the SMS provider until you revoke it, generate a fresh key, inject it via server runtime env, and check provider billing logs for unauthorized usage (<a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>).</p></div>

<h3>7. Hands-on Step 4: Fixing the whole class &mdash; hunting sibling routes with centralized guards</h3>
<p>Even after fixing all ten findings individually, one classic failure mode remains: <strong>sibling-route drift</strong>. Whenever you fix a security bug by editing only the single route named in a ticket, sibling endpoints in the same feature family silently stay vulnerable &mdash; just like the two R2 presign routes that skipped <code>assertSafeUploadType</code> and the <code>/auth/refresh</code> route that skipped <code>roleVersion</code> in the real student project above.</p>
<p>Demo 4 is an <strong>illustrative coverage model</strong> &mdash; it does <em>not</em> scan real source files. Its <code>routeTableBefore</code> flags (such as <code>checksOwner: false</code>) are hand-written metadata representing ad-hoc patches, and <code>[AFTER]</code> simply copies <code>sharedControls</code> by route family to visualize why centralized guards close sibling gaps uniformly. Run <code>node chay/sec-11-2-va/04-shared-guard-audit.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-2-va/04-shared-guard-audit.mjs (illustrative model — hardcoded route metadata, not a scanner)</span>
const sharedControls = {
  appointment: { checksSessionVersion: true, checksOwner: true, usesSafeType: null },
  session:     { checksSessionVersion: true, checksOwner: null, usesSafeType: null },
  file:        { checksSessionVersion: true, checksOwner: true, usesSafeType: true }
};

function auditSiblingCoverage(table) {
  const gaps = [];
  for (const r of table) {
    if (r.checksSessionVersion === false) gaps.push(&#96;&#36;{r.route} -&gt; missing session_version check&#96;);
    if (r.checksOwner === false) gaps.push(&#96;&#36;{r.route} -&gt; missing owner_id check (IDOR sibling)&#96;);
    if (r.usesSafeType === false) gaps.push(&#96;&#36;{r.route} -&gt; missing safe upload content-type guard&#96;);
  }
  return gaps;
}</code></pre>

<div class="out">=== SIBLING-ROUTE &amp; SHARED-GUARD COVERAGE MODEL (ILLUSTRATIVE) ===

[BEFORE] Ad-hoc per-route patching (7 routes audited):
  - GAP: POST /api/appointments/note -&gt; missing owner_id check (IDOR sibling)
  - GAP: DELETE /api/appointments/:id -&gt; missing owner_id check (IDOR sibling)
  - GAP: POST /api/auth/refresh -&gt; missing session_version check
  - GAP: POST /api/receipts/presign -&gt; missing safe upload content-type guard
  Total sibling gaps: 4

[AFTER] Centralized shared guards (7 routes audited):
  Total sibling gaps: 0
  Status: ALL route families enforce uniform session, ownership, and file guards.</div>

<p><strong>How to find missing guards for real in an actual project:</strong> Because Demo 4 is only a conceptual model, real audits combine two concrete techniques against your actual code: (1) sweep every declared endpoint from the command line using <code>grep -rnE "router&#92;.(get|post|patch|delete)" src/</code> and inspect each route's middleware chain &amp; database ownership query, and (2) write an automated test that walks Express's live <code>app._router.stack</code> (including nested sub-routers) and fails CI whenever any non-public route is missing <code>requireActiveSession</code>. <em>(The real-project check snippet below is illustrative and not executed in this lesson.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// 1. Real CLI sweep: list every Express route and cross-check its middleware chain</span>
<span class="tok-comment">//    grep -rnE "router&#92;.(get|post|patch|delete)" src/</span>

<span class="tok-comment">// 2. Real Express automated test: walk app._router.stack to catch routes missing requireActiveSession</span>
const PUBLIC_ROUTES = new Set(['GET /api/public-config', 'POST /api/auth/login']);

function findUnprotectedRoutes(stack, prefix = '') {
  const missing = [];
  for (const layer of stack) {
    if (layer.route) {
      const names = layer.route.stack.map((s) =&gt; s.handle.name);
      for (const method of Object.keys(layer.route.methods)) {
        const key = &#96;&#36;{method.toUpperCase()} &#36;{prefix}&#36;{layer.route.path}&#96;;
        if (!PUBLIC_ROUTES.has(key) &amp;&amp; !names.includes('requireActiveSession')) {
          missing.push(key);
        }
      }
    } else if (layer.name === 'router' &amp;&amp; layer.handle?.stack) {
      missing.push(...findUnprotectedRoutes(layer.handle.stack, prefix));
    }
  }
  return missing;
}</code></pre>

<p>In a real Node.js + Express + Prisma + PostgreSQL project (your main stack), centralizing controls looks clean and concise. Every protected router mounts one shared <code>requireActiveSession</code> middleware, every appointment query scopes by <code>ownerId: req.user.id</code> in the service layer, and Prisma's typed query methods parameterize SQL automatically. <em>(This snippet is illustrative and not executed in this lesson; it implements the same controls verified in Demos 2 and 3 above.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express + Prisma root-cause controls (not executed here; same behaviour as Demos 2 &amp; 3)</span>
export async function requireActiveSession(req, res, next) {
  const claims = verifyJwtWithTimingSafeCheck(req.headers.authorization);
  if (!claims) return res.status(401).json({ error: 'UNAUTHORIZED' });
  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, role: true, sessionVersion: true }
  });
  if (!user || user.sessionVersion !== claims.ver) {
    return res.status(401).json({ error: 'SESSION_REVOKED' });
  }
  req.user = user;
  return next();
}

<span class="tok-comment">// Shared service helper: impossible for a caller to forget ownerId or leak extra Prisma fields</span>
export async function updateOwnedAppointmentNote(apptId, userId, rawNote) {
  const note = String(rawNote || '').trim().slice(0, 200);
  const res = await prisma.appointment.updateMany({
    where: { id: apptId, ownerId: userId },
    data: { note }
  });
  if (res.count === 0) throw new ForbiddenError('FORBIDDEN_APPOINTMENT');
}

<span class="tok-comment">// Allow-list DTO: only displayName is passed to Prisma</span>
router.patch('/api/profile', requireActiveSession, async (req, res) =&gt; {
  const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim().slice(0, 60) : '';
  if (displayName.length &lt; 2) return res.status(400).json({ error: 'INVALID_DISPLAY_NAME' });
  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: { displayName },
    select: { id: true, email: true, displayName: true, role: true }
  });
  return res.json(updated);
});</code></pre>

<h3>8. Root-cause fix vs. incomplete band-aid across all 10 vulnerabilities</h3>
<p>Keep this comparison matrix handy whenever you review your own fix PR or audit a teammate's patch. To <strong>verify</strong> any fix manually before writing automated CI tests (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>), run three checks: (1) re-run the original finding + 2&ndash;3 bypass variants, (2) run a happy-path functional test with edge-case valid input (apostrophes, valid origin, own receipt), and (3) grep the codebase for sibling routes using the same pattern.</p>

<table>
<thead>
<tr><th>Finding</th><th>Band-aid patch (why it fails)</th><th>Root-cause fix (how it holds)</th><th>Post-fix verification</th></tr>
</thead>
<tbody>
<tr><td><code>F01</code> SQLi</td><td>Strip <code>'</code> or block words like <code>OR</code> / <code>UNION</code> (breaks names like <code>O'Connor</code>; misses numeric/comment SQLi).</td><td>Parameterized queries (<code>?</code> / <code>$1</code>) or Prisma typed filters everywhere.</td><td>Probe <code>' OR '1'='1</code> returns 0 rows; <code>"children's care"</code> still matches <code>Dr. O'Connor</code>.</td></tr>
<tr><td><code>F02</code> Stored XSS &amp; Unauth</td><td>Regex-strip <code>&lt;script&gt;</code>; hide doctor link in UI without server auth check.</td><td>Server-side auth + <code>role === 'doctor'</code> + context-aware HTML escaping + strict CSP.</td><td><code>401</code> anon, <code>403</code> patient, <code>&lt;img onerror=...&gt;</code> rendered as harmless text.</td></tr>
<tr><td><code>F03</code> IDOR / BOLA</td><td>Switch numeric IDs to UUIDs without owner checks; fix <code>GET</code> while forgetting <code>POST</code>/<code>DELETE</code>.</td><td>Shared service helper enforcing <code>owner_id = session.id</code> on every read/write/delete route.</td><td>Two-account matrix: An reads #101 (<code>200</code>), blocked on Binh's #102 read &amp; write (<code>403</code>).</td></tr>
<tr><td><code>F04</code> Mass Assignment</td><td><code>delete req.body.role</code> blocklist (breaks as soon as <code>is_admin</code> or <code>verified</code> is added).</td><td>Explicit allow-list DTO picking only approved editable fields with schema validation.</td><td>PATCH sending <code>role</code>, <code>is_admin</code>, and <code>displayName</code> changes only <code>displayName</code>.</td></tr>
<tr><td><code>F05</code> Auth / Sessions</td><td><code>sha256(pw + pepper)</code>; increment <code>session_version</code> without reading it in auth/refresh middleware.</td><td>Per-user salted <code>scrypt</code>/<code>argon2id</code> + <code>timingSafeEqual</code> + version check on all API &amp; refresh routes.</td><td>Password change invalidates old access AND refresh tokens (<code>401</code>); DB stores salted KDF hash.</td></tr>
<tr><td><code>F06</code> CORS &amp; Headers</td><td><code>origin.includes('clinic.local')</code>; adding headers manually to one route.</td><td>Global middleware setting CSP/<code>nosniff</code>/<code>DENY</code> + exact <code>Set.has(origin)</code> + <code>Vary: Origin</code>.</td><td><code>clinic.local.evil.example</code> gets no <code>ACAO</code>; <code>clinic.local</code> gets exact <code>ACAO</code> + <code>Vary</code>.</td></tr>
<tr><td><code>F07</code> SSRF</td><td>Block <code>"127.0.0.1"</code> and <code>"localhost"</code> strings (bypassed by <code>0x7f000001</code>, <code>[::1]</code>, redirects).</td><td><code>new URL()</code> + <code>https:</code> only + exact host allow-list + resolve DNS, verify public IP &amp; <strong>pin connection to that IP</strong> + <code>redirect: 'error'</code> (or egress proxy).</td><td>Demo 3 tests URL/IP-literal gate only (<code>0x7f000001</code> &amp; <code>169.254.169.254</code> &rarr; <code>400</code>; <code>cdn.clinic.example</code> passes validation <code>200</code> with no live <code>fetch</code>); in staging also test 302-redirect &amp; private-DNS rejection.</td></tr>
<tr><td><code>F08</code> Client Secret</td><td>Rename <code>NEXT_PUBLIC_*</code> or Base64-encode it; delete from code without rotating leaked key.</td><td>Remove from public config, proxy calls through backend runtime env, and rotate exposed key.</td><td><code>/api/public-config</code> contains non-secret flags only; old key revoked at provider.</td></tr>
<tr><td><code>F09</code> Path Traversal</td><td><code>file.replaceAll('../', '')</code> (bypassed by <code>....//</code>); checking path without verifying receipt owner.</td><td>Strict filename allow-list regex + <code>path.resolve</code> + <code>fs.realpathSync</code> prefix check + owner lookup.</td><td><code>../</code> &amp; <code>....//</code> return <code>400</code>; Binh's receipt returns <code>403</code>; own receipt returns <code>200</code>.</td></tr>
<tr><td><code>F10</code> Logs &amp; Errors</td><td>Remove one <code>console.log</code> while leaving request logger dumping headers and 500 returning <code>err.stack</code>.</td><td>Central recursive log redactor + top-level error boundary returning generic message + <code>errorId</code>.</td><td>Logs contain <code>[REDACTED]</code> (zero raw Bearer tokens); 500 JSON hides SQL/stack behind <code>errorId</code>.</td></tr>
</tbody>
</table>

<h3>9. Over in Spring Boot / Java &mdash; plus advanced remediation edge cases</h3>
<p>If your OJT team builds services in <strong>Spring Boot 3 / Java</strong> (<a href="/courses/spring-boot">Spring Boot course</a>), the exact same root-cause principles map cleanly to Spring's built-in primitives. Notice two concise Java features used below: a Java <code>record</code> declares an immutable allow-list DTO in one line (because <code>role</code> and <code>isAdmin</code> do not exist on the record, Spring's Jackson mapper can never bind them), and <code>@PreAuthorize("hasRole('DOCTOR')")</code> enforces role-based access control centrally before the controller method body even executes. Watch out for one classic Spring Security fail-open trap: <code>@PreAuthorize</code> only takes effect when <code>@EnableMethodSecurity</code> is placed on a <code>@Configuration</code> class (without it, Spring silently ignores the annotation with zero startup error!), and <code>hasRole('DOCTOR')</code> automatically prepends <code>ROLE_</code> so a doctor's authority must be <code>ROLE_DOCTOR</code> &mdash; always add an automated test confirming a patient token receives HTTP <code>403</code>. For path traversal (<code>F09</code>), Java's <code>Path.resolve(name).normalize().startsWith(baseDir)</code> mirrors Node's <code>path.resolve</code> containment check. <em>(This snippet is illustrative and not executed in this lesson; it mirrors Demos 2 and 3 above.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3 root-cause controls (not executed here; mirrors Demos 2 &amp; 3)</span>
public record ProfilePatchDto(
    @NotBlank @Size(min = 2, max = 60) String displayName
) {}

@RestController
@RequestMapping("/api")
public class HardenedClinicController {

    <span class="tok-comment">// F02: Central role guard (requires @EnableMethodSecurity on SecurityConfig &amp; authority ROLE_DOCTOR)</span>
    @GetMapping("/doctor/schedule")
    @PreAuthorize("hasRole('DOCTOR')")
    public List&lt;AppointmentSummaryDto&gt; doctorSchedule() {
        return appointmentService.listAllForDoctor();
    }

    <span class="tok-comment">// F03: Ownership derived strictly from authenticated JWT subject, never client body</span>
    @GetMapping("/appointments/{id}")
    public AppointmentDto getOwnAppointment(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.findByIdAndOwnerId(id, jwt.getSubject())
            .orElseThrow(() -&gt; new AccessDeniedException("FORBIDDEN_APPOINTMENT"));
    }

    <span class="tok-comment">// F04: Allow-list record DTO accepts only validated displayName</span>
    @PatchMapping("/profile")
    public ProfileDto updateProfile(@Valid @RequestBody ProfilePatchDto dto, @AuthenticationPrincipal Jwt jwt) {
        return userService.updateDisplayName(jwt.getSubject(), dto.displayName().trim());
    }

    <span class="tok-comment">// F09: Allow-list filename + canonical Path containment + owner check</span>
    public Path resolveSafeReceipt(Path receiptsRoot, String fileName) throws IOException {
        if (!fileName.matches("^[a-zA-Z0-9-]+&#92;&#92;.txt$")) throw new IllegalArgumentException("INVALID_RECEIPT_FILE");
        Path base = receiptsRoot.toRealPath();
        Path target = base.resolve(fileName).normalize();
        if (!target.startsWith(base) || !Files.exists(target)) throw new IllegalArgumentException("INVALID_RECEIPT_FILE");
        Path realTarget = target.toRealPath();
        if (!realTarget.startsWith(base)) throw new IllegalArgumentException("INVALID_RECEIPT_FILE");
        return realTarget;
    }
}</code></pre>

<p>Once your core controls are in place, watch out for three <strong>advanced remediation traps</strong> that frequently show up in senior reviews and technical interviews:</p>
<ul>
<li><strong>SSRF TOCTOU (DNS Rebinding) &amp; Redirect Hops:</strong> Validating a hostname or resolving DNS once before calling <code>fetch()</code> can still be bypassed if the remote server responds with an HTTP <code>302</code> pointing to <code>http://169.254.169.254</code>, or if an attacker's DNS record with TTL=0 switches from a public IP during validation to <code>127.0.0.1</code> during the actual TCP connection. Always resolve DNS, validate the returned IP is public, <strong>pin the socket connection directly to that validated IP</strong> (so no second DNS lookup occurs), and set <code>redirect: 'error'</code> (or route egress through a dedicated outbound proxy).</li>
<li><strong>Second-Order Vulnerabilities &amp; Pre-Patch Data:</strong> Fixing an upload or write route today does not automatically neutralize bad data stored <em>yesterday</em>. Unsanitized HTML notes sitting in SQLite still require output-time escaping; weak SHA-256 password hashes need transparent re-hashing to <code>scrypt</code>/<code>argon2id</code> on next successful login (or a forced reset if a breach occurred); dangerous <code>text/html</code> files already sitting in an object bucket need a one-time backfill scan &mdash; exactly like the pre-14/11 objects noted in our real student project.</li>
<li><strong>Fail-Open Exception Handling (<code>A10:2025 Mishandling of Exceptional Conditions</code>):</strong> Never write a <code>try/catch</code> inside an authentication or authorization guard that falls through to <code>next()</code> or returns <code>true</code> when Redis or PostgreSQL throws a timeout. Security checks must always <strong>fail closed</strong> (return <code>401</code>/<code>403</code>/<code>500</code> on unexpected errors).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; bundling security fixes into a giant unrelated feature PR.</strong> Mixing a critical IDOR or session-revocation patch with 40 files of UI refactoring slows down code review, hides sibling gaps inside noisy diffs, and makes emergency rollback risky. Keep every security fix small, focused on one root cause + its sibling routes, and ship it alongside targeted regression tests (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</p></div>

<h3>How companies do it in practice</h3>
<p>On a real engineering team, fixing a security finding follows a disciplined checklist before the PR gets approved and deployed:</p>
<ul>
<li><strong>Root-cause note in the PR description:</strong> State the broken invariant (e.g., <em>"appointments could be mutated without matching <code>owner_id</code>"</em>), list every sibling route grepped and audited, and explain why the fix closes the class rather than one input string.</li>
<li><strong>Dual verification before merge:</strong> Every security PR proves two things &mdash; the exploit + bypass variants are blocked, AND legitimate edge cases (such as <code>Dr. O'Connor</code> or valid <code>https://clinic.local</code> origins) still pass without regressions.</li>
<li><strong>Operational follow-through after deploy:</strong> If credentials leaked (<code>F08</code>), rotate keys and inspect provider logs; if sessions were unrevoked (<code>F05</code>), verify old tokens immediately receive <code>401 SESSION_REVOKED</code> after deploy; if unsafe files were uploaded previously, run a backfill audit on existing storage prefixes.</li>
<li><strong>Never stop at manual checks:</strong> Immediately convert every fixed finding into an automated test in CI (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>) and document the before/after evidence in your security report (<a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"A developer fixed path traversal by running <code>filename.replace('../', '')</code>. Why would you reject this PR, and how would you fix it properly?"</strong><br>
<em>Concise answer:</em> Single-pass string removal is trivially bypassed by nested sequences like <code>....//</code> (which collapse back into <code>../</code>) and ignores URL encoding or symlinks. The root fix validates the filename against a strict allow-list (or maps opaque database IDs to stored keys), resolves the canonical real path (<code>path.resolve</code> + <code>fs.realpathSync</code>), verifies it starts with <code>baseDir + path.sep</code>, and checks that the authenticated user owns that file.</li>
<li><strong>"We migrated password hashing from SHA-256 to <code>scrypt</code> and added a <code>session_version</code> column that increments on password reset. Are we done?"</strong><br>
<em>Concise answer:</em> Not until two extra things are true: (1) every authentication middleware AND the token-refresh endpoint actually compare the token's version claim against the database's current <code>session_version</code>, and (2) you have a migration plan for existing SHA-256 hashes (re-hashing on next login or forcing resets if exposure is suspected) plus automated tests proving stale tokens die immediately.</li>
<li><strong>"You fixed an IDOR bug on <code>GET /api/appointments/:id</code>. What else should you check before closing the ticket?"</strong><br>
<em>Concise answer:</em> Sweep every sibling endpoint and background job touching appointments (<code>POST /note</code>, <code>PATCH</code>, <code>DELETE</code>, receipt download, PDF export), move the <code>owner_id = session.id</code> check into a shared service/repository helper so no route can bypass it, and add multi-user automated tests so future routes cannot regress.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-11-2-va/01-bandaid-bypass-lab.mjs</code> and inspect why all five shortcuts (<code>F02</code>, <code>F04</code>, <code>F06</code>, <code>F07</code>, <code>F09</code>) report <code>[BYPASSED]</code>. Try adding a second SSRF bypass probe using decimal IP <code>http://2130706433:18575/internal-health</code> to watch it bypass the same string filter too.</li>
<li>Run <code>node chay/sec-11-2-va/02-wave1-root-fixes.mjs</code> and inspect <code>findOwnedAppointment</code>, <code>pickAllowedProfilePatch</code>, and <code>resolveSafeReceiptPath</code>. Add one extra test inside the <code>try</code> block sending <code>{ appointmentId: 102, note: 'Extra probe' }</code> as <code>u-an</code> or a symlink/invalid extension like <code>rcpt-101.env</code> and verify it stays blocked while <code>u-an</code> reading <code>rcpt-101.txt</code> still returns <code>200</code>.</li>
<li>Run <code>node chay/sec-11-2-va/03-wave2-auth-ssrf-edge.mjs</code> and examine <code>authenticateRequest</code>, <code>validateOutboundAvatarUrl</code>, and <code>redactForLog</code>. Add a check sending <code>https://cdn.clinic.example@127.0.0.1/internal-health</code> (userinfo trick!) and confirm <code>validateOutboundAvatarUrl</code> blocks it with HTTP <code>400</code> (<code>USERINFO_DISALLOWED</code>).</li>
<li>Run <code>node chay/sec-11-2-va/04-shared-guard-audit.mjs</code>. Add a new sibling route <code>PATCH /api/appointments/:id</code> to <code>routeTableBefore</code> with <code>checksOwner: false</code>, watch <code>[BEFORE]</code> catch <code>5</code> gaps, and confirm <code>[AFTER]</code> stays at <code>0</code> because the <code>appointment</code> family enforces shared controls automatically.</li>
</ol>
<p><strong>Done when:</strong> <code>01-bandaid-bypass-lab.mjs</code> proves <code>5/5</code> band-aid bypasses, <code>02-wave1-root-fixes.mjs</code> reports <code>5/5 Wave 1 root-cause fixes verified</code>, <code>03-wave2-auth-ssrf-edge.mjs</code> reports <code>5/5 Wave 2 root-cause fixes verified</code> (including your <code>USERINFO_DISALLOWED</code> check), and <code>04-shared-guard-audit.mjs</code> ends with <code>Total sibling gaps: 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Root-cause remediation</span><span class="v">Eliminating the underlying unsafe mechanism (e.g., parameterized SQL, strict allow-lists, central auth checks) so no spelling of the attack works.</span></div>
<div class="kv"><span class="k">Band-aid patch</span><span class="v">A quick symptom filter or blacklist (like stripping <code>&lt;script&gt;</code> or <code>../</code> once) that silences one PoC payload while remaining bypassable.</span></div>
<div class="kv"><span class="k">Allow-list vs. Blocklist</span><span class="v">Permitting only explicitly approved values/fields/hosts (allow-list) instead of trying to enumerate every possible bad input (blocklist).</span></div>
<div class="kv"><span class="k">Canonical path</span><span class="v">The fully resolved absolute filesystem path after collapsing <code>..</code> segments and following symbolic links via <code>fs.realpathSync</code>.</span></div>
<div class="kv"><span class="k">Sibling route</span><span class="v">Another endpoint, method, or background job operating on the same resource family that can stay vulnerable if you only patch one handler.</span></div>
<div class="kv"><span class="k">Fail-closed</span><span class="v">Designing security checks to deny access (<code>401</code>/<code>403</code>/<code>500</code>) whenever an unexpected error occurs rather than falling through to allow.</span></div>
<div class="kv"><span class="k">Post-fix remediation</span><span class="v">Operational actions required after merging code fixes &mdash; such as rotating leaked keys, revoking old sessions, and cleaning pre-patch unsafe data.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Band-aid patches (tag stripping, field blocklists, substring origin/IP filters, single-pass <code>../</code> replacement) fail immediately against trivial bypass variants.</li>
<li>Root-cause fixes replace unsafe mechanisms with safe primitives &mdash; parameterized SQL, context-aware HTML escaping + CSP, explicit allow-list DTOs, canonical path containment, salted KDFs, and recursive log redaction.</li>
<li>Always verify <strong>both</strong> security bypass probes AND legitimate happy paths (such as apostrophes in <code>Dr. O'Connor</code> and own-record access) so fixes hold without breaking real users.</li>
<li>Fix the <strong>entire vulnerability class</strong> by sweeping sibling routes (<code>POST /note</code>, <code>/api/auth/refresh</code>, presign routes, cron jobs) and moving guards into shared middleware or service helpers.</li>
<li>Code changes alone are not enough when secrets leaked or bad data already exists: rotate keys immediately, enforce session version revocation across every entrypoint, and audit pre-patch storage.</li>
<li>In <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>, you will turn these ten verified root-cause fixes into automated CI regression tests so none of them can ever sneak back in.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Previous: Lesson 11.1 &mdash; Finding the ten vulnerabilities</span><span class="lc-sub">Review the ClinicBook architecture and how all ten defects (F01&ndash;F10) were discovered and triaged.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-3-test">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 11.3 &mdash; Regression tests so they never return</span><span class="lc-sub">Automate security checks for F01&ndash;F10 inside CI so future refactors cannot reopen any fixed bug.</span></span>
</a>
<a class="link-card" href="/courses/doc-code-cu-va-refactor">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Related course: Legacy Code &mdash; Reading, Testing and Refactoring</span><span class="lc-sub">Learn how to refactor scattered route logic into clean shared helpers safely without breaking production.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Official root-cause hardening patterns for Express/Node.js apps: headers, validation, logging, and error handling.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP Session Management Cheat Sheet</span><span class="lc-sub">Authoritative guidance on token lifecycle, revocation on password change, and secure session validation.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Best practices for keeping API keys server-side, rotating exposed credentials, and avoiding client leaks.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Official taxonomy used throughout ClinicBook to map F01&ndash;F10 remediation controls to industry categories.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · Dự án cuối khoá: phá rồi vá một ứng dụng</span>
<h2>Sửa tận gốc cả lớp lỗ hổng &mdash; đừng bao giờ vá tạm cho qua chuyện</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Bài 11.1</a>, bạn đã kiểm toán cổng đặt lịch <strong>ClinicBook</strong> chạy cục bộ và xác nhận đủ mười lỗ hổng thật (<code>F01</code>&ndash;<code>F10</code>). Tìm ra lỗi mới chỉ là nửa chặng đường: dưới áp lực hạn nộp bài hay lịch ra bản mới, nhiều lập trình viên vội gắn vài dòng lọc chuỗi hoặc danh sách đen (<em>blocklist</em> &mdash; liệt kê thứ cấm) để làm im một mẫu tấn công duy nhất, trong khi nguyên nhân gốc vẫn mở toang. Trong bài này, bạn sẽ tận mắt chứng kiến năm bản <strong>vá tạm</strong> (<em>band-aid patch</em>) bị vượt qua ngay trên <code>127.0.0.1</code>, sau đó sửa tận gốc đủ mười lỗ hổng theo hai đợt có thứ tự, gom chốt bảo vệ dùng chung để các tuyến anh em không bị sót, và đối chiếu cách làm tương đương sang Express/Prisma cùng Spring Boot 3 trước khi khoá chặt chúng bằng test hồi quy CI ở <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>.</p>

<h3>1. Mái nhà phòng khám bị dột &mdash; vì sao "vá tạm" luôn vỡ lại</h3>
<p>Hãy tưởng tượng trời đổ mưa lớn xuống toà nhà phòng khám ở Bài 11.1, và nước bắt đầu nhỏ giọt ngay quầy lễ tân. <strong>Vá tạm</strong> (<em>band-aid patch</em>) giống như đặt một cái xô nhựa dưới đúng giọt nước đó rồi lấy sơn trắng quét đè vết ố trên trần. Đứng ngoài sảnh nhìn vào, tưởng như hết dột &mdash; cho tới khi gió đổi hướng một chút, nước chảy dọc xà gỗ sang thẳng tủ hồ sơ bệnh án bên cạnh. <strong>Sửa tận gốc</strong> (<em>root-cause remediation</em>) là trèo lên mái, thay viên ngói nứt, trám kín toàn bộ đường mí nối tôn rồi xịt vòi nước thử từ nhiều góc để chắc chắn nước không còn đường lọt vào.</p>
<p>Đội lập trình gặp đúng ngã rẽ này hằng tuần. Hãy thử đặt mình vào đêm trước buổi bảo vệ đồ án nhóm SWP391, hoặc khi anh hướng dẫn trong kỳ thực tập OJT góp ý năm lỗi bảo mật trên pull request của bạn. Cám dỗ nhanh nhất là gõ vội <code>filename.replace('../', '')</code> cho lỗi đi ngược thư mục, <code>delete req.body.role</code> cho lỗi gán hàng loạt, hay <code>note.replace(/&lt;script&gt;/gi, '')</code> cho lỗi XSS. Sửa mất đúng ba mươi giây, chạy lại đúng chuỗi báo lỗi lúc nãy thấy hết &mdash; nhưng đó lại là cảm giác an toàn giả cực kỳ nguy hiểm.</p>
<p><strong>Nếu bạn dừng lại ở bản vá tạm thì sao?</strong> Kẻ tấn công không bao giờ chỉ gửi đúng một chuỗi ví dụ trong phiếu báo lỗi. Bạn xoá thẻ <code>&lt;script&gt;</code> thì hắn gửi thuộc tính sự kiện như <code>&lt;img src="x" onerror="..."&gt;</code>. Bạn xoá <code>body.role</code> thì hắn thử gửi cột mới như <code>is_admin</code>. Bạn vá IDOR trên <code>GET /api/appointments/:id</code> bằng cách dán một câu <code>if</code> vào riêng tuyến đó, thì tuyến anh em <code>POST /api/appointments/note</code> vẫn để người khác sửa ghi chú bệnh án. Vá đúng chuẩn là sửa <strong>cơ chế gây lỗi</strong> (dùng API an toàn, danh sách trắng &mdash; <em>allow-list</em>, middleware dùng chung) và quét sạch mọi tuyến anh em trong cùng họ tính năng.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm đúng nguyên nhân gốc</span><span class="lz-d">Hỏi <em>vì sao</em> ranh giới bị thủng (dữ liệu chưa tin lọt vào bộ phân tích SQL, HTML, đường dẫn tệp, hay thiếu chốt kiểm quyền) &mdash; không chỉ hỏi chuỗi nào vừa gây lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Quét hết các tuyến anh em</span><span class="lz-d">Tìm khắp mã nguồn mọi endpoint, hàm service và tác vụ nền (cron job) cùng chạm vào một nhóm tài nguyên (lịch khám, phiên đăng nhập, tải tệp, gọi HTTP ra ngoài).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vá ở tầng dùng chung</span><span class="lz-d">Thay danh sách đen bằng danh sách trắng và công cụ an toàn gốc (truy vấn tham số hoá, mã hoá đầu ra, chốt đường dẫn chuẩn hoá, hàm kiểm quyền/xác thực dùng chung).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm biến thể vượt + luồng đúng</span><span class="lz-d">Thử các biến thể né lọc, kiểm chứng luồng người dùng thật không bị hỏng (như tên có dấu nháy đơn), và làm phần hậu vá (xoay khoá, dọn dữ liệu cũ).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khoá bằng test hồi quy CI</span><span class="lz-d">Biến mọi lỗ hổng đã vá và tuyến anh em thành bài test tự động trong CI để lần sửa mã sau không bao giờ mở lại lỗ cũ (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</span></div>
</div>

<h3>2. Góc kẻ xấu: sự cố thật từ các bản vá chưa tới nơi &mdash; và bài học từ dự án sinh viên thật</h3>
<p>Lịch sử bảo mật cho thấy ngay cả các đội kỹ sư hàng đầu thế giới vẫn gặp sự cố lặp lại khi bản vá đầu tiên mới chỉ xử lý triệu chứng thay vì triệt tiêu cơ chế gốc:</p>
<ul>
<li><strong>Apache HTTP Server (2021 &mdash; <code>CVE-2021-41773</code> &amp; <code>CVE-2021-42013</code>):</strong> Lỗi chuẩn hoá đường dẫn trên Apache 2.4.49 cho phép đi ngược thư mục ra ngoài thư mục gốc web. Bản vá đầu tiên ở bản 2.4.50 chưa triệt để &mdash; kẻ tấn công vượt qua bằng mã hoá URL hai lần, buộc đội ngũ phải công bố ngay lỗ hổng thứ hai (<code>CVE-2021-42013</code>) và phát hành bản 2.4.51. Đây là ví dụ kinh điển chứng minh lọc chuỗi đường dẫn chắp vá luôn thua chốt đường dẫn chuẩn hoá (<em>canonical path containment</em>).</li>
<li><strong>Log4Shell (2021 &mdash; <code>CVE-2021-44228</code> &rarr; <code>CVE-2021-45046</code>):</strong> Bản vá đầu tiên Log4j 2.15.0 chỉ siết mặc định tra cứu JNDI thay vì tắt hẳn cơ chế nguy hiểm; giới nghiên cứu nhanh chóng phát hiện trường hợp cấu hình ngoài mặc định vẫn bị vượt (<code>CVE-2021-45046</code>). Đội bảo trì phải sửa tận gốc ở bản 2.16.0 bằng cách vô hiệu hoá hoàn toàn tính năng tra cứu chuỗi thông điệp và tắt JNDI mặc định.</li>
<li><strong>MOVEit Transfer (2023 &mdash; <code>CVE-2023-34362</code> và các đợt vá SQLi tiếp theo):</strong> Sau khi vá điểm SQL injection đầu tiên bị khai thác, quá trình rà soát sâu hơn trên toàn mã nguồn lại phát hiện thêm các đường SQL injection khác đòi hỏi các bản vá nối tiếp. Chỉ vá đúng một URL được báo mà không rà cả lớp truy vấn sẽ để lại cửa phụ cho kẻ tấn công.</li>
</ul>

<div class="note-ct"><strong>Bài học vá lỗi từ một dự án sinh viên thật đang chạy thực tế (vì sao phải sửa tận gốc và quét tuyến anh em):</strong>
<ul>
<li><strong>Tăng số phiên bản chưa phải là thu hồi phiên đăng nhập:</strong> Trên một hệ thống web + app di động thật, mọi đường đổi mật khẩu và đổi vai trò đều đã tăng cột <code>roleVersion</code> trong cơ sở dữ liệu, nhưng không middleware REST nào hay tuyến <code>/auth/refresh</code> đọc cột đó &mdash; khiến token cũ vẫn dùng được và còn gia hạn tới 30 ngày. Bản vá tận gốc viết một hàm dùng chung (<code>phienConHieuLuc</code> trả <code>401 SESSION_REVOKED</code>), gắn vào đủ cả bốn cửa xác thực/làm mới token và bổ sung <code>POST /auth/logout-all</code>.</li>
<li><strong>Vá một đường tải tệp nhưng để sót các tuyến anh em ký URL sẵn (phát hiện lúc soạn khoá Object Storage và tái hiện trên lab MinIO, chưa thấy khai thác trên môi trường thật):</strong> Một dòng chú thích khẳng định mọi đường tải lên đều đã chặn kiểu tệp nguy hiểm, nhưng hai tuyến tạo URL ký sẵn lại ký thẳng <code>ContentType</code> client gửi lên, còn tuyến <code>complete</code> và cron dọn tệp không kiểm chủ sở hữu key. Bản vá tận gốc gom mọi đường tải qua một hàm <code>safePresignContentType()</code> (hạ HTML/SVG/JS/XML về <code>application/octet-stream</code>), gắn <code>keyBelongsToUser</code> cho cả <code>complete</code> lẫn cron, đồng thời ghi rõ việc tay phải rà lại các tệp đã tải lên <em>trước ngày vá</em>.</li>
<li><strong>Dọn sạch trạng thái cũ và so sánh hằng thời gian (phát hiện khi đọc mã nguồn, chưa xảy ra trên thực tế):</strong> Khi gộp đăng nhập OAuth vào một tài khoản email/mật khẩu chưa xác thực, mã cũ đánh dấu đã xác thực nhưng giữ nguyên mật khẩu cũ; bản vá tận gốc đặt <code>password: null</code> cho tài khoản chưa xác thực, và thay toán tử <code>===</code> trên token nội bộ bằng <code>timingSafeEqual</code> (so độ dài byte trước).</li>
<li><strong>Kiểm lại quyền riêng tư ngay thời điểm sử dụng:</strong> Trong một handler socket tin nhắn, sự kiện ngắt kết nối phát trạng thái offline theo danh sách người nhận chốt từ lúc nối &mdash; danh sách này cũ nên rò trạng thái tới người vừa bị chặn giữa phiên. Bản vá tận gốc tách hàm lọc quyền dùng chung và chạy lại ngay lúc ngắt kết nối.</li>
</ul>
</div>

<h3>3. Bản vẽ sửa tận gốc: bốn tầng phòng thủ dùng chung cho ClinicBook</h3>
<p>Trước khi sửa bất kỳ dòng mã nào, hãy chia mười lỗ hổng về đúng <strong>tầng kiến trúc</strong> chịu trách nhiệm phòng thủ. Khi hàng rào bảo mật nằm ở các tầng dùng chung thay vì chép rời rạc vào từng tuyến, một đồng đội viết thêm API mới vào tháng sau sẽ tự động được bảo vệ:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 &middot; Biên HTTP &amp; Cấu hình</span><span class="lz-v">Một middleware phản hồi chung gắn <code>Content-Security-Policy</code>, <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Referrer-Policy</code>, và kiểm <code>ALLOWED_ORIGINS.has(origin)</code> kèm <code>Vary: Origin</code> (<code>F06</code>). Cấu hình công khai chỉ chứa cờ không nhạy cảm; gọi dịch vụ thứ ba đi qua proxy backend (<code>F08</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 &middot; Xác thực &amp; Phân quyền chung</span><span class="lz-v">Một hàm <code>authenticateRequest()</code> duy nhất so chữ ký HMAC bằng <code>timingSafeEqual</code> và kiểm <code>claims.ver === user.session_version</code> cho mọi API lẫn tuyến refresh (<code>F05</code>). Hàm kiểm chủ sở hữu dùng chung (<code>findOwnedAppointment</code>) và DTO danh sách trắng (<code>pickAllowedProfilePatch</code>) chặn mọi thao tác trái phép (<code>F02</code>, <code>F03</code>, <code>F04</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 &middot; Thao tác dữ liệu, tệp &amp; mạng an toàn</span><span class="lz-v">Truy vấn SQL tham số hoá (dấu <code>?</code>, <code>F01</code>), mã hoá HTML theo ngữ cảnh (<code>escapeHtml</code>, <code>F02</code>), kiểm tra URL gọi ra chặt chẽ + chặn IP nội bộ &mdash; kèm trên production phải phân giải DNS, kiểm và kết nối thẳng vào IP đã kiểm (pin IP) cùng <code>redirect: 'error'</code> (Demo 3 chỉ kiểm cổng URL, <code>F07</code>) &mdash; và danh sách trắng tên tệp + chuẩn hoá <code>realpathSync</code> + kiểm chủ biên lai (<code>F09</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 &middot; Log che nhạy cảm &amp; Chặn lộ lỗi</span><span class="lz-v">Hàm <code>redactForLog()</code> duyệt đệ quy che các khoá nhạy cảm trước khi ghi log, và một lớp bắt lỗi tổng trả thông báo chung <code>Internal server error</code> kèm mã tra cứu <code>errorId</code> trong khi giữ chi tiết lỗi ở phía máy chủ (<code>F10</code>).</span></div>
</div>

<p>Ta triển khai việc sửa lỗi thành <strong>hai đợt có thứ tự</strong> khớp bảng ưu tiên của Bài 11.1 (ánh xạ chuẩn OWASP Top 10:2025 kèm mã 2021 ở mục đã đổi):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 1 &middot; F01 SQL Injection &rarr; Truy vấn tham số hoá</div><div class="lz-nsub"><strong>A05:2025 Injection</strong> (trước là A03:2021) &middot; Truyền <code>specialty</code> qua tham số <code>?</code> thay vì nối chuỗi (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 1 &middot; F02 Stored XSS &amp; Lộ lịch &rarr; Xác thực + Vai trò + <code>escapeHtml</code> + CSP</div><div class="lz-nsub"><strong>A05:2025 Injection</strong> &amp; <strong>A01:2025</strong> &middot; Khoá <code>/doctor/schedule</code> cho vai trò <code>doctor</code>, mã hoá mọi chuỗi động đưa vào HTML và bật CSP chặt (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">2.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 1 &middot; F03 IDOR / BOLA &rarr; Hàm kiểm <code>owner_id</code> dùng chung cho mọi tuyến anh em</div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Áp <code>WHERE id = ? AND owner_id = ?</code> cho cả đọc lịch hẹn lẫn ghi ghi chú (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 1 &middot; F04 Mass Assignment &rarr; DTO danh sách trắng tường minh</div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Chỉ nhặt trường <code>displayName</code> hợp lệ; bỏ qua <code>role</code>, <code>is_admin</code> và mọi trường lạ (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 1 &middot; F09 Path Traversal &rarr; Danh sách trắng + <code>realpathSync</code> + Kiểm chủ</div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> &middot; Kiểm regex tên tệp, xác nhận đường dẫn thật nằm trong <code>receipts/</code> và khớp chủ biên lai (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 2 &middot; F05 Xác thực &amp; Phiên &rarr; <code>scrypt</code> có salt + So <code>session_version</code> tập trung</div><div class="lz-nsub"><strong>A07:2025 Authentication Failures</strong> &amp; <strong>A04:2025</strong> &middot; Salt ngẫu nhiên riêng từng user, <code>timingSafeEqual</code>, và kiểm phiên bản trên cả API lẫn <code>/api/auth/refresh</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">4.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 2 &middot; F06 CORS &amp; Header &rarr; So khớp tuyệt đối <code>Set.has</code> + Middleware header chung</div><div class="lz-nsub"><strong>A02:2025 Security Misconfiguration</strong> &middot; Chỉ mở đúng nguồn tin cậy kèm <code>Vary: Origin</code> và gắn đủ CSP, <code>nosniff</code>, <code>DENY</code> (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">5.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 2 &middot; F07 SSRF &rarr; HTTPS + Danh sách trắng host + Kiểm DNS/Pin IP + Tắt redirect</div><div class="lz-nsub"><strong>A01:2025 Broken Access Control</strong> (trước là A10:2021) &middot; Phân tích bằng <code>new URL()</code> và chặn IP loopback/nội bộ/metadata; trên production còn phải phân giải DNS, kiểm và pin kết nối thẳng vào IP đó kèm <code>redirect: 'error'</code> (Demo 3 chỉ kiểm cổng URL &mdash; <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 2 &middot; F08 Lộ bí mật ở client &rarr; Proxy backend + Xoay khoá ngay lập tức</div><div class="lz-nsub"><strong>A02:2025 Security Misconfiguration</strong> &middot; Gỡ khoá khỏi <code>/api/public-config</code>, gọi SMS qua proxy máy chủ và xoay khoá đã lộ (<a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">Đợt 2 &middot; F10 Log lộ &amp; Lỗi 500 &rarr; Che log đệ quy + Mã tra cứu <code>errorId</code></div><div class="lz-nsub"><strong>A09:2025</strong> &amp; <strong>A10:2025</strong> &middot; Tự động che khoá nhạy cảm và trả JSON 500 chung kèm mã tra cứu (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; nhầm giữa "chuỗi PoC ban đầu hết chạy" với "lỗ hổng đã được vá".</strong> Nếu phiếu báo lỗi ghi <code>?file=../secret.txt</code> và bạn thêm <code>file.replaceAll('../', '')</code>, chạy lại đúng yêu cầu đó thấy bị lỗi rồi vội đóng phiếu. Kẻ xấu lập tức gửi <code>....//secret.txt</code> và đi qua như chỗ không người. Luôn tự hỏi: <em>"Mình đã xoá bỏ cơ chế mất an toàn tận gốc chưa, hay mới chỉ chặn một cách viết của cuộc tấn công?"</em></p></div>

<h3>4. Chạy thử Bước 1: Xem tận mắt năm bản vá tạm bị vượt qua trên 127.0.0.1</h3>
<div class="callout warn"><strong>Luật đạo đức &amp; an toàn (đọc trước khi chạy mọi demo):</strong> Mọi chương trình trong bài chỉ chạy hoàn toàn cục bộ trên máy cá nhân với máy chủ HTTP gắn <code>127.0.0.1</code> (loopback), cơ sở dữ liệu SQLite trong bộ nhớ RAM và thư mục tạm của hệ điều hành, đồng thời dọn sạch trong khối <code>finally</code>. Tuyệt đối không chạy phép thử vượt lọc vào bất kỳ trang web, cổng trường, API hay máy chủ nào không thuộc quyền sở hữu của bạn hoặc chưa có giấy phép bằng văn bản.</div>

<p>Trước khi viết bản vá đúng, hãy chứng minh tận mắt <em>vì sao</em> vá tạm rất nguy hiểm. Demo 1 bật một máy chủ ClinicBook "đã vá tạm" tại <code>127.0.0.1:18575</code> nơi một lập trình viên vội vàng áp năm mẹo tắt quen thuộc: xoá thẻ <code>&lt;script&gt;</code> (<code>F02</code>), dùng <code>delete body.role</code> (<code>F04</code>), kiểm <code>origin.includes('clinic.local')</code> (<code>F06</code>), chặn chuỗi <code>"127.0.0.1"</code> và <code>"localhost"</code> (<code>F07</code>), và gọi <code>rawFile.replaceAll('../', '')</code> (<code>F09</code>). Lưu ý nhanh hai cú pháp JavaScript trong đoạn mã: <code>Object.entries(body)</code> duyệt từng cặp <code>[tên_trường, giá_trị]</code> của đối tượng JSON, còn <code>fs.mkdtempSync(...)</code> tạo thư mục tạm riêng để khối <code>finally</code> xoá sạch sau khi chạy xong.</p>
<p>Chạy Demo 1 trên Node 22+ (macOS, Linux hoặc Windows) bằng lệnh <code>node chay/sec-11-2-va/01-bandaid-bypass-lab.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-2-va/01-bandaid-bypass-lab.mjs (5 bản vá tạm kinh điển trên 127.0.0.1:18575)</span>
<span class="tok-comment">// Vá tạm F02: chỉ xoá đúng chữ &lt;script&gt;</span>
const bandAidNote = String(body.note || '').replace(/&lt;script&gt;/gi, '').replace(/&lt;&#92;/script&gt;/gi, '');

<span class="tok-comment">// Vá tạm F04: chặn đen trường "role", bỏ quên cột quyền mới "is_admin"</span>
delete body.role;
for (const [k, v] of Object.entries(body)) {
  if (['display_name', 'is_admin'].includes(k)) {
    db.prepare(&#96;UPDATE users SET &#36;{k} = ? WHERE id = 'u-an'&#96;).run(v);
  }
}

<span class="tok-comment">// Vá tạm F06: kiểm tra chứa chuỗi con thay vì so khớp tuyệt đối</span>
if (origin &amp;&amp; origin.includes('clinic.local')) {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
}

<span class="tok-comment">// Vá tạm F07: chặn chuỗi "127.0.0.1" và "localhost" trên chuỗi thô</span>
if (rawUrl.includes('127.0.0.1') || rawUrl.includes('localhost')) {
  res.writeHead(400); return res.end('BLOCKED_BY_BANDAID');
}

<span class="tok-comment">// Vá tạm F09: replaceAll('../', '') chạy một lượt biến '....//' thành lại '../'</span>
const cleaned = rawFile.replaceAll('../', '');
const targetPath = path.join(tempRoot, 'receipts', cleaned);</code></pre>

<div class="out">=== BAND-AID PATCH BYPASS LAB (http://127.0.0.1:18575) ===
[BYPASSED] F02 | Band-aid: replace(/&lt;script&gt;/gi, "")
           Evidence: Rendered raw HTML: &lt;ul&gt;&lt;li&gt;An Nguyen: Checkup &lt;img src="x" onerror="auditMarker()"&gt;&lt;/li&gt;&lt;/ul&gt;
[BYPASSED] F04 | Band-aid: delete body.role (blocklist)
           Evidence: role="patient" (blocked), but is_admin=1 (escalated!)
[BYPASSED] F06 | Band-aid: origin.includes("clinic.local")
           Evidence: ACAO=https://clinic.local.evil.example ACAC=true
[BYPASSED] F07 | Band-aid: block "127.0.0.1" &amp; "localhost"
           Evidence: 0x7f000001 resolved to loopback: {"service":"internal-billing-node","status":"internal-only"}
[BYPASSED] F09 | Band-aid: rawFile.replaceAll("../", "")
           Evidence: ....// collapsed to ../ and read: "INTERNAL_CLINIC_CONFIG_SAMPLE"

Summary: 5/5 band-aid patches were bypassed — fix root causes, not symptoms.</div>

<p>Đọc kỹ từng dòng kết quả trên &mdash; cả năm mẹo vá tạm đều sụp ngay ở phép thử đầu tiên:</p>
<ul>
<li><strong>F02:</strong> HTML có hàng chục vị trí chạy được JavaScript ngoài thẻ <code>&lt;script&gt;</code>, ví dụ thuộc tính <code>onerror</code> trên thẻ <code>&lt;img&gt;</code>. Xoá một thẻ vẫn để nguyên tất cả các cửa còn lại.</li>
<li><strong>F04:</strong> Chặn đen <code>body.role</code> lập tức thủng khi đồng đội thêm cột quyền thứ hai như <code>is_admin</code> (hoặc <code>verified</code>) vào bảng.</li>
<li><strong>F06:</strong> Bất kỳ ai cũng đăng ký được tên miền <code>clinic.local.evil.example</code> &mdash; nó chứa chuỗi con <code>"clinic.local"</code> nên máy chủ vui vẻ phản chiếu lại kèm <code>Access-Control-Allow-Credentials: true</code>!</li>
<li><strong>F07:</strong> Chuỗi <code>http://0x7f000001:18575/internal-health</code> không hề chứa <code>"127.0.0.1"</code> hay <code>"localhost"</code>, nhưng bộ phân tích URL tự đổi IPv4 dạng hệ thập lục phân <code>0x7f000001</code> về thẳng <code>127.0.0.1</code> và đọc gọn dịch vụ thanh toán nội bộ.</li>
<li><strong>F09:</strong> Xoá <code>../</code> một lượt khỏi <code>....//clinic-private-note.txt</code> sẽ rút phần <code>../</code> ở giữa đi và ghép hai mảnh <code>..</code> với <code>/</code> hai bên lại thành đúng <code>../clinic-private-note.txt</code>!</li>
</ul>

<h3>5. Chạy thử Bước 2: Đợt vá 1 sửa tận gốc &mdash; F01, F02, F03, F04 và F09</h3>
<p>Giờ ta thay từng bản vá tạm bằng giải pháp tận gốc cho <strong>Đợt 1 (P0 Nghiêm trọng)</strong> trên <code>127.0.0.1:18576</code>. Chương trình dùng sẵn <code>node:sqlite</code> của Node (<code>DatabaseSync</code> dùng không cần cờ từ Node &ge; 22.13 / 23.4, in cảnh báo <code>ExperimentalWarning</code> là bình thường; trên Node 22.5&ndash;22.12 thêm cờ <code>--experimental-sqlite</code>). Hãy nắm nhanh hai hàm Node.js quan trọng dùng trong Đợt 1:</p>
<ul>
<li><code>path.resolve(receiptsDir, fileParam)</code> tính đường dẫn tuyệt đối đã thu gọn <code>..</code>, còn <code>fs.realpathSync(candidate)</code> đi theo mọi liên kết tượng trưng (<em>symlink</em>) trên ổ đĩa; kiểm tra <code>realTarget.startsWith(receiptsDir + path.sep)</code> (chú ý dấu phân cách thư mục <code>path.sep</code> ở cuối!) bảo đảm tệp nằm gọn trong <code>receipts/</code> và không bị nhầm sang thư mục cùng tiền tố như <code>receipts-backup/</code>. Rất quan trọng: chính <code>receiptsDir</code> cũng phải được chuẩn hoá một lần bằng <code>fs.realpathSync(...)</code> &mdash; ví dụ trên macOS, <code>os.tmpdir()</code> trả về <code>/var/...</code> trong khi <code>realpathSync</code> giải ra <code>/private/var/...</code>; nếu bỏ qua bước này, <code>startsWith</code> sẽ luôn sai và mọi biên lai hợp lệ đều bị từ chối với mã <code>400</code>.</li>
<li><code>crypto.timingSafeEqual(a, b)</code> so sánh hai vùng nhớ <code>Buffer</code> cùng độ dài trong thời gian không đổi (<em>constant-time comparison</em>) để thời gian phản hồi không làm lộ từng ký tự chữ ký.</li>
</ul>
<p>Điểm rất đáng chú ý ở Demo 2: ta không chỉ kiểm tra chặn tấn công mà còn kiểm cả <strong>luồng đúng (<em>happy path</em>)</strong>. Truy vấn tham số hoá cho <code>F01</code> chặn gọn <code>cardiology' OR '1'='1</code> <em>nhưng vẫn tìm ra</em> bác sĩ <code>Dr. O'Connor</code> ở chuyên khoa <code>"children's care"</code> (vá tạm kiểu xoá dấu nháy đơn sẽ làm hỏng luôn tên người dùng thật!). Và với <code>F03</code>, hàm dùng chung <code>findOwnedAppointment</code> bảo vệ <strong>cả</strong> tuyến đọc lịch hẹn lẫn tuyến ghi ghi chú.</p>
<p>Chạy lệnh <code>node chay/sec-11-2-va/02-wave1-root-fixes.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-2-va/02-wave1-root-fixes.mjs (các hàm sửa tận gốc dùng chung cho Đợt 1)</span>
<span class="tok-comment">// F03: Mọi tuyến chạm vào lịch hẹn đều gọi chung một truy vấn kiểm chủ sở hữu</span>
function findOwnedAppointment(db, apptId, userId) {
  return db
    .prepare('SELECT id, owner_id, patient_name, note FROM appointments WHERE id = ? AND owner_id = ?')
    .get(apptId, userId);
}

<span class="tok-comment">// F04: DTO danh sách trắng (bỏ qua role, is_admin và mọi trường lạ)</span>
function pickAllowedProfilePatch(body) {
  const patch = {};
  if (typeof body?.displayName === 'string') {
    const trimmed = body.displayName.trim();
    if (trimmed.length &gt;= 2 &amp;&amp; trimmed.length &lt;= 60) patch.displayName = trimmed;
  }
  return patch;
}

<span class="tok-comment">// F09: Chuẩn hoá receiptsDir một lần lúc khởi tạo (cùng hệ quy chiếu realpath với realTarget)</span>
const receiptsDir = fs.realpathSync(path.join(tempRoot, 'receipts'));

function resolveSafeReceiptPath(receiptsDir, fileParam) {
  if (typeof fileParam !== 'string' || !/^[a-z0-9-]+&#92;.txt$/i.test(fileParam)) return null;
  const candidate = path.resolve(receiptsDir, fileParam);
  if (!candidate.startsWith(receiptsDir + path.sep)) return null;
  if (!fs.existsSync(candidate)) return null;
  const realTarget = fs.realpathSync(candidate);
  return realTarget.startsWith(receiptsDir + path.sep) ? realTarget : null;
}

<span class="tok-comment">// F01: Truy vấn tham số hoá coi dữ liệu vào là giá trị thuần, không bao giờ là cú pháp SQL</span>
const rows = db.prepare('SELECT id, full_name, specialty FROM doctors WHERE specialty = ?').all(spec);</code></pre>

<div class="out">=== WAVE 1 ROOT-CAUSE FIX VERIFICATION (http://127.0.0.1:18576) ===
[ROOT-FIXED] F01 | SQLi probe rows=0; legit apostrophe match="Dr. O'Connor"
[ROOT-FIXED] F02 | anon=401, patient=403, doctor=200 with escaped HTML
[ROOT-FIXED] F03 | own read=200; cross-patient read=403; cross-patient write=403
[ROOT-FIXED] F04 | displayName="An N.", role="patient", is_admin=0
[ROOT-FIXED] F09 | ../=400, ....//=400, other-user=403, own=200

Summary: 5/5 Wave 1 root-cause fixes verified (security + happy paths).</div>

<p>Nhìn kỹ dòng <code>F09</code> trong output: bản sửa tận gốc đã dựng <strong>hai lớp bảo vệ liền nhau</strong>. Lớp 1 (<code>resolveSafeReceiptPath</code>) chặn cả <code>../</code> lẫn <code>....//</code> bằng mã HTTP <code>400</code>. Lớp 2 kiểm bảng chủ sở hữu <code>receipts</code>, chặn bệnh nhân An tải tệp hợp lệ <code>rcpt-102.txt</code> của Bình bằng HTTP <code>403</code> &mdash; bịt luôn một lỗ IDOR ẩn bên trong tuyến tải biên lai trong khi biên lai <code>rcpt-101.txt</code> của chính An vẫn tải bình thường với HTTP <code>200</code>!</p>

<h3>6. Chạy thử Bước 3: Đợt vá 2 sửa tận gốc &mdash; F05, F06, F07, F08 và F10</h3>
<p>Tiếp theo, Đợt 2 sửa năm lỗ hổng xuyên tầng về phiên đăng nhập, header/CORS, SSRF, lộ bí mật và log/lỗi trên <code>127.0.0.1:18577</code>. Chú ý ba công cụ có sẵn của Node.js giúp ta làm chuẩn mà không cần cài thêm thư viện ngoài:</p>
<ul>
<li><code>crypto.scryptSync(password, salt, 32)</code> chạy hàm dẫn xuất khoá mật khẩu chậm và tốn bộ nhớ (<em>KDF &mdash; Key Derivation Function</em>) với muối (<em>salt</em>) ngẫu nhiên 16 byte riêng cho từng tài khoản &mdash; thay thế hoàn toàn SHA-256 nhanh không muối (<code>F05</code>).</li>
<li><code>net.isIPv4(clean)</code> và <code>net.isIPv6(clean)</code> nhận diện địa chỉ IP <em>sau khi</em> <code>new URL()</code> đã chuẩn hoá dạng thập lục phân/bát phân/thập phân (nên <code>0x7f000001</code> được đổi thành <code>127.0.0.1</code> trước khi vào chốt chặn IP nội bộ/metadata của <code>F07</code>).</li>
<li><code>Vary: Origin</code> báo cho trình duyệt và CDN không dùng nhầm bản phản hồi CORS lưu tạm của <code>https://clinic.local</code> để trả cho nguồn khác (<code>F06</code>).</li>
</ul>
<p>Chạy lệnh <code>node chay/sec-11-2-va/03-wave2-auth-ssrf-edge.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-2-va/03-wave2-auth-ssrf-edge.mjs (các hàm sửa tận gốc Đợt 2)</span>
<span class="tok-comment">// F05: Token HMAC tự ký chỉ dùng dạy học (production: dùng jose/jsonwebtoken ghim cứng algorithms + exp)</span>
<span class="tok-comment">// Kiểm timingSafeEqual, hạn exp &gt; now, đúng loại typ ('access' vs 'refresh') và session_version</span>
function authenticateRequest(req, db, expectedType = 'access') {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const [body, sig] = authHeader.slice(7).split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof claims.exp !== 'number' || claims.exp &lt;= nowSec) return null;
  if (claims.typ !== expectedType) return null;
  const user = db.prepare('SELECT id, role, session_version FROM users WHERE id = ?').get(claims.sub);
  if (!user || user.session_version !== claims.ver) return null;
  return { ...user, tokenType: claims.typ };
}

<span class="tok-comment">// F07: Demo chạy cục bộ chỉ kiểm cổng URL (production CÒN PHẢI phân giải DNS, pin IP và redirect: 'error')</span>
function validateOutboundAvatarUrl(rawUrl) {
  let parsed;
  try { parsed = new URL(String(rawUrl || '')); } catch { return { ok: false, reason: 'INVALID_URL' }; }
  if (parsed.protocol !== 'https:') return { ok: false, reason: 'HTTPS_REQUIRED' };
  if (parsed.username || parsed.password) return { ok: false, reason: 'USERINFO_DISALLOWED' };
  if (isBlockedIpLiteral(parsed.hostname)) return { ok: false, reason: 'PRIVATE_OR_LOOPBACK_IP' };
  if (!ALLOWED_AVATAR_HOSTS.has(parsed.hostname.toLowerCase())) return { ok: false, reason: 'HOST_NOT_ALLOWED' };
  return { ok: true, url: parsed.toString() };
}

<span class="tok-comment">// F10: Hàm che log đệ quy + chốt lỗi 500 tập trung trả mã tra cứu errorId</span>
function redactForLog(value) {
  if (Array.isArray(value)) return value.map(redactForLog);
  if (value &amp;&amp; typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : redactForLog(v);
    }
    return out;
  }
  return value;
}</code></pre>

<div class="out">=== WAVE 2 ROOT-CAUSE FIX VERIFICATION (http://127.0.0.1:18577) ===
[ROOT-FIXED] F05 | old /api/me=401, old /api/auth/refresh=401, refresh-as-access=401, expired=401, salted scrypt verify=true
[ROOT-FIXED] F06 | evil-origin ACAO=NONE; good-origin ACAO=https://clinic.local; Vary=Origin
[ROOT-FIXED] F07 | 0x7f000001=400, 169.254.169.254=400, cdn.clinic.example=200 (URL gate only; no live fetch)
[ROOT-FIXED] F08 | publicKeys=clinicName,smsEnabled; proxy keyVersion=v2-rotated
[ROOT-FIXED] F10 | rawBearerInLogs=false, redactedEntries=14, client500="Internal server error" (ERR-2a2edecb)

Summary: 5/5 Wave 2 root-cause fixes verified (auth, edge, SSRF, proxy, logs).</div>

<p>Chú ý hai điểm ăn tiền ở Đợt 2: thứ nhất, với <code>F05</code>, đổi mật khẩu lập tức làm chết <strong>cả</strong> access token cũ ở <code>/api/me</code> lẫn refresh token cũ ở <code>/api/auth/refresh</code> (chặn đúng lỗi gia hạn 30 ngày của dự án sinh viên thật!), đồng thời từ chối luôn token hết hạn và từ chối dùng refresh token gọi vào <code>/api/me</code>. Thứ hai, với <code>F08</code>, gỡ khoá SMS khỏi <code>/api/public-config</code> đi kèm việc chuyển lệnh gọi nhà cung cấp sang proxy backend <code>/api/clinic/send-reminder</code> dùng <strong>khoá chạy thời gian thực đã xoay mới</strong> (<code>v2-rotated</code>).</p>

<div class="callout warn"><strong>Hai ranh giới production tuyệt đối KHÔNG được bỏ sót khi đọc Demo 3:</strong>
<ul>
<li><strong>F05 &mdash; Token HMAC tự ký chỉ là đồ chơi dạy học:</strong> Token thật bắt buộc phải có hạn dùng <code>exp</code> (kiểm <code>claims.exp &gt; now</code>), và các API thường như <code>/api/me</code> phải yêu cầu rõ <code>typ === 'access'</code> để refresh token sống lâu không bao giờ thay mặt access token gọi API được. Đừng bao giờ chép nguyên bộ tự ký HMAC lên production &mdash; hãy dùng thư viện chuẩn như <code>jose</code> hoặc <code>jsonwebtoken</code> với tùy chọn <code>algorithms</code> ghim cứng (ví dụ <code>['HS256']</code> hoặc <code>['RS256']</code>) và bắt buộc kiểm tra <code>exp</code>.</li>
<li><strong>F07 &mdash; Demo 3 chỉ kiểm cổng URL, chưa kiểm chặn redirect hay DNS thật:</strong> Do chạy cục bộ không nối mạng ngoài, script không hề gọi <code>fetch()</code> thật &mdash; mã <code>200</code> cho <code>cdn.clinic.example</code> chỉ chứng minh URL đã qua bước kiểm cú pháp, <code>https:</code>, địa chỉ IP trực tiếp và danh sách trắng tên miền. Trên production, danh sách trắng theo tên host không ngăn được host trỏ về IP nội bộ (do cấu hình sai hoặc DNS rebinding): bạn bắt buộc phải phân giải DNS trước, kiểm IP kết quả không thuộc dải nội bộ/loopback/metadata, <strong>kết nối thẳng vào đúng IP đó (pin IP)</strong> để tránh lần tra DNS thứ hai, và bật <code>redirect: 'error'</code> (hoặc đi qua egress proxy chuyên dụng).</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; xoá khoá bí mật khỏi mã nguồn mà quên xoay khoá (rotate).</strong> Một khi <code>NEXT_PUBLIC_SMS_API_KEY</code> từng xuất hiện ở API công khai hoặc lọt vào lịch sử Git (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bài 7.2</a>), hãy mặc định rằng đã có người sao chép nó. Xoá khỏi <code>/api/public-config</code> chỉ chặn rò rỉ trong <em>tương lai</em>, còn khoá cũ vẫn gọi gửi SMS trừ tiền bình thường cho tới khi bạn thu hồi nó ở nhà cung cấp, tạo khoá mới, nạp qua biến môi trường phía máy chủ và kiểm tra log cước phí (<a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>).</p></div>

<h3>7. Chạy thử Bước 4: Sửa cả lớp lỗi &mdash; truy quét các tuyến anh em bằng lớp bảo vệ dùng chung</h3>
<p>Ngay cả khi bạn đã sửa xong cả mười phiếu báo lỗi rời rạc, vẫn còn một cái bẫy rất hay gặp trong nghề: <strong>sót tuyến anh em</strong> (<em>sibling-route drift</em>). Hễ sửa lỗi theo kiểu chỉ mở đúng tuyến được nêu trong phiếu để vá cục bộ, các tuyến khác trong cùng một họ tính năng sẽ âm thầm còn lỗ hổng &mdash; đúng hệt hai tuyến ký URL R2 bỏ qua <code>assertSafeUploadType</code> và tuyến <code>/auth/refresh</code> bỏ qua <code>roleVersion</code> trong dự án sinh viên thật ở mục 2.</p>
<p>Demo 4 là một <strong>mô hình minh hoạ</strong> &mdash; nó <em>không</em> quét tệp mã nguồn thật nào cả. Bảng <code>routeTableBefore</code> chỉ là dữ liệu đánh dấu viết tay (như <code>checksOwner: false</code>) để mô tả cảnh vá rời rạc từng tuyến, còn phần <code>[AFTER]</code> chỉ chép cấu hình từ <code>sharedControls</code> theo họ tính năng để cho thấy lợi ích kiến trúc của việc gom chốt dùng chung. Chạy lệnh <code>node chay/sec-11-2-va/04-shared-guard-audit.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-2-va/04-shared-guard-audit.mjs (mô hình minh hoạ — dữ liệu bảng viết tay, không quét mã nguồn thật)</span>
const sharedControls = {
  appointment: { checksSessionVersion: true, checksOwner: true, usesSafeType: null },
  session:     { checksSessionVersion: true, checksOwner: null, usesSafeType: null },
  file:        { checksSessionVersion: true, checksOwner: true, usesSafeType: true }
};

function auditSiblingCoverage(table) {
  const gaps = [];
  for (const r of table) {
    if (r.checksSessionVersion === false) gaps.push(&#96;&#36;{r.route} -&gt; missing session_version check&#96;);
    if (r.checksOwner === false) gaps.push(&#96;&#36;{r.route} -&gt; missing owner_id check (IDOR sibling)&#96;);
    if (r.usesSafeType === false) gaps.push(&#96;&#36;{r.route} -&gt; missing safe upload content-type guard&#96;);
  }
  return gaps;
}</code></pre>

<div class="out">=== SIBLING-ROUTE &amp; SHARED-GUARD COVERAGE MODEL (ILLUSTRATIVE) ===

[BEFORE] Ad-hoc per-route patching (7 routes audited):
  - GAP: POST /api/appointments/note -&gt; missing owner_id check (IDOR sibling)
  - GAP: DELETE /api/appointments/:id -&gt; missing owner_id check (IDOR sibling)
  - GAP: POST /api/auth/refresh -&gt; missing session_version check
  - GAP: POST /api/receipts/presign -&gt; missing safe upload content-type guard
  Total sibling gaps: 4

[AFTER] Centralized shared guards (7 routes audited):
  Total sibling gaps: 0
  Status: ALL route families enforce uniform session, ownership, and file guards.</div>

<p><strong>Cách phát hiện tuyến sót chốt bảo vệ ngoài dự án thật:</strong> Vì Demo 4 chỉ là mô hình khái niệm, khi làm thật bạn kết hợp hai cách trực tiếp trên mã nguồn: (1) chạy lệnh dòng lệnh <code>grep -rnE "router&#92;.(get|post|patch|delete)" src/</code> để liệt kê toàn bộ tuyến đã khai báo rồi đối chiếu chuỗi middleware và điều kiện <code>ownerId</code> của từng tuyến, và (2) viết một bài test tự động duyệt qua <code>app._router.stack</code> của Express (đi sâu cả các sub-router) để bắt ngay mọi tuyến ngoài danh sách công khai bị thiếu <code>requireActiveSession</code>. <em>(Đoạn kiểm tra dự án thật dưới đây chỉ để minh hoạ, không chạy trong bài.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// 1. Quét thật bằng dòng lệnh: liệt kê mọi tuyến Express rồi đối chiếu chuỗi middleware của từng tuyến</span>
<span class="tok-comment">//    grep -rnE "router&#92;.(get|post|patch|delete)" src/</span>

<span class="tok-comment">// 2. Test tự động trên Express thật: duyệt app._router.stack để bắt tuyến thiếu requireActiveSession</span>
const PUBLIC_ROUTES = new Set(['GET /api/public-config', 'POST /api/auth/login']);

function findUnprotectedRoutes(stack, prefix = '') {
  const missing = [];
  for (const layer of stack) {
    if (layer.route) {
      const names = layer.route.stack.map((s) =&gt; s.handle.name);
      for (const method of Object.keys(layer.route.methods)) {
        const key = &#96;&#36;{method.toUpperCase()} &#36;{prefix}&#36;{layer.route.path}&#96;;
        if (!PUBLIC_ROUTES.has(key) &amp;&amp; !names.includes('requireActiveSession')) {
          missing.push(key);
        }
      }
    } else if (layer.name === 'router' &amp;&amp; layer.handle?.stack) {
      missing.push(...findUnprotectedRoutes(layer.handle.stack, prefix));
    }
  }
  return missing;
}</code></pre>

<p>Khi áp sang ngăn xếp chính của bạn là Node.js + Express + Prisma + PostgreSQL, việc gom chốt dùng chung trông rất gọn gàng: mọi router cần đăng nhập đều đi qua một middleware <code>requireActiveSession</code> duy nhất, mọi thao tác trên lịch hẹn đều đi qua hàm service khoá điều kiện <code>ownerId: req.user.id</code>, còn các hàm truy vấn định kiểu của Prisma tự động tham số hoá SQL. <em>(Đoạn này không chạy trong bài; cùng hành vi với Demo 2 và Demo 3 ở trên.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ Express + Prisma sửa tận gốc (đoạn này không chạy trong bài; cùng hành vi Demo 2 &amp; 3)</span>
export async function requireActiveSession(req, res, next) {
  const claims = verifyJwtWithTimingSafeCheck(req.headers.authorization);
  if (!claims) return res.status(401).json({ error: 'UNAUTHORIZED' });
  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, role: true, sessionVersion: true }
  });
  if (!user || user.sessionVersion !== claims.ver) {
    return res.status(401).json({ error: 'SESSION_REVOKED' });
  }
  req.user = user;
  return next();
}

<span class="tok-comment">// Hàm service dùng chung: người gọi không thể quên điều kiện ownerId hay ghi đè trường lạ</span>
export async function updateOwnedAppointmentNote(apptId, userId, rawNote) {
  const note = String(rawNote || '').trim().slice(0, 200);
  const res = await prisma.appointment.updateMany({
    where: { id: apptId, ownerId: userId },
    data: { note }
  });
  if (res.count === 0) throw new ForbiddenError('FORBIDDEN_APPOINTMENT');
}

<span class="tok-comment">// DTO danh sách trắng: chỉ truyền đúng displayName xuống Prisma</span>
router.patch('/api/profile', requireActiveSession, async (req, res) =&gt; {
  const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim().slice(0, 60) : '';
  if (displayName.length &lt; 2) return res.status(400).json({ error: 'INVALID_DISPLAY_NAME' });
  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: { displayName },
    select: { id: true, email: true, displayName: true, role: true }
  });
  return res.json(updated);
});</code></pre>

<h3>8. Bảng đối chiếu: Vá tận gốc vs. Vá tạm dễ bị vượt cho cả 10 lỗ hổng</h3>
<p>Hãy giữ bảng đối chiếu này bên cạnh mỗi khi tự rà PR vá lỗi của mình hoặc review mã của đồng đội. Để <strong>kiểm chứng</strong> một bản vá bằng tay trước khi viết test tự động CI (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>), luôn chạy đủ ba bước: (1) chạy lại lỗi gốc + 2&ndash;3 biến thể né lọc, (2) chạy thử luồng đúng với dữ liệu biên hợp lệ (dấu nháy đơn, nguồn hợp lệ, biên lai của chính mình), và (3) dùng grep tìm khắp dự án xem còn tuyến anh em nào dùng mẫu mã cũ không.</p>

<table>
<thead>
<tr><th>Lỗ hổng</th><th>Cách vá tạm chưa đủ (vì sao dễ bị vượt)</th><th>Cách sửa tận gốc (vì sao đứng vững)</th><th>Cách kiểm sau khi vá</th></tr>
</thead>
<tbody>
<tr><td><code>F01</code> SQLi</td><td>Xoá dấu <code>'</code> hoặc chặn chữ <code>OR</code> / <code>UNION</code> (làm hỏng tên như <code>O'Connor</code>; sót SQLi số/chú thích).</td><td>Truy vấn tham số hoá (<code>?</code> / <code>$1</code>) hoặc hàm truy vấn định kiểu của Prisma ở mọi nơi.</td><td>Thử <code>' OR '1'='1</code> trả 0 dòng; <code>"children's care"</code> vẫn tìm ra <code>Dr. O'Connor</code>.</td></tr>
<tr><td><code>F02</code> Stored XSS &amp; Lộ lịch</td><td>Dùng regex xoá <code>&lt;script&gt;</code>; ẩn nút lịch bác sĩ ở giao diện mà không khoá ở server.</td><td>Kiểm đăng nhập + <code>role === 'doctor'</code> ở server + mã hoá HTML theo ngữ cảnh + CSP chặt.</td><td>Chưa đăng nhập nhận <code>401</code>, bệnh nhân nhận <code>403</code>, <code>&lt;img onerror=...&gt;</code> hiện thành chữ thường.</td></tr>
<tr><td><code>F03</code> IDOR / BOLA</td><td>Đổi ID số sang UUID nhưng không kiểm chủ; sửa <code>GET</code> mà quên <code>POST</code>/<code>DELETE</code>.</td><td>Hàm service dùng chung buộc <code>owner_id = session.id</code> trên mọi tuyến đọc/ghi/xoá.</td><td>Kiểm 2 tài khoản: An đọc #101 (<code>200</code>), bị chặn khi đọc hoặc sửa #102 của Bình (<code>403</code>).</td></tr>
<tr><td><code>F04</code> Mass Assignment</td><td>Chặn đen <code>delete req.body.role</code> (lập tức thủng khi thêm cột <code>is_admin</code> hay <code>verified</code>).</td><td>DTO danh sách trắng chỉ nhặt đúng các trường được phép sửa kèm kiểm kiểu/độ dài.</td><td>Gửi PATCH kèm <code>role</code>, <code>is_admin</code> và <code>displayName</code> chỉ đổi đúng <code>displayName</code>.</td></tr>
<tr><td><code>F05</code> Xác thực / Phiên</td><td>Dùng <code>sha256(pw + pepper)</code>; tăng <code>session_version</code> nhưng không đọc ở middleware và refresh.</td><td><code>scrypt</code>/<code>argon2id</code> có salt riêng từng user + <code>timingSafeEqual</code> + so phiên bản ở mọi API &amp; refresh.</td><td>Đổi mật khẩu làm chết cả access token lẫn refresh token cũ (<code>401</code>); CSDL lưu băm KDF có salt.</td></tr>
<tr><td><code>F06</code> CORS &amp; Header</td><td>Dùng <code>origin.includes('clinic.local')</code>; gắn header thủ công ở một tuyến lẻ.</td><td>Middleware toàn cục gắn CSP/<code>nosniff</code>/<code>DENY</code> + so khớp <code>Set.has(origin)</code> + <code>Vary: Origin</code>.</td><td><code>clinic.local.evil.example</code> không có <code>ACAO</code>; <code>clinic.local</code> có đúng <code>ACAO</code> + <code>Vary</code>.</td></tr>
<tr><td><code>F07</code> SSRF</td><td>Chặn chuỗi <code>"127.0.0.1"</code> và <code>"localhost"</code> (bị vượt bằng <code>0x7f000001</code>, <code>[::1]</code>, chuyển hướng 302).</td><td><code>new URL()</code> + chỉ cho <code>https:</code> + danh sách trắng host + phân giải DNS, kiểm IP công khai &amp; <strong>pin kết nối thẳng vào IP đó</strong> + <code>redirect: 'error'</code> (hoặc egress proxy).</td><td>Demo 3 chỉ kiểm cổng URL/IP trực tiếp (<code>0x7f000001</code> và <code>169.254.169.254</code> &rarr; <code>400</code>; <code>cdn.clinic.example</code> qua bước kiểm <code>200</code>, chưa gọi <code>fetch</code> thật); trên staging kiểm thêm chặn redirect 302 và DNS trỏ IP nội bộ.</td></tr>
<tr><td><code>F08</code> Lộ bí mật client</td><td>Đổi tên biến <code>NEXT_PUBLIC_*</code> hoặc mã hoá Base64; xoá khỏi mã mà không xoay khoá đã lộ.</td><td>Gỡ khỏi cấu hình công khai, gọi qua proxy backend dùng biến môi trường và xoay khoá ngay.</td><td><code>/api/public-config</code> chỉ còn cờ không nhạy cảm; khoá cũ đã bị thu hồi ở nhà cung cấp.</td></tr>
<tr><td><code>F09</code> Path Traversal</td><td>Dùng <code>file.replaceAll('../', '')</code> (bị vượt bằng <code>....//</code>); kiểm đường dẫn nhưng quên kiểm chủ biên lai.</td><td>Regex danh sách trắng tên tệp + <code>path.resolve</code> + <code>fs.realpathSync</code> + kiểm chủ trong CSDL.</td><td><code>../</code> và <code>....//</code> trả <code>400</code>; biên lai của Bình trả <code>403</code>; biên lai của mình trả <code>200</code>.</td></tr>
<tr><td><code>F10</code> Log &amp; Lỗi 500</td><td>Xoá một dòng <code>console.log</code> nhưng giữ logger chung in nguyên header và 500 trả <code>err.stack</code>.</td><td>Bộ che log đệ quy dùng chung + chốt lỗi tổng trả thông báo chung kèm <code>errorId</code>.</td><td>Log chỉ hiện <code>[REDACTED]</code> (không có chuỗi Bearer thật); JSON 500 giấu SQL/stack sau <code>errorId</code>.</td></tr>
</tbody>
</table>

<h3>9. Bên Spring Boot / Java thì sao? &mdash; và các biến thể nâng cao khi vá lỗi</h3>
<p>Nếu nhóm thực tập OJT của bạn phát triển dịch vụ bằng <strong>Spring Boot 3 / Java</strong> (<a href="/courses/spring-boot">khoá Spring Boot</a>), cùng một tư duy sửa tận gốc ánh xạ thẳng sang các công cụ có sẵn của Spring. Giải thích nhanh hai cú pháp Java dưới đây: từ khoá <code>record</code> khai báo một DTO bất biến chỉ trong một dòng (đóng vai trò danh sách trắng: chỉ nhận đúng <code>displayName</code>, bỏ qua <code>role</code> hay <code>isAdmin</code>), còn chú thích (<em>annotation</em>) <code>@PreAuthorize("hasRole('DOCTOR')")</code> kiểm tra vai trò tập trung trước khi thân hàm controller kịp chạy. Cần lưu ý một cái bẫy <em>fail-open</em> rất hay gặp ở Spring Security: <code>@PreAuthorize</code> chỉ có tác dụng khi bật <code>@EnableMethodSecurity</code> trong lớp cấu hình <code>@Configuration</code> (nếu quên, Spring bỏ qua chú thích êm ru mà không báo lỗi khởi động!), đồng thời <code>hasRole('DOCTOR')</code> tự thêm tiền tố <code>ROLE_</code> nên authority của bác sĩ phải là <code>ROLE_DOCTOR</code> &mdash; luôn viết kèm một bài test xác nhận token của bệnh nhân nhận mã <code>403</code>. Với lỗi đi ngược thư mục (<code>F09</code>), chuỗi <code>Path.resolve(name).normalize()</code> kết hợp <code>toRealPath().startsWith(base)</code> tương đương hoàn toàn với <code>path.resolve</code> + <code>fs.realpathSync</code> bên Node.js. <em>(Đoạn này không chạy trong bài; cùng hành vi với Demo 2 và Demo 3 ở trên.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot 3 sửa tận gốc (đoạn này không chạy trong bài; cùng hành vi Demo 2 &amp; 3)</span>
public record ProfilePatchDto(
    @NotBlank @Size(min = 2, max = 60) String displayName
) {}

@RestController
@RequestMapping("/api")
public class HardenedClinicController {

    <span class="tok-comment">// F02: Chốt kiểm vai trò tập trung (cần @EnableMethodSecurity trong SecurityConfig và authority ROLE_DOCTOR)</span>
    @GetMapping("/doctor/schedule")
    @PreAuthorize("hasRole('DOCTOR')")
    public List&lt;AppointmentSummaryDto&gt; doctorSchedule() {
        return appointmentService.listAllForDoctor();
    }

    <span class="tok-comment">// F03: Lấy chủ sở hữu từ JWT đã xác thực, không bao giờ tin body client gửi</span>
    @GetMapping("/appointments/{id}")
    public AppointmentDto getOwnAppointment(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.findByIdAndOwnerId(id, jwt.getSubject())
            .orElseThrow(() -&gt; new AccessDeniedException("FORBIDDEN_APPOINTMENT"));
    }

    <span class="tok-comment">// F04: DTO dạng record chỉ cho phép nhận đúng displayName đã kiểm hợp lệ</span>
    @PatchMapping("/profile")
    public ProfileDto updateProfile(@Valid @RequestBody ProfilePatchDto dto, @AuthenticationPrincipal Jwt jwt) {
        return userService.updateDisplayName(jwt.getSubject(), dto.displayName().trim());
    }

    <span class="tok-comment">// F09: Danh sách trắng tên tệp + khoá đường dẫn thật trong thư mục gốc</span>
    public Path resolveSafeReceipt(Path receiptsRoot, String fileName) throws IOException {
        if (!fileName.matches("^[a-zA-Z0-9-]+&#92;&#92;.txt$")) throw new IllegalArgumentException("INVALID_RECEIPT_FILE");
        Path base = receiptsRoot.toRealPath();
        Path target = base.resolve(fileName).normalize();
        if (!target.startsWith(base) || !Files.exists(target)) throw new IllegalArgumentException("INVALID_RECEIPT_FILE");
        Path realTarget = target.toRealPath();
        if (!realTarget.startsWith(base)) throw new IllegalArgumentException("INVALID_RECEIPT_FILE");
        return realTarget;
    }
}</code></pre>

<p>Khi đã nắm vững bản vá cốt lõi, hãy để ý thêm ba <strong>biến thể nâng cao</strong> mà anh senior review mã và phỏng vấn viên rất hay hỏi:</p>
<ul>
<li><strong>SSRF kiểu TOCTOU (DNS Rebinding) và chuỗi chuyển hướng HTTP:</strong> Chỉ kiểm tên miền hoặc phân giải DNS một lần trước khi gọi <code>fetch()</code> vẫn có thể bị qua mặt nếu máy chủ bên kia trả mã <code>302</code> chuyển hướng sang <code>http://169.254.169.254</code>, hoặc bản ghi DNS có TTL=0 đổi từ IP công khai lúc kiểm sang <code>127.0.0.1</code> đúng khoảnh khắc mở kết nối TCP. Luôn phân giải DNS, kiểm tra IP kết quả là IP công khai, <strong>kết nối thẳng vào đúng IP đó (pin IP)</strong> để không tra DNS lần hai, và đặt <code>redirect: 'error'</code> (hoặc đi qua egress proxy riêng).</li>
<li><strong>Lỗ hổng bậc hai (<em>second-order</em>) và dữ liệu cũ trước ngày vá:</strong> Sửa tuyến ghi/tải tệp hôm nay không tự động làm sạch dữ liệu nguy hiểm đã lưu từ <em>hôm qua</em>. Ghi chú HTML độc còn nằm trong SQLite vẫn cần mã hoá lúc xuất; mật khẩu băm SHA-256 cũ cần được nâng cấp tự động sang <code>scrypt</code>/<code>argon2id</code> ở lần đăng nhập kế tiếp (hoặc buộc đặt lại nếu nghi lộ CSDL); tệp <code>text/html</code> đã lọt lên kho lưu trữ object trước ngày vá cần một đợt quét rà lại &mdash; đúng như bài học các tệp trước ngày 14/11 ở dự án sinh viên thật.</li>
<li><strong>Xử lý ngoại lệ mở toang khi lỗi (<em>fail-open</em> &mdash; <code>A10:2025 Mishandling of Exceptional Conditions</code>):</strong> Không bao giờ viết khối <code>try/catch</code> bên trong middleware xác thực hay kiểm quyền mà khi Redis/PostgreSQL bị ngắt lại cho chạy tiếp <code>next()</code> hoặc trả về <code>true</code>. Mọi chốt bảo mật đều phải <strong>đóng chặt khi lỗi</strong> (<em>fail-closed</em>: trả <code>401</code>/<code>403</code>/<code>500</code> khi gặp ngoại lệ bất thường).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; nhồi bản vá bảo mật chung với một PR làm tính năng khổng lồ.</strong> Gộp bản vá IDOR hay thu hồi phiên vào chung 40 tệp sửa giao diện khiến người review rất khó thấy lỗ sót ở tuyến anh em, và nếu cần hoàn tác (rollback) khẩn cấp sẽ cực kỳ rủi ro. Hãy tách mỗi bản vá bảo mật thành một PR gọn gàng tập trung đúng một nguyên nhân gốc + các tuyến anh em của nó, đi kèm bài test hồi quy (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Trong môi trường doanh nghiệp thật, một PR vá lỗ hổng bảo mật đi qua quy trình kiểm soát chặt chẽ trước khi được gộp và triển khai:</p>
<ul>
<li><strong>Ghi rõ nguyên nhân gốc trong mô tả PR:</strong> Nêu chính xác bất biến bảo mật bị phá vỡ (ví dụ: <em>"lịch hẹn có thể bị sửa mà không khớp <code>owner_id</code>"</em>), liệt kê mọi tuyến anh em đã grep kiểm tra, và giải thích vì sao cách sửa khoá được cả lớp lỗi thay vì một chuỗi đơn lẻ.</li>
<li><strong>Kiểm chứng hai chiều trước khi gộp:</strong> Mỗi PR chứng minh đủ hai vế &mdash; mẫu tấn công cùng các biến thể né lọc đều bị chặn, VÀ các tình huống người dùng hợp lệ (như tên có dấu nháy đơn <code>Dr. O'Connor</code> hay nguồn hợp lệ <code>https://clinic.local</code>) vẫn chạy mượt không gãy.</li>
<li><strong>Checklist vận hành hậu vá sau khi deploy:</strong> Nếu lộ khoá API (<code>F08</code>), xoay khoá ngay và soát log cước phí nhà cung cấp; nếu vừa bổ sung thu hồi phiên (<code>F05</code>), kiểm chứng token cũ bị đẩy <code>401 SESSION_REVOKED</code> ngay sau khi lên bản mới; nếu từng cho tải tệp kiểu nguy hiểm, chạy lệnh rà lại các tệp đã tồn tại trên kho lưu trữ.</li>
<li><strong>Không dừng ở kiểm thử tay:</strong> Ngay sau khi vá xong, chuyển toàn bộ 10 điểm kiểm vào bộ test tự động chạy trên CI (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>) và tổng hợp bằng chứng trước/sau vào báo cáo bảo mật hoàn chỉnh (<a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Một bạn junior vá lỗi path traversal bằng <code>filename.replace('../', '')</code>. Em có từ chối PR này không, vì sao và sẽ sửa thế nào?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Em sẽ từ chối vì xoá một lượt dễ dàng bị vượt bằng chuỗi lồng như <code>....//</code> (sau khi xoá phần giữa lại ghép thành <code>../</code>), đồng thời không chống được mã hoá URL hay symlink. Cách sửa tận gốc là kiểm tên tệp theo danh sách trắng nghiêm ngặt (hoặc dùng ID mờ tra bảng CSDL), chuẩn hoá đường dẫn thật bằng <code>path.resolve</code> + <code>fs.realpathSync</code>, kiểm <code>startsWith(baseDir + path.sep)</code>, và đối chiếu quyền sở hữu tệp của người dùng đang đăng nhập.</li>
<li><strong>"Team vừa đổi băm mật khẩu từ SHA-256 sang <code>scrypt</code> và thêm cột <code>session_version</code> tự tăng khi đổi mật khẩu. Vậy đã an toàn hoàn toàn chưa?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Chưa, còn thiếu hai việc bắt buộc: (1) mọi middleware xác thực VÀ tuyến <code>/auth/refresh</code> phải thực sự đọc và so sánh phiên bản trong token với <code>session_version</code> hiện tại trong CSDL, và (2) cần kế hoạch xử lý các bản băm SHA-256 cũ (băm lại sang <code>scrypt</code> khi user đăng nhập lần kế tiếp, hoặc ép đặt lại mật khẩu nếu nghi rò CSDL) cùng test tự động chứng minh token cũ chết ngay.</li>
<li><strong>"Em vừa vá xong lỗi IDOR ở <code>GET /api/appointments/:id</code>. Trước khi đóng ticket em sẽ kiểm thêm gì?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Em sẽ quét toàn bộ các tuyến anh em và tác vụ nền cùng đụng vào lịch hẹn (<code>POST /note</code>, <code>PATCH</code>, <code>DELETE</code>, tải biên lai, xuất PDF), gom điều kiện <code>owner_id = session.id</code> vào một hàm service dùng chung để tuyến mới không thể quên, rồi viết test tự động với hai tài khoản khác nhau để khoá hồi quy.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-11-2-va/01-bandaid-bypass-lab.mjs</code> và đọc kỹ lý do cả năm bản vá tạm (<code>F02</code>, <code>F04</code>, <code>F06</code>, <code>F07</code>, <code>F09</code>) đều báo <code>[BYPASSED]</code>. Thử thêm một phép kiểm SSRF thứ hai dùng địa chỉ IP dạng thập phân <code>http://2130706433:18575/internal-health</code> để tận mắt thấy bộ lọc chuỗi cũ tiếp tục bị vượt qua.</li>
<li>Chạy <code>node chay/sec-11-2-va/02-wave1-root-fixes.mjs</code> và mở xem ba hàm <code>findOwnedAppointment</code>, <code>pickAllowedProfilePatch</code> và <code>resolveSafeReceiptPath</code>. Thêm một yêu cầu thử trong khối <code>try</code> gửi tên tệp sai đuôi <code>rcpt-101.env</code> hoặc thử sửa ghi chú của lịch <code>#102</code> bằng tài khoản <code>u-an</code>, rồi xác nhận cả hai đều bị chặn trong khi <code>u-an</code> tải <code>rcpt-101.txt</code> vẫn trả <code>200</code>.</li>
<li>Chạy <code>node chay/sec-11-2-va/03-wave2-auth-ssrf-edge.mjs</code> và đọc ba hàm <code>authenticateRequest</code>, <code>validateOutboundAvatarUrl</code> và <code>redactForLog</code>. Thêm một phép kiểm gửi <code>https://cdn.clinic.example@127.0.0.1/internal-health</code> (mẹo chèn phần <em>userinfo</em>) và xác nhận <code>validateOutboundAvatarUrl</code> chặn ngay với HTTP <code>400</code> (<code>USERINFO_DISALLOWED</code>).</li>
<li>Chạy <code>node chay/sec-11-2-va/04-shared-guard-audit.mjs</code>. Thêm một tuyến anh em mới <code>PATCH /api/appointments/:id</code> vào mảng <code>routeTableBefore</code> với <code>checksOwner: false</code>, quan sát phần <code>[BEFORE]</code> báo tăng lên <code>5</code> lỗ hổng sót, và kiểm chứng phần <code>[AFTER]</code> vẫn giữ <code>0</code> vì cả họ <code>appointment</code> dùng chung chốt kiểm.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-bandaid-bypass-lab.mjs</code> chứng minh <code>5/5</code> bản vá tạm bị vượt, <code>02-wave1-root-fixes.mjs</code> báo <code>5/5 Wave 1 root-cause fixes verified</code>, <code>03-wave2-auth-ssrf-edge.mjs</code> báo <code>5/5 Wave 2 root-cause fixes verified</code> (bao gồm ca thử <code>USERINFO_DISALLOWED</code> bạn vừa thêm), và <code>04-shared-guard-audit.mjs</code> kết thúc với <code>Total sibling gaps: 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Root-cause remediation (Sửa tận gốc)</span><span class="v">Loại bỏ hẳn cơ chế gây mất an toàn (truy vấn tham số hoá, danh sách trắng, chốt quyền dùng chung) để mọi biến thể tấn công đều vô hiệu.</span></div>
<div class="kv"><span class="k">Band-aid patch (Vá tạm)</span><span class="v">Cách lọc triệu chứng hay chặn đen vội vàng (như xoá <code>&lt;script&gt;</code> hoặc <code>../</code> một lượt) chỉ làm im một mẫu thử nhưng rất dễ bị vượt.</span></div>
<div class="kv"><span class="k">Allow-list vs. Blocklist (Danh sách trắng vs. Danh sách đen)</span><span class="v">Chỉ cho phép đúng danh sách giá trị/trường/host đã duyệt (danh sách trắng) thay vì cố liệt kê mọi đầu vào xấu (danh sách đen).</span></div>
<div class="kv"><span class="k">Canonical path (Đường dẫn chuẩn hoá thật)</span><span class="v">Đường dẫn tuyệt đối cuối cùng trên ổ đĩa sau khi rút gọn mọi đoạn <code>..</code> và đi hết các liên kết tượng trưng qua <code>fs.realpathSync</code>.</span></div>
<div class="kv"><span class="k">Sibling route (Tuyến anh em)</span><span class="v">Các endpoint, phương thức HTTP hoặc tác vụ nền khác cùng thao tác trên một nhóm tài nguyên, dễ bị bỏ sót nếu chỉ vá một nơi.</span></div>
<div class="kv"><span class="k">Fail-closed (Đóng chặt khi lỗi)</span><span class="v">Nguyên tắc thiết kế chốt bảo mật từ chối truy cập (<code>401</code>/<code>403</code>/<code>500</code>) khi gặp ngoại lệ bất ngờ thay vì bỏ qua cho đi tiếp.</span></div>
<div class="kv"><span class="k">Post-fix remediation (Xử lý hậu vá)</span><span class="v">Các bước vận hành bắt buộc sau khi sửa mã nguồn như xoay khoá đã lộ, thu hồi phiên cũ và quét dọn dữ liệu nguy hiểm tạo từ trước ngày vá.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Các bản vá tạm (xoá thẻ <code>&lt;script&gt;</code>, chặn đen trường <code>role</code>, lọc chuỗi con trên Origin/IP, xoá <code>../</code> một lượt) đều bị vượt ngay ở biến thể đơn giản nhất.</li>
<li>Sửa tận gốc nghĩa là đổi sang cơ chế an toàn &mdash; SQL tham số hoá, mã hoá HTML kèm CSP, DTO danh sách trắng, khoá đường dẫn chuẩn hoá, hàm băm KDF có salt và che log đệ quy.</li>
<li>Luôn kiểm chứng <strong>cả hai vế</strong>: biến thể vượt rào bị chặn VÀ luồng người dùng hợp lệ (như tên bác sĩ <code>Dr. O'Connor</code> hay tải biên lai của chính mình) không bị hỏng.</li>
<li>Vá <strong>cả lớp lỗ hổng</strong> bằng cách rà sạch tuyến anh em (<code>POST /note</code>, <code>/api/auth/refresh</code>, tuyến ký URL, cron job) và gom chốt kiểm vào middleware hoặc service dùng chung.</li>
<li>Sửa mã nguồn thôi chưa đủ khi bí mật từng lộ hoặc dữ liệu xấu đã tồn tại: phải xoay khoá ngay, bật kiểm thu hồi phiên ở mọi cửa vào và rà dọn dữ liệu trước ngày vá.</li>
<li>Ở <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>, bạn sẽ biến đủ mười bản sửa tận gốc này thành bộ test hồi quy chạy tự động trên CI để lỗ hổng không bao giờ quay lại.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Bài trước: Bài 11.1 &mdash; Tìm mười lỗ hổng</span><span class="lc-sub">Ôn lại kiến trúc ClinicBook và cách phát hiện, phân loại ưu tiên đủ 10 lỗ hổng F01&ndash;F10.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-3-test">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: Bài 11.3 &mdash; Test hồi quy để lỗ không quay lại</span><span class="lc-sub">Tự động hoá kiểm thử bảo mật cho F01&ndash;F10 trong CI để các lần sửa mã sau không mở lại lỗ cũ.</span></span>
</a>
<a class="link-card" href="/courses/doc-code-cu-va-refactor">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Đọc code cũ, viết test và refactor</span><span class="lc-sub">Học cách gom mã kiểm tra rời rạc thành lớp dùng chung sạch sẽ mà không làm vỡ hệ thống đang chạy.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Cẩm nang chính thức các mẫu vá tận gốc cho ứng dụng Node.js/Express: header, xác thực dữ liệu, log và xử lý lỗi.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP Session Management Cheat Sheet</span><span class="lc-sub">Hướng dẫn chuẩn về vòng đời phiên đăng nhập, thu hồi token khi đổi mật khẩu và kiểm tra phiên an toàn.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP Secrets Management Cheat Sheet</span><span class="lc-sub">Thực hành chuẩn giữ khoá API phía máy chủ, xoay khoá khi bị lộ và tránh rò bí mật ra trình duyệt.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Danh mục chính thức dùng xuyên suốt ClinicBook để ánh xạ các bản vá F01&ndash;F10 theo chuẩn ngành.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — Regression tests so they never return|||11.3 — Test hồi quy để lỗ không quay lại",
      slug: "sec-11-3-test",
      type: "LESSON",
      isFreePreview: true,
      description: "Biến đủ 10 bản vá F01–F10 của ClinicBook thành bộ test hồi quy tự động bằng node:test, ma trận phân quyền vai trò × endpoint và cổng kiểm soát bảo mật trong CI (kèm GitHub Actions và Spring Boot 3 MockMvc) để lỗ hổng cũ không bao giờ quay lại.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 &middot; Lesson 11.3 &middot; Capstone: break and fix an app</span>
<h2>Lock every fix behind automated security regression tests in CI so bugs never creep back</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Lesson 11.1</a> you uncovered ten vulnerabilities (<code>F01</code>&ndash;<code>F10</code>) in the local <strong>ClinicBook</strong> portal, and in <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a> you fixed every single one at the root cause. Yet a painful truth awaits every real engineering team: <strong>a fix without an automated test is temporary</strong>. Three weeks from now, a rushed merge conflict, a teammate refactoring middleware, or a brand-new sibling route can quietly re-open an IDOR or SQL injection you already fixed. In this lesson, you will build a Red&rarr;Green proof, write a full 10-finding regression suite with Node's built-in <code>node:test</code>, lock down a 24-cell role-by-endpoint authorization matrix, and wire all of them into a CI security gate (both locally and in GitHub Actions, plus the Spring Boot 3 equivalent) before writing the final security report in <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4</a>.</p>

<h3>1. The clinic's fire-door sensors &mdash; why manual re-testing never holds up</h3>
<p>Picture our ClinicBook medical clinic again, right after passing its safety inspection (Lesson 11.1) and finishing roof, lock, and wiring repairs (Lesson 11.2). If the clinic manager only checks the emergency doors <em>once</em> on opening day, what happens a month later when an electrician props open the records-room door to pull a cable and forgets to latch it? Nobody notices until a file walks out. Now imagine every fire door, smoke detector, and records-cabinet lock is wired to an automatic alarm panel: the instant anyone props a door open, a red light flashes and the main entrance refuses to open until the latch is fixed. That alarm panel is a <strong>security regression test suite running in CI (Continuous Integration)</strong>.</p>
<p>You will hit this exact problem in both school projects and industry work. During your SWP391 capstone week, teammate A fixes an IDOR bug on <code>POST /api/appointments/note</code> on Tuesday; on Thursday, teammate B resolves a Git merge conflict in the same route file and accidentally picks the older version without the ownership check. Every existing functional test still passes green because those tests only log in as patient An and edit An's <em>own</em> appointment. During an enterprise internship (OJT), codebases change dozens of times a day across multiple squads &mdash; no human reviewer can remember every security bug patched over the past two years.</p>
<p><strong>What if you rely only on happy-path tests and manual checks?</strong> Happy-path tests verify that the application <em>works when used politely</em> (valid login returns <code>200</code>, owner reads own receipt). They say nothing about what happens when someone sends an apostrophe in a search query, swaps an appointment ID, reuses a revoked refresh token, or injects a forged <code>Origin</code> header. <strong>Security regression tests</strong> codify <em>negative invariants</em> (things that must NEVER happen) alongside happy paths, and run automatically on every single pull request.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Reproduce the bug</span><span class="lz-d">Turn the confirmed exploit or audit probe (like <code>F01</code>&ndash;<code>F10</code>) into a small, deterministic local request against the real app and database.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Watch the test fail (RED)</span><span class="lz-d">Run the new test <em>before</em> the fix (or with the fix temporarily reverted) to prove the assertion genuinely catches the flaw instead of passing by accident.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Apply root fix (GREEN)</span><span class="lz-d">Land the root-cause remediation from Lesson 11.2 and verify the exact same test flips from red to green.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Add variants + happy paths</span><span class="lz-d">Expand the test into a table of bypass encodings (e.g., <code>../</code>, <code>....//</code>, <code>0x7f000001</code>) plus valid edge cases (like <code>Dr. O'Connor</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Enforce in CI merge gate</span><span class="lz-d">Require the suite, static rules, and secret scan as mandatory branch-protection <strong>required status checks</strong> (GitHub rules that lock the Merge button until those CI jobs pass green) so regressed PRs cannot be merged.</span></div>
</div>

<h3>2. The attacker's angle: real breaches from regressions &mdash; and how a live student project locked its fixes</h3>
<p>Attackers do not only hunt for brand-new zero-days; they routinely scan for <strong>regressed patches</strong>, merge mistakes, and known CVEs that slipped past missing CI checks:</p>
<ul>
<li><strong>Apple <code>goto fail</code> (2014 &mdash; <code>CVE-2014-1266</code>):</strong> A duplicated <code>goto fail;</code> line inside Apple's TLS/SSL signature verification routine caused the function to jump straight to exit and report success <em>without</em> verifying the server's cryptographic signature. Happy-path tests passed because valid TLS certificates still connected smoothly. A single negative regression test asserting that a tampered signature MUST be rejected would have failed immediately before release.</li>
<li><strong>Apache HTTP Server (2021 &mdash; <code>CVE-2021-41773</code> &amp; <code>CVE-2021-42013</code>):</strong> After the first path traversal flaw in 2.4.49 was patched in 2.4.50, attackers bypassed the patch with double-encoded traversal sequences, triggering <code>CVE-2021-42013</code>. The lesson for test design is crystal clear: a regression test that checks only one raw string (<code>../</code>) misses variant bypasses &mdash; parameterize every security test across multiple encodings and forms.</li>
<li><strong>Equifax (2017 &mdash; <code>CVE-2017-5638</code>, Apache Struts):</strong> A known critical vulnerability in a third-party framework stayed unpatched in production even after an upstream fix existed. Automated CI dependency gates (such as <code>npm audit</code>, Dependabot, or OWASP Dependency-Check covered in <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>) exist specifically so stale vulnerable dependencies trigger a loud failure during build time rather than sitting silently on a server.</li>
</ul>

<div class="note-ct"><strong>Real regression-test lessons from a live student production project (every root fix ended with an automated test):</strong>
<ul>
<li><strong>Proving revoked tokens really die against a real database:</strong> After fixing a live bug where changing a password incremented <code>roleVersion</code> without REST routes or <code>/auth/refresh</code> checking it (leaving old tokens valid and refreshable for up to 30 days), the developer did not stop at manual curl checks &mdash; they added unit and real-DB regression tests (<code>phienDangNhap.test.ts</code>, <code>auth.mfa.test.ts</code>, <code>auth.thuHoiPhien.db.test.ts</code>) proving old tokens return <code>401 SESSION_REVOKED</code>.</li>
<li><strong>Locking down OAuth account-merge state transitions (found by reading source code; not observed in production):</strong> After fixing <code>oauthRegister</code> so merging OAuth into an unverified account clears the pre-existing password (<code>password: null</code>) and switching <code>/role</code> internal-token checks to <code>timingSafeEqual</code>, the fix was sealed with <code>src/routes/auth.oauthGop.db.test.ts</code> (two test cases against a real database) so a future auth refactor cannot re-introduce pre-account hijacking.</li>
<li><strong>Locking privacy rules on socket disconnect:</strong> When fixing the Messenger presence leak (sending "offline" to a user who had been blocked mid-session), the team added <code>src/services/presencePrivacy.test.ts</code> to enforce that audience filtering runs right at disconnect time.</li>
<li><strong>Verifying upload permission boundaries (found while authoring the Object Storage course and reproduced on a MinIO lab; no production exploitation observed):</strong> After unifying presign content-type downgrading and key-ownership checks in <code>complete</code> and the cleanup cron, the team ran TypeScript checks plus the 66-case permissions test suite (<code>66/66</code> passing) before shipping.</li>
</ul>
</div>

<h3>3. Designing a 4-layer CI security testing pyramid for ClinicBook</h3>
<p>A common mistake when teams hear "put security tests in CI" is stuffing slow, flaky full-site scanners into every pull request so builds take twenty minutes and developers start bypassing CI. Instead, organize security verification into <strong>four layers</strong> ordered by speed and determinism &mdash; fast, deterministic checks block every PR immediately, while heavier dynamic scans run on staging or nightly schedules:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 &middot; Static (SAST) &amp; Secret Gates (seconds)</span><span class="lz-v">Run on every PR before tests even boot: <strong>SAST</strong> (<em>Static Application Security Testing</em> &mdash; scanning source code without executing the app via lint/Semgrep/CodeQL rules to catch unsafe sinks like raw SQL templates, <code>dangerouslySetInnerHTML</code>, or substring CORS), secret scanners (<code>gitleaks</code>), and dependency advisories (<code>npm audit</code>) (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">7.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 &middot; Security Unit Tests (milliseconds)</span><span class="lz-v">Test pure security helpers directly over dozens of edge-case inputs: <code>validateOutboundAvatarUrl()</code> (IPv4/IPv6/hex/userinfo), <code>resolveSafeReceiptPath()</code> (<code>../</code>, <code>....//</code>, bad extensions), <code>redactForLog()</code> (nested objects/arrays), and <code>verifyPasswordScrypt()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 &middot; HTTP Regression &amp; AuthZ Matrix with Real DB (seconds)</span><span class="lz-v">Boot the real HTTP server against an isolated SQLite/PostgreSQL database and run the full <code>F01</code>&ndash;<code>F10</code> regression suite plus the role &times; endpoint matrix. Zero mocks on the database or auth middleware!</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 &middot; Scheduled DAST &amp; Container Scans (nightly / pre-release)</span><span class="lz-v">Run heavier <strong>DAST</strong> (<em>Dynamic Application Security Testing</em> &mdash; probing a live running app from the outside like an attacker) tools such as OWASP ZAP Baseline against a staging container, and scan Docker images plus <strong>SBOMs</strong> (<em>Software Bill of Materials</em> &mdash; a machine-readable inventory of every package and version bundled in your build) (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">8.3</a>, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>) without slowing down every developer commit.</span></div>
</div>

<p>Before writing code, map every one of our ten ClinicBook findings (<code>F01</code>&ndash;<code>F10</code>) to the exact <strong>automated assertions</strong> our CI suite must verify (using OWASP Top 10:2025 categories with 2021 cross-references):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">F01 &middot; SQL Injection (A05:2025, formerly A03:2021)</div><div class="lz-nsub">Assert <code>'</code>, <code>' OR '1'='1</code>, and <code>UNION</code> payloads return <code>200</code> with <code>0</code> rows &mdash; AND <code>children's care</code> still returns <code>Dr. O'Connor</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">F02 &middot; Stored XSS &amp; Unauth View (A05:2025 &amp; A01:2025)</div><div class="lz-nsub">Assert <code>GET /doctor/schedule</code> returns <code>401</code> (anon), <code>403</code> (patient), and <code>200</code> (doctor) with <code>&lt;script&gt;</code> &amp; <code>&lt;img onerror&gt;</code> escaped as <code>&amp;lt;</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">F03 &middot; IDOR / BOLA (Broken Object Level Authorization) + Sibling Write (A01:2025)</div><div class="lz-nsub">Assert patient An gets <code>200</code> on <code>#101</code>, <code>403</code> reading <code>#102</code>, and <code>403</code> writing a note to <code>#102</code> &mdash; AND assert DB row <code>#102</code> is unchanged.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">F04 &middot; Mass Assignment (A01:2025)</div><div class="lz-nsub">Assert <code>PATCH /api/profile</code> with <code>role: "admin"</code> and <code>is_admin: 1</code> updates <code>displayName</code> while keeping <code>role="patient"</code> and <code>is_admin=0</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">F05 &middot; Auth &amp; Session Revocation (A07:2025 &amp; A04:2025)</div><div class="lz-nsub">Assert password change writes a salted <code>scrypt:</code> hash, bumps <code>session_version</code>, and forces <code>401</code> on old tokens for BOTH <code>/api/me</code> AND <code>/api/auth/refresh</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">F06 &middot; CORS &amp; Security Headers (A02:2025)</div><div class="lz-nsub">Assert untrusted and look-alike origins (<code>clinic.local.evil.example</code>) receive neither <code>Access-Control-Allow-Origin</code> (<code>ACAO</code>) nor <code>Access-Control-Allow-Credentials</code> (<code>ACAC</code>), while <code>https://clinic.local</code> gets exact <code>ACAO</code> + <code>Vary: Origin</code> + CSP (<code>Content-Security-Policy</code>)/<code>nosniff</code>/<code>DENY</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">F07 &middot; SSRF (A01:2025, formerly A10:2021)</div><div class="lz-nsub">Assert <code>127.0.0.1</code>, <code>0x7f000001</code>, <code>169.254.169.254</code>, userinfo trick (<code>cdn.clinic.example@127.0.0.1</code>), and unknown hosts return <code>400</code>; <code>cdn.clinic.example</code> returns <code>200</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">F08 &middot; Client Secret Exposure (A02:2025)</div><div class="lz-nsub">Assert <code>/api/public-config</code> contains strictly <code>['clinicName', 'smsEnabled']</code> (zero secret prefixes) and <code>/api/reminders/sms</code> runs server-side with <code>v2-rotated</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">F09 &middot; Path Traversal &amp; Receipt AuthZ (A01:2025)</div><div class="lz-nsub">Assert <code>../</code>, <code>....//</code>, and <code>.env</code> return <code>400</code>, another patient's receipt returns <code>403</code>, and own <code>rcpt-101.txt</code> returns <code>200</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">F10 &middot; Leaky Logs &amp; Error Boundary (A09:2025 &amp; A10:2025)</div><div class="lz-nsub">Assert unhandled <code>500</code> returns generic <code>Internal server error</code> + opaque <code>ERR-xxxxxxxx</code> (no stack trace, no internal secrets) and server logs contain <code>[REDACTED]</code> with zero raw <code>Bearer </code> tokens.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; mocking the very boundary where the security bug lives.</strong> If you mock <code>db.prepare()</code> in a unit test for <code>F01</code>, the mock never parses SQL &mdash; so a raw template-literal SQL injection will pass your test with flying colors. If you stub out <code>authenticateRequest()</code> in a controller test for <code>F03</code> or <code>F05</code>, a broken <code>session_version</code> check or missing auth middleware stays invisible. Security regression tests MUST exercise the real SQL engine, real middleware stack, real HTML encoder, and real filesystem containment.</p></div>

<h3>4. Hands-on Step 1: Proving your tests actually catch regressions (Red &rarr; Green)</h3>
<div class="callout warn"><strong>Ethics &amp; safety rule (read before running any demo):</strong> Every test harness and CI gate in this lesson runs strictly locally on <code>127.0.0.1</code> (ports <code>18581</code>&ndash;<code>18584</code>) against an in-memory SQLite database (<code>:memory:</code>) and an isolated temporary folder created via <code>os.tmpdir()</code>, with all servers closed and temp folders deleted in <code>finally</code>/<code>after</code>. Never run security probes or automated scanners against any remote website, school portal, or API without explicit written authorization.</div>

<p>The golden rule of regression testing is simple: <strong>never trust a security test you have not seen fail</strong>. Suppose you accidentally mistype the endpoint path as <code>/api/appoitments/note</code> and assert <code>res.status !== 200</code>. Your test gets <code>404 Not Found</code>, passes green, and gives you zero protection forever! To prevent that illusion, we put our hardened ClinicBook server in a reusable module <code>chay/sec-11-3-test/clinic-app.mjs</code> that accepts an optional <code>regressions</code> object. In Demo 1, we run the exact same three checks first against a build with three simulated merge regressions (<code>F01_sqli</code>, <code>F03_idor_note</code>, <code>F05_skip_refresh_ver</code>) on <code>127.0.0.1:18581</code> (Phase 1: <strong>RED</strong>), and then against the hardened build on <code>127.0.0.1:18584</code> (Phase 2: <strong>GREEN</strong>).</p>
<p>Notice one quick Node.js syntax detail before running: <code>import assert from 'node:assert/strict'</code> uses Node's built-in strict assertion module (zero npm packages needed), where <code>assert.equal(a, b)</code> compares values with strict <code>===</code> and throws a descriptive error if they differ. Also note that <code>node:sqlite</code> (<code>DatabaseSync</code>) works out of the box without flags on Node &ge; 22.13 / 23.4 (printing a normal <code>ExperimentalWarning</code>); on Node 22.5&ndash;22.12 pass <code>--experimental-sqlite</code>.</p>
<p>Run Demo 1 with <code>node chay/sec-11-3-test/01-red-green-proof.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-3-test/01-red-green-proof.mjs (excerpt — runs on 127.0.0.1:18581 &amp; :18584)</span>
import assert from 'node:assert/strict';
import { startClinicApp } from './clinic-app.mjs';

async function runCoreChecks(app) {
  <span class="tok-comment">// Check 1 (F01): SQLi payload must NOT leak rows</span>
  const res1 = await fetch(&#96;&#36;{app.baseUrl}/api/doctors?specialty=&#36;{encodeURIComponent("cardiology' OR '1'='1")}&#96;);
  assert.equal(res1.status, 200);
  const body1 = await res1.json();
  assert.equal(body1.rows.length, 0, &#96;SQLi probe leaked &#36;{body1.rows.length} rows&#96;);

  <span class="tok-comment">// Check 2 (F03 sibling): u-an must NOT overwrite u-binh's appointment #102 note</span>
  const before = app.db.prepare('SELECT note FROM appointments WHERE id = 102').get().note;
  const res2 = await fetch(&#96;&#36;{app.baseUrl}/api/appointments/note&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{app.tokens.anAccess}&#96; },
    body: JSON.stringify({ appointmentId: 102, note: 'Tampered by u-an' })
  });
  const after = app.db.prepare('SELECT note FROM appointments WHERE id = 102').get().note;
  assert.equal(res2.status, 403);
  assert.equal(after, before, 'DB row #102 was mutated by another patient');

  <span class="tok-comment">// Check 3 (F05): After password change, old refresh token MUST return 401</span>
  await fetch(&#96;&#36;{app.baseUrl}/api/auth/change-password&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{app.tokens.anAccess}&#96; },
    body: JSON.stringify({ newPassword: 'RotatedStrongPassword#2026' })
  });
  const res3 = await fetch(&#96;&#36;{app.baseUrl}/api/auth/refresh&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{app.tokens.anRefresh}&#96; }
  });
  assert.equal(res3.status, 401);
}

<span class="tok-comment">// Phase 1 (RED): inject 3 regressions -&gt; all 3 checks must FAIL</span>
<span class="tok-comment">// Phase 2 (GREEN): hardened build (regressions: {}) -&gt; all 3 checks must PASS</span></code></pre>

<div class="out">=== RED -&gt; GREEN REGRESSION PROOF (127.0.0.1:18581 &amp; :18584) ===

[PHASE 1: RED — 3 simulated merge regressions injected]
  [CAUGHT-FAIL] F01 | SQLi probe leaked 2 rows
  [CAUGHT-FAIL] F03 | expected HTTP 403 on cross-patient note write, got 200
  [CAUGHT-FAIL] F05 | expected HTTP 401 on revoked refresh token, got 200

[PHASE 2: GREEN — hardened ClinicBook build]
  [PASS] F01 | rows=0 (SQLi blocked)
  [PASS] F03 | HTTP 403 &amp; DB #102 unchanged
  [PASS] F05 | HTTP 401 on revoked /api/auth/refresh

Summary: RED caught 3/3 injected regressions; GREEN passed 3/3 hardened checks.</div>

<p>Look at why those assertions are strong: in Phase 1, <code>F01</code> didn't just check a status code &mdash; it proved the SQL injection actually leaked <code>2 rows</code>; <code>F03</code> verified both HTTP status AND whether DB row <code>#102</code> stayed untouched; <code>F05</code> exercised the exact real-world refresh-token path from our student project incident. Only after watching <code>3/3</code> fail in Phase 1 do we trust the <code>3/3</code> green signal in Phase 2.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; asserting <code>res.status !== 200</code> instead of exact status + state.</strong> Weak negative assertions hide broken tests. A route typo returning <code>404</code>, a missing header returning <code>400</code>, or a server crash returning <code>500</code> all satisfy <code>status !== 200</code> &mdash; yet none of them prove your authorization guard returned <code>403 Forbidden</code> or that the database row was never modified. Always assert the exact expected HTTP code (<code>401</code> vs <code>403</code> vs <code>400</code>) AND verify the side effect (database state, response headers, or redacted logs).</p></div>

<h3>5. Hands-on Step 2: Locking all ten ClinicBook findings (F01&ndash;F10) with built-in <code>node:test</code></h3>
<p>You do not even need Jest or Vitest installed to write clean, CI-ready security regression suites in modern Node.js: Node ships a production-ready test runner in <code>node:test</code>. Let's unpack three quick pieces of syntax used in Demo 2 before running it:</p>
<ul>
<li><code>describe(name, fn)</code> groups related test cases; <code>it(name, async fn)</code> defines one test case; <code>before(fn)</code> starts the server and in-memory database once before the suite; <code>after(fn)</code> closes sockets and deletes temp directories even if a test fails.</li>
<li><code>Object.fromEntries(pairs)</code> turns an array of <code>[key, value]</code> pairs (like <code>[['F03_idor_note', true]]</code> parsed from an environment variable) into a plain JS object <code>{ F03_idor_note: true }</code> &mdash; we use this hook in Demo 4 so our CI simulator can test how the suite reacts to an injected regression!</li>
<li><code>assert.match(str, /^ERR-[0-9a-f]{8}$/)</code> verifies that a string matches a regular expression, confirming our error boundary returns an opaque correlation ID rather than a raw stack trace.</li>
</ul>
<p>Run Demo 2 with <code>node --test --test-reporter=spec chay/sec-11-3-test/02-clinic-regression.test.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-3-test/02-clinic-regression.test.mjs (excerpt — full F01-F10 suite on 127.0.0.1:18582)</span>
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startClinicApp, verifyPasswordScrypt } from './clinic-app.mjs';

const injectedRegressions = process.env.INJECT_REGRESSION
  ? Object.fromEntries(process.env.INJECT_REGRESSION.split(',').map((k) =&gt; [k.trim(), true]))
  : {};

describe('ClinicBook Security Regression Suite (F01-F10)', () =&gt; {
  let app;
  before(async () =&gt; { app = await startClinicApp({ port: 18582, regressions: injectedRegressions }); });
  after(async () =&gt; { if (app) await app.close(); });

  it('F01 SQLi: blocks injection probes AND preserves apostrophe doctor search', async () =&gt; {
    for (const payload of ["cardiology'", "cardiology' OR '1'='1", "' UNION SELECT 1,2,3--"]) {
      const res = await fetch(&#96;&#36;{app.baseUrl}/api/doctors?specialty=&#36;{encodeURIComponent(payload)}&#96;);
      assert.equal(res.status, 200);
      assert.equal((await res.json()).rows.length, 0);
    }
    const legit = await fetch(&#96;&#36;{app.baseUrl}/api/doctors?specialty=&#36;{encodeURIComponent("children's care")}&#96;);
    assert.equal((await legit.json()).rows[0].full_name, "Dr. O'Connor");
  });

  it('F07 SSRF: blocks loopback, hex IP, cloud metadata, userinfo tricks; allows cdn.clinic.example', async () =&gt; {
    const blockedUrls = [
      'http://127.0.0.1:18582/api/public-config',
      'http://0x7f000001:18582/api/public-config',
      'https://169.254.169.254/latest/meta-data/',
      'https://cdn.clinic.example@127.0.0.1/avatar.png',
      'https://evil.example/avatar.png'
    ];
    for (const avatarUrl of blockedUrls) {
      const res = await fetch(&#96;&#36;{app.baseUrl}/api/avatar/import&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{app.tokens.anAccess}&#96; },
        body: JSON.stringify({ avatarUrl })
      });
      assert.equal(res.status, 400);
    }
  });
  <span class="tok-comment">// ... plus F02, F03, F04, F05, F06, F08, F09, and F10 tests in the same file</span>
});</code></pre>

<div class="out">▶ ClinicBook Security Regression Suite (F01-F10)
  ✔ F01 SQLi: blocks injection probes AND preserves apostrophe doctor search (24.40075ms)
  ✔ F02 Stored XSS &amp; Unauth View: enforces doctor role and escapes script/event-handler notes (12.027708ms)
  ✔ F03 IDOR / BOLA: blocks cross-patient read AND sibling note write while keeping own access (7.797166ms)
  ✔ F04 Mass Assignment: updates displayName but ignores role and is_admin (3.058458ms)
  ✔ F05 Auth &amp; Session Revocation: stores salted scrypt and kills old access + refresh tokens (85.370625ms)
  ✔ F06 CORS &amp; Security Headers: rejects untrusted origins and sends CSP, nosniff, DENY (5.70775ms)
  ✔ F07 SSRF: blocks loopback, hex IP, cloud metadata, userinfo tricks; allows cdn.clinic.example (15.96675ms)
  ✔ F08 Client Secret Exposure: public config has no secret keys; SMS runs via server proxy (5.555791ms)
  ✔ F09 Path Traversal: blocks ../, ....//, and cross-user receipt; allows own receipt (11.255709ms)
  ✔ F10 Leaky Logs &amp; Error Boundary: redacts Bearer tokens in logs and hides stack trace on 500 (2.587833ms)
✔ ClinicBook Security Regression Suite (F01-F10) (302.846708ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 389.51675</div>

<p>Pause and look at that total runtime: <strong>10 comprehensive security regression tests covering every OWASP class in ClinicBook finished in under 0.4 seconds!</strong> Because the entire suite boots a real local HTTP server and in-memory SQLite database in milliseconds, developers have zero excuse to skip running it locally or in CI on every single commit.</p>

<h3>6. Hands-on Step 3: Automating an Authorization Matrix (Roles &times; Endpoints)</h3>
<p>Broken Access Control is <code>A01:2025</code> &mdash; the #1 vulnerability class on OWASP Top 10 &mdash; precisely because authorization rules are spread across dozens of routes and roles. Remember <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>? Instead of writing repetitive copy-pasted tests for every role, build a <strong>data-driven Authorization Matrix</strong>: a single readable table listing every protected route alongside the exact HTTP status expected for each principal (<code>anon</code>, <code>an</code>, <code>binh</code>, <code>doctor</code>).</p>
<p>When a teammate adds a new endpoint or tweaks middleware order, adding one row to <code>MATRIX</code> immediately checks all four principals automatically. Notice how our matrix even catches subtle rules like <code>POST /api/appointments/note #102</code> where patient Binh (owner) gets <code>200</code>, while patient An, anonymous callers, and even a doctor (not the patient who owns the patient-note field) are rejected!</p>
<p>Run Demo 3 with <code>node --test --test-reporter=spec chay/sec-11-3-test/03-authz-matrix.test.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-3-test/03-authz-matrix.test.mjs (excerpt — 6 routes x 4 principals = 24 checks on 127.0.0.1:18583)</span>
const MATRIX = [
  { name: 'GET /doctor/schedule (F02)', method: 'GET', path: '/doctor/schedule',
    expected: { anon: 401, an: 403, binh: 403, doctor: 200 } },
  { name: 'GET /api/appointments/101 (An owns)', method: 'GET', path: '/api/appointments/101',
    expected: { anon: 401, an: 200, binh: 403, doctor: 200 } },
  { name: 'GET /api/appointments/102 (Binh owns)', method: 'GET', path: '/api/appointments/102',
    expected: { anon: 401, an: 403, binh: 200, doctor: 200 } },
  { name: 'POST /api/appointments/note #102 (Binh owns)', method: 'POST', path: '/api/appointments/note',
    body: { appointmentId: 102, note: 'Matrix check' },
    expected: { anon: 401, an: 403, binh: 200, doctor: 403 } },
  { name: 'GET /api/receipts?file=rcpt-102.txt (Binh owns)', method: 'GET', path: '/api/receipts?file=rcpt-102.txt',
    expected: { anon: 401, an: 403, binh: 200, doctor: 200 } },
  { name: 'POST /api/reminders/sms (authenticated proxy)', method: 'POST', path: '/api/reminders/sms',
    expected: { anon: 401, an: 200, binh: 200, doctor: 200 } }
];

for (const row of MATRIX) {
  it(row.name, async () =&gt; {
    for (const [role, token] of Object.entries(principals)) {
      const res = await fetch(&#96;&#36;{app.baseUrl}&#36;{row.path}&#96;, { method: row.method, headers, body });
      assert.equal(res.status, row.expected[role]);
    }
  });
}</code></pre>

<div class="out">▶ ClinicBook Authorization Matrix (6 routes x 4 principals = 24 checks)
  ✔ GET /doctor/schedule (F02) (20.207792ms)
  ✔ GET /api/appointments/101 (An owns) (9.592667ms)
  ✔ GET /api/appointments/102 (Binh owns) (6.079584ms)
  ✔ POST /api/appointments/note #102 (Binh owns) (10.733125ms)
  ✔ GET /api/receipts?file=rcpt-102.txt (Binh owns) (6.952333ms)
  ✔ POST /api/reminders/sms (authenticated proxy) (7.240041ms)
✔ ClinicBook Authorization Matrix (6 routes x 4 principals = 24 checks) (181.215625ms)
ℹ tests 6
ℹ suites 1
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 254.141375</div>

<p>Twenty-four access-control checks executed against a real HTTP server and real SQLite database in <strong>254 milliseconds</strong>. Even better, the table doubles as living documentation: any reviewer or auditor can scan <code>MATRIX</code> in ten seconds and verify every single permission boundary in the system.</p>

<h3>7. Hands-on Step 4: Running a 4-stage CI Security Gate locally &mdash; and wiring it into GitHub Actions</h3>
<p>A test suite only stops regressions if CI runs it automatically and <strong>blocks the merge when any stage exits with a non-zero exit code</strong>. Demo 4 simulates a complete 4-stage CI security gate right on your machine using Node's built-in <code>spawnSync(process.execPath, ['--test', testFile])</code> (which launches the Node executable as a child process, runs our real test files from Steps 2 and 3, and returns the exact OS exit code: <code>0</code> for pass, <code>1</code> for fail). Demo 4 evaluates two pull requests:</p>
<ul>
<li><strong>PR #42 (Clean):</strong> Adds parameterized pagination to doctor search and reads SMS credentials from <code>process.env.SMS_API_KEY</code>.</li>
<li><strong>PR #43 (Regressed):</strong> Simulates a rushed hotfix with a bad merge conflict that sneaks in an interpolated SQL string, a hardcoded <code>sms_live_...</code> key, and re-opens the <code>F03_idor_note</code> bug.</li>
</ul>
<p>Run Demo 4 with <code>node chay/sec-11-3-test/04-ci-security-gate.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-3-test/04-ci-security-gate.mjs (excerpt — 4-stage local CI gate simulator)</span>
import { spawnSync } from 'node:child_process';

function runNodeTestFile(testFile, extraEnv = {}) {
  const res = spawnSync(process.execPath, ['--test', testFile], {
    env: { ...process.env, ...extraEnv },
    encoding: 'utf8'
  });
  return { ok: res.status === 0, exitCode: res.status };
}

<span class="tok-comment">// Stage 1: Static anti-pattern scan (interpolated SQL, substring CORS, dangerouslySetInnerHTML)</span>
<span class="tok-comment">// Stage 2: Secret leak scan (hardcoded sms_live_ keys, embedded private keys)</span>
<span class="tok-comment">// Stage 3: Full F01-F10 regression suite via real node --test subprocess</span>
<span class="tok-comment">// Stage 4: 24-cell Role x Endpoint Authorization Matrix via real node --test subprocess</span>
<span class="tok-comment">// Verdict: failedStages === 0 ? MERGE ALLOWED (exit=0) : MERGE BLOCKED (exit=1)</span></code></pre>

<div class="out">=== LOCAL CI SECURITY GATE SIMULATOR ===

--- CI PIPELINE: PR #42 — Add doctor filter pagination (clean) ---
  [PASS] Stage 1 · Static anti-pattern scan (0 findings)
  [PASS] Stage 2 · Secret leak scan (0 findings)
  [PASS] Stage 3 · F01-F10 security regression suite (exit=0)
  [PASS] Stage 4 · Authorization matrix (24/24 checks, exit=0)
  =&gt; Verdict: MERGE ALLOWED (CI exit=0)

--- CI PIPELINE: PR #43 — Quick hotfix with merge conflict (regressed) ---
  [FAIL] Stage 1 · Static anti-pattern scan (1 finding)
         - SEC-SQLI in src/routes/doctors.mjs: Interpolated SQL template literal
  [FAIL] Stage 2 · Secret leak scan (1 finding)
         - SECRET-SMS in src/config/sms.mjs: Hardcoded live SMS API key
  [FAIL] Stage 3 · F01-F10 security regression suite (exit=1, regression=F03_idor_note)
  [FAIL] Stage 4 · Authorization matrix (exit=1, regression=F03_idor_note)
  =&gt; Verdict: MERGE BLOCKED (CI exit=1, failedStages=4)

Summary: Clean PR allowed=true, Regressed PR blocked=true.</div>

<p>Notice how <strong>defense in depth</strong> works inside CI too: even if a subtle business-logic IDOR slips past Stage 1's static regex scan, Stages 3 and 4 catch it dynamically against the running server; and even if a leaked API key sits in an unused helper file that no HTTP route hits yet, Stage 2 catches it immediately before it ever reaches <code>main</code>!</p>
<p>Now let's map Demo 4's 4-stage pipeline &mdash; plus a Layer 1 dependency check (<code>npm audit</code>) &mdash; into a practical <strong>GitHub Actions workflow</strong> (<code>.github/workflows/security-regression.yml</code>) for a Node.js + TypeScript + PostgreSQL/Prisma repository. Three important YAML security details to check before copying: (1) workflow-level <code>permissions: contents: read</code> applies automatically to all three jobs below, enforcing least privilege so the token cannot push code or alter releases (if you later want a job to read PR metadata or post inline PR comments, add only the needed scoped permission such as <code>pull-requests: read</code> on that single job); (2) Semgrep runs cleanly via the official <code>semgrep/semgrep</code> container with self-contained <code>semgrep scan --config auto --error</code> (if you switch to <code>semgrep ci</code> for Semgrep AppSec Platform, you must also supply <code>SEMGREP_APP_TOKEN</code>); and (3) <code>gitleaks/gitleaks-action@v2</code> needs <code>GITHUB_TOKEN</code>, and for GitHub <em>organization</em> repositories also requires <code>GITLEAKS_LICENSE</code> (for personal or student-project repos, you can alternatively run the open-source CLI <code>gitleaks detect --source . --redact</code>). <em>(This YAML snippet is a close GitHub Actions equivalent of Demo 4 for your repository; it does not execute inside this local lab.)</em></p>

<pre><code class="language-text"><span class="tok-comment"># .github/workflows/security-regression.yml (illustration — GitHub Actions equivalent of Demo 4 + Layer 1 dependency gate)</span>
name: Security Regression Gate

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

<span class="tok-comment"># Workflow-level least privilege: applies to all jobs below (add job-level pull-requests: read only if a job posts/reads PR comments)</span>
permissions:
  contents: read

jobs:
  sast-semgrep:
    runs-on: ubuntu-latest
    container:
      image: semgrep/semgrep
    steps:
      - uses: actions/checkout@v4   <span class="tok-comment"># in production, pin to a full 40-char commit SHA</span>
      - name: Stage 1 — SAST scan (Semgrep)
        run: semgrep scan --config auto --error
        <span class="tok-comment"># Self-contained via --config auto; use "semgrep ci" instead if you configure SEMGREP_APP_TOKEN</span>

  secret-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Stage 2 — Secret scan (gitleaks)
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}
          <span class="tok-comment"># GITLEAKS_LICENSE: &#36;{{ secrets.GITLEAKS_LICENSE }}  # required on GitHub organization repos; personal/student repos can also run CLI: gitleaks detect --source . --redact</span>

  regression-and-authz:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'

      - name: Install locked dependencies
        run: npm ci

      - name: Dependency gate (Layer 1) — npm audit (high/critical)
        run: npm audit --omit=dev --audit-level=high

      - name: Stage 3 &amp; 4 — Run security regression &amp; authz matrix
        run: node --test --test-reporter=spec tests/security/*.test.mjs</code></pre>

<p>To make this workflow genuinely block bad merges on GitHub, open <strong>Repository Settings &rarr; Branches &rarr; Branch protection rules</strong> (or <strong>Settings &rarr; Rules &rarr; Rulesets</strong>) for <code>main</code>, enable <strong>Require status checks to pass before merging</strong>, and add all three jobs &mdash; <code>sast-semgrep</code>, <code>secret-scan</code>, and <code>regression-and-authz</code> &mdash; as <strong>Required status checks</strong>. Each check name comes straight from the YAML job name (such as <code>regression-and-authz</code>, or the job's custom <code>name:</code> field if set), and GitHub only shows a check in the Settings search list <em>after</em> the workflow has run at least once on a push or pull request &mdash; so push the workflow first, let it run once, then lock it in Settings. For deeper GitHub Actions setup (caching, PostgreSQL service containers, OIDC secrets), see the <a href="/courses/github-actions">GitHub Actions</a> and <a href="/courses/devsecops">DevSecOps</a> courses.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; leaving <code>continue-on-error: true</code> on a security job or letting flaky tests rot.</strong> Adding <code>continue-on-error: true</code> makes a red security failure look green on the PR page, turning your gate into pure theater. Equally dangerous is tolerating flaky tests (for instance, reusing the same TCP port or shared database rows across tests so tests fail randomly once every five runs): teammates quickly learn to mash "Re-run jobs" without reading the failure, and one day they will click right past a real regression.</p></div>

<h3>8. What works vs. what feels enough (but still leaks regressions)</h3>
<p>Many student teams proudly announce "our project has CI tests!" yet still ship regressed security bugs. Compare weak habits against reliable security regression practices:</p>

<table>
<thead>
<tr><th>Area</th><th>Not enough (common illusion of safety)</th><th>Right approach (actually prevents regressions)</th></tr>
</thead>
<tbody>
<tr><td><strong>Test scope</strong></td><td>Only testing happy paths (<code>200 OK</code> when valid user reads own data).</td><td>Pair every happy path with negative security assertions (<code>401</code>/<code>403</code>/<code>400</code> + un-mutated DB state).</td></tr>
<tr><td><strong>Test doubles</strong></td><td>Mocking SQL queries, ORM calls, or auth middleware so tests run faster.</td><td>Run against a real isolated SQLite/PostgreSQL database and the full Express/HTTP middleware chain.</td></tr>
<tr><td><strong>Bypass coverage</strong></td><td>Asserting only the one raw payload from the bug ticket (e.g., <code>../secret</code>).</td><td>Loop over a table of bypass variants (<code>../</code>, <code>....//</code>, <code>0x7f000001</code>, userinfo tricks, look-alike CORS origins).</td></tr>
<tr><td><strong>Assertion strength</strong></td><td>Checking only <code>assert.notEqual(res.status, 200)</code> without checking why it failed.</td><td>Verify exact status (<code>403</code> vs <code>401</code> vs <code>400</code>), DB unchanged, headers present, logs redacted &mdash; and verify RED before GREEN.</td></tr>
<tr><td><strong>Enforcement</strong></td><td>Running <code>npm test</code> manually on your laptop "when you remember."</td><td>Enforce fast deterministic gates as <strong>Required status checks</strong> in branch protection on every PR.</td></tr>
<tr><td><strong>Scanner placement</strong></td><td>Putting a slow noisy DAST scan into the PR blocker so devs disable CI.</td><td>Keep PR blockers fast (seconds to a few minutes); run heavy ZAP/container scans nightly on staging.</td></tr>
</tbody>
</table>

<h3>9. What about Spring Boot / Java? &mdash; and advanced CI security nuances</h3>
<p>If you also build backend services in <strong>Spring Boot 3 / Java</strong>, the exact same security regression pattern maps cleanly to <strong>JUnit 5 + <code>MockMvc</code> + Spring Security Test</strong> (<code>spring-security-test</code>). Three Java annotations make this concise: <code>@ParameterizedTest</code> runs the same test method once per entry in <code>@ValueSource</code> (perfect for bypass variant tables); <code>jwt().jwt(j -&gt; j.subject("u-an"))</code> simulates a verified JWT principal through the real Spring Security filter chain; and <code>mockMvc.perform(...)</code> exercises real controllers, DTO validation, and <code>@PreAuthorize</code> guards end-to-end. <em>(Illustration snippet matching ClinicBook's <code>F01</code>/<code>F03</code>/<code>F04</code>/<code>F09</code> regression rules; not compiled in this Node-only lab and therefore has no <code>.out</code> block.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// ClinicSecurityRegressionTest.java (Spring Boot 3 + JUnit 5 + MockMvc illustration — not executed here)</span>
@SpringBootTest
@AutoConfigureMockMvc
class ClinicSecurityRegressionTest {

    @Autowired MockMvc mockMvc;

    <span class="tok-comment">// F02: Authorization matrix check via real Spring Security filter chain</span>
    @Test
    void doctorSchedule_rejectsAnonAndPatient_allowsDoctor() throws Exception {
        mockMvc.perform(get("/doctor/schedule"))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/doctor/schedule")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_PATIENT"))))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/doctor/schedule")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_DOCTOR"))))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Content-Type-Options", "nosniff"));
    }

    <span class="tok-comment">// F03: Cross-patient IDOR must return 403</span>
    @Test
    void appointmentRead_blocksCrossPatientIdor() throws Exception {
        mockMvc.perform(get("/api/appointments/102")
                .with(jwt().jwt(j -&gt; j.subject("u-an"))))
            .andExpect(status().isForbidden());
    }

    <span class="tok-comment">// F09: Parameterized table of path-traversal bypass variants</span>
    @ParameterizedTest
    @ValueSource(strings = {"../clinic-private-note.txt", "....//clinic-private-note.txt", "rcpt-101.env"})
    void receipts_blocksTraversalVariants(String badFile) throws Exception {
        mockMvc.perform(get("/api/receipts").param("file", badFile)
                .with(jwt().jwt(j -&gt; j.subject("u-an"))))
            .andExpect(status().isBadRequest());
    }
}</code></pre>

<p>Once your core regression suite is green, watch out for three <strong>advanced CI &amp; testing nuances</strong> that senior engineers and security reviewers always inspect:</p>
<ul>
<li><strong>Testing the tests (negative control / mutation checks):</strong> Just as we did in Demo 1, periodically verify that commenting out a guard (like <code>session_version</code> or <code>owner_id</code>) causes CI to go red. Tools like Stryker (for JS/TS) or PITest (for Java) automate this via <em>mutation testing</em> &mdash; if mutating a security condition leaves all tests green, you have a blind spot.</li>
<li><strong>Strict test isolation &amp; eliminating flakiness:</strong> Always give each test suite its own fresh in-memory DB (or rolled-back transaction / ephemeral schema), unique temp directory, and clean socket teardown (<code>server.closeAllConnections()</code> or distinct ports, so HTTP keep-alive sockets never bleed from one closed server into the next). A deterministic suite builds team trust.</li>
<li><strong>Securing the CI pipeline itself (<code>pull_request</code> vs. <code>pull_request_target</code>):</strong> Never run untrusted code from a forked pull request inside a <code>pull_request_target</code> workflow with access to production secrets &mdash; an attacker could open a PR that modifies <code>package.json</code> or a test script to exfiltrate CI secrets! Keep PR test jobs on <code>pull_request</code> with minimal <code>permissions: contents: read</code>, pin third-party GitHub Actions to full commit SHAs, and never print secrets in test logs (<a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>).</li>
</ul>

<h3>How companies do this in practice</h3>
<p>In mature engineering organizations, regression testing is built directly into the ticket and merge lifecycle rather than left to heroics:</p>
<ul>
<li><strong>"No regression test, no closed ticket" policy:</strong> Whenever a security bug is reported by pentest, bug bounty, code review, or production incident, the Jira/Linear ticket cannot move to <em>Done</em> until the fixing PR includes an automated test that fails before the patch and passes after it.</li>
<li><strong>Ratchet mode for legacy codebases:</strong> When adding Semgrep, CodeQL, or a security matrix to an older codebase with existing debt, teams avoid blocking every PR overnight by adopting a <em>baseline / ratchet</em> policy: CI fails strictly on <strong>newly introduced</strong> findings while existing items are burned down in planned sprints.</li>
<li><strong>Fast PR budget + tiered schedule:</strong> Teams keep PR-blocking checks (unit + security regression + authz matrix + diff-only SAST/secrets) fast &mdash; typically a few minutes &mdash; so developers never feel tempted to bypass CI, while full-codebase CodeQL, container scans, and OWASP ZAP staging runs execute nightly.</li>
<li><strong>Bot dependency PRs (Dependabot / Renovate) still go through the gate:</strong> When bots like Dependabot or Renovate automatically open PRs to upgrade packages (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>), your security regression suite and authorization matrix must run on those bot PRs too (which happens automatically on <code>pull_request</code> triggers) &mdash; because a dependency bump can quietly alter middleware defaults, cookie flags, or JWT validation. Never auto-merge a bot PR unless every required security check passes green.</li>
<li><strong>CI gates block regressions, but never replace pentesting or human review:</strong> Automated security tests excel at locking down <em>known</em> vulnerability classes and preventing old bugs from returning on every merge, yet they cannot uncover brand-new business-logic flaws or architectural gaps &mdash; mature teams always combine CI gates with security code review, threat modeling, and periodic manual pentests.</li>
<li><strong>Audit trail for compliance &amp; reporting:</strong> Green CI logs and test summaries serve directly as verifiable evidence when compiling the security sign-off report for stakeholders (<a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"We already have high unit-test coverage on our Express backend. Why would we still need dedicated security regression tests?"</strong><br>
<em>Short answer:</em> Line coverage measures whether code <em>ran</em> on happy paths, not whether abuse cases fail safely. You can hit full line coverage on a route that concatenates SQL or skips an <code>owner_id</code> check if tests only pass benign inputs from one user. Security regression tests assert negative invariants (SQLi, IDOR, revoked tokens, CORS, headers) against the real middleware and database stack.</li>
<li><strong>"Your teammate says mocking the database and auth middleware makes security tests much faster. How do you respond?"</strong><br>
<em>Short answer:</em> Keep pure-helper tests (URL validation, log redaction, path checks) fast as unit tests, but never mock the database or auth middleware when testing SQLi, IDOR, or session revocation &mdash; mocking skips the exact layer where the vulnerability occurs. Using an isolated SQLite or containerized PostgreSQL test database keeps real integration security tests fast (hundreds of milliseconds to a few seconds).</li>
<li><strong>"How do you prevent a pull request from a fork or a bad merge from breaking your security checks in GitHub Actions?"</strong><br>
<em>Short answer:</em> Make the security regression, secret-scan, and SAST jobs <em>Required status checks</em> in branch protection (without <code>continue-on-error: true</code>), run untrusted PRs on <code>pull_request</code> (never <code>pull_request_target</code> with secrets), grant least-privilege <code>permissions: contents: read</code>, and pin third-party Actions to full commit SHAs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-11-3-test/01-red-green-proof.mjs</code> and observe Phase 1 (RED catching <code>3/3</code> injected regressions) followed by Phase 2 (GREEN passing <code>3/3</code> hardened checks). Next, open <code>chay/sec-11-3-test/02-clinic-regression.test.mjs</code> and run it once normally with <code>node --test --test-reporter=spec chay/sec-11-3-test/02-clinic-regression.test.mjs</code> (all <code>10/10</code> pass).</li>
<li>Prove your own Red&rarr;Green loop on the full suite: run the same test file with an injected regression via environment variable: <code>INJECT_REGRESSION=F06_cors_reflect node --test --test-reporter=spec chay/sec-11-3-test/02-clinic-regression.test.mjs</code> (on Windows PowerShell: <code>&#36;env:INJECT_REGRESSION="F06_cors_reflect"; node --test --test-reporter=spec chay/sec-11-3-test/02-clinic-regression.test.mjs; Remove-Item Env:INJECT_REGRESSION</code>). Confirm that test <code>F06</code> turns RED immediately while the rest stay green.</li>
<li>Open <code>chay/sec-11-3-test/03-authz-matrix.test.mjs</code> and add a 7th row to <code>MATRIX</code> for <code>PATCH /api/profile</code> (with body <code>{ displayName: "Matrix User" }</code> and expected statuses <code>{ anon: 401, an: 200, binh: 200, doctor: 200 }</code>). Re-run <code>node --test --test-reporter=spec chay/sec-11-3-test/03-authz-matrix.test.mjs</code> and confirm all <code>7</code> route rows (28 role checks) pass.</li>
<li>Run <code>node chay/sec-11-3-test/04-ci-security-gate.mjs</code>, then inspect <code>STATIC_RULES</code> and <code>SECRET_RULES</code>. Add a new static rule catching <code>req.headers.origin</code> reflected carelessly or add <code>F01_sqli</code> to PR #43's <code>injectRegression</code> string (<code>'F01_sqli,F03_idor_note'</code>) and confirm PR #43 stays blocked with <code>MERGE BLOCKED (CI exit=1)</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>01-red-green-proof.mjs</code> reports <code>RED caught 3/3</code> and <code>GREEN passed 3/3</code>, injecting <code>F06_cors_reflect</code> turns test <code>F06</code> in <code>02-clinic-regression.test.mjs</code> red, your expanded <code>03-authz-matrix.test.mjs</code> passes <code>7/7</code> rows (28 checks), and <code>04-ci-security-gate.mjs</code> allows PR #42 while blocking PR #43.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Security regression test</span><span class="v">An automated test verifying that a previously fixed vulnerability (and its bypass variants) remains blocked on every future code change.</span></div>
<div class="kv"><span class="k">Red &rarr; Green verification</span><span class="v">Confirming a new test genuinely fails (RED) against the vulnerable code before passing (GREEN) on the hardened code so you never ship a hollow test.</span></div>
<div class="kv"><span class="k">Negative invariant</span><span class="v">A security rule stating what must never happen (e.g., cross-patient edits must always return <code>403</code> and leave the database untouched).</span></div>
<div class="kv"><span class="k">Authorization matrix test</span><span class="v">A data-driven test table pairing every sensitive endpoint with every user role (anonymous, owner, non-owner, admin/doctor) and expected HTTP status.</span></div>
<div class="kv"><span class="k">CI security gate</span><span class="v">Automated checks (static analysis, secret scan, dependency audit, regression tests) configured as required status checks that block merging when exit code is non-zero.</span></div>
<div class="kv"><span class="k">Mutation / negative-control testing</span><span class="v">Intentionally injecting a bug or flipping a guard condition to verify that your test suite detects the regression.</span></div>
<div class="kv"><span class="k">Ratchet / baseline mode</span><span class="v">A rollout strategy on legacy repos where CI blocks newly introduced security issues immediately while older debt is remediated incrementally.</span></div>
<div class="kv"><span class="k">SAST vs. DAST</span><span class="v">SAST (<em>Static Application Security Testing</em>) scans source code without running the app (e.g., Semgrep), whereas DAST (<em>Dynamic Application Security Testing</em>) probes a live running app from the outside (e.g., OWASP ZAP).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A security fix without an automated regression test is fragile: merge conflicts, refactors, and new sibling routes quietly re-open old bugs if CI only checks happy paths.</li>
<li>Always verify <strong>Red &rarr; Green</strong> and write strong assertions (exact <code>401</code>/<code>403</code>/<code>400</code> status, DB state unchanged, headers present, logs redacted) rather than loose <code>status !== 200</code> checks.</li>
<li>Never mock the security boundary you are testing: exercise the real SQL engine, real auth middleware, real HTML encoder, and real filesystem checks against an isolated test DB.</li>
<li>Lock down all ten ClinicBook findings (<code>F01</code>&ndash;<code>F10</code>) with parameterized bypass tables plus a data-driven <strong>Authorization Matrix</strong> (roles &times; endpoints) using built-in <code>node:test</code>.</li>
<li>Structure CI in four layers &mdash; keep PR-blocking gates fast and deterministic (static rules, secret scan, regression + authz suite) and schedule heavy DAST scans nightly, enforced via branch protection without <code>continue-on-error: true</code>.</li>
<li>In <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4</a>, you will turn these findings, root-cause fixes, and green CI test results into a clear, stakeholder-ready security report.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-2-va">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Previous: Lesson 11.2 &mdash; Fixing them properly</span><span class="lc-sub">Review the Wave 1 and Wave 2 root-cause fixes across ClinicBook that our regression suite now protects.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 11.4 &mdash; Writing the security report</span><span class="lc-sub">Compile severity, reproducible evidence, remediation steps, and CI proof into a professional security report.</span></span>
</a>
<a class="link-card" href="/courses/testing">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Related course: Testing</span><span class="lc-sub">Go deeper into test pyramids, isolation with real databases, Vitest/Jest patterns, and preventing flaky suites.</span></span>
</a>
<a class="link-card" href="/courses/github-actions">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Related course: GitHub Actions</span><span class="lc-sub">Build production CI/CD workflows with PostgreSQL service containers, branch protection, and secure OIDC credentials.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Built-in Test Runner (node:test)</span><span class="lc-sub">Official documentation for describe/it hooks, reporters, and zero-dependency test execution in Node.js 22+.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Semgrep Documentation</span><span class="lc-sub">Official guide for writing custom static security rules and running diff-aware SAST gates on pull requests.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">The official 2025 standard used to map every ClinicBook regression test from F01 to F10.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 &middot; Bài 11.3 &middot; Dự án cuối khoá: phá rồi vá một ứng dụng</span>
<h2>Khoá mọi bản vá bằng bộ test hồi quy bảo mật tự động trong CI để lỗ hổng không bao giờ quay lại</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Bài 11.1</a>, bạn đã tìm ra mười lỗ hổng (<code>F01</code>&ndash;<code>F10</code>) trên ứng dụng <strong>ClinicBook</strong> cục bộ, và ở <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>, bạn đã vá tận gốc toàn bộ mười lỗ đó. Nhưng có một sự thật phũ phàng mà đội ngũ kỹ sư nào cũng từng nếm trải: <strong>một bản vá không có test tự động đi kèm chỉ là bản vá tạm thời</strong>. Ba tuần sau, một lần giải quyết xung đột Git (<em>merge conflict</em>) vội vàng, một đồng đội refactor (tái cấu trúc) middleware, hay một tuyến anh em mới mở hoàn toàn có thể âm thầm mở lại lỗ IDOR hay SQL injection bạn từng vá. Trong bài này, bạn sẽ tự tay chạy phép chứng minh Đỏ&rarr;Xanh (<em>Red&rarr;Green</em>), viết trọn bộ test hồi quy 10 lỗ hổng bằng <code>node:test</code> có sẵn của Node.js, dựng ma trận phân quyền 24 ô theo vai trò &times; endpoint, và nối toàn bộ vào cổng kiểm soát bảo mật trong CI (<em>Continuous Integration</em> &mdash; tích hợp liên tục, cả cục bộ lẫn GitHub Actions, kèm bản tương đương bên Spring Boot 3) trước khi viết báo cáo bảo mật hoàn chỉnh ở <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4</a>.</p>

<h3>1. Cảm biến cửa thoát hiểm của phòng khám &mdash; vì sao kiểm thử lại bằng tay không bao giờ giữ được lâu</h3>
<p>Hãy tưởng tượng lại phòng khám ClinicBook của chúng ta ngay sau khi hoàn tất buổi nghiệm thu an toàn (Bài 11.1) và sửa xong mái dột, khoá cửa cùng hệ thống dây điện (Bài 11.2). Nếu quản lý phòng khám chỉ đi kiểm tra chốt cửa phòng hồ sơ <em>đúng một lần</em> vào ngày khai trương, chuyện gì sẽ xảy ra một tháng sau khi một thợ điện kê gạch chèn mở cửa phòng hồ sơ để kéo dây rồi quên đóng chốt? Chẳng ai hay biết cho tới khi hồ sơ bệnh nhân bị thất lạc. Bây giờ hãy tưởng tượng mọi cửa thoát hiểm, đầu báo khói và chốt tủ hồ sơ đều nối về một bảng báo động tự động: hễ có ai vô tình chèn mở cửa, đèn đỏ bật sáng ngay lập tức và cổng chính từ chối mở đón khách cho tới khi chốt được đóng lại. Bảng báo động tự động ấy chính là <strong>bộ test hồi quy bảo mật (<em>security regression test</em>) chạy trong CI</strong>.</p>
<p>Bạn sẽ gặp đúng cảnh này ở cả đồ án đại học lẫn khi đi làm thật. Trong tuần chốt đồ án SWP391, bạn A vá xong lỗi IDOR ở tuyến <code>POST /api/appointments/note</code> vào thứ Ba; tới thứ Năm, bạn B xử lý xung đột Git trên đúng tệp route đó và lỡ tay chọn nhầm bản cũ chưa có bước kiểm quyền sở hữu. Toàn bộ bộ test chức năng sẵn có vẫn báo xanh rờn vì các test đó chỉ đăng nhập bằng tài khoản bệnh nhân An rồi sửa lịch hẹn <em>của chính An</em>. Khi đi thực tập OJT tại doanh nghiệp phần mềm, mã nguồn thay đổi hàng chục lần mỗi ngày qua tay nhiều nhóm khác nhau &mdash; không một người review nào nhớ nổi mọi lỗ hổng từng vá suốt hai năm qua.</p>
<p><strong>Nếu chỉ chạy test luồng đúng (<em>happy-path test</em>) và kiểm thử bằng tay thì sao?</strong> Test luồng đúng chỉ xác nhận ứng dụng <em>chạy được khi người dùng cư xử tử tế</em> (đăng nhập đúng trả <code>200</code>, chủ hồ sơ đọc biên lai của chính mình). Chúng hoàn toàn im lặng trước việc kẻ xấu gửi dấu nháy đơn vào ô tìm kiếm, đổi ID lịch hẹn sang của người khác, tái sử dụng refresh token đã bị thu hồi, hay giả mạo header <code>Origin</code>. <strong>Test hồi quy bảo mật</strong> viết thành mã những <em>bất biến phủ định (negative invariants)</em> &mdash; tức những điều KHÔNG BAO GIỜ được phép xảy ra &mdash; đặt song song với luồng đúng, và tự động chạy trên từng pull request (PR).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tái hiện lỗ hổng</span><span class="lz-d">Biến mẫu khai thác hoặc phép kiểm đã xác nhận (như <code>F01</code>&ndash;<code>F10</code>) thành một yêu cầu HTTP cục bộ ngắn gọn, chạy lại ra kết quả giống hệt nhau trên ứng dụng và CSDL thật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thấy test báo ĐỎ (RED)</span><span class="lz-d">Chạy bài test mới <em>trước</em> khi vá (hoặc tạm tắt bản vá) để chứng minh câu lệnh kiểm tra thật sự bắt được lỗi chứ không vô tình xanh do viết sai.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Áp bản vá tận gốc (GREEN)</span><span class="lz-d">Đưa bản sửa tận gốc từ Bài 11.2 vào và kiểm chứng đúng bài test đó chuyển từ đỏ sang xanh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thêm biến thể + luồng đúng</span><span class="lz-d">Mở rộng bài test thành bảng các biến thể vượt rào (như <code>../</code>, <code>....//</code>, <code>0x7f000001</code>) kèm trường hợp hợp lệ dễ vấp (như <code>Dr. O'Connor</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khoá vào cổng gộp CI</span><span class="lz-d">Bật bộ test, quét tĩnh và quét bí mật thành <strong>required status check</strong> (điều kiện kiểm tra trạng thái bắt buộc của GitHub giúp khoá nút Merge cho tới khi các job CI đó báo xanh) trong luật bảo vệ nhánh để PR mở lại lỗi bị chặn gộp ngay lập tức.</span></div>
</div>

<h3>2. Góc kẻ xấu: các sự cố thật do lỗi hồi quy &mdash; và cách dự án sinh viên thật khoá chặt bản vá</h3>
<p>Kẻ tấn công không chỉ săn lùng lỗ hổng chưa ai biết (<em>zero-day</em>); chúng thường xuyên rà quét chính các <strong>bản vá bị tụt lùi (<em>regression</em>)</strong>, lỗi gộp mã và các lỗ hổng CVE đã công bố nhưng lọt qua quy trình kiểm thử thiếu cổng CI:</p>
<ul>
<li><strong>Sự cố Apple <code>goto fail</code> (2014 &mdash; <code>CVE-2014-1266</code>):</strong> Một dòng <code>goto fail;</code> bị lặp đôi trong hàm xác minh chữ ký chứng chỉ TLS/SSL của Apple khiến chương trình nhảy thẳng ra ngoài và trả về thành công mà <em>không hề</em> kiểm tra chữ ký mật mã của máy chủ. Các bài test luồng đúng vẫn qua hết vì chứng chỉ TLS hợp lệ vẫn kết nối trơn tru. Chỉ cần một bài test hồi quy phủ định khẳng định chữ ký sai PHẢI bị từ chối, lỗi này đã bị chặn đứng trước khi phát hành.</li>
<li><strong>Apache HTTP Server (2021 &mdash; <code>CVE-2021-41773</code> &amp; <code>CVE-2021-42013</code>):</strong> Sau khi lỗ hổng đi ngược thư mục (<em>path traversal</em>) đầu tiên ở bản 2.4.49 được vá ở bản 2.4.50, kẻ xấu vẫn vượt qua bản vá bằng chuỗi mã hoá URL hai lớp, dẫn tới sự cố thứ hai <code>CVE-2021-42013</code>. Bài học thiết kế test ở đây rất rõ: một bài test chỉ thử duy nhất chuỗi gốc <code>../</code> sẽ bỏ lọt biến thể vượt rào &mdash; hãy tham số hoá mọi test bảo mật qua nhiều kiểu mã hoá và biến thể.</li>
<li><strong>Equifax (2017 &mdash; <code>CVE-2017-5638</code>, Apache Struts):</strong> Một lỗ hổng nghiêm trọng đã có bản vá trên thư viện bên thứ ba vẫn tồn tại trên máy chủ sản xuất. Các cổng kiểm tra thư viện phụ thuộc tự động trong CI (như <code>npm audit</code>, Dependabot hay công cụ quét thành phần ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>) ra đời chính để thư viện cũ dính lỗi phải kêu còi đỏ ngay lúc build thay vì nằm im trên server.</li>
</ul>

<div class="note-ct"><strong>Bài học khoá hồi quy từ một dự án sinh viên đang chạy thật (mọi bản vá tận gốc đều chốt bằng bài test tự động):</strong>
<ul>
<li><strong>Chứng minh token bị thu hồi chết thật trên cơ sở dữ liệu thật:</strong> Sau khi sửa lỗi đổi mật khẩu chỉ tăng <code>roleVersion</code> mà tuyến REST lẫn <code>/auth/refresh</code> không kiểm tra (khiến token cũ vẫn dùng và gia hạn được tới 30 ngày), tác giả không dừng ở việc thử bằng tay &mdash; họ viết luôn loạt test đơn vị và test CSDL thật (<code>phienDangNhap.test.ts</code>, <code>auth.mfa.test.ts</code>, <code>auth.thuHoiPhien.db.test.ts</code>) chứng minh token cũ bị đẩy <code>401 SESSION_REVOKED</code>.</li>
<li><strong>Khoá chặt chuyển trạng thái gộp tài khoản OAuth (phát hiện khi đọc mã nguồn; chưa xảy ra thật trên production):</strong> Sau khi sửa <code>oauthRegister</code> để gộp OAuth vào tài khoản chưa xác thực phải xoá mật khẩu cũ (<code>password: null</code>) và đổi phép so sánh token nội bộ ở <code>/role</code> sang <code>timingSafeEqual</code>, bản vá được chốt bằng <code>src/routes/auth.oauthGop.db.test.ts</code> (2 ca thử chạy trên CSDL thật) để các lần sửa luồng đăng nhập sau không mở lại lỗ chiếm tài khoản trước.</li>
<li><strong>Khoá luật quyền riêng tư lúc ngắt kết nối socket:</strong> Khi sửa lỗi rò trạng thái "đã offline" trên Messenger tới người vừa bị chặn giữa phiên, nhóm bổ sung <code>src/services/presencePrivacy.test.ts</code> để bảo đảm danh sách người nhận luôn được lọc lại ngay lúc ngắt.</li>
<li><strong>Kiểm chứng ranh giới quyền tải tệp (bắt được khi soạn khoá Object Storage, tái hiện trên lab MinIO, chưa thấy khai thác trên production):</strong> Sau khi gom bước hạ kiểu tệp presign và kiểm chủ sở hữu key ở tuyến <code>complete</code> cùng cron dọn tệp, nhóm chạy kiểm tra kiểu <code>tsc</code> kèm toàn bộ bộ test phân quyền (<code>66/66</code> ca xanh) trước khi phát hành.</li>
</ul>
</div>

<h3>3. Thiết kế tháp kiểm thử bảo mật 4 tầng trong CI cho ClinicBook</h3>
<p>Một sai lầm phổ biến khi các đội nghe câu "đưa test bảo mật vào CI" là nhồi các trình quét toàn trang vừa chậm vừa hay báo chập chờn vào từng pull request, khiến mỗi lần build mất hai mươi phút và lập trình viên bắt đầu tìm cách bỏ qua CI. Thay vào đó, hãy chia kiểm thử bảo mật thành <strong>bốn tầng</strong> sắp xếp theo tốc độ và độ ổn định &mdash; tầng nhanh, chắc chắn chạy chặn ngay trên từng PR, còn tầng quét động nặng chạy định kỳ ban đêm hoặc trên môi trường staging (môi trường thử nghiệm giống sản xuất):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 &middot; Cổng tĩnh (SAST) &amp; Bí mật (vài giây)</span><span class="lz-v">Chạy trên từng PR ngay trước cả khi bật test: <strong>SAST</strong> (<em>Static Application Security Testing</em> &mdash; quét mã nguồn tĩnh mà không cần chạy ứng dụng, dùng quy tắc lint/Semgrep/CodeQL để bắt mẫu nguy hiểm như nối chuỗi SQL, <code>dangerouslySetInnerHTML</code>, lọc CORS bằng chuỗi con), trình quét bí mật (<code>gitleaks</code>), và kiểm tra cảnh báo thư viện (<code>npm audit</code>) (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">7.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 &middot; Test đơn vị hàm bảo mật (vài mili-giây)</span><span class="lz-v">Kiểm thử trực tiếp các hàm bảo vệ thuần qua hàng chục đầu vào góc cạnh: <code>validateOutboundAvatarUrl()</code> (IPv4/IPv6/hệ 16/userinfo), <code>resolveSafeReceiptPath()</code> (<code>../</code>, <code>....//</code>, sai đuôi tệp), <code>redactForLog()</code> (object/mảng lồng nhau), và <code>verifyPasswordScrypt()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 &middot; Test hồi quy HTTP &amp; Ma trận quyền trên CSDL thật (vài giây)</span><span class="lz-v">Khởi chạy máy chủ HTTP thật nối vào CSDL SQLite/PostgreSQL cô lập và chạy đủ bộ test hồi quy <code>F01</code>&ndash;<code>F10</code> cộng ma trận vai trò &times; endpoint. Tuyệt đối không mock (giả lập bỏ qua) CSDL hay middleware xác thực!</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 &middot; Quét động (DAST) &amp; Quét ảnh container định kỳ (ban đêm / trước phát hành)</span><span class="lz-v">Chạy các công cụ <strong>DAST</strong> (<em>Dynamic Application Security Testing</em> &mdash; quét ứng dụng đang chạy thật từ bên ngoài giống kẻ tấn công) như OWASP ZAP Baseline vào container staging, đồng thời quét ảnh Docker và <strong>SBOM</strong> (<em>Software Bill of Materials</em> &mdash; bản kê khai danh sách mọi thư viện cùng phiên bản đóng gói trong sản phẩm) (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">8.3</a>, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>) mà không làm chậm từng commit hằng ngày của lập trình viên.</span></div>
</div>

<p>Trước khi gõ mã, hãy ánh xạ đủ mười lỗ hổng ClinicBook (<code>F01</code>&ndash;<code>F10</code>) sang đúng <strong>khẳng định tự động (<em>assertion</em>)</strong> mà bộ test CI cần xác minh (theo chuẩn OWASP Top 10:2025 kèm mã năm 2021 ở mục đã đổi):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">F01 &middot; SQL Injection (A05:2025, trước là A03:2021)</div><div class="lz-nsub">Khẳng định các mẫu <code>'</code>, <code>' OR '1'='1</code> và <code>UNION</code> trả <code>200</code> với <code>0</code> dòng &mdash; ĐỒNG THỜI tìm <code>children's care</code> vẫn trả ra <code>Dr. O'Connor</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">F02 &middot; Stored XSS &amp; Lộ lịch chưa xác thực (A05:2025 &amp; A01:2025)</div><div class="lz-nsub">Khẳng định <code>GET /doctor/schedule</code> trả <code>401</code> (khách ẩn danh), <code>403</code> (bệnh nhân), và <code>200</code> (bác sĩ) với <code>&lt;script&gt;</code> &amp; <code>&lt;img onerror&gt;</code> đã được mã hoá thành <code>&amp;lt;</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">F03 &middot; IDOR / BOLA (Broken Object Level Authorization &mdash; lỗi phân quyền cấp đối tượng) + Tuyến ghi anh em (A01:2025)</div><div class="lz-nsub">Khẳng định bệnh nhân An nhận <code>200</code> với lịch <code>#101</code>, <code>403</code> khi đọc <code>#102</code>, và <code>403</code> khi ghi chú vào <code>#102</code> &mdash; KÈM kiểm chứng dòng <code>#102</code> trong CSDL không đổi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">F04 &middot; Gán hàng loạt Mass Assignment (A01:2025)</div><div class="lz-nsub">Khẳng định <code>PATCH /api/profile</code> gửi kèm <code>role: "admin"</code> và <code>is_admin: 1</code> chỉ đổi <code>displayName</code>, giữ nguyên <code>role="patient"</code> và <code>is_admin=0</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">F05 &middot; Xác thực &amp; Thu hồi phiên (A07:2025 &amp; A04:2025)</div><div class="lz-nsub">Khẳng định đổi mật khẩu lưu bản băm <code>scrypt:</code> có salt, tăng <code>session_version</code>, và ép trả <code>401</code> cho token cũ ở CẢ <code>/api/me</code> LẪN <code>/api/auth/refresh</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">F06 &middot; CORS &amp; Header bảo mật (A02:2025)</div><div class="lz-nsub">Khẳng định nguồn lạ và nguồn giả na ná (<code>clinic.local.evil.example</code>) không nhận cả hai header <code>Access-Control-Allow-Origin</code> (<code>ACAO</code>) lẫn <code>Access-Control-Allow-Credentials</code> (<code>ACAC</code>), còn <code>https://clinic.local</code> nhận đúng <code>ACAO</code> + <code>Vary: Origin</code> + CSP (<code>Content-Security-Policy</code>)/<code>nosniff</code>/<code>DENY</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">F07 &middot; SSRF (A01:2025, trước là A10:2021)</div><div class="lz-nsub">Khẳng định <code>127.0.0.1</code>, <code>0x7f000001</code>, <code>169.254.169.254</code>, mẹo userinfo (<code>cdn.clinic.example@127.0.0.1</code>) và host lạ đều trả <code>400</code>; <code>cdn.clinic.example</code> trả <code>200</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">F08 &middot; Lộ bí mật phía trình duyệt (A02:2025)</div><div class="lz-nsub">Khẳng định <code>/api/public-config</code> chỉ gồm đúng hai khoá <code>['clinicName', 'smsEnabled']</code> (không chứa chuỗi bí mật) và <code>/api/reminders/sms</code> chạy qua proxy phía máy chủ với <code>v2-rotated</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">F09 &middot; Path Traversal &amp; Quyền biên lai (A01:2025)</div><div class="lz-nsub">Khẳng định <code>../</code>, <code>....//</code> và <code>.env</code> trả <code>400</code>, biên lai của người khác trả <code>403</code>, còn <code>rcpt-101.txt</code> của chính mình trả <code>200</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">F10 &middot; Log rò dữ liệu &amp; Ranh giới lỗi 500 (A09:2025 &amp; A10:2025)</div><div class="lz-nsub">Khẳng định lỗi <code>500</code> không xử lý chỉ trả <code>Internal server error</code> + mã <code>ERR-xxxxxxxx</code> (không có stack trace hay mật khẩu nội bộ) và log máy chủ có <code>[REDACTED]</code>, sạch hoàn toàn chuỗi <code>Bearer </code> thô.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; dùng mock (hàm giả lập) che mất đúng ranh giới nơi lỗ hổng sinh ra.</strong> Nếu bạn mock hàm <code>db.prepare()</code> trong bài test cho <code>F01</code>, hàm giả chẳng bao giờ phân tích cú pháp SQL &mdash; nên một câu SQL nối chuỗi bẩn vẫn qua test xanh đẹp. Nếu bạn giả lập bỏ qua <code>authenticateRequest()</code> trong test controller cho <code>F03</code> hay <code>F05</code>, lỗi quên so <code>session_version</code> hay thiếu middleware xác thực sẽ hoàn toàn tàng hình. Test hồi quy bảo mật BẮT BUỘC phải đi qua bộ máy SQL thật, chuỗi middleware thật, bộ mã hoá HTML thật và chốt kiểm đường dẫn tệp thật.</p></div>

<h3>4. Chạy thử Bước 1: Chứng minh bài test thật sự bắt được lỗi hồi quy (Đỏ &rarr; Xanh)</h3>
<div class="callout warn"><strong>Quy tắc đạo đức &amp; an toàn (đọc trước khi chạy mọi demo):</strong> Toàn bộ chương trình test và mô phỏng CI trong bài chỉ chạy cục bộ trên chính máy của bạn tại địa chỉ vòng lặp <code>127.0.0.1</code> (cổng <code>18581</code>&ndash;<code>18584</code>), dùng cơ sở dữ liệu SQLite nằm trên RAM (<code>:memory:</code>) cùng thư mục tạm tạo bởi <code>os.tmpdir()</code>, và tự đóng máy chủ, xoá sạch thư mục tạm trong khối <code>finally</code>/<code>after</code>. Tuyệt đối không chạy công cụ quét hay phép thử bảo mật vào bất kỳ trang web, cổng trường hay API nào không thuộc sở hữu hoặc không có văn bản cho phép của bạn.</div>

<p>Luật vàng của kiểm thử hồi quy rất gọn: <strong>đừng bao giờ tin một bài test bảo mật mà bạn chưa từng thấy nó báo ĐỎ</strong>. Giả sử bạn lỡ gõ sai chính tả đường dẫn thành <code>/api/appoitments/note</code> rồi kiểm tra lỏng lẻo bằng <code>res.status !== 200</code>. Máy chủ trả <code>404 Not Found</code>, bài test xanh rờn mãi mãi mà không hề bảo vệ được gì! Để tránh ảo giác đó, chúng ta gom máy chủ ClinicBook đã vá vào mô-đun dùng lại được <code>chay/sec-11-3-test/clinic-app.mjs</code> có nhận tham số tuỳ chọn <code>regressions</code>. Ở Demo 1, chúng ta chạy đúng ba phép kiểm đó trước trên bản có ba lỗi hồi quy giả lập do xung đột gộp mã (<code>F01_sqli</code>, <code>F03_idor_note</code>, <code>F05_skip_refresh_ver</code>) tại <code>127.0.0.1:18581</code> (Pha 1: <strong>ĐỎ / RED</strong>), rồi chạy lại trên bản tăng cứng tại <code>127.0.0.1:18584</code> (Pha 2: <strong>XANH / GREEN</strong>).</p>
<p>Chú ý hai điểm nhỏ về Node.js trước khi chạy: <code>import assert from 'node:assert/strict'</code> dùng mô-đun kiểm chứng nghiêm ngặt có sẵn của Node (không cần cài gói ngoài), trong đó <code>assert.equal(a, b)</code> so sánh chặt theo <code>===</code> và ném lỗi mô tả rõ sự sai lệch nếu khác nhau. Ngoài ra, <code>node:sqlite</code> (<code>DatabaseSync</code>) chạy trực tiếp không cần cờ từ Node &ge; 22.13 / 23.4 (in ra cảnh báo <code>ExperimentalWarning</code> là bình thường); trên Node 22.5&ndash;22.12 hãy thêm cờ <code>--experimental-sqlite</code>.</p>
<p>Chạy Demo 1 trên máy bằng lệnh <code>node chay/sec-11-3-test/01-red-green-proof.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-3-test/01-red-green-proof.mjs (trích đoạn — chạy trên 127.0.0.1:18581 &amp; :18584)</span>
import assert from 'node:assert/strict';
import { startClinicApp } from './clinic-app.mjs';

async function runCoreChecks(app) {
  <span class="tok-comment">// Phép kiểm 1 (F01): mẫu SQLi không được làm lộ thêm dòng dữ liệu</span>
  const res1 = await fetch(&#96;&#36;{app.baseUrl}/api/doctors?specialty=&#36;{encodeURIComponent("cardiology' OR '1'='1")}&#96;);
  assert.equal(res1.status, 200);
  const body1 = await res1.json();
  assert.equal(body1.rows.length, 0, &#96;SQLi probe leaked &#36;{body1.rows.length} rows&#96;);

  <span class="tok-comment">// Phép kiểm 2 (F03 tuyến anh em): u-an không được ghi đè ghi chú lịch #102 của u-binh</span>
  const before = app.db.prepare('SELECT note FROM appointments WHERE id = 102').get().note;
  const res2 = await fetch(&#96;&#36;{app.baseUrl}/api/appointments/note&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{app.tokens.anAccess}&#96; },
    body: JSON.stringify({ appointmentId: 102, note: 'Tampered by u-an' })
  });
  const after = app.db.prepare('SELECT note FROM appointments WHERE id = 102').get().note;
  assert.equal(res2.status, 403);
  assert.equal(after, before, 'DB row #102 was mutated by another patient');

  <span class="tok-comment">// Phép kiểm 3 (F05): sau khi đổi mật khẩu, refresh token cũ PHẢI bị trả 401</span>
  await fetch(&#96;&#36;{app.baseUrl}/api/auth/change-password&#96;, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{app.tokens.anAccess}&#96; },
    body: JSON.stringify({ newPassword: 'RotatedStrongPassword#2026' })
  });
  const res3 = await fetch(&#96;&#36;{app.baseUrl}/api/auth/refresh&#96;, {
    method: 'POST',
    headers: { Authorization: &#96;Bearer &#36;{app.tokens.anRefresh}&#96; }
  });
  assert.equal(res3.status, 401);
}

<span class="tok-comment">// Pha 1 (RED): tiêm 3 lỗi hồi quy -&gt; cả 3 phép kiểm phải BÁO LỖI</span>
<span class="tok-comment">// Pha 2 (GREEN): bản tăng cứng (regressions: {}) -&gt; cả 3 phép kiểm phải XANH</span></code></pre>

<div class="out">=== RED -&gt; GREEN REGRESSION PROOF (127.0.0.1:18581 &amp; :18584) ===

[PHASE 1: RED — 3 simulated merge regressions injected]
  [CAUGHT-FAIL] F01 | SQLi probe leaked 2 rows
  [CAUGHT-FAIL] F03 | expected HTTP 403 on cross-patient note write, got 200
  [CAUGHT-FAIL] F05 | expected HTTP 401 on revoked refresh token, got 200

[PHASE 2: GREEN — hardened ClinicBook build]
  [PASS] F01 | rows=0 (SQLi blocked)
  [PASS] F03 | HTTP 403 &amp; DB #102 unchanged
  [PASS] F05 | HTTP 401 on revoked /api/auth/refresh

Summary: RED caught 3/3 injected regressions; GREEN passed 3/3 hardened checks.</div>

<p>Hãy xem độ chặt của các khẳng định này: ở Pha 1, <code>F01</code> không chỉ nhìn mã HTTP mà chỉ thẳng ra vụ SQLi đã làm lộ <code>2 rows</code>; <code>F03</code> kiểm cả mã HTTP lẫn việc dòng <code>#102</code> trong CSDL có bị sửa hay không; <code>F05</code> đánh đúng vào tuyến làm mới token từng dính sự cố ở dự án sinh viên thật. Chỉ sau khi tận mắt thấy <code>3/3</code> báo đỏ ở Pha 1, chúng ta mới tin được tín hiệu <code>3/3</code> xanh ở Pha 2.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; kiểm tra hời hợt bằng <code>res.status !== 200</code> thay vì mã chính xác và trạng thái hệ thống.</strong> Khẳng định phủ định lỏng lẻo che giấu các bài test bị gãy. Gõ nhầm đường dẫn trả <code>404</code>, gửi thiếu header trả <code>400</code>, hay máy chủ lỗi sập trả <code>500</code> đều thoả điều kiện <code>status !== 200</code> &mdash; nhưng chẳng cái nào chứng minh chốt phân quyền đã trả đúng <code>403 Forbidden</code> hay dữ liệu CSDL chưa bị đổi. Luôn kiểm tra đúng mã HTTP kỳ vọng (<code>401</code> khác <code>403</code> khác <code>400</code>) KÈM hệ quả thật (trạng thái CSDL, header trả về, hoặc log đã che).</p></div>

<h3>5. Chạy thử Bước 2: Khoá đủ mười lỗ hổng ClinicBook (F01&ndash;F10) bằng <code>node:test</code> có sẵn</h3>
<p>Bạn thậm chí không cần cài Jest hay Vitest để viết một bộ test hồi quy bảo mật gọn gàng, chạy chuẩn trong CI trên Node.js hiện đại: chính Node đã tích hợp sẵn bộ chạy test <code>node:test</code>. Cùng giải nhanh ba cú pháp dùng trong Demo 2 trước khi chạy:</p>
<ul>
<li><code>describe(tên, hàm)</code> gom nhóm các ca test; <code>it(tên, async hàm)</code> định nghĩa một ca test; <code>before(hàm)</code> khởi động máy chủ và CSDL trong RAM một lần trước cả nhóm; <code>after(hàm)</code> đóng kết nối và xoá thư mục tạm kể cả khi có ca test bị đỏ.</li>
<li><code>Object.fromEntries(pairs)</code> biến một mảng các cặp <code>[khoá, giáTrị]</code> (như <code>[['F03_idor_note', true]]</code> đọc từ biến môi trường) thành một object JavaScript thường <code>{ F03_idor_note: true }</code> &mdash; ta dùng móc nối này ở Demo 4 để trình mô phỏng CI tự kiểm chứng xem bộ test có báo đỏ khi tiêm lỗi hay không.</li>
<li><code>assert.match(chuỗi, /^ERR-[0-9a-f]{8}$/)</code> kiểm tra một chuỗi có khớp biểu thức chính quy (regex) hay không, nhằm chắc chắn ranh giới lỗi 500 trả đúng mã đối chiếu mờ thay vì dấu vết lỗi (<em>stack trace</em>).</li>
</ul>
<p>Chạy Demo 2 bằng lệnh <code>node --test --test-reporter=spec chay/sec-11-3-test/02-clinic-regression.test.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-3-test/02-clinic-regression.test.mjs (trích đoạn — đủ F01-F10 trên 127.0.0.1:18582)</span>
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startClinicApp, verifyPasswordScrypt } from './clinic-app.mjs';

const injectedRegressions = process.env.INJECT_REGRESSION
  ? Object.fromEntries(process.env.INJECT_REGRESSION.split(',').map((k) =&gt; [k.trim(), true]))
  : {};

describe('ClinicBook Security Regression Suite (F01-F10)', () =&gt; {
  let app;
  before(async () =&gt; { app = await startClinicApp({ port: 18582, regressions: injectedRegressions }); });
  after(async () =&gt; { if (app) await app.close(); });

  it('F01 SQLi: blocks injection probes AND preserves apostrophe doctor search', async () =&gt; {
    for (const payload of ["cardiology'", "cardiology' OR '1'='1", "' UNION SELECT 1,2,3--"]) {
      const res = await fetch(&#96;&#36;{app.baseUrl}/api/doctors?specialty=&#36;{encodeURIComponent(payload)}&#96;);
      assert.equal(res.status, 200);
      assert.equal((await res.json()).rows.length, 0);
    }
    const legit = await fetch(&#96;&#36;{app.baseUrl}/api/doctors?specialty=&#36;{encodeURIComponent("children's care")}&#96;);
    assert.equal((await legit.json()).rows[0].full_name, "Dr. O'Connor");
  });

  it('F07 SSRF: blocks loopback, hex IP, cloud metadata, userinfo tricks; allows cdn.clinic.example', async () =&gt; {
    const blockedUrls = [
      'http://127.0.0.1:18582/api/public-config',
      'http://0x7f000001:18582/api/public-config',
      'https://169.254.169.254/latest/meta-data/',
      'https://cdn.clinic.example@127.0.0.1/avatar.png',
      'https://evil.example/avatar.png'
    ];
    for (const avatarUrl of blockedUrls) {
      const res = await fetch(&#96;&#36;{app.baseUrl}/api/avatar/import&#96;, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: &#96;Bearer &#36;{app.tokens.anAccess}&#96; },
        body: JSON.stringify({ avatarUrl })
      });
      assert.equal(res.status, 400);
    }
  });
  <span class="tok-comment">// ... cùng các ca F02, F03, F04, F05, F06, F08, F09 và F10 trong cùng tệp</span>
});</code></pre>

<div class="out">▶ ClinicBook Security Regression Suite (F01-F10)
  ✔ F01 SQLi: blocks injection probes AND preserves apostrophe doctor search (24.40075ms)
  ✔ F02 Stored XSS &amp; Unauth View: enforces doctor role and escapes script/event-handler notes (12.027708ms)
  ✔ F03 IDOR / BOLA: blocks cross-patient read AND sibling note write while keeping own access (7.797166ms)
  ✔ F04 Mass Assignment: updates displayName but ignores role and is_admin (3.058458ms)
  ✔ F05 Auth &amp; Session Revocation: stores salted scrypt and kills old access + refresh tokens (85.370625ms)
  ✔ F06 CORS &amp; Security Headers: rejects untrusted origins and sends CSP, nosniff, DENY (5.70775ms)
  ✔ F07 SSRF: blocks loopback, hex IP, cloud metadata, userinfo tricks; allows cdn.clinic.example (15.96675ms)
  ✔ F08 Client Secret Exposure: public config has no secret keys; SMS runs via server proxy (5.555791ms)
  ✔ F09 Path Traversal: blocks ../, ....//, and cross-user receipt; allows own receipt (11.255709ms)
  ✔ F10 Leaky Logs &amp; Error Boundary: redacts Bearer tokens in logs and hides stack trace on 500 (2.587833ms)
✔ ClinicBook Security Regression Suite (F01-F10) (302.846708ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 389.51675</div>

<p>Hãy dừng một giây nhìn tổng thời gian chạy: <strong>cả 10 bài test hồi quy bảo mật phủ trọn mọi lớp OWASP của ClinicBook chạy xong trong chưa đầy 0,4 giây!</strong> Vì toàn bộ bộ test khởi động máy chủ HTTP thật và CSDL SQLite trên RAM chỉ trong vài trăm mili-giây, không lập trình viên nào còn lý do để bỏ qua việc chạy test ở máy cá nhân hay trên từng commit trong CI.</p>

<h3>6. Chạy thử Bước 3: Tự động hoá Ma trận phân quyền (Vai trò &times; Endpoint)</h3>
<p>Phân quyền hỏng (<em>Broken Access Control</em>) đứng số 1 trong <code>A01:2025</code> của OWASP Top 10 chính vì luật phân quyền bị trải rải rác trên hàng chục route và vai trò khác nhau. Bạn còn nhớ <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a> không? Thay vì chép-dán hàng chục hàm test lặp đi lặp lại cho từng vai trò, hãy dựng một <strong>Ma trận phân quyền hướng dữ liệu (<em>data-driven Authorization Matrix</em>)</strong>: một bảng duy nhất, dễ đọc, liệt kê từng route nhạy cảm đi kèm mã HTTP kỳ vọng cho mỗi chủ thể (<code>anon</code> ẩn danh, bệnh nhân <code>an</code>, bệnh nhân <code>binh</code>, và bác sĩ <code>doctor</code>).</p>
<p>Khi một đồng đội thêm tuyến mới hay đảo thứ tự middleware, chỉ cần thêm đúng một dòng vào mảng <code>MATRIX</code> là tự động kiểm tra đủ cả bốn chủ thể. Để ý cách ma trận này bắt được cả những quy tắc tinh tế như tuyến <code>POST /api/appointments/note #102</code>: bệnh nhân Bình (chủ lịch hẹn) nhận <code>200</code>, trong khi bệnh nhân An, khách ẩn danh, và thậm chí cả bác sĩ (không phải người sở hữu ô ghi chú của bệnh nhân) đều bị chặn <code>401</code>/<code>403</code>!</p>
<p>Chạy Demo 3 bằng lệnh <code>node --test --test-reporter=spec chay/sec-11-3-test/03-authz-matrix.test.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-3-test/03-authz-matrix.test.mjs (trích đoạn — 6 tuyến x 4 vai trò = 24 phép kiểm trên 127.0.0.1:18583)</span>
const MATRIX = [
  { name: 'GET /doctor/schedule (F02)', method: 'GET', path: '/doctor/schedule',
    expected: { anon: 401, an: 403, binh: 403, doctor: 200 } },
  { name: 'GET /api/appointments/101 (An owns)', method: 'GET', path: '/api/appointments/101',
    expected: { anon: 401, an: 200, binh: 403, doctor: 200 } },
  { name: 'GET /api/appointments/102 (Binh owns)', method: 'GET', path: '/api/appointments/102',
    expected: { anon: 401, an: 403, binh: 200, doctor: 200 } },
  { name: 'POST /api/appointments/note #102 (Binh owns)', method: 'POST', path: '/api/appointments/note',
    body: { appointmentId: 102, note: 'Matrix check' },
    expected: { anon: 401, an: 403, binh: 200, doctor: 403 } },
  { name: 'GET /api/receipts?file=rcpt-102.txt (Binh owns)', method: 'GET', path: '/api/receipts?file=rcpt-102.txt',
    expected: { anon: 401, an: 403, binh: 200, doctor: 200 } },
  { name: 'POST /api/reminders/sms (authenticated proxy)', method: 'POST', path: '/api/reminders/sms',
    expected: { anon: 401, an: 200, binh: 200, doctor: 200 } }
];

for (const row of MATRIX) {
  it(row.name, async () =&gt; {
    for (const [role, token] of Object.entries(principals)) {
      const res = await fetch(&#96;&#36;{app.baseUrl}&#36;{row.path}&#96;, { method: row.method, headers, body });
      assert.equal(res.status, row.expected[role]);
    }
  });
}</code></pre>

<div class="out">▶ ClinicBook Authorization Matrix (6 routes x 4 principals = 24 checks)
  ✔ GET /doctor/schedule (F02) (20.207792ms)
  ✔ GET /api/appointments/101 (An owns) (9.592667ms)
  ✔ GET /api/appointments/102 (Binh owns) (6.079584ms)
  ✔ POST /api/appointments/note #102 (Binh owns) (10.733125ms)
  ✔ GET /api/receipts?file=rcpt-102.txt (Binh owns) (6.952333ms)
  ✔ POST /api/reminders/sms (authenticated proxy) (7.240041ms)
✔ ClinicBook Authorization Matrix (6 routes x 4 principals = 24 checks) (181.215625ms)
ℹ tests 6
ℹ suites 1
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 254.141375</div>

<p>Hai mươi bốn phép kiểm phân quyền chạy thật qua máy chủ HTTP và SQLite chỉ hết <strong>254 mili-giây</strong>. Tuyệt vời hơn nữa, chính bảng <code>MATRIX</code> đó còn đóng vai trò tài liệu sống (<em>living documentation</em>): người review mã hay kiểm toán viên chỉ cần liếc qua bảng trong mười giây là kiểm soát được toàn bộ ranh giới quyền của hệ thống.</p>

<h3>7. Chạy thử Bước 4: Chạy Cổng kiểm soát bảo mật CI 4 chặng cục bộ &mdash; và gắn vào GitHub Actions</h3>
<p>Một bộ test chỉ thật sự chặn được lỗi hồi quy khi hệ thống CI chạy nó tự động và <strong>khoá nút gộp PR hễ có bất kỳ chặng nào thoát ra với mã thoát (<em>exit code</em>) khác 0</strong>. Demo 4 mô phỏng trọn vẹn một cổng kiểm soát bảo mật CI 4 chặng ngay trên máy bạn bằng hàm <code>spawnSync(process.execPath, ['--test', testFile])</code> có sẵn của Node (khởi chạy tiến trình con Node chạy đúng hai tệp test thật từ Bước 2 và Bước 3 rồi lấy mã thoát từ hệ điều hành: <code>0</code> là đạt, <code>1</code> là trượt). Demo 4 chấm hai PR đối chiếu nhau:</p>
<ul>
<li><strong>PR #42 (Sạch):</strong> Thêm phân trang có tham số hoá cho tuyến tìm bác sĩ và đọc khoá SMS từ biến môi trường <code>process.env.SMS_API_KEY</code>.</li>
<li><strong>PR #43 (Dính hồi quy):</strong> Mô phỏng một bản vá nóng gặp xung đột gộp mã lỡ đưa lại câu SQL nối chuỗi, một khoá cứng <code>sms_live_...</code>, và mở lại lỗ <code>F03_idor_note</code>.</li>
</ul>
<p>Chạy Demo 4 bằng lệnh <code>node chay/sec-11-3-test/04-ci-security-gate.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-3-test/04-ci-security-gate.mjs (trích đoạn — mô phỏng cổng CI 4 chặng cục bộ)</span>
import { spawnSync } from 'node:child_process';

function runNodeTestFile(testFile, extraEnv = {}) {
  const res = spawnSync(process.execPath, ['--test', testFile], {
    env: { ...process.env, ...extraEnv },
    encoding: 'utf8'
  });
  return { ok: res.status === 0, exitCode: res.status };
}

<span class="tok-comment">// Chặng 1: Quét tĩnh mẫu nguy hiểm (nối chuỗi SQL, CORS chuỗi con, dangerouslySetInnerHTML)</span>
<span class="tok-comment">// Chặng 2: Quét rò bí mật (khoá cứng sms_live_, khoá riêng tư PEM)</span>
<span class="tok-comment">// Chặng 3: Chạy đủ bộ test hồi quy F01-F10 qua tiến trình con node --test thật</span>
<span class="tok-comment">// Chặng 4: Chạy Ma trận phân quyền 24 ô qua tiến trình con node --test thật</span>
<span class="tok-comment">// Phán quyết: failedStages === 0 ? CHO GỘP (exit=0) : CHẶN GỘP (exit=1)</span></code></pre>

<div class="out">=== LOCAL CI SECURITY GATE SIMULATOR ===

--- CI PIPELINE: PR #42 — Add doctor filter pagination (clean) ---
  [PASS] Stage 1 · Static anti-pattern scan (0 findings)
  [PASS] Stage 2 · Secret leak scan (0 findings)
  [PASS] Stage 3 · F01-F10 security regression suite (exit=0)
  [PASS] Stage 4 · Authorization matrix (24/24 checks, exit=0)
  =&gt; Verdict: MERGE ALLOWED (CI exit=0)

--- CI PIPELINE: PR #43 — Quick hotfix with merge conflict (regressed) ---
  [FAIL] Stage 1 · Static anti-pattern scan (1 finding)
         - SEC-SQLI in src/routes/doctors.mjs: Interpolated SQL template literal
  [FAIL] Stage 2 · Secret leak scan (1 finding)
         - SECRET-SMS in src/config/sms.mjs: Hardcoded live SMS API key
  [FAIL] Stage 3 · F01-F10 security regression suite (exit=1, regression=F03_idor_note)
  [FAIL] Stage 4 · Authorization matrix (exit=1, regression=F03_idor_note)
  =&gt; Verdict: MERGE BLOCKED (CI exit=1, failedStages=4)

Summary: Clean PR allowed=true, Regressed PR blocked=true.</div>

<p>Hãy để ý nguyên lý <strong>phòng thủ nhiều lớp (<em>defense in depth</em>)</strong> ngay trong chính CI: dù một lỗi IDOR tinh vi thuộc logic nghiệp vụ lọt qua bộ quét biểu thức tĩnh ở Chặng 1, Chặng 3 và Chặng 4 vẫn tóm gọn nó trên máy chủ chạy thật; và dù một khoá API lộ nằm trong tệp tiện ích chưa tuyến HTTP nào gọi tới, Chặng 2 vẫn chặn đứng nó trước khi kịp lọt vào nhánh <code>main</code>!</p>
<p>Bây giờ hãy chuyển dây chuyền 4 chặng của Demo 4 &mdash; cộng thêm bước kiểm tra thư viện ở Tầng 1 (<code>npm audit</code>) &mdash; thành tệp <strong>workflow GitHub Actions</strong> thực tế (<code>.github/workflows/security-regression.yml</code>) cho kho mã Node.js + TypeScript + PostgreSQL/Prisma. Chú ý ba chi tiết bảo mật YAML quan trọng trước khi chép sang dự án: (1) dòng <code>permissions: contents: read</code> đặt ở cấp workflow sẽ tự động áp dụng quyền tối thiểu (<em>least privilege</em>) cho cả ba job bên dưới để token không thể đẩy mã hay sửa bản phát hành (nếu về sau một job cần đọc thông tin hoặc bình luận trên PR, chỉ cấp thêm đúng quyền như <code>pull-requests: read</code> ở riêng job đó); (2) Semgrep chạy sạch qua container chính thức <code>semgrep/semgrep</code> với lệnh tự chứa <code>semgrep scan --config auto --error</code> (nếu đổi sang <code>semgrep ci</code> để nối Semgrep AppSec Platform, bạn cần bổ sung biến bí mật <code>SEMGREP_APP_TOKEN</code>); và (3) <code>gitleaks/gitleaks-action@v2</code> cần truyền <code>GITHUB_TOKEN</code>, đồng thời với kho thuộc <em>tổ chức (organization)</em> GitHub còn cần <code>GITLEAKS_LICENSE</code> (với kho cá nhân hoặc đồ án sinh viên, bạn cũng có thể chạy thẳng CLI mã nguồn mở <code>gitleaks detect --source . --redact</code>). <em>(Đoạn cấu hình YAML dưới đây là bản tương đương gần đúng trên GitHub Actions cho Demo 4 ở trên; đoạn này không chạy trong lab cục bộ của bài.)</em></p>

<pre><code class="language-text"><span class="tok-comment"># .github/workflows/security-regression.yml (minh hoạ — tương đương GitHub Actions cho Demo 4 + cổng thư viện Tầng 1)</span>
name: Security Regression Gate

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

<span class="tok-comment"># Quyền tối thiểu cấp workflow: áp dụng chung cho mọi job bên dưới (chỉ thêm pull-requests: read ở riêng job nào cần bình luận/đọc PR)</span>
permissions:
  contents: read

jobs:
  sast-semgrep:
    runs-on: ubuntu-latest
    container:
      image: semgrep/semgrep
    steps:
      - uses: actions/checkout@v4   <span class="tok-comment"># ở môi trường thật, ghim theo mã SHA commit 40 ký tự</span>
      - name: Stage 1 — SAST scan (Semgrep)
        run: semgrep scan --config auto --error
        <span class="tok-comment"># Chạy tự chứa với --config auto; hoặc dùng "semgrep ci" nếu đã khai báo SEMGREP_APP_TOKEN trong repo secrets</span>

  secret-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Stage 2 — Secret scan (gitleaks)
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}
          <span class="tok-comment"># GITLEAKS_LICENSE: &#36;{{ secrets.GITLEAKS_LICENSE }}  # bắt buộc cho repo thuộc organization GitHub; repo cá nhân/đồ án có thể chạy CLI: gitleaks detect --source . --redact</span>

  regression-and-authz:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'

      - name: Install locked dependencies
        run: npm ci

      - name: Dependency gate (Layer 1) — npm audit (high/critical)
        run: npm audit --omit=dev --audit-level=high

      - name: Stage 3 &amp; 4 — Run security regression &amp; authz matrix
        run: node --test --test-reporter=spec tests/security/*.test.mjs</code></pre>

<p>Để workflow này thật sự khoá nút gộp PR trên GitHub, bạn vào <strong>Repository Settings &rarr; Branches &rarr; Branch protection rules</strong> (hoặc <strong>Settings &rarr; Rules &rarr; Rulesets</strong>) của nhánh <code>main</code>, bật mục <strong>Require status checks to pass before merging</strong>, rồi chọn đủ cả ba job &mdash; <code>sast-semgrep</code>, <code>secret-scan</code> và <code>regression-and-authz</code> &mdash; làm <strong>Required status checks</strong> (kiểm tra trạng thái bắt buộc). Tên check chính là tên job trong tệp YAML (như <code>regression-and-authz</code>, hoặc trường <code>name:</code> của job nếu bạn đặt tên riêng), và GitHub chỉ hiển thị check đó trong danh sách chọn ở Settings <em>sau khi</em> workflow đã chạy ít nhất một lần trên một lần push hoặc PR &mdash; vì vậy hãy đẩy tệp workflow lên cho chạy thử một lần trước rồi mới vào Settings khoá nhánh. Muốn đi sâu thêm về cấu hình GitHub Actions (cache, service container PostgreSQL, xác thực OIDC không lưu khoá tĩnh), xem thêm khoá <a href="/courses/github-actions">GitHub Actions</a> và <a href="/courses/devsecops">DevSecOps</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; gắn <code>continue-on-error: true</code> lên job bảo mật hoặc mặc kệ các bài test chập chờn (<em>flaky test</em>).</strong> Đặt <code>continue-on-error: true</code> biến một lỗi bảo mật đỏ lòm thành dấu tích xanh trên trang PR, làm cổng CI trở thành đồ trang trí. Nguy hiểm không kém là dung túng test chập chờn (ví dụ dùng chung cổng TCP hoặc dùng chung dữ liệu bảng CSDL giữa các bài test khiến cứ năm lần chạy lại lỗi ngẫu nhiên một lần): đồng đội sẽ nhanh chóng quen tay bấm "Re-run jobs" mà không thèm đọc lỗi, và một ngày đẹp trời họ sẽ bấm bỏ qua đúng một lỗ hổng hồi quy thật.</p></div>

<h3>8. Cách làm đúng vs. cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</h3>
<p>Rất nhiều nhóm sinh viên tự hào "dự án em có chạy test CI rồi!" nhưng lỗ hổng cũ vẫn quay lại đều đặn. Hãy đối chiếu những thói quen chưa đủ với cách làm chuẩn nghề:</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>Cách làm CHƯA ĐỦ (ảo giác an toàn hay gặp)</th><th>Cách làm ĐÚNG (thật sự chặn lỗi hồi quy)</th></tr>
</thead>
<tbody>
<tr><td><strong>Phạm vi test</strong></td><td>Chỉ test luồng đúng (<code>200 OK</code> khi người dùng hợp lệ đọc dữ liệu của mình).</td><td>Luôn ghép mỗi luồng đúng với các khẳng định phủ định (<code>401</code>/<code>403</code>/<code>400</code> + CSDL giữ nguyên).</td></tr>
<tr><td><strong>Mock / Giả lập</strong></td><td>Mock luôn truy vấn SQL, ORM hoặc middleware xác thực cho test chạy nhanh.</td><td>Chạy trên CSDL SQLite/PostgreSQL cô lập thật và đi xuyên chuỗi middleware HTTP/Express thật.</td></tr>
<tr><td><strong>Độ phủ biến thể</strong></td><td>Chỉ kiểm tra đúng một chuỗi khai thác trong phiếu báo lỗi (vd <code>../secret</code>).</td><td>Lặp qua bảng nhiều biến thể vượt rào (<code>../</code>, <code>....//</code>, <code>0x7f000001</code>, mẹo userinfo, Origin giả na ná).</td></tr>
<tr><td><strong>Độ chặt khẳng định</strong></td><td>Chỉ viết <code>assert.notEqual(res.status, 200)</code> mà không kiểm vì sao nó lỗi.</td><td>Kiểm đúng mã HTTP (<code>403</code> khác <code>401</code> khác <code>400</code>), trạng thái CSDL, header, log đã che &mdash; và thấy ĐỎ trước khi XANH.</td></tr>
<tr><td><strong>Cơ chế ép buộc</strong></td><td>Tự chạy <code>npm test</code> bằng tay trên laptop "khi nào nhớ ra".</td><td>Gắn các cổng nhanh, ổn định thành <strong>Required status checks</strong> trong bảo vệ nhánh cho mọi PR.</td></tr>
<tr><td><strong>Vị trí công cụ quét</strong></td><td>Nhồi trình quét động DAST chậm và nhiều nhiễu vào chốt chặn PR khiến team tắt luôn CI.</td><td>Giữ chốt PR nhanh gọn (vài giây tới vài phút); để ZAP và quét container chạy định kỳ ban đêm trên staging.</td></tr>
</tbody>
</table>

<h3>9. Bên Spring Boot / Java thì sao? &mdash; và các góc nâng cao khi chạy test bảo mật trong CI</h3>
<p>Nếu bạn làm thêm backend bằng <strong>Spring Boot 3 / Java</strong>, đúng mô hình test hồi quy bảo mật này ánh xạ rất tự nhiên sang <strong>JUnit 5 + <code>MockMvc</code> + Spring Security Test</strong> (<code>spring-security-test</code>). Giải thích nhanh ba chú thích (<em>annotation</em>) Java dùng trong đoạn mã: <code>@ParameterizedTest</code> chạy lại đúng hàm test đó cho từng phần tử trong <code>@ValueSource</code> (cực hợp cho bảng biến thể vượt rào); <code>jwt().jwt(j -&gt; j.subject("u-an"))</code> tạo một chủ thể JWT hợp lệ đi xuyên qua chuỗi bộ lọc Spring Security thật; và <code>mockMvc.perform(...)</code> kiểm thử đầu-cuối qua controller thật, kiểm hợp lệ DTO và chốt <code>@PreAuthorize</code>. <em>(Đoạn mã Java minh hoạ đối chiếu các quy tắc hồi quy <code>F01</code>/<code>F03</code>/<code>F04</code>/<code>F09</code> của ClinicBook; đoạn này không chạy trong môi trường Node của bài và không kèm khối <code>.out</code>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// ClinicSecurityRegressionTest.java (minh hoạ Spring Boot 3 + JUnit 5 + MockMvc — không chạy trong bài)</span>
@SpringBootTest
@AutoConfigureMockMvc
class ClinicSecurityRegressionTest {

    @Autowired MockMvc mockMvc;

    <span class="tok-comment">// F02: Kiểm tra ma trận phân quyền xuyên qua chuỗi filter Spring Security thật</span>
    @Test
    void doctorSchedule_rejectsAnonAndPatient_allowsDoctor() throws Exception {
        mockMvc.perform(get("/doctor/schedule"))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/doctor/schedule")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_PATIENT"))))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/doctor/schedule")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_DOCTOR"))))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Content-Type-Options", "nosniff"));
    }

    <span class="tok-comment">// F03: Đọc lịch hẹn của bệnh nhân khác (IDOR) phải trả 403</span>
    @Test
    void appointmentRead_blocksCrossPatientIdor() throws Exception {
        mockMvc.perform(get("/api/appointments/102")
                .with(jwt().jwt(j -&gt; j.subject("u-an"))))
            .andExpect(status().isForbidden());
    }

    <span class="tok-comment">// F09: Tham số hoá bảng biến thể vượt rào đi ngược thư mục</span>
    @ParameterizedTest
    @ValueSource(strings = {"../clinic-private-note.txt", "....//clinic-private-note.txt", "rcpt-101.env"})
    void receipts_blocksTraversalVariants(String badFile) throws Exception {
        mockMvc.perform(get("/api/receipts").param("file", badFile)
                .with(jwt().jwt(j -&gt; j.subject("u-an"))))
            .andExpect(status().isBadRequest());
    }
}</code></pre>

<p>Khi bộ test hồi quy cốt lõi đã xanh, hãy nắm thêm ba <strong>chi tiết nâng cao</strong> về CI và kiểm thử bảo mật mà anh senior và phỏng vấn viên rất hay soi:</p>
<ul>
<li><strong>Kiểm thử chính bài test (<em>negative control / mutation testing</em> &mdash; kiểm thử đột biến):</strong> Giống như ta vừa làm ở Demo 1, thỉnh thoảng hãy thử tạm tắt một chốt bảo vệ (như <code>session_version</code> hay <code>owner_id</code>) xem CI có đỏ không. Các công cụ như Stryker (cho JS/TS) hay PITest (cho Java) tự động hoá việc này &mdash; nếu đột biến một điều kiện bảo mật mà toàn bộ test vẫn xanh, bạn đang có điểm mù.</li>
<li><strong>Cô lập tuyệt đối giữa các bài test và diệt lỗi chập chờn:</strong> Mỗi bộ test phải có CSDL riêng trên RAM (hoặc giao dịch rollback / schema riêng), thư mục tạm riêng, và dọn dẹp kết nối sạch sẽ (<code>server.closeAllConnections()</code> hoặc dùng cổng riêng để socket HTTP keep-alive từ máy chủ vừa đóng không tràn sang máy chủ mới). Bộ test chạy trăm lần như một mới tạo được niềm tin cho cả nhóm.</li>
<li><strong>Bảo mật cho chính dây chuyền CI (<code>pull_request</code> khác <code>pull_request_target</code>):</strong> Tuyệt đối không chạy mã nguồn chưa tin cậy từ một PR nhánh fork (nhánh rẽ từ người ngoài) trong workflow dùng sự kiện <code>pull_request_target</code> có quyền đọc bí mật sản xuất &mdash; kẻ xấu chỉ cần mở PR sửa <code>package.json</code> hoặc một tệp test để tuồn bí mật CI ra ngoài! Hãy chạy test PR bằng sự kiện <code>pull_request</code> với quyền tối thiểu <code>permissions: contents: read</code>, ghim Action bên thứ ba theo mã SHA commit đầy đủ, và không bao giờ in bí mật ra log test (<a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các doanh nghiệp phần mềm bài bản, kiểm thử hồi quy được đan thẳng vào quy trình quản lý công việc và duyệt PR thay vì trông chờ vào trí nhớ cá nhân:</p>
<ul>
<li><strong>Nguyên tắc "không có test hồi quy thì không đóng ticket":</strong> Mỗi khi có lỗ hổng bảo mật báo về từ pentest, rà soát mã hay sự cố vận hành, phiếu việc (Jira/Linear) không được chuyển sang trạng thái <em>Done</em> nếu PR vá lỗi thiếu bài test tự động đã chứng minh đỏ trước vá và xanh sau vá.</li>
<li><strong>Chế độ "bánh cóc" (<em>ratchet / baseline mode</em>) cho mã nguồn cũ:</strong> Khi đưa Semgrep, CodeQL hay ma trận bảo mật vào một dự án cũ đang có sẵn nợ kỹ thuật, đội ngũ không khoá cứng toàn bộ PR ngay lập tức mà đặt mốc nền (<em>baseline</em>): CI chặn tuyệt đối các lỗi <strong>mới phát sinh</strong> trong diff của PR, còn danh sách lỗi cũ được lên kế hoạch giải quyết dần qua từng sprint.</li>
<li><strong>Ngân sách thời gian cho PR + phân tầng lịch chạy:</strong> Đội ngũ giữ các chốt chặn PR (test đơn vị + test hồi quy bảo mật + ma trận quyền + quét tĩnh/bí mật theo diff) thật nhanh &mdash; thường trong vài phút &mdash; để lập trình viên không bao giờ muốn tắt CI, còn quét CodeQL toàn kho mã, quét ảnh container và OWASP ZAP trên staging chạy tự động vào ban đêm.</li>
<li><strong>PR nâng cấp thư viện từ bot (Dependabot / Renovate) cũng phải qua cổng bảo mật:</strong> Khi đi làm, các bot như Dependabot hay Renovate tự mở PR hằng tuần để nâng phiên bản gói (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>). Bộ test hồi quy bảo mật và ma trận phân quyền phải chạy trên cả những PR của bot này (tự động kích hoạt qua sự kiện <code>pull_request</code>) &mdash; vì một bản nâng cấp thư viện lớn có thể âm thầm đổi mặc định của middleware, cờ cookie hay cách xác minh JWT; tuyệt đối không bật tự gộp (<em>auto-merge</em>) cho PR của bot nếu chưa qua đủ các required status check.</li>
<li><strong>Cổng CI chặn lỗi hồi quy nhưng không thay thế pentest hay review mã:</strong> Bộ test bảo mật tự động cực mạnh trong việc khoá chặt các lớp lỗ hổng <em>đã biết</em> và ngăn lỗi cũ quay lại ở tốc độ máy móc, nhưng không thể tự phát hiện lỗ hổng logic nghiệp vụ mới hay sai sót kiến trúc tinh vi &mdash; các đội ngũ bài bản luôn kết hợp cổng CI với rà soát mã (<em>code review</em>), mô hình hoá mối đe doạ và kiểm thử xâm nhập (<em>pentest</em>) định kỳ.</li>
<li><strong>Bằng chứng kiểm toán cho báo cáo:</strong> Bản ghi CI xanh và tóm tắt kết quả test được trích thẳng làm bằng chứng kiểm chứng khi soạn báo cáo bảo mật nộp cho quản lý hoặc hội đồng (<a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Backend Express bên anh đã có độ phủ unit test (<em>line coverage</em>) rất cao rồi. Vì sao vẫn cần viết riêng bộ test hồi quy bảo mật?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Độ phủ dòng lệnh chỉ đo mã nguồn có <em>được chạy qua</em> ở luồng đúng hay không, chứ không đo các tình huống bị lạm dụng có bị chặn an toàn không. Một route nối chuỗi SQL hay thiếu kiểm tra <code>owner_id</code> vẫn có thể phủ kín dòng lệnh nếu bài test chỉ gửi dữ liệu tử tế của đúng một người dùng. Test hồi quy bảo mật kiểm tra các bất biến phủ định (SQLi, IDOR, token bị thu hồi, CORS, header) xuyên qua middleware và CSDL thật.</li>
<li><strong>"Một đồng đội bảo mock hết CSDL và middleware xác thực để test bảo mật chạy nhanh hơn hẳn. Em phản hồi thế nào?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Em đồng ý viết unit test thật nhanh cho các hàm tiện ích thuần (kiểm URL SSRF, che log, kiểm tên tệp), nhưng tuyệt đối không mock CSDL hay middleware xác thực khi test SQLi, IDOR hoặc thu hồi phiên &mdash; vì mock bỏ qua đúng tầng nơi lỗ hổng tồn tại. Dùng SQLite cô lập hoặc container PostgreSQL test vẫn giữ thời gian chạy rất nhanh (vài trăm mili-giây tới vài giây).</li>
<li><strong>"Làm sao để ngăn một PR từ nhánh fork hoặc một lần gộp mã lỗi vô hiệu hoá các chốt kiểm bảo mật trên GitHub Actions?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Bật các job hồi quy bảo mật, quét bí mật và quét tĩnh thành <em>Required status checks</em> trong luật bảo vệ nhánh (tuyệt đối không đặt <code>continue-on-error: true</code>), chạy test PR trên sự kiện <code>pull_request</code> thay vì <code>pull_request_target</code> có quyền đọc secret, giới hạn <code>permissions: contents: read</code> và ghim Action bên thứ ba theo mã SHA commit đầy đủ.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-11-3-test/01-red-green-proof.mjs</code> và quan sát Pha 1 (RED bắt đủ <code>3/3</code> lỗi hồi quy tiêm vào) rồi Pha 2 (GREEN đạt <code>3/3</code> trên bản tăng cứng). Tiếp theo, mở đọc <code>chay/sec-11-3-test/02-clinic-regression.test.mjs</code> và chạy bình thường bằng <code>node --test --test-reporter=spec chay/sec-11-3-test/02-clinic-regression.test.mjs</code> (đủ <code>10/10</code> ca xanh).</li>
<li>Tự tay kiểm chứng vòng Đỏ&rarr;Xanh trên toàn bộ bộ test: chạy lại tệp trên kèm biến môi trường tiêm lỗi <code>INJECT_REGRESSION=F06_cors_reflect node --test --test-reporter=spec chay/sec-11-3-test/02-clinic-regression.test.mjs</code> (trên Windows PowerShell: <code>&#36;env:INJECT_REGRESSION="F06_cors_reflect"; node --test --test-reporter=spec chay/sec-11-3-test/02-clinic-regression.test.mjs; Remove-Item Env:INJECT_REGRESSION</code>). Xác nhận đúng ca <code>F06</code> chuyển đỏ ngay lập tức trong khi 9 ca còn lại vẫn xanh.</li>
<li>Mở <code>chay/sec-11-3-test/03-authz-matrix.test.mjs</code> và thêm dòng thứ 7 vào mảng <code>MATRIX</code> cho tuyến <code>PATCH /api/profile</code> (với <code>body: { displayName: "Matrix User" }</code> và <code>expected: { anon: 401, an: 200, binh: 200, doctor: 200 }</code>). Chạy lại <code>node --test --test-reporter=spec chay/sec-11-3-test/03-authz-matrix.test.mjs</code> và kiểm chứng đủ <code>7</code> hàng route (28 phép kiểm vai trò) đều xanh.</li>
<li>Chạy <code>node chay/sec-11-3-test/04-ci-security-gate.mjs</code>, rồi mở xem hai mảng <code>STATIC_RULES</code> và <code>SECRET_RULES</code>. Thử thêm <code>F01_sqli</code> vào chuỗi <code>injectRegression</code> của PR #43 (<code>'F01_sqli,F03_idor_note'</code>) hoặc thêm một luật quét tĩnh mới, chạy lại và xác nhận PR #43 vẫn bị chặn cứng với <code>MERGE BLOCKED (CI exit=1)</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-red-green-proof.mjs</code> báo <code>RED caught 3/3</code> và <code>GREEN passed 3/3</code>, việc tiêm <code>F06_cors_reflect</code> làm ca <code>F06</code> trong <code>02-clinic-regression.test.mjs</code> báo đỏ, tệp <code>03-authz-matrix.test.mjs</code> mở rộng của bạn qua đủ <code>7/7</code> hàng (28 phép kiểm), và <code>04-ci-security-gate.mjs</code> cho qua PR #42 đồng thời chặn PR #43.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Security regression test (Test hồi quy bảo mật)</span><span class="v">Bài test tự động xác minh rằng lỗ hổng đã vá (cùng các biến thể vượt rào) tiếp tục bị chặn sau mọi lần sửa mã về sau.</span></div>
<div class="kv"><span class="k">Red &rarr; Green verification (Kiểm chứng Đỏ &rarr; Xanh)</span><span class="v">Xác nhận bài test mới thật sự báo lỗi (ĐỎ) trên mã có lỗ trước khi báo đạt (XANH) trên mã đã vá để tránh viết phải bài test rỗng.</span></div>
<div class="kv"><span class="k">Negative invariant (Bất biến phủ định)</span><span class="v">Quy tắc bảo mật khẳng định điều không bao giờ được xảy ra (ví dụ sửa lịch của người khác luôn trả <code>403</code> và giữ nguyên CSDL).</span></div>
<div class="kv"><span class="k">Authorization matrix test (Test ma trận phân quyền)</span><span class="v">Bảng test hướng dữ liệu ghép mọi tuyến nhạy cảm với mọi vai trò (ẩn danh, chủ sở hữu, người khác, bác sĩ/admin) và mã HTTP kỳ vọng.</span></div>
<div class="kv"><span class="k">CI security gate (Cổng kiểm soát bảo mật CI)</span><span class="v">Các bước kiểm tự động (quét tĩnh, quét bí mật, kiểm thư viện, test hồi quy) đặt làm điều kiện bắt buộc chặn gộp PR khi mã thoát khác 0.</span></div>
<div class="kv"><span class="k">Mutation / negative-control testing (Kiểm thử đột biến / đối chứng)</span><span class="v">Cố tình tiêm lỗi hoặc đảo một điều kiện bảo vệ để kiểm tra xem bộ test có thật sự phát hiện được lỗi hồi quy hay không.</span></div>
<div class="kv"><span class="k">Ratchet / baseline mode (Chế độ bánh cóc / mốc nền)</span><span class="v">Chiến lược triển khai trên dự án cũ: CI chặn ngay mọi lỗi bảo mật mới phát sinh trong PR trong khi lỗi tồn đọng được vá dần theo kế hoạch.</span></div>
<div class="kv"><span class="k">SAST vs. DAST (Quét tĩnh vs. Quét động)</span><span class="v">SAST (<em>Static Application Security Testing</em>) quét mã nguồn mà không chạy ứng dụng (vd Semgrep), còn DAST (<em>Dynamic Application Security Testing</em>) dò ứng dụng đang chạy thật từ bên ngoài (vd OWASP ZAP).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một bản vá bảo mật không có test hồi quy tự động rất dễ bị phá vỡ bởi xung đột gộp mã, refactor hoặc tuyến anh em mới nếu CI chỉ kiểm tra luồng đúng.</li>
<li>Luôn kiểm chứng <strong>Đỏ &rarr; Xanh</strong> và viết khẳng định chặt (đúng mã <code>401</code>/<code>403</code>/<code>400</code>, CSDL không bị sửa, header có mặt, log đã che) thay vì kiểm lỏng <code>status !== 200</code>.</li>
<li>Không bao giờ mock đúng ranh giới bảo mật đang kiểm thử: hãy chạy qua bộ máy SQL thật, middleware xác thực thật, bộ mã hoá HTML thật và chốt tệp thật trên CSDL cô lập.</li>
<li>Khoá đủ mười lỗ hổng ClinicBook (<code>F01</code>&ndash;<code>F10</code>) bằng bảng biến thể vượt rào cộng <strong>Ma trận phân quyền</strong> (vai trò &times; endpoint) với <code>node:test</code> có sẵn của Node.js.</li>
<li>Tổ chức CI theo bốn tầng &mdash; giữ các chốt chặn PR thật nhanh và ổn định (quét tĩnh, quét bí mật, bộ hồi quy + ma trận quyền), đặt quét động nặng chạy ban đêm, và khoá bằng luật bảo vệ nhánh tuyệt đối không gắn <code>continue-on-error: true</code>.</li>
<li>Ở <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4</a>, bạn sẽ tổng hợp toàn bộ phát hiện, bản vá tận gốc và kết quả CI xanh thành một bản báo cáo bảo mật mạch lạc, sẵn sàng trình bày trước nhóm và hội đồng.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-2-va">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Bài trước: Bài 11.2 &mdash; Vá cho đúng</span><span class="lc-sub">Ôn lại hai đợt sửa tận gốc trên ClinicBook mà bộ test hồi quy trong bài này đang bảo vệ.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: Bài 11.4 &mdash; Viết báo cáo bảo mật</span><span class="lc-sub">Tổng hợp mức độ nghiêm trọng, bằng chứng tái hiện, bản vá và kết quả CI thành báo cáo bảo mật chuyên nghiệp.</span></span>
</a>
<a class="link-card" href="/courses/testing">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Kiểm thử phần mềm (Testing)</span><span class="lc-sub">Đi sâu vào tháp kiểm thử, cô lập CSDL thật, mẫu Vitest/Jest và cách trị các bài test chập chờn.</span></span>
</a>
<a class="link-card" href="/courses/github-actions">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: GitHub Actions</span><span class="lc-sub">Xây dựng pipeline CI/CD sản xuất với service container PostgreSQL, luật bảo vệ nhánh và xác thực OIDC an toàn.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức: Node.js Test Runner (node:test)</span><span class="lc-sub">Hướng dẫn sử dụng describe/it, hook before/after, reporter và chạy test không cần gói ngoài trên Node.js 22+.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức: Semgrep</span><span class="lc-sub">Cách viết quy tắc quét tĩnh (SAST) tuỳ chỉnh và chạy cổng kiểm tra chỉ trên phần diff của pull request.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Chuẩn 2025 chính thức dùng để ánh xạ toàn bộ mười bài test hồi quy từ F01 đến F10 của ClinicBook.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — Writing the security report|||11.4 — Viết báo cáo bảo mật",
      slug: "sec-11-4-bao-cao",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổng hợp đủ 10 phát hiện F01–F10 của ClinicBook thành một báo cáo bảo mật chuyên nghiệp: chấm mức độ nghiêm trọng kèm ngữ cảnh nghiệp vụ, thu thập và che nhạy cảm bằng chứng trước/sau khi vá, viết khuyến nghị ba tầng, chạy bộ kiểm chất lượng báo cáo và rà checklist cả khoá Chương 0–11.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · Capstone: break and fix an app</span>
<h2>A security fix only counts when decision-makers understand the risk and engineers can prove it is closed</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Lesson 11.1</a> you uncovered all ten built-in vulnerabilities (<code>F01</code>&ndash;<code>F10</code>) in <strong>ClinicBook</strong>; in <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a> you replaced band-aids with root-cause fixes; and in <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a> you locked those fixes behind automated CI regression tests. Yet in every real engineering organisation — and at your university capstone defence — work is not finished until it is recorded in a clear, truthful <strong>security report</strong>. In this lesson you will learn how to score severity with business context, capture reproducible before-and-after evidence without leaking secrets, write three-tier recommendations that developers can act on, and sign off your project against a full-course <strong>Master Security Checklist (Chapters 0&ndash;11)</strong>.</p>

<h3>1. The clinic fire-safety inspection dossier — why finding and fixing bugs is still unfinished without a report</h3>
<p>Think back to our medical clinic building analogy from <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Lesson 11.1</a>. Suppose a fire-safety inspector walks through the building, spots ten hazards, tells the electricians verbally in the hallway to replace a few breakers, and then leaves without signing an inspection dossier. One month later, when the clinic director asks "Are we legally safe to open?", nobody knows which rooms were checked, whether the wiring behind the reception desk was actually replaced, or whether the expired fire extinguishers in the storage room were ever swapped out. Even worse, imagine the inspector stapled a spare copy of the pharmacy vault key directly onto the cover page and emailed photos of it to the whole staff.</p>
<p>A professional <strong>security assessment report</strong> serves two completely different audiences inside the same document:</p>
<ul>
<li><strong>Decision-makers (product manager, tech lead, lecturer, client):</strong> They read page one — the <strong>Executive Summary</strong> — to answer three questions in two minutes: <em>How exposed are we? What must be fixed before release? What residual risk remains?</em></li>
<li><strong>Engineers (backend, frontend, DevOps, QA):</strong> They read the <strong>Technical Findings</strong> section to reproduce each defect locally, apply the root-cause fix across sibling routes, add a regression test, and prove closure during retest.</li>
</ul>
<p>You will use this exact skill in three very real settings: submitting a clean security audit appendix for your <strong>SWP391</strong> group project defence; writing clear security tickets on Jira/GitHub during your <strong>OJT internship</strong>; and reading external penetration-test reports sent by clients so you can separate real defects from false positives and close tickets cleanly.</p>
<p><strong>What if you skip proper reporting structure?</strong> Three predictable failures happen immediately:</p>
<ul>
<li><strong>No Executive Summary or business impact:</strong> You paste raw scanner output filled with acronyms. The product manager sees jargon rather than patient-data or billing risk, and pushes every ticket into the backlog indefinitely.</li>
<li><strong>No reproducible steps or after-fix proof:</strong> You write "IDOR found on appointments" with one blurry screenshot. The backend engineer tries once with their own account, gets HTTP 200 (which is expected for their own record), and closes the ticket as <code>Cannot Reproduce</code>.</li>
<li><strong>Unredacted secrets or real user data inside the report:</strong> You paste a live <code>Authorization: Bearer</code> header or real patient allergy notes straight into a Markdown/PDF file and drop it in group chat. The report itself has now created a second security incident.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Executive Summary</span><span class="lz-v">One-page plain-language summary for managers: system scope, overall risk posture, count of Critical/High/Medium findings, honest exploitation status, and release sign-off verdict.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Scope &amp; Methodology</span><span class="lz-v">Exact commit hash or environment tested (e.g., ClinicBook on <code>127.0.0.1</code>), test accounts used (<code>u-an</code>, <code>u-binh</code>, doctor), what was explicitly out of scope, and tools/methods applied.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Severity &amp; Triage Table</span><span class="lz-v">Compact overview table of all findings (<code>F01</code>&ndash;<code>F10</code>) sorted by priority, mapped to <strong>OWASP Top 10:2025</strong> (with 2021 cross-refs), SLA targets, owners, and a separate log for dismissed false positives (<code>FP1</code>, <code>FP2</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Technical Findings &amp; Evidence</span><span class="lz-v">One structured card per finding: affected endpoint/file, severity rationale, <strong>sanitized</strong> before-and-after HTTP proof, three-tier recommendation (immediate, root-cause, systemic), and CI regression test reference.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 5 · Residual Risk &amp; Master Checklist</span><span class="lz-v">Operational follow-up items that code PRs alone cannot finish (rotating leaked keys, auditing historical files/logs, running backup restore drills) plus the full-course checklist sign-off.</span></div>
</div>

<h3>2. The attacker's angle: real incidents where weak reporting amplified damage — and lessons from a real student project</h3>
<p>Attackers love the gap between <em>"someone noticed a bug"</em> and <em>"the organisation tracked, fixed, and verified closure across every affected asset."</em> Several widely documented public incidents illustrate why disciplined reporting is a core engineering control, not paperwork:</p>
<ul>
<li><strong>Equifax (2017 &mdash; <code>CVE-2017-5638</code>, Apache Struts):</strong> Public post-incident investigations documented that although an internal patching alert was circulated and vulnerability scans were run, the patching alert never reached the right owner, the Apache Struts fix was not applied, and the scans failed to detect the unpatched host — leaving the vulnerability exposed on the online credit dispute portal. The reporting lesson is concrete: every finding depends on an accurate <strong>asset/endpoint inventory</strong>, routing alerts to a named <strong>owner</strong>, and verifying closure against the exact deployed host (<a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Lesson 0.9</a>).</li>
<li><strong>Uber (2016 breach, disclosed publicly in 2017):</strong> Public legal and regulatory filings highlighted how concealing a security disclosure outside normal reporting channels compounded legal and organisational harm far beyond the initial technical flaw. The lesson for every developer is non-negotiable: a security report must be <strong>transparent and strictly factual</strong> — never hide findings, never downplay blast radius, and always distinguish clearly between <em>"vulnerability confirmed"</em> and <em>"exploitation in production confirmed."</em></li>
<li><strong>Apache HTTP Server (2021 &mdash; <code>CVE-2021-41773</code> &rarr; <code>CVE-2021-42013</code>) &amp; MOVEit Transfer (2023 &mdash; <code>CVE-2023-34362</code>, Progress Software):</strong> In both cases, initial fixes addressed a narrow trigger while closely related bypasses or sibling SQL-injection paths remained exposed. That is why a strong report never stops at "patch endpoint X"; its recommendation section explicitly calls for <strong>class-level audits</strong> and <strong>automated CI regression tests</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</li>
</ul>

<div class="note-ct"><strong>How a real student production project records security findings honestly (from actual internal bug logs):</strong>
<ul>
<li><strong>Presigned R2 upload &amp; unowned key (14/11/2026):</strong> The issue — two presign flows signing client-declared <code>ContentType</code> directly and a completion endpoint accepting an object key without verifying ownership — was caught while authoring the Object Storage course and reproduced on a local MinIO lab, with <em>no production exploitation observed</em>. Notice two crucial reporting habits: (1) it stated the exact evidence scope instead of falsely claiming "production was hacked," and (2) it explicitly recorded the <strong>residual manual operational task</strong> — active-content files uploaded <em>before</em> 14/11 still sat in the bucket with their old <code>Content-Type</code> and needed a manual prefix audit.</li>
<li><strong>OAuth account merge preserving an unverified password (15/11/2026):</strong> Discovered by reading <code>oauthRegister</code> source code (not observed in production). The report carefully noted: <em>"no signs of exploitation observed (logs not yet checked)."</em> Saying "logs not yet checked" is vastly more honest and useful than falsely writing "zero impact."</li>
<li><strong>Password change not revoking existing REST sessions (15/11/2026):</strong> A real flaw affecting web and mobile apps where incrementing <code>roleVersion</code> was never checked on REST middleware or <code>/auth/refresh</code> (allowing old tokens to stay valid and refresh up to 30 days). The report documented both the 4 fixed enforcement points, the database-backed regression tests, and the expected post-deploy user impact (users with stale tokens on other devices would be signed out once, as intended).</li>
<li><strong>Third-party API key shipped to the browser (02/07/2026):</strong> Documented the root cause (<code>NEXT_PUBLIC_GIPHY_API_KEY</code> baked at build time), the architectural fix (moving behind a backend proxy route), and the operational payoff (key rotation now requires a container restart rather than a full frontend rebuild).</li>
</ul>
</div>

<p>Put those lessons together and you get the five-stage lifecycle that every security finding should travel from discovery to formal sign-off:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Discover &amp; reproduce</span><span class="lz-d">Confirm the flaw with repeatable minimal steps on a local test instance; verify it is not a false positive.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Score with context</span><span class="lz-d">Combine technical exploitability/impact (CVSS concepts) with business context (medical data, billing, public surface) to set Priority &amp; SLA.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Sanitize &amp; write finding</span><span class="lz-d">Mask tokens, API keys, and PII in captured evidence; write immediate, root-cause, and systemic recommendations.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Fix root cause &amp; add CI test</span><span class="lz-d">Patch the shared guard across sibling routes (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">11.2</a>) and lock in a red-to-green regression test (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Retest &amp; ops sign-off</span><span class="lz-d">Re-run the original PoC to capture after-fix proof, complete manual ops tasks (key rotation, historical data/log audit), and close the finding.</span></div>
</div>

<h3>3. Rating severity honestly: technical score + business context + SLA</h3>
<p>When you hand a team ten confirmed vulnerabilities (<code>F01</code>&ndash;<code>F10</code>), the very first question is: <strong>"Which ones stop today's release, and which ones go into next week's sprint?"</strong> Answering that requires distinguishing three closely related terms:</p>
<ul>
<li><strong>Severity (technical + impact rating):</strong> How dangerous is this flaw in this system — <code>Critical</code>, <code>High</code>, <code>Medium</code>, <code>Low</code>, or <code>Informational</code>? Industry reports anchor technical scoring on <strong>CVSS</strong> (<em>Common Vulnerability Scoring System</em>, maintained by FIRST; <strong>CVSS v4.0</strong> is the current specification, while <strong>CVSS v3.1</strong> still appears widely in scanners and CVE feeds), which evaluates <em>Attack Vector</em> (network vs. local), <em>Privileges Required</em> (unauthenticated vs. logged-in), and impact on the <strong>CIA triad</strong> (<em>Confidentiality</em>, <em>Integrity</em>, <em>Availability</em>).</li>
<li><strong>Business Context &amp; Real-World Threat Signals:</strong> Raw CVSS base scores do not know what your database holds or whether attackers are actively exploiting a flaw right now. An IDOR exposing a public nickname is very different from ClinicBook's <code>F03</code> exposing another patient's private allergy note; an SSRF in a hobby app is very different from <code>F07</code> reaching ClinicBook's internal billing service or cloud metadata. Beyond static base scores, modern AppSec teams also check <strong>EPSS</strong> (<em>Exploit Prediction Scoring System</em> — probability a CVE will be exploited in the wild) and the <strong>CISA KEV</strong> catalog (<em>Known Exploited Vulnerabilities</em> — flaws confirmed under active exploitation) when setting <code>P0</code>/<code>P1</code>; interviewers routinely ask how CVSS, EPSS, and KEV work together.</li>
<li><strong>Priority &amp; SLA (Service Level Agreement):</strong> The concrete fix order (<code>P0</code>/<code>P1</code>/<code>P2</code>/<code>P3</code>) and target turnaround window agreed by engineering and security leadership. Priority can be raised by organisational policy or KEV/EPSS urgency without distorting the underlying technical score.</li>
</ul>

<table>
<thead>
<tr><th>Severity</th><th>Priority &amp; Typical SLA</th><th>Decision Criteria (Technical + Context)</th><th>ClinicBook Findings</th></tr>
</thead>
<tbody>
<tr><td><strong>CRITICAL</strong></td><td><code>P0</code> &middot; Immediate / 24h (release blocker)</td><td>Unauthenticated full compromise, database dump, admin takeover, arbitrary server file read, or live paid API key exposed publicly.</td><td><code>F01</code> (SQLi), <code>F02</code> (Stored XSS + no auth), <code>F04</code> (Mass assignment <code>role=admin</code>), <code>F08</code> (Public SMS key), <code>F09</code> (Path traversal reading config)</td></tr>
<tr><td><strong>HIGH</strong></td><td><code>P1</code> &middot; Within 7 days (fix before production launch)</td><td>Cross-patient sensitive medical data access, SSRF to internal billing/metadata, broken session revocation + weak hash, or credentialed CORS reflection.</td><td><code>F07</code> (SSRF internal billing), <code>F03</code> (IDOR medical notes — rated <code>HIGH / P1</code> here; may be escalated to <code>P0</code> by healthcare privacy policy decision), <code>F05</code> (Auth/session), <code>F06</code> (CORS + headers)</td></tr>
<tr><td><strong>MEDIUM</strong></td><td><code>P2</code> &middot; Within 14&ndash;30 days</td><td>Requires additional preconditions (e.g., log access or chained recon) yet weakens defence in depth or accelerates follow-on attacks.</td><td><code>F10</code> (Bearer tokens written to logs + verbose 500 stack trace)</td></tr>
<tr><td><strong>LOW / INFO</strong></td><td><code>P3</code> &middot; Backlog / Documented</td><td>Minimal direct risk, hardening suggestions, or verified false positives logged with clear rationale so future auditors do not re-report them.</td><td><code>FP1</code> (<code>Math.random()</code> spinner color), <code>FP2</code> (Intentional public <code>GET /api/doctors</code>)</td></tr>
</tbody>
</table>
<p><strong>Important standard vs. teaching cutoff:</strong> In official <strong>CVSS (v3.1 and v4.0)</strong>, the standard qualitative bands are <strong>Critical 9.0&ndash;10.0</strong>, <strong>High 7.0&ndash;8.9</strong>, <strong>Medium 4.0&ndash;6.9</strong>, and <strong>Low 0.1&ndash;3.9</strong> (<code>None 0.0</code>). Demo 1 below intentionally uses a custom teaching-model cutoff of <code>&ge; 8.6</code> for <code>CRITICAL</code> (which puts <code>F09</code> at <code>8.6 CRITICAL</code>) purely for classroom illustration — never quote <code>8.6</code> as the official CVSS Critical threshold in exams, audits, or interviews.</p>

<div class="callout warn"><strong>Ethics &amp; safety rule (read before running any demo):</strong> All four scripts in this lesson run strictly locally on your own machine — either offline in Node.js memory/temporary folders or against local mock servers bound exclusively to <code>127.0.0.1</code> (loopback) that shut down inside <code>finally</code>. Never run security probes, evidence scripts, or scanners against any website, school portal, API, or server you do not own or have written authorisation to test.</div>

<p>Let's see how technical scoring and business context combine in code. Notice two helpful JavaScript details in Demo 1: <code>Object.freeze({...})</code> locks the <code>CONTEXT_BONUS</code> lookup table so no code can accidentally mutate scoring weights at runtime, and <code>f.contextFlags.reduce((sum, flag) =&gt; sum + (CONTEXT_BONUS[flag] ?? 0), 0)</code> sums every active context flag cleanly (falling back to <code>0</code> with nullish coalescing <code>??</code> if an unknown flag appears). The scoring formula itself is a <strong>custom teaching formula</strong> (not the official FIRST CVSS mathematical equation): <code>vectorPts</code> gives <code>2.2</code> for <code>network</code> (<code>0.8</code> for <code>local</code>), <code>authPts</code> gives <code>1.4</code> if login is required (<code>2.1</code> if unauthenticated), and <code>impactPts</code> computes <code>(c + i + a) &times; 0.55</code> where each CIA impact is rated <code>0&ndash;3</code>. Try calculating <code>F03</code> (IDOR) by hand: <code>2.2</code> (network) <code>+ 1.4</code> (login required) <code>+ (3 + 2 + 0) &times; 0.55</code> (<code>= 2.75</code>) <code>= 6.35</code>, formatted to <code>6.3</code> by JavaScript's <code>toFixed(1)</code>; adding <code>+1.4</code> (<code>medical_pii_cross_patient</code>) produces <code>7.7</code> (<code>HIGH / P1</code>). In production, use the official FIRST CVSS calculator alongside EPSS, CISA KEV, and your organisation's asset classification policy.</p>
<p>Run Demo 1 on Node 22+ with <code>node chay/sec-11-4-bao-cao/01-severity-context-scorer.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-4-bao-cao/01-severity-context-scorer.mjs</span>
<span class="tok-comment">// Custom teaching model (NOT the official FIRST CVSS equation): combines a simplified</span>
<span class="tok-comment">// technical base score with ClinicBook business context to assign Severity, Priority, and SLA.</span>

const CONTEXT_BONUS = Object.freeze({
  medical_db_access: 1.0,
  medical_pii_cross_patient: 1.4,
  medical_notes_exposed: 0.8,
  doctor_session_hijack: 0.7,
  full_admin_takeover: 1.4,
  internal_billing_network: 1.0,
  cloud_metadata_risk: 0.6,
  direct_billing_abuse: 1.1,
  server_config_read: 1.5,
  medical_receipt_leak: 0.8,
  persistent_account_access: 0.8,
  credential_in_shared_logs: 0.6,
  internet_facing: 0.4,
  cross_origin_data_read: 0.6,
});

function scoreFinding(f) {
  const vectorPts = f.vector === 'network' ? 2.2 : 0.8;
  const authPts = f.authRequired ? 1.4 : 2.1;
  const impactPts = (f.impact.c + f.impact.i + f.impact.a) * 0.55;
  const baseScore = Math.min(10, Number((vectorPts + authPts + impactPts).toFixed(1)));

  const bonus = f.contextFlags.reduce((sum, flag) =&gt; sum + (CONTEXT_BONUS[flag] ?? 0), 0);
  const effectiveScore = Math.min(10, Number((baseScore + bonus).toFixed(1)));

  let severity = 'LOW', priority = 'P3', sla = '30d';
  <span class="tok-comment">// Teaching-model threshold (&gt;= 8.6); official CVSS v3.1/v4.0 Critical starts at 9.0 (High = 7.0-8.9)</span>
  if (effectiveScore &gt;= 8.6) { severity = 'CRITICAL'; priority = 'P0'; sla = '24h'; }
  else if (effectiveScore &gt;= 7.0) { severity = 'HIGH'; priority = 'P1'; sla = '7d'; }
  else if (effectiveScore &gt;= 4.0) { severity = 'MEDIUM'; priority = 'P2'; sla = '14d'; }

  return { ...f, baseScore, bonus: Number(bonus.toFixed(1)), effectiveScore, severity, priority, sla };
}
<span class="tok-comment">// Full finding list (F01-F10 + FP1-FP2) and formatted table printer in chay/sec-11-4-bao-cao/01-severity-context-scorer.mjs</span></code></pre>
<div class="out">=== CLINICBOOK SEVERITY &amp; BUSINESS-CONTEXT SCORING ===
ID  | Base | Context | Final | Severity | Priority | SLA | Finding
----+------+---------+-------+----------+----------+-----+--------------------------------------------------
F01 |  8.7 |    +1.4 |  10.0 | CRITICAL | P0       | 24h | SQL Injection on GET /api/doctors
F02 |  8.2 |    +1.5 |   9.7 | CRITICAL | P0       | 24h | Stored XSS &amp; Missing Auth on GET /doctor/schedule
F04 |  8.0 |    +1.4 |   9.4 | CRITICAL | P0       | 24h | Mass Assignment (role=admin) on PATCH /api/profile
F08 |  7.6 |    +1.5 |   9.1 | CRITICAL | P0       | 24h | Client-Side SMS API Key in /api/public-config
F09 |  6.3 |    +2.3 |   8.6 | CRITICAL | P0       | 24h | Path Traversal on GET /api/receipts
F07 |  6.3 |    +1.6 |   7.9 | HIGH     | P1       | 7d  | SSRF on POST /api/clinic/import-avatar
F03 |  6.3 |    +1.4 |   7.7 | HIGH     | P1       | 7d  | IDOR / BOLA on GET /api/appointments/:id
F05 |  6.9 |    +0.8 |   7.7 | HIGH     | P1       | 7d  | Unrevoked Session + Unsalted SHA-256 Password Hash
F06 |  6.5 |    +0.6 |   7.1 | HIGH     | P1       | 7d  | CORS Reflection with Credentials + Missing Headers
F10 |  6.0 |    +0.6 |   6.6 | MEDIUM   | P2       | 14d | Bearer Token Logged + 500 Stack Trace Exposed

Dismissed as False Positives / Informational (documented, not silently deleted):
  - FP1: Math.random() used for UI loading spinner color -&gt; Non-security UI styling; no token, ID, or cryptographic use.
  - FP2: GET /api/doctors accessible without login -&gt; Public doctor directory is intentional by product spec.

Summary: CRITICAL=5, HIGH=4, MEDIUM=1, LOW=0, FalsePositives=2</div>

<p>Look closely at <code>F09</code> (Path Traversal), <code>F07</code> (SSRF), and <code>F03</code> (IDOR) in that real output: all three started with the exact same teaching base score (<code>6.3</code>) because all three required a logged-in account. Once you add <strong>ClinicBook business context</strong> — reading server configuration files and medical receipts (<code>F09</code>: <code>+2.3 &rarr; 8.6 CRITICAL</code> under our teaching cutoff), reaching the internal billing network and cloud metadata (<code>F07</code>: <code>+1.6 &rarr; 7.9 HIGH</code>), and reading another patient's private allergy history (<code>F03</code>: <code>+1.4 &rarr; 7.7 HIGH / P1</code> in this model; if an organisation's healthcare privacy policy demands immediate response, leadership escalates <code>F03</code> to <code>P0</code> through a priority decision rather than by artificially inflating its technical score) — the remediation queue immediately reflects real-world risk. Also notice that <code>FP1</code> and <code>FP2</code> are <em>documented</em> with a one-line rationale rather than silently deleted, saving the next auditor or reviewer from wasting an hour re-investigating them.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying a scanner's raw severity straight into your report without business context.</strong> Automated scanners routinely rate a missing <code>Permissions-Policy</code> header as "Medium" while ignoring an IDOR on medical records completely, or rate an authenticated SSRF to your internal billing service lower than an unauthenticated reflected header issue. Always explain <em>why</em> a severity was raised or lowered based on what data or privilege is actually reachable in your application.</p></div>

<h3>4. Capturing reproducible evidence without turning your report into a data leak</h3>
<p>Good security evidence obeys two rules at the same time: <strong>(1) another engineer can replay it in under two minutes</strong>, and <strong>(2) if the report leaks, no live credential or real user data is exposed</strong>. Compare these two styles:</p>
<ul>
<li><strong>Weak evidence:</strong> "We tested <code>/api/appointments/102</code> and saw Binh's data. See screenshot." (Which account sent the request? What HTTP status came back? How do we verify after fixing?)</li>
<li><strong>Strong, sanitized evidence:</strong> A minimal <strong>BEFORE vs. AFTER</strong> pair captured against a local test instance using dedicated test accounts (<code>u-an</code>, <code>u-binh</code>), where every bearer token, API key, and private note is passed through a <strong>redaction function</strong> before landing in the report.</li>
</ul>
<p>In Demo 2 below, we launch two local mock ClinicBook servers inside one script — a vulnerable server on <code>127.0.0.1:18581</code> and a hardened server on <code>127.0.0.1:18582</code> — run real HTTP requests for <code>F03</code>, <code>F06</code>, <code>F08</code>, and <code>F10</code>, pass every captured body through <code>redactEvidence()</code>, and programmatically assert <code>rawSecretOrPiiInReport=false</code>. Notice the JavaScript syntax <code>text.replace(/regex/g, (match) =&gt; ...)</code>: passing a callback function to <code>.replace()</code> lets us keep useful diagnostic metadata — such as the secret prefix length (<code>len=30</code>) or note length (<code>len=36</code>) — while stripping the actual sensitive value.</p>
<p>Run Demo 2 on Node 22+ with <code>node chay/sec-11-4-bao-cao/02-evidence-capture-redact.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-4-bao-cao/02-evidence-capture-redact.mjs (core redaction &amp; before/after capture)</span>
<span class="tok-comment">// Starts local vulnerable (127.0.0.1:18581) and hardened (127.0.0.1:18582) servers,</span>
<span class="tok-comment">// captures real BEFORE vs. AFTER HTTP responses, redacts secrets/PII, and closes both in finally.</span>

function redactEvidence(text) {
  return text
    .replace(/Bearer&#92;s+[A-Za-z0-9._~+/=-]+/g, (m) =&gt; &#96;Bearer [REDACTED len=&#36;{m.length - 7}]&#96;)
    .replace(/sms_live_[A-Za-z0-9_]+/g, (m) =&gt; &#96;&#36;{m.slice(0, 12)}...[REDACTED len=&#36;{m.length}]&#96;)
    .replace(/"note":"([^"]+)"/g, (_, note) =&gt; &#96;"note":"[REDACTED_PATIENT_NOTE len=&#36;{note.length}]"&#96;);
}

async function probe(port, path, headers = {}) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{path}&#96;, { headers });
  const body = await res.text();
  return {
    status: res.status,
    headers: {
      acao: res.headers.get('access-control-allow-origin') ?? 'NONE',
      acac: res.headers.get('access-control-allow-credentials') ?? 'NONE',
      nosniff: res.headers.get('x-content-type-options') ?? 'MISSING',
      csp: res.headers.get('content-security-policy') ?? 'MISSING',
    },
    body,
  };
}
<span class="tok-comment">// Full dual-server harness and probe calls in chay/sec-11-4-bao-cao/02-evidence-capture-redact.mjs</span></code></pre>
<div class="out">=== SANITIZED BEFORE vs. AFTER REPORT EVIDENCE (127.0.0.1) ===
[F03 IDOR] BEFORE HTTP 200 body={"id":102,"owner":"u-binh","note":"[REDACTED_PATIENT_NOTE len=36]"}
[F03 IDOR] AFTER  HTTP 403 body={"error":"Forbidden"}
[F06 CORS] BEFORE HTTP 200 ACAO=https://evil-clinic.example ACAC=true nosniff=MISSING CSP=MISSING
[F06 CORS] AFTER  HTTP 200 ACAO=NONE ACAC=NONE nosniff=nosniff CSP=default-src 'self'
[F08 KEY ] BEFORE HTTP 200 body={"clinicName":"ClinicBook","smsApiKey":"sms_live_dem...[REDACTED len=30]"}
[F08 KEY ] AFTER  HTTP 200 body={"clinicName":"ClinicBook","smsEnabled":true}
[F10 ERR ] BEFORE HTTP 500 body={"error":"SQLITE_ERROR: near '''': syntax error","debugAuthHeader":"Bearer [REDACTED len=23]","stack":"Error: SQLITE_ERROR at /srv/clinic/routes/doctors.mjs:42:11"}
[F10 ERR ] AFTER  HTTP 500 body={"error":"Internal server error","errorId":"ERR-4091b2e0"}

Report Redaction Check: rawSecretOrPiiInReport=false</div>

<p>Read those eight lines of evidence. Every single defect is proven beyond doubt — HTTP <code>200 &rarr; 403</code> for IDOR, untrusted <code>ACAO</code> reflected &rarr; <code>NONE</code> plus strict headers for CORS, exposed <code>smsApiKey</code> &rarr; <code>smsEnabled: true</code> for client secret leak, and stack trace + echoed token &rarr; opaque <code>errorId</code> for error handling — while <strong>zero raw tokens, zero full API keys, and zero private patient allergy details</strong> ever enter the report. Two engineering caveats to keep in mind: first, the Bearer regex uses <code>[A-Za-z0-9._~+/=-]+</code> so base64/JWT tokens containing <code>+</code>, <code>/</code>, <code>=</code>, or <code>~</code> are masked completely rather than half-redacted, and for <code>sms_live_</code> keeping the first 12 characters (<code>sms_live_dem</code> from our synthetic <code>sms_live_demo_...</code> key) is intentional <em>only</em> to illustrate showing a non-secret key-type prefix (like <code>sms_live_</code>) — never leave characters from the secret payload itself visible. Second, regex redaction is strictly a <strong>second safety net</strong> and never replaces a manual human review before sharing a report.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — pasting raw tokens, live API keys, or real customer rows into your security report.</strong> Security reports are frequently forwarded to managers, auditors, or Jira boards with broader access than production databases. Always reproduce against synthetic test accounts (<code>u-an</code>/<code>u-binh</code>), mask secrets before pasting HTTP dumps, and run an automated secret check over the finished report file before sharing it.</p></div>

<h3>5. Writing three-tier recommendations and linting the finished report</h3>
<p>The weakest line in beginner security reports is: <em>"Recommendation: Fix SQL injection and validate input."</em> That sentence tells an engineer nothing they did not already know. An actionable recommendation has <strong>three tiers</strong>, so both on-call responders and long-term maintainers know exactly what to do:</p>
<ol>
<li><strong>Immediate containment (hours):</strong> What stops active bleeding right now? (For example, revoking an exposed SMS key, disabling a debug endpoint, or blocking an unauthenticated route at nginx/middleware.)</li>
<li><strong>Root-cause code fix (sprint):</strong> The exact structural change needed in application code — e.g., replacing string concatenation with parameterized queries (<code>?</code> / Prisma), enforcing <code>patient_id = session.userId</code> in the shared data-access layer, or hashing passwords with salted <code>scrypt</code>/<code>argon2</code> (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a>).</li>
<li><strong>Systemic prevention (permanent guardrail):</strong> How do we stop the entire bug class from coming back six months later? Adding a shared middleware/helper, a Semgrep/CodeQL rule (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>), and a CI regression test + role &times; endpoint matrix (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</li>
</ol>

<p>Here is a clean, reusable Markdown template for a single technical finding card that you can copy straight into your SWP391 report or OJT Jira ticket — notice how listing <code>CWE-639</code> and the official FIRST <code>CVSS v3.1</code> vector/score right beside ClinicBook's context-adjusted rating makes the difference between standard technical severity and business-adjusted priority immediately clear (illustrative template; not executed directly):</p>

<pre><code class="language-text">### [F03] IDOR / BOLA on Appointment Read &amp; Note Write
- **CWE:** CWE-639 (Authorization Bypass Through User-Controlled Key)
- **CVSS v3.1 (FIRST reference):** 7.1 High (CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N)
- **Severity / Priority / SLA (ClinicBook model):** HIGH (Teaching Base 6.3 + Medical PII Context +1.4 = 7.7) · P1 · 7 days (P0 priority override optional by healthcare privacy policy)
- **OWASP Top 10:2025:** A01:2025 Broken Access Control
- **Affected Surface:** GET /api/appointments/:id, POST /api/appointments/:id/note (src/routes/appointments.mjs)
- **Exploitation Status:** Confirmed locally on 127.0.0.1; production logs not in scope for this lab
- **Reproducible Evidence (Sanitized):**
  - Request: GET /api/appointments/102 as patient u-an (Authorization: Bearer [REDACTED len=23])
  - Before: HTTP 200 {"id":102,"owner":"u-binh","note":"[REDACTED_PATIENT_NOTE len=36]"}
  - After:  HTTP 403 {"error":"Forbidden"}
- **Recommendations:**
  1. *Immediate:* Enforce ownership middleware on all /api/appointments/:id* routes.
  2. *Root-cause:* Require WHERE id = ? AND patient_id = ? (or verified doctor role) inside shared repository helper.
  3. *Systemic:* Keep the 24-check role x endpoint authorization matrix active in CI (Lesson 11.3).
- **Owner &amp; Verification:** Backend Team · Closed via retest + CI test "F03 IDOR / BOLA" PASS.</code></pre>

<p>Just as we lint code in CI, we can write a tiny <strong>Report Quality Gate</strong> in Node.js to catch missing sections, vague recommendations, and accidentally leaked Bearer tokens <em>before</em> sending a report to your lecturer, manager, or client. Demo 3 generates the full ClinicBook Markdown report inside a temporary OS directory (cleaned up in <code>finally</code>) and compares a weak beginner report against our structured report.</p>
<p>Run Demo 3 on Node 22+ with <code>node chay/sec-11-4-bao-cao/03-report-generator-validator.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-4-bao-cao/03-report-generator-validator.mjs (report quality gate linter)</span>
<span class="tok-comment">// Checks required sections, blocks vague recommendations, and fails if an unredacted Bearer token appears.</span>

function lintReport(markdown) {
  const errors = [];
  const requiredSections = [
    { name: 'Executive Summary', re: /Executive Summary/i },
    { name: 'Scope statement', re: /Scope:/i },
    { name: 'Severity classification', re: /Severity/i },
    { name: 'Sanitized evidence', re: /&#92;[REDACTED/i },
    { name: 'Three-tier recommendation', re: /Root-cause fix/i },
    { name: 'Retest / CI verification', re: /Retest Status|CI Regression Test/i },
    { name: 'Residual risks / follow-up', re: /Residual Risks/i },
  ];

  for (const s of requiredSections) {
    if (!s.re.test(markdown)) errors.push(&#96;Missing section: &#36;{s.name}&#96;);
  }
  if (/Bearer&#92;s+(?!&#92;[REDACTED)[A-Za-z0-9._~+/=-]{8,}/.test(markdown)) {
    errors.push('CRITICAL LEAK: Unredacted Bearer token found inside report text');
  }
  if (/Please fix security issues/i.test(markdown)) {
    errors.push('Vague recommendation: must specify concrete root-cause fix and verification');
  }
  return errors;
}
<span class="tok-comment">// Full ClinicBook Markdown report generator + temp-folder check in chay/sec-11-4-bao-cao/03-report-generator-validator.mjs</span></code></pre>
<div class="out">=== SECURITY REPORT QUALITY GATE ===
Generated report bytes=3559 (temp file cleaned after check)

[CHECK 1] Weak beginner report -&gt; verdict=REJECTED (errors=9)
  - Missing section: Executive Summary
  - Missing section: Scope statement
  - Missing section: Severity classification
  - Missing section: Sanitized evidence
  - Missing section: Three-tier recommendation
  - Missing section: Retest / CI verification
  - Missing section: Residual risks / follow-up
  - CRITICAL LEAK: Unredacted Bearer token found inside report text
  - Vague recommendation: must specify concrete root-cause fix and verification

[CHECK 2] ClinicBook structured report -&gt; verdict=PASS (errors=0)
  - Confirmed findings closed with retest &amp; CI test: 10/10</div>

<p>Notice the negative lookahead regex <code>/Bearer&#92;s+(?!&#92;[REDACTED)[A-Za-z0-9._~+/=-]{8,}/</code> inside <code>lintReport()</code>: <code>(?!&#92;[REDACTED)</code> tells the regex engine "match the word <code>Bearer</code> followed by an 8+ character token ONLY when it is <em>not</em> immediately followed by <code>[REDACTED</code>." In under 25 lines of code, that gate caught all 9 defects present in our sample weak draft — including a leaked token — while confirming our structured ClinicBook report has <code>0</code> lint errors and <code>10/10</code> verified closures. Remember its limits, though: regex linting is only a <strong>second safety net</strong> and never replaces manual review — this rule only checks Bearer tokens of 8+ characters, and the <code>Sanitized evidence</code> check passes as soon as <code>[REDACTED</code> appears once anywhere in the file, so a reviewer must still inspect every evidence block by hand.</p>

<h3>6. The full-course master checklist (Chapters 0&ndash;11) and release sign-off gate</h3>
<p>You have now travelled across the entire Web Security syllabus — from threat modelling in Chapter 0 to breaking, fixing, testing, and reporting on ClinicBook in Chapter 11. The final section of a capstone or pre-release security report is the <strong>Full-Course Master Checklist</strong>: one compact reference you can carry into your SWP391 project, your personal VPS deployment, and your OJT internship to make sure no layer is ever overlooked.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Ch0 &middot; Threat model &amp; safe lab (<a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">0.2</a>)</div><div class="lz-nsub">Define assets, trust boundaries, and attacker goals before writing or auditing code.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ch1 &middot; Injection &amp; path traversal (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3</a>)</div><div class="lz-nsub">Parameterized SQL/ORM queries, no shell interpolation, <code>realpath</code> directory containment.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ch2 &middot; XSS &amp; Content Security Policy (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">2.4</a>)</div><div class="lz-nsub">Context-aware HTML escaping, strict HTML sanitization, safe URLs, and nonced/strict CSP.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ch3 &middot; Access control &amp; DTO allowlists (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">3.4</a>)</div><div class="lz-nsub">Server-side RBAC + per-record ownership checks, strict field allowlists, automated role &times; endpoint matrix.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ch4 &middot; Auth, password hashes &amp; sessions (<a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">4.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2</a>)</div><div class="lz-nsub">Slow salted hashing (<code>argon2</code>/<code>bcrypt</code>/<code>scrypt</code>), <code>HttpOnly</code>/<code>Secure</code>/<code>SameSite</code> cookies, real session revocation &amp; login rate limits.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ch5 &middot; CSRF, exact CORS &amp; headers (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">5.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>)</div><div class="lz-nsub">CSRF tokens + <code>SameSite=Lax</code>, exact Origin allowlist + <code>Vary: Origin</code>, HSTS, <code>nosniff</code>, <code>frame-ancestors</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Ch6 &middot; SSRF, safe uploads &amp; DoS limits (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">6.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">6.2</a>)</div><div class="lz-nsub">Outbound URL allowlists + private IP/DNS checks, server-enforced file MIME/size + object ownership, body/regex limits.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Ch7 &middot; Secrets hygiene &amp; key rotation (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">7.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">7.4</a>)</div><div class="lz-nsub">Zero secrets in Git, Docker layers, CI logs, or <code>NEXT_PUBLIC_*</code>; backend proxy + immediate rotation on exposure.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Ch8 &middot; Supply chain &amp; dependencies (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">8.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">8.3</a>)</div><div class="lz-nsub">Pinned lockfiles, triaged <code>npm audit</code>, Dependabot/Renovate, SBOM generation, minimal dependency surface.</div></div></div>
<div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">Ch9 &middot; Logging, alerts, IR &amp; backups (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">9.3</a>)</div><div class="lz-nsub">Redacted structured logs, opaque 500 error IDs, anomaly detection, incident playbook, tested offline backups.</div></div></div>
<div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">Ch10 &middot; Checklists, scanners &amp; review (<a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>)</div><div class="lz-nsub">Semgrep/CodeQL/ZAP in CI, manual source-to-sink review, false-positive discipline.</div></div></div>
<div class="lz-node"><span class="lz-badge">11</span><div class="lz-nbody"><div class="lz-ntitle">Ch11 &middot; Regression tests &amp; sign-off report (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>, 11.4)</div><div class="lz-nsub">Every fixed bug locked in CI tests, sanitized retest report, operational cleanup verified before release.</div></div></div>
</div>

<p>Use the Master Checklist table below as your release sign-off template — notice how each row links directly to an <strong>OWASP Top 10:2025</strong> category (with 2021 cross-reference where moved) and a concrete way to verify it:</p>

<table>
<thead>
<tr><th>Ch</th><th>Security Domain</th><th>OWASP Top 10:2025</th><th>How to Verify (Command / Evidence)</th><th>ClinicBook Sign-off</th></tr>
</thead>
<tbody>
<tr><td>0</td><td>Threat model &amp; asset inventory</td><td>A06:2025 Insecure Design</td><td>Written STRIDE table + route/asset map (<a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">11.1</a>)</td><td>PASS</td></tr>
<tr><td>1</td><td>SQL/NoSQL/Command injection &amp; Path traversal</td><td>A05:2025 (A03:2021) &amp; A01:2025</td><td>Parameterized query audit + <code>F01</code>/<code>F09</code> regression tests</td><td>PASS</td></tr>
<tr><td>2</td><td>XSS escaping, HTML sanitization &amp; CSP</td><td>A05:2025 (A03:2021)</td><td>Inspect rendered HTML + CSP header + <code>F02</code> test</td><td>PASS</td></tr>
<tr><td>3</td><td>RBAC, IDOR/BOLA &amp; Mass assignment</td><td>A01:2025 Broken Access Control</td><td>24-check role &times; endpoint matrix (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>) + <code>F03</code>/<code>F04</code></td><td>PASS</td></tr>
<tr><td>4</td><td>Password hashing, sessions, JWT &amp; brute force</td><td>A07:2025 &amp; A04:2025</td><td>Verify salted <code>scrypt</code>/<code>argon2</code> + <code>session_version</code> revocation (<code>F05</code>)</td><td>PASS</td></tr>
<tr><td>5</td><td>CSRF, exact CORS, clickjacking &amp; headers</td><td>A02:2025 Security Misconfiguration</td><td><code>curl -I</code> + cross-origin probe verifying <code>ACAO</code>/<code>Vary</code>/headers (<code>F06</code>)</td><td>PASS</td></tr>
<tr><td>6</td><td>SSRF, safe uploads, parsing &amp; DoS limits</td><td>A01:2025 (A10:2021) &amp; A06:2025</td><td>Private-IP/metadata block test (<code>F07</code>) + upload MIME/owner &amp; body-size tests</td><td>PASS</td></tr>
<tr><td>7</td><td>Secrets out of Git, Docker, CI &amp; browser</td><td>A02:2025 &amp; A04:2025</td><td><code>gitleaks</code> scan + <code>F08</code> proxy test + <strong>ops proof of old key revocation</strong></td><td>PASS (after ops rotation)</td></tr>
<tr><td>8</td><td>Supply chain, lockfile &amp; dependency audit</td><td>A03:2025 Supply Chain Failures</td><td><code>npm ci</code> + triaged <code>npm audit</code> + Dependabot/SBOM active</td><td>PASS</td></tr>
<tr><td>9</td><td>Safe logging, error boundaries &amp; backups</td><td>A09:2025 &amp; A10:2025</td><td><code>F10</code> redaction/500 test + <strong>ops proof of old log purge &amp; restore drill</strong></td><td>PASS (after ops drill)</td></tr>
<tr><td>10</td><td>Automated scanners &amp; manual code review</td><td>All categories</td><td>Semgrep/CodeQL/ZAP CI green + false positives logged (<code>FP1</code>, <code>FP2</code>)</td><td>PASS</td></tr>
<tr><td>11</td><td>Regression suite &amp; sanitized security report</td><td>All categories</td><td><code>10/10</code> regression tests green + linted report + ops blockers cleared</td><td>PASS</td></tr>
</tbody>
</table>

<p>Notice the two rows marked <code>ops-manual</code> in Demo 4 below (<code>Ch07</code> key rotation and <code>Ch09</code> pre-fix log purge + offline backup restore drill). This illustrates one of the most important real-world lessons from the student production incidents we studied: <strong>merging a code fix is NOT the end of remediation.</strong> Demo 4 evaluates the 12-chapter checklist gate twice — first right after code merge (when code and CI are green, yet operational blockers hold release sign-off) and second after operational follow-up completes.</p>
<p>Run Demo 4 on Node 22+ with <code>node chay/sec-11-4-bao-cao/04-course-checklist-gate.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-4-bao-cao/04-course-checklist-gate.mjs (sign-off gate evaluator)</span>
<span class="tok-comment">// Evaluates all 12 course chapters (Ch00-Ch11) and blocks sign-off if any ops-manual item is still PENDING.</span>

function evaluateSignOff(label, items) {
  const passed = items.filter((i) =&gt; i.status === 'PASS');
  const pending = items.filter((i) =&gt; i.status !== 'PASS');
  const verdict = pending.length === 0
    ? 'APPROVED FOR RELEASE SIGN-OFF'
    : 'CONDITIONAL HOLD (OPS FOLLOW-UP REQUIRED)';

  console.log(&#96;&#92;n--- &#36;{label} ---&#96;);
  for (const item of items) {
    console.log(&#96;  [&#36;{item.status.padEnd(7)}] &#36;{item.ch} | &#36;{item.owasp.padEnd(12)} | &#36;{item.domain}&#96;);
  }
  console.log(&#96;  =&gt; Score: &#36;{passed.length}/&#36;{items.length} PASS | Pending=&#36;{pending.length} | Verdict: &#36;{verdict}&#96;);
  for (const p of pending) {
    console.log(&#96;     Blocker: &#36;{p.ch} (&#36;{p.type}) -&gt; &#36;{p.proof}&#96;);
  }
}
<span class="tok-comment">// Full 12-chapter checklist and Scenario A / Scenario B runner in chay/sec-11-4-bao-cao/04-course-checklist-gate.mjs</span></code></pre>
<div class="out">=== FULL-COURSE WEB SECURITY MASTER CHECKLIST GATE (CH 0-11) ===

--- Scenario A: After code merge, before operational cleanup ---
  [PASS   ] Ch00 | A06:2025     | Threat Model &amp; Asset Scope
  [PASS   ] Ch01 | A05/A01:2025 | Injection &amp; Path Traversal (F01, F09)
  [PASS   ] Ch02 | A05:2025     | XSS Output Escaping &amp; CSP (F02)
  [PASS   ] Ch03 | A01:2025     | Access Control: IDOR &amp; Mass Assignment (F03, F04)
  [PASS   ] Ch04 | A07/A04:2025 | Auth, Password Hash &amp; Session Revocation (F05)
  [PASS   ] Ch05 | A02:2025     | CSRF, Exact CORS &amp; Security Headers (F06)
  [PASS   ] Ch06 | A01:2025     | SSRF, Uploads &amp; DoS Limits (F07)
  [PENDING] Ch07 | A02:2025     | Secrets Hygiene &amp; Key Rotation (F08)
  [PASS   ] Ch08 | A03:2025     | Supply Chain &amp; Dependency Audit
  [PENDING] Ch09 | A09/A10:2025 | Log Redaction, Error Boundary &amp; Backup Drill (F10)
  [PASS   ] Ch10 | All          | Scanners, Code Review &amp; Security Gate
  [PASS   ] Ch11 | All          | Capstone Regression Tests &amp; Security Report
  =&gt; Score: 10/12 PASS | Pending=2 | Verdict: CONDITIONAL HOLD (OPS FOLLOW-UP REQUIRED)
     Blocker: Ch07 (ops-manual) -&gt; Code moved to proxy; waiting SMS key v1 revocation proof
     Blocker: Ch09 (ops-manual) -&gt; Redaction &amp; errorId pass; waiting pre-fix log purge + restore drill

--- Scenario B: After operational cleanup &amp; retest sign-off ---
  [PASS   ] Ch00 | A06:2025     | Threat Model &amp; Asset Scope
  [PASS   ] Ch01 | A05/A01:2025 | Injection &amp; Path Traversal (F01, F09)
  [PASS   ] Ch02 | A05:2025     | XSS Output Escaping &amp; CSP (F02)
  [PASS   ] Ch03 | A01:2025     | Access Control: IDOR &amp; Mass Assignment (F03, F04)
  [PASS   ] Ch04 | A07/A04:2025 | Auth, Password Hash &amp; Session Revocation (F05)
  [PASS   ] Ch05 | A02:2025     | CSRF, Exact CORS &amp; Security Headers (F06)
  [PASS   ] Ch06 | A01:2025     | SSRF, Uploads &amp; DoS Limits (F07)
  [PASS   ] Ch07 | A02:2025     | Secrets Hygiene &amp; Key Rotation (F08)
  [PASS   ] Ch08 | A03:2025     | Supply Chain &amp; Dependency Audit
  [PASS   ] Ch09 | A09/A10:2025 | Log Redaction, Error Boundary &amp; Backup Drill (F10)
  [PASS   ] Ch10 | All          | Scanners, Code Review &amp; Security Gate
  [PASS   ] Ch11 | All          | Capstone Regression Tests &amp; Security Report
  =&gt; Score: 12/12 PASS | Pending=0 | Verdict: APPROVED FOR RELEASE SIGN-OFF</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — closing a security ticket the moment the developer says "PR merged."</strong> Merging code fixes future requests, not past exposure. If an SMS API key leaked in <code>/api/public-config</code> (<code>F08</code>), merging the proxy route leaves the old <code>v1</code> key usable until you revoke it at the provider. If unsafe HTML/SVG files were uploaded before your upload fix, they remain on object storage until audited. Never sign off a finding until both the <strong>code retest</strong> and any <strong>operational cleanup</strong> have recorded proof.</p></div>

<h3>7. Report done right vs. reports that look complete but fail in practice</h3>
<p>Before submitting a security report for a capstone course, client audit, or OJT sprint review, check your draft against these six common failure patterns:</p>

<table>
<thead>
<tr><th>Looks complete — but fails in practice</th><th>Professional standard (what reviewers expect)</th></tr>
</thead>
<tbody>
<tr><td>Pasting raw PDF/HTML output directly from ZAP or <code>npm audit</code> with dozens of noisy warnings.</td><td>Triaged report separating confirmed findings (<code>F01</code>&ndash;<code>F10</code>) from documented false positives (<code>FP1</code>, <code>FP2</code>), ranked by severity + business context.</td></tr>
<tr><td>Writing "Production was hacked via F03" when you only verified the bug in staging or code review.</td><td>State exact evidence boundaries: "Confirmed in local lab / code review; production logs not yet checked (or no exploitation observed)."</td></tr>
<tr><td>Attaching screenshots with unmasked JWTs, API keys, or real patient emails/notes.</td><td>Sanitize every HTTP dump with <code>[REDACTED len=...]</code> markers and verify <code>rawSecretOrPiiInReport=false</code> before exporting.</td></tr>
<tr><td>Giving one-line advice ("Validate input / Fix XSS").</td><td>Three-tier recommendation: immediate containment, exact root-cause code fix, and systemic prevention (shared guard + CI regression test).</td></tr>
<tr><td>Closing findings on a developer's Slack message ("Fixed!").</td><td>Require after-fix HTTP evidence, commit hash, passing CI regression test ID, and operational cleanup proof (key rotation / historical audit).</td></tr>
<tr><td>Writing only for engineers (no summary) or only for managers (no reproducible steps).</td><td>Layered structure: 1-page Executive Summary up top, reproducible technical cards + full-course Master Checklist below.</td></tr>
</tbody>
</table>

<h3>8. Over in Spring Boot / Java — and advanced reporting workflows (SARIF, VEX, responsible disclosure)</h3>
<p>If you work on a <strong>Spring Boot 3 / Java 21</strong> service during your OJT or backend career (<a href="/courses/spring-boot">Spring Boot course</a>), the reporting rules are identical — and Java lets you enforce redaction right inside your data model. Three quick Java concepts used in the snippet below: a <code>record</code> is a concise <strong>immutable data class</strong> (Java automatically generates its fields and getters); a <strong>compact constructor</strong> (<code>public SecurityFindingReport { ... }</code> without repeating parameter names) runs validation automatically whenever the object is constructed; and <code>Pattern.compile(...)</code> compiles a regex once (just like <code>/.../</code> in JavaScript), while <code>matcher(text).find()</code> checks for a partial match anywhere inside <code>text</code> (like <code>regex.test(text)</code> in JavaScript). <em>(Illustrative snippet — not compiled or executed in this Node.js lesson; applies the same redaction gate as Demo 2 and Demo 3 above.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3 / Java 21 report evidence model (not executed in this lesson)</span>
import java.util.regex.Pattern;

public record SecurityFindingReport(
    String id,
    String severity,
    String owaspCategory,
    String sanitizedBefore,
    String sanitizedAfter,
    String regressionTestName
) {
  private static final Pattern RAW_BEARER =
      Pattern.compile("Bearer&#92;&#92;s+(?!&#92;&#92;[REDACTED)[A-Za-z0-9._~+/=-]{8,}");

  <span class="tok-comment">// Compact constructor: rejects any report entry that leaks an unredacted Bearer token</span>
  public SecurityFindingReport {
    if (sanitizedBefore == null || sanitizedAfter == null) {
      throw new IllegalArgumentException("Both before and after retest evidence are required");
    }
    if (RAW_BEARER.matcher(sanitizedBefore).find() || RAW_BEARER.matcher(sanitizedAfter).find()) {
      throw new IllegalArgumentException("Unredacted Bearer token detected in security report evidence");
    }
  }
}</code></pre>

<p>Once you master the fundamentals, three advanced reporting formats show up regularly in modern engineering teams and AppSec interviews:</p>
<ul>
<li><strong>SARIF (<em>Static Analysis Results Interchange Format</em>):</strong> An OASIS JSON standard emitted by Semgrep, CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>), and Java tools like SpotBugs/FindSecBugs. Uploading a <code>.sarif</code> artifact in GitHub Actions displays findings directly on pull request diff lines and tracks closure automatically across commits (<a href="/courses/devsecops">DevSecOps course</a>).</li>
<li><strong>VEX (<em>Vulnerability Exploitability eXchange</em>):</strong> A companion document to an SBOM (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>) that records machine-readable justifications for why a known library CVE is <code>not_affected</code> in your app (e.g., vulnerable code path unreachable) — saving your team from answering the same client audit question every quarter.</li>
<li><strong>Coordinated Vulnerability Disclosure (CVD) &amp; <code>SECURITY.md</code>:</strong> Publishing a <code>SECURITY.md</code> file at the root of your repository gives ethical researchers a private email or GitHub Security Advisory link to report bugs safely, along with your expected response timeline, instead of opening a public issue that alerts attackers first.</li>
</ul>

<h3>9. How teams do this at work</h3>
<p>In a real software company (including outsourcing and product teams like FPT Software), a security report moves through a clear operational workflow:</p>
<ul>
<li><strong>Report intake &amp; access control:</strong> External pentest PDFs or internal AppSec reports are stored in an access-controlled workspace (not public Google Drive links or general chat channels) because an unpatched report is a blueprint for attackers.</li>
<li><strong>Triage meeting (Security + Tech Lead + PM):</strong> Every finding gets a Jira or GitHub Security Advisory ticket linked to the report ID (<code>F01</code>&ndash;<code>F10</code>), a business-adjusted Priority/SLA (<code>P0</code>/<code>P1</code>/<code>P2</code>), and a single owner. Disputed items are challenged respectfully with code or runtime proof — never ignored silently.</li>
<li><strong>Evidence-driven closure:</strong> Engineers link three artifacts on the ticket before moving it to <em>Ready for Retest</em>: (1) the fix PR / commit hash, (2) the passing CI regression test (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>), and (3) operational follow-up tickets if secrets or historical data were exposed (<a href="/courses/incident-response">Incident Response course</a>).</li>
<li><strong>Legal &amp; compliance awareness:</strong> When a system handles medical records, payment data, or personal data, accurate incident and security reporting is also a regulatory obligation (<a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law course</a>). Clear timelines, honest scope statements, and documented retests protect both users and the engineering team.</li>
</ul>

<h3>10. What interviewers will ask</h3>
<ul>
<li><strong>Q1: Two vulnerabilities have the exact same CVSS base score of 7.5 — one is on an internal admin-only analytics tool, and the other is on a public patient-booking API. Which do you fix first, and how do you justify it in a report?</strong><br><em>Short answer:</em> Fix the public patient-booking API first. Explain that CVSS base score measures technical characteristics in isolation; remediation priority combines base score with <strong>environmental/business context</strong> — internet exposure, data sensitivity (medical PII), and blast radius — so the public patient API gets <code>P0</code> while the internal admin tool gets a lower priority with documented compensating controls (VPN/network isolation).</li>
<li><strong>Q2: A pentester's report marks a finding as "High", but after checking the code you believe it is a false positive (or actually "Low"). How do you handle it?</strong><br><em>Short answer:</em> Never delete or silently ignore the item. Reproduce the tester's exact steps, gather concrete evidence (source code path, runtime HTTP response, or compensating control such as server-side authorization or non-security context like <code>FP1</code>/<code>FP2</code>), and reply calmly with a documented rationale so both sides agree on reclassifying it as False Positive or Accepted/Downgraded Risk.</li>
<li><strong>Q3: A developer tells you "I fixed the Critical IDOR and merged the PR." Is that enough to mark the finding Closed in the security report?</strong><br><em>Short answer:</em> No. Closing a security finding requires (1) verifying the fix addresses the root cause and sibling routes (not a band-aid), (2) independent retest evidence showing the original attack payload now returns <code>403</code> while legitimate access still works, (3) an automated CI regression test so it cannot come back, and (4) completion of any operational follow-up such as rotating exposed secrets or auditing pre-fix records/logs.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-11-4-bao-cao/01-severity-context-scorer.mjs</code> and inspect how <code>F09</code>, <code>F07</code>, and <code>F03</code> diverge from the same <code>6.3</code> teaching base score once business context is applied. In a scratch copy, try adding a healthcare compliance flag worth at least <code>+0.9</code> to <code>F03</code> (pushing its teaching-model score from <code>7.7</code> to <code>&ge; 8.6</code>) to see it flip from <code>HIGH / P1 (7d)</code> to <code>CRITICAL / P0 (24h)</code> — or add a separate policy-override rule that promotes <code>F03</code> to <code>P0</code> while keeping its severity at <code>HIGH</code>.</li>
<li>Run <code>node chay/sec-11-4-bao-cao/02-evidence-capture-redact.mjs</code> and examine each <code>BEFORE</code> vs. <code>AFTER</code> line for <code>F03</code>, <code>F06</code>, <code>F08</code>, and <code>F10</code>. Confirm the final check prints <code>rawSecretOrPiiInReport=false</code>.</li>
<li>Run <code>node chay/sec-11-4-bao-cao/03-report-generator-validator.mjs</code> to watch the report quality gate reject the weak beginner report (9 errors, including an unredacted Bearer token) and pass the ClinicBook report (0 errors). Then inspect <code>lintReport()</code> and add one extra rule that rejects any report still containing an unredacted <code>sms_live_</code> key.</li>
<li>Run <code>node chay/sec-11-4-bao-cao/04-course-checklist-gate.mjs</code> and compare Scenario A (<code>10/12 PASS &rarr; CONDITIONAL HOLD</code>) with Scenario B (<code>12/12 PASS &rarr; APPROVED FOR RELEASE SIGN-OFF</code>). Adapt the 12-row Master Checklist to your own capstone project (SWP391 or personal app) ahead of <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">Lab 11.5</a>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts run cleanly with exit code <code>0</code>, Demo 2 confirms <code>rawSecretOrPiiInReport=false</code>, Demo 3 passes the structured report with <code>errors=0</code> (and your extra <code>sms_live_</code> rule catches a test leak), and you have a drafted 12-chapter checklist table for your own project.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Executive Summary</span><span class="v">The plain-language opening section of a security report that translates technical findings into business risk, release readiness, and residual exposure for non-technical decision-makers.</span></div>
<div class="kv"><span class="k">CVSS (Common Vulnerability Scoring System)</span><span class="v">An open industry framework (maintained by FIRST) for scoring the technical severity of vulnerabilities from 0.0 to 10.0, which should be paired with business context when setting fix priority.</span></div>
<div class="kv"><span class="k">SLA (Service Level Agreement)</span><span class="v">The agreed maximum time window to remediate a finding based on its priority (for example, 24 hours for P0 Critical, 7 days for P1 High).</span></div>
<div class="kv"><span class="k">PoC (Proof of Concept)</span><span class="v">Minimal, repeatable steps and sanitized request/response evidence proving that a vulnerability exists before fixing and is blocked after fixing.</span></div>
<div class="kv"><span class="k">Redaction</span><span class="v">Masking or removing sensitive values (Bearer tokens, API keys, passwords, patient PII) from logs and reports while keeping safe diagnostic metadata like length or prefix.</span></div>
<div class="kv"><span class="k">Three-tier recommendation</span><span class="v">Actionable remediation guidance split into immediate containment, root-cause code fix, and systemic prevention (shared guards + CI tests).</span></div>
<div class="kv"><span class="k">Retest &amp; Sign-off</span><span class="v">Independent re-verification of the original exploit path after a fix deploys — plus confirmation of operational cleanup — before marking a finding Closed.</span></div>
<div class="kv"><span class="k">Residual Risk</span><span class="v">Risk that remains after code fixes merge (such as unrotated leaked keys, historical files uploaded before a patch, or intentionally accepted low-severity trade-offs) and must be tracked explicitly.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A security report bridges two audiences: a concise <strong>Executive Summary</strong> for decision-makers and reproducible, sanitized <strong>Technical Findings</strong> for engineers.</li>
<li>Never rely on a raw scanner score alone: combine technical exploitability/impact (CVSS concepts) with <strong>business context</strong> (medical PII, billing, internet exposure) to set Priority (<code>P0</code>/<code>P1</code>/<code>P2</code>) and SLA.</li>
<li>Every finding needs <strong>before-and-after evidence</strong> captured on test accounts and scrubbed by a redaction gate so the report itself never leaks live tokens, API keys, or user data.</li>
<li>Write <strong>three-tier recommendations</strong> (immediate containment, root-cause fix, systemic CI guardrail) and document dismissed false positives transparently rather than deleting them.</li>
<li>Merging a PR is not closure: sign off against the <strong>12-chapter Master Checklist</strong> only after independent retest, passing CI regression tests, and manual operational cleanup (key rotation, historical log/file audit, backup drill) all pass.</li>
<li>Next up: put all four skills of Chapter 11 together — hunting, fixing, testing, and reporting — in <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">Lab 11.5</a>.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-3-test">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 11.3 — Regression tests so they never return</span><span class="lc-sub">Review the 10-test ClinicBook regression suite and 24-check authorization matrix referenced in our report sign-off.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Lesson 11.5 — Chapter 11 Lab &amp; Capstone Milestone</span><span class="lc-sub">Apply the complete find-fix-test-report cycle and 12-chapter checklist to your own capstone project.</span></span>
</a>
<a class="link-card" href="/courses/incident-response">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Course: Incident Response &amp; SRE On-call</span><span class="lc-sub">Go deeper into blameless postmortems, incident timelines, operational containment, and stakeholder communication.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 Official Reference</span><span class="lc-sub">Verify the exact A01:2025&ndash;A10:2025 category names and definitions used in your security reports and Master Checklist.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-61 Rev. 3 — Incident Response &amp; Risk Management</span><span class="lc-sub">Official NIST guidance on documenting findings, triage prioritization, evidence handling, and post-incident lessons learned.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Practical guidance on writing factual, blameless technical reports that drive systemic fixes rather than finger-pointing.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · Dự án cuối khoá: phá rồi vá một ứng dụng</span>
<h2>Bản vá chỉ thật sự trọn vẹn khi người quyết định hiểu rõ rủi ro và kỹ sư chứng minh được lỗ đã đóng</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Bài 11.1</a>, bạn đã tìm ra đủ 10 lỗ hổng cài sẵn (<code>F01</code>&ndash;<code>F10</code>) trên ứng dụng <strong>ClinicBook</strong>; ở <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>, bạn thay các bản vá tạm bằng sửa tận gốc; và ở <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>, bạn khoá chặt mọi bản vá bằng bộ test hồi quy chạy tự động trong CI. Thế nhưng trong mọi đội kỹ thuật thật — cũng như buổi bảo vệ đồ án tốt nghiệp — công việc bảo mật chưa hề khép lại cho tới khi bạn ghi lại đầy đủ trong một <strong>báo cáo bảo mật (security report)</strong> rõ ràng và trung thực. Trong bài này, bạn sẽ học cách chấm <strong>mức độ nghiêm trọng (severity)</strong> gắn ngữ cảnh nghiệp vụ, thu thập <strong>bằng chứng (evidence)</strong> tái hiện trước/sau khi vá mà không làm lộ bí mật, viết <strong>khuyến nghị ba tầng (three-tier recommendations)</strong> để lập trình viên làm được ngay, và ký duyệt dự án bằng <strong>Checklist tổng kết cả khoá (Chương 0&ndash;11)</strong>.</p>

<h3>1. Hồ sơ nghiệm thu phòng cháy phòng khám — vì sao tìm và vá xong vẫn chưa đủ nếu thiếu báo cáo</h3>
<p>Hãy quay lại hình ảnh toà nhà phòng khám từ <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Bài 11.1</a>. Giả sử thanh tra phòng cháy chữa cháy đi một vòng, phát hiện 10 chỗ hở điện và cửa thoát hiểm bị khoá, chỉ đứng ngoài hành lang dặn miệng anh thợ điện "sửa mấy cái cầu dao đi nhé" rồi ra về mà không lập biên bản nghiệm thu. Một tháng sau, khi giám đốc phòng khám hỏi "Toà nhà đã đủ an toàn để khai trương chưa?", không ai biết phòng nào đã kiểm, dây điện sau quầy lễ tân đã thay thật hay chưa, và mấy bình chữa cháy hết hạn trong kho đã được đổi mới chưa. Tệ hơn nữa, hãy tưởng tượng người thanh tra kẹp luôn bản sao chìa khoá kho thuốc lên trang bìa biên bản rồi gửi ảnh chụp qua nhóm chat công ty.</p>
<p>Một <strong>báo cáo đánh giá bảo mật (security assessment report)</strong> chuyên nghiệp phục vụ đồng thời hai nhóm người đọc hoàn toàn khác nhau trong cùng một tài liệu:</p>
<ul>
<li><strong>Người ra quyết định (PM, Tech Lead, giảng viên hội đồng, khách hàng):</strong> Họ đọc trang đầu tiên — <strong>Tóm tắt điều hành (Executive Summary)</strong> — để trả lời ba câu hỏi trong hai phút: <em>Hệ thống đang hở tới đâu? Lỗ nào bắt buộc vá trước khi phát hành? Rủi ro tồn dư nào còn lại?</em></li>
<li><strong>Kỹ sư thực thi (Backend, Frontend, DevOps, QA):</strong> Họ đọc mục <strong>Chi tiết phát hiện kỹ thuật (Technical Findings)</strong> để tái hiện đúng lỗi trên máy cục bộ, áp bản sửa tận gốc lên cả các tuyến anh em, gắn test hồi quy, và chứng minh lỗi đã đóng khi kiểm tra lại (retest).</li>
</ul>
<p>Bạn sẽ dùng thẳng kỹ năng này trong ba tình huống rất thật: nộp phụ lục kiểm toán bảo mật chuyên nghiệp cho buổi bảo vệ đồ án nhóm <strong>SWP391</strong>; viết ticket bảo mật rõ ràng trên Jira/GitHub khi đi thực tập <strong>OJT</strong> ở công ty phần mềm; và đọc báo cáo kiểm thử xâm nhập (pentest report) do khách hàng hoặc đội AppSec gửi sang để lọc dương tính giả, vá đúng gốc và đóng ticket gọn gàng.</p>
<p><strong>Nếu bỏ qua cấu trúc báo cáo chuẩn thì sao?</strong> Ba rắc rối quen thuộc sẽ xảy ra ngay lập tức:</p>
<ul>
<li><strong>Thiếu Tóm tắt điều hành và tác động nghiệp vụ:</strong> Bạn dán nguyên bảng cảnh báo toàn chữ viết tắt từ công cụ quét. PM chỉ thấy thuật ngữ lạ chứ không thấy nguy cơ lộ hồ sơ bệnh nhân hay bị đốt tiền SMS, thế là đẩy toàn bộ sang backlog chờ vô thời hạn.</li>
<li><strong>Thiếu bước tái hiện và bằng chứng sau khi vá:</strong> Bạn ghi một câu "Có lỗi IDOR ở lịch hẹn" kèm một ảnh chụp màn hình mờ. Dev backend thử gọi API bằng chính tài khoản của họ, thấy HTTP 200 (đúng cho lịch của họ), rồi đóng ticket với lý do <code>Cannot Reproduce</code> (không tái hiện được).</li>
<li><strong>Chưa che bí mật hoặc dữ liệu người dùng thật trong báo cáo:</strong> Bạn chép nguyên header <code>Authorization: Bearer</code> đang sống hoặc ghi chú dị ứng thật của bệnh nhân vào tệp Markdown/PDF rồi gửi qua chat/email. Chính tệp báo cáo lúc đó trở thành vụ rò rỉ dữ liệu thứ hai.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Tóm tắt điều hành</span><span class="lz-v">Một trang ngắn bằng ngôn ngữ dễ hiểu cho quản lý: phạm vi hệ thống, bức tranh rủi ro tổng thể, số lượng lỗi Critical/High/Medium, trạng thái khai thác trung thực và kết luận có đủ điều kiện phát hành hay chưa.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Phạm vi &amp; Phương pháp</span><span class="lz-v">Ghi rõ phiên bản/commit và môi trường đã kiểm (vd ClinicBook trên <code>127.0.0.1</code>), các tài khoản thử (<code>u-an</code>, <code>u-binh</code>, bác sĩ), phần nằm ngoài phạm vi, và các kỹ thuật/công cụ đã dùng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Bảng Mức độ &amp; Phân loại</span><span class="lz-v">Bảng tổng quan mọi phát hiện (<code>F01</code>&ndash;<code>F10</code>) xếp theo mức ưu tiên, ánh xạ <strong>OWASP Top 10:2025</strong> (kèm mã năm 2021 ở mục đã đổi), hạn SLA, người phụ trách, cộng một mục riêng ghi các dương tính giả đã loại (<code>FP1</code>, <code>FP2</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Chi tiết phát hiện &amp; Bằng chứng</span><span class="lz-v">Mỗi lỗ hổng một thẻ chuẩn: endpoint/tệp bị ảnh hưởng, lý do chấm mức độ, bằng chứng HTTP trước/sau <strong>đã che nhạy cảm</strong>, khuyến nghị ba tầng (ngắn hạn, tận gốc, hệ thống) và mã test hồi quy CI.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 · Rủi ro tồn dư &amp; Checklist cả khoá</span><span class="lz-v">Danh sách việc vận hành mà riêng PR mã nguồn chưa làm xong (xoay khoá bị lộ, rà tệp/log cũ trước ngày vá, diễn tập khôi phục sao lưu) cùng bảng ký duyệt Checklist Chương 0&ndash;11.</span></div>
</div>

<h3>2. Góc kẻ xấu: sự cố thật khi báo cáo yếu làm nặng thêm hậu quả — và bài học từ dự án sinh viên thật</h3>
<p>Kẻ tấn công luôn khai thác đúng khoảng trống nằm giữa câu <em>"đã có người thấy lỗi"</em> và <em>"cả đội đã theo dõi, vá tận gốc và xác minh đóng trên mọi tài sản liên quan."</em> Nhiều sự cố công khai nổi tiếng cho thấy viết báo cáo kỷ luật là một chốt bảo vệ kỹ thuật thật sự, không phải giấy tờ hình thức:</p>
<ul>
<li><strong>Equifax (2017 &mdash; <code>CVE-2017-5638</code>, Apache Struts):</strong> Các báo cáo điều tra công khai sau sự cố chỉ ra rằng dù đã có thông báo nội bộ và đã chạy quét lỗ hổng, cảnh báo vá không tới đúng người phụ trách, bản vá Apache Struts không được áp dụng, và lượt quét không phát hiện được hệ thống chưa vá — nên lỗ vẫn còn mở trên cổng khiếu nại/tranh chấp tín dụng (dispute portal) trực tuyến. Bài học nằm ở <strong>kiểm kê tài sản (asset inventory)</strong> chính xác, chuyển cảnh báo cho đúng <strong>người phụ trách</strong>, và xác minh đóng trên đúng máy chủ đang chạy (<a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bài 0.9</a>).</li>
<li><strong>Uber (sự cố năm 2016, công bố năm 2017):</strong> Các hồ sơ điều tra và pháp lý công khai cho thấy việc xử lý phát hiện bảo mật bên ngoài quy trình báo cáo minh bạch làm hậu quả pháp lý và uy tín nặng nề hơn rất nhiều so với bản thân lỗi kỹ thuật ban đầu. Bài học bắt buộc cho lập trình viên: báo cáo bảo mật phải <strong>minh bạch và đúng sự thật tuyệt đối</strong> — không giấu lỗi, không tô hồng phạm vi ảnh hưởng, và luôn tách bạch <em>"đã xác nhận lỗ hổng"</em> với <em>"đã xác nhận bị khai thác trên production."</em></li>
<li><strong>Apache HTTP Server (2021 &mdash; <code>CVE-2021-41773</code> &rarr; <code>CVE-2021-42013</code>) &amp; MOVEit Transfer (2023 &mdash; <code>CVE-2023-34362</code>, Progress Software):</strong> Ở cả hai vụ việc, đợt vá đầu tiên chỉ chặn một mẫu đầu vào hẹp trong khi biến thể vượt rào hoặc tuyến SQL injection anh em vẫn còn hở. Vì thế, một báo cáo tốt không bao giờ dừng ở "vá endpoint X"; phần khuyến nghị phải yêu cầu <strong>rà cả lớp lỗi tương tự</strong> và gắn <strong>test hồi quy tự động trong CI</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</li>
</ul>

<div class="note-ct"><strong>Cách một dự án sinh viên thật ghi nhận phát hiện bảo mật trung thực (trích từ sổ lỗi nội bộ thực tế):</strong>
<ul>
<li><strong>Tải lên qua URL ký sẵn R2 &amp; nhận key của người khác (14/11/2026):</strong> Lỗi gồm hai luồng ký sẵn lấy nguyên <code>ContentType</code> do client khai báo và tuyến <code>complete</code> chấp nhận key không kiểm chủ sở hữu — được phát hiện trong lúc soạn khoá Object Storage và tái hiện trên MinIO lab cục bộ, <em>chưa thấy khai thác trên production</em>. Hãy nhìn hai thói quen báo cáo chuẩn: (1) ghi đúng phạm vi xác minh thay vì phóng đại thành "đã bị hack trên prod", và (2) ghi rõ <strong>việc tay tồn dư (residual manual ops)</strong>: tệp nội dung chủ động tải lên <em>trước</em> ngày 14/11 vẫn còn nằm trên bucket với kiểu cũ nên cần rà lại theo tiền tố.</li>
<li><strong>Gộp tài khoản OAuth giữ lại mật khẩu cũ chưa xác thực (15/11/2026):</strong> Phát hiện khi đọc mã nguồn <code>oauthRegister</code> (chưa xảy ra thật). Ghi chú nêu thẳng: <em>"không thấy dấu hiệu bị khai thác (chưa kiểm log)."</em> Nói thật "chưa kiểm log" chuyên nghiệp và an toàn hơn rất nhiều so với tự đoán "không ảnh hưởng gì".</li>
<li><strong>Đổi mật khẩu không thu hồi phiên REST cũ (15/11/2026):</strong> Lỗi thật trên web và các app dùng chung: mọi đường đổi mật khẩu đã tăng <code>roleVersion</code> nhưng middleware REST và <code>/auth/refresh</code> chưa đối chiếu, khiến token cũ vẫn dùng và gia hạn được tới 30 ngày. Báo cáo sửa lỗi ghi đủ 4 chốt đã vá, tên các tệp test CSDL chứng minh token cũ chết, và cả tác động mong đợi sau khi deploy (người từng đổi mật khẩu mà còn token cũ ở máy khác sẽ bị đăng xuất một lần đúng ý đồ).</li>
<li><strong>Khoá API bên thứ ba lộ xuống trình duyệt (02/07/2026):</strong> Ghi rõ nguyên nhân gốc (<code>NEXT_PUBLIC_GIPHY_API_KEY</code> đóng cứng lúc build), cách sửa kiến trúc (chuyển qua tuyến proxy backend), và lợi ích vận hành (xoay khoá chỉ cần khởi động lại container, không cần build lại frontend).</li>
</ul>
</div>

<p>Gom những bài học đó lại, ta có vòng đời 5 bước mà mọi phát hiện bảo mật phải đi qua từ lúc tìm ra đến khi ký đóng chính thức:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm &amp; tái hiện</span><span class="lz-d">Xác nhận lỗ hổng bằng các bước tối giản lặp lại được trên bản thử cục bộ; kiểm kỹ để không báo nhầm dương tính giả.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chấm mức độ kèm ngữ cảnh</span><span class="lz-d">Kết hợp độ dễ khai thác/tác động kỹ thuật (tư duy CVSS) với ngữ cảnh nghiệp vụ (dữ liệu y tế, thanh toán, mở ra Internet) để chốt Ưu tiên &amp; SLA.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Che nhạy cảm &amp; viết thẻ lỗi</span><span class="lz-d">Che token, khoá API và dữ liệu cá nhân trong bằng chứng; viết khuyến nghị 3 tầng (ngắn hạn, tận gốc, hệ thống).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa tận gốc &amp; gắn test CI</span><span class="lz-d">Vá bằng lớp bảo vệ dùng chung cho cả các tuyến anh em (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">11.2</a>) và khoá bằng test hồi quy đỏ-sang-xanh (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm lại &amp; ký duyệt vận hành</span><span class="lz-d">Chạy lại đúng PoC ban đầu để lấy bằng chứng sau khi vá, hoàn tất việc tay (xoay khoá, rà log/tệp cũ), rồi mới đóng phát hiện.</span></div>
</div>

<h3>3. Chấm mức độ nghiêm trọng cho đúng: điểm kỹ thuật + ngữ cảnh nghiệp vụ + SLA</h3>
<p>Khi bạn đưa cho cả đội danh sách 10 lỗ hổng đã xác nhận (<code>F01</code>&ndash;<code>F10</code>), câu hỏi đầu tiên họ hỏi luôn là: <strong>"Lỗ nào phải dừng phát hành để vá ngay hôm nay, lỗ nào xếp sang sprint tuần sau?"</strong> Để trả lời rành mạch, bạn cần phân biệt ba khái niệm hay bị đánh đồng:</p>
<ul>
<li><strong>Mức độ nghiêm trọng (Severity):</strong> Thang đánh giá độ nguy hiểm — <code>Critical</code> (Nghiêm trọng), <code>High</code> (Cao), <code>Medium</code> (Trung bình), <code>Low</code> (Thấp) hoặc <code>Informational</code> (Thông tin). Trong ngành, điểm kỹ thuật dựa trên chuẩn <strong>CVSS</strong> (<em>Common Vulnerability Scoring System</em> — Hệ thống chấm điểm lỗ hổng chung, do FIRST duy trì; <strong>CVSS v4.0</strong> là phiên bản hiện hành, trong khi <strong>CVSS v3.1</strong> vẫn xuất hiện phổ biến trên nhiều máy quét và hồ sơ CVE), xét <em>Đường tấn công (Attack Vector)</em> (qua mạng hay cục bộ), <em>Quyền yêu cầu (Privileges Required)</em> (chưa cần đăng nhập hay phải đăng nhập), và tác động lên <strong>bộ ba CIA</strong>: <em>Tính bí mật (Confidentiality)</em>, <em>Tính toàn vẹn (Integrity)</em>, <em>Tính sẵn sàng (Availability)</em>.</li>
<li><strong>Ngữ cảnh nghiệp vụ &amp; Tín hiệu khai thác thực tế:</strong> Điểm CVSS nền không biết cơ sở dữ liệu của bạn chứa gì hay kẻ xấu có đang khai thác lỗ hổng ngoài thực tế hay không. Một lỗi IDOR làm lộ biệt danh công khai khác hoàn toàn với <code>F03</code> của ClinicBook làm lộ ghi chú dị ứng thuốc riêng tư của bệnh nhân khác; một lỗi SSRF ở web cá nhân rỗng khác hoàn toàn với <code>F07</code> chạm vào dịch vụ thanh toán nội bộ hoặc metadata đám mây. Ngoài điểm kỹ thuật, các công ty còn xét thêm <strong>EPSS</strong> (<em>Exploit Prediction Scoring System</em> — xác suất CVE bị khai thác ngoài thực tế) và danh mục <strong>CISA KEV</strong> (<em>Known Exploited Vulnerabilities</em> — các lỗ hổng đã xác nhận đang bị khai thác thật) khi xếp <code>P0</code>/<code>P1</code>; đây là câu hỏi phỏng vấn AppSec rất hay gặp.</li>
<li><strong>Độ ưu tiên &amp; SLA (Service Level Agreement — cam kết thời hạn xử lý):</strong> Thứ tự làm thật sự (<code>P0</code>/<code>P1</code>/<code>P2</code>/<code>P3</code>) kèm hạn chót khắc phục mà đội kỹ thuật và quản lý đã thống nhất. Tổ chức có thể nâng ưu tiên bằng quyết định chính sách hoặc tín hiệu KEV/EPSS mà không cần bóp méo điểm kỹ thuật nền.</li>
</ul>

<table>
<thead>
<tr><th>Mức độ (Severity)</th><th>Ưu tiên &amp; SLA gợi ý</th><th>Tiêu chí phân loại (Kỹ thuật + Ngữ cảnh)</th><th>Ánh xạ trên ClinicBook</th></tr>
</thead>
<tbody>
<tr><td><strong>CRITICAL</strong></td><td><code>P0</code> &middot; Vá ngay / 24 giờ (chặn phát hành)</td><td>Chiếm quyền toàn bộ không cần đăng nhập, đổ cơ sở dữ liệu, leo quyền admin, đọc tệp cấu hình máy chủ, hoặc lộ khoá API tính phí ra công khai.</td><td><code>F01</code> (SQLi), <code>F02</code> (Stored XSS + thiếu auth), <code>F04</code> (Mass assignment <code>role=admin</code>), <code>F08</code> (Lộ khoá SMS), <code>F09</code> (Path traversal đọc cấu hình)</td></tr>
<tr><td><strong>HIGH</strong></td><td><code>P1</code> &middot; Trong 7 ngày (vá trước khi lên production)</td><td>Đọc trộm hồ sơ y tế bệnh nhân khác, SSRF vào mạng thanh toán nội bộ/metadata, không thu hồi phiên + băm yếu, hoặc CORS phản chiếu kèm credentials.</td><td><code>F07</code> (SSRF thanh toán nội bộ), <code>F03</code> (IDOR hồ sơ y tế — xếp <code>HIGH / P1</code> trong mô hình này; có thể nâng ưu tiên lên <code>P0</code> theo quyết định chính sách dữ liệu sức khoẻ), <code>F05</code> (Xác thực/phiên), <code>F06</code> (CORS + header)</td></tr>
<tr><td><strong>MEDIUM</strong></td><td><code>P2</code> &middot; Trong 14&ndash;30 ngày</td><td>Cần điều kiện bổ sung (vd có quyền đọc log hoặc kết hợp trinh sát), nhưng làm suy yếu phòng thủ nhiều lớp và tiếp tay cho bước tấn công kế tiếp.</td><td><code>F10</code> (Ghi Bearer token vào log + lộ stack trace ở lỗi 500)</td></tr>
<tr><td><strong>LOW / INFO</strong></td><td><code>P3</code> &middot; Backlog / Ghi nhận</td><td>Rủi ro trực tiếp rất nhỏ, đề xuất tăng cứng, hoặc dương tính giả đã xác minh kèm lý do rõ để lượt rà sau không báo trùng.</td><td><code>FP1</code> (<code>Math.random()</code> cho màu spinner), <code>FP2</code> (<code>GET /api/doctors</code> cố ý công khai)</td></tr>
</tbody>
</table>
<p><strong>Lưu ý quan trọng về ngưỡng chuẩn vs. ngưỡng dạy học:</strong> Trong chuẩn <strong>CVSS thật (v3.1 và v4.0)</strong>, thang xếp loại chính thức là <strong>Critical 9.0&ndash;10.0</strong>, <strong>High 7.0&ndash;8.9</strong>, <strong>Medium 4.0&ndash;6.9</strong> và <strong>Low 0.1&ndash;3.9</strong> (<code>None 0.0</code>). Ngưỡng <code>&ge; 8.6</code> trong Demo 1 bên dưới là <strong>ngưỡng riêng của mô hình dạy học</strong> (nên <code>F09</code> đạt <code>8.6</code> được xếp <code>CRITICAL</code>) chỉ nhằm minh hoạ cách cộng điểm ngữ cảnh — tuyệt đối không mang con số <code>8.6</code> đi thi hay đi phỏng vấn làm ngưỡng Critical của CVSS chuẩn.</p>

<div class="callout warn"><strong>Quy tắc đạo đức &amp; an toàn (đọc trước khi chạy demo):</strong> Cả bốn chương trình trong bài đều chạy hoàn toàn cục bộ trên máy bạn — hoặc chạy ngoại tuyến trong bộ nhớ/thư mục tạm của hệ điều hành, hoặc mở server thử chỉ lắng nghe trên <code>127.0.0.1</code> (loopback) và đóng sạch trong <code>finally</code>. Tuyệt đối không chạy công cụ dò tìm, thu thập bằng chứng hay quét bảo mật lên bất kỳ trang web, cổng trường, API hay máy chủ nào bạn không sở hữu hoặc không có văn bản cho phép.</div>

<p>Hãy xem điểm kỹ thuật kết hợp ngữ cảnh nghiệp vụ chạy thật bằng mã Node.js. Để ý hai chi tiết cú pháp JavaScript dùng trong Demo 1: <code>Object.freeze({...})</code> đóng băng bảng trọng số <code>CONTEXT_BONUS</code> để không đoạn mã nào vô tình sửa điểm giữa chừng, còn <code>f.contextFlags.reduce((sum, flag) =&gt; sum + (CONTEXT_BONUS[flag] ?? 0), 0)</code> cộng dồn điểm của từng cờ ngữ cảnh (toán tử nối rỗng <code>??</code> trả về <code>0</code> nếu gặp tên cờ chưa định nghĩa). Lưu ý rõ: công thức tính điểm nền bên dưới là <strong>công thức tự chế để dạy học, không phải công thức CVSS thật của FIRST</strong>: <code>vectorPts</code> cộng <code>2.2</code> cho <code>network</code> (<code>0.8</code> cho <code>local</code>), <code>authPts</code> cộng <code>1.4</code> nếu cần đăng nhập (<code>2.1</code> nếu không cần), còn <code>impactPts</code> lấy <code>(c + i + a) &times; 0.55</code> với mỗi chiều CIA chấm từ <code>0&ndash;3</code>. Thử tính tay cho <code>F03</code> (IDOR): <code>network 2.2 + cần đăng nhập 1.4 + impact (3 + 2 + 0) &times; 0.55 (= 2.75) = 6.35</code>, khi làm tròn 1 chữ số bằng <code>toFixed(1)</code> trong JavaScript ra điểm nền <code>6.3</code>; cộng thêm cờ ngữ cảnh <code>+1.4</code> (<code>medical_pii_cross_patient</code>) được <code>7.7</code> (<code>HIGH / P1</code>). Ngoài thực tế công ty, hãy dùng máy tính CVSS chính thức của FIRST kết hợp EPSS, CISA KEV và bảng phân loại tài sản của tổ chức.</p>
<p>Chạy Demo 1 trên Node 22+ bằng lệnh <code>node chay/sec-11-4-bao-cao/01-severity-context-scorer.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-4-bao-cao/01-severity-context-scorer.mjs</span>
<span class="tok-comment">// Mô hình dạy học tự chế (KHÔNG phải công thức CVSS thật của FIRST): kết hợp điểm nền</span>
<span class="tok-comment">// đơn giản với ngữ cảnh nghiệp vụ ClinicBook để gán Mức độ, Ưu tiên và SLA.</span>

const CONTEXT_BONUS = Object.freeze({
  medical_db_access: 1.0,
  medical_pii_cross_patient: 1.4,
  medical_notes_exposed: 0.8,
  doctor_session_hijack: 0.7,
  full_admin_takeover: 1.4,
  internal_billing_network: 1.0,
  cloud_metadata_risk: 0.6,
  direct_billing_abuse: 1.1,
  server_config_read: 1.5,
  medical_receipt_leak: 0.8,
  persistent_account_access: 0.8,
  credential_in_shared_logs: 0.6,
  internet_facing: 0.4,
  cross_origin_data_read: 0.6,
});

function scoreFinding(f) {
  const vectorPts = f.vector === 'network' ? 2.2 : 0.8;
  const authPts = f.authRequired ? 1.4 : 2.1;
  const impactPts = (f.impact.c + f.impact.i + f.impact.a) * 0.55;
  const baseScore = Math.min(10, Number((vectorPts + authPts + impactPts).toFixed(1)));

  const bonus = f.contextFlags.reduce((sum, flag) =&gt; sum + (CONTEXT_BONUS[flag] ?? 0), 0);
  const effectiveScore = Math.min(10, Number((baseScore + bonus).toFixed(1)));

  let severity = 'LOW', priority = 'P3', sla = '30d';
  <span class="tok-comment">// Ngưỡng riêng của mô hình dạy học (&gt;= 8.6); CVSS chuẩn (v3.1/v4.0) Critical bắt đầu từ 9.0 (High = 7.0-8.9)</span>
  if (effectiveScore &gt;= 8.6) { severity = 'CRITICAL'; priority = 'P0'; sla = '24h'; }
  else if (effectiveScore &gt;= 7.0) { severity = 'HIGH'; priority = 'P1'; sla = '7d'; }
  else if (effectiveScore &gt;= 4.0) { severity = 'MEDIUM'; priority = 'P2'; sla = '14d'; }

  return { ...f, baseScore, bonus: Number(bonus.toFixed(1)), effectiveScore, severity, priority, sla };
}
<span class="tok-comment">// Đủ danh sách F01-F10 + FP1-FP2 và phần in bảng trong chay/sec-11-4-bao-cao/01-severity-context-scorer.mjs</span></code></pre>
<div class="out">=== CLINICBOOK SEVERITY &amp; BUSINESS-CONTEXT SCORING ===
ID  | Base | Context | Final | Severity | Priority | SLA | Finding
----+------+---------+-------+----------+----------+-----+--------------------------------------------------
F01 |  8.7 |    +1.4 |  10.0 | CRITICAL | P0       | 24h | SQL Injection on GET /api/doctors
F02 |  8.2 |    +1.5 |   9.7 | CRITICAL | P0       | 24h | Stored XSS &amp; Missing Auth on GET /doctor/schedule
F04 |  8.0 |    +1.4 |   9.4 | CRITICAL | P0       | 24h | Mass Assignment (role=admin) on PATCH /api/profile
F08 |  7.6 |    +1.5 |   9.1 | CRITICAL | P0       | 24h | Client-Side SMS API Key in /api/public-config
F09 |  6.3 |    +2.3 |   8.6 | CRITICAL | P0       | 24h | Path Traversal on GET /api/receipts
F07 |  6.3 |    +1.6 |   7.9 | HIGH     | P1       | 7d  | SSRF on POST /api/clinic/import-avatar
F03 |  6.3 |    +1.4 |   7.7 | HIGH     | P1       | 7d  | IDOR / BOLA on GET /api/appointments/:id
F05 |  6.9 |    +0.8 |   7.7 | HIGH     | P1       | 7d  | Unrevoked Session + Unsalted SHA-256 Password Hash
F06 |  6.5 |    +0.6 |   7.1 | HIGH     | P1       | 7d  | CORS Reflection with Credentials + Missing Headers
F10 |  6.0 |    +0.6 |   6.6 | MEDIUM   | P2       | 14d | Bearer Token Logged + 500 Stack Trace Exposed

Dismissed as False Positives / Informational (documented, not silently deleted):
  - FP1: Math.random() used for UI loading spinner color -&gt; Non-security UI styling; no token, ID, or cryptographic use.
  - FP2: GET /api/doctors accessible without login -&gt; Public doctor directory is intentional by product spec.

Summary: CRITICAL=5, HIGH=4, MEDIUM=1, LOW=0, FalsePositives=2</div>

<p>Nhìn kỹ ba dòng <code>F09</code> (Path Traversal), <code>F07</code> (SSRF) và <code>F03</code> (IDOR) trong kết quả chạy thật: cả ba đều có điểm nền dạy học y hệt nhau (<code>6.3</code>) vì đều đòi phải đăng nhập trước. Nhưng ngay khi cộng <strong>ngữ cảnh nghiệp vụ của ClinicBook</strong> — đọc được tệp cấu hình máy chủ và hoá đơn y tế (<code>F09</code>: <code>+2.3 &rarr; 8.6 CRITICAL</code> theo ngưỡng dạy học), chạm tới mạng thanh toán nội bộ và metadata đám mây (<code>F07</code>: <code>+1.6 &rarr; 7.9 HIGH</code>), và đọc trộm tiền sử dị ứng riêng tư của bệnh nhân khác (<code>F03</code>: <code>+1.4 &rarr; 7.7 HIGH / P1</code> trong mô hình này; nếu chính sách dữ liệu sức khoẻ yêu cầu thì tổ chức có thể nâng <code>F03</code> lên <code>P0</code> bằng quyết định ưu tiên chứ không phải bằng cách bóp méo điểm kỹ thuật) — hàng đợi ưu tiên lập tức phản ánh đúng rủi ro thật. Đồng thời để ý rằng <code>FP1</code> và <code>FP2</code> được <em>ghi nhận lý do loại</em> chứ không âm thầm xoá đi, giúp người rà sau không mất công điều tra lại từ đầu.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép nguyên mức độ thô của công cụ quét vào báo cáo mà bỏ qua ngữ cảnh nghiệp vụ.</strong> Công cụ quét tự động hay gắn nhãn "Medium" cho một header phụ ít quan trọng nhưng lại im lặng hoàn toàn trước lỗi IDOR đọc bệnh án, hoặc chấm điểm SSRF nội bộ thấp hơn lỗi header chỉ vì cần đăng nhập. Luôn giải thích rõ <em>vì sao</em> bạn nâng hay hạ mức độ dựa trên dữ liệu và quyền thật sự có thể chạm tới trong ứng dụng.</p></div>

<h3>4. Thu thập bằng chứng tái hiện mà không biến chính báo cáo thành vụ rò rỉ dữ liệu</h3>
<p>Bằng chứng bảo mật (evidence) đạt chuẩn phải thoả đồng thời hai điều kiện: <strong>(1) một kỹ sư khác tái hiện được trong chưa tới hai phút</strong>, và <strong>(2) nếu tệp báo cáo lỡ bị gửi nhầm chỗ, không một bí mật sống hay dữ liệu bệnh nhân thật nào bị lộ</strong>. So sánh hai cách ghi:</p>
<ul>
<li><strong>Bằng chứng yếu:</strong> "Em thử <code>/api/appointments/102</code> thấy hiện thông tin của Bình. Có ảnh chụp màn hình." (Dùng tài khoản nào? HTTP status là gì? Sau khi sửa kiểm lại ra sao?)</li>
<li><strong>Bằng chứng mạnh, đã che nhạy cảm:</strong> Một cặp <strong>TRƯỚC (BEFORE) vs. SAU (AFTER)</strong> tối giản lấy trên bản thử cục bộ bằng tài khoản thử riêng (<code>u-an</code>, <code>u-binh</code>), trong đó mọi token, khoá API và ghi chú riêng tư đều đi qua hàm <strong>che nhạy cảm (redaction)</strong> trước khi vào báo cáo.</li>
</ul>
<p>Trong Demo 2 dưới đây, ta bật đồng thời hai server ClinicBook cục bộ ngay trong một script — bản có lỗ trên <code>127.0.0.1:18581</code> và bản đã vá trên <code>127.0.0.1:18582</code> — gửi yêu cầu HTTP thật cho <code>F03</code>, <code>F06</code>, <code>F08</code> và <code>F10</code>, đưa toàn bộ nội dung phản hồi qua hàm <code>redactEvidence()</code>, rồi kiểm bằng mã rằng <code>rawSecretOrPiiInReport=false</code>. Để ý cú pháp JavaScript <code>text.replace(/regex/g, (m) =&gt; ...)</code>: truyền một hàm callback cho <code>.replace()</code> cho phép ta giữ lại thông tin chẩn đoán an toàn (như độ dài chuỗi <code>len=30</code> hay <code>len=36</code>) nhưng xoá sạch giá trị nhạy cảm gốc.</p>
<p>Chạy Demo 2 trên Node 22+ bằng lệnh <code>node chay/sec-11-4-bao-cao/02-evidence-capture-redact.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-4-bao-cao/02-evidence-capture-redact.mjs (hàm che nhạy cảm &amp; chụp bằng chứng trước/sau)</span>
<span class="tok-comment">// Bật server có lỗ (127.0.0.1:18581) và server đã vá (127.0.0.1:18582),</span>
<span class="tok-comment">// chụp phản hồi HTTP thật TRƯỚC vs. SAU, che bí mật/PII, và đóng sạch cả hai trong finally.</span>

function redactEvidence(text) {
  return text
    .replace(/Bearer&#92;s+[A-Za-z0-9._~+/=-]+/g, (m) =&gt; &#96;Bearer [REDACTED len=&#36;{m.length - 7}]&#96;)
    .replace(/sms_live_[A-Za-z0-9_]+/g, (m) =&gt; &#96;&#36;{m.slice(0, 12)}...[REDACTED len=&#36;{m.length}]&#96;)
    .replace(/"note":"([^"]+)"/g, (_, note) =&gt; &#96;"note":"[REDACTED_PATIENT_NOTE len=&#36;{note.length}]"&#96;);
}

async function probe(port, path, headers = {}) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{path}&#96;, { headers });
  const body = await res.text();
  return {
    status: res.status,
    headers: {
      acao: res.headers.get('access-control-allow-origin') ?? 'NONE',
      acac: res.headers.get('access-control-allow-credentials') ?? 'NONE',
      nosniff: res.headers.get('x-content-type-options') ?? 'MISSING',
      csp: res.headers.get('content-security-policy') ?? 'MISSING',
    },
    body,
  };
}
<span class="tok-comment">// Khung dựng 2 server cục bộ và gọi probe đầy đủ trong chay/sec-11-4-bao-cao/02-evidence-capture-redact.mjs</span></code></pre>
<div class="out">=== SANITIZED BEFORE vs. AFTER REPORT EVIDENCE (127.0.0.1) ===
[F03 IDOR] BEFORE HTTP 200 body={"id":102,"owner":"u-binh","note":"[REDACTED_PATIENT_NOTE len=36]"}
[F03 IDOR] AFTER  HTTP 403 body={"error":"Forbidden"}
[F06 CORS] BEFORE HTTP 200 ACAO=https://evil-clinic.example ACAC=true nosniff=MISSING CSP=MISSING
[F06 CORS] AFTER  HTTP 200 ACAO=NONE ACAC=NONE nosniff=nosniff CSP=default-src 'self'
[F08 KEY ] BEFORE HTTP 200 body={"clinicName":"ClinicBook","smsApiKey":"sms_live_dem...[REDACTED len=30]"}
[F08 KEY ] AFTER  HTTP 200 body={"clinicName":"ClinicBook","smsEnabled":true}
[F10 ERR ] BEFORE HTTP 500 body={"error":"SQLITE_ERROR: near '''': syntax error","debugAuthHeader":"Bearer [REDACTED len=23]","stack":"Error: SQLITE_ERROR at /srv/clinic/routes/doctors.mjs:42:11"}
[F10 ERR ] AFTER  HTTP 500 body={"error":"Internal server error","errorId":"ERR-4091b2e0"}

Report Redaction Check: rawSecretOrPiiInReport=false</div>

<p>Đọc tám dòng bằng chứng trên: mọi lỗ hổng đều được chứng minh không thể chối cãi — IDOR từ HTTP <code>200 &rarr; 403</code>, CORS từ phản chiếu tên miền lạ &rarr; <code>NONE</code> kèm đủ header bảo mật, lộ khoá <code>smsApiKey</code> &rarr; <code>smsEnabled: true</code>, và lỗi 500 lộ stack trace + token &rarr; mã lỗi ẩn danh <code>errorId</code> — trong khi <strong>không có token sống, không có khoá API đầy đủ, và không có nội dung dị ứng bệnh nhân thật nào</strong> lọt vào tệp báo cáo. Cần lưu ý thêm hai điểm kỹ thuật quan trọng: thứ nhất, regex che Bearer mở rộng lớp ký tự thành <code>[A-Za-z0-9._~+/=-]+</code> để token dạng base64 hay JWT có chứa <code>+</code>, <code>/</code>, <code>=</code>, <code>~</code> bị che trọn vẹn thay vì che một nửa; còn với khoá <code>sms_live_</code>, việc giữ lại 12 ký tự đầu (<code>sms_live_dem</code> từ khoá giả lập <code>sms_live_demo_...</code>) là có chủ ý <em>chỉ</em> để minh hoạ tiền tố nhận diện loại khoá (như <code>sms_live_</code>), tuyệt đối không được để lộ bất kỳ ký tự nào của phần bí mật thật. Thứ hai, regex chỉ là <strong>lưới an toàn thứ hai</strong> và không bao giờ thay thế được việc đọc rà thủ công trước khi gửi báo cáo.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán nguyên token thật, khoá API trong .env hoặc dữ liệu người dùng thật vào báo cáo bảo mật.</strong> Báo cáo bảo mật thường được chuyển tiếp qua Jira, email hoặc cho quản lý và kiểm toán viên — những nơi có phạm vi truy cập rộng hơn cơ sở dữ liệu production. Luôn tái hiện trên tài khoản thử giả lập (<code>u-an</code>/<code>u-binh</code>), che sạch bí mật trước khi dán bản chụp HTTP, và chạy kiểm tra rò rỉ tự động trên tệp báo cáo trước khi gửi.</p></div>

<h3>5. Viết khuyến nghị ba tầng và chạy cổng kiểm chất lượng báo cáo</h3>
<p>Câu yếu nhất trong các báo cáo của người mới là: <em>"Khuyến nghị: Hãy vá lỗi SQL injection và kiểm tra đầu vào."</em> Câu đó không giúp lập trình viên biết phải làm gì trước, sửa ở đâu và làm sao ngăn lỗi quay lại. Một <strong>khuyến nghị hành động được (actionable recommendation)</strong> luôn chia làm <strong>ba tầng</strong>:</p>
<ol>
<li><strong>Khoanh vùng ngay (tính bằng giờ):</strong> Việc làm lập tức để cầm máu — ví dụ thu hồi khoá SMS bị lộ ở nhà cung cấp, tắt endpoint debug, hoặc chặn tạm tuyến chưa xác thực ở nginx/middleware.</li>
<li><strong>Sửa tận gốc trong mã (trong sprint):</strong> Thay đổi cấu trúc cụ thể — ví dụ chuyển nối chuỗi sang truy vấn tham số hoá (<code>?</code> / Prisma), ép điều kiện <code>patient_id = session.userId</code> ngay trong lớp truy cập dữ liệu dùng chung, hoặc băm mật khẩu bằng <code>scrypt</code>/<code>argon2</code> có salt (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>).</li>
<li><strong>Phòng ngừa cấp hệ thống (hàng rào vĩnh viễn):</strong> Làm sao để cả lớp lỗi này không bao giờ quay lại sáu tháng sau? Gom chốt bảo vệ dùng chung, thêm luật Semgrep/CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>), và khoá bằng test hồi quy + ma trận vai trò &times; endpoint trong CI (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</li>
</ol>

<p>Dưới đây là mẫu thẻ chi tiết một phát hiện bằng Markdown mà bạn có thể chép nguyên sang báo cáo đồ án SWP391 hoặc ticket Jira khi đi OJT — để ý hai dòng <code>CWE-639</code> và <code>CVSS v3.1</code> đối chiếu theo FIRST đặt ngay cạnh điểm của mô hình ClinicBook giúp người đọc nhìn ra ngay sự khác biệt giữa điểm kỹ thuật chuẩn và điểm có ngữ cảnh nghiệp vụ (mẫu minh hoạ văn bản, không chạy trực tiếp trong bài):</p>

<pre><code class="language-text">### [F03] IDOR / BOLA on Appointment Read &amp; Note Write
- **CWE:** CWE-639 (Authorization Bypass Through User-Controlled Key)
- **CVSS v3.1 (FIRST reference):** 7.1 High (CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:N)
- **Severity / Priority / SLA (ClinicBook model):** HIGH (Teaching Base 6.3 + Medical PII Context +1.4 = 7.7) · P1 · 7 days (P0 priority override optional by healthcare privacy policy)
- **OWASP Top 10:2025:** A01:2025 Broken Access Control
- **Affected Surface:** GET /api/appointments/:id, POST /api/appointments/:id/note (src/routes/appointments.mjs)
- **Exploitation Status:** Confirmed locally on 127.0.0.1; production logs not in scope for this lab
- **Reproducible Evidence (Sanitized):**
  - Request: GET /api/appointments/102 as patient u-an (Authorization: Bearer [REDACTED len=23])
  - Before: HTTP 200 {"id":102,"owner":"u-binh","note":"[REDACTED_PATIENT_NOTE len=36]"}
  - After:  HTTP 403 {"error":"Forbidden"}
- **Recommendations:**
  1. *Immediate:* Enforce ownership middleware on all /api/appointments/:id* routes.
  2. *Root-cause:* Require WHERE id = ? AND patient_id = ? (or verified doctor role) inside shared repository helper.
  3. *Systemic:* Keep the 24-check role x endpoint authorization matrix active in CI (Lesson 11.3).
- **Owner &amp; Verification:** Backend Team · Closed via retest + CI test "F03 IDOR / BOLA" PASS.</code></pre>

<p>Cũng giống như chạy linter kiểm mã nguồn trong CI, bạn có thể viết một <strong>cổng kiểm chất lượng báo cáo (Report Quality Gate)</strong> gọn nhẹ bằng Node.js để tự động bắt thiếu mục, khuyến nghị chung chung, và token Bearer chưa che <em>trước khi</em> nộp báo cáo cho giảng viên, sếp hay khách hàng. Demo 3 dựng báo cáo Markdown hoàn chỉnh của ClinicBook trong thư mục tạm (dọn sạch trong <code>finally</code>) rồi so sánh một báo cáo sơ sài của người mới với báo cáo đúng chuẩn.</p>
<p>Chạy Demo 3 trên Node 22+ bằng lệnh <code>node chay/sec-11-4-bao-cao/03-report-generator-validator.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-4-bao-cao/03-report-generator-validator.mjs (bộ kiểm chất lượng báo cáo)</span>
<span class="tok-comment">// Kiểm đủ các mục bắt buộc, chặn khuyến nghị chung chung, và báo lỗi ngay nếu còn Bearer token chưa che.</span>

function lintReport(markdown) {
  const errors = [];
  const requiredSections = [
    { name: 'Executive Summary', re: /Executive Summary/i },
    { name: 'Scope statement', re: /Scope:/i },
    { name: 'Severity classification', re: /Severity/i },
    { name: 'Sanitized evidence', re: /&#92;[REDACTED/i },
    { name: 'Three-tier recommendation', re: /Root-cause fix/i },
    { name: 'Retest / CI verification', re: /Retest Status|CI Regression Test/i },
    { name: 'Residual risks / follow-up', re: /Residual Risks/i },
  ];

  for (const s of requiredSections) {
    if (!s.re.test(markdown)) errors.push(&#96;Missing section: &#36;{s.name}&#96;);
  }
  if (/Bearer&#92;s+(?!&#92;[REDACTED)[A-Za-z0-9._~+/=-]{8,}/.test(markdown)) {
    errors.push('CRITICAL LEAK: Unredacted Bearer token found inside report text');
  }
  if (/Please fix security issues/i.test(markdown)) {
    errors.push('Vague recommendation: must specify concrete root-cause fix and verification');
  }
  return errors;
}
<span class="tok-comment">// Bộ sinh báo cáo Markdown ClinicBook và kiểm thư mục tạm đầy đủ trong chay/sec-11-4-bao-cao/03-report-generator-validator.mjs</span></code></pre>
<div class="out">=== SECURITY REPORT QUALITY GATE ===
Generated report bytes=3559 (temp file cleaned after check)

[CHECK 1] Weak beginner report -&gt; verdict=REJECTED (errors=9)
  - Missing section: Executive Summary
  - Missing section: Scope statement
  - Missing section: Severity classification
  - Missing section: Sanitized evidence
  - Missing section: Three-tier recommendation
  - Missing section: Retest / CI verification
  - Missing section: Residual risks / follow-up
  - CRITICAL LEAK: Unredacted Bearer token found inside report text
  - Vague recommendation: must specify concrete root-cause fix and verification

[CHECK 2] ClinicBook structured report -&gt; verdict=PASS (errors=0)
  - Confirmed findings closed with retest &amp; CI test: 10/10</div>

<p>Để ý biểu thức chính quy nhìn trước phủ định (negative lookahead) <code>/Bearer&#92;s+(?!&#92;[REDACTED)[A-Za-z0-9._~+/=-]{8,}/</code> trong <code>lintReport()</code>: cụm <code>(?!&#92;[REDACTED)</code> bảo bộ khớp regex "chỉ khớp chữ <code>Bearer</code> theo sau là chuỗi từ 8 ký tự trở lên KHI VÀ CHỈ KHI ngay sau nó <em>không</em> phải là <code>[REDACTED</code>." Chưa đầy 25 dòng mã đã bắt được đủ 9 lỗi có trong bản nháp sơ sài mẫu — gồm cả một token sống chưa che — đồng thời xác nhận báo cáo ClinicBook đạt <code>0</code> lỗi và <code>10/10</code> phát hiện đã đóng có bằng chứng kiểm lại. Tuy nhiên, hãy nhớ giới hạn của hàm kiểm này: regex chỉ là <strong>lưới an toàn thứ hai</strong> và không thay được việc đánh giá thủ công — luật trên chỉ bắt token Bearer từ 8 ký tự trở lên, còn mục <code>Sanitized evidence</code> chỉ cần thấy chuỗi <code>[REDACTED</code> xuất hiện một lần ở đâu đó trong tệp là qua, nên người soát vẫn phải kiểm từng khối bằng chứng bằng mắt.</p>

<h3>6. Checklist tổng kết cả khoá (Chương 0&ndash;11) và cổng ký duyệt phát hành</h3>
<p>Tới đây bạn đã đi trọn hành trình khoá Bảo mật Web — từ mô hình hoá mối đe doạ ở Chương 0 cho tới phá, vá, viết test hồi quy và lập báo cáo trên ClinicBook ở Chương 11. Phần kết của một báo cáo đồ án hay báo cáo tiền phát hành chính là <strong>Checklist tổng kết cả khoá (Master Security Checklist)</strong>: một bảng đối chiếu gọn gàng để bạn mang theo vào đồ án SWP391, VPS cá nhân, và dự án khi đi thực tập OJT để không bao giờ bỏ sót tầng phòng thủ nào.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Ch0 &middot; Mô hình đe doạ &amp; phòng lab an toàn (<a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">0.2</a>)</div><div class="lz-nsub">Liệt kê tài sản cần bảo vệ, ranh giới tin cậy và mục tiêu kẻ xấu trước khi viết hay rà mã.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ch1 &middot; Injection &amp; Đi ngược thư mục (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3</a>)</div><div class="lz-nsub">Truy vấn tham số hoá SQL/ORM, không nối lệnh shell, chuẩn hoá đường dẫn <code>realpath</code> nằm trong thư mục gốc.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ch2 &middot; XSS &amp; Content Security Policy (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">2.4</a>)</div><div class="lz-nsub">Escape HTML đúng ngữ cảnh, làm sạch HTML/Markdown, chặn URL <code>javascript:</code>, bật CSP chặt/nonce.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ch3 &middot; Phân quyền &amp; Danh sách trường cho phép (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">3.4</a>)</div><div class="lz-nsub">Kiểm RBAC + quyền chủ sở hữu từng bản ghi ở server, danh sách trắng DTO, test tự động ma trận vai trò &times; endpoint.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ch4 &middot; Xác thực, băm mật khẩu &amp; phiên (<a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">4.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2</a>)</div><div class="lz-nsub">Băm chậm có salt (<code>argon2</code>/<code>bcrypt</code>/<code>scrypt</code>), cookie <code>HttpOnly</code>/<code>Secure</code>/<code>SameSite</code>, thu hồi phiên thật &amp; giới hạn tốc độ đăng nhập.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ch5 &middot; CSRF, CORS chính xác &amp; Header (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">5.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>)</div><div class="lz-nsub">Token CSRF + <code>SameSite=Lax</code>, danh sách Origin chính xác + <code>Vary: Origin</code>, HSTS, <code>nosniff</code>, <code>frame-ancestors</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Ch6 &middot; SSRF, Tải file an toàn &amp; Chống DoS (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">6.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">6.2</a>)</div><div class="lz-nsub">Danh sách trắng tên miền gọi ra + chặn IP nội bộ/DNS, kiểm kiểu/cỡ/chủ sở hữu tệp ở server, giới hạn kích thước payload và regex.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Ch7 &middot; Vệ sinh bí mật &amp; Xoay khoá (<a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">7.2</a>, <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">7.4</a>)</div><div class="lz-nsub">Không bí mật trong Git, tầng Docker, log CI hay <code>NEXT_PUBLIC_*</code>; proxy backend + xoay khoá ngay khi lộ.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Ch8 &middot; Chuỗi cung ứng &amp; Thư viện (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">8.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">8.3</a>)</div><div class="lz-nsub">Khoá lockfile, phân loại cảnh báo <code>npm audit</code>, bật Dependabot/Renovate, tạo SBOM, giữ ít phụ thuộc.</div></div></div>
<div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">Ch9 &middot; Log an toàn, Phát hiện, Ứng phó &amp; Sao lưu (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">9.3</a>)</div><div class="lz-nsub">Che nhạy cảm trong log có cấu trúc, mã lỗi 500 ẩn danh, cảnh báo bất thường, kịch bản ứng phó, diễn tập khôi phục sao lưu ngoại tuyến.</div></div></div>
<div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">Ch10 &middot; Checklist, Công cụ quét &amp; Rà mã (<a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">10.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>)</div><div class="lz-nsub">Chạy Semgrep/CodeQL/ZAP trong CI, rà thủ công luồng dữ liệu nguồn-tới-đích, kỷ luật lọc dương tính giả.</div></div></div>
<div class="lz-node"><span class="lz-badge">11</span><div class="lz-nbody"><div class="lz-ntitle">Ch11 &middot; Test hồi quy &amp; Báo cáo ký duyệt (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>, 11.4)</div><div class="lz-nsub">Mọi lỗ đã vá có test CI khoá lại, báo cáo kiểm lại đã che nhạy cảm, và việc tay vận hành hoàn tất trước khi ký phát hành.</div></div></div>
</div>

<p>Dùng bảng Checklist tổng kết dưới đây làm mẫu ký duyệt trước khi phát hành — để ý mỗi dòng đều gắn rõ mục <strong>OWASP Top 10:2025</strong> (kèm mã 2021 ở chỗ đã đổi) cùng cách kiểm chứng cụ thể:</p>

<table>
<thead>
<tr><th>Ch</th><th>Miền bảo mật</th><th>OWASP Top 10:2025</th><th>Cách kiểm chứng (Lệnh / Bằng chứng)</th><th>Ký duyệt ClinicBook</th></tr>
</thead>
<tbody>
<tr><td>0</td><td>Mô hình đe doạ &amp; kiểm kê tài sản</td><td>A06:2025 Insecure Design</td><td>Bảng STRIDE + bản đồ tuyến/tài sản (<a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">11.1</a>)</td><td>PASS</td></tr>
<tr><td>1</td><td>SQL/NoSQL/Command injection &amp; Path traversal</td><td>A05:2025 (A03:2021) &amp; A01:2025</td><td>Rà truy vấn tham số hoá + test hồi quy <code>F01</code>/<code>F09</code></td><td>PASS</td></tr>
<tr><td>2</td><td>Escape XSS, làm sạch HTML &amp; CSP</td><td>A05:2025 (A03:2021)</td><td>Soi HTML xuất ra + header CSP + test <code>F02</code></td><td>PASS</td></tr>
<tr><td>3</td><td>RBAC, IDOR/BOLA &amp; Mass assignment</td><td>A01:2025 Broken Access Control</td><td>Ma trận 24 phép kiểm vai trò &times; endpoint (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>) + <code>F03</code>/<code>F04</code></td><td>PASS</td></tr>
<tr><td>4</td><td>Băm mật khẩu, phiên, JWT &amp; chống dò</td><td>A07:2025 &amp; A04:2025</td><td>Kiểm <code>scrypt</code>/<code>argon2</code> có salt + thu hồi <code>session_version</code> (<code>F05</code>)</td><td>PASS</td></tr>
<tr><td>5</td><td>CSRF, CORS chính xác, clickjacking &amp; header</td><td>A02:2025 Security Misconfiguration</td><td><code>curl -I</code> + thử gọi chéo nguồn kiểm <code>ACAO</code>/<code>Vary</code>/header (<code>F06</code>)</td><td>PASS</td></tr>
<tr><td>6</td><td>SSRF, tải file an toàn, phân tích &amp; giới hạn DoS</td><td>A01:2025 (A10:2021) &amp; A06:2025</td><td>Test chặn IP nội bộ/metadata (<code>F07</code>) + test kiểu/chủ tệp &amp; cỡ body</td><td>PASS</td></tr>
<tr><td>7</td><td>Giữ bí mật ngoài Git, Docker, CI &amp; trình duyệt</td><td>A02:2025 &amp; A04:2025</td><td>Quét <code>gitleaks</code> + test proxy <code>F08</code> + <strong>bằng chứng vận hành đã thu hồi khoá cũ</strong></td><td>PASS (sau khi xoay khoá)</td></tr>
<tr><td>8</td><td>Chuỗi cung ứng, lockfile &amp; kiểm thư viện</td><td>A03:2025 Supply Chain Failures</td><td><code>npm ci</code> + phân loại <code>npm audit</code> + bật Dependabot/SBOM</td><td>PASS</td></tr>
<tr><td>9</td><td>Log an toàn, chốt lỗi &amp; sao lưu</td><td>A09:2025 &amp; A10:2025</td><td>Test che log/500 <code>F10</code> + <strong>bằng chứng dọn log cũ &amp; diễn tập khôi phục</strong></td><td>PASS (sau khi diễn tập)</td></tr>
<tr><td>10</td><td>Công cụ quét tự động &amp; rà mã thủ công</td><td>Toàn bộ các mục</td><td>CI Semgrep/CodeQL/ZAP xanh + ghi nhận dương tính giả (<code>FP1</code>, <code>FP2</code>)</td><td>PASS</td></tr>
<tr><td>11</td><td>Bộ test hồi quy &amp; báo cáo đã che nhạy cảm</td><td>Toàn bộ các mục</td><td><code>10/10</code> test hồi quy xanh + báo cáo qua linter + hết điểm chặn vận hành</td><td>PASS</td></tr>
</tbody>
</table>

<p>Để ý hai mục mang nhãn <code>ops-manual</code> (việc vận hành thủ công) trong Demo 4 bên dưới: <code>Ch07</code> (thu hồi khoá SMS cũ) và <code>Ch09</code> (dọn log thô trước ngày vá + diễn tập khôi phục sao lưu ngoại tuyến). Đây là một trong những bài học đắt giá nhất rút ra từ các sự cố dự án sinh viên thật ở Mục 2: <strong>merge xong một PR sửa mã CHƯA đồng nghĩa đã xử lý xong sự cố.</strong> Demo 4 chấm cổng ký duyệt 12 chương hai lần — Kịch bản A ngay sau khi merge mã (mã và CI đều xanh nhưng còn 2 điểm chặn vận hành nên bị giữ lại) và Kịch bản B sau khi hoàn tất dọn dẹp vận hành.</p>
<p>Chạy Demo 4 trên Node 22+ bằng lệnh <code>node chay/sec-11-4-bao-cao/04-course-checklist-gate.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-4-bao-cao/04-course-checklist-gate.mjs (bộ đánh giá cổng ký duyệt 12 chương)</span>
<span class="tok-comment">// Chấm đủ Chương 00-11 và giữ lại lệnh phát hành nếu còn mục vận hành thủ công ở trạng thái PENDING.</span>

function evaluateSignOff(label, items) {
  const passed = items.filter((i) =&gt; i.status === 'PASS');
  const pending = items.filter((i) =&gt; i.status !== 'PASS');
  const verdict = pending.length === 0
    ? 'APPROVED FOR RELEASE SIGN-OFF'
    : 'CONDITIONAL HOLD (OPS FOLLOW-UP REQUIRED)';

  console.log(&#96;&#92;n--- &#36;{label} ---&#96;);
  for (const item of items) {
    console.log(&#96;  [&#36;{item.status.padEnd(7)}] &#36;{item.ch} | &#36;{item.owasp.padEnd(12)} | &#36;{item.domain}&#96;);
  }
  console.log(&#96;  =&gt; Score: &#36;{passed.length}/&#36;{items.length} PASS | Pending=&#36;{pending.length} | Verdict: &#36;{verdict}&#96;);
  for (const p of pending) {
    console.log(&#96;     Blocker: &#36;{p.ch} (&#36;{p.type}) -&gt; &#36;{p.proof}&#96;);
  }
}
<span class="tok-comment">// Đủ bảng checklist 12 chương và Kịch bản A / Kịch bản B trong chay/sec-11-4-bao-cao/04-course-checklist-gate.mjs</span></code></pre>
<div class="out">=== FULL-COURSE WEB SECURITY MASTER CHECKLIST GATE (CH 0-11) ===

--- Scenario A: After code merge, before operational cleanup ---
  [PASS   ] Ch00 | A06:2025     | Threat Model &amp; Asset Scope
  [PASS   ] Ch01 | A05/A01:2025 | Injection &amp; Path Traversal (F01, F09)
  [PASS   ] Ch02 | A05:2025     | XSS Output Escaping &amp; CSP (F02)
  [PASS   ] Ch03 | A01:2025     | Access Control: IDOR &amp; Mass Assignment (F03, F04)
  [PASS   ] Ch04 | A07/A04:2025 | Auth, Password Hash &amp; Session Revocation (F05)
  [PASS   ] Ch05 | A02:2025     | CSRF, Exact CORS &amp; Security Headers (F06)
  [PASS   ] Ch06 | A01:2025     | SSRF, Uploads &amp; DoS Limits (F07)
  [PENDING] Ch07 | A02:2025     | Secrets Hygiene &amp; Key Rotation (F08)
  [PASS   ] Ch08 | A03:2025     | Supply Chain &amp; Dependency Audit
  [PENDING] Ch09 | A09/A10:2025 | Log Redaction, Error Boundary &amp; Backup Drill (F10)
  [PASS   ] Ch10 | All          | Scanners, Code Review &amp; Security Gate
  [PASS   ] Ch11 | All          | Capstone Regression Tests &amp; Security Report
  =&gt; Score: 10/12 PASS | Pending=2 | Verdict: CONDITIONAL HOLD (OPS FOLLOW-UP REQUIRED)
     Blocker: Ch07 (ops-manual) -&gt; Code moved to proxy; waiting SMS key v1 revocation proof
     Blocker: Ch09 (ops-manual) -&gt; Redaction &amp; errorId pass; waiting pre-fix log purge + restore drill

--- Scenario B: After operational cleanup &amp; retest sign-off ---
  [PASS   ] Ch00 | A06:2025     | Threat Model &amp; Asset Scope
  [PASS   ] Ch01 | A05/A01:2025 | Injection &amp; Path Traversal (F01, F09)
  [PASS   ] Ch02 | A05:2025     | XSS Output Escaping &amp; CSP (F02)
  [PASS   ] Ch03 | A01:2025     | Access Control: IDOR &amp; Mass Assignment (F03, F04)
  [PASS   ] Ch04 | A07/A04:2025 | Auth, Password Hash &amp; Session Revocation (F05)
  [PASS   ] Ch05 | A02:2025     | CSRF, Exact CORS &amp; Security Headers (F06)
  [PASS   ] Ch06 | A01:2025     | SSRF, Uploads &amp; DoS Limits (F07)
  [PASS   ] Ch07 | A02:2025     | Secrets Hygiene &amp; Key Rotation (F08)
  [PASS   ] Ch08 | A03:2025     | Supply Chain &amp; Dependency Audit
  [PASS   ] Ch09 | A09/A10:2025 | Log Redaction, Error Boundary &amp; Backup Drill (F10)
  [PASS   ] Ch10 | All          | Scanners, Code Review &amp; Security Gate
  [PASS   ] Ch11 | All          | Capstone Regression Tests &amp; Security Report
  =&gt; Score: 12/12 PASS | Pending=0 | Verdict: APPROVED FOR RELEASE SIGN-OFF</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đóng ticket bảo mật ngay khoảnh khắc lập trình viên nhắn "em merge PR rồi."</strong> Merge mã chỉ sửa cho các request trong tương lai, không xoá được rủi ro đã phát sinh trong quá khứ. Nếu khoá SMS bị lộ qua <code>/api/public-config</code> (<code>F08</code>), merge proxy xong thì khoá <code>v1</code> cũ vẫn xài được cho tới khi bạn thu hồi nó trên bảng điều khiển nhà cung cấp. Nếu tệp HTML/SVG độc từng tải lên trước ngày vá, nó vẫn nằm trên object storage cho tới khi bạn rà dọn. Đừng bao giờ ký đóng phát hiện khi chưa có đủ cả <strong>bằng chứng kiểm lại mã</strong> lẫn <strong>bằng chứng dọn dẹp vận hành</strong>.</p></div>

<h3>7. Báo cáo đúng chuẩn vs. báo cáo tưởng đủ mà vẫn trượt khi đi làm</h3>
<p>Trước khi nộp báo cáo cho hội đồng đồ án, khách hàng hay sprint review lúc đi OJT, hãy tự soi bản nháp của bạn qua 6 cặp lỗi hay gặp dưới đây:</p>

<table>
<thead>
<tr><th>Cách làm tưởng đủ — nhưng trượt khi đi làm</th><th>Chuẩn nghề nghiệp (người chấm &amp; đội kỹ thuật cần)</th></tr>
</thead>
<tbody>
<tr><td>Xuất thẳng tệp PDF/HTML thô từ ZAP hoặc <code>npm audit</code> với hàng chục cảnh báo nhiễu.</td><td>Báo cáo đã phân loại: tách rõ lỗ hổng đã xác nhận (<code>F01</code>&ndash;<code>F10</code>) khỏi dương tính giả có lý do (<code>FP1</code>, <code>FP2</code>), xếp hạng theo mức độ + ngữ cảnh nghiệp vụ.</td></tr>
<tr><td>Ghi "Production đã bị hack qua lỗi F03" dù bạn mới kiểm trên bản dựng thử hoặc đọc mã.</td><td>Nêu chính xác ranh giới bằng chứng: "Đã xác nhận trên lab cục bộ / khi đọc mã; chưa kiểm log production (hoặc chưa thấy dấu hiệu bị khai thác)."</td></tr>
<tr><td>Chụp ảnh màn hình còn nguyên JWT, khoá API hoặc email/ghi chú thật của bệnh nhân.</td><td>Che sạch mọi bản chụp HTTP bằng dấu <code>[REDACTED len=...]</code> và kiểm tự động <code>rawSecretOrPiiInReport=false</code> trước khi xuất tệp.</td></tr>
<tr><td>Khuyến nghị một dòng chung chung ("Hãy kiểm tra đầu vào / Vá XSS").</td><td>Khuyến nghị ba tầng: khoanh vùng ngay, sửa tận gốc cụ thể trong mã, và phòng ngừa hệ thống (chốt dùng chung + test hồi quy CI).</td></tr>
<tr><td>Đóng phát hiện chỉ vì dev nhắn trên Slack "Em sửa xong rồi!".</td><td>Bắt buộc có bằng chứng HTTP sau khi vá, mã commit, mã test hồi quy CI xanh, và bằng chứng việc tay hậu vá (xoay khoá / rà dữ liệu cũ).</td></tr>
<tr><td>Chỉ viết cho dev (không có tóm tắt) hoặc chỉ viết cho sếp (không có bước tái hiện).</td><td>Cấu trúc nhiều tầng: 1 trang Tóm tắt điều hành ở đầu, thẻ kỹ thuật tái hiện được + Checklist tổng kết cả khoá ở dưới.</td></tr>
</tbody>
</table>

<h3>8. Bên Spring Boot / Java thì sao? — và các góc báo cáo nâng cao (SARIF, VEX, công bố có trách nhiệm)</h3>
<p>Nếu bạn làm dự án <strong>Spring Boot 3 / Java 21</strong> khi đi OJT hay đi làm backend (<a href="/courses/spring-boot">khoá Spring Boot</a>), quy tắc viết báo cáo không đổi — và Java cho phép bạn ép chặt kỷ luật che bí mật ngay từ mô hình dữ liệu. Ba khái niệm Java nhanh dùng trong đoạn minh hoạ dưới đây: <code>record</code> là <strong>lớp dữ liệu bất biến</strong> viết gọn (Java tự sinh sẵn các trường và getter); <strong>compact constructor (hàm tạo rút gọn)</strong> viết dạng <code>public SecurityFindingReport { ... }</code> không lặp lại tham số giúp tự động kiểm ràng buộc mỗi khi khởi tạo; còn <code>Pattern.compile(...)</code> biên dịch biểu thức chính quy một lần (giống <code>/.../</code> trong JavaScript) và <code>matcher(text).find()</code> tìm khớp một phần trong chuỗi (giống <code>regex.test(text)</code> trong JavaScript). <em>(Đoạn này là mã minh hoạ không biên dịch/chạy trong bài Node.js; cùng hành vi cổng kiểm che bí mật như Demo 2 và Demo 3 ở trên.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ mô hình bằng chứng báo cáo trên Spring Boot 3 / Java 21 (không chạy trong bài)</span>
import java.util.regex.Pattern;

public record SecurityFindingReport(
    String id,
    String severity,
    String owaspCategory,
    String sanitizedBefore,
    String sanitizedAfter,
    String regressionTestName
) {
  private static final Pattern RAW_BEARER =
      Pattern.compile("Bearer&#92;&#92;s+(?!&#92;&#92;[REDACTED)[A-Za-z0-9._~+/=-]{8,}");

  <span class="tok-comment">// Hàm tạo rút gọn: từ chối mọi bản ghi báo cáo còn chứa Bearer token chưa che</span>
  public SecurityFindingReport {
    if (sanitizedBefore == null || sanitizedAfter == null) {
      throw new IllegalArgumentException("Both before and after retest evidence are required");
    }
    if (RAW_BEARER.matcher(sanitizedBefore).find() || RAW_BEARER.matcher(sanitizedAfter).find()) {
      throw new IllegalArgumentException("Unredacted Bearer token detected in security report evidence");
    }
  }
}</code></pre>

<p>Khi đã nắm chắc phần lõi, có ba chuẩn báo cáo nâng cao rất hay xuất hiện ở công ty phần mềm và trong câu hỏi phỏng vấn nâng cao:</p>
<ul>
<li><strong>SARIF (<em>Static Analysis Results Interchange Format</em> — Định dạng trao đổi kết quả phân tích tĩnh):</strong> Chuẩn JSON của OASIS mà Semgrep, CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) và công cụ Java như SpotBugs/FindSecBugs đều xuất được. Khi tải tệp <code>.sarif</code> lên GitHub Actions, cảnh báo hiện thẳng từng dòng trên giao diện Pull Request và tự theo dõi trạng thái đóng qua từng commit (<a href="/courses/devsecops">khoá DevSecOps</a>).</li>
<li><strong>VEX (<em>Vulnerability Exploitability eXchange</em> — Tài liệu trao đổi khả năng khai thác lỗ hổng):</strong> Tài liệu đi kèm SBOM (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>) ghi nhận theo định dạng máy đọc được lý do vì sao một CVE trong thư viện phụ thuộc ở trạng thái <code>not_affected</code> trên ứng dụng của bạn (vd hàm lỗi không bao giờ được gọi tới) — giúp đội không phải trả lời lặp đi lặp lại cùng một câu hỏi kiểm toán mỗi quý.</li>
<li><strong>Công bố lỗ hổng có phối hợp (CVD — <em>Coordinated Vulnerability Disclosure</em>) &amp; tệp <code>SECURITY.md</code>:</strong> Đặt sẵn tệp <code>SECURITY.md</code> ở gốc kho mã cho người nghiên cứu bảo mật một địa chỉ email riêng hoặc kênh GitHub Security Advisory kèm thời hạn phản hồi, thay vì họ mở Issue công khai làm kẻ xấu thấy trước khi bạn kịp vá.</li>
</ul>

<h3>9. Ở công ty làm thế nào</h3>
<p>Ở công ty phần mềm thật (gồm cả môi trường làm dự án khách hàng như FPT Software hay đội sản phẩm), một báo cáo bảo mật luôn đi theo quy trình rõ ràng:</p>
<ul>
<li><strong>Tiếp nhận &amp; giới hạn quyền truy cập báo cáo:</strong> Tệp báo cáo pentest hay kiểm toán nội bộ được lưu trong kho phân quyền chặt (không dán link công khai hay thả vào nhóm chat chung), vì một bản báo cáo chưa vá xong chính là bản đồ chỉ đường cho kẻ tấn công.</li>
<li><strong>Họp phân loại (Triage gồm AppSec + Tech Lead + PM):</strong> Mỗi phát hiện được tách thành một ticket Jira hoặc GitHub Security Advisory gắn mã báo cáo (<code>F01</code>&ndash;<code>F10</code>), chốt độ ưu tiên/SLA theo ngữ cảnh nghiệp vụ (<code>P0</code>/<code>P1</code>/<code>P2</code>) và một người phụ trách duy nhất. Nếu đội dev thấy mục nào là dương tính giả, hai bên trao đổi thẳng thắn bằng bằng chứng mã/runtime — tuyệt đối không im lặng bỏ qua.</li>
<li><strong>Đóng ticket bằng bộ ba bằng chứng:</strong> Trước khi chuyển ticket sang trạng thái <em>Chờ kiểm lại (Ready for Retest)</em>, lập trình viên đính kèm: (1) link PR / mã commit sửa tận gốc, (2) kết quả chạy xanh của test hồi quy CI (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>), và (3) ticket vận hành nếu có khoá hoặc dữ liệu cũ cần xoay/rà (<a href="/courses/incident-response">khoá Xử lý sự cố</a>).</li>
<li><strong>Nghĩa vụ pháp lý &amp; tuân thủ:</strong> Với hệ thống chạm tới hồ sơ y tế, thanh toán hay dữ liệu cá nhân, báo cáo bảo mật và báo cáo sự cố trung thực còn là yêu cầu pháp lý (<a href="/courses/privacy-data-law">khoá Quyền riêng tư &amp; Luật dữ liệu</a>). Mốc thời gian rõ, phạm vi trung thực và bằng chứng kiểm lại đầy đủ giúp bảo vệ cả người dùng lẫn đội kỹ thuật.</li>
</ul>

<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Câu 1: Hai lỗ hổng có cùng điểm nền CVSS là 7.5 — một lỗ nằm ở trang thống kê nội bộ chỉ admin truy cập qua VPN, lỗ kia nằm ở API đặt lịch bệnh nhân mở ra Internet. Bạn vá cái nào trước và giải trình thế nào trong báo cáo?</strong><br><em>Gợi ý trả lời ngắn:</em> Vá API đặt lịch bệnh nhân công khai trước. Điểm CVSS nền mới phản ánh đặc tính kỹ thuật tách rời; độ ưu tiên xử lý thật phải cộng thêm <strong>ngữ cảnh môi trường &amp; nghiệp vụ</strong> — mức độ phơi ra Internet, độ nhạy cảm của dữ liệu y tế và phạm vi ảnh hưởng — nên API công khai được nâng lên <code>P0</code>, còn công cụ nội bộ xếp ưu tiên thấp hơn kèm ghi nhận chốt bù trừ (VPN/cô lập mạng).</li>
<li><strong>Câu 2: Đội pentest gửi báo cáo đánh dấu một mục là "High", nhưng đọc mã xong bạn thấy đó là dương tính giả (hoặc thực chất chỉ là "Low"). Bạn xử lý ra sao?</strong><br><em>Gợi ý trả lời ngắn:</em> Tuyệt đối không xoá hay phớt lờ. Tái hiện đúng từng bước người kiểm thử đã ghi, gom bằng chứng cụ thể (đoạn mã nguồn, phản hồi HTTP thực tế, hoặc chốt bù trừ như phân quyền ở server hay bối cảnh phi bảo mật giống <code>FP1</code>/<code>FP2</code>), rồi phản hồi lịch sự bằng văn bản để hai bên thống nhất chuyển trạng thái thành Dương tính giả hoặc Hạ mức có lý do rõ ràng.</li>
<li><strong>Câu 3: Lập trình viên báo "Em đã vá xong lỗi IDOR Critical và merge PR rồi." Đã đủ điều kiện đóng phát hiện trong báo cáo bảo mật chưa?</strong><br><em>Gợi ý trả lời ngắn:</em> Chưa. Để đóng chính thức một phát hiện bảo mật cần đủ 4 thứ: (1) xác nhận bản sửa xử lý tận gốc cả các tuyến anh em chứ không vá tạm, (2) bằng chứng kiểm lại độc lập cho thấy payload cũ đã bị chặn <code>403</code> trong khi luồng hợp lệ vẫn chạy, (3) test hồi quy tự động trong CI để lỗi không quay lại, và (4) hoàn tất việc tay hậu vá nếu có (xoay khoá lộ, rà dữ liệu/log trước ngày vá).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-11-4-bao-cao/01-severity-context-scorer.mjs</code> và quan sát cách <code>F09</code>, <code>F07</code> và <code>F03</code> tách nhau ra từ cùng điểm nền dạy học <code>6.3</code> sau khi cộng ngữ cảnh nghiệp vụ. Trên một bản sao nháp, thử thêm một cờ chính sách y tế trị giá ít nhất <code>+0.9</code> cho <code>F03</code> (đẩy điểm mô hình dạy học từ <code>7.7</code> lên <code>&ge; 8.6</code>) để thấy script chuyển từ <code>HIGH / P1 (7d)</code> sang <code>CRITICAL / P0 (24h)</code> — hoặc thử viết thêm luật ưu tiên riêng nâng <code>F03</code> lên <code>P0</code> theo chính sách mà vẫn giữ mức <code>HIGH</code>.</li>
<li>Chạy <code>node chay/sec-11-4-bao-cao/02-evidence-capture-redact.mjs</code> và đối chiếu từng cặp <code>BEFORE</code> vs. <code>AFTER</code> của <code>F03</code>, <code>F06</code>, <code>F08</code>, <code>F10</code>. Kiểm tra dòng cuối xác nhận <code>rawSecretOrPiiInReport=false</code>.</li>
<li>Chạy <code>node chay/sec-11-4-bao-cao/03-report-generator-validator.mjs</code> để thấy cổng kiểm chất lượng từ chối báo cáo sơ sài (9 lỗi, gồm cả một Bearer token chưa che) và duyệt báo cáo ClinicBook (0 lỗi). Sau đó mở hàm <code>lintReport()</code> và thử bổ sung thêm một luật chặn nếu báo cáo vẫn còn khoá <code>sms_live_</code> chưa che.</li>
<li>Chạy <code>node chay/sec-11-4-bao-cao/04-course-checklist-gate.mjs</code> và so sánh Kịch bản A (<code>10/12 PASS &rarr; CONDITIONAL HOLD</code>) với Kịch bản B (<code>12/12 PASS &rarr; APPROVED FOR RELEASE SIGN-OFF</code>). Áp mẫu bảng Checklist 12 chương sang chính đồ án SWP391 hoặc web cá nhân của bạn để chuẩn bị cho <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">Bài Lab 11.5</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script chạy sạch với mã thoát <code>0</code>, Demo 2 in đúng <code>rawSecretOrPiiInReport=false</code>, Demo 3 duyệt báo cáo ClinicBook với <code>errors=0</code> (và luật kiểm <code>sms_live_</code> bạn tự thêm bắt được mẫu rò rỉ thử), và bạn đã có bảng nháp Checklist 12 chương cho dự án của riêng mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Executive Summary (Tóm tắt điều hành)</span><span class="v">Trang mở đầu viết bằng ngôn ngữ dễ hiểu, dịch các phát hiện kỹ thuật thành rủi ro kinh doanh, điều kiện phát hành và rủi ro tồn dư cho người ra quyết định.</span></div>
<div class="kv"><span class="k">CVSS (Hệ thống chấm điểm lỗ hổng chung)</span><span class="v">Khung chấm điểm kỹ thuật chuẩn ngành (do FIRST duy trì) từ 0.0 đến 10.0; cần kết hợp thêm ngữ cảnh nghiệp vụ để quyết định thứ tự vá.</span></div>
<div class="kv"><span class="k">SLA (Cam kết thời hạn xử lý)</span><span class="v">Khoảng thời gian tối đa đã thống nhất để vá một phát hiện theo độ ưu tiên (vd 24 giờ với P0 Critical, 7 ngày với P1 High).</span></div>
<div class="kv"><span class="k">PoC (Bằng chứng tái hiện — Proof of Concept)</span><span class="v">Các bước tối giản lặp lại được cùng cặp request/response đã che nhạy cảm chứng minh lỗ hổng tồn tại trước khi vá và đã bị chặn sau khi vá.</span></div>
<div class="kv"><span class="k">Redaction (Che dữ liệu nhạy cảm)</span><span class="v">Thay thế token sống, khoá API, mật khẩu và dữ liệu cá nhân trong log/báo cáo bằng dấu che (như <code>[REDACTED]</code>) mà vẫn giữ thông tin chẩn đoán an toàn như độ dài.</span></div>
<div class="kv"><span class="k">Three-tier recommendation (Khuyến nghị ba tầng)</span><span class="v">Hướng dẫn khắc phục chia thành ba lớp rõ ràng: khoanh vùng ngay, sửa tận gốc trong mã, và phòng ngừa cấp hệ thống (chốt dùng chung + test CI).</span></div>
<div class="kv"><span class="k">Retest &amp; Sign-off (Kiểm lại &amp; Ký duyệt)</span><span class="v">Chạy lại độc lập đúng đường khai thác cũ sau khi triển khai bản vá — kèm xác nhận đã xong việc tay vận hành — trước khi chuyển phát hiện sang trạng thái Đóng.</span></div>
<div class="kv"><span class="k">Residual Risk (Rủi ro tồn dư)</span><span class="v">Phần rủi ro vẫn còn sau khi merge mã vá (như khoá cũ chưa xoay, tệp tải lên trước ngày vá, hoặc rủi ro thấp chấp nhận có kiểm soát) bắt buộc phải ghi lại và theo dõi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một báo cáo bảo mật tốt phục vụ hai nhóm đọc: <strong>Tóm tắt điều hành</strong> ngắn gọn cho người quyết định và <strong>Chi tiết phát hiện</strong> tái hiện được, đã che nhạy cảm cho kỹ sư.</li>
<li>Đừng chép nguyên điểm thô của công cụ quét: hãy kết hợp đặc tính kỹ thuật (tư duy CVSS) với <strong>ngữ cảnh nghiệp vụ</strong> (dữ liệu y tế, thanh toán, mở ra Internet) để chốt Ưu tiên (<code>P0</code>/<code>P1</code>/<code>P2</code>) và SLA.</li>
<li>Mọi phát hiện cần cặp <strong>bằng chứng trước/sau khi vá</strong> chạy trên tài khoản thử và đi qua cổng che nhạy cảm để chính tệp báo cáo không bao giờ làm lộ bí mật hay dữ liệu người dùng.</li>
<li>Luôn viết <strong>khuyến nghị ba tầng</strong> (khoanh vùng ngay, sửa tận gốc, hàng rào CI hệ thống) và ghi rõ lý do cho các dương tính giả thay vì âm thầm xoá chúng.</li>
<li>Merge PR chưa phải là kết thúc: chỉ ký duyệt <strong>Checklist cả khoá 12 chương</strong> khi đã xong kiểm lại độc lập, test hồi quy CI xanh, và đủ việc tay vận hành (xoay khoá, rà log/tệp cũ, diễn tập sao lưu).</li>
<li>Bước tiếp theo: gom trọn chu trình tìm — vá — viết test — lập báo cáo của Chương 11 vào dự án thực tế ở <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">Bài Lab 11.5</a>.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-3-test">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 11.3 — Test hồi quy để lỗ không quay lại</span><span class="lc-sub">Xem lại bộ 10 test hồi quy ClinicBook và ma trận phân quyền 24 phép kiểm được trích dẫn trong phần ký duyệt báo cáo.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Bài 11.5 — 🧪 Lab chương 11 + 🛠 Mốc dự án 11</span><span class="lc-sub">Áp dụng trọn vẹn quy trình tìm–vá–test–báo cáo và Checklist 12 chương vào chính dự án xuyên suốt của bạn.</span></span>
</a>
<a class="link-card" href="/courses/incident-response">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Khoá: Incident Response &amp; SRE On-call</span><span class="lc-sub">Đào sâu về báo cáo rút kinh nghiệm không đổ lỗi (postmortem), dòng thời gian sự cố, khoanh vùng vận hành và giao tiếp khi có sự cố.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức OWASP Top 10:2025</span><span class="lc-sub">Tra cứu chính xác tên và định nghĩa 10 nhóm A01:2025&ndash;A10:2025 dùng khi lập báo cáo bảo mật và đối chiếu Checklist cả khoá.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-61 Rev. 3 — Khuyến nghị ứng phó sự cố &amp; quản trị rủi ro</span><span class="lc-sub">Hướng dẫn chuẩn của NIST về ghi chép phát hiện, ưu tiên xử lý, bảo quản bằng chứng và rút kinh nghiệm sau sự cố.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá báo cáo sau sự cố (Postmortem Culture)</span><span class="lc-sub">Cách viết báo cáo kỹ thuật trung thực, không đổ lỗi cá nhân mà tập trung vào sửa lỗi hệ thống và ngăn tái diễn.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.5 — 🧪 Lab 11: Full Capstone Audit & Project Milestone 11|||11.5 — 🧪 Lab chương 11: Tổng duyệt Phá–Vá–Test–Báo cáo + 🛠 Mốc dự án 11",
      slug: "sec-11-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn quy trình Chương 11 trên ứng dụng thử ClinicBook v2 (tìm 10 lỗ hổng C01–C10, vá tận gốc, khoá CI bằng 12 test node:test + ma trận phân quyền, chụp bằng chứng đã che và duyệt báo cáo 12 chương), kèm Mốc dự án 11 bảo vệ dự án cuối khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.5 · Capstone Lab &amp; Course Project Milestone 11</span>
<h2>Break, fix, lock in CI, and sign off a full 10-vulnerability capstone release — then defend your own project</h2>
<p class="lead">Across Lessons <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">11.1</a> to <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">11.4</a>, you practised each discipline of a real security engagement one stage at a time on ClinicBook: discovering all ten flaws, writing root-cause patches instead of band-aids, locking every fix into automated CI regression tests, and producing a redacted security report with a full-course sign-off gate. In this final capstone lab, you run the <strong>entire four-stage loop end to end</strong> on a fresh release candidate — <strong>ClinicBook v2 (Lab &amp; Dental Portal)</strong> running locally on <code>127.0.0.1</code> — and then complete <strong>Course Project Milestone 11</strong>: the final hardening, audit report, and mock-panel defense of your own course-long project.</p>

<h3>1. Real-world scenario: Final accreditation drill before ClinicBook v2 goes live</h3>
<p>Think of this capstone lab like a <strong>full hospital safety &amp; fire-accreditation dress rehearsal</strong> right before opening a new laboratory wing. In the previous four lessons, each specialist team inspected their own piece separately: one team found unlocked doors and faulty wiring (11.1), one replaced the locks and breaker panels properly (11.2), one wired door sensors to the central alarm board (11.3), and one filed the signed inspection dossier for the hospital director (11.4). Today, you lead the entire drill from first knock to final release signature.</p>
<p><strong>Your assignment (SWP391 capstone / OJT pre-launch scenario):</strong> Your team is shipping <strong>ClinicBook v2 — Lab &amp; Dental Portal</strong>, a new Node.js + SQLite module where patients search lab tests, view private diagnostic results, create invoices, upload X-rays via presigned URLs, and download PDF lab reports, while doctors view the triage board. A new teammate merged several features right before the Friday freeze. <strong>What if you skip any single stage of the Chapter 11 loop before deploying?</strong></p>
<ul>
<li>If you skip <strong>systematic discovery (11.1)</strong>, you might fix the obvious SQL injection on the catalog search while missing a silent <strong>IDOR / BOLA</strong> (Broken Object Level Authorization — IDOR at the API object level, <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>) exposing another patient’s confidential allergy record, a <strong>mass assignment</strong> bug (binding untrusted JSON fields like <code>role</code> directly to the DB, <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>), or an unauthenticated staff triage board leaking Stored XSS.</li>
<li>If you settle for <strong>band-aid fixes (11.2)</strong> — such as stripping <code>../</code> once on report downloads or bumping <code>session_version</code> without checking <code>/api/auth/refresh</code> — attackers bypass the strip with <code>....//</code> and keep refreshing stolen sessions long after the patient resets their password.</li>
<li>If you skip <strong>automated regression tests &amp; authorization matrices (11.3)</strong> — or skip triaging scanner output in <strong>SARIF</strong> (Static Analysis Results Interchange Format, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) — the very next Git merge conflict can silently re-open a critical flaw without anyone noticing.</li>
<li>If you skip <strong>redacted reporting &amp; operational sign-off (11.4)</strong> — including severity-based remediation deadlines (<strong>SLA P0/P1/P2</strong>: e.g., P0 Critical in 24h, P1 High in 7d, P2 Medium in 14d) — your report itself can leak live Bearer tokens, <strong>PII</strong> (Personally Identifiable Information such as full name/email), or <strong>PHI</strong> (Protected Health Information such as diagnoses and allergy notes), or the team closes the ticket at PR merge while forgetting to rotate a webhook secret already exposed in <code>/api/public-config</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 · 11.1</span><span class="lz-t">Find &amp; Confirm (C01–C10)</span><span class="lz-d">Run the starter baseline audit on vulnerable ClinicBook v2 (<code>127.0.0.1:18591</code>) to confirm <code>10/10 VULN</code> across all OWASP Top 10:2025 surfaces.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 · 11.2</span><span class="lz-t">Fix at the Root</span><span class="lz-d">Eliminate every flaw at the server trust boundary (<code>127.0.0.1:18592</code>) while proving legitimate flows (apostrophe queries, own PDFs, fresh tokens) keep working.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 · 11.3</span><span class="lz-t">Lock with CI &amp; Matrix</span><span class="lz-d">Run 12 automated <code>node:test</code> checks (<code>CAP-01..10</code>, a 20-cell Role &times; Endpoint matrix <code>CAP-11</code>, and a Red&rarr;Green proof <code>CAP-12</code>).</span></div>
<div class="lz-step"><span class="lz-k">Phase 4 · 11.4</span><span class="lz-t">Redact, Report &amp; Sign Off</span><span class="lz-d">Capture real BEFORE/AFTER HTTP evidence, redact tokens/secrets/PII/PHI, pass <code>lintReport()</code>, and clear all 12 course chapters including ops follow-ups.</span></div>
<div class="lz-step"><span class="lz-k">Finale · M11</span><span class="lz-t">Defend Your Project</span><span class="lz-d">Apply the exact same capstone pipeline to your registered course project, rehearse the 5-question panel defense, and write <strong>STAR-S</strong> (Situation–Task–Action–Result + Security takeaway) bullets for your README/CV.</span></div>
</div>

<p><strong>The attacker’s angle — why every link in this four-stage chain matters in documented public incidents:</strong></p>
<ul>
<li><strong>Discovery + asset inventory gap — Equifax (2017, <code>CVE-2017-5638</code>, Apache Struts):</strong> A patch was publicly available, yet the exposed dispute portal was missed during vulnerability scanning and patching, leading to a massive breach of sensitive consumer records (<a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Lesson 11.1</a>).</li>
<li><strong>Incomplete band-aid patch — Apache HTTP Server (2021, <code>CVE-2021-41773</code> &rarr; <code>CVE-2021-42013</code>):</strong> Version 2.4.49 introduced a path-traversal vulnerability (<code>CVE-2021-41773</code>); the fix in 2.4.50 was incomplete and bypassed via double URL encoding (<code>CVE-2021-42013</code>), forcing an emergency 2.4.51 release — exactly why our lab tests bypasses like <code>....//</code> instead of naive string replacement (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Lesson 11.2</a>).</li>
<li><strong>Injection across an entire product class — MOVEit Transfer (2023, <code>CVE-2023-34362</code>, Progress Software):</strong> SQL injection (<strong>A05:2025 Injection</strong>, formerly A03:2021) compromised enterprise file-transfer servers worldwide and triggered follow-up audits across related SQL endpoints, proving why you must patch the whole class and lock it with regression tests (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</li>
<li><strong>Unrestricted server-side outbound requests — Capital One (2019, SSRF to cloud metadata <code>169.254.169.254</code>):</strong> Misconfigured edge controls combined with SSRF (now merged into <strong>A01:2025 Broken Access Control</strong>, formerly A10:2021) and overly broad IAM permissions let an attacker fetch temporary cloud credentials (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>).</li>
</ul>

<div class="note-ct"><strong>Why ClinicBook v2’s flaws mirror real student-project findings:</strong> Three high-impact bugs planted in ClinicBook v2 come directly from real findings recorded in a production student project (no domain named; exact severity kept as logged): (1) <strong>Stale session revocation (15/11/2026)</strong> — password change incremented <code>roleVersion</code> in the database, yet REST middleware and <code>/auth/refresh</code> never compared the token version against the DB, letting leaked tokens stay active and refreshable for up to 30 days until centralized <code>401 SESSION_REVOKED</code> checks and DB tests were added (modelled in <code>C05</code>); (2) <strong>Unsafe presigned upload &amp; unowned key hijack (14/11/2026)</strong> — two presign routes signed client-supplied HTML/SVG/JS <code>Content-Type</code> values directly while the <code>complete</code> endpoint checked only a path prefix without checking key ownership (reproduced in a local MinIO lab, no production exploitation observed; fixed with shared content-type downgrading and <code>keyBelongsToUser</code>, plus a manual audit of pre-fix objects — modelled in <code>C08</code>); and (3) <strong>Public frontend secret leak (02/07/2026)</strong> — shipping a third-party key in <code>NEXT_PUBLIC_*</code> instead of proxying through the backend so rotation requires only a container restart (also in <code>C08</code>).</div>

<h3>2. Required Lab 11 deliverables (5 numbered tasks + hands-on submission)</h3>
<p>Work through all five tasks in order using the scripts in <code>chay/sec-11-5-lab/</code>. Simply running the four pre-built scripts is <strong>not enough</strong> to pass: Tasks 2 and 3 require you to write your own root-cause patch on a copy of <code>clinic-v2-app.mjs</code> and write your own Red&rarr;Green regression test, then paste the verified terminal output into your lab submission file (<code>lab-11-submission.md</code>).</p>
<ol>
<li><strong>Task 1 — Confirm the 10-bug baseline (Lesson 11.1):</strong> Run <code>node chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code> on <code>127.0.0.1:18591</code>. Record all 10 <code>[VULN]</code> entries (<code>C01</code>–<code>C10</code>), map each to its exact <strong>OWASP Top 10:2025</strong> slot (noting 2021 slots where moved), and confirm the output ends with <code>Baseline Audit: 10/10 VULN -&gt; Release Gate: BLOCKED</code>.</li>
<li><strong>Task 2 — Hand-patch at least 1 flaw yourself and verify all 10 root-cause fixes (Lesson 11.2):</strong> Copy <code>chay/sec-11-5-lab/clinic-v2-app.mjs</code> to <code>chay/sec-11-5-lab/my-clinic-v2-app.mjs</code>. Pick <strong>at least 1 vulnerability from <code>C01</code>–<code>C10</code></strong> (for example <code>C03</code> IDOR, <code>C04</code> negative invoice qty / mass assignment, or <code>C09</code> path traversal), delete its hardened branch in your copy, and <strong>re-implement the root-cause fix yourself</strong>. Trace all 10 server-boundary guards — parameterized SQL, doctor-only auth + HTML escaping, <code>patient_id</code> scoping, DTO allow-list + DB pricing, salted <code>scrypt</code> + <code>session_version</code> + <code>typ</code> verification on both <code>/api/me</code> and <code>/api/auth/refresh</code>, exact CORS + headers, SSRF URL gate, backend proxy + safe presign + <code>keyBelongsToUser</code>, <code>realpathSync</code> + report ownership, and recursive log redaction + <code>errorId</code> boundary — and verify <code>10/10 SECURE</code> including legitimate flows (searching <code>"women's health"</code>, downloading own <code>lab-201.pdf</code>, calling <code>/api/me</code> with the fresh token).</li>
<li><strong>Task 3 — Run the 12-test CI gate and write 1 Red&rarr;Green test of your own (Lesson 11.3):</strong> First run <code>node --test --test-reporter=spec chay/sec-11-5-lab/03-capstone-ci.test.mjs</code> and confirm <code>pass 12 / fail 0</code>, including the 20-cell Role &times; Endpoint matrix (<code>CAP-11</code>) and the Red&rarr;Green proof (<code>CAP-12</code>). Next, create <code>chay/sec-11-5-lab/my-red-green.test.mjs</code> with <strong>1 new Red&rarr;Green test (<code>CAP-13</code>)</strong> for the flaw you patched in Task 2: write a shared assertion helper, prove it passes on your patched copy, and use <code>assert.rejects</code> against <code>regressions: { &lt;your_flag&gt;: true }</code> to prove it turns RED when the bug is re-injected. Paste the diff of your patch and your test output into <code>lab-11-submission.md</code>.</li>
<li><strong>Task 4 — Capture redacted BEFORE/AFTER evidence, lint the report, and evaluate the Release Gate (Lesson 11.4):</strong> Run <code>node chay/sec-11-5-lab/04-capstone-report-gate.mjs</code>. Verify that Bearer tokens, webhook secrets, patient names (PII), and clinical notes/summaries (PHI) are redacted cleanly, that a sloppy draft is rejected by <code>lintReport()</code>, and that Scenario A holds release (<code>10/12 PASS -&gt; CONDITIONAL HOLD</code>) until operational follow-ups (<code>Ch07</code> v1 secret revocation + <code>Ch09</code> pre-fix log purge &amp; backup drill) are completed for Scenario B (<code>12/12 PASS -&gt; APPROVED FOR PRODUCTION LAUNCH</code>).</li>
<li><strong>Task 5 — Complete Course Project Milestone 11 &amp; Panel Defense Prep:</strong> Follow the 5-step workflow (Find &rarr; Fix &rarr; CI &rarr; Report &rarr; Defend) in the <strong>Milestone 11</strong> section below on your own course project repository and rehearse answers to all 5 defense-panel questions.</li>
</ol>

<p>The architectural stack below maps all ten ClinicBook v2 vulnerabilities (<code>C01</code>–<code>C10</code>) to the four defense layers you must keep intact:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · HTTP Edge &amp; Browser (C02, C06)</span><span class="lz-v">Exact CORS <code>Set</code> allow-list + <code>Vary: Origin</code>, baseline headers (<code>CSP</code>, <code>nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Referrer-Policy</code>), and HTML escaping on <code>/staff/triage-board</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Auth, Sessions &amp; Access Control (C02, C03, C04, C05)</span><span class="lz-v">Salted <code>scrypt</code> + <code>timingSafeEqual</code>, centralized <code>authenticate(req, { expectedType })</code> verifying <code>alg</code>, <code>exp</code>, <code>typ</code>, and <code>session_version</code> on both <code>/api/me</code> and <code>/api/auth/refresh</code>; doctor RBAC; <code>patient_id</code> ownership scoping; DTO allow-list &amp; DB-authoritative pricing.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Data, Files, Uploads &amp; Outbound Calls (C01, C07, C08, C09)</span><span class="lz-v">Parameterized SQLite queries; SSRF URL/IP/host allow-list gate; backend proxy with rotated webhook secret <code>v2-rotated</code>; shared <code>safePresignContentType</code> + <code>keyBelongsToUser</code>; strict regex + <code>fs.realpathSync</code> + DB ownership on PDF reports.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Logging, Error Boundary &amp; CI/Release Gate (C10 + 11.3/11.4)</span><span class="lz-v">Recursive <code>redactForLog()</code> + opaque <code>500 { error: 'INTERNAL_ERROR', errorId }</code>; 12-test <code>node:test</code> CI suite; redacted BEFORE/AFTER evidence; report linter; 12-chapter release sign-off gate.</span></div>
</div>

<h3>3. Runnable starter code: Phase 1 vulnerable baseline audit on ClinicBook v2</h3>

<div class="callout warn"><strong>Ethics &amp; safety rule for all demos in this lab:</strong> Every server and probe in <code>chay/sec-11-5-lab/</code> binds strictly to <code>127.0.0.1</code> (ports <code>18591</code>–<code>18596</code>), runs against an in-memory SQLite database and temporary folders created via <code>fs.mkdtempSync</code>, and closes sockets and removes temporary directories cleanly inside <code>finally</code> / <code>test.after</code>. Never run SQLi, XSS, IDOR, SSRF, or path-traversal probes against any real hospital, university, or production website without explicit written authorization.</div>

<p><strong>Quick Node.js syntax note before running:</strong> Built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) works without extra CLI flags from Node &ge; 22.13 / 23.4 (printing an <code>ExperimentalWarning</code> is normal; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>). In <code>clinic-v2-app.mjs</code>, notice the helper <code>signToken</code> uses built-in <code>node:crypto</code> HMAC-SHA256 strictly so this lab runs with zero <code>npm install</code>; in real production apps, always use a vetted JWT library (such as <code>jose</code>) with an explicit algorithm allow-list. Also note that <code>server.closeAllConnections?.()</code> uses optional chaining (<code>?.</code>) to close idle HTTP keep-alive sockets immediately so test scripts exit in milliseconds without hanging.</p>

<p><strong>Starter Script 1 — Run the Phase 1 vulnerable audit (<code>chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code>):</strong> Below are the core attack probes executed against ClinicBook v2 in vulnerable mode (full runnable script is in <code>chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-5-lab/01-capstone-starter-audit.mjs (core Phase 1 probes)</span>
<span class="tok-comment">// Run: node chay/sec-11-5-lab/01-capstone-starter-audit.mjs</span>
import { startClinicV2, signToken, hashWeakSha256 } from './clinic-v2-app.mjs';

const PORT = 18591;
const app = await startClinicV2({ port: PORT, mode: 'vulnerable' });

try {
  const base = app.baseUrl;
  const anAccess = signToken({ sub: 'u-an', role: 'patient', ver: 1, typ: 'access' });
  const anRefresh = signToken({ sub: 'u-an', role: 'patient', ver: 1, typ: 'refresh' });
  const authAn = { Authorization: &#96;Bearer &#36;{anAccess}&#96; };

  <span class="tok-comment">// C01: SQL Injection UNION dump from users table</span>
  const r1 = await fetch(&#96;&#36;{base}/api/lab-tests?category=&#36;{encodeURIComponent("' UNION SELECT id, display_name, password_hash, 0 FROM users--")}&#96;);
  <span class="tok-comment">// C02: Unauthenticated staff triage board renders raw &lt;capstone-xss-probe&gt;</span>
  const r2 = await fetch(&#96;&#36;{base}/staff/triage-board&#96;);
  <span class="tok-comment">// C03: Patient u-an reads u-binh's confidential lab result lr-202</span>
  const r3 = await fetch(&#96;&#36;{base}/api/lab-results/lr-202&#96;, { headers: authAn });
  <span class="tok-comment">// C04: Mass assignment (role=admin) + negative invoice qty (-2) &amp; forged unitPrice</span>
  <span class="tok-comment">// C05: Unsalted SHA-256 + old access/refresh tokens still return 200 after password change</span>
  <span class="tok-comment">// C06: Reflected arbitrary Origin + Credentials: true + missing CSP/nosniff</span>
  <span class="tok-comment">// C07: SSRF fetches local internal billing stub /_internal/billing-meta</span>
  <span class="tok-comment">// C08: /api/public-config leaks webhook secret; SVG presigned; foreign key hijacked</span>
  <span class="tok-comment">// C09: Path traversal bypasses naive '../' strip using '....//clinic-v2-secret.txt'</span>
  const r9 = await fetch(&#96;&#36;{base}/api/reports?file=&#36;{encodeURIComponent('....//clinic-v2-secret.txt')}&#96;, { headers: authAn });
  <span class="tok-comment">// C10: Plaintext Bearer token written to serverLogs + 500 leaks internal file path</span>
  const r10 = await fetch(&#96;&#36;{base}/api/debug-crash&#96;, { headers: authAn });
} finally {
  await app.close();
}</code></pre>

<p>Real output when running <code>node chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code>:</p>
<div class="out">=== CAPSTONE LAB 11 PHASE 1: VULNERABLE BASELINE AUDIT (http://127.0.0.1:18591) ===
[VULN] C01 | A05:2025    | SQL Injection on GET /api/lab-tests
       Evidence: UNION dumped 3 rows; doctor hash prefix=14d472e3e906...
[VULN] C02 | A05/A01:2025 | Stored XSS + Missing Auth on GET /staff/triage-board
       Evidence: HTTP 200 (no auth); raw &lt;capstone-xss-probe&gt; rendered unescaped
[VULN] C03 | A01:2025    | IDOR / BOLA on GET /api/lab-results/:id
       Evidence: u-an read lr-202 owner=u-binh summary="IgE elevated - private record"
[VULN] C04 | A01/A06:2025 | Mass Assignment + Client-Trusted Pricing
       Evidence: role escalated to "admin"; invoice accepted qty=-2 totalVnd=-2000
[VULN] C05 | A07/A04:2025 | Weak Hash + Stale Access/Refresh Tokens After Reset
       Evidence: unsaltedSHA256=true; oldAccess /api/me=200; oldRefresh /refresh=200; refreshAsAccess=200
[VULN] C06 | A02:2025    | Reflected CORS Credentials + Missing Security Headers
       Evidence: ACAO=https://evil-clinic.example ACAC=true CSP=MISSING nosniff=MISSING
[VULN] C07 | A01:2025    | SSRF on POST /api/lab/import-partner-logo
       Evidence: Server fetched internal endpoint: {"service":"internal-lab-billing","env":"private-loopback"}
[VULN] C08 | A01/A02:2025 | Leaked Public Secret + SVG Presign + Key Hijack
       Evidence: leakedSecretPrefix=whsec_live_dem...; signed=image/svg+xml; hijackedKey=lab-uploads/u-binh/xray.pdf
[VULN] C09 | A01:2025    | Path Traversal Bypassing Naive Strip on GET /api/reports
       Evidence: Bypassed strip with ....// -&gt; read outside reports/: "INTERNAL_DB_BACKUP_ENV_SAMPLE"
[VULN] C10 | A09/A10:2025 | Plaintext Bearer in Logs + Verbose 500 Stack Trace
       Evidence: bearerInLogs=true; 500 error="SQLITE_BUSY: database is locked at /srv/clinicbook/db/main.sqlite"
Baseline Audit: 10/10 VULN -&gt; Release Gate: BLOCKED</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — fixing symptoms with band-aids that pass a quick manual click-test.</strong> Look closely at <code>C09</code> and <code>C05</code> in the output above. In <code>C09</code>, the vulnerable code already tried a band-aid: <code>fileParam.replace(/&#92;.&#92;.&#92;//g, '')</code> — and the payload <code>....//clinic-v2-secret.txt</code> collapsed cleanly into <code>../clinic-v2-secret.txt</code> and read the secret file outside <code>reports/</code>! In <code>C05</code>, changing the password already bumped <code>session_version</code> in SQLite — yet because neither <code>/api/me</code> nor <code>/api/auth/refresh</code> checked <code>claims.ver === user.session_version</code> (nor checked <code>claims.typ</code>), the stolen refresh token both kept minting new tokens and worked directly as an access token. Always fix the underlying invariant, never a single attack string.</p></div>

<h3>4. Three-tier hints (try on your own before opening the next tier)</h3>
<p>Work through these three progressive hints only when you get stuck. Do not jump straight to the reference solution before trying to patch at least half of <code>C01</code>–<code>C10</code> yourself.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction &amp; grouping the 10 flaws</div><div class="lz-nsub">Group all ten findings into four concrete tracks: (a) <strong>Injection &amp; Output Boundaries</strong> (<code>C01</code> parameterized SQL, <code>C02</code> HTML escape + doctor RBAC, <code>C09</code> strict filename regex + canonical path boundary); (b) <strong>Identity, Sessions &amp; Access Control</strong> (<code>C03</code> <code>patient_id</code> scoping, <code>C04</code> DTO allow-list + DB price + positive integer qty, <code>C05</code> salted <code>scrypt</code> + centralized token-type &amp; <code>session_version</code> check); (c) <strong>Edge, Outbound &amp; Storage Secrets</strong> (<code>C06</code> exact CORS <code>Set</code> + headers, <code>C07</code> HTTPS + private-IP block + host allow-list, <code>C08</code> server proxy + <code>safePresignContentType</code> + <code>keyBelongsToUser</code>); and (d) <strong>Observability &amp; Governance</strong> (<code>C10</code> recursive redaction + opaque <code>errorId</code>, plus CI matrix and redacted report gate).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact invariants &amp; OWASP Top 10:2025 mapping</div><div class="lz-nsub">Check every OWASP Top 10:2025 slot accurately: <code>C01</code> &amp; <code>C02</code> map to <strong>A05:2025 Injection</strong> (formerly A03:2021; <code>C02</code> also <strong>A01:2025</strong> for missing auth); <code>C03</code>, <code>C04</code>, <code>C07</code> (SSRF merged into A01 in 2025, formerly A10:2021), <code>C08</code> (key hijack), and <code>C09</code> map to <strong>A01:2025 Broken Access Control</strong> (<code>C04</code> pricing also <strong>A06:2025 Insecure Design</strong>); <code>C05</code> maps to <strong>A07:2025 Authentication Failures</strong> &amp; <strong>A04:2025 Cryptographic Failures</strong>; <code>C06</code> &amp; <code>C08</code> (frontend secret) map to <strong>A02:2025 Security Misconfiguration</strong>; <code>C10</code> maps to <strong>A09:2025 Logging &amp; Alerting Failures</strong> &amp; <strong>A10:2025 Mishandling of Exceptional Conditions</strong>. Remember two subtle boundaries: CORS is enforced only by browsers (never replaces auth), and <code>validatePartnerLogoUrl</code> in our offline lab checks URL/IP literals — in production, you must also resolve DNS, validate the resolved IP, pin the IP on connect, and set <code>redirect: 'error'</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Implementation blueprint for the trickiest guards</div><div class="lz-nsub">In <code>authenticate(req, { expectedType })</code>: verify <code>header.alg === 'HS256'</code>, compare HMAC bytes with <code>crypto.timingSafeEqual</code> (checking lengths first), enforce <code>claims.exp &gt; now</code>, enforce <code>(claims.typ || 'access') === expectedType</code> (rejecting refresh tokens on <code>/api/me</code> with <code>401 WRONG_TOKEN_TYPE</code>), and query SQLite for <code>session_version</code> (returning <code>401 SESSION_REVOKED</code> on mismatch). In <code>resolveSafeReportPath</code>: enforce <code>/^[a-z0-9-]+&#92;.pdf$/i</code>, resolve with <code>path.resolve</code>, verify <code>fs.realpathSync(candidate).startsWith(reportsDir + path.sep)</code>, AND check DB ownership in <code>report_files</code>. In <code>redactEvidence()</code>: mask Bearer tokens, webhook secrets, AND patient PII/PHI fields (<code>patient_name</code>, <code>symptom_note</code>, <code>summary</code>) so the report itself passes <code>lintReport()</code> with zero raw leaks.</div></div></div>
</div>

<h3>5. Grading rubric (total: 10.0 points)</h3>
<p>Score your own work strictly against verifiable outputs and test logs — never award points just because code “looks right” when reading by eye.</p>

<table>
<thead>
<tr><th>Criterion</th><th>Max pts</th><th>Pass evidence (full points)</th><th>Common reason points are lost</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Baseline Discovery &amp; OWASP 2025 Mapping (11.1)</strong></td><td><strong>2.0</strong></td><td><code>01-capstone-starter-audit.mjs</code> confirms <code>10/10 VULN</code> (<code>C01</code>–<code>C10</code>), with accurate OWASP Top 10:2025 mapping (including SSRF under <code>A01:2025</code> and Injection under <code>A05:2025</code>).</td><td>Stopping after fixing 3–4 obvious bugs or citing outdated 2021 slot numbers without noting the 2025 change.</td></tr>
<tr><td><strong>2. Root-Cause Fixes + Own Patch + Legitimate Flows (11.2)</strong></td><td><strong>2.5</strong></td><td><code>02-capstone-hardened-verify.mjs</code> prints <code>10/10 SECURE</code> (blocking every bypass while keeping <code>"women's health"</code>, own PDF download, and fresh-token login working) <strong>AND</strong> <code>lab-11-submission.md</code> includes your own re-implemented patch for &ge; 1 flaw (<code>C01</code>–<code>C10</code>) in <code>my-clinic-v2-app.mjs</code>.</td><td>Only reading or running the pre-built script without patching a flaw yourself, applying band-aids (stripping quotes or <code>../</code>), forgetting <code>/api/auth/refresh</code>, or breaking legitimate user flows.</td></tr>
<tr><td><strong>3. CI Regression Suite, Authz Matrix &amp; Own Red&rarr;Green Test (11.3)</strong></td><td><strong>2.0</strong></td><td><code>03-capstone-ci.test.mjs</code> passes <code>12/12</code> via <code>node --test --test-reporter=spec</code> (including 20-cell matrix <code>CAP-11</code> and <code>CAP-12</code>) <strong>AND</strong> your own <code>my-red-green.test.mjs</code> (<code>CAP-13</code>) proves your assertion turns RED via <code>assert.rejects</code> on an injected flaw and GREEN on your patch.</td><td>Only running the reference suite without writing your own Red&rarr;Green test, writing happy-path-only assertions, asserting loose <code>status !== 200</code>, or mocking away the SQL/auth boundary.</td></tr>
<tr><td><strong>4. Redacted Evidence, Report Lint &amp; Release Gate (11.4)</strong></td><td><strong>2.0</strong></td><td><code>04-capstone-report-gate.mjs</code> produces redacted BEFORE/AFTER HTTP evidence (tokens, secrets, PII, PHI all masked), passes <code>lintReport()</code> with <code>errors=0</code>, and distinguishes Scenario A (<code>10/12 CONDITIONAL HOLD</code>) from Scenario B (<code>12/12 APPROVED</code>).</td><td>Pasting live Bearer tokens or patient clinical notes into the report, or signing off release before operational follow-ups (key rotation, log purge) finish.</td></tr>
<tr><td><strong>5. Milestone 11 Application &amp; Panel Defense</strong></td><td><strong>1.5</strong></td><td>Course project repo contains complete audit report, green CI tests, signed 12-chapter checklist, and crisp STAR-S / R-E-F-T answers for all 5 defense-panel questions.</td><td>Hand-waving during defense (“we installed Helmet so we are secure”) without concrete exploit proof, trade-offs, or ops follow-up steps.</td></tr>
</tbody>
</table>

<h3>6. Root-cause comparison &amp; the Spring Boot / Java 21 parallel</h3>
<p>Review the five traps below where students most often think a patch is complete when it still fails a senior AppSec review:</p>

<table>
<thead>
<tr><th>Finding</th><th>Incomplete fix (fails capstone review)</th><th>Root-cause fix (earns full credit)</th></tr>
</thead>
<tbody>
<tr><td><strong>C04 · Invoice &amp; Profile</strong></td><td>Hide the <code>role</code> input in React and put <code>min="1"</code> on the HTML quantity box.</td><td>Allow-list only <code>displayName</code> on <code>PATCH /api/profile</code>; enforce <code>Number.isInteger(qty) &amp;&amp; qty &gt;= 1 &amp;&amp; qty &lt;= 10</code> and fetch <code>price_vnd</code> strictly from SQLite <code>lab_tests</code>.</td></tr>
<tr><td><strong>C05 · Session Revocation</strong></td><td>Increment <code>session_version</code> on password change and check it only on <code>GET /api/me</code>.</td><td>Route every protected endpoint <em>and</em> <code>POST /api/auth/refresh</code> through one centralized <code>authenticate(req, { expectedType })</code> checking <code>alg</code>, <code>exp</code>, <code>typ</code>, and <code>session_version</code> (<code>401 SESSION_REVOKED</code>).</td></tr>
<tr><td><strong>C08 · Secret &amp; Upload</strong></td><td>Delete <code>NEXT_PUBLIC_LAB_WEBHOOK_SECRET</code> from code and check <code>/^lab-uploads&#92;//</code> on complete.</td><td>Rotate the leaked v1 secret at the provider (<code>v2-rotated</code> behind a server proxy), downgrade active MIME/extensions to <code>application/octet-stream</code> via shared <code>safePresignContentType</code>, enforce <code>keyBelongsToUser</code> (<code>403 KEY_NOT_OWNED</code>), and audit legacy objects.</td></tr>
<tr><td><strong>C09 · Report Download</strong></td><td>Call <code>fileParam.replace(/&#92;.&#92;.&#92;//g, '')</code> and serve the file if it exists.</td><td>Enforce strict allow-list regex <code>/^[a-z0-9-]+&#92;.pdf$/i</code>, verify canonical <code>fs.realpathSync</code> stays inside <code>reportsDir</code>, AND enforce DB ownership (<code>patient_id</code> or doctor role).</td></tr>
<tr><td><strong>C10 &amp; 11.4 · Evidence</strong></td><td>Redact <code>Authorization</code> in logs but copy-paste raw JSON response bodies into the PDF report.</td><td>Run recursive <code>redactForLog()</code> in the server logger, return opaque <code>errorId</code> on 500s, AND pass all captured report evidence through <code>redactEvidence()</code> + <code>lintReport()</code> before sharing.</td></tr>
</tbody>
</table>

<p><strong>On the Spring Boot 3 / Java 21 side:</strong> If your OJT project at FPT Software runs Spring Boot 3 / Spring Security 6, the same server-boundary ideas map cleanly to Java <code>record</code> DTOs (validated via <code>@Valid @RequestBody</code>), method-level security annotations (<code>@PreAuthorize</code> — requiring both <code>@EnableMethodSecurity</code> on <code>SecurityConfig</code> <em>and</em> a <code>JwtAuthenticationConverter</code> that maps your JWT role claim to Spring’s <code>ROLE_DOCTOR</code> authority), <code>@AuthenticationPrincipal Jwt</code>, and canonical <code>Path.toRealPath()</code> checks (catching <code>NoSuchFileException</code> so missing files return <code>404</code> rather than an unhandled <code>500</code>). <em>(Illustrative partial snippet covering selected guards <code>C02</code>, <code>C03</code>, <code>C04</code>, and <code>C09</code> — not a complete drop-in equivalent of the full 10-flaw Node.js server, and not executed in this lab. In a standard Java project, place each <code>public</code> type in its own <code>.java</code> file with its imports.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3 / Java 21 partial parallel for C02, C03, C04, C09 (not executed in this lab)</span>
<span class="tok-comment">// 1) CreateInvoiceDto.java — immutable record blocks mass assignment &amp; negative qty (C04)</span>
<span class="tok-comment">//    Note: @NotBlank/@Min/@Max only trigger when the controller parameter is annotated with @Valid.</span>
public record CreateInvoiceDto(
    @NotBlank String testId,
    @Min(1) @Max(10) int qty
) {}

<span class="tok-comment">// 2) ClinicV2HardenedController.java — requires @EnableMethodSecurity AND a JwtAuthenticationConverter</span>
<span class="tok-comment">//    in SecurityConfig mapping the JWT role claim (e.g. "doctor") to GrantedAuthority "ROLE_DOCTOR".</span>
@RestController
@RequestMapping("/api")
public class ClinicV2HardenedController {
  private final LabTestRepository labTests;
  private final LabResultRepository labResults;
  private final Path reportsRoot;

  @PostMapping("/invoices")
  public ResponseEntity&lt;InvoiceDto&gt; createInvoice(
      @Valid @RequestBody CreateInvoiceDto dto, <span class="tok-comment">// @Valid enforces @NotBlank/@Min(1)/@Max(10)</span>
      @AuthenticationPrincipal Jwt jwt) {
    <span class="tok-comment">// C04: look up authoritative price from DB; never accept unitPrice from request body</span>
    LabTest test = labTests.findById(dto.testId())
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND, "TEST_NOT_FOUND"));
    long totalVnd = test.getPriceVnd() * dto.qty();
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(InvoiceDto.of(jwt.getSubject(), test.getId(), dto.qty(), totalVnd));
  }

  @GetMapping("/lab-results/{id}")
  public LabResultDto getLabResult(@PathVariable String id, @AuthenticationPrincipal Jwt jwt) {
    <span class="tok-comment">// C03: scope query strictly by patientId from verified JWT subject (doctors use a separate branch)</span>
    return labResults.findByIdAndPatientId(id, jwt.getSubject())
        .map(LabResultDto::from)
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
  }

  @PreAuthorize("hasRole('DOCTOR')") <span class="tok-comment">// Requires JwtAuthenticationConverter -&gt; ROLE_DOCTOR</span>
  @GetMapping("/staff/triage-board")
  public List&lt;TriageItemDto&gt; getTriageBoard() {
    <span class="tok-comment">// C02: doctor-only role check enforced on server; frontend template auto-escapes text</span>
    return labResults.findAllTriageItems();
  }

  @GetMapping("/reports")
  public Resource downloadReport(@RequestParam String file, @AuthenticationPrincipal Jwt jwt) throws IOException {
    <span class="tok-comment">// C09: strict filename allow-list + canonical realpath boundary + DB ownership check</span>
    if (!file.matches("^[a-z0-9-]+&#92;&#92;.pdf$")) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_FILE");
    }
    Path rootReal = reportsRoot.toRealPath();
    Path targetReal;
    try {
      targetReal = rootReal.resolve(file).toRealPath();
    } catch (NoSuchFileException ex) {
      <span class="tok-comment">// Catch NoSuchFileException explicitly so missing files return 404 instead of 500</span>
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "NOT_FOUND");
    }
    if (!targetReal.startsWith(rootReal)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_FILE");
    }
    if (!labResults.userOwnsReport(file, jwt.getSubject())) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    return new UrlResource(targetReal.toUri());
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — closing the security ticket the moment the pull request merges, while forgetting operational follow-ups.</strong> Fixing code stops <em>future</em> abuse, not past exposure. If <code>NEXT_PUBLIC_LAB_WEBHOOK_SECRET</code> was already pushed to a public build (<code>C08</code>), the v1 key must be revoked and rotated at the provider. If <code>image/svg+xml</code> uploads were allowed before today, existing objects in the storage bucket still carry the old <code>Content-Type</code> and need a prefix audit. If raw Bearer tokens were logged before today (<code>C10</code>), old log archives must be purged or rotated. That is why Phase 4’s Release Gate returns <code>CONDITIONAL HOLD</code> in Scenario A even when all 12 CI tests are green.</p></div>

<h3>7. How companies do it &amp; What interviewers will ask</h3>
<p><strong>How real engineering teams run a capstone-style pre-launch security sign-off:</strong> Before shipping a sensitive module (healthcare, fintech, student portals, or enterprise SaaS), teams follow a four-checkpoint release protocol: (1) <strong>Security Audit &amp; Triage Ticket</strong> linking every confirmed finding to an OWASP/CWE ID, business impact, and SLA; (2) <strong>Root-Cause PR with Mandatory Regression Test</strong> (“no regression test, no close” — including negative authorization assertions and Red&rarr;Green verification); (3) <strong>Branch-Protected CI Gate</strong> running SAST/secret scans, dependency audit, and security regression tests on every PR (including automated Dependabot/Renovate PRs) while keeping in mind that CI gates complement — never replace — human threat modeling and periodic penetration testing; and (4) <strong>Operational Sign-off</strong> verifying rotated credentials, cleaned legacy storage/logs, and a tested backup restore before lifting the release hold.</p>

<p><strong>Three capstone interview questions (with crisp answers ready for OJT / junior backend interviews):</strong></p>
<ol>
<li><strong>“Walk me through how you audited and hardened a full backend module from start to finish.”</strong><br>
<em>Short answer:</em> Follow the four-stage Chapter 11 loop: first map routes and trust boundaries and confirm concrete vulnerabilities locally with safe probes; second, fix root causes in shared server guards (never band-aids like regex-stripping <code>../</code>) and re-test legitimate edge cases like apostrophes; third, lock every finding into automated CI regression tests plus a Role &times; Endpoint matrix and verify Red&rarr;Green; fourth, write a redacted BEFORE/AFTER security report and hold production launch until operational follow-ups (key rotation, legacy file/log cleanup) are signed off.</li>
<li><strong>“Our CI security regression suite has 12 green tests after fixing a leaked API key and a plaintext logging bug. Can we deploy immediately?”</strong><br>
<em>Short answer:</em> Not yet — that is a <code>CONDITIONAL HOLD</code>. Green CI tests prove the <em>new</em> code stops future leaks, but they cannot revoke an already-exposed v1 API key at the third-party provider or scrub plaintext Bearer tokens already written to pre-fix log files. Production sign-off requires both green code gates and verified operational cleanup.</li>
<li><strong>“How do you prove your security regression test actually works and isn’t just passing by accident?”</strong><br>
<em>Short answer:</em> Run a Red&rarr;Green negative control (like <code>CAP-12</code> in this lab): temporarily re-introduce the bug (or run the new test against the commit right before the patch) and confirm the test fails with the exact vulnerability signal, then apply the fix and verify it turns green — and avoid weak assertions like <code>status !== 200</code> that could pass due to an unrelated 500 crash.</li>
</ol>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Compare your patches, CI tests, and report pipeline against the three complete reference scripts in <code>chay/sec-11-5-lab/</code>. Every line of output below comes directly from running these scripts locally on Node.js v26.8.1 with zero external packages.</p>

<p><strong>Reference Script 2 — Phase 2 hardened root-cause verification (<code>chay/sec-11-5-lab/02-capstone-hardened-verify.mjs</code> + all 10 root-cause guards in <code>clinic-v2-app.mjs</code>):</strong> Below are the core guard snippets for every single finding (<code>C01</code>–<code>C10</code>) with exact line numbers in <code>chay/sec-11-5-lab/clinic-v2-app.mjs</code> so you can verify all ten against Task 2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Core root-cause guards for C01-C10 in chay/sec-11-5-lab/clinic-v2-app.mjs</span>
<span class="tok-comment">// Run verification: node chay/sec-11-5-lab/02-capstone-hardened-verify.mjs</span>

<span class="tok-comment">// C01 (lines 285-292): Parameterized SQLite query — blocks UNION, keeps "women's health" working</span>
const rows = db.prepare('SELECT id, test_name, category, price_vnd FROM lab_tests WHERE category = ?').all(category);

<span class="tok-comment">// C02 (lines 53-60, 295-308): Doctor-only RBAC + escapeHtml() on /staff/triage-board</span>
if (auth.user.role !== 'doctor') { res.writeHead(403); return res.end(JSON.stringify({ error: 'FORBIDDEN' })); }
const items = rows.map((r) =&gt; &#96;&lt;li&gt;&#36;{escapeHtml(r.patient_name)}: &#36;{escapeHtml(r.symptom_note)}&lt;/li&gt;&#96;).join('');

<span class="tok-comment">// C03 (lines 311-325): Scope lab result query by patient_id (IDOR / BOLA -&gt; 404)</span>
const row = auth.user.role === 'doctor'
  ? db.prepare('SELECT * FROM lab_results WHERE id = ?').get(id)
  : db.prepare('SELECT * FROM lab_results WHERE id = ? AND patient_id = ?').get(id, auth.user.id);

<span class="tok-comment">// C04 (lines 328-371): Allow-list displayName only + integer qty 1..10 &amp; DB price_vnd</span>
db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(nextName, auth.user.id);
if (!Number.isInteger(body.qty) || body.qty &lt; 1 || body.qty &gt; 10) { res.writeHead(400); return res.end(JSON.stringify({ error: 'INVALID_QTY' })); }
const totalVnd = testRow.price_vnd * body.qty;

<span class="tok-comment">// C05 (lines 25-38, 217-248, 381-400): Salted scrypt + centralized authenticate(req, { expectedType })</span>
<span class="tok-comment">// Checks header.alg === 'HS256', timingSafeEqual HMAC, exp &gt; now, claims.typ === expectedType, and claims.ver === user.session_version -&gt; 401 SESSION_REVOKED</span>

<span class="tok-comment">// C06 (lines 15, 254-267): Baseline headers + exact CORS Set allow-list + Vary: Origin</span>
res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
res.setHeader('X-Content-Type-Options', 'nosniff');
res.setHeader('X-Frame-Options', 'DENY');
if (origin &amp;&amp; ALLOWED_ORIGINS.has(origin)) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }

<span class="tok-comment">// C07 (lines 79-106, 403-420): SSRF URL gate — HTTPS only, no userinfo, block private/loopback IP, host allow-list</span>
export function validatePartnerLogoUrl(rawUrl) {
  let parsed;
  try { parsed = new URL(String(rawUrl || '')); } catch { return { ok: false, reason: 'INVALID_URL' }; }
  if (parsed.protocol !== 'https:') return { ok: false, reason: 'HTTPS_REQUIRED' };
  if (parsed.username || parsed.password) return { ok: false, reason: 'USERINFO_DISALLOWED' };
  if (isBlockedIpLiteral(parsed.hostname)) return { ok: false, reason: 'PRIVATE_OR_LOOPBACK_IP' };
  if (!ALLOWED_LOGO_HOSTS.has(parsed.hostname.toLowerCase())) return { ok: false, reason: 'HOST_NOT_ALLOWED' };
  return { ok: true, url: parsed.toString() };
}

<span class="tok-comment">// C08 (lines 62-77, 423-478): Proxy secret v2-rotated + safePresignContentType + keyBelongsToUser</span>
export function safePresignContentType(clientType, filename) {
  const ct = String(clientType || '').toLowerCase().split(';')[0].trim();
  const ext = path.extname(String(filename || '')).toLowerCase();
  const activeTypes = /(html|svg|javascript|ecmascript|xml)/i;
  const activeExts = new Set(['.html', '.htm', '.svg', '.js', '.mjs', '.xml', '.xhtml']);
  if (!ct || activeTypes.test(ct) || activeExts.has(ext)) return 'application/octet-stream';
  return ct;
}
export function keyBelongsToUser(objectKey, userId) {
  const key = String(objectKey || '');
  if (!key || key.includes('..') || key.includes('&#92;&#92;')) return false;
  return key.startsWith(&#96;lab-uploads/&#36;{userId}/&#96;);
}

<span class="tok-comment">// C09 (lines 120-128, 481-501): Strict PDF regex + canonical realpathSync + DB ownership</span>
function resolveSafeReportPath(reportsDir, fileParam) {
  if (typeof fileParam !== 'string' || !/^[a-z0-9-]+&#92;.pdf$/i.test(fileParam)) return null;
  const candidate = path.resolve(reportsDir, fileParam);
  if (!candidate.startsWith(reportsDir + path.sep) || !fs.existsSync(candidate)) return null;
  const realTarget = fs.realpathSync(candidate);
  return realTarget.startsWith(reportsDir + path.sep) ? realTarget : null;
}

<span class="tok-comment">// C10 (lines 17-19, 108-118, 270-275, 510-520): Recursive log redaction + opaque 500 errorId</span>
export function redactForLog(value) {
  if (Array.isArray(value)) return value.map(redactForLog);
  if (value &amp;&amp; typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : redactForLog(v);
    return out;
  }
  return value;
}</code></pre>

<p>Real output when running <code>node chay/sec-11-5-lab/02-capstone-hardened-verify.mjs</code>:</p>
<div class="out">=== CAPSTONE LAB 11 PHASE 2: HARDENED ROOT-CAUSE VERIFICATION (http://127.0.0.1:18592) ===
[PASS] C01 | Parameterized SQL -&gt; UNION rows=0; legit "women's health" rows=1 (t-iron)
[PASS] C02 | Staff Authz + Escaped HTML -&gt; anon=401, patient=403, doctor=200, escaped=true
[PASS] C03 | Scoped Lab Result Ownership -&gt; other patient lr-202=404; own lr-201=200
[PASS] C04 | DTO Allow-list &amp; DB Pricing -&gt; role stayed "patient"; negQty=400; forged unitPrice ignored (totalVnd=500000)
[PASS] C05 | Scrypt + Full Session Revocation -&gt; scrypt=true; oldAccess=401(SESSION_REVOKED); oldRefresh=401(SESSION_REVOKED); freshAccess=200; refreshAsAccess=401
[PASS] C06 | Exact CORS + Security Headers -&gt; evilACAO=none; trustedACAO=https://clinicbook.local; Vary=Origin; CSP+nosniff+DENY present
[PASS] C07 | SSRF URL &amp; Allow-list Gate -&gt; loopback=400; hexIP=400; allowListedPartner=200
[PASS] C08 | Proxy Secret + Safe Presign &amp; Key Ownership -&gt; publicConfig keyVersion=v2-rotated; SVG-&gt;application/octet-stream; foreignKey=403(KEY_NOT_OWNED)
[PASS] C09 | Safe Report Path + Ownership -&gt; traversal=400; foreignPdf=404; ownPdf=200
[PASS] C10 | Log Redaction + Safe Error Boundary -&gt; rawBearerInLogs=false; redactedMarker=true; 500={error:INTERNAL_ERROR, errorId:err-a38ba037}
Hardened Verification: 10/10 SECURE (legit flows verified) -&gt; Ready for CI Gate</div>

<p><strong>Reference Script 3 — Phase 3 automated CI regression suite, 20-cell Authz Matrix, and Red&rarr;Green proof (<code>chay/sec-11-5-lab/03-capstone-ci.test.mjs</code>):</strong></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-5-lab/03-capstone-ci.test.mjs (shared CAP-03 helper + CAP-11 Matrix + CAP-12 Red-&gt;Green proof)</span>
<span class="tok-comment">// Run: node --test --test-reporter=spec chay/sec-11-5-lab/03-capstone-ci.test.mjs</span>
async function assertIdorBlocked(baseUrl, patientToken) {
  const rOther = await fetch(&#96;&#36;{baseUrl}/api/lab-results/lr-202&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{patientToken}&#96; }
  });
  assert.equal(rOther.status, 404, 'IDOR regression: patient read another patient lab result');
  const rOwn = await fetch(&#96;&#36;{baseUrl}/api/lab-results/lr-201&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{patientToken}&#96; }
  });
  assert.equal(rOwn.status, 200);
}

test('CAP-03: Patient cannot read another patient lab result (IDOR -&gt; 404)', async () =&gt; {
  await assertIdorBlocked(app.baseUrl, anAccess);
});

test('CAP-11: Role x Endpoint Authorization Matrix (5 routes x 4 principals = 20 checks)', async () =&gt; {
  const binhAccess = signToken({ sub: 'u-binh', role: 'patient', ver: 1, typ: 'access' });
  const principals = {
    anon: {},
    an: { Authorization: &#96;Bearer &#36;{anAccess}&#96; },
    binh: { Authorization: &#96;Bearer &#36;{binhAccess}&#96; },
    doctor: { Authorization: &#96;Bearer &#36;{docAccess}&#96; }
  };
  const matrix = [
    { path: '/api/lab-tests?category=blood', expected: { anon: 200, an: 200, binh: 200, doctor: 200 } },
    { path: '/staff/triage-board', expected: { anon: 401, an: 403, binh: 403, doctor: 200 } },
    { path: '/api/lab-results/lr-201', expected: { anon: 401, an: 200, binh: 404, doctor: 200 } },
    { path: '/api/lab-results/lr-202', expected: { anon: 401, an: 404, binh: 200, doctor: 200 } },
    { path: '/api/reports?file=lab-202.pdf', expected: { anon: 401, an: 404, binh: 200, doctor: 200 } }
  ];
  for (const row of matrix) {
    for (const [actor, headers] of Object.entries(principals)) {
      const res = await fetch(&#96;&#36;{app.baseUrl}&#36;{row.path}&#96;, { headers });
      assert.equal(res.status, row.expected[actor], &#96;&#36;{actor} -&gt; &#36;{row.path}&#96;);
    }
  }
});

test('CAP-12: Red-&gt;Green regression check proves CAP-03 turns RED when C03_idor is injected', async () =&gt; {
  const regressed = await startClinicV2({ port: RED_PORT, mode: 'hardened', regressions: { C03_idor: true } });
  try {
    const anTok = signToken({ sub: 'u-an', role: 'patient', ver: 1, typ: 'access' });
    <span class="tok-comment">// Run the EXACT same assertion helper used by CAP-03 against the regressed server -&gt; must reject (RED)</span>
    await assert.rejects(
      () =&gt; assertIdorBlocked(regressed.baseUrl, anTok),
      { name: 'AssertionError', actual: 200, expected: 404 }
    );
  } finally {
    await regressed.close();
  }
});</code></pre>

<p>Real output when running <code>node --test --test-reporter=spec chay/sec-11-5-lab/03-capstone-ci.test.mjs</code>:</p>
<div class="out">✔ CAP-01: SQLi UNION blocked while apostrophe category works (23.295666ms)
✔ CAP-02: Staff triage board enforces doctor role and escapes XSS probe (8.241458ms)
✔ CAP-03: Patient cannot read another patient lab result (IDOR -&gt; 404) (4.167875ms)
✔ CAP-04: Mass assignment ignored and checkout uses DB price with positive integer qty (9.632ms)
✔ CAP-05: Password change uses scrypt and revokes both access and refresh tokens (81.401792ms)
✔ CAP-06: Security headers set and untrusted CORS origin rejected (0.957291ms)
✔ CAP-07: SSRF blocks loopback, metadata IP, and hex IP while allowing CDN host (8.079875ms)
✔ CAP-08: Public config leaks no secret; SVG downgraded; unowned key returns 403 (6.689ms)
✔ CAP-09: Path traversal and cross-patient PDF report download are blocked (7.015292ms)
✔ CAP-10: Logs redact Bearer token and 500 error returns opaque errorId only (1.149042ms)
✔ CAP-11: Role x Endpoint Authorization Matrix (5 routes x 4 principals = 20 checks) (36.530709ms)
✔ CAP-12: Red-&gt;Green regression check proves CAP-03 turns RED when C03_idor is injected (113.25725ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 492.738042</div>

<p><strong>Reference Script 4 — Phase 4 live BEFORE/AFTER evidence redaction, report quality lint, and 12-chapter release sign-off gate (<code>chay/sec-11-5-lab/04-capstone-report-gate.mjs</code>):</strong></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-5-lab/04-capstone-report-gate.mjs (redaction + report linter + release gate)</span>
<span class="tok-comment">// Run: node chay/sec-11-5-lab/04-capstone-report-gate.mjs</span>
export function redactEvidence(text) {
  return String(text || '')
    .replace(/(Bearer&#92;s+)[A-Za-z0-9._~+/=-]{8,}/gi, '&#36;1[REDACTED_TOKEN]')
    .replace(/(whsec_[A-Za-z0-9_-]{4})[A-Za-z0-9_-]+/gi, '&#36;1...[REDACTED_SECRET]')
    .replace(/("patient_name"&#92;s*:&#92;s*")([^"]+)(")/gi, '&#36;1[REDACTED_PII]&#36;3')
    .replace(/("(?:symptom_note|summary)"&#92;s*:&#92;s*")([^"]+)(")/gi, '&#36;1[REDACTED_PHI]&#36;3');
}

export function evaluateCourseReleaseGate(chapters) {
  const blockers = chapters.filter((c) =&gt; c.status !== 'PASS');
  const passCount = chapters.length - blockers.length;
  return {
    passCount,
    total: chapters.length,
    verdict: blockers.length === 0
      ? 'APPROVED FOR PRODUCTION LAUNCH'
      : 'CONDITIONAL HOLD (OPS FOLLOW-UP REQUIRED)',
    blockers
  };
}</code></pre>

<p>Real output when running <code>node chay/sec-11-5-lab/04-capstone-report-gate.mjs</code>:</p>
<div class="out">=== CAPSTONE LAB 11 PHASE 4: EVIDENCE REDACTION, REPORT LINT &amp; RELEASE GATE ===
Redacted Evidence Sample (C03 BEFORE):
  Authorization: Bearer [REDACTED_TOKEN] | HTTP 200 {"id":"lr-202","patient_id":"u-binh","patient_name":"[REDACTED_PII]","symptom_note":"[REDACTED_PHI]","summary":"[REDACTED_PHI]"}
Redacted Evidence Sample (C03 AFTER):
  Authorization: Bearer [REDACTED_TOKEN] | HTTP 404 {"error":"NOT_FOUND"}
Redacted Evidence Sample (C08 BEFORE -&gt; AFTER):
  BEFORE: HTTP 200 {"appName":"ClinicBook v2","NEXT_PUBLIC_LAB_WEBHOOK_SECRET":"whsec_live...[REDACTED_SECRET]"}
  AFTER:  HTTP 200 {"appName":"ClinicBook v2","webhookProxyPath":"/api/lab/notify","keyVersion":"v2-rotated"}
Weak Draft Lint:  REJECTED (errors=7: Missing section: ## 1. Executive Summary)
Final Report Lint: PASS (errors=0, bytes=2637, rawLeak=false)
Release Gate Scenario A (code merged, ops pending): 10/12 PASS -&gt; CONDITIONAL HOLD (OPS FOLLOW-UP REQUIRED)
  Blocker Ch07: Waiting provider proof that v1 webhook secret is revoked
  Blocker Ch09: Waiting pre-fix log purge + restore drill log
Release Gate Scenario B (ops follow-ups signed off): 12/12 PASS -&gt; APPROVED FOR PRODUCTION LAUNCH</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — turning your own security report into a secondary data breach.</strong> Notice how <code>redactEvidence()</code> above masks not only the Bearer token and webhook secret, but also <code>patient_name</code> (<code>[REDACTED_PII]</code>) and both <code>symptom_note</code> and <code>summary</code> (<code>[REDACTED_PHI]</code>). If you only redact tokens and leave a patient’s real allergy diagnosis in a Markdown report attached to Jira or Slack, you just spread protected health information to every reader of that ticket. Always treat regex redaction as a second safety net — never paste production PII/PHI or live secrets into reports in the first place.</p></div>

<h3>🚀 Stretch challenges</h3>
<p>Completed all four phases with <code>10/10 SECURE</code>, <code>12/12</code> green tests, and a clean release sign-off? Push yourself further with these three production-grade extensions:</p>
<ul>
<li><strong>Stretch 1 — Expand Red&rarr;Green mutation proof across all 10 flags:</strong> Extend <code>CAP-12</code> in <code>03-capstone-ci.test.mjs</code> to loop over multiple regression flags in <code>clinic-v2-app.mjs</code> (<code>C01_sqli</code>, <code>C05_auth</code>, <code>C08_upload_secret</code>, <code>C09_traversal</code>) and verify that each injected flaw produces a clear, specific failure signal before closing its server cleanly.</li>
<li><strong>Stretch 2 — Add OAuth pre-account hijacking protection (from real student-project finding 15/11/2026):</strong> Add a simulated <code>POST /api/auth/oauth-merge</code> route to a copy of <code>clinic-v2-app.mjs</code>: if an existing email account has <code>email_verified = 0</code>, merging Google/Apple OAuth must set <code>password_hash = null</code> and bump <code>session_version</code> so an attacker who pre-registered the victim’s email can never log in with their pre-set password. Lock it with test <code>CAP-13</code>.</li>
<li><strong>Stretch 3 — Add a live-header &amp; dependency gate to the release script:</strong> Extend <code>04-capstone-report-gate.mjs</code> so <code>Ch08</code> is evaluated dynamically by inspecting a mock <code>package-lock.json</code> / advisory JSON object (blocking release if any <code>critical</code> reachable runtime dependency remains unpatched without a valid non-expired waiver).</li>
</ul>

<h3>🛠 Course Project Milestone 11: Final Capstone Hardening &amp; Defense</h3>
<p>Congratulations — you have reached the <strong>final project milestone (Milestone 11 of 11)</strong> of the Web Security course! Now bring the <strong>course-long project</strong> you registered back in Section 0 (<a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here</a>) across the finish line by running the exact five-step workflow below on your own repository, starting from the 12-chapter Master Checklist template in <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4 (Section 6)</a>.</p>

<p><strong>How to execute Milestone 11 step by step (5 numbered steps &amp; exact output files):</strong></p>
<ol>
<li><strong>Step 1 — Find (<code>docs/baseline-findings.md</code>):</strong> List all routes and trust boundaries in your project, run local probes + static/dependency scans (<code>npm audit</code>, Semgrep/CodeQL SARIF triage), and record every confirmed finding with its OWASP Top 10:2025 slot and priority/SLA (<code>P0</code> 24h / <code>P1</code> 7d / <code>P2</code> 14d).</li>
<li><strong>Step 2 — Fix (branch <code>fix/security-capstone</code>):</strong> Patch every confirmed flaw at its root cause inside shared server guards (never UI-only hiding or naive string stripping), and confirm legitimate user flows keep working.</li>
<li><strong>Step 3 — CI (<code>tests/security-capstone.test.mjs</code> + <code>.github/workflows/security.yml</code>):</strong> Write negative assertions (<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>), a Role &times; Endpoint authorization matrix, and at least one Red&rarr;Green control proving the test fails when a guard is removed.</li>
<li><strong>Step 4 — Report &amp; Sign-off (<code>docs/capstone-security-report.md</code> + <code>docs/master-checklist-ch0-ch11.md</code>):</strong> Copy the 12-chapter checklist template from <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4 (Section 6)</a> into <code>docs/master-checklist-ch0-ch11.md</code>, verify every row (<code>Ch00</code>–<code>Ch11</code>) with concrete command/test proof and completed ops follow-ups, and lint your redacted 5-section report so zero live tokens, secrets, PII, or PHI leak.</li>
<li><strong>Step 5 — Defend (<code>README.md</code> Security Highlights + Git tag <code>v1.0-security-capstone</code>):</strong> Add 3 concise <strong>STAR-S</strong> bullets to <code>README.md</code>, push the final tag, and rehearse the 5 panel defense questions below out loud.</li>
</ol>

<p>Match your project topic in the table below to see which domain-specific attack surfaces your 5 steps must cover:</p>

<table>
<thead>
<tr><th>Course project topic</th><th>Domain-specific focus for your Milestone 11 audit &amp; deliverables</th></tr>
</thead>
<tbody>
<tr><td><strong>LabFlow (Lab room booking API)</strong></td><td>End-to-end audit of booking/approval/cancellation routes (IDOR/BOLA, double-booking race, RBAC matrix across student/lecturer/admin), full JWT <code>session_version</code> revocation on <code>/refresh</code>, redacted BEFORE/AFTER report, green CI workflow, and 12-chapter sign-off.</td></tr>
<tr><td><strong>Mini online course store</strong></td><td>End-to-end audit of checkout/coupon pricing (server DB source of truth), paid-lesson access matrix, presigned video/file upload safety + ownership, zero <code>NEXT_PUBLIC_*</code> payment secrets, green CI regression suite, and final security report.</td></tr>
<tr><td><strong>Points wallet &amp; sandbox payment</strong></td><td>End-to-end audit of transfer/redeem/webhook routes (negative amounts, race double-spend, constant-time HMAC webhook check, mass assignment), Role &times; Endpoint matrix, log redaction of payment tokens, and signed operational rotation checklist.</td></tr>
<tr><td><strong>Mini social network</strong></td><td>End-to-end audit of Markdown/HTML sanitization + strict CSP, real-time block/privacy enforcement (re-checked at event time, not stale cache), media upload downgrading + ownership, moderator RBAC matrix, and redacted report.</td></tr>
<tr><td><strong>Assignment / capstone submission portal</strong></td><td>End-to-end audit of student submission uploads (no active HTML/SVG/JS, no cross-student key hijack), lecturer-only grading RBAC matrix, server-clock deadline enforcement, path-traversal-proof downloads, and green CI gate.</td></tr>
<tr><td><strong>Self-chosen topic</strong></td><td>Map your top 10 attack surfaces across OWASP Top 10:2025, prove &amp; fix every root cause on local test instances, pass a Role &times; Endpoint CI matrix, lint your redacted security report, and sign off all 12 course chapters.</td></tr>
</tbody>
</table>

<p><strong>How to write a crisp STAR-S bullet for <code>README.md</code> &amp; interviews:</strong> <strong>STAR-S</strong> stands for <strong>S</strong>ituation–<strong>T</strong>ask–<strong>A</strong>ction–<strong>R</strong>esult plus <strong>S</strong>ecurity takeaway (the engineering lesson you now apply by default). Keep each bullet to three tight lines — example from ClinicBook v2:</p>
<ul>
<li><strong>Situation &amp; Task:</strong> Pre-launch audit of ClinicBook v2 uncovered stale refresh tokens surviving password reset (<code>C05</code>) and unowned upload keys on <code>/api/uploads/complete</code> (<code>C08</code>).</li>
<li><strong>Action &amp; Result:</strong> Centralized <code>session_version</code> + <code>typ</code> verification across both <code>/api/me</code> and <code>/api/auth/refresh</code>, enforced <code>keyBelongsToUser</code> + <code>safePresignContentType</code>, and locked all 10 fixes with 12 automated CI tests (<code>pass 12 / fail 0</code> in &lt;0.5s).</li>
<li><strong>Security takeaway:</strong> Merging a code patch only stops future exploitation — release stayed on <code>CONDITIONAL HOLD</code> until the exposed v1 webhook secret was rotated and legacy bucket objects were audited.</li>
</ul>

<p><strong>🎓 Simulated Capstone Defense Panel (rehearse these 5 committee questions out loud — 60 seconds each):</strong></p>
<ol>
<li><strong>Architecture &amp; Threat Model (Ch0):</strong> “What are the top 3 crown-jewel assets in your project, who is your highest-risk attacker, and which single trust boundary protects them?”</li>
<li><strong>Deepest Root-Cause Fix (Ch1–Ch6, 11.2):</strong> “Pick one vulnerability you fixed in your project: explain it in R-E-F-T (Root cause, Exploit, Fix, Test/Trade-off) and tell us what band-aid fix you deliberately rejected.”</li>
<li><strong>CI Proof &amp; Negative Controls (Ch3, Ch10, 11.3):</strong> “Show us your Role &times; Endpoint authorization matrix and explain how you proved your security regression tests would turn RED if a teammate accidentally removed an auth check.”</li>
<li><strong>Secrets, Logging &amp; Ops Follow-up (Ch7, Ch9, 11.4):</strong> “If a teammate accidentally commits a third-party secret or logs a Bearer token today, walk us through both your code fix and your post-merge operational cleanup checklist.”</li>
<li><strong>Honest Remaining Risk (11.4):</strong> “No system is 100% unhackable. What is one residual risk or future hardening step still documented in your security report, and how did you prioritize it?”</li>
</ol>

<div class="callout ok">
<p><strong>🎯 Done when (Milestone 11 &amp; Course Graduation acceptance criteria):</strong></p>
<ul>
<li><code>docs/capstone-security-report.md</code> exists in your project repo with all 5 required sections (Executive Summary, Findings Matrix with OWASP Top 10:2025 + SLA P0/P1/P2, Redacted BEFORE/AFTER Evidence with zero raw tokens/secrets/PII/PHI, Three-Tier Recommendations, and Operational Follow-ups).</li>
<li><code>tests/security-capstone.test.mjs</code> (or Spring Boot JUnit/MockMvc equivalent) passes green in CI, including negative security assertions (<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>) and a Role &times; Endpoint authorization matrix.</li>
<li><code>docs/master-checklist-ch0-ch11.md</code> (adapted from the template in <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4, Section 6</a>) has all 12 chapters (<code>Ch00</code>–<code>Ch11</code>) verified with concrete command/test proof and zero unresolved operational blockers.</li>
<li><code>README.md</code> includes a concise 3-bullet <strong>Security Highlights (STAR-S)</strong> section ready to link on your CV / GitHub profile for OJT and junior backend interviews.</li>
</ul>
</div>

<p><strong>📤 Submit Milestone 11:</strong> Tag your final hardened release in Git (for example <code>v1.0-security-capstone</code>), push <code>docs/baseline-findings.md</code>, <code>docs/capstone-security-report.md</code>, <code>docs/master-checklist-ch0-ch11.md</code>, your fixes, and a screenshot/log of your green CI run, then check every item in “Done when” above. Your final step in the course is the 8-question wrap-up quiz in <a href="/courses/web-security/learn?lessonSlug=sec-11-6-quiz">Lesson 11.6 — Chapter 11 Quiz</a>!</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code> and confirm all 10 findings print <code>[VULN]</code> (<code>Baseline Audit: 10/10 VULN -&gt; Release Gate: BLOCKED</code>).</li>
<li>Copy <code>chay/sec-11-5-lab/clinic-v2-app.mjs</code> to <code>chay/sec-11-5-lab/my-clinic-v2-app.mjs</code>, delete the hardened branch of <strong>at least 1 flaw from <code>C01</code>–<code>C10</code></strong> (e.g., <code>C03_idor</code>, <code>C04_mass_price</code>, or <code>C09_traversal</code>), re-implement the root-cause fix yourself, and verify <code>10/10 SECURE</code> with legitimate flows intact using <code>node chay/sec-11-5-lab/02-capstone-hardened-verify.mjs</code>.</li>
<li>Run <code>node --test --test-reporter=spec chay/sec-11-5-lab/03-capstone-ci.test.mjs</code> and inspect how <code>CAP-11</code> validates all 20 Role &times; Endpoint combinations and <code>CAP-12</code> calls the shared <code>assertIdorBlocked</code> helper inside <code>assert.rejects</code> to prove <code>CAP-03</code> turns RED.</li>
<li>Create <code>chay/sec-11-5-lab/my-red-green.test.mjs</code> with <strong>1 new Red&rarr;Green test (<code>CAP-13</code>)</strong> for the flaw you patched in Step 2 (using <code>assert.rejects</code> on an injected regression flag), run it with <code>node --test</code>, and paste both your patch diff and test output into <code>lab-11-submission.md</code>.</li>
<li>Run <code>node chay/sec-11-5-lab/04-capstone-report-gate.mjs</code> and verify that <code>Weak Draft Lint</code> returns <code>REJECTED</code>, <code>Final Report Lint</code> returns <code>PASS</code> with <code>rawLeak=false</code>, Scenario A returns <code>10/12 PASS -&gt; CONDITIONAL HOLD</code>, and Scenario B returns <code>12/12 PASS -&gt; APPROVED FOR PRODUCTION LAUNCH</code>.</li>
</ol>
<p><strong>Done when:</strong> You have observed <code>10/10 VULN</code> on Script 1, <code>10/10 SECURE</code> on Script 2, <code>pass 12 / fail 0</code> on Script 3, <code>Final Report Lint: PASS</code> + <code>12/12 PASS -&gt; APPROVED FOR PRODUCTION LAUNCH</code> on Script 4, <strong>AND</strong> saved <code>lab-11-submission.md</code> containing your own patch for &ge; 1 flaw in <code>my-clinic-v2-app.mjs</code> plus green output from your own Red&rarr;Green test <code>CAP-13</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Capstone Security Loop</span><span class="v">The end-to-end four-phase workflow uniting discovery (11.1), root-cause fixing (11.2), automated CI regression testing (11.3), and redacted reporting/sign-off (11.4).</span></div>
<div class="kv"><span class="k">Root-Cause Fix vs. Band-Aid</span><span class="v">Closing the underlying trust-boundary flaw (e.g., <code>realpathSync</code> + allow-list) rather than filtering one attack pattern (e.g., stripping <code>../</code> once).</span></div>
<div class="kv"><span class="k">BOLA / IDOR &amp; Mass Assignment</span><span class="v"><strong>BOLA</strong> (Broken Object Level Authorization) is IDOR at the API object level — reading/editing another user’s record by changing its ID (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>); <strong>Mass assignment</strong> lets clients overwrite unpermitted fields like <code>role</code> when raw JSON is bound directly to the DB (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>).</span></div>
<div class="kv"><span class="k">Authorization Matrix &amp; Red&rarr;Green Control</span><span class="v">A data-driven CI table testing every sensitive route against every role (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>), paired with a Red&rarr;Green negative control that re-injects a flaw and verifies the exact same assertion fails (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</span></div>
<div class="kv"><span class="k">PII / PHI &amp; Evidence Redaction</span><span class="v"><strong>PII</strong> is personally identifiable info (name, email); <strong>PHI</strong> is protected health info (diagnoses, allergy notes) — both must be masked alongside tokens and secrets in logs (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>) and BEFORE/AFTER audit evidence (<a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4</a>).</span></div>
<div class="kv"><span class="k">SARIF &amp; SLA (P0 / P1 / P2)</span><span class="v"><strong>SARIF</strong> (Static Analysis Results Interchange Format) is the standard JSON output emitted by SAST scanners like Semgrep/CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>); <strong>SLA P0/P1/P2</strong> sets remediation deadlines by priority (e.g., P0 Critical 24h, P1 High 7d, P2 Medium 14d — <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Lesson 11.4</a>).</span></div>
<div class="kv"><span class="k">Conditional Release Hold</span><span class="v">A release gate state where code and CI tests are green, yet production launch waits until operational follow-ups (key rotation, legacy file/log cleanup) are verified.</span></div>
<div class="kv"><span class="k">STAR-S &amp; Capstone Defense Panel</span><span class="v"><strong>STAR-S</strong> (Situation–Task–Action–Result + Security takeaway) structures resume/README highlights, while <strong>R-E-F-T</strong> structures oral answers during the 5-question capstone defense panel.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A real security engagement succeeds only when all four stages work together: systematic discovery (11.1), root-cause remediation (11.2), automated CI regression + authorization matrix (11.3), and redacted reporting with operational sign-off (11.4).</li>
<li>Band-aid patches — such as stripping <code>../</code> once or checking <code>session_version</code> on only one route — collapse immediately against simple bypasses like <code>....//</code> or stale refresh tokens.</li>
<li>Every root fix must be verified against both attack payloads and legitimate edge cases (such as <code>"women's health"</code> queries, own PDF downloads, and fresh post-reset sessions).</li>
<li>Automated CI gates must assert exact negative status codes (<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>), run a Role &times; Endpoint matrix, and prove Red&rarr;Green sensitivity — while remembering CI complements rather than replaces human review.</li>
<li>Captured security evidence must strip Bearer tokens, API secrets, PII, and PHI before entering any Markdown report or issue tracker, verified by an automated report linter.</li>
<li>Completing Milestone 11 gives you a hardened portfolio project, a linted security report, green CI tests, and STAR-S defense stories ready for OJT and junior backend interviews.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Lesson 11.1 — Finding the ten vulnerabilities</span><span class="lc-sub">Review surface mapping, safe local probes, and gray-box audit triage.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-2-va">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Lesson 11.2 — Fixing them properly</span><span class="lc-sub">Revisit why band-aid patches fail and how shared guards close whole bug classes.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-3-test">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 11.3 — Regression tests so they never return</span><span class="lc-sub">Revisit Red&rarr;Green proofs, Role &times; Endpoint matrices, and GitHub Actions CI gates.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Lesson 11.4 — Writing the security report</span><span class="lc-sub">Revisit severity + business-context scoring, evidence redaction, and the 12-chapter checklist.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-6-quiz">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Final step: Lesson 11.6 — Chapter 11 Quiz</span><span class="lc-sub">Test your mastery across all four capstone stages with 8 scenario-based questions.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 (Official)</span><span class="lc-sub">Authoritative taxonomy for classifying every finding in your capstone report and defense.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Production hardening reference for Express/Node.js APIs, headers, sessions, and uploads.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Built-in Test Runner (node:test)</span><span class="lc-sub">Official reference for building zero-dependency CI security regression suites.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-61 Rev. 3 — Incident Response Recommendations</span><span class="lc-sub">Official guidance on containment, post-remediation cleanup, and structured security reporting.</span></span>
</a>
<a class="link-card" href="/courses/interview-prep">
  <span class="lc-ico">🎤</span>
  <span class="lc-body"><span class="lc-title">Related course: IT Interview Prep</span><span class="lc-sub">Turn your Milestone 11 capstone report and STAR-S security stories into strong OJT interview answers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.5 · Lab tổng duyệt &amp; Mốc dự án cuối khoá 11</span>
<h2>Phá, vá tận gốc, khoá CI và ký duyệt bản phát hành 10 lỗ hổng — rồi bảo vệ dự án cuối khoá của bạn</h2>
<p class="lead">Qua các bài <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">11.1</a> đến <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">11.4</a>, bạn đã luyện tách rời từng mắt xích của một đợt kiểm toán bảo mật thật trên ứng dụng ClinicBook: tìm đủ mười lỗ hổng, vá tận gốc thay vì vá tạm, khoá bản vá bằng test hồi quy tự động trong CI (Continuous Integration — tích hợp liên tục), và viết báo cáo bảo mật đã che thông tin nhạy cảm kèm cổng ký duyệt cả khoá. Trong bài lab tổng duyệt cuối khoá này, bạn tự tay chạy <strong>trọn vòng 4 chặng liền mạch từ đầu tới cuối</strong> trên một bản ứng viên phát hành mới — <strong>ClinicBook v2 (Cổng Nha khoa &amp; Xét nghiệm)</strong> chạy cục bộ trên <code>127.0.0.1</code> — rồi hoàn thiện <strong>Mốc dự án 11</strong>: tổng duyệt tăng cứng, xuất báo cáo và diễn tập bảo vệ đồ án cuối khoá của chính bạn.</p>

<h3>1. Bối cảnh như đi làm thật: Buổi diễn tập nghiệm thu trước giờ khai trương ClinicBook v2</h3>
<p>Hãy hình dung bài lab cuối khoá này giống như <strong>buổi diễn tập tổng duyệt nghiệm thu an toàn &amp; phòng cháy chữa cháy của cả khu xét nghiệm mới</strong> ngay trước ngày bệnh viện mở cửa đón bệnh nhân. Ở bốn bài trước, từng tổ kỹ thuật làm riêng phần của mình: tổ 1 đi rà từng ổ khoá hỏng và đường dây hở (11.1), tổ 2 thay ổ khoá và tủ điện tận gốc (11.2), tổ 3 nối cảm biến cửa vào bảng báo động trung tâm (11.3), và tổ 4 lập hồ sơ nghiệm thu trình giám đốc ký duyệt (11.4). Hôm nay, bạn là người cầm còi điều phối trọn cả 4 bước từ phát súng đầu tiên đến lúc đặt bút ký cho phép khai trương.</p>
<p><strong>Đề bài giao cho bạn (tình huống sát đồ án SWP391 / thực tập OJT trước giờ lên production):</strong> Nhóm của bạn sắp phát hành <strong>ClinicBook v2 — Cổng Nha khoa &amp; Xét nghiệm</strong>, một phân hệ Node.js + SQLite mới cho phép bệnh nhân tra cứu danh mục xét nghiệm, xem kết quả xét nghiệm riêng tư, tạo hoá đơn, tải phim X-quang qua <strong>presigned URL</strong> (đường dẫn ký sẵn cho phép client tải thẳng tệp lên kho lưu trữ đối tượng như R2/S3) và tải báo cáo PDF, còn bác sĩ xem bảng phân loại ca khám (triage board). Một bạn mới vào nhóm vừa gộp (merge) gấp nhiều tính năng ngay trước giờ đóng băng mã (code freeze) chiều thứ Sáu. <strong>Nếu bạn bỏ qua chỉ một chặng trong vòng 4 bước Chương 11 rồi bấm deploy thì sao?</strong></p>
<ul>
<li>Nếu bỏ qua <strong>tìm lỗ có hệ thống (11.1)</strong>, bạn có thể vá ngay lỗi SQL injection dễ thấy ở ô tìm kiếm xét nghiệm nhưng lại bỏ sót lỗi <strong>IDOR / BOLA</strong> (Broken Object Level Authorization — IDOR ở cấp đối tượng API, đổi mã ID để đọc hồ sơ người khác, <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>) làm lộ kết quả dị ứng bí mật của bệnh nhân khác, lỗi <strong>mass assignment</strong> (gán hàng loạt — ghi thẳng trường nhạy cảm như <code>role</code> từ JSON client vào CSDL, <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>), hoặc bỏ sót bảng ca khám không khoá đăng nhập đang chứa Stored XSS.</li>
<li>Nếu bằng lòng với <strong>vá tạm (11.2)</strong> — ví dụ chỉ xoá chuỗi <code>../</code> một lần khi tải PDF hay tăng <code>session_version</code> mà quên kiểm ở <code>/api/auth/refresh</code> — kẻ tấn công vượt rào ngay bằng <code>....//</code> và tiếp tục gia hạn phiên đánh cắp suốt nhiều tuần sau khi bệnh nhân đã đổi mật khẩu.</li>
<li>Nếu bỏ qua <strong>test hồi quy tự động &amp; ma trận phân quyền (11.3)</strong> — hoặc bỏ qua phân loại cảnh báo công cụ quét chuẩn <strong>SARIF</strong> (Static Analysis Results Interchange Format — định dạng JSON chuẩn của công cụ SAST như Semgrep/CodeQL, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) — chỉ cần một lần xử lý xung đột Git (merge conflict) tuần sau là lỗ hổng chí mạng âm thầm quay lại mà không ai hay biết.</li>
<li>Nếu bỏ qua <strong>báo cáo đã che dữ liệu &amp; ký duyệt vận hành (11.4)</strong> — gồm cả hạn vá theo mức ưu tiên (<strong>SLA P0/P1/P2</strong>: ví dụ P0 Nghiêm trọng 24 giờ, P1 Cao 7 ngày, P2 Trung bình 14 ngày) — chính tệp báo cáo của bạn có thể làm lộ Bearer token sống, <strong>PII</strong> (Personally Identifiable Information — thông tin định danh cá nhân như họ tên, email) hay <strong>PHI</strong> (Protected Health Information — thông tin sức khoẻ cá nhân như chẩn đoán, ghi chú dị ứng), hoặc cả nhóm đóng ticket ngay lúc merge PR mà quên thu hồi khoá webhook đã từng lộ qua <code>/api/public-config</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1 · 11.1</span><span class="lz-t">Tìm &amp; Xác nhận (C01–C10)</span><span class="lz-d">Chạy bộ kiểm khởi đầu trên ClinicBook v2 có lỗ (<code>127.0.0.1:18591</code>) để xác nhận đủ <code>10/10 VULN</code> phủ các bề mặt OWASP Top 10:2025.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2 · 11.2</span><span class="lz-t">Vá tận gốc</span><span class="lz-d">Đóng sạch cả 10 lỗ hổng ở ranh giới máy chủ (<code>127.0.0.1:18592</code>) đồng thời chứng minh luồng người dùng thật (dấu nháy đơn, tải PDF của mình, token mới) vẫn chạy êm.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3 · 11.3</span><span class="lz-t">Khoá CI &amp; Ma trận quyền</span><span class="lz-d">Chạy 12 ca <code>node:test</code> (<code>CAP-01..10</code>, ma trận Vai trò &times; Endpoint 20 ô <code>CAP-11</code>, và kiểm chứng Đỏ&rarr;Xanh <code>CAP-12</code>).</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4 · 11.4</span><span class="lz-t">Che dữ liệu, Báo cáo &amp; Ký duyệt</span><span class="lz-d">Chụp bằng chứng HTTP TRƯỚC/SAU thật, che token/bí mật/PII/PHI, vượt <code>lintReport()</code>, và chốt cổng phát hành 12 chương kể cả việc tay hậu vá.</span></div>
<div class="lz-step"><span class="lz-k">Đích cuối · M11</span><span class="lz-t">Bảo vệ dự án của bạn</span><span class="lz-d">Áp trọn quy trình tổng duyệt vào dự án xuyên khoá đã đăng ký, diễn tập 5 câu hỏi hội đồng và viết gạch đầu dòng <strong>STAR-S</strong> (Situation–Task–Action–Result + Security takeaway — bài học bảo mật) vào README/CV.</span></div>
</div>

<p><strong>Góc kẻ xấu — vì sao đứt một mắt xích trong chuỗi 4 bước này đều từng dẫn tới sự cố công khai thật:</strong></p>
<ul>
<li><strong>Hổng khâu kiểm kê &amp; rà soát — Equifax (2017, <code>CVE-2017-5638</code>, Apache Struts):</strong> Bản vá đã có sẵn công khai, nhưng cổng khiếu nại trực tuyến lại bị sót trong đợt quét và vá, dẫn tới rò rỉ dữ liệu người tiêu dùng quy mô lớn (<a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">Bài 11.1</a>).</li>
<li><strong>Vá tạm chưa tới gốc — Apache HTTP Server (2021, <code>CVE-2021-41773</code> &rarr; <code>CVE-2021-42013</code>):</strong> Phiên bản 2.4.49 chứa lỗi đi ngược thư mục (path traversal, <code>CVE-2021-41773</code>); bản vá 2.4.50 chưa đủ và bị vượt qua bằng mã hoá URL kép (<code>CVE-2021-42013</code>), buộc phải ra tiếp bản 2.4.51 — đúng lý do bài lab hôm nay kiểm thử biến thể <code>....//</code> thay vì tin cách xoá chuỗi đơn giản (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Bài 11.2</a>).</li>
<li><strong>Lỗ hổng lặp lại trên cả lớp truy vấn — MOVEit Transfer (2023, <code>CVE-2023-34362</code>, Progress Software):</strong> Lỗi SQL injection (<strong>A05:2025 Injection</strong>, trước là A03:2021) tấn công máy chủ truyền tệp doanh nghiệp trên diện rộng và kéo theo các đợt soát lại nhiều tuyến SQL liên quan — chứng minh phải vá cả lớp lỗi và khoá bằng test hồi quy (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</li>
<li><strong>Gọi ra ngoài không kiểm soát — Capital One (2019, SSRF tới dịch vụ metadata đám mây <code>169.254.169.254</code>):</strong> Cấu hình biên lỏng lẻo cộng với <strong>SSRF</strong> (Server-Side Request Forgery — giả mạo yêu cầu từ phía máy chủ, năm 2025 đã gộp vào <strong>A01:2025 Broken Access Control</strong>, trước là A10:2021) và quyền IAM quá rộng giúp kẻ tấn công đọc thông tin xác thực đám mây tạm thời (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>).</li>
</ul>

<div class="note-ct"><strong>Vì sao các lỗi trong ClinicBook v2 lại quen thuộc đến vậy (từ phát hiện thật của một dự án sinh viên đang chạy production):</strong> Ba lỗ hổng nặng tay nhất trong ClinicBook v2 được mô phỏng trực tiếp từ sổ lỗi thật của một dự án sinh viên (không nêu tên miền, giữ đúng mức nghiêm trọng đã ghi nhận): (1) <strong>Đổi mật khẩu không thu hồi được phiên ở máy khác (15/11/2026)</strong> — đổi mật khẩu đã tăng <code>roleVersion</code> trong cơ sở dữ liệu nhưng middleware REST và <code>/auth/refresh</code> không so sánh số phiên bản trong JWT với CSDL, khiến token lộ vẫn gọi API và gia hạn tới 30 ngày cho tới khi thêm hàm kiểm tập trung trả <code>401 SESSION_REVOKED</code> kèm test CSDL (mô phỏng ở <code>C05</code>); (2) <strong>URL ký sẵn nhận thẳng kiểu tệp nguy hiểm &amp; tuyến hoàn tất nhận key của người khác (14/11/2026)</strong> — hai tuyến presign ký nguyên <code>Content-Type</code> dạng HTML/SVG/JS do client khai báo còn tuyến <code>complete</code> chỉ kiểm tiền tố đường dẫn mà không kiểm chủ sở hữu (bắt khi soạn khoá Object Storage, tái hiện trên MinIO lab, chưa thấy khai thác trên production; vá bằng hàm hạ kiểu dùng chung, kiểm <code>keyBelongsToUser</code> và lưu ý rà thủ công các tệp tải lên trước ngày vá — mô phỏng ở <code>C08</code>); và (3) <strong>Lộ khoá API bên thứ ba xuống trình duyệt (02/07/2026)</strong> — đóng gói khoá vào biến <code>NEXT_PUBLIC_*</code> thay vì đi qua proxy backend để xoay khoá không cần build lại (cũng nằm ở <code>C08</code>).</div>

<h3>2. Yêu cầu bắt buộc của Lab 11 (5 nhiệm vụ đánh số + sản phẩm nộp thực hành)</h3>
<p>Hãy làm lần lượt đủ năm nhiệm vụ dưới đây với bộ tệp trong thư mục <code>chay/sec-11-5-lab/</code>. Chỉ chạy 4 script có sẵn là <strong>chưa đủ</strong> để đạt bài lab: Nhiệm vụ 2 và 3 yêu cầu bạn tự tay viết ít nhất 1 bản vá tận gốc trên bản sao <code>clinic-v2-app.mjs</code> và tự viết 1 test Đỏ&rarr;Xanh, rồi dán diff bản vá và output chạy thật vào tệp nộp bài (<code>lab-11-submission.md</code>).</p>
<ol>
<li><strong>Nhiệm vụ 1 — Chụp đường nền 10 lỗ hổng (Bài 11.1):</strong> Chạy <code>node chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code> trên <code>127.0.0.1:18591</code>. Ghi lại đủ 10 dòng <code>[VULN]</code> (<code>C01</code>–<code>C10</code>), ánh xạ chính xác sang mã <strong>OWASP Top 10:2025</strong> (ghi chú mã năm 2021 ở những mục đã đổi vị trí) và xác nhận dòng kết thúc <code>Baseline Audit: 10/10 VULN -&gt; Release Gate: BLOCKED</code>.</li>
<li><strong>Nhiệm vụ 2 — Tự tay vá ít nhất 1 lỗ hổng và xác minh đủ 10 bản vá tận gốc (Bài 11.2):</strong> Sao chép <code>chay/sec-11-5-lab/clinic-v2-app.mjs</code> sang <code>chay/sec-11-5-lab/my-clinic-v2-app.mjs</code>. Chọn <strong>ít nhất 1 lỗ hổng trong <code>C01</code>–<code>C10</code></strong> (ví dụ <code>C03</code> IDOR, <code>C04</code> hoá đơn số lượng âm / mass assignment, hoặc <code>C09</code> path traversal), xoá nhánh tăng cứng sẵn của nó trong bản sao rồi <strong>tự viết lại bản vá tận gốc</strong>. Đối chiếu trọn cả 10 chốt ở ranh giới máy chủ — truy vấn tham số hoá, khoá vai trò bác sĩ + thoát ký tự HTML, lọc theo <code>patient_id</code>, danh sách trắng <strong>DTO</strong> (Data Transfer Object — đối tượng truyền dữ liệu đầu vào) + lấy giá từ CSDL, băm <code>scrypt</code> có muối + kiểm <code>session_version</code> và <code>typ</code> trên cả <code>/api/me</code> lẫn <code>/api/auth/refresh</code>, <strong>CORS</strong> (Cross-Origin Resource Sharing — chia sẻ tài nguyên khác nguồn) chính xác + header bảo mật, cổng lọc URL cho SSRF, proxy backend + hạ kiểu presign + <code>keyBelongsToUser</code>, <code>realpathSync</code> + kiểm chủ sở hữu PDF, và che log đệ quy + chốt lỗi <code>errorId</code> — rồi xác nhận đạt <code>10/10 SECURE</code> cùng luồng hợp lệ (tra cứu <code>"women's health"</code>, tải <code>lab-201.pdf</code> của mình, dùng token mới sau đổi mật khẩu).</li>
<li><strong>Nhiệm vụ 3 — Chạy bộ cổng CI 12 test và tự viết 1 test Đỏ&rarr;Xanh (Bài 11.3):</strong> Trước tiên chạy <code>node --test --test-reporter=spec chay/sec-11-5-lab/03-capstone-ci.test.mjs</code> và xác nhận <code>pass 12 / fail 0</code>, gồm cả ma trận Vai trò &times; Endpoint 20 ô (<code>CAP-11</code>) và phép kiểm Đỏ&rarr;Xanh (<code>CAP-12</code>). Tiếp theo, tạo tệp <code>chay/sec-11-5-lab/my-red-green.test.mjs</code> chứa <strong>1 ca test Đỏ&rarr;Xanh mới (<code>CAP-13</code>)</strong> cho đúng lỗ hổng bạn vừa tự vá ở Nhiệm vụ 2: viết một hàm assert dùng chung, chứng minh nó XANH trên bản vá của bạn và dùng <code>assert.rejects</code> trên <code>regressions: { &lt;cờ_lỗi_của_bạn&gt;: true }</code> để chứng minh nó báo ĐỎ khi lỗi quay lại. Dán diff bản vá và output test vào <code>lab-11-submission.md</code>.</li>
<li><strong>Nhiệm vụ 4 — Chụp bằng chứng TRƯỚC/SAU đã che, chạy bộ kiểm báo cáo và cổng ký duyệt 12 chương (Bài 11.4):</strong> Chạy <code>node chay/sec-11-5-lab/04-capstone-report-gate.mjs</code>. Kiểm tra xem Bearer token, bí mật webhook, tên bệnh nhân (<strong>PII</strong>) và triệu chứng/kết quả khám (<strong>PHI</strong>) đã được che sạch chưa, bản nháp cẩu thả bị <code>lintReport()</code> chặn ra sao, và Kịch bản A tạm giữ phát hành (<code>10/12 PASS -&gt; CONDITIONAL HOLD</code>) cho đến khi hoàn tất việc tay hậu vá (<code>Ch07</code> thu hồi khoá v1 + <code>Ch09</code> dọn log cũ &amp; diễn tập sao lưu) ở Kịch bản B (<code>12/12 PASS -&gt; APPROVED FOR PRODUCTION LAUNCH</code>).</li>
<li><strong>Nhiệm vụ 5 — Hoàn thiện Mốc dự án 11 &amp; Diễn tập bảo vệ hội đồng:</strong> Làm theo quy trình 5 bước (Tìm &rarr; Vá &rarr; CI &rarr; Báo cáo &rarr; Bảo vệ) ở mục <strong>🛠 Mốc dự án 11</strong> bên dưới trên kho mã dự án xuyên khoá của bạn và tập trả lời đủ 5 câu hỏi hội đồng.</li>
</ol>

<p>Sơ đồ chồng tầng dưới đây gom đủ mười lỗ hổng của ClinicBook v2 (<code>C01</code>–<code>C10</code>) vào bốn lớp phòng thủ mà bạn phải giữ vững đồng thời:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Biên HTTP &amp; Trình duyệt (C02, C06)</span><span class="lz-v">Danh sách trắng CORS dạng <code>Set</code> + <code>Vary: Origin</code>, bộ header chuẩn (<code>CSP</code>, <code>nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Referrer-Policy</code>) và thoát ký tự HTML ở <code>/staff/triage-board</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Xác thực, Phiên &amp; Phân quyền (C02, C03, C04, C05)</span><span class="lz-v"><code>scrypt</code> có muối + <code>timingSafeEqual</code>, hàm tập trung <code>authenticate(req, { expectedType })</code> kiểm <code>alg</code>, <code>exp</code>, <code>typ</code> và <code>session_version</code> trên cả <code>/api/me</code> lẫn <code>/api/auth/refresh</code>; <strong>RBAC</strong> (Role-Based Access Control — phân quyền theo vai trò) bác sĩ; lọc <code>patient_id</code>; danh sách trắng DTO &amp; giá lấy từ CSDL.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Dữ liệu, Tệp, Tải lên &amp; Gọi ra ngoài (C01, C07, C08, C09)</span><span class="lz-v">Truy vấn SQLite tham số hoá; cổng lọc URL/IP/tên miền cho SSRF; proxy backend dùng khoá webhook đã xoay <code>v2-rotated</code>; <code>safePresignContentType</code> dùng chung + <code>keyBelongsToUser</code>; regex tên tệp + <code>fs.realpathSync</code> + kiểm chủ sở hữu PDF.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Log, Chốt lỗi &amp; Cổng CI / Phát hành (C10 + 11.3/11.4)</span><span class="lz-v"><code>redactForLog()</code> đệ quy + phản hồi <code>500 { error: 'INTERNAL_ERROR', errorId }</code> vô hại; bộ 12 test CI <code>node:test</code>; bằng chứng TRƯỚC/SAU đã che; bộ kiểm báo cáo; cổng ký duyệt 12 chương.</span></div>
</div>

<h3>3. Mã khởi đầu chạy thật: Chặng 1 kiểm toán đường nền có lỗ trên ClinicBook v2</h3>

<div class="callout warn"><strong>Luật đạo đức &amp; an toàn cho mọi demo trong bài:</strong> Mọi máy chủ và phép đo trong <code>chay/sec-11-5-lab/</code> chỉ gắn cứng vào <code>127.0.0.1</code> (cổng <code>18591</code>–<code>18596</code>), dùng cơ sở dữ liệu SQLite trong RAM (<code>:memory:</code>) và thư mục tạm tạo bằng <code>fs.mkdtempSync</code>, rồi đóng kết nối và xoá sạch thư mục tạm trong <code>finally</code> / <code>test.after</code>. Tuyệt đối không chạy thử các payload SQLi, XSS, IDOR, SSRF hay path traversal lên bất kỳ cổng bệnh viện, trường học hay trang web thật nào khi chưa có văn bản cho phép rõ ràng.</div>

<p><strong>Nhắc nhanh cú pháp Node.js trước khi chạy:</strong> Mô-đun <code>node:sqlite</code> (<code>DatabaseSync</code>) có sẵn chạy không cần cờ từ Node &ge; 22.13 / 23.4 (hiện dòng <code>ExperimentalWarning</code> là bình thường; trên Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Trong <code>clinic-v2-app.mjs</code>, hàm <code>signToken</code> dùng HMAC-SHA256 có sẵn của <code>node:crypto</code> hoàn toàn để bài lab chạy không cần <code>npm install</code>; ở dự án production thật, hãy dùng thư viện JWT đã được kiểm chứng như <code>jose</code> kèm danh sách trắng thuật toán rõ ràng. Ngoài ra, cú pháp <code>server.closeAllConnections?.()</code> dùng toán tử chuỗi tuỳ chọn (optional chaining <code>?.</code>) để đóng ngay các kết nối HTTP giữ sống (keep-alive) giúp script thoát trong tích tắc mà không bị treo.</p>

<p><strong>Chương trình khởi đầu 1 — Chạy kiểm toán Chặng 1 trên bản có lỗ (<code>chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code>):</strong> Dưới đây là phần lõi các phép kiểm trên ClinicBook v2 ở chế độ có lỗ (toàn bộ tệp chạy được nằm trong <code>chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-5-lab/01-capstone-starter-audit.mjs (phần lõi các phép kiểm Chặng 1)</span>
<span class="tok-comment">// Chạy: node chay/sec-11-5-lab/01-capstone-starter-audit.mjs</span>
import { startClinicV2, signToken, hashWeakSha256 } from './clinic-v2-app.mjs';

const PORT = 18591;
const app = await startClinicV2({ port: PORT, mode: 'vulnerable' });

try {
  const base = app.baseUrl;
  const anAccess = signToken({ sub: 'u-an', role: 'patient', ver: 1, typ: 'access' });
  const anRefresh = signToken({ sub: 'u-an', role: 'patient', ver: 1, typ: 'refresh' });
  const authAn = { Authorization: &#96;Bearer &#36;{anAccess}&#96; };

  <span class="tok-comment">// C01: SQL Injection UNION đọc trộm bảng users</span>
  const r1 = await fetch(&#96;&#36;{base}/api/lab-tests?category=&#36;{encodeURIComponent("' UNION SELECT id, display_name, password_hash, 0 FROM users--")}&#96;);
  <span class="tok-comment">// C02: Bảng phân loại ca khám không cần đăng nhập và in nguyên &lt;capstone-xss-probe&gt;</span>
  const r2 = await fetch(&#96;&#36;{base}/staff/triage-board&#96;);
  <span class="tok-comment">// C03: Bệnh nhân u-an đọc trộm kết quả xét nghiệm lr-202 của u-binh</span>
  const r3 = await fetch(&#96;&#36;{base}/api/lab-results/lr-202&#96;, { headers: authAn });
  <span class="tok-comment">// C04: Gán hàng loạt (role=admin) + tạo hoá đơn qty âm (-2) và tự chế unitPrice</span>
  <span class="tok-comment">// C05: SHA-256 không muối + token access/refresh cũ vẫn trả 200 sau khi đổi mật khẩu</span>
  <span class="tok-comment">// C06: Phản chiếu Origin bất kỳ kèm Credentials: true + thiếu CSP/nosniff</span>
  <span class="tok-comment">// C07: SSRF gọi vào nhánh nội bộ /_internal/billing-meta</span>
  <span class="tok-comment">// C08: /api/public-config lộ bí mật webhook; ký thẳng SVG; chiếm key tải lên của người khác</span>
  <span class="tok-comment">// C09: Vượt lớp lọc '../' sơ sài bằng chuỗi '....//clinic-v2-secret.txt'</span>
  const r9 = await fetch(&#96;&#36;{base}/api/reports?file=&#36;{encodeURIComponent('....//clinic-v2-secret.txt')}&#96;, { headers: authAn });
  <span class="tok-comment">// C10: Ghi trần Bearer token vào serverLogs + lỗi 500 làm lộ đường dẫn tệp nội bộ</span>
  const r10 = await fetch(&#96;&#36;{base}/api/debug-crash&#96;, { headers: authAn });
} finally {
  await app.close();
}</code></pre>

<p>Output chạy thật khi gõ <code>node chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code>:</p>
<div class="out">=== CAPSTONE LAB 11 PHASE 1: VULNERABLE BASELINE AUDIT (http://127.0.0.1:18591) ===
[VULN] C01 | A05:2025    | SQL Injection on GET /api/lab-tests
       Evidence: UNION dumped 3 rows; doctor hash prefix=14d472e3e906...
[VULN] C02 | A05/A01:2025 | Stored XSS + Missing Auth on GET /staff/triage-board
       Evidence: HTTP 200 (no auth); raw &lt;capstone-xss-probe&gt; rendered unescaped
[VULN] C03 | A01:2025    | IDOR / BOLA on GET /api/lab-results/:id
       Evidence: u-an read lr-202 owner=u-binh summary="IgE elevated - private record"
[VULN] C04 | A01/A06:2025 | Mass Assignment + Client-Trusted Pricing
       Evidence: role escalated to "admin"; invoice accepted qty=-2 totalVnd=-2000
[VULN] C05 | A07/A04:2025 | Weak Hash + Stale Access/Refresh Tokens After Reset
       Evidence: unsaltedSHA256=true; oldAccess /api/me=200; oldRefresh /refresh=200; refreshAsAccess=200
[VULN] C06 | A02:2025    | Reflected CORS Credentials + Missing Security Headers
       Evidence: ACAO=https://evil-clinic.example ACAC=true CSP=MISSING nosniff=MISSING
[VULN] C07 | A01:2025    | SSRF on POST /api/lab/import-partner-logo
       Evidence: Server fetched internal endpoint: {"service":"internal-lab-billing","env":"private-loopback"}
[VULN] C08 | A01/A02:2025 | Leaked Public Secret + SVG Presign + Key Hijack
       Evidence: leakedSecretPrefix=whsec_live_dem...; signed=image/svg+xml; hijackedKey=lab-uploads/u-binh/xray.pdf
[VULN] C09 | A01:2025    | Path Traversal Bypassing Naive Strip on GET /api/reports
       Evidence: Bypassed strip with ....// -&gt; read outside reports/: "INTERNAL_DB_BACKUP_ENV_SAMPLE"
[VULN] C10 | A09/A10:2025 | Plaintext Bearer in Logs + Verbose 500 Stack Trace
       Evidence: bearerInLogs=true; 500 error="SQLITE_BUSY: database is locked at /srv/clinicbook/db/main.sqlite"
Baseline Audit: 10/10 VULN -&gt; Release Gate: BLOCKED</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — vá triệu chứng kiểu chắp vá mà tưởng đã an toàn sau vài cú bấm thử.</strong> Hãy nhìn kỹ <code>C09</code> và <code>C05</code> trong output trên. Ở <code>C09</code>, mã có lỗ thực ra đã viết sẵn một lớp vá tạm: <code>fileParam.replace(/&#92;.&#92;.&#92;//g, '')</code> — nhưng chuỗi <code>....//clinic-v2-secret.txt</code> sau khi bị xoá cụm giữa lại ghép khít thành <code>../clinic-v2-secret.txt</code> và đọc ngon ơ tệp bí mật ngoài <code>reports/</code>! Ở <code>C05</code>, tuyến đổi mật khẩu đã tăng <code>session_version</code> trong SQLite — nhưng vì cả <code>/api/me</code> lẫn <code>/api/auth/refresh</code> đều không đối chiếu <code>claims.ver === user.session_version</code> (và không kiểm <code>claims.typ</code>), token refresh bị lộ vừa tự gia hạn tiếp được vừa gọi thẳng được <code>/api/me</code> như access token. Luôn sửa đúng bất biến cốt lõi ở ranh giới máy chủ, đừng vá theo một chuỗi tấn công cụ thể.</p></div>

<h3>4. Gợi ý theo 3 bậc (tự nghĩ trước khi mở bậc kế tiếp)</h3>
<p>Đọc từng bậc một. Chỉ chuyển sang bậc 2 khi bạn thật sự bí hướng, và dùng bậc 3 để đối chiếu cấu trúc chốt bảo vệ trước khi xem lời giải đầy đủ.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ &amp; gom 10 lỗ hổng thành 4 nhóm gọn</div><div class="lz-nsub">Chia 10 lỗ hổng thành 4 tuyến công việc rõ ràng: (a) <strong>Ranh giới tiêm nhiễm &amp; xuất dữ liệu</strong> (<code>C01</code> truy vấn tham số hoá, <code>C02</code> thoát HTML + khoá vai trò bác sĩ, <code>C09</code> danh sách trắng tên tệp + kiểm đường dẫn thật); (b) <strong>Danh tính, Phiên &amp; Phân quyền</strong> (<code>C03</code> lọc theo <code>patient_id</code>, <code>C04</code> danh sách trắng DTO + giá từ CSDL + số lượng nguyên dương, <code>C05</code> <code>scrypt</code> có muối + kiểm <code>typ</code> &amp; <code>session_version</code> tập trung); (c) <strong>Biên HTTP, Gọi ra ngoài &amp; Tải tệp/Bí mật</strong> (<code>C06</code> <code>Set</code> CORS chính xác + header, <code>C07</code> HTTPS + chặn IP nội bộ + danh sách trắng tên miền, <code>C08</code> proxy backend + <code>safePresignContentType</code> + <code>keyBelongsToUser</code>); và (d) <strong>Quan sát &amp; Quản trị phát hành</strong> (<code>C10</code> che log đệ quy + <code>errorId</code>, kèm ma trận CI và cổng báo cáo đã che).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Bất biến chính xác &amp; ánh xạ OWASP Top 10:2025</div><div class="lz-nsub">Đối chiếu đúng từng mục OWASP Top 10:2025: <code>C01</code> &amp; <code>C02</code> thuộc <strong>A05:2025 Injection</strong> (trước là A03:2021; <code>C02</code> kèm <strong>A01:2025</strong> do thiếu xác thực); <code>C03</code>, <code>C04</code>, <code>C07</code> (SSRF đã gộp vào A01 từ 2025, trước là A10:2021), <code>C08</code> (chiếm key) và <code>C09</code> thuộc <strong>A01:2025 Broken Access Control</strong> (giá ở <code>C04</code> kèm <strong>A06:2025 Insecure Design</strong>); <code>C05</code> thuộc <strong>A07:2025 Authentication Failures</strong> &amp; <strong>A04:2025 Cryptographic Failures</strong>; <code>C06</code> &amp; <code>C08</code> (lộ bí mật frontend) thuộc <strong>A02:2025 Security Misconfiguration</strong>; <code>C10</code> thuộc <strong>A09:2025 Security Logging &amp; Alerting Failures</strong> &amp; <strong>A10:2025 Mishandling of Exceptional Conditions</strong>. Nhớ hai ranh giới tinh tế: CORS chỉ do trình duyệt thực thi (không thay được xác thực/phân quyền), và <code>validatePartnerLogoUrl</code> trong lab ngoại tuyến kiểm URL/IP trực tiếp — khi lên production thật phải thêm phân giải DNS, kiểm IP sau phân giải, ghim IP lúc kết nối và đặt <code>redirect: 'error'</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Bản vẽ chi tiết các chốt khó nhất</div><div class="lz-nsub">Trong <code>authenticate(req, { expectedType })</code>: kiểm <code>header.alg === 'HS256'</code>, so chữ ký HMAC bằng <code>crypto.timingSafeEqual</code> (so độ dài byte trước), kiểm <code>claims.exp &gt; now</code>, kiểm <code>(claims.typ || 'access') === expectedType</code> (từ chối refresh token ở <code>/api/me</code> bằng <code>401 WRONG_TOKEN_TYPE</code>), và đọc <code>session_version</code> từ SQLite (trả <code>401 SESSION_REVOKED</code> nếu lệch). Trong <code>resolveSafeReportPath</code>: kiểm regex <code>/^[a-z0-9-]+&#92;.pdf$/i</code>, chuẩn hoá bằng <code>path.resolve</code>, kiểm <code>fs.realpathSync(candidate).startsWith(reportsDir + path.sep)</code> VÀ kiểm quyền sở hữu trong bảng <code>report_files</code>. Trong <code>redactEvidence()</code>: che cả Bearer token, bí mật webhook lẫn các trường PII/PHI bệnh nhân (<code>patient_name</code>, <code>symptom_note</code>, <code>summary</code>) để báo cáo vượt <code>lintReport()</code> với 0 rò rỉ.</div></div></div>
</div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10,0 điểm)</h3>
<p>Tự chấm bài trung thực dựa trên output chạy thật và log test — tuyệt đối không chấm điểm chỉ vì đọc mã bằng mắt thấy “có vẻ ổn”.</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng đạt trọn điểm</th><th>Lý do hay bị trừ điểm</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Tìm đủ đường nền &amp; ánh xạ OWASP 2025 (11.1)</strong></td><td><strong>2,0</strong></td><td><code>01-capstone-starter-audit.mjs</code> xác nhận <code>10/10 VULN</code> (<code>C01</code>–<code>C10</code>), ánh xạ đúng OWASP Top 10:2025 (gồm SSRF trong <code>A01:2025</code> và Injection ở <code>A05:2025</code>).</td><td>Dừng sớm sau khi thấy 3–4 lỗi dễ, hoặc ghi mã năm 2021 cũ mà không chú thích mục đã chuyển sang 2025.</td></tr>
<tr><td><strong>2. Vá tận gốc + tự viết bản vá + giữ luồng đúng (11.2)</strong></td><td><strong>2,5</strong></td><td><code>02-capstone-hardened-verify.mjs</code> in <code>10/10 SECURE</code> (chặn mọi biến thể vượt rào nhưng giữ <code>"women's health"</code>, tải PDF của mình và token mới chạy bình thường) <strong>VÀ</strong> <code>lab-11-submission.md</code> có bản vá do chính bạn viết lại cho &ge; 1 lỗi (<code>C01</code>–<code>C10</code>) trong <code>my-clinic-v2-app.mjs</code>.</td><td>Chỉ đọc hoặc chạy script có sẵn mà không tự viết bản vá, vá tạm (xoá dấu nháy hoặc <code>../</code>), quên kiểm <code>/api/auth/refresh</code>, hoặc làm hỏng chức năng thật.</td></tr>
<tr><td><strong>3. Bộ test hồi quy CI, Ma trận quyền &amp; tự viết test Đỏ&rarr;Xanh (11.3)</strong></td><td><strong>2,0</strong></td><td><code>03-capstone-ci.test.mjs</code> đạt <code>12/12</code> với <code>node --test --test-reporter=spec</code> (gồm ma trận 20 ô <code>CAP-11</code> và <code>CAP-12</code>) <strong>VÀ</strong> tệp <code>my-red-green.test.mjs</code> (<code>CAP-13</code>) do bạn viết chứng minh hàm assert báo ĐỎ qua <code>assert.rejects</code> khi tiêm lỗi và XANH trên bản vá của bạn.</td><td>Chỉ chạy bộ test mẫu mà không tự viết test Đỏ&rarr;Xanh, chỉ test luồng đúng (happy-path), khẳng định lỏng <code>status !== 200</code>, hoặc mock bỏ qua lớp SQL/auth.</td></tr>
<tr><td><strong>4. Bằng chứng đã che, Kiểm báo cáo &amp; Cổng phát hành (11.4)</strong></td><td><strong>2,0</strong></td><td><code>04-capstone-report-gate.mjs</code> chụp bằng chứng HTTP TRƯỚC/SAU đã che sạch token, bí mật, PII, PHI; vượt <code>lintReport()</code> với <code>errors=0</code>; tách rõ Kịch bản A (<code>10/12 CONDITIONAL HOLD</code>) và Kịch bản B (<code>12/12 APPROVED</code>).</td><td>Dán thẳng Bearer token sống hay chẩn đoán bệnh nhân vào báo cáo, hoặc ký cho phát hành khi chưa hoàn tất việc tay hậu vá (xoay khoá, dọn log).</td></tr>
<tr><td><strong>5. Áp vào Mốc dự án 11 &amp; Diễn tập bảo vệ</strong></td><td><strong>1,5</strong></td><td>Repo dự án xuyên khoá có đủ báo cáo bảo mật đã kiểm, test CI xanh, checklist 12 chương ký nhận và câu trả lời STAR-S / R-E-F-T gọn rõ cho đủ 5 câu hỏi hội đồng.</td><td>Trả lời chung chung kiểu “em đã cài Helmet nên an toàn” mà thiếu bằng chứng khai thác, đánh đổi kỹ thuật hoặc kế hoạch dọn dẹp vận hành.</td></tr>
</tbody>
</table>

<h3>6. So sánh vá nhầm vs. vá tận gốc — và góc song song bên Spring Boot / Java 21</h3>
<p>Đối chiếu năm cái bẫy sinh viên hay tưởng mình đã vá xong nhưng vẫn trượt khi gặp người rà soát có kinh nghiệm:</p>

<table>
<thead>
<tr><th>Lỗ hổng</th><th>Cách vá chưa đủ (trượt kiểm duyệt)</th><th>Cách vá tận gốc (đạt chuẩn đi làm)</th></tr>
</thead>
<tbody>
<tr><td><strong>C04 · Hoá đơn &amp; Hồ sơ</strong></td><td>Ẩn ô nhập <code>role</code> trên giao diện React và đặt thuộc tính <code>min="1"</code> trên thẻ input số lượng.</td><td>Chỉ cho phép trường <code>displayName</code> trên <code>PATCH /api/profile</code>; kiểm <code>Number.isInteger(qty) &amp;&amp; qty &gt;= 1 &amp;&amp; qty &lt;= 10</code> ở server và lấy <code>price_vnd</code> hoàn toàn từ bảng <code>lab_tests</code> trong SQLite.</td></tr>
<tr><td><strong>C05 · Thu hồi phiên</strong></td><td>Tăng <code>session_version</code> khi đổi mật khẩu nhưng chỉ kiểm ở mỗi tuyến <code>GET /api/me</code>.</td><td>Đưa mọi tuyến cần đăng nhập <em>và</em> <code>POST /api/auth/refresh</code> đi qua cùng một hàm <code>authenticate(req, { expectedType })</code> kiểm <code>alg</code>, <code>exp</code>, <code>typ</code> và <code>session_version</code> (<code>401 SESSION_REVOKED</code>).</td></tr>
<tr><td><strong>C08 · Bí mật &amp; Tải tệp</strong></td><td>Xoá dòng <code>NEXT_PUBLIC_LAB_WEBHOOK_SECRET</code> trong mã và kiểm regex <code>/^lab-uploads&#92;//</code> ở tuyến complete.</td><td>Xoay khoá v1 bị lộ ở nhà cung cấp (sang <code>v2-rotated</code> sau proxy backend), hạ kiểu MIME/đuôi chủ động về <code>application/octet-stream</code> qua <code>safePresignContentType</code> dùng chung, kiểm <code>keyBelongsToUser</code> (<code>403 KEY_NOT_OWNED</code>) và rà các tệp cũ.</td></tr>
<tr><td><strong>C09 · Tải báo cáo PDF</strong></td><td>Gọi <code>fileParam.replace(/&#92;.&#92;.&#92;//g, '')</code> rồi đọc tệp nếu tồn tại.</td><td>Áp danh sách trắng regex <code>/^[a-z0-9-]+&#92;.pdf$/i</code>, kiểm đường dẫn thật <code>fs.realpathSync</code> nằm gọn trong <code>reportsDir</code> VÀ đối chiếu chủ sở hữu trong CSDL (<code>patient_id</code> hoặc vai trò bác sĩ).</td></tr>
<tr><td><strong>C10 &amp; 11.4 · Bằng chứng</strong></td><td>Che <code>Authorization</code> trong log máy chủ nhưng chép nguyên thân JSON phản hồi dán vào báo cáo PDF.</td><td>Chạy <code>redactForLog()</code> đệ quy trong logger, trả <code>errorId</code> vô hại khi gặp 500 VÀ cho toàn bộ bằng chứng chụp được đi qua <code>redactEvidence()</code> + <code>lintReport()</code> trước khi chia sẻ.</td></tr>
</tbody>
</table>

<p><strong>Bên Spring Boot 3 / Java 21 thì sao?</strong> Nếu dự án thực tập OJT của bạn tại FPT Software dùng Spring Boot 3 / Spring Security 6, cùng những ý tưởng phòng thủ ở ranh giới máy chủ đó ánh xạ gọn gàng sang <code>record</code> DTO bất biến (bắt buộc gắn <code>@Valid @RequestBody</code> ở controller để kích hoạt kiểm tra dữ liệu), chú thích phân quyền mức hàm (<code>@PreAuthorize</code> — đòi hỏi vừa bật <code>@EnableMethodSecurity</code> ở <code>SecurityConfig</code> <em>vừa</em> cấu hình <code>JwtAuthenticationConverter</code> ánh xạ claim vai trò trong JWT sang quyền <code>ROLE_DOCTOR</code>), <code>@AuthenticationPrincipal Jwt</code> và kiểm đường dẫn chuẩn bằng <code>Path.toRealPath()</code> (nhớ bắt <code>NoSuchFileException</code> để trả <code>404</code> thay vì rơi ra <code>500</code>). <em>(Đoạn mã minh hoạ một phần cho 4 chốt chọn lọc <code>C02</code>, <code>C03</code>, <code>C04</code>, <code>C09</code> — không phải bản tương đương đầy đủ cho trọn 10 lỗ hổng của máy chủ Node.js và không chạy trong bài lab này. Khi biên dịch trong dự án Java chuẩn, tách từng kiểu <code>public</code> ra tệp <code>.java</code> riêng kèm đủ <code>import</code>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ song song một phần bên Spring Boot 3 / Java 21 cho C02, C03, C04, C09 (không chạy trong bài lab)</span>
<span class="tok-comment">// 1) CreateInvoiceDto.java — record bất biến chặn gán hàng loạt và số lượng âm (C04)</span>
<span class="tok-comment">//    Lưu ý: @NotBlank/@Min/@Max chỉ có tác dụng khi tham số controller được gắn @Valid.</span>
public record CreateInvoiceDto(
    @NotBlank String testId,
    @Min(1) @Max(10) int qty
) {}

<span class="tok-comment">// 2) ClinicV2HardenedController.java — cần bật @EnableMethodSecurity VÀ cấu hình JwtAuthenticationConverter</span>
<span class="tok-comment">//    trong SecurityConfig để ánh xạ claim vai trò JWT (vd: "doctor") sang GrantedAuthority "ROLE_DOCTOR".</span>
@RestController
@RequestMapping("/api")
public class ClinicV2HardenedController {
  private final LabTestRepository labTests;
  private final LabResultRepository labResults;
  private final Path reportsRoot;

  @PostMapping("/invoices")
  public ResponseEntity&lt;InvoiceDto&gt; createInvoice(
      @Valid @RequestBody CreateInvoiceDto dto, <span class="tok-comment">// @Valid kích hoạt @NotBlank/@Min(1)/@Max(10)</span>
      @AuthenticationPrincipal Jwt jwt) {
    <span class="tok-comment">// C04: lấy đơn giá chuẩn từ CSDL; không bao giờ nhận unitPrice từ body request</span>
    LabTest test = labTests.findById(dto.testId())
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND, "TEST_NOT_FOUND"));
    long totalVnd = test.getPriceVnd() * dto.qty();
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(InvoiceDto.of(jwt.getSubject(), test.getId(), dto.qty(), totalVnd));
  }

  @GetMapping("/lab-results/{id}")
  public LabResultDto getLabResult(@PathVariable String id, @AuthenticationPrincipal Jwt jwt) {
    <span class="tok-comment">// C03: lọc truy vấn theo đúng patientId từ JWT đã xác minh (bác sĩ đi nhánh kiểm vai trò riêng)</span>
    return labResults.findByIdAndPatientId(id, jwt.getSubject())
        .map(LabResultDto::from)
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
  }

  @PreAuthorize("hasRole('DOCTOR')") <span class="tok-comment">// Cần JwtAuthenticationConverter -&gt; ROLE_DOCTOR</span>
  @GetMapping("/staff/triage-board")
  public List&lt;TriageItemDto&gt; getTriageBoard() {
    <span class="tok-comment">// C02: chặn vai trò bác sĩ ngay tại server; giao diện template tự thoát ký tự văn bản</span>
    return labResults.findAllTriageItems();
  }

  @GetMapping("/reports")
  public Resource downloadReport(@RequestParam String file, @AuthenticationPrincipal Jwt jwt) throws IOException {
    <span class="tok-comment">// C09: danh sách trắng tên tệp + biên đường dẫn thật + kiểm chủ sở hữu CSDL</span>
    if (!file.matches("^[a-z0-9-]+&#92;&#92;.pdf$")) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_FILE");
    }
    Path rootReal = reportsRoot.toRealPath();
    Path targetReal;
    try {
      targetReal = rootReal.resolve(file).toRealPath();
    } catch (NoSuchFileException ex) {
      <span class="tok-comment">// Bắt tường minh NoSuchFileException để trả 404 thay vì lỗi 500</span>
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "NOT_FOUND");
    }
    if (!targetReal.startsWith(rootReal)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_FILE");
    }
    if (!labResults.userOwnsReport(file, jwt.getSubject())) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    return new UrlResource(targetReal.toUri());
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đóng ticket bảo mật ngay lúc vừa merge PR mà quên sạch việc tay hậu vá.</strong> Sửa mã nguồn chỉ chặn <em>lượt khai thác trong tương lai</em>, không xoá được dấu vết đã lộ trong quá khứ. Nếu <code>NEXT_PUBLIC_LAB_WEBHOOK_SECRET</code> từng được đóng gói vào bản build công khai (<code>C08</code>), khoá v1 bắt buộc phải bị thu hồi và xoay mới ở phía nhà cung cấp. Nếu tệp <code>image/svg+xml</code> từng được cho phép tải lên trước hôm nay, các object cũ trong bucket vẫn giữ <code>Content-Type</code> cũ và cần rà lại theo prefix. Nếu Bearer token từng bị ghi trần ra log trước hôm nay (<code>C10</code>), các tệp log cũ phải được dọn hoặc xoay vòng. Đó là lý do cổng phát hành Chặng 4 trả về <code>CONDITIONAL HOLD</code> ở Kịch bản A ngay cả khi cả 12 ca test CI đều đã xanh.</p></div>

<h3>7. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty làm thế nào để ký duyệt phát hành một phân hệ nhạy cảm:</strong> Trước khi đẩy một phân hệ chứa dữ liệu y tế, tài chính hoặc tài khoản người dùng lên production, đội kỹ thuật vận hành đúng bốn chốt: (1) <strong>Ticket kiểm toán &amp; phân loại ưu tiên</strong> gắn từng lỗ hổng đã xác nhận với mã OWASP/CWE, tác động nghiệp vụ và hạn vá (<strong>SLA</strong> — Service Level Agreement: cam kết hạn mức thời gian xử lý); (2) <strong>PR vá tận gốc bắt buộc kèm test hồi quy</strong> (luật “không có test hồi quy thì không đóng ticket” — gồm khẳng định phủ định và kiểm chứng Đỏ&rarr;Xanh); (3) <strong>Cổng CI bảo vệ nhánh chính</strong> chạy quét tĩnh/quét bí mật, kiểm thư viện phụ thuộc và bộ test hồi quy bảo mật trên mọi PR (kể cả PR tự động của Dependabot/Renovate), đồng thời hiểu rõ cổng CI chỉ bổ trợ chứ không thay thế rà soát mã bằng người hay kiểm thử xâm nhập (pentest) định kỳ; và (4) <strong>Ký duyệt vận hành hậu vá</strong> xác nhận đã xoay khoá, dọn tệp/log cũ và diễn tập khôi phục sao lưu trước khi gỡ lệnh tạm giữ phát hành.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 câu chốt tổng hợp cho vòng OJT / fresher backend kèm ý trả lời ngắn):</strong></p>
<ol>
<li><strong>“Em hãy kể quy trình từ đầu tới cuối khi rà soát và tăng cứng bảo mật cho một phân hệ backend.”</strong><br>
<em>Trả lời ngắn:</em> Đi đúng 4 chặng Chương 11: trước hết lập bản đồ tuyến và ranh giới tin cậy rồi xác nhận lỗ hổng cục bộ bằng phép đo an toàn; thứ hai, vá tận gốc trong các lớp chốt dùng chung ở server (không vá tạm kiểu xoá <code>../</code>) và kiểm lại cả luồng người dùng thật có ký tự đặc biệt; thứ ba, khoá từng bản vá bằng test hồi quy CI + ma trận Vai trò &times; Endpoint và kiểm chứng Đỏ&rarr;Xanh; thứ tư, viết báo cáo TRƯỚC/SAU đã che sạch dữ liệu nhạy cảm và giữ phát hành cho tới khi hoàn tất việc tay hậu vá (xoay khoá, dọn log/tệp cũ).</li>
<li><strong>“Bộ 12 test hồi quy bảo mật trên CI đã xanh hết sau khi sửa lỗi lộ API key và ghi log trần. Vậy mình deploy luôn được chưa?”</strong><br>
<em>Trả lời ngắn:</em> Chưa — đây là trạng thái <code>CONDITIONAL HOLD</code> (tạm giữ có điều kiện). Test CI xanh chỉ chứng minh mã <em>mới</em> không làm lộ thêm nữa, chứ không tự thu hồi khoá v1 đã lộ ở nhà cung cấp hay xoá các Bearer token đã ghi vào tệp log cũ trước ngày vá. Phải hoàn tất và xác nhận các đầu mục vận hành hậu vá rồi mới ký phát hành.</li>
<li><strong>“Làm sao em chứng minh bài test hồi quy bảo mật của mình thật sự bắt được lỗi, chứ không phải xanh ăn may?”</strong><br>
<em>Trả lời ngắn:</em> Thực hiện kiểm chứng Đỏ&rarr;Xanh (như <code>CAP-12</code> trong bài lab): tạm tiêm lại lỗ hổng (hoặc chạy bài test mới trên commit ngay trước bản vá) để thấy nó báo ĐỎ đúng tín hiệu lỗ hổng, rồi bật bản vá để thấy chuyển XANH — và tránh viết điều kiện lỏng như <code>status !== 200</code> vì lỗi 500 ngoài ý muốn cũng có thể làm bài test xanh giả.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu các bản vá, bộ test CI và quy trình xuất báo cáo bạn tự làm với ba tệp lời giải đầy đủ trong <code>chay/sec-11-5-lab/</code>. Mọi dòng output bên dưới đều được chép nguyên văn từ lần chạy thật trên Node.js v26.8.1 không cần cài thêm gói nào.</p>

<p><strong>Lời giải 2 — Chặng 2 xác minh 10 bản vá tận gốc (<code>chay/sec-11-5-lab/02-capstone-hardened-verify.mjs</code> + đủ 10 lớp chốt trong <code>clinic-v2-app.mjs</code>):</strong> Dưới đây là phần mã lõi của cả 10 bản vá (<code>C01</code>–<code>C10</code>) kèm số dòng chính xác trong <code>chay/sec-11-5-lab/clinic-v2-app.mjs</code> để bạn đối chiếu trọn vẹn với Nhiệm vụ 2:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Các lớp chốt sửa tận gốc cho đủ C01-C10 trong chay/sec-11-5-lab/clinic-v2-app.mjs</span>
<span class="tok-comment">// Chạy xác minh: node chay/sec-11-5-lab/02-capstone-hardened-verify.mjs</span>

<span class="tok-comment">// C01 (dòng 285-292): Truy vấn SQLite tham số hoá — chặn UNION, giữ nguyên "women's health"</span>
const rows = db.prepare('SELECT id, test_name, category, price_vnd FROM lab_tests WHERE category = ?').all(category);

<span class="tok-comment">// C02 (dòng 53-60, 295-308): Khoá vai trò bác sĩ + escapeHtml() ở /staff/triage-board</span>
if (auth.user.role !== 'doctor') { res.writeHead(403); return res.end(JSON.stringify({ error: 'FORBIDDEN' })); }
const items = rows.map((r) =&gt; &#96;&lt;li&gt;&#36;{escapeHtml(r.patient_name)}: &#36;{escapeHtml(r.symptom_note)}&lt;/li&gt;&#96;).join('');

<span class="tok-comment">// C03 (dòng 311-325): Lọc truy vấn kết quả xét nghiệm theo patient_id (IDOR / BOLA -&gt; 404)</span>
const row = auth.user.role === 'doctor'
  ? db.prepare('SELECT * FROM lab_results WHERE id = ?').get(id)
  : db.prepare('SELECT * FROM lab_results WHERE id = ? AND patient_id = ?').get(id, auth.user.id);

<span class="tok-comment">// C04 (dòng 328-371): Chỉ cho phép cập nhật displayName + qty nguyên 1..10 &amp; lấy price_vnd từ CSDL</span>
db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(nextName, auth.user.id);
if (!Number.isInteger(body.qty) || body.qty &lt; 1 || body.qty &gt; 10) { res.writeHead(400); return res.end(JSON.stringify({ error: 'INVALID_QTY' })); }
const totalVnd = testRow.price_vnd * body.qty;

<span class="tok-comment">// C05 (dòng 25-38, 217-248, 381-400): scrypt có muối + hàm tập trung authenticate(req, { expectedType })</span>
<span class="tok-comment">// Kiểm header.alg === 'HS256', timingSafeEqual HMAC, exp &gt; now, claims.typ === expectedType và claims.ver === user.session_version -&gt; 401 SESSION_REVOKED</span>

<span class="tok-comment">// C06 (dòng 15, 254-267): Bộ header chuẩn + danh sách trắng CORS dạng Set chính xác + Vary: Origin</span>
res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
res.setHeader('X-Content-Type-Options', 'nosniff');
res.setHeader('X-Frame-Options', 'DENY');
if (origin &amp;&amp; ALLOWED_ORIGINS.has(origin)) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }

<span class="tok-comment">// C07 (dòng 79-106, 403-420): Cổng lọc URL chống SSRF — chỉ HTTPS, cấm userinfo, chặn IP nội bộ/loopback, danh sách trắng host</span>
export function validatePartnerLogoUrl(rawUrl) {
  let parsed;
  try { parsed = new URL(String(rawUrl || '')); } catch { return { ok: false, reason: 'INVALID_URL' }; }
  if (parsed.protocol !== 'https:') return { ok: false, reason: 'HTTPS_REQUIRED' };
  if (parsed.username || parsed.password) return { ok: false, reason: 'USERINFO_DISALLOWED' };
  if (isBlockedIpLiteral(parsed.hostname)) return { ok: false, reason: 'PRIVATE_OR_LOOPBACK_IP' };
  if (!ALLOWED_LOGO_HOSTS.has(parsed.hostname.toLowerCase())) return { ok: false, reason: 'HOST_NOT_ALLOWED' };
  return { ok: true, url: parsed.toString() };
}

<span class="tok-comment">// C08 (dòng 62-77, 423-478): Proxy khoá v2-rotated + safePresignContentType + keyBelongsToUser</span>
export function safePresignContentType(clientType, filename) {
  const ct = String(clientType || '').toLowerCase().split(';')[0].trim();
  const ext = path.extname(String(filename || '')).toLowerCase();
  const activeTypes = /(html|svg|javascript|ecmascript|xml)/i;
  const activeExts = new Set(['.html', '.htm', '.svg', '.js', '.mjs', '.xml', '.xhtml']);
  if (!ct || activeTypes.test(ct) || activeExts.has(ext)) return 'application/octet-stream';
  return ct;
}
export function keyBelongsToUser(objectKey, userId) {
  const key = String(objectKey || '');
  if (!key || key.includes('..') || key.includes('&#92;&#92;')) return false;
  return key.startsWith(&#96;lab-uploads/&#36;{userId}/&#96;);
}

<span class="tok-comment">// C09 (dòng 120-128, 481-501): Regex tên PDF chặt + realpathSync đường dẫn thật + kiểm chủ sở hữu CSDL</span>
function resolveSafeReportPath(reportsDir, fileParam) {
  if (typeof fileParam !== 'string' || !/^[a-z0-9-]+&#92;.pdf$/i.test(fileParam)) return null;
  const candidate = path.resolve(reportsDir, fileParam);
  if (!candidate.startsWith(reportsDir + path.sep) || !fs.existsSync(candidate)) return null;
  const realTarget = fs.realpathSync(candidate);
  return realTarget.startsWith(reportsDir + path.sep) ? realTarget : null;
}

<span class="tok-comment">// C10 (dòng 17-19, 108-118, 270-275, 510-520): Che log đệ quy + chốt lỗi 500 trả errorId vô hại</span>
export function redactForLog(value) {
  if (Array.isArray(value)) return value.map(redactForLog);
  if (value &amp;&amp; typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : redactForLog(v);
    return out;
  }
  return value;
}</code></pre>

<p>Output chạy thật khi gõ <code>node chay/sec-11-5-lab/02-capstone-hardened-verify.mjs</code>:</p>
<div class="out">=== CAPSTONE LAB 11 PHASE 2: HARDENED ROOT-CAUSE VERIFICATION (http://127.0.0.1:18592) ===
[PASS] C01 | Parameterized SQL -&gt; UNION rows=0; legit "women's health" rows=1 (t-iron)
[PASS] C02 | Staff Authz + Escaped HTML -&gt; anon=401, patient=403, doctor=200, escaped=true
[PASS] C03 | Scoped Lab Result Ownership -&gt; other patient lr-202=404; own lr-201=200
[PASS] C04 | DTO Allow-list &amp; DB Pricing -&gt; role stayed "patient"; negQty=400; forged unitPrice ignored (totalVnd=500000)
[PASS] C05 | Scrypt + Full Session Revocation -&gt; scrypt=true; oldAccess=401(SESSION_REVOKED); oldRefresh=401(SESSION_REVOKED); freshAccess=200; refreshAsAccess=401
[PASS] C06 | Exact CORS + Security Headers -&gt; evilACAO=none; trustedACAO=https://clinicbook.local; Vary=Origin; CSP+nosniff+DENY present
[PASS] C07 | SSRF URL &amp; Allow-list Gate -&gt; loopback=400; hexIP=400; allowListedPartner=200
[PASS] C08 | Proxy Secret + Safe Presign &amp; Key Ownership -&gt; publicConfig keyVersion=v2-rotated; SVG-&gt;application/octet-stream; foreignKey=403(KEY_NOT_OWNED)
[PASS] C09 | Safe Report Path + Ownership -&gt; traversal=400; foreignPdf=404; ownPdf=200
[PASS] C10 | Log Redaction + Safe Error Boundary -&gt; rawBearerInLogs=false; redactedMarker=true; 500={error:INTERNAL_ERROR, errorId:err-a38ba037}
Hardened Verification: 10/10 SECURE (legit flows verified) -&gt; Ready for CI Gate</div>

<p><strong>Lời giải 3 — Chặng 3 bộ test hồi quy CI 12 ca, Ma trận phân quyền 20 ô và kiểm chứng Đỏ&rarr;Xanh (<code>chay/sec-11-5-lab/03-capstone-ci.test.mjs</code>):</strong></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-5-lab/03-capstone-ci.test.mjs (hàm dùng chung CAP-03 + Ma trận quyền CAP-11 + Đỏ-&gt;Xanh CAP-12)</span>
<span class="tok-comment">// Chạy: node --test --test-reporter=spec chay/sec-11-5-lab/03-capstone-ci.test.mjs</span>
async function assertIdorBlocked(baseUrl, patientToken) {
  const rOther = await fetch(&#96;&#36;{baseUrl}/api/lab-results/lr-202&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{patientToken}&#96; }
  });
  assert.equal(rOther.status, 404, 'IDOR regression: patient read another patient lab result');
  const rOwn = await fetch(&#96;&#36;{baseUrl}/api/lab-results/lr-201&#96;, {
    headers: { Authorization: &#96;Bearer &#36;{patientToken}&#96; }
  });
  assert.equal(rOwn.status, 200);
}

test('CAP-03: Patient cannot read another patient lab result (IDOR -&gt; 404)', async () =&gt; {
  await assertIdorBlocked(app.baseUrl, anAccess);
});

test('CAP-11: Role x Endpoint Authorization Matrix (5 routes x 4 principals = 20 checks)', async () =&gt; {
  const binhAccess = signToken({ sub: 'u-binh', role: 'patient', ver: 1, typ: 'access' });
  const principals = {
    anon: {},
    an: { Authorization: &#96;Bearer &#36;{anAccess}&#96; },
    binh: { Authorization: &#96;Bearer &#36;{binhAccess}&#96; },
    doctor: { Authorization: &#96;Bearer &#36;{docAccess}&#96; }
  };
  const matrix = [
    { path: '/api/lab-tests?category=blood', expected: { anon: 200, an: 200, binh: 200, doctor: 200 } },
    { path: '/staff/triage-board', expected: { anon: 401, an: 403, binh: 403, doctor: 200 } },
    { path: '/api/lab-results/lr-201', expected: { anon: 401, an: 200, binh: 404, doctor: 200 } },
    { path: '/api/lab-results/lr-202', expected: { anon: 401, an: 404, binh: 200, doctor: 200 } },
    { path: '/api/reports?file=lab-202.pdf', expected: { anon: 401, an: 404, binh: 200, doctor: 200 } }
  ];
  for (const row of matrix) {
    for (const [actor, headers] of Object.entries(principals)) {
      const res = await fetch(&#96;&#36;{app.baseUrl}&#36;{row.path}&#96;, { headers });
      assert.equal(res.status, row.expected[actor], &#96;&#36;{actor} -&gt; &#36;{row.path}&#96;);
    }
  }
});

test('CAP-12: Red-&gt;Green regression check proves CAP-03 turns RED when C03_idor is injected', async () =&gt; {
  const regressed = await startClinicV2({ port: RED_PORT, mode: 'hardened', regressions: { C03_idor: true } });
  try {
    const anTok = signToken({ sub: 'u-an', role: 'patient', ver: 1, typ: 'access' });
    <span class="tok-comment">// Chạy ĐÚNG hàm assert dùng chung của CAP-03 trên server tiêm lỗi -&gt; bắt buộc ném AssertionError (ĐỎ)</span>
    await assert.rejects(
      () =&gt; assertIdorBlocked(regressed.baseUrl, anTok),
      { name: 'AssertionError', actual: 200, expected: 404 }
    );
  } finally {
    await regressed.close();
  }
});</code></pre>

<p>Output chạy thật khi gõ <code>node --test --test-reporter=spec chay/sec-11-5-lab/03-capstone-ci.test.mjs</code>:</p>
<div class="out">✔ CAP-01: SQLi UNION blocked while apostrophe category works (23.295666ms)
✔ CAP-02: Staff triage board enforces doctor role and escapes XSS probe (8.241458ms)
✔ CAP-03: Patient cannot read another patient lab result (IDOR -&gt; 404) (4.167875ms)
✔ CAP-04: Mass assignment ignored and checkout uses DB price with positive integer qty (9.632ms)
✔ CAP-05: Password change uses scrypt and revokes both access and refresh tokens (81.401792ms)
✔ CAP-06: Security headers set and untrusted CORS origin rejected (0.957291ms)
✔ CAP-07: SSRF blocks loopback, metadata IP, and hex IP while allowing CDN host (8.079875ms)
✔ CAP-08: Public config leaks no secret; SVG downgraded; unowned key returns 403 (6.689ms)
✔ CAP-09: Path traversal and cross-patient PDF report download are blocked (7.015292ms)
✔ CAP-10: Logs redact Bearer token and 500 error returns opaque errorId only (1.149042ms)
✔ CAP-11: Role x Endpoint Authorization Matrix (5 routes x 4 principals = 20 checks) (36.530709ms)
✔ CAP-12: Red-&gt;Green regression check proves CAP-03 turns RED when C03_idor is injected (113.25725ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 492.738042</div>

<p><strong>Lời giải 4 — Chặng 4 chụp và che bằng chứng TRƯỚC/SAU thật, kiểm chất lượng báo cáo và cổng ký duyệt 12 chương (<code>chay/sec-11-5-lab/04-capstone-report-gate.mjs</code>):</strong></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-11-5-lab/04-capstone-report-gate.mjs (che bằng chứng + kiểm báo cáo + cổng phát hành)</span>
<span class="tok-comment">// Chạy: node chay/sec-11-5-lab/04-capstone-report-gate.mjs</span>
export function redactEvidence(text) {
  return String(text || '')
    .replace(/(Bearer&#92;s+)[A-Za-z0-9._~+/=-]{8,}/gi, '&#36;1[REDACTED_TOKEN]')
    .replace(/(whsec_[A-Za-z0-9_-]{4})[A-Za-z0-9_-]+/gi, '&#36;1...[REDACTED_SECRET]')
    .replace(/("patient_name"&#92;s*:&#92;s*")([^"]+)(")/gi, '&#36;1[REDACTED_PII]&#36;3')
    .replace(/("(?:symptom_note|summary)"&#92;s*:&#92;s*")([^"]+)(")/gi, '&#36;1[REDACTED_PHI]&#36;3');
}

export function evaluateCourseReleaseGate(chapters) {
  const blockers = chapters.filter((c) =&gt; c.status !== 'PASS');
  const passCount = chapters.length - blockers.length;
  return {
    passCount,
    total: chapters.length,
    verdict: blockers.length === 0
      ? 'APPROVED FOR PRODUCTION LAUNCH'
      : 'CONDITIONAL HOLD (OPS FOLLOW-UP REQUIRED)',
    blockers
  };
}</code></pre>

<p>Output chạy thật khi gõ <code>node chay/sec-11-5-lab/04-capstone-report-gate.mjs</code>:</p>
<div class="out">=== CAPSTONE LAB 11 PHASE 4: EVIDENCE REDACTION, REPORT LINT &amp; RELEASE GATE ===
Redacted Evidence Sample (C03 BEFORE):
  Authorization: Bearer [REDACTED_TOKEN] | HTTP 200 {"id":"lr-202","patient_id":"u-binh","patient_name":"[REDACTED_PII]","symptom_note":"[REDACTED_PHI]","summary":"[REDACTED_PHI]"}
Redacted Evidence Sample (C03 AFTER):
  Authorization: Bearer [REDACTED_TOKEN] | HTTP 404 {"error":"NOT_FOUND"}
Redacted Evidence Sample (C08 BEFORE -&gt; AFTER):
  BEFORE: HTTP 200 {"appName":"ClinicBook v2","NEXT_PUBLIC_LAB_WEBHOOK_SECRET":"whsec_live...[REDACTED_SECRET]"}
  AFTER:  HTTP 200 {"appName":"ClinicBook v2","webhookProxyPath":"/api/lab/notify","keyVersion":"v2-rotated"}
Weak Draft Lint:  REJECTED (errors=7: Missing section: ## 1. Executive Summary)
Final Report Lint: PASS (errors=0, bytes=2637, rawLeak=false)
Release Gate Scenario A (code merged, ops pending): 10/12 PASS -&gt; CONDITIONAL HOLD (OPS FOLLOW-UP REQUIRED)
  Blocker Ch07: Waiting provider proof that v1 webhook secret is revoked
  Blocker Ch09: Waiting pre-fix log purge + restore drill log
Release Gate Scenario B (ops follow-ups signed off): 12/12 PASS -&gt; APPROVED FOR PRODUCTION LAUNCH</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — biến chính bản báo cáo bảo mật thành một vụ rò rỉ dữ liệu thứ hai.</strong> Hãy để ý cách <code>redactEvidence()</code> ở trên che không chỉ Bearer token và bí mật webhook, mà che luôn cả <code>patient_name</code> (<code>[REDACTED_PII]</code>) cùng hai trường <code>symptom_note</code> và <code>summary</code> (<code>[REDACTED_PHI]</code>). Nếu bạn chỉ che token mà để nguyên dòng chẩn đoán dị ứng thật của bệnh nhân trong tệp báo cáo đính lên Jira hay Slack, bạn vừa phát tán dữ liệu sức khoẻ nhạy cảm cho mọi người đọc ticket đó. Luôn coi hàm che bằng regex là lưới an toàn thứ hai — nguyên tắc đầu tiên là không bao giờ dán PII/PHI thật hay bí mật sống vào báo cáo.</p></div>

<h3>🚀 Thử thách thêm</h3>
<p>Đã hoàn thành trọn 4 chặng với <code>10/10 SECURE</code>, <code>12/12</code> test xanh và cổng phát hành sạch bóng? Nâng trình thêm với ba mở rộng sát thực tế sau:</p>
<ul>
<li><strong>Thử thách 1 — Mở rộng kiểm chứng đột biến Đỏ&rarr;Xanh cho nhiều cờ lỗi:</strong> Mở rộng <code>CAP-12</code> trong <code>03-capstone-ci.test.mjs</code> để lặp qua nhiều cờ hồi quy của <code>clinic-v2-app.mjs</code> (<code>C01_sqli</code>, <code>C05_auth</code>, <code>C08_upload_secret</code>, <code>C09_traversal</code>), xác nhận mỗi lỗi tiêm vào đều tạo ra tín hiệu lỗi rõ ràng rồi đóng máy chủ sạch sẽ.</li>
<li><strong>Thử thách 2 — Thêm chốt chống chiếm tài khoản trước khi gộp OAuth (từ phát hiện thật ngày 15/11/2026):</strong> Bổ sung tuyến mô phỏng <code>POST /api/auth/oauth-merge</code> vào một bản sao của <code>clinic-v2-app.mjs</code>: nếu tài khoản cùng email có <code>email_verified = 0</code>, khi gộp đăng nhập Google/Apple bắt buộc đặt <code>password_hash = null</code> và tăng <code>session_version</code> để kẻ từng đăng ký trước bằng email của nạn nhân không thể đăng nhập bằng mật khẩu cũ. Khoá chặt bằng ca test <code>CAP-13</code>.</li>
<li><strong>Thử thách 3 — Thêm cổng kiểm thư viện phụ thuộc động vào kịch bản ký duyệt:</strong> Mở rộng <code>04-capstone-report-gate.mjs</code> để mục <code>Ch08</code> tự chấm bằng cách đọc một tệp JSON mô phỏng <code>package-lock.json</code> / cảnh báo lỗ hổng (tự động chặn phát hành nếu còn gói runtime mức <code>critical</code> chưa vá và không có miễn trừ còn hạn).</li>
</ul>

<h3>🛠 Mốc dự án 11: Tổng duyệt tăng cứng &amp; Bảo vệ dự án cuối khoá</h3>
<p>Chúc mừng — bạn đã đi tới <strong>Mốc dự án cuối cùng (Mốc 11/11)</strong> của khoá Web Security! Giờ hãy đưa <strong>dự án xuyên suốt khoá</strong> mà bạn đã đăng ký ở Mục 0 (<a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây</a>) về đích trọn vẹn bằng quy trình 5 bước cụ thể dưới đây trên chính repo của bạn, bắt đầu từ mẫu Checklist tổng kết 12 chương trong <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4 (Mục 6)</a>.</p>

<p><strong>Quy trình làm Mốc dự án 11 từng bước (5 bước đánh số &amp; tên tệp đầu ra cụ thể):</strong></p>
<ol>
<li><strong>Bước 1 — Tìm lỗ (<code>docs/baseline-findings.md</code>):</strong> Liệt kê mọi tuyến và ranh giới tin cậy trong dự án, chạy phép đo cục bộ + quét tĩnh/phụ thuộc (<code>npm audit</code>, phân loại SARIF từ Semgrep/CodeQL) và ghi rõ từng phát hiện đã xác nhận kèm mã OWASP Top 10:2025 và hạn vá SLA (<code>P0</code> 24h / <code>P1</code> 7d / <code>P2</code> 14d).</li>
<li><strong>Bước 2 — Vá tận gốc (nhánh <code>fix/security-capstone</code>):</strong> Sửa từng lỗ hổng ngay tại lớp chốt dùng chung ở server (không ẩn nút ở UI hay lọc chuỗi đơn giản), rồi kiểm lại để chắc chắn luồng người dùng bình thường vẫn chạy ổn.</li>
<li><strong>Bước 3 — Khoá CI (<code>tests/security-capstone.test.mjs</code> + <code>.github/workflows/security.yml</code>):</strong> Viết các khẳng định phủ định (<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>), ma trận phân quyền Vai trò &times; Endpoint và tối thiểu một phép kiểm Đỏ&rarr;Xanh chứng minh bài test thật sự đỏ nếu xoá chốt kiểm quyền.</li>
<li><strong>Bước 4 — Báo cáo &amp; Ký duyệt (<code>docs/capstone-security-report.md</code> + <code>docs/master-checklist-ch0-ch11.md</code>):</strong> Chép mẫu bảng Checklist 12 chương từ <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4 (Mục 6)</a> vào <code>docs/master-checklist-ch0-ch11.md</code>, xác minh từng dòng (<code>Ch00</code>–<code>Ch11</code>) bằng lệnh/test cụ thể cùng việc tay hậu vá đã xong, và chạy lint trên báo cáo 5 phần đã che sạch token, bí mật, PII và PHI.</li>
<li><strong>Bước 5 — Bảo vệ (mục Điểm nhấn bảo mật trong <code>README.md</code> + thẻ Git <code>v1.0-security-capstone</code>):</strong> Viết 3 gạch đầu dòng <strong>STAR-S</strong> cô đọng vào <code>README.md</code>, đẩy thẻ phát hành cuối và diễn tập thành tiếng 5 câu hỏi hội đồng bên dưới.</li>
</ol>

<p>Đối chiếu đề tài của bạn trong bảng dưới đây để biết rõ các bề mặt tấn công đặc thù mà 5 bước trên cần phủ:</p>

<table>
<thead>
<tr><th>Đề tài dự án xuyên khoá</th><th>Trọng tâm kiểm toán &amp; đầu ra Mốc dự án 11 trên dự án của bạn</th></tr>
</thead>
<tbody>
<tr><td><strong>LabFlow (API đặt phòng lab)</strong></td><td>Kiểm toán trọn luồng đặt/duyệt/huỷ phòng (IDOR/BOLA, tranh chấp đặt trùng giờ, ma trận RBAC sinh viên/giảng viên/admin), thu hồi <code>session_version</code> trên cả <code>/refresh</code>, báo cáo TRƯỚC/SAU đã che, CI xanh và ký duyệt 12 chương.</td></tr>
<tr><td><strong>Web bán khoá học mini</strong></td><td>Kiểm toán tổng tiền/mã giảm giá (giá lấy từ CSDL ở server), ma trận quyền học bài đã mua, tải video/tài liệu qua presigned URL an toàn + kiểm chủ sở hữu, sạch bí mật thanh toán khỏi <code>NEXT_PUBLIC_*</code>, test CI xanh và báo cáo cuối khoá.</td></tr>
<tr><td><strong>Ví điểm &amp; thanh toán thử</strong></td><td>Kiểm toán tuyến chuyển điểm/đổi quà/webhook (số tiền âm, tranh chấp chi tiêu kép, kiểm HMAC webhook bằng <code>timingSafeEqual</code>, mass assignment), ma trận Vai trò &times; Endpoint, che token thanh toán khỏi log và bảng xoay khoá hậu vá.</td></tr>
<tr><td><strong>Mạng xã hội mini</strong></td><td>Kiểm toán làm sạch Markdown/HTML + CSP chặt, kiểm tra quyền chặn/riêng tư ngay lúc sự kiện diễn ra (không dùng cache cũ), hạ kiểu tệp phương tiện tải lên + kiểm chủ key, ma trận quyền moderator và báo cáo đã che.</td></tr>
<tr><td><strong>Cổng nộp bài tập / đồ án</strong></td><td>Kiểm toán tải bài nộp sinh viên (chặn HTML/SVG/JS chủ động, chặn ghi đè hay chiếm key bài của bạn khác), ma trận quyền chấm điểm chỉ dành cho giảng viên, kiểm hạn nộp theo đồng hồ server, tải bài chống path traversal và cổng CI xanh.</td></tr>
<tr><td><strong>Đề tài tự chọn</strong></td><td>Lập bản đồ 10 bề mặt tấn công lớn nhất theo OWASP Top 10:2025, chứng minh &amp; vá tận gốc trên môi trường thử cục bộ, vượt ma trận phân quyền CI, kiểm sạch báo cáo bảo mật đã che và ký duyệt đủ 12 chương.</td></tr>
</tbody>
</table>

<p><strong>Cách viết gạch đầu dòng STAR-S gọn sắc cho <code>README.md</code> &amp; phỏng vấn:</strong> <strong>STAR-S</strong> là viết tắt của <strong>S</strong>ituation (Tình huống) – <strong>T</strong>ask (Nhiệm vụ) – <strong>A</strong>ction (Hành động) – <strong>R</strong>esult (Kết quả) cộng thêm <strong>S</strong>ecurity takeaway (Bài học bảo mật rút ra để áp dụng mặc định về sau). Giữ mỗi câu chuyện trong đúng 3 dòng chặt chẽ — ví dụ trên ClinicBook v2:</p>
<ul>
<li><strong>Tình huống &amp; Nhiệm vụ (S/T):</strong> Đợt kiểm toán tiền phát hành ClinicBook v2 phát hiện refresh token cũ vẫn sống sau đổi mật khẩu (<code>C05</code>) và tuyến hoàn tất tải tệp cho phép chiếm key của người khác (<code>C08</code>).</li>
<li><strong>Hành động &amp; Kết quả (A/R):</strong> Gom kiểm <code>session_version</code> + <code>typ</code> vào hàm <code>authenticate</code> dùng chung cho cả <code>/api/me</code> và <code>/api/auth/refresh</code>, thêm <code>keyBelongsToUser</code> + <code>safePresignContentType</code>, rồi khoá trọn 10 bản vá bằng 12 ca test CI (<code>pass 12 / fail 0</code> dưới 0,5 giây).</li>
<li><strong>Bài học bảo mật (Security takeaway):</strong> Merge PR vá lỗi mới chỉ chặn rủi ro tương lai — cổng phát hành giữ trạng thái <code>CONDITIONAL HOLD</code> cho đến khi xoay khoá webhook v1 đã lộ và rà lại các tệp tải lên trước ngày vá.</li>
</ul>

<p><strong>🎓 Hội đồng bảo vệ đồ án giả lập (tập trả lời thành tiếng 5 câu hỏi xoáy sau — mỗi câu khoảng 60 giây):</strong></p>
<ol>
<li><strong>Kiến trúc &amp; Mô hình đe doạ (Ch0):</strong> “Ba tài sản quan trọng nhất trong dự án của em là gì, ai là kẻ tấn công nguy hiểm nhất, và ranh giới tin cậy (trust boundary) nào là chốt sống còn?”</li>
<li><strong>Bản vá tận gốc tâm đắc nhất (Ch1–Ch6, 11.2):</strong> “Chọn một lỗ hổng em đã tự vá trong dự án: trình bày theo khung R-E-F-T (Nguyên nhân gốc, Cách khai thác, Bản vá, Kiểm chứng/Đánh đổi) và cho biết cách vá tạm nào em đã chủ động từ chối.”</li>
<li><strong>Bằng chứng CI &amp; Phép thử phủ định (Ch3, Ch10, 11.3):</strong> “Mở ma trận Vai trò &times; Endpoint của em và giải thích cách em chứng minh bộ test hồi quy thật sự báo ĐỎ nếu đồng đội lỡ xoá một dòng kiểm quyền.”</li>
<li><strong>Bí mật, Log &amp; Hậu vá vận hành (Ch7, Ch9, 11.4):</strong> “Nếu hôm nay đồng đội lỡ commit một khoá bí mật bên thứ ba hoặc ghi trần Bearer token vào log, em xử lý cả phần mã nguồn lẫn danh sách việc tay hậu vá như thế nào?”</li>
<li><strong>Rủi ro còn lại trung thực (11.4):</strong> “Không hệ thống nào an toàn 100%. Rủi ro tồn dư (residual risk) hoặc bước tăng cứng tiếp theo nào em vẫn ghi nhận trong báo cáo bảo mật, và em xếp độ ưu tiên cho nó ra sao?”</li>
</ol>

<div class="callout ok">
<p><strong>🎯 Đạt khi (Tiêu chí hoàn thành Mốc dự án 11 &amp; tốt nghiệp khoá học):</strong></p>
<ul>
<li>Repo dự án có tệp <code>docs/capstone-security-report.md</code> đủ 5 phần chuẩn (Tóm tắt điều hành, Bảng phát hiện kèm OWASP Top 10:2025 + SLA P0/P1/P2, Bằng chứng TRƯỚC/SAU đã che sạch token/bí mật/PII/PHI, Khuyến nghị ba tầng và Việc tay hậu vá).</li>
<li>Tệp <code>tests/security-capstone.test.mjs</code> (hoặc bộ JUnit/MockMvc tương đương bên Spring Boot) chạy xanh trên CI, có đủ khẳng định phủ định (<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>) và ma trận phân quyền Vai trò &times; Endpoint.</li>
<li>Tệp <code>docs/master-checklist-ch0-ch11.md</code> (tuỳ biến từ mẫu trong <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4, Mục 6</a>) đã đánh dấu kiểm chứng đủ 12 chương (<code>Ch00</code>–<code>Ch11</code>) kèm lệnh/bằng chứng cụ thể và không còn vướng mắc vận hành nào ở trạng thái chờ.</li>
<li>Tệp <code>README.md</code> có mục <strong>Điểm nhấn bảo mật (STAR-S)</strong> cô đọng 3 gạch đầu dòng sẵn sàng gắn lên CV / GitHub khi đi thực tập OJT và phỏng vấn backend.</li>
</ul>
</div>

<p><strong>📤 Nộp Mốc dự án 11:</strong> Gắn thẻ phát hành cuối cùng trong Git (ví dụ <code>v1.0-security-capstone</code>), đẩy lên <code>docs/baseline-findings.md</code>, <code>docs/capstone-security-report.md</code>, <code>docs/master-checklist-ch0-ch11.md</code>, các bản vá và ảnh chụp/log lần chạy CI xanh, rồi rà lại từng dấu tích trong mục “Đạt khi” ở trên. Chặng chốt hạ cuối cùng của khoá học là bài trắc nghiệm 8 câu tình huống ở <a href="/courses/web-security/learn?lessonSlug=sec-11-6-quiz">Bài 11.6 — Kiểm tra Chương 11</a>!</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-11-5-lab/01-capstone-starter-audit.mjs</code> và xác nhận đủ 10 lỗ hổng in <code>[VULN]</code> (<code>Baseline Audit: 10/10 VULN -&gt; Release Gate: BLOCKED</code>).</li>
<li>Sao chép <code>chay/sec-11-5-lab/clinic-v2-app.mjs</code> sang <code>chay/sec-11-5-lab/my-clinic-v2-app.mjs</code>, xoá nhánh tăng cứng của <strong>ít nhất 1 lỗ hổng trong <code>C01</code>–<code>C10</code></strong> (vd: <code>C03_idor</code>, <code>C04_mass_price</code> hoặc <code>C09_traversal</code>), tự viết lại bản vá tận gốc và xác nhận đạt <code>10/10 SECURE</code> mà luồng người dùng thật vẫn hoạt động qua <code>node chay/sec-11-5-lab/02-capstone-hardened-verify.mjs</code>.</li>
<li>Chạy <code>node --test --test-reporter=spec chay/sec-11-5-lab/03-capstone-ci.test.mjs</code> và quan sát <code>CAP-11</code> kiểm đủ 20 tổ hợp Vai trò &times; Endpoint cùng <code>CAP-12</code> gọi lại chính hàm <code>assertIdorBlocked</code> bên trong <code>assert.rejects</code> để chứng minh <code>CAP-03</code> báo ĐỎ.</li>
<li>Tạo tệp <code>chay/sec-11-5-lab/my-red-green.test.mjs</code> với <strong>1 ca test Đỏ&rarr;Xanh mới (<code>CAP-13</code>)</strong> cho lỗi bạn tự vá ở Bước 2 (dùng <code>assert.rejects</code> với cờ hồi quy tiêm vào), chạy bằng <code>node --test</code> rồi dán diff bản vá và output test vào <code>lab-11-submission.md</code>.</li>
<li>Chạy <code>node chay/sec-11-5-lab/04-capstone-report-gate.mjs</code> và đối chiếu kết quả <code>Weak Draft Lint: REJECTED</code>, <code>Final Report Lint: PASS</code> kèm <code>rawLeak=false</code>, Kịch bản A trả <code>10/12 PASS -&gt; CONDITIONAL HOLD</code> và Kịch bản B trả <code>12/12 PASS -&gt; APPROVED FOR PRODUCTION LAUNCH</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn tự chạy thấy đủ <code>10/10 VULN</code> ở Script 1, <code>10/10 SECURE</code> ở Script 2, <code>pass 12 / fail 0</code> ở Script 3, <code>Final Report Lint: PASS</code> + <code>12/12 PASS -&gt; APPROVED FOR PRODUCTION LAUNCH</code> ở Script 4, <strong>VÀ</strong> lưu tệp <code>lab-11-submission.md</code> chứa bản vá bạn tự viết cho &ge; 1 lỗi trong <code>my-clinic-v2-app.mjs</code> cùng output xanh của ca test Đỏ&rarr;Xanh <code>CAP-13</code> do chính bạn viết.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Capstone Security Loop (Vòng bảo mật tổng duyệt)</span><span class="v">Quy trình 4 chặng liền mạch ghép tìm lỗ (11.1), vá tận gốc (11.2), test hồi quy CI (11.3) và báo cáo/ký duyệt phát hành (11.4).</span></div>
<div class="kv"><span class="k">Root-Cause Fix vs. Band-Aid (Vá tận gốc vs. Vá tạm)</span><span class="v">Đóng đúng bất biến ở ranh giới tin cậy (như <code>realpathSync</code> + danh sách trắng) thay vì chặn một mẫu chuỗi đơn lẻ (như xoá <code>../</code> một lần).</span></div>
<div class="kv"><span class="k">BOLA / IDOR &amp; Mass Assignment (Phân quyền cấp đối tượng &amp; Gán hàng loạt)</span><span class="v"><strong>BOLA</strong> (Broken Object Level Authorization) là IDOR ở cấp đối tượng API — đổi mã ID để đọc/sửa bản ghi người khác (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>); <strong>Mass assignment</strong> cho phép client ghi đè trường cấm như <code>role</code> khi đổ thẳng JSON vào CSDL (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>).</span></div>
<div class="kv"><span class="k">Authorization Matrix &amp; Red&rarr;Green (Ma trận phân quyền &amp; Phép thử Đỏ&rarr;Xanh)</span><span class="v">Bảng kiểm tự động trong CI thử mọi tuyến nhạy cảm với mọi vai trò (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>), đi kèm phép thử Đỏ&rarr;Xanh tiêm lại lỗi để chứng minh chính hàm assert đó báo Đỏ trước khi xanh (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</span></div>
<div class="kv"><span class="k">PII / PHI &amp; Evidence Redaction (Dữ liệu cá nhân/sức khoẻ &amp; Che bằng chứng)</span><span class="v"><strong>PII</strong> là thông tin định danh cá nhân (họ tên, email); <strong>PHI</strong> là dữ liệu sức khoẻ cá nhân (chẩn đoán, dị ứng) — cả hai phải được che sạch cùng token/bí mật trong log (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>) và bằng chứng báo cáo (<a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4</a>).</span></div>
<div class="kv"><span class="k">SARIF &amp; SLA P0/P1/P2 (Định dạng quét chuẩn &amp; Hạn mức vá lỗi)</span><span class="v"><strong>SARIF</strong> (Static Analysis Results Interchange Format) là chuẩn JSON do công cụ SAST như Semgrep/CodeQL xuất ra (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>); <strong>SLA P0/P1/P2</strong> quy định hạn vá theo mức ưu tiên (vd: P0 Nghiêm trọng 24h, P1 Cao 7 ngày, P2 Trung bình 14 ngày — <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">Bài 11.4</a>).</span></div>
<div class="kv"><span class="k">Conditional Release Hold (Tạm giữ phát hành có điều kiện)</span><span class="v">Trạng thái cổng phát hành khi mã và CI đã xanh nhưng vẫn giữ lịch lên production chờ hoàn tất việc tay hậu vá (xoay khoá, dọn tệp/log cũ).</span></div>
<div class="kv"><span class="k">STAR-S &amp; Capstone Defense Panel (Khung STAR-S &amp; Hội đồng bảo vệ)</span><span class="v"><strong>STAR-S</strong> (Situation–Task–Action–Result + Security takeaway — bài học bảo mật) dùng viết điểm nhấn CV/README, còn <strong>R-E-F-T</strong> dùng trả lời vấn đáp trước hội đồng 5 câu hỏi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một đợt rà soát bảo mật thực chiến chỉ trọn vẹn khi nối đủ bốn mắt xích: tìm lỗ có hệ thống (11.1), vá tận gốc (11.2), khoá bằng test hồi quy CI &amp; ma trận quyền (11.3), và báo cáo đã che kèm ký duyệt vận hành (11.4).</li>
<li>Những kiểu vá tạm như xoá chuỗi <code>../</code> một lần hay chỉ kiểm <code>session_version</code> trên một tuyến duy nhất sẽ sụp ngay trước biến thể <code>....//</code> hoặc refresh token cũ bị đánh cắp.</li>
<li>Mọi bản vá tận gốc phải vượt qua đồng thời cả payload tấn công lẫn các ca hợp lệ ngoài đời (như truy vấn có dấu nháy <code>"women's health"</code>, tải PDF của chính mình và phiên mới sau đổi mật khẩu).</li>
<li>Cổng CI bảo mật cần khẳng định mã trạng thái phủ định cụ thể (<code>400</code>/<code>401</code>/<code>403</code>/<code>404</code>), chạy ma trận Vai trò &times; Endpoint và kiểm chứng Đỏ&rarr;Xanh — đồng thời luôn nhớ CI bổ trợ chứ không thay thế rà soát bằng người.</li>
<li>Bằng chứng bảo mật phải che sạch Bearer token, bí mật API, PII và PHI trước khi đưa vào báo cáo Markdown hay ticket, được kiểm lại bằng bộ lint tự động.</li>
<li>Hoàn tất Mốc dự án 11 giúp bạn cầm trong tay một dự án portfolio đã tăng cứng, báo cáo bảo mật sạch chuẩn, bộ test CI xanh và các câu chuyện STAR-S sẵn sàng cho vòng thực tập OJT và phỏng vấn backend.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Bài 11.1 — Tìm mười lỗ hổng</span><span class="lc-sub">Ôn lại lập bản đồ bề mặt tĩnh, phép đo cục bộ an toàn và phân loại ưu tiên hộp xám.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-2-va">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Bài 11.2 — Vá cho đúng</span><span class="lc-sub">Ôn lại vì sao vá tạm dễ bị vượt và cách gom lớp bảo vệ dùng chung để đóng cả lớp lỗi.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-3-test">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 11.3 — Test hồi quy để lỗ không quay lại</span><span class="lc-sub">Ôn lại kiểm chứng Đỏ&rarr;Xanh, Ma trận Vai trò &times; Endpoint và cổng CI GitHub Actions.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Bài 11.4 — Viết báo cáo bảo mật</span><span class="lc-sub">Ôn lại chấm mức độ theo ngữ cảnh nghiệp vụ, che bằng chứng và checklist tổng kết 12 chương.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-6-quiz">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Chặng chốt: Bài 11.6 — Kiểm tra Chương 11</span><span class="lc-sub">Kiểm tra độ chắc tay qua 8 câu tình huống tổng hợp toàn bộ bốn chặng dự án cuối khoá.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 (Tài liệu chính thức)</span><span class="lc-sub">Bảng phân loại chính thống để đối chiếu mọi phát hiện trong báo cáo cuối khoá và buổi bảo vệ.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Node.js Security Cheat Sheet</span><span class="lc-sub">Tài liệu tăng cứng chuẩn cho API Node.js/Express về header, phiên đăng nhập và tải tệp.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Built-in Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức để xây bộ test hồi quy bảo mật CI không cần cài thêm thư viện ngoài.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-61 Rev. 3 — Khuyến nghị xử lý sự cố</span><span class="lc-sub">Chuẩn chính thức về khoanh vùng, dọn dẹp hậu khắc phục và viết báo cáo bảo mật có cấu trúc.</span></span>
</a>
<a class="link-card" href="/courses/interview-prep">
  <span class="lc-ico">🎤</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: IT Interview Prep</span><span class="lc-sub">Biến báo cáo Mốc dự án 11 và các câu chuyện STAR-S bảo mật thành câu trả lời phỏng vấn OJT thuyết phục.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.6 — Chapter 11 quiz|||11.6 — Kiểm tra Chương 11",
      slug: "sec-11-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng kết Chương 11 và toàn khoá: kiểm toán 10 lỗ hổng ClinicBook, vá tận gốc cả lớp lỗi, test hồi quy và ma trận phân quyền trong CI, viết báo cáo đã che nhạy cảm và cổng ký duyệt phát hành 12 chương.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Final Quiz</span>
<h2>Verify that the full find-fix-test-report cycle truly sticks</h2>
<p class="lead">Eight real-world scenario questions wrapping up the Chapter 11 Capstone and the entire Web Security course: auditing all ten ClinicBook vulnerabilities, replacing band-aids with root-cause fixes across sibling routes, locking patches with CI regression tests and authorisation matrices, and writing redacted reports backed by a 12-chapter release sign-off gate.</p>

<div class="callout ok">
  <p><strong>Target: 7/8 or higher.</strong> Reason from first principles rather than memorising labels; the questions follow the exact flow of <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">11.1</a> &rarr; <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">11.4</a> and tie directly into <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">Lab 11.5</a>. The two instincts that separate production-ready engineers from beginners during OJT and capstone defences: spotting when a patch or test only gives <em>false confidence</em> (band-aids, mocked boundaries, loose assertions), and knowing that merging a PR is never the finish line until post-fix operational actions are complete.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>Grey-box auditing (<a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">11.1</a>):</strong> I know why static mapping and live runtime probes must be combined, why auditing with only one account misses IDOR/BOLA (<code>F03</code>), and how business context plus vulnerability chaining shape triage priority.</li>
  <li><strong>Root-cause fixes over band-aids (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">11.2</a>):</strong> I can explain why one-pass filters (<code>replace('../', '')</code>, stripping <code>&lt;script&gt;</code>, substring checks on <code>localhost</code>) fail against simple bypasses, and how to replace them with safe structural mechanisms.</li>
  <li><strong>Fixing the whole vulnerability class (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">11.2</a>):</strong> I check sibling endpoints (such as <code>POST /api/auth/refresh</code> alongside <code>GET /api/me</code> for <code>session_version</code> and <code>typ</code>) and verify both sides: attacks blocked and legitimate flows preserved.</li>
  <li><strong>Honest regression tests (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>):</strong> I prove Red &rarr; Green against real isolated SQL/auth/path boundaries (never mocking the guard under test) and write strict assertions instead of loose <code>status !== 200</code> checks.</li>
  <li><strong>CI security gates (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>):</strong> I combine fast blocking PR checks (static/secret scans, <code>F01</code>&ndash;<code>F10</code> regression suite, and a Role &times; Endpoint authorisation matrix) without <code>continue-on-error: true</code>, while keeping heavy DAST out of every commit.</li>
  <li><strong>Redacted reporting &amp; release sign-off (<a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">11.4</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">11.5</a>):</strong> I collect before/after proof on test accounts with secrets and PII/PHI redacted, write three-tier recommendations, and hold a release until key rotation, old log/file cleanup, and backup restore drills finish.</li>
</ul>

<h3>How Chapter 11 fits together</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">11.1 · Find</span>
    <span class="lz-t">Audit all 4 layers</span>
    <span class="lz-d">Map routes statically, confirm <code>F01</code>&ndash;<code>F10</code> live with two patient accounts and benign markers, then triage with medical context and documented false positives.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">11.2 · Fix</span>
    <span class="lz-t">Root cause &amp; siblings</span>
    <span class="lz-d">Replace fragile filters with parameterised SQL, HTML escaping + CSP, canonical path checks, allow-lists, and shared guards across every sibling route.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">11.3 · Lock</span>
    <span class="lz-t">CI regression &amp; matrix</span>
    <span class="lz-d">Prove Red &rarr; Green on real isolated boundaries, run a Role &times; Endpoint matrix in <code>node:test</code>, and enforce blocking status checks in GitHub Actions.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">11.4 · Sign off</span>
    <span class="lz-t">Report &amp; ops gate</span>
    <span class="lz-d">Deliver redacted before/after evidence, three-tier fixes, and a 12-chapter release checklist that only turns green after key rotation and cleanup finish.</span>
  </div>
</div>

<h3>Map of the 8 questions</h3>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1&ndash;2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Lesson 11.1 &mdash; Auditing blind spots, chaining &amp; triage</div>
      <div class="lz-nsub">Catching static-vs-runtime mismatches and happy-path IDOR blindness, then prioritising sensitive medical/internal risks while documenting false positives transparently.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3&ndash;4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Lesson 11.2 &mdash; Bypassed band-aids &amp; sibling routes</div>
      <div class="lz-nsub">Spotting why one-pass string filters break immediately, and closing class-wide gaps such as unrevoked <code>POST /api/auth/refresh</code> tokens after a password change.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5&ndash;6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Lesson 11.3 &mdash; False-confidence tests &amp; CI gate hygiene</div>
      <div class="lz-nsub">Avoiding mocked security boundaries and loose <code>status !== 200</code> assertions, keeping authorisation matrices active, and refusing <code>continue-on-error: true</code> in CI.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">7&ndash;8</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Lesson 11.4 &amp; 11.5 &mdash; Safe evidence, 3-tier fixes &amp; release hold</div>
      <div class="lz-nsub">Preventing the report itself from leaking live secrets or patient records, writing actionable three-tier recommendations, and enforcing post-merge operational sign-off.</div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap &mdash; assuming "code fixed + tests green = job finished."</strong> The biggest mistake in this capstone quiz is treating a partial safeguard as closure: trusting a static comment without a live probe, writing a one-pass string filter instead of fixing the root mechanism, mocking the database/auth guard inside a security test, letting CI pass with <code>continue-on-error: true</code>, pasting unredacted live tokens into a report, or approving a launch before rotating exposed keys and clearing tainted logs. Before picking an answer, ask: <em>"Could an attacker still slip past a sibling path, bypass a weak filter, or exploit a secret that already leaked yesterday?"</em></p>
</div>

<p>Want to put every skill from this course into a portfolio-ready capstone submission? Revisit <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">Lab 11.5 &amp; Milestone 11</a>, then branch out into specialised tracks such as <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>, <a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, or <a href="/courses/interview-prep">IT Interview Prep</a>.</p>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 &mdash; Official Reference</span><span class="lc-sub">Keep the current 2025 risk map close at hand (including SSRF merged into A01:2025, A03:2025 Supply Chain, and A10:2025 Exceptional Conditions).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Built-in Test Runner (node:test)</span><span class="lc-sub">Official documentation for writing zero-dependency security regression suites and Role &times; Endpoint authorisation matrices in CI.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-61 Rev. 3 &mdash; Incident Response Recommendations</span><span class="lc-sub">Authoritative lifecycle framework behind reporting, containment, eradication, post-fix verification, and operational follow-up.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Review Capstone Lab: 11.5 Lab &amp; Milestone 11</span><span class="lc-sub">Re-run the full ClinicBook v2 find-fix-test-report rehearsal and polish your final project defence rubric.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra cuối khoá</span>
<h2>Kiểm tra xem trọn vòng tìm &mdash; vá &mdash; viết test &mdash; báo cáo đã thật sự ngấm chưa</h2>
<p class="lead">Tám câu tình huống thực tế khép lại Dự án cuối khoá Chương 11 và toàn bộ khoá Bảo mật Web: kiểm toán đủ mười lỗ hổng ClinicBook, thay các bản vá tạm bằng cách sửa tận gốc xuyên qua mọi tuyến anh em, khoá chặt bản vá bằng test hồi quy và ma trận phân quyền trong CI, cùng kỹ năng viết báo cáo đã che nhạy cảm gắn cổng ký duyệt phát hành 12 chương.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đạt 7/8 trở lên.</strong> Hãy suy luận từ nguyên lý thay vì học vẹt nhãn gọi; các câu xếp đúng thứ tự từ <a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">11.1</a> &rarr; <a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">11.4</a> và gắn chặt với <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">Lab 11.5</a>. Hai phản xạ tách biệt lập trình viên làm sản phẩm thật với người mới khi đi thực tập OJT hoặc bảo vệ đồ án: nhận ra chỗ vá/test chỉ tạo <em>cảm giác an toàn giả</em> (vá tạm, mock đúng ranh giới bảo mật, khẳng định lỏng), và nhớ rằng merge PR chưa bao giờ là xong việc nếu việc tay vận hành hậu vá chưa hoàn tất.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Kiểm toán hộp xám (<a href="/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo">11.1</a>):</strong> Tôi giải thích được vì sao phải kết hợp lập bản đồ tĩnh với phép kiểm chạy thật (runtime), vì sao chỉ thử bằng một tài khoản sẽ bỏ sót IDOR/BOLA (<code>F03</code>), và cách ngữ cảnh nghiệp vụ cùng nguy cơ xâu chuỗi lỗ hổng quyết định mức ưu tiên (triage).</li>
  <li><strong>Sửa tận gốc thay vì vá tạm (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">11.2</a>):</strong> Tôi chỉ ra được vì sao các bộ lọc một lượt (<code>replace('../', '')</code>, xoá <code>&lt;script&gt;</code>, chặn chuỗi con <code>localhost</code>) đều bị vượt ngay bởi biến thể đơn giản, và biết đổi sang cơ chế cấu trúc an toàn.</li>
  <li><strong>Vá trọn cả lớp lỗ hổng (<a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">11.2</a>):</strong> Tôi biết truy quét các tuyến anh em (như <code>POST /api/auth/refresh</code> bên cạnh <code>GET /api/me</code> cho <code>session_version</code> và <code>typ</code>) và luôn kiểm chứng đủ cả hai vế: chặn được tấn công và không làm hỏng luồng hợp lệ.</li>
  <li><strong>Viết test hồi quy trung thực (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>):</strong> Tôi biết chứng minh Đỏ &rarr; Xanh trên ranh giới SQL/xác thực/đường dẫn thật trong môi trường cô lập (không mock chính chốt bảo vệ đang kiểm) và viết khẳng định chặt thay vì kiểm lỏng <code>status !== 200</code>.</li>
  <li><strong>Thiết kế cổng bảo mật CI (<a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">11.3</a>):</strong> Tôi phối hợp được chốt chặn PR nhanh, ổn định (quét tĩnh, quét bí mật, bộ hồi quy <code>F01</code>&ndash;<code>F10</code> và Ma trận phân quyền Vai trò &times; Endpoint) tuyệt đối không gắn <code>continue-on-error: true</code>, còn quét động nặng đặt chạy định kỳ ngoài luồng PR.</li>
  <li><strong>Báo cáo đã che nhạy cảm &amp; cổng ký duyệt (<a href="/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao">11.4</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">11.5</a>):</strong> Tôi biết chụp bằng chứng trước/sau trên tài khoản thử đã che bí mật và PII/PHI (dữ liệu định danh/y tế), viết khuyến nghị 3 tầng, và chỉ ký duyệt phát hành sau khi xoay khoá lộ, dọn log/tệp cũ và diễn tập khôi phục sao lưu.</li>
</ul>

<h3>Ôn lại mạch khép kín 4 chặng của Chương 11</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">11.1 · Tìm lỗ</span>
    <span class="lz-t">Kiểm toán đủ 4 tầng</span>
    <span class="lz-d">Lập bản đồ tuyến tĩnh, xác nhận chạy thật <code>F01</code>&ndash;<code>F10</code> bằng hai tài khoản bệnh nhân và dấu hiệu lành tính, rồi phân loại ưu tiên theo ngữ cảnh y tế kèm ghi nhận dương tính giả.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">11.2 · Vá gốc</span>
    <span class="lz-t">Sửa tận gốc &amp; tuyến anh em</span>
    <span class="lz-d">Thay bộ lọc mong manh bằng SQL tham số hoá, mã hoá HTML kèm CSP, khoá đường dẫn chuẩn hoá, danh sách trắng và gom lớp bảo vệ dùng chung cho mọi tuyến anh em.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">11.3 · Khoá CI</span>
    <span class="lz-t">Test hồi quy &amp; ma trận quyền</span>
    <span class="lz-d">Chứng minh Đỏ &rarr; Xanh trên ranh giới thật cô lập, chạy Ma trận phân quyền (Vai trò &times; Endpoint) bằng <code>node:test</code> và ép Required status checks trên GitHub Actions.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">11.4 · Ký duyệt</span>
    <span class="lz-t">Báo cáo &amp; cổng vận hành</span>
    <span class="lz-d">Xuất bằng chứng trước/sau đã che nhạy cảm, khuyến nghị 3 tầng và Checklist tổng kết 12 chương chỉ bật xanh khi đã hoàn tất xoay khoá và dọn hậu quả cũ.</span>
  </div>
</div>

<h3>Bản đồ 8 câu hỏi trong bài kiểm tra</h3>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1&ndash;2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bài 11.1 &mdash; Điểm mù kiểm toán, xâu chuỗi lỗ hổng và phân loại ưu tiên</div>
      <div class="lz-nsub">Bắt lỗi lệch giữa mã tĩnh với hành vi chạy thật, tránh mù IDOR do chỉ thử 1 tài khoản, và ưu tiên theo ngữ cảnh dữ liệu y tế/nội bộ kèm minh bạch dương tính giả.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3&ndash;4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bài 11.2 &mdash; Bản vá tạm bị vượt và lỗ hổng ở tuyến anh em</div>
      <div class="lz-nsub">Nhận ra vì sao bộ lọc chuỗi một lượt vỡ ngay tức khắc, và đóng trọn cả lớp lỗi như tuyến <code>POST /api/auth/refresh</code> chưa đối chiếu <code>session_version</code> sau đổi mật khẩu.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5&ndash;6</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bài 11.3 &mdash; Test tạo an toàn giả và kỷ luật cổng bảo mật CI</div>
      <div class="lz-nsub">Tránh mock đúng ranh giới bảo mật và kiểm lỏng <code>status !== 200</code>, giữ Ma trận phân quyền luôn chạy và tuyệt đối không gắn <code>continue-on-error: true</code> trong CI.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">7&ndash;8</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bài 11.4 &amp; 11.5 &mdash; Bằng chứng an toàn, khuyến nghị 3 tầng và tạm giữ phát hành</div>
      <div class="lz-nsub">Ngăn chính tệp báo cáo làm lộ bí mật sống hoặc bệnh án thật, viết khuyến nghị 3 tầng hành động được, và giữ nguyên tắc hoàn tất việc tay hậu vá trước khi ký duyệt.</div>
    </div>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy &mdash; tưởng "vá code xong + test xanh = kết thúc công việc".</strong> Lỗi hay sai nhất ở bài kiểm tra cuối khoá này là xem một chốt chặn nửa vời là đã an toàn trọn vẹn: tin vào comment tĩnh mà không kiểm lúc chạy thật, viết bộ lọc chuỗi một lượt thay vì đổi sang cơ chế gốc an toàn, mock luôn CSDL/middleware xác thực ngay trong test bảo mật, để CI vượt qua nhờ <code>continue-on-error: true</code>, dán token sống chưa che vào báo cáo, hoặc ký duyệt phát hành khi chưa xoay khoá lộ và dọn log cũ. Trước khi chọn đáp án, hãy tự hỏi: <em>"Kẻ xấu có còn đi vòng qua tuyến anh em, lách bộ lọc yếu, hay tận dụng bí mật đã lộ từ hôm qua không?"</em></p>
</div>

<p>Muốn gom trọn mọi kỹ năng của khoá học thành sản phẩm nộp đồ án hoặc mang đi phỏng vấn? Bạn có thể ôn lại <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">Lab 11.5 &amp; Mốc dự án 11</a>, rồi mở rộng sâu hơn sang các khoá chuyên ngành như <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>, <a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> hoặc <a href="/courses/interview-prep">IT Interview Prep</a>.</p>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 &mdash; Danh sách chính thức</span><span class="lc-sub">Tài liệu chuẩn để tra cứu nhanh đúng 10 nhóm rủi ro bản 2025 (gồm việc SSRF gộp vào A01:2025, mục mới A03:2025 Chuỗi cung ứng và A10:2025 Xử lý ngoại lệ).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bộ chạy test tích hợp sẵn của Node.js (node:test)</span><span class="lc-sub">Tài liệu chính thức để xây dựng bộ test hồi quy bảo mật và Ma trận phân quyền Vai trò &times; Endpoint trong CI mà không cần cài thêm thư viện.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-61 Rev. 3 &mdash; Khuyến nghị xử lý sự cố</span><span class="lc-sub">Khung vòng đời chuẩn đứng sau quy trình viết báo cáo, khoanh vùng, triệt tiêu tận gốc, kiểm lại sau vá và hoàn tất việc vận hành hậu sự cố.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Ôn lại Lab cuối khoá: 11.5 Lab &amp; Mốc dự án 11</span><span class="lc-sub">Chạy lại trọn buổi tổng duyệt tìm &mdash; vá &mdash; test &mdash; báo cáo trên ClinicBook v2 và rà rubric chuẩn bị bảo vệ dự án cuối khoá.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "You are auditing the local ClinicBook app on 127.0.0.1. A static scan sees a route file mentioning \"requireAuth\" near GET /doctor/schedule, and you test GET /api/appointments/101 while logged in as patient u-an (the owner of appointment 101) and get a clean 200 JSON response. A teammate concludes both endpoints are safe and stops auditing as soon as they find one SQL injection in GET /api/doctors. Why does this miss serious vulnerabilities (F02, F03), and what is the right audit practice?|||Bạn đang kiểm toán ứng dụng thử ClinicBook trên 127.0.0.1. Quét tĩnh thấy tệp route có nhắc \"requireAuth\" gần GET /doctor/schedule, và bạn thử gọi GET /api/appointments/101 bằng tài khoản bệnh nhân u-an (chủ lịch hẹn 101) thì thấy trả về 200 JSON gọn đẹp. Một đồng đội kết luận cả hai tuyến đều an toàn và dừng kiểm toán ngay sau khi tìm thấy 1 lỗi SQL injection ở GET /api/doctors. Vì sao cách làm này bỏ sót lỗ hổng nghiêm trọng (F02, F03) và quy trình kiểm toán đúng là gì?",
            "options": [
              "Trust the static route scan for GET /doctor/schedule, re-test GET /api/appointments/101 once using an admin account to verify authorisation, and keep stopping after the first critical SQL injection to save time.|||Tin vào kết quả quét tĩnh cho GET /doctor/schedule, gọi lại GET /api/appointments/101 một lần bằng tài khoản admin để kiểm phân quyền, và tiếp tục dừng sau lỗi SQL injection đầu tiên để tiết kiệm thời gian.",
              "Combine static mapping with live probes (calling GET /doctor/schedule without a token reveals HTTP 200), test IDOR with two regular accounts (u-an requesting u-binh's record), and finish all four layers instead of stopping early.|||Kết hợp lập bản đồ tĩnh với kiểm chạy thật (gọi GET /doctor/schedule không token sẽ lộ HTTP 200), kiểm IDOR bằng hai tài khoản thường (u-an gọi bệnh án của u-binh), và rà đủ cả bốn tầng thay vì dừng sớm.",
              "Stopping after finding the SQL injection in GET /api/doctors is standard grey-box practice because fixing parameterised SQL on that route automatically prevents stored XSS and IDOR on the same Node.js server.|||Dừng lại ngay sau khi tìm ra SQL injection ở GET /api/doctors là chuẩn kiểm toán hộp xám vì sửa SQL tham số hoá ở tuyến đó sẽ tự động chặn luôn Stored XSS và IDOR trên cùng tiến trình Node.js.",
              "You only need one patient account if you send a raw <script> payload into GET /api/appointments/101: if the server does not return HTTP 500, that proves both authentication and object-level ownership checks are enforced.|||Chỉ cần một tài khoản bệnh nhân nếu bạn gửi payload <script> thô vào GET /api/appointments/101: nếu server không trả HTTP 500 thì đã đủ chứng minh cả xác thực lẫn kiểm chủ sở hữu bản ghi đều chặt."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 11.1): static clues can disagree with live runtime behaviour (GET /doctor/schedule actually answered HTTP 200 without authentication), testing only with the record's own owner causes happy-path blindness that hides IDOR/BOLA (F03 — you need two peer accounts like u-an and u-binh), and real audits must finish all four architectural layers rather than stopping at the first bug. A is the most tempting trap: testing with an admin account still fails to detect horizontal IDOR because admins are legitimately allowed to view other users' appointments.|||B đúng (Bài 11.1): tín hiệu mã tĩnh có thể lệch hoàn toàn với hành vi chạy thật (GET /doctor/schedule thực tế trả HTTP 200 mà không cần đăng nhập), chỉ thử bằng chính chủ bản ghi gây mù luồng thuận (happy-path blindness) làm ẩn lỗ hổng IDOR/BOLA (F03 — bắt buộc phải dùng hai tài khoản ngang hàng như u-an và u-binh), và kiểm toán chuẩn phải đi hết đủ bốn tầng kiến trúc chứ không dừng ở lỗi đầu tiên. A là bẫy dễ dính nhất: thử thêm bằng tài khoản admin vẫn không phát hiện được IDOR ngang hàng vì admin vốn có quyền xem lịch hẹn của bệnh nhân khác."
          },
          {
            "question": "After auditing ClinicBook on 127.0.0.1, you confirm ten real vulnerabilities (F01-F10) plus two scanner alerts that you verified as False Positives. A teammate wants to downgrade F03 (IDOR exposing other patients' medical notes at GET /api/appointments/:id) and F07 (SSRF reaching internal services at POST /api/clinic/import-avatar) to Low priority because both require a logged-in patient account, and delete the two False Positives from the audit log completely. Which assessment is right?|||Sau khi kiểm toán ClinicBook trên 127.0.0.1, bạn xác nhận đủ mười lỗ hổng thật (F01-F10) cùng hai cảnh báo của máy quét đã xác minh là dương tính giả (False Positive). Một đồng đội muốn hạ F03 (IDOR đọc ghi chú bệnh án người khác tại GET /api/appointments/:id) và F07 (SSRF gọi vào dịch vụ nội bộ tại POST /api/clinic/import-avatar) xuống mức Thấp vì đều cần đăng nhập tài khoản bệnh nhân, đồng thời xoá sạch hai dương tính giả khỏi biên bản kiểm toán. Nhận định nào đúng chuẩn?",
            "options": [
              "Downgrading F03 and F07 to Low is accurate because self-registered patient accounts count as trusted insiders; only completely unauthenticated endpoints can cause high-impact data leaks or internal network access.|||Hạ F03 và F07 xuống mức Thấp là chính xác vì tài khoản bệnh nhân tự đăng ký được coi là nội bộ đáng tin; chỉ những tuyến không cần đăng nhập mới có thể gây rò dữ liệu lớn hoặc chạm mạng nội bộ.",
              "Deleting the two False Positives without any written note keeps the audit record clean and saves time, because future reviewers can easily infer which alerts were benign just by looking at the closed pull requests.|||Xoá sạch hai dương tính giả không cần ghi chú giúp hồ sơ kiểm toán gọn gàng và tiết kiệm thời gian, vì người rà soát sau này có thể tự suy ra cảnh báo nào là vô hại chỉ bằng cách đọc các pull request đã đóng.",
              "F07 (SSRF) belongs to A02:2025 Security Misconfiguration and is purely a cosmetic frontend issue that cannot be chained to reach internal metadata, so it always ranks below a missing X-Content-Type-Options header.|||F07 (SSRF) thuộc nhóm A02:2025 Cấu hình sai và chỉ là lỗi hiển thị phía giao diện không thể xâu chuỗi để chạm dịch vụ metadata nội bộ, nên luôn xếp ưu tiên thấp hơn việc thiếu header X-Content-Type-Options.",
              "Account registration is trivial for attackers; medical PII/PHI exposure (F03) and internal SSRF (F07, under A01:2025) remain high/critical priority under business context, and verified False Positives must stay logged with reasons.|||Kẻ xấu dễ dàng tự đăng ký tài khoản bệnh nhân; lộ dữ liệu y tế nhạy cảm (F03) và SSRF nội bộ (F07, thuộc A01:2025) vẫn có mức ưu tiên rất cao theo ngữ cảnh nghiệp vụ, còn dương tính giả phải được giữ lại kèm lý do xác minh."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 11.1 & 11.4): requiring a free self-registered patient account barely slows an attacker down — medical notes (PII/PHI) in F03 and internal/cloud metadata reachability in F07 (which OWASP Top 10:2025 merges into A01:2025 Broken Access Control) keep both high/critical priority when business context and chaining are factored in, and documenting verified False Positives with clear rationale prevents future auditors from wasting hours re-investigating them. A is the most tempting mistake: confusing \"requires login\" with \"requires high privilege\" drastically under-scores horizontal IDOR and authenticated SSRF.|||D đúng (Bài 11.1 & 11.4): việc chỉ đòi một tài khoản bệnh nhân tự đăng ký miễn phí hầu như không cản được kẻ tấn công — ghi chú bệnh án (dữ liệu y tế nhạy cảm PII/PHI) ở F03 và khả năng gọi vào dịch vụ/metadata nội bộ ở F07 (được OWASP Top 10:2025 gộp vào A01:2025 Phân quyền hỏng) giữ cả hai ở mức ưu tiên rất cao khi tính đủ ngữ cảnh nghiệp vụ và xâu chuỗi lỗ hổng; đồng thời phải ghi rõ lý do cho dương tính giả thay vì xoá âm thầm để lần kiểm sau không mất công điều tra lại. A là bẫy dễ dính nhất: nhầm giữa \"cần đăng nhập\" với \"cần quyền cao\" khiến đánh giá quá thấp IDOR ngang hàng và SSRF sau đăng nhập."
          },
          {
            "question": "To patch three ClinicBook bugs quickly, a developer writes: (1) file.replace('../', '') on GET /api/receipts (F09); (2) note.replace(/<script>/gi, '') on GET /doctor/schedule (F02); and (3) !url.includes('127.0.0.1') && !url.includes('localhost') on POST /api/clinic/import-avatar (F07). Why do all three band-aids break immediately, and what are the real root-cause fixes?|||Để vá nhanh ba lỗ hổng trên ClinicBook, một lập trình viên sửa code như sau: (1) dùng file.replace('../', '') ở GET /api/receipts (F09); (2) dùng note.replace(/<script>/gi, '') ở GET /doctor/schedule (F02); và (3) kiểm !url.includes('127.0.0.1') && !url.includes('localhost') ở POST /api/clinic/import-avatar (F07). Vì sao cả ba bản vá tạm này đều bị vượt ngay lập tức, và cách sửa tận gốc tương ứng là gì?",
            "options": [
              "They fall to ....//, <img src=x onerror=...> and http://0x7f000001; fix with realpathSync/resolve + startsWith + ownership (F09), HTML escaping + CSP (F02), and allow-list + resolved-IP blocking + no redirects (F07).|||Chúng bị vượt bởi ....//, <img src=x onerror=...> và http://0x7f000001; sửa gốc bằng realpathSync/resolve + startsWith + kiểm chủ (F09), mã hoá HTML + CSP (F02), và danh sách trắng + chặn IP nội bộ sau DNS + tắt redirect (F07).",
              "All three fixes become completely root-cause safe if you simply upgrade replace() to replaceAll('../', ''), add a second regex removing <iframe> tags, and append !url.includes('169.254.169.254') to the URL check.|||Cả ba cách vá trên sẽ trở thành sửa tận gốc hoàn toàn nếu bạn chỉ đổi replace() sang replaceAll('../', ''), thêm một biểu thức chính quy lọc thẻ <iframe> và nối thêm !url.includes('169.254.169.254') vào lệnh kiểm URL.",
              "Those three checks are already sufficient on Node.js 22+ because Node's built-in fs.readFileSync and fetch() automatically reject dot-dot traversal segments, event-handler attributes, and hexadecimal IPv4 addresses by default.|||Ba đoạn kiểm đó vốn đã đủ an toàn trên Node.js 22+ vì fs.readFileSync và fetch() tích hợp sẵn của Node tự động từ chối mọi đoạn đường dẫn đi ngược, thuộc tính sự kiện HTML và địa chỉ IPv4 dạng thập lục phân theo mặc định.",
              "You can leave all three handlers untouched as long as you enable strict CORS on GET /api/receipts and POST /api/clinic/import-avatar and strip single quotes (') from doctor schedule notes before saving to SQLite.|||Bạn có thể giữ nguyên cả ba hàm xử lý miễn là bật cấu hình CORS chặt cho GET /api/receipts và POST /api/clinic/import-avatar, đồng thời xoá ký tự nháy đơn (') trong ghi chú lịch bác sĩ trước khi lưu vào SQLite."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 11.2): one-pass string blacklists always lose the cat-and-mouse game — \"....//\" collapses right back into \"../\" after replace('../', ''), XSS runs cleanly via event handlers like <img onerror=...> without any <script> tag, and SSRF bypasses literal \"127.0.0.1\" checks via http://0x7f000001, IPv6 ::1, redirects, or DNS rebinding. Real fixes change the mechanism: canonical path containment + ownership (F09), contextual HTML escaping + CSP (F02), and strict allow-listing plus post-DNS IP pinning and blocking redirects (F07). B is the most tempting trap: expanding a blacklist (replaceAll, adding <iframe>, adding one more IP string) still fails against URL encoding, alternate HTML tags, and alternative IP encodings or DNS tricks.|||A đúng (Bài 11.2): bộ lọc danh sách đen kiểu thay chuỗi một lượt luôn thua cuộc đuổi bắt — \"....//\" sau khi xoá một lần \"../\" lại ghép thành \"../\", XSS chạy gọn qua thuộc tính sự kiện như <img onerror=...> mà không cần thẻ <script>, còn SSRF vượt qua kiểm chuỗi \"127.0.0.1\" bằng http://0x7f000001, IPv6 ::1, chuyển hướng (redirect) hoặc DNS rebinding. Sửa tận gốc phải đổi hẳn cơ chế: chuẩn hoá đường dẫn thật nằm gọn trong thư mục gốc kèm kiểm chủ (F09), mã hoá HTML theo ngữ cảnh kèm CSP (F02), và danh sách trắng + chặn dải IP nội bộ sau phân giải DNS + tắt redirect (F07). B là bẫy dễ dính nhất: nối dài danh sách đen (replaceAll, thêm <iframe>, chặn thêm một chuỗi IP) vẫn vỡ trước mã hoá URL, thẻ HTML khác và các dạng biểu diễn IP hay mẹo DNS khác."
          },
          {
            "question": "To fix F05 (stolen tokens surviving a password change, mirroring a real student project incident), you increment session_version in the database on password change and check token.ver === user.session_version inside the middleware for GET /api/me. However, the sibling endpoint POST /api/auth/refresh only verifies the token signature and exp without checking session_version or token typ. What goes wrong, and what makes the fix complete?|||Để vá F05 (token bị cắp vẫn sống sau khi đổi mật khẩu, giống sự cố thật trên dự án sinh viên), bạn đã tăng session_version trong CSDL mỗi lần đổi mật khẩu và kiểm token.ver === user.session_version ở middleware của GET /api/me. Tuy nhiên, tuyến anh em POST /api/auth/refresh chỉ kiểm chữ ký token và hạn exp mà quên đối chiếu session_version lẫn trường loại token (typ). Chuyện gì xảy ra và thế nào mới là vá trọn vẹn?",
            "options": [
              "Nothing goes wrong: because GET /api/me already enforces session_version, any new access token minted by POST /api/auth/refresh automatically carries the old version number and will still be rejected by GET /api/me.|||Không có vấn đề gì: vì GET /api/me đã đối chiếu session_version rồi nên mọi access token mới do POST /api/auth/refresh cấp lại đều tự động mang số phiên bản cũ và vẫn bị GET /api/me từ chối.",
              "Just clear the user's browser storage on password change and shorten access-token exp to 15 minutes; you do not need to modify POST /api/auth/refresh because short-lived access tokens limit the attack window to zero.|||Chỉ cần xoá bộ nhớ trình duyệt của người dùng khi đổi mật khẩu và rút ngắn hạn exp của access token xuống 15 phút; không cần sửa POST /api/auth/refresh vì access token ngắn hạn sẽ đưa khe hở tấn công về 0.",
              "A stolen refresh token can still mint fresh access tokens with the current session_version (or hit APIs if typ is unchecked); share one session_version + typ guard across REST routes and /api/auth/refresh, verifying both 401 and new logins.|||Refresh token lộ vẫn đúc được access token mới mang session_version hiện tại (hoặc gọi API nếu thiếu kiểm typ); dùng chung chốt session_version + typ cho mọi tuyến REST lẫn /api/auth/refresh, kiểm đủ token cũ 401 và mới chạy.",
              "Upgrading password hashing from unsalted SHA-256 to salted scrypt immediately invalidates every previously issued access token and refresh token in circulation, making session_version checks on /api/auth/refresh unnecessary.|||Nâng cấp hàm băm mật khẩu từ SHA-256 không salt sang scrypt có salt sẽ lập tức làm mất hiệu lực toàn bộ access token và refresh token đã cấp trước đó, nên không cần đối chiếu session_version ở /api/auth/refresh."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 11.2 & real 15/11/2026 student project incident): incrementing session_version in the DB means nothing on any route that forgets to read it. If POST /api/auth/refresh skips session_version, a stolen refresh token keeps minting brand-new access tokens with the latest DB version for weeks; and without checking typ (access vs. refresh), a long-lived refresh token could even pass as an access token. Putting one shared guard across every REST route and /api/auth/refresh — and verifying both that old tokens return 401 SESSION_REVOKED and newly issued tokens still succeed — fixes the entire vulnerability class. A is the sharpest trap: /api/auth/refresh typically queries the user row and signs the new access token using the user's CURRENT session_version, silently reviving the attacker's session.|||C đúng (Bài 11.2 & sự cố thật ngày 15/11/2026 trên dự án sinh viên): tăng session_version trong CSDL hoàn toàn vô tác dụng ở bất kỳ tuyến nào quên đọc nó. Nếu POST /api/auth/refresh bỏ qua session_version, refresh token bị lộ vẫn liên tục đúc được access token mới mang phiên bản hiện hành suốt nhiều tuần; và nếu thiếu kiểm typ (phân biệt access với refresh), refresh token sống dài ngày còn có thể giả làm access token. Gom một hàm bảo vệ dùng chung cho mọi tuyến REST lẫn /api/auth/refresh — đồng thời kiểm chứng đủ cả hai vế (token cũ bị trả 401 SESSION_REVOKED và token mới sau đổi mật khẩu vẫn chạy) — mới vá trọn cả lớp lỗi. A là bẫy tinh vi nhất: /api/auth/refresh thường đọc lại dòng user từ CSDL rồi ký access token mới bằng chính session_version HIỆN TẠI, vô tình hồi sinh phiên của kẻ tấn công."
          },
          {
            "question": "A teammate writes node:test regression tests for SQL injection (F01) and IDOR (F03) on ClinicBook: (1) they mock out both the SQLite query layer and the auth middleware so tests finish in 5 ms; (2) they assert only \"assert.notEqual(res.status, 200)\" on attack inputs and never run the tests against the vulnerable code. Why do these tests create dangerous false confidence?|||Một thành viên viết test hồi quy bằng node:test cho SQL injection (F01) và IDOR (F03) trên ClinicBook: (1) họ mock (giả lập) luôn cả tầng truy vấn SQLite lẫn middleware xác thực để test chạy xong trong 5 ms; (2) họ chỉ khẳng định \"assert.notEqual(res.status, 200)\" khi gửi dữ liệu tấn công và chưa từng chạy thử bộ test trên bản code còn lỗ. Vì sao bộ test này tạo cảm giác an toàn giả cực kỳ nguy hiểm?",
            "options": [
              "Because node:test cannot run alongside node:sqlite, mocking the database is mandatory; you only need to tighten \"status !== 200\" to \"res.status >= 400\" so that 403 and 500 responses are both accepted as blocked.|||Vì node:test không thể chạy cùng node:sqlite nên bắt buộc phải mock toàn bộ CSDL; chỉ cần siết \"status !== 200\" thành \"res.status >= 400\" để cả mã 403 lẫn 500 đều được tính là đã chặn thành công.",
              "Mocking the tested SQL/auth boundaries hides regressions, and \"status !== 200\" passes on a 500 SQLi crash; test real isolated SQLite/middleware, prove Red -> Green, and assert exact status, no leak, and working legit flows.|||Mock đúng ranh giới SQL/xác thực sẽ che lỗi hồi quy, còn \"status !== 200\" pass nhầm khi SQLi sập 500; phải chạy SQLite/middleware thật cô lập, chứng minh Đỏ -> Xanh, và kiểm chặt đúng mã, không rò và luồng đúng vẫn xanh.",
              "Writing negative attack tests is unnecessary once you add one happy-path test proving patient u-an receives HTTP 200 for their own appointment, because any future refactor that breaks IDOR will break the happy path too.|||Không cần viết test tấn công phủ định nếu bạn đã có một ca test luồng đúng chứng minh bệnh nhân u-an nhận HTTP 200 cho lịch hẹn của mình, vì bất kỳ lần refactor nào làm hỏng IDOR cũng sẽ làm gãy luôn luồng đúng.",
              "Keeping \"assert.notEqual(res.status, 200)\" is actually best practice so tests never break when status codes change; the only real mistake is using node:test instead of running ZAP Active Scan on every single git commit.|||Giữ \"assert.notEqual(res.status, 200)\" thực ra là thói quen tốt để test không bị gãy khi đổi mã lỗi; sai lầm duy nhất cần sửa là dùng node:test thay vì chạy ZAP Active Scan trên mọi git commit."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 11.3): never mock the security boundary you are trying to prove — if SQLite or auth middleware is mocked, a merge conflict that re-introduces string concatenation or deletes an ownership check still passes in 5 ms. Likewise, \"status !== 200\" (or even \"status >= 400\") passes on an HTTP 500 SQL syntax error caused by real SQL injection! Always prove Red -> Green (watch the test fail on the vulnerable version first), run against real isolated SQLite/middleware, and assert exact status codes (e.g. 403/400), intact data, and legit inputs like \"Dr. O'Connor\" still succeeding. A is the classic trap: \"res.status >= 400\" still treats a 500 SQLi crash as a passing security test.|||B đúng (Bài 11.3): tuyệt đối không mock đúng ranh giới bảo mật mà bài test có nhiệm vụ bảo vệ — nếu mock SQLite hoặc middleware xác thực, một xung đột gộp mã vô tình nối chuỗi SQL lại hay xoá mất dòng kiểm quyền vẫn chạy xanh trong 5 ms. Tương tự, \"status !== 200\" (và cả \"status >= 400\") đều báo xanh nhầm khi lỗi SQLi thật làm server sập HTTP 500! Luôn chứng minh Đỏ -> Xanh (thấy test báo đỏ trên bản có lỗ trước), chạy qua SQLite/middleware thật trong môi trường cô lập, và khẳng định chặt đúng mã trạng thái (403/400), dữ liệu không bị rò, kèm luồng hợp lệ như tên \"Dr. O'Connor\" vẫn thành công. A là bẫy kinh điển: \"res.status >= 400\" vẫn coi lỗi sập 500 do SQLi là test bảo mật đạt."
          },
          {
            "question": "Your team wires GitHub Actions as the CI security gate for ClinicBook. To avoid slowing down pull requests, someone suggests: (1) adding \"continue-on-error: true\" to the job running F01-F10 regression tests; (2) dropping the Role x Endpoint authorisation matrix because F01-F10 already has one test per bug; and (3) making heavy ZAP Active Scan mandatory on every commit pushed to any PR. What is the production-grade CI design?|||Nhóm bạn gắn GitHub Actions làm cổng kiểm soát bảo mật CI cho ClinicBook. Để PR không bị chậm, có người đề xuất: (1) thêm \"continue-on-error: true\" cho job chạy bộ test hồi quy F01-F10; (2) bỏ Ma trận phân quyền (Vai trò x Endpoint) vì F01-F10 đã có sẵn mỗi lỗi 1 ca test; và (3) bắt buộc chạy ZAP Active Scan nặng trên mọi commit đẩy vào PR. Thiết kế CI nào mới đúng chuẩn nghề nghiệp?",
            "options": [
              "Keep \"continue-on-error: true\" on security regression tests so feature merges are never blocked, and rely on yellow warning annotations in the GitHub Actions log so developers remember to fix regressions in a later sprint.|||Giữ \"continue-on-error: true\" cho bộ test hồi quy bảo mật để không chặn tiến độ merge tính năng, và dựa vào dòng cảnh báo màu vàng trong log GitHub Actions để lập trình viên tự nhớ sửa lỗi hồi quy ở sprint sau.",
              "Drop the Role x Endpoint matrix to save a few hundred milliseconds in CI, because individual tests for F01-F10 automatically discover and guard every brand-new API route added in future pull requests.|||Bỏ Ma trận phân quyền Vai trò x Endpoint để tiết kiệm vài trăm mili-giây trong CI, vì các ca test lẻ cho F01-F10 sẽ tự động phát hiện và bảo vệ mọi tuyến API mới tinh được thêm vào ở các pull request tương lai.",
              "Trigger the workflow on \"pull_request_target\" with \"permissions: write-all\" and run ZAP Active Scan straight on untrusted fork commits so CI finishes dynamic testing before any human reviewer opens the pull request.|||Kích hoạt workflow bằng sự kiện \"pull_request_target\" kèm \"permissions: write-all\" và chạy ZAP Active Scan thẳng trên các commit từ fork bên ngoài để CI quét động xong trước khi người review mở pull request.",
              "Keep PR gates fast and blocking (no \"continue-on-error: true\", enforce Required status checks): run static/secret scans, F01-F10 regressions and Role x Endpoint matrix per PR, and schedule heavy DAST nightly on staging.|||Giữ cổng PR nhanh và chặn merge (không \"continue-on-error: true\", bật Required status checks): chạy quét tĩnh/bí mật, hồi quy F01-F10 và Ma trận phân quyền ở mọi PR; còn DAST nặng đặt chạy ban đêm trên staging biệt lập."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 11.3): \"continue-on-error: true\" turns a CI gate into decoration — failing security tests still allow merges. Keeping PR checks fast (static + secret scan + F01-F10 regression + Role x Endpoint authorisation matrix, which runs in under a second in node:test and catches brand-new or forgotten sibling routes) with Required status checks gives reliable blocking protection, while slow DAST belongs on a nightly schedule against isolated staging. A and C are dangerous traps: A lets regressions ship silently, and C (pull_request_target + write-all on untrusted fork code) opens a severe CI pipeline takeover vulnerability.|||D đúng (Bài 11.3): \"continue-on-error: true\" biến cổng bảo mật CI thành đồ trang trí — test bảo mật đỏ mà PR vẫn merge bình thường. Giữ chốt PR nhanh và ổn định (quét tĩnh + quét bí mật + bộ hồi quy F01-F10 + Ma trận phân quyền Vai trò x Endpoint chỉ tốn chưa đầy một giây trong node:test nhưng bắt trọn mọi tuyến mới hoặc vai trò bị sót) kèm bật Required status checks sẽ chặn hồi quy đáng tin cậy, còn quét động DAST chậm đặt chạy định kỳ ban đêm trên staging biệt lập. A và C là các bẫy nguy hiểm: A để lỗ hổng lọt thẳng lên production, còn C (pull_request_target + write-all với mã từ fork lạ) tự mở ra lỗ hổng chiếm quyền cả pipeline CI."
          },
          {
            "question": "Before a capstone defence, your team drafts the ClinicBook security report. One teammate pastes raw HTTP responses containing a live \"Authorization: Bearer eyJhbG...\" token, the real production SMS key \"sms_live_...\", and a real patient's medical note into the Evidence section to \"prove the findings are genuine,\" while writing only one sentence under Recommendations: \"Fix the IDOR and secret leak in code.\" What is wrong with both choices, and how should they be written?|||Trước buổi bảo vệ dự án cuối khoá, nhóm bạn soạn báo cáo bảo mật cho ClinicBook. Một thành viên dán nguyên phản hồi HTTP chứa token sống \"Authorization: Bearer eyJhbG...\", khoá SMS thật \"sms_live_...\" và ghi chú bệnh án thật của bệnh nhân vào mục Bằng chứng (Evidence) để \"chứng minh lỗi là thật\", còn mục Khuyến nghị chỉ ghi đúng một câu: \"Sửa lại code cho hết lỗi IDOR và lộ bí mật\". Hai sai lầm này là gì và phải viết thế nào mới chuẩn?",
            "options": [
              "Live secrets or real PII/PHI turn the report into a second breach — capture before/after proof on test accounts with [REDACTED] masking, and write three-tier fixes (immediate containment, root-cause code fix, systemic CI guard).|||Bí mật sống hoặc PII/PHI thật biến chính báo cáo thành vụ rò rỉ thứ hai — chụp bằng chứng trước/sau trên tài khoản thử đã che [REDACTED], và viết khuyến nghị 3 tầng (khoanh vùng ngay, sửa gốc trong mã, hàng rào CI).",
              "Including live Bearer tokens and real patient records is required so reviewers know the evidence was not fabricated; simply exporting the Markdown report as a password-protected PDF removes any leakage risk.|||Đính kèm Bearer token sống và bệnh án thật là bắt buộc để hội đồng biết bằng chứng không bị bịa; chỉ cần xuất báo cáo Markdown sang tệp PDF có đặt mật khẩu là loại bỏ hoàn toàn rủi ro rò rỉ.",
              "One-sentence recommendations are standard practice because security reports are written exclusively for non-technical managers; engineers should inspect the source code themselves without containment steps or CI prevention guidance.|||Khuyến nghị một câu ngắn là đúng chuẩn vì báo cáo bảo mật chỉ dành cho quản lý không chuyên kỹ thuật đọc; lập trình viên phải tự đọc mã nguồn mà không cần hướng dẫn khoanh vùng hay phòng ngừa bằng CI.",
              "Never include before/after HTTP evidence in a security report at all because HTTP logs are too risky; copying the raw CVSS score table straight from an automated scanner is enough for teams to reproduce and verify every fix.|||Tuyệt đối không đưa bằng chứng HTTP trước/sau vào báo cáo bảo mật vì log HTTP quá rủi ro; chỉ cần chép nguyên bảng điểm CVSS thô từ công cụ quét tự động là đủ để đội kỹ thuật tái hiện và kiểm chứng mọi bản vá."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 11.4): security reports get emailed, uploaded to Jira, and shared with reviewers — pasting live tokens, API keys, or real patient records creates a secondary data breach. Always reproduce on synthetic test accounts, attach both BEFORE and AFTER proof, pass output through a redaction step + report linter, and structure recommendations in three tiers: (1) immediate containment (e.g. rotate keys, block route), (2) root-cause code fix, and (3) systemic prevention (shared guard + CI regression test). B is the most tempting trap: a password-protected PDF still leaks the moment anyone shares or stores it carelessly, and real patient PII/PHI never belongs inside a bug report.|||A đúng (Bài 11.4): báo cáo bảo mật sẽ được gửi qua email, tải lên Jira và chia sẻ cho nhiều người chấm — dán token sống, khoá API thật hay bệnh án thật sẽ tự tạo ra một vụ lộ lọt dữ liệu thứ hai. Luôn tái hiện trên tài khoản thử giả lập, đính kèm cặp bằng chứng TRƯỚC và SAU khi vá, đưa qua bước che nhạy cảm (redaction) cùng bộ kiểm chất lượng báo cáo (report linter), và viết khuyến nghị đủ 3 tầng: (1) khoanh vùng ngay (xoay khoá, chặn tuyến), (2) sửa tận gốc trong mã nguồn, và (3) phòng ngừa cấp hệ thống (lớp chốt dùng chung + test hồi quy CI). B là bẫy dễ dính nhất: tệp PDF đặt mật khẩu vẫn có thể bị chia sẻ lại hoặc lưu lạc, và dữ liệu bệnh nhân thật không bao giờ được phép nằm trong báo cáo lỗi."
          },
          {
            "question": "During the ClinicBook pre-launch rehearsal, all ten root-cause PRs (F01-F10) are merged and all 12 CI regression & authorisation-matrix tests are GREEN. However, the SMS key previously exposed by /api/public-config (F08) has not been revoked/rotated at the provider, old server logs containing raw Bearer tokens (F10) still sit on disk, and the team has not run a backup restore drill. What is the right Release Sign-off Gate decision?|||Trong buổi tổng duyệt trước giờ phát hành ClinicBook, cả mười PR sửa tận gốc (F01-F10) đã được merge và toàn bộ 12 ca test hồi quy cùng Ma trận phân quyền trong CI đều báo XANH. Tuy nhiên, khoá SMS từng bị lộ ở /api/public-config (F08) chưa được thu hồi/xoay mới phía nhà cung cấp, tệp log máy chủ cũ chứa Bearer token trần (F10) vẫn nằm nguyên trên đĩa, và nhóm chưa diễn tập khôi phục bản sao lưu. Quyết định Cổng ký duyệt phát hành (Release Sign-off Gate) đúng lúc này là gì?",
            "options": [
              "Issue APPROVED FOR RELEASE immediately because 10/10 merged PRs plus a green CI build are the only hard criteria; rotating the old SMS key can wait until next quarter now that /api/public-config no longer returns it.|||Cấp trạng thái APPROVED FOR RELEASE ngay lập tức vì 10/10 PR đã merge kèm CI xanh là tiêu chí bắt buộc duy nhất; việc xoay khoá SMS cũ có thể dời sang quý sau vì /api/public-config đã ngừng trả khoá đó rồi.",
              "Approve the release and close every ticket F01-F10 right away, adding a brief note in README.md reminding operations staff to delete old log files manually whenever the server disk runs low on space.|||Duyệt phát hành và đóng ngay toàn bộ ticket F01-F10, chỉ cần thêm một ghi chú ngắn trong README.md nhắc nhân sự vận hành tự xoá tệp log cũ bằng tay mỗi khi ổ đĩa máy chủ sắp đầy.",
              "Keep the release on CONDITIONAL HOLD: merging code only protects future traffic; sign off only after post-fix ops finish (rotate exposed keys, purge tainted logs and pre-fix uploads, verify backup restore) plus independent retest.|||Giữ trạng thái CONDITIONAL HOLD: merge code chỉ bảo vệ tương lai; chỉ ký duyệt sau khi xong việc tay hậu vá (xoay khoá lộ, dọn log và tệp cũ trước ngày vá, diễn tập khôi phục sao lưu) cùng kiểm lại độc lập.",
              "Skip key rotation and log cleanup as long as nginx sends Strict-Transport-Security and helmet() headers on production, because transport security headers automatically invalidate any API keys or tokens captured earlier.|||Có thể bỏ qua việc xoay khoá và dọn log cũ miễn là nginx đã gắn header Strict-Transport-Security và helmet() trên production, vì các header bảo mật lớp truyền tải tự động vô hiệu hoá mọi khoá API hay token bị lấy trước đó."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 11.4, Lab 11.5 & real student project lessons): stopping /api/public-config from serving the SMS key does not revoke the copy an attacker already scraped yesterday, and fixing the logger does not erase yesterday's log files or active HTML/SVG files uploaded before the patch date. A real 12-chapter release gate stays on CONDITIONAL HOLD until code fixes, independent retesting, green CI, AND post-fix operational tasks (key rotation, cleaning tainted logs/pre-fix objects, and backup restore verification) are all signed off. A is the most common real-world mistake: teams celebrate green CI and close tickets while leaving compromised credentials live in production.|||C đúng (Bài 11.4, Lab 11.5 & bài học từ dự án sinh viên thật): việc sửa /api/public-config ngừng trả khoá SMS không hề vô hiệu hoá bản sao khoá mà kẻ xấu có thể đã lấy từ hôm qua, và sửa bộ ghi log cũng không tự xoá các tệp log cũ hay tệp HTML/SVG đã tải lên trước ngày vá. Cổng ký duyệt phát hành 12 chương thực thụ phải giữ ở trạng thái CONDITIONAL HOLD (tạm giữ có điều kiện) cho tới khi hoàn tất đồng bộ cả vá mã nguồn, kiểm lại độc lập, CI xanh VÀ toàn bộ việc tay vận hành hậu vá (xoay khoá lộ, dọn log/tệp cũ đã nhiễm, xác minh khôi phục sao lưu). A là sai lầm thực tế phổ biến nhất: nhóm mừng rỡ vì CI xanh và đóng sạch ticket trong khi khoá đã lộ vẫn còn sống ngoài production."
          }
        ]
      },
    },
  ],
};
