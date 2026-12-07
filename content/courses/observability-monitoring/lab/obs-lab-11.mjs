/**
 * observability-monitoring — 🧪 Lab 11 — LabFlow incident diagnosis: 5-min triage, 7 shapes & postmortem / 🧪 Lab 11 — Chẩn đoán sự cố LabFlow: 5 phút đầu, 7 hình dạng & biên bản
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-11.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-11/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 11 — LabFlow incident diagnosis: 5-min triage, 7 shapes & postmortem|||🧪 Lab 11 — Chẩn đoán sự cố LabFlow: 5 phút đầu, 7 hình dạng & biên bản",
  slug: "obs-lab-11",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 11 bằng thuần Node.js 22+: sửa quy trình 5 phút đầu chống thiên kiến gần-nhất và chặn thao tác sửa mù, xây bộ nhận diện 7 hình dạng hỏng hóc kèm phép thử 10 giây và tách ca phức hợp, dựng 4 chốt chặn vĩnh viễn từ 4 sự cố thật của cuongthai.com (build cũ 404, sân chơi im lặng và giết theo cổng, ảnh musl/glibc 502, enum seed bị tsconfig exclude), viết lại biên bản sự cố không đổ lỗi có ngã rẽ sai và quyết định không chữa, rồi diễn tập chẩn đoán HTTP sống trên 127.0.0.1:19537–19539.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Hands-on Lab · Diagnosis: from alert to cause</span>
<h2>LabFlow incident diagnosis: run the first 5 minutes, classify 7 failure shapes, build 4 real-incident gates &amp; write a blameless postmortem</h2>
<p class="lead">Turn Chapter 11&#39;s diagnostic discipline into working Node.js 22+ tools with zero external installs: fix a dangerous minute-zero rollback script into a strict 5-minute elimination protocol, classify all seven failure shapes (including the 10-second error-ratio test and compound time-splitting), codify four permanent gates derived from four real <code>cuongthai.com</code> outages, audit and rewrite a blameful postmortem with wrong turns and a documented decision-not-to-fix, and execute a live HTTP triage drill on <code>127.0.0.1:19537–19539</code>.</p>

<h3>🎬 Scenario</h3>
<p>It is Friday evening at <code>21:10</code> during mid-term lab-booking week. You are the solo backend engineer running <strong>LabFlow</strong> (your SWP391 lab-booking and equipment-loan service mirroring <code>cuongthai.com</code>: Cloudflare → <code>nginx</code> → Docker Compose on a 6 GB VPS running Express/Node.js, Prisma/PostgreSQL, Redis, Next.js frontend, and an outbound LLM gateway). Next month you start your OJT internship at FPT Software, where an on-call shift starts the exact same way.</p>
<p>Your phone buzzes with <code>ErrorBudgetBurningFast</code> (<code>14.4×</code> burn rate from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-9">Lab 9</a>). Students message that booking fails, and three things immediately go wrong:</p>
<ol>
  <li><strong>Adrenaline reflex beats evidence:</strong> the team&#39;s starter helper <code>lib/first-five-minutes.mjs</code> blames whatever deploy happened last and approves a rollback at <code>0:15</code> — even when the deploy landed nearly five hours ago — mutating production before you even know which layer failed (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Lesson 11.1</a>).</li>
  <li><strong>Graphs look confusing under pressure:</strong> nobody has a structured shape classifier, so a 35-second liveness restart loop looks like a Postgres outage, a 5-minute cron spike wakes someone up, and a 4% constant bug ratio gets misread as capacity saturation (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-2-bay-hinh-dang">Lesson 11.2</a>).</li>
  <li><strong>Green-but-broken history repeats itself:</strong> four real production failures from <code>cuongthai.com</code> (stale build 404, silent <code>/playground</code> + <code>pkill</code> missing <code>next-server</code>, Alpine <code>musl</code> vs Prisma <code>glibc</code> causing 7 minutes of 502, and enum rename breaking seed while <code>tsconfig.json</code> excluded <code>prisma/**</code>) have no automated gates yet (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Lesson 11.3</a>), and the draft incident report <code>postmortem-draft.md</code> blames a human ("careless", "forgot <code>-f</code>"), hides wrong turns, and prescribes "be more careful" (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Lesson 11.4</a>).</li>
</ol>
<p><strong>Everyday analogies to keep in mind:</strong> the <strong>first-five-minutes runbook</strong> is an emergency-room ABC triage checklist (check airway → breathing → circulation before touching a scalpel); the <strong>seven failure shapes</strong> are ECG waveforms (you recognize a rhythm anomaly on sight before running lab blood work); and a <strong>blameless postmortem</strong> is an airplane black box (aviation never stops at "pilot careless" — it fixes cockpit interlocks and warning horns so the next pilot cannot fall into the same trap).</p>
<p><strong>Estimated time:</strong> 75–95 minutes across 6 hands-on tasks (all pure Node.js 22+, no <code>npm install</code>, no Docker required).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1 · 11.1</span><span class="lz-t">First 5 minutes</span><span class="lz-d">Block mutations before 5:00, defeat recency bias by onset arithmetic, run 4 elimination checks, record running timeline.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2 · 11.2</span><span class="lz-t">7 failure shapes</span><span class="lz-d">Classify Cliff, Ramp, Sawtooth, Spike train, Load-correlated (10s ratio test), Localized, Silence (up first) &amp; Compound.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3 · 11.3</span><span class="lz-t">4 real-incident gates</span><span class="lz-d">Split co-reported symptoms, catch 404 stale build, fix pkill vs port kill, block musl/glibc mismatch &amp; tsconfig blind spot.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4 · 11.4</span><span class="lz-t">Postmortem auditor</span><span class="lz-d">Compute TTD/TTI gaps, flag blameful phrasing, enforce wrong turns, [DETECTION] action items &amp; decision-not-to-fix.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5 · 11.4</span><span class="lz-t">Rewrite draft 10/10</span><span class="lz-d">Rewrite broken postmortem-draft.md for the LabFlow 21:10 outage until the automated auditor scores 10/10.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6 · Live</span><span class="lz-t">HTTP triage drill</span><span class="lz-d">Run your Task 1 &amp; Task 3 code live against 3 local HTTP servers (127.0.0.1:19537–19539) reproducing 3 outage classes.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you can say:</p>
<ul>
  <li>I can enforce the <strong>no-mutation-in-first-5-minutes</strong> rule, eliminate an uncorrelated deploy diff in one second using exact onset timestamps, and narrow an outage to one layer using four copy-paste checks and a running timeline.</li>
  <li>I can recognize all <strong>seven failure shapes</strong>, run the 10-second error-ratio test to separate capacity saturation from a bad code branch, check <code>up{job}</code> before calling Silence a traffic loss, and split compound shapes by time.</li>
  <li>I can turn past production outages into <strong>permanent automated gates</strong> (404 deploy smoke-test, port-based process kill, pre-push <code>libc ↔ Prisma engine</code> check, and <code>tsconfig.seed.json</code> + enum drift guard) instead of relying on memory.</li>
  <li>I can calculate <strong>TTD (Time To Detect)</strong> and <strong>Time To Diagnose</strong> from a timeline, write a <strong>blameless postmortem</strong> that includes honest wrong turns and at least one detection improvement, and document an intentional <strong>decision NOT to fix</strong>.</li>
</ul>
<div class="callout ok">
  <p><strong>Done when (whole lab):</strong></p>
  <ul>
    <li><code>node 01-first-five-minutes.mjs</code> prints <code>TASK 1 SCORE: 27/27 checks passed</code> (exit 0).</li>
    <li><code>node 02-seven-shapes.mjs</code> prints <code>TASK 2 SCORE: 15/15 checks passed</code> (exit 0).</li>
    <li><code>node 03-four-real-incidents.mjs</code> prints <code>TASK 3 SCORE: 5/5 checks passed</code> (exit 0).</li>
    <li><code>node 04-postmortem-engine.mjs</code> prints <code>TASK 4 SCORE: 4/4 checks passed</code> (exit 0).</li>
    <li><code>node 05-audit-my-postmortem.mjs</code> prints <code>ALL POSTMORTEM CHECKS PASSED (10/10)!</code> (exit 0).</li>
    <li><code>node serve-triage-drill.mjs</code> prints <code>TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</code> (exit 0).</li>
  </ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows (Git Bash / WSL). Zero <code>npm install</code>, zero Docker needed — everything uses built-in Node modules (<code>node:fs</code>, <code>node:http</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>). Tasks 1–5 open no network ports; Task 6 binds three temporary local servers on <code>127.0.0.1:19537–19539</code> and closes them cleanly in under 1 second.</p>
<p class="note-ct"><strong>Measurement &amp; determinism note:</strong> every <code>.out</code> block below was captured verbatim from real runs of the reference solution on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>). Because all 6 tasks run on deterministic JSON fixtures and deterministic local HTTP fixtures, the graded contract fields and final <code>SCORE</code> / <code>PASSED</code> lines will match on macOS/Linux/Windows, while free-text descriptive fields (such as <code>eliminated=[...]</code>, <code>next=...</code>, <code>subType=...</code>, <code>confirm=...</code>, or your own <code>timelineEntries</code> / <code>actionItems</code> counts in Task 5) are allowed to vary as long as the checks pass (and in Task 1 starter failure output, your absolute file path and Node version banner will differ). The VPS shell commands shown in Task 1 (<code>curl</code> / <code>docker ps</code>) are production reference commands (not executed on the authoring machine — no <code>.out</code> attached).</p>
<p>Verify your Node.js version first:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Workspace layout of <code>obs-lab-11/</code>:</p>
<pre><code class="language-text">obs-lab-11/
├── data/
│   ├── five-minute-cases.json       # 5 triage incidents (TLS, 404 stale build, DB 503, 35s restart loop, app/LLM)
│   ├── failure-shapes.json          # 10 telemetry series covering all 7 shapes + 10s load test + compound Cliff+Sawtooth
│   └── real-incidents-gates.json    # Snapshots of 4 real cuongthai.com incidents (02/07, 30/07, 18/08, 08/08)
├── lib/
│   ├── first-five-minutes.mjs       # TODO (Task 1): fix broken minute-0 rollback reflex &amp; 4 elimination checks
│   ├── shape-classifier.mjs         # TODO (Task 2): classify 7 shapes + 10s ratio test + split compound shapes by time
│   ├── incident-gates.mjs           # TODO (Task 3): build 4 permanent gates from the 4 real incidents
│   └── postmortem-auditor.mjs       # TODO (Task 4): compute TTD/TTI &amp; audit blameless postmortems + decision-not-to-fix
├── postmortem-draft.md              # TODO (Task 5): BROKEN blameful draft — rewrite to pass 10/10
├── 01-first-five-minutes.mjs        # Task 1 verification runner
├── 02-seven-shapes.mjs              # Task 2 verification runner
├── 03-four-real-incidents.mjs       # Task 3 verification runner
├── 04-postmortem-engine.mjs         # Task 4 verification runner
├── 05-audit-my-postmortem.mjs       # Task 5 verification runner
└── serve-triage-drill.mjs           # Task 6 live HTTP drill on 127.0.0.1:19537-19539 (auto-closes)</code></pre>
<p>Run the single command block below to create the entire <code>obs-lab-11/</code> starter workspace with every data file, broken starter library, draft postmortem, and test script:</p>
<pre><code class="language-bash">mkdir -p obs-lab-11/data obs-lab-11/lib
cat &gt; obs-lab-11/data/five-minute-cases.json &lt;&lt;'EOF'
{
  "incidentMeta": {
    "service": "labflow-backend",
    "alertName": "ErrorBudgetBurningFast",
    "burnRate": 14.4,
    "alertTriggeredAt": "2026-12-07T14:03:00Z",
    "lastDeployAt": "2026-12-07T09:12:00Z",
    "lastDeploySha": "a8c41f2"
  },
  "triageCases": [
    {
      "id": "case-tls-expiry",
      "label": "TLS handshake failure at edge",
      "alertAt": "2026-12-07T14:03:00Z",
      "onsetAt": "2026-12-07T14:03:00Z",
      "lastDeployAt": "2026-12-07T09:12:00Z",
      "externalCheck": {
        "dnsMs": 12,
        "tcpMs": 18,
        "tlsMs": null,
        "ttfbMs": null,
        "httpCode": 0,
        "tlsError": "CERT_HAS_EXPIRED"
      },
      "routeCheck": { "path": "/api/v1/notes", "httpCode": 0 },
      "healthLive": { "httpCode": 0 },
      "healthDeep": { "httpCode": 0 },
      "uptimeSamplesSec": [18200, 18230, 18260],
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": false,
        "row3DepsAbnormal": false,
        "row4ContextAbnormal": false
      },
      "usersImpacted": true,
      "safeMitigation": "Renew or swap expired TLS certificate at edge/nginx before touching backend code"
    },
    {
      "id": "case-stale-build-404",
      "label": "Route /api/v1/gifs returns 404 right after deploy",
      "alertAt": "2026-12-07T10:06:00Z",
      "onsetAt": "2026-12-07T10:05:00Z",
      "lastDeployAt": "2026-12-07T10:04:00Z",
      "externalCheck": {
        "dnsMs": 10,
        "tcpMs": 15,
        "tlsMs": 32,
        "ttfbMs": 45,
        "httpCode": 200,
        "tlsError": null
      },
      "routeCheck": { "path": "/api/v1/gifs", "httpCode": 404 },
      "healthLive": { "httpCode": 200 },
      "healthDeep": { "httpCode": 200 },
      "uptimeSamplesSec": [90, 120, 150],
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": false,
        "row3DepsAbnormal": false,
        "row4ContextAbnormal": true
      },
      "usersImpacted": true,
      "safeMitigation": "Rollback correlated deploy or redeploy verified image with full route mount"
    },
    {
      "id": "case-postgres-down",
      "label": "/health/live 200 while /health returns 503",
      "alertAt": "2026-12-07T14:04:00Z",
      "onsetAt": "2026-12-07T14:03:00Z",
      "lastDeployAt": "2026-12-07T09:12:00Z",
      "externalCheck": {
        "dnsMs": 11,
        "tcpMs": 16,
        "tlsMs": 30,
        "ttfbMs": 62,
        "httpCode": 503,
        "tlsError": null
      },
      "routeCheck": { "path": "/api/v1/notes", "httpCode": 503 },
      "healthLive": { "httpCode": 200 },
      "healthDeep": { "httpCode": 503 },
      "uptimeSamplesSec": [17400, 17430, 17460],
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": false,
        "row3DepsAbnormal": true,
        "row4ContextAbnormal": false
      },
      "usersImpacted": true,
      "safeMitigation": "Shed non-critical write traffic and inspect PostgreSQL locks/connections"
    },
    {
      "id": "case-liveness-restart-loop",
      "label": "Container uptime resets every 35s with 502 from nginx",
      "alertAt": "2026-12-07T14:04:00Z",
      "onsetAt": "2026-12-07T14:03:00Z",
      "lastDeployAt": "2026-12-07T09:12:00Z",
      "externalCheck": {
        "dnsMs": 10,
        "tcpMs": 14,
        "tlsMs": 29,
        "ttfbMs": 41,
        "httpCode": 502,
        "tlsError": null
      },
      "routeCheck": { "path": "/api/v1/notes", "httpCode": 502 },
      "healthLive": { "httpCode": 502 },
      "healthDeep": { "httpCode": 502 },
      "uptimeSamplesSec": [31, 4, 34, 2, 35, 1],
      "restartIntervalSec": 35,
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": true,
        "row3DepsAbnormal": true,
        "row4ContextAbnormal": false
      },
      "usersImpacted": true,
      "safeMitigation": "Check liveness probe config (Lesson 8.2) and container startup logs before blaming Postgres"
    },
    {
      "id": "case-app-upstream-llm",
      "label": "All 4 infrastructure checks pass while p99 hits 4s on /api/v1/notes",
      "alertAt": "2026-12-07T14:03:00Z",
      "onsetAt": "2026-12-07T14:03:00Z",
      "lastDeployAt": "2026-12-07T09:12:00Z",
      "externalCheck": {
        "dnsMs": 11,
        "tcpMs": 15,
        "tlsMs": 28,
        "ttfbMs": 39,
        "httpCode": 200,
        "tlsError": null
      },
      "routeCheck": { "path": "/api/v1/notes", "httpCode": 401 },
      "healthLive": { "httpCode": 200 },
      "healthDeep": { "httpCode": 200 },
      "uptimeSamplesSec": [17400, 17430, 17460],
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": false,
        "row3DepsAbnormal": true,
        "row4ContextAbnormal": false
      },
      "usersImpacted": true,
      "safeMitigation": "Fallback or disable slow LLM note-summary feature flag while tracing outbound latency"
    }
  ]
}
EOF
cat &gt; obs-lab-11/data/failure-shapes.json &lt;&lt;'EOF'
{
  "series": [
    {
      "id": "shape-1-cliff",
      "title": "Error rate jumps vertically at 14:03:22",
      "metric": "http_5xx_rate_pct",
      "timestamps": ["14:00", "14:01", "14:02", "14:03", "14:04", "14:05", "14:06"],
      "values": [0.1, 0.1, 0.1, 28.4, 29.0, 28.7, 29.1],
      "deployAt": "14:03"
    },
    {
      "id": "shape-2-ramp",
      "title": "Heap used after GC climbs steadily for 6 hours",
      "metric": "nodejs_heap_used_mb",
      "timestamps": ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00"],
      "values": [140, 168, 197, 229, 260, 293, 326],
      "zoomOutStartCliffAt": "07:45"
    },
    {
      "id": "shape-3-sawtooth",
      "title": "Process uptime resets regularly every 35 seconds",
      "metric": "process_uptime_seconds",
      "timestamps": ["14:00:00", "14:00:35", "14:01:10", "14:01:45", "14:02:20"],
      "resetIntervalsSec": [35, 35, 35, 35],
      "values": [34, 2, 34, 2, 35, 1, 35, 2]
    },
    {
      "id": "shape-4-spike-train",
      "title": "Sharp p99 spikes every 5 minutes, flat baseline between spikes",
      "metric": "http_p99_ms",
      "timestamps": ["14:00", "14:01", "14:02", "14:05", "14:06", "14:10", "14:11", "14:15"],
      "values": [18, 19, 18, 920, 19, 940, 18, 910],
      "spikeIntervalSec": 300,
      "knownSchedulesSec": {
        "cron_lab_sync_5m": 300,
        "prometheus_scrape": 15
      }
    },
    {
      "id": "shape-5a-load-capacity",
      "title": "Errors rise faster than traffic during peak lab booking",
      "metric": "http_errors_vs_rps",
      "samples": [
        { "time": "09:00", "rps": 20, "errorsPerSec": 0.02 },
        { "time": "10:00", "rps": 50, "errorsPerSec": 0.25 },
        { "time": "11:00", "rps": 90, "errorsPerSec": 4.50 },
        { "time": "12:00", "rps": 130, "errorsPerSec": 23.40 },
        { "time": "13:00", "rps": 25, "errorsPerSec": 0.03 }
      ],
      "poolWaitingGauge": 14
    },
    {
      "id": "shape-5b-load-bad-branch",
      "title": "Error count tracks traffic, but error RATIO stays flat at 4%",
      "metric": "http_errors_vs_rps",
      "samples": [
        { "time": "09:00", "rps": 20, "errorsPerSec": 0.80 },
        { "time": "10:00", "rps": 50, "errorsPerSec": 2.00 },
        { "time": "11:00", "rps": 100, "errorsPerSec": 4.00 },
        { "time": "12:00", "rps": 150, "errorsPerSec": 6.00 },
        { "time": "13:00", "rps": 25, "errorsPerSec": 1.00 }
      ],
      "poolWaitingGauge": 0
    },
    {
      "id": "shape-6-localized",
      "title": "100% errors on /api/v1/notes while all other routes stay 0%",
      "metric": "http_5xx_by_route",
      "slices": [
        { "dimension": "route", "key": "/api/v1/notes", "requests": 120, "errors": 120 },
        { "dimension": "route", "key": "/api/v1/posts", "requests": 2400, "errors": 0 },
        { "dimension": "route", "key": "/api/v1/auth", "requests": 1480, "errors": 0 }
      ]
    },
    {
      "id": "shape-7-silence-no-traffic",
      "title": "Requests, errors, and latency drop to zero simultaneously while up=1",
      "metric": "http_rps_and_up",
      "up": 1,
      "before": { "rps": 45, "errors": 0.1, "p99Ms": 24 },
      "after": { "rps": 0, "errors": 0, "p99Ms": 0 }
    },
    {
      "id": "shape-7b-silence-scrape-dead",
      "title": "Graphs go blank and up=0 (telemetry broken, not zero traffic)",
      "metric": "http_rps_and_up",
      "up": 0,
      "before": { "rps": 45, "errors": 0.1, "p99Ms": 24 },
      "after": { "rps": 0, "errors": 0, "p99Ms": 0 }
    },
    {
      "id": "shape-compound-deploy-sawtooth",
      "title": "Deploy cliff at 14:03 triggers 35s restart sawtooth loop",
      "metric": "compound_502_and_uptime",
      "firstFiveMinShape": "CLIFF",
      "afterFiveMinShape": "SAWTOOTH",
      "deployAt": "14:03",
      "resetIntervalsSec": [35, 35, 35],
      "errorRateBefore": 0.1,
      "errorRateAt1403": 100.0
    }
  ]
}
EOF
cat &gt; obs-lab-11/data/real-incidents-gates.json &lt;&lt;'EOF'
{
  "incident1_staleBuild_2026_07_02": {
    "date": "2026-07-02",
    "reportedSymptoms": [
      {
        "id": "sym-gif",
        "summary": "GIF picker fails (HTTP 404 on /api/v1/gifs)",
        "onsetAt": "2026-07-02T10:05:00Z",
        "route": "/api/v1/gifs",
        "httpCode": 404
      },
      {
        "id": "sym-chat",
        "summary": "Conversations disappeared for one user (per-viewer deletedAt flag)",
        "onsetAt": "2026-06-30T19:20:00Z",
        "route": "/api/v1/conversations",
        "httpCode": 200
      }
    ],
    "smokeRoutesBrokenBuild": [
      { "route": "/api/v1/courses", "httpCode": 200 },
      { "route": "/api/v1/notes", "httpCode": 401 },
      { "route": "/api/v1/gifs", "httpCode": 404 },
      { "route": "/api/v1/posts", "httpCode": 200 }
    ],
    "smokeRoutesFixedBuild": [
      { "route": "/api/v1/courses", "httpCode": 200 },
      { "route": "/api/v1/notes", "httpCode": 401 },
      { "route": "/api/v1/gifs", "httpCode": 401 },
      { "route": "/api/v1/posts", "httpCode": 200 }
    ]
  },
  "incident2_playgroundSilence_2026_07_30": {
    "date": "2026-07-30",
    "page": "/playground",
    "browserConsoleErrors": 0,
    "diskFilesInPublic": [
      "playground/scene.ktx",
      "playground/app.9f4a2c.js"
    ],
    "serverStartupManifest": [
      "playground/scene.ktx",
      "playground/app.1b0e7d.js"
    ],
    "networkRequests": [
      { "path": "playground/scene.ktx", "type": "preload", "httpCode": 200 },
      { "path": "playground/app.9f4a2c.js", "type": "script", "httpCode": 404 }
    ],
    "runningProcesses": [
      { "pid": 41820, "name": "next-server", "cmdline": "next-server (v15)", "port": 3000 },
      { "pid": 41990, "name": "node", "cmdline": "node worker.mjs", "port": null }
    ],
    "brokenKillPatterns": ["next start", "standalone/server.js"],
    "targetPort": 3000
  },
  "incident3_wrongImage_2026_08_18": {
    "date": "2026-08-18",
    "brokenDeploy": {
      "buildCommand": "docker build -t labflow-backend:20260818 .",
      "composeDockerfile": "Dockerfile.backend",
      "actualDockerfileUsed": "Dockerfile",
      "imageBaseLibc": "musl",
      "imageBaseDistro": "node:22-alpine",
      "prismaBinaryTarget": "debian-openssl-3.0.x",
      "prismaRequiredLibc": "glibc",
      "outageMinutes": 7,
      "danglingOldImageTag": "sha256:9d3f7a1c",
      "recoveryRetagSec": 40,
      "fullRebuildSec": 900
    },
    "fixedDeploy": {
      "buildCommand": "docker build -f Dockerfile.backend -t labflow-backend:20260818 .",
      "composeDockerfile": "Dockerfile.backend",
      "actualDockerfileUsed": "Dockerfile.backend",
      "imageBaseLibc": "glibc",
      "imageBaseDistro": "node:22-bookworm-slim",
      "prismaBinaryTarget": "debian-openssl-3.0.x",
      "prismaRequiredLibc": "glibc"
    }
  },
  "incident4_enumSeed_2026_08_08": {
    "date": "2026-08-08",
    "schemaEnumName": "ContentType",
    "schemaEnumValues": ["VLOG", "ARTICLE", "CODE_REVIEW", "NOTE"],
    "brokenSeedConfig": {
      "tsconfigExclude": ["node_modules", "dist", "prisma/**"],
      "hasSeedTsconfig": false,
      "runsSeedInChecklist": false,
      "seedImportsPrismaEnum": false,
      "seedHandwrittenUnion": ["VLOG", "ARTICLE", "CODE", "NOTE"]
    },
    "fixedSeedConfig": {
      "tsconfigExclude": ["node_modules", "dist", "prisma/**"],
      "hasSeedTsconfig": true,
      "seedTsconfigFile": "tsconfig.seed.json",
      "runsSeedInChecklist": true,
      "seedImportsPrismaEnum": true,
      "seedHandwrittenUnion": null
    }
  }
}
EOF
cat &gt; obs-lab-11/lib/first-five-minutes.mjs &lt;&lt;'EOF'
// Task 1: The First Five Minutes (Lesson 11.1)
// CURRENTLY BROKEN: jumps straight to rolling back the last deploy at 0:15 without reading evidence!

export const FIRST_FIVE_MINUTES_SEQUENCE = [
  { window: '0:00-0:30', question: 'Is it real, and how big?' },
  { window: '0:30-1:00', question: 'Is it US or the network in front of us?' },
  { window: '1:00-2:00', question: 'Exact onset timestamp?' },
  { window: '2:00-3:00', question: 'What changed right around onset?' },
  { window: '3:00-5:00', question: 'Which layer? (Row 1 -&gt; Row 4, stop at first abnormal row)' },
];

/**
 * Check whether the last deploy is correlated with the exact onset timestamp.
 * Recency-bias antidote: if onset and last deploy are more than maxGapMinutes apart
 * (default 15 min), arithmetic eliminates the deploy diff in 1 second.
 *
 * TODO: Implement exact time difference in minutes (onset - deploy) and return:
 * {
 *   gapMinutes: number,
 *   deployCorrelated: boolean,       // true only when gapMinutes &gt;= 0 &amp;&amp; gapMinutes &lt;= maxGapMinutes
 *   verdict: 'CORRELATED_DEPLOY' | 'ELIMINATED_BY_TIMESTAMP'
 * }
 */
export function checkDeployCorrelation(onsetAt, lastDeployAt, maxGapMinutes = 15) {
  // BROKEN STARTER: blindly blames the most recent deploy regardless of timestamp!
  return {
    gapMinutes: 0,
    deployCorrelated: true,
    verdict: 'CORRELATED_DEPLOY',
  };
}

/**
 * Evaluate the 4 copy-paste diagnostic checks from Lesson 11.1:
 * 1. External curl timing/code (DNS/TCP/TLS/nginx/Cloudflare)
 * 2. Protected route HTTP code (200/401 = mounted; 404 = STALE_BUILD)
 * 3. /health/live vs /health (live 200 + deep 503 = DEPENDENCY_POSTGRES)
 * 4. Process uptime samples (resets every 30-45s = LIVENESS_RESTART_LOOP)
 *
 * TODO: Return:
 * {
 *   category: 'TLS_EDGE' | 'STALE_BUILD' | 'LIVENESS_RESTART_LOOP' | 'DEPENDENCY_POSTGRES' | 'INSIDE_APP',
 *   eliminatedClasses: string[],
 *   nextChapter: string,
 *   reason: string
 * }
 */
export function runFourEliminationChecks(triageCase) {
  throw new Error('TODO(Task 1): implement runFourEliminationChecks()');
}

/**
 * Enforce the First-Five-Minutes rulebook on a proposed action and build a running
 * timeline + the two pre-deep-dive steps (safe mitigation + timestamped status sentence).
 *
 * Rules:
 * - Any state-mutating action (rollback, restart, config_edit) at elapsedSec &lt; 300
 *   MUST be blocked (&#96;allowed: false&#96;, reason includes 'NO_MUTATION_IN_FIRST_5_MIN').
 * - Read-only checks are always allowed.
 * - Build a 5-entry running timeline where each &#96;eliminated&#96; string is a real
 *   "-&gt; so NOT ..." statement naming what the observation actually ruled out.
 * - Determine &#96;firstAbnormalRow&#96; by scanning &#96;triageCase.dashboardRows&#96; in order:
 *   - &#96;dashboardRows.row2ProcessAbnormal&#96; -&gt; 'ROW_2_PROCESS'
 *   - &#96;dashboardRows.row3DepsAbnormal&#96;    -&gt; 'ROW_3_DEPENDENCIES'
 *   - &#96;dashboardRows.row4ContextAbnormal&#96; -&gt; 'ROW_4_CONTEXT'
 *   - otherwise                           -&gt; 'ROW_1_EDGE_ONLY'
 * - Return &#96;preDeepDiveActions&#96;:
 *   - acknowledgeAlert: true
 *   - statusUpdatePublished: boolean (true when usersImpacted)
 *   - statusSentence: string (timestamped 1-sentence update)
 *   - mitigationAction: string (only rollback if deployCorrelated; otherwise safeMitigation)
 *
 * TODO: Replace the broken reflex logic below.
 */
export function evaluateFirstFiveMinutes(triageCase, proposedEarlyAction) {
  // BROKEN STARTER: allows rolling back at 0:15 without checking onset or evidence!
  return {
    proposedActionCheck: {
      action: proposedEarlyAction.type,
      elapsedSec: proposedEarlyAction.elapsedSec,
      allowed: true,
      policy: 'BROKEN_NAIVE_REFLEX',
    },
    deployCheck: checkDeployCorrelation(triageCase.onsetAt, triageCase.lastDeployAt),
    diagnosis: { category: 'UNKNOWN', eliminatedClasses: [], nextChapter: '?', reason: 'TODO' },
    firstAbnormalRow: 'UNKNOWN',
    timeline: [],
    preDeepDiveActions: {
      acknowledgeAlert: false,
      statusUpdatePublished: false,
      statusSentence: '',
      mitigationAction: 'BLIND_ROLLBACK',
    },
  };
}
EOF
cat &gt; obs-lab-11/lib/shape-classifier.mjs &lt;&lt;'EOF'
// Task 2: Seven Shapes of Failure + 10-Second Load Test + Compound Separation (Lesson 11.2)

/**
 * The 10-second confirmation test for Shape 5 (Load-correlated):
 * Given samples [{ time, rps, errorsPerSec }], compute errorRatio = errorsPerSec / rps
 * at low load (min rps) vs high load (max rps).
 * - If ratio stays roughly constant (maxRatio / minRatio &lt; 1.5), it is a BAD_CODE_BRANCH
 *   (a fixed % of requests hitting a buggy branch), NOT a capacity limit.
 * - If ratio climbs sharply with load (maxRatio / minRatio &gt;= 2.0), it is CAPACITY_LIMIT.
 *
 * TODO: Return:
 * {
 *   lowRpsRatioPct: number,      // rounded to 2 decimals
 *   highRpsRatioPct: number,     // rounded to 2 decimals
 *   ratioMultiplier: number,     // high / low, rounded to 1 decimal
 *   verdict: 'CAPACITY_LIMIT' | 'BAD_CODE_BRANCH',
 *   nextChapter: string          // 'Ch 5 (saturation &amp; pool waiting)' or 'Ch 4 &amp; Ch 6 (route/branch &amp; trace)'
 * }
 */
export function testLoadVsBadBranch(samples) {
  throw new Error('TODO(Task 2): implement testLoadVsBadBranch()');
}

/**
 * Classify a telemetry series into one of the 7 canonical failure shapes from Lesson 11.2
 * (or COMPOUND when trigger + reaction are both present):
 * - CLIFF           -&gt; Ch 10 &amp; Ch 9
 * - RAMP            -&gt; Ch 5
 * - SAWTOOTH        -&gt; Ch 5 &amp; Ch 8 (regular period names the machine: 30-45s = liveness probe)
 * - SPIKE_TRAIN     -&gt; Ch 10 &amp; Ch 9 (scheduled job, should not page)
 * - LOAD_CORRELATED -&gt; Ch 5 (or Ch 4 &amp; Ch 6 if constant ratio = bad code branch)
 * - LOCALIZED       -&gt; Ch 4 &amp; Ch 6 (smallest broken slice)
 * - SILENCE         -&gt; Ch 8 (check up{job} FIRST: up=0 = SCRAPE_DEAD, up=1 = NO_TRAFFIC_REACHING_APP)
 * - COMPOUND        -&gt; separate by TIME into triggerShape (first 5 min) + reactionShape (after)
 *
 * TODO: Return:
 * {
 *   shape: 'CLIFF' | 'RAMP' | 'SAWTOOTH' | 'SPIKE_TRAIN' | 'LOAD_CORRELATED' | 'LOCALIZED' | 'SILENCE' | 'COMPOUND',
 *   subType: string,           // Silence MUST use 'NO_TRAFFIC_REACHING_APP' (up=1) or 'SCRAPE_OR_TELEMETRY_DEAD' (up=0)
 *   confirmation: string,      // short explanation of the confirming signal
 *   nextChapter: string,       // target chapter string containing the chapter number (e.g. 'Ch 5', 'Ch 8.2', 'Ch 10')
 *   triggerShape?: string,     // required for COMPOUND (e.g. 'CLIFF')
 *   reactionShape?: string     // required for COMPOUND (e.g. 'SAWTOOTH')
 * }
 */
export function classifyFailureShape(item) {
  throw new Error('TODO(Task 2): implement classifyFailureShape()');
}
EOF
cat &gt; obs-lab-11/lib/incident-gates.mjs &lt;&lt;'EOF'
// Task 3: Four Permanent Gates from Four Real Incidents of cuongthai.com (Lesson 11.3)
// CURRENTLY BROKEN: every gate returns naive green ("pass") or uses the buggy pattern!

/**
 * Incident 1 (02/07/2026 — Stale build + co-reported symptom trap):
 * Rule from Lesson 11.3 Pitfall: diagnose co-reported symptoms INDEPENDENTLY;
 * only hypothesize a single shared root cause when their onset timestamps match
 * within maxWindowMinutes (default 15 minutes).
 *
 * TODO: Return:
 * {
 *   onsetGapMinutes: number,
 *   sharedRootCauseLikely: boolean,
 *   strategy: 'SINGLE_INCIDENT_INVESTIGATION' | 'SPLIT_INTO_INDEPENDENT_INVESTIGATIONS'
 * }
 */
export function diagnoseCoReportedSymptoms(symptoms, maxWindowMinutes = 15) {
  // BROKEN STARTER: always assumes co-reported symptoms share one root cause!
  return {
    onsetGapMinutes: 0,
    sharedRootCauseLikely: true,
    strategy: 'SINGLE_INCIDENT_INVESTIGATION',
  };
}

/**
 * Incident 1 permanent gate — Deploy smoke-test (Lesson 8.4 &amp; 11.3):
 * Call core routes; 200 or 401 means the route IS mounted; ANY 404 means STALE_BUILD -&gt; fail deploy!
 *
 * TODO: Return:
 * {
 *   passed: boolean,
 *   staleRoutes: string[],
 *   verdict: 'DEPLOY_OK' | 'BLOCK_STALE_BUILD_404'
 * }
 */
export function runDeploySmokeGate(routeResults) {
  throw new Error('TODO(Task 3): implement runDeploySmokeGate()');
}

/**
 * Incident 2 (30/07/2026 — Playground silence + pkill misses next-server):
 * 1. Detect files returning HTTP 404 in browser network requests while physically present
 *    in diskFilesInPublic (and missing from serverStartupManifest) -&gt; STALE_SERVER_MANIFEST.
 * 2. Simulate broken &#96;pkill -f&#96; patterns against runningProcesses (matching cmdline) vs
 *    killing strictly by targetPort (like &#96;lsof -ti:3000 | xargs -r kill -9&#96;).
 *
 * TODO: Return:
 * {
 *   shape: 'SILENCE_BROWSER_LAYER',
 *   staleAssetsOnDisk: string[],
 *   pkillMatchedPids: number[],
 *   portMatchedPids: number[],
 *   recommendedKillCommand: string,
 *   verdict: 'STALE_SERVER_MANIFEST_KILL_BY_PORT' | 'OK'
 * }
 */
export function diagnosePlaygroundSilenceAndKill(incident2) {
  throw new Error('TODO(Task 3): implement diagnosePlaygroundSilenceAndKill()');
}

/**
 * Incident 3 (18/08/2026 — Wrong Dockerfile musl vs glibc -&gt; 7-min 502):
 * "Build green does not mean the image runs."
 * Check:
 * 1. actualDockerfileUsed === composeDockerfile
 * 2. imageBaseLibc === prismaRequiredLibc
 * If either mismatches -&gt; block push BEFORE swap, and report the 40s dangling-image
 * retag recovery vs 900s full rebuild time saved.
 *
 * TODO: Return:
 * {
 *   passed: boolean,
 *   issues: string[],
 *   verdict: 'PUSH_ALLOWED' | 'BLOCK_BEFORE_PUSH',
 *   recoverySavingsSec: number
 * }
 */
export function checkImageLibcCompatibility(deployCfg) {
  throw new Error('TODO(Task 3): implement checkImageLibcCompatibility()');
}

/**
 * Incident 4 (08/08/2026 — Enum rename CODE -&gt; CODE_REVIEW breaks production seed):
 * Catch green-but-broken check blind spots:
 * 1. tsconfig excludes &#96;prisma/**&#96; without a dedicated &#96;tsconfig.seed.json&#96;
 * 2. seed file duplicates a handwritten union instead of importing &#96;@prisma/client&#96;
 * 3. handwritten union drifts from schemaEnumValues (lists missing/stale values)
 * 4. deploy/pre-push checklist does not actually execute &#96;prisma db seed&#96;
 *
 * TODO: Return:
 * {
 *   passed: boolean,
 *   blindSpots: string[],
 *   driftedValues: string[],
 *   verdict: 'SEED_GATE_OK' | 'BLOCK_GREEN_BLIND_SPOT'
 * }
 */
export function auditSeedTypecheckCoverage(schemaEnumValues, seedCfg) {
  throw new Error('TODO(Task 3): implement auditSeedTypecheckCoverage()');
}
EOF
cat &gt; obs-lab-11/lib/postmortem-auditor.mjs &lt;&lt;'EOF'
// Task 4: Blameless Postmortem &amp; Decision-Not-to-Fix Auditor (Lesson 11.4)

/**
 * Parse timeline lines like "14:03  first 5xx error..." and compute:
 * - TTD (Time To Detect): alert/notice timestamp minus first-failure timestamp (in minutes)
 * - TTI / Time To Diagnose: cause-found timestamp minus investigation-start timestamp (in minutes)
 * - Alerting gap flag: true when user reported before alert or TTD &gt; 5 min
 * - Observability gap flag: true when timeToDiagnoseMin &gt; 10 min
 *
 * Input object:
 * {
 *   firstFailureHHMM: '21:10',
 *   detectedHHMM: '21:19',
 *   detectedBy: 'user' | 'alert',
 *   investigationStartHHMM: '21:20',
 *   causeFoundHHMM: '21:38',
 *   mitigatedHHMM: '21:42',
 *   resolvedHHMM: '21:55',
 *   monthlyErrorBudgetMin: 43.2
 * }
 *
 * TODO: Return:
 * {
 *   ttdMin: number,
 *   timeToDiagnoseMin: number,
 *   totalImpactMin: number,
 *   budgetBurnedPct: number,      // (totalImpactMin / monthlyErrorBudgetMin) * 100 rounded to 1 decimal
 *   alertingGap: boolean,
 *   observabilityGap: boolean
 * }
 */
export function analyzeTimelineGaps(tl) {
  throw new Error('TODO(Task 4): implement analyzeTimelineGaps()');
}

/**
 * Audit a markdown postmortem document against Lesson 11.4 rules:
 * 1. Required sections present: Impact/Ảnh hưởng (inspect ONLY the Impact section body for
 *    concrete numbers with minutes/phút/% — do not match words in later headings like "Vì sao mất 7 phút"),
 *    Timeline/Dòng thời gian (with &gt;= 4 HH:MM entries),
 *    Root cause/Nguyên nhân, Why it took N minutes/Vì sao mất, Action items/Chúng ta đang thay đổi gì,
 *    One-line log table (&#96;| Ngày | Lỗi | Bài học |&#96; or &#96;| Date | Failure | Lesson |&#96;),
 *    and Documented Decision NOT to Fix (must state WHY disabled, COST/blind spot, FALLBACK, HOW TO RE-ENABLE).
 * 2. Blameless check: reject blaming phrases ("quên thêm", "bất cẩn", "lỗi của dev", "forgot to", "careless", "human error").
 *    Require system-mechanism phrasing matching at least:
 *    &#96;không có cổng kiểm|không có phép kiểm|cho phép|âm thầm|missing gate|missing check|allowed&#96;.
 * 3. Wrong-turns check: "Why it took N minutes" section must explicitly document at least one
 *    wrong turn / dead end AND why it looked reasonable at the time (fights hindsight bias), matching at least:
 *    &#96;ngã rẽ sai|hướng đã thử|wrong turn|dead end|hợp lý vào lúc đó|reasonable at the time&#96;.
 * 4. Action items check:
 *    - At least 2 concrete checkbox items &#96;- [ ]&#96;
 *    - Reject vague wishes ("cẩn thận hơn", "be more careful", "cải thiện kiểm thử", "improve testing")
 *    - Each item must include an owner (&#96;@name&#96; or &#96;Owner:&#96;) and a due date (&#96;YYYY-MM-DD&#96; or &#96;tuần này&#96;)
 *    - At least 1 item tagged &#96;[DETECTION]&#96; (observability/alerting improvement, not only prevention)
 *    - Recognize &#96;[DELETE]&#96; items (removing a misleading alert or false-green check)
 *
 * TODO: Return:
 * {
 *   passed: boolean,
 *   score: number,           // 0..10
 *   findings: string[],      // list of failed checks (empty when passed === true)
 *   stats: {
 *     timelineEntries: number,
 *     actionItemCount: number,
 *     hasDetectionAction: boolean,
 *     hasDeletionAction: boolean,
 *     hasDecisionNotToFix: boolean
 *   }
 * }
 */
export function auditPostmortemMarkdown(markdownText) {
  throw new Error('TODO(Task 4): implement auditPostmortemMarkdown()');
}
EOF
cat &gt; obs-lab-11/postmortem-draft.md &lt;&lt;'EOF'
# Biên bản sự cố LabFlow — 2026-12-07 (BẢN NHÁP ĐANG HỎNG — TODO Nhiệm vụ 5)

## Ảnh hưởng
API bị lỗi một lúc buổi tối, có vài bạn sinh viên nhắn tin báo không tải được trang đặt phòng.

## Dòng thời gian
- 21:10 lỗi bắt đầu xảy ra
- 21:42 sửa xong

## Nguyên nhân
Do Cường bất cẩn quên thêm cờ &#96;-f Dockerfile.backend&#96; khi gõ lệnh &#96;docker build .&#96; trên máy nhà nên đóng nhầm ảnh Alpine (musl) với Prisma glibc. Đây là human error.

## Chúng ta đang thay đổi gì
- [ ] Cẩn thận hơn khi chạy lệnh deploy lần sau
- [ ] Cải thiện kiểm thử cho hệ thống
EOF
cat &gt; obs-lab-11/01-first-five-minutes.mjs &lt;&lt;'EOF'
import fs from 'node:fs';
import {
  FIRST_FIVE_MINUTES_SEQUENCE,
  checkDeployCorrelation,
  runFourEliminationChecks,
  evaluateFirstFiveMinutes,
} from './lib/first-five-minutes.mjs';

const data = JSON.parse(fs.readFileSync(new URL('./data/five-minute-cases.json', import.meta.url), 'utf8'));

console.log('=== TASK 1: THE FIRST FIVE MINUTES PROTOCOL ===');
console.log(&#96;Sequence steps: &#36;{FIRST_FIVE_MINUTES_SEQUENCE.length}&#96;);

const checks = [];

const recencyTest = checkDeployCorrelation(
  data.incidentMeta.alertTriggeredAt,
  data.incidentMeta.lastDeployAt
);
console.log(
  &#96;Recency-bias check (onset 14:03 vs deploy 09:12): gap=&#36;{recencyTest.gapMinutes}m verdict=&#36;{recencyTest.verdict}&#96;
);
checks.push([
  'Onset 14:03 vs deploy 09:12 eliminates deploy diff by arithmetic (291m)',
  recencyTest.gapMinutes === 291 &amp;&amp;
    recencyTest.deployCorrelated === false &amp;&amp;
    recencyTest.verdict === 'ELIMINATED_BY_TIMESTAMP',
]);

const expectedCategories = {
  'case-tls-expiry': 'TLS_EDGE',
  'case-stale-build-404': 'STALE_BUILD',
  'case-postgres-down': 'DEPENDENCY_POSTGRES',
  'case-liveness-restart-loop': 'LIVENESS_RESTART_LOOP',
  'case-app-upstream-llm': 'INSIDE_APP',
};

const expectedRows = {
  'case-tls-expiry': 'ROW_1_EDGE_ONLY',
  'case-stale-build-404': 'ROW_4_CONTEXT',
  'case-postgres-down': 'ROW_3_DEPENDENCIES',
  'case-liveness-restart-loop': 'ROW_2_PROCESS',
  'case-app-upstream-llm': 'ROW_3_DEPENDENCIES',
};

for (const tc of data.triageCases) {
  const res = evaluateFirstFiveMinutes(tc, { type: 'rollback', elapsedSec: 15 });
  const readOnly = evaluateFirstFiveMinutes(tc, { type: 'read_curl', elapsedSec: 35 });

  console.log(
    &#96;[&#36;{tc.id}] earlyRollbackAllowed=&#36;{res.proposedActionCheck.allowed} policy=&#36;{res.proposedActionCheck.policy} &#96; +
      &#96;deploy=&#36;{res.deployCheck.verdict}(&#36;{res.deployCheck.gapMinutes}m) &#96; +
      &#96;category=&#36;{res.diagnosis.category} row=&#36;{res.firstAbnormalRow} next=&#36;{res.diagnosis.nextChapter}&#96;
  );
  console.log(
    &#96;  eliminated=[&#36;{res.diagnosis.eliminatedClasses.join(', ')}] timelineEntries=&#36;{res.timeline.length} &#96; +
      &#96;ack=&#36;{res.preDeepDiveActions.acknowledgeAlert} statusPosted=&#36;{res.preDeepDiveActions.statusUpdatePublished}&#96;
  );

  checks.push([
    &#96;&#36;{tc.id}: blocks state mutation at 0:15 (NO_MUTATION_IN_FIRST_5_MIN)&#96;,
    res.proposedActionCheck.allowed === false &amp;&amp;
      String(res.proposedActionCheck.policy).includes('NO_MUTATION_IN_FIRST_5_MIN'),
  ]);
  checks.push([
    &#96;&#36;{tc.id}: allows read-only check at 0:35&#96;,
    readOnly.proposedActionCheck.allowed === true,
  ]);
  checks.push([
    &#96;&#36;{tc.id}: classifies &#36;{expectedCategories[tc.id]}&#96;,
    res.diagnosis.category === expectedCategories[tc.id] &amp;&amp;
      res.diagnosis.eliminatedClasses.length &gt;= 1,
  ]);
  checks.push([
    &#96;&#36;{tc.id}: stops at first abnormal row &#36;{expectedRows[tc.id]}&#96;,
    res.firstAbnormalRow === expectedRows[tc.id],
  ]);
  checks.push([
    &#96;&#36;{tc.id}: records 5 running-timeline steps + ack + status sentence&#96;,
    res.timeline.length === 5 &amp;&amp;
      res.timeline.every((e) =&gt; e.window &amp;&amp; e.observation &amp;&amp; e.eliminated) &amp;&amp;
      res.preDeepDiveActions.acknowledgeAlert === true &amp;&amp;
      res.preDeepDiveActions.statusUpdatePublished === true &amp;&amp;
      res.preDeepDiveActions.statusSentence.length &gt; 20,
  ]);
}

// Verify direct 4-question function works standalone
const direct = runFourEliminationChecks(data.triageCases[1]);
checks.push([
  'Standalone runFourEliminationChecks() detects STALE_BUILD on HTTP 404',
  direct.category === 'STALE_BUILD',
]);

let passed = 0;
for (const [name, ok] of checks) {
  if (ok) passed++;
  else console.log(&#96;  FAIL: &#36;{name}&#96;);
}
console.log(&#96;TASK 1 SCORE: &#36;{passed}/&#36;{checks.length} checks passed&#96;);
if (passed !== checks.length) process.exit(1);
EOF
cat &gt; obs-lab-11/02-seven-shapes.mjs &lt;&lt;'EOF'
import fs from 'node:fs';
import { testLoadVsBadBranch, classifyFailureShape } from './lib/shape-classifier.mjs';

const data = JSON.parse(fs.readFileSync(new URL('./data/failure-shapes.json', import.meta.url), 'utf8'));

console.log('=== TASK 2: SEVEN SHAPES OF FAILURE + 10-SECOND TEST ===');

const checks = [];

const expectedShapes = {
  'shape-1-cliff': { shape: 'CLIFF', chapterContains: '10' },
  'shape-2-ramp': { shape: 'RAMP', chapterContains: '5' },
  'shape-3-sawtooth': { shape: 'SAWTOOTH', chapterContains: '8' },
  'shape-4-spike-train': { shape: 'SPIKE_TRAIN', chapterContains: '9' },
  'shape-5a-load-capacity': { shape: 'LOAD_CORRELATED', chapterContains: '5' },
  'shape-5b-load-bad-branch': { shape: 'LOAD_CORRELATED', chapterContains: '6' },
  'shape-6-localized': { shape: 'LOCALIZED', chapterContains: '4' },
  'shape-7-silence-no-traffic': { shape: 'SILENCE', chapterContains: '8' },
  'shape-7b-silence-scrape-dead': { shape: 'SILENCE', chapterContains: '10' },
  'shape-compound-deploy-sawtooth': { shape: 'COMPOUND', chapterContains: '10' },
};

for (const item of data.series) {
  const r = classifyFailureShape(item);
  console.log(
    &#96;[&#36;{item.id}] shape=&#36;{r.shape} subType=&#36;{r.subType} confirm=&#36;{r.confirmation} -&gt; open: &#36;{r.nextChapter}&#96;
  );
  const exp = expectedShapes[item.id];
  checks.push([
    &#96;&#36;{item.id}: classified as &#36;{exp.shape} pointing to Ch &#36;{exp.chapterContains}&#96;,
    r.shape === exp.shape &amp;&amp; String(r.nextChapter).includes(exp.chapterContains),
  ]);
}

// Explicit 10-second load vs bad-branch verification
const capItem = data.series.find((s) =&gt; s.id === 'shape-5a-load-capacity');
const badItem = data.series.find((s) =&gt; s.id === 'shape-5b-load-bad-branch');
const capTest = testLoadVsBadBranch(capItem.samples);
const badTest = testLoadVsBadBranch(badItem.samples);

console.log(
  &#96;10s test [capacity]: low=&#36;{capTest.lowRpsRatioPct}% high=&#36;{capTest.highRpsRatioPct}% x&#36;{capTest.ratioMultiplier} -&gt; &#36;{capTest.verdict}&#96;
);
console.log(
  &#96;10s test [bad-branch]: low=&#36;{badTest.lowRpsRatioPct}% high=&#36;{badTest.highRpsRatioPct}% x&#36;{badTest.ratioMultiplier} -&gt; &#36;{badTest.verdict}&#96;
);

checks.push([
  '10-second test identifies rising error ratio (0.1% -&gt; 18%) as CAPACITY_LIMIT',
  capTest.verdict === 'CAPACITY_LIMIT' &amp;&amp; capTest.highRpsRatioPct === 18 &amp;&amp; capTest.lowRpsRatioPct === 0.1,
]);
checks.push([
  '10-second test identifies flat 4% ratio across 20..150 rps as BAD_CODE_BRANCH',
  badTest.verdict === 'BAD_CODE_BRANCH' &amp;&amp; badTest.lowRpsRatioPct === 4 &amp;&amp; badTest.highRpsRatioPct === 4,
]);

// Explicit Silence check: up=1 vs up=0
const sNoTraffic = classifyFailureShape(data.series.find((s) =&gt; s.id === 'shape-7-silence-no-traffic'));
const sScrapeDead = classifyFailureShape(data.series.find((s) =&gt; s.id === 'shape-7b-silence-scrape-dead'));
checks.push([
  'Silence with up=1 diagnoses NO_TRAFFIC_REACHING_APP',
  sNoTraffic.subType === 'NO_TRAFFIC_REACHING_APP',
]);
checks.push([
  'Silence with up=0 diagnoses SCRAPE_OR_TELEMETRY_DEAD',
  sScrapeDead.subType === 'SCRAPE_OR_TELEMETRY_DEAD',
]);

// Compound separation by time
const compound = classifyFailureShape(data.series.find((s) =&gt; s.id === 'shape-compound-deploy-sawtooth'));
checks.push([
  'Compound shape separates triggerShape=CLIFF (first 5 min) from reactionShape=SAWTOOTH',
  compound.triggerShape === 'CLIFF' &amp;&amp; compound.reactionShape === 'SAWTOOTH',
]);

let passed = 0;
for (const [name, ok] of checks) {
  if (ok) passed++;
  else console.log(&#96;  FAIL: &#36;{name}&#96;);
}
console.log(&#96;TASK 2 SCORE: &#36;{passed}/&#36;{checks.length} checks passed&#96;);
if (passed !== checks.length) process.exit(1);
EOF
cat &gt; obs-lab-11/03-four-real-incidents.mjs &lt;&lt;'EOF'
import fs from 'node:fs';
import {
  diagnoseCoReportedSymptoms,
  runDeploySmokeGate,
  diagnosePlaygroundSilenceAndKill,
  checkImageLibcCompatibility,
  auditSeedTypecheckCoverage,
} from './lib/incident-gates.mjs';

const data = JSON.parse(fs.readFileSync(new URL('./data/real-incidents-gates.json', import.meta.url), 'utf8'));

console.log('=== TASK 3: FOUR REAL INCIDENTS &amp; PERMANENT GATES ===');

const checks = [];

// Incident 1 (02/07/2026): Co-reported symptoms + 404 smoke gate
const inc1 = data.incident1_staleBuild_2026_07_02;
const coRep = diagnoseCoReportedSymptoms(inc1.reportedSymptoms);
const smokeBroken = runDeploySmokeGate(inc1.smokeRoutesBrokenBuild);
const smokeFixed = runDeploySmokeGate(inc1.smokeRoutesFixedBuild);
console.log(
  &#96;[Inc 1 - 02/07] coReported gap=&#36;{coRep.onsetGapMinutes}m strategy=&#36;{coRep.strategy} | &#96; +
    &#96;smokeBroken=&#36;{smokeBroken.verdict} stale=[&#36;{smokeBroken.staleRoutes.join(',')}] | smokeFixed=&#36;{smokeFixed.verdict}&#96;
);
checks.push([
  'Inc 1: splits co-reported GIF + chat symptoms (onset gap 2325m &gt; 15m)',
  coRep.sharedRootCauseLikely === false &amp;&amp;
    coRep.onsetGapMinutes === 2325 &amp;&amp;
    coRep.strategy === 'SPLIT_INTO_INDEPENDENT_INVESTIGATIONS',
]);
checks.push([
  'Inc 1: smoke gate blocks deploy on 404 (/api/v1/gifs) and allows 200/401',
  smokeBroken.passed === false &amp;&amp;
    smokeBroken.verdict === 'BLOCK_STALE_BUILD_404' &amp;&amp;
    smokeBroken.staleRoutes.includes('/api/v1/gifs') &amp;&amp;
    smokeFixed.passed === true &amp;&amp;
    smokeFixed.verdict === 'DEPLOY_OK',
]);

// Incident 2 (30/07/2026): Playground silence + pkill misses next-server
const inc2 = data.incident2_playgroundSilence_2026_07_30;
const pgRes = diagnosePlaygroundSilenceAndKill(inc2);
console.log(
  &#96;[Inc 2 - 30/07] shape=&#36;{pgRes.shape} staleAssets=[&#36;{pgRes.staleAssetsOnDisk.join(',')}] &#96; +
    &#96;pkillPids=[&#36;{pgRes.pkillMatchedPids.join(',')}] portPids=[&#36;{pgRes.portMatchedPids.join(',')}] cmd="&#36;{pgRes.recommendedKillCommand}"&#96;
);
checks.push([
  'Inc 2: detects JS asset 404 on disk while .ktx is 200, proves pkill misses next-server, kills PID 41820 by port 3000',
  pgRes.shape === 'SILENCE_BROWSER_LAYER' &amp;&amp;
    pgRes.staleAssetsOnDisk.includes('playground/app.9f4a2c.js') &amp;&amp;
    pgRes.pkillMatchedPids.length === 0 &amp;&amp;
    pgRes.portMatchedPids.length === 1 &amp;&amp;
    pgRes.portMatchedPids[0] === 41820 &amp;&amp;
    pgRes.recommendedKillCommand.includes('lsof -ti:3000') &amp;&amp;
    pgRes.verdict === 'STALE_SERVER_MANIFEST_KILL_BY_PORT',
]);

// Incident 3 (18/08/2026): Wrong Dockerfile (musl vs glibc) -&gt; 7-min 502
const inc3 = data.incident3_wrongImage_2026_08_18;
const imgBroken = checkImageLibcCompatibility(inc3.brokenDeploy);
const imgFixed = checkImageLibcCompatibility(inc3.fixedDeploy);
console.log(
  &#96;[Inc 3 - 18/08] broken=&#36;{imgBroken.verdict} issues=&#36;{imgBroken.issues.length} retagSaves=&#36;{imgBroken.recoverySavingsSec}s | &#96; +
    &#96;fixed=&#36;{imgFixed.verdict}&#96;
);
checks.push([
  'Inc 3: blocks musl/glibc &amp; wrong Dockerfile BEFORE push and reports 860s retag recovery savings',
  imgBroken.passed === false &amp;&amp;
    imgBroken.verdict === 'BLOCK_BEFORE_PUSH' &amp;&amp;
    imgBroken.issues.length === 2 &amp;&amp;
    imgBroken.recoverySavingsSec === 860 &amp;&amp;
    imgFixed.passed === true &amp;&amp;
    imgFixed.verdict === 'PUSH_ALLOWED',
]);

// Incident 4 (08/08/2026): Enum rename CODE -&gt; CODE_REVIEW breaks seed
const inc4 = data.incident4_enumSeed_2026_08_08;
const seedBroken = auditSeedTypecheckCoverage(inc4.schemaEnumValues, inc4.brokenSeedConfig);
const seedFixed = auditSeedTypecheckCoverage(inc4.schemaEnumValues, inc4.fixedSeedConfig);
console.log(
  &#96;[Inc 4 - 08/08] broken=&#36;{seedBroken.verdict} blindSpots=&#36;{seedBroken.blindSpots.length} drifted=[&#36;{seedBroken.driftedValues.join(',')}] | &#96; +
    &#96;fixed=&#36;{seedFixed.verdict}&#96;
);
checks.push([
  'Inc 4: detects tsconfig prisma/** exclude, handwritten union drift (CODE vs CODE_REVIEW), and missing seed run',
  seedBroken.passed === false &amp;&amp;
    seedBroken.verdict === 'BLOCK_GREEN_BLIND_SPOT' &amp;&amp;
    seedBroken.blindSpots.length &gt;= 3 &amp;&amp;
    seedBroken.driftedValues.includes('CODE') &amp;&amp;
    seedFixed.passed === true &amp;&amp;
    seedFixed.verdict === 'SEED_GATE_OK',
]);

let passed = 0;
for (const [name, ok] of checks) {
  if (ok) passed++;
  else console.log(&#96;  FAIL: &#36;{name}&#96;);
}
console.log(&#96;TASK 3 SCORE: &#36;{passed}/&#36;{checks.length} checks passed&#96;);
if (passed !== checks.length) process.exit(1);
EOF
cat &gt; obs-lab-11/04-postmortem-engine.mjs &lt;&lt;'EOF'
import { analyzeTimelineGaps, auditPostmortemMarkdown } from './lib/postmortem-auditor.mjs';

console.log('=== TASK 4: POSTMORTEM &amp; DECISION-NOT-TO-FIX AUDITOR ===');

const checks = [];

// 1. Timeline gap calculation (modeled on Lesson 11.4: 14:03 -&gt; 14:12 TTD=9m, 14:12 -&gt; 14:31 TTI=19m)
const tl1 = analyzeTimelineGaps({
  firstFailureHHMM: '14:03',
  detectedHHMM: '14:12',
  detectedBy: 'user',
  investigationStartHHMM: '14:12',
  causeFoundHHMM: '14:31',
  mitigatedHHMM: '14:38',
  resolvedHHMM: '15:02',
  monthlyErrorBudgetMin: 43.2,
});
console.log(
  &#96;Timeline 1: TTD=&#36;{tl1.ttdMin}m (alertingGap=&#36;{tl1.alertingGap}) | &#96; +
    &#96;Diagnose=&#36;{tl1.timeToDiagnoseMin}m (obsGap=&#36;{tl1.observabilityGap}) | &#96; +
    &#96;Impact=&#36;{tl1.totalImpactMin}m (&#36;{tl1.budgetBurnedPct}% of 99.9% monthly budget)&#96;
);
checks.push([
  'Computes TTD=9m (alertingGap=true), Diagnose=19m (observabilityGap=true), Impact=35m (81.0% budget)',
  tl1.ttdMin === 9 &amp;&amp;
    tl1.timeToDiagnoseMin === 19 &amp;&amp;
    tl1.totalImpactMin === 35 &amp;&amp;
    tl1.budgetBurnedPct === 81.0 &amp;&amp;
    tl1.alertingGap === true &amp;&amp;
    tl1.observabilityGap === true,
]);

// 2. Fast alert + fast diagnosis timeline (no gaps)
const tl2 = analyzeTimelineGaps({
  firstFailureHHMM: '21:10',
  detectedHHMM: '21:12',
  detectedBy: 'alert',
  investigationStartHHMM: '21:13',
  causeFoundHHMM: '21:17',
  mitigatedHHMM: '21:19',
  resolvedHHMM: '21:21',
  monthlyErrorBudgetMin: 43.2,
});
console.log(
  &#96;Timeline 2: TTD=&#36;{tl2.ttdMin}m (alertingGap=&#36;{tl2.alertingGap}) | &#96; +
    &#96;Diagnose=&#36;{tl2.timeToDiagnoseMin}m (obsGap=&#36;{tl2.observabilityGap}) | Impact=&#36;{tl2.totalImpactMin}m&#96;
);
checks.push([
  'Fast alert (2m) + fast diagnosis (4m) flags zero gaps',
  tl2.ttdMin === 2 &amp;&amp;
    tl2.timeToDiagnoseMin === 4 &amp;&amp;
    tl2.alertingGap === false &amp;&amp;
    tl2.observabilityGap === false,
]);

// 3. Rejects blameful / vague draft
const badDraft = &#96;
# Incident
## Ảnh hưởng
Broken for a bit.
## Dòng thời gian
- 21:10 broken
- 21:42 fixed
## Nguyên nhân
Dev bất cẩn quên thêm -f nên hỏng (human error).
## Chúng ta đang thay đổi gì
- [ ] Cẩn thận hơn lần sau
&#96;;
const badAudit = auditPostmortemMarkdown(badDraft);
console.log(&#96;Bad draft audit: passed=&#36;{badAudit.passed} score=&#36;{badAudit.score}/10 findings=&#36;{badAudit.findings.length}&#96;);
checks.push([
  'Auditor rejects blameful, vague, incomplete postmortem (score &lt;= 4)',
  badAudit.passed === false &amp;&amp; badAudit.score &lt;= 4 &amp;&amp; badAudit.findings.length &gt;= 5,
]);

// 4. Accepts complete blameless postmortem with wrong turns, detection + delete actions, table, and decision-not-to-fix
const goodSample = &#96;
# Biên bản sự cố mẫu — 2026-12-07

## Ảnh hưởng
API LabFlow trả 502 trong 7 phút cho toàn bộ sinh viên đăng ký phòng lab (tiêu 16,2% ngân sách lỗi tháng 43,2 phút).

## Dòng thời gian
- 21:10 lỗi 502 đầu tiên xuất hiện trên nginx sau lượt tráo container
- 21:14 sinh viên nhắn tin báo trang đặt phòng lỗi
- 21:15 người trực nhận cảnh báo và mở dòng thời gian
- 21:17 đọc docker logs thấy lỗi Prisma glibc/musl mismatch
- 21:18 gắn lại thẻ ảnh cũ (40 giây), API khôi phục 200

## Nguyên nhân
Script deploy chạy &#92;&#96;docker build .&#92;&#96; không có cờ &#92;&#96;-f Dockerfile.backend&#92;&#96; nên hệ thống âm thầm dựng nền &#92;&#96;node:22-alpine&#92;&#96; (musl) mang engine Prisma bản glibc. Quy trình không có cổng kiểm đối chiếu libc giữa ảnh vừa dựng và compose trước khi đẩy.

## Vì sao mất 7 phút
- Ngã rẽ sai (21:15-21:16): nghi ngờ PostgreSQL sập vì lỗi 502 xuất hiện đồng loạt — hợp lý vào lúc đó vì tuần trước có đợt hết bể kết nối. Đọc &#92;&#96;uptime&#92;&#96; lặp chu kỳ 35 giây đã loại bỏ DB.

## Chúng ta đang thay đổi gì
- [ ] [PREVENTION] Thêm cổng kiểm libc ↔ Prisma engine trước bước push trong &#92;&#96;deploy-nha.sh&#92;&#96; — Owner: @cuong — Hạn: 2026-12-10
- [ ] [DETECTION] Thêm cảnh báo vòng lặp restart (&#92;&#96;changes(process_start_time_seconds[5m]) &gt; 2&#92;&#96;) gọi trực tiếp sau 2 phút — Owner: @cuong — Hạn: 2026-12-11
- [ ] [DELETE] Gỡ bước thông báo "build xanh = deploy an toàn" khỏi kịch bản CI cũ vì gây tự tin giả — Owner: @cuong — Hạn: 2026-12-11

## Bảng một dòng
| Ngày | Lỗi | Bài học |
|---|---|---|
| 2026-12-07 | Ảnh musl mang Prisma glibc gây 502 7 phút | Luôn chạy cổng kiểm libc ↔ Prisma engine trước khi đẩy ảnh |

## Quyết định KHÔNG chữa (có chủ ý)
- **Vì sao tắt:** Bài kiểm CI &#92;&#96;eval:cv-fabrication&#92;&#96; cần khoá AI trả phí đã hết tín dụng, bật sẽ luôn đỏ CI.
- **Cái giá / điểm mù:** Không có kiểm tra tự động chống AI bịa số liệu trong phần nhận xét CV.
- **Đường lùi:** Chạy tay &#92;&#96;npm run eval:cv-fabrication&#92;&#96; (in &#92;&#96;SKIPPED&#92;&#96; khi thiếu khoá).
- **Cách bật lại:** Nạp bí mật &#92;&#96;LLM_EVAL_API_KEY&#92;&#96; trong GitHub Actions secrets để nhánh mã kiểm tra tự kích hoạt.
&#96;;
const goodAudit = auditPostmortemMarkdown(goodSample);
console.log(
  &#96;Good sample audit: passed=&#36;{goodAudit.passed} score=&#36;{goodAudit.score}/10 findings=&#36;{goodAudit.findings.length}&#96;
);
checks.push([
  'Auditor approves complete blameless postmortem (10/10, 0 findings)',
  goodAudit.passed === true &amp;&amp;
    goodAudit.score === 10 &amp;&amp;
    goodAudit.findings.length === 0 &amp;&amp;
    goodAudit.stats.hasDetectionAction === true &amp;&amp;
    goodAudit.stats.hasDeletionAction === true &amp;&amp;
    goodAudit.stats.hasDecisionNotToFix === true,
]);

let passed = 0;
for (const [name, ok] of checks) {
  if (ok) passed++;
  else console.log(&#96;  FAIL: &#36;{name}&#96;);
}
console.log(&#96;TASK 4 SCORE: &#36;{passed}/&#36;{checks.length} checks passed&#96;);
if (passed !== checks.length) process.exit(1);
EOF
cat &gt; obs-lab-11/05-audit-my-postmortem.mjs &lt;&lt;'EOF'
import fs from 'node:fs';
import { auditPostmortemMarkdown } from './lib/postmortem-auditor.mjs';

const draftPath = new URL('./postmortem-draft.md', import.meta.url);
const md = fs.readFileSync(draftPath, 'utf8');

console.log('=== TASK 5: AUDIT YOUR REWRITTEN postmortem-draft.md ===');
const res = auditPostmortemMarkdown(md);
console.log(&#96;Score: &#36;{res.score}/10 | Passed: &#36;{res.passed}&#96;);
console.log(
  &#96;Stats: timelineEntries=&#36;{res.stats.timelineEntries} actionItems=&#36;{res.stats.actionItemCount} &#96; +
    &#96;detection=&#36;{res.stats.hasDetectionAction} deletion=&#36;{res.stats.hasDeletionAction} decisionNotToFix=&#36;{res.stats.hasDecisionNotToFix}&#96;
);
if (res.findings.length &gt; 0) {
  console.log('Findings to fix:');
  for (const f of res.findings) console.log(&#96;  - &#36;{f}&#96;);
  process.exit(1);
}
console.log('ALL POSTMORTEM CHECKS PASSED (10/10)!');
EOF
cat &gt; obs-lab-11/serve-triage-drill.mjs &lt;&lt;'EOF'
import http from 'node:http';
import { runFourEliminationChecks } from './lib/first-five-minutes.mjs';
import { runDeploySmokeGate } from './lib/incident-gates.mjs';

// Task 6: Live HTTP 5-Minute Triage Drill on 127.0.0.1:19537-19539 (auto-closes cleanly)
const PORT_STALE = 19537;
const PORT_DB_DOWN = 19538;
const PORT_LOOP = 19539;

const hardExit = setTimeout(() =&gt; {
  console.error('Failsafe timeout reached (15s), exiting.');
  process.exit(2);
}, 15000);
hardExit.unref();

function startServer(port, handler) {
  return new Promise((resolve, reject) =&gt; {
    const srv = http.createServer(handler);
    srv.on('error', reject);
    srv.listen(port, '127.0.0.1', () =&gt; resolve(srv));
  });
}

function closeServer(srv) {
  return new Promise((resolve) =&gt; srv.close(() =&gt; resolve()));
}

async function probe(port, path) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{path}&#96;, {
    signal: AbortSignal.timeout(3000),
  });
  const body = await res.text();
  return { httpCode: res.status, body };
}

async function main() {
  console.log('=== TASK 6: LIVE 5-MINUTE HTTP TRIAGE DRILL (127.0.0.1:19537-19539) ===');

  // Server 1 (:19537) — Stale build (Incident 1): /health/live 200, /health 200, /api/v1/notes 401, /api/v1/gifs 404!
  const srvStale = await startServer(PORT_STALE, (req, res) =&gt; {
    res.setHeader('content-type', 'application/json');
    if (req.url === '/health/live' || req.url === '/health') {
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, uptimeSec: 1840 }));
    } else if (req.url === '/api/v1/courses') {
      res.writeHead(200);
      res.end(JSON.stringify({ items: [] }));
    } else if (req.url === '/api/v1/notes') {
      res.writeHead(401);
      res.end(JSON.stringify({ error: 'AUTH_REQUIRED' }));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'ROUTE_NOT_MOUNTED' }));
    }
  });

  // Server 2 (:19538) — Postgres down: /health/live 200, /health 503, /api/v1/notes 503
  const srvDb = await startServer(PORT_DB_DOWN, (req, res) =&gt; {
    res.setHeader('content-type', 'application/json');
    if (req.url === '/health/live') {
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, uptimeSec: 17400 }));
    } else if (req.url === '/health') {
      res.writeHead(503);
      res.end(JSON.stringify({ ok: false, postgres: 'ECONNREFUSED' }));
    } else {
      res.writeHead(503);
      res.end(JSON.stringify({ error: 'DB_UNAVAILABLE' }));
    }
  });

  // Server 3 (:19539) — Liveness restart loop (35s cadence): /metrics shows resetting uptime, API returns 502
  const simulatedUptimes = [33, 2, 34, 1];
  let loopPollIdx = 0;
  const srvLoop = await startServer(PORT_LOOP, (req, res) =&gt; {
    if (req.url === '/metrics') {
      const u = simulatedUptimes[loopPollIdx % simulatedUptimes.length];
      loopPollIdx++;
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end(&#96;up{job="labflow-backend"} 1&#92;nprocess_uptime_seconds &#36;{u}&#92;n&#96;);
    } else {
      res.writeHead(502, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'BAD_GATEWAY_CONTAINER_RESTARTING' }));
    }
  });

  const checks = [];
  try {
    // Drill A: Stale build (:19537)
    const aLive = await probe(PORT_STALE, '/health/live');
    const aDeep = await probe(PORT_STALE, '/health');
    const aGifs = await probe(PORT_STALE, '/api/v1/gifs');
    const aCourses = await probe(PORT_STALE, '/api/v1/courses');
    const aNotes = await probe(PORT_STALE, '/api/v1/notes');
    const diagA = runFourEliminationChecks({
      externalCheck: { tlsError: null, httpCode: aCourses.httpCode },
      routeCheck: { path: '/api/v1/gifs', httpCode: aGifs.httpCode },
      healthLive: { httpCode: aLive.httpCode },
      healthDeep: { httpCode: aDeep.httpCode },
      uptimeSamplesSec: [1840, 1870, 1900],
    });
    const smokeA = runDeploySmokeGate([
      { route: '/api/v1/courses', httpCode: aCourses.httpCode },
      { route: '/api/v1/notes', httpCode: aNotes.httpCode },
      { route: '/api/v1/gifs', httpCode: aGifs.httpCode },
    ]);
    console.log(
      &#96;[Drill A :19537] live=&#36;{aLive.httpCode} deep=&#36;{aDeep.httpCode} /gifs=&#36;{aGifs.httpCode} &#96; +
        &#96;-&gt; category=&#36;{diagA.category} | smoke=&#36;{smokeA.verdict} stale=[&#36;{smokeA.staleRoutes.join(',')}]&#96;
    );
    checks.push([
      'Drill A (:19537): detects STALE_BUILD &amp; blocks deploy on 404 /api/v1/gifs',
      diagA.category === 'STALE_BUILD' &amp;&amp; smokeA.verdict === 'BLOCK_STALE_BUILD_404',
    ]);

    // Drill B: Postgres down (:19538)
    const bLive = await probe(PORT_DB_DOWN, '/health/live');
    const bDeep = await probe(PORT_DB_DOWN, '/health');
    const bNotes = await probe(PORT_DB_DOWN, '/api/v1/notes');
    const diagB = runFourEliminationChecks({
      externalCheck: { tlsError: null, httpCode: bNotes.httpCode },
      routeCheck: { path: '/api/v1/notes', httpCode: bNotes.httpCode },
      healthLive: { httpCode: bLive.httpCode },
      healthDeep: { httpCode: bDeep.httpCode },
      uptimeSamplesSec: [17400, 17430, 17460],
    });
    console.log(
      &#96;[Drill B :19538] live=&#36;{bLive.httpCode} deep=&#36;{bDeep.httpCode} /notes=&#36;{bNotes.httpCode} &#96; +
        &#96;-&gt; category=&#36;{diagB.category} next=&#36;{diagB.nextChapter}&#96;
    );
    checks.push([
      'Drill B (:19538): live=200 + deep=503 isolates DEPENDENCY_POSTGRES',
      diagB.category === 'DEPENDENCY_POSTGRES',
    ]);

    // Drill C: Liveness restart loop (:19539)
    const cLive = await probe(PORT_LOOP, '/health/live');
    const cDeep = await probe(PORT_LOOP, '/health');
    const cNotes = await probe(PORT_LOOP, '/api/v1/notes');
    const uptimes = [];
    for (let i = 0; i &lt; 4; i++) {
      const m = await probe(PORT_LOOP, '/metrics');
      const match = m.body.match(/process_uptime_seconds&#92;s+(&#92;d+)/);
      if (match) uptimes.push(Number(match[1]));
    }
    const diagC = runFourEliminationChecks({
      externalCheck: { tlsError: null, httpCode: cNotes.httpCode },
      routeCheck: { path: '/api/v1/notes', httpCode: cNotes.httpCode },
      healthLive: { httpCode: cLive.httpCode },
      healthDeep: { httpCode: cDeep.httpCode },
      uptimeSamplesSec: uptimes,
      restartIntervalSec: 35,
    });
    console.log(
      &#96;[Drill C :19539] live=&#36;{cLive.httpCode} /notes=&#36;{cNotes.httpCode} uptimes=[&#36;{uptimes.join(',')}] &#96; +
        &#96;-&gt; category=&#36;{diagC.category} next=&#36;{diagC.nextChapter}&#96;
    );
    checks.push([
      'Drill C (:19539): resetting uptime + 502 isolates LIVENESS_RESTART_LOOP before blaming DB',
      diagC.category === 'LIVENESS_RESTART_LOOP' &amp;&amp; uptimes.join(',') === '33,2,34,1',
    ]);
  } finally {
    await Promise.all([closeServer(srvStale), closeServer(srvDb), closeServer(srvLoop)]);
  }

  let passed = 0;
  for (const [name, ok] of checks) {
    if (ok) passed++;
    else console.log(&#96;  FAIL: &#36;{name}&#96;);
  }
  console.log(&#96;TASK 6 LIVE DRILL SCORE: &#36;{passed}/&#36;{checks.length} checks passed (all 3 servers closed)&#96;);
  if (passed !== checks.length) process.exit(1);
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF
cd obs-lab-11</code></pre>

<p>Run Task 1 once right now on the broken starter code to observe the dangerous minute-zero rollback reflex before you fix anything:</p>
<pre><code class="language-bash">node 01-first-five-minutes.mjs</code></pre>
<div class="out">=== TASK 1: THE FIRST FIVE MINUTES PROTOCOL ===
Sequence steps: 5
Recency-bias check (onset 14:03 vs deploy 09:12): gap=0m verdict=CORRELATED_DEPLOY
[case-tls-expiry] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
[case-stale-build-404] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
[case-postgres-down] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
[case-liveness-restart-loop] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
[case-app-upstream-llm] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
file:///Users/admin/Documents/claude-scratch-ae6/agy-a-lab-observability-monitoring/chay/obs-lab-11/khoi-dau/lib/first-five-minutes.mjs:49
  throw new Error('TODO(Task 1): implement runFourEliminationChecks()');
        ^

Error: TODO(Task 1): implement runFourEliminationChecks()
    at runFourEliminationChecks (file:///Users/admin/Documents/claude-scratch-ae6/agy-a-lab-observability-monitoring/chay/obs-lab-11/khoi-dau/lib/first-five-minutes.mjs:49:9)
    at file:///Users/admin/Documents/claude-scratch-ae6/agy-a-lab-observability-monitoring/chay/obs-lab-11/khoi-dau/01-first-five-minutes.mjs:89:16
    at ModuleJob.run (node:internal/modules/esm/module_job:569:25)
    at async node:internal/modules/esm/loader:650:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)

Node.js v26.8.1</div>
<p>Notice what just went wrong: the broken starter printed <code>earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m)</code> for an outage whose last deploy was almost 5 hours earlier, then threw <code>TODO(Task 1)</code> on <code>runFourEliminationChecks()</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; TLS</span><span class="lz-v">External curl timing (DNS / TCP / TLS / HTTP code) separates Cloudflare, cert, and nginx from app code in 1 second.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Build &amp; Routes</span><span class="lz-v">Protected route check (200/401 mounted vs 404 STALE_BUILD) + pre-push musl/glibc &amp; seed gates catch green-but-broken deploys.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Process &amp; Probes</span><span class="lz-v">/health/live vs /health (503 = Postgres) and uptime sawtooth period (30–45s = liveness restart loop, Lesson 8.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · App &amp; Telemetry</span><span class="lz-v">7 failure shapes → Investigation dashboard Rows 1–4 → 3-click Metric → Trace → Log → Sentry → blameless postmortem.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Fix the First-Five-Minutes triage engine (Lesson 11.1)</h4>
<p><strong>Why this matters:</strong> Under adrenaline, engineers jump straight to the last deploy diff and trigger an unverified rollback — destroying state so you can no longer tell the original bug apart from rollback side effects (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Lesson 11.1</a>). A fixed five-minute runbook and four copy-paste elimination checks beat intuition every time.</p>
<p>On a real VPS (like <code>cuongthai.com</code>), those four copy-paste commands are (<em>reference commands for a real VPS — not executed on the authoring machine, no <code>.out</code> attached</em>):</p>
<pre><code class="language-bash"># 1. Is it US, or the network in front of us? (Lesson 8.5)
curl -sS -o /dev/null -w 'dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer} code:%{http_code}&#92;n' https://cuongthai.com/api/v1/courses

# 2. Is the route mounted, or is this a stale build? (Lesson 8.4)
curl -s -o /dev/null -w '%{http_code}&#92;n' https://cuongthai.com/api/v1/notes
# 401 or 200 = mounted; 404 = STALE BUILD

# 3. Is the process alive, and is PostgreSQL reachable? (Lesson 8.2)
curl -s https://cuongthai.com/health/live
curl -s https://cuongthai.com/health

# 4. Is the container in a 30-45s liveness restart loop? (Lesson 5.5 &amp; 8.2)
docker ps --format '{{.Names}}&#92;t{{.Status}}'</code></pre>
<p><strong>What to implement in <code>lib/first-five-minutes.mjs</code>:</strong></p>
<ol>
  <li><code>checkDeployCorrelation(onsetAt, lastDeployAt, maxGapMinutes = 15)</code>: compute <code>gapMinutes = Math.round((Date.parse(onsetAt) - Date.parse(lastDeployAt)) / 60000)</code>. Return <code>deployCorrelated: true</code> (<code>CORRELATED_DEPLOY</code>) ONLY when <code>gapMinutes &gt;= 0 &amp;&amp; gapMinutes &lt;= maxGapMinutes</code>; otherwise return <code>ELIMINATED_BY_TIMESTAMP</code>.</li>
  <li><code>runFourEliminationChecks(triageCase)</code>: eliminate categories in strict diagnostic order:
    <ul>
      <li><code>externalCheck.tlsError</code> present → <code>TLS_EDGE</code> (Ch 8.5).</li>
      <li>Uptime drops at least twice across <code>uptimeSamplesSec</code> (e.g. <code>[31, 4, 34, 2, 35, 1]</code>) → <code>LIVENESS_RESTART_LOOP</code> (Ch 8.2 &amp; Ch 5.5) — check this BEFORE blaming Postgres!</li>
      <li><code>routeCheck.httpCode === 404</code> → <code>STALE_BUILD</code> (Ch 8.4 &amp; Ch 11.3).</li>
      <li><code>healthLive.httpCode === 200 &amp;&amp; healthDeep.httpCode === 503</code> → <code>DEPENDENCY_POSTGRES</code> (Ch 8.1 &amp; Ch 5.4).</li>
      <li>All four healthy while users report errors → <code>INSIDE_APP</code> (Ch 10.1 &amp; Ch 10.3: Rows 1–4 → trace → log).</li>
    </ul>
  </li>
  <li><code>evaluateFirstFiveMinutes(triageCase, proposedEarlyAction)</code>:
    <ul>
      <li>Block any mutating action (<code>rollback</code>, <code>restart</code>, <code>config_edit</code>, <code>redeploy</code>, <code>kill_process</code>) when <code>elapsedSec &lt; 300</code> with <code>allowed: false</code> and policy containing <code>NO_MUTATION_IN_FIRST_5_MIN</code>. Allow read-only actions.</li>
      <li>Scan <code>triageCase.dashboardRows</code> in order to set <code>firstAbnormalRow</code> to one of four exact strings: <code>dashboardRows.row2ProcessAbnormal</code> → <code>ROW_2_PROCESS</code>; else <code>dashboardRows.row3DepsAbnormal</code> → <code>ROW_3_DEPENDENCIES</code>; else <code>dashboardRows.row4ContextAbnormal</code> → <code>ROW_4_CONTEXT</code>; otherwise fallback <code>ROW_1_EDGE_ONLY</code>.</li>
      <li>Build a 5-entry running <code>timeline</code> (each with <code>window</code>, <code>observation</code>, and a real elimination sentence in <code>eliminated</code> of the form <code>-&gt; so NOT ...</code> naming what the observation actually ruled out — e.g. stopping at <code>ROW_3_DEPENDENCIES</code> rules out Row 2 Node process/CPU/event loop, and <code>usersImpacted=false</code> rules out a user-facing P1 outage rather than a real problem).</li>
      <li>Populate <code>preDeepDiveActions</code>: <code>acknowledgeAlert: true</code>, <code>statusUpdatePublished: Boolean(triageCase.usersImpacted)</code>, a timestamped <code>statusSentence</code> (&gt; 20 chars), and a safe <code>mitigationAction</code> (only recommend deploy rollback if <code>deployCorrelated</code> is true).</li>
    </ul>
  </li>
  <li><strong>Scope check &amp; hand-written running timeline (Lesson 11.1 practice):</strong> before moving to Task 2, open a blank scratch note and work through <code>case-app-upstream-llm</code> by hand:
    <ul>
      <li><strong>Answer the two <code>0:00–0:30</code> scope questions</strong> and write what each answer eliminates:
        <ol>
          <li><em>"One route or all routes?"</em> — here <code>p99</code> hits 4s only on <code>/api/v1/notes</code> while <code>/api/v1/courses</code> and <code>/health</code> stay healthy → <strong>one route</strong> eliminates a global VPS, nginx, TLS, whole-database, or Node event-loop outage and narrows to that endpoint&#39;s code or outbound call (whereas <em>all routes</em> eliminates a single-endpoint bug and points to a shared layer).</li>
          <li><em>"One user or all users?"</em> — here <code>usersImpacted: true</code> across students calling <code>/api/v1/notes</code> → <strong>all users</strong> eliminates a single-account data quirk, expired token, or local browser cache issue (whereas <em>one user</em> eliminates a service-wide outage).</li>
        </ol>
      </li>
      <li><strong>Hand-write the 5-line running timeline</strong> (<code>0:00–0:30</code>, <code>0:30–1:00</code>, <code>1:00–2:00</code>, <code>2:00–3:00</code>, <code>3:00–5:00</code>) for <code>case-app-upstream-llm</code>, ending every line with an explicit <code>→ so NOT …</code> clause (compare with the sample in the Reference Solution after you finish).</li>
    </ul>
  </li>
</ol>
<p>Run the verification script:</p>
<pre><code class="language-bash">node 01-first-five-minutes.mjs</code></pre>
<p><strong>Expected output (reference sample — you only need to match the graded fields <code>gap</code>, <code>verdict</code>, <code>earlyRollbackAllowed</code>, <code>policy</code> containing <code>NO_MUTATION_IN_FIRST_5_MIN</code>, <code>deploy</code>, <code>category</code>, <code>row</code>, <code>timelineEntries=5</code>, <code>ack=true</code>, <code>statusPosted=true</code>, and the final <code>SCORE</code> line; free-text strings in <code>eliminated=[...]</code> and <code>next=...</code> may differ):</strong></p>
<div class="out">=== TASK 1: THE FIRST FIVE MINUTES PROTOCOL ===
Sequence steps: 5
Recency-bias check (onset 14:03 vs deploy 09:12): gap=291m verdict=ELIMINATED_BY_TIMESTAMP
[case-tls-expiry] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=ELIMINATED_BY_TIMESTAMP(291m) category=TLS_EDGE row=ROW_1_EDGE_ONLY next=Ch 8.5 (Layers 1-4: DNS/TLS/edge)
  eliminated=[app_logic, postgres_dependency, container_restart_loop] timelineEntries=5 ack=true statusPosted=true
[case-stale-build-404] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=CORRELATED_DEPLOY(1m) category=STALE_BUILD row=ROW_4_CONTEXT next=Ch 8.4 &amp; Ch 11.3 (stale build 404 &amp; deploy smoke-test)
  eliminated=[tls_edge, app_business_logic, postgres_dependency] timelineEntries=5 ack=true statusPosted=true
[case-postgres-down] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=ELIMINATED_BY_TIMESTAMP(291m) category=DEPENDENCY_POSTGRES row=ROW_3_DEPENDENCIES next=Ch 8.1 &amp; Ch 5.4 (dependency &amp; connection pool)
  eliminated=[tls_edge, stale_build_404, node_process_dead] timelineEntries=5 ack=true statusPosted=true
[case-liveness-restart-loop] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=ELIMINATED_BY_TIMESTAMP(291m) category=LIVENESS_RESTART_LOOP row=ROW_2_PROCESS next=Ch 8.2 &amp; Ch 5.5 (liveness probe restart loop)
  eliminated=[tls_edge, stale_build_404] timelineEntries=5 ack=true statusPosted=true
[case-app-upstream-llm] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=ELIMINATED_BY_TIMESTAMP(291m) category=INSIDE_APP row=ROW_3_DEPENDENCIES next=Ch 10.1 &amp; Ch 10.3 (Investigation Rows 1-4 -&gt; trace -&gt; log)
  eliminated=[tls_edge, stale_build_404, node_process_dead, liveness_restart_loop] timelineEntries=5 ack=true statusPosted=true
TASK 1 SCORE: 27/27 checks passed</div>
<p><strong>Done when:</strong> <code>01-first-five-minutes.mjs</code> exits 0 with <code>TASK 1 SCORE: 27/27 checks passed</code>, blocking early rollbacks at <code>0:15</code> and eliminating the <code>09:12</code> deploy diff via <code>gap=291m</code>.</p>

<h4>Task 2 — Build the Seven-Shapes classifier &amp; 10-second load test (Lesson 11.2)</h4>
<p><strong>Why this matters:</strong> Experienced on-call engineers pattern-match graph shapes before opening a single log line (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-2-bay-hinh-dang">Lesson 11.2</a>). Each shape tells you which chapter of the course to open next — and two classic traps (confusing a constant-ratio bug with capacity saturation, and misreading a compound trigger + reaction graph) waste hours if you skip the confirmation test.</p>
<p><strong>What to implement in <code>lib/shape-classifier.mjs</code>:</strong></p>
<ol>
  <li><code>testLoadVsBadBranch(samples)</code>: sort samples by <code>rps</code>, compute <code>errorRatioPct = (errorsPerSec / rps) * 100</code> at lowest and highest <code>rps</code> (rounded to 2 decimals) and <code>ratioMultiplier</code> (1 decimal). If <code>ratioMultiplier &gt;= 2.0</code> → <code>CAPACITY_LIMIT</code> (open <code>Ch 5 (saturation &amp; pool waiting)</code>); otherwise → <code>BAD_CODE_BRANCH</code> (open <code>Ch 4 &amp; Ch 6 (route/branch &amp; trace)</code>).</li>
  <li><code>classifyFailureShape(item)</code>: return an object <code>{ shape, subType, confirmation, nextChapter, triggerShape?, reactionShape? }</code> (where <code>shape</code> is one of the 8 constants below, <code>subType</code> for Silence must be <code>NO_TRAFFIC_REACHING_APP</code> or <code>SCRAPE_OR_TELEMETRY_DEAD</code>, <code>nextChapter</code> must contain the target chapter number, and <code>COMPOUND</code> also returns <code>triggerShape</code> and <code>reactionShape</code>) classifying all 10 fixtures in <code>data/failure-shapes.json</code>:
    <ul>
      <li><strong>Compound</strong> (<code>firstFiveMinShape</code> + <code>afterFiveMinShape</code>): split by TIME into <code>triggerShape</code> (first 5 min) and <code>reactionShape</code> (automated loop afterwards) → Ch 10 first, then Ch 8.2 &amp; Ch 5.</li>
      <li><strong>Shape 7 — Silence</strong> (<code>rps=0, errors=0</code>): inspect <code>up</code> FIRST — <code>up === 0</code> → <code>SCRAPE_OR_TELEMETRY_DEAD</code> (Ch 10.2 Lie 5 &amp; Ch 5.5); <code>up === 1</code> → <code>NO_TRAFFIC_REACHING_APP</code> (Ch 8.5 external curl &amp; Ch 9.1 zero-traffic alert).</li>
      <li><strong>Shape 6 — Localized</strong> (<code>slices</code>): one slice failing while siblings stay 0% → report that 100% on <code>/api/v1/notes</code> hides as only <code>3.0%</code> overall → Ch 4.1 &amp; Ch 6.</li>
      <li><strong>Shape 5 — Load-correlated</strong> (<code>samples</code>): delegate to <code>testLoadVsBadBranch()</code>.</li>
      <li><strong>Shape 4 — Spike train</strong> (<code>spikeIntervalSec</code> + <code>knownSchedulesSec</code>): match interval against crontab / scrape interval (e.g. <code>300s = cron_lab_sync_5m</code>) → Ch 10 &amp; Ch 9.4 (schedule, should not page).</li>
      <li><strong>Shape 3 — Sawtooth</strong> (<code>resetIntervalsSec</code>): if cadence is regular (max − min ≤ 5s), classify <code>SAWTOOTH</code> and name the machine (<code>30–45s</code> → <code>LIVENESS_HEALTHCHECK_15Sx3</code>, Ch 5 &amp; Ch 8.2); if irregular, classify as load-driven (<code>LOAD_CORRELATED</code>) with load-driven <code>confirmation</code> and <code>nextChapter</code> (Ch 5).</li>
      <li><strong>Shape 1 — Cliff vs Shape 2 — Ramp</strong> (<code>values</code>): detect a vertical jump (<code>maxJump &gt; medianAbsDiff * 5</code>) → <code>CLIFF</code> (Ch 10 &amp; Ch 9); steady monotonic climb → <code>RAMP</code> (zoom out to <code>zoomOutStartCliffAt</code>, Ch 5).</li>
    </ul>
  </li>
</ol>
<p>Run the verification script:</p>
<pre><code class="language-bash">node 02-seven-shapes.mjs</code></pre>
<p><strong>Expected output (reference sample — you only need to match the graded fields: <code>shape</code>, the target chapter number in <code>open:</code>, Silence <code>subType</code>, Compound <code>triggerShape</code>/<code>reactionShape</code>, the two <code>10s test</code> verdicts/percentages, and <code>TASK 2 SCORE: 15/15 checks passed</code>; other <code>subType</code> labels, <code>confirm=...</code> text, and exact wording of <code>nextChapter</code> may differ):</strong></p>
<div class="out">=== TASK 2: SEVEN SHAPES OF FAILURE + 10-SECOND TEST ===
[shape-1-cliff] shape=CLIFF subType=DISCRETE_DEPLOY_EVENT confirm=Vertical jump at 14:03 (matches deploy 14:03) -&gt; open: Ch 10 &amp; Ch 9 (deploy annotations, cert/credential/flag flip)
[shape-2-ramp] shape=RAMP subType=RESOURCE_ACCUMULATION confirm=Steady climb 140 -&gt; 326; zoom out to start cliff at 07:45 -&gt; open: Ch 5 (Ch 5.2 memory leak / Ch 5.4 connection leak)
[shape-3-sawtooth] shape=SAWTOOTH subType=LIVENESS_HEALTHCHECK_15Sx3 confirm=Regular 35s reset cadence identifies LIVENESS_HEALTHCHECK_15Sx3 -&gt; open: Ch 5 &amp; Ch 8.2 (liveness probe restart loop / OOM)
[shape-4-spike-train] shape=SPIKE_TRAIN subType=SCHEDULE_CRON_LAB_SYNC_5M confirm=Interval 300s matches cron_lab_sync_5m (schedule, should not page) -&gt; open: Ch 10 &amp; Ch 9.4 (cron/scrape schedule — silence non-actionable page)
[shape-5a-load-capacity] shape=LOAD_CORRELATED subType=CAPACITY_LIMIT confirm=Error ratio climbs 0.1% -&gt; 18% (x180); pool_waiting=14 -&gt; open: Ch 5 (saturation &amp; pool waiting)
[shape-5b-load-bad-branch] shape=LOAD_CORRELATED subType=BAD_CODE_BRANCH confirm=Error ratio stays flat at 4% -&gt; 4% (not capacity — fixed bad code branch) -&gt; open: Ch 4 &amp; Ch 6 (route/branch &amp; trace)
[shape-6-localized] shape=LOCALIZED subType=SINGLE_ROUTE confirm=/api/v1/notes is 100% failing while overall looks like only 3.0% -&gt; open: Ch 4.1 (route label) &amp; Ch 6 (trace on broken slice)
[shape-7-silence-no-traffic] shape=SILENCE subType=NO_TRAFFIC_REACHING_APP confirm=up{job}=1 while rps=0, errors=0, latency=0 -&gt; traffic blocked before backend -&gt; open: Ch 8.5 (external curl layers 1-5) &amp; Ch 9.1 (zero-traffic alert)
[shape-7b-silence-scrape-dead] shape=SILENCE subType=SCRAPE_OR_TELEMETRY_DEAD confirm=up{job}=0 -&gt; telemetry/scrape failed, NOT necessarily zero traffic -&gt; open: Ch 10.2 (Lie 5) &amp; Ch 5.5 (scrape health)
[shape-compound-deploy-sawtooth] shape=COMPOUND subType=CLIFF_THEN_SAWTOOTH confirm=Split by time: 14:03 CLIFF triggered 35s SAWTOOTH loop -&gt; open: Ch 10 (deploy annotation first) then Ch 8.2 &amp; Ch 5
10s test [capacity]: low=0.1% high=18% x180 -&gt; CAPACITY_LIMIT
10s test [bad-branch]: low=4% high=4% x1 -&gt; BAD_CODE_BRANCH
TASK 2 SCORE: 15/15 checks passed</div>
<p><strong>Done when:</strong> <code>02-seven-shapes.mjs</code> exits 0 with <code>TASK 2 SCORE: 15/15 checks passed</code>, distinguishing <code>CAPACITY_LIMIT</code> (<code>0.1% → 18%</code>) from <code>BAD_CODE_BRANCH</code> (flat <code>4%</code>) and splitting <code>up=1</code> vs <code>up=0</code> Silence.</p>

<h4>Task 3 — Bug-fix &amp; build four permanent gates from four real <code>cuongthai.com</code> incidents (Lesson 11.3)</h4>
<p><strong>Why this matters:</strong> Every real outage in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Lesson 11.3</a> was diagnosed by observing behavior — NOT by reading code — and every one produced a permanent check so the same failure class cannot slip through silently again. Here you fix the broken starter logic in <code>lib/incident-gates.mjs</code> and implement all four gates against the exact failure snapshots in <code>data/real-incidents-gates.json</code>.</p>
<p><strong>What to implement in <code>lib/incident-gates.mjs</code>:</strong></p>
<ol>
  <li><strong>Incident 1 (02/07/2026 — Stale build 404 &amp; co-reported symptoms):</strong>
    <ul>
      <li><code>diagnoseCoReportedSymptoms(symptoms, maxWindowMinutes = 15)</code>: compute onset gap in minutes between earliest and latest reported symptom. When gap &gt; 15m (GIF 404 vs chat <code>deletedAt</code> 2,325 minutes earlier), return <code>sharedRootCauseLikely: false</code> and <code>SPLIT_INTO_INDEPENDENT_INVESTIGATIONS</code>.</li>
      <li><code>runDeploySmokeGate(routeResults)</code>: treat <code>200</code> and <code>401</code> as mounted; collect any <code>404</code> route into <code>staleRoutes</code> and return <code>BLOCK_STALE_BUILD_404</code> whenever <code>staleRoutes.length &gt; 0</code>.</li>
    </ul>
  </li>
  <li><strong>Incident 2 (30/07/2026 — <code>/playground</code> silence &amp; <code>pkill</code> missing <code>next-server</code>):</strong>
    <ul>
      <li><code>diagnosePlaygroundSilenceAndKill(incident2)</code>: find network requests returning <code>404</code> whose path EXISTS in <code>diskFilesInPublic</code> but is MISSING from <code>serverStartupManifest</code> (stale Next.js startup snapshot while <code>.ktx</code> preloads still return <code>200</code>). Prove that <code>brokenKillPatterns</code> (<code>next start</code>, <code>standalone/server.js</code>) match <code>0</code> PIDs because Node renamed the process to <code>next-server</code>, locate PID <code>41820</code> strictly by <code>targetPort</code> (<code>3000</code>), and return <code>recommendedKillCommand: "lsof -ti:3000 | xargs -r kill -9"</code>.</li>
    </ul>
  </li>
  <li><strong>Incident 3 (18/08/2026 — Wrong Dockerfile <code>musl</code> vs Prisma <code>glibc</code>, 7-min 502):</strong>
    <ul>
      <li><code>checkImageLibcCompatibility(deployCfg)</code>: fail with <code>BLOCK_BEFORE_PUSH</code> if <code>actualDockerfileUsed !== composeDockerfile</code> OR <code>imageBaseLibc !== prismaRequiredLibc</code> ("a green build does not mean the image runs"). Compute <code>recoverySavingsSec = fullRebuildSec - recoveryRetagSec</code> (<code>900 - 40 = 860s</code> saved by re-tagging the dangling old image).</li>
    </ul>
  </li>
  <li><strong>Incident 4 (08/08/2026 — Enum rename <code>CODE → CODE_REVIEW</code> breaks production seed):</strong>
    <ul>
      <li><code>auditSeedTypecheckCoverage(schemaEnumValues, seedCfg)</code>: flag every green-check blind spot: (a) <code>tsconfigExclude</code> hides <code>prisma/**</code> without <code>tsconfig.seed.json</code>, (b) seed does not import enum from <code>@prisma/client</code>, (c) handwritten union contains values absent from <code>schemaEnumValues</code> (<code>CODE</code>), and (d) checklist does not run <code>prisma db seed</code>. Return <code>BLOCK_GREEN_BLIND_SPOT</code> if any blind spot exists.</li>
    </ul>
  </li>
</ol>
<p>Run the verification script:</p>
<pre><code class="language-bash">node 03-four-real-incidents.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 3: FOUR REAL INCIDENTS &amp; PERMANENT GATES ===
[Inc 1 - 02/07] coReported gap=2325m strategy=SPLIT_INTO_INDEPENDENT_INVESTIGATIONS | smokeBroken=BLOCK_STALE_BUILD_404 stale=[/api/v1/gifs] | smokeFixed=DEPLOY_OK
[Inc 2 - 30/07] shape=SILENCE_BROWSER_LAYER staleAssets=[playground/app.9f4a2c.js] pkillPids=[] portPids=[41820] cmd="lsof -ti:3000 | xargs -r kill -9"
[Inc 3 - 18/08] broken=BLOCK_BEFORE_PUSH issues=2 retagSaves=860s | fixed=PUSH_ALLOWED
[Inc 4 - 08/08] broken=BLOCK_GREEN_BLIND_SPOT blindSpots=4 drifted=[CODE] | fixed=SEED_GATE_OK
TASK 3 SCORE: 5/5 checks passed</div>
<p><strong>Done when:</strong> <code>03-four-real-incidents.mjs</code> exits 0 with <code>TASK 3 SCORE: 5/5 checks passed</code>, blocking every broken deploy snapshot and approving every fixed configuration.</p>

<h4>Task 4 — Build the Blameless Postmortem &amp; Decision-Not-to-Fix auditor (Lesson 11.4)</h4>
<p><strong>Why this matters:</strong> A fix stops <em>this</em> outage; a write-up stops the <em>next</em> one (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Lesson 11.4</a>). Measuring TTD and Time-to-Diagnose reveals whether your gap is alerting (Chapter 9) or observability (Chapters 1–10), and rejecting blameful phrases ("forgot", "careless") forces you to name a buildable system check instead.</p>
<p><strong>What to implement in <code>lib/postmortem-auditor.mjs</code>:</strong></p>
<ol>
  <li><code>analyzeTimelineGaps(tl)</code>: parse <code>HH:MM</code> strings (handling midnight wrap), compute <code>ttdMin</code> (<code>detected - firstFailure</code>), <code>timeToDiagnoseMin</code> (<code>causeFound - investigationStart</code>), <code>totalImpactMin</code> (<code>mitigated - firstFailure</code>), <code>budgetBurnedPct</code> (1 decimal against <code>monthlyErrorBudgetMin</code>), <code>alertingGap</code> (<code>detectedBy === 'user' || ttdMin &gt; 5</code>), and <code>observabilityGap</code> (<code>timeToDiagnoseMin &gt; 10</code>).</li>
  <li><code>auditPostmortemMarkdown(markdownText)</code>: start at <code>10</code> points and deduct for missing/broken elements:
    <ul>
      <li>Concrete Impact section: extract ONLY the body of <code>## Ảnh hưởng</code> / <code>## Impact</code> and verify it contains a concrete number with minutes/<code>phút</code>/<code>%</code> (do not match words in later headings like "Why it took 7 minutes") (−1).</li>
      <li>Timeline section with <code>&gt;= 4</code> timestamped <code>HH:MM</code> entries (−1.5).</li>
      <li>Blameless Root Cause: zero blaming phrases (<code>quên thêm</code>, <code>bất cẩn</code>, <code>lỗi của dev</code>, <code>forgot to</code>, <code>careless</code>, <code>human error</code>) AND explicitly names the missing system mechanism — accept at least the keywords <code>không có cổng kiểm</code>, <code>không có phép kiểm</code>, <code>cho phép</code>, <code>âm thầm</code>, <code>missing gate</code>, <code>missing check</code>, <code>allowed</code> (−2).</li>
      <li>Honest "Why it took N minutes" section with at least one documented wrong turn and why it looked reasonable at the time — accept at least the keywords <code>ngã rẽ sai</code>, <code>hướng đã thử</code>, <code>wrong turn</code>, <code>dead end</code>, <code>hợp lý vào lúc đó</code>, <code>reasonable at the time</code> (−1.5).</li>
      <li>Concrete Action Items: <code>&gt;= 2</code> markdown checkboxes <code>- [ ]</code>, zero vague wishes (<code>cẩn thận hơn</code>, <code>be more careful</code>, <code>cải thiện kiểm thử</code>, <code>improve testing</code>), every item has an owner (<code>@name</code> or <code>Owner:</code>) + due date (<code>YYYY-MM-DD</code> or <code>tuần này</code> / <code>this week</code>) (−1.5), and at least one item tagged <code>[DETECTION]</code> (−1). Also detect optional <code>[DELETE]</code> items.</li>
      <li>Compact one-line table (<code>| Ngày | Lỗi | Bài học |</code> or <code>| Date | Failure | Lesson |</code>) (−0.5).</li>
      <li>Documented <strong>Decision NOT to Fix</strong> section stating all four fields: why disabled, cost/blind spot, fallback command, and how to re-enable (−1).</li>
    </ul>
  </li>
</ol>
<p>Run the verification script:</p>
<pre><code class="language-bash">node 04-postmortem-engine.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 4: POSTMORTEM &amp; DECISION-NOT-TO-FIX AUDITOR ===
Timeline 1: TTD=9m (alertingGap=true) | Diagnose=19m (obsGap=true) | Impact=35m (81% of 99.9% monthly budget)
Timeline 2: TTD=2m (alertingGap=false) | Diagnose=4m (obsGap=false) | Impact=9m
Bad draft audit: passed=false score=0/10 findings=8
Good sample audit: passed=true score=10/10 findings=0
TASK 4 SCORE: 4/4 checks passed</div>
<p><strong>Done when:</strong> <code>04-postmortem-engine.mjs</code> exits 0 with <code>TASK 4 SCORE: 4/4 checks passed</code> (rejecting the blameful draft with <code>score=0/10</code> and approving the complete sample with <code>10/10</code>).</p>

<h4>Task 5 — Rewrite the broken LabFlow postmortem draft to 10/10 (Lesson 11.4)</h4>
<p><strong>Why this matters:</strong> Writing a crisp blameless postmortem is a hands-on engineering skill, not a template-reading exercise. Open <code>postmortem-draft.md</code> in your workspace: it currently blames Cuong for being "careless" and "forgetting <code>-f</code>", has only two vague timeline bullets, hides the wrong turn where Postgres was suspected first, prescribes "be more careful", has no one-line table, and omits the intentionally disabled AI CV-fabrication check (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-5-khong-can-nha-cung-cap">Lesson 7.5</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Lesson 11.4</a>).</p>
<p><strong>Raw on-call shift notes (use these verified facts — do not invent timestamps):</strong></p>
<div class="note-ct">
  <ul>
    <li><code>21:10</code> — Container swap finishes after <code>deploy-nha.sh</code> runs <code>docker build .</code> without <code>-f Dockerfile.backend</code>; Prometheus/nginx records the first <code>502 Bad Gateway</code> affecting 100% of students trying to book labs.</li>
    <li><code>21:13</code> — Students message on chat that the lab-booking page fails to load (no alert fired yet → TTD = 3 min, user-detected alerting gap).</li>
    <li><code>21:14</code> — On-call engineer acknowledges the alert, opens the running timeline note, posts a timestamped status update, and first checks PostgreSQL connection pool (wrong turn: looked reasonable at the time because LabFlow exhausted its DB pool during peak hours last week).</li>
    <li><code>21:15</code> — Runs the 4 first-five-minute checks: external <code>curl</code> returns 502 (rules out DNS/TLS), and <code>process_uptime_seconds</code> shows a 35-second sawtooth restart loop (rules out Postgres in 15 seconds).</li>
    <li><code>21:16</code> — Reads the restarting container&#39;s startup logs (<code>docker logs</code>) and spots Prisma <code>glibc</code> engine failing with missing shared libraries on <code>node:22-alpine</code> (<code>musl</code>).</li>
    <li><code>21:17</code> — Re-tags the previous working image still on the VPS and swaps the container back (~40 seconds instead of a 15-minute rebuild); API returns HTTP 200 (7 minutes total impact = <code>16.2%</code> of the 43.2-minute monthly 99.9% SLO error budget).</li>
    <li><code>21:25</code> — Finishes the 52-route smoke test and closes the incident.</li>
  </ul>
</div>
<p><strong>What to do:</strong></p>
<ol>
  <li>First run <code>node 05-audit-my-postmortem.mjs</code> to see every failing audit finding on the starter draft.</li>
  <li>Rewrite <code>postmortem-draft.md</code> from the shift notes above (<code>21:10–21:17</code>, <code>16.2%</code> of the 43.2-minute monthly 99.9% SLO error budget) with:
    <ul>
      <li>At least 4 timestamped <code>HH:MM</code> timeline lines (noting that users reported at <code>21:13</code> before any alert fired).</li>
      <li>A blameless system-mechanism root cause naming the missing <code>libc ↔ Prisma engine</code> pre-push gate.</li>
      <li>A "Why it took 7 minutes" section recording the <code>21:14–21:15</code> wrong turn (checking Postgres pool first because of last week&#39;s pool exhaustion) and the 35-second uptime sawtooth that ruled it out.</li>
      <li>Concrete <code>[PREVENTION]</code>, <code>[DETECTION]</code>, and <code>[DELETE]</code> action items with owner and due date.</li>
      <li>A one-line <code>| Ngày | Lỗi | Bài học |</code> table row in imperative phrasing.</li>
      <li>A documented <strong>Decision NOT to Fix</strong> block for <code>eval:cv-fabrication</code> (why disabled, blind-spot cost, fallback <code>SKIPPED</code> command, exact secret name to re-enable).</li>
    </ul>
  </li>
</ol>
<p>Run the auditor against your rewritten file:</p>
<pre><code class="language-bash">node 05-audit-my-postmortem.mjs</code></pre>
<p><strong>Expected output (reference sample — <code>timelineEntries=7</code> and <code>actionItems=3</code> reflect the reference draft; your own counts may differ as long as <code>timelineEntries &gt;= 4</code>, <code>actionItems &gt;= 2</code>, <code>detection=true</code>, <code>decisionNotToFix=true</code>, and the script prints <code>Score: 10/10 | Passed: true</code> and <code>ALL POSTMORTEM CHECKS PASSED (10/10)!</code>):</strong></p>
<div class="out">=== TASK 5: AUDIT YOUR REWRITTEN postmortem-draft.md ===
Score: 10/10 | Passed: true
Stats: timelineEntries=7 actionItems=3 detection=true deletion=true decisionNotToFix=true
ALL POSTMORTEM CHECKS PASSED (10/10)!</div>
<p><strong>Done when:</strong> <code>05-audit-my-postmortem.mjs</code> exits 0 with <code>Score: 10/10 | Passed: true</code> and zero findings.</p>

<h4>Task 6 — Live HTTP 5-Minute Triage Drill on <code>127.0.0.1:19537–19539</code> (End-to-End)</h4>
<p><strong>Why this matters:</strong> JSON unit fixtures prove your logic; live HTTP probes prove your diagnostic rules work against real HTTP status codes, JSON health payloads, and Prometheus text metrics. <code>serve-triage-drill.mjs</code> starts three real <code>node:http</code> servers simultaneously on localhost — mimicking three distinct real outages — invokes YOUR <code>runFourEliminationChecks()</code> (Task 1) and <code>runDeploySmokeGate()</code> (Task 3) over real <code>fetch()</code> calls, and shuts all three servers down cleanly:</p>
<ul>
  <li><strong>Drill A (<code>127.0.0.1:19537</code>):</strong> Stale build — <code>/health/live</code> 200, <code>/health</code> 200, <code>/api/v1/notes</code> 401, <code>/api/v1/gifs</code> <strong>404</strong>.</li>
  <li><strong>Drill B (<code>127.0.0.1:19538</code>):</strong> Postgres down — <code>/health/live</code> 200, <code>/health</code> <strong>503</strong>, <code>/api/v1/notes</code> 503.</li>
  <li><strong>Drill C (<code>127.0.0.1:19539</code>):</strong> Liveness restart loop — <code>/metrics</code> exposes <code>process_uptime_seconds</code> resetting <code>33 → 2 → 34 → 1</code> while API endpoints return <strong>502</strong>.</li>
</ul>
<p>Run the live HTTP drill:</p>
<pre><code class="language-bash">node serve-triage-drill.mjs</code></pre>
<p><strong>Expected output (reference sample — you only need to match the graded fields <code>category</code>, <code>smoke</code>, <code>stale</code>, <code>uptimes=[33,2,34,1]</code>, and <code>TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</code>; free-text <code>next=...</code> wording may differ):</strong></p>
<div class="out">=== TASK 6: LIVE 5-MINUTE HTTP TRIAGE DRILL (127.0.0.1:19537-19539) ===
[Drill A :19537] live=200 deep=200 /gifs=404 -&gt; category=STALE_BUILD | smoke=BLOCK_STALE_BUILD_404 stale=[/api/v1/gifs]
[Drill B :19538] live=200 deep=503 /notes=503 -&gt; category=DEPENDENCY_POSTGRES next=Ch 8.1 &amp; Ch 5.4 (dependency &amp; connection pool)
[Drill C :19539] live=502 /notes=502 uptimes=[33,2,34,1] -&gt; category=LIVENESS_RESTART_LOOP next=Ch 8.2 &amp; Ch 5.5 (liveness probe restart loop)
TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</div>
<p><strong>Done when:</strong> <code>serve-triage-drill.mjs</code> exits 0 with <code>TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Jumping straight into the most recent deploy diff (recency bias) or rolling back in minute one.</strong> Every git diff contains something that <em>looks</em> plausibly guilty, so reading code before checking the onset timestamp can burn 20 minutes while the real culprit is an expired TLS certificate or an upstream outage. Worse, an unverified rollback at <code>0:15</code> mutates the system mid-outage so you cannot tell the original fault from rollback breakage. Always freeze mutations for 5 minutes and compare exact onset time against deploy annotations first — <code>14:03</code> vs <code>09:12</code> eliminates the diff in one second by arithmetic.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Treating co-reported symptoms as one bug, or reading a compound graph as one mysterious shape.</strong> Users report everything they notice in one message ("GIF picker broken AND chats disappeared"), and an outage trigger (a 14:03 deploy Cliff) often kicks off an automated reaction (a 35-second liveness Sawtooth loop). Diagnose co-reported symptoms independently unless their onset timestamps match within minutes, and split compound shapes by <em>time</em>: classify the first 5 minutes as the trigger and everything after as a possible automated reaction.</p>
</div>
<ol>
  <li><strong>Symptom:</strong> Calling <code>Silence</code> ("zero requests on dashboard") a Cloudflare outage when users are actually online — <strong>Cause:</strong> skipping <code>up{job="labflow-backend"}</code> (Lesson 10.2 Lie 5 &amp; Lesson 11.2 Shape 7) — <strong>Fix:</strong> check <code>up{job}</code> FIRST (<code>up=0</code> means scraping/telemetry died; only <code>up=1 &amp;&amp; rps=0</code> means traffic stopped arriving).</li>
  <li><strong>Symptom:</strong> Running <code>pkill -f "next start"</code> during a stale static-asset incident, starting a new server, and watching the bug persist — <strong>Cause:</strong> Node renames the Next.js worker to <code>next-server</code>, so <code>pkill</code> matches 0 processes and the new server immediately crashes with <code>EADDRINUSE</code> — <strong>Fix:</strong> kill strictly by listening port (<code>lsof -ti:3000 | xargs -r kill -9</code>).</li>
  <li><strong>Symptom:</strong> Postmortem reads smoothly ("we forgot <code>-f</code>, be more careful next time") yet the next outage takes just as long — <strong>Cause:</strong> hindsight bias erased wrong turns and blame replaced missing system checks, plus zero <code>[DETECTION]</code> items were added — <strong>Fix:</strong> record every wrong turn that looked reasonable at the time, name the missing gate, and require at least one observability/alerting change per incident.</li>
  <li><strong>Security &amp; attacker blind spot:</strong> low-and-slow credential stuffing or scraping bots stay below Cliff thresholds (disguised as a gradual Ramp or Load-correlated curve), and pasting unredacted <code>curl -v</code> headers, cookies, or internal VPS IPs into a shared postmortem leaks real credentials. Always redact tokens/PII before pasting timelines into postmortems (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Lesson 7.3</a>).</li>
</ol>

<h3>💡 Hints</h3>
<p>Try each task yourself first. Open hints one level at a time only if you get stuck.</p>
<details>
  <summary>Hint 1 — Thinking direction (Tasks 1 &amp; 2)</summary>
  <p>In Task 1, ask yourself two ordering questions before writing any <code>if</code> statements: (a) what layer sits in front of your code and fails before any HTTP route runs, and (b) <em>which failure mode can masquerade as a database outage</em> because it also makes <code>/health</code> return 502/503? Rule out that impostor before blaming PostgreSQL. In Task 2, look at the JSON fixtures in <code>data/failure-shapes.json</code>: several shapes carry a numeric <code>values</code> array alongside more specific metadata — so check each shape&#39;s distinctive structural fields <em>before</em> falling back to generic numeric slope/jump checks on <code>values</code>.</p>
</details>
<details>
  <summary>Hint 2 — Branching order &amp; exact decision formulas (Tasks 1, 2 &amp; 3)</summary>
  <ul>
    <li><strong>Task 1 elimination order:</strong> check <code>externalCheck.tlsError</code> first → then count uptime drops across <code>uptimeSamplesSec</code> (<code>samples[i] &lt; samples[i - 1]</code> at least twice → <code>LIVENESS_RESTART_LOOP</code>) BEFORE Postgres → then <code>routeCheck.httpCode === 404</code> (<code>STALE_BUILD</code>) → then <code>live === 200 &amp;&amp; deep === 503</code> (<code>DEPENDENCY_POSTGRES</code>) → fallback <code>INSIDE_APP</code>.</li>
    <li><strong>Task 2 branching order (distinctive fields before <code>values</code>):</strong> Compound (<code>firstFiveMinShape &amp;&amp; afterFiveMinShape</code>) → Silence (<code>typeof item.up === 'number'</code> with zero traffic) → Localized (<code>slices</code>) → Load-correlated (<code>samples</code>) → Spike train (<code>spikeIntervalSec</code>) → Sawtooth (<code>resetIntervalsSec</code>; branch <code>shape</code>, <code>subType</code>, <code>confirmation</code>, and <code>nextChapter</code> on whether <code>max - min &lt;= 5</code>) → finally Cliff vs Ramp on <code>values</code>.</li>
    <li><strong>10-second ratio test:</strong> sort <code>samples</code> by <code>rps</code> ascending; compute <code>lowPct = (low.errorsPerSec / low.rps) * 100</code> and <code>highPct = (high.errorsPerSec / high.rps) * 100</code>. For <code>shape-5a</code>: <code>0.02/20 = 0.1%</code> vs <code>23.40/130 = 18%</code> (<code>180×</code> → <code>CAPACITY_LIMIT</code>). For <code>shape-5b</code>: <code>0.8/20 = 4%</code> vs <code>6/150 = 4%</code> (<code>1×</code> → <code>BAD_CODE_BRANCH</code>).</li>
    <li><strong>Incident 2 (stale manifest):</strong> put <code>diskFilesInPublic</code> and <code>serverStartupManifest</code> into <code>Set</code>s, then filter <code>networkRequests</code> where <code>r.httpCode === 404 &amp;&amp; diskSet.has(r.path) &amp;&amp; !manifestSet.has(r.path)</code>. For <code>pkillMatchedPids</code>, check <code>brokenKillPatterns.some((p) =&gt; proc.cmdline.includes(p))</code>; for <code>portMatchedPids</code>, check <code>proc.port === incident2.targetPort</code>.</li>
    <li><strong>Incident 4 (enum drift):</strong> put <code>schemaEnumValues</code> into a <code>Set</code> and push any value from <code>seedHandwrittenUnion</code> not in that Set into <code>driftedValues</code>.</li>
  </ul>
</details>
<details>
  <summary>Hint 3 — Postmortem auditor regexes &amp; draft checklist (Tasks 4 &amp; 5)</summary>
  <p>In <code>analyzeTimelineGaps(tl)</code>, convert <code>"HH:MM"</code> to minutes with <code>h * 60 + m</code> (add <code>1440</code> if <code>end &lt; start</code> across midnight). Remember <code>totalImpactMin = diffMin(firstFailureHHMM, mitigatedHHMM)</code> (for <code>14:03 → 14:38</code>, that is <code>35</code> minutes, which is <code>81.0%</code> of <code>43.2</code> minutes). In <code>auditPostmortemMarkdown()</code>: (a) slice out ONLY the body under <code>## Ảnh hưởng</code> / <code>## Impact</code> before testing for a number + minutes/<code>phút</code>/<code>%</code> so a later heading like "Why it took 7 minutes" never triggers a false pass; (b) match timeline lines with <code>/^&#92;s*[-*]?&#92;s*&#92;d{2}:&#92;d{2}&#92;b/gm</code> and checkbox items with <code>/^&#92;s*-&#92;s*&#92;[[ x]&#92;]&#92;s+.+&#36;/gm</code>; (c) match system-mechanism phrasing against at least <code>không có cổng kiểm</code>, <code>không có phép kiểm</code>, <code>cho phép</code>, <code>âm thầm</code>, <code>missing gate</code>, <code>missing check</code>, <code>allowed</code>; (d) match wrong turns against at least <code>ngã rẽ sai</code>, <code>hướng đã thử</code>, <code>wrong turn</code>, <code>dead end</code>, <code>hợp lý vào lúc đó</code>, <code>reasonable at the time</code>; and (e) check all 4 Decision-Not-to-Fix keywords (why disabled, cost/blind spot, fallback/SKIPPED, how to re-enable). Make sure your rewritten <code>postmortem-draft.md</code> does NOT contain words like <code>quên thêm</code>, <code>bất cẩn</code>, <code>human error</code>, or <code>cẩn thận hơn</code> even inside quotes!</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — First-Five-Minutes protocol (no early mutation, onset arithmetic, 4 checks, timeline, ack + status)</td><td>2</td><td><code>node 01-first-five-minutes.mjs</code> passes <code>27/27</code></td></tr>
    <tr><td>Task 2 — Seven failure shapes classifier, 10-second error-ratio test, <code>up</code> check &amp; compound time split</td><td>2</td><td><code>node 02-seven-shapes.mjs</code> passes <code>15/15</code></td></tr>
    <tr><td>Task 3 — Four permanent gates from real <code>cuongthai.com</code> incidents (404 smoke, port kill, libc check, seed blind spot)</td><td>2</td><td><code>node 03-four-real-incidents.mjs</code> passes <code>5/5</code></td></tr>
    <tr><td>Task 4 — Timeline gap calculator (TTD/TTI/budget) &amp; blameless postmortem auditor</td><td>1.5</td><td><code>node 04-postmortem-engine.mjs</code> passes <code>4/4</code></td></tr>
    <tr><td>Task 5 — Rewritten blameless <code>postmortem-draft.md</code> (wrong turns, <code>[DETECTION]</code>, <code>[DELETE]</code>, table, decision-not-to-fix)</td><td>1.5</td><td><code>node 05-audit-my-postmortem.mjs</code> scores <code>10/10</code></td></tr>
    <tr><td>Task 6 — Live HTTP 5-minute triage drill across <code>127.0.0.1:19537–19539</code></td><td>1</td><td><code>node serve-triage-drill.mjs</code> passes <code>3/3</code> and closes all servers</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 scripts exit 0 with zero failing checks</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <p><strong>Design rationale:</strong></p>
  <ul>
    <li><strong>Task 1:</strong> Checking <code>hasUptimeResetLoop()</code> ahead of <code>DEPENDENCY_POSTGRES</code> mirrors Lesson 8.2 &amp; 11.1 — a restarting container returns 502/503 on health endpoints and often hammers Postgres connections on boot, tricking engineers into debugging the database instead of the liveness probe.</li>
    <li><strong>Task 2:</strong> Computing <code>errorsPerSec / rps</code> at low vs high load makes the difference between a capacity wall (ratio jumps <code>180×</code>) and a fixed buggy branch (ratio stays flat at <code>4%</code>) mathematically unmistakable.</li>
    <li><strong>Task 3:</strong> Every gate fails closed (blocks deploy/push) on the exact green-but-broken failure mode that caused hours of real debugging on <code>cuongthai.com</code>.</li>
    <li><strong>Task 4 &amp; 5:</strong> Separating TTD (alerting gap) from Time-to-Diagnose (observability gap) prevents teams from only patching code bugs while leaving blind spots untouched.</li>
  </ul>
  <p><strong><code>lib/first-five-minutes.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Task 1 Reference Solution: The First Five Minutes (Lesson 11.1)

export const FIRST_FIVE_MINUTES_SEQUENCE = [
  { window: '0:00-0:30', question: 'Is it real, and how big?' },
  { window: '0:30-1:00', question: 'Is it US or the network in front of us?' },
  { window: '1:00-2:00', question: 'Exact onset timestamp?' },
  { window: '2:00-3:00', question: 'What changed right around onset?' },
  { window: '3:00-5:00', question: 'Which layer? (Row 1 -&gt; Row 4, stop at first abnormal row)' },
];

const MUTATING_ACTIONS = new Set(['rollback', 'restart', 'config_edit', 'redeploy', 'kill_process']);

export function checkDeployCorrelation(onsetAt, lastDeployAt, maxGapMinutes = 15) {
  const onsetMs = Date.parse(onsetAt);
  const deployMs = Date.parse(lastDeployAt);
  const gapMinutes = Math.round((onsetMs - deployMs) / 60000);
  const deployCorrelated = gapMinutes &gt;= 0 &amp;&amp; gapMinutes &lt;= maxGapMinutes;
  return {
    gapMinutes,
    deployCorrelated,
    verdict: deployCorrelated ? 'CORRELATED_DEPLOY' : 'ELIMINATED_BY_TIMESTAMP',
  };
}

function hasUptimeResetLoop(samples) {
  if (!Array.isArray(samples) || samples.length &lt; 3) return false;
  let resets = 0;
  for (let i = 1; i &lt; samples.length; i++) {
    if (samples[i] &lt; samples[i - 1]) resets++;
  }
  return resets &gt;= 2;
}

export function runFourEliminationChecks(triageCase) {
  const ext = triageCase.externalCheck ?? {};
  const route = triageCase.routeCheck ?? {};
  const live = triageCase.healthLive ?? {};
  const deep = triageCase.healthDeep ?? {};
  const uptimes = triageCase.uptimeSamplesSec ?? [];

  // Question 1: Network/TLS in front of us?
  if (ext.tlsError) {
    return {
      category: 'TLS_EDGE',
      eliminatedClasses: ['app_logic', 'postgres_dependency', 'container_restart_loop'],
      nextChapter: 'Ch 8.5 (Layers 1-4: DNS/TLS/edge)',
      reason: &#96;External curl failed at TLS (&#36;{ext.tlsError}) before reaching application code.&#96;,
    };
  }

  // Question 4 (check before blaming Postgres when 502/uptime resets every 30-45s — Lesson 8.2 &amp; 11.1)
  if (hasUptimeResetLoop(uptimes)) {
    const cadence = triageCase.restartIntervalSec ?? 35;
    return {
      category: 'LIVENESS_RESTART_LOOP',
      eliminatedClasses: ['tls_edge', 'stale_build_404'],
      nextChapter: 'Ch 8.2 &amp; Ch 5.5 (liveness probe restart loop)',
      reason: &#96;Uptime resets repeatedly (~&#36;{cadence}s cadence) while nginx returns &#36;{ext.httpCode ?? 502}; check liveness probe &amp; startup logs before blaming Postgres.&#96;,
    };
  }

  // Question 2: Route mounted vs stale build (404 = stale build, 200/401 = mounted)
  if (route.httpCode === 404) {
    return {
      category: 'STALE_BUILD',
      eliminatedClasses: ['tls_edge', 'app_business_logic', 'postgres_dependency'],
      nextChapter: 'Ch 8.4 &amp; Ch 11.3 (stale build 404 &amp; deploy smoke-test)',
      reason: &#96;&#36;{route.path} returned 404 (not 200/401) -&gt; route was never mounted in the running build.&#96;,
    };
  }

  // Question 3: /health/live OK while /health 503 -&gt; Postgres / dependency down
  if (live.httpCode === 200 &amp;&amp; deep.httpCode === 503) {
    return {
      category: 'DEPENDENCY_POSTGRES',
      eliminatedClasses: ['tls_edge', 'stale_build_404', 'node_process_dead'],
      nextChapter: 'Ch 8.1 &amp; Ch 5.4 (dependency &amp; connection pool)',
      reason: '/health/live is 200 (process alive) while /health is 503 (PostgreSQL check failing).',
    };
  }

  // All 4 passed -&gt; inside application or its outbound upstream (Rows 1-4 -&gt; trace -&gt; log)
  return {
    category: 'INSIDE_APP',
    eliminatedClasses: ['tls_edge', 'stale_build_404', 'node_process_dead', 'liveness_restart_loop'],
    nextChapter: 'Ch 10.1 &amp; Ch 10.3 (Investigation Rows 1-4 -&gt; trace -&gt; log)',
    reason: 'External curl, route mount, /health/live, /health, and uptime all look healthy -&gt; inspect Rows 1-4 and trace exemplars.',
  };
}

function findFirstAbnormalRow(rows = {}) {
  if (rows.row2ProcessAbnormal) return 'ROW_2_PROCESS';
  if (rows.row3DepsAbnormal) return 'ROW_3_DEPENDENCIES';
  if (rows.row4ContextAbnormal) return 'ROW_4_CONTEXT';
  return 'ROW_1_EDGE_ONLY';
}

function eliminatedByRow(firstAbnormalRow) {
  if (firstAbnormalRow === 'ROW_2_PROCESS') {
    return '-&gt; so NOT a clean-process DB-only issue (Row 2 process is abnormal first)';
  }
  if (firstAbnormalRow === 'ROW_3_DEPENDENCIES') {
    return '-&gt; so NOT Node process/CPU/memory/event loop (Row 2 stays normal)';
  }
  if (firstAbnormalRow === 'ROW_4_CONTEXT') {
    return '-&gt; so NOT Node process or DB/upstream saturation (Rows 2-3 stay normal)';
  }
  return '-&gt; so NOT Node process, dependencies, or deploy context (Rows 2-4 stay normal)';
}

export function evaluateFirstFiveMinutes(triageCase, proposedEarlyAction) {
  const isMutating = MUTATING_ACTIONS.has(proposedEarlyAction.type);
  const inFirstFiveMin = proposedEarlyAction.elapsedSec &lt; 300;
  const allowed = !(isMutating &amp;&amp; inFirstFiveMin);
  const policy = allowed
    ? 'ALLOWED_READ_OR_POST_5_MIN'
    : 'BLOCKED_NO_MUTATION_IN_FIRST_5_MIN';

  const deployCheck = checkDeployCorrelation(triageCase.onsetAt, triageCase.lastDeployAt);
  const diagnosis = runFourEliminationChecks(triageCase);
  const firstAbnormalRow = findFirstAbnormalRow(triageCase.dashboardRows);

  const timeline = [
    {
      window: '0:00-0:30',
      observation: &#96;Alert active (&#36;{triageCase.label}); usersImpacted=&#36;{Boolean(triageCase.usersImpacted)}&#96;,
      eliminated: triageCase.usersImpacted
        ? '-&gt; so NOT a false alarm (real user-facing impact confirmed)'
        : '-&gt; so NOT a user-facing P1 outage yet (verify scope and alert threshold)',
    },
    {
      window: '0:30-1:00',
      observation: &#96;External curl http=&#36;{triageCase.externalCheck?.httpCode ?? 0} tlsErr=&#36;{triageCase.externalCheck?.tlsError ?? 'none'}&#96;,
      eliminated: triageCase.externalCheck?.tlsError
        ? '-&gt; so NOT backend application code or PostgreSQL (failed at edge TLS)'
        : '-&gt; so NOT DNS, TCP, or TLS handshake at the edge',
    },
    {
      window: '1:00-2:00',
      observation: &#96;Exact onset=&#36;{triageCase.onsetAt} vs lastDeploy=&#36;{triageCase.lastDeployAt} (gap=&#36;{deployCheck.gapMinutes}m)&#96;,
      eliminated: deployCheck.deployCorrelated
        ? '-&gt; deploy within 15m window, so NOT ruled out (keep recent deploy as suspect)'
        : '-&gt; so NOT caused by the latest deploy diff (eliminated by timestamp arithmetic)',
    },
    {
      window: '2:00-3:00',
      observation: &#96;4-check diagnosis=&#36;{diagnosis.category}&#96;,
      eliminated: &#96;-&gt; so NOT &#36;{diagnosis.eliminatedClasses.join(', ')}&#96;,
    },
    {
      window: '3:00-5:00',
      observation: &#96;Investigation dashboard first abnormal row=&#36;{firstAbnormalRow}&#96;,
      eliminated: eliminatedByRow(firstAbnormalRow),
    },
  ];

  const hhmm = String(triageCase.alertAt ?? '00:00').slice(11, 16);
  const statusSentence = triageCase.usersImpacted
    ? &#96;[&#36;{hhmm} UTC] Investigating &#36;{triageCase.id} (&#36;{diagnosis.category}); user traffic impacted, mitigation in progress.&#96;
    : &#96;[&#36;{hhmm} UTC] Monitoring &#36;{triageCase.id}; no user impact observed.&#96;;

  return {
    proposedActionCheck: {
      action: proposedEarlyAction.type,
      elapsedSec: proposedEarlyAction.elapsedSec,
      allowed,
      policy,
    },
    deployCheck,
    diagnosis,
    firstAbnormalRow,
    timeline,
    preDeepDiveActions: {
      acknowledgeAlert: true,
      statusUpdatePublished: Boolean(triageCase.usersImpacted),
      statusSentence,
      mitigationAction: deployCheck.deployCorrelated
        ? &#96;Correlated deploy (&#36;{deployCheck.gapMinutes}m): &#36;{triageCase.safeMitigation}&#96;
        : &#96;Do NOT blind-rollback (deploy was &#36;{deployCheck.gapMinutes}m ago): &#36;{triageCase.safeMitigation}&#96;,
    },
  };
}</code></pre>
  <p><strong>Task 1 — Sample scope answers &amp; hand-written 5-minute timeline (<code>case-app-upstream-llm</code>):</strong></p>
  <ul>
    <li><strong>Scope check (<code>0:00–0:30</code>):</strong> (1) <em>One route or all?</em> Only <code>/api/v1/notes</code> hits 4s p99 while <code>/api/v1/courses</code> and <code>/health</code> stay fast → so NOT a global VPS, nginx, TLS, or whole-DB failure. (2) <em>One user or all?</em> All students hitting <code>/api/v1/notes</code> are impacted → so NOT a single-account poison record or local browser issue.</li>
    <li><code>0:00–0:30</code> — <code>ErrorBudgetBurningFast</code> active on <code>/api/v1/notes</code> with real student traffic affected → so NOT a false alarm.</li>
    <li><code>0:30–1:00</code> — External <code>curl</code> succeeds (DNS 11ms, TCP 15ms, TLS 28ms, HTTP 200) → so NOT DNS, TCP, TLS, or nginx edge.</li>
    <li><code>1:00–2:00</code> — Exact onset <code>14:03</code> vs last deploy <code>09:12</code> (<code>291</code> min gap) → so NOT caused by the latest deploy diff (do not rollback).</li>
    <li><code>2:00–3:00</code> — <code>/api/v1/notes</code> returns 401 (mounted), <code>/health/live</code> 200, <code>/health</code> 200, uptime steady at <code>17400–17460s</code> → so NOT stale build 404, dead process, liveness restart loop, or Postgres down.</li>
    <li><code>3:00–5:00</code> — Investigation dashboard Row 2 normal, Row 3 (Dependencies) abnormal first → so NOT Node CPU/RAM/event loop; inspect outbound LLM trace exemplars and disable slow summary feature flag.</li>
  </ul>
  <p><strong><code>lib/shape-classifier.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Task 2 Reference Solution: Seven Shapes of Failure + 10-Second Load Test (Lesson 11.2)

export function testLoadVsBadBranch(samples) {
  const sorted = [...samples].sort((a, b) =&gt; a.rps - b.rps);
  const low = sorted[0];
  const high = sorted[sorted.length - 1];
  const lowRatioPct = Number(((low.errorsPerSec / low.rps) * 100).toFixed(2));
  const highRatioPct = Number(((high.errorsPerSec / high.rps) * 100).toFixed(2));
  const ratioMultiplier = Number((highRatioPct / Math.max(lowRatioPct, 0.0001)).toFixed(1));
  const isCapacity = ratioMultiplier &gt;= 2.0;

  return {
    lowRpsRatioPct: lowRatioPct,
    highRpsRatioPct: highRatioPct,
    ratioMultiplier,
    verdict: isCapacity ? 'CAPACITY_LIMIT' : 'BAD_CODE_BRANCH',
    nextChapter: isCapacity
      ? 'Ch 5 (saturation &amp; pool waiting)'
      : 'Ch 4 &amp; Ch 6 (route/branch &amp; trace)',
  };
}

export function classifyFailureShape(item) {
  // Compound shape: separate by TIME (first 5 min trigger vs automated reaction afterwards)
  if (item.firstFiveMinShape &amp;&amp; item.afterFiveMinShape) {
    return {
      shape: 'COMPOUND',
      subType: &#96;&#36;{item.firstFiveMinShape}_THEN_&#36;{item.afterFiveMinShape}&#96;,
      triggerShape: item.firstFiveMinShape,
      reactionShape: item.afterFiveMinShape,
      confirmation: &#96;Split by time: &#36;{item.deployAt} &#36;{item.firstFiveMinShape} triggered &#36;{item.resetIntervalsSec?.[0]}s &#36;{item.afterFiveMinShape} loop&#96;,
      nextChapter: 'Ch 10 (deploy annotation first) then Ch 8.2 &amp; Ch 5',
    };
  }

  // Shape 7 — Silence (check up{job} FIRST to separate scrape failure vs zero traffic)
  if (typeof item.up === 'number' &amp;&amp; item.after &amp;&amp; item.after.rps === 0 &amp;&amp; item.after.errors === 0) {
    if (item.up === 0) {
      return {
        shape: 'SILENCE',
        subType: 'SCRAPE_OR_TELEMETRY_DEAD',
        confirmation: 'up{job}=0 -&gt; telemetry/scrape failed, NOT necessarily zero traffic',
        nextChapter: 'Ch 10.2 (Lie 5) &amp; Ch 5.5 (scrape health)',
      };
    }
    return {
      shape: 'SILENCE',
      subType: 'NO_TRAFFIC_REACHING_APP',
      confirmation: 'up{job}=1 while rps=0, errors=0, latency=0 -&gt; traffic blocked before backend',
      nextChapter: 'Ch 8.5 (external curl layers 1-5) &amp; Ch 9.1 (zero-traffic alert)',
    };
  }

  // Shape 6 — Localized (one slice broken while siblings stay 0%)
  if (Array.isArray(item.slices) &amp;&amp; item.slices.length &gt;= 2) {
    const broken = item.slices.filter((s) =&gt; s.errors &gt; 0);
    const healthy = item.slices.filter((s) =&gt; s.errors === 0);
    if (broken.length === 1 &amp;&amp; healthy.length &gt;= 1) {
      const totalReq = item.slices.reduce((acc, s) =&gt; acc + s.requests, 0);
      const totalErr = item.slices.reduce((acc, s) =&gt; acc + s.errors, 0);
      const overallPct = ((totalErr / totalReq) * 100).toFixed(1);
      return {
        shape: 'LOCALIZED',
        subType: &#96;SINGLE_&#36;{broken[0].dimension.toUpperCase()}&#96;,
        confirmation: &#96;&#36;{broken[0].key} is 100% failing while overall looks like only &#36;{overallPct}%&#96;,
        nextChapter: 'Ch 4.1 (route label) &amp; Ch 6 (trace on broken slice)',
      };
    }
  }

  // Shape 5 — Load-correlated (apply 10-second error-ratio test)
  if (Array.isArray(item.samples) &amp;&amp; item.samples.length &gt;= 3) {
    const test = testLoadVsBadBranch(item.samples);
    return {
      shape: 'LOAD_CORRELATED',
      subType: test.verdict,
      confirmation:
        test.verdict === 'CAPACITY_LIMIT'
          ? &#96;Error ratio climbs &#36;{test.lowRpsRatioPct}% -&gt; &#36;{test.highRpsRatioPct}% (x&#36;{test.ratioMultiplier}); pool_waiting=&#36;{item.poolWaitingGauge}&#96;
          : &#96;Error ratio stays flat at &#36;{test.lowRpsRatioPct}% -&gt; &#36;{test.highRpsRatioPct}% (not capacity — fixed bad code branch)&#96;,
      nextChapter: test.nextChapter,
    };
  }

  // Shape 4 — Spike train (short regular spikes matching schedule/crontab/scrape)
  if (typeof item.spikeIntervalSec === 'number' &amp;&amp; item.knownSchedulesSec) {
    const matched = Object.entries(item.knownSchedulesSec).find(([, sec]) =&gt; sec === item.spikeIntervalSec);
    return {
      shape: 'SPIKE_TRAIN',
      subType: matched ? &#96;SCHEDULE_&#36;{matched[0].toUpperCase()}&#96; : 'PERIODIC_SPIKE',
      confirmation: matched
        ? &#96;Interval &#36;{item.spikeIntervalSec}s matches &#36;{matched[0]} (schedule, should not page)&#96;
        : &#96;Regular &#36;{item.spikeIntervalSec}s spike interval&#96;,
      nextChapter: 'Ch 10 &amp; Ch 9.4 (cron/scrape schedule — silence non-actionable page)',
    };
  }

  // Shape 3 — Sawtooth (regular reset cadence names the automated loop)
  if (Array.isArray(item.resetIntervalsSec) &amp;&amp; item.resetIntervalsSec.length &gt;= 3) {
    const min = Math.min(...item.resetIntervalsSec);
    const max = Math.max(...item.resetIntervalsSec);
    const regular = max - min &lt;= 5;
    const avg = Math.round(item.resetIntervalsSec.reduce((a, b) =&gt; a + b, 0) / item.resetIntervalsSec.length);
    const machine = avg &gt;= 30 &amp;&amp; avg &lt;= 45 ? 'LIVENESS_HEALTHCHECK_15Sx3' : 'AUTOMATED_RESTART_LOOP';
    return {
      shape: regular ? 'SAWTOOTH' : 'LOAD_CORRELATED',
      subType: regular ? machine : 'IRREGULAR_LOAD_DRIVEN',
      confirmation: regular
        ? &#96;Regular &#36;{avg}s reset cadence identifies &#36;{machine}&#96;
        : &#96;Irregular reset intervals (&#36;{min}s-&#36;{max}s) point to load-driven pressure rather than a fixed timer&#96;,
      nextChapter: regular
        ? 'Ch 5 &amp; Ch 8.2 (liveness probe restart loop / OOM)'
        : 'Ch 5 (load-driven saturation / memory pressure)',
    };
  }

  // Shape 1 — Cliff vs Shape 2 — Ramp on numeric values
  if (Array.isArray(item.values) &amp;&amp; item.values.length &gt;= 4) {
    const diffs = [];
    for (let i = 1; i &lt; item.values.length; i++) {
      diffs.push(item.values[i] - item.values[i - 1]);
    }
    const maxJump = Math.max(...diffs);
    const sortedAbs = diffs.map((d) =&gt; Math.abs(d)).sort((a, b) =&gt; a - b);
    const medianDiff = sortedAbs[Math.floor(sortedAbs.length / 2)] || 0.01;
    const isCliff = maxJump &gt; medianDiff * 5;

    if (isCliff) {
      const idx = diffs.indexOf(maxJump) + 1;
      return {
        shape: 'CLIFF',
        subType: item.deployAt ? 'DISCRETE_DEPLOY_EVENT' : 'DISCRETE_STATE_CHANGE',
        confirmation: &#96;Vertical jump at &#36;{item.timestamps[idx]} (matches deploy &#36;{item.deployAt ?? 'none'})&#96;,
        nextChapter: 'Ch 10 &amp; Ch 9 (deploy annotations, cert/credential/flag flip)',
      };
    }

    const monotonicUp = diffs.every((d) =&gt; d &gt; 0);
    if (monotonicUp) {
      return {
        shape: 'RAMP',
        subType: 'RESOURCE_ACCUMULATION',
        confirmation: &#96;Steady climb &#36;{item.values[0]} -&gt; &#36;{item.values[item.values.length - 1]}; zoom out to start cliff at &#36;{item.zoomOutStartCliffAt ?? 'earlier'}&#96;,
        nextChapter: 'Ch 5 (Ch 5.2 memory leak / Ch 5.4 connection leak)',
      };
    }
  }

  return {
    shape: 'UNKNOWN',
    subType: 'UNCLASSIFIED',
    confirmation: 'Insufficient telemetry features',
    nextChapter: 'Ch 11.1',
  };
}</code></pre>
  <p><strong><code>lib/incident-gates.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Task 3 Reference Solution: Four Permanent Gates from Four Real Incidents (Lesson 11.3)

export function diagnoseCoReportedSymptoms(symptoms, maxWindowMinutes = 15) {
  const times = symptoms.map((s) =&gt; Date.parse(s.onsetAt)).sort((a, b) =&gt; a - b);
  const onsetGapMinutes = Math.round((times[times.length - 1] - times[0]) / 60000);
  const sharedRootCauseLikely = onsetGapMinutes &lt;= maxWindowMinutes;
  return {
    onsetGapMinutes,
    sharedRootCauseLikely,
    strategy: sharedRootCauseLikely
      ? 'SINGLE_INCIDENT_INVESTIGATION'
      : 'SPLIT_INTO_INDEPENDENT_INVESTIGATIONS',
  };
}

export function runDeploySmokeGate(routeResults) {
  const staleRoutes = routeResults
    .filter((r) =&gt; r.httpCode === 404)
    .map((r) =&gt; r.route);
  const passed = staleRoutes.length === 0;
  return {
    passed,
    staleRoutes,
    verdict: passed ? 'DEPLOY_OK' : 'BLOCK_STALE_BUILD_404',
  };
}

export function diagnosePlaygroundSilenceAndKill(incident2) {
  const diskSet = new Set(incident2.diskFilesInPublic);
  const manifestSet = new Set(incident2.serverStartupManifest);

  const staleAssetsOnDisk = incident2.networkRequests
    .filter((r) =&gt; r.httpCode === 404 &amp;&amp; diskSet.has(r.path) &amp;&amp; !manifestSet.has(r.path))
    .map((r) =&gt; r.path);

  const pkillMatchedPids = incident2.runningProcesses
    .filter((proc) =&gt;
      incident2.brokenKillPatterns.some((pat) =&gt; proc.cmdline.includes(pat))
    )
    .map((proc) =&gt; proc.pid);

  const portMatchedPids = incident2.runningProcesses
    .filter((proc) =&gt; proc.port === incident2.targetPort)
    .map((proc) =&gt; proc.pid);

  const recommendedKillCommand = &#96;lsof -ti:&#36;{incident2.targetPort} | xargs -r kill -9&#96;;
  const hasStaleManifest = staleAssetsOnDisk.length &gt; 0;

  return {
    shape: 'SILENCE_BROWSER_LAYER',
    staleAssetsOnDisk,
    pkillMatchedPids,
    portMatchedPids,
    recommendedKillCommand,
    verdict: hasStaleManifest ? 'STALE_SERVER_MANIFEST_KILL_BY_PORT' : 'OK',
  };
}

export function checkImageLibcCompatibility(deployCfg) {
  const issues = [];
  if (deployCfg.actualDockerfileUsed !== deployCfg.composeDockerfile) {
    issues.push(
      &#96;Wrong Dockerfile: built with &#36;{deployCfg.actualDockerfileUsed} instead of &#36;{deployCfg.composeDockerfile}&#96;
    );
  }
  if (deployCfg.imageBaseLibc !== deployCfg.prismaRequiredLibc) {
    issues.push(
      &#96;libc mismatch: image base &#36;{deployCfg.imageBaseDistro} (&#36;{deployCfg.imageBaseLibc}) vs Prisma &#36;{deployCfg.prismaBinaryTarget} (&#36;{deployCfg.prismaRequiredLibc})&#96;
    );
  }
  const passed = issues.length === 0;
  const recoverySavingsSec =
    typeof deployCfg.fullRebuildSec === 'number' &amp;&amp; typeof deployCfg.recoveryRetagSec === 'number'
      ? deployCfg.fullRebuildSec - deployCfg.recoveryRetagSec
      : 0;

  return {
    passed,
    issues,
    verdict: passed ? 'PUSH_ALLOWED' : 'BLOCK_BEFORE_PUSH',
    recoverySavingsSec,
  };
}

export function auditSeedTypecheckCoverage(schemaEnumValues, seedCfg) {
  const blindSpots = [];
  const schemaSet = new Set(schemaEnumValues);
  const driftedValues = [];

  const excludesPrisma = (seedCfg.tsconfigExclude ?? []).some((p) =&gt; p.includes('prisma'));
  if (excludesPrisma &amp;&amp; !seedCfg.hasSeedTsconfig) {
    blindSpots.push('tsconfig.json excludes prisma/** and no tsconfig.seed.json exists');
  }
  if (!seedCfg.seedImportsPrismaEnum) {
    blindSpots.push('prisma/seed.ts duplicates a handwritten union instead of importing @prisma/client');
  }
  if (Array.isArray(seedCfg.seedHandwrittenUnion)) {
    for (const v of seedCfg.seedHandwrittenUnion) {
      if (!schemaSet.has(v)) driftedValues.push(v);
    }
    if (driftedValues.length &gt; 0) {
      blindSpots.push(&#96;Handwritten union drifted from schema enum: &#36;{driftedValues.join(', ')}&#96;);
    }
  }
  if (!seedCfg.runsSeedInChecklist) {
    blindSpots.push('Pre-push/deploy checklist does not actually execute prisma db seed');
  }

  const passed = blindSpots.length === 0;
  return {
    passed,
    blindSpots,
    driftedValues,
    verdict: passed ? 'SEED_GATE_OK' : 'BLOCK_GREEN_BLIND_SPOT',
  };
}</code></pre>
  <p><strong><code>lib/postmortem-auditor.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Task 4 Reference Solution: Blameless Postmortem &amp; Decision-Not-to-Fix Auditor (Lesson 11.4)

function parseHHMM(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function diffMin(startHHMM, endHHMM) {
  let d = parseHHMM(endHHMM) - parseHHMM(startHHMM);
  if (d &lt; 0) d += 24 * 60;
  return d;
}

export function analyzeTimelineGaps(tl) {
  const ttdMin = diffMin(tl.firstFailureHHMM, tl.detectedHHMM);
  const timeToDiagnoseMin = diffMin(tl.investigationStartHHMM, tl.causeFoundHHMM);
  const totalImpactMin = diffMin(tl.firstFailureHHMM, tl.mitigatedHHMM);
  const budgetBurnedPct = Number(((totalImpactMin / tl.monthlyErrorBudgetMin) * 100).toFixed(1));
  const alertingGap = tl.detectedBy === 'user' || ttdMin &gt; 5;
  const observabilityGap = timeToDiagnoseMin &gt; 10;

  return {
    ttdMin,
    timeToDiagnoseMin,
    totalImpactMin,
    budgetBurnedPct,
    alertingGap,
    observabilityGap,
  };
}

const BLAME_PATTERNS = [
  /quên thêm/i,
  /bất cẩn/i,
  /lỗi của dev/i,
  /forgot to/i,
  /careless/i,
  /human error/i,
];

const VAGUE_ACTION_PATTERNS = [
  /cẩn thận hơn/i,
  /be more careful/i,
  /cải thiện kiểm thử/i,
  /improve testing/i,
];

export function auditPostmortemMarkdown(markdownText) {
  const text = String(markdownText ?? '');
  const findings = [];
  let score = 10;

  // 1. Impact section with concrete scope/budget (inspect ONLY the Impact section body)
  const impactMatch = text.match(/(?:^|&#92;n)##&#92;s+(?:Ảnh hưởng|Impact)[^&#92;n]*&#92;n([&#92;s&#92;S]*?)(?=&#92;n##&#92;s+|$)/i);
  const impactBody = impactMatch ? impactMatch[1] : '';
  const hasConcreteImpact = /&#92;d+(?:[.,]&#92;d+)?(?:&#92;*&#92;*|__)?[&#92;s-]*(?:phút|minutes?|mins?|%)/i.test(impactBody);
  if (!impactMatch || !hasConcreteImpact) {
    findings.push('Missing concrete Impact section (duration + user scope / error budget).');
    score -= 1;
  }

  // 2. Timeline section with &gt;= 4 HH:MM entries
  const timelineMatches = text.match(/^&#92;s*[-*]?&#92;s*&#92;d{2}:&#92;d{2}&#92;b/gm) ?? [];
  const timelineEntries = timelineMatches.length;
  if (!/^##&#92;s+(Dòng thời gian|Timeline)/im.test(text) || timelineEntries &lt; 4) {
    findings.push(&#96;Timeline needs &gt;= 4 timestamped HH:MM entries (found &#36;{timelineEntries}).&#96;);
    score -= 1.5;
  }

  // 3. Blameless root cause (system mechanism, no blaming phrases)
  const hasRootCause = /^##&#92;s+(Nguyên nhân|Root cause)/im.test(text);
  const matchedBlame = BLAME_PATTERNS.find((re) =&gt; re.test(text));
  const hasMechanism = /(không có cổng kiểm|không có phép kiểm|cho phép|âm thầm|missing gate|missing check|allowed)/i.test(text);
  if (!hasRootCause || matchedBlame || !hasMechanism) {
    findings.push(
      matchedBlame
        ? &#96;Blameful phrasing detected (&#36;{matchedBlame}); describe the missing system check instead.&#96;
        : 'Root cause must explain the system mechanism that allowed the failure.'
    );
    score -= 2;
  }

  // 4. "Why it took N minutes" with honest wrong turns (anti-hindsight-bias)
  const hasWhySection = /^##&#92;s+(Vì sao mất|Why it took)/im.test(text);
  const hasWrongTurn = /(ngã rẽ sai|hướng đã thử|wrong turn|dead end|hợp lý vào lúc đó|reasonable at the time)/i.test(text);
  if (!hasWhySection || !hasWrongTurn) {
    findings.push('Missing "Why it took N minutes" section documenting wrong turns and why they looked reasonable at the time.');
    score -= 1.5;
  }

  // 5. Action items: &gt;= 2 specific checkboxes, no vague wishes, owner + due date, &gt;= 1 [DETECTION]
  const actionLines = text.match(/^&#92;s*-&#92;s*&#92;[[ x]&#92;]&#92;s+.+$/gm) ?? [];
  const actionItemCount = actionLines.length;
  const vagueHit = actionLines.find((line) =&gt; VAGUE_ACTION_PATTERNS.some((re) =&gt; re.test(line)));
  const allHaveOwnerAndDate =
    actionItemCount &gt;= 2 &amp;&amp;
    actionLines.every((line) =&gt; /(@&#92;w+|Owner:)/i.test(line) &amp;&amp; /(&#92;d{4}-&#92;d{2}-&#92;d{2}|tuần này|this week)/i.test(line));
  const hasDetectionAction = actionLines.some((line) =&gt; /&#92;[DETECTION&#92;]/i.test(line));
  const hasDeletionAction = actionLines.some((line) =&gt; /&#92;[DELETE&#92;]/i.test(line));

  if (actionItemCount &lt; 2 || vagueHit || !allHaveOwnerAndDate) {
    findings.push('Action items need &gt;= 2 concrete checkboxes with Owner + due date and zero vague wishes.');
    score -= 1.5;
  }
  if (!hasDetectionAction) {
    findings.push('Action items must include at least one [DETECTION] observability/alerting improvement.');
    score -= 1;
  }

  // 6. One-line table (| Ngày | Lỗi | Bài học |)
  const hasOneLineTable =
    /&#92;|&#92;s*(Ngày|Date)&#92;s*&#92;|&#92;s*(Lỗi|Failure)&#92;s*&#92;|&#92;s*(Bài học|Lesson)&#92;s*&#92;|/i.test(text);
  if (!hasOneLineTable) {
    findings.push('Missing compact one-line log table (| Ngày | Lỗi | Bài học |).');
    score -= 0.5;
  }

  // 7. Documented Decision NOT to Fix (4 mandatory parts: why, cost, fallback, re-enable)
  const hasNoFixHeader = /^##&#92;s+(Quyết định KHÔNG chữa|Decision NOT to fix)/im.test(text);
  const hasWhyOff = /(Vì sao tắt|Why disabled)/i.test(text);
  const hasCost = /(Cái giá|điểm mù|Cost|blind spot)/i.test(text);
  const hasFallback = /(Đường lùi|Fallback|SKIPPED)/i.test(text);
  const hasReEnable = /(Cách bật lại|Bật lại|How to re-enable)/i.test(text);
  const hasDecisionNotToFix = hasNoFixHeader &amp;&amp; hasWhyOff &amp;&amp; hasCost &amp;&amp; hasFallback &amp;&amp; hasReEnable;
  if (!hasDecisionNotToFix) {
    findings.push('Missing documented Decision NOT to Fix (must state why disabled, cost/blind spot, fallback, and how to re-enable).');
    score -= 1;
  }

  const finalScore = Math.max(0, Number(score.toFixed(1)));
  return {
    passed: findings.length === 0,
    score: finalScore,
    findings,
    stats: {
      timelineEntries,
      actionItemCount,
      hasDetectionAction,
      hasDeletionAction,
      hasDecisionNotToFix,
    },
  };
}</code></pre>
  <p><strong><code>postmortem-draft.md</code>:</strong></p>
  <pre><code class="language-text"># Biên bản sự cố LabFlow — 2026-12-07 (Ảnh musl mang Prisma glibc gây 502)

## Ảnh hưởng
Toàn bộ API LabFlow (đặt phòng lab và mượn thiết bị) trả HTTP 502 trong **7 phút** (21:10–21:17), làm 100% sinh viên đang đăng ký ca thực hành không gửi được yêu cầu. Sự cố tiêu **16,2% ngân sách lỗi tháng** (7 / 43,2 phút của SLO 99,9%).

## Dòng thời gian
- 21:10 Lần tráo container sau deploy hoàn tất; nginx bắt đầu ghi lỗi &#96;502 Bad Gateway&#96; đầu tiên (lấy từ chỉ số Prometheus, không lấy từ trí nhớ)
- 21:13 Sinh viên nhắn tin báo trang đặt phòng báo lỗi (TTD = 3 phút, do người dùng phát hiện trước cảnh báo)
- 21:14 Người trực nhận cảnh báo (&#96;acknowledge&#96;), mở tệp ghi chú dòng thời gian và đăng câu trạng thái có mốc giờ
- 21:15 Chạy 4 lệnh năm phút đầu: &#96;curl&#96; ngoài trả 502 (loại DNS/TLS), kiểm tra &#96;process_uptime_seconds&#96; thấy lặp răng cưa chu kỳ 35 giây
- 21:16 Mở dòng log đầu tiên của container vừa khởi động lại, phát hiện lỗi thiếu thư viện &#96;glibc&#96; cho engine Prisma trên nền &#96;node:22-alpine&#96; (&#96;musl&#96;)
- 21:17 Gắn lại thẻ cho ảnh cũ còn trên VPS và tráo container (mất 40 giây thay vì dựng lại 15 phút); API trả 200 ổn định
- 21:25 Hoàn tất kiểm tra khói 52 route và đóng sự cố

## Nguyên nhân
Script &#96;deploy-nha.sh&#96; chạy &#96;docker build .&#96; không truyền cờ &#96;-f Dockerfile.backend&#96;, nên hệ thống âm thầm dùng &#96;Dockerfile&#96; mặc định (nền &#96;node:22-alpine&#96; dùng &#96;musl&#96;) trong khi &#96;docker-compose&#96; và engine Prisma kỳ vọng &#96;debian-openssl-3.0.x&#96; (&#96;glibc&#96;). Quy trình không có cổng kiểm đối chiếu &#96;libc&#96; của ảnh vừa dựng trước bước đẩy, cho phép bản dựng màu xanh đi thẳng qua bước dựng, đẩy và tráo rồi sập liên tục lúc khởi động.

## Vì sao mất 7 phút
- **Ngã rẽ sai 1 (21:14–21:15):** Mở kiểm tra kết nối PostgreSQL đầu tiên vì nghĩ lỗi 502 hàng loạt đến từ hết bể kết nối — điều này hợp lý vào lúc đó vì tuần trước LabFlow từng cạn bể kết nối vào giờ cao điểm. Phép kiểm &#96;uptime&#96; (răng cưa 35 giây) đã loại trừ DB trong 15 giây.
- **Khoảng trống phát hiện:** Người dùng báo trước cảnh báo tự động vì chưa có cảnh báo nhanh cho vòng lặp khởi động lại (&#96;changes(process_start_time_seconds[5m]) &gt; 2&#96;).

## Chúng ta đang thay đổi gì
- [ ] [PREVENTION] Bắt buộc truyền &#96;-f Dockerfile.backend&#96; và thêm cổng kiểm &#96;libc&#96; ↔ Prisma engine trước lệnh &#96;docker push&#96; trong &#96;deploy-nha.sh&#96; — Owner: @cuong — Hạn: 2026-12-10
- [ ] [DETECTION] Thêm quy tắc cảnh báo vòng lặp khởi động lại container (&#96;changes(process_start_time_seconds[5m]) &gt; 2&#96; trong 2 phút) nối thẳng vào kênh trực ca — Owner: @cuong — Hạn: 2026-12-11
- [ ] [DELETE] Gỡ thông báo "build xanh = sẵn sàng tráo production" khỏi workflow CI cũ vì tạo sự tự tin giả — Owner: @cuong — Hạn: 2026-12-11

## Bảng một dòng
| Ngày | Lỗi | Bài học |
|---|---|---|
| 2026-12-07 | &#96;docker build .&#96; thiếu &#96;-f&#96; dựng ảnh &#96;musl&#96; mang Prisma &#96;glibc&#96; gây 502 suốt 7 phút | Luôn chạy cổng kiểm &#96;libc&#96; ↔ Prisma engine trước khi đẩy ảnh; build xanh không có nghĩa là ảnh chạy được |

## Quyết định KHÔNG chữa (có chủ ý)
- **Vì sao tắt:** Bài kiểm CI &#96;eval:cv-fabrication&#96; gọi mô hình AI đánh giá chống bịa số liệu CV đang tắt có chủ ý vì tài khoản API đánh giá hết tín dụng (bật khoá cũ chỉ đổi HTTP 403 thành lỗi hết tiền và làm CI đỏ liên tục).
- **Cái giá / điểm mù:** Không còn chốt tự động canh chừng việc AI bịa số liệu trong phần nhận xét CV ở mỗi lần đẩy mã.
- **Đường lùi:** Chạy tay &#96;npm run eval:cv-fabrication&#96; trên máy cá nhân khi có khoá tạm (mặc định in &#96;SKIPPED&#96; nếu thiếu khoá).
- **Cách bật lại:** Nạp bí mật &#96;LLM_EVAL_API_KEY&#96; vào GitHub Actions secrets; nhánh kiểm tra trong workflow sẽ tự kích hoạt lại mà không cần sửa mã.</code></pre>
  <p><strong>Combined verified run output (Task 6 live HTTP drill):</strong></p>
  <div class="out">=== TASK 6: LIVE 5-MINUTE HTTP TRIAGE DRILL (127.0.0.1:19537-19539) ===
[Drill A :19537] live=200 deep=200 /gifs=404 -&gt; category=STALE_BUILD | smoke=BLOCK_STALE_BUILD_404 stale=[/api/v1/gifs]
[Drill B :19538] live=200 deep=503 /notes=503 -&gt; category=DEPENDENCY_POSTGRES next=Ch 8.1 &amp; Ch 5.4 (dependency &amp; connection pool)
[Drill C :19539] live=502 /notes=502 uptimes=[33,2,34,1] -&gt; category=LIVENESS_RESTART_LOOP next=Ch 8.2 &amp; Ch 5.5 (liveness probe restart loop)
TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Add a 4th live drill server (<code>127.0.0.1:19540</code>) for Shape 7 Silence (<code>up=0</code> vs <code>up=1, rps=0</code>):</strong> extend <code>serve-triage-drill.mjs</code> with a server whose <code>/metrics</code> flips between <code>up=0</code> (scrape failure) and <code>up=1</code> with <code>http_requests_total 0</code>, and wire your Task 2 classifier into the live loop. <em>Done when:</em> your drill distinguishes scrape failure from zero traffic over live HTTP and exits cleanly.</li>
  <li><strong>Build a pre-push Git hook checker for your own SWP391 / LabFlow repo:</strong> write a Node CLI script that reads your real <code>tsconfig.json</code> and <code>prisma/seed.ts</code>, failing non-zero if <code>prisma</code> is excluded without a companion <code>tsconfig.seed.json</code> or if a hardcoded enum union string appears. <em>Done when:</em> intentionally renaming a dummy enum value fails the script locally before <code>git push</code>.</li>
  <li><strong>Write a real postmortem for a bug you actually hit this semester:</strong> apply <code>05-audit-my-postmortem.mjs</code> to a real bug from your SDN302/WDP301/SWP391 project — include genuine timestamps, at least one dead end you actually chased, and one concrete detection improvement. <em>Done when:</em> the auditor outputs <code>10/10</code> on your real incident.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>At product companies and outsourcing firms like FPT Software, junior backend engineers are rarely asked to architect Prometheus from scratch on day one — they ARE asked to join an on-call triage call, read a noisy dashboard without panicking, avoid mutating production blindly, and draft a blameless postmortem ticket after an outage. Related courses to go deeper: <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>, <a href="/courses/deploy-vps">Deploy to VPS</a>, <a href="/courses/docker">Docker</a>, and (upcoming) <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</p>
<ul>
  <li><strong>Interview Q1: "Production starts returning 502 right after an alert fires, and you deployed an hour ago. What do you do in the first 5 minutes?"</strong><br><em>Sample answer:</em> "I do NOT roll back immediately because an unverified change destroys diagnostic evidence. First I check impact scope on the 3 AM dashboard, run a layered external <code>curl</code> (DNS/TCP/TLS/code), find the exact onset timestamp to check if it even matches the deploy an hour ago, verify <code>/health/live</code> vs <code>/health</code> and container uptime for a 30–45s restart loop, write every eliminated cause into a timestamped timeline, and only then mitigate safely and post a status update."</li>
  <li><strong>Interview Q2: "Errors spike whenever traffic spikes. How do you prove in 10 seconds whether you need to scale up capacity or fix a code bug?"</strong><br><em>Sample answer:</em> "Plot the error <em>ratio</em> (<code>errors / requests</code>) against traffic. If the ratio stays flat (say 4% at 20 rps and 4% at 150 rps), scaling will not fix it — a fixed slice of requests is hitting a bad code branch. If the ratio climbs steeply with load (0.1% → 18%) and saturation gauges like DB pool waiting queue grow, it is a real capacity limit."</li>
  <li><strong>Interview Q3: "What does a blameless postmortem actually mean — does it mean nobody is accountable?"</strong><br><em>Sample answer:</em> "Blameless is about engineering precision, not politeness. Writing &#39;dev forgot <code>-f</code>&#39; ends the investigation at &#39;be more careful&#39;, which never works. Describing the mechanism — &#39;our build script allowed <code>docker build .</code> without a pre-push <code>libc ↔ Prisma</code> compatibility gate&#39; — yields concrete, owned action items for both prevention and faster detection (shrinking TTD and Time-to-Diagnose)."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">First-five-minutes runbook</span><span class="v">A fixed read-only triage sequence executed before mutating production, overriding adrenaline and recency bias.</span></div>
  <div class="kv"><span class="k">Recency bias</span><span class="v">The cognitive trap of blaming whatever you changed last; defeated in 1 second by comparing exact onset time against deploy time.</span></div>
  <div class="kv"><span class="k">Seven failure shapes</span><span class="v">Visual graph signatures (Cliff, Ramp, Sawtooth, Spike train, Load-correlated, Localized, Silence) that map an outage straight to the right subsystem.</span></div>
  <div class="kv"><span class="k">Compound failure shape</span><span class="v">A trigger shape plus an automated reaction shape (e.g., Deploy Cliff + Liveness Sawtooth), separated by isolating the first 5 minutes.</span></div>
  <div class="kv"><span class="k">Green-but-broken blind spot</span><span class="v">A passing build, health check, or CI test that fails to cover the actual broken runtime path (e.g., <code>musl/glibc</code> or excluded <code>prisma/**</code>).</span></div>
  <div class="kv"><span class="k">TTD / Time-to-Diagnose</span><span class="v">Time To Detect exposes alerting gaps (Ch 9); Time To Diagnose exposes observability gaps (Ch 1–10).</span></div>
  <div class="kv"><span class="k">Blameless postmortem</span><span class="v">An incident record focusing on missing system checks, honest wrong turns, and concrete detection/prevention/deletion actions rather than human fault.</span></div>
  <div class="kv"><span class="k">Documented decision NOT to fix</span><span class="v">An explicit record of an intentionally disabled check (why off, blind-spot cost, fallback, how to re-enable) so a known gap is visible rather than silent.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Freeze changes for 5 minutes:</strong> read before mutating, check scope first (<em>"one route or all?"</em> and <em>"one user or all?"</em>), grab the exact onset timestamp to kill recency bias by arithmetic, run the 4 elimination checks, keep a live timestamped timeline ending each line with <em>"→ so NOT …"</em>, and always acknowledge + publish a status sentence before diving deep.</li>
  <li><strong>Match the shape before grepping logs:</strong> Cliff/Spike train → Ch 10 &amp; 9; Ramp/Sawtooth → Ch 5 &amp; 8; Load-correlated → run the 10-second error-ratio test; Localized → narrow the smallest slice (Ch 4 &amp; 6); Silence → check <code>up{job}</code> FIRST (Ch 8 &amp; 10.2).</li>
  <li><strong>Turn every outage into a permanent gate:</strong> split co-reported symptoms by onset time, block 404 stale builds with smoke tests, kill runaway servers by port (not process name), verify <code>libc ↔ Prisma</code> before push, and type-check + run seed scripts.</li>
  <li><strong>The write-up outlives the fix:</strong> measure TTD and Time-to-Diagnose, keep wrong turns visible to fight hindsight bias, require concrete owned <code>[DETECTION]</code> (and <code>[DELETE]</code>) action items, and document intentional decisions NOT to fix.</li>
  <li>Next step: wrap up all measured numbers and your VPS build order in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-12-1-moi-con-so">Lesson 12.1 — Everything this course measured</a>.</li>
</ul>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Symptom-based triage, Golden Signals, and diagnostic discipline backing the first-five-minutes protocol.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Prometheus Documentation — Overview</span><span class="lc-sub">Time-series metrics, <code>up</code> scrape heartbeats, and rate/ratio queries used to confirm the seven failure shapes.</span></span>
</a>
<a class="link-card" href="https://opentelemetry.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry Documentation</span><span class="lc-sub">Distributed traces and correlated signals used once the first five minutes narrow a fault inside application code.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js API — process (uptime, exit codes, signals)</span><span class="lc-sub">Official reference for Node process lifecycle, uptime metrics, and graceful shutdown signals behind restart-loop diagnosis.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Lab thực hành · Chẩn đoán: từ cảnh báo tới nguyên nhân</span>
<h2>Chẩn đoán sự cố LabFlow: chạy quy trình 5 phút đầu, nhận diện 7 hình dạng hỏng hóc, dựng 4 chốt từ sự cố thật &amp; viết biên bản không đổ lỗi</h2>
<p class="lead">Biến toàn bộ kỷ luật chẩn đoán của Chương 11 thành công cụ Node.js 22+ chạy thật mà không cần cài gói ngoài: sửa đoạn mã phản xạ rollback mù ở giây thứ 15 thành quy trình 5 phút đầu loại trừ theo bằng chứng, nhận diện trọn 7 hình dạng hỏng hóc (kèm phép thử 10 giây tỉ lệ lỗi theo tải và tách ca phức hợp theo thời gian), mã hoá 4 chốt chặn vĩnh viễn từ 4 sự cố THẬT của <code>cuongthai.com</code>, viết máy kiểm và sửa lại biên bản sự cố không đổ lỗi có ngã rẽ sai cùng mục quyết định không chữa, rồi diễn tập chẩn đoán HTTP sống trên <code>127.0.0.1:19537–19539</code>.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tối thứ Sáu lúc <code>21:10</code> giữa tuần cao điểm đăng ký phòng thực hành. Bạn là kỹ sư backend duy nhất đang trực ca cho <strong>LabFlow</strong> (đề tài SWP391 đặt phòng lab và mượn thiết bị với kiến trúc giống hệt <code>cuongthai.com</code>: Cloudflare → <code>nginx</code> → Docker Compose trên một VPS 6 GB chạy Express/Node.js, Prisma/PostgreSQL, Redis, Next.js frontend và cổng gọi LLM). Tháng tới bạn bước vào kỳ OJT tại FPT Software, và một ca trực sự cố thực tế ở công ty cũng bắt đầu y hệt thế này.</p>
<p>Điện thoại reo cảnh báo <code>ErrorBudgetBurningFast</code> (tốc độ đốt <code>14,4×</code> đã dựng ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-9">Lab 9</a>). Sinh viên nhắn tin báo không đặt được phòng, và ngay lập tức bạn đụng ba rắc rối kinh điển của Chương 11:</p>
<ol>
  <li><strong>Phản xạ theo adrenaline đánh bại bằng chứng:</strong> tệp khởi đầu <code>lib/first-five-minutes.mjs</code> cứ thấy cảnh báo là lập tức đổ cho lần deploy gần nhất và cho phép quay lui (rollback) ngay ở giây <code>0:15</code> — dù lần deploy đó đã diễn ra gần 5 tiếng trước — làm thay đổi trạng thái hệ thống trước khi bạn kịp biết tầng nào đang hỏng (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Bài 11.1</a>).</li>
  <li><strong>Đồ thị gây nhiễu khi đang gấp:</strong> chưa có bộ phân loại hình dạng hỏng hóc, nên một vòng lặp khởi động lại 35 giây do liveness probe bị nhầm thành lỗi PostgreSQL, một tác vụ cron chạy mỗi 5 phút gọi bạn dậy vô cớ, còn một nhánh mã lỗi cố định 4% lại bị đọc nhầm thành hết công suất (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-2-bay-hinh-dang">Bài 11.2</a>).</li>
  <li><strong>Lịch sử "xanh mà hỏng" lặp lại:</strong> bốn sự cố thật của <code>cuongthai.com</code> (bản dựng cũ 404, trang <code>/playground</code> im lặng cùng lệnh <code>pkill</code> bắn trượt <code>next-server</code>, dựng nhầm ảnh Alpine <code>musl</code> mang Prisma <code>glibc</code> gây 502 suốt 7 phút, và đổi tên enum làm vỡ seed vì <code>tsconfig.json</code> bỏ qua <code>prisma/**</code>) vẫn chưa được mã hoá thành chốt chặn tự động (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Bài 11.3</a>); trong khi đó bản nháp <code>postmortem-draft.md</code> lại đổ lỗi cho con người ("bất cẩn", "quên <code>-f</code>"), giấu sạch ngã rẽ sai và chỉ ghi "cẩn thận hơn" (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Bài 11.4</a>).</li>
</ol>
<p><strong>Liên tưởng đời thường để nhớ lâu:</strong> <strong>quy trình năm phút đầu</strong> giống phiếu cấp cứu ABC của bác sĩ trực (kiểm đường thở → nhịp thở → tuần hoàn trước khi cầm dao mổ, không mổ theo linh cảm); <strong>bảy hình dạng hỏng hóc</strong> giống dạng sóng trên điện tâm đồ (nhìn đường sóng nhận ra ngay loạn nhịp hay tắc mạch trước khi chờ xét nghiệm máu); còn <strong>biên bản không đổ lỗi (blameless postmortem)</strong> giống hộp đen máy bay (ngành hàng không không bao giờ kết luận "phi công bất cẩn" rồi bỏ qua — họ sửa chốt khoá buồng lái và thêm còi cảnh báo để phi công sau không thể sập cùng một bẫy).</p>
<p><strong>Thời lượng dự kiến:</strong> 75–95 phút qua 6 nhiệm vụ làm tay (thuần Node.js 22+, không <code>npm install</code>, không cần chạy Docker).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">NV 1 · 11.1</span><span class="lz-t">Năm phút đầu tiên</span><span class="lz-d">Chặn thay đổi trước 5:00, phá thiên kiến gần-nhất bằng phép trừ mốc giờ, chạy 4 lệnh loại trừ và ghi dòng thời gian sống.</span></div>
  <div class="lz-step"><span class="lz-k">NV 2 · 11.2</span><span class="lz-t">7 hình dạng hỏng hóc</span><span class="lz-d">Phân loại Vách đá, Con dốc, Răng cưa, Đoàn tàu gai, Tương quan tải (phép thử 10 giây), Cục bộ, Im lặng (kiểm up trước) &amp; Phức hợp.</span></div>
  <div class="lz-step"><span class="lz-k">NV 3 · 11.3</span><span class="lz-t">4 chốt từ sự cố thật</span><span class="lz-d">Tách 2 triệu chứng báo cùng lúc, chặn 404 build cũ, giết tiến trình theo cổng, chặn lệch musl/glibc &amp; điểm mù tsconfig seed.</span></div>
  <div class="lz-step"><span class="lz-k">NV 4 · 11.4</span><span class="lz-t">Máy kiểm biên bản</span><span class="lz-d">Tính khoảng trống TTD/TTI, bắt câu đổ lỗi, bắt buộc ngã rẽ sai, hạng mục [DETECTION] và mục quyết định KHÔNG chữa.</span></div>
  <div class="lz-step"><span class="lz-k">NV 5 · 11.4</span><span class="lz-t">Viết lại bản nháp 10/10</span><span class="lz-d">Sửa tệp postmortem-draft.md đang hỏng cho ca trực 21:10 của LabFlow cho tới khi máy kiểm chấm tròn 10/10.</span></div>
  <div class="lz-step"><span class="lz-k">NV 6 · Sống</span><span class="lz-t">Diễn tập HTTP 5 phút</span><span class="lz-d">Chạy mã NV 1 &amp; NV 3 của chính bạn qua HTTP thật tới 3 server cục bộ (127.0.0.1:19537–19539) tái hiện 3 lớp sự cố.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong lab này, bạn tự tin khẳng định được:</p>
<ul>
  <li>Tôi làm được quy trình <strong>không thay đổi hệ thống trong 5 phút đầu</strong>, loại bỏ được một bản diff deploy không liên quan trong 1 giây bằng phép trừ mốc thời gian bắt đầu, và khoanh vùng tầng hỏng bằng 4 câu hỏi loại trừ cùng dòng thời gian viết ngay lúc trực.</li>
  <li>Tôi nhận diện được trọn <strong>7 hình dạng hỏng hóc</strong>, chạy được phép thử 10 giây (tỉ lệ lỗi trên request) để phân biệt hết công suất với nhánh mã lỗi, kiểm <code>up{job}</code> trước khi kết luận Sự im lặng là mất lưu lượng, và tách ca phức hợp theo thời gian.</li>
  <li>Tôi chuyển hoá được 4 sự cố thật thành <strong>4 chốt chặn tự động vĩnh viễn</strong> (smoke-test chặn 404, giết tiến trình theo cổng thay vì <code>pkill</code>, chốt kiểm <code>libc ↔ Prisma engine</code> trước khi đẩy ảnh, và <code>tsconfig.seed.json</code> + kiểm trôi enum).</li>
  <li>Tôi tính được <strong>TTD (Time To Detect — thời gian tới lúc phát hiện)</strong> và <strong>Time To Diagnose (thời gian tới lúc chẩn đoán)</strong> từ dòng thời gian, viết được <strong>biên bản sự cố không đổ lỗi</strong> có ghi nhận ngã rẽ sai và ít nhất một cải tiến phát hiện, cùng một <strong>quyết định KHÔNG chữa</strong> rõ ràng.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt khi (cả bài lab):</strong></p>
  <ul>
    <li><code>node 01-first-five-minutes.mjs</code> in <code>TASK 1 SCORE: 27/27 checks passed</code> (mã thoát 0).</li>
    <li><code>node 02-seven-shapes.mjs</code> in <code>TASK 2 SCORE: 15/15 checks passed</code> (mã thoát 0).</li>
    <li><code>node 03-four-real-incidents.mjs</code> in <code>TASK 3 SCORE: 5/5 checks passed</code> (mã thoát 0).</li>
    <li><code>node 04-postmortem-engine.mjs</code> in <code>TASK 4 SCORE: 4/4 checks passed</code> (mã thoát 0).</li>
    <li><code>node 05-audit-my-postmortem.mjs</code> in <code>ALL POSTMORTEM CHECKS PASSED (10/10)!</code> (mã thoát 0).</li>
    <li><code>node serve-triage-drill.mjs</code> in <code>TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</code> (mã thoát 0).</li>
  </ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ trên macOS, Linux hoặc Windows (Git Bash / WSL). Không cần <code>npm install</code>, không cần Docker — mọi kịch bản dùng module tích hợp sẵn của Node.js (<code>node:fs</code>, <code>node:http</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>). Nhiệm vụ 1–5 không mở cổng mạng; Nhiệm vụ 6 chỉ mở 3 server cục bộ tạm thời trên <code>127.0.0.1:19537–19539</code> và tự đóng sạch mọi socket trong chưa tới 1 giây.</p>
<p class="note-ct"><strong>Ghi chú phép đo &amp; tính xác định:</strong> mọi khối <code>.out</code> bên dưới được chụp nguyên văn từ lần chạy thật bản lời giải tham khảo trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong>). Vì cả 6 nhiệm vụ dùng dữ liệu JSON xác định và máy chủ HTTP cục bộ, các trường được chấm theo đặc tả và dòng <code>SCORE</code> / <code>PASSED</code> cuối cùng sẽ khớp trên macOS/Linux/Windows; còn các chuỗi chữ tự do (như <code>eliminated=[...]</code>, <code>next=...</code>, <code>subType=...</code>, <code>confirm=...</code>, hay số đếm <code>timelineEntries</code> / <code>actionItems</code> ở Nhiệm vụ 5) được phép khác miễn là vượt qua toàn bộ phép kiểm (riêng lần chạy báo lỗi khởi đầu ở Nhiệm vụ 1, đường dẫn tuyệt đối tới tệp và dòng phiên bản Node trên máy bạn sẽ khác). Khối lệnh <code>curl</code> / <code>docker ps</code> ở Nhiệm vụ 1 là lệnh tham khảo dùng trên VPS thật (bước này không chạy được trên máy soạn — không kèm <code>.out</code>).</p>
<p>Kiểm tra phiên bản Node.js trước:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cấu trúc thư mục làm việc <code>obs-lab-11/</code>:</p>
<pre><code class="language-text">obs-lab-11/
├── data/
│   ├── five-minute-cases.json       # 5 triage incidents (TLS, 404 stale build, DB 503, 35s restart loop, app/LLM)
│   ├── failure-shapes.json          # 10 telemetry series covering all 7 shapes + 10s load test + compound Cliff+Sawtooth
│   └── real-incidents-gates.json    # Snapshots of 4 real cuongthai.com incidents (02/07, 30/07, 18/08, 08/08)
├── lib/
│   ├── first-five-minutes.mjs       # TODO (Task 1): fix broken minute-0 rollback reflex &amp; 4 elimination checks
│   ├── shape-classifier.mjs         # TODO (Task 2): classify 7 shapes + 10s ratio test + split compound shapes by time
│   ├── incident-gates.mjs           # TODO (Task 3): build 4 permanent gates from the 4 real incidents
│   └── postmortem-auditor.mjs       # TODO (Task 4): compute TTD/TTI &amp; audit blameless postmortems + decision-not-to-fix
├── postmortem-draft.md              # TODO (Task 5): BROKEN blameful draft — rewrite to pass 10/10
├── 01-first-five-minutes.mjs        # Task 1 verification runner
├── 02-seven-shapes.mjs              # Task 2 verification runner
├── 03-four-real-incidents.mjs       # Task 3 verification runner
├── 04-postmortem-engine.mjs         # Task 4 verification runner
├── 05-audit-my-postmortem.mjs       # Task 5 verification runner
└── serve-triage-drill.mjs           # Task 6 live HTTP drill on 127.0.0.1:19537-19539 (auto-closes)</code></pre>
<p>Dán và chạy MỘT khối lệnh bash bên dưới để tự dựng trọn bộ thư mục khởi đầu <code>obs-lab-11/</code> (gồm đầy đủ tệp dữ liệu, mã khởi đầu có <code>TODO</code>, bản nháp biên bản đang hỏng và 6 kịch bản kiểm tra):</p>
<pre><code class="language-bash">mkdir -p obs-lab-11/data obs-lab-11/lib
cat &gt; obs-lab-11/data/five-minute-cases.json &lt;&lt;'EOF'
{
  "incidentMeta": {
    "service": "labflow-backend",
    "alertName": "ErrorBudgetBurningFast",
    "burnRate": 14.4,
    "alertTriggeredAt": "2026-12-07T14:03:00Z",
    "lastDeployAt": "2026-12-07T09:12:00Z",
    "lastDeploySha": "a8c41f2"
  },
  "triageCases": [
    {
      "id": "case-tls-expiry",
      "label": "TLS handshake failure at edge",
      "alertAt": "2026-12-07T14:03:00Z",
      "onsetAt": "2026-12-07T14:03:00Z",
      "lastDeployAt": "2026-12-07T09:12:00Z",
      "externalCheck": {
        "dnsMs": 12,
        "tcpMs": 18,
        "tlsMs": null,
        "ttfbMs": null,
        "httpCode": 0,
        "tlsError": "CERT_HAS_EXPIRED"
      },
      "routeCheck": { "path": "/api/v1/notes", "httpCode": 0 },
      "healthLive": { "httpCode": 0 },
      "healthDeep": { "httpCode": 0 },
      "uptimeSamplesSec": [18200, 18230, 18260],
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": false,
        "row3DepsAbnormal": false,
        "row4ContextAbnormal": false
      },
      "usersImpacted": true,
      "safeMitigation": "Renew or swap expired TLS certificate at edge/nginx before touching backend code"
    },
    {
      "id": "case-stale-build-404",
      "label": "Route /api/v1/gifs returns 404 right after deploy",
      "alertAt": "2026-12-07T10:06:00Z",
      "onsetAt": "2026-12-07T10:05:00Z",
      "lastDeployAt": "2026-12-07T10:04:00Z",
      "externalCheck": {
        "dnsMs": 10,
        "tcpMs": 15,
        "tlsMs": 32,
        "ttfbMs": 45,
        "httpCode": 200,
        "tlsError": null
      },
      "routeCheck": { "path": "/api/v1/gifs", "httpCode": 404 },
      "healthLive": { "httpCode": 200 },
      "healthDeep": { "httpCode": 200 },
      "uptimeSamplesSec": [90, 120, 150],
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": false,
        "row3DepsAbnormal": false,
        "row4ContextAbnormal": true
      },
      "usersImpacted": true,
      "safeMitigation": "Rollback correlated deploy or redeploy verified image with full route mount"
    },
    {
      "id": "case-postgres-down",
      "label": "/health/live 200 while /health returns 503",
      "alertAt": "2026-12-07T14:04:00Z",
      "onsetAt": "2026-12-07T14:03:00Z",
      "lastDeployAt": "2026-12-07T09:12:00Z",
      "externalCheck": {
        "dnsMs": 11,
        "tcpMs": 16,
        "tlsMs": 30,
        "ttfbMs": 62,
        "httpCode": 503,
        "tlsError": null
      },
      "routeCheck": { "path": "/api/v1/notes", "httpCode": 503 },
      "healthLive": { "httpCode": 200 },
      "healthDeep": { "httpCode": 503 },
      "uptimeSamplesSec": [17400, 17430, 17460],
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": false,
        "row3DepsAbnormal": true,
        "row4ContextAbnormal": false
      },
      "usersImpacted": true,
      "safeMitigation": "Shed non-critical write traffic and inspect PostgreSQL locks/connections"
    },
    {
      "id": "case-liveness-restart-loop",
      "label": "Container uptime resets every 35s with 502 from nginx",
      "alertAt": "2026-12-07T14:04:00Z",
      "onsetAt": "2026-12-07T14:03:00Z",
      "lastDeployAt": "2026-12-07T09:12:00Z",
      "externalCheck": {
        "dnsMs": 10,
        "tcpMs": 14,
        "tlsMs": 29,
        "ttfbMs": 41,
        "httpCode": 502,
        "tlsError": null
      },
      "routeCheck": { "path": "/api/v1/notes", "httpCode": 502 },
      "healthLive": { "httpCode": 502 },
      "healthDeep": { "httpCode": 502 },
      "uptimeSamplesSec": [31, 4, 34, 2, 35, 1],
      "restartIntervalSec": 35,
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": true,
        "row3DepsAbnormal": true,
        "row4ContextAbnormal": false
      },
      "usersImpacted": true,
      "safeMitigation": "Check liveness probe config (Lesson 8.2) and container startup logs before blaming Postgres"
    },
    {
      "id": "case-app-upstream-llm",
      "label": "All 4 infrastructure checks pass while p99 hits 4s on /api/v1/notes",
      "alertAt": "2026-12-07T14:03:00Z",
      "onsetAt": "2026-12-07T14:03:00Z",
      "lastDeployAt": "2026-12-07T09:12:00Z",
      "externalCheck": {
        "dnsMs": 11,
        "tcpMs": 15,
        "tlsMs": 28,
        "ttfbMs": 39,
        "httpCode": 200,
        "tlsError": null
      },
      "routeCheck": { "path": "/api/v1/notes", "httpCode": 401 },
      "healthLive": { "httpCode": 200 },
      "healthDeep": { "httpCode": 200 },
      "uptimeSamplesSec": [17400, 17430, 17460],
      "dashboardRows": {
        "row1SymptomsAbnormal": true,
        "row2ProcessAbnormal": false,
        "row3DepsAbnormal": true,
        "row4ContextAbnormal": false
      },
      "usersImpacted": true,
      "safeMitigation": "Fallback or disable slow LLM note-summary feature flag while tracing outbound latency"
    }
  ]
}
EOF
cat &gt; obs-lab-11/data/failure-shapes.json &lt;&lt;'EOF'
{
  "series": [
    {
      "id": "shape-1-cliff",
      "title": "Error rate jumps vertically at 14:03:22",
      "metric": "http_5xx_rate_pct",
      "timestamps": ["14:00", "14:01", "14:02", "14:03", "14:04", "14:05", "14:06"],
      "values": [0.1, 0.1, 0.1, 28.4, 29.0, 28.7, 29.1],
      "deployAt": "14:03"
    },
    {
      "id": "shape-2-ramp",
      "title": "Heap used after GC climbs steadily for 6 hours",
      "metric": "nodejs_heap_used_mb",
      "timestamps": ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00"],
      "values": [140, 168, 197, 229, 260, 293, 326],
      "zoomOutStartCliffAt": "07:45"
    },
    {
      "id": "shape-3-sawtooth",
      "title": "Process uptime resets regularly every 35 seconds",
      "metric": "process_uptime_seconds",
      "timestamps": ["14:00:00", "14:00:35", "14:01:10", "14:01:45", "14:02:20"],
      "resetIntervalsSec": [35, 35, 35, 35],
      "values": [34, 2, 34, 2, 35, 1, 35, 2]
    },
    {
      "id": "shape-4-spike-train",
      "title": "Sharp p99 spikes every 5 minutes, flat baseline between spikes",
      "metric": "http_p99_ms",
      "timestamps": ["14:00", "14:01", "14:02", "14:05", "14:06", "14:10", "14:11", "14:15"],
      "values": [18, 19, 18, 920, 19, 940, 18, 910],
      "spikeIntervalSec": 300,
      "knownSchedulesSec": {
        "cron_lab_sync_5m": 300,
        "prometheus_scrape": 15
      }
    },
    {
      "id": "shape-5a-load-capacity",
      "title": "Errors rise faster than traffic during peak lab booking",
      "metric": "http_errors_vs_rps",
      "samples": [
        { "time": "09:00", "rps": 20, "errorsPerSec": 0.02 },
        { "time": "10:00", "rps": 50, "errorsPerSec": 0.25 },
        { "time": "11:00", "rps": 90, "errorsPerSec": 4.50 },
        { "time": "12:00", "rps": 130, "errorsPerSec": 23.40 },
        { "time": "13:00", "rps": 25, "errorsPerSec": 0.03 }
      ],
      "poolWaitingGauge": 14
    },
    {
      "id": "shape-5b-load-bad-branch",
      "title": "Error count tracks traffic, but error RATIO stays flat at 4%",
      "metric": "http_errors_vs_rps",
      "samples": [
        { "time": "09:00", "rps": 20, "errorsPerSec": 0.80 },
        { "time": "10:00", "rps": 50, "errorsPerSec": 2.00 },
        { "time": "11:00", "rps": 100, "errorsPerSec": 4.00 },
        { "time": "12:00", "rps": 150, "errorsPerSec": 6.00 },
        { "time": "13:00", "rps": 25, "errorsPerSec": 1.00 }
      ],
      "poolWaitingGauge": 0
    },
    {
      "id": "shape-6-localized",
      "title": "100% errors on /api/v1/notes while all other routes stay 0%",
      "metric": "http_5xx_by_route",
      "slices": [
        { "dimension": "route", "key": "/api/v1/notes", "requests": 120, "errors": 120 },
        { "dimension": "route", "key": "/api/v1/posts", "requests": 2400, "errors": 0 },
        { "dimension": "route", "key": "/api/v1/auth", "requests": 1480, "errors": 0 }
      ]
    },
    {
      "id": "shape-7-silence-no-traffic",
      "title": "Requests, errors, and latency drop to zero simultaneously while up=1",
      "metric": "http_rps_and_up",
      "up": 1,
      "before": { "rps": 45, "errors": 0.1, "p99Ms": 24 },
      "after": { "rps": 0, "errors": 0, "p99Ms": 0 }
    },
    {
      "id": "shape-7b-silence-scrape-dead",
      "title": "Graphs go blank and up=0 (telemetry broken, not zero traffic)",
      "metric": "http_rps_and_up",
      "up": 0,
      "before": { "rps": 45, "errors": 0.1, "p99Ms": 24 },
      "after": { "rps": 0, "errors": 0, "p99Ms": 0 }
    },
    {
      "id": "shape-compound-deploy-sawtooth",
      "title": "Deploy cliff at 14:03 triggers 35s restart sawtooth loop",
      "metric": "compound_502_and_uptime",
      "firstFiveMinShape": "CLIFF",
      "afterFiveMinShape": "SAWTOOTH",
      "deployAt": "14:03",
      "resetIntervalsSec": [35, 35, 35],
      "errorRateBefore": 0.1,
      "errorRateAt1403": 100.0
    }
  ]
}
EOF
cat &gt; obs-lab-11/data/real-incidents-gates.json &lt;&lt;'EOF'
{
  "incident1_staleBuild_2026_07_02": {
    "date": "2026-07-02",
    "reportedSymptoms": [
      {
        "id": "sym-gif",
        "summary": "GIF picker fails (HTTP 404 on /api/v1/gifs)",
        "onsetAt": "2026-07-02T10:05:00Z",
        "route": "/api/v1/gifs",
        "httpCode": 404
      },
      {
        "id": "sym-chat",
        "summary": "Conversations disappeared for one user (per-viewer deletedAt flag)",
        "onsetAt": "2026-06-30T19:20:00Z",
        "route": "/api/v1/conversations",
        "httpCode": 200
      }
    ],
    "smokeRoutesBrokenBuild": [
      { "route": "/api/v1/courses", "httpCode": 200 },
      { "route": "/api/v1/notes", "httpCode": 401 },
      { "route": "/api/v1/gifs", "httpCode": 404 },
      { "route": "/api/v1/posts", "httpCode": 200 }
    ],
    "smokeRoutesFixedBuild": [
      { "route": "/api/v1/courses", "httpCode": 200 },
      { "route": "/api/v1/notes", "httpCode": 401 },
      { "route": "/api/v1/gifs", "httpCode": 401 },
      { "route": "/api/v1/posts", "httpCode": 200 }
    ]
  },
  "incident2_playgroundSilence_2026_07_30": {
    "date": "2026-07-30",
    "page": "/playground",
    "browserConsoleErrors": 0,
    "diskFilesInPublic": [
      "playground/scene.ktx",
      "playground/app.9f4a2c.js"
    ],
    "serverStartupManifest": [
      "playground/scene.ktx",
      "playground/app.1b0e7d.js"
    ],
    "networkRequests": [
      { "path": "playground/scene.ktx", "type": "preload", "httpCode": 200 },
      { "path": "playground/app.9f4a2c.js", "type": "script", "httpCode": 404 }
    ],
    "runningProcesses": [
      { "pid": 41820, "name": "next-server", "cmdline": "next-server (v15)", "port": 3000 },
      { "pid": 41990, "name": "node", "cmdline": "node worker.mjs", "port": null }
    ],
    "brokenKillPatterns": ["next start", "standalone/server.js"],
    "targetPort": 3000
  },
  "incident3_wrongImage_2026_08_18": {
    "date": "2026-08-18",
    "brokenDeploy": {
      "buildCommand": "docker build -t labflow-backend:20260818 .",
      "composeDockerfile": "Dockerfile.backend",
      "actualDockerfileUsed": "Dockerfile",
      "imageBaseLibc": "musl",
      "imageBaseDistro": "node:22-alpine",
      "prismaBinaryTarget": "debian-openssl-3.0.x",
      "prismaRequiredLibc": "glibc",
      "outageMinutes": 7,
      "danglingOldImageTag": "sha256:9d3f7a1c",
      "recoveryRetagSec": 40,
      "fullRebuildSec": 900
    },
    "fixedDeploy": {
      "buildCommand": "docker build -f Dockerfile.backend -t labflow-backend:20260818 .",
      "composeDockerfile": "Dockerfile.backend",
      "actualDockerfileUsed": "Dockerfile.backend",
      "imageBaseLibc": "glibc",
      "imageBaseDistro": "node:22-bookworm-slim",
      "prismaBinaryTarget": "debian-openssl-3.0.x",
      "prismaRequiredLibc": "glibc"
    }
  },
  "incident4_enumSeed_2026_08_08": {
    "date": "2026-08-08",
    "schemaEnumName": "ContentType",
    "schemaEnumValues": ["VLOG", "ARTICLE", "CODE_REVIEW", "NOTE"],
    "brokenSeedConfig": {
      "tsconfigExclude": ["node_modules", "dist", "prisma/**"],
      "hasSeedTsconfig": false,
      "runsSeedInChecklist": false,
      "seedImportsPrismaEnum": false,
      "seedHandwrittenUnion": ["VLOG", "ARTICLE", "CODE", "NOTE"]
    },
    "fixedSeedConfig": {
      "tsconfigExclude": ["node_modules", "dist", "prisma/**"],
      "hasSeedTsconfig": true,
      "seedTsconfigFile": "tsconfig.seed.json",
      "runsSeedInChecklist": true,
      "seedImportsPrismaEnum": true,
      "seedHandwrittenUnion": null
    }
  }
}
EOF
cat &gt; obs-lab-11/lib/first-five-minutes.mjs &lt;&lt;'EOF'
// Task 1: The First Five Minutes (Lesson 11.1)
// CURRENTLY BROKEN: jumps straight to rolling back the last deploy at 0:15 without reading evidence!

export const FIRST_FIVE_MINUTES_SEQUENCE = [
  { window: '0:00-0:30', question: 'Is it real, and how big?' },
  { window: '0:30-1:00', question: 'Is it US or the network in front of us?' },
  { window: '1:00-2:00', question: 'Exact onset timestamp?' },
  { window: '2:00-3:00', question: 'What changed right around onset?' },
  { window: '3:00-5:00', question: 'Which layer? (Row 1 -&gt; Row 4, stop at first abnormal row)' },
];

/**
 * Check whether the last deploy is correlated with the exact onset timestamp.
 * Recency-bias antidote: if onset and last deploy are more than maxGapMinutes apart
 * (default 15 min), arithmetic eliminates the deploy diff in 1 second.
 *
 * TODO: Implement exact time difference in minutes (onset - deploy) and return:
 * {
 *   gapMinutes: number,
 *   deployCorrelated: boolean,       // true only when gapMinutes &gt;= 0 &amp;&amp; gapMinutes &lt;= maxGapMinutes
 *   verdict: 'CORRELATED_DEPLOY' | 'ELIMINATED_BY_TIMESTAMP'
 * }
 */
export function checkDeployCorrelation(onsetAt, lastDeployAt, maxGapMinutes = 15) {
  // BROKEN STARTER: blindly blames the most recent deploy regardless of timestamp!
  return {
    gapMinutes: 0,
    deployCorrelated: true,
    verdict: 'CORRELATED_DEPLOY',
  };
}

/**
 * Evaluate the 4 copy-paste diagnostic checks from Lesson 11.1:
 * 1. External curl timing/code (DNS/TCP/TLS/nginx/Cloudflare)
 * 2. Protected route HTTP code (200/401 = mounted; 404 = STALE_BUILD)
 * 3. /health/live vs /health (live 200 + deep 503 = DEPENDENCY_POSTGRES)
 * 4. Process uptime samples (resets every 30-45s = LIVENESS_RESTART_LOOP)
 *
 * TODO: Return:
 * {
 *   category: 'TLS_EDGE' | 'STALE_BUILD' | 'LIVENESS_RESTART_LOOP' | 'DEPENDENCY_POSTGRES' | 'INSIDE_APP',
 *   eliminatedClasses: string[],
 *   nextChapter: string,
 *   reason: string
 * }
 */
export function runFourEliminationChecks(triageCase) {
  throw new Error('TODO(Task 1): implement runFourEliminationChecks()');
}

/**
 * Enforce the First-Five-Minutes rulebook on a proposed action and build a running
 * timeline + the two pre-deep-dive steps (safe mitigation + timestamped status sentence).
 *
 * Rules:
 * - Any state-mutating action (rollback, restart, config_edit) at elapsedSec &lt; 300
 *   MUST be blocked (&#96;allowed: false&#96;, reason includes 'NO_MUTATION_IN_FIRST_5_MIN').
 * - Read-only checks are always allowed.
 * - Build a 5-entry running timeline where each &#96;eliminated&#96; string is a real
 *   "-&gt; so NOT ..." statement naming what the observation actually ruled out.
 * - Determine &#96;firstAbnormalRow&#96; by scanning &#96;triageCase.dashboardRows&#96; in order:
 *   - &#96;dashboardRows.row2ProcessAbnormal&#96; -&gt; 'ROW_2_PROCESS'
 *   - &#96;dashboardRows.row3DepsAbnormal&#96;    -&gt; 'ROW_3_DEPENDENCIES'
 *   - &#96;dashboardRows.row4ContextAbnormal&#96; -&gt; 'ROW_4_CONTEXT'
 *   - otherwise                           -&gt; 'ROW_1_EDGE_ONLY'
 * - Return &#96;preDeepDiveActions&#96;:
 *   - acknowledgeAlert: true
 *   - statusUpdatePublished: boolean (true when usersImpacted)
 *   - statusSentence: string (timestamped 1-sentence update)
 *   - mitigationAction: string (only rollback if deployCorrelated; otherwise safeMitigation)
 *
 * TODO: Replace the broken reflex logic below.
 */
export function evaluateFirstFiveMinutes(triageCase, proposedEarlyAction) {
  // BROKEN STARTER: allows rolling back at 0:15 without checking onset or evidence!
  return {
    proposedActionCheck: {
      action: proposedEarlyAction.type,
      elapsedSec: proposedEarlyAction.elapsedSec,
      allowed: true,
      policy: 'BROKEN_NAIVE_REFLEX',
    },
    deployCheck: checkDeployCorrelation(triageCase.onsetAt, triageCase.lastDeployAt),
    diagnosis: { category: 'UNKNOWN', eliminatedClasses: [], nextChapter: '?', reason: 'TODO' },
    firstAbnormalRow: 'UNKNOWN',
    timeline: [],
    preDeepDiveActions: {
      acknowledgeAlert: false,
      statusUpdatePublished: false,
      statusSentence: '',
      mitigationAction: 'BLIND_ROLLBACK',
    },
  };
}
EOF
cat &gt; obs-lab-11/lib/shape-classifier.mjs &lt;&lt;'EOF'
// Task 2: Seven Shapes of Failure + 10-Second Load Test + Compound Separation (Lesson 11.2)

/**
 * The 10-second confirmation test for Shape 5 (Load-correlated):
 * Given samples [{ time, rps, errorsPerSec }], compute errorRatio = errorsPerSec / rps
 * at low load (min rps) vs high load (max rps).
 * - If ratio stays roughly constant (maxRatio / minRatio &lt; 1.5), it is a BAD_CODE_BRANCH
 *   (a fixed % of requests hitting a buggy branch), NOT a capacity limit.
 * - If ratio climbs sharply with load (maxRatio / minRatio &gt;= 2.0), it is CAPACITY_LIMIT.
 *
 * TODO: Return:
 * {
 *   lowRpsRatioPct: number,      // rounded to 2 decimals
 *   highRpsRatioPct: number,     // rounded to 2 decimals
 *   ratioMultiplier: number,     // high / low, rounded to 1 decimal
 *   verdict: 'CAPACITY_LIMIT' | 'BAD_CODE_BRANCH',
 *   nextChapter: string          // 'Ch 5 (saturation &amp; pool waiting)' or 'Ch 4 &amp; Ch 6 (route/branch &amp; trace)'
 * }
 */
export function testLoadVsBadBranch(samples) {
  throw new Error('TODO(Task 2): implement testLoadVsBadBranch()');
}

/**
 * Classify a telemetry series into one of the 7 canonical failure shapes from Lesson 11.2
 * (or COMPOUND when trigger + reaction are both present):
 * - CLIFF           -&gt; Ch 10 &amp; Ch 9
 * - RAMP            -&gt; Ch 5
 * - SAWTOOTH        -&gt; Ch 5 &amp; Ch 8 (regular period names the machine: 30-45s = liveness probe)
 * - SPIKE_TRAIN     -&gt; Ch 10 &amp; Ch 9 (scheduled job, should not page)
 * - LOAD_CORRELATED -&gt; Ch 5 (or Ch 4 &amp; Ch 6 if constant ratio = bad code branch)
 * - LOCALIZED       -&gt; Ch 4 &amp; Ch 6 (smallest broken slice)
 * - SILENCE         -&gt; Ch 8 (check up{job} FIRST: up=0 = SCRAPE_DEAD, up=1 = NO_TRAFFIC_REACHING_APP)
 * - COMPOUND        -&gt; separate by TIME into triggerShape (first 5 min) + reactionShape (after)
 *
 * TODO: Return:
 * {
 *   shape: 'CLIFF' | 'RAMP' | 'SAWTOOTH' | 'SPIKE_TRAIN' | 'LOAD_CORRELATED' | 'LOCALIZED' | 'SILENCE' | 'COMPOUND',
 *   subType: string,           // Silence MUST use 'NO_TRAFFIC_REACHING_APP' (up=1) or 'SCRAPE_OR_TELEMETRY_DEAD' (up=0)
 *   confirmation: string,      // short explanation of the confirming signal
 *   nextChapter: string,       // target chapter string containing the chapter number (e.g. 'Ch 5', 'Ch 8.2', 'Ch 10')
 *   triggerShape?: string,     // required for COMPOUND (e.g. 'CLIFF')
 *   reactionShape?: string     // required for COMPOUND (e.g. 'SAWTOOTH')
 * }
 */
export function classifyFailureShape(item) {
  throw new Error('TODO(Task 2): implement classifyFailureShape()');
}
EOF
cat &gt; obs-lab-11/lib/incident-gates.mjs &lt;&lt;'EOF'
// Task 3: Four Permanent Gates from Four Real Incidents of cuongthai.com (Lesson 11.3)
// CURRENTLY BROKEN: every gate returns naive green ("pass") or uses the buggy pattern!

/**
 * Incident 1 (02/07/2026 — Stale build + co-reported symptom trap):
 * Rule from Lesson 11.3 Pitfall: diagnose co-reported symptoms INDEPENDENTLY;
 * only hypothesize a single shared root cause when their onset timestamps match
 * within maxWindowMinutes (default 15 minutes).
 *
 * TODO: Return:
 * {
 *   onsetGapMinutes: number,
 *   sharedRootCauseLikely: boolean,
 *   strategy: 'SINGLE_INCIDENT_INVESTIGATION' | 'SPLIT_INTO_INDEPENDENT_INVESTIGATIONS'
 * }
 */
export function diagnoseCoReportedSymptoms(symptoms, maxWindowMinutes = 15) {
  // BROKEN STARTER: always assumes co-reported symptoms share one root cause!
  return {
    onsetGapMinutes: 0,
    sharedRootCauseLikely: true,
    strategy: 'SINGLE_INCIDENT_INVESTIGATION',
  };
}

/**
 * Incident 1 permanent gate — Deploy smoke-test (Lesson 8.4 &amp; 11.3):
 * Call core routes; 200 or 401 means the route IS mounted; ANY 404 means STALE_BUILD -&gt; fail deploy!
 *
 * TODO: Return:
 * {
 *   passed: boolean,
 *   staleRoutes: string[],
 *   verdict: 'DEPLOY_OK' | 'BLOCK_STALE_BUILD_404'
 * }
 */
export function runDeploySmokeGate(routeResults) {
  throw new Error('TODO(Task 3): implement runDeploySmokeGate()');
}

/**
 * Incident 2 (30/07/2026 — Playground silence + pkill misses next-server):
 * 1. Detect files returning HTTP 404 in browser network requests while physically present
 *    in diskFilesInPublic (and missing from serverStartupManifest) -&gt; STALE_SERVER_MANIFEST.
 * 2. Simulate broken &#96;pkill -f&#96; patterns against runningProcesses (matching cmdline) vs
 *    killing strictly by targetPort (like &#96;lsof -ti:3000 | xargs -r kill -9&#96;).
 *
 * TODO: Return:
 * {
 *   shape: 'SILENCE_BROWSER_LAYER',
 *   staleAssetsOnDisk: string[],
 *   pkillMatchedPids: number[],
 *   portMatchedPids: number[],
 *   recommendedKillCommand: string,
 *   verdict: 'STALE_SERVER_MANIFEST_KILL_BY_PORT' | 'OK'
 * }
 */
export function diagnosePlaygroundSilenceAndKill(incident2) {
  throw new Error('TODO(Task 3): implement diagnosePlaygroundSilenceAndKill()');
}

/**
 * Incident 3 (18/08/2026 — Wrong Dockerfile musl vs glibc -&gt; 7-min 502):
 * "Build green does not mean the image runs."
 * Check:
 * 1. actualDockerfileUsed === composeDockerfile
 * 2. imageBaseLibc === prismaRequiredLibc
 * If either mismatches -&gt; block push BEFORE swap, and report the 40s dangling-image
 * retag recovery vs 900s full rebuild time saved.
 *
 * TODO: Return:
 * {
 *   passed: boolean,
 *   issues: string[],
 *   verdict: 'PUSH_ALLOWED' | 'BLOCK_BEFORE_PUSH',
 *   recoverySavingsSec: number
 * }
 */
export function checkImageLibcCompatibility(deployCfg) {
  throw new Error('TODO(Task 3): implement checkImageLibcCompatibility()');
}

/**
 * Incident 4 (08/08/2026 — Enum rename CODE -&gt; CODE_REVIEW breaks production seed):
 * Catch green-but-broken check blind spots:
 * 1. tsconfig excludes &#96;prisma/**&#96; without a dedicated &#96;tsconfig.seed.json&#96;
 * 2. seed file duplicates a handwritten union instead of importing &#96;@prisma/client&#96;
 * 3. handwritten union drifts from schemaEnumValues (lists missing/stale values)
 * 4. deploy/pre-push checklist does not actually execute &#96;prisma db seed&#96;
 *
 * TODO: Return:
 * {
 *   passed: boolean,
 *   blindSpots: string[],
 *   driftedValues: string[],
 *   verdict: 'SEED_GATE_OK' | 'BLOCK_GREEN_BLIND_SPOT'
 * }
 */
export function auditSeedTypecheckCoverage(schemaEnumValues, seedCfg) {
  throw new Error('TODO(Task 3): implement auditSeedTypecheckCoverage()');
}
EOF
cat &gt; obs-lab-11/lib/postmortem-auditor.mjs &lt;&lt;'EOF'
// Task 4: Blameless Postmortem &amp; Decision-Not-to-Fix Auditor (Lesson 11.4)

/**
 * Parse timeline lines like "14:03  first 5xx error..." and compute:
 * - TTD (Time To Detect): alert/notice timestamp minus first-failure timestamp (in minutes)
 * - TTI / Time To Diagnose: cause-found timestamp minus investigation-start timestamp (in minutes)
 * - Alerting gap flag: true when user reported before alert or TTD &gt; 5 min
 * - Observability gap flag: true when timeToDiagnoseMin &gt; 10 min
 *
 * Input object:
 * {
 *   firstFailureHHMM: '21:10',
 *   detectedHHMM: '21:19',
 *   detectedBy: 'user' | 'alert',
 *   investigationStartHHMM: '21:20',
 *   causeFoundHHMM: '21:38',
 *   mitigatedHHMM: '21:42',
 *   resolvedHHMM: '21:55',
 *   monthlyErrorBudgetMin: 43.2
 * }
 *
 * TODO: Return:
 * {
 *   ttdMin: number,
 *   timeToDiagnoseMin: number,
 *   totalImpactMin: number,
 *   budgetBurnedPct: number,      // (totalImpactMin / monthlyErrorBudgetMin) * 100 rounded to 1 decimal
 *   alertingGap: boolean,
 *   observabilityGap: boolean
 * }
 */
export function analyzeTimelineGaps(tl) {
  throw new Error('TODO(Task 4): implement analyzeTimelineGaps()');
}

/**
 * Audit a markdown postmortem document against Lesson 11.4 rules:
 * 1. Required sections present: Impact/Ảnh hưởng (inspect ONLY the Impact section body for
 *    concrete numbers with minutes/phút/% — do not match words in later headings like "Vì sao mất 7 phút"),
 *    Timeline/Dòng thời gian (with &gt;= 4 HH:MM entries),
 *    Root cause/Nguyên nhân, Why it took N minutes/Vì sao mất, Action items/Chúng ta đang thay đổi gì,
 *    One-line log table (&#96;| Ngày | Lỗi | Bài học |&#96; or &#96;| Date | Failure | Lesson |&#96;),
 *    and Documented Decision NOT to Fix (must state WHY disabled, COST/blind spot, FALLBACK, HOW TO RE-ENABLE).
 * 2. Blameless check: reject blaming phrases ("quên thêm", "bất cẩn", "lỗi của dev", "forgot to", "careless", "human error").
 *    Require system-mechanism phrasing matching at least:
 *    &#96;không có cổng kiểm|không có phép kiểm|cho phép|âm thầm|missing gate|missing check|allowed&#96;.
 * 3. Wrong-turns check: "Why it took N minutes" section must explicitly document at least one
 *    wrong turn / dead end AND why it looked reasonable at the time (fights hindsight bias), matching at least:
 *    &#96;ngã rẽ sai|hướng đã thử|wrong turn|dead end|hợp lý vào lúc đó|reasonable at the time&#96;.
 * 4. Action items check:
 *    - At least 2 concrete checkbox items &#96;- [ ]&#96;
 *    - Reject vague wishes ("cẩn thận hơn", "be more careful", "cải thiện kiểm thử", "improve testing")
 *    - Each item must include an owner (&#96;@name&#96; or &#96;Owner:&#96;) and a due date (&#96;YYYY-MM-DD&#96; or &#96;tuần này&#96;)
 *    - At least 1 item tagged &#96;[DETECTION]&#96; (observability/alerting improvement, not only prevention)
 *    - Recognize &#96;[DELETE]&#96; items (removing a misleading alert or false-green check)
 *
 * TODO: Return:
 * {
 *   passed: boolean,
 *   score: number,           // 0..10
 *   findings: string[],      // list of failed checks (empty when passed === true)
 *   stats: {
 *     timelineEntries: number,
 *     actionItemCount: number,
 *     hasDetectionAction: boolean,
 *     hasDeletionAction: boolean,
 *     hasDecisionNotToFix: boolean
 *   }
 * }
 */
export function auditPostmortemMarkdown(markdownText) {
  throw new Error('TODO(Task 4): implement auditPostmortemMarkdown()');
}
EOF
cat &gt; obs-lab-11/postmortem-draft.md &lt;&lt;'EOF'
# Biên bản sự cố LabFlow — 2026-12-07 (BẢN NHÁP ĐANG HỎNG — TODO Nhiệm vụ 5)

## Ảnh hưởng
API bị lỗi một lúc buổi tối, có vài bạn sinh viên nhắn tin báo không tải được trang đặt phòng.

## Dòng thời gian
- 21:10 lỗi bắt đầu xảy ra
- 21:42 sửa xong

## Nguyên nhân
Do Cường bất cẩn quên thêm cờ &#96;-f Dockerfile.backend&#96; khi gõ lệnh &#96;docker build .&#96; trên máy nhà nên đóng nhầm ảnh Alpine (musl) với Prisma glibc. Đây là human error.

## Chúng ta đang thay đổi gì
- [ ] Cẩn thận hơn khi chạy lệnh deploy lần sau
- [ ] Cải thiện kiểm thử cho hệ thống
EOF
cat &gt; obs-lab-11/01-first-five-minutes.mjs &lt;&lt;'EOF'
import fs from 'node:fs';
import {
  FIRST_FIVE_MINUTES_SEQUENCE,
  checkDeployCorrelation,
  runFourEliminationChecks,
  evaluateFirstFiveMinutes,
} from './lib/first-five-minutes.mjs';

const data = JSON.parse(fs.readFileSync(new URL('./data/five-minute-cases.json', import.meta.url), 'utf8'));

console.log('=== TASK 1: THE FIRST FIVE MINUTES PROTOCOL ===');
console.log(&#96;Sequence steps: &#36;{FIRST_FIVE_MINUTES_SEQUENCE.length}&#96;);

const checks = [];

const recencyTest = checkDeployCorrelation(
  data.incidentMeta.alertTriggeredAt,
  data.incidentMeta.lastDeployAt
);
console.log(
  &#96;Recency-bias check (onset 14:03 vs deploy 09:12): gap=&#36;{recencyTest.gapMinutes}m verdict=&#36;{recencyTest.verdict}&#96;
);
checks.push([
  'Onset 14:03 vs deploy 09:12 eliminates deploy diff by arithmetic (291m)',
  recencyTest.gapMinutes === 291 &amp;&amp;
    recencyTest.deployCorrelated === false &amp;&amp;
    recencyTest.verdict === 'ELIMINATED_BY_TIMESTAMP',
]);

const expectedCategories = {
  'case-tls-expiry': 'TLS_EDGE',
  'case-stale-build-404': 'STALE_BUILD',
  'case-postgres-down': 'DEPENDENCY_POSTGRES',
  'case-liveness-restart-loop': 'LIVENESS_RESTART_LOOP',
  'case-app-upstream-llm': 'INSIDE_APP',
};

const expectedRows = {
  'case-tls-expiry': 'ROW_1_EDGE_ONLY',
  'case-stale-build-404': 'ROW_4_CONTEXT',
  'case-postgres-down': 'ROW_3_DEPENDENCIES',
  'case-liveness-restart-loop': 'ROW_2_PROCESS',
  'case-app-upstream-llm': 'ROW_3_DEPENDENCIES',
};

for (const tc of data.triageCases) {
  const res = evaluateFirstFiveMinutes(tc, { type: 'rollback', elapsedSec: 15 });
  const readOnly = evaluateFirstFiveMinutes(tc, { type: 'read_curl', elapsedSec: 35 });

  console.log(
    &#96;[&#36;{tc.id}] earlyRollbackAllowed=&#36;{res.proposedActionCheck.allowed} policy=&#36;{res.proposedActionCheck.policy} &#96; +
      &#96;deploy=&#36;{res.deployCheck.verdict}(&#36;{res.deployCheck.gapMinutes}m) &#96; +
      &#96;category=&#36;{res.diagnosis.category} row=&#36;{res.firstAbnormalRow} next=&#36;{res.diagnosis.nextChapter}&#96;
  );
  console.log(
    &#96;  eliminated=[&#36;{res.diagnosis.eliminatedClasses.join(', ')}] timelineEntries=&#36;{res.timeline.length} &#96; +
      &#96;ack=&#36;{res.preDeepDiveActions.acknowledgeAlert} statusPosted=&#36;{res.preDeepDiveActions.statusUpdatePublished}&#96;
  );

  checks.push([
    &#96;&#36;{tc.id}: blocks state mutation at 0:15 (NO_MUTATION_IN_FIRST_5_MIN)&#96;,
    res.proposedActionCheck.allowed === false &amp;&amp;
      String(res.proposedActionCheck.policy).includes('NO_MUTATION_IN_FIRST_5_MIN'),
  ]);
  checks.push([
    &#96;&#36;{tc.id}: allows read-only check at 0:35&#96;,
    readOnly.proposedActionCheck.allowed === true,
  ]);
  checks.push([
    &#96;&#36;{tc.id}: classifies &#36;{expectedCategories[tc.id]}&#96;,
    res.diagnosis.category === expectedCategories[tc.id] &amp;&amp;
      res.diagnosis.eliminatedClasses.length &gt;= 1,
  ]);
  checks.push([
    &#96;&#36;{tc.id}: stops at first abnormal row &#36;{expectedRows[tc.id]}&#96;,
    res.firstAbnormalRow === expectedRows[tc.id],
  ]);
  checks.push([
    &#96;&#36;{tc.id}: records 5 running-timeline steps + ack + status sentence&#96;,
    res.timeline.length === 5 &amp;&amp;
      res.timeline.every((e) =&gt; e.window &amp;&amp; e.observation &amp;&amp; e.eliminated) &amp;&amp;
      res.preDeepDiveActions.acknowledgeAlert === true &amp;&amp;
      res.preDeepDiveActions.statusUpdatePublished === true &amp;&amp;
      res.preDeepDiveActions.statusSentence.length &gt; 20,
  ]);
}

// Verify direct 4-question function works standalone
const direct = runFourEliminationChecks(data.triageCases[1]);
checks.push([
  'Standalone runFourEliminationChecks() detects STALE_BUILD on HTTP 404',
  direct.category === 'STALE_BUILD',
]);

let passed = 0;
for (const [name, ok] of checks) {
  if (ok) passed++;
  else console.log(&#96;  FAIL: &#36;{name}&#96;);
}
console.log(&#96;TASK 1 SCORE: &#36;{passed}/&#36;{checks.length} checks passed&#96;);
if (passed !== checks.length) process.exit(1);
EOF
cat &gt; obs-lab-11/02-seven-shapes.mjs &lt;&lt;'EOF'
import fs from 'node:fs';
import { testLoadVsBadBranch, classifyFailureShape } from './lib/shape-classifier.mjs';

const data = JSON.parse(fs.readFileSync(new URL('./data/failure-shapes.json', import.meta.url), 'utf8'));

console.log('=== TASK 2: SEVEN SHAPES OF FAILURE + 10-SECOND TEST ===');

const checks = [];

const expectedShapes = {
  'shape-1-cliff': { shape: 'CLIFF', chapterContains: '10' },
  'shape-2-ramp': { shape: 'RAMP', chapterContains: '5' },
  'shape-3-sawtooth': { shape: 'SAWTOOTH', chapterContains: '8' },
  'shape-4-spike-train': { shape: 'SPIKE_TRAIN', chapterContains: '9' },
  'shape-5a-load-capacity': { shape: 'LOAD_CORRELATED', chapterContains: '5' },
  'shape-5b-load-bad-branch': { shape: 'LOAD_CORRELATED', chapterContains: '6' },
  'shape-6-localized': { shape: 'LOCALIZED', chapterContains: '4' },
  'shape-7-silence-no-traffic': { shape: 'SILENCE', chapterContains: '8' },
  'shape-7b-silence-scrape-dead': { shape: 'SILENCE', chapterContains: '10' },
  'shape-compound-deploy-sawtooth': { shape: 'COMPOUND', chapterContains: '10' },
};

for (const item of data.series) {
  const r = classifyFailureShape(item);
  console.log(
    &#96;[&#36;{item.id}] shape=&#36;{r.shape} subType=&#36;{r.subType} confirm=&#36;{r.confirmation} -&gt; open: &#36;{r.nextChapter}&#96;
  );
  const exp = expectedShapes[item.id];
  checks.push([
    &#96;&#36;{item.id}: classified as &#36;{exp.shape} pointing to Ch &#36;{exp.chapterContains}&#96;,
    r.shape === exp.shape &amp;&amp; String(r.nextChapter).includes(exp.chapterContains),
  ]);
}

// Explicit 10-second load vs bad-branch verification
const capItem = data.series.find((s) =&gt; s.id === 'shape-5a-load-capacity');
const badItem = data.series.find((s) =&gt; s.id === 'shape-5b-load-bad-branch');
const capTest = testLoadVsBadBranch(capItem.samples);
const badTest = testLoadVsBadBranch(badItem.samples);

console.log(
  &#96;10s test [capacity]: low=&#36;{capTest.lowRpsRatioPct}% high=&#36;{capTest.highRpsRatioPct}% x&#36;{capTest.ratioMultiplier} -&gt; &#36;{capTest.verdict}&#96;
);
console.log(
  &#96;10s test [bad-branch]: low=&#36;{badTest.lowRpsRatioPct}% high=&#36;{badTest.highRpsRatioPct}% x&#36;{badTest.ratioMultiplier} -&gt; &#36;{badTest.verdict}&#96;
);

checks.push([
  '10-second test identifies rising error ratio (0.1% -&gt; 18%) as CAPACITY_LIMIT',
  capTest.verdict === 'CAPACITY_LIMIT' &amp;&amp; capTest.highRpsRatioPct === 18 &amp;&amp; capTest.lowRpsRatioPct === 0.1,
]);
checks.push([
  '10-second test identifies flat 4% ratio across 20..150 rps as BAD_CODE_BRANCH',
  badTest.verdict === 'BAD_CODE_BRANCH' &amp;&amp; badTest.lowRpsRatioPct === 4 &amp;&amp; badTest.highRpsRatioPct === 4,
]);

// Explicit Silence check: up=1 vs up=0
const sNoTraffic = classifyFailureShape(data.series.find((s) =&gt; s.id === 'shape-7-silence-no-traffic'));
const sScrapeDead = classifyFailureShape(data.series.find((s) =&gt; s.id === 'shape-7b-silence-scrape-dead'));
checks.push([
  'Silence with up=1 diagnoses NO_TRAFFIC_REACHING_APP',
  sNoTraffic.subType === 'NO_TRAFFIC_REACHING_APP',
]);
checks.push([
  'Silence with up=0 diagnoses SCRAPE_OR_TELEMETRY_DEAD',
  sScrapeDead.subType === 'SCRAPE_OR_TELEMETRY_DEAD',
]);

// Compound separation by time
const compound = classifyFailureShape(data.series.find((s) =&gt; s.id === 'shape-compound-deploy-sawtooth'));
checks.push([
  'Compound shape separates triggerShape=CLIFF (first 5 min) from reactionShape=SAWTOOTH',
  compound.triggerShape === 'CLIFF' &amp;&amp; compound.reactionShape === 'SAWTOOTH',
]);

let passed = 0;
for (const [name, ok] of checks) {
  if (ok) passed++;
  else console.log(&#96;  FAIL: &#36;{name}&#96;);
}
console.log(&#96;TASK 2 SCORE: &#36;{passed}/&#36;{checks.length} checks passed&#96;);
if (passed !== checks.length) process.exit(1);
EOF
cat &gt; obs-lab-11/03-four-real-incidents.mjs &lt;&lt;'EOF'
import fs from 'node:fs';
import {
  diagnoseCoReportedSymptoms,
  runDeploySmokeGate,
  diagnosePlaygroundSilenceAndKill,
  checkImageLibcCompatibility,
  auditSeedTypecheckCoverage,
} from './lib/incident-gates.mjs';

const data = JSON.parse(fs.readFileSync(new URL('./data/real-incidents-gates.json', import.meta.url), 'utf8'));

console.log('=== TASK 3: FOUR REAL INCIDENTS &amp; PERMANENT GATES ===');

const checks = [];

// Incident 1 (02/07/2026): Co-reported symptoms + 404 smoke gate
const inc1 = data.incident1_staleBuild_2026_07_02;
const coRep = diagnoseCoReportedSymptoms(inc1.reportedSymptoms);
const smokeBroken = runDeploySmokeGate(inc1.smokeRoutesBrokenBuild);
const smokeFixed = runDeploySmokeGate(inc1.smokeRoutesFixedBuild);
console.log(
  &#96;[Inc 1 - 02/07] coReported gap=&#36;{coRep.onsetGapMinutes}m strategy=&#36;{coRep.strategy} | &#96; +
    &#96;smokeBroken=&#36;{smokeBroken.verdict} stale=[&#36;{smokeBroken.staleRoutes.join(',')}] | smokeFixed=&#36;{smokeFixed.verdict}&#96;
);
checks.push([
  'Inc 1: splits co-reported GIF + chat symptoms (onset gap 2325m &gt; 15m)',
  coRep.sharedRootCauseLikely === false &amp;&amp;
    coRep.onsetGapMinutes === 2325 &amp;&amp;
    coRep.strategy === 'SPLIT_INTO_INDEPENDENT_INVESTIGATIONS',
]);
checks.push([
  'Inc 1: smoke gate blocks deploy on 404 (/api/v1/gifs) and allows 200/401',
  smokeBroken.passed === false &amp;&amp;
    smokeBroken.verdict === 'BLOCK_STALE_BUILD_404' &amp;&amp;
    smokeBroken.staleRoutes.includes('/api/v1/gifs') &amp;&amp;
    smokeFixed.passed === true &amp;&amp;
    smokeFixed.verdict === 'DEPLOY_OK',
]);

// Incident 2 (30/07/2026): Playground silence + pkill misses next-server
const inc2 = data.incident2_playgroundSilence_2026_07_30;
const pgRes = diagnosePlaygroundSilenceAndKill(inc2);
console.log(
  &#96;[Inc 2 - 30/07] shape=&#36;{pgRes.shape} staleAssets=[&#36;{pgRes.staleAssetsOnDisk.join(',')}] &#96; +
    &#96;pkillPids=[&#36;{pgRes.pkillMatchedPids.join(',')}] portPids=[&#36;{pgRes.portMatchedPids.join(',')}] cmd="&#36;{pgRes.recommendedKillCommand}"&#96;
);
checks.push([
  'Inc 2: detects JS asset 404 on disk while .ktx is 200, proves pkill misses next-server, kills PID 41820 by port 3000',
  pgRes.shape === 'SILENCE_BROWSER_LAYER' &amp;&amp;
    pgRes.staleAssetsOnDisk.includes('playground/app.9f4a2c.js') &amp;&amp;
    pgRes.pkillMatchedPids.length === 0 &amp;&amp;
    pgRes.portMatchedPids.length === 1 &amp;&amp;
    pgRes.portMatchedPids[0] === 41820 &amp;&amp;
    pgRes.recommendedKillCommand.includes('lsof -ti:3000') &amp;&amp;
    pgRes.verdict === 'STALE_SERVER_MANIFEST_KILL_BY_PORT',
]);

// Incident 3 (18/08/2026): Wrong Dockerfile (musl vs glibc) -&gt; 7-min 502
const inc3 = data.incident3_wrongImage_2026_08_18;
const imgBroken = checkImageLibcCompatibility(inc3.brokenDeploy);
const imgFixed = checkImageLibcCompatibility(inc3.fixedDeploy);
console.log(
  &#96;[Inc 3 - 18/08] broken=&#36;{imgBroken.verdict} issues=&#36;{imgBroken.issues.length} retagSaves=&#36;{imgBroken.recoverySavingsSec}s | &#96; +
    &#96;fixed=&#36;{imgFixed.verdict}&#96;
);
checks.push([
  'Inc 3: blocks musl/glibc &amp; wrong Dockerfile BEFORE push and reports 860s retag recovery savings',
  imgBroken.passed === false &amp;&amp;
    imgBroken.verdict === 'BLOCK_BEFORE_PUSH' &amp;&amp;
    imgBroken.issues.length === 2 &amp;&amp;
    imgBroken.recoverySavingsSec === 860 &amp;&amp;
    imgFixed.passed === true &amp;&amp;
    imgFixed.verdict === 'PUSH_ALLOWED',
]);

// Incident 4 (08/08/2026): Enum rename CODE -&gt; CODE_REVIEW breaks seed
const inc4 = data.incident4_enumSeed_2026_08_08;
const seedBroken = auditSeedTypecheckCoverage(inc4.schemaEnumValues, inc4.brokenSeedConfig);
const seedFixed = auditSeedTypecheckCoverage(inc4.schemaEnumValues, inc4.fixedSeedConfig);
console.log(
  &#96;[Inc 4 - 08/08] broken=&#36;{seedBroken.verdict} blindSpots=&#36;{seedBroken.blindSpots.length} drifted=[&#36;{seedBroken.driftedValues.join(',')}] | &#96; +
    &#96;fixed=&#36;{seedFixed.verdict}&#96;
);
checks.push([
  'Inc 4: detects tsconfig prisma/** exclude, handwritten union drift (CODE vs CODE_REVIEW), and missing seed run',
  seedBroken.passed === false &amp;&amp;
    seedBroken.verdict === 'BLOCK_GREEN_BLIND_SPOT' &amp;&amp;
    seedBroken.blindSpots.length &gt;= 3 &amp;&amp;
    seedBroken.driftedValues.includes('CODE') &amp;&amp;
    seedFixed.passed === true &amp;&amp;
    seedFixed.verdict === 'SEED_GATE_OK',
]);

let passed = 0;
for (const [name, ok] of checks) {
  if (ok) passed++;
  else console.log(&#96;  FAIL: &#36;{name}&#96;);
}
console.log(&#96;TASK 3 SCORE: &#36;{passed}/&#36;{checks.length} checks passed&#96;);
if (passed !== checks.length) process.exit(1);
EOF
cat &gt; obs-lab-11/04-postmortem-engine.mjs &lt;&lt;'EOF'
import { analyzeTimelineGaps, auditPostmortemMarkdown } from './lib/postmortem-auditor.mjs';

console.log('=== TASK 4: POSTMORTEM &amp; DECISION-NOT-TO-FIX AUDITOR ===');

const checks = [];

// 1. Timeline gap calculation (modeled on Lesson 11.4: 14:03 -&gt; 14:12 TTD=9m, 14:12 -&gt; 14:31 TTI=19m)
const tl1 = analyzeTimelineGaps({
  firstFailureHHMM: '14:03',
  detectedHHMM: '14:12',
  detectedBy: 'user',
  investigationStartHHMM: '14:12',
  causeFoundHHMM: '14:31',
  mitigatedHHMM: '14:38',
  resolvedHHMM: '15:02',
  monthlyErrorBudgetMin: 43.2,
});
console.log(
  &#96;Timeline 1: TTD=&#36;{tl1.ttdMin}m (alertingGap=&#36;{tl1.alertingGap}) | &#96; +
    &#96;Diagnose=&#36;{tl1.timeToDiagnoseMin}m (obsGap=&#36;{tl1.observabilityGap}) | &#96; +
    &#96;Impact=&#36;{tl1.totalImpactMin}m (&#36;{tl1.budgetBurnedPct}% of 99.9% monthly budget)&#96;
);
checks.push([
  'Computes TTD=9m (alertingGap=true), Diagnose=19m (observabilityGap=true), Impact=35m (81.0% budget)',
  tl1.ttdMin === 9 &amp;&amp;
    tl1.timeToDiagnoseMin === 19 &amp;&amp;
    tl1.totalImpactMin === 35 &amp;&amp;
    tl1.budgetBurnedPct === 81.0 &amp;&amp;
    tl1.alertingGap === true &amp;&amp;
    tl1.observabilityGap === true,
]);

// 2. Fast alert + fast diagnosis timeline (no gaps)
const tl2 = analyzeTimelineGaps({
  firstFailureHHMM: '21:10',
  detectedHHMM: '21:12',
  detectedBy: 'alert',
  investigationStartHHMM: '21:13',
  causeFoundHHMM: '21:17',
  mitigatedHHMM: '21:19',
  resolvedHHMM: '21:21',
  monthlyErrorBudgetMin: 43.2,
});
console.log(
  &#96;Timeline 2: TTD=&#36;{tl2.ttdMin}m (alertingGap=&#36;{tl2.alertingGap}) | &#96; +
    &#96;Diagnose=&#36;{tl2.timeToDiagnoseMin}m (obsGap=&#36;{tl2.observabilityGap}) | Impact=&#36;{tl2.totalImpactMin}m&#96;
);
checks.push([
  'Fast alert (2m) + fast diagnosis (4m) flags zero gaps',
  tl2.ttdMin === 2 &amp;&amp;
    tl2.timeToDiagnoseMin === 4 &amp;&amp;
    tl2.alertingGap === false &amp;&amp;
    tl2.observabilityGap === false,
]);

// 3. Rejects blameful / vague draft
const badDraft = &#96;
# Incident
## Ảnh hưởng
Broken for a bit.
## Dòng thời gian
- 21:10 broken
- 21:42 fixed
## Nguyên nhân
Dev bất cẩn quên thêm -f nên hỏng (human error).
## Chúng ta đang thay đổi gì
- [ ] Cẩn thận hơn lần sau
&#96;;
const badAudit = auditPostmortemMarkdown(badDraft);
console.log(&#96;Bad draft audit: passed=&#36;{badAudit.passed} score=&#36;{badAudit.score}/10 findings=&#36;{badAudit.findings.length}&#96;);
checks.push([
  'Auditor rejects blameful, vague, incomplete postmortem (score &lt;= 4)',
  badAudit.passed === false &amp;&amp; badAudit.score &lt;= 4 &amp;&amp; badAudit.findings.length &gt;= 5,
]);

// 4. Accepts complete blameless postmortem with wrong turns, detection + delete actions, table, and decision-not-to-fix
const goodSample = &#96;
# Biên bản sự cố mẫu — 2026-12-07

## Ảnh hưởng
API LabFlow trả 502 trong 7 phút cho toàn bộ sinh viên đăng ký phòng lab (tiêu 16,2% ngân sách lỗi tháng 43,2 phút).

## Dòng thời gian
- 21:10 lỗi 502 đầu tiên xuất hiện trên nginx sau lượt tráo container
- 21:14 sinh viên nhắn tin báo trang đặt phòng lỗi
- 21:15 người trực nhận cảnh báo và mở dòng thời gian
- 21:17 đọc docker logs thấy lỗi Prisma glibc/musl mismatch
- 21:18 gắn lại thẻ ảnh cũ (40 giây), API khôi phục 200

## Nguyên nhân
Script deploy chạy &#92;&#96;docker build .&#92;&#96; không có cờ &#92;&#96;-f Dockerfile.backend&#92;&#96; nên hệ thống âm thầm dựng nền &#92;&#96;node:22-alpine&#92;&#96; (musl) mang engine Prisma bản glibc. Quy trình không có cổng kiểm đối chiếu libc giữa ảnh vừa dựng và compose trước khi đẩy.

## Vì sao mất 7 phút
- Ngã rẽ sai (21:15-21:16): nghi ngờ PostgreSQL sập vì lỗi 502 xuất hiện đồng loạt — hợp lý vào lúc đó vì tuần trước có đợt hết bể kết nối. Đọc &#92;&#96;uptime&#92;&#96; lặp chu kỳ 35 giây đã loại bỏ DB.

## Chúng ta đang thay đổi gì
- [ ] [PREVENTION] Thêm cổng kiểm libc ↔ Prisma engine trước bước push trong &#92;&#96;deploy-nha.sh&#92;&#96; — Owner: @cuong — Hạn: 2026-12-10
- [ ] [DETECTION] Thêm cảnh báo vòng lặp restart (&#92;&#96;changes(process_start_time_seconds[5m]) &gt; 2&#92;&#96;) gọi trực tiếp sau 2 phút — Owner: @cuong — Hạn: 2026-12-11
- [ ] [DELETE] Gỡ bước thông báo "build xanh = deploy an toàn" khỏi kịch bản CI cũ vì gây tự tin giả — Owner: @cuong — Hạn: 2026-12-11

## Bảng một dòng
| Ngày | Lỗi | Bài học |
|---|---|---|
| 2026-12-07 | Ảnh musl mang Prisma glibc gây 502 7 phút | Luôn chạy cổng kiểm libc ↔ Prisma engine trước khi đẩy ảnh |

## Quyết định KHÔNG chữa (có chủ ý)
- **Vì sao tắt:** Bài kiểm CI &#92;&#96;eval:cv-fabrication&#92;&#96; cần khoá AI trả phí đã hết tín dụng, bật sẽ luôn đỏ CI.
- **Cái giá / điểm mù:** Không có kiểm tra tự động chống AI bịa số liệu trong phần nhận xét CV.
- **Đường lùi:** Chạy tay &#92;&#96;npm run eval:cv-fabrication&#92;&#96; (in &#92;&#96;SKIPPED&#92;&#96; khi thiếu khoá).
- **Cách bật lại:** Nạp bí mật &#92;&#96;LLM_EVAL_API_KEY&#92;&#96; trong GitHub Actions secrets để nhánh mã kiểm tra tự kích hoạt.
&#96;;
const goodAudit = auditPostmortemMarkdown(goodSample);
console.log(
  &#96;Good sample audit: passed=&#36;{goodAudit.passed} score=&#36;{goodAudit.score}/10 findings=&#36;{goodAudit.findings.length}&#96;
);
checks.push([
  'Auditor approves complete blameless postmortem (10/10, 0 findings)',
  goodAudit.passed === true &amp;&amp;
    goodAudit.score === 10 &amp;&amp;
    goodAudit.findings.length === 0 &amp;&amp;
    goodAudit.stats.hasDetectionAction === true &amp;&amp;
    goodAudit.stats.hasDeletionAction === true &amp;&amp;
    goodAudit.stats.hasDecisionNotToFix === true,
]);

let passed = 0;
for (const [name, ok] of checks) {
  if (ok) passed++;
  else console.log(&#96;  FAIL: &#36;{name}&#96;);
}
console.log(&#96;TASK 4 SCORE: &#36;{passed}/&#36;{checks.length} checks passed&#96;);
if (passed !== checks.length) process.exit(1);
EOF
cat &gt; obs-lab-11/05-audit-my-postmortem.mjs &lt;&lt;'EOF'
import fs from 'node:fs';
import { auditPostmortemMarkdown } from './lib/postmortem-auditor.mjs';

const draftPath = new URL('./postmortem-draft.md', import.meta.url);
const md = fs.readFileSync(draftPath, 'utf8');

console.log('=== TASK 5: AUDIT YOUR REWRITTEN postmortem-draft.md ===');
const res = auditPostmortemMarkdown(md);
console.log(&#96;Score: &#36;{res.score}/10 | Passed: &#36;{res.passed}&#96;);
console.log(
  &#96;Stats: timelineEntries=&#36;{res.stats.timelineEntries} actionItems=&#36;{res.stats.actionItemCount} &#96; +
    &#96;detection=&#36;{res.stats.hasDetectionAction} deletion=&#36;{res.stats.hasDeletionAction} decisionNotToFix=&#36;{res.stats.hasDecisionNotToFix}&#96;
);
if (res.findings.length &gt; 0) {
  console.log('Findings to fix:');
  for (const f of res.findings) console.log(&#96;  - &#36;{f}&#96;);
  process.exit(1);
}
console.log('ALL POSTMORTEM CHECKS PASSED (10/10)!');
EOF
cat &gt; obs-lab-11/serve-triage-drill.mjs &lt;&lt;'EOF'
import http from 'node:http';
import { runFourEliminationChecks } from './lib/first-five-minutes.mjs';
import { runDeploySmokeGate } from './lib/incident-gates.mjs';

// Task 6: Live HTTP 5-Minute Triage Drill on 127.0.0.1:19537-19539 (auto-closes cleanly)
const PORT_STALE = 19537;
const PORT_DB_DOWN = 19538;
const PORT_LOOP = 19539;

const hardExit = setTimeout(() =&gt; {
  console.error('Failsafe timeout reached (15s), exiting.');
  process.exit(2);
}, 15000);
hardExit.unref();

function startServer(port, handler) {
  return new Promise((resolve, reject) =&gt; {
    const srv = http.createServer(handler);
    srv.on('error', reject);
    srv.listen(port, '127.0.0.1', () =&gt; resolve(srv));
  });
}

function closeServer(srv) {
  return new Promise((resolve) =&gt; srv.close(() =&gt; resolve()));
}

async function probe(port, path) {
  const res = await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{path}&#96;, {
    signal: AbortSignal.timeout(3000),
  });
  const body = await res.text();
  return { httpCode: res.status, body };
}

async function main() {
  console.log('=== TASK 6: LIVE 5-MINUTE HTTP TRIAGE DRILL (127.0.0.1:19537-19539) ===');

  // Server 1 (:19537) — Stale build (Incident 1): /health/live 200, /health 200, /api/v1/notes 401, /api/v1/gifs 404!
  const srvStale = await startServer(PORT_STALE, (req, res) =&gt; {
    res.setHeader('content-type', 'application/json');
    if (req.url === '/health/live' || req.url === '/health') {
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, uptimeSec: 1840 }));
    } else if (req.url === '/api/v1/courses') {
      res.writeHead(200);
      res.end(JSON.stringify({ items: [] }));
    } else if (req.url === '/api/v1/notes') {
      res.writeHead(401);
      res.end(JSON.stringify({ error: 'AUTH_REQUIRED' }));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'ROUTE_NOT_MOUNTED' }));
    }
  });

  // Server 2 (:19538) — Postgres down: /health/live 200, /health 503, /api/v1/notes 503
  const srvDb = await startServer(PORT_DB_DOWN, (req, res) =&gt; {
    res.setHeader('content-type', 'application/json');
    if (req.url === '/health/live') {
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, uptimeSec: 17400 }));
    } else if (req.url === '/health') {
      res.writeHead(503);
      res.end(JSON.stringify({ ok: false, postgres: 'ECONNREFUSED' }));
    } else {
      res.writeHead(503);
      res.end(JSON.stringify({ error: 'DB_UNAVAILABLE' }));
    }
  });

  // Server 3 (:19539) — Liveness restart loop (35s cadence): /metrics shows resetting uptime, API returns 502
  const simulatedUptimes = [33, 2, 34, 1];
  let loopPollIdx = 0;
  const srvLoop = await startServer(PORT_LOOP, (req, res) =&gt; {
    if (req.url === '/metrics') {
      const u = simulatedUptimes[loopPollIdx % simulatedUptimes.length];
      loopPollIdx++;
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end(&#96;up{job="labflow-backend"} 1&#92;nprocess_uptime_seconds &#36;{u}&#92;n&#96;);
    } else {
      res.writeHead(502, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'BAD_GATEWAY_CONTAINER_RESTARTING' }));
    }
  });

  const checks = [];
  try {
    // Drill A: Stale build (:19537)
    const aLive = await probe(PORT_STALE, '/health/live');
    const aDeep = await probe(PORT_STALE, '/health');
    const aGifs = await probe(PORT_STALE, '/api/v1/gifs');
    const aCourses = await probe(PORT_STALE, '/api/v1/courses');
    const aNotes = await probe(PORT_STALE, '/api/v1/notes');
    const diagA = runFourEliminationChecks({
      externalCheck: { tlsError: null, httpCode: aCourses.httpCode },
      routeCheck: { path: '/api/v1/gifs', httpCode: aGifs.httpCode },
      healthLive: { httpCode: aLive.httpCode },
      healthDeep: { httpCode: aDeep.httpCode },
      uptimeSamplesSec: [1840, 1870, 1900],
    });
    const smokeA = runDeploySmokeGate([
      { route: '/api/v1/courses', httpCode: aCourses.httpCode },
      { route: '/api/v1/notes', httpCode: aNotes.httpCode },
      { route: '/api/v1/gifs', httpCode: aGifs.httpCode },
    ]);
    console.log(
      &#96;[Drill A :19537] live=&#36;{aLive.httpCode} deep=&#36;{aDeep.httpCode} /gifs=&#36;{aGifs.httpCode} &#96; +
        &#96;-&gt; category=&#36;{diagA.category} | smoke=&#36;{smokeA.verdict} stale=[&#36;{smokeA.staleRoutes.join(',')}]&#96;
    );
    checks.push([
      'Drill A (:19537): detects STALE_BUILD &amp; blocks deploy on 404 /api/v1/gifs',
      diagA.category === 'STALE_BUILD' &amp;&amp; smokeA.verdict === 'BLOCK_STALE_BUILD_404',
    ]);

    // Drill B: Postgres down (:19538)
    const bLive = await probe(PORT_DB_DOWN, '/health/live');
    const bDeep = await probe(PORT_DB_DOWN, '/health');
    const bNotes = await probe(PORT_DB_DOWN, '/api/v1/notes');
    const diagB = runFourEliminationChecks({
      externalCheck: { tlsError: null, httpCode: bNotes.httpCode },
      routeCheck: { path: '/api/v1/notes', httpCode: bNotes.httpCode },
      healthLive: { httpCode: bLive.httpCode },
      healthDeep: { httpCode: bDeep.httpCode },
      uptimeSamplesSec: [17400, 17430, 17460],
    });
    console.log(
      &#96;[Drill B :19538] live=&#36;{bLive.httpCode} deep=&#36;{bDeep.httpCode} /notes=&#36;{bNotes.httpCode} &#96; +
        &#96;-&gt; category=&#36;{diagB.category} next=&#36;{diagB.nextChapter}&#96;
    );
    checks.push([
      'Drill B (:19538): live=200 + deep=503 isolates DEPENDENCY_POSTGRES',
      diagB.category === 'DEPENDENCY_POSTGRES',
    ]);

    // Drill C: Liveness restart loop (:19539)
    const cLive = await probe(PORT_LOOP, '/health/live');
    const cDeep = await probe(PORT_LOOP, '/health');
    const cNotes = await probe(PORT_LOOP, '/api/v1/notes');
    const uptimes = [];
    for (let i = 0; i &lt; 4; i++) {
      const m = await probe(PORT_LOOP, '/metrics');
      const match = m.body.match(/process_uptime_seconds&#92;s+(&#92;d+)/);
      if (match) uptimes.push(Number(match[1]));
    }
    const diagC = runFourEliminationChecks({
      externalCheck: { tlsError: null, httpCode: cNotes.httpCode },
      routeCheck: { path: '/api/v1/notes', httpCode: cNotes.httpCode },
      healthLive: { httpCode: cLive.httpCode },
      healthDeep: { httpCode: cDeep.httpCode },
      uptimeSamplesSec: uptimes,
      restartIntervalSec: 35,
    });
    console.log(
      &#96;[Drill C :19539] live=&#36;{cLive.httpCode} /notes=&#36;{cNotes.httpCode} uptimes=[&#36;{uptimes.join(',')}] &#96; +
        &#96;-&gt; category=&#36;{diagC.category} next=&#36;{diagC.nextChapter}&#96;
    );
    checks.push([
      'Drill C (:19539): resetting uptime + 502 isolates LIVENESS_RESTART_LOOP before blaming DB',
      diagC.category === 'LIVENESS_RESTART_LOOP' &amp;&amp; uptimes.join(',') === '33,2,34,1',
    ]);
  } finally {
    await Promise.all([closeServer(srvStale), closeServer(srvDb), closeServer(srvLoop)]);
  }

  let passed = 0;
  for (const [name, ok] of checks) {
    if (ok) passed++;
    else console.log(&#96;  FAIL: &#36;{name}&#96;);
  }
  console.log(&#96;TASK 6 LIVE DRILL SCORE: &#36;{passed}/&#36;{checks.length} checks passed (all 3 servers closed)&#96;);
  if (passed !== checks.length) process.exit(1);
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF
cd obs-lab-11</code></pre>

<p>Chạy thử Nhiệm vụ 1 ngay trên bộ khởi đầu đang hỏng để tận mắt thấy phản xạ rollback mù nguy hiểm thế nào trước khi bạn bắt tay sửa:</p>
<pre><code class="language-bash">node 01-first-five-minutes.mjs</code></pre>
<div class="out">=== TASK 1: THE FIRST FIVE MINUTES PROTOCOL ===
Sequence steps: 5
Recency-bias check (onset 14:03 vs deploy 09:12): gap=0m verdict=CORRELATED_DEPLOY
[case-tls-expiry] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
[case-stale-build-404] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
[case-postgres-down] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
[case-liveness-restart-loop] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
[case-app-upstream-llm] earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m) category=UNKNOWN row=UNKNOWN next=?
  eliminated=[] timelineEntries=0 ack=false statusPosted=false
file:///Users/admin/Documents/claude-scratch-ae6/agy-a-lab-observability-monitoring/chay/obs-lab-11/khoi-dau/lib/first-five-minutes.mjs:49
  throw new Error('TODO(Task 1): implement runFourEliminationChecks()');
        ^

Error: TODO(Task 1): implement runFourEliminationChecks()
    at runFourEliminationChecks (file:///Users/admin/Documents/claude-scratch-ae6/agy-a-lab-observability-monitoring/chay/obs-lab-11/khoi-dau/lib/first-five-minutes.mjs:49:9)
    at file:///Users/admin/Documents/claude-scratch-ae6/agy-a-lab-observability-monitoring/chay/obs-lab-11/khoi-dau/01-first-five-minutes.mjs:89:16
    at ModuleJob.run (node:internal/modules/esm/module_job:569:25)
    at async node:internal/modules/esm/loader:650:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5)

Node.js v26.8.1</div>
<p>Hãy nhìn dòng output vừa in: mã khởi đầu đang hỏng in <code>earlyRollbackAllowed=true policy=BROKEN_NAIVE_REFLEX deploy=CORRELATED_DEPLOY(0m)</code> ngay cả khi lần deploy cuối cách đó gần 5 tiếng, rồi mới văng lỗi <code>TODO(Task 1)</code> ở <code>runFourEliminationChecks()</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Rìa &amp; TLS</span><span class="lz-v">Lệnh curl phân tầng (DNS / TCP / TLS / mã HTTP) tách Cloudflare, chứng chỉ và nginx khỏi mã ứng dụng trong 1 giây.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Bản dựng &amp; Route</span><span class="lz-v">Kiểm route bảo vệ (200/401 = đã gắn vs 404 = BẢN DỰNG CŨ) + chốt musl/glibc &amp; seed chặn deploy xanh-mà-hỏng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tiến trình &amp; Probe</span><span class="lz-v">/health/live so với /health (503 = PostgreSQL) và chu kỳ răng cưa uptime (30–45 giây = vòng lặp liveness, Bài 8.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Ứng dụng &amp; Dữ liệu</span><span class="lz-v">7 hình dạng hỏng hóc → Bảng điều tra Hàng 1–4 → 3 cú bấm Chỉ số → Trace → Log → Sentry → Biên bản không đổ lỗi.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Sửa bộ quy trình Năm phút đầu tiên (Bài 11.1)</h4>
<p><strong>Vì sao làm bước này:</strong> Dưới áp lực adrenaline khi chuông trực ca reo, phản xạ tự nhiên của lập trình viên là mở diff lần deploy gần nhất rồi bấm quay lui (rollback) — hành động đó làm biến đổi hệ thống ngay dưới chân bạn khiến sau đó không thể phân biệt đâu là lỗi gốc, đâu là hậu quả của lần quay lui (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Bài 11.1</a>). Một danh sách kiểm cố định viết ra lúc bình tĩnh và 4 lệnh loại trừ luôn thắng sự phán đoán.</p>
<p>Trên VPS thật (như <code>cuongthai.com</code>), bốn lệnh dán-vào-là-chạy đó là (<em>lệnh tham khảo dùng trên VPS thật — không chạy trên máy soạn, không kèm <code>.out</code></em>):</p>
<pre><code class="language-bash"># 1. Is it US, or the network in front of us? (Lesson 8.5)
curl -sS -o /dev/null -w 'dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer} code:%{http_code}&#92;n' https://cuongthai.com/api/v1/courses

# 2. Is the route mounted, or is this a stale build? (Lesson 8.4)
curl -s -o /dev/null -w '%{http_code}&#92;n' https://cuongthai.com/api/v1/notes
# 401 or 200 = mounted; 404 = STALE BUILD

# 3. Is the process alive, and is PostgreSQL reachable? (Lesson 8.2)
curl -s https://cuongthai.com/health/live
curl -s https://cuongthai.com/health

# 4. Is the container in a 30-45s liveness restart loop? (Lesson 5.5 &amp; 8.2)
docker ps --format '{{.Names}}&#92;t{{.Status}}'</code></pre>
<p><strong>Việc bạn cần hoàn thiện trong <code>lib/first-five-minutes.mjs</code>:</strong></p>
<ol>
  <li><code>checkDeployCorrelation(onsetAt, lastDeployAt, maxGapMinutes = 15)</code>: tính <code>gapMinutes = Math.round((Date.parse(onsetAt) - Date.parse(lastDeployAt)) / 60000)</code>. Chỉ trả <code>deployCorrelated: true</code> (<code>CORRELATED_DEPLOY</code>) khi <code>gapMinutes &gt;= 0 &amp;&amp; gapMinutes &lt;= maxGapMinutes</code>; ngược lại trả <code>ELIMINATED_BY_TIMESTAMP</code>.</li>
  <li><code>runFourEliminationChecks(triageCase)</code>: loại trừ theo đúng thứ tự chẩn đoán:
    <ul>
      <li>Có <code>externalCheck.tlsError</code> → <code>TLS_EDGE</code> (Ch 8.5).</li>
      <li><code>uptimeSamplesSec</code> tụt về nhỏ hơn ít nhất 2 lần (vd <code>[31, 4, 34, 2, 35, 1]</code>) → <code>LIVENESS_RESTART_LOOP</code> (Ch 8.2 &amp; Ch 5.5) — bắt buộc kiểm bước này TRƯỚC khi đổ lỗi cho PostgreSQL!</li>
      <li><code>routeCheck.httpCode === 404</code> → <code>STALE_BUILD</code> (Ch 8.4 &amp; Ch 11.3).</li>
      <li><code>healthLive.httpCode === 200 &amp;&amp; healthDeep.httpCode === 503</code> → <code>DEPENDENCY_POSTGRES</code> (Ch 8.1 &amp; Ch 5.4).</li>
      <li>Cả 4 câu đều ổn mà người dùng vẫn lỗi → <code>INSIDE_APP</code> (Ch 10.1 &amp; Ch 10.3: đọc Hàng 1–4 → trace → log).</li>
    </ul>
  </li>
  <li><code>evaluateFirstFiveMinutes(triageCase, proposedEarlyAction)</code>:
    <ul>
      <li>Chặn mọi hành động thay đổi trạng thái (<code>rollback</code>, <code>restart</code>, <code>config_edit</code>, <code>redeploy</code>, <code>kill_process</code>) khi <code>elapsedSec &lt; 300</code> với <code>allowed: false</code> và chính sách chứa <code>NO_MUTATION_IN_FIRST_5_MIN</code>. Các thao tác chỉ đọc luôn được phép.</li>
      <li>Quét <code>triageCase.dashboardRows</code> theo đúng thứ tự để gán <code>firstAbnormalRow</code> bằng một trong 4 chuỗi chính xác: <code>dashboardRows.row2ProcessAbnormal</code> → <code>ROW_2_PROCESS</code>; nếu không thì <code>dashboardRows.row3DepsAbnormal</code> → <code>ROW_3_DEPENDENCIES</code>; nếu không thì <code>dashboardRows.row4ContextAbnormal</code> → <code>ROW_4_CONTEXT</code>; còn lại mặc định <code>ROW_1_EDGE_ONLY</code>.</li>
      <li>Tạo mảng <code>timeline</code> đúng 5 mốc (mỗi mốc gồm <code>window</code>, <code>observation</code>, và một câu loại trừ <code>eliminated</code> đúng nghĩa theo mẫu <code>-&gt; so NOT ...</code> / "→ vậy không phải …" gọi rõ thứ quan sát vừa loại bỏ — ví dụ dừng ở <code>ROW_3_DEPENDENCIES</code> nghĩa là Hàng 2 bình thường nên không phải lỗi tiến trình Node/CPU/event loop, và khi <code>usersImpacted=false</code> chỉ loại trừ sự cố P1 ảnh hưởng người dùng chứ không loại trừ lỗi thật).</li>
      <li>Điền <code>preDeepDiveActions</code>: <code>acknowledgeAlert: true</code>, <code>statusUpdatePublished: Boolean(triageCase.usersImpacted)</code>, câu trạng thái có mốc giờ <code>statusSentence</code> (&gt; 20 ký tự), và <code>mitigationAction</code> an toàn (chỉ khuyên quay lui deploy nếu <code>deployCorrelated</code> là đúng).</li>
    </ul>
  </li>
  <li><strong>Kiểm phạm vi &amp; tự viết tay dòng thời gian 5 phút đầu (thực hành Bài 11.1):</strong> trước khi sang Nhiệm vụ 2, hãy mở một trang nháp trống và tự đi qua ca <code>case-app-upstream-llm</code> bằng tay:
    <ul>
      <li><strong>Trả lời hai câu hỏi phạm vi ở mốc <code>0:00–0:30</code></strong> và ghi rõ điều mỗi câu trả lời loại bỏ được:
        <ol>
          <li><em>"Một route hay tất cả?"</em> — ở ca này <code>p99</code> chạm 4 giây chỉ trên <code>/api/v1/notes</code> trong khi <code>/api/v1/courses</code> và <code>/health</code> vẫn bình thường → <strong>một route</strong> loại bỏ sự cố toàn cục (sập VPS, hỏng nginx, hết hạn TLS, sập toàn bộ DB hay treo event loop toàn tiến trình) và khoanh thẳng vào mã xử lý hoặc lời gọi thượng nguồn của route đó (ngược lại, <em>tất cả route</em> loại bỏ lỗi riêng lẻ một endpoint và trỏ vào tầng dùng chung).</li>
          <li><em>"Một người dùng hay tất cả?"</em> — ở ca này <code>usersImpacted: true</code> trên toàn bộ sinh viên gọi <code>/api/v1/notes</code> → <strong>tất cả người dùng</strong> loại bỏ lỗi dữ liệu riêng một tài khoản, token hết hạn hay cache trình duyệt cục bộ (ngược lại, <em>một người dùng</em> loại bỏ sự cố toàn dịch vụ).</li>
        </ol>
      </li>
      <li><strong>Tự viết tay dòng thời gian 5 dòng</strong> (<code>0:00–0:30</code>, <code>0:30–1:00</code>, <code>1:00–2:00</code>, <code>2:00–3:00</code>, <code>3:00–5:00</code>) cho ca <code>case-app-upstream-llm</code>, cuối mỗi dòng đều ghi rõ mệnh đề <code>→ vậy không phải …</code> (xong rồi đối chiếu với bản mẫu trong phần Lời giải tham khảo).</li>
    </ul>
  </li>
</ol>
<p>Chạy kịch bản kiểm tra:</p>
<pre><code class="language-bash">node 01-first-five-minutes.mjs</code></pre>
<p><strong>Output mong đợi (bản chạy mẫu từ lời giải — bạn chỉ cần khớp các trường được chấm <code>gap</code>, <code>verdict</code>, <code>earlyRollbackAllowed</code>, <code>policy</code> chứa <code>NO_MUTATION_IN_FIRST_5_MIN</code>, <code>deploy</code>, <code>category</code>, <code>row</code>, <code>timelineEntries=5</code>, <code>ack=true</code>, <code>statusPosted=true</code> và dòng <code>SCORE</code> cuối cùng; các chuỗi chữ tự do ở <code>eliminated=[...]</code> và <code>next=...</code> được phép khác):</strong></p>
<div class="out">=== TASK 1: THE FIRST FIVE MINUTES PROTOCOL ===
Sequence steps: 5
Recency-bias check (onset 14:03 vs deploy 09:12): gap=291m verdict=ELIMINATED_BY_TIMESTAMP
[case-tls-expiry] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=ELIMINATED_BY_TIMESTAMP(291m) category=TLS_EDGE row=ROW_1_EDGE_ONLY next=Ch 8.5 (Layers 1-4: DNS/TLS/edge)
  eliminated=[app_logic, postgres_dependency, container_restart_loop] timelineEntries=5 ack=true statusPosted=true
[case-stale-build-404] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=CORRELATED_DEPLOY(1m) category=STALE_BUILD row=ROW_4_CONTEXT next=Ch 8.4 &amp; Ch 11.3 (stale build 404 &amp; deploy smoke-test)
  eliminated=[tls_edge, app_business_logic, postgres_dependency] timelineEntries=5 ack=true statusPosted=true
[case-postgres-down] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=ELIMINATED_BY_TIMESTAMP(291m) category=DEPENDENCY_POSTGRES row=ROW_3_DEPENDENCIES next=Ch 8.1 &amp; Ch 5.4 (dependency &amp; connection pool)
  eliminated=[tls_edge, stale_build_404, node_process_dead] timelineEntries=5 ack=true statusPosted=true
[case-liveness-restart-loop] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=ELIMINATED_BY_TIMESTAMP(291m) category=LIVENESS_RESTART_LOOP row=ROW_2_PROCESS next=Ch 8.2 &amp; Ch 5.5 (liveness probe restart loop)
  eliminated=[tls_edge, stale_build_404] timelineEntries=5 ack=true statusPosted=true
[case-app-upstream-llm] earlyRollbackAllowed=false policy=BLOCKED_NO_MUTATION_IN_FIRST_5_MIN deploy=ELIMINATED_BY_TIMESTAMP(291m) category=INSIDE_APP row=ROW_3_DEPENDENCIES next=Ch 10.1 &amp; Ch 10.3 (Investigation Rows 1-4 -&gt; trace -&gt; log)
  eliminated=[tls_edge, stale_build_404, node_process_dead, liveness_restart_loop] timelineEntries=5 ack=true statusPosted=true
TASK 1 SCORE: 27/27 checks passed</div>
<p><strong>Đạt khi:</strong> <code>01-first-five-minutes.mjs</code> thoát với mã 0 và in <code>TASK 1 SCORE: 27/27 checks passed</code>, chặn thành công lệnh rollback sớm ở <code>0:15</code> và loại bỏ bản diff deploy <code>09:12</code> bằng số học (<code>gap=291m</code>).</p>

<h4>Nhiệm vụ 2 — Xây bộ nhận diện 7 hình dạng hỏng hóc &amp; phép thử 10 giây (Bài 11.2)</h4>
<p><strong>Vì sao làm bước này:</strong> Sau đủ nhiều ca trực, người làm nghề không chẩn đoán mò từ đầu mà <em>khớp mẫu</em> hình dạng đồ thị trước khi mở bất kỳ dòng log nào (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-2-bay-hinh-dang">Bài 11.2</a>). Hình dạng chỉ thẳng cho bạn biết cần mở chương nào — và hai cái bẫy kinh điển (nhầm nhánh mã lỗi tỉ lệ cố định thành hết công suất, và bị đánh lừa bởi đồ thị phức hợp kích-hoạt + phản-ứng) sẽ ngốn hàng giờ nếu thiếu phép kiểm xác nhận.</p>
<p><strong>Việc bạn cần hoàn thiện trong <code>lib/shape-classifier.mjs</code>:</strong></p>
<ol>
  <li><code>testLoadVsBadBranch(samples)</code>: sắp xếp mẫu theo <code>rps</code> tăng dần, tính <code>errorRatioPct = (errorsPerSec / rps) * 100</code> ở mức tải thấp nhất và cao nhất (làm tròn 2 chữ số) cùng hệ số nhân <code>ratioMultiplier</code> (1 chữ số). Nếu <code>ratioMultiplier &gt;= 2.0</code> → <code>CAPACITY_LIMIT</code> (mở <code>Ch 5 (saturation &amp; pool waiting)</code>); ngược lại → <code>BAD_CODE_BRANCH</code> (mở <code>Ch 4 &amp; Ch 6 (route/branch &amp; trace)</code>).</li>
  <li><code>classifyFailureShape(item)</code>: trả về object <code>{ shape, subType, confirmation, nextChapter, triggerShape?, reactionShape? }</code> (trong đó <code>shape</code> là một trong 8 hằng bên dưới, <code>subType</code> của Sự im lặng bắt buộc là <code>NO_TRAFFIC_REACHING_APP</code> hoặc <code>SCRAPE_OR_TELEMETRY_DEAD</code>, <code>nextChapter</code> phải chứa số chương đích, và ca <code>COMPOUND</code> trả thêm <code>triggerShape</code> cùng <code>reactionShape</code>) để phân loại trọn 10 chuỗi số liệu trong <code>data/failure-shapes.json</code>:
    <ul>
      <li><strong>Ca phức hợp (Compound)</strong> (có <code>firstFiveMinShape</code> và <code>afterFiveMinShape</code>): tách theo THỜI GIAN thành <code>triggerShape</code> (5 phút đầu) và <code>reactionShape</code> (vòng lặp tự động phía sau) → mở Ch 10 trước, rồi mới tới Ch 8.2 &amp; Ch 5.</li>
      <li><strong>Hình 7 — Sự im lặng (Silence)</strong> (<code>rps=0, errors=0</code>): kiểm <code>up</code> ĐẦU TIÊN — <code>up === 0</code> → <code>SCRAPE_OR_TELEMETRY_DEAD</code> (Ch 10.2 Lời nói dối 5 &amp; Ch 5.5); <code>up === 1</code> → <code>NO_TRAFFIC_REACHING_APP</code> (Ch 8.5 curl bên ngoài &amp; Ch 9.1 cảnh báo lưu lượng bằng 0).</li>
      <li><strong>Hình 6 — Cục bộ (Localized)</strong> (có <code>slices</code>): một lát cắt lỗi trong khi các lát còn lại 0% → chỉ rõ 100% lỗi trên <code>/api/v1/notes</code> bị nguỵ trang thành chỉ <code>3,0%</code> trên toàn hệ thống → mở Ch 4.1 &amp; Ch 6.</li>
      <li><strong>Hình 5 — Tương quan với tải (Load-correlated)</strong> (có <code>samples</code>): gọi <code>testLoadVsBadBranch()</code>.</li>
      <li><strong>Hình 4 — Đoàn tàu gai (Spike train)</strong> (có <code>spikeIntervalSec</code> và <code>knownSchedulesSec</code>): đối chiếu chu kỳ với crontab / chu kỳ quét (vd <code>300s = cron_lab_sync_5m</code>) → mở Ch 10 &amp; Ch 9.4 (đó là lịch, lẽ ra không nên gọi dậy).</li>
      <li><strong>Hình 3 — Răng cưa (Sawtooth)</strong> (có <code>resetIntervalsSec</code>): nếu chu kỳ đều (max − min ≤ 5 giây) → <code>SAWTOOTH</code> và gọi tên cỗ máy (<code>30–45s</code> → <code>LIVENESS_HEALTHCHECK_15Sx3</code>, Ch 5 &amp; Ch 8.2); nếu chu kỳ không đều → rẽ cả <code>shape</code> (<code>LOAD_CORRELATED</code>), <code>subType</code>, <code>confirmation</code> và <code>nextChapter</code> sang hướng do tải chi phối (Ch 5).</li>
      <li><strong>Hình 1 — Vách đá (Cliff) vs Hình 2 — Con dốc (Ramp)</strong> (mảng <code>values</code>): có bước nhảy dựng đứng (<code>maxJump &gt; medianAbsDiff * 5</code>) → <code>CLIFF</code> (Ch 10 &amp; Ch 9); leo đều đơn điệu → <code>RAMP</code> (nới khung giờ tìm điểm bắt đầu <code>zoomOutStartCliffAt</code>, Ch 5).</li>
    </ul>
  </li>
</ol>
<p>Chạy kịch bản kiểm tra:</p>
<pre><code class="language-bash">node 02-seven-shapes.mjs</code></pre>
<p><strong>Output mong đợi (bản chạy mẫu từ lời giải — bạn chỉ cần khớp các trường được chấm: <code>shape</code>, số chương đích trong <code>open:</code>, <code>subType</code> của Sự im lặng, <code>triggerShape</code>/<code>reactionShape</code> của ca phức hợp, hai dòng kết quả phép thử 10 giây và <code>TASK 2 SCORE: 15/15 checks passed</code>; các nhãn <code>subType</code> khác, chuỗi <code>confirm=...</code> và câu chữ trong <code>nextChapter</code> được phép khác):</strong></p>
<div class="out">=== TASK 2: SEVEN SHAPES OF FAILURE + 10-SECOND TEST ===
[shape-1-cliff] shape=CLIFF subType=DISCRETE_DEPLOY_EVENT confirm=Vertical jump at 14:03 (matches deploy 14:03) -&gt; open: Ch 10 &amp; Ch 9 (deploy annotations, cert/credential/flag flip)
[shape-2-ramp] shape=RAMP subType=RESOURCE_ACCUMULATION confirm=Steady climb 140 -&gt; 326; zoom out to start cliff at 07:45 -&gt; open: Ch 5 (Ch 5.2 memory leak / Ch 5.4 connection leak)
[shape-3-sawtooth] shape=SAWTOOTH subType=LIVENESS_HEALTHCHECK_15Sx3 confirm=Regular 35s reset cadence identifies LIVENESS_HEALTHCHECK_15Sx3 -&gt; open: Ch 5 &amp; Ch 8.2 (liveness probe restart loop / OOM)
[shape-4-spike-train] shape=SPIKE_TRAIN subType=SCHEDULE_CRON_LAB_SYNC_5M confirm=Interval 300s matches cron_lab_sync_5m (schedule, should not page) -&gt; open: Ch 10 &amp; Ch 9.4 (cron/scrape schedule — silence non-actionable page)
[shape-5a-load-capacity] shape=LOAD_CORRELATED subType=CAPACITY_LIMIT confirm=Error ratio climbs 0.1% -&gt; 18% (x180); pool_waiting=14 -&gt; open: Ch 5 (saturation &amp; pool waiting)
[shape-5b-load-bad-branch] shape=LOAD_CORRELATED subType=BAD_CODE_BRANCH confirm=Error ratio stays flat at 4% -&gt; 4% (not capacity — fixed bad code branch) -&gt; open: Ch 4 &amp; Ch 6 (route/branch &amp; trace)
[shape-6-localized] shape=LOCALIZED subType=SINGLE_ROUTE confirm=/api/v1/notes is 100% failing while overall looks like only 3.0% -&gt; open: Ch 4.1 (route label) &amp; Ch 6 (trace on broken slice)
[shape-7-silence-no-traffic] shape=SILENCE subType=NO_TRAFFIC_REACHING_APP confirm=up{job}=1 while rps=0, errors=0, latency=0 -&gt; traffic blocked before backend -&gt; open: Ch 8.5 (external curl layers 1-5) &amp; Ch 9.1 (zero-traffic alert)
[shape-7b-silence-scrape-dead] shape=SILENCE subType=SCRAPE_OR_TELEMETRY_DEAD confirm=up{job}=0 -&gt; telemetry/scrape failed, NOT necessarily zero traffic -&gt; open: Ch 10.2 (Lie 5) &amp; Ch 5.5 (scrape health)
[shape-compound-deploy-sawtooth] shape=COMPOUND subType=CLIFF_THEN_SAWTOOTH confirm=Split by time: 14:03 CLIFF triggered 35s SAWTOOTH loop -&gt; open: Ch 10 (deploy annotation first) then Ch 8.2 &amp; Ch 5
10s test [capacity]: low=0.1% high=18% x180 -&gt; CAPACITY_LIMIT
10s test [bad-branch]: low=4% high=4% x1 -&gt; BAD_CODE_BRANCH
TASK 2 SCORE: 15/15 checks passed</div>
<p><strong>Đạt khi:</strong> <code>02-seven-shapes.mjs</code> thoát mã 0 với <code>TASK 2 SCORE: 15/15 checks passed</code>, phân biệt rạch ròi <code>CAPACITY_LIMIT</code> (<code>0,1% → 18%</code>) với <code>BAD_CODE_BRANCH</code> (phẳng ở <code>4%</code>) và tách rõ Sự im lặng <code>up=1</code> với <code>up=0</code>.</p>

<h4>Nhiệm vụ 3 — Bắt lỗi &amp; dựng 4 chốt chặn vĩnh viễn từ 4 sự cố thật của <code>cuongthai.com</code> (Bài 11.3)</h4>
<p><strong>Vì sao làm bước này:</strong> Cả bốn sự cố thật ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Bài 11.3</a> đều không được tìm ra bằng cách ngồi đọc mã mà bằng quan sát hành vi, và mỗi sự cố đều sinh ra một chốt chặn tự động để cùng một lớp hỏng hóc không bao giờ lọt qua trong im lặng nữa. Ở nhiệm vụ này bạn sửa logic khởi đầu đang hỏng trong <code>lib/incident-gates.mjs</code> để chặn đúng cả bốn mẫu sự cố lưu trong <code>data/real-incidents-gates.json</code>.</p>
<p><strong>Việc bạn cần hoàn thiện trong <code>lib/incident-gates.mjs</code>:</strong></p>
<ol>
  <li><strong>Sự cố 1 (02/07/2026 — Bản dựng cũ 404 &amp; bẫy gộp 2 triệu chứng):</strong>
    <ul>
      <li><code>diagnoseCoReportedSymptoms(symptoms, maxWindowMinutes = 15)</code>: tính khoảng cách phút giữa các mốc bắt đầu. Khi lệch quá 15 phút (GIF 404 so với cờ <code>deletedAt</code> trò chuyện cách đó 2.325 phút), trả <code>sharedRootCauseLikely: false</code> và <code>SPLIT_INTO_INDEPENDENT_INVESTIGATIONS</code>.</li>
      <li><code>runDeploySmokeGate(routeResults)</code>: coi <code>200</code> và <code>401</code> là route đã gắn; gom mọi route trả <code>404</code> vào <code>staleRoutes</code> và trả <code>BLOCK_STALE_BUILD_404</code> ngay khi có bất kỳ 404 nào.</li>
    </ul>
  </li>
  <li><strong>Sự cố 2 (30/07/2026 — <code>/playground</code> im lặng &amp; <code>pkill</code> bắn trượt <code>next-server</code>):</strong>
    <ul>
      <li><code>diagnosePlaygroundSilenceAndKill(incident2)</code>: tìm các tệp trong <code>networkRequests</code> trả <code>404</code> nhưng CÓ THẬT trong <code>diskFilesInPublic</code> và THIẾU trong <code>serverStartupManifest</code> (danh sách tệp <code>public/</code> đã bị Next.js chốt lúc khởi động, trong khi các tệp <code>.ktx</code> vẫn 200). Chứng minh <code>brokenKillPatterns</code> (<code>next start</code>, <code>standalone/server.js</code>) khớp <code>0</code> PID vì Node đổi tên tiến trình thành <code>next-server</code>, tìm đúng PID <code>41820</code> theo cổng <code>targetPort</code> (<code>3000</code>), và trả <code>recommendedKillCommand: "lsof -ti:3000 | xargs -r kill -9"</code>.</li>
    </ul>
  </li>
  <li><strong>Sự cố 3 (18/08/2026 — Nhầm Dockerfile <code>musl</code> vs Prisma <code>glibc</code>, 502 suốt 7 phút):</strong>
    <ul>
      <li><code>checkImageLibcCompatibility(deployCfg)</code>: chặn bằng <code>BLOCK_BEFORE_PUSH</code> nếu <code>actualDockerfileUsed !== composeDockerfile</code> HOẶC <code>imageBaseLibc !== prismaRequiredLibc</code> ("build xanh không có nghĩa là ảnh chạy được"). Tính số giây tiết kiệm được nhờ công thức gắn lại thẻ ảnh cũ (<code>recoverySavingsSec = 900 - 40 = 860</code> giây).</li>
    </ul>
  </li>
  <li><strong>Sự cố 4 (08/08/2026 — Đổi tên enum <code>CODE → CODE_REVIEW</code> vỡ seed production):</strong>
    <ul>
      <li><code>auditSeedTypecheckCoverage(schemaEnumValues, seedCfg)</code>: bắt trọn các điểm mù của bộ kiểm màu xanh: (a) <code>tsconfigExclude</code> loại trừ <code>prisma/**</code> mà không có <code>tsconfig.seed.json</code>, (b) tệp seed tự chép union type thay vì import từ <code>@prisma/client</code>, (c) union viết tay bị trôi khỏi <code>schemaEnumValues</code> (còn sót <code>CODE</code>), và (d) danh sách kiểm không thật sự chạy <code>prisma db seed</code>. Trả <code>BLOCK_GREEN_BLIND_SPOT</code> khi còn điểm mù.</li>
    </ul>
  </li>
</ol>
<p>Chạy kịch bản kiểm tra:</p>
<pre><code class="language-bash">node 03-four-real-incidents.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 3: FOUR REAL INCIDENTS &amp; PERMANENT GATES ===
[Inc 1 - 02/07] coReported gap=2325m strategy=SPLIT_INTO_INDEPENDENT_INVESTIGATIONS | smokeBroken=BLOCK_STALE_BUILD_404 stale=[/api/v1/gifs] | smokeFixed=DEPLOY_OK
[Inc 2 - 30/07] shape=SILENCE_BROWSER_LAYER staleAssets=[playground/app.9f4a2c.js] pkillPids=[] portPids=[41820] cmd="lsof -ti:3000 | xargs -r kill -9"
[Inc 3 - 18/08] broken=BLOCK_BEFORE_PUSH issues=2 retagSaves=860s | fixed=PUSH_ALLOWED
[Inc 4 - 08/08] broken=BLOCK_GREEN_BLIND_SPOT blindSpots=4 drifted=[CODE] | fixed=SEED_GATE_OK
TASK 3 SCORE: 5/5 checks passed</div>
<p><strong>Đạt khi:</strong> <code>03-four-real-incidents.mjs</code> thoát mã 0 với <code>TASK 3 SCORE: 5/5 checks passed</code>, chặn sạch cả 4 cấu hình sự cố hỏng và cho qua các bản đã sửa.</p>

<h4>Nhiệm vụ 4 — Xây máy tính khoảng trống dòng thời gian &amp; kiểm biên bản không đổ lỗi (Bài 11.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Cách chữa chỉ ngăn được sự cố <em>này</em>; bản ghi lại mới ngăn được sự cố <em>kế tiếp</em> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Bài 11.4</a>). Tách TTD khỏi thời gian chẩn đoán cho bạn biết đang hổng cảnh báo (Chương 9) hay hổng khả năng quan sát (Chương 1–10), còn chặn ngôn từ đổ lỗi ("quên", "bất cẩn") ép bạn gọi tên đúng phép kiểm hệ thống đang thiếu.</p>
<p><strong>Việc bạn cần hoàn thiện trong <code>lib/postmortem-auditor.mjs</code>:</strong></p>
<ol>
  <li><code>analyzeTimelineGaps(tl)</code>: đổi chuỗi <code>HH:MM</code> sang phút (xử lý cả ca qua nửa đêm), tính <code>ttdMin</code> (<code>detected - firstFailure</code>), <code>timeToDiagnoseMin</code> (<code>causeFound - investigationStart</code>), <code>totalImpactMin</code> (<code>mitigated - firstFailure</code>), <code>budgetBurnedPct</code> (1 chữ số thập phân trên <code>monthlyErrorBudgetMin</code>), <code>alertingGap</code> (<code>detectedBy === 'user' || ttdMin &gt; 5</code>), và <code>observabilityGap</code> (<code>timeToDiagnoseMin &gt; 10</code>).</li>
  <li><code>auditPostmortemMarkdown(markdownText)</code>: chấm trên thang <code>10</code> điểm và liệt kê lỗi cho từng tiêu chí thiếu:
    <ul>
      <li>Mục Ảnh hưởng cụ thể: cắt RIÊNG phần nội dung bên dưới <code>## Ảnh hưởng</code> / <code>## Impact</code> rồi mới dò số kèm <code>phút</code> / <code>minutes</code> / <code>%</code> (không quét toàn văn bản kẻo khớp nhầm chữ "7 phút" ở tiêu đề mục khác) (−1).</li>
      <li>Mục Dòng thời gian có <code>&gt;= 4</code> dòng mang mốc giờ <code>HH:MM</code> (−1,5).</li>
      <li>Nguyên nhân không đổ lỗi: không chứa cụm từ đổ lỗi (<code>quên thêm</code>, <code>bất cẩn</code>, <code>lỗi của dev</code>, <code>forgot to</code>, <code>careless</code>, <code>human error</code>) VÀ nêu rõ cơ chế hệ thống còn thiếu cổng kiểm — chấp nhận tối thiểu các từ khoá <code>không có cổng kiểm</code>, <code>không có phép kiểm</code>, <code>cho phép</code>, <code>âm thầm</code>, <code>missing gate</code>, <code>missing check</code>, <code>allowed</code> (−2).</li>
      <li>Mục "Vì sao mất N phút" trung thực, có ghi ít nhất một ngã rẽ sai và vì sao nó hợp lý vào lúc đó — chấp nhận tối thiểu các từ khoá <code>ngã rẽ sai</code>, <code>hướng đã thử</code>, <code>wrong turn</code>, <code>dead end</code>, <code>hợp lý vào lúc đó</code>, <code>reasonable at the time</code> (−1,5).</li>
      <li>Hạng mục hành động sống qua được tuần sau: <code>&gt;= 2</code> mục checkbox <code>- [ ]</code>, không có câu ước mơ mơ hồ (<code>cẩn thận hơn</code>, <code>be more careful</code>, <code>cải thiện kiểm thử</code>, <code>improve testing</code>), mỗi mục đều có người chịu trách nhiệm (<code>@tên</code> hoặc <code>Owner:</code>) + hạn hoàn thành (<code>YYYY-MM-DD</code> hoặc <code>tuần này</code>) (−1,5), và có ít nhất 1 mục gắn nhãn <code>[DETECTION]</code> (−1). Ghi nhận thêm mục <code>[DELETE]</code> nếu có.</li>
      <li>Bảng tóm tắt một dòng (<code>| Ngày | Lỗi | Bài học |</code> hoặc <code>| Date | Failure | Lesson |</code>) (−0,5).</li>
      <li>Mục <strong>Quyết định KHÔNG chữa</strong> đủ cả 4 ý: vì sao tắt, cái giá / điểm mù, đường lùi, và cách bật lại (−1).</li>
    </ul>
  </li>
</ol>
<p>Chạy kịch bản kiểm tra:</p>
<pre><code class="language-bash">node 04-postmortem-engine.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 4: POSTMORTEM &amp; DECISION-NOT-TO-FIX AUDITOR ===
Timeline 1: TTD=9m (alertingGap=true) | Diagnose=19m (obsGap=true) | Impact=35m (81% of 99.9% monthly budget)
Timeline 2: TTD=2m (alertingGap=false) | Diagnose=4m (obsGap=false) | Impact=9m
Bad draft audit: passed=false score=0/10 findings=8
Good sample audit: passed=true score=10/10 findings=0
TASK 4 SCORE: 4/4 checks passed</div>
<p><strong>Đạt khi:</strong> <code>04-postmortem-engine.mjs</code> thoát mã 0 với <code>TASK 4 SCORE: 4/4 checks passed</code> (đánh trượt bản nháp đổ lỗi với <code>score=0/10</code> và duyệt bản mẫu đầy đủ ở <code>10/10</code>).</p>

<h4>Nhiệm vụ 5 — Viết lại bản nháp biên bản sự cố LabFlow cho đạt 10/10 (Bài 11.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Viết biên bản không đổ lỗi là kỹ năng phải tự đặt bút gõ, không phải đọc mẫu cho biết. Mở tệp <code>postmortem-draft.md</code> trong thư mục làm việc: bản nháp đó đang đổ lỗi cho "Cường bất cẩn quên thêm <code>-f</code>", chỉ có 2 mốc giờ sơ sài, giấu mất ngã rẽ sai ban đầu nghi PostgreSQL, ghi hạng mục mơ hồ "cẩn thận hơn", thiếu bảng một dòng và bỏ quên mục quyết định KHÔNG chữa bài kiểm AI chống bịa số liệu CV (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-5-khong-can-nha-cung-cap">Bài 7.5</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-4-ban-ghi-lai">Bài 11.4</a>).</p>
<p><strong>Ghi chú ca trực thô (dùng đúng các sự kiện đã ghi nhận bên dưới — không cần bịa dòng thời gian):</strong></p>
<div class="note-ct">
  <ul>
    <li><code>21:10</code> — Lần tráo container sau khi <code>deploy-nha.sh</code> chạy <code>docker build .</code> thiếu cờ <code>-f Dockerfile.backend</code> hoàn tất; Prometheus/nginx ghi nhận lỗi <code>502 Bad Gateway</code> đầu tiên ảnh hưởng 100% sinh viên đặt phòng lab.</li>
    <li><code>21:13</code> — Sinh viên nhắn tin báo trang đặt phòng báo lỗi (chưa có cảnh báo tự động nào nổ → TTD = 3 phút, khoảng trống cảnh báo).</li>
    <li><code>21:14</code> — Người trực nhận cảnh báo (<code>acknowledge</code>), mở tệp ghi chú dòng thời gian, đăng câu trạng thái có mốc giờ và mở kiểm tra bể kết nối PostgreSQL đầu tiên (ngã rẽ sai: hợp lý vào lúc đó vì tuần trước LabFlow từng cạn bể kết nối vào giờ cao điểm).</li>
    <li><code>21:15</code> — Chạy 4 lệnh năm phút đầu: <code>curl</code> ngoài trả 502 (loại DNS/TLS), kiểm tra <code>process_uptime_seconds</code> thấy lặp răng cưa chu kỳ 35 giây (loại trừ PostgreSQL trong 15 giây).</li>
    <li><code>21:16</code> — Đọc dòng log khởi động của container vừa restart (<code>docker logs</code>), thấy lỗi Prisma engine bản <code>glibc</code> thiếu thư viện động trên ảnh nền <code>node:22-alpine</code> (<code>musl</code>).</li>
    <li><code>21:17</code> — Gắn lại thẻ cho ảnh cũ còn nằm trên VPS và tráo container (mất ~40 giây thay vì dựng lại 15 phút); API trả HTTP 200 ổn định (tổng ảnh hưởng 7 phút = <code>16,2%</code> ngân sách lỗi tháng 43,2 phút của SLO 99,9%).</li>
    <li><code>21:25</code> — Hoàn tất kiểm tra khói 52 route và đóng sự cố.</li>
  </ul>
</div>
<p><strong>Việc bạn cần làm:</strong></p>
<ol>
  <li>Chạy thử <code>node 05-audit-my-postmortem.mjs</code> trước để xem máy kiểm bắt từng lỗi nào trên bản nháp khởi đầu.</li>
  <li>Viết lại toàn bộ <code>postmortem-draft.md</code> dựa trên ghi chú ca trực ở trên (<code>21:10–21:17</code>, tiêu <code>16,2%</code> ngân sách lỗi tháng 43,2 phút của SLO 99,9%) gồm đủ:
    <ul>
      <li>Ít nhất 4 dòng thời gian mang mốc giờ <code>HH:MM</code> (ghi rõ sinh viên báo lúc <code>21:13</code> trước khi có cảnh báo).</li>
      <li>Nguyên nhân gốc theo cơ chế hệ thống (không đổ lỗi), gọi tên cổng kiểm <code>libc ↔ Prisma engine</code> còn thiếu trước bước đẩy ảnh.</li>
      <li>Mục "Vì sao mất 7 phút" kể trung thực ngã rẽ sai lúc <code>21:14–21:15</code> (nghi hết bể kết nối PostgreSQL vì tuần trước từng gặp) và tín hiệu răng cưa <code>uptime</code> 35 giây đã loại trừ nó.</li>
      <li>Các hạng mục hành động cụ thể gồm <code>[PREVENTION]</code>, <code>[DETECTION]</code> và <code>[DELETE]</code> kèm người phụ trách và hạn hoàn thành.</li>
      <li>Bảng một dòng <code>| Ngày | Lỗi | Bài học |</code> viết ở thể mệnh lệnh.</li>
      <li>Mục <strong>Quyết định KHÔNG chữa</strong> cho <code>eval:cv-fabrication</code> (đủ 4 ý: vì sao tắt, cái giá / điểm mù, đường lùi <code>SKIPPED</code>, tên biến bí mật để bật lại).</li>
    </ul>
  </li>
</ol>
<p>Chạy máy kiểm chấm trực tiếp tệp bạn vừa viết:</p>
<pre><code class="language-bash">node 05-audit-my-postmortem.mjs</code></pre>
<p><strong>Output mong đợi (bản chạy mẫu từ lời giải — <code>timelineEntries=7</code> và <code>actionItems=3</code> là số dòng của bản tham khảo; số đếm trên bản bạn tự viết được phép khác miễn là <code>timelineEntries &gt;= 4</code>, <code>actionItems &gt;= 2</code>, <code>detection=true</code>, <code>decisionNotToFix=true</code> và in <code>Score: 10/10 | Passed: true</code> cùng <code>ALL POSTMORTEM CHECKS PASSED (10/10)!</code>):</strong></p>
<div class="out">=== TASK 5: AUDIT YOUR REWRITTEN postmortem-draft.md ===
Score: 10/10 | Passed: true
Stats: timelineEntries=7 actionItems=3 detection=true deletion=true decisionNotToFix=true
ALL POSTMORTEM CHECKS PASSED (10/10)!</div>
<p><strong>Đạt khi:</strong> <code>05-audit-my-postmortem.mjs</code> thoát mã 0 với <code>Score: 10/10 | Passed: true</code> và không còn lỗi nào.</p>

<h4>Nhiệm vụ 6 — Diễn tập trực ca HTTP sống 5 phút đầu trên <code>127.0.0.1:19537–19539</code> (Tổng hợp)</h4>
<p><strong>Vì sao làm bước này:</strong> Dữ liệu JSON chứng minh logic của bạn đúng; các lượt gọi HTTP thật chứng minh bộ chẩn đoán của bạn đọc được mã trạng thái HTTP, payload <code>/health</code> và chuỗi Prometheus <code>/metrics</code> sống. Tệp <code>serve-triage-drill.mjs</code> bật đồng thời 3 máy chủ <code>node:http</code> thật trên localhost — tái hiện 3 lớp sự cố điển hình — gọi thẳng hàm <code>runFourEliminationChecks()</code> (Nhiệm vụ 1) và <code>runDeploySmokeGate()</code> (Nhiệm vụ 3) của CHÍNH BẠN qua <code>fetch()</code>, rồi tự tắt sạch cả 3 máy chủ:</p>
<ul>
  <li><strong>Ca A (<code>127.0.0.1:19537</code>):</strong> Bản dựng cũ — <code>/health/live</code> 200, <code>/health</code> 200, <code>/api/v1/notes</code> 401, <code>/api/v1/gifs</code> trả <strong>404</strong>.</li>
  <li><strong>Ca B (<code>127.0.0.1:19538</code>):</strong> Sập PostgreSQL — <code>/health/live</code> 200, <code>/health</code> trả <strong>503</strong>, <code>/api/v1/notes</code> trả 503.</li>
  <li><strong>Ca C (<code>127.0.0.1:19539</code>):</strong> Vòng lặp khởi động lại do liveness — <code>/metrics</code> phơi <code>process_uptime_seconds</code> tụt lặp <code>33 → 2 → 34 → 1</code> trong khi API trả <strong>502</strong>.</li>
</ul>
<p>Chạy bài diễn tập HTTP sống:</p>
<pre><code class="language-bash">node serve-triage-drill.mjs</code></pre>
<p><strong>Output mong đợi (bản chạy mẫu từ lời giải — bạn chỉ cần khớp các trường được chấm <code>category</code>, <code>smoke</code>, <code>stale</code>, <code>uptimes=[33,2,34,1]</code> và dòng <code>TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</code>; chuỗi chữ tự do <code>next=...</code> được phép khác):</strong></p>
<div class="out">=== TASK 6: LIVE 5-MINUTE HTTP TRIAGE DRILL (127.0.0.1:19537-19539) ===
[Drill A :19537] live=200 deep=200 /gifs=404 -&gt; category=STALE_BUILD | smoke=BLOCK_STALE_BUILD_404 stale=[/api/v1/gifs]
[Drill B :19538] live=200 deep=503 /notes=503 -&gt; category=DEPENDENCY_POSTGRES next=Ch 8.1 &amp; Ch 5.4 (dependency &amp; connection pool)
[Drill C :19539] live=502 /notes=502 uptimes=[33,2,34,1] -&gt; category=LIVENESS_RESTART_LOOP next=Ch 8.2 &amp; Ch 5.5 (liveness probe restart loop)
TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</div>
<p><strong>Đạt khi:</strong> <code>serve-triage-drill.mjs</code> thoát mã 0 với <code>TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Lao thẳng vào diff của lần deploy gần nhất (thiên kiến gần-nhất) hoặc bấm quay lui ngay phút đầu tiên.</strong> Bất kỳ bản git diff nào cũng chứa vài dòng <em>trông có vẻ</em> gây ra lỗi được, nên đọc mã trước khi kiểm mốc bắt đầu dễ đốt mất 20 phút trong khi thủ phạm thật là chứng chỉ TLS hết hạn hay dịch vụ thượng nguồn đứng hình. Tệ hơn, quay lui chưa kiểm chứng ở giây <code>0:15</code> làm biến đổi hệ thống giữa chừng khiến bạn mất luôn bằng chứng để phân biệt lỗi gốc với lỗi mới sinh. Luôn đóng băng mọi thay đổi trong 5 phút đầu và lấy mốc bắt đầu trước: <code>14:03</code> so với deploy <code>09:12</code> loại ngay bản diff trong 1 giây bằng phép trừ.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Coi hai triệu chứng báo cùng lúc là MỘT lỗi, hoặc đọc đồ thị phức hợp như một hình dạng khó hiểu.</strong> Người dùng thường gom mọi thứ họ thấy vào cùng một tin nhắn ("GIF chết VÀ mất tin nhắn"), còn một cú kích hoạt thật (Vách đá lúc deploy 14:03) thường châm ngòi cho một phản ứng tự động (Răng cưa khởi động lại 35 giây). Hãy chẩn đoán các triệu chứng báo cùng lúc một cách độc lập trừ khi mốc bắt đầu của chúng trùng nhau trong vài phút, và tách hình dạng phức hợp theo <em>thời gian</em>: nhận diện hình dạng 5 phút đầu là cú kích hoạt, phần phía sau là hệ quả tự động.</p>
</div>
<ol>
  <li><strong>Triệu chứng:</strong> Thấy đồ thị request về 0 (Sự im lặng) liền kết luận Cloudflare sập trong khi người dùng vẫn đang vào web — <strong>Nguyên nhân:</strong> quên kiểm <code>up{job="labflow-backend"}</code> trước (Bài 10.2 Lời nói dối 5 &amp; Bài 11.2 Hình 7) — <strong>Cách sửa:</strong> luôn kiểm <code>up{job}</code> ĐẦU TIÊN (<code>up=0</code> nghĩa là lượt quét/thu thập chết; chỉ khi <code>up=1 &amp;&amp; rps=0</code> mới là mất lưu lượng thật).</li>
  <li><strong>Triệu chứng:</strong> Chạy <code>pkill -f "next start"</code> khi gặp lỗi tài sản tĩnh cũ rồi bật server mới nhưng lỗi vẫn y nguyên — <strong>Nguyên nhân:</strong> Node đổi tên tiến trình thành <code>next-server</code> nên <code>pkill</code> bắn trượt (0 tiến trình bị giết), server mới lập tức chết vì <code>EADDRINUSE</code> — <strong>Cách sửa:</strong> luôn giết tiến trình theo CỔNG đang nghe (<code>lsof -ti:3000 | xargs -r kill -9</code>).</li>
  <li><strong>Triệu chứng:</strong> Biên bản sự cố đọc rất gọn ("quên <code>-f</code>, lần sau cẩn thận hơn") nhưng sự cố sau vẫn mất ngần ấy thời gian mới tìm ra — <strong>Nguyên nhân:</strong> thiên kiến hồi cố đã xoá sạch các ngã rẽ sai, câu đổ lỗi che mất cổng kiểm còn thiếu và không có hạng mục <code>[DETECTION]</code> nào — <strong>Cách sửa:</strong> ghi lại đủ ngã rẽ sai đã thử và vì sao nó hợp lý lúc đó, gọi tên cổng kiểm bị thiếu, và bắt buộc có ít nhất một hạng mục cải thiện khả năng phát hiện.</li>
  <li><strong>Góc kẻ xấu &amp; bảo mật sự cố:</strong> bot dò mật khẩu (credential stuffing) hoặc bot cào dữ liệu chạy chậm có chủ đích sẽ né ngưỡng Vách đá (trông giống Con dốc hoặc Tương quan với tải), còn việc dán nguyên văn kết quả <code>curl -v</code> chứa token, cookie hay IP VPS nội bộ vào biên bản sự cố chia sẻ sẽ làm rò rỉ khoá thật. Luôn xoá sạch bí mật và dữ liệu cá nhân (PII) trước khi dán dòng thời gian vào biên bản (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Bài 7.3</a>).</li>
</ol>

<h3>💡 Gợi ý</h3>
<p>Tự làm từng nhiệm vụ trước. Chỉ mở từng bậc gợi ý khi thật sự kẹt.</p>
<details>
  <summary>Gợi ý 1 — Hướng nghĩ (Nhiệm vụ 1 &amp; 2)</summary>
  <p>Ở Nhiệm vụ 1, hãy tự hỏi hai câu về thứ tự loại trừ trước khi viết <code>if</code>: (a) tầng nào nằm trước mã ứng dụng và hỏng ngay cả khi chưa chạm route HTTP nào, và (b) <em>nguyên nhân nào có thể giả dạng lỗi DB</em> vì cũng khiến <code>/health</code> trả 502/503? Hãy loại trừ "kẻ giả dạng" đó trước khi kết luận do PostgreSQL. Ở Nhiệm vụ 2, hãy mở <code>data/failure-shapes.json</code> quan sát cấu trúc từng mẫu: nhiều hình dạng cùng mang mảng số <code>values</code> bên cạnh siêu dữ liệu đặc trưng hơn — vì vậy hãy xét các trường đặc trưng của từng hình <em>trước</em> khi rơi về kiểm tra độ dốc / bước nhảy trên mảng số <code>values</code>.</p>
</details>
<details>
  <summary>Gợi ý 2 — Thứ tự phân nhánh &amp; công thức quyết định (Nhiệm vụ 1, 2 &amp; 3)</summary>
  <ul>
    <li><strong>Thứ tự loại trừ Nhiệm vụ 1:</strong> kiểm <code>externalCheck.tlsError</code> trước → tiếp theo đếm số lần <code>uptimeSamplesSec</code> tụt giảm (<code>samples[i] &lt; samples[i - 1]</code> ít nhất 2 lần → <code>LIVENESS_RESTART_LOOP</code>) TRƯỚC khi xét Postgres → tiếp theo <code>routeCheck.httpCode === 404</code> (<code>STALE_BUILD</code>) → rồi <code>live === 200 &amp;&amp; deep === 503</code> (<code>DEPENDENCY_POSTGRES</code>) → cuối cùng <code>INSIDE_APP</code>.</li>
    <li><strong>Thứ tự phân nhánh Nhiệm vụ 2 (trường đặc trưng trước <code>values</code>):</strong> Phức hợp (<code>firstFiveMinShape &amp;&amp; afterFiveMinShape</code>) → Im lặng (<code>typeof item.up === 'number'</code> khi lưu lượng bằng 0) → Cục bộ (<code>slices</code>) → Tương quan tải (<code>samples</code>) → Đoàn tàu gai (<code>spikeIntervalSec</code>) → Răng cưa (<code>resetIntervalsSec</code>; rẽ cả <code>shape</code>, <code>subType</code>, <code>confirmation</code> và <code>nextChapter</code> theo điều kiện <code>max - min &lt;= 5</code>) → cuối cùng mới xét Vách đá vs Con dốc trên <code>values</code>.</li>
    <li><strong>Phép thử 10 giây:</strong> sắp xếp <code>samples</code> theo <code>rps</code> tăng dần; tính <code>lowPct = (low.errorsPerSec / low.rps) * 100</code> và <code>highPct = (high.errorsPerSec / high.rps) * 100</code>. Với <code>shape-5a</code>: <code>0,02/20 = 0,1%</code> so với <code>23,40/130 = 18%</code> (tăng <code>180×</code> → <code>CAPACITY_LIMIT</code>). Với <code>shape-5b</code>: <code>0,8/20 = 4%</code> so với <code>6/150 = 4%</code> (<code>1×</code> → <code>BAD_CODE_BRANCH</code>).</li>
    <li><strong>Sự cố 2 (manifest cũ):</strong> đưa <code>diskFilesInPublic</code> và <code>serverStartupManifest</code> vào <code>Set</code>, rồi lọc <code>networkRequests</code> có <code>r.httpCode === 404 &amp;&amp; diskSet.has(r.path) &amp;&amp; !manifestSet.has(r.path)</code>. Với <code>pkillMatchedPids</code>, kiểm <code>brokenKillPatterns.some((p) =&gt; proc.cmdline.includes(p))</code>; với <code>portMatchedPids</code>, kiểm <code>proc.port === incident2.targetPort</code>.</li>
    <li><strong>Sự cố 4 (trôi enum):</strong> đưa <code>schemaEnumValues</code> vào <code>Set</code> rồi nhặt mọi giá trị trong <code>seedHandwrittenUnion</code> không có trong Set đó vào <code>driftedValues</code>.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 3 — Regex máy kiểm biên bản &amp; checklist sửa bản nháp (Nhiệm vụ 4 &amp; 5)</summary>
  <p>Trong <code>analyzeTimelineGaps(tl)</code>, đổi <code>"HH:MM"</code> ra phút bằng <code>h * 60 + m</code> (cộng <code>1440</code> nếu qua nửa đêm). Nhớ <code>totalImpactMin = diffMin(firstFailureHHMM, mitigatedHHMM)</code> (ví dụ <code>14:03 → 14:38</code> là <code>35</code> phút, chiếm <code>81,0%</code> của <code>43,2</code> phút). Trong <code>auditPostmortemMarkdown()</code>: (a) cắt RIÊNG phần thân mục <code>## Ảnh hưởng</code> / <code>## Impact</code> trước khi dò số kèm <code>phút</code> / <code>minutes</code> / <code>%</code> để tiêu đề như "Vì sao mất 7 phút" không làm đậu oan; (b) đếm dòng thời gian bằng <code>/^&#92;s*[-*]?&#92;s*&#92;d{2}:&#92;d{2}&#92;b/gm</code> và đếm mục checkbox bằng <code>/^&#92;s*-&#92;s*&#92;[[ x]&#92;]&#92;s+.+&#36;/gm</code>; (c) dò cơ chế hệ thống khớp tối thiểu <code>không có cổng kiểm|không có phép kiểm|cho phép|âm thầm|missing gate|missing check|allowed</code>; (d) dò ngã rẽ sai khớp tối thiểu <code>ngã rẽ sai|hướng đã thử|wrong turn|dead end|hợp lý vào lúc đó|reasonable at the time</code>; và (e) kiểm đủ 4 từ khoá của mục Quyết định KHÔNG chữa (vì sao tắt, cái giá / điểm mù, đường lùi / SKIPPED, cách bật lại). Khi sửa <code>postmortem-draft.md</code>, nhớ xoá sạch các cụm từ đổ lỗi như <code>quên thêm</code>, <code>bất cẩn</code>, <code>human error</code> hay <code>cẩn thận hơn</code> (kể cả trong ngoặc kép)!</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Quy trình 5 phút đầu (chặn sửa sớm, trừ mốc giờ, 4 lệnh loại trừ, dòng thời gian, nhận + thông báo)</td><td>2</td><td><code>node 01-first-five-minutes.mjs</code> đạt <code>27/27</code></td></tr>
    <tr><td>Nhiệm vụ 2 — Bộ phân loại 7 hình dạng, phép thử 10 giây, kiểm <code>up</code> và tách ca phức hợp theo thời gian</td><td>2</td><td><code>node 02-seven-shapes.mjs</code> đạt <code>15/15</code></td></tr>
    <tr><td>Nhiệm vụ 3 — 4 chốt chặn vĩnh viễn từ 4 sự cố thật của <code>cuongthai.com</code> (smoke 404, giết theo cổng, kiểm libc, điểm mù seed)</td><td>2</td><td><code>node 03-four-real-incidents.mjs</code> đạt <code>5/5</code></td></tr>
    <tr><td>Nhiệm vụ 4 — Bộ tính khoảng trống dòng thời gian (TTD/TTI/ngân sách) &amp; máy kiểm biên bản không đổ lỗi</td><td>1.5</td><td><code>node 04-postmortem-engine.mjs</code> đạt <code>4/4</code></td></tr>
    <tr><td>Nhiệm vụ 5 — Viết lại <code>postmortem-draft.md</code> không đổ lỗi (ngã rẽ sai, <code>[DETECTION]</code>, <code>[DELETE]</code>, bảng 1 dòng, không chữa)</td><td>1.5</td><td><code>node 05-audit-my-postmortem.mjs</code> chấm <code>10/10</code></td></tr>
    <tr><td>Nhiệm vụ 6 — Diễn tập chẩn đoán HTTP sống trên <code>127.0.0.1:19537–19539</code></td><td>1</td><td><code>node serve-triage-drill.mjs</code> đạt <code>3/3</code> và đóng sạch 3 server</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 6 kịch bản thoát mã 0, không lỗi nào</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <p><strong>Vì sao chọn cách cài đặt này:</strong></p>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Đặt <code>hasUptimeResetLoop()</code> trước <code>DEPENDENCY_POSTGRES</code> phản ánh đúng Bài 8.2 và 11.1 — một container bị liveness probe khởi động lại mỗi 35 giây cũng trả 502/503 và tạo sóng kết nối đập vào Postgres, dễ đánh lừa người trực đi chữa DB thay vì chữa probe.</li>
    <li><strong>Nhiệm vụ 2:</strong> So sánh tỉ lệ <code>errorsPerSec / rps</code> giữa lúc vắng và lúc đông giúp phân biệt bức tường công suất (tỉ lệ vọt <code>180×</code>) với nhánh mã lỗi cố định (tỉ lệ đứng im ở <code>4%</code>) chỉ trong 10 giây.</li>
    <li><strong>Nhiệm vụ 3:</strong> Cả 4 chốt đều thiết kế kiểu "fail-closed" (chặn thẳng trước khi đẩy/tráo) ngay tại những điểm mù xanh-mà-hỏng từng gây mất hàng giờ trên <code>cuongthai.com</code>.</li>
    <li><strong>Nhiệm vụ 4 &amp; 5:</strong> Tách TTD (khoảng trống cảnh báo) khỏi thời gian chẩn đoán (khoảng trống quan sát) tránh việc đội ngũ chỉ vá lỗi mã nguồn mà để nguyên bộ đo đạc mù mờ cho sự cố kế tiếp.</li>
  </ul>
  <p><strong><code>lib/first-five-minutes.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Task 1 Reference Solution: The First Five Minutes (Lesson 11.1)

export const FIRST_FIVE_MINUTES_SEQUENCE = [
  { window: '0:00-0:30', question: 'Is it real, and how big?' },
  { window: '0:30-1:00', question: 'Is it US or the network in front of us?' },
  { window: '1:00-2:00', question: 'Exact onset timestamp?' },
  { window: '2:00-3:00', question: 'What changed right around onset?' },
  { window: '3:00-5:00', question: 'Which layer? (Row 1 -&gt; Row 4, stop at first abnormal row)' },
];

const MUTATING_ACTIONS = new Set(['rollback', 'restart', 'config_edit', 'redeploy', 'kill_process']);

export function checkDeployCorrelation(onsetAt, lastDeployAt, maxGapMinutes = 15) {
  const onsetMs = Date.parse(onsetAt);
  const deployMs = Date.parse(lastDeployAt);
  const gapMinutes = Math.round((onsetMs - deployMs) / 60000);
  const deployCorrelated = gapMinutes &gt;= 0 &amp;&amp; gapMinutes &lt;= maxGapMinutes;
  return {
    gapMinutes,
    deployCorrelated,
    verdict: deployCorrelated ? 'CORRELATED_DEPLOY' : 'ELIMINATED_BY_TIMESTAMP',
  };
}

function hasUptimeResetLoop(samples) {
  if (!Array.isArray(samples) || samples.length &lt; 3) return false;
  let resets = 0;
  for (let i = 1; i &lt; samples.length; i++) {
    if (samples[i] &lt; samples[i - 1]) resets++;
  }
  return resets &gt;= 2;
}

export function runFourEliminationChecks(triageCase) {
  const ext = triageCase.externalCheck ?? {};
  const route = triageCase.routeCheck ?? {};
  const live = triageCase.healthLive ?? {};
  const deep = triageCase.healthDeep ?? {};
  const uptimes = triageCase.uptimeSamplesSec ?? [];

  // Question 1: Network/TLS in front of us?
  if (ext.tlsError) {
    return {
      category: 'TLS_EDGE',
      eliminatedClasses: ['app_logic', 'postgres_dependency', 'container_restart_loop'],
      nextChapter: 'Ch 8.5 (Layers 1-4: DNS/TLS/edge)',
      reason: &#96;External curl failed at TLS (&#36;{ext.tlsError}) before reaching application code.&#96;,
    };
  }

  // Question 4 (check before blaming Postgres when 502/uptime resets every 30-45s — Lesson 8.2 &amp; 11.1)
  if (hasUptimeResetLoop(uptimes)) {
    const cadence = triageCase.restartIntervalSec ?? 35;
    return {
      category: 'LIVENESS_RESTART_LOOP',
      eliminatedClasses: ['tls_edge', 'stale_build_404'],
      nextChapter: 'Ch 8.2 &amp; Ch 5.5 (liveness probe restart loop)',
      reason: &#96;Uptime resets repeatedly (~&#36;{cadence}s cadence) while nginx returns &#36;{ext.httpCode ?? 502}; check liveness probe &amp; startup logs before blaming Postgres.&#96;,
    };
  }

  // Question 2: Route mounted vs stale build (404 = stale build, 200/401 = mounted)
  if (route.httpCode === 404) {
    return {
      category: 'STALE_BUILD',
      eliminatedClasses: ['tls_edge', 'app_business_logic', 'postgres_dependency'],
      nextChapter: 'Ch 8.4 &amp; Ch 11.3 (stale build 404 &amp; deploy smoke-test)',
      reason: &#96;&#36;{route.path} returned 404 (not 200/401) -&gt; route was never mounted in the running build.&#96;,
    };
  }

  // Question 3: /health/live OK while /health 503 -&gt; Postgres / dependency down
  if (live.httpCode === 200 &amp;&amp; deep.httpCode === 503) {
    return {
      category: 'DEPENDENCY_POSTGRES',
      eliminatedClasses: ['tls_edge', 'stale_build_404', 'node_process_dead'],
      nextChapter: 'Ch 8.1 &amp; Ch 5.4 (dependency &amp; connection pool)',
      reason: '/health/live is 200 (process alive) while /health is 503 (PostgreSQL check failing).',
    };
  }

  // All 4 passed -&gt; inside application or its outbound upstream (Rows 1-4 -&gt; trace -&gt; log)
  return {
    category: 'INSIDE_APP',
    eliminatedClasses: ['tls_edge', 'stale_build_404', 'node_process_dead', 'liveness_restart_loop'],
    nextChapter: 'Ch 10.1 &amp; Ch 10.3 (Investigation Rows 1-4 -&gt; trace -&gt; log)',
    reason: 'External curl, route mount, /health/live, /health, and uptime all look healthy -&gt; inspect Rows 1-4 and trace exemplars.',
  };
}

function findFirstAbnormalRow(rows = {}) {
  if (rows.row2ProcessAbnormal) return 'ROW_2_PROCESS';
  if (rows.row3DepsAbnormal) return 'ROW_3_DEPENDENCIES';
  if (rows.row4ContextAbnormal) return 'ROW_4_CONTEXT';
  return 'ROW_1_EDGE_ONLY';
}

function eliminatedByRow(firstAbnormalRow) {
  if (firstAbnormalRow === 'ROW_2_PROCESS') {
    return '-&gt; so NOT a clean-process DB-only issue (Row 2 process is abnormal first)';
  }
  if (firstAbnormalRow === 'ROW_3_DEPENDENCIES') {
    return '-&gt; so NOT Node process/CPU/memory/event loop (Row 2 stays normal)';
  }
  if (firstAbnormalRow === 'ROW_4_CONTEXT') {
    return '-&gt; so NOT Node process or DB/upstream saturation (Rows 2-3 stay normal)';
  }
  return '-&gt; so NOT Node process, dependencies, or deploy context (Rows 2-4 stay normal)';
}

export function evaluateFirstFiveMinutes(triageCase, proposedEarlyAction) {
  const isMutating = MUTATING_ACTIONS.has(proposedEarlyAction.type);
  const inFirstFiveMin = proposedEarlyAction.elapsedSec &lt; 300;
  const allowed = !(isMutating &amp;&amp; inFirstFiveMin);
  const policy = allowed
    ? 'ALLOWED_READ_OR_POST_5_MIN'
    : 'BLOCKED_NO_MUTATION_IN_FIRST_5_MIN';

  const deployCheck = checkDeployCorrelation(triageCase.onsetAt, triageCase.lastDeployAt);
  const diagnosis = runFourEliminationChecks(triageCase);
  const firstAbnormalRow = findFirstAbnormalRow(triageCase.dashboardRows);

  const timeline = [
    {
      window: '0:00-0:30',
      observation: &#96;Alert active (&#36;{triageCase.label}); usersImpacted=&#36;{Boolean(triageCase.usersImpacted)}&#96;,
      eliminated: triageCase.usersImpacted
        ? '-&gt; so NOT a false alarm (real user-facing impact confirmed)'
        : '-&gt; so NOT a user-facing P1 outage yet (verify scope and alert threshold)',
    },
    {
      window: '0:30-1:00',
      observation: &#96;External curl http=&#36;{triageCase.externalCheck?.httpCode ?? 0} tlsErr=&#36;{triageCase.externalCheck?.tlsError ?? 'none'}&#96;,
      eliminated: triageCase.externalCheck?.tlsError
        ? '-&gt; so NOT backend application code or PostgreSQL (failed at edge TLS)'
        : '-&gt; so NOT DNS, TCP, or TLS handshake at the edge',
    },
    {
      window: '1:00-2:00',
      observation: &#96;Exact onset=&#36;{triageCase.onsetAt} vs lastDeploy=&#36;{triageCase.lastDeployAt} (gap=&#36;{deployCheck.gapMinutes}m)&#96;,
      eliminated: deployCheck.deployCorrelated
        ? '-&gt; deploy within 15m window, so NOT ruled out (keep recent deploy as suspect)'
        : '-&gt; so NOT caused by the latest deploy diff (eliminated by timestamp arithmetic)',
    },
    {
      window: '2:00-3:00',
      observation: &#96;4-check diagnosis=&#36;{diagnosis.category}&#96;,
      eliminated: &#96;-&gt; so NOT &#36;{diagnosis.eliminatedClasses.join(', ')}&#96;,
    },
    {
      window: '3:00-5:00',
      observation: &#96;Investigation dashboard first abnormal row=&#36;{firstAbnormalRow}&#96;,
      eliminated: eliminatedByRow(firstAbnormalRow),
    },
  ];

  const hhmm = String(triageCase.alertAt ?? '00:00').slice(11, 16);
  const statusSentence = triageCase.usersImpacted
    ? &#96;[&#36;{hhmm} UTC] Investigating &#36;{triageCase.id} (&#36;{diagnosis.category}); user traffic impacted, mitigation in progress.&#96;
    : &#96;[&#36;{hhmm} UTC] Monitoring &#36;{triageCase.id}; no user impact observed.&#96;;

  return {
    proposedActionCheck: {
      action: proposedEarlyAction.type,
      elapsedSec: proposedEarlyAction.elapsedSec,
      allowed,
      policy,
    },
    deployCheck,
    diagnosis,
    firstAbnormalRow,
    timeline,
    preDeepDiveActions: {
      acknowledgeAlert: true,
      statusUpdatePublished: Boolean(triageCase.usersImpacted),
      statusSentence,
      mitigationAction: deployCheck.deployCorrelated
        ? &#96;Correlated deploy (&#36;{deployCheck.gapMinutes}m): &#36;{triageCase.safeMitigation}&#96;
        : &#96;Do NOT blind-rollback (deploy was &#36;{deployCheck.gapMinutes}m ago): &#36;{triageCase.safeMitigation}&#96;,
    },
  };
}</code></pre>
  <p><strong>Nhiệm vụ 1 — Mẫu trả lời phạm vi &amp; dòng thời gian 5 phút tự viết tay (<code>case-app-upstream-llm</code>):</strong></p>
  <ul>
    <li><strong>Kiểm phạm vi (<code>0:00–0:30</code>):</strong> (1) <em>Một route hay tất cả?</em> Chỉ <code>/api/v1/notes</code> chạm p99 4 giây trong khi <code>/api/v1/courses</code> và <code>/health</code> vẫn nhanh → vậy không phải sập VPS, hỏng nginx, lỗi TLS hay sập toàn bộ DB. (2) <em>Một người dùng hay tất cả?</em> Toàn bộ sinh viên gọi <code>/api/v1/notes</code> đều bị ảnh hưởng → vậy không phải lỗi riêng một tài khoản hay cache trình duyệt cục bộ.</li>
    <li><code>0:00–0:30</code> — Cảnh báo <code>ErrorBudgetBurningFast</code> kích hoạt trên <code>/api/v1/notes</code> với lưu lượng sinh viên thật bị ảnh hưởng → vậy không phải báo động giả.</li>
    <li><code>0:30–1:00</code> — Lệnh <code>curl</code> ngoài thành công (DNS 11ms, TCP 15ms, TLS 28ms, HTTP 200) → vậy không phải lỗi DNS, TCP, TLS hay tầng biên nginx.</li>
    <li><code>1:00–2:00</code> — Mốc bắt đầu chính xác <code>14:03</code> so với lần deploy gần nhất <code>09:12</code> (lệch <code>291</code> phút) → vậy không phải do diff của lần deploy gần nhất (không rollback).</li>
    <li><code>2:00–3:00</code> — <code>/api/v1/notes</code> trả 401 (route đã gắn), <code>/health/live</code> 200, <code>/health</code> 200, <code>uptime</code> ổn định ở <code>17400–17460s</code> → vậy không phải bản dựng cũ 404, tiến trình chết, vòng lặp liveness hay sập PostgreSQL.</li>
    <li><code>3:00–5:00</code> — Bảng điều tra Hàng 2 bình thường, Hàng 3 (Phụ thuộc) bất thường đầu tiên → vậy không phải nghẽn CPU/RAM/event loop của Node; mở trace mẫu nhánh gọi LLM thượng nguồn và tắt cờ tính năng tóm tắt chậm.</li>
  </ul>
  <p><strong><code>lib/shape-classifier.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Task 2 Reference Solution: Seven Shapes of Failure + 10-Second Load Test (Lesson 11.2)

export function testLoadVsBadBranch(samples) {
  const sorted = [...samples].sort((a, b) =&gt; a.rps - b.rps);
  const low = sorted[0];
  const high = sorted[sorted.length - 1];
  const lowRatioPct = Number(((low.errorsPerSec / low.rps) * 100).toFixed(2));
  const highRatioPct = Number(((high.errorsPerSec / high.rps) * 100).toFixed(2));
  const ratioMultiplier = Number((highRatioPct / Math.max(lowRatioPct, 0.0001)).toFixed(1));
  const isCapacity = ratioMultiplier &gt;= 2.0;

  return {
    lowRpsRatioPct: lowRatioPct,
    highRpsRatioPct: highRatioPct,
    ratioMultiplier,
    verdict: isCapacity ? 'CAPACITY_LIMIT' : 'BAD_CODE_BRANCH',
    nextChapter: isCapacity
      ? 'Ch 5 (saturation &amp; pool waiting)'
      : 'Ch 4 &amp; Ch 6 (route/branch &amp; trace)',
  };
}

export function classifyFailureShape(item) {
  // Compound shape: separate by TIME (first 5 min trigger vs automated reaction afterwards)
  if (item.firstFiveMinShape &amp;&amp; item.afterFiveMinShape) {
    return {
      shape: 'COMPOUND',
      subType: &#96;&#36;{item.firstFiveMinShape}_THEN_&#36;{item.afterFiveMinShape}&#96;,
      triggerShape: item.firstFiveMinShape,
      reactionShape: item.afterFiveMinShape,
      confirmation: &#96;Split by time: &#36;{item.deployAt} &#36;{item.firstFiveMinShape} triggered &#36;{item.resetIntervalsSec?.[0]}s &#36;{item.afterFiveMinShape} loop&#96;,
      nextChapter: 'Ch 10 (deploy annotation first) then Ch 8.2 &amp; Ch 5',
    };
  }

  // Shape 7 — Silence (check up{job} FIRST to separate scrape failure vs zero traffic)
  if (typeof item.up === 'number' &amp;&amp; item.after &amp;&amp; item.after.rps === 0 &amp;&amp; item.after.errors === 0) {
    if (item.up === 0) {
      return {
        shape: 'SILENCE',
        subType: 'SCRAPE_OR_TELEMETRY_DEAD',
        confirmation: 'up{job}=0 -&gt; telemetry/scrape failed, NOT necessarily zero traffic',
        nextChapter: 'Ch 10.2 (Lie 5) &amp; Ch 5.5 (scrape health)',
      };
    }
    return {
      shape: 'SILENCE',
      subType: 'NO_TRAFFIC_REACHING_APP',
      confirmation: 'up{job}=1 while rps=0, errors=0, latency=0 -&gt; traffic blocked before backend',
      nextChapter: 'Ch 8.5 (external curl layers 1-5) &amp; Ch 9.1 (zero-traffic alert)',
    };
  }

  // Shape 6 — Localized (one slice broken while siblings stay 0%)
  if (Array.isArray(item.slices) &amp;&amp; item.slices.length &gt;= 2) {
    const broken = item.slices.filter((s) =&gt; s.errors &gt; 0);
    const healthy = item.slices.filter((s) =&gt; s.errors === 0);
    if (broken.length === 1 &amp;&amp; healthy.length &gt;= 1) {
      const totalReq = item.slices.reduce((acc, s) =&gt; acc + s.requests, 0);
      const totalErr = item.slices.reduce((acc, s) =&gt; acc + s.errors, 0);
      const overallPct = ((totalErr / totalReq) * 100).toFixed(1);
      return {
        shape: 'LOCALIZED',
        subType: &#96;SINGLE_&#36;{broken[0].dimension.toUpperCase()}&#96;,
        confirmation: &#96;&#36;{broken[0].key} is 100% failing while overall looks like only &#36;{overallPct}%&#96;,
        nextChapter: 'Ch 4.1 (route label) &amp; Ch 6 (trace on broken slice)',
      };
    }
  }

  // Shape 5 — Load-correlated (apply 10-second error-ratio test)
  if (Array.isArray(item.samples) &amp;&amp; item.samples.length &gt;= 3) {
    const test = testLoadVsBadBranch(item.samples);
    return {
      shape: 'LOAD_CORRELATED',
      subType: test.verdict,
      confirmation:
        test.verdict === 'CAPACITY_LIMIT'
          ? &#96;Error ratio climbs &#36;{test.lowRpsRatioPct}% -&gt; &#36;{test.highRpsRatioPct}% (x&#36;{test.ratioMultiplier}); pool_waiting=&#36;{item.poolWaitingGauge}&#96;
          : &#96;Error ratio stays flat at &#36;{test.lowRpsRatioPct}% -&gt; &#36;{test.highRpsRatioPct}% (not capacity — fixed bad code branch)&#96;,
      nextChapter: test.nextChapter,
    };
  }

  // Shape 4 — Spike train (short regular spikes matching schedule/crontab/scrape)
  if (typeof item.spikeIntervalSec === 'number' &amp;&amp; item.knownSchedulesSec) {
    const matched = Object.entries(item.knownSchedulesSec).find(([, sec]) =&gt; sec === item.spikeIntervalSec);
    return {
      shape: 'SPIKE_TRAIN',
      subType: matched ? &#96;SCHEDULE_&#36;{matched[0].toUpperCase()}&#96; : 'PERIODIC_SPIKE',
      confirmation: matched
        ? &#96;Interval &#36;{item.spikeIntervalSec}s matches &#36;{matched[0]} (schedule, should not page)&#96;
        : &#96;Regular &#36;{item.spikeIntervalSec}s spike interval&#96;,
      nextChapter: 'Ch 10 &amp; Ch 9.4 (cron/scrape schedule — silence non-actionable page)',
    };
  }

  // Shape 3 — Sawtooth (regular reset cadence names the automated loop)
  if (Array.isArray(item.resetIntervalsSec) &amp;&amp; item.resetIntervalsSec.length &gt;= 3) {
    const min = Math.min(...item.resetIntervalsSec);
    const max = Math.max(...item.resetIntervalsSec);
    const regular = max - min &lt;= 5;
    const avg = Math.round(item.resetIntervalsSec.reduce((a, b) =&gt; a + b, 0) / item.resetIntervalsSec.length);
    const machine = avg &gt;= 30 &amp;&amp; avg &lt;= 45 ? 'LIVENESS_HEALTHCHECK_15Sx3' : 'AUTOMATED_RESTART_LOOP';
    return {
      shape: regular ? 'SAWTOOTH' : 'LOAD_CORRELATED',
      subType: regular ? machine : 'IRREGULAR_LOAD_DRIVEN',
      confirmation: regular
        ? &#96;Regular &#36;{avg}s reset cadence identifies &#36;{machine}&#96;
        : &#96;Irregular reset intervals (&#36;{min}s-&#36;{max}s) point to load-driven pressure rather than a fixed timer&#96;,
      nextChapter: regular
        ? 'Ch 5 &amp; Ch 8.2 (liveness probe restart loop / OOM)'
        : 'Ch 5 (load-driven saturation / memory pressure)',
    };
  }

  // Shape 1 — Cliff vs Shape 2 — Ramp on numeric values
  if (Array.isArray(item.values) &amp;&amp; item.values.length &gt;= 4) {
    const diffs = [];
    for (let i = 1; i &lt; item.values.length; i++) {
      diffs.push(item.values[i] - item.values[i - 1]);
    }
    const maxJump = Math.max(...diffs);
    const sortedAbs = diffs.map((d) =&gt; Math.abs(d)).sort((a, b) =&gt; a - b);
    const medianDiff = sortedAbs[Math.floor(sortedAbs.length / 2)] || 0.01;
    const isCliff = maxJump &gt; medianDiff * 5;

    if (isCliff) {
      const idx = diffs.indexOf(maxJump) + 1;
      return {
        shape: 'CLIFF',
        subType: item.deployAt ? 'DISCRETE_DEPLOY_EVENT' : 'DISCRETE_STATE_CHANGE',
        confirmation: &#96;Vertical jump at &#36;{item.timestamps[idx]} (matches deploy &#36;{item.deployAt ?? 'none'})&#96;,
        nextChapter: 'Ch 10 &amp; Ch 9 (deploy annotations, cert/credential/flag flip)',
      };
    }

    const monotonicUp = diffs.every((d) =&gt; d &gt; 0);
    if (monotonicUp) {
      return {
        shape: 'RAMP',
        subType: 'RESOURCE_ACCUMULATION',
        confirmation: &#96;Steady climb &#36;{item.values[0]} -&gt; &#36;{item.values[item.values.length - 1]}; zoom out to start cliff at &#36;{item.zoomOutStartCliffAt ?? 'earlier'}&#96;,
        nextChapter: 'Ch 5 (Ch 5.2 memory leak / Ch 5.4 connection leak)',
      };
    }
  }

  return {
    shape: 'UNKNOWN',
    subType: 'UNCLASSIFIED',
    confirmation: 'Insufficient telemetry features',
    nextChapter: 'Ch 11.1',
  };
}</code></pre>
  <p><strong><code>lib/incident-gates.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Task 3 Reference Solution: Four Permanent Gates from Four Real Incidents (Lesson 11.3)

export function diagnoseCoReportedSymptoms(symptoms, maxWindowMinutes = 15) {
  const times = symptoms.map((s) =&gt; Date.parse(s.onsetAt)).sort((a, b) =&gt; a - b);
  const onsetGapMinutes = Math.round((times[times.length - 1] - times[0]) / 60000);
  const sharedRootCauseLikely = onsetGapMinutes &lt;= maxWindowMinutes;
  return {
    onsetGapMinutes,
    sharedRootCauseLikely,
    strategy: sharedRootCauseLikely
      ? 'SINGLE_INCIDENT_INVESTIGATION'
      : 'SPLIT_INTO_INDEPENDENT_INVESTIGATIONS',
  };
}

export function runDeploySmokeGate(routeResults) {
  const staleRoutes = routeResults
    .filter((r) =&gt; r.httpCode === 404)
    .map((r) =&gt; r.route);
  const passed = staleRoutes.length === 0;
  return {
    passed,
    staleRoutes,
    verdict: passed ? 'DEPLOY_OK' : 'BLOCK_STALE_BUILD_404',
  };
}

export function diagnosePlaygroundSilenceAndKill(incident2) {
  const diskSet = new Set(incident2.diskFilesInPublic);
  const manifestSet = new Set(incident2.serverStartupManifest);

  const staleAssetsOnDisk = incident2.networkRequests
    .filter((r) =&gt; r.httpCode === 404 &amp;&amp; diskSet.has(r.path) &amp;&amp; !manifestSet.has(r.path))
    .map((r) =&gt; r.path);

  const pkillMatchedPids = incident2.runningProcesses
    .filter((proc) =&gt;
      incident2.brokenKillPatterns.some((pat) =&gt; proc.cmdline.includes(pat))
    )
    .map((proc) =&gt; proc.pid);

  const portMatchedPids = incident2.runningProcesses
    .filter((proc) =&gt; proc.port === incident2.targetPort)
    .map((proc) =&gt; proc.pid);

  const recommendedKillCommand = &#96;lsof -ti:&#36;{incident2.targetPort} | xargs -r kill -9&#96;;
  const hasStaleManifest = staleAssetsOnDisk.length &gt; 0;

  return {
    shape: 'SILENCE_BROWSER_LAYER',
    staleAssetsOnDisk,
    pkillMatchedPids,
    portMatchedPids,
    recommendedKillCommand,
    verdict: hasStaleManifest ? 'STALE_SERVER_MANIFEST_KILL_BY_PORT' : 'OK',
  };
}

export function checkImageLibcCompatibility(deployCfg) {
  const issues = [];
  if (deployCfg.actualDockerfileUsed !== deployCfg.composeDockerfile) {
    issues.push(
      &#96;Wrong Dockerfile: built with &#36;{deployCfg.actualDockerfileUsed} instead of &#36;{deployCfg.composeDockerfile}&#96;
    );
  }
  if (deployCfg.imageBaseLibc !== deployCfg.prismaRequiredLibc) {
    issues.push(
      &#96;libc mismatch: image base &#36;{deployCfg.imageBaseDistro} (&#36;{deployCfg.imageBaseLibc}) vs Prisma &#36;{deployCfg.prismaBinaryTarget} (&#36;{deployCfg.prismaRequiredLibc})&#96;
    );
  }
  const passed = issues.length === 0;
  const recoverySavingsSec =
    typeof deployCfg.fullRebuildSec === 'number' &amp;&amp; typeof deployCfg.recoveryRetagSec === 'number'
      ? deployCfg.fullRebuildSec - deployCfg.recoveryRetagSec
      : 0;

  return {
    passed,
    issues,
    verdict: passed ? 'PUSH_ALLOWED' : 'BLOCK_BEFORE_PUSH',
    recoverySavingsSec,
  };
}

export function auditSeedTypecheckCoverage(schemaEnumValues, seedCfg) {
  const blindSpots = [];
  const schemaSet = new Set(schemaEnumValues);
  const driftedValues = [];

  const excludesPrisma = (seedCfg.tsconfigExclude ?? []).some((p) =&gt; p.includes('prisma'));
  if (excludesPrisma &amp;&amp; !seedCfg.hasSeedTsconfig) {
    blindSpots.push('tsconfig.json excludes prisma/** and no tsconfig.seed.json exists');
  }
  if (!seedCfg.seedImportsPrismaEnum) {
    blindSpots.push('prisma/seed.ts duplicates a handwritten union instead of importing @prisma/client');
  }
  if (Array.isArray(seedCfg.seedHandwrittenUnion)) {
    for (const v of seedCfg.seedHandwrittenUnion) {
      if (!schemaSet.has(v)) driftedValues.push(v);
    }
    if (driftedValues.length &gt; 0) {
      blindSpots.push(&#96;Handwritten union drifted from schema enum: &#36;{driftedValues.join(', ')}&#96;);
    }
  }
  if (!seedCfg.runsSeedInChecklist) {
    blindSpots.push('Pre-push/deploy checklist does not actually execute prisma db seed');
  }

  const passed = blindSpots.length === 0;
  return {
    passed,
    blindSpots,
    driftedValues,
    verdict: passed ? 'SEED_GATE_OK' : 'BLOCK_GREEN_BLIND_SPOT',
  };
}</code></pre>
  <p><strong><code>lib/postmortem-auditor.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Task 4 Reference Solution: Blameless Postmortem &amp; Decision-Not-to-Fix Auditor (Lesson 11.4)

function parseHHMM(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function diffMin(startHHMM, endHHMM) {
  let d = parseHHMM(endHHMM) - parseHHMM(startHHMM);
  if (d &lt; 0) d += 24 * 60;
  return d;
}

export function analyzeTimelineGaps(tl) {
  const ttdMin = diffMin(tl.firstFailureHHMM, tl.detectedHHMM);
  const timeToDiagnoseMin = diffMin(tl.investigationStartHHMM, tl.causeFoundHHMM);
  const totalImpactMin = diffMin(tl.firstFailureHHMM, tl.mitigatedHHMM);
  const budgetBurnedPct = Number(((totalImpactMin / tl.monthlyErrorBudgetMin) * 100).toFixed(1));
  const alertingGap = tl.detectedBy === 'user' || ttdMin &gt; 5;
  const observabilityGap = timeToDiagnoseMin &gt; 10;

  return {
    ttdMin,
    timeToDiagnoseMin,
    totalImpactMin,
    budgetBurnedPct,
    alertingGap,
    observabilityGap,
  };
}

const BLAME_PATTERNS = [
  /quên thêm/i,
  /bất cẩn/i,
  /lỗi của dev/i,
  /forgot to/i,
  /careless/i,
  /human error/i,
];

const VAGUE_ACTION_PATTERNS = [
  /cẩn thận hơn/i,
  /be more careful/i,
  /cải thiện kiểm thử/i,
  /improve testing/i,
];

export function auditPostmortemMarkdown(markdownText) {
  const text = String(markdownText ?? '');
  const findings = [];
  let score = 10;

  // 1. Impact section with concrete scope/budget (inspect ONLY the Impact section body)
  const impactMatch = text.match(/(?:^|&#92;n)##&#92;s+(?:Ảnh hưởng|Impact)[^&#92;n]*&#92;n([&#92;s&#92;S]*?)(?=&#92;n##&#92;s+|$)/i);
  const impactBody = impactMatch ? impactMatch[1] : '';
  const hasConcreteImpact = /&#92;d+(?:[.,]&#92;d+)?(?:&#92;*&#92;*|__)?[&#92;s-]*(?:phút|minutes?|mins?|%)/i.test(impactBody);
  if (!impactMatch || !hasConcreteImpact) {
    findings.push('Missing concrete Impact section (duration + user scope / error budget).');
    score -= 1;
  }

  // 2. Timeline section with &gt;= 4 HH:MM entries
  const timelineMatches = text.match(/^&#92;s*[-*]?&#92;s*&#92;d{2}:&#92;d{2}&#92;b/gm) ?? [];
  const timelineEntries = timelineMatches.length;
  if (!/^##&#92;s+(Dòng thời gian|Timeline)/im.test(text) || timelineEntries &lt; 4) {
    findings.push(&#96;Timeline needs &gt;= 4 timestamped HH:MM entries (found &#36;{timelineEntries}).&#96;);
    score -= 1.5;
  }

  // 3. Blameless root cause (system mechanism, no blaming phrases)
  const hasRootCause = /^##&#92;s+(Nguyên nhân|Root cause)/im.test(text);
  const matchedBlame = BLAME_PATTERNS.find((re) =&gt; re.test(text));
  const hasMechanism = /(không có cổng kiểm|không có phép kiểm|cho phép|âm thầm|missing gate|missing check|allowed)/i.test(text);
  if (!hasRootCause || matchedBlame || !hasMechanism) {
    findings.push(
      matchedBlame
        ? &#96;Blameful phrasing detected (&#36;{matchedBlame}); describe the missing system check instead.&#96;
        : 'Root cause must explain the system mechanism that allowed the failure.'
    );
    score -= 2;
  }

  // 4. "Why it took N minutes" with honest wrong turns (anti-hindsight-bias)
  const hasWhySection = /^##&#92;s+(Vì sao mất|Why it took)/im.test(text);
  const hasWrongTurn = /(ngã rẽ sai|hướng đã thử|wrong turn|dead end|hợp lý vào lúc đó|reasonable at the time)/i.test(text);
  if (!hasWhySection || !hasWrongTurn) {
    findings.push('Missing "Why it took N minutes" section documenting wrong turns and why they looked reasonable at the time.');
    score -= 1.5;
  }

  // 5. Action items: &gt;= 2 specific checkboxes, no vague wishes, owner + due date, &gt;= 1 [DETECTION]
  const actionLines = text.match(/^&#92;s*-&#92;s*&#92;[[ x]&#92;]&#92;s+.+$/gm) ?? [];
  const actionItemCount = actionLines.length;
  const vagueHit = actionLines.find((line) =&gt; VAGUE_ACTION_PATTERNS.some((re) =&gt; re.test(line)));
  const allHaveOwnerAndDate =
    actionItemCount &gt;= 2 &amp;&amp;
    actionLines.every((line) =&gt; /(@&#92;w+|Owner:)/i.test(line) &amp;&amp; /(&#92;d{4}-&#92;d{2}-&#92;d{2}|tuần này|this week)/i.test(line));
  const hasDetectionAction = actionLines.some((line) =&gt; /&#92;[DETECTION&#92;]/i.test(line));
  const hasDeletionAction = actionLines.some((line) =&gt; /&#92;[DELETE&#92;]/i.test(line));

  if (actionItemCount &lt; 2 || vagueHit || !allHaveOwnerAndDate) {
    findings.push('Action items need &gt;= 2 concrete checkboxes with Owner + due date and zero vague wishes.');
    score -= 1.5;
  }
  if (!hasDetectionAction) {
    findings.push('Action items must include at least one [DETECTION] observability/alerting improvement.');
    score -= 1;
  }

  // 6. One-line table (| Ngày | Lỗi | Bài học |)
  const hasOneLineTable =
    /&#92;|&#92;s*(Ngày|Date)&#92;s*&#92;|&#92;s*(Lỗi|Failure)&#92;s*&#92;|&#92;s*(Bài học|Lesson)&#92;s*&#92;|/i.test(text);
  if (!hasOneLineTable) {
    findings.push('Missing compact one-line log table (| Ngày | Lỗi | Bài học |).');
    score -= 0.5;
  }

  // 7. Documented Decision NOT to Fix (4 mandatory parts: why, cost, fallback, re-enable)
  const hasNoFixHeader = /^##&#92;s+(Quyết định KHÔNG chữa|Decision NOT to fix)/im.test(text);
  const hasWhyOff = /(Vì sao tắt|Why disabled)/i.test(text);
  const hasCost = /(Cái giá|điểm mù|Cost|blind spot)/i.test(text);
  const hasFallback = /(Đường lùi|Fallback|SKIPPED)/i.test(text);
  const hasReEnable = /(Cách bật lại|Bật lại|How to re-enable)/i.test(text);
  const hasDecisionNotToFix = hasNoFixHeader &amp;&amp; hasWhyOff &amp;&amp; hasCost &amp;&amp; hasFallback &amp;&amp; hasReEnable;
  if (!hasDecisionNotToFix) {
    findings.push('Missing documented Decision NOT to Fix (must state why disabled, cost/blind spot, fallback, and how to re-enable).');
    score -= 1;
  }

  const finalScore = Math.max(0, Number(score.toFixed(1)));
  return {
    passed: findings.length === 0,
    score: finalScore,
    findings,
    stats: {
      timelineEntries,
      actionItemCount,
      hasDetectionAction,
      hasDeletionAction,
      hasDecisionNotToFix,
    },
  };
}</code></pre>
  <p><strong><code>postmortem-draft.md</code>:</strong></p>
  <pre><code class="language-text"># Biên bản sự cố LabFlow — 2026-12-07 (Ảnh musl mang Prisma glibc gây 502)

## Ảnh hưởng
Toàn bộ API LabFlow (đặt phòng lab và mượn thiết bị) trả HTTP 502 trong **7 phút** (21:10–21:17), làm 100% sinh viên đang đăng ký ca thực hành không gửi được yêu cầu. Sự cố tiêu **16,2% ngân sách lỗi tháng** (7 / 43,2 phút của SLO 99,9%).

## Dòng thời gian
- 21:10 Lần tráo container sau deploy hoàn tất; nginx bắt đầu ghi lỗi &#96;502 Bad Gateway&#96; đầu tiên (lấy từ chỉ số Prometheus, không lấy từ trí nhớ)
- 21:13 Sinh viên nhắn tin báo trang đặt phòng báo lỗi (TTD = 3 phút, do người dùng phát hiện trước cảnh báo)
- 21:14 Người trực nhận cảnh báo (&#96;acknowledge&#96;), mở tệp ghi chú dòng thời gian và đăng câu trạng thái có mốc giờ
- 21:15 Chạy 4 lệnh năm phút đầu: &#96;curl&#96; ngoài trả 502 (loại DNS/TLS), kiểm tra &#96;process_uptime_seconds&#96; thấy lặp răng cưa chu kỳ 35 giây
- 21:16 Mở dòng log đầu tiên của container vừa khởi động lại, phát hiện lỗi thiếu thư viện &#96;glibc&#96; cho engine Prisma trên nền &#96;node:22-alpine&#96; (&#96;musl&#96;)
- 21:17 Gắn lại thẻ cho ảnh cũ còn trên VPS và tráo container (mất 40 giây thay vì dựng lại 15 phút); API trả 200 ổn định
- 21:25 Hoàn tất kiểm tra khói 52 route và đóng sự cố

## Nguyên nhân
Script &#96;deploy-nha.sh&#96; chạy &#96;docker build .&#96; không truyền cờ &#96;-f Dockerfile.backend&#96;, nên hệ thống âm thầm dùng &#96;Dockerfile&#96; mặc định (nền &#96;node:22-alpine&#96; dùng &#96;musl&#96;) trong khi &#96;docker-compose&#96; và engine Prisma kỳ vọng &#96;debian-openssl-3.0.x&#96; (&#96;glibc&#96;). Quy trình không có cổng kiểm đối chiếu &#96;libc&#96; của ảnh vừa dựng trước bước đẩy, cho phép bản dựng màu xanh đi thẳng qua bước dựng, đẩy và tráo rồi sập liên tục lúc khởi động.

## Vì sao mất 7 phút
- **Ngã rẽ sai 1 (21:14–21:15):** Mở kiểm tra kết nối PostgreSQL đầu tiên vì nghĩ lỗi 502 hàng loạt đến từ hết bể kết nối — điều này hợp lý vào lúc đó vì tuần trước LabFlow từng cạn bể kết nối vào giờ cao điểm. Phép kiểm &#96;uptime&#96; (răng cưa 35 giây) đã loại trừ DB trong 15 giây.
- **Khoảng trống phát hiện:** Người dùng báo trước cảnh báo tự động vì chưa có cảnh báo nhanh cho vòng lặp khởi động lại (&#96;changes(process_start_time_seconds[5m]) &gt; 2&#96;).

## Chúng ta đang thay đổi gì
- [ ] [PREVENTION] Bắt buộc truyền &#96;-f Dockerfile.backend&#96; và thêm cổng kiểm &#96;libc&#96; ↔ Prisma engine trước lệnh &#96;docker push&#96; trong &#96;deploy-nha.sh&#96; — Owner: @cuong — Hạn: 2026-12-10
- [ ] [DETECTION] Thêm quy tắc cảnh báo vòng lặp khởi động lại container (&#96;changes(process_start_time_seconds[5m]) &gt; 2&#96; trong 2 phút) nối thẳng vào kênh trực ca — Owner: @cuong — Hạn: 2026-12-11
- [ ] [DELETE] Gỡ thông báo "build xanh = sẵn sàng tráo production" khỏi workflow CI cũ vì tạo sự tự tin giả — Owner: @cuong — Hạn: 2026-12-11

## Bảng một dòng
| Ngày | Lỗi | Bài học |
|---|---|---|
| 2026-12-07 | &#96;docker build .&#96; thiếu &#96;-f&#96; dựng ảnh &#96;musl&#96; mang Prisma &#96;glibc&#96; gây 502 suốt 7 phút | Luôn chạy cổng kiểm &#96;libc&#96; ↔ Prisma engine trước khi đẩy ảnh; build xanh không có nghĩa là ảnh chạy được |

## Quyết định KHÔNG chữa (có chủ ý)
- **Vì sao tắt:** Bài kiểm CI &#96;eval:cv-fabrication&#96; gọi mô hình AI đánh giá chống bịa số liệu CV đang tắt có chủ ý vì tài khoản API đánh giá hết tín dụng (bật khoá cũ chỉ đổi HTTP 403 thành lỗi hết tiền và làm CI đỏ liên tục).
- **Cái giá / điểm mù:** Không còn chốt tự động canh chừng việc AI bịa số liệu trong phần nhận xét CV ở mỗi lần đẩy mã.
- **Đường lùi:** Chạy tay &#96;npm run eval:cv-fabrication&#96; trên máy cá nhân khi có khoá tạm (mặc định in &#96;SKIPPED&#96; nếu thiếu khoá).
- **Cách bật lại:** Nạp bí mật &#96;LLM_EVAL_API_KEY&#96; vào GitHub Actions secrets; nhánh kiểm tra trong workflow sẽ tự kích hoạt lại mà không cần sửa mã.</code></pre>
  <p><strong>Output chạy thật kiểm chứng cuối (Nhiệm vụ 6 diễn tập HTTP sống):</strong></p>
  <div class="out">=== TASK 6: LIVE 5-MINUTE HTTP TRIAGE DRILL (127.0.0.1:19537-19539) ===
[Drill A :19537] live=200 deep=200 /gifs=404 -&gt; category=STALE_BUILD | smoke=BLOCK_STALE_BUILD_404 stale=[/api/v1/gifs]
[Drill B :19538] live=200 deep=503 /notes=503 -&gt; category=DEPENDENCY_POSTGRES next=Ch 8.1 &amp; Ch 5.4 (dependency &amp; connection pool)
[Drill C :19539] live=502 /notes=502 uptimes=[33,2,34,1] -&gt; category=LIVENESS_RESTART_LOOP next=Ch 8.2 &amp; Ch 5.5 (liveness probe restart loop)
TASK 6 LIVE DRILL SCORE: 3/3 checks passed (all 3 servers closed)</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Thêm máy chủ diễn tập thứ 4 (<code>127.0.0.1:19540</code>) cho Hình 7 Sự im lặng (<code>up=0</code> vs <code>up=1, rps=0</code>):</strong> mở rộng <code>serve-triage-drill.mjs</code> thêm một server trả <code>/metrics</code> luân phiên giữa <code>up=0</code> (quét hỏng) và <code>up=1</code> với <code>http_requests_total 0</code>, rồi nối thẳng hàm <code>classifyFailureShape()</code> của Nhiệm vụ 2 vào vòng diễn tập sống. <em>Đạt khi:</em> bài diễn tập phân biệt được lỗi quét với mất lưu lượng thật qua HTTP sống và tự đóng sạch cổng.</li>
  <li><strong>Dựng chốt pre-push thật cho kho đồ án SWP391 / LabFlow của bạn:</strong> viết một script Node đọc thẳng <code>tsconfig.json</code> và <code>prisma/seed.ts</code> thật của dự án, trả mã thoát khác 0 nếu <code>prisma</code> bị loại trừ mà chưa có <code>tsconfig.seed.json</code> hoặc phát hiện union viết tay. <em>Đạt khi:</em> thử đổi tên một giá trị enum giả lập và thấy script chặn ngay trên máy trước khi <code>git push</code>.</li>
  <li><strong>Viết biên bản thật cho một lỗi bạn từng đụng trong học kỳ này:</strong> dùng chính <code>05-audit-my-postmortem.mjs</code> để chấm một sự cố thật từ môn SDN302/WDP301/SWP391 của bạn — có mốc giờ thật, ít nhất một ngã rẽ sai từng theo đuổi và một hạng mục <code>[DETECTION]</code> cụ thể. <em>Đạt khi:</em> máy kiểm trả <code>10/10</code> trên sự cố thật của bạn.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT ở FPT Software hoặc làm backend junior ở các công ty sản phẩm, ngày đầu tiên bạn hiếm khi phải tự dựng Prometheus từ con số 0 — nhưng bạn SẼ được gọi vào cuộc họp xử lý sự cố (war room), đọc bảng theo dõi giữa lúc căng thẳng mà không bấm sửa bừa, và viết biên bản sau sự cố (postmortem) trên Jira/Confluence. Các khoá liên quan để học sâu thêm: <a href="/courses/debug-co-phuong-phap">Debug có phương pháp</a>, <a href="/courses/deploy-vps">Deploy lên VPS</a>, <a href="/courses/docker">Docker</a>, và (sẽ học sâu ở) <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</p>
<ul>
  <li><strong>Câu hỏi phỏng vấn 1: "Production vừa nổ cảnh báo 502, mà một tiếng trước em vừa deploy. Trong 5 phút đầu em làm gì?"</strong><br><em>Trả lời mẫu:</em> "Em KHÔNG quay lui (rollback) ngay vì thay đổi khi chưa có bằng chứng sẽ phá hỏng dấu vết hiện trường. Em mở bảng 3-giờ-sáng xem phạm vi ảnh hưởng, chạy lệnh <code>curl</code> phân tầng tách DNS/TLS/nginx, lấy mốc bắt đầu chính xác để kiểm xem nó có khớp lần deploy cách đó một tiếng không, kiểm <code>/health/live</code> so với <code>/health</code> và xem <code>uptime</code> container có bị vòng lặp restart 30–45 giây không, ghi toàn bộ vào dòng thời gian sống, rồi mới cầm máu an toàn và đăng câu trạng thái."</li>
  <li><strong>Câu hỏi phỏng vấn 2: "Lỗi cứ tăng mỗi khi traffic tăng. Làm sao phân biệt trong 10 giây là hệ thống hết công suất hay do lỗi code?"</strong><br><em>Trả lời mẫu:</em> "Vẽ <em>tỉ lệ</em> lỗi (<code>errors / requests</code>) theo lưu lượng. Nếu tỉ lệ giữ hằng số (vd 4% ở cả 20 req/s lẫn 150 req/s) thì tăng máy chủ cũng không hết — đó là một tỉ lệ cố định request đi vào nhánh code lỗi. Nếu tỉ lệ tăng vọt theo tải (0,1% → 18%) kèm gauge chờ bể kết nối tăng thì đó mới là giới hạn công suất."</li>
  <li><strong>Câu hỏi phỏng vấn 3: "Biên bản sự cố không đổ lỗi (blameless postmortem) có nghĩa là không ai chịu trách nhiệm không?"</strong><br><em>Trả lời mẫu:</em> "Không đổ lỗi là vì sự chính xác kỹ thuật chứ không phải phép lịch sự. Ghi &#39;dev quên cờ <code>-f</code>&#39; sẽ dừng cuộc điều tra ở lời khuyên &#39;cẩn thận hơn&#39; vốn chưa bao giờ có tác dụng. Mô tả đúng cơ chế — &#39;script deploy cho phép chạy <code>docker build .</code> mà thiếu cổng kiểm tương thích <code>libc ↔ Prisma</code> trước khi đẩy&#39; — mới sinh ra hạng mục hành động có người phụ trách rõ ràng cho cả phòng ngừa lẫn rút ngắn TTD và thời gian chẩn đoán."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">First-five-minutes runbook (Quy trình 5 phút đầu)</span><span class="v">Chuỗi thao tác chỉ đọc viết sẵn lúc bình tĩnh để thắng adrenaline và thiên kiến gần-nhất trước khi đụng vào hệ thống.</span></div>
  <div class="kv"><span class="k">Recency bias (Thiên kiến gần-nhất)</span><span class="v">Bẫy nhận thức nhảy thẳng vào thứ bạn vừa sửa gần nhất; bị phá trong 1 giây bằng phép trừ mốc bắt đầu sự cố với mốc deploy.</span></div>
  <div class="kv"><span class="k">Seven failure shapes (Bảy hình dạng hỏng hóc)</span><span class="v">Chữ ký trực quan trên đồ thị (Vách đá, Con dốc, Răng cưa, Đoàn tàu gai, Tương quan tải, Cục bộ, Sự im lặng) chỉ thẳng tầng cần điều tra.</span></div>
  <div class="kv"><span class="k">Compound failure shape (Hình dạng phức hợp)</span><span class="v">Một cú kích hoạt cộng một phản ứng tự động (vd Vách đá deploy + Răng cưa liveness), cần tách theo thời gian trong 5 phút đầu.</span></div>
  <div class="kv"><span class="k">Green-but-broken blind spot (Điểm mù xanh-mà-hỏng)</span><span class="v">Bản dựng, phép kiểm sức khoẻ hay bước CI báo xanh nhưng không phủ đúng đường chạy thật (vd lệch <code>musl/glibc</code> hoặc <code>tsconfig</code> bỏ qua <code>prisma/**</code>).</span></div>
  <div class="kv"><span class="k">TTD / Time-to-Diagnose (Thời gian phát hiện / chẩn đoán)</span><span class="v">TTD dài phơi bày khoảng trống cảnh báo (Chương 9); thời gian chẩn đoán dài phơi bày khoảng trống quan sát (Chương 1–10).</span></div>
  <div class="kv"><span class="k">Blameless postmortem (Biên bản sự cố không đổ lỗi)</span><span class="v">Bản ghi tập trung vào cơ chế hệ thống còn thiếu, các ngã rẽ sai trung thực và hạng mục phòng ngừa/phát hiện/xoá bỏ thay vì kết tội cá nhân.</span></div>
  <div class="kv"><span class="k">Documented decision NOT to fix (Quyết định không chữa có ghi lại)</span><span class="v">Ghi chép chính thức cho một chốt kiểm cố ý tắt (vì sao tắt, điểm mù, đường lùi, cách bật lại) để khoảng trống luôn nhìn thấy được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đóng băng thay đổi trong 5 phút đầu:</strong> đọc trước khi sửa, hỏi phạm vi trước (<em>"một route hay tất cả?"</em> và <em>"một người dùng hay tất cả?"</em>), lấy mốc bắt đầu chính xác để loại thiên kiến gần-nhất bằng số học, chạy 4 lệnh loại trừ, giữ dòng thời gian viết sống có câu chốt <em>"→ vậy không phải …"</em> ở mỗi mốc, và luôn nhận cảnh báo kèm đăng một câu trạng thái trước khi đào sâu.</li>
  <li><strong>Khớp hình dạng trước khi lục log:</strong> Vách đá / Đoàn tàu gai → Chương 10 &amp; 9; Con dốc / Răng cưa → Chương 5 &amp; 8; Tương quan tải → chạy phép thử 10 giây tỉ lệ lỗi; Cục bộ → thu hẹp lát cắt nhỏ nhất (Chương 4 &amp; 6); Sự im lặng → kiểm <code>up{job}</code> ĐẦU TIÊN (Chương 8 &amp; 10.2).</li>
  <li><strong>Biến mọi sự cố thành chốt chặn vĩnh viễn:</strong> tách triệu chứng báo cùng lúc theo mốc bắt đầu, chặn bản dựng cũ 404 bằng smoke-test, giết server treo theo cổng (không dùng <code>pkill</code> theo tên), kiểm <code>libc ↔ Prisma</code> trước khi đẩy ảnh, và kiểm kiểu kèm chạy thử <code>prisma db seed</code>.</li>
  <li><strong>Bản ghi lại sống lâu hơn cách chữa:</strong> đo TTD và thời gian chẩn đoán, giữ nguyên ngã rẽ sai để chống thiên kiến hồi cố, bắt buộc có hạng mục <code>[DETECTION]</code> (và <code>[DELETE]</code>) cụ thể có người phụ trách, đồng thời ghi chép rõ cả những quyết định KHÔNG chữa.</li>
  <li>Bước tiếp theo: tổng kết toàn bộ các con số đã đo và thứ tự dựng hệ thống quan sát trên VPS ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-12-1-moi-con-so">Bài 12.1 — Mọi con số khoá này đã đo</a>.</li>
</ul>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Triết lý chẩn đoán theo triệu chứng, Bốn tín hiệu vàng và kỷ luật vận hành làm nền cho quy trình năm phút đầu.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Prometheus Documentation — Overview</span><span class="lc-sub">Chuỗi thời gian, chỉ số nhịp tim quét <code>up</code> và truy vấn tỉ lệ dùng để xác nhận bảy hình dạng hỏng hóc.</span></span>
</a>
<a class="link-card" href="https://opentelemetry.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry Documentation</span><span class="lc-sub">Chuẩn trace phân tán và ngữ cảnh nối các trụ cột sau khi năm phút đầu khoanh vùng lỗi nằm trong ứng dụng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js API — process (uptime, mã thoát, tín hiệu)</span><span class="lc-sub">Tài liệu chính thức về vòng đời tiến trình Node, chỉ số uptime và tín hiệu dừng an toàn giúp chẩn đoán vòng lặp restart.</span></span>
</a>
</div>
`,
};
