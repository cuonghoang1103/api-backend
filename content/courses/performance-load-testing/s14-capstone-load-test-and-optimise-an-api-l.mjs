/**
 * performance-load-testing — Chapter 14 — Capstone: load test and optimise an API like RoomFlow or cuongthai.com / Chương 14 — Dự án cuối khoá: load test và tối ưu một API giống RoomFlow hoặc cuongthai.com
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 14 — Capstone: load test and optimise an API like LabFlow or cuongthai.com|||Chương 14 — Dự án cuối khoá: load test và tối ưu một API giống LabFlow hoặc cuongthai.com",
  description: "Từ mốc ban đầu tới báo cáo có số liệu trước–sau, trên hạ tầng giống thật.",
  lessons: [
    {
      title: "14.1 — Baseline: SLOs, scenarios and the first numbers|||14.1 — Mốc ban đầu: SLO, kịch bản và những con số đầu tiên",
      slug: "perf-14-1-moc",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết lập mốc hiệu năng ban đầu (baseline v0) cho dự án cuối khoá RoomFlow: chọn 5 endpoint trọng yếu, chốt SLO trước khi đo, viết kịch bản k6 mô hình mở tỉ lệ thật, kiểm tra tiền bay trên staging có báo trước và ghi trọn p50/p95/p99, RPS, lỗi, CPU cùng connection pool.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 &middot; Lesson 14.1 &middot; Capstone project</span>
<h2>Baseline v0: lock your SLOs, build a 5-endpoint open-model scenario, and record the first honest numbers</h2>
<p class="lead">Everything you studied from Chapter 0 through Chapter 13 now converges into one realistic capstone project: load-testing and optimising <strong>RoomFlow</strong> (an API built on the same Node.js + PostgreSQL + Redis + nginx architecture as <code>cuongthai.com</code>). Before you touch a single index, rewrite a single query, or add a single Redis key, you must lock an honest, reproducible <strong>Baseline v0</strong>. In this lesson you will pick the <strong>5 critical endpoints</strong>, write a pre-test <strong>SLO Charter</strong>, craft an <strong>open-model Grafana k6 scenario</strong> with real traffic ratios, run a fail-closed <strong>staging pre-flight check with advance notice</strong>, and capture a complete first ledger of <code>p50/p95/p99</code>, RPS, errors, CPU, event-loop lag, and PostgreSQL connection pool metrics.</p>
<p class="note-ct"><strong>RoomFlow is a sample system, not your project.</strong> Learn the method here, then apply it to your own API: your endpoints, your data, your numbers. Do not copy the index list or the code as an answer.</p>

<h3>1. Starting the capstone: why Baseline v0 decides the value of all four Chapter 14 lessons</h3>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 &mdash; SLO, error budget and burn rate</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy to VPS 14.1 &mdash; Dev, staging and production</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 &mdash; Measuring your API</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Logs A&ndash;Z 10.2 &mdash; Nginx access &amp; error logs</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 &mdash; Connection pools</a>: you already understand SLI/SLO definitions, staging parity fundamentals, basic load testing, nginx access-log fields, and how connection pools work. We do <strong>not</strong> re-teach those foundations here &mdash; we assemble all of them into a single, disciplined <strong>Capstone Baseline v0 protocol</strong> that feeds directly into Lessons 14.2, 14.3, and 14.4.</p></div>

<p>Think of a <strong>Baseline v0</strong> like the <strong>dress rehearsal of a pho shop</strong> three days before grand opening. Before you buy a bigger broth pot or hire another line cook, you open the doors to a realistic crowd (most customers order regular bowls, some ask for custom toppings, a few pay at the cashier while orders keep arriving) and write down the exact numbers on a clipboard: how many bowls per minute leave the kitchen, how long the unluckiest 5 out of 100 guests wait, how many bowls spill, how busy the stove is, and how many order slips pile up on the rail. Without that clipboard, buying a new stove next week proves nothing &mdash; you cannot tell whether you improved service by 5&times; or broke something else.</p>

<p>Chapter 14 is a four-step engineering campaign. Notice how every subsequent lesson depends on the exact artifacts you freeze today in Lesson 14.1:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 14.1</span><span class="lz-t">Baseline v0 (Today)</span><span class="lz-d">Choose 5 critical endpoints, freeze SLOs &amp; open-model scenario, pass staging pre-flight, record <code>baseline-v0.json</code> (p50/p95/p99, RPS, errors, CPU, pool).</span></div>
<div class="lz-step"><span class="lz-k">Lesson 14.2</span><span class="lz-t">Find Bottlenecks</span><span class="lz-d">Attach CPU profiler, inspect <code>pg_stat_statements</code> top 10, and apply the USE checklist under the exact Baseline v0 workload (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">see Lesson 14.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Lesson 14.3</span><span class="lz-t">Optimise One by One</span><span class="lz-d">Fix one defect at a time (index, N+1, pool, cache, blocking crypto) and re-run the exact same scenario after each change (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">see Lesson 14.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Lesson 14.4</span><span class="lz-t">Report &amp; CI Guard</span><span class="lz-d">Assemble the before/after report, capacity headroom for peak registration, k6 CI gate, and your interview story (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">see Lesson 14.4</a>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Changing &ldquo;obvious&rdquo; code before recording Baseline v0.</strong> Many interns spot an unindexed query or a <code>pbkdf2Sync</code> call while reading the repo and &ldquo;quickly fix it before running the first test.&rdquo; Now you have lost your before-numbers forever: you cannot prove to your tech lead (or in an interview) how bad v0 actually was, nor whether your fix helped 10% or 10&times;. Rule #1 of Chapter 14: <strong>do not edit a single line of application code until <code>baseline-v0.json</code> is locked and reproducible.</strong></p></div>

<h3>2. Selecting the 5 critical endpoints and locking the SLO Charter before testing</h3>

<p>A real API such as RoomFlow or <code>cuongthai.com</code> has dozens of routes. You do not put all 80 routes into your baseline script &mdash; that makes scripts brittle and hard to diagnose. Instead, pick <strong>5 critical endpoints</strong> that cover the five distinct resource profiles of almost every web backend, and pull their relative traffic weights from real nginx access logs (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">List &mdash; <code>GET /api/v1/rooms?page=1&amp;limit=12</code> (45% of traffic)</div><div class="lz-nsub">Highest-volume browse route. Exposes N+1 queries, deep pagination overhead, large JSON payloads, and connection-pool fan-out. On <code>cuongthai.com</code>: course catalog / feed listing.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Search &mdash; <code>GET /api/v1/rooms/search?q=&lt;term&gt;</code> (22% of traffic)</div><div class="lz-nsub">Filter/text-matching route with varying query parameters. Exposes missing indexes, <code>ILIKE &#39;%...%&#39;</code> sequential scans, and low cache hit ratios. On <code>cuongthai.com</code>: lesson/article search.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Detail &mdash; <code>GET /api/v1/rooms/:id</code> (18% of traffic)</div><div class="lz-nsub">Point lookup by primary key plus recent child records. Should be blazingly fast; when its tail jumps under mixed load, it acts as a canary for shared pool or event-loop starvation. On <code>cuongthai.com</code>: single lesson page API.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Write &mdash; <code>POST /api/v1/bookings</code> (10% of traffic)</div><div class="lz-nsub">Core business transaction (Tier 0). Exercises conflict checks, row locks, PostgreSQL WAL writes, and cache invalidation. On <code>cuongthai.com</code>: submitting quiz/progress or creating a CT Work task.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Login &mdash; <code>POST /api/v1/auth/login</code> (5% of traffic)</div><div class="lz-nsub">Low volume but CPU-heavy password hashing (<code>pbkdf2</code>/<code>scrypt</code>/<code>bcrypt</code>) plus session/JWT issuance. Even 5% traffic can freeze a single Node.js event loop if hashed synchronously.</div></div></div>
</div>

<p>Now apply the discipline from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>: write down the <strong>Baseline SLO Charter</strong> <em>before</em> you run the test so nobody can move the goalposts after seeing ugly numbers. Every endpoint gets its own <code>p95</code> and error-rate target, paired with a global <strong>Validity Gate</strong> (<code>dropped_iterations == 0</code>) and <strong>System Guardrails</strong> (CPU, event-loop lag, pool wait queue):</p>

<table>
<thead>
<tr><th>Endpoint</th><th>Mix</th><th>Tier</th><th>Target <code>p95</code> (OK only)</th><th>Target <code>Err%</code></th><th>Why this budget</th></tr>
</thead>
<tbody>
<tr><td><code>GET /api/v1/rooms</code> (list)</td><td>45%</td><td>Tier 1</td><td><code>&lt;= 60 ms</code></td><td><code>&lt;= 0.5%</code></td><td>Landing view during 07:00 registration; feeds LCP budget.</td></tr>
<tr><td><code>GET /api/v1/rooms/search</code> (search)</td><td>22%</td><td>Tier 1</td><td><code>&lt;= 120 ms</code></td><td><code>&lt;= 0.5%</code></td><td>Live filter box; users notice sluggishness past ~150&ndash;200 ms.</td></tr>
<tr><td><code>GET /api/v1/rooms/:id</code> (detail)</td><td>18%</td><td>Tier 1</td><td><code>&lt;= 50 ms</code></td><td><code>&lt;= 0.5%</code></td><td>Primary-key lookup + 10 recent rows; fast canary route.</td></tr>
<tr><td><code>POST /api/v1/bookings</code> (write)</td><td>10%</td><td>Tier 0</td><td><code>&lt;= 150 ms</code></td><td><code>&lt;= 0.5%</code></td><td>Core business action; transactional check + insert.</td></tr>
<tr><td><code>POST /api/v1/auth/login</code> (login)</td><td>5%</td><td>Tier 0</td><td><code>&lt;= 250 ms</code></td><td><code>&lt;= 0.5%</code></td><td>Includes intentional password KDF cost, but must not stall other routes.</td></tr>
</tbody>
</table>

<p><strong>Important nuance:</strong> an honest Baseline v0 is <em>expected</em> to fail several SLO rows above &mdash; that is the whole point of measuring an un-optimised v0! A failing baseline is not a failed test; it is a <strong>valid baseline</strong> as long as the load generator delivered the planned arrival rate (<code>dropped_iterations == 0</code>) and the environment matched staging parity.</p>

<h3>3. Open-model Grafana k6 scenario with realistic traffic ratios</h3>

<p>Why must our capstone baseline use an <strong>open workload model</strong> (<code>constant-arrival-rate</code>) instead of a closed VU loop (<code>constant-vus</code>)? As you proved in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>, students clicking &ldquo;Book Lab&rdquo; at 07:00 do <strong>not</strong> politely wait for your server to finish before new students arrive. In a closed model, when the server slows down, the load generator automatically slows down too (<strong>coordinated omission</strong>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>), hiding queue build-up. In an open model, requests keep arriving at the target rate (<code>150 req/s</code> split 45/22/18/10/5 across 5 independent scenarios) regardless of how slow the server gets.</p>

<p>Notice four production-grade details in the Grafana k6 script below (building on <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Lesson 4.2</a>):</p>
<ol>
  <li><strong>Separate <code>startTime</code> for warm-up:</strong> a 30-second <code>warmup</code> scenario runs first (with <code>gracefulStop: &#39;5s&#39;</code>), and all 5 measured scenarios start cleanly at <code>startTime: &#39;35s&#39;</code> so cold-start latency never contaminates Baseline v0.</li>
  <li><strong><code>SharedArray</code> for test accounts &amp; search terms:</strong> loads test data once into shared memory across VUs, avoiding client-side RAM bloat and preventing fake cache hits on a single repeated room ID or keyword.</li>
  <li><strong>Per-scenario tags + <code>expected_response:true</code>:</strong> separates latency of 2xx responses from fast 503/500 errors, and enforces <code>http_reqs{scenario:...}: [&#39;count&gt;0&#39;]</code> so a typo in a tag name cannot produce a fake PASS.</li>
  <li><strong>Validity + Safety Abort gates:</strong> <code>dropped_iterations: [&#39;count==0&#39;]</code> catches an undersized load generator, while <code>http_req_failed</code> carries <code>abortOnFail: true</code> with <code>delayAbortEval: &#39;65s&#39;</code> (35 s warm-up + 30 s sampling window for <code>baseline_v0</code>, because k6 counts <code>delayAbortEval</code> from test start <code>t=0s</code>) as an automatic kill switch.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// k6/roomflow-baseline-v0.js — Open-model 5-endpoint Baseline v0 scenario (Grafana k6)</span>
<span class="tok-comment">// (Not executed on the authoring machine — k6 is not installed here;</span>
<span class="tok-comment">//  the exact equivalent 5-endpoint open-model run executes live on real PostgreSQL in Demo 2 below.)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;
import { SharedArray } from &#39;k6/data&#39;;
import exec from &#39;k6/execution&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:19712&#39;;
const TICKET_ID = __ENV.TICKET_ID || &#39;PERF-1401&#39;;
const TOTAL_RPS = Number(__ENV.TARGET_RPS || 150);

<span class="tok-comment">// SharedArray keeps test data once in memory across all VUs</span>
const SEARCH_TERMS = new SharedArray(&#39;terms&#39;, () =&gt; [
  &#39;projector&#39;, &#39;oscilloscope&#39;, &#39;gpu&#39;, &#39;robotics&#39;, &#39;arduino&#39;, &#39;cnc&#39;,
]);
const USERS = new SharedArray(&#39;users&#39;, () =&gt;
  Array.from({ length: 1000 }, (_, i) =&gt; ({
    email: &#96;sv&#36;{i + 1}@roomflow.local&#96;,
    password: &#39;roomflow-pass-2026&#39;,
    studentCode: &#96;SE18&#36;{String(i + 1).padStart(4, &#39;0&#39;)}&#96;,
  }))
);

const S_LIST = &#39;ep_list&#39;;
const S_SEARCH = &#39;ep_search&#39;;
const S_DETAIL = &#39;ep_detail&#39;;
const S_WRITE = &#39;ep_write&#39;;
const S_LOGIN = &#39;ep_login&#39;;

function openScenario(fnName, rps, preVUs, maxVUs) {
  return {
    executor: &#39;constant-arrival-rate&#39;,
    exec: fnName,
    rate: rps,
    timeUnit: &#39;1s&#39;,
    duration: &#39;5m&#39;,
    startTime: &#39;35s&#39;,      <span class="tok-comment">// starts after 30s warmup + 5s gracefulStop</span>
    gracefulStop: &#39;10s&#39;,
    preAllocatedVUs: preVUs,
    maxVUs,
    tags: { phase: &#39;baseline_v0&#39; },
  };
}

export const options = {
  scenarios: {
    warmup: {
      executor: &#39;constant-arrival-rate&#39;,
      exec: &#39;runList&#39;,
      rate: Math.max(10, Math.round(TOTAL_RPS * 0.25)),
      timeUnit: &#39;1s&#39;,
      duration: &#39;30s&#39;,
      gracefulStop: &#39;5s&#39;,
      preAllocatedVUs: 15,
      maxVUs: 40,
      tags: { phase: &#39;warmup&#39; },
    },
    [S_LIST]:   openScenario(&#39;runList&#39;,   Math.round(TOTAL_RPS * 0.45), 40, 120),
    [S_SEARCH]: openScenario(&#39;runSearch&#39;, Math.round(TOTAL_RPS * 0.22), 20,  60),
    [S_DETAIL]: openScenario(&#39;runDetail&#39;, Math.round(TOTAL_RPS * 0.18), 15,  50),
    [S_WRITE]:  openScenario(&#39;runWrite&#39;,  Math.round(TOTAL_RPS * 0.10), 10,  40),
    [S_LOGIN]:  openScenario(&#39;runLogin&#39;,  Math.round(TOTAL_RPS * 0.05),  8,  30),
  },
  thresholds: {
    <span class="tok-comment">// 1. Validity &amp; emergency kill switch (65s = 35s warmup + 30s baseline_v0 eval window)</span>
    &#39;dropped_iterations{phase:baseline_v0}&#39;: [&#39;count==0&#39;],
    &#39;http_req_failed{phase:baseline_v0}&#39;: [
      { threshold: &#39;rate&lt;0.05&#39;, abortOnFail: true, delayAbortEval: &#39;65s&#39; },
    ],
    <span class="tok-comment">// 2. Per-endpoint SLOs (OK responses only + non-zero sample guard)</span>
    [&#96;http_req_duration{scenario:&#36;{S_LIST},expected_response:true}&#96;]:   [&#39;p(95)&lt;=60&#39;],
    [&#96;http_req_duration{scenario:&#36;{S_SEARCH},expected_response:true}&#96;]: [&#39;p(95)&lt;=120&#39;],
    [&#96;http_req_duration{scenario:&#36;{S_DETAIL},expected_response:true}&#96;]: [&#39;p(95)&lt;=50&#39;],
    [&#96;http_req_duration{scenario:&#36;{S_WRITE},expected_response:true}&#96;]:  [&#39;p(95)&lt;=150&#39;],
    [&#96;http_req_duration{scenario:&#36;{S_LOGIN},expected_response:true}&#96;]:  [&#39;p(95)&lt;=250&#39;],
    [&#96;http_reqs{scenario:&#36;{S_LIST}}&#96;]:   [&#39;count&gt;0&#39;],
    [&#96;http_reqs{scenario:&#36;{S_SEARCH}}&#96;]: [&#39;count&gt;0&#39;],
    [&#96;http_reqs{scenario:&#36;{S_DETAIL}}&#96;]: [&#39;count&gt;0&#39;],
    [&#96;http_reqs{scenario:&#36;{S_WRITE}}&#96;]:  [&#39;count&gt;0&#39;],
    [&#96;http_reqs{scenario:&#36;{S_LOGIN}}&#96;]:  [&#39;count&gt;0&#39;],
    &#39;checks{phase:baseline_v0}&#39;: [&#39;rate&gt;0.995&#39;],
  },
};

const commonHeaders = { &#39;X-Load-Test-Ticket&#39;: TICKET_ID };

export function runList() {
  const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms?page=1&amp;limit=12&#96;, { headers: commonHeaders });
  check(res, { &#39;list 200 &amp; items&#39;: (r) =&gt; r.status === 200 &amp;&amp; Array.isArray(r.json(&#39;items&#39;)) });
}

export function runSearch() {
  const term = SEARCH_TERMS[exec.scenario.iterationInTest % SEARCH_TERMS.length];
  const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/search?q=&#36;{term}&#96;, { headers: commonHeaders });
  check(res, { &#39;search 200&#39;: (r) =&gt; r.status === 200 &amp;&amp; Array.isArray(r.json(&#39;items&#39;)) });
}

export function runDetail() {
  const roomId = (exec.scenario.iterationInTest % 60) + 1;
  const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/&#36;{roomId}&#96;, { headers: commonHeaders });
  check(res, { &#39;detail 200&#39;: (r) =&gt; r.status === 200 &amp;&amp; r.json(&#39;room.id&#39;) != null });
}

export function runWrite() {
  const u = USERS[exec.scenario.iterationInTest % USERS.length];
  const payload = JSON.stringify({ roomId: (exec.scenario.iterationInTest % 60) + 1, studentCode: u.studentCode });
  const res = http.post(&#96;&#36;{BASE_URL}/api/v1/bookings&#96;, payload, {
    headers: { ...commonHeaders, &#39;Content-Type&#39;: &#39;application/json&#39; },
  });
  check(res, { &#39;write 201 confirmed&#39;: (r) =&gt; r.status === 201 &amp;&amp; r.json(&#39;status&#39;) === &#39;confirmed&#39; });
}

export function runLogin() {
  const u = USERS[exec.scenario.iterationInTest % USERS.length];
  const payload = JSON.stringify({ email: u.email, password: u.password });
  const res = http.post(&#96;&#36;{BASE_URL}/api/v1/auth/login&#96;, payload, {
    headers: { ...commonHeaders, &#39;Content-Type&#39;: &#39;application/json&#39; },
  });
  check(res, { &#39;login 200 token&#39;: (r) =&gt; r.status === 200 &amp;&amp; typeof r.json(&#39;token&#39;) === &#39;string&#39; });
}</code></pre>

<p>When running this on your own machine with Docker/k6 and Prometheus (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>), you pass the target explicitly and stream metrics to Prometheus:</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on your own machine with k6 installed (not executed on authoring machine)</span>
K6_PROMETHEUS_RW_SERVER_URL=http://127.0.0.1:9090/api/v1/write &#92;
K6_PROMETHEUS_RW_TREND_STATS="p(50),p(95),p(99)" &#92;
k6 run -o experimental-prometheus-rw &#92;
  -e BASE_URL=http://127.0.0.1:19712 &#92;
  -e TICKET_ID=PERF-1401 &#92;
  -e TARGET_RPS=150 &#92;
  k6/roomflow-baseline-v0.js</code></pre>

<h3>4. Running on staging with advance notice and a fail-closed pre-flight guard (Demo 1)</h3>

<p>Even on <strong>staging</strong>, firing 150 RPS unannounced creates real chaos: QA testers think their test environment broke, automated staging alerts page the on-call engineer, another developer&#39;s deploy restarts containers mid-run (ruining your baseline!), or a misconfigured <code>.env</code> leaks test emails or files into production storage. Always send a 5-line <strong>advance notice</strong> in your team channel (e.g. <code>#ops-staging-alerts</code>) at least 15&ndash;30 minutes before starting:</p>

<pre><code class="language-text">[NOTICE] Baseline v0 Load Test — Ticket PERF-1401
Target   : staging.roomflow.internal (commit 9f3a2c1, DB seeded: 60 rooms / 100k bookings)
Window   : 14:00–14:30 ICT (3 runs x 5 min + warm-up; please pause staging deploys/crons)
Load     : Open-model 150 RPS (45% list / 22% search / 18% detail / 10% write / 5% login)
Owner    : Cuong (@cuong) | Kill switch: abortOnFail (&gt;5% err, delayAbortEval 65s) or Ctrl+C immediately</code></pre>

<div class="note-ct"><p><strong>Real lessons from <code>cuongthai.com</code>:</strong> On <strong>02/07/2026</strong>, a partial build went live without mounting <code>/api/v1/gifs</code>, returning <code>404</code> until a post-deploy smoke test was added. On <strong>10/10/2026</strong>, local/test runs used real R2 and email credentials, leaving <strong>98 test files on the production R2 bucket</strong> and sending real emails that bounced. And during AI gateway testing, an <strong>overlapping benchmark</strong> running at the same time caused <code>Upstream stream ended without a terminal response event</code> &mdash; nearly misdiagnosed as a broken model. Every single one of those failures is caught automatically by our 5-gate pre-flight script below.</p></div>

<p>Before the load generator sends its first burst, run a <strong>fail-closed pre-flight guard</strong> that refuses to proceed unless all five gates pass:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Host &amp; X-Env</span><span class="lz-d">Allow-list hostname and verify <code>X-Env: staging</code> from <code>/healthz</code>. Never trust memory that you switched <code>.env</code>.</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Ticket &amp; RPS Cap</span><span class="lz-d">Require an approved ticket ID (<code>PERF-1401</code>) and block planned RPS above the staging ceiling.</span></div>
<div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Dataset Parity</span><span class="lz-d">Verify row counts (<code>rooms &gt;= 40</code>, <code>bookings &gt;= 20,000</code>) so you never baseline an empty staging DB.</span></div>
<div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">3rd-Party Sandbox</span><span class="lz-d">Confirm <code>emailMode=sandbox</code> and <code>storageMode=sandbox</code> before firing writes or logins.</span></div>
<div class="lz-step"><span class="lz-k">Gate 5</span><span class="lz-t">5-Route Smoke</span><span class="lz-d">Call all 5 endpoints once and assert both HTTP status and JSON contract, then lock the Run Manifest.</span></div>
</div>

<p>Run <strong>Demo 1</strong> (<code>chay/perf-14-1-moc/01-preflight-staging-guard.mjs</code>) on <code>127.0.0.1:19710</code>. It tests Case A (a drifted, unsafe staging instance with <code>x-env=production</code>, 180 booking rows, live SMTP/R2, and a missing <code>/api/v1/rooms/search</code> route) versus Case B (a properly prepared staging environment that passes 5/5 gates and prints a locked Run Manifest):</p>

<pre><code class="language-bash">node chay/perf-14-1-moc/01-preflight-staging-guard.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; timings on your machine will differ):</p>

<div class="out">=== DEMO 1: PRE-FLIGHT STAGING GUARD &amp; 5-ENDPOINT CONTRACT CHECK ===
Env: darwin arm64 | Node v26.8.1 | Target: 127.0.0.1:19710

--- CASE A — BEFORE (Staging drifted / unsafe) ---
  [Gate 1] Target &amp; X-Env       : FAIL (host=127.0.0.1, x-env=production)
  [Gate 2] Notice Ticket &amp; Cap  : FAIL (ticket=NO-TICKET, rps=250/120, notified=none)
  [Gate 3] Dataset Parity       : FAIL (rooms=12, bookings=180)
  [Gate 4] 3rd-Party Sandbox    : FAIL (email=live-smtp, storage=r2-prod)
    smoke 1.list   GET  /api/v1/rooms                -&gt; HTTP 200 (0.52ms) [OK]
    smoke 2.search GET  /api/v1/rooms/search?q=lab   -&gt; HTTP 404 (0.32ms) [FAIL]
    smoke 3.detail GET  /api/v1/rooms/1              -&gt; HTTP 200 (0.28ms) [OK]
    smoke 4.write  POST /api/v1/bookings             -&gt; HTTP 201 (0.75ms) [OK]
    smoke 5.login  POST /api/v1/auth/login           -&gt; HTTP 200 (0.29ms) [OK]
  [Gate 5] 5-Endpoint Contract  : FAIL (4/5 endpoints healthy)
  VERDICT: PREFLIGHT BLOCKED (5 failed gates) — DO NOT START LOAD TEST!

--- CASE B — AFTER (Staging parity ready + advance notice PERF-1401) ---
  [Gate 1] Target &amp; X-Env       : PASS (host=127.0.0.1, x-env=staging)
  [Gate 2] Notice Ticket &amp; Cap  : PASS (ticket=PERF-1401, rps=60/120, notified=#ops-staging-alerts)
  [Gate 3] Dataset Parity       : PASS (rooms=60, bookings=60000)
  [Gate 4] 3rd-Party Sandbox    : PASS (email=sandbox, storage=sandbox)
    smoke 1.list   GET  /api/v1/rooms                -&gt; HTTP 200 (0.29ms) [OK]
    smoke 2.search GET  /api/v1/rooms/search?q=lab   -&gt; HTTP 200 (0.23ms) [OK]
    smoke 3.detail GET  /api/v1/rooms/1              -&gt; HTTP 200 (0.3ms) [OK]
    smoke 4.write  POST /api/v1/bookings             -&gt; HTTP 201 (0.22ms) [OK]
    smoke 5.login  POST /api/v1/auth/login           -&gt; HTTP 200 (0.2ms) [OK]
  [Gate 5] 5-Endpoint Contract  : PASS (5/5 endpoints healthy)
  VERDICT: PREFLIGHT PASSED (5/5 gates) — Run Manifest locked:
  MANIFEST: {"runId":"baseline-v0-fafe","ticketId":"PERF-1401","env":"staging","commitSha":"9f3a2c1","nodeVersion":"v26.8.1","dataset":{"rooms":60,"bookings":60000},"sandbox":{"emailMode":"sandbox","storageMode":"sandbox"},"plannedRps":60,"endpointsVerified":5}</div>

<p>Notice how Gate 1 through Gate 5 turn human memory into an automated safety interlock. Only when you see <code>PREFLIGHT PASSED (5/5 gates)</code> and a saved <code>MANIFEST</code> do you fire the real baseline workload.</p>

<h3>5. Measuring Baseline v0 on real PostgreSQL 14.19: p50/p95/p99, RPS, errors, CPU, and pool (Demo 2)</h3>

<p>A baseline that records only client latency (<code>p50/p95/p99</code>) is half-blind: it tells you the restaurant is slow, not whether the stove is maxed out (CPU) or waiters are stuck waiting for tables (connection pool). Every Capstone Baseline v0 snapshot must record <strong>four stacked layers at the same time</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 &middot; Client Load (RED)</span><span class="lz-v">Per-endpoint <code>p50 / p95 / p99</code> (OK responses only), <code>scheduled</code> vs <code>completed</code> vs <code>dropped</code>, actual RPS, HTTP error %, and business-check pass %.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 &middot; Node.js App Runtime</span><span class="lz-v">Process CPU % (<code>process.cpuUsage</code>), Event Loop Utilization (<code>performance.eventLoopUtilization</code>), and Event Loop Lag <code>p95</code> (<code>monitorEventLoopDelay</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 &middot; Connection Pool</span><span class="lz-v">Pool <code>maxSize</code>, <code>peakActive</code>, <code>peakQueue</code> (waiters), <code>poolWait_p95</code> (time waiting for a free slot) vs <code>dbExec_p95</code> (time inside PostgreSQL), and pool timeouts.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 &middot; PostgreSQL Server</span><span class="lz-v">Active backend sessions in <code>pg_stat_activity</code>, total executed statements, and a preview of top cumulative SQL time in <code>pg_stat_statements</code> (reset right after warm-up).</span></div>
</div>

<p>Let us run <strong>Demo 2</strong> (<code>chay/perf-14-1-moc/02-baseline-roomflow-v0-pg.mjs</code> — requires <code>cong-cu/pg-tam.mjs</code> built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, plus local helper <code>chay/perf-14-1-moc/pg-pool.mjs</code>). It starts a real <strong>PostgreSQL 14.19</strong> cluster on <code>127.0.0.1:19713</code> (with <code>pg_stat_statements</code> enabled and <code>max_parallel_workers_per_gather=0</code> to mimic a small single-VPS core budget), seeds <strong>60 rooms, 1,000 users, and 100,000 bookings</strong> with realistic v0 un-optimised code (N+1 booking counts in <code>list</code>, unindexed <code>ILIKE</code> in <code>search</code>, unindexed <code>room_id</code> in <code>detail</code>/<code>write</code>, synchronous <code>pbkdf2Sync</code> in <code>login</code>, and a 4-connection TCP pool), and spawns the RoomFlow v0 API in a <strong>separate child process</strong> on <code>127.0.0.1:19712</code>.</p>

<p>To prove why a single-endpoint closed-model benchmark lies about your baseline, Demo 2 runs <strong>two phases on the exact same RoomFlow v0 server</strong>: first, ApacheBench <code>ab 2.3</code> alone on <code>GET /api/v1/rooms/1</code> (closed model <code>c=4, n=120</code>); second, our real <strong>Open-Model 5-Endpoint Baseline v0</strong> (1,000 ms warm-up excluded &rarr; 3,000 ms measured at <code>150 RPS</code> with 45/22/18/10/5 mix and <code>maxVUs = 180</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-14-1-moc/02-baseline-roomflow-v0-pg.mjs (core excerpt: server telemetry &amp; pool)</span>
const pool = new PgPool(pgPort, { maxSize: POOL_SIZE, poolTimeoutMs: 1500, appName: &#39;roomflow-v0-api&#39; });
await pool.prewarm();

<span class="tok-comment">// Exposed at GET /internal/telemetry after resetting counters post-warmup</span>
const cpuDelta = process.cpuUsage(cpuBase);
const wallMs = Math.max(1, performance.now() - wallBase);
const cpuPct = Number((((cpuDelta.user + cpuDelta.system) / 1000 / wallMs) * 100).toFixed(1));
const elu = performance.eventLoopUtilization(eluBase);
const elLagP95Ms = Number((elDelay.percentile(95) / 1e6).toFixed(2));
<span class="tok-comment">// pool.stats() reports maxSize, peakActive, peakQueue, waitP95Ms, execP95Ms, timeouts</span></code></pre>

<p>Run Demo 2 on your machine (Node 22+ and PostgreSQL installed; takes ~7 seconds and saves <code>chay/perf-14-1-moc/baseline-v0.json</code>):</p>

<pre><code class="language-bash">node chay/perf-14-1-moc/02-baseline-roomflow-v0-pg.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, single run &mdash; numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: BASELINE v0 ROOMFLOW CAPSTONE (5 ENDPOINTS + REAL POSTGRESQL 14.19) ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 (port 19713) | API port 19712 | Pool=4
Dataset: rooms=60 | users=1000 | bookings=100000 (un-indexed v0 baseline)

--- PHASE A: NAIVE SINGLE-ENDPOINT ab (Closed model c=4, n=120, GET /api/v1/rooms/1) ---
  ab single-route (/api/v1/rooms/1): RPS=4982.56 | p50=1ms | p95=1ms | p99=2ms | failed=0
  (Notice: ab alone hides login CPU blocking, search full-scan, list N+1, and cross-endpoint pool queue!)

--- PHASE B: OPEN-MODEL 5-ENDPOINT BASELINE v0 (Warmup 1000ms -&gt; Measure 3000ms @ 150 RPS) ---
  Endpoint   Mix   Reqs   OK   Err%    p50(ms)   p95(ms)   p99(ms)   SLO(p95)   Status
  list       45%   204   204    0.0%    1474.3    1851.8    1861.2  &lt;= 60ms    FAIL
  search     22%    98    98    0.0%     116.1     192.4     200.0  &lt;=120ms    FAIL
  detail     18%    81    81    0.0%     194.4     334.7     348.1  &lt;= 50ms    FAIL
  write      10%    44    44    0.0%     194.4     331.2     345.0  &lt;=150ms    FAIL
  login       5%    23    23    0.0%     102.7     183.3     184.6  &lt;=250ms    PASS

--- SYSTEM TELEMETRY &amp; POOL SNAPSHOT (BASELINE v0) ---
  Throughput : scheduled=450 | completed=450 | dropped=0 | actual_RPS=106.7 (target 150)
  Global Lat : p50=291.4ms | p95=1836.0ms | p99=1858.5ms | err=0.00%
  App CPU/EL : cpu=11.2% | elu=15% | event_loop_lag_p95=11.21ms
  DB Pool    : max=4 | peakActive=4/4 | peakQueue=130 | poolWait_p95=166.96ms | dbExec_p95=8.89ms | timeouts=0
  PG Server  : pg_stat_activity_conns=4 | total_pool_queries=3023
  Top 3 SQL (preview for Lesson 14.2):
    12989.0ms | calls=2448 | SELECT count(*) AS c FROM bookings WHERE room_id = $1 AND status = $2
    2329.6ms | calls=98 | SELECT r.id, r.code, count(b.id) AS matched FROM bookings b JOIN rooms
    216.2ms | calls=44 | SELECT count(*) FROM bookings WHERE room_id = $1 AND slot_date = $2
  BASELINE v0 GATE VERDICT: FAIL (4/5 endpoints breached SLO)
  Saved ledger: chay/perf-14-1-moc/baseline-v0.json</div>

<p>Pause and read those numbers like a senior performance engineer &mdash; every single figure tells a concrete story:</p>
<ol>
  <li><strong>Phase A vs Phase B is night and day:</strong> ApacheBench <code>ab</code> hammering <code>GET /api/v1/rooms/1</code> alone reported <strong>4,982.56 RPS</strong> and <code>p95 = 1 ms</code>. Under the real 5-endpoint open-model mix, that <em>exact same route</em> (<code>detail</code>) exploded to <code>p95 = 334.7 ms</code> (<code>p99 = 348.1 ms</code>) &mdash; more than <strong>300&times; slower</strong> &mdash; because it was trapped behind other endpoints queuing for the 4-slot database pool!</li>
  <li><strong>Zero dropped iterations proves the test is valid:</strong> <code>scheduled = 450 | completed = 450 | dropped = 0</code>. The load generator delivered every single scheduled request; <code>actual_RPS = 106.7</code> is lower than the <code>150 RPS</code> arrival rate purely because the server&#39;s backlog took an extra ~1.2 seconds to drain after the 3-second dispatch window ended.</li>
  <li><strong>CPU + Pool telemetry points straight to the bottleneck class before we even open a profiler:</strong> Look at <code>App CPU = 11.2%</code> and <code>ELU = 15%</code> &mdash; the Node.js process is mostly idle waiting on I/O, though <code>event_loop_lag_p95 = 11.21 ms</code> already hints at synchronous work in <code>login</code>. Meanwhile, <code>DB Pool</code> is pinned at <code>peakActive = 4/4</code> with <code>peakQueue = 130</code> waiting queries! Look at the ratio: <code>dbExec_p95</code> is only <strong>8.89 ms</strong>, yet <code>poolWait_p95</code> is <strong>166.96 ms</strong> &mdash; queries spend nearly <strong>19&times; longer standing in line for a pool connection</strong> than actually running inside PostgreSQL, because 204 calls to <code>list</code> spawned <strong>2,448</strong> child count queries!</li>
  <li><strong>Clean handoff to Lesson 14.2:</strong> Notice we did <em>not</em> start fixing anything yet. We froze the full JSON snapshot in <code>chay/perf-14-1-moc/baseline-v0.json</code> (4/5 endpoints failing SLO) so <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">Lesson 14.2</a> can profile CPU, dissect <code>pg_stat_statements</code> + <code>EXPLAIN (ANALYZE, BUFFERS)</code>, and rank fixes by impact.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Trusting a single-endpoint <code>ab</code> test as your baseline.</strong> ApacheBench (<code>ab</code>) is a <strong>closed-model</strong>, single-URL tool: each of its <code>-c</code> connections waits for a reply before sending the next request, and it never mixes heavy N+1 lists, searches, writes, and CPU-heavy logins onto the same connection pool and event loop. If you record <code>ab</code>&#39;s <code>4,982 RPS / 1 ms</code> as your baseline for <code>/api/v1/rooms/:id</code>, you will think the route is invincible &mdash; right until morning registration launches and cross-endpoint pool queuing pushes it past 330 ms.</p></div>

<h3>6. Defeating &ldquo;phantom baselines&rdquo;: 3-run median protocol and noise isolation (Demo 3)</h3>

<p>Suppose you run Baseline v0 once and see <code>p95 = 716 ms</code>. Next week, after a minor refactor, you run it again and see <code>p95 = 6.6 ms</code> &mdash; did you just achieve a 100&times; speedup, or was your first run poisoned by a cold JIT/cache and an overlapping backup cron? If your baseline itself has wild run-to-run variance, <strong>every before/after claim in Lesson 14.3 and 14.4 becomes worthless</strong>.</p>

<p>To lock a trustworthy baseline on staging (especially on shared cloud VMs or a single VPS), follow the <strong>3-Run Reproducibility Protocol</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Isolate Window</span><span class="lz-d">Confirm no deploys, cron backups, or other developers&#39; tests overlap on the staging host.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Exclude Warm-Up</span><span class="lz-d">Run warm-up traffic until JIT, TCP pools, and OS page cache settle, then reset server/DB stats.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Repeat 3&times;</span><span class="lz-d">Execute 3 identical measurement windows back-to-back under the exact same manifest.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Median &amp; Spread</span><span class="lz-d">Report the <strong>median</strong> of the 3 runs and verify <code>spread = (max - min) / median &lt;= 15%</code>. If spread exceeds 15%, throw the run away and find the noise source.</span></div>
</div>

<p>Let us prove how dramatically cold-start + overlapping background jobs distort a single-run baseline in <strong>Demo 3</strong> (<code>chay/perf-14-1-moc/03-chong-nhieu-trung-vi-3-lan.mjs</code>, separate server process on <code>127.0.0.1:19714</code>, open model <code>80 RPS &times; 1.5 s</code>):</p>

<pre><code class="language-bash">node chay/perf-14-1-moc/03-chong-nhieu-trung-vi-3-lan.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>

<div class="out">=== DEMO 3: BASELINE REPRODUCIBILITY — DIRTY SINGLE RUN VS CLEAN 3-RUN MEDIAN ===
Env: darwin arm64 | Node v26.8.1 | Open model 80 RPS x 1500ms

--- PHASE A (BEFORE): DIRTY BASELINE (Cold start + overlapping background job) ---
  Dirty Run 1 : n=120 | p50=44.12ms | p95=715.98ms | p99=763.1ms  &lt;-- POLLUTED!

--- PHASE B (AFTER): CLEAN 3-RUN PROTOCOL (Isolated + Warmup excluded + 3 Repeats) ---
  Warm-up (excluded): n=64 | p95=6.58ms
  Clean Run 1 : n=120 | p50=6.29ms | p95=6.44ms | p99=6.47ms
  Clean Run 2 : n=120 | p50=6.44ms | p95=6.62ms | p99=6.65ms
  Clean Run 3 : n=120 | p50=6.35ms | p95=6.58ms | p99=6.68ms

--- COMPARISON (DIRTY VS CLEAN MEDIAN) ---
  Clean Median (3 runs): p50=6.35ms | p95=6.58ms | p99=6.65ms
  p95 Spread across 3 runs: 2.7% (min=6.44ms, max=6.62ms, limit &lt;= 15%)
  Dirty vs Clean p95: 715.98ms vs 6.58ms (108.8x inflated by cold-start + overlap!)
  REPRODUCIBILITY GATE: PASS (baseline v0 locked!)</div>

<p>Look at that difference: the dirty single run inflated <code>p95</code> by <strong>108.8&times;</strong> (<code>715.98 ms</code> vs <code>6.58 ms</code>) purely because cold requests collided with an overlapping background job. After isolating the host, excluding warm-up, and taking the median of 3 clean repeats, the spread dropped to just <strong>2.7%</strong> (<code>6.44&ndash;6.62 ms</code>) &mdash; a rock-solid baseline you can trust when comparing every single optimisation in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Lesson 14.3</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Saving a single noisy run and celebrating a &ldquo;100&times; optimisation&rdquo; next week.</strong> If your baseline was measured while a weekly disk-cleanup cron, a backup dump, or a teammate&#39;s test was running on staging, your &ldquo;after&rdquo; run during a quiet hour will look miraculously faster even if your code change did nothing. Always verify 3-run spread (<code>&lt;= 15%</code>) and log host CPU/background processes in your Run Manifest. Note also that Demo 2 and Demo 3 use short 1.5&ndash;3 s windows for instant classroom execution; on real staging, run at least 3&ndash;5 minutes per steady-state window so every endpoint (including 5% <code>login</code>) collects enough samples for reliable <code>p95/p99</code>.</p></div>

<h3>7. &ldquo;What if&hellip;?&rdquo; scenarios, real-world incidents, and the attacker&#39;s angle</h3>

<h4>Three &ldquo;What if&hellip;?&rdquo; scenarios you will hit on real projects</h4>
<ul>
  <li><strong>What if your project is brand new and has NO nginx production logs yet to calculate the 5-endpoint traffic ratio?</strong> Start with an explicit, documented hypothesis derived from user journeys (for example, 45/22/18/10/5 for a browse-heavy booking app, or 25/15/15/35/10 during an exam-submission burst), mark it <code>ASSUMED_MIX</code> in your Run Manifest, and replace it with real log ratios the very first week after launch.</li>
  <li><strong>What if your company (or your personal VPS like <code>cuongthai.com</code>) has NO separate staging server?</strong> Never blindly blast production during business hours. Either spin up an isolated ephemeral clone with the exact same Docker Compose limits and seeded data volume on a dedicated test VPS, or follow the strict low-traffic production protocol from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a> (advance notice, read-only shadow/canary, strict kill switch).</li>
  <li><strong>What if Baseline v0 already PASSES all 5 SLOs at 150 RPS?</strong> Do not stop at &ldquo;it passed!&rdquo; Run a stepped ramp / breakpoint test (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>) to find the <em>exact</em> RPS where the first endpoint breaches its SLO or hits the knee of the curve &mdash; that gives you your true headroom before peak season.</li>
</ul>

<h4>Real-world incidents that show why Baselines &amp; Staging Parity matter</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour presale (15/11/2022):</strong> Both collapsed under real launch-day demand when realistic end-to-end mixed workloads (login, search, queues, and transactional writes running simultaneously) overwhelmed downstream bottlenecks that isolated functional checks never exposed.</li>
  <li><strong>GitLab.com database outage (31/01/2017):</strong> Heavy spam load lagged replication, and when an engineer accidentally wiped the primary data directory, recovery had to fall back to an LVM snapshot originally taken for <em>staging</em>, losing roughly six hours of data &mdash; a sobering reminder of how closely staging discipline, backup verification, and load behaviour intersect.</li>
  <li><strong>Cloudflare outage (18/11/2025):</strong> A ClickHouse permission change doubled a generated Bot Management feature file past a pre-allocated 200-feature limit in the FL2 Rust proxy, triggering widespread 5xx errors that initially looked like a massive DDoS attack (compounded by a coincidental status-page failure). Lesson for baseline runs: always verify system telemetry across layers rather than guessing from a single symptom.</li>
</ul>

<h4>The attacker&#39;s angle &mdash; and how to defend</h4>
<p>Notice which two endpoints in our 5-route baseline hurt RoomFlow v0 the hardest: <code>GET /api/v1/rooms</code> (N+1 fan-out saturating the DB pool) and <code>POST /api/v1/auth/login</code> (synchronous CPU hashing) plus unindexed <code>GET /api/v1/rooms/search</code>. Attackers actively hunt for exactly these <strong>asymmetric-cost endpoints</strong> (application-layer DoS: 1 tiny HTTP request forces 13 SQL scans or heavy CPU work), and they also scan for publicly exposed staging servers where teams copied real user PII or left bypass headers (like <code>X-Load-Test-Bypass</code>) active. Defense checklist: (1) put staging behind VPN/firewall allow-lists (never <code>0.0.0.0/0</code> without auth, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy to VPS 12.3</a>), (2) use synthetic seeded data with zero real PII, (3) enforce per-IP and per-account rate limits (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>; you will study layer-7 flood defenses in depth in <a href="/courses/ddos-protection">/courses/ddos-protection</a>), and (4) remember the legal boundary from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only load-test systems you own or have written authorisation to test, and keep all local demos strictly on <code>127.0.0.1</code>.</p>

<h3>8. How companies do it in production engineering teams</h3>

<ul>
  <li><strong>Baseline Charter in Git before sprint work starts:</strong> Performance engineers commit <code>perf/baseline-charter.md</code> and <code>k6/baseline.js</code> in a PR reviewed by the tech lead and DBA so SLO numbers and endpoint ratios are agreed before any optimisation ticket begins.</li>
  <li><strong>Dedicated <code>#perf-runs</code> booking calendar:</strong> On shared staging environments, teams reserve a 30-minute window in Slack/Teams, silence non-critical staging alerts during the window, and pause staging CD pipelines so deployments never collide with a baseline run.</li>
  <li><strong>Immutable Baseline Ledger per release tag:</strong> Every baseline run stores <code>baseline-v0.json</code> alongside the exact Git commit SHA, container image digests, DB row counts, and Grafana snapshot links &mdash; making before/after diffs auditable months later.</li>
  <li><strong>Full-stack correlation on one timeline:</strong> k6 metrics (<code>experimental-prometheus-rw</code>) are plotted directly above Node.js CPU/ELU, HikariCP/Prisma pool wait queues, and PostgreSQL active sessions so the whole team reads the same evidence in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">Lesson 14.2</a>.</li>
</ul>

<h3>9. What interviewers will ask</h3>

<ol>
  <li><strong>Intern / Fresher &mdash; &ldquo;Before optimising a slow API, what is the very first thing you do, and what numbers do you record?&rdquo;</strong>
    <p><em>Model answer:</em> Lock a reproducible Baseline v0 on a staging environment with realistic data volume <em>before</em> changing any code. Record per-endpoint <code>p50/p95/p99</code> (OK responses separately from errors), target vs actual RPS, error rate, plus server CPU/event-loop lag and database connection-pool usage (active, queue depth, wait time).<br>
    <em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why isn&#39;t global <code>p95</code> alone enough?&rdquo; &rarr; A high-volume fast route (45&ndash;80% reads) mathematically buries a slow low-volume critical route (5&ndash;10% writes/logins), and client latency alone cannot distinguish CPU saturation from DB pool queuing.<br>
    <em>Common mistake:</em> Jumping straight to &ldquo;I would add Redis or indexes first&rdquo; without baseline numbers or SLO criteria.</p>
  </li>
  <li><strong>Junior (1&ndash;2 years) &mdash; &ldquo;Why did you choose an open-model 5-endpoint k6 scenario instead of running <code>ab</code> on each endpoint one by one?&rdquo;</strong>
    <p><em>Model answer:</em> Two reasons: (1) <code>ab</code> uses a closed model where each connection waits for a response before sending the next request, hiding queue growth under saturation (coordinated omission); (2) testing routes one by one hides shared-resource contention &mdash; as Demo 2 showed, <code>GET /api/v1/rooms/:id</code> ran at 1 ms alone in <code>ab</code> but jumped to 334.7 ms when sharing the 4-connection DB pool with N+1 list queries and searches.<br>
    <em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;How do you verify your open-model load generator didn&#39;t fall behind?&rdquo; &rarr; Check <code>dropped_iterations == 0</code>, generator CPU &lt; 70%, and <code>vus &lt; vus_max</code>.<br>
    <em>Common mistake:</em> Saying &ldquo;k6 is newer and prettier than <code>ab</code>&rdquo; without explaining open vs closed workload models or cross-endpoint contention.</p>
  </li>
  <li><strong>Mid-level (2&ndash;3 years) &mdash; &ldquo;Your Baseline v0 run shows App CPU at 11%, DB query execution <code>p95</code> at 9 ms, yet endpoint <code>p95</code> is 335 ms and <code>poolWait_p95</code> is 167 ms. What does that immediately tell you?&rdquo;</strong>
    <p><em>Model answer:</em> The Node.js CPU is not saturated and individual SQL statements are not 300 ms monsters; requests are spending nearly 19&times; longer queued waiting for a free database connection (<code>peakQueue = 130</code> on <code>max = 4</code>) than executing SQL. Next step (before blindly increasing pool size) is to check <code>pg_stat_statements</code> call counts for N+1 query amplification and inspect missing indexes.<br>
    <em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why not just raise pool size from 4 to 100 right away?&rdquo; &rarr; Raising pool size without fixing N+1 shifts queuing from the Node.js pool to PostgreSQL CPU/locks and risks exhausting <code>max_connections</code> across instances (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>).<br>
    <em>Common mistake:</em> Seeing low App CPU (11%) and concluding &ldquo;Node.js is healthy, let&#39;s scale horizontally&rdquo; &mdash; adding more API replicas with N+1 makes the PostgreSQL pool bottleneck worse.</p>
  </li>
  <li><strong>Senior / SRE (3+ years) &mdash; &ldquo;How do you prevent a noisy staging environment from invalidating your baseline before/after report?&rdquo;</strong>
    <p><em>Model answer:</em> Enforce a 5-gate fail-closed pre-flight check (staging env handshake, dataset parity, sandboxed third parties, 5-route smoke, notice window), exclude a dedicated warm-up phase, reset DB/app telemetry post-warmup, execute at least 3 identical steady-state runs, take the median, and enforce a reproducibility spread gate (e.g. <code>(max - min) / median &lt;= 15%</code>). If spread fails, pause and hunt overlapping crons/deploys or noisy neighbors before touching application code.<br>
    <em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;What if staging hardware is half the size of production?&rdquo; &rarr; Never multiply staging RPS linearly by 2&times; to claim production capacity; use staging for relative before/after ratios and bottleneck discovery, then validate headroom safely with canary/RUM or planned capacity math (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>).<br>
    <em>Common mistake:</em> Running one 30-second test without warm-up or repeat checks and pasting the best-looking run into a slide deck.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run the Pre-flight Guard (Demo 1):</strong> Run <code>node chay/perf-14-1-moc/01-preflight-staging-guard.mjs</code>. Confirm Case A is blocked on 5 failed gates and Case B prints <code>PREFLIGHT PASSED (5/5 gates)</code> with a locked <code>MANIFEST</code>. Next, edit <code>MIN_BOOKINGS_ROWS</code> in <code>01-preflight-staging-guard.mjs</code> temporarily from <code>20000</code> to <code>80000</code> and verify Gate 3 blocks Case B automatically (then revert it).</li>
  <li><strong>Capture your own Baseline v0 on real PostgreSQL (Demo 2):</strong> Ensure you have <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, then run <code>node chay/perf-14-1-moc/02-baseline-roomflow-v0-pg.mjs</code>. Open <code>chay/perf-14-1-moc/baseline-v0.json</code> and compare your machine&#39;s <code>list p95</code>, <code>detail p95</code>, <code>poolWait_p95</code>, and <code>ab</code> single-route <code>p95</code>.</li>
  <li><strong>Verify the Reproducibility Protocol (Demo 3):</strong> Run <code>node chay/perf-14-1-moc/03-chong-nhieu-trung-vi-3-lan.mjs</code> and observe how <code>Dirty Run 1</code> inflates <code>p95</code> compared to <code>Clean Median (3 runs)</code> and verify <code>p95 Spread &lt;= 15%</code>.</li>
  <li><strong>Update your Capstone Ledger (<code>perf-log.md</code>):</strong> Append a new section <code>## Capstone 14.1 — Baseline v0</code> to your project&#39;s <code>perf-log.md</code> containing: your 5 chosen endpoints + traffic mix, your pre-written SLO table, your staging notice template, and the exact numbers from <code>chay/perf-14-1-moc/baseline-v0.json</code> (keep this file untouched &mdash; you will diagnose these exact numbers in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">Lesson 14.2</a>).</li>
</ol>
<p><strong>Done when:</strong> <code>01-preflight-staging-guard.mjs</code> passes 5/5 gates in Case B, <code>02-baseline-roomflow-v0-pg.mjs</code> finishes with <code>dropped=0</code> and generates a valid <code>chay/perf-14-1-moc/baseline-v0.json</code> recording all 5 endpoints + CPU + pool metrics, <code>03-chong-nhieu-trung-vi-3-lan.mjs</code> prints <code>REPRODUCIBILITY GATE: PASS</code>, and your <code>perf-log.md</code> has the locked Baseline v0 table ready for Lesson 14.2.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Baseline v0</span><span class="v">The first locked, reproducible performance measurement of an un-optimised system used as the reference anchor for all before/after comparisons.</span></div>
<div class="kv"><span class="k">SLO Charter</span><span class="v">A written pre-test contract specifying per-endpoint latency, error, validity, and guardrail pass/fail thresholds before running load.</span></div>
<div class="kv"><span class="k">Open Workload Model</span><span class="v">A load-generation model that dispatches requests at a fixed arrival rate regardless of server slowness, preventing coordinated omission.</span></div>
<div class="kv"><span class="k">Pre-flight Guard</span><span class="v">Automated fail-closed checks (target env, ticket cap, dataset parity, 3rd-party sandbox, 5-route smoke) run before firing load.</span></div>
<div class="kv"><span class="k">Run Manifest</span><span class="v">Immutable metadata snapshot (commit SHA, runtime versions, dataset size, config flags, timestamp) attached to every baseline measurement.</span></div>
<div class="kv"><span class="k">Pool Wait Latency</span><span class="v">Time a query spends queued in the application waiting for a free database connection slot before PostgreSQL even sees the SQL.</span></div>
<div class="kv"><span class="k">Reproducibility Spread</span><span class="v">Relative dispersion <code>(max - min) / median</code> across repeated clean runs used to prove a baseline is stable rather than noise.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Never edit application code before locking a reproducible <strong>Baseline v0</strong>; without honest before-numbers, no optimisation claim can be verified.</li>
  <li>Cover all five workload profiles with <strong>5 critical endpoints</strong> (list, search, detail, write, login) weighted by real traffic ratios and graded by individual per-endpoint SLOs.</li>
  <li>Use an <strong>open-model scenario</strong> (k6 <code>constant-arrival-rate</code>) with <code>SharedArray</code>, post-warmup <code>startTime</code>, and <code>dropped_iterations == 0</code> &mdash; a single-route closed <code>ab</code> test hides cross-endpoint pool contention (Demo 2: <code>1 ms</code> vs <code>334.7 ms</code>).</li>
  <li>Always announce staging load tests in advance and run a <strong>5-gate fail-closed pre-flight check</strong> so you never hit production, tiny datasets, missing routes, or live third-party APIs (Demo 1).</li>
  <li>Record all four layers together &mdash; <code>p50/p95/p99</code>, RPS, errors, CPU/ELU/event-loop lag, and DB pool active/queue/wait &mdash; into <code>baseline-v0.json</code> so bottleneck diagnosis in Lesson 14.2 starts with facts.</li>
  <li>Exclude warm-up, isolate the host from overlapping jobs, repeat at least 3 runs, and check median + spread (<code>&lt;= 15%</code>) so you never lock a phantom baseline (Demo 3: <code>108.8&times;</code> noise inflation vs <code>2.7%</code> clean spread).</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Full reference for scenarios, executors, SharedArray, tags, and thresholds used in our 5-endpoint Baseline v0 script.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Open and Closed Models</span><span class="lc-sub">Official explanation of why arrival-rate executors prevent coordinated omission on web APIs.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How to anchor operational SLOs by traffic class and turn them into measurable engineering gates.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Official reference for resetting and querying cumulative SQL execution statistics captured alongside Baseline v0.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Docs — ab (ApacheBench)</span><span class="lc-sub">Flags and behaviour of the closed-model single-URL tool contrasted with our open-model baseline in Demo 2.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of Jan 31, 2017</span><span class="lc-sub">Real incident illustrating replication lag under load and the operational role of staging snapshots.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 &middot; Bài 14.1 &middot; Dự án cuối khoá</span>
<h2>Mốc ban đầu (Baseline v0): khoá SLO, dựng kịch bản mô hình mở 5 endpoint và ghi những con số trung thực đầu tiên</h2>
<p class="lead">Toàn bộ kiến thức bạn đã học từ Chương 0 tới Chương 13 nay hội tụ vào một dự án cuối khoá thực chiến: đo tải và tối ưu <strong>RoomFlow</strong> (một API chạy trên đúng kiến trúc Node.js + PostgreSQL + Redis + nginx như <code>cuongthai.com</code>). Trước khi đụng vào một chỉ mục (index), viết lại một câu SQL hay thêm một khoá Redis nào, bạn PHẢI khoá được một <strong>Mốc ban đầu (Baseline v0)</strong> trung thực và tái lập được. Học xong bài này, bạn sẽ biết cách chọn <strong>5 endpoint trọng yếu</strong>, viết <strong>Bản cam kết SLO (SLO Charter)</strong> trước khi đo, dựng <strong>kịch bản Grafana k6 mô hình mở</strong> với tỉ lệ lưu lượng thật, chạy <strong>kiểm tra tiền bay trên staging có báo trước</strong>, và ghi trọn bảng số đầu tiên gồm <code>p50/p95/p99</code>, RPS, lỗi, CPU, độ trễ vòng lặp sự kiện và connection pool PostgreSQL.</p>
<p class="note-ct"><strong>RoomFlow là hệ thống mẫu, không phải dự án của bạn.</strong> Hãy học cách làm ở đây rồi tự áp dụng cho API của mình: endpoint của bạn, dữ liệu của bạn, con số của bạn. Đừng chép danh sách index hay đoạn mã làm đáp án.</p>

<h3>1. Mở đầu dự án cuối khoá: vì sao Mốc ban đầu (Baseline v0) quyết định giá trị của cả 4 bài Chương 14</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 &mdash; SLO, ngân sách lỗi, tốc độ đốt</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy lên VPS 14.1 &mdash; Dev, staging và production</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 &mdash; Đo API của bạn</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Đọc log từ A&ndash;Z 10.2 &mdash; Access &amp; error log nginx</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 &mdash; Connection pool</a>: bạn đã nắm định nghĩa SLI/SLO, nguyên tắc một ảnh nhiều cấu hình cho staging, cách chạy bài test tải cơ bản, các trường log nginx và cơ chế hàng đợi pool. Ở đây chúng ta <strong>không</strong> giảng lại những nền tảng đó &mdash; chúng ta ghép tất cả thành một <strong>quy trình chốt Mốc ban đầu (Baseline v0)</strong> kỷ luật làm bệ phóng cho cả Chương 14.</p></div>

<p>Hãy hình dung <strong>Baseline v0 (mốc ban đầu)</strong> giống như <strong>buổi tổng duyệt của quán phở giờ trưa</strong> ba ngày trước ngày khai trương. Trước khi vội đi mua nồi nước dùng to hơn hay thuê thêm phụ bếp, bạn mở cửa đón một dòng khách có tỉ lệ như thật (phần đông gọi bát thường, một số gọi thêm món riêng, vài người vừa thanh toán vừa gọi món mới) rồi cầm kẹp giấy ghi thật trung thực: mỗi phút ra được bao nhiêu bát (<strong>thông lượng &mdash; throughput</strong>), 5 người xui nhất trong 100 khách phải chờ bao lâu (<strong><code>p95</code></strong>), có bao nhiêu bát bị vỡ/hủy (<strong>tỉ lệ lỗi</strong>), bếp nóng tới mức nào (<strong>CPU</strong>) và hàng kẹp phiếu chờ bàn dài tới đâu (<strong>connection pool queue</strong>). Không có tờ kẹp giấy buổi tổng duyệt đó, tuần sau mua bếp mới cũng chẳng chứng minh được gì &mdash; bạn không biết mình làm quán nhanh hơn 5 lần hay vô tình làm cháy nồi nước dùng.</p>

<p>Chương 14 là một chiến dịch kỹ thuật 4 bước nối đuôi nhau. Hãy nhìn cách mọi bài phía sau đều bám chặt vào đúng bộ dữ liệu bạn khoá hôm nay ở Bài 14.1:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 14.1</span><span class="lz-t">Mốc ban đầu v0 (Hôm nay)</span><span class="lz-d">Chọn 5 endpoint trọng yếu, khoá SLO &amp; kịch bản mô hình mở, qua cổng tiền bay staging, lưu <code>baseline-v0.json</code> (p50/p95/p99, RPS, lỗi, CPU, pool).</span></div>
<div class="lz-step"><span class="lz-k">Bài 14.2</span><span class="lz-t">Tìm nút thắt</span><span class="lz-d">Gắn CPU profiler, soi top 10 <code>pg_stat_statements</code> và quét bảng USE trên ĐÚNG tải Baseline v0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">xem Bài 14.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bài 14.3</span><span class="lz-t">Tối ưu từng bước một</span><span class="lz-d">Sửa mỗi lần MỘT thứ (index, N+1, pool, cache, crypto chặn event loop) rồi đo lại trên cùng kịch bản (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">xem Bài 14.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bài 14.4</span><span class="lz-t">Báo cáo &amp; Chốt chặn CI</span><span class="lz-d">Tổng hợp bảng trước&ndash;sau, ước lượng dung lượng mùa cao điểm, gắn cổng k6 vào CI và kể trong phỏng vấn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">xem Bài 14.4</a>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; &ldquo;Tiện tay sửa mấy lỗi thấy rõ&rdquo; trước khi ghi Baseline v0.</strong> Rất nhiều sinh viên mới thực tập đọc repo thấy thiếu index hoặc thấy <code>pbkdf2Sync</code> là lập tức sửa trước rồi mới chạy bài đo đầu tiên. Hậu quả là bạn mất vĩnh viễn con số &ldquo;trước khi sửa&rdquo;: bạn không thể chứng minh với tech lead (hay nhà tuyển dụng) rằng bản v0 tệ tới mức nào và công sức của bạn cải thiện được 10% hay 10 lần. Luật số 1 của Chương 14: <strong>KHÔNG sửa dù chỉ một dòng code ứng dụng cho tới khi <code>baseline-v0.json</code> đã được khoá và kiểm tra tái lập xong.</strong></p></div>

<h3>2. Chọn 5 endpoint quan trọng và khoá bảng SLO trước khi bắn tải</h3>

<p>Một backend thực tế như RoomFlow hay <code>cuongthai.com</code> có hàng chục route. Bạn không nhét cả 80 route vào kịch bản mốc ban đầu &mdash; kịch bản sẽ cồng kềnh và khó quy kết nguyên nhân. Thay vào đó, ta chọn <strong>5 endpoint đại diện cho 5 kiểu tải tài nguyên khác nhau</strong> của hầu hết mọi hệ thống web, rồi rút tỉ lệ lưu lượng từ access log nginx thật (xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Danh sách (List) &mdash; <code>GET /api/v1/rooms?page=1&amp;limit=12</code> (45% lưu lượng)</div><div class="lz-nsub">Route đọc nhiều nhất. Dễ lộ truy vấn N+1, phân trang <code>OFFSET</code> sâu, payload JSON phình to và khuếch đại số lượt mượn connection pool. Trên <code>cuongthai.com</code>: trang danh sách khoá học / feed bài viết.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tìm kiếm (Search) &mdash; <code>GET /api/v1/rooms/search?q=&lt;term&gt;</code> (22% lưu lượng)</div><div class="lz-nsub">Route lọc và tìm văn bản có tham số đổi liên tục. Dễ lộ thiếu index, quét toàn bảng (<code>Seq Scan</code>) với <code>ILIKE &#39;%...%&#39;</code> và tỉ lệ trượt cache cao. Trên <code>cuongthai.com</code>: tìm kiếm bài học/tài liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chi tiết (Detail) &mdash; <code>GET /api/v1/rooms/:id</code> (18% lưu lượng)</div><div class="lz-nsub">Tra cứu theo khoá chính kèm vài dòng lịch sử gần nhất. Đáng lẽ phải cực nhanh; khi đuôi <code>p95</code> của nó vọt cao dưới tải trộn, nó đóng vai &ldquo;chim hoàng yến trong hầm mỏ&rdquo; báo hiệu nghẽn pool hoặc kẹt event loop dùng chung. Trên <code>cuongthai.com</code>: API mở một bài học.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ghi (Write) &mdash; <code>POST /api/v1/bookings</code> (10% lưu lượng)</div><div class="lz-nsub">Giao dịch nghiệp vụ lõi (<strong>Tier 0</strong> &mdash; ưu tiên sống còn). Chạm vào kiểm tra trùng lịch, khoá dòng, ghi nhật ký WAL của PostgreSQL và xoá/làm mới cache. Trên <code>cuongthai.com</code>: nộp bài kiểm tra/tiến độ học hoặc tạo việc trên CT Work.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đăng nhập (Login) &mdash; <code>POST /api/v1/auth/login</code> (5% lưu lượng)</div><div class="lz-nsub">Lưu lượng ít nhưng nặng CPU do băm mật khẩu (<code>pbkdf2</code>/<code>scrypt</code>/<code>bcrypt</code>) và phát hành token. Chỉ cần 5% lưu lượng mà gọi hàm băm đồng bộ là đủ làm đứng khựng cả vòng lặp sự kiện (event loop) Node.js.</div></div></div>
</div>

<p>Tiếp theo, áp dụng đúng kỷ luật của <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>: viết sẵn <strong>Bản cam kết SLO (SLO Charter)</strong> <em>TRƯỚC</em> khi bấm chạy để không ai được &ldquo;dời cột gôn&rdquo; sau khi nhìn thấy con số xấu. Mỗi endpoint có ngưỡng <code>p95</code> (chỉ tính phản hồi thành công 2xx) và ngưỡng lỗi riêng, đi kèm <strong>Cổng hợp lệ (Validity Gate)</strong> <code>dropped_iterations == 0</code> và <strong>Hàng rào tài nguyên (System Guardrails)</strong> cho CPU, event loop lag và hàng đợi pool:</p>

<table>
<thead>
<tr><th>Endpoint</th><th>Tỉ lệ</th><th>Hạng (Tier)</th><th>Ngưỡng <code>p95</code> (chỉ 2xx)</th><th>Ngưỡng <code>Lỗi%</code></th><th>Vì sao chọn mức này</th></tr>
</thead>
<tbody>
<tr><td><code>GET /api/v1/rooms</code> (danh sách)</td><td>45%</td><td>Tier 1</td><td><code>&lt;= 60 ms</code></td><td><code>&lt;= 0,5%</code></td><td>Màn hình mở đầu lúc 07:00 mở đăng ký; góp trực tiếp vào LCP trang web.</td></tr>
<tr><td><code>GET /api/v1/rooms/search</code> (tìm kiếm)</td><td>22%</td><td>Tier 1</td><td><code>&lt;= 120 ms</code></td><td><code>&lt;= 0,5%</code></td><td>Ô tìm kiếm trực tiếp; quá ~150&ndash;200 ms người dùng thấy khựng rõ.</td></tr>
<tr><td><code>GET /api/v1/rooms/:id</code> (chi tiết)</td><td>18%</td><td>Tier 1</td><td><code>&lt;= 50 ms</code></td><td><code>&lt;= 0,5%</code></td><td>Tra khoá chính + 10 dòng gần nhất; route đối chuẩn cực nhạy với nghẽn pool.</td></tr>
<tr><td><code>POST /api/v1/bookings</code> (ghi)</td><td>10%</td><td>Tier 0</td><td><code>&lt;= 150 ms</code></td><td><code>&lt;= 0,5%</code></td><td>Hành động lõi của sản phẩm; có kiểm tra chỗ trống + <code>INSERT</code>.</td></tr>
<tr><td><code>POST /api/v1/auth/login</code> (đăng nhập)</td><td>5%</td><td>Tier 0</td><td><code>&lt;= 250 ms</code></td><td><code>&lt;= 0,5%</code></td><td>Cho phép chi phí băm mật khẩu KDF nhưng không được kéo chậm các route khác.</td></tr>
</tbody>
</table>

<p><strong>Lưu ý rất quan trọng:</strong> một Baseline v0 trung thực <em>được kỳ vọng</em> sẽ <code>FAIL</code> nhiều dòng SLO ở bảng trên &mdash; vì bản v0 chưa tối ưu! &ldquo;Trượt SLO&rdquo; ở bước 14.1 KHÔNG phải là bài đo hỏng; đó là một <strong>mốc ban đầu hợp lệ</strong> miễn là máy phát tải đã bắn đủ nhịp (<code>dropped_iterations == 0</code>) và môi trường staging đạt chuẩn.</p>

<h3>3. Kịch bản Grafana k6 mô hình mở với tỉ lệ thật cho 5 endpoint</h3>

<p>Vì sao mốc ban đầu của dự án cuối khoá BẮT BUỘC dùng <strong>mô hình tải mở (open workload model)</strong> với <code>constant-arrival-rate</code> thay vì vòng lặp VU đóng (<code>constant-vus</code>)? Như bạn đã chứng minh ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>, sinh viên bấm đặt phòng lúc 07:00 <strong>không hề đứng chờ</strong> server của bạn xử lý xong rồi người tiếp theo mới bấm. Ở mô hình đóng, server càng chậm thì máy phát tải càng gửi chậm theo (hiện tượng <strong>coordinated omission</strong> &mdash; bỏ sót đồng bộ, xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>), vô tình giấu nhẹm hàng đợi. Ở mô hình mở, request vẫn đổ vào đúng nhịp mục tiêu (<code>150 req/s</code> chia 45/22/18/10/5 cho 5 scenario độc lập) bất kể server đang nghẽn tới đâu.</p>

<p>Hãy chú ý 4 chi tiết chuẩn thực chiến trong kịch bản Grafana k6 dưới đây (kế thừa từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Bài 4.2</a>):</p>
<ol>
  <li><strong>Tách pha khởi động ấm bằng <code>startTime</code>:</strong> scenario <code>warmup</code> chạy 30 giây đầu (kèm <code>gracefulStop: &#39;5s&#39;</code>), cả 5 scenario đo chính bắt đầu sạch sẽ tại <code>startTime: &#39;35s&#39;</code> để độ trễ khởi động nguội không làm bẩn Baseline v0.</li>
  <li><strong>Dùng <code>SharedArray</code> cho tài khoản và từ khoá tìm kiếm:</strong> nạp mảng dữ liệu một lần dùng chung giữa mọi VU để tiết kiệm RAM máy phát tải và tránh trúng cache giả vì lặp đi lặp lại một ID duy nhất.</li>
  <li><strong>Gắn tag từng scenario + <code>expected_response:true</code>:</strong> tách riêng độ trễ của phản hồi 2xx khỏi các lỗi 503/500 trả nhanh, đồng thời đặt chốt <code>http_reqs{scenario:...}: [&#39;count&gt;0&#39;]</code> từ hằng dùng chung để gõ sai tên tag không thể tạo ra kết quả PASS giả.</li>
  <li><strong>Cổng hợp lệ + Nút dừng khẩn cấp:</strong> <code>dropped_iterations: [&#39;count==0&#39;]</code> bắt lỗi máy phát tải hụt hơi, còn <code>http_req_failed</code> gắn <code>abortOnFail: true</code> + <code>delayAbortEval: &#39;65s&#39;</code> (35 s pha ấm + 30 s cửa sổ lấy mẫu cho <code>baseline_v0</code>, vì k6 tính <code>delayAbortEval</code> từ mốc bắt đầu test <code>t=0s</code>) làm công tắc ngắt tự động khi staging vỡ trận.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// k6/roomflow-baseline-v0.js — Kich ban mo hinh MO 5 endpoint Baseline v0 (Grafana k6)</span>
<span class="tok-comment">// (Doan nay khong chay tren may soan — may soan khong cai binary k6;</span>
<span class="tok-comment">//  hanh vi mo hinh mo 5 endpoint tuong duong da chay that tren PostgreSQL o Demo 2 phia duoi.)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;
import { SharedArray } from &#39;k6/data&#39;;
import exec from &#39;k6/execution&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:19712&#39;;
const TICKET_ID = __ENV.TICKET_ID || &#39;PERF-1401&#39;;
const TOTAL_RPS = Number(__ENV.TARGET_RPS || 150);

<span class="tok-comment">// SharedArray chi giu mot ban du lieu trong RAM cho tat ca VU</span>
const SEARCH_TERMS = new SharedArray(&#39;terms&#39;, () =&gt; [
  &#39;projector&#39;, &#39;oscilloscope&#39;, &#39;gpu&#39;, &#39;robotics&#39;, &#39;arduino&#39;, &#39;cnc&#39;,
]);
const USERS = new SharedArray(&#39;users&#39;, () =&gt;
  Array.from({ length: 1000 }, (_, i) =&gt; ({
    email: &#96;sv&#36;{i + 1}@roomflow.local&#96;,
    password: &#39;roomflow-pass-2026&#39;,
    studentCode: &#96;SE18&#36;{String(i + 1).padStart(4, &#39;0&#39;)}&#96;,
  }))
);

const S_LIST = &#39;ep_list&#39;;
const S_SEARCH = &#39;ep_search&#39;;
const S_DETAIL = &#39;ep_detail&#39;;
const S_WRITE = &#39;ep_write&#39;;
const S_LOGIN = &#39;ep_login&#39;;

function openScenario(fnName, rps, preVUs, maxVUs) {
  return {
    executor: &#39;constant-arrival-rate&#39;,
    exec: fnName,
    rate: rps,
    timeUnit: &#39;1s&#39;,
    duration: &#39;5m&#39;,
    startTime: &#39;35s&#39;,      <span class="tok-comment">// bat dau sau 30s warmup + 5s gracefulStop</span>
    gracefulStop: &#39;10s&#39;,
    preAllocatedVUs: preVUs,
    maxVUs,
    tags: { phase: &#39;baseline_v0&#39; },
  };
}

export const options = {
  scenarios: {
    warmup: {
      executor: &#39;constant-arrival-rate&#39;,
      exec: &#39;runList&#39;,
      rate: Math.max(10, Math.round(TOTAL_RPS * 0.25)),
      timeUnit: &#39;1s&#39;,
      duration: &#39;30s&#39;,
      gracefulStop: &#39;5s&#39;,
      preAllocatedVUs: 15,
      maxVUs: 40,
      tags: { phase: &#39;warmup&#39; },
    },
    [S_LIST]:   openScenario(&#39;runList&#39;,   Math.round(TOTAL_RPS * 0.45), 40, 120),
    [S_SEARCH]: openScenario(&#39;runSearch&#39;, Math.round(TOTAL_RPS * 0.22), 20,  60),
    [S_DETAIL]: openScenario(&#39;runDetail&#39;, Math.round(TOTAL_RPS * 0.18), 15,  50),
    [S_WRITE]:  openScenario(&#39;runWrite&#39;,  Math.round(TOTAL_RPS * 0.10), 10,  40),
    [S_LOGIN]:  openScenario(&#39;runLogin&#39;,  Math.round(TOTAL_RPS * 0.05),  8,  30),
  },
  thresholds: {
    <span class="tok-comment">// 1. Cong hop le + nut dung khan cap (65s = 35s pha am + 30s lay mau baseline_v0)</span>
    &#39;dropped_iterations{phase:baseline_v0}&#39;: [&#39;count==0&#39;],
    &#39;http_req_failed{phase:baseline_v0}&#39;: [
      { threshold: &#39;rate&lt;0.05&#39;, abortOnFail: true, delayAbortEval: &#39;65s&#39; },
    ],
    <span class="tok-comment">// 2. SLO rieng tung endpoint (chi tinh 2xx + chot chong go sai tag)</span>
    [&#96;http_req_duration{scenario:&#36;{S_LIST},expected_response:true}&#96;]:   [&#39;p(95)&lt;=60&#39;],
    [&#96;http_req_duration{scenario:&#36;{S_SEARCH},expected_response:true}&#96;]: [&#39;p(95)&lt;=120&#39;],
    [&#96;http_req_duration{scenario:&#36;{S_DETAIL},expected_response:true}&#96;]: [&#39;p(95)&lt;=50&#39;],
    [&#96;http_req_duration{scenario:&#36;{S_WRITE},expected_response:true}&#96;]:  [&#39;p(95)&lt;=150&#39;],
    [&#96;http_req_duration{scenario:&#36;{S_LOGIN},expected_response:true}&#96;]:  [&#39;p(95)&lt;=250&#39;],
    [&#96;http_reqs{scenario:&#36;{S_LIST}}&#96;]:   [&#39;count&gt;0&#39;],
    [&#96;http_reqs{scenario:&#36;{S_SEARCH}}&#96;]: [&#39;count&gt;0&#39;],
    [&#96;http_reqs{scenario:&#36;{S_DETAIL}}&#96;]: [&#39;count&gt;0&#39;],
    [&#96;http_reqs{scenario:&#36;{S_WRITE}}&#96;]:  [&#39;count&gt;0&#39;],
    [&#96;http_reqs{scenario:&#36;{S_LOGIN}}&#96;]:  [&#39;count&gt;0&#39;],
    &#39;checks{phase:baseline_v0}&#39;: [&#39;rate&gt;0.995&#39;],
  },
};

const commonHeaders = { &#39;X-Load-Test-Ticket&#39;: TICKET_ID };

export function runList() {
  const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms?page=1&amp;limit=12&#96;, { headers: commonHeaders });
  check(res, { &#39;list 200 &amp; items&#39;: (r) =&gt; r.status === 200 &amp;&amp; Array.isArray(r.json(&#39;items&#39;)) });
}

export function runSearch() {
  const term = SEARCH_TERMS[exec.scenario.iterationInTest % SEARCH_TERMS.length];
  const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/search?q=&#36;{term}&#96;, { headers: commonHeaders });
  check(res, { &#39;search 200&#39;: (r) =&gt; r.status === 200 &amp;&amp; Array.isArray(r.json(&#39;items&#39;)) });
}

export function runDetail() {
  const roomId = (exec.scenario.iterationInTest % 60) + 1;
  const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/&#36;{roomId}&#96;, { headers: commonHeaders });
  check(res, { &#39;detail 200&#39;: (r) =&gt; r.status === 200 &amp;&amp; r.json(&#39;room.id&#39;) != null });
}

export function runWrite() {
  const u = USERS[exec.scenario.iterationInTest % USERS.length];
  const payload = JSON.stringify({ roomId: (exec.scenario.iterationInTest % 60) + 1, studentCode: u.studentCode });
  const res = http.post(&#96;&#36;{BASE_URL}/api/v1/bookings&#96;, payload, {
    headers: { ...commonHeaders, &#39;Content-Type&#39;: &#39;application/json&#39; },
  });
  check(res, { &#39;write 201 confirmed&#39;: (r) =&gt; r.status === 201 &amp;&amp; r.json(&#39;status&#39;) === &#39;confirmed&#39; });
}

export function runLogin() {
  const u = USERS[exec.scenario.iterationInTest % USERS.length];
  const payload = JSON.stringify({ email: u.email, password: u.password });
  const res = http.post(&#96;&#36;{BASE_URL}/api/v1/auth/login&#96;, payload, {
    headers: { ...commonHeaders, &#39;Content-Type&#39;: &#39;application/json&#39; },
  });
  check(res, { &#39;login 200 token&#39;: (r) =&gt; r.status === 200 &amp;&amp; typeof r.json(&#39;token&#39;) === &#39;string&#39; });
}</code></pre>

<p>Khi chạy trên máy bạn (có cài k6 + Prometheus từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>), lệnh đẩy số liệu trực tiếp lên bảng Grafana cạnh số liệu máy chủ như sau:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chay tren may ban khi da cai k6 (khong chay tren may soan)</span>
K6_PROMETHEUS_RW_SERVER_URL=http://127.0.0.1:9090/api/v1/write &#92;
K6_PROMETHEUS_RW_TREND_STATS="p(50),p(95),p(99)" &#92;
k6 run -o experimental-prometheus-rw &#92;
  -e BASE_URL=http://127.0.0.1:19712 &#92;
  -e TICKET_ID=PERF-1401 &#92;
  -e TARGET_RPS=150 &#92;
  k6/roomflow-baseline-v0.js</code></pre>

<h3>4. Chạy trên staging, báo trước và cổng kiểm tra tiền bay (Demo 1)</h3>

<p>Ngay cả khi bạn bắn vào <strong>staging</strong> (môi trường tiền sản xuất), việc nổ súng mà không báo trước vẫn gây hỗn loạn thật: QA đang kiểm thử tính năng tưởng môi trường chết, cảnh báo staging gọi nhầm người trực, một bạn dev khác tiện tay deploy khởi động lại container giữa chừng (làm hỏng luôn mốc đo của bạn!), hoặc tệp <code>.env</code> bị chép nhầm làm email/tệp rác lọt sang dịch vụ thật. Luôn gửi một <strong>tin nhắn báo trước 5 dòng</strong> vào kênh chung của đội (vd <code>#ops-staging-alerts</code>) trước giờ chạy tối thiểu 15&ndash;30 phút:</p>

<pre><code class="language-text">[THONG BAO] Do moc Baseline v0 — Phieu PERF-1401
Muc tieu  : staging.roomflow.internal (commit 9f3a2c1, DB da gieo: 60 phong / 100k bookings)
Khung gio : 14:00–14:30 ICT (3 luot x 5 phut + warm-up; nho dung deploy/cron tren staging)
Muc tai   : Mo hinh MO 150 RPS (45% list / 22% search / 18% detail / 10% write / 5% login)
Phu trach : Cuong (@cuong) | Nut dung: abortOnFail (&gt;5% loi, delayAbortEval 65s) hoac Ctrl+C ngay</code></pre>

<div class="note-ct"><p><strong>Bài học thật từ chính <code>cuongthai.com</code>:</strong> Ngày <strong>02/07/2026</strong>, một bản dựng dở lên production bị thiếu route <code>/api/v1/gifs</code> trả <code>404</code> &mdash; sau đó phải thêm cửa kiểm smoke sau deploy. Ngày <strong>10/10/2026</strong>, lượt chạy test/dev dùng nhầm khoá thật để lại <strong>98 tệp rác trên bucket R2 production</strong> và gửi hàng chục email thật bị trả lại tới địa chỉ giả. Và trong lần đo cổng AI, một <strong>phép đo tải chạy chồng</strong> đã gây lỗi <code>Upstream stream ended without a terminal response event</code> suýt bị đổ oan cho model hỏng. Cả ba sự cố đó đều bị chặn đứng bởi bộ 5 cổng tiền bay ngay dưới đây.</p></div>

<p>Trước khi máy phát tải bắn phát đầu tiên, hãy chạy <strong>cổng kiểm tra tiền bay đóng khi lỗi (fail-closed pre-flight guard)</strong> &mdash; chỉ cần 1 trong 5 cổng trượt là dừng ngay lập tức:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cổng 1</span><span class="lz-t">Host &amp; X-Env</span><span class="lz-d">Kiểm danh sách tên miền được phép và bắt tay <code>X-Env: staging</code> ở <code>/healthz</code>. Không bao giờ tin trí nhớ rằng mình đã đổi <code>.env</code>.</span></div>
<div class="lz-step"><span class="lz-k">Cổng 2</span><span class="lz-t">Phiếu &amp; Trần RPS</span><span class="lz-d">Bắt buộc có mã phiếu báo trước (<code>PERF-1401</code>) và chặn nếu mức RPS dự kiến vượt trần cho phép của staging.</span></div>
<div class="lz-step"><span class="lz-k">Cổng 3</span><span class="lz-t">Tương đương dữ liệu</span><span class="lz-d">Kiểm số dòng thật (<code>rooms &gt;= 40</code>, <code>bookings &gt;= 20.000</code>) để không bao giờ đo mốc trên một CSDL staging trống rỗng.</span></div>
<div class="lz-step"><span class="lz-k">Cổng 4</span><span class="lz-t">Hộp cát bên thứ ba</span><span class="lz-d">Xác nhận <code>emailMode=sandbox</code> và <code>storageMode=sandbox</code> trước khi bắn request ghi hoặc đăng nhập.</span></div>
<div class="lz-step"><span class="lz-k">Cổng 5</span><span class="lz-t">Smoke 5 endpoint</span><span class="lz-d">Gọi thử đủ 5 route kiểm mã HTTP lẫn cấu trúc JSON, rồi khoá <strong>Biên bản lần đo (Run Manifest)</strong>.</span></div>
</div>

<p>Chạy <strong>Demo 1</strong> (<code>chay/perf-14-1-moc/01-preflight-staging-guard.mjs</code>) cục bộ trên <code>127.0.0.1:19710</code>. Kịch bản so sánh trực tiếp <strong>Ca A (trước khi chỉnh)</strong> &mdash; staging bị lệch cấu hình (<code>x-env=production</code>, chỉ có 180 dòng booking, bật SMTP/R2 thật, thiếu route <code>/api/v1/rooms/search</code>) &mdash; với <strong>Ca B (sau khi chuẩn hoá)</strong> vượt trọn 5/5 cổng và khoá <code>MANIFEST</code>:</p>

<pre><code class="language-bash">node chay/perf-14-1-moc/01-preflight-staging-guard.mjs</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; thời gian trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: PRE-FLIGHT STAGING GUARD &amp; 5-ENDPOINT CONTRACT CHECK ===
Env: darwin arm64 | Node v26.8.1 | Target: 127.0.0.1:19710

--- CASE A — BEFORE (Staging drifted / unsafe) ---
  [Gate 1] Target &amp; X-Env       : FAIL (host=127.0.0.1, x-env=production)
  [Gate 2] Notice Ticket &amp; Cap  : FAIL (ticket=NO-TICKET, rps=250/120, notified=none)
  [Gate 3] Dataset Parity       : FAIL (rooms=12, bookings=180)
  [Gate 4] 3rd-Party Sandbox    : FAIL (email=live-smtp, storage=r2-prod)
    smoke 1.list   GET  /api/v1/rooms                -&gt; HTTP 200 (0.52ms) [OK]
    smoke 2.search GET  /api/v1/rooms/search?q=lab   -&gt; HTTP 404 (0.32ms) [FAIL]
    smoke 3.detail GET  /api/v1/rooms/1              -&gt; HTTP 200 (0.28ms) [OK]
    smoke 4.write  POST /api/v1/bookings             -&gt; HTTP 201 (0.75ms) [OK]
    smoke 5.login  POST /api/v1/auth/login           -&gt; HTTP 200 (0.29ms) [OK]
  [Gate 5] 5-Endpoint Contract  : FAIL (4/5 endpoints healthy)
  VERDICT: PREFLIGHT BLOCKED (5 failed gates) — DO NOT START LOAD TEST!

--- CASE B — AFTER (Staging parity ready + advance notice PERF-1401) ---
  [Gate 1] Target &amp; X-Env       : PASS (host=127.0.0.1, x-env=staging)
  [Gate 2] Notice Ticket &amp; Cap  : PASS (ticket=PERF-1401, rps=60/120, notified=#ops-staging-alerts)
  [Gate 3] Dataset Parity       : PASS (rooms=60, bookings=60000)
  [Gate 4] 3rd-Party Sandbox    : PASS (email=sandbox, storage=sandbox)
    smoke 1.list   GET  /api/v1/rooms                -&gt; HTTP 200 (0.29ms) [OK]
    smoke 2.search GET  /api/v1/rooms/search?q=lab   -&gt; HTTP 200 (0.23ms) [OK]
    smoke 3.detail GET  /api/v1/rooms/1              -&gt; HTTP 200 (0.3ms) [OK]
    smoke 4.write  POST /api/v1/bookings             -&gt; HTTP 201 (0.22ms) [OK]
    smoke 5.login  POST /api/v1/auth/login           -&gt; HTTP 200 (0.2ms) [OK]
  [Gate 5] 5-Endpoint Contract  : PASS (5/5 endpoints healthy)
  VERDICT: PREFLIGHT PASSED (5/5 gates) — Run Manifest locked:
  MANIFEST: {"runId":"baseline-v0-fafe","ticketId":"PERF-1401","env":"staging","commitSha":"9f3a2c1","nodeVersion":"v26.8.1","dataset":{"rooms":60,"bookings":60000},"sandbox":{"emailMode":"sandbox","storageMode":"sandbox"},"plannedRps":60,"endpointsVerified":5}</div>

<p>Hãy để ý giá trị của 5 cổng trên: thay vì dựa vào trí nhớ (&ldquo;hình như mình đổi <code>.env</code> sang staging rồi&rdquo;), hệ thống tự động từ chối chạy cho tới khi thấy <code>PREFLIGHT PASSED (5/5 gates)</code> và khoá xong dòng <code>MANIFEST</code>.</p>

<h3>5. Đo thật Baseline v0 trên PostgreSQL 14.19: ghi p50/p95/p99, RPS, lỗi, CPU và pool (Demo 2)</h3>

<p>Một bản ghi mốc ban đầu chỉ có độ trễ phía client (<code>p50/p95/p99</code>) thì giống như bác sĩ chỉ đo nhiệt độ trán mà không nghe tim phổi: bạn biết quán chậm nhưng không biết chậm do bếp quá tải (CPU) hay do hàng người xếp chờ bàn (connection pool). Mọi bản ghi <strong>Baseline v0</strong> của Chương 14 đều phải chụp đồng thời <strong>4 tầng số liệu chồng lên nhau</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 &middot; Máy phát tải (RED)</span><span class="lz-v"><code>p50 / p95 / p99</code> riêng từng endpoint (chỉ phản hồi 2xx), số lượt <code>scheduled</code> / <code>completed</code> / <code>dropped</code>, RPS thực đạt, % lỗi HTTP và % đạt kiểm tra nghiệp vụ.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 &middot; Runtime ứng dụng Node.js</span><span class="lz-v">Mức dùng CPU tiến trình (<code>process.cpuUsage</code>), mức bận vòng lặp sự kiện <strong>ELU</strong> (<code>performance.eventLoopUtilization</code>) và độ trễ vòng lặp <code>event_loop_lag_p95</code> (<code>monitorEventLoopDelay</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 &middot; Connection Pool</span><span class="lz-v">Cỡ pool <code>maxSize</code>, đỉnh kết nối đang dùng (<code>peakActive</code>), đỉnh hàng đợi chờ suất (<code>peakQueue</code>), thời gian chờ suất <code>poolWait_p95</code> so với thời gian chạy SQL thật <code>dbExec_p95</code>, và số lượt timeout pool.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 &middot; Máy chủ PostgreSQL</span><span class="lz-v">Số phiên kết nối thật trong <code>pg_stat_activity</code>, tổng số câu SQL đã thực thi, và xem trước top câu lệnh chiếm tổng thời gian cao nhất trong <code>pg_stat_statements</code> (đã reset ngay sau pha warm-up).</span></div>
</div>

<p>Bây giờ hãy chạy <strong>Demo 2</strong> (<code>chay/perf-14-1-moc/02-baseline-roomflow-v0-pg.mjs</code> &mdash; cần <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, cùng tệp trợ giúp <code>chay/perf-14-1-moc/pg-pool.mjs</code>). Chương trình bật một cụm <strong>PostgreSQL 14.19 thật</strong> trên <code>127.0.0.1:19713</code> (bật sẵn <code>pg_stat_statements</code> và đặt <code>max_parallel_workers_per_gather=0</code> để sát hành vi VPS ít nhân như <code>cuongthai.com</code>), gieo <strong>60 phòng, 1.000 tài khoản sinh viên và 100.000 dòng bookings</strong> với mã nguồn RoomFlow v0 cố tình chưa tối ưu (truy vấn N+1 đếm booking từng phòng ở <code>list</code>, tìm <code>ILIKE</code> không index ở <code>search</code>, thiếu index <code>room_id</code> ở <code>detail</code>/<code>write</code>, hàm <code>pbkdf2Sync</code> chặn event loop ở <code>login</code> và pool TCP cỡ <code>4</code>), rồi chạy server API ở <strong>một tiến trình con riêng biệt</strong> trên <code>127.0.0.1:19712</code>.</p>

<p>Để chứng minh tận mắt vì sao đo một endpoint rời bằng công cụ mô hình đóng sẽ nói dối về mốc ban đầu, Demo 2 chạy <strong>hai pha trên ĐÚNG CÙNG MỘT server RoomFlow v0</strong>: Pha A dùng ApacheBench <code>ab 2.3</code> bắn riêng vào <code>GET /api/v1/rooms/1</code> (mô hình đóng <code>c=4, n=120</code>); Pha B chạy đúng chuẩn <strong>Baseline v0 mô hình mở 5 endpoint</strong> (bỏ 1.000 ms warm-up &rarr; đo 3.000 ms ở nhịp <code>150 RPS</code> với tỉ lệ 45/22/18/10/5 và <code>maxVUs = 180</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-14-1-moc/02-baseline-roomflow-v0-pg.mjs (trich doan cot loi: do CPU, ELU va Pool)</span>
const pool = new PgPool(pgPort, { maxSize: POOL_SIZE, poolTimeoutMs: 1500, appName: &#39;roomflow-v0-api&#39; });
await pool.prewarm();

<span class="tok-comment">// Tra ve tai GET /internal/telemetry sau khi da reset chi so het pha warm-up</span>
const cpuDelta = process.cpuUsage(cpuBase);
const wallMs = Math.max(1, performance.now() - wallBase);
const cpuPct = Number((((cpuDelta.user + cpuDelta.system) / 1000 / wallMs) * 100).toFixed(1));
const elu = performance.eventLoopUtilization(eluBase);
const elLagP95Ms = Number((elDelay.percentile(95) / 1e6).toFixed(2));
<span class="tok-comment">// pool.stats() ghi maxSize, peakActive, peakQueue, waitP95Ms, execP95Ms, timeouts</span></code></pre>

<p>Chạy Demo 2 trên máy bạn (cần Node 22+ và PostgreSQL; chạy hết khoảng 7 giây và tự xuất tệp <code>chay/perf-14-1-moc/baseline-v0.json</code>):</p>

<pre><code class="language-bash">node chay/perf-14-1-moc/02-baseline-roomflow-v0-pg.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy &mdash; số đo trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: BASELINE v0 ROOMFLOW CAPSTONE (5 ENDPOINTS + REAL POSTGRESQL 14.19) ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 (port 19713) | API port 19712 | Pool=4
Dataset: rooms=60 | users=1000 | bookings=100000 (un-indexed v0 baseline)

--- PHASE A: NAIVE SINGLE-ENDPOINT ab (Closed model c=4, n=120, GET /api/v1/rooms/1) ---
  ab single-route (/api/v1/rooms/1): RPS=4982.56 | p50=1ms | p95=1ms | p99=2ms | failed=0
  (Notice: ab alone hides login CPU blocking, search full-scan, list N+1, and cross-endpoint pool queue!)

--- PHASE B: OPEN-MODEL 5-ENDPOINT BASELINE v0 (Warmup 1000ms -&gt; Measure 3000ms @ 150 RPS) ---
  Endpoint   Mix   Reqs   OK   Err%    p50(ms)   p95(ms)   p99(ms)   SLO(p95)   Status
  list       45%   204   204    0.0%    1474.3    1851.8    1861.2  &lt;= 60ms    FAIL
  search     22%    98    98    0.0%     116.1     192.4     200.0  &lt;=120ms    FAIL
  detail     18%    81    81    0.0%     194.4     334.7     348.1  &lt;= 50ms    FAIL
  write      10%    44    44    0.0%     194.4     331.2     345.0  &lt;=150ms    FAIL
  login       5%    23    23    0.0%     102.7     183.3     184.6  &lt;=250ms    PASS

--- SYSTEM TELEMETRY &amp; POOL SNAPSHOT (BASELINE v0) ---
  Throughput : scheduled=450 | completed=450 | dropped=0 | actual_RPS=106.7 (target 150)
  Global Lat : p50=291.4ms | p95=1836.0ms | p99=1858.5ms | err=0.00%
  App CPU/EL : cpu=11.2% | elu=15% | event_loop_lag_p95=11.21ms
  DB Pool    : max=4 | peakActive=4/4 | peakQueue=130 | poolWait_p95=166.96ms | dbExec_p95=8.89ms | timeouts=0
  PG Server  : pg_stat_activity_conns=4 | total_pool_queries=3023
  Top 3 SQL (preview for Lesson 14.2):
    12989.0ms | calls=2448 | SELECT count(*) AS c FROM bookings WHERE room_id = $1 AND status = $2
    2329.6ms | calls=98 | SELECT r.id, r.code, count(b.id) AS matched FROM bookings b JOIN rooms
    216.2ms | calls=44 | SELECT count(*) FROM bookings WHERE room_id = $1 AND slot_date = $2
  BASELINE v0 GATE VERDICT: FAIL (4/5 endpoints breached SLO)
  Saved ledger: chay/perf-14-1-moc/baseline-v0.json</div>

<p>Dừng lại và đọc kỹ bảng số trên như một kỹ sư hiệu năng thực thụ &mdash; từng con số đều biết nói:</p>
<ol>
  <li><strong>Pha A và Pha B kể hai câu chuyện trái ngược nhau:</strong> Khi dùng <code>ab</code> bắn lẻ vào <code>GET /api/v1/rooms/1</code>, kết quả đẹp như mơ: <strong>4.982,56 RPS</strong> và <code>p95 = 1 ms</code>. Sang Pha B trộn đủ 5 endpoint theo mô hình mở, <em>đúng route đó</em> (<code>detail</code>) vọt lên <code>p95 = 334,7 ms</code> (<code>p99 = 348,1 ms</code>) &mdash; chậm hơn hơn <strong>300 lần</strong> &mdash; chỉ vì phải xếp hàng chung sau các endpoint khác giành giật 4 suất connection pool!</li>
  <li><strong><code>dropped = 0</code> chứng minh bài đo hoàn toàn hợp lệ:</strong> <code>scheduled = 450 | completed = 450 | dropped = 0</code>. Máy phát tải đã gửi đủ 100% số request theo lịch; con số <code>actual_RPS = 106,7</code> thấp hơn mục tiêu <code>150 RPS</code> hoàn toàn do hàng đợi của server mất thêm ~1,2 giây để xả hết sau cửa sổ gửi 3 giây.</li>
  <li><strong>Số liệu CPU + Pool chỉ thẳng nhóm nút thắt ngay cả trước khi mở profiler:</strong> Nhìn <code>App CPU = 11,2%</code> và <code>ELU = 15%</code> &mdash; tiến trình Node.js gần như đang rảnh chờ I/O, dù <code>event_loop_lag_p95 = 11,21 ms</code> đã hé lộ có code chặn event loop ở <code>login</code>. Trong khi đó, <code>DB Pool</code> căng cứng ở <code>peakActive = 4/4</code> với hàng đợi lên tới <strong><code>peakQueue = 130</code></strong> truy vấn! Nhìn tỉ lệ vàng này: thời gian chạy SQL thật <code>dbExec_p95</code> chỉ <strong>8,89 ms</strong>, nhưng thời gian đứng chờ mượn kết nối <code>poolWait_p95</code> lên tới <strong>166,96 ms</strong> &mdash; tức là truy vấn tốn thời gian <strong>xếp hàng chờ suất lâu gấp gần 19 lần</strong> thời gian chạy trong PostgreSQL, vì 204 request <code>list</code> đã đẻ ra tới <strong>2.448</strong> câu <code>SELECT count(*)</code> con!</li>
  <li><strong>Bàn giao sạch sẽ cho Bài 14.2:</strong> Lưu ý ta <em>chưa sửa</em> bất kỳ dòng code nào ở đây. Toàn bộ ảnh chụp đã khoá trong <code>chay/perf-14-1-moc/baseline-v0.json</code> (4/5 endpoint trượt SLO) để <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">Bài 14.2</a> mở flame graph, mổ xẻ <code>pg_stat_statements</code> + <code>EXPLAIN (ANALYZE, BUFFERS)</code> và xếp hạng thứ tự sửa.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Lấy kết quả bắn lẻ bằng <code>ab</code> làm mốc ban đầu (Baseline).</strong> ApacheBench (<code>ab</code>) là công cụ <strong>mô hình đóng</strong> cho một URL duy nhất: mỗi kết nối <code>-c</code> chờ xong phản hồi mới gửi tiếp, và không bao giờ trộn danh sách N+1, tìm kiếm quét bảng, lệnh ghi và đăng nhập nặng CPU vào chung một connection pool lẫn event loop. Nếu ghi <code>4.982 RPS / 1 ms</code> của <code>ab</code> vào báo cáo Baseline cho <code>/api/v1/rooms/:id</code>, bạn sẽ tưởng route này bất bại &mdash; cho tới sáng mở đăng ký thật khi tranh chấp pool đẩy nó vượt 330 ms.</p></div>

<h3>6. Chống &ldquo;mốc ảo&rdquo;: quy trình 3 lần chạy lấy trung vị và tách nhiễu nền (Demo 3)</h3>

<p>Giả sử bạn chạy Baseline v0 đúng một lần thấy <code>p95 = 716 ms</code>. Tuần sau bạn sửa vài dòng rồi đo lại thấy <code>p95 = 6,6 ms</code> &mdash; đó là chiến công tối ưu gấp 100 lần thật, hay lần đo đầu bị nhiễm khởi động nguội (cold start) cộng thêm một cron backup chạy chồng? Nếu bản thân mốc ban đầu bị nhiễu lung tung giữa các lần chạy, <strong>mọi con số trước&ndash;sau ở Bài 14.3 và Bài 14.4 đều vô nghĩa</strong>.</p>

<p>Để khoá một mốc ban đầu đáng tin trên staging (đặc biệt trên VM cloud dùng chung hoặc VPS đơn), hãy áp dụng <strong>Quy trình tái lập 3 lượt (3-Run Reproducibility Protocol)</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cô lập khung giờ</span><span class="lz-d">Xác nhận không có deploy, cron dọn đĩa/backup hay đồng nghiệp nào đang chạy thử chồng lên máy staging.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Loại pha Warm-up</span><span class="lz-d">Chạy tải làm ấm cho JIT, pool TCP và page cache ổn định rồi mới reset chỉ số ứng dụng &amp; CSDL.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lặp 3 lượt giống hệt</span><span class="lz-d">Chạy 3 cửa sổ đo y hệt nhau nối tiếp nhau trên cùng một Run Manifest.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trung vị &amp; Độ lệch</span><span class="lz-d">Lấy <strong>trung vị (median)</strong> của 3 lượt và kiểm <code>spread = (max - min) / median &lt;= 15%</code>. Nếu vượt 15%, huỷ mốc đó đi tìm nguồn nhiễu.</span></div>
</div>

<p>Hãy chứng minh bằng số thật trong <strong>Demo 3</strong> (<code>chay/perf-14-1-moc/03-chong-nhieu-trung-vi-3-lan.mjs</code>, tiến trình server riêng trên <code>127.0.0.1:19714</code>, tải mô hình mở <code>80 RPS &times; 1,5 s</code>):</p>

<pre><code class="language-bash">node chay/perf-14-1-moc/03-chong-nhieu-trung-vi-3-lan.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; số đo trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: BASELINE REPRODUCIBILITY — DIRTY SINGLE RUN VS CLEAN 3-RUN MEDIAN ===
Env: darwin arm64 | Node v26.8.1 | Open model 80 RPS x 1500ms

--- PHASE A (BEFORE): DIRTY BASELINE (Cold start + overlapping background job) ---
  Dirty Run 1 : n=120 | p50=44.12ms | p95=715.98ms | p99=763.1ms  &lt;-- POLLUTED!

--- PHASE B (AFTER): CLEAN 3-RUN PROTOCOL (Isolated + Warmup excluded + 3 Repeats) ---
  Warm-up (excluded): n=64 | p95=6.58ms
  Clean Run 1 : n=120 | p50=6.29ms | p95=6.44ms | p99=6.47ms
  Clean Run 2 : n=120 | p50=6.44ms | p95=6.62ms | p99=6.65ms
  Clean Run 3 : n=120 | p50=6.35ms | p95=6.58ms | p99=6.68ms

--- COMPARISON (DIRTY VS CLEAN MEDIAN) ---
  Clean Median (3 runs): p50=6.35ms | p95=6.58ms | p99=6.65ms
  p95 Spread across 3 runs: 2.7% (min=6.44ms, max=6.62ms, limit &lt;= 15%)
  Dirty vs Clean p95: 715.98ms vs 6.58ms (108.8x inflated by cold-start + overlap!)
  REPRODUCIBILITY GATE: PASS (baseline v0 locked!)</div>

<p>Hãy nhìn con số phơi bày rõ mồn một: lượt đo bẩn duy nhất đã thổi phồng <code>p95</code> lên tới <strong>108,8 lần</strong> (<code>715,98 ms</code> so với <code>6,58 ms</code>) chỉ vì request khởi động nguội va vào job nền chạy chồng. Khi tắt nhiễu, bỏ pha warm-up và lấy trung vị 3 lượt đo sạch, độ phân tán (spread) tụt xuống chỉ còn <strong>2,7%</strong> (<code>6,44&ndash;6,62 ms</code>) &mdash; một mốc ban đầu đủ vững để đối chiếu từng bản tối ưu trong <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Bài 14.3</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Lưu một lượt đo bị nhiễu rồi tuần sau ăn mừng &ldquo;tối ưu gấp 100 lần&rdquo;.</strong> Nếu mốc ban đầu của bạn đo đúng lúc cron dọn đĩa hằng tuần, job sao lưu hay bài test của đồng nghiệp đang chạy chồng trên staging, lượt đo &ldquo;sau khi sửa&rdquo; vào lúc máy vắng sẽ trông nhanh vượt bậc dù code của bạn chẳng giúp ích gì. Luôn kiểm độ lệch 3 lượt (<code>&lt;= 15%</code>) và ghi tình trạng nền vào Run Manifest. Đồng thời lưu ý Demo 2 và Demo 3 dùng cửa sổ ngắn 1,5&ndash;3 giây để chạy nhanh trên máy học; trên staging thật hãy giữ mỗi lượt ổn định tối thiểu 3&ndash;5 phút để cả những route chiếm 5% như <code>login</code> cũng gom đủ mẫu tính <code>p95/p99</code> đáng tin.</p></div>

<h3>7. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &ldquo;Nếu&hellip; thì sao?&rdquo; rất hay gặp ngoài đời</h4>
<ul>
  <li><strong>Nếu dự án mới toanh (như đồ án SWP391) chưa có access log nginx production để lấy tỉ lệ 5 endpoint thì sao?</strong> Hãy đặt một giả thuyết rõ ràng dựa trên hành trình người dùng (ví dụ 45/22/18/10/5 cho ứng dụng đặt phòng thiên về đọc, hoặc 25/15/15/35/10 cho phút mở đăng ký thiên về ghi), ghi rõ nhãn <code>ASSUMED_MIX</code> trong Run Manifest, rồi thay bằng tỉ lệ log thật ngay tuần đầu sau khi ra mắt.</li>
  <li><strong>Nếu công ty nhỏ (hoặc VPS cá nhân như <code>cuongthai.com</code>) không có sẵn máy chủ staging riêng thì sao?</strong> Tuyệt đối không bắn tải mù vào production giờ cao điểm. Hãy dựng một bản sao tạm (ephemeral environment) có cùng giới hạn Docker Compose và cỡ dữ liệu tương đương trên một máy thử tách biệt, hoặc áp dụng quy trình đo production có kiểm soát cực chặt ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a> (báo trước, giờ thấp điểm, ưu tiên chỉ-đọc/canary và nút dừng tức thì).</li>
  <li><strong>Nếu chạy Baseline v0 ở 150 RPS mà cả 5 endpoint đều PASS hết SLO thì sao?</strong> Đừng dừng lại ở câu &ldquo;đạt rồi!&rdquo;. Hãy chạy tiếp bài test tăng bậc tới điểm gãy (breakpoint test &mdash; xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>) để tìm đúng mức RPS khiến endpoint đầu tiên trượt SLO hoặc chạm đầu gối đường cong &mdash; đó mới là khoảng trống an toàn thật trước mùa cao điểm.</li>
</ul>

<h4>Sự cố thật cho thấy giá trị của Mốc ban đầu &amp; Kỷ luật staging</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; đợt bán vé Ticketmaster Eras Tour (15/11/2022):</strong> Cả hai đều sập nặng trước lưu lượng hỗn hợp thực tế ngày ra mắt (đăng nhập, tìm kiếm, xếp hàng và ghi giao dịch đổ vào cùng lúc) làm bộc lộ những điểm nghẽn dây chuyền mà kiểm thử từng chức năng rời không hề thấy.</li>
  <li><strong>Sự cố CSDL GitLab.com (31/01/2017):</strong> Tải spam kéo trễ bản sao CSDL; trong lúc xử lý kỹ sư xoá nhầm thư mục dữ liệu trên máy chính, các bản sao lưu hỏng im lặng nên phải phục hồi từ một bản chụp LVM vốn tạo cho <em>staging</em>, mất khoảng 6 giờ dữ liệu &mdash; lời nhắc đắt giá về kỷ luật vận hành môi trường staging và sao lưu dưới tải.</li>
  <li><strong>Sự cố Cloudflare (18/11/2025):</strong> Thay đổi quyền ClickHouse làm tệp feature của Bot Management bị trùng dòng và vượt giới hạn 200 feature trong proxy lõi FL2 (Rust), gây lỗi 5xx diện rộng mà ban đầu còn bị nghi là DDoS cỡ lớn (trùng hợp trang trạng thái cũng hỏng). Bài học cho bước chốt mốc: luôn chụp đồng thời nhiều tầng số liệu thay vì nhìn một triệu chứng rồi đoán nguyên nhân.</li>
</ul>

<h4>Góc kẻ xấu &mdash; và cách phòng thủ</h4>
<p>Hãy để ý xem hai endpoint nào làm RoomFlow v0 khốn đốn nhất trong Demo 2: <code>GET /api/v1/rooms</code> (truy vấn N+1 làm nghẽn sạch DB pool), <code>GET /api/v1/rooms/search</code> (quét <code>Seq Scan</code> 100.000 dòng) và <code>POST /api/v1/auth/login</code> (băm đồng bộ trên event loop). Kẻ tấn công chuyên rà quét chính những <strong>endpoint chi phí bất đối xứng (asymmetric-cost endpoints)</strong> này để thực hiện DoS tầng ứng dụng (1 request nhỏ xíu buộc server chạy 13 truy vấn SQL hoặc đốt CPU), đồng thời dò tìm máy chủ staging mở công khai nơi đội dev lỡ chép dữ liệu cá nhân (PII) thật hoặc để hở header bỏ qua giới hạn tần suất (<code>X-Load-Test-Bypass</code>). Cách phòng thủ cụ thể: (1) giấu staging sau tường lửa/VPN nội bộ, không mở <code>0.0.0.0/0</code> (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy lên VPS 12.3</a>), (2) gieo dữ liệu giả hoàn toàn không chứa PII thật, (3) đặt giới hạn tần suất theo IP và tài khoản (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>; bạn sẽ học kỹ phòng thủ tầng biên ở <a href="/courses/ddos-protection">/courses/ddos-protection</a>), và (4) giữ ranh giới pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ đo tải hệ thống của mình hoặc có văn bản đồng ý, mọi demo cục bộ chỉ trỏ <code>127.0.0.1</code>.</p>

<h3>8. Ở công ty làm thế nào</h3>

<ul>
  <li><strong>Khoá Bản cam kết Baseline trên Git trước khi mở ticket tối ưu:</strong> Kỹ sư hiệu năng mở PR gồm <code>perf/baseline-charter.md</code> và <code>k6/baseline.js</code> để tech lead và DBA duyệt trước ngưỡng SLO lẫn tỉ lệ 5 endpoint.</li>
  <li><strong>Đặt lịch khung giờ trên kênh <code>#perf-runs</code>:</strong> Trên môi trường staging dùng chung, đội đăng ký khung giờ 30 phút, tắt tạm cảnh báo không khẩn cấp của staging và tạm dừng pipeline CD staging để không bị deploy đè giữa phiên đo.</li>
  <li><strong>Lưu sổ cái Baseline bất biến theo từng mã commit:</strong> Tệp <code>baseline-v0.json</code> được lưu kèm mã commit SHA, digest ảnh Docker, số dòng DB và link ảnh chụp Grafana làm bằng chứng đối chiếu trước&ndash;sau sau nhiều tháng.</li>
  <li><strong>Chồng số liệu máy phát tải lên số liệu máy chủ trên cùng một trục thời gian:</strong> k6 đẩy qua <code>experimental-prometheus-rw</code> hiển thị ngay phía trên CPU/ELU Node.js, hàng đợi pool Prisma/HikariCP và số kết nối hoạt động PostgreSQL để cả đội nhìn chung một sự thật khi sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">Bài 14.2</a>.</li>
</ul>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>Thực tập / Fresher &mdash; &ldquo;Trước khi tối ưu một API đang chậm, việc đầu tiên bạn làm là gì và bạn ghi lại những con số nào?&rdquo;</strong>
    <p><em>Câu trả lời mẫu:</em> Chốt một mốc ban đầu (Baseline v0) tái lập được trên môi trường staging có cỡ dữ liệu sát thực tế <em>trước khi</em> sửa bất kỳ dòng code nào. Ghi lại theo từng endpoint: <code>p50/p95/p99</code> (tách riêng phản hồi 2xx với lỗi), RPS mục tiêu vs thực đạt, tỉ lệ lỗi, cộng thêm CPU/độ trễ event loop của app và tình trạng connection pool (active, hàng đợi chờ, thời gian chờ suất).<br>
    <em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao chỉ ghi một con số <code>p95</code> gộp chung toàn API là chưa đủ?&rdquo; &rarr; Vì route đọc lưu lượng cao (45&ndash;80%) sẽ che lấp hoàn toàn route ghi/đăng nhập lưu lượng nhỏ (5&ndash;10%) đang chậm hoặc lỗi, còn độ trễ phía client đơn lẻ không phân biệt được nghẽn CPU với nghẽn hàng đợi DB pool.<br>
    <em>Lỗi hay gặp:</em> Nhảy ngay sang &ldquo;em sẽ thêm Redis hoặc tạo index&rdquo; mà không hề đo mốc ban đầu hay viết SLO.</p>
  </li>
  <li><strong>Junior (1&ndash;2 năm) &mdash; &ldquo;Vì sao bạn viết kịch bản k6 mô hình mở trộn 5 endpoint thay vì chạy <code>ab</code> đo từng endpoint một?&rdquo;</strong>
    <p><em>Câu trả lời mẫu:</em> Hai lý do: (1) <code>ab</code> là mô hình đóng (mỗi kết nối chờ phản hồi xong mới gửi tiếp), dễ dính coordinated omission nên giấu mất hàng đợi khi server chậm dần; (2) đo lẻ từng route giấu mất tranh chấp tài nguyên dùng chung &mdash; như Demo 2 đã chứng minh, <code>GET /api/v1/rooms/:id</code> chạy lẻ bằng <code>ab</code> chỉ 1 ms nhưng vọt lên 334,7 ms khi chia sẻ pool 4 kết nối với <code>list</code> N+1 và <code>search</code>.<br>
    <em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Làm sao biết máy phát tải mô hình mở của bạn không bị hụt hơi?&rdquo; &rarr; Kiểm <code>dropped_iterations == 0</code>, CPU máy phát tải dưới ~70% và <code>vus &lt; vus_max</code>.<br>
    <em>Lỗi hay gặp:</em> Trả lời chung chung &ldquo;k6 hiện đại và báo cáo đẹp hơn <code>ab</code>&rdquo; mà không giải thích được mô hình mở/đóng hay tranh chấp pool giữa các endpoint.</p>
  </li>
  <li><strong>Mid-level (2&ndash;3 năm) &mdash; &ldquo;Mốc Baseline v0 của bạn báo CPU app chỉ 11%, thời gian chạy SQL <code>p95</code> chỉ 9 ms, nhưng <code>p95</code> endpoint tận 335 ms và <code>poolWait_p95</code> là 167 ms. Con số này nói lên điều gì ngay lập tức?&rdquo;</strong>
    <p><em>Câu trả lời mẫu:</em> CPU Node.js chưa bão hoà và từng câu SQL lẻ không quá nặng; nút thắt nằm ở việc request phải xếp hàng chờ mượn kết nối trong pool lâu gấp gần 19 lần thời gian chạy SQL thật (<code>peakQueue = 130</code> trên <code>max = 4</code>). Bước tiếp theo (trước khi tăng bừa cỡ pool) là soi số lượt gọi trong <code>pg_stat_statements</code> để bắt lỗi N+1 và kiểm tra index thiếu.<br>
    <em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Sao không tăng ngay cỡ pool từ 4 lên 100 cho hết hàng đợi?&rdquo; &rarr; Tăng pool mà không sửa N+1 chỉ đẩy hàng đợi từ ứng dụng sang CPU/khoá của PostgreSQL và làm tràn <code>max_connections</code> khi chạy nhiều instance (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>).<br>
    <em>Lỗi hay gặp:</em> Thấy CPU app thấp (11%) rồi đề xuất &ldquo;scale ngang thêm 4 container Node.js&rdquo; &mdash; càng thêm container chạy N+1 càng giết nhanh PostgreSQL.</p>
  </li>
  <li><strong>Senior / SRE (3+ năm) &mdash; &ldquo;Bạn làm thế nào để một môi trường staging hay nhiễu không phá hỏng báo cáo so sánh trước&ndash;sau?&rdquo;</strong>
    <p><em>Câu trả lời mẫu:</em> Bắt buộc qua 5 cổng tiền bay đóng khi lỗi (xác nhận <code>X-Env: staging</code>, tương đương dữ liệu, hộp cát bên thứ ba, smoke 5 route, phiếu báo trước), tách bỏ pha warm-up, reset chỉ số DB/app sau warm-up, chạy lặp tối thiểu 3 lượt giống hệt nhau, lấy trung vị và đặt cổng độ lệch (vd <code>(max - min) / median &lt;= 15%</code>). Nếu vượt ngưỡng lệch thì dừng đo đi tìm cron/deploy chạy chồng trước khi đụng vào code.<br>
    <em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Nếu phần cứng staging chỉ bằng một nửa production thì xử lý thế nào?&rdquo; &rarr; Không bao giờ nhân đôi tuyến tính RPS của staging để khẳng định sức chịu của production; dùng staging để đo tỉ lệ cải thiện tương đối và tìm nút thắt, rồi kiểm chứng dung lượng bằng canary/RUM hoặc bài toán capacity planning (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>).<br>
    <em>Lỗi hay gặp:</em> Đo vội một lượt 30 giây không bỏ warm-up, không lặp lại, rồi chọn lượt đẹp nhất dán vào báo cáo.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy cổng kiểm tra tiền bay (Demo 1):</strong> Gõ <code>node chay/perf-14-1-moc/01-preflight-staging-guard.mjs</code>. Xác nhận Ca A bị chặn với 5 cổng trượt còn Ca B in <code>PREFLIGHT PASSED (5/5 gates)</code> kèm dòng <code>MANIFEST</code>. Thử sửa tạm hằng <code>MIN_BOOKINGS_ROWS</code> trong <code>01-preflight-staging-guard.mjs</code> từ <code>20000</code> lên <code>80000</code> để thấy Cổng 3 tự động chặn luôn Ca B (xong thì đổi lại như cũ).</li>
  <li><strong>Đo Mốc ban đầu v0 trên PostgreSQL thật (Demo 2):</strong> Đảm bảo bạn đã dựng <code>cong-cu/pg-tam.mjs</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, rồi chạy <code>node chay/perf-14-1-moc/02-baseline-roomflow-v0-pg.mjs</code>. Mở tệp <code>chay/perf-14-1-moc/baseline-v0.json</code> và đối chiếu trên máy bạn: <code>list p95</code>, <code>detail p95</code>, <code>poolWait_p95</code> so với <code>p95</code> khi <code>ab</code> bắn lẻ.</li>
  <li><strong>Kiểm chứng quy trình 3 lượt sạch (Demo 3):</strong> Chạy <code>node chay/perf-14-1-moc/03-chong-nhieu-trung-vi-3-lan.mjs</code>, quan sát mức thổi phồng <code>p95</code> của <code>Dirty Run 1</code> so với <code>Clean Median (3 runs)</code> và xác nhận <code>p95 Spread &lt;= 15%</code>.</li>
  <li><strong>Cập nhật sổ cái dự án cuối khoá (<code>perf-log.md</code>):</strong> Thêm mục <code>## Capstone 14.1 — Baseline v0</code> vào <code>perf-log.md</code> gồm: danh sách 5 endpoint + tỉ lệ lưu lượng của đề tài bạn chọn, bảng SLO viết trước, mẫu tin nhắn báo trước staging và trọn bộ số đo từ <code>chay/perf-14-1-moc/baseline-v0.json</code> (giữ nguyên mốc này để mổ xẻ nút thắt ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">Bài 14.2</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-preflight-staging-guard.mjs</code> đạt 5/5 cổng ở Ca B, <code>02-baseline-roomflow-v0-pg.mjs</code> hoàn tất với <code>dropped=0</code> và sinh tệp <code>chay/perf-14-1-moc/baseline-v0.json</code> đủ 5 endpoint + CPU + pool, <code>03-chong-nhieu-trung-vi-3-lan.mjs</code> in <code>REPRODUCIBILITY GATE: PASS</code>, và tệp <code>perf-log.md</code> đã khoá xong bảng Baseline v0 sẵn sàng cho Bài 14.2.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Baseline v0 (Mốc hiệu năng ban đầu)</span><span class="v">Bản đo hiệu năng đầu tiên, trung thực và tái lập được của hệ thống chưa tối ưu, dùng làm mốc chuẩn cho mọi so sánh trước&ndash;sau.</span></div>
<div class="kv"><span class="k">SLO Charter (Bản cam kết SLO)</span><span class="v">Tài liệu viết trước khi đo, chốt rõ ngưỡng đạt/không đạt theo từng endpoint cho độ trễ, tỉ lệ lỗi, tính hợp lệ và tài nguyên.</span></div>
<div class="kv"><span class="k">Open Workload Model (Mô hình tải mở)</span><span class="v">Cách tạo tải bắn request theo nhịp cố định bất kể server nhanh hay chậm, tránh bẫy bỏ sót đồng bộ (coordinated omission).</span></div>
<div class="kv"><span class="k">Pre-flight Guard (Cổng kiểm tra tiền bay)</span><span class="v">Bộ chốt tự động đóng khi lỗi (môi trường staging, mã phiếu, cỡ dữ liệu, hộp cát bên thứ ba, smoke 5 route) chạy trước khi bắn tải.</span></div>
<div class="kv"><span class="k">Run Manifest (Biên bản lần đo)</span><span class="v">Ảnh chụp siêu dữ liệu bất biến (commit SHA, phiên bản runtime, số dòng DB, cấu hình, thời điểm) gắn chặt vào từng lần đo.</span></div>
<div class="kv"><span class="k">Pool Wait Latency (Độ trễ chờ suất pool)</span><span class="v">Thời gian một truy vấn phải xếp hàng trong ứng dụng chờ mượn kết nối rảnh trước khi PostgreSQL kịp nhận câu SQL.</span></div>
<div class="kv"><span class="k">Reproducibility Spread (Độ phân tán tái lập)</span><span class="v">Tỉ lệ chênh lệch <code>(max - min) / median</code> giữa các lượt chạy sạch liên tiếp, dùng để chứng minh mốc đo ổn định chứ không bị nhiễu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không sửa một dòng code nào trước khi khoá xong <strong>Baseline v0</strong> tái lập được; thiếu con số &ldquo;trước&rdquo; trung thực thì mọi tuyên bố tối ưu đều chỉ là phỏng đoán.</li>
  <li>Phủ đủ 5 kiểu tải bằng <strong>5 endpoint trọng yếu</strong> (danh sách, tìm kiếm, chi tiết, ghi, đăng nhập) theo tỉ lệ lưu lượng thật và chấm ngưỡng SLO riêng từng endpoint.</li>
  <li>Dùng kịch bản <strong>mô hình mở</strong> (k6 <code>constant-arrival-rate</code>) có <code>SharedArray</code>, tách warm-up bằng <code>startTime</code> và giữ <code>dropped_iterations == 0</code> &mdash; bắn lẻ bằng <code>ab</code> mô hình đóng giấu sạch tranh chấp pool chéo (Demo 2: <code>1 ms</code> vs <code>334,7 ms</code>).</li>
  <li>Luôn báo trước trên kênh nhóm khi đo staging và đi qua <strong>5 cổng kiểm tra tiền bay</strong> để không bao giờ bắn nhầm production, CSDL rỗng, route 404 hay dịch vụ bên thứ ba thật (Demo 1).</li>
  <li>Ghi đồng thời 4 tầng &mdash; <code>p50/p95/p99</code>, RPS, lỗi, CPU/ELU/event-loop lag và pool active/queue/wait &mdash; vào <code>baseline-v0.json</code> để Bài 14.2 khoanh nút thắt ngay bằng bằng chứng.</li>
  <li>Bỏ pha warm-up, tách mọi job nền chạy chồng, lặp tối thiểu 3 lượt lấy trung vị và kiểm độ lệch (<code>&lt;= 15%</code>) để không bao giờ khoá phải &ldquo;mốc ảo&rdquo; (Demo 3: nhiễu phồng <code>108,8&times;</code> so với độ lệch sạch <code>2,7%</code>).</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tra cứu đầy đủ scenarios, executors, SharedArray, tags và thresholds dùng trong kịch bản Baseline v0 5 endpoint.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Mô hình tải Mở vs Đóng</span><span class="lc-sub">Giải thích chính thức vì sao executor arrival-rate tránh được coordinated omission khi đo web API.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Cách đặt SLO theo hạng lưu lượng và chuyển thành tiêu chí đạt/không đạt đo được.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Tham chiếu chính thức về reset và truy vấn thống kê tổng thời gian SQL thu cùng Baseline v0.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Cờ lệnh và hành vi công cụ mô hình đóng đơn URL được đối chiếu với mốc mô hình mở trong Demo 2.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố GitLab.com ngày 31/01/2017</span><span class="lc-sub">Sự cố thật minh hoạ độ trễ nhân bản dưới tải và vai trò sống còn của kỷ luật môi trường staging &amp; sao lưu.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.2 — Find the bottlenecks: profile, queries, host|||14.2 — Tìm nút thắt: profile, truy vấn, máy chủ",
      slug: "perf-14-2-tim-nut-that",
      type: "LESSON",
      isFreePreview: true,
      description: "Chẩn đoán hệ thống RoomFlow v0 đang chịu tải qua ba lớp: CPU flame graph (--cpu-prof), top 10 pg_stat_statements cùng EXPLAIN (ANALYZE, BUFFERS), và bảng bão hoà theo USE để xếp hạng nút thắt theo tác động ước lượng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 &middot; Lesson 14.2 &middot; Capstone project</span>
<h2>Find the bottlenecks: profile under load, top 10 SQL, USE saturation, and impact ranking</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Lesson 14.1</a>, you locked an honest <strong>Baseline v0</strong> (<code>baseline-v0.json</code>) and watched 4 out of 5 RoomFlow endpoints fail their SLOs at 150 RPS. Now comes the most important discipline in performance engineering: <strong>do not guess what to fix first.</strong> In this lesson, you will X-ray the exact same RoomFlow v0 system <em>while it is under load</em> across three layers &mdash; a <strong>Node.js CPU flame profile (<code>--cpu-prof</code>)</strong>, a <strong><code>pg_stat_statements</code> Top 10 + <code>EXPLAIN (ANALYZE, BUFFERS)</code></strong> report, and a <strong>multi-layer USE Method saturation scorecard</strong> &mdash; then rank every bottleneck by estimated impact into <code>bottlenecks-v0.json</code> so <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Lesson 14.3</a> fixes the highest-leverage defect first.</p>

<h3>1. From Baseline v0 to three-layer diagnosis: never optimise by gut feeling</h3>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4 &mdash; Monitoring: answering &ldquo;why is it slow?&rdquo;</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-2-slow-query">Logs A&ndash;Z 12.2 &mdash; Slow queries</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2 &mdash; Performance with the USE method</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Observability 5.1 &mdash; Event loop delay</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2 &mdash; Finding bottlenecks</a>: you already know what <code>pg_stat_statements</code>, <code>EXPLAIN ANALYZE</code>, event-loop lag, and the USE method are individually. We do <strong>not</strong> re-teach those basics here &mdash; we wire all three diagnostic lenses together <strong>simultaneously under the exact Baseline v0 load</strong>, expose traps that fool single-layer checks, and prove how to rank bottlenecks quantitatively.</p></div>

<p>Go back to the <strong>lunch-rush pho shop</strong> analogy from Lesson 14.1. Your Baseline v0 clipboard says guests wait 18 minutes for a bowl (<code>list p95 = 1,851.8 ms</code>) and even simple iced-tea orders (<code>detail p95 = 334.7 ms</code>) are delayed. If you walk in and immediately buy a bigger cashier register, you might waste the whole budget because the real jam is one cook slicing beef by hand while two stoves sit idle. A sharp chef checks <strong>three instruments at the exact moment the shop is packed</strong>: a stopwatch on each chef&rsquo;s hands (<strong>CPU Flame Graph</strong>), the kitchen ticket ledger showing which dish consumes the most stove-minutes (<strong><code>pg_stat_statements</code> Top 10</strong>), and a checklist of every stove, table, and pass-through window (<strong>USE Saturation Scorecard</strong>).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Input (14.1)</span><span class="lz-t">Frozen Baseline v0</span><span class="lz-d">Same 150 RPS open-model workload (45/22/18/10/5), same 100,000 bookings, same pool=4. Change <strong>zero</strong> app code during diagnosis.</span></div>
<div class="lz-step"><span class="lz-k">Lens 1</span><span class="lz-t">CPU Flame Profile</span><span class="lz-d">Run <code>node --cpu-prof</code> under load. Separate <code>(idle)</code> wait time from active JS CPU plateaus and event-loop stalls.</span></div>
<div class="lz-step"><span class="lz-k">Lens 2</span><span class="lz-t">SQL Top 10 + EXPLAIN</span><span class="lz-d">Reset <code>pg_stat_statements</code> after warm-up, rank by <code>total_exec_time</code>, and inspect <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Lens 3</span><span class="lz-t">USE Scorecard</span><span class="lz-d">Check Utilization, Saturation, and Errors across Host/Container CPU, Memory, Event Loop, Connection Pool, and PostgreSQL.</span></div>
<div class="lz-step"><span class="lz-k">Output (→ 14.3)</span><span class="lz-t">Ranked Backlog</span><span class="lz-d">Estimate impact (Amdahl&rsquo;s Law + transactional <code>ROLLBACK</code> probe), reject blind fixes, and lock <code>bottlenecks-v0.json</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Profiling an idle or lightly-loaded server.</strong> If you attach a CPU profiler or query <code>pg_stat_statements</code> while clicking around in your browser at 2 requests/second, the bottleneck completely changes shape: pool queues stay at 0, event-loop lag vanishes, and startup/framework noise dominates the flame graph. Always capture profiles and SQL stats <strong>while your exact Baseline v0 open-model load is running</strong>, and always reset counters right after warm-up.</p></div>

<h3>2. Layer 1 &mdash; CPU flame graph under load: catching hot plateaus and reading <code>(idle)</code> (Demo 1)</h3>

<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Lesson 6.3</a>, you learned Brendan Gregg&rsquo;s flame graph invention (circa 2011) and Node.js <code>--cpu-prof</code>. Remember the golden reading rule: <strong>horizontal width is CPU time, not chronological order.</strong> The Y-axis is call-stack depth (caller at bottom, leaf function at top). Wide flat roofs &mdash; called <strong>plateaus</strong> &mdash; are the exact functions burning CPU cycles. Just as important, a Node.js V8 CPU profile also records <code>(idle)</code> samples: if your API is slow yet <code>(idle)</code> takes 85&ndash;90% of wall-clock time, Node.js is not CPU-bound at all &mdash; it is sitting idle waiting for downstream I/O or a saturated database pool.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Top roof (Self Time)</span><span class="lz-v">Where the CPU instruction pointer actually stopped during sampling (e.g., <code>pbkdf2Sync</code>, <code>writeBuffer</code>, <code>(garbage collector)</code>). Wide plateau = direct CPU burner.</span></div>
<div class="lz-layer"><span class="lz-k">Middle frames (Inclusive)</span><span class="lz-v">Callers that led to the hot leaf (e.g., <code>runMicrotasks &rarr; verifyPasswordSync &rarr; pbkdf2Sync</code>). Tells you <em>which endpoint</em> owns the plateau.</span></div>
<div class="lz-layer"><span class="lz-k"><code>(idle)</code> bucket</span><span class="lz-v">Time V8 spent sleeping in libuv&rsquo;s event loop waiting for sockets/DB replies. Huge <code>(idle)</code> + huge client latency = downstream I/O or pool bottleneck.</span></div>
<div class="lz-layer"><span class="lz-k"><code>(garbage collector)</code></span><span class="lz-v">If GC climbs past ~10&ndash;15% of active CPU, investigate heavy short-lived allocations (large JSON copies, unstreamed buffers) with heap profiling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a>).</span></div>
</div>

<p>Let us run <strong>Demo 1</strong> live on the authoring machine (using <code>cong-cu/pg-tam.mjs</code> set up in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> and the local wire-v3 pool helper <code>chay/perf-14-2-tim-nut-that/pg-pool.mjs</code>). The script boots PostgreSQL 14.19 (port <code>19721</code>) with the exact 100,000-row un-indexed RoomFlow v0 dataset, spawns the RoomFlow v0 server (port <code>19720</code>) with <code>--cpu-prof --cpu-prof-interval=250</code> (sampling every 250 microseconds), fires the exact 150 RPS 5-endpoint open-model workload for 3 seconds, gracefully stops the server with <code>SIGTERM</code> so V8 flushes the <code>.cpuprofile</code> JSON file, and parses the real samples into Self-Time plateaus and folded flame stacks:</p>

<pre><code class="language-bash"><span class="tok-comment"># Run Demo 1: capture real V8 --cpu-prof under Baseline v0 load (requires cong-cu/pg-tam.mjs from Lesson 0.3)</span>
node chay/perf-14-2-tim-nut-that/01-cpu-flame-under-load.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Key excerpt from chay/perf-14-2-tim-nut-that/01-cpu-flame-under-load.mjs</span>
<span class="tok-comment">// Spawning the exact RoomFlow v0 server with V8 sampling profiler enabled under load</span>
srv = spawn(process.execPath, [
  &#39;--cpu-prof&#39;,
  &#96;--cpu-prof-dir=&#36;{profDir}&#96;,
  &#96;--cpu-prof-name=&#36;{profName}&#96;,
  &#39;--cpu-prof-interval=250&#39;,
  new URL(import.meta.url).pathname,
  &#39;--server&#39;, &#39;--pg-port&#39;, String(PG_PORT),
], { stdio: [&#39;ignore&#39;, &#39;pipe&#39;, &#39;pipe&#39;] });

<span class="tok-comment">// Fire Baseline v0 open-model load (150 RPS, 45/22/18/10/5 mix), then SIGTERM to flush .cpuprofile</span>
const loadRes = await runOpenLoad(TARGET_RPS, MEASURE_MS);
const elLag = (await sendHttp(&#39;GET&#39;, &#39;/internal/el-lag&#39;)).body;
srv.kill(&#39;SIGTERM&#39;);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, single run &mdash; your machine will differ):</p>

<div class="out">=== DEMO 1: NODE.JS CPU FLAME PROFILE UNDER BASELINE v0 LOAD (150 RPS, 5 ENDPOINTS) ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 | --cpu-prof-interval=250us
Load: scheduled=450 | completed=450 | dropped=0 | EL Lag p95=12.53ms (max=18.66ms)

--- 1. WALL-CLOCK BREAKDOWN (WHY CPU LOOKS LOW WHILE API IS SLOW) ---
  Total V8 samples : 11678 (5427.6 ms wall-clock profiled)
  (idle) waiting   : 4905.6 ms (90.4% of wall time -&gt; waiting on DB pool / I/O!)
  Non-idle CPU     : 522.1 ms (9.6% of wall time: JS=8.9%, program=0.5%, GC=0.3%)

--- 2. FLAME GRAPH SELF-TIME PLATEAUS (% OF NON-IDLE CPU) ---
   36.6% |  190.8 ms | pbkdf2Sync (pbkdf2:67)
    4.9% |   25.5 ms | writeBuffer (native)
    4.9% |   25.4 ms | (program) (native)
    2.8% |   14.8 ms | (garbage collector) (native)
    2.6% |   13.6 ms | (anonymous) (pg-pool.mjs:84)
    2.4% |   12.7 ms | FastBuffer (buffer:961)

--- 3. TOP CALL STACKS (FOLDED FLAME VIEW: CALLER -&gt; LEAF) ---
   35.0% |  182.8 ms | runMicrotasks -&gt; (anonymous) -&gt; verifyPasswordSync -&gt; pbkdf2Sync
    4.9% |   25.5 ms | Socket._writeGeneric -&gt; writeGeneric -&gt; handleWriteReq -&gt; writeBuffer
    4.9% |   25.4 ms | (program)
    2.8% |   14.8 ms | (garbage collector)
    2.5% |   13.1 ms | readableAddChunkPushByteMode -&gt; addChunk -&gt; emit -&gt; (anonymous)

Diagnosis: Two clues from one profile:
  (A) ~80%+ (idle) proves the #1 wall-clock delay is NOT Node CPU -&gt; inspect DB &amp; pool next (Demo 2 &amp; 3).
  (B) Inside active JS CPU, verifyPasswordSync -&gt; pbkdf2Sync dominates -&gt; synchronous EL blocking spike (5% traffic hurts all routes!).</div>

<p>Pause and admire how much truth one single 3-second profile just unlocked:</p>
<ul>
  <li><strong>Clue A &mdash; <code>90.4% (idle)</code> vs <code>9.6%</code> active CPU:</strong> Out of <code>5,427.6 ms</code> of profiled wall-clock time, Node.js spent <code>4,905.6 ms</code> (90.4%) completely asleep waiting for I/O! GC was a tiny <code>0.3%</code> of wall time (<code>2.8%</code> of active CPU). This instantly kills any theory that &ldquo;we need to rewrite Node.js in Go/Rust&rdquo; or &ldquo;buy more app vCPUs&rdquo; right now. The primary wall-clock bottleneck sits <em>downstream</em> of Node.js (Layers 2 and 3).</li>
  <li><strong>Clue B &mdash; <code>pbkdf2Sync</code> owns <code>36.6%</code> of all active CPU from just 5% of traffic:</strong> Look at the folded stack: <code>runMicrotasks &rarr; (anonymous) &rarr; verifyPasswordSync &rarr; pbkdf2Sync</code> burns <code>190.8 ms</code> of uninterrupted synchronous CPU across only ~23 login requests! Every single call freezes the single Node.js event loop for ~8&ndash;18 ms (<code>EL Lag p95 = 12.53 ms, max = 18.66 ms</code>), delaying timers, HTTP parses, and DB callbacks for <em>all 5 endpoints</em>. Right now it is overshadowed by the 1.8-second DB queue, but the moment you fix PostgreSQL in Lesson 14.3, <code>pbkdf2Sync</code> will become a visible p99 tail-latency hazard whenever login traffic spikes.</li>
</ul>

<p>On your own laptop or staging host, you can inspect the generated <code>.cpuprofile</code> visually in Chrome DevTools (Performance tab) or <strong>speedscope</strong>, or capture interactive HTML flame graphs with <strong>0x</strong> (Node.js) and <strong>async-profiler / JFR</strong> (Java/Spring Boot, covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Lesson 7.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Lesson 7.2</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Reference commands for interactive flame graphs on your local/staging host</span>
<span class="tok-comment"># (Not executed here — 0x and async-profiler are not installed on the authoring machine;</span>
<span class="tok-comment">#  the equivalent V8 sampling profile ran live in Demo 1 above.)</span>

<span class="tok-comment"># Node.js: generate an interactive HTML flame graph while k6 drives staging load</span>
npx 0x --output-dir ./flame-v0 -- node dist/server.js

<span class="tok-comment"># Java / Spring Boot (JDK 21): 30-second CPU flame graph with async-profiler (no safepoint bias)</span>
asprof -d 30 -e cpu -f flame-spring-v0.html &lt;JVM_PID&gt;

<span class="tok-comment"># Java / Spring Boot (built-in JDK 21): low-overhead JFR recording on a live container</span>
jcmd &lt;JVM_PID&gt; JFR.start name=v0 duration=30s filename=/tmp/roomflow-v0.jfr</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Optimising the widest active flame plateau without checking <code>(idle)</code> share first.</strong> If you only looked at &ldquo;36.6% in <code>pbkdf2Sync</code>&rdquo; and ignored &ldquo;90.4% in <code>(idle)</code>,&rdquo; you might rush to make login async first and expect global <code>p95</code> to plunge from 1,850 ms to 50 ms. In reality, because <code>pbkdf2Sync</code> only accounts for 3.5% of total wall-clock time (<code>190.8 ms / 5,427.6 ms</code>), fixing it alone barely moves Baseline v0&rsquo;s 1.85-second <code>list p95</code>! Always read active plateaus <em>alongside</em> wall-clock idle share.</p></div>

<h3>3. Layer 2 &mdash; <code>pg_stat_statements</code> Top 10 and <code>EXPLAIN (ANALYZE, BUFFERS)</code> (Demo 2)</h3>

<p>Demo 1 proved Node.js spent 90.4% of wall-clock time waiting on I/O. Now open the database black box. In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>, you learned to always enable <code>shared_preload_libraries = &#39;pg_stat_statements&#39;</code> <em>before</em> an incident and always reset it between test runs. For our Capstone diagnosis, the exact protocol is:</p>
<ol>
  <li>Run the warm-up window so PostgreSQL populates shared buffers and query plans.</li>
  <li>Run <code>SELECT pg_stat_statements_reset();</code> right before the measured window starts so migration scripts, seed inserts, and warm-up noise vanish.</li>
  <li>Run the exact Baseline v0 5-endpoint open-model workload.</li>
  <li>Pull the <strong>Top 10 queries ordered by <code>total_exec_time DESC</code></strong>, calculate each query&rsquo;s <strong>% share of total DB execution time</strong>, and run <code>EXPLAIN (ANALYZE, BUFFERS)</code> on the top offenders.</li>
</ol>

<pre><code class="language-sql"><span class="tok-comment">-- Top 10 diagnostic query used in Demo 2 (PostgreSQL 14+ uses total_exec_time / mean_exec_time)</span>
<span class="tok-keyword">WITH</span> stats <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span> query, calls, total_exec_time, mean_exec_time,
         round((rows::numeric / GREATEST(calls, 1)), 1) <span class="tok-keyword">AS</span> rows_per_call,
         shared_blks_hit, shared_blks_read
  <span class="tok-keyword">FROM</span> pg_stat_statements
  <span class="tok-keyword">WHERE</span> query <span class="tok-keyword">NOT LIKE</span> <span class="tok-string">&#39;%pg_stat%&#39;</span> <span class="tok-keyword">AND</span> query <span class="tok-keyword">NOT LIKE</span> <span class="tok-string">&#39;SET %&#39;</span>
), tot <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span> GREATEST(sum(total_exec_time), 0.01) <span class="tok-keyword">AS</span> grand_total <span class="tok-keyword">FROM</span> stats
)
<span class="tok-keyword">SELECT</span> round((s.total_exec_time * 100.0 / t.grand_total)::numeric, 1) <span class="tok-keyword">AS</span> share_pct,
       round(s.total_exec_time::numeric, 1) <span class="tok-keyword">AS</span> total_ms,
       s.calls,
       round(s.mean_exec_time::numeric, 2) <span class="tok-keyword">AS</span> mean_ms,
       s.rows_per_call, s.shared_blks_hit, s.shared_blks_read,
       left(regexp_replace(s.query, <span class="tok-string">&#39;[[:space:]]+&#39;</span>, <span class="tok-string">&#39; &#39;</span>, <span class="tok-string">&#39;g&#39;</span>), 68) <span class="tok-keyword">AS</span> sql_fingerprint
<span class="tok-keyword">FROM</span> stats s <span class="tok-keyword">CROSS JOIN</span> tot t
<span class="tok-keyword">ORDER BY</span> s.total_exec_time <span class="tok-keyword">DESC</span>
<span class="tok-keyword">LIMIT</span> 10;</code></pre>

<p>Run <strong>Demo 2</strong> live on PostgreSQL 14.19 (ports <code>19722</code> / <code>19723</code>; requires <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>):</p>

<pre><code class="language-bash">node chay/perf-14-2-tim-nut-that/02-pg-stat-statements-top10.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, single run &mdash; your machine will differ):</p>

<div class="out">=== DEMO 2: pg_stat_statements TOP 10 &amp; EXPLAIN (ANALYZE, BUFFERS) UNDER BASELINE v0 ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 | Pool=4
Window: reset after 800ms warmup -&gt; 3000ms @ 150 RPS (scheduled=450, dropped=11)

--- 1. TOP SQL RANKED BY total_exec_time (THE ONLY TRUE IMPACT METRIC) ---
  #  Share%   Total(ms)   Calls   Mean(ms)   Rows/c   BlksHit   SQL Fingerprint
   1   85.9%    19129.1    2364      8.09      1.0   2720753   SELECT count(*) AS c FROM bookings WHERE room_id = $1 AND status = $
   2   12.8%     2858.3      96     29.77     10.0    110497   SELECT r.id, r.code, count(b.id) AS matched FROM bookings b JOIN roo
   3    1.2%      272.1      44      6.18      1.0     50601   SELECT count(*) FROM bookings WHERE room_id = $1 AND slot_date = $2
   4    0.0%        7.5      79      0.10     10.0      1065   SELECT id, student_code, slot_date, status FROM bookings WHERE room_
   5    0.0%        2.9     197      0.01     12.0       394   SELECT id, code, building, capacity FROM rooms ORDER BY id LIMIT $1
   6    0.0%        2.2      44      0.05      1.0       180   INSERT INTO bookings (room_id, student_code, slot_date, status, purp
   7    0.0%        0.7      79      0.01      1.0        79   SELECT id, code, building, capacity FROM rooms WHERE id = $1
   8    0.0%        0.4      23      0.02      1.0        69   SELECT id, email FROM users WHERE email = $1 LIMIT $2

--- 2. SORTING TRAP CHECK (IF YOU SORTED BY mean_exec_time INSTEAD) ---
  #1 by mean_exec_time : 29.77ms/call (calls=96, total=2858.3ms) -&gt; SELECT r.id, r.code, count(b.id) AS matched FROM bookings b
  (Notice: mean_exec_time puts search #1, hiding that list N+1 burns &gt;80% of total DB time!)

--- 3. EXPLAIN (ANALYZE, BUFFERS) ON TOP 4 QUERIES (UN-INDEXED v0) ---
  [SQL #1 (list N+1 count)]
    -&gt;  Seq Scan on bookings  (cost=0.00..2654.61 rows=1476 width=0) (actual time=0.006..12.199 rows=1667 loops=1)
    Rows Removed by Filter: 98389
    Buffers: shared hit=1152
    Execution Time: 12.361 ms
  [SQL #2 (search ILIKE)]
    -&gt;  Seq Scan on bookings b  (cost=0.00..2404.18 rows=16899 width=8) (actual time=0.004..23.379 rows=16723 loops=1)
    Rows Removed by Filter: 83333
    Buffers: shared hit=1156
    Execution Time: 26.675 ms
  [SQL #3 (write check)]
    -&gt;  Seq Scan on bookings  (cost=0.00..2654.61 rows=1 width=0) (actual time=8.410..8.410 rows=0 loops=1)
    Rows Removed by Filter: 100056
    Buffers: shared hit=1152
    Execution Time: 8.441 ms
  [SQL #4 (detail recent)]
    -&gt;  Index Scan Backward using bookings_pkey on bookings  (cost=0.29..4012.34 rows=1636 width=27) (actual time=0.018..0.150 rows=10 loops=1)
    Rows Removed by Filter: 609
    Buffers: shared hit=18
    Execution Time: 0.171 ms</div>

<p>Read every single row of that output like a detective reading forensic lab results &mdash; four massive findings jump straight off the screen:</p>
<ol>
  <li><strong>The 85.9% Elephant (SQL #1 &mdash; <code>list</code> N+1):</strong> Look at <code>Calls = 2,364</code> vs row #5 <code>SELECT ... FROM rooms LIMIT $1</code> (<code>Calls = 197</code>). Exact ratio: <code>2,364 / 197 = 12.0</code>! That is the textbook N+1 signature (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a>): every single <code>GET /api/v1/rooms?limit=12</code> fires 1 query for rooms plus 12 separate <code>COUNT(*)</code> queries, and each count does a <code>Seq Scan</code> throwing away <code>98,389</code> rows (<code>1,152</code> buffers). Across just 3 seconds, SQL #1 scanned <code>2,720,753</code> 8 KB buffer pages &mdash; roughly <strong>21 GB of RAM pages</strong> &mdash; burning <strong><code>85.9%</code></strong> of all database time!</li>
  <li><strong>The 12.8% Leading-Wildcard Scan (SQL #2 &mdash; <code>search</code>):</strong> <code>WHERE b.purpose ILIKE &#39;%gpu%&#39;</code> scans all 100,000 rows (<code>Rows Removed by Filter: 83,333</code>, <code>26.675 ms</code> each). Together, <strong>SQL #1 and SQL #2 alone consume <code>98.7%</code> of total PostgreSQL execution time!</strong></li>
  <li><strong>The Hidden Surprise on SQL #4 (<code>detail</code> &mdash; Innocent Victim!):</strong> Remember how <code>GET /api/v1/rooms/:id</code> failed its <code>&lt;= 50 ms</code> SLO at <code>334.7 ms</code> in Lesson 14.1? Without running <code>EXPLAIN (ANALYZE, BUFFERS)</code>, you might assume <code>detail</code> was doing a full table scan. Look at the actual plan: PostgreSQL walked <code>bookings_pkey</code> backwards (<code>Index Scan Backward</code>), touched only <code>18</code> buffers, and finished in <strong><code>0.171 ms</code></strong> (<code>0.0%</code> share of DB time)! Why did <code>detail</code> take <code>334.7 ms</code> end-to-end? Because it was trapped in the shared 4-connection pool queue behind SQL #1 and SQL #2! (Note: a quiet room with zero recent bookings would still scan deep backwards, so adding a composite index <code>bookings(room_id, id DESC)</code> remains a good low-priority P2 safeguard, NOT a P0 emergency.)</li>
  <li><strong>Honest Validity Signal (<code>dropped=11</code>):</strong> Notice that in this 3-second run under heavy shared-machine load, 11 of 450 scheduled iterations hit <code>MAX_VUS=180</code>. Always print <code>dropped</code> even during diagnostic runs &mdash; the SQL shares (85.9% / 12.8% / 1.2%) remain rock-solid, and you never hide generator backpressure.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Sorting <code>pg_stat_statements</code> by <code>mean_exec_time</code> instead of <code>total_exec_time</code>.</strong> Look at Section 2 of Demo 2: sorting by average latency per call puts <code>search</code> (<code>29.77 ms/call</code>) at #1 and pushes <code>list</code> (<code>8.09 ms/call</code>) down to #2. If you blindly follow <code>mean_exec_time</code>, you spend two days building a trigram/full-text search index to save 12.8% of DB time while leaving the <strong>85.9% N+1 tsunami</strong> completely untouched!</p></div>

<h3>4. Layer 3 &mdash; Saturation by the USE Method: Host, Container, Node.js, Pool, and PostgreSQL (Demo 3 &mdash; Part A)</h3>

<p>Now zoom out to the whole machine and container stack using Brendan Gregg&rsquo;s <strong>USE Method</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>): for <em>every</em> hardware or software resource, check three numbers &mdash; <strong>Utilization</strong> (% busy), <strong>Saturation</strong> (queue length / wait time / throttling), and <strong>Errors</strong> (timeouts / OOM / deadlocks). Never stop at Host CPU% alone.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Host OS &amp; Disk/Net</span><span class="lz-v">Linux 60-second checklist: <code>uptime</code>, <code>vmstat 1</code> (run queue <code>r</code>, <code>wa</code> iowait), <code>iostat -xz 1</code> (<code>%util</code>, <code>await</code>), <code>sar -n DEV 1</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2. Docker cgroups v2</span><span class="lz-v"><code>cpu.stat</code> (<code>nr_throttled</code>, <code>throttled_usec</code> &mdash; p99 spikes even when host CPU looks idle!), <code>memory.current</code> vs <code>memory.max</code>, <code>memory.events</code> (<code>oom_kill</code>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Node.js Runtime</span><span class="lz-v">Process CPU%, Event Loop Utilization (<code>ELU%</code>), Event Loop Lag (<code>p95/max</code>), V8 Heap Used vs Limit, RSS.</span></div>
<div class="lz-layer"><span class="lz-k">4. DB Connection Pool</span><span class="lz-v"><code>peakActive / maxSize</code> (Utilization), <code>peakQueue</code> &amp; <code>poolWait_p95</code> vs <code>dbExec_p95</code> (Saturation), <code>POOL_TIMEOUT</code> (Errors).</span></div>
<div class="lz-layer"><span class="lz-k">5. PostgreSQL Engine</span><span class="lz-v"><code>pg_stat_activity</code> (active &amp; <code>wait_event_type</code>), <code>pg_stat_database</code> (cache hit ratio, temp files, deadlocks), <code>pg_stat_user_tables</code> (<code>seq_scan</code> vs <code>idx_scan</code>).</span></div>
</div>

<p>When your Capstone staging stack runs on a real Linux VPS with Docker Compose (just like <code>cuongthai.com</code>), run these exact USE commands in a second terminal while k6 is firing load:</p>

<pre><code class="language-bash"><span class="tok-comment"># Reference Linux VPS &amp; Docker cgroups v2 USE commands during a live k6 run</span>
<span class="tok-comment"># (Not executed here — the authoring machine runs macOS without Linux vmstat/cgroups;</span>
<span class="tok-comment">#  the live multi-layer Node + Pool + PostgreSQL USE collector runs in Demo 3 below.)</span>

<span class="tok-comment"># 1. Host CPU run-queue, memory swap, and I/O wait (1-second ticks)</span>
vmstat 1 15
iostat -xz 1 15

<span class="tok-comment"># 2. Container CPU throttling &amp; memory pressure (inside container or host cgroups v2 path)</span>
docker exec roomflow-api cat /sys/fs/cgroup/cpu.stat       <span class="tok-comment"># watch nr_throttled &amp; throttled_usec!</span>
docker exec roomflow-api cat /sys/fs/cgroup/memory.events  <span class="tok-comment"># watch oom / oom_kill</span>
docker stats --no-stream</code></pre>

<div class="note-ct"><p><strong>Real <code>cuongthai.com</code> VPS lesson:</strong> On a single 6 GB RAM VPS running nginx + Next.js + Express + PostgreSQL + Redis, host-level USE limits bite fast. Parallel Next.js Docker builds on the VPS used to exhaust RAM and trigger the Linux OOM killer (<code>exit 137</code>), while Docker build cache once grew to 7.6 GB on the exact same disk holding PostgreSQL &mdash; which is why <code>cuongthai.com</code> moved image builds to a 12-core / 31 GB home machine and added a weekly disk-cleanup cron. Also remember Cloudflare&rsquo;s ~100&ndash;125s origin timeout (<code>524</code>): if saturation stretches request queues near that wall, the edge proxy cuts the connection even if your backend is still grinding.</p></div>

<p>Now run <strong>Demo 3</strong> live on PostgreSQL 14.19 (ports <code>19724</code> / <code>19725</code>; requires <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). Part 1 collects the complete 5-layer USE Scorecard under Baseline v0 (<code>Pool=4 @ 150 RPS</code>); Parts 2&ndash;4 test our impact-estimation probe, prove the &ldquo;blind pool resize&rdquo; trap (<code>Pool=4</code> vs <code>Pool=16</code>), and emit <code>bottlenecks-v0.json</code>:</p>

<pre><code class="language-bash">node chay/perf-14-2-tim-nut-that/03-use-saturation-and-ranking.mjs</code></pre>

<p>Real output from Demo 3 Part 1 (macOS arm64, Node v26.8.1, PostgreSQL 14.19, single run &mdash; your machine will differ):</p>

<div class="out">=== DEMO 3: USE SATURATION SCORECARD, IMPACT RANKING &amp; BLIND-POOL TRAP ===
Env: darwin arm64 (10 vCPU, load1m=60.18) | Node v26.8.1 | PG 14.19

--- 1. MULTI-LAYER USE METHOD SCORECARD (BASELINE v0, POOL=4 @ 150 RPS) ---
  Resource            Utilization          Saturation                 Errors        Verdict
  App Process CPU     12%                  ELU=24.4%                  0             GREEN (headroom)
  Node Event Loop     ELU=24.4%            Lag p95=12.52ms (max 20.84ms)  0             YELLOW (pbkdf2Sync)
  App Memory (V8)     Heap 11.2/4192MB    RSS=68.2MB                 0             GREEN
  DB Conn Pool        4/4 (100%)          peakQ=146 waitP95=222.18ms timeouts=0    RED (BOTTLENECK)
  PostgreSQL Engine   conns=4, hit=99.93% bookings seq/idx=2522/86   deadlocks=0   RED (SEQ SCANS)</div>

<p>Look closely at two subtleties in that real USE Scorecard that separate junior guesses from senior diagnosis:</p>
<ul>
  <li><strong><code>App Process CPU = 12%</code> and <code>Heap = 11.2 MB</code> are GREEN, while <code>DB Conn Pool = 4/4 (100%)</code> with <code>peakQ = 146</code> and <code>waitP95 = 222.18 ms</code> is RED:</strong> The bottleneck is crystal clear. Requests are spending nearly 20&times; longer waiting for a free pool slot than executing fast queries.</li>
  <li><strong>Notice the host <code>load1m = 60.18</code> on this shared authoring machine:</strong> Remember from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a> that OS load average includes <em>every</em> runnable/uninterruptible task on the host &mdash; noisy-neighbour load on a laptop or shared VPS inflates absolute latency numbers (which is why Baseline v0 in Lesson 14.1 uses 3-run medians on a quiet staging host!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Seeing <code>cache hit ratio = 99.93%</code> in PostgreSQL and declaring &ldquo;the database is healthy!&rdquo;</strong> Look at the last line of Demo 3 Part 1: <code>hit = 99.93%</code>, <code>deadlocks = 0</code>! Why is the buffer cache hit ratio nearly 100% while PostgreSQL is dying? Because 100,000 rows fit inside RAM (~9 MB), so PostgreSQL is doing <strong>2,522 full Sequential Scans in RAM</strong> (<code>bookings seq/idx = 2522/86</code>) every 2.5 seconds! High cache hit ratio only means &ldquo;no disk reads&rdquo;; it NEVER proves your queries are indexed or cheap on CPU.</p></div>

<h3>5. Ranking bottlenecks by estimated impact &mdash; and proving the &ldquo;blind pool resize&rdquo; trap (Demo 3 &mdash; Parts B&ndash;D)</h3>

<p>Now you have five real findings from three layers. Which one do you fix first in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Lesson 14.3</a>? Use <strong>Amdahl&rsquo;s Law</strong> (in plain words: <em>if a step only accounts for 10% of total response time, making that step infinitely fast can improve total response time by at most 10%</em>) combined with <strong>Blast Radius</strong> (does this defect poison other routes via a shared pool or event loop?) and <strong>Implementation Effort / Risk</strong>.</p>

<p>Even better: on staging or an isolated clone, PostgreSQL lets you <strong>measure the exact speedup of a candidate index WITHOUT mutating Baseline v0</strong> because PostgreSQL DDL is transactional! Inside one persistent connection, you run <code>BEGIN</code>, create the test index, run <code>ANALYZE</code> and <code>EXPLAIN (ANALYZE, BUFFERS)</code>, and immediately <code>ROLLBACK</code>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Staging-only diagnostic "what-if" probe: measures real index speedup with ZERO schema change left behind</span>
<span class="tok-keyword">BEGIN</span>;
<span class="tok-keyword">CREATE INDEX</span> idx_probe_bookings_room_status <span class="tok-keyword">ON</span> bookings(room_id, status);
<span class="tok-keyword">ANALYZE</span> bookings;
<span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>)
  <span class="tok-keyword">SELECT</span> count(*) <span class="tok-keyword">FROM</span> bookings <span class="tok-keyword">WHERE</span> room_id = 7 <span class="tok-keyword">AND</span> status = <span class="tok-string">&#39;confirmed&#39;</span>;
<span class="tok-keyword">ROLLBACK</span>;</code></pre>

<div class="callout danger"><p><strong>Production safety warning:</strong> NEVER run <code>BEGIN; CREATE INDEX ...; ROLLBACK;</code> on a live production database! Standard <code>CREATE INDEX</code> acquires a <code>SHARE</code> lock that blocks all <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> writes on that table until the build finishes. Use this transactional probe <strong>only on staging or a restored backup clone</strong>; on production, always create real indexes with <code>CREATE INDEX CONCURRENTLY</code> (which cannot run inside a transaction block) or estimate with the <code>hypopg</code> hypothetical-index extension.</p></div>

<p>Now inspect Parts 2, 3, and 4 of Demo 3&rsquo;s real output &mdash; watch what happens when we validate our ranking AND test the classic rookie mistake of quadrupling the connection pool from <code>4</code> to <code>16</code> <em>before</em> fixing SQL #1:</p>

<div class="out">--- 2. TRANSACTIONAL ROLLBACK PROBE (ZERO SCHEMA MUTATION ON v0) ---
  SQL #1 WITHOUT index     : 7.678 ms | Buffers: shared hit=1155 (Seq Scan 100k rows)
  SQL #1 WITH temp index   : 0.953 ms | Buffers: shared hit=1150 read=4 -&gt; 8.1x faster
  Plan node inside txn     : -&gt;  Bitmap Heap Scan on bookings  (cost=23.32..1261.83 rows=1466 width=0) (actual time=0.213..0.878 rows=1667 loops=1)
  Temp index after ROLLBACK: pg_indexes count=0 (v0 schema untouched!)

--- 3. BLIND OPTIMIZATION TRAP: POOL=4 vs POOL=16 (WITHOUT FIXING SQL #1) ---
  Pool=4  (v0)     : global p95=2403.8ms | list p95=2423.9ms | detail p95=442ms | poolWaitP95=222.18ms | dbExecP95=12.87ms
  Pool=16 (blind!) : global p95=1925.4ms | list p95=1968.1ms | detail p95=696ms | poolWaitP95=259.29ms | dbExecP95=100.22ms
  (Notice: raising pool 4x shifts wait from app queue into PG CPU contention; list &amp; detail STILL breach SLO!)

--- 4. IMPACT-RANKED BOTTLENECK BACKLOG (HANDOFF TO LESSON 14.3) ---
  #1 [P0] BN-01 | GET /api/v1/rooms (list, 45% traffic) -&gt; N+1 (1 + 12 queries/req) + missing index bookings(room_id, status)
  #2 [P1] BN-02 | GET /api/v1/rooms/search (search, 22% traffic) -&gt; Leading-wildcard ILIKE full Seq Scan on 100k bookings
  #3 [P1] BN-03 | POST /api/v1/auth/login (login, 5% traffic) -&gt; Synchronous crypto.pbkdf2Sync blocks single Node.js event loop
  #4 [P2] BN-04 | POST /api/v1/bookings (10%) &amp; GET /api/v1/rooms/:id (18%) -&gt; Write check lacks bookings(room_id, slot_date) index (1.3% DB time); detail is mainly a pool-queue victim (0.05ms DB time) though quiet rooms still benefit from bookings(room_id, id DESC)
  #5 [P2] BN-05 | Connection Pool sizing (max=4) &amp; Hot-Read Cache -&gt; Pool tuned blindly before SQL fixes shifts queue into PG thrashing
  Saved ranked backlog: chay/perf-14-2-tim-nut-that/bottlenecks-v0.json</div>

<p>Look at Section 3 &mdash; that single measurement is worth its weight in gold in both production and senior interviews (directly reinforcing <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a> and the HikariCP pool-sizing math):</p>
<ul>
  <li><strong>Before (<code>Pool=4</code>):</strong> <code>dbExecP95 = 12.87 ms</code>, <code>poolWaitP95 = 222.18 ms</code>, <code>detail p95 = 442 ms</code>, <code>list p95 = 2,423.9 ms</code>.</li>
  <li><strong>After blind tweak (<code>Pool=16</code>, 4&times; more connections without fixing SQL #1):</strong> <strong><code>dbExecP95</code> exploded 7.8&times; from <code>12.87 ms</code> to <code>100.22 ms</code>!</strong> Why? Because 16 concurrent full-table scans fought over CPU cores and cache lines inside PostgreSQL, causing context-switching thrash. Worse, <code>detail p95</code> got <strong>57% slower</strong> (<code>442 ms &rarr; 696 ms</code>), <code>poolWaitP95</code> actually rose (<code>222.18 ms &rarr; 259.29 ms</code>), and both endpoints still missed their SLOs by more than 10&times;!</li>
  <li><strong>Meanwhile, the transactional <code>ROLLBACK</code> probe proved SQL #1&rsquo;s upside:</strong> just adding the composite index cut one count from <code>7.678 ms &rarr; 0.953 ms</code> (<strong>8.1&times; faster</strong>), and collapsing the 12 N+1 queries into 1 grouped query in Lesson 14.3 multiplies that win by another 12&times; &mdash; wiping out ~85% of total DB load!</li>
</ul>

<p>Here is the complete <strong>Impact-Ranked Bottleneck Matrix</strong> saved to <code>chay/perf-14-2-tim-nut-that/bottlenecks-v0.json</code> and handed directly to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Lesson 14.3</a>:</p>

<table>
<thead>
<tr><th>Rank</th><th>ID</th><th>Layer &amp; Target</th><th>Measured Evidence (Demos 1&ndash;3)</th><th>Estimated Impact</th><th>Effort</th><th>Fix in 14.3</th></tr>
</thead>
<tbody>
<tr><td><strong>#1</strong></td><td><code>BN-01</code> (P0)</td><td>SQL + Code: <code>list</code> (45%)</td><td><code>85.9%</code> DB time; <code>2,364</code> calls (12&times; N+1); <code>peakQ=146</code>; rollback index probe <code>8.1&times;</code> faster</td><td><strong>Very High</strong> &mdash; collapses pool queue across all 5 endpoints</td><td>Low&ndash;Med</td><td>Steps 1&ndash;2</td></tr>
<tr><td><strong>#2</strong></td><td><code>BN-02</code> (P1)</td><td>SQL: <code>search</code> (22%)</td><td><code>12.8%</code> DB time; highest mean (<code>29.77 ms</code>); <code>Seq Scan</code> removing 83,333 rows</td><td><strong>High</strong> &mdash; brings <code>search</code> under <code>120 ms</code> SLO</td><td>Med</td><td>Step 3</td></tr>
<tr><td><strong>#3</strong></td><td><code>BN-03</code> (P1)</td><td>Node CPU: <code>login</code> (5%)</td><td><code>36.6%</code> active JS CPU in <code>pbkdf2Sync</code>; <code>EL Lag p95=12.53ms</code> (<code>max=18.66ms</code>)</td><td><strong>Med&ndash;High</strong> &mdash; removes cross-route event-loop stalls at scale</td><td>Low</td><td>Step 4</td></tr>
<tr><td><strong>#4</strong></td><td><code>BN-04</code> (P2)</td><td>SQL: <code>write</code> (10%) &amp; <code>detail</code> (18%)</td><td><code>write</code> check <code>1.2%</code> DB time (<code>Seq Scan 8.44ms</code>); <code>detail</code> is <code>0.17ms</code> pool victim (quiet-room safeguard)</td><td><strong>Low&ndash;Med</strong> &mdash; protects <code>write/detail</code> once #1/#2 vanish</td><td>Low</td><td>Step 2</td></tr>
<tr><td><strong>#5</strong></td><td><code>BN-05</code> (P2)</td><td>Pool &amp; Cache</td><td>Blind <code>pool=16</code> made <code>dbExecP95</code> jump <code>7.8&times;</code> (<code>12.87 &rarr; 100.22 ms</code>)</td><td><strong>Multiplier</strong> &mdash; tune pool &amp; Redis cache <em>after</em> #1&ndash;#3</td><td>Low&ndash;Med</td><td>Step 5</td></tr>
</tbody>
</table>

<h3>6. &ldquo;What if&hellip;?&rdquo; scenarios, real-world incidents, and the attacker&rsquo;s angle</h3>

<h4>Three &ldquo;What if&hellip;?&rdquo; scenarios you will hit in real life</h4>
<ul>
  <li><strong>What if Node.js CPU is at 98% and <code>(idle)</code> is under 5%, while PostgreSQL is completely calm?</strong> Flip your priority order: Layer 1 (CPU Flame Graph) is now your P0. Look for synchronous crypto, huge <code>JSON.stringify</code> / regex backtracking, or uncompressed response formatting (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Lesson 6.6</a>), and check whether a single-process container needs <code>node:cluster</code> or horizontal scaling.</li>
  <li><strong>What if an incident hits production and nobody enabled <code>pg_stat_statements</code> beforehand?</strong> You cannot turn it on without restarting PostgreSQL. Immediately fall back to live snapshots of <code>pg_stat_activity</code> (grouping active queries and <code>wait_event_type</code>), <code>pg_locks</code>, and temporarily lowering <code>log_min_duration_statement</code> via <code>ALTER SYSTEM</code> + <code>SELECT pg_reload_conf()</code> (no restart required). Then schedule adding <code>shared_preload_libraries = &#39;pg_stat_statements&#39;</code> in your next maintenance window.</li>
  <li><strong>What if ALL five layers in your USE Scorecard look GREEN (low CPU, low RAM, calm DB, empty pool queue), yet client <code>p99</code> is 2.5 seconds?</strong> Look <em>between</em> or <em>outside</em> the boxes: (1) container cgroups CPU throttling (<code>nr_throttled</code> hidden by low average CPU), (2) slow upstream third-party HTTP calls (payment gateway, LLM API, DNS lookup timeouts), (3) TCP/nginx keep-alive exhaustion (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>), or (4) PostgreSQL row-lock waits (<code>wait_event_type = &#39;Lock&#39;</code>) where CPU is idle because workers are sleeping on a lock.</li>
</ul>

<h4>Real-world incidents &amp; engineering stories (verified sources)</h4>
<ul>
  <li><strong>Cloudflare outage (18/11/2025):</strong> After a ClickHouse permission change at 11:05 UTC caused a query generating Bot Management&rsquo;s feature file to return duplicate rows, the file roughly doubled and exceeded a preallocated limit of 200 features in Cloudflare&rsquo;s core Rust proxy FL2 (triggering an unhandled <code>unwrap()</code> panic and global 5xx errors from 11:20 UTC). Crucially for our lesson: responders <em>initially suspected a massive DDoS attack</em> partly because the external status page coincidentally failed at the same time &mdash; showing why jumping to conclusions from surface symptoms wastes precious minutes compared to checking exact internal telemetry and error signatures across layers.</li>
  <li><strong>Discord (2022&ndash;2023 migration from Cassandra to ScyllaDB):</strong> Before rewriting anything, Discord&rsquo;s engineers profiled their 177-node Cassandra cluster under real traffic and pinpointed exact bottlenecks: JVM garbage-collection pauses, hot partitions causing read storms, and high tail latency. Armed with that diagnosis, they migrated to 72 ScyllaDB nodes and added Rust data services with request coalescing &mdash; cutting historical message read <code>p99</code> from <strong>40&ndash;125 ms down to 15 ms</strong> and write <code>p99</code> from <strong>5&ndash;70 ms down to 5 ms</strong>.</li>
  <li><strong>Cloudflare WAF regex CPU spike (02/07/2019):</strong> A single bad regular expression pushed global proxy CPU to 100% (you will study the full postmortem in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>) &mdash; a textbook reminder that one tiny CPU plateau on a hot path can take down an entire fleet.</li>
</ul>

<h4>The attacker&rsquo;s angle: asymmetric-cost DoS &amp; profiling data leaks</h4>
<p>Every P0/P1 bottleneck you just uncovered in RoomFlow v0 is also a gift to an attacker running an <strong>application-layer Denial-of-Service (DoS)</strong> attack (you will study edge defenses thoroughly in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>):</p>
<ul>
  <li><strong>Low-bandwidth pool &amp; event-loop exhaustion:</strong> An attacker does not need a million-bot network to knock RoomFlow v0 offline. Sending just a few dozen requests/second to <code>GET /api/v1/rooms/search?q=a</code> (triggering 26 ms full-table scans) or <code>POST /api/v1/auth/login</code> (triggering synchronous <code>pbkdf2Sync</code> freezes) saturates the 4-connection pool and stalls the Node.js event loop, making the entire site unusable for legitimate students.</li>
  <li><strong>Data leakage inside diagnostic artifacts:</strong> Debug profiles, slow-query logs, and heap snapshots can accidentally capture sensitive user emails, JWTs, or SQL parameters. <strong>Defenses you can apply immediately:</strong> set PostgreSQL <code>statement_timeout</code> (e.g. <code>5s</code>) so runaway scans die fast; apply per-IP and per-account rate limits on expensive search/login routes (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>); cap or disable SQL parameter logging with <code>log_parameter_max_length = 0</code> on sensitive databases; and never attach raw heap snapshots or unredacted <code>.cpuprofile</code> files to public GitHub issues.</li>
</ul>

<h3>7. How engineering teams do this at work</h3>
<ul>
  <li><strong>Diagnostic Bundle attached to the ticket:</strong> Before writing a single optimization PR, the engineer attaches a 4-item evidence bundle to the Jira/Linear ticket: (1) flame graph HTML / top-plateau table, (2) <code>pg_stat_statements</code> Top 10 CSV + <code>EXPLAIN (ANALYZE, BUFFERS)</code> plans, (3) Grafana USE dashboard screenshot (CPU, cgroups throttling, pool queue, DB wait events), and (4) the impact-ranked backlog (<code>bottlenecks-v0.json</code>).</li>
  <li><strong>Continuous profiling in production:</strong> Rather than waiting to reproduce a bug on staging, mature teams run low-overhead always-on sampling profilers such as <strong>Grafana Pyroscope</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a>) so they can diff flame graphs before and after every release.</li>
  <li><strong>Tech-lead review before schema or pool changes:</strong> Indexing a 50-million-row production table or raising <code>max_connections</code> carries lock and memory risks. Teams review the ranked backlog together, agree on one change at a time (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Lesson 14.3</a>), and verify every production index uses <code>CREATE INDEX CONCURRENTLY</code>.</li>
  <li><strong>Legal &amp; scope boundary:</strong> All load tests and profiling runs stay strictly on authorized staging/local environments (never third-party hosts, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Our Node.js API p95 jumped to 2 seconds, yet CPU usage is only 12%. Where do you look first?&rdquo;</strong>
    <br><strong>Model answer:</strong> Low process CPU (and high <code>(idle)</code> in <code>--cpu-prof</code>) tells me Node.js is waiting on I/O, not crunching JS. I immediately check connection pool saturation (active/max, wait queue, <code>poolWait</code> vs <code>dbExec</code>), PostgreSQL <code>pg_stat_activity</code> / <code>pg_stat_statements</code> ranked by <code>total_exec_time</code>, and slow downstream HTTP calls.
    <br><strong>Follow-up &ldquo;why?&rdquo;:</strong> &ldquo;Could Node.js still have an event-loop problem at 12% CPU?&rdquo; &rarr; Yes, brief synchronous spikes like <code>pbkdf2Sync</code> on 5% of requests can freeze the event loop for 15&ndash;20 ms bursts while averaging low CPU over a whole minute; check <code>monitorEventLoopDelay</code> p99 and active CPU plateaus.
    <br><strong>Common mistake:</strong> Answering &ldquo;scale up the VPS CPU&rdquo; or &ldquo;add more Node.js replicas&rdquo; without checking why CPU is only 12%.</li>
  <li><strong>[Junior 1&ndash;2 yrs] &ldquo;In <code>pg_stat_statements</code>, Query A averages 30 ms (100 calls) and Query B averages 6 ms (2,500 calls). Which do you optimise first?&rdquo;</strong>
    <br><strong>Model answer:</strong> Query B. Total DB time for Query B is <code>6 ms &times; 2,500 = 15,000 ms</code> vs <code>3,000 ms</code> for Query A &mdash; five times the total database load. Moreover, 2,500 calls for a single page flow screams N+1 query, which saturates the connection pool for every other endpoint.
    <br><strong>Follow-up &ldquo;why?&rdquo;:</strong> &ldquo;When would you still check Query A?&rdquo; &rarr; If Query A serves a strict Tier 0 endpoint whose individual SLO is 20 ms, or right after Query B is eliminated and Query A becomes the new #1 share.
    <br><strong>Common mistake:</strong> Sorting by <code>mean_exec_time</code> or <code>max_exec_time</code> and ignoring call frequency.</li>
  <li><strong>[Mid 2&ndash;3 yrs] &ldquo;Our DB connection pool is at 100% utilization with 140 queued requests. Why not just raise pool size from 4 to 32 right now?&rdquo;</strong>
    <br><strong>Model answer:</strong> Pool saturation is often a <em>symptom</em> of slow unindexed queries holding connections too long. Raising the pool blindly without fixing the queries lets 32 concurrent sequential scans thrash PostgreSQL CPU/disk, causing <code>dbExec</code> time to explode (just like our <code>12.87 &rarr; 100.22 ms</code> measurement) and making fast routes even slower. Fix the top SQL queries first, then size the pool by measurement.
    <br><strong>Follow-up &ldquo;why?&rdquo;:</strong> &ldquo;How do you estimate an index&rsquo;s speedup safely on staging?&rdquo; &rarr; Run <code>EXPLAIN (ANALYZE, BUFFERS)</code> before and after inside a <code>BEGIN; CREATE INDEX ...; ROLLBACK;</code> transaction on staging (never on live production due to <code>SHARE</code> write locks).
    <br><strong>Common mistake:</strong> Claiming &ldquo;more connections always means higher throughput.&rdquo;</li>
  <li><strong>[Senior / SRE 3+ yrs] &ldquo;Host CPU is 30%, Postgres cache hit ratio is 99.9%, and RAM is fine &mdash; yet API p99 is awful. Name three hidden saturation traps.&rdquo;</strong>
    <br><strong>Model answer:</strong> (1) Container cgroups CPU throttling (<code>nr_throttled</code> in <code>cpu.stat</code>) pausing the process mid-request even though host CPU has headroom; (2) thousands of in-RAM PostgreSQL Sequential Scans (<code>seq_scan</code> in <code>pg_stat_user_tables</code>) burning CPU/pool slots while reporting 99.9% buffer hit ratio; (3) PostgreSQL row-lock contention (<code>pg_stat_activity</code> showing <code>wait_event_type = &#39;Lock&#39;</code>) or single-threaded event-loop stalls from synchronous crypto/JSON parsing.
    <br><strong>Follow-up &ldquo;why?&rdquo;:</strong> &ldquo;How do you present these findings to leadership so engineering picks the right fix order?&rdquo; &rarr; Build an impact-ranked backlog tied to Amdahl&rsquo;s Law time-share, SLO breach severity, blast radius, and effort, backed by reproducible before-metrics.
    <br><strong>Common mistake:</strong> Relying on a single vanity metric like PostgreSQL cache hit ratio or average host CPU.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Make sure <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> is in place, then run all three diagnostic scripts sequentially: <code>node chay/perf-14-2-tim-nut-that/01-cpu-flame-under-load.mjs</code>, <code>node chay/perf-14-2-tim-nut-that/02-pg-stat-statements-top10.mjs</code>, and <code>node chay/perf-14-2-tim-nut-that/03-use-saturation-and-ranking.mjs</code>.</li>
  <li>In <code>01-cpu-flame-under-load.mjs</code>, change <code>TARGET_RPS</code> temporarily from <code>150</code> to <code>20</code> and re-run. Compare the <code>(idle)</code> percentage, <code>pbkdf2Sync</code> sample count, and <code>EL Lag p95</code> against the 150 RPS run to observe with your own eyes why profiling under low traffic distorts reality.</li>
  <li>Open <code>chay/perf-14-2-tim-nut-that/bottlenecks-v0.json</code> and cross-check every claim in <code>backlog</code> against your own terminal output from Demos 1&ndash;3 (update the measured numbers to match your machine).</li>
  <li>Append a <strong>&ldquo;Lesson 14.2 &mdash; Bottleneck Diagnosis&rdquo;</strong> section to your capstone <code>perf-log.md</code> listing your machine&rsquo;s Top 3 SQL shares, top active CPU plateau, USE red items, and ranked <code>BN-01</code>&ndash;<code>BN-05</code> plan ready for <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Lesson 14.3</a>.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code>, <code>chay/perf-14-2-tim-nut-that/bottlenecks-v0.json</code> is generated with 5 ranked items (<code>BN-01</code> through <code>BN-05</code>), your transactional <code>ROLLBACK</code> probe confirms <code>pg_indexes count=0</code> after rollback, and your <code>perf-log.md</code> records the measured evidence for every rank.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Flame graph (Self vs Inclusive Time)</span><span class="v">Visualisation of sampled call stacks where horizontal width equals CPU time; flat top plateaus reveal functions burning CPU directly.</span></div>
<div class="kv"><span class="k"><code>(idle)</code> time in CPU profile</span><span class="v">Wall-clock fraction V8 spent waiting on I/O or sockets; high <code>(idle)</code> paired with high latency points to downstream DB or pool bottlenecks.</span></div>
<div class="kv"><span class="k"><code>pg_stat_statements</code></span><span class="v">PostgreSQL extension aggregating normalized SQL fingerprints by <code>total_exec_time</code>, <code>calls</code>, <code>mean_exec_time</code>, and buffer blocks.</span></div>
<div class="kv"><span class="k">USE Method</span><span class="v">Brendan Gregg&rsquo;s resource checklist &mdash; Utilization, Saturation, and Errors &mdash; applied across Host, Container, Runtime, Pool, and Database layers.</span></div>
<div class="kv"><span class="k">Amdahl&rsquo;s Law (Impact Ranking)</span><span class="v">Speedup of a system is bounded by the fraction of total time spent in the component you optimise &mdash; always fix the biggest time-share first.</span></div>
<div class="kv"><span class="k">Transactional <code>ROLLBACK</code> probe</span><span class="v">Staging-only technique using PostgreSQL transactional DDL (<code>BEGIN; CREATE INDEX ...; EXPLAIN ANALYZE; ROLLBACK;</code>) to measure index impact without mutating v0.</span></div>
<div class="kv"><span class="k">Pool thrashing</span><span class="v">Degradation caused by raising connection pool size before fixing slow queries, shifting wait time into PostgreSQL CPU contention.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always diagnose <strong>under the exact Baseline v0 open-model load</strong> with zero application code edits, combining all three lenses: CPU Flame Graph, <code>pg_stat_statements</code> Top 10, and the USE Scorecard.</li>
  <li>Read Node.js <code>--cpu-prof</code> in two halves: <code>90.4% (idle)</code> proved our #1 wall-clock delay was outside Node CPU, while <code>36.6%</code> of active CPU in <code>pbkdf2Sync</code> exposed a cross-endpoint event-loop stall hidden inside just 5% login traffic.</li>
  <li>Always reset <code>pg_stat_statements</code> after warm-up and sort by <strong><code>total_exec_time DESC</code></strong> &mdash; sorting by <code>mean_exec_time</code> put <code>search</code> #1 and hid the <code>list</code> N+1 query consuming <code>85.9%</code> of total DB time.</li>
  <li>Use <code>EXPLAIN (ANALYZE, BUFFERS)</code> to separate culprits from victims: <code>detail</code> took only <code>0.171 ms</code> inside PostgreSQL yet missed its 50 ms SLO because it queued behind <code>list</code> and <code>search</code>.</li>
  <li>Never trust a single vanity metric like <code>99.93%</code> cache hit ratio or <code>12%</code> app CPU, and never resize a connection pool blindly: raising <code>pool=4 &rarr; 16</code> before fixing SQL #1 made <code>dbExecP95</code> explode <code>7.8&times;</code>.</li>
  <li>Rank defects by Amdahl&rsquo;s Law time-share, blast radius, and effort into <code>bottlenecks-v0.json</code> (<code>BN-01</code> &rarr; <code>BN-05</code>) so <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Lesson 14.3</a> fixes one bottleneck at a time with maximum leverage.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Flame Graphs &mdash; Brendan Gregg</span><span class="lc-sub">Original reference by the inventor of flame graphs: how to read width, plateaus, and folded call stacks accurately.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Profiling Node.js Applications &mdash; Official Node.js Docs</span><span class="lc-sub">Official guide to built-in V8 CPU profiling flags (<code>--cpu-prof</code>, <code>--prof</code>) and diagnosing hot JS paths.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">pg_stat_statements &mdash; Official PostgreSQL Documentation</span><span class="lc-sub">Complete column reference (<code>total_exec_time</code>, <code>calls</code>, <code>shared_blks_hit</code>) and reset/configuration parameters.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The USE Method &mdash; Brendan Gregg</span><span class="lc-sub">Utilization, Saturation, and Errors checklist for systematically hunting hardware and software bottlenecks without guessing.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">About Pool Sizing &mdash; HikariCP Wiki</span><span class="lc-sub">Classic explanation of why oversized connection pools trigger CPU context-switching thrash and worsen tail latency.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">How Discord Stores Trillions of Messages &mdash; Discord Engineering</span><span class="lc-sub">Real-world bottleneck diagnosis and migration cutting read p99 from 40&ndash;125 ms to 15 ms and write p99 from 5&ndash;70 ms to 5 ms.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Outage on November 18, 2025 &mdash; Official Postmortem</span><span class="lc-sub">Why surface symptoms misled responders toward DDoS before internal telemetry revealed the ClickHouse &rarr; FL2 feature-limit panic.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 &middot; Bài 14.2 &middot; Dự án cuối khoá</span>
<h2>Tìm nút thắt: profile khi chịu tải, top 10 truy vấn, bão hoà USE và xếp hạng tác động</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Bài 14.1</a>, bạn đã khoá được <strong>Mốc ban đầu v0</strong> (Baseline v0 &mdash; <code>baseline-v0.json</code>) trung thực và nhìn thấy 4/5 endpoint của RoomFlow trượt SLO (Service Level Objective &mdash; mục tiêu mức dịch vụ) ở 150 RPS. Giờ tới kỷ luật quan trọng nhất của kỹ sư hiệu năng: <strong>tuyệt đối không đoán mò xem nên sửa chỗ nào trước.</strong> Trong bài này, bạn sẽ soi X-quang đúng hệ thống RoomFlow v0 <em>ngay khi đang chịu tải</em> qua ba lớp &mdash; <strong>CPU flame graph (biểu đồ ngọn lửa CPU qua <code>--cpu-prof</code>)</strong>, bảng <strong><code>pg_stat_statements</code> Top 10 kèm <code>EXPLAIN (ANALYZE, BUFFERS)</code></strong>, và <strong>bảng điểm bão hoà theo phương pháp USE (Utilization &ndash; Saturation &ndash; Errors)</strong> &mdash; rồi xếp hạng mọi nút thắt theo tác động ước lượng vào <code>bottlenecks-v0.json</code> để <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Bài 14.3</a> đánh trúng chỗ lời nhất trước tiên.</p>

<h3>1. Từ Baseline v0 sang chẩn đoán ba lớp: đừng bao giờ tối ưu bằng cảm giác</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4 &mdash; Giám sát: trả lời câu &ldquo;sao nó chậm thế?&rdquo;</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-2-slow-query">Log từ A đến Z 12.2 &mdash; Truy vấn chậm</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-2-hieu-nang">Linux &amp; Bash 14.2 &mdash; Hiệu năng theo phương pháp USE</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-1-tre-vong-lap">Observability 5.1 &mdash; Độ trễ vòng lặp sự kiện</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design 1.2 &mdash; Tìm nút thắt</a>: bạn đã biết từng công cụ riêng lẻ như <code>pg_stat_statements</code>, <code>EXPLAIN ANALYZE</code>, độ trễ vòng lặp sự kiện và phương pháp USE là gì. Ở đây ta <strong>không</strong> giảng lại khái niệm cơ bản đó &mdash; ta ghép cả ba ống kính chẩn đoán chạy <strong>cùng lúc dưới đúng tải Baseline v0</strong>, bóc trần những cái bẫy đánh lừa phép soi đơn lẻ và lập bảng xếp hạng nút thắt bằng con số thật.</p></div>

<p>Quay lại liên tưởng <strong>quán phở giờ trưa</strong> ở Bài 14.1. Bảng ghi tổng duyệt Baseline v0 báo khách đợi 18 phút mới có bát phở (<code>list p95 = 1.851,8 ms</code>), thậm chí khách chỉ gọi cốc trà đá (<code>detail p95 = 334,7 ms</code>) cũng phải đứng chờ. Nếu bạn vội mua thêm máy tính tiền xịn hơn, có thể tốn sạch ngân sách mà hàng người vẫn dài &mdash; vì chỗ tắc thật là một đầu bếp đang thái thịt bằng tay trong khi hai nồi nước dùng vẫn rảnh. Người quản lý giỏi sẽ nhìn <strong>ba dụng cụ đo ngay lúc quán đông nhất</strong>: đồng hồ bấm giờ xem tay từng đầu bếp mất thời gian vào khâu nào (<strong>CPU Flame Graph</strong> &mdash; biểu đồ ngọn lửa), sổ tích kê bếp xem món nào ngốn tổng số phút bếp lớn nhất (<strong><code>pg_stat_statements</code> Top 10</strong>), và bảng kiểm từng lò, từng bàn, từng khay ra món xem chỗ nào đầy ắp hàng đợi (<strong>bảng bão hoà USE</strong>).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đầu vào (14.1)</span><span class="lz-t">Khoá cứng Baseline v0</span><span class="lz-d">Đúng tải mô hình mở 150 RPS (tỉ lệ 45/22/18/10/5), đúng 100.000 dòng bookings, đúng pool=4. <strong>Không sửa</strong> một dòng code app nào khi đang chẩn đoán.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 1</span><span class="lz-t">CPU Flame Profile</span><span class="lz-d">Bật <code>node --cpu-prof</code> khi đang chịu tải. Tách thời gian chờ <code>(idle)</code> khỏi các &ldquo;cao nguyên&rdquo; JS nóng và đơ vòng lặp sự kiện.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 2</span><span class="lz-t">Top 10 SQL + EXPLAIN</span><span class="lz-d">Reset <code>pg_stat_statements</code> sau warm-up, xếp theo <code>total_exec_time</code> và soi <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 3</span><span class="lz-t">Bảng bão hoà USE</span><span class="lz-d">Đo Utilization (mức dùng), Saturation (bão hoà/hàng đợi), Errors (lỗi) từ máy chủ/container tới Node.js, Pool và PostgreSQL.</span></div>
<div class="lz-step"><span class="lz-k">Đầu ra (→ 14.3)</span><span class="lz-t">Danh sách xếp hạng</span><span class="lz-d">Ước lượng tác động (Định luật Amdahl + thăm dò <code>ROLLBACK</code>), loại bẫy sửa mù và xuất <code>bottlenecks-v0.json</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chạy profiler khi máy chủ đang rảnh hoặc tải quá nhẹ.</strong> Nếu bạn bật CPU profiler hay hỏi <code>pg_stat_statements</code> trong lúc tự bấm tay trên trình duyệt 2 request/giây, hình thù nút thắt sẽ hoàn toàn sai lệch: hàng đợi pool bằng 0, độ trễ event loop biến mất, còn tiếng ồn khởi động khung (framework) chiếm trọn biểu đồ ngọn lửa. Luôn thu profile và thống kê SQL <strong>ngay trong lúc máy phát tải mở đang bắn đúng kịch bản Baseline v0</strong>, và luôn reset bộ đếm ngay sau bước làm nóng (warm-up).</p></div>

<h3>2. Lớp 1 &mdash; Flame graph khi đang chịu tải: bắt hàm nóng và đọc tín hiệu <code>(idle)</code> (Demo 1)</h3>

<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Bài 6.3</a>, bạn đã làm quen với <strong>flame graph</strong> (biểu đồ ngọn lửa do Brendan Gregg phát minh khoảng năm 2011) và cờ <code>--cpu-prof</code> của Node.js. Nhớ quy tắc đọc bất biến: <strong>bề rộng ngang là tỉ lệ thời gian CPU, KHÔNG phải thứ tự thời gian trước&ndash;sau.</strong> Trục dọc là độ sâu ngăn xếp lời gọi (call stack &mdash; hàm gọi ở dưới, hàm lá đang chạy nằm trên đỉnh). Những mái bằng rộng tít trên đỉnh &mdash; gọi là <strong>cao nguyên (plateau)</strong> &mdash; chính là hàm đang đốt CPU trực tiếp. Quan trọng không kém, profile V8 của Node.js còn ghi nhận các mẫu <code>(idle)</code> (nhàn rỗi): nếu API chậm rì mà <code>(idle)</code> chiếm 85&ndash;90% thời gian đồng hồ thật (wall-clock), Node.js hề không nghẽn CPU &mdash; nó đang ngồi ngủ chờ I/O hoặc chờ một kết nối trong pool CSDL.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đỉnh mái (Self Time)</span><span class="lz-v">Nơi con trỏ lệnh CPU thực sự dừng lại khi lấy mẫu (vd <code>pbkdf2Sync</code>, <code>writeBuffer</code>, <code>(garbage collector)</code>). Cao nguyên rộng = hàm đốt CPU trực tiếp.</span></div>
<div class="lz-layer"><span class="lz-k">Khung giữa (Inclusive)</span><span class="lz-v">Chuỗi hàm gọi dẫn tới đỉnh lá (vd <code>runMicrotasks &rarr; verifyPasswordSync &rarr; pbkdf2Sync</code>). Cho biết <em>endpoint nào</em> là chủ sở hữu cao nguyên đó.</span></div>
<div class="lz-layer"><span class="lz-k">Nhóm <code>(idle)</code></span><span class="lz-v">Thời gian V8 nằm chờ trong vòng lặp sự kiện libuv đợi phản hồi mạng/CSDL. <code>(idle)</code> rất lớn + độ trễ phía client rất cao = nút thắt nằm ở tầng I/O hoặc pool phía sau.</span></div>
<div class="lz-layer"><span class="lz-k"><code>(garbage collector)</code></span><span class="lz-v">Bộ thu gom rác. Nếu GC vượt ~10&ndash;15% CPU hoạt động, hãy kiểm tra cấp phát đối tượng ngắn hạn quá lớn (copy JSON, buffer không stream) bằng heap snapshot (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a>).</span></div>
</div>

<p>Giờ hãy chạy thật <strong>Demo 1</strong> trên máy của bạn (cần <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> cùng tệp pool cục bộ <code>chay/perf-14-2-tim-nut-that/pg-pool.mjs</code>). Script tự bật PostgreSQL 14.19 (cổng <code>19721</code>) với đúng 100.000 dòng <code>bookings</code> chưa có index của RoomFlow v0, khởi chạy server RoomFlow v0 (cổng <code>19720</code>) kèm cờ <code>--cpu-prof --cpu-prof-interval=250</code> (lấy mẫu mỗi 250 micro-giây), bắn đúng tải mở 150 RPS cho 5 endpoint trong 3 giây, tắt server gọn bằng <code>SIGTERM</code> để V8 xả tệp <code>.cpuprofile</code> ra đĩa, rồi đọc thẳng tệp JSON đó để in bảng cao nguyên Self-Time và ngăn xếp gộp (folded flame stacks):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy Demo 1: bắt V8 --cpu-prof thật dưới tải Baseline v0 (cần cong-cu/pg-tam.mjs từ Bài 0.3)</span>
node chay/perf-14-2-tim-nut-that/01-cpu-flame-under-load.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chính trong chay/perf-14-2-tim-nut-that/01-cpu-flame-under-load.mjs</span>
<span class="tok-comment">// Bật đúng server RoomFlow v0 có gắn bộ lấy mẫu CPU V8 trong lúc chịu tải</span>
srv = spawn(process.execPath, [
  &#39;--cpu-prof&#39;,
  &#96;--cpu-prof-dir=&#36;{profDir}&#96;,
  &#96;--cpu-prof-name=&#36;{profName}&#96;,
  &#39;--cpu-prof-interval=250&#39;,
  new URL(import.meta.url).pathname,
  &#39;--server&#39;, &#39;--pg-port&#39;, String(PG_PORT),
], { stdio: [&#39;ignore&#39;, &#39;pipe&#39;, &#39;pipe&#39;] });

<span class="tok-comment">// Bắn đúng tải mở Baseline v0 (150 RPS, tỉ lệ 45/22/18/10/5), rồi gửi SIGTERM để V8 xả .cpuprofile</span>
const loadRes = await runOpenLoad(TARGET_RPS, MEASURE_MS);
const elLag = (await sendHttp(&#39;GET&#39;, &#39;/internal/el-lag&#39;)).body;
srv.kill(&#39;SIGTERM&#39;);</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: NODE.JS CPU FLAME PROFILE UNDER BASELINE v0 LOAD (150 RPS, 5 ENDPOINTS) ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 | --cpu-prof-interval=250us
Load: scheduled=450 | completed=450 | dropped=0 | EL Lag p95=12.53ms (max=18.66ms)

--- 1. WALL-CLOCK BREAKDOWN (WHY CPU LOOKS LOW WHILE API IS SLOW) ---
  Total V8 samples : 11678 (5427.6 ms wall-clock profiled)
  (idle) waiting   : 4905.6 ms (90.4% of wall time -&gt; waiting on DB pool / I/O!)
  Non-idle CPU     : 522.1 ms (9.6% of wall time: JS=8.9%, program=0.5%, GC=0.3%)

--- 2. FLAME GRAPH SELF-TIME PLATEAUS (% OF NON-IDLE CPU) ---
   36.6% |  190.8 ms | pbkdf2Sync (pbkdf2:67)
    4.9% |   25.5 ms | writeBuffer (native)
    4.9% |   25.4 ms | (program) (native)
    2.8% |   14.8 ms | (garbage collector) (native)
    2.6% |   13.6 ms | (anonymous) (pg-pool.mjs:84)
    2.4% |   12.7 ms | FastBuffer (buffer:961)

--- 3. TOP CALL STACKS (FOLDED FLAME VIEW: CALLER -&gt; LEAF) ---
   35.0% |  182.8 ms | runMicrotasks -&gt; (anonymous) -&gt; verifyPasswordSync -&gt; pbkdf2Sync
    4.9% |   25.5 ms | Socket._writeGeneric -&gt; writeGeneric -&gt; handleWriteReq -&gt; writeBuffer
    4.9% |   25.4 ms | (program)
    2.8% |   14.8 ms | (garbage collector)
    2.5% |   13.1 ms | readableAddChunkPushByteMode -&gt; addChunk -&gt; emit -&gt; (anonymous)

Diagnosis: Two clues from one profile:
  (A) ~80%+ (idle) proves the #1 wall-clock delay is NOT Node CPU -&gt; inspect DB &amp; pool next (Demo 2 &amp; 3).
  (B) Inside active JS CPU, verifyPasswordSync -&gt; pbkdf2Sync dominates -&gt; synchronous EL blocking spike (5% traffic hurts all routes!).</div>

<p>Dừng lại 10 giây nhìn hai manh mối cực sắc vừa lộ ra từ đúng một lượt profile 3 giây:</p>
<ul>
  <li><strong>Manh mối A &mdash; <code>90,4% (idle)</code> so với <code>9,6%</code> CPU hoạt động:</strong> Trong <code>5.427,6 ms</code> thời gian đồng hồ được lấy mẫu, Node.js dành tới <code>4.905,6 ms</code> (90,4%) nằm ngủ chờ I/O! Bộ thu gom rác GC chỉ tốn <code>0,3%</code> thời gian tổng (<code>2,8%</code> CPU hoạt động). Một con số duy nhất bác bỏ ngay mọi ý kiến kiểu &ldquo;Node.js chậm quá, viết lại bằng Go đi&rdquo; hay &ldquo;nâng thêm vCPU cho container app&rdquo;. Nút thắt thời gian số 1 nằm ở <em>phía sau</em> Node.js (Lớp 2 và Lớp 3).</li>
  <li><strong>Manh mối B &mdash; <code>pbkdf2Sync</code> nuốt <code>36,6%</code> toàn bộ CPU hoạt động chỉ từ 5% lưu lượng:</strong> Nhìn ngăn xếp gộp: <code>runMicrotasks &rarr; (anonymous) &rarr; verifyPasswordSync &rarr; pbkdf2Sync</code> đốt tới <code>190,8 ms</code> CPU đồng bộ liên tục chỉ qua khoảng 23 lượt đăng nhập! Mỗi lần gọi làm đóng băng luồng chính Node.js chừng 8&ndash;18 ms (<code>EL Lag p95 = 12,53 ms, max = 18,66 ms</code>), kéo chậm việc đọc HTTP và nhận kết quả CSDL của <em>cả 4 endpoint còn lại</em>. Lúc này nó đang bị che khuất dưới hàng đợi CSDL 1,8 giây, nhưng hễ bạn sửa xong PostgreSQL ở Bài 14.3, <code>pbkdf2Sync</code> sẽ lập tức trồi lên phá nát <code>p99</code> khi sinh viên đổ xô đăng nhập lúc 07:00.</li>
</ul>

<p>Trên máy cá nhân hoặc máy staging, bạn có thể thả tệp <code>.cpuprofile</code> vào tab Performance của Chrome DevTools hay công cụ <strong>speedscope</strong> để kéo zoom trực quan, hoặc sinh flame graph HTML tương tác bằng <strong>0x</strong> (Node.js) và <strong>async-profiler / JFR</strong> (Java/Spring Boot, đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Bài 7.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Bài 7.2</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Lệnh tham khảo dựng flame graph tương tác trên máy cá nhân / staging</span>
<span class="tok-comment"># (Đoạn này không chạy trong bài — máy soạn không cài 0x và async-profiler;</span>
<span class="tok-comment">#  hành vi lấy mẫu CPU V8 tương đương đã chạy thật ở Demo 1 phía trên.)</span>

<span class="tok-comment"># Node.js: sinh flame graph HTML tương tác trong khi k6 bắn tải vào staging</span>
npx 0x --output-dir ./flame-v0 -- node dist/server.js

<span class="tok-comment"># Java / Spring Boot (JDK 21): flame graph CPU 30 giây bằng async-profiler (không bị safepoint bias)</span>
asprof -d 30 -e cpu -f flame-spring-v0.html &lt;JVM_PID&gt;

<span class="tok-comment"># Java / Spring Boot (tích hợp sẵn JDK 21): ghi JFR chi phí thấp trên container đang chạy</span>
jcmd &lt;JVM_PID&gt; JFR.start name=v0 duration=30s filename=/tmp/roomflow-v0.jfr</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Thấy cao nguyên rộng nhất trong CPU hoạt động là lao vào sửa ngay mà quên nhìn tỉ lệ <code>(idle)</code>.</strong> Nếu bạn chỉ thấy &ldquo;<code>36,6%</code> nằm ở <code>pbkdf2Sync</code>&rdquo; mà bỏ qua &ldquo;<code>90,4%</code> là <code>(idle)</code>&rdquo;, bạn rất dễ sửa đăng nhập sang bất đồng bộ trước rồi kỳ vọng <code>p95</code> chung tụt từ 1.850 ms xuống 50 ms. Thực tế, <code>pbkdf2Sync</code> chỉ chiếm 3,5% tổng thời gian đồng hồ (<code>190,8 ms / 5.427,6 ms</code>), nên sửa riêng nó gần như không làm nhúc nhích mức 1,85 giây của <code>list</code>! Luôn đọc cao nguyên CPU hoạt động <em>đi cặp</em> với tỉ lệ chờ <code>(idle)</code>.</p></div>

<h3>3. Lớp 2 &mdash; <code>pg_stat_statements</code> Top 10 và <code>EXPLAIN (ANALYZE, BUFFERS)</code> (Demo 2)</h3>

<p>Demo 1 chứng minh Node.js dành 90,4% thời gian đồng hồ để chờ I/O. Giờ mở hộp đen cơ sở dữ liệu. Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>, bạn đã biết phải bật sẵn <code>shared_preload_libraries = &#39;pg_stat_statements&#39;</code> <em>trước khi</em> có sự cố và luôn đặt lại bộ đếm giữa các lượt đo. Quy trình chuẩn cho dự án cuối khoá gồm 4 bước:</p>
<ol>
  <li>Chạy cửa sổ làm nóng (warm-up) để PostgreSQL nạp bộ đệm dùng chung (shared buffers) và kế hoạch truy vấn.</li>
  <li>Chạy <code>SELECT pg_stat_statements_reset();</code> ngay trước cửa sổ đo chính để quét sạch tiếng ồn từ migration, gieo dữ liệu mẫu và lượt warm-up.</li>
  <li>Bắn đúng tải mở 5 endpoint của Baseline v0.</li>
  <li>Rút bảng <strong>Top 10 truy vấn sắp theo <code>total_exec_time DESC</code></strong>, tính <strong>% thị phần tổng thời gian CSDL</strong> của từng câu, rồi chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> trên các thủ phạm đầu bảng.</li>
</ol>

<pre><code class="language-sql"><span class="tok-comment">-- Câu SQL rút Top 10 dùng trong Demo 2 (PostgreSQL 14+ dùng cột total_exec_time / mean_exec_time)</span>
<span class="tok-keyword">WITH</span> stats <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span> query, calls, total_exec_time, mean_exec_time,
         round((rows::numeric / GREATEST(calls, 1)), 1) <span class="tok-keyword">AS</span> rows_per_call,
         shared_blks_hit, shared_blks_read
  <span class="tok-keyword">FROM</span> pg_stat_statements
  <span class="tok-keyword">WHERE</span> query <span class="tok-keyword">NOT LIKE</span> <span class="tok-string">&#39;%pg_stat%&#39;</span> <span class="tok-keyword">AND</span> query <span class="tok-keyword">NOT LIKE</span> <span class="tok-string">&#39;SET %&#39;</span>
), tot <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span> GREATEST(sum(total_exec_time), 0.01) <span class="tok-keyword">AS</span> grand_total <span class="tok-keyword">FROM</span> stats
)
<span class="tok-keyword">SELECT</span> round((s.total_exec_time * 100.0 / t.grand_total)::numeric, 1) <span class="tok-keyword">AS</span> share_pct,
       round(s.total_exec_time::numeric, 1) <span class="tok-keyword">AS</span> total_ms,
       s.calls,
       round(s.mean_exec_time::numeric, 2) <span class="tok-keyword">AS</span> mean_ms,
       s.rows_per_call, s.shared_blks_hit, s.shared_blks_read,
       left(regexp_replace(s.query, <span class="tok-string">&#39;[[:space:]]+&#39;</span>, <span class="tok-string">&#39; &#39;</span>, <span class="tok-string">&#39;g&#39;</span>), 68) <span class="tok-keyword">AS</span> sql_fingerprint
<span class="tok-keyword">FROM</span> stats s <span class="tok-keyword">CROSS JOIN</span> tot t
<span class="tok-keyword">ORDER BY</span> s.total_exec_time <span class="tok-keyword">DESC</span>
<span class="tok-keyword">LIMIT</span> 10;</code></pre>

<p>Chạy thật <strong>Demo 2</strong> trên PostgreSQL 14.19 (cổng <code>19722</code> / <code>19723</code>; cần <code>cong-cu/pg-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>):</p>

<pre><code class="language-bash">node chay/perf-14-2-tim-nut-that/02-pg-stat-statements-top10.mjs</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: pg_stat_statements TOP 10 &amp; EXPLAIN (ANALYZE, BUFFERS) UNDER BASELINE v0 ===
Env: darwin arm64 | Node v26.8.1 | PG 14.19 | Pool=4
Window: reset after 800ms warmup -&gt; 3000ms @ 150 RPS (scheduled=450, dropped=11)

--- 1. TOP SQL RANKED BY total_exec_time (THE ONLY TRUE IMPACT METRIC) ---
  #  Share%   Total(ms)   Calls   Mean(ms)   Rows/c   BlksHit   SQL Fingerprint
   1   85.9%    19129.1    2364      8.09      1.0   2720753   SELECT count(*) AS c FROM bookings WHERE room_id = $1 AND status = $
   2   12.8%     2858.3      96     29.77     10.0    110497   SELECT r.id, r.code, count(b.id) AS matched FROM bookings b JOIN roo
   3    1.2%      272.1      44      6.18      1.0     50601   SELECT count(*) FROM bookings WHERE room_id = $1 AND slot_date = $2
   4    0.0%        7.5      79      0.10     10.0      1065   SELECT id, student_code, slot_date, status FROM bookings WHERE room_
   5    0.0%        2.9     197      0.01     12.0       394   SELECT id, code, building, capacity FROM rooms ORDER BY id LIMIT $1
   6    0.0%        2.2      44      0.05      1.0       180   INSERT INTO bookings (room_id, student_code, slot_date, status, purp
   7    0.0%        0.7      79      0.01      1.0        79   SELECT id, code, building, capacity FROM rooms WHERE id = $1
   8    0.0%        0.4      23      0.02      1.0        69   SELECT id, email FROM users WHERE email = $1 LIMIT $2

--- 2. SORTING TRAP CHECK (IF YOU SORTED BY mean_exec_time INSTEAD) ---
  #1 by mean_exec_time : 29.77ms/call (calls=96, total=2858.3ms) -&gt; SELECT r.id, r.code, count(b.id) AS matched FROM bookings b
  (Notice: mean_exec_time puts search #1, hiding that list N+1 burns &gt;80% of total DB time!)

--- 3. EXPLAIN (ANALYZE, BUFFERS) ON TOP 4 QUERIES (UN-INDEXED v0) ---
  [SQL #1 (list N+1 count)]
    -&gt;  Seq Scan on bookings  (cost=0.00..2654.61 rows=1476 width=0) (actual time=0.006..12.199 rows=1667 loops=1)
    Rows Removed by Filter: 98389
    Buffers: shared hit=1152
    Execution Time: 12.361 ms
  [SQL #2 (search ILIKE)]
    -&gt;  Seq Scan on bookings b  (cost=0.00..2404.18 rows=16899 width=8) (actual time=0.004..23.379 rows=16723 loops=1)
    Rows Removed by Filter: 83333
    Buffers: shared hit=1156
    Execution Time: 26.675 ms
  [SQL #3 (write check)]
    -&gt;  Seq Scan on bookings  (cost=0.00..2654.61 rows=1 width=0) (actual time=8.410..8.410 rows=0 loops=1)
    Rows Removed by Filter: 100056
    Buffers: shared hit=1152
    Execution Time: 8.441 ms
  [SQL #4 (detail recent)]
    -&gt;  Index Scan Backward using bookings_pkey on bookings  (cost=0.29..4012.34 rows=1636 width=27) (actual time=0.018..0.150 rows=10 loops=1)
    Rows Removed by Filter: 609
    Buffers: shared hit=18
    Execution Time: 0.171 ms</div>

<p>Đọc kỹ từng dòng kết quả trên như đọc hồ sơ khám nghiệm pháp y &mdash; bốn phát hiện cực đắt giá bật thẳng ra trước mắt:</p>
<ol>
  <li><strong>Con voi 85,9% (SQL #1 &mdash; N+1 của <code>list</code>):</strong> So <code>Calls = 2.364</code> ở dòng #1 với dòng #5 <code>SELECT ... FROM rooms LIMIT $1</code> (<code>Calls = 197</code>). Tỉ lệ đúng chẵn <code>2.364 / 197 = 12,0</code>! Đó là chữ ký kinh điển của lỗi truy vấn N+1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a>): mỗi request <code>GET /api/v1/rooms?limit=12</code> bắn 1 câu lấy danh sách phòng cộng thêm 12 câu <code>COUNT(*)</code> rời, và mỗi câu <code>COUNT</code> phải quét tuần tự (<code>Seq Scan</code>) vứt bỏ tới <code>98.389</code> dòng (<code>1.152</code> trang đệm). Chỉ trong 3 giây, riêng SQL #1 đã lướt qua <code>2.720.753</code> trang đệm 8 KB &mdash; tương đương gần <strong>21 GB dữ liệu trong RAM</strong> &mdash; ngốn trọn <strong><code>85,9%</code></strong> tổng thời gian CSDL!</li>
  <li><strong>Cú quét dấu phần trăm đầu 12,8% (SQL #2 &mdash; <code>search</code>):</strong> <code>WHERE b.purpose ILIKE &#39;%gpu%&#39;</code> quét sạch 100.000 dòng (<code>Rows Removed by Filter: 83.333</code>, mất <code>26,675 ms</code> mỗi lần). Cộng dồn lại, <strong>riêng SQL #1 và SQL #2 đã chiếm tới <code>98,7%</code> toàn bộ thời gian chạy PostgreSQL!</strong></li>
  <li><strong>Bất ngờ lớn ở SQL #4 (<code>detail</code> &mdash; nạn nhân vô tội!):</strong> Nhớ lại ở Bài 14.1, <code>GET /api/v1/rooms/:id</code> trượt SLO <code>&lt;= 50 ms</code> tới tận <code>334,7 ms</code>? Nếu không chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code>, ai cũng dễ đoán bừa rằng <code>detail</code> bị Seq Scan. Nhìn kế hoạch thật: bộ lập kế hoạch PostgreSQL tự đi lùi trên khoá chính (<code>Index Scan Backward using bookings_pkey</code>), chỉ chạm đúng <code>18</code> trang đệm và chạy xong trong <strong><code>0,171 ms</code></strong> (thị phần <code>0,0%</code> thời gian CSDL)! Vậy vì sao <code>detail</code> chậm tới <code>334,7 ms</code>? Vì nó bị kẹt cứng trong hàng đợi pool 4 kết nối dùng chung, xếp sau hàng nghìn câu quét của <code>list</code> và <code>search</code>! (Lưu ý: với một phòng ít người đặt gần đây, đi lùi theo khoá chính vẫn có thể quét sâu, nên thêm index ghép <code>bookings(room_id, id DESC)</code> vẫn là lớp bảo vệ P2 nên làm, chứ KHÔNG phải ưu tiên P0.)</li>
  <li><strong>Trung thực với tín hiệu hợp lệ (<code>dropped=11</code>):</strong> Để ý trong lượt chạy 3 giây này khi máy soạn có nhiều tiến trình khác chạy chung, 11/450 lượt đã chạm trần <code>MAX_VUS=180</code>. Luôn in số <code>dropped</code> kể cả lúc chẩn đoán &mdash; tỉ trọng SQL (85,9% / 12,8% / 1,2%) vẫn vững chắc, và bạn không bao giờ giấu hiện tượng máy phát tải chịu áp ngược (backpressure).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Xếp hạng <code>pg_stat_statements</code> theo <code>mean_exec_time</code> (trung bình mỗi lần) thay vì <code>total_exec_time</code> (tổng thời gian).</strong> Nhìn Mục 2 của Demo 2: xếp theo thời gian trung bình đưa <code>search</code> (<code>29,77 ms/lần</code>) lên hạng #1 và đẩy <code>list</code> (<code>8,09 ms/lần</code>) xuống hạng #2. Nếu mù quáng chạy theo <code>mean_exec_time</code>, bạn mất hai ngày dựng chỉ mục trigram/toàn văn để tiết kiệm 12,8% thời gian CSDL trong khi để nguyên <strong>cơn sóng thần N+1 chiếm 85,9%</strong> cày nát pool!</p></div>

<h3>4. Lớp 3 &mdash; Bão hoà theo phương pháp USE: Máy chủ, Container, Node.js, Pool và PostgreSQL (Demo 3 &mdash; Phần A)</h3>

<p>Giờ lùi ra nhìn toàn bộ máy chủ và container bằng <strong>phương pháp USE</strong> (Brendan Gregg &mdash; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>): với <em>mỗi</em> tài nguyên phần cứng hoặc phần mềm, luôn hỏi đủ ba con số &mdash; <strong>Utilization</strong> (mức sử dụng %), <strong>Saturation</strong> (mức bão hoà: độ dài hàng đợi, thời gian chờ, số lần bị bóp CPU), và <strong>Errors</strong> (số lỗi: timeout, OOM, deadlock). Không bao giờ chỉ nhìn mỗi % CPU của máy chủ.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Hệ điều hành &amp; Đĩa/Mạng</span><span class="lz-v">Danh sách 60 giây Linux: <code>uptime</code>, <code>vmstat 1</code> (hàng đợi chạy <code>r</code>, chờ đĩa <code>wa</code>), <code>iostat -xz 1</code> (<code>%util</code>, <code>await</code>), <code>sar -n DEV 1</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2. Docker cgroups v2</span><span class="lz-v"><code>cpu.stat</code> (<code>nr_throttled</code>, <code>throttled_usec</code> &mdash; làm <code>p99</code> nhảy vọt dù CPU máy chủ còn rảnh!), <code>memory.current</code> vs <code>memory.max</code>, <code>memory.events</code> (<code>oom_kill</code>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Tầng chạy Node.js</span><span class="lz-v">CPU% tiến trình, độ bận vòng lặp sự kiện (<code>ELU%</code>), độ trễ vòng lặp sự kiện (<code>EL Lag p95/max</code>), V8 Heap đang dùng so với trần, bộ nhớ RSS.</span></div>
<div class="lz-layer"><span class="lz-k">4. Connection Pool CSDL</span><span class="lz-v"><code>peakActive / maxSize</code> (Utilization), <code>peakQueue</code> và <code>poolWait_p95</code> so với <code>dbExec_p95</code> (Saturation), <code>POOL_TIMEOUT</code> (Errors).</span></div>
<div class="lz-layer"><span class="lz-k">5. Máy chủ PostgreSQL</span><span class="lz-v"><code>pg_stat_activity</code> (phiên đang chạy &amp; <code>wait_event_type</code>), <code>pg_stat_database</code> (tỉ lệ trúng đệm, tệp tạm, deadlock), <code>pg_stat_user_tables</code> (<code>seq_scan</code> vs <code>idx_scan</code>).</span></div>
</div>

<p>Khi hệ staging dự án cuối khoá của bạn chạy trên một VPS Linux dùng Docker Compose (y hệt <code>cuongthai.com</code>), hãy mở một cửa sổ terminal thứ hai và chạy đúng bộ lệnh USE này trong lúc k6 đang bắn tải:</p>

<pre><code class="language-bash"><span class="tok-comment"># Lệnh USE tham khảo cho VPS Linux và Docker cgroups v2 trong lúc k6 đang chạy</span>
<span class="tok-comment"># (Đoạn này không chạy trên máy soạn macOS — không có vmstat/cgroups Linux;</span>
<span class="tok-comment">#  bộ thu thập USE nhiều tầng cho Node + Pool + PostgreSQL đã chạy thật ở Demo 3 dưới đây.)</span>

<span class="tok-comment"># 1. Hàng đợi CPU máy chủ, bộ nhớ swap và chờ đĩa (nhịp 1 giây)</span>
vmstat 1 15
iostat -xz 1 15

<span class="tok-comment"># 2. Kiểm tra container bị bóp CPU (throttling) và áp lực RAM (cgroups v2)</span>
docker exec roomflow-api cat /sys/fs/cgroup/cpu.stat       <span class="tok-comment"># soi kỹ nr_throttled và throttled_usec!</span>
docker exec roomflow-api cat /sys/fs/cgroup/memory.events  <span class="tok-comment"># soi oom / oom_kill</span>
docker stats --no-stream</code></pre>

<div class="note-ct"><p><strong>Bài học thật từ VPS của <code>cuongthai.com</code>:</strong> Trên một VPS đơn 6 GB RAM gánh cùng lúc nginx + Next.js + Express + PostgreSQL + Redis, giới hạn tài nguyên tầng máy chủ siết rất nhanh. Việc build ảnh Next.js song song ngay trên VPS từng làm cạn RAM và bị Linux OOM killer giết thẳng (mã thoát <code>137</code>), còn cache build Docker từng phình tới 7,6 GB trên đúng ổ đĩa chứa PostgreSQL &mdash; đó là lý do <code>cuongthai.com</code> dời khâu build về máy nhà (12 nhân / 31 GB RAM) và đặt cron dọn đĩa hằng tuần. Đồng thời nhớ ngưỡng cắt ~100&ndash;125 giây của Cloudflare (lỗi <code>524</code>): nếu bão hoà kéo hàng đợi chạm tường đó, proxy biên sẽ cắt kết nối ngay cả khi backend vẫn đang cày tiếp.</p></div>

<p>Giờ chạy thật <strong>Demo 3</strong> trên PostgreSQL 14.19 (cổng <code>19724</code> / <code>19725</code>; cần <code>cong-cu/pg-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Phần 1 in trọn <strong>Bảng điểm USE 5 lớp</strong> dưới tải Baseline v0 (<code>Pool=4 @ 150 RPS</code>); các Phần 2&ndash;4 chạy phép thăm dò ước lượng tác động, kiểm chứng bẫy &ldquo;tăng pool mù&rdquo; (<code>Pool=4</code> vs <code>Pool=16</code>) và xuất tệp <code>bottlenecks-v0.json</code>:</p>

<pre><code class="language-bash">node chay/perf-14-2-tim-nut-that/03-use-saturation-and-ranking.mjs</code></pre>

<p>Kết quả thật Phần 1 của Demo 3 (đo trên máy soạn macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: USE SATURATION SCORECARD, IMPACT RANKING &amp; BLIND-POOL TRAP ===
Env: darwin arm64 (10 vCPU, load1m=60.18) | Node v26.8.1 | PG 14.19

--- 1. MULTI-LAYER USE METHOD SCORECARD (BASELINE v0, POOL=4 @ 150 RPS) ---
  Resource            Utilization          Saturation                 Errors        Verdict
  App Process CPU     12%                  ELU=24.4%                  0             GREEN (headroom)
  Node Event Loop     ELU=24.4%            Lag p95=12.52ms (max 20.84ms)  0             YELLOW (pbkdf2Sync)
  App Memory (V8)     Heap 11.2/4192MB    RSS=68.2MB                 0             GREEN
  DB Conn Pool        4/4 (100%)          peakQ=146 waitP95=222.18ms timeouts=0    RED (BOTTLENECK)
  PostgreSQL Engine   conns=4, hit=99.93% bookings seq/idx=2522/86   deadlocks=0   RED (SEQ SCANS)</div>

<p>Nhìn kỹ hai chi tiết tinh tế trong Bảng điểm USE thật này &mdash; đây là ranh giới giữa người đoán mò và kỹ sư chẩn đoán bài bản:</p>
<ul>
  <li><strong><code>App Process CPU = 12%</code> và <code>Heap = 11,2 MB</code> đều XANH, trong khi <code>DB Conn Pool = 4/4 (100%)</code> với <code>peakQ = 146</code> và <code>waitP95 = 222,18 ms</code> ĐỎ RỰC:</strong> Nút thắt hiện nguyên hình không còn chỗ cãi. Request phải xếp hàng chờ suất kết nối lâu gần gấp 20 lần thời gian chạy các truy vấn nhanh.</li>
  <li><strong>Chú ý chỉ số <code>load1m = 60,18</code> của máy chủ soạn:</strong> Nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a>: load average của hệ điều hành tính gộp <em>mọi</em> tác vụ đang tranh CPU/I/O trên toàn máy &mdash; nhiễu từ tiến trình hàng xóm trên laptop hay VPS dùng chung sẽ làm phồng độ trễ tuyệt đối (đó là lý do Bài 14.1 bắt buộc đo trung vị 3 lượt trên staging sạch!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Nhìn thấy <code>cache hit ratio = 99,93%</code> trong PostgreSQL rồi kết luận &ldquo;CSDL rất khoẻ!&rdquo;</strong> Soi lại dòng cuối Phần 1 Demo 3: <code>hit = 99,93%</code>, <code>deadlocks = 0</code>! Vì sao tỉ lệ trúng bộ đệm gần 100% mà PostgreSQL vẫn nghẽn nặng? Vì 100.000 dòng chỉ chiếm khoảng ~9 MB nên nằm gọn trong RAM, thế là PostgreSQL đang chạy <strong>2.522 lần Quét tuần tự ngay trong RAM</strong> (<code>bookings seq/idx = 2522/86</code>) chỉ trong 2,5 giây! Tỉ lệ trúng đệm cao chỉ chứng minh &ldquo;không phải đọc đĩa&rdquo;; nó KHÔNG BAO GIỜ chứng minh truy vấn của bạn có index hay nhẹ CPU.</p></div>

<h3>5. Xếp hạng nút thắt theo tác động ước lượng và bẫy &ldquo;tăng pool mù&rdquo; (Demo 3 &mdash; Phần B&ndash;D)</h3>

<p>Giờ trong tay bạn có 5 phát hiện thật từ cả ba lớp. Sửa cái nào trước ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Bài 14.3</a>? Dùng <strong>Định luật Amdahl (Amdahl&rsquo;s Law)</strong> &mdash; nói theo lời đời thường: <em>nếu một công đoạn chỉ chiếm 10% tổng thời gian, dù bạn làm nó nhanh vô hạn (0 ms) thì cả hệ thống cũng chỉ nhanh thêm tối đa 10%</em> &mdash; kết hợp với <strong>bán kính ảnh hưởng (blast radius)</strong> (nút thắt này có kéo chết endpoint khác qua pool hay event loop dùng chung không?) và <strong>công sức / rủi ro triển khai</strong>.</p>

<p>Hay hơn nữa: trên staging hoặc bản sao cô lập, PostgreSQL cho phép bạn <strong>đo chính xác mức tăng tốc của một chỉ mục dự kiến MÀ KHÔNG LÀM BIẾN ĐỔI Baseline v0</strong> nhờ DDL có tính giao dịch (transactional DDL)! Trên cùng một kết nối duy nhất, bạn mở <code>BEGIN</code>, tạo thử chỉ mục, chạy <code>ANALYZE</code> và <code>EXPLAIN (ANALYZE, BUFFERS)</code>, rồi lập tức <code>ROLLBACK</code>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Phép thăm dò "nếu thêm index thì sao" CHỈ DÙNG TRÊN STAGING: đo tốc độ thật, KHÔNG để lại thay đổi trên v0</span>
<span class="tok-keyword">BEGIN</span>;
<span class="tok-keyword">CREATE INDEX</span> idx_probe_bookings_room_status <span class="tok-keyword">ON</span> bookings(room_id, status);
<span class="tok-keyword">ANALYZE</span> bookings;
<span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>)
  <span class="tok-keyword">SELECT</span> count(*) <span class="tok-keyword">FROM</span> bookings <span class="tok-keyword">WHERE</span> room_id = 7 <span class="tok-keyword">AND</span> status = <span class="tok-string">&#39;confirmed&#39;</span>;
<span class="tok-keyword">ROLLBACK</span>;</code></pre>

<div class="callout danger"><p><strong>Cảnh báo an toàn production:</strong> TUYỆT ĐỐI KHÔNG chạy <code>BEGIN; CREATE INDEX ...; ROLLBACK;</code> trên cơ sở dữ liệu production đang phục vụ khách! Lệnh <code>CREATE INDEX</code> thường giữ khoá <code>SHARE</code> chặn đứng mọi lệnh ghi <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> vào bảng đó suốt thời gian dựng index. Chỉ dùng phép thăm dò giao dịch này <strong>trên staging hoặc bản sao phục hồi từ backup</strong>; trên production, luôn dựng chỉ mục thật bằng <code>CREATE INDEX CONCURRENTLY</code> (không chạy trong khối giao dịch) hoặc dùng phần mở rộng chỉ mục giả định <code>hypopg</code>.</p></div>

<p>Giờ xem tiếp Phần 2, 3 và 4 trong output thật của Demo 3 &mdash; chứng kiến phép thăm dò xác nhận mức tăng tốc VÀ cú vấp kinh điển khi tăng gấp 4 lần cỡ pool (từ <code>4</code> lên <code>16</code>) <em>trước khi</em> sửa SQL #1:</p>

<div class="out">--- 2. TRANSACTIONAL ROLLBACK PROBE (ZERO SCHEMA MUTATION ON v0) ---
  SQL #1 WITHOUT index     : 7.678 ms | Buffers: shared hit=1155 (Seq Scan 100k rows)
  SQL #1 WITH temp index   : 0.953 ms | Buffers: shared hit=1150 read=4 -&gt; 8.1x faster
  Plan node inside txn     : -&gt;  Bitmap Heap Scan on bookings  (cost=23.32..1261.83 rows=1466 width=0) (actual time=0.213..0.878 rows=1667 loops=1)
  Temp index after ROLLBACK: pg_indexes count=0 (v0 schema untouched!)

--- 3. BLIND OPTIMIZATION TRAP: POOL=4 vs POOL=16 (WITHOUT FIXING SQL #1) ---
  Pool=4  (v0)     : global p95=2403.8ms | list p95=2423.9ms | detail p95=442ms | poolWaitP95=222.18ms | dbExecP95=12.87ms
  Pool=16 (blind!) : global p95=1925.4ms | list p95=1968.1ms | detail p95=696ms | poolWaitP95=259.29ms | dbExecP95=100.22ms
  (Notice: raising pool 4x shifts wait from app queue into PG CPU contention; list &amp; detail STILL breach SLO!)

--- 4. IMPACT-RANKED BOTTLENECK BACKLOG (HANDOFF TO LESSON 14.3) ---
  #1 [P0] BN-01 | GET /api/v1/rooms (list, 45% traffic) -&gt; N+1 (1 + 12 queries/req) + missing index bookings(room_id, status)
  #2 [P1] BN-02 | GET /api/v1/rooms/search (search, 22% traffic) -&gt; Leading-wildcard ILIKE full Seq Scan on 100k bookings
  #3 [P1] BN-03 | POST /api/v1/auth/login (login, 5% traffic) -&gt; Synchronous crypto.pbkdf2Sync blocks single Node.js event loop
  #4 [P2] BN-04 | POST /api/v1/bookings (10%) &amp; GET /api/v1/rooms/:id (18%) -&gt; Write check lacks bookings(room_id, slot_date) index (1.3% DB time); detail is mainly a pool-queue victim (0.05ms DB time) though quiet rooms still benefit from bookings(room_id, id DESC)
  #5 [P2] BN-05 | Connection Pool sizing (max=4) &amp; Hot-Read Cache -&gt; Pool tuned blindly before SQL fixes shifts queue into PG thrashing
  Saved ranked backlog: chay/perf-14-2-tim-nut-that/bottlenecks-v0.json</div>

<p>Đọc thật kỹ Phần 3 &mdash; phép đo đơn giản này đáng giá ngàn vàng cả lúc đi làm lẫn khi phỏng vấn (khớp hoàn toàn với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a> và tài liệu chọn cỡ pool của HikariCP):</p>
<ul>
  <li><strong>Trước (<code>Pool=4</code>):</strong> <code>dbExecP95 = 12,87 ms</code>, <code>poolWaitP95 = 222,18 ms</code>, <code>detail p95 = 442 ms</code>, <code>list p95 = 2.423,9 ms</code>.</li>
  <li><strong>Sau khi tăng pool mù lên <code>Pool=16</code> (gấp 4 lần kết nối mà chưa sửa SQL #1):</strong> <strong><code>dbExecP95</code> phình vọt gấp 7,8 lần từ <code>12,87 ms</code> lên <code>100,22 ms</code>!</strong> Vì sao? Vì 16 luồng quét toàn bảng cùng lúc giành nhau nhân CPU và bộ nhớ đệm trong PostgreSQL, gây tranh chấp chuyển ngữ cảnh (thrashing). Tệ hơn nữa, <code>detail p95</code> còn <strong>chậm thêm 57%</strong> (<code>442 ms &rarr; 696 ms</code>), <code>poolWaitP95</code> tăng ngược (<code>222,18 ms &rarr; 259,29 ms</code>), và cả hai endpoint vẫn trượt SLO hơn 10 lần!</li>
  <li><strong>Trong khi đó, phép thăm dò giao dịch <code>ROLLBACK</code> chứng minh rõ sức nặng của SQL #1:</strong> mới chỉ thêm thử chỉ mục ghép đã rút một câu đếm từ <code>7,678 ms &rarr; 0,953 ms</code> (<strong>nhanh hơn 8,1 lần</strong>), lại giữ nguyên vẹn schema v0 (<code>pg_indexes count=0</code>). Sang Bài 14.3, khi gộp thêm 12 câu N+1 thành 1 câu <code>GROUP BY</code> duy nhất, mức lợi nhân lên thêm 12 lần &mdash; xoá sổ gần 85% gánh nặng CSDL!</li>
</ul>

<p>Dưới đây là trọn bộ <strong>Bảng xếp hạng nút thắt theo tác động ước lượng</strong> đã lưu ra <code>chay/perf-14-2-tim-nut-that/bottlenecks-v0.json</code> để bàn giao thẳng cho <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Bài 14.3</a>:</p>

<table>
<thead>
<tr><th>Hạng</th><th>Mã</th><th>Tầng &amp; Mục tiêu</th><th>Bằng chứng đo thật (Demo 1&ndash;3)</th><th>Tác động ước lượng</th><th>Công sức</th><th>Sửa ở 14.3</th></tr>
</thead>
<tbody>
<tr><td><strong>#1</strong></td><td><code>BN-01</code> (P0)</td><td>SQL + Code: <code>list</code> (45%)</td><td><code>85,9%</code> thời gian CSDL; <code>2.364</code> lượt (N+1 &times;12); <code>peakQ=146</code>; thăm dò index nhanh <code>8,1&times;</code></td><td><strong>Rất lớn</strong> &mdash; đánh sập hàng đợi pool cho cả 5 endpoint</td><td>Thấp&ndash;TB</td><td>Bước 1&ndash;2</td></tr>
<tr><td><strong>#2</strong></td><td><code>BN-02</code> (P1)</td><td>SQL: <code>search</code> (22%)</td><td><code>12,8%</code> thời gian CSDL; trung bình cao nhất (<code>29,77 ms</code>); <code>Seq Scan</code> bỏ 83.333 dòng</td><td><strong>Lớn</strong> &mdash; kéo <code>search</code> về dưới SLO <code>120 ms</code></td><td>Trung bình</td><td>Bước 3</td></tr>
<tr><td><strong>#3</strong></td><td><code>BN-03</code> (P1)</td><td>Node CPU: <code>login</code> (5%)</td><td><code>36,6%</code> CPU JS hoạt động ở <code>pbkdf2Sync</code>; <code>EL Lag p95=12,53ms</code> (<code>max=18,66ms</code>)</td><td><strong>TB&ndash;Lớn</strong> &mdash; gỡ đơ event loop lan chéo khi tải tăng</td><td>Thấp</td><td>Bước 4</td></tr>
<tr><td><strong>#4</strong></td><td><code>BN-04</code> (P2)</td><td>SQL: <code>write</code> (10%) &amp; <code>detail</code> (18%)</td><td>Câu kiểm <code>write</code> <code>1,2%</code> CSDL (<code>Seq Scan 8,44ms</code>); <code>detail</code> chỉ <code>0,17ms</code> (nạn nhân pool, chặn phòng ít lịch)</td><td><strong>Thấp&ndash;TB</strong> &mdash; bảo vệ <code>write/detail</code> sau khi #1/#2 biến mất</td><td>Thấp</td><td>Bước 2</td></tr>
<tr><td><strong>#5</strong></td><td><code>BN-05</code> (P2)</td><td>Pool &amp; Cache</td><td>Tăng mù <code>pool=16</code> làm <code>dbExecP95</code> vọt <code>7,8&times;</code> (<code>12,87 &rarr; 100,22 ms</code>)</td><td><strong>Nhân hiệu quả</strong> &mdash; chỉnh pool &amp; Redis <em>sau</em> #1&ndash;#3</td><td>Thấp&ndash;TB</td><td>Bước 5</td></tr>
</tbody>
</table>

<h3>6. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &ldquo;Nếu&hellip; thì sao?&rdquo; rất hay gặp khi đi làm</h4>
<ul>
  <li><strong>Nếu CPU Node.js chạm 98% và <code>(idle)</code> dưới 5%, còn PostgreSQL lại nhàn rỗi?</strong> Đảo ngược thứ tự ưu tiên ngay: Lớp 1 (CPU Flame Graph) lúc này là P0. Soi các cao nguyên mã hoá đồng bộ, <code>JSON.stringify</code> gói tin khổng lồ, biểu thức chính quy quay lui (regex backtracking) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Bài 6.6</a>), và kiểm tra xem container đơn luồng đã cần <code>node:cluster</code> hay scale ngang chưa.</li>
  <li><strong>Nếu sự cố ập xuống production mà trước đó chưa ai bật <code>pg_stat_statements</code>?</strong> Bạn không thể bật nó mà không khởi động lại PostgreSQL. Hãy chuyển ngay sang phương án đọc tức thì: chụp <code>pg_stat_activity</code> (nhóm theo truy vấn đang chạy và <code>wait_event_type</code>), kiểm tra <code>pg_locks</code>, và tạm hạ <code>log_min_duration_statement</code> bằng <code>ALTER SYSTEM</code> + <code>SELECT pg_reload_conf()</code> (không cần khởi động lại). Sau sự cố, lập lịch thêm <code>shared_preload_libraries = &#39;pg_stat_statements&#39;</code> ngay vào cửa sổ bảo trì kế tiếp.</li>
  <li><strong>Nếu cả 5 tầng trong Bảng USE đều XANH (CPU thấp, RAM dư, CSDL nhàn, hàng đợi pool trống), mà <code>p99</code> phía khách vẫn 2,5 giây?</strong> Hãy nhìn <em>kẽ hở giữa các hộp</em> hoặc <em>bên ngoài máy mình</em>: (1) container bị bóp CPU theo cgroups (<code>nr_throttled</code> tăng dù CPU trung bình thấp), (2) lời gọi HTTP sang bên thứ ba chậm (cổng thanh toán, cổng LLM, timeout tra DNS), (3) cạn kết nối keep-alive giữa nginx và upstream (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>), hoặc (4) chờ khoá dòng trong PostgreSQL (<code>wait_event_type = &#39;Lock&#39;</code>) khiến CPU rảnh vì tiến trình đang ngủ chờ khoá.</li>
</ul>

<h4>Sự cố thật và bài học đã kiểm chứng nguồn</h4>
<ul>
  <li><strong>Sự cố Cloudflare (18/11/2025):</strong> Sau một thay đổi quyền truy cập ClickHouse lúc 11:05 UTC khiến truy vấn sinh tệp đặc trưng (feature file) của Bot Management trả về các dòng trùng lặp, kích thước tệp gần gấp đôi và vượt ngưỡng cấp phát trước 200 feature trong proxy lõi Rust FL2 (gây lỗi <code>unwrap()</code> không xử lý và tràn lỗi 5xx toàn cầu từ 11:20 UTC). Bài học trực tiếp cho bài chẩn đoán hôm nay: đội ứng cứu <em>ban đầu nghi mình bị tấn công DDoS cỡ lớn</em> một phần vì trang trạng thái bên ngoài hỏng trùng hợp cùng lúc &mdash; chứng minh đoán theo triệu chứng bề mặt sẽ làm mất thời gian quý giá so với việc đọc thẳng chỉ số nội bộ và chữ ký lỗi qua từng tầng.</li>
  <li><strong>Discord (2022&ndash;2023, chuyển từ Cassandra sang ScyllaDB):</strong> Trước khi viết lại một dòng nào, kỹ sư Discord đã profile cụm 177 nút Cassandra dưới tải thật và chỉ đích danh nút thắt: các đợt dừng thu gom rác JVM (GC pause), phân vùng nóng gây bão đọc, và độ trễ đuôi thất thường. Nhờ chẩn đoán đúng bệnh, họ chuyển sang 72 nút ScyllaDB kèm tầng dịch vụ dữ liệu bằng Rust có gom request trùng (request coalescing) &mdash; kéo <code>p99</code> đọc tin cũ từ <strong>40&ndash;125 ms xuống còn 15 ms</strong> và <code>p99</code> ghi từ <strong>5&ndash;70 ms xuống còn 5 ms</strong>.</li>
  <li><strong>Sự cố regex WAF của Cloudflare (02/07/2019):</strong> Một biểu thức chính quy lỗi đẩy CPU máy chủ proxy chạm trần 100% (bạn sẽ học kỹ postmortem vụ này ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>) &mdash; lời nhắc sắc lẹm rằng chỉ một cao nguyên CPU nhỏ trên đường đi nóng cũng đủ quật ngã cả hệ thống.</li>
</ul>

<h4>Góc kẻ xấu: tấn công chi phí bất đối xứng &amp; lộ dữ liệu trong tệp profile</h4>
<p>Mọi nút thắt P0/P1 bạn vừa bóc trần trong RoomFlow v0 cũng chính là &ldquo;mỏ vàng&rdquo; cho kẻ tấn công từ chối dịch vụ tầng ứng dụng (Application-Layer DoS &mdash; bạn sẽ học kỹ phòng thủ biên ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>):</p>
<ul>
  <li><strong>Băng thông nhỏ, sát thương lớn (Pool &amp; Event-Loop Exhaustion):</strong> Kẻ xấu không cần mạng botnet triệu máy để đánh sập RoomFlow v0. Chỉ cần gửi vài chục request mỗi giây vào <code>GET /api/v1/rooms/search?q=a</code> (kích hoạt quét toàn bảng 26 ms) hoặc <code>POST /api/v1/auth/login</code> (kích hoạt <code>pbkdf2Sync</code> khoá cứng event loop) là đủ làm nghẹt sạch pool 4 kết nối và khiến toàn bộ sinh viên thật không thể đặt phòng.</li>
  <li><strong>Lộ thông tin nhạy cảm qua tệp chẩn đoán:</strong> Tệp log truy vấn chậm, heap snapshot hay profile có thể vô tình dính email người dùng, token hoặc tham số truy vấn. <strong>Cách phòng làm được ngay:</strong> đặt <code>statement_timeout</code> trong PostgreSQL (vd <code>5s</code>) để truy vấn quét quá lâu tự ngắt; gắn giới hạn tốc độ (rate limit) theo IP và tài khoản cho route tìm kiếm/đăng nhập (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>); đặt <code>log_parameter_max_length = 0</code> nếu bảng chứa dữ liệu nhạy cảm; và không bao giờ đính kèm heap snapshot hay <code>.cpuprofile</code> chưa lọc lên issue công khai.</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Gói bằng chứng chẩn đoán (Diagnostic Bundle) gắn vào ticket:</strong> Trước khi mở một PR tối ưu nào, kỹ sư đính kèm 4 món vào ticket Jira/Linear: (1) flame graph HTML hoặc bảng top cao nguyên, (2) bảng <code>pg_stat_statements</code> Top 10 kèm <code>EXPLAIN (ANALYZE, BUFFERS)</code>, (3) ảnh chụp bảng Grafana USE (CPU, bóp cgroups, hàng đợi pool, wait event CSDL), và (4) bảng xếp hạng tác động (<code>bottlenecks-v0.json</code>).</li>
  <li><strong>Profiling liên tục trên production (Continuous Profiling):</strong> Thay vì chờ tái hiện lỗi trên staging, các đội trưởng thành chạy bộ lấy mẫu chi phí thấp mọi lúc như <strong>Grafana Pyroscope</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a>) để so sánh trực tiếp flame graph trước và sau mỗi bản phát hành.</li>
  <li><strong>Duyệt cùng Tech Lead trước khi đụng schema hay cỡ pool:</strong> Tạo chỉ mục trên bảng vài chục triệu dòng hay nâng <code>max_connections</code> đều có rủi ro khoá bảng và tràn RAM. Cả đội duyệt bảng xếp hạng chung, thống nhất sửa từng bước một (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Bài 14.3</a>), và kiểm tra mọi index chạy trên production đều có từ khoá <code>CONCURRENTLY</code>.</li>
  <li><strong>Ranh giới pháp lý và phạm vi:</strong> Toàn bộ lượt bắn tải và profile chỉ thực hiện trên máy cục bộ hoặc staging được cấp phép, tuyệt đối không trỏ ra hệ thống bên ngoài (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;API Node.js của team có p95 nhảy lên 2 giây, nhưng CPU chỉ 12%. Bạn kiểm tra đâu trước?&rdquo;</strong>
    <br><strong>Trả lời mẫu:</strong> CPU tiến trình thấp (kèm <code>(idle)</code> rất cao trong <code>--cpu-prof</code>) cho thấy Node.js đang nằm chờ I/O chứ không bận tính toán JS. Em kiểm tra ngay độ bão hoà connection pool (active/max, hàng đợi, <code>poolWait</code> vs <code>dbExec</code>), xem <code>pg_stat_activity</code> / <code>pg_stat_statements</code> xếp theo <code>total_exec_time</code>, và kiểm tra các lời gọi HTTP ra bên ngoài.
    <br><strong>Câu đào sâu &ldquo;vì sao&rdquo;:</strong> &ldquo;CPU chỉ 12% thì có chắc vòng lặp sự kiện (event loop) không bị đơ không?&rdquo; &rarr; Không chắc: một hàm đồng bộ như <code>pbkdf2Sync</code> chạy trên 5% lưu lượng vẫn tạo các cú đơ ngắn 15&ndash;20 ms làm nhảy <code>p99</code> dù CPU trung bình cả phút vẫn thấp; cần xem thêm <code>monitorEventLoopDelay</code> p99 và các cao nguyên CPU hoạt động.
    <br><strong>Lỗi hay gặp:</strong> Đáp &ldquo;nâng CPU VPS&rdquo; hoặc &ldquo;nhân thêm container Node.js&rdquo; mà chưa kiểm tra vì sao CPU mới chỉ 12%.</li>
  <li><strong>[Junior 1&ndash;2 năm] &ldquo;Trong <code>pg_stat_statements</code>, câu A trung bình 30 ms (100 lượt) còn câu B trung bình 6 ms (2.500 lượt). Bạn tối ưu câu nào trước?&rdquo;</strong>
    <br><strong>Trả lời mẫu:</strong> Tối ưu câu B trước. Tổng thời gian CSDL của câu B là <code>6 ms &times; 2.500 = 15.000 ms</code>, gấp năm lần câu A (<code>3.000 ms</code>). Hơn nữa, 2.500 lượt gọi trong một luồng trang là dấu hiệu rất rõ của lỗi N+1, đang làm nghẹt pool kết nối của mọi endpoint khác.
    <br><strong>Câu đào sâu &ldquo;vì sao&rdquo;:</strong> &ldquo;Khi nào bạn vẫn phải đụng tới câu A?&rdquo; &rarr; Khi câu A nằm trên luồng Tier 0 có SLO riêng 20 ms, hoặc ngay sau khi dẹp xong câu B và câu A vươn lên thành thị phần #1 mới.
    <br><strong>Lỗi hay gặp:</strong> Sắp theo <code>mean_exec_time</code> hoặc <code>max_exec_time</code> mà quên nhân với số lần gọi <code>calls</code>.</li>
  <li><strong>[Mid 2&ndash;3 năm] &ldquo;Connection pool đang đầy 100% với 140 request xếp hàng. Sao không tăng thẳng cỡ pool từ 4 lên 32 cho hết hàng đợi?&rdquo;</strong>
    <br><strong>Trả lời mẫu:</strong> Bão hoà pool thường chỉ là <em>triệu chứng</em> của truy vấn chậm chưa có index giữ kết nối quá lâu. Tăng pool mù lên 32 mà chưa sửa SQL sẽ thả 32 luồng quét tuần tự đánh nhau tranh CPU/đĩa trong PostgreSQL, khiến <code>dbExec</code> tăng vọt (như phép đo thực tế tăng từ <code>12,87 &rarr; 100,22 ms</code>) và làm cả những route nhanh bị chậm theo. Phải sửa SQL đầu bảng trước rồi mới đo để chọn cỡ pool.
    <br><strong>Câu đào sâu &ldquo;vì sao&rdquo;:</strong> &ldquo;Làm sao ước lượng mức tăng tốc của một chỉ mục mới mà không làm bẩn môi trường staging Baseline v0?&rdquo; &rarr; Chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> trước và sau bên trong một giao dịch <code>BEGIN; CREATE INDEX ...; ROLLBACK;</code> trên staging (nhưng nhấn mạnh tuyệt đối không dùng cách này trên production vì khoá <code>SHARE</code> chặn ghi).
    <br><strong>Lỗi hay gặp:</strong> Tin rằng &ldquo;tăng số kết nối trong pool luôn làm tăng thông lượng&rdquo;.</li>
  <li><strong>[Senior / SRE 3+ năm] &ldquo;CPU máy chủ 30%, tỉ lệ trúng cache PostgreSQL 99,9%, RAM còn nhiều &mdash; nhưng p99 của API vẫn rất tệ. Kể ba nguyên nhân bão hoà ẩn.&rdquo;</strong>
    <br><strong>Trả lời mẫu:</strong> (1) Container bị bóp CPU bởi cgroups (<code>nr_throttled</code> trong <code>cpu.stat</code>) làm tiến trình bị tạm dừng giữa chừng dù CPU tổng máy chủ còn trống; (2) hàng nghìn lần quét toàn bảng ngay trong RAM (<code>seq_scan</code> trong <code>pg_stat_user_tables</code>) đốt CPU và chiếm suất pool nhưng vẫn báo cache hit 99,9%; (3) tranh chấp khoá dòng trong PostgreSQL (<code>wait_event_type = &#39;Lock&#39;</code>) hoặc cú chặn event loop đồng bộ do crypto/JSON lớn.
    <br><strong>Câu đào sâu &ldquo;vì sao&rdquo;:</strong> &ldquo;Bạn thuyết phục Tech Lead chọn thứ tự sửa thế nào?&rdquo; &rarr; Trình bày bảng backlog xếp hạng theo Định luật Amdahl (thị phần thời gian), mức vi phạm SLO, bán kính ảnh hưởng và công sức, kèm số liệu đo tái lập được.
    <br><strong>Lỗi hay gặp:</strong> Quá tin vào một chỉ số đẹp mã như cache hit ratio hay CPU trung bình của máy chủ.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Đảm bảo bạn đã có tệp <code>cong-cu/pg-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, rồi chạy lần lượt cả ba chương trình chẩn đoán: <code>node chay/perf-14-2-tim-nut-that/01-cpu-flame-under-load.mjs</code>, <code>node chay/perf-14-2-tim-nut-that/02-pg-stat-statements-top10.mjs</code> và <code>node chay/perf-14-2-tim-nut-that/03-use-saturation-and-ranking.mjs</code>.</li>
  <li>Mở <code>01-cpu-flame-under-load.mjs</code>, đổi tạm biến <code>TARGET_RPS</code> từ <code>150</code> xuống <code>20</code> rồi chạy lại. So sánh tỉ lệ <code>(idle)</code>, số mẫu <code>pbkdf2Sync</code> và <code>EL Lag p95</code> với lượt 150 RPS để tự mắt thấy vì sao profile khi tải quá nhẹ sẽ cho bức tranh sai lệch.</li>
  <li>Mở tệp <code>chay/perf-14-2-tim-nut-that/bottlenecks-v0.json</code> và đối chiếu từng dòng trong mảng <code>backlog</code> với chính kết quả đo trên máy bạn ở Demo 1&ndash;3 (cập nhật lại con số thật của máy bạn).</li>
  <li>Thêm mục <strong>&ldquo;Bài 14.2 &mdash; Chẩn đoán nút thắt&rdquo;</strong> vào nhật ký <code>perf-log.md</code> của dự án cuối khoá, ghi rõ Top 3 thị phần SQL, cao nguyên CPU hoạt động lớn nhất, các dòng ĐỎ trên bảng USE và kế hoạch thứ tự <code>BN-01</code>&ndash;<code>BN-05</code> sẵn sàng cho <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Bài 14.3</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script chạy xong với mã thoát <code>0</code>, tệp <code>chay/perf-14-2-tim-nut-that/bottlenecks-v0.json</code> được sinh ra đủ 5 hạng mục xếp hạng (<code>BN-01</code> đến <code>BN-05</code>), phép thăm dò <code>ROLLBACK</code> xác nhận <code>pg_indexes count=0</code> sau khi hoàn tác, và <code>perf-log.md</code> ghi đầy đủ bằng chứng số đo cho từng thứ hạng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Flame graph (Biểu đồ ngọn lửa CPU)</span><span class="v">Biểu đồ trực quan hoá ngăn xếp lời gọi được lấy mẫu, trong đó bề rộng ngang là tỉ lệ thời gian CPU và các mái bằng (cao nguyên) chỉ thẳng hàm đốt CPU.</span></div>
<div class="kv"><span class="k"><code>(idle)</code> time (Thời gian chờ nhàn rỗi)</span><span class="v">Tỉ lệ thời gian đồng hồ V8 nằm chờ I/O hoặc mạng; <code>(idle)</code> rất lớn đi kèm độ trễ cao báo hiệu nút thắt nằm ở CSDL hoặc pool phía sau.</span></div>
<div class="kv"><span class="k"><code>pg_stat_statements</code> (Thống kê truy vấn chuẩn hoá)</span><span class="v">Phần mở rộng PostgreSQL gom các câu SQL cùng khuôn để cộng dồn <code>total_exec_time</code>, số lượt gọi <code>calls</code>, trung bình và số khối bộ đệm.</span></div>
<div class="kv"><span class="k">USE Method (Phương pháp USE)</span><span class="v">Bảng kiểm tài nguyên của Brendan Gregg &mdash; Utilization (mức dùng), Saturation (bão hoà), Errors (lỗi) &mdash; soi xuyên suốt Host, Container, App, Pool và CSDL.</span></div>
<div class="kv"><span class="k">Amdahl&rsquo;s Law (Định luật Amdahl)</span><span class="v">Mức tăng tốc tối đa của cả hệ thống bị chặn trên bởi tỉ trọng thời gian của phần được tối ưu &mdash; luôn xử lý mảnh chiếm tỉ trọng lớn nhất trước.</span></div>
<div class="kv"><span class="k">Transactional <code>ROLLBACK</code> probe (Thăm dò giao dịch hoàn tác)</span><span class="v">Kỹ thuật chỉ dùng trên staging tận dụng DDL giao dịch của PostgreSQL (<code>BEGIN; CREATE INDEX ...; EXPLAIN ANALYZE; ROLLBACK;</code>) để đo lợi ích index mà không sửa v0.</span></div>
<div class="kv"><span class="k">Pool thrashing (Tranh chấp do pool quá lớn)</span><span class="v">Hiện tượng độ trễ CSDL phình ngược khi tăng cỡ pool trước khi sửa SQL chậm, biến hàng đợi trên app thành cuộc chen lấn CPU trong PostgreSQL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn chẩn đoán <strong>ngay dưới đúng tải mô hình mở Baseline v0</strong> mà không sửa code ứng dụng, kết hợp đủ ba ống kính: CPU Flame Graph, <code>pg_stat_statements</code> Top 10 và Bảng điểm USE.</li>
  <li>Đọc <code>--cpu-prof</code> của Node.js bằng hai nửa: <code>90,4% (idle)</code> chứng minh nút thắt thời gian số 1 nằm ngoài CPU Node.js, còn <code>36,6%</code> CPU hoạt động nằm ở <code>pbkdf2Sync</code> vạch trần cú chặn event loop ẩn trong chỉ 5% lượt đăng nhập.</li>
  <li>Luôn reset <code>pg_stat_statements</code> sau warm-up và sắp theo <strong><code>total_exec_time DESC</code></strong> &mdash; sắp theo <code>mean_exec_time</code> đưa <code>search</code> lên #1 và che mất truy vấn N+1 của <code>list</code> đang nuốt <code>85,9%</code> tổng thời gian CSDL.</li>
  <li>Dùng <code>EXPLAIN (ANALYZE, BUFFERS)</code> phân biệt thủ phạm với nạn nhân: <code>detail</code> chỉ tốn <code>0,171 ms</code> trong PostgreSQL nhưng vẫn trượt SLO 50 ms vì phải xếp hàng pool sau <code>list</code> và <code>search</code>.</li>
  <li>Đừng tin mù một chỉ số đẹp mã như cache hit <code>99,93%</code> hay CPU app <code>12%</code>, và đừng tăng pool mù: tăng <code>pool=4 &rarr; 16</code> khi chưa sửa SQL #1 khiến <code>dbExecP95</code> phình vọt <code>7,8&times;</code>.</li>
  <li>Xếp hạng nút thắt theo thị phần Định luật Amdahl, bán kính ảnh hưởng và công sức vào <code>bottlenecks-v0.json</code> (<code>BN-01</code> &rarr; <code>BN-05</code>) để <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Bài 14.3</a> tối ưu từng bước một với đòn bẩy cao nhất.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Flame Graphs &mdash; Brendan Gregg</span><span class="lc-sub">Tài liệu gốc từ tác giả phát minh biểu đồ ngọn lửa: cách đọc bề rộng, cao nguyên và ngăn xếp gộp chính xác.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Profiling Node.js Applications &mdash; Tài liệu chính thức Node.js</span><span class="lc-sub">Hướng dẫn chính thống về các cờ profile CPU tích hợp của V8 (<code>--cpu-prof</code>, <code>--prof</code>) để tìm điểm nóng JS.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">pg_stat_statements &mdash; Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tra cứu đầy đủ các cột thống kê (<code>total_exec_time</code>, <code>calls</code>, <code>shared_blks_hit</code>), lệnh reset và cấu hình nạp trước.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The USE Method &mdash; Brendan Gregg</span><span class="lc-sub">Bảng kiểm Utilization, Saturation và Errors giúp khoanh vùng nút thắt phần cứng và phần mềm có hệ thống, không đoán mò.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">About Pool Sizing &mdash; HikariCP Wiki</span><span class="lc-sub">Giải thích kinh điển vì sao connection pool quá lớn gây tranh chấp chuyển ngữ cảnh CPU và làm tệ hơn độ trễ đuôi.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">How Discord Stores Trillions of Messages &mdash; Discord Engineering</span><span class="lc-sub">Ca chẩn đoán nút thắt và chuyển đổi thực tế giúp kéo p99 đọc từ 40&ndash;125 ms xuống 15 ms và p99 ghi từ 5&ndash;70 ms xuống 5 ms.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Outage on November 18, 2025 &mdash; Postmortem chính thức</span><span class="lc-sub">Bài học vì sao triệu chứng bề mặt từng khiến đội ứng cứu nghi DDoS trước khi chỉ số nội bộ chỉ ra lỗi ClickHouse &rarr; giới hạn 200 feature của FL2.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.3 — Optimise one change at a time|||14.3 — Tối ưu từng thay đổi một",
      slug: "perf-14-3-toi-uu",
      type: "LESSON",
      isFreePreview: true,
      description: "Áp dụng luật vàng tối ưu từng thay đổi một lên RoomFlow: sửa N+1, thêm index, quét cỡ pool, bỏ code chặn event loop, chỉnh thread pool, gắn cache Redis + Cloudflare và giữ nhật ký số đo trước–sau có bằng chứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.3 · Capstone — Iterative Optimisation</span>
<h2>Optimise one change at a time: prove every gain, revert every guess, and keep an honest ledger</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Lesson 14.1</a> you locked RoomFlow&rsquo;s honest Baseline v0, and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">Lesson 14.2</a> you turned profiles, query stats, and USE saturation into a ranked bottleneck backlog (<code>BN-01</code> through <code>BN-05</code>). Now comes the hardest discipline in performance engineering: resisting the urge to &ldquo;fix everything in one big PR&rdquo;. In this lesson you will walk through <strong>six isolated changes</strong> &mdash; fixing N+1, adding targeted indexes, sweeping connection pool sizes, unblocking the Node.js event loop and tuning thread pools (plus Spring Boot equivalents), adding Redis cache-aside with singleflight and targeted invalidation, and enabling Cloudflare Edge caching &mdash; re-measuring on the exact same open-model workload after every single change, reverting changes that hurt, and saving a complete <code>optimization-log.json</code> ledger ready for <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>.</p>

<div class="callout ok"><p>↪ Already covered in earlier courses (not re-taught from scratch here): <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1</a> explains how B-tree indexes work; <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a> covers app pools and PgBouncer; <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4</a> and <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a> introduce N+1 embeds and async password hashing; <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a> explains cache stampede defences; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> demonstrates CDN <code>Cache-Control</code> headers; and <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">Spring Boot 16.1</a> / <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">16.2</a> cover HikariCP and Java 21 virtual threads. This capstone lesson focuses on <strong>executing them in the right sequence under sustained load, measuring every isolated delta, catching harmful &ldquo;optimisations&rdquo;, and maintaining a rigorous decision ledger</strong>.</p></div>

<h3>1. The Golden Rule of Optimisation: one change, one measurement, one verdict</h3>
<p>Picture a busy pho restaurant at noon where customers wait 25 minutes for a bowl. Suppose the owner panics and changes four things on the same morning: hires two extra cooks, replaces the broth pot, buys a faster noodle boiler, and moves the cashier desk. At 1:00 PM wait time drops to 18 minutes &mdash; or worse, jumps to 30 minutes because the new cooks bump into each other in a narrow kitchen. Which change helped? Which change made things worse? Nobody knows. Worse still, you now have to keep paying for the extra cooks and the new pot forever because you cannot prove which one actually saved time.</p>
<p>Backend performance work suffers from the exact same trap. When a developer opens a single pull request titled <code>perf: fix slow API</code> containing a SQL rewrite, three new indexes, <code>pool=32</code>, Redis caching, and Brotli level-11 compression all at once, two disasters happen immediately:</p>
<ul>
  <li><strong>Attribution blindness:</strong> if p95 drops from <code>1,045 ms</code> to <code>2 ms</code>, you do not know whether the SQL index did 99% of the work while Redis only added complexity and cache-invalidation bugs.</li>
  <li><strong>Hidden regressions cancelled out by bigger wins:</strong> if your index saved <code>1,400 ms</code> while your synchronous Brotli compression <em>added</em> <code>2 ms</code> of main-thread lag and spiked event-loop CPU, the net result looks &ldquo;green&rdquo; &mdash; so you ship a ticking CPU bomb straight to production.</li>
</ul>
<p>Professional performance teams follow a strict five-step loop for every item in the ranked backlog from Lesson 14.2:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pick #1 bottleneck</span><span class="lz-d">Take the top-ranked item from <code>bottlenecks-v0.json</code> (highest total impact, not loudest complaint).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write hypothesis</span><span class="lz-d">State before coding: &ldquo;Change X should move metric Y from A to B without regressing error rate or RSS.&rdquo;</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Isolate one change</span><span class="lz-d">One commit / feature flag touches only that lever. Hold dataset, workload mix, and environment constant.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Re-measure same load</span><span class="lz-d">Run the exact same open-model script (warmup + measure window) and capture client RED + server USE numbers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">KEEP or REVERT</span><span class="lz-d">Append every number to <code>optimization-log.json</code>. If gain is noise or hurts another SLO, revert immediately.</span></div>
</div>

<p>Just as important as isolating each change is the <strong>order of layers</strong>. Never slap Redis or a CDN on top of a broken SQL query or a blocked event loop first. Cache only hides broken queries until a cache miss, a cold restart, or a burst of uncached search terms exposes the database and takes the whole service down (as you saw in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a>). Fix from the bottom up:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · SQL &amp; Schema</span><span class="lz-v">Eliminate N+1 query storms (<code>v1</code>) and add targeted composite / full-text indexes (<code>v2</code>) so every cache miss is fast on its own.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · DB Connection Pool</span><span class="lz-v">Sweep pool size <strong>after</strong> queries are fast (<code>v3</code>) &mdash; find the smallest zero-queue pool that protects DB RAM and CPU.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · App Runtime &amp; Threads</span><span class="lz-v">Remove synchronous CPU work blocking the Node.js event loop and size <code>UV_THREADPOOL_SIZE</code> or Tomcat/HikariCP threads (<code>v4</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Redis Server Cache</span><span class="lz-v">Add cache-aside with singleflight coalescing and targeted invalidation for hot reads, measuring cold vs warm (<code>v5</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Edge / CDN Cache</span><span class="lz-v">Offload strictly public read endpoints to Cloudflare Edge with verified <code>Cache-Control</code> headers, keeping private/write routes <code>BYPASS</code> (<code>v6</code>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Changing three things in one branch and calling it &ldquo;optimised&rdquo;.</strong> In student capstone projects (like SWP391) and junior OJT tickets, people often rewrite SQL, bump <code>connection_limit=50</code>, and turn on Redis in one afternoon. When p95 improves, they assume all three helped &mdash; leaving behind an oversized connection pool that will exhaust <code>max_connections</code> during peak traffic and a Redis layer with broken invalidation. Discipline means committing and measuring <strong>one variable per run</strong> so every line of added complexity pays rent in proven milliseconds.</p></div>

<h3>2. Layer 1 &amp; 2: Fix N+1, add targeted indexes, and size the connection pool by measurement (Demo 1)</h3>
<p>In Lesson 14.2&rsquo;s ranked backlog, <code>BN-01</code> (N+1 queries on <code>GET /api/v1/rooms</code> + missing indexes on <code>bookings</code>) and <code>BN-02</code> (leading-wildcard search scan on 100,000 bookings) accounted for over 98% of total database execution time, while <code>BN-05</code> warned that raising the pool blindly before fixing SQL only moved the queue into database thrashing. Now we fix them in three strictly separate steps: <strong><code>v0 → v1</code> (N+1 only)</strong>, <strong><code>v1 → v2</code> (4 targeted indexes only)</strong>, and <strong><code>v2 → v3</code> (pool sweep across 1, 2, 4, 8, 24 connections)</strong>.</p>
<p>To let you run all three demos reliably on any laptop (macOS, Linux, or Windows with Node 22+) without extra database setup, the scripts in <code>chay/perf-14-3-toi-uu/</code> use Node&rsquo;s built-in <code>node:sqlite</code> in WAL mode paired with a real multi-worker connection pool (<code>chay/perf-14-3-toi-uu/db-pool.mjs</code> + <code>db-worker.mjs</code>, where each worker thread holds one independent database connection and measures <code>peakQueue</code>, <code>waitP95</code>, <code>execP95</code>, and process <code>RSS</code>). Immediately after the live measurement, we also show how the same two changes look on PostgreSQL and Prisma, written against this lesson&rsquo;s sample <code>rooms</code> / <code>bookings</code> schema &mdash; treat it as a pattern to adapt, not as finished code for your own project.</p>
<p>Run Demo 1 from the workspace root:</p>
<pre><code class="language-bash">node chay/perf-14-3-toi-uu/01-db-step-by-step-v0-to-v3.mjs</code></pre>
<p>Measured on the authoring machine (<code>darwin arm64</code>, Node <code>v26.8.1</code>, single run &mdash; your machine&rsquo;s absolute numbers will differ, but the step-by-step ratios tell the story):</p>
<div class="out">=== DEMO 1: DATABASE OPTIMISATION ONE CHANGE AT A TIME (v0 -&gt; v1 -&gt; v2 -&gt; v3 POOL SWEEP) ===
Env: darwin arm64 | Node v26.8.1 | node:sqlite WAL + DbPool | Open model @ 150 RPS (2000ms)
Dataset: rooms=60 | users=1000 | bookings=100000 | SLO p95: list&lt;=60, search&lt;=120, detail&lt;=50, write&lt;=150, login&lt;=250

Stage               list    search  detail  write   login   Queries  Err  Drop  DB_ms    PeakQ  WaitP95  ExecP95  EL_Lag  RSS_MB  SLO
v0-baseline(p4)     1044.8   122.7   180.3   294.5    97.2     2004    0     0  10543.6     73    90.28     9.71    1.86   142.1  FAIL(1/5)
v1-fix-N1(p4)       1466.2   905.5  1443.9  2425.3   806.8      519    0     0  12302.1    131   796.68   126.54    1.48   144.2  FAIL(0/5)
v2-indexes(p4)         2.1    14.9     0.7     1.4     8.4      519    0     0      837      0        0    10.36    1.52   121.8  PASS(5/5)
v3-pool-1              3.4     8.9     2.2     4.1    10.8      519    0     0    692.4      1     1.64     8.41    1.54    82.3  PASS(5/5)
v3-pool-2                2      15     0.6     1.2     7.6      519    0     0    822.7      0        0    10.07    1.52   101.5  PASS(5/5)
v3-pool-8              2.1    14.8     0.6     1.3     7.6      519    0     0    826.2      0        0    10.28    1.46   161.4  PASS(5/5)
v3-pool-24             1.9    15.1     0.6     1.2     7.7      519    0     0    833.1      0        0    10.26    1.51   318.1  PASS(5/5)

--- EXPLAIN QUERY PLAN AFTER v2 INDEXES ---
  [list GROUP BY] : SEARCH bookings USING COVERING INDEX idx_bookings_room_status (room_id=? AND status=?)
  [search FTS5]   : SCAN f VIRTUAL TABLE INDEX 0:M1 | SEARCH b USING INTEGER PRIMARY KEY (rowid=?) | SEARCH r USING INTEGER PRIMARY KEY (rowid=?) | USE TEMP B-TREE FOR GROUP BY

--- DECISION LOG (DEMO 1) ---
  v0 -&gt; v1 (Fix N+1): queries 2004 (6.68/ok) -&gt; 519 (1.73/ok), list p95 1044.8ms -&gt; 1466.2ms (full 300/300 ok (err=0, drop=0); list p95 still high until v2 adds indexes) =&gt; KEEP
  v1 -&gt; v2 (4 Indexes): DB_ms 12302.1ms -&gt; 837ms, search p95 905.5ms -&gt; 14.9ms, PeakQ 131 -&gt; 0, SLO PASS(5/5) =&gt; KEEP
  v3 pool sweep (1/2/4/8/24): keep pool=4 (v2-indexes(p4): PeakQ=0, waitP95=0ms, list=2.1ms, RSS=121.8MB; headroom for 240-300 RPS); v3-pool-2 (RSS=101.5MB) &amp; v3-pool-8 (RSS=161.4MB) =&gt; BENCHMARK
  v3-pool-1: queues up (PeakQ=1, waitP95=1.64ms, list=3.4ms) =&gt; REVERT
  v3-pool-24: bloats RSS to 318.1MB (2.6x vs 121.8MB at pool=4) with no meaningful p95 gain =&gt; REVERT
  Notice Demo 1 keeps pbkdf2Sync untouched (5% login = ~7.5/s); Demo 2 tests login burst -&gt; BN-03!</div>

<p>Read every single row of that table like a detective &mdash; it contains <strong>three lessons that theory alone never teaches</strong>:</p>
<ol>
  <li><strong><code>v0 → v1</code> (Fix N+1 alone, with honest <code>Err=0</code> &amp; <code>Drop=0</code>):</strong> notice the <code>Err</code> and <code>Drop</code> columns first. Because our open-model generator uses <code>MAX_VUS=400</code> (larger than the 300 requests sent in the 2-second window), every single stage completes all <code>300/300</code> requests with <code>Err=0</code> and <code>Drop=0</code>. (Always verify <code>Err</code> and <code>Drop</code> before trusting a query counter: if requests drop at the generator or fail with HTTP <code>503 POOL_TIMEOUT</code> before executing SQL, raw <code>Queries</code> drops artificially and misleads your attribution!) On this clean 300-request comparison, replacing the <code>1 + 12</code> loop on <code>GET /api/v1/rooms</code> with two fixed queries (<code>findMany</code> + <code>GROUP BY</code>) slashed executed queries <strong>3.86&times;</strong> from <code>2,004</code> (<code>6.68/req</code>) down to <code>519</code> (<code>1.73/req</code>) &mdash; matching <code>v2</code>&rsquo;s exact query count. Yet <strong>in this recorded run <code>list</code> p95 went up (<code>1,044.8 ms → 1,466.2 ms</code>)</strong>. Do <strong>not</strong> turn that into a rule! Without an index, each of the 12 per-room counts already scans the whole <code>bookings</code> table, so one <code>GROUP BY</code> scan is <em>less</em> work, not more. The queue columns give the clue: <code>PeakQ 73 → 131</code> and <code>WaitP95 90.28 → 796.68 ms</code> mean that run was dominated by requests waiting for a worker. We re-ran the same script four times on a Mac of the same architecture (<code>darwin arm64</code>) at a calmer moment (Node <code>v22.23.3</code>): <code>v0</code> <code>list</code> p95 <code>53&ndash;56 ms</code> → <code>v1</code> <code>about 11 ms</code>, <code>DB_ms</code> <code>about 7,080 → 2,420</code>, with 5/5 SLOs passing already at <code>v0</code>. Only <code>Queries: 2,004 → 519</code> was identical every time. So judge <code>v1</code> by its causal counter, repeat the run before trusting any p95, and then add the matching indexes in <code>v2</code>. Your own table may well look like the calm one.</li>
  <li><strong><code>v1 → v2</code> (Add 4 targeted indexes):</strong> adding three composite B-tree indexes &mdash; <code>(room_id, status)</code>, <code>(room_id, slot_date)</code>, <code>(room_id, id DESC)</code> &mdash; plus an inverted full-text index on <code>purpose</code> turned <code>list</code> into a <code>COVERING INDEX</code> lookup and <code>search</code> into an inverted-index lookup. Total DB time collapsed <strong>14.7&times;</strong> (<code>12,302.1 ms → 837.0 ms</code>), <code>PeakQ</code> hit <code>0</code> (<code>WaitP95: 796.68 ms → 0 ms</code>), <code>list</code> p95 plummeted <strong>698&times;</strong> (<code>1,466.2 ms → 2.1 ms</code>), <code>search</code> dropped <strong>60.8&times;</strong> (<code>905.5 ms → 14.9 ms</code>), <code>detail</code> dropped <code>1,443.9 ms → 0.7 ms</code>, and <code>write</code> dropped <code>2,425.3 ms → 1.4 ms</code> &mdash; jumping straight from <strong>FAIL(0/5) to PASS(5/5)</strong>!</li>
  <li><strong><code>v2 → v3</code> (Pool sweep 1 / 2 / 4 / 8 / 24):</strong> this is the empirical proof of <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a> and the HikariCP pool-sizing wiki. At <code>pool=1</code>, requests already start queueing (<code>PeakQ=1</code>, <code>WaitP95=1.64 ms</code>, <code>list=3.4 ms</code>) &rarr; <strong><code>REVERT</code></strong>. At <code>pool=2</code>, <code>PeakQ=0</code> and <code>RSS=101.5 MB</code> pass 150 RPS cleanly (logged as <strong><code>BENCHMARK</code></strong>, thin concurrency margin for 240&ndash;300 RPS peaks). At <code>pool=4</code> (<code>v2-indexes(p4)</code>), <code>PeakQ=0</code>, <code>WaitP95=0 ms</code>, <code>list=2.1 ms</code>, <code>RSS=121.8 MB</code>, giving zero queueing plus safe headroom for the 240&ndash;300 RPS bursts in Demos 2 and 3. Now look at <code>pool=24</code>: <strong>memory bloated 2.6&times; (<code>121.8 MB → 318.1 MB</code>, nearly +200 MB wasted) for zero meaningful p95 gain</strong> (<code>list 1.9 ms</code>, <code>search 15.1 ms</code>). On production PostgreSQL (where each backend consumes dedicated RAM and heavy concurrency causes lock/CPU thrashing or exhausts <code>max_connections</code> across replicas), oversizing a pool buys nothing and breaks stability. Verdict: <strong>KEEP <code>pool=4</code>, REVERT <code>pool=24</code></strong>.</li>
</ol>

<p>On PostgreSQL 14+ with Prisma, using this lesson&rsquo;s sample schema, here is the non-blocking DDL, full-text search query rewrite, and Prisma rewrite corresponding to <code>v1</code> and <code>v2</code> (reference code &mdash; not executed in this lesson because Demo 1 already measured the equivalent SQL plan change live above; requires a live PostgreSQL instance):</p>
<pre><code class="language-sql"><span class="tok-comment">-- Production PostgreSQL DDL: ALWAYS use CONCURRENTLY on live tables so writes are not blocked!</span>
<span class="tok-comment">-- Note: CREATE INDEX CONCURRENTLY cannot run inside a BEGIN/COMMIT transaction block.</span>
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_room_status
  ON bookings (room_id, status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_room_date
  ON bookings (room_id, slot_date);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_room_id_desc
  ON bookings (room_id, id DESC);

<span class="tok-comment">-- Option A (Full-text search): GIN index on to_tsvector — WARNING: does NOT speed up ILIKE &#39;%gpu%&#39;!</span>
<span class="tok-comment">-- You MUST also rewrite the WHERE clause to use the @@ operator (see SELECT below).</span>
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_purpose_fts
  ON bookings USING gin (to_tsvector(&#39;simple&#39;, purpose));

<span class="tok-comment">-- Rewritten search query that actually uses idx_bookings_purpose_fts (Bitmap Index Scan):</span>
SELECT r.id, r.code, count(b.id) AS matched
FROM bookings b
JOIN rooms r ON r.id = b.room_id
WHERE to_tsvector(&#39;simple&#39;, b.purpose) @@ plainto_tsquery(&#39;simple&#39;, $1)
GROUP BY r.id, r.code
ORDER BY matched DESC
LIMIT 10;

<span class="tok-comment">-- Option B (Must keep arbitrary substring ILIKE &#39;%gpu%&#39;): use pg_trgm + gin_trgm_ops instead</span>
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_purpose_trgm
  ON bookings USING gin (purpose gin_trgm_ops);

ANALYZE bookings;</code></pre>

<p><strong>Crucial PostgreSQL detail:</strong> creating <code>idx_bookings_purpose_fts</code> on <code>to_tsvector(&#39;simple&#39;, purpose)</code> alone will <strong>not</strong> accelerate <code>WHERE purpose ILIKE &#39;%gpu%&#39;</code> &mdash; PostgreSQL will silently keep doing a full-table <code>Seq Scan</code>! You have two valid production choices: <strong>Option A</strong> (matches our Demo 1 FTS5 design) rewrites the query to <code>to_tsvector(&#39;simple&#39;, b.purpose) @@ plainto_tsquery(&#39;simple&#39;, $1)</code> for fast whole-word/token search; <strong>Option B</strong> installs the <code>pg_trgm</code> extension and builds a trigram GIN index (<code>gin_trgm_ops</code>) if product requirements truly demand arbitrary substring <code>ILIKE &#39;%...%&#39;</code> matching. Always run <code>EXPLAIN (ANALYZE, BUFFERS)</code> afterward to verify that <code>Seq Scan</code> actually became a <code>Bitmap Index Scan</code>.</p>

<pre><code class="language-typescript"><span class="tok-comment">// Prisma v1 fix: replace 1 + N count() loop with 2 fixed queries (findMany + groupBy)</span>
<span class="tok-comment">// Reference production code — requires Prisma Client + PostgreSQL (equivalent measured in Demo 1 above)</span>
const rooms = await prisma.room.findMany({
  select: { id: true, code: true, building: true, capacity: true },
  orderBy: { id: &#39;asc&#39; },
  take: limit,
});

const counts = await prisma.booking.groupBy({
  by: [&#39;roomId&#39;],
  where: { status: &#39;confirmed&#39;, roomId: { in: rooms.map((r) =&gt; r.id) } },
  _count: { _all: true },
});

const countByRoom = new Map(counts.map((c) =&gt; [c.roomId, c._count._all]));
return rooms.map((r) =&gt; ({ ...r, activeBookings: countByRoom.get(r.id) ?? 0 }));</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Running plain <code>CREATE INDEX</code> (without <code>CONCURRENTLY</code>) on a hot production table.</strong> Plain <code>CREATE INDEX</code> in PostgreSQL takes a <code>SHARE</code> lock on the entire <code>bookings</code> table until the index finishes building, blocking every <code>INSERT</code>, <code>UPDATE</code>, and <code>DELETE</code>. On a table with millions of rows during registration hour, that locks out every student trying to book a room and piles up API requests until Cloudflare throws <code>524</code> timeouts. Always use <code>CREATE INDEX CONCURRENTLY</code> in production migrations, and verify afterward in <code>pg_index</code> that <code>indisvalid = true</code>.</p></div>

<h3>3. Layer 3: Unblock the Node.js event loop and tune thread pools (Node.js + Spring Boot) (Demo 2)</h3>
<p>Look back at Demo 1: why did <code>EL_Lag</code> look calm (<code>~1.6 ms</code>) during Demo 1? Because Demo 1 ran at 150 RPS with only 5% login traffic (<code>~7.5 logins/s</code>), and <code>55,000</code> PBKDF2 iterations barely overlapped on a fast Apple Silicon core. Now imagine 07:00 AM on lab-registration day when hundreds of students hit <code>POST /api/v1/auth/login</code> at once (15% login burst at 240 RPS &asymp; <code>36 logins/s</code>) with a heavier iteration count (<code>120,000</code> iterations &mdash; still a lab number, not a recommendation: OWASP&rsquo;s password-storage guidance asks for about <code>600,000</code> with PBKDF2-HMAC-SHA256, so a real login costs even more CPU).</p>
<p>Because Node.js runs JavaScript on a <strong>single main event-loop thread</strong>, calling synchronous <code>crypto.pbkdf2Sync</code> freezes the entire process for every millisecond spent hashing. Innocent endpoints like <code>GET /api/v1/rooms/:id</code> (which only need <code>0.9 ms</code> from the database!) get trapped behind someone else&rsquo;s password hash. That cross-endpoint blast radius is why Lesson 14.2 flagged <code>BN-03</code> as <strong>P1</strong> even though <code>login</code> is a tiny slice of total traffic.</p>
<p>Switching to asynchronous <code>crypto.pbkdf2</code> offloads the CPU work to Node.js&rsquo;s <strong>libuv thread pool</strong> (default <code>UV_THREADPOOL_SIZE=4</code>), which also serves <code>fs.*</code>, <code>zlib</code>, and <code>dns.lookup</code>. Demo 2 isolates <code>BN-03</code> on our already-optimised v3 database and compares <code>v3-sync</code> against async with <code>UV_THREADPOOL_SIZE=1</code>, <code>4</code>, and <code>8</code>:</p>
<pre><code class="language-bash">node chay/perf-14-3-toi-uu/02-event-loop-and-threadpool-v4.mjs</code></pre>
<p>Measured on the authoring machine (<code>darwin arm64</code>, Node <code>v26.8.1</code>, single run &mdash; your numbers will vary by CPU core speed):</p>
<div class="out">=== DEMO 2: UNBLOCKING THE EVENT LOOP &amp; TUNING UV_THREADPOOL_SIZE (v3 -&gt; v4) ===
Env: darwin arm64 | Node v26.8.1 | node:sqlite WAL | Pool=4 (v3 DB)
Workload: Open model @ 240 RPS (2000ms window, 15% login burst = ~36 logins/s)

Stage             UV  list    search  detail  write   login   ELU%   EL_LagP95  EL_LagMax
v3-sync(uv=4)      4    83.7    68.8      79    91.2    63.9   64.7      15.08      38.27
v4a-async(uv=1)    1     1.9    10.8     0.9     1.5    17.7    8.8       1.64       6.17
v4b-async(uv=4)    4     1.8      11     0.9     1.3    16.6    8.7       1.62       5.19
v4c-async(uv=8)    8     1.7      11     0.7     1.4    17.2    8.3       1.59       2.11

--- BLAST RADIUS &amp; THREADPOOL DECISION ---
  1. Cross-endpoint relief: detail p95 79ms -&gt; 0.9ms | EL_LagP95 15.08ms -&gt; 1.62ms (ELU 64.7% -&gt; 8.7%)
  2. Starved pool (UV=1) : login p95=17.7ms vs UV=4 (16.6ms) vs UV=8 (17.2ms)
  3. Decision: KEEP async crypto.pbkdf2 + UV_THREADPOOL_SIZE=4 (login p95=16.6ms, EL_LagP95=1.62ms)</div>

<p>Look at that blast radius proof &mdash; it is textbook <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Lesson 6.6</a> in action:</p>
<ul>
  <li>In <code>v3-sync</code>, a single blocking call on 15% of requests drove Event Loop Utilization (<code>ELU%</code>) to <code>64.7%</code> and <code>EL_LagMax</code> to <code>38.27 ms</code>. As a direct consequence, completely unrelated read routes blew past their SLOs: <code>list</code> hit <code>83.7 ms</code> (SLO &le; 60 ms) and <code>detail</code> hit <code>79.0 ms</code> (SLO &le; 50 ms)! (Three calmer re-runs on Node <code>v22.23.3</code> gave smaller absolute numbers &mdash; <code>detail</code> <code>about 21 ms</code>, <code>list</code> <code>about 26 ms</code>, ELU <code>56&ndash;58%</code>, inside the SLO &mdash; but the same direction and size of gap: the async version still brought <code>detail</code> down to <code>0.5 ms</code> and ELU to <code>6%</code>.)</li>
  <li>Changing <strong>one line</strong> (<code>crypto.pbkdf2Sync</code> &rarr; <code>await pbkdf2Async(...)</code>) collapsed <code>ELU%</code> from <code>64.7% → 8.7%</code>, cut <code>detail</code> p95 <strong>87.8&times;</strong> (<code>79.0 ms → 0.9 ms</code>), cut <code>list</code> p95 <strong>46.5&times;</strong> (<code>83.7 ms → 1.8 ms</code>), and even cut <code>login</code> itself <strong>3.8&times;</strong> (<code>63.9 ms → 16.6 ms</code>) because multiple hashes now execute concurrently across libuv worker threads instead of waiting in single file.</li>
  <li>Comparing <code>UV_THREADPOOL_SIZE</code>: bumping from <code>4</code> to <code>8</code> trimmed worst-case <code>EL_LagMax</code> (<code>5.19 ms → 2.11 ms</code>), while <code>4</code> already delivered the best <code>login</code> p95 (<code>16.6 ms</code>) &mdash; so we <strong><code>KEEP</code> <code>v4b-async(uv=4)</code></strong> and carry <code>UV_THREADPOOL_SIZE=4</code> straight into Demo 3 (logging <code>uv=1</code> and <code>uv=8</code> as <code>BENCHMARK</code> rows in <code>optimization-log.json</code>). Never set <code>UV_THREADPOOL_SIZE</code> higher than your container&rsquo;s real vCPU count (e.g., on a 2&ndash;4 vCPU VPS like <code>cuongthai.com</code>, keeping <code>UV_THREADPOOL_SIZE=4</code> prevents CPU context-switching storms). For heavy pure-JS computation (large PDF text extraction, image resizing, custom sorting), use <code>node:worker_threads</code> instead of crowding libuv.</li>
</ul>

<p><strong>What if your team runs Java / Spring Boot (as on FPT Software OJT projects)?</strong> The failure mode is the mirror image, as taught in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">Lesson 7.4</a>: instead of blocking one event loop, slow I/O or oversized pools exhaust Tomcat&rsquo;s platform threads or create a mismatch between Tomcat threads and HikariCP connections. Here is the production Spring Boot 3.x / Java 21 configuration pattern to tune one knob at a time (reference configuration &mdash; not executed in this lesson; requires a Spring Boot + JDK 21 runtime):</p>
<pre><code class="language-yaml"><span class="tok-comment"># application.yml (Spring Boot 3.2+ / Java 21) — tune ONE pool knob per load test run!</span>
<span class="tok-comment"># Reference config — not executed here (equivalent thread-pool sizing measured via Node libuv in Demo 2)</span>
server:
  tomcat:
    threads:
      max: 100              <span class="tok-comment"># Bound worker threads when using platform threads; measure queue before raising</span>
    accept-count: 100       <span class="tok-comment"># Backpressure queue length (fail fast rather than letting requests hang 100s)</span>

spring:
  threads:
    virtual:
      enabled: true         <span class="tok-comment"># Java 21 virtual threads: great for high-concurrency I/O waits, NOT a cure for DB CPU!</span>
  datasource:
    hikari:
      maximum-pool-size: 8  <span class="tok-comment"># Keep DB pool small &amp; measured (~2x vCPU + effective disks); NEVER match Tomcat&#39;s 200!</span>
      connection-timeout: 1500  <span class="tok-comment"># Fail fast (ms) instead of hiding saturation behind 30s default timeouts</span></code></pre>
<p>Notice the golden rule shared across both Node.js and Spring Boot: <strong>virtual threads (or a huge libuv pool) cannot speed up a saturated PostgreSQL database</strong>. That is why Layer 1 &amp; 2 (SQL, indexes, and bounded DB pool) must always be fixed first.</p>

<h3>4. Layer 4 &amp; 5: Redis cache-aside, Cloudflare Edge caching, and catching a REVERT trap (Demo 3)</h3>
<p>At 150 RPS, our <code>v4</code> API already passes every SLO with ease. So why bother adding Redis or Cloudflare caching at all? Because on lab-registration morning (or during a flash sale), traffic does not politely stay at baseline &mdash; it jumps 2&times; to 5&times;.</p>
<p>Demo 3 cranks the open-model workload up to <strong>300 RPS peak load</strong> on our <code>v4</code> API, starts a real <strong>Redis 8.2.2</strong> server via <code>cong-cu/redis-tam.mjs</code> (remember: you built <code>cong-cu/redis-tam.mjs</code> in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> &mdash; keep that file in place so <code>import { batRedisTam }</code> resolves cleanly), and places a local Cloudflare-style Edge proxy simulator in front of the API. Then it tests <strong>six isolated stages</strong>:</p>
<ol>
  <li><strong><code>v4-no-cache</code>:</strong> direct to API at 300 RPS with no Redis and no Edge cache.</li>
  <li><strong><code>v5a-redis-cold</code>:</strong> add Redis cache-aside with in-process <strong>singleflight coalescing</strong> (so concurrent misses for the same key share one DB query instead of stampeding) + targeted <code>redis.del(&#39;roomflow:room:detail:&#39; + roomId)</code> on <code>POST /api/v1/bookings</code>, measuring immediately after <code>FLUSHDB</code> (cold cache!).</li>
  <li><strong><code>v5b-redis-warm</code>:</strong> exact same Redis code after warm-up (warm cache!).</li>
  <li><strong><code>v5x-br11(BAD)</code>:</strong> a tempting &ldquo;optimisation&rdquo; &mdash; turning on synchronous <code>zlib.brotliCompressSync</code> at quality <code>11</code> (maximum compression) for every dynamic JSON response. Watch what happens to <code>EL_Lag</code> and p95, and why the ledger marks it <strong><code>REVERT</code></strong>!</li>
  <li><strong><code>v6a-edge-strip</code>:</strong> put the Edge proxy in front, simulating the exact bug that hit <code>cuongthai.com</code> in production &mdash; nginx accidentally strips the upstream <code>Cache-Control</code> header, leaving Cloudflare returning <code>cf-cache-status: DYNAMIC</code> on every request (0% Edge offload!).</li>
  <li><strong><code>v6b-edge-fixed</code>:</strong> preserve <code>Cache-Control: public, max-age=0, s-maxage=15, stale-while-revalidate=30</code> strictly on public read routes (<code>list</code>, <code>search</code>), while stamping <code>private, no-cache</code> on <code>detail</code> and <code>private, no-store</code> on <code>write</code> and <code>login</code>.</li>
</ol>

<p>Before running Demo 3, review the cache-policy boundary map so public speed never turns into a privacy breach:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Public directory reads: <code>GET /api/v1/rooms</code> &amp; <code>/search</code></div><div class="lz-nsub">Identical for every visitor, 15s staleness acceptable &rarr; Redis TTL 15&ndash;20s + Cloudflare <code>public, max-age=0, s-maxage=15, stale-while-revalidate=30</code> &rarr; <code>cf-cache-status: HIT</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fresh room detail: <code>GET /api/v1/rooms/:id</code></div><div class="lz-nsub">Needs quick reflection after a booking &rarr; Redis per-room key (TTL 30s) invalidated by exact <code>roomId</code> on <code>POST /api/v1/bookings</code>; HTTP header <code>private, no-cache</code> &rarr; Edge <code>BYPASS</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">State mutations &amp; Auth: <code>POST /bookings</code> &amp; <code>POST /auth/login</code></div><div class="lz-nsub">User-specific, contains tokens or booking receipts &rarr; NEVER cached in Redis response cache or CDN; strict <code>Cache-Control: private, no-store</code> &rarr; Edge <code>BYPASS</code>.</div></div></div>
</div>

<p>Run Demo 3 (it also combines Demo 1 &amp; Demo 2 outputs into the final <code>chay/perf-14-3-toi-uu/optimization-log.json</code>):</p>
<pre><code class="language-bash">node chay/perf-14-3-toi-uu/03-redis-edge-cache-and-ledger-v5-v6.mjs</code></pre>
<p>Measured on the authoring machine (<code>darwin arm64</code>, Node <code>v26.8.1</code>, Redis <code>8.2.2</code>, single run &mdash; your machine&rsquo;s numbers will differ):</p>
<div class="out">=== DEMO 3: REDIS 8.2.2 + CLOUDFLARE EDGE CACHE + REVERT TRAP + FINAL LEDGER ===
Env: darwin arm64 | Node v26.8.1 | node:sqlite WAL | Redis 8.2.2
Workload: Peak registration stress @ 300 RPS (2000ms, 45/22/18/10/5, UV=4, Pool=4)

Stage             list    search  detail  write   login   Origin  DB_Q    RedisHit  EdgeHit  EL_Lag
v4-no-cache          1.4    10.3     0.6     1.1     7.2     600    1038        0%       0%    1.69
v5a-redis-cold       0.5     1.1     0.9     1.2    11.6     600     314     83.3%       0%     1.7
v5b-redis-warm       0.5     0.5     0.8     1.2    13.4     600     262       89%       0%     1.7
v5x-br11(BAD)        2.2     1.5     2.6     1.6       9     600     262       89%       0%    2.01
v6a-edge-strip       0.8     0.8       1     1.6      12     600     262       89%       0%    1.77
v6b-edge-fixed       0.2     0.3       1     1.3    11.3     205     262     51.3%    65.8%    1.62

--- EDGE HEADER &amp; SAFETY VERIFICATION (v6a vs v6b) ---
  v6a (nginx stripped Cache-Control): HIT=0 MISS=0 DYNAMIC=510 BYPASS=90 -&gt; 0% Edge offload!
  v6b (Cache-Control preserved)     : HIT=395 MISS=7 DYNAMIC=0 BYPASS=198 -&gt; origin cut 600 -&gt; 205 reqs!
  v5x-br11 (REVERTED experiment)    : EL_Lag jumped 1.7ms -&gt; 2.01ms | list p95 0.5ms -&gt; 2.2ms =&gt; REVERT!

Saved complete step-by-step ledger: chay/perf-14-3-toi-uu/optimization-log.json</div>

<p>Look closely at four dramatic takeaways from Demo 3:</p>
<ol>
  <li><strong>Redis cuts 74.8% of peak DB queries (<code>v4 → v5b</code>):</strong> at 300 RPS without caching (<code>v4-no-cache</code>), our well-indexed <code>v4</code> database already stays fast on an idle Apple Silicon laptop (<code>list=1.4 ms</code>, <code>search=10.3 ms</code>), <em>yet still executes <code>1,038</code> SQL queries in 2 seconds</em> &mdash; load that pushes a small 2&ndash;4 vCPU VPS toward DB CPU saturation during registration spikes. Adding Redis cache-aside + singleflight cut DB queries by <strong>74.8%</strong> (<code>1,038 → 262</code>, <code>RedisHit=89%</code>), slashed <code>search</code> p95 <strong>20.6&times;</strong> (<code>10.3 ms → 0.5 ms</code>), and cut <code>list</code> <strong>2.8&times;</strong> (<code>1.4 ms → 0.5 ms</code>), preserving massive DB headroom for writes!</li>
  <li><strong>Cold vs Warm gap (<code>v5a</code> vs <code>v5b</code>):</strong> right after <code>FLUSHDB</code>, <code>search</code> p95 was <code>1.1 ms</code> (<code>314</code> DB queries, <code>RedisHit=83.3%</code>) compared to <code>0.5 ms</code> warm (<code>262</code> DB queries, <code>RedisHit=89%</code>) &mdash; and notice that because our Layer 1 &amp; 2 indexes were already fixed, even a <strong>cold Redis restart still stayed far below every SLO</strong> instead of collapsing the database!</li>
  <li><strong>Catching a bad &ldquo;optimisation&rdquo; (<code>v5x-br11</code>):</strong> turning on synchronous Brotli level 11 on small JSON payloads slowed <code>list</code> <strong>4.4&times;</strong> (<code>0.5 ms → 2.2 ms</code>), <code>search</code> <strong>3&times;</strong> (<code>0.5 ms → 1.5 ms</code>), and <code>detail</code> <strong>3.25&times;</strong> (<code>0.8 ms → 2.6 ms</code>), pushed <code>EL_Lag</code> from <code>1.70 ms → 2.01 ms</code>, and spiked main-thread <code>ELU%</code> nearly <strong>6&times;</strong> (<code>7.8% → 44.7%</code> in <code>optimization-log.json</code>) for zero real bandwidth benefit on sub-kilobyte payloads. Measuring one change at a time caught it cleanly &rarr; <strong><code>REVERT</code></strong>!</li>
  <li><strong>Cloudflare Edge offload &amp; the nginx header trap (<code>v6a</code> vs <code>v6b</code>):</strong> when nginx stripped <code>Cache-Control</code> (<code>v6a</code>), <code>510</code> requests came back <code>DYNAMIC</code>, <code>HIT=0</code>, and the VPS origin still absorbed all <code>600</code> requests (while adding proxy overhead: <code>list 0.5 → 0.8 ms</code>). Once headers were preserved (<code>v6b</code>), Edge served <code>395</code> requests directly (<code>EdgeHit=65.8%</code>), cutting VPS origin traffic by <strong>65.8%</strong> (<code>600 → 205 reqs</code>), pulling <code>list</code> down to <code>0.2 ms</code>, <code>search</code> to <code>0.3 ms</code>, and origin <code>ELU%</code> down to <code>4.6%</code>, while <code>198</code> private/write/login requests stayed strictly <code>BYPASS</code>! Notice also why <code>RedisHit</code> dropped from <code>89%</code> to <code>51.3%</code> in <code>v6b</code>: <em>that is healthy!</em> Cloudflare Edge absorbed the easiest repeated hits (<code>list</code> &amp; <code>search</code>), so only the harder tail (<code>detail</code> with per-room invalidations) reached Redis.</li>
</ol>

<div class="note-ct"><strong>Real lesson from <code>cuongthai.com</code>:</strong> on a single 6 GB VPS behind Cloudflare and nginx, the exact bug simulated in <code>v6a</code> actually happened &mdash; nginx stripped <code>Cache-Control</code> headers emitted by Next.js, silently disabling Edge caching until inspected with <code>curl -I</code>. Never trust a config file by reading it; always verify the live wire headers (<code>cf-cache-status</code> and <code>cache-control</code>) after every deploy!</div>

<p>Below are the production nginx + verification commands for Cloudflare Edge (reference commands &mdash; not executed in this lesson because nginx and Cloudflare are not running locally; equivalent header preservation and <code>cf-cache-status</code> counters ran live in Demo 3 above):</p>
<pre><code class="language-nginx"><span class="tok-comment"># nginx upstream block: DO NOT strip or override Cache-Control set by Express / Next.js!</span>
<span class="tok-comment"># Reference config — not executed here (equivalent verified in Demo 3 v6a vs v6b)</span>
location /api/v1/ {
    proxy_pass http://roomflow_backend;
    proxy_http_version 1.1;
    proxy_set_header Connection &quot;&quot;;
    <span class="tok-comment"># Avoid adding blanket &quot;add_header Cache-Control ...&quot; here that clobbers per-route headers</span>
    proxy_pass_header Cache-Control;
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Always verify live Cloudflare Edge headers from outside (NEVER guess from config files!)</span>
<span class="tok-comment"># Reference command — requires a live Cloudflare-proxied domain</span>
<span class="tok-comment"># AND a Cache Rule marking /api/v1/rooms* as &quot;Eligible for cache&quot; (Lesson 9.3): without it,</span>
<span class="tok-comment"># Cloudflare answers DYNAMIC for JSON no matter how correct Cache-Control is.</span>
curl -sI &quot;https://staging.example.com/api/v1/rooms?page=1&amp;limit=12&quot; | grep -iE &quot;^(HTTP|cache-control|cf-cache-status|age)&quot;
<span class="tok-comment"># Expected 1st call: cf-cache-status: MISS | Cache-Control: public, max-age=0, s-maxage=15, stale-while-revalidate=30</span>
<span class="tok-comment"># Expected 2nd call: cf-cache-status: HIT  | age: 3</span>

curl -sI -X POST &quot;https://staging.example.com/api/v1/auth/login&quot; | grep -iE &quot;^(HTTP|cache-control|cf-cache-status)&quot;
<span class="tok-comment"># Expected ALWAYS : cf-cache-status: BYPASS (or DYNAMIC) | Cache-Control: private, no-store</span></code></pre>

<h3>5. Re-measure after every change and keep an auditable optimisation ledger</h3>
<p>If you cannot show your tech lead <em>why</em> every single change stayed in the codebase &mdash; and which ideas you tested and rejected &mdash; you do not have an engineering record, you only have anecdotes. Every capstone run in this course appends to a structured JSON ledger (<code>chay/perf-14-3-toi-uu/optimization-log.json</code>, which you also summarise into a human-readable Markdown table in <code>perf-log.md</code>) with <strong>seven mandatory fields</strong> mapped 1-to-1 to the JSON keys: <strong>(1) Change ID / Commit SHA</strong> (<code>step</code> + <code>commitSha</code> &mdash; Demo 3 writes local tags like <code>local-demo-v4b</code>; replace with your real <code>git rev-parse --short HEAD</code> SHA in your capstone repo), <strong>(2) Single Lever Changed</strong> (<code>lever</code>), <strong>(3) Workload Profile</strong> (<code>workload</code>), <strong>(4) Before/After p95 &amp; Saturation</strong> (per-endpoint p95 + <code>err</code>/<code>dropped</code> + <code>saturation</code> object covering <code>poolPeakQ</code>, <code>poolWaitP95Ms</code>, <code>eluPct</code>, <code>elLagP95Ms</code>, <code>rssMb</code>), <strong>(5) Trade-off / Cost</strong> (<code>tradeoff</code>), <strong>(6) Verdict</strong> (<code>decision</code>: <code>BASELINE</code> / <code>BEFORE</code> / <code>KEEP</code> / <code>REVERT</code> / <code>BENCHMARK</code>), and <strong>(7) Evidence File</strong> (<code>evidenceFile</code>).</p>

<p>Here is what one complete entry inside <code>chay/perf-14-3-toi-uu/optimization-log.json</code> looks like (exact schema produced by Demo 3):</p>
<pre><code class="language-json">{
  &quot;step&quot;: &quot;v4b-async(uv=4)&quot;,
  &quot;commitSha&quot;: &quot;local-demo-v4b&quot;,
  &quot;lever&quot;: &quot;Async crypto.pbkdf2 with UV_THREADPOOL_SIZE=4 (default)&quot;,
  &quot;workload&quot;: &quot;240 RPS (15% login burst)&quot;,
  &quot;listP95Ms&quot;: 1.8,
  &quot;searchP95Ms&quot;: 11,
  &quot;detailP95Ms&quot;: 0.9,
  &quot;writeP95Ms&quot;: 1.3,
  &quot;loginP95Ms&quot;: 16.6,
  &quot;dropped&quot;: 0,
  &quot;elLagP95Ms&quot;: 1.62,
  &quot;saturation&quot;: { &quot;uvThreadpoolSize&quot;: 4, &quot;eluPct&quot;: 8.7, &quot;elLagP95Ms&quot;: 1.62, &quot;elLagMaxMs&quot;: 5.19 },
  &quot;tradeoff&quot;: &quot;Zero functional cost; matches 2-4 vCPU VPS budget while cutting detail p95 87.8x&quot;,
  &quot;decision&quot;: &quot;KEEP&quot;,
  &quot;evidenceFile&quot;: &quot;chay/perf-14-3-toi-uu/02-event-loop-and-threadpool-v4.txt&quot;
}</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Valid run?</span><span class="lz-d">Confirm <code>dropped == 0</code> (and check <code>err</code>), same dataset, same RPS/mix, and warm-up excluded. Invalid run &rarr; discard &amp; re-run.</span></div>
  <div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Target improved?</span><span class="lz-d">Did the target endpoint p95 or bottleneck resource drop beyond run-to-run noise (&gt;10&ndash;15%)? If not &rarr; <code>REVERT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Any side-effect?</span><span class="lz-d">Check other endpoints, error rate, RSS memory, DB write latency, and data freshness/privacy. Regressed SLO &rarr; <code>REVERT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Commit &amp; log</span><span class="lz-d">Record all 7 fields in <code>optimization-log.json</code>; tag the commit SHA as the new baseline for the next step.</span></div>
</div>

<p>Here is the consolidated step-by-step ledger produced by our three live runs (every number and verdict matches <code>chay/perf-14-3-toi-uu/optimization-log.json</code> and <code>01-*.txt</code> / <code>02-*.txt</code> / <code>03-*.txt</code> verbatim):</p>
<table>
  <thead>
    <tr><th>Step</th><th>Single Change</th><th>Workload</th><th>Key Before &rarr; After (p95 / Resource)</th><th>Cost / Trade-off</th><th>Verdict</th></tr>
  </thead>
  <tbody>
    <tr><td><code>v0</code></td><td>Baseline unoptimised</td><td>150 RPS (5-ep)</td><td><code>list=1,044.8 ms</code>, <code>search=122.7 ms</code>, <code>DB_ms=10,543.6</code>, <code>PeakQ=73</code> (<code>Err=0, Drop=0</code>)</td><td>1/5 SLO PASS</td><td><strong>BASELINE</strong></td></tr>
    <tr><td><code>v1</code></td><td>Fix N+1 (<code>1+12 &rarr; 2</code> SQL)</td><td>150 RPS (5-ep)</td><td><code>Queries 2,004 &rarr; 519</code> (<code>6.68 &rarr; 1.73/req</code>, <code>Err=0, Drop=0</code>); <code>list 1,044.8 &rarr; 1,466.2 ms</code></td><td>Still one full scan per call until <code>v2</code>; <code>list</code> p95 in this run is queueing noise (calm re-runs: <code>~54 &rarr; 11 ms</code>)</td><td><strong>KEEP</strong></td></tr>
    <tr><td><code>v2</code></td><td>Add 3 B-tree + 1 FTS index</td><td>150 RPS (5-ep)</td><td><code>DB_ms 12,302.1 &rarr; 837.0</code>; <code>list 1,466.2 &rarr; 2.1 ms</code>; <code>search 905.5 &rarr; 14.9 ms</code>; <code>PeakQ=0</code></td><td>Small write/disk overhead; 5/5 PASS</td><td><strong>KEEP</strong></td></tr>
    <tr><td><code>v3-p24</code></td><td>Raise DB pool <code>4 &rarr; 24</code></td><td>150 RPS (5-ep)</td><td><code>RSS 121.8 &rarr; 318.1 MB</code> (<code>2.6&times;</code>); <code>list 2.1 &rarr; 1.9 ms</code>, <code>search 14.9 &rarr; 15.1 ms</code></td><td>+196 MB RAM for zero p95 gain</td><td><strong>REVERT</strong></td></tr>
    <tr><td><code>v4b</code></td><td><code>pbkdf2Sync &rarr; pbkdf2</code> async (<code>UV=4</code>)</td><td>240 RPS (15% login)</td><td><code>detail 79 &rarr; 0.9 ms</code>; <code>ELU 64.7% &rarr; 8.7%</code>; <code>EL_Lag 15.08 &rarr; 1.62 ms</code></td><td>Zero functional cost; matches 2&ndash;4 vCPU</td><td><strong>KEEP</strong></td></tr>
    <tr><td><code>v5b</code></td><td>Redis cache-aside + singleflight</td><td>300 RPS peak</td><td><code>DB_Q 1,038 &rarr; 262</code> (-74.8%); <code>search 10.3 &rarr; 0.5 ms</code>; <code>list 1.4 &rarr; 0.5 ms</code></td><td>15&ndash;20s list/search staleness; Redis dep</td><td><strong>KEEP</strong></td></tr>
    <tr><td><code>v5x</code></td><td>Sync Brotli quality 11 on JSON</td><td>300 RPS peak</td><td><code>list 0.5 &rarr; 2.2 ms</code> (<code>4.4&times;</code>); <code>EL_Lag 1.70 &rarr; 2.01 ms</code>; <code>ELU 7.8% &rarr; 44.7%</code></td><td>Burns main-thread CPU on tiny JSON</td><td><strong>REVERT</strong></td></tr>
    <tr><td><code>v6a</code></td><td>Edge proxy w/ stripped header</td><td>300 RPS peak</td><td><code>cf-cache-status: DYNAMIC=510</code>, <code>HIT=0</code>, <code>Origin=600</code></td><td>Zero offload (config bug!)</td><td><strong>REVERT</strong></td></tr>
    <tr><td><code>v6b</code></td><td>Preserve public Edge <code>s-maxage=15</code></td><td>300 RPS peak</td><td><code>Origin 600 &rarr; 205 reqs</code> (-65.8%); <code>list 0.2 ms</code>; <code>search 0.3 ms</code>; <code>EdgeHit=65.8%</code></td><td>Strict public/private header audit</td><td><strong>KEEP</strong></td></tr>
  </tbody>
</table>
<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>, you will turn this exact <code>optimization-log.json</code> ledger into an executive before/after report, capacity projection, and CI regression gate.</p>

<h3>6. &ldquo;What if&hellip;?&rdquo; scenarios, real-world incidents, and the attacker&rsquo;s angle</h3>
<h4>Three &ldquo;What if&hellip;?&rdquo; engineering scenarios</h4>
<ul>
  <li><strong>What if adding four indexes slows down <code>POST /api/v1/bookings</code> writes?</strong> Every B-tree or GIN index must be updated on every <code>INSERT</code>. That is why we always measure a <em>mixed read/write workload</em> (10% writes in Demo 1 &amp; 3), never read-only benchmarks. Here, writes actually sped up from <code>2,425.3 ms &rarr; 1.4 ms</code> because the write handler&rsquo;s conflict check (<code>SELECT count(*) WHERE room_id=? AND slot_date=?</code>) switched from a 100k-row scan to an index lookup, far outweighing the tiny B-tree insert cost. On write-heavy telemetry tables (like IoT sensor logs), you should keep indexes minimal and measure write throughput specifically before keeping each index.</li>
  <li><strong>What if the headline number moves the wrong way after a correct fix (like <code>v1</code> in Demo 1)?</strong> Look at <code>v1</code> in Demo 1: fixing N+1 alone cleanly cut queries 3.86&times; (<code>2,004 &rarr; 519</code> with <code>Err=0, Drop=0</code>), yet <code>list</code> p95 in the recorded run rose (<code>1,044.8 ms &rarr; 1,466.2 ms</code>) while the pool queue was overflowing; four calmer re-runs showed the opposite (<code>~54 &rarr; 11 ms</code>). If someone saw <code>v1</code>&rsquo;s p95 rise and panicked, they would wrongly revert the N+1 fix! Always check <strong>both</strong> top-level latency <em>and</em> the causal counter (<code>Queries: 2,004 &rarr; 519</code>) and repeat the run at least three times on a quiet machine before deciding whether a foundational change stays.</li>
  <li><strong>What if Redis goes down mid-peak after <code>v5b</code> ships?</strong> If your cache layer throws an unhandled exception when Redis disconnects, a &ldquo;performance optimisation&rdquo; just turned into a single point of failure! Always wrap Redis reads/writes with short timeouts (<code>maxRetriesPerRequest: 1&ndash;2</code>) and fail open to PostgreSQL &mdash; and remember why Layer 1 &amp; 2 came first: because your indexes are fast, PostgreSQL can survive degraded read traffic while Redis recovers (a reliability pattern you can pair with circuit breakers in <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>).</li>
</ul>

<h4>Real-world engineering lessons (verified public sources)</h4>
<ul>
  <li><strong>Discord (March 2023):</strong> in Discord&rsquo;s engineering post <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">How Discord Stores Trillions of Messages</a>, the team moved from 177 Cassandra nodes to 72 ScyllaDB nodes and built Rust data services featuring <strong>request coalescing</strong> (the exact singleflight pattern used in our Demo 3 <code>inflightCache</code> map so simultaneous identical reads hit storage once). By measuring every architectural change against tail latency, they cut historical message read p99 from <code>40&ndash;125 ms</code> down to <code>15 ms</code> and write p99 from <code>5&ndash;70 ms</code> down to <code>5 ms</code>.</li>
  <li><strong>Cloudflare (18 November 2025):</strong> in Cloudflare&rsquo;s official outage report (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">18 November 2025 outage</a>), a database permission change doubled a generated Bot Management feature file beyond a preallocated 200-feature limit in their FL2 Rust proxy, triggering global 5xx errors. Lesson for our iterative workflow: treat <em>every</em> config or query-plan change with the same validation gate and kill-switch discipline as application code, and never bundle unrelated changes together when rolling out.</li>
  <li><strong>AWS us-east-1 (7 December 2021):</strong> in AWS&rsquo;s official event summary (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">Summary of the AWS Service Event</a>), an automated capacity-scaling action triggered unexpected client behaviour that congested network devices between internal and main networks. Lesson: even a well-intentioned &ldquo;scale up&rdquo; knob (like raising our pool to <code>24</code> in Demo 1) can create secondary saturation elsewhere if you do not measure downstream impact.</li>
</ul>

<h4>The attacker&rsquo;s angle: turning your optimisations against you</h4>
<p>Every performance layer you add creates a new surface an attacker can abuse if you configure it carelessly:</p>
<ul>
  <li><strong>Web Cache Deception &amp; PII Leakage at the Edge:</strong> if a developer accidentally sets <code>Cache-Control: public, s-maxage=60</code> on an authenticated endpoint (like <code>/api/v1/bookings/me</code> or a user profile), the first student&rsquo;s private response is stored at Cloudflare&rsquo;s edge and served straight to every other student who hits the URL! <strong>Defence:</strong> explicitly default all responses to <code>private, no-store</code> (exactly as Demo 3&rsquo;s <code>send()</code> helper does), whitelist <code>public, s-maxage=...</code> strictly on unauthenticated catalogue endpoints, and assert in automated tests that authenticated routes never emit <code>public</code>.</li>
  <li><strong>Cache-Busting &amp; Algorithmic Search DoS:</strong> an attacker sees <code>GET /api/v1/rooms/search?q=gpu</code> is cached at Redis and Cloudflare, so they flood <code>?q=rand0001</code>, <code>?q=rand0002</code>, &hellip; forcing 100% cache misses straight to PostgreSQL (and filling Redis memory with useless one-shot keys!). <strong>Defence:</strong> because Layer 1 fixed the database with a GIN/FTS index, misses stay cheap; combine that with Redis <code>maxmemory-policy allkeys-lru</code>, strict query validation, and edge rate limiting (you will study traffic-layer defence in depth in <a href="/courses/ddos-protection">DDoS Protection</a>, and API rate limiting in <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>).</li>
  <li><strong>Login Thread-Pool Starvation:</strong> even after moving <code>pbkdf2</code> off the main event loop, flooding <code>POST /api/v1/auth/login</code> with fake passwords can saturate <code>UV_THREADPOOL_SIZE</code> or Tomcat worker threads. <strong>Defence:</strong> pair async hashing with per-IP/per-account rate limiting and lockout checks <em>before</em> invoking the expensive password hash.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Marking a personalised endpoint <code>Cache-Control: public</code> to chase a higher CDN hit ratio.</strong> Chasing <code>EdgeHit = 95%</code> by caching routes that read <code>Authorization</code> headers or session cookies is one of the fastest ways to leak user data in production. On <code>cuongthai.com</code> and RoomFlow, any response that depends on &ldquo;who is logged in&rdquo; must stay <code>private, no-store</code> (or <code>private, no-cache</code> with per-user ETag); never sacrifice privacy for 3 milliseconds of latency.</p></div>

<h3>7. How companies do it in production engineering teams</h3>
<p>In production engineering organisations (such as backend/SRE teams at FPT Software&rsquo;s enterprise clients or SaaS product companies), iterative optimisation is a structured team workflow rather than solo heroics:</p>
<ul>
  <li><strong>One PR per optimisation hypothesis:</strong> each pull request links to the bottleneck ticket (e.g., <code>PERF-1403: Fix N+1 on GET /api/v1/rooms</code>), includes the exact before/after staging load-test table, and can be reverted cleanly with a single <code>git revert</code> if production metrics misbehave.</li>
  <li><strong>Feature flags &amp; canary rollout for risky levers:</strong> caching layers, new pool sizes, and thread-pool changes roll out behind environment flags to 1 canary instance (or 5&ndash;10% traffic) while watching p95, error rate, RSS, and DB CPU side by side on Grafana before fleet-wide rollout.</li>
  <li><strong>Documenting rejected experiments:</strong> mature teams explicitly keep <code>REVERT</code> rows (like our <code>v3-pool-24</code> and <code>v5x-br11</code> runs) in the shared performance ledger so another engineer six months later does not waste two days re-testing the exact same bad idea.</li>
  <li><strong>Zero-downtime DB migrations:</strong> index changes go through reviewed migration scripts using <code>CREATE INDEX CONCURRENTLY</code> (PostgreSQL) during low-traffic windows with lock-timeout guards (<code>SET lock_timeout = &#39;3s&#39;</code>), never manually typed into a production <code>psql</code> tab.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;You found three problems in a slow API: an N+1 query, a missing index, and no Redis cache. Would you fix all three at once to save time?&rdquo;</strong>
    <p><em>Model answer:</em> No &mdash; I fix and measure one change at a time, starting from the database layer (N+1 &rarr; index &rarr; pool) before adding Redis. Changing all three together hides which fix delivered the gain, makes it impossible to spot a sub-change that actually regressed latency or memory, and risks adding unnecessary cache complexity when SQL alone already meets the SLO.</p>
    <p><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why not add Redis first since it is fast to wrap around the route?&rdquo; &rarr; Because Redis hides slow SQL until a cold start, TTL expiry, or cache-busting query sends traffic to the DB and causes an outage; fast queries protect every cache miss.</p>
    <p><em>Common mistake:</em> Saying &ldquo;Yes, ship them together in one sprint to save QA time.&rdquo;</p>
  </li>
  <li><strong>[Junior / 1&ndash;2 years] &ldquo;After fixing slow queries, your team raises the database connection pool from 4 to 24 and p95 actually gets worse. Why?&rdquo;</strong>
    <p><em>Model answer:</em> More connections do not create more CPU cores or disk IOPS. Beyond the saturation point (~<code>2 &times; vCPU</code> for CPU-bound work), extra active connections increase context switching, lock contention, and per-connection RAM (each PostgreSQL backend consumes memory), pushing query execution time up and hurting p95. I would sweep pool sizes under load and keep the smallest zero-queue pool that meets the SLO.</p>
    <p><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;What if we run 10 API replicas on Kubernetes?&rdquo; &rarr; Multiply <code>replicas &times; pool_per_replica</code> against PostgreSQL&rsquo;s <code>max_connections</code>; if it exceeds the budget, shrink per-pod pools or put PgBouncer in transaction mode in front.</p>
    <p><em>Common mistake:</em> Thinking &ldquo;bigger pool always means higher throughput&rdquo; or matching DB pool size to Tomcat&rsquo;s 200 HTTP threads.</p>
  </li>
  <li><strong>[Mid / 2&ndash;3 years] &ldquo;How can 5% traffic on <code>POST /login</code> make an unrelated <code>GET /rooms/:id</code> endpoint breach its 50 ms SLO in Node.js?&rdquo;</strong>
    <p><em>Model answer:</em> If <code>/login</code> runs synchronous CPU work like <code>pbkdf2Sync</code> or <code>bcrypt.hashSync</code>, it blocks Node.js&rsquo;s single event-loop thread. While that hash runs for 15&ndash;40 ms, I/O callbacks for already-finished DB queries on <code>GET /rooms/:id</code> sit queued in the event loop, inflating their p95. The fix is switching to async <code>crypto.pbkdf2</code> (libuv thread pool) or <code>worker_threads</code> and verifying that <code>ELU%</code> and <code>event_loop_lag_p95</code> drop.</p>
    <p><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Does enabling Java 21 virtual threads in Spring Boot fix the same kind of CPU problem?&rdquo; &rarr; Virtual threads prevent platform-thread starvation on <em>blocking I/O</em>, not CPU saturation; CPU-heavy hashing still consumes carrier CPU cores and still needs rate limiting or dedicated sizing.</p>
    <p><em>Common mistake:</em> Assuming CPU-bound work on one route only slows down that route.</p>
  </li>
  <li><strong>[Senior / 3+ years] &ldquo;You enabled Cloudflare caching for a public API route, yet origin RPS did not drop at all. How do you debug it, and how do you prevent leaking private data?&rdquo;</strong>
    <p><em>Model answer:</em> First inspect live response headers with <code>curl -sI</code> for <code>cf-cache-status</code> and <code>cache-control</code>. If it shows <code>DYNAMIC</code>, either Cloudflare&rsquo;s Cache Rules don&rsquo;t match JSON paths or an intermediate proxy (like nginx) stripped or overrode <code>Cache-Control</code>. To prevent data leaks, enforce a secure default of <code>private, no-store</code> in the framework response helper, only opt-in strictly unauthenticated catalogue routes to <code>public, s-maxage=...</code>, and add automated header assertions in CI.</p>
    <p><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why did our Redis hit ratio drop from 89% to 51% after Cloudflare Edge started working &mdash; is Redis broken?&rdquo; &rarr; No, that is expected! Edge absorbed the hottest public hits (<code>list</code>/<code>search</code>), leaving Redis to serve the remaining tail (<code>detail</code> with per-room invalidations); measure total DB queries and origin RPS, not Redis hit ratio in isolation.</p>
    <p><em>Common mistake:</em> Panicking when Redis hit ratio drops after adding a CDN, or blindly turning on Cloudflare &ldquo;Cache Everything&rdquo; on <code>/api/*</code>.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run the full 3-demo sequence on your machine:</strong> ensure you have <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, then run <code>01-db-step-by-step-v0-to-v3.mjs</code>, <code>02-event-loop-and-threadpool-v4.mjs</code>, and <code>03-redis-edge-cache-and-ledger-v5-v6.mjs</code> inside <code>chay/perf-14-3-toi-uu/</code>. Inspect the generated <code>chay/perf-14-3-toi-uu/optimization-log.json</code>.</li>
  <li><strong>Test a tougher login burst in Demo 2:</strong> temporarily edit <code>PBKDF2_ITERS</code> in <code>chay/perf-14-3-toi-uu/02-event-loop-and-threadpool-v4.mjs</code> from <code>120000</code> to <code>200000</code>, re-run Demo 2, and record how much worse <code>v3-sync</code> becomes on <code>detail</code> p95 vs <code>v4b-async(uv=4)</code> and <code>v4c-async(uv=8)</code>. Restore <code>120000</code> afterward.</li>
  <li><strong>Stress-test peak capacity in Demo 3:</strong> edit <code>TARGET_RPS</code> in <code>chay/perf-14-3-toi-uu/03-redis-edge-cache-and-ledger-v5-v6.mjs</code> from <code>300</code> to <code>400</code>, run it once, and verify whether <code>v6b-edge-fixed</code> still cuts <code>originReqs</code> by ~65% while keeping every endpoint under SLO. Restore <code>300</code> afterward.</li>
  <li><strong>Update your capstone <code>perf-log.md</code>:</strong> copy your machine&rsquo;s <code>v0 &rarr; v6b</code> numbers (including at least two <code>REVERT</code> rows: <code>v3-pool-24</code> and <code>v5x-br11</code>) into your project log so you are ready to build the final report and CI gate in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>.</li>
</ol>
<p><strong>Done when:</strong> all three scripts exit <code>0</code> with <code>dropped = 0</code> and <code>err = 0</code> across every stage (<code>v0</code> through <code>v6b</code>), <code>chay/perf-14-3-toi-uu/optimization-log.json</code> contains all seven mandatory fields (including <code>commitSha</code>, <code>lever</code>, <code>saturation</code>, <code>tradeoff</code>, and <code>evidenceFile</code>) with both <code>KEEP</code> and <code>REVERT</code> entries, and your <code>perf-log.md</code> shows the measured before/after progression across all 5 endpoints.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">One-change-at-a-time discipline</span><span class="v">Applying and measuring exactly one isolated code or config change per benchmark run so every delta is attributable and revertible.</span></div>
  <div class="kv"><span class="k">Optimisation ledger</span><span class="v">A chronological log (commit, lever, workload, before/after p95 &amp; saturation, trade-offs, KEEP/REVERT verdict) proving why each change exists.</span></div>
  <div class="kv"><span class="k">Pool thrashing</span><span class="v">Performance degradation caused by sizing a DB connection pool too large, creating CPU/lock contention and excess RAM usage.</span></div>
  <div class="kv"><span class="k">Event loop blast radius</span><span class="v">When synchronous CPU work on one Node.js route stalls the single JS thread and degrades tail latency for completely unrelated routes.</span></div>
  <div class="kv"><span class="k">Request coalescing (Singleflight)</span><span class="v">Sharing one in-flight database loader promise across concurrent cache misses for the same key to prevent stampedes.</span></div>
  <div class="kv"><span class="k">Targeted cache invalidation</span><span class="v">Deleting only the specific cache key affected by a write (e.g., <code>room:detail:&lt;id&gt;</code>) instead of flushing the entire cache.</span></div>
  <div class="kv"><span class="k">Edge offload ratio</span><span class="v">The percentage of incoming requests served directly by CDN edge nodes (<code>cf-cache-status: HIT</code>) without ever reaching the origin VPS.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Follow the Golden Rule: <strong>one change, one measurement on the exact same workload, one KEEP/REVERT decision</strong> recorded in an optimisation ledger.</li>
  <li>Optimise from the bottom up: fix N+1 (<code>2,004 &rarr; 519</code> queries with <code>Err=0, Drop=0</code>) and add targeted indexes first (<code>14.7&times;</code> DB time reduction in Demo 1) so cache misses never take down your database.</li>
  <li>Size connection pools by measurement <em>after</em> SQL is fast &mdash; over-sizing to 24 connections bloated RAM <code>2.6&times;</code> (<code>121.8 &rarr; 318.1 MB</code>) for zero latency gain and risks DB connection exhaustion/thrashing under peak contention.</li>
  <li>Remove synchronous CPU blockers (<code>pbkdf2Sync &rarr; pbkdf2</code>) to eliminate cross-endpoint event-loop stalls (cutting <code>detail</code> p95 <code>87.8&times;</code> in Demo 2), and size thread pools to match real CPU cores.</li>
  <li>Layer Redis cache-aside (with singleflight + targeted invalidation) and Cloudflare Edge caching (verified via live <code>cf-cache-status</code> headers, never guessed from nginx configs), keeping private/write routes strictly <code>private, no-store</code>.</li>
  <li>Log and celebrate <code>REVERT</code> verdicts (like <code>v3-pool-24</code> and sync Brotli-11) &mdash; catching a harmful &ldquo;optimisation&rdquo; before production is just as valuable as shipping a win.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation (Indexes &amp; CONCURRENTLY)</span><span class="lc-sub">Reference for B-tree composite indexes, GIN full-text search, and non-blocking CREATE INDEX CONCURRENTLY in production.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">The classic empirical explanation of why smaller connection pools outperform oversized pools under contention.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation (crypto, perf_hooks &amp; UV_THREADPOOL_SIZE)</span><span class="lc-sub">Official reference for async crypto.pbkdf2, monitorEventLoopDelay, eventLoopUtilization, and libuv thread-pool sizing.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Caching patterns, TTL management, key invalidation, and eviction policies (allkeys-lru) for production Redis deployments.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Caching &amp; Cache-Control</span><span class="lc-sub">Exact semantics of public, private, no-store, no-cache, s-maxage, and stale-while-revalidate for CDN edge safety.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world case study showing measured p99 improvements via storage architecture changes and Rust request coalescing.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.3 · Dự án cuối khoá — Tối ưu lặp từng bước</span>
<h2>Tối ưu từng thay đổi một: chứng minh từng cải thiện, hoàn tác từng phỏng đoán và giữ nhật ký trung thực</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Bài 14.1</a> bạn đã khoá Mốc ban đầu (Baseline v0) trung thực của RoomFlow, và ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">Bài 14.2</a> bạn đã gom profile CPU, thống kê truy vấn và bảng bão hoà USE thành danh sách nút thắt xếp hạng theo tác động (<code>BN-01</code> tới <code>BN-05</code>). Giờ tới kỷ luật khó nhất của kỹ thuật hiệu năng: kìm lại cơn thôi thúc &ldquo;sửa hết mọi thứ trong một pull request (PR) khổng lồ&rdquo;. Trong bài này bạn sẽ đi qua <strong>sáu thay đổi tách rời nhau</strong> &mdash; sửa N+1, thêm chỉ mục (index) có mục tiêu, quét cỡ connection pool (bể kết nối), bỏ code chặn event loop (vòng lặp sự kiện) và chỉnh thread pool (bể luồng, kèm đối chiếu Spring Boot), gắn cache Redis (bộ đệm phía server) có singleflight và xoá chọn lọc, rồi mở cache Cloudflare ở tầng biên &mdash; đo lại trên ĐÚNG một kịch bản mô hình mở sau từng thay đổi, hoàn tác thẳng tay những thay đổi làm tệ đi, và xuất tệp nhật ký <code>optimization-log.json</code> bàn giao cho <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước (bài này không giảng lại từ đầu): <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1</a> giải thích cấu trúc chỉ mục B-tree; <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a> nói về pool trong app và PgBouncer; <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a> giới thiệu tránh N+1 và băm mật khẩu bất đồng bộ; <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a> dạy chống giẫm đạp bộ đệm (cache stampede); <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-4-cdn-tep-tinh">Deploy VPS 12.4</a> dựng mẫu header <code>Cache-Control</code> của CDN; và <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">Spring Boot 16.1</a> / <a href="/courses/spring-boot/learn?lessonSlug=sb-16-2-virtual-threads-tomcat">16.2</a> trình bày HikariCP và virtual threads (luồng ảo) Java 21. Bài dự án này đi sâu vào <strong>thứ tự áp dụng dưới tải thật, đo từng chênh lệch cô lập, bắt tại trận các &ldquo;tối ưu&rdquo; gây hại và giữ sổ cái quyết định chặt chẽ</strong>.</p></div>

<h3>1. Luật vàng của tối ưu hiệu năng: một thay đổi, một phép đo, một kết luận</h3>
<p>Hãy tưởng tượng một quán phở giờ trưa khách phải chờ 25 phút mới có bát. Chủ quán cuống lên và đổi liền bốn thứ trong cùng một buổi sáng: thuê thêm hai phụ bếp, thay nồi nước dùng lớn hơn, mua nồi trụng bánh nhanh hơn và dời quầy thu ngân. Tới 1 giờ trưa thời gian chờ còn 18 phút &mdash; hoặc tệ hơn, nhảy lên 30 phút vì phụ bếp chen chúc nhau trong gian bếp hẹp. Thay đổi nào giúp nhanh hơn? Thay đổi nào làm chậm đi? Không ai biết. Tệ hơn nữa, chủ quán phải trả lương cho hai phụ bếp mới mãi mãi chỉ vì không chứng minh được cái nào thật sự có ích.</p>
<p>Tối ưu backend dính y hệt cái bẫy đó. Khi một lập trình viên mở một nhánh duy nhất tên <code>perf: fix slow API</code> nhét chung sửa SQL, thêm ba index, nâng <code>pool=32</code>, gắn Redis và bật nén Brotli mức 11 cùng một lúc, hai tai hoạ lập tức xảy ra:</p>
<ul>
  <li><strong>Mù nguyên nhân (attribution blindness):</strong> nếu p95 rơi từ <code>1.045 ms</code> xuống <code>2 ms</code>, bạn không biết chỉ mục SQL đã gánh 99% công lao còn Redis chỉ thêm độ phức tạp và rủi ro lệch dữ liệu.</li>
  <li><strong>Thoái lui ẩn bị che lấp (hidden regression):</strong> nếu index giúp tiết kiệm <code>1.400 ms</code> trong khi bật nén Brotli đồng bộ lại <em>cộng thêm</em> <code>2 ms</code> nghẽn vòng lặp sự kiện và làm CPU event loop vọt lên, tổng thể trông vẫn &ldquo;xanh&rdquo; &mdash; thế là bạn đẩy thẳng một quả bom CPU lên production.</li>
</ul>
<p>Các đội kỹ sư hiệu năng chuyên nghiệp luôn tuân thủ vòng lặp năm bước chặt chẽ cho từng mục trong danh sách nút thắt của Bài 14.2:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn nút thắt #1</span><span class="lz-d">Lấy mục hạng cao nhất từ <code>bottlenecks-v0.json</code> (tổng tác động lớn nhất, không phải chỗ kêu to nhất).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết giả thuyết</span><span class="lz-d">Chốt trước khi sửa code: &ldquo;Đổi X sẽ kéo chỉ số Y từ A xuống B mà không làm xấu tỉ lệ lỗi hay RAM.&rdquo;</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cô lập 1 thay đổi</span><span class="lz-d">Mỗi commit / cờ tính năng chỉ chạm đúng một đòn bẩy. Giữ nguyên tập dữ liệu, tỉ lệ lưu lượng và môi trường.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đo lại cùng tải</span><span class="lz-d">Chạy lại đúng kịch bản mô hình mở (có khởi động ấm + cửa sổ đo), ghi cả chỉ số phía client (RED) và phía server (USE).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">GIỮ hay HOÀN TÁC</span><span class="lz-d">Ghi mọi con số vào <code>optimization-log.json</code>. Cải thiện nằm trong nhiễu hoặc làm hỏng SLO khác &rarr; hoàn tác ngay.</span></div>
</div>

<p>Quan trọng ngang với việc tách từng thay đổi là <strong>thứ tự tầng tối ưu</strong>. Đừng bao giờ đắp Redis hay CDN lên trên một câu SQL quét toàn bảng hay một event loop bị chặn trước. Bộ đệm chỉ che mắt truy vấn chậm cho tới ngày cache nguội sau khi khởi động lại, hoặc gặp đợt tìm kiếm không trùng khoá làm sập cơ sở dữ liệu (như bạn đã đo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a>). Luôn sửa từ đáy lên ngọn:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · SQL &amp; Lược đồ</span><span class="lz-v">Diệt cơn bão truy vấn N+1 (<code>v1</code>) và thêm chỉ mục ghép / toàn văn (<code>v2</code>) để ngay cả khi trượt cache, CSDL vẫn trả lời nhanh.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Connection Pool</span><span class="lz-v">Quét cỡ bể kết nối <strong>sau khi</strong> SQL đã nhanh (<code>v3</code>) &mdash; chọn cỡ nhỏ nhất đạt 0 hàng đợi để bảo vệ RAM và CPU của CSDL.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Runtime &amp; Luồng</span><span class="lz-v">Bỏ tác vụ CPU đồng bộ chặn event loop Node.js và chỉnh <code>UV_THREADPOOL_SIZE</code> hoặc luồng Tomcat/HikariCP (<code>v4</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Cache Redis</span><span class="lz-v">Gắn khuôn cache-aside kèm gom request trùng (singleflight) và xoá cache theo đúng đối tượng, đo cả nguội lẫn ấm (<code>v5</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · CDN / Tầng biên</span><span class="lz-v">Đẩy các tuyến đọc hoàn toàn công khai ra biên Cloudflare với header <code>Cache-Control</code> đã kiểm chứng, giữ tuyến riêng/ghi luôn <code>BYPASS</code> (<code>v6</code>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Sửa ba thứ trong một nhánh rồi tự tin báo cáo &ldquo;đã tối ưu xong&rdquo;.</strong> Ở đồ án SWP391 hay vé OJT mới vào nghề, nhiều bạn hay gộp sửa SQL, tăng <code>connection_limit=50</code> và gắn Redis trong một buổi chiều. Thấy p95 giảm là mặc định cả ba đều tốt &mdash; vô tình để lại một connection pool quá khổ sẵn sàng cạn <code>max_connections</code> khi tải tăng và lớp Redis xoá cache sai chỗ. Kỷ luật tối ưu nghĩa là <strong>mỗi lần chạy chỉ đổi đúng một biến</strong> để từng dòng độ phức tạp thêm vào đều chứng minh được giá trị bằng mili-giây.</p></div>

<h3>2. Tầng 1 &amp; 2: Sửa N+1, thêm chỉ mục và chọn cỡ connection pool bằng phép đo (Demo 1)</h3>
<p>Trong danh sách nút thắt của Bài 14.2, <code>BN-01</code> (truy vấn N+1 trên <code>GET /api/v1/rooms</code> + thiếu chỉ mục bảng <code>bookings</code>) và <code>BN-02</code> (tìm kiếm <code>ILIKE &#39;%q%&#39;</code> quét 100.000 dòng) đốt hơn 98% tổng thời gian CSDL, còn <code>BN-05</code> đã chứng minh tăng pool mù trước khi sửa SQL chỉ đẩy hàng đợi vào cơn tranh chấp CPU của PostgreSQL. Giờ ta xử lý theo đúng ba bước tách biệt: <strong><code>v0 &rarr; v1</code> (chỉ sửa N+1)</strong>, <strong><code>v1 &rarr; v2</code> (chỉ thêm 4 chỉ mục)</strong>, và <strong><code>v2 &rarr; v3</code> (quét cỡ pool 1, 2, 4, 8, 24 kết nối)</strong>.</p>
<p>Để bạn chạy trơn tru trọn bộ 3 demo trên mọi máy (macOS, Windows, Linux có Node 22+) mà không vướng giới hạn tài nguyên CSDL hệ thống, các script trong <code>chay/perf-14-3-toi-uu/</code> dùng <code>node:sqlite</code> có sẵn ở chế độ WAL kết hợp bể kết nối đa luồng thật (<code>chay/perf-14-3-toi-uu/db-pool.mjs</code> + <code>db-worker.mjs</code>, mỗi worker thread giữ một kết nối CSDL độc lập và đo đủ <code>peakQueue</code>, <code>waitP95</code>, <code>execP95</code>, cùng bộ nhớ <code>RSS</code>). Ngay dưới phần kết quả đo, bài cũng cho xem hai thay đổi đó trông thế nào trên PostgreSQL và Prisma, viết theo lược đồ mẫu <code>rooms</code> / <code>bookings</code> của riêng bài này &mdash; hãy coi là khuôn để bạn tự áp dụng, không phải mã làm sẵn cho dự án của bạn.</p>
<p>Chạy Demo 1 từ thư mục gốc:</p>
<pre><code class="language-bash">node chay/perf-14-3-toi-uu/01-db-step-by-step-v0-to-v3.mjs</code></pre>
<p>Đo trên máy soạn (<code>darwin arm64</code>, Node <code>v26.8.1</code>), một lần chạy &mdash; máy bạn sẽ ra con số tuyệt đối khác nhưng tỉ lệ biến thiên từng bước sẽ giữ nguyên quy luật:</p>
<div class="out">=== DEMO 1: DATABASE OPTIMISATION ONE CHANGE AT A TIME (v0 -&gt; v1 -&gt; v2 -&gt; v3 POOL SWEEP) ===
Env: darwin arm64 | Node v26.8.1 | node:sqlite WAL + DbPool | Open model @ 150 RPS (2000ms)
Dataset: rooms=60 | users=1000 | bookings=100000 | SLO p95: list&lt;=60, search&lt;=120, detail&lt;=50, write&lt;=150, login&lt;=250

Stage               list    search  detail  write   login   Queries  Err  Drop  DB_ms    PeakQ  WaitP95  ExecP95  EL_Lag  RSS_MB  SLO
v0-baseline(p4)     1044.8   122.7   180.3   294.5    97.2     2004    0     0  10543.6     73    90.28     9.71    1.86   142.1  FAIL(1/5)
v1-fix-N1(p4)       1466.2   905.5  1443.9  2425.3   806.8      519    0     0  12302.1    131   796.68   126.54    1.48   144.2  FAIL(0/5)
v2-indexes(p4)         2.1    14.9     0.7     1.4     8.4      519    0     0      837      0        0    10.36    1.52   121.8  PASS(5/5)
v3-pool-1              3.4     8.9     2.2     4.1    10.8      519    0     0    692.4      1     1.64     8.41    1.54    82.3  PASS(5/5)
v3-pool-2                2      15     0.6     1.2     7.6      519    0     0    822.7      0        0    10.07    1.52   101.5  PASS(5/5)
v3-pool-8              2.1    14.8     0.6     1.3     7.6      519    0     0    826.2      0        0    10.28    1.46   161.4  PASS(5/5)
v3-pool-24             1.9    15.1     0.6     1.2     7.7      519    0     0    833.1      0        0    10.26    1.51   318.1  PASS(5/5)

--- EXPLAIN QUERY PLAN AFTER v2 INDEXES ---
  [list GROUP BY] : SEARCH bookings USING COVERING INDEX idx_bookings_room_status (room_id=? AND status=?)
  [search FTS5]   : SCAN f VIRTUAL TABLE INDEX 0:M1 | SEARCH b USING INTEGER PRIMARY KEY (rowid=?) | SEARCH r USING INTEGER PRIMARY KEY (rowid=?) | USE TEMP B-TREE FOR GROUP BY

--- DECISION LOG (DEMO 1) ---
  v0 -&gt; v1 (Fix N+1): queries 2004 (6.68/ok) -&gt; 519 (1.73/ok), list p95 1044.8ms -&gt; 1466.2ms (full 300/300 ok (err=0, drop=0); list p95 still high until v2 adds indexes) =&gt; KEEP
  v1 -&gt; v2 (4 Indexes): DB_ms 12302.1ms -&gt; 837ms, search p95 905.5ms -&gt; 14.9ms, PeakQ 131 -&gt; 0, SLO PASS(5/5) =&gt; KEEP
  v3 pool sweep (1/2/4/8/24): keep pool=4 (v2-indexes(p4): PeakQ=0, waitP95=0ms, list=2.1ms, RSS=121.8MB; headroom for 240-300 RPS); v3-pool-2 (RSS=101.5MB) &amp; v3-pool-8 (RSS=161.4MB) =&gt; BENCHMARK
  v3-pool-1: queues up (PeakQ=1, waitP95=1.64ms, list=3.4ms) =&gt; REVERT
  v3-pool-24: bloats RSS to 318.1MB (2.6x vs 121.8MB at pool=4) with no meaningful p95 gain =&gt; REVERT
  Notice Demo 1 keeps pbkdf2Sync untouched (5% login = ~7.5/s); Demo 2 tests login burst -&gt; BN-03!</div>

<p>Hãy đọc từng dòng trong bảng kết quả như một thám tử &mdash; có tới <strong>ba bài học thực chiến mà đọc lý thuyết suông không bao giờ thấm được</strong>:</p>
<ol>
  <li><strong><code>v0 &rarr; v1</code> (Chỉ sửa N+1, với <code>Err=0</code> &amp; <code>Drop=0</code> trung thực):</strong> trước hết hãy soi hai cột <code>Err</code> và <code>Drop</code>. Vì bộ phát tải mô hình mở đặt <code>MAX_VUS=400</code> (lớn hơn 300 request gửi trong cửa sổ 2 giây), mọi chặng đều chạy trọn vẹn <code>300/300</code> request với <code>Err=0</code> và <code>Drop=0</code>. (Luôn kiểm tra <code>Err</code> và <code>Drop</code> trước khi tin bộ đếm truy vấn: nếu request bị rơi tại bộ phát tải hoặc dính HTTP <code>503 POOL_TIMEOUT</code> trước khi chạm SQL, con số <code>Queries</code> sẽ bị giảm giả tạo và làm bạn quy kết sai nguyên nhân!) Trên phép so sánh sòng phẳng đúng 300 request này, thay vòng lặp <code>1 + 12</code> truy vấn ở <code>GET /api/v1/rooms</code> bằng 2 câu cố định (<code>findMany</code> + <code>GROUP BY</code>) đã cắt số câu truy vấn <strong>3,86 lần</strong> từ <code>2.004</code> (<code>6,68/req</code>) xuống đúng <code>519</code> (<code>1,73/req</code>) &mdash; khớp chính xác với số truy vấn của <code>v2</code>. Thế nhưng <strong>ở lượt đo đã ghi này, <code>list</code> p95 lại tăng (<code>1.044,8 ms &rarr; 1.466,2 ms</code>)</strong>. <strong>Đừng</strong> biến nó thành quy luật! Khi chưa có chỉ mục, mỗi lượt đếm theo phòng trong 12 lượt kia đã phải quét cả bảng <code>bookings</code>, nên một câu <code>GROUP BY</code> quét một lần là <em>ít</em> việc hơn chứ không nhiều hơn. Manh mối nằm ở hai cột hàng đợi: <code>PeakQ 73 &rarr; 131</code> và <code>WaitP95 90,28 &rarr; 796,68 ms</code> cho thấy lượt đó chủ yếu là request đứng chờ worker. Chúng tôi chạy lại đúng script này bốn lần trên máy Mac cùng kiến trúc (<code>darwin arm64</code>) vào lúc máy rảnh hơn (Node <code>v22.23.3</code>): <code>list</code> p95 của <code>v0</code> là <code>53&ndash;56 ms</code> &rarr; <code>v1</code> <code>khoảng 11 ms</code>, <code>DB_ms</code> <code>khoảng 7.080 &rarr; 2.420</code>, và ngay <code>v0</code> đã đạt 5/5 SLO. Chỉ có <code>Queries: 2.004 &rarr; 519</code> là lần nào cũng y hệt. Vì vậy hãy đánh giá <code>v1</code> bằng bộ đếm nguyên nhân, đo lặp lại trước khi tin bất kỳ con số p95 nào, rồi thêm chỉ mục ở <code>v2</code>. Bảng trên máy bạn rất có thể giống lượt máy rảnh.</li>
  <li><strong><code>v1 &rarr; v2</code> (Thêm đúng 4 chỉ mục):</strong> tạo 3 chỉ mục ghép B-tree &mdash; <code>(room_id, status)</code>, <code>(room_id, slot_date)</code>, <code>(room_id, id DESC)</code> &mdash; cùng 1 chỉ mục đảo toàn văn (full-text index) trên cột <code>purpose</code> biến <code>list</code> thành <code>COVERING INDEX</code> (chỉ mục bao phủ, không cần đọc bảng chính) và biến <code>search</code> thành tra cứu chỉ mục đảo. Tổng thời gian CSDL rơi <strong>14,7 lần</strong> (<code>12.302,1 ms &rarr; 837,0 ms</code>), <code>PeakQ</code> về thẳng <code>0</code> (<code>WaitP95: 796,68 ms &rarr; 0 ms</code>), <code>list</code> p95 tụt <strong>698 lần</strong> (<code>1.466,2 ms &rarr; 2,1 ms</code>), <code>search</code> tụt <strong>60,8 lần</strong> (<code>905,5 ms &rarr; 14,9 ms</code>), <code>detail</code> tụt <code>1.443,9 ms &rarr; 0,7 ms</code> và <code>write</code> tụt <code>2.425,3 ms &rarr; 1,4 ms</code> &mdash; nhảy vọt từ <strong>FAIL(0/5) sang PASS(5/5)</strong>!</li>
  <li><strong><code>v2 &rarr; v3</code> (Quét cỡ pool 1 / 2 / 4 / 8 / 24):</strong> đây là bằng chứng sống của <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a> và bài viết kinh điển của HikariCP. Ở <code>pool=1</code>, hàng đợi bắt đầu xuất hiện (<code>PeakQ=1</code>, <code>WaitP95=1,64 ms</code>, <code>list=3,4 ms</code>) &rarr; <strong><code>REVERT</code></strong>. Ở <code>pool=2</code>, <code>PeakQ=0</code> và <code>RSS=101,5 MB</code> qua mượt 150 RPS (ghi nhận là <strong><code>BENCHMARK</code></strong>, biên dự phòng hẹp cho đỉnh 240&ndash;300 RPS). Ở <code>pool=4</code> (<code>v2-indexes(p4)</code>), <code>PeakQ=0</code>, <code>WaitP95=0 ms</code>, <code>list=2,1 ms</code>, <code>RSS=121,8 MB</code>, vừa không có hàng đợi vừa đủ biên cho đợt tải 240&ndash;300 RPS ở Demo 2 và Demo 3. Giờ nhìn sang <code>pool=24</code>: <strong>RAM phình gấp 2,6 lần (<code>121,8 MB &rarr; 318,1 MB</code>, lãng phí gần +200 MB) mà p95 chẳng cải thiện đáng kể nào</strong> (<code>list 1,9 ms</code>, <code>search 15,1 ms</code>). Trên PostgreSQL production (nơi mỗi backend giữ RAM riêng, nhiều kết nối đồng thời dễ gây tranh chấp khoá/CPU hoặc cạn <code>max_connections</code> khi nhân nhiều replica), phình pool không mang lại lợi ích mà còn phá ổn định hệ thống. Kết luận: <strong>GIỮ <code>pool=4</code>, HOÀN TÁC <code>pool=24</code></strong>.</li>
</ol>

<p>Trên PostgreSQL 14+ với Prisma, theo lược đồ mẫu của bài, đây là câu lệnh DDL không khoá ghi, câu truy vấn toàn văn tương ứng và đoạn mã Prisma cho bước <code>v1</code> và <code>v2</code> (đoạn này không chạy trong bài &mdash; cần cụm PostgreSQL + Prisma đang chạy; hành vi thay đổi kế hoạch truy vấn tương đương đã chạy thật ở Demo 1 phía trên):</p>
<pre><code class="language-sql"><span class="tok-comment">-- PostgreSQL production: LUÔN dùng CONCURRENTLY trên bảng đang có lưu lượng để không khoá ghi!</span>
<span class="tok-comment">-- Lưu ý: CREATE INDEX CONCURRENTLY không chạy được trong khối BEGIN/COMMIT.</span>
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_room_status
  ON bookings (room_id, status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_room_date
  ON bookings (room_id, slot_date);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_room_id_desc
  ON bookings (room_id, id DESC);

<span class="tok-comment">-- Phương án A (Full-text search): chỉ mục GIN trên to_tsvector — CẢNH BÁO: KHÔNG tăng tốc ILIKE &#39;%gpu%&#39;!</span>
<span class="tok-comment">-- Bạn BẮT BUỘC phải đổi mệnh đề WHERE sang toán tử @@ (xem câu SELECT ngay dưới).</span>
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_purpose_fts
  ON bookings USING gin (to_tsvector(&#39;simple&#39;, purpose));

<span class="tok-comment">-- Câu truy vấn đã viết lại để dùng đúng idx_bookings_purpose_fts (Bitmap Index Scan):</span>
SELECT r.id, r.code, count(b.id) AS matched
FROM bookings b
JOIN rooms r ON r.id = b.room_id
WHERE to_tsvector(&#39;simple&#39;, b.purpose) @@ plainto_tsquery(&#39;simple&#39;, $1)
GROUP BY r.id, r.code
ORDER BY matched DESC
LIMIT 10;

<span class="tok-comment">-- Phương án B (Nếu buộc phải giữ tìm chuỗi con ILIKE &#39;%gpu%&#39;): cài pg_trgm và dùng gin_trgm_ops</span>
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bookings_purpose_trgm
  ON bookings USING gin (purpose gin_trgm_ops);

ANALYZE bookings;</code></pre>

<p><strong>Chi tiết sống còn trên PostgreSQL:</strong> chỉ tạo <code>idx_bookings_purpose_fts</code> với <code>to_tsvector(&#39;simple&#39;, purpose)</code> <strong>sẽ KHÔNG giúp</strong> câu <code>WHERE purpose ILIKE &#39;%gpu%&#39;</code> chạy nhanh hơn &mdash; PostgreSQL vẫn âm thầm chạy <code>Seq Scan</code> quét toàn bảng! Bạn có đúng hai lựa chọn chuẩn production: <strong>Phương án A</strong> (khớp với FTS5 của Demo 1) viết lại truy vấn sang <code>to_tsvector(&#39;simple&#39;, b.purpose) @@ plainto_tsquery(&#39;simple&#39;, $1)</code> khi tìm theo từ khoá; <strong>Phương án B</strong> bật tiện ích <code>pg_trgm</code> và tạo chỉ mục trigram GIN (<code>gin_trgm_ops</code>) nếu nghiệp vụ bắt buộc phải giữ <code>ILIKE &#39;%...%&#39;</code> khớp chuỗi con bất kỳ. Sau khi tạo index xong, luôn chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> để chắc chắn <code>Seq Scan</code> đã đổi thành <code>Bitmap Index Scan</code>.</p>

<pre><code class="language-typescript"><span class="tok-comment">// Bản sửa N+1 (v1) bằng Prisma: thay vòng lặp 1 + N bằng đúng 2 truy vấn (findMany + groupBy)</span>
<span class="tok-comment">// Đoạn này không chạy trong bài — cần Prisma Client + PostgreSQL (hành vi tương đương đã đo ở Demo 1)</span>
const rooms = await prisma.room.findMany({
  select: { id: true, code: true, building: true, capacity: true },
  orderBy: { id: &#39;asc&#39; },
  take: limit,
});

const counts = await prisma.booking.groupBy({
  by: [&#39;roomId&#39;],
  where: { status: &#39;confirmed&#39;, roomId: { in: rooms.map((r) =&gt; r.id) } },
  _count: { _all: true },
});

const countByRoom = new Map(counts.map((c) =&gt; [c.roomId, c._count._all]));
return rooms.map((r) =&gt; ({ ...r, activeBookings: countByRoom.get(r.id) ?? 0 }));</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chạy <code>CREATE INDEX</code> thường (thiếu <code>CONCURRENTLY</code>) trên bảng production đang nóng.</strong> Lệnh <code>CREATE INDEX</code> thường trong PostgreSQL chiếm khoá <code>SHARE</code> lên cả bảng <code>bookings</code> suốt thời gian dựng chỉ mục, chặn đứng mọi lệnh <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>. Trên bảng hàng triệu dòng vào giờ mở đăng ký, sinh viên bấm đặt phòng sẽ treo sạch tới khi Cloudflare cắt lỗi <code>524</code> (~100&ndash;125 giây). Luôn dùng <code>CREATE INDEX CONCURRENTLY</code> trên production, và sau khi xong nhớ kiểm tra <code>indisvalid = true</code> trong <code>pg_index</code>.</p></div>

<h3>3. Tầng 3: Bỏ code chặn event loop Node.js và chỉnh thread pool (Node.js + Spring Boot) (Demo 2)</h3>
<p>Quay lại Demo 1: vì sao độ trễ vòng lặp sự kiện (<code>EL_Lag</code>) trông khá êm (<code>~1,6 ms</code>) ở Demo 1? Vì Demo 1 chạy 150 RPS với chỉ 5% đăng nhập (<code>~7,5 lượt/giây</code>), và 55.000 vòng PBKDF2 ít bị chồng chéo trên CPU mạnh. Giờ hãy hình dung 07:00 sáng ngày mở đăng ký phòng lab khi sinh viên đổ vào <code>POST /api/v1/auth/login</code> cùng lúc (đợt bùng đăng nhập 15% ở 240 RPS &asymp; <code>36 lượt đăng nhập/giây</code>) với số vòng băm nặng hơn (<code>120.000</code> vòng &mdash; vẫn chỉ là số cho phòng lab, không phải mức khuyên dùng: hướng dẫn lưu mật khẩu của OWASP khuyên khoảng <code>600.000</code> vòng với PBKDF2-HMAC-SHA256, nên một lượt đăng nhập thật còn tốn CPU hơn nữa).</p>
<p>Vì Node.js chạy JavaScript trên <strong>duy nhất một luồng vòng lặp sự kiện (event loop)</strong>, lời gọi đồng bộ <code>crypto.pbkdf2Sync</code> làm đóng băng toàn bộ tiến trình suốt thời gian băm. Những tuyến vô tội như <code>GET /api/v1/rooms/:id</code> (chỉ mất <code>0,9 ms</code> đọc CSDL!) bị kẹt cứng sau mật khẩu của người khác. Bán kính ảnh hưởng chéo (cross-endpoint blast radius) này chính là lý do Bài 14.2 xếp <code>BN-03</code> ở mức ưu tiên <strong>P1</strong> dù đăng nhập chỉ chiếm tỉ trọng nhỏ.</p>
<p>Chuyển sang bản bất đồng bộ <code>crypto.pbkdf2</code> đẩy việc băm CPU sang <strong>libuv thread pool</strong> (bể luồng nền của Node.js, mặc định <code>UV_THREADPOOL_SIZE=4</code> &mdash; cũng dùng chung cho <code>fs.*</code>, <code>zlib</code> và <code>dns.lookup</code>). Demo 2 cô lập riêng <code>BN-03</code> trên nền CSDL <code>v3</code> đã tối ưu và so sánh <code>v3-sync</code> với bản bất đồng bộ ở các cỡ <code>UV_THREADPOOL_SIZE=1</code>, <code>4</code> và <code>8</code>:</p>
<pre><code class="language-bash">node chay/perf-14-3-toi-uu/02-event-loop-and-threadpool-v4.mjs</code></pre>
<p>Đo trên máy soạn (<code>darwin arm64</code>, Node <code>v26.8.1</code>), một lần chạy &mdash; số tuyệt đối trên máy bạn sẽ khác tuỳ tốc độ nhân CPU:</p>
<div class="out">=== DEMO 2: UNBLOCKING THE EVENT LOOP &amp; TUNING UV_THREADPOOL_SIZE (v3 -&gt; v4) ===
Env: darwin arm64 | Node v26.8.1 | node:sqlite WAL | Pool=4 (v3 DB)
Workload: Open model @ 240 RPS (2000ms window, 15% login burst = ~36 logins/s)

Stage             UV  list    search  detail  write   login   ELU%   EL_LagP95  EL_LagMax
v3-sync(uv=4)      4    83.7    68.8      79    91.2    63.9   64.7      15.08      38.27
v4a-async(uv=1)    1     1.9    10.8     0.9     1.5    17.7    8.8       1.64       6.17
v4b-async(uv=4)    4     1.8      11     0.9     1.3    16.6    8.7       1.62       5.19
v4c-async(uv=8)    8     1.7      11     0.7     1.4    17.2    8.3       1.59       2.11

--- BLAST RADIUS &amp; THREADPOOL DECISION ---
  1. Cross-endpoint relief: detail p95 79ms -&gt; 0.9ms | EL_LagP95 15.08ms -&gt; 1.62ms (ELU 64.7% -&gt; 8.7%)
  2. Starved pool (UV=1) : login p95=17.7ms vs UV=4 (16.6ms) vs UV=8 (17.2ms)
  3. Decision: KEEP async crypto.pbkdf2 + UV_THREADPOOL_SIZE=4 (login p95=16.6ms, EL_LagP95=1.62ms)</div>

<p>Nhìn vào bằng chứng bán kính ảnh hưởng đó &mdash; đúng chuẩn <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-6-sua-thuong-gap">Bài 6.6</a> ngoài đời thật:</p>
<ul>
  <li>Ở <code>v3-sync</code>, chỉ một dòng code chặn trên 15% request đã đẩy mức dùng vòng lặp (<code>ELU%</code>) lên <code>64,7%</code> và độ trễ đỉnh <code>EL_LagMax</code> lên <code>38,27 ms</code>. Hậu quả trực tiếp: các tuyến đọc vô tội vỡ SLO hàng loạt &mdash; <code>list</code> vọt lên <code>83,7 ms</code> (ngưỡng &le; 60 ms) và <code>detail</code> lên <code>79,0 ms</code> (ngưỡng &le; 50 ms)! (Ba lượt đo lại lúc máy rảnh hơn, Node <code>v22.23.3</code>, cho số tuyệt đối nhỏ hơn &mdash; <code>detail</code> <code>khoảng 21 ms</code>, <code>list</code> <code>khoảng 26 ms</code>, ELU <code>56&ndash;58%</code>, chưa vỡ SLO &mdash; nhưng hướng và độ chênh vẫn vậy: bản async vẫn kéo <code>detail</code> xuống <code>0,5 ms</code> và ELU còn <code>6%</code>.)</li>
  <li>Chỉ đổi <strong>đúng một dòng</strong> (<code>crypto.pbkdf2Sync</code> &rarr; <code>await pbkdf2Async(...)</code>) kéo tụt <code>ELU%</code> từ <code>64,7% &rarr; 8,7%</code>, làm <code>detail</code> p95 nhanh hơn <strong>87,8 lần</strong> (<code>79,0 ms &rarr; 0,9 ms</code>), <code>list</code> nhanh hơn <strong>46,5 lần</strong> (<code>83,7 ms &rarr; 1,8 ms</code>), và ngay cả chính <code>login</code> cũng nhanh hơn <strong>3,8 lần</strong> (<code>63,9 ms &rarr; 16,6 ms</code>) vì nhiều lượt băm chạy song song trên các luồng libuv thay vì xếp hàng một.</li>
  <li>So sánh <code>UV_THREADPOOL_SIZE</code>: nâng từ <code>4</code> lên <code>8</code> bóp thêm đỉnh <code>EL_LagMax</code> (<code>5,19 ms &rarr; 2,11 ms</code>), trong khi mặc định <code>4</code> đã đạt <code>login</code> p95 tốt nhất (<code>16,6 ms</code>) &mdash; nên ta chốt <strong><code>KEEP</code> <code>v4b-async(uv=4)</code></strong> và giữ đúng <code>UV_THREADPOOL_SIZE=4</code> cho Demo 3 (ghi <code>uv=1</code> và <code>uv=8</code> là dòng <code>BENCHMARK</code> trong <code>optimization-log.json</code>). Đừng đặt <code>UV_THREADPOOL_SIZE</code> lớn hơn số vCPU thật của container (trên VPS 2&ndash;4 vCPU như <code>cuongthai.com</code>, giữ <code>UV_THREADPOOL_SIZE=4</code> tránh bão chuyển ngữ cảnh CPU). Với việc nặng thuần JS (rút chữ PDF lớn, nén ảnh, sắp xếp mảng to), hãy tách sang <code>node:worker_threads</code> thay vì làm nghẹt bể libuv.</li>
</ul>

<p><strong>Còn nếu đội bạn chạy Java / Spring Boot (rất hay gặp khi đi thực tập OJT ở FPT Software)?</strong> Lỗi mang hình dáng đối xứng như đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">Bài 7.4</a>: thay vì tắc một vòng lặp sự kiện, I/O chậm hoặc cấu hình pool lệch pha làm cạn luồng nền tảng của Tomcat hoặc gây nghẽn cổ chai giữa Tomcat và HikariCP. Dưới đây là mẫu cấu hình Spring Boot 3.x / Java 21 chuẩn để chỉnh từng núm một (đoạn này không chạy trong bài &mdash; cần runtime Spring Boot + JDK 21; hành vi đo cỡ thread pool tương đương đã chạy thật trên Node libuv ở Demo 2 phía trên):</p>
<pre><code class="language-yaml"><span class="tok-comment"># application.yml (Spring Boot 3.2+ / Java 21) — mỗi lượt đo chỉ chỉnh MỘT tham số!</span>
<span class="tok-comment"># Đoạn này không chạy trong bài — cần Spring Boot + JDK 21 (hành vi pool luồng đã đo ở Demo 2)</span>
server:
  tomcat:
    threads:
      max: 100              <span class="tok-comment"># Giới hạn luồng nền tảng khi chưa bật virtual threads; đo hàng đợi trước khi tăng</span>
    accept-count: 100       <span class="tok-comment"># Hàng đợi áp lực ngược (từ chối sớm thay vì để request treo 100 giây)</span>

spring:
  threads:
    virtual:
      enabled: true         <span class="tok-comment"># Virtual threads (Java 21): cực tốt khi chờ I/O nhiều, KHÔNG chữa được CSDL nghẽn CPU!</span>
  datasource:
    hikari:
      maximum-pool-size: 8  <span class="tok-comment"># Giữ DB pool nhỏ và đo thật (~2x vCPU + số đĩa); ĐỪNG đặt bằng 200 như Tomcat!</span>
      connection-timeout: 1500  <span class="tok-comment"># Cắt lỗi nhanh (ms) thay vì giấu nghẽn sau timeout mặc định 30 giây</span></code></pre>
<p>Điểm chung sống còn ở cả Node.js lẫn Spring Boot: <strong>virtual threads (hay libuv pool lớn) không thể làm một cơ sở dữ liệu PostgreSQL đang quá tải chạy nhanh hơn</strong>. Đó là lý do Tầng 1 &amp; 2 (SQL, chỉ mục và DB pool có giới hạn) luôn phải đi trước.</p>

<h3>4. Tầng 4 &amp; 5: Cache Redis, cache biên Cloudflare và bắt tại trận bẫy HOÀN TÁC (Demo 3)</h3>
<p>Ở 150 RPS, API <code>v4</code> của ta đã vượt mọi SLO rất nhẹ nhàng. Vậy sao còn cần Redis hay Cloudflare? Vì sáng ngày mở đăng ký phòng lab (hoặc đợt flash sale), lưu lượng không đứng yên ở mức thường &mdash; nó vọt gấp 2 tới 5 lần.</p>
<p>Demo 3 đẩy tải mô hình mở lên <strong>đỉnh 300 RPS</strong> trên API <code>v4</code>, bật một máy chủ <strong>Redis 8.2.2 thật</strong> qua <code>cong-cu/redis-tam.mjs</code> (lưu ý: bạn cần tệp <code>cong-cu/redis-tam.mjs</code> đã tự dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> để lệnh <code>import { batRedisTam }</code> không báo <code>Cannot find module</code>), và đặt một proxy mô phỏng điểm biên Cloudflare ngay trước API. Kịch bản đo <strong>sáu chặng tách biệt</strong>:</p>
<ol>
  <li><strong><code>v4-no-cache</code>:</strong> gọi thẳng API ở 300 RPS khi chưa có Redis lẫn CDN.</li>
  <li><strong><code>v5a-redis-cold</code>:</strong> bật khuôn cache-aside trên Redis có <strong>gom request trùng (singleflight coalescing)</strong> (nhiều request cùng trượt một khoá chỉ gọi CSDL đúng 1 lần) + xoá cache đúng phòng bị đặt <code>redis.del(&#39;roomflow:room:detail:&#39; + roomId)</code> trong <code>POST /api/v1/bookings</code>, đo ngay sau khi xoá trắng <code>FLUSHDB</code> (cache nguội!).</li>
  <li><strong><code>v5b-redis-warm</code>:</strong> cùng mã Redis đó nhưng đo sau khi làm ấm (cache ấm!).</li>
  <li><strong><code>v5x-br11(BAD)</code>:</strong> thử một &ldquo;mẹo tối ưu&rdquo; rất dễ bị cám dỗ &mdash; bật nén đồng bộ <code>zlib.brotliCompressSync</code> ở mức cao nhất <code>11</code> cho mọi phản hồi JSON động. Xem <code>EL_Lag</code> và p95 phản ứng thế nào và vì sao sổ cái ghi thẳng <strong><code>REVERT</code></strong>!</li>
  <li><strong><code>v6a-edge-strip</code>:</strong> đặt proxy biên phía trước và tái hiện đúng lỗi thật từng xảy ra trên <code>cuongthai.com</code> &mdash; nginx vô tình nuốt mất header <code>Cache-Control</code> từ backend, làm Cloudflare trả <code>cf-cache-status: DYNAMIC</code> 100% (0% gánh tải ở biên!).</li>
  <li><strong><code>v6b-edge-fixed</code>:</strong> giữ nguyên header <code>Cache-Control: public, max-age=0, s-maxage=15, stale-while-revalidate=30</code> CHỈ trên các tuyến đọc công khai (<code>list</code>, <code>search</code>), trong khi đóng dấu <code>private, no-cache</code> cho <code>detail</code> và <code>private, no-store</code> cho <code>write</code> cùng <code>login</code>.</li>
</ol>

<p>Trước khi chạy Demo 3, xem ranh giới chính sách cache để tốc độ không bao giờ đánh đổi bằng rò rỉ dữ liệu người dùng:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tuyến danh mục công khai: <code>GET /api/v1/rooms</code> &amp; <code>/search</code></div><div class="lz-nsub">Giống nhau với mọi người, chấp nhận cũ tối đa 15 giây &rarr; Redis TTL 15&ndash;20s + Cloudflare <code>public, max-age=0, s-maxage=15, stale-while-revalidate=30</code> &rarr; <code>cf-cache-status: HIT</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chi tiết phòng cần tươi: <code>GET /api/v1/rooms/:id</code></div><div class="lz-nsub">Cần thấy ngay sau khi đặt phòng &rarr; khoá Redis theo từng phòng (TTL 30s) bị xoá ngay theo đúng <code>roomId</code> khi <code>POST /api/v1/bookings</code>; header HTTP <code>private, no-cache</code> &rarr; Biên <code>BYPASS</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tuyến ghi &amp; Đăng nhập: <code>POST /bookings</code> &amp; <code>POST /auth/login</code></div><div class="lz-nsub">Dữ liệu riêng tư, chứa token hoặc biên nhận đặt phòng &rarr; TUYỆT ĐỐI không lưu vào cache phản hồi Redis hay CDN; khoá cứng <code>Cache-Control: private, no-store</code> &rarr; Biên <code>BYPASS</code>.</div></div></div>
</div>

<p>Chạy Demo 3 (đồng thời tổng hợp luôn kết quả Demo 1 &amp; Demo 2 thành sổ cái hoàn chỉnh <code>chay/perf-14-3-toi-uu/optimization-log.json</code>):</p>
<pre><code class="language-bash">node chay/perf-14-3-toi-uu/03-redis-edge-cache-and-ledger-v5-v6.mjs</code></pre>
<p>Đo trên máy soạn (<code>darwin arm64</code>, Node <code>v26.8.1</code>, Redis <code>8.2.2</code>), một lần chạy &mdash; số tuyệt đối trên máy bạn sẽ khác:</p>
<div class="out">=== DEMO 3: REDIS 8.2.2 + CLOUDFLARE EDGE CACHE + REVERT TRAP + FINAL LEDGER ===
Env: darwin arm64 | Node v26.8.1 | node:sqlite WAL | Redis 8.2.2
Workload: Peak registration stress @ 300 RPS (2000ms, 45/22/18/10/5, UV=4, Pool=4)

Stage             list    search  detail  write   login   Origin  DB_Q    RedisHit  EdgeHit  EL_Lag
v4-no-cache          1.4    10.3     0.6     1.1     7.2     600    1038        0%       0%    1.69
v5a-redis-cold       0.5     1.1     0.9     1.2    11.6     600     314     83.3%       0%     1.7
v5b-redis-warm       0.5     0.5     0.8     1.2    13.4     600     262       89%       0%     1.7
v5x-br11(BAD)        2.2     1.5     2.6     1.6       9     600     262       89%       0%    2.01
v6a-edge-strip       0.8     0.8       1     1.6      12     600     262       89%       0%    1.77
v6b-edge-fixed       0.2     0.3       1     1.3    11.3     205     262     51.3%    65.8%    1.62

--- EDGE HEADER &amp; SAFETY VERIFICATION (v6a vs v6b) ---
  v6a (nginx stripped Cache-Control): HIT=0 MISS=0 DYNAMIC=510 BYPASS=90 -&gt; 0% Edge offload!
  v6b (Cache-Control preserved)     : HIT=395 MISS=7 DYNAMIC=0 BYPASS=198 -&gt; origin cut 600 -&gt; 205 reqs!
  v5x-br11 (REVERTED experiment)    : EL_Lag jumped 1.7ms -&gt; 2.01ms | list p95 0.5ms -&gt; 2.2ms =&gt; REVERT!

Saved complete step-by-step ledger: chay/perf-14-3-toi-uu/optimization-log.json</div>

<p>Hãy nhìn kỹ bốn phát hiện cực đắt giá từ Demo 3:</p>
<ol>
  <li><strong>Redis cắt 74,8% lượng truy vấn CSDL ở đỉnh tải 300 RPS (<code>v4 &rarr; v5b</code>):</strong> nhờ Tầng 1 &amp; 2 đã có chỉ mục tốt nên trên laptop Apple Silicon rảnh tải, <code>v4-no-cache</code> vẫn trả nhanh (<code>list=1,4 ms</code>, <code>search=10,3 ms</code>), <em>nhưng vẫn dội thẳng <code>1.038</code> truy vấn SQL trong 2 giây xuống CSDL</em> &mdash; lưu lượng dễ làm bão hoà CPU trên VPS 2&ndash;4 vCPU vào giờ mở đăng ký. Thêm cache-aside Redis + singleflight cắt <strong>74,8%</strong> lượng truy vấn CSDL (<code>1.038 &rarr; 262</code>, tỉ lệ trúng <code>RedisHit=89%</code>), rút <code>search</code> p95 nhanh <strong>20,6 lần</strong> (<code>10,3 ms &rarr; 0,5 ms</code>) và <code>list</code> nhanh <strong>2,8 lần</strong> (<code>1,4 ms &rarr; 0,5 ms</code>), giữ biên dư dả cho các lệnh ghi!</li>
  <li><strong>Chênh lệch cache nguội vs ấm (<code>v5a</code> vs <code>v5b</code>):</strong> ngay sau <code>FLUSHDB</code>, <code>search</code> p95 là <code>1,1 ms</code> (<code>314</code> truy vấn CSDL, <code>RedisHit=83,3%</code>) so với <code>0,5 ms</code> khi ấm (<code>262</code> truy vấn, <code>RedisHit=89%</code>) &mdash; và hãy để ý: vì Tầng 1 &amp; 2 đã thêm chỉ mục tử tế từ trước, ngay cả lúc <strong>Redis khởi động lại trắng trơn thì mọi endpoint vẫn nằm xa dưới ngưỡng SLO</strong> thay vì kéo sập CSDL!</li>
  <li><strong>Bắt tại trận &ldquo;tối ưu&rdquo; gây hại (<code>v5x-br11</code>):</strong> bật nén đồng bộ Brotli mức 11 cho payload JSON nhỏ làm <code>list</code> chậm đi <strong>4,4 lần</strong> (<code>0,5 ms &rarr; 2,2 ms</code>), <code>search</code> chậm <strong>3 lần</strong> (<code>0,5 ms &rarr; 1,5 ms</code>), <code>detail</code> chậm <strong>3,25 lần</strong> (<code>0,8 ms &rarr; 2,6 ms</code>), đẩy <code>EL_Lag</code> từ <code>1,70 ms &rarr; 2,01 ms</code> và làm <code>ELU%</code> luồng chính vọt gần <strong>6 lần</strong> (<code>7,8% &rarr; 44,7%</code> trong <code>optimization-log.json</code>) mà chẳng tiết kiệm nổi bao nhiêu băng thông cho gói tin vài trăm byte. Nhờ đo từng thay đổi một, ta bắt ngay được lỗi và ghi <strong><code>REVERT</code></strong>!</li>
  <li><strong>Gánh tải tầng biên Cloudflare &amp; bẫy nginx nuốt header (<code>v6a</code> vs <code>v6b</code>):</strong> khi nginx nuốt mất <code>Cache-Control</code> (<code>v6a</code>), <code>510</code> request bị trả <code>DYNAMIC</code>, <code>HIT=0</code>, và máy chủ gốc (origin) vẫn hứng đủ <code>600</code> request (lại tốn thêm bước proxy: <code>list 0,5 &rarr; 0,8 ms</code>). Khi giữ nguyên header (<code>v6b</code>), tầng biên tự trả thẳng <code>395</code> request (<code>EdgeHit=65,8%</code>), cắt <strong>65,8%</strong> tải đổ về VPS gốc (<code>600 &rarr; 205 reqs</code>), kéo <code>list</code> xuống <code>0,2 ms</code>, <code>search</code> xuống <code>0,3 ms</code> và <code>ELU%</code> máy chủ gốc xuống <code>4,6%</code>, còn <code>198</code> request riêng tư/ghi/đăng nhập vẫn giữ nguyên <code>BYPASS</code>! Lưu ý thêm: tại sao <code>RedisHit</code> tụt từ <code>89%</code> xuống <code>51,3%</code> ở <code>v6b</code>? <em>Đó là dấu hiệu KHOẺ!</em> Biên Cloudflare đã hớt sạch những lượt trúng dễ nhất (<code>list</code> &amp; <code>search</code>), nên chỉ phần đuôi khó hơn (<code>detail</code> có xoá cache khi đặt phòng) mới đi tới Redis.</li>
</ol>

<div class="note-ct"><strong>Bài học xương máu của <code>cuongthai.com</code>:</strong> trên VPS đơn 6 GB RAM chạy sau Cloudflare và nginx, chính lỗi mô phỏng ở <code>v6a</code> đã xảy ra ngoài đời thật &mdash; nginx nuốt mất header <code>Cache-Control</code> mà Next.js phát ra, âm thầm tắt cache biên cho tới khi soi bằng <code>curl -I</code>. Đừng bao giờ đọc tệp cấu hình rồi tin; sau mỗi lần deploy luôn kiểm chứng header thật trên đường dây (<code>cf-cache-status</code> và <code>cache-control</code>)!</div>

<p>Dưới đây là cấu hình nginx chuẩn và lệnh kiểm chứng Cloudflare thật (đoạn này không chạy trong bài &mdash; cần nginx và tên miền thật đi qua Cloudflare; hành vi giữ header và bộ đếm <code>cf-cache-status</code> tương đương đã chạy thật ở Demo 3 phía trên):</p>
<pre><code class="language-nginx"><span class="tok-comment"># Khối upstream nginx: KHÔNG nuốt hay ghi đè Cache-Control do Express / Next.js phát ra!</span>
<span class="tok-comment"># Đoạn này không chạy trong bài — cần nginx thật (hành vi đã mô phỏng ở Demo 3 v6a vs v6b)</span>
location /api/v1/ {
    proxy_pass http://roomflow_backend;
    proxy_http_version 1.1;
    proxy_set_header Connection &quot;&quot;;
    <span class="tok-comment"># Tránh đặt &quot;add_header Cache-Control ...&quot; bao trùm làm đè mất header riêng từng route</span>
    proxy_pass_header Cache-Control;
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># Luôn kiểm header Cloudflare thật từ bên ngoài (KHÔNG đoán từ tệp cấu hình!)</span>
<span class="tok-comment"># Đoạn này không chạy trong bài — cần tên miền staging đi qua Cloudflare</span>
<span class="tok-comment"># VÀ một Cache Rule cho /api/v1/rooms* là &quot;Eligible for cache&quot; (Bài 9.3): thiếu nó,</span>
<span class="tok-comment"># Cloudflare luôn trả DYNAMIC với JSON dù Cache-Control có đúng đến đâu.</span>
curl -sI &quot;https://staging.example.com/api/v1/rooms?page=1&amp;limit=12&quot; | grep -iE &quot;^(HTTP|cache-control|cf-cache-status|age)&quot;
<span class="tok-comment"># Lượt 1 kỳ vọng: cf-cache-status: MISS | Cache-Control: public, max-age=0, s-maxage=15, stale-while-revalidate=30</span>
<span class="tok-comment"># Lượt 2 kỳ vọng: cf-cache-status: HIT  | age: 3</span>

curl -sI -X POST &quot;https://staging.example.com/api/v1/auth/login&quot; | grep -iE &quot;^(HTTP|cache-control|cf-cache-status)&quot;
<span class="tok-comment"># LUÔN kỳ vọng  : cf-cache-status: BYPASS (hoặc DYNAMIC) | Cache-Control: private, no-store</span></code></pre>

<h3>5. Đo lại sau mỗi thay đổi và giữ nhật ký tối ưu kiểm chứng được</h3>
<p>Nếu bạn không chỉ ra được cho tech lead thấy <em>vì sao</em> từng dòng thay đổi xứng đáng nằm lại trong codebase &mdash; cùng những ý tưởng bạn đã thử và loại bỏ &mdash; bạn không có hồ sơ kỹ thuật mà chỉ có chuyện kể bằng miệng. Mỗi bước chạy trong dự án cuối khoá đều ghi nối vào sổ cái JSON có cấu trúc (<code>chay/perf-14-3-toi-uu/optimization-log.json</code>, đồng thời tóm tắt thành bảng Markdown dễ đọc trong <code>perf-log.md</code>) với <strong>7 trường bắt buộc</strong> ánh xạ 1-đối-1 vào từng khoá JSON: <strong>(1) Mã bước / Commit SHA</strong> (<code>step</code> + <code>commitSha</code> &mdash; Demo 3 ghi nhãn cục bộ như <code>local-demo-v4b</code>; trên repo dự án thật bạn thay bằng mã <code>git rev-parse --short HEAD</code>), <strong>(2) Đòn bẩy duy nhất đã đổi</strong> (<code>lever</code>), <strong>(3) Hồ sơ tải</strong> (<code>workload</code>), <strong>(4) Trước/Sau p95 &amp; Bão hoà</strong> (p95 từng endpoint + <code>err</code>/<code>dropped</code> + đối tượng <code>saturation</code> gồm <code>poolPeakQ</code>, <code>poolWaitP95Ms</code>, <code>eluPct</code>, <code>elLagP95Ms</code>, <code>rssMb</code>), <strong>(5) Đánh đổi / Chi phí</strong> (<code>tradeoff</code>), <strong>(6) Phán quyết</strong> (<code>decision</code>: <code>BASELINE</code> / <code>BEFORE</code> / <code>KEEP</code> / <code>REVERT</code> / <code>BENCHMARK</code>) và <strong>(7) Tệp bằng chứng</strong> (<code>evidenceFile</code>).</p>

<p>Một bản ghi đầy đủ trong <code>chay/perf-14-3-toi-uu/optimization-log.json</code> trông như sau (đúng cấu trúc Demo 3 tự sinh):</p>
<pre><code class="language-json">{
  &quot;step&quot;: &quot;v4b-async(uv=4)&quot;,
  &quot;commitSha&quot;: &quot;local-demo-v4b&quot;,
  &quot;lever&quot;: &quot;Async crypto.pbkdf2 with UV_THREADPOOL_SIZE=4 (default)&quot;,
  &quot;workload&quot;: &quot;240 RPS (15% login burst)&quot;,
  &quot;listP95Ms&quot;: 1.8,
  &quot;searchP95Ms&quot;: 11,
  &quot;detailP95Ms&quot;: 0.9,
  &quot;writeP95Ms&quot;: 1.3,
  &quot;loginP95Ms&quot;: 16.6,
  &quot;dropped&quot;: 0,
  &quot;elLagP95Ms&quot;: 1.62,
  &quot;saturation&quot;: { &quot;uvThreadpoolSize&quot;: 4, &quot;eluPct&quot;: 8.7, &quot;elLagP95Ms&quot;: 1.62, &quot;elLagMaxMs&quot;: 5.19 },
  &quot;tradeoff&quot;: &quot;Zero functional cost; matches 2-4 vCPU VPS budget while cutting detail p95 87.8x&quot;,
  &quot;decision&quot;: &quot;KEEP&quot;,
  &quot;evidenceFile&quot;: &quot;chay/perf-14-3-toi-uu/02-event-loop-and-threadpool-v4.txt&quot;
}</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1</span><span class="lz-t">Lượt đo hợp lệ?</span><span class="lz-d">Kiểm <code>dropped == 0</code> (và soát <code>err</code>), cùng dữ liệu, cùng RPS/tỉ lệ, đã bỏ warm-up. Lượt lỗi &rarr; huỷ và đo lại.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2</span><span class="lz-t">Mục tiêu có giảm?</span><span class="lz-d">p95 tuyến mục tiêu hoặc tài nguyên nghẽn có giảm vượt mức nhiễu (&gt;10&ndash;15%)? Không &rarr; <code>REVERT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3</span><span class="lz-t">Có tác dụng phụ?</span><span class="lz-d">Soi tuyến khác, tỉ lệ lỗi, RAM (RSS), tốc độ ghi CSDL và an toàn dữ liệu riêng tư. Hỏng SLO &rarr; <code>REVERT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4</span><span class="lz-t">Chốt &amp; ghi sổ</span><span class="lz-d">Lưu đủ 7 trường vào <code>optimization-log.json</code>; gắn mã commit SHA làm nền cho bước tối ưu tiếp theo.</span></div>
</div>

<p>Dưới đây là sổ cái tổng hợp toàn bộ hành trình từ ba demo chạy thật của ta (mọi con số và phán quyết khớp nguyên văn với <code>chay/perf-14-3-toi-uu/optimization-log.json</code> và <code>01-*.txt</code> / <code>02-*.txt</code> / <code>03-*.txt</code>):</p>
<table>
  <thead>
    <tr><th>Bước</th><th>Một thay đổi duy nhất</th><th>Hồ sơ tải</th><th>Trước &rarr; Sau (p95 / Tài nguyên)</th><th>Đánh đổi / Chi phí</th><th>Phán quyết</th></tr>
  </thead>
  <tbody>
    <tr><td><code>v0</code></td><td>Mốc gốc chưa tối ưu</td><td>150 RPS (5 tuyến)</td><td><code>list=1.044,8 ms</code>, <code>search=122,7 ms</code>, <code>DB_ms=10.543,6</code>, <code>PeakQ=73</code> (<code>Err=0, Drop=0</code>)</td><td>1/5 đạt SLO</td><td><strong>BASELINE</strong></td></tr>
    <tr><td><code>v1</code></td><td>Sửa N+1 (<code>1+12 &rarr; 2</code> SQL)</td><td>150 RPS (5 tuyến)</td><td><code>Queries 2.004 &rarr; 519</code> (<code>6,68 &rarr; 1,73/req</code>, <code>Err=0, Drop=0</code>); <code>list 1.044,8 &rarr; 1.466,2 ms</code></td><td>Mỗi lượt gọi vẫn quét toàn bảng một lần tới <code>v2</code>; p95 của <code>list</code> ở lượt này là nhiễu hàng đợi (đo lại lúc máy rảnh: <code>~54 &rarr; 11 ms</code>)</td><td><strong>KEEP</strong></td></tr>
    <tr><td><code>v2</code></td><td>Thêm 3 B-tree + 1 FTS index</td><td>150 RPS (5 tuyến)</td><td><code>DB_ms 12.302,1 &rarr; 837,0</code>; <code>list 1.466,2 &rarr; 2,1 ms</code>; <code>search 905,5 &rarr; 14,9 ms</code>; <code>PeakQ=0</code></td><td>Tốn nhẹ đĩa/ghi; 5/5 ĐẠT SLO</td><td><strong>KEEP</strong></td></tr>
    <tr><td><code>v3-p24</code></td><td>Tăng DB pool <code>4 &rarr; 24</code></td><td>150 RPS (5 tuyến)</td><td><code>RSS 121,8 &rarr; 318,1 MB</code> (<code>2,6&times;</code>); <code>list 2,1 &rarr; 1,9 ms</code>, <code>search 14,9 &rarr; 15,1 ms</code></td><td>+196 MB RAM mà p95 không cải thiện</td><td><strong>REVERT</strong></td></tr>
    <tr><td><code>v4b</code></td><td><code>pbkdf2Sync &rarr; pbkdf2</code> async (<code>UV=4</code>)</td><td>240 RPS (15% login)</td><td><code>detail 79 &rarr; 0,9 ms</code>; <code>ELU 64,7% &rarr; 8,7%</code>; <code>EL_Lag 15,08 &rarr; 1,62 ms</code></td><td>Không mất tính năng; vừa 2&ndash;4 vCPU</td><td><strong>KEEP</strong></td></tr>
    <tr><td><code>v5b</code></td><td>Cache Redis + singleflight</td><td>300 RPS đỉnh tải</td><td><code>DB_Q 1.038 &rarr; 262</code> (-74,8%); <code>search 10,3 &rarr; 0,5 ms</code>; <code>list 1,4 &rarr; 0,5 ms</code></td><td>Trễ tươi 15&ndash;20s; thêm dịch vụ Redis</td><td><strong>KEEP</strong></td></tr>
    <tr><td><code>v5x</code></td><td>Brotli đồng bộ mức 11 cho JSON</td><td>300 RPS đỉnh tải</td><td><code>list 0,5 &rarr; 2,2 ms</code> (<code>4,4&times;</code>); <code>EL_Lag 1,70 &rarr; 2,01 ms</code>; <code>ELU 7,8% &rarr; 44,7%</code></td><td>Đốt CPU luồng chính cho gói tin nhỏ</td><td><strong>REVERT</strong></td></tr>
    <tr><td><code>v6a</code></td><td>Proxy biên bị nuốt header</td><td>300 RPS đỉnh tải</td><td><code>cf-cache-status: DYNAMIC=510</code>, <code>HIT=0</code>, <code>Origin=600</code></td><td>0% gánh tải (lỗi cấu hình!)</td><td><strong>REVERT</strong></td></tr>
    <tr><td><code>v6b</code></td><td>Giữ header biên <code>s-maxage=15</code></td><td>300 RPS đỉnh tải</td><td><code>Origin 600 &rarr; 205 reqs</code> (-65,8%); <code>list 0,2 ms</code>; <code>search 0,3 ms</code>; <code>EdgeHit=65,8%</code></td><td>Phải soát chặt tuyến public/private</td><td><strong>KEEP</strong></td></tr>
  </tbody>
</table>
<p>Sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>, bạn sẽ biến chính tệp <code>optimization-log.json</code> này thành báo cáo trước&ndash;sau gửi tech lead, bài toán ước lượng dung lượng mùa cao điểm và chốt chặn CI tự động.</p>

<h3>6. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>
<h4>Ba tình huống &ldquo;Nếu&hellip; thì sao?&rdquo; hay gặp khi đi làm</h4>
<ul>
  <li><strong>Nếu thêm 4 chỉ mục làm chậm lệnh ghi <code>POST /api/v1/bookings</code> thì sao?</strong> Mọi chỉ mục B-tree hay GIN đều phải được cập nhật khi có lệnh <code>INSERT</code>. Đó là lý do ta luôn đo <em>kịch bản trộn đọc + ghi</em> (10% ghi ở Demo 1 &amp; 3), không bao giờ chỉ đo đọc. Ở đây, lệnh ghi thậm chí nhanh vọt từ <code>2.425,3 ms &rarr; 1,4 ms</code> vì bước kiểm tra trùng lịch (<code>SELECT count(*) WHERE room_id=? AND slot_date=?</code>) đổi từ quét 100.000 dòng sang tra chỉ mục, lợi ích lớn hơn rất nhiều so với chi phí chèn thêm một nút cây B-tree. Riêng với bảng ghi cực nặng (như log cảm biến IoT), hãy giữ ít chỉ mục nhất có thể và đo riêng thông lượng ghi trước khi giữ từng chỉ mục.</li>
  <li><strong>Nếu sửa đúng mà con số chính lại đi sai hướng (như <code>v1</code> ở Demo 1) thì sao?</strong> Nhìn lại <code>v1</code> ở Demo 1: sửa N+1 một mình đã cắt gọn số truy vấn 3,86 lần (<code>2.004 &rarr; 519</code> với <code>Err=0, Drop=0</code>), nhưng <code>list</code> p95 ở lượt đã ghi lại tăng (<code>1.044,8 ms &rarr; 1.466,2 ms</code>) trong lúc hàng đợi của pool đang tràn; bốn lượt đo lại khi máy rảnh hơn cho kết quả ngược lại (<code>~54 &rarr; 11 ms</code>). Nếu thấy p95 của <code>v1</code> tăng rồi hoảng hốt hoàn tác thì bạn lại đánh mất nền tảng đúng! Luôn nhìn đồng thời <strong>cả</strong> độ trễ đầu ra <em>lẫn</em> bộ đếm nguyên nhân (<code>Queries: 2.004 &rarr; 519</code>), và đo lặp ít nhất ba lần trên máy rảnh, trước khi phán quyết.</li>
  <li><strong>Nếu Redis sập giữa giờ cao điểm sau khi bản <code>v5b</code> lên production thì sao?</strong> Nếu lớp cache ném lỗi không bắt khi mất kết nối Redis, một &ldquo;tối ưu hiệu năng&rdquo; bỗng biến thành điểm chết đơn lẻ (single point of failure)! Luôn đặt timeout ngắn cho Redis (<code>maxRetriesPerRequest: 1&ndash;2</code>) và rơi mềm (fail-open) về PostgreSQL &mdash; và giờ bạn thấy rõ vì sao Tầng 1 &amp; 2 phải làm trước: nhờ chỉ mục đã nhanh, PostgreSQL vẫn gồng được lưu lượng đọc trong lúc chờ Redis lên lại (bạn đã học các mẫu thiết kế chịu hỏng này ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>).</li>
</ul>

<h4>Sự cố thật và bài học đã kiểm chứng nguồn</h4>
<ul>
  <li><strong>Discord (03/2023):</strong> trong bài kỹ thuật chính thức <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">How Discord Stores Trillions of Messages</a>, đội ngũ chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB và viết lớp dịch vụ dữ liệu bằng Rust có cơ chế <strong>gom request trùng (request coalescing)</strong> &mdash; chính là mẫu <code>inflightCache</code> (singleflight) trong Demo 3 giúp nhiều lượt đọc trùng chỉ chạm kho dữ liệu 1 lần. Nhờ đo sát độ trễ đuôi qua từng thay đổi, họ kéo p99 đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code>.</li>
  <li><strong>Cloudflare (18/11/2025):</strong> theo báo cáo sự cố chính thức (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">18 November 2025 outage</a>), một thay đổi quyền truy cập CSDL ClickHouse khiến tệp tính năng Bot Management sinh dòng trùng và phình vượt giới hạn 200 feature định sẵn trong proxy FL2 (Rust), gây lỗi 5xx diện rộng. Bài học cho quy trình tối ưu từng bước: coi <em>mọi</em> thay đổi cấu hình hay truy vấn ngang hàng với code ứng dụng &mdash; kiểm chứng riêng, có công tắc tắt và không bao giờ gộp nhiều thay đổi rủi ro trong cùng một lượt phát hành.</li>
  <li><strong>AWS us-east-1 (07/12/2021):</strong> theo tổng kết sự cố của AWS (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">Summary of the AWS Service Event</a>), một thao tác tự động mở rộng dung lượng lại kích hoạt hành vi bất thường từ lượng lớn client làm nghẽn thiết bị mạng giữa hai vùng mạng. Bài học: ngay cả núm &ldquo;tăng dung lượng&rdquo; đầy thiện chí (như tăng pool lên <code>24</code> ở Demo 1) cũng có thể gây bão hoà thứ cấp ở tầng dưới nếu không đo kiểm chứng.</li>
</ul>

<h4>Góc kẻ xấu: lợi dụng chính những lớp tối ưu của bạn</h4>
<p>Mỗi lớp tối ưu bạn gắn thêm đều mở ra một bề mặt tấn công mới nếu cấu hình ẩu:</p>
<ul>
  <li><strong>Lừa đảo bộ đệm &amp; rò rỉ dữ liệu cá nhân ở tầng biên (Web Cache Deception / PII Leakage):</strong> nếu lập trình viên lỡ gắn <code>Cache-Control: public, s-maxage=60</code> cho một tuyến có đăng nhập (như <code>/api/v1/bookings/me</code> hay hồ sơ cá nhân), phản hồi riêng của sinh viên đầu tiên sẽ bị lưu tại điểm biên Cloudflare rồi phát thẳng cho mọi sinh viên khác bấm vào đường dẫn đó! <strong>Cách phòng:</strong> mặc định an toàn mọi phản hồi là <code>private, no-store</code> (đúng như hàm <code>send()</code> trong Demo 3), chỉ mở ngoại lệ <code>public, s-maxage=...</code> cho danh mục hoàn toàn công khai, và viết test tự động khẳng định các tuyến cần xác thực không bao giờ trả <code>public</code>.</li>
  <li><strong>Tấn công xuyên cache (Cache-Busting DoS):</strong> kẻ xấu thấy <code>GET /api/v1/rooms/search?q=gpu</code> đang trúng cache Redis/Cloudflare, liền bắn hàng loạt chuỗi ngẫu nhiên <code>?q=rand0001</code>, <code>?q=rand0002</code>&hellip; ép trượt cache 100% đâm thẳng vào PostgreSQL (đồng thời nhồi đầy RAM Redis bằng khoá dùng một lần!). <strong>Cách phòng:</strong> nhờ Tầng 1 đã có chỉ mục GIN/FTS nên mỗi cú trượt cache đều nhẹ; kết hợp chính sách đẩy khoá Redis <code>maxmemory-policy allkeys-lru</code>, kiểm chuẩn đầu vào chặt và giới hạn tốc độ (bạn sẽ học kỹ phòng thủ tầng biên ở <a href="/courses/ddos-protection">DDoS Protection</a>, và đã học giới hạn tần suất API ở <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>).</li>
  <li><strong>Bỏ đói bể luồng đăng nhập (Thread-Pool Starvation):</strong> dù đã chuyển <code>pbkdf2</code> sang bất đồng bộ để bảo vệ event loop, kẻ xấu vẫn có thể spam <code>POST /api/v1/auth/login</code> sai mật khẩu liên tục để lấp kín <code>UV_THREADPOOL_SIZE</code> hoặc bể luồng Tomcat. <strong>Cách phòng:</strong> gắn giới hạn số lần thử theo IP và theo tài khoản <em>trước khi</em> gọi hàm băm mật khẩu tốn CPU.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Gắn <code>Cache-Control: public</code> lên tuyến dữ liệu cá nhân chỉ để khoe tỉ lệ trúng CDN cao.</strong> Đuổi theo con số <code>EdgeHit = 95%</code> bằng cách cache cả các route đọc header <code>Authorization</code> hay cookie phiên là con đường ngắn nhất dẫn tới sự cố lộ dữ liệu người dùng. Trên <code>cuongthai.com</code> và RoomFlow, bất kỳ phản hồi nào phụ thuộc vào &ldquo;ai đang đăng nhập&rdquo; đều phải giữ <code>private, no-store</code> (hoặc <code>private, no-cache</code> kèm ETag theo từng user); đừng bao giờ bán rẻ quyền riêng tư để đổi lấy 3 mili-giây.</p></div>

<h3>7. Ở công ty làm thế nào</h3>
<p>Trong các đội ngũ kỹ sư production (như dự án khách hàng doanh nghiệp ở FPT Software hay các công ty sản phẩm lớn), tối ưu từng bước là một quy trình làm việc có kỷ luật thay vì màn &ldquo;anh hùng cá nhân&rdquo;:</p>
<ul>
  <li><strong>Mỗi PR gắn với đúng một giả thuyết tối ưu:</strong> từng pull request nối tới mã vé nút thắt (vd <code>PERF-1403: Sửa N+1 ở GET /api/v1/rooms</code>), đính kèm bảng số đo trước&ndash;sau trên staging, và hoàn tác sạch sẽ bằng đúng một lệnh <code>git revert</code> nếu chỉ số production lệch quỹ đạo.</li>
  <li><strong>Bật từng phần bằng feature flag &amp; canary:</strong> lớp cache mới, cỡ pool mới hay cấu hình thread pool đi qua biến môi trường trên 1 bản sao canary (hoặc 5&ndash;10% lưu lượng), theo dõi song song p95, tỉ lệ lỗi, RAM (RSS) và CPU CSDL trên Grafana rồi mới mở toàn cụm.</li>
  <li><strong>Ghi sổ cả các thí nghiệm bị bác bỏ:</strong> đội chuyên nghiệp luôn giữ lại các dòng <code>REVERT</code> (như <code>v3-pool-24</code> và <code>v5x-br11</code> của ta) trong sổ cái hiệu năng chung để 6 tháng sau đồng đội mới không tốn hai ngày thử lại đúng ý tưởng thất bại đó.</li>
  <li><strong>Migration CSDL không gián đoạn:</strong> lệnh thêm chỉ mục luôn đi qua tệp migration được duyệt kỹ, dùng <code>CREATE INDEX CONCURRENTLY</code> kèm chốt <code>SET lock_timeout = &#39;3s&#39;</code> vào khung giờ thấp điểm, tuyệt đối không gõ tay trực tiếp vào tab <code>psql</code> production.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Em tìm ra ba lỗi trên một API chậm: truy vấn N+1, thiếu index và chưa có Redis cache. Em có sửa luôn cả ba một lượt cho nhanh không?&rdquo;</strong>
    <p><em>Câu trả lời mẫu:</em> Không &mdash; em sửa và đo lại từng thay đổi một, đi từ tầng CSDL (sửa N+1 &rarr; thêm index &rarr; chỉnh cỡ pool) trước khi tính tới Redis. Gộp cả ba vào một lần đo sẽ không biết thay đổi nào thật sự mang lại hiệu quả, dễ bỏ sót thay đổi phụ gây hại về bộ nhớ hoặc độ trễ, và có thể gánh thêm độ phức tạp của Redis dù sửa SQL thôi đã vượt SLO.</p>
    <p><em>Câu đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Sao không gắn Redis trước vì bọc cache quanh controller nhanh hơn sửa SQL?&rdquo; &rarr; Vì Redis chỉ che truy vấn chậm; lúc cache nguội sau khi khởi động lại, hết TTL hoặc gặp truy vấn không trùng khoá, toàn bộ tải đập thẳng xuống câu SQL chậm và hạ gục CSDL.</p>
    <p><em>Lỗi hay gặp:</em> Trả lời &ldquo;Em sửa hết trong một nhánh cho kịp sprint và đỡ tốn công QA test nhiều lần.&rdquo;</p>
  </li>
  <li><strong>[Junior / 1&ndash;2 năm] &ldquo;Sau khi sửa xong SQL chậm, đội tăng connection pool từ 4 lên 24 mà p95 lại chậm đi. Giải thích tại sao?&rdquo;</strong>
    <p><em>Câu trả lời mẫu:</em> Tăng số kết nối không làm máy chủ mọc thêm nhân CPU hay tốc độ đĩa. Quá ngưỡng bão hoà (~<code>2 &times; số vCPU</code> với tải nặng CPU), mở thêm kết nối đồng thời chỉ làm tăng chuyển ngữ cảnh, tranh chấp khoá và tốn thêm RAM (mỗi backend PostgreSQL ngốn bộ nhớ riêng), khiến thời gian thực thi mỗi câu truy vấn phình lên và kéo xấu p95. Cách đúng là quét cỡ pool dưới tải và chọn cỡ nhỏ nhất đạt 0 hàng đợi.</p>
    <p><em>Câu đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Nếu chạy 10 bản sao API trên Kubernetes thì tính sao?&rdquo; &rarr; Lấy <code>số pod &times; pool mỗi pod</code> so với <code>max_connections</code> của PostgreSQL; nếu vượt ngân sách thì thu nhỏ pool từng pod hoặc đặt PgBouncer ở chế độ transaction đứng trước.</p>
    <p><em>Lỗi hay gặp:</em> Tưởng &ldquo;pool càng to thông lượng càng cao&rdquo; hoặc đặt cỡ DB pool bằng đúng 200 luồng HTTP của Tomcat.</p>
  </li>
  <li><strong>[Mid / 2&ndash;3 năm] &ldquo;Vì sao chỉ 5% lưu lượng vào <code>POST /login</code> lại làm một tuyến hoàn toàn không liên quan như <code>GET /rooms/:id</code> vỡ SLO 50 ms trên Node.js?&rdquo;</strong>
    <p><em>Câu trả lời mẫu:</em> Nếu <code>/login</code> gọi hàm băm CPU đồng bộ như <code>pbkdf2Sync</code> hay <code>bcrypt.hashSync</code>, nó khoá chặt luồng event loop duy nhất của Node.js. Suốt 15&ndash;40 ms luồng bị khoá, các callback I/O đã trả về từ CSDL cho <code>GET /rooms/:id</code> phải đứng xếp hàng chờ, kéo phồng p95 của cả tuyến đọc. Cách sửa là đổi sang <code>crypto.pbkdf2</code> bất đồng bộ (chạy trên libuv thread pool) hoặc <code>worker_threads</code>, rồi kiểm chứng <code>ELU%</code> và <code>event_loop_lag_p95</code> giảm hẳn.</p>
    <p><em>Câu đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Bật Java 21 virtual threads trong Spring Boot có chữa được lỗi nghẽn CPU giống vậy không?&rdquo; &rarr; Virtual threads giải quyết việc cạn luồng nền tảng khi <em>chờ I/O</em>, không tạo thêm nhân CPU; việc băm mật khẩu nặng CPU vẫn ăn hết nhân thực và vẫn cần rate limit hoặc tách tài nguyên.</p>
    <p><em>Lỗi hay gặp:</em> Nghĩ rằng tác vụ CPU nặng ở route nào thì chỉ làm chậm riêng route đó.</p>
  </li>
  <li><strong>[Senior / 3+ năm] &ldquo;Bạn bật cache Cloudflare cho một tuyến API công khai nhưng RPS về server gốc không hề giảm. Bạn điều tra thế nào và phòng lộ dữ liệu riêng tư ra sao?&rdquo;</strong>
    <p><em>Câu trả lời mẫu:</em> Trước tiên dùng <code>curl -sI</code> đọc thẳng header trả về: kiểm <code>cf-cache-status</code> và <code>cache-control</code>. Nếu thấy <code>DYNAMIC</code>, nguyên nhân thường là Cache Rule trên Cloudflare chưa khớp đuôi JSON hoặc reverse proxy ở giữa (như nginx) đã nuốt/ghi đè <code>Cache-Control</code>. Để chống lộ dữ liệu, đặt mặc định an toàn <code>private, no-store</code> trong hàm gửi phản hồi chung, chỉ bật <code>public, s-maxage=...</code> có chủ đích cho tuyến danh mục công khai và viết test CI kiểm tra header các tuyến xác thực.</p>
    <p><em>Câu đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Sau khi Cloudflare Edge chạy ổn thì tỉ lệ trúng Redis tụt từ 89% xuống 51% &mdash; có phải Redis bị lỗi không?&rdquo; &rarr; Không, đó là dấu hiệu tốt! Lớp biên đã gánh hộ phần lớn lượt trúng công khai dễ nhất (<code>list</code>/<code>search</code>), nên phần còn lại đi qua Redis có tỉ trọng tuyến biến động cao hơn (<code>detail</code> bị xoá cache khi có người đặt phòng); hãy nhìn tổng truy vấn CSDL và RPS vào server gốc thay vì nhìn tỉ lệ trúng Redis đứng một mình.</p>
    <p><em>Lỗi hay gặp:</em> Hoảng lên khi thấy Redis hit ratio giảm sau khi gắn CDN, hoặc bật bừa quy tắc &ldquo;Cache Everything&rdquo; cho cả đường dẫn <code>/api/*</code>.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ chuỗi 3 demo trên máy bạn:</strong> đảm bảo đã có tệp <code>cong-cu/redis-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, rồi chạy lần lượt <code>01-db-step-by-step-v0-to-v3.mjs</code>, <code>02-event-loop-and-threadpool-v4.mjs</code> và <code>03-redis-edge-cache-and-ledger-v5-v6.mjs</code> trong <code>chay/perf-14-3-toi-uu/</code>. Mở tệp <code>chay/perf-14-3-toi-uu/optimization-log.json</code> vừa sinh ra để đọc toàn bộ sổ cái.</li>
  <li><strong>Thử đợt bùng đăng nhập nặng hơn ở Demo 2:</strong> tạm sửa biến <code>PBKDF2_ITERS</code> trong <code>chay/perf-14-3-toi-uu/02-event-loop-and-threadpool-v4.mjs</code> từ <code>120000</code> lên <code>200000</code>, chạy lại Demo 2 và ghi nhận <code>detail</code> p95 ở <code>v3-sync</code> tệ đi bao nhiêu so với <code>v4b-async(uv=4)</code> và <code>v4c-async(uv=8)</code>. Nhớ trả lại <code>120000</code> sau khi xong.</li>
  <li><strong>Thử tải đỉnh cao hơn ở Demo 3:</strong> tạm tăng <code>TARGET_RPS</code> trong <code>chay/perf-14-3-toi-uu/03-redis-edge-cache-and-ledger-v5-v6.mjs</code> từ <code>300</code> lên <code>400</code>, chạy thử một lượt và kiểm tra xem <code>v6b-edge-fixed</code> có tiếp tục cắt ~65% <code>originReqs</code> trong khi giữ mọi endpoint dưới SLO không. Trả lại <code>300</code> sau khi thử.</li>
  <li><strong>Cập nhật <code>perf-log.md</code> cho dự án cuối khoá:</strong> chép bảng số đo <code>v0 &rarr; v6b</code> trên máy bạn (nhớ giữ đủ ít nhất hai dòng <code>REVERT</code>: <code>v3-pool-24</code> và <code>v5x-br11</code>) vào nhật ký dự án để chuẩn bị dựng báo cáo cuối cùng và chốt chặn CI ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba script kết thúc với mã thoát <code>0</code> cùng <code>dropped = 0</code> và <code>err = 0</code> trên mọi chặng (<code>v0</code> tới <code>v6b</code>), tệp <code>chay/perf-14-3-toi-uu/optimization-log.json</code> có đủ 7 trường bắt buộc (gồm <code>commitSha</code>, <code>lever</code>, <code>saturation</code>, <code>tradeoff</code>, <code>evidenceFile</code>) với cả quyết định <code>KEEP</code> lẫn <code>REVERT</code>, và <code>perf-log.md</code> ghi rõ chuỗi trước&ndash;sau trên cả 5 endpoint.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">One-change-at-a-time (Tối ưu từng thay đổi một)</span><span class="v">Kỷ luật chỉ áp dụng và đo lại đúng một thay đổi cô lập mỗi lượt chạy để quy kết rõ nguyên nhân và hoàn tác an toàn.</span></div>
  <div class="kv"><span class="k">Optimisation ledger (Sổ cái tối ưu)</span><span class="v">Nhật ký ghi theo thứ tự thời gian (mã commit, đòn bẩy đã đổi, hồ sơ tải, số đo trước/sau, đánh đổi và phán quyết KEEP/REVERT).</span></div>
  <div class="kv"><span class="k">Pool thrashing (Tranh chấp bể kết nối quá khổ)</span><span class="v">Hiện tượng hiệu năng tụt ngược khi đặt cỡ connection pool quá lớn, gây giành CPU/khoá và phình RAM.</span></div>
  <div class="kv"><span class="k">Event loop blast radius (Bán kính ảnh hưởng event loop)</span><span class="v">Khi code CPU đồng bộ ở một tuyến Node.js khoá luồng chính và kéo chậm độ trễ đuôi của các tuyến hoàn toàn không liên quan.</span></div>
  <div class="kv"><span class="k">Request coalescing / Singleflight (Gom request trùng)</span><span class="v">Cho nhiều lượt trượt cache đồng thời cùng chờ một lời gọi CSDL duy nhất để chống giẫm đạp bộ đệm.</span></div>
  <div class="kv"><span class="k">Targeted invalidation (Xoá cache có mục tiêu)</span><span class="v">Chỉ xoá đúng khoá bị ảnh hưởng bởi lệnh ghi (vd <code>room:detail:&lt;id&gt;</code>) thay vì xoá sạch toàn bộ bộ đệm.</span></div>
  <div class="kv"><span class="k">Edge offload ratio (Tỉ lệ gánh tải tầng biên)</span><span class="v">Phần trăm request được điểm biên CDN trả trực tiếp (<code>cf-cache-status: HIT</code>) mà không chạm vào VPS gốc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giữ trọn Luật vàng: <strong>một thay đổi, một phép đo trên cùng hồ sơ tải, một phán quyết KEEP/REVERT</strong> ghi rõ vào sổ cái tối ưu.</li>
  <li>Tối ưu từ đáy lên ngọn: sửa N+1 (<code>2.004 &rarr; 519</code> truy vấn với <code>Err=0, Drop=0</code>) và thêm chỉ mục có mục tiêu trước (giảm <code>14,7 lần</code> tổng thời gian CSDL ở Demo 1) để mọi cú trượt cache không thể hạ gục CSDL.</li>
  <li>Chọn cỡ connection pool bằng phép đo <em>sau khi</em> SQL đã nhanh &mdash; tăng pool lên 24 làm phình RAM <code>2,6 lần</code> (<code>121,8 &rarr; 318,1 MB</code>) mà không mang lại lợi ích p95, đồng thời tạo nguy cơ cạn kết nối/tranh chấp khi tải tăng.</li>
  <li>Loại bỏ tác vụ CPU đồng bộ (<code>pbkdf2Sync &rarr; pbkdf2</code>) để xoá bán kính ảnh hưởng chéo trên event loop (<code>detail</code> p95 nhanh hơn <code>87,8 lần</code> ở Demo 2), và chỉnh thread pool vừa vặn số vCPU thật.</li>
  <li>Xếp chồng cache Redis (có singleflight + xoá theo đúng phòng) và cache biên Cloudflare (luôn kiểm bằng <code>curl -I</code> thay vì đoán từ nginx), khoá cứng <code>private, no-store</code> cho tuyến riêng/ghi.</li>
  <li>Trân trọng và lưu lại cả các dòng <code>REVERT</code> (như <code>v3-pool-24</code> và Brotli-11 đồng bộ) &mdash; chặn một &ldquo;tối ưu&rdquo; gây hại trước khi lên production giá trị không kém gì một lần tăng tốc.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL (Chỉ mục &amp; CONCURRENTLY)</span><span class="lc-sub">Tra cứu chỉ mục ghép B-tree, tìm kiếm toàn văn GIN và lệnh CREATE INDEX CONCURRENTLY không khoá ghi trên production.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Bài viết kinh điển giải thích bằng thực nghiệm vì sao connection pool nhỏ lại thắng pool quá khổ khi hệ thống chịu tranh chấp.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js (crypto, perf_hooks &amp; UV_THREADPOOL_SIZE)</span><span class="lc-sub">Tài liệu chuẩn cho crypto.pbkdf2 bất đồng bộ, monitorEventLoopDelay, eventLoopUtilization và cách chỉnh bể luồng libuv.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Các khuôn bộ đệm, quản lý TTL, xoá cache và chính sách đẩy khoá (allkeys-lru) khi vận hành Redis production.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Caching &amp; Cache-Control</span><span class="lc-sub">Ý nghĩa chính xác của public, private, no-store, no-cache, s-maxage và stale-while-revalidate để cache biên an toàn.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Nghiên cứu thực tế về việc đo p99 qua từng thay đổi kiến trúc kho dữ liệu và gom request trùng (request coalescing) bằng Rust.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.4 — Report, CI guard and interview story|||14.4 — Báo cáo, chốt chặn CI và câu chuyện phỏng vấn",
      slug: "perf-14-4-bao-cao",
      type: "LESSON",
      isFreePreview: true,
      description: "Hoàn thiện dự án cuối khoá RoomFlow: lập báo cáo hiệu năng trước–sau có số liệu và biểu đồ, ước lượng dung lượng mùa cao điểm từ điểm gãy đo thật, dựng chốt chặn smoke k6 kèm ngưỡng trong CI, và đóng gói câu chuyện tối ưu cho CV cùng phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 &middot; Lesson 14.4 &middot; Capstone Finale</span>
<h2>Turn your numbers into proof: before&ndash;after report, peak-season capacity, CI guard, and interview story</h2>
<p class="lead">You measured an honest Baseline v0 in Lesson 14.1, pinpointed the real bottlenecks in Lesson 14.2, and eliminated them one change at a time in Lesson 14.3. Yet in real engineering, <strong>unreported performance work disappears within two sprints</strong>: a teammate accidentally re-introduces an N+1 loop, leadership still does not know whether the server survives 07:00 registration day, and in an interview your hard work collapses into a vague &ldquo;I optimised the database.&rdquo; This final capstone lesson shows you how to turn raw numbers into four career-defining deliverables: a <strong>before&ndash;after performance report with charts</strong>, a <strong>peak-season capacity forecast</strong>, an <strong>automated k6 + structural CI guard</strong>, and a <strong>90-second interview story backed by evidence</strong>.</p>

<h3>1. Closing the capstone loop: why an optimisation is not finished until it is reported and guarded</h3>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 &mdash; Back-of-the-envelope estimation with real numbers</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design 1.3 &mdash; Cost models: VPS, cloud and managed services</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 &mdash; Quality gates &amp; required checks</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 &mdash; CI for pull requests</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">IT Interview Prep 1.2 &mdash; Writing projects on your CV</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 &mdash; STAR stories with metrics</a>: you already know paper-level capacity maths, GitHub Actions required checks, and general STAR storytelling. We do <strong>not</strong> repeat those fundamentals here &mdash; we fuse all of them with your real Chapter 14 measurements to ship a complete <strong>Capstone Performance Package</strong> for RoomFlow (and your own site like <code>cuongthai.com</code>).</p></div>

<p>Think of the <strong>pho shop after its kitchen renovation</strong>. You spent two weeks reorganising the prep station, moving the broth ladle closer to the pass, and pre-portioning noodles. If you close the notebook and go home, three predictable things happen within a month: (1) the shop owner asks whether the renovation can handle Lunar New Year crowds and you can only shrug; (2) a new trainee quietly moves the spice rack back to the far corner and wait times creep up again; and (3) when an investor asks why you deserve to run a three-branch chain, you have no ledger comparing wait times and bowls per minute before and after. Lesson 14.4 finishes all three loose ends in one disciplined workflow:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">14.1 &ndash; 14.3</span><span class="lz-t">Measure &amp; Optimise</span><span class="lz-d">Locked <code>baseline-v0.json</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">14.1</a>), ranked <code>bottlenecks-v0.json</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">14.2</a>), and fixed index/N+1/pool/cache/async crypto one step at a time (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">14.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Deliverable 1</span><span class="lz-t">Before&ndash;After Report</span><span class="lz-d">Single reproducible run proving v0 vs v5 across all 5 endpoints with p50/p95/p99, errors, throughput, resource shift, and visual bar charts.</span></div>
<div class="lz-step"><span class="lz-k">Deliverable 2</span><span class="lz-t">Peak Capacity Plan</span><span class="lz-d">Step-load breakpoint scan under both Normal Mix and 07:00 Peak Mix &rarr; <code>RPS_SAFE</code> (65% headroom), semester runway, and scaling trigger.</span></div>
<div class="lz-step"><span class="lz-k">Deliverable 3</span><span class="lz-t">CI Smoke Guard</span><span class="lz-d">Automated k6 smoke + threshold + structural SQL count &amp; Event Loop Lag gate on every PR so regressions fail with exit code <code>99</code>.</span></div>
<div class="lz-step"><span class="lz-k">Deliverable 4</span><span class="lz-t">Interview Story</span><span class="lz-d">Sanitised CV bullets, 90-second STAR pitch, and follow-up armour covering trade-offs (cache staleness, pool tuning, and noisy CI runners).</span></div>
</div>

<h3>2. Building an executive-ready before&ndash;after performance report with charts (Demo 1)</h3>

<p>Most student performance reports fail on page one because they dump 40 screenshots of raw logs with no clear verdict, or worse, write a single sentence like &ldquo;average response time improved by 95%.&rdquo; A tech lead, SRE, or engineering manager reviews dozens of docs a week; they expect a <strong>five-layer report structure</strong> that lets a busy director read the top 10 lines in 30 seconds while allowing a sceptical senior engineer to verify every number at the bottom:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 &mdash; Executive Summary (5 lines)</span><span class="lz-v">Target system, test date &amp; commit SHAs (<code>v0</code> vs <code>v5</code>), headline SLO pass count (<code>0/5 &rarr; 5/5 PASS</code>), delivered RPS shift, and Go / No-Go recommendation for peak launch.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 &mdash; Before&ndash;After Table &amp; Chart</span><span class="lz-v">All 5 endpoints side by side (<code>p95</code>, <code>p99</code>, <code>Err%</code>, SLO target, speedup factor) plus a visual proportional bar chart and a one-line explanation of <em>which fix</em> moved <em>which row</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 &mdash; Resource &amp; Bottleneck Shift</span><span class="lz-v">Proves the win is real rather than a fake cache hit or fast 500 error: App CPU%, Event Loop Utilization (ELU), Event Loop Lag p95, DB queries per run, and Redis cache hit ratio.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 &mdash; Methodology &amp; Trade-offs</span><span class="lz-v">Hardware, Node/DB/Redis versions, dataset size (100,000 bookings), open workload model, warm-up window, <code>dropped_iterations == 0</code> validity check, and honest trade-offs (15s Redis TTL staleness, extra write index size).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 5 &mdash; Reproducible Artifacts</span><span class="lz-v">Exact command to re-run, saved JSON ledger (<code>capstone-report-v0-vs-v5.json</code>), and links to the k6 script &amp; Grafana snapshot.</span></div>
</div>

<p>Let us generate a real, reproducible <strong>Before (v0) vs After (v5) Capstone Report</strong> right now. Demo 1 seeds the exact RoomFlow dataset (60 rooms, 1,000 users, 100,000 bookings) in SQLite WAL mode alongside a live <strong>Redis 8.2.2</strong> instance via <code>cong-cu/redis-tam.mjs</code> (you built <code>cong-cu/redis-tam.mjs</code> and <code>cong-cu/pg-tam.mjs</code> in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). It launches the RoomFlow API in a separate child process on <code>127.0.0.1:19737</code>, fires the exact same <strong>open-model 150 RPS workload</strong> (45% list, 22% search, 18% detail, 10% write, 5% login; 1s warm-up discarded, 3s measured) first against <code>v0</code> (unindexed, N+1 <code>list</code>, wildcard <code>LIKE</code> search, synchronous <code>pbkdf2Sync</code>) and then against <code>v5</code> (4 composite indexes, single <code>LEFT JOIN / GROUP BY</code>, Redis 8.2.2 read-through cache with single-flight coalescing &amp; write invalidation, and asynchronous <code>crypto.pbkdf2</code> on the libuv threadpool):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run Demo 1 locally (Node 22+ &amp; redis-server via cong-cu/redis-tam.mjs from Lesson 0.3)</span>
node chay/perf-14-4-bao-cao/01-before-after-capstone-report.mjs</code></pre>

<p>Key report-rendering and measurement excerpt from <code>chay/perf-14-4-bao-cao/01-before-after-capstone-report.mjs</code> (showing how <code>v0</code> and <code>v5</code> share the exact same open-model harness and emit both the scorecard and the proportional chart):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/perf-14-4-bao-cao/01-before-after-capstone-report.mjs</span>
export const ENDPOINT_SLOS = [
  { key: &#39;list&#39;,   weight: 45, sloP95Ms: 60,  sloErrPct: 0.5 },
  { key: &#39;search&#39;, weight: 22, sloP95Ms: 120, sloErrPct: 0.5 },
  { key: &#39;detail&#39;, weight: 18, sloP95Ms: 50,  sloErrPct: 0.5 },
  { key: &#39;write&#39;,  weight: 10, sloP95Ms: 150, sloErrPct: 0.5 },
  { key: &#39;login&#39;,  weight: 5,  sloP95Ms: 250, sloErrPct: 0.5 },
];

<span class="tok-comment">// v5 hot reads use Redis 8.2.2 with single-flight coalescing (anti-stampede)</span>
async function cachedJson(key, ttlSec, loader) {
  const raw = await redis.get(key);
  if (raw !== null) { cacheHits++; return JSON.parse(raw); }
  cacheMisses++;
  if (inflightCache.has(key)) return inflightCache.get(key);
  const p = (async () =&gt; {
    const val = loader();
    await redis.set(key, JSON.stringify(val), &#39;EX&#39;, ttlSec);
    return val;
  })().finally(() =&gt; inflightCache.delete(key));
  inflightCache.set(key, p);
  return p;
}

<span class="tok-comment">// Proportional ASCII/bar chart helper for terminal &amp; Markdown reports</span>
function makeBar(ms, maxMs, width = 24) {
  const n = Math.max(1, Math.round((ms / Math.max(1, maxMs)) * width));
  return &#39;#&#39;.repeat(Math.min(width, n));
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, SQLite WAL 100k rows, Redis 8.2.2, one run &mdash; your machine will produce different absolute numbers):</p>

<div class="out">=== DEMO 1: CAPSTONE BEFORE (v0) VS AFTER (v5) REPORT (SQLite 100k WAL + Redis 8.2.2) ===
Env: darwin arm64 | Node v26.8.1 | SQLite WAL 100k rows | Redis 8.2.2
Workload: Open-model 150 RPS (45% list, 22% search, 18% detail, 10% write, 5% login) | Warmup 1000ms -&gt; Measure 3000ms

--- 1. BEFORE (v0) VS AFTER (v5) ENDPOINT SCORECARD ---
  Endpoint   SLO(p95)   v0 p95(ms)   v5 p95(ms)   Speedup    v0 p99(ms)   v5 p99(ms)   Status (v0 -&gt; v5)
  list      &lt;= 60ms        6424ms         2.2ms   2920.0x       6641.4ms         2.7ms   FAIL -&gt; PASS
  search    &lt;=120ms      6373.6ms         1.6ms   3983.5x       6649.7ms        15.6ms   FAIL -&gt; PASS
  detail    &lt;= 50ms        6384ms         0.9ms   7093.3x       6595.9ms          12ms   FAIL -&gt; PASS
  write     &lt;=150ms      6471.2ms         1.1ms   5882.9x         6647ms         1.1ms   FAIL -&gt; PASS
  login     &lt;=250ms      6710.3ms          33ms    203.3x       6710.3ms        52.8ms   FAIL -&gt; PASS
  GLOBAL     5/5 PASS      6398.5ms          30ms    213.3x       6649.7ms        31.7ms   0/5 -&gt; 5/5

--- 2. SYSTEM TELEMETRY &amp; RESOURCE SHIFT (v0 -&gt; v5) ---
  Throughput (delivered) : 34.9 RPS (dropped=163) -&gt; 150.3 RPS (dropped=0)
  App CPU &amp; ELU          : CPU=99.6% ELU=100% -&gt; CPU=30% ELU=7.3%
  Node.js Event Loop Lag : p95=991.95ms -&gt; p95=10.99ms
  DB Queries per 3s run  : 1915 queries -&gt; 284 queries (6.7x fewer DB calls)
  Redis Read Cache (v5)  : hits=291 misses=11 hitRatio=96.4%

--- 3. VISUAL LATENCY REDUCTION CHART (p95 ms, proportional scale) ---
  list    v0 | #######################  6424 ms
          v5 | #                        2.2 ms (SLO &lt;= 60 ms)
  search  v0 | #######################  6373.6 ms
          v5 | #                        1.6 ms (SLO &lt;= 120 ms)
  detail  v0 | #######################  6384 ms
          v5 | #                        0.9 ms (SLO &lt;= 50 ms)
  write   v0 | #######################  6471.2 ms
          v5 | #                        1.1 ms (SLO &lt;= 150 ms)
  login   v0 | ######################## 6710.3 ms
          v5 | #                        33 ms (SLO &lt;= 250 ms)

Saved capstone report artifact: chay/perf-14-4-bao-cao/capstone-report-v0-vs-v5.json</div>

<p>Read every block of that output like a senior reviewer. Notice how much richer this story is than a naive &ldquo;faster by X%&rdquo; claim:</p>
<ul>
  <li><strong>Delivered throughput jumped 4.3&times; while tail latency collapsed:</strong> under <code>v0</code>, the server saturated at <code>CPU=99.6%</code> and <code>ELU=100%</code>, could only drain <code>34.9 RPS</code>, and forced the open-model load generator to drop <code>163</code> scheduled requests while queuing everything behind a <code>991.95 ms</code> Event Loop Lag. Under <code>v5</code>, the exact same hardware delivered the full <code>150.3 RPS</code> with <code>dropped=0</code>, <code>ELU=7.3%</code>, and <code>5/5 PASS</code> on every endpoint SLO.</li>
  <li><strong>Why <code>detail</code> and <code>write</code> improved by thousands of times even without Redis cache:</strong> in <code>v0</code>, <code>detail</code> and <code>write</code> were <em>innocent victims</em> stuck behind N+1 full-table scans and synchronous <code>pbkdf2Sync</code> stalls (just like you saw on PostgreSQL 14.19 in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Lesson 14.1</a>, where <code>detail</code> jumped to <code>334.7 ms</code> behind a 130-deep pool queue). Once composite indexes + Redis (<code>96.4%</code> hit ratio) cut DB calls from <code>1,915</code> (on 287 completed requests) down to <code>284</code> (on 450 completed requests) and async <code>pbkdf2</code> unblocked the main thread, <code>detail p95</code> fell to <code>0.9 ms</code> and <code>write p95</code> fell to <code>1.1 ms</code>.</li>
  <li><strong>Honest attribution table for your written report:</strong> whenever you send this table to your tech lead, pair the overall v0 &rarr; v5 scorecard with the incremental step log from Lesson 14.3 (Step 1: fix N+1 &rarr; Step 2: add indexes &rarr; Step 3: async <code>pbkdf2</code> &rarr; Step 4: Redis cache + write invalidation &rarr; Step 5: pool sizing) so leadership knows <em>which change paid for itself</em> and <em>which trade-offs</em> remain (e.g., <code>rooms:list:12</code> invalidated on write to rooms 1&ndash;12, 15s TTL on search).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Reporting &ldquo;average latency dropped 99%&rdquo; or hiding <code>dropped_iterations</code> and trade-offs.</strong> Two fast ways to lose credibility in a design review or interview: (1) quoting mean latency instead of <code>p95</code>/<code>p99</code> per endpoint (remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>), or (2) hiding that <code>v0</code> dropped 163 iterations or that <code>v5</code> only hit <code>1.6 ms</code> on <code>search</code> because Redis cached 6 recurring keywords. Always report <code>dropped</code>, cache hit ratio, dataset size, and staleness window right next to your speedup table &mdash; honesty makes experienced engineers trust your numbers immediately.</p></div>

<h3>3. Peak-season capacity estimation: from breakpoint scan to semester runway (Demo 2)</h3>

<p>Your tech lead reads your v0 &rarr; v5 report, nods, and immediately asks the million-dollar question: <strong>&ldquo;Great, 150 RPS passes easily. Will RoomFlow survive 07:00 on semester registration day &mdash; and when will we need to upgrade our VPS?&rdquo;</strong></p>

<p>Do <strong>not</strong> answer &ldquo;it handles 150 RPS, so probably yes!&rdquo; Remember from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a>: normal daytime traffic (45% list, 10% write, 5% login) behaves completely differently from a <strong>07:00 registration spike</strong>, where students flood <code>POST /api/v1/auth/login</code> (3&times; share: 15%) and hammer <code>POST /api/v1/bookings</code> (3.5&times; share: 35%), continuously invalidating the Redis list cache and saturating the Node.js libuv crypto threadpool!</p>

<p>To produce a defensible peak-season forecast, follow this four-step conversion pipeline from raw breakpoint measurements to an actionable upgrade calendar:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Breakpoint Scan (2 Mixes)</span><span class="lz-d">Ramp open-model load (150 &rarr; 300 &rarr; 450 &rarr; 600 RPS) under both Normal Mix and 07:00 Peak Mix. Record monotonic <code>RPS_SLO</code> (highest contiguous passing step).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Environment Discount</span><span class="lz-d">If measured on a fast dev laptop instead of production VPS, apply an explicit conservative discount (e.g., <code>0.70&times;</code>) and state it as a verifiable assumption.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">65% Headroom Rule</span><span class="lz-d">Multiply estimated single-VPS <code>RPS_SLO</code> by <code>0.65</code> to obtain <code>RPS_SAFE</code>, leaving 35% buffer for micro-bursts, GC pauses, and background jobs.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Runway &amp; Trigger</span><span class="lz-d">Compute <code>Runway = ln(RPS_SAFE / PeakDemand) / ln(1 + g)</code> and subtract infra lead time (1 semester) so you upgrade <em>before</em> the site crashes.</span></div>
</div>

<p>Let us run Demo 2 (<code>chay/perf-14-4-bao-cao/02-peak-capacity-forecast.mjs</code>, also using <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>) to watch the exact knee appear on RoomFlow v5 when traffic shifts from Normal Mix to 07:00 Peak Registration Mix:</p>

<pre><code class="language-bash"><span class="tok-comment"># Run Demo 2: step-load breakpoint scan + peak-season runway table</span>
node chay/perf-14-4-bao-cao/02-peak-capacity-forecast.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/perf-14-4-bao-cao/02-peak-capacity-forecast.mjs</span>
export const HEADROOM_FACTOR = 0.65;       <span class="tok-comment">// Target &lt;= 65% of RPS_SLO (35% safety buffer)</span>
export const VPS_DISCOUNT = 0.70;          <span class="tok-comment">// Conservative dev-&gt;single-VPS discount</span>
export const SEMESTER_GROWTH_RATE = 0.18;  <span class="tok-comment">// +18% peak demand per semester</span>
export const SCALE_LEAD_SEMESTERS = 1.0;   <span class="tok-comment">// 1 semester lead time to provision &amp; verify</span>

<span class="tok-comment">// Monotonic RPS_SLO: stop advancing once the first step breaches SLO</span>
let peakRpsSlo = 0;
let peakBroken = false;
for (const rps of [150, 300, 450, 600]) {
  const r = await runStep(agent, rps, 1200, peakPicker);
  if (r.pass &amp;&amp; !peakBroken) peakRpsSlo = r.actualRps;
  else if (!r.pass) peakBroken = true;
}

const estPeakSlo = Number((peakRpsSlo * VPS_DISCOUNT).toFixed(1));
const peakRpsSafe = Number((estPeakSlo * HEADROOM_FACTOR).toFixed(1));
const runway = Math.log(peakRpsSafe / demandRps) / Math.log(1 + SEMESTER_GROWTH_RATE);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, SQLite WAL <code>synchronous=FULL</code>, Redis 8.2.2, one run &mdash; your machine will vary):</p>

<div class="out">=== DEMO 2: PEAK-SEASON CAPACITY FORECAST FROM MEASURED v5 BREAKPOINT ===
Env: darwin arm64 | Node v26.8.1 | SQLite WAL (synchronous=FULL) | Redis 8.2.2

--- 1. STEP-LOAD SCAN: NORMAL DAY MIX (45/22/18/10/5) ---
  Target   Actual   Drop   Err%   list    write   login   CacheHit   SQL/run   SLO
   150RPS  150.8RPS     0    0.0%    2.4ms    2.7ms    73.6ms     96.7%       113    PASS
   300RPS  296.8RPS     0    0.0%    2.2ms    2.6ms    42.3ms     96.7%       227    PASS
   450RPS  442.4RPS     0    0.0%    1.5ms    0.8ms    35.1ms     96.7%       340    PASS
   600RPS  594.1RPS     0    0.0%    2.8ms    2.8ms    75.7ms     96.5%       455    PASS

--- 2. STEP-LOAD SCAN: 07:00 PEAK REGISTRATION MIX (25/15/10/35/15 — 3.5x WRITES + 3x LOGINS) ---
  Target   Actual   Drop   Err%   list    write   login   CacheHit   SQL/run   SLO
   150RPS  147.8RPS     0    0.0%    2.2ms    1.3ms    36.9ms     90.4%       194    PASS
   300RPS  295.8RPS     0    0.0%    1.8ms    0.9ms    36.9ms     88.9%       394    PASS
   450RPS  441.2RPS     0    0.0%    1.8ms    0.7ms    39.8ms     88.9%       591    PASS
   600RPS  302.7RPS     0    0.0%   99.2ms   96.9ms    1134ms     84.4%       783    FAIL (login(1134/250ms))

--- 3. PEAK-SEASON CAPACITY &amp; SEMESTER RUNWAY TABLE (EXPLICIT ASSUMPTIONS) ---
  Assumptions: dev-&gt;single-VPS discount=0.7x | headroom=65% | growth=+18%/semester | lead=1 sem
  Measured RPS_SLO (Normal Mix)      : 594.1 RPS (est. single VPS: 415.9 RPS)
  Measured RPS_SLO (07:00 Peak Mix)  : 441.2 RPS (est. single VPS: 308.8 RPS) -&gt; RPS_SAFE=200.7 RPS
  Scenario                                    Peak Demand   Util vs Safe   Runway(sem)   Action
  Current (1 campus, 1,200 students @ 07:00)       90 RPS        44.8%         4.8       OK (trigger upgrade at sem +3.8)
  Next Year (+2 campuses, 2,400 students)         180 RPS        89.7%         0.7       WARN (plan upgrade next semester)
  Full Rollout (4 campuses, 4,000 students)       300 RPS       149.5%           0       SCALE NOW (2x app + PgBouncer / bigger VPS)

Saved capacity forecast artifact: chay/perf-14-4-bao-cao/capacity-forecast.json</div>

<p>Look closely at what happened at <code>600 RPS</code> under the <strong>07:00 Peak Mix</strong> &mdash; that single line is why peak-season capacity planning beats guessing every single time:</p>
<ul>
  <li>Under Normal Mix, <code>600 RPS</code> cruised effortlessly at <code>594.1 RPS</code> (<code>list=2.8 ms</code>, <code>login=75.7 ms</code>, <code>CacheHit=96.5%</code>).</li>
  <li>Under 07:00 Peak Mix (3.5&times; writes + 3&times; logins), <code>450 RPS</code> still passed cleanly (<code>441.2 RPS</code>, <code>login=39.8 ms</code>), but at <code>600 RPS</code> the system hit a <strong>vertical cliff</strong>: delivered throughput <em>fell backwards</em> from <code>441.2</code> to <code>302.7 RPS</code>, Redis cache hit ratio slid from <code>96.5%</code> down to <code>84.4%</code> (frequent write invalidations), SQL queries per step rose to <code>783</code>, <code>list p95</code> jumped 55&times; to <code>99.2 ms</code>, and <code>login p95</code> exploded to <strong><code>1,134 ms</code></strong> (saturating the 4 default libuv worker threads handling <code>pbkdf2</code>).</li>
  <li><strong>Back-of-the-envelope demand check (so you can recalculate for your own app):</strong> suppose 1 campus has <code>1,200</code> students opening RoomFlow during the first 120 seconds of 07:00 registration, and each student triggers ~3 API calls (login + room list + booking) with a <code>3&times;</code> micro-burst peak factor: <code>(1,200 &times; 3 / 120 s) &times; 3 = 90 RPS</code>. Against our conservative single-VPS <code>RPS_SAFE = 200.7 RPS</code>, 1 campus uses <code>44.8%</code> of safe capacity (<code>4.8 semesters</code> of runway; trigger upgrade planning at semester <code>+3.8</code>). Expanding to 2,400 students (<code>180 RPS</code>) pushes utilization to <code>89.7%</code> of safe capacity (<code>WARN</code> &mdash; prepare upgrade next semester), and a 4-campus rollout (<code>300 RPS</code>) exceeds <code>RPS_SAFE</code> at <code>149.5%</code> (<code>SCALE NOW</code>: split login/app horizontally or increase <code>UV_THREADPOOL_SIZE</code> on a higher-vCPU VPS + PgBouncer, as analysed in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a>). You will study full peak-day operations (feature flags, waiting rooms, graceful degradation) in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> and autoscaling in <a href="/courses/kubernetes">Kubernetes</a>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Forecasting peak capacity from the Normal Day Mix (<code>594.1 RPS</code>) instead of the Peak Mix (<code>441.2 RPS</code>).</strong> Had you multiplied <code>594.1 &times; 0.70 &times; 0.65 = 270.3 RPS</code> as your safe ceiling, you would have signed off a 2-campus expansion with false confidence &mdash; and at 07:00 the 3&times; login burst + 3.5&times; write cache-invalidation wave would slam straight into the <code>login</code> threadpool cliff. Always run your breakpoint scan with the <em>peak-day traffic mix</em>, not the average Tuesday mix.</p></div>

<h3>4. Locking in your gains: smoke k6 + thresholds + structural guard in CI (Demo 3)</h3>

<p>Now comes the hardest truth in production engineering: <strong>performance decays silently by default</strong>. Three weeks after you ship RoomFlow v5, a teammate adds a &ldquo;remaining seats&rdquo; badge inside <code>GET /api/v1/rooms</code> with a <code>for</code>-loop Prisma query, or replaces async <code>pbkdf2</code> with <code>pbkdf2Sync</code> during a refactor. Unit tests stay green. Code review looks tidy. Then Monday 07:00 arrives and your v5 gains vanish.</p>

<p>Building on <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>, the capstone CI defense uses <strong>three complementary layers</strong> so you catch both catastrophic regressions on every PR and subtle drift on staging:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 &mdash; PR Smoke k6 Thresholds (30&ndash;60 s)</span><span class="lz-v">Runs on every pull request against an ephemeral API + seed DB. Checks HTTP error rate (<code>&lt; 0.5%</code>), relaxed runner-safe <code>p95</code> ceilings, and exits with code <code>99</code> on breach.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 &mdash; Structural &amp; Runtime Guardrails (PR)</span><span class="lz-v">Checks <strong>SQL queries per request</strong> (e.g., <code>&lt;= 2</code> for <code>GET /rooms</code>) and <strong>Event Loop Lag p95</strong> (<code>&lt;= 25 ms</code>). Catches silent N+1 and sync CPU bugs even when a small CI dataset makes HTTP latency look fast!</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 &mdash; Nightly Full Staging Run (5 min)</span><span class="lz-v">Runs the full 150 RPS 5-endpoint open-model scenario on isolated staging (100k+ rows), compares against locked <code>v5</code> baseline within a <code>&plusmn;15%</code> noise band, and alerts Slack/Discord on drift.</span></div>
</div>

<p>Below is the production-ready <strong>Grafana k6 PR smoke script</strong> (<code>k6/roomflow-ci-smoke.js</code>) and the matching <strong>GitHub Actions workflow</strong> (<code>.github/workflows/roomflow-perf-guard.yml</code>). <em>(Note: these two blocks are not executed on the authoring machine because <code>k6</code> and GitHub Actions runners are not installed here; the exact equivalent threshold evaluation, exit code <code>99</code>, and Markdown summary run live in Demo 3 right below.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/roomflow-ci-smoke.js — PR smoke guard for RoomFlow v5 (Grafana k6)</span>
<span class="tok-comment">// (Illustrative — not run on authoring machine because k6 is not installed;</span>
<span class="tok-comment">//  equivalent open-model smoke + exit-99 gate runs live in Demo 3 below.)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  scenarios: {
    warmup: {
      executor: &#39;constant-arrival-rate&#39;,
      exec: &#39;smokeMix&#39;,
      rate: 15,
      timeUnit: &#39;1s&#39;,
      duration: &#39;5s&#39;,
      preAllocatedVUs: 10,
      maxVUs: 20,
      gracefulStop: &#39;2s&#39;,
    },
    pr_smoke: {
      executor: &#39;constant-arrival-rate&#39;,
      exec: &#39;smokeMix&#39;,
      startTime: &#39;7s&#39;,
      rate: 40,
      timeUnit: &#39;1s&#39;,
      duration: &#39;25s&#39;,
      preAllocatedVUs: 20,
      maxVUs: 50,
    },
  },
  thresholds: {
    <span class="tok-comment">// Filter strictly by scenario:pr_smoke + expected_response:true (ignore warmup &amp; fast 500s)</span>
    &#39;http_req_failed{scenario:pr_smoke}&#39;: [{ threshold: &#39;rate&lt;0.005&#39;, abortOnFail: true, delayAbortEval: &#39;10s&#39; }],
    &#39;http_req_duration{endpoint:list,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;80&#39;],
    &#39;http_req_duration{endpoint:search,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;120&#39;],
    &#39;http_req_duration{endpoint:detail,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;60&#39;],
    &#39;http_req_duration{endpoint:write,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;150&#39;],
    &#39;http_req_duration{endpoint:login,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;250&#39;],
    &#39;http_reqs{scenario:pr_smoke}&#39;: [&#39;count&gt;0&#39;],
    &#39;dropped_iterations&#39;: [&#39;count==0&#39;],
  },
};

export function smokeMix() {
  const roll = (__VU * 31 + __ITER * 37) % 100;
  if (roll &lt; 40) {
    const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms?page=1&amp;limit=12&#96;, { tags: { endpoint: &#39;list&#39; } });
    check(res, { &#39;list 200&#39;: (r) =&gt; r.status === 200 });
  } else if (roll &lt; 60) {
    const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/search?q=gpu&#96;, { tags: { endpoint: &#39;search&#39; } });
    check(res, { &#39;search 200&#39;: (r) =&gt; r.status === 200 });
  } else if (roll &lt; 75) {
    const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/&#36;{(__ITER % 24) + 1}&#96;, { tags: { endpoint: &#39;detail&#39; } });
    check(res, { &#39;detail 200&#39;: (r) =&gt; r.status === 200 });
  } else if (roll &lt; 85) {
    const payload = JSON.stringify({ roomId: (__ITER % 24) + 1, studentCode: &#96;SE18&#36;{__VU}&#36;{__ITER}&#96; });
    const res = http.post(&#96;&#36;{BASE_URL}/api/v1/bookings&#96;, payload, {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      tags: { endpoint: &#39;write&#39; },
    });
    check(res, { &#39;write 201&#39;: (r) =&gt; r.status === 201 });
  } else {
    const payload = JSON.stringify({ email: &#39;sv1@roomflow.local&#39;, password: &#39;roomflow-pass-2026&#39; });
    const res = http.post(&#96;&#36;{BASE_URL}/api/v1/auth/login&#96;, payload, {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      tags: { endpoint: &#39;login&#39; },
    });
    check(res, { &#39;login 200&#39;: (r) =&gt; r.status === 200 });
  }
}</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/roomflow-perf-guard.yml — Required PR Performance Smoke Gate</span>
<span class="tok-comment"># (Illustrative — not run on authoring machine; live gate behavior runs in Demo 3 below.)</span>
name: RoomFlow PR Perf Smoke Guard
on:
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  perf-smoke:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: &#39;22&#39;
      - uses: grafana/setup-k6-action@v1

      - name: Start RoomFlow API with seeded test DB
        shell: bash
        run: |
          npm ci
          npm run db:seed:ci
          node dist/server.js &amp;
          for i in &#36;(seq 1 30); do
            curl -sf http://127.0.0.1:3000/health &amp;&amp; break
            sleep 0.5
          done

      - name: Run k6 PR smoke with thresholds (exit 99 on breach)
        shell: bash
        run: |
          set -o pipefail
          k6 run -e BASE_URL=http://127.0.0.1:3000 --summary-export=k6-smoke-summary.json k6/roomflow-ci-smoke.js

      - name: Check structural SQL budget &amp; Event Loop Lag
        shell: bash
        run: |
          node scripts/check-structural-budget.mjs http://127.0.0.1:3000/internal/telemetry

      - name: Publish PR Step Summary
        if: always()
        shell: bash
        run: |
          node scripts/render-perf-summary.mjs k6-smoke-summary.json &gt;&gt; &quot;&#36;GITHUB_STEP_SUMMARY&quot;</code></pre>

<p>Now run <strong>Demo 3</strong> (<code>chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs</code>) to see with your own eyes why Layer 2 (structural SQL count + Event Loop Lag) is indispensable alongside Layer 1 (HTTP latency thresholds). We test three realistic pull requests against a fast CI-sized dataset (12,000 bookings on <code>127.0.0.1:19749</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run Demo 3: evaluate PR #101 (clean), PR #102 (silent N+1), PR #103 (sync pbkdf2Sync)</span>
node chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs

<span class="tok-comment"># Single-PR CI mode: exits with real OS exit code 99 when a threshold fails</span>
node chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs --pr pr102</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run &mdash; your machine will vary):</p>

<div class="out">=== DEMO 3: CI SMOKE GUARD (LATENCY CEILING + SQL BUDGET + EL LAG) ===
Env: darwin arm64 | Node v26.8.1 | Smoke: 40 RPS x 1200ms (open model)
Thresholds: list&lt;=40ms | sql/list&lt;=2 | elLag&lt;=25ms | err&lt;=0.5%

  PR #101 (clean feature on v5)
    list_p95=1.4ms | detail_p95=0.8ms | login_p95=44.4ms | err=0%
    sql_per_list=1 | el_lag_p95=11.2ms | exit_code=0 (PASS)

  PR #102 (silent N+1 in GET /rooms)
    list_p95=0.7ms | detail_p95=0.8ms | login_p95=42.6ms | err=0%
    sql_per_list=13 | el_lag_p95=11.3ms | exit_code=99 (FAIL: sql_per_list=13&gt;2)

  PR #103 (sync pbkdf2Sync in /login)
    list_p95=1.2ms | detail_p95=0.8ms | login_p95=43.2ms | err=0%
    sql_per_list=1 | el_lag_p95=42.8ms | exit_code=99 (FAIL: el_lag_p95=42.8ms&gt;25ms)

--- GITHUB ACTIONS $GITHUB_STEP_SUMMARY MARKDOWN PREVIEW ---
| PR Commit | list p95 | sql/list | EL Lag p95 | Err% | Gate Exit |
|---|---:|---:|---:|---:|---|
| PR #101 (clean feature on v5) | 1.4 ms | 1 | 11.2 ms | 0% | &#96;0&#96; PASS |
| PR #102 (silent N+1 in GET /rooms) | 0.7 ms | 13 | 11.3 ms | 0% | &#96;99&#96; BLOCKED |
| PR #103 (sync pbkdf2Sync in /login) | 1.2 ms | 1 | 42.8 ms | 0% | &#96;99&#96; BLOCKED |

Saved CI summary artifact: chay/perf-14-4-bao-cao/ci-smoke-summary.json</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Relying on HTTP latency thresholds alone on a small CI seed database.</strong> Look back at Demo 3&rsquo;s exact measurements: on a 12,000-row CI database, <strong>PR #102</strong> re-introduced a 13-query N+1 loop yet still responded in <code>list_p95 = 0.7 ms</code> (well below the <code>40 ms</code> ceiling!), and <strong>PR #103</strong> swapped <code>pbkdf2</code> back to blocking <code>pbkdf2Sync</code> yet at 40 RPS still had <code>list_p95 = 1.2 ms</code> and <code>login_p95 = 43.2 ms</code>. A latency-only smoke test would have stamped <strong>GREEN</strong> on both bugs and merged them straight to production! Pairing k6 HTTP ceilings with <strong>structural SQL query counts (<code>sql_per_list &lt;= 2</code>)</strong> and <strong>Event Loop Lag (<code>el_lag_p95 &lt;= 25 ms</code>)</strong> blocked both commits automatically with exit code <code>99</code>.</p></div>

<div class="note-ct"><strong>Real lesson from <code>cuongthai.com</code>:</strong> on 02/07/2026, a partially built production image went live missing the <code>/api/v1/gifs</code> route (returning 404); on 18/08/2026, building the backend with the wrong Alpine/musl Dockerfile while Prisma expected glibc produced a <em>green build and green push</em> that then crash-looped into <strong>502 for ~7 minutes</strong>. That taught a permanent rule: &ldquo;a green build does not prove a healthy runtime.&rdquo; Adding a post-deploy smoke test checking core GET routes against 404 &mdash; and extending that same mindset to a PR performance smoke + structural guard &mdash; turns one-off fixes into permanent safety nets.</div>

<h3>5. Telling your capstone story in your CV and interviews</h3>

<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Lesson 13.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a> you practised answering standalone performance questions and reading flame graphs or EXPLAIN plans on the spot. Now you have something far stronger than textbook answers: <strong>your own end-to-end capstone optimisation project with measured before&ndash;after numbers</strong>. Whether you are interviewing for an OJT internship at FPT Software or a junior/mid backend role, structure your story into five crisp beats (~90 seconds total) so the interviewer sees engineering discipline rather than lucky guessing:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Situation &amp; Stakes (15 s)</div><div class="lz-nsub">Name the system, stack, and business pain: RoomFlow (Node.js/Express + PostgreSQL + Redis + nginx), preparing for 07:00 semester lab registration where 5 core endpoints must hold strict p95 SLOs under open-model traffic.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Baseline &amp; Diagnosis (20 s)</div><div class="lz-nsub">Explain how you measured <em>before</em> touching code: 5-endpoint open-model load test (45/22/18/10/5), CPU profile, <code>pg_stat_statements</code>, and USE scorecard. Name the top 3 root causes ranked by impact (N+1 + missing composite indexes, wildcard search scan, synchronous <code>pbkdf2Sync</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">One-by-One Action &amp; Trade-offs (25 s)</div><div class="lz-nsub">Walk through changes in priority order (SQL/index first, async KDF second, Redis read-through cache with single-flight + write invalidation third, pool tuning last) and state one honest trade-off (15s TTL staleness window &amp; cache invalidation on write).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Measured Result &amp; Capacity (15 s)</div><div class="lz-nsub">Give exact before&ndash;after p95, throughput, and headroom numbers (e.g., 0/5 &rarr; 5/5 SLOs passed at 150 RPS, zero dropped iterations, 6.7&times; fewer DB queries, and peak-mix breakpoint scan proving 1-campus 07:00 registration sits at 44.8% of safe capacity).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Guardrail Against Regression (15 s)</div><div class="lz-nsub">Finish with maturity: added a k6 smoke gate + SQL query-count &amp; Event Loop Lag check in GitHub Actions so future PRs cannot silently re-introduce N+1 or blocking crypto.</div></div></div>
</div>

<p>Here is a concrete, ready-to-adapt template for your CV and your 90-second verbal pitch (fill every &lt;…&gt; with what you measured on your own machine or staging VPS &mdash; never copy numbers you did not personally run!):</p>

<pre><code class="language-text">=== CV BULLETS (pick 2-3 bullets, 1-2 lines each) ===
- Load-tested &lt;your project&gt; (&lt;your stack&gt;) with a &lt;n&gt;-endpoint open-model scenario
  (&lt;rate&gt; RPS, &lt;rows&gt; rows); found &lt;the bottleneck you proved&gt; and moved p95 of
  &lt;endpoint&gt; from &lt;before&gt; ms to &lt;after&gt; ms, SLO compliance &lt;a&gt;/&lt;n&gt; to &lt;b&gt;/&lt;n&gt;.
- Estimated peak capacity with a step-load breakpoint scan: knee at &lt;x&gt; RPS on
  &lt;machine you used&gt;, operating ceiling set at &lt;y&gt;%.
- Added a CI performance guard (k6 smoke thresholds + SQL query count) that fails
  the pull request when &lt;the regression you tested&gt; comes back.

=== 90-SECOND INTERVIEW PITCH (STAR + NUMBERS) ===
Situation: &lt;your project&gt; had to handle &lt;which moment, how much traffic&gt;.
Task:      before touching code I set an SLO for each endpoint: &lt;your targets&gt;.
Action:    I ran &lt;scenario&gt; and profiled under load. The top cause was &lt;cause&gt;; the proof
           was &lt;graph, EXPLAIN or profile&gt;. I changed one thing at a time and re-measured.
           &lt;One change that did NOT help, and what you did about it.&gt;
Result:    p95 went from &lt;before&gt; to &lt;after&gt; on &lt;machine, data size, number of runs&gt;.
Limits:    I did not test &lt;what you did not test&gt;. Next I would measure &lt;next step&gt;.
AI help:   if you used an AI assistant, say which parts, and how you checked them.</code></pre>

<h3>6. &ldquo;What if&hellip;?&rdquo; scenarios, real-world incidents, and the attacker&rsquo;s angle</h3>

<p>Strong engineers prepare for the awkward questions and failure modes that show up <em>after</em> the happy path works:</p>
<ul>
  <li><strong>What if your product manager asks to disable the CI perf smoke job because &ldquo;it adds 45 seconds to every PR&rdquo;?</strong> Never argue by opinion &mdash; show the trade-off in numbers. Keep PR smoke strictly under 45&ndash;60 seconds (layer 1 + 2 only, small seed DB) while moving heavy 5-minute full-load runs to a nightly staging schedule (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>). Remind them that 45 seconds in CI is vastly cheaper than 7 minutes of production 502s (as happened on <code>cuongthai.com</code> on 18/08/2026) or a 07:00 registration collapse.</li>
  <li><strong>What if your v5 numbers look blazingly fast on your Apple Silicon Mac, so you skip testing on the real 6 GB VPS?</strong> Hardware parity matters enormously: local NVMe SSD + 10+ fast ARM cores hide disk I/O contention, shared hypervisor CPU steal, and network latency between nginx, Node.js, PostgreSQL, and Redis. That is why Demo 2 explicitly applies a conservative <code>0.70&times;</code> discount when extrapolating from dev hardware &mdash; and why your final sign-off report must always state the exact environment and schedule a confirmation run on staging before peak day.</li>
  <li><strong>What if an interviewer challenges your Redis cache: &ldquo;What about stale data when a student books the last seat?&rdquo;</strong> Answer directly: never cache transactional seat-availability checks inside <code>POST /api/v1/bookings</code>! In RoomFlow v5, the write path always queries and commits directly against the database (truth source), and immediately calls <code>redis.del(&#39;rooms:list:12&#39;)</code> to invalidate the cached browse page. The browse list tolerates a tiny staleness window (15s TTL fallback), while double-booking prevention stays strictly transactional in PostgreSQL.</li>
</ul>

<p><strong>Real-world incidents &amp; benchmarks that validate every habit in this lesson:</strong></p>
<ul>
  <li><strong>Discord (06/03/2023) &mdash; the gold standard of a before&ndash;after engineering report:</strong> in its public post <em>&ldquo;How Discord Stores Trillions of Messages&rdquo;</em>, Discord did not just say &ldquo;ScyllaDB was faster.&rdquo; They reported exact cluster size reduction (<code>177</code> Cassandra nodes &rarr; <code>72</code> ScyllaDB nodes), architectural changes (Rust data services with request coalescing &mdash; the exact same anti-stampede pattern used in Demo 1&rsquo;s <code>inflightCache</code>!), migration duration (~9 days vs 3 months originally estimated), and real tail latency shifts (historical read <code>p99</code> <code>40&ndash;125 ms &rarr; 15 ms</code>, write <code>p99</code> <code>5&ndash;70 ms &rarr; 5 ms</code>). Study their format when writing your own capstone report.</li>
  <li><strong>CrowdStrike (19/07/2024) &mdash; when automated validation gates fail:</strong> according to CrowdStrike&rsquo;s official Root Cause Analysis (06/08/2024), Channel File 291 crashed an estimated <strong>8.5 million Windows machines</strong> (Microsoft estimate) in part because the Content Validator had a logic defect and the template bypassed staged rollout. Lesson for CI guards: test your gate itself (just as Demo 3 intentionally injected PR #102 and PR #103 to prove the gate actually fails with exit <code>99</code>!) &mdash; an untested CI check gives false confidence.</li>
  <li><strong>Cloudflare (18/11/2025) &mdash; unguarded internal capacity limits:</strong> a ClickHouse permissions change caused Bot Management&rsquo;s auto-generated feature file to roughly double and exceed a hard 200-feature pre-allocation cap in the FL2 Rust proxy, triggering global 5xx errors from 11:20 to 17:06 UTC. Lesson: enforce structural budget assertions (file size, feature count, SQL count per request) in CI even on internally generated data.</li>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour (15/11/2022) (qualitative):</strong> both suffered severe launch-day overload when real public demand and peak-mix behaviour overwhelmed systems without sufficient peak-scenario testing and headroom.</li>
  <li><strong><code>cuongthai.com</code> operational lessons:</strong> besides the 02/07/2026 missing-route 404 and 18/08/2026 Alpine/glibc 502 (~7 min) &amp; disk-drop to <code>1.8 GB</code>, remember the AI gateway incident where overlapping benchmark runs triggered <code>Upstream stream ended without a terminal response event</code> (almost misdiagnosed as a broken model!) and Cloudflare cutting requests past <code>~100&ndash;125 s</code> (HTTP <code>524</code>). Never run uncoordinated benchmarks over live/shared traffic, and always document concurrent load in your test manifest.</li>
</ul>

<p><strong>The attacker&rsquo;s angle &amp; legal boundary:</strong></p>
<ul>
  <li><strong>Weaponising a public performance report (asymmetric DoS):</strong> if you publish your raw internal capacity report on a public GitHub repo &mdash; showing exact production hostnames, VPS specs, and the exact breakpoint (e.g., &ldquo;<code>POST /api/v1/auth/login</code> saturates our 4 libuv threads at 90 logins/s&rdquo;) &mdash; an attacker gets a free blueprint for a low-bandwidth Denial-of-Service attack. <strong>Defense:</strong> sanitise public portfolio reports (remove real IPs, internal hostnames, and production rate limits), put strict per-IP/per-account rate limiting on CPU-heavy routes like <code>/login</code> and <code>/search</code>, and learn edge-level defense in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>.</li>
  <li><strong>Quietly loosening CI thresholds in a PR:</strong> a rushed developer (or malicious contributor) could edit <code>k6/roomflow-ci-smoke.js</code> to bump <code>p(95)&lt;80</code> up to <code>p(95)&lt;800</code> just to make their PR turn green. <strong>Defense:</strong> protect <code>k6/</code> and <code>.github/workflows/</code> with GitHub <code>CODEOWNERS</code> and branch protection rules requiring tech-lead review on any threshold change.</li>
  <li><strong>Legal safety reminder (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>):</strong> run load tests <em>only</em> on <code>127.0.0.1</code>, your own infrastructure, or systems where you hold explicit written authorisation. Never use a CI workflow to point load generators at external URLs.</li>
</ul>

<h3>How companies do this</h3>

<p>In mature engineering organisations (and well-run outsourcing teams like FPT Software enterprise engagements), performance reporting and CI guards follow four standard operating rituals (see also <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Lesson 12.5</a>):</p>
<ol>
  <li><strong>Peak Readiness Sign-Off (Go / No-Go Review):</strong> 2&ndash;4 weeks before a major campaign (flash sale, semester registration, tax deadline), the backend/SRE team presents a 1-page Before&ndash;After + Capacity Report to the Tech Lead and Product Owner. Launch is only approved if <code>PeakDemand &lt;= RPS_SAFE</code> (65&ndash;70% ceiling) and rollback/kill-switch plans are verified.</li>
  <li><strong>Required PR Smoke Check + Nightly Staging Trend:</strong> GitHub Branch Protection marks <code>perf-smoke</code> as a <em>Required Status Check</em> (fast, low-noise, pairing HTTP ceilings with structural SQL/EL-lag checks). Full 5&ndash;15 minute load tests run nightly on dedicated staging and push metrics to Prometheus/Grafana so teams spot slow week-over-week creep.</li>
  <li><strong>Performance Postmortems for Slowness:</strong> a severe latency spike (e.g., p99 &gt; 5 s causing Cloudflare 524 timeouts) gets the exact same blameless postmortem as a hard outage (you will study incident response deeply in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>), ending with a permanent regression test in CI.</li>
  <li><strong>Personal Engineering &ldquo;Brag Document&rdquo;:</strong> strong developers keep a private Markdown log (just like your course <code>perf-log.md</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a>) recording every baseline, root cause, before&ndash;after p95, and cost saved. At performance review or job-change time, writing a sharp CV takes 15 minutes instead of trying to remember what you did six months ago.</li>
</ol>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &ldquo;Walk me through a performance problem you fixed in your project. How did you prove it actually got faster?&rdquo;</strong>
    <br><em>Model answer:</em> Use the 5-beat STAR structure: state the 5-endpoint open-model baseline (<code>v0</code>: 0/5 SLOs passed, <code>dropped=163</code>, <code>EL Lag p95=992 ms</code>), name the ranked bottlenecks (N+1 + missing indexes, wildcard scan, sync <code>pbkdf2Sync</code>), explain that you fixed them one at a time and re-measured on the exact same workload, and finish with <code>v5</code> results (5/5 PASS at 150 RPS, 6.7&times; fewer DB calls) plus the CI guard.
    <br><em>Follow-up &ldquo;why&rdquo; probe:</em> &ldquo;Why didn&rsquo;t you just increase the database connection pool size first?&rdquo; &rarr; Cite Lesson 14.2: increasing pool size before fixing N+1/Seq Scans only shifts waiting from the app queue into PostgreSQL CPU thrashing.
    <br><em>Common mistake:</em> Saying &ldquo;we added Redis and indexes and it felt much smoother&rdquo; with zero before/after p95 or workload details.</li>

  <li><strong>[Junior / 1&ndash;2 years] &ldquo;Your team added a k6 smoke test in GitHub Actions, but a PR with an N+1 query still passed CI and slowed down production. Why did that happen and how do you fix it?&rdquo;</strong>
    <br><em>Model answer:</em> Two causes: (a) CI runs against a tiny seed database where 13 indexed queries finish in &lt;3 ms (just like PR #102 in Demo 3: <code>0.7 ms &lt;= 40 ms</code>), and (b) shared GitHub-hosted runners have CPU steal so HTTP latency ceilings must be kept wide to avoid false alarms. Fix: add a deterministic <strong>structural SQL query-count assertion per endpoint</strong> (<code>sql_per_list &lt;= 2</code>) in PR CI, and keep a nightly full-dataset staging run for realistic latency.
    <br><em>Follow-up &ldquo;why&rdquo; probe:</em> &ldquo;What about a developer accidentally switching async crypto back to sync?&rdquo; &rarr; Add an Event Loop Lag p95 threshold (caught PR #103 at <code>42.8 ms &gt; 25 ms</code> even when HTTP latency looked fine).
    <br><em>Common mistake:</em> Suggesting tightening the shared-runner HTTP p95 threshold from 80 ms down to 5 ms (which causes constant flaky false failures and makes the team disable the job).</li>

  <li><strong>[Mid / 2&ndash;3 years] &ldquo;Our staging load test shows v5 handles 590 RPS on a normal traffic mix. Can we safely handle 300 RPS on registration morning?&rdquo;</strong>
    <br><em>Model answer:</em> No &mdash; you cannot extrapolate peak-morning capacity from a normal read-heavy mix. Registration morning shifts traffic toward writes (invalidating read caches and increasing DB locks) and logins (saturating password-hashing CPU/libuv threads). Re-run the breakpoint scan with the <em>peak mix</em> (e.g., 35% write / 15% login), apply staging-to-production parity adjustments, and cap safe capacity at 65&ndash;70% headroom (<code>RPS_SAFE</code>) before signing off.
    <br><em>Follow-up &ldquo;why&rdquo; probe:</em> &ldquo;How do you decide whether to optimise code further vs upgrade the VPS?&rdquo; &rarr; Compare cost-per-1,000-requests and engineering lead time against capacity runway: fix obvious O(N) bugs first, then scale hardware when CPU/DB is genuinely near its physical ceiling (Lesson 12.2).
    <br><em>Common mistake:</em> Treating RPS as a single constant number independent of endpoint mix, payload size, and cache hit ratio.</li>

  <li><strong>[Senior / SRE 3+ years] &ldquo;How do you design a performance culture across 5 backend squads so regressions stop reaching production without slowing down daily PR velocity?&rdquo;</strong>
    <br><em>Model answer:</em> Split fast deterministic PR guards (&lt;60 s: smoke k6 + SQL query-count budget + EL lag/GC check + <code>CODEOWNERS</code> on threshold files) from asynchronous nightly full-load &amp; soak tests on dedicated staging that auto-post trend diffs to Slack and Prometheus. Attach a clear SLO owner to every Tier-0/Tier-1 endpoint, run monthly headroom reviews against growth forecasts, and treat severe latency breaches as formal postmortems.
    <br><em>Follow-up &ldquo;why&rdquo; probe:</em> &ldquo;How do you prove your CI gate itself actually works and hasn&rsquo;t silently broken?&rdquo; &rarr; Periodically run synthetic regression drills (like PR #102/#103) and enforce <code>http_reqs count&gt;0</code> + <code>dropped_iterations==0</code> so an empty or broken test never reports a green PASS.
    <br><em>Common mistake:</em> Putting a 15-minute stress test directly on every PR (blocking developer productivity) or letting thresholds live unprotected where anyone can raise them to unblock a merge.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Generate your own Before&ndash;After Capstone Report:</strong> run <code>node chay/perf-14-4-bao-cao/01-before-after-capstone-report.mjs</code> on your machine (requires Node 22+ and <code>redis-server</code> via <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). Open <code>chay/perf-14-4-bao-cao/capstone-report-v0-vs-v5.json</code> and record your machine&rsquo;s <code>v0</code> vs <code>v5</code> <code>p95</code>, delivered RPS, and Redis hit ratio into your course <code>perf-log.md</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a>).</li>
  <li><strong>Test sensitivity in the Peak Capacity Forecast:</strong> run <code>node chay/perf-14-4-bao-cao/02-peak-capacity-forecast.mjs</code> and inspect <code>chay/perf-14-4-bao-cao/capacity-forecast.json</code>. Next, temporarily edit <code>HEADROOM_FACTOR</code> (from <code>0.65</code> to <code>0.70</code>) and <code>SEMESTER_GROWTH_RATE</code> (from <code>0.18</code> to <code>0.25</code>) inside <code>02-peak-capacity-forecast.mjs</code>, re-run, and observe how many semesters earlier the upgrade trigger fires (then restore the original values).</li>
  <li><strong>Prove the CI guard catches regressions with exit code 99:</strong> run <code>node chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs</code>, then test single-PR CI mode with <code>node chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs --pr pr102; echo &quot;exit=&#36;?&quot;</code> and <code>--pr pr103</code>. Inspect <code>chay/perf-14-4-bao-cao/ci-smoke-summary.json</code> and check how <code>CI_THRESHOLDS.maxQueriesPerListReq</code> and <code>CI_THRESHOLDS.maxElLagP95Ms</code> blocked bugs that HTTP latency alone missed.</li>
  <li><strong>Assemble your final portfolio summary &amp; 90-second pitch:</strong> write a 1-page Markdown report in your repo combining the Before&ndash;After table, Peak Capacity table, CI workflow snippet, and 3 CV bullets using <em>your own measured numbers</em>, then record a 90-second voice memo rehearsing your STAR story (linking back to <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">IT Interview Prep 1.3 &mdash; GitHub &amp; Portfolio</a>).</li>
</ol>
<p><strong>Done when:</strong> all three JSON artifacts (<code>capstone-report-v0-vs-v5.json</code>, <code>capacity-forecast.json</code>, <code>ci-smoke-summary.json</code>) exist from your own run, <code>--pr pr102</code> returns OS exit code <code>99</code> while <code>--pr pr101</code> returns <code>0</code>, and your <code>perf-log.md</code> contains a complete 1-page capstone report + 90-second STAR script with zero unmeasured claims.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Before&ndash;After Scorecard</span><span class="v">A structured table comparing baseline (v0) and optimised (v5) p50/p95/p99, error rate, throughput, and resource usage under the exact same workload.</span></div>
<div class="kv"><span class="k">RPS_SLO</span><span class="v">The highest contiguous request rate at which every endpoint still satisfies its latency and error-rate SLO with zero dropped iterations.</span></div>
<div class="kv"><span class="k">RPS_SAFE (Headroom Ceiling)</span><span class="v">The planning capacity target set at 60&ndash;70% of <code>RPS_SLO</code>, reserving 30&ndash;40% buffer for spikes, GC pauses, and failover.</span></div>
<div class="kv"><span class="k">Peak Mix Shift</span><span class="v">The change in endpoint ratios during peak events (e.g., more writes and logins at 07:00), which lowers safe RPS compared to normal daytime traffic.</span></div>
<div class="kv"><span class="k">Capacity Runway &amp; Trigger</span><span class="v">How many periods (months or semesters) remain before compound growth hits <code>RPS_SAFE</code>, minus infrastructure provisioning lead time.</span></div>
<div class="kv"><span class="k">Structural Performance Budget</span><span class="v">Deterministic CI checks (such as max SQL queries per endpoint or Event Loop Lag ceiling) that catch regressions even on tiny CI datasets.</span></div>
<div class="kv"><span class="k">k6 Exit Code 99</span><span class="v">The standard non-zero exit code returned by Grafana k6 when any threshold fails, signalling CI pipelines like GitHub Actions to block merge.</span></div>
<div class="kv"><span class="k">Sanitised Portfolio Report</span><span class="v">A public-safe version of a performance report that keeps methodology and measured deltas while stripping internal IPs, hostnames, and live rate limits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An optimisation is only complete when backed by a <strong>reproducible before&ndash;after report</strong> showing per-endpoint <code>p95</code>/<code>p99</code>, delivered RPS, <code>dropped == 0</code>, resource shift, and honest trade-offs.</li>
  <li>Demo 1 proved RoomFlow <code>v0 &rarr; v5</code> moved from <code>0/5</code> to <code>5/5 PASS</code> at <code>150 RPS</code>, cutting DB queries <code>6.7&times;</code> (with <code>96.4%</code> Redis hit ratio) and dropping Event Loop Lag from <code>991.95 ms</code> to <code>10.99 ms</code>.</li>
  <li>Peak-season capacity must be scanned using the <strong>peak-day endpoint mix</strong> (Demo 2: 07:00 write/login surge hit a cliff at <code>600 RPS</code> with <code>login = 1,134 ms</code> even though Normal Mix passed <code>600 RPS</code>), then discounted for hardware parity and capped at <code>65%</code> headroom.</li>
  <li>A strong CI guard pairs <strong>k6 HTTP thresholds (exit code <code>99</code>)</strong> with <strong>structural SQL query-count and Event Loop Lag budgets</strong> &mdash; Demo 3 proved HTTP latency alone misses silent N+1 (<code>0.7 ms</code>) and sync crypto on small CI datasets.</li>
  <li>Protect threshold files with <code>CODEOWNERS</code>, test your CI gate with intentional bad PRs, and sanitise public reports so attackers cannot map your exact production breakpoints.</li>
  <li>In interviews, tell a 90-second 5-beat STAR story anchored in real before&ndash;after numbers, ranked bottlenecks, honest trade-offs, and the CI guard that keeps the system fast.</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages</span><span class="lc-sub">A textbook real-world performance report with exact before/after p99 latency, node count, and request-coalescing architecture.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for scenarios, thresholds, exit code 99, summary export, and CI integration with GitHub Actions.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">How the Four Golden Signals tie load-test reports, production dashboards, and capacity planning together.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Alerting on SLOs</span><span class="lc-sub">Turning SLOs into actionable pass/fail gates and alerts without creating noisy false alarms.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected &mdash; Reliability Pillar</span><span class="lc-sub">Industry practices for capacity planning, automated recovery verification, and change-safety gates before peak events.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem &mdash; 18 November 2025 Outage</span><span class="lc-sub">Real incident showing why structural capacity budgets and validation gates must cover even internally generated data.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 &middot; Bài 14.4 &middot; Tổng kết dự án cuối khoá</span>
<h2>Biến con số thành bằng chứng: báo cáo trước&ndash;sau, dung lượng mùa cao điểm, chốt chặn CI và câu chuyện phỏng vấn</h2>
<p class="lead">Bạn đã khoá một Mốc ban đầu (Baseline v0) trung thực ở Bài 14.1, tìm đúng nút thắt ở Bài 14.2, và sửa từng thay đổi một có đo lại ở Bài 14.3. Nhưng đi làm thật, <strong>tối ưu mà không có báo cáo và chốt chặn thì chỉ hai tuần sau sẽ biến mất</strong>: đồng đội vô tình viết lại vòng lặp N+1, sếp vẫn không biết VPS có chịu nổi sáng 07:00 mở đăng ký môn hay không, còn lúc phỏng vấn thì cả tuần công sức thu lại thành một câu mơ hồ &ldquo;em có tối ưu cơ sở dữ liệu&rdquo;. Bài cuối khoá này giúp bạn đóng gói trọn bộ bốn sản phẩm ăn tiền nhất: <strong>bảng báo cáo trước&ndash;sau có số liệu và biểu đồ</strong>, <strong>ước lượng dung lượng mùa cao điểm</strong>, <strong>chốt chặn smoke k6 kèm ngưỡng cấu trúc trong CI</strong>, và <strong>câu chuyện 90 giây dùng thẳng cho CV cùng buổi phỏng vấn</strong>.</p>

<h3>1. Khép vòng dự án cuối khoá: vì sao sửa xong code vẫn chưa phải là xong việc</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 &mdash; Ước lượng nhanh bằng số đo thật</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design 1.3 &mdash; Mô hình chi phí VPS và cloud</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 &mdash; Cổng chất lượng &amp; check bắt buộc</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 &mdash; CI cho pull request</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Phỏng vấn IT 1.2 &mdash; Viết dự án trong CV</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Phỏng vấn IT 2.2 &mdash; Câu chuyện STAR có con số</a>: bạn đã nắm ước lượng trên giấy, cổng chất lượng GitHub Actions và khung kể STAR tổng quát. Bài này <strong>không giảng lại</strong> các nền tảng đó &mdash; mà ghép toàn bộ chúng với số đo thật của Chương 14 để xuất xưởng trọn bộ <strong>Hồ sơ Hiệu năng Cuối khoá (Capstone Performance Package)</strong> cho RoomFlow và chính trang web của bạn như <code>cuongthai.com</code>.</p></div>

<p>Hãy tưởng tượng <strong>quán phở sau đợt cải tạo bếp</strong>. Bạn mất hai tuần sắp lại bàn sơ chế, kéo nồi nước dùng lại gần cửa ra đồ và chia sẵn định lượng bánh phở. Nếu làm xong rồi gấp sổ đi về, ba chuyện rất thật sẽ xảy ra ngay trong tháng sau: (1) chủ quán hỏi &ldquo;Tết này khách đông gấp ba thì bếp chịu nổi không?&rdquo; &mdash; bạn chỉ biết gãi đầu đoán mò; (2) một phụ bếp mới vào tự ý đẩy kệ gia vị về góc cũ làm tốc độ ra bát tụt dần mà chẳng ai hay; (3) lúc đi xin quản lý chuỗi ba chi nhánh, bạn không có sổ tổng kết trước&ndash;sau xem thời gian khách chờ và số bát mỗi phút đã thay đổi ra sao. Bài 14.4 chốt gọn cả ba đầu việc đó trong một quy trình khép kín:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">14.1 &ndash; 14.3</span><span class="lz-t">Đo &amp; Tối ưu</span><span class="lz-d">Khoá <code>baseline-v0.json</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">14.1</a>), xếp hạng <code>bottlenecks-v0.json</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that">14.2</a>), và sửa từng bước index/N+1/pool/cache/async crypto (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">14.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Đầu ra 1</span><span class="lz-t">Báo cáo trước&ndash;sau</span><span class="lz-d">Một lượt đo tái lập được chứng minh v0 vs v5 trên cả 5 endpoint với p50/p95/p99, lỗi, thông lượng, dịch chuyển tài nguyên và biểu đồ cột tỉ lệ.</span></div>
<div class="lz-step"><span class="lz-k">Đầu ra 2</span><span class="lz-t">Dự báo cao điểm</span><span class="lz-d">Quét điểm gãy theo bậc tải cho cả ngày thường lẫn 07:00 cao điểm &rarr; rút <code>RPS_SAFE</code> (khoảng trống 65%), đường băng theo học kỳ và mốc nâng cấp.</span></div>
<div class="lz-step"><span class="lz-k">Đầu ra 3</span><span class="lz-t">Chốt chặn CI</span><span class="lz-d">Smoke k6 kèm ngưỡng + ngân sách số câu SQL và độ trễ vòng lặp sự kiện (Event Loop Lag) trên mỗi PR để thoái lui tự thất bại bằng mã thoát <code>99</code>.</span></div>
<div class="lz-step"><span class="lz-k">Đầu ra 4</span><span class="lz-t">Câu chuyện phỏng vấn</span><span class="lz-d">Gạch đầu dòng CV đã làm sạch dữ liệu nhạy cảm, bài kể STAR 90 giây và bộ trả lời câu hỏi đào sâu về đánh đổi kỹ thuật.</span></div>
</div>

<h3>2. Lập báo cáo hiệu năng trước&ndash;sau có số liệu và biểu đồ thuyết phục tech lead (Demo 1)</h3>

<p>Rất nhiều báo cáo hiệu năng của sinh viên bị gạt ngay từ trang đầu vì hai thái cực: hoặc dán 40 ảnh chụp màn hình log thô không có kết luận, hoặc chỉ viết đúng một dòng &ldquo;thời gian phản hồi trung bình giảm 95%&rdquo;. Một tech lead (trưởng nhóm kỹ thuật) hay SRE (Site Reliability Engineer &mdash; kỹ sư độ tin cậy hệ thống) đọc hàng chục tài liệu mỗi tuần; họ cần <strong>cấu trúc báo cáo 5 tầng</strong> để sếp đọc 10 dòng đầu trong 30 giây là chốt được quyết định, còn kỹ sư khó tính soi xuống dưới vẫn kiểm chứng được từng con số:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 &mdash; Tóm tắt điều hành (5 dòng)</span><span class="lz-v">Hệ thống mục tiêu, ngày đo &amp; mã commit (<code>v0</code> vs <code>v5</code>), kết quả đạt SLO (<code>0/5 &rarr; 5/5 ĐẠT</code>), thông lượng thực tế và khuyến nghị Go / No-Go cho đợt ra mắt cao điểm.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 &mdash; Bảng trước&ndash;sau &amp; Biểu đồ</span><span class="lz-v">Đặt cả 5 endpoint cạnh nhau (<code>p95</code>, <code>p99</code>, <code>Err%</code>, mục tiêu SLO, hệ số tăng tốc) kèm biểu đồ cột trực quan và một dòng chỉ rõ <em>sửa gì</em> kéo <em>dòng nào</em> xuống.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 &mdash; Dịch chuyển tài nguyên</span><span class="lz-v">Chứng minh kết quả là thật chứ không phải trúng cache giả hay trả lỗi 500 nhanh: CPU% ứng dụng, ELU (Event Loop Utilization &mdash; tỉ lệ bận vòng lặp sự kiện), Event Loop Lag p95, tổng số truy vấn DB và tỉ lệ trúng cache Redis.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 &mdash; Phương pháp đo &amp; Đánh đổi</span><span class="lz-v">Phần cứng, phiên bản Node/DB/Redis, cỡ dữ liệu (100.000 dòng bookings), mô hình tải mở, cửa sổ làm nóng (warm-up), kiểm tra hợp lệ <code>dropped_iterations == 0</code>, và nêu thẳng đánh đổi (độ trễ dữ liệu cũ 15 giây của Redis TTL, chi phí đĩa cho index phụ).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 5 &mdash; Tệp chứng cứ tái lập được</span><span class="lz-v">Lệnh chạy lại chính xác, sổ cái JSON đã lưu (<code>capstone-report-v0-vs-v5.json</code>) và đường dẫn kịch bản k6 / ảnh chụp Grafana.</span></div>
</div>

<p>Hãy chạy thật để sinh ra một <strong>Báo cáo Trước (v0) &ndash; Sau (v5)</strong> đầy đủ ngay trên máy bạn. Demo 1 gieo đúng tập dữ liệu RoomFlow (60 phòng, 1.000 sinh viên, 100.000 lượt đặt phòng) trên SQLite chế độ WAL chạy cùng một máy chủ <strong>Redis 8.2.2 thật</strong> qua <code>cong-cu/redis-tam.mjs</code> (bạn cần thư mục <code>cong-cu/</code> với <code>redis-tam.mjs</code> và <code>pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 &mdash; Dựng lab</a>). Script bật máy chủ API RoomFlow ở một tiến trình con tách biệt trên <code>127.0.0.1:19737</code>, bắn cùng một <strong>kịch bản mô hình mở 150 RPS</strong> (45% list, 22% search, 18% detail, 10% write, 5% login; bỏ qua 1 giây làm nóng, đo 3 giây) lần lượt vào <code>v0</code> (chưa index, <code>list</code> bị N+1, <code>search</code> quét wildcard <code>LIKE</code>, <code>login</code> dùng <code>pbkdf2Sync</code> đồng bộ) rồi tới <code>v5</code> (4 index tổng hợp, gộp N+1 thành một câu <code>LEFT JOIN / GROUP BY</code>, cache đọc Redis 8.2.2 có gom request trùng single-flight chống stampede &amp; xoá cache khi ghi, và <code>crypto.pbkdf2</code> bất đồng bộ trên luồng libuv):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy Demo 1 trên máy bạn (cần Node 22+ và redis-server qua cong-cu/redis-tam.mjs ở Bài 0.3)</span>
node chay/perf-14-4-bao-cao/01-before-after-capstone-report.mjs</code></pre>

<p>Đoạn mã cốt lõi trích từ <code>chay/perf-14-4-bao-cao/01-before-after-capstone-report.mjs</code> (cho thấy cách <code>v0</code> và <code>v5</code> dùng chung bộ phát tải mở, chống stampede bằng <code>inflightCache</code> và vẽ biểu đồ cột tỉ lệ từ số đo thật):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/perf-14-4-bao-cao/01-before-after-capstone-report.mjs</span>
export const ENDPOINT_SLOS = [
  { key: &#39;list&#39;,   weight: 45, sloP95Ms: 60,  sloErrPct: 0.5 },
  { key: &#39;search&#39;, weight: 22, sloP95Ms: 120, sloErrPct: 0.5 },
  { key: &#39;detail&#39;, weight: 18, sloP95Ms: 50,  sloErrPct: 0.5 },
  { key: &#39;write&#39;,  weight: 10, sloP95Ms: 150, sloErrPct: 0.5 },
  { key: &#39;login&#39;,  weight: 5,  sloP95Ms: 250, sloErrPct: 0.5 },
];

<span class="tok-comment">// Bản v5 đọc qua Redis 8.2.2 kèm gom request trùng (single-flight chống stampede)</span>
async function cachedJson(key, ttlSec, loader) {
  const raw = await redis.get(key);
  if (raw !== null) { cacheHits++; return JSON.parse(raw); }
  cacheMisses++;
  if (inflightCache.has(key)) return inflightCache.get(key);
  const p = (async () =&gt; {
    const val = loader();
    await redis.set(key, JSON.stringify(val), &#39;EX&#39;, ttlSec);
    return val;
  })().finally(() =&gt; inflightCache.delete(key));
  inflightCache.set(key, p);
  return p;
}

<span class="tok-comment">// Hàm vẽ biểu đồ cột tỉ lệ p95 cho báo cáo terminal &amp; Markdown</span>
function makeBar(ms, maxMs, width = 24) {
  const n = Math.max(1, Math.round((ms / Math.max(1, maxMs)) * width));
  return &#39;#&#39;.repeat(Math.min(width, n));
}</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, SQLite WAL 100.000 dòng, Redis 8.2.2, một lần chạy &mdash; máy bạn sẽ ra con số tuyệt đối khác):</p>

<div class="out">=== DEMO 1: CAPSTONE BEFORE (v0) VS AFTER (v5) REPORT (SQLite 100k WAL + Redis 8.2.2) ===
Env: darwin arm64 | Node v26.8.1 | SQLite WAL 100k rows | Redis 8.2.2
Workload: Open-model 150 RPS (45% list, 22% search, 18% detail, 10% write, 5% login) | Warmup 1000ms -&gt; Measure 3000ms

--- 1. BEFORE (v0) VS AFTER (v5) ENDPOINT SCORECARD ---
  Endpoint   SLO(p95)   v0 p95(ms)   v5 p95(ms)   Speedup    v0 p99(ms)   v5 p99(ms)   Status (v0 -&gt; v5)
  list      &lt;= 60ms        6424ms         2.2ms   2920.0x       6641.4ms         2.7ms   FAIL -&gt; PASS
  search    &lt;=120ms      6373.6ms         1.6ms   3983.5x       6649.7ms        15.6ms   FAIL -&gt; PASS
  detail    &lt;= 50ms        6384ms         0.9ms   7093.3x       6595.9ms          12ms   FAIL -&gt; PASS
  write     &lt;=150ms      6471.2ms         1.1ms   5882.9x         6647ms         1.1ms   FAIL -&gt; PASS
  login     &lt;=250ms      6710.3ms          33ms    203.3x       6710.3ms        52.8ms   FAIL -&gt; PASS
  GLOBAL     5/5 PASS      6398.5ms          30ms    213.3x       6649.7ms        31.7ms   0/5 -&gt; 5/5

--- 2. SYSTEM TELEMETRY &amp; RESOURCE SHIFT (v0 -&gt; v5) ---
  Throughput (delivered) : 34.9 RPS (dropped=163) -&gt; 150.3 RPS (dropped=0)
  App CPU &amp; ELU          : CPU=99.6% ELU=100% -&gt; CPU=30% ELU=7.3%
  Node.js Event Loop Lag : p95=991.95ms -&gt; p95=10.99ms
  DB Queries per 3s run  : 1915 queries -&gt; 284 queries (6.7x fewer DB calls)
  Redis Read Cache (v5)  : hits=291 misses=11 hitRatio=96.4%

--- 3. VISUAL LATENCY REDUCTION CHART (p95 ms, proportional scale) ---
  list    v0 | #######################  6424 ms
          v5 | #                        2.2 ms (SLO &lt;= 60 ms)
  search  v0 | #######################  6373.6 ms
          v5 | #                        1.6 ms (SLO &lt;= 120 ms)
  detail  v0 | #######################  6384 ms
          v5 | #                        0.9 ms (SLO &lt;= 50 ms)
  write   v0 | #######################  6471.2 ms
          v5 | #                        1.1 ms (SLO &lt;= 150 ms)
  login   v0 | ######################## 6710.3 ms
          v5 | #                        33 ms (SLO &lt;= 250 ms)

Saved capstone report artifact: chay/perf-14-4-bao-cao/capstone-report-v0-vs-v5.json</div>

<p>Hãy đọc từng khối của kết quả trên bằng con mắt của một kỹ sư đi duyệt báo cáo &mdash; bạn sẽ thấy nó thuyết phục hơn câu &ldquo;nhanh hơn X%&rdquo; gấp nhiều lần:</p>
<ul>
  <li><strong>Thông lượng thực tế tăng 4,3 lần trong khi độ trễ đuôi sụp hẳn xuống:</strong> ở <code>v0</code>, máy chủ nghẽn cứng ở <code>CPU=99,6%</code> và <code>ELU=100%</code>, chỉ nuốt nổi <code>34,9 RPS</code>, làm máy phát tải mô hình mở phải bỏ rơi <code>163</code> request và kéo độ trễ vòng lặp sự kiện (Event Loop Lag) lên <code>991,95 ms</code>. Sang <code>v5</code>, trên đúng phần cứng đó, API nuốt trọn <code>150,3 RPS</code> với <code>dropped=0</code>, <code>ELU=7,3%</code> và đạt <code>5/5 PASS</code> toàn bộ bảng SLO.</li>
  <li><strong>Vì sao <code>detail</code> và <code>write</code> nhanh hơn hàng nghìn lần dù không hề được cache Redis:</strong> ở <code>v0</code>, hai tuyến này là <em>nạn nhân vô tội</em> phải xếp hàng dài sau các câu quét toàn bảng do N+1 và cú chặn luồng của <code>pbkdf2Sync</code> (y hệt điều bạn đã chứng kiến trên PostgreSQL 14.19 ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Bài 14.1</a> khi <code>detail</code> vọt lên <code>334,7 ms</code> do đứng sau hàng đợi pool dài 130). Khi index tổng hợp + Redis (tỉ lệ trúng <code>96,4%</code>) kéo số truy vấn DB từ <code>1.915</code> (cho 287 request hoàn tất) xuống còn <code>284</code> (cho đủ 450 request) và <code>pbkdf2</code> bất đồng bộ giải phóng luồng chính, <code>detail p95</code> tụt còn <code>0,9 ms</code> còn <code>write p95</code> còn <code>1,1 ms</code>.</li>
  <li><strong>Gắn nhật ký đóng góp từng bước:</strong> khi gửi bảng v0 &rarr; v5 cho tech lead, luôn đính kèm bảng nhật ký từng thay đổi của <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-3-toi-uu">Bài 14.3</a> (Bước 1 sửa N+1 &rarr; Bước 2 thêm index &rarr; Bước 3 chuyển <code>pbkdf2</code> bất đồng bộ &rarr; Bước 4 thêm Redis cache + xoá cache khi ghi &rarr; Bước 5 chỉnh cỡ pool) để người đọc thấy rõ <em>từng thay đổi đóng góp bao nhiêu</em> và <em>cái giá đi kèm là gì</em> (ví dụ độ trễ dữ liệu cũ tối đa 15 giây cho tìm kiếm).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Báo cáo &ldquo;độ trễ trung bình giảm 99%&rdquo; hoặc giấu nhẹm <code>dropped_iterations</code> và đánh đổi.</strong> Hai cách nhanh nhất làm bạn mất điểm trước tech lead và phỏng vấn viên: (1) chỉ trích số trung bình thay vì <code>p95</code>/<code>p99</code> theo từng endpoint (xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>), hoặc (2) giấu việc <code>v0</code> bị rơi <code>163</code> lượt đo hay <code>search</code> xuống <code>1,6 ms</code> có công lớn của Redis cache 6 từ khoá lặp lại. Luôn ghi rõ <code>dropped</code>, tỉ lệ trúng cache, cỡ dữ liệu và độ tươi dữ liệu ngay cạnh bảng tăng tốc &mdash; sự trung thực mới là thứ khiến người có kinh nghiệm tin con số của bạn.</p></div>

<h3>3. Ước lượng dung lượng mùa cao điểm: từ điểm gãy đo thật tới đường băng học kỳ (Demo 2)</h3>

<p>Tech lead xem xong bảng trước&ndash;sau, gật đầu rồi hỏi ngay câu quan trọng nhất: <strong>&ldquo;Tốt rồi, 150 RPS qua mượt. Vậy 07:00 sáng mở đăng ký phòng lab đầu kỳ hệ thống có trụ nổi không &mdash; và mấy học kỳ nữa thì phải nâng cấp VPS?&rdquo;</strong></p>

<p>Đừng bao giờ trả lời kiểu &ldquo;chạy được 150 RPS chắc là ổn ạ!&rdquo;. Hãy nhớ bài học từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a>: lưu lượng ngày thường (45% list, 10% write, 5% login) rất khác <strong>giờ vàng 07:00 mở đăng ký</strong>, lúc sinh viên đổ dồn vào <code>POST /api/v1/auth/login</code> (tăng 3 lần lên 15%) và bấm <code>POST /api/v1/bookings</code> liên tục (tăng 3,5 lần lên 35%), vừa liên tục xoá cache danh sách trên Redis vừa ép chặt bể 4 luồng libuv băm mật khẩu của Node.js!</p>

<p>Để trả lời bằng số liệu bảo vệ được trước hội đồng, hãy đi đúng quy trình 4 bước từ phép đo điểm gãy (breakpoint test) tới lịch nâng cấp hạ tầng:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét điểm gãy (2 tỉ lệ)</span><span class="lz-d">Tăng bậc tải mở (150 &rarr; 300 &rarr; 450 &rarr; 600 RPS) cho cả Ngày thường lẫn Cao điểm 07:00. Lấy <code>RPS_SLO</code> đơn điệu (bậc cao nhất liên tiếp còn đạt SLO).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chiết khấu phần cứng</span><span class="lz-d">Nếu đo trên laptop mạnh thay vì VPS thật, nhân hệ số chiết khấu thận trọng (vd <code>0,70&times;</code>) và ghi công khai thành giả định để kiểm chứng lại trên staging.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Luật khoảng trống 65%</span><span class="lz-d">Nhân <code>RPS_SLO</code> ước tính trên VPS với <code>0,65</code> ra <code>RPS_SAFE</code>, chừa 35% vùng đệm cho sóng ngắn, GC dừng và tác vụ nền.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đường băng &amp; Mốc kích hoạt</span><span class="lz-d">Tính <code>Runway = ln(RPS_SAFE / PeakDemand) / ln(1 + g)</code> rồi trừ thời gian chuẩn bị hạ tầng (1 học kỳ) để nâng cấp <em>trước</em> khi sập.</span></div>
</div>

<p>Hãy chạy Demo 2 (<code>chay/perf-14-4-bao-cao/02-peak-capacity-forecast.mjs</code>, dùng <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>) để nhìn tận mắt vách đá điểm gãy xuất hiện trên RoomFlow v5 khi chuyển từ tỉ lệ Ngày thường sang Cao điểm 07:00:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy Demo 2: quét điểm gãy theo bậc tải + tính bảng đường băng mùa cao điểm</span>
node chay/perf-14-4-bao-cao/02-peak-capacity-forecast.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/perf-14-4-bao-cao/02-peak-capacity-forecast.mjs</span>
export const HEADROOM_FACTOR = 0.65;       <span class="tok-comment">// Giữ tải mục tiêu &lt;= 65% RPS_SLO (chừa 35% đệm)</span>
export const VPS_DISCOUNT = 0.70;          <span class="tok-comment">// Hệ số chiết khấu thận trọng từ máy dev sang 1 VPS</span>
export const SEMESTER_GROWTH_RATE = 0.18;  <span class="tok-comment">// Tăng trưởng nhu cầu cao điểm +18% mỗi học kỳ</span>
export const SCALE_LEAD_SEMESTERS = 1.0;   <span class="tok-comment">// Cần 1 học kỳ chuẩn bị &amp; kiểm thử nâng cấp</span>

<span class="tok-comment">// Lấy RPS_SLO đơn điệu: chạm bậc FAIL đầu tiên thì dừng nâng trần</span>
let peakRpsSlo = 0;
let peakBroken = false;
for (const rps of [150, 300, 450, 600]) {
  const r = await runStep(agent, rps, 1200, peakPicker);
  if (r.pass &amp;&amp; !peakBroken) peakRpsSlo = r.actualRps;
  else if (!r.pass) peakBroken = true;
}

const estPeakSlo = Number((peakRpsSlo * VPS_DISCOUNT).toFixed(1));
const peakRpsSafe = Number((estPeakSlo * HEADROOM_FACTOR).toFixed(1));
const runway = Math.log(peakRpsSafe / demandRps) / Math.log(1 + SEMESTER_GROWTH_RATE);</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, SQLite WAL <code>synchronous=FULL</code>, Redis 8.2.2, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: PEAK-SEASON CAPACITY FORECAST FROM MEASURED v5 BREAKPOINT ===
Env: darwin arm64 | Node v26.8.1 | SQLite WAL (synchronous=FULL) | Redis 8.2.2

--- 1. STEP-LOAD SCAN: NORMAL DAY MIX (45/22/18/10/5) ---
  Target   Actual   Drop   Err%   list    write   login   CacheHit   SQL/run   SLO
   150RPS  150.8RPS     0    0.0%    2.4ms    2.7ms    73.6ms     96.7%       113    PASS
   300RPS  296.8RPS     0    0.0%    2.2ms    2.6ms    42.3ms     96.7%       227    PASS
   450RPS  442.4RPS     0    0.0%    1.5ms    0.8ms    35.1ms     96.7%       340    PASS
   600RPS  594.1RPS     0    0.0%    2.8ms    2.8ms    75.7ms     96.5%       455    PASS

--- 2. STEP-LOAD SCAN: 07:00 PEAK REGISTRATION MIX (25/15/10/35/15 — 3.5x WRITES + 3x LOGINS) ---
  Target   Actual   Drop   Err%   list    write   login   CacheHit   SQL/run   SLO
   150RPS  147.8RPS     0    0.0%    2.2ms    1.3ms    36.9ms     90.4%       194    PASS
   300RPS  295.8RPS     0    0.0%    1.8ms    0.9ms    36.9ms     88.9%       394    PASS
   450RPS  441.2RPS     0    0.0%    1.8ms    0.7ms    39.8ms     88.9%       591    PASS
   600RPS  302.7RPS     0    0.0%   99.2ms   96.9ms    1134ms     84.4%       783    FAIL (login(1134/250ms))

--- 3. PEAK-SEASON CAPACITY &amp; SEMESTER RUNWAY TABLE (EXPLICIT ASSUMPTIONS) ---
  Assumptions: dev-&gt;single-VPS discount=0.7x | headroom=65% | growth=+18%/semester | lead=1 sem
  Measured RPS_SLO (Normal Mix)      : 594.1 RPS (est. single VPS: 415.9 RPS)
  Measured RPS_SLO (07:00 Peak Mix)  : 441.2 RPS (est. single VPS: 308.8 RPS) -&gt; RPS_SAFE=200.7 RPS
  Scenario                                    Peak Demand   Util vs Safe   Runway(sem)   Action
  Current (1 campus, 1,200 students @ 07:00)       90 RPS        44.8%         4.8       OK (trigger upgrade at sem +3.8)
  Next Year (+2 campuses, 2,400 students)         180 RPS        89.7%         0.7       WARN (plan upgrade next semester)
  Full Rollout (4 campuses, 4,000 students)       300 RPS       149.5%           0       SCALE NOW (2x app + PgBouncer / bigger VPS)

Saved capacity forecast artifact: chay/perf-14-4-bao-cao/capacity-forecast.json</div>

<p>Nhìn kỹ dòng <code>600 RPS</code> ở <strong>Tỉ lệ Cao điểm 07:00</strong> &mdash; đúng một dòng đó giải thích vì sao ước lượng dung lượng dựa trên điểm gãy ăn đứt mọi phỏng đoán:</p>
<ul>
  <li>Ở tỉ lệ Ngày thường, mức <code>600 RPS</code> chạy nhẹ tênh tại <code>594,1 RPS</code> (<code>list=2,8 ms</code>, <code>login=75,7 ms</code>, <code>CacheHit=96,5%</code>).</li>
  <li>Ở tỉ lệ Cao điểm 07:00 (ghi tăng 3,5 lần + đăng nhập tăng 3 lần), bậc <code>450 RPS</code> vẫn đạt sạch (<code>441,2 RPS</code>, <code>login=39,8 ms</code>), nhưng sang <code>600 RPS</code> hệ thống đâm thẳng vào <strong>vách đá bão hoà</strong>: thông lượng thực tế <em>tụt ngược</em> từ <code>441,2</code> xuống <code>302,7 RPS</code>, tỉ lệ trúng Redis rớt từ <code>96,5%</code> xuống <code>84,4%</code> (do lệnh ghi liên tục xoá cache), số câu SQL tăng lên <code>783</code>, <code>list p95</code> nhảy 55 lần lên <code>99,2 ms</code> và <code>login p95</code> nổ vọt lên <strong><code>1.134 ms</code></strong> (vỡ trần 4 luồng libuv mặc định chạy <code>pbkdf2</code>).</li>
  <li><strong>Phép tính nhẩm nhu cầu công khai (để bạn tự thay số cho hệ thống của mình):</strong> giả sử 1 cơ sở có <code>1.200</code> sinh viên cùng mở cổng trong 120 giây đầu lúc 07:00, mỗi bạn phát sinh ~3 request (đăng nhập + xem danh sách + đặt phòng) kèm hệ số dồn sóng ngắn <code>3&times;</code>: <code>(1.200 &times; 3 / 120 s) &times; 3 = 90 RPS</code>. So với ngưỡng an toàn thận trọng <code>RPS_SAFE = 200,7 RPS</code> trên 1 VPS, 1 cơ sở mới dùng <code>44,8%</code> vùng an toàn (đường băng <code>4,8 học kỳ</code>, mốc kích hoạt nâng cấp ở học kỳ <code>+3,8</code>). Khi mở rộng lên 2.400 sinh viên (<code>180 RPS</code>), mức dùng vọt lên <code>89,7%</code> vùng an toàn (<code>WARN</code> &mdash; lên kế hoạch nâng cấp ở học kỳ tới), còn triển khai 4 cơ sở (<code>300 RPS</code>) đã vượt trần <code>149,5%</code> (<code>SCALE NOW</code>: tách ngang 2 bản app + PgBouncer hoặc nâng VPS nhiều vCPU hơn và tăng <code>UV_THREADPOOL_SIZE</code>, như phân tích ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a>). Phần vận hành thực chiến ngày cao điểm (phòng chờ ảo, cắt tính năng phụ, feature flag) bạn sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> và tự động co giãn (autoscaling) ở <a href="/courses/kubernetes">Kubernetes</a>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Dự báo dung lượng mùa cao điểm bằng tỉ lệ Ngày thường (<code>594,1 RPS</code>) thay vì tỉ lệ Cao điểm (<code>441,2 RPS</code>).</strong> Nếu lấy <code>594,1 &times; 0,70 &times; 0,65 = 270,3 RPS</code> làm ngưỡng an toàn, bạn sẽ tự tin ký duyệt kế hoạch mở rộng 2&ndash;3 cơ sở &mdash; để rồi đúng 07:00 sáng, cơn sóng đăng nhập gấp 3 và ghi gấp 3,5 đẩy hệ thống đâm sầm vào vách đá <code>login</code>. Luôn đo điểm gãy bằng <em>đúng tỉ lệ endpoint của ngày cao điểm</em>, không dùng tỉ lệ ngày thứ Ba bình thường.</p></div>

<h3>4. Khoá chặt thành quả: smoke k6 + threshold + chốt cấu trúc trong CI (Demo 3)</h3>

<p>Một sự thật phũ phàng khi đi làm: <strong>hiệu năng luôn tự xuống cấp âm thầm theo thời gian</strong>. Ba tuần sau khi bạn triển khai RoomFlow v5, một đồng đội thêm huy hiệu &ldquo;còn trống X chỗ&rdquo; trong <code>GET /api/v1/rooms</code> bằng vòng lặp <code>for</code> gọi Prisma, hoặc vô tình đổi <code>pbkdf2</code> về <code>pbkdf2Sync</code> khi sửa code đăng nhập. Unit test vẫn xanh. Review code nhìn qua vẫn đẹp. Tới sáng thứ Hai 07:00 thì toàn bộ công sức v5 đổ sông đổ bể.</p>

<p>Nối tiếp <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>, chốt chặn CI của dự án cuối khoá dùng <strong>ba lớp phòng thủ bổ trợ nhau</strong> để vừa chặn ngay lỗi nặng trên mọi PR, vừa bắt độ trôi hiệu năng nhẹ trên staging:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 1 &mdash; Smoke k6 + Ngưỡng trên mỗi PR (30&ndash;60 giây)</span><span class="lz-v">Chạy tự động trên từng pull request vào API dựng tạm + dữ liệu mẫu. So tỉ lệ lỗi HTTP (<code>&lt; 0,5%</code>) và trần <code>p95</code> đã nới theo nhiễu runner dùng chung; vỡ ngưỡng thì thoát mã <code>99</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2 &mdash; Chốt cấu trúc &amp; Runtime trên PR</span><span class="lz-v">Kiểm tra <strong>số câu SQL mỗi request</strong> (vd <code>&lt;= 2</code> cho <code>GET /rooms</code>) và <strong>Event Loop Lag p95</strong> (<code>&lt;= 25 ms</code>). Bắt chết lỗi N+1 và code chặn CPU ngay cả khi dữ liệu mẫu CI quá nhỏ làm độ trễ HTTP trông rất nhanh!</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 3 &mdash; Chạy đầy đủ theo lịch đêm trên Staging (5 phút)</span><span class="lz-v">Chạy trọn kịch bản mở 150 RPS trên staging cô lập (&gt;=100.000 dòng), đối chiếu với mốc <code>v5</code> đã khoá trong dải nhiễu <code>&plusmn;15%</code>, và bắn cảnh báo Slack/Discord khi hiệu năng tụt.</span></div>
</div>

<p>Dưới đây là kịch bản <strong>smoke Grafana k6 cho PR</strong> (<code>k6/roomflow-ci-smoke.js</code>) và <strong>workflow GitHub Actions</strong> đi kèm (<code>.github/workflows/roomflow-perf-guard.yml</code>). <em>(Đoạn này không chạy trực tiếp trên máy soạn vì máy soạn không cài <code>k6</code> và GitHub Actions runner; toàn bộ hành vi kiểm ngưỡng, mã thoát <code>99</code> và xuất bảng tóm tắt Markdown chạy thật ở Demo 3 ngay bên dưới.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/roomflow-ci-smoke.js — Kịch bản smoke chốt chặn PR cho RoomFlow v5 (Grafana k6)</span>
<span class="tok-comment">// (Không chạy trên máy soạn do chưa cài k6; hành vi tương đương chạy thật ở Demo 3 bên dưới.)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  scenarios: {
    warmup: {
      executor: &#39;constant-arrival-rate&#39;,
      exec: &#39;smokeMix&#39;,
      rate: 15,
      timeUnit: &#39;1s&#39;,
      duration: &#39;5s&#39;,
      preAllocatedVUs: 10,
      maxVUs: 20,
      gracefulStop: &#39;2s&#39;,
    },
    pr_smoke: {
      executor: &#39;constant-arrival-rate&#39;,
      exec: &#39;smokeMix&#39;,
      startTime: &#39;7s&#39;,
      rate: 40,
      timeUnit: &#39;1s&#39;,
      duration: &#39;25s&#39;,
      preAllocatedVUs: 20,
      maxVUs: 50,
    },
  },
  thresholds: {
    <span class="tok-comment">// Lọc đúng scenario:pr_smoke + expected_response:true (bỏ warm-up và lỗi 500 trả nhanh)</span>
    &#39;http_req_failed{scenario:pr_smoke}&#39;: [{ threshold: &#39;rate&lt;0.005&#39;, abortOnFail: true, delayAbortEval: &#39;10s&#39; }],
    &#39;http_req_duration{endpoint:list,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;80&#39;],
    &#39;http_req_duration{endpoint:search,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;120&#39;],
    &#39;http_req_duration{endpoint:detail,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;60&#39;],
    &#39;http_req_duration{endpoint:write,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;150&#39;],
    &#39;http_req_duration{endpoint:login,expected_response:true,scenario:pr_smoke}&#39;: [&#39;p(95)&lt;250&#39;],
    &#39;http_reqs{scenario:pr_smoke}&#39;: [&#39;count&gt;0&#39;],
    &#39;dropped_iterations&#39;: [&#39;count==0&#39;],
  },
};

export function smokeMix() {
  const roll = (__VU * 31 + __ITER * 37) % 100;
  if (roll &lt; 40) {
    const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms?page=1&amp;limit=12&#96;, { tags: { endpoint: &#39;list&#39; } });
    check(res, { &#39;list 200&#39;: (r) =&gt; r.status === 200 });
  } else if (roll &lt; 60) {
    const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/search?q=gpu&#96;, { tags: { endpoint: &#39;search&#39; } });
    check(res, { &#39;search 200&#39;: (r) =&gt; r.status === 200 });
  } else if (roll &lt; 75) {
    const res = http.get(&#96;&#36;{BASE_URL}/api/v1/rooms/&#36;{(__ITER % 24) + 1}&#96;, { tags: { endpoint: &#39;detail&#39; } });
    check(res, { &#39;detail 200&#39;: (r) =&gt; r.status === 200 });
  } else if (roll &lt; 85) {
    const payload = JSON.stringify({ roomId: (__ITER % 24) + 1, studentCode: &#96;SE18&#36;{__VU}&#36;{__ITER}&#96; });
    const res = http.post(&#96;&#36;{BASE_URL}/api/v1/bookings&#96;, payload, {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      tags: { endpoint: &#39;write&#39; },
    });
    check(res, { &#39;write 201&#39;: (r) =&gt; r.status === 201 });
  } else {
    const payload = JSON.stringify({ email: &#39;sv1@roomflow.local&#39;, password: &#39;roomflow-pass-2026&#39; });
    const res = http.post(&#96;&#36;{BASE_URL}/api/v1/auth/login&#96;, payload, {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      tags: { endpoint: &#39;login&#39; },
    });
    check(res, { &#39;login 200&#39;: (r) =&gt; r.status === 200 });
  }
}</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/roomflow-perf-guard.yml — Cổng chặn smoke hiệu năng bắt buộc trên mỗi PR</span>
<span class="tok-comment"># (Minh hoạ cấu hình CI — không chạy trên máy soạn; chốt chặn chạy thật ở Demo 3 bên dưới.)</span>
name: RoomFlow PR Perf Smoke Guard
on:
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  perf-smoke:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: &#39;22&#39;
      - uses: grafana/setup-k6-action@v1

      - name: Start RoomFlow API with seeded test DB
        shell: bash
        run: |
          npm ci
          npm run db:seed:ci
          node dist/server.js &amp;
          for i in &#36;(seq 1 30); do
            curl -sf http://127.0.0.1:3000/health &amp;&amp; break
            sleep 0.5
          done

      - name: Run k6 PR smoke with thresholds (exit 99 on breach)
        shell: bash
        run: |
          set -o pipefail
          k6 run -e BASE_URL=http://127.0.0.1:3000 --summary-export=k6-smoke-summary.json k6/roomflow-ci-smoke.js

      - name: Check structural SQL budget &amp; Event Loop Lag
        shell: bash
        run: |
          node scripts/check-structural-budget.mjs http://127.0.0.1:3000/internal/telemetry

      - name: Publish PR Step Summary
        if: always()
        shell: bash
        run: |
          node scripts/render-perf-summary.mjs k6-smoke-summary.json &gt;&gt; &quot;&#36;GITHUB_STEP_SUMMARY&quot;</code></pre>

<p>Giờ hãy chạy thật <strong>Demo 3</strong> (<code>chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs</code>) để tự mắt thấy vì sao Lớp 2 (ngân sách số câu SQL + độ trễ vòng lặp sự kiện) là thứ cứu bạn khi Lớp 1 (ngưỡng độ trễ HTTP) bị dữ liệu nhỏ của CI đánh lừa. Ta chạy thử ba PR đời thật vào bộ dữ liệu CI nhỏ gọn (12.000 dòng bookings trên <code>127.0.0.1:19749</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy Demo 3: kiểm duyệt PR #101 (sạch), PR #102 (N+1 ẩn), PR #103 (pbkdf2Sync chặn luồng)</span>
node chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs

<span class="tok-comment"># Chế độ CI từng PR: thoát thật bằng mã 99 khi vỡ ngưỡng (giống hệt Grafana k6)</span>
node chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs --pr pr102</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: CI SMOKE GUARD (LATENCY CEILING + SQL BUDGET + EL LAG) ===
Env: darwin arm64 | Node v26.8.1 | Smoke: 40 RPS x 1200ms (open model)
Thresholds: list&lt;=40ms | sql/list&lt;=2 | elLag&lt;=25ms | err&lt;=0.5%

  PR #101 (clean feature on v5)
    list_p95=1.4ms | detail_p95=0.8ms | login_p95=44.4ms | err=0%
    sql_per_list=1 | el_lag_p95=11.2ms | exit_code=0 (PASS)

  PR #102 (silent N+1 in GET /rooms)
    list_p95=0.7ms | detail_p95=0.8ms | login_p95=42.6ms | err=0%
    sql_per_list=13 | el_lag_p95=11.3ms | exit_code=99 (FAIL: sql_per_list=13&gt;2)

  PR #103 (sync pbkdf2Sync in /login)
    list_p95=1.2ms | detail_p95=0.8ms | login_p95=43.2ms | err=0%
    sql_per_list=1 | el_lag_p95=42.8ms | exit_code=99 (FAIL: el_lag_p95=42.8ms&gt;25ms)

--- GITHUB ACTIONS $GITHUB_STEP_SUMMARY MARKDOWN PREVIEW ---
| PR Commit | list p95 | sql/list | EL Lag p95 | Err% | Gate Exit |
|---|---:|---:|---:|---:|---|
| PR #101 (clean feature on v5) | 1.4 ms | 1 | 11.2 ms | 0% | &#96;0&#96; PASS |
| PR #102 (silent N+1 in GET /rooms) | 0.7 ms | 13 | 11.3 ms | 0% | &#96;99&#96; BLOCKED |
| PR #103 (sync pbkdf2Sync in /login) | 1.2 ms | 1 | 42.8 ms | 0% | &#96;99&#96; BLOCKED |

Saved CI summary artifact: chay/perf-14-4-bao-cao/ci-smoke-summary.json</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Chỉ đặt ngưỡng độ trễ HTTP trên cơ sở dữ liệu mẫu nhỏ của CI.</strong> Hãy nhìn lại chính số đo thật của Demo 3: trên 12.000 dòng của CI, <strong>PR #102</strong> lôi lại vòng lặp N+1 bắn tới 13 câu SQL mỗi request nhưng <code>list_p95</code> vẫn chỉ là <code>0,7 ms</code> (lọt thỏm dưới trần <code>40 ms</code>!), còn <strong>PR #103</strong> đổi ngược <code>pbkdf2</code> thành <code>pbkdf2Sync</code> đồng bộ nhưng ở tải smoke 40 RPS thì <code>list_p95</code> vẫn chỉ <code>1,2 ms</code> và <code>login_p95</code> là <code>43,2 ms</code>. Nếu chỉ kiểm độ trễ HTTP, CI đã đóng dấu <strong>XANH</strong> và gộp cả hai quả bom hẹn giờ vào nhánh chính! Chỉ khi ghép ngưỡng k6 với <strong>ngân sách số câu SQL (<code>sql_per_list &lt;= 2</code>)</strong> và <strong>độ trễ vòng lặp sự kiện (<code>el_lag_p95 &lt;= 25 ms</code>)</strong>, chốt chặn mới khoá cứng cả hai PR bằng mã thoát <code>99</code>.</p></div>

<div class="note-ct"><strong>Bài học thật từ <code>cuongthai.com</code>:</strong> ngày 02/07/2026, một bản build dựng dở lên production thiếu tuyến <code>/api/v1/gifs</code> gây lỗi 404; ngày 18/08/2026, dựng ảnh backend nhầm Dockerfile nền Alpine/musl trong khi Prisma cần glibc khiến build xanh, đẩy ảnh xanh, tráo container xanh rồi backend khởi động lại vô tận làm <strong>API chết 502 khoảng 7 phút</strong>. Từ đó rút ra luật bất di bất dịch: &ldquo;build xanh không có nghĩa là ảnh chạy được.&rdquo; Thêm cửa kiểm smoke-test sau deploy chặn 404 &mdash; và nâng cấp tư duy đó thành cổng smoke hiệu năng + chốt cấu trúc trong CI &mdash; biến một lần sửa lỗi đơn lẻ thành lưới an toàn vĩnh viễn.</div>

<h3>5. Kể dự án cuối khoá trong CV và buổi phỏng vấn</h3>

<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Bài 13.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a> bạn đã luyện trả lời câu hỏi lý thuyết và đọc flame graph hay kế hoạch EXPLAIN tại chỗ. Giờ bạn nắm trong tay vũ khí mạnh hơn mọi bài học thuộc: <strong>một dự án tối ưu đầu&ndash;cuối tự tay làm có số liệu trước&ndash;sau thật</strong>. Dù bạn sắp đi phỏng vấn thực tập OJT ở FPT Software hay ứng tuyển vị trí backend junior/mid, hãy đóng gói câu chuyện thành đúng 5 nhịp gọn gàng (~90 giây) để phỏng vấn viên thấy ngay tư duy kỹ sư thay vì đoán mò ăn may:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bối cảnh &amp; Mục tiêu (15 giây)</div><div class="lz-nsub">Nêu rõ hệ thống, công nghệ và nỗi đau nghiệp vụ: RoomFlow (Node.js/Express + PostgreSQL + Redis + nginx) chuẩn bị cho sáng 07:00 mở đăng ký phòng lab, cần 5 endpoint lõi giữ đúng SLO p95 dưới tải mở.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mốc ban đầu &amp; Chẩn đoán (20 giây)</div><div class="lz-nsub">Kể cách bạn đo <em>trước</em> khi sửa một dòng code nào: bắn tải mô hình mở 5 endpoint tỉ lệ thật (45/22/18/10/5), chụp CPU profile, soi <code>pg_stat_statements</code> và bảng USE. Chỉ đúng top 3 nguyên nhân gốc xếp theo tác động (N+1 + thiếu index tổng hợp, tìm kiếm wildcard quét toàn bảng, <code>pbkdf2Sync</code> đồng bộ).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sửa từng bước &amp; Đánh đổi (25 giây)</div><div class="lz-nsub">Trình bày theo đúng thứ tự ưu tiên (sửa SQL/index trước, chuyển băm mật khẩu bất đồng bộ, thêm Redis cache có single-flight + xoá cache khi ghi, cuối cùng mới chỉnh pool) và tự giác nêu một đánh đổi (độ tươi dữ liệu TTL 15 giây &amp; xoá cache khi ghi).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kết quả đo thật &amp; Dung lượng (15 giây)</div><div class="lz-nsub">Đọc số p95, thông lượng và khoảng trống thật (từ 0/5 lên 5/5 SLO đạt ở 150 RPS, 0 lượt bị rơi, giảm 6,7 lần truy vấn DB, và quét điểm gãy cao điểm chứng minh 1 cơ sở lúc 07:00 mới dùng 44,8% vùng an toàn).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chốt chặn chống thoái lui (15 giây)</div><div class="lz-nsub">Chốt hạ bằng sự trưởng thành: gắn smoke k6 + kiểm số câu SQL và Event Loop Lag trong GitHub Actions để PR sau không bao giờ lén mang N+1 hay code chặn luồng quay lại.</div></div></div>
</div>

<p>Dưới đây là mẫu gạch đầu dòng CV và bài kể 90 giây bạn có thể điều chỉnh ngay (điền mỗi chỗ &lt;…&gt; bằng <em>đúng số đo chạy trên máy hoặc staging của chính bạn</em> &mdash; không bao giờ chép số mình chưa tự đo!):</p>

<pre><code class="language-text">=== GẠCH ĐẦU DÒNG CV (chọn 2-3 ý, mỗi ý 1-2 dòng) ===
- Đo tải &lt;dự án của bạn&gt; (&lt;công nghệ&gt;) bằng kịch bản mô hình mở &lt;n&gt; endpoint
  (&lt;tốc độ&gt; RPS, &lt;số dòng&gt; dòng dữ liệu); tìm ra &lt;nút thắt đã chứng minh&gt;, đưa p95 của
  &lt;endpoint&gt; từ &lt;trước&gt; ms xuống &lt;sau&gt; ms, đạt SLO từ &lt;a&gt;/&lt;n&gt; lên &lt;b&gt;/&lt;n&gt;.
- Ước lượng sức chịu tải bằng cách tăng tải từng nấc: điểm gãy ở &lt;x&gt; RPS trên
  &lt;máy đã dùng&gt;, đặt trần vận hành ở &lt;y&gt;%.
- Thêm chốt chặn hiệu năng trong CI (ngưỡng k6 smoke + số câu SQL), làm đỏ pull request
  khi &lt;lỗi bạn đã thử&gt; quay lại.

=== BÀI KỂ PHỎNG VẤN 90 GIÂY (STAR + SỐ LIỆU) ===
Bối cảnh:  &lt;dự án của bạn&gt; phải chịu được &lt;lúc nào, lượng truy cập bao nhiêu&gt;.
Nhiệm vụ:  trước khi sửa code, em đặt SLO cho từng endpoint: &lt;mục tiêu của bạn&gt;.
Hành động: em chạy &lt;kịch bản&gt; và profile lúc đang chịu tải. Nguyên nhân lớn nhất là &lt;nguyên
           nhân&gt;, bằng chứng là &lt;biểu đồ, EXPLAIN hoặc profile&gt;. Em sửa từng thứ một rồi đo lại.
           &lt;Một thay đổi KHÔNG giúp gì, và em đã xử lý ra sao.&gt;
Kết quả:   p95 từ &lt;trước&gt; xuống &lt;sau&gt; trên &lt;máy, lượng dữ liệu, số lần chạy&gt;.
Giới hạn:  em chưa thử &lt;điều chưa thử&gt;. Bước tiếp theo em sẽ đo &lt;việc kế tiếp&gt;.
Nhờ AI:    nếu có dùng trợ lý AI, nói rõ phần nào và em đã kiểm lại bằng cách nào.</code></pre>

<h3>6. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>

<p>Kỹ sư vững nghề luôn lường trước những câu hỏi hóc búa và rủi ro sau khi bài đo đã xanh:</p>
<ul>
  <li><strong>Nếu quản lý sản phẩm (PO) đòi tắt cổng smoke hiệu năng trong CI vì &ldquo;mỗi PR bị chậm thêm 45 giây&rdquo; thì sao?</strong> Đừng tranh luận bằng cảm tính &mdash; đưa ra con số đánh đổi. Giữ bài smoke PR thật gọn dưới 45&ndash;60 giây (chỉ chạy Lớp 1 + 2 trên dữ liệu nhỏ), đẩy bài load test nặng 5 phút sang lịch chạy đêm trên staging (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>). Nhắc nhẹ rằng mất 45 giây chờ CI rẻ hơn rất nhiều so với 7 phút sập 502 trên production (như sự cố ngày 18/08/2026 của <code>cuongthai.com</code>) hay sập cổng lúc 07:00 sáng mở đăng ký.</li>
  <li><strong>Nếu số đo v5 trên Mac Apple Silicon nhanh như chớp nên bạn bỏ qua bước đo xác nhận trên VPS 6 GB thì sao?</strong> Khác biệt phần cứng có thể bóp méo hoàn toàn kết luận: ổ NVMe cục bộ và 10+ nhân ARM nhanh sẽ che khuất nghẽn đĩa, hiện tượng giành CPU trên VPS dùng chung và độ trễ mạng giữa nginx, Node.js, PostgreSQL và Redis. Đó là lý do Demo 2 nhân thẳng hệ số chiết khấu thận trọng <code>0,70&times;</code> khi quy đổi từ máy dev &mdash; và báo cáo chốt trước ngày cao điểm luôn phải có một lượt xác nhận trên staging thật.</li>
  <li><strong>Nếu phỏng vấn viên hỏi xoáy: &ldquo;Em cache Redis như vậy lỡ hai sinh viên cùng nhìn thấy còn 1 chỗ rồi đặt trùng thì sao?&rdquo;</strong> Trả lời thẳng vào bản chất: tuyệt đối <em>không</em> dùng cache Redis cho bước kiểm tra tranh chấp khi ghi <code>POST /api/v1/bookings</code>! Trong RoomFlow v5, luồng ghi luôn kiểm tra và ghi giao dịch trực tiếp vào cơ sở dữ liệu (nguồn chân lý duy nhất), xong mới gọi <code>redis.del(&#39;rooms:list:12&#39;)</code> để làm tươi trang danh sách. Trang duyệt danh sách chấp nhận lệch vài giây (TTL tối đa 15 giây), còn tính đúng đắn chống đặt trùng được bảo vệ tuyệt đối trong PostgreSQL.</li>
</ul>

<p><strong>Những sự cố và báo cáo thật ngoài đời chứng minh giá trị của từng kỹ năng trong bài:</strong></p>
<ul>
  <li><strong>Discord (06/03/2023) &mdash; chuẩn mực của báo cáo hiệu năng trước&ndash;sau:</strong> trong bài kỹ thuật chính thức <em>&ldquo;How Discord Stores Trillions of Messages&rdquo;</em>, Discord không viết chung chung &ldquo;ScyllaDB nhanh hơn&rdquo;. Họ công bố rõ số nút giảm từ <code>177</code> nút Cassandra xuống <code>72</code> nút ScyllaDB, viết tầng dịch vụ dữ liệu bằng Rust có gom request trùng (request coalescing &mdash; cùng tư duy <code>inflightCache</code> trong Demo 1!), thời gian chuyển dữ liệu thực tế khoảng 9 ngày (so với ước tính ban đầu 3 tháng), và phân vị đuôi <code>p99</code> đọc tin cũ giảm từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code>, ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code>. Đây là khuôn mẫu rất đáng học khi viết báo cáo cuối khoá.</li>
  <li><strong>CrowdStrike (19/07/2024) &mdash; cái giá khi chính cổng kiểm tự động có lỗi:</strong> theo báo cáo phân tích nguyên nhân gốc (RCA, 06/08/2024) của CrowdStrike, tệp cập nhật Channel File 291 làm màn hình xanh ước tính <strong>8,5 triệu máy Windows</strong> (ước tính của Microsoft), một phần vì bộ kiểm duyệt nội dung (Content Validator) dính lỗi logic và bản cập nhật bỏ qua phát hành từng bước. Bài học cho chốt chặn CI: phải <em>tự kiểm chứng chính chốt chặn</em> (như Demo 3 cố ý đẩy PR #102 và PR #103 vào để chứng minh cổng thật sự nổ mã <code>99</code>!) &mdash; một cổng CI chưa từng thấy đỏ sẽ tạo cảm giác an toàn giả.</li>
  <li><strong>Cloudflare (18/11/2025) &mdash; trần dung lượng nội bộ không được canh gác:</strong> một thay đổi quyền trên ClickHouse làm truy vấn sinh tệp đặc trưng Bot Management trả dòng trùng, kích thước gần gấp đôi và vượt trần cấp phát cứng 200 feature trong proxy FL2 (Rust), gây lỗi 5xx diện rộng từ 11:20 tới 17:06 UTC. Bài học: kiểm tra ngân sách cấu trúc (cỡ tệp, số feature, số câu SQL mỗi request) trong CI ngay cả với dữ liệu do chính hệ thống tạo ra.</li>
  <li><strong>HealthCare.gov (01/10/2013) và Ticketmaster Eras Tour (15/11/2022) (định tính):</strong> cả hai đều quá tải nặng ngay ngày mở cửa khi lưu lượng thật và tỉ lệ thao tác cao điểm vượt xa mức kiểm thử cùng khoảng trống dự phòng.</li>
  <li><strong>Bài học vận hành của chính <code>cuongthai.com</code>:</strong> ngoài vụ thiếu route <code>/api/v1/gifs</code> ngày 02/07/2026 và vụ nhầm Dockerfile Alpine/glibc làm API chết 502 ~7 phút + tụt đĩa còn <code>1,8 GB</code> ngày 18/08/2026, hãy nhớ vụ lỗi <code>Upstream stream ended without a terminal response event</code> trên cổng AI suýt bị đổ oan là &ldquo;model hỏng&rdquo; trong khi thủ phạm thật là có phép đo khác chạy chồng, và giới hạn Cloudflare cắt request quá <code>~100&ndash;125 giây</code> (mã <code>524</code>). Luôn ghi rõ bối cảnh chạy đo trong manifest và khoá chống chạy chồng trên staging.</li>
</ul>

<p><strong>Góc kẻ xấu &amp; rào an toàn pháp lý:</strong></p>
<ul>
  <li><strong>Lợi dụng báo cáo hiệu năng công khai để tấn công DoS bất đối xứng:</strong> nếu bạn đẩy nguyên báo cáo nội bộ lên GitHub công khai &mdash; lộ rõ tên miền production, cấu hình VPS và đúng điểm gãy (ví dụ &ldquo;<code>POST /api/v1/auth/login</code> sập 4 luồng libuv ở 90 lượt/giây&rdquo;) &mdash; kẻ xấu có ngay bản đồ đánh sập trang chỉ bằng vài máy nhỏ. <strong>Cách phòng:</strong> làm sạch báo cáo trước khi đưa lên portfolio công khai (xoá IP, tên máy chủ thật, ngưỡng rate limit thật), đặt giới hạn tốc độ (rate limit) chặt theo IP và tài khoản cho tuyến nặng CPU như <code>/login</code> hay <code>/search</code>, và bạn sẽ học kỹ phòng thủ tầng biên ở <a href="/courses/ddos-protection">Chống DDoS &amp; Phòng thủ lưu lượng</a>.</li>
  <li><strong>Âm thầm nới trần ngưỡng CI trong PR:</strong> một lập trình viên vội vàng (hoặc kẻ xấu đóng góp PR) có thể sửa <code>k6/roomflow-ci-smoke.js</code> nâng <code>p(95)&lt;80</code> lên <code>p(95)&lt;800</code> cho PR xanh rồi gộp mã. <strong>Cách phòng:</strong> bảo vệ thư mục <code>k6/</code> và <code>.github/workflows/</code> bằng tệp <code>CODEOWNERS</code> và quy tắc bảo vệ nhánh (branch protection) bắt buộc tech lead duyệt mọi thay đổi ngưỡng.</li>
  <li><strong>Nhắc lại rào pháp lý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>):</strong> chỉ bắn tải vào <code>127.0.0.1</code>, hệ thống của chính bạn hoặc nơi có văn bản đồng ý; tuyệt đối không cấu hình workflow CI bắn tải ra tên miền bên ngoài.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>

<p>Ở các công ty sản phẩm và đội gia công lớn (như các dự án doanh nghiệp tại FPT Software), việc chốt báo cáo hiệu năng và giữ chốt chặn CI đi theo 4 thông lệ chuẩn (xem thêm <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Bài 12.5</a>):</p>
<ol>
  <li><strong>Buổi duyệt sẵn sàng cao điểm (Peak Readiness Sign-Off):</strong> trước chiến dịch lớn (flash sale, mở đăng ký môn, chốt sổ cuối quý) 2&ndash;4 tuần, đội backend/SRE trình bày báo cáo 1 trang gồm bảng trước&ndash;sau và dự báo dung lượng trước Tech Lead và Product Owner. Chỉ bấm nút Go khi <code>PeakDemand &lt;= RPS_SAFE</code> (65&ndash;70%) và đã có phương án hạ tải/quay lui.</li>
  <li><strong>Bắt buộc smoke PR + Biểu đồ xu hướng chạy đêm trên staging:</strong> Branch Protection đặt job <code>perf-smoke</code> làm <em>Required Status Check</em> (gọn &lt;60 giây, kết hợp trần HTTP với ngân sách SQL và Event Loop Lag). Bài tải đầy đủ 5&ndash;15 phút chạy theo lịch đêm trên staging riêng và đẩy số liệu lên Prometheus/Grafana để phát hiện độ trôi chậm theo từng tuần.</li>
  <li><strong>Postmortem cho sự cố chậm:</strong> một đợt chậm nặng (vd p99 vọt quá 5 giây hoặc dính Cloudflare 524) được mổ xẻ không đổ lỗi y hệt một đợt sập trang (bạn sẽ học kỹ quy trình này ở <a href="/courses/incident-response">Ứng cứu sự cố &amp; SRE On-call</a>), và luôn kết thúc bằng một chốt chặn tự động mới trong CI.</li>
  <li><strong>Nhật ký thành tích kỹ thuật (&ldquo;Brag Document&rdquo;):</strong> kỹ sư giỏi luôn giữ một sổ tay Markdown riêng (chính là tệp <code>perf-log.md</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a>) ghi lại mọi mốc trước&ndash;sau, nút thắt đã tìm và chi phí máy chủ tiết kiệm được. Tới kỳ đánh giá tăng lương hay đổi việc, bạn chỉ mất 15 phút viết ra một chiếc CV sắc bén có đầy đủ bằng chứng thật.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &ldquo;Em hãy kể một vấn đề hiệu năng em từng tối ưu trong dự án. Làm sao em chứng minh nó thật sự nhanh hơn?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Kể đúng 5 nhịp STAR: nêu mốc đo mở 5 endpoint (<code>v0</code>: 0/5 đạt SLO, rơi 163 request, <code>EL Lag p95=992 ms</code>), chỉ đúng nút thắt đã xếp hạng (N+1 + thiếu index, quét wildcard, <code>pbkdf2Sync</code>), giải thích quy trình sửa từng bước một và đo lại trên đúng cùng kịch bản, chốt bằng số liệu <code>v5</code> (5/5 ĐẠT ở 150 RPS, giảm 6,7 lần truy vấn DB) cùng chốt chặn CI.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao em không tăng connection pool lên gấp 4 lần ngay từ đầu?&rdquo; &rarr; Dẫn Bài 14.2: tăng pool trước khi sửa N+1/Seq Scan chỉ đẩy hàng đợi từ tầng app sang đánh nhau CPU trong PostgreSQL.
    <br><em>Lỗi trả lời hay gặp:</em> Chỉ nói &ldquo;em thêm Redis và index thấy trang mượt hơn nhiều&rdquo; mà không có bất kỳ con số p95 trước&ndash;sau hay thông số tải nào.</li>

  <li><strong>[Junior / 1&ndash;2 năm] &ldquo;Đội em có gắn k6 smoke test trong GitHub Actions, nhưng một PR dính lỗi N+1 vẫn qua CI xanh rồi lên production làm chậm cả web. Vì sao lại lọt và sửa thế nào?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Do hai nguyên nhân: (a) CI chạy trên dữ liệu mẫu nhỏ nên 13 câu SQL vẫn trả trong vài mili-giây (như PR #102 ở Demo 3 chỉ mất <code>0,7 ms &lt;= 40 ms</code>), và (b) runner dùng chung bị nhiễu hàng xóm nên trần p95 phải nới rộng để khỏi báo động giả. Cách sửa: thêm <strong>ngân sách số câu SQL theo endpoint</strong> (<code>sql_per_list &lt;= 2</code>) chạy quyết định trên mọi PR, kết hợp bài chạy tải đêm trên staging đủ dữ liệu lớn.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Còn nếu ai đó lỡ đổi băm mật khẩu bất đồng bộ thành đồng bộ thì sao?&rdquo; &rarr; Gắn thêm ngưỡng Event Loop Lag p95 (đã bắt gọn PR #103 ở <code>42,8 ms &gt; 25 ms</code> dù độ trễ HTTP vẫn thấp).
    <br><em>Lỗi trả lời hay gặp:</em> Đề xuất siết trần HTTP p95 trên runner dùng chung từ 80 ms xuống 5 ms (gây báo lỗi giả liên tục khiến cả đội tắt luôn CI).</li>

  <li><strong>[Mid / 2&ndash;3 năm] &ldquo;Đo tải trên staging cho thấy v5 chịu được 590 RPS ở lưu lượng ngày thường. Vậy sáng mở đăng ký có 300 RPS thì yên tâm chạy được chưa?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Chưa thể kết luận &mdash; không được ngoại suy dung lượng giờ cao điểm từ tỉ lệ đọc ngày thường. Sáng mở đăng ký làm tỉ lệ ghi tăng mạnh (xoá cache liên tục và tăng khoá ghi DB) còn đăng nhập tăng vọt (bão hoà luồng CPU/libuv băm mật khẩu). Phải đo lại điểm gãy bằng <em>đúng tỉ lệ cao điểm</em> (vd 35% ghi / 15% đăng nhập), tính độ lệch phần cứng staging&ndash;production, và áp trần an toàn 65&ndash;70% (<code>RPS_SAFE</code>) trước khi ký duyệt.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Khi nào nên tối ưu code tiếp, khi nào nên mua VPS to hơn?&rdquo; &rarr; So chi phí mỗi 1.000 request và thời gian phát triển với đường băng dung lượng: luôn dọn lỗi O(N) rõ ràng trước, rồi mở rộng phần cứng khi CPU/DB đã gần trần vật lý (Bài 12.2).
    <br><em>Lỗi trả lời hay gặp:</em> Coi RPS là một con số cố định bất biến không phụ thuộc tỉ lệ endpoint, cỡ payload và tỉ lệ trúng cache.</li>

  <li><strong>[Senior / SRE 3+ năm] &ldquo;Bạn thiết kế quy trình chống thoái lui hiệu năng cho 5 đội backend thế nào để vừa không lọt lỗi ra production, vừa không làm chậm tốc độ merge PR hằng ngày?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Tách chốt PR nhanh và ổn định (&lt;60 giây: smoke k6 + ngân sách số câu SQL + Event Loop Lag/GC + khoá tệp ngưỡng bằng <code>CODEOWNERS</code>) khỏi bài chạy đầy đủ &amp; soak test hằng đêm trên staging cô lập có biểu đồ xu hướng đẩy sang Prometheus/Slack. Gắn chủ sở hữu SLO cho từng endpoint Tier 0/1, họp rà soát khoảng trống dung lượng hằng tháng theo đà tăng trưởng, và làm postmortem cho sự cố chậm nặng.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Làm sao biết chắc cổng CI không bị hỏng im lặng rồi lúc nào cũng báo xanh?&rdquo; &rarr; Định kỳ diễn tập đẩy PR lỗi giả lập (như PR #102/#103) và luôn đặt <code>http_reqs count&gt;0</code> + <code>dropped_iterations==0</code> để bài đo rỗng không bao giờ ra PASS giả.
    <br><em>Lỗi trả lời hay gặp:</em> Nhét bài stress test 15 phút vào mọi PR làm nghẽn cả công ty, hoặc để tệp ngưỡng mở tự do ai cũng sửa được khi bị đỏ.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tự sinh Báo cáo Trước&ndash;Sau cho dự án cuối khoá:</strong> chạy <code>node chay/perf-14-4-bao-cao/01-before-after-capstone-report.mjs</code> trên máy bạn (cần Node 22+ và <code>redis-server</code> qua <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Mở tệp <code>chay/perf-14-4-bao-cao/capstone-report-v0-vs-v5.json</code> và chép đúng số <code>p95</code> <code>v0</code> vs <code>v5</code>, RPS thực tế và tỉ lệ trúng Redis đo trên máy bạn vào <code>perf-log.md</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a>).</li>
  <li><strong>Kiểm tra độ nhạy của Dự báo Dung lượng Cao điểm:</strong> chạy <code>node chay/perf-14-4-bao-cao/02-peak-capacity-forecast.mjs</code> và đọc tệp <code>chay/perf-14-4-bao-cao/capacity-forecast.json</code>. Sau đó tạm sửa hằng <code>HEADROOM_FACTOR</code> (từ <code>0.65</code> sang <code>0.70</code>) và <code>SEMESTER_GROWTH_RATE</code> (từ <code>0.18</code> sang <code>0.25</code>) trong <code>02-peak-capacity-forecast.mjs</code>, chạy lại để thấy mốc kích hoạt nâng cấp bị đẩy sớm lên bao nhiêu học kỳ (xong trả về giá trị cũ).</li>
  <li><strong>Chứng minh chốt chặn CI bắt lỗi bằng mã thoát 99:</strong> chạy <code>node chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs</code>, rồi chạy chế độ CI từng PR với <code>node chay/perf-14-4-bao-cao/03-ci-smoke-regression-guard.mjs --pr pr102; echo &quot;exit=&#36;?&quot;</code> và <code>--pr pr103</code>. Mở <code>chay/perf-14-4-bao-cao/ci-smoke-summary.json</code> xem cách <code>CI_THRESHOLDS.maxQueriesPerListReq</code> và <code>CI_THRESHOLDS.maxElLagP95Ms</code> chặn đứng hai lỗi mà ngưỡng độ trễ HTTP đã bỏ lọt.</li>
  <li><strong>Đóng gói hồ sơ portfolio &amp; tập kể 90 giây:</strong> soạn một trang Markdown tổng kết trong repo gồm bảng Trước&ndash;Sau, bảng Dự báo Cao điểm, tệp workflow CI và 3 gạch đầu dòng CV dùng <em>đúng số đo trên máy bạn</em>, rồi ghi âm một bản nháp 90 giây kể theo khung STAR 5 nhịp (kết hợp hướng dẫn trình bày kho GitHub ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Phỏng vấn IT 1.3 &mdash; GitHub &amp; Portfolio</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có đủ cả ba tệp chứng cứ JSON từ máy mình (<code>capstone-report-v0-vs-v5.json</code>, <code>capacity-forecast.json</code>, <code>ci-smoke-summary.json</code>), lệnh <code>--pr pr102</code> trả đúng mã thoát hệ điều hành <code>99</code> trong khi <code>--pr pr101</code> trả <code>0</code>, và <code>perf-log.md</code> có trọn báo cáo 1 trang kèm bài kể STAR 90 giây không chứa con số nào chưa tự đo.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Before&ndash;After Scorecard (Bảng điểm trước&ndash;sau)</span><span class="v">Bảng đối chiếu p50/p95/p99, tỉ lệ lỗi, thông lượng và tài nguyên giữa bản gốc (v0) và bản tối ưu (v5) trên cùng một kịch bản tải.</span></div>
<div class="kv"><span class="k">RPS_SLO (Thông lượng đạt SLO)</span><span class="v">Mức RPS liên tiếp cao nhất mà mọi endpoint vẫn đạt ngưỡng độ trễ và tỉ lệ lỗi SLO với số lượt bị rơi bằng 0.</span></div>
<div class="kv"><span class="k">RPS_SAFE (Ngưỡng dung lượng an toàn)</span><span class="v">Trần công suất quy hoạch đặt ở 60&ndash;70% của <code>RPS_SLO</code>, chừa 30&ndash;40% khoảng trống cho sóng tải ngắn, GC và dự phòng hỏng nút.</span></div>
<div class="kv"><span class="k">Peak Mix Shift (Dịch chuyển tỉ lệ giờ cao điểm)</span><span class="v">Sự thay đổi tỉ trọng endpoint lúc cao điểm (ghi và đăng nhập tăng mạnh lúc 07:00), làm giảm mạnh RPS an toàn so với ngày thường.</span></div>
<div class="kv"><span class="k">Capacity Runway &amp; Trigger (Đường băng &amp; Mốc kích hoạt)</span><span class="v">Số chu kỳ (tháng hoặc học kỳ) còn lại trước khi tăng trưởng kép chạm <code>RPS_SAFE</code>, trừ đi thời gian chuẩn bị nâng cấp hạ tầng.</span></div>
<div class="kv"><span class="k">Structural Performance Budget (Ngân sách cấu trúc)</span><span class="v">Ngưỡng kiểm tra ổn định trong CI (như số câu SQL tối đa mỗi request hay trần Event Loop Lag) bắt lỗi ngay cả trên dữ liệu mẫu nhỏ.</span></div>
<div class="kv"><span class="k">k6 Exit Code 99 (Mã thoát 99 của k6)</span><span class="v">Mã thoát khác 0 chuẩn của Grafana k6 khi có bất kỳ threshold nào thất bại, báo cho GitHub Actions chặn gộp PR.</span></div>
<div class="kv"><span class="k">Sanitised Report (Báo cáo đã làm sạch)</span><span class="v">Bản báo cáo an toàn để công khai trên portfolio: giữ nguyên phương pháp và tỉ lệ cải thiện nhưng xoá IP, tên máy chủ thật và rate limit production.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một đợt tối ưu chỉ thật sự hoàn tất khi có <strong>báo cáo trước&ndash;sau tái lập được</strong> ghi đủ <code>p95</code>/<code>p99</code> từng endpoint, RPS thực tế, <code>dropped == 0</code>, dịch chuyển tài nguyên và các đánh đổi trung thực.</li>
  <li>Demo 1 chứng minh RoomFlow <code>v0 &rarr; v5</code> chuyển từ <code>0/5</code> lên <code>5/5 ĐẠT</code> ở <code>150 RPS</code>, giảm <code>6,7 lần</code> số câu truy vấn DB (tỉ lệ trúng Redis <code>96,4%</code>) và kéo Event Loop Lag từ <code>991,95 ms</code> xuống <code>10,99 ms</code>.</li>
  <li>Dự báo mùa cao điểm phải quét điểm gãy bằng <strong>tỉ lệ endpoint ngày cao điểm</strong> (Demo 2: sóng ghi/đăng nhập 07:00 vỡ vách đá ở <code>600 RPS</code> với <code>login = 1.134 ms</code> dù ngày thường qua mượt), rồi chiết khấu phần cứng và chốt trần an toàn <code>65%</code>.</li>
  <li>Chốt chặn CI vững chắc phải ghép <strong>ngưỡng HTTP của k6 (mã thoát <code>99</code>)</strong> với <strong>ngân sách số câu SQL và Event Loop Lag</strong> &mdash; Demo 3 chứng minh kiểm độ trễ HTTP đơn lẻ sẽ bỏ lọt cả N+1 (<code>0,7 ms</code>) lẫn <code>pbkdf2Sync</code> trên dữ liệu nhỏ của CI.</li>
  <li>Bảo vệ tệp ngưỡng bằng <code>CODEOWNERS</code>, tự kiểm thử chốt chặn bằng PR lỗi cố ý, và làm sạch báo cáo trước khi công khai để kẻ xấu không biết đúng điểm gãy của máy chủ thật.</li>
  <li>Khi phỏng vấn, hãy kể câu chuyện STAR 5 nhịp trong 90 giây gắn với số đo trước&ndash;sau thật, thứ tự nút thắt đã tìm, đánh đổi kỹ thuật và chốt chặn CI bảo vệ thành quả.</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages</span><span class="lc-sub">Báo cáo hiệu năng mẫu mực ngoài đời thật: số liệu p99 trước/sau, số nút máy chủ giảm mạnh và kỹ thuật gom request trùng.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tra cứu cú pháp scenario, threshold, mã thoát 99, xuất JSON tóm tắt và tích hợp GitHub Actions.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Cách bốn tín hiệu vàng kết nối báo cáo load test, bảng giám sát production và hoạch định dung lượng.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Alerting on SLOs</span><span class="lc-sub">Biến SLO thành ngưỡng đạt/không đạt và cảnh báo hữu ích mà không gây báo động giả.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected &mdash; Reliability Pillar</span><span class="lc-sub">Chuẩn thực hành hoạch định dung lượng, kiểm thử tự động và cổng kiểm soát thay đổi trước mùa cao điểm.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem &mdash; Sự cố 18/11/2025</span><span class="lc-sub">Bài học thực tế vì sao phải có chốt chặn ngân sách cấu trúc và kiểm biên ngay cả với dữ liệu do hệ thống tự sinh.</span></span>
</a>
</div>
`,
    },
  ],
};
