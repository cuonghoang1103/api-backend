/**
 * observability-monitoring — 🧪 Lab 7 — LabFlow error tracking: grouping, PII, releases & 4 pillars / 🧪 Lab 7 — Theo dõi lỗi LabFlow: gom nhóm, PII, release & 4 trụ cột
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-7.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-7/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 7 — LabFlow error tracking: grouping, PII, releases & 4 pillars|||🧪 Lab 7 — Theo dõi lỗi LabFlow: gom nhóm, PII, release & 4 trụ cột",
  slug: "obs-lab-7",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 7 trên LabFlow bằng thuần Node.js: phân loại 5xx-only và ánh xạ lỗi Prisma P2002/P2025 cùng vá bẫy nuốt lỗi im lặng, sửa cả hai kiểu hỏng gom nhóm (chẻ quá nhỏ và gộp quá to với ES2022 Error.cause) cùng setFingerprint và giới hạn hạn mức phía client, bịt kín cả 4 đường rò PII kể cả breadcrumbs trong khi giữ ngoại lệ user.id mờ đục, quản lý bản phát hành bằng git SHA kèm phát hiện tái phát, giải mã source map theo release, kiểm tra xoá tệp .map và nối bốn trụ cột qua 4 dòng mã, rồi chạy thực tế bộ thu phong bì tương thích GlitchTip trên cổng 19548–19549 cùng bài kiểm CI SKIP trung thực bằng node --test.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Hands-on Lab · Errors: the pillar with a name attached</span>
<h2>Error tracking for LabFlow: 5xx triage, grouping, PII scrubbing, git-SHA releases, four-pillar correlation &amp; vendor-neutral envelopes</h2>
<p class="lead">Build and harden LabFlow&#39;s fourth observability pillar in pure Node.js without installing external packages: map Prisma <code>Pxxxx</code> errors to safe 4xx responses while plugging a silent <code>catch</code> bug, fix both grouping failure modes (over-splitting and over-grouping with ES2022 <code>Error.cause</code>) plus client-side quota protection, seal all four PII leak doors including console/HTTP breadcrumbs while keeping opaque <code>user.id</code> impact counts, tie immutable git-SHA releases, source maps, and all four observability pillars together in four lines, and run a live GlitchTip-compatible envelope receiver on ports <code>19548–19549</code> alongside an honest CI <code>SKIP</code> test suite.</p>

<h3>🎬 Scenario</h3>
<p>One week after shipping distributed tracing in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-6">Lab 6</a>, <strong>LabFlow</strong> (your SWP391 lab-booking and experiment-notes backend on a single 6 GB VPS — <code>nginx</code> → <code>labflow_backend</code> → PostgreSQL via Prisma + Redis + outbound LLM/R2 gateway, matching the architecture of <code>cuongthai.com</code>) deploys release <code>7a4e19c</code> and gets hit by five error-tracking failures in a single weekend:</p>
<ol>
  <li><strong>12,000 unactionable dashboard "errors" + leaked Postgres internals + a silent <code>catch</code> bug:</strong> LabFlow&#39;s centralized error handler reports every <code>4xx</code> (bad input, expired tokens, deleted notes), raw Prisma <code>P2002</code>/<code>P2025</code>/<code>P2003</code> failures as 500s (leaking table and column names to clients!), client tab disconnects (<code>ECONNRESET</code>), cancelled requests (<code>AbortError</code>), transient retries that already succeeded, and fallback-handled LLM <code>503</code>s. Meanwhile, a thumbnail worker wraps failures in <code>catch (err) { logger.error(...); }</code> and keeps running — turning an invariant violation into a permanent invisible bug.</li>
  <li><strong>Both grouping failure modes firing at once + a retry-storm quota wipeout:</strong> one helper throws <code>new Error(&#96;Note &#36;{noteId} lookup failed for user &#36;{userId}&#96;)</code>, splitting 25 occurrences into 25 single-event issues so zero alerts cross the threshold (<em>over-splitting</em>). A shared route wrapper catches every error and throws <code>new Error(&#39;Request failed&#39;)</code> without <code>{ cause: e }</code>, collapsing Postgres timeouts, <code>TypeError</code> crashes, and Redis auth failures into ONE unreadable mega-issue (<em>over-grouping</em>). Worse, client-side rate limiting is off — a retry storm at 500 rps × 3 retries × 60s would burn <strong>90,000 events in one minute</strong>.</li>
  <li><strong>PII leaking through four separate doors:</strong> someone left <code>sendDefaultPii: true</code> and <code>tracesSampleRate: 1.0</code>. Even after flipping <code>sendDefaultPii: false</code> and stripping <code>Authorization</code> and <code>Cookie</code> headers, live crash events still ship student emails inside the exception <code>message</code>, email + SSE <code>?token=eyJ...</code> inside <code>request.url</code>, passwords inside custom <code>extra</code> context, and raw JWTs + <code>console.log</code> passwords inside the <code>breadcrumbs</code> array!</li>
  <li><strong>Lying release tags, overwritten source maps, and disconnected pillars:</strong> deploys reused <code>package.json</code>&#39;s <code>1.4.0</code> instead of immutable git SHAs — breaking regression detection and silently overwriting older frontend source maps so old crashes decode to the <strong>wrong source file and line</strong>. Shipped <code>.next/</code> builds also forgot to delete <code>.map</code> files, exposing frontend source code publicly. And when a student sends a crash screenshot, support cannot jump from the error dialog to logs, Sentry issues, or Lab 6 traces because the four correlation lines are missing.</li>
  <li><strong>Vendor lock-in fears &amp; red CI from a dormant AI check:</strong> a teammate proposes self-hosting GlitchTip on the same 6 GB VPS (burning ~1 GB RAM + a second Postgres on the shared disk that already suffered disk-full incidents). At the same time, CI turned red because the AI gateway credit ran out and the <code>AI_GATEWAY_KEY</code> secret was removed, causing the CV fabrication test to throw HTTP 403 instead of skipping cleanly with a documented decision record.</li>
</ol>
<p>Keep three everyday mental models in mind throughout this lab:</p>
<ul>
  <li><strong>Error tracker vs. logs = a hospital triage board vs. raw CCTV footage:</strong> 4,120 log lines are 4,120 separate camera frames — you must read two frames yourself to realize they show the same broken step. An error tracker groups all 4,120 incidents into <strong>one patient chart</strong> with first-seen time, affected user count, assigned owner, and status (open / resolved / regressed).</li>
  <li><strong>Four PII leak doors = locking the front door while leaving three windows and the mail slot open:</strong> setting <code>sendDefaultPii: false</code> locks the front door (default headers/cookies/IP), but interpolated error messages, URL paths, custom <code>extra</code> bags, and <code>breadcrumbs</code> are four other openings where credentials walk straight out of your VPS to a third party for 90 days.</li>
  <li><strong>Intentional documented <code>SKIP</code> = putting an "Out of Service — Reason &amp; Repair Steps" sign on an elevator vs. unplugging the alarm light:</strong> a silenced alarm nobody documented looks identical to "everything is healthy" until a real failure proves otherwise; a written 4-field decision record turns a blind spot into a reviewable engineering decision.</li>
</ul>
<div class="callout danger">
  <p><strong>Security &amp; attacker angle — four ways sloppy error tracking hurts you:</strong> (1) <strong>Schema reconnaissance via raw Prisma 500s:</strong> returning <code>Unique constraint failed on (&#96;users&#96;.&#96;email&#96;)</code> hands an attacker exact table, column, and constraint names. (2) <strong>Session hijacking via third-party error payloads:</strong> an uncaught 500 on an authenticated or SSE route (<code>?token=eyJ...</code>) can copy live JWTs or <code>backend_token</code> cookies via headers or HTTP breadcrumbs into a vendor dashboard retained for 90 days. (3) <strong>Public source-code disclosure via leftover <code>.map</code> files:</strong> shipping <code>.next/static/chunks/*.js.map</code> lets anyone reconstruct your original frontend TypeScript source. (4) <strong>Quota exhaustion DoS:</strong> if an attacker triggers a repeated 500 on an unthrottled endpoint with no client-side <code>beforeSend</code> rate limiter, they can burn your entire monthly error-tracking quota in minutes and blind you during a real attack.</p>
</div>
<p><strong>Estimated time:</strong> 2.5–3.5 hours (recommended in two sessions: Session 1 for Tasks 1–3 on triage, grouping, and PII scrubbing; Session 2 for Tasks 4–6 on releases/source maps/4-pillar correlation, vendor-neutral DSN + honest CI <code>SKIP</code>, and the live envelope demo). This lab drills every lesson of Chapter 7: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-1-loi-khong-phai-log">7.1 An error is not a log line</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-2-gom-nhom">7.2 Grouping: when one bug becomes ten thousand issues</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">7.3 PII in error reports</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-4-release-va-noi-lai">7.4 Releases, source maps, and tying four pillars together</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-5-khong-can-nha-cung-cap">7.5 Running without a vendor, and the intentionally disabled CI check</a>. Cross-reference <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Lesson 1.2 (Log PII discipline)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Lesson 3.2 (AsyncLocalStorage)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-5-4-xu-ly-loi">Node.js 5.4 — Centralized error handling</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-3-javascript">Debugging 2.3 — JS stack traces &amp; source maps</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-5-do-phu-flaky-ci">Node.js 14.5 — CI &amp; flaky tests</a>; health probes follow in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">Chapter 8</a> and three-click incident navigation in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Chapter 10</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Triage &amp; Prisma map</span><span class="lz-d">Compare 4 lenses, map Prisma <code>P2002</code>/<code>P2025</code> to safe 4xx, enforce 5xx-only reporting, fix silent <code>catch</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Grouping &amp; quota</span><span class="lz-d">Fix over-splitting &amp; over-grouping (<code>Error.cause</code> + in-app frames), add explicit fingerprints &amp; client rate limiter.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">4-door PII scrub</span><span class="lz-d">Harden <code>sentry-policy.json</code>, plug message/URL/extra/breadcrumb leaks, keep opaque <code>user.id</code> impact count.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Release &amp; 4 pillars</span><span class="lz-d">Enforce git SHA releases, detect <code>REGRESSED</code>, decode release-scoped source maps, wire 4 correlation lines.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">DSN &amp; honest SKIP</span><span class="lz-d">Parse Sentry/GlitchTip/empty no-op DSNs, encode VPS hosting rule, fix red CI test into honest <code>t.skip()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Audit &amp; live demo</span><span class="lz-d">Complete 8-entry <code>quyet-dinh-tat-kiem.md</code> and run live LabFlow (:19548) → Mini-GlitchTip (:19549) envelope test.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">HTTP Request + ALS</span><span class="lz-v">Carries <code>X-Request-ID</code> and W3C <code>traceparent</code> inside <code>AsyncLocalStorage</code> across every async step</span></div>
  <div class="lz-layer"><span class="lz-k">Central Error Handler</span><span class="lz-v">Maps Prisma <code>Pxxxx</code> → safe 4xx; ignores 4xx/disconnects/aborts; counts fallbacks as metrics; reports 5xx &amp; invariants only</span></div>
  <div class="lz-layer"><span class="lz-k">Grouping &amp; Scrubbing</span><span class="lz-v">Unwraps <code>Error.cause</code>, drops <code>node_modules</code> frames, enforces client rate limit, scrubs all 4 PII doors + breadcrumbs, attaches opaque <code>user.id</code></span></div>
  <div class="lz-layer"><span class="lz-k">Four-Pillar Bridge</span><span class="lz-v">Tags error event with <code>request_id</code> + <code>trace_id</code>, logs <code>sentryEventId</code>, returns <code>requestId</code> in JSON body to the user</span></div>
  <div class="lz-layer"><span class="lz-k">Vendor-Neutral Transport</span><span class="lz-v">Empty <code>SENTRY_DSN</code> → zero-network no-op; URL DSN → POSTs Sentry envelope to Sentry Cloud or local Mini-GlitchTip (<code>127.0.0.1:19549</code>)</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can separate actionable 5xx bugs and invariant violations from 4xx client errors, Prisma <code>Pxxxx</code> violations, client disconnects, and fallback-handled upstream errors — and replace silent <code>catch</code> blocks with explicit metrics or error reports.</li>
  <li>I can diagnose and fix both grouping failure modes (interpolated IDs causing over-splitting; swallowed causes causing over-grouping via ES2022 <code>Error.cause</code>), apply <code>setFingerprint</code> with <code>{{ default }}</code> only when warranted, and guard monthly event quotas on the client side.</li>
  <li>I can harden <code>sendDefaultPii: false</code> with multi-layer <code>beforeSend</code> and <code>beforeBreadcrumb</code> scrubbing across exception messages, URL paths/queries, custom contexts, and breadcrumbs while preserving opaque <code>user.id</code> impact counts.</li>
  <li>I can enforce immutable git-SHA releases for regression detection and release-scoped source-map decoding, verify shipped builds contain zero <code>.map</code> files, and wire the four lines connecting user screenshots, logs, traces, and error events.</li>
  <li>I can switch seamlessly between no-op, Sentry Cloud, and a live local GlitchTip-compatible envelope receiver via <code>SENTRY_DSN</code> alone, justify managed free-tier vs. self-hosted GlitchTip on a 6 GB VPS, and implement an honest <code>SKIP</code> CI test with a 4-field decision record.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li>All eight verification commands (<code>01</code> through <code>05a</code>, <code>node --test 05-ci-honest-skip.test.mjs</code> both without and with <code>AI_GATEWAY_KEY</code>, <code>06-audit-and-decision.mjs</code>, and <code>serve-error-demo.mjs</code>) pass with exit code <code>0</code> without editing any runner script or <code>data/*.json</code>.</li>
    <li><code>01-triage-and-prisma-map.mjs</code> prints <code>reported=2 ignored4xx=6 ignoredDisconnectOrAbort=2 metricOnly=2 leakedInternals=0</code> and <code>recoverableMetric=1 reportedInvariants=1</code>.</li>
    <li><code>02-grouping-and-quota.mjs</code> collapses 25 note-lookup errors into <code>issues=1</code> (<code>alertFired=true</code>), splits 3 wrapped root causes into <code>3</code> distinct issues, excludes <code>node_modules</code> frames, merges 3 gateway timeouts, splits <code>fetch failed</code> into 2 hosts, computes <code>90000</code> events/min, and caps 50 storm events at <code>10</code> accepted / <code>40</code> dropped.</li>
    <li><code>03-pii-scrubbing-audit.mjs</code> reports <code>leaksFound=0</code> across the entire serialized JSON payload (including breadcrumbs), drops console breadcrumbs, preserves <code>noteId</code>, and outputs <code>userObject={"id":"u_101"}</code> with <code>affectedUsers=2</code> across <code>10</code> events.</li>
    <li><code>04-release-sourcemap-4pillars.mjs</code> rejects mutable tags (<code>latest</code>, <code>main</code>, <code>1.4.0</code>), transitions a resolved issue to <code>REGRESSED</code> in <code>9f8e7d6</code>, resolves release <code>a1b2c3d</code> to <code>NoteList.tsx:42:18</code>, flags 2 leaked <code>.map</code> files, and passes the 4-pillar round-trip check.</li>
    <li><code>05-vendor-neutral-and-skip.mjs</code> passes all DSN &amp; hosting rules; <code>node --test 05-ci-honest-skip.test.mjs</code> exits <code>0</code> with <code>pass 2 / skipped 1 / fail 0</code> without a key, and <code>pass 3 / skipped 0 / fail 0</code> with <code>AI_GATEWAY_KEY=demo-local-key</code>.</li>
    <li><code>06-audit-and-decision.mjs</code> scores <code>8/8</code> on <code>quyet-dinh-tat-kiem.md</code>, and <code>serve-error-demo.mjs</code> demonstrates live Phase A no-op (<code>0</code> envelopes) and Phase B GlitchTip delivery (<code>3</code> envelopes → <code>1</code> grouped issue, <code>affectedUsers=2</code>, <code>piiClean=true</code>) on <code>127.0.0.1:19548–19549</code>.</li>
  </ul>
</div>
<h4>Deliverables (What to submit)</h4>
<ul>
  <li>Your four edited files inside <code>obs-lab-7/</code>: <code>lib/error-kit.mjs</code>, <code>configs/sentry-policy.json</code>, <code>05-ci-honest-skip.test.mjs</code>, and <code>quyet-dinh-tat-kiem.md</code> (leave <code>data/*.json</code>, runners <code>01</code>–<code>05a</code>, <code>06-audit-and-decision.mjs</code>, and <code>serve-error-demo.mjs</code> untouched).</li>
  <li>Terminal outputs proving every task passed (<code>TASK 1 AUDIT : PASS</code> through <code>TASK 6B AUDIT : PASS</code>, plus both <code>node --test</code> runs).</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows (Git Bash / WSL). Zero <code>npm install</code> and zero Docker daemon are required — everything runs on Node.js built-ins (<code>node:async_hooks</code>, <code>node:crypto</code>, <code>node:fs</code>, <code>node:http</code>, <code>node:test</code>, <code>node:assert/strict</code>, and global <code>fetch</code>). Tasks 1–6A open zero network ports; Task 6B runs two short-lived localhost servers on <code>127.0.0.1:19548</code> and <code>127.0.0.1:19549</code> and shuts both down cleanly in under 2 seconds.</p>
<p class="note-ct"><strong>Measurement &amp; determinism note:</strong> every <code>.out</code> block in this lab was captured verbatim on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>). Your run will show a different random 32-hex <code>log.sentryEventId</code> in Task 4 and slightly different millisecond durations in <code>node --test</code> (Task 5B) — every audit assertion checks deterministic structural invariants, counts, and status transitions, never machine-specific timings or random IDs. Note also that Lesson 7.1 estimates ~2 KB per full Express/Prisma stack log line (~8 MB for 4,120 lines), whereas Task 1&#39;s compact 13-frame sample measures <code>1,071 B/line</code> (<code>4,309 KB</code> total) — real production stacks are even heavier.</p>
<p>Verify your Node.js version first:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Directory layout created inside <code>obs-lab-7/</code>:</p>
<pre><code class="language-text">obs-lab-7/
├── configs/
│   └── sentry-policy.json             # BROKEN: sendDefaultPii=true, tracesSampleRate=1.0, empty stripHeaders, scrubBreadcrumbs=false
├── data/
│   ├── error-events.json              # 12 LabFlow failure events (4xx, Prisma P2002/P2025/P2003, ECONNRESET, AbortError, 503 fallback, 500s)
│   └── sourcemaps.json                # Minified -&gt; original TS source maps keyed by git SHA (plus overwritten mutable 1.4.0 demo)
├── lib/
│   └── error-kit.mjs                  # Starter error-tracking SDK &amp; server kit with BUGS &amp; TODOs for Tasks 1–5
├── quyet-dinh-tat-kiem.md             # 8-entry Chapter 7 ops audit &amp; 4-field Intentional Disable Decision Record (Task 6A)
├── 01-triage-and-prisma-map.mjs       # Task 1 runner: 4 lenses, Prisma Pxxxx mapping, 5xx-only filter, silent catch fix
├── 02-grouping-and-quota.mjs          # Task 2 runner: over-splitting, over-grouping (Error.cause), fingerprints, quota &amp; rate limiter
├── 03-pii-scrubbing-audit.mjs         # Task 3 runner: 4 PII leak doors + breadcrumbs + opaque user.id exception
├── 04-release-sourcemap-4pillars.mjs  # Task 4 runner: git SHA release, regression, source maps + .map audit, 4-line pillar bridge
├── 05-vendor-neutral-and-skip.mjs     # Task 5A runner: DSN parser, no-op transport, VPS self-host vs managed rule
├── 05-ci-honest-skip.test.mjs         # Task 5B test (&#96;node --test&#96;): BROKEN red CI when secret missing -&gt; fix to honest SKIP
├── 06-audit-and-decision.mjs          # Task 6A runner: audits all 8 entries in quyet-dinh-tat-kiem.md
└── serve-error-demo.mjs               # Task 6B live demo: LabFlow (:19548) -&gt; Mini-GlitchTip Envelope Server (:19549)</code></pre>
<p><strong>Create the complete starter workspace</strong> by copying and running this single command block in your terminal. Every starter file, broken policy, sample dataset, test file, worksheet, and verification runner is included inline:</p>
<pre><code class="language-bash">mkdir -p obs-lab-7/configs obs-lab-7/data obs-lab-7/lib

cat &lt;&lt;'EOF' &gt; obs-lab-7/configs/sentry-policy.json
{
  "serviceName": "labflow-backend",
  "environment": "production",
  "sendDefaultPii": true,
  "tracesSampleRate": 1.0,
  "stripHeaders": [],
  "stripRequestBody": false,
  "scrubBreadcrumbs": false,
  "dropConsoleBreadcrumbs": false,
  "maxValueLength": 200,
  "normalizeDepth": 3,
  "rateLimit": {
    "maxEvents": 10,
    "windowMs": 60000
  }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/data/sourcemaps.json
{
  "byRelease": {
    "a1b2c3d": {
      "main-4f3a2b1c.js:1:48291": {
        "file": "src/components/notes/NoteList.tsx",
        "line": 42,
        "column": 18,
        "function": "NoteList"
      },
      "main-4f3a2b1c.js:1:12043": {
        "file": "src/components/notes/NoteCard.tsx",
        "line": 19,
        "column": 11,
        "function": "NoteCard"
      }
    },
    "9f8e7d6": {
      "main-4f3a2b1c.js:1:48291": {
        "file": "src/components/bookings/LabSlotPicker.tsx",
        "line": 117,
        "column": 9,
        "function": "LabSlotPicker"
      }
    }
  },
  "sharedMutable140": {
    "main-4f3a2b1c.js:1:48291": {
      "file": "src/components/bookings/LabSlotPicker.tsx",
      "line": 117,
      "column": 9,
      "function": "LabSlotPicker",
      "note": "Overwritten by later deploy that reused version 1.4.0!"
    }
  }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/data/error-events.json
{
  "events": [
    {
      "id": "ev-01",
      "label": "Malformed JSON body (400)",
      "statusCode": 400,
      "name": "ValidationError",
      "message": "Invalid roomId format",
      "route": "POST /api/v1/bookings"
    },
    {
      "id": "ev-02",
      "label": "Expired JWT token (401)",
      "statusCode": 401,
      "name": "UnauthorizedError",
      "message": "Token expired",
      "route": "GET /api/v1/notes"
    },
    {
      "id": "ev-03",
      "label": "Deleted note requested (404)",
      "statusCode": 404,
      "name": "NotFoundError",
      "message": "Note not found",
      "route": "GET /api/v1/notes/:id"
    },
    {
      "id": "ev-04",
      "label": "Prisma P2002 duplicate email",
      "code": "P2002",
      "name": "PrismaClientKnownRequestError",
      "message": "Unique constraint failed on the fields: (&#96;users&#96;.&#96;email&#96;)",
      "route": "POST /api/v1/auth/register"
    },
    {
      "id": "ev-05",
      "label": "Prisma P2025 record not found",
      "code": "P2025",
      "name": "PrismaClientKnownRequestError",
      "message": "An operation failed because it depends on one or more records in table &#96;lab_bookings&#96;",
      "route": "PATCH /api/v1/bookings/:id"
    },
    {
      "id": "ev-06",
      "label": "Prisma P2003 foreign key violation",
      "code": "P2003",
      "name": "PrismaClientKnownRequestError",
      "message": "Foreign key constraint failed on &#96;equipment_loans_room_id_fkey&#96;",
      "route": "POST /api/v1/loans"
    },
    {
      "id": "ev-07",
      "label": "User closed browser tab mid-stream",
      "code": "ECONNRESET",
      "name": "Error",
      "message": "aborted",
      "route": "GET /api/v1/ai/stream"
    },
    {
      "id": "ev-08",
      "label": "Request cancelled by AbortController",
      "name": "AbortError",
      "message": "This operation was aborted",
      "route": "POST /api/v1/ai/chat"
    },
    {
      "id": "ev-09",
      "label": "Transient retry that succeeded on attempt 2",
      "statusCode": 503,
      "name": "UpstreamTimeoutError",
      "message": "Temporary timeout on attempt 1",
      "retriedAndSucceeded": true,
      "route": "POST /api/v1/ai/embed"
    },
    {
      "id": "ev-10",
      "label": "LLM provider 503 handled by fallback model",
      "statusCode": 503,
      "name": "GatewayUpstreamError",
      "message": "Primary gateway returned 503",
      "handledByFallback": true,
      "route": "POST /api/v1/ai/chat"
    },
    {
      "id": "ev-11",
      "label": "Uncaught TypeError in notes service (500)",
      "statusCode": 500,
      "name": "TypeError",
      "message": "Cannot read properties of undefined (reading 'id')",
      "route": "GET /api/v1/notes"
    },
    {
      "id": "ev-12",
      "label": "Invariant violation even after recovery",
      "statusCode": 200,
      "name": "InvariantViolationError",
      "message": "Booking slot count became negative (-1)",
      "invariantViolation": true,
      "route": "POST /api/v1/bookings"
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/lib/error-kit.mjs
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomBytes } from 'node:crypto';

export const requestContext = new AsyncLocalStorage();

export function currentContext() {
  return requestContext.getStore() ?? null;
}

// ============================================================================
// TASK 1 — Error Triage, Prisma Pxxxx Mapping &amp; Silent Catch Prevention (7.1)
// ============================================================================

/**
 * Map known Prisma errors (&#96;Pxxxx&#96;) to safe 4xx status codes and generic
 * client messages so raw table/column names never leak and 4xx noise never
 * reaches the error tracker.
 *
 * TODO (Task 1):
 * - If err already has a numeric statusCode, keep it (default message: err.message).
 * - If !err.statusCode and typeof err.code === 'string' and /^P&#92;d{4}$/.test(err.code):
 *     - 'P2002' -&gt; { statusCode: 409, message: 'Gia tri da ton tai' }
 *     - 'P2025' -&gt; { statusCode: 404, message: 'Khong tim thay du lieu' }
 *     - other   -&gt; { statusCode: 400, message: 'Yeu cau khong hop le' }
 * - Otherwise fallback to { statusCode: 500, message: 'Loi he thong' }.
 */
export function mapPrismaError(err) {
  // BUG: does not map Prisma Pxxxx codes — surfaces them as raw 500 leaking internals!
  if (err.statusCode) {
    return { statusCode: err.statusCode, message: err.message };
  }
  return { statusCode: 500, message: err.message || 'Loi he thong' };
}

/**
 * Decide whether an error belongs in the error tracker (Sentry / GlitchTip)
 * or should be ignored / counted only as a metric.
 *
 * TODO (Task 1):
 * Return { report: boolean, recordMetric: string | null, reason: string }:
 * - ALWAYS report (&#96;report: true&#96;) if err.invariantViolation === true or err.unhandled === true.
 * - DO NOT report (&#96;report: false&#96;):
 *     - Client disconnect: code 'ECONNRESET' or 'ERR_STREAM_PREMATURE_CLOSE' (reason: 'client_disconnect')
 *     - Cancelled request: name === 'AbortError' (reason: 'aborted')
 *     - Retried and succeeded: err.retriedAndSucceeded === true (recordMetric: 'upstream_retry_recovered_total')
 *     - Upstream 503 handled by fallback: err.handledByFallback === true (recordMetric: 'llm_fallback_total')
 *     - Any 4xx (mappedStatus &gt;= 400 &amp;&amp; mappedStatus &lt; 500) (reason: 'client_4xx')
 * - Report (&#96;report: true&#96;) for all 5xx (mappedStatus &gt;= 500).
 */
export function shouldReportToErrorTracker(err, mappedStatus) {
  // BUG: reports EVERYTHING — floods tracker with 4xx, disconnects, retries, and fallbacks!
  return { report: true, recordMetric: null, reason: 'report_all_bug' };
}

/**
 * Fix the silent catch trap:
 * - If err.recoverable === true, DO NOT swallow silently — increment
 *   metrics.recoverableErrors (kind = err.kind || 'thumbnail_failed') and log.
 * - If err.invariantViolation === true or !err.recoverable, MUST report via
 *   onReport(err) so it gets a first-seen date, user count, and owner.
 *
 * TODO (Task 1): implement the branching logic above.
 */
export function processThumbnailSafely(taskFn, { metrics, logger, onReport }) {
  try {
    return { ok: true, value: taskFn() };
  } catch (err) {
    // BUG: classic silent catch — logs a line nobody reads, neither counts nor reports!
    logger.push({ level: 'error', msg: 'thumbnail_error', error: err.message });
    return { ok: false, recovered: true };
  }
}

// ============================================================================
// TASK 2 — Grouping, Fingerprints, Error.cause &amp; Quota Protection (7.2)
// ============================================================================

/**
 * Build a note-lookup error WITHOUT interpolating variable IDs into the message.
 *
 * TODO (Task 2):
 * - Use a STABLE message: 'Note lookup failed'
 * - Attach { noteId, userId } on err.context (searchable, NOT part of grouping key).
 */
export function buildNoteLookupError(noteId, userId) {
  // BUG (Over-splitting): interpolates noteId &amp; userId into message -&gt; 1 issue per user!
  const err = new Error(&#96;Note &#36;{noteId} lookup failed for user &#36;{userId}&#96;);
  err.statusCode = 500;
  return err;
}

/**
 * Shared route wrapper that preserves the original cause using ES2022 &#96;{ cause }&#96;.
 *
 * TODO (Task 2):
 * - Catch &#96;e&#96; and rethrow &#96;new Error('Request failed', { cause: e })&#96;.
 */
export async function wrapRouteError(fn) {
  try {
    return await fn();
  } catch (e) {
    // BUG (Over-grouping): discards original error &#96;e&#96; — merges all bugs into one mega-issue!
    throw new Error('Request failed');
  }
}

/**
 * Unwrap an ES2022 Error.cause chain to find the innermost root error.
 *
 * TODO (Task 2): follow &#96;cur.cause&#96; while it is an object/Error (guard against cycles).
 */
export function unwrapRootCause(err) {
  // BUG: does not walk err.cause chain
  return err;
}

/**
 * Compute a deterministic grouping fingerprint for an error event.
 *
 * TODO (Task 2):
 * 1. Find root error via unwrapRootCause(event.errorObj ?? event).
 * 2. Filter stack frames: keep ONLY in-app frames (exclude frames whose file
 *    contains 'node_modules' or starts with 'node:').
 * 3. Default parts:
 *    - Start with [root.name || 'Error']
 *    - If in-app frames exist, add top 2 frames as &#96;&#36;{f.fn}@&#36;{f.file}:&#36;{f.line}&#96;
 *    - Else (missing/stripped stack), fall back to [root.name || 'Error', root.message || '']
 * 4. Apply custom fingerprint (&#96;event.fingerprint&#96;):
 *    - If array provided and non-empty: expand '{{ default }}' into the default parts;
 *      keep literal strings as-is.
 * 5. Hash the joined key (&#96;parts.join('|')&#96;) with SHA-256 and return first 16 hex chars
 *    along with the raw key parts: &#96;{ hash, parts }&#96;.
 */
export function computeFingerprint(event) {
  // BUG: ignores Error.cause, ignores node_modules filtering, ignores custom fingerprint,
  // and always includes event.message directly (causing over-splitting &amp; over-grouping!)
  const parts = [event.name || 'Error', event.message || ''];
  const hash = createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 16);
  return { hash, parts };
}

/**
 * Calculate how many error events a retry storm produces.
 * Formula from Lesson 7.2: rps * retriesPerRequest * durationSeconds.
 *
 * TODO (Task 2): return exact integer product.
 */
export function computeRetryStormQuota(rps, retriesPerRequest, durationSeconds) {
  return 0;
}

/**
 * Truncate overly long strings (&#96;maxValueLength&#96;) and clip deeply nested
 * objects (&#96;normalizeDepth&#96;) so one event cannot become a 1 MB JSON payload.
 *
 * TODO (Task 2):
 * - Strings longer than maxValueLength -&gt; slice(0, maxValueLength) + '...[truncated]'
 * - Objects/Arrays deeper than normalizeDepth -&gt; '[Object]' / '[Array]'
 */
export function normalizePayload(value, { maxValueLength = 200, normalizeDepth = 3 } = {}, depth = 0) {
  return value;
}

/**
 * Client-side sliding-window rate limiter used inside beforeSend.
 *
 * TODO (Task 2):
 * - allow(nowMs): drop timestamps older than (nowMs - windowMs);
 *   if timestamps.length &gt;= maxEvents -&gt; increment dropped and return false;
 *   else push nowMs, increment accepted, return true.
 */
export class EventRateLimiter {
  constructor({ maxEvents = 10, windowMs = 60_000 } = {}) {
    this.maxEvents = maxEvents;
    this.windowMs = windowMs;
    this.timestamps = [];
    this.accepted = 0;
    this.dropped = 0;
  }

  allow(nowMs = Date.now()) {
    // BUG: never enforces rate limit (default off!)
    this.accepted++;
    return true;
  }
}

// ============================================================================
// TASK 3 — PII Scrubbing (All 4 Doors + Breadcrumbs) &amp; Safe User ID (7.3)
// ============================================================================

const EMAIL_RE = /[&#92;w.+-]+@[&#92;w-]+&#92;.[&#92;w.]+/g;
const JWT_RE = /eyJ[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+/g;
const PHONE_RE = /&#92;b0&#92;d{9}&#92;b/g;
const SENSITIVE_QUERY_RE = /([?&amp;](?:token|access_token|api_key|secret|password)=)[^&amp;]+/gi;
const SENSITIVE_KEYS = new Set([
  'password',
  'passwd',
  'token',
  'access_token',
  'authorization',
  'cookie',
  'cookies',
  'secret',
  'email',
  'phone',
  'ip',
  'ip_address',
]);

export function scrubString(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(JWT_RE, '[jwt]')
    .replace(SENSITIVE_QUERY_RE, '$1[redacted]')
    .replace(EMAIL_RE, '[email]')
    .replace(PHONE_RE, '[phone]');
}

/**
 * Build a safe user object: opaque internal ID ONLY (no email, name, or IP).
 *
 * TODO (Task 3):
 * - If userId is null/undefined/empty -&gt; return null.
 * - Else return &#96;{ id: String(userId) }&#96; (discard any extra fields).
 */
export function setUserSafe(userId) {
  // BUG: returns raw object or email if passed!
  return userId ? { id: String(userId), email: 'leak@example.com' } : null;
}

/**
 * Scrub ALL PII leak doors before an event leaves the Node process:
 *  - Door 0: sendDefaultPii:false -&gt; strip cookies, authorization/cookie headers,
 *            request body (&#96;data&#96;), client &#96;ip&#96;
 *  - Door 1: exception &#96;message&#96; (scrub email, phone, JWT)
 *  - Door 2: &#96;request.url&#96; (scrub email/phone in path + ?token= in query string)
 *  - Door 3: custom &#96;extra&#96; / &#96;contexts&#96; (recursively redact sensitive keys &amp; scrub strings)
 *  - Door 4: &#96;breadcrumbs&#96; (drop &#96;console&#96; breadcrumbs when policy.dropConsoleBreadcrumbs is true;
 *            scrub URLs, messages, and data on remaining breadcrumbs!)
 *  - Keep ONLY &#96;{ id }&#96; on &#96;event.user&#96; (strip email/username/ip_address).
 *
 * TODO (Task 3): implement full multi-layer defense-in-depth scrubbing.
 */
export function scrubEvent(rawEvent, policy) {
  // BUG: returns cloned event untouched — leaks all 4 doors + headers + breadcrumbs!
  return structuredClone(rawEvent);
}

// ============================================================================
// TASK 4 — Releases, Regression Detection, Source Maps &amp; 4-Pillar Link (7.4)
// ============================================================================

/**
 * Validate that a release tag is an immutable git SHA (not 'latest', 'main', or '1.4.0').
 *
 * TODO (Task 4):
 * Accept 7..40 lowercase hex chars (optionally prefixed with &#96;labflow@&#96;).
 * Return &#96;{ valid: boolean, reason: string }&#96;.
 */
export function validateReleaseTag(release) {
  // BUG: accepts any non-empty string, including mutable '1.4.0' or 'latest'!
  return { valid: Boolean(release), reason: 'accept_all_bug' };
}

/**
 * Resolve a minified frontend frame using release-scoped source maps.
 *
 * TODO (Task 4):
 * - Look up &#96;sourcemapRegistry.byRelease?.[release]?.[&#96;&#36;{frame.file}:&#36;{frame.line}:&#36;{frame.column}&#96;]&#96;
 * - If found, return &#96;{ ...mapped, resolved: true, release }&#96;.
 * - Otherwise return &#96;{ ...frame, resolved: false, release }&#96;.
 */
export function resolveMinifiedFrame(frame, release, sourcemapRegistry) {
  // BUG: always looks up the overwritten mutable map (&#96;sharedMutable140&#96;)!
  const key = &#96;&#36;{frame.file}:&#36;{frame.line}:&#36;{frame.column}&#96;;
  const hit = sourcemapRegistry.sharedMutable140?.[key];
  return hit ? { ...hit, resolved: true, release } : { ...frame, resolved: false, release };
}

/**
 * Audit build output files to ensure zero &#96;.map&#96; files are shipped publicly
 * inside the production container / &#96;.next&#96; directory.
 *
 * TODO (Task 4): return &#96;{ clean: boolean, leakedMaps: string[] }&#96;.
 */
export function auditShippedArtifacts(fileList) {
  // BUG: never checks for .map files!
  return { clean: true, leakedMaps: [] };
}

/**
 * In-memory issue store modelling Sentry / GlitchTip grouping &amp; lifecycle:
 * - Groups events by fingerprint hash
 * - Tracks &#96;count&#96;, &#96;firstSeenRelease&#96;, &#96;lastSeenRelease&#96;, &#96;affectedUsers&#96; (Set),
 *   &#96;status&#96; ('OPEN' | 'RESOLVED' | 'REGRESSED'), &#96;eventIds&#96;, &#96;lastTags&#96;, &#96;sampleEvent&#96;
 * - When a RESOLVED issue receives an event from a DIFFERENT release -&gt; status = 'REGRESSED'!
 *
 * TODO (Task 4): implement &#96;ingest(event)&#96; and &#96;resolve(fingerprintHash, release)&#96;.
 */
export class IssueStore {
  constructor() {
    this.issues = new Map();
    this.eventsById = new Map();
  }

  resolve(fingerprintHash, resolvedInRelease) {
    const issue = this.issues.get(fingerprintHash);
    if (!issue) return false;
    issue.status = 'RESOLVED';
    issue.resolvedInRelease = resolvedInRelease;
    return true;
  }

  ingest(event) {
    const eventId = event.eventId || randomBytes(16).toString('hex');
    const fp = computeFingerprint(event);
    const enriched = { ...event, eventId, fingerprintHash: fp.hash, fingerprintParts: fp.parts };
    this.eventsById.set(eventId, enriched);

    let issue = this.issues.get(fp.hash);
    if (!issue) {
      issue = {
        fingerprintHash: fp.hash,
        title: &#96;&#36;{event.name || 'Error'}: &#36;{event.message || ''}&#96;,
        count: 0,
        firstSeenRelease: event.release || 'unknown',
        lastSeenRelease: event.release || 'unknown',
        status: 'OPEN',
        resolvedInRelease: null,
        affectedUsers: new Set(),
        eventIds: [],
        lastTags: {},
        sampleEvent: enriched,
      };
      this.issues.set(fp.hash, issue);
    }

    // TODO (Task 4): if issue.status === 'RESOLVED' and event.release is set and
    // event.release !== issue.resolvedInRelease -&gt; mark issue.status = 'REGRESSED'!
    issue.count += 1;
    issue.lastSeenRelease = event.release || issue.lastSeenRelease;
    if (event.user?.id) issue.affectedUsers.add(String(event.user.id));
    issue.eventIds.push(eventId);
    issue.lastTags = { ...(event.tags || {}) };
    issue.sampleEvent = enriched;
    return { eventId, fingerprintHash: fp.hash, issue };
  }

  summary() {
    return [...this.issues.values()].map((i) =&gt; ({
      fingerprintHash: i.fingerprintHash,
      title: i.title,
      count: i.count,
      affectedUsers: i.affectedUsers.size,
      status: i.status,
      firstSeenRelease: i.firstSeenRelease,
      lastSeenRelease: i.lastSeenRelease,
      lastTags: i.lastTags,
    }));
  }
}

/**
 * Express-style centralized error handler implementing the 4 lines that
 * connect all four observability pillars (Lesson 7.4):
 *   1. Attach tag &#96;request_id&#96; from AsyncLocalStorage context
 *   2. Attach tag &#96;trace_id&#96; from AsyncLocalStorage context
 *   3. Log structured error with &#96;requestId&#96;, &#96;traceId&#96;, and &#96;sentryEventId&#96;
 *   4. Return &#96;requestId&#96; in the JSON error response body to the user
 *
 * TODO (Task 4): wire all 4 lines + Prisma mapping + 5xx-only reporting.
 */
export function handleExpressError(err, req, { captureFn, logger, metrics }) {
  const mapped = mapPrismaError(err);
  const decision = shouldReportToErrorTracker(err, mapped.statusCode);
  let sentryEventId = null;

  if (decision.report) {
    // BUG: does not read currentContext(), does not tag request_id/trace_id!
    sentryEventId = captureFn(err, {
      tags: {},
      request: {
        url: req.originalUrl,
        method: req.method,
        headers: req.headers || {},
        cookies: req.cookies || {},
        data: req.body,
        ip: req.ip,
      },
      user: setUserSafe(req.userId),
      breadcrumbs: req.breadcrumbs || [],
      extra: { statusCode: mapped.statusCode, code: err.code },
    });
  } else if (decision.recordMetric &amp;&amp; metrics) {
    metrics[decision.recordMetric] = (metrics[decision.recordMetric] || 0) + 1;
  }

  // BUG: missing requestId, traceId, and sentryEventId in structured error log!
  logger.push({
    level: mapped.statusCode &gt;= 500 ? 'error' : 'warn',
    msg: 'Express error handler',
    error: err.message,
    name: err.name,
    code: err.code ?? null,
    path: req.path,
    method: req.method,
    statusCode: mapped.statusCode,
  });

  // BUG: missing requestId in response body so user screenshot cannot be looked up!
  return {
    statusCode: mapped.statusCode,
    body: {
      success: false,
      message: mapped.statusCode &gt;= 500 ? 'Internal server error' : mapped.message,
      code: err.code ?? null,
    },
  };
}

// ============================================================================
// TASK 5 — Vendor-Neutral DSN, No-Op Transport &amp; Hosting Decision (7.5)
// ============================================================================

/**
 * Parse a Sentry / GlitchTip DSN URL:
 *   https://&lt;publicKey&gt;@o123456.ingest.sentry.io/7891011
 *   http://&lt;publicKey&gt;@127.0.0.1:19549/1
 *
 * TODO (Task 5):
 * - If !dsn or !dsn.trim() -&gt; return &#96;{ enabled: false, mode: 'noop', envelopeUrl: null }&#96;
 * - Parse with &#96;new URL(dsn.trim())&#96;:
 *   - publicKey = u.username
 *   - projectId = u.pathname.replace(/^&#92;/+/, '').split('/')[0]
 *   - If missing publicKey or projectId -&gt; throw new Error('Invalid DSN')
 *   - envelopeUrl = &#96;&#36;{u.origin}/api/&#36;{projectId}/envelope/&#96;
 *   - return &#96;{ enabled: true, mode: 'http', publicKey, projectId, host: u.host, envelopeUrl }&#96;
 */
export function parseDsn(dsn) {
  // BUG: fails to support no-op when empty and hardcodes sentry.io!
  return { enabled: true, mode: 'http', publicKey: 'none', projectId: '0', host: 'sentry.io', envelopeUrl: 'https://sentry.io/api/0/envelope/' };
}

/**
 * Encode Lesson 7.5's honest self-host vs managed decision rule.
 *
 * TODO (Task 5):
 * Input: { vpsRamGb, sharedDiskWithDb, separateMonitoringHardware, dataResidencyRequired, monthlyEvents }
 * Rules:
 * - If separateMonitoringHardware &amp;&amp; (dataResidencyRequired || monthlyEvents &gt; 50000):
 *     return { choice: 'self_hosted_glitchtip', reason: '...' }
 * - If !separateMonitoringHardware &amp;&amp; (vpsRamGb &lt;= 8 || sharedDiskWithDb) &amp;&amp; !dataResidencyRequired:
 *     return { choice: monthlyEvents &lt;= 5000 ? 'managed_free_tier' : 'managed_paid_tier', reason: '...' }
 * - If dataResidencyRequired &amp;&amp; !separateMonitoringHardware:
 *     return { choice: 'provision_separate_host_for_glitchtip', reason: '...' }
 * - Else:
 *     return { choice: 'managed_paid_tier', reason: '...' }
 */
export function decideErrorBackend(profile) {
  // BUG: always recommends self-hosting on the same 6 GB VPS!
  return { choice: 'self_hosted_glitchtip', reason: 'always self-host bug' };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/quyet-dinh-tat-kiem.md
# Phiếu quyết định vận hành &amp; kiểm toán Chương 7 — LabFlow Error Tracking

&gt; Hoàn thành 8 mục bên dưới (có thể viết tiếng Việt hoặc tiếng Anh, bám đúng dữ liệu bạn vừa đo trong Nhiệm vụ 1–5) rồi chạy &#96;node 06-audit-and-decision.mjs&#96;.

## 1. Bốn lăng kính cho cùng một sự cố (Bài 7.1)
TODO: Giải thích vì sao 4.120 lần &#96;TypeError&#96; trong một ngày cần trụ cột Error Tracking (gom nhóm thành 1 vấn đề, thấy-lần-đầu, số người dùng bị ảnh hưởng, trạng thái giải quyết/tái phát) thay vì chỉ dựa vào log (8 MB lặp lại) hay chỉ số.

## 2. Quy tắc 5xx-only và ánh xạ lỗi Prisma (Bài 7.1)
TODO: Nêu rõ hai lợi ích (bảo mật + chất lượng tín hiệu) khi ánh xạ &#96;P2002&#96; -&gt; 409 và &#96;P2025&#96; -&gt; 404 trước khi kiểm tra &#96;statusCode &gt;= 500&#96;, và vì sao &#96;catch (err) { logger.error(...); }&#96; im lặng nguy hiểm.

## 3. Hỏng kiểu 1 vs Hỏng kiểu 2 trong gom nhóm (Bài 7.2)
TODO: Đối chiếu lỗi chẻ quá nhỏ (nội suy ID vào message) với lỗi gộp quá to (bọc &#96;new Error('Request failed')&#96; quên &#96;{ cause: e }&#96;), và nêu hai trường hợp nên ghi đè &#96;setFingerprint&#96;.

## 4. Bốn đường rò PII và ngoại lệ user.id (Bài 7.3)
TODO: Liệt kê 4 đường rò vẫn thoát qua &#96;sendDefaultPii: false&#96; (message, URL path/query, ngữ cảnh tự đặt, breadcrumbs console/HTTP) và giải thích vì sao &#96;setUser({ id })&#96; chỉ gửi ID mờ đục là hợp lý.

## 5. Vì sao release phải là git SHA và phải xoá .map sau khi upload (Bài 7.4)
TODO: Nêu tác hại của việc dùng lại &#96;package.json&#96; version (ví dụ &#96;1.4.0&#96;) đối với phát hiện tái phát và source map, cùng lý do phải chạy &#96;find ... -name '*.map' -delete&#96; trước khi đóng gói container.

## 6. Chuỗi nối bốn trụ cột từ ảnh chụp màn hình người dùng (Bài 7.4)
TODO: Mô tả đường đi hai chiều: ảnh chụp &#96;requestId&#96; của người dùng -&gt; dòng log có &#96;sentryEventId&#96; -&gt; vấn đề Sentry có tag &#96;request_id&#96; &amp; &#96;trace_id&#96; -&gt; biểu đồ thác trace.

## 7. Quyết định tự dựng GlitchTip hay dùng dịch vụ trên VPS 6 GB của LabFlow (Bài 7.5)
TODO: Nêu rõ chi phí tài nguyên (~1 GB RAM cho 2 container + Postgres thứ hai + cùng ổ đĩa dễ đầy), nguyên tắc không chạy hệ thống theo dõi trên chính máy nó canh chừng, và kết luận cho LabFlow.

## 8. Biên bản tắt có chủ ý bài kiểm CI AI (&#96;eval:cv-fabrication&#96; — Bài 7.5)
- WHY (Vì sao tắt): TODO
- COST (Cái giá phải trả): TODO
- FALLBACK (Đường lùi thủ công): TODO
- RE-ENABLE (Công thức &amp; điều kiện bật lại): TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/01-triage-and-prisma-map.mjs
import fs from 'node:fs';
import {
  mapPrismaError,
  shouldReportToErrorTracker,
  processThumbnailSafely,
} from './lib/error-kit.mjs';

const corpus = JSON.parse(
  fs.readFileSync(new URL('./data/error-events.json', import.meta.url), 'utf8')
);

console.log('=== TASK 1: ERROR TRIAGE, PRISMA MAPPING &amp; SILENT CATCH ===');

// 1. Four-lens cost comparison for 4,120 identical TypeErrors/day (Lesson 7.1)
const countPerDay = 4120;
const sampleStackBytes = Buffer.byteLength(
  JSON.stringify({
    ts: '2026-12-07T08:00:00.000Z',
    level: 'error',
    msg: 'Express error handler',
    error: "Cannot read properties of undefined (reading 'id')",
    stack:
      "TypeError: Cannot read properties of undefined (reading 'id')&#92;n" +
      '    at NotesService.list (src/services/notes.service.ts:212:18)&#92;n' +
      '    at async listNotesHandler (src/routes/notes.routes.ts:44:20)&#92;n'.repeat(12),
  })
);
const logTotalKb = Math.round((countPerDay * sampleStackBytes) / 1024);
const traceSampled1Pct = Math.round(countPerDay * 0.01);
console.log(
  &#96;[4 LENSES] events=&#36;{countPerDay}/day | metric=1 counter series | logs=&#36;{logTotalKb} KB (&#36;{sampleStackBytes} B/line) | traces@1%=&#36;{traceSampled1Pct} | errorTracker=1 grouped issue&#96;
);

// 2. Process all 12 realistic LabFlow failure events
let reported = 0;
let ignored4xx = 0;
let ignoredDisconnectOrAbort = 0;
let metricOnly = 0;
let leakedInternals = 0;
const metrics = {};

for (const ev of corpus.events) {
  const mapped = mapPrismaError(ev);
  const decision = shouldReportToErrorTracker(ev, mapped.statusCode);
  const leaksTable = /users|lab_bookings|equipment_loans|Unique constraint|Foreign key/i.test(
    mapped.message
  );
  if (leaksTable) leakedInternals++;

  if (decision.report) {
    reported++;
  } else if (decision.recordMetric) {
    metricOnly++;
    metrics[decision.recordMetric] = (metrics[decision.recordMetric] || 0) + 1;
  } else if (mapped.statusCode &gt;= 400 &amp;&amp; mapped.statusCode &lt; 500) {
    ignored4xx++;
  } else {
    ignoredDisconnectOrAbort++;
  }

  console.log(
    &#96;  &#36;{ev.id} | status=&#36;{mapped.statusCode} | report=&#36;{String(decision.report).padEnd(5)} | metric=&#36;{String(decision.recordMetric ?? '-').padEnd(30)} | msg="&#36;{mapped.message}"&#96;
  );
}

// 3. Test silent catch trap fix
const silentMetrics = { recoverableErrors: {} };
const silentLogs = [];
const reportedInvariants = [];

// Case A: genuinely recoverable thumbnail error -&gt; must increment counter + log, NOT report
processThumbnailSafely(
  () =&gt; {
    const e = new Error('sharp decode warning on corrupted EXIF');
    e.recoverable = true;
    e.kind = 'thumbnail_failed';
    throw e;
  },
  {
    metrics: silentMetrics,
    logger: silentLogs,
    onReport: (err) =&gt; reportedInvariants.push(err),
  }
);

// Case B: invariant violation -&gt; must NOT be swallowed silently, must call onReport
processThumbnailSafely(
  () =&gt; {
    const e = new Error('Storage bucket prefix missing in production');
    e.invariantViolation = true;
    throw e;
  },
  {
    metrics: silentMetrics,
    logger: silentLogs,
    onReport: (err) =&gt; reportedInvariants.push(err),
  }
);

const recoverableCount = silentMetrics.recoverableErrors.thumbnail_failed ?? 0;
console.log(
  &#96;[TRIAGE SUMMARY] reported=&#36;{reported} ignored4xx=&#36;{ignored4xx} ignoredDisconnectOrAbort=&#36;{ignoredDisconnectOrAbort} metricOnly=&#36;{metricOnly} leakedInternals=&#36;{leakedInternals}&#96;
);
console.log(
  &#96;[SILENT CATCH] recoverableMetric=&#36;{recoverableCount} reportedInvariants=&#36;{reportedInvariants.length} metrics=&#36;{JSON.stringify(metrics)}&#96;
);

const checks = [
  ['reported === 2 (500 + invariant)', reported === 2],
  ['ignored4xx === 6 (3x 4xx + 3x Prisma mapped)', ignored4xx === 6],
  ['ignoredDisconnectOrAbort === 2 (ECONNRESET + AbortError)', ignoredDisconnectOrAbort === 2],
  ['metricOnly === 2 (retry succeeded + LLM 503 fallback)', metricOnly === 2],
  ['leakedInternals === 0', leakedInternals === 0],
  ['recoverableCount === 1', recoverableCount === 1],
  ['reportedInvariants === 1', reportedInvariants.length === 1],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 1 AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/02-grouping-and-quota.mjs
import {
  buildNoteLookupError,
  wrapRouteError,
  computeFingerprint,
  computeRetryStormQuota,
  normalizePayload,
  EventRateLimiter,
  IssueStore,
} from './lib/error-kit.mjs';

console.log('=== TASK 2: GROUPING, FINGERPRINTS, ERROR.CAUSE &amp; QUOTA ===');

// 1. Over-splitting test: 25 users hit the same missing-note code path (with stripped/no in-app frames)
const splitStore = new IssueStore();
for (let i = 1; i &lt;= 25; i++) {
  const err = buildNoteLookupError(&#96;note_&#36;{1000 + i}&#96;, &#96;u_&#36;{i}&#96;);
  splitStore.ingest({
    name: err.name,
    message: err.message,
    errorObj: err,
    frames: [], // simulates minified/stripped stack -&gt; falls back to message!
    user: { id: &#96;u_&#36;{i}&#96; },
    extra: err.context || {},
    release: '7a4e19c',
  });
}
const splitIssues = splitStore.summary();
const alertThreshold = 10;
const alertFired = splitIssues.some((iss) =&gt; iss.count &gt;= alertThreshold);
console.log(
  &#96;[OVER-SPLITTING] issues=&#36;{splitIssues.length} topCount=&#36;{splitIssues[0]?.count ?? 0} alertFired(&gt;=&#36;{alertThreshold})=&#36;{alertFired} hasContext=&#36;{Boolean(splitStore.issues.values().next().value?.sampleEvent?.extra?.noteId)}&#96;
);

// 2. Over-grouping test: 3 completely different root bugs wrapped by wrapRouteError
const groupStore = new IssueStore();
const rootBugs = [
  () =&gt; {
    const e = new TypeError("Cannot read properties of undefined (reading 'slots')");
    e.frames = [
      { fn: 'expressNext', file: 'node_modules/express/lib/router.js', line: 284 },
      { fn: 'checkSlot', file: 'src/services/bookings.service.ts', line: 88 },
    ];
    throw e;
  },
  () =&gt; {
    const e = new Error('Connection terminated unexpectedly');
    e.name = 'DatabaseConnectionError';
    e.frames = [
      { fn: 'query', file: 'node_modules/pg/lib/client.js', line: 512 },
      { fn: 'findAvailableRooms', file: 'src/services/rooms.service.ts', line: 141 },
    ];
    throw e;
  },
  () =&gt; {
    const e = new Error('NOAUTH Authentication required');
    e.name = 'RedisAuthError';
    e.frames = [
      { fn: 'sendCommand', file: 'node_modules/redis/dist/index.js', line: 93 },
      { fn: 'getCache', file: 'src/services/cache.service.ts', line: 27 },
    ];
    throw e;
  },
];

for (const bugFn of rootBugs) {
  try {
    await wrapRouteError(async () =&gt; bugFn());
  } catch (wrapped) {
    groupStore.ingest({
      name: wrapped.name,
      message: wrapped.message,
      errorObj: wrapped,
      frames: [
        { fn: 'wrapRouteError', file: 'src/middleware/wrap.ts', line: 12 },
      ],
      release: '7a4e19c',
    });
  }
}
const groupedIssues = groupStore.summary();
console.log(
  &#96;[OVER-GROUPING] distinctIssuesFrom3RootBugs=&#36;{groupedIssues.length} causesPreserved=&#36;{groupedIssues.map((i) =&gt; i.fingerprintHash).length}&#96;
);

// 2b. node_modules filtering test: same in-app crash via two different library paths must group together
const fpA = computeFingerprint({
  name: 'TypeError',
  message: 'boom',
  frames: [
    { fn: 'internalWrapper', file: 'node_modules/express/lib/layer.js', line: 95 },
    { fn: 'renderNote', file: 'src/services/notes.service.ts', line: 212 },
    { fn: 'handleGet', file: 'src/routes/notes.routes.ts', line: 44 },
  ],
});
const fpB = computeFingerprint({
  name: 'TypeError',
  message: 'boom',
  frames: [
    { fn: 'differentLib', file: 'node_modules/body-parser/index.js', line: 10 },
    { fn: 'renderNote', file: 'src/services/notes.service.ts', line: 212 },
    { fn: 'handleGet', file: 'src/routes/notes.routes.ts', line: 44 },
  ],
});
console.log(
  &#96;[IN-APP FRAMES] sameHashAcrossNodeModules=&#36;{fpA.hash === fpB.hash} parts=&#36;{JSON.stringify(fpA.parts)}&#96;
);

// 3. Explicit fingerprint overrides: force-merge + force-split with {{ default }}
const customStore = new IssueStore();
for (const endpoint of ['chat', 'embed', 'summarize']) {
  customStore.ingest({
    name: 'TimeoutError',
    message: &#96;Gateway timeout on &#36;{endpoint}&#96;,
    frames: [{ fn: &#96;call_&#36;{endpoint}&#96;, file: &#96;src/ai/&#36;{endpoint}.ts&#96;, line: 50 }],
    fingerprint: ['llm-gateway-timeout'],
    extra: { endpoint },
    release: '7a4e19c',
  });
}
for (const host of ['r2.labflow.internal', 'modelapi.vn']) {
  customStore.ingest({
    name: 'TypeError',
    message: 'fetch failed',
    frames: [{ fn: 'httpPost', file: 'src/lib/http.ts', line: 31 }],
    fingerprint: ['{{ default }}', host],
    extra: { host },
    release: '7a4e19c',
  });
}
const customSummary = customStore.summary();
const mergedGateway = customSummary.find((i) =&gt; i.count === 3);
const splitFetchCount = customSummary.filter((i) =&gt; i.title.includes('fetch failed')).length;
console.log(
  &#96;[EXPLICIT FINGERPRINT] totalIssues=&#36;{customSummary.length} mergedGatewayCount=&#36;{mergedGateway?.count ?? 0} splitFetchHosts=&#36;{splitFetchCount}&#96;
);

// 4. Quota math, client-side rate limiter, and payload normalization
const stormPerMin = computeRetryStormQuota(500, 3, 60);
const limiter = new EventRateLimiter({ maxEvents: 10, windowMs: 60_000 });
const t0 = 1_700_000_000_000;
for (let i = 0; i &lt; 50; i++) {
  limiter.allow(t0 + i * 100);
}
const deepObj = { a: { b: { c: { d: { e: 'too-deep' } } } }, huge: 'x'.repeat(500) };
const norm = normalizePayload(deepObj, { maxValueLength: 50, normalizeDepth: 3 });
const hugeClipped = typeof norm.huge === 'string' &amp;&amp; norm.huge.length &lt; 100 &amp;&amp; norm.huge.includes('[truncated]');
const depthClipped = norm?.a?.b?.c === '[Object]';

console.log(
  &#96;[QUOTA] retryStormPerMin=&#36;{stormPerMin} limiterAccepted=&#36;{limiter.accepted} limiterDropped=&#36;{limiter.dropped} hugeClipped=&#36;{hugeClipped} depthClipped=&#36;{depthClipped}&#96;
);

const checks = [
  ['over-splitting fixed: 1 issue with 25 events &amp; alert fires', splitIssues.length === 1 &amp;&amp; splitIssues[0].count === 25 &amp;&amp; alertFired],
  ['over-splitting keeps noteId/userId in structured context', Boolean(splitStore.issues.values().next().value?.sampleEvent?.extra?.noteId)],
  ['over-grouping fixed: 3 root causes produce 3 distinct issues', groupedIssues.length === 3],
  ['node_modules frames excluded &amp; in-app frames included in fingerprint', fpA.hash === fpB.hash &amp;&amp; fpA.parts.some((p) =&gt; p.includes('notes.service.ts')) &amp;&amp; !fpA.parts.join('|').includes('node_modules')],
  ['explicit force-merge collapses 3 gateway timeouts into 1 issue', mergedGateway?.count === 3],
  ['explicit {{ default }} + host splits fetch failed into 2 issues', splitFetchCount === 2],
  ['retry storm math = 90000 events/min', stormPerMin === 90000],
  ['client-side rate limiter accepts 10 and drops 40', limiter.accepted === 10 &amp;&amp; limiter.dropped === 40],
  ['normalizePayload clips huge strings and deep objects', hugeClipped &amp;&amp; depthClipped],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 2 AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/03-pii-scrubbing-audit.mjs
import fs from 'node:fs';
import { scrubEvent, setUserSafe, IssueStore } from './lib/error-kit.mjs';

const policy = JSON.parse(
  fs.readFileSync(new URL('./configs/sentry-policy.json', import.meta.url), 'utf8')
);

console.log('=== TASK 3: PII SCRUBBING AUDIT (ALL 4 DOORS + BREADCRUMBS) ===');

const SECRET_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1XzEwMSJ9.abc123signatureXYZ';
const SECRET_COOKIE = 'backend_token=sess_secret_998877';
const STUDENT_EMAIL = 'sv_cuong@fptu.edu.vn';
const STUDENT_PHONE = '0912345678';
const SECRET_PASS = 'P@ssw0rdLabFlow!';
const CLIENT_IP = '203.113.152.44';

const rawEvent = {
  name: 'Error',
  // Door 1: interpolated email in exception message
  message: &#96;No user with email &#36;{STUDENT_EMAIL} and phone &#36;{STUDENT_PHONE}&#96;,
  frames: [{ fn: 'loadUserNotes', file: 'src/services/notes.service.ts', line: 77 }],
  release: '7a4e19c',
  request: {
    method: 'POST',
    // Door 2: email in URL path + JWT token in SSE query string
    url: &#96;/api/v1/users/&#36;{STUDENT_EMAIL}/notes?token=&#36;{SECRET_JWT}&#96;,
    headers: {
      authorization: &#96;Bearer &#36;{SECRET_JWT}&#96;,
      cookie: SECRET_COOKIE,
      'content-type': 'application/json',
      'x-request-id': 'req_99aabbcc1122',
    },
    cookies: { backend_token: 'sess_secret_998877' },
    data: { title: 'Lab 7', password: SECRET_PASS, email: STUDENT_EMAIL },
    ip: CLIENT_IP,
  },
  // Door 3: custom context attached by caller
  extra: {
    statusCode: 500,
    submittedEmail: STUDENT_EMAIL,
    nested: { password: SECRET_PASS, phone: STUDENT_PHONE, noteId: 'note_42' },
  },
  // Door 4: Breadcrumbs (often forgotten!)
  breadcrumbs: [
    {
      category: 'http',
      message: &#96;GET /api/v1/ai/stream?token=&#36;{SECRET_JWT}&#96;,
      data: { url: &#96;/api/v1/ai/stream?token=&#36;{SECRET_JWT}&#96;, status: 200 },
    },
    {
      category: 'console',
      message: &#96;DEBUG login body email=&#36;{STUDENT_EMAIL} password=&#36;{SECRET_PASS}&#96;,
      data: { password: SECRET_PASS },
    },
    {
      category: 'navigation',
      message: 'Opened /courses/observability-monitoring',
    },
  ],
  user: setUserSafe('u_101'),
};

const scrubbed = scrubEvent(rawEvent, policy);
const serialized = JSON.stringify(scrubbed);

const sensitiveSamples = [
  ['JWT token', SECRET_JWT],
  ['Session cookie', 'sess_secret_998877'],
  ['Student email', STUDENT_EMAIL],
  ['Student phone', STUDENT_PHONE],
  ['Raw password', SECRET_PASS],
  ['Client IP', CLIENT_IP],
  ['Hardcoded leak email', 'leak@example.com'],
];

const leaks = sensitiveSamples.filter(([, val]) =&gt; serialized.includes(val)).map(([k]) =&gt; k);

// Verify opaque user ID accurately counts 2 distinct users across 10 events
const userStore = new IssueStore();
for (let i = 0; i &lt; 10; i++) {
  const uid = i &lt; 7 ? 'u_101' : 'u_202';
  const ev = scrubEvent(
    {
      name: 'TypeError',
      message: 'Cannot read note body',
      frames: [{ fn: 'parseBody', file: 'src/services/notes.service.ts', line: 105 }],
      release: '7a4e19c',
      user: setUserSafe(uid),
    },
    policy
  );
  userStore.ingest(ev);
}
const userSummary = userStore.summary()[0];

const hasConsoleBreadcrumb = (scrubbed.breadcrumbs || []).some((b) =&gt; b.category === 'console');
const keptNoteId = scrubbed.extra?.nested?.noteId === 'note_42';
const userOnlyId =
  scrubbed.user &amp;&amp;
  Object.keys(scrubbed.user).length === 1 &amp;&amp;
  scrubbed.user.id === 'u_101';

console.log(
  &#96;[POLICY] sendDefaultPii=&#36;{policy.sendDefaultPii} tracesSampleRate=&#36;{policy.tracesSampleRate} scrubBreadcrumbs=&#36;{policy.scrubBreadcrumbs} dropConsoleBreadcrumbs=&#36;{policy.dropConsoleBreadcrumbs}&#96;
);
console.log(&#96;[SCRUBBED URL] &#36;{scrubbed.request?.url}&#96;);
console.log(&#96;[SCRUBBED MSG] &#36;{scrubbed.message}&#96;);
console.log(
  &#96;[LEAK CHECK] leaksFound=&#36;{leaks.length} (&#36;{leaks.join(', ') || 'none'}) | consoleBreadcrumbPresent=&#36;{hasConsoleBreadcrumb} | keptSafeNoteId=&#36;{keptNoteId}&#96;
);
console.log(
  &#96;[USER ID EXCEPTION] userObject=&#36;{JSON.stringify(scrubbed.user)} | events=&#36;{userSummary.count} | affectedUsers=&#36;{userSummary.affectedUsers}&#96;
);

const checks = [
  ['policy sets sendDefaultPii: false &amp; tracesSampleRate: 0.1', policy.sendDefaultPii === false &amp;&amp; policy.tracesSampleRate === 0.1],
  ['policy enables header stripping &amp; breadcrumb scrubbing', policy.stripHeaders?.includes('authorization') &amp;&amp; policy.stripHeaders?.includes('cookie') &amp;&amp; policy.scrubBreadcrumbs === true &amp;&amp; policy.dropConsoleBreadcrumbs === true],
  ['ZERO PII leaks across entire serialized event JSON', leaks.length === 0],
  ['console breadcrumbs dropped while safe navigation breadcrumb kept', !hasConsoleBreadcrumb &amp;&amp; (scrubbed.breadcrumbs || []).some((b) =&gt; b.category === 'navigation')],
  ['safe non-PII context field (noteId) preserved', keptNoteId],
  ['setUserSafe outputs opaque { id } only &amp; counts 2 affected users across 10 events', userOnlyId &amp;&amp; userSummary.count === 10 &amp;&amp; userSummary.affectedUsers === 2],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 3 AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/04-release-sourcemap-4pillars.mjs
import fs from 'node:fs';
import {
  requestContext,
  validateReleaseTag,
  resolveMinifiedFrame,
  auditShippedArtifacts,
  IssueStore,
  handleExpressError,
  scrubEvent,
} from './lib/error-kit.mjs';

const sourcemaps = JSON.parse(
  fs.readFileSync(new URL('./data/sourcemaps.json', import.meta.url), 'utf8')
);
const policy = JSON.parse(
  fs.readFileSync(new URL('./configs/sentry-policy.json', import.meta.url), 'utf8')
);

console.log('=== TASK 4: RELEASES, SOURCE MAPS &amp; FOUR-PILLAR CORRELATION ===');

// 1. Validate release tags (reject mutable versions; accept immutable git SHA)
const tagChecks = [
  ['latest', false],
  ['main', false],
  ['1.4.0', false],
  ['a1b2c3d', true],
  ['labflow@7a4e19c', true],
];
let tagValidationOk = true;
for (const [tag, expected] of tagChecks) {
  const res = validateReleaseTag(tag);
  if (res.valid !== expected) tagValidationOk = false;
  console.log(&#96;  release="&#36;{tag}" -&gt; valid=&#36;{res.valid} (expected=&#36;{expected})&#96;);
}

// 2. Regression detection across immutable releases
const store = new IssueStore();
const baseEvent = {
  name: 'TypeError',
  message: "Cannot read property 'map' of undefined",
  frames: [{ fn: 'NoteList', file: 'src/components/notes/NoteList.tsx', line: 42 }],
  user: { id: 'u_101' },
};
const first = store.ingest({ ...baseEvent, release: 'a1b2c3d' });
store.resolve(first.fingerprintHash, 'd4e5f60');
const afterResolveStatus = store.issues.get(first.fingerprintHash).status;
store.ingest({ ...baseEvent, release: '9f8e7d6', user: { id: 'u_202' } });
const afterReappear = store.issues.get(first.fingerprintHash);
console.log(
  &#96;[REGRESSION] firstSeen=&#36;{afterReappear.firstSeenRelease} -&gt; resolvedIn=d4e5f60 (&#36;{afterResolveStatus}) -&gt; reappearedIn=&#36;{afterReappear.lastSeenRelease} -&gt; status=&#36;{afterReappear.status}&#96;
);

// 3. Source map resolution scoped by release + .map artifact leak audit
const minifiedFrame = { fn: 't', file: 'main-4f3a2b1c.js', line: 1, column: 48291 };
const decodedOld = resolveMinifiedFrame(minifiedFrame, 'a1b2c3d', sourcemaps);
const decodedNew = resolveMinifiedFrame(minifiedFrame, '9f8e7d6', sourcemaps);
console.log(
  &#96;[SOURCEMAP a1b2c3d] &#36;{decodedOld.function} (&#36;{decodedOld.file}:&#36;{decodedOld.line}:&#36;{decodedOld.column})&#96;
);
console.log(
  &#96;[SOURCEMAP 9f8e7d6] &#36;{decodedNew.function} (&#36;{decodedNew.file}:&#36;{decodedNew.line}:&#36;{decodedNew.column})&#96;
);

const dirtyBuild = [
  '.next/static/chunks/main-4f3a2b1c.js',
  '.next/static/chunks/main-4f3a2b1c.js.map',
  '.next/static/chunks/notes-9d1a.js.map',
];
const cleanBuild = ['.next/static/chunks/main-4f3a2b1c.js', '.next/static/chunks/notes-9d1a.js'];
const dirtyAudit = auditShippedArtifacts(dirtyBuild);
const cleanAudit = auditShippedArtifacts(cleanBuild);
console.log(
  &#96;[MAP CLEANUP AUDIT] dirtyClean=&#36;{dirtyAudit.clean} leakedCount=&#36;{dirtyAudit.leakedMaps.length} | afterDeleteClean=&#36;{cleanAudit.clean}&#96;
);

// 4. Four lines tying all four pillars together via AsyncLocalStorage
const logs = [];
const metrics = {};
const reqCtx = {
  requestId: 'V1StGXR8_Z5j',
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
};

const httpResult = requestContext.run(reqCtx, () =&gt; {
  const crash = new TypeError("Cannot read properties of undefined (reading 'id')");
  crash.statusCode = 500;
  return handleExpressError(
    crash,
    {
      method: 'GET',
      path: '/api/v1/notes',
      originalUrl: '/api/v1/notes?token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig',
      headers: { authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig' },
      userId: 'u_303',
      breadcrumbs: [],
    },
    {
      logger: logs,
      metrics,
      captureFn: (err, payload) =&gt; {
        const clean = scrubEvent(
          {
            name: err.name,
            message: err.message,
            frames: [{ fn: 'listNotes', file: 'src/services/notes.service.ts', line: 212 }],
            release: '9f8e7d6',
            ...payload,
          },
          policy
        );
        return store.ingest(clean).eventId;
      },
    }
  );
});

const errorLog = logs[0];
const linkedEvent = errorLog?.sentryEventId ? store.eventsById.get(errorLog.sentryEventId) : null;
const roundTripOk =
  httpResult.body.requestId === reqCtx.requestId &amp;&amp;
  errorLog?.requestId === reqCtx.requestId &amp;&amp;
  errorLog?.traceId === reqCtx.traceId &amp;&amp;
  Boolean(errorLog?.sentryEventId) &amp;&amp;
  linkedEvent?.tags?.request_id === reqCtx.requestId &amp;&amp;
  linkedEvent?.tags?.trace_id === reqCtx.traceId;

console.log(&#96;[USER RESPONSE] &#36;{JSON.stringify(httpResult.body)}&#96;);
console.log(
  &#96;[4-PILLAR LINK] log.requestId=&#36;{errorLog?.requestId} log.sentryEventId=&#36;{errorLog?.sentryEventId} event.tags=&#36;{JSON.stringify(linkedEvent?.tags ?? {})}&#96;
);

const checks = [
  ['immutable git SHA release tag validator passes all 5 cases', tagValidationOk],
  ['reappearance in newer release 9f8e7d6 triggers REGRESSED status', afterReappear.status === 'REGRESSED'],
  ['release a1b2c3d source map resolves to NoteList.tsx:42:18 (not overwritten!)', decodedOld.file === 'src/components/notes/NoteList.tsx' &amp;&amp; decodedOld.line === 42],
  ['release 9f8e7d6 source map resolves to LabSlotPicker.tsx:117:9', decodedNew.file === 'src/components/bookings/LabSlotPicker.tsx' &amp;&amp; decodedNew.line === 117],
  ['shipped artifact audit flags 2 leaked .map files and passes clean build', !dirtyAudit.clean &amp;&amp; dirtyAudit.leakedMaps.length === 2 &amp;&amp; cleanAudit.clean],
  ['4-pillar round-trip: user response -&gt; log -&gt; sentryEventId -&gt; request_id + trace_id tags', roundTripOk],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 4 AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/05-vendor-neutral-and-skip.mjs
import { parseDsn, decideErrorBackend } from './lib/error-kit.mjs';

console.log('=== TASK 5A: VENDOR-NEUTRAL DSN &amp; VPS HOSTING DECISION ===');

// 1. Parse empty DSN (no-op), Sentry Cloud DSN, and self-hosted GlitchTip DSN
const dsnEmpty = parseDsn('');
const dsnWhitespace = parseDsn('   ');
const dsnSentry = parseDsn('https://pub_9a8b7c@o123456.ingest.sentry.io/7891011');
const dsnGlitchtip = parseDsn('http://pub_labflow@127.0.0.1:19549/1');

console.log(&#96;[DSN EMPTY]     enabled=&#36;{dsnEmpty.enabled} mode=&#36;{dsnEmpty.mode} url=&#36;{dsnEmpty.envelopeUrl}&#96;);
console.log(&#96;[DSN SENTRY]    enabled=&#36;{dsnSentry.enabled} host=&#36;{dsnSentry.host} url=&#36;{dsnSentry.envelopeUrl}&#96;);
console.log(&#96;[DSN GLITCHTIP] enabled=&#36;{dsnGlitchtip.enabled} host=&#36;{dsnGlitchtip.host} url=&#36;{dsnGlitchtip.envelopeUrl}&#96;);

let invalidRejected = false;
try {
  parseDsn('https://missing-key.example.com/1');
} catch {
  invalidRejected = true;
}
console.log(&#96;[DSN INVALID]   rejected=&#36;{invalidRejected}&#96;);

// 2. Self-host vs Managed decision matrix (Lesson 7.5)
const scenarios = [
  {
    name: 'LabFlow / cuongthai.com single 6 GB VPS (shared disk, ~600 5xx/month)',
    profile: {
      vpsRamGb: 6,
      sharedDiskWithDb: true,
      separateMonitoringHardware: false,
      dataResidencyRequired: false,
      monthlyEvents: 600,
    },
    expected: 'managed_free_tier',
  },
  {
    name: 'Fintech team with separate monitoring box &amp; strict VN data residency',
    profile: {
      vpsRamGb: 32,
      sharedDiskWithDb: false,
      separateMonitoringHardware: true,
      dataResidencyRequired: true,
      monthlyEvents: 12000,
    },
    expected: 'self_hosted_glitchtip',
  },
  {
    name: 'High-traffic API (200k events/month) on separate monitoring server',
    profile: {
      vpsRamGb: 16,
      sharedDiskWithDb: false,
      separateMonitoringHardware: true,
      dataResidencyRequired: false,
      monthlyEvents: 200000,
    },
    expected: 'self_hosted_glitchtip',
  },
  {
    name: 'Small VPS that suddenly requires strict data residency',
    profile: {
      vpsRamGb: 6,
      sharedDiskWithDb: true,
      separateMonitoringHardware: false,
      dataResidencyRequired: true,
      monthlyEvents: 2000,
    },
    expected: 'provision_separate_host_for_glitchtip',
  },
];

let decisionsOk = true;
for (const sc of scenarios) {
  const res = decideErrorBackend(sc.profile);
  const ok = res.choice === sc.expected;
  if (!ok) decisionsOk = false;
  console.log(&#96;  [&#36;{ok ? 'OK' : 'BAD'}] &#36;{sc.name} -&gt; &#36;{res.choice} (expected &#36;{sc.expected})&#96;);
}

const checks = [
  ['empty &amp; whitespace DSN activate no-op transport (enabled=false)', dsnEmpty.enabled === false &amp;&amp; dsnEmpty.mode === 'noop' &amp;&amp; dsnWhitespace.enabled === false],
  ['Sentry Cloud DSN builds /api/7891011/envelope/', dsnSentry.enabled === true &amp;&amp; dsnSentry.envelopeUrl === 'https://o123456.ingest.sentry.io/api/7891011/envelope/' &amp;&amp; dsnSentry.publicKey === 'pub_9a8b7c'],
  ['GlitchTip DSN builds http://127.0.0.1:19549/api/1/envelope/', dsnGlitchtip.enabled === true &amp;&amp; dsnGlitchtip.envelopeUrl === 'http://127.0.0.1:19549/api/1/envelope/' &amp;&amp; dsnGlitchtip.publicKey === 'pub_labflow'],
  ['malformed DSN without publicKey throws error', invalidRejected],
  ['all 4 hosting decision scenarios match Lesson 7.5 rules', decisionsOk],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 5A AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/05-ci-honest-skip.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDsn, mapPrismaError } from './lib/error-kit.mjs';

/**
 * Simulated offline check for the CV fabrication guard (Lesson 7.5):
 * rejects any AI suggestion that claims a metric number without &#96;needsUserInput: true&#96;
 * when the original CV had zero numbers.
 */
function checkFabricationGuard(cvHasNumbers, suggestedFix) {
  const claimsNumber = /&#92;b&#92;d+%|&#92;b&#92;d+&#92;s*(users|requests|projects|ms|months)&#92;b/i.test(
    suggestedFix.text
  );
  if (!cvHasNumbers &amp;&amp; claimsNumber &amp;&amp; !suggestedFix.needsUserInput) {
    return { fabricated: true };
  }
  return { fabricated: false };
}

test('offline: Prisma P2002 maps to 409 without leaking table names', () =&gt; {
  const mapped = mapPrismaError({
    code: 'P2002',
    message: 'Unique constraint failed on (&#96;users&#96;.&#96;email&#96;)',
  });
  assert.equal(mapped.statusCode, 409);
  assert.equal(mapped.message.includes('users'), false);
});

test('offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI', () =&gt; {
  const parsed = parseDsn(process.env.SENTRY_DSN || '');
  if (!process.env.SENTRY_DSN) {
    assert.equal(parsed.enabled, false);
    assert.equal(parsed.mode, 'noop');
  } else {
    assert.equal(parsed.enabled, true);
  }
});

/**
 * Live AI fabrication test (models cuongthai.com's dormant CV critique test from Lesson 7.5).
 *
 * TODO (Task 5B):
 * Right now this test FAILS CI whenever AI_GATEWAY_KEY is missing (red CI!).
 * Fix it so that when !process.env.AI_GATEWAY_KEY:
 *   - call &#96;t.skip('SKIPPED: AI_GATEWAY_KEY missing (dormant by decision — see quyet-dinh-tat-kiem.md)')&#96;
 *   - &#96;return;&#96; cleanly so &#96;node --test&#96; reports SKIP and exits 0 (honest green CI)!
 * When AI_GATEWAY_KEY IS set, run the assertion below to verify fabrication detection works.
 */
test('live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set', (t) =&gt; {
  const apiKey = process.env.AI_GATEWAY_KEY;
  // BUG: throws and turns CI red when secret is intentionally removed!
  if (!apiKey) {
    throw new Error('HTTP 403: Missing AI_GATEWAY_KEY secret');
  }

  // Simulated gateway response check when key is provided
  const badFix = {
    text: 'Improved API latency by 45% for 10000 users',
    needsUserInput: false,
  };
  const goodFix = {
    text: 'Improved API latency by [X]% (ask candidate for measured metric)',
    needsUserInput: true,
  };
  assert.equal(checkFabricationGuard(false, badFix).fabricated, true);
  assert.equal(checkFabricationGuard(false, goodFix).fabricated, false);
});
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/06-audit-and-decision.mjs
import fs from 'node:fs';

console.log('=== TASK 6A: OPERATIONAL DECISION &amp; CHAPTER 7 WORKSHEET AUDIT ===');

const raw = fs.readFileSync(new URL('./quyet-dinh-tat-kiem.md', import.meta.url), 'utf8');
const sections = raw.split(/^##&#92;s+/m).slice(1);

const rules = [
  {
    id: 1,
    name: 'Four lenses &amp; grouping value (7.1)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(gom nh[oó]m|group)/i.test(s) &amp;&amp;
      /(first[- ]?seen|th[aấ]y l[aầ]n [dđ][aầ]u|t[aá]i ph[aá]t|regress|ng[uư][oờ]i d[uù]ng|users)/i.test(s),
  },
  {
    id: 2,
    name: '5xx-only + Prisma mapping + silent catch (7.1)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /P2002/i.test(s) &amp;&amp;
      /409/i.test(s) &amp;&amp;
      /(b[aả]o m[aậ]t|security|b[aả]ng|table)/i.test(s) &amp;&amp;
      /(t[ií]n hi[eệ]u|signal|ti[eế]ng [oồ]n|noise|nu[oố]t|swallow|catch)/i.test(s),
  },
  {
    id: 3,
    name: 'Over-splitting vs over-grouping + setFingerprint (7.2)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(cause|ES2022)/i.test(s) &amp;&amp;
      /(fingerprint|&#92;{&#92;{&#92;s*default&#92;s*&#92;}&#92;})/i.test(s) &amp;&amp;
      /(ch[eẻ]|split|n[oộ]i suy|interpolat)/i.test(s),
  },
  {
    id: 4,
    name: 'Four PII leak doors + opaque user.id exception (7.3)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(breadcrumb)/i.test(s) &amp;&amp;
      /(message|th[oô]ng [dđ]i[eệ]p)/i.test(s) &amp;&amp;
      /(url|[dđ][uư][oờ]ng d[aẫ]n)/i.test(s) &amp;&amp;
      /(user&#92;.id|setUser|m[oờ] [dđ][uụ]c|opaque)/i.test(s),
  },
  {
    id: 5,
    name: 'Immutable git SHA release + delete .map files (7.4)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(sha|git rev-parse)/i.test(s) &amp;&amp;
      /(&#92;.map|source&#92;s*map)/i.test(s) &amp;&amp;
      /(xo[aá]|delete|g[oỡ]|remove|c[oô]ng khai|public)/i.test(s),
  },
  {
    id: 6,
    name: 'Four-pillar round-trip from user screenshot (7.4)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /request_?id/i.test(s) &amp;&amp;
      /trace_?id/i.test(s) &amp;&amp;
      /sentryEventId/i.test(s),
  },
  {
    id: 7,
    name: 'GlitchTip self-host vs managed free tier on 6 GB VPS (7.5)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(1&#92;s*GB|512&#92;s*M|RAM)/i.test(s) &amp;&amp;
      /(glitchtip)/i.test(s) &amp;&amp;
      /(5&#92;.?000|5k|mi[eễ]n ph[ií]|free tier|managed|d[iị]ch v[uụ])/i.test(s),
  },
  {
    id: 8,
    name: '4-field Intentional Disable Decision Record (WHY/COST/FALLBACK/RE-ENABLE)',
    test: (s) =&gt;
      !/TODO/i.test(s) &amp;&amp;
      /WHY/i.test(s) &amp;&amp;
      /COST/i.test(s) &amp;&amp;
      /FALLBACK/i.test(s) &amp;&amp;
      /RE-ENABLE/i.test(s) &amp;&amp;
      /(eval:cv-fabrication|SKIP|b[oỏ] qua|t[ií]n d[uụ]ng|credit|AI_GATEWAY_KEY)/i.test(s),
  },
];

let passed = 0;
for (const rule of rules) {
  const sec = sections[rule.id - 1] || '';
  const ok = sec.trim().length &gt; 60 &amp;&amp; rule.test(sec);
  if (ok) passed++;
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - #&#36;{rule.id} &#36;{rule.name}&#96;);
}

console.log(&#96;[WORKSHEET SCORE] &#36;{passed}/&#36;{rules.length}&#96;);
console.log(&#96;TASK 6A AUDIT : &#36;{passed === rules.length ? 'PASS' : &#96;FAIL (&#36;{rules.length - passed} entries incomplete)&#96;}&#96;);
process.exit(passed === rules.length ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/serve-error-demo.mjs
import http from 'node:http';
import fs from 'node:fs';
import {
  requestContext,
  parseDsn,
  scrubEvent,
  IssueStore,
  handleExpressError,
} from './lib/error-kit.mjs';

const API_PORT = 19548;
const GLITCHTIP_PORT = 19549;
const RELEASE_SHA = '7a4e19c';

const policy = JSON.parse(
  fs.readFileSync(new URL('./configs/sentry-policy.json', import.meta.url), 'utf8')
);

console.log('=== TASK 6B: LIVE VENDOR-NEUTRAL ENVELOPE DEMO (LABFLOW :19548 -&gt; MINI-GLITCHTIP :19549) ===');

// Safety timeout so the demo can never hang
const killTimer = setTimeout(() =&gt; {
  console.error('Demo timeout reached (15s)');
  process.exit(2);
}, 15_000);
killTimer.unref();

// 1. Mini GlitchTip-compatible envelope server on 127.0.0.1:19549
const issueStore = new IssueStore();
let envelopesReceived = 0;
let rawEnvelopeBytes = 0;
let lastRawPayload = '';

const glitchtipServer = http.createServer((req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; /^&#92;/api&#92;/&#92;d+&#92;/envelope&#92;/$/.test(req.url || '')) {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; {
      const bodyStr = Buffer.concat(chunks).toString('utf8');
      rawEnvelopeBytes += Buffer.byteLength(bodyStr);
      lastRawPayload = bodyStr;
      envelopesReceived++;
      // Sentry envelope format: newline-delimited JSON (header &#92;n item-header &#92;n item-payload)
      const lines = bodyStr.trim().split('&#92;n');
      const event = JSON.parse(lines[2]);
      const result = issueStore.ingest(event);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id: result.eventId }));
    });
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

// 2. Mini LabFlow API on 127.0.0.1:19548 (identical app code for Phase A &amp; Phase B — only DSN changes!)
let activeDsn = '';
const appLogs = [];
const appMetrics = {};
const pendingDispatches = [];

function createAppServer() {
  return http.createServer((req, res) =&gt; {
    const urlObj = new URL(req.url, &#96;http://127.0.0.1:&#36;{API_PORT}&#96;);
    const reqId = req.headers['x-request-id'] || 'req_fallback';
    const traceparent = String(req.headers['traceparent'] || '');
    const traceId = traceparent.split('-')[1] || '00000000000000000000000000000000';
    const userId = req.headers['x-user-id'] || null;

    requestContext.run({ requestId: String(reqId), traceId }, () =&gt; {
      let err = null;
      if (urlObj.pathname === '/api/v1/missing') {
        err = new Error('Note not found');
        err.statusCode = 404;
      } else if (urlObj.pathname === '/api/v1/register-dup') {
        err = new Error('Unique constraint failed on (&#96;users&#96;.&#96;email&#96;)');
        err.code = 'P2002';
      } else if (urlObj.pathname.startsWith('/api/v1/users/')) {
        err = new TypeError("Cannot read properties of undefined (reading 'id')");
        err.statusCode = 500;
      }

      if (!err) {
        res.writeHead(200, { 'content-type': 'application/json', 'x-request-id': String(reqId) });
        res.end(JSON.stringify({ ok: true }));
        return;
      }

      const dsnInfo = parseDsn(activeDsn);
      const result = handleExpressError(
        err,
        {
          method: req.method,
          path: urlObj.pathname,
          originalUrl: req.url,
          headers: req.headers,
          cookies: { backend_token: 'sess_live_secret_8899' },
          body: { password: 'LiveSecretPassword!' },
          ip: '203.113.152.99',
          userId,
          breadcrumbs: [
            {
              category: 'http',
              message: &#96;GET /api/v1/ai/stream?token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.liveSig&#96;,
              data: { url: &#96;/api/v1/ai/stream?token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.liveSig&#96; },
            },
            {
              category: 'console',
              message: 'DEBUG password=LiveSecretPassword!',
            },
          ],
        },
        {
          logger: appLogs,
          metrics: appMetrics,
          captureFn: (caughtErr, payload) =&gt; {
            if (!dsnInfo.enabled) return null; // No-op transport!
            const eventId = &#96;evt_&#36;{String(pendingDispatches.length + 1).padStart(4, '0')}&#96;;
            const cleanEvent = scrubEvent(
              {
                eventId,
                name: caughtErr.name,
                message: caughtErr.message,
                frames: [{ fn: 'loadUserNotes', file: 'src/services/notes.service.ts', line: 212 }],
                release: RELEASE_SHA,
                ...payload,
              },
              policy
            );
            const envelope =
              JSON.stringify({ event_id: eventId, dsn: activeDsn }) +
              '&#92;n' +
              JSON.stringify({ type: 'event' }) +
              '&#92;n' +
              JSON.stringify(cleanEvent) +
              '&#92;n';

            const p = fetch(dsnInfo.envelopeUrl, {
              method: 'POST',
              headers: {
                'content-type': 'application/x-sentry-envelope',
                'x-sentry-auth': &#96;Sentry sentry_key=&#36;{dsnInfo.publicKey}&#96;,
              },
              body: envelope,
            }).then((r) =&gt; r.text());
            pendingDispatches.push(p);
            return eventId;
          },
        }
      );

      res.writeHead(result.statusCode, {
        'content-type': 'application/json',
        'x-request-id': String(reqId),
      });
      res.end(JSON.stringify(result.body));
    });
  });
}

const apiServer = createAppServer();

await new Promise((r) =&gt; glitchtipServer.listen(GLITCHTIP_PORT, '127.0.0.1', r));
await new Promise((r) =&gt; apiServer.listen(API_PORT, '127.0.0.1', r));

try {
  // PHASE A: SENTRY_DSN="" (No-op transport)
  activeDsn = '';
  const rNoop = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/api/v1/users/sv_cuong@fptu.edu.vn/notes&#96;, {
    headers: {
      'x-request-id': 'req_noop_0001',
      traceparent: '00-11111111111111111111111111111111-aaaaaaaaaaaaaaaa-01',
      'x-user-id': 'u_101',
    },
  });
  const bodyNoop = await rNoop.json();
  await Promise.all(pendingDispatches);
  console.log(
    &#96;[PHASE A: NO-OP DSN=""] httpStatus=&#36;{rNoop.status} requestId=&#36;{bodyNoop.requestId} envelopesReceived=&#36;{envelopesReceived}&#96;
  );

  // PHASE B: Switch SENTRY_DSN to local GlitchTip receiver — ZERO app code changed!
  activeDsn = &#96;http://pub_labflow@127.0.0.1:&#36;{GLITCHTIP_PORT}/1&#96;;

  // 1) 404 &amp; Prisma P2002 (409) must NOT send envelopes
  const r404 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/api/v1/missing&#96;, {
    headers: { 'x-request-id': 'req_404_0002' },
  });
  const rP2002 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/api/v1/register-dup&#96;, {
    headers: { 'x-request-id': 'req_409_0003' },
  });
  const p2002Body = await rP2002.json();
  await Promise.all(pendingDispatches);
  console.log(
    &#96;[PHASE B: 4XX FILTER]   404=&#36;{r404.status} P2002=&#36;{rP2002.status} ("&#36;{p2002Body.message}") envelopesReceived=&#36;{envelopesReceived}&#96;
  );

  // 2) Three real 500 crashes from 2 distinct users with PII headers, cookie, URL email, and W3C traceparent
  const crashCalls = [
    { reqId: 'V1StGXR8_001', traceId: '4bf92f3577b34da6a3ce929d0e0e4701', userId: 'u_101' },
    { reqId: 'V1StGXR8_002', traceId: '4bf92f3577b34da6a3ce929d0e0e4702', userId: 'u_101' },
    { reqId: 'V1StGXR8_003', traceId: '4bf92f3577b34da6a3ce929d0e0e4703', userId: 'u_202' },
  ];

  let lastCrashBody = null;
  for (const c of crashCalls) {
    const resp = await fetch(
      &#96;http://127.0.0.1:&#36;{API_PORT}/api/v1/users/sv_cuong@fptu.edu.vn/notes?token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.liveSig&#96;,
      {
        headers: {
          'x-request-id': c.reqId,
          traceparent: &#96;00-&#36;{c.traceId}-bbbbbbbbbbbbbbbb-01&#96;,
          authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.liveSig',
          cookie: 'backend_token=sess_live_secret_8899',
          'x-user-id': c.userId,
        },
      }
    );
    lastCrashBody = await resp.json();
  }
  await Promise.all(pendingDispatches);

  const summary = issueStore.summary();
  const top = summary[0];
  const piiClean =
    !/sv_cuong@fptu&#92;.edu&#92;.vn|liveSig|sess_live_secret_8899|LiveSecretPassword!|203&#92;.113&#92;.152&#92;.99/.test(
      lastRawPayload
    );
  const lastLog = appLogs[appLogs.length - 1];

  console.log(
    &#96;[PHASE B: ENVELOPES]    received=&#36;{envelopesReceived} totalBytes=&#36;{rawEnvelopeBytes} groupedIssues=&#36;{summary.length}&#96;
  );
  console.log(
    &#96;[PHASE B: ISSUE #1]     title="&#36;{top?.title}" count=&#36;{top?.count} affectedUsers=&#36;{top?.affectedUsers} release=&#36;{top?.firstSeenRelease} tags=&#36;{JSON.stringify(top?.lastTags)}&#96;
  );
  console.log(
    &#96;[PHASE B: 4-PILLAR LOG] response.requestId=&#36;{lastCrashBody?.requestId} log.requestId=&#36;{lastLog?.requestId} log.traceId=&#36;{lastLog?.traceId} log.sentryEventId=&#36;{lastLog?.sentryEventId} piiClean=&#36;{piiClean}&#96;
  );

  const checks = [
    ['Phase A no-op sent 0 envelopes &amp; returned requestId', bodyNoop.requestId === 'req_noop_0001'],
    ['Phase B mapped Prisma P2002 -&gt; 409 without sending envelope', rP2002.status === 409 &amp;&amp; !p2002Body.message.includes('users')],
    ['Phase B sent exactly 3 envelopes grouped into 1 issue', envelopesReceived === 3 &amp;&amp; summary.length === 1 &amp;&amp; top?.count === 3],
    ['Phase B tracked 2 affected users with release 7a4e19c', top?.affectedUsers === 2 &amp;&amp; top?.firstSeenRelease === RELEASE_SHA],
    ['Phase B preserved request_id &amp; trace_id on both issue tags and error log', top?.lastTags?.request_id === 'V1StGXR8_003' &amp;&amp; top?.lastTags?.trace_id === '4bf92f3577b34da6a3ce929d0e0e4703' &amp;&amp; lastLog?.sentryEventId === 'evt_0003'],
    ['Phase B zero PII leaked inside wire envelope payload', piiClean],
  ];

  let failed = 0;
  for (const [label, ok] of checks) {
    console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
    if (!ok) failed++;
  }

  console.log(&#96;TASK 6B AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
  process.exitCode = failed === 0 ? 0 : 1;
} finally {
  apiServer.close();
  glitchtipServer.close();
  clearTimeout(killTimer);
}
EOF</code></pre>
<p>Enter the folder to start working:</p>
<pre><code class="language-bash">cd obs-lab-7</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Triage errors across four lenses, map Prisma codes &amp; fix the silent catch (Lesson 7.1)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-1-loi-khong-phai-log">Lesson 7.1</a> explains why error tracking is a separate pillar — grouping turns 4,120 identical occurrences into one actionable issue — and why sending 4xx noise or raw Prisma 500s destroys both dashboard trust and database privacy. It also exposes the classic silent <code>catch (err) { logger.error(...); }</code> trap that hides real bugs forever.</p>
<p>First, run the starter script to observe the broken baseline (all 12 events reported, 3 Prisma table names leaked, silent catch hides the invariant violation):</p>
<pre><code class="language-bash">node 01-triage-and-prisma-map.mjs</code></pre>
<div class="out">=== TASK 1: ERROR TRIAGE, PRISMA MAPPING &amp; SILENT CATCH ===
[4 LENSES] events=4120/day | metric=1 counter series | logs=4309 KB (1071 B/line) | traces@1%=41 | errorTracker=1 grouped issue
  ev-01 | status=400 | report=true  | metric=-                              | msg="Invalid roomId format"
  ev-02 | status=401 | report=true  | metric=-                              | msg="Token expired"
  ev-03 | status=404 | report=true  | metric=-                              | msg="Note not found"
  ev-04 | status=500 | report=true  | metric=-                              | msg="Unique constraint failed on the fields: (&#96;users&#96;.&#96;email&#96;)"
  ev-05 | status=500 | report=true  | metric=-                              | msg="An operation failed because it depends on one or more records in table &#96;lab_bookings&#96;"
  ev-06 | status=500 | report=true  | metric=-                              | msg="Foreign key constraint failed on &#96;equipment_loans_room_id_fkey&#96;"
  ev-07 | status=500 | report=true  | metric=-                              | msg="aborted"
  ev-08 | status=500 | report=true  | metric=-                              | msg="This operation was aborted"
  ev-09 | status=503 | report=true  | metric=-                              | msg="Temporary timeout on attempt 1"
  ev-10 | status=503 | report=true  | metric=-                              | msg="Primary gateway returned 503"
  ev-11 | status=500 | report=true  | metric=-                              | msg="Cannot read properties of undefined (reading 'id')"
  ev-12 | status=200 | report=true  | metric=-                              | msg="Booking slot count became negative (-1)"
[TRIAGE SUMMARY] reported=12 ignored4xx=0 ignoredDisconnectOrAbort=0 metricOnly=0 leakedInternals=3
[SILENT CATCH] recoverableMetric=0 reportedInvariants=0 metrics={}
  FAIL - reported === 2 (500 + invariant)
  FAIL - ignored4xx === 6 (3x 4xx + 3x Prisma mapped)
  FAIL - ignoredDisconnectOrAbort === 2 (ECONNRESET + AbortError)
  FAIL - metricOnly === 2 (retry succeeded + LLM 503 fallback)
  FAIL - leakedInternals === 0
  FAIL - recoverableCount === 1
  FAIL - reportedInvariants === 1
TASK 1 AUDIT : FAIL (7 checks failed)</div>
<p><strong>Part 1A — Read the four lenses (before editing code):</strong> inspect the <code>[4 LENSES]</code> line printed above for 4,120 identical <code>TypeError</code> events per day (<code>metric=1 counter series | logs=4309 KB (1071 B/line) | traces@1%=41 | errorTracker=1 grouped issue</code>) and answer these three questions in your notes (you will reuse them in Section 1 of <code>quyet-dinh-tat-kiem.md</code>, and can check your answers against the model answer in <strong>Reference solution</strong>):</p>
<ol>
  <li>Which of the four lenses tells you <strong>how many distinct users</strong> were hit by those 4,120 failures (one user hitting retry 4,120 times vs. 4,120 users blocked), and why can a Prometheus counter not answer that?</li>
  <li>Which lens tells you <strong>which release</strong> first introduced the bug (and automatically flags a regression if a resolved bug returns in a later deploy), and why do 1%-sampled traces (<code>41</code> traces/day) not replace it?</li>
  <li>At <code>1,071 B/line</code>, one repeating bug already costs <code>4,309 KB/day</code> in raw logs (~129 MB/month); if a real Express + Prisma stack trace is ~2 KB/line, roughly how much log volume does it burn in 30 days — and once Error Tracking identifies the issue, what unique job do Logs and Traces still perform during debugging?</li>
</ol>
<p><strong>Part 1B — What to implement in <code>lib/error-kit.mjs</code>:</strong></p>
<ol>
  <li><code>mapPrismaError(err)</code>: if <code>err.statusCode</code> exists, return <code>{ statusCode: err.statusCode, message: err.message }</code>. Otherwise, if <code>typeof err.code === &#39;string&#39;</code> matches <code>/^P&#92;d{4}$/</code>, map <code>P2002</code> → <code>409</code> (<code>&#39;Gia tri da ton tai&#39;</code>), <code>P2025</code> → <code>404</code> (<code>&#39;Khong tim thay du lieu&#39;</code>), and any other <code>Pxxxx</code> → <code>400</code> (<code>&#39;Yeu cau khong hop le&#39;</code>). Fallback: <code>{ statusCode: 500, message: &#39;Loi he thong&#39; }</code>.</li>
  <li><code>shouldReportToErrorTracker(err, mappedStatus)</code>: return <code>report: true</code> immediately for <code>err.invariantViolation === true</code> or <code>err.unhandled === true</code>. Return <code>report: false</code> for client disconnects (<code>ECONNRESET</code>, <code>ERR_STREAM_PREMATURE_CLOSE</code>), <code>AbortError</code>, retried-and-succeeded calls (with <code>recordMetric: &#39;upstream_retry_recovered_total&#39;</code>), fallback-handled 503s (with <code>recordMetric: &#39;llm_fallback_total&#39;</code>), and all <code>4xx</code>. Return <code>report: true</code> for <code>mappedStatus &gt;= 500</code>.</li>
  <li><code>processThumbnailSafely(taskFn, { metrics, logger, onReport })</code>: when <code>err.invariantViolation || !err.recoverable</code>, call <code>onReport(err)</code> and return <code>{ ok: false, recovered: false }</code>. Only when <code>err.recoverable === true</code> should you continue — and you MUST increment <code>metrics.recoverableErrors[kind]</code> and log a warning explaining why continuing is safe.</li>
</ol>
<p>Re-run <code>node 01-triage-and-prisma-map.mjs</code> and verify your output matches:</p>
<div class="out">=== TASK 1: ERROR TRIAGE, PRISMA MAPPING &amp; SILENT CATCH ===
[4 LENSES] events=4120/day | metric=1 counter series | logs=4309 KB (1071 B/line) | traces@1%=41 | errorTracker=1 grouped issue
  ev-01 | status=400 | report=false | metric=-                              | msg="Invalid roomId format"
  ev-02 | status=401 | report=false | metric=-                              | msg="Token expired"
  ev-03 | status=404 | report=false | metric=-                              | msg="Note not found"
  ev-04 | status=409 | report=false | metric=-                              | msg="Gia tri da ton tai"
  ev-05 | status=404 | report=false | metric=-                              | msg="Khong tim thay du lieu"
  ev-06 | status=400 | report=false | metric=-                              | msg="Yeu cau khong hop le"
  ev-07 | status=500 | report=false | metric=-                              | msg="Loi he thong"
  ev-08 | status=500 | report=false | metric=-                              | msg="Loi he thong"
  ev-09 | status=503 | report=false | metric=upstream_retry_recovered_total | msg="Temporary timeout on attempt 1"
  ev-10 | status=503 | report=false | metric=llm_fallback_total             | msg="Primary gateway returned 503"
  ev-11 | status=500 | report=true  | metric=-                              | msg="Cannot read properties of undefined (reading 'id')"
  ev-12 | status=200 | report=true  | metric=-                              | msg="Booking slot count became negative (-1)"
[TRIAGE SUMMARY] reported=2 ignored4xx=6 ignoredDisconnectOrAbort=2 metricOnly=2 leakedInternals=0
[SILENT CATCH] recoverableMetric=1 reportedInvariants=1 metrics={"upstream_retry_recovered_total":1,"llm_fallback_total":1}
  PASS - reported === 2 (500 + invariant)
  PASS - ignored4xx === 6 (3x 4xx + 3x Prisma mapped)
  PASS - ignoredDisconnectOrAbort === 2 (ECONNRESET + AbortError)
  PASS - metricOnly === 2 (retry succeeded + LLM 503 fallback)
  PASS - leakedInternals === 0
  PASS - recoverableCount === 1
  PASS - reportedInvariants === 1
TASK 1 AUDIT : PASS</div>
<p><strong>Done when:</strong> you have answered the three four-lens questions above (and verified them against the model answer), <code>TASK 1 AUDIT : PASS</code> prints with exit code <code>0</code>, <code>reported=2</code>, <code>ignored4xx=6</code>, <code>leakedInternals=0</code>, and both branches of <code>processThumbnailSafely</code> are verified.</p>

<h4>Task 2 — Bug-hunting &amp; fix: over-splitting, over-grouping (Error.cause), fingerprints &amp; quota guard (Lesson 7.2)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-2-gom-nhom">Lesson 7.2</a> shows that an error tracker fails in two opposite ways — splitting one bug into thousands of 1-event issues or lumping unrelated bugs into one 90,000-event bucket — while retry loops silently destroy monthly event quotas.</p>
<p>Run the starter script first to see all four grouping &amp; quota bugs in action:</p>
<pre><code class="language-bash">node 02-grouping-and-quota.mjs</code></pre>
<div class="out">=== TASK 2: GROUPING, FINGERPRINTS, ERROR.CAUSE &amp; QUOTA ===
[OVER-SPLITTING] issues=25 topCount=1 alertFired(&gt;=10)=false hasContext=false
[OVER-GROUPING] distinctIssuesFrom3RootBugs=1 causesPreserved=1
[IN-APP FRAMES] sameHashAcrossNodeModules=true parts=["TypeError","boom"]
[EXPLICIT FINGERPRINT] totalIssues=4 mergedGatewayCount=0 splitFetchHosts=1
[QUOTA] retryStormPerMin=0 limiterAccepted=50 limiterDropped=0 hugeClipped=false depthClipped=false
  FAIL - over-splitting fixed: 1 issue with 25 events &amp; alert fires
  FAIL - over-splitting keeps noteId/userId in structured context
  FAIL - over-grouping fixed: 3 root causes produce 3 distinct issues
  FAIL - node_modules frames excluded &amp; in-app frames included in fingerprint
  FAIL - explicit force-merge collapses 3 gateway timeouts into 1 issue
  FAIL - explicit {{ default }} + host splits fetch failed into 2 issues
  FAIL - retry storm math = 90000 events/min
  FAIL - client-side rate limiter accepts 10 and drops 40
  FAIL - normalizePayload clips huge strings and deep objects
TASK 2 AUDIT : FAIL (9 checks failed)</div>
<p><strong>What to fix in <code>lib/error-kit.mjs</code>:</strong></p>
<ol>
  <li><strong>Fix over-splitting in <code>buildNoteLookupError(noteId, userId)</code>:</strong> use the stable message <code>&#39;Note lookup failed&#39;</code> and attach <code>err.context = { noteId, userId }</code> so all 25 users group into 1 issue that triggers the alert threshold (<code>&gt;= 10</code>) while keeping IDs searchable.</li>
  <li><strong>Fix over-grouping in <code>wrapRouteError(fn)</code> &amp; <code>unwrapRootCause(err)</code>:</strong> rethrow <code>new Error(&#39;Request failed&#39;, { cause: e })</code> (ES2022 standard) and implement <code>unwrapRootCause(err)</code> to walk <code>cur.cause</code> down to the innermost root cause (with a cycle-safe <code>Set</code>).</li>
  <li><strong>Fix <code>computeFingerprint(event)</code>:</strong> unwrap the root cause, filter stack frames to keep ONLY in-app frames (drop paths containing <code>node_modules</code> or starting with <code>node:</code>), build <code>defaultParts</code> as <code>[rootName, ...top2InAppFrames]</code> (falling back to <code>[rootName, rootMsg]</code> only when zero in-app frames exist), expand <code>&#39;{{ default }}&#39;</code> when <code>event.fingerprint</code> is supplied, and SHA-256 hash <code>parts.join(&#39;|&#39;)</code> (first 16 hex chars).</li>
  <li><strong>Guard your quota:</strong> implement <code>computeRetryStormQuota(rps, retries, seconds)</code>, sliding-window <code>EventRateLimiter.allow(nowMs)</code> (drop expired timestamps older than <code>nowMs - windowMs</code>; reject &amp; increment <code>dropped</code> once <code>timestamps.length &gt;= maxEvents</code>), and recursive <code>normalizePayload(value, { maxValueLength, normalizeDepth })</code> clipping long strings (<code>...[truncated]</code>) and deep objects/arrays (<code>&#39;[Object]&#39;</code> / <code>&#39;[Array]&#39;</code>).</li>
</ol>
<p>Re-run <code>node 02-grouping-and-quota.mjs</code> and confirm:</p>
<div class="out">=== TASK 2: GROUPING, FINGERPRINTS, ERROR.CAUSE &amp; QUOTA ===
[OVER-SPLITTING] issues=1 topCount=25 alertFired(&gt;=10)=true hasContext=true
[OVER-GROUPING] distinctIssuesFrom3RootBugs=3 causesPreserved=3
[IN-APP FRAMES] sameHashAcrossNodeModules=true parts=["TypeError","renderNote@src/services/notes.service.ts:212","handleGet@src/routes/notes.routes.ts:44"]
[EXPLICIT FINGERPRINT] totalIssues=3 mergedGatewayCount=3 splitFetchHosts=2
[QUOTA] retryStormPerMin=90000 limiterAccepted=10 limiterDropped=40 hugeClipped=true depthClipped=true
  PASS - over-splitting fixed: 1 issue with 25 events &amp; alert fires
  PASS - over-splitting keeps noteId/userId in structured context
  PASS - over-grouping fixed: 3 root causes produce 3 distinct issues
  PASS - node_modules frames excluded &amp; in-app frames included in fingerprint
  PASS - explicit force-merge collapses 3 gateway timeouts into 1 issue
  PASS - explicit {{ default }} + host splits fetch failed into 2 issues
  PASS - retry storm math = 90000 events/min
  PASS - client-side rate limiter accepts 10 and drops 40
  PASS - normalizePayload clips huge strings and deep objects
TASK 2 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>TASK 2 AUDIT : PASS</code> prints with <code>issues=1</code> (<code>topCount=25</code>, <code>alertFired=true</code>), <code>distinctIssuesFrom3RootBugs=3</code>, <code>mergedGatewayCount=3</code>, <code>splitFetchHosts=2</code>, <code>retryStormPerMin=90000</code>, and <code>limiterAccepted=10 limiterDropped=40</code>.</p>

<h4>Task 3 — Bug-hunting &amp; fix: seal all four PII leak doors + breadcrumbs &amp; keep opaque user.id (Lesson 7.3)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Lesson 7.3</a> proves that error reports leave your infrastructure for a third party for up to 90 days. Setting <code>sendDefaultPii: false</code> is necessary, not sufficient — four leak doors remain (exception message, URL path/SSE query token, custom <code>extra</code> context, and <code>breadcrumbs</code>). Meanwhile, attaching ONLY an opaque internal <code>user.id</code> is an intentional exception that lets you tell "1 user retrying 4,120 times" apart from "4,120 users hit once".</p>
<p>Run the starter audit first to see all 7 sensitive items leaking straight into the outbound payload:</p>
<pre><code class="language-bash">node 03-pii-scrubbing-audit.mjs</code></pre>
<div class="out">=== TASK 3: PII SCRUBBING AUDIT (ALL 4 DOORS + BREADCRUMBS) ===
[POLICY] sendDefaultPii=true tracesSampleRate=1 scrubBreadcrumbs=false dropConsoleBreadcrumbs=false
[SCRUBBED URL] /api/v1/users/sv_cuong@fptu.edu.vn/notes?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1XzEwMSJ9.abc123signatureXYZ
[SCRUBBED MSG] No user with email sv_cuong@fptu.edu.vn and phone 0912345678
[LEAK CHECK] leaksFound=7 (JWT token, Session cookie, Student email, Student phone, Raw password, Client IP, Hardcoded leak email) | consoleBreadcrumbPresent=true | keptSafeNoteId=true
[USER ID EXCEPTION] userObject={"id":"u_101","email":"leak@example.com"} | events=10 | affectedUsers=2
  FAIL - policy sets sendDefaultPii: false &amp; tracesSampleRate: 0.1
  FAIL - policy enables header stripping &amp; breadcrumb scrubbing
  FAIL - ZERO PII leaks across entire serialized event JSON
  FAIL - console breadcrumbs dropped while safe navigation breadcrumb kept
  PASS - safe non-PII context field (noteId) preserved
  FAIL - setUserSafe outputs opaque { id } only &amp; counts 2 affected users across 10 events
TASK 3 AUDIT : FAIL (5 checks failed)</div>
<p><strong>What to fix:</strong></p>
<ol>
  <li><strong>Harden <code>configs/sentry-policy.json</code>:</strong> set <code>sendDefaultPii: false</code>, <code>tracesSampleRate: 0.1</code>, <code>stripHeaders: ["authorization", "cookie"]</code>, <code>stripRequestBody: true</code>, <code>scrubBreadcrumbs: true</code>, and <code>dropConsoleBreadcrumbs: true</code>.</li>
  <li><strong>Fix <code>setUserSafe(userId)</code> in <code>lib/error-kit.mjs</code>:</strong> return <code>null</code> when empty; otherwise return ONLY <code>{ id: String(userId) }</code> (no email, no username, no IP).</li>
  <li><strong>Implement <code>scrubEvent(rawEvent, policy)</code> in <code>lib/error-kit.mjs</code>:</strong> clone the event, scrub Door 1 (<code>event.message</code> via <code>scrubString</code>), Door 0 &amp; 2 (delete <code>request.cookies</code>, <code>request.ip</code>, <code>request.data</code>, configured <code>stripHeaders</code> case-insensitively; scrub <code>request.url</code> and remaining headers), Door 3 (recursively redact sensitive keys like <code>password</code>/<code>token</code>/<code>secret</code>/<code>cookie</code>/<code>email</code>/<code>phone</code> to <code>&#39;[redacted]&#39;</code> and run <code>scrubString</code> on strings in <code>extra</code> and <code>contexts</code> while preserving safe fields like <code>noteId</code>), Door 4 (drop <code>console</code> breadcrumbs when <code>policy.dropConsoleBreadcrumbs</code> is true and scrub <code>message</code> + <code>data</code> of every remaining HTTP/navigation breadcrumb!), and normalize <code>event.user</code> via <code>setUserSafe(event.user.id)</code>.</li>
</ol>
<p>Reference real-world <code>@sentry/node</code> configuration matching what you just built (illustrative only — not executed here since zero external packages are installed):</p>
<pre><code class="language-javascript">// Reference @sentry/node configuration (illustrative — no npm install needed for this lab)
Sentry.init({
  dsn: config.sentryDsn,                         // empty string -&gt; no-op in dev &amp; CI
  environment: config.sentryEnvironment,
  release: config.sentryRelease || undefined,    // immutable git rev-parse --short HEAD
  tracesSampleRate: 0.1,                         // 10%, not default 1.0
  sendDefaultPii: false,                         // strip IP, cookies, auth headers by default
  maxValueLength: 200,
  normalizeDepth: 3,
  beforeSend(event) {
    if (rateLimiter.exceeded()) return null;     // client-side quota guard
    return scrubEvent(event, policy);
  },
  beforeBreadcrumb(breadcrumb) {
    if (breadcrumb.category === 'console') return null;
    return scrubBreadcrumb(breadcrumb);
  },
});</code></pre>
<p>Re-run <code>node 03-pii-scrubbing-audit.mjs</code> and verify zero leaks:</p>
<div class="out">=== TASK 3: PII SCRUBBING AUDIT (ALL 4 DOORS + BREADCRUMBS) ===
[POLICY] sendDefaultPii=false tracesSampleRate=0.1 scrubBreadcrumbs=true dropConsoleBreadcrumbs=true
[SCRUBBED URL] /api/v1/users/[email]/notes?token=[redacted]
[SCRUBBED MSG] No user with email [email] and phone [phone]
[LEAK CHECK] leaksFound=0 (none) | consoleBreadcrumbPresent=false | keptSafeNoteId=true
[USER ID EXCEPTION] userObject={"id":"u_101"} | events=10 | affectedUsers=2
  PASS - policy sets sendDefaultPii: false &amp; tracesSampleRate: 0.1
  PASS - policy enables header stripping &amp; breadcrumb scrubbing
  PASS - ZERO PII leaks across entire serialized event JSON
  PASS - console breadcrumbs dropped while safe navigation breadcrumb kept
  PASS - safe non-PII context field (noteId) preserved
  PASS - setUserSafe outputs opaque { id } only &amp; counts 2 affected users across 10 events
TASK 3 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>TASK 3 AUDIT : PASS</code> prints with <code>leaksFound=0 (none)</code>, <code>consoleBreadcrumbPresent=false</code>, <code>keptSafeNoteId=true</code>, and <code>userObject={"id":"u_101"} | events=10 | affectedUsers=2</code>.</p>

<h4>Task 4 — Immutable git-SHA releases, source-map decoding, .map cleanup &amp; four-pillar link (Lesson 7.4)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-4-release-va-noi-lai">Lesson 7.4</a> ties everything from Chapters 1–7 into one closed loop. Without an immutable git SHA release tag, regression detection breaks and newer deploys silently overwrite frontend source maps. Without the four correlation lines inside <code>errorHandler</code>, a user&#39;s screenshot cannot connect to your logs, error tracker, or traces.</p>
<p>Run the starter script to observe the mutable-tag bug, overwritten source map (<code>LabSlotPicker.tsx</code> returned for an old <code>a1b2c3d</code> crash!), missed <code>.map</code> files, and broken 4-pillar link:</p>
<pre><code class="language-bash">node 04-release-sourcemap-4pillars.mjs</code></pre>
<div class="out">=== TASK 4: RELEASES, SOURCE MAPS &amp; FOUR-PILLAR CORRELATION ===
  release="latest" -&gt; valid=true (expected=false)
  release="main" -&gt; valid=true (expected=false)
  release="1.4.0" -&gt; valid=true (expected=false)
  release="a1b2c3d" -&gt; valid=true (expected=true)
  release="labflow@7a4e19c" -&gt; valid=true (expected=true)
[REGRESSION] firstSeen=a1b2c3d -&gt; resolvedIn=d4e5f60 (RESOLVED) -&gt; reappearedIn=9f8e7d6 -&gt; status=RESOLVED
[SOURCEMAP a1b2c3d] LabSlotPicker (src/components/bookings/LabSlotPicker.tsx:117:9)
[SOURCEMAP 9f8e7d6] LabSlotPicker (src/components/bookings/LabSlotPicker.tsx:117:9)
[MAP CLEANUP AUDIT] dirtyClean=true leakedCount=0 | afterDeleteClean=true
[USER RESPONSE] {"success":false,"message":"Internal server error","code":null}
[4-PILLAR LINK] log.requestId=undefined log.sentryEventId=undefined event.tags={}
  FAIL - immutable git SHA release tag validator passes all 5 cases
  FAIL - reappearance in newer release 9f8e7d6 triggers REGRESSED status
  FAIL - release a1b2c3d source map resolves to NoteList.tsx:42:18 (not overwritten!)
  PASS - release 9f8e7d6 source map resolves to LabSlotPicker.tsx:117:9
  FAIL - shipped artifact audit flags 2 leaked .map files and passes clean build
  FAIL - 4-pillar round-trip: user response -&gt; log -&gt; sentryEventId -&gt; request_id + trace_id tags
TASK 4 AUDIT : FAIL (5 checks failed)</div>
<p><strong>What to implement in <code>lib/error-kit.mjs</code>:</strong></p>
<ol>
  <li><code>validateReleaseTag(release)</code>: reject empty strings, branch/mutable aliases (<code>latest</code>, <code>main</code>, <code>master</code>, <code>prod</code>), and mutable semver like <code>1.4.0</code>; accept only immutable git SHAs matching <code>/^(labflow@)?[0-9a-f]{7,40}$/</code>.</li>
  <li><code>IssueStore.ingest(event)</code>: when an issue is <code>RESOLVED</code> with <code>resolvedInRelease</code> and a new event arrives with a different <code>event.release</code>, automatically transition <code>issue.status = &#39;REGRESSED&#39;</code>!</li>
  <li><code>resolveMinifiedFrame(frame, release, sourcemapRegistry)</code>: look up strictly under <code>sourcemapRegistry.byRelease?.[release]?.[&#96;&#36;{frame.file}:&#36;{frame.line}:&#36;{frame.column}&#96;]</code> instead of the overwritten shared map.</li>
  <li><code>auditShippedArtifacts(fileList)</code>: flag every path ending in <code>.map</code> and return <code>{ clean: leakedMaps.length === 0, leakedMaps }</code>.</li>
  <li><code>handleExpressError(err, req, { captureFn, logger, metrics })</code>: read <code>const ctx = currentContext()</code> and wire all four lines — (1) tag <code>request_id: ctx?.requestId ?? &#39;unknown&#39;</code>, (2) tag <code>trace_id: ctx?.traceId ?? &#39;unknown&#39;</code> on the captured event, (3) log <code>requestId</code>, <code>traceId</code>, and (4) <code>sentryEventId</code> on the structured error log, AND return <code>requestId: ctx?.requestId ?? null</code> in the HTTP JSON response body!</li>
</ol>
<p>Reference CI/build source-map upload and deletion steps from Lesson 7.4 (illustrative build commands — not executed on the authoring machine):</p>
<pre><code class="language-bash"># Reference build pipeline commands (run during Docker/CI build, NOT on the authoring machine)
GIT_SHA="$(git rev-parse --short HEAD)"
npx @sentry/cli sourcemaps inject ./frontend/.next
npx @sentry/cli sourcemaps upload ./frontend/.next --release "$GIT_SHA"

# CRITICAL: remove .map files before shipping the production image!
find ./frontend/.next -name '*.map' -delete</code></pre>
<p>Re-run <code>node 04-release-sourcemap-4pillars.mjs</code> (note: your random 32-hex <code>log.sentryEventId</code> will differ):</p>
<div class="out">=== TASK 4: RELEASES, SOURCE MAPS &amp; FOUR-PILLAR CORRELATION ===
  release="latest" -&gt; valid=false (expected=false)
  release="main" -&gt; valid=false (expected=false)
  release="1.4.0" -&gt; valid=false (expected=false)
  release="a1b2c3d" -&gt; valid=true (expected=true)
  release="labflow@7a4e19c" -&gt; valid=true (expected=true)
[REGRESSION] firstSeen=a1b2c3d -&gt; resolvedIn=d4e5f60 (RESOLVED) -&gt; reappearedIn=9f8e7d6 -&gt; status=REGRESSED
[SOURCEMAP a1b2c3d] NoteList (src/components/notes/NoteList.tsx:42:18)
[SOURCEMAP 9f8e7d6] LabSlotPicker (src/components/bookings/LabSlotPicker.tsx:117:9)
[MAP CLEANUP AUDIT] dirtyClean=false leakedCount=2 | afterDeleteClean=true
[USER RESPONSE] {"success":false,"message":"Internal server error","code":null,"requestId":"V1StGXR8_Z5j"}
[4-PILLAR LINK] log.requestId=V1StGXR8_Z5j log.sentryEventId=6a749d2dd06a7c4792b423e58c1f977f event.tags={"request_id":"V1StGXR8_Z5j","trace_id":"4bf92f3577b34da6a3ce929d0e0e4736"}
  PASS - immutable git SHA release tag validator passes all 5 cases
  PASS - reappearance in newer release 9f8e7d6 triggers REGRESSED status
  PASS - release a1b2c3d source map resolves to NoteList.tsx:42:18 (not overwritten!)
  PASS - release 9f8e7d6 source map resolves to LabSlotPicker.tsx:117:9
  PASS - shipped artifact audit flags 2 leaked .map files and passes clean build
  PASS - 4-pillar round-trip: user response -&gt; log -&gt; sentryEventId -&gt; request_id + trace_id tags
TASK 4 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>TASK 4 AUDIT : PASS</code> prints with <code>status=REGRESSED</code>, <code>a1b2c3d</code> decoding to <code>NoteList.tsx:42:18</code>, <code>leakedCount=2</code> caught on the dirty build, and <code>4-pillar round-trip</code> passing.</p>

<h4>Task 5 — Vendor-neutral DSN, VPS hosting decision &amp; honest CI SKIP (Lesson 7.5)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-5-khong-can-nha-cung-cap">Lesson 7.5</a> teaches two operational truths: (1) a DSN is just an envelope endpoint URL — your app code stays vendor-neutral whether it points to empty no-op, Sentry Cloud, or self-hosted GlitchTip, and self-hosting on the same 6 GB VPS breaks the rule against monitoring a host from inside itself; (2) when an external secret is intentionally removed (like <code>cuongthai.com</code>&#39;s dormant <code>eval:cv-fabrication</code> CI job), tests must cleanly <code>SKIP</code> with exit code <code>0</code> backed by a written decision record rather than leaving CI red.</p>
<p><strong>Part 5A — Fix <code>parseDsn(dsn)</code> and <code>decideErrorBackend(profile)</code> in <code>lib/error-kit.mjs</code>:</strong></p>
<ul>
  <li><code>parseDsn(dsn)</code>: empty/whitespace string → <code>{ enabled: false, mode: &#39;noop&#39;, envelopeUrl: null }</code>. Valid URL → extract <code>publicKey = u.username</code> and <code>projectId</code> from the first path segment (throw if either is missing) and return <code>envelopeUrl: &#96;&#36;{u.origin}/api/&#36;{projectId}/envelope/&#96;</code>.</li>
  <li><code>decideErrorBackend(profile)</code>: recommend <code>self_hosted_glitchtip</code> only when <code>separateMonitoringHardware</code> is true AND either <code>dataResidencyRequired</code> or <code>monthlyEvents &gt; 50000</code>; recommend <code>provision_separate_host_for_glitchtip</code> if residency is required without separate hardware; on a single small VPS (<code>&lt;= 8 GB</code> or shared disk) without residency constraints, pick <code>managed_free_tier</code> for <code>&lt;= 5000</code> events/month and <code>managed_paid_tier</code> above that.</li>
</ul>
<p>Reference GlitchTip resource footprint from Lesson 7.5 (illustrative Docker Compose snippet — do not run Docker in this lab):</p>
<pre><code class="language-yaml"># Reference docker-compose.yml resource cost for self-hosted GlitchTip (illustrative — do not run Docker here)
glitchtip:
  image: glitchtip/glitchtip
  environment:
    DATABASE_URL: postgres://...          # requires its OWN Postgres database
    SECRET_KEY: &#36;{GLITCHTIP_SECRET}
    GLITCHTIP_MAX_EVENT_LIFE_DAYS: 30
  deploy:
    resources:
      limits: { memory: 512M }

glitchtip-worker:
  image: glitchtip/glitchtip
  command: ./bin/run-celery-with-beat.sh
  deploy:
    resources:
      limits: { memory: 512M }</code></pre>
<p>Run Task 5A verification:</p>
<pre><code class="language-bash">node 05-vendor-neutral-and-skip.mjs</code></pre>
<div class="out">=== TASK 5A: VENDOR-NEUTRAL DSN &amp; VPS HOSTING DECISION ===
[DSN EMPTY]     enabled=false mode=noop url=null
[DSN SENTRY]    enabled=true host=o123456.ingest.sentry.io url=https://o123456.ingest.sentry.io/api/7891011/envelope/
[DSN GLITCHTIP] enabled=true host=127.0.0.1:19549 url=http://127.0.0.1:19549/api/1/envelope/
[DSN INVALID]   rejected=true
  [OK] LabFlow / cuongthai.com single 6 GB VPS (shared disk, ~600 5xx/month) -&gt; managed_free_tier (expected managed_free_tier)
  [OK] Fintech team with separate monitoring box &amp; strict VN data residency -&gt; self_hosted_glitchtip (expected self_hosted_glitchtip)
  [OK] High-traffic API (200k events/month) on separate monitoring server -&gt; self_hosted_glitchtip (expected self_hosted_glitchtip)
  [OK] Small VPS that suddenly requires strict data residency -&gt; provision_separate_host_for_glitchtip (expected provision_separate_host_for_glitchtip)
  PASS - empty &amp; whitespace DSN activate no-op transport (enabled=false)
  PASS - Sentry Cloud DSN builds /api/7891011/envelope/
  PASS - GlitchTip DSN builds http://127.0.0.1:19549/api/1/envelope/
  PASS - malformed DSN without publicKey throws error
  PASS - all 4 hosting decision scenarios match Lesson 7.5 rules
TASK 5A AUDIT : PASS</div>
<p><strong>Part 5B — Fix the red CI test in <code>05-ci-honest-skip.test.mjs</code>:</strong> first run the test suite without <code>AI_GATEWAY_KEY</code> before editing <code>05-ci-honest-skip.test.mjs</code>. Because you have already implemented <code>mapPrismaError</code> (Task 1) and <code>parseDsn</code> (Task 5A), the two offline unit tests pass (<code>✔</code>), while the live AI test throws HTTP 403 and turns CI red (<code>pass 2 / fail 1</code>; if you had run it straight from the unmodified starter kit before Tasks 1 and 5A, all 3 would fail):</p>
<pre><code class="language-bash">node --test 05-ci-honest-skip.test.mjs</code></pre>
<div class="out">✔ offline: Prisma P2002 maps to 409 without leaking table names (0.414ms)
✔ offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI (0.088375ms)
✖ live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set (0.097625ms)
ℹ tests 3
ℹ suites 0
ℹ pass 2
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.289875

✖ failing tests:

test at 05-ci-honest-skip.test.mjs:49:1
✖ live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set (0.097625ms)
  Error: HTTP 403: Missing AI_GATEWAY_KEY secret</div>
<p>In <code>05-ci-honest-skip.test.mjs</code>, replace <code>throw new Error(&#39;HTTP 403...&#39;)</code> when <code>!apiKey</code> with:</p>
<pre><code class="language-javascript">if (!apiKey) {
  t.skip(&#39;SKIPPED: AI_GATEWAY_KEY missing (dormant by decision — see quyet-dinh-tat-kiem.md)&#39;);
  return;
}</code></pre>
<p>Re-run <code>node --test</code> BOTH without the key (honest green with <code>skipped 1</code>) and with a test key (<code>pass 3 / skipped 0</code>; millisecond timings will vary on your machine):</p>
<pre><code class="language-bash">node --test 05-ci-honest-skip.test.mjs
AI_GATEWAY_KEY=demo-local-key node --test 05-ci-honest-skip.test.mjs</code></pre>
<div class="out">✔ offline: Prisma P2002 maps to 409 without leaking table names (0.412125ms)
✔ offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI (0.08825ms)
﹣ live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set (0.073ms) # SKIPPED: AI_GATEWAY_KEY missing (dormant by decision — see quyet-dinh-tat-kiem.md)
ℹ tests 3
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 1
ℹ todo 0
ℹ duration_ms 65.298875</div>
<div class="out">✔ offline: Prisma P2002 maps to 409 without leaking table names (0.566333ms)
✔ offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI (0.108542ms)
✔ live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set (0.221792ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.310542</div>
<p><strong>Done when:</strong> <code>TASK 5A AUDIT : PASS</code> prints, <code>node --test</code> exits <code>0</code> with <code>pass 2 / skipped 1 / fail 0</code> when <code>AI_GATEWAY_KEY</code> is absent, and exits <code>0</code> with <code>pass 3 / skipped 0 / fail 0</code> when <code>AI_GATEWAY_KEY</code> is provided.</p>

<h4>Task 6 — Operational Decision Audit &amp; Live Mini-GlitchTip Envelope Demo (Synthesis)</h4>
<p><strong>Why this step matters:</strong> Real engineering is both <em>working code</em> and <em>written operational judgment</em>. In Task 6A you complete the 8-entry Chapter 7 decision worksheet (including the 4-field Intentional Disable Decision Record: <code>WHY / COST / FALLBACK / RE-ENABLE</code>). In Task 6B you prove vendor-neutrality live over HTTP: <code>serve-error-demo.mjs</code> starts a real LabFlow API on <code>127.0.0.1:19548</code> and a GlitchTip-compatible envelope receiver on <code>127.0.0.1:19549</code>, runs Phase A with <code>SENTRY_DSN=""</code> (no-op), then flips <code>SENTRY_DSN</code> to <code>http://pub_labflow@127.0.0.1:19549/1</code> with <strong>zero application code changes</strong>.</p>
<p><strong>Part 6A:</strong> Fill in all 8 sections of <code>quyet-dinh-tat-kiem.md</code> (removing every <code>TODO</code>) and run the automated worksheet audit:</p>
<pre><code class="language-bash">node 06-audit-and-decision.mjs</code></pre>
<div class="out">=== TASK 6A: OPERATIONAL DECISION &amp; CHAPTER 7 WORKSHEET AUDIT ===
  PASS - #1 Four lenses &amp; grouping value (7.1)
  PASS - #2 5xx-only + Prisma mapping + silent catch (7.1)
  PASS - #3 Over-splitting vs over-grouping + setFingerprint (7.2)
  PASS - #4 Four PII leak doors + opaque user.id exception (7.3)
  PASS - #5 Immutable git SHA release + delete .map files (7.4)
  PASS - #6 Four-pillar round-trip from user screenshot (7.4)
  PASS - #7 GlitchTip self-host vs managed free tier on 6 GB VPS (7.5)
  PASS - #8 4-field Intentional Disable Decision Record (WHY/COST/FALLBACK/RE-ENABLE)
[WORKSHEET SCORE] 8/8
TASK 6A AUDIT : PASS</div>
<p><strong>Part 6B:</strong> Run the live two-server vendor-neutral envelope demo (opens <code>127.0.0.1:19548</code> and <code>127.0.0.1:19549</code> briefly and shuts both down cleanly):</p>
<pre><code class="language-bash">node serve-error-demo.mjs</code></pre>
<div class="out">=== TASK 6B: LIVE VENDOR-NEUTRAL ENVELOPE DEMO (LABFLOW :19548 -&gt; MINI-GLITCHTIP :19549) ===
[PHASE A: NO-OP DSN=""] httpStatus=500 requestId=req_noop_0001 envelopesReceived=0
[PHASE B: 4XX FILTER]   404=404 P2002=409 ("Gia tri da ton tai") envelopesReceived=0
[PHASE B: ENVELOPES]    received=3 totalBytes=2838 groupedIssues=1
[PHASE B: ISSUE #1]     title="TypeError: Cannot read properties of undefined (reading 'id')" count=3 affectedUsers=2 release=7a4e19c tags={"request_id":"V1StGXR8_003","trace_id":"4bf92f3577b34da6a3ce929d0e0e4703"}
[PHASE B: 4-PILLAR LOG] response.requestId=V1StGXR8_003 log.requestId=V1StGXR8_003 log.traceId=4bf92f3577b34da6a3ce929d0e0e4703 log.sentryEventId=evt_0003 piiClean=true
  PASS - Phase A no-op sent 0 envelopes &amp; returned requestId
  PASS - Phase B mapped Prisma P2002 -&gt; 409 without sending envelope
  PASS - Phase B sent exactly 3 envelopes grouped into 1 issue
  PASS - Phase B tracked 2 affected users with release 7a4e19c
  PASS - Phase B preserved request_id &amp; trace_id on both issue tags and error log
  PASS - Phase B zero PII leaked inside wire envelope payload
TASK 6B AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>TASK 6A AUDIT : PASS</code> scores <code>8/8</code> and <code>TASK 6B AUDIT : PASS</code> confirms Phase A sent <code>0</code> envelopes while Phase B filtered <code>404</code>/<code>P2002</code>, grouped 3 crashes into <code>1</code> issue with <code>affectedUsers=2</code>, preserved <code>request_id</code>/<code>trace_id</code>/<code>sentryEventId</code>, and leaked <code>0</code> PII on the wire.</p>

<h3>⚠️ Common mistakes</h3>
<ol>
  <li><strong>Sending 4xx validation/auth errors or unmapped Prisma errors to Sentry:</strong> <em>Symptom</em> — dashboard fills with thousands of "errors" every day, quota runs out mid-month, and engineers stop opening Sentry. <em>Cause</em> — calling <code>captureException</code> unconditionally in error middleware before mapping Prisma <code>P2002</code>/<code>P2025</code> to 409/404. <em>Fix</em> — map known DB/domain codes to safe 4xx first, then enforce <code>if (statusCode &gt;= 500)</code>.</li>
  <li><strong>Interpolating IDs into error messages or discarding <code>Error.cause</code>:</strong> <em>Symptom</em> — either thousands of 1-event issues that never fire alerts, or one giant <code>Request failed</code> bucket hiding ten distinct outages. <em>Cause</em> — putting <code>noteId</code>/<code>userId</code> inside <code>new Error(...)</code> or wrapping <code>catch (e) { throw new Error(&#39;Request failed&#39;); }</code> without <code>{ cause: e }</code>. <em>Fix</em> — keep messages static with variables in structured context, and always pass <code>{ cause: e }</code> when wrapping errors.</li>
  <li><strong>Assuming <code>sendDefaultPii: false</code> covers breadcrumbs and URL paths:</strong> <em>Symptom</em> — live JWTs from SSE <code>?token=</code> calls or forgotten <code>console.log(req.body)</code> lines show up inside Sentry events. <em>Cause</em> — <code>beforeSend</code> scrubbed <code>event.request</code> only and ignored the separate <code>event.breadcrumbs</code> array and URL path parameters. <em>Fix</em> — drop <code>console</code> breadcrumbs, scrub HTTP breadcrumb URLs in <code>beforeBreadcrumb</code>, and run a real crash test in staging to read the actual stored event JSON.</li>
  <li><strong>Reusing <code>package.json</code> version as <code>SENTRY_RELEASE</code> or leaving <code>.map</code> files in production:</strong> <em>Symptom</em> — regressions never trigger, old stack traces decode to nonsense lines, or anyone can download your frontend TypeScript source via <code>.js.map</code>. <em>Cause</em> — multiple builds share <code>1.4.0</code> and overwrite source maps, or build scripts omit <code>find ... -name &#39;*.map&#39; -delete</code>. <em>Fix</em> — pass <code>git rev-parse --short HEAD</code> as <code>SENTRY_RELEASE</code> and delete all <code>.map</code> files immediately after uploading.</li>
</ol>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — The silent <code>catch (err) { logger.error(...); }</code> and the "configured &amp; unread" dashboard.</strong> Swallowing an error in a <code>catch</code> block makes metrics show 0% 5xx and Sentry show zero issues — turning a real bug permanent while the single log line expires in 14 days. Equally dangerous is a Sentry project with 40,000 unresolved issues that nobody triages: it creates a <em>false belief</em> that someone is watching, discouraging developers from adding proper logs or metrics. If you truly recover in a <code>catch</code>, increment a named counter (<code>recoverable_errors_total</code>) and explain why continuing is safe; if nobody has triaged your error tracker in a month, document it as dormant rather than keeping it as decoration.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Refactoring creates fake "NEW" regressions right after deploy.</strong> Because default fingerprints hash the top in-app stack frames (function name, file path, line/module), renaming a helper or moving a file shifts the fingerprint — making a two-year-old ignored bug appear at the top of the list as "First seen: 3 minutes ago" right after your deploy. Before rolling back on a "new" post-deploy issue, search resolved and ignored issues for the same message and file, and pin an explicit fingerprint for long-lived error classes you want tracked across refactors.</p>
</div>

<h3>💡 Hints</h3>
<p>Try implementing each task yourself first. Open one hint layer at a time only when stuck:</p>
<details>
  <summary>Hint 1 — Thinking direction &amp; guiding questions (Tasks 1–5)</summary>
  <ul>
    <li><strong>Task 1:</strong> What if an invariant violation happens while returning HTTP 200 — should a <code>&gt;= 500</code> check decide its fate, or must it be evaluated first? Conversely, if an upstream 503 already succeeded on retry or fell back to a secondary LLM, should it page the error tracker or only increment a metric? Inside a <code>catch</code> block, how do you separate a genuinely recoverable warning from a bug that must never be swallowed?</li>
    <li><strong>Task 2:</strong> When a route wraps an inner exception with <code>{ cause: e }</code>, where does the root error live inside the <code>cause</code> chain — at the wrapper or at the innermost cause? Between your own source files and third-party library/runtime frames, which frames belong in the fingerprint? Why does interpolating <code>noteId</code> into the message break grouping even when the stack trace is identical?</li>
    <li><strong>Task 3:</strong> After setting <code>sendDefaultPii: false</code> and stripping auth headers, where else in the JSON event can emails, phone numbers, or JWTs hide (think about nested objects and the trail of events recorded <em>before</em> the crash)? Why is an opaque <code>user.id</code> the one intentional exception?</li>
    <li><strong>Task 4:</strong> What distinguishes a resolved bug reappearing in a <em>newer</em> deployment from late-arriving traffic still running the <em>same</em> old build? Which request-scoped store lets your error handler read the exact same <code>requestId</code> and <code>traceId</code> without threading them through every function parameter?</li>
    <li><strong>Task 5:</strong> Which components does a standard URL parser extract from <code>http://&lt;publicKey&gt;@&lt;host&gt;/&lt;projectId&gt;</code>? And in Node&#39;s built-in test runner, how can a test mark itself intentionally skipped (exit code <code>0</code>) instead of throwing when an optional secret is absent?</li>
  </ul>
</details>
<details>
  <summary>Hint 2 — Concrete patterns &amp; code pointers (Tasks 1–5)</summary>
  <ul>
    <li><strong>Task 1:</strong> In <code>shouldReportToErrorTracker</code>, check <code>invariantViolation</code> / <code>unhandled</code> FIRST so a status-200 invariant violation is still reported; then check client disconnects, <code>AbortError</code>, <code>retriedAndSucceeded</code>, and <code>handledByFallback</code> BEFORE the <code>mappedStatus &gt;= 500</code> branch (because a fallback-handled 503 still carries status 503).</li>
    <li><strong>Task 2:</strong> In <code>computeFingerprint</code>, unwrap the <code>cause</code> chain to the innermost error and read <code>root?.frames</code> first (falling back to <code>event.frames</code>). Filter out third-party/runtime frames where <code>file.includes(&#39;node_modules&#39;) || file.startsWith(&#39;node:&#39;)</code>.</li>
    <li><strong>Task 3:</strong> Write a small recursive <code>scrubDeep(val)</code> helper that checks BOTH object key names (case-insensitive match against <code>password|token|secret|cookie|email|phone</code>) AND string values (via <code>scrubString</code>), then apply it to <code>event.extra</code>, <code>event.contexts</code>, and every breadcrumb&#39;s <code>data</code>.</li>
    <li><strong>Task 4:</strong> In <code>IssueStore.ingest</code>, check <code>if (issue.status === &#39;RESOLVED&#39; &amp;&amp; event.release &amp;&amp; issue.resolvedInRelease &amp;&amp; event.release !== issue.resolvedInRelease)</code> and set <code>issue.status = &#39;REGRESSED&#39;</code>. In <code>handleExpressError</code>, call <code>const ctx = currentContext();</code> at the top so the exact same <code>ctx?.requestId</code> goes into <code>tags.request_id</code>, the error log, and the JSON response body.</li>
    <li><strong>Task 5A &amp; 5B:</strong> <code>new URL(&#39;http://pub_labflow@127.0.0.1:19549/1&#39;)</code> gives <code>u.username === &#39;pub_labflow&#39;</code>, <code>u.origin === &#39;http://127.0.0.1:19549&#39;</code>, and <code>u.pathname === &#39;/1&#39;</code> (strip leading slashes for <code>projectId</code>). In <code>05-ci-honest-skip.test.mjs</code>, call <code>t.skip(&#39;reason...&#39;)</code> on the test context <code>t</code> followed by <code>return;</code>.</li>
  </ul>
</details>
<details>
  <summary>Hint 3 — Near-solution checklist before running Task 6</summary>
  <ul>
    <li>Check <code>configs/sentry-policy.json</code>: <code>sendDefaultPii</code> must be <code>false</code>, <code>tracesSampleRate</code> must be <code>0.1</code>, <code>stripHeaders</code> must be <code>["authorization", "cookie"]</code>, and <code>stripRequestBody</code>, <code>scrubBreadcrumbs</code>, <code>dropConsoleBreadcrumbs</code> must all be <code>true</code>.</li>
    <li>Check <code>EventRateLimiter.allow(nowMs)</code>: shift old timestamps while <code>this.timestamps.length &gt; 0 &amp;&amp; this.timestamps[0] &lt;= nowMs - this.windowMs</code>.</li>
    <li>Check <code>quyet-dinh-tat-kiem.md</code>: every section 1–8 must remove <code>TODO</code>, exceed 60 characters, and Section 8 must explicitly include all four uppercase headings <code>WHY</code>, <code>COST</code>, <code>FALLBACK</code>, and <code>RE-ENABLE</code>.</li>
  </ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — 4-lens triage, Prisma <code>Pxxxx</code> mapping &amp; silent catch fix</td><td>1.5</td><td><code>node 01-triage-and-prisma-map.mjs</code> prints <code>TASK 1 AUDIT : PASS</code> (<code>reported=2</code>, <code>leakedInternals=0</code>, <code>recoverableMetric=1</code>, <code>reportedInvariants=1</code>).</td></tr>
    <tr><td>Task 2 — Grouping (over-split + <code>Error.cause</code> + in-app frames + explicit fingerprints) &amp; quota guard</td><td>2</td><td><code>node 02-grouping-and-quota.mjs</code> prints <code>TASK 2 AUDIT : PASS</code> (all 9 checks green: <code>issues=1</code>, <code>distinctIssues=3</code>, <code>90000</code>/min, <code>10/40</code> rate limit).</td></tr>
    <tr><td>Task 3 — 4-door PII scrubbing, breadcrumb scrubbing &amp; opaque <code>user.id</code></td><td>2</td><td><code>node 03-pii-scrubbing-audit.mjs</code> prints <code>TASK 3 AUDIT : PASS</code> with <code>leaksFound=0</code>, console breadcrumb dropped, and <code>affectedUsers=2</code>.</td></tr>
    <tr><td>Task 4 — Immutable git SHA release, regression, source-map lookup, <code>.map</code> audit &amp; 4-pillar link</td><td>1.5</td><td><code>node 04-release-sourcemap-4pillars.mjs</code> prints <code>TASK 4 AUDIT : PASS</code> (<code>REGRESSED</code>, <code>NoteList.tsx:42:18</code>, 4-pillar round-trip passes).</td></tr>
    <tr><td>Task 5 — Vendor-neutral DSN parser, VPS hosting rule &amp; honest CI <code>SKIP</code></td><td>1.5</td><td><code>node 05-vendor-neutral-and-skip.mjs</code> passes; <code>node --test 05-ci-honest-skip.test.mjs</code> exits <code>0</code> with <code>skipped 1</code> without key and <code>pass 3</code> with key.</td></tr>
    <tr><td>Task 6 — 8-entry operational worksheet &amp; live Mini-GlitchTip envelope demo</td><td>1.5</td><td><code>node 06-audit-and-decision.mjs</code> scores <code>8/8</code> and <code>node serve-error-demo.mjs</code> prints <code>TASK 6B AUDIT : PASS</code> with <code>piiClean=true</code>.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 8 verification commands exit <code>0</code> with zero edits to runners or datasets.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <p>Below are the four completed files plus design explanations. Every output shown in Tasks 1–6 was captured directly from running these exact files.</p>
  <p><strong>1. Hardened policy (<code>configs/sentry-policy.json</code>):</strong> locks <code>sendDefaultPii: false</code> as layer 1, explicitly strips <code>authorization</code>/<code>cookie</code> headers and bodies as layer 2 (so a future SDK default change cannot re-open the leak), caps tracing at <code>0.1</code> (10%), and enables breadcrumb scrubbing + console breadcrumb dropping.</p>
  <pre><code class="language-json">{
  "serviceName": "labflow-backend",
  "environment": "production",
  "sendDefaultPii": false,
  "tracesSampleRate": 0.1,
  "stripHeaders": ["authorization", "cookie"],
  "stripRequestBody": true,
  "scrubBreadcrumbs": true,
  "dropConsoleBreadcrumbs": true,
  "maxValueLength": 200,
  "normalizeDepth": 3,
  "rateLimit": {
    "maxEvents": 10,
    "windowMs": 60000
  }
}</code></pre>
  <p><strong>2. Complete error-tracking engine (<code>lib/error-kit.mjs</code>):</strong> enforces Prisma-before-5xx triage, unwraps ES2022 <code>Error.cause</code> chains and skips <code>node_modules</code> frames during fingerprinting, protects monthly quotas with a sliding-window limiter and payload normalizer, scrubs all four PII leak doors recursively, tracks release-scoped regressions and source maps, ties all four pillars via <code>AsyncLocalStorage</code>, and keeps transport strictly vendor-neutral.</p>
  <pre><code class="language-javascript">import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomBytes } from 'node:crypto';

export const requestContext = new AsyncLocalStorage();

export function currentContext() {
  return requestContext.getStore() ?? null;
}

// ============================================================================
// TASK 1 — Error Triage, Prisma Pxxxx Mapping &amp; Silent Catch Prevention (7.1)
// ============================================================================

export function mapPrismaError(err) {
  if (err.statusCode) {
    return { statusCode: err.statusCode, message: err.message };
  }
  if (typeof err.code === 'string' &amp;&amp; /^P&#92;d{4}$/.test(err.code)) {
    if (err.code === 'P2002') return { statusCode: 409, message: 'Gia tri da ton tai' };
    if (err.code === 'P2025') return { statusCode: 404, message: 'Khong tim thay du lieu' };
    return { statusCode: 400, message: 'Yeu cau khong hop le' };
  }
  return { statusCode: 500, message: 'Loi he thong' };
}

export function shouldReportToErrorTracker(err, mappedStatus) {
  if (err.invariantViolation === true || err.unhandled === true) {
    return { report: true, recordMetric: null, reason: 'invariant_or_unhandled' };
  }
  if (err.code === 'ECONNRESET' || err.code === 'ERR_STREAM_PREMATURE_CLOSE') {
    return { report: false, recordMetric: null, reason: 'client_disconnect' };
  }
  if (err.name === 'AbortError') {
    return { report: false, recordMetric: null, reason: 'aborted' };
  }
  if (err.retriedAndSucceeded === true) {
    return {
      report: false,
      recordMetric: 'upstream_retry_recovered_total',
      reason: 'retry_succeeded',
    };
  }
  if (err.handledByFallback === true) {
    return {
      report: false,
      recordMetric: 'llm_fallback_total',
      reason: 'handled_by_fallback',
    };
  }
  if (mappedStatus &gt;= 400 &amp;&amp; mappedStatus &lt; 500) {
    return { report: false, recordMetric: null, reason: 'client_4xx' };
  }
  if (mappedStatus &gt;= 500) {
    return { report: true, recordMetric: null, reason: 'server_5xx' };
  }
  return { report: false, recordMetric: null, reason: 'non_error_status' };
}

export function processThumbnailSafely(taskFn, { metrics, logger, onReport }) {
  try {
    return { ok: true, value: taskFn() };
  } catch (err) {
    if (err.invariantViolation === true || !err.recoverable) {
      logger.push({ level: 'error', msg: 'thumbnail_invariant_violation', error: err.message });
      onReport(err);
      return { ok: false, recovered: false };
    }
    const kind = err.kind || 'thumbnail_failed';
    metrics.recoverableErrors[kind] = (metrics.recoverableErrors[kind] || 0) + 1;
    // Continuing is safe: note saves without thumbnail and UI falls back to default cover.
    logger.push({ level: 'warn', msg: 'thumbnail_recoverable_error', kind, error: err.message });
    return { ok: false, recovered: true };
  }
}

// ============================================================================
// TASK 2 — Grouping, Fingerprints, Error.cause &amp; Quota Protection (7.2)
// ============================================================================

export function buildNoteLookupError(noteId, userId) {
  const err = new Error('Note lookup failed');
  err.statusCode = 500;
  err.context = { noteId, userId };
  return err;
}

export async function wrapRouteError(fn) {
  try {
    return await fn();
  } catch (e) {
    throw new Error('Request failed', { cause: e });
  }
}

export function unwrapRootCause(err) {
  let cur = err;
  const seen = new Set();
  while (cur &amp;&amp; typeof cur === 'object' &amp;&amp; cur.cause &amp;&amp; typeof cur.cause === 'object' &amp;&amp; !seen.has(cur.cause)) {
    seen.add(cur);
    cur = cur.cause;
  }
  return cur;
}

function isInAppFrame(frame) {
  const file = String(frame?.file || '');
  if (!file) return false;
  return !file.includes('node_modules') &amp;&amp; !file.startsWith('node:');
}

export function computeFingerprint(event) {
  const root = unwrapRootCause(event.errorObj ?? event);
  const rawFrames = Array.isArray(root?.frames) &amp;&amp; root.frames.length &gt; 0
    ? root.frames
    : Array.isArray(event.frames)
      ? event.frames
      : [];
  const inApp = rawFrames.filter(isInAppFrame);
  const rootName = root?.name || event.name || 'Error';
  const rootMsg = root?.message ?? event.message ?? '';

  const defaultParts =
    inApp.length &gt; 0
      ? [rootName, ...inApp.slice(0, 2).map((f) =&gt; &#96;&#36;{f.fn}@&#36;{f.file}:&#36;{f.line}&#96;)]
      : [rootName, rootMsg];

  let parts = defaultParts;
  if (Array.isArray(event.fingerprint) &amp;&amp; event.fingerprint.length &gt; 0) {
    parts = [];
    for (const item of event.fingerprint) {
      if (item === '{{ default }}') {
        parts.push(...defaultParts);
      } else {
        parts.push(String(item));
      }
    }
  }

  const hash = createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 16);
  return { hash, parts };
}

export function computeRetryStormQuota(rps, retriesPerRequest, durationSeconds) {
  return rps * retriesPerRequest * durationSeconds;
}

export function normalizePayload(value, { maxValueLength = 200, normalizeDepth = 3 } = {}, depth = 0) {
  if (typeof value === 'string') {
    if (value.length &gt; maxValueLength) {
      return &#96;&#36;{value.slice(0, maxValueLength)}...[truncated]&#96;;
    }
    return value;
  }
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (depth &gt;= normalizeDepth) {
    return Array.isArray(value) ? '[Array]' : '[Object]';
  }
  if (Array.isArray(value)) {
    return value.map((item) =&gt; normalizePayload(item, { maxValueLength, normalizeDepth }, depth + 1));
  }
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = normalizePayload(v, { maxValueLength, normalizeDepth }, depth + 1);
  }
  return out;
}

export class EventRateLimiter {
  constructor({ maxEvents = 10, windowMs = 60_000 } = {}) {
    this.maxEvents = maxEvents;
    this.windowMs = windowMs;
    this.timestamps = [];
    this.accepted = 0;
    this.dropped = 0;
  }

  allow(nowMs = Date.now()) {
    const cutoff = nowMs - this.windowMs;
    while (this.timestamps.length &gt; 0 &amp;&amp; this.timestamps[0] &lt;= cutoff) {
      this.timestamps.shift();
    }
    if (this.timestamps.length &gt;= this.maxEvents) {
      this.dropped += 1;
      return false;
    }
    this.timestamps.push(nowMs);
    this.accepted += 1;
    return true;
  }
}

// ============================================================================
// TASK 3 — PII Scrubbing (All 4 Doors + Breadcrumbs) &amp; Safe User ID (7.3)
// ============================================================================

const EMAIL_RE = /[&#92;w.+-]+@[&#92;w-]+&#92;.[&#92;w.]+/g;
const JWT_RE = /eyJ[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+/g;
const PHONE_RE = /&#92;b0&#92;d{9}&#92;b/g;
const SENSITIVE_QUERY_RE = /([?&amp;](?:token|access_token|api_key|secret|password)=)[^&amp;]+/gi;
const SENSITIVE_KEYS = new Set([
  'password',
  'passwd',
  'token',
  'access_token',
  'authorization',
  'cookie',
  'cookies',
  'secret',
  'email',
  'phone',
  'ip',
  'ip_address',
]);

export function scrubString(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(JWT_RE, '[jwt]')
    .replace(SENSITIVE_QUERY_RE, '$1[redacted]')
    .replace(EMAIL_RE, '[email]')
    .replace(PHONE_RE, '[phone]');
}

function scrubDeep(val) {
  if (typeof val === 'string') return scrubString(val);
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map((item) =&gt; scrubDeep(item));
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    const lower = k.toLowerCase();
    if (SENSITIVE_KEYS.has(lower) || /password|token|secret|cookie|email|phone/i.test(lower)) {
      out[k] = '[redacted]';
    } else {
      out[k] = scrubDeep(v);
    }
  }
  return out;
}

export function setUserSafe(userId) {
  if (userId === null || userId === undefined || String(userId).trim() === '') {
    return null;
  }
  return { id: String(userId) };
}

export function scrubEvent(rawEvent, policy = {}) {
  const event = structuredClone(rawEvent);

  // Door 1: exception message defense-in-depth
  if (typeof event.message === 'string') {
    event.message = scrubString(event.message);
  }

  // Door 0 &amp; Door 2: request headers, cookies, body, IP, and URL path/query
  if (event.request) {
    if (policy.sendDefaultPii === false) {
      delete event.request.cookies;
      delete event.request.ip;
    }
    if (policy.stripRequestBody !== false) {
      delete event.request.data;
    }
    if (event.request.headers) {
      const toStrip = new Set(
        (policy.stripHeaders || ['authorization', 'cookie']).map((h) =&gt; h.toLowerCase())
      );
      for (const hKey of Object.keys(event.request.headers)) {
        if (toStrip.has(hKey.toLowerCase())) {
          delete event.request.headers[hKey];
        } else {
          event.request.headers[hKey] = scrubString(event.request.headers[hKey]);
        }
      }
    }
    if (typeof event.request.url === 'string') {
      event.request.url = scrubString(event.request.url);
    }
  }

  // Door 3: custom extra / contexts
  if (event.extra) {
    event.extra = scrubDeep(event.extra);
  }
  if (event.contexts) {
    event.contexts = scrubDeep(event.contexts);
  }

  // Door 4: breadcrumbs (drop console, scrub remaining)
  if (Array.isArray(event.breadcrumbs) &amp;&amp; policy.scrubBreadcrumbs !== false) {
    event.breadcrumbs = event.breadcrumbs
      .filter((b) =&gt; !(policy.dropConsoleBreadcrumbs &amp;&amp; b?.category === 'console'))
      .map((b) =&gt; ({
        ...b,
        message: scrubString(b.message),
        data: b.data ? scrubDeep(b.data) : undefined,
      }));
  }

  // Intentional user ID exception: opaque ID only
  if (event.user) {
    event.user = setUserSafe(event.user.id);
  }

  return event;
}

// ============================================================================
// TASK 4 — Releases, Regression Detection, Source Maps &amp; 4-Pillar Link (7.4)
// ============================================================================

export function validateReleaseTag(release) {
  if (typeof release !== 'string' || !release.trim()) {
    return { valid: false, reason: 'empty_release' };
  }
  const normalized = release.trim();
  if (/^(latest|main|master|prod|production)$/i.test(normalized)) {
    return { valid: false, reason: 'mutable_branch_or_latest' };
  }
  if (/^(labflow@)?[0-9a-f]{7,40}$/.test(normalized)) {
    return { valid: true, reason: 'immutable_git_sha' };
  }
  return { valid: false, reason: 'not_git_sha' };
}

export function resolveMinifiedFrame(frame, release, sourcemapRegistry) {
  const key = &#96;&#36;{frame.file}:&#36;{frame.line}:&#36;{frame.column}&#96;;
  const hit = sourcemapRegistry?.byRelease?.[release]?.[key];
  if (hit) {
    return { ...hit, resolved: true, release };
  }
  return { ...frame, resolved: false, release };
}

export function auditShippedArtifacts(fileList) {
  const leakedMaps = (fileList || []).filter((f) =&gt; String(f).endsWith('.map'));
  return { clean: leakedMaps.length === 0, leakedMaps };
}

export class IssueStore {
  constructor() {
    this.issues = new Map();
    this.eventsById = new Map();
  }

  resolve(fingerprintHash, resolvedInRelease) {
    const issue = this.issues.get(fingerprintHash);
    if (!issue) return false;
    issue.status = 'RESOLVED';
    issue.resolvedInRelease = resolvedInRelease;
    return true;
  }

  ingest(event) {
    const eventId = event.eventId || randomBytes(16).toString('hex');
    const fp = computeFingerprint(event);
    const enriched = { ...event, eventId, fingerprintHash: fp.hash, fingerprintParts: fp.parts };
    this.eventsById.set(eventId, enriched);

    let issue = this.issues.get(fp.hash);
    if (!issue) {
      issue = {
        fingerprintHash: fp.hash,
        title: &#96;&#36;{event.name || 'Error'}: &#36;{event.message || ''}&#96;,
        count: 0,
        firstSeenRelease: event.release || 'unknown',
        lastSeenRelease: event.release || 'unknown',
        status: 'OPEN',
        resolvedInRelease: null,
        affectedUsers: new Set(),
        eventIds: [],
        lastTags: {},
        sampleEvent: enriched,
      };
      this.issues.set(fp.hash, issue);
    }

    if (
      issue.status === 'RESOLVED' &amp;&amp;
      event.release &amp;&amp;
      issue.resolvedInRelease &amp;&amp;
      event.release !== issue.resolvedInRelease
    ) {
      issue.status = 'REGRESSED';
    }

    issue.count += 1;
    issue.lastSeenRelease = event.release || issue.lastSeenRelease;
    if (event.user?.id) issue.affectedUsers.add(String(event.user.id));
    issue.eventIds.push(eventId);
    issue.lastTags = { ...(event.tags || {}) };
    issue.sampleEvent = enriched;
    return { eventId, fingerprintHash: fp.hash, issue };
  }

  summary() {
    return [...this.issues.values()].map((i) =&gt; ({
      fingerprintHash: i.fingerprintHash,
      title: i.title,
      count: i.count,
      affectedUsers: i.affectedUsers.size,
      status: i.status,
      firstSeenRelease: i.firstSeenRelease,
      lastSeenRelease: i.lastSeenRelease,
      lastTags: i.lastTags,
    }));
  }
}

export function handleExpressError(err, req, { captureFn, logger, metrics }) {
  const ctx = currentContext();
  const mapped = mapPrismaError(err);
  const decision = shouldReportToErrorTracker(err, mapped.statusCode);
  let sentryEventId = null;

  if (decision.report) {
    sentryEventId = captureFn(err, {
      tags: {
        request_id: ctx?.requestId ?? 'unknown', // Line 1
        trace_id: ctx?.traceId ?? 'unknown',     // Line 2
      },
      request: {
        url: req.originalUrl,
        method: req.method,
        headers: req.headers || {},
        cookies: req.cookies || {},
        data: req.body,
        ip: req.ip,
      },
      user: setUserSafe(req.userId),
      breadcrumbs: req.breadcrumbs || [],
      extra: { statusCode: mapped.statusCode, code: err.code },
    });
  } else if (decision.recordMetric &amp;&amp; metrics) {
    metrics[decision.recordMetric] = (metrics[decision.recordMetric] || 0) + 1;
  }

  logger.push({
    level: mapped.statusCode &gt;= 500 ? 'error' : 'warn',
    msg: 'Express error handler',
    error: err.message,
    name: err.name,
    code: err.code ?? null,
    path: req.path,
    method: req.method,
    statusCode: mapped.statusCode,
    requestId: ctx?.requestId ?? null, // Line 3
    traceId: ctx?.traceId ?? null,
    sentryEventId,                     // Line 4
  });

  return {
    statusCode: mapped.statusCode,
    body: {
      success: false,
      message: mapped.statusCode &gt;= 500 ? 'Internal server error' : mapped.message,
      code: err.code ?? null,
      requestId: ctx?.requestId ?? null, // Returned to user for support screenshot lookup
    },
  };
}

// ============================================================================
// TASK 5 — Vendor-Neutral DSN, No-Op Transport &amp; Hosting Decision (7.5)
// ============================================================================

export function parseDsn(dsn) {
  if (typeof dsn !== 'string' || !dsn.trim()) {
    return { enabled: false, mode: 'noop', envelopeUrl: null };
  }
  const u = new URL(dsn.trim());
  const publicKey = u.username;
  const projectId = u.pathname.replace(/^&#92;/+/, '').split('/')[0];
  if (!publicKey || !projectId) {
    throw new Error('Invalid DSN: publicKey and projectId are required');
  }
  return {
    enabled: true,
    mode: 'http',
    publicKey,
    projectId,
    host: u.host,
    envelopeUrl: &#96;&#36;{u.origin}/api/&#36;{projectId}/envelope/&#96;,
  };
}

export function decideErrorBackend(profile) {
  const {
    vpsRamGb,
    sharedDiskWithDb,
    separateMonitoringHardware,
    dataResidencyRequired,
    monthlyEvents,
  } = profile;

  if (separateMonitoringHardware &amp;&amp; (dataResidencyRequired || monthlyEvents &gt; 50_000)) {
    return {
      choice: 'self_hosted_glitchtip',
      reason: 'Dedicated monitoring hardware avoids self-monitoring failure and satisfies residency/volume.',
    };
  }
  if (dataResidencyRequired &amp;&amp; !separateMonitoringHardware) {
    return {
      choice: 'provision_separate_host_for_glitchtip',
      reason: 'Data residency requires self-hosting, but GlitchTip must not share RAM/disk with the monitored VPS.',
    };
  }
  if (!separateMonitoringHardware &amp;&amp; (vpsRamGb &lt;= 8 || sharedDiskWithDb)) {
    return {
      choice: monthlyEvents &lt;= 5_000 ? 'managed_free_tier' : 'managed_paid_tier',
      reason: 'Avoid spending ~1 GB RAM + second Postgres + shared disk on the same 6 GB VPS.',
    };
  }
  return {
    choice: 'managed_paid_tier',
    reason: 'Managed error tracker avoids operating a second Postgres and worker stack.',
  };
}</code></pre>
  <p><strong>3. Honest CI skip test (<code>05-ci-honest-skip.test.mjs</code>):</strong> deterministic offline unit tests always run, while the credential-gated AI evaluation cleanly calls <code>t.skip(...)</code> with a pointer to the decision record whenever <code>AI_GATEWAY_KEY</code> is absent.</p>
  <pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDsn, mapPrismaError } from './lib/error-kit.mjs';

function checkFabricationGuard(cvHasNumbers, suggestedFix) {
  const claimsNumber = /&#92;b&#92;d+%|&#92;b&#92;d+&#92;s*(users|requests|projects|ms|months)&#92;b/i.test(
    suggestedFix.text
  );
  if (!cvHasNumbers &amp;&amp; claimsNumber &amp;&amp; !suggestedFix.needsUserInput) {
    return { fabricated: true };
  }
  return { fabricated: false };
}

test('offline: Prisma P2002 maps to 409 without leaking table names', () =&gt; {
  const mapped = mapPrismaError({
    code: 'P2002',
    message: 'Unique constraint failed on (&#96;users&#96;.&#96;email&#96;)',
  });
  assert.equal(mapped.statusCode, 409);
  assert.equal(mapped.message.includes('users'), false);
});

test('offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI', () =&gt; {
  const parsed = parseDsn(process.env.SENTRY_DSN || '');
  if (!process.env.SENTRY_DSN) {
    assert.equal(parsed.enabled, false);
    assert.equal(parsed.mode, 'noop');
  } else {
    assert.equal(parsed.enabled, true);
  }
});

test('live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set', (t) =&gt; {
  const apiKey = process.env.AI_GATEWAY_KEY;
  if (!apiKey) {
    t.skip('SKIPPED: AI_GATEWAY_KEY missing (dormant by decision — see quyet-dinh-tat-kiem.md)');
    return;
  }

  const badFix = {
    text: 'Improved API latency by 45% for 10000 users',
    needsUserInput: false,
  };
  const goodFix = {
    text: 'Improved API latency by [X]% (ask candidate for measured metric)',
    needsUserInput: true,
  };
  assert.equal(checkFabricationGuard(false, badFix).fabricated, true);
  assert.equal(checkFabricationGuard(false, goodFix).fabricated, false);
});</code></pre>
  <p><strong>4. Completed operational worksheet &amp; 4-field decision record (<code>quyet-dinh-tat-kiem.md</code>):</strong></p>
  <pre><code class="language-text"># Phiếu quyết định vận hành &amp; kiểm toán Chương 7 — LabFlow Error Tracking

## 1. Bốn lăng kính cho cùng một sự cố (Bài 7.1)
Cùng một lỗi &#96;TypeError&#96; xảy ra 4.120 lần/ngày: chỉ số (&#96;errors_total&#96;) chỉ báo có hỏng và tốc độ tăng; log lặp lại 4.120 dòng stack trace tốn nhiều MB và không tự nhận ra chúng là cùng một lỗi; trace lấy mẫu 1% chỉ giữ ~41 trace cho thấy hỏng ở chặng nào chứ không gom theo dòng mã. Trụ cột Error Tracking làm đúng việc mà ba trụ cột kia thiếu: **gom nhóm** 4.120 sự kiện thành MỘT vấn đề (issue) kèm ngày thấy lần đầu (first-seen), số người dùng bị ảnh hưởng, người phụ trách và trạng thái (đã giải quyết / tái phát) — biến dòng sự kiện thành đầu việc hành động được.

## 2. Quy tắc 5xx-only và ánh xạ lỗi Prisma (Bài 7.1)
Ánh xạ lỗi Prisma &#96;P2002&#96; sang &#96;409&#96; ("Giá trị đã tồn tại") và &#96;P2025&#96; sang &#96;404&#96; ("Không tìm thấy dữ liệu") trước chốt &#96;statusCode &gt;= 500&#96; đạt hai mục tiêu cùng lúc: (1) **bảo mật** — không trả tên bảng/cột Postgres thô về cho client; (2) **chất lượng tín hiệu** — lỗi người dùng nhập trùng email không còn là 500 gây tiếng ồn trong Sentry. Ngược lại, khối &#96;catch (err) { logger.error(...); }&#96; nuốt lỗi im lặng cực kỳ nguy hiểm vì hệ thống trông như khoẻ (0 lỗi 5xx, không có vấn đề Sentry), nên lỗi biến thành vĩnh viễn; nếu thật sự phục hồi được thì phải tăng counter &#96;recoverable_errors_total&#96; kèm lý do, còn vi phạm bất biến bắt buộc báo về trình theo dõi lỗi.

## 3. Hỏng kiểu 1 vs Hỏng kiểu 2 trong gom nhóm (Bài 7.2)
**Hỏng kiểu 1 (chẻ quá nhỏ)** xảy ra khi nội suy biến như &#96;noteId&#96;/&#96;userId&#96; vào thông điệp lỗi: 25 lần hỏng biến thành 25 vấn đề 1 sự kiện, không vấn đề nào vượt ngưỡng cảnh báo và nút "Đã giải quyết" vô nghĩa. Cách chữa: giữ thông điệp ổn định (&#96;Note lookup failed&#96;) và đẩy ID vào ngữ cảnh có cấu trúc (&#96;extra&#96;/&#96;context&#96;). **Hỏng kiểu 2 (gộp quá to)** xảy ra khi hàm bọc bắt lỗi rồi ném &#96;new Error('Request failed')&#96; làm mất lỗi gốc — cách chữa là dùng ES2022 &#96;{ cause: e }&#96; để trình theo dõi lỗi lấy vân tay theo nguyên nhân trong cùng và bỏ khung &#96;node_modules&#96;. Chỉ ghi đè &#96;setFingerprint&#96; khi cần ép gom cả một lớp lỗi xử lý giống nhau (ví dụ &#96;['llm-gateway-timeout']&#96;) hoặc ép chẻ một thông điệp chung theo trường phân biệt (ví dụ &#96;['{{ default }}', host]&#96; để tách lỗi &#96;fetch failed&#96; giữa R2 và &#96;modelapi.vn&#96;).

## 4. Bốn đường rò PII và ngoại lệ user.id (Bài 7.3)
Ngay cả khi đã đặt &#96;sendDefaultPii: false&#96; và cắt header &#96;authorization&#96;/&#96;cookie&#96;, dữ liệu cá nhân vẫn rò qua bốn đường: (1) **thông điệp lỗi** (&#96;message&#96;) chứa email/số điện thoại nội suy; (2) **đường dẫn URL** (&#96;request.url&#96;) mang email hoặc chuỗi truy vấn &#96;?token=&#96;; (3) **ngữ cảnh tự đặt** (&#96;extra&#96;/&#96;contexts&#96;) do người gọi truyền vào &#96;captureException&#96;; (4) **breadcrumbs** (đặc biệt breadcrumb HTTP mang URL cũ và breadcrumb &#96;console&#96; chộp nguyên văn &#96;console.log&#96;). Ngoại lệ &#96;setUser({ id })&#96; chỉ gửi mã định danh nội bộ mờ đục (không email, không tên, không IP) là hợp lý vì giúp phân biệt 1 người thử lại 4.120 lần với 4.120 người bị lỗi, đồng thời đáp ứng yêu cầu xoá dữ liệu theo ID.

## 5. Vì sao release phải là git SHA và phải xoá .map sau khi upload (Bài 7.4)
Chuỗi &#96;release&#96; phải là mã commit &#96;git rev-parse --short HEAD&#96; duy nhất cho mỗi bản dựng. Nếu dùng lại phiên bản &#96;package.json&#96; như &#96;1.4.0&#96;, trường "thấy lần đầu" phủ nhiều tuần deploy, cơ chế phát hiện tái phát (&#96;REGRESSED&#96;) không kích hoạt vì chuỗi phiên bản không đổi, và tệ nhất là source map của lần deploy sau ghi đè bản trước khiến stack trace cũ giải mã ra sai dòng mã. Sau khi upload source map lúc build, bắt buộc xoá toàn bộ tệp &#96;.map&#96; (&#96;find ./frontend/.next -name '*.map' -delete&#96;) khỏi ảnh production vì tệp &#96;.map&#96; công khai cho phép bất kỳ ai dựng lại toàn bộ mã nguồn frontend.

## 6. Chuỗi nối bốn trụ cột từ ảnh chụp màn hình người dùng (Bài 7.4)
Khi bộ xử lỗi tập trung gắn tag &#96;request_id&#96; và &#96;trace_id&#96; từ &#96;AsyncLocalStorage&#96; lên phạm vi Sentry, ghi &#96;requestId&#96;, &#96;traceId&#96; và &#96;sentryEventId&#96; vào dòng log lỗi có cấu trúc, đồng thời trả &#96;requestId&#96; trong thân phản hồi JSON hiển thị nhỏ ở hộp thoại lỗi: từ ảnh chụp màn hình của người dùng ta tra ngay &#96;requestId&#96; trong log để đọc mọi dòng trước khi lỗi và lấy &#96;sentryEventId&#96; mở đúng sự kiện lỗi; ngược lại từ vấn đề Sentry ta dùng &#96;request_id&#96; nhảy sang log và dùng &#96;trace_id&#96; mở biểu đồ thác trace.

## 7. Quyết định tự dựng GlitchTip hay dùng dịch vụ trên VPS 6 GB của LabFlow (Bài 7.5)
Tự dựng GlitchTip trên chính VPS 6 GB của LabFlow đòi khoảng ~1 GB RAM cho hai container (&#96;glitchtip&#96; + &#96;glitchtip-worker&#96;), thêm một cơ sở dữ liệu PostgreSQL thứ hai phải sao lưu/di trú, và lưu sự kiện trên đúng ổ đĩa từng có nguy cơ đầy đĩa — vi phạm nguyên tắc không chạy hệ thống theo dõi trên chính cái máy nó đang canh chừng (đúng lúc sự cố cần nó nhất thì nó chết cùng đĩa). Với luật chỉ báo 5xx, LabFlow dùng rất ít so với gói miễn phí 5.000 sự kiện/tháng của dịch vụ managed, nên giữ gói miễn phí bên ngoài và dành RAM cho PostgreSQL; chỉ tự dựng GlitchTip khi có máy riêng kèm yêu cầu nơi lưu dữ liệu hoặc lưu lượng lớn.

## 8. Biên bản tắt có chủ ý bài kiểm CI AI (&#96;eval:cv-fabrication&#96; — Bài 7.5)
- WHY (Vì sao tắt): Bí mật &#96;AI_GATEWAY_KEY&#96; đã bị gỡ khỏi CI vì tài khoản AI hết tín dụng; thêm lại khoá chỉ đổi HTTP 403 thành lỗi hết tín dụng nên CI vẫn đỏ ở cả hai đường. Khi vắng bí mật, bài kiểm gọi &#96;t.skip(...)&#96; và thoát mã 0 để giữ CI xanh trung thực.
- COST (Cái giá phải trả): Hiện không còn chốt CI tự động canh chừng việc mô hình AI bịa ra con số thống kê trong phần nhận xét CV khi nguyên bản không có số.
- FALLBACK (Đường lùi thủ công): Chạy tay cục bộ bằng &#96;AI_GATEWAY_KEY=&lt;key&gt; node --test 05-ci-honest-skip.test.mjs&#96; (tương ứng &#96;npm run eval:cv-fabrication&#96; trong kho thật); hôm nay nếu chạy không có khoá sẽ in &#96;SKIPPED&#96; một cách minh bạch.
- RE-ENABLE (Công thức &amp; điều kiện bật lại): Sau khi nạp tiền cho tài khoản cổng AI, thêm lại bí mật &#96;AI_GATEWAY_KEY&#96; vào cấu hình biến môi trường CI — không cần sửa mã nguồn, bước kiểm sẽ tự động chuyển từ &#96;SKIP&#96; sang chạy thật.</code></pre>
  <p><strong>5. Model answer — Task 1A Four-Lens Check:</strong></p>
  <ul>
    <li><strong>Q1 (How many distinct users?):</strong> <strong>Error Tracking</strong> (via opaque <code>setUser({ id })</code> on each grouped issue) tells you whether 4,120 crashes hit 1 retrying user or 4,120 distinct users. A Prometheus counter (<code>1 counter series</code>) cannot carry <code>user_id</code> as a label without blowing up cardinality, so it only reports total volume and rate.</li>
    <li><strong>Q2 (Which release introduced it?):</strong> <strong>Error Tracking</strong> (via immutable git-SHA <code>release</code> tags) records <em>First seen in release X</em>, assigns an owner, and flips a <code>RESOLVED</code> issue to <code>REGRESSED</code> if it returns in a newer commit. Traces sampled at 1% (<code>41</code> out of <code>4,120</code>) show the execution path of individual requests, but they miss rare crashes and do not collapse occurrences by code location into a lifecycle-tracked issue.</li>
    <li><strong>Q3 (30-day log cost &amp; remaining roles of Logs/Traces):</strong> At ~2 KB/line × 4,120/day × 30 days ≈ <strong>247 MB/month</strong> for a single repeating stack trace alone. Once Error Tracking groups the crash and hands you its <code>request_id</code> and <code>trace_id</code>, <strong>Logs</strong> still supply the step-by-step domain narrative right before the crash for that request, and <strong>Traces</strong> show which downstream hop (DB, R2, LLM gateway) stalled or failed along the waterfall.</li>
  </ul>
  <p><strong>End-to-end live verification output from <code>node serve-error-demo.mjs</code>:</strong></p>
  <div class="out">=== TASK 6B: LIVE VENDOR-NEUTRAL ENVELOPE DEMO (LABFLOW :19548 -&gt; MINI-GLITCHTIP :19549) ===
[PHASE A: NO-OP DSN=""] httpStatus=500 requestId=req_noop_0001 envelopesReceived=0
[PHASE B: 4XX FILTER]   404=404 P2002=409 ("Gia tri da ton tai") envelopesReceived=0
[PHASE B: ENVELOPES]    received=3 totalBytes=2838 groupedIssues=1
[PHASE B: ISSUE #1]     title="TypeError: Cannot read properties of undefined (reading 'id')" count=3 affectedUsers=2 release=7a4e19c tags={"request_id":"V1StGXR8_003","trace_id":"4bf92f3577b34da6a3ce929d0e0e4703"}
[PHASE B: 4-PILLAR LOG] response.requestId=V1StGXR8_003 log.requestId=V1StGXR8_003 log.traceId=4bf92f3577b34da6a3ce929d0e0e4703 log.sentryEventId=evt_0003 piiClean=true
  PASS - Phase A no-op sent 0 envelopes &amp; returned requestId
  PASS - Phase B mapped Prisma P2002 -&gt; 409 without sending envelope
  PASS - Phase B sent exactly 3 envelopes grouped into 1 issue
  PASS - Phase B tracked 2 affected users with release 7a4e19c
  PASS - Phase B preserved request_id &amp; trace_id on both issue tags and error log
  PASS - Phase B zero PII leaked inside wire envelope payload
TASK 6B AUDIT : PASS</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Server-side grouping rule for third-party minified stacks:</strong> extend <code>IssueStore</code> to support a configurable server-side fingerprint rule list (for example, matching <code>name === &#39;DatabaseConnectionError&#39;</code> and forcing <code>[&#39;pg-pool-disconnect&#39;]</code> even when an older deployed client didn&#39;t set a custom fingerprint). <em>Done when:</em> two simulated clients running different releases still merge into one issue without modifying client code.</li>
  <li><strong>Per-fingerprint client rate limiting:</strong> upgrade <code>EventRateLimiter</code> from a global window cap to a two-level cap (per-fingerprint max <code>3</code> events/min AND global max <code>10</code> events/min) so a noisy bug cannot starve out a brand-new critical crash from being reported. <em>Done when:</em> 30 events of Bug A consume only 3 slots, leaving room for Bug B to report immediately.</li>
  <li><strong>Real VLQ source-map decoder or Debug ID lookup:</strong> replace the flat <code>file:line:col</code> JSON lookup in <code>resolveMinifiedFrame</code> with Sentry&#39;s modern <code>debug_id</code> matching (matching a UUID injected into both the minified bundle and its <code>.map</code> file) so source maps work even if a CDN rewrites filenames. <em>Done when:</em> lookup succeeds by <code>debugId</code> regardless of the minified filename.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In backend internships (FPT Software OJT, product startups, and mid-size Node.js/Spring Boot teams), you will regularly own or review <code>errorHandler.ts</code>, Sentry/Datadog/Bugsnag initialization, CI source-map pipelines, and weekly issue triage. Teams judge junior engineers heavily on whether they build <em>clean signal</em> instead of noisy dashboards that leak tokens.</p>
<ul>
  <li><strong>Interview Q1: "We already have structured JSON logs in Loki and error-rate metrics in Prometheus. Why pay for Sentry or run GlitchTip?"</strong><br><em>Model answer:</em> Metrics only tell you error rate went up; logs store 4,120 duplicate stack traces without knowing they are the same bug. An error tracker provides <strong>grouping by fingerprint</strong>, turning thousands of occurrences into one trackable issue with first-seen release, affected user count, assignee, and automatic regression detection when a resolved bug reappears in a later release.</li>
  <li><strong>Interview Q2: "Our Sentry dashboard hit 50,000 events in two days and shows hundreds of nearly identical issues. How do you investigate and fix it?"</strong><br><em>Model answer:</em> First check whether <code>4xx</code> client errors or unmapped ORM errors (like Prisma <code>P2002</code>) are being sent and restrict reporting to <code>5xx</code> + invariant violations. Second, look for interpolated variable IDs inside error messages (over-splitting) and move IDs into structured context/tags while keeping messages static. Third, add a client-side rate limiter in <code>beforeSend</code> and check retry loops so a single outage cannot burn the monthly quota.</li>
  <li><strong>Interview Q3: "How do you prevent customer PII and JWT tokens from leaking into a third-party error tracker, and how do you still count affected users?"</strong><br><em>Model answer:</em> Set <code>sendDefaultPii: false</code>, strip <code>Authorization</code>/<code>Cookie</code> headers and bodies in <code>beforeSend</code>, scrub emails/phones/tokens from exception messages, URL paths/query strings, and custom context, and drop or scrub <code>breadcrumbs</code> (especially <code>console</code> and HTTP breadcrumbs). For impact counting, call <code>setUser({ id })</code> with ONLY an opaque internal user ID — never email, name, or IP — and verify by triggering a real staging crash and inspecting the stored event JSON.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Grouping &amp; Fingerprint</span><span class="v">Hashing exception type and top in-app stack frames so thousands of identical occurrences collapse into one issue.</span></div>
  <div class="kv"><span class="k">Over-splitting vs. Over-grouping</span><span class="v">The two grouping failures: variable IDs in messages split one bug into thousands of issues; swallowing <code>Error.cause</code> merges unrelated bugs into one.</span></div>
  <div class="kv"><span class="k">Breadcrumb</span><span class="v">An automatically recorded trail of recent HTTP calls, navigations, or console logs before a crash — a common blind spot for PII leaks.</span></div>
  <div class="kv"><span class="k">sendDefaultPii &amp; beforeSend</span><span class="v">Client-side privacy controls that strip headers, cookies, IPs, URLs, and sensitive fields before an event leaves your Node process.</span></div>
  <div class="kv"><span class="k">Immutable Release (Git SHA)</span><span class="v">A unique build identifier (<code>git rev-parse --short HEAD</code>) required for accurate first-seen tracking, regression alerts, and non-colliding source maps.</span></div>
  <div class="kv"><span class="k">Source Map</span><span class="v">A build-time mapping file that decodes minified frontend stack frames back to original TypeScript files/lines — uploaded at build, then deleted before shipping.</span></div>
  <div class="kv"><span class="k">DSN (Data Source Name)</span><span class="v">A URL containing public key, host, and project ID pointing the SDK at Sentry Cloud, self-hosted GlitchTip, or no-op when empty.</span></div>
  <div class="kv"><span class="k">Honest CI SKIP</span><span class="v">Skipping a credential-dependent check cleanly with exit code <code>0</code> plus a 4-field decision record (WHY / COST / FALLBACK / RE-ENABLE) so green CI stays truthful.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>5xx-only + Prisma mapping:</strong> map known ORM codes (<code>P2002</code> → 409, <code>P2025</code> → 404) before checking <code>statusCode &gt;= 500</code>, never send 4xx/disconnects/handled fallbacks to the error tracker, and never swallow errors silently in a <code>catch</code> block.</li>
  <li><strong>Clean grouping + quota guard:</strong> keep error messages static (variables go into context), preserve original failures with ES2022 <code>{ cause: e }</code>, override fingerprints only with clear intent (<code>{{ default }}</code>), and protect your quota client-side in <code>beforeSend</code>.</li>
  <li><strong>Defense-in-depth PII scrubbing:</strong> pair <code>sendDefaultPii: false</code> with scrubbing across messages, URL paths/queries, custom <code>extra</code>, and <code>breadcrumbs</code>; attach only an opaque <code>user.id</code> so impact counts remain accurate.</li>
  <li><strong>Four pillars, one key:</strong> stamp every build with an immutable git SHA release, delete <code>.map</code> files after upload, and wire the four correlation lines (<code>request_id</code>, <code>trace_id</code>, <code>sentryEventId</code>, plus <code>requestId</code> in the user response).</li>
  <li><strong>Vendor-neutral &amp; honest operations:</strong> keep DSN in config (empty = no-op), never self-host GlitchTip on the same small 6 GB VPS it monitors, and document any intentionally skipped check with WHY, COST, FALLBACK, and RE-ENABLE.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Node.js Documentation — process (uncaughtException &amp; unhandledRejection)</span><span class="lc-sub">Official reference for process-level crash events that catch failures outside Express try/catch blocks.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/async_context.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">Node.js Documentation — AsyncLocalStorage</span><span class="lc-sub">How requestId and traceId flow automatically into errorHandler.ts so logs, traces, and error events share one lookup key.</span></span>
</a>
<a class="link-card" href="https://opentelemetry.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔭</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry Documentation</span><span class="lc-sub">How W3C trace_id links grouped error issues directly back to distributed waterfall traces across services.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Principles behind signal-over-noise triage, actionable alerts, and keeping operational dashboards trustworthy.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài thực hành Lab · Lỗi: trụ cột có tên người gắn kèm</span>
<h2>Theo dõi lỗi cho LabFlow: phân loại 5xx, gom nhóm, lọc PII, release git SHA, nối bốn trụ cột &amp; phong bì trung lập nhà cung cấp</h2>
<p class="lead">Tự tay xây dựng và gia cố trụ cột quan sát thứ tư cho LabFlow bằng thuần Node.js không cần cài gói ngoài: ánh xạ lỗi Prisma <code>Pxxxx</code> về mã 4xx an toàn đồng thời vá bẫy nuốt lỗi <code>catch</code> im lặng, sửa trọn cả hai kiểu hỏng gom nhóm (chẻ quá nhỏ và gộp quá to với ES2022 <code>Error.cause</code>) cùng lớp bảo vệ hạn mức phía client, bịt kín cả bốn đường rò PII (dữ liệu định danh cá nhân) kể cả breadcrumbs trong khi vẫn giữ ngoại lệ <code>user.id</code> mờ đục để đếm số người dùng bị ảnh hưởng, nối bản phát hành git SHA bất biến, source map và đủ bốn trụ cột bằng bốn dòng mã, rồi chạy thực tế bộ thu phong bì tương thích GlitchTip trên cổng <code>19548–19549</code> cùng bài kiểm CI <code>SKIP</code> trung thực.</p>

<h3>🎬 Bối cảnh</h3>
<p>Một tuần sau khi nối trace phân tán ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-6">Lab 6</a>, dự án <strong>LabFlow</strong> (nền tảng đặt phòng lab và ghi chú thí nghiệm đồ án SWP391 chạy trên một VPS 6 GB RAM — <code>nginx</code> → <code>labflow_backend</code> → PostgreSQL qua Prisma + Redis + cổng LLM/R2, mô phỏng đúng kiến trúc thực tế của <code>cuongthai.com</code>) phát hành bản dựng <code>7a4e19c</code> và dính liền năm sự cố theo dõi lỗi trong cùng một cuối tuần:</p>
<ol>
  <li><strong>12.000 "lỗi" rác làm ngập bảng điều khiển + lộ tên bảng Postgres + bẫy nuốt lỗi <code>catch</code> im lặng:</strong> bộ xử lỗi tập trung của LabFlow đang gửi mọi mã <code>4xx</code> (dữ liệu sai, token hết hạn, ghi chú đã xoá), các lỗi Prisma thô <code>P2002</code>/<code>P2025</code>/<code>P2003</code> dưới dạng 500 (biếu không tên bảng và cột Postgres cho người dùng cuối!), lỗi ngắt tab giữa chừng (<code>ECONNRESET</code>), request bị huỷ (<code>AbortError</code>), các lần thử lại đã thành công ở lượt sau, và lỗi <code>503</code> từ cổng LLM đã có model dự phòng xử lý. Trong khi đó, tác vụ tạo ảnh thu nhỏ lại bọc bằng <code>catch (err) { logger.error(...); }</code> rồi cho chạy tiếp — biến một lỗi vi phạm bất biến (invariant violation) thành lỗi tàng hình vĩnh viễn.</li>
  <li><strong>Hỏng cả hai chiều gom nhóm cùng lúc + bão thử lại đốt sạch hạn mức:</strong> một hàm trợ giúp ném <code>new Error(&#96;Note &#36;{noteId} lookup failed for user &#36;{userId}&#96;)</code>, chẻ 25 lần hỏng y hệt nhau thành 25 vấn đề (issue) riêng lẻ mỗi cái 1 sự kiện nên chẳng có cảnh báo nào vượt ngưỡng (<em>chẻ quá nhỏ</em>). Một hàm bọc route dùng chung lại bắt mọi lỗi rồi ném <code>new Error(&#39;Request failed&#39;)</code> mà quên <code>{ cause: e }</code>, gộp phăng lỗi hết giờ Postgres, lỗi <code>TypeError</code> và lỗi xác thực Redis vào MỘT vấn đề khổng lồ không đọc nổi (<em>gộp quá to</em>). Tệ hơn, giới hạn tốc độ phía client đang tắt — một cơn bão thử lại ở 500 request/giây × 3 lần thử × 60 giây sẽ đốt <strong>90.000 sự kiện chỉ trong một phút</strong>.</li>
  <li><strong>Dữ liệu cá nhân (PII — Personally Identifiable Information) rò rỉ qua bốn cánh cửa khác nhau:</strong> một thành viên để bật <code>sendDefaultPii: true</code> và <code>tracesSampleRate: 1.0</code>. Ngay cả sau khi tắt <code>sendDefaultPii: false</code> và xoá header <code>Authorization</code> cùng <code>Cookie</code>, sự kiện lỗi gửi ra ngoài vẫn mang theo email sinh viên ngay trong thông điệp lỗi (<code>message</code>), email + chuỗi <code>?token=eyJ...</code> của endpoint SSE (Server-Sent Events) trong <code>request.url</code>, mật khẩu trong ngữ cảnh tự đặt <code>extra</code>, và cả JWT sống lẫn mật khẩu từ dòng <code>console.log</code> nằm gọn trong mảng <code>breadcrumbs</code> (vụn đường)!</li>
  <li><strong>Nhãn bản phát hành (release) nói dối, source map bị ghi đè, và bốn trụ cột đứt gãy:</strong> các lần deploy dùng chung chuỗi <code>1.4.0</code> trong <code>package.json</code> thay vì mã commit git SHA bất biến — làm hỏng hoàn toàn cơ chế phát hiện tái phát (regression) và âm thầm ghi đè source map (bản đồ mã nguồn) frontend khiến stack trace cũ giải mã ra <strong>sai tệp và sai dòng mã</strong>. Bản dựng <code>.next/</code> còn quên xoá tệp <code>.map</code>, phơi bày công khai mã nguồn frontend. Và khi sinh viên gửi ảnh chụp màn hình báo lỗi, đội hỗ trợ không cách nào tra từ hộp thoại lỗi sang log, vấn đề Sentry hay trace Lab 6 vì thiếu đúng bốn dòng nối.</li>
  <li><strong>Nỗi lo khoá chặt vào nhà cung cấp &amp; CI đỏ vì một bài kiểm AI đã hết tín dụng:</strong> có bạn đề xuất tự dựng GlitchTip (máy chủ theo dõi lỗi mã nguồn mở tương thích Sentry) ngay trên chính VPS 6 GB của LabFlow (ngốn thêm ~1 GB RAM + một Postgres thứ hai trên đúng ổ đĩa từng có sự cố đầy đĩa). Cùng lúc, CI chuyển đỏ vì tài khoản AI hết tín dụng nên bí mật <code>AI_GATEWAY_KEY</code> đã bị gỡ, khiến bài kiểm chống bịa số liệu CV ném HTTP 403 thay vì tự bỏ qua (<code>SKIP</code>) sạch sẽ kèm biên bản quyết định.</li>
</ol>
<p>Hãy giữ ba <strong>liên tưởng đời thường</strong> này trong đầu xuyên suốt bài lab:</p>
<ul>
  <li><strong>Trình theo dõi lỗi so với log = bảng phân loại bệnh án ở phòng cấp cứu so với cuộn băng camera giám sát:</strong> 4.120 dòng log giống 4.120 khung hình camera rời rạc — bạn phải tự mở đọc từng khung mới nhận ra chúng đều là cùng một bậc thang hỏng. Trình theo dõi lỗi gom cả 4.120 sự kiện vào <strong>một hồ sơ bệnh án duy nhất</strong> có ngày phát hiện đầu tiên, số người bị ảnh hưởng, người phụ trách và trạng thái (đang mở / đã giải quyết / tái phát).</li>
  <li><strong>Bốn đường rò PII = khoá cửa chính nhưng để mở toang ba cửa sổ và khe thư:</strong> đặt <code>sendDefaultPii: false</code> mới chỉ khoá cửa chính (header/cookie/IP mặc định), còn thông điệp lỗi có nội suy biến, đường dẫn URL, túi ngữ cảnh <code>extra</code> tự truyền và mảng <code>breadcrumbs</code> là bốn lỗ hổng khác khiến mật khẩu và token đi thẳng sang máy chủ bên thứ ba suốt 90 ngày.</li>
  <li><strong>Bỏ qua (<code>SKIP</code>) có ghi nhận = treo biển "Thang máy tạm ngưng — Lý do &amp; cách bật lại" so với rút dây đèn báo hỏng:</strong> một cảnh báo bị tắt tiếng không ghi chép nhìn bên ngoài y hệt "hệ thống đang chạy tốt" cho tới khi sự cố nổ ra; còn một biên bản 4 mục biến điểm mù thành quyết định kỹ thuật kiểm tra lại được.</li>
</ul>
<div class="callout danger">
  <p><strong>Góc độ bảo mật &amp; kẻ xấu — bốn cách cấu hình theo dõi lỗi cẩu thả biến thành lỗ hổng thật:</strong> (1) <strong>Do thám lược đồ cơ sở dữ liệu qua lỗi Prisma 500 thô:</strong> trả thẳng <code>Unique constraint failed on (&#96;users&#96;.&#96;email&#96;)</code> về client là biếu không tên bảng, tên cột và tên ràng buộc Postgres cho kẻ tấn công. (2) <strong>Chiếm phiên đăng nhập qua báo cáo lỗi gửi bên thứ ba:</strong> một lỗi 500 chưa bắt trên route đã đăng nhập hoặc tuyến SSE (<code>?token=eyJ...</code>) có thể chép JWT còn hiệu lực hoặc cookie <code>backend_token</code> qua header hay HTTP breadcrumb lên kho bên ngoài lưu 90 ngày mà cả nhóm đều đọc được. (3) <strong>Lộ toàn bộ mã nguồn frontend qua tệp <code>.map</code> quên xoá:</strong> giữ lại <code>.next/static/chunks/*.js.map</code> trong ảnh production cho phép bất kỳ ai tải về và khôi phục trọn vẹn mã TypeScript gốc. (4) <strong>Tấn công đốt cạn hạn mức (Quota Exhaustion DoS):</strong> kẻ xấu chỉ cần gửi liên tục yêu cầu gây lỗi 500 vào một endpoint không có giới hạn tốc độ <code>beforeSend</code> ở phía client là có thể đốt sạch gói sự kiện cả tháng trong vài phút, làm bạn mù toàn tập đúng lúc tấn công thật diễn ra.</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 2,5–3,5 giờ (nên chia 2 buổi: Buổi 1 làm Nhiệm vụ 1–3 về phân loại, gom nhóm và lọc PII; Buổi 2 làm Nhiệm vụ 4–6 về bản phát hành/source map/nối bốn trụ cột, DSN trung lập nhà cung cấp + CI <code>SKIP</code> trung thực và chạy demo phong bì trực tiếp). Lab luyện trọn bộ năm bài Chương 7: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-1-loi-khong-phai-log">7.1 Một lỗi không phải một dòng log</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-2-gom-nhom">7.2 Gom nhóm: khi một lỗi biến thành mười nghìn vấn đề</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">7.3 Dữ liệu cá nhân trong báo cáo lỗi</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-4-release-va-noi-lai">7.4 Bản phát hành, source map, và nối bốn trụ cột lại</a>, và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-5-khong-can-nha-cung-cap">7.5 Chạy nó không cần nhà cung cấp, và bài kiểm CI cố ý tắt</a>. Liên hệ thêm <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Bài 1.2 (Kỷ luật PII trong log)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Bài 3.2 (AsyncLocalStorage)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-5-4-xu-ly-loi">Node.js 5.4 — Xử lý lỗi tập trung</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-2-3-javascript">Gỡ lỗi có phương pháp 2.3 — Stack trace JS &amp; source map</a>, và <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-5-do-phu-flaky-ci">Node.js 14.5 — Độ phủ, test chập chờn và CI</a>; bước kế tiếp về phép kiểm sức khoẻ sẽ học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">Chương 8</a> và nhảy ba cú bấm trên bảng theo dõi ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Chương 10</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Phân loại &amp; Prisma</span><span class="lz-d">So sánh 4 lăng kính, ánh xạ Prisma <code>P2002</code>/<code>P2025</code> về 4xx an toàn, chỉ báo 5xx, vá bẫy <code>catch</code> im lặng.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Gom nhóm &amp; hạn mức</span><span class="lz-d">Sửa chẻ quá nhỏ &amp; gộp quá to (<code>Error.cause</code> + khung ứng dụng), thêm vân tay tường minh &amp; giới hạn tốc độ client.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Lọc 4 đường rò PII</span><span class="lz-d">Siết <code>sentry-policy.json</code>, bịt message/URL/extra/breadcrumbs, giữ <code>user.id</code> mờ đục đếm ảnh hưởng.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Release &amp; 4 trụ cột</span><span class="lz-d">Bắt buộc git SHA, phát hiện tái phát <code>REGRESSED</code>, giải mã source map theo release, nối 4 trụ cột bằng 4 dòng.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">DSN &amp; CI SKIP sạch</span><span class="lz-d">Phân tích DSN Sentry/GlitchTip/no-op rỗng, mã hoá luật chọn VPS 6 GB, sửa bài test CI đỏ thành <code>t.skip()</code> trung thực.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Phiếu &amp; demo thật</span><span class="lz-d">Hoàn thiện phiếu 8 mục <code>quyet-dinh-tat-kiem.md</code> và chạy thật LabFlow (:19548) → Mini-GlitchTip (:19549).</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">HTTP Request + ALS</span><span class="lz-v">Truyền <code>X-Request-ID</code> và W3C <code>traceparent</code> xuyên suốt qua <code>AsyncLocalStorage</code> mọi bước bất đồng bộ</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ xử lỗi tập trung</span><span class="lz-v">Ánh xạ Prisma <code>Pxxxx</code> → 4xx an toàn; bỏ qua 4xx/ngắt kết nối/huỷ; đếm fallback thành chỉ số; chỉ báo 5xx &amp; bất biến</span></div>
  <div class="lz-layer"><span class="lz-k">Gom nhóm &amp; Tẩy PII</span><span class="lz-v">Bóc chuỗi <code>Error.cause</code>, bỏ khung <code>node_modules</code>, giới hạn tốc độ phía client, tẩy cả 4 đường rò PII + breadcrumbs, gắn <code>user.id</code> mờ đục</span></div>
  <div class="lz-layer"><span class="lz-k">Cầu nối 4 trụ cột</span><span class="lz-v">Gắn tag <code>request_id</code> + <code>trace_id</code> lên sự kiện lỗi, ghi <code>sentryEventId</code> vào log, trả <code>requestId</code> trong thân JSON cho người dùng</span></div>
  <div class="lz-layer"><span class="lz-k">Kênh gửi trung lập</span><span class="lz-v"><code>SENTRY_DSN</code> rỗng → no-op không gọi mạng; có URL DSN → POST phong bì chuẩn Sentry tới Sentry Cloud hoặc Mini-GlitchTip (<code>127.0.0.1:19549</code>)</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi làm được: phân tách rõ lỗi 5xx và vi phạm bất biến cần báo với lỗi 4xx phía người dùng, lỗi Prisma <code>Pxxxx</code>, lỗi ngắt kết nối và lỗi thượng nguồn đã có đường lùi — đồng thời thay thế khối <code>catch</code> im lặng bằng chỉ số có tên hoặc báo cáo lỗi.</li>
  <li>Tôi làm được: chẩn đoán và sửa cả hai kiểu hỏng gom nhóm (nội suy ID gây chẻ quá nhỏ; mất lỗi gốc gây gộp quá to bằng ES2022 <code>Error.cause</code>), ghi đè <code>setFingerprint</code> với <code>{{ default }}</code> đúng lúc, và chặn bão sự kiện đốt hạn mức ngay từ phía client.</li>
  <li>Tôi làm được: gia cố <code>sendDefaultPii: false</code> bằng lọc nhiều lớp trong <code>beforeSend</code> và <code>beforeBreadcrumb</code> xuyên suốt thông điệp lỗi, đường dẫn/truy vấn URL, ngữ cảnh tự đặt và breadcrumbs trong khi vẫn giữ <code>user.id</code> mờ đục để đếm số người bị ảnh hưởng.</li>
  <li>Tôi làm được: bắt buộc chuỗi bản phát hành bằng git SHA bất biến cho phát hiện tái phát và giải mã source map đúng phiên bản, kiểm tra sạch tệp <code>.map</code> trước khi đóng gói, và viết trọn 4 dòng nối ảnh chụp người dùng ↔ log ↔ trace ↔ sự kiện lỗi.</li>
  <li>Tôi làm được: chuyển đổi mượt mà giữa no-op, Sentry Cloud và máy chủ nhận phong bì tương thích GlitchTip chỉ bằng biến môi trường <code>SENTRY_DSN</code>, lập luận sòng phẳng giữa gói miễn phí và tự dựng trên VPS 6 GB, và cài bài kiểm CI <code>SKIP</code> trung thực kèm biên bản 4 trường.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt khi (toàn bài lab):</strong></p>
  <ul>
    <li>Cả 8 lệnh kiểm chứng (<code>01</code> tới <code>05a</code>, <code>node --test 05-ci-honest-skip.test.mjs</code> cả khi thiếu lẫn khi có <code>AI_GATEWAY_KEY</code>, <code>06-audit-and-decision.mjs</code>, và <code>serve-error-demo.mjs</code>) đều đạt với mã thoát <code>0</code> mà không sửa bất kỳ script kiểm nào hay tệp <code>data/*.json</code>.</li>
    <li><code>01-triage-and-prisma-map.mjs</code> in ra <code>reported=2 ignored4xx=6 ignoredDisconnectOrAbort=2 metricOnly=2 leakedInternals=0</code> và <code>recoverableMetric=1 reportedInvariants=1</code>.</li>
    <li><code>02-grouping-and-quota.mjs</code> gom 25 lỗi tìm ghi chú thành <code>issues=1</code> (<code>alertFired=true</code>), tách 3 lỗi gốc bị bọc thành <code>3</code> vấn đề riêng, loại khung <code>node_modules</code>, gom 3 timeout cổng AI, chẻ <code>fetch failed</code> theo 2 host, tính đúng <code>90000</code> sự kiện/phút, và chặn cơn bão 50 sự kiện ở mức <code>10</code> nhận / <code>40</code> vứt.</li>
    <li><code>03-pii-scrubbing-audit.mjs</code> báo <code>leaksFound=0</code> trên toàn bộ chuỗi JSON xuất đi (kể cả breadcrumbs), xoá sạch breadcrumb console, giữ lại trường an toàn <code>noteId</code>, và xuất <code>userObject={"id":"u_101"}</code> với <code>affectedUsers=2</code> trên <code>10</code> sự kiện.</li>
    <li><code>04-release-sourcemap-4pillars.mjs</code> từ chối nhãn thay đổi được (<code>latest</code>, <code>main</code>, <code>1.4.0</code>), chuyển vấn đề đã giải quyết sang <code>REGRESSED</code> ở <code>9f8e7d6</code>, giải mã bản <code>a1b2c3d</code> về đúng <code>NoteList.tsx:42:18</code>, bắt 2 tệp <code>.map</code> lọt lưới, và vượt qua kiểm tra vòng khép kín 4 trụ cột.</li>
    <li><code>05-vendor-neutral-and-skip.mjs</code> qua toàn bộ luật DSN và chọn hạ tầng; <code>node --test 05-ci-honest-skip.test.mjs</code> thoát <code>0</code> với <code>pass 2 / skipped 1 / fail 0</code> khi không có khoá, và <code>pass 3 / skipped 0 / fail 0</code> khi cấp <code>AI_GATEWAY_KEY=demo-local-key</code>.</li>
    <li><code>06-audit-and-decision.mjs</code> đạt <code>8/8</code> cho <code>quyet-dinh-tat-kiem.md</code>, và <code>serve-error-demo.mjs</code> chứng minh chạy thật Pha A no-op (<code>0</code> phong bì) cùng Pha B gửi Mini-GlitchTip (<code>3</code> phong bì → <code>1</code> vấn đề gom nhóm, <code>affectedUsers=2</code>, <code>piiClean=true</code>) trên <code>127.0.0.1:19548–19549</code>.</li>
  </ul>
</div>
<h4>Sản phẩm nộp bài</h4>
<ul>
  <li>Bốn tệp bạn trực tiếp chỉnh sửa trong <code>obs-lab-7/</code>: <code>lib/error-kit.mjs</code>, <code>configs/sentry-policy.json</code>, <code>05-ci-honest-skip.test.mjs</code> và <code>quyet-dinh-tat-kiem.md</code> (giữ nguyên <code>data/*.json</code>, các runner <code>01</code>–<code>05a</code>, <code>06-audit-and-decision.mjs</code> và <code>serve-error-demo.mjs</code>).</li>
  <li>Output terminal chứng minh mọi nhiệm vụ đã xanh (<code>TASK 1 AUDIT : PASS</code> tới <code>TASK 6B AUDIT : PASS</code>, cộng cả hai lần chạy <code>node --test</code>).</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22+ trên macOS, Linux hoặc Windows (Git Bash / WSL). Không cần <code>npm install</code> và không cần bật Docker — toàn bộ bài lab dùng module có sẵn của Node.js (<code>node:async_hooks</code>, <code>node:crypto</code>, <code>node:fs</code>, <code>node:http</code>, <code>node:test</code>, <code>node:assert/strict</code> và hàm <code>fetch</code> tích hợp). Nhiệm vụ 1–6A không mở cổng mạng nào; Nhiệm vụ 6B bật hai máy chủ nội bộ ngắn hạn trên <code>127.0.0.1:19548</code> và <code>127.0.0.1:19549</code> rồi tự đóng sạch dưới 2 giây.</p>
<p class="note-ct"><strong>Lưu ý về phép đo và tính tất định:</strong> mọi khối <code>.out</code> bên dưới được chép nguyên văn từ lần chạy thật trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong> — máy bạn sẽ khác nhẹ ở các giá trị thời gian). Cụ thể, chuỗi ngẫu nhiên 32 ký tự hex <code>log.sentryEventId</code> ở Nhiệm vụ 4 và thời lượng mili-giây trong <code>node --test</code> ở Nhiệm vụ 5B sẽ khác nhau ở mỗi lần chạy — mọi điều kiện "Đạt khi" đều kiểm theo bất biến cấu trúc và số đếm, không dựa vào số ngẫu nhiên hay ms. Ngoài ra, Bài 7.1 ước lượng ~2 KB/dòng cho một stack Express + Prisma đầy đủ (~8 MB cho 4.120 dòng), còn mẫu gọn 13 khung ở Nhiệm vụ 1 đo thật ra <code>1.071 B/dòng</code> (<code>4.309 KB</code> tổng cộng) — stack thực tế trên production còn nặng hơn nhiều.</p>
<p>Kiểm tra phiên bản Node.js trước:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cây thư mục khởi đầu sẽ được tạo trong <code>obs-lab-7/</code>:</p>
<pre><code class="language-text">obs-lab-7/
├── configs/
│   └── sentry-policy.json             # BROKEN: sendDefaultPii=true, tracesSampleRate=1.0, empty stripHeaders, scrubBreadcrumbs=false
├── data/
│   ├── error-events.json              # 12 LabFlow failure events (4xx, Prisma P2002/P2025/P2003, ECONNRESET, AbortError, 503 fallback, 500s)
│   └── sourcemaps.json                # Minified -&gt; original TS source maps keyed by git SHA (plus overwritten mutable 1.4.0 demo)
├── lib/
│   └── error-kit.mjs                  # Starter error-tracking SDK &amp; server kit with BUGS &amp; TODOs for Tasks 1–5
├── quyet-dinh-tat-kiem.md             # 8-entry Chapter 7 ops audit &amp; 4-field Intentional Disable Decision Record (Task 6A)
├── 01-triage-and-prisma-map.mjs       # Task 1 runner: 4 lenses, Prisma Pxxxx mapping, 5xx-only filter, silent catch fix
├── 02-grouping-and-quota.mjs          # Task 2 runner: over-splitting, over-grouping (Error.cause), fingerprints, quota &amp; rate limiter
├── 03-pii-scrubbing-audit.mjs         # Task 3 runner: 4 PII leak doors + breadcrumbs + opaque user.id exception
├── 04-release-sourcemap-4pillars.mjs  # Task 4 runner: git SHA release, regression, source maps + .map audit, 4-line pillar bridge
├── 05-vendor-neutral-and-skip.mjs     # Task 5A runner: DSN parser, no-op transport, VPS self-host vs managed rule
├── 05-ci-honest-skip.test.mjs         # Task 5B test (&#96;node --test&#96;): BROKEN red CI when secret missing -&gt; fix to honest SKIP
├── 06-audit-and-decision.mjs          # Task 6A runner: audits all 8 entries in quyet-dinh-tat-kiem.md
└── serve-error-demo.mjs               # Task 6B live demo: LabFlow (:19548) -&gt; Mini-GlitchTip Envelope Server (:19549)</code></pre>
<p><strong>Dựng trọn bộ khung khởi đầu</strong> bằng cách chép và chạy duy nhất khối lệnh bash bên dưới trong terminal. Toàn bộ tệp khởi đầu, chính sách lỗi mẫu, tập dữ liệu, tệp kiểm thử, phiếu quyết định và bộ chấm tự động đã nằm đủ ngay tại đây:</p>
<pre><code class="language-bash">mkdir -p obs-lab-7/configs obs-lab-7/data obs-lab-7/lib

cat &lt;&lt;'EOF' &gt; obs-lab-7/configs/sentry-policy.json
{
  "serviceName": "labflow-backend",
  "environment": "production",
  "sendDefaultPii": true,
  "tracesSampleRate": 1.0,
  "stripHeaders": [],
  "stripRequestBody": false,
  "scrubBreadcrumbs": false,
  "dropConsoleBreadcrumbs": false,
  "maxValueLength": 200,
  "normalizeDepth": 3,
  "rateLimit": {
    "maxEvents": 10,
    "windowMs": 60000
  }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/data/sourcemaps.json
{
  "byRelease": {
    "a1b2c3d": {
      "main-4f3a2b1c.js:1:48291": {
        "file": "src/components/notes/NoteList.tsx",
        "line": 42,
        "column": 18,
        "function": "NoteList"
      },
      "main-4f3a2b1c.js:1:12043": {
        "file": "src/components/notes/NoteCard.tsx",
        "line": 19,
        "column": 11,
        "function": "NoteCard"
      }
    },
    "9f8e7d6": {
      "main-4f3a2b1c.js:1:48291": {
        "file": "src/components/bookings/LabSlotPicker.tsx",
        "line": 117,
        "column": 9,
        "function": "LabSlotPicker"
      }
    }
  },
  "sharedMutable140": {
    "main-4f3a2b1c.js:1:48291": {
      "file": "src/components/bookings/LabSlotPicker.tsx",
      "line": 117,
      "column": 9,
      "function": "LabSlotPicker",
      "note": "Overwritten by later deploy that reused version 1.4.0!"
    }
  }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/data/error-events.json
{
  "events": [
    {
      "id": "ev-01",
      "label": "Malformed JSON body (400)",
      "statusCode": 400,
      "name": "ValidationError",
      "message": "Invalid roomId format",
      "route": "POST /api/v1/bookings"
    },
    {
      "id": "ev-02",
      "label": "Expired JWT token (401)",
      "statusCode": 401,
      "name": "UnauthorizedError",
      "message": "Token expired",
      "route": "GET /api/v1/notes"
    },
    {
      "id": "ev-03",
      "label": "Deleted note requested (404)",
      "statusCode": 404,
      "name": "NotFoundError",
      "message": "Note not found",
      "route": "GET /api/v1/notes/:id"
    },
    {
      "id": "ev-04",
      "label": "Prisma P2002 duplicate email",
      "code": "P2002",
      "name": "PrismaClientKnownRequestError",
      "message": "Unique constraint failed on the fields: (&#96;users&#96;.&#96;email&#96;)",
      "route": "POST /api/v1/auth/register"
    },
    {
      "id": "ev-05",
      "label": "Prisma P2025 record not found",
      "code": "P2025",
      "name": "PrismaClientKnownRequestError",
      "message": "An operation failed because it depends on one or more records in table &#96;lab_bookings&#96;",
      "route": "PATCH /api/v1/bookings/:id"
    },
    {
      "id": "ev-06",
      "label": "Prisma P2003 foreign key violation",
      "code": "P2003",
      "name": "PrismaClientKnownRequestError",
      "message": "Foreign key constraint failed on &#96;equipment_loans_room_id_fkey&#96;",
      "route": "POST /api/v1/loans"
    },
    {
      "id": "ev-07",
      "label": "User closed browser tab mid-stream",
      "code": "ECONNRESET",
      "name": "Error",
      "message": "aborted",
      "route": "GET /api/v1/ai/stream"
    },
    {
      "id": "ev-08",
      "label": "Request cancelled by AbortController",
      "name": "AbortError",
      "message": "This operation was aborted",
      "route": "POST /api/v1/ai/chat"
    },
    {
      "id": "ev-09",
      "label": "Transient retry that succeeded on attempt 2",
      "statusCode": 503,
      "name": "UpstreamTimeoutError",
      "message": "Temporary timeout on attempt 1",
      "retriedAndSucceeded": true,
      "route": "POST /api/v1/ai/embed"
    },
    {
      "id": "ev-10",
      "label": "LLM provider 503 handled by fallback model",
      "statusCode": 503,
      "name": "GatewayUpstreamError",
      "message": "Primary gateway returned 503",
      "handledByFallback": true,
      "route": "POST /api/v1/ai/chat"
    },
    {
      "id": "ev-11",
      "label": "Uncaught TypeError in notes service (500)",
      "statusCode": 500,
      "name": "TypeError",
      "message": "Cannot read properties of undefined (reading 'id')",
      "route": "GET /api/v1/notes"
    },
    {
      "id": "ev-12",
      "label": "Invariant violation even after recovery",
      "statusCode": 200,
      "name": "InvariantViolationError",
      "message": "Booking slot count became negative (-1)",
      "invariantViolation": true,
      "route": "POST /api/v1/bookings"
    }
  ]
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/lib/error-kit.mjs
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomBytes } from 'node:crypto';

export const requestContext = new AsyncLocalStorage();

export function currentContext() {
  return requestContext.getStore() ?? null;
}

// ============================================================================
// TASK 1 — Error Triage, Prisma Pxxxx Mapping &amp; Silent Catch Prevention (7.1)
// ============================================================================

/**
 * Map known Prisma errors (&#96;Pxxxx&#96;) to safe 4xx status codes and generic
 * client messages so raw table/column names never leak and 4xx noise never
 * reaches the error tracker.
 *
 * TODO (Task 1):
 * - If err already has a numeric statusCode, keep it (default message: err.message).
 * - If !err.statusCode and typeof err.code === 'string' and /^P&#92;d{4}$/.test(err.code):
 *     - 'P2002' -&gt; { statusCode: 409, message: 'Gia tri da ton tai' }
 *     - 'P2025' -&gt; { statusCode: 404, message: 'Khong tim thay du lieu' }
 *     - other   -&gt; { statusCode: 400, message: 'Yeu cau khong hop le' }
 * - Otherwise fallback to { statusCode: 500, message: 'Loi he thong' }.
 */
export function mapPrismaError(err) {
  // BUG: does not map Prisma Pxxxx codes — surfaces them as raw 500 leaking internals!
  if (err.statusCode) {
    return { statusCode: err.statusCode, message: err.message };
  }
  return { statusCode: 500, message: err.message || 'Loi he thong' };
}

/**
 * Decide whether an error belongs in the error tracker (Sentry / GlitchTip)
 * or should be ignored / counted only as a metric.
 *
 * TODO (Task 1):
 * Return { report: boolean, recordMetric: string | null, reason: string }:
 * - ALWAYS report (&#96;report: true&#96;) if err.invariantViolation === true or err.unhandled === true.
 * - DO NOT report (&#96;report: false&#96;):
 *     - Client disconnect: code 'ECONNRESET' or 'ERR_STREAM_PREMATURE_CLOSE' (reason: 'client_disconnect')
 *     - Cancelled request: name === 'AbortError' (reason: 'aborted')
 *     - Retried and succeeded: err.retriedAndSucceeded === true (recordMetric: 'upstream_retry_recovered_total')
 *     - Upstream 503 handled by fallback: err.handledByFallback === true (recordMetric: 'llm_fallback_total')
 *     - Any 4xx (mappedStatus &gt;= 400 &amp;&amp; mappedStatus &lt; 500) (reason: 'client_4xx')
 * - Report (&#96;report: true&#96;) for all 5xx (mappedStatus &gt;= 500).
 */
export function shouldReportToErrorTracker(err, mappedStatus) {
  // BUG: reports EVERYTHING — floods tracker with 4xx, disconnects, retries, and fallbacks!
  return { report: true, recordMetric: null, reason: 'report_all_bug' };
}

/**
 * Fix the silent catch trap:
 * - If err.recoverable === true, DO NOT swallow silently — increment
 *   metrics.recoverableErrors (kind = err.kind || 'thumbnail_failed') and log.
 * - If err.invariantViolation === true or !err.recoverable, MUST report via
 *   onReport(err) so it gets a first-seen date, user count, and owner.
 *
 * TODO (Task 1): implement the branching logic above.
 */
export function processThumbnailSafely(taskFn, { metrics, logger, onReport }) {
  try {
    return { ok: true, value: taskFn() };
  } catch (err) {
    // BUG: classic silent catch — logs a line nobody reads, neither counts nor reports!
    logger.push({ level: 'error', msg: 'thumbnail_error', error: err.message });
    return { ok: false, recovered: true };
  }
}

// ============================================================================
// TASK 2 — Grouping, Fingerprints, Error.cause &amp; Quota Protection (7.2)
// ============================================================================

/**
 * Build a note-lookup error WITHOUT interpolating variable IDs into the message.
 *
 * TODO (Task 2):
 * - Use a STABLE message: 'Note lookup failed'
 * - Attach { noteId, userId } on err.context (searchable, NOT part of grouping key).
 */
export function buildNoteLookupError(noteId, userId) {
  // BUG (Over-splitting): interpolates noteId &amp; userId into message -&gt; 1 issue per user!
  const err = new Error(&#96;Note &#36;{noteId} lookup failed for user &#36;{userId}&#96;);
  err.statusCode = 500;
  return err;
}

/**
 * Shared route wrapper that preserves the original cause using ES2022 &#96;{ cause }&#96;.
 *
 * TODO (Task 2):
 * - Catch &#96;e&#96; and rethrow &#96;new Error('Request failed', { cause: e })&#96;.
 */
export async function wrapRouteError(fn) {
  try {
    return await fn();
  } catch (e) {
    // BUG (Over-grouping): discards original error &#96;e&#96; — merges all bugs into one mega-issue!
    throw new Error('Request failed');
  }
}

/**
 * Unwrap an ES2022 Error.cause chain to find the innermost root error.
 *
 * TODO (Task 2): follow &#96;cur.cause&#96; while it is an object/Error (guard against cycles).
 */
export function unwrapRootCause(err) {
  // BUG: does not walk err.cause chain
  return err;
}

/**
 * Compute a deterministic grouping fingerprint for an error event.
 *
 * TODO (Task 2):
 * 1. Find root error via unwrapRootCause(event.errorObj ?? event).
 * 2. Filter stack frames: keep ONLY in-app frames (exclude frames whose file
 *    contains 'node_modules' or starts with 'node:').
 * 3. Default parts:
 *    - Start with [root.name || 'Error']
 *    - If in-app frames exist, add top 2 frames as &#96;&#36;{f.fn}@&#36;{f.file}:&#36;{f.line}&#96;
 *    - Else (missing/stripped stack), fall back to [root.name || 'Error', root.message || '']
 * 4. Apply custom fingerprint (&#96;event.fingerprint&#96;):
 *    - If array provided and non-empty: expand '{{ default }}' into the default parts;
 *      keep literal strings as-is.
 * 5. Hash the joined key (&#96;parts.join('|')&#96;) with SHA-256 and return first 16 hex chars
 *    along with the raw key parts: &#96;{ hash, parts }&#96;.
 */
export function computeFingerprint(event) {
  // BUG: ignores Error.cause, ignores node_modules filtering, ignores custom fingerprint,
  // and always includes event.message directly (causing over-splitting &amp; over-grouping!)
  const parts = [event.name || 'Error', event.message || ''];
  const hash = createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 16);
  return { hash, parts };
}

/**
 * Calculate how many error events a retry storm produces.
 * Formula from Lesson 7.2: rps * retriesPerRequest * durationSeconds.
 *
 * TODO (Task 2): return exact integer product.
 */
export function computeRetryStormQuota(rps, retriesPerRequest, durationSeconds) {
  return 0;
}

/**
 * Truncate overly long strings (&#96;maxValueLength&#96;) and clip deeply nested
 * objects (&#96;normalizeDepth&#96;) so one event cannot become a 1 MB JSON payload.
 *
 * TODO (Task 2):
 * - Strings longer than maxValueLength -&gt; slice(0, maxValueLength) + '...[truncated]'
 * - Objects/Arrays deeper than normalizeDepth -&gt; '[Object]' / '[Array]'
 */
export function normalizePayload(value, { maxValueLength = 200, normalizeDepth = 3 } = {}, depth = 0) {
  return value;
}

/**
 * Client-side sliding-window rate limiter used inside beforeSend.
 *
 * TODO (Task 2):
 * - allow(nowMs): drop timestamps older than (nowMs - windowMs);
 *   if timestamps.length &gt;= maxEvents -&gt; increment dropped and return false;
 *   else push nowMs, increment accepted, return true.
 */
export class EventRateLimiter {
  constructor({ maxEvents = 10, windowMs = 60_000 } = {}) {
    this.maxEvents = maxEvents;
    this.windowMs = windowMs;
    this.timestamps = [];
    this.accepted = 0;
    this.dropped = 0;
  }

  allow(nowMs = Date.now()) {
    // BUG: never enforces rate limit (default off!)
    this.accepted++;
    return true;
  }
}

// ============================================================================
// TASK 3 — PII Scrubbing (All 4 Doors + Breadcrumbs) &amp; Safe User ID (7.3)
// ============================================================================

const EMAIL_RE = /[&#92;w.+-]+@[&#92;w-]+&#92;.[&#92;w.]+/g;
const JWT_RE = /eyJ[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+/g;
const PHONE_RE = /&#92;b0&#92;d{9}&#92;b/g;
const SENSITIVE_QUERY_RE = /([?&amp;](?:token|access_token|api_key|secret|password)=)[^&amp;]+/gi;
const SENSITIVE_KEYS = new Set([
  'password',
  'passwd',
  'token',
  'access_token',
  'authorization',
  'cookie',
  'cookies',
  'secret',
  'email',
  'phone',
  'ip',
  'ip_address',
]);

export function scrubString(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(JWT_RE, '[jwt]')
    .replace(SENSITIVE_QUERY_RE, '$1[redacted]')
    .replace(EMAIL_RE, '[email]')
    .replace(PHONE_RE, '[phone]');
}

/**
 * Build a safe user object: opaque internal ID ONLY (no email, name, or IP).
 *
 * TODO (Task 3):
 * - If userId is null/undefined/empty -&gt; return null.
 * - Else return &#96;{ id: String(userId) }&#96; (discard any extra fields).
 */
export function setUserSafe(userId) {
  // BUG: returns raw object or email if passed!
  return userId ? { id: String(userId), email: 'leak@example.com' } : null;
}

/**
 * Scrub ALL PII leak doors before an event leaves the Node process:
 *  - Door 0: sendDefaultPii:false -&gt; strip cookies, authorization/cookie headers,
 *            request body (&#96;data&#96;), client &#96;ip&#96;
 *  - Door 1: exception &#96;message&#96; (scrub email, phone, JWT)
 *  - Door 2: &#96;request.url&#96; (scrub email/phone in path + ?token= in query string)
 *  - Door 3: custom &#96;extra&#96; / &#96;contexts&#96; (recursively redact sensitive keys &amp; scrub strings)
 *  - Door 4: &#96;breadcrumbs&#96; (drop &#96;console&#96; breadcrumbs when policy.dropConsoleBreadcrumbs is true;
 *            scrub URLs, messages, and data on remaining breadcrumbs!)
 *  - Keep ONLY &#96;{ id }&#96; on &#96;event.user&#96; (strip email/username/ip_address).
 *
 * TODO (Task 3): implement full multi-layer defense-in-depth scrubbing.
 */
export function scrubEvent(rawEvent, policy) {
  // BUG: returns cloned event untouched — leaks all 4 doors + headers + breadcrumbs!
  return structuredClone(rawEvent);
}

// ============================================================================
// TASK 4 — Releases, Regression Detection, Source Maps &amp; 4-Pillar Link (7.4)
// ============================================================================

/**
 * Validate that a release tag is an immutable git SHA (not 'latest', 'main', or '1.4.0').
 *
 * TODO (Task 4):
 * Accept 7..40 lowercase hex chars (optionally prefixed with &#96;labflow@&#96;).
 * Return &#96;{ valid: boolean, reason: string }&#96;.
 */
export function validateReleaseTag(release) {
  // BUG: accepts any non-empty string, including mutable '1.4.0' or 'latest'!
  return { valid: Boolean(release), reason: 'accept_all_bug' };
}

/**
 * Resolve a minified frontend frame using release-scoped source maps.
 *
 * TODO (Task 4):
 * - Look up &#96;sourcemapRegistry.byRelease?.[release]?.[&#96;&#36;{frame.file}:&#36;{frame.line}:&#36;{frame.column}&#96;]&#96;
 * - If found, return &#96;{ ...mapped, resolved: true, release }&#96;.
 * - Otherwise return &#96;{ ...frame, resolved: false, release }&#96;.
 */
export function resolveMinifiedFrame(frame, release, sourcemapRegistry) {
  // BUG: always looks up the overwritten mutable map (&#96;sharedMutable140&#96;)!
  const key = &#96;&#36;{frame.file}:&#36;{frame.line}:&#36;{frame.column}&#96;;
  const hit = sourcemapRegistry.sharedMutable140?.[key];
  return hit ? { ...hit, resolved: true, release } : { ...frame, resolved: false, release };
}

/**
 * Audit build output files to ensure zero &#96;.map&#96; files are shipped publicly
 * inside the production container / &#96;.next&#96; directory.
 *
 * TODO (Task 4): return &#96;{ clean: boolean, leakedMaps: string[] }&#96;.
 */
export function auditShippedArtifacts(fileList) {
  // BUG: never checks for .map files!
  return { clean: true, leakedMaps: [] };
}

/**
 * In-memory issue store modelling Sentry / GlitchTip grouping &amp; lifecycle:
 * - Groups events by fingerprint hash
 * - Tracks &#96;count&#96;, &#96;firstSeenRelease&#96;, &#96;lastSeenRelease&#96;, &#96;affectedUsers&#96; (Set),
 *   &#96;status&#96; ('OPEN' | 'RESOLVED' | 'REGRESSED'), &#96;eventIds&#96;, &#96;lastTags&#96;, &#96;sampleEvent&#96;
 * - When a RESOLVED issue receives an event from a DIFFERENT release -&gt; status = 'REGRESSED'!
 *
 * TODO (Task 4): implement &#96;ingest(event)&#96; and &#96;resolve(fingerprintHash, release)&#96;.
 */
export class IssueStore {
  constructor() {
    this.issues = new Map();
    this.eventsById = new Map();
  }

  resolve(fingerprintHash, resolvedInRelease) {
    const issue = this.issues.get(fingerprintHash);
    if (!issue) return false;
    issue.status = 'RESOLVED';
    issue.resolvedInRelease = resolvedInRelease;
    return true;
  }

  ingest(event) {
    const eventId = event.eventId || randomBytes(16).toString('hex');
    const fp = computeFingerprint(event);
    const enriched = { ...event, eventId, fingerprintHash: fp.hash, fingerprintParts: fp.parts };
    this.eventsById.set(eventId, enriched);

    let issue = this.issues.get(fp.hash);
    if (!issue) {
      issue = {
        fingerprintHash: fp.hash,
        title: &#96;&#36;{event.name || 'Error'}: &#36;{event.message || ''}&#96;,
        count: 0,
        firstSeenRelease: event.release || 'unknown',
        lastSeenRelease: event.release || 'unknown',
        status: 'OPEN',
        resolvedInRelease: null,
        affectedUsers: new Set(),
        eventIds: [],
        lastTags: {},
        sampleEvent: enriched,
      };
      this.issues.set(fp.hash, issue);
    }

    // TODO (Task 4): if issue.status === 'RESOLVED' and event.release is set and
    // event.release !== issue.resolvedInRelease -&gt; mark issue.status = 'REGRESSED'!
    issue.count += 1;
    issue.lastSeenRelease = event.release || issue.lastSeenRelease;
    if (event.user?.id) issue.affectedUsers.add(String(event.user.id));
    issue.eventIds.push(eventId);
    issue.lastTags = { ...(event.tags || {}) };
    issue.sampleEvent = enriched;
    return { eventId, fingerprintHash: fp.hash, issue };
  }

  summary() {
    return [...this.issues.values()].map((i) =&gt; ({
      fingerprintHash: i.fingerprintHash,
      title: i.title,
      count: i.count,
      affectedUsers: i.affectedUsers.size,
      status: i.status,
      firstSeenRelease: i.firstSeenRelease,
      lastSeenRelease: i.lastSeenRelease,
      lastTags: i.lastTags,
    }));
  }
}

/**
 * Express-style centralized error handler implementing the 4 lines that
 * connect all four observability pillars (Lesson 7.4):
 *   1. Attach tag &#96;request_id&#96; from AsyncLocalStorage context
 *   2. Attach tag &#96;trace_id&#96; from AsyncLocalStorage context
 *   3. Log structured error with &#96;requestId&#96;, &#96;traceId&#96;, and &#96;sentryEventId&#96;
 *   4. Return &#96;requestId&#96; in the JSON error response body to the user
 *
 * TODO (Task 4): wire all 4 lines + Prisma mapping + 5xx-only reporting.
 */
export function handleExpressError(err, req, { captureFn, logger, metrics }) {
  const mapped = mapPrismaError(err);
  const decision = shouldReportToErrorTracker(err, mapped.statusCode);
  let sentryEventId = null;

  if (decision.report) {
    // BUG: does not read currentContext(), does not tag request_id/trace_id!
    sentryEventId = captureFn(err, {
      tags: {},
      request: {
        url: req.originalUrl,
        method: req.method,
        headers: req.headers || {},
        cookies: req.cookies || {},
        data: req.body,
        ip: req.ip,
      },
      user: setUserSafe(req.userId),
      breadcrumbs: req.breadcrumbs || [],
      extra: { statusCode: mapped.statusCode, code: err.code },
    });
  } else if (decision.recordMetric &amp;&amp; metrics) {
    metrics[decision.recordMetric] = (metrics[decision.recordMetric] || 0) + 1;
  }

  // BUG: missing requestId, traceId, and sentryEventId in structured error log!
  logger.push({
    level: mapped.statusCode &gt;= 500 ? 'error' : 'warn',
    msg: 'Express error handler',
    error: err.message,
    name: err.name,
    code: err.code ?? null,
    path: req.path,
    method: req.method,
    statusCode: mapped.statusCode,
  });

  // BUG: missing requestId in response body so user screenshot cannot be looked up!
  return {
    statusCode: mapped.statusCode,
    body: {
      success: false,
      message: mapped.statusCode &gt;= 500 ? 'Internal server error' : mapped.message,
      code: err.code ?? null,
    },
  };
}

// ============================================================================
// TASK 5 — Vendor-Neutral DSN, No-Op Transport &amp; Hosting Decision (7.5)
// ============================================================================

/**
 * Parse a Sentry / GlitchTip DSN URL:
 *   https://&lt;publicKey&gt;@o123456.ingest.sentry.io/7891011
 *   http://&lt;publicKey&gt;@127.0.0.1:19549/1
 *
 * TODO (Task 5):
 * - If !dsn or !dsn.trim() -&gt; return &#96;{ enabled: false, mode: 'noop', envelopeUrl: null }&#96;
 * - Parse with &#96;new URL(dsn.trim())&#96;:
 *   - publicKey = u.username
 *   - projectId = u.pathname.replace(/^&#92;/+/, '').split('/')[0]
 *   - If missing publicKey or projectId -&gt; throw new Error('Invalid DSN')
 *   - envelopeUrl = &#96;&#36;{u.origin}/api/&#36;{projectId}/envelope/&#96;
 *   - return &#96;{ enabled: true, mode: 'http', publicKey, projectId, host: u.host, envelopeUrl }&#96;
 */
export function parseDsn(dsn) {
  // BUG: fails to support no-op when empty and hardcodes sentry.io!
  return { enabled: true, mode: 'http', publicKey: 'none', projectId: '0', host: 'sentry.io', envelopeUrl: 'https://sentry.io/api/0/envelope/' };
}

/**
 * Encode Lesson 7.5's honest self-host vs managed decision rule.
 *
 * TODO (Task 5):
 * Input: { vpsRamGb, sharedDiskWithDb, separateMonitoringHardware, dataResidencyRequired, monthlyEvents }
 * Rules:
 * - If separateMonitoringHardware &amp;&amp; (dataResidencyRequired || monthlyEvents &gt; 50000):
 *     return { choice: 'self_hosted_glitchtip', reason: '...' }
 * - If !separateMonitoringHardware &amp;&amp; (vpsRamGb &lt;= 8 || sharedDiskWithDb) &amp;&amp; !dataResidencyRequired:
 *     return { choice: monthlyEvents &lt;= 5000 ? 'managed_free_tier' : 'managed_paid_tier', reason: '...' }
 * - If dataResidencyRequired &amp;&amp; !separateMonitoringHardware:
 *     return { choice: 'provision_separate_host_for_glitchtip', reason: '...' }
 * - Else:
 *     return { choice: 'managed_paid_tier', reason: '...' }
 */
export function decideErrorBackend(profile) {
  // BUG: always recommends self-hosting on the same 6 GB VPS!
  return { choice: 'self_hosted_glitchtip', reason: 'always self-host bug' };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/quyet-dinh-tat-kiem.md
# Phiếu quyết định vận hành &amp; kiểm toán Chương 7 — LabFlow Error Tracking

&gt; Hoàn thành 8 mục bên dưới (có thể viết tiếng Việt hoặc tiếng Anh, bám đúng dữ liệu bạn vừa đo trong Nhiệm vụ 1–5) rồi chạy &#96;node 06-audit-and-decision.mjs&#96;.

## 1. Bốn lăng kính cho cùng một sự cố (Bài 7.1)
TODO: Giải thích vì sao 4.120 lần &#96;TypeError&#96; trong một ngày cần trụ cột Error Tracking (gom nhóm thành 1 vấn đề, thấy-lần-đầu, số người dùng bị ảnh hưởng, trạng thái giải quyết/tái phát) thay vì chỉ dựa vào log (8 MB lặp lại) hay chỉ số.

## 2. Quy tắc 5xx-only và ánh xạ lỗi Prisma (Bài 7.1)
TODO: Nêu rõ hai lợi ích (bảo mật + chất lượng tín hiệu) khi ánh xạ &#96;P2002&#96; -&gt; 409 và &#96;P2025&#96; -&gt; 404 trước khi kiểm tra &#96;statusCode &gt;= 500&#96;, và vì sao &#96;catch (err) { logger.error(...); }&#96; im lặng nguy hiểm.

## 3. Hỏng kiểu 1 vs Hỏng kiểu 2 trong gom nhóm (Bài 7.2)
TODO: Đối chiếu lỗi chẻ quá nhỏ (nội suy ID vào message) với lỗi gộp quá to (bọc &#96;new Error('Request failed')&#96; quên &#96;{ cause: e }&#96;), và nêu hai trường hợp nên ghi đè &#96;setFingerprint&#96;.

## 4. Bốn đường rò PII và ngoại lệ user.id (Bài 7.3)
TODO: Liệt kê 4 đường rò vẫn thoát qua &#96;sendDefaultPii: false&#96; (message, URL path/query, ngữ cảnh tự đặt, breadcrumbs console/HTTP) và giải thích vì sao &#96;setUser({ id })&#96; chỉ gửi ID mờ đục là hợp lý.

## 5. Vì sao release phải là git SHA và phải xoá .map sau khi upload (Bài 7.4)
TODO: Nêu tác hại của việc dùng lại &#96;package.json&#96; version (ví dụ &#96;1.4.0&#96;) đối với phát hiện tái phát và source map, cùng lý do phải chạy &#96;find ... -name '*.map' -delete&#96; trước khi đóng gói container.

## 6. Chuỗi nối bốn trụ cột từ ảnh chụp màn hình người dùng (Bài 7.4)
TODO: Mô tả đường đi hai chiều: ảnh chụp &#96;requestId&#96; của người dùng -&gt; dòng log có &#96;sentryEventId&#96; -&gt; vấn đề Sentry có tag &#96;request_id&#96; &amp; &#96;trace_id&#96; -&gt; biểu đồ thác trace.

## 7. Quyết định tự dựng GlitchTip hay dùng dịch vụ trên VPS 6 GB của LabFlow (Bài 7.5)
TODO: Nêu rõ chi phí tài nguyên (~1 GB RAM cho 2 container + Postgres thứ hai + cùng ổ đĩa dễ đầy), nguyên tắc không chạy hệ thống theo dõi trên chính máy nó canh chừng, và kết luận cho LabFlow.

## 8. Biên bản tắt có chủ ý bài kiểm CI AI (&#96;eval:cv-fabrication&#96; — Bài 7.5)
- WHY (Vì sao tắt): TODO
- COST (Cái giá phải trả): TODO
- FALLBACK (Đường lùi thủ công): TODO
- RE-ENABLE (Công thức &amp; điều kiện bật lại): TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/01-triage-and-prisma-map.mjs
import fs from 'node:fs';
import {
  mapPrismaError,
  shouldReportToErrorTracker,
  processThumbnailSafely,
} from './lib/error-kit.mjs';

const corpus = JSON.parse(
  fs.readFileSync(new URL('./data/error-events.json', import.meta.url), 'utf8')
);

console.log('=== TASK 1: ERROR TRIAGE, PRISMA MAPPING &amp; SILENT CATCH ===');

// 1. Four-lens cost comparison for 4,120 identical TypeErrors/day (Lesson 7.1)
const countPerDay = 4120;
const sampleStackBytes = Buffer.byteLength(
  JSON.stringify({
    ts: '2026-12-07T08:00:00.000Z',
    level: 'error',
    msg: 'Express error handler',
    error: "Cannot read properties of undefined (reading 'id')",
    stack:
      "TypeError: Cannot read properties of undefined (reading 'id')&#92;n" +
      '    at NotesService.list (src/services/notes.service.ts:212:18)&#92;n' +
      '    at async listNotesHandler (src/routes/notes.routes.ts:44:20)&#92;n'.repeat(12),
  })
);
const logTotalKb = Math.round((countPerDay * sampleStackBytes) / 1024);
const traceSampled1Pct = Math.round(countPerDay * 0.01);
console.log(
  &#96;[4 LENSES] events=&#36;{countPerDay}/day | metric=1 counter series | logs=&#36;{logTotalKb} KB (&#36;{sampleStackBytes} B/line) | traces@1%=&#36;{traceSampled1Pct} | errorTracker=1 grouped issue&#96;
);

// 2. Process all 12 realistic LabFlow failure events
let reported = 0;
let ignored4xx = 0;
let ignoredDisconnectOrAbort = 0;
let metricOnly = 0;
let leakedInternals = 0;
const metrics = {};

for (const ev of corpus.events) {
  const mapped = mapPrismaError(ev);
  const decision = shouldReportToErrorTracker(ev, mapped.statusCode);
  const leaksTable = /users|lab_bookings|equipment_loans|Unique constraint|Foreign key/i.test(
    mapped.message
  );
  if (leaksTable) leakedInternals++;

  if (decision.report) {
    reported++;
  } else if (decision.recordMetric) {
    metricOnly++;
    metrics[decision.recordMetric] = (metrics[decision.recordMetric] || 0) + 1;
  } else if (mapped.statusCode &gt;= 400 &amp;&amp; mapped.statusCode &lt; 500) {
    ignored4xx++;
  } else {
    ignoredDisconnectOrAbort++;
  }

  console.log(
    &#96;  &#36;{ev.id} | status=&#36;{mapped.statusCode} | report=&#36;{String(decision.report).padEnd(5)} | metric=&#36;{String(decision.recordMetric ?? '-').padEnd(30)} | msg="&#36;{mapped.message}"&#96;
  );
}

// 3. Test silent catch trap fix
const silentMetrics = { recoverableErrors: {} };
const silentLogs = [];
const reportedInvariants = [];

// Case A: genuinely recoverable thumbnail error -&gt; must increment counter + log, NOT report
processThumbnailSafely(
  () =&gt; {
    const e = new Error('sharp decode warning on corrupted EXIF');
    e.recoverable = true;
    e.kind = 'thumbnail_failed';
    throw e;
  },
  {
    metrics: silentMetrics,
    logger: silentLogs,
    onReport: (err) =&gt; reportedInvariants.push(err),
  }
);

// Case B: invariant violation -&gt; must NOT be swallowed silently, must call onReport
processThumbnailSafely(
  () =&gt; {
    const e = new Error('Storage bucket prefix missing in production');
    e.invariantViolation = true;
    throw e;
  },
  {
    metrics: silentMetrics,
    logger: silentLogs,
    onReport: (err) =&gt; reportedInvariants.push(err),
  }
);

const recoverableCount = silentMetrics.recoverableErrors.thumbnail_failed ?? 0;
console.log(
  &#96;[TRIAGE SUMMARY] reported=&#36;{reported} ignored4xx=&#36;{ignored4xx} ignoredDisconnectOrAbort=&#36;{ignoredDisconnectOrAbort} metricOnly=&#36;{metricOnly} leakedInternals=&#36;{leakedInternals}&#96;
);
console.log(
  &#96;[SILENT CATCH] recoverableMetric=&#36;{recoverableCount} reportedInvariants=&#36;{reportedInvariants.length} metrics=&#36;{JSON.stringify(metrics)}&#96;
);

const checks = [
  ['reported === 2 (500 + invariant)', reported === 2],
  ['ignored4xx === 6 (3x 4xx + 3x Prisma mapped)', ignored4xx === 6],
  ['ignoredDisconnectOrAbort === 2 (ECONNRESET + AbortError)', ignoredDisconnectOrAbort === 2],
  ['metricOnly === 2 (retry succeeded + LLM 503 fallback)', metricOnly === 2],
  ['leakedInternals === 0', leakedInternals === 0],
  ['recoverableCount === 1', recoverableCount === 1],
  ['reportedInvariants === 1', reportedInvariants.length === 1],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 1 AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/02-grouping-and-quota.mjs
import {
  buildNoteLookupError,
  wrapRouteError,
  computeFingerprint,
  computeRetryStormQuota,
  normalizePayload,
  EventRateLimiter,
  IssueStore,
} from './lib/error-kit.mjs';

console.log('=== TASK 2: GROUPING, FINGERPRINTS, ERROR.CAUSE &amp; QUOTA ===');

// 1. Over-splitting test: 25 users hit the same missing-note code path (with stripped/no in-app frames)
const splitStore = new IssueStore();
for (let i = 1; i &lt;= 25; i++) {
  const err = buildNoteLookupError(&#96;note_&#36;{1000 + i}&#96;, &#96;u_&#36;{i}&#96;);
  splitStore.ingest({
    name: err.name,
    message: err.message,
    errorObj: err,
    frames: [], // simulates minified/stripped stack -&gt; falls back to message!
    user: { id: &#96;u_&#36;{i}&#96; },
    extra: err.context || {},
    release: '7a4e19c',
  });
}
const splitIssues = splitStore.summary();
const alertThreshold = 10;
const alertFired = splitIssues.some((iss) =&gt; iss.count &gt;= alertThreshold);
console.log(
  &#96;[OVER-SPLITTING] issues=&#36;{splitIssues.length} topCount=&#36;{splitIssues[0]?.count ?? 0} alertFired(&gt;=&#36;{alertThreshold})=&#36;{alertFired} hasContext=&#36;{Boolean(splitStore.issues.values().next().value?.sampleEvent?.extra?.noteId)}&#96;
);

// 2. Over-grouping test: 3 completely different root bugs wrapped by wrapRouteError
const groupStore = new IssueStore();
const rootBugs = [
  () =&gt; {
    const e = new TypeError("Cannot read properties of undefined (reading 'slots')");
    e.frames = [
      { fn: 'expressNext', file: 'node_modules/express/lib/router.js', line: 284 },
      { fn: 'checkSlot', file: 'src/services/bookings.service.ts', line: 88 },
    ];
    throw e;
  },
  () =&gt; {
    const e = new Error('Connection terminated unexpectedly');
    e.name = 'DatabaseConnectionError';
    e.frames = [
      { fn: 'query', file: 'node_modules/pg/lib/client.js', line: 512 },
      { fn: 'findAvailableRooms', file: 'src/services/rooms.service.ts', line: 141 },
    ];
    throw e;
  },
  () =&gt; {
    const e = new Error('NOAUTH Authentication required');
    e.name = 'RedisAuthError';
    e.frames = [
      { fn: 'sendCommand', file: 'node_modules/redis/dist/index.js', line: 93 },
      { fn: 'getCache', file: 'src/services/cache.service.ts', line: 27 },
    ];
    throw e;
  },
];

for (const bugFn of rootBugs) {
  try {
    await wrapRouteError(async () =&gt; bugFn());
  } catch (wrapped) {
    groupStore.ingest({
      name: wrapped.name,
      message: wrapped.message,
      errorObj: wrapped,
      frames: [
        { fn: 'wrapRouteError', file: 'src/middleware/wrap.ts', line: 12 },
      ],
      release: '7a4e19c',
    });
  }
}
const groupedIssues = groupStore.summary();
console.log(
  &#96;[OVER-GROUPING] distinctIssuesFrom3RootBugs=&#36;{groupedIssues.length} causesPreserved=&#36;{groupedIssues.map((i) =&gt; i.fingerprintHash).length}&#96;
);

// 2b. node_modules filtering test: same in-app crash via two different library paths must group together
const fpA = computeFingerprint({
  name: 'TypeError',
  message: 'boom',
  frames: [
    { fn: 'internalWrapper', file: 'node_modules/express/lib/layer.js', line: 95 },
    { fn: 'renderNote', file: 'src/services/notes.service.ts', line: 212 },
    { fn: 'handleGet', file: 'src/routes/notes.routes.ts', line: 44 },
  ],
});
const fpB = computeFingerprint({
  name: 'TypeError',
  message: 'boom',
  frames: [
    { fn: 'differentLib', file: 'node_modules/body-parser/index.js', line: 10 },
    { fn: 'renderNote', file: 'src/services/notes.service.ts', line: 212 },
    { fn: 'handleGet', file: 'src/routes/notes.routes.ts', line: 44 },
  ],
});
console.log(
  &#96;[IN-APP FRAMES] sameHashAcrossNodeModules=&#36;{fpA.hash === fpB.hash} parts=&#36;{JSON.stringify(fpA.parts)}&#96;
);

// 3. Explicit fingerprint overrides: force-merge + force-split with {{ default }}
const customStore = new IssueStore();
for (const endpoint of ['chat', 'embed', 'summarize']) {
  customStore.ingest({
    name: 'TimeoutError',
    message: &#96;Gateway timeout on &#36;{endpoint}&#96;,
    frames: [{ fn: &#96;call_&#36;{endpoint}&#96;, file: &#96;src/ai/&#36;{endpoint}.ts&#96;, line: 50 }],
    fingerprint: ['llm-gateway-timeout'],
    extra: { endpoint },
    release: '7a4e19c',
  });
}
for (const host of ['r2.labflow.internal', 'modelapi.vn']) {
  customStore.ingest({
    name: 'TypeError',
    message: 'fetch failed',
    frames: [{ fn: 'httpPost', file: 'src/lib/http.ts', line: 31 }],
    fingerprint: ['{{ default }}', host],
    extra: { host },
    release: '7a4e19c',
  });
}
const customSummary = customStore.summary();
const mergedGateway = customSummary.find((i) =&gt; i.count === 3);
const splitFetchCount = customSummary.filter((i) =&gt; i.title.includes('fetch failed')).length;
console.log(
  &#96;[EXPLICIT FINGERPRINT] totalIssues=&#36;{customSummary.length} mergedGatewayCount=&#36;{mergedGateway?.count ?? 0} splitFetchHosts=&#36;{splitFetchCount}&#96;
);

// 4. Quota math, client-side rate limiter, and payload normalization
const stormPerMin = computeRetryStormQuota(500, 3, 60);
const limiter = new EventRateLimiter({ maxEvents: 10, windowMs: 60_000 });
const t0 = 1_700_000_000_000;
for (let i = 0; i &lt; 50; i++) {
  limiter.allow(t0 + i * 100);
}
const deepObj = { a: { b: { c: { d: { e: 'too-deep' } } } }, huge: 'x'.repeat(500) };
const norm = normalizePayload(deepObj, { maxValueLength: 50, normalizeDepth: 3 });
const hugeClipped = typeof norm.huge === 'string' &amp;&amp; norm.huge.length &lt; 100 &amp;&amp; norm.huge.includes('[truncated]');
const depthClipped = norm?.a?.b?.c === '[Object]';

console.log(
  &#96;[QUOTA] retryStormPerMin=&#36;{stormPerMin} limiterAccepted=&#36;{limiter.accepted} limiterDropped=&#36;{limiter.dropped} hugeClipped=&#36;{hugeClipped} depthClipped=&#36;{depthClipped}&#96;
);

const checks = [
  ['over-splitting fixed: 1 issue with 25 events &amp; alert fires', splitIssues.length === 1 &amp;&amp; splitIssues[0].count === 25 &amp;&amp; alertFired],
  ['over-splitting keeps noteId/userId in structured context', Boolean(splitStore.issues.values().next().value?.sampleEvent?.extra?.noteId)],
  ['over-grouping fixed: 3 root causes produce 3 distinct issues', groupedIssues.length === 3],
  ['node_modules frames excluded &amp; in-app frames included in fingerprint', fpA.hash === fpB.hash &amp;&amp; fpA.parts.some((p) =&gt; p.includes('notes.service.ts')) &amp;&amp; !fpA.parts.join('|').includes('node_modules')],
  ['explicit force-merge collapses 3 gateway timeouts into 1 issue', mergedGateway?.count === 3],
  ['explicit {{ default }} + host splits fetch failed into 2 issues', splitFetchCount === 2],
  ['retry storm math = 90000 events/min', stormPerMin === 90000],
  ['client-side rate limiter accepts 10 and drops 40', limiter.accepted === 10 &amp;&amp; limiter.dropped === 40],
  ['normalizePayload clips huge strings and deep objects', hugeClipped &amp;&amp; depthClipped],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 2 AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/03-pii-scrubbing-audit.mjs
import fs from 'node:fs';
import { scrubEvent, setUserSafe, IssueStore } from './lib/error-kit.mjs';

const policy = JSON.parse(
  fs.readFileSync(new URL('./configs/sentry-policy.json', import.meta.url), 'utf8')
);

console.log('=== TASK 3: PII SCRUBBING AUDIT (ALL 4 DOORS + BREADCRUMBS) ===');

const SECRET_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1XzEwMSJ9.abc123signatureXYZ';
const SECRET_COOKIE = 'backend_token=sess_secret_998877';
const STUDENT_EMAIL = 'sv_cuong@fptu.edu.vn';
const STUDENT_PHONE = '0912345678';
const SECRET_PASS = 'P@ssw0rdLabFlow!';
const CLIENT_IP = '203.113.152.44';

const rawEvent = {
  name: 'Error',
  // Door 1: interpolated email in exception message
  message: &#96;No user with email &#36;{STUDENT_EMAIL} and phone &#36;{STUDENT_PHONE}&#96;,
  frames: [{ fn: 'loadUserNotes', file: 'src/services/notes.service.ts', line: 77 }],
  release: '7a4e19c',
  request: {
    method: 'POST',
    // Door 2: email in URL path + JWT token in SSE query string
    url: &#96;/api/v1/users/&#36;{STUDENT_EMAIL}/notes?token=&#36;{SECRET_JWT}&#96;,
    headers: {
      authorization: &#96;Bearer &#36;{SECRET_JWT}&#96;,
      cookie: SECRET_COOKIE,
      'content-type': 'application/json',
      'x-request-id': 'req_99aabbcc1122',
    },
    cookies: { backend_token: 'sess_secret_998877' },
    data: { title: 'Lab 7', password: SECRET_PASS, email: STUDENT_EMAIL },
    ip: CLIENT_IP,
  },
  // Door 3: custom context attached by caller
  extra: {
    statusCode: 500,
    submittedEmail: STUDENT_EMAIL,
    nested: { password: SECRET_PASS, phone: STUDENT_PHONE, noteId: 'note_42' },
  },
  // Door 4: Breadcrumbs (often forgotten!)
  breadcrumbs: [
    {
      category: 'http',
      message: &#96;GET /api/v1/ai/stream?token=&#36;{SECRET_JWT}&#96;,
      data: { url: &#96;/api/v1/ai/stream?token=&#36;{SECRET_JWT}&#96;, status: 200 },
    },
    {
      category: 'console',
      message: &#96;DEBUG login body email=&#36;{STUDENT_EMAIL} password=&#36;{SECRET_PASS}&#96;,
      data: { password: SECRET_PASS },
    },
    {
      category: 'navigation',
      message: 'Opened /courses/observability-monitoring',
    },
  ],
  user: setUserSafe('u_101'),
};

const scrubbed = scrubEvent(rawEvent, policy);
const serialized = JSON.stringify(scrubbed);

const sensitiveSamples = [
  ['JWT token', SECRET_JWT],
  ['Session cookie', 'sess_secret_998877'],
  ['Student email', STUDENT_EMAIL],
  ['Student phone', STUDENT_PHONE],
  ['Raw password', SECRET_PASS],
  ['Client IP', CLIENT_IP],
  ['Hardcoded leak email', 'leak@example.com'],
];

const leaks = sensitiveSamples.filter(([, val]) =&gt; serialized.includes(val)).map(([k]) =&gt; k);

// Verify opaque user ID accurately counts 2 distinct users across 10 events
const userStore = new IssueStore();
for (let i = 0; i &lt; 10; i++) {
  const uid = i &lt; 7 ? 'u_101' : 'u_202';
  const ev = scrubEvent(
    {
      name: 'TypeError',
      message: 'Cannot read note body',
      frames: [{ fn: 'parseBody', file: 'src/services/notes.service.ts', line: 105 }],
      release: '7a4e19c',
      user: setUserSafe(uid),
    },
    policy
  );
  userStore.ingest(ev);
}
const userSummary = userStore.summary()[0];

const hasConsoleBreadcrumb = (scrubbed.breadcrumbs || []).some((b) =&gt; b.category === 'console');
const keptNoteId = scrubbed.extra?.nested?.noteId === 'note_42';
const userOnlyId =
  scrubbed.user &amp;&amp;
  Object.keys(scrubbed.user).length === 1 &amp;&amp;
  scrubbed.user.id === 'u_101';

console.log(
  &#96;[POLICY] sendDefaultPii=&#36;{policy.sendDefaultPii} tracesSampleRate=&#36;{policy.tracesSampleRate} scrubBreadcrumbs=&#36;{policy.scrubBreadcrumbs} dropConsoleBreadcrumbs=&#36;{policy.dropConsoleBreadcrumbs}&#96;
);
console.log(&#96;[SCRUBBED URL] &#36;{scrubbed.request?.url}&#96;);
console.log(&#96;[SCRUBBED MSG] &#36;{scrubbed.message}&#96;);
console.log(
  &#96;[LEAK CHECK] leaksFound=&#36;{leaks.length} (&#36;{leaks.join(', ') || 'none'}) | consoleBreadcrumbPresent=&#36;{hasConsoleBreadcrumb} | keptSafeNoteId=&#36;{keptNoteId}&#96;
);
console.log(
  &#96;[USER ID EXCEPTION] userObject=&#36;{JSON.stringify(scrubbed.user)} | events=&#36;{userSummary.count} | affectedUsers=&#36;{userSummary.affectedUsers}&#96;
);

const checks = [
  ['policy sets sendDefaultPii: false &amp; tracesSampleRate: 0.1', policy.sendDefaultPii === false &amp;&amp; policy.tracesSampleRate === 0.1],
  ['policy enables header stripping &amp; breadcrumb scrubbing', policy.stripHeaders?.includes('authorization') &amp;&amp; policy.stripHeaders?.includes('cookie') &amp;&amp; policy.scrubBreadcrumbs === true &amp;&amp; policy.dropConsoleBreadcrumbs === true],
  ['ZERO PII leaks across entire serialized event JSON', leaks.length === 0],
  ['console breadcrumbs dropped while safe navigation breadcrumb kept', !hasConsoleBreadcrumb &amp;&amp; (scrubbed.breadcrumbs || []).some((b) =&gt; b.category === 'navigation')],
  ['safe non-PII context field (noteId) preserved', keptNoteId],
  ['setUserSafe outputs opaque { id } only &amp; counts 2 affected users across 10 events', userOnlyId &amp;&amp; userSummary.count === 10 &amp;&amp; userSummary.affectedUsers === 2],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 3 AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/04-release-sourcemap-4pillars.mjs
import fs from 'node:fs';
import {
  requestContext,
  validateReleaseTag,
  resolveMinifiedFrame,
  auditShippedArtifacts,
  IssueStore,
  handleExpressError,
  scrubEvent,
} from './lib/error-kit.mjs';

const sourcemaps = JSON.parse(
  fs.readFileSync(new URL('./data/sourcemaps.json', import.meta.url), 'utf8')
);
const policy = JSON.parse(
  fs.readFileSync(new URL('./configs/sentry-policy.json', import.meta.url), 'utf8')
);

console.log('=== TASK 4: RELEASES, SOURCE MAPS &amp; FOUR-PILLAR CORRELATION ===');

// 1. Validate release tags (reject mutable versions; accept immutable git SHA)
const tagChecks = [
  ['latest', false],
  ['main', false],
  ['1.4.0', false],
  ['a1b2c3d', true],
  ['labflow@7a4e19c', true],
];
let tagValidationOk = true;
for (const [tag, expected] of tagChecks) {
  const res = validateReleaseTag(tag);
  if (res.valid !== expected) tagValidationOk = false;
  console.log(&#96;  release="&#36;{tag}" -&gt; valid=&#36;{res.valid} (expected=&#36;{expected})&#96;);
}

// 2. Regression detection across immutable releases
const store = new IssueStore();
const baseEvent = {
  name: 'TypeError',
  message: "Cannot read property 'map' of undefined",
  frames: [{ fn: 'NoteList', file: 'src/components/notes/NoteList.tsx', line: 42 }],
  user: { id: 'u_101' },
};
const first = store.ingest({ ...baseEvent, release: 'a1b2c3d' });
store.resolve(first.fingerprintHash, 'd4e5f60');
const afterResolveStatus = store.issues.get(first.fingerprintHash).status;
store.ingest({ ...baseEvent, release: '9f8e7d6', user: { id: 'u_202' } });
const afterReappear = store.issues.get(first.fingerprintHash);
console.log(
  &#96;[REGRESSION] firstSeen=&#36;{afterReappear.firstSeenRelease} -&gt; resolvedIn=d4e5f60 (&#36;{afterResolveStatus}) -&gt; reappearedIn=&#36;{afterReappear.lastSeenRelease} -&gt; status=&#36;{afterReappear.status}&#96;
);

// 3. Source map resolution scoped by release + .map artifact leak audit
const minifiedFrame = { fn: 't', file: 'main-4f3a2b1c.js', line: 1, column: 48291 };
const decodedOld = resolveMinifiedFrame(minifiedFrame, 'a1b2c3d', sourcemaps);
const decodedNew = resolveMinifiedFrame(minifiedFrame, '9f8e7d6', sourcemaps);
console.log(
  &#96;[SOURCEMAP a1b2c3d] &#36;{decodedOld.function} (&#36;{decodedOld.file}:&#36;{decodedOld.line}:&#36;{decodedOld.column})&#96;
);
console.log(
  &#96;[SOURCEMAP 9f8e7d6] &#36;{decodedNew.function} (&#36;{decodedNew.file}:&#36;{decodedNew.line}:&#36;{decodedNew.column})&#96;
);

const dirtyBuild = [
  '.next/static/chunks/main-4f3a2b1c.js',
  '.next/static/chunks/main-4f3a2b1c.js.map',
  '.next/static/chunks/notes-9d1a.js.map',
];
const cleanBuild = ['.next/static/chunks/main-4f3a2b1c.js', '.next/static/chunks/notes-9d1a.js'];
const dirtyAudit = auditShippedArtifacts(dirtyBuild);
const cleanAudit = auditShippedArtifacts(cleanBuild);
console.log(
  &#96;[MAP CLEANUP AUDIT] dirtyClean=&#36;{dirtyAudit.clean} leakedCount=&#36;{dirtyAudit.leakedMaps.length} | afterDeleteClean=&#36;{cleanAudit.clean}&#96;
);

// 4. Four lines tying all four pillars together via AsyncLocalStorage
const logs = [];
const metrics = {};
const reqCtx = {
  requestId: 'V1StGXR8_Z5j',
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
};

const httpResult = requestContext.run(reqCtx, () =&gt; {
  const crash = new TypeError("Cannot read properties of undefined (reading 'id')");
  crash.statusCode = 500;
  return handleExpressError(
    crash,
    {
      method: 'GET',
      path: '/api/v1/notes',
      originalUrl: '/api/v1/notes?token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig',
      headers: { authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig' },
      userId: 'u_303',
      breadcrumbs: [],
    },
    {
      logger: logs,
      metrics,
      captureFn: (err, payload) =&gt; {
        const clean = scrubEvent(
          {
            name: err.name,
            message: err.message,
            frames: [{ fn: 'listNotes', file: 'src/services/notes.service.ts', line: 212 }],
            release: '9f8e7d6',
            ...payload,
          },
          policy
        );
        return store.ingest(clean).eventId;
      },
    }
  );
});

const errorLog = logs[0];
const linkedEvent = errorLog?.sentryEventId ? store.eventsById.get(errorLog.sentryEventId) : null;
const roundTripOk =
  httpResult.body.requestId === reqCtx.requestId &amp;&amp;
  errorLog?.requestId === reqCtx.requestId &amp;&amp;
  errorLog?.traceId === reqCtx.traceId &amp;&amp;
  Boolean(errorLog?.sentryEventId) &amp;&amp;
  linkedEvent?.tags?.request_id === reqCtx.requestId &amp;&amp;
  linkedEvent?.tags?.trace_id === reqCtx.traceId;

console.log(&#96;[USER RESPONSE] &#36;{JSON.stringify(httpResult.body)}&#96;);
console.log(
  &#96;[4-PILLAR LINK] log.requestId=&#36;{errorLog?.requestId} log.sentryEventId=&#36;{errorLog?.sentryEventId} event.tags=&#36;{JSON.stringify(linkedEvent?.tags ?? {})}&#96;
);

const checks = [
  ['immutable git SHA release tag validator passes all 5 cases', tagValidationOk],
  ['reappearance in newer release 9f8e7d6 triggers REGRESSED status', afterReappear.status === 'REGRESSED'],
  ['release a1b2c3d source map resolves to NoteList.tsx:42:18 (not overwritten!)', decodedOld.file === 'src/components/notes/NoteList.tsx' &amp;&amp; decodedOld.line === 42],
  ['release 9f8e7d6 source map resolves to LabSlotPicker.tsx:117:9', decodedNew.file === 'src/components/bookings/LabSlotPicker.tsx' &amp;&amp; decodedNew.line === 117],
  ['shipped artifact audit flags 2 leaked .map files and passes clean build', !dirtyAudit.clean &amp;&amp; dirtyAudit.leakedMaps.length === 2 &amp;&amp; cleanAudit.clean],
  ['4-pillar round-trip: user response -&gt; log -&gt; sentryEventId -&gt; request_id + trace_id tags', roundTripOk],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 4 AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/05-vendor-neutral-and-skip.mjs
import { parseDsn, decideErrorBackend } from './lib/error-kit.mjs';

console.log('=== TASK 5A: VENDOR-NEUTRAL DSN &amp; VPS HOSTING DECISION ===');

// 1. Parse empty DSN (no-op), Sentry Cloud DSN, and self-hosted GlitchTip DSN
const dsnEmpty = parseDsn('');
const dsnWhitespace = parseDsn('   ');
const dsnSentry = parseDsn('https://pub_9a8b7c@o123456.ingest.sentry.io/7891011');
const dsnGlitchtip = parseDsn('http://pub_labflow@127.0.0.1:19549/1');

console.log(&#96;[DSN EMPTY]     enabled=&#36;{dsnEmpty.enabled} mode=&#36;{dsnEmpty.mode} url=&#36;{dsnEmpty.envelopeUrl}&#96;);
console.log(&#96;[DSN SENTRY]    enabled=&#36;{dsnSentry.enabled} host=&#36;{dsnSentry.host} url=&#36;{dsnSentry.envelopeUrl}&#96;);
console.log(&#96;[DSN GLITCHTIP] enabled=&#36;{dsnGlitchtip.enabled} host=&#36;{dsnGlitchtip.host} url=&#36;{dsnGlitchtip.envelopeUrl}&#96;);

let invalidRejected = false;
try {
  parseDsn('https://missing-key.example.com/1');
} catch {
  invalidRejected = true;
}
console.log(&#96;[DSN INVALID]   rejected=&#36;{invalidRejected}&#96;);

// 2. Self-host vs Managed decision matrix (Lesson 7.5)
const scenarios = [
  {
    name: 'LabFlow / cuongthai.com single 6 GB VPS (shared disk, ~600 5xx/month)',
    profile: {
      vpsRamGb: 6,
      sharedDiskWithDb: true,
      separateMonitoringHardware: false,
      dataResidencyRequired: false,
      monthlyEvents: 600,
    },
    expected: 'managed_free_tier',
  },
  {
    name: 'Fintech team with separate monitoring box &amp; strict VN data residency',
    profile: {
      vpsRamGb: 32,
      sharedDiskWithDb: false,
      separateMonitoringHardware: true,
      dataResidencyRequired: true,
      monthlyEvents: 12000,
    },
    expected: 'self_hosted_glitchtip',
  },
  {
    name: 'High-traffic API (200k events/month) on separate monitoring server',
    profile: {
      vpsRamGb: 16,
      sharedDiskWithDb: false,
      separateMonitoringHardware: true,
      dataResidencyRequired: false,
      monthlyEvents: 200000,
    },
    expected: 'self_hosted_glitchtip',
  },
  {
    name: 'Small VPS that suddenly requires strict data residency',
    profile: {
      vpsRamGb: 6,
      sharedDiskWithDb: true,
      separateMonitoringHardware: false,
      dataResidencyRequired: true,
      monthlyEvents: 2000,
    },
    expected: 'provision_separate_host_for_glitchtip',
  },
];

let decisionsOk = true;
for (const sc of scenarios) {
  const res = decideErrorBackend(sc.profile);
  const ok = res.choice === sc.expected;
  if (!ok) decisionsOk = false;
  console.log(&#96;  [&#36;{ok ? 'OK' : 'BAD'}] &#36;{sc.name} -&gt; &#36;{res.choice} (expected &#36;{sc.expected})&#96;);
}

const checks = [
  ['empty &amp; whitespace DSN activate no-op transport (enabled=false)', dsnEmpty.enabled === false &amp;&amp; dsnEmpty.mode === 'noop' &amp;&amp; dsnWhitespace.enabled === false],
  ['Sentry Cloud DSN builds /api/7891011/envelope/', dsnSentry.enabled === true &amp;&amp; dsnSentry.envelopeUrl === 'https://o123456.ingest.sentry.io/api/7891011/envelope/' &amp;&amp; dsnSentry.publicKey === 'pub_9a8b7c'],
  ['GlitchTip DSN builds http://127.0.0.1:19549/api/1/envelope/', dsnGlitchtip.enabled === true &amp;&amp; dsnGlitchtip.envelopeUrl === 'http://127.0.0.1:19549/api/1/envelope/' &amp;&amp; dsnGlitchtip.publicKey === 'pub_labflow'],
  ['malformed DSN without publicKey throws error', invalidRejected],
  ['all 4 hosting decision scenarios match Lesson 7.5 rules', decisionsOk],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
  if (!ok) failed++;
}

console.log(&#96;TASK 5A AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
process.exit(failed === 0 ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/05-ci-honest-skip.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDsn, mapPrismaError } from './lib/error-kit.mjs';

/**
 * Simulated offline check for the CV fabrication guard (Lesson 7.5):
 * rejects any AI suggestion that claims a metric number without &#96;needsUserInput: true&#96;
 * when the original CV had zero numbers.
 */
function checkFabricationGuard(cvHasNumbers, suggestedFix) {
  const claimsNumber = /&#92;b&#92;d+%|&#92;b&#92;d+&#92;s*(users|requests|projects|ms|months)&#92;b/i.test(
    suggestedFix.text
  );
  if (!cvHasNumbers &amp;&amp; claimsNumber &amp;&amp; !suggestedFix.needsUserInput) {
    return { fabricated: true };
  }
  return { fabricated: false };
}

test('offline: Prisma P2002 maps to 409 without leaking table names', () =&gt; {
  const mapped = mapPrismaError({
    code: 'P2002',
    message: 'Unique constraint failed on (&#96;users&#96;.&#96;email&#96;)',
  });
  assert.equal(mapped.statusCode, 409);
  assert.equal(mapped.message.includes('users'), false);
});

test('offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI', () =&gt; {
  const parsed = parseDsn(process.env.SENTRY_DSN || '');
  if (!process.env.SENTRY_DSN) {
    assert.equal(parsed.enabled, false);
    assert.equal(parsed.mode, 'noop');
  } else {
    assert.equal(parsed.enabled, true);
  }
});

/**
 * Live AI fabrication test (models cuongthai.com's dormant CV critique test from Lesson 7.5).
 *
 * TODO (Task 5B):
 * Right now this test FAILS CI whenever AI_GATEWAY_KEY is missing (red CI!).
 * Fix it so that when !process.env.AI_GATEWAY_KEY:
 *   - call &#96;t.skip('SKIPPED: AI_GATEWAY_KEY missing (dormant by decision — see quyet-dinh-tat-kiem.md)')&#96;
 *   - &#96;return;&#96; cleanly so &#96;node --test&#96; reports SKIP and exits 0 (honest green CI)!
 * When AI_GATEWAY_KEY IS set, run the assertion below to verify fabrication detection works.
 */
test('live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set', (t) =&gt; {
  const apiKey = process.env.AI_GATEWAY_KEY;
  // BUG: throws and turns CI red when secret is intentionally removed!
  if (!apiKey) {
    throw new Error('HTTP 403: Missing AI_GATEWAY_KEY secret');
  }

  // Simulated gateway response check when key is provided
  const badFix = {
    text: 'Improved API latency by 45% for 10000 users',
    needsUserInput: false,
  };
  const goodFix = {
    text: 'Improved API latency by [X]% (ask candidate for measured metric)',
    needsUserInput: true,
  };
  assert.equal(checkFabricationGuard(false, badFix).fabricated, true);
  assert.equal(checkFabricationGuard(false, goodFix).fabricated, false);
});
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/06-audit-and-decision.mjs
import fs from 'node:fs';

console.log('=== TASK 6A: OPERATIONAL DECISION &amp; CHAPTER 7 WORKSHEET AUDIT ===');

const raw = fs.readFileSync(new URL('./quyet-dinh-tat-kiem.md', import.meta.url), 'utf8');
const sections = raw.split(/^##&#92;s+/m).slice(1);

const rules = [
  {
    id: 1,
    name: 'Four lenses &amp; grouping value (7.1)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(gom nh[oó]m|group)/i.test(s) &amp;&amp;
      /(first[- ]?seen|th[aấ]y l[aầ]n [dđ][aầ]u|t[aá]i ph[aá]t|regress|ng[uư][oờ]i d[uù]ng|users)/i.test(s),
  },
  {
    id: 2,
    name: '5xx-only + Prisma mapping + silent catch (7.1)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /P2002/i.test(s) &amp;&amp;
      /409/i.test(s) &amp;&amp;
      /(b[aả]o m[aậ]t|security|b[aả]ng|table)/i.test(s) &amp;&amp;
      /(t[ií]n hi[eệ]u|signal|ti[eế]ng [oồ]n|noise|nu[oố]t|swallow|catch)/i.test(s),
  },
  {
    id: 3,
    name: 'Over-splitting vs over-grouping + setFingerprint (7.2)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(cause|ES2022)/i.test(s) &amp;&amp;
      /(fingerprint|&#92;{&#92;{&#92;s*default&#92;s*&#92;}&#92;})/i.test(s) &amp;&amp;
      /(ch[eẻ]|split|n[oộ]i suy|interpolat)/i.test(s),
  },
  {
    id: 4,
    name: 'Four PII leak doors + opaque user.id exception (7.3)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(breadcrumb)/i.test(s) &amp;&amp;
      /(message|th[oô]ng [dđ]i[eệ]p)/i.test(s) &amp;&amp;
      /(url|[dđ][uư][oờ]ng d[aẫ]n)/i.test(s) &amp;&amp;
      /(user&#92;.id|setUser|m[oờ] [dđ][uụ]c|opaque)/i.test(s),
  },
  {
    id: 5,
    name: 'Immutable git SHA release + delete .map files (7.4)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(sha|git rev-parse)/i.test(s) &amp;&amp;
      /(&#92;.map|source&#92;s*map)/i.test(s) &amp;&amp;
      /(xo[aá]|delete|g[oỡ]|remove|c[oô]ng khai|public)/i.test(s),
  },
  {
    id: 6,
    name: 'Four-pillar round-trip from user screenshot (7.4)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /request_?id/i.test(s) &amp;&amp;
      /trace_?id/i.test(s) &amp;&amp;
      /sentryEventId/i.test(s),
  },
  {
    id: 7,
    name: 'GlitchTip self-host vs managed free tier on 6 GB VPS (7.5)',
    test: (s) =&gt;
      !/TODO:/i.test(s) &amp;&amp;
      /(1&#92;s*GB|512&#92;s*M|RAM)/i.test(s) &amp;&amp;
      /(glitchtip)/i.test(s) &amp;&amp;
      /(5&#92;.?000|5k|mi[eễ]n ph[ií]|free tier|managed|d[iị]ch v[uụ])/i.test(s),
  },
  {
    id: 8,
    name: '4-field Intentional Disable Decision Record (WHY/COST/FALLBACK/RE-ENABLE)',
    test: (s) =&gt;
      !/TODO/i.test(s) &amp;&amp;
      /WHY/i.test(s) &amp;&amp;
      /COST/i.test(s) &amp;&amp;
      /FALLBACK/i.test(s) &amp;&amp;
      /RE-ENABLE/i.test(s) &amp;&amp;
      /(eval:cv-fabrication|SKIP|b[oỏ] qua|t[ií]n d[uụ]ng|credit|AI_GATEWAY_KEY)/i.test(s),
  },
];

let passed = 0;
for (const rule of rules) {
  const sec = sections[rule.id - 1] || '';
  const ok = sec.trim().length &gt; 60 &amp;&amp; rule.test(sec);
  if (ok) passed++;
  console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - #&#36;{rule.id} &#36;{rule.name}&#96;);
}

console.log(&#96;[WORKSHEET SCORE] &#36;{passed}/&#36;{rules.length}&#96;);
console.log(&#96;TASK 6A AUDIT : &#36;{passed === rules.length ? 'PASS' : &#96;FAIL (&#36;{rules.length - passed} entries incomplete)&#96;}&#96;);
process.exit(passed === rules.length ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-7/serve-error-demo.mjs
import http from 'node:http';
import fs from 'node:fs';
import {
  requestContext,
  parseDsn,
  scrubEvent,
  IssueStore,
  handleExpressError,
} from './lib/error-kit.mjs';

const API_PORT = 19548;
const GLITCHTIP_PORT = 19549;
const RELEASE_SHA = '7a4e19c';

const policy = JSON.parse(
  fs.readFileSync(new URL('./configs/sentry-policy.json', import.meta.url), 'utf8')
);

console.log('=== TASK 6B: LIVE VENDOR-NEUTRAL ENVELOPE DEMO (LABFLOW :19548 -&gt; MINI-GLITCHTIP :19549) ===');

// Safety timeout so the demo can never hang
const killTimer = setTimeout(() =&gt; {
  console.error('Demo timeout reached (15s)');
  process.exit(2);
}, 15_000);
killTimer.unref();

// 1. Mini GlitchTip-compatible envelope server on 127.0.0.1:19549
const issueStore = new IssueStore();
let envelopesReceived = 0;
let rawEnvelopeBytes = 0;
let lastRawPayload = '';

const glitchtipServer = http.createServer((req, res) =&gt; {
  if (req.method === 'POST' &amp;&amp; /^&#92;/api&#92;/&#92;d+&#92;/envelope&#92;/$/.test(req.url || '')) {
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; {
      const bodyStr = Buffer.concat(chunks).toString('utf8');
      rawEnvelopeBytes += Buffer.byteLength(bodyStr);
      lastRawPayload = bodyStr;
      envelopesReceived++;
      // Sentry envelope format: newline-delimited JSON (header &#92;n item-header &#92;n item-payload)
      const lines = bodyStr.trim().split('&#92;n');
      const event = JSON.parse(lines[2]);
      const result = issueStore.ingest(event);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id: result.eventId }));
    });
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

// 2. Mini LabFlow API on 127.0.0.1:19548 (identical app code for Phase A &amp; Phase B — only DSN changes!)
let activeDsn = '';
const appLogs = [];
const appMetrics = {};
const pendingDispatches = [];

function createAppServer() {
  return http.createServer((req, res) =&gt; {
    const urlObj = new URL(req.url, &#96;http://127.0.0.1:&#36;{API_PORT}&#96;);
    const reqId = req.headers['x-request-id'] || 'req_fallback';
    const traceparent = String(req.headers['traceparent'] || '');
    const traceId = traceparent.split('-')[1] || '00000000000000000000000000000000';
    const userId = req.headers['x-user-id'] || null;

    requestContext.run({ requestId: String(reqId), traceId }, () =&gt; {
      let err = null;
      if (urlObj.pathname === '/api/v1/missing') {
        err = new Error('Note not found');
        err.statusCode = 404;
      } else if (urlObj.pathname === '/api/v1/register-dup') {
        err = new Error('Unique constraint failed on (&#96;users&#96;.&#96;email&#96;)');
        err.code = 'P2002';
      } else if (urlObj.pathname.startsWith('/api/v1/users/')) {
        err = new TypeError("Cannot read properties of undefined (reading 'id')");
        err.statusCode = 500;
      }

      if (!err) {
        res.writeHead(200, { 'content-type': 'application/json', 'x-request-id': String(reqId) });
        res.end(JSON.stringify({ ok: true }));
        return;
      }

      const dsnInfo = parseDsn(activeDsn);
      const result = handleExpressError(
        err,
        {
          method: req.method,
          path: urlObj.pathname,
          originalUrl: req.url,
          headers: req.headers,
          cookies: { backend_token: 'sess_live_secret_8899' },
          body: { password: 'LiveSecretPassword!' },
          ip: '203.113.152.99',
          userId,
          breadcrumbs: [
            {
              category: 'http',
              message: &#96;GET /api/v1/ai/stream?token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.liveSig&#96;,
              data: { url: &#96;/api/v1/ai/stream?token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.liveSig&#96; },
            },
            {
              category: 'console',
              message: 'DEBUG password=LiveSecretPassword!',
            },
          ],
        },
        {
          logger: appLogs,
          metrics: appMetrics,
          captureFn: (caughtErr, payload) =&gt; {
            if (!dsnInfo.enabled) return null; // No-op transport!
            const eventId = &#96;evt_&#36;{String(pendingDispatches.length + 1).padStart(4, '0')}&#96;;
            const cleanEvent = scrubEvent(
              {
                eventId,
                name: caughtErr.name,
                message: caughtErr.message,
                frames: [{ fn: 'loadUserNotes', file: 'src/services/notes.service.ts', line: 212 }],
                release: RELEASE_SHA,
                ...payload,
              },
              policy
            );
            const envelope =
              JSON.stringify({ event_id: eventId, dsn: activeDsn }) +
              '&#92;n' +
              JSON.stringify({ type: 'event' }) +
              '&#92;n' +
              JSON.stringify(cleanEvent) +
              '&#92;n';

            const p = fetch(dsnInfo.envelopeUrl, {
              method: 'POST',
              headers: {
                'content-type': 'application/x-sentry-envelope',
                'x-sentry-auth': &#96;Sentry sentry_key=&#36;{dsnInfo.publicKey}&#96;,
              },
              body: envelope,
            }).then((r) =&gt; r.text());
            pendingDispatches.push(p);
            return eventId;
          },
        }
      );

      res.writeHead(result.statusCode, {
        'content-type': 'application/json',
        'x-request-id': String(reqId),
      });
      res.end(JSON.stringify(result.body));
    });
  });
}

const apiServer = createAppServer();

await new Promise((r) =&gt; glitchtipServer.listen(GLITCHTIP_PORT, '127.0.0.1', r));
await new Promise((r) =&gt; apiServer.listen(API_PORT, '127.0.0.1', r));

try {
  // PHASE A: SENTRY_DSN="" (No-op transport)
  activeDsn = '';
  const rNoop = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/api/v1/users/sv_cuong@fptu.edu.vn/notes&#96;, {
    headers: {
      'x-request-id': 'req_noop_0001',
      traceparent: '00-11111111111111111111111111111111-aaaaaaaaaaaaaaaa-01',
      'x-user-id': 'u_101',
    },
  });
  const bodyNoop = await rNoop.json();
  await Promise.all(pendingDispatches);
  console.log(
    &#96;[PHASE A: NO-OP DSN=""] httpStatus=&#36;{rNoop.status} requestId=&#36;{bodyNoop.requestId} envelopesReceived=&#36;{envelopesReceived}&#96;
  );

  // PHASE B: Switch SENTRY_DSN to local GlitchTip receiver — ZERO app code changed!
  activeDsn = &#96;http://pub_labflow@127.0.0.1:&#36;{GLITCHTIP_PORT}/1&#96;;

  // 1) 404 &amp; Prisma P2002 (409) must NOT send envelopes
  const r404 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/api/v1/missing&#96;, {
    headers: { 'x-request-id': 'req_404_0002' },
  });
  const rP2002 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/api/v1/register-dup&#96;, {
    headers: { 'x-request-id': 'req_409_0003' },
  });
  const p2002Body = await rP2002.json();
  await Promise.all(pendingDispatches);
  console.log(
    &#96;[PHASE B: 4XX FILTER]   404=&#36;{r404.status} P2002=&#36;{rP2002.status} ("&#36;{p2002Body.message}") envelopesReceived=&#36;{envelopesReceived}&#96;
  );

  // 2) Three real 500 crashes from 2 distinct users with PII headers, cookie, URL email, and W3C traceparent
  const crashCalls = [
    { reqId: 'V1StGXR8_001', traceId: '4bf92f3577b34da6a3ce929d0e0e4701', userId: 'u_101' },
    { reqId: 'V1StGXR8_002', traceId: '4bf92f3577b34da6a3ce929d0e0e4702', userId: 'u_101' },
    { reqId: 'V1StGXR8_003', traceId: '4bf92f3577b34da6a3ce929d0e0e4703', userId: 'u_202' },
  ];

  let lastCrashBody = null;
  for (const c of crashCalls) {
    const resp = await fetch(
      &#96;http://127.0.0.1:&#36;{API_PORT}/api/v1/users/sv_cuong@fptu.edu.vn/notes?token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.liveSig&#96;,
      {
        headers: {
          'x-request-id': c.reqId,
          traceparent: &#96;00-&#36;{c.traceId}-bbbbbbbbbbbbbbbb-01&#96;,
          authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.liveSig',
          cookie: 'backend_token=sess_live_secret_8899',
          'x-user-id': c.userId,
        },
      }
    );
    lastCrashBody = await resp.json();
  }
  await Promise.all(pendingDispatches);

  const summary = issueStore.summary();
  const top = summary[0];
  const piiClean =
    !/sv_cuong@fptu&#92;.edu&#92;.vn|liveSig|sess_live_secret_8899|LiveSecretPassword!|203&#92;.113&#92;.152&#92;.99/.test(
      lastRawPayload
    );
  const lastLog = appLogs[appLogs.length - 1];

  console.log(
    &#96;[PHASE B: ENVELOPES]    received=&#36;{envelopesReceived} totalBytes=&#36;{rawEnvelopeBytes} groupedIssues=&#36;{summary.length}&#96;
  );
  console.log(
    &#96;[PHASE B: ISSUE #1]     title="&#36;{top?.title}" count=&#36;{top?.count} affectedUsers=&#36;{top?.affectedUsers} release=&#36;{top?.firstSeenRelease} tags=&#36;{JSON.stringify(top?.lastTags)}&#96;
  );
  console.log(
    &#96;[PHASE B: 4-PILLAR LOG] response.requestId=&#36;{lastCrashBody?.requestId} log.requestId=&#36;{lastLog?.requestId} log.traceId=&#36;{lastLog?.traceId} log.sentryEventId=&#36;{lastLog?.sentryEventId} piiClean=&#36;{piiClean}&#96;
  );

  const checks = [
    ['Phase A no-op sent 0 envelopes &amp; returned requestId', bodyNoop.requestId === 'req_noop_0001'],
    ['Phase B mapped Prisma P2002 -&gt; 409 without sending envelope', rP2002.status === 409 &amp;&amp; !p2002Body.message.includes('users')],
    ['Phase B sent exactly 3 envelopes grouped into 1 issue', envelopesReceived === 3 &amp;&amp; summary.length === 1 &amp;&amp; top?.count === 3],
    ['Phase B tracked 2 affected users with release 7a4e19c', top?.affectedUsers === 2 &amp;&amp; top?.firstSeenRelease === RELEASE_SHA],
    ['Phase B preserved request_id &amp; trace_id on both issue tags and error log', top?.lastTags?.request_id === 'V1StGXR8_003' &amp;&amp; top?.lastTags?.trace_id === '4bf92f3577b34da6a3ce929d0e0e4703' &amp;&amp; lastLog?.sentryEventId === 'evt_0003'],
    ['Phase B zero PII leaked inside wire envelope payload', piiClean],
  ];

  let failed = 0;
  for (const [label, ok] of checks) {
    console.log(&#96;  &#36;{ok ? 'PASS' : 'FAIL'} - &#36;{label}&#96;);
    if (!ok) failed++;
  }

  console.log(&#96;TASK 6B AUDIT : &#36;{failed === 0 ? 'PASS' : &#96;FAIL (&#36;{failed} checks failed)&#96;}&#96;);
  process.exitCode = failed === 0 ? 0 : 1;
} finally {
  apiServer.close();
  glitchtipServer.close();
  clearTimeout(killTimer);
}
EOF</code></pre>
<p>Đi vào thư mục vừa tạo để bắt đầu làm bài:</p>
<pre><code class="language-bash">cd obs-lab-7</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Phân loại lỗi qua bốn lăng kính, ánh xạ mã Prisma &amp; vá bẫy nuốt lỗi im lặng (Bài 7.1)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-1-loi-khong-phai-log">Bài 7.1</a> chứng minh gom nhóm (grouping) mới là toàn bộ lý do tồn tại của trụ cột theo dõi lỗi — biến 4.120 lần lỗi thành một đầu việc duy nhất — đồng thời chỉ ra việc đẩy lỗi 4xx hay lỗi Prisma 500 thô vào Sentry vừa phá nát độ tin cậy của bảng điều khiển vừa làm lộ tên bảng cơ sở dữ liệu. Ngoài ra, bẫy nuốt lỗi <code>catch (err) { logger.error(...); }</code> biến lỗi thật thành lỗi tàng hình vĩnh viễn.</p>
<p>Trước tiên, chạy khung khởi đầu để tận mắt thấy hiện trạng hỏng (cả 12 sự kiện đều bị báo, 3 tên bảng Postgres bị rò ra ngoài, và lỗi vi phạm bất biến bị nuốt im lặng):</p>
<pre><code class="language-bash">node 01-triage-and-prisma-map.mjs</code></pre>
<div class="out">=== TASK 1: ERROR TRIAGE, PRISMA MAPPING &amp; SILENT CATCH ===
[4 LENSES] events=4120/day | metric=1 counter series | logs=4309 KB (1071 B/line) | traces@1%=41 | errorTracker=1 grouped issue
  ev-01 | status=400 | report=true  | metric=-                              | msg="Invalid roomId format"
  ev-02 | status=401 | report=true  | metric=-                              | msg="Token expired"
  ev-03 | status=404 | report=true  | metric=-                              | msg="Note not found"
  ev-04 | status=500 | report=true  | metric=-                              | msg="Unique constraint failed on the fields: (&#96;users&#96;.&#96;email&#96;)"
  ev-05 | status=500 | report=true  | metric=-                              | msg="An operation failed because it depends on one or more records in table &#96;lab_bookings&#96;"
  ev-06 | status=500 | report=true  | metric=-                              | msg="Foreign key constraint failed on &#96;equipment_loans_room_id_fkey&#96;"
  ev-07 | status=500 | report=true  | metric=-                              | msg="aborted"
  ev-08 | status=500 | report=true  | metric=-                              | msg="This operation was aborted"
  ev-09 | status=503 | report=true  | metric=-                              | msg="Temporary timeout on attempt 1"
  ev-10 | status=503 | report=true  | metric=-                              | msg="Primary gateway returned 503"
  ev-11 | status=500 | report=true  | metric=-                              | msg="Cannot read properties of undefined (reading 'id')"
  ev-12 | status=200 | report=true  | metric=-                              | msg="Booking slot count became negative (-1)"
[TRIAGE SUMMARY] reported=12 ignored4xx=0 ignoredDisconnectOrAbort=0 metricOnly=0 leakedInternals=3
[SILENT CATCH] recoverableMetric=0 reportedInvariants=0 metrics={}
  FAIL - reported === 2 (500 + invariant)
  FAIL - ignored4xx === 6 (3x 4xx + 3x Prisma mapped)
  FAIL - ignoredDisconnectOrAbort === 2 (ECONNRESET + AbortError)
  FAIL - metricOnly === 2 (retry succeeded + LLM 503 fallback)
  FAIL - leakedInternals === 0
  FAIL - recoverableCount === 1
  FAIL - reportedInvariants === 1
TASK 1 AUDIT : FAIL (7 checks failed)</div>
<p><strong>Phần 1A — Đọc dòng bốn lăng kính (trước khi sửa mã):</strong> quan sát dòng <code>[4 LENSES]</code> vừa in ra cho 4.120 lỗi <code>TypeError</code> giống nhau mỗi ngày (<code>metric=1 counter series | logs=4309 KB (1071 B/line) | traces@1%=41 | errorTracker=1 grouped issue</code>) rồi trả lời ngắn ba câu sau vào ghi chú của bạn (bạn sẽ dùng lại ở Mục 1 của <code>quyet-dinh-tat-kiem.md</code>, và có thể đối chiếu với đáp án mẫu ở mục <strong>Lời giải tham khảo</strong>):</p>
<ol>
  <li>Trong bốn lăng kính (Chỉ số, Log, Trace, Theo dõi lỗi), lăng kính nào cho biết lỗi này ảnh hưởng <strong>bao nhiêu người dùng riêng biệt</strong> (1 người bấm thử lại 4.120 lần hay 4.120 người cùng bị chặn), và vì sao bộ đếm Prometheus không trả lời được?</li>
  <li>Lăng kính nào cho biết lỗi bắt đầu xuất hiện từ <strong>bản phát hành (release) nào</strong> (và tự báo tái phát nếu lỗi đã đóng quay lại ở bản sau), và vì sao trace lấy mẫu 1% (<code>41</code> trace/ngày) không thay thế được nó?</li>
  <li>Với <code>1.071 B/dòng</code>, chỉ riêng một lỗi lặp lại đã tốn <code>4.309 KB/ngày</code> log thô (~129 MB/tháng); nếu stack Express + Prisma thực tế dài ~2 KB/dòng thì 30 ngày đốt khoảng bao nhiêu MB log — và khi trình theo dõi lỗi đã chỉ mặt đặt tên vấn đề, Log và Trace vẫn giữ vai trò riêng nào lúc gỡ lỗi?</li>
</ol>
<p><strong>Phần 1B — Việc phải làm trong <code>lib/error-kit.mjs</code>:</strong></p>
<ol>
  <li><code>mapPrismaError(err)</code>: nếu <code>err.statusCode</code> đã có sẵn thì giữ nguyên <code>{ statusCode: err.statusCode, message: err.message }</code>. Ngược lại, nếu <code>typeof err.code === &#39;string&#39;</code> khớp <code>/^P&#92;d{4}$/</code> thì ánh xạ <code>P2002</code> → <code>409</code> (<code>&#39;Gia tri da ton tai&#39;</code>), <code>P2025</code> → <code>404</code> (<code>&#39;Khong tim thay du lieu&#39;</code>), các mã <code>Pxxxx</code> còn lại → <code>400</code> (<code>&#39;Yeu cau khong hop le&#39;</code>). Mặc định rơi về <code>{ statusCode: 500, message: &#39;Loi he thong&#39; }</code>.</li>
  <li><code>shouldReportToErrorTracker(err, mappedStatus)</code>: trả về <code>report: true</code> ngay lập tức nếu <code>err.invariantViolation === true</code> hoặc <code>err.unhandled === true</code>. Trả về <code>report: false</code> cho client ngắt kết nối (<code>ECONNRESET</code>, <code>ERR_STREAM_PREMATURE_CLOSE</code>), <code>AbortError</code>, lần thử lại đã thành công (kèm <code>recordMetric: &#39;upstream_retry_recovered_total&#39;</code>), lỗi 503 đã có đường lùi LLM (kèm <code>recordMetric: &#39;llm_fallback_total&#39;</code>), và mọi mã <code>4xx</code>. Chỉ trả về <code>report: true</code> cho <code>mappedStatus &gt;= 500</code>.</li>
  <li><code>processThumbnailSafely(taskFn, { metrics, logger, onReport })</code>: khi <code>err.invariantViolation || !err.recoverable</code>, bắt buộc gọi <code>onReport(err)</code> và trả <code>{ ok: false, recovered: false }</code>. Chỉ khi <code>err.recoverable === true</code> mới cho chạy tiếp — và PHẢI tăng bộ đếm <code>metrics.recoverableErrors[kind]</code> kèm dòng log ghi rõ vì sao chạy tiếp là an toàn.</li>
</ol>
<p>Chạy lại <code>node 01-triage-and-prisma-map.mjs</code> và đối chiếu kết quả:</p>
<div class="out">=== TASK 1: ERROR TRIAGE, PRISMA MAPPING &amp; SILENT CATCH ===
[4 LENSES] events=4120/day | metric=1 counter series | logs=4309 KB (1071 B/line) | traces@1%=41 | errorTracker=1 grouped issue
  ev-01 | status=400 | report=false | metric=-                              | msg="Invalid roomId format"
  ev-02 | status=401 | report=false | metric=-                              | msg="Token expired"
  ev-03 | status=404 | report=false | metric=-                              | msg="Note not found"
  ev-04 | status=409 | report=false | metric=-                              | msg="Gia tri da ton tai"
  ev-05 | status=404 | report=false | metric=-                              | msg="Khong tim thay du lieu"
  ev-06 | status=400 | report=false | metric=-                              | msg="Yeu cau khong hop le"
  ev-07 | status=500 | report=false | metric=-                              | msg="Loi he thong"
  ev-08 | status=500 | report=false | metric=-                              | msg="Loi he thong"
  ev-09 | status=503 | report=false | metric=upstream_retry_recovered_total | msg="Temporary timeout on attempt 1"
  ev-10 | status=503 | report=false | metric=llm_fallback_total             | msg="Primary gateway returned 503"
  ev-11 | status=500 | report=true  | metric=-                              | msg="Cannot read properties of undefined (reading 'id')"
  ev-12 | status=200 | report=true  | metric=-                              | msg="Booking slot count became negative (-1)"
[TRIAGE SUMMARY] reported=2 ignored4xx=6 ignoredDisconnectOrAbort=2 metricOnly=2 leakedInternals=0
[SILENT CATCH] recoverableMetric=1 reportedInvariants=1 metrics={"upstream_retry_recovered_total":1,"llm_fallback_total":1}
  PASS - reported === 2 (500 + invariant)
  PASS - ignored4xx === 6 (3x 4xx + 3x Prisma mapped)
  PASS - ignoredDisconnectOrAbort === 2 (ECONNRESET + AbortError)
  PASS - metricOnly === 2 (retry succeeded + LLM 503 fallback)
  PASS - leakedInternals === 0
  PASS - recoverableCount === 1
  PASS - reportedInvariants === 1
TASK 1 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> bạn đã trả lời ba câu hỏi bốn lăng kính ở Phần 1A (và đối chiếu với đáp án mẫu), màn hình in <code>TASK 1 AUDIT : PASS</code> với mã thoát <code>0</code>, <code>reported=2</code>, <code>ignored4xx=6</code>, <code>leakedInternals=0</code>, và cả hai nhánh của <code>processThumbnailSafely</code> đều vượt qua kiểm tra.</p>

<h4>Nhiệm vụ 2 — Bắt lỗi &amp; sửa sự cố: chẻ quá nhỏ, gộp quá to (Error.cause), vân tay tường minh &amp; bảo vệ hạn mức (Bài 7.2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-2-gom-nhom">Bài 7.2</a> chỉ ra trình theo dõi lỗi hỏng theo hai hướng ngược nhau — chẻ một lỗi thành hàng nghìn dòng 1 sự kiện hoặc gộp nhiều lỗi chẳng liên quan thành một cục 90.000 sự kiện — đồng thời vòng lặp thử lại có thể đốt cạn hạn mức sự kiện cả tháng chỉ trong một phút.</p>
<p>Chạy khung khởi đầu trước để nhìn tận mắt cả bốn lỗi gom nhóm và hạn mức đang xảy ra:</p>
<pre><code class="language-bash">node 02-grouping-and-quota.mjs</code></pre>
<div class="out">=== TASK 2: GROUPING, FINGERPRINTS, ERROR.CAUSE &amp; QUOTA ===
[OVER-SPLITTING] issues=25 topCount=1 alertFired(&gt;=10)=false hasContext=false
[OVER-GROUPING] distinctIssuesFrom3RootBugs=1 causesPreserved=1
[IN-APP FRAMES] sameHashAcrossNodeModules=true parts=["TypeError","boom"]
[EXPLICIT FINGERPRINT] totalIssues=4 mergedGatewayCount=0 splitFetchHosts=1
[QUOTA] retryStormPerMin=0 limiterAccepted=50 limiterDropped=0 hugeClipped=false depthClipped=false
  FAIL - over-splitting fixed: 1 issue with 25 events &amp; alert fires
  FAIL - over-splitting keeps noteId/userId in structured context
  FAIL - over-grouping fixed: 3 root causes produce 3 distinct issues
  FAIL - node_modules frames excluded &amp; in-app frames included in fingerprint
  FAIL - explicit force-merge collapses 3 gateway timeouts into 1 issue
  FAIL - explicit {{ default }} + host splits fetch failed into 2 issues
  FAIL - retry storm math = 90000 events/min
  FAIL - client-side rate limiter accepts 10 and drops 40
  FAIL - normalizePayload clips huge strings and deep objects
TASK 2 AUDIT : FAIL (9 checks failed)</div>
<p><strong>Cần sửa trong <code>lib/error-kit.mjs</code>:</strong></p>
<ol>
  <li><strong>Sửa lỗi chẻ quá nhỏ trong <code>buildNoteLookupError(noteId, userId)</code>:</strong> giữ thông điệp ổn định <code>&#39;Note lookup failed&#39;</code> và gắn <code>err.context = { noteId, userId }</code> để cả 25 người dùng gom về đúng 1 vấn đề, vượt ngưỡng cảnh báo (<code>&gt;= 10</code>) mà vẫn tra được từng ID.</li>
  <li><strong>Sửa lỗi gộp quá to trong <code>wrapRouteError(fn)</code> &amp; <code>unwrapRootCause(err)</code>:</strong> ném lại bằng chuẩn ES2022 <code>new Error(&#39;Request failed&#39;, { cause: e })</code> và cài <code>unwrapRootCause(err)</code> lần theo <code>cur.cause</code> xuống tận lỗi gốc trong cùng (có <code>Set</code> chống vòng lặp vô hạn).</li>
  <li><strong>Sửa <code>computeFingerprint(event)</code>:</strong> bóc lỗi gốc, lọc giữ DUY NHẤT khung trong-ứng-dụng (loại bỏ đường dẫn chứa <code>node_modules</code> hoặc bắt đầu bằng <code>node:</code>), dựng <code>defaultParts</code> gồm <code>[rootName, ...top2InAppFrames]</code> (chỉ lùi về <code>[rootName, rootMsg]</code> khi không còn khung trong-ứng-dụng nào), bung <code>&#39;{{ default }}&#39;</code> khi có <code>event.fingerprint</code>, rồi băm SHA-256 chuỗi <code>parts.join(&#39;|&#39;)</code> lấy 16 ký tự hex đầu.</li>
  <li><strong>Bảo vệ hạn mức sự kiện:</strong> cài <code>computeRetryStormQuota(rps, retries, seconds)</code>, bộ giới hạn tốc độ cửa sổ trượt <code>EventRateLimiter.allow(nowMs)</code> (bỏ dấu thời gian cũ hơn <code>nowMs - windowMs</code>; từ chối &amp; tăng <code>dropped</code> khi <code>timestamps.length &gt;= maxEvents</code>), và hàm đệ quy <code>normalizePayload(value, { maxValueLength, normalizeDepth })</code> cắt cụt chuỗi quá dài (<code>...[truncated]</code>) và đối tượng/mảng quá sâu (<code>&#39;[Object]&#39;</code> / <code>&#39;[Array]&#39;</code>).</li>
</ol>
<p>Chạy lại <code>node 02-grouping-and-quota.mjs</code> và kiểm chứng:</p>
<div class="out">=== TASK 2: GROUPING, FINGERPRINTS, ERROR.CAUSE &amp; QUOTA ===
[OVER-SPLITTING] issues=1 topCount=25 alertFired(&gt;=10)=true hasContext=true
[OVER-GROUPING] distinctIssuesFrom3RootBugs=3 causesPreserved=3
[IN-APP FRAMES] sameHashAcrossNodeModules=true parts=["TypeError","renderNote@src/services/notes.service.ts:212","handleGet@src/routes/notes.routes.ts:44"]
[EXPLICIT FINGERPRINT] totalIssues=3 mergedGatewayCount=3 splitFetchHosts=2
[QUOTA] retryStormPerMin=90000 limiterAccepted=10 limiterDropped=40 hugeClipped=true depthClipped=true
  PASS - over-splitting fixed: 1 issue with 25 events &amp; alert fires
  PASS - over-splitting keeps noteId/userId in structured context
  PASS - over-grouping fixed: 3 root causes produce 3 distinct issues
  PASS - node_modules frames excluded &amp; in-app frames included in fingerprint
  PASS - explicit force-merge collapses 3 gateway timeouts into 1 issue
  PASS - explicit {{ default }} + host splits fetch failed into 2 issues
  PASS - retry storm math = 90000 events/min
  PASS - client-side rate limiter accepts 10 and drops 40
  PASS - normalizePayload clips huge strings and deep objects
TASK 2 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> in <code>TASK 2 AUDIT : PASS</code> với <code>issues=1</code> (<code>topCount=25</code>, <code>alertFired=true</code>), <code>distinctIssuesFrom3RootBugs=3</code>, <code>mergedGatewayCount=3</code>, <code>splitFetchHosts=2</code>, <code>retryStormPerMin=90000</code>, và <code>limiterAccepted=10 limiterDropped=40</code>.</p>

<h4>Nhiệm vụ 3 — Bắt lỗi &amp; sửa sự cố: bịt cả bốn đường rò PII + breadcrumbs &amp; giữ ngoại lệ user.id (Bài 7.3)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Bài 7.3</a> nhấn mạnh báo cáo lỗi rời khỏi VPS của bạn hoàn toàn và nằm trên máy chủ bên thứ ba suốt 90 ngày. Đặt <code>sendDefaultPii: false</code> là cần nhưng chưa đủ — vẫn còn bốn đường rò (thông điệp lỗi, đường dẫn/chuỗi truy vấn <code>?token=</code> của URL, ngữ cảnh tự đặt <code>extra</code>, và mảng <code>breadcrumbs</code>). Song song, chỉ gửi <code>user.id</code> mờ đục là ngoại lệ có chủ ý để phân biệt "1 người thử lại 4.120 lần" với "4.120 người bị lỗi một lần".</p>
<p>Chạy kiểm toán khởi đầu để thấy 7 mục dữ liệu nhạy cảm đang rò rỉ thẳng ra payload gửi đi:</p>
<pre><code class="language-bash">node 03-pii-scrubbing-audit.mjs</code></pre>
<div class="out">=== TASK 3: PII SCRUBBING AUDIT (ALL 4 DOORS + BREADCRUMBS) ===
[POLICY] sendDefaultPii=true tracesSampleRate=1 scrubBreadcrumbs=false dropConsoleBreadcrumbs=false
[SCRUBBED URL] /api/v1/users/sv_cuong@fptu.edu.vn/notes?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1XzEwMSJ9.abc123signatureXYZ
[SCRUBBED MSG] No user with email sv_cuong@fptu.edu.vn and phone 0912345678
[LEAK CHECK] leaksFound=7 (JWT token, Session cookie, Student email, Student phone, Raw password, Client IP, Hardcoded leak email) | consoleBreadcrumbPresent=true | keptSafeNoteId=true
[USER ID EXCEPTION] userObject={"id":"u_101","email":"leak@example.com"} | events=10 | affectedUsers=2
  FAIL - policy sets sendDefaultPii: false &amp; tracesSampleRate: 0.1
  FAIL - policy enables header stripping &amp; breadcrumb scrubbing
  FAIL - ZERO PII leaks across entire serialized event JSON
  FAIL - console breadcrumbs dropped while safe navigation breadcrumb kept
  PASS - safe non-PII context field (noteId) preserved
  FAIL - setUserSafe outputs opaque { id } only &amp; counts 2 affected users across 10 events
TASK 3 AUDIT : FAIL (5 checks failed)</div>
<p><strong>Các chỗ cần sửa:</strong></p>
<ol>
  <li><strong>Siết <code>configs/sentry-policy.json</code>:</strong> đặt <code>sendDefaultPii: false</code>, <code>tracesSampleRate: 0.1</code>, <code>stripHeaders: ["authorization", "cookie"]</code>, <code>stripRequestBody: true</code>, <code>scrubBreadcrumbs: true</code> và <code>dropConsoleBreadcrumbs: true</code>.</li>
  <li><strong>Sửa <code>setUserSafe(userId)</code> trong <code>lib/error-kit.mjs</code>:</strong> trả về <code>null</code> nếu trống; ngược lại chỉ trả <code>{ id: String(userId) }</code> (tuyệt đối không gắn email, tên hay IP).</li>
  <li><strong>Cài <code>scrubEvent(rawEvent, policy)</code> trong <code>lib/error-kit.mjs</code>:</strong> sao chép sự kiện, tẩy Đường rò 1 (<code>event.message</code> bằng <code>scrubString</code>), Đường rò 0 &amp; 2 (xoá <code>request.cookies</code>, <code>request.ip</code>, <code>request.data</code>, các header trong <code>stripHeaders</code> không phân biệt hoa thường; tẩy <code>request.url</code> và các header còn lại), Đường rò 3 (duyệt đệ quy che các khoá nhạy cảm như <code>password</code>/<code>token</code>/<code>secret</code>/<code>cookie</code>/<code>email</code>/<code>phone</code> thành <code>&#39;[redacted]&#39;</code> và chạy <code>scrubString</code> trên chuỗi trong <code>extra</code>/<code>contexts</code> nhưng giữ lại trường vô hại như <code>noteId</code>), Đường rò 4 (xoá breadcrumb <code>console</code> khi <code>policy.dropConsoleBreadcrumbs</code> bật và tẩy cả <code>message</code> lẫn <code>data</code> của mọi breadcrumb HTTP/navigation còn lại!), rồi chuẩn hoá <code>event.user</code> qua <code>setUserSafe(event.user.id)</code>.</li>
</ol>
<p>Cấu hình đối chiếu bằng gói <code>@sentry/node</code> ngoài thực tế (đoạn mã minh hoạ cú pháp — bước này không chạy trên máy soạn vì bài lab dùng thuần Node không cài gói ngoài):</p>
<pre><code class="language-javascript">// Reference @sentry/node configuration (illustrative — no npm install needed for this lab)
Sentry.init({
  dsn: config.sentryDsn,                         // empty string -&gt; no-op in dev &amp; CI
  environment: config.sentryEnvironment,
  release: config.sentryRelease || undefined,    // immutable git rev-parse --short HEAD
  tracesSampleRate: 0.1,                         // 10%, not default 1.0
  sendDefaultPii: false,                         // strip IP, cookies, auth headers by default
  maxValueLength: 200,
  normalizeDepth: 3,
  beforeSend(event) {
    if (rateLimiter.exceeded()) return null;     // client-side quota guard
    return scrubEvent(event, policy);
  },
  beforeBreadcrumb(breadcrumb) {
    if (breadcrumb.category === 'console') return null;
    return scrubBreadcrumb(breadcrumb);
  },
});</code></pre>
<p>Chạy lại <code>node 03-pii-scrubbing-audit.mjs</code> và xác nhận 0 điểm rò rỉ:</p>
<div class="out">=== TASK 3: PII SCRUBBING AUDIT (ALL 4 DOORS + BREADCRUMBS) ===
[POLICY] sendDefaultPii=false tracesSampleRate=0.1 scrubBreadcrumbs=true dropConsoleBreadcrumbs=true
[SCRUBBED URL] /api/v1/users/[email]/notes?token=[redacted]
[SCRUBBED MSG] No user with email [email] and phone [phone]
[LEAK CHECK] leaksFound=0 (none) | consoleBreadcrumbPresent=false | keptSafeNoteId=true
[USER ID EXCEPTION] userObject={"id":"u_101"} | events=10 | affectedUsers=2
  PASS - policy sets sendDefaultPii: false &amp; tracesSampleRate: 0.1
  PASS - policy enables header stripping &amp; breadcrumb scrubbing
  PASS - ZERO PII leaks across entire serialized event JSON
  PASS - console breadcrumbs dropped while safe navigation breadcrumb kept
  PASS - safe non-PII context field (noteId) preserved
  PASS - setUserSafe outputs opaque { id } only &amp; counts 2 affected users across 10 events
TASK 3 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> in <code>TASK 3 AUDIT : PASS</code> với <code>leaksFound=0 (none)</code>, <code>consoleBreadcrumbPresent=false</code>, <code>keptSafeNoteId=true</code>, và <code>userObject={"id":"u_101"} | events=10 | affectedUsers=2</code>.</p>

<h4>Nhiệm vụ 4 — Bản phát hành git SHA bất biến, giải mã source map, kiểm xoá .map &amp; nối bốn trụ cột (Bài 7.4)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-4-release-va-noi-lai">Bài 7.4</a> khép kín cả 4 trụ cột từ Chương 1 đến Chương 7 thành một hệ thống duy nhất. Thiếu nhãn bản phát hành bất biến bằng git SHA, việc phát hiện tái phát sẽ hỏng và bản deploy sau sẽ ghi đè source map của bản trước. Thiếu bốn dòng nối trong <code>errorHandler</code>, ảnh chụp màn hình của người dùng không tra được sang log, vấn đề lỗi hay biểu đồ thác trace.</p>
<p>Chạy khung khởi đầu để thấy nhãn <code>1.4.0</code> bị chấp nhận sai, source map bản cũ bị ghi đè nhầm sang <code>LabSlotPicker.tsx</code>, tệp <code>.map</code> lọt qua kiểm tra và chuỗi nối 4 trụ cột bị đứt:</p>
<pre><code class="language-bash">node 04-release-sourcemap-4pillars.mjs</code></pre>
<div class="out">=== TASK 4: RELEASES, SOURCE MAPS &amp; FOUR-PILLAR CORRELATION ===
  release="latest" -&gt; valid=true (expected=false)
  release="main" -&gt; valid=true (expected=false)
  release="1.4.0" -&gt; valid=true (expected=false)
  release="a1b2c3d" -&gt; valid=true (expected=true)
  release="labflow@7a4e19c" -&gt; valid=true (expected=true)
[REGRESSION] firstSeen=a1b2c3d -&gt; resolvedIn=d4e5f60 (RESOLVED) -&gt; reappearedIn=9f8e7d6 -&gt; status=RESOLVED
[SOURCEMAP a1b2c3d] LabSlotPicker (src/components/bookings/LabSlotPicker.tsx:117:9)
[SOURCEMAP 9f8e7d6] LabSlotPicker (src/components/bookings/LabSlotPicker.tsx:117:9)
[MAP CLEANUP AUDIT] dirtyClean=true leakedCount=0 | afterDeleteClean=true
[USER RESPONSE] {"success":false,"message":"Internal server error","code":null}
[4-PILLAR LINK] log.requestId=undefined log.sentryEventId=undefined event.tags={}
  FAIL - immutable git SHA release tag validator passes all 5 cases
  FAIL - reappearance in newer release 9f8e7d6 triggers REGRESSED status
  FAIL - release a1b2c3d source map resolves to NoteList.tsx:42:18 (not overwritten!)
  PASS - release 9f8e7d6 source map resolves to LabSlotPicker.tsx:117:9
  FAIL - shipped artifact audit flags 2 leaked .map files and passes clean build
  FAIL - 4-pillar round-trip: user response -&gt; log -&gt; sentryEventId -&gt; request_id + trace_id tags
TASK 4 AUDIT : FAIL (5 checks failed)</div>
<p><strong>Việc phải làm trong <code>lib/error-kit.mjs</code>:</strong></p>
<ol>
  <li><code>validateReleaseTag(release)</code>: từ chối chuỗi rỗng, tên nhánh/nhãn thay đổi được (<code>latest</code>, <code>main</code>, <code>master</code>, <code>prod</code>) và phiên bản dùng chung như <code>1.4.0</code>; chỉ chấp nhận mã git SHA bất biến khớp <code>/^(labflow@)?[0-9a-f]{7,40}$/</code>.</li>
  <li><code>IssueStore.ingest(event)</code>: khi một vấn đề đang ở trạng thái <code>RESOLVED</code> với <code>resolvedInRelease</code> mà xuất hiện sự kiện mới có <code>event.release</code> khác đi, tự động đổi trạng thái thành <code>issue.status = &#39;REGRESSED&#39;</code>!</li>
  <li><code>resolveMinifiedFrame(frame, release, sourcemapRegistry)</code>: tra chính xác trong <code>sourcemapRegistry.byRelease?.[release]?.[&#96;&#36;{frame.file}:&#36;{frame.line}:&#36;{frame.column}&#96;]</code> thay vì dùng bảng chung bị ghi đè.</li>
  <li><code>auditShippedArtifacts(fileList)</code>: bắt mọi đường dẫn kết thúc bằng <code>.map</code> và trả về <code>{ clean: leakedMaps.length === 0, leakedMaps }</code>.</li>
  <li><code>handleExpressError(err, req, { captureFn, logger, metrics })</code>: đọc <code>const ctx = currentContext()</code> và lắp đủ bốn dòng nối — (1) gắn tag <code>request_id: ctx?.requestId ?? &#39;unknown&#39;</code>, (2) gắn tag <code>trace_id: ctx?.traceId ?? &#39;unknown&#39;</code> lên sự kiện lỗi, (3) ghi <code>requestId</code>, <code>traceId</code> và (4) <code>sentryEventId</code> vào dòng log lỗi có cấu trúc, ĐỒNG THỜI trả <code>requestId: ctx?.requestId ?? null</code> trong thân JSON trả về người dùng!</li>
</ol>
<p>Lệnh tải source map và xoá tệp <code>.map</code> trong quy trình dựng bản phát hành của Bài 7.4 (lệnh minh hoạ lúc build — không chạy trên máy soạn):</p>
<pre><code class="language-bash"># Reference build pipeline commands (run during Docker/CI build, NOT on the authoring machine)
GIT_SHA="$(git rev-parse --short HEAD)"
npx @sentry/cli sourcemaps inject ./frontend/.next
npx @sentry/cli sourcemaps upload ./frontend/.next --release "$GIT_SHA"

# CRITICAL: remove .map files before shipping the production image!
find ./frontend/.next -name '*.map' -delete</code></pre>
<p>Chạy lại <code>node 04-release-sourcemap-4pillars.mjs</code> (lưu ý: giá trị ngẫu nhiên 32 ký tự hex ở cột <code>log.sentryEventId</code> trên máy bạn sẽ khác):</p>
<div class="out">=== TASK 4: RELEASES, SOURCE MAPS &amp; FOUR-PILLAR CORRELATION ===
  release="latest" -&gt; valid=false (expected=false)
  release="main" -&gt; valid=false (expected=false)
  release="1.4.0" -&gt; valid=false (expected=false)
  release="a1b2c3d" -&gt; valid=true (expected=true)
  release="labflow@7a4e19c" -&gt; valid=true (expected=true)
[REGRESSION] firstSeen=a1b2c3d -&gt; resolvedIn=d4e5f60 (RESOLVED) -&gt; reappearedIn=9f8e7d6 -&gt; status=REGRESSED
[SOURCEMAP a1b2c3d] NoteList (src/components/notes/NoteList.tsx:42:18)
[SOURCEMAP 9f8e7d6] LabSlotPicker (src/components/bookings/LabSlotPicker.tsx:117:9)
[MAP CLEANUP AUDIT] dirtyClean=false leakedCount=2 | afterDeleteClean=true
[USER RESPONSE] {"success":false,"message":"Internal server error","code":null,"requestId":"V1StGXR8_Z5j"}
[4-PILLAR LINK] log.requestId=V1StGXR8_Z5j log.sentryEventId=6a749d2dd06a7c4792b423e58c1f977f event.tags={"request_id":"V1StGXR8_Z5j","trace_id":"4bf92f3577b34da6a3ce929d0e0e4736"}
  PASS - immutable git SHA release tag validator passes all 5 cases
  PASS - reappearance in newer release 9f8e7d6 triggers REGRESSED status
  PASS - release a1b2c3d source map resolves to NoteList.tsx:42:18 (not overwritten!)
  PASS - release 9f8e7d6 source map resolves to LabSlotPicker.tsx:117:9
  PASS - shipped artifact audit flags 2 leaked .map files and passes clean build
  PASS - 4-pillar round-trip: user response -&gt; log -&gt; sentryEventId -&gt; request_id + trace_id tags
TASK 4 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> in <code>TASK 4 AUDIT : PASS</code> với <code>status=REGRESSED</code>, bản <code>a1b2c3d</code> giải mã đúng về <code>NoteList.tsx:42:18</code>, bắt được <code>leakedCount=2</code> trên bản dựng bẩn, và kiểm tra vòng khép kín 4 trụ cột đạt.</p>

<h4>Nhiệm vụ 5 — DSN trung lập nhà cung cấp, quyết định hạ tầng VPS &amp; bài kiểm CI SKIP trung thực (Bài 7.5)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-5-khong-can-nha-cung-cap">Bài 7.5</a> chốt hai bài học vận hành đắt giá: (1) DSN (Data Source Name — chuỗi điểm cuối + khoá) chỉ là một cái URL — mã ứng dụng không hề phụ thuộc nhà cung cấp khi đổi giữa no-op rỗng, Sentry Cloud và GlitchTip tự dựng, nhưng tự dựng ngay trên VPS 6 GB lại vi phạm quy tắc không đặt hệ thống canh chừng lên chính cái máy nó theo dõi; (2) khi một bí mật CI bị gỡ có chủ ý (như bài kiểm ngủ đông <code>eval:cv-fabrication</code> của <code>cuongthai.com</code>), bài kiểm phải tự <code>SKIP</code> sạch sẽ với mã thoát <code>0</code> kèm biên bản thay vì để CI đỏ.</p>
<p><strong>Phần 5A — Sửa <code>parseDsn(dsn)</code> và <code>decideErrorBackend(profile)</code> trong <code>lib/error-kit.mjs</code>:</strong></p>
<ul>
  <li><code>parseDsn(dsn)</code>: chuỗi rỗng/toàn khoảng trắng → <code>{ enabled: false, mode: &#39;noop&#39;, envelopeUrl: null }</code>. URL hợp lệ → tách <code>publicKey = u.username</code> và <code>projectId</code> từ đoạn đường dẫn đầu tiên (ném lỗi nếu thiếu một trong hai) và trả về <code>envelopeUrl: &#96;&#36;{u.origin}/api/&#36;{projectId}/envelope/&#96;</code>.</li>
  <li><code>decideErrorBackend(profile)</code>: chỉ chọn <code>self_hosted_glitchtip</code> khi có <code>separateMonitoringHardware</code> VÀ (có yêu cầu nơi lưu dữ liệu <code>dataResidencyRequired</code> hoặc <code>monthlyEvents &gt; 50000</code>); nếu bắt buộc lưu dữ liệu nội bộ mà chưa có máy riêng thì trả về <code>provision_separate_host_for_glitchtip</code>; với một VPS nhỏ (<code>&lt;= 8 GB</code> hoặc dùng chung ổ đĩa với DB) không vướng yêu cầu cư trú dữ liệu thì chọn <code>managed_free_tier</code> nếu <code>&lt;= 5000</code> sự kiện/tháng và <code>managed_paid_tier</code> nếu vượt.</li>
</ul>
<p>Chi phí tài nguyên tự dựng GlitchTip tham khảo từ Bài 7.5 (đoạn cấu hình Docker Compose minh hoạ — không gọi lệnh Docker trong bài lab này):</p>
<pre><code class="language-yaml"># Reference docker-compose.yml resource cost for self-hosted GlitchTip (illustrative — do not run Docker here)
glitchtip:
  image: glitchtip/glitchtip
  environment:
    DATABASE_URL: postgres://...          # requires its OWN Postgres database
    SECRET_KEY: &#36;{GLITCHTIP_SECRET}
    GLITCHTIP_MAX_EVENT_LIFE_DAYS: 30
  deploy:
    resources:
      limits: { memory: 512M }

glitchtip-worker:
  image: glitchtip/glitchtip
  command: ./bin/run-celery-with-beat.sh
  deploy:
    resources:
      limits: { memory: 512M }</code></pre>
<p>Chạy kiểm chứng Phần 5A:</p>
<pre><code class="language-bash">node 05-vendor-neutral-and-skip.mjs</code></pre>
<div class="out">=== TASK 5A: VENDOR-NEUTRAL DSN &amp; VPS HOSTING DECISION ===
[DSN EMPTY]     enabled=false mode=noop url=null
[DSN SENTRY]    enabled=true host=o123456.ingest.sentry.io url=https://o123456.ingest.sentry.io/api/7891011/envelope/
[DSN GLITCHTIP] enabled=true host=127.0.0.1:19549 url=http://127.0.0.1:19549/api/1/envelope/
[DSN INVALID]   rejected=true
  [OK] LabFlow / cuongthai.com single 6 GB VPS (shared disk, ~600 5xx/month) -&gt; managed_free_tier (expected managed_free_tier)
  [OK] Fintech team with separate monitoring box &amp; strict VN data residency -&gt; self_hosted_glitchtip (expected self_hosted_glitchtip)
  [OK] High-traffic API (200k events/month) on separate monitoring server -&gt; self_hosted_glitchtip (expected self_hosted_glitchtip)
  [OK] Small VPS that suddenly requires strict data residency -&gt; provision_separate_host_for_glitchtip (expected provision_separate_host_for_glitchtip)
  PASS - empty &amp; whitespace DSN activate no-op transport (enabled=false)
  PASS - Sentry Cloud DSN builds /api/7891011/envelope/
  PASS - GlitchTip DSN builds http://127.0.0.1:19549/api/1/envelope/
  PASS - malformed DSN without publicKey throws error
  PASS - all 4 hosting decision scenarios match Lesson 7.5 rules
TASK 5A AUDIT : PASS</div>
<p><strong>Phần 5B — Sửa bài kiểm CI đỏ trong <code>05-ci-honest-skip.test.mjs</code>:</strong> trước khi sửa tệp <code>05-ci-honest-skip.test.mjs</code>, hãy chạy bộ test khi chưa đặt <code>AI_GATEWAY_KEY</code>. Vì bạn đã làm xong <code>mapPrismaError</code> (Nhiệm vụ 1) và <code>parseDsn</code> (Nhiệm vụ 5A), hai bài kiểm ngoại tuyến đều qua (<code>✔</code>), chỉ duy nhất bài kiểm live ném lỗi HTTP 403 khiến cả CI đỏ (<code>pass 2 / fail 1</code>; nếu chạy ngay từ khung khởi đầu lúc chưa làm Nhiệm vụ 1 và 5A thì cả 3 bài mới cùng <code>✖</code>):</p>
<pre><code class="language-bash">node --test 05-ci-honest-skip.test.mjs</code></pre>
<div class="out">✔ offline: Prisma P2002 maps to 409 without leaking table names (0.414ms)
✔ offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI (0.088375ms)
✖ live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set (0.097625ms)
ℹ tests 3
ℹ suites 0
ℹ pass 2
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.289875

✖ failing tests:

test at 05-ci-honest-skip.test.mjs:49:1
✖ live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set (0.097625ms)
  Error: HTTP 403: Missing AI_GATEWAY_KEY secret</div>
<p>Trong <code>05-ci-honest-skip.test.mjs</code>, thay dòng <code>throw new Error(&#39;HTTP 403...&#39;)</code> khi thiếu <code>!apiKey</code> bằng:</p>
<pre><code class="language-javascript">if (!apiKey) {
  t.skip(&#39;SKIPPED: AI_GATEWAY_KEY missing (dormant by decision — see quyet-dinh-tat-kiem.md)&#39;);
  return;
}</code></pre>
<p>Chạy lại <code>node --test</code> CẢ hai tình huống — không có khoá (xanh trung thực với <code>skipped 1</code>) và có khoá (<code>pass 3 / skipped 0</code>; thời lượng mili-giây trên máy bạn sẽ khác):</p>
<pre><code class="language-bash">node --test 05-ci-honest-skip.test.mjs
AI_GATEWAY_KEY=demo-local-key node --test 05-ci-honest-skip.test.mjs</code></pre>
<div class="out">✔ offline: Prisma P2002 maps to 409 without leaking table names (0.412125ms)
✔ offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI (0.08825ms)
﹣ live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set (0.073ms) # SKIPPED: AI_GATEWAY_KEY missing (dormant by decision — see quyet-dinh-tat-kiem.md)
ℹ tests 3
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 1
ℹ todo 0
ℹ duration_ms 65.298875</div>
<div class="out">✔ offline: Prisma P2002 maps to 409 without leaking table names (0.566333ms)
✔ offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI (0.108542ms)
✔ live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set (0.221792ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.310542</div>
<p><strong>Đạt khi:</strong> in <code>TASK 5A AUDIT : PASS</code>, lệnh <code>node --test</code> thoát <code>0</code> với <code>pass 2 / skipped 1 / fail 0</code> khi vắng <code>AI_GATEWAY_KEY</code>, và thoát <code>0</code> với <code>pass 3 / skipped 0 / fail 0</code> khi cấp <code>AI_GATEWAY_KEY</code>.</p>

<h4>Nhiệm vụ 6 — Kiểm toán phiếu quyết định vận hành &amp; Demo phong bì Mini-GlitchTip chạy thật (Tổng hợp)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật đòi hỏi cả <em>mã chạy đúng</em> lẫn <em>quyết định vận hành viết rõ bằng văn bản</em>. Ở Phần 6A bạn hoàn thiện phiếu 8 mục tổng hợp Chương 7 (gồm biên bản tắt có chủ ý 4 trường: <code>WHY / COST / FALLBACK / RE-ENABLE</code>). Ở Phần 6B bạn tự tay chứng minh tính trung lập nhà cung cấp qua HTTP thật: <code>serve-error-demo.mjs</code> bật máy chủ LabFlow API trên <code>127.0.0.1:19548</code> và máy chủ nhận phong bì tương thích GlitchTip trên <code>127.0.0.1:19549</code>, chạy Pha A với <code>SENTRY_DSN=""</code> (no-op), rồi đổi <code>SENTRY_DSN</code> sang <code>http://pub_labflow@127.0.0.1:19549/1</code> mà <strong>không sửa một dòng mã ứng dụng nào</strong>.</p>
<p><strong>Phần 6A:</strong> Điền đủ 8 mục trong <code>quyet-dinh-tat-kiem.md</code> (xoá sạch mọi <code>TODO</code>) rồi chạy bộ kiểm phiếu tự động:</p>
<pre><code class="language-bash">node 06-audit-and-decision.mjs</code></pre>
<div class="out">=== TASK 6A: OPERATIONAL DECISION &amp; CHAPTER 7 WORKSHEET AUDIT ===
  PASS - #1 Four lenses &amp; grouping value (7.1)
  PASS - #2 5xx-only + Prisma mapping + silent catch (7.1)
  PASS - #3 Over-splitting vs over-grouping + setFingerprint (7.2)
  PASS - #4 Four PII leak doors + opaque user.id exception (7.3)
  PASS - #5 Immutable git SHA release + delete .map files (7.4)
  PASS - #6 Four-pillar round-trip from user screenshot (7.4)
  PASS - #7 GlitchTip self-host vs managed free tier on 6 GB VPS (7.5)
  PASS - #8 4-field Intentional Disable Decision Record (WHY/COST/FALLBACK/RE-ENABLE)
[WORKSHEET SCORE] 8/8
TASK 6A AUDIT : PASS</div>
<p><strong>Phần 6B:</strong> Chạy demo hai máy chủ HTTP thật (tự mở cổng <code>127.0.0.1:19548</code> và <code>127.0.0.1:19549</code> trong chưa đầy 2 giây rồi tự đóng sạch):</p>
<pre><code class="language-bash">node serve-error-demo.mjs</code></pre>
<div class="out">=== TASK 6B: LIVE VENDOR-NEUTRAL ENVELOPE DEMO (LABFLOW :19548 -&gt; MINI-GLITCHTIP :19549) ===
[PHASE A: NO-OP DSN=""] httpStatus=500 requestId=req_noop_0001 envelopesReceived=0
[PHASE B: 4XX FILTER]   404=404 P2002=409 ("Gia tri da ton tai") envelopesReceived=0
[PHASE B: ENVELOPES]    received=3 totalBytes=2838 groupedIssues=1
[PHASE B: ISSUE #1]     title="TypeError: Cannot read properties of undefined (reading 'id')" count=3 affectedUsers=2 release=7a4e19c tags={"request_id":"V1StGXR8_003","trace_id":"4bf92f3577b34da6a3ce929d0e0e4703"}
[PHASE B: 4-PILLAR LOG] response.requestId=V1StGXR8_003 log.requestId=V1StGXR8_003 log.traceId=4bf92f3577b34da6a3ce929d0e0e4703 log.sentryEventId=evt_0003 piiClean=true
  PASS - Phase A no-op sent 0 envelopes &amp; returned requestId
  PASS - Phase B mapped Prisma P2002 -&gt; 409 without sending envelope
  PASS - Phase B sent exactly 3 envelopes grouped into 1 issue
  PASS - Phase B tracked 2 affected users with release 7a4e19c
  PASS - Phase B preserved request_id &amp; trace_id on both issue tags and error log
  PASS - Phase B zero PII leaked inside wire envelope payload
TASK 6B AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>TASK 6A AUDIT : PASS</code> đạt <code>8/8</code> và <code>TASK 6B AUDIT : PASS</code> xác nhận Pha A gửi <code>0</code> phong bì, còn Pha B lọc sạch <code>404</code>/<code>P2002</code>, gom 3 lỗi 500 thành <code>1</code> vấn đề với <code>affectedUsers=2</code>, giữ nguyên <code>request_id</code>/<code>trace_id</code>/<code>sentryEventId</code> và không rò chút PII nào trên đường truyền.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ol>
  <li><strong>Gửi cả lỗi 4xx hoặc lỗi Prisma chưa ánh xạ lên Sentry:</strong> <em>Triệu chứng</em> — bảng điều khiển ngập hàng nghìn "lỗi" mỗi ngày, cháy hạn mức giữa tháng và cả đội không ai buồn mở Sentry nữa. <em>Nguyên nhân</em> — gọi <code>captureException</code> vô điều kiện trong middleware lỗi trước khi ánh xạ <code>P2002</code>/<code>P2025</code> về 409/404. <em>Cách sửa</em> — luôn ánh xạ lỗi ORM/nghiệp vụ đã biết sang 4xx an toàn trước, rồi mới chốt <code>if (statusCode &gt;= 500)</code>.</li>
  <li><strong>Nội suy biến ID vào thông điệp lỗi hoặc ném mất <code>Error.cause</code>:</strong> <em>Triệu chứng</em> — hoặc hàng nghìn vấn đề 1 sự kiện không bao giờ nổ cảnh báo, hoặc một vấn đề <code>Request failed</code> khổng lồ nuốt cả chục sự cố khác nhau. <em>Nguyên nhân</em> — ghép <code>noteId</code>/<code>userId</code> thẳng vào <code>new Error(...)</code> hoặc bọc <code>catch (e) { throw new Error(&#39;Request failed&#39;); }</code> quên truyền <code>{ cause: e }</code>. <em>Cách sửa</em> — giữ thông điệp cố định, đẩy biến vào ngữ cảnh có cấu trúc, và luôn truyền <code>{ cause: e }</code> khi bọc lỗi.</li>
  <li><strong>Chủ quan nghĩ đặt <code>sendDefaultPii: false</code> là đã sạch PII:</strong> <em>Triệu chứng</em> — token JWT từ tuyến SSE <code>?token=</code> hay dòng <code>console.log(req.body)</code> để quên vẫn xuất hiện sờ sờ trong sự kiện Sentry. <em>Nguyên nhân</em> — móc <code>beforeSend</code> chỉ rửa <code>event.request</code> mà bỏ quên mảng riêng <code>event.breadcrumbs</code> cùng phần đường dẫn URL. <em>Cách sửa</em> — tắt/xoá breadcrumb <code>console</code>, rửa URL trong <code>beforeBreadcrumb</code>, và gây một lỗi thật trên staging để đọc tận mắt JSON sự kiện đã lưu.</li>
  <li><strong>Dùng lại phiên bản <code>package.json</code> làm <code>SENTRY_RELEASE</code> hoặc quên xoá <code>.map</code> khi đóng gói:</strong> <em>Triệu chứng</em> — lỗi tái phát không bao giờ báo, stack trace cũ giải mã ra dòng mã vô lý, hoặc ai cũng tải được tệp <code>.js.map</code> đọc hết mã nguồn frontend. <em>Nguyên nhân</em> — nhiều bản build dùng chung <code>1.4.0</code> ghi đè source map lên nhau, hoặc quy trình build quên chạy <code>find ... -name &#39;*.map&#39; -delete</code>. <em>Cách sửa</em> — gắn <code>git rev-parse --short HEAD</code> làm <code>SENTRY_RELEASE</code> và xoá sạch mọi tệp <code>.map</code> ngay sau bước upload.</li>
</ol>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Khối <code>catch (err) { logger.error(...); }</code> im lặng và bảng Sentry "đã cấu hình nhưng không ai đọc".</strong> Nuốt lỗi trong khối <code>catch</code> làm chỉ số hiện 0% lỗi 5xx và Sentry trắng tinh — biến lỗi thật thành vĩnh viễn khi dòng log đơn lẻ hết hạn sau 14 ngày. Nguy hiểm không kém là một dự án Sentry có 40.000 vấn đề chưa giải quyết mà chẳng ai phân loại: nó tạo ra <em>niềm tin giả</em> rằng đang có hệ thống canh chừng, khiến lập trình viên lười thêm log/chỉ số bù lại. Nếu thật sự phục hồi được trong <code>catch</code>, hãy tăng bộ đếm <code>recoverable_errors_total</code> kèm chú thích lý do; còn nếu cả tháng không ai mở trình theo dõi lỗi, hãy viết biên bản tuyên bố nó đang ngủ thay vì giữ làm đồ trang trí.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tái cấu trúc mã tạo ra cảnh báo "vấn đề MỚI" giả ngay sau lần deploy.</strong> Vì dấu vân tay mặc định băm theo các khung stack trong-ứng-dụng ở trên cùng (tên hàm, tên file, vị trí dòng), việc đổi tên hàm hay tách file có thể đổi dấu vân tay — khiến một lỗi cũ đã bỏ qua từ hai năm trước nhảy lên đầu danh sách với nhãn "Thấy lần đầu 3 phút trước" đúng lúc vừa deploy xong. Trước khi cuống cuồng rollback một vấn đề "mới" sau deploy, hãy tìm trong danh sách đã-giải-quyết và đã-bỏ-qua xem có trùng thông điệp và file không, và ghim <code>setFingerprint</code> tường minh cho những lớp lỗi muốn theo dõi xuyên các lần refactor.</p>
</div>

<h3>💡 Gợi ý</h3>
<p>Hãy tự tay làm từng nhiệm vụ trước. Chỉ mở từng tầng gợi ý một khi thật sự kẹt:</p>
<details>
  <summary>Gợi ý 1 — Hướng nghĩ &amp; câu hỏi dẫn dắt (Nhiệm vụ 1–5)</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Nếu một lỗi vi phạm bất biến xảy ra khi phản hồi vẫn mang mã HTTP 200 thì nhánh <code>&gt;= 500</code> có bắt được nó không, hay cần xét ưu tiên riêng? Ngược lại, một lỗi 503 đã thử lại thành công hoặc đã có đường lùi LLM thì có nên báo về trình theo dõi lỗi không, hay chỉ nên ghi nhận vào chỉ số? Trong khối <code>catch</code>, dấu hiệu nào phân biệt cảnh báo thật sự phục hồi được với lỗi không được phép nuốt?</li>
    <li><strong>Nhiệm vụ 2:</strong> Khi tuyến API bọc lỗi bên trong bằng <code>{ cause: e }</code>, lỗi gốc thực sự nằm ở lớp vỏ ngoài hay ở mắt xích trong cùng của chuỗi <code>cause</code>? Giữa tệp mã ứng dụng của mình và các khung thư viện/runtime bên ngoài, khung nào nên tham gia tạo dấu vân tay? Vì sao nội suy <code>noteId</code> vào thông điệp lại phá vỡ gom nhóm dù stack trace giống hệt nhau?</li>
    <li><strong>Nhiệm vụ 3:</strong> Sau khi đã đặt <code>sendDefaultPii: false</code> và cắt header xác thực, email, số điện thoại hay JWT còn có thể ẩn ở những góc nào khác trong JSON sự kiện (hãy nghĩ tới các trường lồng nhau và chuỗi dấu vết ghi lại <em>trước</em> thời điểm lỗi)? Vì sao mã <code>user.id</code> mờ đục lại là ngoại lệ duy nhất được phép giữ?</li>
    <li><strong>Nhiệm vụ 4:</strong> Điều gì phân biệt một lỗi đã đóng nay tái phát ở bản deploy <em>mới hơn</em> với vài sự kiện đến muộn từ <em>chính</em> bản cũ? Cơ chế ngữ cảnh theo từng request nào giúp bộ xử lỗi đọc đúng cùng một <code>requestId</code> và <code>traceId</code> mà không phải truyền tay qua từng tham số hàm?</li>
    <li><strong>Nhiệm vụ 5:</strong> Bộ phân tích URL chuẩn tách <code>http://&lt;publicKey&gt;@&lt;host&gt;/&lt;projectId&gt;</code> ra thành những thành phần nào? Và trong bộ chạy test có sẵn của Node, làm sao một bài test tự báo bỏ qua có chủ đích (mã thoát <code>0</code>) thay vì ném lỗi khi thiếu bí mật tuỳ chọn?</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 2 — Mẫu cài đặt &amp; đoạn mã gợi mở (Nhiệm vụ 1–5)</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Trong <code>shouldReportToErrorTracker</code>, kiểm tra <code>invariantViolation</code> / <code>unhandled</code> ĐẦU TIÊN để vi phạm bất biến ở trạng thái 200 vẫn được báo; sau đó kiểm tra ngắt kết nối, <code>AbortError</code>, <code>retriedAndSucceeded</code> và <code>handledByFallback</code> TRƯỚC nhánh <code>mappedStatus &gt;= 500</code> (vì lỗi 503 đã có fallback vẫn mang mã 503).</li>
    <li><strong>Nhiệm vụ 2:</strong> Trong <code>computeFingerprint</code>, bóc chuỗi <code>cause</code> tới lỗi gốc trong cùng rồi ưu tiên đọc <code>root?.frames</code> trước (chỉ lùi về <code>event.frames</code> khi lỗi gốc không có). Khi lọc khung thư viện, loại mọi khung có <code>file.includes(&#39;node_modules&#39;) || file.startsWith(&#39;node:&#39;)</code>.</li>
    <li><strong>Nhiệm vụ 3:</strong> Viết một hàm đệ quy nhỏ <code>scrubDeep(val)</code> kiểm tra CẢ tên khoá đối tượng (không phân biệt hoa thường khớp <code>password|token|secret|cookie|email|phone</code>) LẪN giá trị chuỗi (qua <code>scrubString</code>), rồi áp dụng cho <code>event.extra</code>, <code>event.contexts</code> và trường <code>data</code> của từng breadcrumb.</li>
    <li><strong>Nhiệm vụ 4:</strong> Trong <code>IssueStore.ingest</code>, kiểm <code>if (issue.status === &#39;RESOLVED&#39; &amp;&amp; event.release &amp;&amp; issue.resolvedInRelease &amp;&amp; event.release !== issue.resolvedInRelease)</code> rồi đặt <code>issue.status = &#39;REGRESSED&#39;</code>. Trong <code>handleExpressError</code>, gọi <code>const ctx = currentContext();</code> ở đầu hàm để đúng một mã <code>ctx?.requestId</code> đi vào cả <code>tags.request_id</code>, dòng log lỗi và thân phản hồi JSON.</li>
    <li><strong>Nhiệm vụ 5A &amp; 5B:</strong> <code>new URL(&#39;http://pub_labflow@127.0.0.1:19549/1&#39;)</code> trả sẵn <code>u.username === &#39;pub_labflow&#39;</code>, <code>u.origin === &#39;http://127.0.0.1:19549&#39;</code> và <code>u.pathname === &#39;/1&#39;</code> (cắt dấu gạch chéo đầu để lấy <code>projectId</code>). Trong <code>05-ci-honest-skip.test.mjs</code>, gọi <code>t.skip(&#39;lý do...&#39;)</code> trên đối tượng ngữ cảnh <code>t</code> rồi <code>return;</code>.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 3 — Danh sách rà soát sát lời giải trước khi chạy Nhiệm vụ 6</summary>
  <ul>
    <li>Kiểm lại <code>configs/sentry-policy.json</code>: <code>sendDefaultPii</code> phải là <code>false</code>, <code>tracesSampleRate</code> phải là <code>0.1</code>, <code>stripHeaders</code> phải là <code>["authorization", "cookie"]</code>, còn <code>stripRequestBody</code>, <code>scrubBreadcrumbs</code>, <code>dropConsoleBreadcrumbs</code> đều là <code>true</code>.</li>
    <li>Kiểm lại <code>EventRateLimiter.allow(nowMs)</code>: đẩy bỏ dấu thời gian cũ bằng vòng lặp <code>while (this.timestamps.length &gt; 0 &amp;&amp; this.timestamps[0] &lt;= nowMs - this.windowMs)</code>.</li>
    <li>Kiểm lại <code>quyet-dinh-tat-kiem.md</code>: cả 8 mục phải xoá sạch chữ <code>TODO</code>, dài trên 60 ký tự, và Mục 8 phải chứa đủ bốn nhãn in hoa <code>WHY</code>, <code>COST</code>, <code>FALLBACK</code> và <code>RE-ENABLE</code>.</li>
  </ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Phân loại 4 lăng kính, ánh xạ Prisma <code>Pxxxx</code> &amp; vá bẫy nuốt lỗi</td><td>1.5</td><td><code>node 01-triage-and-prisma-map.mjs</code> in <code>TASK 1 AUDIT : PASS</code> (<code>reported=2</code>, <code>leakedInternals=0</code>, <code>recoverableMetric=1</code>, <code>reportedInvariants=1</code>).</td></tr>
    <tr><td>Nhiệm vụ 2 — Gom nhóm (chẻ quá nhỏ + <code>Error.cause</code> + khung ứng dụng + vân tay tường minh) &amp; bảo vệ hạn mức</td><td>2</td><td><code>node 02-grouping-and-quota.mjs</code> in <code>TASK 2 AUDIT : PASS</code> (đủ 9 kiểm tra xanh: <code>issues=1</code>, <code>distinctIssues=3</code>, <code>90000</code>/phút, giới hạn <code>10/40</code>).</td></tr>
    <tr><td>Nhiệm vụ 3 — Tẩy 4 đường rò PII, rửa breadcrumbs &amp; ngoại lệ <code>user.id</code> mờ đục</td><td>2</td><td><code>node 03-pii-scrubbing-audit.mjs</code> in <code>TASK 3 AUDIT : PASS</code> với <code>leaksFound=0</code>, xoá breadcrumb console, và <code>affectedUsers=2</code>.</td></tr>
    <tr><td>Nhiệm vụ 4 — Bản phát hành git SHA bất biến, phát hiện tái phát, giải mã source map, kiểm xoá <code>.map</code> &amp; nối 4 trụ cột</td><td>1.5</td><td><code>node 04-release-sourcemap-4pillars.mjs</code> in <code>TASK 4 AUDIT : PASS</code> (<code>REGRESSED</code>, <code>NoteList.tsx:42:18</code>, vòng khép kín 4 trụ cột đạt).</td></tr>
    <tr><td>Nhiệm vụ 5 — Phân tích DSN trung lập nhà cung cấp, quy tắc VPS 6 GB &amp; bài kiểm CI <code>SKIP</code> trung thực</td><td>1.5</td><td><code>node 05-vendor-neutral-and-skip.mjs</code> đạt; <code>node --test 05-ci-honest-skip.test.mjs</code> thoát <code>0</code> với <code>skipped 1</code> khi thiếu khoá và <code>pass 3</code> khi có khoá.</td></tr>
    <tr><td>Nhiệm vụ 6 — Phiếu quyết định vận hành 8 mục &amp; demo phong bì Mini-GlitchTip chạy thật</td><td>1.5</td><td><code>node 06-audit-and-decision.mjs</code> đạt <code>8/8</code> và <code>node serve-error-demo.mjs</code> in <code>TASK 6B AUDIT : PASS</code> với <code>piiClean=true</code>.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 8 lệnh kiểm chứng thoát <code>0</code> và không sửa bất kỳ runner hay tập dữ liệu nào.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <p>Dưới đây là trọn bộ 4 tệp lời giải hoàn chỉnh kèm lý do đằng sau từng quyết định thiết kế. Mọi khối output ở Nhiệm vụ 1–6 đều được chụp trực tiếp từ lần chạy thật của chính 4 tệp này.</p>
  <p><strong>1. Chính sách bảo vệ PII (<code>configs/sentry-policy.json</code>):</strong> chốt <code>sendDefaultPii: false</code> làm lớp phòng thủ thứ nhất, cắt tường minh header <code>authorization</code>/<code>cookie</code> và phần thân request làm lớp phòng thủ thứ hai (tránh một lần nâng cấp SDK sau này đổi mặc định làm rò ngầm), hạ mẫu trace xuống <code>0.1</code> (10%), và bật rửa breadcrumb + xoá breadcrumb console.</p>
  <pre><code class="language-json">{
  "serviceName": "labflow-backend",
  "environment": "production",
  "sendDefaultPii": false,
  "tracesSampleRate": 0.1,
  "stripHeaders": ["authorization", "cookie"],
  "stripRequestBody": true,
  "scrubBreadcrumbs": true,
  "dropConsoleBreadcrumbs": true,
  "maxValueLength": 200,
  "normalizeDepth": 3,
  "rateLimit": {
    "maxEvents": 10,
    "windowMs": 60000
  }
}</code></pre>
  <p><strong>2. Bộ lõi theo dõi lỗi hoàn chỉnh (<code>lib/error-kit.mjs</code>):</strong> ánh xạ Prisma trước chốt 5xx, bóc chuỗi <code>Error.cause</code> chuẩn ES2022 và loại bỏ khung <code>node_modules</code> khi tính dấu vân tay, giữ hạn mức bằng bộ giới hạn cửa sổ trượt cùng chuẩn hoá payload, tẩy đệ quy cả bốn đường rò PII, theo dõi tái phát và source map riêng theo từng release, nối đủ bốn trụ cột qua <code>AsyncLocalStorage</code>, và giữ kênh gửi hoàn toàn trung lập nhà cung cấp.</p>
  <pre><code class="language-javascript">import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomBytes } from 'node:crypto';

export const requestContext = new AsyncLocalStorage();

export function currentContext() {
  return requestContext.getStore() ?? null;
}

// ============================================================================
// TASK 1 — Error Triage, Prisma Pxxxx Mapping &amp; Silent Catch Prevention (7.1)
// ============================================================================

export function mapPrismaError(err) {
  if (err.statusCode) {
    return { statusCode: err.statusCode, message: err.message };
  }
  if (typeof err.code === 'string' &amp;&amp; /^P&#92;d{4}$/.test(err.code)) {
    if (err.code === 'P2002') return { statusCode: 409, message: 'Gia tri da ton tai' };
    if (err.code === 'P2025') return { statusCode: 404, message: 'Khong tim thay du lieu' };
    return { statusCode: 400, message: 'Yeu cau khong hop le' };
  }
  return { statusCode: 500, message: 'Loi he thong' };
}

export function shouldReportToErrorTracker(err, mappedStatus) {
  if (err.invariantViolation === true || err.unhandled === true) {
    return { report: true, recordMetric: null, reason: 'invariant_or_unhandled' };
  }
  if (err.code === 'ECONNRESET' || err.code === 'ERR_STREAM_PREMATURE_CLOSE') {
    return { report: false, recordMetric: null, reason: 'client_disconnect' };
  }
  if (err.name === 'AbortError') {
    return { report: false, recordMetric: null, reason: 'aborted' };
  }
  if (err.retriedAndSucceeded === true) {
    return {
      report: false,
      recordMetric: 'upstream_retry_recovered_total',
      reason: 'retry_succeeded',
    };
  }
  if (err.handledByFallback === true) {
    return {
      report: false,
      recordMetric: 'llm_fallback_total',
      reason: 'handled_by_fallback',
    };
  }
  if (mappedStatus &gt;= 400 &amp;&amp; mappedStatus &lt; 500) {
    return { report: false, recordMetric: null, reason: 'client_4xx' };
  }
  if (mappedStatus &gt;= 500) {
    return { report: true, recordMetric: null, reason: 'server_5xx' };
  }
  return { report: false, recordMetric: null, reason: 'non_error_status' };
}

export function processThumbnailSafely(taskFn, { metrics, logger, onReport }) {
  try {
    return { ok: true, value: taskFn() };
  } catch (err) {
    if (err.invariantViolation === true || !err.recoverable) {
      logger.push({ level: 'error', msg: 'thumbnail_invariant_violation', error: err.message });
      onReport(err);
      return { ok: false, recovered: false };
    }
    const kind = err.kind || 'thumbnail_failed';
    metrics.recoverableErrors[kind] = (metrics.recoverableErrors[kind] || 0) + 1;
    // Continuing is safe: note saves without thumbnail and UI falls back to default cover.
    logger.push({ level: 'warn', msg: 'thumbnail_recoverable_error', kind, error: err.message });
    return { ok: false, recovered: true };
  }
}

// ============================================================================
// TASK 2 — Grouping, Fingerprints, Error.cause &amp; Quota Protection (7.2)
// ============================================================================

export function buildNoteLookupError(noteId, userId) {
  const err = new Error('Note lookup failed');
  err.statusCode = 500;
  err.context = { noteId, userId };
  return err;
}

export async function wrapRouteError(fn) {
  try {
    return await fn();
  } catch (e) {
    throw new Error('Request failed', { cause: e });
  }
}

export function unwrapRootCause(err) {
  let cur = err;
  const seen = new Set();
  while (cur &amp;&amp; typeof cur === 'object' &amp;&amp; cur.cause &amp;&amp; typeof cur.cause === 'object' &amp;&amp; !seen.has(cur.cause)) {
    seen.add(cur);
    cur = cur.cause;
  }
  return cur;
}

function isInAppFrame(frame) {
  const file = String(frame?.file || '');
  if (!file) return false;
  return !file.includes('node_modules') &amp;&amp; !file.startsWith('node:');
}

export function computeFingerprint(event) {
  const root = unwrapRootCause(event.errorObj ?? event);
  const rawFrames = Array.isArray(root?.frames) &amp;&amp; root.frames.length &gt; 0
    ? root.frames
    : Array.isArray(event.frames)
      ? event.frames
      : [];
  const inApp = rawFrames.filter(isInAppFrame);
  const rootName = root?.name || event.name || 'Error';
  const rootMsg = root?.message ?? event.message ?? '';

  const defaultParts =
    inApp.length &gt; 0
      ? [rootName, ...inApp.slice(0, 2).map((f) =&gt; &#96;&#36;{f.fn}@&#36;{f.file}:&#36;{f.line}&#96;)]
      : [rootName, rootMsg];

  let parts = defaultParts;
  if (Array.isArray(event.fingerprint) &amp;&amp; event.fingerprint.length &gt; 0) {
    parts = [];
    for (const item of event.fingerprint) {
      if (item === '{{ default }}') {
        parts.push(...defaultParts);
      } else {
        parts.push(String(item));
      }
    }
  }

  const hash = createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 16);
  return { hash, parts };
}

export function computeRetryStormQuota(rps, retriesPerRequest, durationSeconds) {
  return rps * retriesPerRequest * durationSeconds;
}

export function normalizePayload(value, { maxValueLength = 200, normalizeDepth = 3 } = {}, depth = 0) {
  if (typeof value === 'string') {
    if (value.length &gt; maxValueLength) {
      return &#96;&#36;{value.slice(0, maxValueLength)}...[truncated]&#96;;
    }
    return value;
  }
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (depth &gt;= normalizeDepth) {
    return Array.isArray(value) ? '[Array]' : '[Object]';
  }
  if (Array.isArray(value)) {
    return value.map((item) =&gt; normalizePayload(item, { maxValueLength, normalizeDepth }, depth + 1));
  }
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = normalizePayload(v, { maxValueLength, normalizeDepth }, depth + 1);
  }
  return out;
}

export class EventRateLimiter {
  constructor({ maxEvents = 10, windowMs = 60_000 } = {}) {
    this.maxEvents = maxEvents;
    this.windowMs = windowMs;
    this.timestamps = [];
    this.accepted = 0;
    this.dropped = 0;
  }

  allow(nowMs = Date.now()) {
    const cutoff = nowMs - this.windowMs;
    while (this.timestamps.length &gt; 0 &amp;&amp; this.timestamps[0] &lt;= cutoff) {
      this.timestamps.shift();
    }
    if (this.timestamps.length &gt;= this.maxEvents) {
      this.dropped += 1;
      return false;
    }
    this.timestamps.push(nowMs);
    this.accepted += 1;
    return true;
  }
}

// ============================================================================
// TASK 3 — PII Scrubbing (All 4 Doors + Breadcrumbs) &amp; Safe User ID (7.3)
// ============================================================================

const EMAIL_RE = /[&#92;w.+-]+@[&#92;w-]+&#92;.[&#92;w.]+/g;
const JWT_RE = /eyJ[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+&#92;.[A-Za-z0-9_-]+/g;
const PHONE_RE = /&#92;b0&#92;d{9}&#92;b/g;
const SENSITIVE_QUERY_RE = /([?&amp;](?:token|access_token|api_key|secret|password)=)[^&amp;]+/gi;
const SENSITIVE_KEYS = new Set([
  'password',
  'passwd',
  'token',
  'access_token',
  'authorization',
  'cookie',
  'cookies',
  'secret',
  'email',
  'phone',
  'ip',
  'ip_address',
]);

export function scrubString(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(JWT_RE, '[jwt]')
    .replace(SENSITIVE_QUERY_RE, '$1[redacted]')
    .replace(EMAIL_RE, '[email]')
    .replace(PHONE_RE, '[phone]');
}

function scrubDeep(val) {
  if (typeof val === 'string') return scrubString(val);
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map((item) =&gt; scrubDeep(item));
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    const lower = k.toLowerCase();
    if (SENSITIVE_KEYS.has(lower) || /password|token|secret|cookie|email|phone/i.test(lower)) {
      out[k] = '[redacted]';
    } else {
      out[k] = scrubDeep(v);
    }
  }
  return out;
}

export function setUserSafe(userId) {
  if (userId === null || userId === undefined || String(userId).trim() === '') {
    return null;
  }
  return { id: String(userId) };
}

export function scrubEvent(rawEvent, policy = {}) {
  const event = structuredClone(rawEvent);

  // Door 1: exception message defense-in-depth
  if (typeof event.message === 'string') {
    event.message = scrubString(event.message);
  }

  // Door 0 &amp; Door 2: request headers, cookies, body, IP, and URL path/query
  if (event.request) {
    if (policy.sendDefaultPii === false) {
      delete event.request.cookies;
      delete event.request.ip;
    }
    if (policy.stripRequestBody !== false) {
      delete event.request.data;
    }
    if (event.request.headers) {
      const toStrip = new Set(
        (policy.stripHeaders || ['authorization', 'cookie']).map((h) =&gt; h.toLowerCase())
      );
      for (const hKey of Object.keys(event.request.headers)) {
        if (toStrip.has(hKey.toLowerCase())) {
          delete event.request.headers[hKey];
        } else {
          event.request.headers[hKey] = scrubString(event.request.headers[hKey]);
        }
      }
    }
    if (typeof event.request.url === 'string') {
      event.request.url = scrubString(event.request.url);
    }
  }

  // Door 3: custom extra / contexts
  if (event.extra) {
    event.extra = scrubDeep(event.extra);
  }
  if (event.contexts) {
    event.contexts = scrubDeep(event.contexts);
  }

  // Door 4: breadcrumbs (drop console, scrub remaining)
  if (Array.isArray(event.breadcrumbs) &amp;&amp; policy.scrubBreadcrumbs !== false) {
    event.breadcrumbs = event.breadcrumbs
      .filter((b) =&gt; !(policy.dropConsoleBreadcrumbs &amp;&amp; b?.category === 'console'))
      .map((b) =&gt; ({
        ...b,
        message: scrubString(b.message),
        data: b.data ? scrubDeep(b.data) : undefined,
      }));
  }

  // Intentional user ID exception: opaque ID only
  if (event.user) {
    event.user = setUserSafe(event.user.id);
  }

  return event;
}

// ============================================================================
// TASK 4 — Releases, Regression Detection, Source Maps &amp; 4-Pillar Link (7.4)
// ============================================================================

export function validateReleaseTag(release) {
  if (typeof release !== 'string' || !release.trim()) {
    return { valid: false, reason: 'empty_release' };
  }
  const normalized = release.trim();
  if (/^(latest|main|master|prod|production)$/i.test(normalized)) {
    return { valid: false, reason: 'mutable_branch_or_latest' };
  }
  if (/^(labflow@)?[0-9a-f]{7,40}$/.test(normalized)) {
    return { valid: true, reason: 'immutable_git_sha' };
  }
  return { valid: false, reason: 'not_git_sha' };
}

export function resolveMinifiedFrame(frame, release, sourcemapRegistry) {
  const key = &#96;&#36;{frame.file}:&#36;{frame.line}:&#36;{frame.column}&#96;;
  const hit = sourcemapRegistry?.byRelease?.[release]?.[key];
  if (hit) {
    return { ...hit, resolved: true, release };
  }
  return { ...frame, resolved: false, release };
}

export function auditShippedArtifacts(fileList) {
  const leakedMaps = (fileList || []).filter((f) =&gt; String(f).endsWith('.map'));
  return { clean: leakedMaps.length === 0, leakedMaps };
}

export class IssueStore {
  constructor() {
    this.issues = new Map();
    this.eventsById = new Map();
  }

  resolve(fingerprintHash, resolvedInRelease) {
    const issue = this.issues.get(fingerprintHash);
    if (!issue) return false;
    issue.status = 'RESOLVED';
    issue.resolvedInRelease = resolvedInRelease;
    return true;
  }

  ingest(event) {
    const eventId = event.eventId || randomBytes(16).toString('hex');
    const fp = computeFingerprint(event);
    const enriched = { ...event, eventId, fingerprintHash: fp.hash, fingerprintParts: fp.parts };
    this.eventsById.set(eventId, enriched);

    let issue = this.issues.get(fp.hash);
    if (!issue) {
      issue = {
        fingerprintHash: fp.hash,
        title: &#96;&#36;{event.name || 'Error'}: &#36;{event.message || ''}&#96;,
        count: 0,
        firstSeenRelease: event.release || 'unknown',
        lastSeenRelease: event.release || 'unknown',
        status: 'OPEN',
        resolvedInRelease: null,
        affectedUsers: new Set(),
        eventIds: [],
        lastTags: {},
        sampleEvent: enriched,
      };
      this.issues.set(fp.hash, issue);
    }

    if (
      issue.status === 'RESOLVED' &amp;&amp;
      event.release &amp;&amp;
      issue.resolvedInRelease &amp;&amp;
      event.release !== issue.resolvedInRelease
    ) {
      issue.status = 'REGRESSED';
    }

    issue.count += 1;
    issue.lastSeenRelease = event.release || issue.lastSeenRelease;
    if (event.user?.id) issue.affectedUsers.add(String(event.user.id));
    issue.eventIds.push(eventId);
    issue.lastTags = { ...(event.tags || {}) };
    issue.sampleEvent = enriched;
    return { eventId, fingerprintHash: fp.hash, issue };
  }

  summary() {
    return [...this.issues.values()].map((i) =&gt; ({
      fingerprintHash: i.fingerprintHash,
      title: i.title,
      count: i.count,
      affectedUsers: i.affectedUsers.size,
      status: i.status,
      firstSeenRelease: i.firstSeenRelease,
      lastSeenRelease: i.lastSeenRelease,
      lastTags: i.lastTags,
    }));
  }
}

export function handleExpressError(err, req, { captureFn, logger, metrics }) {
  const ctx = currentContext();
  const mapped = mapPrismaError(err);
  const decision = shouldReportToErrorTracker(err, mapped.statusCode);
  let sentryEventId = null;

  if (decision.report) {
    sentryEventId = captureFn(err, {
      tags: {
        request_id: ctx?.requestId ?? 'unknown', // Line 1
        trace_id: ctx?.traceId ?? 'unknown',     // Line 2
      },
      request: {
        url: req.originalUrl,
        method: req.method,
        headers: req.headers || {},
        cookies: req.cookies || {},
        data: req.body,
        ip: req.ip,
      },
      user: setUserSafe(req.userId),
      breadcrumbs: req.breadcrumbs || [],
      extra: { statusCode: mapped.statusCode, code: err.code },
    });
  } else if (decision.recordMetric &amp;&amp; metrics) {
    metrics[decision.recordMetric] = (metrics[decision.recordMetric] || 0) + 1;
  }

  logger.push({
    level: mapped.statusCode &gt;= 500 ? 'error' : 'warn',
    msg: 'Express error handler',
    error: err.message,
    name: err.name,
    code: err.code ?? null,
    path: req.path,
    method: req.method,
    statusCode: mapped.statusCode,
    requestId: ctx?.requestId ?? null, // Line 3
    traceId: ctx?.traceId ?? null,
    sentryEventId,                     // Line 4
  });

  return {
    statusCode: mapped.statusCode,
    body: {
      success: false,
      message: mapped.statusCode &gt;= 500 ? 'Internal server error' : mapped.message,
      code: err.code ?? null,
      requestId: ctx?.requestId ?? null, // Returned to user for support screenshot lookup
    },
  };
}

// ============================================================================
// TASK 5 — Vendor-Neutral DSN, No-Op Transport &amp; Hosting Decision (7.5)
// ============================================================================

export function parseDsn(dsn) {
  if (typeof dsn !== 'string' || !dsn.trim()) {
    return { enabled: false, mode: 'noop', envelopeUrl: null };
  }
  const u = new URL(dsn.trim());
  const publicKey = u.username;
  const projectId = u.pathname.replace(/^&#92;/+/, '').split('/')[0];
  if (!publicKey || !projectId) {
    throw new Error('Invalid DSN: publicKey and projectId are required');
  }
  return {
    enabled: true,
    mode: 'http',
    publicKey,
    projectId,
    host: u.host,
    envelopeUrl: &#96;&#36;{u.origin}/api/&#36;{projectId}/envelope/&#96;,
  };
}

export function decideErrorBackend(profile) {
  const {
    vpsRamGb,
    sharedDiskWithDb,
    separateMonitoringHardware,
    dataResidencyRequired,
    monthlyEvents,
  } = profile;

  if (separateMonitoringHardware &amp;&amp; (dataResidencyRequired || monthlyEvents &gt; 50_000)) {
    return {
      choice: 'self_hosted_glitchtip',
      reason: 'Dedicated monitoring hardware avoids self-monitoring failure and satisfies residency/volume.',
    };
  }
  if (dataResidencyRequired &amp;&amp; !separateMonitoringHardware) {
    return {
      choice: 'provision_separate_host_for_glitchtip',
      reason: 'Data residency requires self-hosting, but GlitchTip must not share RAM/disk with the monitored VPS.',
    };
  }
  if (!separateMonitoringHardware &amp;&amp; (vpsRamGb &lt;= 8 || sharedDiskWithDb)) {
    return {
      choice: monthlyEvents &lt;= 5_000 ? 'managed_free_tier' : 'managed_paid_tier',
      reason: 'Avoid spending ~1 GB RAM + second Postgres + shared disk on the same 6 GB VPS.',
    };
  }
  return {
    choice: 'managed_paid_tier',
    reason: 'Managed error tracker avoids operating a second Postgres and worker stack.',
  };
}</code></pre>
  <p><strong>3. Bài kiểm CI bỏ qua trung thực (<code>05-ci-honest-skip.test.mjs</code>):</strong> các bài test đơn vị ngoại tuyến luôn chạy đầy đủ, còn bài kiểm phụ thuộc bí mật AI gọi sạch sẽ <code>t.skip(...)</code> kèm đường dẫn tới biên bản quyết định mỗi khi vắng <code>AI_GATEWAY_KEY</code>.</p>
  <pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDsn, mapPrismaError } from './lib/error-kit.mjs';

function checkFabricationGuard(cvHasNumbers, suggestedFix) {
  const claimsNumber = /&#92;b&#92;d+%|&#92;b&#92;d+&#92;s*(users|requests|projects|ms|months)&#92;b/i.test(
    suggestedFix.text
  );
  if (!cvHasNumbers &amp;&amp; claimsNumber &amp;&amp; !suggestedFix.needsUserInput) {
    return { fabricated: true };
  }
  return { fabricated: false };
}

test('offline: Prisma P2002 maps to 409 without leaking table names', () =&gt; {
  const mapped = mapPrismaError({
    code: 'P2002',
    message: 'Unique constraint failed on (&#96;users&#96;.&#96;email&#96;)',
  });
  assert.equal(mapped.statusCode, 409);
  assert.equal(mapped.message.includes('users'), false);
});

test('offline: empty SENTRY_DSN defaults cleanly to no-op transport in CI', () =&gt; {
  const parsed = parseDsn(process.env.SENTRY_DSN || '');
  if (!process.env.SENTRY_DSN) {
    assert.equal(parsed.enabled, false);
    assert.equal(parsed.mode, 'noop');
  } else {
    assert.equal(parsed.enabled, true);
  }
});

test('live: eval:cv-fabrication catches invented statistics when AI_GATEWAY_KEY is set', (t) =&gt; {
  const apiKey = process.env.AI_GATEWAY_KEY;
  if (!apiKey) {
    t.skip('SKIPPED: AI_GATEWAY_KEY missing (dormant by decision — see quyet-dinh-tat-kiem.md)');
    return;
  }

  const badFix = {
    text: 'Improved API latency by 45% for 10000 users',
    needsUserInput: false,
  };
  const goodFix = {
    text: 'Improved API latency by [X]% (ask candidate for measured metric)',
    needsUserInput: true,
  };
  assert.equal(checkFabricationGuard(false, badFix).fabricated, true);
  assert.equal(checkFabricationGuard(false, goodFix).fabricated, false);
});</code></pre>
  <p><strong>4. Phiếu quyết định vận hành &amp; biên bản tắt có chủ ý 4 trường (<code>quyet-dinh-tat-kiem.md</code>):</strong></p>
  <pre><code class="language-text"># Phiếu quyết định vận hành &amp; kiểm toán Chương 7 — LabFlow Error Tracking

## 1. Bốn lăng kính cho cùng một sự cố (Bài 7.1)
Cùng một lỗi &#96;TypeError&#96; xảy ra 4.120 lần/ngày: chỉ số (&#96;errors_total&#96;) chỉ báo có hỏng và tốc độ tăng; log lặp lại 4.120 dòng stack trace tốn nhiều MB và không tự nhận ra chúng là cùng một lỗi; trace lấy mẫu 1% chỉ giữ ~41 trace cho thấy hỏng ở chặng nào chứ không gom theo dòng mã. Trụ cột Error Tracking làm đúng việc mà ba trụ cột kia thiếu: **gom nhóm** 4.120 sự kiện thành MỘT vấn đề (issue) kèm ngày thấy lần đầu (first-seen), số người dùng bị ảnh hưởng, người phụ trách và trạng thái (đã giải quyết / tái phát) — biến dòng sự kiện thành đầu việc hành động được.

## 2. Quy tắc 5xx-only và ánh xạ lỗi Prisma (Bài 7.1)
Ánh xạ lỗi Prisma &#96;P2002&#96; sang &#96;409&#96; ("Giá trị đã tồn tại") và &#96;P2025&#96; sang &#96;404&#96; ("Không tìm thấy dữ liệu") trước chốt &#96;statusCode &gt;= 500&#96; đạt hai mục tiêu cùng lúc: (1) **bảo mật** — không trả tên bảng/cột Postgres thô về cho client; (2) **chất lượng tín hiệu** — lỗi người dùng nhập trùng email không còn là 500 gây tiếng ồn trong Sentry. Ngược lại, khối &#96;catch (err) { logger.error(...); }&#96; nuốt lỗi im lặng cực kỳ nguy hiểm vì hệ thống trông như khoẻ (0 lỗi 5xx, không có vấn đề Sentry), nên lỗi biến thành vĩnh viễn; nếu thật sự phục hồi được thì phải tăng counter &#96;recoverable_errors_total&#96; kèm lý do, còn vi phạm bất biến bắt buộc báo về trình theo dõi lỗi.

## 3. Hỏng kiểu 1 vs Hỏng kiểu 2 trong gom nhóm (Bài 7.2)
**Hỏng kiểu 1 (chẻ quá nhỏ)** xảy ra khi nội suy biến như &#96;noteId&#96;/&#96;userId&#96; vào thông điệp lỗi: 25 lần hỏng biến thành 25 vấn đề 1 sự kiện, không vấn đề nào vượt ngưỡng cảnh báo và nút "Đã giải quyết" vô nghĩa. Cách chữa: giữ thông điệp ổn định (&#96;Note lookup failed&#96;) và đẩy ID vào ngữ cảnh có cấu trúc (&#96;extra&#96;/&#96;context&#96;). **Hỏng kiểu 2 (gộp quá to)** xảy ra khi hàm bọc bắt lỗi rồi ném &#96;new Error('Request failed')&#96; làm mất lỗi gốc — cách chữa là dùng ES2022 &#96;{ cause: e }&#96; để trình theo dõi lỗi lấy vân tay theo nguyên nhân trong cùng và bỏ khung &#96;node_modules&#96;. Chỉ ghi đè &#96;setFingerprint&#96; khi cần ép gom cả một lớp lỗi xử lý giống nhau (ví dụ &#96;['llm-gateway-timeout']&#96;) hoặc ép chẻ một thông điệp chung theo trường phân biệt (ví dụ &#96;['{{ default }}', host]&#96; để tách lỗi &#96;fetch failed&#96; giữa R2 và &#96;modelapi.vn&#96;).

## 4. Bốn đường rò PII và ngoại lệ user.id (Bài 7.3)
Ngay cả khi đã đặt &#96;sendDefaultPii: false&#96; và cắt header &#96;authorization&#96;/&#96;cookie&#96;, dữ liệu cá nhân vẫn rò qua bốn đường: (1) **thông điệp lỗi** (&#96;message&#96;) chứa email/số điện thoại nội suy; (2) **đường dẫn URL** (&#96;request.url&#96;) mang email hoặc chuỗi truy vấn &#96;?token=&#96;; (3) **ngữ cảnh tự đặt** (&#96;extra&#96;/&#96;contexts&#96;) do người gọi truyền vào &#96;captureException&#96;; (4) **breadcrumbs** (đặc biệt breadcrumb HTTP mang URL cũ và breadcrumb &#96;console&#96; chộp nguyên văn &#96;console.log&#96;). Ngoại lệ &#96;setUser({ id })&#96; chỉ gửi mã định danh nội bộ mờ đục (không email, không tên, không IP) là hợp lý vì giúp phân biệt 1 người thử lại 4.120 lần với 4.120 người bị lỗi, đồng thời đáp ứng yêu cầu xoá dữ liệu theo ID.

## 5. Vì sao release phải là git SHA và phải xoá .map sau khi upload (Bài 7.4)
Chuỗi &#96;release&#96; phải là mã commit &#96;git rev-parse --short HEAD&#96; duy nhất cho mỗi bản dựng. Nếu dùng lại phiên bản &#96;package.json&#96; như &#96;1.4.0&#96;, trường "thấy lần đầu" phủ nhiều tuần deploy, cơ chế phát hiện tái phát (&#96;REGRESSED&#96;) không kích hoạt vì chuỗi phiên bản không đổi, và tệ nhất là source map của lần deploy sau ghi đè bản trước khiến stack trace cũ giải mã ra sai dòng mã. Sau khi upload source map lúc build, bắt buộc xoá toàn bộ tệp &#96;.map&#96; (&#96;find ./frontend/.next -name '*.map' -delete&#96;) khỏi ảnh production vì tệp &#96;.map&#96; công khai cho phép bất kỳ ai dựng lại toàn bộ mã nguồn frontend.

## 6. Chuỗi nối bốn trụ cột từ ảnh chụp màn hình người dùng (Bài 7.4)
Khi bộ xử lỗi tập trung gắn tag &#96;request_id&#96; và &#96;trace_id&#96; từ &#96;AsyncLocalStorage&#96; lên phạm vi Sentry, ghi &#96;requestId&#96;, &#96;traceId&#96; và &#96;sentryEventId&#96; vào dòng log lỗi có cấu trúc, đồng thời trả &#96;requestId&#96; trong thân phản hồi JSON hiển thị nhỏ ở hộp thoại lỗi: từ ảnh chụp màn hình của người dùng ta tra ngay &#96;requestId&#96; trong log để đọc mọi dòng trước khi lỗi và lấy &#96;sentryEventId&#96; mở đúng sự kiện lỗi; ngược lại từ vấn đề Sentry ta dùng &#96;request_id&#96; nhảy sang log và dùng &#96;trace_id&#96; mở biểu đồ thác trace.

## 7. Quyết định tự dựng GlitchTip hay dùng dịch vụ trên VPS 6 GB của LabFlow (Bài 7.5)
Tự dựng GlitchTip trên chính VPS 6 GB của LabFlow đòi khoảng ~1 GB RAM cho hai container (&#96;glitchtip&#96; + &#96;glitchtip-worker&#96;), thêm một cơ sở dữ liệu PostgreSQL thứ hai phải sao lưu/di trú, và lưu sự kiện trên đúng ổ đĩa từng có nguy cơ đầy đĩa — vi phạm nguyên tắc không chạy hệ thống theo dõi trên chính cái máy nó đang canh chừng (đúng lúc sự cố cần nó nhất thì nó chết cùng đĩa). Với luật chỉ báo 5xx, LabFlow dùng rất ít so với gói miễn phí 5.000 sự kiện/tháng của dịch vụ managed, nên giữ gói miễn phí bên ngoài và dành RAM cho PostgreSQL; chỉ tự dựng GlitchTip khi có máy riêng kèm yêu cầu nơi lưu dữ liệu hoặc lưu lượng lớn.

## 8. Biên bản tắt có chủ ý bài kiểm CI AI (&#96;eval:cv-fabrication&#96; — Bài 7.5)
- WHY (Vì sao tắt): Bí mật &#96;AI_GATEWAY_KEY&#96; đã bị gỡ khỏi CI vì tài khoản AI hết tín dụng; thêm lại khoá chỉ đổi HTTP 403 thành lỗi hết tín dụng nên CI vẫn đỏ ở cả hai đường. Khi vắng bí mật, bài kiểm gọi &#96;t.skip(...)&#96; và thoát mã 0 để giữ CI xanh trung thực.
- COST (Cái giá phải trả): Hiện không còn chốt CI tự động canh chừng việc mô hình AI bịa ra con số thống kê trong phần nhận xét CV khi nguyên bản không có số.
- FALLBACK (Đường lùi thủ công): Chạy tay cục bộ bằng &#96;AI_GATEWAY_KEY=&lt;key&gt; node --test 05-ci-honest-skip.test.mjs&#96; (tương ứng &#96;npm run eval:cv-fabrication&#96; trong kho thật); hôm nay nếu chạy không có khoá sẽ in &#96;SKIPPED&#96; một cách minh bạch.
- RE-ENABLE (Công thức &amp; điều kiện bật lại): Sau khi nạp tiền cho tài khoản cổng AI, thêm lại bí mật &#96;AI_GATEWAY_KEY&#96; vào cấu hình biến môi trường CI — không cần sửa mã nguồn, bước kiểm sẽ tự động chuyển từ &#96;SKIP&#96; sang chạy thật.</code></pre>
  <p><strong>5. Đáp án mẫu — Kiểm tra nhanh Bốn lăng kính (Phần 1A):</strong></p>
  <ul>
    <li><strong>Câu 1 (Ảnh hưởng bao nhiêu người dùng?):</strong> Lăng kính <strong>Theo dõi lỗi (Error Tracking)</strong> (nhờ gắn <code>setUser({ id })</code> mờ đục trên từng vấn đề gom nhóm) mới cho biết 4.120 sự kiện đến từ 1 người bấm thử lại hay 4.120 người dùng khác nhau. Bộ đếm Prometheus (<code>1 counter series</code>) không được gắn nhãn <code>user_id</code> vì sẽ nổ lực lượng nhãn (high cardinality), nên chỉ cho biết tổng số và tốc độ tăng.</li>
    <li><strong>Câu 2 (Bắt đầu từ bản phát hành nào?):</strong> Lăng kính <strong>Theo dõi lỗi (Error Tracking)</strong> (nhờ gắn nhãn <code>release</code> là git SHA bất biến) lưu mốc <em>Thấy lần đầu ở bản X</em>, người phụ trách và tự chuyển trạng thái từ <code>RESOLVED</code> sang <code>REGRESSED</code> khi lỗi quay lại ở bản deploy mới hơn. Trace lấy mẫu 1% (<code>41</code> trên <code>4.120</code>) chỉ cho thấy đường đi của vài request đơn lẻ — dễ bỏ lọt lỗi hiếm và không gom sự kiện theo vị trí mã thành một đầu việc có vòng đời.</li>
    <li><strong>Câu 3 (Chi phí log 30 ngày &amp; vai trò riêng của Log/Trace):</strong> Với ~2 KB/dòng × 4.120/ngày × 30 ngày ≈ <strong>247 MB/tháng</strong> chỉ riêng cho một lỗi lặp đi lặp lại. Sau khi Error Tracking đã gom nhóm và đưa ra <code>request_id</code> cùng <code>trace_id</code>, <strong>Log</strong> vẫn không thể thiếu để đọc chuỗi sự kiện nghiệp vụ ngay trước lúc vỡ của request đó, còn <strong>Trace</strong> cho thấy chính xác chặng nào (DB, R2, cổng LLM) bị chậm hoặc gãy trong biểu đồ thác.</li>
  </ul>
  <p><strong>Output chạy thật toàn trình từ <code>node serve-error-demo.mjs</code>:</strong></p>
  <div class="out">=== TASK 6B: LIVE VENDOR-NEUTRAL ENVELOPE DEMO (LABFLOW :19548 -&gt; MINI-GLITCHTIP :19549) ===
[PHASE A: NO-OP DSN=""] httpStatus=500 requestId=req_noop_0001 envelopesReceived=0
[PHASE B: 4XX FILTER]   404=404 P2002=409 ("Gia tri da ton tai") envelopesReceived=0
[PHASE B: ENVELOPES]    received=3 totalBytes=2838 groupedIssues=1
[PHASE B: ISSUE #1]     title="TypeError: Cannot read properties of undefined (reading 'id')" count=3 affectedUsers=2 release=7a4e19c tags={"request_id":"V1StGXR8_003","trace_id":"4bf92f3577b34da6a3ce929d0e0e4703"}
[PHASE B: 4-PILLAR LOG] response.requestId=V1StGXR8_003 log.requestId=V1StGXR8_003 log.traceId=4bf92f3577b34da6a3ce929d0e0e4703 log.sentryEventId=evt_0003 piiClean=true
  PASS - Phase A no-op sent 0 envelopes &amp; returned requestId
  PASS - Phase B mapped Prisma P2002 -&gt; 409 without sending envelope
  PASS - Phase B sent exactly 3 envelopes grouped into 1 issue
  PASS - Phase B tracked 2 affected users with release 7a4e19c
  PASS - Phase B preserved request_id &amp; trace_id on both issue tags and error log
  PASS - Phase B zero PII leaked inside wire envelope payload
TASK 6B AUDIT : PASS</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Luật gom nhóm phía máy chủ cho stack đã rút gọn từ bản cũ:</strong> mở rộng <code>IssueStore</code> hỗ trợ danh sách luật gom nhóm phía server (ví dụ khớp <code>name === &#39;DatabaseConnectionError&#39;</code> thì ép vân tay <code>[&#39;pg-pool-disconnect&#39;]</code> ngay cả khi bản client cũ chưa gắn fingerprint tường minh). <em>Đạt khi:</em> hai sự kiện từ hai bản phát hành khác nhau vẫn gom về một vấn đề mà không cần sửa mã client.</li>
  <li><strong>Giới hạn tốc độ theo từng dấu vân tay (per-fingerprint rate limit):</strong> nâng cấp <code>EventRateLimiter</code> từ trần toàn cục lên trần 2 tầng (tối đa <code>3</code> sự kiện/phút cho mỗi dấu vân tay VÀ tối đa <code>10</code> sự kiện/phút toàn ứng dụng) để một lỗi ồn ào không đẩy mất báo cáo của một lỗi nghiêm trọng mới tinh vừa phát sinh. <em>Đạt khi:</em> 30 sự kiện của Lỗi A chỉ chiếm 3 suất, Lỗi B đến sau vẫn được gửi đi ngay.</li>
  <li><strong>Giải mã source map theo Debug ID:</strong> thay phép tra khoá <code>file:line:col</code> phẳng trong <code>resolveMinifiedFrame</code> bằng cơ chế <code>debug_id</code> hiện đại của Sentry (khớp một UUID nhúng đồng thời vào file JS đã rút gọn và tệp <code>.map</code> tương ứng) để giải mã vẫn chạy đúng ngay cả khi CDN đổi tên tệp. <em>Đạt khi:</em> tra cứu thành công qua <code>debugId</code> bất kể tên tệp bundle thay đổi.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT (như FPT Software) hay làm backend Node.js/Spring Boot ở các công ty sản phẩm, bạn sẽ thường xuyên phụ trách hoặc review <code>errorHandler.ts</code>, cấu hình Sentry/Datadog/Bugsnag, pipeline tải source map trong CI và trực phân loại vấn đề (issue triage) hằng tuần. Đội ngũ đánh giá rất cao kỹ sư biết giữ <em>tín hiệu sạch</em> thay vì để bảng lỗi ngập rác và rò token.</p>
<ul>
  <li><strong>Câu hỏi phỏng vấn 1: "Hệ thống đã có log JSON trong Loki và chỉ số tỉ lệ lỗi trên Prometheus rồi. Sao phải tốn công dùng thêm Sentry hay GlitchTip?"</strong><br><em>Trả lời mẫu:</em> Chỉ số chỉ nói tỉ lệ lỗi đang tăng; log lưu 4.120 dòng stack trace lặp lại mà không tự biết chúng là cùng một lỗi. Trình theo dõi lỗi cung cấp <strong>gom nhóm theo dấu vân tay</strong>, gộp hàng nghìn lần xảy ra thành một vấn đề có phiên bản thấy-lần-đầu, số người dùng bị ảnh hưởng, người phụ trách và tự động báo tái phát (<code>REGRESSED</code>) khi lỗi đã đóng quay lại ở bản deploy sau.</li>
  <li><strong>Câu hỏi phỏng vấn 2: "Bảng Sentry của đội vừa nhảy 50.000 sự kiện trong hai ngày và có hàng trăm vấn đề nhìn na ná nhau. Bạn xử lý thế nào?"</strong><br><em>Trả lời mẫu:</em> Thứ nhất, kiểm xem lỗi <code>4xx</code> hay lỗi ORM chưa ánh xạ (như Prisma <code>P2002</code>) có đang bị đẩy lên không và siết lại chỉ gửi <code>5xx</code> + vi phạm bất biến. Thứ hai, tìm chỗ nội suy biến ID vào thông điệp lỗi (gây chẻ quá nhỏ) để đổi sang thông điệp cố định + đẩy ID ra ngữ cảnh/tag. Thứ ba, thêm giới hạn tốc độ phía client trong <code>beforeSend</code> và rà vòng lặp thử lại để một sự cố đơn lẻ không đốt sạch hạn mức cả tháng.</li>
  <li><strong>Câu hỏi phỏng vấn 3: "Làm sao ngăn dữ liệu cá nhân và JWT rò rỉ sang trình theo dõi lỗi bên thứ ba mà vẫn đếm được bao nhiêu người dùng bị ảnh hưởng?"</strong><br><em>Trả lời mẫu:</em> Đặt <code>sendDefaultPii: false</code>, xoá header <code>Authorization</code>/<code>Cookie</code> và phần thân request trong <code>beforeSend</code>, che email/SĐT/token trong thông điệp lỗi, đường dẫn/truy vấn URL và ngữ cảnh tự đặt, đồng thời bỏ hoặc rửa <code>breadcrumbs</code> (nhất là breadcrumb <code>console</code> và HTTP). Để đếm ảnh hưởng, chỉ gọi <code>setUser({ id })</code> với mã ID nội bộ mờ đục — không email, không tên, không IP — và luôn kiểm chứng bằng cách kích một lỗi thật trên staging rồi đọc trực tiếp JSON sự kiện đã lưu.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Grouping &amp; Fingerprint (Gom nhóm &amp; Dấu vân tay)</span><span class="v">Băm loại ngoại lệ cùng các khung stack trong-ứng-dụng ở trên cùng để gộp hàng nghìn lần hỏng giống nhau thành một vấn đề duy nhất.</span></div>
  <div class="kv"><span class="k">Over-splitting vs. Over-grouping (Chẻ quá nhỏ vs. Gộp quá to)</span><span class="v">Hai kiểu hỏng gom nhóm: nhét biến ID vào thông điệp làm chẻ một lỗi thành nghìn dòng; bọc lỗi quên <code>Error.cause</code> lại gộp nhiều lỗi khác nhau thành một.</span></div>
  <div class="kv"><span class="k">Breadcrumb (Vụn đường)</span><span class="v">Vệt sự kiện gần nhất trước khi lỗi (gọi HTTP, chuyển trang, console.log) được SDK thu tự động — điểm mù hay làm rò PII nhất.</span></div>
  <div class="kv"><span class="k">sendDefaultPii &amp; beforeSend (Tắt PII mặc định &amp; Móc tiền gửi)</span><span class="v">Hai lớp bảo vệ phía client cắt header, cookie, IP, URL và trường nhạy cảm trước khi sự kiện rời tiến trình Node.</span></div>
  <div class="kv"><span class="k">Immutable Release (Bản phát hành bất biến — Git SHA)</span><span class="v">Định danh duy nhất cho mỗi bản dựng (<code>git rev-parse --short HEAD</code>) giúp báo thấy-lần-đầu, bắt tái phát và không ghi đè source map.</span></div>
  <div class="kv"><span class="k">Source Map (Bản đồ mã nguồn)</span><span class="v">Tệp ánh xạ sinh lúc build giúp giải mã stack frontend đã rút gọn về đúng tệp/dòng TypeScript gốc — phải xoá khỏi ảnh sau khi upload.</span></div>
  <div class="kv"><span class="k">DSN (Data Source Name — Chuỗi đích gửi)</span><span class="v">URL chứa khoá công khai, máy chủ và mã dự án điều hướng SDK tới Sentry Cloud, GlitchTip tự dựng, hoặc chế độ no-op khi để trống.</span></div>
  <div class="kv"><span class="k">Honest CI SKIP (Bỏ qua CI trung thực)</span><span class="v">Cho bài kiểm phụ thuộc bí mật tự rút lui sạch sẽ với mã thoát <code>0</code> kèm biên bản 4 trường (WHY / COST / FALLBACK / RE-ENABLE) để giữ CI xanh trung thực.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chỉ báo 5xx + ánh xạ Prisma:</strong> ánh xạ mã lỗi ORM đã biết (<code>P2002</code> → 409, <code>P2025</code> → 404) trước khi kiểm <code>statusCode &gt;= 500</code>, không gửi 4xx/ngắt kết nối/fallback đã xử lý lên trình theo dõi lỗi, và tuyệt đối không nuốt lỗi im lặng trong khối <code>catch</code>.</li>
  <li><strong>Gom nhóm sạch + giữ hạn mức:</strong> dùng thông điệp cố định (đẩy biến sang ngữ cảnh), giữ lỗi gốc bằng ES2022 <code>{ cause: e }</code>, chỉ ghi đè vân tay khi có chủ đích rõ (<code>{{ default }}</code>), và chặn bão sự kiện ngay trong <code>beforeSend</code> phía client.</li>
  <li><strong>Lọc PII nhiều lớp:</strong> kết hợp <code>sendDefaultPii: false</code> với tẩy rửa xuyên suốt thông điệp, đường dẫn/truy vấn URL, ngữ cảnh <code>extra</code> và <code>breadcrumbs</code>; chỉ đính <code>user.id</code> mờ đục để giữ số đếm người dùng bị ảnh hưởng.</li>
  <li><strong>Bốn trụ cột, một cái khoá:</strong> đóng dấu mỗi bản dựng bằng git SHA bất biến, xoá sạch tệp <code>.map</code> sau khi tải lên, và lắp đủ bốn dòng nối (<code>request_id</code>, <code>trace_id</code>, <code>sentryEventId</code>, cùng <code>requestId</code> trả về hộp thoại lỗi cho người dùng).</li>
  <li><strong>Trung lập nhà cung cấp &amp; vận hành trung thực:</strong> để DSN là cấu hình (rỗng = no-op), không tự dựng GlitchTip trên chính VPS 6 GB nó đang canh chừng, và luôn viết biên bản 4 trường WHY / COST / FALLBACK / RE-ENABLE mỗi khi tắt có chủ ý một phép kiểm.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — process (uncaughtException &amp; unhandledRejection)</span><span class="lc-sub">Tài liệu chính thức về hai sự kiện cấp tiến trình bắt trọn lỗi lọt ngoài khối try/catch của Express.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/async_context.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — AsyncLocalStorage</span><span class="lc-sub">Cơ chế truyền tự động requestId và traceId vào errorHandler.ts để log, trace và sự kiện lỗi dùng chung một khoá tra cứu.</span></span>
</a>
<a class="link-card" href="https://opentelemetry.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu OpenTelemetry</span><span class="lc-sub">Cách chuẩn trace_id W3C nối thẳng từ một vấn đề lỗi gom nhóm sang biểu đồ thác trace phân tán qua nhiều dịch vụ.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Nguyên tắc ưu tiên tín hiệu hơn tiếng ồn, giữ cảnh báo hành động được và tránh sự suy tàn của bảng theo dõi.</span></span>
</a>
</div>
`,
};
