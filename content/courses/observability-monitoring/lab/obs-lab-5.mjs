/**
 * observability-monitoring — 🧪 Lab 5 — Node.js runtime metrics: event loop lag, memory, GC & pools / 🧪 Lab 5 — Chỉ số runtime Node.js: trễ vòng lặp, bộ nhớ, GC & bể kết nối
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-5.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-5/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 5 — Node.js runtime metrics: event loop lag, memory, GC & pools|||🧪 Lab 5 — Chỉ số runtime Node.js: trễ vòng lặp, bộ nhớ, GC & bể kết nối",
  slug: "obs-lab-5",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 5 trên LabFlow bằng thuần Node.js: chứng minh vì sao CPU 25% trên VPS 4 nhân vẫn đang đơ và vá pbkdf2Sync + thiếu h.reset(), đo tận mắt 5 con số bộ nhớ (RSS không tụt sau GC, allocUnsafe vs fill) cùng chặn rò rỉ Map và hạn mức container 512M, bắt cú dừng minor/major GC qua PerformanceObserver, chẩn đoán bão hoà bể 9 kết nối và rò rỉ handle, sửa lỗi ghi đè nhãn version + register.clear() + scrape đắt, và phơi /metrics cùng /health/ready thật trên cổng 19545.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Hands-on Lab · The metrics only Node.js can tell you</span>
<h2>Instrumenting and diagnosing Node.js runtime health on LabFlow: event loop lag, memory anatomy, GC pauses, connection pools, and safe runtime scraping</h2>
<p class="lead">Fix three Node.js runtime mysteries hitting LabFlow that HTTP metrics from Chapter 4 alone cannot explain: prove why 25% host CPU hides a frozen single thread, separate JavaScript heap leaks from native Buffer leaks and container OOM traps, capture minor and major GC pauses with <code>PerformanceObserver</code>, unmask a saturated 9-connection database pool and leaking timer handles, and expose a safe, fast Prometheus runtime pack on <code>/metrics</code>.</p>

<h3>🎬 Scenario</h3>
<p>One week after shipping clean HTTP histograms and locked-down Golden Signals in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-4">Lab 4</a>, <strong>LabFlow</strong> (your SWP391 lab-booking and experiment-notes API running on a single 4-core, 6 GB VPS — <code>nginx</code> → <code>labflow_backend</code> container capped at <code>memory: 512M</code> → <code>postgres</code> + <code>redis</code>, matching <code>cuongthai.com</code>&#39;s real production stack) is hit by three runtime incidents where every top-level infrastructure dial looks deceptively normal:</p>
<ol>
  <li><strong>Frozen requests at 24% host CPU and flat 1 ms average lag:</strong> students unlocking lab rooms report 120–200 ms freezes whenever several people authenticate together. Yet <code>docker stats</code> reads <strong>~24% CPU</strong> on the 4-core host, the default average event-loop lag metric stays flat near <strong>1 ms</strong>, and a broken collector forgot <code>h.reset()</code> so p99 stayed pinned at an old spike for days. Worse, the room-key endpoint runs synchronous <code>crypto.pbkdf2Sync</code> on the single JavaScript thread while <code>/health/ready</code> still returns <code>200 OK</code>.</li>
  <li><strong>Sudden OOM kills (Exit 137) at 512 MB + creeping major GC stalls:</strong> <code>labflow_backend</code> restarts with Exit 137 while <code>heapUsed</code> still looks harmless (~250–300 MB). Two hidden causes are colliding: an unbounded module-level <code>Map</code> profile cache steadily lifts the sawtooth floor of <code>heapUsed</code> and forces increasingly frequent <strong>major GC</strong> (mark-sweep) pauses into HTTP p99, while <code>configs/docker-compose.backend.yml</code> sets <code>memory: 512M</code> without <code>NODE_OPTIONS=--max-old-space-size=384</code>, so V8 sizes its heap from the 6 GB host! On top of that, someone blamed a spike in <code>external</code> after <code>Buffer.allocUnsafe</code> without realizing <code>rss</code> only jumps when pages are touched (<code>fill()</code>).</li>
  <li><strong>Idle Node, idle Postgres, slow everything + broken runtime scrape:</strong> during a burst of 24 concurrent lab bookings, event loop lag stays at <strong>1.4 ms</strong> and CPU is under 5%, yet requests queue and time out because Prisma&#39;s unset default pool (<code>num_cpus × 2 + 1 = 9</code>) is starved while Postgres <code>max_connections=100</code> sits inside a comment in <code>docker-compose.backend.yml</code>. Meanwhile, a heartbeat route leaks <code>setInterval</code> handles on every call, <code>registerDefaultRuntimeMetrics</code> wipes counters via <code>registry.clear()</code> on double import, a default label named <code>version</code> overwrote Node&#39;s real version on <code>nodejs_version_info</code> (the exact bug measured on <strong>12/11/2026</strong> in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-5-bat-het-len">Lesson 5.5</a>), a heavy 60 ms loop crept into a scrape <code>collect()</code> callback, and <code>configs/prometheus.yml</code> set <code>scrape_timeout: 20s</code> above <code>scrape_interval: 15s</code>.</li>
</ol>
<p>Hold four everyday pictures in mind throughout this lab:</p>
<ul>
  <li><strong>Host CPU% vs. Event Loop Lag = one open checkout lane in a 4-lane supermarket:</strong> when that one cashier is 100% jammed, store-wide lane utilization reads <strong>25%</strong> (&quot;three-quarters idle!&quot;), yet every customer is stuck in line. <code>event loop lag p99</code> is the stopwatch on how late the cashier actually starts scanning the next basket.</li>
  <li><strong>The 5 memory numbers = warehouse rent ledger:</strong> <code>rss</code> is the real floor area the landlord (OS OOM killer) bills you for; <code>heapTotal</code> is the fenced JS zone V8 reserved (rarely handed back to the landlord immediately); <code>heapUsed</code> is live JS boxes inside that zone; <code>external</code>/<code>arrayBuffers</code> are bulky C++/Buffer crates stored outside the JS fence but still inside the building. <code>Buffer.allocUnsafe</code> reserves an empty floor tag — the landlord only bills <code>rss</code> when you actually move goods onto those pages (<code>fill()</code>).</li>
  <li><strong>Minor GC (Scavenge) vs. Major GC (Mark-Sweep) = clearing a desk vs. full warehouse inventory:</strong> sweeping scratch paper off your desk takes 1–3 ms because almost everything dies young; full inventory must inspect <em>every surviving crate</em> (cost scales with the <strong>live set</strong>, not garbage), so an unbounded cache makes every future inventory freeze the whole shop longer.</li>
  <li><strong>Starved connection pool = a 9-spot parking lot outside a huge restaurant:</strong> the kitchen (Postgres) and the receptionist (Node event loop) are both relaxed, while 24 cars wait outside the gate for 9 parking spots. A single <code>waiting</code> counter at the gate solves a two-hour mystery in five seconds.</li>
</ul>
<div class="callout danger">
  <p><strong>Security &amp; availability angle — how attackers exploit single-threaded Node runtime blind spots:</strong> (1) <strong>ReDoS &amp; synchronous CPU starvation:</strong> one crafted input hitting a catastrophic-backtracking regex or a synchronous hashing endpoint (<code>pbkdf2Sync</code>) locks 100% of the single JS thread while host-level CPU alerts stay quiet at 25% and naive TCP health probes stay green (Lesson 5.1 trap). (2) <strong>File descriptor &amp; handle exhaustion (<code>EMFILE</code>):</strong> holding open connections or triggering a leaked timer/stream route pushes <code>process_open_fds</code> to <code>process_max_fds</code>, crashing outbound database and API calls with <code>EMFILE</code> errors that look like a network outage.</p>
</div>
<p><strong>Estimated time:</strong> 75–90 minutes. This lab drills all five lessons of Chapter 5: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">5.1 Event loop delay</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">5.2 RSS, heap, external</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-3-thu-gom-rac">5.3 Garbage collection</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-4-be-va-handle">5.4 Resource pools and handles</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-5-bat-het-len">5.5 Turn it all on</a>. You can cross-reference <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-2-nut-that-that-su">Node.js 16.2 — Where time actually goes</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-4-cluster-mo-rong">Node.js 16.4 — Scaling across cores</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-5-ro-ri-bo-nho">Node.js 16.5 — Memory leaks</a>; distributed traces inside slow requests follow in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Chapter 6</a>, readiness probes in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">Chapter 8</a>, alerting thresholds in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Chapter 9</a>, and the seven failure shapes in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-2-bay-hinh-dang">Chapter 11</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Event loop lag</span><span class="lz-d">Compare 1-core vs all-core CPU% against p50/p99 lag, add <code>h.reset()</code> + seconds conversion, replace <code>pbkdf2Sync</code>, wire lag-aware readiness.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Memory &amp; 512M cap</span><span class="lz-d">Measure all 5 numbers with <code>--expose-gc</code>, cap the leaking <code>Map</code> with LRU, code OOM/floor alerts, add <code>--max-old-space-size=384</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">GC pauses</span><span class="lz-d">Wire <code>PerformanceObserver([&#39;gc&#39;])</code> with 7 tuned buckets, contrast short-lived scavenge vs retained mark-sweep, cross-check <code>--trace-gc</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Pool &amp; handle leak</span><span class="lz-d">Expose <code>waiting</code> gauge + <code>db_pool_wait_seconds</code> + fail-fast timeout, budget Postgres connections, stop leaked <code>setInterval</code> handles.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Safe runtime pack</span><span class="lz-d">Guard double-init without <code>clear()</code>, rename <code>version</code> to <code>app_version</code>, strip 60 ms work from <code>collect()</code>, fix <code>prometheus.yml</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Triage &amp; live scrape</span><span class="lz-d">Classify 4 runtime incident snapshots, complete <code>chan-doan-runtime.md</code>, and <code>curl</code> live <code>/metrics</code> + <code>/health/ready</code> on port 19545.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Prometheus Scraper</span><span class="lz-v">Scrapes <code>GET /metrics</code> every <code>15s</code> with <code>scrape_timeout: 10s</code> (&lt; interval), monitors <code>up{job="labflow_backend"}</code>, queries GC wall-time &amp; uptime</span></div>
  <div class="lz-layer"><span class="lz-k">HTTP &amp; Readiness Layer</span><span class="lz-v"><code>/metrics</code> runs fast non-blocking <code>collect()</code> (&lt; 1 ms); <code>/health/ready</code> checks <code>isEventLoopHealthy(p99Ms, 100)</code> so frozen workers fail readiness</span></div>
  <div class="lz-layer"><span class="lz-k">V8 &amp; Event Loop Runtime</span><span class="lz-v"><code>monitorEventLoopDelay</code> (p99 + <code>reset()</code>), <code>process.memoryUsage()</code> (5 numbers + 384 MB old-space cap), <code>PerformanceObserver([&#39;gc&#39;])</code> (7 buckets)</span></div>
  <div class="lz-layer"><span class="lz-k">libuv Pool &amp; Handles</span><span class="lz-v">Async <code>crypto.pbkdf2</code> offloads CPU to worker threads; <code>process.getActiveResourcesInfo()</code> &amp; <code>/dev/fd</code> catch timer/socket/FD leaks</span></div>
  <div class="lz-layer"><span class="lz-k">DB Connection Pool</span><span class="lz-v"><code>db_pool_connections{state="busy"|"idle"|"waiting"}</code> + <code>db_pool_wait_seconds</code> + <code>connection_limit=20&amp;pool_timeout=10</code> budgeted under <code>max_connections=100</code></span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can measure event loop delay with <code>node:perf_hooks</code>, explain why 24% host CPU on a 4-core VPS means a blocked thread, remember <code>h.reset()</code> on scrape, replace synchronous crypto with async <code>crypto.pbkdf2</code>, and gate readiness on p99 lag.</li>
  <li>I can interpret all five fields of <code>process.memoryUsage()</code>, explain why RSS stays high after GC and why <code>Buffer.allocUnsafe</code> jumps <code>external</code> before <code>fill()</code> jumps <code>rss</code>, cap module-level caches with LRU, and set <code>NODE_OPTIONS=--max-old-space-size=384</code> for a 512 MB container.</li>
  <li>I can observe minor (scavenge) and major (mark-sweep) GC pauses via <code>PerformanceObserver([&#39;gc&#39;])</code> and <code>--trace-gc</code>, map GC constants cleanly, and emit <code>nodejs_gc_duration_seconds</code> with the right 7 buckets.</li>
  <li>I can distinguish DB pool starvation from a slow database using <code>db_pool_connections{state="waiting"}</code> and <code>db_pool_wait_seconds</code>, compute a safe Postgres connection budget, and detect/fix leaked timer handles via <code>process.getActiveResourcesInfo()</code>.</li>
  <li>I can turn on a complete Node.js runtime metric pack safely without wiping counters on double import, without colliding with <code>nodejs_version_info{version=...}</code>, without blocking inside <code>collect()</code>, and with valid <code>scrape_timeout &lt; scrape_interval</code>.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li>All six runner scripts (<code>01-event-loop-lag.mjs</code> through <code>06-incident-triage-and-audit.mjs</code>) print <code>TASK N AUDIT : PASS</code> with exit code <code>0</code> without editing any runner script.</li>
    <li><code>01-event-loop-lag.mjs</code> prints <code>resetWorks=true</code>, <code>unitsInSeconds=true</code>, <code>nonBlocking=true</code> (lag drops from ~120 ms with <code>pbkdf2Sync</code> to single digits), and the <code>Readiness check ... ok=true</code> line.</li>
    <li><code>02-memory-anatomy.mjs</code> (run with <code>--expose-gc</code>) shows <code>heapRecovered=true</code>, <code>rssDeltaAfterFill &gt;= 50MB</code>, <code>size=200/200</code> on <code>BoundedProfileCache</code>, all alert rule checks passing, and <code>NODE_OPTIONS=--max-old-space-size=384</code> in <code>configs/docker-compose.backend.yml</code>.</li>
    <li><code>03-gc-pauses.mjs</code> passes <code>bucketsOk=true</code>, <code>kindMapOk=true</code>, and <code>observedBoth=true</code> with real Prometheus histogram buckets for <code>minor</code> and <code>major</code>/<code>incremental</code> GC.</li>
    <li><code>04-pool-and-handles.mjs</code> records <code>peakWaiting &gt;= 10</code> and <code>timeouts &gt; 0</code> while <code>loopLagP99 &lt; 30ms</code>, passes pool budget + <code>docker-compose.backend.yml</code> checks, and drops <code>leakedDelta</code> from <code>10</code> to <code>0</code>.</li>
    <li><code>05-runtime-metrics-pack.mjs</code> keeps <code>labflow_bookings_total=42</code> across double init, preserves both real Node <code>version</code> and <code>app_version="1.5.0"</code> on <code>nodejs_version_info</code>, completes scrape in <code>&lt; 25ms</code>, and validates <code>scrape_timeout &lt; scrape_interval</code> in <code>configs/prometheus.yml</code>.</li>
    <li><code>06-incident-triage-and-audit.mjs</code> passes all 4 incident triage cases and all 9 entries in <code>chan-doan-runtime.md</code>, and <code>serve-runtime-metrics.mjs</code> responds on <code>127.0.0.1:19545</code> to <code>curl /health/ready</code> and <code>curl /metrics</code>.</li>
  </ul>
</div>
<h4>Deliverables (What to submit)</h4>
<ul>
  <li>Your four edited files in <code>obs-lab-5/</code>: <code>lib/runtime-metrics.mjs</code>, <code>configs/docker-compose.backend.yml</code>, <code>configs/prometheus.yml</code>, and <code>chan-doan-runtime.md</code> (leave all seven runner/server scripts untouched).</li>
  <li>Terminal outputs showing <code>TASK 1 AUDIT : PASS</code> through <code>TASK 6A AUDIT : PASS</code> plus your live <code>curl</code> verification on port <code>19545</code>.</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows (Git Bash / WSL). Zero <code>npm install</code> and zero Docker daemon are needed — every metric uses Node.js built-in modules (<code>node:perf_hooks</code>, <code>node:crypto</code>, <code>node:fs</code>, <code>node:os</code>, <code>node:http</code>). Tasks 1–6A open zero network ports; Task 6B runs a short-lived local HTTP server on <code>127.0.0.1:19545</code> that closes itself automatically after a few seconds.</p>
<p class="note-ct"><strong>Measurement note:</strong> every output block below was recorded for real on the authoring machine (<strong>macOS arm64, 10 CPU cores, Node 26.8.1</strong>). Your exact millisecond, megabyte, GC count, and <code>process_open_fds</code> values will vary with your CPU speed, OS, and Node 22+ version — every automated check validates <em>behavior and ratios</em> (e.g., p99 rises on block and drops after <code>reset()</code>, <code>rss</code> jumps on <code>fill()</code>, handles return to <code>0</code> delta), never machine-specific raw numbers.</p>
<p>Check your Node.js version first:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Directory layout you are about to create inside <code>obs-lab-5/</code>:</p>
<pre><code class="language-text">obs-lab-5/
├── configs/
│   ├── docker-compose.backend.yml    # BROKEN: missing --max-old-space-size, connection_limit, -c max_connections
│   └── prometheus.yml                # BROKEN: scrape_timeout 20s &gt; scrape_interval 15s
├── lib/
│   └── runtime-metrics.mjs           # Starter runtime metrics engine + bugs/TODOs for Tasks 1–6
├── chan-doan-runtime.md              # Chapter 5 diagnostics &amp; PromQL worksheet (Task 6)
├── 01-event-loop-lag.mjs             # Task 1 runner: CPU% vs lag, h.reset(), pbkdf2Sync fix, readiness
├── 02-memory-anatomy.mjs             # Task 2 runner (--expose-gc): 5 numbers, allocUnsafe vs fill, LRU, 512M cap
├── 03-gc-pauses.mjs                  # Task 3 runner: PerformanceObserver(['gc']), 7 buckets, minor vs major
├── 04-pool-and-handles.mjs           # Task 4 runner: DB pool saturation, budget, leaked setInterval handles
├── 05-runtime-metrics-pack.mjs       # Task 5 runner: double-init guard, app_version collision, scrape speed
├── 06-incident-triage-and-audit.mjs  # Task 6A runner: 4 incident signatures &amp; worksheet audit
└── serve-runtime-metrics.mjs         # Task 6B: live node:http /metrics &amp; /health/ready on 127.0.0.1:19545</code></pre>
<p><strong>Create the complete starter workspace</strong> by copying and running this single command block in your terminal. Every starter file, broken config, worksheet, and runner script is included inline:</p>
<pre><code class="language-bash">mkdir -p obs-lab-5/configs obs-lab-5/lib

cat &lt;&lt;'EOF' &gt; obs-lab-5/configs/docker-compose.backend.yml
# LabFlow backend + Postgres Compose config (BROKEN — fix in Tasks 2 &amp; 4)
# Bugs to fix:
# 1. Task 2: backend has memory limit 512M but no NODE_OPTIONS=--max-old-space-size=384
#    (~75% of container cap). Without it, V8 sizes its heap from the 6GB VPS host
#    and gets OOM-killed (exit 137) at 512M before aggressive GC kicks in.
# 2. Task 4: DATABASE_URL omits connection_limit and pool_timeout (defaults to
#    num_cpus*2+1 = 9 on a 4-core VPS and hangs on saturation).
# 3. Task 4: postgres max_connections is only in a comment, not a real -c flag.
services:
  labflow_backend:
    image: labflow/backend:1.5.0
    environment:
      APP_VERSION: "1.5.0"
      # TODO Task 2: add NODE_OPTIONS=--max-old-space-size=384 (~75% of 512M)
      # TODO Task 4: add ?connection_limit=20&amp;pool_timeout=10 to DATABASE_URL
      DATABASE_URL: "postgresql://labflow:secret@postgres:5432/labflow"
    deploy:
      resources:
        limits:
          memory: 512M

  postgres:
    image: postgres:17
    # Performance tuning sized for 2G container on 6G VPS.
    # shared_buffers = 25% of container cap; work_mem kept modest vs max_connections=100.
    command:
      - postgres
      - -c
      - shared_buffers=512MB
      - -c
      - work_mem=12MB
      # TODO Task 4: explicitly set -c max_connections=100 (and document the pool budget)
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/configs/prometheus.yml
# LabFlow Prometheus scrape config (BROKEN — fix in Task 5)
# Bugs to fix:
# 1. scrape_timeout (20s) is GREATER than scrape_interval (15s) — invalid / risky.
#    scrape_timeout MUST be strictly smaller than scrape_interval (e.g. 10s &lt; 15s).
# 2. Target should point to labflow_backend:19545 (or internal backend port) with metrics_path /metrics.
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'labflow_backend'
    scrape_interval: 15s
    scrape_timeout: 20s
    metrics_path: /metrics
    static_configs:
      - targets: ['127.0.0.1:19545']
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/chan-doan-runtime.md
# LabFlow Chapter 5 Runtime Diagnostics &amp; PromQL Audit (Task 6)
# Replace every TODO with a concise, concrete answer based on Tasks 1-5 (VI or EN accepted).

- why_cpu_25_percent_means_frozen: TODO
- why_eventloop_lag_needs_reset_and_p99: TODO
- why_rss_never_drops_after_gc: TODO
- why_alloc_unsafe_vs_fill_differs: TODO
- why_raising_max_old_space_hurts_gc_leak: TODO
- promql_gc_wall_time_fraction: TODO
- promql_major_gc_rate: TODO
- promql_uptime_seconds: TODO
- why_version_default_label_breaks_info: TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/lib/runtime-metrics.mjs
// LabFlow Node.js runtime metrics engine (Starter — complete TODOs for Tasks 1-6)
import crypto from 'node:crypto';
import fs from 'node:fs';
import { monitorEventLoopDelay, PerformanceObserver, constants } from 'node:perf_hooks';

export function escapeLabelValue(val) {
  return String(val)
    .replace(/&#92;&#92;/g, '&#92;&#92;&#92;&#92;')
    .replace(/&#92;n/g, '&#92;&#92;n')
    .replace(/"/g, '&#92;&#92;"');
}

function mergeLabels(defaultLabels, labels, extra) {
  // Note: defaultLabels applied AFTER metric labels reproduces the real 12/11/2026
  // Lesson 5.5 bug when someone names a default label "version" and overwrites
  // nodejs_version_info{version="v22..."}.
  return Object.assign({}, labels || {}, extra || {}, defaultLabels || {});
}

function formatLabels(obj) {
  const keys = Object.keys(obj);
  if (keys.length === 0) return '';
  const parts = [];
  for (const k of keys) {
    if (obj[k] !== undefined) {
      parts.push(k + '="' + escapeLabelValue(obj[k]) + '"');
    }
  }
  return parts.length ? '{' + parts.join(',') + '}' : '';
}

function seriesKey(labelNames, labels) {
  return labelNames.map((k) =&gt; k + '=' + String(labels?.[k] ?? '')).join('&#92;u0001');
}

export class Counter {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'counter';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.values = new Map();
  }
  inc(labels = {}, delta = 1) {
    if (typeof labels === 'number') { delta = labels; labels = {}; }
    if (delta &lt; 0) throw new RangeError('Counter cannot decrease');
    const k = seriesKey(this.labelNames, labels);
    const cur = this.values.get(k) || { labels: Object.assign({}, labels), value: 0 };
    cur.value += delta;
    this.values.set(k, cur);
  }
  get(labels = {}) {
    const k = seriesKey(this.labelNames, labels);
    return this.values.get(k)?.value ?? 0;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' counter'];
    for (const { labels, value } of this.values.values()) {
      lines.push(this.name + formatLabels(mergeLabels(defaultLabels, labels)) + ' ' + value);
    }
    return lines.join('&#92;n');
  }
}

export class Gauge {
  constructor({ name, help, labelNames = [], collect = null }) {
    this.type = 'gauge';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.collect = collect;
    this.values = new Map();
  }
  set(labels = {}, val = 0) {
    if (typeof labels === 'number') { val = labels; labels = {}; }
    const k = seriesKey(this.labelNames, labels);
    this.values.set(k, { labels: Object.assign({}, labels), value: val });
  }
  get(labels = {}) {
    const k = seriesKey(this.labelNames, labels);
    return this.values.get(k)?.value ?? 0;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' gauge'];
    for (const { labels, value } of this.values.values()) {
      lines.push(this.name + formatLabels(mergeLabels(defaultLabels, labels)) + ' ' + value);
    }
    return lines.join('&#92;n');
  }
}

export class Histogram {
  constructor({ name, help, labelNames = [], buckets = [0.005, 0.01, 0.05, 0.1, 0.5, 1] }) {
    this.type = 'histogram';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.buckets = [...buckets].sort((a, b) =&gt; a - b);
    this.series = new Map();
  }
  observe(labels = {}, value = 0) {
    if (typeof labels === 'number') { value = labels; labels = {}; }
    const k = seriesKey(this.labelNames, labels);
    let s = this.series.get(k);
    if (!s) {
      s = {
        labels: Object.assign({}, labels),
        counts: new Array(this.buckets.length).fill(0),
        sum: 0,
        count: 0,
      };
      this.series.set(k, s);
    }
    for (let i = 0; i &lt; this.buckets.length; i++) {
      if (value &lt;= this.buckets[i]) s.counts[i]++;
    }
    s.sum += value;
    s.count += 1;
  }
  getSeries(labels = {}) {
    return this.series.get(seriesKey(this.labelNames, labels)) || null;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' histogram'];
    for (const s of this.series.values()) {
      for (let i = 0; i &lt; this.buckets.length; i++) {
        lines.push(
          this.name + '_bucket' +
          formatLabels(mergeLabels(defaultLabels, s.labels, { le: String(this.buckets[i]) })) +
          ' ' + s.counts[i]
        );
      }
      lines.push(
        this.name + '_bucket' +
        formatLabels(mergeLabels(defaultLabels, s.labels, { le: '+Inf' })) +
        ' ' + s.count
      );
      lines.push(this.name + '_sum' + formatLabels(mergeLabels(defaultLabels, s.labels)) + ' ' + s.sum);
      lines.push(this.name + '_count' + formatLabels(mergeLabels(defaultLabels, s.labels)) + ' ' + s.count);
    }
    return lines.join('&#92;n');
  }
}

export class RuntimeRegistry {
  constructor() {
    this.metricsMap = new Map();
    this.defaultLabels = {};
  }
  setDefaultLabels(labels) {
    this.defaultLabels = Object.assign({}, labels);
  }
  register(metric) {
    if (this.metricsMap.has(metric.name)) {
      throw new Error('Duplicate metric registration: ' + metric.name);
    }
    this.metricsMap.set(metric.name, metric);
    return metric;
  }
  getMetric(name) {
    return this.metricsMap.get(name) || null;
  }
  clear() {
    this.metricsMap.clear();
  }
  metrics() {
    const blocks = [];
    for (const m of this.metricsMap.values()) {
      if (typeof m.collect === 'function') m.collect(m);
      blocks.push(m.toPrometheus(this.defaultLabels));
    }
    return blocks.join('&#92;n&#92;n') + '&#92;n';
  }
}

export function readOpenFds() {
  for (const dir of ['/proc/self/fd', '/dev/fd']) {
    try {
      return fs.readdirSync(dir).length;
    } catch {
      // try next path
    }
  }
  return process.getActiveResourcesInfo().length;
}

// =====================================================================
// TASK 1 (Lesson 5.1) — Event loop lag &amp; non-blocking crypto
// =====================================================================
export function createEventLoopLagCollector(registry, { resolutionMs = 10 } = {}) {
  const h = monitorEventLoopDelay({ resolution: resolutionMs });
  h.enable();

  // TODO Task 1:
  // 1. Convert nanoseconds to seconds (/ 1e9) for quantile 0.5, 0.99, and 1 (max)
  // 2. Call h.reset() inside collect() so old spikes do not freeze p99 forever!
  // 3. Also set nodejs_eventloop_lag_p99_seconds gauge to the same p99 in seconds.
  const lagGauge = registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_seconds',
      help: 'Event loop delay quantiles in seconds',
      labelNames: ['quantile'],
      collect(self) {
        // BUG: missing / 1e9 AND missing h.reset()
        self.set({ quantile: '0.5' }, h.percentile(50));
        self.set({ quantile: '0.99' }, h.percentile(99));
        self.set({ quantile: '1' }, h.max);
      },
    })
  );

  return {
    histogram: h,
    gauge: lagGauge,
    sampleAndResetMs() {
      // TODO Task 1: read p50, p99, max in milliseconds (/ 1e6), then call h.reset()
      const snap = {
        p50Ms: h.percentile(50) / 1e6,
        p99Ms: h.percentile(99) / 1e6,
        maxMs: h.max / 1e6,
      };
      // BUG: missing h.reset() here keeps stale spikes forever
      return snap;
    },
    stop() {
      h.disable();
    },
  };
}

export async function verifyRoomKeyAsync(secret, salt) {
  // TODO Task 1 (Bug fix): replace blocking pbkdf2Sync with async crypto.pbkdf2
  // wrapped in a Promise so hashing runs on libuv worker pool, not the main JS thread.
  return crypto.pbkdf2Sync(secret, salt, 250000, 32, 'sha256').toString('hex');
}

export function isEventLoopHealthy(p99Ms, thresholdMs = 100) {
  // TODO Task 1 (Lesson 5.1 trap): readiness must fail when lag p99 &gt;= thresholdMs
  return true;
}

// =====================================================================
// TASK 2 (Lesson 5.2) — Memory anatomy, bounded cache &amp; OOM alert rules
// =====================================================================
export function snapshotMemoryMb() {
  const m = process.memoryUsage();
  const toMb = (b) =&gt; Number((b / 1048576).toFixed(2));
  return {
    rssMb: toMb(m.rss),
    heapTotalMb: toMb(m.heapTotal),
    heapUsedMb: toMb(m.heapUsed),
    externalMb: toMb(m.external),
    arrayBuffersMb: toMb(m.arrayBuffers),
  };
}

export class BoundedProfileCache {
  constructor(maxEntries = 200) {
    this.maxEntries = maxEntries;
    this.map = new Map();
  }
  set(key, value) {
    // TODO Task 2 (Bug fix — Lesson 5.2 trap): enforce LRU cap using this.maxEntries.
    // If key exists, delete first so re-inserting refreshes recency; while size &gt;= maxEntries,
    // delete the oldest key (this.map.keys().next().value).
    this.map.set(key, value);
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  get size() {
    return this.map.size;
  }
}

export function evaluateMemoryAlerts({ rssBytes, containerLimitBytes, heapFloorHistoryMb }) {
  // TODO Task 2:
  // 1. rssOomRisk = (rssBytes / containerLimitBytes) &gt; 0.85
  // 2. jsLeakSuspected = heapFloorHistoryMb has &gt;= 4 readings, overall growth
  //    (last - first) &gt;= 20 MB, and at least 75% of consecutive steps are positive
  //    (so a healthy sawtooth with flat floors does NOT alert!).
  return {
    rssRatio: Number((rssBytes / containerLimitBytes).toFixed(3)),
    rssOomRisk: false,
    jsLeakSuspected: false,
  };
}

// =====================================================================
// TASK 3 (Lesson 5.3) — Garbage collection pauses &amp; histogram buckets
// =====================================================================
// TODO Task 3: replace coarse starter buckets with Lesson 5.3 buckets:
// [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25]
export const GC_DURATION_BUCKETS = [0.1, 1, 5];

export function gcKindLabel(kind) {
  // TODO Task 3: map perf_hooks constants:
  // NODE_PERFORMANCE_GC_MINOR (or MINOR_MARK_SWEEP) -&gt; 'minor'
  // NODE_PERFORMANCE_GC_MAJOR -&gt; 'major'
  // NODE_PERFORMANCE_GC_INCREMENTAL -&gt; 'incremental'
  // NODE_PERFORMANCE_GC_WEAKCB -&gt; 'weakcb'
  void kind;
  void constants;
  return 'unknown';
}

export function attachGcObserver(registry) {
  const gcHist = registry.register(
    new Histogram({
      name: 'nodejs_gc_duration_seconds',
      help: 'Garbage collection duration by kind in seconds',
      labelNames: ['kind'],
      buckets: GC_DURATION_BUCKETS,
    })
  );

  const stats = {
    totalCount: 0,
    minorCount: 0,
    majorCount: 0,
    incrementalCount: 0,
    totalPauseMs: 0,
    maxMajorMs: 0,
  };

  // TODO Task 3: create a PerformanceObserver observing { entryTypes: ['gc'] }.
  // For each entry: determine label via gcKindLabel(e.detail?.kind ?? e.kind),
  // observe (e.duration / 1000) into gcHist with { kind: label }, and update stats.
  void PerformanceObserver;

  return {
    histogram: gcHist,
    getStats() {
      return Object.assign({}, stats);
    },
    stop() {},
  };
}

// =====================================================================
// TASK 4 (Lesson 5.4) — Connection pool saturation &amp; handle leak fix
// =====================================================================
export class InstrumentedDbPool {
  constructor(registry, { size = 9, poolTimeoutMs = 200 } = {}) {
    this.size = size;
    this.poolTimeoutMs = poolTimeoutMs;
    this.busy = 0;
    this.waitQueue = [];
    this.peakWaiting = 0;
    this.timeouts = 0;

    this.poolGauge = registry.register(
      new Gauge({
        name: 'db_pool_connections',
        help: 'Database connection pool state',
        labelNames: ['state'],
      })
    );
    this.waitHist = registry.register(
      new Histogram({
        name: 'db_pool_wait_seconds',
        help: 'Time a query waited for a free connection in seconds',
        buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
      })
    );
    this._syncGauges();
  }

  _syncGauges() {
    this.poolGauge.set({ state: 'busy' }, this.busy);
    this.poolGauge.set({ state: 'idle' }, this.size - this.busy);
    // TODO Task 4: also publish { state: 'waiting' } = this.waitQueue.length
  }

  acquire() {
    const startNs = process.hrtime.bigint();
    if (this.busy &lt; this.size) {
      this.busy++;
      this._syncGauges();
      // TODO Task 4: observe 0 wait seconds in this.waitHist
      return Promise.resolve({ release: () =&gt; this._release() });
    }
    // TODO Task 4:
    // 1. Track peakWaiting = Math.max(this.peakWaiting, this.waitQueue.length)
    // 2. Enforce this.poolTimeoutMs: if still waiting after poolTimeoutMs, remove from
    //    waitQueue, increment this.timeouts, update gauges, and reject(new Error('POOL_TIMEOUT'))
    // 3. When granted a connection, clear timeout, observe waited seconds in this.waitHist,
    //    and resolve({ release: () =&gt; this._release() }).
    return new Promise((resolve) =&gt; {
      this.waitQueue.push({
        grant: () =&gt; {
          void startNs;
          resolve({ release: () =&gt; this._release() });
        },
      });
      this._syncGauges();
    });
  }

  _release() {
    if (this.waitQueue.length &gt; 0) {
      const next = this.waitQueue.shift();
      this._syncGauges();
      next.grant();
    } else {
      this.busy = Math.max(0, this.busy - 1);
      this._syncGauges();
    }
  }

  stats() {
    return {
      size: this.size,
      busy: this.busy,
      idle: this.size - this.busy,
      waiting: this.waitQueue.length,
      peakWaiting: this.peakWaiting,
      timeouts: this.timeouts,
    };
  }
}

export function calculatePoolBudget({
  backendInstances,
  perBackendLimit,
  frontendLimit,
  workerLimit,
  pgMaxConnections,
}) {
  // TODO Task 4: compute totalNeeded, headroom = pgMaxConnections - totalNeeded,
  // and safe = totalNeeded &lt;= Math.floor(pgMaxConnections * 0.85)
  void backendInstances;
  void perBackendLimit;
  void frontendLimit;
  void workerLimit;
  void pgMaxConnections;
  return { totalNeeded: 0, headroom: 0, safe: false };
}

export function createHeartbeatSession(intervalMs = 40) {
  const timer = setInterval(() =&gt; {}, intervalMs);
  // TODO Task 4 (Bug fix): stop() MUST call clearInterval(timer) so active handles do not leak!
  return {
    stop() {
      void timer;
    },
  };
}

// =====================================================================
// TASK 5 (Lesson 5.5) — Full runtime metrics pack &amp; scrape safety
// =====================================================================
export function registerDefaultRuntimeMetrics(
  registry,
  { service = 'labflow_backend', appVersion = '1.5.0', startTimeSec = Math.floor(Date.now() / 1000) } = {}
) {
  // TODO Task 5 (Fix 3 real Lesson 5.5 bugs):
  // Bug A: calling registry.clear() on re-import wipes every counter to 0!
  //        Replace with an idempotent guard: if (registry.getMetric('process_start_time_seconds')) return { ... };
  // Bug B: setting default label &#96;version&#96; overwrites nodejs_version_info{version="v..."}.
  //        Rename default label to &#96;app_version&#96;!
  // Bug C: remove the 60ms synchronous busy loop inside collect() (Expensive Scrape Failure Mode 2).
  if (registry.getMetric('process_start_time_seconds')) {
    registry.clear();
  }
  registry.setDefaultLabels({ service, version: appVersion });

  const h = monitorEventLoopDelay({ resolution: 10 });
  h.enable();

  registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_p99_seconds',
      help: '99th percentile event loop lag in seconds',
      collect(self) {
        // BUG C: expensive synchronous work inside scrape callback!
        const end = Date.now() + 60;
        while (Date.now() &lt; end) {}
        self.set(Number((h.percentile(99) / 1e9).toFixed(6)));
        h.reset();
      },
    })
  );

  registry.register(
    new Gauge({
      name: 'process_resident_memory_bytes',
      help: 'Resident memory size in bytes',
      collect(self) { self.set(process.memoryUsage().rss); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_heap_size_used_bytes',
      help: 'Process heap space used from Node.js in bytes',
      collect(self) { self.set(process.memoryUsage().heapUsed); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_external_memory_bytes',
      help: 'Node.js external memory size in bytes',
      collect(self) { self.set(process.memoryUsage().external); },
    })
  );

  registry.register(
    new Gauge({
      name: 'process_open_fds',
      help: 'Number of open file descriptors',
      collect(self) { self.set(readOpenFds()); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_active_handles_total',
      help: 'Number of active libuv resources/handles',
      collect(self) { self.set(process.getActiveResourcesInfo().length); },
    })
  );

  const cpuGauge = registry.register(
    new Counter({
      name: 'process_cpu_seconds_total',
      help: 'Total user and system CPU time spent in seconds',
    })
  );
  let lastCpu = process.cpuUsage();
  const cpuSampler = registry.register(
    new Gauge({
      name: 'process_start_time_seconds',
      help: 'Start time of the process since unix epoch in seconds',
      collect() {
        const diff = process.cpuUsage(lastCpu);
        lastCpu = process.cpuUsage();
        const deltaSec = (diff.user + diff.system) / 1e6;
        if (deltaSec &gt; 0) cpuGauge.inc(Number(deltaSec.toFixed(6)));
      },
    })
  );
  cpuSampler.set(startTimeSec);

  const [major, minor, patch] = process.versions.node.split('.');
  const verGauge = registry.register(
    new Gauge({
      name: 'nodejs_version_info',
      help: 'Node.js version info',
      labelNames: ['version', 'major', 'minor', 'patch'],
    })
  );
  verGauge.set({ version: process.version, major, minor, patch }, 1);

  const gc = attachGcObserver(registry);

  return {
    lagHistogram: h,
    gc,
    stop() {
      h.disable();
      gc.stop();
    },
  };
}

// =====================================================================
// TASK 6 (Chapter 5 Synthesis) — Runtime incident triage classifier
// =====================================================================
export function diagnoseRuntimeSnapshot(s) {
  // TODO Task 6: classify the 4 canonical Chapter 5 runtime failure shapes:
  // 1. 'DB_POOL_STARVATION': elLagP99Ms &lt; 20 &amp;&amp; poolBusy &gt;= poolSize &amp;&amp; poolWaiting &gt; 0
  // 2. 'JS_HEAP_LEAK_AND_GC': heapFloorTrendMbPerHr &gt;= 10 &amp;&amp; majorGcPerMin &gt;= 10
  // 3. 'NATIVE_BUFFER_LEAK': heapFloorTrendMbPerHr &lt; 5 &amp;&amp; externalDeltaMb &gt;= 50
  // 4. 'EVENT_LOOP_BLOCK': elLagP99Ms &gt;= 50 &amp;&amp; majorGcPerMin &lt; 10
  // Also return boolean flags: oomImminent (rssRatio &gt; 0.85), handleLeakSuspected (activeHandlesDelta &gt; 0)
  void s;
  return {
    diagnosis: 'UNKNOWN',
    oomImminent: false,
    handleLeakSuspected: false,
  };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/01-event-loop-lag.mjs
// Task 1 runner (Lesson 5.1): CPU% vs Event Loop Lag, h.reset(), pbkdf2Sync bug &amp; readiness
import os from 'node:os';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import {
  RuntimeRegistry,
  createEventLoopLagCollector,
  verifyRoomKeyAsync,
  isEventLoopHealthy,
} from './lib/runtime-metrics.mjs';

function burnCpuMs(ms) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {}
}

async function measureWorkload(label, blockMs, durationMs = 420) {
  const h = monitorEventLoopDelay({ resolution: 1 });
  h.enable();
  const c0 = process.cpuUsage();
  const t0 = Date.now();
  while (Date.now() - t0 &lt; durationMs) {
    await new Promise((r) =&gt; setTimeout(r, 5));
    if (blockMs &gt; 0) burnCpuMs(blockMs);
  }
  const c = process.cpuUsage(c0);
  const wallUs = (Date.now() - t0) * 1000;
  h.disable();
  const oneCorePct = ((c.user + c.system) / wallUs) * 100;
  const hostCores = os.cpus().length;
  const hostAllPct = oneCorePct / hostCores;
  const vps4Pct = oneCorePct / 4;
  return {
    label,
    hostCores,
    oneCorePct,
    hostAllPct,
    vps4Pct,
    p50Ms: h.percentile(50) / 1e6,
    p99Ms: h.percentile(99) / 1e6,
    maxMs: h.max / 1e6,
  };
}

async function main() {
  console.log('=== TASK 1: Event Loop Lag vs CPU% (Lesson 5.1) ===');
  const cores = os.cpus().length;
  console.log('Host CPU cores: ' + cores + ' (also showing 4-core VPS equivalent)');

  const wIdle = await measureWorkload('idle', 0);
  const w40 = await measureWorkload('block 40ms/tick', 40);
  const w120 = await measureWorkload('block 120ms/tick', 120);

  for (const w of [wIdle, w40, w120]) {
    console.log(
      w.label.padEnd(18) +
      ' | 1-core=' + w.oneCorePct.toFixed(1).padStart(5) + '%' +
      ' | all-' + w.hostCores + 'c=' + w.hostAllPct.toFixed(1).padStart(4) + '%' +
      ' | 4c-VPS=' + w.vps4Pct.toFixed(1).padStart(4) + '%' +
      ' | p50=' + w.p50Ms.toFixed(1).padStart(5) + 'ms' +
      ' | p99=' + w.p99Ms.toFixed(1).padStart(5) + 'ms' +
      ' | max=' + w.maxMs.toFixed(1).padStart(5) + 'ms'
    );
  }

  // Part B: Verify createEventLoopLagCollector unit (seconds) and h.reset()
  const reg = new RuntimeRegistry();
  const collector = createEventLoopLagCollector(reg, { resolutionMs: 10 });
  await new Promise((r) =&gt; setTimeout(r, 30));
  burnCpuMs(80);
  await new Promise((r) =&gt; setTimeout(r, 30));
  const spikeSnap = collector.sampleAndResetMs();
  // Let loop run cleanly with zero blocking
  for (let i = 0; i &lt; 8; i++) await new Promise((r) =&gt; setTimeout(r, 20));
  const afterResetSnap = collector.sampleAndResetMs();
  const promText = reg.metrics();
  const p99MetricVal = collector.gauge.get({ quantile: '0.99' });
  const hasDedicatedP99 = Boolean(reg.getMetric('nodejs_eventloop_lag_p99_seconds'));
  collector.stop();

  const resetWorks = spikeSnap.p99Ms &gt;= 60 &amp;&amp; afterResetSnap.p99Ms &lt; 25;
  const unitsInSeconds = p99MetricVal &gt;= 0 &amp;&amp; p99MetricVal &lt; 1 &amp;&amp; hasDedicatedP99;
  console.log(
    '&#92;nCollector check  | spikeP99=' + spikeSnap.p99Ms.toFixed(1) + 'ms' +
    ' -&gt; afterResetP99=' + afterResetSnap.p99Ms.toFixed(1) + 'ms' +
    ' | promP99=' + p99MetricVal + 's' +
    ' | resetWorks=' + resetWorks +
    ' | unitsInSeconds=' + unitsInSeconds
  );

  // Part C: Verify verifyRoomKeyAsync does NOT block the event loop (4 concurrent unlocks)
  const hAuth = monitorEventLoopDelay({ resolution: 1 });
  hAuth.enable();
  const ticker = setInterval(() =&gt; {}, 5);
  await new Promise((r) =&gt; setTimeout(r, 15));
  const hashes = await Promise.all(
    [0, 1, 2, 3].map((i) =&gt; verifyRoomKeyAsync('lab-key-' + i, 'labflow-salt-v1'))
  );
  await new Promise((r) =&gt; setTimeout(r, 15));
  clearInterval(ticker);
  const authDone = hashes.length === 4 &amp;&amp; hashes[0].length === 64;
  const authLagP99Ms = hAuth.percentile(99) / 1e6;
  hAuth.disable();
  const nonBlockingAuth = authDone &amp;&amp; authLagP99Ms &lt; 25;
  console.log(
    'Auth key check   | hashes=' + hashes.length +
    ' | len=' + (hashes[0]?.length ?? 0) +
    ' | loopLagP99=' + authLagP99Ms.toFixed(1) + 'ms' +
    ' | nonBlocking=' + nonBlockingAuth
  );

  // Part D: Verify readiness probe checks event loop lag
  const readyOk = isEventLoopHealthy(5, 100) === true &amp;&amp; isEventLoopHealthy(150, 100) === false;
  console.log('Readiness check  | lag=5ms-&gt;' + isEventLoopHealthy(5, 100) + ' | lag=150ms-&gt;' + isEventLoopHealthy(150, 100) + ' | ok=' + readyOk);
  void promText;

  const pass = w120.p99Ms &gt;= 90 &amp;&amp; resetWorks &amp;&amp; unitsInSeconds &amp;&amp; nonBlockingAuth &amp;&amp; readyOk;
  console.log('&#92;nTASK 1 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
  process.exit(pass ? 0 : 1);
}

main();
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/02-memory-anatomy.mjs
// Task 2 runner (Lesson 5.2): Run with &#96;node --expose-gc 02-memory-anatomy.mjs&#96;
import fs from 'node:fs';
import path from 'node:path';
import {
  snapshotMemoryMb,
  BoundedProfileCache,
  evaluateMemoryAlerts,
} from './lib/runtime-metrics.mjs';

if (typeof global.gc !== 'function') {
  console.error('ERROR: Run this script with --expose-gc:');
  console.error('  node --expose-gc 02-memory-anatomy.mjs');
  process.exit(2);
}

function fmt(label, m) {
  return (
    label.padEnd(22) +
    ' | rss=' + m.rssMb.toFixed(1).padStart(6) + 'MB' +
    ' | heapTotal=' + m.heapTotalMb.toFixed(1).padStart(5) + 'MB' +
    ' | heapUsed=' + m.heapUsedMb.toFixed(1).padStart(5) + 'MB' +
    ' | external=' + m.externalMb.toFixed(1).padStart(5) + 'MB' +
    ' | arrayBuf=' + m.arrayBuffersMb.toFixed(1).padStart(5) + 'MB'
  );
}

console.log('=== TASK 2: RSS, Heap, External &amp; Container Cap (Lesson 5.2) ===');

// Part A: Reproduce the 3 counter-intuitive findings from Lesson 5.2
global.gc();
const mStart = snapshotMemoryMb();
console.log(fmt('1. startup', mStart));

let jsJunk = [];
for (let i = 0; i &lt; 350000; i++) {
  jsJunk.push({ id: i, room: 'LAB-' + (i % 20), note: 'experiment-record-' + i });
}
const mAfterJs = snapshotMemoryMb();
console.log(fmt('2. +350k JS objects', mAfterJs));

jsJunk = null;
global.gc();
const mAfterGc = snapshotMemoryMb();
console.log(fmt('3. after GC', mAfterGc));

let rawBuf = Buffer.allocUnsafe(80 * 1024 * 1024);
const mAfterAlloc = snapshotMemoryMb();
console.log(fmt('4. allocUnsafe 80MB', mAfterAlloc));

rawBuf.fill(1);
const mAfterFill = snapshotMemoryMb();
console.log(fmt('5. after buf.fill(1)', mAfterFill));

rawBuf = null;
global.gc();

const heapRecovered = mAfterJs.heapUsedMb - mAfterGc.heapUsedMb &gt;= 20 &amp;&amp; mAfterGc.heapUsedMb &lt; 20;
const allocVsFillObserved =
  mAfterAlloc.arrayBuffersMb - mAfterGc.arrayBuffersMb &gt;= 75 &amp;&amp;
  mAfterFill.rssMb - mAfterAlloc.rssMb &gt;= 50;
console.log(
  '&#92;nFindings check   | heapRecovered=' + heapRecovered +
  ' | rssDeltaAfterAlloc=' + (mAfterAlloc.rssMb - mAfterGc.rssMb).toFixed(1) + 'MB' +
  ' | rssDeltaAfterFill=' + (mAfterFill.rssMb - mAfterAlloc.rssMb).toFixed(1) + 'MB'
);

// Part B: BoundedProfileCache fixes the unbounded Map leak
const cache = new BoundedProfileCache(200);
for (let i = 0; i &lt; 2000; i++) {
  cache.set('student-' + i, { id: i, role: 'student', bio: 'x'.repeat(256) });
}
const oldestEvicted = cache.get('student-0') === undefined;
const newestKept = cache.get('student-1999')?.id === 1999;
const cacheOk = cache.size === 200 &amp;&amp; oldestEvicted &amp;&amp; newestKept;
console.log(
  'Cache cap check  | size=' + cache.size + '/200' +
  ' | oldestEvicted=' + oldestEvicted +
  ' | newestKept=' + newestKept +
  ' | ok=' + cacheOk
);

// Part C: Memory alert rules (RSS ratio &gt; 0.85 &amp; sawtooth floor slope)
const MB = 1048576;
const alertHighRss = evaluateMemoryAlerts({
  rssBytes: 460 * MB,
  containerLimitBytes: 512 * MB,
  heapFloorHistoryMb: [42, 41, 43, 42, 41, 42],
});
const alertJsLeak = evaluateMemoryAlerts({
  rssBytes: 310 * MB,
  containerLimitBytes: 512 * MB,
  heapFloorHistoryMb: [42, 50, 59, 68, 77, 86],
});
const alertHealthy = evaluateMemoryAlerts({
  rssBytes: 240 * MB,
  containerLimitBytes: 512 * MB,
  heapFloorHistoryMb: [42, 44, 41, 43, 42, 43],
});
const alertsOk =
  alertHighRss.rssOomRisk === true &amp;&amp; alertHighRss.jsLeakSuspected === false &amp;&amp;
  alertJsLeak.rssOomRisk === false &amp;&amp; alertJsLeak.jsLeakSuspected === true &amp;&amp;
  alertHealthy.rssOomRisk === false &amp;&amp; alertHealthy.jsLeakSuspected === false;
console.log(
  'Alert rules      | highRss(460/512)=' + alertHighRss.rssOomRisk +
  ' | jsLeak=' + alertJsLeak.jsLeakSuspected +
  ' | healthyOom=' + alertHealthy.rssOomRisk +
  ' | healthyLeak=' + alertHealthy.jsLeakSuspected +
  ' | ok=' + alertsOk
);

// Part D: Container cap fix in configs/docker-compose.backend.yml
const composePath = path.join(process.cwd(), 'configs', 'docker-compose.backend.yml');
const composeText = fs.readFileSync(composePath, 'utf8');
const activeLines = composeText.split('&#92;n').filter((l) =&gt; !/^&#92;s*#/.test(l)).join('&#92;n');
const oldSpaceMatch = activeLines.match(/--max-old-space-size=(&#92;d+)/);
const oldSpaceVal = oldSpaceMatch ? Number(oldSpaceMatch[1]) : 0;
const composeMemoryOk = /NODE_OPTIONS/.test(activeLines) &amp;&amp; oldSpaceVal &gt;= 350 &amp;&amp; oldSpaceVal &lt;= 410;
console.log(
  'Compose 512M cap | NODE_OPTIONS_old_space=' + oldSpaceVal + 'MB (target ~384MB = 75% of 512M)' +
  ' | ok=' + composeMemoryOk
);

const pass = heapRecovered &amp;&amp; allocVsFillObserved &amp;&amp; cacheOk &amp;&amp; alertsOk &amp;&amp; composeMemoryOk;
console.log('&#92;nTASK 2 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/03-gc-pauses.mjs
// Task 3 runner (Lesson 5.3): Minor (scavenge) vs Major (mark-sweep) GC pauses &amp; p99 impact
import { monitorEventLoopDelay, constants } from 'node:perf_hooks';
import {
  RuntimeRegistry,
  GC_DURATION_BUCKETS,
  gcKindLabel,
  attachGcObserver,
} from './lib/runtime-metrics.mjs';

const EXPECTED_BUCKETS = [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25];

async function runPhase(label, retainEvery) {
  const reg = new RuntimeRegistry();
  const gc = attachGcObserver(reg);
  const lag = monitorEventLoopDelay({ resolution: 1 });
  lag.enable();

  const retained = [];
  for (let r = 0; r &lt; 180; r++) {
    const batch = [];
    for (let i = 0; i &lt; 2000; i++) {
      batch.push({ req: r, idx: i, payload: 'labflow-note-' + r + '-' + i });
    }
    if (retainEvery &gt; 0 &amp;&amp; r % retainEvery === 0) {
      retained.push(batch);
    }
    if (r % 15 === 0) {
      await new Promise((res) =&gt; setTimeout(res, 2));
    }
  }
  // Allow PerformanceObserver callback to flush queued GC entries
  await new Promise((res) =&gt; setTimeout(res, 60));

  const stats = gc.getStats();
  const lagP99Ms = lag.percentile(99) / 1e6;
  const lagMaxMs = lag.max / 1e6;
  const promText = reg.metrics();
  lag.disable();
  gc.stop();

  console.log(
    label.padEnd(24) +
    ' | total=' + String(stats.totalCount).padStart(3) +
    ' | minor=' + String(stats.minorCount).padStart(3) +
    ' | major=' + String(stats.majorCount).padStart(2) +
    ' | incr=' + String(stats.incrementalCount).padStart(2) +
    ' | pauseSum=' + stats.totalPauseMs.toFixed(1).padStart(6) + 'ms' +
    ' | maxMajor=' + stats.maxMajorMs.toFixed(1).padStart(5) + 'ms' +
    ' | lagP99=' + lagP99Ms.toFixed(1).padStart(5) + 'ms' +
    ' | retainedBatches=' + retained.length
  );
  return { stats, lagP99Ms, lagMaxMs, promText };
}

async function main() {
  console.log('=== TASK 3: Garbage Collection Pauses (Lesson 5.3) ===');

  const bucketsOk =
    GC_DURATION_BUCKETS.length === EXPECTED_BUCKETS.length &amp;&amp;
    GC_DURATION_BUCKETS.every((v, i) =&gt; v === EXPECTED_BUCKETS[i]);
  const kindMapOk =
    gcKindLabel(constants.NODE_PERFORMANCE_GC_MINOR) === 'minor' &amp;&amp;
    gcKindLabel(constants.NODE_PERFORMANCE_GC_MAJOR) === 'major' &amp;&amp;
    gcKindLabel(constants.NODE_PERFORMANCE_GC_INCREMENTAL) === 'incremental' &amp;&amp;
    gcKindLabel(constants.NODE_PERFORMANCE_GC_WEAKCB) === 'weakcb';
  console.log(
    'Config check     | buckets=' + JSON.stringify(GC_DURATION_BUCKETS) +
    ' | bucketsOk=' + bucketsOk +
    ' | kindMapOk=' + kindMapOk
  );

  const shortLived = await runPhase('A. short-lived only', 0);
  const withRetained = await runPhase('B. retaining live set', 1);

  const promHasMinor = withRetained.promText.includes('nodejs_gc_duration_seconds_bucket{kind="minor",le="0.005"}');
  const promHasMajorOrIncr =
    withRetained.promText.includes('nodejs_gc_duration_seconds_bucket{kind="major",le="0.025"}') ||
    withRetained.promText.includes('nodejs_gc_duration_seconds_bucket{kind="incremental",le="0.025"}');

  const sampleLines = withRetained.promText
    .split('&#92;n')
    .filter((l) =&gt; l.startsWith('# ') || l.includes('_count') || l.includes('_sum') || l.includes('le="0.005"') || l.includes('le="0.025"'))
    .slice(0, 12);
  console.log('&#92;n--- Prometheus GC histogram excerpt ---');
  for (const line of sampleLines) console.log(line);

  const observedBoth =
    shortLived.stats.minorCount &gt; 0 &amp;&amp;
    withRetained.stats.totalCount &gt; 0 &amp;&amp;
    withRetained.stats.majorCount &gt;= 1 &amp;&amp;
    withRetained.stats.totalPauseMs &gt; shortLived.stats.totalPauseMs;
  console.log(
    '&#92;nObserver check   | shortMinor=' + shortLived.stats.minorCount +
    ' | retainedMajor=' + withRetained.stats.majorCount +
    ' | promHasMinor=' + promHasMinor +
    ' | promHasMajorOrIncr=' + promHasMajorOrIncr +
    ' | observedBoth=' + observedBoth
  );

  const pass = bucketsOk &amp;&amp; kindMapOk &amp;&amp; observedBoth &amp;&amp; promHasMinor &amp;&amp; promHasMajorOrIncr;
  console.log('&#92;nTASK 3 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
  process.exit(pass ? 0 : 1);
}

main();
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/04-pool-and-handles.mjs
// Task 4 runner (Lesson 5.4 — Bug Fix): DB Pool Saturation, Pool Budget &amp; Handle Leak
import fs from 'node:fs';
import path from 'node:path';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import {
  RuntimeRegistry,
  InstrumentedDbPool,
  calculatePoolBudget,
  createHeartbeatSession,
} from './lib/runtime-metrics.mjs';

async function main() {
  console.log('=== TASK 4: Connection Pool Saturation &amp; Handle Leaks (Lesson 5.4) ===');

  // Part A: Burst 24 concurrent DB queries onto a 9-connection pool (each query takes 45ms)
  const reg = new RuntimeRegistry();
  const pool = new InstrumentedDbPool(reg, { size: 9, poolTimeoutMs: 85 });
  const lag = monitorEventLoopDelay({ resolution: 1 });
  lag.enable();

  let succeeded = 0;
  let timedOut = 0;
  let peakWaitingLive = 0;

  async function runBookingQuery(id) {
    try {
      const conn = await pool.acquire();
      peakWaitingLive = Math.max(peakWaitingLive, pool.poolGauge.get({ state: 'waiting' }));
      await new Promise((r) =&gt; setTimeout(r, 45));
      conn.release();
      succeeded++;
    } catch (err) {
      if (err.message === 'POOL_TIMEOUT') {
        timedOut++;
      } else {
        throw err;
      }
    }
    void id;
  }

  const jobs = [];
  for (let i = 0; i &lt; 24; i++) jobs.push(runBookingQuery(i));
  await Promise.all(jobs);

  const lagP99Ms = lag.percentile(99) / 1e6;
  lag.disable();

  const st = pool.stats();
  const waitSeries = pool.waitHist.getSeries();
  const waitObserved = waitSeries ? waitSeries.count : 0;
  const promText = reg.metrics();
  const hasWaitingMetric = promText.includes('db_pool_connections{state="waiting"}');

  const poolOk =
    lagP99Ms &lt; 30 &amp;&amp;
    st.peakWaiting &gt;= 10 &amp;&amp;
    peakWaitingLive &gt;= 10 &amp;&amp;
    st.timeouts &gt; 0 &amp;&amp;
    timedOut === st.timeouts &amp;&amp;
    st.busy === 0 &amp;&amp;
    st.waiting === 0 &amp;&amp;
    waitObserved &gt;= succeeded &amp;&amp;
    hasWaitingMetric;

  console.log(
    'Pool burst (24/9)| succeeded=' + succeeded +
    ' | timeouts=' + timedOut +
    ' | peakWaiting=' + st.peakWaiting +
    ' | gaugeWaitingPeak=' + peakWaitingLive +
    ' | waitHistCount=' + waitObserved +
    ' | loopLagP99=' + lagP99Ms.toFixed(1) + 'ms' +
    ' | ok=' + poolOk
  );

  // Part B: Pool budget math + docker-compose.backend.yml check
  const budgetSafe = calculatePoolBudget({
    backendInstances: 2,
    perBackendLimit: 20,
    frontendLimit: 10,
    workerLimit: 10,
    pgMaxConnections: 100,
  });
  const budgetOver = calculatePoolBudget({
    backendInstances: 4,
    perBackendLimit: 25,
    frontendLimit: 15,
    workerLimit: 10,
    pgMaxConnections: 100,
  });
  const budgetOk =
    budgetSafe.totalNeeded === 60 &amp;&amp; budgetSafe.headroom === 40 &amp;&amp; budgetSafe.safe === true &amp;&amp;
    budgetOver.totalNeeded === 125 &amp;&amp; budgetOver.headroom === -25 &amp;&amp; budgetOver.safe === false;
  console.log(
    'Pool budget      | safeCase=' + budgetSafe.totalNeeded + '/100(headroom=' + budgetSafe.headroom + ',safe=' + budgetSafe.safe + ')' +
    ' | overCase=' + budgetOver.totalNeeded + '/100(safe=' + budgetOver.safe + ')' +
    ' | ok=' + budgetOk
  );

  const composePath = path.join(process.cwd(), 'configs', 'docker-compose.backend.yml');
  const activeLines = fs.readFileSync(composePath, 'utf8')
    .split('&#92;n')
    .filter((l) =&gt; !/^&#92;s*#/.test(l))
    .join('&#92;n');
  const composePoolOk =
    /connection_limit=20/.test(activeLines) &amp;&amp;
    /pool_timeout=10/.test(activeLines) &amp;&amp;
    /max_connections=100/.test(activeLines);
  console.log(
    'Compose pool cfg | connection_limit=20 &amp; pool_timeout=10 &amp; -c max_connections=100' +
    ' | ok=' + composePoolOk
  );

  // Part C: Handle leak detection via process.getActiveResourcesInfo()
  const handlesBefore = process.getActiveResourcesInfo().length;
  const sessions = [];
  for (let i = 0; i &lt; 10; i++) sessions.push(createHeartbeatSession(40));
  const handlesDuring = process.getActiveResourcesInfo().length;
  for (const s of sessions) s.stop();
  const handlesAfter = process.getActiveResourcesInfo().length;
  const leakedDelta = handlesAfter - handlesBefore;
  const handlesOk = handlesDuring &gt;= handlesBefore + 10 &amp;&amp; leakedDelta === 0;
  console.log(
    'Handle leak test | before=' + handlesBefore +
    ' | during=' + handlesDuring +
    ' | afterStop=' + handlesAfter +
    ' | leakedDelta=' + leakedDelta +
    ' | ok=' + handlesOk
  );

  const pass = poolOk &amp;&amp; budgetOk &amp;&amp; composePoolOk &amp;&amp; handlesOk;
  console.log('&#92;nTASK 4 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
  // Explicit exit so a broken starter with leaked intervals does not hang the terminal
  process.exit(pass ? 0 : 1);
}

main();
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/05-runtime-metrics-pack.mjs
// Task 5 runner (Lesson 5.5 — Bug Fix): Default runtime metrics pack, label collision, double-init &amp; scrape safety
import fs from 'node:fs';
import path from 'node:path';
import {
  RuntimeRegistry,
  Counter,
  registerDefaultRuntimeMetrics,
} from './lib/runtime-metrics.mjs';

function parseSeconds(val) {
  const m = String(val || '').trim().match(/^(&#92;d+)s$/);
  return m ? Number(m[1]) : NaN;
}

async function main() {
  console.log('=== TASK 5: Turn It All On &amp; Scrape Safety (Lesson 5.5) ===');

  const reg = new RuntimeRegistry();
  const bookings = reg.register(
    new Counter({
      name: 'labflow_bookings_total',
      help: 'Total lab room bookings created',
      labelNames: ['room'],
    })
  );
  bookings.inc({ room: 'LAB-A1' }, 42);

  // Register once, then accidentally register a second time (e.g. test/hot-reload import)
  const h1 = registerDefaultRuntimeMetrics(reg, {
    service: 'labflow_backend',
    appVersion: '1.5.0',
    startTimeSec: 1765000000,
  });
  const h2 = registerDefaultRuntimeMetrics(reg, {
    service: 'labflow_backend',
    appVersion: '1.5.0',
    startTimeSec: 1765000000,
  });

  // Wait briefly so event loop monitor collects at least one sample
  await new Promise((r) =&gt; setTimeout(r, 30));

  const t0 = performance.now();
  const promText = reg.metrics();
  const scrapeMs = performance.now() - t0;

  h1?.stop?.();
  h2?.stop?.();

  // Check 1: Counter survived second registration (no registry.clear() wipe!)
  const survivingCounter = reg.getMetric('labflow_bookings_total')?.get({ room: 'LAB-A1' }) ?? 0;
  const doubleInitSafe = survivingCounter === 42;

  // Check 2: nodejs_version_info preserves real Node version AND includes app_version="1.5.0"
  const verLine = promText.split('&#92;n').find((l) =&gt; l.startsWith('nodejs_version_info{')) || '';
  const hasRealNodeVer = verLine.includes('version="' + process.version + '"');
  const hasAppVersion = verLine.includes('app_version="1.5.0"');
  const labelCollisionFixed = hasRealNodeVer &amp;&amp; hasAppVersion;

  // Check 3: Scrape callback must be cheap &amp; non-blocking (&lt; 25ms)
  const scrapeFast = scrapeMs &lt; 25;

  // Check 4: All 7 core dashboard metrics + uptime + version_info exist
  const requiredNames = [
    'nodejs_eventloop_lag_p99_seconds',
    'process_resident_memory_bytes',
    'nodejs_heap_size_used_bytes',
    'nodejs_external_memory_bytes',
    'nodejs_gc_duration_seconds',
    'process_open_fds',
    'nodejs_active_handles_total',
    'process_start_time_seconds',
    'nodejs_version_info',
  ];
  const missing = requiredNames.filter((n) =&gt; !promText.includes('# TYPE ' + n + ' '));
  const packComplete = missing.length === 0;

  // Check 5: configs/prometheus.yml has scrape_timeout &lt; scrape_interval
  const promCfgPath = path.join(process.cwd(), 'configs', 'prometheus.yml');
  const promCfg = fs.readFileSync(promCfgPath, 'utf8');
  const jobBlock = promCfg.slice(promCfg.indexOf('job_name:'));
  const intervalMatch = jobBlock.match(/scrape_interval:&#92;s*(&#92;d+s)/);
  const timeoutMatch = jobBlock.match(/scrape_timeout:&#92;s*(&#92;d+s)/);
  const intervalSec = parseSeconds(intervalMatch?.[1]);
  const timeoutSec = parseSeconds(timeoutMatch?.[1]);
  const promCfgOk = Number.isFinite(intervalSec) &amp;&amp; Number.isFinite(timeoutSec) &amp;&amp; timeoutSec &lt; intervalSec;

  console.log('Double-init guard| labflow_bookings_total=' + survivingCounter + ' (expected 42) | ok=' + doubleInitSafe);
  console.log('Version info line| ' + (verLine || '(missing)'));
  console.log('Label collision  | realNodeVer=' + hasRealNodeVer + ' | appVersion=' + hasAppVersion + ' | ok=' + labelCollisionFixed);
  console.log('Scrape duration  | ' + scrapeMs.toFixed(2) + 'ms (limit &lt; 25ms) | ok=' + scrapeFast);
  console.log('Required metrics | present=' + (requiredNames.length - missing.length) + '/' + requiredNames.length + ' | missing=' + JSON.stringify(missing));
  console.log('prometheus.yml   | interval=' + intervalSec + 's | timeout=' + timeoutSec + 's (timeout &lt; interval) | ok=' + promCfgOk);

  const pass = doubleInitSafe &amp;&amp; labelCollisionFixed &amp;&amp; scrapeFast &amp;&amp; packComplete &amp;&amp; promCfgOk;
  console.log('&#92;nTASK 5 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
  process.exit(pass ? 0 : 1);
}

main();
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/06-incident-triage-and-audit.mjs
// Task 6A runner (Chapter 5 Synthesis): Incident triage classifier &amp; chan-doan-runtime.md audit
import fs from 'node:fs';
import path from 'node:path';
import { diagnoseRuntimeSnapshot } from './lib/runtime-metrics.mjs';

console.log('=== TASK 6A: Runtime Incident Triage &amp; PromQL Audit ===');

const cases = [
  {
    name: 'Case 1: pbkdf2Sync blocking 1 core on 4-core VPS',
    input: {
      elLagP99Ms: 185,
      cpuAllCoresPct: 24.1,
      rssRatio: 0.42,
      heapFloorTrendMbPerHr: 0.2,
      externalDeltaMb: 2,
      majorGcPerMin: 2,
      poolBusy: 2,
      poolSize: 9,
      poolWaiting: 0,
      activeHandlesDelta: 0,
    },
    expected: 'EVENT_LOOP_BLOCK',
    expectOom: false,
    expectHandle: false,
  },
  {
    name: 'Case 2: Unbounded Map cache + surging major GC + near OOM',
    input: {
      elLagP99Ms: 65,
      cpuAllCoresPct: 21.0,
      rssRatio: 0.91,
      heapFloorTrendMbPerHr: 28,
      externalDeltaMb: 3,
      majorGcPerMin: 42,
      poolBusy: 3,
      poolSize: 20,
      poolWaiting: 0,
      activeHandlesDelta: 0,
    },
    expected: 'JS_HEAP_LEAK_AND_GC',
    expectOom: true,
    expectHandle: false,
  },
  {
    name: 'Case 3: Sharp/upload Buffer leak (RSS rises, heapUsed flat)',
    input: {
      elLagP99Ms: 2.1,
      cpuAllCoresPct: 8.5,
      rssRatio: 0.88,
      heapFloorTrendMbPerHr: 0.5,
      externalDeltaMb: 145,
      majorGcPerMin: 1,
      poolBusy: 2,
      poolSize: 20,
      poolWaiting: 0,
      activeHandlesDelta: 0,
    },
    expected: 'NATIVE_BUFFER_LEAK',
    expectOom: true,
    expectHandle: false,
  },
  {
    name: 'Case 4: 9-conn DB pool starved + leaked setInterval handles',
    input: {
      elLagP99Ms: 1.4,
      cpuAllCoresPct: 4.2,
      rssRatio: 0.35,
      heapFloorTrendMbPerHr: 0.1,
      externalDeltaMb: 1,
      majorGcPerMin: 1,
      poolBusy: 9,
      poolSize: 9,
      poolWaiting: 14,
      activeHandlesDelta: 12,
    },
    expected: 'DB_POOL_STARVATION',
    expectOom: false,
    expectHandle: true,
  },
];

let triagePass = true;
for (const c of cases) {
  const r = diagnoseRuntimeSnapshot(c.input);
  const ok =
    r.diagnosis === c.expected &amp;&amp;
    r.oomImminent === c.expectOom &amp;&amp;
    r.handleLeakSuspected === c.expectHandle;
  if (!ok) triagePass = false;
  console.log(
    (ok ? '[OK]  ' : '[FAIL]') + ' ' + c.name +
    ' -&gt; got=' + r.diagnosis +
    ' (oom=' + r.oomImminent + ', handleLeak=' + r.handleLeakSuspected + ')'
  );
}

// Part B: Audit chan-doan-runtime.md worksheet (accepts VI or EN explanations)
const mdPath = path.join(process.cwd(), 'chan-doan-runtime.md');
const lines = fs.readFileSync(mdPath, 'utf8').split('&#92;n');
const answers = new Map();
for (const line of lines) {
  const m = line.match(/^-&#92;s*([a-z0-9_]+)&#92;s*:&#92;s*(.+)$/);
  if (m) answers.set(m[1], m[2].trim());
}

const checks = [
  ['why_cpu_25_percent_means_frozen', /(1&#92;s*(luồng|thread|nhân|core)|single.?thread|một&#92;s+(luồng|nhân)|4&#92;s*(nhân|core))/i],
  ['why_eventloop_lag_needs_reset_and_p99', /(reset|tích&#92;s*luỹ|accumulat|cũ|stale)/i],
  ['why_rss_never_drops_after_gc', /(os|hệ&#92;s*điều&#92;s*hành|high.?water|mốc&#92;s*nước|trả&#92;s*lại|return|trang|page)/i],
  ['why_alloc_unsafe_vs_fill_differs', /(allocUnsafe|địa&#92;s*chỉ|address|chạm|touch|fill|rss|external)/i],
  ['why_raising_max_old_space_hurts_gc_leak', /(sống&#92;s*sót|live|giữ&#92;s*lại|retain|lâu&#92;s*hơn|longer|trì&#92;s*hoãn|delay|heap&#92;s*lớn)/i],
  ['promql_gc_wall_time_fraction', /sum&#92;s*&#92;(&#92;s*rate&#92;s*&#92;(&#92;s*nodejs_gc_duration_seconds_sum&#92;s*&#92;[&#92;s*5m&#92;s*&#92;]&#92;s*&#92;)&#92;s*&#92;)/],
  ['promql_major_gc_rate', /rate&#92;s*&#92;(&#92;s*nodejs_gc_duration_seconds_count&#92;s*&#92;{&#92;s*kind&#92;s*=&#92;s*"major"&#92;s*&#92;}&#92;s*&#92;[&#92;s*5m&#92;s*&#92;]&#92;s*&#92;)/],
  ['promql_uptime_seconds', /time&#92;s*&#92;(&#92;s*&#92;)&#92;s*-&#92;s*process_start_time_seconds/],
  ['why_version_default_label_breaks_info', /(ghi&#92;s*đè|overwrite|trùng|collid|app_version|nodejs_version_info)/i],
];

let sheetPass = true;
let sheetPassedCount = 0;
console.log('&#92;n--- Worksheet chan-doan-runtime.md audit ---');
for (const [key, pattern] of checks) {
  const val = answers.get(key) || '';
  const notTodo = val.length &gt;= 12 &amp;&amp; !/^TODO&#92;b/i.test(val);
  const ok = notTodo &amp;&amp; pattern.test(val);
  if (ok) sheetPassedCount++;
  else sheetPass = false;
  console.log((ok ? '[OK]  ' : '[FAIL]') + ' ' + key + ': ' + (val.slice(0, 72) || '(empty)'));
}

const pass = triagePass &amp;&amp; sheetPass;
console.log('&#92;nSummary: triageOk=' + triagePass + ' | worksheet=' + sheetPassedCount + '/' + checks.length);
console.log('TASK 6A AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/serve-runtime-metrics.mjs
// Task 6B: Live Node.js runtime /metrics &amp; lag-aware /health/ready server on 127.0.0.1:19545
import http from 'node:http';
import {
  RuntimeRegistry,
  Counter,
  registerDefaultRuntimeMetrics,
  isEventLoopHealthy,
} from './lib/runtime-metrics.mjs';

const PORT = Number(process.env.PORT || 19545);
const TTL_MS = Number(process.env.TTL_MS || 4000);

const registry = new RuntimeRegistry();
const reqCounter = registry.register(
  new Counter({
    name: 'labflow_http_requests_total',
    help: 'Total HTTP requests served by LabFlow runtime demo',
    labelNames: ['route', 'code'],
  })
);

const runtimeHandle = registerDefaultRuntimeMetrics(registry, {
  service: 'labflow_backend',
  appVersion: '1.5.0',
});

const server = http.createServer((req, res) =&gt; {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/metrics') {
    const body = registry.metrics();
    res.writeHead(200, { 'content-type': 'text/plain; version=0.0.4; charset=utf-8' });
    res.end(body);
    return;
  }

  if (urlPath === '/health/ready') {
    const p99Ms = runtimeHandle.lagHistogram ? runtimeHandle.lagHistogram.percentile(99) / 1e6 : 0;
    const ok = isEventLoopHealthy(p99Ms, 100);
    const code = ok ? 200 : 503;
    reqCounter.inc({ route: '/health/ready', code: String(code) });
    res.writeHead(code, { 'content-type': 'application/json' });
    res.end(JSON.stringify({
      status: ok ? 'ready' : 'degraded',
      eventLoopLagP99Ms: Number(p99Ms.toFixed(2)),
    }) + '&#92;n');
    return;
  }

  reqCounter.inc({ route: 'unmatched', code: '404' });
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end('{"error":"not_found"}&#92;n');
});

server.listen(PORT, '127.0.0.1', () =&gt; {
  console.log('LabFlow runtime metrics server listening on http://127.0.0.1:' + PORT + ' (auto-closes in ' + TTL_MS + 'ms)');
});

setTimeout(() =&gt; {
  runtimeHandle?.stop?.();
  server.closeAllConnections?.();
  server.close(() =&gt; {
    console.log('Server closed cleanly.');
  });
}, TTL_MS);
EOF</code></pre>
<p>Move into <code>obs-lab-5</code> and confirm that the broken starter reproduces the real bugs before you fix anything:</p>
<pre><code class="language-bash">cd obs-lab-5
node 01-event-loop-lag.mjs</code></pre>
<div class="out">=== TASK 1: Event Loop Lag vs CPU% (Lesson 5.1) ===
Host CPU cores: 10 (also showing 4-core VPS equivalent)
idle               | 1-core=  1.4% | all-10c= 0.1% | 4c-VPS= 0.4% | p50=  1.3ms | p99=  1.3ms | max=  1.4ms
block 40ms/tick    | 1-core= 86.8% | all-10c= 8.7% | 4c-VPS=21.7% | p50=  1.3ms | p99= 41.3ms | max= 41.3ms
block 120ms/tick   | 1-core= 95.8% | all-10c= 9.6% | 4c-VPS=24.0% | p50=  1.3ms | p99=121.2ms | max=121.2ms

Collector check  | spikeP99=90.6ms -&gt; afterResetP99=90.6ms | promP99=90570751s | resetWorks=false | unitsInSeconds=false
Auth key check   | hashes=4 | len=64 | loopLagP99=121.5ms | nonBlocking=false
Readiness check  | lag=5ms-&gt;true | lag=150ms-&gt;true | ok=false

TASK 1 AUDIT : FAIL</div>
<p>Look at that starter failure — every single bug from the scenario is live in front of you: <code>block 120ms/tick</code> shows only <code>9.6%</code> on a 10-core machine (<code>24.0%</code> on a 4-core VPS) while <code>p50</code> stays flat at <code>1.3ms</code> and <code>p99</code> jumps to <code>121.2ms</code>; the collector forgot <code>h.reset()</code> and unit conversion (<code>90570751s</code>!); <code>pbkdf2Sync</code> froze the loop for <code>121.5ms</code>; and readiness returned <code>true</code> even at <code>150ms</code> lag.</p>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Prove CPU% lies, fix event loop lag reset &amp; unblock <code>pbkdf2Sync</code> (Lesson 5.1)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Lesson 5.1</a> showed that host CPU% hides a completely wedged single-threaded Node process, while <code>monitorEventLoopDelay</code> p99 tracks the exact freeze felt by queued requests — <em>only</em> if you divide nanoseconds by <code>1e9</code> (seconds) / <code>1e6</code> (ms) and call <code>h.reset()</code> after each scrape.</p>
<p><strong>What to edit in <code>lib/runtime-metrics.mjs</code>:</strong></p>
<ol>
  <li>In <code>createEventLoopLagCollector(registry, { resolutionMs = 10 })</code>: register a dedicated <code>Gauge</code> named <code>nodejs_eventloop_lag_p99_seconds</code> alongside <code>nodejs_eventloop_lag_seconds{quantile="0.5"|"0.99"|"1"}</code>; convert nanoseconds to seconds (<code>/ 1e9</code>) inside <code>collect()</code>, update both gauges, and call <code>h.reset()</code> so yesterday&#39;s spike does not pin p99 forever. Also call <code>h.reset()</code> inside <code>sampleAndResetMs()</code>.</li>
  <li>In <code>verifyRoomKeyAsync(secret, salt)</code>: replace blocking <code>crypto.pbkdf2Sync(...)</code> with asynchronous <code>crypto.pbkdf2(secret, salt, 250000, 32, &#39;sha256&#39;, cb)</code> wrapped in a <code>Promise</code> so hashing runs on libuv&#39;s worker thread pool.</li>
  <li>In <code>isEventLoopHealthy(p99Ms, thresholdMs = 100)</code>: return <code>p99Ms &lt; thresholdMs</code> so readiness fails when the event loop is wedged.</li>
</ol>
<p><strong>Run to verify:</strong></p>
<pre><code class="language-bash">node 01-event-loop-lag.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, 10 cores, Node 26.8.1 — your CPU core count and exact ms/percent columns will differ):</p>
<div class="out">=== TASK 1: Event Loop Lag vs CPU% (Lesson 5.1) ===
Host CPU cores: 10 (also showing 4-core VPS equivalent)
idle               | 1-core=  1.9% | all-10c= 0.2% | 4c-VPS= 0.5% | p50=  1.3ms | p99=  1.5ms | max=  1.8ms
block 40ms/tick    | 1-core= 89.1% | all-10c= 8.9% | 4c-VPS=22.3% | p50=  1.3ms | p99= 41.2ms | max= 41.2ms
block 120ms/tick   | 1-core= 94.6% | all-10c= 9.5% | 4c-VPS=23.6% | p50=  1.3ms | p99=121.1ms | max=121.1ms

Collector check  | spikeP99=87.4ms -&gt; afterResetP99=12.6ms | promP99=0.000001s | resetWorks=true | unitsInSeconds=true
Auth key check   | hashes=4 | len=64 | loopLagP99=3.7ms | nonBlocking=true
Readiness check  | lag=5ms-&gt;true | lag=150ms-&gt;false | ok=true

TASK 1 AUDIT : PASS</div>
<p>Notice how replacing <code>pbkdf2Sync</code> with async <code>crypto.pbkdf2</code> dropped <code>loopLagP99</code> from <code>121.5ms</code> down to <code>3.7ms</code>, and <code>h.reset()</code> allowed <code>afterResetP99</code> to recover immediately after the 80 ms spike.</p>
<p><strong>Done when:</strong> <code>01-event-loop-lag.mjs</code> exits <code>0</code> with <code>resetWorks=true</code>, <code>unitsInSeconds=true</code>, <code>nonBlocking=true</code>, the <code>Readiness check ... ok=true</code> line, and <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Task 2 — Measure the 5 memory numbers, cap the leaking Map &amp; fix the 512M container trap (Lesson 5.2)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Lesson 5.2</a> proved three counter-intuitive facts: RSS does not drop after GC (it is a high-water mark), <code>Buffer.allocUnsafe</code> raises <code>external</code>/<code>arrayBuffers</code> without moving <code>rss</code> until pages are touched (<code>fill()</code>), and V8 ignores container cgroup memory limits unless you set <code>--max-old-space-size</code> to ~75% of the limit. Meanwhile, an unbounded module-level <code>Map</code> is the #1 silent JS heap leak in real Express services.</p>
<p><strong>What to edit:</strong></p>
<ol>
  <li>In <code>lib/runtime-metrics.mjs</code> → <code>BoundedProfileCache.set(key, value)</code>: if <code>key</code> already exists, delete it first to refresh recency; while <code>this.map.size &gt;= this.maxEntries</code>, evict the oldest entry (<code>this.map.keys().next().value</code>), then insert.</li>
  <li>In <code>lib/runtime-metrics.mjs</code> → <code>evaluateMemoryAlerts({ rssBytes, containerLimitBytes, heapFloorHistoryMb })</code>: compute <code>rssOomRisk = rssBytes / containerLimitBytes &gt; 0.85</code>; compute <code>jsLeakSuspected</code> as <code>true</code> when <code>heapFloorHistoryMb</code> has at least 4 readings, net growth (<code>last - first</code>) is <code>&gt;= 20</code> MB, and at least 75% of consecutive steps rise (so a flat sawtooth floor stays <code>false</code>).</li>
  <li>In <code>configs/docker-compose.backend.yml</code>: add <code>NODE_OPTIONS: "--max-old-space-size=384"</code> (~75% of <code>512M</code>) under <code>labflow_backend.environment</code>.</li>
</ol>
<p><strong>Run to verify</strong> (note: <code>--expose-gc</code> is strictly for this measurement experiment; <em>never</em> call <code>global.gc()</code> in production):</p>
<pre><code class="language-bash">node --expose-gc 02-memory-anatomy.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — your baseline RSS/heap MB will vary slightly, while the <code>+80MB</code> jump on <code>fill(1)</code> and audit booleans remain consistent):</p>
<div class="out">=== TASK 2: RSS, Heap, External &amp; Container Cap (Lesson 5.2) ===
1. startup             | rss=  44.6MB | heapTotal=  6.9MB | heapUsed=  4.5MB | external=  2.3MB | arrayBuf=  0.1MB
2. +350k JS objects    | rss=  99.0MB | heapTotal= 53.8MB | heapUsed= 52.1MB | external=  2.3MB | arrayBuf=  0.1MB
3. after GC            | rss=  97.0MB | heapTotal= 24.6MB | heapUsed=  4.5MB | external=  2.3MB | arrayBuf=  0.1MB
4. allocUnsafe 80MB    | rss=  97.1MB | heapTotal= 24.6MB | heapUsed=  4.5MB | external= 82.3MB | arrayBuf= 80.1MB
5. after buf.fill(1)   | rss= 177.1MB | heapTotal= 24.6MB | heapUsed=  4.5MB | external= 82.3MB | arrayBuf= 80.1MB

Findings check   | heapRecovered=true | rssDeltaAfterAlloc=0.0MB | rssDeltaAfterFill=80.0MB
Cache cap check  | size=200/200 | oldestEvicted=true | newestKept=true | ok=true
Alert rules      | highRss(460/512)=true | jsLeak=true | healthyOom=false | healthyLeak=false | ok=true
Compose 512M cap | NODE_OPTIONS_old_space=384MB (target ~384MB = 75% of 512M) | ok=true

TASK 2 AUDIT : PASS</div>
<p>Read lines 1–5 carefully: <code>heapUsed</code> went <code>4.5 → 52.1 → 4.5 MB</code> (full recovery), while <code>rss</code> stayed at <code>97.0 MB</code>; then <code>allocUnsafe(80MB)</code> jumped <code>external</code> to <code>82.3 MB</code> while <code>rss</code> moved <code>0.1 MB</code>; then <code>buf.fill(1)</code> jumped <code>rss</code> by <code>80.0 MB</code> instantly with zero new allocation!</p>
<p><strong>Done when:</strong> <code>node --expose-gc 02-memory-anatomy.mjs</code> exits <code>0</code> with <code>heapRecovered=true</code>, <code>size=200/200</code>, <code>Alert rules ... ok=true</code>, <code>NODE_OPTIONS_old_space=384MB</code>, and <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Task 3 — Capture minor vs. major GC pauses with <code>PerformanceObserver</code> &amp; <code>--trace-gc</code> (Lesson 5.3)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-3-thu-gom-rac">Lesson 5.3</a> explains why short-lived objects are nearly free (scavenge scales with <em>survivors</em>) while retaining objects in old space triggers mark-sweep pauses that show up directly in HTTP p99 and event loop lag. Choosing coarse buckets like <code>[0.1, 1, 5]</code> hides every 1–50 ms GC pause.</p>
<p><strong>What to edit in <code>lib/runtime-metrics.mjs</code>:</strong></p>
<ol>
  <li>Set <code>GC_DURATION_BUCKETS</code> to Lesson 5.3&#39;s 7 buckets: <code>[0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25]</code>.</li>
  <li>Implement <code>gcKindLabel(kind)</code> using <code>constants</code> from <code>node:perf_hooks</code>: map <code>NODE_PERFORMANCE_GC_MINOR</code> (and <code>NODE_PERFORMANCE_GC_MINOR_MARK_SWEEP</code>) to <code>&#39;minor&#39;</code>, <code>NODE_PERFORMANCE_GC_MAJOR</code> to <code>&#39;major&#39;</code>, <code>NODE_PERFORMANCE_GC_INCREMENTAL</code> to <code>&#39;incremental&#39;</code>, and <code>NODE_PERFORMANCE_GC_WEAKCB</code> to <code>&#39;weakcb&#39;</code>.</li>
  <li>In <code>attachGcObserver(registry)</code>: instantiate <code>new PerformanceObserver(...)</code> observing <code>{ entryTypes: [&#39;gc&#39;] }</code>; for each entry, map <code>e.detail?.kind ?? e.kind</code>, observe <code>e.duration / 1000</code> (seconds!) into <code>gcHist</code> with <code>{ kind: label }</code>, update <code>stats</code> (<code>totalCount</code>, <code>minorCount</code>, <code>majorCount</code>, <code>incrementalCount</code>, <code>totalPauseMs</code>, <code>maxMajorMs</code>), and call <code>obs.disconnect()</code> inside <code>stop()</code>.</li>
</ol>
<p><strong>Run both the observer script and Node&#39;s built-in <code>--trace-gc</code> flag to cross-check:</strong></p>
<pre><code class="language-bash">node 03-gc-pauses.mjs
node --trace-gc 03-gc-pauses.mjs | grep -E "Scavenge|Mark-Compact" | tail -n 8</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — GC counts and pause ms vary with V8 ergonomics on your machine, but phase B&#39;s pause sum and event loop lag p99 climb clearly above phase A):</p>
<div class="out">=== TASK 3: Garbage Collection Pauses (Lesson 5.3) ===
Config check     | buckets=[0.001,0.005,0.01,0.025,0.05,0.1,0.25] | bucketsOk=true | kindMapOk=true
A. short-lived only      | total= 22 | minor= 22 | major= 0 | incr= 0 | pauseSum=   3.9ms | maxMajor=  0.0ms | lagP99=  2.4ms | retainedBatches=0
B. retaining live set    | total=  7 | minor=  5 | major= 1 | incr= 1 | pauseSum=  37.1ms | maxMajor=  3.9ms | lagP99= 17.2ms | retainedBatches=180

--- Prometheus GC histogram excerpt ---
# HELP nodejs_gc_duration_seconds Garbage collection duration by kind in seconds
# TYPE nodejs_gc_duration_seconds histogram
nodejs_gc_duration_seconds_bucket{kind="minor",le="0.005"} 3
nodejs_gc_duration_seconds_bucket{kind="minor",le="0.025"} 5
nodejs_gc_duration_seconds_sum{kind="minor"} 0.03314395892620087
nodejs_gc_duration_seconds_count{kind="minor"} 5
nodejs_gc_duration_seconds_bucket{kind="incremental",le="0.005"} 1
nodejs_gc_duration_seconds_bucket{kind="incremental",le="0.025"} 1
nodejs_gc_duration_seconds_sum{kind="incremental"} 0.00012825000286102294
nodejs_gc_duration_seconds_count{kind="incremental"} 1
nodejs_gc_duration_seconds_bucket{kind="major",le="0.005"} 1
nodejs_gc_duration_seconds_bucket{kind="major",le="0.025"} 1

Observer check   | shortMinor=22 | retainedMajor=1 | promHasMinor=true | promHasMajorOrIncr=true | observedBoth=true

TASK 3 AUDIT : PASS</div>
<p>And the matching <code>--trace-gc</code> stream from V8 showing rapid <code>Scavenge</code> sweeps (~0.1–0.3 ms) giving way to heavier <code>Incremental Mark-Compact</code> and multi-millisecond sweeps once objects survive:</p>
<div class="out">[33294:0x76f940c000]       30 ms: Scavenge 5.3 (6.4) -&gt; 4.8 (7.1) MB, pooled: 0.0 MB, 0.32 / 0.00 ms (average mu = 1.000, current mu = 1.000) allocation failure; 
[33294:0x76f940c000]       31 ms: Scavenge 5.3 (7.4) -&gt; 5.2 (7.9) MB, pooled: 0.0 MB, 0.28 / 0.00 ms (average mu = 1.000, current mu = 1.000) allocation failure; 
…
[33294:0x76f940c000]      149 ms: Incremental Mark-Compact 19.8 (28.9) -&gt; 19.1 (28.9) MB, pooled: 0.0 MB, 1.34 / 0.00 ms (+ 4.2 ms in 201 steps since start of marking, biggest step 0.1 ms, walltime since start of marking 10 ms) (average mu = 0.964, current mu = 0.964) finalize incremental marking via task; GC in old space requested
[33294:0x76f940c000]      161 ms: Scavenge 34.5 (36.4) -&gt; 32.8 (49.9) MB, pooled: 0.0 MB, 4.75 / 0.00 ms (average mu = 0.964, current mu = 0.964) allocation failure; 
[33294:0x76f940c000]      167 ms: Scavenge 35.1 (52.1) -&gt; 34.6 (65.4) MB, pooled: 0.0 MB, 5.16 / 0.00 ms (average mu = 0.964, current mu = 0.964) allocation failure; 
[33294:0x76f940c000]      189 ms: Scavenge 62.7 (80.1) -&gt; 59.1 (90.6) MB, pooled: 0.0 MB, 8.95 / 0.00 ms (average mu = 0.964, current mu = 0.964) allocation failure; </div>
<p><strong>Done when:</strong> <code>03-gc-pauses.mjs</code> exits <code>0</code> with <code>bucketsOk=true</code>, <code>kindMapOk=true</code>, <code>observedBoth=true</code>, Prometheus buckets present for <code>minor</code> and <code>major</code>/<code>incremental</code>, and <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Task 4 (Incident Fix) — Unmask DB pool starvation, size the pool budget &amp; stop a handle leak (Lesson 5.4)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-4-be-va-handle">Lesson 5.4</a> warns that connection pool exhaustion mimics a slow database (idle event loop, low CPU, high request latency). Without a <code>waiting</code> gauge and fail-fast <code>pool_timeout</code>, you waste hours adding SQL indexes to a healthy database. Meanwhile, monotonic growth in <code>nodejs_active_handles_total</code> is the cheapest leak detector in Node.js.</p>
<p>First run the broken starter to see the blind spot (zero <code>waiting</code> visibility + <code>10</code> leaked timer handles):</p>
<pre><code class="language-bash">node 04-pool-and-handles.mjs</code></pre>
<div class="out">=== TASK 4: Connection Pool Saturation &amp; Handle Leaks (Lesson 5.4) ===
Pool burst (24/9)| succeeded=24 | timeouts=0 | peakWaiting=0 | gaugeWaitingPeak=0 | waitHistCount=0 | loopLagP99=1.5ms | ok=false
Pool budget      | safeCase=0/100(headroom=0,safe=false) | overCase=0/100(safe=false) | ok=false
Compose pool cfg | connection_limit=20 &amp; pool_timeout=10 &amp; -c max_connections=100 | ok=false
Handle leak test | before=0 | during=10 | afterStop=10 | leakedDelta=10 | ok=false

TASK 4 AUDIT : FAIL</div>
<p><strong>What to fix:</strong></p>
<ol>
  <li>In <code>lib/runtime-metrics.mjs</code> → <code>InstrumentedDbPool</code>: publish <code>{ state: &#39;waiting&#39; }</code> in <code>_syncGauges()</code>; observe <code>0</code> in <code>this.waitHist</code> on immediate acquire; when all connections are busy, track <code>peakWaiting</code>, enforce <code>this.poolTimeoutMs</code> (remove waiter, increment <code>this.timeouts</code>, sync gauges, reject with <code>new Error(&#39;POOL_TIMEOUT&#39;)</code>), and when granted, clear the timeout and observe waited seconds in <code>this.waitHist</code>.</li>
  <li>In <code>lib/runtime-metrics.mjs</code> → <code>calculatePoolBudget(...)</code>: compute <code>totalNeeded = backendInstances * perBackendLimit + frontendLimit + workerLimit</code>, <code>headroom = pgMaxConnections - totalNeeded</code>, and <code>safe = totalNeeded &lt;= Math.floor(pgMaxConnections * 0.85)</code>.</li>
  <li>In <code>lib/runtime-metrics.mjs</code> → <code>createHeartbeatSession(intervalMs)</code>: call <code>clearInterval(timer)</code> inside <code>stop()</code> so finished sessions do not leak <code>Timeout</code> handles.</li>
  <li>In <code>configs/docker-compose.backend.yml</code>: add <code>?connection_limit=20&amp;pool_timeout=10</code> to <code>DATABASE_URL</code>, and add a real <code>- -c</code> / <code>- max_connections=100</code> flag under <code>postgres.command</code> (not just inside a comment!).</li>
</ol>
<p><strong>Run to verify:</strong></p>
<pre><code class="language-bash">node 04-pool-and-handles.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — <code>loopLagP99</code> may vary slightly by 1–3 ms):</p>
<div class="out">=== TASK 4: Connection Pool Saturation &amp; Handle Leaks (Lesson 5.4) ===
Pool burst (24/9)| succeeded=18 | timeouts=6 | peakWaiting=15 | gaugeWaitingPeak=15 | waitHistCount=18 | loopLagP99=1.4ms | ok=true
Pool budget      | safeCase=60/100(headroom=40,safe=true) | overCase=125/100(safe=false) | ok=true
Compose pool cfg | connection_limit=20 &amp; pool_timeout=10 &amp; -c max_connections=100 | ok=true
Handle leak test | before=0 | during=10 | afterStop=0 | leakedDelta=0 | ok=true

TASK 4 AUDIT : PASS</div>
<p>Look at that signature: <code>loopLagP99=1.4ms</code> (event loop completely relaxed!), yet <code>peakWaiting=15</code> and <code>timeouts=6</code> failed fast instead of hanging forever — and <code>leakedDelta=0</code> confirms every timer handle was cleaned up. Remember Lesson 5.4&#39;s other pool too — outbound HTTP calls via <code>fetch</code>/<code>undici</code> (syntax reference only; not run on authoring machine):</p>
<pre><code class="language-javascript">// Reference outbound HTTP pool cap for LLM gateway calls (Lesson 5.4 — undici)
import { Agent, setGlobalDispatcher } from 'undici';

setGlobalDispatcher(new Agent({
  connections: 32,
  connectTimeout: 5_000,
  headersTimeout: 25_000,   // below nginx 30s upstream timeout
  bodyTimeout: 25_000,
}));</code></pre>
<p><strong>Done when:</strong> <code>04-pool-and-handles.mjs</code> exits <code>0</code> with the three lines <code>Pool burst</code>, <code>Pool budget</code>, and <code>Compose pool cfg</code> all showing <code>ok=true</code>, <code>leakedDelta=0</code>, and <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Task 5 (Incident Fix) — Fix double-init counter wipe, <code>version</code> label collision &amp; expensive scrape (Lesson 5.5)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-5-bat-het-len">Lesson 5.5</a> documents three production bugs people hit right after turning default runtime metrics on: (1) calling <code>registry.clear()</code> to silence duplicate registration wipes every counter to zero and breaks <code>rate()</code>; (2) naming a default label <code>version</code> overwrites Node&#39;s own <code>version</code> label on <code>nodejs_version_info</code> (measured <strong>12/11/2026</strong>); (3) heavy synchronous work inside <code>collect()</code> turns every 15-second Prometheus scrape into a self-inflicted freeze, while <code>scrape_timeout &gt;= scrape_interval</code> creates overlapping failing scrapes.</p>
<p>Run the broken starter first to observe all four bugs live:</p>
<pre><code class="language-bash">node 05-runtime-metrics-pack.mjs</code></pre>
<div class="out">=== TASK 5: Turn It All On &amp; Scrape Safety (Lesson 5.5) ===
Double-init guard| labflow_bookings_total=0 (expected 42) | ok=false
Version info line| nodejs_version_info{version="1.5.0",major="26",minor="8",patch="1",service="labflow_backend"} 1
Label collision  | realNodeVer=false | appVersion=false | ok=false
Scrape duration  | 60.13ms (limit &lt; 25ms) | ok=false
Required metrics | present=9/9 | missing=[]
prometheus.yml   | interval=15s | timeout=20s (timeout &lt; interval) | ok=false

TASK 5 AUDIT : FAIL</div>
<p>Look at line 2 of that output: <code>nodejs_version_info{version="1.5.0",major="26",minor="8",patch="1",...}</code> — the Node.js version vanished! And <code>labflow_bookings_total</code> was wiped from <code>42</code> down to <code>0</code>, while scraping took <code>60.13ms</code>.</p>
<p><strong>What to fix:</strong></p>
<ol>
  <li>In <code>lib/runtime-metrics.mjs</code> → <code>registerDefaultRuntimeMetrics(...)</code>:
    <ul>
      <li>Replace <code>registry.clear()</code> with an idempotent guard: if <code>registry.getMetric(&#39;process_start_time_seconds&#39;)</code> already exists, immediately <code>return { alreadyRegistered: true, stop() {} };</code>.</li>
      <li>Change <code>registry.setDefaultLabels({ service, version: appVersion })</code> to <code>{ service, app_version: appVersion }</code>.</li>
      <li>Remove the 60 ms busy-wait loop from <code>nodejs_eventloop_lag_p99_seconds</code>&#39;s <code>collect()</code> callback.</li>
    </ul>
  </li>
  <li>In <code>configs/prometheus.yml</code>: change <code>scrape_timeout: 20s</code> to <code>scrape_timeout: 10s</code> so <code>scrape_timeout &lt; scrape_interval</code> (<code>10s &lt; 15s</code>).</li>
</ol>
<p><strong>Run to verify:</strong></p>
<pre><code class="language-bash">node 05-runtime-metrics-pack.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — your <code>version="v..."</code> and sub-millisecond scrape time will reflect your local Node version and CPU):</p>
<div class="out">=== TASK 5: Turn It All On &amp; Scrape Safety (Lesson 5.5) ===
Double-init guard| labflow_bookings_total=42 (expected 42) | ok=true
Version info line| nodejs_version_info{version="v26.8.1",major="26",minor="8",patch="1",service="labflow_backend",app_version="1.5.0"} 1
Label collision  | realNodeVer=true | appVersion=true | ok=true
Scrape duration  | 0.81ms (limit &lt; 25ms) | ok=true
Required metrics | present=9/9 | missing=[]
prometheus.yml   | interval=15s | timeout=10s (timeout &lt; interval) | ok=true

TASK 5 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>05-runtime-metrics-pack.mjs</code> exits <code>0</code> with <code>labflow_bookings_total=42</code>, <code>realNodeVer=true</code>, <code>appVersion=true</code>, <code>scrapeMs &lt; 25ms</code>, <code>interval=15s | timeout=10s</code>, and <code>TASK 5 AUDIT : PASS</code>.</p>

<h4>Task 6 — Build the runtime incident classifier, complete the PromQL worksheet &amp; <code>curl</code> live <code>/metrics</code> (Synthesis 5.1–5.5)</h4>
<p><strong>Why this step matters:</strong> Numbers on a dashboard only earn their keep when you can turn a five-second glance at them into a root-cause hypothesis and verify the live <code>/metrics</code> + <code>/health/ready</code> wire output yourself.</p>
<p><strong>Part A — What to edit:</strong></p>
<ol>
  <li>In <code>lib/runtime-metrics.mjs</code> → <code>diagnoseRuntimeSnapshot(s)</code>: compute <code>oomImminent = s.rssRatio &gt; 0.85</code> and <code>handleLeakSuspected = s.activeHandlesDelta &gt; 0</code>, then classify the four canonical Chapter 5 failure shapes:
    <ul>
      <li><code>&#39;DB_POOL_STARVATION&#39;</code> when <code>s.elLagP99Ms &lt; 20 &amp;&amp; s.poolBusy &gt;= s.poolSize &amp;&amp; s.poolWaiting &gt; 0</code></li>
      <li><code>&#39;JS_HEAP_LEAK_AND_GC&#39;</code> when <code>s.heapFloorTrendMbPerHr &gt;= 10 &amp;&amp; s.majorGcPerMin &gt;= 10</code></li>
      <li><code>&#39;NATIVE_BUFFER_LEAK&#39;</code> when <code>s.heapFloorTrendMbPerHr &lt; 5 &amp;&amp; s.externalDeltaMb &gt;= 50</code></li>
      <li><code>&#39;EVENT_LOOP_BLOCK&#39;</code> when <code>s.elLagP99Ms &gt;= 50 &amp;&amp; s.majorGcPerMin &lt; 10</code></li>
      <li>otherwise <code>&#39;HEALTHY&#39;</code>.</li>
    </ul>
  </li>
  <li>Fill all nine entries in <code>chan-doan-runtime.md</code> (English or Vietnamese explanations accepted), including the exact three PromQL expressions from Lessons 5.3 and 5.5:
    <ul>
      <li><code>sum(rate(nodejs_gc_duration_seconds_sum[5m]))</code></li>
      <li><code>rate(nodejs_gc_duration_seconds_count{kind="major"}[5m])</code></li>
      <li><code>time() - process_start_time_seconds</code></li>
    </ul>
  </li>
</ol>
<p><strong>Run Part A:</strong></p>
<pre><code class="language-bash">node 06-incident-triage-and-audit.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 6A: Runtime Incident Triage &amp; PromQL Audit ===
[OK]   Case 1: pbkdf2Sync blocking 1 core on 4-core VPS -&gt; got=EVENT_LOOP_BLOCK (oom=false, handleLeak=false)
[OK]   Case 2: Unbounded Map cache + surging major GC + near OOM -&gt; got=JS_HEAP_LEAK_AND_GC (oom=true, handleLeak=false)
[OK]   Case 3: Sharp/upload Buffer leak (RSS rises, heapUsed flat) -&gt; got=NATIVE_BUFFER_LEAK (oom=true, handleLeak=false)
[OK]   Case 4: 9-conn DB pool starved + leaked setInterval handles -&gt; got=DB_POOL_STARVATION (oom=false, handleLeak=true)

--- Worksheet chan-doan-runtime.md audit ---
[OK]   why_cpu_25_percent_means_frozen: JavaScript chạy trên 1 luồng duy nhất; khi 1 nhân bão hoà 100% trên VPS 
[OK]   why_eventloop_lag_needs_reset_and_p99: Phải gọi h.reset() sau mỗi lượt quét để histogram không tích luỹ đỉnh cũ
[OK]   why_rss_never_drops_after_gc: V8 không trả ngay các trang bộ nhớ đã giải phóng về cho hệ điều hành nên
[OK]   why_alloc_unsafe_vs_fill_differs: Buffer.allocUnsafe chỉ đặt trước không gian địa chỉ nên external tăng ng
[OK]   why_raising_max_old_space_hurts_gc_leak: Chi phí major GC tỉ lệ với số object còn sống bị giữ lại; nâng --max-old
[OK]   promql_gc_wall_time_fraction: sum(rate(nodejs_gc_duration_seconds_sum[5m]))
[OK]   promql_major_gc_rate: rate(nodejs_gc_duration_seconds_count{kind="major"}[5m])
[OK]   promql_uptime_seconds: time() - process_start_time_seconds
[OK]   why_version_default_label_breaks_info: Nhãn mặc định gắn vào mọi chỉ số sẽ ghi đè nhãn version của nodejs_versi

Summary: triageOk=true | worksheet=9/9
TASK 6A AUDIT : PASS</div>
<p><strong>Part B — Start the live runtime server on <code>127.0.0.1:19545</code> and <code>curl</code> both endpoints</strong> (the server automatically shuts down cleanly after 2.5–4 seconds so no background process is left behind):</p>
<pre><code class="language-bash">TTL_MS=2500 node serve-runtime-metrics.mjs &amp;
sleep 0.5
curl -sS -i http://127.0.0.1:19545/health/ready
curl -sS http://127.0.0.1:19545/metrics | grep -E "^(# TYPE|nodejs_eventloop_lag_p99_seconds|process_resident_memory_bytes|nodejs_heap_size_used_bytes|nodejs_external_memory_bytes|process_open_fds|nodejs_active_handles_total|process_start_time_seconds|nodejs_version_info|labflow_http_requests_total)"
wait</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node 26.8.1 — your bytes, FD count, epoch timestamp, and Node version will match your machine):</p>
<div class="out">=== GET /health/ready ===
HTTP/1.1 200 OK
content-type: application/json
Date: Mon, 07 Dec 2026 03:23:15 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

{"status":"ready","eventLoopLagP99Ms":12.08}

=== GET /metrics (excerpt) ===
# TYPE labflow_http_requests_total counter
labflow_http_requests_total{route="/health/ready",code="200",service="labflow_backend",app_version="1.5.0"} 1
# TYPE nodejs_eventloop_lag_p99_seconds gauge
nodejs_eventloop_lag_p99_seconds{service="labflow_backend",app_version="1.5.0"} 0.012075
# TYPE process_resident_memory_bytes gauge
process_resident_memory_bytes{service="labflow_backend",app_version="1.5.0"} 56016896
# TYPE nodejs_heap_size_used_bytes gauge
nodejs_heap_size_used_bytes{service="labflow_backend",app_version="1.5.0"} 8875760
# TYPE nodejs_external_memory_bytes gauge
nodejs_external_memory_bytes{service="labflow_backend",app_version="1.5.0"} 4417818
# TYPE process_open_fds gauge
process_open_fds{service="labflow_backend",app_version="1.5.0"} 16
# TYPE nodejs_active_handles_total gauge
nodejs_active_handles_total{service="labflow_backend",app_version="1.5.0"} 3
# TYPE process_cpu_seconds_total counter
# TYPE process_start_time_seconds gauge
process_start_time_seconds{service="labflow_backend",app_version="1.5.0"} 1796613794
# TYPE nodejs_version_info gauge
nodejs_version_info{version="v26.8.1",major="26",minor="8",patch="1",service="labflow_backend",app_version="1.5.0"} 1
# TYPE nodejs_gc_duration_seconds histogram
LabFlow runtime metrics server listening on http://127.0.0.1:19545 (auto-closes in 2500ms)
Server closed cleanly.</div>
<p>And when you move to a real Express service with <code>prom-client</code> installed, that entire safe runtime pack maps to one guarded call (syntax reference only; not run on the authoring machine because <code>prom-client</code> is not installed in this lab lane):</p>
<pre><code class="language-javascript">// Reference mapping for production with prom-client (not run on authoring machine — no prom-client installed)
import { collectDefaultMetrics, register } from 'prom-client';

if (!register.getSingleMetric('process_cpu_user_seconds_total')) {
  collectDefaultMetrics({
    gcDurationBuckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25],
    labels: { service: 'labflow_backend', app_version: process.env.APP_VERSION ?? 'dev' },
  });
}</code></pre>
<p><strong>Done when:</strong> <code>06-incident-triage-and-audit.mjs</code> prints <code>TASK 6A AUDIT : PASS</code> (9/9 worksheet checks) AND live <code>curl</code> returns <code>200 OK</code> on <code>/health/ready</code> plus valid Prometheus 0.0.4 text with both Node <code>version</code> and <code>app_version="1.5.0"</code> on <code>/metrics</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — raising <code>--max-old-space-size</code> when major GC time climbs makes the incident worse.</strong> High major GC time is a <em>symptom</em> of a growing live set (like an unbounded <code>Map</code> cache), because mark-sweep cost scales with surviving objects. Raising the heap cap delays the OOM kill while forcing every future major GC to walk a larger live heap — producing longer stop-the-world pauses until the eventual crash hits harder. Always treat rising major GC as an arrow pointing back to <code>nodejs_heap_size_used_bytes</code>&#39;s sawtooth floor, and cap or fix whatever is retaining objects.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — calling <code>registry.clear()</code> to fix duplicate-metric errors silently zeroes every counter.</strong> When tests or hot-reloads import your metrics module twice, calling <code>registry.clear()</code> makes the error disappear — while resetting every counter to <code>0</code> so Prometheus <code>rate()</code> misreads a false restart and your error-rate alerts develop a blind spot. Guard with <code>registry.getMetric(...)</code> (or <code>register.getSingleMetric(...)</code> in <code>prom-client</code>) and return early instead.</p>
</div>
<ul>
  <li><strong>Symptom:</strong> <code>nodejs_eventloop_lag_seconds{quantile="0.99"}</code> stays stuck at <code>0.18s</code> hours after traffic calmed down, or prints <code>90570751</code> instead of <code>0.09057</code>. <strong>Cause:</strong> forgot <code>h.reset()</code> inside <code>collect()</code> (so the histogram accumulates since startup) or forgot to divide nanoseconds by <code>1e9</code>. <strong>Fix:</strong> divide by <code>1e9</code> for Prometheus seconds and call <code>h.reset()</code> right after reading quantiles.</li>
  <li><strong>Symptom:</strong> OOM alert fires every morning even though the app is healthy, because you alerted on &quot;RSS higher than yesterday&quot;. <strong>Cause:</strong> V8 does not immediately return freed heap pages to the OS, so RSS is a monotonic high-water mark. <strong>Fix:</strong> alert on <code>rss / container_memory_limit &gt; 0.85</code> for OOM risk and on the <em>bottom floor</em> of the <code>heapUsed</code> sawtooth over multi-hour windows for JS leaks.</li>
  <li><strong>Symptom:</strong> Requests take 4 seconds, event loop lag is 1 ms, CPU is 4%, and you spend two hours adding Postgres indexes with zero improvement. <strong>Cause:</strong> database connection pool starvation (default <code>num_cpus × 2 + 1 = 9</code>) while Postgres itself is idle. <strong>Fix:</strong> instrument <code>db_pool_connections{state="waiting"}</code> and <code>db_pool_wait_seconds</code>, set explicit <code>connection_limit</code> and <code>pool_timeout</code>, and verify the total connection budget against explicit Postgres <code>max_connections</code>.</li>
  <li><strong>Symptom:</strong> Running <code>node 02-memory-anatomy.mjs</code> exits with code 2 saying <code>Run this script with --expose-gc</code>. <strong>Cause:</strong> <code>global.gc</code> is disabled by default in Node.js (and should stay disabled in production). <strong>Fix:</strong> run Task 2 with <code>node --expose-gc 02-memory-anatomy.mjs</code>.</li>
</ul>

<h3>💡 Hints</h3>
<details class="tu-kiem"><summary>Hint 1 — Mental model for Tasks 1–6 (direction only)</summary>
  <p>Map each task to one invariant from Chapter 5: (1) Event loop lag is measured in <em>nanoseconds</em> and cumulative until <code>reset()</code>; synchronous crypto blocks the main thread while callback/Promise <code>crypto.pbkdf2</code> uses libuv threads. (2) A JavaScript <code>Map</code> preserves insertion order, so deleting and re-inserting refreshes LRU order and <code>map.keys().next().value</code> is always the oldest key. (3) <code>PerformanceObserver([&#39;gc&#39;])</code> delivers <code>entry.duration</code> in <em>milliseconds</em> and kind codes via <code>constants.NODE_PERFORMANCE_GC_*</code>. (4) A pool waiter needs both a <code>setTimeout</code> to fail fast and a <code>clearTimeout</code> when granted. (5) Default labels attach to every metric, so never reuse a label name already owned by a built-in metric like <code>version</code> on <code>nodejs_version_info</code>.</p>
</details>
<details class="tu-kiem"><summary>Hint 2 — Exact APIs, config values &amp; PromQL queries to check</summary>
  <ul>
    <li><strong>Task 1:</strong> <code>h.percentile(99) / 1e9</code> + <code>h.reset()</code>; wrap <code>crypto.pbkdf2(secret, salt, 250000, 32, &#39;sha256&#39;, (err, buf) =&gt; ...)</code> in <code>new Promise</code>; <code>return p99Ms &lt; thresholdMs</code>.</li>
    <li><strong>Task 2:</strong> <code>configs/docker-compose.backend.yml</code> needs <code>NODE_OPTIONS: "--max-old-space-size=384"</code>. In <code>evaluateMemoryAlerts</code>, check <code>rssRatio &gt; 0.85</code> and count how many consecutive steps in <code>heapFloorHistoryMb</code> strictly increase (<code>risingSteps / (len - 1) &gt;= 0.75</code> and <code>last - first &gt;= 20</code>).</li>
    <li><strong>Task 3:</strong> <code>GC_DURATION_BUCKETS = [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25]</code>. Notice that on Node 22–26, <code>NODE_PERFORMANCE_GC_MAJOR</code> is <code>4</code> (not <code>2</code>), so always compare against <code>constants.NODE_PERFORMANCE_GC_*</code>, never hardcoded integers!</li>
    <li><strong>Task 4:</strong> In <code>docker-compose.backend.yml</code>, set <code>DATABASE_URL</code> with <code>?connection_limit=20&amp;pool_timeout=10</code> and add <code>- -c</code> and <code>- max_connections=100</code> under <code>postgres.command</code>. In <code>createHeartbeatSession</code>, call <code>clearInterval(timer)</code> inside <code>stop()</code>.</li>
    <li><strong>Task 5 &amp; 6:</strong> Guard with <code>if (registry.getMetric(&#39;process_start_time_seconds&#39;)) return { alreadyRegistered: true, stop() {} };</code>, set <code>{ service, app_version: appVersion }</code>, remove the <code>while (Date.now() &lt; end)</code> loop, and set <code>scrape_timeout: 10s</code> in <code>configs/prometheus.yml</code>.</li>
  </ul>
</details>
<details class="tu-kiem"><summary>Hint 3 — Key snippets nearly ready to drop into lib/runtime-metrics.mjs</summary>
<pre><code class="language-javascript">// Task 1: async pbkdf2
export function verifyRoomKeyAsync(secret, salt) {
  return new Promise((resolve, reject) =&gt; {
    crypto.pbkdf2(secret, salt, 250000, 32, 'sha256', (err, key) =&gt; {
      if (err) reject(err);
      else resolve(key.toString('hex'));
    });
  });
}

// Task 3: GC kind mapping with constants (never hardcode 1/2/4!)
export function gcKindLabel(kind) {
  if (kind === constants.NODE_PERFORMANCE_GC_MINOR || kind === constants.NODE_PERFORMANCE_GC_MINOR_MARK_SWEEP) return 'minor';
  if (kind === constants.NODE_PERFORMANCE_GC_MAJOR) return 'major';
  if (kind === constants.NODE_PERFORMANCE_GC_INCREMENTAL) return 'incremental';
  if (kind === constants.NODE_PERFORMANCE_GC_WEAKCB) return 'weakcb';
  return 'other';
}

// Task 4: Pool acquire waiter with timeout + wait histogram
const waiter = {
  timer: null,
  grant: () =&gt; {
    if (waiter.timer) clearTimeout(waiter.timer);
    this.waitHist.observe(Number(process.hrtime.bigint() - startNs) / 1e9);
    resolve({ release: () =&gt; this._release() });
  },
};
waiter.timer = setTimeout(() =&gt; {
  const idx = this.waitQueue.indexOf(waiter);
  if (idx &gt;= 0) {
    this.waitQueue.splice(idx, 1);
    this.timeouts++;
    this._syncGauges();
    reject(new Error('POOL_TIMEOUT'));
  }
}, this.poolTimeoutMs);</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Task 1 — Event loop lag &amp; async crypto</strong>: seconds conversion, <code>h.reset()</code>, async <code>pbkdf2</code>, lag-aware readiness</td><td>2</td><td><code>node 01-event-loop-lag.mjs</code> prints <code>TASK 1 AUDIT : PASS</code> (<code>resetWorks=true</code>, <code>nonBlocking=true</code>)</td></tr>
    <tr><td><strong>Task 2 — Memory anatomy, LRU cap &amp; 512M container cap</strong>: bounded cache, RSS/floor alert rules, <code>--max-old-space-size=384</code></td><td>2</td><td><code>node --expose-gc 02-memory-anatomy.mjs</code> prints <code>TASK 2 AUDIT : PASS</code></td></tr>
    <tr><td><strong>Task 3 — GC pause observer &amp; 7 buckets</strong>: <code>PerformanceObserver([&#39;gc&#39;])</code>, constant mapping, <code>nodejs_gc_duration_seconds</code></td><td>1.5</td><td><code>node 03-gc-pauses.mjs</code> prints <code>TASK 3 AUDIT : PASS</code> + cross-checked with <code>--trace-gc</code></td></tr>
    <tr><td><strong>Task 4 — Pool starvation, budget &amp; handle leak fix</strong>: <code>waiting</code> gauge, fail-fast timeout, Postgres flags, <code>clearInterval</code></td><td>2</td><td><code>node 04-pool-and-handles.mjs</code> prints <code>TASK 4 AUDIT : PASS</code> (<code>leakedDelta=0</code>)</td></tr>
    <tr><td><strong>Task 5 — Safe runtime pack &amp; scrape config</strong>: idempotent guard, <code>app_version</code>, fast <code>collect()</code>, <code>scrape_timeout &lt; scrape_interval</code></td><td>1.5</td><td><code>node 05-runtime-metrics-pack.mjs</code> prints <code>TASK 5 AUDIT : PASS</code> (counter stays <code>42</code>, scrape &lt; 25 ms)</td></tr>
    <tr><td><strong>Task 6 — Incident classifier, PromQL worksheet &amp; live <code>/metrics</code></strong>: 4 cases, 9 worksheet items, live <code>curl</code> on 19545</td><td>1</td><td><code>node 06-incident-triage-and-audit.mjs</code> prints <code>TASK 6A AUDIT : PASS</code> + live <code>200 OK</code> from <code>serve-runtime-metrics.mjs</code></td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 runner scripts pass without editing any runner script</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details class="tu-kiem"><summary>Open only after you finish</summary>
<p><strong>Why each design decision matters:</strong></p>
<ul>
  <li><strong><code>h.reset()</code> + seconds in <code>createEventLoopLagCollector</code>:</strong> Prometheus conventions expect durations in seconds (<code>_seconds</code>), and resetting on every scrape turns <code>monitorEventLoopDelay</code> into a rolling per-scrape window instead of a permanent startup high-water mark.</li>
  <li><strong><code>crypto.pbkdf2</code> async + lag-aware readiness:</strong> moving PBKDF2 to libuv&#39;s thread pool keeps the main JS loop near ~1–4 ms under concurrent logins, and gating <code>/health/ready</code> on <code>p99Ms &lt; 100</code> stops the load balancer from feeding traffic to a wedged worker.</li>
  <li><strong><code>NODE_OPTIONS=--max-old-space-size=384</code> (~75% of 512 MB):</strong> leaves ~128 MB headroom for V8 code space, native Buffers (<code>external</code>), stacks, and OS overhead so V8 triggers GC aggressively before hitting the Linux cgroup OOM ceiling.</li>
  <li><strong><code>constants.NODE_PERFORMANCE_GC_*</code> + 7 buckets:</strong> avoids version-specific magic numbers and concentrates bucket resolution between <code>1 ms</code> and <code>250 ms</code>, exactly where minor scavenge and major mark-sweep pauses occur.</li>
  <li><strong><code>db_pool_connections{state="waiting"}</code> + <code>pool_timeout</code> + explicit <code>max_connections</code>:</strong> makes pool queuing immediately visible, turns infinite hangs into alertable fast failures, and guarantees the sum of all service pools stays below 85% of Postgres&#39;s real cap.</li>
  <li><strong>Idempotent guard + <code>app_version</code> + non-blocking <code>collect()</code>:</strong> preserves monotonic counters across accidental double imports, keeps Node&#39;s runtime version intact on <code>nodejs_version_info</code>, and ensures scraping takes &lt; 1 ms instead of degrading the server every 15 seconds.</li>
</ul>

<p><strong>1. Complete <code>lib/runtime-metrics.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow Node.js runtime metrics engine (Reference Solution — Tasks 1-6)
import crypto from 'node:crypto';
import fs from 'node:fs';
import { monitorEventLoopDelay, PerformanceObserver, constants } from 'node:perf_hooks';

export function escapeLabelValue(val) {
  return String(val)
    .replace(/&#92;&#92;/g, '&#92;&#92;&#92;&#92;')
    .replace(/&#92;n/g, '&#92;&#92;n')
    .replace(/"/g, '&#92;&#92;"');
}

function mergeLabels(defaultLabels, labels, extra) {
  return Object.assign({}, labels || {}, extra || {}, defaultLabels || {});
}

function formatLabels(obj) {
  const keys = Object.keys(obj);
  if (keys.length === 0) return '';
  const parts = [];
  for (const k of keys) {
    if (obj[k] !== undefined) {
      parts.push(k + '="' + escapeLabelValue(obj[k]) + '"');
    }
  }
  return parts.length ? '{' + parts.join(',') + '}' : '';
}

function seriesKey(labelNames, labels) {
  return labelNames.map((k) =&gt; k + '=' + String(labels?.[k] ?? '')).join('&#92;u0001');
}

export class Counter {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'counter';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.values = new Map();
  }
  inc(labels = {}, delta = 1) {
    if (typeof labels === 'number') { delta = labels; labels = {}; }
    if (delta &lt; 0) throw new RangeError('Counter cannot decrease');
    const k = seriesKey(this.labelNames, labels);
    const cur = this.values.get(k) || { labels: Object.assign({}, labels), value: 0 };
    cur.value += delta;
    this.values.set(k, cur);
  }
  get(labels = {}) {
    const k = seriesKey(this.labelNames, labels);
    return this.values.get(k)?.value ?? 0;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' counter'];
    for (const { labels, value } of this.values.values()) {
      lines.push(this.name + formatLabels(mergeLabels(defaultLabels, labels)) + ' ' + value);
    }
    return lines.join('&#92;n');
  }
}

export class Gauge {
  constructor({ name, help, labelNames = [], collect = null }) {
    this.type = 'gauge';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.collect = collect;
    this.values = new Map();
  }
  set(labels = {}, val = 0) {
    if (typeof labels === 'number') { val = labels; labels = {}; }
    const k = seriesKey(this.labelNames, labels);
    this.values.set(k, { labels: Object.assign({}, labels), value: val });
  }
  get(labels = {}) {
    const k = seriesKey(this.labelNames, labels);
    return this.values.get(k)?.value ?? 0;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' gauge'];
    for (const { labels, value } of this.values.values()) {
      lines.push(this.name + formatLabels(mergeLabels(defaultLabels, labels)) + ' ' + value);
    }
    return lines.join('&#92;n');
  }
}

export class Histogram {
  constructor({ name, help, labelNames = [], buckets = [0.005, 0.01, 0.05, 0.1, 0.5, 1] }) {
    this.type = 'histogram';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.buckets = [...buckets].sort((a, b) =&gt; a - b);
    this.series = new Map();
  }
  observe(labels = {}, value = 0) {
    if (typeof labels === 'number') { value = labels; labels = {}; }
    const k = seriesKey(this.labelNames, labels);
    let s = this.series.get(k);
    if (!s) {
      s = {
        labels: Object.assign({}, labels),
        counts: new Array(this.buckets.length).fill(0),
        sum: 0,
        count: 0,
      };
      this.series.set(k, s);
    }
    for (let i = 0; i &lt; this.buckets.length; i++) {
      if (value &lt;= this.buckets[i]) s.counts[i]++;
    }
    s.sum += value;
    s.count += 1;
  }
  getSeries(labels = {}) {
    return this.series.get(seriesKey(this.labelNames, labels)) || null;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' histogram'];
    for (const s of this.series.values()) {
      for (let i = 0; i &lt; this.buckets.length; i++) {
        lines.push(
          this.name + '_bucket' +
          formatLabels(mergeLabels(defaultLabels, s.labels, { le: String(this.buckets[i]) })) +
          ' ' + s.counts[i]
        );
      }
      lines.push(
        this.name + '_bucket' +
        formatLabels(mergeLabels(defaultLabels, s.labels, { le: '+Inf' })) +
        ' ' + s.count
      );
      lines.push(this.name + '_sum' + formatLabels(mergeLabels(defaultLabels, s.labels)) + ' ' + s.sum);
      lines.push(this.name + '_count' + formatLabels(mergeLabels(defaultLabels, s.labels)) + ' ' + s.count);
    }
    return lines.join('&#92;n');
  }
}

export class RuntimeRegistry {
  constructor() {
    this.metricsMap = new Map();
    this.defaultLabels = {};
  }
  setDefaultLabels(labels) {
    this.defaultLabels = Object.assign({}, labels);
  }
  register(metric) {
    if (this.metricsMap.has(metric.name)) {
      throw new Error('Duplicate metric registration: ' + metric.name);
    }
    this.metricsMap.set(metric.name, metric);
    return metric;
  }
  getMetric(name) {
    return this.metricsMap.get(name) || null;
  }
  clear() {
    this.metricsMap.clear();
  }
  metrics() {
    const blocks = [];
    for (const m of this.metricsMap.values()) {
      if (typeof m.collect === 'function') m.collect(m);
      blocks.push(m.toPrometheus(this.defaultLabels));
    }
    return blocks.join('&#92;n&#92;n') + '&#92;n';
  }
}

export function readOpenFds() {
  for (const dir of ['/proc/self/fd', '/dev/fd']) {
    try {
      return fs.readdirSync(dir).length;
    } catch {
      // try next path
    }
  }
  return process.getActiveResourcesInfo().length;
}

// =====================================================================
// TASK 1 (Lesson 5.1) — Event loop lag &amp; non-blocking crypto
// =====================================================================
export function createEventLoopLagCollector(registry, { resolutionMs = 10 } = {}) {
  const h = monitorEventLoopDelay({ resolution: resolutionMs });
  h.enable();

  const p99Dedicated = registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_p99_seconds',
      help: '99th percentile event loop delay in seconds',
    })
  );

  const lagGauge = registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_seconds',
      help: 'Event loop delay quantiles in seconds',
      labelNames: ['quantile'],
      collect(self) {
        const p50Sec = Number((h.percentile(50) / 1e9).toFixed(6));
        const p99Sec = Number((h.percentile(99) / 1e9).toFixed(6));
        const maxSec = Number((h.max / 1e9).toFixed(6));
        self.set({ quantile: '0.5' }, p50Sec);
        self.set({ quantile: '0.99' }, p99Sec);
        self.set({ quantile: '1' }, maxSec);
        p99Dedicated.set(p99Sec);
        h.reset();
      },
    })
  );

  return {
    histogram: h,
    gauge: lagGauge,
    sampleAndResetMs() {
      const snap = {
        p50Ms: h.percentile(50) / 1e6,
        p99Ms: h.percentile(99) / 1e6,
        maxMs: h.max / 1e6,
      };
      h.reset();
      return snap;
    },
    stop() {
      h.disable();
    },
  };
}

export function verifyRoomKeyAsync(secret, salt) {
  return new Promise((resolve, reject) =&gt; {
    crypto.pbkdf2(secret, salt, 250000, 32, 'sha256', (err, derivedKey) =&gt; {
      if (err) reject(err);
      else resolve(derivedKey.toString('hex'));
    });
  });
}

export function isEventLoopHealthy(p99Ms, thresholdMs = 100) {
  return p99Ms &lt; thresholdMs;
}

// =====================================================================
// TASK 2 (Lesson 5.2) — Memory anatomy, bounded cache &amp; OOM alert rules
// =====================================================================
export function snapshotMemoryMb() {
  const m = process.memoryUsage();
  const toMb = (b) =&gt; Number((b / 1048576).toFixed(2));
  return {
    rssMb: toMb(m.rss),
    heapTotalMb: toMb(m.heapTotal),
    heapUsedMb: toMb(m.heapUsed),
    externalMb: toMb(m.external),
    arrayBuffersMb: toMb(m.arrayBuffers),
  };
}

export class BoundedProfileCache {
  constructor(maxEntries = 200) {
    this.maxEntries = maxEntries;
    this.map = new Map();
  }
  set(key, value) {
    if (this.map.has(key)) {
      this.map.delete(key);
    }
    while (this.map.size &gt;= this.maxEntries) {
      const oldestKey = this.map.keys().next().value;
      this.map.delete(oldestKey);
    }
    this.map.set(key, value);
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  get size() {
    return this.map.size;
  }
}

export function evaluateMemoryAlerts({ rssBytes, containerLimitBytes, heapFloorHistoryMb }) {
  const rssRatio = Number((rssBytes / containerLimitBytes).toFixed(3));
  const rssOomRisk = rssRatio &gt; 0.85;

  let jsLeakSuspected = false;
  if (Array.isArray(heapFloorHistoryMb) &amp;&amp; heapFloorHistoryMb.length &gt;= 4) {
    const growth = heapFloorHistoryMb[heapFloorHistoryMb.length - 1] - heapFloorHistoryMb[0];
    let risingSteps = 0;
    const steps = heapFloorHistoryMb.length - 1;
    for (let i = 1; i &lt; heapFloorHistoryMb.length; i++) {
      if (heapFloorHistoryMb[i] &gt; heapFloorHistoryMb[i - 1]) risingSteps++;
    }
    jsLeakSuspected = growth &gt;= 20 &amp;&amp; risingSteps / steps &gt;= 0.75;
  }

  return {
    rssRatio,
    rssOomRisk,
    jsLeakSuspected,
  };
}

// =====================================================================
// TASK 3 (Lesson 5.3) — Garbage collection pauses &amp; histogram buckets
// =====================================================================
export const GC_DURATION_BUCKETS = [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25];

export function gcKindLabel(kind) {
  if (
    kind === constants.NODE_PERFORMANCE_GC_MINOR ||
    kind === constants.NODE_PERFORMANCE_GC_MINOR_MARK_SWEEP
  ) {
    return 'minor';
  }
  if (kind === constants.NODE_PERFORMANCE_GC_MAJOR) return 'major';
  if (kind === constants.NODE_PERFORMANCE_GC_INCREMENTAL) return 'incremental';
  if (kind === constants.NODE_PERFORMANCE_GC_WEAKCB) return 'weakcb';
  return 'other';
}

export function attachGcObserver(registry) {
  const gcHist = registry.register(
    new Histogram({
      name: 'nodejs_gc_duration_seconds',
      help: 'Garbage collection duration by kind in seconds',
      labelNames: ['kind'],
      buckets: GC_DURATION_BUCKETS,
    })
  );

  const stats = {
    totalCount: 0,
    minorCount: 0,
    majorCount: 0,
    incrementalCount: 0,
    totalPauseMs: 0,
    maxMajorMs: 0,
  };

  const obs = new PerformanceObserver((list) =&gt; {
    for (const e of list.getEntries()) {
      const label = gcKindLabel(e.detail?.kind ?? e.kind);
      gcHist.observe({ kind: label }, e.duration / 1000);
      stats.totalCount++;
      stats.totalPauseMs += e.duration;
      if (label === 'minor') stats.minorCount++;
      else if (label === 'major') {
        stats.majorCount++;
        if (e.duration &gt; stats.maxMajorMs) stats.maxMajorMs = e.duration;
      } else if (label === 'incremental') {
        stats.incrementalCount++;
      }
    }
  });
  obs.observe({ entryTypes: ['gc'] });

  return {
    histogram: gcHist,
    getStats() {
      return Object.assign({}, stats);
    },
    stop() {
      obs.disconnect();
    },
  };
}

// =====================================================================
// TASK 4 (Lesson 5.4) — Connection pool saturation &amp; handle leak fix
// =====================================================================
export class InstrumentedDbPool {
  constructor(registry, { size = 9, poolTimeoutMs = 200 } = {}) {
    this.size = size;
    this.poolTimeoutMs = poolTimeoutMs;
    this.busy = 0;
    this.waitQueue = [];
    this.peakWaiting = 0;
    this.timeouts = 0;

    this.poolGauge = registry.register(
      new Gauge({
        name: 'db_pool_connections',
        help: 'Database connection pool state',
        labelNames: ['state'],
      })
    );
    this.waitHist = registry.register(
      new Histogram({
        name: 'db_pool_wait_seconds',
        help: 'Time a query waited for a free connection in seconds',
        buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
      })
    );
    this._syncGauges();
  }

  _syncGauges() {
    this.poolGauge.set({ state: 'busy' }, this.busy);
    this.poolGauge.set({ state: 'idle' }, this.size - this.busy);
    this.poolGauge.set({ state: 'waiting' }, this.waitQueue.length);
  }

  acquire() {
    const startNs = process.hrtime.bigint();
    if (this.busy &lt; this.size) {
      this.busy++;
      this._syncGauges();
      this.waitHist.observe(0);
      return Promise.resolve({ release: () =&gt; this._release() });
    }

    return new Promise((resolve, reject) =&gt; {
      const waiter = {
        timer: null,
        grant: () =&gt; {
          if (waiter.timer) clearTimeout(waiter.timer);
          const waitedSec = Number(process.hrtime.bigint() - startNs) / 1e9;
          this.waitHist.observe(waitedSec);
          resolve({ release: () =&gt; this._release() });
        },
      };
      waiter.timer = setTimeout(() =&gt; {
        const idx = this.waitQueue.indexOf(waiter);
        if (idx &gt;= 0) {
          this.waitQueue.splice(idx, 1);
          this.timeouts++;
          this._syncGauges();
          reject(new Error('POOL_TIMEOUT'));
        }
      }, this.poolTimeoutMs);

      this.waitQueue.push(waiter);
      if (this.waitQueue.length &gt; this.peakWaiting) {
        this.peakWaiting = this.waitQueue.length;
      }
      this._syncGauges();
    });
  }

  _release() {
    if (this.waitQueue.length &gt; 0) {
      const next = this.waitQueue.shift();
      this._syncGauges();
      next.grant();
    } else {
      this.busy = Math.max(0, this.busy - 1);
      this._syncGauges();
    }
  }

  stats() {
    return {
      size: this.size,
      busy: this.busy,
      idle: this.size - this.busy,
      waiting: this.waitQueue.length,
      peakWaiting: this.peakWaiting,
      timeouts: this.timeouts,
    };
  }
}

export function calculatePoolBudget({
  backendInstances,
  perBackendLimit,
  frontendLimit,
  workerLimit,
  pgMaxConnections,
}) {
  const totalNeeded = backendInstances * perBackendLimit + frontendLimit + workerLimit;
  const headroom = pgMaxConnections - totalNeeded;
  const safe = totalNeeded &lt;= Math.floor(pgMaxConnections * 0.85);
  return { totalNeeded, headroom, safe };
}

export function createHeartbeatSession(intervalMs = 40) {
  const timer = setInterval(() =&gt; {}, intervalMs);
  return {
    stop() {
      clearInterval(timer);
    },
  };
}

// =====================================================================
// TASK 5 (Lesson 5.5) — Full runtime metrics pack &amp; scrape safety
// =====================================================================
export function registerDefaultRuntimeMetrics(
  registry,
  { service = 'labflow_backend', appVersion = '1.5.0', startTimeSec = Math.floor(Date.now() / 1000) } = {}
) {
  // Idempotent guard: NEVER call registry.clear() (wipes every counter to 0!)
  if (registry.getMetric('process_start_time_seconds')) {
    return { alreadyRegistered: true, stop() {} };
  }

  // Use app_version (NOT version) so nodejs_version_info{version="v..."} is preserved!
  registry.setDefaultLabels({ service, app_version: appVersion });

  const h = monitorEventLoopDelay({ resolution: 10 });
  h.enable();

  registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_p99_seconds',
      help: '99th percentile event loop lag in seconds',
      collect(self) {
        self.set(Number((h.percentile(99) / 1e9).toFixed(6)));
        h.reset();
      },
    })
  );

  registry.register(
    new Gauge({
      name: 'process_resident_memory_bytes',
      help: 'Resident memory size in bytes',
      collect(self) { self.set(process.memoryUsage().rss); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_heap_size_used_bytes',
      help: 'Process heap space used from Node.js in bytes',
      collect(self) { self.set(process.memoryUsage().heapUsed); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_external_memory_bytes',
      help: 'Node.js external memory size in bytes',
      collect(self) { self.set(process.memoryUsage().external); },
    })
  );

  registry.register(
    new Gauge({
      name: 'process_open_fds',
      help: 'Number of open file descriptors',
      collect(self) { self.set(readOpenFds()); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_active_handles_total',
      help: 'Number of active libuv resources/handles',
      collect(self) { self.set(process.getActiveResourcesInfo().length); },
    })
  );

  const cpuCounter = registry.register(
    new Counter({
      name: 'process_cpu_seconds_total',
      help: 'Total user and system CPU time spent in seconds',
    })
  );
  let lastCpu = process.cpuUsage();
  const startGauge = registry.register(
    new Gauge({
      name: 'process_start_time_seconds',
      help: 'Start time of the process since unix epoch in seconds',
      collect() {
        const diff = process.cpuUsage(lastCpu);
        lastCpu = process.cpuUsage();
        const deltaSec = (diff.user + diff.system) / 1e6;
        if (deltaSec &gt; 0) cpuCounter.inc(Number(deltaSec.toFixed(6)));
      },
    })
  );
  startGauge.set(startTimeSec);

  const [major, minor, patch] = process.versions.node.split('.');
  const verGauge = registry.register(
    new Gauge({
      name: 'nodejs_version_info',
      help: 'Node.js version info',
      labelNames: ['version', 'major', 'minor', 'patch'],
    })
  );
  verGauge.set({ version: process.version, major, minor, patch }, 1);

  const gc = attachGcObserver(registry);

  return {
    lagHistogram: h,
    gc,
    stop() {
      h.disable();
      gc.stop();
    },
  };
}

// =====================================================================
// TASK 6 (Chapter 5 Synthesis) — Runtime incident triage classifier
// =====================================================================
export function diagnoseRuntimeSnapshot(s) {
  const oomImminent = s.rssRatio &gt; 0.85;
  const handleLeakSuspected = s.activeHandlesDelta &gt; 0;

  let diagnosis = 'HEALTHY';
  if (s.elLagP99Ms &lt; 20 &amp;&amp; s.poolBusy &gt;= s.poolSize &amp;&amp; s.poolWaiting &gt; 0) {
    diagnosis = 'DB_POOL_STARVATION';
  } else if (s.heapFloorTrendMbPerHr &gt;= 10 &amp;&amp; s.majorGcPerMin &gt;= 10) {
    diagnosis = 'JS_HEAP_LEAK_AND_GC';
  } else if (s.heapFloorTrendMbPerHr &lt; 5 &amp;&amp; s.externalDeltaMb &gt;= 50) {
    diagnosis = 'NATIVE_BUFFER_LEAK';
  } else if (s.elLagP99Ms &gt;= 50 &amp;&amp; s.majorGcPerMin &lt; 10) {
    diagnosis = 'EVENT_LOOP_BLOCK';
  }

  return {
    diagnosis,
    oomImminent,
    handleLeakSuspected,
  };
}</code></pre>

<p><strong>2. Fixed <code>configs/docker-compose.backend.yml</code>:</strong></p>
<pre><code class="language-yaml"># LabFlow backend + Postgres Compose config (FIXED — Tasks 2 &amp; 4)
# Pool budget: 2 backend (2*20=40) + frontend (10) + worker (10) = 60 &lt;= 85 (headroom 40 under max_connections=100)
services:
  labflow_backend:
    image: labflow/backend:1.5.0
    environment:
      APP_VERSION: "1.5.0"
      NODE_OPTIONS: "--max-old-space-size=384"
      DATABASE_URL: "postgresql://labflow:secret@postgres:5432/labflow?connection_limit=20&amp;pool_timeout=10"
    deploy:
      resources:
        limits:
          memory: 512M

  postgres:
    image: postgres:17
    # Performance tuning sized for 2G container on 6G VPS.
    # shared_buffers = 25% of container cap; work_mem kept modest vs explicit max_connections=100.
    command:
      - postgres
      - -c
      - shared_buffers=512MB
      - -c
      - work_mem=12MB
      - -c
      - max_connections=100</code></pre>

<p><strong>3. Fixed <code>configs/prometheus.yml</code>:</strong></p>
<pre><code class="language-yaml"># LabFlow Prometheus scrape config (FIXED — Task 5)
# scrape_timeout (10s) is strictly smaller than scrape_interval (15s).
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'labflow_backend'
    scrape_interval: 15s
    scrape_timeout: 10s
    metrics_path: /metrics
    static_configs:
      - targets: ['127.0.0.1:19545']</code></pre>

<p><strong>4. Completed <code>chan-doan-runtime.md</code>:</strong></p>
<pre><code class="language-text"># LabFlow Chapter 5 Runtime Diagnostics &amp; PromQL Audit (Task 6 — Reference Solution)

- why_cpu_25_percent_means_frozen: JavaScript chạy trên 1 luồng duy nhất; khi 1 nhân bão hoà 100% trên VPS 4 nhân thì CPU toàn máy chỉ hiện ~25% trong khi vòng lặp sự kiện đã đứng cứng.
- why_eventloop_lag_needs_reset_and_p99: Phải gọi h.reset() sau mỗi lượt quét để histogram không tích luỹ đỉnh cũ từ lúc khởi động, và phải cảnh báo theo p99 vì cú chặn là thỉnh thoảng nên p50/trung bình vẫn phẳng ~1ms.
- why_rss_never_drops_after_gc: V8 không trả ngay các trang bộ nhớ đã giải phóng về cho hệ điều hành nên RSS là mốc nước cao nhất; rò rỉ JS thật được nhận diện bằng đáy răng cưa heapUsed tăng dần.
- why_alloc_unsafe_vs_fill_differs: Buffer.allocUnsafe chỉ đặt trước không gian địa chỉ nên external tăng ngay còn RSS hầu như đứng yên; chỉ khi fill() chạm vào các trang thì chúng mới nạp vào RAM thật làm RSS vọt lên.
- why_raising_max_old_space_hurts_gc_leak: Chi phí major GC tỉ lệ với số object còn sống bị giữ lại; nâng --max-old-space-size chỉ trì hoãn OOM trong khi bắt mỗi lần mark-sweep quét một heap lớn hơn và dừng lâu hơn.
- promql_gc_wall_time_fraction: sum(rate(nodejs_gc_duration_seconds_sum[5m]))
- promql_major_gc_rate: rate(nodejs_gc_duration_seconds_count{kind="major"}[5m])
- promql_uptime_seconds: time() - process_start_time_seconds
- why_version_default_label_breaks_info: Nhãn mặc định gắn vào mọi chỉ số sẽ ghi đè nhãn version của nodejs_version_info làm mất phiên bản Node; phải đổi tên thành app_version để không trùng tên.</code></pre>

<p><strong>Verification summary output (Task 5 &amp; Task 6A):</strong></p>
<div class="out">=== TASK 5: Turn It All On &amp; Scrape Safety (Lesson 5.5) ===
Double-init guard| labflow_bookings_total=42 (expected 42) | ok=true
Version info line| nodejs_version_info{version="v26.8.1",major="26",minor="8",patch="1",service="labflow_backend",app_version="1.5.0"} 1
Label collision  | realNodeVer=true | appVersion=true | ok=true
Scrape duration  | 0.81ms (limit &lt; 25ms) | ok=true
Required metrics | present=9/9 | missing=[]
prometheus.yml   | interval=15s | timeout=10s (timeout &lt; interval) | ok=true

TASK 5 AUDIT : PASS</div>
<div class="out">=== TASK 6A: Runtime Incident Triage &amp; PromQL Audit ===
[OK]   Case 1: pbkdf2Sync blocking 1 core on 4-core VPS -&gt; got=EVENT_LOOP_BLOCK (oom=false, handleLeak=false)
[OK]   Case 2: Unbounded Map cache + surging major GC + near OOM -&gt; got=JS_HEAP_LEAK_AND_GC (oom=true, handleLeak=false)
[OK]   Case 3: Sharp/upload Buffer leak (RSS rises, heapUsed flat) -&gt; got=NATIVE_BUFFER_LEAK (oom=true, handleLeak=false)
[OK]   Case 4: 9-conn DB pool starved + leaked setInterval handles -&gt; got=DB_POOL_STARVATION (oom=false, handleLeak=true)

--- Worksheet chan-doan-runtime.md audit ---
[OK]   why_cpu_25_percent_means_frozen: JavaScript chạy trên 1 luồng duy nhất; khi 1 nhân bão hoà 100% trên VPS 
[OK]   why_eventloop_lag_needs_reset_and_p99: Phải gọi h.reset() sau mỗi lượt quét để histogram không tích luỹ đỉnh cũ
[OK]   why_rss_never_drops_after_gc: V8 không trả ngay các trang bộ nhớ đã giải phóng về cho hệ điều hành nên
[OK]   why_alloc_unsafe_vs_fill_differs: Buffer.allocUnsafe chỉ đặt trước không gian địa chỉ nên external tăng ng
[OK]   why_raising_max_old_space_hurts_gc_leak: Chi phí major GC tỉ lệ với số object còn sống bị giữ lại; nâng --max-old
[OK]   promql_gc_wall_time_fraction: sum(rate(nodejs_gc_duration_seconds_sum[5m]))
[OK]   promql_major_gc_rate: rate(nodejs_gc_duration_seconds_count{kind="major"}[5m])
[OK]   promql_uptime_seconds: time() - process_start_time_seconds
[OK]   why_version_default_label_breaks_info: Nhãn mặc định gắn vào mọi chỉ số sẽ ghi đè nhãn version của nodejs_versi

Summary: triageOk=true | worksheet=9/9
TASK 6A AUDIT : PASS</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Reproduce a real ReDoS event-loop freeze &amp; watch <code>/health/ready</code> flip to <code>503</code>:</strong> add a test route on <code>serve-runtime-metrics.mjs</code> that runs a catastrophic regex like <code>/^(a+)+$/</code> on <code>&#39;a&#39;.repeat(22) + &#39;!&#39;</code> (takes ~0.03–0.3 s depending on CPU; if your machine is fast and lag stays below <code>100 ms</code>, bump the count by only <code>+1</code> at a time — <strong>each extra character doubles runtime, so do not increase it blindly</strong>, or you can freeze Node for tens of seconds!). <strong>Done when:</strong> you observe <code>nodejs_eventloop_lag_p99_seconds</code> spike above <code>0.1s</code>, see <code>GET /health/ready</code> return <code>503</code>, and then recover to <code>200</code> on the next scrape after <code>h.reset()</code>.</li>
  <li><strong>Capture and diff two V8 heap snapshots (<code>node:v8</code>):</strong> revert <code>BoundedProfileCache</code> temporarily to the unbounded <code>Map</code>, call <code>v8.writeHeapSnapshot()</code> before and after inserting 5,000 profiles, and open both <code>.heapsnapshot</code> files in Chrome DevTools Memory → Comparison view. <strong>Done when:</strong> you trace the retainer path directly back to the <code>Map</code> property on <code>BoundedProfileCache</code>.</li>
  <li><strong>Simulate a slow query poisoning the whole pool:</strong> in <code>04-pool-and-handles.mjs</code>, make just <em>3</em> queries sleep for 300 ms while the other 21 queries are fast (5 ms). <strong>Done when:</strong> you observe <code>db_pool_wait_seconds</code> and <code>waiting</code> jump for the fast queries too, reproducing Lesson 5.4&#39;s inverted-feedback trap.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>At backend teams running Node.js on VPS or Kubernetes (FPT Software projects, e-commerce APIs, or <code>cuongthai.com</code>), diagnosing &quot;API is slow / container keeps restarting&quot; using runtime metrics is one of the highest-signal skills separating a junior who guesses (&quot;just restart the server / double the RAM&quot;) from an engineer who isolates CPU blocking vs. JS heap leak vs. native Buffer leak vs. DB pool starvation in five minutes.</p>
<ul>
  <li><strong>Interview Q1: &quot;Your Node.js container on a 4-core VPS has p99 latency spiking to 300 ms, yet host CPU is 24%. What is happening and which metric proves it?&quot;</strong><br>
  <em>Model answer:</em> JavaScript executes on a single thread, so saturating 1 of 4 cores reads as ~25% host CPU. Host CPU% also flattens out near 90–95% on 1 core and cannot distinguish a 50 ms block from a 200 ms block. The right saturation metric is <strong>event loop lag p99</strong> (<code>monitorEventLoopDelay</code> / <code>nodejs_eventloop_lag_p99_seconds</code>), reset on every scrape — not the average/p50, which stays flat at ~1 ms because blocks are intermittent.</li>
  <li><strong>Interview Q2: &quot;Our Node container in Docker (512 MB limit) keeps getting OOM-killed (Exit 137) even though <code>heapUsed</code> is only 280 MB. Why, and how do you fix it?&quot;</strong><br>
  <em>Model answer:</em> Two checks: first, <code>rss</code> includes V8 heap <em>plus</em> native C++/Buffer memory (<code>external</code>/<code>arrayBuffers</code>) and code/stacks — check whether <code>external</code> is leaking (e.g., sharp/FFmpeg/uploads). Second, V8 sizes its default heap limit from host RAM rather than the container cgroup cap unless told otherwise; set <code>NODE_OPTIONS=--max-old-space-size=384</code> (~75% of 512 MB) so V8 runs GC aggressively before the OS OOM killer steps in.</li>
  <li><strong>Interview Q3: &quot;Latency jumped to 4 seconds, but Node CPU is 3%, event loop lag is 1 ms, and Postgres CPU is 5%. What is your first hypothesis?&quot;</strong><br>
  <em>Model answer:</em> Database connection pool starvation (or outbound HTTP connection limit). Requests are sitting in the application&#39;s internal pool queue waiting for one of the default 9 Prisma connections. Checking <code>db_pool_connections{state="waiting"}</code> and <code>db_pool_wait_seconds</code> confirms it in seconds; the fix is sizing <code>connection_limit</code> for bursts with a fail-fast <code>pool_timeout</code> while keeping total pool connections across all instances below Postgres&#39;s explicit <code>max_connections</code>.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event loop lag (p99)</span><span class="v">How late a scheduled callback actually fired; p99 tracks the exact freeze experienced by queued requests while p50/mean hides intermittent blocks.</span></div>
  <div class="kv"><span class="k">RSS (Resident Set Size)</span><span class="v">Total physical RAM held by the process (heap + native/Buffer + code + stack); the high-water mark the OS OOM killer enforces.</span></div>
  <div class="kv"><span class="k">heapUsed vs. external</span><span class="v"><code>heapUsed</code> measures live JS objects (sawtooth floor reveals JS leaks); <code>external</code>/<code>arrayBuffers</code> measures native C++ and Buffer allocations outside the V8 heap.</span></div>
  <div class="kv"><span class="k">Scavenge vs. Mark-Sweep</span><span class="v">Minor GC (scavenge) cleans short-lived new-space objects in ~1–5 ms; major GC (mark-sweep) walks all surviving old-space objects and causes p99 stalls.</span></div>
  <div class="kv"><span class="k">Pool starvation</span><span class="v">All DB connections are busy and requests queue in-process (<code>waiting &gt; 0</code>) while both Node&#39;s event loop and Postgres look idle.</span></div>
  <div class="kv"><span class="k">Active handles &amp; FDs</span><span class="v">Open libuv timers/sockets/streams and OS file descriptors; monotonic growth over hours signals a resource leak heading toward <code>EMFILE</code>.</span></div>
  <div class="kv"><span class="k">Info metric (<code>nodejs_version_info</code>)</span><span class="v">A gauge permanently set to <code>1</code> whose payload lives in labels (<code>version</code>, <code>app_version</code>) so deployments can be joined onto latency graphs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Event loop lag p99 (with <code>h.reset()</code>)</strong> is Node.js&#39;s true CPU saturation dial; host CPU% (25% on 4 cores) and mean/p50 lag both hide single-thread freezes from synchronous crypto, giant JSON, or ReDoS.</li>
  <li><strong>Read all 5 memory numbers together:</strong> alert on <code>rss / container_limit &gt; 0.85</code> and on the rising <em>bottom floor</em> of <code>heapUsed</code>, cap module-level caches with LRU, and set <code>--max-old-space-size</code> to ~75% of the container limit.</li>
  <li><strong>Major GC pauses scale with surviving objects, not garbage:</strong> observe them with <code>PerformanceObserver([&#39;gc&#39;])</code> and 7 tight buckets (<code>1 ms–250 ms</code>), and fix what is retaining memory instead of raising the heap cap.</li>
  <li><strong>Pool <code>waiting</code> + <code>pool_timeout</code> + handle counts</strong> solve the &quot;everything looks idle yet requests take 4 s&quot; mystery and catch forgotten <code>setInterval</code>/socket leaks early.</li>
  <li><strong>Keep runtime metrics safe:</strong> guard against double registration without <code>clear()</code>, use <code>app_version</code> instead of <code>version</code>, keep <code>collect()</code> sub-millisecond, and keep <code>scrape_timeout &lt; scrape_interval</code>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/perf_hooks.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — Performance measurement APIs (perf_hooks)</span><span class="lc-sub">Full specification for <code>monitorEventLoopDelay</code>, <code>PerformanceObserver</code> GC entries, and <code>constants.NODE_PERFORMANCE_GC_*</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — Process API (memoryUsage, cpuUsage, getActiveResourcesInfo)</span><span class="lc-sub">Exact definitions of all five <code>process.memoryUsage()</code> fields, CPU usage microseconds, and active libuv resource inspection.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Prometheus Official Docs — Overview &amp; Scrape Configuration</span><span class="lc-sub">How Prometheus pulls <code>/metrics</code> on a schedule, enforces <code>scrape_timeout &lt; scrape_interval</code>, and emits <code>up</code>.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why saturation signals (like event loop lag and pool queue depth) predict outages before latency and error rates blow up.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Lab thực hành · Những chỉ số chỉ Node.js nói cho bạn biết</span>
<h2>Đo và chẩn đoán sức khoẻ runtime Node.js trên LabFlow: độ trễ vòng lặp, giải phẫu bộ nhớ, cú dừng GC, bể kết nối và lượt quét an toàn</h2>
<p class="lead">Tự tay xử lý ba sự cố runtime (môi trường thực thi) đặc thù của Node.js trên LabFlow mà bộ chỉ số HTTP ở Chương 4 không đủ để phân biệt: chứng minh vì sao CPU toàn máy 25% lại đang che giấu một luồng đơn kẹt cứng, tách rạch ròi rò rỉ heap JS với rò rỉ Buffer native và bẫy hạn mức container 512M, bắt tận mắt cú dừng thu gom rác minor/major bằng <code>PerformanceObserver</code>, vạch trần bể 9 kết nối bị cạn cùng lỗi rò rỉ handle, và phơi trọn gói chỉ số runtime chuẩn Prometheus an toàn trên <code>/metrics</code>.</p>

<h3>🎬 Bối cảnh</h3>
<p>Một tuần sau khi gắn xong histogram HTTP và khoá chặt Bốn tín hiệu vàng ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-4">Lab 4</a>, dự án <strong>LabFlow</strong> (API đặt phòng lab và ghi chú thí nghiệm đồ án SWP391 chạy trên một VPS 4 nhân, 6 GB RAM — <code>nginx</code> → container <code>labflow_backend</code> giới hạn <code>memory: 512M</code> → <code>postgres</code> + <code>redis</code>, đúng kiến trúc thật của <code>cuongthai.com</code>) dính liền ba sự cố runtime mà mọi đồng hồ hạ tầng quen thuộc đều báo xanh một cách đánh lừa:</p>
<ol>
  <li><strong>Request đơ từng cơn ở mức 24% CPU toàn máy và lag trung bình phẳng lỳ 1 ms:</strong> sinh viên mở khoá phòng lab báo màn hình đứng 120–200 ms mỗi khi vài người xác thực cùng lúc. Vậy mà <code>docker stats</code> chỉ hiện <strong>~24% CPU</strong> trên máy 4 nhân, chỉ số <strong>event loop lag</strong> (độ trễ vòng lặp sự kiện) trung bình mặc định nằm phẳng quanh <strong>1 ms</strong>, còn bộ thu thập tự viết lại quên gọi <code>h.reset()</code> nên p99 kẹt cứng ở đỉnh cũ nhiều ngày liền. Tệ hơn, route xác thực khoá phòng gọi hàm đồng bộ <code>crypto.pbkdf2Sync</code> ngay trên luồng JavaScript duy nhất trong khi <code>/health/ready</code> vẫn trả <code>200 OK</code>.</li>
  <li><strong>Container bị OOM killer giết đột ngột (Exit 137) ở mốc 512 MB + cú dừng major GC dài dần:</strong> <code>labflow_backend</code> liên tục bị hệ điều hành giết vì <strong>OOM</strong> (Out of Memory — tràn bộ nhớ, mã thoát 137) dù <code>heapUsed</code> trông vẫn lành mạnh (~250–300 MB). Hai nguyên nhân cùng lúc tấn công: một bộ nhớ đệm <code>Map</code> cấp module không có trần kích thước đẩy đáy răng cưa <code>heapUsed</code> dâng dần và ép <strong>major GC</strong> (thu gom rác thế hệ già kiểu mark-sweep) chạy dày đặc làm giật HTTP p99; đồng thời <code>configs/docker-compose.backend.yml</code> đặt <code>memory: 512M</code> nhưng quên <code>NODE_OPTIONS=--max-old-space-size=384</code> khiến V8 tưởng mình có RAM của cả VPS 6 GB! Thêm vào đó, đồng đội lại hoảng khi thấy <code>external</code> vọt sau <code>Buffer.allocUnsafe</code> mà không hiểu <code>rss</code> chỉ thực sự nhảy khi chạm vào trang nhớ (<code>fill()</code>).</li>
  <li><strong>Node nhàn rỗi, Postgres nhàn rỗi, nhưng mọi thứ đều chậm + lượt quét <code>/metrics</code> bị hỏng:</strong> khi 24 lượt đặt phòng dồn vào cùng lúc, độ trễ vòng lặp chỉ <strong>1,4 ms</strong> và CPU dưới 5%, nhưng request vẫn xếp hàng và hết giờ vì bể kết nối (<strong>connection pool</strong>) mặc định của Prisma (<code>num_cpus × 2 + 1 = 9</code>) bị cạn sạch trong khi <code>max_connections=100</code> của Postgres chỉ nằm trong dòng chú thích ở <code>docker-compose.backend.yml</code>. Cùng lúc đó, một route heartbeat rò rỉ <strong>handle</strong> (tài nguyên libuv đang mở như timer/socket) vì tạo <code>setInterval</code> mà không dọn; hàm <code>registerDefaultRuntimeMetrics</code> gọi <code>registry.clear()</code> khi bị import hai lần làm xoá sạch counter về 0; một nhãn mặc định tên <code>version</code> ghi đè mất phiên bản Node thật trên <code>nodejs_version_info</code> (đúng lỗi đo thật ngày <strong>12/11/2026</strong> ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-5-bat-het-len">Bài 5.5</a>); một vòng lặp bận 60 ms lọt vào callback <code>collect()</code> khiến mỗi lần quét tự chặn server; và <code>configs/prometheus.yml</code> đặt <code>scrape_timeout: 20s</code> lớn hơn <code>scrape_interval: 15s</code>.</li>
</ol>
<p>Hãy giữ bốn liên tưởng đời thường này trong đầu suốt buổi lab:</p>
<ul>
  <li><strong>CPU% toàn máy so với độ trễ vòng lặp = một quầy thu ngân duy nhất mở trong siêu thị 4 quầy:</strong> khi quầy duy nhất đó kẹt cứng 100%, báo cáo cả siêu thị chỉ hiện "đang dùng <strong>25%</strong> quầy" (ba quầy kia đóng cửa rảnh rang!), nhưng toàn bộ khách đều đang đứng chết dí trong hàng. <code>event loop lag p99</code> chính là chiếc đồng hồ bấm giờ xem vị khách xui xẻo nhất phải đứng chờ trễ bao lâu trước khi tới lượt quét mã.</li>
  <li><strong>Năm con số bộ nhớ = sổ thuê mặt bằng nhà kho:</strong> <code>rss</code> (Resident Set Size — bộ nhớ vật lý tiến trình đang giữ) là tổng diện tích sàn thực tế chủ toà nhà (OOM killer) tính tiền; <code>heapTotal</code> là khu kho V8 đã rào sẵn cho JS (hiếm khi trả lại ngay); <code>heapUsed</code> là số thùng hàng JS sống đang xếp trong khu đó; <code>external</code>/<code>arrayBuffers</code> là kiện hàng C++/Buffer cồng kềnh đặt ngoài hàng rào JS nhưng vẫn nằm trong toà nhà. <code>Buffer.allocUnsafe</code> mới chỉ dán giấy giữ chỗ — chủ toà nhà chỉ tính vào <code>rss</code> đúng lúc bạn khiêng hàng đặt lên sàn (<code>fill()</code>).</li>
  <li><strong>Minor GC (Scavenge — thu gom thế hệ trẻ) so với Major GC (Mark-Sweep — thu gom thế hệ già) = dọn bàn làm việc so với tổng kiểm kê cả nhà kho:</strong> quét giấy nháp trên bàn chỉ mất 1–3 ms vì đa số object chết non; tổng kiểm kê nhà kho phải đi đếm <em>từng thùng hàng còn sống</em> (chi phí tỉ lệ với <strong>số kẻ sống sót</strong>, không phải lượng rác), nên cứ tích trữ đồ không vứt (<code>Map</code> không chặn) thì mọi lần kiểm kê sau đều đóng băng cả cửa hàng lâu hơn.</li>
  <li><strong>Cạn bể kết nối = bãi giữ xe chỉ có 9 chỗ trước một quán ăn rộng thênh thang:</strong> đầu bếp (Postgres) và lễ tân (vòng lặp sự kiện Node) đều đang ngồi chơi, nhưng 24 chiếc xe phải xếp hàng ngoài cổng chờ 9 chỗ đỗ. Chỉ cần một đồng hồ đếm số xe đang chờ ngoài cổng (<code>waiting</code>) là giải xong vụ án hai tiếng trong đúng năm giây.</li>
</ul>
<div class="callout danger">
  <p><strong>Góc bảo mật &amp; kẻ xấu — cách tấn công vào điểm mù đơn luồng của Node.js:</strong> (1) <strong>ReDoS</strong> (Regular Expression Denial of Service — từ chối dịch vụ bằng biểu thức chính quy quay lui thảm hoạ) và <strong>cạn CPU đồng bộ</strong>: kẻ xấu chỉ cần gửi một chuỗi độc hại trúng regex quay lui hoặc bắn liên tục vào endpoint hash đồng bộ (<code>pbkdf2Sync</code>) là đóng băng 100% luồng JS duy nhất, trong khi cảnh báo CPU toàn máy (25%) im re và phép kiểm sức khoẻ tầng TCP vẫn báo xanh (bẫy Bài 5.1). (2) <strong>Cạn kiệt file descriptor (bộ mô tả tệp — <code>EMFILE</code>) và rò rỉ handle:</strong> giữ kết nối mở lâu hoặc kích hoạt route quên dọn timer/stream đẩy <code>process_open_fds</code> chạm trần <code>process_max_fds</code>, làm gãy toàn bộ kết nối DB và API kèm lỗi <code>EMFILE</code> trông y hệt sự cố mạng.</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 75–90 phút. Lab này luyện trọn cả năm bài của Chương 5: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">5.1 Độ trễ vòng lặp sự kiện</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">5.2 RSS, heap, external</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-3-thu-gom-rac">5.3 Thu gom rác</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-4-be-va-handle">5.4 Bể tài nguyên và handle</a>, và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-5-bat-het-len">5.5 Bật hết lên</a>. Bạn có thể đọc đối chiếu thêm bên khoá Node.js: <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-2-nut-that-that-su">16.2 Thời gian thật sự nằm ở đâu</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-4-cluster-mo-rong">16.4 Mở rộng ra nhiều nhân</a>, và <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-5-ro-ri-bo-nho">16.5 Bộ nhớ: cái cache không bao giờ quên</a>; kỹ năng lần theo từng chặng bên trong request chậm sẽ học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Chương 6</a>, lượt thăm dò readiness ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-1-bon-luot-tham-do">Chương 8</a>, đặt ngưỡng cảnh báo ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Chương 9</a>, và bảy hình dạng hỏng hóc ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-2-bay-hinh-dang">Chương 11</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Độ trễ vòng lặp</span><span class="lz-d">So CPU 1 nhân vs toàn máy với p50/p99 lag, thêm <code>h.reset()</code> + đổi giây, thay <code>pbkdf2Sync</code>, gắn readiness đọc lag.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Bộ nhớ &amp; trần 512M</span><span class="lz-d">Đo đủ 5 con số bằng <code>--expose-gc</code>, chặn rò <code>Map</code> bằng LRU, viết luật cảnh báo OOM/đáy heap, đặt <code>--max-old-space-size=384</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Cú dừng GC</span><span class="lz-d">Gắn <code>PerformanceObserver([&#39;gc&#39;])</code> với 7 ô chuẩn, so rác sống ngắn với object bị giữ sống, đối chiếu <code>--trace-gc</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Bể &amp; rò handle</span><span class="lz-d">Phơi gauge <code>waiting</code> + <code>db_pool_wait_seconds</code> + timeout hỏng nhanh, tính ngân sách Postgres, dọn rò <code>setInterval</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Gói runtime an toàn</span><span class="lz-d">Chặn đăng ký trùng không <code>clear()</code>, đổi <code>version</code> sang <code>app_version</code>, gỡ vòng lặp 60 ms khỏi <code>collect()</code>, sửa <code>prometheus.yml</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Chẩn đoán &amp; quét thật</span><span class="lz-d">Phân loại 4 ảnh chụp sự cố runtime, hoàn thiện <code>chan-doan-runtime.md</code>, và <code>curl</code> thật <code>/metrics</code> + <code>/health/ready</code> trên cổng 19545.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trình quét Prometheus</span><span class="lz-v">Quét <code>GET /metrics</code> mỗi <code>15s</code> với <code>scrape_timeout: 10s</code> (&lt; chu kỳ), theo dõi <code>up{job="labflow_backend"}</code>, truy vấn tỉ lệ thời gian GC &amp; uptime</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng HTTP &amp; Readiness</span><span class="lz-v"><code>/metrics</code> chạy <code>collect()</code> nhẹ không chặn (&lt; 1 ms); <code>/health/ready</code> kiểm <code>isEventLoopHealthy(p99Ms, 100)</code> để worker đang đơ tự trượt readiness</span></div>
  <div class="lz-layer"><span class="lz-k">Runtime V8 &amp; Vòng lặp</span><span class="lz-v"><code>monitorEventLoopDelay</code> (p99 + <code>reset()</code>), <code>process.memoryUsage()</code> (5 con số + trần old-space 384 MB), <code>PerformanceObserver([&#39;gc&#39;])</code> (7 ô)</span></div>
  <div class="lz-layer"><span class="lz-k">libuv &amp; Handle</span><span class="lz-v"><code>crypto.pbkdf2</code> bất đồng bộ đẩy việc ra bể luồng worker; <code>process.getActiveResourcesInfo()</code> và <code>/dev/fd</code> bắt rò timer/socket/FD</span></div>
  <div class="lz-layer"><span class="lz-k">Bể kết nối CSDL</span><span class="lz-v"><code>db_pool_connections{state="busy"|"idle"|"waiting"}</code> + <code>db_pool_wait_seconds</code> + <code>connection_limit=20&amp;pool_timeout=10</code> nằm gọn dưới <code>max_connections=100</code></span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi tự đo được độ trễ vòng lặp bằng <code>node:perf_hooks</code>, giải thích được vì sao 24% CPU trên VPS 4 nhân là luồng đơn đang kẹt cứng, nhớ gọi <code>h.reset()</code> lúc quét, chuyển mật mã đồng bộ sang <code>crypto.pbkdf2</code> bất đồng bộ, và cho readiness đọc lag p99.</li>
  <li>Tôi đọc đúng cả 5 con số của <code>process.memoryUsage()</code>, giải thích được vì sao RSS không tụt sau GC và vì sao <code>Buffer.allocUnsafe</code> đẩy <code>external</code> lên trước khi <code>fill()</code> đẩy <code>rss</code>, chặn rò cache cấp module bằng <strong>LRU</strong> (Least Recently Used — loại mục ít dùng gần nhất), và đặt <code>NODE_OPTIONS=--max-old-space-size=384</code> cho container 512 MB.</li>
  <li>Tôi bắt được cả cú dừng GC minor (scavenge) lẫn major (mark-sweep) qua <code>PerformanceObserver([&#39;gc&#39;])</code> và <code>--trace-gc</code>, ánh xạ đúng hằng số GC, và xuất histogram <code>nodejs_gc_duration_seconds</code> với đủ 7 ô chuẩn.</li>
  <li>Tôi phân biệt được cạn bể kết nối với cơ sở dữ liệu chậm nhờ <code>db_pool_connections{state="waiting"}</code> và <code>db_pool_wait_seconds</code>, tính được ngân sách kết nối an toàn với Postgres, và phát hiện/sửa rò rỉ handle qua <code>process.getActiveResourcesInfo()</code>.</li>
  <li>Tôi bật được trọn gói chỉ số runtime Node.js an toàn: <strong>idempotent</strong> (gọi lặp nhiều lần vẫn an toàn không xoá counter), không đè nhãn <code>version</code> của <code>nodejs_version_info</code>, giữ callback <code>collect()</code> dưới 1 ms, và cấu hình <code>scrape_timeout &lt; scrape_interval</code>.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt khi (toàn bài lab):</strong></p>
  <ul>
    <li>Cả sáu script kiểm thử (<code>01-event-loop-lag.mjs</code> tới <code>06-incident-triage-and-audit.mjs</code>) đều in <code>TASK N AUDIT : PASS</code> với mã thoát <code>0</code> mà không sửa bất kỳ script kiểm thử nào.</li>
    <li><code>01-event-loop-lag.mjs</code> in <code>resetWorks=true</code>, <code>unitsInSeconds=true</code>, <code>nonBlocking=true</code> (lag tụt từ ~120 ms khi dùng <code>pbkdf2Sync</code> xuống chỉ vài ms), và dòng <code>Readiness check ... ok=true</code>.</li>
    <li><code>02-memory-anatomy.mjs</code> (chạy kèm <code>--expose-gc</code>) đạt <code>heapRecovered=true</code>, <code>rssDeltaAfterFill &gt;= 50MB</code>, <code>size=200/200</code> trên <code>BoundedProfileCache</code>, qua đủ luật cảnh báo và có <code>NODE_OPTIONS=--max-old-space-size=384</code> trong <code>configs/docker-compose.backend.yml</code>.</li>
    <li><code>03-gc-pauses.mjs</code> đạt <code>bucketsOk=true</code>, <code>kindMapOk=true</code>, <code>observedBoth=true</code> kèm các ô histogram Prometheus thật cho GC <code>minor</code> và <code>major</code>/<code>incremental</code>.</li>
    <li><code>04-pool-and-handles.mjs</code> ghi nhận <code>peakWaiting &gt;= 10</code> và <code>timeouts &gt; 0</code> trong khi <code>loopLagP99 &lt; 30ms</code>, qua kiểm tra ngân sách bể + <code>docker-compose.backend.yml</code>, và kéo <code>leakedDelta</code> từ <code>10</code> về <code>0</code>.</li>
    <li><code>05-runtime-metrics-pack.mjs</code> giữ nguyên <code>labflow_bookings_total=42</code> qua hai lần đăng ký, giữ đủ cả phiên bản Node <code>version</code> lẫn <code>app_version="1.5.0"</code> trên <code>nodejs_version_info</code>, quét xong trong <code>&lt; 25ms</code>, và xác nhận <code>scrape_timeout &lt; scrape_interval</code> trong <code>configs/prometheus.yml</code>.</li>
    <li><code>06-incident-triage-and-audit.mjs</code> qua đủ 4 ca chẩn đoán sự cố cùng 9/9 mục trong <code>chan-doan-runtime.md</code>, và <code>serve-runtime-metrics.mjs</code> phản hồi thật trên <code>127.0.0.1:19545</code> cho <code>curl /health/ready</code> và <code>curl /metrics</code>.</li>
  </ul>
</div>
<h4>Sản phẩm nộp lại</h4>
<ul>
  <li>Bốn tệp bạn đã sửa trong <code>obs-lab-5/</code>: <code>lib/runtime-metrics.mjs</code>, <code>configs/docker-compose.backend.yml</code>, <code>configs/prometheus.yml</code>, và <code>chan-doan-runtime.md</code> (giữ nguyên cả bảy tệp runner/server).</li>
  <li>Ảnh/bản chép terminal cho thấy từ <code>TASK 1 AUDIT : PASS</code> tới <code>TASK 6A AUDIT : PASS</code> cùng kết quả <code>curl</code> thật trên cổng <code>19545</code>.</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22+ trên macOS, Linux hoặc Windows (Git Bash / WSL). Không cần <code>npm install</code> và không cần chạy Docker — mọi phép đo đều dùng module sẵn có của Node.js (<code>node:perf_hooks</code>, <code>node:crypto</code>, <code>node:fs</code>, <code>node:os</code>, <code>node:http</code>). Nhiệm vụ 1–6A không mở cổng mạng nào; Nhiệm vụ 6B bật một server HTTP cục bộ ngắn hạn trên <code>127.0.0.1:19545</code> và tự đóng sạch sau vài giây.</p>
<p class="note-ct"><strong>Lưu ý về số đo:</strong> toàn bộ khung kết quả bên dưới được đo trên máy soạn (<strong>macOS arm64, 10 nhân CPU, Node 26.8.1</strong>). Con số mili-giây, megabyte, số lần GC và số <code>process_open_fds</code> trên máy bạn sẽ khác tuỳ tốc độ CPU, hệ điều hành và phiên bản Node 22+ — mọi bước tự chấm đều kiểm tra <em>hành vi và tỉ lệ</em> (ví dụ p99 vọt khi chặn rồi tụt sau <code>reset()</code>, <code>rss</code> nhảy vọt khi <code>fill()</code>, chênh lệch handle về <code>0</code>), không bao giờ bắt khớp cứng một con số phụ thuộc máy.</p>
<p>Kiểm tra phiên bản Node.js trước:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cây thư mục bạn sắp dựng trong <code>obs-lab-5/</code>:</p>
<pre><code class="language-text">obs-lab-5/
├── configs/
│   ├── docker-compose.backend.yml    # HỎNG: thiếu --max-old-space-size, connection_limit, -c max_connections
│   └── prometheus.yml                # HỎNG: scrape_timeout 20s &gt; scrape_interval 15s
├── lib/
│   └── runtime-metrics.mjs           # Động cơ chỉ số runtime khởi đầu + lỗi/TODO cho Nhiệm vụ 1–6
├── chan-doan-runtime.md              # Phiếu chẩn đoán &amp; PromQL Chương 5 (Nhiệm vụ 6)
├── 01-event-loop-lag.mjs             # Runner Nhiệm vụ 1: CPU% vs lag, h.reset(), sửa pbkdf2Sync, readiness
├── 02-memory-anatomy.mjs             # Runner Nhiệm vụ 2 (--expose-gc): 5 số bộ nhớ, allocUnsafe vs fill, LRU, trần 512M
├── 03-gc-pauses.mjs                  # Runner Nhiệm vụ 3: PerformanceObserver(['gc']), 7 ô, minor vs major
├── 04-pool-and-handles.mjs           # Runner Nhiệm vụ 4: bão hoà bể CSDL, ngân sách, rò handle setInterval
├── 05-runtime-metrics-pack.mjs       # Runner Nhiệm vụ 5: chặn init trùng, đè nhãn app_version, tốc độ quét
├── 06-incident-triage-and-audit.mjs  # Runner Nhiệm vụ 6A: phân loại 4 sự cố &amp; chấm phiếu
└── serve-runtime-metrics.mjs         # Nhiệm vụ 6B: server node:http thật /metrics &amp; /health/ready trên 127.0.0.1:19545</code></pre>
<p><strong>Dựng trọn bộ khởi đầu</strong> bằng cách chép và chạy đúng một khối lệnh bên dưới trong terminal. Mọi tệp khởi đầu, cấu hình hỏng, phiếu chẩn đoán và script kiểm thử đều nằm gọn ở đây:</p>
<pre><code class="language-bash">mkdir -p obs-lab-5/configs obs-lab-5/lib

cat &lt;&lt;'EOF' &gt; obs-lab-5/configs/docker-compose.backend.yml
# LabFlow backend + Postgres Compose config (BROKEN — fix in Tasks 2 &amp; 4)
# Bugs to fix:
# 1. Task 2: backend has memory limit 512M but no NODE_OPTIONS=--max-old-space-size=384
#    (~75% of container cap). Without it, V8 sizes its heap from the 6GB VPS host
#    and gets OOM-killed (exit 137) at 512M before aggressive GC kicks in.
# 2. Task 4: DATABASE_URL omits connection_limit and pool_timeout (defaults to
#    num_cpus*2+1 = 9 on a 4-core VPS and hangs on saturation).
# 3. Task 4: postgres max_connections is only in a comment, not a real -c flag.
services:
  labflow_backend:
    image: labflow/backend:1.5.0
    environment:
      APP_VERSION: "1.5.0"
      # TODO Task 2: add NODE_OPTIONS=--max-old-space-size=384 (~75% of 512M)
      # TODO Task 4: add ?connection_limit=20&amp;pool_timeout=10 to DATABASE_URL
      DATABASE_URL: "postgresql://labflow:secret@postgres:5432/labflow"
    deploy:
      resources:
        limits:
          memory: 512M

  postgres:
    image: postgres:17
    # Performance tuning sized for 2G container on 6G VPS.
    # shared_buffers = 25% of container cap; work_mem kept modest vs max_connections=100.
    command:
      - postgres
      - -c
      - shared_buffers=512MB
      - -c
      - work_mem=12MB
      # TODO Task 4: explicitly set -c max_connections=100 (and document the pool budget)
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/configs/prometheus.yml
# LabFlow Prometheus scrape config (BROKEN — fix in Task 5)
# Bugs to fix:
# 1. scrape_timeout (20s) is GREATER than scrape_interval (15s) — invalid / risky.
#    scrape_timeout MUST be strictly smaller than scrape_interval (e.g. 10s &lt; 15s).
# 2. Target should point to labflow_backend:19545 (or internal backend port) with metrics_path /metrics.
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'labflow_backend'
    scrape_interval: 15s
    scrape_timeout: 20s
    metrics_path: /metrics
    static_configs:
      - targets: ['127.0.0.1:19545']
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/chan-doan-runtime.md
# LabFlow Chapter 5 Runtime Diagnostics &amp; PromQL Audit (Task 6)
# Replace every TODO with a concise, concrete answer based on Tasks 1-5 (VI or EN accepted).

- why_cpu_25_percent_means_frozen: TODO
- why_eventloop_lag_needs_reset_and_p99: TODO
- why_rss_never_drops_after_gc: TODO
- why_alloc_unsafe_vs_fill_differs: TODO
- why_raising_max_old_space_hurts_gc_leak: TODO
- promql_gc_wall_time_fraction: TODO
- promql_major_gc_rate: TODO
- promql_uptime_seconds: TODO
- why_version_default_label_breaks_info: TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/lib/runtime-metrics.mjs
// LabFlow Node.js runtime metrics engine (Starter — complete TODOs for Tasks 1-6)
import crypto from 'node:crypto';
import fs from 'node:fs';
import { monitorEventLoopDelay, PerformanceObserver, constants } from 'node:perf_hooks';

export function escapeLabelValue(val) {
  return String(val)
    .replace(/&#92;&#92;/g, '&#92;&#92;&#92;&#92;')
    .replace(/&#92;n/g, '&#92;&#92;n')
    .replace(/"/g, '&#92;&#92;"');
}

function mergeLabels(defaultLabels, labels, extra) {
  // Note: defaultLabels applied AFTER metric labels reproduces the real 12/11/2026
  // Lesson 5.5 bug when someone names a default label "version" and overwrites
  // nodejs_version_info{version="v22..."}.
  return Object.assign({}, labels || {}, extra || {}, defaultLabels || {});
}

function formatLabels(obj) {
  const keys = Object.keys(obj);
  if (keys.length === 0) return '';
  const parts = [];
  for (const k of keys) {
    if (obj[k] !== undefined) {
      parts.push(k + '="' + escapeLabelValue(obj[k]) + '"');
    }
  }
  return parts.length ? '{' + parts.join(',') + '}' : '';
}

function seriesKey(labelNames, labels) {
  return labelNames.map((k) =&gt; k + '=' + String(labels?.[k] ?? '')).join('&#92;u0001');
}

export class Counter {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'counter';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.values = new Map();
  }
  inc(labels = {}, delta = 1) {
    if (typeof labels === 'number') { delta = labels; labels = {}; }
    if (delta &lt; 0) throw new RangeError('Counter cannot decrease');
    const k = seriesKey(this.labelNames, labels);
    const cur = this.values.get(k) || { labels: Object.assign({}, labels), value: 0 };
    cur.value += delta;
    this.values.set(k, cur);
  }
  get(labels = {}) {
    const k = seriesKey(this.labelNames, labels);
    return this.values.get(k)?.value ?? 0;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' counter'];
    for (const { labels, value } of this.values.values()) {
      lines.push(this.name + formatLabels(mergeLabels(defaultLabels, labels)) + ' ' + value);
    }
    return lines.join('&#92;n');
  }
}

export class Gauge {
  constructor({ name, help, labelNames = [], collect = null }) {
    this.type = 'gauge';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.collect = collect;
    this.values = new Map();
  }
  set(labels = {}, val = 0) {
    if (typeof labels === 'number') { val = labels; labels = {}; }
    const k = seriesKey(this.labelNames, labels);
    this.values.set(k, { labels: Object.assign({}, labels), value: val });
  }
  get(labels = {}) {
    const k = seriesKey(this.labelNames, labels);
    return this.values.get(k)?.value ?? 0;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' gauge'];
    for (const { labels, value } of this.values.values()) {
      lines.push(this.name + formatLabels(mergeLabels(defaultLabels, labels)) + ' ' + value);
    }
    return lines.join('&#92;n');
  }
}

export class Histogram {
  constructor({ name, help, labelNames = [], buckets = [0.005, 0.01, 0.05, 0.1, 0.5, 1] }) {
    this.type = 'histogram';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.buckets = [...buckets].sort((a, b) =&gt; a - b);
    this.series = new Map();
  }
  observe(labels = {}, value = 0) {
    if (typeof labels === 'number') { value = labels; labels = {}; }
    const k = seriesKey(this.labelNames, labels);
    let s = this.series.get(k);
    if (!s) {
      s = {
        labels: Object.assign({}, labels),
        counts: new Array(this.buckets.length).fill(0),
        sum: 0,
        count: 0,
      };
      this.series.set(k, s);
    }
    for (let i = 0; i &lt; this.buckets.length; i++) {
      if (value &lt;= this.buckets[i]) s.counts[i]++;
    }
    s.sum += value;
    s.count += 1;
  }
  getSeries(labels = {}) {
    return this.series.get(seriesKey(this.labelNames, labels)) || null;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' histogram'];
    for (const s of this.series.values()) {
      for (let i = 0; i &lt; this.buckets.length; i++) {
        lines.push(
          this.name + '_bucket' +
          formatLabels(mergeLabels(defaultLabels, s.labels, { le: String(this.buckets[i]) })) +
          ' ' + s.counts[i]
        );
      }
      lines.push(
        this.name + '_bucket' +
        formatLabels(mergeLabels(defaultLabels, s.labels, { le: '+Inf' })) +
        ' ' + s.count
      );
      lines.push(this.name + '_sum' + formatLabels(mergeLabels(defaultLabels, s.labels)) + ' ' + s.sum);
      lines.push(this.name + '_count' + formatLabels(mergeLabels(defaultLabels, s.labels)) + ' ' + s.count);
    }
    return lines.join('&#92;n');
  }
}

export class RuntimeRegistry {
  constructor() {
    this.metricsMap = new Map();
    this.defaultLabels = {};
  }
  setDefaultLabels(labels) {
    this.defaultLabels = Object.assign({}, labels);
  }
  register(metric) {
    if (this.metricsMap.has(metric.name)) {
      throw new Error('Duplicate metric registration: ' + metric.name);
    }
    this.metricsMap.set(metric.name, metric);
    return metric;
  }
  getMetric(name) {
    return this.metricsMap.get(name) || null;
  }
  clear() {
    this.metricsMap.clear();
  }
  metrics() {
    const blocks = [];
    for (const m of this.metricsMap.values()) {
      if (typeof m.collect === 'function') m.collect(m);
      blocks.push(m.toPrometheus(this.defaultLabels));
    }
    return blocks.join('&#92;n&#92;n') + '&#92;n';
  }
}

export function readOpenFds() {
  for (const dir of ['/proc/self/fd', '/dev/fd']) {
    try {
      return fs.readdirSync(dir).length;
    } catch {
      // try next path
    }
  }
  return process.getActiveResourcesInfo().length;
}

// =====================================================================
// TASK 1 (Lesson 5.1) — Event loop lag &amp; non-blocking crypto
// =====================================================================
export function createEventLoopLagCollector(registry, { resolutionMs = 10 } = {}) {
  const h = monitorEventLoopDelay({ resolution: resolutionMs });
  h.enable();

  // TODO Task 1:
  // 1. Convert nanoseconds to seconds (/ 1e9) for quantile 0.5, 0.99, and 1 (max)
  // 2. Call h.reset() inside collect() so old spikes do not freeze p99 forever!
  // 3. Also set nodejs_eventloop_lag_p99_seconds gauge to the same p99 in seconds.
  const lagGauge = registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_seconds',
      help: 'Event loop delay quantiles in seconds',
      labelNames: ['quantile'],
      collect(self) {
        // BUG: missing / 1e9 AND missing h.reset()
        self.set({ quantile: '0.5' }, h.percentile(50));
        self.set({ quantile: '0.99' }, h.percentile(99));
        self.set({ quantile: '1' }, h.max);
      },
    })
  );

  return {
    histogram: h,
    gauge: lagGauge,
    sampleAndResetMs() {
      // TODO Task 1: read p50, p99, max in milliseconds (/ 1e6), then call h.reset()
      const snap = {
        p50Ms: h.percentile(50) / 1e6,
        p99Ms: h.percentile(99) / 1e6,
        maxMs: h.max / 1e6,
      };
      // BUG: missing h.reset() here keeps stale spikes forever
      return snap;
    },
    stop() {
      h.disable();
    },
  };
}

export async function verifyRoomKeyAsync(secret, salt) {
  // TODO Task 1 (Bug fix): replace blocking pbkdf2Sync with async crypto.pbkdf2
  // wrapped in a Promise so hashing runs on libuv worker pool, not the main JS thread.
  return crypto.pbkdf2Sync(secret, salt, 250000, 32, 'sha256').toString('hex');
}

export function isEventLoopHealthy(p99Ms, thresholdMs = 100) {
  // TODO Task 1 (Lesson 5.1 trap): readiness must fail when lag p99 &gt;= thresholdMs
  return true;
}

// =====================================================================
// TASK 2 (Lesson 5.2) — Memory anatomy, bounded cache &amp; OOM alert rules
// =====================================================================
export function snapshotMemoryMb() {
  const m = process.memoryUsage();
  const toMb = (b) =&gt; Number((b / 1048576).toFixed(2));
  return {
    rssMb: toMb(m.rss),
    heapTotalMb: toMb(m.heapTotal),
    heapUsedMb: toMb(m.heapUsed),
    externalMb: toMb(m.external),
    arrayBuffersMb: toMb(m.arrayBuffers),
  };
}

export class BoundedProfileCache {
  constructor(maxEntries = 200) {
    this.maxEntries = maxEntries;
    this.map = new Map();
  }
  set(key, value) {
    // TODO Task 2 (Bug fix — Lesson 5.2 trap): enforce LRU cap using this.maxEntries.
    // If key exists, delete first so re-inserting refreshes recency; while size &gt;= maxEntries,
    // delete the oldest key (this.map.keys().next().value).
    this.map.set(key, value);
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  get size() {
    return this.map.size;
  }
}

export function evaluateMemoryAlerts({ rssBytes, containerLimitBytes, heapFloorHistoryMb }) {
  // TODO Task 2:
  // 1. rssOomRisk = (rssBytes / containerLimitBytes) &gt; 0.85
  // 2. jsLeakSuspected = heapFloorHistoryMb has &gt;= 4 readings, overall growth
  //    (last - first) &gt;= 20 MB, and at least 75% of consecutive steps are positive
  //    (so a healthy sawtooth with flat floors does NOT alert!).
  return {
    rssRatio: Number((rssBytes / containerLimitBytes).toFixed(3)),
    rssOomRisk: false,
    jsLeakSuspected: false,
  };
}

// =====================================================================
// TASK 3 (Lesson 5.3) — Garbage collection pauses &amp; histogram buckets
// =====================================================================
// TODO Task 3: replace coarse starter buckets with Lesson 5.3 buckets:
// [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25]
export const GC_DURATION_BUCKETS = [0.1, 1, 5];

export function gcKindLabel(kind) {
  // TODO Task 3: map perf_hooks constants:
  // NODE_PERFORMANCE_GC_MINOR (or MINOR_MARK_SWEEP) -&gt; 'minor'
  // NODE_PERFORMANCE_GC_MAJOR -&gt; 'major'
  // NODE_PERFORMANCE_GC_INCREMENTAL -&gt; 'incremental'
  // NODE_PERFORMANCE_GC_WEAKCB -&gt; 'weakcb'
  void kind;
  void constants;
  return 'unknown';
}

export function attachGcObserver(registry) {
  const gcHist = registry.register(
    new Histogram({
      name: 'nodejs_gc_duration_seconds',
      help: 'Garbage collection duration by kind in seconds',
      labelNames: ['kind'],
      buckets: GC_DURATION_BUCKETS,
    })
  );

  const stats = {
    totalCount: 0,
    minorCount: 0,
    majorCount: 0,
    incrementalCount: 0,
    totalPauseMs: 0,
    maxMajorMs: 0,
  };

  // TODO Task 3: create a PerformanceObserver observing { entryTypes: ['gc'] }.
  // For each entry: determine label via gcKindLabel(e.detail?.kind ?? e.kind),
  // observe (e.duration / 1000) into gcHist with { kind: label }, and update stats.
  void PerformanceObserver;

  return {
    histogram: gcHist,
    getStats() {
      return Object.assign({}, stats);
    },
    stop() {},
  };
}

// =====================================================================
// TASK 4 (Lesson 5.4) — Connection pool saturation &amp; handle leak fix
// =====================================================================
export class InstrumentedDbPool {
  constructor(registry, { size = 9, poolTimeoutMs = 200 } = {}) {
    this.size = size;
    this.poolTimeoutMs = poolTimeoutMs;
    this.busy = 0;
    this.waitQueue = [];
    this.peakWaiting = 0;
    this.timeouts = 0;

    this.poolGauge = registry.register(
      new Gauge({
        name: 'db_pool_connections',
        help: 'Database connection pool state',
        labelNames: ['state'],
      })
    );
    this.waitHist = registry.register(
      new Histogram({
        name: 'db_pool_wait_seconds',
        help: 'Time a query waited for a free connection in seconds',
        buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
      })
    );
    this._syncGauges();
  }

  _syncGauges() {
    this.poolGauge.set({ state: 'busy' }, this.busy);
    this.poolGauge.set({ state: 'idle' }, this.size - this.busy);
    // TODO Task 4: also publish { state: 'waiting' } = this.waitQueue.length
  }

  acquire() {
    const startNs = process.hrtime.bigint();
    if (this.busy &lt; this.size) {
      this.busy++;
      this._syncGauges();
      // TODO Task 4: observe 0 wait seconds in this.waitHist
      return Promise.resolve({ release: () =&gt; this._release() });
    }
    // TODO Task 4:
    // 1. Track peakWaiting = Math.max(this.peakWaiting, this.waitQueue.length)
    // 2. Enforce this.poolTimeoutMs: if still waiting after poolTimeoutMs, remove from
    //    waitQueue, increment this.timeouts, update gauges, and reject(new Error('POOL_TIMEOUT'))
    // 3. When granted a connection, clear timeout, observe waited seconds in this.waitHist,
    //    and resolve({ release: () =&gt; this._release() }).
    return new Promise((resolve) =&gt; {
      this.waitQueue.push({
        grant: () =&gt; {
          void startNs;
          resolve({ release: () =&gt; this._release() });
        },
      });
      this._syncGauges();
    });
  }

  _release() {
    if (this.waitQueue.length &gt; 0) {
      const next = this.waitQueue.shift();
      this._syncGauges();
      next.grant();
    } else {
      this.busy = Math.max(0, this.busy - 1);
      this._syncGauges();
    }
  }

  stats() {
    return {
      size: this.size,
      busy: this.busy,
      idle: this.size - this.busy,
      waiting: this.waitQueue.length,
      peakWaiting: this.peakWaiting,
      timeouts: this.timeouts,
    };
  }
}

export function calculatePoolBudget({
  backendInstances,
  perBackendLimit,
  frontendLimit,
  workerLimit,
  pgMaxConnections,
}) {
  // TODO Task 4: compute totalNeeded, headroom = pgMaxConnections - totalNeeded,
  // and safe = totalNeeded &lt;= Math.floor(pgMaxConnections * 0.85)
  void backendInstances;
  void perBackendLimit;
  void frontendLimit;
  void workerLimit;
  void pgMaxConnections;
  return { totalNeeded: 0, headroom: 0, safe: false };
}

export function createHeartbeatSession(intervalMs = 40) {
  const timer = setInterval(() =&gt; {}, intervalMs);
  // TODO Task 4 (Bug fix): stop() MUST call clearInterval(timer) so active handles do not leak!
  return {
    stop() {
      void timer;
    },
  };
}

// =====================================================================
// TASK 5 (Lesson 5.5) — Full runtime metrics pack &amp; scrape safety
// =====================================================================
export function registerDefaultRuntimeMetrics(
  registry,
  { service = 'labflow_backend', appVersion = '1.5.0', startTimeSec = Math.floor(Date.now() / 1000) } = {}
) {
  // TODO Task 5 (Fix 3 real Lesson 5.5 bugs):
  // Bug A: calling registry.clear() on re-import wipes every counter to 0!
  //        Replace with an idempotent guard: if (registry.getMetric('process_start_time_seconds')) return { ... };
  // Bug B: setting default label &#96;version&#96; overwrites nodejs_version_info{version="v..."}.
  //        Rename default label to &#96;app_version&#96;!
  // Bug C: remove the 60ms synchronous busy loop inside collect() (Expensive Scrape Failure Mode 2).
  if (registry.getMetric('process_start_time_seconds')) {
    registry.clear();
  }
  registry.setDefaultLabels({ service, version: appVersion });

  const h = monitorEventLoopDelay({ resolution: 10 });
  h.enable();

  registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_p99_seconds',
      help: '99th percentile event loop lag in seconds',
      collect(self) {
        // BUG C: expensive synchronous work inside scrape callback!
        const end = Date.now() + 60;
        while (Date.now() &lt; end) {}
        self.set(Number((h.percentile(99) / 1e9).toFixed(6)));
        h.reset();
      },
    })
  );

  registry.register(
    new Gauge({
      name: 'process_resident_memory_bytes',
      help: 'Resident memory size in bytes',
      collect(self) { self.set(process.memoryUsage().rss); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_heap_size_used_bytes',
      help: 'Process heap space used from Node.js in bytes',
      collect(self) { self.set(process.memoryUsage().heapUsed); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_external_memory_bytes',
      help: 'Node.js external memory size in bytes',
      collect(self) { self.set(process.memoryUsage().external); },
    })
  );

  registry.register(
    new Gauge({
      name: 'process_open_fds',
      help: 'Number of open file descriptors',
      collect(self) { self.set(readOpenFds()); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_active_handles_total',
      help: 'Number of active libuv resources/handles',
      collect(self) { self.set(process.getActiveResourcesInfo().length); },
    })
  );

  const cpuGauge = registry.register(
    new Counter({
      name: 'process_cpu_seconds_total',
      help: 'Total user and system CPU time spent in seconds',
    })
  );
  let lastCpu = process.cpuUsage();
  const cpuSampler = registry.register(
    new Gauge({
      name: 'process_start_time_seconds',
      help: 'Start time of the process since unix epoch in seconds',
      collect() {
        const diff = process.cpuUsage(lastCpu);
        lastCpu = process.cpuUsage();
        const deltaSec = (diff.user + diff.system) / 1e6;
        if (deltaSec &gt; 0) cpuGauge.inc(Number(deltaSec.toFixed(6)));
      },
    })
  );
  cpuSampler.set(startTimeSec);

  const [major, minor, patch] = process.versions.node.split('.');
  const verGauge = registry.register(
    new Gauge({
      name: 'nodejs_version_info',
      help: 'Node.js version info',
      labelNames: ['version', 'major', 'minor', 'patch'],
    })
  );
  verGauge.set({ version: process.version, major, minor, patch }, 1);

  const gc = attachGcObserver(registry);

  return {
    lagHistogram: h,
    gc,
    stop() {
      h.disable();
      gc.stop();
    },
  };
}

// =====================================================================
// TASK 6 (Chapter 5 Synthesis) — Runtime incident triage classifier
// =====================================================================
export function diagnoseRuntimeSnapshot(s) {
  // TODO Task 6: classify the 4 canonical Chapter 5 runtime failure shapes:
  // 1. 'DB_POOL_STARVATION': elLagP99Ms &lt; 20 &amp;&amp; poolBusy &gt;= poolSize &amp;&amp; poolWaiting &gt; 0
  // 2. 'JS_HEAP_LEAK_AND_GC': heapFloorTrendMbPerHr &gt;= 10 &amp;&amp; majorGcPerMin &gt;= 10
  // 3. 'NATIVE_BUFFER_LEAK': heapFloorTrendMbPerHr &lt; 5 &amp;&amp; externalDeltaMb &gt;= 50
  // 4. 'EVENT_LOOP_BLOCK': elLagP99Ms &gt;= 50 &amp;&amp; majorGcPerMin &lt; 10
  // Also return boolean flags: oomImminent (rssRatio &gt; 0.85), handleLeakSuspected (activeHandlesDelta &gt; 0)
  void s;
  return {
    diagnosis: 'UNKNOWN',
    oomImminent: false,
    handleLeakSuspected: false,
  };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/01-event-loop-lag.mjs
// Task 1 runner (Lesson 5.1): CPU% vs Event Loop Lag, h.reset(), pbkdf2Sync bug &amp; readiness
import os from 'node:os';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import {
  RuntimeRegistry,
  createEventLoopLagCollector,
  verifyRoomKeyAsync,
  isEventLoopHealthy,
} from './lib/runtime-metrics.mjs';

function burnCpuMs(ms) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) {}
}

async function measureWorkload(label, blockMs, durationMs = 420) {
  const h = monitorEventLoopDelay({ resolution: 1 });
  h.enable();
  const c0 = process.cpuUsage();
  const t0 = Date.now();
  while (Date.now() - t0 &lt; durationMs) {
    await new Promise((r) =&gt; setTimeout(r, 5));
    if (blockMs &gt; 0) burnCpuMs(blockMs);
  }
  const c = process.cpuUsage(c0);
  const wallUs = (Date.now() - t0) * 1000;
  h.disable();
  const oneCorePct = ((c.user + c.system) / wallUs) * 100;
  const hostCores = os.cpus().length;
  const hostAllPct = oneCorePct / hostCores;
  const vps4Pct = oneCorePct / 4;
  return {
    label,
    hostCores,
    oneCorePct,
    hostAllPct,
    vps4Pct,
    p50Ms: h.percentile(50) / 1e6,
    p99Ms: h.percentile(99) / 1e6,
    maxMs: h.max / 1e6,
  };
}

async function main() {
  console.log('=== TASK 1: Event Loop Lag vs CPU% (Lesson 5.1) ===');
  const cores = os.cpus().length;
  console.log('Host CPU cores: ' + cores + ' (also showing 4-core VPS equivalent)');

  const wIdle = await measureWorkload('idle', 0);
  const w40 = await measureWorkload('block 40ms/tick', 40);
  const w120 = await measureWorkload('block 120ms/tick', 120);

  for (const w of [wIdle, w40, w120]) {
    console.log(
      w.label.padEnd(18) +
      ' | 1-core=' + w.oneCorePct.toFixed(1).padStart(5) + '%' +
      ' | all-' + w.hostCores + 'c=' + w.hostAllPct.toFixed(1).padStart(4) + '%' +
      ' | 4c-VPS=' + w.vps4Pct.toFixed(1).padStart(4) + '%' +
      ' | p50=' + w.p50Ms.toFixed(1).padStart(5) + 'ms' +
      ' | p99=' + w.p99Ms.toFixed(1).padStart(5) + 'ms' +
      ' | max=' + w.maxMs.toFixed(1).padStart(5) + 'ms'
    );
  }

  // Part B: Verify createEventLoopLagCollector unit (seconds) and h.reset()
  const reg = new RuntimeRegistry();
  const collector = createEventLoopLagCollector(reg, { resolutionMs: 10 });
  await new Promise((r) =&gt; setTimeout(r, 30));
  burnCpuMs(80);
  await new Promise((r) =&gt; setTimeout(r, 30));
  const spikeSnap = collector.sampleAndResetMs();
  // Let loop run cleanly with zero blocking
  for (let i = 0; i &lt; 8; i++) await new Promise((r) =&gt; setTimeout(r, 20));
  const afterResetSnap = collector.sampleAndResetMs();
  const promText = reg.metrics();
  const p99MetricVal = collector.gauge.get({ quantile: '0.99' });
  const hasDedicatedP99 = Boolean(reg.getMetric('nodejs_eventloop_lag_p99_seconds'));
  collector.stop();

  const resetWorks = spikeSnap.p99Ms &gt;= 60 &amp;&amp; afterResetSnap.p99Ms &lt; 25;
  const unitsInSeconds = p99MetricVal &gt;= 0 &amp;&amp; p99MetricVal &lt; 1 &amp;&amp; hasDedicatedP99;
  console.log(
    '&#92;nCollector check  | spikeP99=' + spikeSnap.p99Ms.toFixed(1) + 'ms' +
    ' -&gt; afterResetP99=' + afterResetSnap.p99Ms.toFixed(1) + 'ms' +
    ' | promP99=' + p99MetricVal + 's' +
    ' | resetWorks=' + resetWorks +
    ' | unitsInSeconds=' + unitsInSeconds
  );

  // Part C: Verify verifyRoomKeyAsync does NOT block the event loop (4 concurrent unlocks)
  const hAuth = monitorEventLoopDelay({ resolution: 1 });
  hAuth.enable();
  const ticker = setInterval(() =&gt; {}, 5);
  await new Promise((r) =&gt; setTimeout(r, 15));
  const hashes = await Promise.all(
    [0, 1, 2, 3].map((i) =&gt; verifyRoomKeyAsync('lab-key-' + i, 'labflow-salt-v1'))
  );
  await new Promise((r) =&gt; setTimeout(r, 15));
  clearInterval(ticker);
  const authDone = hashes.length === 4 &amp;&amp; hashes[0].length === 64;
  const authLagP99Ms = hAuth.percentile(99) / 1e6;
  hAuth.disable();
  const nonBlockingAuth = authDone &amp;&amp; authLagP99Ms &lt; 25;
  console.log(
    'Auth key check   | hashes=' + hashes.length +
    ' | len=' + (hashes[0]?.length ?? 0) +
    ' | loopLagP99=' + authLagP99Ms.toFixed(1) + 'ms' +
    ' | nonBlocking=' + nonBlockingAuth
  );

  // Part D: Verify readiness probe checks event loop lag
  const readyOk = isEventLoopHealthy(5, 100) === true &amp;&amp; isEventLoopHealthy(150, 100) === false;
  console.log('Readiness check  | lag=5ms-&gt;' + isEventLoopHealthy(5, 100) + ' | lag=150ms-&gt;' + isEventLoopHealthy(150, 100) + ' | ok=' + readyOk);
  void promText;

  const pass = w120.p99Ms &gt;= 90 &amp;&amp; resetWorks &amp;&amp; unitsInSeconds &amp;&amp; nonBlockingAuth &amp;&amp; readyOk;
  console.log('&#92;nTASK 1 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
  process.exit(pass ? 0 : 1);
}

main();
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/02-memory-anatomy.mjs
// Task 2 runner (Lesson 5.2): Run with &#96;node --expose-gc 02-memory-anatomy.mjs&#96;
import fs from 'node:fs';
import path from 'node:path';
import {
  snapshotMemoryMb,
  BoundedProfileCache,
  evaluateMemoryAlerts,
} from './lib/runtime-metrics.mjs';

if (typeof global.gc !== 'function') {
  console.error('ERROR: Run this script with --expose-gc:');
  console.error('  node --expose-gc 02-memory-anatomy.mjs');
  process.exit(2);
}

function fmt(label, m) {
  return (
    label.padEnd(22) +
    ' | rss=' + m.rssMb.toFixed(1).padStart(6) + 'MB' +
    ' | heapTotal=' + m.heapTotalMb.toFixed(1).padStart(5) + 'MB' +
    ' | heapUsed=' + m.heapUsedMb.toFixed(1).padStart(5) + 'MB' +
    ' | external=' + m.externalMb.toFixed(1).padStart(5) + 'MB' +
    ' | arrayBuf=' + m.arrayBuffersMb.toFixed(1).padStart(5) + 'MB'
  );
}

console.log('=== TASK 2: RSS, Heap, External &amp; Container Cap (Lesson 5.2) ===');

// Part A: Reproduce the 3 counter-intuitive findings from Lesson 5.2
global.gc();
const mStart = snapshotMemoryMb();
console.log(fmt('1. startup', mStart));

let jsJunk = [];
for (let i = 0; i &lt; 350000; i++) {
  jsJunk.push({ id: i, room: 'LAB-' + (i % 20), note: 'experiment-record-' + i });
}
const mAfterJs = snapshotMemoryMb();
console.log(fmt('2. +350k JS objects', mAfterJs));

jsJunk = null;
global.gc();
const mAfterGc = snapshotMemoryMb();
console.log(fmt('3. after GC', mAfterGc));

let rawBuf = Buffer.allocUnsafe(80 * 1024 * 1024);
const mAfterAlloc = snapshotMemoryMb();
console.log(fmt('4. allocUnsafe 80MB', mAfterAlloc));

rawBuf.fill(1);
const mAfterFill = snapshotMemoryMb();
console.log(fmt('5. after buf.fill(1)', mAfterFill));

rawBuf = null;
global.gc();

const heapRecovered = mAfterJs.heapUsedMb - mAfterGc.heapUsedMb &gt;= 20 &amp;&amp; mAfterGc.heapUsedMb &lt; 20;
const allocVsFillObserved =
  mAfterAlloc.arrayBuffersMb - mAfterGc.arrayBuffersMb &gt;= 75 &amp;&amp;
  mAfterFill.rssMb - mAfterAlloc.rssMb &gt;= 50;
console.log(
  '&#92;nFindings check   | heapRecovered=' + heapRecovered +
  ' | rssDeltaAfterAlloc=' + (mAfterAlloc.rssMb - mAfterGc.rssMb).toFixed(1) + 'MB' +
  ' | rssDeltaAfterFill=' + (mAfterFill.rssMb - mAfterAlloc.rssMb).toFixed(1) + 'MB'
);

// Part B: BoundedProfileCache fixes the unbounded Map leak
const cache = new BoundedProfileCache(200);
for (let i = 0; i &lt; 2000; i++) {
  cache.set('student-' + i, { id: i, role: 'student', bio: 'x'.repeat(256) });
}
const oldestEvicted = cache.get('student-0') === undefined;
const newestKept = cache.get('student-1999')?.id === 1999;
const cacheOk = cache.size === 200 &amp;&amp; oldestEvicted &amp;&amp; newestKept;
console.log(
  'Cache cap check  | size=' + cache.size + '/200' +
  ' | oldestEvicted=' + oldestEvicted +
  ' | newestKept=' + newestKept +
  ' | ok=' + cacheOk
);

// Part C: Memory alert rules (RSS ratio &gt; 0.85 &amp; sawtooth floor slope)
const MB = 1048576;
const alertHighRss = evaluateMemoryAlerts({
  rssBytes: 460 * MB,
  containerLimitBytes: 512 * MB,
  heapFloorHistoryMb: [42, 41, 43, 42, 41, 42],
});
const alertJsLeak = evaluateMemoryAlerts({
  rssBytes: 310 * MB,
  containerLimitBytes: 512 * MB,
  heapFloorHistoryMb: [42, 50, 59, 68, 77, 86],
});
const alertHealthy = evaluateMemoryAlerts({
  rssBytes: 240 * MB,
  containerLimitBytes: 512 * MB,
  heapFloorHistoryMb: [42, 44, 41, 43, 42, 43],
});
const alertsOk =
  alertHighRss.rssOomRisk === true &amp;&amp; alertHighRss.jsLeakSuspected === false &amp;&amp;
  alertJsLeak.rssOomRisk === false &amp;&amp; alertJsLeak.jsLeakSuspected === true &amp;&amp;
  alertHealthy.rssOomRisk === false &amp;&amp; alertHealthy.jsLeakSuspected === false;
console.log(
  'Alert rules      | highRss(460/512)=' + alertHighRss.rssOomRisk +
  ' | jsLeak=' + alertJsLeak.jsLeakSuspected +
  ' | healthyOom=' + alertHealthy.rssOomRisk +
  ' | healthyLeak=' + alertHealthy.jsLeakSuspected +
  ' | ok=' + alertsOk
);

// Part D: Container cap fix in configs/docker-compose.backend.yml
const composePath = path.join(process.cwd(), 'configs', 'docker-compose.backend.yml');
const composeText = fs.readFileSync(composePath, 'utf8');
const activeLines = composeText.split('&#92;n').filter((l) =&gt; !/^&#92;s*#/.test(l)).join('&#92;n');
const oldSpaceMatch = activeLines.match(/--max-old-space-size=(&#92;d+)/);
const oldSpaceVal = oldSpaceMatch ? Number(oldSpaceMatch[1]) : 0;
const composeMemoryOk = /NODE_OPTIONS/.test(activeLines) &amp;&amp; oldSpaceVal &gt;= 350 &amp;&amp; oldSpaceVal &lt;= 410;
console.log(
  'Compose 512M cap | NODE_OPTIONS_old_space=' + oldSpaceVal + 'MB (target ~384MB = 75% of 512M)' +
  ' | ok=' + composeMemoryOk
);

const pass = heapRecovered &amp;&amp; allocVsFillObserved &amp;&amp; cacheOk &amp;&amp; alertsOk &amp;&amp; composeMemoryOk;
console.log('&#92;nTASK 2 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/03-gc-pauses.mjs
// Task 3 runner (Lesson 5.3): Minor (scavenge) vs Major (mark-sweep) GC pauses &amp; p99 impact
import { monitorEventLoopDelay, constants } from 'node:perf_hooks';
import {
  RuntimeRegistry,
  GC_DURATION_BUCKETS,
  gcKindLabel,
  attachGcObserver,
} from './lib/runtime-metrics.mjs';

const EXPECTED_BUCKETS = [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25];

async function runPhase(label, retainEvery) {
  const reg = new RuntimeRegistry();
  const gc = attachGcObserver(reg);
  const lag = monitorEventLoopDelay({ resolution: 1 });
  lag.enable();

  const retained = [];
  for (let r = 0; r &lt; 180; r++) {
    const batch = [];
    for (let i = 0; i &lt; 2000; i++) {
      batch.push({ req: r, idx: i, payload: 'labflow-note-' + r + '-' + i });
    }
    if (retainEvery &gt; 0 &amp;&amp; r % retainEvery === 0) {
      retained.push(batch);
    }
    if (r % 15 === 0) {
      await new Promise((res) =&gt; setTimeout(res, 2));
    }
  }
  // Allow PerformanceObserver callback to flush queued GC entries
  await new Promise((res) =&gt; setTimeout(res, 60));

  const stats = gc.getStats();
  const lagP99Ms = lag.percentile(99) / 1e6;
  const lagMaxMs = lag.max / 1e6;
  const promText = reg.metrics();
  lag.disable();
  gc.stop();

  console.log(
    label.padEnd(24) +
    ' | total=' + String(stats.totalCount).padStart(3) +
    ' | minor=' + String(stats.minorCount).padStart(3) +
    ' | major=' + String(stats.majorCount).padStart(2) +
    ' | incr=' + String(stats.incrementalCount).padStart(2) +
    ' | pauseSum=' + stats.totalPauseMs.toFixed(1).padStart(6) + 'ms' +
    ' | maxMajor=' + stats.maxMajorMs.toFixed(1).padStart(5) + 'ms' +
    ' | lagP99=' + lagP99Ms.toFixed(1).padStart(5) + 'ms' +
    ' | retainedBatches=' + retained.length
  );
  return { stats, lagP99Ms, lagMaxMs, promText };
}

async function main() {
  console.log('=== TASK 3: Garbage Collection Pauses (Lesson 5.3) ===');

  const bucketsOk =
    GC_DURATION_BUCKETS.length === EXPECTED_BUCKETS.length &amp;&amp;
    GC_DURATION_BUCKETS.every((v, i) =&gt; v === EXPECTED_BUCKETS[i]);
  const kindMapOk =
    gcKindLabel(constants.NODE_PERFORMANCE_GC_MINOR) === 'minor' &amp;&amp;
    gcKindLabel(constants.NODE_PERFORMANCE_GC_MAJOR) === 'major' &amp;&amp;
    gcKindLabel(constants.NODE_PERFORMANCE_GC_INCREMENTAL) === 'incremental' &amp;&amp;
    gcKindLabel(constants.NODE_PERFORMANCE_GC_WEAKCB) === 'weakcb';
  console.log(
    'Config check     | buckets=' + JSON.stringify(GC_DURATION_BUCKETS) +
    ' | bucketsOk=' + bucketsOk +
    ' | kindMapOk=' + kindMapOk
  );

  const shortLived = await runPhase('A. short-lived only', 0);
  const withRetained = await runPhase('B. retaining live set', 1);

  const promHasMinor = withRetained.promText.includes('nodejs_gc_duration_seconds_bucket{kind="minor",le="0.005"}');
  const promHasMajorOrIncr =
    withRetained.promText.includes('nodejs_gc_duration_seconds_bucket{kind="major",le="0.025"}') ||
    withRetained.promText.includes('nodejs_gc_duration_seconds_bucket{kind="incremental",le="0.025"}');

  const sampleLines = withRetained.promText
    .split('&#92;n')
    .filter((l) =&gt; l.startsWith('# ') || l.includes('_count') || l.includes('_sum') || l.includes('le="0.005"') || l.includes('le="0.025"'))
    .slice(0, 12);
  console.log('&#92;n--- Prometheus GC histogram excerpt ---');
  for (const line of sampleLines) console.log(line);

  const observedBoth =
    shortLived.stats.minorCount &gt; 0 &amp;&amp;
    withRetained.stats.totalCount &gt; 0 &amp;&amp;
    withRetained.stats.majorCount &gt;= 1 &amp;&amp;
    withRetained.stats.totalPauseMs &gt; shortLived.stats.totalPauseMs;
  console.log(
    '&#92;nObserver check   | shortMinor=' + shortLived.stats.minorCount +
    ' | retainedMajor=' + withRetained.stats.majorCount +
    ' | promHasMinor=' + promHasMinor +
    ' | promHasMajorOrIncr=' + promHasMajorOrIncr +
    ' | observedBoth=' + observedBoth
  );

  const pass = bucketsOk &amp;&amp; kindMapOk &amp;&amp; observedBoth &amp;&amp; promHasMinor &amp;&amp; promHasMajorOrIncr;
  console.log('&#92;nTASK 3 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
  process.exit(pass ? 0 : 1);
}

main();
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/04-pool-and-handles.mjs
// Task 4 runner (Lesson 5.4 — Bug Fix): DB Pool Saturation, Pool Budget &amp; Handle Leak
import fs from 'node:fs';
import path from 'node:path';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import {
  RuntimeRegistry,
  InstrumentedDbPool,
  calculatePoolBudget,
  createHeartbeatSession,
} from './lib/runtime-metrics.mjs';

async function main() {
  console.log('=== TASK 4: Connection Pool Saturation &amp; Handle Leaks (Lesson 5.4) ===');

  // Part A: Burst 24 concurrent DB queries onto a 9-connection pool (each query takes 45ms)
  const reg = new RuntimeRegistry();
  const pool = new InstrumentedDbPool(reg, { size: 9, poolTimeoutMs: 85 });
  const lag = monitorEventLoopDelay({ resolution: 1 });
  lag.enable();

  let succeeded = 0;
  let timedOut = 0;
  let peakWaitingLive = 0;

  async function runBookingQuery(id) {
    try {
      const conn = await pool.acquire();
      peakWaitingLive = Math.max(peakWaitingLive, pool.poolGauge.get({ state: 'waiting' }));
      await new Promise((r) =&gt; setTimeout(r, 45));
      conn.release();
      succeeded++;
    } catch (err) {
      if (err.message === 'POOL_TIMEOUT') {
        timedOut++;
      } else {
        throw err;
      }
    }
    void id;
  }

  const jobs = [];
  for (let i = 0; i &lt; 24; i++) jobs.push(runBookingQuery(i));
  await Promise.all(jobs);

  const lagP99Ms = lag.percentile(99) / 1e6;
  lag.disable();

  const st = pool.stats();
  const waitSeries = pool.waitHist.getSeries();
  const waitObserved = waitSeries ? waitSeries.count : 0;
  const promText = reg.metrics();
  const hasWaitingMetric = promText.includes('db_pool_connections{state="waiting"}');

  const poolOk =
    lagP99Ms &lt; 30 &amp;&amp;
    st.peakWaiting &gt;= 10 &amp;&amp;
    peakWaitingLive &gt;= 10 &amp;&amp;
    st.timeouts &gt; 0 &amp;&amp;
    timedOut === st.timeouts &amp;&amp;
    st.busy === 0 &amp;&amp;
    st.waiting === 0 &amp;&amp;
    waitObserved &gt;= succeeded &amp;&amp;
    hasWaitingMetric;

  console.log(
    'Pool burst (24/9)| succeeded=' + succeeded +
    ' | timeouts=' + timedOut +
    ' | peakWaiting=' + st.peakWaiting +
    ' | gaugeWaitingPeak=' + peakWaitingLive +
    ' | waitHistCount=' + waitObserved +
    ' | loopLagP99=' + lagP99Ms.toFixed(1) + 'ms' +
    ' | ok=' + poolOk
  );

  // Part B: Pool budget math + docker-compose.backend.yml check
  const budgetSafe = calculatePoolBudget({
    backendInstances: 2,
    perBackendLimit: 20,
    frontendLimit: 10,
    workerLimit: 10,
    pgMaxConnections: 100,
  });
  const budgetOver = calculatePoolBudget({
    backendInstances: 4,
    perBackendLimit: 25,
    frontendLimit: 15,
    workerLimit: 10,
    pgMaxConnections: 100,
  });
  const budgetOk =
    budgetSafe.totalNeeded === 60 &amp;&amp; budgetSafe.headroom === 40 &amp;&amp; budgetSafe.safe === true &amp;&amp;
    budgetOver.totalNeeded === 125 &amp;&amp; budgetOver.headroom === -25 &amp;&amp; budgetOver.safe === false;
  console.log(
    'Pool budget      | safeCase=' + budgetSafe.totalNeeded + '/100(headroom=' + budgetSafe.headroom + ',safe=' + budgetSafe.safe + ')' +
    ' | overCase=' + budgetOver.totalNeeded + '/100(safe=' + budgetOver.safe + ')' +
    ' | ok=' + budgetOk
  );

  const composePath = path.join(process.cwd(), 'configs', 'docker-compose.backend.yml');
  const activeLines = fs.readFileSync(composePath, 'utf8')
    .split('&#92;n')
    .filter((l) =&gt; !/^&#92;s*#/.test(l))
    .join('&#92;n');
  const composePoolOk =
    /connection_limit=20/.test(activeLines) &amp;&amp;
    /pool_timeout=10/.test(activeLines) &amp;&amp;
    /max_connections=100/.test(activeLines);
  console.log(
    'Compose pool cfg | connection_limit=20 &amp; pool_timeout=10 &amp; -c max_connections=100' +
    ' | ok=' + composePoolOk
  );

  // Part C: Handle leak detection via process.getActiveResourcesInfo()
  const handlesBefore = process.getActiveResourcesInfo().length;
  const sessions = [];
  for (let i = 0; i &lt; 10; i++) sessions.push(createHeartbeatSession(40));
  const handlesDuring = process.getActiveResourcesInfo().length;
  for (const s of sessions) s.stop();
  const handlesAfter = process.getActiveResourcesInfo().length;
  const leakedDelta = handlesAfter - handlesBefore;
  const handlesOk = handlesDuring &gt;= handlesBefore + 10 &amp;&amp; leakedDelta === 0;
  console.log(
    'Handle leak test | before=' + handlesBefore +
    ' | during=' + handlesDuring +
    ' | afterStop=' + handlesAfter +
    ' | leakedDelta=' + leakedDelta +
    ' | ok=' + handlesOk
  );

  const pass = poolOk &amp;&amp; budgetOk &amp;&amp; composePoolOk &amp;&amp; handlesOk;
  console.log('&#92;nTASK 4 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
  // Explicit exit so a broken starter with leaked intervals does not hang the terminal
  process.exit(pass ? 0 : 1);
}

main();
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/05-runtime-metrics-pack.mjs
// Task 5 runner (Lesson 5.5 — Bug Fix): Default runtime metrics pack, label collision, double-init &amp; scrape safety
import fs from 'node:fs';
import path from 'node:path';
import {
  RuntimeRegistry,
  Counter,
  registerDefaultRuntimeMetrics,
} from './lib/runtime-metrics.mjs';

function parseSeconds(val) {
  const m = String(val || '').trim().match(/^(&#92;d+)s$/);
  return m ? Number(m[1]) : NaN;
}

async function main() {
  console.log('=== TASK 5: Turn It All On &amp; Scrape Safety (Lesson 5.5) ===');

  const reg = new RuntimeRegistry();
  const bookings = reg.register(
    new Counter({
      name: 'labflow_bookings_total',
      help: 'Total lab room bookings created',
      labelNames: ['room'],
    })
  );
  bookings.inc({ room: 'LAB-A1' }, 42);

  // Register once, then accidentally register a second time (e.g. test/hot-reload import)
  const h1 = registerDefaultRuntimeMetrics(reg, {
    service: 'labflow_backend',
    appVersion: '1.5.0',
    startTimeSec: 1765000000,
  });
  const h2 = registerDefaultRuntimeMetrics(reg, {
    service: 'labflow_backend',
    appVersion: '1.5.0',
    startTimeSec: 1765000000,
  });

  // Wait briefly so event loop monitor collects at least one sample
  await new Promise((r) =&gt; setTimeout(r, 30));

  const t0 = performance.now();
  const promText = reg.metrics();
  const scrapeMs = performance.now() - t0;

  h1?.stop?.();
  h2?.stop?.();

  // Check 1: Counter survived second registration (no registry.clear() wipe!)
  const survivingCounter = reg.getMetric('labflow_bookings_total')?.get({ room: 'LAB-A1' }) ?? 0;
  const doubleInitSafe = survivingCounter === 42;

  // Check 2: nodejs_version_info preserves real Node version AND includes app_version="1.5.0"
  const verLine = promText.split('&#92;n').find((l) =&gt; l.startsWith('nodejs_version_info{')) || '';
  const hasRealNodeVer = verLine.includes('version="' + process.version + '"');
  const hasAppVersion = verLine.includes('app_version="1.5.0"');
  const labelCollisionFixed = hasRealNodeVer &amp;&amp; hasAppVersion;

  // Check 3: Scrape callback must be cheap &amp; non-blocking (&lt; 25ms)
  const scrapeFast = scrapeMs &lt; 25;

  // Check 4: All 7 core dashboard metrics + uptime + version_info exist
  const requiredNames = [
    'nodejs_eventloop_lag_p99_seconds',
    'process_resident_memory_bytes',
    'nodejs_heap_size_used_bytes',
    'nodejs_external_memory_bytes',
    'nodejs_gc_duration_seconds',
    'process_open_fds',
    'nodejs_active_handles_total',
    'process_start_time_seconds',
    'nodejs_version_info',
  ];
  const missing = requiredNames.filter((n) =&gt; !promText.includes('# TYPE ' + n + ' '));
  const packComplete = missing.length === 0;

  // Check 5: configs/prometheus.yml has scrape_timeout &lt; scrape_interval
  const promCfgPath = path.join(process.cwd(), 'configs', 'prometheus.yml');
  const promCfg = fs.readFileSync(promCfgPath, 'utf8');
  const jobBlock = promCfg.slice(promCfg.indexOf('job_name:'));
  const intervalMatch = jobBlock.match(/scrape_interval:&#92;s*(&#92;d+s)/);
  const timeoutMatch = jobBlock.match(/scrape_timeout:&#92;s*(&#92;d+s)/);
  const intervalSec = parseSeconds(intervalMatch?.[1]);
  const timeoutSec = parseSeconds(timeoutMatch?.[1]);
  const promCfgOk = Number.isFinite(intervalSec) &amp;&amp; Number.isFinite(timeoutSec) &amp;&amp; timeoutSec &lt; intervalSec;

  console.log('Double-init guard| labflow_bookings_total=' + survivingCounter + ' (expected 42) | ok=' + doubleInitSafe);
  console.log('Version info line| ' + (verLine || '(missing)'));
  console.log('Label collision  | realNodeVer=' + hasRealNodeVer + ' | appVersion=' + hasAppVersion + ' | ok=' + labelCollisionFixed);
  console.log('Scrape duration  | ' + scrapeMs.toFixed(2) + 'ms (limit &lt; 25ms) | ok=' + scrapeFast);
  console.log('Required metrics | present=' + (requiredNames.length - missing.length) + '/' + requiredNames.length + ' | missing=' + JSON.stringify(missing));
  console.log('prometheus.yml   | interval=' + intervalSec + 's | timeout=' + timeoutSec + 's (timeout &lt; interval) | ok=' + promCfgOk);

  const pass = doubleInitSafe &amp;&amp; labelCollisionFixed &amp;&amp; scrapeFast &amp;&amp; packComplete &amp;&amp; promCfgOk;
  console.log('&#92;nTASK 5 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
  process.exit(pass ? 0 : 1);
}

main();
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/06-incident-triage-and-audit.mjs
// Task 6A runner (Chapter 5 Synthesis): Incident triage classifier &amp; chan-doan-runtime.md audit
import fs from 'node:fs';
import path from 'node:path';
import { diagnoseRuntimeSnapshot } from './lib/runtime-metrics.mjs';

console.log('=== TASK 6A: Runtime Incident Triage &amp; PromQL Audit ===');

const cases = [
  {
    name: 'Case 1: pbkdf2Sync blocking 1 core on 4-core VPS',
    input: {
      elLagP99Ms: 185,
      cpuAllCoresPct: 24.1,
      rssRatio: 0.42,
      heapFloorTrendMbPerHr: 0.2,
      externalDeltaMb: 2,
      majorGcPerMin: 2,
      poolBusy: 2,
      poolSize: 9,
      poolWaiting: 0,
      activeHandlesDelta: 0,
    },
    expected: 'EVENT_LOOP_BLOCK',
    expectOom: false,
    expectHandle: false,
  },
  {
    name: 'Case 2: Unbounded Map cache + surging major GC + near OOM',
    input: {
      elLagP99Ms: 65,
      cpuAllCoresPct: 21.0,
      rssRatio: 0.91,
      heapFloorTrendMbPerHr: 28,
      externalDeltaMb: 3,
      majorGcPerMin: 42,
      poolBusy: 3,
      poolSize: 20,
      poolWaiting: 0,
      activeHandlesDelta: 0,
    },
    expected: 'JS_HEAP_LEAK_AND_GC',
    expectOom: true,
    expectHandle: false,
  },
  {
    name: 'Case 3: Sharp/upload Buffer leak (RSS rises, heapUsed flat)',
    input: {
      elLagP99Ms: 2.1,
      cpuAllCoresPct: 8.5,
      rssRatio: 0.88,
      heapFloorTrendMbPerHr: 0.5,
      externalDeltaMb: 145,
      majorGcPerMin: 1,
      poolBusy: 2,
      poolSize: 20,
      poolWaiting: 0,
      activeHandlesDelta: 0,
    },
    expected: 'NATIVE_BUFFER_LEAK',
    expectOom: true,
    expectHandle: false,
  },
  {
    name: 'Case 4: 9-conn DB pool starved + leaked setInterval handles',
    input: {
      elLagP99Ms: 1.4,
      cpuAllCoresPct: 4.2,
      rssRatio: 0.35,
      heapFloorTrendMbPerHr: 0.1,
      externalDeltaMb: 1,
      majorGcPerMin: 1,
      poolBusy: 9,
      poolSize: 9,
      poolWaiting: 14,
      activeHandlesDelta: 12,
    },
    expected: 'DB_POOL_STARVATION',
    expectOom: false,
    expectHandle: true,
  },
];

let triagePass = true;
for (const c of cases) {
  const r = diagnoseRuntimeSnapshot(c.input);
  const ok =
    r.diagnosis === c.expected &amp;&amp;
    r.oomImminent === c.expectOom &amp;&amp;
    r.handleLeakSuspected === c.expectHandle;
  if (!ok) triagePass = false;
  console.log(
    (ok ? '[OK]  ' : '[FAIL]') + ' ' + c.name +
    ' -&gt; got=' + r.diagnosis +
    ' (oom=' + r.oomImminent + ', handleLeak=' + r.handleLeakSuspected + ')'
  );
}

// Part B: Audit chan-doan-runtime.md worksheet (accepts VI or EN explanations)
const mdPath = path.join(process.cwd(), 'chan-doan-runtime.md');
const lines = fs.readFileSync(mdPath, 'utf8').split('&#92;n');
const answers = new Map();
for (const line of lines) {
  const m = line.match(/^-&#92;s*([a-z0-9_]+)&#92;s*:&#92;s*(.+)$/);
  if (m) answers.set(m[1], m[2].trim());
}

const checks = [
  ['why_cpu_25_percent_means_frozen', /(1&#92;s*(luồng|thread|nhân|core)|single.?thread|một&#92;s+(luồng|nhân)|4&#92;s*(nhân|core))/i],
  ['why_eventloop_lag_needs_reset_and_p99', /(reset|tích&#92;s*luỹ|accumulat|cũ|stale)/i],
  ['why_rss_never_drops_after_gc', /(os|hệ&#92;s*điều&#92;s*hành|high.?water|mốc&#92;s*nước|trả&#92;s*lại|return|trang|page)/i],
  ['why_alloc_unsafe_vs_fill_differs', /(allocUnsafe|địa&#92;s*chỉ|address|chạm|touch|fill|rss|external)/i],
  ['why_raising_max_old_space_hurts_gc_leak', /(sống&#92;s*sót|live|giữ&#92;s*lại|retain|lâu&#92;s*hơn|longer|trì&#92;s*hoãn|delay|heap&#92;s*lớn)/i],
  ['promql_gc_wall_time_fraction', /sum&#92;s*&#92;(&#92;s*rate&#92;s*&#92;(&#92;s*nodejs_gc_duration_seconds_sum&#92;s*&#92;[&#92;s*5m&#92;s*&#92;]&#92;s*&#92;)&#92;s*&#92;)/],
  ['promql_major_gc_rate', /rate&#92;s*&#92;(&#92;s*nodejs_gc_duration_seconds_count&#92;s*&#92;{&#92;s*kind&#92;s*=&#92;s*"major"&#92;s*&#92;}&#92;s*&#92;[&#92;s*5m&#92;s*&#92;]&#92;s*&#92;)/],
  ['promql_uptime_seconds', /time&#92;s*&#92;(&#92;s*&#92;)&#92;s*-&#92;s*process_start_time_seconds/],
  ['why_version_default_label_breaks_info', /(ghi&#92;s*đè|overwrite|trùng|collid|app_version|nodejs_version_info)/i],
];

let sheetPass = true;
let sheetPassedCount = 0;
console.log('&#92;n--- Worksheet chan-doan-runtime.md audit ---');
for (const [key, pattern] of checks) {
  const val = answers.get(key) || '';
  const notTodo = val.length &gt;= 12 &amp;&amp; !/^TODO&#92;b/i.test(val);
  const ok = notTodo &amp;&amp; pattern.test(val);
  if (ok) sheetPassedCount++;
  else sheetPass = false;
  console.log((ok ? '[OK]  ' : '[FAIL]') + ' ' + key + ': ' + (val.slice(0, 72) || '(empty)'));
}

const pass = triagePass &amp;&amp; sheetPass;
console.log('&#92;nSummary: triageOk=' + triagePass + ' | worksheet=' + sheetPassedCount + '/' + checks.length);
console.log('TASK 6A AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-5/serve-runtime-metrics.mjs
// Task 6B: Live Node.js runtime /metrics &amp; lag-aware /health/ready server on 127.0.0.1:19545
import http from 'node:http';
import {
  RuntimeRegistry,
  Counter,
  registerDefaultRuntimeMetrics,
  isEventLoopHealthy,
} from './lib/runtime-metrics.mjs';

const PORT = Number(process.env.PORT || 19545);
const TTL_MS = Number(process.env.TTL_MS || 4000);

const registry = new RuntimeRegistry();
const reqCounter = registry.register(
  new Counter({
    name: 'labflow_http_requests_total',
    help: 'Total HTTP requests served by LabFlow runtime demo',
    labelNames: ['route', 'code'],
  })
);

const runtimeHandle = registerDefaultRuntimeMetrics(registry, {
  service: 'labflow_backend',
  appVersion: '1.5.0',
});

const server = http.createServer((req, res) =&gt; {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/metrics') {
    const body = registry.metrics();
    res.writeHead(200, { 'content-type': 'text/plain; version=0.0.4; charset=utf-8' });
    res.end(body);
    return;
  }

  if (urlPath === '/health/ready') {
    const p99Ms = runtimeHandle.lagHistogram ? runtimeHandle.lagHistogram.percentile(99) / 1e6 : 0;
    const ok = isEventLoopHealthy(p99Ms, 100);
    const code = ok ? 200 : 503;
    reqCounter.inc({ route: '/health/ready', code: String(code) });
    res.writeHead(code, { 'content-type': 'application/json' });
    res.end(JSON.stringify({
      status: ok ? 'ready' : 'degraded',
      eventLoopLagP99Ms: Number(p99Ms.toFixed(2)),
    }) + '&#92;n');
    return;
  }

  reqCounter.inc({ route: 'unmatched', code: '404' });
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end('{"error":"not_found"}&#92;n');
});

server.listen(PORT, '127.0.0.1', () =&gt; {
  console.log('LabFlow runtime metrics server listening on http://127.0.0.1:' + PORT + ' (auto-closes in ' + TTL_MS + 'ms)');
});

setTimeout(() =&gt; {
  runtimeHandle?.stop?.();
  server.closeAllConnections?.();
  server.close(() =&gt; {
    console.log('Server closed cleanly.');
  });
}, TTL_MS);
EOF</code></pre>
<p>Di chuyển vào thư mục <code>obs-lab-5</code> và chạy thử Nhiệm vụ 1 trên bộ khởi đầu hỏng để tận mắt thấy các lỗi đang tồn tại:</p>
<pre><code class="language-bash">cd obs-lab-5
node 01-event-loop-lag.mjs</code></pre>
<div class="out">=== TASK 1: Event Loop Lag vs CPU% (Lesson 5.1) ===
Host CPU cores: 10 (also showing 4-core VPS equivalent)
idle               | 1-core=  1.4% | all-10c= 0.1% | 4c-VPS= 0.4% | p50=  1.3ms | p99=  1.3ms | max=  1.4ms
block 40ms/tick    | 1-core= 86.8% | all-10c= 8.7% | 4c-VPS=21.7% | p50=  1.3ms | p99= 41.3ms | max= 41.3ms
block 120ms/tick   | 1-core= 95.8% | all-10c= 9.6% | 4c-VPS=24.0% | p50=  1.3ms | p99=121.2ms | max=121.2ms

Collector check  | spikeP99=90.6ms -&gt; afterResetP99=90.6ms | promP99=90570751s | resetWorks=false | unitsInSeconds=false
Auth key check   | hashes=4 | len=64 | loopLagP99=121.5ms | nonBlocking=false
Readiness check  | lag=5ms-&gt;true | lag=150ms-&gt;true | ok=false

TASK 1 AUDIT : FAIL</div>
<p>Nhìn kỹ kết quả thất bại đó — toàn bộ triệu chứng trong bối cảnh đang bày ra trước mắt: <code>block 120ms/tick</code> chỉ hiện <code>9.6%</code> trên máy 10 nhân (tương đương <code>24.0%</code> trên VPS 4 nhân) trong khi <code>p50</code> phẳng ở <code>1.3ms</code> còn <code>p99</code> vọt lên <code>121.2ms</code>; bộ thu thập quên <code>h.reset()</code> và quên đổi đơn vị (ra tới <code>90570751s</code>!); <code>pbkdf2Sync</code> làm đơ vòng lặp tới <code>121.5ms</code>; và hàm readiness vẫn báo <code>true</code> ngay cả khi lag <code>150ms</code>.</p>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chứng minh CPU% nói dối, thêm <code>h.reset()</code> và gỡ chặn <code>pbkdf2Sync</code> (Bài 5.1)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Bài 5.1</a> chỉ rõ CPU% toàn máy che giấu hoàn toàn một tiến trình Node đơn luồng bị kẹt, còn <code>monitorEventLoopDelay</code> p99 đo chính xác thời gian đơ mà mọi request xếp hàng phải chịu — với điều kiện bạn đổi nano-giây sang giây (<code>/ 1e9</code>) hoặc mili-giây (<code>/ 1e6</code>) và gọi <code>h.reset()</code> sau mỗi lượt quét.</p>
<p><strong>Việc cần sửa trong <code>lib/runtime-metrics.mjs</code>:</strong></p>
<ol>
  <li>Trong <code>createEventLoopLagCollector(registry, { resolutionMs = 10 })</code>: đăng ký thêm gauge riêng <code>nodejs_eventloop_lag_p99_seconds</code> cạnh <code>nodejs_eventloop_lag_seconds{quantile="0.5"|"0.99"|"1"}</code>; đổi nano-giây sang giây (<code>/ 1e9</code>) trong <code>collect()</code>, cập nhật cả hai gauge và gọi <code>h.reset()</code> để cú đơ hôm qua không ghim p99 mãi mãi. Nhớ gọi <code>h.reset()</code> trong <code>sampleAndResetMs()</code> nữa.</li>
  <li>Trong <code>verifyRoomKeyAsync(secret, salt)</code>: thay hàm đồng bộ <code>crypto.pbkdf2Sync(...)</code> bằng bản bất đồng bộ <code>crypto.pbkdf2(secret, salt, 250000, 32, &#39;sha256&#39;, cb)</code> bọc trong <code>Promise</code> để việc băm chạy trên bể luồng worker của libuv.</li>
  <li>Trong <code>isEventLoopHealthy(p99Ms, thresholdMs = 100)</code>: trả về <code>p99Ms &lt; thresholdMs</code> để phép kiểm sẵn-sàng tự trượt khi vòng lặp bị kẹt.</li>
</ol>
<p><strong>Lệnh chạy kiểm tra:</strong></p>
<pre><code class="language-bash">node 01-event-loop-lag.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, 10 nhân, Node 26.8.1 — số nhân CPU và giá trị %/ms cụ thể trên máy bạn sẽ khác):</p>
<div class="out">=== TASK 1: Event Loop Lag vs CPU% (Lesson 5.1) ===
Host CPU cores: 10 (also showing 4-core VPS equivalent)
idle               | 1-core=  1.9% | all-10c= 0.2% | 4c-VPS= 0.5% | p50=  1.3ms | p99=  1.5ms | max=  1.8ms
block 40ms/tick    | 1-core= 89.1% | all-10c= 8.9% | 4c-VPS=22.3% | p50=  1.3ms | p99= 41.2ms | max= 41.2ms
block 120ms/tick   | 1-core= 94.6% | all-10c= 9.5% | 4c-VPS=23.6% | p50=  1.3ms | p99=121.1ms | max=121.1ms

Collector check  | spikeP99=87.4ms -&gt; afterResetP99=12.6ms | promP99=0.000001s | resetWorks=true | unitsInSeconds=true
Auth key check   | hashes=4 | len=64 | loopLagP99=3.7ms | nonBlocking=true
Readiness check  | lag=5ms-&gt;true | lag=150ms-&gt;false | ok=true

TASK 1 AUDIT : PASS</div>
<p>Thấy rõ khác biệt chưa: chỉ đổi <code>pbkdf2Sync</code> sang <code>crypto.pbkdf2</code> bất đồng bộ là <code>loopLagP99</code> tụt thẳng từ <code>121.5ms</code> xuống <code>3.7ms</code>, còn <code>h.reset()</code> giúp <code>afterResetP99</code> hồi phục ngay sau đợt chặn 80 ms.</p>
<p><strong>Đạt khi:</strong> <code>01-event-loop-lag.mjs</code> thoát mã <code>0</code> với <code>resetWorks=true</code>, <code>unitsInSeconds=true</code>, <code>nonBlocking=true</code>, dòng <code>Readiness check ... ok=true</code> và <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 2 — Đo 5 con số bộ nhớ, chặn rò <code>Map</code> và vá bẫy hạn mức container 512M (Bài 5.2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Bài 5.2</a> chứng minh ba sự thật trái trực giác: RSS không tụt sau GC (nó là mốc nước cao nhất), <code>Buffer.allocUnsafe</code> làm tăng <code>external</code>/<code>arrayBuffers</code> ngay nhưng <code>rss</code> chỉ vọt khi chạm vào trang nhớ (<code>fill()</code>), và V8 không tự biết hạn mức RAM container trừ khi bạn đặt <code>--max-old-space-size</code> khoảng 75% hạn mức. Ngoài ra, một <code>Map</code> cấp module không có trần là nguồn rò rỉ heap JS phổ biến nhất trong ứng dụng Express thật.</p>
<p><strong>Việc cần sửa:</strong></p>
<ol>
  <li>Trong <code>lib/runtime-metrics.mjs</code> → <code>BoundedProfileCache.set(key, value)</code>: nếu <code>key</code> đã có thì xoá trước để làm mới thứ tự vừa dùng; trong khi <code>this.map.size &gt;= this.maxEntries</code> thì xoá khoá cũ nhất (<code>this.map.keys().next().value</code>), rồi mới chèn vào.</li>
  <li>Trong <code>lib/runtime-metrics.mjs</code> → <code>evaluateMemoryAlerts({ rssBytes, containerLimitBytes, heapFloorHistoryMb })</code>: tính <code>rssOomRisk = rssBytes / containerLimitBytes &gt; 0.85</code>; đặt <code>jsLeakSuspected = true</code> khi <code>heapFloorHistoryMb</code> có ít nhất 4 mốc, mức tăng ròng (<code>last - first</code>) từ <code>20</code> MB trở lên và tối thiểu 75% bước liên tiếp đi lên (để răng cưa đáy phẳng không báo động giả).</li>
  <li>Trong <code>configs/docker-compose.backend.yml</code>: thêm <code>NODE_OPTIONS: "--max-old-space-size=384"</code> (~75% của <code>512M</code>) vào mục <code>labflow_backend.environment</code>.</li>
</ol>
<p><strong>Lệnh chạy kiểm tra</strong> (lưu ý: cờ <code>--expose-gc</code> chỉ dùng trong thí nghiệm đo này; <em>tuyệt đối không</em> gọi <code>global.gc()</code> trên production):</p>
<pre><code class="language-bash">node --expose-gc 02-memory-anatomy.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1 — mức RSS/heap ban đầu trên máy bạn sẽ chênh vài MB, nhưng cú nhảy <code>+80MB</code> sau <code>fill(1)</code> và các cờ kiểm tra phải khớp):</p>
<div class="out">=== TASK 2: RSS, Heap, External &amp; Container Cap (Lesson 5.2) ===
1. startup             | rss=  44.6MB | heapTotal=  6.9MB | heapUsed=  4.5MB | external=  2.3MB | arrayBuf=  0.1MB
2. +350k JS objects    | rss=  99.0MB | heapTotal= 53.8MB | heapUsed= 52.1MB | external=  2.3MB | arrayBuf=  0.1MB
3. after GC            | rss=  97.0MB | heapTotal= 24.6MB | heapUsed=  4.5MB | external=  2.3MB | arrayBuf=  0.1MB
4. allocUnsafe 80MB    | rss=  97.1MB | heapTotal= 24.6MB | heapUsed=  4.5MB | external= 82.3MB | arrayBuf= 80.1MB
5. after buf.fill(1)   | rss= 177.1MB | heapTotal= 24.6MB | heapUsed=  4.5MB | external= 82.3MB | arrayBuf= 80.1MB

Findings check   | heapRecovered=true | rssDeltaAfterAlloc=0.0MB | rssDeltaAfterFill=80.0MB
Cache cap check  | size=200/200 | oldestEvicted=true | newestKept=true | ok=true
Alert rules      | highRss(460/512)=true | jsLeak=true | healthyOom=false | healthyLeak=false | ok=true
Compose 512M cap | NODE_OPTIONS_old_space=384MB (target ~384MB = 75% of 512M) | ok=true

TASK 2 AUDIT : PASS</div>
<p>Đọc kỹ năm dòng đo: <code>heapUsed</code> đi <code>4.5 → 52.1 → 4.5 MB</code> (hồi phục hoàn toàn), trong khi <code>rss</code> vẫn nằm ở <code>97.0 MB</code>; tiếp theo <code>allocUnsafe(80MB)</code> đẩy <code>external</code> lên <code>82.3 MB</code> còn <code>rss</code> gần như đứng yên (<code>+0.1 MB</code>); cuối cùng <code>buf.fill(1)</code> làm <code>rss</code> nhảy đúng <code>+80.0 MB</code> tức thì mà không hề cấp phát thêm byte nào!</p>
<p><strong>Đạt khi:</strong> <code>node --expose-gc 02-memory-anatomy.mjs</code> thoát mã <code>0</code> với <code>heapRecovered=true</code>, <code>size=200/200</code>, <code>Alert rules ... ok=true</code>, <code>NODE_OPTIONS_old_space=384MB</code> và <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 3 — Bắt cú dừng GC minor và major bằng <code>PerformanceObserver</code> &amp; <code>--trace-gc</code> (Bài 5.3)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-3-thu-gom-rac">Bài 5.3</a> giải thích vì sao tạo rác sống ngắn gần như miễn phí (scavenge tốn theo <em>số kẻ sống sót</em>), còn giữ object sống lâu trên old space sẽ sinh các cú dừng mark-sweep rơi thẳng vào HTTP p99 và độ trễ vòng lặp. Nếu chọn ô histogram quá thô như <code>[0.1, 1, 5]</code> thì toàn bộ cú dừng 1–50 ms sẽ bị che khuất.</p>
<p><strong>Việc cần sửa trong <code>lib/runtime-metrics.mjs</code>:</strong></p>
<ol>
  <li>Đặt <code>GC_DURATION_BUCKETS</code> bằng đúng 7 ô của Bài 5.3: <code>[0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25]</code>.</li>
  <li>Hoàn thiện <code>gcKindLabel(kind)</code> bằng đối tượng <code>constants</code> từ <code>node:perf_hooks</code>: ánh xạ <code>NODE_PERFORMANCE_GC_MINOR</code> (và <code>NODE_PERFORMANCE_GC_MINOR_MARK_SWEEP</code>) → <code>&#39;minor&#39;</code>, <code>NODE_PERFORMANCE_GC_MAJOR</code> → <code>&#39;major&#39;</code>, <code>NODE_PERFORMANCE_GC_INCREMENTAL</code> → <code>&#39;incremental&#39;</code>, và <code>NODE_PERFORMANCE_GC_WEAKCB</code> → <code>&#39;weakcb&#39;</code>.</li>
  <li>Trong <code>attachGcObserver(registry)</code>: khởi tạo <code>new PerformanceObserver(...)</code> gọi <code>observe({ entryTypes: [&#39;gc&#39;] })</code>; với mỗi mục ghi nhận, ánh xạ <code>e.detail?.kind ?? e.kind</code>, gọi <code>gcHist.observe({ kind: label }, e.duration / 1000)</code> (đổi ms sang giây!), cập nhật <code>stats</code> (<code>totalCount</code>, <code>minorCount</code>, <code>majorCount</code>, <code>incrementalCount</code>, <code>totalPauseMs</code>, <code>maxMajorMs</code>), và gọi <code>obs.disconnect()</code> trong <code>stop()</code>.</li>
</ol>
<p><strong>Chạy cả script observer lẫn cờ <code>--trace-gc</code> có sẵn của Node để đối chiếu hai góc nhìn:</strong></p>
<pre><code class="language-bash">node 03-gc-pauses.mjs
node --trace-gc 03-gc-pauses.mjs | grep -E "Scavenge|Mark-Compact" | tail -n 8</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1 — số lượt GC và ms dừng cụ thể trên máy bạn sẽ thay đổi theo V8, nhưng tổng thời gian dừng và <code>lagP99</code> ở pha B giữ object sống luôn tăng rõ so với pha A):</p>
<div class="out">=== TASK 3: Garbage Collection Pauses (Lesson 5.3) ===
Config check     | buckets=[0.001,0.005,0.01,0.025,0.05,0.1,0.25] | bucketsOk=true | kindMapOk=true
A. short-lived only      | total= 22 | minor= 22 | major= 0 | incr= 0 | pauseSum=   3.9ms | maxMajor=  0.0ms | lagP99=  2.4ms | retainedBatches=0
B. retaining live set    | total=  7 | minor=  5 | major= 1 | incr= 1 | pauseSum=  37.1ms | maxMajor=  3.9ms | lagP99= 17.2ms | retainedBatches=180

--- Prometheus GC histogram excerpt ---
# HELP nodejs_gc_duration_seconds Garbage collection duration by kind in seconds
# TYPE nodejs_gc_duration_seconds histogram
nodejs_gc_duration_seconds_bucket{kind="minor",le="0.005"} 3
nodejs_gc_duration_seconds_bucket{kind="minor",le="0.025"} 5
nodejs_gc_duration_seconds_sum{kind="minor"} 0.03314395892620087
nodejs_gc_duration_seconds_count{kind="minor"} 5
nodejs_gc_duration_seconds_bucket{kind="incremental",le="0.005"} 1
nodejs_gc_duration_seconds_bucket{kind="incremental",le="0.025"} 1
nodejs_gc_duration_seconds_sum{kind="incremental"} 0.00012825000286102294
nodejs_gc_duration_seconds_count{kind="incremental"} 1
nodejs_gc_duration_seconds_bucket{kind="major",le="0.005"} 1
nodejs_gc_duration_seconds_bucket{kind="major",le="0.025"} 1

Observer check   | shortMinor=22 | retainedMajor=1 | promHasMinor=true | promHasMajorOrIncr=true | observedBoth=true

TASK 3 AUDIT : PASS</div>
<p>Và dòng <code>--trace-gc</code> thật từ V8 cho thấy các lượt <code>Scavenge</code> siêu nhanh (~0,1–0,3 ms) chuyển sang <code>Incremental Mark-Compact</code> và những lượt quét nhiều mili-giây ngay khi phần dữ liệu sống phình lên:</p>
<div class="out">[33294:0x76f940c000]       30 ms: Scavenge 5.3 (6.4) -&gt; 4.8 (7.1) MB, pooled: 0.0 MB, 0.32 / 0.00 ms (average mu = 1.000, current mu = 1.000) allocation failure; 
[33294:0x76f940c000]       31 ms: Scavenge 5.3 (7.4) -&gt; 5.2 (7.9) MB, pooled: 0.0 MB, 0.28 / 0.00 ms (average mu = 1.000, current mu = 1.000) allocation failure; 
…
[33294:0x76f940c000]      149 ms: Incremental Mark-Compact 19.8 (28.9) -&gt; 19.1 (28.9) MB, pooled: 0.0 MB, 1.34 / 0.00 ms (+ 4.2 ms in 201 steps since start of marking, biggest step 0.1 ms, walltime since start of marking 10 ms) (average mu = 0.964, current mu = 0.964) finalize incremental marking via task; GC in old space requested
[33294:0x76f940c000]      161 ms: Scavenge 34.5 (36.4) -&gt; 32.8 (49.9) MB, pooled: 0.0 MB, 4.75 / 0.00 ms (average mu = 0.964, current mu = 0.964) allocation failure; 
[33294:0x76f940c000]      167 ms: Scavenge 35.1 (52.1) -&gt; 34.6 (65.4) MB, pooled: 0.0 MB, 5.16 / 0.00 ms (average mu = 0.964, current mu = 0.964) allocation failure; 
[33294:0x76f940c000]      189 ms: Scavenge 62.7 (80.1) -&gt; 59.1 (90.6) MB, pooled: 0.0 MB, 8.95 / 0.00 ms (average mu = 0.964, current mu = 0.964) allocation failure; </div>
<p><strong>Đạt khi:</strong> <code>03-gc-pauses.mjs</code> thoát mã <code>0</code> với <code>bucketsOk=true</code>, <code>kindMapOk=true</code>, <code>observedBoth=true</code>, có các ô histogram Prometheus cho <code>minor</code> và <code>major</code>/<code>incremental</code>, và <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 4 (Sửa sự cố) — Vạch trần cạn bể kết nối CSDL, tính ngân sách bể và chặn rò rỉ handle (Bài 5.4)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-4-be-va-handle">Bài 5.4</a> chỉ ra bẫy kinh điển: cạn bể kết nối tạo triệu chứng giống hệt "CSDL chậm" (vòng lặp sự kiện nhàn rỗi, CPU thấp, độ trễ request cao). Thiếu gauge <code>waiting</code> và <code>pool_timeout</code> hỏng nhanh, bạn sẽ mất hàng giờ tối ưu truy vấn oan. Đồng thời, số lượng <code>nodejs_active_handles_total</code> tăng đơn điệu là máy dò rò rỉ rẻ nhất của Node.js.</p>
<p>Chạy bản khởi đầu hỏng trước để thấy điểm mù (không ghi nhận <code>waiting</code> + để lọt <code>10</code> handle timer):</p>
<pre><code class="language-bash">node 04-pool-and-handles.mjs</code></pre>
<div class="out">=== TASK 4: Connection Pool Saturation &amp; Handle Leaks (Lesson 5.4) ===
Pool burst (24/9)| succeeded=24 | timeouts=0 | peakWaiting=0 | gaugeWaitingPeak=0 | waitHistCount=0 | loopLagP99=1.5ms | ok=false
Pool budget      | safeCase=0/100(headroom=0,safe=false) | overCase=0/100(safe=false) | ok=false
Compose pool cfg | connection_limit=20 &amp; pool_timeout=10 &amp; -c max_connections=100 | ok=false
Handle leak test | before=0 | during=10 | afterStop=10 | leakedDelta=10 | ok=false

TASK 4 AUDIT : FAIL</div>
<p><strong>Việc cần sửa:</strong></p>
<ol>
  <li>Trong <code>lib/runtime-metrics.mjs</code> → <code>InstrumentedDbPool</code>: xuất thêm <code>{ state: &#39;waiting&#39; }</code> trong <code>_syncGauges()</code>; ghi <code>0</code> vào <code>this.waitHist</code> khi lấy kết nối ngay; khi bể đầy thì cập nhật <code>peakWaiting</code>, hẹn giờ <code>this.poolTimeoutMs</code> (nếu quá hạn thì gỡ khỏi hàng đợi, tăng <code>this.timeouts</code>, cập nhật gauge và reject <code>new Error(&#39;POOL_TIMEOUT&#39;)</code>), còn khi được cấp kết nối thì huỷ hẹn giờ và ghi số giây đã chờ vào <code>this.waitHist</code>.</li>
  <li>Trong <code>lib/runtime-metrics.mjs</code> → <code>calculatePoolBudget(...)</code>: tính <code>totalNeeded = backendInstances * perBackendLimit + frontendLimit + workerLimit</code>, <code>headroom = pgMaxConnections - totalNeeded</code>, và <code>safe = totalNeeded &lt;= Math.floor(pgMaxConnections * 0.85)</code>.</li>
  <li>Trong <code>lib/runtime-metrics.mjs</code> → <code>createHeartbeatSession(intervalMs)</code>: gọi <code>clearInterval(timer)</code> bên trong <code>stop()</code> để session kết thúc không để rò handle <code>Timeout</code>.</li>
  <li>Trong <code>configs/docker-compose.backend.yml</code>: thêm <code>?connection_limit=20&amp;pool_timeout=10</code> vào <code>DATABASE_URL</code>, và thêm cờ thật <code>- -c</code> / <code>- max_connections=100</code> trong <code>postgres.command</code> (không để trong dòng chú thích!).</li>
</ol>
<p><strong>Lệnh chạy kiểm tra:</strong></p>
<pre><code class="language-bash">node 04-pool-and-handles.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1 — <code>loopLagP99</code> có thể lệch 1–3 ms tuỳ máy):</p>
<div class="out">=== TASK 4: Connection Pool Saturation &amp; Handle Leaks (Lesson 5.4) ===
Pool burst (24/9)| succeeded=18 | timeouts=6 | peakWaiting=15 | gaugeWaitingPeak=15 | waitHistCount=18 | loopLagP99=1.4ms | ok=true
Pool budget      | safeCase=60/100(headroom=40,safe=true) | overCase=125/100(safe=false) | ok=true
Compose pool cfg | connection_limit=20 &amp; pool_timeout=10 &amp; -c max_connections=100 | ok=true
Handle leak test | before=0 | during=10 | afterStop=0 | leakedDelta=0 | ok=true

TASK 4 AUDIT : PASS</div>
<p>Nhìn chữ ký cực kỳ rõ nét đó: <code>loopLagP99=1.4ms</code> (vòng lặp sự kiện hoàn toàn rảnh!), vậy mà <code>peakWaiting=15</code> và <code>timeouts=6</code> đã hỏng nhanh thay vì treo vô hạn — còn <code>leakedDelta=0</code> chứng minh toàn bộ timer đã được dọn sạch. Đừng quên cái bể thứ hai trong Bài 5.4 — bể HTTP gửi đi của <code>fetch</code>/<code>undici</code> cho các lời gọi cổng AI (minh hoạ cú pháp tham khảo, không chạy trên máy soạn):</p>
<pre><code class="language-javascript">// Reference outbound HTTP pool cap for LLM gateway calls (Lesson 5.4 — undici)
import { Agent, setGlobalDispatcher } from 'undici';

setGlobalDispatcher(new Agent({
  connections: 32,
  connectTimeout: 5_000,
  headersTimeout: 25_000,   // below nginx 30s upstream timeout
  bodyTimeout: 25_000,
}));</code></pre>
<p><strong>Đạt khi:</strong> <code>04-pool-and-handles.mjs</code> thoát mã <code>0</code> với ba dòng <code>Pool burst</code>, <code>Pool budget</code>, <code>Compose pool cfg</code> đều <code>ok=true</code>, <code>leakedDelta=0</code> và <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 5 (Sửa sự cố) — Vá lỗi xoá counter khi init trùng, lỗi đè nhãn <code>version</code> và lượt quét đắt (Bài 5.5)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-5-bat-het-len">Bài 5.5</a> ghi nhận ba lỗi vận hành cực hay gặp ngay lúc bật bộ chỉ số mặc định: (1) gọi <code>registry.clear()</code> để né lỗi đăng ký trùng làm xoá sạch mọi counter về 0 và đánh lừa <code>rate()</code>; (2) đặt nhãn mặc định tên <code>version</code> làm ghi đè nhãn <code>version</code> trên <code>nodejs_version_info</code> (lỗi đo thật ngày <strong>12/11/2026</strong>); (3) đặt việc đồng bộ nặng trong callback <code>collect()</code> khiến chính lượt quét 15 giây một lần làm chậm server, trong khi <code>scrape_timeout &gt;= scrape_interval</code> gây chồng lượt quét hỏng.</p>
<p>Chạy bản khởi đầu hỏng trước để thấy cả bốn lỗi đang diễn ra:</p>
<pre><code class="language-bash">node 05-runtime-metrics-pack.mjs</code></pre>
<div class="out">=== TASK 5: Turn It All On &amp; Scrape Safety (Lesson 5.5) ===
Double-init guard| labflow_bookings_total=0 (expected 42) | ok=false
Version info line| nodejs_version_info{version="1.5.0",major="26",minor="8",patch="1",service="labflow_backend"} 1
Label collision  | realNodeVer=false | appVersion=false | ok=false
Scrape duration  | 60.13ms (limit &lt; 25ms) | ok=false
Required metrics | present=9/9 | missing=[]
prometheus.yml   | interval=15s | timeout=20s (timeout &lt; interval) | ok=false

TASK 5 AUDIT : FAIL</div>
<p>Nhìn dòng thứ 2 kìa: <code>nodejs_version_info{version="1.5.0",major="26",minor="8",patch="1",...}</code> — phiên bản Node biến mất sạch! Đồng thời <code>labflow_bookings_total</code> bị xoá từ <code>42</code> về <code>0</code> và mỗi lượt quét tốn tới <code>60.13ms</code>.</p>
<p><strong>Việc cần sửa:</strong></p>
<ol>
  <li>Trong <code>lib/runtime-metrics.mjs</code> → <code>registerDefaultRuntimeMetrics(...)</code>:
    <ul>
      <li>Thay <code>registry.clear()</code> bằng chốt chặn idempotent: nếu <code>registry.getMetric(&#39;process_start_time_seconds&#39;)</code> đã tồn tại thì lập tức <code>return { alreadyRegistered: true, stop() {} };</code>.</li>
      <li>Đổi <code>registry.setDefaultLabels({ service, version: appVersion })</code> thành <code>{ service, app_version: appVersion }</code>.</li>
      <li>Xoá vòng lặp bận 60 ms bên trong callback <code>collect()</code> của <code>nodejs_eventloop_lag_p99_seconds</code>.</li>
    </ul>
  </li>
  <li>Trong <code>configs/prometheus.yml</code>: đổi <code>scrape_timeout: 20s</code> thành <code>scrape_timeout: 10s</code> để bảo đảm <code>scrape_timeout &lt; scrape_interval</code> (<code>10s &lt; 15s</code>).</li>
</ol>
<p><strong>Lệnh chạy kiểm tra:</strong></p>
<pre><code class="language-bash">node 05-runtime-metrics-pack.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1 — giá trị <code>version="v..."</code> và thời lượng quét dưới 1 ms sẽ ứng với bản Node và CPU của bạn):</p>
<div class="out">=== TASK 5: Turn It All On &amp; Scrape Safety (Lesson 5.5) ===
Double-init guard| labflow_bookings_total=42 (expected 42) | ok=true
Version info line| nodejs_version_info{version="v26.8.1",major="26",minor="8",patch="1",service="labflow_backend",app_version="1.5.0"} 1
Label collision  | realNodeVer=true | appVersion=true | ok=true
Scrape duration  | 0.81ms (limit &lt; 25ms) | ok=true
Required metrics | present=9/9 | missing=[]
prometheus.yml   | interval=15s | timeout=10s (timeout &lt; interval) | ok=true

TASK 5 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>05-runtime-metrics-pack.mjs</code> thoát mã <code>0</code> với <code>labflow_bookings_total=42</code>, <code>realNodeVer=true</code>, <code>appVersion=true</code>, <code>scrapeMs &lt; 25ms</code>, <code>interval=15s | timeout=10s</code> và <code>TASK 5 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 6 — Dựng bộ phân loại sự cố runtime, điền phiếu PromQL và <code>curl</code> thật <code>/metrics</code> (Tổng hợp 5.1–5.5)</h4>
<p><strong>Vì sao làm bước này:</strong> Chỉ số trên bảng theo dõi chỉ có giá trị khi bạn nhìn lướt năm giây là khoanh vùng được đúng nguyên nhân gốc và tự kiểm chứng được văn bản Prometheus thật phát ra qua HTTP.</p>
<p><strong>Phần A — Việc cần sửa:</strong></p>
<ol>
  <li>Trong <code>lib/runtime-metrics.mjs</code> → <code>diagnoseRuntimeSnapshot(s)</code>: tính <code>oomImminent = s.rssRatio &gt; 0.85</code> và <code>handleLeakSuspected = s.activeHandlesDelta &gt; 0</code>, rồi phân loại bốn chữ ký sự cố kinh điển của Chương 5:
    <ul>
      <li><code>&#39;DB_POOL_STARVATION&#39;</code> khi <code>s.elLagP99Ms &lt; 20 &amp;&amp; s.poolBusy &gt;= s.poolSize &amp;&amp; s.poolWaiting &gt; 0</code></li>
      <li><code>&#39;JS_HEAP_LEAK_AND_GC&#39;</code> khi <code>s.heapFloorTrendMbPerHr &gt;= 10 &amp;&amp; s.majorGcPerMin &gt;= 10</code></li>
      <li><code>&#39;NATIVE_BUFFER_LEAK&#39;</code> khi <code>s.heapFloorTrendMbPerHr &lt; 5 &amp;&amp; s.externalDeltaMb &gt;= 50</code></li>
      <li><code>&#39;EVENT_LOOP_BLOCK&#39;</code> khi <code>s.elLagP99Ms &gt;= 50 &amp;&amp; s.majorGcPerMin &lt; 10</code></li>
      <li>còn lại trả <code>&#39;HEALTHY&#39;</code>.</li>
    </ul>
  </li>
  <li>Điền đủ chín dòng trong <code>chan-doan-runtime.md</code> (chấp nhận giải thích tiếng Việt hoặc tiếng Anh), trong đó có đúng ba câu truy vấn PromQL chuẩn của Bài 5.3 và 5.5:
    <ul>
      <li><code>sum(rate(nodejs_gc_duration_seconds_sum[5m]))</code></li>
      <li><code>rate(nodejs_gc_duration_seconds_count{kind="major"}[5m])</code></li>
      <li><code>time() - process_start_time_seconds</code></li>
    </ul>
  </li>
</ol>
<p><strong>Chạy kiểm tra Phần A:</strong></p>
<pre><code class="language-bash">node 06-incident-triage-and-audit.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 6A: Runtime Incident Triage &amp; PromQL Audit ===
[OK]   Case 1: pbkdf2Sync blocking 1 core on 4-core VPS -&gt; got=EVENT_LOOP_BLOCK (oom=false, handleLeak=false)
[OK]   Case 2: Unbounded Map cache + surging major GC + near OOM -&gt; got=JS_HEAP_LEAK_AND_GC (oom=true, handleLeak=false)
[OK]   Case 3: Sharp/upload Buffer leak (RSS rises, heapUsed flat) -&gt; got=NATIVE_BUFFER_LEAK (oom=true, handleLeak=false)
[OK]   Case 4: 9-conn DB pool starved + leaked setInterval handles -&gt; got=DB_POOL_STARVATION (oom=false, handleLeak=true)

--- Worksheet chan-doan-runtime.md audit ---
[OK]   why_cpu_25_percent_means_frozen: JavaScript chạy trên 1 luồng duy nhất; khi 1 nhân bão hoà 100% trên VPS 
[OK]   why_eventloop_lag_needs_reset_and_p99: Phải gọi h.reset() sau mỗi lượt quét để histogram không tích luỹ đỉnh cũ
[OK]   why_rss_never_drops_after_gc: V8 không trả ngay các trang bộ nhớ đã giải phóng về cho hệ điều hành nên
[OK]   why_alloc_unsafe_vs_fill_differs: Buffer.allocUnsafe chỉ đặt trước không gian địa chỉ nên external tăng ng
[OK]   why_raising_max_old_space_hurts_gc_leak: Chi phí major GC tỉ lệ với số object còn sống bị giữ lại; nâng --max-old
[OK]   promql_gc_wall_time_fraction: sum(rate(nodejs_gc_duration_seconds_sum[5m]))
[OK]   promql_major_gc_rate: rate(nodejs_gc_duration_seconds_count{kind="major"}[5m])
[OK]   promql_uptime_seconds: time() - process_start_time_seconds
[OK]   why_version_default_label_breaks_info: Nhãn mặc định gắn vào mọi chỉ số sẽ ghi đè nhãn version của nodejs_versi

Summary: triageOk=true | worksheet=9/9
TASK 6A AUDIT : PASS</div>
<p><strong>Phần B — Bật server runtime thật trên <code>127.0.0.1:19545</code> và <code>curl</code> cả hai endpoint</strong> (server tự đóng sạch sau 2,5–4 giây nên không để tiến trình chạy ngầm nào sót lại):</p>
<pre><code class="language-bash">TTL_MS=2500 node serve-runtime-metrics.mjs &amp;
sleep 0.5
curl -sS -i http://127.0.0.1:19545/health/ready
curl -sS http://127.0.0.1:19545/metrics | grep -E "^(# TYPE|nodejs_eventloop_lag_p99_seconds|process_resident_memory_bytes|nodejs_heap_size_used_bytes|nodejs_external_memory_bytes|process_open_fds|nodejs_active_handles_total|process_start_time_seconds|nodejs_version_info|labflow_http_requests_total)"
wait</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1 — các giá trị byte, số FD, mốc epoch và phiên bản Node sẽ khớp với máy của bạn):</p>
<div class="out">=== GET /health/ready ===
HTTP/1.1 200 OK
content-type: application/json
Date: Mon, 07 Dec 2026 03:23:15 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

{"status":"ready","eventLoopLagP99Ms":12.08}

=== GET /metrics (excerpt) ===
# TYPE labflow_http_requests_total counter
labflow_http_requests_total{route="/health/ready",code="200",service="labflow_backend",app_version="1.5.0"} 1
# TYPE nodejs_eventloop_lag_p99_seconds gauge
nodejs_eventloop_lag_p99_seconds{service="labflow_backend",app_version="1.5.0"} 0.012075
# TYPE process_resident_memory_bytes gauge
process_resident_memory_bytes{service="labflow_backend",app_version="1.5.0"} 56016896
# TYPE nodejs_heap_size_used_bytes gauge
nodejs_heap_size_used_bytes{service="labflow_backend",app_version="1.5.0"} 8875760
# TYPE nodejs_external_memory_bytes gauge
nodejs_external_memory_bytes{service="labflow_backend",app_version="1.5.0"} 4417818
# TYPE process_open_fds gauge
process_open_fds{service="labflow_backend",app_version="1.5.0"} 16
# TYPE nodejs_active_handles_total gauge
nodejs_active_handles_total{service="labflow_backend",app_version="1.5.0"} 3
# TYPE process_cpu_seconds_total counter
# TYPE process_start_time_seconds gauge
process_start_time_seconds{service="labflow_backend",app_version="1.5.0"} 1796613794
# TYPE nodejs_version_info gauge
nodejs_version_info{version="v26.8.1",major="26",minor="8",patch="1",service="labflow_backend",app_version="1.5.0"} 1
# TYPE nodejs_gc_duration_seconds histogram
LabFlow runtime metrics server listening on http://127.0.0.1:19545 (auto-closes in 2500ms)
Server closed cleanly.</div>
<p>Khi áp dụng vào một ứng dụng Express thật đã cài <code>prom-client</code>, toàn bộ bộ chỉ số runtime an toàn này gói gọn trong đúng một lời gọi có chốt chặn (chỉ minh hoạ cú pháp, không chạy trên máy soạn vì làn này không cài <code>prom-client</code>):</p>
<pre><code class="language-javascript">// Reference mapping for production with prom-client (not run on authoring machine — no prom-client installed)
import { collectDefaultMetrics, register } from 'prom-client';

if (!register.getSingleMetric('process_cpu_user_seconds_total')) {
  collectDefaultMetrics({
    gcDurationBuckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25],
    labels: { service: 'labflow_backend', app_version: process.env.APP_VERSION ?? 'dev' },
  });
}</code></pre>
<p><strong>Đạt khi:</strong> <code>06-incident-triage-and-audit.mjs</code> in <code>TASK 6A AUDIT : PASS</code> (9/9 mục phiếu đạt) VÀ <code>curl</code> thật nhận <code>200 OK</code> ở <code>/health/ready</code> cùng văn bản Prometheus 0.0.4 có đủ cả Node <code>version</code> lẫn <code>app_version="1.5.0"</code> ở <code>/metrics</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — nâng <code>--max-old-space-size</code> khi thời gian major GC tăng lại làm sự cố tệ hơn.</strong> Thời gian major GC tăng là <em>triệu chứng</em> của việc tập object sống đang phình lên (ví dụ <code>Map</code> cache không có trần), bởi chi phí mark-sweep tỉ lệ với số kẻ sống sót. Nâng trần heap chỉ trì hoãn cú giết OOM trong khi ép mọi lần major GC kế tiếp phải quét qua một cái heap to hơn — khiến cú đóng băng dài hơn rồi sập đau hơn. Hãy đọc thời gian major GC như mũi tên trỏ về đáy răng cưa của <code>nodejs_heap_size_used_bytes</code> rồi tìm thứ đang giữ tham chiếu.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — gọi <code>registry.clear()</code> để né lỗi đăng ký trùng lại âm thầm đưa mọi counter về 0.</strong> Khi bài test hoặc cơ chế nạp nóng import file chỉ số hai lần, gọi <code>registry.clear()</code> giúp hết lỗi ngay — nhưng kéo toàn bộ counter về <code>0</code> khiến <code>rate()</code> hiểu nhầm thành khởi động lại và tạo điểm mù cho cảnh báo tỉ lệ lỗi. Hãy chặn bằng <code>registry.getMetric(...)</code> (hoặc <code>register.getSingleMetric(...)</code> trong <code>prom-client</code>) rồi bỏ qua thay vì xoá.</p>
</div>
<ul>
  <li><strong>Triệu chứng:</strong> <code>nodejs_eventloop_lag_seconds{quantile="0.99"}</code> kẹt mãi ở <code>0.18s</code> dù tải đã hạ hàng giờ, hoặc ra số khổng lồ như <code>90570751</code> thay vì <code>0.09057</code>. <strong>Nguyên nhân:</strong> quên gọi <code>h.reset()</code> trong <code>collect()</code> (histogram tích luỹ từ lúc khởi động) hoặc quên chia nano-giây cho <code>1e9</code>. <strong>Cách sửa:</strong> chia <code>1e9</code> cho đơn vị giây chuẩn Prometheus và gọi <code>h.reset()</code> ngay sau khi đọc phân vị.</li>
  <li><strong>Triệu chứng:</strong> Cảnh báo bộ nhớ kêu mỗi sáng dù app vẫn chạy khoẻ vì bạn đặt ngưỡng "RSS cao hơn hôm qua". <strong>Nguyên nhân:</strong> V8 không trả ngay trang nhớ đã giải phóng cho hệ điều hành nên RSS là mốc nước cao nhất tăng đơn điệu. <strong>Cách sửa:</strong> cảnh báo OOM theo <code>rss / hạn_mức_container &gt; 0,85</code> và cảnh báo rò rỉ JS theo độ dốc <em>đáy răng cưa</em> của <code>heapUsed</code> qua nhiều giờ.</li>
  <li><strong>Triệu chứng:</strong> Request mất 4 giây, lag vòng lặp 1 ms, CPU 4%, bạn mất hai tiếng thêm chỉ mục Postgres mà chẳng cải thiện gì. <strong>Nguyên nhân:</strong> cạn bể kết nối CSDL (mặc định <code>num_cpus × 2 + 1 = 9</code>) trong khi bản thân Postgres đang rảnh. <strong>Cách sửa:</strong> đo <code>db_pool_connections{state="waiting"}</code> và <code>db_pool_wait_seconds</code>, đặt rõ <code>connection_limit</code> + <code>pool_timeout</code>, và tính ngân sách tổng kết nối dưới cờ <code>max_connections</code> đặt tường minh của Postgres.</li>
  <li><strong>Triệu chứng:</strong> Chạy <code>node 02-memory-anatomy.mjs</code> thoát với mã 2 và báo thiếu <code>--expose-gc</code>. <strong>Nguyên nhân:</strong> Node.js tắt sẵn <code>global.gc</code> mặc định (và trên production phải luôn giữ tắt). <strong>Cách sửa:</strong> chạy Nhiệm vụ 2 bằng lệnh <code>node --expose-gc 02-memory-anatomy.mjs</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details class="tu-kiem"><summary>Gợi ý 1 — Hướng nghĩ cốt lõi cho Nhiệm vụ 1–6</summary>
  <p>Gắn từng nhiệm vụ với một quy luật bất biến của Chương 5: (1) Độ trễ vòng lặp đo bằng <em>nano-giây</em> và tích luỹ mãi cho tới khi <code>reset()</code>; hàm crypto đồng bộ chặn luồng chính, còn <code>crypto.pbkdf2</code> bất đồng bộ chạy trên bể luồng libuv. (2) <code>Map</code> của JavaScript giữ đúng thứ tự chèn, nên xoá rồi chèn lại sẽ làm mới thứ tự LRU và <code>map.keys().next().value</code> luôn là khoá cũ nhất. (3) <code>PerformanceObserver([&#39;gc&#39;])</code> trả <code>entry.duration</code> theo <em>mili-giây</em> và mã loại qua <code>constants.NODE_PERFORMANCE_GC_*</code>. (4) Người chờ bể kết nối cần cả <code>setTimeout</code> để hỏng nhanh lẫn <code>clearTimeout</code> khi được cấp kết nối. (5) Nhãn mặc định gắn lên mọi chỉ số, nên không bao giờ được đặt trùng tên nhãn sẵn có như <code>version</code> của <code>nodejs_version_info</code>.</p>
</details>
<details class="tu-kiem"><summary>Gợi ý 2 — API, cấu hình và PromQL cần kiểm kỹ</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> <code>h.percentile(99) / 1e9</code> + <code>h.reset()</code>; bọc <code>crypto.pbkdf2(secret, salt, 250000, 32, &#39;sha256&#39;, (err, buf) =&gt; ...)</code> trong <code>new Promise</code>; <code>return p99Ms &lt; thresholdMs</code>.</li>
    <li><strong>Nhiệm vụ 2:</strong> <code>configs/docker-compose.backend.yml</code> cần <code>NODE_OPTIONS: "--max-old-space-size=384"</code>. Trong <code>evaluateMemoryAlerts</code>, kiểm <code>rssRatio &gt; 0.85</code> và đếm tỉ lệ bước tăng liên tiếp của <code>heapFloorHistoryMb</code> (<code>risingSteps / (len - 1) &gt;= 0.75</code> và <code>last - first &gt;= 20</code>).</li>
    <li><strong>Nhiệm vụ 3:</strong> <code>GC_DURATION_BUCKETS = [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25]</code>. Lưu ý trên Node 22–26, <code>NODE_PERFORMANCE_GC_MAJOR</code> mang giá trị <code>4</code> (không phải <code>2</code>), nên luôn so sánh với <code>constants.NODE_PERFORMANCE_GC_*</code> chứ không viết cứng số!</li>
    <li><strong>Nhiệm vụ 4:</strong> Trong <code>docker-compose.backend.yml</code>, thêm <code>?connection_limit=20&amp;pool_timeout=10</code> vào <code>DATABASE_URL</code> và thêm <code>- -c</code> cùng <code>- max_connections=100</code> dưới <code>postgres.command</code>. Trong <code>createHeartbeatSession</code>, gọi <code>clearInterval(timer)</code> bên trong <code>stop()</code>.</li>
    <li><strong>Nhiệm vụ 5 &amp; 6:</strong> Chặn bằng <code>if (registry.getMetric(&#39;process_start_time_seconds&#39;)) return { alreadyRegistered: true, stop() {} };</code>, đặt <code>{ service, app_version: appVersion }</code>, bỏ vòng lặp <code>while (Date.now() &lt; end)</code>, và đặt <code>scrape_timeout: 10s</code> trong <code>configs/prometheus.yml</code>.</li>
  </ul>
</details>
<details class="tu-kiem"><summary>Gợi ý 3 — Các đoạn lõi gần như hoàn chỉnh để ghép vào lib/runtime-metrics.mjs</summary>
<pre><code class="language-javascript">// Nhiệm vụ 1: pbkdf2 bất đồng bộ chạy trên luồng worker của libuv
export function verifyRoomKeyAsync(secret, salt) {
  return new Promise((resolve, reject) =&gt; {
    crypto.pbkdf2(secret, salt, 250000, 32, 'sha256', (err, key) =&gt; {
      if (err) reject(err);
      else resolve(key.toString('hex'));
    });
  });
}

// Nhiệm vụ 3: ánh xạ loại GC bằng constants (không viết cứng 1/2/4!)
export function gcKindLabel(kind) {
  if (kind === constants.NODE_PERFORMANCE_GC_MINOR || kind === constants.NODE_PERFORMANCE_GC_MINOR_MARK_SWEEP) return 'minor';
  if (kind === constants.NODE_PERFORMANCE_GC_MAJOR) return 'major';
  if (kind === constants.NODE_PERFORMANCE_GC_INCREMENTAL) return 'incremental';
  if (kind === constants.NODE_PERFORMANCE_GC_WEAKCB) return 'weakcb';
  return 'other';
}

// Nhiệm vụ 4: hàng đợi bể kết nối có timeout hỏng nhanh + histogram chờ
const waiter = {
  timer: null,
  grant: () =&gt; {
    if (waiter.timer) clearTimeout(waiter.timer);
    this.waitHist.observe(Number(process.hrtime.bigint() - startNs) / 1e9);
    resolve({ release: () =&gt; this._release() });
  },
};
waiter.timer = setTimeout(() =&gt; {
  const idx = this.waitQueue.indexOf(waiter);
  if (idx &gt;= 0) {
    this.waitQueue.splice(idx, 1);
    this.timeouts++;
    this._syncGauges();
    reject(new Error('POOL_TIMEOUT'));
  }
}, this.poolTimeoutMs);</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhiệm vụ 1 — Độ trễ vòng lặp &amp; mật mã bất đồng bộ</strong>: đổi sang giây, gọi <code>h.reset()</code>, <code>pbkdf2</code> async, readiness đọc lag</td><td>2</td><td><code>node 01-event-loop-lag.mjs</code> in <code>TASK 1 AUDIT : PASS</code> (<code>resetWorks=true</code>, <code>nonBlocking=true</code>)</td></tr>
    <tr><td><strong>Nhiệm vụ 2 — Giải phẫu bộ nhớ, chặn LRU &amp; trần 512M</strong>: cache có chặn, luật cảnh báo RSS/đáy heap, <code>--max-old-space-size=384</code></td><td>2</td><td><code>node --expose-gc 02-memory-anatomy.mjs</code> in <code>TASK 2 AUDIT : PASS</code></td></tr>
    <tr><td><strong>Nhiệm vụ 3 — Quan sát cú dừng GC &amp; 7 ô chuẩn</strong>: <code>PerformanceObserver([&#39;gc&#39;])</code>, ánh xạ hằng số, <code>nodejs_gc_duration_seconds</code></td><td>1.5</td><td><code>node 03-gc-pauses.mjs</code> in <code>TASK 3 AUDIT : PASS</code> + đối chiếu với <code>--trace-gc</code></td></tr>
    <tr><td><strong>Nhiệm vụ 4 — Bão hoà bể kết nối, ngân sách &amp; vá rò handle</strong>: gauge <code>waiting</code>, timeout hỏng nhanh, cờ Postgres, <code>clearInterval</code></td><td>2</td><td><code>node 04-pool-and-handles.mjs</code> in <code>TASK 4 AUDIT : PASS</code> (<code>leakedDelta=0</code>)</td></tr>
    <tr><td><strong>Nhiệm vụ 5 — Gói runtime an toàn &amp; cấu hình quét</strong>: chốt chặn init trùng, <code>app_version</code>, <code>collect()</code> nhanh, <code>scrape_timeout &lt; scrape_interval</code></td><td>1.5</td><td><code>node 05-runtime-metrics-pack.mjs</code> in <code>TASK 5 AUDIT : PASS</code> (counter giữ nguyên <code>42</code>, quét &lt; 25 ms)</td></tr>
    <tr><td><strong>Nhiệm vụ 6 — Phân loại sự cố, phiếu PromQL &amp; <code>/metrics</code> thật</strong>: đủ 4 ca, 9/9 dòng phiếu, <code>curl</code> thật cổng 19545</td><td>1</td><td><code>node 06-incident-triage-and-audit.mjs</code> in <code>TASK 6A AUDIT : PASS</code> + <code>200 OK</code> thật từ <code>serve-runtime-metrics.mjs</code></td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 6 script kiểm thử đều PASS mà không sửa bất kỳ tệp runner nào</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details class="tu-kiem"><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>Vì sao từng quyết định kỹ thuật được chọn:</strong></p>
<ul>
  <li><strong><code>h.reset()</code> + đơn vị giây trong <code>createEventLoopLagCollector</code>:</strong> quy ước Prometheus yêu cầu mọi thời lượng tính theo giây (<code>_seconds</code>), còn việc reset sau mỗi lượt quét biến <code>monitorEventLoopDelay</code> thành cửa sổ trượt hiện tại thay vì mốc đỉnh vĩnh viễn từ lúc khởi động.</li>
  <li><strong><code>crypto.pbkdf2</code> bất đồng bộ + readiness đọc lag:</strong> đẩy PBKDF2 sang bể luồng libuv giữ độ trễ vòng lặp chính chỉ khoảng 1–4 ms khi nhiều người đăng nhập cùng lúc, còn việc ràng <code>/health/ready</code> vào <code>p99Ms &lt; 100</code> ngăn load balancer tiếp tục đổ tải vào một worker đang đơ.</li>
  <li><strong><code>NODE_OPTIONS=--max-old-space-size=384</code> (~75% của 512 MB):</strong> chừa ~128 MB đệm cho vùng mã V8, Buffer native (<code>external</code>), ngăn xếp và phần phụ hệ điều hành để V8 thu gom quyết liệt trước khi chạm trần OOM cgroup Linux.</li>
  <li><strong><code>constants.NODE_PERFORMANCE_GC_*</code> + 7 ô:</strong> tránh số cứng thay đổi giữa các phiên bản Node và tập trung độ phân giải vào dải <code>1 ms–250 ms</code>, đúng nơi cả scavenge lẫn mark-sweep rơi vào.</li>
  <li><strong><code>db_pool_connections{state="waiting"}</code> + <code>pool_timeout</code> + <code>max_connections</code> tường minh:</strong> làm tình trạng xếp hàng bể kết nối hiện rõ ngay lập tức, biến treo vô hạn thành lỗi nhanh cảnh báo được, và bảo đảm tổng kết nối mọi dịch vụ nằm dưới 85% trần thật của Postgres.</li>
  <li><strong>Chốt chặn idempotent + <code>app_version</code> + <code>collect()</code> không chặn:</strong> bảo toàn counter đơn điệu qua các lần import trùng, giữ nguyên phiên bản Node trên <code>nodejs_version_info</code>, và giữ lượt quét dưới 1 ms thay vì làm chậm chính ứng dụng mỗi 15 giây.</li>
</ul>

<p><strong>1. Bản đầy đủ <code>lib/runtime-metrics.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow Node.js runtime metrics engine (Reference Solution — Tasks 1-6)
import crypto from 'node:crypto';
import fs from 'node:fs';
import { monitorEventLoopDelay, PerformanceObserver, constants } from 'node:perf_hooks';

export function escapeLabelValue(val) {
  return String(val)
    .replace(/&#92;&#92;/g, '&#92;&#92;&#92;&#92;')
    .replace(/&#92;n/g, '&#92;&#92;n')
    .replace(/"/g, '&#92;&#92;"');
}

function mergeLabels(defaultLabels, labels, extra) {
  return Object.assign({}, labels || {}, extra || {}, defaultLabels || {});
}

function formatLabels(obj) {
  const keys = Object.keys(obj);
  if (keys.length === 0) return '';
  const parts = [];
  for (const k of keys) {
    if (obj[k] !== undefined) {
      parts.push(k + '="' + escapeLabelValue(obj[k]) + '"');
    }
  }
  return parts.length ? '{' + parts.join(',') + '}' : '';
}

function seriesKey(labelNames, labels) {
  return labelNames.map((k) =&gt; k + '=' + String(labels?.[k] ?? '')).join('&#92;u0001');
}

export class Counter {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'counter';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.values = new Map();
  }
  inc(labels = {}, delta = 1) {
    if (typeof labels === 'number') { delta = labels; labels = {}; }
    if (delta &lt; 0) throw new RangeError('Counter cannot decrease');
    const k = seriesKey(this.labelNames, labels);
    const cur = this.values.get(k) || { labels: Object.assign({}, labels), value: 0 };
    cur.value += delta;
    this.values.set(k, cur);
  }
  get(labels = {}) {
    const k = seriesKey(this.labelNames, labels);
    return this.values.get(k)?.value ?? 0;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' counter'];
    for (const { labels, value } of this.values.values()) {
      lines.push(this.name + formatLabels(mergeLabels(defaultLabels, labels)) + ' ' + value);
    }
    return lines.join('&#92;n');
  }
}

export class Gauge {
  constructor({ name, help, labelNames = [], collect = null }) {
    this.type = 'gauge';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.collect = collect;
    this.values = new Map();
  }
  set(labels = {}, val = 0) {
    if (typeof labels === 'number') { val = labels; labels = {}; }
    const k = seriesKey(this.labelNames, labels);
    this.values.set(k, { labels: Object.assign({}, labels), value: val });
  }
  get(labels = {}) {
    const k = seriesKey(this.labelNames, labels);
    return this.values.get(k)?.value ?? 0;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' gauge'];
    for (const { labels, value } of this.values.values()) {
      lines.push(this.name + formatLabels(mergeLabels(defaultLabels, labels)) + ' ' + value);
    }
    return lines.join('&#92;n');
  }
}

export class Histogram {
  constructor({ name, help, labelNames = [], buckets = [0.005, 0.01, 0.05, 0.1, 0.5, 1] }) {
    this.type = 'histogram';
    this.name = name;
    this.help = help;
    this.labelNames = labelNames;
    this.buckets = [...buckets].sort((a, b) =&gt; a - b);
    this.series = new Map();
  }
  observe(labels = {}, value = 0) {
    if (typeof labels === 'number') { value = labels; labels = {}; }
    const k = seriesKey(this.labelNames, labels);
    let s = this.series.get(k);
    if (!s) {
      s = {
        labels: Object.assign({}, labels),
        counts: new Array(this.buckets.length).fill(0),
        sum: 0,
        count: 0,
      };
      this.series.set(k, s);
    }
    for (let i = 0; i &lt; this.buckets.length; i++) {
      if (value &lt;= this.buckets[i]) s.counts[i]++;
    }
    s.sum += value;
    s.count += 1;
  }
  getSeries(labels = {}) {
    return this.series.get(seriesKey(this.labelNames, labels)) || null;
  }
  toPrometheus(defaultLabels = {}) {
    const lines = ['# HELP ' + this.name + ' ' + this.help, '# TYPE ' + this.name + ' histogram'];
    for (const s of this.series.values()) {
      for (let i = 0; i &lt; this.buckets.length; i++) {
        lines.push(
          this.name + '_bucket' +
          formatLabels(mergeLabels(defaultLabels, s.labels, { le: String(this.buckets[i]) })) +
          ' ' + s.counts[i]
        );
      }
      lines.push(
        this.name + '_bucket' +
        formatLabels(mergeLabels(defaultLabels, s.labels, { le: '+Inf' })) +
        ' ' + s.count
      );
      lines.push(this.name + '_sum' + formatLabels(mergeLabels(defaultLabels, s.labels)) + ' ' + s.sum);
      lines.push(this.name + '_count' + formatLabels(mergeLabels(defaultLabels, s.labels)) + ' ' + s.count);
    }
    return lines.join('&#92;n');
  }
}

export class RuntimeRegistry {
  constructor() {
    this.metricsMap = new Map();
    this.defaultLabels = {};
  }
  setDefaultLabels(labels) {
    this.defaultLabels = Object.assign({}, labels);
  }
  register(metric) {
    if (this.metricsMap.has(metric.name)) {
      throw new Error('Duplicate metric registration: ' + metric.name);
    }
    this.metricsMap.set(metric.name, metric);
    return metric;
  }
  getMetric(name) {
    return this.metricsMap.get(name) || null;
  }
  clear() {
    this.metricsMap.clear();
  }
  metrics() {
    const blocks = [];
    for (const m of this.metricsMap.values()) {
      if (typeof m.collect === 'function') m.collect(m);
      blocks.push(m.toPrometheus(this.defaultLabels));
    }
    return blocks.join('&#92;n&#92;n') + '&#92;n';
  }
}

export function readOpenFds() {
  for (const dir of ['/proc/self/fd', '/dev/fd']) {
    try {
      return fs.readdirSync(dir).length;
    } catch {
      // try next path
    }
  }
  return process.getActiveResourcesInfo().length;
}

// =====================================================================
// TASK 1 (Lesson 5.1) — Event loop lag &amp; non-blocking crypto
// =====================================================================
export function createEventLoopLagCollector(registry, { resolutionMs = 10 } = {}) {
  const h = monitorEventLoopDelay({ resolution: resolutionMs });
  h.enable();

  const p99Dedicated = registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_p99_seconds',
      help: '99th percentile event loop delay in seconds',
    })
  );

  const lagGauge = registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_seconds',
      help: 'Event loop delay quantiles in seconds',
      labelNames: ['quantile'],
      collect(self) {
        const p50Sec = Number((h.percentile(50) / 1e9).toFixed(6));
        const p99Sec = Number((h.percentile(99) / 1e9).toFixed(6));
        const maxSec = Number((h.max / 1e9).toFixed(6));
        self.set({ quantile: '0.5' }, p50Sec);
        self.set({ quantile: '0.99' }, p99Sec);
        self.set({ quantile: '1' }, maxSec);
        p99Dedicated.set(p99Sec);
        h.reset();
      },
    })
  );

  return {
    histogram: h,
    gauge: lagGauge,
    sampleAndResetMs() {
      const snap = {
        p50Ms: h.percentile(50) / 1e6,
        p99Ms: h.percentile(99) / 1e6,
        maxMs: h.max / 1e6,
      };
      h.reset();
      return snap;
    },
    stop() {
      h.disable();
    },
  };
}

export function verifyRoomKeyAsync(secret, salt) {
  return new Promise((resolve, reject) =&gt; {
    crypto.pbkdf2(secret, salt, 250000, 32, 'sha256', (err, derivedKey) =&gt; {
      if (err) reject(err);
      else resolve(derivedKey.toString('hex'));
    });
  });
}

export function isEventLoopHealthy(p99Ms, thresholdMs = 100) {
  return p99Ms &lt; thresholdMs;
}

// =====================================================================
// TASK 2 (Lesson 5.2) — Memory anatomy, bounded cache &amp; OOM alert rules
// =====================================================================
export function snapshotMemoryMb() {
  const m = process.memoryUsage();
  const toMb = (b) =&gt; Number((b / 1048576).toFixed(2));
  return {
    rssMb: toMb(m.rss),
    heapTotalMb: toMb(m.heapTotal),
    heapUsedMb: toMb(m.heapUsed),
    externalMb: toMb(m.external),
    arrayBuffersMb: toMb(m.arrayBuffers),
  };
}

export class BoundedProfileCache {
  constructor(maxEntries = 200) {
    this.maxEntries = maxEntries;
    this.map = new Map();
  }
  set(key, value) {
    if (this.map.has(key)) {
      this.map.delete(key);
    }
    while (this.map.size &gt;= this.maxEntries) {
      const oldestKey = this.map.keys().next().value;
      this.map.delete(oldestKey);
    }
    this.map.set(key, value);
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  get size() {
    return this.map.size;
  }
}

export function evaluateMemoryAlerts({ rssBytes, containerLimitBytes, heapFloorHistoryMb }) {
  const rssRatio = Number((rssBytes / containerLimitBytes).toFixed(3));
  const rssOomRisk = rssRatio &gt; 0.85;

  let jsLeakSuspected = false;
  if (Array.isArray(heapFloorHistoryMb) &amp;&amp; heapFloorHistoryMb.length &gt;= 4) {
    const growth = heapFloorHistoryMb[heapFloorHistoryMb.length - 1] - heapFloorHistoryMb[0];
    let risingSteps = 0;
    const steps = heapFloorHistoryMb.length - 1;
    for (let i = 1; i &lt; heapFloorHistoryMb.length; i++) {
      if (heapFloorHistoryMb[i] &gt; heapFloorHistoryMb[i - 1]) risingSteps++;
    }
    jsLeakSuspected = growth &gt;= 20 &amp;&amp; risingSteps / steps &gt;= 0.75;
  }

  return {
    rssRatio,
    rssOomRisk,
    jsLeakSuspected,
  };
}

// =====================================================================
// TASK 3 (Lesson 5.3) — Garbage collection pauses &amp; histogram buckets
// =====================================================================
export const GC_DURATION_BUCKETS = [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25];

export function gcKindLabel(kind) {
  if (
    kind === constants.NODE_PERFORMANCE_GC_MINOR ||
    kind === constants.NODE_PERFORMANCE_GC_MINOR_MARK_SWEEP
  ) {
    return 'minor';
  }
  if (kind === constants.NODE_PERFORMANCE_GC_MAJOR) return 'major';
  if (kind === constants.NODE_PERFORMANCE_GC_INCREMENTAL) return 'incremental';
  if (kind === constants.NODE_PERFORMANCE_GC_WEAKCB) return 'weakcb';
  return 'other';
}

export function attachGcObserver(registry) {
  const gcHist = registry.register(
    new Histogram({
      name: 'nodejs_gc_duration_seconds',
      help: 'Garbage collection duration by kind in seconds',
      labelNames: ['kind'],
      buckets: GC_DURATION_BUCKETS,
    })
  );

  const stats = {
    totalCount: 0,
    minorCount: 0,
    majorCount: 0,
    incrementalCount: 0,
    totalPauseMs: 0,
    maxMajorMs: 0,
  };

  const obs = new PerformanceObserver((list) =&gt; {
    for (const e of list.getEntries()) {
      const label = gcKindLabel(e.detail?.kind ?? e.kind);
      gcHist.observe({ kind: label }, e.duration / 1000);
      stats.totalCount++;
      stats.totalPauseMs += e.duration;
      if (label === 'minor') stats.minorCount++;
      else if (label === 'major') {
        stats.majorCount++;
        if (e.duration &gt; stats.maxMajorMs) stats.maxMajorMs = e.duration;
      } else if (label === 'incremental') {
        stats.incrementalCount++;
      }
    }
  });
  obs.observe({ entryTypes: ['gc'] });

  return {
    histogram: gcHist,
    getStats() {
      return Object.assign({}, stats);
    },
    stop() {
      obs.disconnect();
    },
  };
}

// =====================================================================
// TASK 4 (Lesson 5.4) — Connection pool saturation &amp; handle leak fix
// =====================================================================
export class InstrumentedDbPool {
  constructor(registry, { size = 9, poolTimeoutMs = 200 } = {}) {
    this.size = size;
    this.poolTimeoutMs = poolTimeoutMs;
    this.busy = 0;
    this.waitQueue = [];
    this.peakWaiting = 0;
    this.timeouts = 0;

    this.poolGauge = registry.register(
      new Gauge({
        name: 'db_pool_connections',
        help: 'Database connection pool state',
        labelNames: ['state'],
      })
    );
    this.waitHist = registry.register(
      new Histogram({
        name: 'db_pool_wait_seconds',
        help: 'Time a query waited for a free connection in seconds',
        buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
      })
    );
    this._syncGauges();
  }

  _syncGauges() {
    this.poolGauge.set({ state: 'busy' }, this.busy);
    this.poolGauge.set({ state: 'idle' }, this.size - this.busy);
    this.poolGauge.set({ state: 'waiting' }, this.waitQueue.length);
  }

  acquire() {
    const startNs = process.hrtime.bigint();
    if (this.busy &lt; this.size) {
      this.busy++;
      this._syncGauges();
      this.waitHist.observe(0);
      return Promise.resolve({ release: () =&gt; this._release() });
    }

    return new Promise((resolve, reject) =&gt; {
      const waiter = {
        timer: null,
        grant: () =&gt; {
          if (waiter.timer) clearTimeout(waiter.timer);
          const waitedSec = Number(process.hrtime.bigint() - startNs) / 1e9;
          this.waitHist.observe(waitedSec);
          resolve({ release: () =&gt; this._release() });
        },
      };
      waiter.timer = setTimeout(() =&gt; {
        const idx = this.waitQueue.indexOf(waiter);
        if (idx &gt;= 0) {
          this.waitQueue.splice(idx, 1);
          this.timeouts++;
          this._syncGauges();
          reject(new Error('POOL_TIMEOUT'));
        }
      }, this.poolTimeoutMs);

      this.waitQueue.push(waiter);
      if (this.waitQueue.length &gt; this.peakWaiting) {
        this.peakWaiting = this.waitQueue.length;
      }
      this._syncGauges();
    });
  }

  _release() {
    if (this.waitQueue.length &gt; 0) {
      const next = this.waitQueue.shift();
      this._syncGauges();
      next.grant();
    } else {
      this.busy = Math.max(0, this.busy - 1);
      this._syncGauges();
    }
  }

  stats() {
    return {
      size: this.size,
      busy: this.busy,
      idle: this.size - this.busy,
      waiting: this.waitQueue.length,
      peakWaiting: this.peakWaiting,
      timeouts: this.timeouts,
    };
  }
}

export function calculatePoolBudget({
  backendInstances,
  perBackendLimit,
  frontendLimit,
  workerLimit,
  pgMaxConnections,
}) {
  const totalNeeded = backendInstances * perBackendLimit + frontendLimit + workerLimit;
  const headroom = pgMaxConnections - totalNeeded;
  const safe = totalNeeded &lt;= Math.floor(pgMaxConnections * 0.85);
  return { totalNeeded, headroom, safe };
}

export function createHeartbeatSession(intervalMs = 40) {
  const timer = setInterval(() =&gt; {}, intervalMs);
  return {
    stop() {
      clearInterval(timer);
    },
  };
}

// =====================================================================
// TASK 5 (Lesson 5.5) — Full runtime metrics pack &amp; scrape safety
// =====================================================================
export function registerDefaultRuntimeMetrics(
  registry,
  { service = 'labflow_backend', appVersion = '1.5.0', startTimeSec = Math.floor(Date.now() / 1000) } = {}
) {
  // Idempotent guard: NEVER call registry.clear() (wipes every counter to 0!)
  if (registry.getMetric('process_start_time_seconds')) {
    return { alreadyRegistered: true, stop() {} };
  }

  // Use app_version (NOT version) so nodejs_version_info{version="v..."} is preserved!
  registry.setDefaultLabels({ service, app_version: appVersion });

  const h = monitorEventLoopDelay({ resolution: 10 });
  h.enable();

  registry.register(
    new Gauge({
      name: 'nodejs_eventloop_lag_p99_seconds',
      help: '99th percentile event loop lag in seconds',
      collect(self) {
        self.set(Number((h.percentile(99) / 1e9).toFixed(6)));
        h.reset();
      },
    })
  );

  registry.register(
    new Gauge({
      name: 'process_resident_memory_bytes',
      help: 'Resident memory size in bytes',
      collect(self) { self.set(process.memoryUsage().rss); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_heap_size_used_bytes',
      help: 'Process heap space used from Node.js in bytes',
      collect(self) { self.set(process.memoryUsage().heapUsed); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_external_memory_bytes',
      help: 'Node.js external memory size in bytes',
      collect(self) { self.set(process.memoryUsage().external); },
    })
  );

  registry.register(
    new Gauge({
      name: 'process_open_fds',
      help: 'Number of open file descriptors',
      collect(self) { self.set(readOpenFds()); },
    })
  );

  registry.register(
    new Gauge({
      name: 'nodejs_active_handles_total',
      help: 'Number of active libuv resources/handles',
      collect(self) { self.set(process.getActiveResourcesInfo().length); },
    })
  );

  const cpuCounter = registry.register(
    new Counter({
      name: 'process_cpu_seconds_total',
      help: 'Total user and system CPU time spent in seconds',
    })
  );
  let lastCpu = process.cpuUsage();
  const startGauge = registry.register(
    new Gauge({
      name: 'process_start_time_seconds',
      help: 'Start time of the process since unix epoch in seconds',
      collect() {
        const diff = process.cpuUsage(lastCpu);
        lastCpu = process.cpuUsage();
        const deltaSec = (diff.user + diff.system) / 1e6;
        if (deltaSec &gt; 0) cpuCounter.inc(Number(deltaSec.toFixed(6)));
      },
    })
  );
  startGauge.set(startTimeSec);

  const [major, minor, patch] = process.versions.node.split('.');
  const verGauge = registry.register(
    new Gauge({
      name: 'nodejs_version_info',
      help: 'Node.js version info',
      labelNames: ['version', 'major', 'minor', 'patch'],
    })
  );
  verGauge.set({ version: process.version, major, minor, patch }, 1);

  const gc = attachGcObserver(registry);

  return {
    lagHistogram: h,
    gc,
    stop() {
      h.disable();
      gc.stop();
    },
  };
}

// =====================================================================
// TASK 6 (Chapter 5 Synthesis) — Runtime incident triage classifier
// =====================================================================
export function diagnoseRuntimeSnapshot(s) {
  const oomImminent = s.rssRatio &gt; 0.85;
  const handleLeakSuspected = s.activeHandlesDelta &gt; 0;

  let diagnosis = 'HEALTHY';
  if (s.elLagP99Ms &lt; 20 &amp;&amp; s.poolBusy &gt;= s.poolSize &amp;&amp; s.poolWaiting &gt; 0) {
    diagnosis = 'DB_POOL_STARVATION';
  } else if (s.heapFloorTrendMbPerHr &gt;= 10 &amp;&amp; s.majorGcPerMin &gt;= 10) {
    diagnosis = 'JS_HEAP_LEAK_AND_GC';
  } else if (s.heapFloorTrendMbPerHr &lt; 5 &amp;&amp; s.externalDeltaMb &gt;= 50) {
    diagnosis = 'NATIVE_BUFFER_LEAK';
  } else if (s.elLagP99Ms &gt;= 50 &amp;&amp; s.majorGcPerMin &lt; 10) {
    diagnosis = 'EVENT_LOOP_BLOCK';
  }

  return {
    diagnosis,
    oomImminent,
    handleLeakSuspected,
  };
}</code></pre>

<p><strong>2. Bản đã sửa <code>configs/docker-compose.backend.yml</code>:</strong></p>
<pre><code class="language-yaml"># LabFlow backend + Postgres Compose config (FIXED — Tasks 2 &amp; 4)
# Pool budget: 2 backend (2*20=40) + frontend (10) + worker (10) = 60 &lt;= 85 (headroom 40 under max_connections=100)
services:
  labflow_backend:
    image: labflow/backend:1.5.0
    environment:
      APP_VERSION: "1.5.0"
      NODE_OPTIONS: "--max-old-space-size=384"
      DATABASE_URL: "postgresql://labflow:secret@postgres:5432/labflow?connection_limit=20&amp;pool_timeout=10"
    deploy:
      resources:
        limits:
          memory: 512M

  postgres:
    image: postgres:17
    # Performance tuning sized for 2G container on 6G VPS.
    # shared_buffers = 25% of container cap; work_mem kept modest vs explicit max_connections=100.
    command:
      - postgres
      - -c
      - shared_buffers=512MB
      - -c
      - work_mem=12MB
      - -c
      - max_connections=100</code></pre>

<p><strong>3. Bản đã sửa <code>configs/prometheus.yml</code>:</strong></p>
<pre><code class="language-yaml"># LabFlow Prometheus scrape config (FIXED — Task 5)
# scrape_timeout (10s) is strictly smaller than scrape_interval (15s).
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'labflow_backend'
    scrape_interval: 15s
    scrape_timeout: 10s
    metrics_path: /metrics
    static_configs:
      - targets: ['127.0.0.1:19545']</code></pre>

<p><strong>4. Bản đã điền <code>chan-doan-runtime.md</code>:</strong></p>
<pre><code class="language-text"># LabFlow Chapter 5 Runtime Diagnostics &amp; PromQL Audit (Task 6 — Reference Solution)

- why_cpu_25_percent_means_frozen: JavaScript chạy trên 1 luồng duy nhất; khi 1 nhân bão hoà 100% trên VPS 4 nhân thì CPU toàn máy chỉ hiện ~25% trong khi vòng lặp sự kiện đã đứng cứng.
- why_eventloop_lag_needs_reset_and_p99: Phải gọi h.reset() sau mỗi lượt quét để histogram không tích luỹ đỉnh cũ từ lúc khởi động, và phải cảnh báo theo p99 vì cú chặn là thỉnh thoảng nên p50/trung bình vẫn phẳng ~1ms.
- why_rss_never_drops_after_gc: V8 không trả ngay các trang bộ nhớ đã giải phóng về cho hệ điều hành nên RSS là mốc nước cao nhất; rò rỉ JS thật được nhận diện bằng đáy răng cưa heapUsed tăng dần.
- why_alloc_unsafe_vs_fill_differs: Buffer.allocUnsafe chỉ đặt trước không gian địa chỉ nên external tăng ngay còn RSS hầu như đứng yên; chỉ khi fill() chạm vào các trang thì chúng mới nạp vào RAM thật làm RSS vọt lên.
- why_raising_max_old_space_hurts_gc_leak: Chi phí major GC tỉ lệ với số object còn sống bị giữ lại; nâng --max-old-space-size chỉ trì hoãn OOM trong khi bắt mỗi lần mark-sweep quét một heap lớn hơn và dừng lâu hơn.
- promql_gc_wall_time_fraction: sum(rate(nodejs_gc_duration_seconds_sum[5m]))
- promql_major_gc_rate: rate(nodejs_gc_duration_seconds_count{kind="major"}[5m])
- promql_uptime_seconds: time() - process_start_time_seconds
- why_version_default_label_breaks_info: Nhãn mặc định gắn vào mọi chỉ số sẽ ghi đè nhãn version của nodejs_version_info làm mất phiên bản Node; phải đổi tên thành app_version để không trùng tên.</code></pre>

<p><strong>Output kiểm chứng tổng hợp (Nhiệm vụ 5 &amp; Nhiệm vụ 6A):</strong></p>
<div class="out">=== TASK 5: Turn It All On &amp; Scrape Safety (Lesson 5.5) ===
Double-init guard| labflow_bookings_total=42 (expected 42) | ok=true
Version info line| nodejs_version_info{version="v26.8.1",major="26",minor="8",patch="1",service="labflow_backend",app_version="1.5.0"} 1
Label collision  | realNodeVer=true | appVersion=true | ok=true
Scrape duration  | 0.81ms (limit &lt; 25ms) | ok=true
Required metrics | present=9/9 | missing=[]
prometheus.yml   | interval=15s | timeout=10s (timeout &lt; interval) | ok=true

TASK 5 AUDIT : PASS</div>
<div class="out">=== TASK 6A: Runtime Incident Triage &amp; PromQL Audit ===
[OK]   Case 1: pbkdf2Sync blocking 1 core on 4-core VPS -&gt; got=EVENT_LOOP_BLOCK (oom=false, handleLeak=false)
[OK]   Case 2: Unbounded Map cache + surging major GC + near OOM -&gt; got=JS_HEAP_LEAK_AND_GC (oom=true, handleLeak=false)
[OK]   Case 3: Sharp/upload Buffer leak (RSS rises, heapUsed flat) -&gt; got=NATIVE_BUFFER_LEAK (oom=true, handleLeak=false)
[OK]   Case 4: 9-conn DB pool starved + leaked setInterval handles -&gt; got=DB_POOL_STARVATION (oom=false, handleLeak=true)

--- Worksheet chan-doan-runtime.md audit ---
[OK]   why_cpu_25_percent_means_frozen: JavaScript chạy trên 1 luồng duy nhất; khi 1 nhân bão hoà 100% trên VPS 
[OK]   why_eventloop_lag_needs_reset_and_p99: Phải gọi h.reset() sau mỗi lượt quét để histogram không tích luỹ đỉnh cũ
[OK]   why_rss_never_drops_after_gc: V8 không trả ngay các trang bộ nhớ đã giải phóng về cho hệ điều hành nên
[OK]   why_alloc_unsafe_vs_fill_differs: Buffer.allocUnsafe chỉ đặt trước không gian địa chỉ nên external tăng ng
[OK]   why_raising_max_old_space_hurts_gc_leak: Chi phí major GC tỉ lệ với số object còn sống bị giữ lại; nâng --max-old
[OK]   promql_gc_wall_time_fraction: sum(rate(nodejs_gc_duration_seconds_sum[5m]))
[OK]   promql_major_gc_rate: rate(nodejs_gc_duration_seconds_count{kind="major"}[5m])
[OK]   promql_uptime_seconds: time() - process_start_time_seconds
[OK]   why_version_default_label_breaks_info: Nhãn mặc định gắn vào mọi chỉ số sẽ ghi đè nhãn version của nodejs_versi

Summary: triageOk=true | worksheet=9/9
TASK 6A AUDIT : PASS</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Tự gây một cú đơ ReDoS thật và xem <code>/health/ready</code> lật sang <code>503</code>:</strong> thêm một route thử nghiệm trên <code>serve-runtime-metrics.mjs</code> chạy biểu thức chính quy quay lui như <code>/^(a+)+$/</code> trên chuỗi <code>&#39;a&#39;.repeat(22) + &#39;!&#39;</code> (chạy khoảng ~0,03–0,3 giây tuỳ CPU; nếu máy nhanh và lag chưa vượt <code>100 ms</code> thì chỉ tăng từng <code>+1</code> một — <strong>mỗi ký tự thêm = gấp đôi thời gian, đừng tăng bừa</strong>, kẻo treo tiến trình hàng chục giây!). <strong>Đạt khi:</strong> bạn thấy <code>nodejs_eventloop_lag_p99_seconds</code> nhảy vượt <code>0.1s</code>, <code>GET /health/ready</code> trả <code>503</code>, rồi hồi về <code>200</code> ở lượt quét kế tiếp nhờ <code>h.reset()</code>.</li>
  <li><strong>Chụp và so sánh hai ảnh chụp heap V8 (<code>node:v8</code>):</strong> tạm hoàn nguyên <code>BoundedProfileCache</code> về <code>Map</code> không chặn, gọi <code>v8.writeHeapSnapshot()</code> trước và sau khi bơm 5.000 hồ sơ, rồi mở hai tệp <code>.heapsnapshot</code> trong Chrome DevTools Memory → chế độ Comparison. <strong>Đạt khi:</strong> bạn lần ngược được chuỗi giữ tham chiếu (retainer path) trỏ thẳng về thuộc tính <code>Map</code> trong <code>BoundedProfileCache</code>.</li>
  <li><strong>Mô phỏng một truy vấn chậm đầu độc cả bể kết nối:</strong> trong <code>04-pool-and-handles.mjs</code>, cho đúng <em>3</em> truy vấn ngủ 300 ms trong khi 21 truy vấn còn lại rất nhanh (5 ms). <strong>Đạt khi:</strong> bạn thấy <code>db_pool_wait_seconds</code> và <code>waiting</code> vọt lên cho cả 21 truy vấn nhanh kia, tái hiện đúng bẫy phản hồi ngược của Bài 5.4.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Ở các đội backend Node.js chạy trên VPS hay Kubernetes (dự án thực tập FPT Software, API thương mại điện tử, hay chính <code>cuongthai.com</code>), khả năng dùng chỉ số runtime để chẩn đoán tình huống "API chậm / container cứ tự khởi động lại" là kỹ năng phân biệt rất rõ giữa người mới chỉ biết đoán mò ("restart server / nâng gấp đôi RAM đi") với kỹ sư khoanh vùng được CPU blocking vs. rò heap JS vs. rò Buffer native vs. cạn bể kết nối chỉ trong năm phút.</p>
<ul>
  <li><strong>Câu hỏi 1: "Container Node.js trên VPS 4 nhân có p99 vọt lên 300 ms nhưng CPU toàn máy chỉ 24%. Chuyện gì đang xảy ra và chỉ số nào chứng minh?"</strong><br>
  <em>Gợi ý trả lời:</em> JavaScript chạy trên một luồng duy nhất nên bão hoà 1 trên 4 nhân chỉ hiển thị ~25% CPU toàn máy. Hơn nữa CPU% 1 nhân cũng bão hoà quanh 90–95% và không phân biệt nổi cú chặn 50 ms với 200 ms. Chỉ số bão hoà đúng là <strong>p99 độ trễ vòng lặp sự kiện</strong> (<code>monitorEventLoopDelay</code> / <code>nodejs_eventloop_lag_p99_seconds</code>) có gọi <code>reset()</code> mỗi lượt quét — không dùng trung bình hay p50 vì cú chặn là thỉnh thoảng nên p50 vẫn phẳng ~1 ms.</li>
  <li><strong>Câu hỏi 2: "Container Node trong Docker (giới hạn 512 MB) cứ bị OOM killer giết (Exit 137) dù <code>heapUsed</code> mới chỉ 280 MB. Tại sao và sửa thế nào?"</strong><br>
  <em>Gợi ý trả lời:</em> Kiểm tra hai chỗ: thứ nhất, <code>rss</code> bao gồm heap V8 <em>cộng</em> bộ nhớ native/Buffer (<code>external</code>/<code>arrayBuffers</code>) và mã/ngăn xếp — xem <code>external</code> có đang rò từ sharp/FFmpeg/upload hay không. Thứ hai, V8 mặc định tính trần heap theo RAM máy chủ chứ không theo giới hạn container; đặt <code>NODE_OPTIONS=--max-old-space-size=384</code> (~75% của 512 MB) để V8 thu gom quyết liệt trước khi OOM killer ra tay.</li>
  <li><strong>Câu hỏi 3: "Độ trễ API nhảy lên 4 giây, nhưng CPU Node chỉ 3%, lag vòng lặp 1 ms và CPU Postgres chỉ 5%. Giả thuyết đầu tiên của bạn là gì?"</strong><br>
  <em>Gợi ý trả lời:</em> Cạn bể kết nối CSDL (hoặc bể HTTP gửi đi). Các request đang xếp hàng chờ ngay trong tiến trình Node để lấy một trong 9 kết nối mặc định của Prisma. Nhìn <code>db_pool_connections{state="waiting"}</code> và <code>db_pool_wait_seconds</code> sẽ xác nhận trong vài giây; cách sửa là đặt <code>connection_limit</code> đủ hứng cơn dồn kèm <code>pool_timeout</code> hỏng nhanh và giữ tổng kết nối mọi thực thể nằm gọn dưới cờ <code>max_connections</code> tường minh của Postgres.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event loop lag p99 (độ trễ vòng lặp p99)</span><span class="v">Mức trễ thực tế khi callback nổ ở phân vị 99; bám sát cú đơ mà request xếp hàng phải chịu trong khi trung bình/p50 che giấu cú chặn thỉnh thoảng.</span></div>
  <div class="kv"><span class="k">RSS (Resident Set Size — bộ nhớ vật lý đang giữ)</span><span class="v">Tổng RAM thật tiến trình đang chiếm (heap + native/Buffer + mã + ngăn xếp); mốc nước cao nhất mà OOM killer căn cứ để giết container.</span></div>
  <div class="kv"><span class="k">heapUsed so với external</span><span class="v"><code>heapUsed</code> đo object JS đang sống (đáy răng cưa dâng = rò JS); <code>external</code>/<code>arrayBuffers</code> đo vùng nhớ C++/Buffer nằm ngoài heap V8.</span></div>
  <div class="kv"><span class="k">Scavenge so với Mark-Sweep (GC nhỏ vs. lớn)</span><span class="v">Minor GC (scavenge) dọn thế hệ trẻ trong ~1–5 ms; major GC (mark-sweep) duyệt toàn bộ object sống ở thế hệ già và tạo cú dừng rơi vào p99.</span></div>
  <div class="kv"><span class="k">Pool starvation (cạn bể kết nối)</span><span class="v">Mọi kết nối CSDL đều bận và request phải xếp hàng trong app (<code>waiting &gt; 0</code>) dù cả vòng lặp Node lẫn Postgres đều rảnh.</span></div>
  <div class="kv"><span class="k">Active handles &amp; FD (tài nguyên libuv &amp; bộ mô tả tệp)</span><span class="v">Timer/socket/stream đang mở và file descriptor hệ điều hành; tăng đơn điệu qua nhiều giờ báo hiệu rò rỉ sắp chạm trần <code>EMFILE</code>.</span></div>
  <div class="kv"><span class="k">Info metric (chỉ số thông tin <code>nodejs_version_info</code>)</span><span class="v">Một gauge giá trị luôn bằng <code>1</code> mang dữ liệu nằm trong nhãn (<code>version</code>, <code>app_version</code>) để ghép mốc deploy thẳng lên đồ thị độ trễ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Độ trễ vòng lặp p99 (có gọi <code>h.reset()</code>)</strong> mới là đồng hồ bão hoà CPU thật của Node.js; CPU% toàn máy (25% trên 4 nhân) và lag trung bình/p50 đều che giấu cú đơ đơn luồng do crypto đồng bộ, JSON khổng lồ hay ReDoS.</li>
  <li><strong>Đọc đủ 5 con số bộ nhớ cùng nhau:</strong> cảnh báo theo <code>rss / hạn_mức_container &gt; 0,85</code> và theo độ dốc <em>đáy răng cưa</em> của <code>heapUsed</code>, chặn mọi cache cấp module bằng LRU, và đặt <code>--max-old-space-size</code> khoảng 75% hạn mức container.</li>
  <li><strong>Cú dừng major GC tỉ lệ với số object sống sót, không phải lượng rác:</strong> theo dõi bằng <code>PerformanceObserver([&#39;gc&#39;])</code> cùng 7 ô sát dải (<code>1 ms–250 ms</code>), và đi tìm thứ đang giữ tham chiếu thay vì nâng trần heap.</li>
  <li><strong>Gauge <code>waiting</code> + <code>pool_timeout</code> + đếm handle</strong> giải gọn vụ án "mọi thứ trông rảnh mà request mất 4 giây" và phát hiện sớm lỗi quên dọn <code>setInterval</code>/socket.</li>
  <li><strong>Giữ gói chỉ số runtime an toàn:</strong> chặn đăng ký trùng mà không gọi <code>clear()</code>, dùng <code>app_version</code> thay vì <code>version</code>, giữ <code>collect()</code> dưới 1 ms, và luôn đặt <code>scrape_timeout &lt; scrape_interval</code>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/perf_hooks.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — Performance measurement APIs (perf_hooks)</span><span class="lc-sub">Đặc tả đầy đủ cho <code>monitorEventLoopDelay</code>, mục GC của <code>PerformanceObserver</code> và các hằng số <code>NODE_PERFORMANCE_GC_*</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/process.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — Process API (memoryUsage, cpuUsage, getActiveResourcesInfo)</span><span class="lc-sub">Định nghĩa chính xác của cả 5 trường <code>process.memoryUsage()</code>, cách tính CPU micro-giây và kiểm kê tài nguyên libuv đang mở.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Prometheus — Tổng quan &amp; cấu hình quét</span><span class="lc-sub">Cơ chế Prometheus kéo <code>/metrics</code> theo chu kỳ, quy tắc <code>scrape_timeout &lt; scrape_interval</code> và chỉ số tự sinh <code>up</code>.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Vì sao tín hiệu bão hoà (như độ trễ vòng lặp và hàng đợi bể kết nối) báo trước sự cố trước khi độ trễ và tỉ lệ lỗi bùng nổ.</span></span>
</a>
</div>
`,
};
