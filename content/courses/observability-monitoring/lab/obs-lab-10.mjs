/**
 * observability-monitoring — 🧪 Lab 10 — LabFlow dashboards & 3-click diagnosis: lying charts & exemplars / 🧪 Lab 10 — Bảng theo dõi & 3 cú bấm LabFlow: đồ thị nói dối & exemplar
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-10.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-10/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 10 — LabFlow dashboards & 3-click diagnosis: lying charts & exemplars|||🧪 Lab 10 — Bảng theo dõi & 3 cú bấm LabFlow: đồ thị nói dối & exemplar",
  slug: "obs-lab-10",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 10 trên LabFlow bằng thuần Node.js: tách bảng tổng phình to thành 3 bảng theo khán giả (3 giờ sáng 1h/4 số to, điều tra 6h/12 ô theo 4 hàng kèm chú thích deploy và up, hoạch định 30d), vạch trần và sửa trọn 6 đồ thị nói dối (trục y cắt cụt, lấy trung bình phân vị 7 ngày so với cộng ô histogram_quantile, counter vẽ thô và reset, thiếu mẫu số, khoảng trống qua up, chú giải Mean ẩn và bẫy tương quan hai trục), nối chuỗi 3 cú bấm Chỉ số → Trace → Log → Sentry qua exemplar OpenMetrics, Tempo ±5m + filterByTraceID và Loki regex 32-hex, chạy bài kiểm đứt ngầm hằng tháng rồi diễn tập HTTP sống trên 127.0.0.1:19534–19536.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Hands-on Lab · Dashboards people actually read</span>
<h2>LabFlow dashboards &amp; 3-click diagnosis: split bloated panels, expose 6 lying charts &amp; wire Metric → Trace → Log → Error</h2>
<p class="lead">Rescue a broken, bloated LabFlow dashboard and fix a silently disconnected correlation chain using pure Node.js 22+ with zero external installs: split an unusable all-in-one 30-day master dashboard into three audience-first views (<code>3am</code> 1h / 4 stats, <code>investigate</code> 6h / 12 panels in 4 diagnostic rows, <code>planning</code> 30d / 4 trends), expose and fix all six lying charts mathematically on real LabFlow telemetry (truncated Y-axis, 7-day averaged quantiles vs pooled <code>histogram_quantile</code>, raw counters vs <code>rate()</code>, missing denominators, scrape-timeout gaps vs <code>up</code>, hidden <code>Mean</code> legends, and dual-axis spurious correlation), and wire the 60-second 3-click drill-down (<code>Metric → Trace → Log → Sentry → User</code>) with live HTTP verification across Mini-Prometheus, Mini-Tempo/Loki, and Mini-Sentry on <code>127.0.0.1:19534–19536</code>.</p>

<h3>🎬 Scenario</h3>
<p>One week after fixing LabFlow&#39;s SLO alerts in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-9">Lab 9</a>, the <code>ErrorBudgetBurningFast</code> (<code>14.4×</code>) phone alert wakes you up during mid-term lab bookings. LabFlow (your SWP391 lab-booking and equipment-loan backend mirroring <code>cuongthai.com</code>: Cloudflare → <code>nginx</code> → Docker Compose on a 6 GB VPS with Express/Node, PostgreSQL via Prisma, Redis, and an outbound LLM gateway for <code>POST /api/v1/notes</code>) is burning error budget fast — <code>p99</code> on <code>/api/v1/notes</code> has hit <code>4,000 ms</code> and <code>5xx</code> error rate is <code>3.0%</code>.</p>
<p>You tap the alert link — and hit three disasters straight out of Chapter 10:</p>
<ol>
  <li><strong>An abandoned "Master Dashboard":</strong> over nine months, teammates kept adding panels after every incident and never deleted one. Now <code>configs/dashboards.labflow.json</code> has one <code>30d</code> dashboard mixing 3 AM stats, raw counters, 30-day disk capacity, a separate "deploys" panel, decorative <code>nodejs_heap_space_size_*</code> graphs, and a hindsight panel from an August 12 incident. Nobody opens it under pressure — people just type raw PromQL instead.</li>
  <li><strong>Six charts lying with 100% accurate data:</strong> an auto-scaled Y-axis makes a <code>0.40% → 0.44%</code> error wiggle look like a vertical cliff; a 7-day zoom averages hourly <code>p99</code> values and shrinks a real <code>4,000 ms</code> outage down to <code>439.7 ms</code>; <code>http_requests_total</code> is plotted raw as a useless rising slope; <code>"47 errors/min"</code> hides whether traffic is <code>5,000 req/min</code> (<code>0.94%</code>, normal) or <code>60 req/min</code> (<code>78.33%</code>, site on fire); a scrape-timeout gap looks like zero traffic because <code>up{job="labflow-backend"}</code> is missing; a latency legend prints <code>Mean</code> (<code>525.8 ms</code>) right under a <code>4,000 ms</code> spike; and a dual-axis panel stacks RSS memory against <code>p99</code> latency (Pearson <code>r = 0.8774</code>), baiting you to chase a fake memory leak while the real villain sits in Row 3 (<code>llm-gateway.internal</code> timing out at <code>30,002 ms</code>).</li>
  <li><strong>A silently broken 3-click chain:</strong> histogram observations emit zero OpenMetrics exemplars (so Click 1 is dead); Tempo&#39;s <code>tracesToLogs</code> has <code>spanStartTimeShift: "0m"</code> and <code>filterByTraceID: false</code> (missing the crucial pre-span <code>llm_request_prepared</code> log line AND dragging in unrelated requests&#39; logs as fake evidence!); Loki&#39;s <code>derivedFields</code> regex only matches 16 hex characters instead of a 32-character <code>sentryEventId</code>; and nobody runs a monthly drill to distinguish a <code>30h</code> expired trace (retention mismatch: 24h traces vs 30d metrics) from "not sampled".</li>
</ol>
<p>Keep three everyday analogies in mind while fixing these:</p>
<ul>
  <li><strong>Three dashboards = three views of a car:</strong> the <strong>3 AM dashboard</strong> is the 4 warning icons on the steering dash (engine, oil, battery, fuel — 1 glance, red or green); the <strong>Investigation dashboard</strong> is the mechanic&#39;s OBD-II scanner ordered from symptom to subsystem; the <strong>Planning dashboard</strong> is the annual service logbook (never opened while smoke is coming out of the hood).</li>
  <li><strong>Lying charts = deceptive camera framing:</strong> a truncated Y-axis is a macro close-up making a puddle look like a flood; averaging <code>p99</code> across 7 days is averaging 165 calm hours with 3 typhoon hours and calling the week "breezy"; plotting a raw counter is reading the car&#39;s lifetime odometer instead of the speedometer; reading a gap without <code>up</code> is assuming a hallway is empty when the CCTV camera is unplugged.</li>
  <li><strong>3-click chain = parcel tracking barcode:</strong> the <strong>exemplar</strong> is a barcode sticker pinned right on the delay chart; scanning it (Click 1) pulls the exact conveyor-belt timeline (<strong>waterfall trace</strong>); Click 2 pulls the packing slip (<strong>logs</strong> around <code>±5m</code> filtered strictly by <code>traceId</code>); Click 3 opens the damage claim (<strong>Sentry issue</strong>) and tells you exactly which customer (<code>requestId</code> / <code>userId</code>) was affected.</li>
</ul>
<div class="callout danger">
  <p><strong>Security &amp; attacker angle — three ways sloppy dashboards and correlation links create risk:</strong> (1) <strong>Unauthenticated observability UIs:</strong> exposing Grafana, Prometheus, Tempo, or Loki directly on a VPS public port leaks live traffic patterns, internal hostnames, prompt sizes, and error stack traces — always bind them to <code>127.0.0.1</code> / internal Docker networks behind VPN or SSO. (2) <strong>Forged correlation headers at the edge:</strong> if <code>nginx</code> blindly trusts client-sent <code>traceparent</code> or <code>x-request-id</code> headers without validating 32-hex syntax or overwriting untrusted values, an attacker can inject colliding IDs to pollute your 3-click log view during an attack. (3) <strong>Unsafe Loki <code>derivedFields</code> regex/URL templates:</strong> overly broad capture groups (like <code>(.*)</code>) combined with user-controlled log fields can produce malicious links or open redirects when an on-call engineer clicks them — always anchor strict hex patterns such as <code>([a-f0-9]{32})</code> and hardcode trusted Sentry/Tempo origins.</p>
</div>
<p><strong>Estimated time:</strong> 90–120 minutes (Tasks 1–3 for audience design and all 6 lying charts; Tasks 4–6 for the 3-click chain, ops sheet, and live HTTP drill). This lab directly practices every lesson of Chapter 10: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">10.1 Who is this dashboard for?</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-2-do-thi-noi-doi">10.2 Charts that lie</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">10.3 From dashboard to root cause in three clicks</a>. It connects directly to <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">3.2 (AsyncLocalStorage context)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">4.2 (mean hides tails)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 (histogram buckets)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-4-be-va-handle">5.4 (db_pool_waiting)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-5-bat-het-len">5.5 (scrape timeouts &amp; ignoring ~21 series)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">6.4 (Shape 4 waterfall)</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-4-release-va-noi-lai">7.4 (4 lines joining all 4 pillars)</a>; cross-reference <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-5-opentelemetry-trace">Node.js 15.5</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Logs A–Z 15.2</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Debugging Methodically 10.4</a>. Systematic 5-minute incident diagnosis comes next in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Chapter 11</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Split 3 audiences</span><span class="lz-d">Refactor bloated master JSON into <code>3am</code> (4 stats, <code>1h</code>), <code>investigate</code> (12 panels, 4 rows, <code>6h</code>), and <code>planning</code> (<code>30d</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Expose Lies 1–4</span><span class="lz-d">Prove Y-axis <code>yMin=0</code>, pooled <code>histogram_quantile</code> vs averaged <code>p99</code>, counter <code>rate()</code> + reset, and error denominator.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Expose Lies 5–6</span><span class="lz-d">Distinguish gaps using <code>up</code>, kill hidden <code>Mean</code> legends, and reject dual-axis RSS+latency spurious correlation.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Wire 3 clicks</span><span class="lz-d">Emit OpenMetrics exemplars, fix Tempo <code>±5m</code> + <code>filterByTraceID</code>, fix Loki 32-hex regex, run monthly retention check.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Ops worksheet</span><span class="lz-d">Complete all 8 sections of <code>phieu-bang-theo-doi.md</code> with LabFlow PromQL and score <code>8/8</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Live HTTP drill</span><span class="lz-d">Execute the full 60s 3-click incident &amp; monthly drill live over HTTP on <code>127.0.0.1:19534–19536</code>.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Row 1 · Symptoms</span><span class="lz-v">User experience first: request rate (<code>rate()</code>), error ratio by code (with denominator), <code>p50/p95/p99</code> latency + <strong>Click 1 exemplar dots</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Row 2 · This Process</span><span class="lz-v">Node.js internals (Ch 5): event-loop lag <code>p99</code>, RSS vs <code>512 MB</code> limit, major GC rate — rules in or out CPU/memory pressure in this process.</span></div>
  <div class="lz-layer"><span class="lz-k">Row 3 · Dependencies</span><span class="lz-v">What it waits on: DB pool <code>active/idle/waiting</code>, DB query <code>p99</code>, outbound <code>p99</code> by host, plus <code>up{job="labflow-backend"}</code> trust gate.</span></div>
  <div class="lz-layer"><span class="lz-k">Row 4 · Context &amp; 3-Click</span><span class="lz-v">Deploy <strong>annotations</strong> across all rows + restarts/log error rate → <strong>Click 1</strong> (Exemplar → Tempo) → <strong>Click 2</strong> (Tempo → Loki <code>±5m</code> + <code>traceId</code>) → <strong>Click 3</strong> (Loki → Sentry → User).</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can audit and split a bloated dashboard into three audience-specific dashboards (<code>3am</code> / <code>investigate</code> / <code>planning</code>) with matching time ranges (<code>1h</code> / <code>6h</code> / <code>30d</code>), 4 diagnostic rows, deploy annotations, question-form titles, and concrete panel justifications.</li>
  <li>I can detect and fix all six lying charts on real data: truncated Y-axis (<code>yMin=0</code>), averaged quantiles on long ranges (<code>histogram_quantile</code> with <code>&#36;__rate_interval</code>), raw counters (<code>rate()</code> with reset handling), missing denominators, scrape-timeout gaps (<code>up</code>), hidden <code>Mean</code> legends (<code>Max</code>/<code>Last</code>), plus dual-axis spurious correlation.</li>
  <li>I can attach OpenMetrics histogram exemplars, configure Tempo <code>tracesToLogs</code> (<code>±5m</code> + <code>filterByTraceID: true</code>) and Loki <code>derivedFields</code> (32-hex <code>sentryEventId</code> + <code>traceId</code>), apply the 4-step wiring priority order, and run the monthly 2-minute drill to catch retention mismatches (24h traces vs 30d metrics).</li>
  <li>I can verify the entire 3-click flow live over HTTP across Mini-Prometheus, Mini-Tempo/Loki, and Mini-Sentry on <code>127.0.0.1:19534–19536</code>.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li>All six runner scripts (<code>01</code> through <code>05</code> plus <code>serve-three-clicks-demo.mjs</code>) exit with code <code>0</code> without modifying any runner script or any file under <code>data/</code>.</li>
    <li><code>01-audience-and-layout.mjs</code> prints <code>TASK 1 AUDIT : PASS</code> (3 audiences, <code>violations=0</code>, anti-hardcode guard catches <code>&gt;= 6</code> violations, and both <code>yMin=0</code> and <code>threshold-line</code> guards pass).</li>
    <li><code>02-lying-charts-part1.mjs</code> prints <code>TASK 2 AUDIT : PASS</code> (Y-axis <code>FLAT_NOISE</code>, 7d wrong <code>439.7ms</code> vs right pooled <code>2690.5ms</code>, counter <code>rate()</code> + reset at <code>10:25</code>, denominator <code>0.94%</code> vs <code>78.33%</code>).</li>
    <li><code>03-lying-charts-part2.mjs</code> prints <code>TASK 3 AUDIT : PASS</code> (all 3 gap cases diagnosed via <code>up</code>, hidden <code>Mean</code> flagged vs <code>['max','last']</code>, dual-axis <code>pearsonR=0.8774</code> rejected as non-causal).</li>
    <li><code>04-three-clicks-and-links.mjs</code> prints <code>TASK 4 AUDIT : PASS</code> (3 OpenMetrics exemplars emitted, Click 1 → <code>outbound.llm_gateway</code> <code>99.4%</code>, Click 2 → <code>matched=2 foreign=0 preSpanContext=true</code> vs <code>foreignLogs=2</code> when unguarded, Click 3 → <code>LABFLOW-418</code> &amp; <code>usr-cuong-se1801</code>, stale 30h exemplar flagged <code>RETENTION_MISMATCH_EMPTY_TRACE</code>).</li>
    <li><code>05-dashboard-sheet-audit.mjs</code> prints <code>DASHBOARD SHEET SCORE: 8/8</code> and <code>TASK 5 AUDIT : PASS</code>.</li>
    <li><code>serve-three-clicks-demo.mjs</code> prints <code>TASK 6 AUDIT : PASS</code> across all 4 live HTTP phases on <code>127.0.0.1:19534–19536</code>.</li>
  </ul>
</div>
<h4>Deliverables (Files you edit)</h4>
<ul>
  <li>Your five edited files inside <code>obs-lab-10/</code>: <code>configs/dashboards.labflow.json</code>, <code>configs/datasources.labflow.json</code>, <code>lib/dashboard-kit.mjs</code>, <code>lib/three-clicks-kit.mjs</code>, and <code>phieu-bang-theo-doi.md</code> (leave <code>data/*.json</code> and all six runner scripts untouched).</li>
  <li>Terminal outputs showing <code>TASK 1 AUDIT : PASS</code> through <code>TASK 6 AUDIT : PASS</code>.</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows (Git Bash / WSL). Zero <code>npm install</code> and zero Docker daemon are needed — every script runs on built-in Node.js modules (<code>node:fs</code>, <code>node:http</code>, <code>node:path</code>, <code>node:url</code>, global <code>fetch</code>, <code>AbortSignal.timeout</code>). Tasks 1–5 open zero sockets; Task 6 binds short-lived localhost servers on <code>127.0.0.1:19534–19536</code> and shuts down cleanly in under 1 second.</p>
<p class="note-ct"><strong>Measurement &amp; determinism note:</strong> every <code>.out</code> block below was captured verbatim on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>). Because all 6 tasks run on deterministic JSON datasets and local HTTP exchanges with no wall-clock races, your outputs will match line-for-line on macOS, Linux, and Windows. The PromQL and <code>prom-client</code> reference snippets in Tasks 2 and 4 are host/VPS deployment references (Prometheus/Grafana/Docker are not executed on the authoring machine, so no <code>.out</code> is attached to those snippets).</p>
<p>Check your Node.js version first:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Workspace layout inside <code>obs-lab-10/</code>:</p>
<pre><code class="language-text">obs-lab-10/
├── configs/
│   ├── dashboards.labflow.json        # BROKEN: bloated all-in-one 30d master dashboard
│   └── datasources.labflow.json       # BROKEN: filterByTraceID=false, 0m shift, 16-hex regex, wrong wiring order
├── data/
│   ├── lying-charts.json              # Datasets for Lies 1-4 (Y-axis, 168h buckets, counter reset, denominator)
│   ├── trust-and-legends.json         # Datasets for Lies 5-6 &amp; dual-axis RSS+latency trap
│   └── incident-pillars.json          # 4-pillar /api/v1/notes outage dataset (30,002 ms LLM gateway)
├── lib/
│   ├── dashboard-kit.mjs              # Starter library with intentional BUGs &amp; TODOs (Tasks 1-3)
│   └── three-clicks-kit.mjs           # Starter library with intentional BUGs &amp; TODOs (Tasks 4 &amp; 6)
├── phieu-bang-theo-doi.md             # 8-section Chapter 10 ops worksheet (Task 5)
├── 01-audience-and-layout.mjs         # Task 1 audit runner
├── 02-lying-charts-part1.mjs          # Task 2 audit runner (Lies 1-4)
├── 03-lying-charts-part2.mjs          # Task 3 audit runner (Lies 5-6 &amp; dual-axis)
├── 04-three-clicks-and-links.mjs      # Task 4 audit runner (3-click chain &amp; monthly drill)
├── 05-dashboard-sheet-audit.mjs       # Task 5 ops-sheet grader (8/8)
└── serve-three-clicks-demo.mjs        # Task 6 live HTTP drill (:19534-19536)</code></pre>
<p><strong>Create the complete starter workspace</strong> by copying and running this single command block in your terminal. Every starter config, dataset, buggy library, worksheet, and verifier script is included inline:</p>
<pre><code class="language-bash">mkdir -p obs-lab-10/configs obs-lab-10/data obs-lab-10/lib

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/configs/dashboards.labflow.json
{
  "service": "labflow",
  "dashboards": [
    {
      "id": "labflow-master-all-in-one",
      "title": "LabFlow Master Dashboard (Everything)",
      "audience": "everyone",
      "defaultTimeRange": "30d",
      "deployAnnotations": false,
      "panels": [
        { "id": "p01", "row": 1, "title": "http_requests_total", "type": "timeseries", "unit": "count", "query": "http_requests_total", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "copied from starter template" },
        { "id": "p02", "row": 1, "title": "http_errors_5xx_count", "type": "timeseries", "unit": "errors/min", "query": "increase(http_requests_total{code=~&#92;"5..&#92;"}[1m])", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "to see errors" },
        { "id": "p03", "row": 1, "title": "http_request_duration_seconds", "type": "timeseries", "unit": "ms", "query": "avg_over_time(http_p99_ms[5m])", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "latency chart" },
        { "id": "p04", "row": 1, "title": "rss_bytes_and_latency_dual", "type": "timeseries", "unit": "bytes+ms", "dualAxis": true, "query": "process_resident_memory_bytes ; http_p99_ms", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "put memory and latency together to spot leaks" },
        { "id": "p05", "row": 2, "title": "nodejs_heap_space_size_used_bytes", "type": "timeseries", "unit": "bytes", "query": "nodejs_heap_space_size_used_bytes", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "it was available in /metrics" },
        { "id": "p06", "row": 2, "title": "nodejs_heap_space_size_available_bytes", "type": "timeseries", "unit": "bytes", "query": "nodejs_heap_space_size_available_bytes", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "looks useful" },
        { "id": "p07", "row": 2, "title": "process_cpu_user_seconds_total", "type": "timeseries", "unit": "seconds", "query": "process_cpu_user_seconds_total", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "raw counter" },
        { "id": "p08", "row": 2, "title": "deploys_panel", "type": "timeseries", "unit": "count", "query": "changes(labflow_build_info[5m])", "yMin": 0, "legendCalcs": ["last"], "threshold": null, "justification": "separate panel for deploys" },
        { "id": "p09", "row": 3, "title": "redis_queue_depth_incident_aug_12", "type": "timeseries", "unit": "count", "query": "labflow_pdf_queue_depth", "yMin": 0, "legendCalcs": ["mean"], "threshold": null, "justification": "added after Aug 12 incident because we eventually found it there" },
        { "id": "p10", "row": 3, "title": "db_pool_connections", "type": "timeseries", "unit": "count", "query": "db_pool_connections", "yMin": 0, "legendCalcs": ["mean"], "threshold": null, "justification": "db pool" },
        { "id": "p11", "row": 3, "title": "node_disk_30d_growth", "type": "timeseries", "unit": "GB", "query": "node_filesystem_avail_bytes", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "30-day capacity planning" },
        { "id": "p12", "row": 3, "title": "slo_budget_30d_sparkline", "type": "timeseries", "unit": "min", "query": "labflow_slo_budget_remaining_minutes", "yMin": 0, "legendCalcs": ["mean"], "threshold": 0, "justification": "for 3am and monthly review" }
      ]
    }
  ]
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/configs/datasources.labflow.json
{
  "service": "labflow",
  "retention": {
    "metricsDays": 30,
    "tracesHours": 24,
    "logsDays": 14
  },
  "tempo": {
    "uid": "tempo",
    "tracesToLogs": {
      "datasourceUid": "loki",
      "tags": [],
      "spanStartTimeShift": "0m",
      "spanEndTimeShift": "0m",
      "filterByTraceID": false
    }
  },
  "loki": {
    "uid": "loki",
    "derivedFields": [
      {
        "name": "sentryEventId",
        "regex": "&#92;"sentryEventId&#92;":&#92;"([a-f0-9]{16})&#92;"",
        "url": "https://sentry.io/organizations/labflow/issues/?query=id:&#36;{__value.raw}"
      }
    ]
  },
  "wiringOrder": [
    "exemplars",
    "derived_fields",
    "alert_dashboard_link",
    "log_trace_and_request_id"
  ]
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/data/lying-charts.json
{
  "yAxisErrorSeries": {
    "metric": "error_rate_pct",
    "unit": "percent",
    "maxScale": 100,
    "points": [0.40, 0.41, 0.43, 0.42, 0.44, 0.41, 0.40]
  },
  "quantile7d": {
    "route": "/api/v1/notes",
    "sloMs": 1000,
    "bucketsLeSec": [0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 4.0, 10.0, "+Inf"],
    "hourlyGroups": [
      {
        "label": "normal-hours",
        "hours": 165,
        "cumulativeBucketsPerHour": [70, 88, 98, 100, 100, 100, 100, 100, 100]
      },
      {
        "label": "incident-peak-hours",
        "hours": 3,
        "cumulativeBucketsPerHour": [60, 90, 110, 120, 130, 135, 198, 200, 200]
      }
    ]
  },
  "rawCounterSamples": {
    "metric": "http_requests_total",
    "stepSec": 300,
    "samples": [
      { "t": "10:00", "value": 10000, "note": "baseline 10 req/s" },
      { "t": "10:05", "value": 13000, "note": "10 req/s (+3000 in 300s)" },
      { "t": "10:10", "value": 19000, "note": "traffic DOUBLED to 20 req/s (+6000)" },
      { "t": "10:15", "value": 22000, "note": "traffic HALVED back to 10 req/s (+3000)" },
      { "t": "10:20", "value": 23500, "note": "traffic dropped to 5 req/s (+1500)" },
      { "t": "10:25", "value": 2400,  "note": "container restarted mid-window -&gt; counter reset -&gt; 8 req/s" }
    ]
  },
  "denominatorScenarios": [
    {
      "name": "tuesday-peak",
      "errorsPerMin": 47,
      "requestsPerMin": 5000
    },
    {
      "name": "night-outage",
      "errorsPerMin": 47,
      "requestsPerMin": 60
    }
  ]
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/data/trust-and-legends.json
{
  "gapCases": [
    {
      "id": "gap-scrape-timeout",
      "window": "14:05-14:08",
      "requestRate": null,
      "up": 0,
      "scrapeTimedOut": true,
      "containerRestarted": false
    },
    {
      "id": "gap-container-restart",
      "window": "14:15-14:16",
      "requestRate": null,
      "up": 0,
      "scrapeTimedOut": false,
      "containerRestarted": true
    },
    {
      "id": "gap-real-zero-traffic",
      "window": "02:14-02:20",
      "requestRate": 0,
      "up": 1,
      "scrapeTimedOut": false,
      "containerRestarted": false
    }
  ],
  "lesson42Distribution": {
    "p50Ms": 15.2,
    "p95Ms": 21.7,
    "p99Ms": 989.4,
    "meanMs": 39.5
  },
  "p99TimeSeriesMs": [210, 210, 210, 210, 210, 210, 210, 210, 210, 210, 210, 4000],
  "dualAxisPanel": {
    "title": "rss_bytes_and_latency_dual",
    "leftMetric": "process_resident_memory_bytes",
    "leftUnit": "MB",
    "rightMetric": "http_request_duration_p99_ms",
    "rightUnit": "ms",
    "rssMb": [240, 252, 265, 278, 290, 305, 318, 330],
    "p99Ms": [190, 240, 310, 480, 720, 1250, 2400, 4000],
    "trueRootCause": "outbound LLM gateway slowed to 30002ms while concurrent requests buffered in flight"
  }
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/data/incident-pillars.json
{
  "incident": {
    "alertName": "ErrorBudgetBurningFast",
    "burnRate": 14.4,
    "route": "/api/v1/notes",
    "method": "POST",
    "timestampIso": "2026-09-14T14:07:32.000Z",
    "dashboard3am": {
      "isAlive": true,
      "externalRegionsPassing": 2,
      "errorRate5mPct": 3.0,
      "p99Latency5mMs": 4000,
      "budgetRemainingMin": 38,
      "budgetTotalMin": 43
    },
    "dashboardInvestigate": {
      "row1Symptoms": { "reqPerSec": 18.4, "errorRate5xxPct": 3.0, "p50Ms": 18, "p95Ms": 95, "p99Ms": 4000 },
      "row2Process": { "eventLoopLagP99Ms": 12, "rssMb": 284, "rssLimitMb": 512, "majorGcPerMin": 0.4 },
      "row3Dependencies": { "dbPoolActive": 3, "dbPoolIdle": 7, "dbPoolWaiting": 0, "dbQueryP99Ms": 14, "outboundGatewayP99Ms": 30002, "up": 1 },
      "row4Context": { "lastDeployRelease": "labflow@2026.09.14-a1b2", "restarts1h": 0, "logErrorPerMin": 33 }
    }
  },
  "observations": [
    { "method": "POST", "route": "/api/v1/notes", "durationSec": 0.042, "traceId": "11111111111111111111111111111111", "tsSec": 1789394810.1 },
    { "method": "POST", "route": "/api/v1/notes", "durationSec": 0.185, "traceId": "22222222222222222222222222222222", "tsSec": 1789394825.4 },
    { "method": "POST", "route": "/api/v1/notes", "durationSec": 30.184, "traceId": "4bf92f3577b34da6a3ce929d0e0e4736", "tsSec": 1789394852.0 }
  ],
  "traces": {
    "4bf92f3577b34da6a3ce929d0e0e4736": {
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
      "ageHours": 0.5,
      "service": "labflow-backend",
      "rootStartMs": 1789394821816,
      "rootEndMs": 1789394852000,
      "totalDurationMs": 30184,
      "spans": [
        { "spanId": "sp-root", "parentSpanId": null, "name": "POST /api/v1/notes", "kind": "SERVER", "startMs": 1789394821816, "durationMs": 30184 },
        { "spanId": "sp-auth", "parentSpanId": "sp-root", "name": "auth.verifyJwt", "kind": "INTERNAL", "startMs": 1789394821820, "durationMs": 6 },
        { "spanId": "sp-db",   "parentSpanId": "sp-root", "name": "prisma.note.findMany", "kind": "CLIENT", "startMs": 1789394821830, "durationMs": 14 },
        { "spanId": "sp-llm",  "parentSpanId": "sp-root", "name": "outbound.llm_gateway", "kind": "CLIENT", "startMs": 1789394821998, "durationMs": 30002 }
      ]
    },
    "deadbeef000000000000000000000030": {
      "traceId": "deadbeef000000000000000000000030",
      "ageHours": 30,
      "service": "labflow-backend",
      "rootStartMs": 1789286821816,
      "rootEndMs": 1789286823216,
      "totalDurationMs": 1400,
      "spans": [
        { "spanId": "sp-stale-root", "parentSpanId": null, "name": "POST /api/v1/notes", "kind": "SERVER", "startMs": 1789286821816, "durationMs": 1400 },
        { "spanId": "sp-stale-llm",  "parentSpanId": "sp-stale-root", "name": "outbound.llm_gateway", "kind": "CLIENT", "startMs": 1789286821860, "durationMs": 1310 }
      ]
    }
  },
  "logs": [
    {
      "tsMs": 1789394760000,
      "container": "labflow-backend",
      "level": "warn",
      "msg": "redis cache miss on /api/v1/rooms",
      "traceId": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "requestId": "req-other-991",
      "userId": "usr-other-09"
    },
    {
      "tsMs": 1789394820800,
      "container": "labflow-backend",
      "level": "info",
      "msg": "llm_request_prepared",
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
      "requestId": "req-lf-88412",
      "userId": "usr-cuong-se1801",
      "model": "gpt-reasoning-v2",
      "charCount": 48200
    },
    {
      "tsMs": 1789394840000,
      "container": "labflow-backend",
      "level": "error",
      "msg": "validation failed on booking date",
      "traceId": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "requestId": "req-other-992",
      "userId": "usr-other-14"
    },
    {
      "tsMs": 1789394852000,
      "container": "labflow-backend",
      "level": "error",
      "msg": "outbound.llm_gateway timeout",
      "host": "llm-gateway.internal",
      "durationMs": 30002,
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
      "requestId": "req-lf-88412",
      "userId": "usr-cuong-se1801",
      "sentryEventId": "9f86d081884c7d659a2feaa0c55ad015"
    }
  ],
  "sentryIssues": {
    "9f86d081884c7d659a2feaa0c55ad015": {
      "issueId": "LABFLOW-418",
      "sentryEventId": "9f86d081884c7d659a2feaa0c55ad015",
      "title": "UpstreamTimeoutError: llm-gateway.internal exceeded 30000ms",
      "release": "labflow@2026.09.14-a1b2",
      "firstSeen": "2026-09-14T14:02:11Z",
      "affectedUsers": 14,
      "requestId": "req-lf-88412",
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
      "userId": "usr-cuong-se1801",
      "topFrame": "src/services/notesAi.service.ts:84:15"
    }
  },
  "staleExemplarSample": {
    "traceId": "deadbeef000000000000000000000030",
    "ageHours": 30,
    "metric": "http_request_duration_seconds_bucket"
  }
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/lib/dashboard-kit.mjs
// Starter library for Tasks 1, 2, and 3 (contains intentional BUGs / TODOs)

// ─── TASK 1: Audience-first dashboard portfolio &amp; panel justification (Lesson 10.1) ───

export function expectedWindowForAudience(audience) {
  // TODO (Task 1): Map each audience to its strict time range:
  // '3am' -&gt; '1h', 'investigate' -&gt; '6h', 'planning' -&gt; '30d'
  return '30d'; // BUG: forces 30d everywhere
}

export function validatePanelJustification(justification) {
  // TODO (Task 1): A panel earns its place only if justification is a concrete
  // "I add &lt;X&gt; so when &lt;situation&gt;, I distinguish &lt;cause A&gt; from &lt;cause B&gt;"
  // (VI: "Tôi thêm ... để khi ..., tôi phân biệt ... với ..." OR EN: "distinguish ... from ...")
  // Reject vague/decorative reasons ("available", "looks useful", "hindsight", "copied").
  return { valid: true, reason: 'TODO' }; // BUG: accepts every panel
}

export function auditDashboardPortfolio(config) {
  // TODO (Task 1): Validate config.dashboards against Lesson 10.1 &amp; 10.2 layout rules:
  // 1. Must contain exactly 3 audiences: '3am', 'investigate', 'planning'.
  // 2. Audience time ranges must match expectedWindowForAudience().
  // 3. '3am': &lt;= 4 panels, all type === 'stat' (no timeseries/sparkline graphs).
  // 4. 'investigate': 12..15 panels, deployAnnotations === true (deploys NOT a separate panel),
  //    rows strictly ordered 1 (symptoms) -&gt; 2 (process) -&gt; 3 (dependencies) -&gt; 4 (context),
  //    must include an &#96;up&#96; scrape-health panel so gaps can be trusted.
  // 5. Across all panels (support both single &#96;query&#96; string and &#96;queries&#96; array):
  //    - No dualAxis / mixed-unit panels (unit must not contain '+')
  //    - No raw counters (query using *_total without rate( or increase()
  //    - No 'mean' in legendCalcs on latency/error panels
  //    - No decorative heap_space_size panels
  //    - Magnitude panels must pin yMin === 0 (Lesson 10.2, Lie 1) unless allowNonZeroYMin === true
  //    - Panels with an SLO/limit/health threshold (all '3am' panels, plus latency/error/lag/GC/
  //      RSS/pool/budget/disk/probe/up/uptime panels) must define a numeric &#96;threshold&#96; line (Layout Rule 2)
  //    - Every panel title states a question (ends with '?') rather than a raw metric name
  //    - Every panel passes validatePanelJustification()
  return {
    audiences: config.dashboards.map((d) =&gt; d.audience),
    violations: ['TODO: implement auditDashboardPortfolio()'],
  };
}

// ─── TASK 2: Lying charts — Lies 1, 2, 3, 4 (Lesson 10.2) ───

export function analyzeYAxisLie(series) {
  // TODO (Task 2 · Lie 1): Compare auto-scaled Y-axis (min=dataMin, max=dataMax)
  // vs explicit zero-based Y-axis (min=0, max=series.maxScale).
  // Compute dataMin, dataMax, delta, autoVisualSwingPct (= 100 when delta &gt; 0),
  // zeroBasedSwingPct (= (delta / series.maxScale) * 100),
  // and honestVerdict ('FLAT_NOISE' when zeroBasedSwingPct &lt; 1 else 'REAL_SPIKE').
  return {
    dataMin: 0,
    dataMax: 0,
    delta: 0,
    autoVisualSwingPct: 0,
    zeroBasedSwingPct: 0,
    honestVerdict: 'TODO',
  };
}

export function histogramQuantile(phi, bucketsLeSec, cumulativeCounts) {
  // TODO (Task 2 · Lie 2): Implement Prometheus-style linear interpolation
  // histogram_quantile(phi, buckets) from cumulative counts.
  // Return latency in milliseconds (rounded to 1 decimal or exact float).
  return 0; // BUG
}

export function compareQuantileAggregation(quantileData) {
  // TODO (Task 2 · Lie 2):
  // 1. Compute incident1hP99Ms from the incident-peak-hours bucket group.
  // 2. Compute normal1hP99Ms from the normal-hours bucket group.
  // 3. Compute wrongAveraged7dP99Ms = weighted mean of hourly p99s across all 168 hours.
  // 4. Compute rightPooled7dP99Ms = sum cumulative buckets across all 168 hours FIRST,
  //    then call histogramQuantile(0.99, ...) LAST (models "sum buckets first, quantile last"
  //    for a single 7-day window; on Grafana, $__rate_interval only widens each plotted
  //    point's rate() window to match plot step and scrape interval, not all 168 hours).
  // 5. Return both + shrinkRatio (incident1hP99Ms / wrongAveraged7dP99Ms)
  //    + breachesSloOnWrong (wrongAveraged7dP99Ms &gt; sloMs)
  //    + breachesSloOnRight (rightPooled7dP99Ms &gt; sloMs).
  return {
    normal1hP99Ms: 0,
    incident1hP99Ms: 0,
    wrongAveraged7dP99Ms: 0,
    rightPooled7dP99Ms: 0,
    shrinkRatio: 0,
    breachesSloOnWrong: false,
    breachesSloOnRight: false,
  };
}

export function computeCounterRate(counterData) {
  // TODO (Task 2 · Lie 3): Convert raw monotonic counter samples into per-second rate().
  // Handle counter reset (when curr.value &lt; prev.value, delta = curr.value, reset = true).
  // Return array of { t, rawValue, delta, ratePerSec, resetDetected }.
  return []; // BUG
}

export function evaluateDenominatorTrap(scenarios) {
  // TODO (Task 2 · Lie 4): For each scenario ({ name, errorsPerMin, requestsPerMin }),
  // compute errorRatePct = (errorsPerMin / requestsPerMin) * 100
  // and classify severity: &gt;= 5% -&gt; 'CRITICAL_OUTAGE', &gt;= 1% -&gt; 'WARNING', else 'NORMAL'.
  return scenarios.map((s) =&gt; ({
    ...s,
    errorRatePct: 0,
    severity: 'TODO',
  }));
}

// ─── TASK 3: Lying charts — Lies 5, 6 &amp; Dual-Axis Trap (Lesson 10.2) ───

export function diagnoseGapWithUp(gapCase) {
  // TODO (Task 3 · Lie 5): Use up{job="labflow-backend"} to distinguish:
  // - up === 0 &amp;&amp; scrapeTimedOut -&gt; 'SCRAPE_TIMEOUT_OUR_FAULT' (isTrafficZero: false)
  // - up === 0 &amp;&amp; containerRestarted -&gt; 'TARGET_RESTARTING_OUR_FAULT' (isTrafficZero: false)
  // - up === 1 &amp;&amp; requestRate === 0 -&gt; 'GENUINE_ZERO_TRAFFIC' (isTrafficZero: true)
  // - up === 1 &amp;&amp; requestRate &gt; 0 -&gt; 'HEALTHY_TRAFFIC' (isTrafficZero: false)
  return {
    id: gapCase.id,
    diagnosis: 'TODO',
    isTrafficZero: true, // BUG: naively assumes every gap means zero traffic
  };
}

export function auditLatencyLegend(p99SeriesMs, legendCalcs) {
  // TODO (Task 3 · Lie 6): Compute meanMs, maxMs, lastMs of p99SeriesMs.
  // Flag hasHiddenMean = legendCalcs.includes('mean') || !legendCalcs.includes('max') || !legendCalcs.includes('last').
  // Recommend ['max', 'last'].
  return {
    meanMs: 0,
    maxMs: 0,
    lastMs: 0,
    hasHiddenMean: false,
    recommendedLegendCalcs: ['mean'], // BUG
  };
}

export function detectSpuriousDualAxis(panel) {
  // TODO (Task 3 · Layout Rule 1 &amp; Trap): Compute Pearson correlation r between
  // panel.rssMb and panel.p99Ms, detect mixedUnits = panel.leftUnit !== panel.rightUnit,
  // and return { mixedUnits, pearsonR, correlationProvesCausation: false, recommendation }.
  return {
    mixedUnits: false,
    pearsonR: 0,
    correlationProvesCausation: true, // BUG: believes dual-axis correlation proves causation
    recommendation: 'TODO',
  };
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/lib/three-clicks-kit.mjs
// Starter library for Tasks 4 &amp; 6: 3-Click Correlation &amp; Link Health (Lesson 10.3)

export const HISTOGRAM_BUCKETS_SEC = [0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 35.0];

export function recordHistogramWithExemplars(observations, buckets = HISTOGRAM_BUCKETS_SEC) {
  // TODO (Task 4 · Click 1): Build cumulative histogram counts + sum + count
  // AND attach the latest exemplar { traceId, value, tsSec } to the FIRST matching bucket (dur &lt;= le)
  // so clicking a slow dot on the latency panel jumps straight to the slow trace.
  const bucketCounts = new Map(buckets.map((le) =&gt; [le, 0]));
  let infCount = 0;
  let sum = 0;
  for (const obs of observations) {
    sum += obs.durationSec;
    infCount++;
    for (const le of buckets) {
      if (obs.durationSec &lt;= le) bucketCounts.set(le, bucketCounts.get(le) + 1);
    }
  }
  return {
    bucketCounts,
    infCount,
    sum,
    exemplars: new Map(), // BUG: drops all exemplars!
  };
}

export function formatOpenMetricsWithExemplars(hist, labels = { method: 'POST', route: '/api/v1/notes' }) {
  // TODO (Task 4 · Click 1): Render OpenMetrics text lines including exemplar suffix:
  // http_request_duration_seconds_bucket{method="...",route="...",le="..."} &lt;count&gt; # {trace_id="&lt;id&gt;"} &lt;val&gt; &lt;ts&gt;
  const lines = [
    '# TYPE http_request_duration_seconds histogram',
    '# UNIT http_request_duration_seconds seconds',
  ];
  for (const [le, count] of hist.bucketCounts.entries()) {
    lines.push(&#96;http_request_duration_seconds_bucket{method="&#36;{labels.method}",route="&#36;{labels.route}",le="&#36;{le}"} &#36;{count}&#96;);
  }
  lines.push(&#96;http_request_duration_seconds_bucket{method="&#36;{labels.method}",route="&#36;{labels.route}",le="+Inf"} &#36;{hist.infCount}&#96;);
  lines.push(&#96;http_request_duration_seconds_sum{method="&#36;{labels.method}",route="&#36;{labels.route}"} &#36;{hist.sum.toFixed(3)}&#96;);
  lines.push(&#96;http_request_duration_seconds_count{method="&#36;{labels.method}",route="&#36;{labels.route}"} &#36;{hist.infCount}&#96;);
  lines.push('# EOF');
  return lines.join('&#92;n');
}

export function extractSlowestExemplarTraceId(openMetricsText) {
  // TODO (Task 4 · Click 1): Parse all &#96;# {trace_id="([a-f0-9]{32})"} &lt;val&gt; &lt;ts&gt;&#96; exemplar comments
  // and return the one with the largest observed &lt;val&gt; (the slow spike dot on the graph).
  return null; // BUG
}

export function parseDurationShiftMs(shiftStr) {
  // TODO (Task 4 · Click 2): Parse "-5m" -&gt; -300000, "5m" -&gt; 300000, "0m" -&gt; 0, "-30s" -&gt; -30000.
  return 0; // BUG
}

export function click2TraceToLogs(trace, allLogs, tracesToLogsConfig) {
  // TODO (Task 4 · Click 2): Query logs for &#96;trace&#96; using tracesToLogsConfig:
  // 1. Shift time window: [trace.rootStartMs + startShiftMs, trace.rootEndMs + endShiftMs].
  // 2. If tracesToLogsConfig.filterByTraceID is true, keep ONLY logs with log.traceId === trace.traceId.
  //    (If false, return all logs in the shifted window so callers can see the foreign-log pollution bug!)
  // 3. Sort ascending by tsMs and return { logs, foreignLogCount, hasPreSpanContext },
  //    where hasPreSpanContext is true if any matched log has
  //    log.traceId === trace.traceId &amp;&amp; log.tsMs &lt; trace.rootStartMs.
  return {
    logs: [],
    foreignLogCount: 0,
    hasPreSpanContext: false,
  };
}

export function click3LogToError(logLines, derivedFieldsConfig, sentryIssues) {
  // TODO (Task 4 · Click 3): Apply the &#96;sentryEventId&#96; derived field regex from derivedFieldsConfig
  // across &#96;logLines&#96; (serialized as JSON strings), extract the 32-hex sentryEventId,
  // resolve the grouped issue in &#96;sentryIssues&#96;, build &#96;linkUrl&#96; from the derived field's
  // &#96;url&#96; template by replacing &#96;&#36;{__value.raw}&#96; with &#96;sentryEventId&#96;,
  // and return { sentryEventId, issue, requestId, userId, linkUrl }.
  return {
    sentryEventId: null,
    issue: null,
    requestId: null,
    userId: null,
    linkUrl: null,
  };
}

export function auditDatasourcesAndLinkHealth(datasourcesConfig, exemplarSample) {
  // TODO (Task 4 · Wiring Priority + Monthly 2-Minute Silent-Breakage Drill):
  // Check:
  // 1. Tempo tracesToLogs: filterByTraceID === true, spanStartTimeShift === '-5m',
  //    spanEndTimeShift === '5m', tags includes service.name -&gt; container.
  // 2. Loki derivedFields: sentryEventId regex matches 32-hex chars, and traceId derived field exists.
  // 3. wiringOrder matches exact Lesson 10.3 priority:
  //    ['log_trace_and_request_id', 'alert_dashboard_link', 'derived_fields', 'exemplars'].
  // 4. Retention check on exemplarSample: if exemplarSample.ageHours &gt; retention.tracesHours (24h),
  //    classify exemplarStatus = 'RETENTION_MISMATCH_EMPTY_TRACE' (NOT 'NOT_SAMPLED'!), else 'OK'.
  return {
    configViolations: ['TODO: implement auditDatasourcesAndLinkHealth()'],
    wiringOrderOk: false,
    exemplarStatus: 'NOT_SAMPLED', // BUG: misdiagnoses retention expiry as not-sampled
  };
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/phieu-bang-theo-doi.md
# Phiếu thiết kế bảng theo dõi &amp; đường nối 3 cú bấm — LabFlow (Chương 10)

&gt; Hoàn thành đủ 8 mục bên dưới (Mục 1 đã điền mẫu). Chạy &#96;node 05-dashboard-sheet-audit.mjs&#96; để tự chấm (đạt khi &#96;8/8&#96;).

## 1. Khán giả &amp; khoảng thời gian (Bài 10.1 — mẫu đã điền sẵn)
- **3 bảng tách riêng theo khán giả và khoảng thời gian:**
  1. Bảng **3 giờ sáng** (&#96;1h&#96;): tối đa **4 ô** số to kèm ngưỡng màu, không vẽ sparkline, trả lời "có cần ra khỏi giường không?" (có sống không 2 vùng, tỉ lệ lỗi 5m, p99 5m, ngân sách SLO 30 ngày còn lại).
  2. Bảng **điều tra** (&#96;6h&#96;): **12–15 ô** vừa một màn hình không cuộn, trả lời "vấn đề nằm ở đâu?".
  3. Bảng **hoạch định** (&#96;30d&#96;): đọc hằng tháng bên tách cà phê, trả lời "cái gì đang đổi qua nhiều tuần?"; tuyệt đối không mở khi đang sự cố vì gai 4 giây bị nén còn 1 điểm ảnh.

## 2. Bố cục 4 hàng của bảng điều tra (Bài 10.1)
&lt;!-- TODO: Bốn hàng trên bảng điều tra xếp theo trình tự nào từ trên xuống, mỗi hàng thu hẹp loại nguyên nhân nào, và vì sao sự kiện deploy không nên nằm thành một ô rời bên dưới? --&gt;

## 3. Phép thử "mỗi ô kiếm chỗ đứng" &amp; bẫy ô hồi cố (Bài 10.1)
&lt;!-- TODO: Một ô cần trả lời câu hỏi chuẩn nào để xứng đáng có mặt trên bảng? Hãy lấy một ví dụ ô đạt chuẩn cho cơ sở dữ liệu LabFlow và một ví dụ ô dư thừa cần xoá từ Nhiệm vụ 1. --&gt;

## 4. Phá 4 lời nói dối đầu của đồ thị: trục y, phân vị 7 ngày, counter, mẫu số (Bài 10.2)
&lt;!-- TODO: Với 4 lời nói dối ở Nhiệm vụ 2, bạn chỉnh cấu hình trục tung và viết lại các truy vấn PromQL ra sao để đồ thị phản ánh đúng sự thật cho cả 4 trường hợp? --&gt;

## 5. Phá 2 lời nói dối sau &amp; bẫy tương quan hai trục (Bài 10.2)
&lt;!-- TODO: Khi thấy khoảng trống trên đồ thị, chỉ số nào giúp tách lỗi thu thập khỏi tình trạng không có người dùng? Bạn đổi phép tính nào trong bảng chú giải độ trễ, và vì sao không nên vẽ hai đại lượng khác đơn vị đè chung một khung hình? --&gt;

## 6. Con đường 3 cú bấm trong 60 giây trên sự cố /api/v1/notes (Bài 10.3)
&lt;!-- TODO: Trong sự cố /api/v1/notes ở Nhiệm vụ 4, hãy trình bày từng bước nhảy từ đồ thị chỉ số qua trace, xuống log (kèm cấu hình cửa sổ thời gian và bộ lọc bắt buộc) rồi tới sự cố Sentry và người dùng bị ảnh hưởng. --&gt;

## 7. Thứ tự ưu tiên nối dây 4 bước khi ít thời gian (Bài 10.3)
&lt;!-- TODO: Khi dự án ít thời gian, bốn hạng mục nối dây giữa các trụ cột nên triển khai theo thứ tự nào từ 1 đến 4, và hậu quả gì xảy ra nếu làm bước cuối trước bước đầu? --&gt;

## 8. Bài tập 2 phút hằng tháng phát hiện mối nối đứt trong im lặng (Bài 10.3)
&lt;!-- TODO: Kể tên hai kiểu hỏng ngầm phổ biến khiến đường nối gãy mà giao diện không báo lỗi (liên quan tới thời hạn lưu trữ và lọc log quanh span), cùng thói quen kiểm tra định kỳ để phát hiện sớm. --&gt;
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/01-audience-and-layout.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  expectedWindowForAudience,
  validatePanelJustification,
  auditDashboardPortfolio,
} from './lib/dashboard-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'configs/dashboards.labflow.json'), 'utf8'),
);

console.log('=== TASK 1: AUDIENCE-FIRST DASHBOARDS &amp; LAYOUT AUDIT (Lesson 10.1) ===');

const winChecks = [
  ['3am', '1h'],
  ['investigate', '6h'],
  ['planning', '30d'],
];
let winOk = true;
for (const [aud, want] of winChecks) {
  const got = expectedWindowForAudience(aud);
  const ok = got === want;
  if (!ok) winOk = false;
  console.log(&#96;window(&#36;{aud}) = &#36;{got} (expected &#36;{want}) -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;);
}

// Anti-hardcoding justification checks
const justTests = [
  {
    text: 'Tôi thêm db_pool_waiting để khi độ trễ cao, tôi phân biệt cạn bể kết nối với cơ sở dữ liệu chậm.',
    want: true,
  },
  {
    text: 'I add deploy annotations so when latency jumps, I distinguish a bad deploy from an external outage.',
    want: true,
  },
  {
    text: 'it was available in /metrics',
    want: false,
  },
  {
    text: 'added after Aug 12 incident because we eventually found it there',
    want: false,
  },
];
let justOk = true;
for (const t of justTests) {
  const res = validatePanelJustification(t.text);
  const ok = Boolean(res.valid) === t.want;
  if (!ok) justOk = false;
  console.log(&#96;justify("&#36;{t.text.slice(0, 46)}...") -&gt; valid=&#36;{res.valid} (expected &#36;{t.want}) -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;);
}

const report = auditDashboardPortfolio(config);
console.log(&#96;dashboards=&#36;{config.dashboards.length} audiences=[&#36;{report.audiences.join(', ')}]&#96;);
for (const d of config.dashboards) {
  console.log(
    &#96;  - &#36;{d.id}: audience=&#36;{d.audience} window=&#36;{d.defaultTimeRange} panels=&#36;{d.panels.length} deployAnnotations=&#36;{Boolean(d.deployAnnotations)}&#96;,
  );
}
console.log(&#96;portfolio violations=&#36;{report.violations.length}&#96;);
for (const v of report.violations.slice(0, 12)) {
  console.log(&#96;  ! &#36;{v}&#96;);
}

// Anti-hardcoding: auditDashboardPortfolio MUST catch a broken dummy config
const badDummy = {
  service: 'dummy',
  dashboards: [
    {
      id: 'bad-3am',
      title: 'Bad 3am',
      audience: '3am',
      defaultTimeRange: '30d',
      deployAnnotations: false,
      panels: [
        { id: 'x1', row: 1, title: 'http_requests_total', type: 'timeseries', unit: 'bytes+ms', dualAxis: true, query: 'http_requests_total', yMin: null, legendCalcs: ['mean'], threshold: null, justification: 'copied from template' },
      ],
    },
  ],
};
const dummyRes = auditDashboardPortfolio(badDummy);
const guardOk = dummyRes.violations.length &gt;= 6;
console.log(&#96;anti-hardcode guard (broken dummy caught &#36;{dummyRes.violations.length} violations) -&gt; &#36;{guardOk ? 'OK' : 'FAIL'}&#96;);

// Targeted anti-hardcoding guards for yMin=0 (Lie 1) and threshold line (Layout Rule 2)
let yMinGuardOk = false;
let thresholdGuardOk = false;
if (report.violations.length === 0) {
  const cloneYMin = structuredClone(config);
  cloneYMin.dashboards[0].panels[0].yMin = null;
  yMinGuardOk = auditDashboardPortfolio(cloneYMin).violations.length &gt;= 1;

  const cloneThreshold = structuredClone(config);
  const invDash = cloneThreshold.dashboards.find((d) =&gt; d.audience === 'investigate');
  const thresholdPanel = (invDash?.panels ?? []).find((p) =&gt; typeof p.threshold === 'number');
  if (thresholdPanel) {
    thresholdPanel.threshold = null;
    thresholdGuardOk = auditDashboardPortfolio(cloneThreshold).violations.length &gt;= 1;
  }
}
console.log(&#96;anti-hardcode yMin=0 guard -&gt; &#36;{yMinGuardOk ? 'OK' : 'FAIL'}&#96;);
console.log(&#96;anti-hardcode threshold-line guard -&gt; &#36;{thresholdGuardOk ? 'OK' : 'FAIL'}&#96;);

const pass = winOk &amp;&amp; justOk &amp;&amp; guardOk &amp;&amp; yMinGuardOk &amp;&amp; thresholdGuardOk &amp;&amp; report.violations.length === 0;
console.log(&#96;TASK 1 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/02-lying-charts-part1.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  analyzeYAxisLie,
  histogramQuantile,
  compareQuantileAggregation,
  computeCounterRate,
  evaluateDenominatorTrap,
} from './lib/dashboard-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/lying-charts.json'), 'utf8'),
);

console.log('=== TASK 2: LYING CHARTS PART 1 — LIES 1, 2, 3, 4 (Lesson 10.2) ===');

// Lie 1: Truncated Y-axis
const yRes = analyzeYAxisLie(data.yAxisErrorSeries);
console.log(
  &#96;[Lie 1 · Y-axis] range=&#36;{yRes.dataMin.toFixed(2)}%..&#36;{yRes.dataMax.toFixed(2)}% delta=&#36;{yRes.delta.toFixed(2)}pp | autoSwing=&#36;{yRes.autoVisualSwingPct.toFixed(1)}% vs zeroBasedSwing=&#36;{yRes.zeroBasedSwingPct.toFixed(2)}% -&gt; verdict=&#36;{yRes.honestVerdict}&#96;,
);
const lie1Ok =
  Math.abs(yRes.dataMin - 0.4) &lt; 0.001 &amp;&amp;
  Math.abs(yRes.dataMax - 0.44) &lt; 0.001 &amp;&amp;
  Math.abs(yRes.autoVisualSwingPct - 100) &lt; 0.1 &amp;&amp;
  Math.abs(yRes.zeroBasedSwingPct - 0.04) &lt; 0.001 &amp;&amp;
  yRes.honestVerdict === 'FLAT_NOISE';

// Lie 2: Time range averaging quantiles vs pooled histogram_quantile
const qRes = compareQuantileAggregation(data.quantile7d);
console.log(
  &#96;[Lie 2 · Quantile 7d] normal1h=&#36;{qRes.normal1hP99Ms.toFixed(1)}ms incident1h=&#36;{qRes.incident1hP99Ms.toFixed(1)}ms | WRONG mean(p99)=&#36;{qRes.wrongAveraged7dP99Ms.toFixed(1)}ms (shrink=&#36;{qRes.shrinkRatio.toFixed(1)}x, breach=&#36;{qRes.breachesSloOnWrong}) | RIGHT pooled histogram_quantile=&#36;{qRes.rightPooled7dP99Ms.toFixed(1)}ms (breach=&#36;{qRes.breachesSloOnRight})&#96;,
);
const directQ = histogramQuantile(0.5, [0.1, 0.5, 1.0, '+Inf'], [20, 80, 100, 100]);
const lie2Ok =
  Math.abs(qRes.normal1hP99Ms - 375.0) &lt; 0.5 &amp;&amp;
  Math.abs(qRes.incident1hP99Ms - 4000.0) &lt; 0.5 &amp;&amp;
  Math.abs(qRes.wrongAveraged7dP99Ms - 439.7) &lt; 0.5 &amp;&amp;
  Math.abs(qRes.rightPooled7dP99Ms - 2690.5) &lt; 0.5 &amp;&amp;
  qRes.breachesSloOnWrong === false &amp;&amp;
  qRes.breachesSloOnRight === true &amp;&amp;
  Math.abs(directQ - 300.0) &lt; 0.5;

// Lie 3: Raw counter vs rate() with reset handling
const rates = computeCounterRate(data.rawCounterSamples);
console.log('[Lie 3 · Counter rate()]');
for (const r of rates) {
  console.log(
    &#96;  &#36;{r.t} raw=&#36;{r.rawValue} delta=&#36;{r.delta} rate=&#36;{r.ratePerSec.toFixed(1)} req/s reset=&#36;{r.resetDetected}&#96;,
  );
}
const expectedRates = [10, 20, 10, 5, 8];
const lie3Ok =
  rates.length === 5 &amp;&amp;
  expectedRates.every((v, i) =&gt; Math.abs(rates[i].ratePerSec - v) &lt; 0.01) &amp;&amp;
  rates[4].resetDetected === true &amp;&amp;
  rates.slice(0, 4).every((r) =&gt; r.resetDetected === false);

// Lie 4: Missing denominator
const denom = evaluateDenominatorTrap(data.denominatorScenarios);
console.log('[Lie 4 · Missing denominator]');
for (const d of denom) {
  console.log(
    &#96;  &#36;{d.name}: &#36;{d.errorsPerMin} err/min on &#36;{d.requestsPerMin} req/min -&gt; &#36;{d.errorRatePct.toFixed(2)}% -&gt; &#36;{d.severity}&#96;,
  );
}
const lie4Ok =
  denom.length === 2 &amp;&amp;
  Math.abs(denom[0].errorRatePct - 0.94) &lt; 0.01 &amp;&amp;
  denom[0].severity === 'NORMAL' &amp;&amp;
  Math.abs(denom[1].errorRatePct - 78.33) &lt; 0.02 &amp;&amp;
  denom[1].severity === 'CRITICAL_OUTAGE';

console.log(&#96;checks: lie1=&#36;{lie1Ok} lie2=&#36;{lie2Ok} lie3=&#36;{lie3Ok} lie4=&#36;{lie4Ok}&#96;);
const pass = lie1Ok &amp;&amp; lie2Ok &amp;&amp; lie3Ok &amp;&amp; lie4Ok;
console.log(&#96;TASK 2 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/03-lying-charts-part2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  diagnoseGapWithUp,
  auditLatencyLegend,
  detectSpuriousDualAxis,
} from './lib/dashboard-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/trust-and-legends.json'), 'utf8'),
);

console.log('=== TASK 3: LYING CHARTS PART 2 — GAPS (up), HIDDEN MEAN &amp; DUAL-AXIS TRAP (Lesson 10.2) ===');

// Lie 5: Gap interpretation with up{job="labflow-backend"}
const gapResults = data.gapCases.map((c) =&gt; diagnoseGapWithUp(c));
for (const r of gapResults) {
  console.log(&#96;[Lie 5 · Gap] &#36;{r.id} -&gt; diagnosis=&#36;{r.diagnosis} isTrafficZero=&#36;{r.isTrafficZero}&#96;);
}
const lie5Ok =
  gapResults[0].diagnosis === 'SCRAPE_TIMEOUT_OUR_FAULT' &amp;&amp;
  gapResults[0].isTrafficZero === false &amp;&amp;
  gapResults[1].diagnosis === 'TARGET_RESTARTING_OUR_FAULT' &amp;&amp;
  gapResults[1].isTrafficZero === false &amp;&amp;
  gapResults[2].diagnosis === 'GENUINE_ZERO_TRAFFIC' &amp;&amp;
  gapResults[2].isTrafficZero === true;

// Lie 6: Hidden Mean in legend
const badLegend = auditLatencyLegend(data.p99TimeSeriesMs, ['mean']);
const goodLegend = auditLatencyLegend(data.p99TimeSeriesMs, ['max', 'last']);
console.log(
  &#96;[Lie 6 · Legend] Lesson 4.2 baseline: mean=&#36;{data.lesson42Distribution.meanMs}ms vs p50=&#36;{data.lesson42Distribution.p50Ms}ms / p99=&#36;{data.lesson42Distribution.p99Ms}ms&#96;,
);
console.log(
  &#96;[Lie 6 · Legend] 12-pt p99 series: mean=&#36;{badLegend.meanMs.toFixed(1)}ms max=&#36;{badLegend.maxMs.toFixed(1)}ms last=&#36;{badLegend.lastMs.toFixed(1)}ms | ['mean'] flagged=&#36;{badLegend.hasHiddenMean} | ['max','last'] flagged=&#36;{goodLegend.hasHiddenMean}&#96;,
);
const lie6Ok =
  Math.abs(badLegend.meanMs - 525.8) &lt; 0.2 &amp;&amp;
  Math.abs(badLegend.maxMs - 4000) &lt; 0.1 &amp;&amp;
  Math.abs(badLegend.lastMs - 4000) &lt; 0.1 &amp;&amp;
  badLegend.hasHiddenMean === true &amp;&amp;
  goodLegend.hasHiddenMean === false &amp;&amp;
  badLegend.recommendedLegendCalcs.includes('max') &amp;&amp;
  badLegend.recommendedLegendCalcs.includes('last') &amp;&amp;
  !badLegend.recommendedLegendCalcs.includes('mean');

// Dual-axis spurious correlation trap
const dualRes = detectSpuriousDualAxis(data.dualAxisPanel);
console.log(
  &#96;[Layout Rule 1 · Dual-Axis] mixedUnits=&#36;{dualRes.mixedUnits} pearsonR=&#36;{dualRes.pearsonR.toFixed(4)} correlationProvesCausation=&#36;{dualRes.correlationProvesCausation}&#96;,
);
console.log(&#96;  recommendation: &#36;{dualRes.recommendation}&#96;);
const dualOk =
  dualRes.mixedUnits === true &amp;&amp;
  dualRes.pearsonR &gt; 0.85 &amp;&amp;
  dualRes.correlationProvesCausation === false &amp;&amp;
  /stack|xếp chồng|trace|log/i.test(dualRes.recommendation);

console.log(&#96;checks: lie5=&#36;{lie5Ok} lie6=&#36;{lie6Ok} dualAxis=&#36;{dualOk}&#96;);
const pass = lie5Ok &amp;&amp; lie6Ok &amp;&amp; dualOk;
console.log(&#96;TASK 3 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/04-three-clicks-and-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  recordHistogramWithExemplars,
  formatOpenMetricsWithExemplars,
  extractSlowestExemplarTraceId,
  parseDurationShiftMs,
  click2TraceToLogs,
  click3LogToError,
  auditDatasourcesAndLinkHealth,
} from './lib/three-clicks-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dsConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'configs/datasources.labflow.json'), 'utf8'),
);
const pillars = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/incident-pillars.json'), 'utf8'),
);

console.log('=== TASK 4: THREE CLICKS TO ROOT CAUSE &amp; SILENT LINK BREAKAGE (Lesson 10.3) ===');

// Click 1: Metric -&gt; Trace via Exemplar
const hist = recordHistogramWithExemplars(pillars.observations);
const omText = formatOpenMetricsWithExemplars(hist, { method: 'POST', route: '/api/v1/notes' });
for (const line of omText.split('&#92;n').filter((l) =&gt; l.includes('# {trace_id='))) {
  console.log(&#96;  [OpenMetrics] &#36;{line}&#96;);
}
const slowestTraceId = extractSlowestExemplarTraceId(omText);
const trace = slowestTraceId ? pillars.traces[slowestTraceId] : null;
const llmSpan = trace?.spans.find((s) =&gt; s.name === 'outbound.llm_gateway');
const llmSharePct = trace &amp;&amp; llmSpan ? (llmSpan.durationMs / trace.totalDurationMs) * 100 : 0;
console.log(
  &#96;[Click 1 · Metric -&gt; Trace] exemplarCount=&#36;{hist.exemplars.size} slowestTraceId=&#36;{slowestTraceId} childSpan=&#36;{llmSpan?.name ?? 'none'} share=&#36;{llmSharePct.toFixed(1)}%&#96;,
);
const click1Ok =
  hist.exemplars.size &gt;= 3 &amp;&amp;
  slowestTraceId === '4bf92f3577b34da6a3ce929d0e0e4736' &amp;&amp;
  llmSpan?.durationMs === 30002 &amp;&amp;
  llmSharePct &gt; 99;

// Click 2: Trace -&gt; Logs (compare fixed config vs broken filterByTraceID=false)
const shiftStart = parseDurationShiftMs(dsConfig.tempo.tracesToLogs.spanStartTimeShift);
const shiftEnd = parseDurationShiftMs(dsConfig.tempo.tracesToLogs.spanEndTimeShift);
const c2Good = trace
  ? click2TraceToLogs(trace, pillars.logs, dsConfig.tempo.tracesToLogs)
  : { logs: [], foreignLogCount: -1, hasPreSpanContext: false };
const c2Leaky = trace
  ? click2TraceToLogs(trace, pillars.logs, { ...dsConfig.tempo.tracesToLogs, filterByTraceID: false })
  : { logs: [], foreignLogCount: 0, hasPreSpanContext: false };
console.log(
  &#96;[Click 2 · Trace -&gt; Log] shift=[&#36;{shiftStart}ms, +&#36;{shiftEnd}ms] filterByTraceID=&#36;{dsConfig.tempo.tracesToLogs.filterByTraceID} -&gt; matched=&#36;{c2Good.logs.length} foreign=&#36;{c2Good.foreignLogCount} preSpanContext=&#36;{c2Good.hasPreSpanContext}&#96;,
);
console.log(
  &#96;[Click 2 · Negative test] filterByTraceID=false leaks foreignLogs=&#36;{c2Leaky.foreignLogCount} (proves silent evidence pollution!)&#96;,
);
const click2Ok =
  shiftStart === -300000 &amp;&amp;
  shiftEnd === 300000 &amp;&amp;
  c2Good.logs.length === 2 &amp;&amp;
  c2Good.foreignLogCount === 0 &amp;&amp;
  c2Good.hasPreSpanContext === true &amp;&amp;
  c2Leaky.foreignLogCount === 2;

// Click 3: Log -&gt; Sentry -&gt; User
const c3 = click3LogToError(c2Good.logs, dsConfig.loki.derivedFields, pillars.sentryIssues);
console.log(
  &#96;[Click 3 · Log -&gt; Error -&gt; User] sentryEventId=&#36;{c3.sentryEventId} issue=&#36;{c3.issue?.issueId ?? 'none'} requestId=&#36;{c3.requestId} userId=&#36;{c3.userId}&#96;,
);
const click3Ok =
  c3.sentryEventId === '9f86d081884c7d659a2feaa0c55ad015' &amp;&amp;
  c3.issue?.issueId === 'LABFLOW-418' &amp;&amp;
  c3.requestId === 'req-lf-88412' &amp;&amp;
  c3.userId === 'usr-cuong-se1801' &amp;&amp;
  String(c3.linkUrl).includes('9f86d081884c7d659a2feaa0c55ad015');

// Datasource config audit + Wiring priority + Monthly 2-min drill (retention mismatch)
const linkAudit = auditDatasourcesAndLinkHealth(dsConfig, pillars.staleExemplarSample);
const freshAudit = auditDatasourcesAndLinkHealth(dsConfig, {
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
  ageHours: 0.5,
});
console.log(
  &#96;[Wiring &amp; Monthly Drill] violations=&#36;{linkAudit.configViolations.length} wiringOrderOk=&#36;{linkAudit.wiringOrderOk} stale30h=&#36;{linkAudit.exemplarStatus} fresh0.5h=&#36;{freshAudit.exemplarStatus}&#96;,
);
for (const v of linkAudit.configViolations) {
  console.log(&#96;  ! &#36;{v}&#96;);
}
const drillOk =
  linkAudit.configViolations.length === 0 &amp;&amp;
  linkAudit.wiringOrderOk === true &amp;&amp;
  linkAudit.exemplarStatus === 'RETENTION_MISMATCH_EMPTY_TRACE' &amp;&amp;
  freshAudit.exemplarStatus === 'OK';

console.log(&#96;checks: click1=&#36;{click1Ok} click2=&#36;{click2Ok} click3=&#36;{click3Ok} drill=&#36;{drillOk}&#96;);
const pass = click1Ok &amp;&amp; click2Ok &amp;&amp; click3Ok &amp;&amp; drillOk;
console.log(&#96;TASK 4 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/05-dashboard-sheet-audit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const text = fs.readFileSync(path.join(__dirname, 'phieu-bang-theo-doi.md'), 'utf8');

const sections = {};
const matches = [...text.matchAll(/^##&#92;s+(&#92;d+)&#92;.&#92;s+(.+)$/gm)];
for (let i = 0; i &lt; matches.length; i++) {
  const num = Number(matches[i][1]);
  const start = matches[i].index + matches[i][0].length;
  const end = i + 1 &lt; matches.length ? matches[i + 1].index : text.length;
  sections[num] = text.slice(start, end).replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, '').trim();
}

const checks = [
  {
    num: 1,
    name: '3 audiences &amp; time windows (1h / 6h / 30d)',
    test: (s) =&gt; /1h/.test(s) &amp;&amp; /6h/.test(s) &amp;&amp; /30d/.test(s) &amp;&amp; /(4 ô|4 panel|max 4)/i.test(s),
  },
  {
    num: 2,
    name: '4 diagnostic rows &amp; deploy annotations',
    test: (s) =&gt;
      /(triệu chứng|symptom)/i.test(s) &amp;&amp;
      /(tiến trình|process|event.?loop|vòng lặp)/i.test(s) &amp;&amp;
      /(phụ thuộc|dependenc|pool|bể)/i.test(s) &amp;&amp;
      /(ngữ cảnh|context)/i.test(s) &amp;&amp;
      /(chú thích|annotation)/i.test(s),
  },
  {
    num: 3,
    name: 'Panel justification test &amp; hindsight decoration trap',
    test: (s) =&gt;
      /(phân biệt|distinguish)/i.test(s) &amp;&amp;
      /db_pool_waiting|db_pool_connections[&#92;s&#92;S]*waiting/i.test(s) &amp;&amp;
      /(heap_space_size|trang trí|decoration|hồi cố|hindsight)/i.test(s),
  },
  {
    num: 4,
    name: 'Fix Lies 1-4 (yMin=0, $__rate_interval, rate(), denominator)',
    test: (s) =&gt;
      /(y?min&#92;s*[=:]&#92;s*0|từ 0|from 0)/i.test(s) &amp;&amp;
      /histogram_quantile/.test(s) &amp;&amp;
      /&#92;$__rate_interval/.test(s) &amp;&amp;
      /rate&#92;(/.test(s) &amp;&amp;
      /(mẫu số|denominator|tỉ lệ|ratio)/i.test(s),
  },
  {
    num: 5,
    name: 'Fix Lies 5-6 (up, Max/Last legend) &amp; dual-axis trap',
    test: (s) =&gt;
      /&#92;bup&#92;b/.test(s) &amp;&amp;
      /max/i.test(s) &amp;&amp;
      /last/i.test(s) &amp;&amp;
      /mean/i.test(s) &amp;&amp;
      /(hai trục|dual.?axis|xếp chồng|stack)/i.test(s),
  },
  {
    num: 6,
    name: '3-click path on /api/v1/notes (exemplar, ±5m + filterByTraceID, derivedFields)',
    test: (s) =&gt;
      /exemplar/i.test(s) &amp;&amp;
      /(5m|±5)/i.test(s) &amp;&amp;
      /filterByTraceID/i.test(s) &amp;&amp;
      /sentryEventId/i.test(s) &amp;&amp;
      /requestId/i.test(s),
  },
  {
    num: 7,
    name: '4-step wiring priority order (log traceId first, exemplar last)',
    test: (s) =&gt; {
      const iLog = s.search(/traceId/i);
      const iAlert = s.search(/(annotation|cảnh báo|alert)/i);
      const iDerived = s.search(/(derived|dẫn xuất)/i);
      const iEx = s.search(/exemplar/i);
      return iLog &gt;= 0 &amp;&amp; iAlert &gt; iLog &amp;&amp; iDerived &gt; iAlert &amp;&amp; iEx &gt; iDerived;
    },
  },
  {
    num: 8,
    name: 'Monthly 2-minute drill (24h trace vs 30d metric retention &amp; filterByTraceID)',
    test: (s) =&gt;
      /24&#92;s*(h|giờ|hours)/i.test(s) &amp;&amp;
      /30&#92;s*(d|ngày|days)/i.test(s) &amp;&amp;
      /filterByTraceID/i.test(s) &amp;&amp;
      /(tháng|monthly|2 phút|2-minute)/i.test(s),
  },
];

console.log('=== TASK 5: CHAPTER 10 DASHBOARD &amp; 3-CLICK OPS SHEET AUDIT ===');
let score = 0;
for (const c of checks) {
  const body = sections[c.num] ?? '';
  const ok = body.length &gt;= 40 &amp;&amp; c.test(body);
  if (ok) score++;
  console.log(&#96;Section &#36;{c.num} (&#36;{c.name}): &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
}
console.log(&#96;DASHBOARD SHEET SCORE: &#36;{score}/&#36;{checks.length}&#96;);
const pass = score === checks.length;
console.log(&#96;TASK 5 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/serve-three-clicks-demo.mjs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  recordHistogramWithExemplars,
  formatOpenMetricsWithExemplars,
  extractSlowestExemplarTraceId,
  click2TraceToLogs,
  click3LogToError,
  auditDatasourcesAndLinkHealth,
} from './lib/three-clicks-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dsConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'configs/datasources.labflow.json'), 'utf8'),
);
const dashConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'configs/dashboards.labflow.json'), 'utf8'),
);
const pillars = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/incident-pillars.json'), 'utf8'),
);

const PORT_PROM = 19534;
const PORT_TEMPO_LOKI = 19535;
const PORT_SENTRY = 19536;

// Hard safety timeout so script can never hang
const killTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: shutting down live demo');
  process.exit(2);
}, 15000);
killTimer.unref();

const hist = recordHistogramWithExemplars(pillars.observations);
const openMetricsBody =
  formatOpenMetricsWithExemplars(hist, { method: 'POST', route: '/api/v1/notes' }).replace(
    '# EOF',
    'up{job="labflow-backend"} 1&#92;n# EOF',
  );

// Server 1 (:19534) — Mini-Prometheus + Dashboard Summary API
const promServer = http.createServer((req, res) =&gt; {
  if (req.url === '/metrics') {
    res.writeHead(200, { 'content-type': 'application/openmetrics-text; version=1.0.0; charset=utf-8' });
    return res.end(openMetricsBody);
  }
  if (req.url === '/api/dashboard/3am') {
    const d3 = dashConfig.dashboards.find((d) =&gt; d.audience === '3am');
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      panelCount: d3 ? d3.panels.length : -1,
      timeRange: d3 ? d3.defaultTimeRange : 'missing',
      metrics: pillars.incident.dashboard3am,
    }));
  }
  if (req.url === '/api/dashboard/investigate') {
    const dInv = dashConfig.dashboards.find((d) =&gt; d.audience === 'investigate');
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      panelCount: dInv ? dInv.panels.length : -1,
      timeRange: dInv ? dInv.defaultTimeRange : 'missing',
      deployAnnotations: Boolean(dInv?.deployAnnotations),
      rows: pillars.incident.dashboardInvestigate,
    }));
  }
  res.writeHead(404);
  res.end('not found');
});

// Server 2 (:19535) — Mini-Tempo (Traces) + Mini-Loki (Logs)
const tempoLokiServer = http.createServer((req, res) =&gt; {
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}&#96;);
  if (u.pathname.startsWith('/tempo/api/traces/')) {
    const traceId = u.pathname.split('/').pop();
    const tr = pillars.traces[traceId];
    if (!tr) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'trace not found', traceId }));
    }
    if (tr.ageHours &gt; dsConfig.retention.tracesHours) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'trace expired past retention', traceId, ageHours: tr.ageHours, retentionHours: dsConfig.retention.tracesHours }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(tr));
  }
  if (u.pathname === '/loki/api/v1/query_range') {
    const traceId = u.searchParams.get('traceId');
    const startShift = u.searchParams.get('startShift') ?? '0m';
    const endShift = u.searchParams.get('endShift') ?? '0m';
    const filterByTraceID = u.searchParams.get('filterByTraceID') === 'true';
    const tr = pillars.traces[traceId];
    if (!tr) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'unknown trace' }));
    }
    const result = click2TraceToLogs(tr, pillars.logs, {
      spanStartTimeShift: startShift,
      spanEndTimeShift: endShift,
      filterByTraceID,
    });
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(result));
  }
  res.writeHead(404);
  res.end('not found');
});

// Server 3 (:19536) — Mini-Sentry (Grouped Error Issues)
const sentryServer = http.createServer((req, res) =&gt; {
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_SENTRY}&#96;);
  if (u.pathname === '/api/issues') {
    const q = u.searchParams.get('query') ?? '';
    const m = q.match(/^id:([a-f0-9]{32})$/);
    const issue = m ? pillars.sentryIssues[m[1]] : null;
    if (!issue) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'issue not found' }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(issue));
  }
  res.writeHead(404);
  res.end('not found');
});

const listen = (srv, port) =&gt; new Promise((resolve) =&gt; srv.listen(port, '127.0.0.1', resolve));
const close = (srv) =&gt; new Promise((resolve) =&gt; srv.close(() =&gt; resolve()));

async function run() {
  await Promise.all([
    listen(promServer, PORT_PROM),
    listen(tempoLokiServer, PORT_TEMPO_LOKI),
    listen(sentryServer, PORT_SENTRY),
  ]);
  console.log('=== TASK 6: LIVE 3-CLICK HTTP DRILL (127.0.0.1:19534-19536) ===');

  try {
    // Phase 1: 0s-10s Alert link -&gt; 3 AM &amp; Investigation Dashboards
    const r3am = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROM}/api/dashboard/3am&#96;, { signal: AbortSignal.timeout(3000) }).then((r) =&gt; r.json());
    const rInv = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROM}/api/dashboard/investigate&#96;, { signal: AbortSignal.timeout(3000) }).then((r) =&gt; r.json());
    console.log(
      &#96;[Phase 1 · 0s-10s Dashboards] 3am(panels=&#36;{r3am.panelCount}, window=&#36;{r3am.timeRange}, p99=&#36;{r3am.metrics.p99Latency5mMs}ms, err=&#36;{r3am.metrics.errorRate5mPct}%) | investigate(panels=&#36;{rInv.panelCount}, window=&#36;{rInv.timeRange}, deployAnn=&#36;{rInv.deployAnnotations}, loopLag=&#36;{rInv.rows.row2Process.eventLoopLagP99Ms}ms, dbWait=&#36;{rInv.rows.row3Dependencies.dbPoolWaiting}, up=&#36;{rInv.rows.row3Dependencies.up})&#96;,
    );
    const p1Ok =
      r3am.panelCount === 4 &amp;&amp;
      r3am.timeRange === '1h' &amp;&amp;
      rInv.panelCount &gt;= 12 &amp;&amp;
      rInv.panelCount &lt;= 15 &amp;&amp;
      rInv.timeRange === '6h' &amp;&amp;
      rInv.deployAnnotations === true;

    // Phase 2: 25s Click 1 (OpenMetrics exemplar -&gt; Tempo waterfall)
    const metricsRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROM}/metrics&#96;, {
      headers: { Accept: 'application/openmetrics-text; version=1.0.0' },
      signal: AbortSignal.timeout(3000),
    });
    const metricsText = await metricsRes.text();
    const traceId = extractSlowestExemplarTraceId(metricsText);
    const traceRes = traceId
      ? await fetch(&#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}/tempo/api/traces/&#36;{traceId}&#96;, { signal: AbortSignal.timeout(3000) })
      : null;
    const traceJson = traceRes &amp;&amp; traceRes.ok ? await traceRes.json() : null;
    const dominantSpan = traceJson?.spans.find((s) =&gt; s.name === 'outbound.llm_gateway');
    const sharePct = traceJson &amp;&amp; dominantSpan ? (dominantSpan.durationMs / traceJson.totalDurationMs) * 100 : 0;
    console.log(
      &#96;[Phase 2 · 25s Click 1] /metrics status=&#36;{metricsRes.status} exemplarTraceId=&#36;{traceId} -&gt; Tempo &#36;{traceRes?.status ?? 'SKIP'} dominantSpan=&#36;{dominantSpan?.name ?? 'none'} (&#36;{dominantSpan?.durationMs ?? 0}ms, &#36;{sharePct.toFixed(1)}%)&#96;,
    );
    const p2Ok =
      metricsRes.status === 200 &amp;&amp;
      metricsText.includes('up{job="labflow-backend"} 1') &amp;&amp;
      traceId === '4bf92f3577b34da6a3ce929d0e0e4736' &amp;&amp;
      traceRes?.status === 200 &amp;&amp;
      dominantSpan?.durationMs === 30002;

    // Phase 3: 40s-60s Click 2 (Tempo -&gt; Loki) &amp; Click 3 (Loki -&gt; Sentry -&gt; User)
    const t2l = dsConfig.tempo.tracesToLogs;
    const lokiUrl = &#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}/loki/api/v1/query_range?traceId=&#36;{traceId}&amp;startShift=&#36;{encodeURIComponent(t2l.spanStartTimeShift)}&amp;endShift=&#36;{encodeURIComponent(t2l.spanEndTimeShift)}&amp;filterByTraceID=&#36;{t2l.filterByTraceID}&#96;;
    const lokiJson = traceId
      ? await fetch(lokiUrl, { signal: AbortSignal.timeout(3000) }).then((r) =&gt; r.json())
      : { logs: [], foreignLogCount: -1, hasPreSpanContext: false };
    const click3Local = click3LogToError(lokiJson.logs ?? [], dsConfig.loki.derivedFields, pillars.sentryIssues);
    const sentryRes = click3Local.sentryEventId
      ? await fetch(&#96;http://127.0.0.1:&#36;{PORT_SENTRY}/api/issues?query=id:&#36;{click3Local.sentryEventId}&#96;, { signal: AbortSignal.timeout(3000) })
      : null;
    const sentryJson = sentryRes &amp;&amp; sentryRes.ok ? await sentryRes.json() : null;
    console.log(
      &#96;[Phase 3 · 40s-60s Click 2 &amp; 3] Loki logs=&#36;{lokiJson.logs?.length ?? 0} foreign=&#36;{lokiJson.foreignLogCount} preSpan=&#36;{lokiJson.hasPreSpanContext} -&gt; Sentry &#36;{sentryRes?.status ?? 'SKIP'} issue=&#36;{sentryJson?.issueId ?? 'none'} user=&#36;{sentryJson?.userId ?? 'none'} req=&#36;{sentryJson?.requestId ?? 'none'}&#96;,
    );
    const p3Ok =
      lokiJson.logs?.length === 2 &amp;&amp;
      lokiJson.foreignLogCount === 0 &amp;&amp;
      lokiJson.hasPreSpanContext === true &amp;&amp;
      sentryRes?.status === 200 &amp;&amp;
      sentryJson?.issueId === 'LABFLOW-418' &amp;&amp;
      sentryJson?.userId === 'usr-cuong-se1801';

    // Phase 4: Monthly 2-minute silent-breakage drill (stale &gt;24h exemplar + filterByTraceID=false)
    const staleRes = await fetch(
      &#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}/tempo/api/traces/&#36;{pillars.staleExemplarSample.traceId}&#96;,
      { signal: AbortSignal.timeout(3000) },
    );
    const staleBody = await staleRes.json();
    const leakyLoki = traceId
      ? await fetch(
          &#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}/loki/api/v1/query_range?traceId=&#36;{traceId}&amp;startShift=-5m&amp;endShift=5m&amp;filterByTraceID=false&#96;,
          { signal: AbortSignal.timeout(3000) },
        ).then((r) =&gt; r.json())
      : { foreignLogCount: 0 };
    const audit = auditDatasourcesAndLinkHealth(dsConfig, pillars.staleExemplarSample);
    console.log(
      &#96;[Phase 4 · Monthly Drill] stale30hHttp=&#36;{staleRes.status} (&#36;{staleBody.error}) auditStatus=&#36;{audit.exemplarStatus} | leakyFilterForeignLogs=&#36;{leakyLoki.foreignLogCount}&#96;,
    );
    const p4Ok =
      staleRes.status === 404 &amp;&amp;
      staleBody.error === 'trace expired past retention' &amp;&amp;
      audit.exemplarStatus === 'RETENTION_MISMATCH_EMPTY_TRACE' &amp;&amp;
      leakyLoki.foreignLogCount === 2;

    console.log(&#96;phases: p1=&#36;{p1Ok} p2=&#36;{p2Ok} p3=&#36;{p3Ok} p4=&#36;{p4Ok}&#96;);
    const pass = p1Ok &amp;&amp; p2Ok &amp;&amp; p3Ok &amp;&amp; p4Ok;
    console.log(&#96;TASK 6 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    process.exitCode = pass ? 0 : 1;
  } finally {
    await Promise.all([close(promServer), close(tempoLokiServer), close(sentryServer)]);
  }
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
LAB10_EOF</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Fix the bloated Master Dashboard &amp; enforce audience-first rules (Bug-fix · Lesson 10.1)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Lesson 10.1</a> explains why almost every team dashboard dies by month 9: nobody ever deletes a panel. A dashboard only stays readable when it serves <strong>one audience</strong>, <strong>one question</strong>, and <strong>one time range</strong> (<code>3am → 1h</code>, <code>investigate → 6h</code>, <code>planning → 30d</code>), and every single panel earns its seat with a concrete distinction sentence.</p>
<p>First, run the starter audit to see the current failure:</p>
<pre><code class="language-bash">cd obs-lab-10
node 01-audience-and-layout.mjs</code></pre>
<div class="out">=== TASK 1: AUDIENCE-FIRST DASHBOARDS &amp; LAYOUT AUDIT (Lesson 10.1) ===
window(3am) = 30d (expected 1h) -&gt; FAIL
window(investigate) = 30d (expected 6h) -&gt; FAIL
window(planning) = 30d (expected 30d) -&gt; OK
justify("Tôi thêm db_pool_waiting để khi độ trễ cao, tô...") -&gt; valid=true (expected true) -&gt; OK
justify("I add deploy annotations so when latency jumps...") -&gt; valid=true (expected true) -&gt; OK
justify("it was available in /metrics...") -&gt; valid=true (expected false) -&gt; FAIL
justify("added after Aug 12 incident because we eventua...") -&gt; valid=true (expected false) -&gt; FAIL
dashboards=1 audiences=[everyone]
  - labflow-master-all-in-one: audience=everyone window=30d panels=12 deployAnnotations=false
portfolio violations=1
  ! TODO: implement auditDashboardPortfolio()
anti-hardcode guard (broken dummy caught 1 violations) -&gt; FAIL
anti-hardcode yMin=0 guard -&gt; FAIL
anti-hardcode threshold-line guard -&gt; FAIL
TASK 1 AUDIT : FAIL</div>
<p><strong>What you must do (split into 1a and 1b so you verify logic before editing 20 panels):</strong></p>
<p><strong>Step 1a — Implement the 3 audit functions in <code>lib/dashboard-kit.mjs</code>:</strong></p>
<ol>
  <li><code>expectedWindowForAudience(audience)</code>: map <code>'3am' → '1h'</code>, <code>'investigate' → '6h'</code>, <code>'planning' → '30d'</code>.</li>
  <li><code>validatePanelJustification(justification)</code>: accept concrete distinction sentences (<code>"I add X so when &lt;situation&gt;, I distinguish &lt;A&gt; from &lt;B&gt;"</code> or VI <code>"Tôi thêm … để khi …, tôi phân biệt … với …"</code>) and reject decorative or hindsight excuses.</li>
  <li><code>auditDashboardPortfolio(config)</code>: support both a single <code>query</code> string and a <code>queries</code> array on each panel (e.g., <code>[p50, p95, p99]</code>), and strictly check:
    <ul>
      <li>All 3 audiences exist (<code>3am</code>, <code>investigate</code>, <code>planning</code>) with exact time windows (<code>1h</code>, <code>6h</code>, <code>30d</code>).</li>
      <li><code>3am</code> has <code>1..4</code> panels, all <code>type: "stat"</code> (no sparklines).</li>
      <li><code>investigate</code> has <code>12..15</code> panels ordered strictly across Rows 1–4 with <code>deployAnnotations: true</code> (no separate deploy panel) and an <code>up{job="..."}</code> panel.</li>
      <li>Across every panel: no dual-axis/mixed units (<code>unit</code> must not contain <code>+</code>), no <code>heap_space_size_*</code> decoration, no raw <code>_total</code> counters without <code>rate()/increase()</code>, no <code>"mean"</code> in <code>legendCalcs</code> on latency/error panels, <strong>every magnitude panel pins <code>yMin: 0</code></strong> (Lesson 10.2, Lie 1 — unless <code>allowNonZeroYMin: true</code>), <strong>every panel with an SLO, capacity limit, or health threshold defines a numeric <code>threshold</code> line</strong> (Layout Rule 2 — all <code>3am</code> panels plus latency/error/lag/GC/RSS/pool/budget/disk/probe/<code>up</code>/uptime panels; only pure request-volume panels like <code>req/s</code> may leave <code>threshold: null</code>), every title is a question ending with <code>?</code>, and every justification passes <code>validatePanelJustification()</code>.</li>
    </ul>
  </li>
</ol>
<p><strong>Step 1b — Refactor <code>configs/dashboards.labflow.json</code> one dashboard at a time:</strong></p>
<p>Use the catalog of available LabFlow metrics below — do not invent metric names from scratch:</p>
<table>
  <thead>
    <tr><th>Metric / LogQL source</th><th>Type &amp; unit</th><th>Where it belongs</th></tr>
  </thead>
  <tbody>
    <tr><td><code>probe_success{service="labflow"}</code></td><td>Gauge 0/1 (<code>bool</code>)</td><td><code>3am</code> (external reachability, <code>threshold: 1</code>)</td></tr>
    <tr><td><code>http_requests_total{code=...}</code></td><td>Counter (<code>req/s</code> or <code>percent</code> via <code>rate()</code>)</td><td><code>3am</code> 5xx ratio (<code>[5m]</code>), <code>investigate</code> Row 1 req/s &amp; 4xx/5xx ratio, <code>planning</code> weekly volume</td></tr>
    <tr><td><code>http_request_duration_seconds_bucket</code></td><td>Histogram (<code>ms</code> = <code>1000 * histogram_quantile(...)</code>)</td><td><code>3am</code> 5m p99 (<code>[5m]</code>), <code>investigate</code> Row 1 p50/p95/p99 (<code>queries</code> array), <code>planning</code> 30d p99</td></tr>
    <tr><td><code>labflow_slo_budget_remaining_minutes</code></td><td>Gauge (<code>min</code>)</td><td><code>3am</code> remaining 30d SLO budget (<code>threshold: 10</code>)</td></tr>
    <tr><td><code>labflow_slo_budget_consumed_pct</code></td><td>Gauge (<code>percent</code>)</td><td><code>planning</code> 30d SLO budget burn (<code>threshold: 100</code>)</td></tr>
    <tr><td><code>nodejs_eventloop_lag_p99_seconds</code></td><td>Gauge (<code>ms</code>, ×<code>1000</code>)</td><td><code>investigate</code> Row 2 event-loop lag (<code>threshold: 100</code>)</td></tr>
    <tr><td><code>process_resident_memory_bytes</code></td><td>Gauge (<code>MB</code>, ÷<code>1048576</code>)</td><td><code>investigate</code> Row 2 RSS vs 512 MB limit (<code>threshold: 512</code>)</td></tr>
    <tr><td><code>nodejs_gc_duration_seconds_count{kind="major"}</code></td><td>Counter (<code>ops/s</code> via <code>rate()</code>)</td><td><code>investigate</code> Row 2 major GC pauses (<code>threshold: 1.0</code>)</td></tr>
    <tr><td><code>db_pool_connections{state=~"active|idle|waiting"}</code></td><td>Gauge (<code>connections</code>)</td><td><code>investigate</code> Row 3 DB pool queue (<code>threshold: 1</code>)</td></tr>
    <tr><td><code>db_query_duration_seconds_bucket</code></td><td>Histogram (<code>ms</code>)</td><td><code>investigate</code> Row 3 PostgreSQL p99 (<code>threshold: 200</code>)</td></tr>
    <tr><td><code>outbound_http_duration_seconds_bucket</code></td><td>Histogram by <code>host</code> (<code>ms</code>)</td><td><code>investigate</code> Row 3 outbound host p99 (<code>threshold: 2000</code>)</td></tr>
    <tr><td><code>up{job="labflow-backend"}</code></td><td>Gauge 0/1 (<code>bool</code>)</td><td><code>investigate</code> Row 3 scrape-health gate (<code>threshold: 1</code>)</td></tr>
    <tr><td><code>process_start_time_seconds</code></td><td>Gauge (<code>seconds</code> via <code>time() - ...</code>)</td><td><code>investigate</code> Row 4 container uptime/restarts (<code>threshold: 300</code>)</td></tr>
    <tr><td><code>{container="labflow-backend", level="error"}</code></td><td>Loki LogQL (<code>logs/min</code> via <code>count_over_time</code>)</td><td><code>investigate</code> Row 4 error log rate (<code>threshold: 10</code>)</td></tr>
    <tr><td><code>node_filesystem_avail_bytes{mountpoint="/"}</code></td><td>Gauge (<code>GB</code>, ÷<code>1073741824</code>)</td><td><code>planning</code> 30d VPS disk availability (<code>threshold: 5</code>)</td></tr>
  </tbody>
</table>
<p>Build the 3 dashboards in order, running <code>node 01-audience-and-layout.mjs</code> after each one to watch violations drop to zero:</p>
<ol>
  <li><strong><code>labflow-3am</code> (<code>1h</code>, 4 <code>stat</code> tiles):</strong> external probe reachability (<code>probe_success</code>), 5m 5xx error ratio, 5m p99 latency (use <code>[5m]</code> to match the 5m question!), and remaining 30d SLO budget.</li>
  <li><strong><code>labflow-investigate</code> (<code>6h</code>, 12 panels, <code>deployAnnotations: true</code>):</strong> Row 1 Symptoms (req/s, 4xx/5xx error ratio, p50/p95/p99 latency using a <code>queries</code> array for <code>0.50</code>/<code>0.95</code>/<code>0.99</code>); Row 2 Process (event-loop lag p99, RSS MB vs 512 MB, major GC rate); Row 3 Dependencies (DB pool active/idle/waiting, DB query p99, outbound host p99, <code>up{job="labflow-backend"}</code>); Row 4 Context (process uptime/restarts, error logs/min).</li>
  <li><strong><code>labflow-planning</code> (<code>30d</code>, 4 monthly trend panels):</strong> (1) 30-day SLO budget consumed % (<code>labflow_slo_budget_consumed_pct</code>, <code>threshold: 100</code>), (2) weekly request volume growth (<code>sum(rate(http_requests_total[1w]))</code>, <code>threshold: null</code>), (3) VPS available disk space in GB (<code>node_filesystem_avail_bytes{mountpoint="/"} / 1073741824</code>, <code>threshold: 5</code>), and (4) weekly pooled p99 latency baseline (<code>1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[1w])))</code>, <code>threshold: 1000</code>).</li>
</ol>
<p>Follow this schema for every panel (use <code>"queries": [...]</code> whenever a panel plots multiple series such as p50/p95/p99):</p>
<pre><code class="language-json">{
  "id": "i03",
  "row": 1,
  "title": "How slow are p50, p95, and p99 requests?",
  "type": "timeseries",
  "unit": "ms",
  "queries": [
    "1000 * histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))",
    "1000 * histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))",
    "1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))"
  ],
  "yMin": 0,
  "legendCalcs": ["max", "last"],
  "threshold": 1000,
  "justification": "I add p50/p95/p99 latency so when users wait, I distinguish tail-only spikes from whole-service slowdown."
}</code></pre>
<p><strong>Expected output after fixing:</strong></p>
<div class="out">=== TASK 1: AUDIENCE-FIRST DASHBOARDS &amp; LAYOUT AUDIT (Lesson 10.1) ===
window(3am) = 1h (expected 1h) -&gt; OK
window(investigate) = 6h (expected 6h) -&gt; OK
window(planning) = 30d (expected 30d) -&gt; OK
justify("Tôi thêm db_pool_waiting để khi độ trễ cao, tô...") -&gt; valid=true (expected true) -&gt; OK
justify("I add deploy annotations so when latency jumps...") -&gt; valid=true (expected true) -&gt; OK
justify("it was available in /metrics...") -&gt; valid=false (expected false) -&gt; OK
justify("added after Aug 12 incident because we eventua...") -&gt; valid=false (expected false) -&gt; OK
dashboards=3 audiences=[3am, investigate, planning]
  - labflow-3am: audience=3am window=1h panels=4 deployAnnotations=true
  - labflow-investigate: audience=investigate window=6h panels=12 deployAnnotations=true
  - labflow-planning: audience=planning window=30d panels=4 deployAnnotations=true
portfolio violations=0
anti-hardcode guard (broken dummy caught 11 violations) -&gt; OK
anti-hardcode yMin=0 guard -&gt; OK
anti-hardcode threshold-line guard -&gt; OK
TASK 1 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>01-audience-and-layout.mjs</code> exits <code>0</code> with <code>dashboards=3 audiences=[3am, investigate, planning]</code>, <code>portfolio violations=0</code>, anti-hardcode guard catching <code>&gt;= 6</code> violations, both <code>yMin=0</code> and <code>threshold-line</code> guards returning <code>OK</code>, and <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Task 2 — Expose and fix Lying Charts 1–4 on real telemetry (Lesson 10.2)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-2-do-thi-noi-doi">Lesson 10.2</a> proves that charts drawn from <strong>100% accurate data</strong> still produce opposite conclusions when the Y-axis is cropped, quantiles are averaged across long zooms, counters are plotted raw, or denominators are omitted.</p>
<p>Run the starter runner first to observe the unimplemented failure:</p>
<pre><code class="language-bash">node 02-lying-charts-part1.mjs</code></pre>
<div class="out">=== TASK 2: LYING CHARTS PART 1 — LIES 1, 2, 3, 4 (Lesson 10.2) ===
[Lie 1 · Y-axis] range=0.00%..0.00% delta=0.00pp | autoSwing=0.0% vs zeroBasedSwing=0.00% -&gt; verdict=TODO
[Lie 2 · Quantile 7d] normal1h=0.0ms incident1h=0.0ms | WRONG mean(p99)=0.0ms (shrink=0.0x, breach=false) | RIGHT pooled histogram_quantile=0.0ms (breach=false)
[Lie 3 · Counter rate()]
[Lie 4 · Missing denominator]
  tuesday-peak: 47 err/min on 5000 req/min -&gt; 0.00% -&gt; TODO
  night-outage: 47 err/min on 60 req/min -&gt; 0.00% -&gt; TODO
checks: lie1=false lie2=false lie3=false lie4=false
TASK 2 AUDIT : FAIL</div>
<p><strong>What you must do:</strong> implement four functions in <code>lib/dashboard-kit.mjs</code>:</p>
<ol>
  <li><strong>Lie 1 — <code>analyzeYAxisLie(series)</code>:</strong> compute <code>dataMin</code>, <code>dataMax</code>, <code>delta</code>, <code>autoVisualSwingPct</code> (<code>100%</code> when auto-scaled on any non-zero delta), <code>zeroBasedSwingPct</code> (<code>delta / maxScale × 100</code>), and <code>honestVerdict</code> (<code>FLAT_NOISE</code> when <code>&lt; 1%</code>). On <code>0.40%..0.44%</code>, auto-scale creates a terrifying <code>100%</code> swing while <code>yMin=0</code> shows a flat <code>0.04%</code> wiggle!</li>
  <li><strong>Lie 2 — <code>histogramQuantile(phi, bucketsLeSec, cumulativeCounts)</code> &amp; <code>compareQuantileAggregation(quantileData)</code>:</strong> implement Prometheus linear interpolation across cumulative histogram buckets, then compare on 168 hours of <code>/api/v1/notes</code> data (165 normal hours at <code>375.0 ms</code> + 3 exam-rush incident hours at <code>4,000.0 ms</code>): (a) the WRONG UI average of hourly <code>p99</code>s (<code>439.7 ms</code> — a <code>9.1×</code> shrink that falsely stays below the <code>1,000 ms</code> SLO!), vs (b) the RIGHT pooled calculation (summing all 168 hours&#39; buckets FIRST, then computing <code>histogram_quantile(0.99)</code> LAST → <code>2,690.5 ms</code>, clearly breaching the SLO!). Note the distinction carefully: pooling all 168 hours models the <strong>"sum buckets first, compute quantile last"</strong> rule over a single 7-day window; on a real Grafana 7-day time-series chart, <code>&#36;__rate_interval</code> does <em>not</em> collapse all 168 hours into one <code>2,690.5 ms</code> number — instead, it widens each plotted point&#39;s <code>rate()</code> window according to the graph step and scrape interval, so each point sums buckets inside its own step window before computing <code>histogram_quantile</code>.</li>
  <li><strong>Lie 3 — <code>computeCounterRate(counterData)</code>:</strong> turn raw monotonic <code>http_requests_total</code> samples (300s step) into <code>req/s</code>, handling container counter resets cleanly (when <code>curr.value &lt; prev.value</code>, treat <code>delta = curr.value</code> and set <code>resetDetected: true</code>). Watch traffic double (<code>10 → 20 req/s</code>), halve (<code>20 → 10 → 5 req/s</code>), and survive a restart reset (<code>8.0 req/s</code>).</li>
  <li><strong>Lie 4 — <code>evaluateDenominatorTrap(scenarios)</code>:</strong> divide <code>errorsPerMin</code> by <code>requestsPerMin</code> so the exact same <code>47 err/min</code> classifies as <code>0.94% → NORMAL</code> at <code>5,000 req/min</code> and <code>78.33% → CRITICAL_OUTAGE</code> at <code>60 req/min</code>.</li>
</ol>
<p>Host/VPS PromQL reference matching Tasks 2 &amp; 3 (for your real Grafana panels on the VPS — not executed here, so no <code>.out</code>):</p>
<pre><code class="language-text"># Lie 2 — Each plotted point widens rate() via $__rate_interval (step &amp; scrape interval),
# summing buckets inside that point's window FIRST and computing quantile LAST
histogram_quantile(
  0.99,
  sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval]))
)

# Lie 3 — Never plot a raw _total counter; always wrap in rate()
sum(rate(http_requests_total[5m]))

# Lie 4 — Error ratio (includes denominator) instead of raw error count
100 * sum(rate(http_requests_total{code=~"5.."}[5m]))
    / sum(rate(http_requests_total[5m]))

# Lie 5 — Scrape-health trust panel so gaps cannot masquerade as zero traffic
up{job="labflow-backend"}</code></pre>
<p><strong>Expected output after fixing:</strong></p>
<div class="out">=== TASK 2: LYING CHARTS PART 1 — LIES 1, 2, 3, 4 (Lesson 10.2) ===
[Lie 1 · Y-axis] range=0.40%..0.44% delta=0.04pp | autoSwing=100.0% vs zeroBasedSwing=0.04% -&gt; verdict=FLAT_NOISE
[Lie 2 · Quantile 7d] normal1h=375.0ms incident1h=4000.0ms | WRONG mean(p99)=439.7ms (shrink=9.1x, breach=false) | RIGHT pooled histogram_quantile=2690.5ms (breach=true)
[Lie 3 · Counter rate()]
  10:05 raw=13000 delta=3000 rate=10.0 req/s reset=false
  10:10 raw=19000 delta=6000 rate=20.0 req/s reset=false
  10:15 raw=22000 delta=3000 rate=10.0 req/s reset=false
  10:20 raw=23500 delta=1500 rate=5.0 req/s reset=false
  10:25 raw=2400 delta=2400 rate=8.0 req/s reset=true
[Lie 4 · Missing denominator]
  tuesday-peak: 47 err/min on 5000 req/min -&gt; 0.94% -&gt; NORMAL
  night-outage: 47 err/min on 60 req/min -&gt; 78.33% -&gt; CRITICAL_OUTAGE
checks: lie1=true lie2=true lie3=true lie4=true
TASK 2 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>02-lying-charts-part1.mjs</code> exits <code>0</code> with <code>checks: lie1=true lie2=true lie3=true lie4=true</code> and <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Task 3 — Expose Lies 5–6 (Scrape Gaps &amp; Hidden Mean) and the Dual-Axis Trap (Lesson 10.2)</h4>
<p><strong>Why this step matters:</strong> Two of the costliest mistakes under incident pressure are reading a Prometheus scrape-timeout gap as "traffic stopped" (Lesson 5.5 + 10.2 Lie 5), reading a Grafana legend&#39;s default <code>Mean</code> instead of <code>Max</code>/<code>Last</code> (Lie 6), and letting a dual-axis RSS+latency panel trick you into chasing a fake memory leak for an hour (Layout Rule 1 &amp; Trap).</p>
<p>Run the starter runner first:</p>
<pre><code class="language-bash">node 03-lying-charts-part2.mjs</code></pre>
<div class="out">=== TASK 3: LYING CHARTS PART 2 — GAPS (up), HIDDEN MEAN &amp; DUAL-AXIS TRAP (Lesson 10.2) ===
[Lie 5 · Gap] gap-scrape-timeout -&gt; diagnosis=TODO isTrafficZero=true
[Lie 5 · Gap] gap-container-restart -&gt; diagnosis=TODO isTrafficZero=true
[Lie 5 · Gap] gap-real-zero-traffic -&gt; diagnosis=TODO isTrafficZero=true
[Lie 6 · Legend] Lesson 4.2 baseline: mean=39.5ms vs p50=15.2ms / p99=989.4ms
[Lie 6 · Legend] 12-pt p99 series: mean=0.0ms max=0.0ms last=0.0ms | ['mean'] flagged=false | ['max','last'] flagged=false
[Layout Rule 1 · Dual-Axis] mixedUnits=false pearsonR=0.0000 correlationProvesCausation=true
  recommendation: TODO
checks: lie5=false lie6=false dualAxis=false
TASK 3 AUDIT : FAIL</div>
<p><strong>What you must do:</strong> implement three functions in <code>lib/dashboard-kit.mjs</code>:</p>
<ol>
  <li><strong>Lie 5 — <code>diagnoseGapWithUp(gapCase)</code>:</strong> check <code>up</code> first! When <code>up === 0</code>, return <code>SCRAPE_TIMEOUT_OUR_FAULT</code> or <code>TARGET_RESTARTING_OUR_FAULT</code> with <code>isTrafficZero: false</code>; only when <code>up === 1 &amp;&amp; requestRate === 0</code> return <code>GENUINE_ZERO_TRAFFIC</code> (<code>isTrafficZero: true</code>).</li>
  <li><strong>Lie 6 — <code>auditLatencyLegend(p99SeriesMs, legendCalcs)</code>:</strong> compute <code>meanMs</code> (<code>525.8 ms</code>), <code>maxMs</code> (<code>4,000.0 ms</code>), and <code>lastMs</code> (<code>4,000.0 ms</code>); flag <code>hasHiddenMean = true</code> whenever <code>legendCalcs</code> includes <code>'mean'</code> or omits <code>'max'</code> / <code>'last'</code>; recommend <code>['max', 'last']</code>.</li>
  <li><strong>Layout Rule 1 — <code>detectSpuriousDualAxis(panel)</code>:</strong> compute the Pearson correlation <code>r</code> between <code>rssMb</code> and <code>p99Ms</code> (<code>r = 0.8774</code>), flag <code>mixedUnits = true</code>, explicitly set <code>correlationProvesCausation: false</code>, and recommend splitting into two stacked panels with a shared time cursor plus verifying via trace or log.</li>
</ol>
<p><strong>Expected output after fixing:</strong></p>
<div class="out">=== TASK 3: LYING CHARTS PART 2 — GAPS (up), HIDDEN MEAN &amp; DUAL-AXIS TRAP (Lesson 10.2) ===
[Lie 5 · Gap] gap-scrape-timeout -&gt; diagnosis=SCRAPE_TIMEOUT_OUR_FAULT isTrafficZero=false
[Lie 5 · Gap] gap-container-restart -&gt; diagnosis=TARGET_RESTARTING_OUR_FAULT isTrafficZero=false
[Lie 5 · Gap] gap-real-zero-traffic -&gt; diagnosis=GENUINE_ZERO_TRAFFIC isTrafficZero=true
[Lie 6 · Legend] Lesson 4.2 baseline: mean=39.5ms vs p50=15.2ms / p99=989.4ms
[Lie 6 · Legend] 12-pt p99 series: mean=525.8ms max=4000.0ms last=4000.0ms | ['mean'] flagged=true | ['max','last'] flagged=false
[Layout Rule 1 · Dual-Axis] mixedUnits=true pearsonR=0.8774 correlationProvesCausation=false
  recommendation: Split into two stacked panels with a shared time cursor, then verify the hypothesis with a trace or log (correlation is a prompt, never a finding).
checks: lie5=true lie6=true dualAxis=true
TASK 3 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>03-lying-charts-part2.mjs</code> exits <code>0</code> with <code>checks: lie5=true lie6=true dualAxis=true</code> and <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Task 4 — Wire the 3-Click Chain &amp; Catch Silent Link Breakages (Bug-fix · Lesson 10.3)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Lesson 10.3</a> is the payoff of the entire course: going from an alert to the exact failing user request in <strong>60 seconds and 3 clicks</strong> — and running a 2-minute monthly drill so silent link breakages (retention expiry, missing <code>filterByTraceID</code>) never blindside you at 3 AM.</p>
<p>Run the starter runner first to see all four broken links:</p>
<pre><code class="language-bash">node 04-three-clicks-and-links.mjs</code></pre>
<div class="out">=== TASK 4: THREE CLICKS TO ROOT CAUSE &amp; SILENT LINK BREAKAGE (Lesson 10.3) ===
[Click 1 · Metric -&gt; Trace] exemplarCount=0 slowestTraceId=null childSpan=none share=0.0%
[Click 2 · Trace -&gt; Log] shift=[0ms, +0ms] filterByTraceID=false -&gt; matched=0 foreign=-1 preSpanContext=false
[Click 2 · Negative test] filterByTraceID=false leaks foreignLogs=0 (proves silent evidence pollution!)
[Click 3 · Log -&gt; Error -&gt; User] sentryEventId=null issue=none requestId=null userId=null
[Wiring &amp; Monthly Drill] violations=1 wiringOrderOk=false stale30h=NOT_SAMPLED fresh0.5h=NOT_SAMPLED
  ! TODO: implement auditDatasourcesAndLinkHealth()
checks: click1=false click2=false click3=false drill=false
TASK 4 AUDIT : FAIL</div>
<p><strong>What you must do:</strong></p>
<ol>
  <li><strong>Fix <code>configs/datasources.labflow.json</code>:</strong>
    <ul>
      <li>Tempo <code>tracesToLogs</code>: set <code>tags: [{"key":"service.name","value":"container"}]</code>, <code>spanStartTimeShift: "-5m"</code>, <code>spanEndTimeShift: "5m"</code>, and <code>filterByTraceID: true</code>.</li>
      <li>Loki <code>derivedFields</code>: fix <code>sentryEventId</code> regex to match all <strong>32</strong> hex characters (<code>&#92;"sentryEventId&#92;":&#92;"([a-f0-9]{32})&#92;"</code>), and add a second derived field for <code>traceId</code> linking back to <code>tempo</code>.</li>
      <li>Fix <code>wiringOrder</code> to Lesson 10.3&#39;s exact 4-step priority: <code>log_trace_and_request_id</code> → <code>alert_dashboard_link</code> → <code>derived_fields</code> → <code>exemplars</code>.</li>
    </ul>
  </li>
  <li><strong>Implement <code>lib/three-clicks-kit.mjs</code>:</strong>
    <ul>
      <li><code>recordHistogramWithExemplars()</code>, <code>formatOpenMetricsWithExemplars()</code>, and <code>extractSlowestExemplarTraceId()</code>: attach each observation&#39;s <code>{trace_id="..."}</code> exemplar to its matching histogram bucket in OpenMetrics format so Click 1 jumps straight to <code>4bf92f3577b34da6a3ce929d0e0e4736</code> (where <code>outbound.llm_gateway</code> takes <code>30,002 ms = 99.4%</code> — Shape 4 from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Lesson 6.4</a>!).</li>
      <li><code>parseDurationShiftMs()</code> and <code>click2TraceToLogs()</code>: apply <code>-5m/+5m</code> time shift and respect <code>filterByTraceID</code> — return <code>{ logs, foreignLogCount, hasPreSpanContext }</code>, where <strong><code>hasPreSpanContext</code></strong> is <code>true</code> when the returned logs contain at least one entry with <code>log.traceId === trace.traceId &amp;&amp; log.tsMs &lt; trace.rootStartMs</code> (proving <code>-5m</code> captured the pre-span <code>llm_request_prepared</code> log line with model + <code>48,200</code> chars, while disabling <code>filterByTraceID</code> leaks <code>2</code> unrelated foreign logs!).</li>
      <li><code>click3LogToError()</code>: apply the Loki <code>sentryEventId</code> regex to open <code>LABFLOW-418</code>, resolve <code>requestId: req-lf-88412</code> and <code>userId: usr-cuong-se1801</code>, and construct <strong><code>linkUrl</code></strong> by taking the derived field&#39;s <code>url</code> template and replacing <code>&#36;{__value.raw}</code> with the extracted 32-hex <code>sentryEventId</code>.</li>
      <li><code>auditDatasourcesAndLinkHealth()</code>: validate datasource config, wiring order, AND flag any exemplar older than <code>retention.tracesHours</code> (<code>24h</code>) as <code>RETENTION_MISMATCH_EMPTY_TRACE</code> instead of misdiagnosing it as <code>NOT_SAMPLED</code>.</li>
    </ul>
  </li>
</ol>
<p>Host/VPS Node.js reference for emitting real <code>prom-client</code> exemplars and bridging all four pillars in Express (reference only — no <code>.out</code>):</p>
<pre><code class="language-javascript">// Host/VPS reference (prom-client OpenMetrics exemplars — not executed in this lab):
import { Histogram, Registry } from 'prom-client';

const register = new Registry();
// 1. Exemplars are only emitted in OpenMetrics format (Prometheus text format strips them)
register.setContentType(Registry.OPENMETRICS_CONTENT_TYPE);

const httpDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 35],
  enableExemplars: true, // 2. Required so prom-client stores exemplars per bucket
  registers: [register],
});

// 3. Object-argument form required by prom-client (NOT 3 positional arguments!)
httpDuration.observe({
  labels: { method, route },
  value: durationSeconds,
  exemplarLabels: { traceID: currentContext()?.traceId },
});

// Express error handler bridging all 4 pillars (Lesson 7.4 &amp; 10.3):
logger.error('Express error handler', {
  requestId: ctx?.requestId,    // lookup from a user screenshot
  traceId: ctx?.traceId,        // opens the Tempo waterfall
  sentryEventId: eventId,       // opens the grouped Sentry issue via Loki derivedFields
});</code></pre>
<div class="callout warn">
  <p><strong>VPS deployment note (differs from Lesson 10.3 shorthand):</strong> Lesson 10.3 illustrated the concept with a simplified 3-argument call <code>httpDuration.observe({ method, route }, durationSeconds, { traceID })</code>, which real <code>prom-client</code> ignores (leaving you with zero exemplar dots on Grafana). On a real VPS you MUST: (1) create the <code>Histogram</code> with <code>enableExemplars: true</code> and pass an object <code>observe({ labels, value, exemplarLabels })</code>, (2) set the registry content type to <code>Registry.OPENMETRICS_CONTENT_TYPE</code>, and (3) start Prometheus with <code>--enable-feature=exemplar-storage</code>.</p>
</div>
<p><strong>Expected output after fixing:</strong></p>
<div class="out">=== TASK 4: THREE CLICKS TO ROOT CAUSE &amp; SILENT LINK BREAKAGE (Lesson 10.3) ===
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="0.05"} 1 # {trace_id="11111111111111111111111111111111"} 0.042 1789394810.1
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="0.25"} 2 # {trace_id="22222222222222222222222222222222"} 0.185 1789394825.4
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="35"} 3 # {trace_id="4bf92f3577b34da6a3ce929d0e0e4736"} 30.184 1789394852.0
[Click 1 · Metric -&gt; Trace] exemplarCount=3 slowestTraceId=4bf92f3577b34da6a3ce929d0e0e4736 childSpan=outbound.llm_gateway share=99.4%
[Click 2 · Trace -&gt; Log] shift=[-300000ms, +300000ms] filterByTraceID=true -&gt; matched=2 foreign=0 preSpanContext=true
[Click 2 · Negative test] filterByTraceID=false leaks foreignLogs=2 (proves silent evidence pollution!)
[Click 3 · Log -&gt; Error -&gt; User] sentryEventId=9f86d081884c7d659a2feaa0c55ad015 issue=LABFLOW-418 requestId=req-lf-88412 userId=usr-cuong-se1801
[Wiring &amp; Monthly Drill] violations=0 wiringOrderOk=true stale30h=RETENTION_MISMATCH_EMPTY_TRACE fresh0.5h=OK
checks: click1=true click2=true click3=true drill=true
TASK 4 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>04-three-clicks-and-links.mjs</code> exits <code>0</code> with 3 OpenMetrics exemplar lines printed, <code>foreign=0 preSpanContext=true</code> (and negative test <code>foreignLogs=2</code>), <code>issue=LABFLOW-418</code>, <code>stale30h=RETENTION_MISMATCH_EMPTY_TRACE</code>, and <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Task 5 — Complete the 8-Section Dashboard &amp; 3-Click Ops Sheet (Chapter 10 Synthesis)</h4>
<p><strong>Why this step matters:</strong> Code audits pass when logic works, but in real on-call work and interviews you must defend <em>why</em> every panel exists, write the exact PromQL fixes without guessing, and explain the 4-step wiring order concisely.</p>
<p>Run the grader on the starter worksheet first (Section 1 is pre-filled as a template):</p>
<pre><code class="language-bash">node 05-dashboard-sheet-audit.mjs</code></pre>
<div class="out">=== TASK 5: CHAPTER 10 DASHBOARD &amp; 3-CLICK OPS SHEET AUDIT ===
Section 1 (3 audiences &amp; time windows (1h / 6h / 30d)): PASS
Section 2 (4 diagnostic rows &amp; deploy annotations): FAIL
Section 3 (Panel justification test &amp; hindsight decoration trap): FAIL
Section 4 (Fix Lies 1-4 (yMin=0, $__rate_interval, rate(), denominator)): FAIL
Section 5 (Fix Lies 5-6 (up, Max/Last legend) &amp; dual-axis trap): FAIL
Section 6 (3-click path on /api/v1/notes (exemplar, ±5m + filterByTraceID, derivedFields)): FAIL
Section 7 (4-step wiring priority order (log traceId first, exemplar last)): FAIL
Section 8 (Monthly 2-minute drill (24h trace vs 30d metric retention &amp; filterByTraceID)): FAIL
DASHBOARD SHEET SCORE: 1/8
TASK 5 AUDIT : FAIL</div>
<p><strong>What you must do:</strong> open <code>phieu-bang-theo-doi.md</code> and fill in Sections 2 through 8 (in Vietnamese or English) using your real LabFlow numbers and PromQL expressions from Tasks 1–4, then re-run <code>node 05-dashboard-sheet-audit.mjs</code>.</p>
<p><strong>Expected output after completing all 8 sections:</strong></p>
<div class="out">=== TASK 5: CHAPTER 10 DASHBOARD &amp; 3-CLICK OPS SHEET AUDIT ===
Section 1 (3 audiences &amp; time windows (1h / 6h / 30d)): PASS
Section 2 (4 diagnostic rows &amp; deploy annotations): PASS
Section 3 (Panel justification test &amp; hindsight decoration trap): PASS
Section 4 (Fix Lies 1-4 (yMin=0, $__rate_interval, rate(), denominator)): PASS
Section 5 (Fix Lies 5-6 (up, Max/Last legend) &amp; dual-axis trap): PASS
Section 6 (3-click path on /api/v1/notes (exemplar, ±5m + filterByTraceID, derivedFields)): PASS
Section 7 (4-step wiring priority order (log traceId first, exemplar last)): PASS
Section 8 (Monthly 2-minute drill (24h trace vs 30d metric retention &amp; filterByTraceID)): PASS
DASHBOARD SHEET SCORE: 8/8
TASK 5 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>05-dashboard-sheet-audit.mjs</code> exits <code>0</code> with <code>DASHBOARD SHEET SCORE: 8/8</code> and <code>TASK 5 AUDIT : PASS</code>.</p>

<h4>Task 6 — Live 60-Second 3-Click HTTP Drill &amp; Monthly Link Check (127.0.0.1:19534–19536)</h4>
<p><strong>Why this step matters:</strong> Putting all four pillars behind real HTTP endpoints proves your configs and correlation code work end-to-end over the wire — from scraping OpenMetrics <code>/metrics</code> exemplars, to fetching the Tempo waterfall, to querying Loki with <code>±5m</code> + <code>filterByTraceID</code>, to opening the grouped Sentry issue, AND verifying both failure modes of the monthly 2-minute drill (including a real <code>30h</code> trace stored in <code>data/incident-pillars.json</code> whose HTTP <code>404</code> comes from <code>ageHours &gt; retention.tracesHours (24h)</code>, not a missing ID).</p>
<p>First, here is what the broken starter kit produced when running <code>serve-three-clicks-demo.mjs</code> before your fixes:</p>
<div class="out">=== TASK 6: LIVE 3-CLICK HTTP DRILL (127.0.0.1:19534-19536) ===
[Phase 1 · 0s-10s Dashboards] 3am(panels=-1, window=missing, p99=4000ms, err=3%) | investigate(panels=-1, window=missing, deployAnn=false, loopLag=12ms, dbWait=0, up=1)
[Phase 2 · 25s Click 1] /metrics status=200 exemplarTraceId=null -&gt; Tempo SKIP dominantSpan=none (0ms, 0.0%)
[Phase 3 · 40s-60s Click 2 &amp; 3] Loki logs=0 foreign=-1 preSpan=false -&gt; Sentry SKIP issue=none user=none req=none
[Phase 4 · Monthly Drill] stale30hHttp=404 (trace expired past retention) auditStatus=NOT_SAMPLED | leakyFilterForeignLogs=0
phases: p1=false p2=false p3=false p4=false
TASK 6 AUDIT : FAIL</div>
<p>Now run <code>serve-three-clicks-demo.mjs</code> with your fixed configs and libraries (all three localhost servers shut down automatically in under 1 second):</p>
<pre><code class="language-bash">node serve-three-clicks-demo.mjs</code></pre>
<p><strong>Expected output after fixing Tasks 1–4:</strong></p>
<div class="out">=== TASK 6: LIVE 3-CLICK HTTP DRILL (127.0.0.1:19534-19536) ===
[Phase 1 · 0s-10s Dashboards] 3am(panels=4, window=1h, p99=4000ms, err=3%) | investigate(panels=12, window=6h, deployAnn=true, loopLag=12ms, dbWait=0, up=1)
[Phase 2 · 25s Click 1] /metrics status=200 exemplarTraceId=4bf92f3577b34da6a3ce929d0e0e4736 -&gt; Tempo 200 dominantSpan=outbound.llm_gateway (30002ms, 99.4%)
[Phase 3 · 40s-60s Click 2 &amp; 3] Loki logs=2 foreign=0 preSpan=true -&gt; Sentry 200 issue=LABFLOW-418 user=usr-cuong-se1801 req=req-lf-88412
[Phase 4 · Monthly Drill] stale30hHttp=404 (trace expired past retention) auditStatus=RETENTION_MISMATCH_EMPTY_TRACE | leakyFilterForeignLogs=2
phases: p1=true p2=true p3=true p4=true
TASK 6 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>serve-three-clicks-demo.mjs</code> exits <code>0</code> with all 4 phases passing (<code>phases: p1=true p2=true p3=true p4=true</code>) and <code>TASK 6 AUDIT : PASS</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — adding a "hindsight panel" after every bad night.</strong> After a painful outage, the reflex is "let&#39;s put a chart for that queue depth on the main dashboard." That chart only makes sense to someone who already knows last night&#39;s answer — during the <em>next</em> (different) outage, it is just panel #29 you have to scroll past. Instead, ask in post-incident review: <em>"At which minute did we take the wrong turn, and what panel would have steered us THEN?"</em> Often that panel is already on the dashboard — the fix is reordering or deleting clutter, not adding more charts.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — trusting a dual-axis correlation or an unverified 3-click chain.</strong> Putting RSS memory and <code>p99</code> latency on one dual-axis chart makes any shared upward drift (<code>r = 0.8774</code>) look like "memory pressure is causing slowness" — the chart suggests AND appears to confirm a hypothesis simultaneously. Always treat dashboard correlation as a <em>prompt</em> to check a trace or log, never a finding. Equally dangerous: forgetting to test your 3-click links monthly — when trace retention (24h) expires before metrics (30d), or when <code>filterByTraceID</code> is accidentally off, the UI gives no error; it silently hands you an empty trace or a foreign request&#39;s logs.</p>
</div>
<ul>
  <li><strong>Symptom:</strong> On a 7-day zoom, yesterday&#39;s 4-second latency outage only looks like a mild <code>440 ms</code> bump. <strong>Cause:</strong> Averaging pre-computed hourly <code>p99</code> numbers (or using a fixed <code>[5m]</code> rate window averaged across pixels). <strong>Fix:</strong> Compute <code>histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[&#36;__rate_interval])))</code> so each plotted point sums raw buckets across its step-scaled <code>&#36;__rate_interval</code> window first and computes the quantile last.</li>
  <li><strong>Symptom:</strong> A gap appears on the request-rate graph, and someone blames Cloudflare DNS or <code>nginx</code>. <strong>Cause:</strong> Prometheus scrape timed out (Lesson 5.5) or the container restarted before the first scrape — <em>every</em> metric has a gap. <strong>Fix:</strong> Keep <code>up{job="labflow-backend"}</code> on Row 3 of the investigation dashboard; only conclude traffic stopped when <code>up = 1</code> and <code>rate = 0</code>.</li>
  <li><strong>Symptom:</strong> Clicking an exemplar opens a real trace, yet "Logs for this span" returns nothing or returns unrelated requests. <strong>Cause:</strong> Team built exemplars (step 4) before putting <code>traceId</code> into every log line (step 1), OR left <code>filterByTraceID: false</code> / <code>spanStartTimeShift: "0m"</code>. <strong>Fix:</strong> Always wire in exact order: log <code>traceId</code>+<code>requestId</code> → alert dashboard links → Loki derived fields → exemplars, and set <code>±5m</code> + <code>filterByTraceID: true</code>.</li>
  <li><strong>Symptom:</strong> <code>click3LogToError()</code> returns <code>null</code> even though <code>sentryEventId</code> is clearly visible in the error log. <strong>Cause:</strong> Regex in <code>configs/datasources.labflow.json</code> only matched <code>[a-f0-9]{16}</code> instead of a full 32-hex Sentry event ID. <strong>Fix:</strong> Anchor the exact 32-hex group <code>&#92;"sentryEventId&#92;":&#92;"([a-f0-9]{32})&#92;"</code> and unit-test derived-field regexes against real JSON log lines.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task yourself first. Open one level at a time only when stuck.</p>
<details>
  <summary>Hint 1 — Conceptual direction (how all 6 tasks fit together)</summary>
  <ul>
    <li><strong>Task 1:</strong> Think of the 3 audiences as 3 completely different reading budgets: 10 seconds half-asleep on a phone (<code>3am</code>, <code>1h</code>, ≤ 4 stat tiles), 10 minutes on a laptop diagnosing top-to-bottom (<code>investigate</code>, <code>6h</code>, 12–15 panels in Rows 1–4 + global deploy annotations + <code>up</code>), and 10 minutes monthly over coffee (<code>planning</code>, <code>30d</code>).</li>
    <li><strong>Tasks 2 &amp; 3:</strong> Every lying chart breaks one mathematical invariant: Y-axis magnitude needs <code>0</code>; quantiles cannot be averaged (sum buckets first, interpolate last); counters are cumulative integrals so you need their derivative (<code>rate()</code>) with reset detection; counts need a denominator; gaps need a collector heartbeat (<code>up</code>); legends need <code>Max</code>/<code>Last</code> instead of <code>Mean</code>.</li>
    <li><strong>Tasks 4 &amp; 6:</strong> Follow the exact ID handoff: <code>histogram bucket exemplar → traceId</code> → <code>Tempo trace [rootStartMs - 5m, rootEndMs + 5m] + filterByTraceID → Loki logs</code> → <code>derivedFields regex → sentryEventId → Sentry issue → requestId/userId</code>.</li>
  </ul>
</details>
<details>
  <summary>Hint 2 — Exact formulas &amp; configuration keys to check</summary>
  <ul>
    <li><strong>Histogram linear interpolation (Task 2):</strong> let <code>total = cumulativeCounts[last]</code>, <code>rank = phi * total</code>. Walk buckets keeping <code>prevBound = 0</code>, <code>prevCount = 0</code>. At the first bucket where <code>count &gt;= rank</code>, return <code>(prevBound + (bound - prevBound) * (rank - prevCount) / (count - prevCount)) * 1000</code>.</li>
    <li><strong>Counter reset (Task 2):</strong> when <code>curr.value &lt; prev.value</code>, the process restarted and reset the counter to 0, so <code>delta = curr.value</code> and <code>resetDetected = true</code>. Divide <code>delta</code> by <code>stepSec</code> (<code>300</code>).</li>
    <li><strong>Pearson correlation (Task 3):</strong> <code>r = sum((xi - mx)(yi - my)) / sqrt(sum((xi - mx)^2) * sum((yi - my)^2))</code>.</li>
    <li><strong>OpenMetrics exemplar format (Task 4):</strong> attach only to the <em>first</em> bucket where <code>obs.durationSec &lt;= le</code>, formatted as <code>http_request_duration_seconds_bucket{method="...",route="...",le="..."} &lt;count&gt; # {trace_id="&lt;32-hex&gt;"} &lt;val&gt; &lt;ts&gt;</code>.</li>
  </ul>
</details>
<details>
  <summary>Hint 3 — Checklist for edge cases the automated audits test</summary>
  <ul>
    <li><strong>Task 1 anti-hardcoding guards:</strong> <code>01-audience-and-layout.mjs</code> passes a broken dummy config into your <code>auditDashboardPortfolio()</code> (requiring <code>&gt;= 6</code> violations), AND clones your passing config twice to mutate a panel&#39;s <code>yMin</code> to <code>null</code> and an investigation panel&#39;s <code>threshold</code> to <code>null</code> — both mutations must trigger at least 1 violation.</li>
    <li><strong>Task 2 direct quantile test:</strong> <code>02-lying-charts-part1.mjs</code> also calls <code>histogramQuantile(0.5, [0.1, 0.5, 1.0, '+Inf'], [20, 80, 100, 100])</code> directly and expects <code>300.0 ms</code>.</li>
    <li><strong>Task 4 negative test &amp; pre-span log:</strong> <code>llm_request_prepared</code> occurs at <code>tsMs = 1789394820800</code>, which is <code>1,016 ms</code> <em>before</em> <code>trace.rootStartMs = 1789394821816</code> — so <code>spanStartTimeShift: "-5m"</code> (<code>-300000 ms</code>) is required to capture it! And <code>click2TraceToLogs()</code> must actually omit the <code>traceId</code> filter when <code>filterByTraceID === false</code> so the negative test proves <code>foreignLogCount === 2</code>.</li>
    <li><strong>Task 5 ops sheet:</strong> Make sure Section 7 lists the 4 wiring steps in strict order: <code>traceId</code> in logs first → alert annotation link second → derived fields third → exemplars fourth.</li>
  </ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1: 3 audience-first dashboards + portfolio auditor</td><td>2</td><td><code>node 01-audience-and-layout.mjs</code> prints <code>violations=0</code>, all 3 anti-hardcode guards pass, and <code>TASK 1 AUDIT : PASS</code></td></tr>
    <tr><td>Task 2: Lying charts 1–4 mathematically exposed &amp; fixed</td><td>2</td><td><code>node 02-lying-charts-part1.mjs</code> prints <code>lie1=true lie2=true lie3=true lie4=true</code> and <code>PASS</code></td></tr>
    <tr><td>Task 3: Gaps via <code>up</code>, hidden <code>Mean</code> legend &amp; dual-axis trap</td><td>1.5</td><td><code>node 03-lying-charts-part2.mjs</code> prints <code>lie5=true lie6=true dualAxis=true</code> and <code>PASS</code></td></tr>
    <tr><td>Task 4: OpenMetrics exemplars, 3-click chain &amp; monthly retention drill</td><td>2</td><td><code>node 04-three-clicks-and-links.mjs</code> prints <code>click1=true click2=true click3=true drill=true</code> and <code>PASS</code></td></tr>
    <tr><td>Task 5: 8-section Chapter 10 ops sheet</td><td>1</td><td><code>node 05-dashboard-sheet-audit.mjs</code> prints <code>DASHBOARD SHEET SCORE: 8/8</code> and <code>PASS</code></td></tr>
    <tr><td>Task 6: Live HTTP 3-click &amp; silent-breakage drill (<code>:19534–19536</code>)</td><td>1.5</td><td><code>node serve-three-clicks-demo.mjs</code> prints <code>phases: p1=true p2=true p3=true p4=true</code> and <code>PASS</code></td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 runners exit <code>0</code> without editing any runner script or <code>data/*.json</code></td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <p><strong>Why each design decision works:</strong></p>
  <ul>
    <li><strong>Splitting 1 master dashboard into 3 (<code>dashboards.labflow.json</code>):</strong> Separating <code>1h</code> (<code>3am</code>), <code>6h</code> (<code>investigate</code>), and <code>30d</code> (<code>planning</code>) ensures a 4-second incident spike is never crushed to 1 pixel during an outage. Ordering the 12 investigation panels into Rows 1→4 lets your eyes eliminate entire layers in seconds (Row 1 red, Rows 2–3 Node/DB green → immediately suspect outbound gateway or deploy annotation!).</li>
    <li><strong>Summing histogram buckets before computing <code>p99</code> (<code>dashboard-kit.mjs</code>):</strong> Averaging hourly <code>p99</code> values weights 165 quiet hours equally with 3 high-traffic incident hours, shrinking <code>4,000 ms</code> to <code>439.7 ms</code> (false green). Summing cumulative buckets across all 168 hours first and interpolating <code>histogram_quantile(0.99)</code> last models the "sum buckets first, quantile last" rule for a single 7-day window (<code>2,690.5 ms</code>, breaching the 1s SLO). On a real Grafana 7-day chart, <code>&#36;__rate_interval</code> does not pool all 168 hours into one <code>2,690.5 ms</code> value — it expands each plotted point&#39;s <code>rate()</code> window based on plot step and scrape interval so each point sums buckets inside its own step window before computing <code>histogram_quantile</code>.</li>
    <li><strong>Enforcing <code>±5m</code> + <code>filterByTraceID: true</code> + 32-hex regex (<code>datasources.labflow.json</code> &amp; <code>three-clicks-kit.mjs</code>):</strong> The <code>-5m</code> shift captures pre-span context (<code>llm_request_prepared</code> emitted 1.0s before the span started), while <code>filterByTraceID: true</code> keeps out the 2 unrelated requests that happened in the same 10-minute window. Checking <code>ageHours &gt; retention.tracesHours</code> prevents confusing 24h trace expiry with unsampled traffic.</li>
  </ul>
  <p><strong>1. <code>configs/dashboards.labflow.json</code>:</strong></p>
  <pre><code class="language-json">{
  "service": "labflow",
  "dashboards": [
    {
      "id": "labflow-3am",
      "title": "LabFlow — 3 AM Triage (Do I get out of bed?)",
      "audience": "3am",
      "defaultTimeRange": "1h",
      "deployAnnotations": true,
      "panels": [
        {
          "id": "t1",
          "row": 1,
          "title": "Is LabFlow reachable from outside (2 regions)?",
          "type": "stat",
          "unit": "bool",
          "query": "min(probe_success{service=&#92;"labflow&#92;"})",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 1,
          "justification": "I add external probe status so when alerted at 3 AM, I distinguish total site outage from partial degradation."
        },
        {
          "id": "t2",
          "row": 1,
          "title": "What is the 5xx error ratio over the last 5m?",
          "type": "stat",
          "unit": "percent",
          "query": "100 * sum(rate(http_requests_total{code=~&#92;"5..&#92;"}[5m])) / sum(rate(http_requests_total[5m]))",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 1.0,
          "justification": "I add 5m error ratio so when paged, I distinguish active user-facing 5xx failure from transient noise."
        },
        {
          "id": "t3",
          "row": 1,
          "title": "What is the p99 latency over the last 5m?",
          "type": "stat",
          "unit": "ms",
          "query": "1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 1000,
          "justification": "I add 5m p99 latency so when users report slowness, I distinguish severe tail slowdown from normal speed."
        },
        {
          "id": "t4",
          "row": 1,
          "title": "How much 30-day SLO error budget remains?",
          "type": "stat",
          "unit": "min",
          "query": "labflow_slo_budget_remaining_minutes",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 10,
          "justification": "I add remaining 30d budget so when woken up, I distinguish an urgent budget-draining outage from a low-impact blip."
        }
      ]
    },
    {
      "id": "labflow-investigate",
      "title": "LabFlow — Incident Investigation (Where is the problem?)",
      "audience": "investigate",
      "defaultTimeRange": "6h",
      "deployAnnotations": true,
      "panels": [
        {
          "id": "i01",
          "row": 1,
          "title": "How many requests per second are arriving?",
          "type": "timeseries",
          "unit": "req/s",
          "query": "sum(rate(http_requests_total[5m]))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": null,
          "justification": "I add request rate so when errors jump, I distinguish a traffic surge from a sudden zero-traffic blackout."
        },
        {
          "id": "i02",
          "row": 1,
          "title": "What percentage of requests fail by status code?",
          "type": "timeseries",
          "unit": "percent",
          "query": "100 * sum by (code) (rate(http_requests_total{code=~&#92;"4..|5..&#92;"}[5m])) / ignoring(code) group_left sum(rate(http_requests_total[5m]))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1.0,
          "justification": "I add error ratio by code so when failures rise, I distinguish backend 5xx crashes from client 4xx abuse."
        },
        {
          "id": "i03",
          "row": 1,
          "title": "How slow are p50, p95, and p99 requests?",
          "type": "timeseries",
          "unit": "ms",
          "queries": [
            "1000 * histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))",
            "1000 * histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))",
            "1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))"
          ],
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1000,
          "justification": "I add p50/p95/p99 latency so when users wait, I distinguish tail-only spikes from whole-service slowdown."
        },
        {
          "id": "i04",
          "row": 2,
          "title": "Is the Node.js event loop blocked (p99 lag)?",
          "type": "timeseries",
          "unit": "ms",
          "query": "1000 * nodejs_eventloop_lag_p99_seconds",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 100,
          "justification": "I add event-loop lag p99 so when latency climbs, I distinguish CPU-blocked Node code from waiting on I/O."
        },
        {
          "id": "i05",
          "row": 2,
          "title": "Is process RSS approaching the 512 MB container limit?",
          "type": "timeseries",
          "unit": "MB",
          "query": "process_resident_memory_bytes / 1048576",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 512,
          "justification": "I add RSS vs limit so when restarts occur, I distinguish OOM memory pressure from uncaught exceptions."
        },
        {
          "id": "i06",
          "row": 2,
          "title": "Are major GC pauses spiking?",
          "type": "timeseries",
          "unit": "ops/s",
          "query": "rate(nodejs_gc_duration_seconds_count{kind=&#92;"major&#92;"}[5m])",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1.0,
          "justification": "I add major GC rate so when p99 spikes, I distinguish stop-the-world GC pauses from downstream latency."
        },
        {
          "id": "i07",
          "row": 3,
          "title": "Are requests queuing for a DB connection (active/idle/waiting)?",
          "type": "timeseries",
          "unit": "connections",
          "query": "db_pool_connections{state=~&#92;"active|idle|waiting&#92;"}",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1,
          "justification": "Tôi thêm db_pool_waiting để khi độ trễ cao, tôi phân biệt cạn bể kết nối với cơ sở dữ liệu chậm."
        },
        {
          "id": "i08",
          "row": 3,
          "title": "How slow are PostgreSQL queries (p99)?",
          "type": "timeseries",
          "unit": "ms",
          "query": "1000 * histogram_quantile(0.99, sum by (le) (rate(db_query_duration_seconds_bucket[$__rate_interval])))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 200,
          "justification": "I add DB query p99 so when Row 1 is slow, I distinguish slow SQL execution from Node or external calls."
        },
        {
          "id": "i09",
          "row": 3,
          "title": "Which outbound host is slow or timing out?",
          "type": "timeseries",
          "unit": "ms",
          "query": "1000 * histogram_quantile(0.99, sum by (le, host) (rate(outbound_http_duration_seconds_bucket[$__rate_interval])))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 2000,
          "justification": "I add outbound p99 by host so when DB and Node are healthy, I distinguish an LLM gateway stall from local bugs."
        },
        {
          "id": "i10",
          "row": 3,
          "title": "Can Prometheus scrape labflow-backend right now (up)?",
          "type": "timeseries",
          "unit": "bool",
          "query": "up{job=&#92;"labflow-backend&#92;"}",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 1,
          "justification": "I add up{job=&#92;"labflow-backend&#92;"} so when a chart shows a gap, I distinguish scrape failure from genuine zero traffic."
        },
        {
          "id": "i11",
          "row": 4,
          "title": "Did the backend container restart recently (uptime)?",
          "type": "timeseries",
          "unit": "seconds",
          "query": "time() - process_start_time_seconds",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 300,
          "justification": "I add process uptime so when a gap or blip appears, I distinguish a crash restart from a network hitch."
        },
        {
          "id": "i12",
          "row": 4,
          "title": "How many error-level logs per minute are emitted?",
          "type": "timeseries",
          "unit": "logs/min",
          "query": "sum(count_over_time({container=&#92;"labflow-backend&#92;", level=&#92;"error&#92;"}[1m]))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 10,
          "justification": "I add log error rate so when background jobs fail, I distinguish silent worker exceptions from HTTP 5xx."
        }
      ]
    },
    {
      "id": "labflow-planning",
      "title": "LabFlow — Monthly Capacity &amp; SLO Planning",
      "audience": "planning",
      "defaultTimeRange": "30d",
      "deployAnnotations": true,
      "panels": [
        {
          "id": "pl1",
          "row": 1,
          "title": "How fast did we burn 30-day SLO budget this month?",
          "type": "timeseries",
          "unit": "percent",
          "query": "labflow_slo_budget_consumed_pct",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 100,
          "justification": "I add 30d budget burn so during monthly planning, I distinguish sustainable shipping from overdue reliability work."
        },
        {
          "id": "pl2",
          "row": 1,
          "title": "How is weekly request volume growing over 30 days?",
          "type": "timeseries",
          "unit": "req/s",
          "query": "sum(rate(http_requests_total[1w]))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": null,
          "justification": "I add 30d traffic growth so during capacity review, I distinguish organic user growth from one-off spikes."
        },
        {
          "id": "pl3",
          "row": 2,
          "title": "When will the VPS disk run out of space at current growth?",
          "type": "timeseries",
          "unit": "GB",
          "query": "node_filesystem_avail_bytes{mountpoint=&#92;"/&#92;"} / 1073741824",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 5,
          "justification": "I add 30d disk availability so during monthly review, I distinguish normal log churn from creeping storage exhaustion."
        },
        {
          "id": "pl4",
          "row": 2,
          "title": "Is our weekly pooled p99 baseline drifting upward?",
          "type": "timeseries",
          "unit": "ms",
          "query": "1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[1w])))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1000,
          "justification": "I add 30d pooled p99 trend so during monthly planning, I distinguish gradual DB table bloat from sudden regressions."
        }
      ]
    }
  ]
}</code></pre>
  <p><strong>2. <code>configs/datasources.labflow.json</code>:</strong></p>
  <pre><code class="language-json">{
  "service": "labflow",
  "retention": {
    "metricsDays": 30,
    "tracesHours": 24,
    "logsDays": 14
  },
  "tempo": {
    "uid": "tempo",
    "tracesToLogs": {
      "datasourceUid": "loki",
      "tags": [
        { "key": "service.name", "value": "container" }
      ],
      "spanStartTimeShift": "-5m",
      "spanEndTimeShift": "5m",
      "filterByTraceID": true
    }
  },
  "loki": {
    "uid": "loki",
    "derivedFields": [
      {
        "name": "sentryEventId",
        "regex": "&#92;"sentryEventId&#92;":&#92;"([a-f0-9]{32})&#92;"",
        "url": "https://sentry.io/organizations/labflow/issues/?query=id:&#36;{__value.raw}"
      },
      {
        "name": "traceId",
        "regex": "&#92;"traceId&#92;":&#92;"([a-f0-9]{32})&#92;"",
        "datasourceUid": "tempo",
        "url": "&#36;{__value.raw}"
      }
    ]
  },
  "wiringOrder": [
    "log_trace_and_request_id",
    "alert_dashboard_link",
    "derived_fields",
    "exemplars"
  ]
}</code></pre>
  <p><strong>3. <code>lib/dashboard-kit.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Reference solution for Tasks 1, 2, and 3 (Lessons 10.1 &amp; 10.2)

// ─── TASK 1: Audience-first dashboard portfolio &amp; panel justification (Lesson 10.1) ───

export function expectedWindowForAudience(audience) {
  const map = { '3am': '1h', investigate: '6h', planning: '30d' };
  return map[audience] ?? null;
}

export function validatePanelJustification(justification) {
  const text = String(justification ?? '').trim();
  if (text.length &lt; 30) {
    return { valid: false, reason: 'justification too short — must name situation and two alternatives' };
  }
  if (/(available|looks useful|copied|eventually found|starter template|raw counter)/i.test(text)) {
    return { valid: false, reason: 'decorative or hindsight justification' };
  }
  const hasViForm = /phân biệt/i.test(text) &amp;&amp; /(khi|nếu)/i.test(text) &amp;&amp; /(với|hay)/i.test(text);
  const hasEnForm = /distinguish/i.test(text) &amp;&amp; /(when|during)/i.test(text) &amp;&amp; /from/i.test(text);
  if (!hasViForm &amp;&amp; !hasEnForm) {
    return {
      valid: false,
      reason: 'must follow "I add X so when &lt;situation&gt;, I distinguish &lt;A&gt; from &lt;B&gt;"',
    };
  }
  return { valid: true, reason: 'ok' };
}

export function auditDashboardPortfolio(config) {
  const violations = [];
  const dashboards = config?.dashboards ?? [];
  const audiences = dashboards.map((d) =&gt; d.audience);
  const requiredAudiences = ['3am', 'investigate', 'planning'];

  for (const req of requiredAudiences) {
    if (!audiences.includes(req)) {
      violations.push(&#96;missing required audience dashboard: &#36;{req}&#96;);
    }
  }
  if (dashboards.length !== 3) {
    violations.push(&#96;expected 3 audience-specific dashboards, found &#36;{dashboards.length}&#96;);
  }

  for (const d of dashboards) {
    const wantWindow = expectedWindowForAudience(d.audience);
    if (!wantWindow) {
      violations.push(&#96;&#36;{d.id}: invalid audience "&#36;{d.audience}" (must be 3am, investigate, or planning)&#96;);
    } else if (d.defaultTimeRange !== wantWindow) {
      violations.push(&#96;&#36;{d.id}: audience "&#36;{d.audience}" must use window "&#36;{wantWindow}", got "&#36;{d.defaultTimeRange}"&#96;);
    }

    const panels = d.panels ?? [];
    if (d.audience === '3am') {
      if (panels.length &lt; 1 || panels.length &gt; 4) {
        violations.push(&#96;&#36;{d.id}: 3am dashboard must have 1..4 panels, got &#36;{panels.length}&#96;);
      }
      for (const p of panels) {
        if (p.type !== 'stat') {
          violations.push(&#96;&#36;{d.id}/&#36;{p.id}: 3am panel must be big stat number ("stat"), not "&#36;{p.type}"&#96;);
        }
      }
    }

    if (d.audience === 'investigate') {
      if (panels.length &lt; 12 || panels.length &gt; 15) {
        violations.push(&#96;&#36;{d.id}: investigate dashboard must have 12..15 panels (1 screen), got &#36;{panels.length}&#96;);
      }
      if (d.deployAnnotations !== true) {
        violations.push(&#96;&#36;{d.id}: deploys must be enabled as global deployAnnotations (not a separate panel)&#96;);
      }
      let prevRow = 0;
      const rowsSeen = new Set();
      let hasUpPanel = false;
      for (const p of panels) {
        const panelQueries = Array.isArray(p.queries) ? p.queries : (p.query ? [p.query] : []);
        const allQ = panelQueries.join(' ');
        if (typeof p.row !== 'number' || p.row &lt; 1 || p.row &gt; 4) {
          violations.push(&#96;&#36;{d.id}/&#36;{p.id}: invalid diagnostic row "&#36;{p.row}" (must be 1..4)&#96;);
        } else {
          if (p.row &lt; prevRow) {
            violations.push(&#96;&#36;{d.id}/&#36;{p.id}: diagnostic rows out of order (row &#36;{p.row} after row &#36;{prevRow})&#96;);
          }
          prevRow = p.row;
          rowsSeen.add(p.row);
        }
        if (/&#92;bup&#92;{/.test(allQ) || /^up&#92;b/.test(allQ)) {
          hasUpPanel = true;
        }
        if (/deploy/i.test(p.id) || /changes&#92;(.*build_info/i.test(allQ)) {
          violations.push(&#96;&#36;{d.id}/&#36;{p.id}: deploys must be annotations across all panels, not a separate panel&#96;);
        }
      }
      for (const r of [1, 2, 3, 4]) {
        if (!rowsSeen.has(r)) {
          violations.push(&#96;&#36;{d.id}: missing diagnostic row &#36;{r}&#96;);
        }
      }
      if (!hasUpPanel) {
        violations.push(&#96;&#36;{d.id}: missing up{job="..."} scrape-health panel to verify gaps&#96;);
      }
    }

    for (const p of panels) {
      const panelQueries = Array.isArray(p.queries) ? p.queries : (p.query ? [p.query] : []);
      const allQ = panelQueries.join(' ');
      if (panelQueries.length === 0) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: panel must define query or non-empty queries array&#96;);
      }
      if (p.dualAxis || String(p.unit ?? '').includes('+')) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: dual-axis / mixed-unit panel forbidden (&#36;{p.unit})&#96;);
      }
      if (/heap_space_size_/i.test(allQ) || /heap_space_size_/i.test(p.title ?? '')) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: decorative heap_space_size metric must be removed&#96;);
      }
      for (const q of panelQueries) {
        if (/_total&#92;b/.test(q) &amp;&amp; !/(rate|increase)&#92;s*&#92;(/.test(q)) {
          violations.push(&#96;&#36;{d.id}/&#36;{p.id}: raw counter plotted without rate()/increase()&#96;);
        }
      }
      const isLatencyOrError = /(latency|p99|duration|error|5xx|lag|gc)/i.test(&#96;&#36;{p.title} &#36;{allQ}&#96;);
      if (isLatencyOrError &amp;&amp; Array.isArray(p.legendCalcs) &amp;&amp; p.legendCalcs.includes('mean')) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: legendCalcs must not use "mean" on latency/error panel&#96;);
      }
      if (p.allowNonZeroYMin !== true &amp;&amp; p.yMin !== 0) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: magnitude panel must set yMin: 0 (got &#36;{p.yMin})&#96;);
      }
      const requiresThreshold =
        d.audience === '3am' ||
        /(latency|p99|p95|duration|error|fail|5xx|5&#92;.&#92;.|lag|gc|rss|memory|limit|pool|waiting|budget|slo|disk|avail|probe|&#92;bup&#92;b|restart|uptime)/i.test(
          &#96;&#36;{p.title} &#36;{allQ}&#96;,
        );
      if (requiresThreshold &amp;&amp; typeof p.threshold !== 'number') {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: panel with SLO/limit/health threshold must define a numeric threshold line&#96;);
      }
      if (!String(p.title ?? '').trim().endsWith('?')) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: title "&#36;{p.title}" must state a question ending with "?"&#96;);
      }
      const j = validatePanelJustification(p.justification);
      if (!j.valid) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: invalid justification (&#36;{j.reason})&#96;);
      }
    }
  }

  return { audiences, violations };
}

// ─── TASK 2: Lying charts — Lies 1, 2, 3, 4 (Lesson 10.2) ───

export function analyzeYAxisLie(series) {
  const dataMin = Math.min(...series.points);
  const dataMax = Math.max(...series.points);
  const delta = Number((dataMax - dataMin).toFixed(6));
  const autoVisualSwingPct = delta &gt; 0 ? 100 : 0;
  const zeroBasedSwingPct = (delta / series.maxScale) * 100;
  const honestVerdict = zeroBasedSwingPct &lt; 1 ? 'FLAT_NOISE' : 'REAL_SPIKE';
  return {
    dataMin,
    dataMax,
    delta,
    autoVisualSwingPct,
    zeroBasedSwingPct,
    honestVerdict,
  };
}

export function histogramQuantile(phi, bucketsLeSec, cumulativeCounts) {
  const total = cumulativeCounts[cumulativeCounts.length - 1];
  if (total &lt;= 0) return 0;
  const rank = phi * total;
  let prevBound = 0;
  let prevCount = 0;
  for (let i = 0; i &lt; bucketsLeSec.length; i++) {
    const bound = bucketsLeSec[i];
    const count = cumulativeCounts[i];
    if (bound === '+Inf') {
      return prevBound * 1000;
    }
    if (count &gt;= rank) {
      const bucketCount = count - prevCount;
      const fraction = bucketCount &gt; 0 ? (rank - prevCount) / bucketCount : 0;
      const sec = prevBound + (bound - prevBound) * fraction;
      return sec * 1000;
    }
    prevBound = bound;
    prevCount = count;
  }
  return prevBound * 1000;
}

export function compareQuantileAggregation(quantileData) {
  const { bucketsLeSec, hourlyGroups, sloMs } = quantileData;
  const normalGrp = hourlyGroups.find((g) =&gt; g.label === 'normal-hours');
  const incidentGrp = hourlyGroups.find((g) =&gt; g.label === 'incident-peak-hours');

  const normal1hP99Ms = histogramQuantile(0.99, bucketsLeSec, normalGrp.cumulativeBucketsPerHour);
  const incident1hP99Ms = histogramQuantile(0.99, bucketsLeSec, incidentGrp.cumulativeBucketsPerHour);

  let totalHours = 0;
  let sumHourlyP99 = 0;
  const pooledBuckets = new Array(bucketsLeSec.length).fill(0);

  for (const grp of hourlyGroups) {
    const grpP99 = histogramQuantile(0.99, bucketsLeSec, grp.cumulativeBucketsPerHour);
    totalHours += grp.hours;
    sumHourlyP99 += grpP99 * grp.hours;
    for (let i = 0; i &lt; bucketsLeSec.length; i++) {
      pooledBuckets[i] += grp.cumulativeBucketsPerHour[i] * grp.hours;
    }
  }

  const wrongAveraged7dP99Ms = sumHourlyP99 / totalHours;
  const rightPooled7dP99Ms = histogramQuantile(0.99, bucketsLeSec, pooledBuckets);
  const shrinkRatio = incident1hP99Ms / wrongAveraged7dP99Ms;

  return {
    normal1hP99Ms,
    incident1hP99Ms,
    wrongAveraged7dP99Ms,
    rightPooled7dP99Ms,
    shrinkRatio,
    breachesSloOnWrong: wrongAveraged7dP99Ms &gt; sloMs,
    breachesSloOnRight: rightPooled7dP99Ms &gt; sloMs,
  };
}

export function computeCounterRate(counterData) {
  const { stepSec, samples } = counterData;
  const out = [];
  for (let i = 1; i &lt; samples.length; i++) {
    const prev = samples[i - 1];
    const curr = samples[i];
    const resetDetected = curr.value &lt; prev.value;
    const delta = resetDetected ? curr.value : curr.value - prev.value;
    const ratePerSec = delta / stepSec;
    out.push({
      t: curr.t,
      rawValue: curr.value,
      delta,
      ratePerSec,
      resetDetected,
    });
  }
  return out;
}

export function evaluateDenominatorTrap(scenarios) {
  return scenarios.map((s) =&gt; {
    const errorRatePct = s.requestsPerMin &gt; 0 ? (s.errorsPerMin / s.requestsPerMin) * 100 : 0;
    let severity = 'NORMAL';
    if (errorRatePct &gt;= 5) severity = 'CRITICAL_OUTAGE';
    else if (errorRatePct &gt;= 1) severity = 'WARNING';
    return { ...s, errorRatePct, severity };
  });
}

// ─── TASK 3: Lying charts — Lies 5, 6 &amp; Dual-Axis Trap (Lesson 10.2) ───

export function diagnoseGapWithUp(gapCase) {
  if (gapCase.up === 0) {
    if (gapCase.scrapeTimedOut) {
      return { id: gapCase.id, diagnosis: 'SCRAPE_TIMEOUT_OUR_FAULT', isTrafficZero: false };
    }
    if (gapCase.containerRestarted) {
      return { id: gapCase.id, diagnosis: 'TARGET_RESTARTING_OUR_FAULT', isTrafficZero: false };
    }
    return { id: gapCase.id, diagnosis: 'SCRAPE_DOWN_OUR_FAULT', isTrafficZero: false };
  }
  if (gapCase.requestRate === 0) {
    return { id: gapCase.id, diagnosis: 'GENUINE_ZERO_TRAFFIC', isTrafficZero: true };
  }
  return { id: gapCase.id, diagnosis: 'HEALTHY_TRAFFIC', isTrafficZero: false };
}

export function auditLatencyLegend(p99SeriesMs, legendCalcs) {
  const sum = p99SeriesMs.reduce((a, b) =&gt; a + b, 0);
  const meanMs = sum / p99SeriesMs.length;
  const maxMs = Math.max(...p99SeriesMs);
  const lastMs = p99SeriesMs[p99SeriesMs.length - 1];
  const hasHiddenMean =
    legendCalcs.includes('mean') || !legendCalcs.includes('max') || !legendCalcs.includes('last');
  return {
    meanMs,
    maxMs,
    lastMs,
    hasHiddenMean,
    recommendedLegendCalcs: ['max', 'last'],
  };
}

export function detectSpuriousDualAxis(panel) {
  const xs = panel.rssMb;
  const ys = panel.p99Ms;
  const n = xs.length;
  const mx = xs.reduce((a, b) =&gt; a + b, 0) / n;
  const my = ys.reduce((a, b) =&gt; a + b, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i &lt; n; i++) {
    const a = xs[i] - mx;
    const b = ys[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const pearsonR = num / Math.sqrt(dx * dy);
  const mixedUnits = panel.leftUnit !== panel.rightUnit;
  return {
    mixedUnits,
    pearsonR,
    correlationProvesCausation: false,
    recommendation:
      'Split into two stacked panels with a shared time cursor, then verify the hypothesis with a trace or log (correlation is a prompt, never a finding).',
  };
}</code></pre>
  <p><strong>4. <code>lib/three-clicks-kit.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Reference solution for Tasks 4 &amp; 6: 3-Click Correlation &amp; Link Health (Lesson 10.3)

export const HISTOGRAM_BUCKETS_SEC = [0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 35.0];

export function recordHistogramWithExemplars(observations, buckets = HISTOGRAM_BUCKETS_SEC) {
  const bucketCounts = new Map(buckets.map((le) =&gt; [le, 0]));
  const exemplars = new Map();
  let infCount = 0;
  let sum = 0;

  for (const obs of observations) {
    sum += obs.durationSec;
    infCount++;
    let attached = false;
    for (const le of buckets) {
      if (obs.durationSec &lt;= le) {
        bucketCounts.set(le, bucketCounts.get(le) + 1);
        if (!attached &amp;&amp; obs.traceId) {
          exemplars.set(le, {
            traceId: obs.traceId,
            value: obs.durationSec,
            tsSec: obs.tsSec,
          });
          attached = true;
        }
      }
    }
    if (!attached &amp;&amp; obs.traceId) {
      exemplars.set('+Inf', {
        traceId: obs.traceId,
        value: obs.durationSec,
        tsSec: obs.tsSec,
      });
    }
  }

  return { bucketCounts, infCount, sum, exemplars };
}

export function formatOpenMetricsWithExemplars(hist, labels = { method: 'POST', route: '/api/v1/notes' }) {
  const lines = [
    '# TYPE http_request_duration_seconds histogram',
    '# UNIT http_request_duration_seconds seconds',
  ];
  for (const [le, count] of hist.bucketCounts.entries()) {
    const ex = hist.exemplars.get(le);
    const suffix = ex ? &#96; # {trace_id="&#36;{ex.traceId}"} &#36;{ex.value.toFixed(3)} &#36;{ex.tsSec.toFixed(1)}&#96; : '';
    lines.push(&#96;http_request_duration_seconds_bucket{method="&#36;{labels.method}",route="&#36;{labels.route}",le="&#36;{le}"} &#36;{count}&#36;{suffix}&#96;);
  }
  const infEx = hist.exemplars.get('+Inf');
  const infSuffix = infEx ? &#96; # {trace_id="&#36;{infEx.traceId}"} &#36;{infEx.value.toFixed(3)} &#36;{infEx.tsSec.toFixed(1)}&#96; : '';
  lines.push(&#96;http_request_duration_seconds_bucket{method="&#36;{labels.method}",route="&#36;{labels.route}",le="+Inf"} &#36;{hist.infCount}&#36;{infSuffix}&#96;);
  lines.push(&#96;http_request_duration_seconds_sum{method="&#36;{labels.method}",route="&#36;{labels.route}"} &#36;{hist.sum.toFixed(3)}&#96;);
  lines.push(&#96;http_request_duration_seconds_count{method="&#36;{labels.method}",route="&#36;{labels.route}"} &#36;{hist.infCount}&#96;);
  lines.push('# EOF');
  return lines.join('&#92;n');
}

export function extractSlowestExemplarTraceId(openMetricsText) {
  const re = /#&#92;s*&#92;{trace_id="([a-f0-9]{32})"&#92;}&#92;s+([0-9.]+)&#92;s+([0-9.]+)/g;
  let bestTraceId = null;
  let bestVal = -1;
  for (const m of openMetricsText.matchAll(re)) {
    const val = Number(m[2]);
    if (val &gt; bestVal) {
      bestVal = val;
      bestTraceId = m[1];
    }
  }
  return bestTraceId;
}

export function parseDurationShiftMs(shiftStr) {
  const m = String(shiftStr ?? '').trim().match(/^(-?&#92;d+)(ms|s|m|h)$/);
  if (!m) return 0;
  const n = Number(m[1]);
  const mult = { ms: 1, s: 1000, m: 60000, h: 3600000 }[m[2]];
  return n * mult;
}

export function click2TraceToLogs(trace, allLogs, tracesToLogsConfig) {
  const startShiftMs = parseDurationShiftMs(tracesToLogsConfig.spanStartTimeShift);
  const endShiftMs = parseDurationShiftMs(tracesToLogsConfig.spanEndTimeShift);
  const winStart = trace.rootStartMs + startShiftMs;
  const winEnd = trace.rootEndMs + endShiftMs;

  const inWindow = allLogs.filter((l) =&gt; l.tsMs &gt;= winStart &amp;&amp; l.tsMs &lt;= winEnd);
  const matched = tracesToLogsConfig.filterByTraceID
    ? inWindow.filter((l) =&gt; l.traceId === trace.traceId)
    : inWindow;

  matched.sort((a, b) =&gt; a.tsMs - b.tsMs);
  const foreignLogCount = matched.filter((l) =&gt; l.traceId !== trace.traceId).length;
  const hasPreSpanContext = matched.some(
    (l) =&gt; l.traceId === trace.traceId &amp;&amp; l.tsMs &lt; trace.rootStartMs,
  );

  return { logs: matched, foreignLogCount, hasPreSpanContext };
}

export function click3LogToError(logLines, derivedFieldsConfig, sentryIssues) {
  const sentryField = (derivedFieldsConfig ?? []).find((f) =&gt; f.name === 'sentryEventId');
  if (!sentryField) {
    return { sentryEventId: null, issue: null, requestId: null, userId: null, linkUrl: null };
  }
  const re = new RegExp(sentryField.regex);
  for (const lineObj of logLines) {
    const raw = JSON.stringify(lineObj);
    const m = raw.match(re);
    if (m &amp;&amp; m[1]) {
      const sentryEventId = m[1];
      const issue = sentryIssues[sentryEventId] ?? null;
      const linkUrl = sentryField.url.replace('&#36;{__value.raw}', sentryEventId);
      return {
        sentryEventId,
        issue,
        requestId: lineObj.requestId ?? issue?.requestId ?? null,
        userId: lineObj.userId ?? issue?.userId ?? null,
        linkUrl,
      };
    }
  }
  return { sentryEventId: null, issue: null, requestId: null, userId: null, linkUrl: null };
}

export function auditDatasourcesAndLinkHealth(datasourcesConfig, exemplarSample) {
  const configViolations = [];
  const t2l = datasourcesConfig?.tempo?.tracesToLogs ?? {};
  if (t2l.datasourceUid !== 'loki') configViolations.push('tempo.tracesToLogs.datasourceUid must be "loki"');
  if (t2l.filterByTraceID !== true) configViolations.push('tempo.tracesToLogs.filterByTraceID must be true');
  if (t2l.spanStartTimeShift !== '-5m') configViolations.push('tempo.tracesToLogs.spanStartTimeShift must be "-5m"');
  if (t2l.spanEndTimeShift !== '5m') configViolations.push('tempo.tracesToLogs.spanEndTimeShift must be "5m"');
  const hasServiceTag = (t2l.tags ?? []).some((t) =&gt; t.key === 'service.name' &amp;&amp; t.value === 'container');
  if (!hasServiceTag) configViolations.push('tempo.tracesToLogs.tags must map service.name -&gt; container');

  const derived = datasourcesConfig?.loki?.derivedFields ?? [];
  const sentryField = derived.find((f) =&gt; f.name === 'sentryEventId');
  if (!sentryField) {
    configViolations.push('loki.derivedFields missing sentryEventId');
  } else {
    const sampleJson = '{"sentryEventId":"9f86d081884c7d659a2feaa0c55ad015"}';
    const m = sampleJson.match(new RegExp(sentryField.regex));
    if (!m || m[1] !== '9f86d081884c7d659a2feaa0c55ad015') {
      configViolations.push('loki.derivedFields sentryEventId regex must capture full 32-hex ID');
    }
  }
  const traceField = derived.find((f) =&gt; f.name === 'traceId');
  if (!traceField) {
    configViolations.push('loki.derivedFields missing traceId link back to Tempo');
  }

  const expectedOrder = [
    'log_trace_and_request_id',
    'alert_dashboard_link',
    'derived_fields',
    'exemplars',
  ];
  const actualOrder = datasourcesConfig?.wiringOrder ?? [];
  const wiringOrderOk =
    actualOrder.length === expectedOrder.length &amp;&amp;
    expectedOrder.every((step, i) =&gt; actualOrder[i] === step);
  if (!wiringOrderOk) {
    configViolations.push(&#96;wiringOrder must be &#36;{expectedOrder.join(' -&gt; ')}&#96;);
  }

  const tracesHours = datasourcesConfig?.retention?.tracesHours ?? 24;
  let exemplarStatus = 'OK';
  if (exemplarSample &amp;&amp; exemplarSample.ageHours &gt; tracesHours) {
    exemplarStatus = 'RETENTION_MISMATCH_EMPTY_TRACE';
  }

  return { configViolations, wiringOrderOk, exemplarStatus };
}</code></pre>
  <p><strong>5. <code>phieu-bang-theo-doi.md</code>:</strong></p>
  <pre><code class="language-text"># Phiếu thiết kế bảng theo dõi &amp; đường nối 3 cú bấm — LabFlow (Chương 10)

&gt; Hoàn thành đủ 8 mục bên dưới (Mục 1 đã điền mẫu). Chạy &#96;node 05-dashboard-sheet-audit.mjs&#96; để tự chấm (đạt khi &#96;8/8&#96;).

## 1. Khán giả &amp; khoảng thời gian (Bài 10.1 — mẫu đã điền sẵn)
- **3 bảng tách riêng theo khán giả và khoảng thời gian:**
  1. Bảng **3 giờ sáng** (&#96;1h&#96;): tối đa **4 ô** số to kèm ngưỡng màu, không vẽ sparkline, trả lời "có cần ra khỏi giường không?" (có sống không 2 vùng, tỉ lệ lỗi 5m, p99 5m, ngân sách SLO 30 ngày còn lại).
  2. Bảng **điều tra** (&#96;6h&#96;): **12–15 ô** vừa một màn hình không cuộn, trả lời "vấn đề nằm ở đâu?".
  3. Bảng **hoạch định** (&#96;30d&#96;): đọc hằng tháng bên tách cà phê, trả lời "cái gì đang đổi qua nhiều tuần?"; tuyệt đối không mở khi đang sự cố vì gai 4 giây bị nén còn 1 điểm ảnh.

## 2. Bố cục 4 hàng của bảng điều tra (Bài 10.1)
- **Thứ tự đọc từ trên xuống dưới (mỗi hàng thu hẹp hàng trước):**
  1. **Hàng 1 — Triệu chứng (Symptoms):** tốc độ request (&#96;req/s&#96;), tỉ lệ lỗi theo mã trạng thái (&#96;4xx/5xx&#96;), độ trễ &#96;p50/p95/p99&#96; — trả lời "có gì sai với người dùng không?".
  2. **Hàng 2 — Tiến trình Node.js (Process):** &#96;p99&#96; độ trễ vòng lặp sự kiện (&#96;event-loop lag&#96;), &#96;RSS&#96; so với hạn mức container &#96;512 MB&#96;, tần suất &#96;major GC&#96; — trả lời "có phải chính tiến trình Node này không?".
  3. **Hàng 3 — Phụ thuộc (Dependencies):** bể kết nối DB (&#96;active/idle/waiting&#96;), &#96;p99&#96; truy vấn DB, gọi ra ngoài theo host (như &#96;llm-gateway.internal&#96;), kèm ô &#96;up{job="labflow-backend"}&#96; để biết dữ liệu quét còn đáng tin hay không — trả lời "có phải thứ nó đang chờ không?".
  4. **Hàng 4 — Ngữ cảnh (Context):** số lần khởi động lại (&#96;uptime&#96;), tỉ lệ dòng log mức &#96;error&#96; — trả lời "có phải chính mình gây ra không?".
- **Vì sao deploy là chú thích (annotation) chứ không phải ô riêng:** một đường dọc chú thích cắt qua **tất cả các ô cùng lúc** tại đúng mốc deploy, giúp mắt thấy ngay sự thay đổi hình dạng có trùng giờ deploy hay không mà không phải gióng mắt từ một ô rời bên dưới.

## 3. Phép thử "mỗi ô kiếm chỗ đứng" &amp; bẫy ô hồi cố (Bài 10.1)
- **Ô ĐẠT chuẩn:** *"Tôi thêm &#96;db_pool_waiting&#96; để khi độ trễ cao xảy ra, tôi phân biệt được cạn bể kết nối với một cơ sở dữ liệu chậm."*
- **Ô RÁC cần xoá:** &#96;nodejs_heap_space_size_used_bytes&#96; ("thêm vì &#96;/metrics&#96; có sẵn" — không có tình huống, không phân biệt được gì, chỉ là đồ trang trí đốt mất sự chú ý quý giá) và &#96;redis_queue_depth_incident_aug_12&#96; (bẫy ô hồi cố — thêm sau đêm sự cố chỉ để hiện thứ mình rốt cuộc đã tìm ra, thay vì hỏi "ở phút thứ mấy ta đi nhầm đường?").

## 4. Phá 4 lời nói dối đầu của đồ thị: trục y, phân vị 7 ngày, counter, mẫu số (Bài 10.2)
- **Nói dối 1 (Trục y bị cắt cụt):** đặt tường minh &#96;yMin = 0&#96; cho mọi đại lượng đọc như độ lớn (tỉ lệ lỗi, phần trăm, số đếm) để cú ngoe nguẩy &#96;0,40% → 0,44%&#96; hiện đúng &#96;0,04%&#96; phẳng thay vì choán 100% chiều cao ô.
- **Nói dối 2 (Lấy trung bình các phân vị khi thu phóng 7 ngày):** tuyệt đối không lấy trung bình &#96;p99&#96; từng giờ (làm gai &#96;4.000 ms&#96; teo xuống &#96;439,7 ms&#96;); luôn cộng ô histogram trước rồi mới tính phân vị sau (mô phỏng gộp cả 7 ngày cho &#96;2.690,5 ms&#96; vượt SLO 1 giây). Trên Grafana, viết &#96;histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))&#96; để biến &#96;$__rate_interval&#96; tự nới cửa sổ &#96;rate()&#96; của từng điểm vẽ theo bước vẽ và chu kỳ quét, cộng đủ bucket trong cửa sổ điểm đó trước khi tính &#96;p99&#96;.
- **Nói dối 3 (Vẽ thẳng counter):** mọi chỉ số đuôi &#96;_total&#96; chỉ đi lên nên phải bọc trong &#96;rate(http_requests_total[5m])&#96; để hiện tốc độ trên giây và tự xử lý khi container khởi động lại reset counter về 0.
- **Nói dối 4 (Thiếu mẫu số):** không bao giờ hiện riêng &#96;"47 lỗi/phút"&#96; (ở &#96;5.000 req/phút&#96; là &#96;0,94%&#96; bình thường, còn ở &#96;60 req/phút&#96; là &#96;78,33%&#96; cháy hệ thống); phải hiện tỉ lệ lỗi chia cho mẫu số tổng request hoặc đặt tốc độ request ngay trong cùng ô.

## 5. Phá 2 lời nói dối sau &amp; bẫy tương quan hai trục (Bài 10.2)
- **Nói dối 5 (Khoảng trống đánh lừa):** luôn đặt &#96;up{job="labflow-backend"}&#96; lên bảng điều tra. Nếu &#96;up = 0&#96; thì lỗi thuộc về đường quét của ta (Prometheus hết giờ quét hoặc container vừa khởi động lại), KHÔNG phải lưu lượng về 0; chỉ khi &#96;up = 1&#96; và &#96;rate = 0&#96; mới kết luận mất lưu lượng thật.
- **Nói dối 6 (Trung bình ẩn trong chú giải):** đổi phép tính chú giải mặc định &#96;Mean&#96; của Grafana sang &#96;Max&#96; và &#96;Last&#96; trên mọi ô độ trễ/lỗi (vì trên chuỗi 12 điểm &#96;p99&#96; có 1 đỉnh &#96;4.000 ms&#96;, &#96;Mean&#96; chỉ báo &#96;525,8 ms&#96;, còn ở Bài 4.2 &#96;Mean = 39,5 ms&#96; che sạch &#96;p99 = 989,4 ms&#96;).
- **Luật bố trí 1 &amp; bẫy hai trục (dual-axis):** không bao giờ ghép 2 đơn vị khác nhau (như &#96;RSS MB&#96; và &#96;độ trễ ms&#96;) lên cùng một đồ thị hai trục, vì tương quan thị giác (&#96;r ≈ 0,88&#96;) dễ lừa ta đổ lỗi cho rò bộ nhớ trong khi nguyên nhân thật là cổng gọi ngoài bị nghẽn; hãy **xếp chồng (stack)** hai ô riêng dùng chung con trỏ thời gian và kiểm chứng giả thuyết bằng trace hoặc log.

## 6. Con đường 3 cú bấm trong 60 giây trên sự cố /api/v1/notes (Bài 10.3)
- **0s–10s:** Mở liên kết bảng điều tra từ annotation cảnh báo tốc độ đốt &#96;14,4×&#96; → Hàng 1 báo &#96;p99 = 4.000 ms&#96;, lỗi &#96;3%&#96;; Hàng 2–3 (vòng lặp sự kiện, RSS, bể DB &#96;waiting=0&#96;, &#96;up=1&#96;) bình thường.
- **Bấm 1 (25s · Chỉ số → Trace qua exemplar):** Bấm thẳng vào chấm &#96;exemplar&#96; gắn &#96;{trace_id="4bf92f3577b34da6a3ce929d0e0e4736"}&#96; trên đỉnh gai &#96;p99&#96; → mở biểu đồ thác Hình 4 (span con &#96;outbound.llm_gateway&#96; chiếm &#96;30.002 ms&#96; = &#96;99,4%&#96; tổng trace).
- **Bấm 2 (40s · Trace → Log):** Bấm nút "Log của span này" dùng cấu hình Tempo &#96;tracesToLogs&#96; có &#96;spanStartTimeShift: "-5m"&#96;, &#96;spanEndTimeShift: "5m"&#96; và &#96;filterByTraceID: true&#96; → thấy trọn 2 dòng log đúng request đó (không lẫn log request khác), gồm cả dòng &#96;llm_request_prepared&#96; trước span (biết rõ &#96;model&#96; và &#96;charCount = 48.200&#96;) lẫn dòng lỗi &#96;30.002 ms&#96;.
- **Bấm 3 (60s · Log → Lỗi Sentry → Người dùng):** Bấm liên kết trường dẫn xuất &#96;derivedFields&#96; bắt &#96;sentryEventId&#96; (&#96;[a-f0-9]{32}&#96;) → mở sự cố &#96;LABFLOW-418&#96; kèm stack trace, số người ảnh hưởng (&#96;14&#96;), rồi quay ngược về đúng &#96;requestId&#96; (&#96;req-lf-88412&#96;) và &#96;userId&#96; (&#96;usr-cuong-se1801&#96;).

## 7. Thứ tự ưu tiên nối dây 4 bước khi ít thời gian (Bài 10.3)
1. **&#96;traceId&#96; + &#96;requestId&#96; trong MỌI dòng log** (1 dòng trong &#96;emit()&#96;): tốn ít nhất, làm cho mọi cú nhảy đều khả thi kể cả khi chép-dán tay.
2. **Annotation của cảnh báo mang liên kết bảng theo dõi** (đặt sẵn khoảng thời gian): lúc 3 giờ sáng chạm điện thoại là vào thẳng đúng khung giờ sự cố.
3. **Trường dẫn xuất (derived fields) trong Loki** (&#96;log → Sentry&#96;, &#96;log → trace&#96;): chỉ tốn 2 regex là có ngay cú bấm 3.
4. **Exemplar** (đổi chỉ số + bật Tempo): tiết kiệm công tìm kiếm lớn nhất nhưng cần nhiều hạ tầng nhất.
- **Sai lầm hay gặp:** làm bước 4 (&#96;exemplar&#96;) trước bước 1 (&#96;traceId&#96; trong log) → bấm exemplar mở ra trace đẹp nhưng không có cách nào tìm log của request đó.

## 8. Bài tập 2 phút hằng tháng phát hiện mối nối đứt trong im lặng (Bài 10.3)
- **Hai kiểu đứt ngầm nguy hiểm nhất:**
  1. **Lệch thời hạn lưu (retention mismatch):** trace chỉ giữ **24 giờ** (Bài 6.3) trong khi chỉ số giữ **30 ngày** → bấm vào exemplar cũ hơn 24 giờ (vd &#96;30h&#96;) sẽ mở ra khung trace rỗng, dễ bị đọc nhầm thành "trace không được lấy mẫu" thay vì "đứt do hết hạn lưu".
  2. **Thiếu &#96;filterByTraceID: true&#96; trong cửa sổ dịch thời gian &#96;±5 phút&#96;:** truy vấn log quanh span sẽ trả về các dòng log của **request khác** xảy ra cùng khoảng 10 phút, trông y như bằng chứng thật và dẫn sai hướng điều tra.
- **Quy trình kiểm định kỳ (bài tập 2 phút hằng tháng):** mỗi tháng một lần, chọn ngẫu nhiên một exemplar (và kiểm thêm 1 exemplar cũ &gt;24h để chắc hệ thống phân biệt rõ hết hạn lưu), đi trọn cả 3 cú bấm &#96;chỉ số → trace → log → Sentry&#96; để phát hiện đứt dây trước khi sự cố 3 giờ sáng phát hiện hộ bạn.</code></pre>
  <p><strong>Verified outputs from running all 6 solution scripts on macOS arm64 (Node 26.8.1):</strong></p>
  <div class="out">=== TASK 1: AUDIENCE-FIRST DASHBOARDS &amp; LAYOUT AUDIT (Lesson 10.1) ===
window(3am) = 1h (expected 1h) -&gt; OK
window(investigate) = 6h (expected 6h) -&gt; OK
window(planning) = 30d (expected 30d) -&gt; OK
justify("Tôi thêm db_pool_waiting để khi độ trễ cao, tô...") -&gt; valid=true (expected true) -&gt; OK
justify("I add deploy annotations so when latency jumps...") -&gt; valid=true (expected true) -&gt; OK
justify("it was available in /metrics...") -&gt; valid=false (expected false) -&gt; OK
justify("added after Aug 12 incident because we eventua...") -&gt; valid=false (expected false) -&gt; OK
dashboards=3 audiences=[3am, investigate, planning]
  - labflow-3am: audience=3am window=1h panels=4 deployAnnotations=true
  - labflow-investigate: audience=investigate window=6h panels=12 deployAnnotations=true
  - labflow-planning: audience=planning window=30d panels=4 deployAnnotations=true
portfolio violations=0
anti-hardcode guard (broken dummy caught 11 violations) -&gt; OK
anti-hardcode yMin=0 guard -&gt; OK
anti-hardcode threshold-line guard -&gt; OK
TASK 1 AUDIT : PASS</div>
  <div class="out">=== TASK 2: LYING CHARTS PART 1 — LIES 1, 2, 3, 4 (Lesson 10.2) ===
[Lie 1 · Y-axis] range=0.40%..0.44% delta=0.04pp | autoSwing=100.0% vs zeroBasedSwing=0.04% -&gt; verdict=FLAT_NOISE
[Lie 2 · Quantile 7d] normal1h=375.0ms incident1h=4000.0ms | WRONG mean(p99)=439.7ms (shrink=9.1x, breach=false) | RIGHT pooled histogram_quantile=2690.5ms (breach=true)
[Lie 3 · Counter rate()]
  10:05 raw=13000 delta=3000 rate=10.0 req/s reset=false
  10:10 raw=19000 delta=6000 rate=20.0 req/s reset=false
  10:15 raw=22000 delta=3000 rate=10.0 req/s reset=false
  10:20 raw=23500 delta=1500 rate=5.0 req/s reset=false
  10:25 raw=2400 delta=2400 rate=8.0 req/s reset=true
[Lie 4 · Missing denominator]
  tuesday-peak: 47 err/min on 5000 req/min -&gt; 0.94% -&gt; NORMAL
  night-outage: 47 err/min on 60 req/min -&gt; 78.33% -&gt; CRITICAL_OUTAGE
checks: lie1=true lie2=true lie3=true lie4=true
TASK 2 AUDIT : PASS</div>
  <div class="out">=== TASK 3: LYING CHARTS PART 2 — GAPS (up), HIDDEN MEAN &amp; DUAL-AXIS TRAP (Lesson 10.2) ===
[Lie 5 · Gap] gap-scrape-timeout -&gt; diagnosis=SCRAPE_TIMEOUT_OUR_FAULT isTrafficZero=false
[Lie 5 · Gap] gap-container-restart -&gt; diagnosis=TARGET_RESTARTING_OUR_FAULT isTrafficZero=false
[Lie 5 · Gap] gap-real-zero-traffic -&gt; diagnosis=GENUINE_ZERO_TRAFFIC isTrafficZero=true
[Lie 6 · Legend] Lesson 4.2 baseline: mean=39.5ms vs p50=15.2ms / p99=989.4ms
[Lie 6 · Legend] 12-pt p99 series: mean=525.8ms max=4000.0ms last=4000.0ms | ['mean'] flagged=true | ['max','last'] flagged=false
[Layout Rule 1 · Dual-Axis] mixedUnits=true pearsonR=0.8774 correlationProvesCausation=false
  recommendation: Split into two stacked panels with a shared time cursor, then verify the hypothesis with a trace or log (correlation is a prompt, never a finding).
checks: lie5=true lie6=true dualAxis=true
TASK 3 AUDIT : PASS</div>
  <div class="out">=== TASK 4: THREE CLICKS TO ROOT CAUSE &amp; SILENT LINK BREAKAGE (Lesson 10.3) ===
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="0.05"} 1 # {trace_id="11111111111111111111111111111111"} 0.042 1789394810.1
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="0.25"} 2 # {trace_id="22222222222222222222222222222222"} 0.185 1789394825.4
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="35"} 3 # {trace_id="4bf92f3577b34da6a3ce929d0e0e4736"} 30.184 1789394852.0
[Click 1 · Metric -&gt; Trace] exemplarCount=3 slowestTraceId=4bf92f3577b34da6a3ce929d0e0e4736 childSpan=outbound.llm_gateway share=99.4%
[Click 2 · Trace -&gt; Log] shift=[-300000ms, +300000ms] filterByTraceID=true -&gt; matched=2 foreign=0 preSpanContext=true
[Click 2 · Negative test] filterByTraceID=false leaks foreignLogs=2 (proves silent evidence pollution!)
[Click 3 · Log -&gt; Error -&gt; User] sentryEventId=9f86d081884c7d659a2feaa0c55ad015 issue=LABFLOW-418 requestId=req-lf-88412 userId=usr-cuong-se1801
[Wiring &amp; Monthly Drill] violations=0 wiringOrderOk=true stale30h=RETENTION_MISMATCH_EMPTY_TRACE fresh0.5h=OK
checks: click1=true click2=true click3=true drill=true
TASK 4 AUDIT : PASS</div>
  <div class="out">=== TASK 5: CHAPTER 10 DASHBOARD &amp; 3-CLICK OPS SHEET AUDIT ===
Section 1 (3 audiences &amp; time windows (1h / 6h / 30d)): PASS
Section 2 (4 diagnostic rows &amp; deploy annotations): PASS
Section 3 (Panel justification test &amp; hindsight decoration trap): PASS
Section 4 (Fix Lies 1-4 (yMin=0, $__rate_interval, rate(), denominator)): PASS
Section 5 (Fix Lies 5-6 (up, Max/Last legend) &amp; dual-axis trap): PASS
Section 6 (3-click path on /api/v1/notes (exemplar, ±5m + filterByTraceID, derivedFields)): PASS
Section 7 (4-step wiring priority order (log traceId first, exemplar last)): PASS
Section 8 (Monthly 2-minute drill (24h trace vs 30d metric retention &amp; filterByTraceID)): PASS
DASHBOARD SHEET SCORE: 8/8
TASK 5 AUDIT : PASS</div>
  <div class="out">=== TASK 6: LIVE 3-CLICK HTTP DRILL (127.0.0.1:19534-19536) ===
[Phase 1 · 0s-10s Dashboards] 3am(panels=4, window=1h, p99=4000ms, err=3%) | investigate(panels=12, window=6h, deployAnn=true, loopLag=12ms, dbWait=0, up=1)
[Phase 2 · 25s Click 1] /metrics status=200 exemplarTraceId=4bf92f3577b34da6a3ce929d0e0e4736 -&gt; Tempo 200 dominantSpan=outbound.llm_gateway (30002ms, 99.4%)
[Phase 3 · 40s-60s Click 2 &amp; 3] Loki logs=2 foreign=0 preSpan=true -&gt; Sentry 200 issue=LABFLOW-418 user=usr-cuong-se1801 req=req-lf-88412
[Phase 4 · Monthly Drill] stale30hHttp=404 (trace expired past retention) auditStatus=RETENTION_MISMATCH_EMPTY_TRACE | leakyFilterForeignLogs=2
phases: p1=true p2=true p3=true p4=true
TASK 6 AUDIT : PASS</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Build an HTML static preview of LabFlow&#39;s 3 AM &amp; Investigation Dashboards:</strong> add a script <code>render-dashboard-summary.mjs</code> that reads <code>configs/dashboards.labflow.json</code> + live JSON from <code>127.0.0.1:19534</code> and prints an ANSI-colored terminal dashboard showing the 4 big stat tiles (red/green against each panel&#39;s <code>threshold</code>) plus a compact 4-row investigation view with clickable localhost URLs for Click 1 → Click 2 → Click 3. <strong>Done when:</strong> running it highlights Row 1 red, Rows 2–3 Node/DB green, and prints the exact Tempo/Loki/Sentry drill-down links.</li>
  <li><strong>Add a Grafana JSON exporter with real provisioning structure:</strong> write a converter that transforms <code>configs/dashboards.labflow.json</code> into importable Grafana dashboard JSON (with <code>fieldConfig.defaults.min: 0</code> on magnitude panels, <code>fieldConfig.defaults.thresholds</code>, <code>options.legend.calcs: ["max","last"]</code>, and an <code>annotations.list</code> deploy query). <strong>Done when:</strong> the generated JSON passes a schema check confirming zero <code>"mean"</code> legend calcs and explicit <code>min: 0</code> on every rate/ratio panel.</li>
  <li><strong>Automate the Monthly 2-Minute Link-Health Probe as a CI/Cron Check:</strong> write a script that scrapes <code>/metrics</code>, picks both the newest exemplar and a synthetic expired exemplar, runs all 3 clicks against Tempo/Loki/Sentry, verifies zero foreign logs and valid Sentry issue resolution, and exits non-zero if any link silently rots. <strong>Done when:</strong> breaking <code>filterByTraceID</code> or truncating the <code>sentryEventId</code> regex immediately turns the probe red with a specific failure code.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>At work (FPT Software / OJT / solo VPS):</strong> Every backend team has a bloated Grafana folder nobody trusts. Being the engineer who can audit a 40-panel dashboard down to a crisp 4-tile 3 AM view + 12-panel 4-row investigation view, spot a lying 7-day averaged <code>p99</code> chart in a postmortem, and wire <code>traceId</code> into logs so Tempo→Loki→Sentry works in 3 clicks immediately sets you apart from juniors who only add more graphs.</p>
<ul>
  <li><strong>Interview Q1: "Our Grafana dashboard has 35 panels, yet engineers still run raw PromQL during outages. How would you fix it?"</strong><br><em>Sample answer:</em> "A dashboard dies when it has no single audience or time window. I would split it into three: a 3 AM triage view (<code>1h</code>, ≤ 4 stat numbers), a 12–15 panel investigation view (<code>6h</code>, ordered top-to-bottom: Symptoms → Process → Dependencies + <code>up</code> → Context, with deploys as global annotations), and a 30-day planning view. Every remaining panel must pass the test: <em>what two causes does this panel distinguish during an incident?</em> Anything else gets deleted."</li>
  <li><strong>Interview Q2: "Why did a 4-second p99 spike visible in a 1-hour view disappear down to ~400 ms when we zoomed out to 7 days?"</strong><br><em>Sample answer:</em> "Because averaging pre-computed quantiles across time is mathematically invalid — 165 calm hours dilute 3 bad hours. The fix is to sum the raw histogram buckets over <code>&#36;__rate_interval</code> first and run <code>histogram_quantile(0.99, ...)</code> last, and set legend calculations to <code>Max</code> and <code>Last</code> instead of Grafana&#39;s default <code>Mean</code>."</li>
  <li><strong>Interview Q3: "If we have limited time to connect metrics, traces, logs, and Sentry, what do we wire first and why?"</strong><br><em>Sample answer:</em> "First, put <code>traceId</code> and <code>requestId</code> in every single structured log line — it costs one line in the logger and makes every jump possible even by copy-paste. Second, put pre-scoped dashboard links in alert annotations. Third, add Loki derived fields for Sentry and trace links. Fourth, add Prometheus exemplars — doing exemplars first without <code>traceId</code> in logs gives you traces you cannot link to any logs."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Audience-first dashboard</span><span class="v">A dashboard scoped to one reader, one question, and one time range (3 AM <code>1h</code>, Investigate <code>6h</code>, Planning <code>30d</code>).</span></div>
  <div class="kv"><span class="k">4-row diagnostic layout</span><span class="v">Top-to-bottom panel order (Symptoms → Process → Dependencies → Context) so each row narrows down the row above it.</span></div>
  <div class="kv"><span class="k">Truncated Y-axis</span><span class="v">An auto-scaled axis not starting at 0 that exaggerates tiny noise (e.g., <code>0.40→0.44%</code>) into a fake cliff.</span></div>
  <div class="kv"><span class="k">&#36;__rate_interval</span><span class="v">Grafana variable that scales each plotted point&#39;s PromQL <code>rate()</code> window to match the graph step and scrape interval so <code>histogram_quantile()</code> sums buckets within that point&#39;s window before computing percentiles.</span></div>
  <div class="kv"><span class="k">up{job="..."}</span><span class="v">Prometheus scrape-health metric (<code>1</code> = target scraped, <code>0</code> = scrape failed) that separates missing telemetry from genuine zero traffic.</span></div>
  <div class="kv"><span class="k">Exemplar</span><span class="v">A sample <code>trace_id</code> attached to a histogram bucket observation (OpenMetrics <code># {trace_id="..."}</code>) enabling Click 1 from a metric spike to a real slow trace.</span></div>
  <div class="kv"><span class="k">tracesToLogs</span><span class="v">Tempo datasource setting that jumps from a span to Loki logs using <code>spanStartTimeShift: "-5m"</code>, <code>spanEndTimeShift: "5m"</code>, and <code>filterByTraceID: true</code>.</span></div>
  <div class="kv"><span class="k">Derived fields</span><span class="v">Loki regex extractors that turn logged IDs (<code>sentryEventId</code>, <code>traceId</code>) into one-click links to Sentry issues and Tempo traces.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Dashboards die from accretion, not bad intent: enforce 3 separate dashboards by audience and time window (<code>3am</code> 1h / ≤ 4 stats, <code>investigate</code> 6h / 12–15 panels in 4 rows, <code>planning</code> 30d) and delete any panel that cannot state which two causes it distinguishes.</li>
  <li>Charts built from 100% true data still lie six ways: pin <code>yMin=0</code> for magnitudes, sum histogram buckets with <code>&#36;__rate_interval</code> before <code>histogram_quantile</code>, wrap <code>_total</code> counters in <code>rate()</code>, always show error rate with its denominator, check <code>up</code> before reading a gap as zero traffic, and replace <code>Mean</code> legends with <code>Max</code> and <code>Last</code>.</li>
  <li>Never mix two units on a dual-axis chart — visual correlation is a prompt to inspect a trace or log, never proof of causation; deploy events belong as global vertical annotations across all panels.</li>
  <li>Wire the 3-click path in strict priority order: <code>traceId</code>+<code>requestId</code> in every log → alert dashboard links → Loki derived fields (32-hex regex) → histogram exemplars.</li>
  <li>Run a 2-minute monthly link drill to catch silent breakages — especially 24h trace vs 30d metric retention mismatches and disabled <code>filterByTraceID</code> polluting <code>±5m</code> log windows with foreign requests.</li>
</ul>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The symptom-first monitoring philosophy behind Row 1 → Row 4 dashboard ordering and actionable observability.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/concepts/metric_types/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Prometheus Docs — Metric Types (Counters &amp; Histograms)</span><span class="lc-sub">Official reference on why counters must be wrapped in rate() and how cumulative histogram buckets compute quantiles.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/loki/latest/query/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Grafana Loki Docs — LogQL &amp; Trace Correlation</span><span class="lc-sub">How Loki filters log streams by traceId and extracts derived fields to jump cleanly between traces, logs, and errors.</span></span>
</a>
<a class="link-card" href="https://opentelemetry.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">✨</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry Documentation</span><span class="lc-sub">How W3C trace context, spans, and metric exemplars tie all observability pillars together under one traceId.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài thực hành · Bảng theo dõi người ta thật sự đọc</span>
<h2>Bảng theo dõi &amp; đường nối 3 cú bấm cho LabFlow: tách bảng phình to, vạch trần 6 đồ thị nói dối &amp; nối Chỉ số → Trace → Log → Lỗi</h2>
<p class="lead">Cứu một bảng theo dõi (dashboard) phình to không ai mở của LabFlow và sửa chuỗi liên kết bị đứt ngầm bằng thuần Node.js 22+ không cần cài thêm gói nào: tách một bảng "tất-cả-trong-một" 30 ngày thành đúng 3 bảng theo khán giả (<code>3am</code> 1 giờ / 4 ô số to, <code>investigate</code> 6 giờ / 12 ô xếp theo 4 hàng chẩn đoán, <code>planning</code> 30 ngày / 4 xu hướng), vạch trần và sửa trọn 6 kiểu đồ thị nói dối bằng phép tính thật trên dữ liệu LabFlow (trục y cắt cụt, lấy trung bình phân vị trên 7 ngày so với cộng ô trước bằng <code>histogram_quantile</code>, vẽ thẳng counter so với <code>rate()</code>, thiếu mẫu số, khoảng trống hết giờ quét so với <code>up</code>, chữ <code>Mean</code> nấp trong chú giải, và bẫy tương quan giả hai trục), rồi nối trọn con đường 3 cú bấm trong 60 giây (<code>Chỉ số → Trace → Log → Sentry → Người dùng</code>) kèm kiểm chứng HTTP sống trên <code>127.0.0.1:19534–19536</code>.</p>

<h3>🎬 Bối cảnh</h3>
<p>Một tuần sau khi sửa xong hệ thống cảnh báo SLO ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-9">Lab 9</a>, chuông điện thoại <code>ErrorBudgetBurningFast</code> (tốc độ đốt <code>14,4×</code>) gọi bạn dậy giữa tuần cao điểm đặt phòng thi của <strong>LabFlow</strong> (hệ thống đặt phòng lab và mượn thiết bị đồ án SWP391 chạy kiến trúc giống hệt <code>cuongthai.com</code>: Cloudflare → <code>nginx</code> → Docker Compose trên VPS 6 GB RAM gồm Express/Node, PostgreSQL qua Prisma, Redis và cổng gọi LLM cho tuyến <code>POST /api/v1/notes</code>). Độ trễ <code>p99</code> trên <code>/api/v1/notes</code> đã vọt lên <code>4.000 ms</code> và tỉ lệ lỗi <code>5xx</code> chạm <code>3,0%</code>.</p>
<p>Bạn bấm vào đường dẫn trong cảnh báo — và đụng ngay ba tai nạn kinh điển của Chương 10:</p>
<ol>
  <li><strong>Một cái "bảng tổng" phình to bị bỏ hoang:</strong> qua chín tháng, mỗi lần có sự cố lại có người thêm vài ô mà chẳng ai bao giờ xoá. Hiện tại <code>configs/dashboards.labflow.json</code> chỉ có đúng một bảng <code>30d</code> trộn lẫn số liệu 3 giờ sáng, counter vẽ thô, xu hướng đĩa 30 ngày, một ô deploy đứng riêng, đồ thị trang trí <code>nodejs_heap_space_size_*</code>, và một ô hồi cố từ sự cố ngày 12/08. Giữa lúc sự cố không ai mở nó ra — mọi người tự gõ PromQL tay cho nhanh.</li>
  <li><strong>Sáu đồ thị nói dối từ 100% dữ liệu đúng:</strong> trục y tự co giãn biến cú ngoe nguẩy <code>0,40% → 0,44%</code> thành vách đá dựng đứng; thu phóng 7 ngày lấy trung bình <code>p99</code> từng giờ làm cú sự cố <code>4.000 ms</code> teo xuống còn <code>439,7 ms</code>; <code>http_requests_total</code> vẽ thô thành đường đi lên vô dụng; ô <code>"47 lỗi/phút"</code> giấu sạch mẫu số (ở <code>5.000 req/phút</code> là <code>0,94%</code> bình thường, còn ở <code>60 req/phút</code> là <code>78,33%</code> cháy trang!); một khoảng trống do hết giờ quét Prometheus trông y như mất lưu lượng vì thiếu ô <code>up{job="labflow-backend"}</code>; chú giải mặc định in <code>Mean</code> (<code>525,8 ms</code>) ngay dưới đỉnh gai <code>4.000 ms</code>; và một ô hai trục ghép bộ nhớ RSS với độ trễ <code>p99</code> (hệ số tương quan Pearson <code>r = 0,8774</code>), dụ bạn mất cả tiếng đi tìm rò rỉ bộ nhớ trong khi thủ phạm thật nằm ở Hàng 3 (<code>llm-gateway.internal</code> treo <code>30.002 ms</code>).</li>
  <li><strong>Chuỗi 3 cú bấm đứt trong im lặng:</strong> histogram không gắn exemplar (nên Bấm 1 chết hẳn); cấu hình <code>tracesToLogs</code> của Tempo để <code>spanStartTimeShift: "0m"</code> và <code>filterByTraceID: false</code> (vừa bỏ sót dòng log <code>llm_request_prepared</code> quan trọng ngay trước span, vừa kéo nhầm log của request khác vào làm "bằng chứng giả"!); regex trường dẫn xuất (<code>derivedFields</code>) của Loki chỉ bắt 16 ký tự hex thay vì đủ 32 ký tự của <code>sentryEventId</code>; và không có bài kiểm định kỳ hằng tháng để phân biệt một exemplar cũ <code>30 giờ</code> (lệch thời hạn lưu: trace giữ 24 giờ vs chỉ số giữ 30 ngày) với lỗi "không được lấy mẫu".</li>
</ol>
<p>Hãy giữ ba liên tưởng đời thường này trong đầu suốt bài lab:</p>
<ul>
  <li><strong>Ba bảng theo dõi = ba góc nhìn của một chiếc xe:</strong> <strong>bảng 3 giờ sáng</strong> là 4 đèn báo trên táp-lô (động cơ, nhớt, bình, xăng — liếc 1 cái biết đỏ hay xanh); <strong>bảng điều tra</strong> là máy đọc lỗi OBD-II của thợ xếp từ triệu chứng xuống từng cụm máy; <strong>bảng hoạch định</strong> là sổ bảo dưỡng hằng năm (chẳng ai lật sổ bảo dưỡng khi nắp capo đang bốc khói!).</li>
  <li><strong>Đồ thị nói dối = góc chụp ảnh đánh lừa:</strong> trục y cắt cụt là chụp cận cảnh biến vũng nước thành biển lũ; lấy trung bình <code>p99</code> 7 ngày là lấy trung bình 165 giờ nắng đẹp với 3 giờ bão cấp 12 rồi bảo "tuần này gió mát"; vẽ thẳng counter là nhìn tổng công-tơ-mét suốt đời xe thay vì kim tốc độ km/h; đọc khoảng trống mà không xem <code>up</code> giống như thấy màn hình camera tối đen rồi kết luận hành lang vắng tanh — trong khi thật ra dây nguồn camera bị tuột!</li>
  <li><strong>Chuỗi 3 cú bấm = mã vận đơn trên kiện hàng:</strong> <strong>exemplar</strong> (điểm mẫu đính kèm) là mã vận đơn dán ngay lên chấm đỏ của đồ thị độ trễ; quét nó (Bấm 1) ra ngay băng chuyền từng chặng (<strong>biểu đồ thác trace</strong>); Bấm 2 mở phiếu đóng gói (<strong>log</strong> trong cửa sổ <code>±5 phút</code> lọc chặt theo <code>traceId</code>); Bấm 3 mở hồ sơ bồi thường (<strong>vấn đề Sentry</strong>) và gọi đúng tên khách hàng bị ảnh hưởng (<code>requestId</code> / <code>userId</code>).</li>
</ul>
<div class="callout danger">
  <p><strong>Góc bảo mật &amp; kẻ xấu — ba cách bảng theo dõi và đường nối làm ẩu biến thành rủi ro:</strong> (1) <strong>Mở trần giao diện quan sát ra Internet:</strong> phơi Grafana, Prometheus, Tempo hay Loki trực tiếp trên cổng công khai của VPS sẽ làm lộ lưu lượng thật, tên host nội bộ, độ dài prompt AI và stack trace lỗi — luôn khoá chúng vào <code>127.0.0.1</code> / mạng Docker nội bộ sau VPN hoặc đăng nhập SSO. (2) <strong>Giả mạo header correlation từ bên ngoài:</strong> nếu <code>nginx</code> tin mù header <code>traceparent</code> hoặc <code>x-request-id</code> do client gửi lên mà không kiểm chuẩn 32 ký tự hex hay ghi đè ở rìa, kẻ tấn công có thể bơm ID trùng để làm nhiễu màn hình log 3 cú bấm đúng lúc đang tấn công. (3) <strong>Regex / URL thiếu chặt trong <code>derivedFields</code> của Loki:</strong> bắt nhóm quá rộng (như <code>(.*)</code>) trên trường log người dùng tác động được có thể sinh đường dẫn độc hại hoặc chuyển hướng mở khi kỹ sư trực ca bấm nhầm — luôn khoá mẫu hex chặt <code>([a-f0-9]{32})</code> và cố định tên miền Sentry/Tempo đáng tin.</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 90–120 phút (Nhiệm vụ 1–3 cho thiết kế theo khán giả và trọn 6 đồ thị nói dối; Nhiệm vụ 4–6 cho đường nối 3 cú bấm, phiếu vận hành và diễn tập HTTP sống). Lab này luyện trực tiếp toàn bộ 3 bài của Chương 10: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">10.1 Cái bảng này dành cho ai?</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-2-do-thi-noi-doi">10.2 Những đồ thị nói dối</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">10.3 Từ bảng theo dõi tới nguyên nhân trong ba cú bấm</a>. Đồng thời nối trực tiếp về <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">3.2 (ngữ cảnh AsyncLocalStorage)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">4.2 (trung bình che đuôi)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 (ô histogram)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-4-be-va-handle">5.4 (db_pool_waiting)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-5-bat-het-len">5.5 (hết giờ quét &amp; ~21 chuỗi cần lờ đi)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">6.4 (biểu đồ thác Hình 4)</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-4-release-va-noi-lai">7.4 (4 dòng nối bốn trụ cột)</a>; xem thêm ở khoá liên quan <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-5-opentelemetry-trace">Node.js 15.5</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Đọc &amp; Làm chủ Log 15.2</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Gỡ lỗi có phương pháp 10.4</a>. Quy trình 5 phút chẩn đoán sự cố sẽ học tiếp ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-1-nam-phut-dau">Chương 11</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Tách 3 bảng khán giả</span><span class="lz-d">Tách bảng tổng phình to thành <code>3am</code> (4 số to, <code>1h</code>), <code>investigate</code> (12 ô, 4 hàng, <code>6h</code>) và <code>planning</code> (<code>30d</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Phá Nói dối 1–4</span><span class="lz-d">Chứng minh <code>yMin=0</code>, cộng ô trước cho <code>histogram_quantile</code>, <code>rate()</code> + reset counter, và mẫu số tỉ lệ lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Phá Nói dối 5–6</span><span class="lz-d">Đọc khoảng trống bằng <code>up</code>, diệt chữ <code>Mean</code> ẩn trong chú giải, và bác bỏ tương quan giả hai trục RSS + độ trễ.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Nối dây 3 cú bấm</span><span class="lz-d">Gắn exemplar OpenMetrics, sửa Tempo <code>±5m</code> + <code>filterByTraceID</code>, sửa regex 32-hex Loki, chạy kiểm tra lệch lưu trữ.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Phiếu vận hành</span><span class="lz-d">Hoàn thành đủ 8 mục trong <code>phieu-bang-theo-doi.md</code> kèm PromQL LabFlow và chấm đạt <code>8/8</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Diễn tập HTTP sống</span><span class="lz-d">Chạy trọn đường 3 cú bấm 60 giây &amp; bài kiểm hằng tháng qua HTTP thật trên <code>127.0.0.1:19534–19536</code>.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Hàng 1 · Triệu chứng</span><span class="lz-v">Thứ người dùng thấy trước: tốc độ request (<code>rate()</code>), tỉ lệ lỗi theo mã (đủ mẫu số), độ trễ <code>p50/p95/p99</code> + <strong>chấm exemplar Bấm 1</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Hàng 2 · Tiến trình này</span><span class="lz-v">Nội tại Node.js (Chương 5): <code>p99</code> trễ vòng lặp sự kiện, RSS so với hạn mức <code>512 MB</code>, tần suất major GC — khoanh vùng tiến trình.</span></div>
  <div class="lz-layer"><span class="lz-k">Hàng 3 · Phụ thuộc</span><span class="lz-v">Thứ nó đang chờ: bể DB <code>active/idle/waiting</code>, <code>p99</code> truy vấn DB, gọi ra ngoài theo host, cộng ô <code>up{job="labflow-backend"}</code> kiểm độ tin cậy.</span></div>
  <div class="lz-layer"><span class="lz-k">Hàng 4 · Ngữ cảnh &amp; 3 cú bấm</span><span class="lz-v"><strong>Chú thích deploy</strong> cắt dọc mọi hàng + khởi động lại / tỉ lệ log lỗi → <strong>Bấm 1</strong> (Exemplar → Tempo) → <strong>Bấm 2</strong> (Tempo → Loki <code>±5m</code> + <code>traceId</code>) → <strong>Bấm 3</strong> (Loki → Sentry → Người dùng).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi kiểm toán và tách được một bảng theo dõi phình to thành 3 bảng theo đúng khán giả (<code>3am</code> / <code>investigate</code> / <code>planning</code>) với khoảng thời gian chuẩn (<code>1h</code> / <code>6h</code> / <code>30d</code>), bố cục 4 hàng chẩn đoán, chú thích deploy toàn bảng, tiêu đề dạng câu hỏi và câu biện minh đạt chuẩn cho từng ô.</li>
  <li>Tôi phát hiện và sửa được đủ 6 lời nói dối của đồ thị trên dữ liệu thật: trục y cắt cụt (<code>yMin=0</code>), lấy trung bình phân vị ở tầm nhìn dài (<code>histogram_quantile</code> dùng <code>&#36;__rate_interval</code>), counter vẽ thô (<code>rate()</code> có xử lý reset), thiếu mẫu số, khoảng trống hết giờ quét (<code>up</code>), chú giải <code>Mean</code> ẩn (đổi sang <code>Max</code>/<code>Last</code>), và bẫy tương quan giả hai trục.</li>
  <li>Tôi gắn được exemplar định dạng OpenMetrics vào histogram, cấu hình đúng Tempo <code>tracesToLogs</code> (<code>±5m</code> + <code>filterByTraceID: true</code>) và Loki <code>derivedFields</code> (regex 32 ký tự hex cho <code>sentryEventId</code> + <code>traceId</code>), áp đúng thứ tự nối dây 4 bước và chạy bài kiểm 2 phút hằng tháng bắt lệch thời hạn lưu (trace 24h vs chỉ số 30 ngày).</li>
  <li>Tôi tự kiểm chứng sống trọn chuỗi 3 cú bấm qua HTTP giữa Mini-Prometheus, Mini-Tempo/Loki và Mini-Sentry trên <code>127.0.0.1:19534–19536</code>.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt khi (toàn bộ lab):</strong></p>
  <ul>
    <li>Cả sáu script kiểm tra (<code>01</code> đến <code>05</code> và <code>serve-three-clicks-demo.mjs</code>) thoát mã <code>0</code> mà không sửa bất kỳ script kiểm hay tệp nào trong <code>data/</code>.</li>
    <li><code>01-audience-and-layout.mjs</code> in <code>TASK 1 AUDIT : PASS</code> (3 khán giả, <code>violations=0</code>, bẫy chống hardcode bắt được <code>&gt;= 6</code> lỗi, và cả hai bẫy <code>yMin=0</code> lẫn <code>threshold-line</code> đều <code>OK</code>).</li>
    <li><code>02-lying-charts-part1.mjs</code> in <code>TASK 2 AUDIT : PASS</code> (trục y <code>FLAT_NOISE</code>, 7 ngày tính sai <code>439.7ms</code> so với cộng ô đúng <code>2690.5ms</code>, counter <code>rate()</code> + reset tại <code>10:25</code>, mẫu số <code>0.94%</code> so với <code>78.33%</code>).</li>
    <li><code>03-lying-charts-part2.mjs</code> in <code>TASK 3 AUDIT : PASS</code> (chẩn đoán đủ 3 ca khoảng trống bằng <code>up</code>, bắt chú giải <code>Mean</code> so với <code>['max','last']</code>, bác bỏ hai trục <code>pearsonR=0.8774</code>).</li>
    <li><code>04-three-clicks-and-links.mjs</code> in <code>TASK 4 AUDIT : PASS</code> (phát 3 exemplar OpenMetrics, Bấm 1 → <code>outbound.llm_gateway</code> <code>99.4%</code>, Bấm 2 → <code>matched=2 foreign=0 preSpanContext=true</code> so với rò <code>foreignLogs=2</code> khi tắt lọc, Bấm 3 → <code>LABFLOW-418</code> &amp; <code>usr-cuong-se1801</code>, exemplar cũ 30h gắn nhãn <code>RETENTION_MISMATCH_EMPTY_TRACE</code>).</li>
    <li><code>05-dashboard-sheet-audit.mjs</code> in <code>DASHBOARD SHEET SCORE: 8/8</code> và <code>TASK 5 AUDIT : PASS</code>.</li>
    <li><code>serve-three-clicks-demo.mjs</code> in <code>TASK 6 AUDIT : PASS</code> qua trọn 4 pha HTTP sống trên <code>127.0.0.1:19534–19536</code>.</li>
  </ul>
</div>
<h4>Sản phẩm cần hoàn thiện (Các tệp bạn sửa)</h4>
<ul>
  <li>Năm tệp bạn chỉnh sửa trong <code>obs-lab-10/</code>: <code>configs/dashboards.labflow.json</code>, <code>configs/datasources.labflow.json</code>, <code>lib/dashboard-kit.mjs</code>, <code>lib/three-clicks-kit.mjs</code> và <code>phieu-bang-theo-doi.md</code> (giữ nguyên <code>data/*.json</code> và cả 6 script kiểm).</li>
  <li>Output terminal chứng minh đạt từ <code>TASK 1 AUDIT : PASS</code> tới <code>TASK 6 AUDIT : PASS</code>.</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ trên macOS, Linux hoặc Windows (Git Bash / WSL). Không cần <code>npm install</code>, không cần Docker — mọi script đều chạy bằng module tích hợp sẵn của Node.js (<code>node:fs</code>, <code>node:http</code>, <code>node:path</code>, <code>node:url</code>, <code>fetch</code>, <code>AbortSignal.timeout</code>). Nhiệm vụ 1–5 không mở cổng mạng; Nhiệm vụ 6 chỉ mở 3 server cục bộ tạm thời trên <code>127.0.0.1:19534–19536</code> và tự tắt gọn trong chưa tới 1 giây.</p>
<p class="note-ct"><strong>Ghi chú phép đo &amp; tính xác định:</strong> mọi khối <code>.out</code> bên dưới đều được chụp nguyên văn từ lần chạy thật trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong>). Vì cả 6 nhiệm vụ chạy trên bộ dữ liệu JSON xác định và trao đổi HTTP cục bộ không phụ thuộc đồng hồ thật, output trên máy bạn (macOS/Linux/Windows) sẽ khớp từng dòng. Các đoạn PromQL và <code>prom-client</code> ở Nhiệm vụ 2 và 4 là mẫu tham khảo để bạn mang lên VPS thật (bước này không chạy được trên máy soạn — cần Prometheus/Grafana thật, nên không kèm <code>.out</code>).</p>
<p>Kiểm tra phiên bản Node.js trước:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cấu trúc thư mục làm việc <code>obs-lab-10/</code>:</p>
<pre><code class="language-text">obs-lab-10/
├── configs/
│   ├── dashboards.labflow.json        # ĐANG HỎNG: bảng tổng 30 ngày phình to trộn lẫn mọi thứ
│   └── datasources.labflow.json       # ĐANG HỎNG: filterByTraceID=false, dịch giờ 0m, regex 16-hex, sai thứ tự nối
├── data/
│   ├── lying-charts.json              # Dữ liệu Nói dối 1-4 (trục y, ô 168h, reset counter, mẫu số)
│   ├── trust-and-legends.json         # Dữ liệu Nói dối 5-6 &amp; bẫy hai trục RSS + độ trễ
│   └── incident-pillars.json          # Dữ liệu 4 trụ cột sự cố /api/v1/notes (cổng LLM treo 30.002 ms)
├── lib/
│   ├── dashboard-kit.mjs              # Thư viện khởi đầu có sẵn BUG &amp; TODO (Nhiệm vụ 1-3)
│   └── three-clicks-kit.mjs           # Thư viện khởi đầu có sẵn BUG &amp; TODO (Nhiệm vụ 4 &amp; 6)
├── phieu-bang-theo-doi.md             # Phiếu vận hành Chương 10 gồm 8 mục (Nhiệm vụ 5)
├── 01-audience-and-layout.mjs         # Script kiểm Nhiệm vụ 1
├── 02-lying-charts-part1.mjs          # Script kiểm Nhiệm vụ 2 (Nói dối 1-4)
├── 03-lying-charts-part2.mjs          # Script kiểm Nhiệm vụ 3 (Nói dối 5-6 &amp; hai trục)
├── 04-three-clicks-and-links.mjs      # Script kiểm Nhiệm vụ 4 (3 cú bấm &amp; bài kiểm hằng tháng)
├── 05-dashboard-sheet-audit.mjs       # Script chấm phiếu Nhiệm vụ 5 (8/8)
└── serve-three-clicks-demo.mjs        # Script diễn tập HTTP sống Nhiệm vụ 6 (:19534-19536)</code></pre>
<p><strong>Dựng trọn bộ khởi đầu</strong> bằng cách chép và chạy đúng một khối lệnh bên dưới trong terminal. Mọi tệp cấu hình hỏng, dữ liệu mẫu, thư viện có <code>TODO</code>, phiếu vận hành và script tự kiểm đều nằm gọn bên trong:</p>
<pre><code class="language-bash">mkdir -p obs-lab-10/configs obs-lab-10/data obs-lab-10/lib

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/configs/dashboards.labflow.json
{
  "service": "labflow",
  "dashboards": [
    {
      "id": "labflow-master-all-in-one",
      "title": "LabFlow Master Dashboard (Everything)",
      "audience": "everyone",
      "defaultTimeRange": "30d",
      "deployAnnotations": false,
      "panels": [
        { "id": "p01", "row": 1, "title": "http_requests_total", "type": "timeseries", "unit": "count", "query": "http_requests_total", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "copied from starter template" },
        { "id": "p02", "row": 1, "title": "http_errors_5xx_count", "type": "timeseries", "unit": "errors/min", "query": "increase(http_requests_total{code=~&#92;"5..&#92;"}[1m])", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "to see errors" },
        { "id": "p03", "row": 1, "title": "http_request_duration_seconds", "type": "timeseries", "unit": "ms", "query": "avg_over_time(http_p99_ms[5m])", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "latency chart" },
        { "id": "p04", "row": 1, "title": "rss_bytes_and_latency_dual", "type": "timeseries", "unit": "bytes+ms", "dualAxis": true, "query": "process_resident_memory_bytes ; http_p99_ms", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "put memory and latency together to spot leaks" },
        { "id": "p05", "row": 2, "title": "nodejs_heap_space_size_used_bytes", "type": "timeseries", "unit": "bytes", "query": "nodejs_heap_space_size_used_bytes", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "it was available in /metrics" },
        { "id": "p06", "row": 2, "title": "nodejs_heap_space_size_available_bytes", "type": "timeseries", "unit": "bytes", "query": "nodejs_heap_space_size_available_bytes", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "looks useful" },
        { "id": "p07", "row": 2, "title": "process_cpu_user_seconds_total", "type": "timeseries", "unit": "seconds", "query": "process_cpu_user_seconds_total", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "raw counter" },
        { "id": "p08", "row": 2, "title": "deploys_panel", "type": "timeseries", "unit": "count", "query": "changes(labflow_build_info[5m])", "yMin": 0, "legendCalcs": ["last"], "threshold": null, "justification": "separate panel for deploys" },
        { "id": "p09", "row": 3, "title": "redis_queue_depth_incident_aug_12", "type": "timeseries", "unit": "count", "query": "labflow_pdf_queue_depth", "yMin": 0, "legendCalcs": ["mean"], "threshold": null, "justification": "added after Aug 12 incident because we eventually found it there" },
        { "id": "p10", "row": 3, "title": "db_pool_connections", "type": "timeseries", "unit": "count", "query": "db_pool_connections", "yMin": 0, "legendCalcs": ["mean"], "threshold": null, "justification": "db pool" },
        { "id": "p11", "row": 3, "title": "node_disk_30d_growth", "type": "timeseries", "unit": "GB", "query": "node_filesystem_avail_bytes", "yMin": null, "legendCalcs": ["mean"], "threshold": null, "justification": "30-day capacity planning" },
        { "id": "p12", "row": 3, "title": "slo_budget_30d_sparkline", "type": "timeseries", "unit": "min", "query": "labflow_slo_budget_remaining_minutes", "yMin": 0, "legendCalcs": ["mean"], "threshold": 0, "justification": "for 3am and monthly review" }
      ]
    }
  ]
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/configs/datasources.labflow.json
{
  "service": "labflow",
  "retention": {
    "metricsDays": 30,
    "tracesHours": 24,
    "logsDays": 14
  },
  "tempo": {
    "uid": "tempo",
    "tracesToLogs": {
      "datasourceUid": "loki",
      "tags": [],
      "spanStartTimeShift": "0m",
      "spanEndTimeShift": "0m",
      "filterByTraceID": false
    }
  },
  "loki": {
    "uid": "loki",
    "derivedFields": [
      {
        "name": "sentryEventId",
        "regex": "&#92;"sentryEventId&#92;":&#92;"([a-f0-9]{16})&#92;"",
        "url": "https://sentry.io/organizations/labflow/issues/?query=id:&#36;{__value.raw}"
      }
    ]
  },
  "wiringOrder": [
    "exemplars",
    "derived_fields",
    "alert_dashboard_link",
    "log_trace_and_request_id"
  ]
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/data/lying-charts.json
{
  "yAxisErrorSeries": {
    "metric": "error_rate_pct",
    "unit": "percent",
    "maxScale": 100,
    "points": [0.40, 0.41, 0.43, 0.42, 0.44, 0.41, 0.40]
  },
  "quantile7d": {
    "route": "/api/v1/notes",
    "sloMs": 1000,
    "bucketsLeSec": [0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 4.0, 10.0, "+Inf"],
    "hourlyGroups": [
      {
        "label": "normal-hours",
        "hours": 165,
        "cumulativeBucketsPerHour": [70, 88, 98, 100, 100, 100, 100, 100, 100]
      },
      {
        "label": "incident-peak-hours",
        "hours": 3,
        "cumulativeBucketsPerHour": [60, 90, 110, 120, 130, 135, 198, 200, 200]
      }
    ]
  },
  "rawCounterSamples": {
    "metric": "http_requests_total",
    "stepSec": 300,
    "samples": [
      { "t": "10:00", "value": 10000, "note": "baseline 10 req/s" },
      { "t": "10:05", "value": 13000, "note": "10 req/s (+3000 in 300s)" },
      { "t": "10:10", "value": 19000, "note": "traffic DOUBLED to 20 req/s (+6000)" },
      { "t": "10:15", "value": 22000, "note": "traffic HALVED back to 10 req/s (+3000)" },
      { "t": "10:20", "value": 23500, "note": "traffic dropped to 5 req/s (+1500)" },
      { "t": "10:25", "value": 2400,  "note": "container restarted mid-window -&gt; counter reset -&gt; 8 req/s" }
    ]
  },
  "denominatorScenarios": [
    {
      "name": "tuesday-peak",
      "errorsPerMin": 47,
      "requestsPerMin": 5000
    },
    {
      "name": "night-outage",
      "errorsPerMin": 47,
      "requestsPerMin": 60
    }
  ]
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/data/trust-and-legends.json
{
  "gapCases": [
    {
      "id": "gap-scrape-timeout",
      "window": "14:05-14:08",
      "requestRate": null,
      "up": 0,
      "scrapeTimedOut": true,
      "containerRestarted": false
    },
    {
      "id": "gap-container-restart",
      "window": "14:15-14:16",
      "requestRate": null,
      "up": 0,
      "scrapeTimedOut": false,
      "containerRestarted": true
    },
    {
      "id": "gap-real-zero-traffic",
      "window": "02:14-02:20",
      "requestRate": 0,
      "up": 1,
      "scrapeTimedOut": false,
      "containerRestarted": false
    }
  ],
  "lesson42Distribution": {
    "p50Ms": 15.2,
    "p95Ms": 21.7,
    "p99Ms": 989.4,
    "meanMs": 39.5
  },
  "p99TimeSeriesMs": [210, 210, 210, 210, 210, 210, 210, 210, 210, 210, 210, 4000],
  "dualAxisPanel": {
    "title": "rss_bytes_and_latency_dual",
    "leftMetric": "process_resident_memory_bytes",
    "leftUnit": "MB",
    "rightMetric": "http_request_duration_p99_ms",
    "rightUnit": "ms",
    "rssMb": [240, 252, 265, 278, 290, 305, 318, 330],
    "p99Ms": [190, 240, 310, 480, 720, 1250, 2400, 4000],
    "trueRootCause": "outbound LLM gateway slowed to 30002ms while concurrent requests buffered in flight"
  }
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/data/incident-pillars.json
{
  "incident": {
    "alertName": "ErrorBudgetBurningFast",
    "burnRate": 14.4,
    "route": "/api/v1/notes",
    "method": "POST",
    "timestampIso": "2026-09-14T14:07:32.000Z",
    "dashboard3am": {
      "isAlive": true,
      "externalRegionsPassing": 2,
      "errorRate5mPct": 3.0,
      "p99Latency5mMs": 4000,
      "budgetRemainingMin": 38,
      "budgetTotalMin": 43
    },
    "dashboardInvestigate": {
      "row1Symptoms": { "reqPerSec": 18.4, "errorRate5xxPct": 3.0, "p50Ms": 18, "p95Ms": 95, "p99Ms": 4000 },
      "row2Process": { "eventLoopLagP99Ms": 12, "rssMb": 284, "rssLimitMb": 512, "majorGcPerMin": 0.4 },
      "row3Dependencies": { "dbPoolActive": 3, "dbPoolIdle": 7, "dbPoolWaiting": 0, "dbQueryP99Ms": 14, "outboundGatewayP99Ms": 30002, "up": 1 },
      "row4Context": { "lastDeployRelease": "labflow@2026.09.14-a1b2", "restarts1h": 0, "logErrorPerMin": 33 }
    }
  },
  "observations": [
    { "method": "POST", "route": "/api/v1/notes", "durationSec": 0.042, "traceId": "11111111111111111111111111111111", "tsSec": 1789394810.1 },
    { "method": "POST", "route": "/api/v1/notes", "durationSec": 0.185, "traceId": "22222222222222222222222222222222", "tsSec": 1789394825.4 },
    { "method": "POST", "route": "/api/v1/notes", "durationSec": 30.184, "traceId": "4bf92f3577b34da6a3ce929d0e0e4736", "tsSec": 1789394852.0 }
  ],
  "traces": {
    "4bf92f3577b34da6a3ce929d0e0e4736": {
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
      "ageHours": 0.5,
      "service": "labflow-backend",
      "rootStartMs": 1789394821816,
      "rootEndMs": 1789394852000,
      "totalDurationMs": 30184,
      "spans": [
        { "spanId": "sp-root", "parentSpanId": null, "name": "POST /api/v1/notes", "kind": "SERVER", "startMs": 1789394821816, "durationMs": 30184 },
        { "spanId": "sp-auth", "parentSpanId": "sp-root", "name": "auth.verifyJwt", "kind": "INTERNAL", "startMs": 1789394821820, "durationMs": 6 },
        { "spanId": "sp-db",   "parentSpanId": "sp-root", "name": "prisma.note.findMany", "kind": "CLIENT", "startMs": 1789394821830, "durationMs": 14 },
        { "spanId": "sp-llm",  "parentSpanId": "sp-root", "name": "outbound.llm_gateway", "kind": "CLIENT", "startMs": 1789394821998, "durationMs": 30002 }
      ]
    },
    "deadbeef000000000000000000000030": {
      "traceId": "deadbeef000000000000000000000030",
      "ageHours": 30,
      "service": "labflow-backend",
      "rootStartMs": 1789286821816,
      "rootEndMs": 1789286823216,
      "totalDurationMs": 1400,
      "spans": [
        { "spanId": "sp-stale-root", "parentSpanId": null, "name": "POST /api/v1/notes", "kind": "SERVER", "startMs": 1789286821816, "durationMs": 1400 },
        { "spanId": "sp-stale-llm",  "parentSpanId": "sp-stale-root", "name": "outbound.llm_gateway", "kind": "CLIENT", "startMs": 1789286821860, "durationMs": 1310 }
      ]
    }
  },
  "logs": [
    {
      "tsMs": 1789394760000,
      "container": "labflow-backend",
      "level": "warn",
      "msg": "redis cache miss on /api/v1/rooms",
      "traceId": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "requestId": "req-other-991",
      "userId": "usr-other-09"
    },
    {
      "tsMs": 1789394820800,
      "container": "labflow-backend",
      "level": "info",
      "msg": "llm_request_prepared",
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
      "requestId": "req-lf-88412",
      "userId": "usr-cuong-se1801",
      "model": "gpt-reasoning-v2",
      "charCount": 48200
    },
    {
      "tsMs": 1789394840000,
      "container": "labflow-backend",
      "level": "error",
      "msg": "validation failed on booking date",
      "traceId": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "requestId": "req-other-992",
      "userId": "usr-other-14"
    },
    {
      "tsMs": 1789394852000,
      "container": "labflow-backend",
      "level": "error",
      "msg": "outbound.llm_gateway timeout",
      "host": "llm-gateway.internal",
      "durationMs": 30002,
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
      "requestId": "req-lf-88412",
      "userId": "usr-cuong-se1801",
      "sentryEventId": "9f86d081884c7d659a2feaa0c55ad015"
    }
  ],
  "sentryIssues": {
    "9f86d081884c7d659a2feaa0c55ad015": {
      "issueId": "LABFLOW-418",
      "sentryEventId": "9f86d081884c7d659a2feaa0c55ad015",
      "title": "UpstreamTimeoutError: llm-gateway.internal exceeded 30000ms",
      "release": "labflow@2026.09.14-a1b2",
      "firstSeen": "2026-09-14T14:02:11Z",
      "affectedUsers": 14,
      "requestId": "req-lf-88412",
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
      "userId": "usr-cuong-se1801",
      "topFrame": "src/services/notesAi.service.ts:84:15"
    }
  },
  "staleExemplarSample": {
    "traceId": "deadbeef000000000000000000000030",
    "ageHours": 30,
    "metric": "http_request_duration_seconds_bucket"
  }
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/lib/dashboard-kit.mjs
// Starter library for Tasks 1, 2, and 3 (contains intentional BUGs / TODOs)

// ─── TASK 1: Audience-first dashboard portfolio &amp; panel justification (Lesson 10.1) ───

export function expectedWindowForAudience(audience) {
  // TODO (Task 1): Map each audience to its strict time range:
  // '3am' -&gt; '1h', 'investigate' -&gt; '6h', 'planning' -&gt; '30d'
  return '30d'; // BUG: forces 30d everywhere
}

export function validatePanelJustification(justification) {
  // TODO (Task 1): A panel earns its place only if justification is a concrete
  // "I add &lt;X&gt; so when &lt;situation&gt;, I distinguish &lt;cause A&gt; from &lt;cause B&gt;"
  // (VI: "Tôi thêm ... để khi ..., tôi phân biệt ... với ..." OR EN: "distinguish ... from ...")
  // Reject vague/decorative reasons ("available", "looks useful", "hindsight", "copied").
  return { valid: true, reason: 'TODO' }; // BUG: accepts every panel
}

export function auditDashboardPortfolio(config) {
  // TODO (Task 1): Validate config.dashboards against Lesson 10.1 &amp; 10.2 layout rules:
  // 1. Must contain exactly 3 audiences: '3am', 'investigate', 'planning'.
  // 2. Audience time ranges must match expectedWindowForAudience().
  // 3. '3am': &lt;= 4 panels, all type === 'stat' (no timeseries/sparkline graphs).
  // 4. 'investigate': 12..15 panels, deployAnnotations === true (deploys NOT a separate panel),
  //    rows strictly ordered 1 (symptoms) -&gt; 2 (process) -&gt; 3 (dependencies) -&gt; 4 (context),
  //    must include an &#96;up&#96; scrape-health panel so gaps can be trusted.
  // 5. Across all panels (support both single &#96;query&#96; string and &#96;queries&#96; array):
  //    - No dualAxis / mixed-unit panels (unit must not contain '+')
  //    - No raw counters (query using *_total without rate( or increase()
  //    - No 'mean' in legendCalcs on latency/error panels
  //    - No decorative heap_space_size panels
  //    - Magnitude panels must pin yMin === 0 (Lesson 10.2, Lie 1) unless allowNonZeroYMin === true
  //    - Panels with an SLO/limit/health threshold (all '3am' panels, plus latency/error/lag/GC/
  //      RSS/pool/budget/disk/probe/up/uptime panels) must define a numeric &#96;threshold&#96; line (Layout Rule 2)
  //    - Every panel title states a question (ends with '?') rather than a raw metric name
  //    - Every panel passes validatePanelJustification()
  return {
    audiences: config.dashboards.map((d) =&gt; d.audience),
    violations: ['TODO: implement auditDashboardPortfolio()'],
  };
}

// ─── TASK 2: Lying charts — Lies 1, 2, 3, 4 (Lesson 10.2) ───

export function analyzeYAxisLie(series) {
  // TODO (Task 2 · Lie 1): Compare auto-scaled Y-axis (min=dataMin, max=dataMax)
  // vs explicit zero-based Y-axis (min=0, max=series.maxScale).
  // Compute dataMin, dataMax, delta, autoVisualSwingPct (= 100 when delta &gt; 0),
  // zeroBasedSwingPct (= (delta / series.maxScale) * 100),
  // and honestVerdict ('FLAT_NOISE' when zeroBasedSwingPct &lt; 1 else 'REAL_SPIKE').
  return {
    dataMin: 0,
    dataMax: 0,
    delta: 0,
    autoVisualSwingPct: 0,
    zeroBasedSwingPct: 0,
    honestVerdict: 'TODO',
  };
}

export function histogramQuantile(phi, bucketsLeSec, cumulativeCounts) {
  // TODO (Task 2 · Lie 2): Implement Prometheus-style linear interpolation
  // histogram_quantile(phi, buckets) from cumulative counts.
  // Return latency in milliseconds (rounded to 1 decimal or exact float).
  return 0; // BUG
}

export function compareQuantileAggregation(quantileData) {
  // TODO (Task 2 · Lie 2):
  // 1. Compute incident1hP99Ms from the incident-peak-hours bucket group.
  // 2. Compute normal1hP99Ms from the normal-hours bucket group.
  // 3. Compute wrongAveraged7dP99Ms = weighted mean of hourly p99s across all 168 hours.
  // 4. Compute rightPooled7dP99Ms = sum cumulative buckets across all 168 hours FIRST,
  //    then call histogramQuantile(0.99, ...) LAST (models "sum buckets first, quantile last"
  //    for a single 7-day window; on Grafana, $__rate_interval only widens each plotted
  //    point's rate() window to match plot step and scrape interval, not all 168 hours).
  // 5. Return both + shrinkRatio (incident1hP99Ms / wrongAveraged7dP99Ms)
  //    + breachesSloOnWrong (wrongAveraged7dP99Ms &gt; sloMs)
  //    + breachesSloOnRight (rightPooled7dP99Ms &gt; sloMs).
  return {
    normal1hP99Ms: 0,
    incident1hP99Ms: 0,
    wrongAveraged7dP99Ms: 0,
    rightPooled7dP99Ms: 0,
    shrinkRatio: 0,
    breachesSloOnWrong: false,
    breachesSloOnRight: false,
  };
}

export function computeCounterRate(counterData) {
  // TODO (Task 2 · Lie 3): Convert raw monotonic counter samples into per-second rate().
  // Handle counter reset (when curr.value &lt; prev.value, delta = curr.value, reset = true).
  // Return array of { t, rawValue, delta, ratePerSec, resetDetected }.
  return []; // BUG
}

export function evaluateDenominatorTrap(scenarios) {
  // TODO (Task 2 · Lie 4): For each scenario ({ name, errorsPerMin, requestsPerMin }),
  // compute errorRatePct = (errorsPerMin / requestsPerMin) * 100
  // and classify severity: &gt;= 5% -&gt; 'CRITICAL_OUTAGE', &gt;= 1% -&gt; 'WARNING', else 'NORMAL'.
  return scenarios.map((s) =&gt; ({
    ...s,
    errorRatePct: 0,
    severity: 'TODO',
  }));
}

// ─── TASK 3: Lying charts — Lies 5, 6 &amp; Dual-Axis Trap (Lesson 10.2) ───

export function diagnoseGapWithUp(gapCase) {
  // TODO (Task 3 · Lie 5): Use up{job="labflow-backend"} to distinguish:
  // - up === 0 &amp;&amp; scrapeTimedOut -&gt; 'SCRAPE_TIMEOUT_OUR_FAULT' (isTrafficZero: false)
  // - up === 0 &amp;&amp; containerRestarted -&gt; 'TARGET_RESTARTING_OUR_FAULT' (isTrafficZero: false)
  // - up === 1 &amp;&amp; requestRate === 0 -&gt; 'GENUINE_ZERO_TRAFFIC' (isTrafficZero: true)
  // - up === 1 &amp;&amp; requestRate &gt; 0 -&gt; 'HEALTHY_TRAFFIC' (isTrafficZero: false)
  return {
    id: gapCase.id,
    diagnosis: 'TODO',
    isTrafficZero: true, // BUG: naively assumes every gap means zero traffic
  };
}

export function auditLatencyLegend(p99SeriesMs, legendCalcs) {
  // TODO (Task 3 · Lie 6): Compute meanMs, maxMs, lastMs of p99SeriesMs.
  // Flag hasHiddenMean = legendCalcs.includes('mean') || !legendCalcs.includes('max') || !legendCalcs.includes('last').
  // Recommend ['max', 'last'].
  return {
    meanMs: 0,
    maxMs: 0,
    lastMs: 0,
    hasHiddenMean: false,
    recommendedLegendCalcs: ['mean'], // BUG
  };
}

export function detectSpuriousDualAxis(panel) {
  // TODO (Task 3 · Layout Rule 1 &amp; Trap): Compute Pearson correlation r between
  // panel.rssMb and panel.p99Ms, detect mixedUnits = panel.leftUnit !== panel.rightUnit,
  // and return { mixedUnits, pearsonR, correlationProvesCausation: false, recommendation }.
  return {
    mixedUnits: false,
    pearsonR: 0,
    correlationProvesCausation: true, // BUG: believes dual-axis correlation proves causation
    recommendation: 'TODO',
  };
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/lib/three-clicks-kit.mjs
// Starter library for Tasks 4 &amp; 6: 3-Click Correlation &amp; Link Health (Lesson 10.3)

export const HISTOGRAM_BUCKETS_SEC = [0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 35.0];

export function recordHistogramWithExemplars(observations, buckets = HISTOGRAM_BUCKETS_SEC) {
  // TODO (Task 4 · Click 1): Build cumulative histogram counts + sum + count
  // AND attach the latest exemplar { traceId, value, tsSec } to the FIRST matching bucket (dur &lt;= le)
  // so clicking a slow dot on the latency panel jumps straight to the slow trace.
  const bucketCounts = new Map(buckets.map((le) =&gt; [le, 0]));
  let infCount = 0;
  let sum = 0;
  for (const obs of observations) {
    sum += obs.durationSec;
    infCount++;
    for (const le of buckets) {
      if (obs.durationSec &lt;= le) bucketCounts.set(le, bucketCounts.get(le) + 1);
    }
  }
  return {
    bucketCounts,
    infCount,
    sum,
    exemplars: new Map(), // BUG: drops all exemplars!
  };
}

export function formatOpenMetricsWithExemplars(hist, labels = { method: 'POST', route: '/api/v1/notes' }) {
  // TODO (Task 4 · Click 1): Render OpenMetrics text lines including exemplar suffix:
  // http_request_duration_seconds_bucket{method="...",route="...",le="..."} &lt;count&gt; # {trace_id="&lt;id&gt;"} &lt;val&gt; &lt;ts&gt;
  const lines = [
    '# TYPE http_request_duration_seconds histogram',
    '# UNIT http_request_duration_seconds seconds',
  ];
  for (const [le, count] of hist.bucketCounts.entries()) {
    lines.push(&#96;http_request_duration_seconds_bucket{method="&#36;{labels.method}",route="&#36;{labels.route}",le="&#36;{le}"} &#36;{count}&#96;);
  }
  lines.push(&#96;http_request_duration_seconds_bucket{method="&#36;{labels.method}",route="&#36;{labels.route}",le="+Inf"} &#36;{hist.infCount}&#96;);
  lines.push(&#96;http_request_duration_seconds_sum{method="&#36;{labels.method}",route="&#36;{labels.route}"} &#36;{hist.sum.toFixed(3)}&#96;);
  lines.push(&#96;http_request_duration_seconds_count{method="&#36;{labels.method}",route="&#36;{labels.route}"} &#36;{hist.infCount}&#96;);
  lines.push('# EOF');
  return lines.join('&#92;n');
}

export function extractSlowestExemplarTraceId(openMetricsText) {
  // TODO (Task 4 · Click 1): Parse all &#96;# {trace_id="([a-f0-9]{32})"} &lt;val&gt; &lt;ts&gt;&#96; exemplar comments
  // and return the one with the largest observed &lt;val&gt; (the slow spike dot on the graph).
  return null; // BUG
}

export function parseDurationShiftMs(shiftStr) {
  // TODO (Task 4 · Click 2): Parse "-5m" -&gt; -300000, "5m" -&gt; 300000, "0m" -&gt; 0, "-30s" -&gt; -30000.
  return 0; // BUG
}

export function click2TraceToLogs(trace, allLogs, tracesToLogsConfig) {
  // TODO (Task 4 · Click 2): Query logs for &#96;trace&#96; using tracesToLogsConfig:
  // 1. Shift time window: [trace.rootStartMs + startShiftMs, trace.rootEndMs + endShiftMs].
  // 2. If tracesToLogsConfig.filterByTraceID is true, keep ONLY logs with log.traceId === trace.traceId.
  //    (If false, return all logs in the shifted window so callers can see the foreign-log pollution bug!)
  // 3. Sort ascending by tsMs and return { logs, foreignLogCount, hasPreSpanContext },
  //    where hasPreSpanContext is true if any matched log has
  //    log.traceId === trace.traceId &amp;&amp; log.tsMs &lt; trace.rootStartMs.
  return {
    logs: [],
    foreignLogCount: 0,
    hasPreSpanContext: false,
  };
}

export function click3LogToError(logLines, derivedFieldsConfig, sentryIssues) {
  // TODO (Task 4 · Click 3): Apply the &#96;sentryEventId&#96; derived field regex from derivedFieldsConfig
  // across &#96;logLines&#96; (serialized as JSON strings), extract the 32-hex sentryEventId,
  // resolve the grouped issue in &#96;sentryIssues&#96;, build &#96;linkUrl&#96; from the derived field's
  // &#96;url&#96; template by replacing &#96;&#36;{__value.raw}&#96; with &#96;sentryEventId&#96;,
  // and return { sentryEventId, issue, requestId, userId, linkUrl }.
  return {
    sentryEventId: null,
    issue: null,
    requestId: null,
    userId: null,
    linkUrl: null,
  };
}

export function auditDatasourcesAndLinkHealth(datasourcesConfig, exemplarSample) {
  // TODO (Task 4 · Wiring Priority + Monthly 2-Minute Silent-Breakage Drill):
  // Check:
  // 1. Tempo tracesToLogs: filterByTraceID === true, spanStartTimeShift === '-5m',
  //    spanEndTimeShift === '5m', tags includes service.name -&gt; container.
  // 2. Loki derivedFields: sentryEventId regex matches 32-hex chars, and traceId derived field exists.
  // 3. wiringOrder matches exact Lesson 10.3 priority:
  //    ['log_trace_and_request_id', 'alert_dashboard_link', 'derived_fields', 'exemplars'].
  // 4. Retention check on exemplarSample: if exemplarSample.ageHours &gt; retention.tracesHours (24h),
  //    classify exemplarStatus = 'RETENTION_MISMATCH_EMPTY_TRACE' (NOT 'NOT_SAMPLED'!), else 'OK'.
  return {
    configViolations: ['TODO: implement auditDatasourcesAndLinkHealth()'],
    wiringOrderOk: false,
    exemplarStatus: 'NOT_SAMPLED', // BUG: misdiagnoses retention expiry as not-sampled
  };
}
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/phieu-bang-theo-doi.md
# Phiếu thiết kế bảng theo dõi &amp; đường nối 3 cú bấm — LabFlow (Chương 10)

&gt; Hoàn thành đủ 8 mục bên dưới (Mục 1 đã điền mẫu). Chạy &#96;node 05-dashboard-sheet-audit.mjs&#96; để tự chấm (đạt khi &#96;8/8&#96;).

## 1. Khán giả &amp; khoảng thời gian (Bài 10.1 — mẫu đã điền sẵn)
- **3 bảng tách riêng theo khán giả và khoảng thời gian:**
  1. Bảng **3 giờ sáng** (&#96;1h&#96;): tối đa **4 ô** số to kèm ngưỡng màu, không vẽ sparkline, trả lời "có cần ra khỏi giường không?" (có sống không 2 vùng, tỉ lệ lỗi 5m, p99 5m, ngân sách SLO 30 ngày còn lại).
  2. Bảng **điều tra** (&#96;6h&#96;): **12–15 ô** vừa một màn hình không cuộn, trả lời "vấn đề nằm ở đâu?".
  3. Bảng **hoạch định** (&#96;30d&#96;): đọc hằng tháng bên tách cà phê, trả lời "cái gì đang đổi qua nhiều tuần?"; tuyệt đối không mở khi đang sự cố vì gai 4 giây bị nén còn 1 điểm ảnh.

## 2. Bố cục 4 hàng của bảng điều tra (Bài 10.1)
&lt;!-- TODO: Bốn hàng trên bảng điều tra xếp theo trình tự nào từ trên xuống, mỗi hàng thu hẹp loại nguyên nhân nào, và vì sao sự kiện deploy không nên nằm thành một ô rời bên dưới? --&gt;

## 3. Phép thử "mỗi ô kiếm chỗ đứng" &amp; bẫy ô hồi cố (Bài 10.1)
&lt;!-- TODO: Một ô cần trả lời câu hỏi chuẩn nào để xứng đáng có mặt trên bảng? Hãy lấy một ví dụ ô đạt chuẩn cho cơ sở dữ liệu LabFlow và một ví dụ ô dư thừa cần xoá từ Nhiệm vụ 1. --&gt;

## 4. Phá 4 lời nói dối đầu của đồ thị: trục y, phân vị 7 ngày, counter, mẫu số (Bài 10.2)
&lt;!-- TODO: Với 4 lời nói dối ở Nhiệm vụ 2, bạn chỉnh cấu hình trục tung và viết lại các truy vấn PromQL ra sao để đồ thị phản ánh đúng sự thật cho cả 4 trường hợp? --&gt;

## 5. Phá 2 lời nói dối sau &amp; bẫy tương quan hai trục (Bài 10.2)
&lt;!-- TODO: Khi thấy khoảng trống trên đồ thị, chỉ số nào giúp tách lỗi thu thập khỏi tình trạng không có người dùng? Bạn đổi phép tính nào trong bảng chú giải độ trễ, và vì sao không nên vẽ hai đại lượng khác đơn vị đè chung một khung hình? --&gt;

## 6. Con đường 3 cú bấm trong 60 giây trên sự cố /api/v1/notes (Bài 10.3)
&lt;!-- TODO: Trong sự cố /api/v1/notes ở Nhiệm vụ 4, hãy trình bày từng bước nhảy từ đồ thị chỉ số qua trace, xuống log (kèm cấu hình cửa sổ thời gian và bộ lọc bắt buộc) rồi tới sự cố Sentry và người dùng bị ảnh hưởng. --&gt;

## 7. Thứ tự ưu tiên nối dây 4 bước khi ít thời gian (Bài 10.3)
&lt;!-- TODO: Khi dự án ít thời gian, bốn hạng mục nối dây giữa các trụ cột nên triển khai theo thứ tự nào từ 1 đến 4, và hậu quả gì xảy ra nếu làm bước cuối trước bước đầu? --&gt;

## 8. Bài tập 2 phút hằng tháng phát hiện mối nối đứt trong im lặng (Bài 10.3)
&lt;!-- TODO: Kể tên hai kiểu hỏng ngầm phổ biến khiến đường nối gãy mà giao diện không báo lỗi (liên quan tới thời hạn lưu trữ và lọc log quanh span), cùng thói quen kiểm tra định kỳ để phát hiện sớm. --&gt;
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/01-audience-and-layout.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  expectedWindowForAudience,
  validatePanelJustification,
  auditDashboardPortfolio,
} from './lib/dashboard-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'configs/dashboards.labflow.json'), 'utf8'),
);

console.log('=== TASK 1: AUDIENCE-FIRST DASHBOARDS &amp; LAYOUT AUDIT (Lesson 10.1) ===');

const winChecks = [
  ['3am', '1h'],
  ['investigate', '6h'],
  ['planning', '30d'],
];
let winOk = true;
for (const [aud, want] of winChecks) {
  const got = expectedWindowForAudience(aud);
  const ok = got === want;
  if (!ok) winOk = false;
  console.log(&#96;window(&#36;{aud}) = &#36;{got} (expected &#36;{want}) -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;);
}

// Anti-hardcoding justification checks
const justTests = [
  {
    text: 'Tôi thêm db_pool_waiting để khi độ trễ cao, tôi phân biệt cạn bể kết nối với cơ sở dữ liệu chậm.',
    want: true,
  },
  {
    text: 'I add deploy annotations so when latency jumps, I distinguish a bad deploy from an external outage.',
    want: true,
  },
  {
    text: 'it was available in /metrics',
    want: false,
  },
  {
    text: 'added after Aug 12 incident because we eventually found it there',
    want: false,
  },
];
let justOk = true;
for (const t of justTests) {
  const res = validatePanelJustification(t.text);
  const ok = Boolean(res.valid) === t.want;
  if (!ok) justOk = false;
  console.log(&#96;justify("&#36;{t.text.slice(0, 46)}...") -&gt; valid=&#36;{res.valid} (expected &#36;{t.want}) -&gt; &#36;{ok ? 'OK' : 'FAIL'}&#96;);
}

const report = auditDashboardPortfolio(config);
console.log(&#96;dashboards=&#36;{config.dashboards.length} audiences=[&#36;{report.audiences.join(', ')}]&#96;);
for (const d of config.dashboards) {
  console.log(
    &#96;  - &#36;{d.id}: audience=&#36;{d.audience} window=&#36;{d.defaultTimeRange} panels=&#36;{d.panels.length} deployAnnotations=&#36;{Boolean(d.deployAnnotations)}&#96;,
  );
}
console.log(&#96;portfolio violations=&#36;{report.violations.length}&#96;);
for (const v of report.violations.slice(0, 12)) {
  console.log(&#96;  ! &#36;{v}&#96;);
}

// Anti-hardcoding: auditDashboardPortfolio MUST catch a broken dummy config
const badDummy = {
  service: 'dummy',
  dashboards: [
    {
      id: 'bad-3am',
      title: 'Bad 3am',
      audience: '3am',
      defaultTimeRange: '30d',
      deployAnnotations: false,
      panels: [
        { id: 'x1', row: 1, title: 'http_requests_total', type: 'timeseries', unit: 'bytes+ms', dualAxis: true, query: 'http_requests_total', yMin: null, legendCalcs: ['mean'], threshold: null, justification: 'copied from template' },
      ],
    },
  ],
};
const dummyRes = auditDashboardPortfolio(badDummy);
const guardOk = dummyRes.violations.length &gt;= 6;
console.log(&#96;anti-hardcode guard (broken dummy caught &#36;{dummyRes.violations.length} violations) -&gt; &#36;{guardOk ? 'OK' : 'FAIL'}&#96;);

// Targeted anti-hardcoding guards for yMin=0 (Lie 1) and threshold line (Layout Rule 2)
let yMinGuardOk = false;
let thresholdGuardOk = false;
if (report.violations.length === 0) {
  const cloneYMin = structuredClone(config);
  cloneYMin.dashboards[0].panels[0].yMin = null;
  yMinGuardOk = auditDashboardPortfolio(cloneYMin).violations.length &gt;= 1;

  const cloneThreshold = structuredClone(config);
  const invDash = cloneThreshold.dashboards.find((d) =&gt; d.audience === 'investigate');
  const thresholdPanel = (invDash?.panels ?? []).find((p) =&gt; typeof p.threshold === 'number');
  if (thresholdPanel) {
    thresholdPanel.threshold = null;
    thresholdGuardOk = auditDashboardPortfolio(cloneThreshold).violations.length &gt;= 1;
  }
}
console.log(&#96;anti-hardcode yMin=0 guard -&gt; &#36;{yMinGuardOk ? 'OK' : 'FAIL'}&#96;);
console.log(&#96;anti-hardcode threshold-line guard -&gt; &#36;{thresholdGuardOk ? 'OK' : 'FAIL'}&#96;);

const pass = winOk &amp;&amp; justOk &amp;&amp; guardOk &amp;&amp; yMinGuardOk &amp;&amp; thresholdGuardOk &amp;&amp; report.violations.length === 0;
console.log(&#96;TASK 1 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/02-lying-charts-part1.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  analyzeYAxisLie,
  histogramQuantile,
  compareQuantileAggregation,
  computeCounterRate,
  evaluateDenominatorTrap,
} from './lib/dashboard-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/lying-charts.json'), 'utf8'),
);

console.log('=== TASK 2: LYING CHARTS PART 1 — LIES 1, 2, 3, 4 (Lesson 10.2) ===');

// Lie 1: Truncated Y-axis
const yRes = analyzeYAxisLie(data.yAxisErrorSeries);
console.log(
  &#96;[Lie 1 · Y-axis] range=&#36;{yRes.dataMin.toFixed(2)}%..&#36;{yRes.dataMax.toFixed(2)}% delta=&#36;{yRes.delta.toFixed(2)}pp | autoSwing=&#36;{yRes.autoVisualSwingPct.toFixed(1)}% vs zeroBasedSwing=&#36;{yRes.zeroBasedSwingPct.toFixed(2)}% -&gt; verdict=&#36;{yRes.honestVerdict}&#96;,
);
const lie1Ok =
  Math.abs(yRes.dataMin - 0.4) &lt; 0.001 &amp;&amp;
  Math.abs(yRes.dataMax - 0.44) &lt; 0.001 &amp;&amp;
  Math.abs(yRes.autoVisualSwingPct - 100) &lt; 0.1 &amp;&amp;
  Math.abs(yRes.zeroBasedSwingPct - 0.04) &lt; 0.001 &amp;&amp;
  yRes.honestVerdict === 'FLAT_NOISE';

// Lie 2: Time range averaging quantiles vs pooled histogram_quantile
const qRes = compareQuantileAggregation(data.quantile7d);
console.log(
  &#96;[Lie 2 · Quantile 7d] normal1h=&#36;{qRes.normal1hP99Ms.toFixed(1)}ms incident1h=&#36;{qRes.incident1hP99Ms.toFixed(1)}ms | WRONG mean(p99)=&#36;{qRes.wrongAveraged7dP99Ms.toFixed(1)}ms (shrink=&#36;{qRes.shrinkRatio.toFixed(1)}x, breach=&#36;{qRes.breachesSloOnWrong}) | RIGHT pooled histogram_quantile=&#36;{qRes.rightPooled7dP99Ms.toFixed(1)}ms (breach=&#36;{qRes.breachesSloOnRight})&#96;,
);
const directQ = histogramQuantile(0.5, [0.1, 0.5, 1.0, '+Inf'], [20, 80, 100, 100]);
const lie2Ok =
  Math.abs(qRes.normal1hP99Ms - 375.0) &lt; 0.5 &amp;&amp;
  Math.abs(qRes.incident1hP99Ms - 4000.0) &lt; 0.5 &amp;&amp;
  Math.abs(qRes.wrongAveraged7dP99Ms - 439.7) &lt; 0.5 &amp;&amp;
  Math.abs(qRes.rightPooled7dP99Ms - 2690.5) &lt; 0.5 &amp;&amp;
  qRes.breachesSloOnWrong === false &amp;&amp;
  qRes.breachesSloOnRight === true &amp;&amp;
  Math.abs(directQ - 300.0) &lt; 0.5;

// Lie 3: Raw counter vs rate() with reset handling
const rates = computeCounterRate(data.rawCounterSamples);
console.log('[Lie 3 · Counter rate()]');
for (const r of rates) {
  console.log(
    &#96;  &#36;{r.t} raw=&#36;{r.rawValue} delta=&#36;{r.delta} rate=&#36;{r.ratePerSec.toFixed(1)} req/s reset=&#36;{r.resetDetected}&#96;,
  );
}
const expectedRates = [10, 20, 10, 5, 8];
const lie3Ok =
  rates.length === 5 &amp;&amp;
  expectedRates.every((v, i) =&gt; Math.abs(rates[i].ratePerSec - v) &lt; 0.01) &amp;&amp;
  rates[4].resetDetected === true &amp;&amp;
  rates.slice(0, 4).every((r) =&gt; r.resetDetected === false);

// Lie 4: Missing denominator
const denom = evaluateDenominatorTrap(data.denominatorScenarios);
console.log('[Lie 4 · Missing denominator]');
for (const d of denom) {
  console.log(
    &#96;  &#36;{d.name}: &#36;{d.errorsPerMin} err/min on &#36;{d.requestsPerMin} req/min -&gt; &#36;{d.errorRatePct.toFixed(2)}% -&gt; &#36;{d.severity}&#96;,
  );
}
const lie4Ok =
  denom.length === 2 &amp;&amp;
  Math.abs(denom[0].errorRatePct - 0.94) &lt; 0.01 &amp;&amp;
  denom[0].severity === 'NORMAL' &amp;&amp;
  Math.abs(denom[1].errorRatePct - 78.33) &lt; 0.02 &amp;&amp;
  denom[1].severity === 'CRITICAL_OUTAGE';

console.log(&#96;checks: lie1=&#36;{lie1Ok} lie2=&#36;{lie2Ok} lie3=&#36;{lie3Ok} lie4=&#36;{lie4Ok}&#96;);
const pass = lie1Ok &amp;&amp; lie2Ok &amp;&amp; lie3Ok &amp;&amp; lie4Ok;
console.log(&#96;TASK 2 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/03-lying-charts-part2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  diagnoseGapWithUp,
  auditLatencyLegend,
  detectSpuriousDualAxis,
} from './lib/dashboard-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/trust-and-legends.json'), 'utf8'),
);

console.log('=== TASK 3: LYING CHARTS PART 2 — GAPS (up), HIDDEN MEAN &amp; DUAL-AXIS TRAP (Lesson 10.2) ===');

// Lie 5: Gap interpretation with up{job="labflow-backend"}
const gapResults = data.gapCases.map((c) =&gt; diagnoseGapWithUp(c));
for (const r of gapResults) {
  console.log(&#96;[Lie 5 · Gap] &#36;{r.id} -&gt; diagnosis=&#36;{r.diagnosis} isTrafficZero=&#36;{r.isTrafficZero}&#96;);
}
const lie5Ok =
  gapResults[0].diagnosis === 'SCRAPE_TIMEOUT_OUR_FAULT' &amp;&amp;
  gapResults[0].isTrafficZero === false &amp;&amp;
  gapResults[1].diagnosis === 'TARGET_RESTARTING_OUR_FAULT' &amp;&amp;
  gapResults[1].isTrafficZero === false &amp;&amp;
  gapResults[2].diagnosis === 'GENUINE_ZERO_TRAFFIC' &amp;&amp;
  gapResults[2].isTrafficZero === true;

// Lie 6: Hidden Mean in legend
const badLegend = auditLatencyLegend(data.p99TimeSeriesMs, ['mean']);
const goodLegend = auditLatencyLegend(data.p99TimeSeriesMs, ['max', 'last']);
console.log(
  &#96;[Lie 6 · Legend] Lesson 4.2 baseline: mean=&#36;{data.lesson42Distribution.meanMs}ms vs p50=&#36;{data.lesson42Distribution.p50Ms}ms / p99=&#36;{data.lesson42Distribution.p99Ms}ms&#96;,
);
console.log(
  &#96;[Lie 6 · Legend] 12-pt p99 series: mean=&#36;{badLegend.meanMs.toFixed(1)}ms max=&#36;{badLegend.maxMs.toFixed(1)}ms last=&#36;{badLegend.lastMs.toFixed(1)}ms | ['mean'] flagged=&#36;{badLegend.hasHiddenMean} | ['max','last'] flagged=&#36;{goodLegend.hasHiddenMean}&#96;,
);
const lie6Ok =
  Math.abs(badLegend.meanMs - 525.8) &lt; 0.2 &amp;&amp;
  Math.abs(badLegend.maxMs - 4000) &lt; 0.1 &amp;&amp;
  Math.abs(badLegend.lastMs - 4000) &lt; 0.1 &amp;&amp;
  badLegend.hasHiddenMean === true &amp;&amp;
  goodLegend.hasHiddenMean === false &amp;&amp;
  badLegend.recommendedLegendCalcs.includes('max') &amp;&amp;
  badLegend.recommendedLegendCalcs.includes('last') &amp;&amp;
  !badLegend.recommendedLegendCalcs.includes('mean');

// Dual-axis spurious correlation trap
const dualRes = detectSpuriousDualAxis(data.dualAxisPanel);
console.log(
  &#96;[Layout Rule 1 · Dual-Axis] mixedUnits=&#36;{dualRes.mixedUnits} pearsonR=&#36;{dualRes.pearsonR.toFixed(4)} correlationProvesCausation=&#36;{dualRes.correlationProvesCausation}&#96;,
);
console.log(&#96;  recommendation: &#36;{dualRes.recommendation}&#96;);
const dualOk =
  dualRes.mixedUnits === true &amp;&amp;
  dualRes.pearsonR &gt; 0.85 &amp;&amp;
  dualRes.correlationProvesCausation === false &amp;&amp;
  /stack|xếp chồng|trace|log/i.test(dualRes.recommendation);

console.log(&#96;checks: lie5=&#36;{lie5Ok} lie6=&#36;{lie6Ok} dualAxis=&#36;{dualOk}&#96;);
const pass = lie5Ok &amp;&amp; lie6Ok &amp;&amp; dualOk;
console.log(&#96;TASK 3 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/04-three-clicks-and-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  recordHistogramWithExemplars,
  formatOpenMetricsWithExemplars,
  extractSlowestExemplarTraceId,
  parseDurationShiftMs,
  click2TraceToLogs,
  click3LogToError,
  auditDatasourcesAndLinkHealth,
} from './lib/three-clicks-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dsConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'configs/datasources.labflow.json'), 'utf8'),
);
const pillars = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/incident-pillars.json'), 'utf8'),
);

console.log('=== TASK 4: THREE CLICKS TO ROOT CAUSE &amp; SILENT LINK BREAKAGE (Lesson 10.3) ===');

// Click 1: Metric -&gt; Trace via Exemplar
const hist = recordHistogramWithExemplars(pillars.observations);
const omText = formatOpenMetricsWithExemplars(hist, { method: 'POST', route: '/api/v1/notes' });
for (const line of omText.split('&#92;n').filter((l) =&gt; l.includes('# {trace_id='))) {
  console.log(&#96;  [OpenMetrics] &#36;{line}&#96;);
}
const slowestTraceId = extractSlowestExemplarTraceId(omText);
const trace = slowestTraceId ? pillars.traces[slowestTraceId] : null;
const llmSpan = trace?.spans.find((s) =&gt; s.name === 'outbound.llm_gateway');
const llmSharePct = trace &amp;&amp; llmSpan ? (llmSpan.durationMs / trace.totalDurationMs) * 100 : 0;
console.log(
  &#96;[Click 1 · Metric -&gt; Trace] exemplarCount=&#36;{hist.exemplars.size} slowestTraceId=&#36;{slowestTraceId} childSpan=&#36;{llmSpan?.name ?? 'none'} share=&#36;{llmSharePct.toFixed(1)}%&#96;,
);
const click1Ok =
  hist.exemplars.size &gt;= 3 &amp;&amp;
  slowestTraceId === '4bf92f3577b34da6a3ce929d0e0e4736' &amp;&amp;
  llmSpan?.durationMs === 30002 &amp;&amp;
  llmSharePct &gt; 99;

// Click 2: Trace -&gt; Logs (compare fixed config vs broken filterByTraceID=false)
const shiftStart = parseDurationShiftMs(dsConfig.tempo.tracesToLogs.spanStartTimeShift);
const shiftEnd = parseDurationShiftMs(dsConfig.tempo.tracesToLogs.spanEndTimeShift);
const c2Good = trace
  ? click2TraceToLogs(trace, pillars.logs, dsConfig.tempo.tracesToLogs)
  : { logs: [], foreignLogCount: -1, hasPreSpanContext: false };
const c2Leaky = trace
  ? click2TraceToLogs(trace, pillars.logs, { ...dsConfig.tempo.tracesToLogs, filterByTraceID: false })
  : { logs: [], foreignLogCount: 0, hasPreSpanContext: false };
console.log(
  &#96;[Click 2 · Trace -&gt; Log] shift=[&#36;{shiftStart}ms, +&#36;{shiftEnd}ms] filterByTraceID=&#36;{dsConfig.tempo.tracesToLogs.filterByTraceID} -&gt; matched=&#36;{c2Good.logs.length} foreign=&#36;{c2Good.foreignLogCount} preSpanContext=&#36;{c2Good.hasPreSpanContext}&#96;,
);
console.log(
  &#96;[Click 2 · Negative test] filterByTraceID=false leaks foreignLogs=&#36;{c2Leaky.foreignLogCount} (proves silent evidence pollution!)&#96;,
);
const click2Ok =
  shiftStart === -300000 &amp;&amp;
  shiftEnd === 300000 &amp;&amp;
  c2Good.logs.length === 2 &amp;&amp;
  c2Good.foreignLogCount === 0 &amp;&amp;
  c2Good.hasPreSpanContext === true &amp;&amp;
  c2Leaky.foreignLogCount === 2;

// Click 3: Log -&gt; Sentry -&gt; User
const c3 = click3LogToError(c2Good.logs, dsConfig.loki.derivedFields, pillars.sentryIssues);
console.log(
  &#96;[Click 3 · Log -&gt; Error -&gt; User] sentryEventId=&#36;{c3.sentryEventId} issue=&#36;{c3.issue?.issueId ?? 'none'} requestId=&#36;{c3.requestId} userId=&#36;{c3.userId}&#96;,
);
const click3Ok =
  c3.sentryEventId === '9f86d081884c7d659a2feaa0c55ad015' &amp;&amp;
  c3.issue?.issueId === 'LABFLOW-418' &amp;&amp;
  c3.requestId === 'req-lf-88412' &amp;&amp;
  c3.userId === 'usr-cuong-se1801' &amp;&amp;
  String(c3.linkUrl).includes('9f86d081884c7d659a2feaa0c55ad015');

// Datasource config audit + Wiring priority + Monthly 2-min drill (retention mismatch)
const linkAudit = auditDatasourcesAndLinkHealth(dsConfig, pillars.staleExemplarSample);
const freshAudit = auditDatasourcesAndLinkHealth(dsConfig, {
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
  ageHours: 0.5,
});
console.log(
  &#96;[Wiring &amp; Monthly Drill] violations=&#36;{linkAudit.configViolations.length} wiringOrderOk=&#36;{linkAudit.wiringOrderOk} stale30h=&#36;{linkAudit.exemplarStatus} fresh0.5h=&#36;{freshAudit.exemplarStatus}&#96;,
);
for (const v of linkAudit.configViolations) {
  console.log(&#96;  ! &#36;{v}&#96;);
}
const drillOk =
  linkAudit.configViolations.length === 0 &amp;&amp;
  linkAudit.wiringOrderOk === true &amp;&amp;
  linkAudit.exemplarStatus === 'RETENTION_MISMATCH_EMPTY_TRACE' &amp;&amp;
  freshAudit.exemplarStatus === 'OK';

console.log(&#96;checks: click1=&#36;{click1Ok} click2=&#36;{click2Ok} click3=&#36;{click3Ok} drill=&#36;{drillOk}&#96;);
const pass = click1Ok &amp;&amp; click2Ok &amp;&amp; click3Ok &amp;&amp; drillOk;
console.log(&#96;TASK 4 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/05-dashboard-sheet-audit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const text = fs.readFileSync(path.join(__dirname, 'phieu-bang-theo-doi.md'), 'utf8');

const sections = {};
const matches = [...text.matchAll(/^##&#92;s+(&#92;d+)&#92;.&#92;s+(.+)$/gm)];
for (let i = 0; i &lt; matches.length; i++) {
  const num = Number(matches[i][1]);
  const start = matches[i].index + matches[i][0].length;
  const end = i + 1 &lt; matches.length ? matches[i + 1].index : text.length;
  sections[num] = text.slice(start, end).replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, '').trim();
}

const checks = [
  {
    num: 1,
    name: '3 audiences &amp; time windows (1h / 6h / 30d)',
    test: (s) =&gt; /1h/.test(s) &amp;&amp; /6h/.test(s) &amp;&amp; /30d/.test(s) &amp;&amp; /(4 ô|4 panel|max 4)/i.test(s),
  },
  {
    num: 2,
    name: '4 diagnostic rows &amp; deploy annotations',
    test: (s) =&gt;
      /(triệu chứng|symptom)/i.test(s) &amp;&amp;
      /(tiến trình|process|event.?loop|vòng lặp)/i.test(s) &amp;&amp;
      /(phụ thuộc|dependenc|pool|bể)/i.test(s) &amp;&amp;
      /(ngữ cảnh|context)/i.test(s) &amp;&amp;
      /(chú thích|annotation)/i.test(s),
  },
  {
    num: 3,
    name: 'Panel justification test &amp; hindsight decoration trap',
    test: (s) =&gt;
      /(phân biệt|distinguish)/i.test(s) &amp;&amp;
      /db_pool_waiting|db_pool_connections[&#92;s&#92;S]*waiting/i.test(s) &amp;&amp;
      /(heap_space_size|trang trí|decoration|hồi cố|hindsight)/i.test(s),
  },
  {
    num: 4,
    name: 'Fix Lies 1-4 (yMin=0, $__rate_interval, rate(), denominator)',
    test: (s) =&gt;
      /(y?min&#92;s*[=:]&#92;s*0|từ 0|from 0)/i.test(s) &amp;&amp;
      /histogram_quantile/.test(s) &amp;&amp;
      /&#92;$__rate_interval/.test(s) &amp;&amp;
      /rate&#92;(/.test(s) &amp;&amp;
      /(mẫu số|denominator|tỉ lệ|ratio)/i.test(s),
  },
  {
    num: 5,
    name: 'Fix Lies 5-6 (up, Max/Last legend) &amp; dual-axis trap',
    test: (s) =&gt;
      /&#92;bup&#92;b/.test(s) &amp;&amp;
      /max/i.test(s) &amp;&amp;
      /last/i.test(s) &amp;&amp;
      /mean/i.test(s) &amp;&amp;
      /(hai trục|dual.?axis|xếp chồng|stack)/i.test(s),
  },
  {
    num: 6,
    name: '3-click path on /api/v1/notes (exemplar, ±5m + filterByTraceID, derivedFields)',
    test: (s) =&gt;
      /exemplar/i.test(s) &amp;&amp;
      /(5m|±5)/i.test(s) &amp;&amp;
      /filterByTraceID/i.test(s) &amp;&amp;
      /sentryEventId/i.test(s) &amp;&amp;
      /requestId/i.test(s),
  },
  {
    num: 7,
    name: '4-step wiring priority order (log traceId first, exemplar last)',
    test: (s) =&gt; {
      const iLog = s.search(/traceId/i);
      const iAlert = s.search(/(annotation|cảnh báo|alert)/i);
      const iDerived = s.search(/(derived|dẫn xuất)/i);
      const iEx = s.search(/exemplar/i);
      return iLog &gt;= 0 &amp;&amp; iAlert &gt; iLog &amp;&amp; iDerived &gt; iAlert &amp;&amp; iEx &gt; iDerived;
    },
  },
  {
    num: 8,
    name: 'Monthly 2-minute drill (24h trace vs 30d metric retention &amp; filterByTraceID)',
    test: (s) =&gt;
      /24&#92;s*(h|giờ|hours)/i.test(s) &amp;&amp;
      /30&#92;s*(d|ngày|days)/i.test(s) &amp;&amp;
      /filterByTraceID/i.test(s) &amp;&amp;
      /(tháng|monthly|2 phút|2-minute)/i.test(s),
  },
];

console.log('=== TASK 5: CHAPTER 10 DASHBOARD &amp; 3-CLICK OPS SHEET AUDIT ===');
let score = 0;
for (const c of checks) {
  const body = sections[c.num] ?? '';
  const ok = body.length &gt;= 40 &amp;&amp; c.test(body);
  if (ok) score++;
  console.log(&#96;Section &#36;{c.num} (&#36;{c.name}): &#36;{ok ? 'PASS' : 'FAIL'}&#96;);
}
console.log(&#96;DASHBOARD SHEET SCORE: &#36;{score}/&#36;{checks.length}&#96;);
const pass = score === checks.length;
console.log(&#96;TASK 5 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
process.exit(pass ? 0 : 1);
LAB10_EOF

cat &lt;&lt;'LAB10_EOF' &gt; obs-lab-10/serve-three-clicks-demo.mjs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  recordHistogramWithExemplars,
  formatOpenMetricsWithExemplars,
  extractSlowestExemplarTraceId,
  click2TraceToLogs,
  click3LogToError,
  auditDatasourcesAndLinkHealth,
} from './lib/three-clicks-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dsConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'configs/datasources.labflow.json'), 'utf8'),
);
const dashConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'configs/dashboards.labflow.json'), 'utf8'),
);
const pillars = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data/incident-pillars.json'), 'utf8'),
);

const PORT_PROM = 19534;
const PORT_TEMPO_LOKI = 19535;
const PORT_SENTRY = 19536;

// Hard safety timeout so script can never hang
const killTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: shutting down live demo');
  process.exit(2);
}, 15000);
killTimer.unref();

const hist = recordHistogramWithExemplars(pillars.observations);
const openMetricsBody =
  formatOpenMetricsWithExemplars(hist, { method: 'POST', route: '/api/v1/notes' }).replace(
    '# EOF',
    'up{job="labflow-backend"} 1&#92;n# EOF',
  );

// Server 1 (:19534) — Mini-Prometheus + Dashboard Summary API
const promServer = http.createServer((req, res) =&gt; {
  if (req.url === '/metrics') {
    res.writeHead(200, { 'content-type': 'application/openmetrics-text; version=1.0.0; charset=utf-8' });
    return res.end(openMetricsBody);
  }
  if (req.url === '/api/dashboard/3am') {
    const d3 = dashConfig.dashboards.find((d) =&gt; d.audience === '3am');
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      panelCount: d3 ? d3.panels.length : -1,
      timeRange: d3 ? d3.defaultTimeRange : 'missing',
      metrics: pillars.incident.dashboard3am,
    }));
  }
  if (req.url === '/api/dashboard/investigate') {
    const dInv = dashConfig.dashboards.find((d) =&gt; d.audience === 'investigate');
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({
      panelCount: dInv ? dInv.panels.length : -1,
      timeRange: dInv ? dInv.defaultTimeRange : 'missing',
      deployAnnotations: Boolean(dInv?.deployAnnotations),
      rows: pillars.incident.dashboardInvestigate,
    }));
  }
  res.writeHead(404);
  res.end('not found');
});

// Server 2 (:19535) — Mini-Tempo (Traces) + Mini-Loki (Logs)
const tempoLokiServer = http.createServer((req, res) =&gt; {
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}&#96;);
  if (u.pathname.startsWith('/tempo/api/traces/')) {
    const traceId = u.pathname.split('/').pop();
    const tr = pillars.traces[traceId];
    if (!tr) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'trace not found', traceId }));
    }
    if (tr.ageHours &gt; dsConfig.retention.tracesHours) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'trace expired past retention', traceId, ageHours: tr.ageHours, retentionHours: dsConfig.retention.tracesHours }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(tr));
  }
  if (u.pathname === '/loki/api/v1/query_range') {
    const traceId = u.searchParams.get('traceId');
    const startShift = u.searchParams.get('startShift') ?? '0m';
    const endShift = u.searchParams.get('endShift') ?? '0m';
    const filterByTraceID = u.searchParams.get('filterByTraceID') === 'true';
    const tr = pillars.traces[traceId];
    if (!tr) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'unknown trace' }));
    }
    const result = click2TraceToLogs(tr, pillars.logs, {
      spanStartTimeShift: startShift,
      spanEndTimeShift: endShift,
      filterByTraceID,
    });
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(result));
  }
  res.writeHead(404);
  res.end('not found');
});

// Server 3 (:19536) — Mini-Sentry (Grouped Error Issues)
const sentryServer = http.createServer((req, res) =&gt; {
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT_SENTRY}&#96;);
  if (u.pathname === '/api/issues') {
    const q = u.searchParams.get('query') ?? '';
    const m = q.match(/^id:([a-f0-9]{32})$/);
    const issue = m ? pillars.sentryIssues[m[1]] : null;
    if (!issue) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'issue not found' }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(issue));
  }
  res.writeHead(404);
  res.end('not found');
});

const listen = (srv, port) =&gt; new Promise((resolve) =&gt; srv.listen(port, '127.0.0.1', resolve));
const close = (srv) =&gt; new Promise((resolve) =&gt; srv.close(() =&gt; resolve()));

async function run() {
  await Promise.all([
    listen(promServer, PORT_PROM),
    listen(tempoLokiServer, PORT_TEMPO_LOKI),
    listen(sentryServer, PORT_SENTRY),
  ]);
  console.log('=== TASK 6: LIVE 3-CLICK HTTP DRILL (127.0.0.1:19534-19536) ===');

  try {
    // Phase 1: 0s-10s Alert link -&gt; 3 AM &amp; Investigation Dashboards
    const r3am = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROM}/api/dashboard/3am&#96;, { signal: AbortSignal.timeout(3000) }).then((r) =&gt; r.json());
    const rInv = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROM}/api/dashboard/investigate&#96;, { signal: AbortSignal.timeout(3000) }).then((r) =&gt; r.json());
    console.log(
      &#96;[Phase 1 · 0s-10s Dashboards] 3am(panels=&#36;{r3am.panelCount}, window=&#36;{r3am.timeRange}, p99=&#36;{r3am.metrics.p99Latency5mMs}ms, err=&#36;{r3am.metrics.errorRate5mPct}%) | investigate(panels=&#36;{rInv.panelCount}, window=&#36;{rInv.timeRange}, deployAnn=&#36;{rInv.deployAnnotations}, loopLag=&#36;{rInv.rows.row2Process.eventLoopLagP99Ms}ms, dbWait=&#36;{rInv.rows.row3Dependencies.dbPoolWaiting}, up=&#36;{rInv.rows.row3Dependencies.up})&#96;,
    );
    const p1Ok =
      r3am.panelCount === 4 &amp;&amp;
      r3am.timeRange === '1h' &amp;&amp;
      rInv.panelCount &gt;= 12 &amp;&amp;
      rInv.panelCount &lt;= 15 &amp;&amp;
      rInv.timeRange === '6h' &amp;&amp;
      rInv.deployAnnotations === true;

    // Phase 2: 25s Click 1 (OpenMetrics exemplar -&gt; Tempo waterfall)
    const metricsRes = await fetch(&#96;http://127.0.0.1:&#36;{PORT_PROM}/metrics&#96;, {
      headers: { Accept: 'application/openmetrics-text; version=1.0.0' },
      signal: AbortSignal.timeout(3000),
    });
    const metricsText = await metricsRes.text();
    const traceId = extractSlowestExemplarTraceId(metricsText);
    const traceRes = traceId
      ? await fetch(&#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}/tempo/api/traces/&#36;{traceId}&#96;, { signal: AbortSignal.timeout(3000) })
      : null;
    const traceJson = traceRes &amp;&amp; traceRes.ok ? await traceRes.json() : null;
    const dominantSpan = traceJson?.spans.find((s) =&gt; s.name === 'outbound.llm_gateway');
    const sharePct = traceJson &amp;&amp; dominantSpan ? (dominantSpan.durationMs / traceJson.totalDurationMs) * 100 : 0;
    console.log(
      &#96;[Phase 2 · 25s Click 1] /metrics status=&#36;{metricsRes.status} exemplarTraceId=&#36;{traceId} -&gt; Tempo &#36;{traceRes?.status ?? 'SKIP'} dominantSpan=&#36;{dominantSpan?.name ?? 'none'} (&#36;{dominantSpan?.durationMs ?? 0}ms, &#36;{sharePct.toFixed(1)}%)&#96;,
    );
    const p2Ok =
      metricsRes.status === 200 &amp;&amp;
      metricsText.includes('up{job="labflow-backend"} 1') &amp;&amp;
      traceId === '4bf92f3577b34da6a3ce929d0e0e4736' &amp;&amp;
      traceRes?.status === 200 &amp;&amp;
      dominantSpan?.durationMs === 30002;

    // Phase 3: 40s-60s Click 2 (Tempo -&gt; Loki) &amp; Click 3 (Loki -&gt; Sentry -&gt; User)
    const t2l = dsConfig.tempo.tracesToLogs;
    const lokiUrl = &#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}/loki/api/v1/query_range?traceId=&#36;{traceId}&amp;startShift=&#36;{encodeURIComponent(t2l.spanStartTimeShift)}&amp;endShift=&#36;{encodeURIComponent(t2l.spanEndTimeShift)}&amp;filterByTraceID=&#36;{t2l.filterByTraceID}&#96;;
    const lokiJson = traceId
      ? await fetch(lokiUrl, { signal: AbortSignal.timeout(3000) }).then((r) =&gt; r.json())
      : { logs: [], foreignLogCount: -1, hasPreSpanContext: false };
    const click3Local = click3LogToError(lokiJson.logs ?? [], dsConfig.loki.derivedFields, pillars.sentryIssues);
    const sentryRes = click3Local.sentryEventId
      ? await fetch(&#96;http://127.0.0.1:&#36;{PORT_SENTRY}/api/issues?query=id:&#36;{click3Local.sentryEventId}&#96;, { signal: AbortSignal.timeout(3000) })
      : null;
    const sentryJson = sentryRes &amp;&amp; sentryRes.ok ? await sentryRes.json() : null;
    console.log(
      &#96;[Phase 3 · 40s-60s Click 2 &amp; 3] Loki logs=&#36;{lokiJson.logs?.length ?? 0} foreign=&#36;{lokiJson.foreignLogCount} preSpan=&#36;{lokiJson.hasPreSpanContext} -&gt; Sentry &#36;{sentryRes?.status ?? 'SKIP'} issue=&#36;{sentryJson?.issueId ?? 'none'} user=&#36;{sentryJson?.userId ?? 'none'} req=&#36;{sentryJson?.requestId ?? 'none'}&#96;,
    );
    const p3Ok =
      lokiJson.logs?.length === 2 &amp;&amp;
      lokiJson.foreignLogCount === 0 &amp;&amp;
      lokiJson.hasPreSpanContext === true &amp;&amp;
      sentryRes?.status === 200 &amp;&amp;
      sentryJson?.issueId === 'LABFLOW-418' &amp;&amp;
      sentryJson?.userId === 'usr-cuong-se1801';

    // Phase 4: Monthly 2-minute silent-breakage drill (stale &gt;24h exemplar + filterByTraceID=false)
    const staleRes = await fetch(
      &#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}/tempo/api/traces/&#36;{pillars.staleExemplarSample.traceId}&#96;,
      { signal: AbortSignal.timeout(3000) },
    );
    const staleBody = await staleRes.json();
    const leakyLoki = traceId
      ? await fetch(
          &#96;http://127.0.0.1:&#36;{PORT_TEMPO_LOKI}/loki/api/v1/query_range?traceId=&#36;{traceId}&amp;startShift=-5m&amp;endShift=5m&amp;filterByTraceID=false&#96;,
          { signal: AbortSignal.timeout(3000) },
        ).then((r) =&gt; r.json())
      : { foreignLogCount: 0 };
    const audit = auditDatasourcesAndLinkHealth(dsConfig, pillars.staleExemplarSample);
    console.log(
      &#96;[Phase 4 · Monthly Drill] stale30hHttp=&#36;{staleRes.status} (&#36;{staleBody.error}) auditStatus=&#36;{audit.exemplarStatus} | leakyFilterForeignLogs=&#36;{leakyLoki.foreignLogCount}&#96;,
    );
    const p4Ok =
      staleRes.status === 404 &amp;&amp;
      staleBody.error === 'trace expired past retention' &amp;&amp;
      audit.exemplarStatus === 'RETENTION_MISMATCH_EMPTY_TRACE' &amp;&amp;
      leakyLoki.foreignLogCount === 2;

    console.log(&#96;phases: p1=&#36;{p1Ok} p2=&#36;{p2Ok} p3=&#36;{p3Ok} p4=&#36;{p4Ok}&#96;);
    const pass = p1Ok &amp;&amp; p2Ok &amp;&amp; p3Ok &amp;&amp; p4Ok;
    console.log(&#96;TASK 6 AUDIT : &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
    process.exitCode = pass ? 0 : 1;
  } finally {
    await Promise.all([close(promServer), close(tempoLokiServer), close(sentryServer)]);
  }
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
LAB10_EOF</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Sửa bảng tổng phình to &amp; áp luật thiết kế theo khán giả (Bắt lỗi · Bài 10.1)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Bài 10.1</a> chỉ ra vì sao bảng theo dõi nào cũng chết yểu vào tháng thứ 9: không ai bao giờ xoá một cái ô. Bảng chỉ sống sót khi có <strong>một khán giả</strong>, <strong>một câu hỏi</strong> và <strong>một khoảng thời gian</strong> (<code>3am → 1h</code>, <code>investigate → 6h</code>, <code>planning → 30d</code>), và mỗi ô phải kiếm được chỗ đứng bằng câu biện minh phân biệt rõ hai nguyên nhân.</p>
<p>Trước hết, chạy script kiểm trên bộ khởi đầu để thấy nó đang hỏng ở đâu:</p>
<pre><code class="language-bash">cd obs-lab-10
node 01-audience-and-layout.mjs</code></pre>
<div class="out">=== TASK 1: AUDIENCE-FIRST DASHBOARDS &amp; LAYOUT AUDIT (Lesson 10.1) ===
window(3am) = 30d (expected 1h) -&gt; FAIL
window(investigate) = 30d (expected 6h) -&gt; FAIL
window(planning) = 30d (expected 30d) -&gt; OK
justify("Tôi thêm db_pool_waiting để khi độ trễ cao, tô...") -&gt; valid=true (expected true) -&gt; OK
justify("I add deploy annotations so when latency jumps...") -&gt; valid=true (expected true) -&gt; OK
justify("it was available in /metrics...") -&gt; valid=true (expected false) -&gt; FAIL
justify("added after Aug 12 incident because we eventua...") -&gt; valid=true (expected false) -&gt; FAIL
dashboards=1 audiences=[everyone]
  - labflow-master-all-in-one: audience=everyone window=30d panels=12 deployAnnotations=false
portfolio violations=1
  ! TODO: implement auditDashboardPortfolio()
anti-hardcode guard (broken dummy caught 1 violations) -&gt; FAIL
anti-hardcode yMin=0 guard -&gt; FAIL
anti-hardcode threshold-line guard -&gt; FAIL
TASK 1 AUDIT : FAIL</div>
<p><strong>Việc bạn phải làm (chia thành 1a và 1b để kiểm logic trước khi viết 20 ô):</strong></p>
<p><strong>Bước 1a — Hoàn thiện 3 hàm kiểm toán trong <code>lib/dashboard-kit.mjs</code>:</strong></p>
<ol>
  <li><code>expectedWindowForAudience(audience)</code>: ánh xạ <code>'3am' → '1h'</code>, <code>'investigate' → '6h'</code>, <code>'planning' → '30d'</code>.</li>
  <li><code>validatePanelJustification(justification)</code>: chỉ chấp nhận câu biện minh cụ thể (VI <code>"Tôi thêm … để khi …, tôi phân biệt … với …"</code> hoặc EN <code>"I add X so when &lt;situation&gt;, I distinguish &lt;A&gt; from &lt;B&gt;"</code>) và bác bỏ lý do trang trí hoặc hồi cố.</li>
  <li><code>auditDashboardPortfolio(config)</code>: hỗ trợ cả chuỗi <code>query</code> đơn lẫn mảng <code>queries</code> (vd <code>[p50, p95, p99]</code>) trên mỗi ô, và kiểm tra chặt chẽ:
    <ul>
      <li>Đủ 3 khán giả (<code>3am</code>, <code>investigate</code>, <code>planning</code>) với đúng khoảng thời gian (<code>1h</code>, <code>6h</code>, <code>30d</code>).</li>
      <li>Bảng <code>3am</code> có <code>1..4</code> ô, tất cả là <code>type: "stat"</code> (không vẽ đường sparkline).</li>
      <li>Bảng <code>investigate</code> có <code>12..15</code> ô xếp đúng thứ tự Hàng 1→4, bật <code>deployAnnotations: true</code> (không để deploy làm ô riêng) và có ô <code>up{job="..."}</code>.</li>
      <li>Trên mọi ô: cấm hai trục / trộn đơn vị (<code>unit</code> không chứa <code>+</code>), cấm chuỗi trang trí <code>heap_space_size_*</code>, cấm vẽ thẳng counter <code>_total</code> thiếu <code>rate()/increase()</code>, cấm <code>"mean"</code> trong <code>legendCalcs</code> ở ô độ trễ/lỗi, <strong>mọi ô độ lớn phải khoá <code>yMin: 0</code></strong> (Bài 10.2, Nói dối 1 — trừ khi khai báo <code>allowNonZeroYMin: true</code>), <strong>mọi ô có ngưỡng SLO, hạn mức tài nguyên hoặc ngưỡng sức khoẻ phải có đường ngưỡng số <code>threshold</code></strong> (Luật bố trí 2 — tất cả ô <code>3am</code> cùng các ô độ trễ/lỗi/lag/GC/RSS/bể kết nối/ngân sách/đĩa/probe/<code>up</code>/uptime; chỉ ô lưu lượng thuần như <code>req/s</code> mới được để <code>threshold: null</code>), tiêu đề phải là câu hỏi kết thúc bằng <code>?</code>, và câu biện minh phải đạt chuẩn <code>validatePanelJustification()</code>.</li>
    </ul>
  </li>
</ol>
<p><strong>Bước 1b — Tách <code>configs/dashboards.labflow.json</code> lần lượt từng bảng một:</strong></p>
<p>Dùng đúng bảng danh mục chỉ số có sẵn của LabFlow bên dưới — không cần đoán tên chỉ số:</p>
<table>
  <thead>
    <tr><th>Chỉ số / nguồn LogQL có sẵn</th><th>Loại &amp; đơn vị</th><th>Dùng ở bảng nào</th></tr>
  </thead>
  <tbody>
    <tr><td><code>probe_success{service="labflow"}</code></td><td>Gauge 0/1 (<code>bool</code>)</td><td><code>3am</code> (truy cập từ ngoài 2 vùng, <code>threshold: 1</code>)</td></tr>
    <tr><td><code>http_requests_total{code=...}</code></td><td>Counter (<code>req/s</code> hoặc <code>percent</code> qua <code>rate()</code>)</td><td><code>3am</code> tỉ lệ 5xx (<code>[5m]</code>), <code>investigate</code> Hàng 1 req/s &amp; tỉ lệ 4xx/5xx, <code>planning</code> tăng trưởng lưu lượng tuần</td></tr>
    <tr><td><code>http_request_duration_seconds_bucket</code></td><td>Histogram (<code>ms</code> = <code>1000 * histogram_quantile(...)</code>)</td><td><code>3am</code> p99 5 phút (<code>[5m]</code>), <code>investigate</code> Hàng 1 p50/p95/p99 (mảng <code>queries</code>), <code>planning</code> p99 30 ngày</td></tr>
    <tr><td><code>labflow_slo_budget_remaining_minutes</code></td><td>Gauge (<code>min</code>)</td><td><code>3am</code> ngân sách lỗi SLO 30 ngày còn lại (<code>threshold: 10</code>)</td></tr>
    <tr><td><code>labflow_slo_budget_consumed_pct</code></td><td>Gauge (<code>percent</code>)</td><td><code>planning</code> tỉ lệ đốt ngân sách SLO 30 ngày (<code>threshold: 100</code>)</td></tr>
    <tr><td><code>nodejs_eventloop_lag_p99_seconds</code></td><td>Gauge (<code>ms</code>, ×<code>1000</code>)</td><td><code>investigate</code> Hàng 2 trễ vòng lặp sự kiện (<code>threshold: 100</code>)</td></tr>
    <tr><td><code>process_resident_memory_bytes</code></td><td>Gauge (<code>MB</code>, ÷<code>1048576</code>)</td><td><code>investigate</code> Hàng 2 RSS so với hạn mức 512 MB (<code>threshold: 512</code>)</td></tr>
    <tr><td><code>nodejs_gc_duration_seconds_count{kind="major"}</code></td><td>Counter (<code>ops/s</code> qua <code>rate()</code>)</td><td><code>investigate</code> Hàng 2 tần suất major GC (<code>threshold: 1.0</code>)</td></tr>
    <tr><td><code>db_pool_connections{state=~"active|idle|waiting"}</code></td><td>Gauge (<code>connections</code>)</td><td><code>investigate</code> Hàng 3 bể kết nối DB (<code>threshold: 1</code>)</td></tr>
    <tr><td><code>db_query_duration_seconds_bucket</code></td><td>Histogram (<code>ms</code>)</td><td><code>investigate</code> Hàng 3 p99 truy vấn PostgreSQL (<code>threshold: 200</code>)</td></tr>
    <tr><td><code>outbound_http_duration_seconds_bucket</code></td><td>Histogram theo <code>host</code> (<code>ms</code>)</td><td><code>investigate</code> Hàng 3 p99 gọi ra ngoài theo host (<code>threshold: 2000</code>)</td></tr>
    <tr><td><code>up{job="labflow-backend"}</code></td><td>Gauge 0/1 (<code>bool</code>)</td><td><code>investigate</code> Hàng 3 nhịp tim quét Prometheus (<code>threshold: 1</code>)</td></tr>
    <tr><td><code>process_start_time_seconds</code></td><td>Gauge (<code>seconds</code> qua <code>time() - ...</code>)</td><td><code>investigate</code> Hàng 4 thời gian sống / khởi động lại container (<code>threshold: 300</code>)</td></tr>
    <tr><td><code>{container="labflow-backend", level="error"}</code></td><td>Loki LogQL (<code>logs/min</code> qua <code>count_over_time</code>)</td><td><code>investigate</code> Hàng 4 số dòng log mức error mỗi phút (<code>threshold: 10</code>)</td></tr>
    <tr><td><code>node_filesystem_avail_bytes{mountpoint="/"}</code></td><td>Gauge (<code>GB</code>, ÷<code>1073741824</code>)</td><td><code>planning</code> dung lượng đĩa trống VPS 30 ngày (<code>threshold: 5</code>)</td></tr>
  </tbody>
</table>
<p>Viết lần lượt 3 bảng theo thứ tự sau, chạy <code>node 01-audience-and-layout.mjs</code> sau mỗi bảng để thấy số lỗi giảm dần về 0:</p>
<ol>
  <li><strong><code>labflow-3am</code> (<code>1h</code>, 4 ô <code>stat</code>):</strong> sống hay chết từ ngoài (<code>probe_success</code>), tỉ lệ lỗi 5xx 5 phút, độ trễ p99 5 phút (dùng đúng cửa sổ <code>[5m]</code> khớp câu hỏi 5 phút!), và ngân sách lỗi SLO 30 ngày còn lại.</li>
  <li><strong><code>labflow-investigate</code> (<code>6h</code>, 12 ô, <code>deployAnnotations: true</code>):</strong> Hàng 1 Triệu chứng (tốc độ req/s, tỉ lệ lỗi 4xx/5xx, độ trễ p50/p95/p99 dùng mảng <code>queries</code> cho <code>0.50</code>/<code>0.95</code>/<code>0.99</code>); Hàng 2 Tiến trình (event-loop lag p99, RSS MB vs 512 MB, tần suất major GC); Hàng 3 Phụ thuộc (bể DB active/idle/waiting, p99 truy vấn DB, p99 gọi ra ngoài theo host, <code>up{job="labflow-backend"}</code>); Hàng 4 Ngữ cảnh (thời gian sống / khởi động lại tiến trình, số log lỗi/phút).</li>
  <li><strong><code>labflow-planning</code> (<code>30d</code>, 4 ô xu hướng hằng tháng):</strong> (1) tỉ lệ đốt ngân sách lỗi SLO 30 ngày (<code>labflow_slo_budget_consumed_pct</code>, <code>threshold: 100</code>), (2) tăng trưởng lưu lượng request theo tuần (<code>sum(rate(http_requests_total[1w]))</code>, <code>threshold: null</code>), (3) dung lượng đĩa trống VPS theo GB (<code>node_filesystem_avail_bytes{mountpoint="/"} / 1073741824</code>, <code>threshold: 5</code>), và (4) đường nền p99 theo tuần (<code>1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[1w])))</code>, <code>threshold: 1000</code>).</li>
</ol>
<p>Một ô JSON mẫu đạt chuẩn (dùng mảng <code>"queries": [...]</code> khi ô cần vẽ nhiều đường như p50/p95/p99):</p>
<pre><code class="language-json">{
  "id": "i03",
  "row": 1,
  "title": "How slow are p50, p95, and p99 requests?",
  "type": "timeseries",
  "unit": "ms",
  "queries": [
    "1000 * histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))",
    "1000 * histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))",
    "1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))"
  ],
  "yMin": 0,
  "legendCalcs": ["max", "last"],
  "threshold": 1000,
  "justification": "I add p50/p95/p99 latency so when users wait, I distinguish tail-only spikes from whole-service slowdown."
}</code></pre>
<p><strong>Output mong đợi sau khi sửa:</strong></p>
<div class="out">=== TASK 1: AUDIENCE-FIRST DASHBOARDS &amp; LAYOUT AUDIT (Lesson 10.1) ===
window(3am) = 1h (expected 1h) -&gt; OK
window(investigate) = 6h (expected 6h) -&gt; OK
window(planning) = 30d (expected 30d) -&gt; OK
justify("Tôi thêm db_pool_waiting để khi độ trễ cao, tô...") -&gt; valid=true (expected true) -&gt; OK
justify("I add deploy annotations so when latency jumps...") -&gt; valid=true (expected true) -&gt; OK
justify("it was available in /metrics...") -&gt; valid=false (expected false) -&gt; OK
justify("added after Aug 12 incident because we eventua...") -&gt; valid=false (expected false) -&gt; OK
dashboards=3 audiences=[3am, investigate, planning]
  - labflow-3am: audience=3am window=1h panels=4 deployAnnotations=true
  - labflow-investigate: audience=investigate window=6h panels=12 deployAnnotations=true
  - labflow-planning: audience=planning window=30d panels=4 deployAnnotations=true
portfolio violations=0
anti-hardcode guard (broken dummy caught 11 violations) -&gt; OK
anti-hardcode yMin=0 guard -&gt; OK
anti-hardcode threshold-line guard -&gt; OK
TASK 1 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>01-audience-and-layout.mjs</code> thoát <code>0</code> với <code>dashboards=3 audiences=[3am, investigate, planning]</code>, <code>portfolio violations=0</code>, bẫy chống hardcode bắt được <code>&gt;= 6</code> lỗi, cả hai bẫy <code>yMin=0</code> và <code>threshold-line</code> đều <code>OK</code>, và in <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 2 — Vạch trần và sửa 4 đồ thị nói dối đầu tiên trên dữ liệu thật (Bài 10.2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-2-do-thi-noi-doi">Bài 10.2</a> chứng minh một đồ thị vẽ từ <strong>100% dữ liệu đúng</strong> vẫn kéo bạn tới kết luận trái ngược hoàn toàn nếu cắt cụt trục y, lấy trung bình các phân vị khi thu phóng xa, vẽ thẳng counter, hoặc bỏ quên mẫu số.</p>
<p>Chạy thử bộ khởi đầu trước:</p>
<pre><code class="language-bash">node 02-lying-charts-part1.mjs</code></pre>
<div class="out">=== TASK 2: LYING CHARTS PART 1 — LIES 1, 2, 3, 4 (Lesson 10.2) ===
[Lie 1 · Y-axis] range=0.00%..0.00% delta=0.00pp | autoSwing=0.0% vs zeroBasedSwing=0.00% -&gt; verdict=TODO
[Lie 2 · Quantile 7d] normal1h=0.0ms incident1h=0.0ms | WRONG mean(p99)=0.0ms (shrink=0.0x, breach=false) | RIGHT pooled histogram_quantile=0.0ms (breach=false)
[Lie 3 · Counter rate()]
[Lie 4 · Missing denominator]
  tuesday-peak: 47 err/min on 5000 req/min -&gt; 0.00% -&gt; TODO
  night-outage: 47 err/min on 60 req/min -&gt; 0.00% -&gt; TODO
checks: lie1=false lie2=false lie3=false lie4=false
TASK 2 AUDIT : FAIL</div>
<p><strong>Việc bạn phải làm:</strong> cài đặt bốn hàm trong <code>lib/dashboard-kit.mjs</code>:</p>
<ol>
  <li><strong>Nói dối 1 — <code>analyzeYAxisLie(series)</code>:</strong> tính <code>dataMin</code>, <code>dataMax</code>, <code>delta</code>, <code>autoVisualSwingPct</code> (<code>100%</code> khi tự co giãn với mọi biên độ dương), <code>zeroBasedSwingPct</code> (<code>delta / maxScale × 100</code>) và <code>honestVerdict</code> (<code>FLAT_NOISE</code> khi <code>&lt; 1%</code>). Trên chuỗi <code>0,40%..0,44%</code>, tự co giãn làm nó nhảy trọn <code>100%</code> khung hình trong khi đặt <code>yMin=0</code> cho thấy chỉ ngoe nguẩy phẳng lì <code>0,04%</code>!</li>
  <li><strong>Nói dối 2 — <code>histogramQuantile(phi, bucketsLeSec, cumulativeCounts)</code> &amp; <code>compareQuantileAggregation(quantileData)</code>:</strong> cài đúng công thức nội suy tuyến tính của Prometheus trên các ô cộng dồn histogram, rồi so sánh trên 168 giờ dữ liệu <code>/api/v1/notes</code> (165 giờ bình thường <code>375,0 ms</code> + 3 giờ sự cố mùa thi <code>4.000,0 ms</code>): (a) cách giao diện lấy trung bình <code>p99</code> từng giờ SAI (<code>439,7 ms</code> — teo nhỏ <code>9,1×</code> và báo giả là chưa vỡ SLO <code>1.000 ms</code>!), so với (b) cách ĐÚNG là cộng các ô của cả 168 giờ TRƯỚC rồi mới gọi <code>histogram_quantile(0.99)</code> SAU CÙNG → <code>2.690,5 ms</code>, lộ rõ vi phạm SLO! Lưu ý điểm phân biệt rất quan trọng: phép gộp trọn 168 giờ này mô phỏng nguyên tắc <strong>"cộng bucket trước, tính phân vị sau"</strong> cho một cửa sổ 7 ngày; còn trên đồ thị chuỗi thời gian 7 ngày của Grafana, <code>&#36;__rate_interval</code> <em>không</em> gộp cả 168 giờ thành một con số <code>2.690,5 ms</code> duy nhất — nó chỉ nới cửa sổ <code>rate()</code> của từng điểm vẽ theo bước vẽ và chu kỳ quét, để mỗi điểm cộng bucket trong cửa sổ riêng của điểm đó trước khi tính <code>histogram_quantile</code>.</li>
  <li><strong>Nói dối 3 — <code>computeCounterRate(counterData)</code>:</strong> biến chuỗi counter <code>http_requests_total</code> (bước 300 giây) thành tốc độ <code>req/s</code>, tự xử lý khi container khởi động lại làm counter tụt về 0 (khi <code>curr.value &lt; prev.value</code> thì <code>delta = curr.value</code> và <code>resetDetected: true</code>). Nhìn tận mắt lưu lượng tăng gấp đôi (<code>10 → 20 req/s</code>), giảm một nửa (<code>20 → 10 → 5 req/s</code>) và đi qua cú reset mượt mà (<code>8,0 req/s</code>).</li>
  <li><strong>Nói dối 4 — <code>evaluateDenominatorTrap(scenarios)</code>:</strong> chia <code>errorsPerMin</code> cho <code>requestsPerMin</code> để thấy cùng một con số <code>47 lỗi/phút</code> nhưng ở <code>5.000 req/phút</code> là <code>0,94% → NORMAL</code>, còn ở <code>60 req/phút</code> là <code>78,33% → CRITICAL_OUTAGE</code>.</li>
</ol>
<p>Mẫu PromQL chuẩn đối chiếu cho Grafana trên VPS thật (bước này không chạy được trên máy soạn — cần Prometheus thật, nên không kèm <code>.out</code>):</p>
<pre><code class="language-text"># Lie 2 — Each plotted point widens rate() via $__rate_interval (step &amp; scrape interval),
# summing buckets inside that point's window FIRST and computing quantile LAST
histogram_quantile(
  0.99,
  sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval]))
)

# Lie 3 — Never plot a raw _total counter; always wrap in rate()
sum(rate(http_requests_total[5m]))

# Lie 4 — Error ratio (includes denominator) instead of raw error count
100 * sum(rate(http_requests_total{code=~"5.."}[5m]))
    / sum(rate(http_requests_total[5m]))

# Lie 5 — Scrape-health trust panel so gaps cannot masquerade as zero traffic
up{job="labflow-backend"}</code></pre>
<p><strong>Output mong đợi sau khi sửa:</strong></p>
<div class="out">=== TASK 2: LYING CHARTS PART 1 — LIES 1, 2, 3, 4 (Lesson 10.2) ===
[Lie 1 · Y-axis] range=0.40%..0.44% delta=0.04pp | autoSwing=100.0% vs zeroBasedSwing=0.04% -&gt; verdict=FLAT_NOISE
[Lie 2 · Quantile 7d] normal1h=375.0ms incident1h=4000.0ms | WRONG mean(p99)=439.7ms (shrink=9.1x, breach=false) | RIGHT pooled histogram_quantile=2690.5ms (breach=true)
[Lie 3 · Counter rate()]
  10:05 raw=13000 delta=3000 rate=10.0 req/s reset=false
  10:10 raw=19000 delta=6000 rate=20.0 req/s reset=false
  10:15 raw=22000 delta=3000 rate=10.0 req/s reset=false
  10:20 raw=23500 delta=1500 rate=5.0 req/s reset=false
  10:25 raw=2400 delta=2400 rate=8.0 req/s reset=true
[Lie 4 · Missing denominator]
  tuesday-peak: 47 err/min on 5000 req/min -&gt; 0.94% -&gt; NORMAL
  night-outage: 47 err/min on 60 req/min -&gt; 78.33% -&gt; CRITICAL_OUTAGE
checks: lie1=true lie2=true lie3=true lie4=true
TASK 2 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>02-lying-charts-part1.mjs</code> thoát <code>0</code> với <code>checks: lie1=true lie2=true lie3=true lie4=true</code> và <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 3 — Phá Nói dối 5–6 (Khoảng trống &amp; Mean ẩn) cùng Bẫy hai trục (Bài 10.2)</h4>
<p><strong>Vì sao làm bước này:</strong> Hai sai lầm đốt thời gian nhất giữa sự cố là nhìn khoảng trống hết giờ quét của Prometheus rồi tưởng "lưu lượng đã dừng" (Bài 5.5 + 10.2 Nói dối 5), đọc con số <code>Mean</code> mặc định ở chú giải thay vì <code>Max</code>/<code>Last</code> (Nói dối 6), và tin vào một đồ thị hai trục RSS + độ trễ khiến bạn mất cả tiếng săn rò rỉ bộ nhớ oan (Luật bố trí 1 &amp; Bẫy).</p>
<p>Chạy script kiểm bộ khởi đầu trước:</p>
<pre><code class="language-bash">node 03-lying-charts-part2.mjs</code></pre>
<div class="out">=== TASK 3: LYING CHARTS PART 2 — GAPS (up), HIDDEN MEAN &amp; DUAL-AXIS TRAP (Lesson 10.2) ===
[Lie 5 · Gap] gap-scrape-timeout -&gt; diagnosis=TODO isTrafficZero=true
[Lie 5 · Gap] gap-container-restart -&gt; diagnosis=TODO isTrafficZero=true
[Lie 5 · Gap] gap-real-zero-traffic -&gt; diagnosis=TODO isTrafficZero=true
[Lie 6 · Legend] Lesson 4.2 baseline: mean=39.5ms vs p50=15.2ms / p99=989.4ms
[Lie 6 · Legend] 12-pt p99 series: mean=0.0ms max=0.0ms last=0.0ms | ['mean'] flagged=false | ['max','last'] flagged=false
[Layout Rule 1 · Dual-Axis] mixedUnits=false pearsonR=0.0000 correlationProvesCausation=true
  recommendation: TODO
checks: lie5=false lie6=false dualAxis=false
TASK 3 AUDIT : FAIL</div>
<p><strong>Việc bạn phải làm:</strong> cài đặt ba hàm trong <code>lib/dashboard-kit.mjs</code>:</p>
<ol>
  <li><strong>Nói dối 5 — <code>diagnoseGapWithUp(gapCase)</code>:</strong> kiểm tra <code>up</code> trước tiên! Nếu <code>up === 0</code> thì trả <code>SCRAPE_TIMEOUT_OUR_FAULT</code> hoặc <code>TARGET_RESTARTING_OUR_FAULT</code> kèm <code>isTrafficZero: false</code>; chỉ khi <code>up === 1 &amp;&amp; requestRate === 0</code> mới kết luận <code>GENUINE_ZERO_TRAFFIC</code> (<code>isTrafficZero: true</code>).</li>
  <li><strong>Nói dối 6 — <code>auditLatencyLegend(p99SeriesMs, legendCalcs)</code>:</strong> tính <code>meanMs</code> (<code>525,8 ms</code>), <code>maxMs</code> (<code>4.000,0 ms</code>) và <code>lastMs</code> (<code>4.000,0 ms</code>); gắn cờ <code>hasHiddenMean = true</code> mỗi khi <code>legendCalcs</code> chứa <code>'mean'</code> hoặc thiếu <code>'max'</code> / <code>'last'</code>; đề xuất <code>['max', 'last']</code>.</li>
  <li><strong>Luật bố trí 1 — <code>detectSpuriousDualAxis(panel)</code>:</strong> tính hệ số tương quan Pearson <code>r</code> giữa <code>rssMb</code> và <code>p99Ms</code> (<code>r = 0,8774</code>), phát hiện <code>mixedUnits = true</code>, khẳng định <code>correlationProvesCausation: false</code>, và khuyến nghị tách thành hai ô xếp chồng dùng chung con trỏ thời gian rồi kiểm chứng bằng trace hoặc log.</li>
</ol>
<p><strong>Output mong đợi sau khi sửa:</strong></p>
<div class="out">=== TASK 3: LYING CHARTS PART 2 — GAPS (up), HIDDEN MEAN &amp; DUAL-AXIS TRAP (Lesson 10.2) ===
[Lie 5 · Gap] gap-scrape-timeout -&gt; diagnosis=SCRAPE_TIMEOUT_OUR_FAULT isTrafficZero=false
[Lie 5 · Gap] gap-container-restart -&gt; diagnosis=TARGET_RESTARTING_OUR_FAULT isTrafficZero=false
[Lie 5 · Gap] gap-real-zero-traffic -&gt; diagnosis=GENUINE_ZERO_TRAFFIC isTrafficZero=true
[Lie 6 · Legend] Lesson 4.2 baseline: mean=39.5ms vs p50=15.2ms / p99=989.4ms
[Lie 6 · Legend] 12-pt p99 series: mean=525.8ms max=4000.0ms last=4000.0ms | ['mean'] flagged=true | ['max','last'] flagged=false
[Layout Rule 1 · Dual-Axis] mixedUnits=true pearsonR=0.8774 correlationProvesCausation=false
  recommendation: Split into two stacked panels with a shared time cursor, then verify the hypothesis with a trace or log (correlation is a prompt, never a finding).
checks: lie5=true lie6=true dualAxis=true
TASK 3 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>03-lying-charts-part2.mjs</code> thoát <code>0</code> với <code>checks: lie5=true lie6=true dualAxis=true</code> và <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 4 — Nối đường 3 cú bấm &amp; bắt các mối nối đứt ngầm (Bắt lỗi · Bài 10.3)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Bài 10.3</a> là đích đến của cả khoá học: đi từ cảnh báo tới đúng request hỏng của một người dùng trong <strong>60 giây và 3 cú bấm</strong> — và chạy bài kiểm 2 phút hằng tháng để phát hiện mối nối đứt trong im lặng (lệch thời hạn lưu, tắt nhầm <code>filterByTraceID</code>) trước khi sự cố 3 giờ sáng phát hiện hộ bạn.</p>
<p>Chạy bộ khởi đầu trước để thấy cả bốn chỗ đứt dây:</p>
<pre><code class="language-bash">node 04-three-clicks-and-links.mjs</code></pre>
<div class="out">=== TASK 4: THREE CLICKS TO ROOT CAUSE &amp; SILENT LINK BREAKAGE (Lesson 10.3) ===
[Click 1 · Metric -&gt; Trace] exemplarCount=0 slowestTraceId=null childSpan=none share=0.0%
[Click 2 · Trace -&gt; Log] shift=[0ms, +0ms] filterByTraceID=false -&gt; matched=0 foreign=-1 preSpanContext=false
[Click 2 · Negative test] filterByTraceID=false leaks foreignLogs=0 (proves silent evidence pollution!)
[Click 3 · Log -&gt; Error -&gt; User] sentryEventId=null issue=none requestId=null userId=null
[Wiring &amp; Monthly Drill] violations=1 wiringOrderOk=false stale30h=NOT_SAMPLED fresh0.5h=NOT_SAMPLED
  ! TODO: implement auditDatasourcesAndLinkHealth()
checks: click1=false click2=false click3=false drill=false
TASK 4 AUDIT : FAIL</div>
<p><strong>Việc bạn phải làm:</strong></p>
<ol>
  <li><strong>Sửa <code>configs/datasources.labflow.json</code>:</strong>
    <ul>
      <li>Tempo <code>tracesToLogs</code>: đặt <code>tags: [{"key":"service.name","value":"container"}]</code>, <code>spanStartTimeShift: "-5m"</code>, <code>spanEndTimeShift: "5m"</code> và <code>filterByTraceID: true</code>.</li>
      <li>Loki <code>derivedFields</code>: sửa regex <code>sentryEventId</code> để bắt đủ <strong>32</strong> ký tự hex (<code>&#92;"sentryEventId&#92;":&#92;"([a-f0-9]{32})&#92;"</code>), và thêm trường dẫn xuất thứ hai cho <code>traceId</code> trỏ ngược về <code>tempo</code>.</li>
      <li>Sửa <code>wiringOrder</code> theo đúng thứ tự ưu tiên 4 bước của Bài 10.3: <code>log_trace_and_request_id</code> → <code>alert_dashboard_link</code> → <code>derived_fields</code> → <code>exemplars</code>.</li>
    </ul>
  </li>
  <li><strong>Hoàn thiện <code>lib/three-clicks-kit.mjs</code>:</strong>
    <ul>
      <li><code>recordHistogramWithExemplars()</code>, <code>formatOpenMetricsWithExemplars()</code> và <code>extractSlowestExemplarTraceId()</code>: gắn exemplar <code>{trace_id="..."}</code> vào đúng ô histogram phù hợp đầu tiên theo định dạng OpenMetrics để Bấm 1 nhảy thẳng vào <code>4bf92f3577b34da6a3ce929d0e0e4736</code> (nơi span con <code>outbound.llm_gateway</code> ngốn <code>30.002 ms = 99,4%</code> — đúng Hình 4 của <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-4-doc-bieu-do-thac">Bài 6.4</a>!).</li>
      <li><code>parseDurationShiftMs()</code> và <code>click2TraceToLogs()</code>: áp cửa sổ dịch giờ <code>-5m/+5m</code> và tuân thủ <code>filterByTraceID</code> — trả về <code>{ logs, foreignLogCount, hasPreSpanContext }</code>, trong đó <strong><code>hasPreSpanContext</code></strong> là <code>true</code> khi danh sách log trả về có ít nhất một dòng cùng <code>traceId</code> với <code>log.tsMs &lt; trace.rootStartMs</code> (chứng minh <code>-5m</code> tóm được dòng <code>llm_request_prepared</code> trước span gồm model + <code>48.200</code> ký tự, trong khi tắt <code>filterByTraceID</code> làm lọt <code>2</code> dòng log của request khác!).</li>
      <li><code>click3LogToError()</code>: áp regex <code>sentryEventId</code> của Loki để mở sự cố <code>LABFLOW-418</code>, lấy ra <code>requestId: req-lf-88412</code> và <code>userId: usr-cuong-se1801</code>, đồng thời tạo <strong><code>linkUrl</code></strong> bằng cách lấy chuỗi <code>url</code> của trường dẫn xuất <code>sentryEventId</code> rồi thay <code>&#36;{__value.raw}</code> bằng đúng ID 32 ký tự hex vừa bắt được.</li>
      <li><code>auditDatasourcesAndLinkHealth()</code>: kiểm tra cấu hình nguồn dữ liệu, thứ tự nối dây, VÀ gắn nhãn mọi exemplar cũ hơn <code>retention.tracesHours</code> (<code>24h</code>) là <code>RETENTION_MISMATCH_EMPTY_TRACE</code> thay vì báo nhầm <code>NOT_SAMPLED</code>.</li>
    </ul>
  </li>
</ol>
<p>Mã mẫu Node.js trên VPS dùng đúng API <code>prom-client</code> thật để phát exemplar và nối 4 trụ cột trong Express (chỉ minh hoạ — không kèm <code>.out</code>):</p>
<pre><code class="language-javascript">// Mẫu tham khảo chạy trên VPS (prom-client OpenMetrics exemplar — không chạy trực tiếp trong lab):
import { Histogram, Registry } from 'prom-client';

const register = new Registry();
// 1. Exemplar chỉ được xuất ra ở định dạng OpenMetrics (định dạng text mặc định của Prometheus sẽ bỏ exemplar)
register.setContentType(Registry.OPENMETRICS_CONTENT_TYPE);

const httpDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 35],
  enableExemplars: true, // 2. Bắt buộc bật để prom-client lưu exemplar trên từng bucket
  registers: [register],
});

// 3. prom-client nhận object { labels, value, exemplarLabels } (KHÔNG nhận tham số vị trí thứ ba!)
httpDuration.observe({
  labels: { method, route },
  value: durationSeconds,
  exemplarLabels: { traceID: currentContext()?.traceId },
});

// Bộ xử lý lỗi Express nối đủ 4 trụ cột (Bài 7.4 &amp; 10.3):
logger.error('Express error handler', {
  requestId: ctx?.requestId,    // tra cứu từ ảnh chụp màn hình của người dùng
  traceId: ctx?.traceId,        // mở biểu đồ thác Tempo
  sentryEventId: eventId,       // mở nhóm lỗi Sentry qua Loki derivedFields
});</code></pre>
<div class="callout warn">
  <p><strong>Lưu ý khi triển khai lên VPS (khác dạng rút gọn ở Bài 10.3):</strong> Bài 10.3 minh hoạ ngắn gọn bằng 3 tham số <code>httpDuration.observe({ method, route }, durationSeconds, { traceID })</code>, nhưng <code>prom-client</code> thật không nhận exemplar qua tham số thứ ba — chép nguyên dạng đó lên VPS sẽ không hiện chấm exemplar nào trên Grafana. Để chạy thật, bạn BẮT BUỘC phải: (1) khởi tạo <code>Histogram</code> với <code>enableExemplars: true</code> và gọi dạng object <code>observe({ labels, value, exemplarLabels })</code> như trên, (2) đặt content type của registry sang <code>Registry.OPENMETRICS_CONTENT_TYPE</code>, và (3) bật cờ <code>--enable-feature=exemplar-storage</code> khi chạy Prometheus.</p>
</div>
<p><strong>Output mong đợi sau khi sửa:</strong></p>
<div class="out">=== TASK 4: THREE CLICKS TO ROOT CAUSE &amp; SILENT LINK BREAKAGE (Lesson 10.3) ===
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="0.05"} 1 # {trace_id="11111111111111111111111111111111"} 0.042 1789394810.1
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="0.25"} 2 # {trace_id="22222222222222222222222222222222"} 0.185 1789394825.4
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="35"} 3 # {trace_id="4bf92f3577b34da6a3ce929d0e0e4736"} 30.184 1789394852.0
[Click 1 · Metric -&gt; Trace] exemplarCount=3 slowestTraceId=4bf92f3577b34da6a3ce929d0e0e4736 childSpan=outbound.llm_gateway share=99.4%
[Click 2 · Trace -&gt; Log] shift=[-300000ms, +300000ms] filterByTraceID=true -&gt; matched=2 foreign=0 preSpanContext=true
[Click 2 · Negative test] filterByTraceID=false leaks foreignLogs=2 (proves silent evidence pollution!)
[Click 3 · Log -&gt; Error -&gt; User] sentryEventId=9f86d081884c7d659a2feaa0c55ad015 issue=LABFLOW-418 requestId=req-lf-88412 userId=usr-cuong-se1801
[Wiring &amp; Monthly Drill] violations=0 wiringOrderOk=true stale30h=RETENTION_MISMATCH_EMPTY_TRACE fresh0.5h=OK
checks: click1=true click2=true click3=true drill=true
TASK 4 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>04-three-clicks-and-links.mjs</code> thoát <code>0</code>, in đủ 3 dòng OpenMetrics exemplar, <code>foreign=0 preSpanContext=true</code> (phép thử âm chứng minh <code>foreignLogs=2</code>), <code>issue=LABFLOW-418</code>, <code>stale30h=RETENTION_MISMATCH_EMPTY_TRACE</code> và <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 5 — Hoàn thành Phiếu thiết kế bảng &amp; 3 cú bấm gồm 8 mục (Tổng hợp Chương 10)</h4>
<p><strong>Vì sao làm bước này:</strong> Code chạy xanh là điều kiện cần, nhưng khi đi làm và phỏng vấn bạn phải bảo vệ được <em>vì sao</em> mỗi ô tồn tại, viết đúng câu PromQL không đoán mò và trình bày mạch lạc thứ tự nối dây 4 bước.</p>
<p>Chạy script chấm trên phiếu khởi đầu trước (Mục 1 đã điền mẫu):</p>
<pre><code class="language-bash">node 05-dashboard-sheet-audit.mjs</code></pre>
<div class="out">=== TASK 5: CHAPTER 10 DASHBOARD &amp; 3-CLICK OPS SHEET AUDIT ===
Section 1 (3 audiences &amp; time windows (1h / 6h / 30d)): PASS
Section 2 (4 diagnostic rows &amp; deploy annotations): FAIL
Section 3 (Panel justification test &amp; hindsight decoration trap): FAIL
Section 4 (Fix Lies 1-4 (yMin=0, $__rate_interval, rate(), denominator)): FAIL
Section 5 (Fix Lies 5-6 (up, Max/Last legend) &amp; dual-axis trap): FAIL
Section 6 (3-click path on /api/v1/notes (exemplar, ±5m + filterByTraceID, derivedFields)): FAIL
Section 7 (4-step wiring priority order (log traceId first, exemplar last)): FAIL
Section 8 (Monthly 2-minute drill (24h trace vs 30d metric retention &amp; filterByTraceID)): FAIL
DASHBOARD SHEET SCORE: 1/8
TASK 5 AUDIT : FAIL</div>
<p><strong>Việc bạn phải làm:</strong> mở tệp <code>phieu-bang-theo-doi.md</code> và điền đầy đủ Mục 2 tới Mục 8 (bằng tiếng Việt hoặc tiếng Anh) dùng đúng số đo LabFlow và công thức PromQL từ Nhiệm vụ 1–4, rồi chạy lại <code>node 05-dashboard-sheet-audit.mjs</code>.</p>
<p><strong>Output mong đợi sau khi hoàn thành đủ 8 mục:</strong></p>
<div class="out">=== TASK 5: CHAPTER 10 DASHBOARD &amp; 3-CLICK OPS SHEET AUDIT ===
Section 1 (3 audiences &amp; time windows (1h / 6h / 30d)): PASS
Section 2 (4 diagnostic rows &amp; deploy annotations): PASS
Section 3 (Panel justification test &amp; hindsight decoration trap): PASS
Section 4 (Fix Lies 1-4 (yMin=0, $__rate_interval, rate(), denominator)): PASS
Section 5 (Fix Lies 5-6 (up, Max/Last legend) &amp; dual-axis trap): PASS
Section 6 (3-click path on /api/v1/notes (exemplar, ±5m + filterByTraceID, derivedFields)): PASS
Section 7 (4-step wiring priority order (log traceId first, exemplar last)): PASS
Section 8 (Monthly 2-minute drill (24h trace vs 30d metric retention &amp; filterByTraceID)): PASS
DASHBOARD SHEET SCORE: 8/8
TASK 5 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>05-dashboard-sheet-audit.mjs</code> thoát <code>0</code> với <code>DASHBOARD SHEET SCORE: 8/8</code> và <code>TASK 5 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 6 — Diễn tập HTTP sống 60 giây cho đường 3 cú bấm &amp; bài kiểm hằng tháng (127.0.0.1:19534–19536)</h4>
<p><strong>Vì sao làm bước này:</strong> Dựng cả bốn trụ cột thành các máy chủ HTTP thật giúp bạn kiểm chứng toàn bộ cấu hình và mã tương quan chạy thông suốt qua mạng cục bộ — từ quét exemplar OpenMetrics trên <code>/metrics</code>, gọi Tempo lấy biểu đồ thác, gọi Loki với <code>±5m</code> + <code>filterByTraceID</code>, tới mở sự cố Sentry và kiểm luôn cả hai ca hỏng của bài tập 2 phút hằng tháng (trong đó trace cũ <code>30h</code> có mặt thật trong <code>data/incident-pillars.json</code> kèm các span nên mã <code>404</code> đến từ đúng điều kiện <code>ageHours &gt; retention.tracesHours (24h)</code>, không phải do thiếu ID).</p>
<p>Trước khi sửa, bộ khởi đầu khi chạy <code>serve-three-clicks-demo.mjs</code> sẽ cho thấy toàn bộ 4 pha đều gãy:</p>
<div class="out">=== TASK 6: LIVE 3-CLICK HTTP DRILL (127.0.0.1:19534-19536) ===
[Phase 1 · 0s-10s Dashboards] 3am(panels=-1, window=missing, p99=4000ms, err=3%) | investigate(panels=-1, window=missing, deployAnn=false, loopLag=12ms, dbWait=0, up=1)
[Phase 2 · 25s Click 1] /metrics status=200 exemplarTraceId=null -&gt; Tempo SKIP dominantSpan=none (0ms, 0.0%)
[Phase 3 · 40s-60s Click 2 &amp; 3] Loki logs=0 foreign=-1 preSpan=false -&gt; Sentry SKIP issue=none user=none req=none
[Phase 4 · Monthly Drill] stale30hHttp=404 (trace expired past retention) auditStatus=NOT_SAMPLED | leakyFilterForeignLogs=0
phases: p1=false p2=false p3=false p4=false
TASK 6 AUDIT : FAIL</div>
<p>Giờ chạy <code>serve-three-clicks-demo.mjs</code> sau khi bạn đã sửa xong Nhiệm vụ 1–4 (cả 3 server cục bộ tự đóng sạch trong dưới 1 giây):</p>
<pre><code class="language-bash">node serve-three-clicks-demo.mjs</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành Nhiệm vụ 1–4:</strong></p>
<div class="out">=== TASK 6: LIVE 3-CLICK HTTP DRILL (127.0.0.1:19534-19536) ===
[Phase 1 · 0s-10s Dashboards] 3am(panels=4, window=1h, p99=4000ms, err=3%) | investigate(panels=12, window=6h, deployAnn=true, loopLag=12ms, dbWait=0, up=1)
[Phase 2 · 25s Click 1] /metrics status=200 exemplarTraceId=4bf92f3577b34da6a3ce929d0e0e4736 -&gt; Tempo 200 dominantSpan=outbound.llm_gateway (30002ms, 99.4%)
[Phase 3 · 40s-60s Click 2 &amp; 3] Loki logs=2 foreign=0 preSpan=true -&gt; Sentry 200 issue=LABFLOW-418 user=usr-cuong-se1801 req=req-lf-88412
[Phase 4 · Monthly Drill] stale30hHttp=404 (trace expired past retention) auditStatus=RETENTION_MISMATCH_EMPTY_TRACE | leakyFilterForeignLogs=2
phases: p1=true p2=true p3=true p4=true
TASK 6 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>serve-three-clicks-demo.mjs</code> thoát <code>0</code> với cả 4 pha xanh (<code>phases: p1=true p2=true p3=true p4=true</code>) và <code>TASK 6 AUDIT : PASS</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — thêm một "ô hồi cố" sau mỗi đêm sự cố.</strong> Phản xạ sau một ca trực mệt mỏi là "thêm ngay đồ thị độ sâu hàng đợi đó lên bảng chính". Nhưng đồ thị ấy chỉ có ích cho người đã biết sẵn đáp án đêm qua — sang sự cố <em>kế tiếp</em> (vốn khác hẳn), nó chỉ là ô thứ 29 bạn phải cuộn qua. Trong buổi rút kinh nghiệm, câu hỏi đúng phải là: <em>"Ở phút thứ mấy ta rẽ nhầm đường, và cái ô nào lẽ ra đã bẻ lái ta LÚC ĐÓ?"</em> Thường ô đó đã nằm sẵn trên bảng rồi — cách chữa là xếp lại thứ tự hoặc xoá bớt rác, không phải vẽ thêm.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — tin vào tương quan hai trục hoặc chuỗi 3 cú bấm không bao giờ kiểm thử.</strong> Đặt bộ nhớ RSS và độ trễ <code>p99</code> lên chung một đồ thị hai trục sẽ khiến mọi xu hướng cùng đi lên (<code>r = 0,8774</code>) trông như "áp lực bộ nhớ gây chậm" — cái đồ thị vừa gợi giả thuyết vừa có vẻ tự xác nhận nó. Luôn coi tương quan trên bảng là lời <em>nhắc</em> đi kiểm trace/log, tuyệt đối không phải kết luận. Nguy hiểm không kém: không kiểm tra mối nối hằng tháng — khi trace (24 giờ) hết hạn trước chỉ số (30 ngày) hoặc khi <code>filterByTraceID</code> bị tắt nhầm, giao diện chẳng báo lỗi nào mà lặng lẽ mở ra trace rỗng hoặc log của request khác.</p>
</div>
<ul>
  <li><strong>Triệu chứng:</strong> Khi phóng xa 7 ngày, cú sự cố độ trễ 4 giây hôm qua chỉ còn là một gợn nhẹ <code>440 ms</code>. <strong>Nguyên nhân:</strong> Lấy trung bình các giá trị <code>p99</code> từng giờ (hoặc dùng cửa sổ <code>[5m]</code> cố định rồi để giao diện gom trung bình vào điểm ảnh). <strong>Cách sửa:</strong> Dùng đúng <code>histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[&#36;__rate_interval])))</code> để mỗi điểm vẽ tự nới cửa sổ theo <code>&#36;__rate_interval</code>, cộng các bucket thô trong cửa sổ điểm đó trước rồi tính phân vị sau cùng.</li>
  <li><strong>Triệu chứng:</strong> Đồ thị tốc độ request xuất hiện một khoảng trống, có người vội đổ lỗi cho Cloudflare hoặc <code>nginx</code>. <strong>Nguyên nhân:</strong> Prometheus quét hết giờ (Bài 5.5) hoặc container vừa khởi động lại chưa kịp quét lượt đầu — nên <em>mọi</em> chỉ số đều rỗng. <strong>Cách sửa:</strong> Đặt ô <code>up{job="labflow-backend"}</code> ở Hàng 3 bảng điều tra; chỉ kết luận mất lưu lượng khi <code>up = 1</code> và <code>rate = 0</code>.</li>
  <li><strong>Triệu chứng:</strong> Bấm chấm exemplar mở ra trace thật, nhưng bấm "Log của span này" lại trống trơn hoặc hiện log của request khác. <strong>Nguyên nhân:</strong> Làm exemplar (bước 4) trước khi đưa <code>traceId</code> vào mọi dòng log (bước 1), HOẶC quên bật <code>filterByTraceID: true</code> / để <code>spanStartTimeShift: "0m"</code>. <strong>Cách sửa:</strong> Luôn nối đúng thứ tự: log <code>traceId</code>+<code>requestId</code> → liên kết bảng trong cảnh báo → trường dẫn xuất Loki → exemplar, kèm <code>±5m</code> + <code>filterByTraceID: true</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>click3LogToError()</code> trả về <code>null</code> dù dòng log lỗi rõ ràng có <code>sentryEventId</code>. <strong>Nguyên nhân:</strong> Regex trong <code>configs/datasources.labflow.json</code> chỉ khớp <code>[a-f0-9]{16}</code> thay vì đủ 32 ký tự hex của Sentry event ID. <strong>Cách sửa:</strong> Khoá chặt nhóm 32 ký tự <code>&#92;"sentryEventId&#92;":&#92;"([a-f0-9]{32})&#92;"</code> và viết bài kiểm regex trên dòng log JSON thật.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm từng nhiệm vụ trước. Chỉ mở từng tầng gợi ý khi thật sự kẹt.</p>
<details>
  <summary>Gợi ý 1 — Hướng nghĩ tổng thể cho cả 6 nhiệm vụ</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Hãy nghĩ 3 khán giả ứng với 3 ngân sách chú ý khác nhau hẳn: 10 giây nửa tỉnh trên điện thoại (<code>3am</code>, <code>1h</code>, ≤ 4 ô số to), 10 phút trên laptop đọc từ trên xuống (<code>investigate</code>, <code>6h</code>, 12–15 ô theo 4 hàng + chú thích deploy + <code>up</code>), và 10 phút hằng tháng bên tách cà phê (<code>planning</code>, <code>30d</code>).</li>
    <li><strong>Nhiệm vụ 2 &amp; 3:</strong> Mỗi đồ thị nói dối phá đúng một bất biến toán học: độ lớn cần mốc <code>0</code>; phân vị không cộng trung bình được (cộng ô trước, nội suy sau); counter là tích phân cộng dồn nên phải lấy đạo hàm <code>rate()</code> có bắt reset; số đếm cần mẫu số; khoảng trống cần nhịp tim thu thập <code>up</code>; chú giải cần <code>Max</code>/<code>Last</code> thay vì <code>Mean</code>.</li>
    <li><strong>Nhiệm vụ 4 &amp; 6:</strong> Đi theo đúng chuỗi truyền ID: <code>exemplar trên ô histogram → traceId</code> → <code>Tempo trace [rootStartMs - 5m, rootEndMs + 5m] + filterByTraceID → log Loki</code> → <code>regex derivedFields → sentryEventId → sự cố Sentry → requestId/userId</code>.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 2 — Công thức chính xác &amp; khoá cấu hình cần kiểm</summary>
  <ul>
    <li><strong>Nội suy tuyến tính histogram (Nhiệm vụ 2):</strong> gọi <code>total = cumulativeCounts[cuối]</code>, <code>rank = phi * total</code>. Duyệt các ô với <code>prevBound = 0</code>, <code>prevCount = 0</code>. Ở ô đầu tiên thoả <code>count &gt;= rank</code>, trả về <code>(prevBound + (bound - prevBound) * (rank - prevCount) / (count - prevCount)) * 1000</code>.</li>
    <li><strong>Xử lý reset counter (Nhiệm vụ 2):</strong> khi <code>curr.value &lt; prev.value</code> nghĩa là tiến trình vừa khởi động lại đưa counter về 0, nên lấy <code>delta = curr.value</code> và đặt <code>resetDetected = true</code>, rồi chia cho <code>stepSec</code> (<code>300</code>).</li>
    <li><strong>Hệ số tương quan Pearson (Nhiệm vụ 3):</strong> <code>r = sum((xi - mx)(yi - my)) / sqrt(sum((xi - mx)^2) * sum((yi - my)^2))</code>.</li>
    <li><strong>Định dạng exemplar OpenMetrics (Nhiệm vụ 4):</strong> chỉ gắn vào ô <em>đầu tiên</em> thoả <code>obs.durationSec &lt;= le</code>, dạng <code>http_request_duration_seconds_bucket{method="...",route="...",le="..."} &lt;count&gt; # {trace_id="&lt;32-hex&gt;"} &lt;val&gt; &lt;ts&gt;</code>.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 3 — Danh sách ca biên mà các script kiểm sẽ thử</summary>
  <ul>
    <li><strong>Các bẫy chống hardcode Nhiệm vụ 1:</strong> <code>01-audience-and-layout.mjs</code> vừa truyền một cấu hình giả hỏng vào <code>auditDashboardPortfolio()</code> (yêu cầu bắt được <code>&gt;= 6</code> lỗi), vừa nhân bản cấu hình đạt chuẩn của bạn để cố tình đổi <code>yMin</code> của một ô thành <code>null</code> và <code>threshold</code> của một ô bảng điều tra thành <code>null</code> — cả hai phép đột biến này đều phải bị bắt ít nhất 1 lỗi.</li>
    <li><strong>Phép kiểm trực tiếp phân vị Nhiệm vụ 2:</strong> <code>02-lying-charts-part1.mjs</code> gọi trực tiếp <code>histogramQuantile(0.5, [0.1, 0.5, 1.0, '+Inf'], [20, 80, 100, 100])</code> và yêu cầu kết quả đúng <code>300.0 ms</code>.</li>
    <li><strong>Phép thử âm &amp; dòng log trước span ở Nhiệm vụ 4:</strong> dòng <code>llm_request_prepared</code> có <code>tsMs = 1789394820800</code>, sớm hơn <code>trace.rootStartMs = 1789394821816</code> đúng <code>1.016 ms</code> — nên bắt buộc phải có <code>spanStartTimeShift: "-5m"</code> (<code>-300000 ms</code>) mới tóm được! Và <code>click2TraceToLogs()</code> phải thật sự bỏ lọc <code>traceId</code> khi <code>filterByTraceID === false</code> để phép thử âm chứng minh <code>foreignLogCount === 2</code>.</li>
    <li><strong>Phiếu vận hành Nhiệm vụ 5:</strong> Nhớ xếp Mục 7 theo đúng thứ tự: <code>traceId</code> trong log trước → liên kết bảng trong annotation cảnh báo → trường dẫn xuất Loki → exemplar sau cùng.</li>
  </ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1: Tách 3 bảng theo khán giả + bộ kiểm toán bảng</td><td>2</td><td><code>node 01-audience-and-layout.mjs</code> in <code>violations=0</code>, qua cả 3 bẫy chống hardcode và <code>TASK 1 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 2: Vạch trần &amp; sửa 4 đồ thị nói dối đầu</td><td>2</td><td><code>node 02-lying-charts-part1.mjs</code> in <code>lie1=true lie2=true lie3=true lie4=true</code> và <code>PASS</code></td></tr>
    <tr><td>Nhiệm vụ 3: Đọc khoảng trống bằng <code>up</code>, sửa chú giải <code>Mean</code> &amp; bẫy hai trục</td><td>1.5</td><td><code>node 03-lying-charts-part2.mjs</code> in <code>lie5=true lie6=true dualAxis=true</code> và <code>PASS</code></td></tr>
    <tr><td>Nhiệm vụ 4: Exemplar OpenMetrics, chuỗi 3 cú bấm &amp; bài kiểm lệch lưu trữ</td><td>2</td><td><code>node 04-three-clicks-and-links.mjs</code> in <code>click1=true click2=true click3=true drill=true</code> và <code>PASS</code></td></tr>
    <tr><td>Nhiệm vụ 5: Phiếu vận hành Chương 10 đủ 8 mục</td><td>1</td><td><code>node 05-dashboard-sheet-audit.mjs</code> in <code>DASHBOARD SHEET SCORE: 8/8</code> và <code>PASS</code></td></tr>
    <tr><td>Nhiệm vụ 6: Diễn tập HTTP sống 3 cú bấm &amp; đứt ngầm (<code>:19534–19536</code>)</td><td>1.5</td><td><code>node serve-three-clicks-demo.mjs</code> in <code>phases: p1=true p2=true p3=true p4=true</code> và <code>PASS</code></td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 6 script kiểm thoát mã <code>0</code> không sửa script kiểm hay <code>data/*.json</code></td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <p><strong>Giải thích vì sao từng quyết định được chọn:</strong></p>
  <ul>
    <li><strong>Tách 1 bảng tổng thành 3 bảng (<code>dashboards.labflow.json</code>):</strong> Tách riêng <code>1h</code> (<code>3am</code>), <code>6h</code> (<code>investigate</code>) và <code>30d</code> (<code>planning</code>) đảm bảo cú gai 4 giây giữa sự cố không bao giờ bị nén thành 1 điểm ảnh vô hình. Xếp 12 ô điều tra theo Hàng 1→4 giúp mắt loại trừ cả một tầng hệ thống trong vài giây (Hàng 1 đỏ, Hàng 2–3 Node và DB đều xanh → khoanh ngay cổng gọi ra ngoài hoặc chú thích deploy!).</li>
    <li><strong>Cộng ô histogram trước rồi mới tính <code>p99</code> (<code>dashboard-kit.mjs</code>):</strong> Lấy trung bình <code>p99</code> từng giờ cào bằng 165 giờ vắng với 3 giờ cao điểm sự cố, làm <code>4.000 ms</code> tụt còn <code>439,7 ms</code> (xanh giả). Cộng các ô cộng dồn cả 168 giờ trước rồi nội suy <code>histogram_quantile(0.99)</code> sau cùng mô phỏng đúng nguyên tắc "cộng bucket trước, tính phân vị sau" cho một cửa sổ 7 ngày (<code>2.690,5 ms</code>, vượt SLO 1 giây). Còn trên đồ thị 7 ngày của Grafana, <code>&#36;__rate_interval</code> không gộp cả 168 giờ thành một con số <code>2.690,5 ms</code> — nó nới cửa sổ <code>rate()</code> của từng điểm vẽ theo bước vẽ và chu kỳ quét để mỗi điểm cộng bucket trong cửa sổ riêng của mình trước khi tính <code>histogram_quantile</code>.</li>
    <li><strong>Bắt buộc <code>±5m</code> + <code>filterByTraceID: true</code> + regex 32-hex (<code>datasources.labflow.json</code> &amp; <code>three-clicks-kit.mjs</code>):</strong> Dịch thời gian <code>-5m</code> giữ lại dòng ngữ cảnh trước span (<code>llm_request_prepared</code> xuất hiện sớm hơn 1,0 giây), còn <code>filterByTraceID: true</code> chặn sạch 2 dòng log của request khác trong cùng cửa sổ 10 phút. Kiểm tra <code>ageHours &gt; retention.tracesHours</code> chặn hiểu nhầm giữa hết hạn lưu 24 giờ với "không được lấy mẫu".</li>
  </ul>
  <p><strong>1. <code>configs/dashboards.labflow.json</code>:</strong></p>
  <pre><code class="language-json">{
  "service": "labflow",
  "dashboards": [
    {
      "id": "labflow-3am",
      "title": "LabFlow — 3 AM Triage (Do I get out of bed?)",
      "audience": "3am",
      "defaultTimeRange": "1h",
      "deployAnnotations": true,
      "panels": [
        {
          "id": "t1",
          "row": 1,
          "title": "Is LabFlow reachable from outside (2 regions)?",
          "type": "stat",
          "unit": "bool",
          "query": "min(probe_success{service=&#92;"labflow&#92;"})",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 1,
          "justification": "I add external probe status so when alerted at 3 AM, I distinguish total site outage from partial degradation."
        },
        {
          "id": "t2",
          "row": 1,
          "title": "What is the 5xx error ratio over the last 5m?",
          "type": "stat",
          "unit": "percent",
          "query": "100 * sum(rate(http_requests_total{code=~&#92;"5..&#92;"}[5m])) / sum(rate(http_requests_total[5m]))",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 1.0,
          "justification": "I add 5m error ratio so when paged, I distinguish active user-facing 5xx failure from transient noise."
        },
        {
          "id": "t3",
          "row": 1,
          "title": "What is the p99 latency over the last 5m?",
          "type": "stat",
          "unit": "ms",
          "query": "1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 1000,
          "justification": "I add 5m p99 latency so when users report slowness, I distinguish severe tail slowdown from normal speed."
        },
        {
          "id": "t4",
          "row": 1,
          "title": "How much 30-day SLO error budget remains?",
          "type": "stat",
          "unit": "min",
          "query": "labflow_slo_budget_remaining_minutes",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 10,
          "justification": "I add remaining 30d budget so when woken up, I distinguish an urgent budget-draining outage from a low-impact blip."
        }
      ]
    },
    {
      "id": "labflow-investigate",
      "title": "LabFlow — Incident Investigation (Where is the problem?)",
      "audience": "investigate",
      "defaultTimeRange": "6h",
      "deployAnnotations": true,
      "panels": [
        {
          "id": "i01",
          "row": 1,
          "title": "How many requests per second are arriving?",
          "type": "timeseries",
          "unit": "req/s",
          "query": "sum(rate(http_requests_total[5m]))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": null,
          "justification": "I add request rate so when errors jump, I distinguish a traffic surge from a sudden zero-traffic blackout."
        },
        {
          "id": "i02",
          "row": 1,
          "title": "What percentage of requests fail by status code?",
          "type": "timeseries",
          "unit": "percent",
          "query": "100 * sum by (code) (rate(http_requests_total{code=~&#92;"4..|5..&#92;"}[5m])) / ignoring(code) group_left sum(rate(http_requests_total[5m]))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1.0,
          "justification": "I add error ratio by code so when failures rise, I distinguish backend 5xx crashes from client 4xx abuse."
        },
        {
          "id": "i03",
          "row": 1,
          "title": "How slow are p50, p95, and p99 requests?",
          "type": "timeseries",
          "unit": "ms",
          "queries": [
            "1000 * histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))",
            "1000 * histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))",
            "1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))"
          ],
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1000,
          "justification": "I add p50/p95/p99 latency so when users wait, I distinguish tail-only spikes from whole-service slowdown."
        },
        {
          "id": "i04",
          "row": 2,
          "title": "Is the Node.js event loop blocked (p99 lag)?",
          "type": "timeseries",
          "unit": "ms",
          "query": "1000 * nodejs_eventloop_lag_p99_seconds",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 100,
          "justification": "I add event-loop lag p99 so when latency climbs, I distinguish CPU-blocked Node code from waiting on I/O."
        },
        {
          "id": "i05",
          "row": 2,
          "title": "Is process RSS approaching the 512 MB container limit?",
          "type": "timeseries",
          "unit": "MB",
          "query": "process_resident_memory_bytes / 1048576",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 512,
          "justification": "I add RSS vs limit so when restarts occur, I distinguish OOM memory pressure from uncaught exceptions."
        },
        {
          "id": "i06",
          "row": 2,
          "title": "Are major GC pauses spiking?",
          "type": "timeseries",
          "unit": "ops/s",
          "query": "rate(nodejs_gc_duration_seconds_count{kind=&#92;"major&#92;"}[5m])",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1.0,
          "justification": "I add major GC rate so when p99 spikes, I distinguish stop-the-world GC pauses from downstream latency."
        },
        {
          "id": "i07",
          "row": 3,
          "title": "Are requests queuing for a DB connection (active/idle/waiting)?",
          "type": "timeseries",
          "unit": "connections",
          "query": "db_pool_connections{state=~&#92;"active|idle|waiting&#92;"}",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1,
          "justification": "Tôi thêm db_pool_waiting để khi độ trễ cao, tôi phân biệt cạn bể kết nối với cơ sở dữ liệu chậm."
        },
        {
          "id": "i08",
          "row": 3,
          "title": "How slow are PostgreSQL queries (p99)?",
          "type": "timeseries",
          "unit": "ms",
          "query": "1000 * histogram_quantile(0.99, sum by (le) (rate(db_query_duration_seconds_bucket[$__rate_interval])))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 200,
          "justification": "I add DB query p99 so when Row 1 is slow, I distinguish slow SQL execution from Node or external calls."
        },
        {
          "id": "i09",
          "row": 3,
          "title": "Which outbound host is slow or timing out?",
          "type": "timeseries",
          "unit": "ms",
          "query": "1000 * histogram_quantile(0.99, sum by (le, host) (rate(outbound_http_duration_seconds_bucket[$__rate_interval])))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 2000,
          "justification": "I add outbound p99 by host so when DB and Node are healthy, I distinguish an LLM gateway stall from local bugs."
        },
        {
          "id": "i10",
          "row": 3,
          "title": "Can Prometheus scrape labflow-backend right now (up)?",
          "type": "timeseries",
          "unit": "bool",
          "query": "up{job=&#92;"labflow-backend&#92;"}",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 1,
          "justification": "I add up{job=&#92;"labflow-backend&#92;"} so when a chart shows a gap, I distinguish scrape failure from genuine zero traffic."
        },
        {
          "id": "i11",
          "row": 4,
          "title": "Did the backend container restart recently (uptime)?",
          "type": "timeseries",
          "unit": "seconds",
          "query": "time() - process_start_time_seconds",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 300,
          "justification": "I add process uptime so when a gap or blip appears, I distinguish a crash restart from a network hitch."
        },
        {
          "id": "i12",
          "row": 4,
          "title": "How many error-level logs per minute are emitted?",
          "type": "timeseries",
          "unit": "logs/min",
          "query": "sum(count_over_time({container=&#92;"labflow-backend&#92;", level=&#92;"error&#92;"}[1m]))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 10,
          "justification": "I add log error rate so when background jobs fail, I distinguish silent worker exceptions from HTTP 5xx."
        }
      ]
    },
    {
      "id": "labflow-planning",
      "title": "LabFlow — Monthly Capacity &amp; SLO Planning",
      "audience": "planning",
      "defaultTimeRange": "30d",
      "deployAnnotations": true,
      "panels": [
        {
          "id": "pl1",
          "row": 1,
          "title": "How fast did we burn 30-day SLO budget this month?",
          "type": "timeseries",
          "unit": "percent",
          "query": "labflow_slo_budget_consumed_pct",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 100,
          "justification": "I add 30d budget burn so during monthly planning, I distinguish sustainable shipping from overdue reliability work."
        },
        {
          "id": "pl2",
          "row": 1,
          "title": "How is weekly request volume growing over 30 days?",
          "type": "timeseries",
          "unit": "req/s",
          "query": "sum(rate(http_requests_total[1w]))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": null,
          "justification": "I add 30d traffic growth so during capacity review, I distinguish organic user growth from one-off spikes."
        },
        {
          "id": "pl3",
          "row": 2,
          "title": "When will the VPS disk run out of space at current growth?",
          "type": "timeseries",
          "unit": "GB",
          "query": "node_filesystem_avail_bytes{mountpoint=&#92;"/&#92;"} / 1073741824",
          "yMin": 0,
          "legendCalcs": ["last"],
          "threshold": 5,
          "justification": "I add 30d disk availability so during monthly review, I distinguish normal log churn from creeping storage exhaustion."
        },
        {
          "id": "pl4",
          "row": 2,
          "title": "Is our weekly pooled p99 baseline drifting upward?",
          "type": "timeseries",
          "unit": "ms",
          "query": "1000 * histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[1w])))",
          "yMin": 0,
          "legendCalcs": ["max", "last"],
          "threshold": 1000,
          "justification": "I add 30d pooled p99 trend so during monthly planning, I distinguish gradual DB table bloat from sudden regressions."
        }
      ]
    }
  ]
}</code></pre>
  <p><strong>2. <code>configs/datasources.labflow.json</code>:</strong></p>
  <pre><code class="language-json">{
  "service": "labflow",
  "retention": {
    "metricsDays": 30,
    "tracesHours": 24,
    "logsDays": 14
  },
  "tempo": {
    "uid": "tempo",
    "tracesToLogs": {
      "datasourceUid": "loki",
      "tags": [
        { "key": "service.name", "value": "container" }
      ],
      "spanStartTimeShift": "-5m",
      "spanEndTimeShift": "5m",
      "filterByTraceID": true
    }
  },
  "loki": {
    "uid": "loki",
    "derivedFields": [
      {
        "name": "sentryEventId",
        "regex": "&#92;"sentryEventId&#92;":&#92;"([a-f0-9]{32})&#92;"",
        "url": "https://sentry.io/organizations/labflow/issues/?query=id:&#36;{__value.raw}"
      },
      {
        "name": "traceId",
        "regex": "&#92;"traceId&#92;":&#92;"([a-f0-9]{32})&#92;"",
        "datasourceUid": "tempo",
        "url": "&#36;{__value.raw}"
      }
    ]
  },
  "wiringOrder": [
    "log_trace_and_request_id",
    "alert_dashboard_link",
    "derived_fields",
    "exemplars"
  ]
}</code></pre>
  <p><strong>3. <code>lib/dashboard-kit.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Reference solution for Tasks 1, 2, and 3 (Lessons 10.1 &amp; 10.2)

// ─── TASK 1: Audience-first dashboard portfolio &amp; panel justification (Lesson 10.1) ───

export function expectedWindowForAudience(audience) {
  const map = { '3am': '1h', investigate: '6h', planning: '30d' };
  return map[audience] ?? null;
}

export function validatePanelJustification(justification) {
  const text = String(justification ?? '').trim();
  if (text.length &lt; 30) {
    return { valid: false, reason: 'justification too short — must name situation and two alternatives' };
  }
  if (/(available|looks useful|copied|eventually found|starter template|raw counter)/i.test(text)) {
    return { valid: false, reason: 'decorative or hindsight justification' };
  }
  const hasViForm = /phân biệt/i.test(text) &amp;&amp; /(khi|nếu)/i.test(text) &amp;&amp; /(với|hay)/i.test(text);
  const hasEnForm = /distinguish/i.test(text) &amp;&amp; /(when|during)/i.test(text) &amp;&amp; /from/i.test(text);
  if (!hasViForm &amp;&amp; !hasEnForm) {
    return {
      valid: false,
      reason: 'must follow "I add X so when &lt;situation&gt;, I distinguish &lt;A&gt; from &lt;B&gt;"',
    };
  }
  return { valid: true, reason: 'ok' };
}

export function auditDashboardPortfolio(config) {
  const violations = [];
  const dashboards = config?.dashboards ?? [];
  const audiences = dashboards.map((d) =&gt; d.audience);
  const requiredAudiences = ['3am', 'investigate', 'planning'];

  for (const req of requiredAudiences) {
    if (!audiences.includes(req)) {
      violations.push(&#96;missing required audience dashboard: &#36;{req}&#96;);
    }
  }
  if (dashboards.length !== 3) {
    violations.push(&#96;expected 3 audience-specific dashboards, found &#36;{dashboards.length}&#96;);
  }

  for (const d of dashboards) {
    const wantWindow = expectedWindowForAudience(d.audience);
    if (!wantWindow) {
      violations.push(&#96;&#36;{d.id}: invalid audience "&#36;{d.audience}" (must be 3am, investigate, or planning)&#96;);
    } else if (d.defaultTimeRange !== wantWindow) {
      violations.push(&#96;&#36;{d.id}: audience "&#36;{d.audience}" must use window "&#36;{wantWindow}", got "&#36;{d.defaultTimeRange}"&#96;);
    }

    const panels = d.panels ?? [];
    if (d.audience === '3am') {
      if (panels.length &lt; 1 || panels.length &gt; 4) {
        violations.push(&#96;&#36;{d.id}: 3am dashboard must have 1..4 panels, got &#36;{panels.length}&#96;);
      }
      for (const p of panels) {
        if (p.type !== 'stat') {
          violations.push(&#96;&#36;{d.id}/&#36;{p.id}: 3am panel must be big stat number ("stat"), not "&#36;{p.type}"&#96;);
        }
      }
    }

    if (d.audience === 'investigate') {
      if (panels.length &lt; 12 || panels.length &gt; 15) {
        violations.push(&#96;&#36;{d.id}: investigate dashboard must have 12..15 panels (1 screen), got &#36;{panels.length}&#96;);
      }
      if (d.deployAnnotations !== true) {
        violations.push(&#96;&#36;{d.id}: deploys must be enabled as global deployAnnotations (not a separate panel)&#96;);
      }
      let prevRow = 0;
      const rowsSeen = new Set();
      let hasUpPanel = false;
      for (const p of panels) {
        const panelQueries = Array.isArray(p.queries) ? p.queries : (p.query ? [p.query] : []);
        const allQ = panelQueries.join(' ');
        if (typeof p.row !== 'number' || p.row &lt; 1 || p.row &gt; 4) {
          violations.push(&#96;&#36;{d.id}/&#36;{p.id}: invalid diagnostic row "&#36;{p.row}" (must be 1..4)&#96;);
        } else {
          if (p.row &lt; prevRow) {
            violations.push(&#96;&#36;{d.id}/&#36;{p.id}: diagnostic rows out of order (row &#36;{p.row} after row &#36;{prevRow})&#96;);
          }
          prevRow = p.row;
          rowsSeen.add(p.row);
        }
        if (/&#92;bup&#92;{/.test(allQ) || /^up&#92;b/.test(allQ)) {
          hasUpPanel = true;
        }
        if (/deploy/i.test(p.id) || /changes&#92;(.*build_info/i.test(allQ)) {
          violations.push(&#96;&#36;{d.id}/&#36;{p.id}: deploys must be annotations across all panels, not a separate panel&#96;);
        }
      }
      for (const r of [1, 2, 3, 4]) {
        if (!rowsSeen.has(r)) {
          violations.push(&#96;&#36;{d.id}: missing diagnostic row &#36;{r}&#96;);
        }
      }
      if (!hasUpPanel) {
        violations.push(&#96;&#36;{d.id}: missing up{job="..."} scrape-health panel to verify gaps&#96;);
      }
    }

    for (const p of panels) {
      const panelQueries = Array.isArray(p.queries) ? p.queries : (p.query ? [p.query] : []);
      const allQ = panelQueries.join(' ');
      if (panelQueries.length === 0) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: panel must define query or non-empty queries array&#96;);
      }
      if (p.dualAxis || String(p.unit ?? '').includes('+')) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: dual-axis / mixed-unit panel forbidden (&#36;{p.unit})&#96;);
      }
      if (/heap_space_size_/i.test(allQ) || /heap_space_size_/i.test(p.title ?? '')) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: decorative heap_space_size metric must be removed&#96;);
      }
      for (const q of panelQueries) {
        if (/_total&#92;b/.test(q) &amp;&amp; !/(rate|increase)&#92;s*&#92;(/.test(q)) {
          violations.push(&#96;&#36;{d.id}/&#36;{p.id}: raw counter plotted without rate()/increase()&#96;);
        }
      }
      const isLatencyOrError = /(latency|p99|duration|error|5xx|lag|gc)/i.test(&#96;&#36;{p.title} &#36;{allQ}&#96;);
      if (isLatencyOrError &amp;&amp; Array.isArray(p.legendCalcs) &amp;&amp; p.legendCalcs.includes('mean')) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: legendCalcs must not use "mean" on latency/error panel&#96;);
      }
      if (p.allowNonZeroYMin !== true &amp;&amp; p.yMin !== 0) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: magnitude panel must set yMin: 0 (got &#36;{p.yMin})&#96;);
      }
      const requiresThreshold =
        d.audience === '3am' ||
        /(latency|p99|p95|duration|error|fail|5xx|5&#92;.&#92;.|lag|gc|rss|memory|limit|pool|waiting|budget|slo|disk|avail|probe|&#92;bup&#92;b|restart|uptime)/i.test(
          &#96;&#36;{p.title} &#36;{allQ}&#96;,
        );
      if (requiresThreshold &amp;&amp; typeof p.threshold !== 'number') {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: panel with SLO/limit/health threshold must define a numeric threshold line&#96;);
      }
      if (!String(p.title ?? '').trim().endsWith('?')) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: title "&#36;{p.title}" must state a question ending with "?"&#96;);
      }
      const j = validatePanelJustification(p.justification);
      if (!j.valid) {
        violations.push(&#96;&#36;{d.id}/&#36;{p.id}: invalid justification (&#36;{j.reason})&#96;);
      }
    }
  }

  return { audiences, violations };
}

// ─── TASK 2: Lying charts — Lies 1, 2, 3, 4 (Lesson 10.2) ───

export function analyzeYAxisLie(series) {
  const dataMin = Math.min(...series.points);
  const dataMax = Math.max(...series.points);
  const delta = Number((dataMax - dataMin).toFixed(6));
  const autoVisualSwingPct = delta &gt; 0 ? 100 : 0;
  const zeroBasedSwingPct = (delta / series.maxScale) * 100;
  const honestVerdict = zeroBasedSwingPct &lt; 1 ? 'FLAT_NOISE' : 'REAL_SPIKE';
  return {
    dataMin,
    dataMax,
    delta,
    autoVisualSwingPct,
    zeroBasedSwingPct,
    honestVerdict,
  };
}

export function histogramQuantile(phi, bucketsLeSec, cumulativeCounts) {
  const total = cumulativeCounts[cumulativeCounts.length - 1];
  if (total &lt;= 0) return 0;
  const rank = phi * total;
  let prevBound = 0;
  let prevCount = 0;
  for (let i = 0; i &lt; bucketsLeSec.length; i++) {
    const bound = bucketsLeSec[i];
    const count = cumulativeCounts[i];
    if (bound === '+Inf') {
      return prevBound * 1000;
    }
    if (count &gt;= rank) {
      const bucketCount = count - prevCount;
      const fraction = bucketCount &gt; 0 ? (rank - prevCount) / bucketCount : 0;
      const sec = prevBound + (bound - prevBound) * fraction;
      return sec * 1000;
    }
    prevBound = bound;
    prevCount = count;
  }
  return prevBound * 1000;
}

export function compareQuantileAggregation(quantileData) {
  const { bucketsLeSec, hourlyGroups, sloMs } = quantileData;
  const normalGrp = hourlyGroups.find((g) =&gt; g.label === 'normal-hours');
  const incidentGrp = hourlyGroups.find((g) =&gt; g.label === 'incident-peak-hours');

  const normal1hP99Ms = histogramQuantile(0.99, bucketsLeSec, normalGrp.cumulativeBucketsPerHour);
  const incident1hP99Ms = histogramQuantile(0.99, bucketsLeSec, incidentGrp.cumulativeBucketsPerHour);

  let totalHours = 0;
  let sumHourlyP99 = 0;
  const pooledBuckets = new Array(bucketsLeSec.length).fill(0);

  for (const grp of hourlyGroups) {
    const grpP99 = histogramQuantile(0.99, bucketsLeSec, grp.cumulativeBucketsPerHour);
    totalHours += grp.hours;
    sumHourlyP99 += grpP99 * grp.hours;
    for (let i = 0; i &lt; bucketsLeSec.length; i++) {
      pooledBuckets[i] += grp.cumulativeBucketsPerHour[i] * grp.hours;
    }
  }

  const wrongAveraged7dP99Ms = sumHourlyP99 / totalHours;
  const rightPooled7dP99Ms = histogramQuantile(0.99, bucketsLeSec, pooledBuckets);
  const shrinkRatio = incident1hP99Ms / wrongAveraged7dP99Ms;

  return {
    normal1hP99Ms,
    incident1hP99Ms,
    wrongAveraged7dP99Ms,
    rightPooled7dP99Ms,
    shrinkRatio,
    breachesSloOnWrong: wrongAveraged7dP99Ms &gt; sloMs,
    breachesSloOnRight: rightPooled7dP99Ms &gt; sloMs,
  };
}

export function computeCounterRate(counterData) {
  const { stepSec, samples } = counterData;
  const out = [];
  for (let i = 1; i &lt; samples.length; i++) {
    const prev = samples[i - 1];
    const curr = samples[i];
    const resetDetected = curr.value &lt; prev.value;
    const delta = resetDetected ? curr.value : curr.value - prev.value;
    const ratePerSec = delta / stepSec;
    out.push({
      t: curr.t,
      rawValue: curr.value,
      delta,
      ratePerSec,
      resetDetected,
    });
  }
  return out;
}

export function evaluateDenominatorTrap(scenarios) {
  return scenarios.map((s) =&gt; {
    const errorRatePct = s.requestsPerMin &gt; 0 ? (s.errorsPerMin / s.requestsPerMin) * 100 : 0;
    let severity = 'NORMAL';
    if (errorRatePct &gt;= 5) severity = 'CRITICAL_OUTAGE';
    else if (errorRatePct &gt;= 1) severity = 'WARNING';
    return { ...s, errorRatePct, severity };
  });
}

// ─── TASK 3: Lying charts — Lies 5, 6 &amp; Dual-Axis Trap (Lesson 10.2) ───

export function diagnoseGapWithUp(gapCase) {
  if (gapCase.up === 0) {
    if (gapCase.scrapeTimedOut) {
      return { id: gapCase.id, diagnosis: 'SCRAPE_TIMEOUT_OUR_FAULT', isTrafficZero: false };
    }
    if (gapCase.containerRestarted) {
      return { id: gapCase.id, diagnosis: 'TARGET_RESTARTING_OUR_FAULT', isTrafficZero: false };
    }
    return { id: gapCase.id, diagnosis: 'SCRAPE_DOWN_OUR_FAULT', isTrafficZero: false };
  }
  if (gapCase.requestRate === 0) {
    return { id: gapCase.id, diagnosis: 'GENUINE_ZERO_TRAFFIC', isTrafficZero: true };
  }
  return { id: gapCase.id, diagnosis: 'HEALTHY_TRAFFIC', isTrafficZero: false };
}

export function auditLatencyLegend(p99SeriesMs, legendCalcs) {
  const sum = p99SeriesMs.reduce((a, b) =&gt; a + b, 0);
  const meanMs = sum / p99SeriesMs.length;
  const maxMs = Math.max(...p99SeriesMs);
  const lastMs = p99SeriesMs[p99SeriesMs.length - 1];
  const hasHiddenMean =
    legendCalcs.includes('mean') || !legendCalcs.includes('max') || !legendCalcs.includes('last');
  return {
    meanMs,
    maxMs,
    lastMs,
    hasHiddenMean,
    recommendedLegendCalcs: ['max', 'last'],
  };
}

export function detectSpuriousDualAxis(panel) {
  const xs = panel.rssMb;
  const ys = panel.p99Ms;
  const n = xs.length;
  const mx = xs.reduce((a, b) =&gt; a + b, 0) / n;
  const my = ys.reduce((a, b) =&gt; a + b, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i &lt; n; i++) {
    const a = xs[i] - mx;
    const b = ys[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const pearsonR = num / Math.sqrt(dx * dy);
  const mixedUnits = panel.leftUnit !== panel.rightUnit;
  return {
    mixedUnits,
    pearsonR,
    correlationProvesCausation: false,
    recommendation:
      'Split into two stacked panels with a shared time cursor, then verify the hypothesis with a trace or log (correlation is a prompt, never a finding).',
  };
}</code></pre>
  <p><strong>4. <code>lib/three-clicks-kit.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// Reference solution for Tasks 4 &amp; 6: 3-Click Correlation &amp; Link Health (Lesson 10.3)

export const HISTOGRAM_BUCKETS_SEC = [0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 35.0];

export function recordHistogramWithExemplars(observations, buckets = HISTOGRAM_BUCKETS_SEC) {
  const bucketCounts = new Map(buckets.map((le) =&gt; [le, 0]));
  const exemplars = new Map();
  let infCount = 0;
  let sum = 0;

  for (const obs of observations) {
    sum += obs.durationSec;
    infCount++;
    let attached = false;
    for (const le of buckets) {
      if (obs.durationSec &lt;= le) {
        bucketCounts.set(le, bucketCounts.get(le) + 1);
        if (!attached &amp;&amp; obs.traceId) {
          exemplars.set(le, {
            traceId: obs.traceId,
            value: obs.durationSec,
            tsSec: obs.tsSec,
          });
          attached = true;
        }
      }
    }
    if (!attached &amp;&amp; obs.traceId) {
      exemplars.set('+Inf', {
        traceId: obs.traceId,
        value: obs.durationSec,
        tsSec: obs.tsSec,
      });
    }
  }

  return { bucketCounts, infCount, sum, exemplars };
}

export function formatOpenMetricsWithExemplars(hist, labels = { method: 'POST', route: '/api/v1/notes' }) {
  const lines = [
    '# TYPE http_request_duration_seconds histogram',
    '# UNIT http_request_duration_seconds seconds',
  ];
  for (const [le, count] of hist.bucketCounts.entries()) {
    const ex = hist.exemplars.get(le);
    const suffix = ex ? &#96; # {trace_id="&#36;{ex.traceId}"} &#36;{ex.value.toFixed(3)} &#36;{ex.tsSec.toFixed(1)}&#96; : '';
    lines.push(&#96;http_request_duration_seconds_bucket{method="&#36;{labels.method}",route="&#36;{labels.route}",le="&#36;{le}"} &#36;{count}&#36;{suffix}&#96;);
  }
  const infEx = hist.exemplars.get('+Inf');
  const infSuffix = infEx ? &#96; # {trace_id="&#36;{infEx.traceId}"} &#36;{infEx.value.toFixed(3)} &#36;{infEx.tsSec.toFixed(1)}&#96; : '';
  lines.push(&#96;http_request_duration_seconds_bucket{method="&#36;{labels.method}",route="&#36;{labels.route}",le="+Inf"} &#36;{hist.infCount}&#36;{infSuffix}&#96;);
  lines.push(&#96;http_request_duration_seconds_sum{method="&#36;{labels.method}",route="&#36;{labels.route}"} &#36;{hist.sum.toFixed(3)}&#96;);
  lines.push(&#96;http_request_duration_seconds_count{method="&#36;{labels.method}",route="&#36;{labels.route}"} &#36;{hist.infCount}&#96;);
  lines.push('# EOF');
  return lines.join('&#92;n');
}

export function extractSlowestExemplarTraceId(openMetricsText) {
  const re = /#&#92;s*&#92;{trace_id="([a-f0-9]{32})"&#92;}&#92;s+([0-9.]+)&#92;s+([0-9.]+)/g;
  let bestTraceId = null;
  let bestVal = -1;
  for (const m of openMetricsText.matchAll(re)) {
    const val = Number(m[2]);
    if (val &gt; bestVal) {
      bestVal = val;
      bestTraceId = m[1];
    }
  }
  return bestTraceId;
}

export function parseDurationShiftMs(shiftStr) {
  const m = String(shiftStr ?? '').trim().match(/^(-?&#92;d+)(ms|s|m|h)$/);
  if (!m) return 0;
  const n = Number(m[1]);
  const mult = { ms: 1, s: 1000, m: 60000, h: 3600000 }[m[2]];
  return n * mult;
}

export function click2TraceToLogs(trace, allLogs, tracesToLogsConfig) {
  const startShiftMs = parseDurationShiftMs(tracesToLogsConfig.spanStartTimeShift);
  const endShiftMs = parseDurationShiftMs(tracesToLogsConfig.spanEndTimeShift);
  const winStart = trace.rootStartMs + startShiftMs;
  const winEnd = trace.rootEndMs + endShiftMs;

  const inWindow = allLogs.filter((l) =&gt; l.tsMs &gt;= winStart &amp;&amp; l.tsMs &lt;= winEnd);
  const matched = tracesToLogsConfig.filterByTraceID
    ? inWindow.filter((l) =&gt; l.traceId === trace.traceId)
    : inWindow;

  matched.sort((a, b) =&gt; a.tsMs - b.tsMs);
  const foreignLogCount = matched.filter((l) =&gt; l.traceId !== trace.traceId).length;
  const hasPreSpanContext = matched.some(
    (l) =&gt; l.traceId === trace.traceId &amp;&amp; l.tsMs &lt; trace.rootStartMs,
  );

  return { logs: matched, foreignLogCount, hasPreSpanContext };
}

export function click3LogToError(logLines, derivedFieldsConfig, sentryIssues) {
  const sentryField = (derivedFieldsConfig ?? []).find((f) =&gt; f.name === 'sentryEventId');
  if (!sentryField) {
    return { sentryEventId: null, issue: null, requestId: null, userId: null, linkUrl: null };
  }
  const re = new RegExp(sentryField.regex);
  for (const lineObj of logLines) {
    const raw = JSON.stringify(lineObj);
    const m = raw.match(re);
    if (m &amp;&amp; m[1]) {
      const sentryEventId = m[1];
      const issue = sentryIssues[sentryEventId] ?? null;
      const linkUrl = sentryField.url.replace('&#36;{__value.raw}', sentryEventId);
      return {
        sentryEventId,
        issue,
        requestId: lineObj.requestId ?? issue?.requestId ?? null,
        userId: lineObj.userId ?? issue?.userId ?? null,
        linkUrl,
      };
    }
  }
  return { sentryEventId: null, issue: null, requestId: null, userId: null, linkUrl: null };
}

export function auditDatasourcesAndLinkHealth(datasourcesConfig, exemplarSample) {
  const configViolations = [];
  const t2l = datasourcesConfig?.tempo?.tracesToLogs ?? {};
  if (t2l.datasourceUid !== 'loki') configViolations.push('tempo.tracesToLogs.datasourceUid must be "loki"');
  if (t2l.filterByTraceID !== true) configViolations.push('tempo.tracesToLogs.filterByTraceID must be true');
  if (t2l.spanStartTimeShift !== '-5m') configViolations.push('tempo.tracesToLogs.spanStartTimeShift must be "-5m"');
  if (t2l.spanEndTimeShift !== '5m') configViolations.push('tempo.tracesToLogs.spanEndTimeShift must be "5m"');
  const hasServiceTag = (t2l.tags ?? []).some((t) =&gt; t.key === 'service.name' &amp;&amp; t.value === 'container');
  if (!hasServiceTag) configViolations.push('tempo.tracesToLogs.tags must map service.name -&gt; container');

  const derived = datasourcesConfig?.loki?.derivedFields ?? [];
  const sentryField = derived.find((f) =&gt; f.name === 'sentryEventId');
  if (!sentryField) {
    configViolations.push('loki.derivedFields missing sentryEventId');
  } else {
    const sampleJson = '{"sentryEventId":"9f86d081884c7d659a2feaa0c55ad015"}';
    const m = sampleJson.match(new RegExp(sentryField.regex));
    if (!m || m[1] !== '9f86d081884c7d659a2feaa0c55ad015') {
      configViolations.push('loki.derivedFields sentryEventId regex must capture full 32-hex ID');
    }
  }
  const traceField = derived.find((f) =&gt; f.name === 'traceId');
  if (!traceField) {
    configViolations.push('loki.derivedFields missing traceId link back to Tempo');
  }

  const expectedOrder = [
    'log_trace_and_request_id',
    'alert_dashboard_link',
    'derived_fields',
    'exemplars',
  ];
  const actualOrder = datasourcesConfig?.wiringOrder ?? [];
  const wiringOrderOk =
    actualOrder.length === expectedOrder.length &amp;&amp;
    expectedOrder.every((step, i) =&gt; actualOrder[i] === step);
  if (!wiringOrderOk) {
    configViolations.push(&#96;wiringOrder must be &#36;{expectedOrder.join(' -&gt; ')}&#96;);
  }

  const tracesHours = datasourcesConfig?.retention?.tracesHours ?? 24;
  let exemplarStatus = 'OK';
  if (exemplarSample &amp;&amp; exemplarSample.ageHours &gt; tracesHours) {
    exemplarStatus = 'RETENTION_MISMATCH_EMPTY_TRACE';
  }

  return { configViolations, wiringOrderOk, exemplarStatus };
}</code></pre>
  <p><strong>5. <code>phieu-bang-theo-doi.md</code>:</strong></p>
  <pre><code class="language-text"># Phiếu thiết kế bảng theo dõi &amp; đường nối 3 cú bấm — LabFlow (Chương 10)

&gt; Hoàn thành đủ 8 mục bên dưới (Mục 1 đã điền mẫu). Chạy &#96;node 05-dashboard-sheet-audit.mjs&#96; để tự chấm (đạt khi &#96;8/8&#96;).

## 1. Khán giả &amp; khoảng thời gian (Bài 10.1 — mẫu đã điền sẵn)
- **3 bảng tách riêng theo khán giả và khoảng thời gian:**
  1. Bảng **3 giờ sáng** (&#96;1h&#96;): tối đa **4 ô** số to kèm ngưỡng màu, không vẽ sparkline, trả lời "có cần ra khỏi giường không?" (có sống không 2 vùng, tỉ lệ lỗi 5m, p99 5m, ngân sách SLO 30 ngày còn lại).
  2. Bảng **điều tra** (&#96;6h&#96;): **12–15 ô** vừa một màn hình không cuộn, trả lời "vấn đề nằm ở đâu?".
  3. Bảng **hoạch định** (&#96;30d&#96;): đọc hằng tháng bên tách cà phê, trả lời "cái gì đang đổi qua nhiều tuần?"; tuyệt đối không mở khi đang sự cố vì gai 4 giây bị nén còn 1 điểm ảnh.

## 2. Bố cục 4 hàng của bảng điều tra (Bài 10.1)
- **Thứ tự đọc từ trên xuống dưới (mỗi hàng thu hẹp hàng trước):**
  1. **Hàng 1 — Triệu chứng (Symptoms):** tốc độ request (&#96;req/s&#96;), tỉ lệ lỗi theo mã trạng thái (&#96;4xx/5xx&#96;), độ trễ &#96;p50/p95/p99&#96; — trả lời "có gì sai với người dùng không?".
  2. **Hàng 2 — Tiến trình Node.js (Process):** &#96;p99&#96; độ trễ vòng lặp sự kiện (&#96;event-loop lag&#96;), &#96;RSS&#96; so với hạn mức container &#96;512 MB&#96;, tần suất &#96;major GC&#96; — trả lời "có phải chính tiến trình Node này không?".
  3. **Hàng 3 — Phụ thuộc (Dependencies):** bể kết nối DB (&#96;active/idle/waiting&#96;), &#96;p99&#96; truy vấn DB, gọi ra ngoài theo host (như &#96;llm-gateway.internal&#96;), kèm ô &#96;up{job="labflow-backend"}&#96; để biết dữ liệu quét còn đáng tin hay không — trả lời "có phải thứ nó đang chờ không?".
  4. **Hàng 4 — Ngữ cảnh (Context):** số lần khởi động lại (&#96;uptime&#96;), tỉ lệ dòng log mức &#96;error&#96; — trả lời "có phải chính mình gây ra không?".
- **Vì sao deploy là chú thích (annotation) chứ không phải ô riêng:** một đường dọc chú thích cắt qua **tất cả các ô cùng lúc** tại đúng mốc deploy, giúp mắt thấy ngay sự thay đổi hình dạng có trùng giờ deploy hay không mà không phải gióng mắt từ một ô rời bên dưới.

## 3. Phép thử "mỗi ô kiếm chỗ đứng" &amp; bẫy ô hồi cố (Bài 10.1)
- **Ô ĐẠT chuẩn:** *"Tôi thêm &#96;db_pool_waiting&#96; để khi độ trễ cao xảy ra, tôi phân biệt được cạn bể kết nối với một cơ sở dữ liệu chậm."*
- **Ô RÁC cần xoá:** &#96;nodejs_heap_space_size_used_bytes&#96; ("thêm vì &#96;/metrics&#96; có sẵn" — không có tình huống, không phân biệt được gì, chỉ là đồ trang trí đốt mất sự chú ý quý giá) và &#96;redis_queue_depth_incident_aug_12&#96; (bẫy ô hồi cố — thêm sau đêm sự cố chỉ để hiện thứ mình rốt cuộc đã tìm ra, thay vì hỏi "ở phút thứ mấy ta đi nhầm đường?").

## 4. Phá 4 lời nói dối đầu của đồ thị: trục y, phân vị 7 ngày, counter, mẫu số (Bài 10.2)
- **Nói dối 1 (Trục y bị cắt cụt):** đặt tường minh &#96;yMin = 0&#96; cho mọi đại lượng đọc như độ lớn (tỉ lệ lỗi, phần trăm, số đếm) để cú ngoe nguẩy &#96;0,40% → 0,44%&#96; hiện đúng &#96;0,04%&#96; phẳng thay vì choán 100% chiều cao ô.
- **Nói dối 2 (Lấy trung bình các phân vị khi thu phóng 7 ngày):** tuyệt đối không lấy trung bình &#96;p99&#96; từng giờ (làm gai &#96;4.000 ms&#96; teo xuống &#96;439,7 ms&#96;); luôn cộng ô histogram trước rồi mới tính phân vị sau (mô phỏng gộp cả 7 ngày cho &#96;2.690,5 ms&#96; vượt SLO 1 giây). Trên Grafana, viết &#96;histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[$__rate_interval])))&#96; để biến &#96;$__rate_interval&#96; tự nới cửa sổ &#96;rate()&#96; của từng điểm vẽ theo bước vẽ và chu kỳ quét, cộng đủ bucket trong cửa sổ điểm đó trước khi tính &#96;p99&#96;.
- **Nói dối 3 (Vẽ thẳng counter):** mọi chỉ số đuôi &#96;_total&#96; chỉ đi lên nên phải bọc trong &#96;rate(http_requests_total[5m])&#96; để hiện tốc độ trên giây và tự xử lý khi container khởi động lại reset counter về 0.
- **Nói dối 4 (Thiếu mẫu số):** không bao giờ hiện riêng &#96;"47 lỗi/phút"&#96; (ở &#96;5.000 req/phút&#96; là &#96;0,94%&#96; bình thường, còn ở &#96;60 req/phút&#96; là &#96;78,33%&#96; cháy hệ thống); phải hiện tỉ lệ lỗi chia cho mẫu số tổng request hoặc đặt tốc độ request ngay trong cùng ô.

## 5. Phá 2 lời nói dối sau &amp; bẫy tương quan hai trục (Bài 10.2)
- **Nói dối 5 (Khoảng trống đánh lừa):** luôn đặt &#96;up{job="labflow-backend"}&#96; lên bảng điều tra. Nếu &#96;up = 0&#96; thì lỗi thuộc về đường quét của ta (Prometheus hết giờ quét hoặc container vừa khởi động lại), KHÔNG phải lưu lượng về 0; chỉ khi &#96;up = 1&#96; và &#96;rate = 0&#96; mới kết luận mất lưu lượng thật.
- **Nói dối 6 (Trung bình ẩn trong chú giải):** đổi phép tính chú giải mặc định &#96;Mean&#96; của Grafana sang &#96;Max&#96; và &#96;Last&#96; trên mọi ô độ trễ/lỗi (vì trên chuỗi 12 điểm &#96;p99&#96; có 1 đỉnh &#96;4.000 ms&#96;, &#96;Mean&#96; chỉ báo &#96;525,8 ms&#96;, còn ở Bài 4.2 &#96;Mean = 39,5 ms&#96; che sạch &#96;p99 = 989,4 ms&#96;).
- **Luật bố trí 1 &amp; bẫy hai trục (dual-axis):** không bao giờ ghép 2 đơn vị khác nhau (như &#96;RSS MB&#96; và &#96;độ trễ ms&#96;) lên cùng một đồ thị hai trục, vì tương quan thị giác (&#96;r ≈ 0,88&#96;) dễ lừa ta đổ lỗi cho rò bộ nhớ trong khi nguyên nhân thật là cổng gọi ngoài bị nghẽn; hãy **xếp chồng (stack)** hai ô riêng dùng chung con trỏ thời gian và kiểm chứng giả thuyết bằng trace hoặc log.

## 6. Con đường 3 cú bấm trong 60 giây trên sự cố /api/v1/notes (Bài 10.3)
- **0s–10s:** Mở liên kết bảng điều tra từ annotation cảnh báo tốc độ đốt &#96;14,4×&#96; → Hàng 1 báo &#96;p99 = 4.000 ms&#96;, lỗi &#96;3%&#96;; Hàng 2–3 (vòng lặp sự kiện, RSS, bể DB &#96;waiting=0&#96;, &#96;up=1&#96;) bình thường.
- **Bấm 1 (25s · Chỉ số → Trace qua exemplar):** Bấm thẳng vào chấm &#96;exemplar&#96; gắn &#96;{trace_id="4bf92f3577b34da6a3ce929d0e0e4736"}&#96; trên đỉnh gai &#96;p99&#96; → mở biểu đồ thác Hình 4 (span con &#96;outbound.llm_gateway&#96; chiếm &#96;30.002 ms&#96; = &#96;99,4%&#96; tổng trace).
- **Bấm 2 (40s · Trace → Log):** Bấm nút "Log của span này" dùng cấu hình Tempo &#96;tracesToLogs&#96; có &#96;spanStartTimeShift: "-5m"&#96;, &#96;spanEndTimeShift: "5m"&#96; và &#96;filterByTraceID: true&#96; → thấy trọn 2 dòng log đúng request đó (không lẫn log request khác), gồm cả dòng &#96;llm_request_prepared&#96; trước span (biết rõ &#96;model&#96; và &#96;charCount = 48.200&#96;) lẫn dòng lỗi &#96;30.002 ms&#96;.
- **Bấm 3 (60s · Log → Lỗi Sentry → Người dùng):** Bấm liên kết trường dẫn xuất &#96;derivedFields&#96; bắt &#96;sentryEventId&#96; (&#96;[a-f0-9]{32}&#96;) → mở sự cố &#96;LABFLOW-418&#96; kèm stack trace, số người ảnh hưởng (&#96;14&#96;), rồi quay ngược về đúng &#96;requestId&#96; (&#96;req-lf-88412&#96;) và &#96;userId&#96; (&#96;usr-cuong-se1801&#96;).

## 7. Thứ tự ưu tiên nối dây 4 bước khi ít thời gian (Bài 10.3)
1. **&#96;traceId&#96; + &#96;requestId&#96; trong MỌI dòng log** (1 dòng trong &#96;emit()&#96;): tốn ít nhất, làm cho mọi cú nhảy đều khả thi kể cả khi chép-dán tay.
2. **Annotation của cảnh báo mang liên kết bảng theo dõi** (đặt sẵn khoảng thời gian): lúc 3 giờ sáng chạm điện thoại là vào thẳng đúng khung giờ sự cố.
3. **Trường dẫn xuất (derived fields) trong Loki** (&#96;log → Sentry&#96;, &#96;log → trace&#96;): chỉ tốn 2 regex là có ngay cú bấm 3.
4. **Exemplar** (đổi chỉ số + bật Tempo): tiết kiệm công tìm kiếm lớn nhất nhưng cần nhiều hạ tầng nhất.
- **Sai lầm hay gặp:** làm bước 4 (&#96;exemplar&#96;) trước bước 1 (&#96;traceId&#96; trong log) → bấm exemplar mở ra trace đẹp nhưng không có cách nào tìm log của request đó.

## 8. Bài tập 2 phút hằng tháng phát hiện mối nối đứt trong im lặng (Bài 10.3)
- **Hai kiểu đứt ngầm nguy hiểm nhất:**
  1. **Lệch thời hạn lưu (retention mismatch):** trace chỉ giữ **24 giờ** (Bài 6.3) trong khi chỉ số giữ **30 ngày** → bấm vào exemplar cũ hơn 24 giờ (vd &#96;30h&#96;) sẽ mở ra khung trace rỗng, dễ bị đọc nhầm thành "trace không được lấy mẫu" thay vì "đứt do hết hạn lưu".
  2. **Thiếu &#96;filterByTraceID: true&#96; trong cửa sổ dịch thời gian &#96;±5 phút&#96;:** truy vấn log quanh span sẽ trả về các dòng log của **request khác** xảy ra cùng khoảng 10 phút, trông y như bằng chứng thật và dẫn sai hướng điều tra.
- **Quy trình kiểm định kỳ (bài tập 2 phút hằng tháng):** mỗi tháng một lần, chọn ngẫu nhiên một exemplar (và kiểm thêm 1 exemplar cũ &gt;24h để chắc hệ thống phân biệt rõ hết hạn lưu), đi trọn cả 3 cú bấm &#96;chỉ số → trace → log → Sentry&#96; để phát hiện đứt dây trước khi sự cố 3 giờ sáng phát hiện hộ bạn.</code></pre>
  <p><strong>Output xác thực chạy thật cả 6 script lời giải trên macOS arm64 (Node 26.8.1):</strong></p>
  <div class="out">=== TASK 1: AUDIENCE-FIRST DASHBOARDS &amp; LAYOUT AUDIT (Lesson 10.1) ===
window(3am) = 1h (expected 1h) -&gt; OK
window(investigate) = 6h (expected 6h) -&gt; OK
window(planning) = 30d (expected 30d) -&gt; OK
justify("Tôi thêm db_pool_waiting để khi độ trễ cao, tô...") -&gt; valid=true (expected true) -&gt; OK
justify("I add deploy annotations so when latency jumps...") -&gt; valid=true (expected true) -&gt; OK
justify("it was available in /metrics...") -&gt; valid=false (expected false) -&gt; OK
justify("added after Aug 12 incident because we eventua...") -&gt; valid=false (expected false) -&gt; OK
dashboards=3 audiences=[3am, investigate, planning]
  - labflow-3am: audience=3am window=1h panels=4 deployAnnotations=true
  - labflow-investigate: audience=investigate window=6h panels=12 deployAnnotations=true
  - labflow-planning: audience=planning window=30d panels=4 deployAnnotations=true
portfolio violations=0
anti-hardcode guard (broken dummy caught 11 violations) -&gt; OK
anti-hardcode yMin=0 guard -&gt; OK
anti-hardcode threshold-line guard -&gt; OK
TASK 1 AUDIT : PASS</div>
  <div class="out">=== TASK 2: LYING CHARTS PART 1 — LIES 1, 2, 3, 4 (Lesson 10.2) ===
[Lie 1 · Y-axis] range=0.40%..0.44% delta=0.04pp | autoSwing=100.0% vs zeroBasedSwing=0.04% -&gt; verdict=FLAT_NOISE
[Lie 2 · Quantile 7d] normal1h=375.0ms incident1h=4000.0ms | WRONG mean(p99)=439.7ms (shrink=9.1x, breach=false) | RIGHT pooled histogram_quantile=2690.5ms (breach=true)
[Lie 3 · Counter rate()]
  10:05 raw=13000 delta=3000 rate=10.0 req/s reset=false
  10:10 raw=19000 delta=6000 rate=20.0 req/s reset=false
  10:15 raw=22000 delta=3000 rate=10.0 req/s reset=false
  10:20 raw=23500 delta=1500 rate=5.0 req/s reset=false
  10:25 raw=2400 delta=2400 rate=8.0 req/s reset=true
[Lie 4 · Missing denominator]
  tuesday-peak: 47 err/min on 5000 req/min -&gt; 0.94% -&gt; NORMAL
  night-outage: 47 err/min on 60 req/min -&gt; 78.33% -&gt; CRITICAL_OUTAGE
checks: lie1=true lie2=true lie3=true lie4=true
TASK 2 AUDIT : PASS</div>
  <div class="out">=== TASK 3: LYING CHARTS PART 2 — GAPS (up), HIDDEN MEAN &amp; DUAL-AXIS TRAP (Lesson 10.2) ===
[Lie 5 · Gap] gap-scrape-timeout -&gt; diagnosis=SCRAPE_TIMEOUT_OUR_FAULT isTrafficZero=false
[Lie 5 · Gap] gap-container-restart -&gt; diagnosis=TARGET_RESTARTING_OUR_FAULT isTrafficZero=false
[Lie 5 · Gap] gap-real-zero-traffic -&gt; diagnosis=GENUINE_ZERO_TRAFFIC isTrafficZero=true
[Lie 6 · Legend] Lesson 4.2 baseline: mean=39.5ms vs p50=15.2ms / p99=989.4ms
[Lie 6 · Legend] 12-pt p99 series: mean=525.8ms max=4000.0ms last=4000.0ms | ['mean'] flagged=true | ['max','last'] flagged=false
[Layout Rule 1 · Dual-Axis] mixedUnits=true pearsonR=0.8774 correlationProvesCausation=false
  recommendation: Split into two stacked panels with a shared time cursor, then verify the hypothesis with a trace or log (correlation is a prompt, never a finding).
checks: lie5=true lie6=true dualAxis=true
TASK 3 AUDIT : PASS</div>
  <div class="out">=== TASK 4: THREE CLICKS TO ROOT CAUSE &amp; SILENT LINK BREAKAGE (Lesson 10.3) ===
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="0.05"} 1 # {trace_id="11111111111111111111111111111111"} 0.042 1789394810.1
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="0.25"} 2 # {trace_id="22222222222222222222222222222222"} 0.185 1789394825.4
  [OpenMetrics] http_request_duration_seconds_bucket{method="POST",route="/api/v1/notes",le="35"} 3 # {trace_id="4bf92f3577b34da6a3ce929d0e0e4736"} 30.184 1789394852.0
[Click 1 · Metric -&gt; Trace] exemplarCount=3 slowestTraceId=4bf92f3577b34da6a3ce929d0e0e4736 childSpan=outbound.llm_gateway share=99.4%
[Click 2 · Trace -&gt; Log] shift=[-300000ms, +300000ms] filterByTraceID=true -&gt; matched=2 foreign=0 preSpanContext=true
[Click 2 · Negative test] filterByTraceID=false leaks foreignLogs=2 (proves silent evidence pollution!)
[Click 3 · Log -&gt; Error -&gt; User] sentryEventId=9f86d081884c7d659a2feaa0c55ad015 issue=LABFLOW-418 requestId=req-lf-88412 userId=usr-cuong-se1801
[Wiring &amp; Monthly Drill] violations=0 wiringOrderOk=true stale30h=RETENTION_MISMATCH_EMPTY_TRACE fresh0.5h=OK
checks: click1=true click2=true click3=true drill=true
TASK 4 AUDIT : PASS</div>
  <div class="out">=== TASK 5: CHAPTER 10 DASHBOARD &amp; 3-CLICK OPS SHEET AUDIT ===
Section 1 (3 audiences &amp; time windows (1h / 6h / 30d)): PASS
Section 2 (4 diagnostic rows &amp; deploy annotations): PASS
Section 3 (Panel justification test &amp; hindsight decoration trap): PASS
Section 4 (Fix Lies 1-4 (yMin=0, $__rate_interval, rate(), denominator)): PASS
Section 5 (Fix Lies 5-6 (up, Max/Last legend) &amp; dual-axis trap): PASS
Section 6 (3-click path on /api/v1/notes (exemplar, ±5m + filterByTraceID, derivedFields)): PASS
Section 7 (4-step wiring priority order (log traceId first, exemplar last)): PASS
Section 8 (Monthly 2-minute drill (24h trace vs 30d metric retention &amp; filterByTraceID)): PASS
DASHBOARD SHEET SCORE: 8/8
TASK 5 AUDIT : PASS</div>
  <div class="out">=== TASK 6: LIVE 3-CLICK HTTP DRILL (127.0.0.1:19534-19536) ===
[Phase 1 · 0s-10s Dashboards] 3am(panels=4, window=1h, p99=4000ms, err=3%) | investigate(panels=12, window=6h, deployAnn=true, loopLag=12ms, dbWait=0, up=1)
[Phase 2 · 25s Click 1] /metrics status=200 exemplarTraceId=4bf92f3577b34da6a3ce929d0e0e4736 -&gt; Tempo 200 dominantSpan=outbound.llm_gateway (30002ms, 99.4%)
[Phase 3 · 40s-60s Click 2 &amp; 3] Loki logs=2 foreign=0 preSpan=true -&gt; Sentry 200 issue=LABFLOW-418 user=usr-cuong-se1801 req=req-lf-88412
[Phase 4 · Monthly Drill] stale30hHttp=404 (trace expired past retention) auditStatus=RETENTION_MISMATCH_EMPTY_TRACE | leakyFilterForeignLogs=2
phases: p1=true p2=true p3=true p4=true
TASK 6 AUDIT : PASS</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Dựng bản xem trước bảng 3 giờ sáng &amp; điều tra ngay trên terminal:</strong> viết thêm script <code>render-dashboard-summary.mjs</code> đọc <code>configs/dashboards.labflow.json</code> + JSON sống từ <code>127.0.0.1:19534</code> rồi in khung bảng tô màu ANSI gồm 4 ô số to (đỏ/xanh theo đúng <code>threshold</code> từng ô) cùng 4 hàng điều tra kèm đường dẫn cục bộ cho Bấm 1 → Bấm 2 → Bấm 3. <strong>Đạt khi:</strong> chạy lên thấy ngay Hàng 1 đỏ, Hàng 2–3 Node/DB xanh và in đúng 3 đường dẫn truy ngược Tempo/Loki/Sentry.</li>
  <li><strong>Viết bộ xuất cấu hình Grafana JSON chuẩn provisioning:</strong> viết hàm chuyển đổi <code>configs/dashboards.labflow.json</code> sang tệp JSON nhập thẳng được vào Grafana (tự điền <code>fieldConfig.defaults.min: 0</code> cho mọi ô độ lớn, <code>fieldConfig.defaults.thresholds</code>, <code>options.legend.calcs: ["max","last"]</code> và khối <code>annotations.list</code> cho deploy). <strong>Đạt khi:</strong> tệp JSON sinh ra vượt qua bài kiểm xác nhận không còn chữ <code>"mean"</code> nào ở chú giải và mọi ô tỉ lệ đều có <code>min: 0</code> tường minh.</li>
  <li><strong>Tự động hoá Bài kiểm 2 phút hằng tháng thành job CI/Cron:</strong> viết script định kỳ quét <code>/metrics</code>, lấy cả exemplar mới nhất lẫn một exemplar quá hạn giả lập, chạy trọn 3 cú bấm qua Tempo/Loki/Sentry, kiểm không có log ngoại lai và giải ra đúng sự cố Sentry, trả mã thoát khác 0 ngay khi bất kỳ mối nối nào đứt ngầm. <strong>Đạt khi:</strong> chỉ cần tắt <code>filterByTraceID</code> hoặc cắt ngắn regex <code>sentryEventId</code> là job báo đỏ tức thì kèm mã lỗi rõ ràng.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Ở công ty (FPT Software / kỳ thực tập OJT / tự vận hành VPS):</strong> Hầu như dự án nào cũng có một thư mục Grafana 40 ô phình to chẳng ai tin. Trở thành người biết dọn một bảng rác thành đúng bộ 3 bảng (4 ô 3 giờ sáng + 12 ô điều tra 4 hàng + bảng hoạch định), bắt tại trận đồ thị <code>p99</code> 7 ngày đang nói dối trong buổi rút kinh nghiệm sự cố, và nối <code>traceId</code> xuyên từ log tới Tempo và Sentry sẽ giúp bạn nổi bật ngay so với sinh viên thực tập chỉ biết vẽ thêm biểu đồ.</p>
<ul>
  <li><strong>Câu phỏng vấn 1: "Bảng Grafana của nhóm có 35 ô nhưng mỗi lần sự cố kỹ sư vẫn tự gõ PromQL tay. Bạn sửa thế nào?"</strong><br><em>Trả lời mẫu:</em> "Bảng chết vì không có một khán giả và một khoảng thời gian cố định. Em sẽ tách làm 3 bảng: bảng 3 giờ sáng (<code>1h</code>, tối đa 4 ô số to), bảng điều tra (<code>6h</code>, 12–15 ô xếp từ trên xuống: Triệu chứng → Tiến trình → Phụ thuộc + <code>up</code> → Ngữ cảnh, đẩy deploy thành chú thích dọc toàn bảng), và bảng hoạch định 30 ngày. Mọi ô còn lại phải trả lời được câu: <em>ô này giúp phân biệt nguyên nhân A với B lúc nào?</em> — không trả lời được thì xoá."</li>
  <li><strong>Câu phỏng vấn 2: "Vì sao cú gai độ trễ p99 4 giây thấy rõ ở mức 1 giờ lại biến mất còn ~400 ms khi thu phóng ra 7 ngày?"</strong><br><em>Trả lời mẫu:</em> "Vì lấy trung bình các phân vị đã tính sẵn là sai về mặt toán học — 165 giờ bình thường làm loãng 3 giờ sự cố. Cách sửa là cộng các ô histogram trên cửa sổ co giãn <code>&#36;__rate_interval</code> trước rồi mới gọi <code>histogram_quantile(0.99, ...)</code> sau cùng, đồng thời đổi chú giải từ <code>Mean</code> mặc định sang <code>Max</code> và <code>Last</code>."</li>
  <li><strong>Câu phỏng vấn 3: "Nếu dự án ít thời gian để nối chỉ số, trace, log và Sentry, bạn nối cái nào trước và vì sao?"</strong><br><em>Trả lời mẫu:</em> "Đầu tiên là ghi <code>traceId</code> và <code>requestId</code> vào mọi dòng log — chỉ tốn một dòng trong logger nhưng làm mọi cú nhảy trở nên khả thi kể cả khi chép-dán. Thứ hai là gắn link bảng theo dõi đặt sẵn khung giờ vào annotation của cảnh báo. Thứ ba là thêm trường dẫn xuất (derived fields) trong Loki tới Sentry và Tempo. Cuối cùng mới làm exemplar — làm exemplar trước khi có <code>traceId</code> trong log thì mở được trace mà không tìm ra log."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Audience-first dashboard (Bảng thiết kế theo khán giả)</span><span class="v">Bảng chỉ phục vụ một người đọc, một câu hỏi và một khoảng thời gian (3 giờ sáng <code>1h</code>, Điều tra <code>6h</code>, Hoạch định <code>30d</code>).</span></div>
  <div class="kv"><span class="k">4-row diagnostic layout (Bố cục 4 hàng chẩn đoán)</span><span class="v">Sắp xếp từ trên xuống (Triệu chứng → Tiến trình → Phụ thuộc → Ngữ cảnh) để mỗi hàng thu hẹp nguyên nhân của hàng trên.</span></div>
  <div class="kv"><span class="k">Truncated Y-axis (Trục y bị cắt cụt)</span><span class="v">Trục tung tự co giãn không bắt đầu từ 0, phóng đại dao động tí xíu (<code>0,40→0,44%</code>) thành vách đá giả.</span></div>
  <div class="kv"><span class="k">&#36;__rate_interval (Biến cửa sổ tốc độ động)</span><span class="v">Biến Grafana tự nới cửa sổ <code>rate()</code> của từng điểm vẽ theo bước vẽ và chu kỳ quét để <code>histogram_quantile()</code> cộng bucket trong cửa sổ của điểm đó trước khi tính phân vị.</span></div>
  <div class="kv"><span class="k">up{job="..."} (Chỉ số nhịp tim quét)</span><span class="v">Chỉ số của Prometheus (<code>1</code> = quét được, <code>0</code> = quét lỗi) phân biệt mất dữ liệu thu thập với mất lưu lượng thật.</span></div>
  <div class="kv"><span class="k">Exemplar (Điểm mẫu đính kèm)</span><span class="v">Mã <code>trace_id</code> gắn vào một quan sát ô histogram (OpenMetrics <code># {trace_id="..."}</code>) cho phép Bấm 1 từ gai chỉ số sang trace chậm thật.</span></div>
  <div class="kv"><span class="k">tracesToLogs (Nối trace sang log)</span><span class="v">Cấu hình nguồn Tempo nhảy sang log Loki với <code>spanStartTimeShift: "-5m"</code>, <code>spanEndTimeShift: "5m"</code> và <code>filterByTraceID: true</code>.</span></div>
  <div class="kv"><span class="k">Derived fields (Trường dẫn xuất)</span><span class="v">Regex trong Loki tự biến ID nằm trong dòng log (<code>sentryEventId</code>, <code>traceId</code>) thành đường dẫn bấm một cái mở thẳng Sentry hoặc Tempo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bảng theo dõi chết vì tích tụ dần chứ không phải vì cố ý: tách cứng 3 bảng theo khán giả và khoảng thời gian (<code>3am</code> 1h / ≤ 4 số to, <code>investigate</code> 6h / 12–15 ô theo 4 hàng, <code>planning</code> 30d) và xoá thẳng mọi ô không nói rõ phân biệt được hai nguyên nhân nào.</li>
  <li>Đồ thị vẽ từ dữ liệu đúng 100% vẫn nói dối theo 6 cách: khoá <code>yMin=0</code> cho đại lượng độ lớn, cộng ô với <code>&#36;__rate_interval</code> trước <code>histogram_quantile</code>, bọc counter <code>_total</code> trong <code>rate()</code>, luôn hiện tỉ lệ lỗi kèm mẫu số, kiểm <code>up</code> trước khi kết luận mất lưu lượng, và đổi chú giải <code>Mean</code> sang <code>Max</code> và <code>Last</code>.</li>
  <li>Không bao giờ trộn 2 đơn vị trên một đồ thị hai trục — tương quan thị giác chỉ là lời nhắc đi kiểm trace hoặc log, không phải bằng chứng nhân quả; sự kiện deploy là đường chú thích dọc cắt qua mọi ô.</li>
  <li>Nối dây 3 cú bấm theo đúng thứ tự trả công: <code>traceId</code>+<code>requestId</code> trong mọi dòng log → link bảng trong annotation cảnh báo → trường dẫn xuất Loki (regex 32-hex) → exemplar trên histogram.</li>
  <li>Duy trì bài kiểm 2 phút hằng tháng để tóm các mối nối đứt ngầm — nhất là lệch thời hạn lưu giữa trace 24 giờ và chỉ số 30 ngày cùng lỗi tắt nhầm <code>filterByTraceID</code> trong cửa sổ <code>±5 phút</code>.</li>
</ul>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Triết lý theo dõi triệu-chứng-trước làm nền cho bố cục bảng điều tra Hàng 1 → Hàng 4.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/concepts/metric_types/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Prometheus Docs — Metric Types (Counter &amp; Histogram)</span><span class="lc-sub">Tài liệu gốc giải thích vì sao counter phải bọc trong rate() và cách cộng ô histogram trước khi tính phân vị.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/loki/latest/query/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Grafana Loki Docs — LogQL &amp; Tương quan Trace</span><span class="lc-sub">Cách Loki lọc luồng log theo traceId và dùng trường dẫn xuất nối thẳng giữa trace, log và lỗi.</span></span>
</a>
<a class="link-card" href="https://opentelemetry.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">✨</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry Documentation</span><span class="lc-sub">Chuẩn ngữ cảnh trace W3C, span và exemplar nối toàn bộ bốn trụ cột quan sát bằng một traceId chung.</span></span>
</a>
</div>
`,
};
