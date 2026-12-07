/**
 * observability-monitoring — 🧪 Lab 4 — LabFlow metrics: histograms, cardinality guard & Golden Signals / 🧪 Lab 4 — Chỉ số LabFlow: histogram, chặn bùng nổ nhãn & Bốn tín hiệu vàng
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-observability-monitoring/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/obs-lab-4.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T06:19.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-observability-monitoring/chay/obs-lab-4/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 4 — LabFlow metrics: histograms, cardinality guard & Golden Signals|||🧪 Lab 4 — Chỉ số LabFlow: histogram, chặn bùng nổ nhãn & Bốn tín hiệu vàng",
  slug: "obs-lab-4",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 4 trên LabFlow: tự dựng bốn loại chỉ số và định dạng văn bản Prometheus bằng thuần Node.js, chứng minh trung bình che đuôi cùng bẫy lỗi nhanh 503, tự cài histogram_quantile và chỉnh 16 ô kéo sai số p95 từ 68,9% xuống 6,3%, dập sự cố bùng nổ lực lượng nhãn (req.path, userId, err.message), bắt sự cố tụt logins_total thầm lặng và khoá chặt /metrics trước lỗi lọt gateway Docker 172.25.0.1.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Hands-on Lab · Metrics: counting what logs cannot</span>
<h2>Instrumenting LabFlow with honest metrics: four metric types, tuned histograms, cardinality defense, and locked-down Golden Signals</h2>
<p class="lead">Fix three monitoring failures hitting LabFlow during mid-semester lab registration week: build Prometheus Counter, Gauge, Histogram, and text exposition from scratch in pure Node.js, expose why averages and fast-failing 503s lie, tune 16 histogram buckets to cut p95 error from 68.9% to 6.3%, stop a label cardinality explosion before it OOM-kills Prometheus, catch a silent login outage, and lock down <code>/metrics</code> against Docker gateway leaks.</p>

<h3>🎬 Scenario</h3>
<p>Two weeks after wiring structured JSON logs in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-1">Lab 1</a>, log rotation/Vector/Loki in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-2">Lab 2</a>, and end-to-end correlation in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-3">Lab 3</a>, <strong>LabFlow</strong> (your SWP391 lab-booking and experiment-notes API running on a single 6 GB VPS: <code>nginx</code> → <code>labflow_backend</code> → <code>postgres</code> + <code>redis</code>, the exact shape of <code>cuongthai.com</code>) is hit by three monitoring failures at once during peak registration week:</p>
<ol>
  <li><strong>The green dashboard that lies:</strong> students complain that <code>GET /api/v1/notes/:id</code> freezes for roughly one second about once every 30 clicks, yet the dashboard headline reads <strong>mean = 47.0 ms</strong> (green) and <strong>p95 = 27.6 ms</strong> (green). Worse, during a brief database hiccup when slow requests started failing fast with <code>503</code> in 4 ms, the latency panel actually looked <em>better</em> because error rate was not plotted beside latency. On top of that, someone tried to average per-container <code>Summary</code> p99 numbers across two pods and average hourly p99s across 24 hours — both mathematically bogus.</li>
  <li><strong>The silent 68.9% histogram error:</strong> someone enabled <code>http_request_duration_seconds</code> with <code>prom-client</code>&#39;s 11 default buckets (<code>[0.005, 0.01, 0.025, 0.05, ..., 10]</code>). Because LabFlow traffic clusters at 8–28 ms (cache hit) and 700–1300 ms (cache miss), Prometheus&#39;s linear interpolation inside wide buckets silently misreports p95 by <strong>68.9%</strong> (46.6 ms instead of 27.6 ms) and p99.9 by <strong>87.4%</strong>!</li>
  <li><strong>Prometheus OOM-killed + silent login outage + exposed <code>/metrics</code>:</strong> a teammate tried to &quot;make metrics richer&quot; by putting raw <code>req.path</code>, <code>userId</code>, and raw <code>err.message</code> into metric labels. Scanner bots probing <code>/wp-admin</code> and <code>/.env</code> plus unique note IDs and user IDs exploded active time series (even 500 local requests spawn 461 HTTP series and 50 error series; at 10k users that is <strong>2,240,000 series / ~6.4 GB RAM</strong>, exceeding the entire 6 GB VPS and triggering an <strong>OOM</strong> — Out of Memory kill where the OS terminates the process!). Meanwhile, a broken frontend deploy pointed the login form at the wrong URL — backend system metrics turned greener than ever (0% 5xx, low latency) while zero students could log in — and <code>configs/nginx-metrics.conf</code> left <code>/metrics</code> open to the Internet.</li>
</ol>
<p>Hold five everyday pictures in your head while you rebuild LabFlow&#39;s metrics layer:</p>
<ul>
  <li><strong>Metrics vs. Logs = a car&#39;s dashboard dials vs. a shift logbook:</strong> dials (speedometer, fuel gauge, odometer) aggregate numbers <em>before</em> storage so they stay tiny forever regardless of mileage; a shift logbook records one entry per event (great for &quot;why did trip #42 fail?&quot;, terrible for &quot;what was p99 speed over 30 days?&quot;).</li>
  <li><strong>Counter + <code>rate()</code> = a car odometer:</strong> knowing the odometer reads <code>1,284,993</code> tells you nothing about current speed; you read its rate of change over time, and if the odometer resets to 0 after a battery swap (process restart), <code>rate()</code> knows a drop means a reset — so decrementing a Counter tricks <code>rate()</code> into drawing fake spikes.</li>
  <li><strong>Mean latency = average room temperature when 97% sit at 18°C and 3% stand in a 1000°C furnace:</strong> the average (~47°C) sits in the empty gap and describes <em>nobody</em>; as more fast traffic arrives, the mean hides the furnace even better.</li>
  <li><strong>Histogram buckets = height brackets on a school tally sheet:</strong> instead of storing 1,000,000 individual heights (7.63 MiB), you keep 13–18 running tallies (104–144 bytes forever), and you can add two schools&#39; tally sheets together — unlike a Summary, where averaging two schools&#39; 99th percentiles is nonsense.</li>
  <li><strong>Label cardinality = multiplying dropdown filters:</strong> every label you add <em>multiplies</em> active series, never adds — putting <code>userId</code> or raw <code>req.path</code> into a label prints a permanent gauge for every user and every 404 bot probe on the Internet.</li>
</ul>
<div class="callout danger">
  <p><strong>Security &amp; availability angle — two ways attackers abuse careless metrics:</strong> (1) <strong>Cardinality DoS via 404 probes:</strong> if your <strong>middleware</strong> (the Express interceptor function running before/after every HTTP request) puts raw <code>req.path</code> into a metric label instead of <code>req.route?.path ?? &#39;unmatched&#39;</code>, anyone on the Internet can send random 404 URLs (<code>/wp-admin?scan=1..N</code>) to create unbounded series in RAM until Prometheus OOM-kills in a <strong>WAL</strong> (Write-Ahead Log — the on-disk journal Prometheus must replay on every restart) crash loop — blinding your entire monitoring stack during an attack. (2) <strong><code>/metrics</code> reconnaissance &amp; Docker bridge gateway leak:</strong> an unauthenticated <code>/metrics</code> endpoint hands attackers your full route inventory, outbound dependency hosts, runtime stats, and business growth counters (<code>logins_total</code>, <code>notes_created_total</code>), plus acts as a cheap serialization DoS target. And as measured on <strong>12/11/2026</strong> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Lesson 4.5</a>), relying on <code>allow 172.16.0.0/12; deny all;</code> (<strong>CIDR</strong> = compact IP-range notation; <code>/12</code> covers <code>172.16.0.0</code>–<code>172.31.255.255</code>) on a published Docker port <strong>leaks</strong> because host traffic arrives via the <strong>Docker bridge gateway</strong> (the router IP representing the host on Docker&#39;s virtual bridge, e.g. <code>172.25.0.1</code>) and matches that CIDR!</p>
</div>
<p><strong>Estimated time:</strong> 75–90 minutes. This lab drills all five lessons of Chapter 4: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">4.1 What metrics are and their four types</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">4.2 Average is a lie</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 Histogram: a percentile for 104 bytes</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">4.4 Label cardinality</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">4.5 What metrics to actually collect</a>. You can also cross-reference <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 — Metrics &amp; Prometheus</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-1-do-truoc-khi-doan">Node.js 16.1 — Measure before guessing</a>; Node runtime saturation metrics (event loop lag, heap, GC) follow in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Chapter 5</a>, distributed traces in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Chapter 6</a>, and SLO burn-rate alerts in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Chapter 9</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">4 types &amp; Prom text</span><span class="lz-d">Enforce monotonic Counter, fix cumulative Histogram buckets, handle resets in <code>computeRate</code>, prove Summary trap, emit Prometheus text.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Average lies &amp; tail</span><span class="lz-d">Measure 100k bimodal requests, prove dilution math, reproduce fast-fail 503 trap and 24h zoom-out percentile trap.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">104B Histogram tuning</span><span class="lz-d">Implement <code>histogramQuantile</code>, expose 68.9% error in default buckets, tune 16 LabFlow buckets (&lt;10% error), observe deploy kink.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Stop cardinality blowup</span><span class="lz-d">Fix <code>req.path</code>/<code>userId</code>/404-bot leak in middleware, bound <code>errors_total</code> to 5 kinds, add top-N + <code>other</code> guard.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Golden Signals &amp; lock</span><span class="lz-d">Implement DB pool saturation warning, catch silent <code>logins_total=0</code> outage, block Docker gateway <code>172.25.0.1</code> leak, and fix <code>nginx-metrics.conf</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Audit &amp; live /metrics</span><span class="lz-d">Scrape 1,000-req LabFlow workload, complete PromQL audit in <code>phan-tich-chi-so.md</code>, and <code>curl</code> a live <code>node:http</code> <code>/metrics</code> server on port 19541.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Public Reverse Proxy (nginx)</span><span class="lz-v">Blocks <code>location = /metrics</code> with <code>return 403;</code> and <code>access_log off;</code> so the public Internet never scrapes or logs it</span></div>
  <div class="lz-layer"><span class="lz-k">Express Metrics Middleware</span><span class="lz-v">Skips <code>/metrics</code> and <code>/health</code>; records <code>http_requests_total</code> and <code>http_request_duration_seconds</code> with bounded <code>req.route?.path ?? &#39;unmatched&#39;</code> (no <code>userId</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Metrics Core (Pure Node.js)</span><span class="lz-v">Monotonic <code>Counter</code>, up/down <code>Gauge</code>, cumulative 16-bucket <code>Histogram</code> (144 B/series), bounded <code>kind</code> errors, business counters (<code>logins_total</code>, <code>notes_created_total</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Internal Scrape Endpoint</span><span class="lz-v"><code>metricsEndpointGuard</code> serves Prometheus 0.0.4 text only on internal non-published Docker network or with a valid <strong>Bearer token</strong> (secret sent in the HTTP <code>Authorization: Bearer &lt;token&gt;</code> header), rejecting unauthenticated <code>172.25.0.1</code> gateway traffic</span></div>
  <div class="lz-layer"><span class="lz-k">Query &amp; Alert Layer (PromQL)</span><span class="lz-v"><code>rate()</code> with reset handling, <code>histogram_quantile(..., sum by (le) (rate(...)))</code>, error ratio beside latency, and saturation/business-counter checks</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can build Prometheus <code>Counter</code> (strictly monotonic), <code>Gauge</code>, cumulative <code>Histogram</code>, reset-safe <code>computeRate()</code>, and text exposition format 0.0.4 in pure Node.js — and demonstrate mathematically why <code>Summary</code> percentiles cannot be aggregated across containers.</li>
  <li>I can prove on 100,000 bimodal requests why average latency hides the tail, why fast-failing 503s make success p99 look artificially healthier, and why averaging hourly p99s shrinks incidents when zooming out.</li>
  <li>I can implement Prometheus linear interpolation (<code>histogramQuantile</code>), measure the 68.9% silent p95 error in default 11 buckets, and design a 16-bucket set from measured data that cuts max error to single digits (~6.3%).</li>
  <li>I can diagnose and stop a label cardinality explosion by replacing <code>req.path</code> with <code>req.route?.path ?? &#39;unmatched&#39;</code>, stripping <code>userId</code>, mapping dynamic <code>err.message</code> into a 5-value <code>kind</code> enum, and capping customer labels with top-N + <code>other</code>.</li>
  <li>I can wire LabFlow&#39;s Four Golden Signals + business counters (<code>logins_total</code>, <code>notes_created_total</code>) to catch silent frontend outages, lock down <code>/metrics</code> against both public access and Docker bridge gateway leaks (<code>172.25.0.1</code>), and write exact PromQL queries.</li>
</ul>
<div class="callout ok">
  <p><strong>Lab-wide done when:</strong></p>
  <ul>
    <li>All six runner scripts (<code>01-four-types-and-prom.mjs</code> through <code>06-metrics-audit-and-promql.mjs</code>) print <code>TASK N AUDIT : PASS</code> with exit code <code>0</code> without modifying any runner script.</li>
    <li><code>01-four-types-and-prom.mjs</code> passes <code>monotonicGuard=true</code>, <code>withRestart=2.00 req/s</code>, <code>cumulativeOk=true</code>, <code>mergedOk=true</code>, and emits valid Prometheus 0.0.4 text.</li>
    <li><code>03-histogram-buckets.mjs</code> shows default buckets misreporting p95 by <code>68.9%</code> while your tuned 16-bucket <code>LABFLOW_TUNED_BUCKETS</code> achieves <code>maxErr &lt; 10%</code> (<code>6.3%</code>) with headroom to <code>5s</code>.</li>
    <li><code>04-cardinality-explosion.mjs</code> drops <code>http_requests_total</code> from <code>461</code> series down to <code>3</code> series across 500 requests (including 120 404 bot probes), caps <code>labflow_errors_total</code> at <code>5</code> series, and caps tenant tiers at <code>4</code>.</li>
    <li><code>05-golden-signals-and-exposure.mjs</code> flags DB pool saturation early (<code>warnAtMin=3 critAtMin=4 ok=true</code>), catches <code>brokenLoginDeploy=true</code>, returns <code>public=403</code>, <code>dockerGwNoToken=401</code>, <code>dockerGwWithToken=200</code>, <code>internalProm=200</code>, and passes all four <code>configs/nginx-metrics.conf</code> checks.</li>
    <li><code>06-metrics-audit-and-promql.mjs</code> drops live scrape series from <code>12791</code> down to <code>87</code> with zero leaks, validates every field in <code>phan-tich-chi-so.md</code>, and <code>serve-metrics.mjs</code> serves live Prometheus 0.0.4 text on <code>127.0.0.1:19541</code> (returning <code>401</code> without token and <code>200</code> with Bearer token via <code>curl</code>).</li>
  </ul>
</div>
<h4>Deliverables (What to submit)</h4>
<ul>
  <li>Your three edited files in <code>obs-lab-4/</code>: <code>lib/metrics-core.mjs</code>, <code>configs/nginx-metrics.conf</code>, and <code>phan-tich-chi-so.md</code> (the six <code>01</code>–<code>06</code> runner scripts stay unmodified).</li>
  <li>Terminal captures showing all six scripts exiting with <code>PASS</code>.</li>
</ul>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Linux, or Windows (Git Bash / WSL). Zero <code>npm install</code> and zero Docker daemon are required — Tasks 1–5 run with zero network ports using pure Node.js (<code>node:events</code>, <code>node:fs</code>, <code>process.hrtime.bigint()</code>), and the final live step of Task 6 starts a short-lived <code>node:http</code> server on <code>127.0.0.1:19541</code> (auto-closing after a few seconds) so you can <code>curl /metrics</code> for real before dropping in <code>prom-client</code> in production. All outputs below were measured on the authoring machine (<strong>macOS arm64, Node 26.8.1</strong>); because the distributions use a deterministic <strong>PRNG</strong> (Pseudo-Random Number Generator, specifically the seeded <code>mulberry32</code> algorithm so every machine generates the exact same dataset), your statistical numbers will match closely on Node 22+, while live wall-clock <code>startTimer()</code> readings depend on CPU speed.</p>
<p>Check your Node.js version first:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Directory layout you are about to create inside <code>obs-lab-4/</code>:</p>
<pre><code class="language-text">obs-lab-4/
├── configs/
│   └── nginx-metrics.conf               # BROKEN: exposes /metrics publicly + missing access_log off
├── lib/
│   └── metrics-core.mjs                 # Starter metrics engine + middleware + TODOs for Tasks 1–6
├── phan-tich-chi-so.md                  # PromQL &amp; Golden Signals audit worksheet (Task 6)
├── 01-four-types-and-prom.mjs           # Task 1 runner: 4 types, resets, Summary trap, Prom text
├── 02-average-lies-and-tail.mjs         # Task 2 runner: 100k bimodal, dilution, fast-fail 503, 24h trap
├── 03-histogram-buckets.mjs             # Task 3 runner: 104B vs 7.63MiB, interpolation, 16-bucket tuning
├── 04-cardinality-explosion.mjs         # Task 4 runner: cardinality math, req.path/userId/err.message fix
├── 05-golden-signals-and-exposure.mjs   # Task 5 runner: Saturation, silent login outage, /metrics guard
├── 06-metrics-audit-and-promql.mjs      # Task 6A runner: 1,000-req scrape &amp; PromQL worksheet audit
└── serve-metrics.mjs                    # Task 6B: live node:http server exposing /metrics on 127.0.0.1:19541</code></pre>
<p><strong>Create the complete starter workspace</strong> by copying and running this single command block in your terminal. Every starter file, broken config, worksheet, and runner script is included inline:</p>
<pre><code class="language-bash">mkdir -p obs-lab-4/configs obs-lab-4/lib

cat &lt;&lt;'EOF' &gt; obs-lab-4/configs/nginx-metrics.conf
# LabFlow nginx config for /metrics (BROKEN for Task 5)
# Bugs to fix:
# 1. Public server block exposes /metrics to the Internet (no deny all / return 403)
# 2. Even an "allow 172.16.0.0/12; deny all;" block on a published Docker port leaks
#    host traffic arriving via the Docker bridge gateway (e.g. 172.25.0.1)
# 3. Missing access_log off; for /metrics (15s scrape = 5,760 noisy log lines/day)
server {
    listen 80;
    server_name labflow.local;

    location /api/ {
        proxy_pass http://labflow_backend:3001;
        proxy_set_header Host $host;
    }

    # TODO Task 5: block /metrics on the public reverse proxy (return 403)
    # and turn off access_log on /metrics; keep scrape traffic on an internal
    # non-published Docker network or require bearer-token authentication.
    location = /metrics {
        proxy_pass http://labflow_backend:3001/metrics;
    }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/phan-tich-chi-so.md
# LabFlow Metrics &amp; Golden Signals Audit (Task 6)
# Fill every line below (replace every TODO with your real answer from Tasks 1-5).

- promql_traffic_rate: TODO
- promql_error_ratio: TODO
- promql_p50_latency: TODO
- promql_p99_latency: TODO
- promql_p99_p50_ratio: TODO
- why_summary_fails_aggregation: TODO
- cardinality_product_example: TODO
- why_cpu_percent_misleads_node: TODO
- why_allow_docker_cidr_leaks: TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/lib/metrics-core.mjs
// LabFlow pure-Node metrics engine &amp; instrumentation (Starter — fill TODOs for Tasks 1–6)
import { EventEmitter } from 'node:events';

export const DEFAULT_PROM_BUCKETS = [
  0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10,
];

// TODO Task 3: replace default 11 buckets with 16 data-driven buckets dense around
// both LabFlow clusters (5–30 ms and 300–1400 ms) with headroom up to 5s.
export const LABFLOW_TUNED_BUCKETS = [...DEFAULT_PROM_BUCKETS];

export function escapeLabelValue(val) {
  return String(val)
    .replace(/&#92;&#92;/g, '&#92;&#92;&#92;&#92;')
    .replace(/&#92;n/g, '&#92;&#92;n')
    .replace(/"/g, '&#92;&#92;"');
}

export function formatLabels(labelNames, labels, extra = null) {
  const parts = [];
  for (const k of labelNames) {
    if (labels &amp;&amp; labels[k] !== undefined) {
      parts.push(k + '="' + escapeLabelValue(labels[k]) + '"');
    }
  }
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      parts.push(k + '="' + escapeLabelValue(v) + '"');
    }
  }
  return parts.length &gt; 0 ? '{' + parts.join(',') + '}' : '';
}

function seriesKey(labelNames, labels) {
  return labelNames.map((k) =&gt; k + '=' + String(labels?.[k] ?? '')).join('|');
}

// ============================================================
// Task 1: Four metric types &amp; Prometheus text exposition
// ============================================================
export class Counter {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'counter';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.values = new Map();
    this.labelStore = new Map();
  }

  inc(labels = {}, delta = 1) {
    // TODO Task 1: enforce monotonic Counter rule — reject negative delta with RangeError
    // so nobody can misuse a Counter as an up/down Gauge.
    const key = seriesKey(this.labelNames, labels);
    if (!this.labelStore.has(key)) this.labelStore.set(key, { ...labels });
    this.values.set(key, (this.values.get(key) ?? 0) + delta);
  }

  get(labels = {}) {
    return this.values.get(seriesKey(this.labelNames, labels)) ?? 0;
  }

  seriesCount() {
    return this.values.size;
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' counter',
    ];
    for (const [key, val] of this.values.entries()) {
      const lbl = formatLabels(this.labelNames, this.labelStore.get(key));
      lines.push(this.name + lbl + ' ' + val);
    }
    return lines;
  }
}

export class Gauge {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'gauge';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.values = new Map();
    this.labelStore = new Map();
  }

  set(labels = {}, value = 0) {
    const key = seriesKey(this.labelNames, labels);
    if (!this.labelStore.has(key)) this.labelStore.set(key, { ...labels });
    this.values.set(key, value);
  }

  inc(labels = {}, delta = 1) {
    this.set(labels, this.get(labels) + delta);
  }

  dec(labels = {}, delta = 1) {
    this.set(labels, this.get(labels) - delta);
  }

  get(labels = {}) {
    return this.values.get(seriesKey(this.labelNames, labels)) ?? 0;
  }

  seriesCount() {
    return this.values.size;
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' gauge',
    ];
    for (const [key, val] of this.values.entries()) {
      const lbl = formatLabels(this.labelNames, this.labelStore.get(key));
      lines.push(this.name + lbl + ' ' + val);
    }
    return lines;
  }
}

export class Histogram {
  constructor({ name, help, labelNames = [], buckets = DEFAULT_PROM_BUCKETS }) {
    this.type = 'histogram';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.buckets = [...buckets].sort((a, b) =&gt; a - b);
    this.store = new Map();
    this.labelStore = new Map();
  }

  _ensure(labels) {
    const key = seriesKey(this.labelNames, labels);
    let entry = this.store.get(key);
    if (!entry) {
      entry = {
        counts: new Array(this.buckets.length + 1).fill(0), // last slot = +Inf
        sum: 0,
        count: 0,
      };
      this.store.set(key, entry);
      this.labelStore.set(key, { ...labels });
    }
    return entry;
  }

  observe(labels = {}, valueSeconds = 0) {
    const entry = this._ensure(labels);
    // TODO Task 1 (BUG!): Prometheus histogram buckets are CUMULATIVE (&lt;= le).
    // Currently this only increments the FIRST matching bucket and breaks on it!
    // Fix it so EVERY bucket with valueSeconds &lt;= le (plus +Inf) is incremented.
    for (let i = 0; i &lt; this.buckets.length; i++) {
      if (valueSeconds &lt;= this.buckets[i]) {
        entry.counts[i] += 1;
        break;
      }
    }
    entry.sum += valueSeconds;
    entry.count += 1;
  }

  startTimer(baseLabels = {}) {
    const startNs = process.hrtime.bigint();
    return (extraLabels = {}) =&gt; {
      const elapsedSec = Number(process.hrtime.bigint() - startNs) / 1e9;
      this.observe({ ...baseLabels, ...extraLabels }, elapsedSec);
      return elapsedSec;
    };
  }

  getBuckets(labels = {}) {
    const entry = this.store.get(seriesKey(this.labelNames, labels));
    if (!entry) return [];
    const out = this.buckets.map((le, i) =&gt; ({ le, count: entry.counts[i] }));
    out.push({ le: Infinity, count: entry.counts[this.buckets.length] });
    return out;
  }

  seriesCount() {
    // Each label combination generates (buckets + +Inf + _sum + _count) series
    return this.store.size * (this.buckets.length + 3);
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' histogram',
    ];
    for (const [key, entry] of this.store.entries()) {
      const lblObj = this.labelStore.get(key);
      for (let i = 0; i &lt; this.buckets.length; i++) {
        const lbl = formatLabels(this.labelNames, lblObj, { le: String(this.buckets[i]) });
        lines.push(this.name + '_bucket' + lbl + ' ' + entry.counts[i]);
      }
      const infLbl = formatLabels(this.labelNames, lblObj, { le: '+Inf' });
      lines.push(this.name + '_bucket' + infLbl + ' ' + entry.counts[this.buckets.length]);
      const baseLbl = formatLabels(this.labelNames, lblObj);
      lines.push(this.name + '_sum' + baseLbl + ' ' + Number(entry.sum.toFixed(6)));
      lines.push(this.name + '_count' + baseLbl + ' ' + entry.count);
    }
    return lines;
  }
}

export class Registry {
  constructor() {
    this.contentType = 'text/plain; version=0.0.4; charset=utf-8';
    this.items = [];
  }

  register(metric) {
    this.items.push(metric);
    return metric;
  }

  totalSeries() {
    return this.items.reduce((acc, m) =&gt; acc + m.seriesCount(), 0);
  }

  metrics() {
    // TODO Task 1: join each metric's toPrometheusLines() separated by a blank line
    // and end with a trailing newline.
    return '';
  }
}

export function computeRate(samples) {
  if (!samples || samples.length &lt; 2) return 0;
  // TODO Task 1 (BUG!): naive (last - first) / dt breaks when a Counter resets to 0
  // on process restart (produces negative rate). Sum pairwise deltas and treat any
  // drop (curr &lt; prev) as a counter reset (+= curr).
  const first = samples[0];
  const last = samples[samples.length - 1];
  const dt = last.tSec - first.tSec;
  return dt &gt; 0 ? (last.value - first.value) / dt : 0;
}

export function mergeHistogramBuckets(bucketLists) {
  // TODO Task 1 (reused in Task 2 for 24h window aggregation):
  // Given an array of cumulative bucket arrays (same le boundaries in same order),
  // return a single merged array where each le's count is the SUM across all inputs.
  return [];
}

// ============================================================
// Task 2: Bimodal latency distribution &amp; bucket-first aggregation
// ============================================================
export function mulberry32(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

export function generateBimodalLatenciesMs(n = 100_000, seed = 42026) {
  const rand = mulberry32(seed);
  const lat = new Float64Array(n);
  for (let i = 0; i &lt; n; i++) {
    // 97% fast cache-hit cluster (8–28 ms), 3% slow cache-miss cluster (700–1300 ms)
    lat[i] = rand() &lt; 0.97 ? 8 + rand() * 20 : 700 + rand() * 600;
  }
  return lat;
}

export function summarizeDistribution(latenciesMs, sloThresholdMs = 200) {
  const n = latenciesMs.length;
  let sum = 0;
  for (let i = 0; i &lt; n; i++) sum += latenciesMs[i];
  const mean = n &gt; 0 ? sum / n : 0;

  // TODO Task 2: sort a copy of latenciesMs and return exact
  // { n, mean, p50, p90, p95, p99, p999, max, ratioP99P50, overThresholdCount, overThresholdPct }
  return {
    n,
    mean,
    p50: null,
    p90: null,
    p95: null,
    p99: null,
    p999: null,
    max: null,
    ratioP99P50: null,
    overThresholdCount: null,
    overThresholdPct: null,
  };
}

// ============================================================
// Task 3: Prometheus histogram_quantile (linear interpolation)
// ============================================================
export function histogramQuantile(q, cumulativeBuckets) {
  // TODO Task 3: implement Prometheus histogram_quantile(q, buckets):
  // - Return NaN if cumulativeBuckets is empty or total (+Inf count) === 0
  // - Find first bucket with count &gt;= q * total
  // - If it is the +Inf bucket, return the highest finite bucket le
  // - Otherwise linearly interpolate between lowerBound (0 for i=0, else buckets[i-1].le)
  //   and buckets[i].le using (rank - lowerCount) / (buckets[i].count - lowerCount).
  return 0;
}

// ============================================================
// Task 4: Cardinality guard, Express-compatible middleware &amp; bounded error kinds
// ============================================================
export function estimateCardinality(labelCardinalities, bytesPerSeries = 3000) {
  // TODO Task 4: multiply all label cardinalities (never add!) and estimate RAM in MB
  return { series: 0, ramMB: 0 };
}

export function classifyErrorKind(errMessage) {
  // TODO Task 4 (BUG!): returning raw errMessage creates a new time series for every
  // IP, port, noteId, or line number. Map to a bounded 5-value enum:
  // 'db_timeout' | 'validation' | 'upstream_5xx' | 'auth' | 'unknown'
  return String(errMessage);
}

export function classifyCustomerTier(customerId, topCustomers = []) {
  // TODO Task 4 (BUG!): unbounded customerId label. Return customerId if in
  // topCustomers, otherwise return 'other' so cardinality stays &lt;= topCustomers.length + 1.
  return String(customerId);
}

export function createHttpMetricsMiddleware({
  httpRequests,
  httpDuration,
  skipPaths = ['/metrics', '/health'],
}) {
  return function metricsMiddleware(req, res, next) {
    // TODO Task 4 (BUGS!):
    // 1. Mark res.skipAccessLog = true and skip observing metrics for skipPaths
    // 2. Replace req.path with req.route?.path ?? 'unmatched' (prevents ID &amp; 404 bot explosion)
    // 3. Remove userId from metric labels (high-cardinality PII belongs in logs/traces!)
    const startSec = req._simulatedDurationSec;
    const end = httpDuration.startTimer({ method: req.method });
    res.on('finish', () =&gt; {
      const route = req.path; // BUG: raw path includes IDs and 404 bot URLs!
      const userId = req.userId ?? 'anon'; // BUG: unbounded userId label!
      if (typeof startSec === 'number') {
        httpDuration.observe({ method: req.method, route, userId }, startSec);
      } else {
        end({ route, userId });
      }
      httpRequests.inc({
        method: req.method,
        route,
        code: String(res.statusCode),
        userId,
      });
    });
    next();
  };
}

// Minimal Express-compatible request runner (zero sockets needed)
export function simulateExpressRequest(middleware, reqSpec, routeHandler) {
  const req = {
    method: reqSpec.method ?? 'GET',
    path: reqSpec.path ?? '/',
    route: reqSpec.routePath ? { path: reqSpec.routePath } : undefined,
    userId: reqSpec.userId,
    headers: reqSpec.headers ?? {},
    remoteIp: reqSpec.remoteIp ?? '127.0.0.1',
    _simulatedDurationSec: reqSpec.durationSec,
  };
  const res = new EventEmitter();
  res.statusCode = 200;
  res.headers = {};
  res.body = '';
  res.skipAccessLog = false;
  res.set = (k, v) =&gt; { res.headers[k.toLowerCase()] = v; };
  res.status = (c) =&gt; { res.statusCode = c; return res; };
  res.end = (body = '') =&gt; {
    res.body = body;
    res.emit('finish');
  };

  middleware(req, res, () =&gt; {
    routeHandler(req, res);
  });
  return { req, res };
}

// ============================================================
// Task 5: Golden Signals (Saturation), silent business outage &amp; /metrics guard
// ============================================================
export function evaluatePoolSaturation(inUse, idle, warnRatio = 0.85) {
  // TODO Task 5: compute utilizationPct = (inUse / total) * 100 from db_pool_connections.
  // Return { utilizationPct, saturated, level } so Saturation warns BEFORE latency/errors spike:
  // - level 'critical' (saturated: true) when idle === 0 (pool exhausted, queries queueing)
  // - level 'warn'     (saturated: true) when utilizationPct &gt;= warnRatio * 100
  // - level 'ok'       (saturated: false) otherwise
  return { utilizationPct: 0, saturated: false, level: 'ok' };
}

export function detectSilentBusinessOutage({
  baselineRps,
  currentRps,
  currentErrorRate,
  currentLoginsPerMin,
  minExpectedLoginsPerMin = 5,
}) {
  // TODO Task 5 (BUG!): checking only HTTP 5xx error rate misses a broken frontend
  // login URL where backend traffic drops 90%, errors are 0%, and logins_total is 0!
  if (currentErrorRate &gt; 0.05) {
    return { alert: true, reason: 'high_5xx_rate' };
  }
  return { alert: false, reason: 'system_metrics_green' };
}

export function isInDocker172Range(ip) {
  const m = String(ip).match(/^172&#92;.(&#92;d+)&#92;.&#92;d+&#92;.&#92;d+$/);
  if (!m) return false;
  const second = Number(m[1]);
  return second &gt;= 16 &amp;&amp; second &lt;= 31;
}

export function metricsEndpointGuard(
  req,
  {
    publishedGatewayIps = ['172.25.0.1'],
    requiredToken = 'labflow-prom-scrape-secret',
    registry,
  }
) {
  // TODO Task 5 (BUG!): currently leaks /metrics (returns 200) to everyone, including
  // public IPs AND unauthenticated host traffic via Docker bridge gateway (172.25.0.1).
  // Enforce the access matrix from Task 5:
  // - Public IP without valid "Bearer &lt;requiredToken&gt;" -&gt; 403 { body: 'Forbidden' }
  // - IP in publishedGatewayIps without valid token    -&gt; 401 { body: 'Unauthorized: docker gateway requires token' }
  // - IP in publishedGatewayIps WITH valid token       -&gt; 200 (registry.contentType + registry.metrics())
  // - 127.0.0.1 or non-gateway internal 172.16.0.0/12  -&gt; 200 (registry.contentType + registry.metrics())
  return {
    status: 200,
    headers: { 'content-type': registry.contentType },
    body: registry.metrics(),
  };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/01-four-types-and-prom.mjs
// Task 1 runner: Four metric types, Counter resets, Summary vs Histogram aggregation, Prometheus text
import {
  Counter,
  Gauge,
  Histogram,
  Registry,
  computeRate,
  mergeHistogramBuckets,
  mulberry32,
} from './lib/metrics-core.mjs';

console.log('=== TASK 1: FOUR METRIC TYPES, COUNTER RESETS &amp; PROMETHEUS TEXT ===');

// 1. Counter monotonic rule (negative delta MUST throw RangeError)
const httpReq = new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests handled by LabFlow',
  labelNames: ['method', 'route', 'code'],
});
httpReq.inc({ method: 'GET', route: '/api/v1/notes/:id', code: '200' }, 42);
httpReq.inc({ method: 'POST', route: '/api/v1/bookings', code: '201' }, 11);

let rejectedNegativeCounter = false;
try {
  httpReq.inc({ method: 'GET', route: '/api/v1/notes/:id', code: '200' }, -1);
} catch (err) {
  rejectedNegativeCounter = err instanceof RangeError;
}
console.log('  [counter] monotonicGuard=' + rejectedNegativeCounter + ' get200=' + httpReq.get({ method: 'GET', route: '/api/v1/notes/:id', code: '200' }));

// 2. Gauge goes up AND down (read raw value directly)
const activeUsers = new Gauge({
  name: 'labflow_active_users',
  help: 'Currently active student sessions',
  labelNames: ['role'],
});
activeUsers.inc({ role: 'student' }, 5);
activeUsers.dec({ role: 'student' }, 2);
activeUsers.set({ role: 'admin' }, 1);
const gaugeOk = activeUsers.get({ role: 'student' }) === 3 &amp;&amp; activeUsers.get({ role: 'admin' }) === 1;
console.log('  [gauge] student=' + activeUsers.get({ role: 'student' }) + ' admin=' + activeUsers.get({ role: 'admin' }) + ' ok=' + gaugeOk);

// 3. Counter rate() with process restart reset vs broken Counter-decrement fake spike
// True traffic = 2 req/s across 60s, with process restart between t=30 and t=45
const samplesWithRestart = [
  { tSec: 0, value: 1000 },
  { tSec: 15, value: 1030 },
  { tSec: 30, value: 1060 },
  { tSec: 45, value: 30 }, // process restarted right after t=30!
  { tSec: 60, value: 60 },
];
const restartRate = computeRate(samplesWithRestart);

// Misusing a Counter for activeUsers (100 -&gt; 99 -&gt; 98): rate() reads every -1 drop as a reset!
const misusedCounterSamples = [
  { tSec: 0, value: 100 },
  { tSec: 15, value: 99 },
  { tSec: 30, value: 98 },
];
const fakeSpikeRate = computeRate(misusedCounterSamples);
const rateOk = Math.abs(restartRate - 2.0) &lt; 0.001 &amp;&amp; fakeSpikeRate &gt; 5.0;
console.log(
  '  [rate()] withRestart=' + restartRate.toFixed(2) + ' req/s (expected 2.00)' +
  ' | misusedDecrementCounter=' + fakeSpikeRate.toFixed(2) + '/s (fake spike!)'
);

// 4. Histogram cumulative buckets + Summary vs Histogram across 2 containers
const hA = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.025, 0.05, 0.1, 0.5, 1.0, 2.5],
});
const hB = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.025, 0.05, 0.1, 0.5, 1.0, 2.5],
});

const rand = mulberry32(1041);
const latA = [];
const latB = [];
// Container A handles 9,000 fast requests (10–30 ms)
for (let i = 0; i &lt; 9000; i++) {
  const s = (10 + rand() * 20) / 1000;
  latA.push(s);
  hA.observe({ method: 'GET', route: '/api/v1/labs' }, s);
}
// Container B handles 1,000 slow requests (400–1200 ms, e.g., cold cache or noisy neighbor)
for (let i = 0; i &lt; 1000; i++) {
  const s = (400 + rand() * 800) / 1000;
  latB.push(s);
  hB.observe({ method: 'GET', route: '/api/v1/labs' }, s);
}

const exactQ = (arr, p) =&gt; {
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))];
};
const p99A = exactQ(latA, 0.99);
const p99B = exactQ(latB, 0.99);
const p99TrueFleet = exactQ([...latA, ...latB], 0.99);
const avgOfP99 = (p99A + p99B) / 2;
const maxOfP99 = Math.max(p99A, p99B);

const bA = hA.getBuckets({ method: 'GET', route: '/api/v1/labs' });
const bB = hB.getBuckets({ method: 'GET', route: '/api/v1/labs' });
const merged = mergeHistogramBuckets([bA, bB]);

const cumulativeOk =
  bA.length === 7 &amp;&amp;
  bA[bA.length - 1].le === Infinity &amp;&amp;
  bA[bA.length - 1].count === 9000 &amp;&amp;
  bA.every((b, idx) =&gt; idx === 0 || b.count &gt;= bA[idx - 1].count);
const mergedOk =
  merged.length === 7 &amp;&amp;
  merged[merged.length - 1].count === 10000 &amp;&amp;
  merged[0].count === bA[0].count + bB[0].count &amp;&amp;
  merged[4].count === bA[4].count + bB[4].count;

console.log(
  '  [summary trap 2 pods] podA_p99=' + (p99A * 1000).toFixed(1) + 'ms' +
  ' podB_p99=' + (p99B * 1000).toFixed(1) + 'ms' +
  ' | avg(p99)=' + (avgOfP99 * 1000).toFixed(1) + 'ms (WRONG)' +
  ' | max(p99)=' + (maxOfP99 * 1000).toFixed(1) + 'ms (WRONG)' +
  ' | trueFleet_p99=' + (p99TrueFleet * 1000).toFixed(1) + 'ms'
);
console.log(
  '  [histogram cumulative] podA_inf=' + (bA[bA.length - 1]?.count ?? -1) +
  ' merged_inf=' + (merged[merged.length - 1]?.count ?? -1) +
  ' cumulativeOk=' + cumulativeOk + ' mergedOk=' + mergedOk
);

// 5. Prometheus text exposition output
const reg = new Registry();
reg.register(httpReq);
reg.register(activeUsers);
reg.register(hA);
const text = reg.metrics();
const promOk =
  text.includes('# HELP http_requests_total') &amp;&amp;
  text.includes('# TYPE http_requests_total counter') &amp;&amp;
  text.includes('http_requests_total{method="GET",route="/api/v1/notes/:id",code="200"} 42') &amp;&amp;
  text.includes('# TYPE labflow_active_users gauge') &amp;&amp;
  text.includes('http_request_duration_seconds_bucket{method="GET",route="/api/v1/labs",le="+Inf"} 9000') &amp;&amp;
  text.includes('http_request_duration_seconds_sum{method="GET",route="/api/v1/labs"}') &amp;&amp;
  text.includes('http_request_duration_seconds_count{method="GET",route="/api/v1/labs"} 9000');

console.log('  [prom text] lines=' + (text ? text.trim().split('&#92;n').length : 0) + ' totalSeries=' + reg.totalSeries() + ' valid=' + promOk);
if (promOk) {
  const sampleLines = text.trim().split('&#92;n').slice(0, 7);
  for (const line of sampleLines) console.log('    ' + line);
}

const pass = rejectedNegativeCounter &amp;&amp; gaugeOk &amp;&amp; rateOk &amp;&amp; cumulativeOk &amp;&amp; mergedOk &amp;&amp; promOk;
console.log('TASK 1 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/02-average-lies-and-tail.mjs
// Task 2 runner: Why average lies, dilution math, fast-fail 503 trap, and time-window percentile trap
import {
  Histogram,
  generateBimodalLatenciesMs,
  mergeHistogramBuckets,
  mulberry32,
  summarizeDistribution,
} from './lib/metrics-core.mjs';

console.log('=== TASK 2: AVERAGE IS A LIE, FAST-FAIL TRAP &amp; WINDOW AGGREGATION ===');

// 1. 100,000 bimodal requests (97% fast 8-28ms, 3% slow 700-1300ms)
const lat = generateBimodalLatenciesMs(100_000, 42026);
const stats = summarizeDistribution(lat, 200);

const fmt = (v) =&gt; (typeof v === 'number' ? v.toFixed(1) + ' ms' : 'TODO');
console.log('  [n=100,000 bimodal requests]');
console.log('    mean         ' + fmt(stats.mean) + '   &lt;- default dashboard headline (describes NOBODY)');
console.log('    p50          ' + fmt(stats.p50));
console.log('    p90          ' + fmt(stats.p90));
console.log('    p95          ' + fmt(stats.p95));
console.log('    p99          ' + fmt(stats.p99));
console.log('    p99.9        ' + fmt(stats.p999));
console.log('    max          ' + fmt(stats.max));
console.log(
  '    p99/p50      ' + (typeof stats.ratioP99P50 === 'number' ? stats.ratioP99P50.toFixed(1) + 'x' : 'TODO') +
  ' | &gt;200ms: ' + stats.overThresholdCount +
  ' (' + (typeof stats.overThresholdPct === 'number' ? stats.overThresholdPct.toFixed(2) + '%' : 'TODO') + ')'
);

// 2. Dilution proof: making the 1% tail 10x worse (1,000ms -&gt; 10,000ms) still stays green (&lt;200ms)
const mean1s = (99_000 * 15 + 1_000 * 1_000) / 100_000;
const mean10s = (99_000 * 15 + 1_000 * 10_000) / 100_000;
console.log(
  '  [dilution] 1% tail @ 1,000ms -&gt; mean=' + mean1s.toFixed(1) + 'ms' +
  ' | 1% tail @ 10,000ms (10x worse) -&gt; mean=' + mean10s.toFixed(1) + 'ms (still &lt; 200ms!)'
);

// 3. Fast-failing 503 trap: slow DB calls start failing fast (4 ms 503) -&gt; success p99 IMPROVES!
const rand = mulberry32(9902);
const okLatenciesDuringIncident = [];
let totalReqs = 0;
let err503 = 0;
for (let i = 0; i &lt; 10_000; i++) {
  totalReqs++;
  if (rand() &lt; 0.97) {
    okLatenciesDuringIncident.push(8 + rand() * 20);
  } else {
    // Previously slow 700-1300ms DB path now fails fast with 503 in 4ms (excluded from 200 latency!)
    err503++;
  }
}
const incidentOkStats = summarizeDistribution(okLatenciesDuringIncident, 200);
const errRatePct = (err503 / totalReqs) * 100;
console.log(
  '  [fast-fail 503 trap] before: p99=' + fmt(stats.p99) + ' err=0.00%' +
  ' | during outage: ok_p99=' + fmt(incidentOkStats.p99) + ' (LOOKS BETTER!) err=' + errRatePct.toFixed(2) + '%'
);

// 4. Time-window averaging trap: 23 calm hours + 1 outage hour
const buckets = [0.01, 0.025, 0.05, 0.1, 0.5, 1.0, 2.0];
const hourlyP99s = [];
const allDayLat = [];
const hourlyBucketArrays = [];

for (let h = 0; h &lt; 24; h++) {
  const hist = new Histogram({ name: 'tmp', help: 'tmp', buckets });
  const hourLat = [];
  const isOutageHour = h === 14;
  for (let i = 0; i &lt; 1000; i++) {
    const ms = isOutageHour
      ? (rand() &lt; 0.70 ? 10 + rand() * 15 : 800 + rand() * 600)
      : (10 + rand() * 15);
    hourLat.push(ms);
    allDayLat.push(ms);
    hist.observe({}, ms / 1000);
  }
  const hStats = summarizeDistribution(hourLat, 200);
  hourlyP99s.push(hStats.p99 ?? 0);
  hourlyBucketArrays.push(hist.getBuckets({}));
}

const naiveAvgHourlyP99 = hourlyP99s.reduce((a, b) =&gt; a + b, 0) / hourlyP99s.length;
const true24hStats = summarizeDistribution(allDayLat, 200);
const merged24hBuckets = mergeHistogramBuckets(hourlyBucketArrays);
const merged24hTotal = merged24hBuckets[merged24hBuckets.length - 1]?.count ?? 0;

console.log(
  '  [24h zoom-out trap] avg(24 hourly p99)=' + naiveAvgHourlyP99.toFixed(1) + 'ms (SHRUNK!)' +
  ' | true 24h p99=' + fmt(true24hStats.p99) +
  ' | merged24hBuckets.total=' + merged24hTotal
);

const statsOk =
  stats.p50 !== null &amp;&amp;
  stats.mean &gt; 30 &amp;&amp; stats.mean &lt; 50 &amp;&amp;
  stats.p50 &gt; 12 &amp;&amp; stats.p50 &lt; 22 &amp;&amp;
  stats.p95 &lt; 30 &amp;&amp;
  stats.p99 &gt; 800 &amp;&amp;
  stats.ratioP99P50 &gt; 40 &amp;&amp;
  stats.overThresholdCount &gt; 2500 &amp;&amp;
  incidentOkStats.p99 !== null &amp;&amp;
  incidentOkStats.p99 &lt; 30 &amp;&amp;
  true24hStats.p99 !== null &amp;&amp;
  true24hStats.p99 &gt; naiveAvgHourlyP99 * 5 &amp;&amp;
  merged24hTotal === 24000;

console.log('TASK 2 AUDIT : ' + (statsOk ? 'PASS' : 'FAIL'));
process.exit(statsOk ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/03-histogram-buckets.mjs
// Task 3 runner: Histogram 104B vs 7.6MB, linear interpolation error, 3 bucket strategies &amp; deploy kink
import {
  DEFAULT_PROM_BUCKETS,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  generateBimodalLatenciesMs,
  histogramQuantile,
  mergeHistogramBuckets,
} from './lib/metrics-core.mjs';

console.log('=== TASK 3: HISTOGRAM 104B FOOTPRINT, INTERPOLATION ERROR &amp; BUCKET TUNING ===');

const N = 1_000_000;
const latMs = generateBimodalLatenciesMs(N, 43026);
const sortedMs = Float64Array.from(latMs).sort();
const exactMs = (p) =&gt; sortedMs[Math.min(N - 1, Math.floor(N * p))];

const exact = {
  p50: exactMs(0.50),
  p90: exactMs(0.90),
  p95: exactMs(0.95),
  p99: exactMs(0.99),
  p999: exactMs(0.999),
};

// 1. Storage size comparison (8 bytes per Float64 sample vs 8 bytes per counter)
const rawBytes = N * 8;
const defaultHistBytes = (DEFAULT_PROM_BUCKETS.length + 2) * 8; // 11 buckets + sum + count = 13 * 8 = 104 B
const tunedHistBytes = (LABFLOW_TUNED_BUCKETS.length + 2) * 8;
console.log(
  '  [footprint N=1,000,000] raw=' + (rawBytes / (1024 * 1024)).toFixed(2) + ' MiB' +
  ' | 11-bucket hist=' + defaultHistBytes + ' B (' + Math.round(rawBytes / defaultHistBytes) + 'x smaller)' +
  ' | tuned hist=' + tunedHistBytes + ' B'
);

// Helper to evaluate a bucket strategy on all 1,000,000 samples
function evalStrategy(label, buckets) {
  const hist = new Histogram({ name: 'lat', help: 'lat', buckets });
  for (let i = 0; i &lt; N; i++) {
    hist.observe({}, latMs[i] / 1000);
  }
  const cum = hist.getBuckets({});
  const est = {
    p50: histogramQuantile(0.50, cum) * 1000,
    p90: histogramQuantile(0.90, cum) * 1000,
    p95: histogramQuantile(0.95, cum) * 1000,
    p99: histogramQuantile(0.99, cum) * 1000,
    p999: histogramQuantile(0.999, cum) * 1000,
  };
  const errs = {};
  let maxErrPct = 0;
  for (const k of Object.keys(exact)) {
    const e = Math.abs(est[k] - exact[k]) / exact[k] * 100;
    errs[k] = e;
    if (e &gt; maxErrPct) maxErrPct = e;
  }
  return { label, count: buckets.length, est, errs, maxErrPct };
}

const expBuckets = Array.from({ length: 16 }, (_, i) =&gt; Number((0.004 * Math.pow(1.7, i)).toFixed(4)));
const rDef = evalStrategy('default prom-client', DEFAULT_PROM_BUCKETS);
const rExp = evalStrategy('exponential (1.7x)', expBuckets);
const rTuned = evalStrategy('LabFlow tuned', LABFLOW_TUNED_BUCKETS);

console.log('  [default prom-client 11 buckets vs exact sorted]');
for (const k of ['p50', 'p90', 'p95', 'p99', 'p999']) {
  console.log(
    '    ' + k.padEnd(6) +
    'exact=' + exact[k].toFixed(1).padStart(7) + 'ms' +
    '  hist=' + rDef.est[k].toFixed(1).padStart(7) + 'ms' +
    '  err=' + rDef.errs[k].toFixed(1).padStart(5) + '%'
  );
}

console.log('  [3-strategy summary]');
for (const r of [rDef, rExp, rTuned]) {
  console.log(
    '    ' + r.label.padEnd(22) +
    String(r.count).padStart(2) + ' buckets' +
    '  maxErr=' + r.maxErrPct.toFixed(1).padStart(5) + '%' +
    '  p95=' + r.est.p95.toFixed(1) + 'ms (exact ' + exact.p95.toFixed(1) + 'ms)'
  );
}

// 2. Bucket-change deployment kink demo: identical traffic, bucket boundary changes mid-window
// Before deploy: le=0.025 -&gt; 0.05; After deploy: le=0.03 -&gt; 0.05
const beforeHist = new Histogram({ name: 'd', help: 'd', buckets: [0.01, 0.025, 0.05, 0.1] });
const afterHist = new Histogram({ name: 'd', help: 'd', buckets: [0.01, 0.03, 0.05, 0.1] });
for (let i = 0; i &lt; 2000; i++) {
  const s = (12 + (i % 16)) / 1000; // identical 12–27 ms traffic
  beforeHist.observe({}, s);
  afterHist.observe({}, s);
}
const p95Before = histogramQuantile(0.95, beforeHist.getBuckets({})) * 1000;
const p95After = histogramQuantile(0.95, afterHist.getBuckets({})) * 1000;
console.log(
  '  [bucket-change deploy kink] identical traffic (12-27ms): oldBuckets p95=' +
  p95Before.toFixed(1) + 'ms -&gt; newBuckets p95=' + p95After.toFixed(1) +
  'ms (looks like a deploy change, zero real change!)'
);

// 3. Edge cases for histogramQuantile
const emptyNaN = Number.isNaN(histogramQuantile(0.95, [{ le: 0.1, count: 0 }, { le: Infinity, count: 0 }]));
const infClamp = histogramQuantile(0.99, [{ le: 1, count: 10 }, { le: 5, count: 20 }, { le: Infinity, count: 100 }]);
const edgeOk = emptyNaN &amp;&amp; infClamp === 5;
console.log('  [edge cases] emptyIsNaN=' + emptyNaN + ' overflowClampsToMaxFinite=' + infClamp);

const pass =
  rDef.errs.p95 &gt; 50 &amp;&amp;
  rExp.maxErrPct &lt; 25 &amp;&amp;
  LABFLOW_TUNED_BUCKETS.length &gt;= 14 &amp;&amp;
  LABFLOW_TUNED_BUCKETS.length &lt;= 20 &amp;&amp;
  LABFLOW_TUNED_BUCKETS[LABFLOW_TUNED_BUCKETS.length - 1] &gt;= 5 &amp;&amp;
  rTuned.maxErrPct &lt; 10 &amp;&amp;
  rTuned.errs.p95 &lt; 10 &amp;&amp;
  Math.abs(p95Before - p95After) &gt; 5 &amp;&amp;
  edgeOk;

console.log('TASK 3 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/04-cardinality-explosion.mjs
// Task 4 runner: Label cardinality multiplication, req.path/bot-404/userId/err.message explosion &amp; fix
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Counter,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  classifyCustomerTier,
  classifyErrorKind,
  createHttpMetricsMiddleware,
  estimateCardinality,
  simulateExpressRequest,
} from './lib/metrics-core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log('=== TASK 4: LABEL CARDINALITY EXPLOSION (BUG-HUNT &amp; FIX) ===');

// 1. Multiplication table (matching Lesson 4.4 math: 28 routes, 8 methods, 10 codes, ~3 KB/series)
const scenarios = [
  ['route(28) * method(8) [base]', [28, 8]],
  ['+ code(10)', [28, 8, 10]],
  ['+ userId(10,000) [on base 224]', [28, 8, 10_000]],
  ['+ raw noteId(200,000) [on 28*1]', [28, 200_000]],
  ['+ timestamp ms/day [on 32*1]', [32, 86_400_000]],
];
console.log('  [cardinality multiplication (~3 KB/series)]');
const calcResults = scenarios.map(([name, dims]) =&gt; {
  const res = estimateCardinality(dims, 3000);
  console.log(
    '    ' + name.padEnd(36) +
    String(res.series).padStart(14) + ' series' +
    '   ~' + res.ramMB.toFixed(1).padStart(10) + ' MB'
  );
  return res;
});
const calcOk =
  calcResults[0].series === 224 &amp;&amp;
  calcResults[1].series === 2240 &amp;&amp;
  calcResults[2].series === 2_240_000 &amp;&amp;
  calcResults[2].ramMB &gt; 6000 &amp;&amp;
  calcResults[3].series === 5_600_000;

// 2. Live 500-request burst: 300 note views (100 users, 300 noteIds), 80 bookings, 120 404 scanner bots
const httpReq = new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests handled',
  labelNames: ['method', 'route', 'code', 'userId'],
});
const httpDur = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route', 'userId'],
  buckets: LABFLOW_TUNED_BUCKETS,
});
const middleware = createHttpMetricsMiddleware({
  httpRequests: httpReq,
  httpDuration: httpDur,
  skipPaths: ['/metrics', '/health'],
});

const botPaths = [
  '/wp-admin', '/.env', '/phpmyadmin', '/.git/config', '/admin.php', '/xmlrpc.php',
];

for (let i = 0; i &lt; 300; i++) {
  simulateExpressRequest(
    middleware,
    {
      method: 'GET',
      path: '/api/v1/notes/note_' + String(i + 1).padStart(4, '0'),
      routePath: '/api/v1/notes/:id',
      userId: 'user_' + ((i % 100) + 1),
      durationSec: 0.018,
    },
    (_req, res) =&gt; res.status(200).end('ok')
  );
}
for (let i = 0; i &lt; 80; i++) {
  simulateExpressRequest(
    middleware,
    {
      method: 'POST',
      path: '/api/v1/bookings',
      routePath: '/api/v1/bookings',
      userId: 'user_' + ((i % 40) + 1),
      durationSec: 0.042,
    },
    (_req, res) =&gt; res.status(201).end('created')
  );
}
for (let i = 0; i &lt; 120; i++) {
  const probe = botPaths[i % botPaths.length] + '?scan=' + i;
  simulateExpressRequest(
    middleware,
    {
      method: 'GET',
      path: probe,
      routePath: undefined, // unmatched 404!
      userId: undefined,
      durationSec: 0.002,
    },
    (_req, res) =&gt; res.status(404).end('not found')
  );
}

// Verify /metrics and /health are skipped from access logs and HTTP counters
const scrapeRun = simulateExpressRequest(
  middleware,
  { method: 'GET', path: '/metrics', routePath: '/metrics', durationSec: 0.004 },
  (_req, res) =&gt; res.status(200).end('# metrics')
);

const promHttpText = httpReq.toPrometheusLines().join('&#92;n');
const hasUserIdInProm = promHttpText.includes('userId=');
const hasRawNoteId = promHttpText.includes('note_0001');
const hasBotPath = promHttpText.includes('/wp-admin');
const hasUnmatched404 = promHttpText.includes('route="unmatched",code="404"} 120');
const httpSeries = httpReq.seriesCount();

console.log(
  '  [500-req burst incl. 120 bot 404s] http_requests_total series=' + httpSeries +
  ' | hasUserId=' + hasUserIdInProm +
  ' hasRawNoteId=' + hasRawNoteId +
  ' hasBotPath=' + hasBotPath +
  ' unmatched404=' + hasUnmatched404 +
  ' skipMetricsLog=' + scrapeRun.res.skipAccessLog
);

// 3. Error message trap: 50 dynamic errors with IPs, ports, noteIds -&gt; bounded kind enum
const errorsTotal = new Counter({
  name: 'labflow_errors_total',
  help: 'Application errors grouped by bounded kind',
  labelNames: ['kind'],
});
const rawErrors = [
  'connect ETIMEDOUT 10.0.0.5:5432',
  'connect ETIMEDOUT 10.0.0.6:5432',
  'Prisma P1008 query timeout after 10000ms on slot 42',
  'Invalid note id note_9812 at line 42',
  'ValidationError: roomId must be UUID (got bad_77)',
  'Upstream LLM gateway returned HTTP 502 Bad Gateway',
  'Upstream service returned 503 Service Unavailable',
  'JWT expired for session sess_8831',
  'Unauthorized: missing bearer token',
  'Cannot read properties of undefined (reading x)',
];
for (let i = 0; i &lt; 50; i++) {
  const base = rawErrors[i % rawErrors.length];
  const dynamicMsg = base + ' [req=' + i + ']';
  const kind = classifyErrorKind(dynamicMsg);
  errorsTotal.inc({ kind });
}
const allowedKinds = new Set(['db_timeout', 'validation', 'upstream_5xx', 'auth', 'unknown']);
const emittedKinds = [...errorsTotal.labelStore.values()].map((l) =&gt; l.kind);
const errorKindsBounded =
  errorsTotal.seriesCount() &lt;= 5 &amp;&amp;
  emittedKinds.length === 5 &amp;&amp;
  emittedKinds.every((k) =&gt; allowedKinds.has(k));

console.log(
  '  [errors_total 50 dynamic msgs] series=' + errorsTotal.seriesCount() +
  ' kinds=' + JSON.stringify(emittedKinds.slice(0, 6)) +
  ' bounded=' + errorKindsBounded
);

// 4. Top-N + "other" customer tier pattern
const topTenants = ['fptu-hn', 'fptu-hcm', 'fptu-dn'];
const tierSet = new Set();
for (let i = 0; i &lt; 200; i++) {
  const id = i &lt; 3 ? topTenants[i] : 'club_' + i;
  tierSet.add(classifyCustomerTier(id, topTenants));
}
const tierOk = tierSet.size === 4 &amp;&amp; tierSet.has('other') &amp;&amp; tierSet.has('fptu-hn');
const tierPreview = [...tierSet].slice(0, 6);
console.log('  [top-N + other] distinctTiers=' + tierSet.size + ' sample=' + JSON.stringify(tierPreview) + ' ok=' + tierOk);

// 5. Write raw Prometheus snapshot for label-by-label diagnosis
const snapshotText =
  httpReq.toPrometheusLines().join('&#92;n') +
  '&#92;n&#92;n' +
  errorsTotal.toPrometheusLines().join('&#92;n') +
  '&#92;n';
const snapshotPath = path.join(__dirname, 'metrics-snapshot.prom');
fs.writeFileSync(snapshotPath, snapshotText, 'utf8');
const snapshotLines = snapshotText.trim().split('&#92;n').length;
console.log('  [snapshot] wrote metrics-snapshot.prom (' + snapshotLines + ' lines) — count distinct values per label to find the culprits');

const pass =
  calcOk &amp;&amp;
  httpSeries === 3 &amp;&amp;
  !hasUserIdInProm &amp;&amp;
  !hasRawNoteId &amp;&amp;
  !hasBotPath &amp;&amp;
  hasUnmatched404 &amp;&amp;
  scrapeRun.res.skipAccessLog === true &amp;&amp;
  errorKindsBounded &amp;&amp;
  tierOk;

console.log('TASK 4 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/05-golden-signals-and-exposure.mjs
// Task 5 runner: Four Golden Signals (RED + USE), business counter silent outage &amp; /metrics security
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Counter,
  Gauge,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  Registry,
  detectSilentBusinessOutage,
  evaluatePoolSaturation,
  metricsEndpointGuard,
} from './lib/metrics-core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log('=== TASK 5: GOLDEN SIGNALS, SILENT BUSINESS OUTAGE &amp; /METRICS SECURITY ===');

// 1. Saturation leads Latency &amp; Errors (USE on Postgres pool)
const dbPool = new Gauge({
  name: 'db_pool_connections',
  help: 'Postgres connection pool state',
  labelNames: ['state'],
});
const timeline = [
  { min: 1, inUse: 4, idle: 16, p99Ms: 22, errPct: 0.0 },
  { min: 2, inUse: 12, idle: 8, p99Ms: 26, errPct: 0.0 },
  { min: 3, inUse: 19, idle: 1, p99Ms: 31, errPct: 0.0 }, // Saturation warning BEFORE latency/errors jump!
  { min: 4, inUse: 20, idle: 0, p99Ms: 840, errPct: 4.5 }, // Now lagging indicators fire
];
let saturationWarnMinute = null;
let saturationCritMinute = null;
const levels = [];
for (const step of timeline) {
  dbPool.set({ state: 'in_use' }, step.inUse);
  dbPool.set({ state: 'idle' }, step.idle);
  const sat = evaluatePoolSaturation(
    dbPool.get({ state: 'in_use' }),
    dbPool.get({ state: 'idle' }),
    0.85
  );
  levels.push(sat.level);
  if (sat.level === 'warn' &amp;&amp; saturationWarnMinute === null) saturationWarnMinute = step.min;
  if (sat.level === 'critical' &amp;&amp; saturationCritMinute === null) saturationCritMinute = step.min;
}
const satOk =
  levels[0] === 'ok' &amp;&amp;
  levels[1] === 'ok' &amp;&amp;
  saturationWarnMinute === 3 &amp;&amp;
  saturationCritMinute === 4;
console.log(
  '  [saturation leads] levels=' + JSON.stringify(levels) +
  ' warnAtMin=' + saturationWarnMinute +
  ' critAtMin=' + saturationCritMinute +
  ' (p99 still 31ms at min 3, jumps to 840ms at min 4) ok=' + satOk
);

// 2. Silent frontend login outage (Lesson 4.5): system metrics all green, logins_total flat at 0
const normalCheck = detectSilentBusinessOutage({
  baselineRps: 50,
  currentRps: 48,
  currentErrorRate: 0.002,
  currentLoginsPerMin: 24,
  minExpectedLoginsPerMin: 5,
});
const sundayQuietCheck = detectSilentBusinessOutage({
  baselineRps: 50,
  currentRps: 12,
  currentErrorRate: 0.0,
  currentLoginsPerMin: 7, // quiet day, but logins STILL happen!
  minExpectedLoginsPerMin: 5,
});
const brokenLoginDeploy = detectSilentBusinessOutage({
  baselineRps: 50,
  currentRps: 5, // -90% traffic drop
  currentErrorRate: 0.0, // 0% 5xx!
  currentLoginsPerMin: 0, // flat zero logins!
  minExpectedLoginsPerMin: 5,
});
const outageOk =
  normalCheck.alert === false &amp;&amp;
  sundayQuietCheck.alert === false &amp;&amp;
  brokenLoginDeploy.alert === true;
console.log(
  '  [business counter] normal=' + normalCheck.alert +
  ' sundayQuiet=' + sundayQuietCheck.alert +
  ' brokenLoginDeploy=' + brokenLoginDeploy.alert + ' (' + brokenLoginDeploy.reason + ')'
);

// 3. /metrics security guard (incl. 12/11/2026 Docker bridge gateway 172.25.0.1 leak!)
const reg = new Registry();
const logins = reg.register(new Counter({
  name: 'logins_total',
  help: 'Login attempts by outcome',
  labelNames: ['outcome'],
}));
logins.inc({ outcome: 'success' }, 120);
reg.register(new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP latency',
  labelNames: ['method', 'route'],
  buckets: LABFLOW_TUNED_BUCKETS,
}));

const guardCfg = {
  publishedGatewayIps: ['172.25.0.1'],
  requiredToken: 'labflow-prom-scrape-secret',
  registry: reg,
};
const rPublic = metricsEndpointGuard({ remoteIp: '203.0.113.55', headers: {} }, guardCfg);
const rDockerGwNoTok = metricsEndpointGuard({ remoteIp: '172.25.0.1', headers: {} }, guardCfg);
const rDockerGwWithTok = metricsEndpointGuard(
  { remoteIp: '172.25.0.1', headers: { authorization: 'Bearer labflow-prom-scrape-secret' } },
  guardCfg
);
const rPromInternal = metricsEndpointGuard({ remoteIp: '172.25.0.9', headers: {} }, guardCfg);

const guardOk =
  rPublic.status === 403 &amp;&amp;
  rDockerGwNoTok.status === 401 &amp;&amp;
  rDockerGwWithTok.status === 200 &amp;&amp;
  rPromInternal.status === 200 &amp;&amp;
  rPromInternal.headers['content-type'].includes('text/plain');

console.log(
  '  [/metrics guard] public=' + rPublic.status +
  ' dockerGwNoToken=' + rDockerGwNoTok.status +
  ' dockerGwWithToken=' + rDockerGwWithTok.status +
  ' internalProm=' + rPromInternal.status +
  ' ok=' + guardOk
);

// 4. Audit configs/nginx-metrics.conf
const nginxConf = fs.readFileSync(path.join(__dirname, 'configs', 'nginx-metrics.conf'), 'utf8');
const hasMetricsBlock = /location&#92;s*=&#92;s*&#92;/metrics&#92;s*&#92;{[&#92;s&#92;S]*?&#92;}/.test(nginxConf);
const metricsBlock = (nginxConf.match(/location&#92;s*=&#92;s*&#92;/metrics&#92;s*&#92;{[&#92;s&#92;S]*?&#92;}/) ?? [''])[0];
const nginxChecks = {
  hasMetricsBlock,
  blocksPublic: /return&#92;s+403&#92;s*;|deny&#92;s+all&#92;s*;/.test(metricsBlock) &amp;&amp; !/proxy_pass/.test(metricsBlock),
  noLeakyAllowOnly: !/allow&#92;s+172&#92;.16&#92;.0&#92;.0&#92;/12/.test(metricsBlock),
  accessLogOff: /access_log&#92;s+off&#92;s*;/.test(metricsBlock),
};
const nginxOk = Object.values(nginxChecks).every(Boolean);
console.log('  [configs/nginx-metrics.conf] audit=' + (nginxOk ? 'OK' : 'FAIL') + ' details=' + JSON.stringify(nginxChecks));

const pass = satOk &amp;&amp; outageOk &amp;&amp; guardOk &amp;&amp; nginxOk;
console.log('TASK 5 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/06-metrics-audit-and-promql.mjs
// Task 6 runner: End-to-end LabFlow /metrics scrape validation &amp; phan-tich-chi-so.md audit
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Counter,
  Gauge,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  Registry,
  classifyErrorKind,
  createHttpMetricsMiddleware,
  histogramQuantile,
  metricsEndpointGuard,
  mulberry32,
  simulateExpressRequest,
} from './lib/metrics-core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log('=== TASK 6: END-TO-END LABFLOW /METRICS SCRAPE &amp; PROMQL AUDIT ===');

// 1. Register LabFlow's Chapter 4 core catalog (RED + DB USE + Outbound + Business)
const reg = new Registry();
const httpReq = reg.register(new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests handled by LabFlow',
  labelNames: ['method', 'route', 'code'],
}));
const httpDur = reg.register(new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: LABFLOW_TUNED_BUCKETS,
}));
const dbPool = reg.register(new Gauge({
  name: 'db_pool_connections',
  help: 'Postgres connection pool connections by state',
  labelNames: ['state'],
}));
const outboundReq = reg.register(new Counter({
  name: 'outbound_requests_total',
  help: 'Outbound HTTP requests to dependencies',
  labelNames: ['host', 'code'],
}));
const loginsTotal = reg.register(new Counter({
  name: 'logins_total',
  help: 'LabFlow student login outcomes',
  labelNames: ['outcome'],
}));
const notesCreated = reg.register(new Counter({
  name: 'notes_created_total',
  help: 'LabFlow experiment notes created',
  labelNames: [],
}));
const errorsTotal = reg.register(new Counter({
  name: 'labflow_errors_total',
  help: 'Application errors by bounded kind',
  labelNames: ['kind'],
}));

const middleware = createHttpMetricsMiddleware({
  httpRequests: httpReq,
  httpDuration: httpDur,
  skipPaths: ['/metrics', '/health'],
});

// 2. Simulate realistic LabFlow traffic (1,000 requests incl. slow tail, 503s, and 404 bots)
const rand = mulberry32(46026);
for (let i = 0; i &lt; 800; i++) {
  const isSlow = rand() &lt; 0.03;
  const durSec = isSlow ? (0.7 + rand() * 0.6) : (0.008 + rand() * 0.02);
  simulateExpressRequest(
    middleware,
    {
      method: 'GET',
      path: '/api/v1/notes/n_' + i,
      routePath: '/api/v1/notes/:id',
      userId: 'stu_' + (i % 250),
      durationSec: durSec,
    },
    (_req, res) =&gt; res.status(200).end('ok')
  );
}
for (let i = 0; i &lt; 100; i++) {
  const fail = i &lt; 5;
  simulateExpressRequest(
    middleware,
    {
      method: 'POST',
      path: '/api/v1/notes',
      routePath: '/api/v1/notes',
      userId: 'stu_' + i,
      durationSec: fail ? 0.006 : 0.035,
    },
    (_req, res) =&gt; res.status(fail ? 503 : 201).end(fail ? 'err' : 'created')
  );
  if (fail) {
    errorsTotal.inc({ kind: classifyErrorKind('connect ETIMEDOUT 10.0.0.5:5432 #' + i) });
  } else {
    notesCreated.inc({});
    outboundReq.inc({ host: 'llm-gateway.internal', code: '200' });
  }
}
for (let i = 0; i &lt; 50; i++) {
  simulateExpressRequest(
    middleware,
    {
      method: 'POST',
      path: '/api/v1/auth/login',
      routePath: '/api/v1/auth/login',
      durationSec: 0.024,
    },
    (_req, res) =&gt; res.status(200).end('token')
  );
  loginsTotal.inc({ outcome: 'success' });
}
for (let i = 0; i &lt; 50; i++) {
  simulateExpressRequest(
    middleware,
    { method: 'GET', path: '/.env.' + i, routePath: undefined, durationSec: 0.002 },
    (_req, res) =&gt; res.status(404).end('not found')
  );
}
dbPool.set({ state: 'in_use' }, 6);
dbPool.set({ state: 'idle' }, 14);

// 3. Scrape /metrics through security guard
const scrape = metricsEndpointGuard(
  { remoteIp: '172.25.0.9', headers: {} },
  { publishedGatewayIps: ['172.25.0.1'], requiredToken: 'secret', registry: reg }
);
const payload = scrape.body;
const notesBuckets = httpDur.getBuckets({ method: 'GET', route: '/api/v1/notes/:id' });
const notesP50Ms = histogramQuantile(0.50, notesBuckets) * 1000;
const notesP99Ms = histogramQuantile(0.99, notesBuckets) * 1000;
const totalSeries = reg.totalSeries();

const scrapeChecks = {
  status200: scrape.status === 200,
  hasAllTypes:
    payload.includes('# TYPE http_requests_total counter') &amp;&amp;
    payload.includes('# TYPE http_request_duration_seconds histogram') &amp;&amp;
    payload.includes('# TYPE db_pool_connections gauge') &amp;&amp;
    payload.includes('# TYPE logins_total counter') &amp;&amp;
    payload.includes('# TYPE notes_created_total counter'),
  noCardinalityLeak:
    payload.length &gt; 0 &amp;&amp;
    !payload.includes('stu_') &amp;&amp;
    !payload.includes('/.env.') &amp;&amp;
    !payload.includes('n_0'),
  boundedSeries: totalSeries &gt; 50 &amp;&amp; totalSeries &lt; 120,
  tailVisible: notesP50Ms &gt; 10 &amp;&amp; notesP50Ms &lt; 25 &amp;&amp; notesP99Ms &gt; 800,
};

console.log(
  '  [live scrape] status=' + scrape.status +
  ' totalSeries=' + totalSeries +
  ' notes_p50=' + notesP50Ms.toFixed(1) + 'ms' +
  ' notes_p99=' + notesP99Ms.toFixed(1) + 'ms' +
  ' err503=5/1000 (0.50%)'
);
console.log('  [scrape checks] ' + JSON.stringify(scrapeChecks));

// 4. Audit phan-tich-chi-so.md
const doc = fs.readFileSync(path.join(__dirname, 'phan-tich-chi-so.md'), 'utf8');
const fieldVal = (key) =&gt; {
  const m = doc.match(new RegExp('^&#92;&#92;s*-&#92;&#92;s*' + key + '&#92;&#92;s*:&#92;&#92;s*(.+)$', 'm'));
  return m ? m[1].trim() : '';
};

const vTraffic = fieldVal('promql_traffic_rate');
const vErrRatio = fieldVal('promql_error_ratio');
const vP50 = fieldVal('promql_p50_latency');
const vP99 = fieldVal('promql_p99_latency');
const vRatio = fieldVal('promql_p99_p50_ratio');
const vSummary = fieldVal('why_summary_fails_aggregation');
const vCard = fieldVal('cardinality_product_example');
const vCpu = fieldVal('why_cpu_percent_misleads_node');
const vLeak = fieldVal('why_allow_docker_cidr_leaks');

const docChecks = {
  noTodo: !/&#92;bTODO&#92;b/i.test(doc),
  trafficPromQL: /rate&#92;s*&#92;(&#92;s*http_requests_total/.test(vTraffic),
  errorRatioPromQL: /rate&#92;s*&#92;([^)]*5&#92;.&#92;./.test(vErrRatio) &amp;&amp; /&#92;//.test(vErrRatio),
  p50PromQL: /histogram_quantile&#92;s*&#92;(&#92;s*0&#92;.5/.test(vP50) &amp;&amp; /sum&#92;s+by&#92;s*&#92;(&#92;s*le&#92;s*&#92;)/.test(vP50),
  p99PromQL: /histogram_quantile&#92;s*&#92;(&#92;s*0&#92;.99/.test(vP99) &amp;&amp; /sum&#92;s+by&#92;s*&#92;(&#92;s*le&#92;s*&#92;)/.test(vP99),
  ratioPromQL: /histogram_quantile&#92;s*&#92;(&#92;s*0&#92;.99/.test(vRatio) &amp;&amp; /histogram_quantile&#92;s*&#92;(&#92;s*0&#92;.5/.test(vRatio) &amp;&amp; /&#92;//.test(vRatio),
  summaryReason: vSummary.length &gt;= 25 &amp;&amp; /(pod|container|instance|process|tiến&#92;s*trình|thực&#92;s*thể|gộp|cộng|trung&#92;s*bình|aggregate|average|quantile|phân&#92;s*vị)/i.test(vSummary),
  cardinalityMath: vCard.length &gt;= 20 &amp;&amp; /(×|&#92;*|x|nhân)/i.test(vCard) &amp;&amp; /(2,?240|2&#92;.240|224|series|chuỗi|tích|MB|GB)/i.test(vCard),
  cpuReason: vCpu.length &gt;= 25 &amp;&amp; /(single|1&#92;s*(luồng|nhân|thread|core)|một&#92;s*(luồng|nhân)|event&#92;s*loop|vòng&#92;s*lặp|12&#92;.5|12,5)/i.test(vCpu),
  dockerLeakReason: vLeak.length &gt;= 25 &amp;&amp; /(gateway|172&#92;.25&#92;.0&#92;.1|publish|công&#92;s*khai|cầu&#92;s*nối|bridge|token|auth|xác&#92;s*thực|cổng&#92;s*vào)/i.test(vLeak),
};
const docOk = Object.values(docChecks).every(Boolean);
console.log('  [phan-tich-chi-so.md] audit=' + (docOk ? 'OK' : 'FAIL') + ' details=' + JSON.stringify(docChecks));

const pass = Object.values(scrapeChecks).every(Boolean) &amp;&amp; docOk;
console.log('TASK 6 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/serve-metrics.mjs
// Task 6B: Live pure-Node HTTP server exposing /metrics on 127.0.0.1:19541 (auto-closes)
import http from 'node:http';
import {
  Counter,
  Gauge,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  Registry,
  createHttpMetricsMiddleware,
  metricsEndpointGuard,
} from './lib/metrics-core.mjs';

const PORT = Number(process.env.PORT ?? 19541);
const AUTO_CLOSE_MS = Number(process.env.AUTO_CLOSE_MS ?? 8000);
const REQUIRED_TOKEN = 'labflow-prom-scrape-secret';

const reg = new Registry();
const httpReq = reg.register(new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests handled by LabFlow',
  labelNames: ['method', 'route', 'code'],
}));
const httpDur = reg.register(new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: LABFLOW_TUNED_BUCKETS,
}));
const dbPool = reg.register(new Gauge({
  name: 'db_pool_connections',
  help: 'Postgres connection pool state',
  labelNames: ['state'],
}));
dbPool.set({ state: 'in_use' }, 5);
dbPool.set({ state: 'idle' }, 15);

const middleware = createHttpMetricsMiddleware({
  httpRequests: httpReq,
  httpDuration: httpDur,
  skipPaths: ['/metrics', '/health'],
});

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  req.path = url.pathname;
  const rawIp = req.socket.remoteAddress ?? '';
  req.remoteIp = rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;

  middleware(req, res, () =&gt; {
    if (req.path === '/metrics') {
      // Treat 127.0.0.1 as a published gateway locally so curl tests 401 (no token) vs 200 (Bearer token)
      const out = metricsEndpointGuard(req, {
        publishedGatewayIps: ['127.0.0.1', '172.25.0.1'],
        requiredToken: REQUIRED_TOKEN,
        registry: reg,
      });
      res.writeHead(out.status, out.headers);
      res.end(out.body);
      return;
    }
    const noteMatch = req.path.match(/^&#92;/api&#92;/v1&#92;/notes&#92;/([^/]+)$/);
    if (req.method === 'GET' &amp;&amp; noteMatch) {
      req.route = { path: '/api/v1/notes/:id' };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, noteId: noteMatch[1] }));
      return;
    }
    req.route = undefined;
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
});

server.listen(PORT, '127.0.0.1', () =&gt; {
  console.log('LabFlow live /metrics server listening on http://127.0.0.1:' + PORT + ' (auto-closing in ' + (AUTO_CLOSE_MS / 1000) + 's)');
  setTimeout(() =&gt; {
    server.close(() =&gt; {
      console.log('Server closed cleanly.');
      process.exit(0);
    });
  }, AUTO_CLOSE_MS);
});
EOF</code></pre>
<p>Enter the folder and run Task 1 once to confirm the starter fails cleanly on the planted bugs:</p>
<pre><code class="language-bash">cd obs-lab-4 &amp;&amp; node 01-four-types-and-prom.mjs</code></pre>
<div class="out">=== TASK 1: FOUR METRIC TYPES, COUNTER RESETS &amp; PROMETHEUS TEXT ===
  [counter] monotonicGuard=false get200=41
  [gauge] student=3 admin=1 ok=true
  [rate()] withRestart=-15.67 req/s (expected 2.00) | misusedDecrementCounter=-0.07/s (fake spike!)
  [summary trap 2 pods] podA_p99=29.8ms podB_p99=1191.2ms | avg(p99)=610.5ms (WRONG) | max(p99)=1191.2ms (WRONG) | trueFleet_p99=1115.6ms
  [histogram cumulative] podA_inf=0 merged_inf=-1 cumulativeOk=false mergedOk=false
  [prom text] lines=0 totalSeries=13 valid=false
TASK 1 AUDIT : FAIL</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Build the four metric types, handle Counter resets, and prove the Summary trap</h4>
<p><strong>Why this step matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Lesson 4.1</a>):</strong> Choosing the wrong metric type is not a minor style nit — decrementing a Counter tricks <code>rate()</code> into inventing fake restarts, making histogram buckets non-cumulative breaks <code>histogram_quantile</code>, and deploying a <code>Summary</code> across two containers makes fleet-wide p99 mathematically impossible to compute.</p>
<p><strong>What to do in <code>lib/metrics-core.mjs</code>:</strong></p>
<ol>
  <li>In <code>Counter.prototype.inc(labels, delta)</code>: reject any negative (or non-number / <code>NaN</code>) <code>delta</code> by throwing a <code>RangeError</code>. Counters only go up; up/down values like <code>labflow_active_users</code> belong in a <code>Gauge</code>.</li>
  <li>In <code>Histogram.prototype.observe(labels, valueSeconds)</code>: remove the buggy <code>break</code> so <strong>every</strong> cumulative bucket with <code>valueSeconds &lt;= this.buckets[i]</code> is incremented, and always increment the final <code>+Inf</code> slot (<code>entry.counts[this.buckets.length] += 1</code>).</li>
  <li>In <code>Registry.prototype.metrics()</code>: return all registered metrics formatted via <code>toPrometheusLines().join(&#39;&#92;n&#39;)</code>, separated by a blank line and ending with a trailing newline.</li>
  <li>In <code>computeRate(samples)</code>: sum consecutive step deltas instead of naive <code>(last - first) / dt</code>. Whenever <code>curr &lt; prev</code> (a process restart reset the counter to zero), add <code>curr</code> instead of <code>curr - prev</code>.</li>
  <li>In <code>mergeHistogramBuckets(bucketLists)</code>: sum cumulative counts bucket-by-bucket across multiple containers or time windows (this is why Histogram buckets aggregate cleanly while Summary quantiles do not).</li>
</ol>
<p>Run the verifier:</p>
<pre><code class="language-bash">node 01-four-types-and-prom.mjs</code></pre>
<p><strong>Expected output</strong> (measured on authoring machine macOS arm64, Node 26.8.1):</p>
<div class="out">=== TASK 1: FOUR METRIC TYPES, COUNTER RESETS &amp; PROMETHEUS TEXT ===
  [counter] monotonicGuard=true get200=42
  [gauge] student=3 admin=1 ok=true
  [rate()] withRestart=2.00 req/s (expected 2.00) | misusedDecrementCounter=6.57/s (fake spike!)
  [summary trap 2 pods] podA_p99=29.8ms podB_p99=1191.2ms | avg(p99)=610.5ms (WRONG) | max(p99)=1191.2ms (WRONG) | trueFleet_p99=1115.6ms
  [histogram cumulative] podA_inf=9000 merged_inf=10000 cumulativeOk=true mergedOk=true
  [prom text] lines=21 totalSeries=13 valid=true
    # HELP http_requests_total HTTP requests handled by LabFlow
    # TYPE http_requests_total counter
    http_requests_total{method="GET",route="/api/v1/notes/:id",code="200"} 42
    http_requests_total{method="POST",route="/api/v1/bookings",code="201"} 11
    
    # HELP labflow_active_users Currently active student sessions
    # TYPE labflow_active_users gauge
TASK 1 AUDIT : PASS</div>
<p>Notice the two numbers side by side: when a real Counter resets after restart, <code>computeRate()</code> recovers the exact <code>2.00 req/s</code> — whereas when someone decrements a Counter from <code>100 → 99 → 98</code>, <code>computeRate()</code> interprets each <code>-1</code> as a restart and prints a phantom <strong>6.57/s spike</strong>! And across two containers (<code>podA_p99=29.8ms</code>, <code>podB_p99=1191.2ms</code>), both <code>avg(p99)=610.5ms</code> and <code>max(p99)=1191.2ms</code> miss the true fleet p99 (<code>1115.6ms</code>).</p>
<p><strong>Done when:</strong> <code>01-four-types-and-prom.mjs</code> prints <code>monotonicGuard=true</code>, <code>withRestart=2.00 req/s</code>, <code>cumulativeOk=true mergedOk=true</code>, <code>valid=true</code>, and <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Task 2 — Prove why average lies, reproduce the fast-fail 503 trap, and catch the 24h zoom-out bug</h4>
<p><strong>Why this step matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Lesson 4.2</a>):</strong> Averages sit in the empty gap between fast cache hits and slow cache misses and get <em>worse</em> as traffic grows. Even when teams switch to percentiles, two silent traps remain: fast-failing 503s make success p99 look artificially healthier during an outage, and averaging hourly p99s over 24 hours makes incidents visibly shrink when you zoom out.</p>
<p>Run the starter first to see what a mean-only dashboard hides:</p>
<pre><code class="language-bash">node 02-average-lies-and-tail.mjs</code></pre>
<div class="out">=== TASK 2: AVERAGE IS A LIE, FAST-FAIL TRAP &amp; WINDOW AGGREGATION ===
  [n=100,000 bimodal requests]
    mean         47.0 ms   &lt;- default dashboard headline (describes NOBODY)
    p50          TODO
    p90          TODO
    p95          TODO
    p99          TODO
    p99.9        TODO
    max          TODO
    p99/p50      TODO | &gt;200ms: null (TODO)
  [dilution] 1% tail @ 1,000ms -&gt; mean=24.9ms | 1% tail @ 10,000ms (10x worse) -&gt; mean=114.8ms (still &lt; 200ms!)
  [fast-fail 503 trap] before: p99=TODO err=0.00% | during outage: ok_p99=TODO (LOOKS BETTER!) err=3.20%
  [24h zoom-out trap] avg(24 hourly p99)=0.0ms (SHRUNK!) | true 24h p99=TODO | merged24hBuckets.total=0
TASK 2 AUDIT : FAIL</div>
<p><strong>What to do in <code>lib/metrics-core.mjs</code>:</strong></p>
<ol>
  <li>Complete <code>summarizeDistribution(latenciesMs, sloThresholdMs = 200)</code>: sort a copy (<code>Float64Array.from(latenciesMs).sort()</code> so you never mutate the caller&#39;s array), compute exact <code>mean</code>, <code>p50</code>, <code>p90</code>, <code>p95</code>, <code>p99</code>, <code>p999</code>, <code>max</code> (using index <code>Math.min(n - 1, Math.floor(n * p))</code>), <code>ratioP99P50 = p99 / p50</code>, <code>overThresholdCount</code> (count of samples <code>&gt; sloThresholdMs</code>), and <code>overThresholdPct</code>.</li>
</ol>
<p><em>Note on 24-hour bucket aggregation:</em> no extra code is required for <code>mergeHistogramBuckets</code> — you already implemented it in Task 1 and <code>02-average-lies-and-tail.mjs</code> calls it automatically. Simply inspect the output line <code>merged24hBuckets.total=24000</code> below to confirm all 24 hourly windows were summed before computing quantiles.</p>
<p>Run the verifier:</p>
<pre><code class="language-bash">node 02-average-lies-and-tail.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 2: AVERAGE IS A LIE, FAST-FAIL TRAP &amp; WINDOW AGGREGATION ===
  [n=100,000 bimodal requests]
    mean         47.0 ms   &lt;- default dashboard headline (describes NOBODY)
    p50          18.3 ms
    p90          26.6 ms
    p95          27.6 ms
    p99          1092.3 ms
    p99.9        1278.4 ms
    max          1300.0 ms
    p99/p50      59.8x | &gt;200ms: 2964 (2.96%)
  [dilution] 1% tail @ 1,000ms -&gt; mean=24.9ms | 1% tail @ 10,000ms (10x worse) -&gt; mean=114.8ms (still &lt; 200ms!)
  [fast-fail 503 trap] before: p99=1092.3 ms err=0.00% | during outage: ok_p99=27.8 ms (LOOKS BETTER!) err=3.20%
  [24h zoom-out trap] avg(24 hourly p99)=81.3ms (SHRUNK!) | true 24h p99=964.6 ms | merged24hBuckets.total=24000
TASK 2 AUDIT : PASS</div>
<p>Read those four blocks carefully: (1) <strong>Mean = 47.0 ms</strong> describes nobody — fast requests cluster around <code>18.3 ms</code> (<code>p50</code>) and slow ones around <code>1092.3 ms</code> (<code>p99</code>), a <strong>59.8×</strong> gap while <code>p95 = 27.6 ms</code> still looks calm. (2) Making a 1% tail 10× worse (1 s → 10 s) only moves the mean from <code>24.9 ms</code> to <code>114.8 ms</code> (exact <code>114.85 ms</code>, still green below 200 ms!). (3) During the fast-fail 503 outage, success <code>ok_p99</code> drops from <code>1092.3 ms</code> to <code>27.8 ms</code> — looking <em>better</em> while <code>3.20%</code> of users are getting 503 errors! (4) Averaging 24 hourly p99s reports <code>81.3 ms</code> when the true 24-hour p99 is <code>964.6 ms</code>.</p>
<p><strong>Done when:</strong> <code>02-average-lies-and-tail.mjs</code> prints all seven statistics, shows <code>ok_p99 &lt; 30 ms</code> alongside <code>err=3.20%</code>, shows <code>true 24h p99 &gt; 5x avg(hourly p99)</code>, and prints <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Task 3 — Implement <code>histogramQuantile</code> and tune 16 LabFlow buckets to fix the 68.9% error</h4>
<p><strong>Why this step matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Lesson 4.3</a>):</strong> A histogram compresses 1,000,000 samples (7.63 MiB) into 104 bytes constant — a <strong>76,923×</strong> reduction — but trades away exactness inside each bucket. When data clusters at one edge of a wide default bucket, Prometheus&#39;s linear interpolation can be off by ~69% silently.</p>
<p><strong>What to do in <code>lib/metrics-core.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>histogramQuantile(q, cumulativeBuckets)</code> following Prometheus&#39;s exact linear interpolation formula:
    <ul>
      <li>Return <code>NaN</code> if the bucket list is empty or total (<code>+Inf</code> count) is <code>0</code>.</li>
      <li>Compute <code>rank = q * total</code> and find the first bucket <code>idx</code> where <code>cumulativeBuckets[idx].count &gt;= rank</code>.</li>
      <li>If <code>idx</code> is the final <code>+Inf</code> bucket, clamp and return the highest finite boundary (<code>cumulativeBuckets[idx - 1].le</code>).</li>
      <li>Otherwise linearly interpolate between <code>lowerBound</code> (<code>0</code> for <code>idx === 0</code>, else <code>cumulativeBuckets[idx - 1].le</code>) and <code>upperBound = cumulativeBuckets[idx].le</code> using <code>(rank - lowerCount) / (upperCount - lowerCount)</code>.</li>
    </ul>
  </li>
  <li><strong>Design <code>LABFLOW_TUNED_BUCKETS</code> from your Task 2 data (do not copy blindly!):</strong>
    <ul>
      <li>Read the exact percentiles you just measured in Task 2: <code>p50 = 18.3 ms</code>, <code>p90 = 26.6 ms</code>, <code>p95 = 27.6 ms</code>, <code>p99 = 1092.3 ms</code>, <code>p99.9 = 1278.4 ms</code>, <code>max = 1300.0 ms</code>. Those numbers reveal two dense clusters — a fast cache-hit cluster (<code>8–28 ms</code>) and a slow cache-miss cluster (<code>700–1300 ms</code>) — with an empty valley in between.</li>
      <li>Build your own sorted array of <strong>14–20 boundaries (in seconds)</strong> inside <code>LABFLOW_TUNED_BUCKETS</code>: place tightly spaced boundaries across the fast cluster (e.g., ~5 ms spacing around <code>0.005–0.03 s</code>), use only 2–3 sparse bridge boundaries across the empty gap (<code>0.05–0.3 s</code>), pack boundaries tightly across the slow cluster (<code>0.6–1.4 s</code>), and leave headroom up to at least <code>5 s</code> (<code>&gt;= 5</code>).</li>
      <li>Run <code>node 03-histogram-buckets.mjs</code> to measure your array&#39;s <code>maxErr</code> and <code>p95</code> error, then tighten whichever cluster still has error &gt;= 10% until both drop under <code>10%</code> (any valid 14–20 bucket array that achieves <code>maxErr &lt; 10%</code> with top boundary <code>&gt;= 5</code> passes; a reference 16-bucket set is tucked in Hint 3 if you get stuck).</li>
    </ul>
  </li>
</ol>
<p>Run the verifier:</p>
<pre><code class="language-bash">node 03-histogram-buckets.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 3: HISTOGRAM 104B FOOTPRINT, INTERPOLATION ERROR &amp; BUCKET TUNING ===
  [footprint N=1,000,000] raw=7.63 MiB | 11-bucket hist=104 B (76923x smaller) | tuned hist=144 B
  [default prom-client 11 buckets vs exact sorted]
    p50   exact=   18.3ms  hist=   18.3ms  err=  0.0%
    p90   exact=   26.6ms  hist=   38.0ms  err= 43.2%
    p95   exact=   27.6ms  hist=   46.6ms  err= 68.9%
    p99   exact= 1099.7ms  hist= 1499.8ms  err= 36.4%
    p999  exact= 1280.9ms  hist= 2400.0ms  err= 87.4%
  [3-strategy summary]
    default prom-client   11 buckets  maxErr= 87.4%  p95=46.6ms (exact 27.6ms)
    exponential (1.7x)    16 buckets  maxErr= 18.6%  p95=32.7ms (exact 27.6ms)
    LabFlow tuned         16 buckets  maxErr=  6.3%  p95=29.3ms (exact 27.6ms)
  [bucket-change deploy kink] identical traffic (12-27ms): oldBuckets p95=40.0ms -&gt; newBuckets p95=29.0ms (looks like a deploy change, zero real change!)
  [edge cases] emptyIsNaN=true overflowClampsToMaxFinite=5
TASK 3 AUDIT : PASS</div>
<p>Adding just 5 extra buckets (+40 bytes per series: 104 B → 144 B) slashes worst-case interpolation error from <strong>87.4%</strong> (and <code>68.9%</code> on p95!) down to <strong>6.3%</strong>. Also look at the final section: changing one bucket edge from <code>0.025</code> to <code>0.03</code> on <em>identical</em> 12–27 ms traffic shifts estimated p95 from <code>40.0 ms</code> to <code>29.0 ms</code> — which is why changing histogram buckets in production creates a fake bend on graphs across the deploy timestamp!</p>
<p><strong>Done when:</strong> <code>03-histogram-buckets.mjs</code> shows default p95 error <code>&gt; 50%</code>, tuned <code>LABFLOW_TUNED_BUCKETS</code> error <code>&lt; 10%</code> (14–20 buckets, top boundary <code>&gt;= 5</code>), <code>emptyIsNaN=true</code>, <code>overflowClampsToMaxFinite=5</code>, and <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Task 4 (Bug-Hunt &amp; Incident Fix) — Stop the label cardinality explosion in LabFlow&#39;s middleware and error counter</h4>
<p><strong>Why this step matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Lesson 4.4</a>):</strong> Every added label <em>multiplies</em> active time series in Prometheus RAM (~3 KB/series). Unbounded labels (<code>req.path</code>, <code>userId</code>, raw <code>err.message</code>) are the #1 way engineers accidentally OOM-kill their own monitoring system right in the middle of an outage.</p>
<p>First run the starter script to observe the live explosion on just 500 requests and 50 errors:</p>
<pre><code class="language-bash">node 04-cardinality-explosion.mjs</code></pre>
<div class="out">=== TASK 4: LABEL CARDINALITY EXPLOSION (BUG-HUNT &amp; FIX) ===
  [cardinality multiplication (~3 KB/series)]
    route(28) * method(8) [base]                     0 series   ~       0.0 MB
    + code(10)                                       0 series   ~       0.0 MB
    + userId(10,000) [on base 224]                   0 series   ~       0.0 MB
    + raw noteId(200,000) [on 28*1]                  0 series   ~       0.0 MB
    + timestamp ms/day [on 32*1]                     0 series   ~       0.0 MB
  [500-req burst incl. 120 bot 404s] http_requests_total series=461 | hasUserId=true hasRawNoteId=true hasBotPath=true unmatched404=false skipMetricsLog=false
  [errors_total 50 dynamic msgs] series=50 kinds=["connect ETIMEDOUT 10.0.0.5:5432 [req=0]","connect ETIMEDOUT 10.0.0.6:5432 [req=1]","Prisma P1008 query timeout after 10000ms on slot 42 [req=2]","Invalid note id note_9812 at line 42 [req=3]","ValidationError: roomId must be UUID (got bad_77) [req=4]","Upstream LLM gateway returned HTTP 502 Bad Gateway [req=5]"] bounded=false
  [top-N + other] distinctTiers=200 sample=["fptu-hn","fptu-hcm","fptu-dn","club_3","club_4","club_5"] ok=false
  [snapshot] wrote metrics-snapshot.prom (516 lines) — count distinct values per label to find the culprits
TASK 4 AUDIT : FAIL</div>
<p><strong>Step 1 — Diagnose the broken <code>/metrics</code> snapshot BEFORE editing any code:</strong> Just like a real Prometheus OOM incident, you start with a bloated scrape dump (<code>metrics-snapshot.prom</code>, 516 lines for only 500 requests!) and must identify <em>which labels</em> caused the blowup. Run this one-liner to count distinct values per label name:</p>
<pre><code class="language-bash">node -e "const fs=require('fs'),m=new Map();for(const l of fs.readFileSync('metrics-snapshot.prom','utf8').split('&#92;n')){if(l===''||l[0]==='#')continue;for(const[,k,v]of l.matchAll(/(&#92;w+)=&#92;"([^&#92;"]*)&#92;"/g)){if(m.has(k)===false)m.set(k,new Set());m.get(k).add(v);}}for(const[k,s]of [...m].sort((a,b)=&gt;b[1].size-a[1].size))console.log(k.padEnd(10)+'distinct='+s.size+'  sample='+[...s].slice(0,2).join(' | '));"</code></pre>
<div class="out">route     distinct=422  sample=/api/v1/notes/note_0001 | /api/v1/notes/note_0002
userId    distinct=101  sample=user_1 | user_2
kind      distinct=50  sample=connect ETIMEDOUT 10.0.0.5:5432 [req=0] | connect ETIMEDOUT 10.0.0.6:5432 [req=1]
code      distinct=3  sample=200 | 201
method    distinct=2  sample=GET | POST</div>
<p>Stop and read your diagnosis table before touching code: <code>method</code> (2) and <code>code</code> (3) are safely bounded. The three exploding culprits jump right out: (a) <code>route</code> has <strong>422 distinct values</strong> (300 unique note IDs + 120 404 bot scan URLs + 1 booking route + <code>/metrics</code> itself sneaking into HTTP counters!), (b) <code>userId</code> has <strong>101 distinct values</strong> (grows linearly with every student forever), and (c) <code>kind</code> has <strong>50 distinct values</strong> (raw <code>err.message</code> strings with IPs and request numbers).</p>
<p><strong>Step 2 — Apply the fixes in <code>lib/metrics-core.mjs</code>:</strong></p>
<ol>
  <li><code>estimateCardinality(labelCardinalities, bytesPerSeries = 3000)</code>: compute the <strong>product</strong> of all dimensions and <code>ramMB = (series * bytesPerSeries) / (1024 * 1024)</code>.</li>
  <li><code>createHttpMetricsMiddleware</code>:
    <ul>
      <li>If <code>skipPaths</code> contains <code>req.path</code> (<code>/metrics</code>, <code>/health</code>), set <code>res.skipAccessLog = true</code> and call <code>next()</code> immediately without incrementing HTTP counters (stops 5,760 noisy scrape logs/day).</li>
      <li>Inside <code>res.on(&#39;finish&#39;)</code>, replace <code>req.path</code> with <code>const route = req.route?.path ?? &#39;unmatched&#39;</code> (collapses all <code>/api/v1/notes/:id</code> IDs into one template AND collapses every 404 bot probe into <code>unmatched</code>).</li>
      <li>Remove <code>userId</code> completely from both <code>httpDuration</code> and <code>httpRequests</code> labels (keep <code>userId</code> in structured logs from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Lesson 1.2</a> / traces in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Chapter 6</a>).</li>
    </ul>
  </li>
  <li><code>classifyErrorKind(errMessage)</code>: map dynamic messages into a strictly bounded 5-value enum: <code>&#39;db_timeout&#39;</code> (ETIMEDOUT / timeout / P1008 / 5432), <code>&#39;validation&#39;</code> (validation / invalid / uuid), <code>&#39;upstream_5xx&#39;</code> (502 / 503 / 504 / upstream), <code>&#39;auth&#39;</code> (jwt / unauthorized / token / auth), or <code>&#39;unknown&#39;</code>.</li>
  <li><code>classifyCustomerTier(customerId, topCustomers)</code>: return <code>customerId</code> if it is in <code>topCustomers</code>, otherwise <code>&#39;other&#39;</code> (bounded to <code>topCustomers.length + 1</code> forever).</li>
</ol>
<p>Run the verifier and re-run the same label-counting diagnostic on the fixed snapshot:</p>
<pre><code class="language-bash">node 04-cardinality-explosion.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 4: LABEL CARDINALITY EXPLOSION (BUG-HUNT &amp; FIX) ===
  [cardinality multiplication (~3 KB/series)]
    route(28) * method(8) [base]                   224 series   ~       0.6 MB
    + code(10)                                    2240 series   ~       6.4 MB
    + userId(10,000) [on base 224]             2240000 series   ~    6408.7 MB
    + raw noteId(200,000) [on 28*1]            5600000 series   ~   16021.7 MB
    + timestamp ms/day [on 32*1]            2764800000 series   ~ 7910156.3 MB
  [500-req burst incl. 120 bot 404s] http_requests_total series=3 | hasUserId=false hasRawNoteId=false hasBotPath=false unmatched404=true skipMetricsLog=true
  [errors_total 50 dynamic msgs] series=5 kinds=["db_timeout","validation","upstream_5xx","auth","unknown"] bounded=true
  [top-N + other] distinctTiers=4 sample=["fptu-hn","fptu-hcm","fptu-dn","other"] ok=true
  [snapshot] wrote metrics-snapshot.prom (13 lines) — count distinct values per label to find the culprits
TASK 4 AUDIT : PASS</div>
<p>Re-running the exact same diagnostic command on the fixed 13-line <code>metrics-snapshot.prom</code> confirms every label is bounded and <code>userId</code> is gone:</p>
<div class="out">kind      distinct=5  sample=db_timeout | validation
route     distinct=3  sample=/api/v1/notes/:id | /api/v1/bookings
code      distinct=3  sample=200 | 201
method    distinct=2  sample=GET | POST</div>
<p><code>http_requests_total</code> collapsed from <strong>461 series → 3 series</strong>, <code>labflow_errors_total</code> collapsed from <strong>50 → 5 series</strong>, and tenant tiers collapsed from <strong>200 → 4</strong>!</p>
<p><strong>Done when:</strong> you diagnosed the 3 exploding labels from <code>metrics-snapshot.prom</code>, and <code>04-cardinality-explosion.mjs</code> prints <code>http_requests_total series=3</code>, <code>unmatched404=true skipMetricsLog=true</code>, <code>errors_total ... series=5 bounded=true</code>, <code>distinctTiers=4</code>, and <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Task 5 (Bug-Hunt &amp; Security Hardening) — Wire Saturation alerts, catch the silent login outage, and lock down <code>/metrics</code></h4>
<p><strong>Why this step matters (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Lesson 4.5</a>):</strong> Among the Four Golden Signals, <strong>Saturation</strong> is the only leading indicator that warns <em>before</em> p99 and errors jump. Meanwhile, system metrics (RED + USE) only tell you whether the server is alive, NOT whether your product still works — when a broken frontend deploy breaks login, only a business counter (<code>logins_total</code>) catches it. Equally important: exposing <code>/metrics</code> publicly (or trusting <code>allow 172.16.0.0/12</code> on a published Docker port) leaks your internal architecture and business KPIs.</p>
<p>Run the starter first to diagnose all four broken defenses:</p>
<pre><code class="language-bash">node 05-golden-signals-and-exposure.mjs</code></pre>
<div class="out">=== TASK 5: GOLDEN SIGNALS, SILENT BUSINESS OUTAGE &amp; /METRICS SECURITY ===
  [saturation leads] levels=["ok","ok","ok","ok"] warnAtMin=null critAtMin=null (p99 still 31ms at min 3, jumps to 840ms at min 4) ok=false
  [business counter] normal=false sundayQuiet=false brokenLoginDeploy=false (system_metrics_green)
  [/metrics guard] public=200 dockerGwNoToken=200 dockerGwWithToken=200 internalProm=200 ok=false
  [configs/nginx-metrics.conf] audit=FAIL details={"hasMetricsBlock":true,"blocksPublic":false,"noLeakyAllowOnly":true,"accessLogOff":false}
TASK 5 AUDIT : FAIL</div>
<p>Diagnose what just failed: (a) the DB pool hit 19/20 in-use at minute 3 and 20/20 at minute 4, yet saturation reported <code>&quot;ok&quot;</code> every minute; (b) <code>brokenLoginDeploy</code> stayed <code>false</code> even with zero logins; (c) <code>/metrics</code> returned <code>200</code> to <em>everybody</em> — both the public Internet (<code>203.0.113.55</code>) and unauthenticated host traffic arriving through the Docker bridge gateway (<code>172.25.0.1</code>).</p>
<p><strong>What to fix:</strong></p>
<ol>
  <li><strong>Saturation leading indicator (<code>lib/metrics-core.mjs</code> → <code>evaluatePoolSaturation(inUse, idle, warnRatio = 0.85)</code>):</strong> Compute <code>total = inUse + idle</code> and <code>utilizationPct = total &gt; 0 ? (inUse / total) * 100 : 0</code> from <code>db_pool_connections</code>. Return <code>{ utilizationPct, saturated, level }</code> where <code>level</code> is <code>&#39;critical&#39;</code> (<code>saturated: true</code>) when <code>idle === 0</code> (pool exhausted, queries queueing), <code>&#39;warn&#39;</code> (<code>saturated: true</code>) when <code>utilizationPct &gt;= warnRatio * 100</code> (warns at minute 3 while p99 is still 31 ms!), and <code>&#39;ok&#39;</code> (<code>saturated: false</code>) otherwise.</li>
  <li><strong>Silent business outage detector (<code>lib/metrics-core.mjs</code> → <code>detectSilentBusinessOutage</code>):</strong> Keep the <code>currentErrorRate &gt; 0.05</code> check, AND catch the broken-login deploy: when traffic drops sharply (<code>currentRps &lt; baselineRps * 0.3</code>) <strong>and</strong> <code>currentLoginsPerMin &lt; minExpectedLoginsPerMin</code>, return <code>{ alert: true, reason: &#39;business_counter_flat_zero&#39; }</code>. Verify that a quiet Sunday (<code>currentRps=12</code>, <code>currentLoginsPerMin=7</code>) does <strong>not</strong> false-alarm!</li>
  <li><strong>Access guard (<code>lib/metrics-core.mjs</code> → <code>metricsEndpointGuard</code>):</strong> Decide who is allowed to scrape <code>/metrics</code> and enforce every row of the access matrix below (pay close attention to why <code>172.25.0.1</code> is inside <code>172.16.0.0/12</code> — think carefully about check ordering before looking at Hint 1!):
    <table>
      <thead>
        <tr><th>Caller / Source IP</th><th><code>Authorization</code> header</th><th>Expected HTTP status</th><th>Why</th></tr>
      </thead>
      <tbody>
        <tr><td>Public Internet (<code>203.0.113.55</code>)</td><td>None / invalid</td><td><code>403</code> (<code>Forbidden</code>)</td><td>Never expose internal metrics to the public Internet</td></tr>
        <tr><td>Docker bridge gateway (<code>172.25.0.1</code> in <code>publishedGatewayIps</code>)</td><td>None / invalid</td><td><code>401</code> (<code>Unauthorized: docker gateway requires token</code>)</td><td>Closes the 12/11/2026 published-port leak even though IP is inside <code>172.16.0.0/12</code></td></tr>
        <tr><td>Docker bridge gateway (<code>172.25.0.1</code>)</td><td><code>Bearer &lt;requiredToken&gt;</code></td><td><code>200</code> (Prometheus 0.0.4 text)</td><td>Authenticated scraper hop with valid Bearer token</td></tr>
        <tr><td>Internal Prometheus (<code>172.25.0.9</code>, non-gateway in <code>172.16.0.0/12</code>) or <code>127.0.0.1</code></td><td>None required</td><td><code>200</code> (Prometheus 0.0.4 text)</td><td>Direct scrape on an internal non-published Docker network</td></tr>
      </tbody>
    </table>
  </li>
  <li><strong>Nginx reverse proxy (<code>configs/nginx-metrics.conf</code>):</strong> Block <code>location = /metrics</code> on the public listener (no <code>proxy_pass</code>, no standalone <code>allow 172.16.0.0/12;</code>) and disable access logging for <code>/metrics</code> so 15-second scrapes do not flood logs with 5,760 lines/day.</li>
</ol>
<p>Run the verifier:</p>
<pre><code class="language-bash">node 05-golden-signals-and-exposure.mjs</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">=== TASK 5: GOLDEN SIGNALS, SILENT BUSINESS OUTAGE &amp; /METRICS SECURITY ===
  [saturation leads] levels=["ok","ok","warn","critical"] warnAtMin=3 critAtMin=4 (p99 still 31ms at min 3, jumps to 840ms at min 4) ok=true
  [business counter] normal=false sundayQuiet=false brokenLoginDeploy=true (business_counter_flat_zero)
  [/metrics guard] public=403 dockerGwNoToken=401 dockerGwWithToken=200 internalProm=200 ok=true
  [configs/nginx-metrics.conf] audit=OK details={"hasMetricsBlock":true,"blocksPublic":true,"noLeakyAllowOnly":true,"accessLogOff":true}
TASK 5 AUDIT : PASS</div>
<p><strong>Done when:</strong> <code>05-golden-signals-and-exposure.mjs</code> prints <code>levels=["ok","ok","warn","critical"] warnAtMin=3 critAtMin=4 ok=true</code>, <code>brokenLoginDeploy=true</code> (while <code>sundayQuiet=false</code>), <code>public=403 dockerGwNoToken=401 dockerGwWithToken=200 internalProm=200</code>, <code>configs/nginx-metrics.conf audit=OK</code>, and <code>TASK 5 AUDIT : PASS</code>.</p>

<h4>Task 6 — Audit the full LabFlow workload, write PromQL, and <code>curl</code> a live <code>/metrics</code> HTTP server</h4>
<p><strong>Why this step matters (All of Chapter 4):</strong> Wire your entire metrics engine onto a 1,000-request LabFlow workload (7 core HTTP RED, Postgres USE, outbound dependency, error, and business counters from Lesson 4.5&#39;s 12-metric catalog — Node runtime USE metrics like event-loop lag &amp; GC follow in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Chapter 5</a>), write your own PromQL queries and architectural justifications in <code>phan-tich-chi-so.md</code>, and finally expose a real <code>node:http</code> <code>/metrics</code> endpoint on <code>127.0.0.1:19541</code> and scrape it with <code>curl</code>.</p>
<p><strong>Part A — Run the end-to-end workload &amp; complete <code>phan-tich-chi-so.md</code>:</strong> First see the broken starter result (12,791 exploded series on just 1,000 requests!):</p>
<pre><code class="language-bash">node 06-metrics-audit-and-promql.mjs</code></pre>
<div class="out">=== TASK 6: END-TO-END LABFLOW /METRICS SCRAPE &amp; PROMQL AUDIT ===
  [live scrape] status=200 totalSeries=12791 notes_p50=0.0ms notes_p99=0.0ms err503=5/1000 (0.50%)
  [scrape checks] {"status200":true,"hasAllTypes":false,"noCardinalityLeak":false,"boundedSeries":false,"tailVisible":false}
  [phan-tich-chi-so.md] audit=FAIL details={"noTodo":false,"trafficPromQL":false,"errorRatioPromQL":false,"p50PromQL":false,"p99PromQL":false,"ratioPromQL":false,"summaryReason":false,"cardinalityMath":false,"cpuReason":false,"dockerLeakReason":false}
TASK 6 AUDIT : FAIL</div>
<p>Open <code>phan-tich-chi-so.md</code> and replace every <code>TODO</code> using your own PromQL queries and conclusions from Tasks 1–5 (if you get stuck on PromQL syntax, check Hint 3):</p>
<ul>
  <li><code>promql_traffic_rate</code>: total HTTP requests per second across all pods over a 5-minute window (from <code>http_requests_total</code>).</li>
  <li><code>promql_error_ratio</code>: fraction of HTTP <code>5xx</code> requests divided by total HTTP requests over a 5-minute window (scale-independent error ratio).</li>
  <li><code>promql_p50_latency</code> and <code>promql_p99_latency</code>: fleet-wide median (<code>0.50</code>) and 99th-percentile (<code>0.99</code>) latency from <code>http_request_duration_seconds_bucket</code> over 5 minutes — remember to sum buckets across pods by <code>le</code> <em>before</em> computing the quantile!</li>
  <li><code>promql_p99_p50_ratio</code>: tail-amplification ratio dividing fleet p99 by fleet p50.</li>
  <li><strong>Written design justifications (audited by length + key concepts — write naturally in English or Vietnamese):</strong>
    <ul>
      <li><code>why_summary_fails_aggregation</code> (&gt;= 25 chars): explain why per-pod/container/process quantiles cannot be averaged or summed across instances (checked concepts: <code>pod</code> / <code>container</code> / <code>instance</code> / <code>process</code> / <code>aggregate</code> / <code>average</code> / <code>quantile</code>).</li>
      <li><code>cardinality_product_example</code> (&gt;= 20 chars): show the multiplication math and resulting series count or memory cost (checked concepts: multiplication symbol <code>*</code>/<code>×</code>/<code>x</code> plus <code>224</code> / <code>2,240</code> / <code>series</code> / <code>MB</code> / <code>GB</code>).</li>
      <li><code>why_cpu_percent_misleads_node</code> (&gt;= 25 chars): explain why single-threaded Node.js saturates one core at 12.5% on an 8-core machine and needs event-loop lag from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Lesson 5.1</a> (checked concepts: <code>single</code> / <code>1 thread</code> / <code>event loop</code> / <code>12.5</code>).</li>
      <li><code>why_allow_docker_cidr_leaks</code> (&gt;= 25 chars): explain why host traffic on a published Docker port arrives via the bridge gateway IP (<code>172.25.0.1</code>) and needs non-published networking or Bearer-token auth (checked concepts: <code>gateway</code> / <code>172.25.0.1</code> / <code>publish</code> / <code>bridge</code> / <code>token</code> / <code>auth</code>).</li>
    </ul>
  </li>
</ul>
<p>Run the workload &amp; worksheet verifier:</p>
<pre><code class="language-bash">node 06-metrics-audit-and-promql.mjs</code></pre>
<p><strong>Expected output (Part A):</strong></p>
<div class="out">=== TASK 6: END-TO-END LABFLOW /METRICS SCRAPE &amp; PROMQL AUDIT ===
  [live scrape] status=200 totalSeries=87 notes_p50=18.5ms notes_p99=1125.0ms err503=5/1000 (0.50%)
  [scrape checks] {"status200":true,"hasAllTypes":true,"noCardinalityLeak":true,"boundedSeries":true,"tailVisible":true}
  [phan-tich-chi-so.md] audit=OK details={"noTodo":true,"trafficPromQL":true,"errorRatioPromQL":true,"p50PromQL":true,"p99PromQL":true,"ratioPromQL":true,"summaryReason":true,"cardinalityMath":true,"cpuReason":true,"dockerLeakReason":true}
TASK 6 AUDIT : PASS</div>
<p><strong>Part B — Serve and <code>curl</code> live <code>/metrics</code> over real HTTP (port 19541, auto-closes in 3s):</strong> Starter file <code>serve-metrics.mjs</code> wires your <code>Registry</code>, <code>createHttpMetricsMiddleware</code>, and <code>metricsEndpointGuard</code> into a real <code>node:http</code> server on <code>127.0.0.1:19541</code> (it treats <code>127.0.0.1</code> as a published gateway locally so you can test both <code>401</code> and <code>200</code> with <code>curl</code>, then exits cleanly after 3 seconds). Run it and scrape it live:</p>
<pre><code class="language-bash">SCRAPE_TOKEN=labflow-prom-scrape-secret
AUTO_CLOSE_MS=3000 node serve-metrics.mjs &amp;
sleep 0.4
curl -s http://127.0.0.1:19541/api/v1/notes/note_42; echo
curl -s http://127.0.0.1:19541/api/v1/notes/note_99; echo
curl -s http://127.0.0.1:19541/wp-admin; echo
curl -s -o /dev/null -w "HTTP %{http_code}&#92;n" http://127.0.0.1:19541/metrics
curl -s -i -H "Authorization: Bearer $SCRAPE_TOKEN" http://127.0.0.1:19541/metrics | grep -E '^(HTTP/|content-type:|# HELP|# TYPE|http_requests_total|db_pool_connections|http_request_duration_seconds_(count|bucket.*le="&#92;+Inf"))'
wait</code></pre>
<p><strong>Expected output (Part B — real local HTTP scrape):</strong></p>
<div class="out">{"ok":true,"noteId":"note_42"}
{"ok":true,"noteId":"note_99"}
{"error":"not_found"}
HTTP 401
HTTP/1.1 200 OK
content-type: text/plain; version=0.0.4; charset=utf-8
# HELP http_requests_total HTTP requests handled by LabFlow
# TYPE http_requests_total counter
http_requests_total{method="GET",route="/api/v1/notes/:id",code="200"} 2
http_requests_total{method="GET",route="unmatched",code="404"} 1
# HELP http_request_duration_seconds HTTP request duration in seconds
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{method="GET",route="/api/v1/notes/:id",le="+Inf"} 2
http_request_duration_seconds_count{method="GET",route="/api/v1/notes/:id"} 2
http_request_duration_seconds_bucket{method="GET",route="unmatched",le="+Inf"} 1
http_request_duration_seconds_count{method="GET",route="unmatched"} 1
# HELP db_pool_connections Postgres connection pool state
# TYPE db_pool_connections gauge
db_pool_connections{state="in_use"} 5
db_pool_connections{state="idle"} 15
LabFlow live /metrics server listening on http://127.0.0.1:19541 (auto-closing in 3s)
Server closed cleanly.</div>
<p>Look at that real HTTP response: both note IDs (<code>note_42</code>, <code>note_99</code>) collapsed into one bounded series (<code>count = 2</code>), <code>/wp-admin</code> collapsed into <code>route=&quot;unmatched&quot;,code=&quot;404&quot;</code>, scraping without a token returned <code>HTTP 401</code>, scraping with the Bearer token returned valid Prometheus 0.0.4 text, and <code>/metrics</code> itself was never counted in <code>http_requests_total</code>!</p>
<p><em>Production mapping note (reference only — not run on the authoring machine because <code>prom-client</code> is not installed in this pure-Node workspace):</em> every Counter, Histogram, tuned bucket boundary, and route-template rule you wrote above maps 1-to-1 to <code>prom-client</code> in a real Express app:</p>
<pre><code class="language-typescript">// Production equivalent with prom-client (reference only — not run on authoring machine)
// import { Counter, Histogram, register } from 'prom-client';
// const httpRequests = new Counter({
//   name: 'http_requests_total',
//   help: 'HTTP requests handled',
//   labelNames: ['method', 'route', 'code'] as const,
// });
// const httpDuration = new Histogram({
//   name: 'http_request_duration_seconds',
//   help: 'HTTP request duration in seconds',
//   labelNames: ['method', 'route'] as const,
//   buckets: LABFLOW_TUNED_BUCKETS, // your 14–20 data-driven buckets from Task 3
// });</code></pre>
<p><strong>Done when:</strong> <code>06-metrics-audit-and-promql.mjs</code> reports <code>totalSeries=87</code> (down from <code>12791</code>!), <code>noCardinalityLeak: true</code>, <code>tailVisible: true</code>, <code>phan-tich-chi-so.md audit=OK</code>, <code>TASK 6 AUDIT : PASS</code>, AND your live <code>curl</code> against <code>127.0.0.1:19541/metrics</code> returns <code>401</code> without token and <code>200</code> Prometheus 0.0.4 text with the Bearer token.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Averaging percentiles across pods or across time windows produces a smooth, believable, completely wrong graph.</strong> Neither <code>avg(p99_podA, p99_podB)</code> nor Grafana averaging hourly p99s over 7 days equals the true p99. In Task 1, averaging pod A (<code>29.8 ms</code>) and pod B (<code>1191.2 ms</code>) gave <code>610.5 ms</code> when true fleet p99 was <code>1115.6 ms</code>; in Task 2, averaging 24 hourly p99s shrank a <code>964.6 ms</code> outage down to <code>81.3 ms</code>. Always store cumulative Histogram buckets, sum them first (<code>sum by (le) (rate(..._bucket[$__rate_interval]))</code>), and run <code>histogram_quantile</code> last.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Trap — Relying on <code>allow 172.16.0.0/12; deny all;</code> on a published Docker port leaks <code>/metrics</code>.</strong> As measured on 12/11/2026 in Lesson 4.5, requests arriving from the host through a published port enter the Docker bridge with source IP <code>172.25.0.1</code> (the bridge gateway), which matches <code>172.16.0.0/12</code> and returns <code>200 OK</code>. Never publish the scrape port to the host (keep Prometheus and backend on an internal Docker network), or enforce Bearer-token authentication — and verify from outside with <code>curl -s -o /dev/null -w &quot;%{http_code}&quot; https://your-domain/metrics</code> returning <code>403</code>/<code>404</code> (not <code>200</code>).</p>
</div>
<ul>
  <li><strong>Symptom:</strong> Counter rate graph shows random positive spikes when traffic is flat or dropping.<br><strong>Cause:</strong> A metric that can go down (like active users or open connections) was declared as a <code>Counter</code> instead of a <code>Gauge</code>, so every decrement triggers <code>rate()</code>&#39;s reset logic (Task 1 showed <code>100 → 99 → 98</code> producing <code>6.57/s</code>).<br><strong>Fix:</strong> Enforce monotonic <code>delta &gt;= 0</code> on Counters and use a <code>Gauge</code> for any current-level measurement.</li>
  <li><strong>Symptom:</strong> Histogram <code>p95</code> disagrees with raw logs by 40–70% even though bucket counts look populated.<br><strong>Cause:</strong> Either buckets were recorded non-cumulatively (missing counts in higher <code>le</code> buckets), or default <code>prom-client</code> buckets are too wide around your real clusters (e.g., <code>0.025</code> to <code>0.05</code> spans 25 ms right across a 27.6 ms p95).<br><strong>Fix:</strong> Always increment every bucket with <code>val &lt;= le</code> plus <code>+Inf</code>, measure real log percentiles once, and place dense buckets around p50/p95/p99/p99.9 with headroom above.</li>
  <li><strong>Symptom:</strong> Prometheus RAM climbs steadily every day and eventually OOM-kills in a WAL replay loop.<br><strong>Cause:</strong> High-cardinality labels like <code>req.path</code> (including 404 bot scans), <code>userId</code>, or raw <code>err.message</code> multiplied active time series into the millions.<br><strong>Fix:</strong> Ask &quot;what is the hard upper bound on distinct values?&quot; before adding any label; use <code>req.route?.path ?? &#39;unmatched&#39;</code>, map errors to a small <code>kind</code> enum, and keep per-user/per-request details in logs and traces.</li>
  <li><strong>Symptom:</strong> A deploy changes nothing in application code except histogram bucket boundaries, yet the p95 chart bends right at the deploy timestamp.<br><strong>Cause:</strong> <code>le</code> is part of a series&#39; identity; old bucket series freeze while new ones start at zero, so any window spanning the deploy interpolates across mixed boundaries (Task 3 shifted identical traffic from <code>40.0 ms</code> to <code>29.0 ms</code>).<br><strong>Fix:</strong> Change buckets intentionally, annotate the deploy date next to SLO alerts, and do not compare quantiles across the boundary window.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task yourself first. Open one hint level at a time only if you get stuck.</p>
<details>
  <summary>Hint 1 — Mental model &amp; where to look (Tasks 1–6)</summary>
  <ul>
    <li><strong>Task 1:</strong> A Prometheus histogram bucket <code>le=&quot;0.1&quot;</code> means &quot;all observations <code>&lt;= 0.1</code>&quot;, NOT &quot;only between 0.05 and 0.1&quot;. Removing the <code>break</code> and incrementing <code>entry.counts[this.buckets.length]</code> makes it cumulative. In <code>computeRate</code>, loop <code>i = 1..n-1</code> and add <code>curr &gt;= prev ? curr - prev : curr</code>.</li>
    <li><strong>Task 2 &amp; 3:</strong> Always sort a <em>copy</em> of the array in <code>summarizeDistribution</code>. For <code>histogramQuantile</code>, picture a straight line from <code>(lowerBound, lowerCount)</code> to <code>(upperBound, upperCount)</code> and solve for the x-value where y reaches <code>q * total</code>.</li>
    <li><strong>Task 4 &amp; 5:</strong> Never trust <code>req.path</code> or raw <code>err.message</code> in a label. In <code>evaluatePoolSaturation</code>, check <code>idle === 0</code> (<code>critical</code>) before <code>utilizationPct &gt;= warnRatio * 100</code> (<code>warn</code>). In <code>metricsEndpointGuard</code>, check the Docker gateway IP <em>before</em> granting blanket <code>172.16.0.0/12</code> internal access!</li>
  </ul>
</details>
<details>
  <summary>Hint 2 — Exact formulas, zone budgeting, and guard check order</summary>
  <ul>
    <li><strong><code>histogramQuantile</code> interpolation:</strong> <code>const rank = q * total;</code> find first <code>idx</code> with <code>buckets[idx].count &gt;= rank</code>. If <code>idx === buckets.length - 1</code> (<code>+Inf</code>), return <code>buckets[idx - 1].le</code>. Otherwise <code>lowerBound = idx === 0 ? 0 : buckets[idx - 1].le</code>, <code>lowerCount = idx === 0 ? 0 : buckets[idx - 1].count</code>, return <code>lowerBound + (upperBound - lowerBound) * ((rank - lowerCount) / (upperCount - lowerCount))</code>.</li>
    <li><strong>How to budget 16 LabFlow buckets without peeking:</strong> allocate ~6 tight edges across the fast cluster (<code>5–30 ms</code>, every 5 ms), ~3 bridge edges across the empty valley (<code>50 ms</code>, <code>100 ms</code>, <code>300 ms</code>), ~5 tight edges across the slow cluster (<code>600–1400 ms</code>, every 200 ms), and 2 headroom edges (<code>2 s</code>, <code>5 s</code>).</li>
    <li><strong><code>metricsEndpointGuard</code> branch order:</strong> check <code>hasValidToken = (authHeader === &#39;Bearer &#39; + requiredToken)</code> first. Then check <code>if (publishedGatewayIps.includes(ip) &amp;&amp; !hasValidToken)</code> → return <code>401</code> <em>before</em> evaluating <code>isInDocker172Range(ip)</code>! Only after ruling out published gateways should you allow <code>127.0.0.1</code> or internal <code>172.16.0.0/12</code>, returning <code>403</code> for every other unauthenticated IP.</li>
    <li><strong>Bounded error kinds:</strong> lowercase <code>errMessage</code> and match <code>etimedout/timeout/p1008/5432</code> → <code>db_timeout</code>; <code>validation/invalid/uuid</code> → <code>validation</code>; <code>502/503/504/upstream</code> → <code>upstream_5xx</code>; <code>jwt/unauthorized/token/auth</code> → <code>auth</code>; else <code>unknown</code>.</li>
  </ul>
</details>
<details>
  <summary>Hint 3 — Near-solution snippets for 16 buckets, nginx, and PromQL</summary>
  <p>Reference 16-bucket array for <code>LABFLOW_TUNED_BUCKETS</code> (one valid solution achieving <code>maxErr = 6.3%</code>):</p>
  <pre><code class="language-javascript">export const LABFLOW_TUNED_BUCKETS = [
  0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.05, 0.1,
  0.3, 0.6, 0.8, 1.0, 1.2, 1.4, 2, 5,
];</code></pre>
  <p>In <code>configs/nginx-metrics.conf</code>, lock the public proxy block completely:</p>
  <pre><code class="language-text">    location = /metrics {
        access_log off;
        return 403;
    }</code></pre>
  <p>In <code>phan-tich-chi-so.md</code>, use the exact PromQL patterns from Lessons 4.2 and 4.5:</p>
  <pre><code class="language-text">sum(rate(http_requests_total[5m]))
sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1: Monotonic Counter, Gauge, cumulative Histogram, reset-safe <code>computeRate</code>, and Prometheus 0.0.4 text</td><td>1.5</td><td><code>node 01-four-types-and-prom.mjs</code> prints <code>TASK 1 AUDIT : PASS</code></td></tr>
    <tr><td>Task 2: Exact bimodal percentiles, dilution proof, fast-fail 503 trap, and 24h bucket-first aggregation</td><td>1.5</td><td><code>node 02-average-lies-and-tail.mjs</code> prints <code>TASK 2 AUDIT : PASS</code></td></tr>
    <tr><td>Task 3: Accurate <code>histogramQuantile</code> linear interpolation and data-driven 14–20 bucket tuning (<code>maxErr &lt; 10%</code>)</td><td>2</td><td><code>node 03-histogram-buckets.mjs</code> prints <code>TASK 3 AUDIT : PASS</code></td></tr>
    <tr><td>Task 4: Label diagnosis + cardinality fix (<code>req.route?.path ?? &#39;unmatched&#39;</code>, no <code>userId</code>, bounded 5 error kinds, top-N + <code>other</code>)</td><td>2</td><td><code>node 04-cardinality-explosion.mjs</code> prints <code>TASK 4 AUDIT : PASS</code></td></tr>
    <tr><td>Task 5: DB pool saturation early warning, silent login outage detection, Docker gateway <code>172.25.0.1</code> token guard, and hardened <code>nginx-metrics.conf</code></td><td>1.5</td><td><code>node 05-golden-signals-and-exposure.mjs</code> prints <code>TASK 5 AUDIT : PASS</code></td></tr>
    <tr><td>Task 6: Clean end-to-end 1,000-req scrape, complete <code>phan-tich-chi-so.md</code>, and live HTTP <code>curl</code> scrape on <code>127.0.0.1:19541/metrics</code></td><td>1.5</td><td><code>node 06-metrics-audit-and-promql.mjs</code> prints <code>PASS</code> + live <code>curl</code> returns <code>401</code>/<code>200</code></td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All six unmodified runner scripts pass + live <code>/metrics</code> check succeeds</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <h4>1. Fixed <code>configs/nginx-metrics.conf</code></h4>
  <pre><code class="language-text"># LabFlow nginx config for /metrics (FIXED for Task 5)
# 1. Public reverse proxy blocks /metrics outright with return 403
# 2. access_log off; avoids 5,760 noisy scrape lines/day at 15s intervals
# 3. Prometheus scrapes labflow_backend:3001/metrics directly on an internal
#    non-published Docker network (never publish /metrics port to host; require
#    bearer token if a gateway hop is unavoidable)
server {
    listen 80;
    server_name labflow.local;

    location /api/ {
        proxy_pass http://labflow_backend:3001;
        proxy_set_header Host $host;
    }

    location = /metrics {
        access_log off;
        return 403;
    }
}</code></pre>
  <h4>2. Complete <code>lib/metrics-core.mjs</code></h4>
  <pre><code class="language-javascript">// LabFlow pure-Node metrics engine &amp; instrumentation (Reference Solution — Tasks 1–6)
import { EventEmitter } from 'node:events';

export const DEFAULT_PROM_BUCKETS = [
  0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10,
];

// Measured from LabFlow bimodal latency: fast cluster 8–28 ms, slow cluster 700–1300 ms.
// Dense around p50/p95 and p99/p99.9, with headroom up to 5s (16 buckets &lt;= 20 ceiling).
export const LABFLOW_TUNED_BUCKETS = [
  0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.05, 0.1,
  0.3, 0.6, 0.8, 1.0, 1.2, 1.4, 2, 5,
];

export function escapeLabelValue(val) {
  return String(val)
    .replace(/&#92;&#92;/g, '&#92;&#92;&#92;&#92;')
    .replace(/&#92;n/g, '&#92;&#92;n')
    .replace(/"/g, '&#92;&#92;"');
}

export function formatLabels(labelNames, labels, extra = null) {
  const parts = [];
  for (const k of labelNames) {
    if (labels &amp;&amp; labels[k] !== undefined) {
      parts.push(k + '="' + escapeLabelValue(labels[k]) + '"');
    }
  }
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      parts.push(k + '="' + escapeLabelValue(v) + '"');
    }
  }
  return parts.length &gt; 0 ? '{' + parts.join(',') + '}' : '';
}

function seriesKey(labelNames, labels) {
  return labelNames.map((k) =&gt; k + '=' + String(labels?.[k] ?? '')).join('|');
}

// ============================================================
// Task 1: Four metric types &amp; Prometheus text exposition
// ============================================================
export class Counter {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'counter';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.values = new Map();
    this.labelStore = new Map();
  }

  inc(labels = {}, delta = 1) {
    if (typeof delta !== 'number' || Number.isNaN(delta) || delta &lt; 0) {
      throw new RangeError('Counter cannot be decremented (use Gauge instead)');
    }
    const key = seriesKey(this.labelNames, labels);
    if (!this.labelStore.has(key)) this.labelStore.set(key, { ...labels });
    this.values.set(key, (this.values.get(key) ?? 0) + delta);
  }

  get(labels = {}) {
    return this.values.get(seriesKey(this.labelNames, labels)) ?? 0;
  }

  seriesCount() {
    return this.values.size;
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' counter',
    ];
    for (const [key, val] of this.values.entries()) {
      const lbl = formatLabels(this.labelNames, this.labelStore.get(key));
      lines.push(this.name + lbl + ' ' + val);
    }
    return lines;
  }
}

export class Gauge {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'gauge';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.values = new Map();
    this.labelStore = new Map();
  }

  set(labels = {}, value = 0) {
    const key = seriesKey(this.labelNames, labels);
    if (!this.labelStore.has(key)) this.labelStore.set(key, { ...labels });
    this.values.set(key, value);
  }

  inc(labels = {}, delta = 1) {
    this.set(labels, this.get(labels) + delta);
  }

  dec(labels = {}, delta = 1) {
    this.set(labels, this.get(labels) - delta);
  }

  get(labels = {}) {
    return this.values.get(seriesKey(this.labelNames, labels)) ?? 0;
  }

  seriesCount() {
    return this.values.size;
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' gauge',
    ];
    for (const [key, val] of this.values.entries()) {
      const lbl = formatLabels(this.labelNames, this.labelStore.get(key));
      lines.push(this.name + lbl + ' ' + val);
    }
    return lines;
  }
}

export class Histogram {
  constructor({ name, help, labelNames = [], buckets = DEFAULT_PROM_BUCKETS }) {
    this.type = 'histogram';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.buckets = [...buckets].sort((a, b) =&gt; a - b);
    this.store = new Map();
    this.labelStore = new Map();
  }

  _ensure(labels) {
    const key = seriesKey(this.labelNames, labels);
    let entry = this.store.get(key);
    if (!entry) {
      entry = {
        counts: new Array(this.buckets.length + 1).fill(0), // last slot = +Inf
        sum: 0,
        count: 0,
      };
      this.store.set(key, entry);
      this.labelStore.set(key, { ...labels });
    }
    return entry;
  }

  observe(labels = {}, valueSeconds = 0) {
    const entry = this._ensure(labels);
    // Prometheus histogram buckets are cumulative: increment EVERY bucket with valueSeconds &lt;= le
    for (let i = 0; i &lt; this.buckets.length; i++) {
      if (valueSeconds &lt;= this.buckets[i]) {
        entry.counts[i] += 1;
      }
    }
    entry.counts[this.buckets.length] += 1; // +Inf always increments
    entry.sum += valueSeconds;
    entry.count += 1;
  }

  startTimer(baseLabels = {}) {
    const startNs = process.hrtime.bigint();
    return (extraLabels = {}) =&gt; {
      const elapsedSec = Number(process.hrtime.bigint() - startNs) / 1e9;
      this.observe({ ...baseLabels, ...extraLabels }, elapsedSec);
      return elapsedSec;
    };
  }

  getBuckets(labels = {}) {
    const entry = this.store.get(seriesKey(this.labelNames, labels));
    if (!entry) return [];
    const out = this.buckets.map((le, i) =&gt; ({ le, count: entry.counts[i] }));
    out.push({ le: Infinity, count: entry.counts[this.buckets.length] });
    return out;
  }

  seriesCount() {
    return this.store.size * (this.buckets.length + 3);
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' histogram',
    ];
    for (const [key, entry] of this.store.entries()) {
      const lblObj = this.labelStore.get(key);
      for (let i = 0; i &lt; this.buckets.length; i++) {
        const lbl = formatLabels(this.labelNames, lblObj, { le: String(this.buckets[i]) });
        lines.push(this.name + '_bucket' + lbl + ' ' + entry.counts[i]);
      }
      const infLbl = formatLabels(this.labelNames, lblObj, { le: '+Inf' });
      lines.push(this.name + '_bucket' + infLbl + ' ' + entry.counts[this.buckets.length]);
      const baseLbl = formatLabels(this.labelNames, lblObj);
      lines.push(this.name + '_sum' + baseLbl + ' ' + Number(entry.sum.toFixed(6)));
      lines.push(this.name + '_count' + baseLbl + ' ' + entry.count);
    }
    return lines;
  }
}

export class Registry {
  constructor() {
    this.contentType = 'text/plain; version=0.0.4; charset=utf-8';
    this.items = [];
  }

  register(metric) {
    this.items.push(metric);
    return metric;
  }

  totalSeries() {
    return this.items.reduce((acc, m) =&gt; acc + m.seriesCount(), 0);
  }

  metrics() {
    return this.items.map((m) =&gt; m.toPrometheusLines().join('&#92;n')).join('&#92;n&#92;n') + '&#92;n';
  }
}

export function computeRate(samples) {
  if (!samples || samples.length &lt; 2) return 0;
  let totalIncrease = 0;
  for (let i = 1; i &lt; samples.length; i++) {
    const prev = samples[i - 1].value;
    const curr = samples[i].value;
    // Counter reset detection: if curr &lt; prev, process restarted -&gt; count curr from 0
    totalIncrease += curr &gt;= prev ? curr - prev : curr;
  }
  const dt = samples[samples.length - 1].tSec - samples[0].tSec;
  return dt &gt; 0 ? totalIncrease / dt : 0;
}

export function mergeHistogramBuckets(bucketLists) {
  if (!bucketLists || bucketLists.length === 0) return [];
  const base = bucketLists[0];
  return base.map((b, idx) =&gt; ({
    le: b.le,
    count: bucketLists.reduce((acc, list) =&gt; acc + (list[idx]?.count ?? 0), 0),
  }));
}

// ============================================================
// Task 2: Bimodal latency distribution &amp; bucket-first aggregation
// ============================================================
export function mulberry32(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

export function generateBimodalLatenciesMs(n = 100_000, seed = 42026) {
  const rand = mulberry32(seed);
  const lat = new Float64Array(n);
  for (let i = 0; i &lt; n; i++) {
    lat[i] = rand() &lt; 0.97 ? 8 + rand() * 20 : 700 + rand() * 600;
  }
  return lat;
}

export function summarizeDistribution(latenciesMs, sloThresholdMs = 200) {
  const n = latenciesMs.length;
  if (n === 0) {
    return {
      n: 0, mean: 0, p50: 0, p90: 0, p95: 0, p99: 0, p999: 0, max: 0,
      ratioP99P50: 0, overThresholdCount: 0, overThresholdPct: 0,
    };
  }
  const sorted = Float64Array.from(latenciesMs).sort();
  let sum = 0;
  let overThresholdCount = 0;
  for (let i = 0; i &lt; n; i++) {
    sum += sorted[i];
    if (sorted[i] &gt; sloThresholdMs) overThresholdCount++;
  }
  const q = (p) =&gt; sorted[Math.min(n - 1, Math.floor(n * p))];
  const p50 = q(0.50);
  const p90 = q(0.90);
  const p95 = q(0.95);
  const p99 = q(0.99);
  const p999 = q(0.999);
  const max = sorted[n - 1];
  return {
    n,
    mean: sum / n,
    p50,
    p90,
    p95,
    p99,
    p999,
    max,
    ratioP99P50: p50 &gt; 0 ? p99 / p50 : 0,
    overThresholdCount,
    overThresholdPct: (overThresholdCount / n) * 100,
  };
}

// ============================================================
// Task 3: Prometheus histogram_quantile (linear interpolation)
// ============================================================
export function histogramQuantile(q, cumulativeBuckets) {
  if (!cumulativeBuckets || cumulativeBuckets.length === 0) return NaN;
  const total = cumulativeBuckets[cumulativeBuckets.length - 1].count;
  if (total === 0) return NaN;
  if (q &lt;= 0) return 0;
  if (q &gt;= 1) {
    return cumulativeBuckets.length &gt;= 2
      ? cumulativeBuckets[cumulativeBuckets.length - 2].le
      : cumulativeBuckets[0].le;
  }

  const rank = q * total;
  let idx = 0;
  while (idx &lt; cumulativeBuckets.length - 1 &amp;&amp; cumulativeBuckets[idx].count &lt; rank) {
    idx++;
  }
  // If rank falls into +Inf bucket, clamp to highest finite bucket boundary (Prometheus rule)
  if (idx === cumulativeBuckets.length - 1) {
    return idx &gt; 0 ? cumulativeBuckets[idx - 1].le : 0;
  }

  const upperBound = cumulativeBuckets[idx].le;
  const upperCount = cumulativeBuckets[idx].count;
  const lowerBound = idx === 0 ? 0 : cumulativeBuckets[idx - 1].le;
  const lowerCount = idx === 0 ? 0 : cumulativeBuckets[idx - 1].count;
  const bucketPop = upperCount - lowerCount;
  if (bucketPop &lt;= 0) return upperBound;
  return lowerBound + (upperBound - lowerBound) * ((rank - lowerCount) / bucketPop);
}

// ============================================================
// Task 4: Cardinality guard, Express-compatible middleware &amp; bounded error kinds
// ============================================================
export function estimateCardinality(labelCardinalities, bytesPerSeries = 3000) {
  if (!labelCardinalities || labelCardinalities.length === 0) {
    return { series: 0, ramMB: 0 };
  }
  const series = labelCardinalities.reduce((prod, n) =&gt; prod * n, 1);
  const ramMB = (series * bytesPerSeries) / (1024 * 1024);
  return { series, ramMB };
}

export function classifyErrorKind(errMessage) {
  const s = String(errMessage).toLowerCase();
  if (s.includes('etimedout') || s.includes('timeout') || s.includes('p1008') || s.includes('5432')) {
    return 'db_timeout';
  }
  if (s.includes('validation') || s.includes('invalid') || s.includes('uuid')) {
    return 'validation';
  }
  if (s.includes('502') || s.includes('503') || s.includes('504') || s.includes('upstream')) {
    return 'upstream_5xx';
  }
  if (s.includes('jwt') || s.includes('unauthorized') || s.includes('token') || s.includes('auth')) {
    return 'auth';
  }
  return 'unknown';
}

export function classifyCustomerTier(customerId, topCustomers = []) {
  return topCustomers.includes(customerId) ? customerId : 'other';
}

export function createHttpMetricsMiddleware({
  httpRequests,
  httpDuration,
  skipPaths = ['/metrics', '/health'],
}) {
  const skipSet = new Set(skipPaths);
  return function metricsMiddleware(req, res, next) {
    if (skipSet.has(req.path)) {
      res.skipAccessLog = true;
      next();
      return;
    }
    const startSec = req._simulatedDurationSec;
    const end = httpDuration.startTimer({ method: req.method });
    res.on('finish', () =&gt; {
      // Bounded route template (never req.path!) + 'unmatched' catches 404 scanner bots
      const route = req.route?.path ?? 'unmatched';
      if (typeof startSec === 'number') {
        httpDuration.observe({ method: req.method, route }, startSec);
      } else {
        end({ route });
      }
      httpRequests.inc({
        method: req.method,
        route,
        code: String(res.statusCode),
      });
    });
    next();
  };
}

export function simulateExpressRequest(middleware, reqSpec, routeHandler) {
  const req = {
    method: reqSpec.method ?? 'GET',
    path: reqSpec.path ?? '/',
    route: reqSpec.routePath ? { path: reqSpec.routePath } : undefined,
    userId: reqSpec.userId,
    headers: reqSpec.headers ?? {},
    remoteIp: reqSpec.remoteIp ?? '127.0.0.1',
    _simulatedDurationSec: reqSpec.durationSec,
  };
  const res = new EventEmitter();
  res.statusCode = 200;
  res.headers = {};
  res.body = '';
  res.skipAccessLog = false;
  res.set = (k, v) =&gt; { res.headers[k.toLowerCase()] = v; };
  res.status = (c) =&gt; { res.statusCode = c; return res; };
  res.end = (body = '') =&gt; {
    res.body = body;
    res.emit('finish');
  };

  middleware(req, res, () =&gt; {
    routeHandler(req, res);
  });
  return { req, res };
}

// ============================================================
// Task 5: Golden Signals (Saturation), silent business outage &amp; /metrics guard
// ============================================================
export function evaluatePoolSaturation(inUse, idle, warnRatio = 0.85) {
  const total = inUse + idle;
  const utilizationPct = total &gt; 0 ? (inUse / total) * 100 : 0;
  if (total &gt; 0 &amp;&amp; idle === 0) {
    return { utilizationPct, saturated: true, level: 'critical' };
  }
  if (utilizationPct &gt;= warnRatio * 100) {
    return { utilizationPct, saturated: true, level: 'warn' };
  }
  return { utilizationPct, saturated: false, level: 'ok' };
}

export function detectSilentBusinessOutage({
  baselineRps,
  currentRps,
  currentErrorRate,
  currentLoginsPerMin,
  minExpectedLoginsPerMin = 5,
}) {
  if (currentErrorRate &gt; 0.05) {
    return { alert: true, reason: 'high_5xx_rate' };
  }
  const sharpTrafficDrop = baselineRps &gt; 0 &amp;&amp; currentRps &lt; baselineRps * 0.3;
  if (currentLoginsPerMin &lt; minExpectedLoginsPerMin &amp;&amp; sharpTrafficDrop) {
    return { alert: true, reason: 'business_counter_flat_zero' };
  }
  return { alert: false, reason: 'healthy' };
}

export function isInDocker172Range(ip) {
  const m = String(ip).match(/^172&#92;.(&#92;d+)&#92;.&#92;d+&#92;.&#92;d+$/);
  if (!m) return false;
  const second = Number(m[1]);
  return second &gt;= 16 &amp;&amp; second &lt;= 31;
}

export function metricsEndpointGuard(
  req,
  {
    publishedGatewayIps = ['172.25.0.1'],
    requiredToken = 'labflow-prom-scrape-secret',
    registry,
  }
) {
  const ip = req.remoteIp ?? '';
  const authHeader = req.headers?.authorization ?? req.headers?.Authorization ?? '';
  const hasValidToken = authHeader === 'Bearer ' + requiredToken;

  // Docker bridge gateway (e.g. 172.25.0.1) carries host traffic arriving via published port:
  // never trust IP allow-list alone — require bearer token!
  if (publishedGatewayIps.includes(ip) &amp;&amp; !hasValidToken) {
    return {
      status: 401,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
      body: 'Unauthorized: docker gateway requires token',
    };
  }

  const isTrustedInternal = ip === '127.0.0.1' || (isInDocker172Range(ip) &amp;&amp; !publishedGatewayIps.includes(ip));
  if (!isTrustedInternal &amp;&amp; !hasValidToken) {
    return {
      status: 403,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
      body: 'Forbidden',
    };
  }

  return {
    status: 200,
    headers: { 'content-type': registry.contentType },
    body: registry.metrics(),
  };
}</code></pre>
  <h4>3. Completed <code>phan-tich-chi-so.md</code></h4>
  <pre><code class="language-text"># LabFlow Metrics &amp; Golden Signals Audit (Task 6)

- promql_traffic_rate: sum(rate(http_requests_total[5m]))
- promql_error_ratio: sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
- promql_p50_latency: histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
- promql_p99_latency: histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
- promql_p99_p50_ratio: histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) / histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
- why_summary_fails_aggregation: A Summary computes quantiles inside each container/instance; averaging or taking max of two pods' p99 values is mathematically invalid, whereas Histogram buckets are cumulative counters that can be summed across pods before computing histogram_quantile.
- cardinality_product_example: 8 methods * 28 routes * 10 status codes = 2,240 series (~6.4 MB); multiplying by 10,000 userId values explodes base 224 series into 2,240,000 series (~6.4 GB &gt; 6 GB VPS RAM).
- why_cpu_percent_misleads_node: Node.js runs JavaScript on a single event-loop thread, so 100% saturation of one core on an 8-core machine reads as only 12.5% CPU; event loop lag (Chapter 5) is the true saturation signal.
- why_allow_docker_cidr_leaks: On a published Docker port, requests from the host arrive via the Docker bridge gateway IP (e.g. 172.25.0.1) which matches allow 172.16.0.0/12 and returns 200; do not publish the /metrics port or enforce bearer-token auth.</code></pre>
  <p><strong>Why each decision matters:</strong> (a) Enforcing <code>delta &gt;= 0</code> on <code>Counter</code> stops accidental decrements from triggering false reset spikes in <code>rate()</code>. (b) Storing cumulative buckets makes histograms additive across containers and time windows while keeping memory at a constant 144 bytes per series. (c) Placing 16 dense buckets around LabFlow&#39;s measured 8–28 ms and 700–1300 ms clusters drops silent interpolation error from 87.4% (68.9% on p95) down to 6.3%. (d) Replacing <code>req.path</code> with <code>req.route?.path ?? &#39;unmatched&#39;</code>, stripping <code>userId</code>, and mapping errors to 5 bounded kinds drops a 1,000-request workload from 12,791 exploding series to 87 bounded series. (e) Flagging DB pool saturation early (at 95% in-use while p99 is still 31 ms) buys lead time before queues back up, checking <code>logins_total</code> catches silent frontend breakage that system metrics miss, and explicitly gating Docker gateway IP <code>172.25.0.1</code> closes the real 12/11/2026 CIDR leak.</p>
  <h4>4. Verified solution outputs (Tasks 3, 4 &amp; 6 excerpts)</h4>
  <div class="out">=== TASK 3: HISTOGRAM 104B FOOTPRINT, INTERPOLATION ERROR &amp; BUCKET TUNING ===
  [footprint N=1,000,000] raw=7.63 MiB | 11-bucket hist=104 B (76923x smaller) | tuned hist=144 B
  [default prom-client 11 buckets vs exact sorted]
    p50   exact=   18.3ms  hist=   18.3ms  err=  0.0%
    p90   exact=   26.6ms  hist=   38.0ms  err= 43.2%
    p95   exact=   27.6ms  hist=   46.6ms  err= 68.9%
    p99   exact= 1099.7ms  hist= 1499.8ms  err= 36.4%
    p999  exact= 1280.9ms  hist= 2400.0ms  err= 87.4%
  [3-strategy summary]
    default prom-client   11 buckets  maxErr= 87.4%  p95=46.6ms (exact 27.6ms)
    exponential (1.7x)    16 buckets  maxErr= 18.6%  p95=32.7ms (exact 27.6ms)
    LabFlow tuned         16 buckets  maxErr=  6.3%  p95=29.3ms (exact 27.6ms)
  [bucket-change deploy kink] identical traffic (12-27ms): oldBuckets p95=40.0ms -&gt; newBuckets p95=29.0ms (looks like a deploy change, zero real change!)
  [edge cases] emptyIsNaN=true overflowClampsToMaxFinite=5
TASK 3 AUDIT : PASS</div>
  <div class="out">=== TASK 4: LABEL CARDINALITY EXPLOSION (BUG-HUNT &amp; FIX) ===
  [cardinality multiplication (~3 KB/series)]
    route(28) * method(8) [base]                   224 series   ~       0.6 MB
    + code(10)                                    2240 series   ~       6.4 MB
    + userId(10,000) [on base 224]             2240000 series   ~    6408.7 MB
    + raw noteId(200,000) [on 28*1]            5600000 series   ~   16021.7 MB
    + timestamp ms/day [on 32*1]            2764800000 series   ~ 7910156.3 MB
  [500-req burst incl. 120 bot 404s] http_requests_total series=3 | hasUserId=false hasRawNoteId=false hasBotPath=false unmatched404=true skipMetricsLog=true
  [errors_total 50 dynamic msgs] series=5 kinds=["db_timeout","validation","upstream_5xx","auth","unknown"] bounded=true
  [top-N + other] distinctTiers=4 sample=["fptu-hn","fptu-hcm","fptu-dn","other"] ok=true
  [snapshot] wrote metrics-snapshot.prom (13 lines) — count distinct values per label to find the culprits
TASK 4 AUDIT : PASS</div>
  <div class="out">=== TASK 6: END-TO-END LABFLOW /METRICS SCRAPE &amp; PROMQL AUDIT ===
  [live scrape] status=200 totalSeries=87 notes_p50=18.5ms notes_p99=1125.0ms err503=5/1000 (0.50%)
  [scrape checks] {"status200":true,"hasAllTypes":true,"noCardinalityLeak":true,"boundedSeries":true,"tailVisible":true}
  [phan-tich-chi-so.md] audit=OK details={"noTodo":true,"trafficPromQL":true,"errorRatioPromQL":true,"p50PromQL":true,"p99PromQL":true,"ratioPromQL":true,"summaryReason":true,"cardinalityMath":true,"cpuReason":true,"dockerLeakReason":true}
TASK 6 AUDIT : PASS</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Complete all 12 Chapter 4.5 metrics inside <code>serve-metrics.mjs</code>:</strong> Extend <code>serve-metrics.mjs</code> with the remaining metrics from Lesson 4.5&#39;s 12-metric catalog — <code>db_query_duration_seconds{operation}</code> (Histogram), <code>outbound_duration_seconds{host}</code> (Histogram), plus real process memory Gauges (<code>process_resident_memory_bytes</code> and <code>nodejs_heap_size_used_bytes</code> populated from <code>process.memoryUsage()</code>) — and check that scraping <code>/metrics</code> stays under 150 total series. <strong>Done when:</strong> <code>curl</code> returns all newly added metrics in valid Prometheus 0.0.4 format with live <code>rss</code> and <code>heapUsed</code> byte counts and zero unbounded labels.</li>
  <li><strong>Cardinality budget circuit-breaker inside <code>Registry</code>:</strong> Add a <code>maxSeriesPerMetric</code> ceiling (for example, <code>2,000</code>) to <code>Counter</code> and <code>Histogram</code> so that if a future teammate accidentally passes a high-cardinality label, any new unseen label combination beyond the cap is rolled into a single overflow bucket (<code>_overflow=&quot;true&quot;</code>) and increments <code>metrics_cardinality_overflow_total</code> instead of OOM-killing Prometheus. <strong>Done when:</strong> feeding 10,000 distinct label values caps active series at <code>maxSeriesPerMetric + 1</code> and records the overflow count.</li>
  <li><strong>Auto-recommend buckets from NDJSON request logs:</strong> Write a small script that reads a LabFlow NDJSON log file (from Lab 1) containing <code>ms</code> fields, computes exact <code>p50</code>, <code>p90</code>, <code>p95</code>, <code>p99</code>, <code>p99.9</code>, and automatically generates a &lt;= 18-bucket candidate array dense around those percentiles with 2× headroom above <code>p99.9</code>, then verifies max interpolation error is under 8%. <strong>Done when:</strong> your generator produces a valid sorted bucket array whose <code>histogramQuantile</code> error stays below 8% across all five percentiles.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In an OJT internship (such as FPT Software) or when operating <code>cuongthai.com</code>, this lab maps directly to two everyday production tickets: <em>&quot;Users say the API feels sluggish but Grafana&#39;s average response time is 40 ms — investigate&quot;</em> and <em>&quot;Prometheus keeps restarting with OOMKill (OS out-of-memory termination) after yesterday&#39;s release — find the exploding metric and lock down <code>/metrics</code>.&quot;</em></p>
<ul>
  <li><strong>Question 1: Why should you prefer a Histogram over a Summary for HTTP latency in a multi-container service?</strong><br><em>Sample answer:</em> A Summary computes quantiles inside each individual process, and quantiles cannot be averaged or combined across containers — <code>avg(p99_podA, p99_podB)</code> is mathematically meaningless. A Histogram stores cumulative bucket counters; counters can be summed across pods and time windows first (<code>sum by (le) (rate(..._bucket[5m]))</code>), and <code>histogram_quantile</code> is computed last.</li>
  <li><strong>Question 2: Your latency dashboard shows p99 suddenly dropping from 950 ms to 25 ms during a user-reported outage. How is that possible?</strong><br><em>Sample answer:</em> The slow requests (such as database queries hitting a timeout or dead pool) started failing <em>fast</em> with <code>503</code> in a few milliseconds and dropped out of the successful-request latency series. Latency is meaningless without error rate beside it — always plot HTTP 5xx ratio on the same panel as p50/p99.</li>
  <li><strong>Question 3: What causes a Prometheus cardinality explosion in an Express backend, and how do you prevent it?</strong><br><em>Sample answer:</em> Active series equal the <em>product</em> of distinct label values, and Prometheus keeps every active series in RAM (~3 KB each). Using raw <code>req.path</code> (which includes IDs and 404 bot probes), <code>userId</code>, or raw <code>err.message</code> turns bounded metrics into millions of series and OOM-kills Prometheus. Always use Express&#39;s route template <code>req.route?.path ?? &#39;unmatched&#39;</code>, classify errors into a small bounded <code>kind</code> enum, and keep high-cardinality fields in structured logs or traces.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Counter</span><span class="v">A strictly monotonic metric that only increases; read via <code>rate()</code>, which handles process-restart resets automatically.</span></div>
  <div class="kv"><span class="k">Gauge</span><span class="v">A point-in-time metric that goes up and down (pool in-use, RAM, active users) — the only type read directly.</span></div>
  <div class="kv"><span class="k">Histogram</span><span class="v">Cumulative counters grouped into predefined <code>le</code> buckets plus <code>_sum</code> and <code>_count</code>; aggregatable across pods and windows.</span></div>
  <div class="kv"><span class="k">Summary</span><span class="v">In-process quantile metric that cannot be summed or averaged across multiple instances.</span></div>
  <div class="kv"><span class="k">Linear interpolation (histogram_quantile)</span><span class="v">How Prometheus estimates percentiles inside the target bucket assuming uniform spread — wide buckets cause silent error on clustered data.</span></div>
  <div class="kv"><span class="k">Label cardinality</span><span class="v">The product of distinct label values per metric; unbounded labels (<code>req.path</code>, <code>userId</code>, <code>err.message</code>) OOM-kill Prometheus.</span></div>
  <div class="kv"><span class="k">Four Golden Signals (RED / USE)</span><span class="v">Latency, Traffic, Errors, and Saturation — with RED for request services, USE for resources, plus 2–3 business counters.</span></div>
  <div class="kv"><span class="k">Saturation</span><span class="v">How full the most constrained resource is (DB pool, queue depth, event loop lag) — the only leading indicator that warns before errors spike.</span></div>
  <div class="kv"><span class="k">OOM / OOMKill</span><span class="v">Out of Memory kill — when a process exceeds available RAM and the operating system forcefully terminates it (common with cardinality blowups).</span></div>
  <div class="kv"><span class="k">WAL (Write-Ahead Log)</span><span class="v">On-disk append-only journal that Prometheus replays into RAM on startup — millions of leaked series trap Prometheus in an OOM crash loop.</span></div>
  <div class="kv"><span class="k">CIDR (e.g., 172.16.0.0/12)</span><span class="v">Classless Inter-Domain Routing — compact IP range notation; <code>/12</code> covers every address from <code>172.16.0.0</code> to <code>172.31.255.255</code>.</span></div>
  <div class="kv"><span class="k">Docker bridge gateway</span><span class="v">The virtual router IP (e.g., <code>172.25.0.1</code>) representing the host on a Docker bridge network; host requests on published ports arrive from this IP.</span></div>
  <div class="kv"><span class="k">Bearer token</span><span class="v">A secret credential sent in the HTTP <code>Authorization: Bearer &lt;token&gt;</code> header to authenticate scrapers when IP allow-lists are insufficient.</span></div>
  <div class="kv"><span class="k">Middleware</span><span class="v">An interceptor function in Express/HTTP pipelines that runs before and/or after route handlers to time and count every request.</span></div>
  <div class="kv"><span class="k">PRNG / mulberry32</span><span class="v">Deterministic Pseudo-Random Number Generator seeded with a fixed number so every learner&#39;s machine reproduces identical benchmark traffic.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Counters only increase (read via reset-aware <code>rate()</code>), Gauges go up and down, and Histograms store cumulative buckets that sum cleanly across containers — unlike Summaries.</li>
  <li>Averages hide tail latency in an empty gap between clusters and worsen as traffic grows; always pair p50/p95/p99 (plus <code>p99/p50</code>) with error rate on the same panel, and sum buckets before calling <code>histogram_quantile</code>.</li>
  <li>A histogram costs ~104–144 bytes constant, but default buckets can misreport clustered p95 by ~69% — measure real logs once and place &lt;= 20 dense buckets around your actual clusters with headroom above.</li>
  <li>Guard label cardinality before writing code: use <code>req.route?.path ?? &#39;unmatched&#39;</code>, never put <code>userId</code> or raw <code>err.message</code> into labels, and cap customer labels with top-N + <code>other</code>.</li>
  <li>Track the Four Golden Signals plus 2–3 business counters (like <code>logins_total</code>) to catch silent outages, skip <code>/metrics</code> from access logs, and never expose <code>/metrics</code> publicly or rely solely on <code>allow 172.16.0.0/12</code> on a published Docker port.</li>
</ul>

<a class="link-card" href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Prometheus — Overview &amp; Data Model</span><span class="lc-sub">Official architecture guide explaining time series, labels, scraping, and why active series live in memory.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/concepts/metric_types/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Prometheus — Metric Types (Counter, Gauge, Histogram, Summary)</span><span class="lc-sub">Canonical specification of all four metric types, cumulative buckets, and why Histograms aggregate while Summaries do not.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Original definition of the Four Golden Signals and why Saturation is a leading indicator while Latency and Errors lag.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/perf_hooks.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱</span>
  <span class="lc-body"><span class="lc-title">Node.js — Performance measurement APIs (perf_hooks)</span><span class="lc-sub">Official reference for high-resolution timing and histogram primitives in Node.js, leading directly into Chapter 5 runtime metrics.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Lab thực hành · Chỉ số: đếm cái mà log không đếm nổi</span>
<h2>Lắp chỉ số trung thực cho LabFlow: bốn loại chỉ số, chỉnh ô histogram, chặn bùng nổ nhãn và khoá chặt Bốn tín hiệu vàng</h2>
<p class="lead">Chữa ba sự cố theo dõi đánh thẳng vào LabFlow giữa tuần đăng ký phòng lab: tự dựng Counter, Gauge, Histogram và định dạng văn bản Prometheus từ gốc bằng thuần Node.js, chứng minh trung bình và lỗi nhanh 503 nói dối thế nào, chỉnh 16 ô histogram kéo sai số p95 từ 68,9% xuống 6,3%, dập bùng nổ lực lượng nhãn trước khi giết OOM Prometheus, bắt sự cố tụt đăng nhập thầm lặng và khoá chặt <code>/metrics</code> trước lỗi lọt gateway Docker.</p>

<h3>🎬 Bối cảnh</h3>
<p>Hai tuần sau khi dựng log JSON có cấu trúc ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-1">Lab 1</a>, xoay vòng/Vector/Loki ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-2">Lab 2</a> và correlation xuyên suốt ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-lab-3">Lab 3</a>, <strong>LabFlow</strong> (dự án đồ án SWP391 đặt phòng lab và ghi chú thí nghiệm chạy trên một VPS 6 GB RAM: <code>nginx</code> → <code>labflow_backend</code> → <code>postgres</code> + <code>redis</code>, đúng hình dạng của <code>cuongthai.com</code>) dính liền ba sự cố theo dõi ngay tuần cao điểm đăng ký:</p>
<ol>
  <li><strong>Bảng theo dõi xanh rờn nhưng nói dối:</strong> sinh viên kêu <code>GET /api/v1/notes/:id</code> cứ khoảng 30 lần bấm lại đơ gần 1 giây, nhưng con số to nhất trên bảng vẫn ghi <strong>trung bình = 47,0 ms</strong> (xanh) và <strong>p95 = 27,6 ms</strong> (xanh). Tệ hơn, trong một đợt trục trặc ngắn của cơ sở dữ liệu khi mấy request chậm chuyển sang hỏng nhanh <code>503</code> trong 4 ms, đồ thị độ trễ lại trông <em>đẹp hơn</em> vì không đặt tỉ lệ lỗi ngay bên cạnh. Chưa hết, một bạn cùng nhóm lấy trung bình hai con số <code>p99</code> của <code>Summary</code> (tóm tắt phân vị tại tiến trình) từ hai container backend rồi lại lấy trung bình p99 theo giờ cho khung 24 giờ — cả hai đều sai hoàn toàn về mặt toán học.</li>
  <li><strong>Sai số 68,9% trong im lặng của histogram mặc định:</strong> một bạn bật <code>http_request_duration_seconds</code> bằng bộ 11 ô mặc định của <code>prom-client</code> (<code>[0.005, 0.01, 0.025, 0.05, ..., 10]</code>). Vì lưu lượng LabFlow dồn thành hai cụm ở 8–28 ms (trúng cache) và 700–1300 ms (trượt cache), phép nội suy tuyến tính của Prometheus trong các ô quá rộng âm thầm báo sai p95 tới <strong>68,9%</strong> (46,6 ms thay vì 27,6 ms) và sai p99.9 tới <strong>87,4%</strong>!</li>
  <li><strong>Prometheus bị OOM giết + sự cố đăng nhập thầm lặng + hở <code>/metrics</code> ra Internet:</strong> một bạn muốn &quot;xem chi tiết hơn&quot; nên nhét thẳng <code>req.path</code> thô, <code>userId</code> và <code>err.message</code> vào nhãn chỉ số. Bot dò <code>/wp-admin</code>, <code>/.env</code> cùng ID ghi chú và ID người dùng làm số chuỗi thời gian (time series) phình nổ tung (chỉ 500 request chạy thử đã đẻ ra 461 chuỗi HTTP và 50 chuỗi lỗi; ở mức 10.000 người dùng con số đó là <strong>2.240.000 chuỗi / ~6,4 GB RAM</strong>, vượt cả RAM 6 GB của VPS và làm Prometheus bị <strong>OOM</strong> — Out of Memory, tức hết RAM nên hệ điều hành tự tay giết tiến trình!). Cùng lúc đó, một bản deploy frontend trỏ nhầm URL form đăng nhập làm mọi chỉ số hệ thống xanh chưa từng thấy (0% lỗi 5xx, độ trễ thấp) nhưng không ai đăng nhập được — còn <code>configs/nginx-metrics.conf</code> thì đang mở toang <code>/metrics</code> ra ngoài Internet.</li>
</ol>
<p>Hãy giữ năm hình ảnh đời thường này trong đầu suốt lúc sửa LabFlow:</p>
<ul>
  <li><strong>Chỉ số (metric) so với Log = đồng hồ trên táp-lô xe so với sổ nhật ký ca trực:</strong> đồng hồ tốc độ/công-tơ-mét/kim xăng gộp con số <em>trước khi</em> lưu nên mãi mãi chỉ tốn vài byte dù xe chạy bao nhiêu km; còn sổ nhật ký ghi từng sự kiện một (rất giỏi trả lời &quot;chuyến số 42 hỏng vì sao?&quot;, nhưng đọc sổ để tính &quot;tốc độ p99 trong 30 ngày&quot; thì cực đắt).</li>
  <li><strong>Counter (bộ đếm đơn điệu) + <code>rate()</code> = công-tơ-mét xe máy:</strong> biết công-tơ-mét đang chỉ <code>1.284.993</code> chẳng nói lên bạn đang chạy nhanh hay chậm; bạn phải lấy độ tăng theo thời gian (<code>rate()</code>). Khi đổi ắc-quy làm số về 0 (tiến trình khởi động lại), <code>rate()</code> hiểu phép giảm nghĩa là reset — nên nếu bạn cố trừ lùi một Counter thì <code>rate()</code> tưởng reset và vẽ ra gai giả.</li>
  <li><strong>Độ trễ trung bình = nhiệt độ trung bình căn phòng khi 97% ngồi ở 18°C còn 3% đứng trong lò 1000°C:</strong> con số trung bình (~47°C) rơi vào khoảng trống rỗng không mô tả <em>bất kỳ ai</em>; càng nhiều người ngồi chỗ mát, con số trung bình càng giấu cái lò kỹ hơn.</li>
  <li><strong>Ô histogram (bucket) = bảng gạch đầu dòng chiều cao theo khoảng của trường học:</strong> thay vì chép chiều cao chính xác của 1.000.000 học sinh (7,63 MiB), bạn chỉ giữ 13–18 ô đếm (104–144 byte mãi mãi) và cộng gộp bảng của hai trường lại được — khác hẳn Summary, nơi lấy trung bình phân vị 99 của hai trường là vô nghĩa.</li>
  <li><strong>Lực lượng nhãn (cardinality) = phép nhân các bộ lọc:</strong> thêm một nhãn là <em>nhân</em> số chuỗi lên chứ không bao giờ cộng — nhét <code>userId</code> hay <code>req.path</code> thô vào nhãn chẳng khác nào in riêng một đồng hồ vĩnh viễn cho từng người dùng và từng URL 404 do bot ngoài mạng bắn tới.</li>
</ul>
<div class="callout danger">
  <p><strong>Góc kẻ xấu &amp; an toàn vận hành — hai cách kẻ tấn công lợi dụng chỉ số viết cẩu thả:</strong> (1) <strong>Đánh sập Prometheus bằng 404 (Cardinality DoS):</strong> nếu <strong>middleware</strong> (hàm trung gian chạy chặn trước/sau mọi request HTTP trong Express) đưa <code>req.path</code> thô vào nhãn thay vì <code>req.route?.path ?? &#39;unmatched&#39;</code>, bất kỳ ai trên Internet chỉ cần bắn hàng loạt URL 404 ngẫu nhiên (<code>/wp-admin?scan=1..N</code>) là tạo ra vô hạn chuỗi trong RAM, làm Prometheus lặp vòng bị OOM giết khi phát lại <strong>WAL</strong> (Write-Ahead Log — nhật ký ghi trước trên đĩa mà Prometheus phải đọc lại toàn bộ mỗi lần khởi động) — làm bạn mù toàn bộ hệ thống đúng lúc bị tấn công. (2) <strong>Do thám qua <code>/metrics</code> &amp; lỗi lọt gateway cầu nối Docker:</strong> một endpoint <code>/metrics</code> không xác thực dâng trọn bản đồ route, tên máy chủ phụ thuộc, tình trạng bộ nhớ và cả chỉ số tăng trưởng nghiệp vụ (<code>logins_total</code>, <code>notes_created_total</code>), lại tốn CPU tuần tự hoá mỗi lần gọi. Đặc biệt, như phép đo thật ngày <strong>12/11/2026</strong> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Bài 4.5</a>), luật <code>allow 172.16.0.0/12; deny all;</code> (<strong>CIDR</strong> = cách viết gọn một dải địa chỉ IP; hậu tố <code>/12</code> bao trọn mọi IP từ <code>172.16.0.0</code> tới <code>172.31.255.255</code>) trên cổng Docker đã publish bị <strong>LỌT</strong> vì request từ chính máy chủ đi vào mang địa chỉ <strong>gateway cầu nối Docker</strong> (cổng định tuyến đại diện cho máy chủ trên mạng cầu nối ảo của Docker, ví dụ <code>172.25.0.1</code>) khớp luôn dải CIDR đó!</p>
</div>
<p><strong>Thời lượng dự kiến:</strong> 75–90 phút. Bài lab này luyện đủ cả năm bài của Chương 4: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">4.1 Chỉ số là gì, và bốn loại của nó</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">4.2 Trung bình là một lời nói dối</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 Histogram: một phân vị với giá 104 byte</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">4.4 Lực lượng nhãn</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">4.5 Thật ra thì nên thu thập chỉ số nào</a>. Bạn cũng có thể đối chiếu thêm với <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 — Metric và cái nhãn ngốn 939MB</a> cùng <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-1-do-truoc-khi-doan">Node.js 16.1 — Đo trước đã</a>; các chỉ số độ bão hoà riêng của runtime Node (độ trễ vòng lặp sự kiện, heap, GC) sẽ học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Chương 5</a>, trace phân tán ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Chương 6</a>, và cảnh báo SLO/tốc độ đốt ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Chương 9</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">4 loại &amp; Prom text</span><span class="lz-d">Khoá Counter đơn điệu, sửa ô tích luỹ Histogram, xử lý reset trong <code>computeRate</code>, chứng minh bẫy Summary và xuất định dạng Prometheus.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Trung bình &amp; đuôi</span><span class="lz-d">Đo 100k request hai cụm, chứng minh phép pha loãng, tái hiện bẫy lỗi nhanh 503 và bẫy lấy trung bình p99 theo 24 giờ.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Chỉnh ô Histogram</span><span class="lz-d">Tự cài <code>histogramQuantile</code>, phơi bày sai số 68,9% ở bộ ô mặc định, chỉnh 16 ô LabFlow (&lt;10% sai số) và thấy chỗ cong khi đổi ô.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Chặn bùng nổ nhãn</span><span class="lz-d">Dập rò <code>req.path</code>/<code>userId</code>/bot 404 trong middleware, gom <code>errors_total</code> về 5 loại <code>kind</code>, thêm chốt top-N + <code>other</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Tín hiệu vàng &amp; khoá</span><span class="lz-d">Cài cảnh báo bão hoà bể DB, bắt sự cố <code>logins_total=0</code>, chặn lọt gateway Docker <code>172.25.0.1</code> và sửa <code>nginx-metrics.conf</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm toán &amp; /metrics thật</span><span class="lz-d">Quét tải 1.000 request, hoàn thiện PromQL trong <code>phan-tich-chi-so.md</code>, rồi bật server <code>node:http</code> thật trên cổng 19541 để tự <code>curl</code>.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Reverse Proxy công khai (nginx)</span><span class="lz-v">Chặn hẳn <code>location = /metrics</code> bằng <code>return 403;</code> và <code>access_log off;</code> để Internet không quét được và không xả log rác</span></div>
  <div class="lz-layer"><span class="lz-k">Middleware chỉ số Express</span><span class="lz-v">Bỏ qua <code>/metrics</code> và <code>/health</code>; ghi <code>http_requests_total</code> cùng <code>http_request_duration_seconds</code> bằng khuôn <code>req.route?.path ?? &#39;unmatched&#39;</code> (không có <code>userId</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Lõi chỉ số (thuần Node.js)</span><span class="lz-v"><code>Counter</code> chỉ tăng, <code>Gauge</code> lên/xuống, <code>Histogram</code> 16 ô tích luỹ (144 B/chuỗi), lỗi theo 5 loại <code>kind</code>, counter nghiệp vụ (<code>logins_total</code>, <code>notes_created_total</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng quét nội bộ</span><span class="lz-v"><code>metricsEndpointGuard</code> chỉ trả văn bản Prometheus 0.0.4 trên mạng Docker nội bộ không publish hoặc khi có <strong>Bearer token</strong> (mã bí mật/mật khẩu gửi trong header HTTP <code>Authorization: Bearer &lt;token&gt;</code>), chặn gateway <code>172.25.0.1</code> không token</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng truy vấn &amp; cảnh báo (PromQL)</span><span class="lz-v"><code>rate()</code> chịu được reset, <code>histogram_quantile(..., sum by (le) (rate(...)))</code>, đặt tỉ lệ lỗi cạnh độ trễ, kiểm bão hoà và counter nghiệp vụ</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi tự viết được <code>Counter</code> (chỉ tăng), <code>Gauge</code> (lên/xuống), <code>Histogram</code> tích luỹ, <code>computeRate()</code> chịu được reset và định dạng văn bản Prometheus 0.0.4 bằng thuần Node.js — đồng thời chứng minh được vì sao phân vị của <code>Summary</code> không cộng gộp được giữa các container.</li>
  <li>Tôi chứng minh được trên 100.000 request hai cụm vì sao trung bình che đuôi, vì sao lỗi nhanh 503 làm p99 thành công trông đẹp giả tạo, và vì sao lấy trung bình các p99 theo giờ làm sự cố teo nhỏ khi thu tầm nhìn 24 giờ.</li>
  <li>Tôi tự cài được phép nội suy tuyến tính <code>histogramQuantile</code>, đo được sai số im lặng 68,9% ở p95 của 11 ô mặc định, và chỉnh bộ 16 ô từ dữ liệu đo để kéo sai số lớn nhất xuống một chữ số (~6,3%).</li>
  <li>Tôi chẩn đoán và dập được sự cố bùng nổ lực lượng nhãn bằng <code>req.route?.path ?? &#39;unmatched&#39;</code>, gỡ <code>userId</code>, ánh xạ thông điệp lỗi động về đúng 5 giá trị <code>kind</code> có chặn, và chặn nhãn khách hàng bằng mẫu top-N + <code>other</code>.</li>
  <li>Tôi lắp được Bốn tín hiệu vàng (Four Golden Signals) kèm counter nghiệp vụ (<code>logins_total</code>, <code>notes_created_total</code>) để bắt lỗi frontend thầm lặng, khoá chặt <code>/metrics</code> trước cả Internet lẫn lỗi lọt gateway cầu nối Docker (<code>172.25.0.1</code>), và viết đúng các câu PromQL sản xuất.</li>
</ul>
<div class="callout ok">
  <p><strong>Đạt khi (toàn bài lab):</strong></p>
  <ul>
    <li>Cả sáu script kiểm thử (<code>01-four-types-and-prom.mjs</code> tới <code>06-metrics-audit-and-promql.mjs</code>) đều in <code>TASK N AUDIT : PASS</code> với mã thoát <code>0</code> mà không sửa bất kỳ script kiểm thử nào.</li>
    <li><code>01-four-types-and-prom.mjs</code> đạt <code>monotonicGuard=true</code>, <code>withRestart=2.00 req/s</code>, <code>cumulativeOk=true</code>, <code>mergedOk=true</code> và xuất đúng văn bản Prometheus 0.0.4.</li>
    <li><code>03-histogram-buckets.mjs</code> chỉ rõ bộ ô mặc định sai p95 tới <code>68.9%</code> trong khi <code>LABFLOW_TUNED_BUCKETS</code> 16 ô của bạn đạt <code>maxErr &lt; 10%</code> (<code>6.3%</code>) và chừa khoảng trống tới <code>5s</code>.</li>
    <li><code>04-cardinality-explosion.mjs</code> hạ <code>http_requests_total</code> từ <code>461</code> chuỗi xuống còn <code>3</code> chuỗi qua 500 request (gồm 120 lượt bot 404), giữ <code>labflow_errors_total</code> ở đúng <code>5</code> chuỗi và <code>distinctTiers=4</code>.</li>
    <li><code>05-golden-signals-and-exposure.mjs</code> cảnh báo sớm bão hoà bể DB (<code>warnAtMin=3 critAtMin=4 ok=true</code>), bắt được <code>brokenLoginDeploy=true</code> (không báo giả ngày Chủ nhật vắng), trả đúng <code>public=403</code>, <code>dockerGwNoToken=401</code>, <code>dockerGwWithToken=200</code>, <code>internalProm=200</code> và vượt qua cả 4 chốt kiểm <code>configs/nginx-metrics.conf</code>.</li>
    <li><code>06-metrics-audit-and-promql.mjs</code> kéo tổng số chuỗi quét thật từ <code>12791</code> xuống <code>87</code> (không rò nhãn), kiểm đậu toàn bộ mục trong <code>phan-tich-chi-so.md</code>, và <code>serve-metrics.mjs</code> phơi văn bản Prometheus 0.0.4 thật trên <code>127.0.0.1:19541</code> (trả <code>401</code> khi thiếu token và <code>200</code> khi có Bearer token qua <code>curl</code>).</li>
  </ul>
</div>
<h4>Sản phẩm cần nộp</h4>
<ul>
  <li>Ba tệp bạn đã sửa trong <code>obs-lab-4/</code>: <code>lib/metrics-core.mjs</code>, <code>configs/nginx-metrics.conf</code> và <code>phan-tich-chi-so.md</code> (giữ nguyên sáu script kiểm thử <code>01</code>–<code>06</code>).</li>
  <li>Ảnh/bản chép terminal của cả sáu script báo <code>PASS</code>.</li>
</ul>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ trên macOS, Linux hoặc Windows (Git Bash / WSL). Không cần <code>npm install</code> và không cần bật Docker — Nhiệm vụ 1–5 chạy hoàn toàn không mở cổng bằng thuần Node.js (<code>node:events</code>, <code>node:fs</code>, <code>process.hrtime.bigint()</code>), còn bước cuối Nhiệm vụ 6 bật một server <code>node:http</code> ngắn trên <code>127.0.0.1:19541</code> (tự tắt sau vài giây) để bạn tự <code>curl /metrics</code> thật trước khi dùng <code>prom-client</code> khi đi làm. Mọi output bên dưới được đo thật trên máy soạn (<strong>macOS arm64, Node 26.8.1</strong>); vì bộ sinh phân bố dùng <strong>PRNG tất định</strong> (Pseudo-Random Number Generator — bộ sinh số giả ngẫu nhiên theo thuật toán <code>mulberry32</code> với hạt giống cố định để mọi máy đều sinh ra đúng cùng một bộ dữ liệu thử), các chỉ số thống kê của bạn trên Node 22+ sẽ khớp sát, còn thời gian đo đồng hồ thật của <code>startTimer()</code> sẽ khác tuỳ tốc độ CPU máy bạn.</p>
<p>Kiểm tra phiên bản Node.js trước:</p>
<pre><code class="language-bash">node --version</code></pre>
<p>Cây thư mục bạn sắp dựng trong <code>obs-lab-4/</code>:</p>
<pre><code class="language-text">obs-lab-4/
├── configs/
│   └── nginx-metrics.conf               # ĐANG HỎNG: mở toang /metrics + thiếu access_log off
├── lib/
│   └── metrics-core.mjs                 # Lõi chỉ số + middleware khởi đầu, có TODO cho Nhiệm vụ 1–6
├── phan-tich-chi-so.md                  # Phiếu PromQL &amp; Bốn tín hiệu vàng (Nhiệm vụ 6)
├── 01-four-types-and-prom.mjs           # Kiểm Nhiệm vụ 1: 4 loại, reset, bẫy Summary, văn bản Prom
├── 02-average-lies-and-tail.mjs         # Kiểm Nhiệm vụ 2: 100k hai cụm, pha loãng, bẫy 503 &amp; 24h
├── 03-histogram-buckets.mjs             # Kiểm Nhiệm vụ 3: 104B vs 7.63MiB, nội suy, chỉnh 16 ô
├── 04-cardinality-explosion.mjs         # Kiểm Nhiệm vụ 4: phép nhân nhãn, sửa req.path/userId/lỗi
├── 05-golden-signals-and-exposure.mjs   # Kiểm Nhiệm vụ 5: bão hoà, lỗi logins_total=0, khoá /metrics
├── 06-metrics-audit-and-promql.mjs      # Kiểm Nhiệm vụ 6A: quét tải 1.000 req &amp; chấm phiếu PromQL
└── serve-metrics.mjs                    # Nhiệm vụ 6B: server node:http thật phơi /metrics ở 127.0.0.1:19541</code></pre>
<p><strong>Dựng trọn bộ khởi đầu</strong> bằng cách chép và chạy duy nhất khối lệnh dưới đây trong terminal. Toàn bộ mã khởi đầu, tệp cấu hình hỏng, phiếu phân tích và sáu script kiểm thử đều nằm sẵn ở đây:</p>
<pre><code class="language-bash">mkdir -p obs-lab-4/configs obs-lab-4/lib

cat &lt;&lt;'EOF' &gt; obs-lab-4/configs/nginx-metrics.conf
# LabFlow nginx config for /metrics (BROKEN for Task 5)
# Bugs to fix:
# 1. Public server block exposes /metrics to the Internet (no deny all / return 403)
# 2. Even an "allow 172.16.0.0/12; deny all;" block on a published Docker port leaks
#    host traffic arriving via the Docker bridge gateway (e.g. 172.25.0.1)
# 3. Missing access_log off; for /metrics (15s scrape = 5,760 noisy log lines/day)
server {
    listen 80;
    server_name labflow.local;

    location /api/ {
        proxy_pass http://labflow_backend:3001;
        proxy_set_header Host $host;
    }

    # TODO Task 5: block /metrics on the public reverse proxy (return 403)
    # and turn off access_log on /metrics; keep scrape traffic on an internal
    # non-published Docker network or require bearer-token authentication.
    location = /metrics {
        proxy_pass http://labflow_backend:3001/metrics;
    }
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/phan-tich-chi-so.md
# LabFlow Metrics &amp; Golden Signals Audit (Task 6)
# Fill every line below (replace every TODO with your real answer from Tasks 1-5).

- promql_traffic_rate: TODO
- promql_error_ratio: TODO
- promql_p50_latency: TODO
- promql_p99_latency: TODO
- promql_p99_p50_ratio: TODO
- why_summary_fails_aggregation: TODO
- cardinality_product_example: TODO
- why_cpu_percent_misleads_node: TODO
- why_allow_docker_cidr_leaks: TODO
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/lib/metrics-core.mjs
// LabFlow pure-Node metrics engine &amp; instrumentation (Starter — fill TODOs for Tasks 1–6)
import { EventEmitter } from 'node:events';

export const DEFAULT_PROM_BUCKETS = [
  0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10,
];

// TODO Task 3: replace default 11 buckets with 16 data-driven buckets dense around
// both LabFlow clusters (5–30 ms and 300–1400 ms) with headroom up to 5s.
export const LABFLOW_TUNED_BUCKETS = [...DEFAULT_PROM_BUCKETS];

export function escapeLabelValue(val) {
  return String(val)
    .replace(/&#92;&#92;/g, '&#92;&#92;&#92;&#92;')
    .replace(/&#92;n/g, '&#92;&#92;n')
    .replace(/"/g, '&#92;&#92;"');
}

export function formatLabels(labelNames, labels, extra = null) {
  const parts = [];
  for (const k of labelNames) {
    if (labels &amp;&amp; labels[k] !== undefined) {
      parts.push(k + '="' + escapeLabelValue(labels[k]) + '"');
    }
  }
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      parts.push(k + '="' + escapeLabelValue(v) + '"');
    }
  }
  return parts.length &gt; 0 ? '{' + parts.join(',') + '}' : '';
}

function seriesKey(labelNames, labels) {
  return labelNames.map((k) =&gt; k + '=' + String(labels?.[k] ?? '')).join('|');
}

// ============================================================
// Task 1: Four metric types &amp; Prometheus text exposition
// ============================================================
export class Counter {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'counter';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.values = new Map();
    this.labelStore = new Map();
  }

  inc(labels = {}, delta = 1) {
    // TODO Task 1: enforce monotonic Counter rule — reject negative delta with RangeError
    // so nobody can misuse a Counter as an up/down Gauge.
    const key = seriesKey(this.labelNames, labels);
    if (!this.labelStore.has(key)) this.labelStore.set(key, { ...labels });
    this.values.set(key, (this.values.get(key) ?? 0) + delta);
  }

  get(labels = {}) {
    return this.values.get(seriesKey(this.labelNames, labels)) ?? 0;
  }

  seriesCount() {
    return this.values.size;
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' counter',
    ];
    for (const [key, val] of this.values.entries()) {
      const lbl = formatLabels(this.labelNames, this.labelStore.get(key));
      lines.push(this.name + lbl + ' ' + val);
    }
    return lines;
  }
}

export class Gauge {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'gauge';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.values = new Map();
    this.labelStore = new Map();
  }

  set(labels = {}, value = 0) {
    const key = seriesKey(this.labelNames, labels);
    if (!this.labelStore.has(key)) this.labelStore.set(key, { ...labels });
    this.values.set(key, value);
  }

  inc(labels = {}, delta = 1) {
    this.set(labels, this.get(labels) + delta);
  }

  dec(labels = {}, delta = 1) {
    this.set(labels, this.get(labels) - delta);
  }

  get(labels = {}) {
    return this.values.get(seriesKey(this.labelNames, labels)) ?? 0;
  }

  seriesCount() {
    return this.values.size;
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' gauge',
    ];
    for (const [key, val] of this.values.entries()) {
      const lbl = formatLabels(this.labelNames, this.labelStore.get(key));
      lines.push(this.name + lbl + ' ' + val);
    }
    return lines;
  }
}

export class Histogram {
  constructor({ name, help, labelNames = [], buckets = DEFAULT_PROM_BUCKETS }) {
    this.type = 'histogram';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.buckets = [...buckets].sort((a, b) =&gt; a - b);
    this.store = new Map();
    this.labelStore = new Map();
  }

  _ensure(labels) {
    const key = seriesKey(this.labelNames, labels);
    let entry = this.store.get(key);
    if (!entry) {
      entry = {
        counts: new Array(this.buckets.length + 1).fill(0), // last slot = +Inf
        sum: 0,
        count: 0,
      };
      this.store.set(key, entry);
      this.labelStore.set(key, { ...labels });
    }
    return entry;
  }

  observe(labels = {}, valueSeconds = 0) {
    const entry = this._ensure(labels);
    // TODO Task 1 (BUG!): Prometheus histogram buckets are CUMULATIVE (&lt;= le).
    // Currently this only increments the FIRST matching bucket and breaks on it!
    // Fix it so EVERY bucket with valueSeconds &lt;= le (plus +Inf) is incremented.
    for (let i = 0; i &lt; this.buckets.length; i++) {
      if (valueSeconds &lt;= this.buckets[i]) {
        entry.counts[i] += 1;
        break;
      }
    }
    entry.sum += valueSeconds;
    entry.count += 1;
  }

  startTimer(baseLabels = {}) {
    const startNs = process.hrtime.bigint();
    return (extraLabels = {}) =&gt; {
      const elapsedSec = Number(process.hrtime.bigint() - startNs) / 1e9;
      this.observe({ ...baseLabels, ...extraLabels }, elapsedSec);
      return elapsedSec;
    };
  }

  getBuckets(labels = {}) {
    const entry = this.store.get(seriesKey(this.labelNames, labels));
    if (!entry) return [];
    const out = this.buckets.map((le, i) =&gt; ({ le, count: entry.counts[i] }));
    out.push({ le: Infinity, count: entry.counts[this.buckets.length] });
    return out;
  }

  seriesCount() {
    // Each label combination generates (buckets + +Inf + _sum + _count) series
    return this.store.size * (this.buckets.length + 3);
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' histogram',
    ];
    for (const [key, entry] of this.store.entries()) {
      const lblObj = this.labelStore.get(key);
      for (let i = 0; i &lt; this.buckets.length; i++) {
        const lbl = formatLabels(this.labelNames, lblObj, { le: String(this.buckets[i]) });
        lines.push(this.name + '_bucket' + lbl + ' ' + entry.counts[i]);
      }
      const infLbl = formatLabels(this.labelNames, lblObj, { le: '+Inf' });
      lines.push(this.name + '_bucket' + infLbl + ' ' + entry.counts[this.buckets.length]);
      const baseLbl = formatLabels(this.labelNames, lblObj);
      lines.push(this.name + '_sum' + baseLbl + ' ' + Number(entry.sum.toFixed(6)));
      lines.push(this.name + '_count' + baseLbl + ' ' + entry.count);
    }
    return lines;
  }
}

export class Registry {
  constructor() {
    this.contentType = 'text/plain; version=0.0.4; charset=utf-8';
    this.items = [];
  }

  register(metric) {
    this.items.push(metric);
    return metric;
  }

  totalSeries() {
    return this.items.reduce((acc, m) =&gt; acc + m.seriesCount(), 0);
  }

  metrics() {
    // TODO Task 1: join each metric's toPrometheusLines() separated by a blank line
    // and end with a trailing newline.
    return '';
  }
}

export function computeRate(samples) {
  if (!samples || samples.length &lt; 2) return 0;
  // TODO Task 1 (BUG!): naive (last - first) / dt breaks when a Counter resets to 0
  // on process restart (produces negative rate). Sum pairwise deltas and treat any
  // drop (curr &lt; prev) as a counter reset (+= curr).
  const first = samples[0];
  const last = samples[samples.length - 1];
  const dt = last.tSec - first.tSec;
  return dt &gt; 0 ? (last.value - first.value) / dt : 0;
}

export function mergeHistogramBuckets(bucketLists) {
  // TODO Task 1 (reused in Task 2 for 24h window aggregation):
  // Given an array of cumulative bucket arrays (same le boundaries in same order),
  // return a single merged array where each le's count is the SUM across all inputs.
  return [];
}

// ============================================================
// Task 2: Bimodal latency distribution &amp; bucket-first aggregation
// ============================================================
export function mulberry32(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

export function generateBimodalLatenciesMs(n = 100_000, seed = 42026) {
  const rand = mulberry32(seed);
  const lat = new Float64Array(n);
  for (let i = 0; i &lt; n; i++) {
    // 97% fast cache-hit cluster (8–28 ms), 3% slow cache-miss cluster (700–1300 ms)
    lat[i] = rand() &lt; 0.97 ? 8 + rand() * 20 : 700 + rand() * 600;
  }
  return lat;
}

export function summarizeDistribution(latenciesMs, sloThresholdMs = 200) {
  const n = latenciesMs.length;
  let sum = 0;
  for (let i = 0; i &lt; n; i++) sum += latenciesMs[i];
  const mean = n &gt; 0 ? sum / n : 0;

  // TODO Task 2: sort a copy of latenciesMs and return exact
  // { n, mean, p50, p90, p95, p99, p999, max, ratioP99P50, overThresholdCount, overThresholdPct }
  return {
    n,
    mean,
    p50: null,
    p90: null,
    p95: null,
    p99: null,
    p999: null,
    max: null,
    ratioP99P50: null,
    overThresholdCount: null,
    overThresholdPct: null,
  };
}

// ============================================================
// Task 3: Prometheus histogram_quantile (linear interpolation)
// ============================================================
export function histogramQuantile(q, cumulativeBuckets) {
  // TODO Task 3: implement Prometheus histogram_quantile(q, buckets):
  // - Return NaN if cumulativeBuckets is empty or total (+Inf count) === 0
  // - Find first bucket with count &gt;= q * total
  // - If it is the +Inf bucket, return the highest finite bucket le
  // - Otherwise linearly interpolate between lowerBound (0 for i=0, else buckets[i-1].le)
  //   and buckets[i].le using (rank - lowerCount) / (buckets[i].count - lowerCount).
  return 0;
}

// ============================================================
// Task 4: Cardinality guard, Express-compatible middleware &amp; bounded error kinds
// ============================================================
export function estimateCardinality(labelCardinalities, bytesPerSeries = 3000) {
  // TODO Task 4: multiply all label cardinalities (never add!) and estimate RAM in MB
  return { series: 0, ramMB: 0 };
}

export function classifyErrorKind(errMessage) {
  // TODO Task 4 (BUG!): returning raw errMessage creates a new time series for every
  // IP, port, noteId, or line number. Map to a bounded 5-value enum:
  // 'db_timeout' | 'validation' | 'upstream_5xx' | 'auth' | 'unknown'
  return String(errMessage);
}

export function classifyCustomerTier(customerId, topCustomers = []) {
  // TODO Task 4 (BUG!): unbounded customerId label. Return customerId if in
  // topCustomers, otherwise return 'other' so cardinality stays &lt;= topCustomers.length + 1.
  return String(customerId);
}

export function createHttpMetricsMiddleware({
  httpRequests,
  httpDuration,
  skipPaths = ['/metrics', '/health'],
}) {
  return function metricsMiddleware(req, res, next) {
    // TODO Task 4 (BUGS!):
    // 1. Mark res.skipAccessLog = true and skip observing metrics for skipPaths
    // 2. Replace req.path with req.route?.path ?? 'unmatched' (prevents ID &amp; 404 bot explosion)
    // 3. Remove userId from metric labels (high-cardinality PII belongs in logs/traces!)
    const startSec = req._simulatedDurationSec;
    const end = httpDuration.startTimer({ method: req.method });
    res.on('finish', () =&gt; {
      const route = req.path; // BUG: raw path includes IDs and 404 bot URLs!
      const userId = req.userId ?? 'anon'; // BUG: unbounded userId label!
      if (typeof startSec === 'number') {
        httpDuration.observe({ method: req.method, route, userId }, startSec);
      } else {
        end({ route, userId });
      }
      httpRequests.inc({
        method: req.method,
        route,
        code: String(res.statusCode),
        userId,
      });
    });
    next();
  };
}

// Minimal Express-compatible request runner (zero sockets needed)
export function simulateExpressRequest(middleware, reqSpec, routeHandler) {
  const req = {
    method: reqSpec.method ?? 'GET',
    path: reqSpec.path ?? '/',
    route: reqSpec.routePath ? { path: reqSpec.routePath } : undefined,
    userId: reqSpec.userId,
    headers: reqSpec.headers ?? {},
    remoteIp: reqSpec.remoteIp ?? '127.0.0.1',
    _simulatedDurationSec: reqSpec.durationSec,
  };
  const res = new EventEmitter();
  res.statusCode = 200;
  res.headers = {};
  res.body = '';
  res.skipAccessLog = false;
  res.set = (k, v) =&gt; { res.headers[k.toLowerCase()] = v; };
  res.status = (c) =&gt; { res.statusCode = c; return res; };
  res.end = (body = '') =&gt; {
    res.body = body;
    res.emit('finish');
  };

  middleware(req, res, () =&gt; {
    routeHandler(req, res);
  });
  return { req, res };
}

// ============================================================
// Task 5: Golden Signals (Saturation), silent business outage &amp; /metrics guard
// ============================================================
export function evaluatePoolSaturation(inUse, idle, warnRatio = 0.85) {
  // TODO Task 5: compute utilizationPct = (inUse / total) * 100 from db_pool_connections.
  // Return { utilizationPct, saturated, level } so Saturation warns BEFORE latency/errors spike:
  // - level 'critical' (saturated: true) when idle === 0 (pool exhausted, queries queueing)
  // - level 'warn'     (saturated: true) when utilizationPct &gt;= warnRatio * 100
  // - level 'ok'       (saturated: false) otherwise
  return { utilizationPct: 0, saturated: false, level: 'ok' };
}

export function detectSilentBusinessOutage({
  baselineRps,
  currentRps,
  currentErrorRate,
  currentLoginsPerMin,
  minExpectedLoginsPerMin = 5,
}) {
  // TODO Task 5 (BUG!): checking only HTTP 5xx error rate misses a broken frontend
  // login URL where backend traffic drops 90%, errors are 0%, and logins_total is 0!
  if (currentErrorRate &gt; 0.05) {
    return { alert: true, reason: 'high_5xx_rate' };
  }
  return { alert: false, reason: 'system_metrics_green' };
}

export function isInDocker172Range(ip) {
  const m = String(ip).match(/^172&#92;.(&#92;d+)&#92;.&#92;d+&#92;.&#92;d+$/);
  if (!m) return false;
  const second = Number(m[1]);
  return second &gt;= 16 &amp;&amp; second &lt;= 31;
}

export function metricsEndpointGuard(
  req,
  {
    publishedGatewayIps = ['172.25.0.1'],
    requiredToken = 'labflow-prom-scrape-secret',
    registry,
  }
) {
  // TODO Task 5 (BUG!): currently leaks /metrics (returns 200) to everyone, including
  // public IPs AND unauthenticated host traffic via Docker bridge gateway (172.25.0.1).
  // Enforce the access matrix from Task 5:
  // - Public IP without valid "Bearer &lt;requiredToken&gt;" -&gt; 403 { body: 'Forbidden' }
  // - IP in publishedGatewayIps without valid token    -&gt; 401 { body: 'Unauthorized: docker gateway requires token' }
  // - IP in publishedGatewayIps WITH valid token       -&gt; 200 (registry.contentType + registry.metrics())
  // - 127.0.0.1 or non-gateway internal 172.16.0.0/12  -&gt; 200 (registry.contentType + registry.metrics())
  return {
    status: 200,
    headers: { 'content-type': registry.contentType },
    body: registry.metrics(),
  };
}
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/01-four-types-and-prom.mjs
// Task 1 runner: Four metric types, Counter resets, Summary vs Histogram aggregation, Prometheus text
import {
  Counter,
  Gauge,
  Histogram,
  Registry,
  computeRate,
  mergeHistogramBuckets,
  mulberry32,
} from './lib/metrics-core.mjs';

console.log('=== TASK 1: FOUR METRIC TYPES, COUNTER RESETS &amp; PROMETHEUS TEXT ===');

// 1. Counter monotonic rule (negative delta MUST throw RangeError)
const httpReq = new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests handled by LabFlow',
  labelNames: ['method', 'route', 'code'],
});
httpReq.inc({ method: 'GET', route: '/api/v1/notes/:id', code: '200' }, 42);
httpReq.inc({ method: 'POST', route: '/api/v1/bookings', code: '201' }, 11);

let rejectedNegativeCounter = false;
try {
  httpReq.inc({ method: 'GET', route: '/api/v1/notes/:id', code: '200' }, -1);
} catch (err) {
  rejectedNegativeCounter = err instanceof RangeError;
}
console.log('  [counter] monotonicGuard=' + rejectedNegativeCounter + ' get200=' + httpReq.get({ method: 'GET', route: '/api/v1/notes/:id', code: '200' }));

// 2. Gauge goes up AND down (read raw value directly)
const activeUsers = new Gauge({
  name: 'labflow_active_users',
  help: 'Currently active student sessions',
  labelNames: ['role'],
});
activeUsers.inc({ role: 'student' }, 5);
activeUsers.dec({ role: 'student' }, 2);
activeUsers.set({ role: 'admin' }, 1);
const gaugeOk = activeUsers.get({ role: 'student' }) === 3 &amp;&amp; activeUsers.get({ role: 'admin' }) === 1;
console.log('  [gauge] student=' + activeUsers.get({ role: 'student' }) + ' admin=' + activeUsers.get({ role: 'admin' }) + ' ok=' + gaugeOk);

// 3. Counter rate() with process restart reset vs broken Counter-decrement fake spike
// True traffic = 2 req/s across 60s, with process restart between t=30 and t=45
const samplesWithRestart = [
  { tSec: 0, value: 1000 },
  { tSec: 15, value: 1030 },
  { tSec: 30, value: 1060 },
  { tSec: 45, value: 30 }, // process restarted right after t=30!
  { tSec: 60, value: 60 },
];
const restartRate = computeRate(samplesWithRestart);

// Misusing a Counter for activeUsers (100 -&gt; 99 -&gt; 98): rate() reads every -1 drop as a reset!
const misusedCounterSamples = [
  { tSec: 0, value: 100 },
  { tSec: 15, value: 99 },
  { tSec: 30, value: 98 },
];
const fakeSpikeRate = computeRate(misusedCounterSamples);
const rateOk = Math.abs(restartRate - 2.0) &lt; 0.001 &amp;&amp; fakeSpikeRate &gt; 5.0;
console.log(
  '  [rate()] withRestart=' + restartRate.toFixed(2) + ' req/s (expected 2.00)' +
  ' | misusedDecrementCounter=' + fakeSpikeRate.toFixed(2) + '/s (fake spike!)'
);

// 4. Histogram cumulative buckets + Summary vs Histogram across 2 containers
const hA = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.025, 0.05, 0.1, 0.5, 1.0, 2.5],
});
const hB = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.025, 0.05, 0.1, 0.5, 1.0, 2.5],
});

const rand = mulberry32(1041);
const latA = [];
const latB = [];
// Container A handles 9,000 fast requests (10–30 ms)
for (let i = 0; i &lt; 9000; i++) {
  const s = (10 + rand() * 20) / 1000;
  latA.push(s);
  hA.observe({ method: 'GET', route: '/api/v1/labs' }, s);
}
// Container B handles 1,000 slow requests (400–1200 ms, e.g., cold cache or noisy neighbor)
for (let i = 0; i &lt; 1000; i++) {
  const s = (400 + rand() * 800) / 1000;
  latB.push(s);
  hB.observe({ method: 'GET', route: '/api/v1/labs' }, s);
}

const exactQ = (arr, p) =&gt; {
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))];
};
const p99A = exactQ(latA, 0.99);
const p99B = exactQ(latB, 0.99);
const p99TrueFleet = exactQ([...latA, ...latB], 0.99);
const avgOfP99 = (p99A + p99B) / 2;
const maxOfP99 = Math.max(p99A, p99B);

const bA = hA.getBuckets({ method: 'GET', route: '/api/v1/labs' });
const bB = hB.getBuckets({ method: 'GET', route: '/api/v1/labs' });
const merged = mergeHistogramBuckets([bA, bB]);

const cumulativeOk =
  bA.length === 7 &amp;&amp;
  bA[bA.length - 1].le === Infinity &amp;&amp;
  bA[bA.length - 1].count === 9000 &amp;&amp;
  bA.every((b, idx) =&gt; idx === 0 || b.count &gt;= bA[idx - 1].count);
const mergedOk =
  merged.length === 7 &amp;&amp;
  merged[merged.length - 1].count === 10000 &amp;&amp;
  merged[0].count === bA[0].count + bB[0].count &amp;&amp;
  merged[4].count === bA[4].count + bB[4].count;

console.log(
  '  [summary trap 2 pods] podA_p99=' + (p99A * 1000).toFixed(1) + 'ms' +
  ' podB_p99=' + (p99B * 1000).toFixed(1) + 'ms' +
  ' | avg(p99)=' + (avgOfP99 * 1000).toFixed(1) + 'ms (WRONG)' +
  ' | max(p99)=' + (maxOfP99 * 1000).toFixed(1) + 'ms (WRONG)' +
  ' | trueFleet_p99=' + (p99TrueFleet * 1000).toFixed(1) + 'ms'
);
console.log(
  '  [histogram cumulative] podA_inf=' + (bA[bA.length - 1]?.count ?? -1) +
  ' merged_inf=' + (merged[merged.length - 1]?.count ?? -1) +
  ' cumulativeOk=' + cumulativeOk + ' mergedOk=' + mergedOk
);

// 5. Prometheus text exposition output
const reg = new Registry();
reg.register(httpReq);
reg.register(activeUsers);
reg.register(hA);
const text = reg.metrics();
const promOk =
  text.includes('# HELP http_requests_total') &amp;&amp;
  text.includes('# TYPE http_requests_total counter') &amp;&amp;
  text.includes('http_requests_total{method="GET",route="/api/v1/notes/:id",code="200"} 42') &amp;&amp;
  text.includes('# TYPE labflow_active_users gauge') &amp;&amp;
  text.includes('http_request_duration_seconds_bucket{method="GET",route="/api/v1/labs",le="+Inf"} 9000') &amp;&amp;
  text.includes('http_request_duration_seconds_sum{method="GET",route="/api/v1/labs"}') &amp;&amp;
  text.includes('http_request_duration_seconds_count{method="GET",route="/api/v1/labs"} 9000');

console.log('  [prom text] lines=' + (text ? text.trim().split('&#92;n').length : 0) + ' totalSeries=' + reg.totalSeries() + ' valid=' + promOk);
if (promOk) {
  const sampleLines = text.trim().split('&#92;n').slice(0, 7);
  for (const line of sampleLines) console.log('    ' + line);
}

const pass = rejectedNegativeCounter &amp;&amp; gaugeOk &amp;&amp; rateOk &amp;&amp; cumulativeOk &amp;&amp; mergedOk &amp;&amp; promOk;
console.log('TASK 1 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/02-average-lies-and-tail.mjs
// Task 2 runner: Why average lies, dilution math, fast-fail 503 trap, and time-window percentile trap
import {
  Histogram,
  generateBimodalLatenciesMs,
  mergeHistogramBuckets,
  mulberry32,
  summarizeDistribution,
} from './lib/metrics-core.mjs';

console.log('=== TASK 2: AVERAGE IS A LIE, FAST-FAIL TRAP &amp; WINDOW AGGREGATION ===');

// 1. 100,000 bimodal requests (97% fast 8-28ms, 3% slow 700-1300ms)
const lat = generateBimodalLatenciesMs(100_000, 42026);
const stats = summarizeDistribution(lat, 200);

const fmt = (v) =&gt; (typeof v === 'number' ? v.toFixed(1) + ' ms' : 'TODO');
console.log('  [n=100,000 bimodal requests]');
console.log('    mean         ' + fmt(stats.mean) + '   &lt;- default dashboard headline (describes NOBODY)');
console.log('    p50          ' + fmt(stats.p50));
console.log('    p90          ' + fmt(stats.p90));
console.log('    p95          ' + fmt(stats.p95));
console.log('    p99          ' + fmt(stats.p99));
console.log('    p99.9        ' + fmt(stats.p999));
console.log('    max          ' + fmt(stats.max));
console.log(
  '    p99/p50      ' + (typeof stats.ratioP99P50 === 'number' ? stats.ratioP99P50.toFixed(1) + 'x' : 'TODO') +
  ' | &gt;200ms: ' + stats.overThresholdCount +
  ' (' + (typeof stats.overThresholdPct === 'number' ? stats.overThresholdPct.toFixed(2) + '%' : 'TODO') + ')'
);

// 2. Dilution proof: making the 1% tail 10x worse (1,000ms -&gt; 10,000ms) still stays green (&lt;200ms)
const mean1s = (99_000 * 15 + 1_000 * 1_000) / 100_000;
const mean10s = (99_000 * 15 + 1_000 * 10_000) / 100_000;
console.log(
  '  [dilution] 1% tail @ 1,000ms -&gt; mean=' + mean1s.toFixed(1) + 'ms' +
  ' | 1% tail @ 10,000ms (10x worse) -&gt; mean=' + mean10s.toFixed(1) + 'ms (still &lt; 200ms!)'
);

// 3. Fast-failing 503 trap: slow DB calls start failing fast (4 ms 503) -&gt; success p99 IMPROVES!
const rand = mulberry32(9902);
const okLatenciesDuringIncident = [];
let totalReqs = 0;
let err503 = 0;
for (let i = 0; i &lt; 10_000; i++) {
  totalReqs++;
  if (rand() &lt; 0.97) {
    okLatenciesDuringIncident.push(8 + rand() * 20);
  } else {
    // Previously slow 700-1300ms DB path now fails fast with 503 in 4ms (excluded from 200 latency!)
    err503++;
  }
}
const incidentOkStats = summarizeDistribution(okLatenciesDuringIncident, 200);
const errRatePct = (err503 / totalReqs) * 100;
console.log(
  '  [fast-fail 503 trap] before: p99=' + fmt(stats.p99) + ' err=0.00%' +
  ' | during outage: ok_p99=' + fmt(incidentOkStats.p99) + ' (LOOKS BETTER!) err=' + errRatePct.toFixed(2) + '%'
);

// 4. Time-window averaging trap: 23 calm hours + 1 outage hour
const buckets = [0.01, 0.025, 0.05, 0.1, 0.5, 1.0, 2.0];
const hourlyP99s = [];
const allDayLat = [];
const hourlyBucketArrays = [];

for (let h = 0; h &lt; 24; h++) {
  const hist = new Histogram({ name: 'tmp', help: 'tmp', buckets });
  const hourLat = [];
  const isOutageHour = h === 14;
  for (let i = 0; i &lt; 1000; i++) {
    const ms = isOutageHour
      ? (rand() &lt; 0.70 ? 10 + rand() * 15 : 800 + rand() * 600)
      : (10 + rand() * 15);
    hourLat.push(ms);
    allDayLat.push(ms);
    hist.observe({}, ms / 1000);
  }
  const hStats = summarizeDistribution(hourLat, 200);
  hourlyP99s.push(hStats.p99 ?? 0);
  hourlyBucketArrays.push(hist.getBuckets({}));
}

const naiveAvgHourlyP99 = hourlyP99s.reduce((a, b) =&gt; a + b, 0) / hourlyP99s.length;
const true24hStats = summarizeDistribution(allDayLat, 200);
const merged24hBuckets = mergeHistogramBuckets(hourlyBucketArrays);
const merged24hTotal = merged24hBuckets[merged24hBuckets.length - 1]?.count ?? 0;

console.log(
  '  [24h zoom-out trap] avg(24 hourly p99)=' + naiveAvgHourlyP99.toFixed(1) + 'ms (SHRUNK!)' +
  ' | true 24h p99=' + fmt(true24hStats.p99) +
  ' | merged24hBuckets.total=' + merged24hTotal
);

const statsOk =
  stats.p50 !== null &amp;&amp;
  stats.mean &gt; 30 &amp;&amp; stats.mean &lt; 50 &amp;&amp;
  stats.p50 &gt; 12 &amp;&amp; stats.p50 &lt; 22 &amp;&amp;
  stats.p95 &lt; 30 &amp;&amp;
  stats.p99 &gt; 800 &amp;&amp;
  stats.ratioP99P50 &gt; 40 &amp;&amp;
  stats.overThresholdCount &gt; 2500 &amp;&amp;
  incidentOkStats.p99 !== null &amp;&amp;
  incidentOkStats.p99 &lt; 30 &amp;&amp;
  true24hStats.p99 !== null &amp;&amp;
  true24hStats.p99 &gt; naiveAvgHourlyP99 * 5 &amp;&amp;
  merged24hTotal === 24000;

console.log('TASK 2 AUDIT : ' + (statsOk ? 'PASS' : 'FAIL'));
process.exit(statsOk ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/03-histogram-buckets.mjs
// Task 3 runner: Histogram 104B vs 7.6MB, linear interpolation error, 3 bucket strategies &amp; deploy kink
import {
  DEFAULT_PROM_BUCKETS,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  generateBimodalLatenciesMs,
  histogramQuantile,
  mergeHistogramBuckets,
} from './lib/metrics-core.mjs';

console.log('=== TASK 3: HISTOGRAM 104B FOOTPRINT, INTERPOLATION ERROR &amp; BUCKET TUNING ===');

const N = 1_000_000;
const latMs = generateBimodalLatenciesMs(N, 43026);
const sortedMs = Float64Array.from(latMs).sort();
const exactMs = (p) =&gt; sortedMs[Math.min(N - 1, Math.floor(N * p))];

const exact = {
  p50: exactMs(0.50),
  p90: exactMs(0.90),
  p95: exactMs(0.95),
  p99: exactMs(0.99),
  p999: exactMs(0.999),
};

// 1. Storage size comparison (8 bytes per Float64 sample vs 8 bytes per counter)
const rawBytes = N * 8;
const defaultHistBytes = (DEFAULT_PROM_BUCKETS.length + 2) * 8; // 11 buckets + sum + count = 13 * 8 = 104 B
const tunedHistBytes = (LABFLOW_TUNED_BUCKETS.length + 2) * 8;
console.log(
  '  [footprint N=1,000,000] raw=' + (rawBytes / (1024 * 1024)).toFixed(2) + ' MiB' +
  ' | 11-bucket hist=' + defaultHistBytes + ' B (' + Math.round(rawBytes / defaultHistBytes) + 'x smaller)' +
  ' | tuned hist=' + tunedHistBytes + ' B'
);

// Helper to evaluate a bucket strategy on all 1,000,000 samples
function evalStrategy(label, buckets) {
  const hist = new Histogram({ name: 'lat', help: 'lat', buckets });
  for (let i = 0; i &lt; N; i++) {
    hist.observe({}, latMs[i] / 1000);
  }
  const cum = hist.getBuckets({});
  const est = {
    p50: histogramQuantile(0.50, cum) * 1000,
    p90: histogramQuantile(0.90, cum) * 1000,
    p95: histogramQuantile(0.95, cum) * 1000,
    p99: histogramQuantile(0.99, cum) * 1000,
    p999: histogramQuantile(0.999, cum) * 1000,
  };
  const errs = {};
  let maxErrPct = 0;
  for (const k of Object.keys(exact)) {
    const e = Math.abs(est[k] - exact[k]) / exact[k] * 100;
    errs[k] = e;
    if (e &gt; maxErrPct) maxErrPct = e;
  }
  return { label, count: buckets.length, est, errs, maxErrPct };
}

const expBuckets = Array.from({ length: 16 }, (_, i) =&gt; Number((0.004 * Math.pow(1.7, i)).toFixed(4)));
const rDef = evalStrategy('default prom-client', DEFAULT_PROM_BUCKETS);
const rExp = evalStrategy('exponential (1.7x)', expBuckets);
const rTuned = evalStrategy('LabFlow tuned', LABFLOW_TUNED_BUCKETS);

console.log('  [default prom-client 11 buckets vs exact sorted]');
for (const k of ['p50', 'p90', 'p95', 'p99', 'p999']) {
  console.log(
    '    ' + k.padEnd(6) +
    'exact=' + exact[k].toFixed(1).padStart(7) + 'ms' +
    '  hist=' + rDef.est[k].toFixed(1).padStart(7) + 'ms' +
    '  err=' + rDef.errs[k].toFixed(1).padStart(5) + '%'
  );
}

console.log('  [3-strategy summary]');
for (const r of [rDef, rExp, rTuned]) {
  console.log(
    '    ' + r.label.padEnd(22) +
    String(r.count).padStart(2) + ' buckets' +
    '  maxErr=' + r.maxErrPct.toFixed(1).padStart(5) + '%' +
    '  p95=' + r.est.p95.toFixed(1) + 'ms (exact ' + exact.p95.toFixed(1) + 'ms)'
  );
}

// 2. Bucket-change deployment kink demo: identical traffic, bucket boundary changes mid-window
// Before deploy: le=0.025 -&gt; 0.05; After deploy: le=0.03 -&gt; 0.05
const beforeHist = new Histogram({ name: 'd', help: 'd', buckets: [0.01, 0.025, 0.05, 0.1] });
const afterHist = new Histogram({ name: 'd', help: 'd', buckets: [0.01, 0.03, 0.05, 0.1] });
for (let i = 0; i &lt; 2000; i++) {
  const s = (12 + (i % 16)) / 1000; // identical 12–27 ms traffic
  beforeHist.observe({}, s);
  afterHist.observe({}, s);
}
const p95Before = histogramQuantile(0.95, beforeHist.getBuckets({})) * 1000;
const p95After = histogramQuantile(0.95, afterHist.getBuckets({})) * 1000;
console.log(
  '  [bucket-change deploy kink] identical traffic (12-27ms): oldBuckets p95=' +
  p95Before.toFixed(1) + 'ms -&gt; newBuckets p95=' + p95After.toFixed(1) +
  'ms (looks like a deploy change, zero real change!)'
);

// 3. Edge cases for histogramQuantile
const emptyNaN = Number.isNaN(histogramQuantile(0.95, [{ le: 0.1, count: 0 }, { le: Infinity, count: 0 }]));
const infClamp = histogramQuantile(0.99, [{ le: 1, count: 10 }, { le: 5, count: 20 }, { le: Infinity, count: 100 }]);
const edgeOk = emptyNaN &amp;&amp; infClamp === 5;
console.log('  [edge cases] emptyIsNaN=' + emptyNaN + ' overflowClampsToMaxFinite=' + infClamp);

const pass =
  rDef.errs.p95 &gt; 50 &amp;&amp;
  rExp.maxErrPct &lt; 25 &amp;&amp;
  LABFLOW_TUNED_BUCKETS.length &gt;= 14 &amp;&amp;
  LABFLOW_TUNED_BUCKETS.length &lt;= 20 &amp;&amp;
  LABFLOW_TUNED_BUCKETS[LABFLOW_TUNED_BUCKETS.length - 1] &gt;= 5 &amp;&amp;
  rTuned.maxErrPct &lt; 10 &amp;&amp;
  rTuned.errs.p95 &lt; 10 &amp;&amp;
  Math.abs(p95Before - p95After) &gt; 5 &amp;&amp;
  edgeOk;

console.log('TASK 3 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/04-cardinality-explosion.mjs
// Task 4 runner: Label cardinality multiplication, req.path/bot-404/userId/err.message explosion &amp; fix
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Counter,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  classifyCustomerTier,
  classifyErrorKind,
  createHttpMetricsMiddleware,
  estimateCardinality,
  simulateExpressRequest,
} from './lib/metrics-core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log('=== TASK 4: LABEL CARDINALITY EXPLOSION (BUG-HUNT &amp; FIX) ===');

// 1. Multiplication table (matching Lesson 4.4 math: 28 routes, 8 methods, 10 codes, ~3 KB/series)
const scenarios = [
  ['route(28) * method(8) [base]', [28, 8]],
  ['+ code(10)', [28, 8, 10]],
  ['+ userId(10,000) [on base 224]', [28, 8, 10_000]],
  ['+ raw noteId(200,000) [on 28*1]', [28, 200_000]],
  ['+ timestamp ms/day [on 32*1]', [32, 86_400_000]],
];
console.log('  [cardinality multiplication (~3 KB/series)]');
const calcResults = scenarios.map(([name, dims]) =&gt; {
  const res = estimateCardinality(dims, 3000);
  console.log(
    '    ' + name.padEnd(36) +
    String(res.series).padStart(14) + ' series' +
    '   ~' + res.ramMB.toFixed(1).padStart(10) + ' MB'
  );
  return res;
});
const calcOk =
  calcResults[0].series === 224 &amp;&amp;
  calcResults[1].series === 2240 &amp;&amp;
  calcResults[2].series === 2_240_000 &amp;&amp;
  calcResults[2].ramMB &gt; 6000 &amp;&amp;
  calcResults[3].series === 5_600_000;

// 2. Live 500-request burst: 300 note views (100 users, 300 noteIds), 80 bookings, 120 404 scanner bots
const httpReq = new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests handled',
  labelNames: ['method', 'route', 'code', 'userId'],
});
const httpDur = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route', 'userId'],
  buckets: LABFLOW_TUNED_BUCKETS,
});
const middleware = createHttpMetricsMiddleware({
  httpRequests: httpReq,
  httpDuration: httpDur,
  skipPaths: ['/metrics', '/health'],
});

const botPaths = [
  '/wp-admin', '/.env', '/phpmyadmin', '/.git/config', '/admin.php', '/xmlrpc.php',
];

for (let i = 0; i &lt; 300; i++) {
  simulateExpressRequest(
    middleware,
    {
      method: 'GET',
      path: '/api/v1/notes/note_' + String(i + 1).padStart(4, '0'),
      routePath: '/api/v1/notes/:id',
      userId: 'user_' + ((i % 100) + 1),
      durationSec: 0.018,
    },
    (_req, res) =&gt; res.status(200).end('ok')
  );
}
for (let i = 0; i &lt; 80; i++) {
  simulateExpressRequest(
    middleware,
    {
      method: 'POST',
      path: '/api/v1/bookings',
      routePath: '/api/v1/bookings',
      userId: 'user_' + ((i % 40) + 1),
      durationSec: 0.042,
    },
    (_req, res) =&gt; res.status(201).end('created')
  );
}
for (let i = 0; i &lt; 120; i++) {
  const probe = botPaths[i % botPaths.length] + '?scan=' + i;
  simulateExpressRequest(
    middleware,
    {
      method: 'GET',
      path: probe,
      routePath: undefined, // unmatched 404!
      userId: undefined,
      durationSec: 0.002,
    },
    (_req, res) =&gt; res.status(404).end('not found')
  );
}

// Verify /metrics and /health are skipped from access logs and HTTP counters
const scrapeRun = simulateExpressRequest(
  middleware,
  { method: 'GET', path: '/metrics', routePath: '/metrics', durationSec: 0.004 },
  (_req, res) =&gt; res.status(200).end('# metrics')
);

const promHttpText = httpReq.toPrometheusLines().join('&#92;n');
const hasUserIdInProm = promHttpText.includes('userId=');
const hasRawNoteId = promHttpText.includes('note_0001');
const hasBotPath = promHttpText.includes('/wp-admin');
const hasUnmatched404 = promHttpText.includes('route="unmatched",code="404"} 120');
const httpSeries = httpReq.seriesCount();

console.log(
  '  [500-req burst incl. 120 bot 404s] http_requests_total series=' + httpSeries +
  ' | hasUserId=' + hasUserIdInProm +
  ' hasRawNoteId=' + hasRawNoteId +
  ' hasBotPath=' + hasBotPath +
  ' unmatched404=' + hasUnmatched404 +
  ' skipMetricsLog=' + scrapeRun.res.skipAccessLog
);

// 3. Error message trap: 50 dynamic errors with IPs, ports, noteIds -&gt; bounded kind enum
const errorsTotal = new Counter({
  name: 'labflow_errors_total',
  help: 'Application errors grouped by bounded kind',
  labelNames: ['kind'],
});
const rawErrors = [
  'connect ETIMEDOUT 10.0.0.5:5432',
  'connect ETIMEDOUT 10.0.0.6:5432',
  'Prisma P1008 query timeout after 10000ms on slot 42',
  'Invalid note id note_9812 at line 42',
  'ValidationError: roomId must be UUID (got bad_77)',
  'Upstream LLM gateway returned HTTP 502 Bad Gateway',
  'Upstream service returned 503 Service Unavailable',
  'JWT expired for session sess_8831',
  'Unauthorized: missing bearer token',
  'Cannot read properties of undefined (reading x)',
];
for (let i = 0; i &lt; 50; i++) {
  const base = rawErrors[i % rawErrors.length];
  const dynamicMsg = base + ' [req=' + i + ']';
  const kind = classifyErrorKind(dynamicMsg);
  errorsTotal.inc({ kind });
}
const allowedKinds = new Set(['db_timeout', 'validation', 'upstream_5xx', 'auth', 'unknown']);
const emittedKinds = [...errorsTotal.labelStore.values()].map((l) =&gt; l.kind);
const errorKindsBounded =
  errorsTotal.seriesCount() &lt;= 5 &amp;&amp;
  emittedKinds.length === 5 &amp;&amp;
  emittedKinds.every((k) =&gt; allowedKinds.has(k));

console.log(
  '  [errors_total 50 dynamic msgs] series=' + errorsTotal.seriesCount() +
  ' kinds=' + JSON.stringify(emittedKinds.slice(0, 6)) +
  ' bounded=' + errorKindsBounded
);

// 4. Top-N + "other" customer tier pattern
const topTenants = ['fptu-hn', 'fptu-hcm', 'fptu-dn'];
const tierSet = new Set();
for (let i = 0; i &lt; 200; i++) {
  const id = i &lt; 3 ? topTenants[i] : 'club_' + i;
  tierSet.add(classifyCustomerTier(id, topTenants));
}
const tierOk = tierSet.size === 4 &amp;&amp; tierSet.has('other') &amp;&amp; tierSet.has('fptu-hn');
const tierPreview = [...tierSet].slice(0, 6);
console.log('  [top-N + other] distinctTiers=' + tierSet.size + ' sample=' + JSON.stringify(tierPreview) + ' ok=' + tierOk);

// 5. Write raw Prometheus snapshot for label-by-label diagnosis
const snapshotText =
  httpReq.toPrometheusLines().join('&#92;n') +
  '&#92;n&#92;n' +
  errorsTotal.toPrometheusLines().join('&#92;n') +
  '&#92;n';
const snapshotPath = path.join(__dirname, 'metrics-snapshot.prom');
fs.writeFileSync(snapshotPath, snapshotText, 'utf8');
const snapshotLines = snapshotText.trim().split('&#92;n').length;
console.log('  [snapshot] wrote metrics-snapshot.prom (' + snapshotLines + ' lines) — count distinct values per label to find the culprits');

const pass =
  calcOk &amp;&amp;
  httpSeries === 3 &amp;&amp;
  !hasUserIdInProm &amp;&amp;
  !hasRawNoteId &amp;&amp;
  !hasBotPath &amp;&amp;
  hasUnmatched404 &amp;&amp;
  scrapeRun.res.skipAccessLog === true &amp;&amp;
  errorKindsBounded &amp;&amp;
  tierOk;

console.log('TASK 4 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/05-golden-signals-and-exposure.mjs
// Task 5 runner: Four Golden Signals (RED + USE), business counter silent outage &amp; /metrics security
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Counter,
  Gauge,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  Registry,
  detectSilentBusinessOutage,
  evaluatePoolSaturation,
  metricsEndpointGuard,
} from './lib/metrics-core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log('=== TASK 5: GOLDEN SIGNALS, SILENT BUSINESS OUTAGE &amp; /METRICS SECURITY ===');

// 1. Saturation leads Latency &amp; Errors (USE on Postgres pool)
const dbPool = new Gauge({
  name: 'db_pool_connections',
  help: 'Postgres connection pool state',
  labelNames: ['state'],
});
const timeline = [
  { min: 1, inUse: 4, idle: 16, p99Ms: 22, errPct: 0.0 },
  { min: 2, inUse: 12, idle: 8, p99Ms: 26, errPct: 0.0 },
  { min: 3, inUse: 19, idle: 1, p99Ms: 31, errPct: 0.0 }, // Saturation warning BEFORE latency/errors jump!
  { min: 4, inUse: 20, idle: 0, p99Ms: 840, errPct: 4.5 }, // Now lagging indicators fire
];
let saturationWarnMinute = null;
let saturationCritMinute = null;
const levels = [];
for (const step of timeline) {
  dbPool.set({ state: 'in_use' }, step.inUse);
  dbPool.set({ state: 'idle' }, step.idle);
  const sat = evaluatePoolSaturation(
    dbPool.get({ state: 'in_use' }),
    dbPool.get({ state: 'idle' }),
    0.85
  );
  levels.push(sat.level);
  if (sat.level === 'warn' &amp;&amp; saturationWarnMinute === null) saturationWarnMinute = step.min;
  if (sat.level === 'critical' &amp;&amp; saturationCritMinute === null) saturationCritMinute = step.min;
}
const satOk =
  levels[0] === 'ok' &amp;&amp;
  levels[1] === 'ok' &amp;&amp;
  saturationWarnMinute === 3 &amp;&amp;
  saturationCritMinute === 4;
console.log(
  '  [saturation leads] levels=' + JSON.stringify(levels) +
  ' warnAtMin=' + saturationWarnMinute +
  ' critAtMin=' + saturationCritMinute +
  ' (p99 still 31ms at min 3, jumps to 840ms at min 4) ok=' + satOk
);

// 2. Silent frontend login outage (Lesson 4.5): system metrics all green, logins_total flat at 0
const normalCheck = detectSilentBusinessOutage({
  baselineRps: 50,
  currentRps: 48,
  currentErrorRate: 0.002,
  currentLoginsPerMin: 24,
  minExpectedLoginsPerMin: 5,
});
const sundayQuietCheck = detectSilentBusinessOutage({
  baselineRps: 50,
  currentRps: 12,
  currentErrorRate: 0.0,
  currentLoginsPerMin: 7, // quiet day, but logins STILL happen!
  minExpectedLoginsPerMin: 5,
});
const brokenLoginDeploy = detectSilentBusinessOutage({
  baselineRps: 50,
  currentRps: 5, // -90% traffic drop
  currentErrorRate: 0.0, // 0% 5xx!
  currentLoginsPerMin: 0, // flat zero logins!
  minExpectedLoginsPerMin: 5,
});
const outageOk =
  normalCheck.alert === false &amp;&amp;
  sundayQuietCheck.alert === false &amp;&amp;
  brokenLoginDeploy.alert === true;
console.log(
  '  [business counter] normal=' + normalCheck.alert +
  ' sundayQuiet=' + sundayQuietCheck.alert +
  ' brokenLoginDeploy=' + brokenLoginDeploy.alert + ' (' + brokenLoginDeploy.reason + ')'
);

// 3. /metrics security guard (incl. 12/11/2026 Docker bridge gateway 172.25.0.1 leak!)
const reg = new Registry();
const logins = reg.register(new Counter({
  name: 'logins_total',
  help: 'Login attempts by outcome',
  labelNames: ['outcome'],
}));
logins.inc({ outcome: 'success' }, 120);
reg.register(new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP latency',
  labelNames: ['method', 'route'],
  buckets: LABFLOW_TUNED_BUCKETS,
}));

const guardCfg = {
  publishedGatewayIps: ['172.25.0.1'],
  requiredToken: 'labflow-prom-scrape-secret',
  registry: reg,
};
const rPublic = metricsEndpointGuard({ remoteIp: '203.0.113.55', headers: {} }, guardCfg);
const rDockerGwNoTok = metricsEndpointGuard({ remoteIp: '172.25.0.1', headers: {} }, guardCfg);
const rDockerGwWithTok = metricsEndpointGuard(
  { remoteIp: '172.25.0.1', headers: { authorization: 'Bearer labflow-prom-scrape-secret' } },
  guardCfg
);
const rPromInternal = metricsEndpointGuard({ remoteIp: '172.25.0.9', headers: {} }, guardCfg);

const guardOk =
  rPublic.status === 403 &amp;&amp;
  rDockerGwNoTok.status === 401 &amp;&amp;
  rDockerGwWithTok.status === 200 &amp;&amp;
  rPromInternal.status === 200 &amp;&amp;
  rPromInternal.headers['content-type'].includes('text/plain');

console.log(
  '  [/metrics guard] public=' + rPublic.status +
  ' dockerGwNoToken=' + rDockerGwNoTok.status +
  ' dockerGwWithToken=' + rDockerGwWithTok.status +
  ' internalProm=' + rPromInternal.status +
  ' ok=' + guardOk
);

// 4. Audit configs/nginx-metrics.conf
const nginxConf = fs.readFileSync(path.join(__dirname, 'configs', 'nginx-metrics.conf'), 'utf8');
const hasMetricsBlock = /location&#92;s*=&#92;s*&#92;/metrics&#92;s*&#92;{[&#92;s&#92;S]*?&#92;}/.test(nginxConf);
const metricsBlock = (nginxConf.match(/location&#92;s*=&#92;s*&#92;/metrics&#92;s*&#92;{[&#92;s&#92;S]*?&#92;}/) ?? [''])[0];
const nginxChecks = {
  hasMetricsBlock,
  blocksPublic: /return&#92;s+403&#92;s*;|deny&#92;s+all&#92;s*;/.test(metricsBlock) &amp;&amp; !/proxy_pass/.test(metricsBlock),
  noLeakyAllowOnly: !/allow&#92;s+172&#92;.16&#92;.0&#92;.0&#92;/12/.test(metricsBlock),
  accessLogOff: /access_log&#92;s+off&#92;s*;/.test(metricsBlock),
};
const nginxOk = Object.values(nginxChecks).every(Boolean);
console.log('  [configs/nginx-metrics.conf] audit=' + (nginxOk ? 'OK' : 'FAIL') + ' details=' + JSON.stringify(nginxChecks));

const pass = satOk &amp;&amp; outageOk &amp;&amp; guardOk &amp;&amp; nginxOk;
console.log('TASK 5 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/06-metrics-audit-and-promql.mjs
// Task 6 runner: End-to-end LabFlow /metrics scrape validation &amp; phan-tich-chi-so.md audit
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Counter,
  Gauge,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  Registry,
  classifyErrorKind,
  createHttpMetricsMiddleware,
  histogramQuantile,
  metricsEndpointGuard,
  mulberry32,
  simulateExpressRequest,
} from './lib/metrics-core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log('=== TASK 6: END-TO-END LABFLOW /METRICS SCRAPE &amp; PROMQL AUDIT ===');

// 1. Register LabFlow's Chapter 4 core catalog (RED + DB USE + Outbound + Business)
const reg = new Registry();
const httpReq = reg.register(new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests handled by LabFlow',
  labelNames: ['method', 'route', 'code'],
}));
const httpDur = reg.register(new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: LABFLOW_TUNED_BUCKETS,
}));
const dbPool = reg.register(new Gauge({
  name: 'db_pool_connections',
  help: 'Postgres connection pool connections by state',
  labelNames: ['state'],
}));
const outboundReq = reg.register(new Counter({
  name: 'outbound_requests_total',
  help: 'Outbound HTTP requests to dependencies',
  labelNames: ['host', 'code'],
}));
const loginsTotal = reg.register(new Counter({
  name: 'logins_total',
  help: 'LabFlow student login outcomes',
  labelNames: ['outcome'],
}));
const notesCreated = reg.register(new Counter({
  name: 'notes_created_total',
  help: 'LabFlow experiment notes created',
  labelNames: [],
}));
const errorsTotal = reg.register(new Counter({
  name: 'labflow_errors_total',
  help: 'Application errors by bounded kind',
  labelNames: ['kind'],
}));

const middleware = createHttpMetricsMiddleware({
  httpRequests: httpReq,
  httpDuration: httpDur,
  skipPaths: ['/metrics', '/health'],
});

// 2. Simulate realistic LabFlow traffic (1,000 requests incl. slow tail, 503s, and 404 bots)
const rand = mulberry32(46026);
for (let i = 0; i &lt; 800; i++) {
  const isSlow = rand() &lt; 0.03;
  const durSec = isSlow ? (0.7 + rand() * 0.6) : (0.008 + rand() * 0.02);
  simulateExpressRequest(
    middleware,
    {
      method: 'GET',
      path: '/api/v1/notes/n_' + i,
      routePath: '/api/v1/notes/:id',
      userId: 'stu_' + (i % 250),
      durationSec: durSec,
    },
    (_req, res) =&gt; res.status(200).end('ok')
  );
}
for (let i = 0; i &lt; 100; i++) {
  const fail = i &lt; 5;
  simulateExpressRequest(
    middleware,
    {
      method: 'POST',
      path: '/api/v1/notes',
      routePath: '/api/v1/notes',
      userId: 'stu_' + i,
      durationSec: fail ? 0.006 : 0.035,
    },
    (_req, res) =&gt; res.status(fail ? 503 : 201).end(fail ? 'err' : 'created')
  );
  if (fail) {
    errorsTotal.inc({ kind: classifyErrorKind('connect ETIMEDOUT 10.0.0.5:5432 #' + i) });
  } else {
    notesCreated.inc({});
    outboundReq.inc({ host: 'llm-gateway.internal', code: '200' });
  }
}
for (let i = 0; i &lt; 50; i++) {
  simulateExpressRequest(
    middleware,
    {
      method: 'POST',
      path: '/api/v1/auth/login',
      routePath: '/api/v1/auth/login',
      durationSec: 0.024,
    },
    (_req, res) =&gt; res.status(200).end('token')
  );
  loginsTotal.inc({ outcome: 'success' });
}
for (let i = 0; i &lt; 50; i++) {
  simulateExpressRequest(
    middleware,
    { method: 'GET', path: '/.env.' + i, routePath: undefined, durationSec: 0.002 },
    (_req, res) =&gt; res.status(404).end('not found')
  );
}
dbPool.set({ state: 'in_use' }, 6);
dbPool.set({ state: 'idle' }, 14);

// 3. Scrape /metrics through security guard
const scrape = metricsEndpointGuard(
  { remoteIp: '172.25.0.9', headers: {} },
  { publishedGatewayIps: ['172.25.0.1'], requiredToken: 'secret', registry: reg }
);
const payload = scrape.body;
const notesBuckets = httpDur.getBuckets({ method: 'GET', route: '/api/v1/notes/:id' });
const notesP50Ms = histogramQuantile(0.50, notesBuckets) * 1000;
const notesP99Ms = histogramQuantile(0.99, notesBuckets) * 1000;
const totalSeries = reg.totalSeries();

const scrapeChecks = {
  status200: scrape.status === 200,
  hasAllTypes:
    payload.includes('# TYPE http_requests_total counter') &amp;&amp;
    payload.includes('# TYPE http_request_duration_seconds histogram') &amp;&amp;
    payload.includes('# TYPE db_pool_connections gauge') &amp;&amp;
    payload.includes('# TYPE logins_total counter') &amp;&amp;
    payload.includes('# TYPE notes_created_total counter'),
  noCardinalityLeak:
    payload.length &gt; 0 &amp;&amp;
    !payload.includes('stu_') &amp;&amp;
    !payload.includes('/.env.') &amp;&amp;
    !payload.includes('n_0'),
  boundedSeries: totalSeries &gt; 50 &amp;&amp; totalSeries &lt; 120,
  tailVisible: notesP50Ms &gt; 10 &amp;&amp; notesP50Ms &lt; 25 &amp;&amp; notesP99Ms &gt; 800,
};

console.log(
  '  [live scrape] status=' + scrape.status +
  ' totalSeries=' + totalSeries +
  ' notes_p50=' + notesP50Ms.toFixed(1) + 'ms' +
  ' notes_p99=' + notesP99Ms.toFixed(1) + 'ms' +
  ' err503=5/1000 (0.50%)'
);
console.log('  [scrape checks] ' + JSON.stringify(scrapeChecks));

// 4. Audit phan-tich-chi-so.md
const doc = fs.readFileSync(path.join(__dirname, 'phan-tich-chi-so.md'), 'utf8');
const fieldVal = (key) =&gt; {
  const m = doc.match(new RegExp('^&#92;&#92;s*-&#92;&#92;s*' + key + '&#92;&#92;s*:&#92;&#92;s*(.+)$', 'm'));
  return m ? m[1].trim() : '';
};

const vTraffic = fieldVal('promql_traffic_rate');
const vErrRatio = fieldVal('promql_error_ratio');
const vP50 = fieldVal('promql_p50_latency');
const vP99 = fieldVal('promql_p99_latency');
const vRatio = fieldVal('promql_p99_p50_ratio');
const vSummary = fieldVal('why_summary_fails_aggregation');
const vCard = fieldVal('cardinality_product_example');
const vCpu = fieldVal('why_cpu_percent_misleads_node');
const vLeak = fieldVal('why_allow_docker_cidr_leaks');

const docChecks = {
  noTodo: !/&#92;bTODO&#92;b/i.test(doc),
  trafficPromQL: /rate&#92;s*&#92;(&#92;s*http_requests_total/.test(vTraffic),
  errorRatioPromQL: /rate&#92;s*&#92;([^)]*5&#92;.&#92;./.test(vErrRatio) &amp;&amp; /&#92;//.test(vErrRatio),
  p50PromQL: /histogram_quantile&#92;s*&#92;(&#92;s*0&#92;.5/.test(vP50) &amp;&amp; /sum&#92;s+by&#92;s*&#92;(&#92;s*le&#92;s*&#92;)/.test(vP50),
  p99PromQL: /histogram_quantile&#92;s*&#92;(&#92;s*0&#92;.99/.test(vP99) &amp;&amp; /sum&#92;s+by&#92;s*&#92;(&#92;s*le&#92;s*&#92;)/.test(vP99),
  ratioPromQL: /histogram_quantile&#92;s*&#92;(&#92;s*0&#92;.99/.test(vRatio) &amp;&amp; /histogram_quantile&#92;s*&#92;(&#92;s*0&#92;.5/.test(vRatio) &amp;&amp; /&#92;//.test(vRatio),
  summaryReason: vSummary.length &gt;= 25 &amp;&amp; /(pod|container|instance|process|tiến&#92;s*trình|thực&#92;s*thể|gộp|cộng|trung&#92;s*bình|aggregate|average|quantile|phân&#92;s*vị)/i.test(vSummary),
  cardinalityMath: vCard.length &gt;= 20 &amp;&amp; /(×|&#92;*|x|nhân)/i.test(vCard) &amp;&amp; /(2,?240|2&#92;.240|224|series|chuỗi|tích|MB|GB)/i.test(vCard),
  cpuReason: vCpu.length &gt;= 25 &amp;&amp; /(single|1&#92;s*(luồng|nhân|thread|core)|một&#92;s*(luồng|nhân)|event&#92;s*loop|vòng&#92;s*lặp|12&#92;.5|12,5)/i.test(vCpu),
  dockerLeakReason: vLeak.length &gt;= 25 &amp;&amp; /(gateway|172&#92;.25&#92;.0&#92;.1|publish|công&#92;s*khai|cầu&#92;s*nối|bridge|token|auth|xác&#92;s*thực|cổng&#92;s*vào)/i.test(vLeak),
};
const docOk = Object.values(docChecks).every(Boolean);
console.log('  [phan-tich-chi-so.md] audit=' + (docOk ? 'OK' : 'FAIL') + ' details=' + JSON.stringify(docChecks));

const pass = Object.values(scrapeChecks).every(Boolean) &amp;&amp; docOk;
console.log('TASK 6 AUDIT : ' + (pass ? 'PASS' : 'FAIL'));
process.exit(pass ? 0 : 1);
EOF

cat &lt;&lt;'EOF' &gt; obs-lab-4/serve-metrics.mjs
// Task 6B: Live pure-Node HTTP server exposing /metrics on 127.0.0.1:19541 (auto-closes)
import http from 'node:http';
import {
  Counter,
  Gauge,
  Histogram,
  LABFLOW_TUNED_BUCKETS,
  Registry,
  createHttpMetricsMiddleware,
  metricsEndpointGuard,
} from './lib/metrics-core.mjs';

const PORT = Number(process.env.PORT ?? 19541);
const AUTO_CLOSE_MS = Number(process.env.AUTO_CLOSE_MS ?? 8000);
const REQUIRED_TOKEN = 'labflow-prom-scrape-secret';

const reg = new Registry();
const httpReq = reg.register(new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests handled by LabFlow',
  labelNames: ['method', 'route', 'code'],
}));
const httpDur = reg.register(new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: LABFLOW_TUNED_BUCKETS,
}));
const dbPool = reg.register(new Gauge({
  name: 'db_pool_connections',
  help: 'Postgres connection pool state',
  labelNames: ['state'],
}));
dbPool.set({ state: 'in_use' }, 5);
dbPool.set({ state: 'idle' }, 15);

const middleware = createHttpMetricsMiddleware({
  httpRequests: httpReq,
  httpDuration: httpDur,
  skipPaths: ['/metrics', '/health'],
});

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  req.path = url.pathname;
  const rawIp = req.socket.remoteAddress ?? '';
  req.remoteIp = rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;

  middleware(req, res, () =&gt; {
    if (req.path === '/metrics') {
      // Treat 127.0.0.1 as a published gateway locally so curl tests 401 (no token) vs 200 (Bearer token)
      const out = metricsEndpointGuard(req, {
        publishedGatewayIps: ['127.0.0.1', '172.25.0.1'],
        requiredToken: REQUIRED_TOKEN,
        registry: reg,
      });
      res.writeHead(out.status, out.headers);
      res.end(out.body);
      return;
    }
    const noteMatch = req.path.match(/^&#92;/api&#92;/v1&#92;/notes&#92;/([^/]+)$/);
    if (req.method === 'GET' &amp;&amp; noteMatch) {
      req.route = { path: '/api/v1/notes/:id' };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, noteId: noteMatch[1] }));
      return;
    }
    req.route = undefined;
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
});

server.listen(PORT, '127.0.0.1', () =&gt; {
  console.log('LabFlow live /metrics server listening on http://127.0.0.1:' + PORT + ' (auto-closing in ' + (AUTO_CLOSE_MS / 1000) + 's)');
  setTimeout(() =&gt; {
    server.close(() =&gt; {
      console.log('Server closed cleanly.');
      process.exit(0);
    });
  }, AUTO_CLOSE_MS);
});
EOF</code></pre>
<p>Vào thư mục vừa tạo và chạy thử Nhiệm vụ 1 một lần để thấy tận mắt các lỗi đang chờ bạn sửa:</p>
<pre><code class="language-bash">cd obs-lab-4 &amp;&amp; node 01-four-types-and-prom.mjs</code></pre>
<div class="out">=== TASK 1: FOUR METRIC TYPES, COUNTER RESETS &amp; PROMETHEUS TEXT ===
  [counter] monotonicGuard=false get200=41
  [gauge] student=3 admin=1 ok=true
  [rate()] withRestart=-15.67 req/s (expected 2.00) | misusedDecrementCounter=-0.07/s (fake spike!)
  [summary trap 2 pods] podA_p99=29.8ms podB_p99=1191.2ms | avg(p99)=610.5ms (WRONG) | max(p99)=1191.2ms (WRONG) | trueFleet_p99=1115.6ms
  [histogram cumulative] podA_inf=0 merged_inf=-1 cumulativeOk=false mergedOk=false
  [prom text] lines=0 totalSeries=13 valid=false
TASK 1 AUDIT : FAIL</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Tự dựng bốn loại chỉ số, xử lý reset của Counter và chứng minh bẫy Summary</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Bài 4.1</a>):</strong> Chọn sai loại chỉ số không phải lỗi hình thức — trừ lùi một Counter sẽ lừa <code>rate()</code> vẽ gai khởi động lại giả, làm ô histogram không tích luỹ sẽ phá hỏng <code>histogram_quantile</code>, còn dùng <code>Summary</code> khi chạy từ hai container trở lên thì không có phép toán nào tính ra nổi p99 chung của cả hệ thống.</p>
<p><strong>Việc cần làm trong <code>lib/metrics-core.mjs</code>:</strong></p>
<ol>
  <li>Trong <code>Counter.prototype.inc(labels, delta)</code>: chặn mọi giá trị <code>delta</code> âm (hoặc không phải số / <code>NaN</code>) bằng cách ném <code>RangeError</code>. Counter chỉ được đi lên; giá trị lên xuống được như <code>labflow_active_users</code> phải dùng <code>Gauge</code>.</li>
  <li>Trong <code>Histogram.prototype.observe(labels, valueSeconds)</code>: bỏ lệnh <code>break</code> đang sai để cộng dồn vào <strong>mọi</strong> ô thoả <code>valueSeconds &lt;= this.buckets[i]</code>, đồng thời luôn cộng vào ô cuối <code>+Inf</code> (<code>entry.counts[this.buckets.length] += 1</code>).</li>
  <li>Trong <code>Registry.prototype.metrics()</code>: ghép kết quả <code>toPrometheusLines().join(&#39;&#92;n&#39;)</code> của từng chỉ số đã đăng ký, ngăn cách bằng một dòng trống và kết thúc bằng ký tự xuống dòng.</li>
  <li>Trong <code>computeRate(samples)</code>: thay phép tính ngây thơ <code>(last - first) / dt</code> bằng tổng độ tăng qua từng cặp mẫu kề nhau; hễ <code>curr &lt; prev</code> (tiến trình vừa khởi động lại làm Counter về 0) thì cộng <code>curr</code> thay vì <code>curr - prev</code>.</li>
  <li>Trong <code>mergeHistogramBuckets(bucketLists)</code>: cộng từng ô tích luỹ theo đúng vị trí <code>le</code> qua nhiều container hoặc nhiều khung thời gian (đây chính là lý do ô Histogram cộng gộp được còn phân vị Summary thì không).</li>
</ol>
<p>Chạy script kiểm thử:</p>
<pre><code class="language-bash">node 01-four-types-and-prom.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1):</p>
<div class="out">=== TASK 1: FOUR METRIC TYPES, COUNTER RESETS &amp; PROMETHEUS TEXT ===
  [counter] monotonicGuard=true get200=42
  [gauge] student=3 admin=1 ok=true
  [rate()] withRestart=2.00 req/s (expected 2.00) | misusedDecrementCounter=6.57/s (fake spike!)
  [summary trap 2 pods] podA_p99=29.8ms podB_p99=1191.2ms | avg(p99)=610.5ms (WRONG) | max(p99)=1191.2ms (WRONG) | trueFleet_p99=1115.6ms
  [histogram cumulative] podA_inf=9000 merged_inf=10000 cumulativeOk=true mergedOk=true
  [prom text] lines=21 totalSeries=13 valid=true
    # HELP http_requests_total HTTP requests handled by LabFlow
    # TYPE http_requests_total counter
    http_requests_total{method="GET",route="/api/v1/notes/:id",code="200"} 42
    http_requests_total{method="POST",route="/api/v1/bookings",code="201"} 11
    
    # HELP labflow_active_users Currently active student sessions
    # TYPE labflow_active_users gauge
TASK 1 AUDIT : PASS</div>
<p>Hãy nhìn hai con số cạnh nhau: khi một Counter thật reset sau lúc khởi động lại, <code>computeRate()</code> khôi phục đúng tốc độ <code>2.00 req/s</code> — nhưng khi ai đó trừ lùi Counter từ <code>100 → 99 → 98</code>, <code>computeRate()</code> đọc mỗi nhát <code>-1</code> thành một lần reset và dựng lên cái gai giả <strong>6,57/giây</strong>! Còn ở phép thử 2 container (<code>podA_p99=29.8ms</code>, <code>podB_p99=1191.2ms</code>), cả <code>avg(p99)=610.5ms</code> lẫn <code>max(p99)=1191.2ms</code> đều lệch xa p99 thật của cả đội (<code>1115.6ms</code>).</p>
<p><strong>Đạt khi:</strong> <code>01-four-types-and-prom.mjs</code> in <code>monotonicGuard=true</code>, <code>withRestart=2.00 req/s</code>, <code>cumulativeOk=true mergedOk=true</code>, <code>valid=true</code> và <code>TASK 1 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 2 — Chứng minh trung bình che đuôi, tái hiện bẫy lỗi nhanh 503 và bẫy thu tầm nhìn 24 giờ</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Bài 4.2</a>):</strong> Trung bình rơi vào khoảng trống giữa nhóm nhanh và nhóm chậm, lại càng giấu đuôi kỹ hơn khi lưu lượng tăng. Ngay cả khi đã chuyển sang phân vị (percentile), vẫn còn hai cái bẫy chết người: request chậm chuyển sang hỏng nhanh 503 làm p99 của request thành công trông đẹp hơn ngay giữa sự cố, và lấy trung bình p99 theo từng giờ trên khung 24 giờ sẽ làm sự cố teo nhỏ thấy rõ.</p>
<p>Chạy bản khởi đầu trước để thấy bảng theo dõi chỉ hiện trung bình che giấu điều gì:</p>
<pre><code class="language-bash">node 02-average-lies-and-tail.mjs</code></pre>
<div class="out">=== TASK 2: AVERAGE IS A LIE, FAST-FAIL TRAP &amp; WINDOW AGGREGATION ===
  [n=100,000 bimodal requests]
    mean         47.0 ms   &lt;- default dashboard headline (describes NOBODY)
    p50          TODO
    p90          TODO
    p95          TODO
    p99          TODO
    p99.9        TODO
    max          TODO
    p99/p50      TODO | &gt;200ms: null (TODO)
  [dilution] 1% tail @ 1,000ms -&gt; mean=24.9ms | 1% tail @ 10,000ms (10x worse) -&gt; mean=114.8ms (still &lt; 200ms!)
  [fast-fail 503 trap] before: p99=TODO err=0.00% | during outage: ok_p99=TODO (LOOKS BETTER!) err=3.20%
  [24h zoom-out trap] avg(24 hourly p99)=0.0ms (SHRUNK!) | true 24h p99=TODO | merged24hBuckets.total=0
TASK 2 AUDIT : FAIL</div>
<p><strong>Việc cần làm trong <code>lib/metrics-core.mjs</code>:</strong></p>
<ol>
  <li>Hoàn thiện <code>summarizeDistribution(latenciesMs, sloThresholdMs = 200)</code>: sắp xếp một bản sao (<code>Float64Array.from(latenciesMs).sort()</code> để không làm biến đổi mảng gốc), tính chính xác <code>mean</code>, <code>p50</code>, <code>p90</code>, <code>p95</code>, <code>p99</code>, <code>p999</code>, <code>max</code> (dùng chỉ số <code>Math.min(n - 1, Math.floor(n * p))</code>), tỉ số <code>ratioP99P50 = p99 / p50</code>, số request vượt ngưỡng <code>overThresholdCount</code> (<code>&gt; sloThresholdMs</code>) và phần trăm <code>overThresholdPct</code>.</li>
</ol>
<p><em>Ghi chú về gộp ô 24 giờ:</em> bạn <strong>không cần viết thêm mã</strong> cho <code>mergeHistogramBuckets</code> — hàm này bạn đã cài ở Nhiệm vụ 1 và <code>02-average-lies-and-tail.mjs</code> tự gọi lại. Khi chạy xong, chỉ cần đọc dòng <code>merged24hBuckets.total=24000</code> để kiểm chứng đủ 24 khung giờ đã được cộng ô trước khi tính phân vị.</p>
<p>Chạy script kiểm thử:</p>
<pre><code class="language-bash">node 02-average-lies-and-tail.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 2: AVERAGE IS A LIE, FAST-FAIL TRAP &amp; WINDOW AGGREGATION ===
  [n=100,000 bimodal requests]
    mean         47.0 ms   &lt;- default dashboard headline (describes NOBODY)
    p50          18.3 ms
    p90          26.6 ms
    p95          27.6 ms
    p99          1092.3 ms
    p99.9        1278.4 ms
    max          1300.0 ms
    p99/p50      59.8x | &gt;200ms: 2964 (2.96%)
  [dilution] 1% tail @ 1,000ms -&gt; mean=24.9ms | 1% tail @ 10,000ms (10x worse) -&gt; mean=114.8ms (still &lt; 200ms!)
  [fast-fail 503 trap] before: p99=1092.3 ms err=0.00% | during outage: ok_p99=27.8 ms (LOOKS BETTER!) err=3.20%
  [24h zoom-out trap] avg(24 hourly p99)=81.3ms (SHRUNK!) | true 24h p99=964.6 ms | merged24hBuckets.total=24000
TASK 2 AUDIT : PASS</div>
<p>Đọc kỹ bốn khối kết quả vừa chạy thật: (1) <strong>Trung bình = 47,0 ms</strong> không mô tả một ai — nhóm nhanh quanh <code>18,3 ms</code> (<code>p50</code>), nhóm chậm quanh <code>1092,3 ms</code> (<code>p99</code>), khoảng cách lên tới <strong>59,8×</strong> trong khi <code>p95 = 27,6 ms</code> vẫn yên ả. (2) Đẩy 1% đuôi tệ gấp 10 lần (1 giây → 10 giây) chỉ nhích trung bình từ <code>24,9 ms</code> lên <code>114,8 ms</code> (đúng ra <code>114,85 ms</code>, vẫn xanh dưới ngưỡng 200 ms!). (3) Trong đợt hỏng nhanh 503, <code>ok_p99</code> của request thành công tụt từ <code>1092,3 ms</code> xuống <code>27,8 ms</code> — trông như <em>khỏi bệnh</em> trong khi <code>3,20%</code> người dùng đang dính lỗi 503! (4) Lấy trung bình 24 con số p99 theo giờ chỉ ra <code>81,3 ms</code> dù p99 thật của cả ngày là <code>964,6 ms</code>.</p>
<p><strong>Đạt khi:</strong> <code>02-average-lies-and-tail.mjs</code> in đủ 7 chỉ số thống kê, hiện rõ <code>ok_p99 &lt; 30 ms</code> đi cạnh <code>err=3.20%</code>, hiện <code>true 24h p99 &gt; 5x avg(hourly p99)</code> và in <code>TASK 2 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 3 — Tự cài <code>histogramQuantile</code> và chỉnh 16 ô LabFlow chữa sai số 68,9%</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">Bài 4.3</a>):</strong> Histogram nén 1.000.000 mẫu (7,63 MiB) xuống đúng 104 byte cố định — nhỏ hơn <strong>76.923 lần</strong> — nhưng đánh đổi độ chính xác bên trong mỗi ô. Khi dữ liệu dồn cục ở một đầu của cái ô mặc định quá rộng, phép nội suy tuyến tính (linear interpolation) của Prometheus âm thầm sai tới gần 70%.</p>
<p><strong>Việc cần làm trong <code>lib/metrics-core.mjs</code>:</strong></p>
<ol>
  <li>Cài <code>histogramQuantile(q, cumulativeBuckets)</code> đúng công thức nội suy tuyến tính của Prometheus:
    <ul>
      <li>Trả <code>NaN</code> nếu danh sách ô rỗng hoặc tổng (số đếm ô <code>+Inf</code>) bằng <code>0</code>.</li>
      <li>Tính <code>rank = q * total</code> rồi tìm ô đầu tiên <code>idx</code> có <code>cumulativeBuckets[idx].count &gt;= rank</code>.</li>
      <li>Nếu <code>idx</code> rơi vào ô cuối <code>+Inf</code> thì kẹp về biên hữu hạn lớn nhất (<code>cumulativeBuckets[idx - 1].le</code>).</li>
      <li>Ngược lại, nội suy tuyến tính giữa <code>lowerBound</code> (<code>0</code> nếu <code>idx === 0</code>, ngược lại <code>cumulativeBuckets[idx - 1].le</code>) và <code>upperBound = cumulativeBuckets[idx].le</code> theo tỉ lệ <code>(rank - lowerCount) / (upperCount - lowerCount)</code>.</li>
    </ul>
  </li>
  <li><strong>Tự thiết kế <code>LABFLOW_TUNED_BUCKETS</code> từ dữ liệu đo ở Nhiệm vụ 2 (đừng chép mù!):</strong>
    <ul>
      <li>Đọc lại 5 phân vị thật bạn vừa đo ở Nhiệm vụ 2: <code>p50 = 18,3 ms</code>, <code>p90 = 26,6 ms</code>, <code>p95 = 27,6 ms</code>, <code>p99 = 1092,3 ms</code>, <code>p99.9 = 1278,4 ms</code>, <code>max = 1300,0 ms</code>. Các con số này chỉ thẳng hai cụm dày — cụm nhanh trúng cache (<code>8–28 ms</code>) và cụm chậm trượt cache (<code>700–1300 ms</code>) — kẹp giữa là khoảng trống hầu như không có mẫu.</li>
      <li>Tự chọn một mảng tăng dần gồm <strong>14–20 biên ô (tính bằng giây)</strong> cho <code>LABFLOW_TUNED_BUCKETS</code>: đặt biên dày quanh cụm nhanh (ví dụ cách nhau ~5 ms trong khoảng <code>0.005–0.03 s</code>), chỉ đặt 2–3 biên nối thưa qua khoảng trống giữa (<code>0.05–0.3 s</code>), đặt biên dày quanh cụm chậm (<code>0.6–1.4 s</code>), và chừa khoảng trống phía trên tối thiểu tới <code>5 s</code> (<code>&gt;= 5</code>).</li>
      <li>Chạy <code>node 03-histogram-buckets.mjs</code> để thử bộ ô của bạn và chỉnh dần vùng còn sai số &gt;= 10% cho tới khi cả <code>maxErr</code> lẫn sai số <code>p95</code> đều tụt dưới <code>10%</code> (bất kỳ mảng 14–20 ô hợp lệ nào đạt <code>maxErr &lt; 10%</code> với biên trên <code>&gt;= 5</code> đều đậu; nếu bị kẹt mới mở Gợi ý 3 để xem một mảng 16 ô tham khảo).</li>
    </ul>
  </li>
</ol>
<p>Chạy script kiểm thử:</p>
<pre><code class="language-bash">node 03-histogram-buckets.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 3: HISTOGRAM 104B FOOTPRINT, INTERPOLATION ERROR &amp; BUCKET TUNING ===
  [footprint N=1,000,000] raw=7.63 MiB | 11-bucket hist=104 B (76923x smaller) | tuned hist=144 B
  [default prom-client 11 buckets vs exact sorted]
    p50   exact=   18.3ms  hist=   18.3ms  err=  0.0%
    p90   exact=   26.6ms  hist=   38.0ms  err= 43.2%
    p95   exact=   27.6ms  hist=   46.6ms  err= 68.9%
    p99   exact= 1099.7ms  hist= 1499.8ms  err= 36.4%
    p999  exact= 1280.9ms  hist= 2400.0ms  err= 87.4%
  [3-strategy summary]
    default prom-client   11 buckets  maxErr= 87.4%  p95=46.6ms (exact 27.6ms)
    exponential (1.7x)    16 buckets  maxErr= 18.6%  p95=32.7ms (exact 27.6ms)
    LabFlow tuned         16 buckets  maxErr=  6.3%  p95=29.3ms (exact 27.6ms)
  [bucket-change deploy kink] identical traffic (12-27ms): oldBuckets p95=40.0ms -&gt; newBuckets p95=29.0ms (looks like a deploy change, zero real change!)
  [edge cases] emptyIsNaN=true overflowClampsToMaxFinite=5
TASK 3 AUDIT : PASS</div>
<p>Chỉ thêm đúng 5 ô (+40 byte cho mỗi chuỗi: 104 B → 144 B), sai số nội suy lớn nhất rơi từ <strong>87,4%</strong> (và <code>68,9%</code> ở riêng p95!) xuống còn <strong>6,3%</strong>. Hãy để ý thêm dòng cuối: đổi một biên ô từ <code>0.025</code> sang <code>0.03</code> trên <em>cùng một lưu lượng 12–27 ms không hề thay đổi</em> đã làm p95 nhảy từ <code>40,0 ms</code> xuống <code>29,0 ms</code> — đó là lý do đổi ô giữa chừng tạo ra một vết cong giả trên đồ thị đúng lúc deploy!</p>
<p><strong>Đạt khi:</strong> <code>03-histogram-buckets.mjs</code> cho thấy bộ ô mặc định sai p95 <code>&gt; 50%</code>, bộ <code>LABFLOW_TUNED_BUCKETS</code> (14–20 ô, biên trên <code>&gt;= 5</code>) đạt <code>maxErr &lt; 10%</code>, <code>emptyIsNaN=true</code>, <code>overflowClampsToMaxFinite=5</code> và in <code>TASK 3 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 4 (Bắt lỗi &amp; sửa sự cố) — Dập vụ bùng nổ lực lượng nhãn trong middleware và bộ đếm lỗi</h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Bài 4.4</a>):</strong> Mỗi nhãn thêm vào sẽ <em>nhân</em> số chuỗi đang sống trong RAM của Prometheus (~3 KB/chuỗi). Các nhãn vô hạn (<code>req.path</code>, <code>userId</code>, thông điệp <code>err.message</code> thô) là cách phổ biến nhất để chính kỹ sư làm sập OOM hệ thống theo dõi đúng giữa sự cố.</p>
<p>Chạy bản khởi đầu trước để nhìn tận mắt vụ nổ trên 500 request và 50 lỗi:</p>
<pre><code class="language-bash">node 04-cardinality-explosion.mjs</code></pre>
<div class="out">=== TASK 4: LABEL CARDINALITY EXPLOSION (BUG-HUNT &amp; FIX) ===
  [cardinality multiplication (~3 KB/series)]
    route(28) * method(8) [base]                     0 series   ~       0.0 MB
    + code(10)                                       0 series   ~       0.0 MB
    + userId(10,000) [on base 224]                   0 series   ~       0.0 MB
    + raw noteId(200,000) [on 28*1]                  0 series   ~       0.0 MB
    + timestamp ms/day [on 32*1]                     0 series   ~       0.0 MB
  [500-req burst incl. 120 bot 404s] http_requests_total series=461 | hasUserId=true hasRawNoteId=true hasBotPath=true unmatched404=false skipMetricsLog=false
  [errors_total 50 dynamic msgs] series=50 kinds=["connect ETIMEDOUT 10.0.0.5:5432 [req=0]","connect ETIMEDOUT 10.0.0.6:5432 [req=1]","Prisma P1008 query timeout after 10000ms on slot 42 [req=2]","Invalid note id note_9812 at line 42 [req=3]","ValidationError: roomId must be UUID (got bad_77) [req=4]","Upstream LLM gateway returned HTTP 502 Bad Gateway [req=5]"] bounded=false
  [top-N + other] distinctTiers=200 sample=["fptu-hn","fptu-hcm","fptu-dn","club_3","club_4","club_5"] ok=false
  [snapshot] wrote metrics-snapshot.prom (516 lines) — count distinct values per label to find the culprits
TASK 4 AUDIT : FAIL</div>
<p><strong>Bước 1 — Chẩn đoán bản xuất <code>/metrics</code> đang hỏng TRƯỚC khi mở mã sửa:</strong> Giống hệt lúc xử lý sự cố Prometheus chết OOM thật, bạn bắt đầu từ bản quét phình to (<code>metrics-snapshot.prom</code>, tới 516 dòng chỉ sau 500 request!) và phải tự chỉ mặt <em>nhãn nào</em> là thủ phạm gây nổ. Chạy câu lệnh một dòng dưới đây để đếm số giá trị khác nhau theo từng tên nhãn:</p>
<pre><code class="language-bash">node -e "const fs=require('fs'),m=new Map();for(const l of fs.readFileSync('metrics-snapshot.prom','utf8').split('&#92;n')){if(l===''||l[0]==='#')continue;for(const[,k,v]of l.matchAll(/(&#92;w+)=&#92;"([^&#92;"]*)&#92;"/g)){if(m.has(k)===false)m.set(k,new Set());m.get(k).add(v);}}for(const[k,s]of [...m].sort((a,b)=&gt;b[1].size-a[1].size))console.log(k.padEnd(10)+'distinct='+s.size+'  sample='+[...s].slice(0,2).join(' | '));"</code></pre>
<div class="out">route     distinct=422  sample=/api/v1/notes/note_0001 | /api/v1/notes/note_0002
userId    distinct=101  sample=user_1 | user_2
kind      distinct=50  sample=connect ETIMEDOUT 10.0.0.5:5432 [req=0] | connect ETIMEDOUT 10.0.0.6:5432 [req=1]
code      distinct=3  sample=200 | 201
method    distinct=2  sample=GET | POST</div>
<p>Dừng lại đọc kết quả chẩn đoán trước khi đụng code: <code>method</code> (2) và <code>code</code> (3) đều có chặn và an toàn. Ba thủ phạm gây nổ hiện rõ ngay lập tức: (a) <code>route</code> phình lên <strong>422 giá trị khác nhau</strong> (300 ID ghi chú + 120 URL 404 do bot quét + 1 route đặt phòng + chính đường dẫn <code>/metrics</code> cũng lọt vào bộ đếm HTTP!), (b) <code>userId</code> có <strong>101 giá trị</strong> (phình tuyến tính mãi theo từng sinh viên), và (c) <code>kind</code> có <strong>50 giá trị</strong> (chuỗi <code>err.message</code> thô chứa IP và mã request).</p>
<p><strong>Bước 2 — Sửa trọn bốn hàm trong <code>lib/metrics-core.mjs</code>:</strong></p>
<ol>
  <li><code>estimateCardinality(labelCardinalities, bytesPerSeries = 3000)</code>: tính <strong>tích</strong> của mọi chiều nhãn và <code>ramMB = (series * bytesPerSeries) / (1024 * 1024)</code>.</li>
  <li><code>createHttpMetricsMiddleware</code>:
    <ul>
      <li>Nếu <code>skipPaths</code> chứa <code>req.path</code> (<code>/metrics</code>, <code>/health</code>), đánh dấu <code>res.skipAccessLog = true</code> và gọi <code>next()</code> ngay mà không đếm vào chỉ số HTTP (chặn 5.760 dòng log quét rác mỗi ngày).</li>
      <li>Bên trong <code>res.on(&#39;finish&#39;)</code>, đổi <code>req.path</code> thành <code>const route = req.route?.path ?? &#39;unmatched&#39;</code> (gom mọi ID của <code>/api/v1/notes/:id</code> về một khuôn mẫu và gom sạch mọi URL 404 của bot về <code>unmatched</code>).</li>
      <li>Xoá hoàn toàn <code>userId</code> khỏi nhãn của cả <code>httpDuration</code> lẫn <code>httpRequests</code> (giữ <code>userId</code> trong log có cấu trúc của <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-2-cai-gi-thuoc-ve">Bài 1.2</a> hoặc trace ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-1-span-la-gi">Chương 6</a>).</li>
    </ul>
  </li>
  <li><code>classifyErrorKind(errMessage)</code>: ánh xạ thông điệp lỗi động về đúng 5 giá trị có chặn: <code>&#39;db_timeout&#39;</code> (ETIMEDOUT / timeout / P1008 / 5432), <code>&#39;validation&#39;</code> (validation / invalid / uuid), <code>&#39;upstream_5xx&#39;</code> (502 / 503 / 504 / upstream), <code>&#39;auth&#39;</code> (jwt / unauthorized / token / auth) và <code>&#39;unknown&#39;</code>.</li>
  <li><code>classifyCustomerTier(customerId, topCustomers)</code>: giữ nguyên tên nếu nằm trong <code>topCustomers</code>, còn lại trả <code>&#39;other&#39;</code> (lực lượng cố định tối đa <code>topCustomers.length + 1</code> mãi mãi).</li>
</ol>
<p>Chạy script kiểm thử rồi chạy lại đúng câu lệnh đếm nhãn trên bản chụp mới:</p>
<pre><code class="language-bash">node 04-cardinality-explosion.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 4: LABEL CARDINALITY EXPLOSION (BUG-HUNT &amp; FIX) ===
  [cardinality multiplication (~3 KB/series)]
    route(28) * method(8) [base]                   224 series   ~       0.6 MB
    + code(10)                                    2240 series   ~       6.4 MB
    + userId(10,000) [on base 224]             2240000 series   ~    6408.7 MB
    + raw noteId(200,000) [on 28*1]            5600000 series   ~   16021.7 MB
    + timestamp ms/day [on 32*1]            2764800000 series   ~ 7910156.3 MB
  [500-req burst incl. 120 bot 404s] http_requests_total series=3 | hasUserId=false hasRawNoteId=false hasBotPath=false unmatched404=true skipMetricsLog=true
  [errors_total 50 dynamic msgs] series=5 kinds=["db_timeout","validation","upstream_5xx","auth","unknown"] bounded=true
  [top-N + other] distinctTiers=4 sample=["fptu-hn","fptu-hcm","fptu-dn","other"] ok=true
  [snapshot] wrote metrics-snapshot.prom (13 lines) — count distinct values per label to find the culprits
TASK 4 AUDIT : PASS</div>
<p>Chạy lại đúng câu lệnh chẩn đoán ở Bước 1 trên tệp <code>metrics-snapshot.prom</code> 13 dòng mới thấy mọi nhãn đã được chặn cứng và <code>userId</code> biến mất hoàn toàn:</p>
<div class="out">kind      distinct=5  sample=db_timeout | validation
route     distinct=3  sample=/api/v1/notes/:id | /api/v1/bookings
code      distinct=3  sample=200 | 201
method    distinct=2  sample=GET | POST</div>
<p><code>http_requests_total</code> tụt từ <strong>461 chuỗi → 3 chuỗi</strong>, <code>labflow_errors_total</code> tụt từ <strong>50 → 5 chuỗi</strong> và nhãn khách hàng tụt từ <strong>200 → 4</strong>!</p>
<p><strong>Đạt khi:</strong> bạn đã tự đếm và gọi tên 3 nhãn gây nổ từ <code>metrics-snapshot.prom</code>, và <code>04-cardinality-explosion.mjs</code> in <code>http_requests_total series=3</code>, <code>unmatched404=true skipMetricsLog=true</code>, <code>errors_total ... series=5 bounded=true</code>, <code>distinctTiers=4</code> cùng <code>TASK 4 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 5 (Bắt lỗi &amp; khoá bảo mật) — Lắp cảnh báo bão hoà, bắt sự cố tụt đăng nhập thầm lặng và khoá chặt <code>/metrics</code></h4>
<p><strong>Vì sao làm bước này (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-5-thu-thap-cai-gi">Bài 4.5</a>):</strong> Trong Bốn tín hiệu vàng, <strong>Độ bão hoà (Saturation)</strong> là chỉ báo sớm duy nhất cảnh báo <em>trước</em> khi p99 và lỗi vọt lên. Trong khi đó, chỉ số hệ thống (RED + USE) chỉ trả lời máy chủ còn sống hay không, KHÔNG trả lời sản phẩm còn dùng được hay không — khi frontend deploy nhầm URL đăng nhập, chỉ counter nghiệp vụ (<code>logins_total</code>) mới nhận ra. Đồng thời, mở toang <code>/metrics</code> ra Internet (hoặc chỉ tin <code>allow 172.16.0.0/12</code> trên cổng Docker đã publish) là tự phát bản kê khai hệ thống ra ngoài.</p>
<p>Chạy bản khởi đầu trước để chẩn đoán cả bốn lỗ hổng:</p>
<pre><code class="language-bash">node 05-golden-signals-and-exposure.mjs</code></pre>
<div class="out">=== TASK 5: GOLDEN SIGNALS, SILENT BUSINESS OUTAGE &amp; /METRICS SECURITY ===
  [saturation leads] levels=["ok","ok","ok","ok"] warnAtMin=null critAtMin=null (p99 still 31ms at min 3, jumps to 840ms at min 4) ok=false
  [business counter] normal=false sundayQuiet=false brokenLoginDeploy=false (system_metrics_green)
  [/metrics guard] public=200 dockerGwNoToken=200 dockerGwWithToken=200 internalProm=200 ok=false
  [configs/nginx-metrics.conf] audit=FAIL details={"hasMetricsBlock":true,"blocksPublic":false,"noLeakyAllowOnly":true,"accessLogOff":false}
TASK 5 AUDIT : FAIL</div>
<p>Hãy đọc kỹ bản chẩn đoán vừa in: (a) bể kết nối DB đã dùng 19/20 ở phút 3 và cạn sạch 20/20 ở phút 4 nhưng hàm bão hoà vẫn trả <code>&quot;ok&quot;</code> cả bốn phút; (b) <code>brokenLoginDeploy</code> vẫn <code>false</code> dù lượt đăng nhập bằng 0; (c) <code>/metrics</code> trả <code>200</code> cho <em>tất cả mọi người</em> — kể cả Internet công khai (<code>203.0.113.55</code>) lẫn lưu lượng không xác thực đi qua gateway cầu nối Docker (<code>172.25.0.1</code>).</p>
<p><strong>Việc cần sửa:</strong></p>
<ol>
  <li><strong>Chỉ báo sớm Độ bão hoà (<code>lib/metrics-core.mjs</code> → <code>evaluatePoolSaturation(inUse, idle, warnRatio = 0.85)</code>):</strong> Tính <code>total = inUse + idle</code> và <code>utilizationPct = total &gt; 0 ? (inUse / total) * 100 : 0</code> từ gauge <code>db_pool_connections</code>. Trả về <code>{ utilizationPct, saturated, level }</code> trong đó <code>level</code> là <code>&#39;critical&#39;</code> (<code>saturated: true</code>) khi <code>idle === 0</code> (bể cạn sạch, truy vấn bắt đầu xếp hàng), <code>&#39;warn&#39;</code> (<code>saturated: true</code>) khi <code>utilizationPct &gt;= warnRatio * 100</code> (cảnh báo ngay ở phút 3 khi p99 mới 31 ms!), và <code>&#39;ok&#39;</code> (<code>saturated: false</code>) trong các trường hợp còn lại.</li>
  <li><strong>Phát hiện sự cố nghiệp vụ thầm lặng (<code>lib/metrics-core.mjs</code> → <code>detectSilentBusinessOutage</code>):</strong> Giữ điều kiện <code>currentErrorRate &gt; 0.05</code>, đồng thời thêm chốt counter nghiệp vụ — nếu lưu lượng tụt mạnh (<code>currentRps &lt; baselineRps * 0.3</code>) <strong>và</strong> <code>currentLoginsPerMin &lt; minExpectedLoginsPerMin</code> thì trả về <code>{ alert: true, reason: &#39;business_counter_flat_zero&#39; }</code>. Chú ý một ngày Chủ nhật vắng bình thường (<code>currentRps=12</code>, <code>currentLoginsPerMin=7</code>) sẽ <strong>không</strong> báo giả!</li>
  <li><strong>Chốt bảo vệ <code>/metrics</code> (<code>lib/metrics-core.mjs</code> → <code>metricsEndpointGuard</code>):</strong> Chẩn đoán ai được phép và ai bị chặn vào <code>/metrics</code>, rồi cài đặt để đạt đúng bảng ca dưới đây (để ý <code>172.25.0.1</code> nằm lọt bên trong dải <code>172.16.0.0/12</code> — hãy tự suy nghĩ thứ tự kiểm tra trước khi mở Gợi ý 1 &amp; 2!):
    <table>
      <thead>
        <tr><th>Nguồn gọi / IP</th><th>Header <code>Authorization</code></th><th>Mã HTTP mong đợi</th><th>Lý do</th></tr>
      </thead>
      <tbody>
        <tr><td>Internet công khai (<code>203.0.113.55</code>)</td><td>Không có / sai</td><td><code>403</code> (<code>Forbidden</code>)</td><td>Tuyệt đối không mở chỉ số nội bộ ra ngoài Internet</td></tr>
        <tr><td>Gateway cầu nối Docker (<code>172.25.0.1</code> trong <code>publishedGatewayIps</code>)</td><td>Không có / sai</td><td><code>401</code> (<code>Unauthorized: docker gateway requires token</code>)</td><td>Bịt lỗ hổng cổng publish đo ngày 12/11/2026 dù IP nằm trong <code>172.16.0.0/12</code></td></tr>
        <tr><td>Gateway cầu nối Docker (<code>172.25.0.1</code>)</td><td><code>Bearer &lt;requiredToken&gt;</code></td><td><code>200</code> (văn bản Prometheus 0.0.4)</td><td>Có Bearer token hợp lệ khi buộc phải đi qua cổng gateway</td></tr>
        <tr><td>Prometheus nội bộ (<code>172.25.0.9</code>, không phải gateway trong <code>172.16.0.0/12</code>) hoặc <code>127.0.0.1</code></td><td>Không bắt buộc</td><td><code>200</code> (văn bản Prometheus 0.0.4)</td><td>Quét thẳng trên mạng Docker nội bộ không publish ra máy chủ</td></tr>
      </tbody>
    </table>
  </li>
  <li><strong>Khoá reverse proxy (<code>configs/nginx-metrics.conf</code>):</strong> Chặn hẳn <code>location = /metrics</code> trên cổng công khai (không dùng <code>proxy_pass</code>, không dựa vào <code>allow 172.16.0.0/12;</code> đơn lẻ) và tắt access log cho <code>/metrics</code> để chu kỳ quét 15 giây không xả 5.760 dòng log rác mỗi ngày.</li>
</ol>
<p>Chạy script kiểm thử:</p>
<pre><code class="language-bash">node 05-golden-signals-and-exposure.mjs</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">=== TASK 5: GOLDEN SIGNALS, SILENT BUSINESS OUTAGE &amp; /METRICS SECURITY ===
  [saturation leads] levels=["ok","ok","warn","critical"] warnAtMin=3 critAtMin=4 (p99 still 31ms at min 3, jumps to 840ms at min 4) ok=true
  [business counter] normal=false sundayQuiet=false brokenLoginDeploy=true (business_counter_flat_zero)
  [/metrics guard] public=403 dockerGwNoToken=401 dockerGwWithToken=200 internalProm=200 ok=true
  [configs/nginx-metrics.conf] audit=OK details={"hasMetricsBlock":true,"blocksPublic":true,"noLeakyAllowOnly":true,"accessLogOff":true}
TASK 5 AUDIT : PASS</div>
<p><strong>Đạt khi:</strong> <code>05-golden-signals-and-exposure.mjs</code> in <code>levels=["ok","ok","warn","critical"] warnAtMin=3 critAtMin=4 ok=true</code>, <code>brokenLoginDeploy=true</code> (trong khi <code>sundayQuiet=false</code>), <code>public=403 dockerGwNoToken=401 dockerGwWithToken=200 internalProm=200</code>, <code>configs/nginx-metrics.conf audit=OK</code> và <code>TASK 5 AUDIT : PASS</code>.</p>

<h4>Nhiệm vụ 6 — Kiểm toán tải LabFlow, viết PromQL và tự <code>curl</code> server <code>/metrics</code> thật</h4>
<p><strong>Vì sao làm bước này (Tổng hợp Chương 4):</strong> Ghép trọn bộ lõi chỉ số lên tải 1.000 request của LabFlow (7 chỉ số cốt lõi HTTP RED, Postgres USE, phụ thuộc ngoài, lỗi và counter nghiệp vụ trong danh mục 12 chỉ số của Bài 4.5 — các chỉ số USE runtime của Node như độ trễ vòng lặp sự kiện và GC sẽ tiếp nối ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Chương 5</a>), tự viết PromQL cùng lập luận thiết kế trong <code>phan-tich-chi-so.md</code>, rồi bật một server <code>node:http</code> thật trên <code>127.0.0.1:19541</code> để tự tay <code>curl /metrics</code>.</p>
<p><strong>Phần A — Chạy tải tổng hợp và hoàn thiện <code>phan-tich-chi-so.md</code>:</strong> Chạy bản khởi đầu trước để thấy số chuỗi bùng lên tới <code>12.791</code> chỉ với 1.000 request:</p>
<pre><code class="language-bash">node 06-metrics-audit-and-promql.mjs</code></pre>
<div class="out">=== TASK 6: END-TO-END LABFLOW /METRICS SCRAPE &amp; PROMQL AUDIT ===
  [live scrape] status=200 totalSeries=12791 notes_p50=0.0ms notes_p99=0.0ms err503=5/1000 (0.50%)
  [scrape checks] {"status200":true,"hasAllTypes":false,"noCardinalityLeak":false,"boundedSeries":false,"tailVisible":false}
  [phan-tich-chi-so.md] audit=FAIL details={"noTodo":false,"trafficPromQL":false,"errorRatioPromQL":false,"p50PromQL":false,"p99PromQL":false,"ratioPromQL":false,"summaryReason":false,"cardinalityMath":false,"cpuReason":false,"dockerLeakReason":false}
TASK 6 AUDIT : FAIL</div>
<p>Mở <code>phan-tich-chi-so.md</code> và thay mọi chỗ <code>TODO</code> bằng câu PromQL cùng lập luận bạn tự viết từ Nhiệm vụ 1–5 (chỉ mở Gợi ý 3 khi thật sự quên cú pháp PromQL):</p>
<ul>
  <li><code>promql_traffic_rate</code>: tổng tốc độ request HTTP mỗi giây trên toàn bộ các pod trong cửa sổ 5 phút (từ <code>http_requests_total</code>).</li>
  <li><code>promql_error_ratio</code>: tỉ lệ lỗi HTTP <code>5xx</code> trên tổng số request trong cửa sổ 5 phút (không phụ thuộc lưu lượng lớn hay nhỏ).</li>
  <li><code>promql_p50_latency</code> và <code>promql_p99_latency</code>: độ trễ trung vị (<code>0.50</code>) và phân vị 99 (<code>0.99</code>) của cả đội từ <code>http_request_duration_seconds_bucket</code> trong 5 phút — nhớ gộp ô giữa các pod theo <code>le</code> <em>trước</em> khi tính phân vị!</li>
  <li><code>promql_p99_p50_ratio</code>: tỉ số khuếch đại đuôi lấy <code>p99</code> chia <code>p50</code> của toàn đội.</li>
  <li><strong>Bốn dòng lập luận thiết kế (script chấm theo độ dài tối thiểu + từ khoá cốt lõi, chấp nhận cả tiếng Việt lẫn tiếng Anh):</strong>
    <ul>
      <li><code>why_summary_fails_aggregation</code> (&gt;= 25 ký tự): giải thích vì sao phân vị của Summary tính trong từng tiến trình/container không cộng hay lấy trung bình được (từ khoá nhận diện: <code>tiến trình</code> / <code>thực thể</code> / <code>pod</code> / <code>container</code> / <code>gộp</code> / <code>trung bình</code> / <code>phân vị</code> / <code>aggregate</code> / <code>average</code>).</li>
      <li><code>cardinality_product_example</code> (&gt;= 20 ký tự): viết phép nhân chiều nhãn kèm số chuỗi hoặc dung lượng RAM sinh ra (từ khoá nhận diện: dấu nhân <code>*</code>/<code>×</code>/<code>x</code> hoặc chữ <code>nhân</code>, đi cùng <code>224</code> / <code>2.240</code> / <code>2,240</code> / <code>chuỗi</code> / <code>series</code> / <code>MB</code> / <code>GB</code>).</li>
      <li><code>why_cpu_percent_misleads_node</code> (&gt;= 25 ký tự): giải thích vì sao Node.js chạy đơn luồng nên kín 100% một nhân trên máy 8 nhân chỉ hiện 12,5% CPU và cần độ trễ vòng lặp sự kiện ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Bài 5.1</a> (từ khoá nhận diện: <code>một luồng</code> / <code>1 nhân</code> / <code>single</code> / <code>vòng lặp</code> / <code>event loop</code> / <code>12,5</code> / <code>12.5</code>).</li>
      <li><code>why_allow_docker_cidr_leaks</code> (&gt;= 25 ký tự): giải thích vì sao lưu lượng từ máy chủ qua cổng Docker publish mang IP gateway cầu nối (<code>172.25.0.1</code>) và cần mạng nội bộ không publish hoặc xác thực token (từ khoá nhận diện: <code>gateway</code> / <code>172.25.0.1</code> / <code>publish</code> / <code>công khai</code> / <code>cầu nối</code> / <code>bridge</code> / <code>token</code> / <code>xác thực</code> / <code>auth</code>).</li>
    </ul>
  </li>
</ul>
<p>Chạy script kiểm thử Phần A:</p>
<pre><code class="language-bash">node 06-metrics-audit-and-promql.mjs</code></pre>
<p><strong>Output mong đợi (Phần A):</strong></p>
<div class="out">=== TASK 6: END-TO-END LABFLOW /METRICS SCRAPE &amp; PROMQL AUDIT ===
  [live scrape] status=200 totalSeries=87 notes_p50=18.5ms notes_p99=1125.0ms err503=5/1000 (0.50%)
  [scrape checks] {"status200":true,"hasAllTypes":true,"noCardinalityLeak":true,"boundedSeries":true,"tailVisible":true}
  [phan-tich-chi-so.md] audit=OK details={"noTodo":true,"trafficPromQL":true,"errorRatioPromQL":true,"p50PromQL":true,"p99PromQL":true,"ratioPromQL":true,"summaryReason":true,"cardinalityMath":true,"cpuReason":true,"dockerLeakReason":true}
TASK 6 AUDIT : PASS</div>
<p><strong>Phần B — Bật server <code>node:http</code> thật phơi <code>/metrics</code> trên cổng 19541 và tự <code>curl</code> (tự tắt sau 3 giây):</strong> Tệp <code>serve-metrics.mjs</code> trong bộ khởi đầu lắp chính <code>Registry</code>, <code>createHttpMetricsMiddleware</code> và <code>metricsEndpointGuard</code> của bạn vào một server HTTP thật tại <code>127.0.0.1:19541</code> (coi <code>127.0.0.1</code> như gateway cổng publish tại máy cá nhân để bạn kiểm được cả mã <code>401</code> lẫn <code>200</code> bằng <code>curl</code>, rồi tự đóng sạch sau 3 giây). Chạy trọn khối lệnh sau:</p>
<pre><code class="language-bash">SCRAPE_TOKEN=labflow-prom-scrape-secret
AUTO_CLOSE_MS=3000 node serve-metrics.mjs &amp;
sleep 0.4
curl -s http://127.0.0.1:19541/api/v1/notes/note_42; echo
curl -s http://127.0.0.1:19541/api/v1/notes/note_99; echo
curl -s http://127.0.0.1:19541/wp-admin; echo
curl -s -o /dev/null -w "HTTP %{http_code}&#92;n" http://127.0.0.1:19541/metrics
curl -s -i -H "Authorization: Bearer $SCRAPE_TOKEN" http://127.0.0.1:19541/metrics | grep -E '^(HTTP/|content-type:|# HELP|# TYPE|http_requests_total|db_pool_connections|http_request_duration_seconds_(count|bucket.*le="&#92;+Inf"))'
wait</code></pre>
<p><strong>Output mong đợi (Phần B — quét HTTP thật trên máy):</strong></p>
<div class="out">{"ok":true,"noteId":"note_42"}
{"ok":true,"noteId":"note_99"}
{"error":"not_found"}
HTTP 401
HTTP/1.1 200 OK
content-type: text/plain; version=0.0.4; charset=utf-8
# HELP http_requests_total HTTP requests handled by LabFlow
# TYPE http_requests_total counter
http_requests_total{method="GET",route="/api/v1/notes/:id",code="200"} 2
http_requests_total{method="GET",route="unmatched",code="404"} 1
# HELP http_request_duration_seconds HTTP request duration in seconds
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{method="GET",route="/api/v1/notes/:id",le="+Inf"} 2
http_request_duration_seconds_count{method="GET",route="/api/v1/notes/:id"} 2
http_request_duration_seconds_bucket{method="GET",route="unmatched",le="+Inf"} 1
http_request_duration_seconds_count{method="GET",route="unmatched"} 1
# HELP db_pool_connections Postgres connection pool state
# TYPE db_pool_connections gauge
db_pool_connections{state="in_use"} 5
db_pool_connections{state="idle"} 15
LabFlow live /metrics server listening on http://127.0.0.1:19541 (auto-closing in 3s)
Server closed cleanly.</div>
<p>Hãy nhìn phản hồi HTTP thật vừa nhận: hai ID ghi chú (<code>note_42</code>, <code>note_99</code>) gộp gọn về đúng một chuỗi có chặn (<code>count = 2</code>), lượt bot <code>/wp-admin</code> gom về <code>route=&quot;unmatched&quot;,code=&quot;404&quot;</code>, quét thiếu token nhận <code>HTTP 401</code>, quét có Bearer token trả văn bản Prometheus 0.0.4 chuẩn, và chính lượt gọi <code>/metrics</code> không hề lọt vào <code>http_requests_total</code>!</p>
<p><em>Đối chiếu sang sản xuất (chỉ để tham khảo — bước này không chạy trên máy soạn vì làn thuần Node không cài <code>prom-client</code>):</em> mọi quy ước Counter, Histogram, mảng ô bạn đã chỉnh và khuôn mẫu route vừa tự cài ánh xạ 1-đổi-1 sang <code>prom-client</code> trong ứng dụng Express thật:</p>
<pre><code class="language-typescript">// Production equivalent with prom-client (reference only — not run on authoring machine)
// import { Counter, Histogram, register } from 'prom-client';
// const httpRequests = new Counter({
//   name: 'http_requests_total',
//   help: 'HTTP requests handled',
//   labelNames: ['method', 'route', 'code'] as const,
// });
// const httpDuration = new Histogram({
//   name: 'http_request_duration_seconds',
//   help: 'HTTP request duration in seconds',
//   labelNames: ['method', 'route'] as const,
//   buckets: LABFLOW_TUNED_BUCKETS, // your 14–20 data-driven buckets from Task 3
// });</code></pre>
<p><strong>Đạt khi:</strong> <code>06-metrics-audit-and-promql.mjs</code> báo <code>totalSeries=87</code> (giảm từ <code>12791</code>!), <code>noCardinalityLeak: true</code>, <code>tailVisible: true</code>, <code>phan-tich-chi-so.md audit=OK</code>, <code>TASK 6 AUDIT : PASS</code>, VÀ lượt <code>curl</code> thật tới <code>127.0.0.1:19541/metrics</code> trả <code>401</code> khi thiếu token và <code>200</code> chuẩn Prometheus 0.0.4 khi có Bearer token.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Lấy trung bình phân vị giữa nhiều container hoặc qua nhiều khung thời gian cho ra một đường đồ thị mượt mà nhưng sai hoàn toàn.</strong> Cả <code>avg(p99_podA, p99_podB)</code> lẫn việc Grafana lấy trung bình các p99 theo giờ khi thu tầm nhìn 7 ngày đều KHÔNG phải p99 thật. Ở Nhiệm vụ 1, trung bình pod A (<code>29,8 ms</code>) và pod B (<code>1191,2 ms</code>) ra <code>610,5 ms</code> trong khi p99 thật của cả đội là <code>1115,6 ms</code>; ở Nhiệm vụ 2, trung bình 24 con số p99 theo giờ làm một sự cố <code>964,6 ms</code> teo còn <code>81,3 ms</code>. Luôn lưu ô Histogram tích luỹ, gộp ô trước (<code>sum by (le) (rate(..._bucket[$__rate_interval]))</code>) rồi mới gọi <code>histogram_quantile</code> sau cùng.</p>
</div>
<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Chỉ viết <code>allow 172.16.0.0/12; deny all;</code> trên cổng Docker đã publish vẫn làm LỌT <code>/metrics</code>.</strong> Phép đo thật ngày 12/11/2026 ở Bài 4.5 cho thấy request đi từ chính máy chủ qua cổng publish vào mạng cầu nối Docker mang IP nguồn <code>172.25.0.1</code> (gateway cầu nối), khớp luôn <code>172.16.0.0/12</code> và nhận <code>200 OK</code>. Đừng publish cổng phục vụ <code>/metrics</code> ra máy chủ (để Prometheus quét nội bộ trong mạng Docker), hoặc bắt buộc xác thực Bearer token — và luôn kiểm từ ngoài bằng <code>curl -s -o /dev/null -w &quot;%{http_code}&quot; https://ten-mien-cua-ban/metrics</code> (phải trả <code>403</code>/<code>404</code>, tuyệt đối không trả <code>200</code>).</p>
</div>
<ul>
  <li><strong>Triệu chứng:</strong> Đồ thị tốc độ của Counter bỗng mọc gai dương bất thường đúng lúc lưu lượng đi ngang hoặc giảm.<br><strong>Nguyên nhân:</strong> Đem đại lượng lên xuống được (như số người dùng đang online hay số kết nối mở) khai thành <code>Counter</code> thay vì <code>Gauge</code>, nên mỗi nhát trừ lùi bị <code>rate()</code> đọc nhầm thành một lần khởi động lại (Nhiệm vụ 1 cho thấy <code>100 → 99 → 98</code> tạo gai giả <code>6,57/giây</code>).<br><strong>Cách sửa:</strong> Chặn chặt <code>delta &gt;= 0</code> trên Counter và dùng <code>Gauge</code> cho mọi ảnh chụp mức tức thời.</li>
  <li><strong>Triệu chứng:</strong> <code>p95</code> từ Histogram lệch 40–70% so với log gốc dù số đếm vẫn nhảy đều.<br><strong>Nguyên nhân:</strong> Hoặc ghi ô không tích luỹ (quên cộng vào các ô <code>le</code> cao hơn), hoặc bộ 11 ô mặc định quá thưa ở vùng dữ liệu thật (ví dụ khoảng <code>0.025</code>–<code>0.05</code> rộng tới 25 ms vắt ngang đúng p95 = 27,6 ms).<br><strong>Cách sửa:</strong> Luôn cộng vào mọi ô thoả <code>val &lt;= le</code> cộng <code>+Inf</code>, đo log thật một lần rồi đặt ô dày quanh p50/p95/p99/p99.9 kèm khoảng trống phía trên.</li>
  <li><strong>Triệu chứng:</strong> RAM của Prometheus leo dần mỗi ngày rồi chết OOM lặp vòng trong lúc phát lại WAL.<br><strong>Nguyên nhân:</strong> Nhãn vô hạn như <code>req.path</code> (kèm URL 404 từ bot), <code>userId</code> hay thông điệp <code>err.message</code> thô đã nhân số chuỗi lên hàng triệu.<br><strong>Cách sửa:</strong> Hỏi &quot;tối đa có bao nhiêu giá trị phân biệt và cái gì chặn nó?&quot; trước khi thêm bất kỳ nhãn nào; luôn dùng <code>req.route?.path ?? &#39;unmatched&#39;</code>, gom lỗi vào enum <code>kind</code> nhỏ và để chi tiết từng người dùng trong log hoặc trace.</li>
  <li><strong>Triệu chứng:</strong> Bản deploy chỉ sửa mảng <code>buckets</code> của histogram, không đụng mã nghiệp vụ, mà đồ thị p95 đột ngột cong gập ngay lúc deploy.<br><strong>Nguyên nhân:</strong> Nhãn <code>le</code> là một phần danh tính chuỗi; chuỗi cũ dừng lại còn chuỗi mới đếm từ 0 nên cửa sổ vắt ngang lần deploy bị nội suy trên hai bộ biên khác nhau (Nhiệm vụ 3 đã cho thấy cùng lưu lượng 12–27 ms bị nhảy từ <code>40,0 ms</code> xuống <code>29,0 ms</code>).<br><strong>Cách sửa:</strong> Chỉ đổi ô khi có chủ ý, ghi ngày đổi cạnh ngưỡng cảnh báo và không so sánh đồ thị phân vị vắt qua ranh giới đó.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm từng nhiệm vụ trước. Chỉ mở từng bậc gợi ý một khi thật sự bị kẹt.</p>
<details>
  <summary>Gợi ý 1 — Hướng nghĩ và chỗ cần sửa (Nhiệm vụ 1–6)</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Ô histogram <code>le=&quot;0.1&quot;</code> nghĩa là &quot;mọi mẫu <code>&lt;= 0.1</code>&quot;, KHÔNG phải &quot;chỉ nằm giữa 0.05 và 0.1&quot;. Bỏ <code>break</code> và cộng thêm vào <code>entry.counts[this.buckets.length]</code> là thành tích luỹ. Trong <code>computeRate</code>, duyệt <code>i = 1..n-1</code> rồi cộng <code>curr &gt;= prev ? curr - prev : curr</code>.</li>
    <li><strong>Nhiệm vụ 2 &amp; 3:</strong> Luôn sắp xếp trên một <em>bản sao</em> của mảng trong <code>summarizeDistribution</code>. Với <code>histogramQuantile</code>, hãy vẽ đoạn thẳng nối <code>(lowerBound, lowerCount)</code> với <code>(upperBound, upperCount)</code> rồi tìm hoành độ khi tung độ chạm <code>q * total</code>.</li>
    <li><strong>Nhiệm vụ 4 &amp; 5:</strong> Đừng bao giờ tin <code>req.path</code> hay <code>err.message</code> thô làm nhãn. Trong <code>evaluatePoolSaturation</code>, kiểm tra <code>idle === 0</code> (<code>critical</code>) trước rồi mới kiểm tra <code>utilizationPct &gt;= warnRatio * 100</code> (<code>warn</code>). Trong <code>metricsEndpointGuard</code>, nhớ kiểm tra IP gateway Docker <em>trước khi</em> cho qua theo dải nội bộ <code>172.16.0.0/12</code>!</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 2 — Công thức chính xác, cách chia vùng ô và thứ tự kiểm tra chốt bảo vệ</summary>
  <ul>
    <li><strong>Nội suy <code>histogramQuantile</code>:</strong> <code>const rank = q * total;</code> tìm <code>idx</code> đầu tiên thoả <code>buckets[idx].count &gt;= rank</code>. Nếu <code>idx === buckets.length - 1</code> (<code>+Inf</code>) thì trả về <code>buckets[idx - 1].le</code>. Ngược lại đặt <code>lowerBound = idx === 0 ? 0 : buckets[idx - 1].le</code>, <code>lowerCount = idx === 0 ? 0 : buckets[idx - 1].count</code> và trả về <code>lowerBound + (upperBound - lowerBound) * ((rank - lowerCount) / (upperCount - lowerCount))</code>.</li>
    <li><strong>Cách chia ngân sách 16 ô cho LabFlow mà không cần xem đáp án:</strong> dành ~6 biên dày phủ cụm nhanh (<code>5–30 ms</code>, bước ~5 ms), ~3 biên cầu thưa qua khoảng trống giữa (<code>50 ms</code>, <code>100 ms</code>, <code>300 ms</code>), ~5 biên dày phủ cụm chậm (<code>600–1400 ms</code>, bước ~200 ms) và 2 biên chừa khoảng trống phía trên (<code>2 s</code>, <code>5 s</code>).</li>
    <li><strong>Thứ tự nhánh kiểm tra trong <code>metricsEndpointGuard</code>:</strong> kiểm tra <code>hasValidToken = (authHeader === &#39;Bearer &#39; + requiredToken)</code> trước tiên. Tiếp theo kiểm tra <code>if (publishedGatewayIps.includes(ip) &amp;&amp; !hasValidToken)</code> → trả <code>401</code> <em>trước khi</em> xét <code>isInDocker172Range(ip)</code>! Chỉ sau khi loại trừ các IP gateway đã publish mới cho qua <code>127.0.0.1</code> hoặc mạng nội bộ <code>172.16.0.0/12</code>, còn lại trả <code>403</code>.</li>
    <li><strong>Phân loại 5 loại lỗi:</strong> đổi <code>errMessage</code> sang chữ thường rồi gom <code>etimedout/timeout/p1008/5432</code> → <code>db_timeout</code>; <code>validation/invalid/uuid</code> → <code>validation</code>; <code>502/503/504/upstream</code> → <code>upstream_5xx</code>; <code>jwt/unauthorized/token/auth</code> → <code>auth</code>; còn lại → <code>unknown</code>.</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 3 — Khung gần lời giải cho 16 ô, nginx và PromQL</summary>
  <p>Một mảng 16 ô tham khảo cho <code>LABFLOW_TUNED_BUCKETS</code> (đạt <code>maxErr = 6,3%</code>):</p>
  <pre><code class="language-javascript">export const LABFLOW_TUNED_BUCKETS = [
  0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.05, 0.1,
  0.3, 0.6, 0.8, 1.0, 1.2, 1.4, 2, 5,
];</code></pre>
  <p>Trong <code>configs/nginx-metrics.conf</code>, khoá kín khối proxy công khai:</p>
  <pre><code class="language-text">    location = /metrics {
        access_log off;
        return 403;
    }</code></pre>
  <p>Trong <code>phan-tich-chi-so.md</code>, dùng đúng mẫu PromQL của Bài 4.2 và 4.5:</p>
  <pre><code class="language-text">sum(rate(http_requests_total[5m]))
sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1: Counter đơn điệu, Gauge, Histogram tích luỹ, <code>computeRate</code> chịu reset và văn bản Prometheus 0.0.4</td><td>1.5</td><td><code>node 01-four-types-and-prom.mjs</code> in <code>TASK 1 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 2: Phân vị chính xác trên 100k mẫu, chứng minh pha loãng, bẫy lỗi nhanh 503 và gộp ô 24 giờ</td><td>1.5</td><td><code>node 02-average-lies-and-tail.mjs</code> in <code>TASK 2 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 3: Nội suy tuyến tính <code>histogramQuantile</code> chuẩn xác và tự chỉnh 14–20 ô từ dữ liệu đo kéo <code>maxErr &lt; 10%</code></td><td>2</td><td><code>node 03-histogram-buckets.mjs</code> in <code>TASK 3 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 4: Chẩn đoán nhãn gây nổ + sửa (<code>req.route?.path ?? &#39;unmatched&#39;</code>, bỏ <code>userId</code>, 5 loại lỗi <code>kind</code>, top-N + <code>other</code>)</td><td>2</td><td><code>node 04-cardinality-explosion.mjs</code> in <code>TASK 4 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 5: Cảnh báo sớm bão hoà bể DB, bắt lỗi tụt đăng nhập thầm lặng, chặn gateway Docker <code>172.25.0.1</code> không token và khoá <code>nginx-metrics.conf</code></td><td>1.5</td><td><code>node 05-golden-signals-and-exposure.mjs</code> in <code>TASK 5 AUDIT : PASS</code></td></tr>
    <tr><td>Nhiệm vụ 6: Quét tải 1.000 request gọn chuỗi, hoàn thiện <code>phan-tich-chi-so.md</code> và <code>curl</code> server HTTP thật ở <code>127.0.0.1:19541/metrics</code></td><td>1.5</td><td><code>node 06-metrics-audit-and-promql.mjs</code> in <code>PASS</code> + <code>curl</code> thật trả <code>401</code>/<code>200</code></td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả sáu script kiểm thử gốc báo đậu + kiểm <code>/metrics</code> thật đạt</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <h4>1. Tệp <code>configs/nginx-metrics.conf</code> đã khoá</h4>
  <pre><code class="language-text"># LabFlow nginx config for /metrics (FIXED for Task 5)
# 1. Public reverse proxy blocks /metrics outright with return 403
# 2. access_log off; avoids 5,760 noisy scrape lines/day at 15s intervals
# 3. Prometheus scrapes labflow_backend:3001/metrics directly on an internal
#    non-published Docker network (never publish /metrics port to host; require
#    bearer token if a gateway hop is unavoidable)
server {
    listen 80;
    server_name labflow.local;

    location /api/ {
        proxy_pass http://labflow_backend:3001;
        proxy_set_header Host $host;
    }

    location = /metrics {
        access_log off;
        return 403;
    }
}</code></pre>
  <h4>2. Tệp <code>lib/metrics-core.mjs</code> hoàn chỉnh</h4>
  <pre><code class="language-javascript">// LabFlow pure-Node metrics engine &amp; instrumentation (Reference Solution — Tasks 1–6)
import { EventEmitter } from 'node:events';

export const DEFAULT_PROM_BUCKETS = [
  0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10,
];

// Measured from LabFlow bimodal latency: fast cluster 8–28 ms, slow cluster 700–1300 ms.
// Dense around p50/p95 and p99/p99.9, with headroom up to 5s (16 buckets &lt;= 20 ceiling).
export const LABFLOW_TUNED_BUCKETS = [
  0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.05, 0.1,
  0.3, 0.6, 0.8, 1.0, 1.2, 1.4, 2, 5,
];

export function escapeLabelValue(val) {
  return String(val)
    .replace(/&#92;&#92;/g, '&#92;&#92;&#92;&#92;')
    .replace(/&#92;n/g, '&#92;&#92;n')
    .replace(/"/g, '&#92;&#92;"');
}

export function formatLabels(labelNames, labels, extra = null) {
  const parts = [];
  for (const k of labelNames) {
    if (labels &amp;&amp; labels[k] !== undefined) {
      parts.push(k + '="' + escapeLabelValue(labels[k]) + '"');
    }
  }
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      parts.push(k + '="' + escapeLabelValue(v) + '"');
    }
  }
  return parts.length &gt; 0 ? '{' + parts.join(',') + '}' : '';
}

function seriesKey(labelNames, labels) {
  return labelNames.map((k) =&gt; k + '=' + String(labels?.[k] ?? '')).join('|');
}

// ============================================================
// Task 1: Four metric types &amp; Prometheus text exposition
// ============================================================
export class Counter {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'counter';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.values = new Map();
    this.labelStore = new Map();
  }

  inc(labels = {}, delta = 1) {
    if (typeof delta !== 'number' || Number.isNaN(delta) || delta &lt; 0) {
      throw new RangeError('Counter cannot be decremented (use Gauge instead)');
    }
    const key = seriesKey(this.labelNames, labels);
    if (!this.labelStore.has(key)) this.labelStore.set(key, { ...labels });
    this.values.set(key, (this.values.get(key) ?? 0) + delta);
  }

  get(labels = {}) {
    return this.values.get(seriesKey(this.labelNames, labels)) ?? 0;
  }

  seriesCount() {
    return this.values.size;
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' counter',
    ];
    for (const [key, val] of this.values.entries()) {
      const lbl = formatLabels(this.labelNames, this.labelStore.get(key));
      lines.push(this.name + lbl + ' ' + val);
    }
    return lines;
  }
}

export class Gauge {
  constructor({ name, help, labelNames = [] }) {
    this.type = 'gauge';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.values = new Map();
    this.labelStore = new Map();
  }

  set(labels = {}, value = 0) {
    const key = seriesKey(this.labelNames, labels);
    if (!this.labelStore.has(key)) this.labelStore.set(key, { ...labels });
    this.values.set(key, value);
  }

  inc(labels = {}, delta = 1) {
    this.set(labels, this.get(labels) + delta);
  }

  dec(labels = {}, delta = 1) {
    this.set(labels, this.get(labels) - delta);
  }

  get(labels = {}) {
    return this.values.get(seriesKey(this.labelNames, labels)) ?? 0;
  }

  seriesCount() {
    return this.values.size;
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' gauge',
    ];
    for (const [key, val] of this.values.entries()) {
      const lbl = formatLabels(this.labelNames, this.labelStore.get(key));
      lines.push(this.name + lbl + ' ' + val);
    }
    return lines;
  }
}

export class Histogram {
  constructor({ name, help, labelNames = [], buckets = DEFAULT_PROM_BUCKETS }) {
    this.type = 'histogram';
    this.name = name;
    this.help = help;
    this.labelNames = [...labelNames];
    this.buckets = [...buckets].sort((a, b) =&gt; a - b);
    this.store = new Map();
    this.labelStore = new Map();
  }

  _ensure(labels) {
    const key = seriesKey(this.labelNames, labels);
    let entry = this.store.get(key);
    if (!entry) {
      entry = {
        counts: new Array(this.buckets.length + 1).fill(0), // last slot = +Inf
        sum: 0,
        count: 0,
      };
      this.store.set(key, entry);
      this.labelStore.set(key, { ...labels });
    }
    return entry;
  }

  observe(labels = {}, valueSeconds = 0) {
    const entry = this._ensure(labels);
    // Prometheus histogram buckets are cumulative: increment EVERY bucket with valueSeconds &lt;= le
    for (let i = 0; i &lt; this.buckets.length; i++) {
      if (valueSeconds &lt;= this.buckets[i]) {
        entry.counts[i] += 1;
      }
    }
    entry.counts[this.buckets.length] += 1; // +Inf always increments
    entry.sum += valueSeconds;
    entry.count += 1;
  }

  startTimer(baseLabels = {}) {
    const startNs = process.hrtime.bigint();
    return (extraLabels = {}) =&gt; {
      const elapsedSec = Number(process.hrtime.bigint() - startNs) / 1e9;
      this.observe({ ...baseLabels, ...extraLabels }, elapsedSec);
      return elapsedSec;
    };
  }

  getBuckets(labels = {}) {
    const entry = this.store.get(seriesKey(this.labelNames, labels));
    if (!entry) return [];
    const out = this.buckets.map((le, i) =&gt; ({ le, count: entry.counts[i] }));
    out.push({ le: Infinity, count: entry.counts[this.buckets.length] });
    return out;
  }

  seriesCount() {
    return this.store.size * (this.buckets.length + 3);
  }

  toPrometheusLines() {
    const lines = [
      '# HELP ' + this.name + ' ' + this.help,
      '# TYPE ' + this.name + ' histogram',
    ];
    for (const [key, entry] of this.store.entries()) {
      const lblObj = this.labelStore.get(key);
      for (let i = 0; i &lt; this.buckets.length; i++) {
        const lbl = formatLabels(this.labelNames, lblObj, { le: String(this.buckets[i]) });
        lines.push(this.name + '_bucket' + lbl + ' ' + entry.counts[i]);
      }
      const infLbl = formatLabels(this.labelNames, lblObj, { le: '+Inf' });
      lines.push(this.name + '_bucket' + infLbl + ' ' + entry.counts[this.buckets.length]);
      const baseLbl = formatLabels(this.labelNames, lblObj);
      lines.push(this.name + '_sum' + baseLbl + ' ' + Number(entry.sum.toFixed(6)));
      lines.push(this.name + '_count' + baseLbl + ' ' + entry.count);
    }
    return lines;
  }
}

export class Registry {
  constructor() {
    this.contentType = 'text/plain; version=0.0.4; charset=utf-8';
    this.items = [];
  }

  register(metric) {
    this.items.push(metric);
    return metric;
  }

  totalSeries() {
    return this.items.reduce((acc, m) =&gt; acc + m.seriesCount(), 0);
  }

  metrics() {
    return this.items.map((m) =&gt; m.toPrometheusLines().join('&#92;n')).join('&#92;n&#92;n') + '&#92;n';
  }
}

export function computeRate(samples) {
  if (!samples || samples.length &lt; 2) return 0;
  let totalIncrease = 0;
  for (let i = 1; i &lt; samples.length; i++) {
    const prev = samples[i - 1].value;
    const curr = samples[i].value;
    // Counter reset detection: if curr &lt; prev, process restarted -&gt; count curr from 0
    totalIncrease += curr &gt;= prev ? curr - prev : curr;
  }
  const dt = samples[samples.length - 1].tSec - samples[0].tSec;
  return dt &gt; 0 ? totalIncrease / dt : 0;
}

export function mergeHistogramBuckets(bucketLists) {
  if (!bucketLists || bucketLists.length === 0) return [];
  const base = bucketLists[0];
  return base.map((b, idx) =&gt; ({
    le: b.le,
    count: bucketLists.reduce((acc, list) =&gt; acc + (list[idx]?.count ?? 0), 0),
  }));
}

// ============================================================
// Task 2: Bimodal latency distribution &amp; bucket-first aggregation
// ============================================================
export function mulberry32(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

export function generateBimodalLatenciesMs(n = 100_000, seed = 42026) {
  const rand = mulberry32(seed);
  const lat = new Float64Array(n);
  for (let i = 0; i &lt; n; i++) {
    lat[i] = rand() &lt; 0.97 ? 8 + rand() * 20 : 700 + rand() * 600;
  }
  return lat;
}

export function summarizeDistribution(latenciesMs, sloThresholdMs = 200) {
  const n = latenciesMs.length;
  if (n === 0) {
    return {
      n: 0, mean: 0, p50: 0, p90: 0, p95: 0, p99: 0, p999: 0, max: 0,
      ratioP99P50: 0, overThresholdCount: 0, overThresholdPct: 0,
    };
  }
  const sorted = Float64Array.from(latenciesMs).sort();
  let sum = 0;
  let overThresholdCount = 0;
  for (let i = 0; i &lt; n; i++) {
    sum += sorted[i];
    if (sorted[i] &gt; sloThresholdMs) overThresholdCount++;
  }
  const q = (p) =&gt; sorted[Math.min(n - 1, Math.floor(n * p))];
  const p50 = q(0.50);
  const p90 = q(0.90);
  const p95 = q(0.95);
  const p99 = q(0.99);
  const p999 = q(0.999);
  const max = sorted[n - 1];
  return {
    n,
    mean: sum / n,
    p50,
    p90,
    p95,
    p99,
    p999,
    max,
    ratioP99P50: p50 &gt; 0 ? p99 / p50 : 0,
    overThresholdCount,
    overThresholdPct: (overThresholdCount / n) * 100,
  };
}

// ============================================================
// Task 3: Prometheus histogram_quantile (linear interpolation)
// ============================================================
export function histogramQuantile(q, cumulativeBuckets) {
  if (!cumulativeBuckets || cumulativeBuckets.length === 0) return NaN;
  const total = cumulativeBuckets[cumulativeBuckets.length - 1].count;
  if (total === 0) return NaN;
  if (q &lt;= 0) return 0;
  if (q &gt;= 1) {
    return cumulativeBuckets.length &gt;= 2
      ? cumulativeBuckets[cumulativeBuckets.length - 2].le
      : cumulativeBuckets[0].le;
  }

  const rank = q * total;
  let idx = 0;
  while (idx &lt; cumulativeBuckets.length - 1 &amp;&amp; cumulativeBuckets[idx].count &lt; rank) {
    idx++;
  }
  // If rank falls into +Inf bucket, clamp to highest finite bucket boundary (Prometheus rule)
  if (idx === cumulativeBuckets.length - 1) {
    return idx &gt; 0 ? cumulativeBuckets[idx - 1].le : 0;
  }

  const upperBound = cumulativeBuckets[idx].le;
  const upperCount = cumulativeBuckets[idx].count;
  const lowerBound = idx === 0 ? 0 : cumulativeBuckets[idx - 1].le;
  const lowerCount = idx === 0 ? 0 : cumulativeBuckets[idx - 1].count;
  const bucketPop = upperCount - lowerCount;
  if (bucketPop &lt;= 0) return upperBound;
  return lowerBound + (upperBound - lowerBound) * ((rank - lowerCount) / bucketPop);
}

// ============================================================
// Task 4: Cardinality guard, Express-compatible middleware &amp; bounded error kinds
// ============================================================
export function estimateCardinality(labelCardinalities, bytesPerSeries = 3000) {
  if (!labelCardinalities || labelCardinalities.length === 0) {
    return { series: 0, ramMB: 0 };
  }
  const series = labelCardinalities.reduce((prod, n) =&gt; prod * n, 1);
  const ramMB = (series * bytesPerSeries) / (1024 * 1024);
  return { series, ramMB };
}

export function classifyErrorKind(errMessage) {
  const s = String(errMessage).toLowerCase();
  if (s.includes('etimedout') || s.includes('timeout') || s.includes('p1008') || s.includes('5432')) {
    return 'db_timeout';
  }
  if (s.includes('validation') || s.includes('invalid') || s.includes('uuid')) {
    return 'validation';
  }
  if (s.includes('502') || s.includes('503') || s.includes('504') || s.includes('upstream')) {
    return 'upstream_5xx';
  }
  if (s.includes('jwt') || s.includes('unauthorized') || s.includes('token') || s.includes('auth')) {
    return 'auth';
  }
  return 'unknown';
}

export function classifyCustomerTier(customerId, topCustomers = []) {
  return topCustomers.includes(customerId) ? customerId : 'other';
}

export function createHttpMetricsMiddleware({
  httpRequests,
  httpDuration,
  skipPaths = ['/metrics', '/health'],
}) {
  const skipSet = new Set(skipPaths);
  return function metricsMiddleware(req, res, next) {
    if (skipSet.has(req.path)) {
      res.skipAccessLog = true;
      next();
      return;
    }
    const startSec = req._simulatedDurationSec;
    const end = httpDuration.startTimer({ method: req.method });
    res.on('finish', () =&gt; {
      // Bounded route template (never req.path!) + 'unmatched' catches 404 scanner bots
      const route = req.route?.path ?? 'unmatched';
      if (typeof startSec === 'number') {
        httpDuration.observe({ method: req.method, route }, startSec);
      } else {
        end({ route });
      }
      httpRequests.inc({
        method: req.method,
        route,
        code: String(res.statusCode),
      });
    });
    next();
  };
}

export function simulateExpressRequest(middleware, reqSpec, routeHandler) {
  const req = {
    method: reqSpec.method ?? 'GET',
    path: reqSpec.path ?? '/',
    route: reqSpec.routePath ? { path: reqSpec.routePath } : undefined,
    userId: reqSpec.userId,
    headers: reqSpec.headers ?? {},
    remoteIp: reqSpec.remoteIp ?? '127.0.0.1',
    _simulatedDurationSec: reqSpec.durationSec,
  };
  const res = new EventEmitter();
  res.statusCode = 200;
  res.headers = {};
  res.body = '';
  res.skipAccessLog = false;
  res.set = (k, v) =&gt; { res.headers[k.toLowerCase()] = v; };
  res.status = (c) =&gt; { res.statusCode = c; return res; };
  res.end = (body = '') =&gt; {
    res.body = body;
    res.emit('finish');
  };

  middleware(req, res, () =&gt; {
    routeHandler(req, res);
  });
  return { req, res };
}

// ============================================================
// Task 5: Golden Signals (Saturation), silent business outage &amp; /metrics guard
// ============================================================
export function evaluatePoolSaturation(inUse, idle, warnRatio = 0.85) {
  const total = inUse + idle;
  const utilizationPct = total &gt; 0 ? (inUse / total) * 100 : 0;
  if (total &gt; 0 &amp;&amp; idle === 0) {
    return { utilizationPct, saturated: true, level: 'critical' };
  }
  if (utilizationPct &gt;= warnRatio * 100) {
    return { utilizationPct, saturated: true, level: 'warn' };
  }
  return { utilizationPct, saturated: false, level: 'ok' };
}

export function detectSilentBusinessOutage({
  baselineRps,
  currentRps,
  currentErrorRate,
  currentLoginsPerMin,
  minExpectedLoginsPerMin = 5,
}) {
  if (currentErrorRate &gt; 0.05) {
    return { alert: true, reason: 'high_5xx_rate' };
  }
  const sharpTrafficDrop = baselineRps &gt; 0 &amp;&amp; currentRps &lt; baselineRps * 0.3;
  if (currentLoginsPerMin &lt; minExpectedLoginsPerMin &amp;&amp; sharpTrafficDrop) {
    return { alert: true, reason: 'business_counter_flat_zero' };
  }
  return { alert: false, reason: 'healthy' };
}

export function isInDocker172Range(ip) {
  const m = String(ip).match(/^172&#92;.(&#92;d+)&#92;.&#92;d+&#92;.&#92;d+$/);
  if (!m) return false;
  const second = Number(m[1]);
  return second &gt;= 16 &amp;&amp; second &lt;= 31;
}

export function metricsEndpointGuard(
  req,
  {
    publishedGatewayIps = ['172.25.0.1'],
    requiredToken = 'labflow-prom-scrape-secret',
    registry,
  }
) {
  const ip = req.remoteIp ?? '';
  const authHeader = req.headers?.authorization ?? req.headers?.Authorization ?? '';
  const hasValidToken = authHeader === 'Bearer ' + requiredToken;

  // Docker bridge gateway (e.g. 172.25.0.1) carries host traffic arriving via published port:
  // never trust IP allow-list alone — require bearer token!
  if (publishedGatewayIps.includes(ip) &amp;&amp; !hasValidToken) {
    return {
      status: 401,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
      body: 'Unauthorized: docker gateway requires token',
    };
  }

  const isTrustedInternal = ip === '127.0.0.1' || (isInDocker172Range(ip) &amp;&amp; !publishedGatewayIps.includes(ip));
  if (!isTrustedInternal &amp;&amp; !hasValidToken) {
    return {
      status: 403,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
      body: 'Forbidden',
    };
  }

  return {
    status: 200,
    headers: { 'content-type': registry.contentType },
    body: registry.metrics(),
  };
}</code></pre>
  <h4>3. Tệp <code>phan-tich-chi-so.md</code> hoàn chỉnh</h4>
  <pre><code class="language-text"># LabFlow Metrics &amp; Golden Signals Audit (Task 6)

- promql_traffic_rate: sum(rate(http_requests_total[5m]))
- promql_error_ratio: sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
- promql_p50_latency: histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
- promql_p99_latency: histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
- promql_p99_p50_ratio: histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) / histogram_quantile(0.50, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
- why_summary_fails_aggregation: A Summary computes quantiles inside each container/instance; averaging or taking max of two pods' p99 values is mathematically invalid, whereas Histogram buckets are cumulative counters that can be summed across pods before computing histogram_quantile.
- cardinality_product_example: 8 methods * 28 routes * 10 status codes = 2,240 series (~6.4 MB); multiplying by 10,000 userId values explodes base 224 series into 2,240,000 series (~6.4 GB &gt; 6 GB VPS RAM).
- why_cpu_percent_misleads_node: Node.js runs JavaScript on a single event-loop thread, so 100% saturation of one core on an 8-core machine reads as only 12.5% CPU; event loop lag (Chapter 5) is the true saturation signal.
- why_allow_docker_cidr_leaks: On a published Docker port, requests from the host arrive via the Docker bridge gateway IP (e.g. 172.25.0.1) which matches allow 172.16.0.0/12 and returns 200; do not publish the /metrics port or enforce bearer-token auth.</code></pre>
  <p><strong>Vì sao từng quyết định quan trọng:</strong> (a) Khoá <code>delta &gt;= 0</code> trên <code>Counter</code> chặn triệt để việc trừ lùi gây gai giả trong <code>rate()</code>. (b) Lưu ô tích luỹ giúp Histogram cộng gộp được giữa nhiều container và khung thời gian trong khi bộ nhớ cố định 144 byte/chuỗi. (c) Đặt 16 ô dày quanh hai cụm đo được (8–28 ms và 700–1300 ms) kéo sai số nội suy từ 87,4% (68,9% ở p95) xuống còn 6,3%. (d) Đổi <code>req.path</code> sang <code>req.route?.path ?? &#39;unmatched&#39;</code>, bỏ <code>userId</code> và gom lỗi vào 5 loại <code>kind</code> kéo tải 1.000 request từ 12.791 chuỗi bùng nổ xuống chỉ còn 87 chuỗi có chặn. (e) Cảnh báo sớm độ bão hoà bể DB (ở mức 95% khi p99 mới 31 ms) cho ta khoảng thời gian phản ứng trước khi hàng đợi dồn ứ, theo dõi <code>logins_total</code> bắt được sự cố frontend mà mọi chỉ số hệ thống bỏ sót, còn chặn riêng IP gateway Docker <code>172.25.0.1</code> bịt đúng lỗ hổng đo được ngày 12/11/2026.</p>
  <h4>4. Output chạy thật của lời giải (trích Nhiệm vụ 3, 4 &amp; 6)</h4>
  <div class="out">=== TASK 3: HISTOGRAM 104B FOOTPRINT, INTERPOLATION ERROR &amp; BUCKET TUNING ===
  [footprint N=1,000,000] raw=7.63 MiB | 11-bucket hist=104 B (76923x smaller) | tuned hist=144 B
  [default prom-client 11 buckets vs exact sorted]
    p50   exact=   18.3ms  hist=   18.3ms  err=  0.0%
    p90   exact=   26.6ms  hist=   38.0ms  err= 43.2%
    p95   exact=   27.6ms  hist=   46.6ms  err= 68.9%
    p99   exact= 1099.7ms  hist= 1499.8ms  err= 36.4%
    p999  exact= 1280.9ms  hist= 2400.0ms  err= 87.4%
  [3-strategy summary]
    default prom-client   11 buckets  maxErr= 87.4%  p95=46.6ms (exact 27.6ms)
    exponential (1.7x)    16 buckets  maxErr= 18.6%  p95=32.7ms (exact 27.6ms)
    LabFlow tuned         16 buckets  maxErr=  6.3%  p95=29.3ms (exact 27.6ms)
  [bucket-change deploy kink] identical traffic (12-27ms): oldBuckets p95=40.0ms -&gt; newBuckets p95=29.0ms (looks like a deploy change, zero real change!)
  [edge cases] emptyIsNaN=true overflowClampsToMaxFinite=5
TASK 3 AUDIT : PASS</div>
  <div class="out">=== TASK 4: LABEL CARDINALITY EXPLOSION (BUG-HUNT &amp; FIX) ===
  [cardinality multiplication (~3 KB/series)]
    route(28) * method(8) [base]                   224 series   ~       0.6 MB
    + code(10)                                    2240 series   ~       6.4 MB
    + userId(10,000) [on base 224]             2240000 series   ~    6408.7 MB
    + raw noteId(200,000) [on 28*1]            5600000 series   ~   16021.7 MB
    + timestamp ms/day [on 32*1]            2764800000 series   ~ 7910156.3 MB
  [500-req burst incl. 120 bot 404s] http_requests_total series=3 | hasUserId=false hasRawNoteId=false hasBotPath=false unmatched404=true skipMetricsLog=true
  [errors_total 50 dynamic msgs] series=5 kinds=["db_timeout","validation","upstream_5xx","auth","unknown"] bounded=true
  [top-N + other] distinctTiers=4 sample=["fptu-hn","fptu-hcm","fptu-dn","other"] ok=true
  [snapshot] wrote metrics-snapshot.prom (13 lines) — count distinct values per label to find the culprits
TASK 4 AUDIT : PASS</div>
  <div class="out">=== TASK 6: END-TO-END LABFLOW /METRICS SCRAPE &amp; PROMQL AUDIT ===
  [live scrape] status=200 totalSeries=87 notes_p50=18.5ms notes_p99=1125.0ms err503=5/1000 (0.50%)
  [scrape checks] {"status200":true,"hasAllTypes":true,"noCardinalityLeak":true,"boundedSeries":true,"tailVisible":true}
  [phan-tich-chi-so.md] audit=OK details={"noTodo":true,"trafficPromQL":true,"errorRatioPromQL":true,"p50PromQL":true,"p99PromQL":true,"ratioPromQL":true,"summaryReason":true,"cardinalityMath":true,"cpuReason":true,"dockerLeakReason":true}
TASK 6 AUDIT : PASS</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Bổ sung trọn bộ 12 chỉ số của Bài 4.5 ngay trong <code>serve-metrics.mjs</code>:</strong> Mở rộng <code>serve-metrics.mjs</code> với các chỉ số còn lại trong danh mục 12 chỉ số của Bài 4.5 — <code>db_query_duration_seconds{operation}</code> (Histogram), <code>outbound_duration_seconds{host}</code> (Histogram), cộng hai Gauge bộ nhớ tiến trình thật (<code>process_resident_memory_bytes</code> và <code>nodejs_heap_size_used_bytes</code> lấy từ <code>process.memoryUsage()</code>) — và kiểm chứng tổng số chuỗi khi quét <code>/metrics</code> vẫn dưới 150. <strong>Đạt khi:</strong> <code>curl</code> trả đủ các chỉ số mới đúng chuẩn Prometheus 0.0.4 kèm số byte <code>rss</code>/<code>heapUsed</code> thật và không có nhãn vô hạn nào.</li>
  <li><strong>Cầu dao trần lực lượng nhãn ngay trong <code>Registry</code>:</strong> Thêm trần <code>maxSeriesPerMetric</code> (ví dụ <code>2.000</code>) cho <code>Counter</code> và <code>Histogram</code> để nếu đồng đội vô tình thêm nhãn vô hạn về sau, mọi tổ hợp nhãn mới vượt trần tự gom về một ô tràn (<code>_overflow=&quot;true&quot;</code>) đồng thời tăng <code>metrics_cardinality_overflow_total</code> thay vì giết OOM Prometheus. <strong>Đạt khi:</strong> nạp 10.000 giá trị nhãn khác nhau nhưng số chuỗi hoạt động dừng ở <code>maxSeriesPerMetric + 1</code> và đếm đủ số lượt bị tràn.</li>
  <li><strong>Tự đề xuất bộ ô từ log NDJSON thật:</strong> Viết một script nhỏ đọc tệp log NDJSON của LabFlow (từ Lab 1) có trường <code>ms</code>, tính chính xác <code>p50</code>, <code>p90</code>, <code>p95</code>, <code>p99</code>, <code>p99.9</code> rồi tự sinh mảng <code>&lt;= 18</code> biên ô dày quanh các phân vị đó kèm khoảng trống gấp 2 lần phía trên <code>p99.9</code>, sau đó kiểm chứng sai số nội suy tối đa dưới 8%. <strong>Đạt khi:</strong> script sinh ra mảng biên tăng dần đạt sai số <code>histogramQuantile</code> dưới 8% trên cả 5 phân vị.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT (như ở FPT Software) hoặc tự vận hành <code>cuongthai.com</code>, bài lab này khớp trực tiếp hai loại ticket sản xuất rất hay gặp: <em>&quot;Người dùng kêu API hay bị đơ nhưng bảng Grafana hiện thời gian phản hồi trung bình có 40 ms — kiểm tra giúp&quot;</em> và <em>&quot;Prometheus cứ khởi động lại vì OOMKill (hệ điều hành giết tiến trình vì hết RAM) sau bản phát hành hôm qua — tìm chỉ số gây nổ và khoá lại <code>/metrics</code>.&quot;</em></p>
<ul>
  <li><strong>Câu hỏi 1: Vì sao nên chọn Histogram thay vì Summary để đo độ trễ HTTP ở dịch vụ chạy nhiều container?</strong><br><em>Trả lời mẫu:</em> Summary tính phân vị ngay bên trong từng tiến trình, mà phân vị thì không lấy trung bình hay cộng gộp giữa các container được — <code>avg(p99_podA, p99_podB)</code> là vô nghĩa về toán học. Histogram lưu các ô đếm tích luỹ; vì mỗi ô là Counter nên ta cộng tổng ô giữa các container và khung thời gian trước (<code>sum by (le) (rate(..._bucket[5m]))</code>) rồi mới gọi <code>histogram_quantile</code> sau cùng.</li>
  <li><strong>Câu hỏi 2: Giữa lúc người dùng báo hệ thống hỏng, đồ thị p99 đột ngột giảm đẹp từ 950 ms xuống 25 ms. Chuyện gì đang xảy ra?</strong><br><em>Trả lời mẫu:</em> Nhóm request chậm (ví dụ truy vấn DB chậm hoặc hết bể kết nối) đã chuyển sang <em>hỏng nhanh</em> <code>503</code> chỉ trong vài mili-giây và không còn nằm trong nhóm request thành công của histogram. Độ trễ không bao giờ có nghĩa nếu đứng một mình — luôn đặt tỉ lệ lỗi 5xx ngay trên cùng panel với p50/p99.</li>
  <li><strong>Câu hỏi 3: Điều gì gây bùng nổ lực lượng nhãn (cardinality explosion) trong backend Express và cách phòng trước khi deploy?</strong><br><em>Trả lời mẫu:</em> Số chuỗi đang sống bằng <em>tích</em> số giá trị phân biệt của các nhãn và Prometheus giữ tất cả trong RAM (~3 KB/chuỗi). Dùng <code>req.path</code> thô (chứa ID và URL 404 từ bot), <code>userId</code> hay <code>err.message</code> thô sẽ nhân số chuỗi lên hàng triệu và giết OOM Prometheus. Phải dùng khuôn route <code>req.route?.path ?? &#39;unmatched&#39;</code>, gom lỗi vào enum <code>kind</code> hữu hạn, và giữ các trường lực lượng cao trong log có cấu trúc hoặc trace.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Counter (bộ đếm đơn điệu)</span><span class="v">Chỉ số chỉ được tăng; luôn đọc qua <code>rate()</code> để tự xử lý lần reset khi tiến trình khởi động lại.</span></div>
  <div class="kv"><span class="k">Gauge (đồng hồ tức thời)</span><span class="v">Chỉ số lên xuống được (bể kết nối đang dùng, RAM, số phiên online) — loại duy nhất đọc thẳng giá trị thô.</span></div>
  <div class="kv"><span class="k">Histogram (biểu đồ tần suất theo ô)</span><span class="v">Hàng ô đếm tích luỹ theo biên <code>le</code> cộng <code>_sum</code> và <code>_count</code>; cộng gộp được giữa nhiều container và khung thời gian.</span></div>
  <div class="kv"><span class="k">Summary (tóm tắt phân vị tại tiến trình)</span><span class="v">Tính phân vị bên trong từng thực thể nên không thể cộng hay lấy trung bình giữa nhiều container.</span></div>
  <div class="kv"><span class="k">Linear interpolation (nội suy tuyến tính)</span><span class="v">Cách <code>histogram_quantile</code> ước lượng phân vị trong ô đích với giả định dàn đều — ô rộng trên dữ liệu dồn cục gây sai số thầm lặng.</span></div>
  <div class="kv"><span class="k">Label cardinality (lực lượng nhãn)</span><span class="v">Tích số giá trị phân biệt của các nhãn; nhãn vô hạn (<code>req.path</code>, <code>userId</code>, <code>err.message</code>) làm Prometheus chết OOM.</span></div>
  <div class="kv"><span class="k">Four Golden Signals (Bốn tín hiệu vàng — RED / USE)</span><span class="v">Độ trễ, Lưu lượng, Lỗi và Độ bão hoà — RED cho dịch vụ phục vụ request, USE cho tài nguyên, kèm 2–3 counter nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Saturation (độ bão hoà)</span><span class="v">Tài nguyên bị ép nhất đang đầy tới đâu (bể DB, độ sâu hàng đợi, độ trễ vòng lặp) — chỉ báo sớm duy nhất cảnh báo trước khi lỗi tăng.</span></div>
  <div class="kv"><span class="k">OOM / OOMKill (giết tiến trình vì hết RAM)</span><span class="v">Out of Memory — khi tiến trình ngốn vượt quá RAM còn trống nên hệ điều hành buộc phải chấm dứt tiến trình đó ngay lập tức.</span></div>
  <div class="kv"><span class="k">WAL — Write-Ahead Log (nhật ký ghi trước)</span><span class="v">Tệp nhật ký trên đĩa mà Prometheus đọc lại vào RAM mỗi khi khởi động; hàng triệu chuỗi rò rỉ làm Prometheus kẹt vòng lặp chết OOM.</span></div>
  <div class="kv"><span class="k">CIDR (ký pháp viết gọn dải IP, vd. 172.16.0.0/12)</span><span class="v">Cách ghi ngắn một khối địa chỉ IP; hậu tố <code>/12</code> bao trọn mọi địa chỉ từ <code>172.16.0.0</code> tới <code>172.31.255.255</code>.</span></div>
  <div class="kv"><span class="k">Docker bridge gateway (cổng định tuyến mạng cầu nối Docker)</span><span class="v">Địa chỉ IP ảo (vd. <code>172.25.0.1</code>) đại diện cho máy chủ trong mạng cầu nối Docker; request đi qua cổng publish vào container đều mang IP này.</span></div>
  <div class="kv"><span class="k">Bearer token (mã xác thực trong header Authorization)</span><span class="v">Chuỗi bí mật gửi trong header HTTP <code>Authorization: Bearer &lt;token&gt;</code> để chứng minh quyền quét <code>/metrics</code> khi lọc IP là chưa đủ.</span></div>
  <div class="kv"><span class="k">Middleware (hàm trung gian xử lý request)</span><span class="v">Hàm chạy chặn trước/sau bộ xử lý route trong Express hoặc HTTP server để bấm giờ và đếm tự động mọi request.</span></div>
  <div class="kv"><span class="k">PRNG / mulberry32 (bộ sinh số giả ngẫu nhiên tất định)</span><span class="v">Thuật toán sinh số ngẫu nhiên theo hạt giống cố định để mọi máy học viên đều tạo ra đúng cùng một bộ dữ liệu đo kiểm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Counter chỉ đi lên (đọc qua <code>rate()</code> chịu được reset), Gauge lên xuống được, còn Histogram lưu các ô tích luỹ để cộng gộp được giữa các container — khác hẳn Summary.</li>
  <li>Trung bình giấu độ trễ đuôi vào khoảng trống giữa hai cụm và càng sai khi lưu lượng lớn; luôn đặt tỉ lệ lỗi ngay cạnh p50/p95/p99 (và tỉ số <code>p99/p50</code>), và luôn gộp ô trước khi gọi <code>histogram_quantile</code>.</li>
  <li>Một histogram tốn cố định ~104–144 byte nhưng bộ ô mặc định có thể sai p95 tới ~69% trên dữ liệu dồn cục — hãy đo log thật một lần rồi chọn &lt;= 20 ô dày quanh cụm thật kèm khoảng trống phía trên.</li>
  <li>Chặn lực lượng nhãn ngay trước khi viết mã: dùng <code>req.route?.path ?? &#39;unmatched&#39;</code>, không bao giờ đưa <code>userId</code> hay <code>err.message</code> thô vào nhãn, và giới hạn nhãn khách hàng bằng mẫu top-N + <code>other</code>.</li>
  <li>Thu thập Bốn tín hiệu vàng kèm 2–3 counter nghiệp vụ (như <code>logins_total</code>) để bắt sự cố thầm lặng, loại <code>/metrics</code> khỏi access log, và không bao giờ mở công khai <code>/metrics</code> hay chỉ tin <code>allow 172.16.0.0/12</code> trên cổng Docker đã publish.</li>
</ul>

<a class="link-card" href="https://prometheus.io/docs/introduction/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Prometheus — Tổng quan &amp; mô hình dữ liệu</span><span class="lc-sub">Tài liệu chính thức giải thích chuỗi thời gian, nhãn, cơ chế quét và vì sao mọi chuỗi hoạt động nằm trong RAM.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/concepts/metric_types/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Prometheus — Bốn loại chỉ số (Counter, Gauge, Histogram, Summary)</span><span class="lc-sub">Định nghĩa chuẩn của bốn loại chỉ số, ô tích luỹ và lý do Histogram gộp được còn Summary thì không.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Định nghĩa gốc Bốn tín hiệu vàng và vì sao Độ bão hoà là chỉ báo sớm trong khi Độ trễ cùng Lỗi là chỉ báo trễ.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/perf_hooks.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱</span>
  <span class="lc-body"><span class="lc-title">Node.js — API đo hiệu năng (perf_hooks)</span><span class="lc-sub">Tài liệu chính thức về đo thời gian độ phân giải cao và histogram tích hợp trong Node.js, nối trực tiếp sang Chương 5.</span></span>
</a>
</div>
`,
};
